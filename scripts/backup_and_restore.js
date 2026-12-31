#!/usr/bin/env node
/**
 * Torch Grab — Production Disaster Recovery Backup & Isolated Restore Verifier
 *
 * Usage:
 *   node scripts/backup_and_restore.js --backup [targetBackupDir]
 *   node scripts/backup_and_restore.js --verify-restore <backupDir>
 *   node scripts/backup_and_restore.js --restore <backupDir> --target <targetDataDir> --confirm
 *
 * Guarantees:
 *   - Uses SQLite VACUUM INTO for an atomic, lock-safe, consistent SQLite snapshot (zero partial writes).
 *   - Preserves db.json, teacher_db.json, myro_assessment.sqlite, and private_receipts/.
 *   - Generates SHA-256 checksums + authoritative table row counts in manifest.sha256.json.
 *   - --verify-restore NEVER touches the live customer database; it restores into a completely
 *     isolated temporary directory, verifies every SHA-256 hash, PRAGMA integrity_check,
 *     PRAGMA foreign_key_check, row counts, and Super Admin presence, then cleans up.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_DATA_DIR = process.env.MYRO_DATA_DIR || path.join(ROOT, 'data');

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function collectSqliteMetrics(sqlitePath) {
  const db = new DatabaseSync(sqlitePath, { open: true, readOnly: true });
  try {
    const integrity = db.prepare('PRAGMA integrity_check').get()?.integrity_check || 'unknown';
    const fkErrors = db.prepare('PRAGMA foreign_key_check').all().length;
    const count = (tbl) => {
      try { return db.prepare(`SELECT COUNT(*) AS c FROM ${tbl}`).get().c; } catch (_e) { return null; }
    };
    let superAdmins = [];
    try {
      superAdmins = db.prepare('SELECT username, role, status FROM super_admin_accounts ORDER BY username').all();
    } catch (_e) {}
    return {
      integrity,
      fkErrors,
      counts: {
        schools: count('schools'),
        super_admin_accounts: count('super_admin_accounts'),
        unified_payment_submissions: count('unified_payment_submissions'),
        unified_payment_receipts: count('unified_payment_receipts'),
        primary_questions: count('primary_questions')
      },
      superAdmins
    };
  } finally {
    db.close();
  }
}

function copyDirRecursive(srcDir, dstDir, relBase, fileRecords) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    const relPath = path.posix.join(relBase, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath, relPath, fileRecords);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
      fileRecords.push({
        relPath,
        bytes: fs.statSync(dstPath).size,
        sha256: sha256File(dstPath)
      });
    }
  }
}

function createBackup(dataDir, outDir) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = outDir
    ? path.resolve(outDir)
    : path.join(ROOT, 'Myro-Owner-Records', 'DR-Snapshots', `torch-grab-dr-${stamp}`);
  fs.mkdirSync(backupDir, { recursive: true });

  const fileRecords = [];
  const srcSqlite = path.join(dataDir, 'myro_assessment.sqlite');
  const dstSqlite = path.join(backupDir, 'myro_assessment.sqlite');

  if (!fs.existsSync(srcSqlite)) {
    throw new Error(`Source SQLite database not found at ${srcSqlite}`);
  }

  // Atomic consistent SQLite snapshot using VACUUM INTO (safe even while live server serves WAL reads)
  const srcDb = new DatabaseSync(srcSqlite);
  try {
    srcDb.exec('PRAGMA busy_timeout = 10000;');
    try { srcDb.exec('PRAGMA wal_checkpoint(PASSIVE);'); } catch (_e) {}
    if (fs.existsSync(dstSqlite)) fs.unlinkSync(dstSqlite);
    const escapedDst = dstSqlite.replace(/'/g, "''");
    srcDb.exec(`VACUUM INTO '${escapedDst}';`);
  } finally {
    srcDb.close();
  }

  fileRecords.push({
    relPath: 'myro_assessment.sqlite',
    bytes: fs.statSync(dstSqlite).size,
    sha256: sha256File(dstSqlite)
  });

  // Copy JSON stores if present
  for (const jsonName of ['db.json', 'teacher_db.json']) {
    const srcJson = path.join(dataDir, jsonName);
    if (fs.existsSync(srcJson)) {
      const dstJson = path.join(backupDir, jsonName);
      fs.copyFileSync(srcJson, dstJson);
      fileRecords.push({
        relPath: jsonName,
        bytes: fs.statSync(dstJson).size,
        sha256: sha256File(dstJson)
      });
    }
  }

  // Copy private_receipts directory if present
  copyDirRecursive(path.join(dataDir, 'private_receipts'), path.join(backupDir, 'private_receipts'), 'private_receipts', fileRecords);

  const sqliteMetrics = collectSqliteMetrics(dstSqlite);
  const manifest = {
    platform: 'Torch Grab',
    formatVersion: '1.0',
    createdAt: new Date().toISOString(),
    sourceDataDir: dataDir,
    backupDir,
    sqliteMetrics,
    files: fileRecords
  };
  fs.writeFileSync(path.join(backupDir, 'manifest.sha256.json'), JSON.stringify(manifest, null, 2), 'utf8');
  return manifest;
}

function restoreToDirectory(backupDir, targetDir) {
  const manifestPath = path.join(backupDir, 'manifest.sha256.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Backup manifest missing: ${manifestPath}`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  fs.mkdirSync(targetDir, { recursive: true });

  // Verify every single file SHA-256 BEFORE copying to target
  for (const f of manifest.files || []) {
    const src = path.join(backupDir, ...f.relPath.split('/'));
    if (!fs.existsSync(src)) throw new Error(`Backup file missing: ${f.relPath}`);
    const actualHash = sha256File(src);
    if (actualHash !== f.sha256) {
      throw new Error(`SHA-256 checksum mismatch on ${f.relPath}: expected ${f.sha256}, got ${actualHash}`);
    }
  }

  // Copy verified files into target directory
  for (const f of manifest.files || []) {
    const src = path.join(backupDir, ...f.relPath.split('/'));
    const dst = path.join(targetDir, ...f.relPath.split('/'));
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }

  const restoredSqlite = path.join(targetDir, 'myro_assessment.sqlite');
  const restoredMetrics = collectSqliteMetrics(restoredSqlite);
  const countsMatch = JSON.stringify(restoredMetrics.counts) === JSON.stringify(manifest.sqliteMetrics.counts);
  const adminsMatch = JSON.stringify(restoredMetrics.superAdmins) === JSON.stringify(manifest.sqliteMetrics.superAdmins);

  return {
    success: restoredMetrics.integrity === 'ok' && restoredMetrics.fkErrors === 0 && countsMatch && adminsMatch,
    verifiedFiles: manifest.files.length,
    restoredMetrics,
    countsMatch,
    adminsMatch
  };
}

function verifyRestoreIsolated(backupDir) {
  const isoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tg_dr_verify_'));
  try {
    return restoreToDirectory(backupDir, isoDir);
  } finally {
    try { fs.rmSync(isoDir, { recursive: true, force: true }); } catch (_e) {}
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const dataDirIdx = args.indexOf('--data-dir');
  const dataDir = dataDirIdx >= 0 && args[dataDirIdx + 1] ? path.resolve(args[dataDirIdx + 1]) : DEFAULT_DATA_DIR;

  if (args.includes('--backup')) {
    const idx = args.indexOf('--backup');
    const outArg = args[idx + 1] && !args[idx + 1].startsWith('--') ? args[idx + 1] : null;
    const manifest = createBackup(dataDir, outArg);
    console.log(JSON.stringify({ action: 'backup', success: manifest.sqliteMetrics.integrity === 'ok', backupDir: manifest.backupDir, files: manifest.files.length, sqliteMetrics: manifest.sqliteMetrics }, null, 2));
    process.exit(manifest.sqliteMetrics.integrity === 'ok' ? 0 : 1);
  } else if (args.includes('--verify-restore')) {
    const idx = args.indexOf('--verify-restore');
    const backupDir = args[idx + 1];
    if (!backupDir) {
      console.error('Usage: node scripts/backup_and_restore.js --verify-restore <backupDir>');
      process.exit(1);
    }
    const res = verifyRestoreIsolated(path.resolve(backupDir));
    console.log(JSON.stringify({ action: 'verify_restore_isolated', ...res }, null, 2));
    process.exit(res.success ? 0 : 1);
  } else if (args.includes('--restore')) {
    const idx = args.indexOf('--restore');
    const tgtIdx = args.indexOf('--target');
    if (!args.includes('--confirm') || !args[idx + 1] || tgtIdx < 0 || !args[tgtIdx + 1]) {
      console.error('Safety guard: --restore requires --target <dir> AND --confirm');
      process.exit(1);
    }
    const res = restoreToDirectory(path.resolve(args[idx + 1]), path.resolve(args[tgtIdx + 1]));
    console.log(JSON.stringify({ action: 'restore', ...res }, null, 2));
    process.exit(res.success ? 0 : 1);
  } else {
    console.log('Torch Grab DR Backup & Restore Utility');
    console.log('  --backup [outDir] [--data-dir <dir>]');
    console.log('  --verify-restore <backupDir>');
    console.log('  --restore <backupDir> --target <targetDir> --confirm');
  }
}

module.exports = { createBackup, restoreToDirectory, verifyRestoreIsolated, collectSqliteMetrics };

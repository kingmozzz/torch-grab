/**
 * =============================================================================
 * MYRO WINDOWS PC SECURE BACKUP SYNC CLIENT
 * Automated Database Snapshot, AES-256-GCM Verification & PC Record Maintenance
 * =============================================================================
 * 
 * Usage:
 *   node myro-pc-backup-sync.js [--verify] [--dir <custom-path>]
 * 
 * Can be scheduled in Windows Task Scheduler to run periodically (e.g. daily/every 6h).
 */

const path = require('path');
const fs = require('fs');
const backupService = require('./backup_service');

const args = process.argv.slice(2);
let customDir = null;
let doVerify = true;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) {
    customDir = args[i + 1];
  }
  if (args[i] === '--no-verify') {
    doVerify = false;
  }
}

const targetDir = customDir || backupService.DEFAULT_BASE_DIR;
const DB_FILE = path.join(__dirname, 'data', 'db.json');

async function runBackupSync() {
  console.log('=================================================================');
  console.log('🛡️  MYRO AUTOMATED PC DATABASE BACKUP & RECORD SYNC');
  console.log(`📂  Target PC Directory: ${targetDir}`);
  console.log(`⏱️  Execution Time: ${new Date().toISOString()}`);
  console.log('=================================================================\n');

  if (!fs.existsSync(DB_FILE)) {
    console.error(`❌ Error: Primary database file not found at: ${DB_FILE}`);
    process.exit(1);
  }

  const rawData = fs.readFileSync(DB_FILE, 'utf8');
  const db = JSON.parse(rawData);

  console.log('1. Initializing PC directory structure...');
  const dirs = backupService.ensureBackupDirectoryStructure(targetDir);
  console.log('   ✓ Backups Directory:', dirs.backupsDir);
  console.log('   ✓ Account Reports Directory:', dirs.accountReportsDir);
  console.log('   ✓ Trial Reports Directory:', dirs.trialReportsDir);
  console.log('   ✓ Subscription Reports Directory:', dirs.subscriptionReportsDir);
  console.log('   ✓ Audit Reports Directory:', dirs.auditReportsDir);
  console.log('   ✓ System Health Directory:', dirs.systemHealthDir);
  console.log('   ✓ Backup Logs Directory:', dirs.backupLogsDir);

  console.log('\n2. Creating Full Database Snapshot & AES-256-GCM Encrypted Artifact...');
  const backup = backupService.createFullDatabaseBackup(db, {
    triggeredBy: 'pc_sync_worker',
    baseDir: targetDir
  });

  console.log(`   ✓ Plaintext Backup Created: ${backup.filename} (${(backup.sizePlainBytes / 1024).toFixed(1)} KB)`);
  console.log(`   ✓ Authenticated Encrypted Backup Created: ${backup.encryptedFilename} (${(backup.sizeEncryptedBytes / 1024).toFixed(1)} KB)`);
  console.log(`   ✓ SHA-256 Checksum: ${backup.sha256Plaintext}`);
  console.log(`   ✓ Records Indexed: Users=${backup.recordCounts.users}, Profiles=${backup.recordCounts.profiles}, XP Transactions=${backup.recordCounts.xpLedger}, Audit Events=${backup.recordCounts.auditEvents}`);

  if (doVerify) {
    console.log('\n3. Executing Automated Test Restoration & Cryptographic Verification...');
    const verifyResult = backupService.verifyAndTestRestore(backup.id, {
      baseDir: targetDir,
      db
    });

    if (verifyResult.success) {
      console.log('   ✅ VERIFICATION PASSED:');
      console.log('      • SHA-256 Plaintext & Encrypted Checksums Validated');
      console.log('      • AES-256-GCM Authenticated Decryption Succeeded');
      console.log(`      • Isolated Test Restoration Verified (${verifyResult.restoredAccounts} accounts restored)`);
      console.log('      • Verification manifest recorded in Backup-Logs/verification-log.json');
    } else {
      console.error(`   ❌ VERIFICATION FAILED: ${verifyResult.error}`);
      process.exit(1);
    }
  }

  // Save live db state with updated backupHistory and verification
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');

  console.log('\n=================================================================');
  console.log('🎉 PC BACKUP & INTEGRITY VERIFICATION COMPLETED SUCCESSFULLY!');
  console.log('=================================================================');
}

runBackupSync().catch(err => {
  console.error('Backup sync error:', err);
  process.exit(1);
});

'use strict';

/**
 * Myro Safe Database Hygiene & Compaction Utility
 * Removes ONLY provably expired security tokens, orphaned dead sessions (non-existent users or expired),
 * orphaned submission buckets for deleted assignments/assessments, and dead delivered/capped outbox entries.
 * NEVER modifies or deletes genuine user accounts, profiles, active sessions, live assignments/assessments,
 * live submissions, or parent links.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DB_PATH = path.join(ROOT_DIR, 'data', 'db.json');
const TDB_PATH = path.join(ROOT_DIR, 'data', 'teacher_db.json');

function runHygiene({ dryRun = false } = {}) {
  const now = Date.now();
  const report = {
    dryRun,
    before: {},
    after: {},
    pruned: {
      expiredSecurityTokens: 0,
      orphanOrExpiredSessions: 0,
      staleDiscordOutbox: 0,
      orphanSubmissionBuckets: 0
    }
  };

  // 1. db.json safe compaction
  const rawDb = fs.readFileSync(DB_PATH, 'utf8');
  report.before.dbBytes = Buffer.byteLength(rawDb, 'utf8');
  const db = JSON.parse(rawDb);

  if (db.securityTokens && typeof db.securityTokens === 'object') {
    for (const [k, v] of Object.entries(db.securityTokens)) {
      const exp = v?.expiresAt ? (typeof v.expiresAt === 'number' ? v.expiresAt : Date.parse(v.expiresAt)) : 0;
      if ((exp && exp < now) || v?.used) {
        delete db.securityTokens[k];
        report.pruned.expiredSecurityTokens++;
      }
    }
  }

  if (db.sessions && typeof db.sessions === 'object') {
    for (const [k, s] of Object.entries(db.sessions)) {
      const isExpired = Boolean(s && s.expiresAt && s.expiresAt < now);
      const isOrphan = Boolean(s && s.username && (!db.users || !db.users[s.username]));
      if (!s || isExpired || isOrphan) {
        delete db.sessions[k];
        report.pruned.orphanOrExpiredSessions++;
      }
    }
  }

  if (Array.isArray(db.discordOutbox) && db.discordOutbox.length > 50) {
    const kept = db.discordOutbox.filter(item => item && item.status === 'pending').slice(-50);
    report.pruned.staleDiscordOutbox = db.discordOutbox.length - kept.length;
    db.discordOutbox = kept;
  }

  const nextDbStr = JSON.stringify(db);
  report.after.dbBytes = Buffer.byteLength(nextDbStr, 'utf8');
  if (!dryRun) {
    const tmp = DB_PATH + '.hygiene.tmp';
    fs.writeFileSync(tmp, nextDbStr, 'utf8');
    fs.renameSync(tmp, DB_PATH);
  }

  // 2. teacher_db.json safe compaction
  const rawTdb = fs.readFileSync(TDB_PATH, 'utf8');
  report.before.tdbBytes = Buffer.byteLength(rawTdb, 'utf8');
  const tdb = JSON.parse(rawTdb);

  const liveIds = new Set([
    ...Object.keys(tdb.assignments || {}),
    ...Object.keys(tdb.assessments || {})
  ]);
  if (tdb.submissions && typeof tdb.submissions === 'object') {
    for (const k of Object.keys(tdb.submissions)) {
      if (!liveIds.has(k)) {
        delete tdb.submissions[k];
        report.pruned.orphanSubmissionBuckets++;
      }
    }
  }

  const nextTdbStr = JSON.stringify(tdb);
  report.after.tdbBytes = Buffer.byteLength(nextTdbStr, 'utf8');
  if (!dryRun) {
    const tmp = TDB_PATH + '.hygiene.tmp';
    fs.writeFileSync(tmp, nextTdbStr, 'utf8');
    fs.renameSync(tmp, TDB_PATH);
  }

  report.savedKb = Number((((report.before.dbBytes + report.before.tdbBytes) - (report.after.dbBytes + report.after.tdbBytes)) / 1024).toFixed(1));
  return report;
}

if (require.main === module) {
  const dryRun = process.argv.includes('--dry-run');
  const res = runHygiene({ dryRun });
  console.log(JSON.stringify(res, null, 2));
}

module.exports = { runHygiene };

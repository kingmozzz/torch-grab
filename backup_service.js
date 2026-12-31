// =============================================================================
// MYRO AUTOMATED PC DATABASE RECORDS & SECURE BACKUP ENGINE
// AES-256-GCM Encrypted Snapshots, SHA-256 Manifest, Automated Test Restoration
// =============================================================================

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const auditService = require('./audit_ledger_service');

const DEFAULT_BASE_DIR = path.join(__dirname, 'Myro-Owner-Records');
const KEY_FILE = path.join(__dirname, '.owner_backup_key');

/**
 * Get or create the authenticated AES-256 encryption key
 */
function getBackupEncryptionKey() {
  if (process.env.MYRO_BACKUP_ENCRYPTION_KEY) {
    return Buffer.from(process.env.MYRO_BACKUP_ENCRYPTION_KEY, 'hex');
  }
  if (fs.existsSync(KEY_FILE)) {
    const raw = fs.readFileSync(KEY_FILE, 'utf8').trim();
    if (raw && raw.length === 64) {
      return Buffer.from(raw, 'hex');
    }
  }
  // Generate a strong 256-bit key and persist to keyfile
  const newKey = crypto.randomBytes(32);
  fs.writeFileSync(KEY_FILE, newKey.toString('hex'), { encoding: 'utf8', mode: 0o600 });
  return newKey;
}

/**
 * Ensure the full Windows PC backup directory hierarchy exists
 */
function ensureBackupDirectoryStructure(baseDir = DEFAULT_BASE_DIR) {
  const folders = [
    baseDir,
    path.join(baseDir, 'Backups'),
    path.join(baseDir, 'Account-Reports'),
    path.join(baseDir, 'Trial-Reports'),
    path.join(baseDir, 'Subscription-Reports'),
    path.join(baseDir, 'Audit-Reports'),
    path.join(baseDir, 'System-Health'),
    path.join(baseDir, 'Backup-Logs')
  ];

  for (const f of folders) {
    if (!fs.existsSync(f)) {
      fs.mkdirSync(f, { recursive: true });
    }
  }

  return {
    baseDir,
    backupsDir: path.join(baseDir, 'Backups'),
    accountReportsDir: path.join(baseDir, 'Account-Reports'),
    trialReportsDir: path.join(baseDir, 'Trial-Reports'),
    subscriptionReportsDir: path.join(baseDir, 'Subscription-Reports'),
    auditReportsDir: path.join(baseDir, 'Audit-Reports'),
    systemHealthDir: path.join(baseDir, 'System-Health'),
    backupLogsDir: path.join(baseDir, 'Backup-Logs')
  };
}

/**
 * Format timestamp for filename: YYYY-MM-DD-HH-MM-SS
 */
function getTimestampFilename(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${y}-${m}-${d}-${hh}-${mm}-${ss}`;
}

/**
 * Format timestamp for daily report: YYYY-MM-DD
 */
function getDateFilename(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Encrypt a buffer with AES-256-GCM
 */
function encryptBuffer(buffer, key) {
  const iv = crypto.randomBytes(12); // Standard 96-bit IV for GCM
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const tag = cipher.getAuthTag(); // 128-bit authentication tag

  // Format: [12-byte IV][16-byte Tag][Encrypted Data]
  return Buffer.concat([iv, tag, encrypted]);
}

/**
 * Decrypt a buffer with AES-256-GCM
 */
function decryptBuffer(encryptedPayload, key) {
  if (encryptedPayload.length < 28) {
    throw new Error('Invalid encrypted payload: buffer too short');
  }

  const iv = encryptedPayload.subarray(0, 12);
  const tag = encryptedPayload.subarray(12, 28);
  const data = encryptedPayload.subarray(28);

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]);
}

/**
 * Neutralize CSV Formula Injection (=, +, -, @, \t, \r)
 */
function sanitizeCsvCell(val) {
  if (val === null || val === undefined) return '""';
  let str = String(val).replace(/"/g, '""');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str; // Prepend apostrophe to neutralize formula execution in Excel/Sheets
  }
  return `"${str}"`;
}

/**
 * Generate CSV text from array of objects
 */
function arrayToCsv(headers, rows) {
  const headLine = headers.map(h => `"${h.label}"`).join(',');
  const lines = rows.map(r => {
    return headers.map(h => sanitizeCsvCell(r[h.key])).join(',');
  });
  return [headLine, ...lines].join('\r\n');
}

/**
 * CREATE FULL DATABASE BACKUP & PC RECORDS
 */
function createFullDatabaseBackup(db, { triggeredBy = 'system', baseDir = DEFAULT_BASE_DIR } = {}) {
  const dirs = ensureBackupDirectoryStructure(baseDir);
  const now = new Date();
  const tsStr = getTimestampFilename(now);
  const dateStr = getDateFilename(now);
  const key = getBackupEncryptionKey();

  // 1. Prepare clean database clone
  const dbJsonString = JSON.stringify(db, null, 2);
  const dbBuffer = Buffer.from(dbJsonString, 'utf8');

  // Compute Plaintext Checksum
  const sha256Plaintext = crypto.createHash('sha256').update(dbBuffer).digest('hex');

  // Encrypt Buffer with AES-256-GCM
  const encryptedBuffer = encryptBuffer(dbBuffer, key);
  const sha256Encrypted = crypto.createHash('sha256').update(encryptedBuffer).digest('hex');

  // 2. Write Backup Files
  const plainFilename = `myro-database-backup-${tsStr}.json`;
  const encFilename = `myro-database-backup-${tsStr}.json.enc`;

  const plainPath = path.join(dirs.backupsDir, plainFilename);
  const encPath = path.join(dirs.backupsDir, encFilename);

  fs.writeFileSync(plainPath, dbBuffer);
  fs.writeFileSync(encPath, encryptedBuffer);

  // 3. Record Counts
  const recordCounts = {
    users: Object.keys(db.users || {}).length,
    profiles: Object.keys(db.profiles || {}).length,
    sessions: Object.keys(db.sessions || {}).length,
    xpLedger: (db.xpLedger || []).length,
    auditEvents: (db.auditEvents || []).length,
    assignments: (db.assignments || []).length,
    parentLinks: (db.parentLinks || []).length
  };

  // 4. Create / Update Manifest
  const manifestPath = path.join(dirs.backupsDir, 'manifest.json');
  let manifest = { version: '1.0', backups: [] };
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (!Array.isArray(manifest.backups)) manifest.backups = [];
    } catch (e) {}
  }

  const backupRecord = {
    id: 'bak_' + tsStr,
    timestamp: now.toISOString(),
    filename: plainFilename,
    encryptedFilename: encFilename,
    sizePlainBytes: dbBuffer.length,
    sizeEncryptedBytes: encryptedBuffer.length,
    sha256Plaintext,
    sha256Encrypted,
    schemaVersion: '5.0.0',
    recordCounts,
    triggeredBy,
    status: 'created',
    verified: false,
    verificationResult: null
  };

  manifest.backups.unshift(backupRecord);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  // Update in db.backupHistory
  if (!Array.isArray(db.backupHistory)) db.backupHistory = [];
  db.backupHistory.unshift(backupRecord);
  if (db.backupHistory.length > 50) db.backupHistory.pop();

  // 5. Generate Associated PC Reports
  generateAssociatedReports(db, dirs, dateStr);

  // 6. Append to Backup Logs
  const logEntry = `[${now.toISOString()}] [SUCCESS] Created full backup ${plainFilename} (Plain: ${(dbBuffer.length / 1024).toFixed(1)} KB, Enc: ${(encryptedBuffer.length / 1024).toFixed(1)} KB, SHA: ${sha256Plaintext.substring(0, 16)}...) Triggered by: ${triggeredBy}\n`;
  fs.appendFileSync(path.join(dirs.backupLogsDir, 'backup-execution.log'), logEntry, 'utf8');

  // 7. Audit Event
  auditService.recordEvent(db, {
    eventType: 'system.backup_created',
    actor: triggeredBy === 'system' ? 'system' : 'owner',
    actorUsername: triggeredBy,
    targetId: backupRecord.id,
    targetType: 'backup',
    outcome: 'success',
    severity: 'info',
    details: {
      backupId: backupRecord.id,
      filename: plainFilename,
      encryptedFilename: encFilename,
      records: recordCounts,
      sizeKb: (dbBuffer.length / 1024).toFixed(1)
    }
  });

  return backupRecord;
}

/**
 * Generate Associated Reports into the PC directory
 */
function generateAssociatedReports(db, dirs, dateStr) {
  const users = Object.values(db.users || {});

  // 1. Account Registry Report (CSV & JSON)
  const accountHeaders = [
    { key: 'id', label: 'Account ID' },
    { key: 'username', label: 'Username' },
    { key: 'displayName', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'grade', label: 'Grade' },
    { key: 'plan', label: 'Plan' },
    { key: 'accountStatus', label: 'Status' },
    { key: 'emailVerified', label: 'Verified' },
    { key: 'trialActive', label: 'Trial Active' },
    { key: 'trialDaysRemaining', label: 'Trial Days Left' },
    { key: 'school', label: 'School' },
    { key: 'createdAt', label: 'Created At' },
    { key: 'lastLoginAt', label: 'Last Login' }
  ];

  const accountRows = users.map(u => ({
    id: u.id,
    username: u.username,
    displayName: u.displayName || u.username,
    email: u.email || '',
    role: u.role || 'student',
    grade: u.grade || '',
    plan: u.plan || 'standard',
    accountStatus: u.accountStatus || (u.isSuspended ? 'suspended' : 'active'),
    emailVerified: u.emailVerified ? 'YES' : 'NO',
    trialActive: u.trial?.active ? 'YES' : 'NO',
    trialDaysRemaining: u.trial?.daysRemaining !== undefined ? u.trial.daysRemaining : '',
    school: u.school || '',
    createdAt: u.createdAt || '',
    lastLoginAt: u.lastLoginAt || ''
  }));

  const accountsCsv = arrayToCsv(accountHeaders, accountRows);
  fs.writeFileSync(path.join(dirs.accountReportsDir, `myro-accounts-${dateStr}.csv`), accountsCsv, 'utf8');
  fs.writeFileSync(path.join(dirs.accountReportsDir, `myro-accounts-${dateStr}.json`), JSON.stringify(accountRows, null, 2), 'utf8');

  // 2. Trial Reports (CSV & JSON)
  const trialUsers = users.filter(u => u.trial || u.role === 'independent' || u.role === 'student');
  const trialHeaders = [
    { key: 'username', label: 'Username' },
    { key: 'displayName', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'plan', label: 'Plan' },
    { key: 'trialActive', label: 'Active' },
    { key: 'status', label: 'Status' },
    { key: 'startDate', label: 'Start Date' },
    { key: 'endDate', label: 'End Date' },
    { key: 'daysRemaining', label: 'Days Remaining' }
  ];

  const trialRows = trialUsers.map(u => ({
    username: u.username,
    displayName: u.displayName || u.username,
    email: u.email || '',
    plan: u.trial?.plan || u.plan || '',
    trialActive: u.trial?.active ? 'ACTIVE' : 'INACTIVE',
    status: u.trial?.status || (u.trial?.active ? 'active' : 'expired'),
    startDate: u.trial?.startDate || u.createdAt || '',
    endDate: u.trial?.endDate || '',
    daysRemaining: u.trial?.daysRemaining !== undefined ? u.trial.daysRemaining : 0
  }));

  const trialsCsv = arrayToCsv(trialHeaders, trialRows);
  fs.writeFileSync(path.join(dirs.trialReportsDir, `myro-trials-${dateStr}.csv`), trialsCsv, 'utf8');
  fs.writeFileSync(path.join(dirs.trialReportsDir, `myro-trials-${dateStr}.json`), JSON.stringify(trialRows, null, 2), 'utf8');

  // 3. Subscription & Billing Reports
  const subHeaders = [
    { key: 'username', label: 'Account' },
    { key: 'plan', label: 'Plan Code' },
    { key: 'pricing', label: 'Monthly Rate' },
    { key: 'currency', label: 'Currency' },
    { key: 'billingStatus', label: 'Status' },
    { key: 'role', label: 'Role' },
    { key: 'enrolledDate', label: 'Enrolled' }
  ];

  const subRows = users.map(u => ({
    username: u.username,
    plan: u.plan || 'standard',
    pricing: u.plan === 'independent_learning' ? '$5.00 / month' : (u.plan === 'school_subscription' || u.role === 'school_admin' ? 'School Package (KSh / term)' : 'Free (Covered)'),
    currency: u.plan === 'independent_learning' ? 'USD' : (u.plan === 'school_subscription' || u.role === 'school_admin' ? 'KES' : 'KES'),
    billingStatus: u.trial?.active ? '3-Day Free Trial' : 'Active Plan',
    role: u.role || 'student',
    enrolledDate: u.createdAt || ''
  }));

  const subCsv = arrayToCsv(subHeaders, subRows);
  fs.writeFileSync(path.join(dirs.subscriptionReportsDir, `myro-subscriptions-${dateStr}.csv`), subCsv, 'utf8');
  fs.writeFileSync(path.join(dirs.subscriptionReportsDir, `myro-subscriptions-${dateStr}.json`), JSON.stringify(subRows, null, 2), 'utf8');

  // 4. Audit Reports (Recent 500 events)
  const auditEvents = (db.auditEvents || []).slice(0, 500);
  const auditHeaders = [
    { key: 'id', label: 'Event ID' },
    { key: 'timestamp', label: 'Timestamp (UTC)' },
    { key: 'eventType', label: 'Event Type' },
    { key: 'actor', label: 'Actor Type' },
    { key: 'actorUsername', label: 'Actor' },
    { key: 'targetId', label: 'Target ID' },
    { key: 'outcome', label: 'Outcome' },
    { key: 'severity', label: 'Severity' }
  ];
  const auditCsv = arrayToCsv(auditHeaders, auditEvents);
  fs.writeFileSync(path.join(dirs.auditReportsDir, `myro-audit-${dateStr}.csv`), auditCsv, 'utf8');

  // 5. System Health Snapshot
  const healthSnapshot = {
    timestamp: new Date().toISOString(),
    database: {
      totalUsers: users.length,
      totalProfiles: Object.keys(db.profiles || {}).length,
      totalXpTransactions: (db.xpLedger || []).length,
      totalAuditEvents: (db.auditEvents || []).length
    },
    system: {
      nodeVersion: process.version,
      platform: process.platform,
      memoryUsageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      uptimeSeconds: Math.round(process.uptime())
    }
  };
  fs.writeFileSync(path.join(dirs.systemHealthDir, `myro-health-${dateStr}.json`), JSON.stringify(healthSnapshot, null, 2), 'utf8');
}

/**
 * AUTOMATED BACKUP VERIFICATION & TEST RESTORATION
 * Decrypts, verifies checksums, loads into isolated test memory, and asserts database validity
 */
function verifyAndTestRestore(backupIdOrFilename, { baseDir = DEFAULT_BASE_DIR, db = null } = {}) {
  const dirs = ensureBackupDirectoryStructure(baseDir);
  const manifestPath = path.join(dirs.backupsDir, 'manifest.json');
  const key = getBackupEncryptionKey();

  if (!fs.existsSync(manifestPath)) {
    return { success: false, error: 'Manifest file not found in Backups directory.' };
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const backup = manifest.backups.find(b =>
    b.id === backupIdOrFilename ||
    b.filename === backupIdOrFilename ||
    b.encryptedFilename === backupIdOrFilename
  );

  if (!backup) {
    return { success: false, error: `Backup record ${backupIdOrFilename} not found in manifest.` };
  }

  const plainPath = path.join(dirs.backupsDir, backup.filename);
  const encPath = path.join(dirs.backupsDir, backup.encryptedFilename);

  // 1. Verify existence of backup artifacts
  if (!fs.existsSync(plainPath) || !fs.existsSync(encPath)) {
    return { success: false, error: 'Backup physical files missing from disk.' };
  }

  // 2. Verify SHA-256 Checksums
  const plainBuffer = fs.readFileSync(plainPath);
  const encBuffer = fs.readFileSync(encPath);

  const calcPlainSha = crypto.createHash('sha256').update(plainBuffer).digest('hex');
  const calcEncSha = crypto.createHash('sha256').update(encBuffer).digest('hex');

  const plainShaValid = (calcPlainSha === backup.sha256Plaintext);
  const encShaValid = (calcEncSha === backup.sha256Encrypted);

  if (!plainShaValid || !encShaValid) {
    const err = `Cryptographic checksum verification failed: Plaintext SHA Match=${plainShaValid}, Encrypted SHA Match=${encShaValid}`;
    logVerificationResult(dirs, backup.id, false, err);
    return { success: false, error: err };
  }

  // 3. Test AES-256-GCM Decryption
  let decryptedBuffer;
  try {
    decryptedBuffer = decryptBuffer(encBuffer, key);
  } catch (err) {
    const decErr = 'AES-256-GCM Authenticated Decryption Failed: ' + err.message;
    logVerificationResult(dirs, backup.id, false, decErr);
    return { success: false, error: decErr };
  }

  // 4. Test Restoration into Isolated In-Memory Database
  let restoredDb;
  try {
    restoredDb = JSON.parse(decryptedBuffer.toString('utf8'));
  } catch (err) {
    const jsonErr = 'Corrupted database payload: Failed to parse restored JSON: ' + err.message;
    logVerificationResult(dirs, backup.id, false, jsonErr);
    return { success: false, error: jsonErr };
  }

  // 5. Structural & Relational Integrity Assertions
  const requiredKeys = ['users', 'profiles', 'sessions', 'xpLedger'];
  for (const rk of requiredKeys) {
    if (!restoredDb[rk]) {
      const structErr = `Restored database failed schema validation: Missing required key '${rk}'`;
      logVerificationResult(dirs, backup.id, false, structErr);
      return { success: false, error: structErr };
    }
  }

  const restoredUserCount = Object.keys(restoredDb.users || {}).length;
  if (restoredUserCount === 0 && backup.recordCounts.users > 0) {
    const lossErr = 'Restored database empty: 0 users restored when manifest recorded ' + backup.recordCounts.users;
    logVerificationResult(dirs, backup.id, false, lossErr);
    return { success: false, error: lossErr };
  }

  // Update backup verification record
  backup.verified = true;
  backup.status = 'verified';
  backup.verificationResult = {
    verifiedAt: new Date().toISOString(),
    checksumValid: true,
    decryptionValid: true,
    restorationValid: true,
    restoredUsers: restoredUserCount,
    restoredProfiles: Object.keys(restoredDb.profiles || {}).length
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  // Update in live db if provided
  if (db) {
    db.backupVerification = {
      lastVerifiedAt: new Date().toISOString(),
      backupId: backup.id,
      status: 'verified_healthy',
      checksumVerified: true,
      recordsCount: restoredUserCount,
      details: `Successfully restored and validated ${restoredUserCount} user accounts and ${backup.recordCounts.xpLedger || 0} XP ledger transactions.`
    };
    const dbBak = (db.backupHistory || []).find(b => b.id === backup.id);
    if (dbBak) {
      dbBak.verified = true;
      dbBak.status = 'verified';
      dbBak.verificationResult = backup.verificationResult;
    }
  }

  logVerificationResult(dirs, backup.id, true, `Restoration verified successfully with ${restoredUserCount} accounts.`);

  return {
    success: true,
    verified: true,
    backupId: backup.id,
    restoredAccounts: restoredUserCount,
    checksumValid: true,
    decryptionValid: true,
    message: 'Backup integrity verified. Decryption and test restoration passed 100% of checks.'
  };
}

function logVerificationResult(dirs, backupId, success, details) {
  const logFile = path.join(dirs.backupLogsDir, 'verification-log.json');
  let logs = [];
  if (fs.existsSync(logFile)) {
    try { logs = JSON.parse(fs.readFileSync(logFile, 'utf8')); } catch (e) {}
  }
  logs.unshift({
    timestamp: new Date().toISOString(),
    backupId,
    success,
    details
  });
  if (logs.length > 100) logs.pop();
  fs.writeFileSync(logFile, JSON.stringify(logs, null, 2), 'utf8');
}

/**
 * Get current backup status and list of all backups
 */
function getBackupStatus(db, baseDir = DEFAULT_BASE_DIR) {
  const dirs = ensureBackupDirectoryStructure(baseDir);
  const manifestPath = path.join(dirs.backupsDir, 'manifest.json');
  let backups = [];

  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      backups = manifest.backups || [];
    } catch (e) {}
  }

  const latestBackup = backups[0] || null;
  const verifiedCount = backups.filter(b => b.verified).length;

  return {
    baseDir,
    totalBackups: backups.length,
    verifiedBackups: verifiedCount,
    latestBackup,
    verification: db?.backupVerification || {
      status: 'pending',
      lastVerifiedAt: null
    },
    backups: backups.slice(0, 20)
  };
}

module.exports = {
  DEFAULT_BASE_DIR,
  ensureBackupDirectoryStructure,
  getBackupEncryptionKey,
  encryptBuffer,
  decryptBuffer,
  createFullDatabaseBackup,
  verifyAndTestRestore,
  getBackupStatus,
  generateAssociatedReports,
  sanitizeCsvCell,
  arrayToCsv
};

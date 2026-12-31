const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'db.json');
const BACKUP_PATH = path.join(__dirname, 'data', `db_pre_owner_migration_${Date.now()}.json`);

if (!fs.existsSync(DB_PATH)) {
  console.error('db.json not found at', DB_PATH);
  process.exit(1);
}

// 1. Create a safe pre-migration backup
const rawData = fs.readFileSync(DB_PATH, 'utf8');
fs.writeFileSync(BACKUP_PATH, rawData, 'utf8');
console.log('✓ Created safe pre-migration database snapshot at:', BACKUP_PATH);

const db = JSON.parse(rawData);

// 2. Initialize required collections
if (!Array.isArray(db.auditEvents)) db.auditEvents = [];
if (!Array.isArray(db.backupHistory)) db.backupHistory = [];
if (!Array.isArray(db.billingTransactions)) db.billingTransactions = [];
if (!db.backupVerification) {
  db.backupVerification = {
    lastVerifiedAt: null,
    status: 'unverified',
    checksumVerified: false,
    recordsCount: 0,
    details: 'Initial verification pending'
  };
}

if (!db.ownerSettings) {
  db.ownerSettings = {
    platformName: 'Myro Education Platform',
    founderUsername: 'kingmo',
    backupDirectory: path.join(__dirname, 'Myro-Owner-Records'),
    backupIntervalHours: 6,
    autoBackupEnabled: true,
    mfaRequiredForDangerousActions: true,
    sessionTimeoutMinutes: 60,
    alertsWebhookUrl: 'https://discord.com/api/webhooks/myro-owner-alerts',
    emailNotificationsEnabled: true
  };
}

// 3. Normalize user lifecycle fields across all accounts in db.users
let usersUpdated = 0;
const now = new Date();

for (const [username, user] of Object.entries(db.users || {})) {
  let changed = false;

  if (!user.accountStatus) {
    user.accountStatus = 'active';
    changed = true;
  }
  if (user.isSuspended === undefined) {
    user.isSuspended = false;
    changed = true;
  }
  if (user.emailVerified === undefined) {
    user.emailVerified = (username === 'kingmo' || user.role === 'teacher' || user.role === 'school_admin');
    changed = true;
  }
  if (!user.createdAt) {
    user.createdAt = new Date(Date.now() - 30 * 86400000).toISOString();
    changed = true;
  }

  // Find most recent session timestamp as lastLoginAt
  const userSessions = Object.values(db.sessions || {}).filter(s => s.username === username || s.userId === user.id);
  if (userSessions.length > 0) {
    const latest = Math.max(...userSessions.map(s => s.createdAt || 0));
    if (latest > 0) {
      user.lastLoginAt = new Date(latest).toISOString();
      changed = true;
    }
  }

  // Standardize trial
  if (!user.trial && (user.role === 'independent' || user.role === 'student')) {
    const start = new Date(user.createdAt);
    const end = new Date(start.getTime() + 14 * 86400000);
    const active = end > now;
    user.trial = {
      active,
      status: active ? 'active' : 'expired',
      plan: user.plan || (user.role === 'independent' ? 'independent_learning' : 'myro_student'),
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      daysRemaining: active ? Math.max(0, Math.ceil((end - now) / 86400000)) : 0
    };
    changed = true;
  } else if (user.trial && user.trial.endDate) {
    const end = new Date(user.trial.endDate);
    const active = end > now && user.trial.active !== false;
    user.trial.active = active;
    user.trial.status = active ? 'active' : (user.trial.status || 'expired');
    user.trial.daysRemaining = active ? Math.max(0, Math.ceil((end - now) / 86400000)) : 0;
    changed = true;
  }

  if (changed) usersUpdated++;
}

// 4. Ensure owner account 'kingmo' has role 'owner'
if (db.users['kingmo']) {
  db.users['kingmo'].role = 'owner';
  db.users['kingmo'].displayName = db.users['kingmo'].displayName || 'Mohamed (Platform Owner)';
  db.users['kingmo'].accountStatus = 'active';
  db.users['kingmo'].isSuspended = false;
  db.users['kingmo'].emailVerified = true;
  db.users['kingmo'].mfaEnabled = db.users['kingmo'].mfaEnabled || false;
}

// 5. Seed initial auditEvents from securityAuditLogs if auditEvents is empty
if (db.auditEvents.length === 0 && Array.isArray(db.securityAuditLogs)) {
  console.log(`Seeding auditEvents from ${db.securityAuditLogs.length} historical security logs...`);
  db.auditEvents = db.securityAuditLogs.slice(0, 300).map(log => ({
    id: 'evt_' + (log.id ? log.id.replace('sec_', '') : Date.now()),
    eventType: log.action || 'system.event',
    timestamp: log.timestamp || new Date().toISOString(),
    actor: log.username === 'kingmo' ? 'owner' : (log.username ? 'user' : 'system'),
    actorId: log.userId || null,
    actorUsername: log.username || 'system',
    targetId: log.resource || log.userId || null,
    targetType: 'account',
    outcome: log.status || 'success',
    severity: log.status === 'denied' ? 'warning' : 'info',
    details: log.details || {},
    ipAddress: log.ip || '127.0.0.1'
  }));
}

// Add system migration event
db.auditEvents.unshift({
  id: 'evt_migration_' + Date.now(),
  eventType: 'system.migration',
  timestamp: new Date().toISOString(),
  actor: 'system',
  actorId: 'system-migration',
  actorUsername: 'system',
  targetId: 'db.json',
  targetType: 'database',
  outcome: 'success',
  severity: 'info',
  details: {
    migration: 'owner_control_centre_foundation',
    usersNormalized: usersUpdated,
    timestamp: new Date().toISOString()
  },
  ipAddress: '127.0.0.1'
});

fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
console.log(`✓ Migration completed successfully: Normalized ${usersUpdated} user accounts and initialized Owner Control Centre foundation.`);

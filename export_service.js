// =============================================================================
// Torch Grab EXPORT & REPORTING SERVICE
// Secure CSV / JSON Generation, Formula Injection Shield, & Data Sanitization
// =============================================================================

const backupService = require('./backup_service');
const integrityEngine = require('./integrity_engine');
const auditService = require('./audit_ledger_service');

function sanitizeCell(val) {
  return backupService.sanitizeCsvCell(val);
}

function arrayToCsv(headers, rows) {
  return backupService.arrayToCsv(headers, rows);
}

/**
 * Generate Accounts Registry Export (CSV or JSON)
 */
function exportAccounts(db, format = 'csv') {
  const users = Object.values(db.users || {});
  const profiles = db.profiles || {};

  const rows = users.map(u => {
    const prof = profiles[u.studentProfileId || ('student-' + u.username)] || {};
    return {
      id: u.id,
      username: u.username,
      displayName: u.displayName || u.username,
      email: u.email || '',
      role: u.role || 'student',
      grade: u.grade || prof.grade || 'Grade 8',
      plan: u.plan || 'standard',
      accountStatus: u.accountStatus || (u.isSuspended ? 'suspended' : 'active'),
      emailVerified: u.emailVerified ? 'YES' : 'NO',
      trialActive: u.trial?.active ? 'YES' : 'NO',
      trialStatus: u.trial?.status || (u.trial?.active ? 'active' : 'none'),
      trialDaysRemaining: u.trial?.daysRemaining !== undefined ? u.trial.daysRemaining : '',
      school: u.school || (u.role === 'independent' ? 'Independent' : ''),
      createdAt: u.createdAt || '',
      lastLoginAt: u.lastLoginAt || '',
      totalXp: prof.totalXp || 0,
      streakDays: prof.streakDays || 0
    };
  });

  if (format === 'json') {
    return {
      contentType: 'application/json',
      filename: `torch-grab-accounts-${new Date().toISOString().split('T')[0]}.json`,
      content: JSON.stringify(rows, null, 2)
    };
  }

  const headers = [
    { key: 'id', label: 'Account ID' },
    { key: 'username', label: 'Username' },
    { key: 'displayName', label: 'Display Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Account Role' },
    { key: 'grade', label: 'Grade' },
    { key: 'plan', label: 'Subscription Plan' },
    { key: 'accountStatus', label: 'Account Status' },
    { key: 'emailVerified', label: 'Email Verified' },
    { key: 'trialActive', label: 'Trial Active' },
    { key: 'trialStatus', label: 'Trial Status' },
    { key: 'trialDaysRemaining', label: 'Trial Days Left' },
    { key: 'school', label: 'School Connection' },
    { key: 'createdAt', label: 'Registered Date' },
    { key: 'lastLoginAt', label: 'Last Login' },
    { key: 'totalXp', label: 'Verified XP' },
    { key: 'streakDays', label: 'Streak Days' }
  ];

  return {
    contentType: 'text/csv; charset=utf-8',
    filename: `torch-grab-accounts-${new Date().toISOString().split('T')[0]}.csv`,
    content: arrayToCsv(headers, rows)
  };
}

/**
 * Generate Trials Lifecycle Export
 */
function exportTrials(db, format = 'csv') {
  const users = Object.values(db.users || {});
  const trialUsers = users.filter(u => u.trial || u.role === 'independent' || u.role === 'student');

  const rows = trialUsers.map(u => ({
    username: u.username,
    displayName: u.displayName || u.username,
    email: u.email || '',
    role: u.role || 'student',
    plan: u.trial?.plan || u.plan || 'standard',
    trialActive: u.trial?.active ? 'YES' : 'NO',
    status: u.trial?.status || (u.trial?.active ? 'active' : 'expired'),
    startDate: u.trial?.startDate || u.createdAt || '',
    endDate: u.trial?.endDate || '',
    daysRemaining: u.trial?.daysRemaining !== undefined ? u.trial.daysRemaining : 0
  }));

  if (format === 'json') {
    return {
      contentType: 'application/json',
      filename: `torch-grab-trials-${new Date().toISOString().split('T')[0]}.json`,
      content: JSON.stringify(rows, null, 2)
    };
  }

  const headers = [
    { key: 'username', label: 'Username' },
    { key: 'displayName', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'plan', label: 'Plan' },
    { key: 'trialActive', label: 'Trial Active' },
    { key: 'status', label: 'Trial Status' },
    { key: 'startDate', label: 'Start Date' },
    { key: 'endDate', label: 'End Date' },
    { key: 'daysRemaining', label: 'Days Left' }
  ];

  return {
    contentType: 'text/csv; charset=utf-8',
    filename: `torch-grab-trials-${new Date().toISOString().split('T')[0]}.csv`,
    content: arrayToCsv(headers, rows)
  };
}

/**
 * Generate Audit Trail Export
 */
function exportAudit(db, format = 'csv') {
  const events = (db.auditEvents || []).slice(0, 1000);

  if (format === 'json') {
    return {
      contentType: 'application/json',
      filename: `torch-grab-audit-${new Date().toISOString().split('T')[0]}.json`,
      content: JSON.stringify(events, null, 2)
    };
  }

  const headers = [
    { key: 'id', label: 'Event ID' },
    { key: 'timestamp', label: 'Timestamp (UTC)' },
    { key: 'eventType', label: 'Event Type' },
    { key: 'actor', label: 'Actor Type' },
    { key: 'actorUsername', label: 'Actor Username' },
    { key: 'targetId', label: 'Target ID' },
    { key: 'targetType', label: 'Target Type' },
    { key: 'outcome', label: 'Outcome' },
    { key: 'severity', label: 'Severity' },
    { key: 'ipAddress', label: 'IP Address' }
  ];

  return {
    contentType: 'text/csv; charset=utf-8',
    filename: `torch-grab-audit-${new Date().toISOString().split('T')[0]}.csv`,
    content: arrayToCsv(headers, events)
  };
}

/**
 * Generate Integrity Report Export
 */
function exportIntegrity(db, format = 'csv') {
  const scan = integrityEngine.scanIntegrity(db);

  if (format === 'json') {
    return {
      contentType: 'application/json',
      filename: `torch-grab-integrity-${new Date().toISOString().split('T')[0]}.json`,
      content: JSON.stringify(scan, null, 2)
    };
  }

  const headers = [
    { key: 'id', label: 'Issue ID' },
    { key: 'category', label: 'Anomaly Category' },
    { key: 'severity', label: 'Severity' },
    { key: 'username', label: 'Account Involved' },
    { key: 'title', label: 'Title' },
    { key: 'description', label: 'Description' },
    { key: 'suggestedAction', label: 'Remediation' }
  ];

  return {
    contentType: 'text/csv; charset=utf-8',
    filename: `torch-grab-integrity-${new Date().toISOString().split('T')[0]}.csv`,
    content: arrayToCsv(headers, scan.issues)
  };
}

module.exports = {
  exportAccounts,
  exportTrials,
  exportAudit,
  exportIntegrity
};

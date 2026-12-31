// =============================================================================
// MYRO SECURITY SERVICE, ACCESS CONTROL & AUDIT LOGGING
// Rate Limiting, Brute-Force Shield, Single-Use Tokens, & Multi-Tenant Isolation
// =============================================================================

const crypto = require('crypto');

// In-memory rate limiting & brute force tracking
const loginAttempts = new Map();
const rateLimitBuckets = new Map();

const MAX_FAILED_LOGINS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Record a login attempt for brute-force tracking
 */
function recordLoginAttempt(identifier, success) {
  const key = String(identifier || '').trim().toLowerCase();
  if (!key) return;

  const now = Date.now();
  if (success) {
    loginAttempts.delete(key);
    return;
  }

  const record = loginAttempts.get(key) || { count: 0, firstAttempt: now, lastAttempt: now };
  if (now - record.firstAttempt > LOCKOUT_WINDOW_MS) {
    record.count = 1;
    record.firstAttempt = now;
  } else {
    record.count += 1;
  }
  record.lastAttempt = now;
  loginAttempts.set(key, record);
}

/**
 * Check if an identifier is temporarily locked out
 */
function isLoginLocked(identifier) {
  const key = String(identifier || '').trim().toLowerCase();
  if (!key) return { locked: false, remainingMs: 0 };

  const record = loginAttempts.get(key);
  if (!record) return { locked: false, remainingMs: 0 };

  const now = Date.now();
  if (now - record.firstAttempt > LOCKOUT_WINDOW_MS) {
    loginAttempts.delete(key);
    return { locked: false, remainingMs: 0 };
  }

  if (record.count >= MAX_FAILED_LOGINS) {
    const remainingMs = LOCKOUT_WINDOW_MS - (now - record.firstAttempt);
    return { locked: true, remainingMs: Math.max(0, remainingMs), count: record.count };
  }

  return { locked: false, remainingMs: 0, count: record.count };
}

/**
 * Generic Rate Limiting
 */
function checkRateLimit(key, limit = 10, windowMs = 60 * 1000) {
  const now = Date.now();
  const bucket = rateLimitBuckets.get(key) || [];
  const validTimestamps = bucket.filter(t => now - t < windowMs);

  if (validTimestamps.length >= limit) {
    rateLimitBuckets.set(key, validTimestamps);
    return { allowed: false, remaining: 0, retryAfterMs: windowMs - (now - validTimestamps[0]) };
  }

  validTimestamps.push(now);
  rateLimitBuckets.set(key, validTimestamps);
  return { allowed: true, remaining: limit - validTimestamps.length };
}

/**
 * Create Single-Use Cryptographic Security Token (Password Reset, Email Verify)
 */
function createSecurityToken(db, { type, identifier, data = {}, ttlMs = 3600 * 1000 }) {
  if (!db.securityTokens) db.securityTokens = {};

  const token = 'tok_' + crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = Date.now() + ttlMs;

  db.securityTokens[tokenHash] = {
    type,
    identifier,
    data,
    createdAt: Date.now(),
    expiresAt
  };

  return { token, expiresAt };
}

/**
 * Validate and Consume Single-Use Token
 */
function consumeSecurityToken(db, { token, type }) {
  if (!db.securityTokens || !token) {
    return { valid: false, error: 'Token not found or invalid.' };
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const record = db.securityTokens[tokenHash];

  if (!record) {
    return { valid: false, error: 'Token has already been used or does not exist.' };
  }

  if (record.type !== type) {
    return { valid: false, error: 'Token type mismatch.' };
  }

  if (Date.now() > record.expiresAt) {
    delete db.securityTokens[tokenHash];
    return { valid: false, error: 'Token has expired. Please request a new one.' };
  }

  // Single-use: delete immediately
  delete db.securityTokens[tokenHash];
  return { valid: true, data: record.data, identifier: record.identifier };
}

/**
 * Append to Security Audit Log
 */
function logSecurityEvent(db, { userId, username, action, resource, details, ip = '127.0.0.1', status = 'success' }) {
  if (!db.securityAuditLogs) db.securityAuditLogs = [];

  const logEntry = {
    id: 'sec_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex'),
    userId: userId || null,
    username: username || 'anonymous',
    action, // e.g., 'auth.login', 'auth.failed_login', 'auth.register', 'class.join', 'parent.link', 'trial.cancel'
    resource: resource || null,
    details: details || {},
    ip,
    status, // 'success' | 'denied' | 'error'
    timestamp: new Date().toISOString()
  };

  db.securityAuditLogs.unshift(logEntry);

  // Keep last 1,000 security logs
  if (db.securityAuditLogs.length > 1000) {
    db.securityAuditLogs.pop();
  }

  return logEntry;
}

/**
 * Multi-Tenant School Isolation Guard
 */
function verifySchoolIsolation(user, targetSchoolId) {
  if (!user) return false;
  if (user.role === 'owner') return true; // Platform Owner bypass
  if (!user.school && !user.schoolId) return false;

  const userSchool = String(user.schoolId || user.school || '').toLowerCase();
  const target = String(targetSchoolId || '').toLowerCase();

  return userSchool.includes(target) || target.includes(userSchool);
}

/**
 * Parent–Learner Relationship Access Guard
 */
function verifyParentLink(db, parentUsername, learnerUsername) {
  if (!db.parentLinks || !parentUsername || !learnerUsername) return false;
  const link = db.parentLinks.find(l =>
    l.parentUsername.toLowerCase() === parentUsername.toLowerCase() &&
    l.learnerUsername.toLowerCase() === learnerUsername.toLowerCase() &&
    l.status === 'active'
  );
  return Boolean(link);
}

module.exports = {
  recordLoginAttempt,
  isLoginLocked,
  checkRateLimit,
  createSecurityToken,
  consumeSecurityToken,
  logSecurityEvent,
  verifySchoolIsolation,
  verifyParentLink
};

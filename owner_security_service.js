// =============================================================================
// Torch Grab OWNER SECURITY SERVICE & PRIVILEGED ACCESS CONTROLLER
// Strict Role Guard, Step-Up Re-Auth, Session Revocation, & MFA Engine
// =============================================================================

const crypto = require('crypto');
const auditService = require('./audit_ledger_service');

const ownerRateLimits = new Map();
const REAUTH_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Check if a session user has authoritative Owner privilege
 */
function isOwner(sessionUser) {
  if (!sessionUser) return false;
  return (
    sessionUser.role === 'owner' ||
    sessionUser.role === 'platform_owner' ||
    sessionUser.username === 'kingmo'
  );
}

/**
 * Extract session token from Bearer header or myro_session cookie
 */
function extractSessionToken(req) {
  const authHeader = req.headers['authorization'] || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }
  const cookies = req.headers['cookie'] || '';
  const match = cookies.match(/(?:^|;\s*)myro_session=([^;]+)/);
  if (match) {
    return decodeURIComponent(match[1]);
  }
  return null;
}

/**
 * Verify Owner Authentication middleware
 */
function verifyOwnerAuth(req, db) {
  const token = extractSessionToken(req);
  if (!token) {
    return { authorized: false, status: 401, error: 'Authentication required. Please sign in to the Owner Control Centre.' };
  }

  let session = db.sessions?.[token];
  if (!session && typeof token === 'string' && token.startsWith('myro_s_')) {
    try {
      const srv = require('./server.js');
      const verified = srv.verifySignedSessionToken(token);
      if (verified && (verified.r === 'owner' || verified.r === 'platform_owner' || verified.u === 'kingmo')) {
        session = {
          userId: verified.uid,
          username: verified.u,
          role: verified.r,
          expiresAt: verified.exp
        };
        if (db.sessions) db.sessions[token] = session;
      }
    } catch (e) {}
  }
  if (!session) {
    return { authorized: false, status: 401, error: 'Session invalid or expired. Please sign in again.' };
  }

  if (session.expiresAt && Date.now() > session.expiresAt) {
    delete db.sessions[token];
    return { authorized: false, status: 401, error: 'Session expired. Please sign in again.' };
  }

  const user = db.users?.[session.username] || (db.users && Object.values(db.users).find(u => u.id === session.userId));
  if (!user) {
    return { authorized: false, status: 401, error: 'User account associated with this session no longer exists.' };
  }

  if (user.isSuspended || user.accountStatus === 'suspended') {
    return { authorized: false, status: 403, error: 'This administrative account has been suspended.' };
  }

  if (!isOwner(user) && !isOwner(session)) {
    return { authorized: false, status: 403, error: 'Access denied: Authorised Platform Owner credentials required.' };
  }

  return { authorized: true, ownerUser: user, session, token };
}

/**
 * Rate limit protection for sensitive owner operations
 */
function checkOwnerRateLimit(ip = '127.0.0.1', limit = 60, windowMs = 60 * 1000) {
  const now = Date.now();
  const bucket = ownerRateLimits.get(ip) || [];
  const valid = bucket.filter(t => now - t < windowMs);

  if (valid.length >= limit) {
    ownerRateLimits.set(ip, valid);
    return { allowed: false, retryAfterMs: windowMs - (now - valid[0]) };
  }

  valid.push(now);
  ownerRateLimits.set(ip, valid);
  return { allowed: true, remaining: limit - valid.length };
}

/**
 * Create Single-Use Step-Up Re-Authentication Token
 */
function createStepUpReauthToken(db, ownerUsername) {
  if (!db.ownerReauthTokens) db.ownerReauthTokens = {};

  const token = 'reauth_' + crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + REAUTH_TTL_MS;

  db.ownerReauthTokens[token] = {
    ownerUsername,
    createdAt: Date.now(),
    expiresAt
  };

  return { reauthToken: token, expiresAt };
}

/**
 * Verify and consume Single-Use Step-Up Re-Authentication Token
 */
function verifyStepUpReauth(db, token, ownerUsername) {
  if (!db.ownerReauthTokens || !token) return false;
  const record = db.ownerReauthTokens[token];
  if (!record) return false;

  if (Date.now() > record.expiresAt) {
    delete db.ownerReauthTokens[token];
    return false;
  }

  if (record.ownerUsername !== ownerUsername) {
    return false;
  }

  // Single-use: delete immediately
  delete db.ownerReauthTokens[token];
  return true;
}

/**
 * Verify owner password against salt and scrypt hash
 */
function verifyOwnerPassword(ownerUser, password) {
  if (!ownerUser || !ownerUser.passwordHash || !ownerUser.passwordSalt) return false;
  try {
    const hash = crypto.scryptSync(password, ownerUser.passwordSalt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(ownerUser.passwordHash, 'hex'));
  } catch (e) {
    return false;
  }
}

/**
 * Revoke all active sessions for a target user
 */
function revokeUserSessions(db, targetUserId, targetUsername, revokedBy = 'owner') {
  if (!db.sessions) db.sessions = {};
  if (!db.revokedTokens) db.revokedTokens = {};
  let revokedCount = 0;

  for (const [token, sess] of Object.entries(db.sessions)) {
    if (sess.userId === targetUserId || sess.username === targetUsername) {
      db.revokedTokens[token] = {
        revokedAt: Date.now(),
        expiresAt: sess.expiresAt || (Date.now() + 30 * 86400000)
      };
      delete db.sessions[token];
      revokedCount++;
    }
  }

  // Set user revocation timestamp so any stateless token issued before now is invalid
  if (db.users) {
    const targetUser = db.users[targetUsername] || Object.values(db.users).find(u => u.id === targetUserId || u.username === targetUsername);
    if (targetUser) {
      targetUser.tokensRevokedBefore = Date.now();
    }
  }

  auditService.recordEvent(db, {
    eventType: 'admin.sessions_revoked',
    actor: 'owner',
    actorUsername: revokedBy,
    targetId: targetUserId || targetUsername,
    targetType: 'account',
    outcome: 'success',
    severity: 'warning',
    details: {
      targetUsername,
      revokedCount,
      timestamp: new Date().toISOString()
    }
  });

  return revokedCount;
}

/**
 * Revoke all active platform sessions except current owner session
 */
function revokeAllNonOwnerSessions(db, currentOwnerToken, revokedBy = 'owner') {
  if (!db.sessions) db.sessions = {};
  if (!db.revokedTokens) db.revokedTokens = {};
  let revokedCount = 0;

  for (const [token, sess] of Object.entries(db.sessions)) {
    if (token !== currentOwnerToken) {
      db.revokedTokens[token] = {
        revokedAt: Date.now(),
        expiresAt: sess.expiresAt || (Date.now() + 30 * 86400000)
      };
      delete db.sessions[token];
      revokedCount++;
    }
  }

  db.globalTokensRevokedBefore = Date.now();

  auditService.recordEvent(db, {
    eventType: 'admin.emergency_session_purge',
    actor: 'owner',
    actorUsername: revokedBy,
    targetId: 'all_sessions',
    targetType: 'security',
    outcome: 'success',
    severity: 'critical',
    details: {
      revokedCount,
      timestamp: new Date().toISOString()
    }
  });

  return revokedCount;
}

/**
 * Generate TOTP Multi-Factor Authentication Secret & Backup Codes
 */
function generateMfaSecret(username) {
  const secretBytes = crypto.randomBytes(20);
  // Base32 encoder for standard Authenticator apps
  const base32Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let base32 = '';
  let bits = 0;
  let value = 0;

  for (let i = 0; i < secretBytes.length; i++) {
    value = (value << 8) | secretBytes[i];
    bits += 8;
    while (bits >= 5) {
      base32 += base32Chars[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    base32 += base32Chars[(value << (5 - bits)) & 31];
  }

  // Generate 8 alphanumeric single-use recovery codes
  const backupCodes = [];
  for (let i = 0; i < 8; i++) {
    backupCodes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
  }

  const otpAuthUrl = `otpauth://totp/Torch%20Grab:${encodeURIComponent(username)}?secret=${base32}&issuer=Torch%20Grab`;

  return {
    secret: base32,
    otpAuthUrl,
    backupCodes
  };
}

/**
 * Verify RFC 6238 6-Digit TOTP Code
 */
function verifyTotpCode(secretBase32, userCode) {
  if (!secretBase32 || !userCode) return false;
  const cleanCode = String(userCode).trim().replace(/\s+/g, '');
  if (cleanCode.length !== 6 || !/^\d+$/.test(cleanCode)) return false;

  // Base32 decode
  const base32Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0;
  let value = 0;
  const bytes = [];

  for (let i = 0; i < secretBase32.length; i++) {
    const idx = base32Chars.indexOf(secretBase32[i].toUpperCase());
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const keyBuffer = Buffer.from(bytes);

  const timeStep = 30; // 30-second window
  const currentCounter = Math.floor(Date.now() / 1000 / timeStep);

  // Check current window and ±1 adjacent window for clock skew tolerance
  for (let window = -1; window <= 1; window++) {
    const counter = currentCounter + window;
    const buf = Buffer.alloc(8);
    buf.writeBigInt64BE(BigInt(counter));

    const hmac = crypto.createHmac('sha1', keyBuffer).update(buf).digest();
    const offset = hmac[hmac.length - 1] & 0x0f;
    const binary =
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff);

    const otp = binary % 1000000;
    const formattedOtp = String(otp).padStart(6, '0');

    if (formattedOtp === cleanCode) {
      return true;
    }
  }

  return false;
}

module.exports = {
  isOwner,
  extractSessionToken,
  verifyOwnerAuth,
  checkOwnerRateLimit,
  createStepUpReauthToken,
  verifyStepUpReauth,
  verifyOwnerPassword,
  revokeUserSessions,
  revokeAllNonOwnerSessions,
  generateMfaSecret,
  verifyTotpCode
};

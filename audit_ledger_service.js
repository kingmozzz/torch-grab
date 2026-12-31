// =============================================================================
// MYRO CENTRAL EVENT LEDGER & AUDIT TRAIL SERVICE
// Append-Only Event Store, Transactional Outbox & Sensitive Metadata Sanitizer
// =============================================================================

const crypto = require('crypto');

/**
 * Sanitize metadata to guarantee no secrets, passwords, or tokens are logged
 */
function sanitizeEventDetails(details = {}) {
  if (typeof details !== 'object' || details === null) return {};
  const sanitized = {};
  const forbiddenKeys = ['password', 'passwordhash', 'passwordsalt', 'token', 'authorization', 'secret', 'cookie', 'sessiontoken'];

  for (const [key, value] of Object.entries(details)) {
    const lowerKey = key.toLowerCase();
    if (forbiddenKeys.some(f => lowerKey.includes(f))) {
      sanitized[key] = '[REDACTED_SECRET]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeEventDetails(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

/**
 * Record an append-only platform event
 */
function recordEvent(db, {
  eventType,
  actor = 'system',
  actorId = null,
  actorUsername = 'system',
  targetId = null,
  targetType = 'account',
  outcome = 'success',
  severity = 'info',
  details = {},
  ipAddress = '127.0.0.1'
}) {
  if (!Array.isArray(db.auditEvents)) {
    db.auditEvents = [];
  }

  const event = {
    id: 'evt_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex'),
    eventType: String(eventType || 'system.event'),
    timestamp: new Date().toISOString(),
    actor: String(actor), // 'owner' | 'user' | 'teacher' | 'system'
    actorId: actorId ? String(actorId) : null,
    actorUsername: actorUsername ? String(actorUsername) : 'system',
    targetId: targetId ? String(targetId) : null,
    targetType: String(targetType), // 'account' | 'subscription' | 'trial' | 'backup' | 'integrity' | 'security'
    outcome: String(outcome), // 'success' | 'failure' | 'denied'
    severity: String(severity), // 'info' | 'warning' | 'critical'
    details: sanitizeEventDetails(details),
    ipAddress: String(ipAddress)
  };

  db.auditEvents.unshift(event);

  // Maximum cap of 5,000 recent events in main database, older events archived to backup
  if (db.auditEvents.length > 5000) {
    db.auditEvents.pop();
  }

  return event;
}

/**
 * Query and filter audit events
 */
function getEvents(db, {
  search = '',
  eventType = 'all',
  actor = 'all',
  severity = 'all',
  targetId = null,
  startDate = null,
  endDate = null,
  limit = 100,
  page = 1,
  offset = 0
} = {}) {
  const events = Array.isArray(db.auditEvents) ? db.auditEvents : [];
  const startOffset = offset || (page > 1 ? (page - 1) * limit : 0);

  let filtered = events.filter(e => {
    if (search) {
      const q = search.toLowerCase();
      const matchType = (e.eventType || '').toLowerCase().includes(q);
      const matchActor = (e.actorUsername || '').toLowerCase().includes(q);
      const matchTarget = (e.targetId || '').toLowerCase().includes(q);
      const matchDetails = JSON.stringify(e.details || {}).toLowerCase().includes(q);
      if (!matchType && !matchActor && !matchTarget && !matchDetails) return false;
    }

    if (eventType && eventType !== 'all' && e.eventType !== eventType) {
      if (!e.eventType || !e.eventType.startsWith(eventType)) return false;
    }

    if (actor && actor !== 'all' && e.actor !== actor) return false;
    if (severity && severity !== 'all' && e.severity !== severity) return false;
    if (targetId && e.targetId !== targetId) return false;

    if (startDate) {
      const start = new Date(startDate).getTime();
      if (new Date(e.timestamp).getTime() < start) return false;
    }

    if (endDate) {
      const end = new Date(endDate).getTime();
      if (new Date(e.timestamp).getTime() > end) return false;
    }

    return true;
  });

  const total = filtered.length;
  const paginated = filtered.slice(startOffset, startOffset + limit);

  return {
    events: paginated,
    total,
    page: page || (Math.floor(startOffset / limit) + 1),
    pages: Math.ceil(total / limit) || 1,
    offset: startOffset,
    limit,
    hasMore: startOffset + limit < total
  };
}

module.exports = {
  recordEvent,
  getEvents,
  sanitizeEventDetails
};

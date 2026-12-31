/**
 * Myro Educational Platform — Privacy-Safe System Monitoring & Anomaly Reporting
 *
 * Detects, logs, and aggregates operational and security signals into SQLite
 * (`system_monitoring_events`) without storing student personal information (PII).
 */

'use strict';

const crypto = require('crypto');
const assessmentDb = require('./assessment_db');

const PII_KEYS = new Set([
  'email', 'password', 'passwordhash', 'passwordsalt', 'token', 'cookie',
  'authorization', 'firstname', 'lastname', 'displayname', 'name', 'phone',
  'studentname', 'parentemail', 'address', 'ip', 'submittedanswer'
]);

// Sliding-window request rate tracker (actorHash -> timestamps[])
const _rateBuckets = new Map();
const RATE_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_ANOMALY_THRESHOLD = 180; // >180 API hits/min from single non-load-test actor triggers warning

// In-memory runtime latency ring buffer for quick percentiles
const _latencies = [];
const MAX_LATENCY_SAMPLES = 2000;

function hashActor(actor) {
  if (!actor) return null;
  return 'act_' + crypto.createHash('sha256').update('myro_mon:' + String(actor).toLowerCase()).digest('hex').slice(0, 14);
}

function scrubMetadata(obj, depth = 0) {
  if (obj === null || obj === undefined) return null;
  if (depth > 3) return '[nested]';
  if (typeof obj === 'string') {
    // Scrub email patterns if accidentally embedded in string
    return obj.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[redacted-email]').slice(0, 300);
  }
  if (typeof obj === 'number' || typeof obj === 'boolean') return obj;
  if (Array.isArray(obj)) return obj.slice(0, 20).map(v => scrubMetadata(v, depth + 1));
  if (typeof obj === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(obj)) {
      const kl = k.toLowerCase();
      if (PII_KEYS.has(kl)) {
        clean[k] = '[redacted]';
      } else if (kl === 'studentid' || kl === 'userid' || kl === 'username' || kl === 'teacherid') {
        clean[k + 'Hash'] = hashActor(v);
      } else {
        clean[k] = scrubMetadata(v, depth + 1);
      }
    }
    return clean;
  }
  return String(obj).slice(0, 100);
}

function recordEvent({
  category = 'system',
  severity = 'info',
  eventCode = 'SYS_EVENT',
  message = '',
  durationMs = null,
  actor = null,
  metadata = null
}) {
  try {
    const cleanMeta = scrubMetadata(metadata);
    assessmentDb.insertMonitoringEvent({
      category,
      severity,
      eventCode,
      message: scrubMetadata(String(message || '')),
      durationMs,
      actorHash: hashActor(actor),
      metadata: cleanMeta
    });
  } catch (err) {
    // Never crash application flow due to telemetry persistence failure
    console.warn('[MonitoringService] Failed to persist event:', err.message);
  }
}

function recordLatency(durationMs) {
  if (typeof durationMs !== 'number' || !Number.isFinite(durationMs)) return;
  _latencies.push(durationMs);
  if (_latencies.length > MAX_LATENCY_SAMPLES) {
    _latencies.shift();
  }
}

function trackRequestPattern(actorOrIp, endpoint) {
  const actorH = hashActor(actorOrIp || 'anonymous');
  const now = Date.now();
  let bucket = _rateBuckets.get(actorH);
  if (!bucket) {
    bucket = [];
    _rateBuckets.set(actorH, bucket);
  }
  // Evict timestamps outside window
  while (bucket.length > 0 && (now - bucket[0]) > RATE_WINDOW_MS) {
    bucket.shift();
  }
  bucket.push(now);

  // Prevent unbounded map growth
  if (_rateBuckets.size > 5000) {
    const firstKey = _rateBuckets.keys().next().value;
    _rateBuckets.delete(firstKey);
  }

  if (bucket.length === RATE_ANOMALY_THRESHOLD) {
    recordEvent({
      category: 'rate_anomaly',
      severity: 'warn',
      eventCode: 'UNUSUAL_REQUEST_BURST',
      message: `High request rate detected (${bucket.length} req/min)`,
      actor: actorOrIp,
      metadata: { endpoint, requestsPerMinute: bucket.length }
    });
    return { anomalous: true, count: bucket.length };
  }
  return { anomalous: bucket.length >= RATE_ANOMALY_THRESHOLD, count: bucket.length };
}

function computeLatencyPercentiles() {
  if (_latencies.length === 0) {
    return { samples: 0, avgMs: 0, p50Ms: 0, p95Ms: 0, p99Ms: 0, maxMs: 0 };
  }
  const sorted = [..._latencies].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
  return {
    samples: sorted.length,
    avgMs: Number((sum / sorted.length).toFixed(2)),
    p50Ms: Number(pct(50).toFixed(2)),
    p95Ms: Number(pct(95).toFixed(2)),
    p99Ms: Number(pct(99).toFixed(2)),
    maxMs: Number(sorted[sorted.length - 1].toFixed(2))
  };
}

function getOwnerMonitoringReport(windowHours = 24) {
  const windowMs = Math.max(1, Number(windowHours || 24)) * 60 * 60 * 1000;
  const summary = assessmentDb.getMonitoringSummary(windowMs);
  const dbStats = assessmentDb.getStats();
  const recentWarningsAndErrors = assessmentDb.queryMonitoringEvents({
    sinceMs: Date.now() - windowMs,
    limit: 50
  }).filter(e => e.severity !== 'info');

  const mem = process.memoryUsage();
  return {
    generatedAt: new Date().toISOString(),
    windowHours: Number(windowHours || 24),
    databaseHealth: dbStats,
    runtimeMetrics: {
      uptimeSeconds: Math.round(process.uptime()),
      rssMB: Number((mem.rss / 1024 / 1024).toFixed(2)),
      heapUsedMB: Number((mem.heapUsed / 1024 / 1024).toFixed(2)),
      heapTotalMB: Number((mem.heapTotal / 1024 / 1024).toFixed(2)),
      latency: computeLatencyPercentiles()
    },
    eventBreakdown: summary.breakdown,
    recentAlerts: recentWarningsAndErrors
  };
}

module.exports = {
  hashActor,
  scrubMetadata,
  recordEvent,
  recordLatency,
  computeLatencyPercentiles,
  trackRequestPattern,
  getOwnerMonitoringReport,
  // Typed convenience loggers
  logQuestionGenFailure: (msg, meta, actor) => recordEvent({ category: 'question_gen', severity: 'error', eventCode: 'QGEN_FAILED', message: msg, metadata: meta, actor }),
  logInvalidQuestion: (msg, meta) => recordEvent({ category: 'validation', severity: 'warn', eventCode: 'INVALID_QUESTION_FLAGGED', message: msg, metadata: meta }),
  logDuplicateDetected: (msg, meta, actor) => recordEvent({ category: 'duplicate', severity: 'info', eventCode: 'DUPLICATE_INTERCEPTED', message: msg, metadata: meta, actor }),
  logAssessmentError: (msg, meta, actor) => recordEvent({ category: 'assessment', severity: 'error', eventCode: 'ASSESSMENT_ERROR', message: msg, metadata: meta, actor }),
  logDatabaseError: (msg, meta) => recordEvent({ category: 'database', severity: 'critical', eventCode: 'DB_ERROR', message: msg, metadata: meta }),
  logTimerAnomaly: (msg, meta, actor) => recordEvent({ category: 'timer', severity: 'warn', eventCode: 'TIMER_ANOMALY', message: msg, metadata: meta, actor }),
  logDuplicateSubmission: (msg, meta, actor) => recordEvent({ category: 'submission', severity: 'warn', eventCode: 'DUPLICATE_SUBMISSION', message: msg, metadata: meta, actor }),
  logXpEvent: (severity, eventCode, msg, meta, actor) => recordEvent({ category: 'xp', severity, eventCode, message: msg, metadata: meta, actor }),
  logSecurityEvent: (eventCode, msg, meta, actor) => recordEvent({ category: 'security', severity: 'warn', eventCode, message: msg, metadata: meta, actor })
};

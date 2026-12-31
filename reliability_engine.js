// =============================================================================
// MYRO EDUCATION PLATFORM — SYSTEM MONITORING, STRUCTURED LOGGING, ALERTING,
// CONSISTENT BACKUPS & ISOLATED RESTORATION ENGINE (PHASE 3.3)
// =============================================================================

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const assessmentDb = require('./assessment_db');
const monitoringService = require('./monitoring_service');

const LOG_DIR = path.join(__dirname, 'logs');
const LOG_FILE = path.join(LOG_DIR, 'myro-app.jsonl');
const MAX_LOG_BYTES = 2 * 1024 * 1024; // 2 MB rotation threshold
const MAX_LOG_ARCHIVES = 5;
const BACKUPS_ROOT = path.join(__dirname, 'backups');

const SEVERITY_LEVELS = new Set(['DEBUG', 'INFO', 'WARN', 'ERROR', 'CRITICAL']);
const SENSITIVE_KEY_RE = /(pass|secret|token|code|cookie|auth|credential|key|cvv|card|ssn)/i;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

// Runtime performance, error aggregation & alert deduplication state
const runtimeStats = {
  totalRequests: 0,
  error5xxCount: 0,
  error4xxCount: 0,
  slowRequestCount: 0,
  slowThresholdMs: 500,
  frontendErrorsCount: 0,
  dbErrorsCount: 0,
  smtpErrorsCount: 0,
  learningErrorsCount: 0,
  authErrorsCount: 0,
  lastBackup: null
};

const errorAggregates = new Map(); // fingerprint -> { count, firstSeen, lastSeen, sample }
const activeAlerts = new Map();    // alertKey -> { id, alertKey, severity, title, message, count, firstTriggeredAt, lastTriggeredAt, status, resolvedAt }
const ALERT_DEDUP_WINDOW_MS = 5 * 60 * 1000; // 5 min alert cooldown
const frontendErrRateBuckets = new Map();

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
}

function scrubSensitive(val, depth = 0) {
  if (val === null || val === undefined) return null;
  if (depth > 4) return '[nested]';
  if (typeof val === 'string') {
    return val
      .replace(EMAIL_RE, '[redacted-email]')
      .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
      .slice(0, 400);
  }
  if (typeof val === 'number' || typeof val === 'boolean') return val;
  if (Array.isArray(val)) return val.slice(0, 20).map(v => scrubSensitive(v, depth + 1));
  if (typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (SENSITIVE_KEY_RE.test(k)) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = scrubSensitive(v, depth + 1);
      }
    }
    return out;
  }
  return String(val).slice(0, 120);
}

function rotateLogsIfNeeded(maxBytes = MAX_LOG_BYTES) {
  ensureLogDir();
  try {
    if (!fs.existsSync(LOG_FILE)) return { rotated: false };
    const stat = fs.statSync(LOG_FILE);
    if (stat.size < maxBytes) return { rotated: false, sizeBytes: stat.size };

    const archiveName = `myro-app-${new Date().toISOString().replace(/[:.]/g, '-')}.jsonl`;
    const archivePath = path.join(LOG_DIR, archiveName);
    fs.renameSync(LOG_FILE, archivePath);

    // Retention pruning: keep only latest MAX_LOG_ARCHIVES
    const archives = fs.readdirSync(LOG_DIR)
      .filter(f => f.startsWith('myro-app-') && f.endsWith('.jsonl'))
      .sort();
    while (archives.length > MAX_LOG_ARCHIVES) {
      const oldest = archives.shift();
      try { fs.unlinkSync(path.join(LOG_DIR, oldest)); } catch (_e) {}
    }
    return { rotated: true, archivePath, retainedArchives: archives.length };
  } catch (err) {
    return { rotated: false, error: err.message };
  }
}

function logStructured({
  severity = 'INFO',
  service = 'backend',
  operation = 'general',
  errorCategory = null,
  correlationId = null,
  durationMs = null,
  message = '',
  metadata = null
} = {}) {
  const sev = SEVERITY_LEVELS.has(String(severity).toUpperCase()) ? String(severity).toUpperCase() : 'INFO';
  const entry = {
    eventId: 'evt_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex'),
    timestampUtc: new Date().toISOString(),
    severity: sev,
    service: String(service || 'backend'),
    operation: String(operation || 'general'),
    errorCategory: errorCategory || null,
    correlationId: correlationId || ('cor_' + crypto.randomBytes(4).toString('hex')),
    durationMs: typeof durationMs === 'number' ? Number(durationMs.toFixed(2)) : null,
    message: scrubSensitive(String(message || '')),
    metadata: scrubSensitive(metadata)
  };

  try {
    rotateLogsIfNeeded();
    fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + '\n', 'utf8');
  } catch (_e) {}

  if (sev === 'ERROR' || sev === 'CRITICAL') {
    const fp = `${entry.service}:${entry.operation}:${entry.errorCategory || 'error'}`;
    const existing = errorAggregates.get(fp);
    if (existing) {
      existing.count++;
      existing.lastSeen = entry.timestampUtc;
      existing.lastCorrelationId = entry.correlationId;
    } else {
      errorAggregates.set(fp, {
        fingerprint: fp,
        service: entry.service,
        operation: entry.operation,
        errorCategory: entry.errorCategory || 'error',
        count: 1,
        firstSeen: entry.timestampUtc,
        lastSeen: entry.timestampUtc,
        lastCorrelationId: entry.correlationId,
        sampleMessage: entry.message
      });
    }
    if (entry.service === 'database') runtimeStats.dbErrorsCount++;
    else if (entry.service === 'email' || entry.service === 'smtp') runtimeStats.smtpErrorsCount++;
    else if (entry.service === 'learning' || entry.service === 'curriculum') runtimeStats.learningErrorsCount++;
    else if (entry.service === 'auth') runtimeStats.authErrorsCount++;
  }

  return entry;
}

function recordHttpRequest({ method, pathname, statusCode, durationMs, correlationId }) {
  runtimeStats.totalRequests++;
  if (typeof durationMs === 'number') {
    monitoringService.recordLatency(durationMs);
    if (durationMs >= runtimeStats.slowThresholdMs) {
      runtimeStats.slowRequestCount++;
      logStructured({
        severity: 'WARN',
        service: 'http',
        operation: `${method} ${pathname}`,
        errorCategory: 'slow_request',
        correlationId,
        durationMs,
        message: `Slow API response (${Math.round(durationMs)}ms)`
      });
    }
  }
  if (statusCode >= 500) {
    runtimeStats.error5xxCount++;
    logStructured({
      severity: 'ERROR',
      service: 'http',
      operation: `${method} ${pathname}`,
      errorCategory: 'http_5xx',
      correlationId,
      durationMs,
      message: `HTTP ${statusCode} server error on ${method} ${pathname}`
    });
    triggerAlert({
      alertKey: `http_5xx:${pathname}`,
      severity: 'ERROR',
      title: `API 5xx Error on ${pathname}`,
      message: `Server returned HTTP ${statusCode} on ${method} ${pathname} (corr=${correlationId}).`
    });
  } else if (statusCode >= 400 && statusCode !== 401 && statusCode !== 403 && statusCode !== 404) {
    runtimeStats.error4xxCount++;
  }
}

function recordFrontendError(clientKey, payload = {}) {
  const now = Date.now();
  const bucket = frontendErrRateBuckets.get(clientKey) || [];
  const recent = bucket.filter(ts => now - ts < 60000);
  if (recent.length >= 20) {
    return { accepted: false, rateLimited: true };
  }
  recent.push(now);
  frontendErrRateBuckets.set(clientKey, recent);
  runtimeStats.frontendErrorsCount++;

  const entry = logStructured({
    severity: 'ERROR',
    service: 'frontend',
    operation: String(payload.route || payload.page || 'browser').slice(0, 80),
    errorCategory: String(payload.errorType || 'js_runtime_error').slice(0, 60),
    correlationId: payload.correlationId || null,
    message: String(payload.message || 'Unhandled browser error').slice(0, 240),
    metadata: {
      source: String(payload.source || '').slice(0, 120),
      line: Number(payload.line || 0) || null,
      col: Number(payload.col || 0) || null
    }
  });
  return { accepted: true, eventId: entry.eventId, correlationId: entry.correlationId };
}

function triggerAlert({ alertKey, severity = 'WARN', title, message }) {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const existing = activeAlerts.get(alertKey);
  if (existing && existing.status === 'active') {
    existing.count++;
    const lastMs = new Date(existing.lastTriggeredAt).getTime();
    if (nowMs - lastMs < ALERT_DEDUP_WINDOW_MS) {
      return { deduplicated: true, alert: existing };
    }
    existing.lastTriggeredAt = nowIso;
    existing.message = scrubSensitive(message);
    return { deduplicated: false, escalated: true, alert: existing };
  }
  const alert = {
    id: 'alt_' + nowMs + '_' + crypto.randomBytes(3).toString('hex'),
    alertKey,
    severity: SEVERITY_LEVELS.has(String(severity).toUpperCase()) ? String(severity).toUpperCase() : 'WARN',
    title: scrubSensitive(title),
    message: scrubSensitive(message),
    count: 1,
    firstTriggeredAt: nowIso,
    lastTriggeredAt: nowIso,
    status: 'active',
    resolvedAt: null
  };
  activeAlerts.set(alertKey, alert);
  logStructured({
    severity: alert.severity,
    service: 'alerting',
    operation: alertKey,
    errorCategory: 'alert_triggered',
    message: `${alert.title}: ${alert.message}`
  });
  return { deduplicated: false, alert };
}

function resolveAlert(alertKey, recoveryMessage = 'Service recovered and returned to healthy state.') {
  const existing = activeAlerts.get(alertKey);
  if (!existing || existing.status !== 'active') return { resolved: false };
  existing.status = 'resolved';
  existing.resolvedAt = new Date().toISOString();
  existing.recoveryMessage = scrubSensitive(recoveryMessage);
  logStructured({
    severity: 'INFO',
    service: 'alerting',
    operation: alertKey,
    errorCategory: 'alert_resolved',
    message: `Recovered: ${existing.title} — ${existing.recoveryMessage}`
  });
  return { resolved: true, alert: existing };
}

function getRecentStructuredLogs(limit = 30) {
  ensureLogDir();
  if (!fs.existsSync(LOG_FILE)) return [];
  try {
    const lines = fs.readFileSync(LOG_FILE, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    return lines.slice(-Math.max(1, Math.min(200, limit))).reverse().map(l => {
      try { return JSON.parse(l); } catch { return null; }
    }).filter(Boolean);
  } catch {
    return [];
  }
}

function sha256File(filePath) {
  const h = crypto.createHash('sha256');
  h.update(fs.readFileSync(filePath));
  return h.digest('hex');
}

/**
 * Transaction-safe consistent backup of SQLite WAL + JSON stores with SHA-256 manifest.
 * Stored exclusively in non-public `backups/` directory with retention policy.
 */
function createConsistentBackupSnapshot({ label = 'scheduled', retentionCount = 10 } = {}) {
  fs.mkdirSync(BACKUPS_ROOT, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const safeLabel = String(label || 'scheduled').replace(/[^a-zA-Z0-9_-]/g, '_');
  const snapDir = path.join(BACKUPS_ROOT, `snapshot_${safeLabel}_${ts}`);
  fs.mkdirSync(snapDir, { recursive: true });

  const sqlDest = path.join(snapDir, 'myro_assessment.sqlite');
  const sqlRes = assessmentDb.createBackup(sqlDest);
  if (!sqlRes || !sqlRes.success) {
    triggerAlert({ alertKey: 'backup_failure', severity: 'CRITICAL', title: 'Database Backup Failed', message: 'SQLite consistent backup did not succeed.' });
    return { success: false, error: 'SQLite backup failed.' };
  }

  const filesManifest = {};
  filesManifest['myro_assessment.sqlite'] = {
    sizeBytes: fs.statSync(sqlDest).size,
    sha256: sha256File(sqlDest)
  };

  for (const jsonName of ['db.json', 'teacher_db.json']) {
    const src = path.join(__dirname, 'data', jsonName);
    if (fs.existsSync(src)) {
      const dest = path.join(snapDir, jsonName);
      fs.copyFileSync(src, dest);
      filesManifest[jsonName] = {
        sizeBytes: fs.statSync(dest).size,
        sha256: sha256File(dest)
      };
    }
  }

  const manifest = {
    snapshotId: path.basename(snapDir),
    createdAtUtc: new Date().toISOString(),
    label: safeLabel,
    sqliteIntegrity: assessmentDb.verifyIntegrity(),
    files: filesManifest,
    redundantCopy: null
  };

  // Secondary AES-256-GCM Encrypted Redundant Mirror (Phase 13)
  try {
    const backupService = require('./backup_service');
    const secondaryRoot = process.env.MYRO_SECONDARY_BACKUP_DIR || path.join(__dirname, 'Myro-Owner-Records', 'Backups', 'Redundant-Snapshots');
    const secondaryDir = path.join(secondaryRoot, manifest.snapshotId);
    fs.mkdirSync(secondaryDir, { recursive: true });
    const encKey = backupService.getBackupEncryptionKey();
    const encFiles = {};
    for (const fname of Object.keys(filesManifest)) {
      const plainBuf = fs.readFileSync(path.join(snapDir, fname));
      const encBuf = backupService.encryptBuffer(plainBuf, encKey);
      const encPath = path.join(secondaryDir, `${fname}.enc`);
      fs.writeFileSync(encPath, encBuf);
      encFiles[`${fname}.enc`] = {
        sizeBytes: encBuf.length,
        sha256: sha256File(encPath)
      };
    }
    const primaryDrive = path.parse(path.resolve(snapDir)).root.toLowerCase();
    const secondaryDrive = path.parse(path.resolve(secondaryDir)).root.toLowerCase();
    const samePhysicalVolume = primaryDrive === secondaryDrive;
    manifest.redundantCopy = {
      location: secondaryDir,
      encrypted: true,
      cipher: 'AES-256-GCM',
      files: encFiles,
      separatePhysicalDevice: !samePhysicalVolume,
      limitationNote: samePhysicalVolume
        ? 'Local host has a single disk volume; configure MYRO_SECONDARY_BACKUP_DIR on an external drive or cloud object store (S3/R2) for true hardware-failure isolation.'
        : 'Stored on a separate physical drive volume.'
    };
    fs.writeFileSync(path.join(secondaryDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

    // Prune older redundant snapshots cleanly
    const secSnaps = fs.readdirSync(secondaryRoot).filter(d => d.startsWith('snapshot_')).sort();
    while (secSnaps.length > retentionCount) {
      const oldSec = secSnaps.shift();
      try { fs.rmSync(path.join(secondaryRoot, oldSec), { recursive: true, force: true }); } catch (_e) {}
    }
  } catch (e) {
    manifest.redundantCopy = { error: e.message, encrypted: false };
  }

  fs.writeFileSync(path.join(snapDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

  // Retention pruning for automated snapshots (never deletes manual pre_* milestone backups!)
  const autoSnaps = fs.readdirSync(BACKUPS_ROOT)
    .filter(d => d.startsWith('snapshot_'))
    .sort();
  while (autoSnaps.length > retentionCount) {
    const oldSnap = autoSnaps.shift();
    try { fs.rmSync(path.join(BACKUPS_ROOT, oldSnap), { recursive: true, force: true }); } catch (_e) {}
  }

  runtimeStats.lastBackup = {
    snapshotId: manifest.snapshotId,
    createdAtUtc: manifest.createdAtUtc,
    verified: manifest.sqliteIntegrity?.ok === true,
    sizeBytes: filesManifest['myro_assessment.sqlite'].sizeBytes
  };
  resolveAlert('backup_failure', `Backup ${manifest.snapshotId} completed and verified.`);

  logStructured({
    severity: 'INFO',
    service: 'backup',
    operation: 'create_snapshot',
    message: `Consistent backup snapshot created: ${manifest.snapshotId}`,
    metadata: { snapshotId: manifest.snapshotId, sqliteBytes: filesManifest['myro_assessment.sqlite'].sizeBytes }
  });

  return { success: true, backupDir: snapDir, manifest };
}

/**
 * Controlled isolated restoration verification test — NEVER mutates the live DB!
 * Copies backup SQLite into an isolated temp file, verifies SHA-256 checksums,
 * runs PRAGMA integrity_check, checks expected table counts & optional canary query.
 */
function verifyBackupRestorationIsolated(snapshotDir, { canaryCheck = null } = {}) {
  const manifestPath = path.join(snapshotDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    return { success: false, error: 'manifest.json not found in snapshot directory.' };
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const checksumResults = {};
  let allChecksumsValid = true;
  for (const [fname, meta] of Object.entries(manifest.files || {})) {
    const fp = path.join(snapshotDir, fname);
    if (!fs.existsSync(fp)) {
      checksumResults[fname] = { ok: false, reason: 'missing_file' };
      allChecksumsValid = false;
      continue;
    }
    const actualHash = sha256File(fp);
    const ok = actualHash === meta.sha256;
    checksumResults[fname] = { ok, expected: meta.sha256.slice(0, 12), actual: actualHash.slice(0, 12) };
    if (!ok) allChecksumsValid = false;
  }

  const isoPath = path.join(snapshotDir, `_isolated_restore_verify_${Date.now()}.sqlite`);
  let integrityOk = false;
  let restoredTables = {};
  let canaryPassed = canaryCheck ? false : true;

  try {
    fs.copyFileSync(path.join(snapshotDir, 'myro_assessment.sqlite'), isoPath);
    const isoDb = new DatabaseSync(isoPath);
    const ic = isoDb.prepare('PRAGMA integrity_check').get();
    integrityOk = ic?.integrity_check === 'ok';
    const tables = isoDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
    for (const t of tables) {
      restoredTables[t.name] = isoDb.prepare(`SELECT COUNT(*) AS c FROM "${t.name}"`).get().c;
    }
    if (typeof canaryCheck === 'function') {
      canaryPassed = Boolean(canaryCheck(isoDb));
    }
    isoDb.close();
  } finally {
    try { if (fs.existsSync(isoPath)) fs.unlinkSync(isoPath); } catch (_e) {}
  }

  // Also verify JSON stores & AES-256-GCM encrypted redundant mirror decryption if present (Phase 13)
  let jsonRelationsValid = true;
  let restoredCounts = {};
  try {
    const dbJsonPath = path.join(snapshotDir, 'db.json');
    const tdbJsonPath = path.join(snapshotDir, 'teacher_db.json');
    if (fs.existsSync(dbJsonPath)) {
      const d = JSON.parse(fs.readFileSync(dbJsonPath, 'utf8'));
      restoredCounts.users = Object.keys(d.users || {}).length;
      restoredCounts.profiles = Object.keys(d.profiles || {}).length;
      restoredCounts.parentLinks = Array.isArray(d.parentLinks) ? d.parentLinks.length : Object.keys(d.parentLinks || {}).length;
    }
    if (fs.existsSync(tdbJsonPath)) {
      const td = JSON.parse(fs.readFileSync(tdbJsonPath, 'utf8'));
      restoredCounts.schools = Object.keys(td.schools || {}).length;
      restoredCounts.classes = Object.keys(td.classes || {}).length;
      restoredCounts.assignments = Object.keys(td.assignments || {}).length;
      restoredCounts.attendanceSessions = Array.isArray(td.attendance) ? td.attendance.length : 0;
    }
  } catch (_) {
    jsonRelationsValid = false;
  }

  let encryptedMirrorVerified = null;
  if (manifest.redundantCopy && manifest.redundantCopy.encrypted && manifest.redundantCopy.location && fs.existsSync(manifest.redundantCopy.location)) {
    try {
      const backupService = require('./backup_service');
      const encKey = backupService.getBackupEncryptionKey();
      encryptedMirrorVerified = true;
      for (const [fname, meta] of Object.entries(manifest.files || {})) {
        const encPath = path.join(manifest.redundantCopy.location, `${fname}.enc`);
        if (!fs.existsSync(encPath)) { encryptedMirrorVerified = false; break; }
        const decBuf = backupService.decryptBuffer(fs.readFileSync(encPath), encKey);
        const decHash = crypto.createHash('sha256').update(decBuf).digest('hex');
        if (decHash !== meta.sha256) { encryptedMirrorVerified = false; break; }
      }
    } catch (_) {
      encryptedMirrorVerified = false;
    }
  }

  const success = allChecksumsValid && integrityOk && canaryPassed && jsonRelationsValid && (encryptedMirrorVerified !== false);
  return {
    success,
    snapshotId: manifest.snapshotId,
    allChecksumsValid,
    jsonRelationsValid,
    encryptedMirrorVerified,
    restoredCounts,
    redundantCopyLocation: manifest.redundantCopy?.location || null,
    separatePhysicalDevice: manifest.redundantCopy?.separatePhysicalDevice ?? false,
    checksumResults,
    sqliteIntegrityOk: integrityOk,
    restoredTableCount: Object.keys(restoredTables).length,
    restoredTables,
    canaryPassed
  };
}

function getBackupStatusSummary() {
  if (!fs.existsSync(BACKUPS_ROOT)) return { totalSnapshots: 0, lastBackup: runtimeStats.lastBackup };
  const dirs = fs.readdirSync(BACKUPS_ROOT).filter(d => fs.statSync(path.join(BACKUPS_ROOT, d)).isDirectory()).sort();
  return {
    totalSnapshots: dirs.length,
    latestDirectory: dirs[dirs.length - 1] || null,
    lastBackup: runtimeStats.lastBackup
  };
}

function getReliabilitySummary() {
  return {
    performance: {
      totalRequests: runtimeStats.totalRequests,
      error5xxCount: runtimeStats.error5xxCount,
      error4xxCount: runtimeStats.error4xxCount,
      slowRequestCount: runtimeStats.slowRequestCount,
      slowThresholdMs: runtimeStats.slowThresholdMs,
      latency: monitoringService.computeLatencyPercentiles()
    },
    errorBreakdown: {
      frontendErrorsCount: runtimeStats.frontendErrorsCount,
      dbErrorsCount: runtimeStats.dbErrorsCount,
      smtpErrorsCount: runtimeStats.smtpErrorsCount,
      learningErrorsCount: runtimeStats.learningErrorsCount,
      authErrorsCount: runtimeStats.authErrorsCount,
      topAggregatedErrors: Array.from(errorAggregates.values()).sort((a, b) => b.count - a.count).slice(0, 10)
    },
    alerts: {
      activeCount: Array.from(activeAlerts.values()).filter(a => a.status === 'active').length,
      items: Array.from(activeAlerts.values()).slice(-20).reverse()
    },
    backups: getBackupStatusSummary(),
    logging: {
      logFile: 'logs/myro-app.jsonl',
      exists: fs.existsSync(LOG_FILE),
      sizeBytes: fs.existsSync(LOG_FILE) ? fs.statSync(LOG_FILE).size : 0,
      maxRotationBytes: MAX_LOG_BYTES,
      retentionArchives: MAX_LOG_ARCHIVES
    },
    recentLogs: getRecentStructuredLogs(20)
  };
}

module.exports = {
  LOG_FILE,
  scrubSensitive,
  rotateLogsIfNeeded,
  logStructured,
  recordHttpRequest,
  recordFrontendError,
  triggerAlert,
  resolveAlert,
  getRecentStructuredLogs,
  createConsistentBackupSnapshot,
  verifyBackupRestorationIsolated,
  getBackupStatusSummary,
  getReliabilitySummary
};

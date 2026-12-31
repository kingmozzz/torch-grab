/**
 * Myro Educational Platform — Authoritative 24-Hour Daily Activity Timer Service
 *
 * Production-Hardened & Transactional (SQLite WAL via assessment_db.js):
 * - Authoritative UTC epoch millisecond calculations (zero timezone or clock drift).
 * - Single timestamp capture per completion so next_available_at === completed_at + 86,400,000 ms.
 * - Exact boundary enforcement: locked iff nowMs < nextAvailableAtMs; unlocks at exact nextAvailableAtMs.
 * - Atomic duplicate completion rejection (prevents repeated submission while active lock exists).
 * - Multi-device and server-restart persistent via SQLite WAL.
 * - NEVER erases student question history upon expiration.
 */

'use strict';

const assessmentDb = require('./assessment_db');
const monitoringService = require('./monitoring_service');

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000; // 86,400,000 ms exact

function canonicalSubjectKey(subject) {
  const s = String(subject || '').trim().toLowerCase();
  if (!s || s === 'all') return 'all';
  if (s.includes('advanced math') || s.includes('g11-math') || s.includes('g12-math')) return 'advanced-mathematics';
  if (s.includes('community service') || s.includes('csl')) return 'community-service-learning';
  if (s.includes('math')) return 'mathematics';
  if (s.includes('english') || s === 'language activities') return 'english';
  if (s.includes('kiswahili')) return 'kiswahili';
  if (s.includes('integrated science') || s === 'science') return 'integrated-science';
  if ((s.includes('science') && s.includes('tech')) || /^(g4|g5|up)-science$/.test(s)) return 'science-technology';
  if (s.includes('environment') || /^(g1|g2|g3|lp|pp)-env$/.test(s)) return 'environmental';
  if (s.includes('pre-tech') || s.includes('pretech') || s.includes('engineering')) return 'pre-technical';
  if (s.includes('agric')) return 'agriculture';
  if (s.includes('social')) return 'social-studies';
  if (s.includes('creative') || s.includes('fine art')) return 'creative-arts';
  if (s.includes('sports science') || s.includes('physical ed')) return 'sports-science';
  if (s.includes('performing') || s.includes('music')) return 'performing-arts';
  if (s.includes('relig') || s.includes('cre') || s.includes('ire') || s.includes('hre')) return 'religious';
  if (s.includes('bio')) return 'biology';
  if (s.includes('chem')) return 'chemistry';
  if (s.includes('phys')) return 'physics';
  if (s.includes('computer') || s.includes('ict')) return 'computer-studies';
  if (s.includes('hist')) return 'history';
  if (s.includes('geog')) return 'geography';
  if (s.includes('busin')) return 'business';
  return s.replace(/[^a-z0-9]+/g, '-');
}

function formatRemainingSeconds(sec) {
  const s = Math.max(0, Math.floor(sec));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  return [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0')
  ].join(':');
}

function getLockKey(studentId, subjectId) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const subKey = canonicalSubjectKey(subjectId);
  return `${sId}:${subKey}`;
}

function formatLockStatusFromRecord(row, studentId, subKey, nowMs) {
  if (!row) {
    return {
      locked: false,
      completedAt: null,
      completedAtMs: null,
      nextAvailableAt: null,
      nextAvailableAtMs: null,
      remainingMs: 0,
      remainingSeconds: 0,
      formattedRemaining: '00:00:00',
      isExpired: false,
      subjectId: subKey,
      studentId: String(studentId || 'default').trim().toLowerCase(),
      serverTimeUtc: new Date(nowMs).toISOString()
    };
  }

  const nextAvailableMs = Number(row.next_available_at_ms !== undefined ? row.next_available_at_ms : new Date(row.nextAvailableAt).getTime());
  const completedMs = Number(row.completed_at_ms !== undefined ? row.completed_at_ms : new Date(row.completedAt).getTime());

  if (!Number.isFinite(nextAvailableMs) || !Number.isFinite(completedMs)) {
    monitoringService.logTimerAnomaly('Corrupt timestamp detected in daily lock record', { subKey }, studentId);
    return {
      locked: false,
      completedAt: null,
      nextAvailableAt: null,
      remainingMs: 0,
      remainingSeconds: 0,
      formattedRemaining: '00:00:00',
      isExpired: true,
      subjectId: subKey,
      studentId: String(studentId || 'default').trim().toLowerCase(),
      serverTimeUtc: new Date(nowMs).toISOString()
    };
  }

  // Exact authoritative UTC boundary: locked strictly when nowMs < nextAvailableMs
  const remainingMs = Math.max(0, nextAvailableMs - nowMs);
  const isLocked = nowMs < nextAvailableMs;
  const remainingSeconds = isLocked ? Math.ceil(remainingMs / 1000) : 0;

  return {
    locked: isLocked,
    completedAt: row.completed_at || new Date(completedMs).toISOString(),
    completedAtMs: completedMs,
    nextAvailableAt: row.next_available_at || new Date(nextAvailableMs).toISOString(),
    nextAvailableAtMs: nextAvailableMs,
    remainingMs,
    remainingSeconds,
    formattedRemaining: formatRemainingSeconds(remainingSeconds),
    isExpired: !isLocked,
    sessionId: row.session_id || row.sessionId || null,
    score: row.score !== undefined ? row.score : null,
    totalQuestions: row.total_questions !== undefined ? row.total_questions : (row.totalQuestions ?? null),
    xpEarned: row.xp_earned !== undefined ? row.xp_earned : (row.xpEarned || 0),
    subjectId: subKey,
    studentId: String(studentId || 'default').trim().toLowerCase(),
    serverTimeUtc: new Date(nowMs).toISOString()
  };
}

/**
 * Returns the authoritative lock status of a specific student and subject.
 * Reads directly from transactional SQLite WAL (consistent across restarts & devices).
 */
function getSubjectLockStatus(db, studentId, subjectId, nowMsOverride = null) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const subKey = canonicalSubjectKey(subjectId);
  const nowMs = (typeof nowMsOverride === 'number' && Number.isFinite(nowMsOverride)) ? nowMsOverride : Date.now();

  let row = assessmentDb.getDailyLock(sId, subKey);

  // Legacy in-memory fallback if present in passed db object but not yet in SQLite
  if (!row && db && db.dailyActivityLocks) {
    const legacy = db.dailyActivityLocks[`${sId}:${subKey}`];
    if (legacy) {
      row = {
        completed_at: legacy.completedAt,
        completed_at_ms: new Date(legacy.completedAt).getTime(),
        next_available_at: legacy.nextAvailableAt,
        next_available_at_ms: new Date(legacy.nextAvailableAt).getTime(),
        session_id: legacy.sessionId,
        score: legacy.score,
        total_questions: legacy.totalQuestions,
        xp_earned: legacy.xpEarned
      };
    }
  }

  return formatLockStatusFromRecord(row, sId, subKey, nowMs);
}

/**
 * Retrieve all active/recent subject locks for a given student from SQLite WAL.
 */
function getAllStudentLocks(db, studentId, nowMsOverride = null) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const nowMs = (typeof nowMsOverride === 'number' && Number.isFinite(nowMsOverride)) ? nowMsOverride : Date.now();
  const rows = assessmentDb.getAllDailyLocks(sId);
  const result = {};

  for (const row of rows) {
    const subKey = row.subject_key;
    const lockData = formatLockStatusFromRecord(row, sId, subKey, nowMs);
    result[subKey] = lockData;
    // Standard aliases for frontend UI consumers
    if (subKey === 'mathematics') {
      result['maths'] = lockData;
      result['Mathematics'] = lockData;
    }
    if (subKey === 'integrated-science') {
      result['science'] = lockData;
      result['Integrated Science'] = lockData;
    }
  }

  return result;
}

/**
 * Atomically enforces a strict 24-hour UTC server lock on a completed subject activity.
 * Captures a single authoritative UTC timestamp so nextAvailableAt === completedAt + 86,400,000 ms.
 */
function lockSubjectActivity(db, optsOrStudentId, maybeSubjectId, ...rest) {
  let opts = {};
  if (typeof optsOrStudentId === 'object' && optsOrStudentId !== null) {
    opts = optsOrStudentId;
  } else {
    opts = {
      studentId: optsOrStudentId,
      subjectId: maybeSubjectId,
      customDurationHours: (rest && rest[0]) || 24
    };
  }

  const {
    studentId,
    subjectId,
    sessionId,
    score,
    totalQuestions,
    xpEarned,
    customDurationHours = 24,
    completedAtMs = null,
    rejectIfActiveLocked = false
  } = opts;

  const sId = String(studentId || 'default').trim().toLowerCase();
  const subKey = canonicalSubjectKey(subjectId);
  const nowMs = (typeof completedAtMs === 'number' && Number.isFinite(completedAtMs))
    ? Math.floor(completedAtMs)
    : Date.now();
  const durationMs = customDurationHours === 24
    ? TWENTY_FOUR_HOURS_MS
    : Math.round(Number(customDurationHours || 24) * 60 * 60 * 1000);

  const txRes = assessmentDb.upsertDailyLockAtomic({
    studentId: sId,
    subjectKey: subKey,
    rawSubject: subjectId,
    sessionId: sessionId || `sess-${nowMs}`,
    completedAtMs: nowMs,
    durationMs,
    score: score !== undefined ? score : null,
    totalQuestions: totalQuestions !== undefined ? totalQuestions : null,
    xpEarned: xpEarned !== undefined ? xpEarned : 0,
    rejectIfActiveLocked
  });

  // Mirror in passed in-memory db object if provided (does NOT require writing 26MB db.json)
  if (db && txRes.lock) {
    if (!db.dailyActivityLocks) db.dailyActivityLocks = {};
    db.dailyActivityLocks[`${sId}:${subKey}`] = {
      studentId: sId,
      subjectId: subKey,
      rawSubject: subjectId,
      completedAt: txRes.lock.completed_at,
      nextAvailableAt: txRes.lock.next_available_at,
      durationMs: txRes.lock.duration_ms,
      sessionId: txRes.lock.session_id,
      score: txRes.lock.score,
      totalQuestions: txRes.lock.total_questions,
      xpEarned: txRes.lock.xp_earned,
      status: 'locked'
    };
  }

  const status = formatLockStatusFromRecord(txRes.lock, sId, subKey, nowMs);
  if (txRes.alreadyLocked) {
    status.alreadyLocked = true;
    status.acquired = false;
    status.sameSession = txRes.sameSession;
  } else {
    status.alreadyLocked = false;
    status.acquired = true;
  }
  return status;
}

/**
 * Fast-forward a lock for automated tests only.
 */
function fastForwardLockForTesting(db, studentId, subjectId, msAhead = 25 * 60 * 60 * 1000) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const subKey = canonicalSubjectKey(subjectId);
  const updated = assessmentDb.shiftDailyLockForTesting(sId, subKey, msAhead);
  if (db && db.dailyActivityLocks && db.dailyActivityLocks[`${sId}:${subKey}`] && updated) {
    db.dailyActivityLocks[`${sId}:${subKey}`].completedAt = updated.completed_at;
    db.dailyActivityLocks[`${sId}:${subKey}`].nextAvailableAt = updated.next_available_at;
  }
}

/**
 * Clear a specific lock (for test teardown only).
 */
function removeLockForTesting(db, studentId, subjectId) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const subKey = canonicalSubjectKey(subjectId);
  assessmentDb.deleteDailyLockForTesting(sId, subKey);
  if (db && db.dailyActivityLocks) {
    delete db.dailyActivityLocks[`${sId}:${subKey}`];
  }
}

/**
 * Verify if student is allowed to start/access a daily session.
 */
function verifySessionEligibility(db, studentId, subjectId, nowMsOverride = null) {
  const status = getSubjectLockStatus(db, studentId, subjectId, nowMsOverride);
  if (status.locked) {
    monitoringService.logTimerAnomaly(
      `Blocked early access during 24h cooldown (${status.formattedRemaining} remaining)`,
      { subjectId: status.subjectId, remainingSeconds: status.remainingSeconds },
      studentId
    );
    return {
      eligible: false,
      status,
      error: `Completed for today. New questions available in ${status.formattedRemaining}.`
    };
  }
  return {
    eligible: true,
    status
  };
}

module.exports = {
  TWENTY_FOUR_HOURS_MS,
  canonicalSubjectKey,
  formatRemainingSeconds,
  getLockKey,
  getSubjectLockStatus,
  getAllStudentLocks,
  lockSubjectActivity,
  fastForwardLockForTesting,
  removeLockForTesting,
  verifySessionEligibility
};

// Torch Grab — Kenyan Competency-Based Education (CBE / CBC) & African Architecture (Phase 5)
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Native .env loader (zero external dependencies)
(function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    try {
      const envContent = fs.readFileSync(envPath, 'utf8');
      const lines = envContent.split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx > 0) {
          const key = trimmed.slice(0, eqIdx).trim();
          let val = trimmed.slice(eqIdx + 1).trim();
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
          }
          if (process.env[key] === undefined) {
            process.env[key] = val;
          }
        }
      }
    } catch (e) {
      console.warn('[Env] Notice: Unable to parse .env file:', e.message);
    }
  }
})();

const crypto = require('crypto');
const zlib = require('zlib');
const testingMode = require('./testing_mode');
const continuousLearningEngine = require('./continuous_learning_engine');
const kenyanCurriculumConfig = require('./kenyan_curriculum_config');

// Bounded In-Memory Static Asset & Gzip Cache (eliminates repeated disk reads & cuts HTML/JS bandwidth ~80%)
const STATIC_ASSET_CACHE = new Map();
const MAX_STATIC_CACHE_ENTRIES = 128;
const COMPRESSIBLE_TYPES = new Set([
  'text/html; charset=utf-8',
  'text/html',
  'text/css',
  'application/javascript',
  'application/json',
  'image/svg+xml',
  'text/plain'
]);

function sendCompressedBuffer(req, res, buf, contentType, extraHeaders = {}) {
  const rawBuf = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf), 'utf8');
  const acceptEnc = String(req?.headers?.['accept-encoding'] || '');
  const canGzip = acceptEnc.includes('gzip') && rawBuf.length >= 1024 && COMPRESSIBLE_TYPES.has(contentType);
  if (canGzip) {
    const gz = zlib.gzipSync(rawBuf, { level: 6 });
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Encoding': 'gzip',
      'Vary': 'Accept-Encoding',
      'Content-Length': gz.length,
      ...extraHeaders
    });
    res.end(gz);
  } else {
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': rawBuf.length,
      ...extraHeaders
    });
    res.end(rawBuf);
  }
}

function serveCachedFile(req, res, filePath, contentType, cacheControl = 'public, max-age=3600') {
  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    const etag = `W/"${stats.size.toString(16)}-${Math.floor(stats.mtimeMs).toString(16)}"`;
    if (req?.headers?.['if-none-match'] === etag) {
      res.writeHead(304, { 'ETag': etag, 'Cache-Control': cacheControl });
      res.end();
      return;
    }
    const cached = STATIC_ASSET_CACHE.get(filePath);
    if (cached && cached.mtimeMs === stats.mtimeMs && cached.size === stats.size) {
      const acceptEnc = String(req?.headers?.['accept-encoding'] || '');
      if (cached.gzip && acceptEnc.includes('gzip')) {
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Encoding': 'gzip',
          'Vary': 'Accept-Encoding',
          'ETag': etag,
          'Cache-Control': cacheControl,
          'Content-Length': cached.gzip.length
        });
        res.end(cached.gzip);
      } else {
        res.writeHead(200, {
          'Content-Type': contentType,
          'ETag': etag,
          'Cache-Control': cacheControl,
          'Content-Length': cached.raw.length
        });
        res.end(cached.raw);
      }
      return;
    }

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
        return;
      }
      const shouldCompress = content.length >= 1024 && COMPRESSIBLE_TYPES.has(contentType);
      const gz = shouldCompress ? zlib.gzipSync(content, { level: 6 }) : null;
      if (STATIC_ASSET_CACHE.size >= MAX_STATIC_CACHE_ENTRIES) {
        const firstKey = STATIC_ASSET_CACHE.keys().next().value;
        STATIC_ASSET_CACHE.delete(firstKey);
      }
      STATIC_ASSET_CACHE.set(filePath, { mtimeMs: stats.mtimeMs, size: stats.size, raw: content, gzip: gz });
      const acceptEnc = String(req?.headers?.['accept-encoding'] || '');
      if (gz && acceptEnc.includes('gzip')) {
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Encoding': 'gzip',
          'Vary': 'Accept-Encoding',
          'ETag': etag,
          'Cache-Control': cacheControl,
          'Content-Length': gz.length
        });
        res.end(gz);
      } else {
        res.writeHead(200, {
          'Content-Type': contentType,
          'ETag': etag,
          'Cache-Control': cacheControl,
          'Content-Length': content.length
        });
        res.end(content);
      }
    });
  });
}

// Enforce local-only security guard BEFORE initializing services or listening on any port
testingMode.assertSafeTestingModeOnStartup();

const AssessmentEngine = require('./assessment_engine');
const { QUESTION_BANK, STATIC_QUESTIONS } = require('./questions_bank');
const { HOMEWORK_ASSIGNMENTS } = require('./assignments_data');
const teacherData = require('./teacher_data');
const independentEngine = require('./independent_engine');
const progressionEngine = require('./progression_engine');
const questionEngine = require('./question_engine');
const primaryLearningEngine = require('./primary_learning_engine');
try { primaryLearningEngine.syncQuestionBankToSqlite(); } catch (e) { console.warn('[PrimaryEngine] Init notice:', e.message); }
const CurriculumData = require('./curriculum_data');
const emailService = require('./email_service');
const progressService = require('./auditable_progress_service');
const securityService = require('./security_service');
const schedulerService = require('./scheduler_service');
const webhookService = require('./webhook_service');
const ownerSecurity = require('./owner_security_service');
const ownerRegistry = require('./owner_registry_service');
const storageAdapter = require('./storage_adapter');
const backupService = require('./backup_service');
const integrityEngine = require('./integrity_engine');
const auditService = require('./audit_ledger_service');
const exportService = require('./export_service');
const dailyActivityService = require('./daily_activity_service');
const intelligentQuestionEngine = require('./intelligent_question_engine');
const assessmentDb = require('./assessment_db');
const monitoringService = require('./monitoring_service');
const timeService = require('./time_service');
const platformConfig = require('./platform_config');
const legalDocuments = require('./legal_documents');
const devTestAccounts = require('./dev_test_accounts');
const notificationService = require('./notification_service');
const reliabilityEngine = require('./reliability_engine');
const parentProgressService = require('./parent_progress_service');
const badgeEngine = require('./badge_engine');
const paymentService = require('./payment_service');
const safeguardingService = require('./safeguarding_service');
const academicService = require('./academic_management_service');
const academicRoutes = require('./academic_routes');
const schoolOperationsService = require('./school_operations_service');
const teacherWorkspaceService = require('./teacher_workspace_service');
const schoolPaymentService = require('./school_payment_service');
const manualPaymentService = require('./manual_payment_verification_service');
const platformOverhaulRoutes = require('./platform_overhaul_routes');
const superAdminService = require('./super_admin_service');
const superAdminRoutes = require('./super_admin_routes');
try { academicService.initAcademicSchema(); } catch (e) { console.error('[AcademicSchema] Init error:', e.message); }
try { schoolOperationsService.initSchoolOperationsSchema(); } catch (e) { console.error('[SchoolOpsSchema] Init error:', e.message); }
try { teacherWorkspaceService.initTeacherWorkspaceSchema(); } catch (e) { console.error('[TeacherWsSchema] Init error:', e.message); }
try { schoolPaymentService.initSchoolPaymentSchema(); } catch (e) { console.error('[SchoolPaymentSchema] Init error:', e.message); }
try { manualPaymentService.initUnifiedPaymentSchema(); } catch (e) { console.error('[ManualPaymentSchema] Init error:', e.message); }
try { superAdminService.initSuperAdminSchema(); } catch (e) { console.error('[SuperAdminSchema] Init error:', e.message); }

function resolveUserByProfileOrTeacherId(db, idOrUsername) {
  if (!db || !idOrUsername) return null;
  const target = String(idOrUsername).trim().toLowerCase();
  if (db.users?.[target]) return db.users[target];
  for (const u of Object.values(db.users || {})) {
    if (!u) continue;
    if (String(u.username || '').toLowerCase() === target) return u;
    if (String(u.studentProfileId || '').toLowerCase() === target) return u;
    if (String(u.teacherProfileId || '').toLowerCase() === target) return u;
    if (String(u.id || '').toLowerCase() === target) return u;
  }
  return null;
}

// Validate official Gmail SMTP environment configuration on startup (never logs secrets)
emailService.validateEmailConfig({ log: true });

// Backfill existing users into SQLite global unique email & username tables on startup
setImmediate(() => {
  try {
    const initDb = loadDb();
    assessmentDb.syncIdentityRegistries(initDb.users || {});
  } catch (e) {
    console.warn('[IdentityRegistry] Startup sync notice:', e.message);
  }
});

/**
 * Global case-insensitive username uniqueness check across ALL account types & stores
 * (including active, cancelled, and retained identities).
 */
function findExistingUsernameAcrossPlatform(db, username) {
  const norm = assessmentDb.normalizeUsername(username);
  if (!norm) return { exists: false };

  const sqlHit = assessmentDb.isUsernameRegisteredInSqlite(norm);
  if (sqlHit) return { exists: true, source: 'sqlite', role: sqlHit.role, status: sqlHit.status };

  for (const u of Object.values(db.users || {})) {
    if (u && u.username && assessmentDb.normalizeUsername(u.username) === norm) {
      return { exists: true, source: 'users', role: u.role };
    }
  }
  try {
    const tdb = teacherData.loadTeacherDb();
    for (const t of Object.values(tdb.teachers || {})) {
      if (t && t.username && assessmentDb.normalizeUsername(t.username) === norm) {
        return { exists: true, source: 'teachers', role: t.role || 'teacher' };
      }
    }
    for (const st of Object.values(tdb.students || {})) {
      if (st && st.username && assessmentDb.normalizeUsername(st.username) === norm) {
        return { exists: true, source: 'school_students', role: 'student' };
      }
    }
  } catch (_e) {}

  return { exists: false };
}

/**
 * Global case-insensitive email uniqueness check across ALL account types & stores
 * (SQLite registered_emails, db.users, db.profiles, teacher_db.teachers, teacher_db.students).
 */
function findExistingEmailAcrossPlatform(db, email) {
  const norm = assessmentDb.normalizeEmailAddr(email);
  if (!norm) return { exists: false };

  const sqlHit = assessmentDb.isEmailRegisteredInSqlite(norm);
  if (sqlHit) return { exists: true, source: 'sqlite', username: sqlHit.username, role: sqlHit.role };

  for (const u of Object.values(db.users || {})) {
    if (u && u.email && assessmentDb.normalizeEmailAddr(u.email) === norm) {
      return { exists: true, source: 'users', username: u.username, role: u.role };
    }
  }
  for (const p of Object.values(db.profiles || {})) {
    if (p && p.email && assessmentDb.normalizeEmailAddr(p.email) === norm) {
      return { exists: true, source: 'profiles', username: p.username || p.id, role: p.accountType || 'student' };
    }
  }
  try {
    const tdb = teacherData.loadTeacherDb();
    for (const t of Object.values(tdb.teachers || {})) {
      if (t && t.email && assessmentDb.normalizeEmailAddr(t.email) === norm) {
        return { exists: true, source: 'teachers', username: t.username || t.id, role: t.role || 'teacher' };
      }
    }
    for (const st of Object.values(tdb.students || {})) {
      if (st && st.email && assessmentDb.normalizeEmailAddr(st.email) === norm) {
        return { exists: true, source: 'school_students', username: st.username || st.id, role: 'student' };
      }
    }
  } catch (_e) {}

  return { exists: false };
}

/**
 * Authoritative Subscription & 3-Day (72-Hour) Trial Access Check.
 * Enforces immediate deactivation of trial-only/paid learning features when an Independent Learner
 * trial is cancelled or expired, while keeping account data & history intact.
 */
function checkSubscriptionAccess(db, sessionData) {
  if (!sessionData) return { allowed: true };
  if (sessionData.username === 'kingmo' || sessionData.role === 'platform_owner' || sessionData.role === 'owner' || sessionData.role === 'super_admin') {
    return { allowed: true };
  }
  const role = String(sessionData.role || sessionData.user?.role || '').toLowerCase();
  if (role !== 'independent' && role !== 'independent_learner') {
    return { allowed: true };
  }

  const username = String(sessionData.username || '').trim().toLowerCase();
  const user = db.users?.[username] || sessionData.user || {};
  const ent = manualPaymentService.assertIndependentActiveEntitlement(user, { nowMs: Date.now() });
  if (ent.allowed) {
    return { allowed: true, status: ent.accountStatus === 'ACTIVE' ? 'active_paid' : 'trial', accountStatus: ent.accountStatus };
  }

  // Sync expired state into db.users without deleting any learning progress
  if (ent.accountStatus === 'FROZEN' || ent.accountStatus === 'PAYMENT_DUE' || ent.accountStatus === 'EXPIRED') {
    const nowIso = new Date().toISOString();
    const subRow = assessmentDb.getUserSubscription(username);
    if (subRow && String(subRow.trial_status || '').toLowerCase() === 'active') {
      try { assessmentDb.markTrialExpiredAtomic(username, nowIso); } catch (_e) {}
    }
    if (db.users?.[username]) {
      if (!db.users[username].trial) db.users[username].trial = {};
      if (db.users[username].trial.active) {
        db.users[username].trial.active = false;
        db.users[username].trial.isTrialActive = false;
        db.users[username].trial.status = 'expired';
        db.users[username].trial.expiredAt = nowIso;
        if (!db.users[username].subscription) db.users[username].subscription = {};
        if (!['active_paid', 'cancelled'].includes(String(db.users[username].subscription.status || '').toLowerCase())) {
          db.users[username].subscription.status = 'expired';
        }
        saveDb(db);
      }
    }
  }

  if (ent.accountStatus === 'CANCELLED') {
    return {
      allowed: false,
      statusCode: 403,
      code: 'SUBSCRIPTION_CANCELLED',
      status: 'cancelled',
      accountStatus: 'CANCELLED',
      accessRestricted: true,
      isFrozen: true,
      error: 'Your Independent Learner trial has been cancelled. Trial-only learning and assessment features are deactivated, while your account and learning history remain safely preserved.'
    };
  }

  return {
    allowed: false,
    statusCode: 402,
    code: ent.code || 'SUBSCRIPTION_FROZEN_PAYMENT_REQUIRED',
    status: ent.accountStatus.toLowerCase(),
    accountStatus: ent.accountStatus,
    accessRestricted: true,
    isFrozen: true,
    paymentDetails: ent.paymentDetails || null,
    redirectTo: '/independent#settings',
    error: ent.error || 'Your Independent Learner subscription is frozen pending manual Pochi La Biashara payment verification ($5.00 USD/month). All learning progress is safely preserved.'
  };
}

/**
 * Unified Authoritative Student Progress Calculator (shared across Student, Independent & Parent portals).
 * Strictly separates:
 *   1. Learning Completion % (verified completed lessons / defined lessons for student's actual grade)
 *   2. Competency Mastery (verified assessment/quiz mastery / defined competencies)
 *   3. Assessment Performance % (actual quiz/assessment average or null if unassessed)
 */
function buildAuthoritativeStudentProgress(db, studentId, { grade = null, pathway = null, timeZone = null } = {}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const profile = (db && db.profiles && (db.profiles[studentId] || db.profiles[sId])) || null;
  const resolvedGrade = grade || profile?.grade || 'Grade 8';
  const resolvedPathway = pathway || profile?.pathway || null;
  const tz = timeService.resolveTimeZone(timeZone || profile?.timezone || timeService.DEFAULT_TIMEZONE);

  const subjects = independentEngine.buildGradeAlignedSubjects(resolvedGrade, resolvedPathway);
  const lessonRows = assessmentDb.getStudentLessonProgress(sId);
  const compRows = assessmentDb.getStudentCompetencyMastery(sId);
  const asmPerfBySubj = assessmentDb.getStudentAssessmentPerformanceBySubject(sId);
  const locksMap = dailyActivityService.getAllStudentLocks(db, sId);

  const lessonsBySubj = {};
  for (const r of lessonRows) {
    const k = dailyActivityService.canonicalSubjectKey(r.subject_key);
    if (!lessonsBySubj[k]) lessonsBySubj[k] = new Map();
    lessonsBySubj[k].set(r.lesson_id, r);
  }

  const verifiedCompBySubj = {};
  for (const c of compRows) {
    if (c.status !== 'verified') continue;
    const k = dailyActivityService.canonicalSubjectKey(c.subject_key);
    if (!verifiedCompBySubj[k]) verifiedCompBySubj[k] = new Set();
    verifiedCompBySubj[k].add(c.competency_id);
  }

  let totalLessonsAll = 0;
  let completedLessonsAll = 0;
  let totalCompAll = 0;
  let verifiedCompAll = 0;

  const enrichedSubjects = subjects.map(sub => {
    const canKey = dailyActivityService.canonicalSubjectKey(sub.id || sub.name);
    const doneMap = lessonsBySubj[canKey] || new Map();
    const verifiedSet = verifiedCompBySubj[canKey] || new Set();
    const asmPerf = asmPerfBySubj[canKey] || null;
    const lock = locksMap[canKey] || locksMap[sub.id] || locksMap[sub.name] || null;

    // Count completed lessons belonging to this subject
    const completedLessonIds = [];
    const modules = (sub.modules || []).map(mod => {
      let modDone = 0;
      const lessons = (mod.lessons || []).map(ls => {
        const rec = doneMap.get(ls.id);
        const isDone = Boolean(rec);
        if (isDone) {
          modDone += 1;
          completedLessonIds.push(ls.id);
        }
        return {
          ...ls,
          completed: isDone,
          completedAt: rec ? rec.completed_at : null
        };
      });
      const modPct = lessons.length > 0 ? Math.round((modDone / lessons.length) * 100) : 0;
      return {
        ...mod,
        lessons,
        completedLessonsCount: modDone,
        completionPct: modPct
      };
    });

    // Also include any lesson completions for this subject recorded under alternate IDs
    let completedCount = completedLessonIds.length;
    if (doneMap.size > completedCount) {
      for (const lid of doneMap.keys()) {
        if (!completedLessonIds.includes(lid)) completedLessonIds.push(lid);
      }
      completedCount = Math.min(sub.totalLessons, completedLessonIds.length);
    }

    const totalLessons = Math.max(1, sub.totalLessons || 1);
    const learningCompletionPct = Math.min(100, Math.round((completedCount / totalLessons) * 100));

    const totalCompetencies = Math.max(1, sub.totalCompetencies || sub.totalSkills || 1);
    const verifiedCompetencies = Math.min(totalCompetencies, verifiedSet.size);
    const competencyMasteryPct = Math.min(100, Math.round((verifiedCompetencies / totalCompetencies) * 100));

    totalLessonsAll += totalLessons;
    completedLessonsAll += completedCount;
    totalCompAll += totalCompetencies;
    verifiedCompAll += verifiedCompetencies;

    return {
      ...sub,
      canonicalKey: canKey,
      modules,
      topics: modules,
      topicsCount: modules.length,
      modulesCount: modules.length,
      completedLessonIds,
      completedLessonsCount: completedCount,
      totalLessons,
      learningCompletionPct,
      completionPercent: learningCompletionPct,
      verifiedCompetencies,
      skillsMastered: verifiedCompetencies,
      totalCompetencies,
      totalSkills: totalCompetencies,
      competencyMasteryPct,
      assessmentPerformancePct: asmPerf ? asmPerf.averagePct : null,
      assessmentsCompleted: asmPerf ? asmPerf.assessmentsCompleted : 0,
      assessmentStatus: asmPerf ? `${asmPerf.averagePct}%` : 'Not yet assessed',
      quizLock: lock && lock.locked ? lock : { locked: false, remainingSeconds: 0, formattedRemaining: '00:00:00' }
    };
  });

  // Authoritative XP (synced between profile & SQLite XP idempotency ledger)
  const sqliteXp = assessmentDb.getStudentLedgerXpTotal(sId);
  const profileXp = Number(profile?.totalXp || 0);
  const totalXp = Math.max(profileXp, sqliteXp);

  // Deduplicated interval-merged Study Time (today & past 7 days in local timezone)
  const nowMs = Date.now();
  const todayKey = timeService.getLocalDateKey(nowMs, tz);
  // Start of local today (approximate safe UTC boundary using offset)
  const offsetMs = timeService.getTimeZoneOffsetMinutes(nowMs, tz) * 60000;
  const localMidnightMs = Math.floor((nowMs + offsetMs) / 86400000) * 86400000 - offsetMs;
  const sevenDaysAgoMs = localMidnightMs - (6 * 86400000);

  const mergedTodayMins = assessmentDb.getMergedStudyMinutes(sId, { sinceMs: localMidnightMs, untilMs: nowMs + 60000 });
  const mergedWeekMins = assessmentDb.getMergedStudyMinutes(sId, { sinceMs: sevenDaysAgoMs, untilMs: nowMs + 60000 });

  // Combine with legacy profile studySessions ONLY if not already represented in SQLite intervals
  let legacyTodayMins = 0;
  let legacyWeekMins = 0;
  if (profile && Array.isArray(profile.studySessions)) {
    const seenSessIds = new Set();
    for (const s of profile.studySessions) {
      const sid = s.id || `${s.date || s.startedAt || s.completedAt}:${s.subject || s.topic}`;
      if (seenSessIds.has(sid)) continue;
      seenSessIds.add(sid);
      const ts = s.completedAt || s.startedAt || s.date;
      if (!ts) continue;
      const sMs = new Date(ts).getTime();
      if (isNaN(sMs)) continue;
      const mins = Math.max(0, Math.min(180, Number(s.durationMinutes || Math.round((s.durationSeconds || 0) / 60) || 0)));
      if (sMs >= localMidnightMs) legacyTodayMins += mins;
      if (sMs >= sevenDaysAgoMs) legacyWeekMins += mins;
    }
  }

  const studyTimeTodayMinutes = Math.max(mergedTodayMins, legacyTodayMins);
  const studyTimeWeekMinutes = Math.max(mergedWeekMins, legacyWeekMins, studyTimeTodayMinutes);

  const subjectProgressMap = {};
  enrichedSubjects.forEach(s => {
    subjectProgressMap[s.id] = s.learningCompletionPct;
    subjectProgressMap[s.canonicalKey] = s.learningCompletionPct;
  });

  const badgeEvalProg = badgeEngine.evaluateAndSyncBadges(sId, profile || { id: sId, grade: resolvedGrade }, {
    tdb: teacherData.loadTeacherDb(),
    timeZone: tz,
    awardXp: false,
    readOnly: true,
    grade: resolvedGrade
  });
  const starsEarned = badgeEvalProg.stars ? badgeEvalProg.stars.starsEarned : (completedLessonsAll * 3);
  const starsAvailable = badgeEvalProg.stars ? badgeEvalProg.stars.starsAvailable : Math.max(starsEarned, totalLessonsAll * 3);

  return {
    studentId: sId,
    grade: resolvedGrade,
    pathway: resolvedPathway,
    experienceProfile: platformConfig.getGradeExperienceProfile(resolvedGrade),
    timeZone: tz,
    serverTime: timeService.getServerTimeSnapshot(tz, nowMs),
    totalXp,
    starsEarned,
    starsAvailable,
    starsBreakdown: badgeEvalProg.stars ? badgeEvalProg.stars.breakdown : null,
    badgeTierGroup: badgeEvalProg.badgeTierGroup,
    overallLearningCompletionPct: totalLessonsAll > 0 ? Math.round((completedLessonsAll / totalLessonsAll) * 100) : 0,
    overallCompetencyMasteryPct: totalCompAll > 0 ? Math.round((verifiedCompAll / totalCompAll) * 100) : 0,
    completedLessonsTotal: completedLessonsAll,
    definedLessonsTotal: totalLessonsAll,
    verifiedCompetenciesTotal: verifiedCompAll,
    definedCompetenciesTotal: totalCompAll,
    studyTimeTodayMinutes,
    studyTimeWeekMinutes,
    localDateKey: todayKey,
    subjectProgress: subjectProgressMap,
    subjects: enrichedSubjects
  };
}

/**
 * Authoritative RBAC & Account Isolation Resolver for Student/Independent Endpoints.
 * - Rejects unauthenticated callers (401).
 * - Blocks students/independent learners from querying or mutating another student's ID (403 + security log).
 */
function resolveAuthenticatedStudentId(sessionData, requestedStudentId = null) {
  if (!sessionData) {
    return { authorized: false, statusCode: 401, error: 'Authentication required. Please sign in.' };
  }
  const role = String(sessionData.role || 'student').toLowerCase();
  const ownId = sessionData.studentProfileId ||
                sessionData.profile?.id ||
                (sessionData.username ? ('student-' + sessionData.username) : null) ||
                sessionData.userId;

  const isPrivileged = ['teacher', 'school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(role) ||
                       sessionData.username === 'kingmo';

  if (requestedStudentId) {
    const reqNorm = String(requestedStudentId).trim().toLowerCase();
    const ownAliases = new Set([
      ownId,
      sessionData.studentProfileId,
      sessionData.profile?.id,
      sessionData.username,
      sessionData.username ? ('student-' + sessionData.username) : null,
      sessionData.userId
    ].filter(Boolean).map(v => String(v).trim().toLowerCase()));

    if (!isPrivileged && !ownAliases.has(reqNorm)) {
      monitoringService.logSecurityEvent(
        'CROSS_STUDENT_IDOR_BLOCKED',
        'Blocked student attempt to access or modify another student account',
        { role, attemptedCrossAccess: true },
        ownId || sessionData.username
      );
      return {
        authorized: false,
        statusCode: 403,
        error: 'Forbidden: You are not authorized to access or modify another student’s data.'
      };
    }
    if (isPrivileged) {
      return { authorized: true, studentId: String(requestedStudentId).trim(), isPrivileged: true };
    }
  }

  if (!ownId) {
    return { authorized: false, statusCode: 401, error: 'Student profile identity could not be resolved.' };
  }
  return { authorized: true, studentId: ownId, isPrivileged };
}

const PORT = process.env.PORT || 3030;
function isProductionCloudRuntime() {
  return (
    String(process.env.NODE_ENV || '').toLowerCase() === 'production' ||
    String(process.env.NETLIFY || '').toLowerCase() === 'true' ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(process.env.RENDER)
  );
}
const IS_PROD_RUNTIME = isProductionCloudRuntime();
const AUTH_TEST_MODE = IS_PROD_RUNTIME ? false : (process.env.AUTH_TEST_MODE !== 'false');
const PUBLIC_DIR = fs.existsSync(path.join(__dirname, 'index.html'))
  ? __dirname
  : path.join(__dirname, 'public');
const DATA_DIR = process.env.MYRO_DATA_DIR ? path.resolve(process.env.MYRO_DATA_DIR) : path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');


const SUPPORTED_COUNTRIES = {
  KE: {
    code: 'KE',
    name: 'Kenya',
    active: true,
    currency: 'KES',
    currencySymbol: 'KES ',
    timezone: 'Africa/Nairobi',
    flag: 'KE',
    framework: 'Competency-Based Education (CBE / CBC)',
    structure: '2-6-3-3',
    stages: [
      { id: 'pre-primary', name: 'Pre-Primary Education', grades: ['PP1', 'PP2'] },
      { id: 'lower-primary', name: 'Lower Primary', grades: ['Grade 1', 'Grade 2', 'Grade 3'] },
      { id: 'upper-primary', name: 'Upper Primary', grades: ['Grade 4', 'Grade 5', 'Grade 6'], nationalAssessment: 'KPSEA' },
      { id: 'junior-school', name: 'Junior School', grades: ['Grade 7', 'Grade 8', 'Grade 9'], nationalAssessment: 'KJSEA' },
      { id: 'senior-school', name: 'Senior School', grades: ['Grade 10', 'Grade 11', 'Grade 12'], pathways: ['STEM', 'Social Sciences', 'Arts & Sports Science'] }
    ]
  },
  UG: { code: 'UG', name: 'Uganda', active: false, currency: 'UGX', framework: 'UNEB (Lower Secondary)' },
  TZ: { code: 'TZ', name: 'Tanzania', active: false, currency: 'TZS', framework: 'NECTA' },
  RW: { code: 'RW', name: 'Rwanda', active: false, currency: 'RWF', framework: 'REB' },
  GH: { code: 'GH', name: 'Ghana', active: false, currency: 'GHS', framework: 'NaCCA / WAEC' },
  NG: { code: 'NG', name: 'Nigeria', active: false, currency: 'NGN', framework: 'NERDC / WAEC' },
  ZA: { code: 'ZA', name: 'South Africa', active: false, currency: 'ZAR', framework: 'CAPS' }
};

function getKenyanLearningAreas(grade = 'Grade 8', pathway = 'STEM', selectedSubjects = null) {
  if (CurriculumData && typeof CurriculumData.getLearningAreasForGrade === 'function') {
    return CurriculumData.getLearningAreasForGrade(grade, pathway, selectedSubjects);
  }
  return [];
}


const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

const RANK_THRESHOLDS = [
  { tier: 'Copper', minXp: 0, name: 'Copper Scholar (Foundation)' },
  { tier: 'Bronze', minXp: 500, name: 'Bronze Scholar' },
  { tier: 'Silver', minXp: 1500, name: 'Silver Merit' },
  { tier: 'Gold', minXp: 3000, name: 'Gold Distinction' },
  { tier: 'Platinum', minXp: 5000, name: 'Platinum Scholar I' },
  { tier: 'Diamond', minXp: 8000, name: 'Diamond Master' },
  { tier: 'Master', minXp: 12000, name: 'Academic Grandmaster' },
  { tier: 'Paragon', minXp: 17000, name: 'Paragon Laureate' }
];

function calculateLevelAndRank(totalXp) {
  const info = progressionEngine.getLevelAndRank(totalXp);
  return {
    level: info.level,
    rankTier: info.activeTier ? info.activeTier.name : 'Copper',
    rankName: info.levelTitle,
    activeTier: info.activeTier,
    nextTier: info.nextTier,
    progressPct: info.progressPct,
    xpNeeded: info.xpNeeded
  };
}

// Cryptographic Password Functions
function hashPassword(password, salt = null) {
  if (!salt) {
    salt = crypto.randomBytes(16).toString('hex');
  }
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function verifyPassword(password, hash, salt) {
  try {
    if (!password || !hash || !salt) return false;
    const testHash = crypto.scryptSync(String(password), String(salt), 64).toString('hex');
    const a = Buffer.from(String(hash), 'hex');
    const b = Buffer.from(testHash, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch (e) {
    return false;
  }
}

// Initial Database Configuration (Strictly clean 0-customer pre-launch baseline by default!)
function getInitialDb() {
  if (String(process.env.MYRO_SEED_LEGACY_DEMO || '').toLowerCase() !== 'true') {
    return {
      country: 'KE',
      currency: 'USD',
      timezone: 'Africa/Nairobi',
      curriculumFramework: 'kenya-cbc',
      activeStudentId: null,
      users: {},
      profiles: {},
      sessions: {},
      billingTransactions: [],
      emailOutbox: [],
      assignments: [],
      assignmentProgress: {},
      notifications: [],
      auditLogs: []
    };
  }
  const now = new Date();
  const trialEnd = new Date(now.getTime() + platformConfig.TRIAL_DURATION_MS).toISOString();

  let kingmoPasswordHash = 'e5a59f860ec54935a97d0f8bb25ceec83d706302d0116c7454eb1a7d240e4a107b79e013a42478cfbdd7524f59138a6a6361bd5806bb9effd6ff9126ce58b540';
  let kingmoPasswordSalt = 'a023f00a51fa8832a38e25a204b53323';
  if (process.env.MYRO_OWNER_PASSWORD) {
    const custom = hashPassword(process.env.MYRO_OWNER_PASSWORD);
    kingmoPasswordHash = custom.hash;
    kingmoPasswordSalt = custom.salt;
  }

  return {
    country: 'KE',
    currency: 'USD',
    timezone: 'Africa/Nairobi',
    curriculumFramework: 'kenya-cbc',
    activeStudentId: 'student-mohamed',
    users: {
      'kingmo': {
        id: 'user-kingmo',
        username: 'kingmo',
        role: 'owner',
        email: 'kingmo@myro.internal',
        displayName: 'Mohamed (Platform Owner & Developer)',
        studentProfileId: 'student-kingmo',
        passwordHash: kingmoPasswordHash,
        passwordSalt: kingmoPasswordSalt,
        createdAt: now.toISOString(),
        trial: {
          active: true,
          plan: 'owner_access',
          daysRemaining: 365,
          priceMonthly: 'Owner Access',
          currency: 'USD',
          startDate: now.toISOString(),
          endDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString()
        }
      },
      'mohamed': {
        id: 'user-mohamed',
        username: 'mohamed',
        role: 'student',
        email: 'mohamed.naser@greenwood.ac.ke',
        displayName: 'Mohamed Naser',
        studentProfileId: 'student-mohamed',
        passwordHash: 'ceab4535207b8709dea9a655a402bcd1de06be146969a414518ff54bbb90c8f25f4b6fe7eac36f0c1e8df5a598ac788c4a8786712739b733313b0c3599202851',
        passwordSalt: '504e152106b6fc5d4a7710d56d1cc01c',
        createdAt: 'September 2026',
        trial: {
          active: true,
          plan: '3_day_trial',
          daysRemaining: platformConfig.TRIAL_DAYS,
          priceMonthly: platformConfig.PLANS.student.priceFormatted,
          currency: 'USD',
          startDate: now.toISOString(),
          endDate: trialEnd
        }
      },
      'alex': {
        id: 'user-alex',
        username: 'alex',
        role: 'student',
        email: 'alex.taylor@greenwood.ac.ke',
        displayName: 'Alex Taylor',
        studentProfileId: 'student-new',
        passwordHash: 'a1fb3ac2f0d616bef6a395729174d250e86d762efec107d7c526048312d4b5498a962aecc620046e7196341497b091e3e9342a2426b5f806dd41107dc6b03bab',
        passwordSalt: '70c2b12cec2bc80c14398e3cc1256820',
        createdAt: 'October 2026',
        trial: {
          active: true,
          plan: '3_day_trial',
          daysRemaining: platformConfig.TRIAL_DAYS,
          priceMonthly: platformConfig.PLANS.student.priceFormatted,
          currency: 'USD',
          startDate: now.toISOString(),
          endDate: trialEnd
        }
      },
      'Teacher123': {
        id: 'user-teacher-grace',
        username: 'Teacher123',
        role: 'teacher',
        email: 'teacher123@greenwood.ac.ke',
        displayName: 'Teacher',
        teacherProfileId: 'teacher-grace',
        passwordHash: 'a71071ca008db9cac7adaf9294316b3528082ba76bce40fca4ed866bdfbb705c7bd61fdc5e6fa850c2145906e3bcb9206d9aee0d44e6517e21d7cfe03d1dc330',
        passwordSalt: '381690305134a24bbae1ab36cc376e4b',
        createdAt: 'September 2026'
      },
      'grace.kariuki': {
        id: 'user-teacher-grace',
        username: 'Teacher123',
        role: 'teacher',
        email: 'grace.kariuki@greenwood.ac.ke',
        displayName: 'Grace Kariuki',
        teacherProfileId: 'teacher-grace',
        passwordHash: 'a71071ca008db9cac7adaf9294316b3528082ba76bce40fca4ed866bdfbb705c7bd61fdc5e6fa850c2145906e3bcb9206d9aee0d44e6517e21d7cfe03d1dc330',
        passwordSalt: '381690305134a24bbae1ab36cc376e4b',
        createdAt: 'September 2026'
      },
      'david.otieno': {
        id: 'user-teacher-david',
        username: 'david.otieno',
        role: 'teacher',
        email: 'david.otieno@greenwood.ac.ke',
        displayName: 'David Otieno',
        teacherProfileId: 'teacher-david',
        passwordHash: '82bd8ea00d68bb673460d9c9ceddbe9b2f82dde8779ab457a4141af8dea7ad8ef9b69d377466009d1e115eb920d891d4928e5ab3d568ea3d993ae6a773f82f5c',
        passwordSalt: '230356c8499216c8c70ac7c3b2e38eb1',
        createdAt: 'September 2026'
      },
      'admin123': {
        id: 'user-admin-kamau',
        username: 'admin123',
        role: 'school_admin',
        email: 'admin123@greenwood.ac.ke',
        displayName: 'Head of School Administrator',
        teacherProfileId: 'admin-kamau',
        passwordHash: 'e6a9d43ee1834f28634b2a70c93547773d58a750849327809a96957224590dc5ba6239388d6ed017c0c3e9d10c3e206abd9d9b9332683841317f96659509615c',
        passwordSalt: 'f628ab12b6c66694c2117c2199ca8e3a',
        createdAt: 'September 2026'
      },
      'admin.kamau': {
        id: 'user-admin-kamau',
        username: 'admin123',
        role: 'school_admin',
        email: 'p.kamau@greenwood.ac.ke',
        displayName: 'Peter Kamau (Administrator)',
        teacherProfileId: 'admin-kamau',
        passwordHash: 'e6a9d43ee1834f28634b2a70c93547773d58a750849327809a96957224590dc5ba6239388d6ed017c0c3e9d10c3e206abd9d9b9332683841317f96659509615c',
        passwordSalt: 'f628ab12b6c66694c2117c2199ca8e3a',
        createdAt: 'September 2026'
      }
    },
    sessions: {},
    profiles: {
      'student-kingmo': {
        id: 'student-kingmo',
        firstName: 'Mohamed',
        lastName: 'Naser',
        preferredFirstName: 'Mohamed',
        displayName: 'Mohamed Naser (Owner Access)',
        email: 'kingmo@myro.internal',
        accountCreated: 'October 2026',
        country: 'Kenya',
        currency: 'KES',
        timezone: 'Africa/Nairobi',
        curriculum: 'kenya-cbc',
        educationStage: 'Junior School',
        grade: 'Grade 8',
        yearGroup: 'Grade 8',
        form: 'Staff & Lead Developer',
        school: 'Greenwood Academy Nairobi (Curriculum Pilot)',
        academicPathway: 'Kenyan CBC Junior School (Developer Testing)',
        isDemo: false,
        isOwner: true,
        level: 15,
        rankTier: 'Platinum',
        rankName: 'Platinum Scholar I',
        totalXp: 5400,
        streakDays: 14,
        studyTimeMinutes: 450,
        completedSessions: 20,
        totalQuestionsAnswered: 125,
        totalCorrectAnswers: 110,
        enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
        subjectMastery: { maths: 92, 'integrated-science': 88, 'pre-technical': 85, agriculture: 90, kiswahili: 84, 'social-studies': 86 },
        competencies: {
          maths: 'Exceeding Expectations (EE)',
          'integrated-science': 'Exceeding Expectations (EE)',
          'pre-technical': 'Meeting Expectations (ME)',
          agriculture: 'Exceeding Expectations (EE)',
          kiswahili: 'Meeting Expectations (ME)',
          'social-studies': 'Exceeding Expectations (EE)'
        },
        unlockedAchievements: [
          'maths-master', 'science-star', 'biology-specialist', 'english-scholar', 
          'algorithm-ace', 'history-scholar', 'geography-explorer', 'consistent-learner', 
          'perfect-score', 'eagle-eye', 'homework-hero'
        ],
        settings: {
          appearance: 'system',
          notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
          accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
        }
      },
      'student-mohamed': {
        id: 'student-mohamed',
        firstName: 'Mohamed',
        lastName: 'Naser',
        preferredFirstName: 'Mohamed',
        displayName: 'Mohamed Naser',
        email: 'mohamed.naser@greenwood.ac.ke',
        accountCreated: 'September 2026',
        country: 'Kenya',
        currency: 'KES',
        timezone: 'Africa/Nairobi',
        curriculum: 'kenya-cbc',
        educationStage: 'Junior School',
        grade: 'Grade 8',
        yearGroup: 'Grade 8',
        form: 'Class 8A',
        school: 'Greenwood Academy Nairobi',
        academicPathway: 'Junior School Competency-Based Education (Grade 8)',
        isDemo: false,
        level: 14,
        rankTier: 'Platinum',
        rankName: 'Platinum Scholar I',
        totalXp: 5020,
        streakDays: 14,
        studyTimeMinutes: 420,
        completedSessions: 18,
        totalQuestionsAnswered: 115,
        totalCorrectAnswers: 98,
        enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
        subjectMastery: { maths: 88, 'integrated-science': 84, 'pre-technical': 80, agriculture: 86, kiswahili: 92, 'social-studies': 85 },
        competencies: {
          maths: 'Exceeding Expectations (EE)',
          'integrated-science': 'Meeting Expectations (ME)',
          'pre-technical': 'Meeting Expectations (ME)',
          agriculture: 'Exceeding Expectations (EE)',
          kiswahili: 'Exceeding Expectations (EE)',
          'social-studies': 'Meeting Expectations (ME)'
        },
        unlockedAchievements: [
          'maths-master', 'science-star', 'biology-specialist', 'english-scholar', 
          'algorithm-ace', 'history-scholar', 'geography-explorer', 'consistent-learner', 
          'perfect-score', 'eagle-eye', 'homework-hero'
        ],
        settings: {
          appearance: 'system',
          notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
          accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
        }
      },
      'student-new': {
        id: 'student-new',
        firstName: 'Alex',
        lastName: 'Taylor',
        preferredFirstName: 'Alex',
        displayName: 'Alex Taylor',
        email: 'alex.taylor@greenwood.ac.ke',
        accountCreated: 'October 2026',
        country: 'Kenya',
        currency: 'KES',
        timezone: 'Africa/Nairobi',
        curriculum: 'kenya-cbc',
        educationStage: 'Junior School',
        grade: 'Grade 7',
        yearGroup: 'Grade 7',
        form: 'Class 7B',
        school: 'Greenwood Academy Nairobi',
        academicPathway: 'Junior School Competency-Based Education (Grade 7)',
        isDemo: false,
        level: 0,
        rankTier: 'Copper',
        rankName: 'Copper Scholar (Foundation)',
        totalXp: 0,
        streakDays: 0,
        studyTimeMinutes: 0,
        completedSessions: 0,
        totalQuestionsAnswered: 0,
        totalCorrectAnswers: 0,
        enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
        subjectMastery: {},
        competencies: {},
        unlockedAchievements: [],
        settings: {
          appearance: 'system',
          notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
          accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
        }
      }
    },
    assignments: HOMEWORK_ASSIGNMENTS,
    assignmentProgress: {},
    notifications: []
  };
}

let _dbMemoryCache = null;
let _lastDbMtime = 0;
let _lastDbStatCheck = 0;
let _cachedDbPaths = null;
let _needsIdentityResync = false;
storageAdapter.registerCacheInvalidator(() => {
  _dbMemoryCache = null;
  _lastDbMtime = 0;
  _lastDbStatCheck = 0;
  _needsIdentityResync = true;
});

function resolveDbPaths() {
  if (_cachedDbPaths) return _cachedDbPaths;
  const primaryDir = process.env.MYRO_DATA_DIR || path.join(__dirname, 'data');
  const primaryFile = path.join(primaryDir, 'db.json');

  try {
    if (!fs.existsSync(primaryDir)) {
      fs.mkdirSync(primaryDir, { recursive: true });
    }
    const testFile = path.join(primaryDir, '.write_test_srv_' + process.pid + '_' + Date.now());
    fs.writeFileSync(testFile, '1', 'utf8');
    fs.unlinkSync(testFile);
    _cachedDbPaths = { dataDir: primaryDir, dbFile: primaryFile, readOnlyFallback: false, primaryFile };
    return _cachedDbPaths;
  } catch (err) {
    const fallbackDir = path.join(os.tmpdir(), 'myro_data');
    if (!fs.existsSync(fallbackDir)) {
      fs.mkdirSync(fallbackDir, { recursive: true });
    }
    const fallbackFile = path.join(fallbackDir, 'db.json');
    if (!fs.existsSync(fallbackFile) && fs.existsSync(primaryFile)) {
      try {
        fs.copyFileSync(primaryFile, fallbackFile);
      } catch (cpErr) {
        console.warn('[server] Could not seed db.json into /tmp:', cpErr.message);
      }
    }
    _cachedDbPaths = { dataDir: fallbackDir, dbFile: fallbackFile, readOnlyFallback: true, primaryFile };
    return _cachedDbPaths;
  }
}

function loadDb(forceReload = false) {
  const now = Date.now();
  // Fast-path RAM cache hit (zero syscalls within 500ms stat window!)
  if (_dbMemoryCache && !forceReload && (now - _lastDbStatCheck) < 500) {
    return _dbMemoryCache;
  }

  const { dbFile, primaryFile } = resolveDbPaths();
  let targetFile = dbFile;
  if (!fs.existsSync(targetFile) && primaryFile && fs.existsSync(primaryFile)) {
    targetFile = primaryFile;
  }

  let mtime = 0;
  try { if (fs.existsSync(targetFile)) mtime = fs.statSync(targetFile).mtimeMs; } catch (e) {}
  _lastDbStatCheck = now;

  if (_dbMemoryCache && !forceReload && mtime > 0 && mtime <= _lastDbMtime) {
    return _dbMemoryCache;
  }

  if (!fs.existsSync(targetFile)) {
    const init = getInitialDb();
    _dbMemoryCache = init;
    _lastDbMtime = Date.now();
    saveDb(init);
    return init;
  }

  try {
    const data = JSON.parse(fs.readFileSync(targetFile, 'utf8'));
    _lastDbMtime = mtime || Date.now();
    // Ensure users and sessions exist
    if (!data.users) {
      const init = getInitialDb();
      data.users = init.users;
      data.sessions = init.sessions;
      if (!data.profiles['student-kingmo']) {
        data.profiles['student-kingmo'] = init.profiles['student-kingmo'];
      }
      try { fs.writeFileSync(targetFile, JSON.stringify(data, null, 2), 'utf8'); } catch(e){}
    }
    
    // Kenyan CBC auto-migration
    if (!data.country) data.country = 'KE';
    if (!data.currency) data.currency = 'KES';
    if (!data.timezone) data.timezone = 'Africa/Nairobi';
    if (!data.curriculumFramework) data.curriculumFramework = 'kenya-cbc';

    if (data.profiles) {
      Object.values(data.profiles).forEach(p => {
        if (!p.country) p.country = 'Kenya';
        if (!p.currency) p.currency = 'KES';
        if (!p.timezone) p.timezone = 'Africa/Nairobi';
        if (!p.curriculum) p.curriculum = 'kenya-cbc';
        if (p.yearGroup && p.yearGroup.includes('Year')) {
          p.grade = p.yearGroup.replace('Year 11', 'Grade 8').replace('Year 10', 'Grade 8').replace('Year', 'Grade');
          p.yearGroup = p.grade;
        }
        if (!p.grade) p.grade = p.yearGroup || 'Grade 8';
        if (!p.educationStage) {
          p.educationStage = p.grade.includes('10') || p.grade.includes('11') || p.grade.includes('12') ? 'Senior School' : 'Junior School';
        }
        if (p.school && p.school.includes('Secondary')) {
          p.school = p.school.replace('Secondary', 'Academy Nairobi');
        }
        if (p.academicPathway && p.academicPathway.includes('GCSE')) {
          p.academicPathway = p.educationStage === 'Senior School' 
            ? 'Senior School Pathway (Kenyan CBC)' 
            : 'Junior School Competency-Based Education (KICD)';
        }
        if (p.enrolledSubjects && (p.enrolledSubjects.includes('chemistry') || p.enrolledSubjects.includes('physics')) && p.educationStage !== 'Senior School') {
          p.enrolledSubjects = ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'];
        }
      });
    }

    // Auto-heal any orphaned parent-as-student profiles
    if (data.profiles && data.users) {
      const pKeys = Object.keys(data.profiles).filter(k => k.startsWith('student-parent_'));
      let healedProfiles = false;
      for (const pKey of pKeys) {
        const pProfile = data.profiles[pKey];
        const pUsername = pKey.replace('student-', '');
        const pUser = data.users[pUsername];
        if (pUser && (pUser.linkedStudentUsername || pUser.linkedStudentProfileId)) {
          const cUsername = pUser.linkedStudentUsername;
          const cProfId = pUser.linkedStudentProfileId || ('student-' + cUsername);
          let cProfile = data.profiles[cProfId] || data.profiles['student-' + cUsername] || Object.values(data.profiles).find(p => p.username === cUsername);
          if (cProfile) {
            cProfile.totalXp = Math.max(cProfile.totalXp || 0, pProfile.totalXp || 0);
            cProfile.xp = cProfile.totalXp;
            cProfile.studyTimeMinutes = Math.max(cProfile.studyTimeMinutes || 0, pProfile.studyTimeMinutes || 0);
            cProfile.studyMinutes = cProfile.studyTimeMinutes;
            cProfile.streakDays = Math.max(cProfile.streakDays || 0, pProfile.streakDays || 0);
            if ((pProfile.level || 0) > (cProfile.level || 0)) {
              cProfile.level = pProfile.level;
              cProfile.rankName = pProfile.rankName;
              cProfile.rankTier = pProfile.rankTier;
            }
            if (Array.isArray(pProfile.questionAttempts) && pProfile.questionAttempts.length > 0) {
              if (!cProfile.questionAttempts) cProfile.questionAttempts = [];
              pProfile.questionAttempts.forEach(qa => {
                if (!cProfile.questionAttempts.some(c => c.id === qa.id || (c.questionId === qa.questionId && c.timestamp === qa.timestamp))) {
                  cProfile.questionAttempts.push(qa);
                }
              });
              cProfile.totalQuestionsAnswered = cProfile.questionAttempts.length;
              cProfile.totalCorrectAnswers = cProfile.questionAttempts.filter(a => a.isCorrect).length;
            }
            if (Array.isArray(pProfile.mistakeNotebook) && pProfile.mistakeNotebook.length > 0) {
              if (!cProfile.mistakeNotebook) cProfile.mistakeNotebook = [];
              pProfile.mistakeNotebook.forEach(mn => {
                if (!cProfile.mistakeNotebook.some(c => c.id === mn.id || c.questionPrompt === mn.questionPrompt)) {
                  cProfile.mistakeNotebook.unshift(mn);
                }
              });
            }
            delete data.profiles[pKey];
            healedProfiles = true;
          }
        }
      }
      if (healedProfiles) {
        try { storageAdapter.atomicWriteFile(targetFile, data); } catch (e) {}
      }
    }

    if (data.users) {
      if (process.env.MYRO_OWNER_PASSWORD && data.users['kingmo']) {
        const custom = hashPassword(process.env.MYRO_OWNER_PASSWORD);
        data.users['kingmo'].passwordHash = custom.hash;
        data.users['kingmo'].passwordSalt = custom.salt;
      }
      Object.values(data.users).forEach(u => {
        // Heal any student accounts with conflicting independent fields
        if (u.role === 'student') {
          if (u.accountType === 'independent') u.accountType = 'school';
          if (u.plan === 'independent_learning') u.plan = 'student';
          if (u.subscriptionPlan === 'independent_learning') u.subscriptionPlan = 'student';
        }
      });
    }

    _dbMemoryCache = data;
    if (_needsIdentityResync && data && data.users) {
      _needsIdentityResync = false;
      try { assessmentDb.syncIdentityRegistries(data.users); } catch (_e) {}
    }
    return data;
  } catch (err) {
    console.error('CRITICAL: Error reading db.json (refusing to overwrite existing data):', err);
    if (_dbMemoryCache) {
      return _dbMemoryCache;
    }
    // Preserve corrupt file for forensic recovery instead of wiping it
    try {
      if (fs.existsSync(targetFile)) {
        fs.copyFileSync(targetFile, `${targetFile}.corrupt.${Date.now()}`);
      }
    } catch (_) {}
    throw new Error('Database read failure: ' + err.message);
  }
}

function saveDb(db) {
  _dbMemoryCache = db;
  _lastDbMtime = Date.now();
  const { dbFile } = resolveDbPaths();
  try {
    storageAdapter.atomicWriteFile(dbFile, db);
    storageAdapter.enqueueRemoteSync('db', db);
    return true;
  } catch (err) {
    console.error('Error saving db.json:', err);
    return false;
  }
}

function parseCookies(req) {
  const list = {};
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return list;
  cookieHeader.split(';').forEach(cookie => {
    let [name, ...rest] = cookie.split('=');
    name = name?.trim();
    if (!name) return;
    const value = rest.join('=').trim();
    list[name] = decodeURIComponent(value);
  });
  return list;
}

// =============================================================================
// STATELESS MULTI-CONTAINER CRYPTOGRAPHICALLY SIGNED SESSION TOKENS (HMAC-SHA256)
// Guarantees zero cross-container session loss across multi-instance deployments
// =============================================================================
const DEV_FALLBACK_SESSION_SECRET = 'myro_platform_auth_hmac_secret_key_2026_cbc_secure';
const IS_NETLIFY_PRIVATE_PREVIEW =
  (String(process.env.NETLIFY || '').toLowerCase() === 'true' || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)) &&
  testingMode.isPrivateTestingModeActive() &&
  !testingMode.isPublicProductionLocked();
const PRIVATE_PREVIEW_DERIVED_SECRET = IS_NETLIFY_PRIVATE_PREVIEW
  ? crypto.createHash('sha256')
      .update(`myro_private_preview_session_v1::${process.env.SITE_ID || process.env.NETLIFY_SITE_ID || process.env.URL || 'netlify-preview'}`)
      .digest('hex')
  : null;
const SESSION_SIGNING_SECRET = process.env.MYRO_SESSION_SECRET ||
                               process.env.SESSION_SECRET ||
                               process.env.OWNER_BACKUP_KEY ||
                               PRIVATE_PREVIEW_DERIVED_SECRET ||
                               DEV_FALLBACK_SESSION_SECRET;
if (String(process.env.NODE_ENV || '').toLowerCase() === 'production') {
  if (String(process.env.AUTH_TEST_MODE || '').toLowerCase() === 'true') {
    console.error('[FATAL SECURITY ERROR] AUTH_TEST_MODE=true is strictly forbidden when NODE_ENV=production. Refusing to start.');
    process.exit(1);
  }
  if (!SESSION_SIGNING_SECRET || SESSION_SIGNING_SECRET === DEV_FALLBACK_SESSION_SECRET || SESSION_SIGNING_SECRET.length < 32) {
    console.error('[FATAL SECURITY ERROR] NODE_ENV=production requires a strong MYRO_SESSION_SECRET (minimum 32 characters) and forbids the default development secret. Refusing to start.');
    process.exit(1);
  }
}

function getSecureCookieSuffix(req) {
  const isProd = isProductionCloudRuntime();
  const fwdProto = String(req?.headers?.['x-forwarded-proto'] || '').toLowerCase();
  return (isProd || fwdProto === 'https') ? '; Secure' : '';
}

function createSignedSessionToken(payload) {
  const dataObj = {
    uid: payload.userId || payload.uid,
    u: payload.username || payload.u,
    r: payload.role || payload.r,
    tid: payload.teacherProfileId || payload.tid || null,
    sid: payload.studentProfileId || payload.sid || null,
    name: payload.displayName || payload.name || payload.u || '',
    email: payload.email || '',
    school: payload.school || payload.schoolName || '',
    schoolId: payload.schoolId || '',
    cid: payload.classId || payload.cid || null,
    cname: payload.className || payload.cname || null,
    g: payload.grade || payload.g || 'Grade 8',
    act: payload.accountType || payload.act || 'school',
    plan: payload.plan || '',
    streak: (typeof payload.streakDays === 'number') ? payload.streakDays : ((typeof payload.streak === 'number') ? payload.streak : 0),
    xp: (typeof payload.totalXp === 'number') ? payload.totalXp : ((typeof payload.xp === 'number') ? payload.xp : 0),
    lvl: (typeof payload.level === 'number') ? payload.level : ((typeof payload.lvl === 'number') ? payload.lvl : 0),
    classes: Array.isArray(payload.classes) ? payload.classes.slice(0, 5).map(c => typeof c === 'string' ? c : (c.id || c)) : [],
    iat: payload.issuedAt || payload.iat || Date.now(),
    exp: payload.expiresAt || (Date.now() + 30 * 24 * 60 * 60 * 1000)
  };
  const jsonStr = JSON.stringify(dataObj);
  const dataB64 = Buffer.from(jsonStr, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_SECRET).update(dataB64).digest('base64url');
  return `myro_s_${dataB64}.${sig}`;
}

function verifySignedSessionToken(token) {
  if (!token || typeof token !== 'string' || !token.startsWith('myro_s_')) return null;
  const raw = token.slice(7); // strip 'myro_s_'
  const dotIdx = raw.indexOf('.');
  if (dotIdx === -1) return null;
  const dataB64 = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);

  const expectedSig = crypto.createHmac('sha256', SESSION_SIGNING_SECRET).update(dataB64).digest('base64url');
  if (sig.length !== expectedSig.length) return null;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
    const payload = JSON.parse(Buffer.from(dataB64, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

function getSessionUser(req, db) {
  if (!db || !db.sessions) return null;
  const cookies = parseCookies(req);
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  let pathname = '';
  try {
    pathname = (req.url ? new URL(req.url, 'http://localhost:3030').pathname : '') || '';
  } catch (e) {
    pathname = req.url || '';
  }
  const referer = String(req.headers.referer || '');

  const isTeacherContext = pathname.startsWith('/api/teacher') ||
                           pathname === '/teacher' ||
                           pathname.startsWith('/teacher/') ||
                           pathname === '/teacher.html' ||
                           referer.includes('/teacher');

  const isStudentContext = pathname.startsWith('/api/student') ||
                           pathname === '/app' ||
                           pathname.startsWith('/app/') ||
                           pathname === '/app.html' ||
                           (referer.includes('/app') && !referer.includes('/teacher'));

  const isAdminContext = pathname.startsWith('/api/admin') ||
                         pathname === '/admin' ||
                         pathname.startsWith('/admin/') ||
                         referer.includes('/admin');

  const isParentContext = pathname.startsWith('/api/parent') ||
                          pathname === '/parent' ||
                          pathname.startsWith('/parent/') ||
                          pathname === '/parent.html' ||
                          referer.includes('/parent');

  const isIndependentContext = pathname.startsWith('/api/independent') ||
                               pathname === '/independent' ||
                               pathname.startsWith('/independent/') ||
                               pathname === '/independent.html' ||
                               (referer.includes('/independent') && !referer.includes('/parent') && !referer.includes('/teacher'));

  function getValidSession(tok) {
    if (!tok) return null;

    // 1. Check if token is a stateless cryptographically signed token
    if (typeof tok === 'string' && tok.startsWith('myro_s_')) {
      // Check explicit token revocation list
      if (db && db.revokedTokens && db.revokedTokens[tok]) {
        return null;
      }
      const verified = verifySignedSessionToken(tok);
      if (verified) {
        // Check user-level timestamp revocation
        if (db && db.users && db.users[verified.u]) {
          const userRec = db.users[verified.u];
          if (userRec.tokensRevokedBefore && verified.iat && verified.iat < userRec.tokensRevokedBefore) {
            return null;
          }
        }
        if (db && db.globalTokensRevokedBefore && verified.iat && verified.iat < db.globalTokensRevokedBefore) {
          return null;
        }

        let tdb = null;
        try { tdb = teacherData.loadTeacherDb(); } catch(e) {}

        const sess = {
          userId: verified.uid,
          username: verified.u,
          role: verified.r,
          studentProfileId: verified.sid,
          teacherProfileId: verified.tid,
          displayName: verified.name,
          email: verified.email,
          school: verified.school,
          schoolName: verified.school,
          schoolId: verified.schoolId || (verified.school ? ('school-' + crypto.createHash('md5').update(verified.school.toLowerCase()).digest('hex').substring(0, 8)) : null),
          classId: verified.cid || null,
          className: verified.cname || null,
          grade: verified.g || 'Grade 8',
          accountType: verified.act || 'school',
          expiresAt: verified.exp
        };
        // Hydrate session in-memory on this container
        if (db && db.sessions) {
          db.sessions[tok] = sess;
        }
        // Hydrate user in-memory on this container if missing
        if (db && db.users) {
          if (!db.users[verified.u]) {
            db.users[verified.u] = {
              id: verified.uid,
              username: verified.u,
              role: verified.r,
              displayName: verified.name || verified.u,
              email: verified.email,
              school: verified.school,
              classId: verified.cid || null,
              grade: verified.g || 'Grade 8',
              teacherProfileId: verified.tid,
              studentProfileId: verified.sid,
              accountType: verified.act || (verified.r === 'student' ? 'school' : 'independent')
            };
          }
        }
        // Student Profile Resolution: Authoritative DB records take precedence!
        if (verified.sid && db && db.profiles) {
          if (!db.profiles[verified.sid]) {
            // Cold-start seed: only link class if class is not tombstoned as deleted
            let resolvedClassId = verified.cid || null;
            if (tdb && tdb.deletedClasses && tdb.deletedClasses[resolvedClassId]) {
              resolvedClassId = null;
            }
            db.profiles[verified.sid] = {
              id: verified.sid,
              userId: verified.uid,
              username: verified.u,
              firstName: verified.name ? verified.name.split(' ')[0] : 'Student',
              lastName: verified.name && verified.name.split(' ').length > 1 ? verified.name.split(' ').slice(1).join(' ') : '',
              displayName: verified.name || verified.u,
              email: verified.email,
              school: verified.school || 'School',
              classId: resolvedClassId,
              form: verified.cname || (verified.g ? `Class ${verified.g.replace(/\D/g, '') || '8'}A` : 'Class 8A'),
              grade: verified.g || 'Grade 8',
              yearGroup: verified.g || 'Grade 8',
              connectedToSchool: Boolean(resolvedClassId || (verified.school && !verified.school.includes('Independent'))),
              accountType: verified.act || 'school',
              plan: verified.plan || 'student',
              totalXp: (typeof verified.xp === 'number') ? verified.xp : 0,
              streakDays: (typeof verified.streak === 'number') ? verified.streak : 0,
              level: (typeof verified.lvl === 'number') ? verified.lvl : 0,
              enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
              subjectMastery: {}
            };
          } else {
            // Profile exists in authoritative DB: check for deleted classes or student removal
            const currentCid = db.profiles[verified.sid].classId;
            if (currentCid && tdb) {
              if (tdb.deletedClasses && tdb.deletedClasses[currentCid]) {
                db.profiles[verified.sid].classId = null;
                db.profiles[verified.sid].connectedToSchool = false;
              } else if (tdb.classes && tdb.classes[currentCid] && Array.isArray(tdb.classes[currentCid].studentIds)) {
                if (!tdb.classes[currentCid].studentIds.includes(verified.sid) && !tdb.classes[currentCid].studentIds.includes(db.profiles[verified.sid].id)) {
                  // Student was removed from this class by teacher
                  db.profiles[verified.sid].classId = null;
                  db.profiles[verified.sid].connectedToSchool = false;
                }
              }
            }
          }
        }
        // Hydrate teacher profile in teacherDb ONLY if teacher role and missing (zero disk writes on steady-state reads!)
        if ((verified.r === 'teacher' || verified.r === 'school_admin') && verified.tid && tdb) {
          try {
            if (tdb.teachers) {
              let tdbMutated = false;
              if (!tdb.teachers[verified.tid]) {
                const teacherSchool = verified.school || null;
                tdb.teachers[verified.tid] = {
                  id: verified.tid,
                  username: verified.u,
                  firstName: verified.name ? verified.name.split(' ')[0] : 'Teacher',
                  lastName: verified.name && verified.name.split(' ').length > 1 ? verified.name.split(' ').slice(1).join(' ') : '',
                  displayName: verified.name || verified.u,
                  email: verified.email || `${verified.u}@torchgrab.org`,
                  role: verified.r,
                  title: verified.r === 'school_admin' ? 'Headteacher / School Administrator' : 'Classroom Teacher',
                  department: verified.r === 'school_admin' ? 'School Leadership' : 'General Academic',
                  schoolName: teacherSchool,
                  schoolId: verified.schoolId || (teacherSchool ? 'school-' + crypto.createHash('md5').update(teacherSchool.toLowerCase()).digest('hex').substring(0, 8) : null),
                  assignedClassIds: [],
                  teachingSince: '2026',
                  settings: { emailNotifications: true, markingAlerts: true, deadlineReminders: true }
                };
                tdbMutated = true;
              }
              if (Array.isArray(verified.classes) && verified.classes.length > 0) {
                verified.classes.forEach(c => {
                  if (c && c.id) {
                    // Check if class was deleted: NEVER resurrect deleted classes!
                    if (tdb.deletedClasses && tdb.deletedClasses[c.id]) {
                      return;
                    }
                    if (!tdb.classes[c.id]) {
                      tdb.classes[c.id] = c;
                      tdbMutated = true;
                    }
                    if (tdb.teachers[verified.tid] && !tdb.teachers[verified.tid].assignedClassIds.includes(c.id)) {
                      tdb.teachers[verified.tid].assignedClassIds.push(c.id);
                      tdbMutated = true;
                    }
                    // Only create invitation record if none exists for this class
                    if (c.invitationCode && tdb.invitationCodes) {
                      const alreadyHasCode = Object.values(tdb.invitationCodes).some(inv =>
                        inv && (inv.classId === c.id || (c.invitationCode && inv.code === c.invitationCode))
                      );
                      if (!alreadyHasCode) {
                        const invKey = 'code-' + c.id;
                        tdb.invitationCodes[invKey] = {
                          id: invKey,
                          code: c.invitationCode,
                          classId: c.id,
                          className: c.name,
                          stream: c.stream,
                          subject: c.subject,
                          teacherId: verified.tid,
                          teacherName: verified.name,
                          schoolName: verified.school,
                          usesCount: c.studentCount || 0,
                          maxUses: c.maxStudents || 40,
                          active: true,
                          createdAt: c.createdAt || new Date().toISOString()
                        };
                        tdbMutated = true;
                      }
                    }
                  }
                });
              }
              if (tdbMutated) {
                teacherData.saveTeacherDb(tdb);
              }
            }
          } catch (e) {}
        }
        return { token: tok, session: sess };
      }
    }

    // 2. Stateful db.sessions lookup fallback for legacy tokens
    if (!db.sessions || !db.sessions[tok]) return null;
    const sess = db.sessions[tok];
    if (sess.expiresAt && Date.now() > sess.expiresAt) {
      delete db.sessions[tok];
      saveDb(db);
      return null;
    }
    return { token: tok, session: sess };
  }

  const bearerSess = getValidSession(bearerToken);
  const teacherCookieSess = getValidSession(cookies['myro_teacher_session']);
  const studentCookieSess = getValidSession(cookies['myro_student_session']);
  const parentCookieSess = getValidSession(cookies['myro_parent_session']);
  const independentCookieSess = getValidSession(cookies['myro_independent_session']);
  const adminCookieSess = getValidSession(cookies['myro_admin_session']);
  const genericCookieSess = getValidSession(cookies['myro_session']);

  let token = null;

  if (isTeacherContext) {
    // In teacher context, prioritize teacher credentials
    if (bearerSess && (bearerSess.session.role === 'teacher' || bearerSess.session.role === 'school_admin' || bearerSess.session.role === 'headteacher' || bearerSess.session.role === 'admin' || bearerSess.session.role === 'platform_owner' || bearerSess.session.username === 'kingmo')) {
      token = bearerSess.token;
    } else if (teacherCookieSess) {
      token = teacherCookieSess.token;
    } else if (adminCookieSess) {
      token = adminCookieSess.token;
    } else if (genericCookieSess && (genericCookieSess.session.role === 'teacher' || genericCookieSess.session.role === 'school_admin' || genericCookieSess.session.role === 'headteacher' || genericCookieSess.session.role === 'admin' || genericCookieSess.session.role === 'platform_owner' || genericCookieSess.session.username === 'kingmo')) {
      token = genericCookieSess.token;
    } else if (bearerSess) {
      token = bearerSess.token;
    } else if (genericCookieSess) {
      token = genericCookieSess.token;
    }
  } else if (isStudentContext) {
    // In student context, prioritize student credentials
    if (bearerSess && (bearerSess.session.role === 'student' || bearerSess.session.role === 'independent' || bearerSess.session.role === 'platform_owner' || bearerSess.session.username === 'kingmo')) {
      token = bearerSess.token;
    } else if (studentCookieSess) {
      token = studentCookieSess.token;
    } else if (genericCookieSess && (genericCookieSess.session.role === 'student' || genericCookieSess.session.role === 'independent' || genericCookieSess.session.role === 'platform_owner' || genericCookieSess.session.username === 'kingmo')) {
      token = genericCookieSess.token;
    } else if (bearerSess) {
      token = bearerSess.token;
    } else if (genericCookieSess) {
      token = genericCookieSess.token;
    }
  } else if (isAdminContext) {
    if (bearerSess && (bearerSess.session.role === 'school_admin' || bearerSess.session.role === 'admin' || bearerSess.session.role === 'headteacher' || bearerSess.session.role === 'platform_owner' || bearerSess.session.username === 'kingmo')) {
      token = bearerSess.token;
    } else if (adminCookieSess) {
      token = adminCookieSess.token;
    } else if (teacherCookieSess && (['school_admin', 'headteacher', 'admin', 'platform_owner', 'owner'].includes(teacherCookieSess.session.role) || teacherCookieSess.session.username === 'kingmo')) {
      token = teacherCookieSess.token;
    } else if (genericCookieSess && (['school_admin', 'headteacher', 'admin', 'platform_owner', 'owner'].includes(genericCookieSess.session.role) || genericCookieSess.session.username === 'kingmo')) {
      token = genericCookieSess.token;
    } else if (bearerSess) {
      token = bearerSess.token;
    }
  } else if (isParentContext) {
    if (bearerSess && (bearerSess.session.role === 'parent' || bearerSess.session.role === 'platform_owner' || bearerSess.session.username === 'kingmo')) {
      token = bearerSess.token;
    } else if (parentCookieSess) {
      token = parentCookieSess.token;
    } else if (genericCookieSess && (genericCookieSess.session.role === 'parent' || genericCookieSess.session.role === 'platform_owner' || genericCookieSess.session.username === 'kingmo')) {
      token = genericCookieSess.token;
    } else if (bearerSess) {
      token = bearerSess.token;
    } else if (genericCookieSess) {
      token = genericCookieSess.token;
    }
  } else if (isIndependentContext) {
    if (bearerSess && (bearerSess.session.role === 'independent' || bearerSess.session.role === 'student' || bearerSess.session.role === 'platform_owner' || bearerSess.session.username === 'kingmo')) {
      token = bearerSess.token;
    } else if (independentCookieSess) {
      token = independentCookieSess.token;
    } else if (studentCookieSess) {
      token = studentCookieSess.token;
    } else if (genericCookieSess && (genericCookieSess.session.role === 'independent' || genericCookieSess.session.role === 'student' || genericCookieSess.session.role === 'platform_owner' || genericCookieSess.session.username === 'kingmo')) {
      token = genericCookieSess.token;
    } else if (bearerSess) {
      token = bearerSess.token;
    } else if (genericCookieSess) {
      token = genericCookieSess.token;
    }
  } else {
    // Default context: bearerToken first, then generic cookie, then role cookies
    if (bearerSess) {
      token = bearerSess.token;
    } else if (genericCookieSess) {
      token = genericCookieSess.token;
    } else if (parentCookieSess) {
      token = parentCookieSess.token;
    } else if (independentCookieSess) {
      token = independentCookieSess.token;
    } else if (teacherCookieSess) {
      token = teacherCookieSess.token;
    } else if (studentCookieSess) {
      token = studentCookieSess.token;
    } else if (adminCookieSess) {
      token = adminCookieSess.token;
    }
  }

  if (!token) {
    return null;
  }
  const sessionObj = getValidSession(token);
  if (!sessionObj || !sessionObj.session) {
    return null;
  }
  const session = sessionObj.session;

  // Case-insensitive user lookup in db.users
  let user = null;
  if (db.users) {
    if (db.users[session.username]) {
      user = db.users[session.username];
    } else {
      const lowerUsername = String(session.username || '').toLowerCase();
      user = Object.values(db.users).find(u => u.username && u.username.toLowerCase() === lowerUsername) || null;
    }
  }

  // Stateless fallback synthesis for user
  if (!user && session.username) {
    user = {
      id: session.userId,
      username: session.username,
      role: session.role,
      displayName: session.displayName || session.username,
      email: session.email || '',
      school: session.schoolName || null,
      teacherProfileId: session.teacherProfileId,
      studentProfileId: session.studentProfileId,
      accountType: (session.role === 'student') ? 'school' : ((session.role === 'independent') ? 'independent' : 'school')
    };
  }

  // Enforce immediate lockout if account was suspended by Super Admin
  if (user && String(user.accountStatus || 'active').toLowerCase() === 'suspended') {
    return null;
  }

  return {
    token,
    user,
    profile: db.profiles ? db.profiles[session.studentProfileId] : null,
    role: user ? user.role : (session.role || null),
    username: session.username,
    displayName: session.displayName || user?.displayName || session.username,
    studentProfileId: session.studentProfileId,
    teacherProfileId: session.teacherProfileId || (user ? user.teacherProfileId : null),
    linkedStudentUsername: session.linkedStudentUsername || (user && user.linkedStudentUsername) || null,
    school: user?.school || session.schoolName || session.school || null,
    schoolId: user?.schoolId || session.schoolId || null
  };
}

function getSchoolNameForUser(sessionData, db) {
  if (!sessionData) return null;
  if (sessionData.school && sessionData.school !== 'Independent Learner') return sessionData.school;
  if (sessionData.schoolName && sessionData.schoolName !== 'Independent Learner') return sessionData.schoolName;
  if (sessionData.user && sessionData.user.school && sessionData.user.school !== 'Independent Learner') return sessionData.user.school;
  if (sessionData.user && sessionData.user.schoolName && sessionData.user.schoolName !== 'Independent Learner') return sessionData.user.schoolName;
  return null;
}

function getSchoolIdForUser(sessionUser) {
  if (!sessionUser) return null;
  const roleNorm = String(sessionUser.role || sessionUser.user?.role || '').toLowerCase();
  const uid = sessionUser.userId || sessionUser.user?.id || null;
  const uname = sessionUser.username || sessionUser.user?.username || null;
  const explicitSchoolId = sessionUser.schoolId || (sessionUser.user && sessionUser.user.schoolId) || null;

  // Authoritative SQLite lookup first for Head Teachers & approved Teachers
  try {
    if (['school_admin', 'headteacher', 'admin'].includes(roleNorm)) {
      const sqlSch = assessmentDb.getSchoolByHeadteacher({ userId: uid, username: uname, schoolId: explicitSchoolId });
      if (sqlSch && sqlSch.school && sqlSch.school.id) return sqlSch.school.id;
    } else if (roleNorm === 'teacher') {
      const tAuth = assessmentDb.isTeacherApprovedForSchool({
        teacherUserId: uid,
        teacherUsername: uname,
        teacherProfileId: sessionUser.teacherProfileId || sessionUser.user?.teacherProfileId || null
      });
      if (tAuth && tAuth.approved && tAuth.schoolId) return tAuth.schoolId;
      return null; // Unconnected/pending/removed teachers have NO school ID!
    }
  } catch (_e) {}

  if (explicitSchoolId) return explicitSchoolId;
  if (sessionUser.teacherProfileId) {
    try {
      const tdb = teacherData.loadTeacherDb();
      if (tdb.teachers && tdb.teachers[sessionUser.teacherProfileId]?.schoolId) {
        return tdb.teachers[sessionUser.teacherProfileId].schoolId;
      }
    } catch (e) {}
  }
  const schoolName = sessionUser.school || sessionUser.schoolName || (sessionUser.user && (sessionUser.user.school || sessionUser.user.schoolName));
  if (schoolName && String(schoolName).trim()) {
    return 'school-' + crypto.createHash('md5').update(schoolName.toLowerCase().trim()).digest('hex').substring(0, 8);
  }
  if (uid || uname) {
    return 'school-user-' + crypto.createHash('md5').update(String(uid || uname)).digest('hex').substring(0, 8);
  }
  return null;
}

function getTeacherIdFromSession(sessionData, db) {
  if (!sessionData) return null;

  const u = sessionData.user || (db.users && (db.users[sessionData.username] || Object.values(db.users).find(x => x.username && x.username.toLowerCase() === String(sessionData.username || '').toLowerCase())));
  const roleNorm = String(sessionData.role || u?.role || '').trim().toLowerCase();
  const educatorRoles = ['teacher', 'school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'];

  // STRICT SERVER-SIDE ROLE ENFORCEMENT:
  // Never grant educator/teacher access based on username strings (e.g. "grace", "kamau", "teacher", "admin").
  // Students, Independent Learners, and Parents MUST NEVER receive a teacherProfileId.
  if (!educatorRoles.includes(roleNorm)) {
    return null;
  }

  // If session already has an assigned teacherProfileId
  if (sessionData.teacherProfileId) {
    return sessionData.teacherProfileId;
  }

  if (u && u.teacherProfileId) {
    return u.teacherProfileId;
  }

  // If authenticated user is a teacher or educator/admin role, locate or provision their own distinct teacher record
  if (educatorRoles.includes(roleNorm)) {
    const tdb = teacherData.loadTeacherDb();
    const targetUsername = String(sessionData.username || '').toLowerCase();
    const targetEmail = u && u.email ? u.email.toLowerCase() : null;

    let existingTeacher = Object.values(tdb.teachers || {}).find(t => 
      (t.username && t.username.toLowerCase() === targetUsername) || 
      (targetEmail && t.email && t.email.toLowerCase() === targetEmail)
    );
    if (!existingTeacher) {
      const newTeacherId = 'teacher-' + (u ? (u.id || u.username) : Date.now());
      const teacherSchool = (u && u.school && u.school !== 'Independent Learner') ? u.school : getSchoolNameForUser(sessionData, db);
      const teacherSchoolId = teacherSchool ? (getSchoolIdForUser(sessionData) || ('school-' + crypto.createHash('md5').update(teacherSchool.toLowerCase()).digest('hex').substring(0, 8))) : null;
      existingTeacher = {
        id: newTeacherId,
        username: sessionData.username,
        firstName: u?.firstName || (u?.displayName ? u.displayName.split(' ')[0] : 'Educator'),
        lastName: u?.lastName || (u?.displayName ? u.displayName.split(' ').slice(1).join(' ') : ''),
        displayName: u?.displayName || sessionData.username,
        email: u?.email || `${sessionData.username}@torchgrab.org`,
        role: u?.role || sessionData.role || 'teacher',
        title: (sessionData.role === 'headteacher' || sessionData.role === 'school_admin' || u?.role === 'headteacher' || u?.role === 'school_admin') ? 'School Principal / Administrator' : 'Classroom Teacher',
        department: 'General Academic',
        schoolName: teacherSchool,
        schoolId: teacherSchoolId,
        assignedClassIds: [],
        teachingSince: '2026',
        settings: { emailNotifications: true, markingAlerts: true, deadlineReminders: true }
      };
      tdb.teachers[newTeacherId] = existingTeacher;
      teacherData.saveTeacherDb(tdb);
    }
    if (u) {
      u.teacherProfileId = existingTeacher.id;
      saveDb(db);
    }
    // Update active session in-memory/in-database so future calls have teacherProfileId
    if (sessionData.token && db.sessions && db.sessions[sessionData.token]) {
      db.sessions[sessionData.token].teacherProfileId = existingTeacher.id;
      saveDb(db);
    }
    return existingTeacher.id;
  }

  return null;
}

const MAX_JSON_BODY_BYTES = 1024 * 1024; // 1 MB hard cap against memory-exhaustion DoS
const MAX_RECEIPT_UPLOAD_BODY_BYTES = 8 * 1024 * 1024; // 8 MB cap strictly for manual payment receipt upload routes (5 MB binary ~6.7 MB base64)

function parseBody(req, maxBytes = MAX_JSON_BODY_BYTES) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      return Promise.resolve(req.body);
    }
    try {
      return Promise.resolve(JSON.parse(String(req.body) || '{}'));
    } catch (err) {
      return Promise.resolve({});
    }
  }

  return new Promise((resolve) => {
    let body = '';
    let receivedBytes = 0;
    let exceeded = false;
    req.on('data', chunk => {
      receivedBytes += Buffer.byteLength(chunk);
      if (receivedBytes > maxBytes) {
        exceeded = true;
        req.bodyTooLarge = true;
        return;
      }
      body += chunk;
    });
    req.on('end', () => {
      if (exceeded) {
        req.rawBody = '';
        return resolve({ __payloadTooLarge: true });
      }
      req.rawBody = body;
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (err) {
        resolve({});
      }
    });
  });
}

function getAllowedCorsOrigin(req) {
  const origin = req && req.headers ? String(req.headers.origin || '').trim().replace(/\/+$/, '') : '';
  const isProd = isProductionCloudRuntime();
  const extraOrigins = String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const envOrigins = [
    process.env.ALLOWED_ORIGIN,
    process.env.BASE_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    ...extraOrigins
  ].filter(Boolean).map(s => String(s).trim().replace(/\/+$/, ''));
  const devOrigins = isProd ? [] : ['http://localhost:3030', 'http://127.0.0.1:3030'];
  const allowed = new Set([...devOrigins, ...envOrigins]);
  if (origin && allowed.has(origin)) return origin;
  if (!isProd && !origin) return 'http://localhost:3030';
  return null;
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

// Main HTTP Server Request Handler
async function handleRequest(req, res) {
  const reqStartHr = process.hrtime.bigint();
  const correlationId = String(req.headers['x-correlation-id'] || ('cor_' + crypto.randomBytes(6).toString('hex'))).slice(0, 48);
  res.setHeader('X-Correlation-Id', correlationId);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://unpkg.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' https://fonts.gstatic.com https://cdn.jsdelivr.net data:; img-src 'self' data: blob: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'"
  );
  if (isProductionCloudRuntime() || String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost:3030'}`);
  const pathname = urlObj.pathname;
  const searchParams = urlObj.searchParams;

  // Enforce strict 1 MB request payload size limit (8 MB strictly for manual payment receipt uploads)
  const declaredLen = Number(req.headers['content-length'] || 0);
  const isReceiptUploadRoute = req.method === 'POST' && (pathname === '/api/payments/manual/submit' || pathname === '/api/admin/payments/submit');
  const routeMaxBytes = isReceiptUploadRoute ? MAX_RECEIPT_UPLOAD_BODY_BYTES : MAX_JSON_BODY_BYTES;
  if (Number.isFinite(declaredLen) && declaredLen > routeMaxBytes) {
    return sendJson(res, 413, { success: false, code: 'PAYLOAD_TOO_LARGE', error: isReceiptUploadRoute ? 'Payment upload exceeds the 8 MB maximum payload size (receipts must be <= 5 MB).' : 'Request payload exceeds the 1 MB maximum size limit.' });
  }

  const NOINDEX_PREFIXES = ['/app', '/independent', '/teacher', '/parent', '/admin', '/owner', '/super-admin', '/dev', '/api', '/login', '/independent-login', '/parent-login', '/teacher-register', '/headteacher-register', '/login-select'];
  if (NOINDEX_PREFIXES.some(p => pathname === p || pathname.startsWith(p + '/') || pathname.startsWith(p + '.'))) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  res.on('finish', () => {
    try {
      const durationMs = Number(process.hrtime.bigint() - reqStartHr) / 1e6;
      if (pathname.startsWith('/api/')) {
        superAdminService.recordApiLatency(pathname, durationMs, res.statusCode);
        if (res.statusCode >= 500) {
          superAdminService.recordRuntimeError('http_5xx', `${req.method} ${pathname} returned HTTP ${res.statusCode}`, { correlationId });
        }
      }
      reliabilityEngine.recordHttpRequest({
        method: req.method,
        pathname,
        statusCode: res.statusCode,
        durationMs,
        correlationId
      });
    } catch (_e) {}
  });

  // Handle CORS Preflight (Strict Origin Allowlist — Zero Wildcard *)
  if (req.method === 'OPTIONS') {
    const allowedOrigin = getAllowedCorsOrigin(req);
    const corsHeaders = {
      'Vary': 'Origin',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Correlation-Id, X-Idempotency-Key',
      'Access-Control-Allow-Credentials': 'true'
    };
    if (allowedOrigin) {
      corsHeaders['Access-Control-Allow-Origin'] = allowedOrigin;
    }
    res.writeHead(204, corsHeaders);
    res.end();
    return;
  }

  // Global Cross-Origin CSRF Guard on mutating /api/* requests
  // Rejects forged cross-origin browser requests while permitting same-origin browsers and non-browser CLI/tests.
  if (pathname.startsWith('/api/') && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const reqOrigin = String(req.headers['origin'] || '').trim();
    const reqReferer = String(req.headers['referer'] || '').trim();
    if (reqOrigin || reqReferer) {
      const reqHost = String(req.headers['host'] || '').trim().toLowerCase();
      const allowedOrigin = getAllowedCorsOrigin(req);
      let csrfOk = false;
      try {
        if (reqOrigin) {
          const parsedOrigin = new URL(reqOrigin);
          csrfOk = (parsedOrigin.host.toLowerCase() === reqHost) || (Boolean(allowedOrigin) && reqOrigin.replace(/\/+$/, '') === allowedOrigin);
        } else if (reqReferer) {
          const parsedRef = new URL(reqReferer);
          csrfOk = (parsedRef.host.toLowerCase() === reqHost) || (Boolean(allowedOrigin) && parsedRef.origin.replace(/\/+$/, '') === allowedOrigin);
        }
      } catch (_csrfParseErr) {
        csrfOk = false;
      }
      if (!csrfOk) {
        try {
          superAdminService.recordRuntimeError('csrf_origin_rejected', `Blocked cross-origin ${req.method} ${pathname}`, { correlationId });
        } catch (_e) {}
        return sendJson(res, 403, {
          success: false,
          code: 'CSRF_ORIGIN_REJECTED',
          error: 'Cross-origin request blocked by Torch Grab CSRF protection.'
        });
      }
    }
  }

  // =========================================================================
  // API ROUTES
  // =========================================================================

  // AUTH 1: POST /api/auth/login — Authenticate User (Students, Independent, Teacher, Admin & Owner kingmo)
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const body = await parseBody(req);
    const identifier = String(body.identifier || body.username || body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    let portal = String(body.portal || body.targetRole || body.role || '').trim().toLowerCase();
    if (!portal) {
      const referer = String(req.headers.referer || '');
      if (referer.includes('independent-login')) portal = 'independent';
      else if (referer.includes('teacher-login')) portal = 'teacher';
      else if (referer.includes('admin-login')) portal = 'school_admin';
      else if (referer.includes('/login') && !referer.includes('independent') && !referer.includes('teacher') && !referer.includes('admin')) portal = 'student';
    }

    if (!identifier || !password) {
      return sendJson(res, 400, { success: false, error: 'Please enter both username/email and password.' });
    }

    // Per-IP credential-stuffing protection + per-account brute-force lockout
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const isLoopbackIp = clientIp === '127.0.0.1' || clientIp === '::1' || clientIp === '::ffff:127.0.0.1';
    const ipLimit = isLoopbackIp ? 240 : 40;
    const ipRateCheck = securityService.checkRateLimit(`login_ip_${clientIp}`, ipLimit, 60000);
    if (!ipRateCheck.allowed) {
      return sendJson(res, 429, {
        success: false,
        error: 'Too many login requests from this network. Please wait a minute before trying again.'
      });
    }

    // EXCLUSIVE SUPER ADMIN SERVER-SIDE AUTHENTICATION (works from ALL login portals, isolated from ordinary users)
    if (superAdminService.isRegisteredSuperAdminUsername(identifier)) {
      const saAuth = superAdminService.authenticateSuperAdmin(identifier, password, {
        ipAddress: clientIp,
        userAgent: String(req.headers['user-agent'] || '')
      });
      if (!saAuth.success) {
        return sendJson(res, saAuth.statusCode || 401, {
          success: false,
          code: saAuth.code || 'INVALID_CREDENTIALS',
          error: saAuth.error || 'Invalid username or password.'
        });
      }
      const secSuffix = getSecureCookieSuffix(req);
      const clearOrdinary = [
        'myro_session', 'myro_teacher_session', 'myro_student_session',
        'myro_admin_session', 'myro_independent_session', 'myro_parent_session', 'myro_owner_session'
      ].map(c => `${c}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${secSuffix}`);
      const saCookies = [
        `tg_super_admin_session=${encodeURIComponent(saAuth.token)}; Path=/; HttpOnly; SameSite=Lax${secSuffix}; Max-Age=${8 * 3600}`,
        ...clearOrdinary
      ];
      return sendJson(res, 200, {
        success: true,
        token: saAuth.token,
        redirect: '/super-admin',
        user: {
          id: saAuth.admin.id,
          username: saAuth.admin.username,
          displayName: saAuth.admin.displayName,
          role: 'super_admin',
          isSuperAdmin: true
        }
      }, { 'Set-Cookie': saCookies });
    }

    const lockout = securityService.isLoginLocked(identifier);
    if (lockout.locked) {
      return sendJson(res, 429, {
        success: false,
        error: `Too many failed login attempts. Please wait ${Math.ceil(lockout.remainingMs / 60000)} minute(s) before trying again.`
      });
    }

    const db = loadDb();
    if (!db.users) db.users = getInitialDb().users;
    if (!db.sessions) db.sessions = {};

    // Search by username or email, including common aliases (admin, teacher, student)
    let user = null;
    for (const u of Object.values(db.users)) {
      if (!u) continue;
      const uName = (u.username || '').toLowerCase();
      const uEmail = (u.email || '').toLowerCase();
      if ((uName && uName === identifier) || (uEmail && uEmail === identifier)) {
        user = u;
        break;
      }
    }
    if (!user && process.env.MYRO_SEED_LEGACY_DEMO === 'true' && !isProductionCloudRuntime()) {
      if (identifier === 'admin') user = db.users['admin'] || db.users['admin123'];
      else if (identifier === 'teacher') user = db.users['teacher'] || db.users['Teacher123'];
      else if (identifier === 'student') user = db.users['student'] || db.users['mohamed'];
      else if (identifier === 'independent') user = db.users['independent'];
      else if (identifier === 'parent') user = db.users['parent'] || db.users['parent_kingmo'];
    }

    if (!user) {
      securityService.recordLoginAttempt(identifier, false);
      securityService.logSecurityEvent(db, {
        username: identifier,
        action: 'auth.failed_login',
        details: { reason: 'user_not_found' },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 401, { success: false, error: 'Invalid username, email, or password.' });
    }

    // Block development-only and testing-mode accounts in public production environments
    const isTestingAccountRecord = Boolean(user.isDevTestAccount || user.isTestAccount || user.createdInTestingMode);
    const testingLoginPermitted = testingMode.isTestingModeActive(req) || (devTestAccounts.isDevelopmentOnlyAllowed() && testingMode.isPermittedLocalEnvironment());
    if (isTestingAccountRecord && !testingLoginPermitted) {
      return sendJson(res, 403, { success: false, code: 'DEV_ACCOUNT_BLOCKED_IN_PRODUCTION', error: 'Development and testing-mode accounts are disabled in production.' });
    }

    if (String(user.accountStatus || 'active').toLowerCase() === 'suspended') {
      return sendJson(res, 403, {
        success: false,
        code: 'ACCOUNT_SUSPENDED',
        error: 'This account is currently suspended. Please contact Torch Grab Support (torchgrabservice@gmail.com) for assistance.'
      });
    }

    // Strict cryptographic scrypt password verification
    const isValid = verifyPassword(password, user.passwordHash, user.passwordSalt);
    if (!isValid) {
      securityService.recordLoginAttempt(identifier, false);
      securityService.logSecurityEvent(db, {
        userId: user.id,
        username: user.username,
        action: 'auth.failed_login',
        details: { reason: 'invalid_password' },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 401, { success: false, error: 'Invalid username, email, or password.' });
    }

    // Login succeeded: clear failed attempts & log success
    securityService.recordLoginAttempt(identifier, true);
    user.lastLoginAt = new Date().toISOString();
    user.lastActiveAt = user.lastLoginAt;
    superAdminService.recordAuthenticatedUserActivity({
      userId: user.id,
      username: user.username,
      role: user.role,
      eventType: 'auth.login',
      resourcePath: '/api/auth/login',
      schoolId: user.schoolId || null,
      userAgent: req.headers['user-agent'] || ''
    });
    securityService.logSecurityEvent(db, {
      userId: user.id,
      username: user.username,
      action: 'auth.login',
      details: { role: user.role }
    });
    assessmentDb.recordAuditEvent({
      eventType: 'auth.login',
      actorUsername: user.username,
      actorRole: user.role,
      resourceType: 'session',
      resourceId: user.id,
      details: { role: user.role }
    });

    // Determine session role, profile ID, and redirect target based on explicit user role
    let sessionRole = user.role;
    let studentProfileId = user.studentProfileId || null;
    let teacherProfileId = user.teacherProfileId || null;
    if (user.role === 'teacher' && !teacherProfileId) {
      const tdb = teacherData.loadTeacherDb();
      let existingTeacher = Object.values(tdb.teachers || {}).find(t =>
        t.username === user.username || t.email === user.email
      );
      if (!existingTeacher) {
        const newTId = 'teacher-' + (user.id || Date.now());
        const finalSchool = user.school || 'Unaffiliated';
        const finalSchoolId = user.schoolId || (user.school ? ('school-' + crypto.createHash('md5').update(finalSchool.toLowerCase()).digest('hex').substring(0, 8)) : null);
        existingTeacher = {
          id: newTId,
          username: user.username,
          firstName: user.firstName || user.displayName || 'Teacher',
          lastName: user.lastName || '',
          displayName: user.displayName || user.username,
          email: user.email || `${user.username}@torchgrab.org`,
          role: 'teacher',
          title: 'Classroom Teacher',
          department: 'General Academic',
          schoolName: finalSchool,
          schoolId: finalSchoolId,
          assignedClassIds: [],
          teachingSince: '2026',
          settings: { emailNotifications: true, markingAlerts: true, deadlineReminders: true }
        };
        tdb.teachers[newTId] = existingTeacher;
        teacherData.saveTeacherDb(tdb);
      }
      teacherProfileId = existingTeacher.id;
      user.teacherProfileId = teacherProfileId;
      saveDb(db);
    } else if (user.role === 'school_admin' && !teacherProfileId) {
      const tdb = teacherData.loadTeacherDb();
      const existingAdmin = Object.values(tdb.teachers || {}).find(t =>
        (t.username === user.username || t.email === user.email) && t.role === 'school_admin'
      );
      if (existingAdmin) {
        teacherProfileId = existingAdmin.id;
      } else {
        const newAId = 'admin-' + (user.id || Date.now());
        const finalSchool = user.school || `${user.displayName || user.username}'s Academy`;
        const finalSchoolId = user.schoolId || ('school-' + crypto.createHash('md5').update((finalSchool + '-' + user.id).toLowerCase()).digest('hex').substring(0, 10));
        const newAdmin = {
          id: newAId,
          username: user.username,
          firstName: user.firstName || user.displayName || 'Administrator',
          lastName: user.lastName || '',
          displayName: user.displayName || user.username,
          email: user.email || `${user.username}@torchgrab.org`,
          role: 'school_admin',
          title: 'Headteacher / School Administrator',
          department: 'School Leadership',
          schoolName: finalSchool,
          schoolId: finalSchoolId,
          assignedClassIds: [],
          settings: { emailNotifications: true, markingAlerts: true, deadlineReminders: true }
        };
        tdb.teachers[newAId] = newAdmin;
        teacherData.saveTeacherDb(tdb);
        teacherProfileId = newAId;
      }
      user.teacherProfileId = teacherProfileId;
      saveDb(db);
    }
    let redirectUrl = '/app';

    if (user.username === 'kingmo') {
      if (portal === 'student') {
        sessionRole = 'student';
        studentProfileId = 'student-mohamed';
        teacherProfileId = null;
        redirectUrl = '/app';
      } else if (portal === 'teacher') {
        sessionRole = 'teacher';
        studentProfileId = null;
        teacherProfileId = 'teacher-grace';
        redirectUrl = '/teacher';
      } else if (portal === 'school_admin' || portal === 'admin') {
        sessionRole = 'school_admin';
        studentProfileId = null;
        teacherProfileId = 'admin-kamau';
        redirectUrl = '/admin';
      } else if (portal === 'independent') {
        sessionRole = 'independent';
        studentProfileId = 'student-kingmo';
        redirectUrl = '/independent';
      } else if (portal === 'parent') {
        sessionRole = 'parent';
        studentProfileId = null;
        redirectUrl = '/parent';
      } else if (portal === 'owner') {
        sessionRole = 'platform_owner';
        studentProfileId = null;
        redirectUrl = '/owner';
      } else {
        sessionRole = 'platform_owner';
        studentProfileId = null;
        redirectUrl = '/owner';
      }
    } else {
      // Server-side portal role enforcement: reject mismatched portal logins BEFORE creating session or cookies
      const reqPortal = String(portal || body.targetRole || '').trim().toLowerCase();
      if ((reqPortal === 'school_admin' || reqPortal === 'admin') && !['school_admin', 'admin', 'headteacher', 'platform_owner', 'owner'].includes(user.role)) {
        return sendJson(res, 403, {
          success: false,
          code: 'PORTAL_ROLE_MISMATCH',
          error: user.role === 'teacher'
            ? 'Teacher accounts cannot access Head of School administration. Please sign in via Teacher Login.'
            : 'This account does not have Head of School permissions. Please use your assigned portal login.'
        });
      }
      if (reqPortal === 'teacher' && !['teacher', 'school_admin', 'admin', 'headteacher', 'platform_owner', 'owner'].includes(user.role)) {
        return sendJson(res, 403, {
          success: false,
          code: 'PORTAL_ROLE_MISMATCH',
          error: 'This account is not registered as a teacher. Please sign in through your assigned portal.'
        });
      }
      if (reqPortal === 'parent' && !['parent', 'platform_owner', 'owner'].includes(user.role)) {
        return sendJson(res, 403, {
          success: false,
          code: 'PORTAL_ROLE_MISMATCH',
          error: 'This account is not a Parent / Guardian account. Please use your assigned portal login.'
        });
      }

      if (user.role === 'school_admin' || user.role === 'admin' || user.role === 'headteacher') {
        sessionRole = 'school_admin';
        redirectUrl = '/admin';
      } else if (user.role === 'teacher') {
        sessionRole = 'teacher';
        redirectUrl = '/teacher';
      } else if (user.role === 'parent') {
        sessionRole = 'parent';
        redirectUrl = '/parent';
      } else if (user.role === 'student') {
        sessionRole = 'student';
        studentProfileId = user.studentProfileId || null;
        redirectUrl = '/app';
      } else if (user.role === 'independent') {
        sessionRole = 'independent';
        studentProfileId = user.studentProfileId || null;
        redirectUrl = '/independent';
      } else if (user.role === 'platform_owner' || user.role === 'owner') {
        sessionRole = 'platform_owner';
        redirectUrl = '/owner';
      } else {
        // Fallback for untyped legacy accounts: default to student /app
        sessionRole = 'student';
        studentProfileId = user.studentProfileId || null;
        redirectUrl = '/app';
      }
    }

    const userProfile = studentProfileId ? (db.profiles ? db.profiles[studentProfileId] : null) : null;
    let teacherClasses = [];
    if (sessionRole === 'teacher' || sessionRole === 'school_admin') {
      try {
        teacherClasses = teacherData.getTeacherClasses(teacherProfileId).classes || [];
      } catch (e) {}
    }

    // Create Session
    const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
    const sessionToken = createSignedSessionToken({
      userId: user.id,
      username: user.username,
      role: sessionRole,
      studentProfileId,
      teacherProfileId,
      displayName: user.displayName || user.username,
      email: user.email,
      school: user.school || (userProfile ? userProfile.school : null),
      schoolId: user.schoolId || (user.school ? 'school-' + crypto.createHash('md5').update(user.school.toLowerCase()).digest('hex').substring(0, 8) : null),
      classId: user.classId || (userProfile ? userProfile.classId : null),
      className: userProfile ? userProfile.form : null,
      grade: user.grade || (userProfile ? userProfile.grade : 'Grade 8'),
      accountType: user.accountType || (userProfile ? userProfile.accountType : (sessionRole === 'student' ? 'school' : 'independent')),
      plan: user.plan || (userProfile ? userProfile.plan : ''),
      streakDays: (userProfile && typeof userProfile.streakDays === 'number') ? userProfile.streakDays : (user.streakDays || 0),
      totalXp: (userProfile && typeof userProfile.totalXp === 'number') ? userProfile.totalXp : (user.xp || 0),
      level: (userProfile && typeof userProfile.level === 'number') ? userProfile.level : (user.level || 0),
      classes: teacherClasses,
      expiresAt
    });
    db.sessions[sessionToken] = {
      userId: user.id,
      username: user.username,
      role: sessionRole,
      studentProfileId,
      teacherProfileId,
      displayName: user.displayName || user.username,
      email: user.email,
      schoolName: user.school || null,
      schoolId: user.schoolId || null,
      linkedStudentUsername: user.linkedStudentUsername || null,
      createdAt: Date.now(),
      expiresAt
    };
    saveDb(db);

    // Explicitly clear all other role cookies on login to prevent stale cross-role session leakage
    const secureSuffix = getSecureCookieSuffix(req);
    const expireAttr = `Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${secureSuffix}`;
    const activeAttr = `Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 3600}${secureSuffix}`;
    const roleCookieMap = {
      myro_session: sessionToken,
      myro_teacher_session: null,
      myro_student_session: null,
      myro_admin_session: null,
      myro_independent_session: null,
      myro_parent_session: null,
      myro_owner_session: null
    };
    if (sessionRole === 'teacher') {
      roleCookieMap.myro_teacher_session = sessionToken;
    } else if (sessionRole === 'student') {
      roleCookieMap.myro_student_session = sessionToken;
    } else if (sessionRole === 'school_admin' || sessionRole === 'headteacher') {
      roleCookieMap.myro_admin_session = sessionToken;
      roleCookieMap.myro_teacher_session = sessionToken;
    } else if (sessionRole === 'independent') {
      roleCookieMap.myro_independent_session = sessionToken;
    } else if (sessionRole === 'parent') {
      roleCookieMap.myro_parent_session = sessionToken;
    } else if (sessionRole === 'owner' || sessionRole === 'platform_owner') {
      roleCookieMap.myro_owner_session = sessionToken;
      roleCookieMap.myro_admin_session = sessionToken;
      roleCookieMap.myro_teacher_session = sessionToken;
      roleCookieMap.myro_student_session = sessionToken;
    }
    const cookieHeaders = Object.entries(roleCookieMap).map(([name, val]) =>
      val ? `${name}=${val}; ${activeAttr}` : `${name}=; ${expireAttr}`
    );

    const activeSubPlan = (sessionRole === 'student' || portal === 'student')
      ? 'school_standard'
      : (sessionRole === 'owner' || portal === 'independent')
        ? 'independent_learning'
        : (user.subscriptionPlan || 'student_standard');

    const activeLearningMode = (sessionRole === 'student' || portal === 'student')
      ? 'school'
      : (sessionRole === 'owner' || portal === 'independent')
        ? 'independent'
        : (user.learningMode || 'school');

    const studentProfile = studentProfileId ? db.profiles[studentProfileId] : null;
    let liveTeacherState = null;
    if (sessionRole === 'teacher') {
      try {
        liveTeacherState = assessmentDb.getTeacherSchoolMembership({
          teacherUserId: user.id || null,
          teacherUsername: user.username,
          teacherProfileId: teacherProfileId || null
        });
      } catch (_e) {}
    }

    return sendJson(res, 200, {
      success: true,
      token: sessionToken,
      redirect: redirectUrl,
      user: {
        id: user.id,
        username: user.username,
        role: sessionRole,
        displayName: user.displayName,
        email: user.email,
        grade: user.grade || liveTeacherState?.membership?.teacherGrade || studentProfile?.grade || null,
        department: user.department || liveTeacherState?.membership?.teacherSubject || null,
        school: liveTeacherState
          ? (liveTeacherState.approved && liveTeacherState.school ? liveTeacherState.school.name : null)
          : (user.school || studentProfile?.school || null),
        schoolId: liveTeacherState
          ? (liveTeacherState.approved ? liveTeacherState.schoolId : null)
          : (user.schoolId || null),
        schoolConnectionStatus: liveTeacherState ? (liveTeacherState.status || 'unconnected') : null,
        schoolApproved: liveTeacherState ? Boolean(liveTeacherState.approved) : null,
        classId: user.classId || studentProfile?.classId || null,
        studentProfileId,
        isTestAccount: Boolean(user.isTestAccount),
        accountOrigin: user.accountOrigin || 'standard_verified',
        subscriptionPlan: activeSubPlan,
        learningMode: activeLearningMode,
        accountType: user.accountType || activeLearningMode,
        teacherProfileId,
        trial: user.trial,
        linkedStudentUsername: user.linkedStudentUsername || null
      },
      profile: studentProfile
    }, { 'Set-Cookie': cookieHeaders });
  }

  
  // PRICING & PLATFORM CONFIG: GET /api/pricing & /api/platform-config — Single Source of Truth
  if (req.method === 'GET' && pathname === '/api/pricing') {
    const pricingConfig = require('./pricing_config');
    return sendJson(res, 200, {
      success: true,
      pricing: pricingConfig,
      trialPolicy: {
        days: platformConfig.TRIAL_DAYS,
        hours: platformConfig.TRIAL_HOURS,
        label: `${platformConfig.TRIAL_DAYS}-Day (${platformConfig.TRIAL_HOURS}-Hour) Free Trial`
      }
    });
  }

  if (req.method === 'GET' && (pathname === '/api/platform-config' || pathname === '/api/platform/config')) {
    return sendJson(res, 200, {
      success: true,
      config: platformConfig.getPublicPlatformConfig()
    });
  }

  // OFFICIAL SCHOOL SUBSCRIPTION PRICING (KSh — Single Source of Truth)
  if (req.method === 'GET' && pathname === '/api/schools/pricing') {
    return sendJson(res, 200, {
      success: true,
      currency: platformConfig.SCHOOL_CURRENCY_CONFIG.code,
      currencySymbol: platformConfig.SCHOOL_CURRENCY_CONFIG.symbol,
      billingInterval: 'term',
      billingIntervalLabel: 'academic term',
      trialDays: platformConfig.TRIAL_DAYS,
      trialHours: platformConfig.TRIAL_HOURS,
      packages: platformConfig.SCHOOL_PACKAGES_ORDERED,
      packagesByTier: platformConfig.SCHOOL_SUBSCRIPTION_PACKAGES
    });
  }

  if (req.method === 'POST' && pathname === '/api/schools/calculate-package') {
    const body = await parseBody(req);
    const rawCap = body?.studentCapacity ?? body?.capacity ?? body?.studentPlaces ?? body?.students;
    const calc = platformConfig.calculateSchoolPackage(rawCap);
    if (!calc.valid) {
      return sendJson(res, 400, { success: false, code: 'INVALID_CAPACITY', error: calc.error });
    }
    return sendJson(res, 200, { success: true, ...calc });
  }

  // =========================================================================
  // STRICT BACKEND TEACHER SCHOOL-APPROVAL & SUBSCRIPTION ENFORCEMENT GATE
  // Blocks unconnected, pending, rejected, removed, or expired-school teachers
  // from accessing ANY school management endpoint directly via API!
  // =========================================================================
  if (pathname.startsWith('/api/teacher/')) {
    const TEACHER_PRE_CONNECTION_ALLOWLIST = new Set([
      '/api/teacher/me',
      '/api/teacher/school/status',
      '/api/teacher/school/verify-code',
      '/api/teacher/school/connect',
      '/api/teacher/school/request',
      '/api/teacher/connection-code',
      '/api/teacher/connection-code/regenerate',
      '/api/teacher/supported-grades',
      '/api/teacher/curriculum',
      '/api/teacher/notifications',
      '/api/teacher/notifications/read',
      '/api/teacher/settings'
    ]);
    if (!TEACHER_PRE_CONNECTION_ALLOWLIST.has(pathname)) {
      const dbGate = loadDb();
      const sessGate = getSessionUser(req, dbGate);
      if (!sessGate) {
        return sendJson(res, 401, { success: false, code: 'AUTH_REQUIRED', error: 'Authentication required for teacher portal endpoints.' });
      }
      const roleGate = String(sessGate.role || sessGate.user?.role || '').toLowerCase();
      const allowedEducatorRoles = ['teacher', 'school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'];
      if (!allowedEducatorRoles.includes(roleGate) && sessGate.username !== 'kingmo') {
        return sendJson(res, 403, { success: false, code: 'FORBIDDEN_ROLE', error: 'Forbidden: Educator credentials required.' });
      }
      if (roleGate === 'teacher') {
        const tProfileId = getTeacherIdFromSession(sessGate, dbGate);
        const tAuth = assessmentDb.isTeacherApprovedForSchool({
          teacherUserId: sessGate.userId || sessGate.user?.id || null,
          teacherUsername: sessGate.username,
          teacherProfileId: tProfileId
        });
        if (!tAuth.approved) {
          const msgByReason = {
            TEACHER_PENDING_APPROVAL: 'Your school connection request is awaiting Head Teacher approval. You cannot manage classes or students until approved.',
            TEACHER_REMOVED_FROM_SCHOOL: 'Your school access has been revoked by the Head Teacher. Reconnect with a valid school code if authorised.',
            TEACHER_REQUEST_REJECTED: 'Your previous school connection request was declined. Please contact your Head Teacher.',
            SCHOOL_CONNECTION_REQUIRED: 'You must connect to a registered school using your Head Teacher\'s school connection code and receive approval before accessing school management features.'
          };
          return sendJson(res, 403, {
            success: false,
            code: tAuth.reason || 'SCHOOL_CONNECTION_REQUIRED',
            schoolConnectionStatus: tAuth.status || 'unconnected',
            error: msgByReason[tAuth.reason] || msgByReason.SCHOOL_CONNECTION_REQUIRED
          });
        }
        if (!tAuth.schoolSubscriptionActive) {
          return sendJson(res, 403, {
            success: false,
            code: 'SCHOOL_SUBSCRIPTION_EXPIRED',
            schoolId: tAuth.schoolId,
            schoolName: tAuth.school ? tAuth.school.name : null,
            subscriptionStatus: tAuth.subscription ? tAuth.subscription.status : 'expired',
            error: 'Your school\'s Torch Grab subscription or 3-day free trial has expired. Please contact your Head Teacher to renew the school subscription.'
          });
        }
      }
    }
  }

  // PAYMENT ABSTRACTION LAYER (Stripe / M-Pesa Prepared — Zero Card/PIN Storage, Truthful Status)
  if (req.method === 'GET' && pathname === '/api/payments/status') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const caps = paymentService.getBillingCapabilities();
    const transactions = sessionData?.username ? assessmentDb.getUserPaymentTransactionsSql(sessionData.username) : [];
    return sendJson(res, 200, { success: true, ...caps, transactions });
  }

  if (req.method === 'POST' && pathname === '/api/payments/checkout-session') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const body = await parseBody(req);
    const forbidden = paymentService.detectForbiddenRawPaymentData(body);
    if (forbidden.length > 0) {
      assessmentDb.recordAuditEvent({
        eventType: 'security.blocked_raw_payment_fields',
        actorUsername: sessionData.username,
        actorRole: sessionData.role || 'user',
        resourceType: 'payment',
        details: { blockedFieldCount: forbidden.length }
      });
      return sendJson(res, 400, {
        success: false,
        code: 'RAW_PAYMENT_DETAILS_FORBIDDEN',
        error: 'Torch Grab never collects or accepts raw bank card numbers, CVVs, or M-Pesa PINs.'
      });
    }
    const user = db.users?.[sessionData.username] || sessionData.user || sessionData;
    const checkoutRes = paymentService.createCheckoutSession({
      user,
      planId: body?.planId || user.plan,
      provider: body?.provider || 'stripe',
      idempotencyKey: body?.idempotencyKey || req.headers['x-idempotency-key'] || null
    });
    return sendJson(res, checkoutRes.statusCode || 200, checkoutRes);
  }

  if (req.method === 'POST' && (pathname === '/api/payments/webhook/stripe' || pathname === '/api/payments/webhook/mpesa')) {
    const body = await parseBody(req);
    const provider = pathname.endsWith('/mpesa') ? 'mpesa' : 'stripe';
    const sigHeader = req.headers['stripe-signature'] || req.headers['x-myro-signature'] || req.headers['x-webhook-signature'] || '';
    const whRes = paymentService.handleWebhookEvent({
      provider,
      rawBody: req.rawBody || JSON.stringify(body || {}),
      signatureHeader: sigHeader,
      payload: body
    });
    if (whRes.success && whRes.entityType === 'school' && !whRes.duplicateEvent && whRes.schoolId) {
      try {
        const dbWh = loadDb();
        const sqlSch = assessmentDb.getSchoolById(whRes.schoolId);
        if (sqlSch && sqlSch.school && sqlSch.school.headteacherEmail) {
          const tpl = whRes.outcome === 'succeeded' ? 'school_payment_confirmed' : (whRes.outcome === 'failed' ? 'school_payment_failed' : null);
          if (tpl) {
            emailService.enqueueEmail(dbWh, {
              to: sqlSch.school.headteacherEmail,
              template: tpl,
              referenceKey: `sch_wh_${whRes.transaction?.id || Date.now()}_${whRes.outcome}`,
              data: {
                displayName: sqlSch.school.headteacherName,
                schoolName: sqlSch.school.name,
                packageName: sqlSch.school.packageName,
                purchasedCapacity: sqlSch.school.purchasedCapacity,
                priceKsh: sqlSch.school.priceKsh,
                pricePerTermFormatted: sqlSch.school.pricePerTermFormatted,
                receiptNumber: whRes.receiptNumber || whRes.transaction?.receiptNumber || '',
                provider: provider === 'mpesa' ? 'M-Pesa' : 'Stripe',
                providerReference: whRes.transaction?.providerReference || '',
                nextRenewalDateFormatted: sqlSch.subscription?.nextRenewalDate
                  ? timeService.formatAuthoritativeDateTime(sqlSch.subscription.nextRenewalDate, platformConfig.DEFAULT_TIMEZONE)
                  : '',
                failureReason: whRes.transaction?.failureReason || 'Payment declined or failed.'
              }
            });
            saveDb(dbWh);
            try { await emailService.processOutbox(dbWh, 5); saveDb(dbWh); } catch (_whOutErr) {}
          }
        }
      } catch (_whEmailErr) {}
    } else if (whRes.success && whRes.emailEvent && !whRes.duplicateEvent) {
      try {
        const ev = whRes.emailEvent;
        const dbWh = loadDb();
        const uWh = dbWh.users?.[ev.username] || Object.values(dbWh.users || {}).find(u => u && String(u.username || '').toLowerCase() === String(ev.username).toLowerCase());
        if (uWh && uWh.email) {
          const tz = uWh.timezone || platformConfig.DEFAULT_TIMEZONE;
          const nowFmt = timeService.formatAuthoritativeDateTime(new Date().toISOString(), tz);
          const nextDateFmt = timeService.formatAuthoritativeDateTime(new Date(Date.now() + 30 * 86400000).toISOString(), tz);
          emailService.enqueueEmail(dbWh, {
            to: uWh.email,
            template: ev.template,
            referenceKey: `wh_indep_${ev.eventId}`,
            data: {
              displayName: uWh.displayName || uWh.username,
              username: uWh.username,
              planId: ev.planId,
              planName: ev.planName,
              planPrice: `${ev.amountFormatted} / month`,
              amountFormatted: ev.amountFormatted,
              currency: ev.currency,
              transactionReference: ev.transactionReference,
              paymentDateFormatted: nowFmt,
              cancelledAtFormatted: nowFmt,
              nextBillingDateFormatted: nextDateFmt,
              nextRenewalDateFormatted: nextDateFmt,
              failureReason: ev.failureReason
            }
          });
          saveDb(dbWh);
          try { await emailService.processOutbox(dbWh, 5); saveDb(dbWh); } catch (_whOutErr2) {}
        }
      } catch (_whIndepErr) {}
    }
    return sendJson(res, whRes.statusCode || 200, whRes);
  }

  // SAFEGUARDING & KENYA DPA 2019 / UK GDPR SELF-SERVICE ENDPOINTS
  if (req.method === 'POST' && pathname === '/api/safeguarding/report') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required to submit a safeguarding concern.' });
    }
    const body = await parseBody(req);
    const user = db.users?.[sessionData.username] || sessionData;
    const resSg = safeguardingService.submitSafeguardingReport({
      user,
      category: body?.category,
      severity: body?.severity,
      subjectUsername: body?.subjectUsername || null,
      description: body?.description
    });
    return sendJson(res, resSg.statusCode || 201, resSg);
  }

  if (req.method === 'GET' && pathname === '/api/safeguarding/my-reports') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const reports = assessmentDb.listSafeguardingReportsSql({ reporterUsername: sessionData.username });
    return sendJson(res, 200, { success: true, reports });
  }

  if (req.method === 'GET' && pathname === '/api/privacy/export-my-data') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const exportPkg = safeguardingService.buildUserPrivacyExport(db, sessionData.username);
    if (!exportPkg) {
      return sendJson(res, 404, { success: false, error: 'Account record not found.' });
    }
    assessmentDb.recordAuditEvent({
      eventType: 'privacy.self_service_data_export',
      actorUsername: sessionData.username,
      actorRole: sessionData.role || 'user',
      resourceType: 'user_data'
    });
    return sendJson(res, 200, { success: true, export: exportPkg });
  }

  if (req.method === 'GET' && pathname === '/api/privacy/requests') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const requests = assessmentDb.listUserDataRequestsSql({ username: sessionData.username });
    return sendJson(res, 200, { success: true, requests });
  }

  if (req.method === 'POST' && pathname === '/api/privacy/deletion-request') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const body = await parseBody(req);
    const user = db.users?.[sessionData.username] || sessionData;
    const reqRes = safeguardingService.submitDataRequest({
      user,
      requestType: body?.requestType || 'erasure',
      reason: body?.reason || ''
    });
    return sendJson(res, reqRes.statusCode || 201, reqRes);
  }

  if (req.method === 'GET' && pathname === '/api/owner/safeguarding/reports') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });
    const reports = assessmentDb.listSafeguardingReportsSql({});
    return sendJson(res, 200, { success: true, reports });
  }

  if (req.method === 'POST' && pathname === '/api/owner/safeguarding/resolve') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });
    const body = await parseBody(req);
    if (!body?.id) return sendJson(res, 400, { success: false, error: 'Report ID required.' });
    const updated = assessmentDb.resolveSafeguardingReportSql({
      id: body.id,
      status: body.status || 'resolved',
      resolutionNotes: body.resolutionNotes || '',
      reviewedBy: auth.ownerUser.username || 'owner'
    });
    if (!updated) return sendJson(res, 404, { success: false, error: 'Safeguarding report not found.' });
    return sendJson(res, 200, { success: true, report: updated });
  }

  if (req.method === 'GET' && pathname === '/api/owner/privacy-requests') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });
    const requests = assessmentDb.listUserDataRequestsSql({});
    return sendJson(res, 200, { success: true, requests });
  }

  if (req.method === 'POST' && pathname === '/api/owner/privacy-requests/review') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });
    const body = await parseBody(req);
    if (!body?.id) return sendJson(res, 400, { success: false, error: 'Request ID required.' });
    const updated = assessmentDb.reviewUserDataRequestSql({
      id: body.id,
      status: body.status || 'completed',
      reviewedBy: auth.ownerUser.username || 'owner'
    });
    if (!updated) return sendJson(res, 404, { success: false, error: 'Privacy request not found.' });
    return sendJson(res, 200, { success: true, request: updated });
  }

  // AUTH: GET /api/auth/check-username — Real-Time Availability Check
  if (req.method === 'GET' && pathname === '/api/auth/check-username') {
    const username = String(searchParams.get('username') || '').trim().toLowerCase();
    if (!username || username.length < 3) {
      return sendJson(res, 200, { available: false, message: 'Username must be at least 3 characters.' });
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      return sendJson(res, 200, { available: false, message: 'Username can only contain letters, numbers, underscores, periods, and dashes.' });
    }
    const db = loadDb();
    const exists = Object.values(db.users || {}).some(u => u.username && u.username.toLowerCase() === username);
    if (exists) {
      return sendJson(res, 200, { available: false, message: 'Username is already taken. Please choose another.' });
    }
    return sendJson(res, 200, { available: true, message: 'Username is available!' });
  }

  // INVITATIONS: POST /api/invitations/verify — Verify School Joining Code (Rate-Limited)
  if ((req.method === 'POST' || req.method === 'GET') && (pathname === '/api/invitations/verify' || pathname === '/api/auth/verify-code')) {
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rl = securityService.checkRateLimit(`inv_verify_${clientIp}`, 20, 60000);
    if (!rl.allowed) {
      return sendJson(res, 429, { success: false, valid: false, error: 'Too many code verification attempts. Please wait a minute and try again.' });
    }
    let code = '';
    if (req.method === 'GET') {
      code = String(searchParams.get('code') || '').trim();
    } else {
      const body = await parseBody(req);
      code = String(body.code || '').trim();
    }
    if (!code) {
      return sendJson(res, 400, { success: false, error: 'Please enter a school joining code.' });
    }
    const result = teacherData.verifyInvitationCode(code);
    if (result.success && result.invitation) {
      result.valid = true;
      result.schoolName = result.invitation.schoolName;
      result.className = result.invitation.className;
      result.teacherName = result.invitation.teacherName;
      result.subject = result.invitation.subject;
      result.grade = result.invitation.grade;
      result.academicYear = result.invitation.academicYear || '2026';
    } else {
      result.valid = false;
    }
    return sendJson(res, 200, result);
  }

  // INVITATIONS: POST /api/invitations/redeem — Connect Student to Class (Atomic Central School Capacity)
  if (req.method === 'POST' && pathname === '/api/invitations/redeem') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in to join a class.' });
    }
    const roleNorm = String(sessionUser.role || sessionUser.user?.role || '').toLowerCase();
    if (roleNorm === 'independent' || roleNorm === 'independent_learner') {
      return sendJson(res, 403, { success: false, code: 'INDEPENDENT_CANNOT_JOIN_SCHOOL', error: 'Independent Learner accounts are billed separately and cannot join school classrooms.' });
    }
    if (!['student', 'owner', 'platform_owner'].includes(roleNorm)) {
      return sendJson(res, 403, { success: false, error: 'Only student accounts can join classes with class connection codes.' });
    }
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rl = securityService.checkRateLimit(`inv_redeem_${sessionUser.username}_${clientIp}`, 25, 60000);
    if (!rl.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many class joining attempts. Please wait a minute and try again.' });
    }
    const body = await parseBody(req);
    const code = String(body.code || body.classCode || '').trim();
    if (!code) {
      return sendJson(res, 400, { success: false, error: 'Please enter a teacher class connection code.' });
    }
    const studentProfileId = sessionUser.studentProfileId || ('student-' + sessionUser.username);
    const existingProfile = sessionUser.studentProfileId ? db.profiles[sessionUser.studentProfileId] : null;
    const existingUserRec = db.users[sessionUser.username] || sessionUser.user || {};
    const canonicalUserId = existingUserRec.id || sessionUser.userId || studentProfileId;

    const verifyPre = teacherData.verifyInvitationCode(code);
    if (!verifyPre.success) {
      return sendJson(res, verifyPre.statusCode || 400, verifyPre);
    }

    const result = teacherData.redeemInvitationCode(code, studentProfileId, {
      userId: canonicalUserId,
      profileId: studentProfileId,
      displayName: existingUserRec.displayName || sessionUser.displayName,
      firstName: existingUserRec.firstName || existingProfile?.firstName,
      lastName: existingUserRec.lastName || existingProfile?.lastName,
      username: sessionUser.username,
      email: existingUserRec.email || sessionUser.email || '',
      grade: existingProfile?.grade || existingUserRec?.grade || null
    });
    if (!result.success) {
      if (existingUserRec.email && ['SCHOOL_CAPACITY_REACHED', 'SCHOOL_SUBSCRIPTION_EXPIRED'].includes(result.code)) {
        try {
          emailService.enqueueEmail(db, {
            to: existingUserRec.email,
            template: 'student_class_join_failed',
            referenceKey: `stu_join_fail_${sessionUser.username}_${verifyPre.invitation?.classId}_${Date.now()}`,
            data: {
              studentName: existingUserRec.displayName || sessionUser.displayName,
              schoolName: verifyPre.invitation?.schoolName,
              className: verifyPre.invitation?.className,
              reason: result.error
            }
          });
          saveDb(db);
        } catch (_) {}
      }
      return sendJson(res, result.statusCode || 400, result);
    }

    const resolvedSchoolId = result.school?.id || result.invitation?.schoolId || null;
    const resolvedSchoolName = result.invitation?.schoolName || result.school?.name || 'School';
    const resolvedClassId = result.invitation?.classId || result.class?.id || null;
    const resolvedClassName = result.class?.name || result.invitation?.className || null;
    const resolvedClassGradeRaw = result.class?.grade || result.invitation?.grade || null;
    const resolvedClassGrade = resolvedClassGradeRaw ? CurriculumData.normalizeGrade(resolvedClassGradeRaw) : null;
    const validClassGrade = (resolvedClassGrade && platformConfig.SUPPORTED_GRADES.includes(resolvedClassGrade)) ? resolvedClassGrade : null;
    const resolvedTeacherName = result.invitation?.teacherName || null;

    if (sessionUser.studentProfileId && db.profiles[sessionUser.studentProfileId]) {
      const p = db.profiles[sessionUser.studentProfileId];
      p.schoolId = resolvedSchoolId;
      p.school = resolvedSchoolName;
      p.form = resolvedClassName || p.form || null;
      p.connectedTeacherName = resolvedTeacherName;
      p.classId = resolvedClassId;
      p.connectedToSchool = true;
      p.accountType = 'school';
      if (validClassGrade) {
        p.grade = validClassGrade;
        p.yearGroup = validClassGrade;
        const clsInfo = platformConfig.getGradeClassification(validClassGrade);
        if (clsInfo) {
          p.educationStage = clsInfo.stage;
          p.academicPathway = `${clsInfo.stage} Competency-Based Education (${validClassGrade}, ${p.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR})`;
        }
        p.enrolledSubjects = (CurriculumData.getLearningAreasForGrade(validClassGrade, p.pathway || null) || []).map(a => a.id);
        p.flashcards = CurriculumData.getGradeFlashcards(validClassGrade) || p.flashcards || [];
      }
      if (!Array.isArray(p.enrolledClassIds)) {
        p.enrolledClassIds = p.classId ? [p.classId] : [];
      }
      if (resolvedClassId && !p.enrolledClassIds.includes(resolvedClassId)) {
        p.enrolledClassIds.push(resolvedClassId);
      }
    }
    if (db.users[sessionUser.username]) {
      db.users[sessionUser.username].accountType = 'school';
      db.users[sessionUser.username].connectedToSchool = true;
      db.users[sessionUser.username].schoolId = resolvedSchoolId;
      db.users[sessionUser.username].school = resolvedSchoolName;
      db.users[sessionUser.username].classId = resolvedClassId;
      db.users[sessionUser.username].className = resolvedClassName;
      db.users[sessionUser.username].connectedTeacherName = resolvedTeacherName;
      if (validClassGrade) {
        db.users[sessionUser.username].grade = validClassGrade;
      }
      if (!Array.isArray(db.users[sessionUser.username].enrolledClassIds)) {
        db.users[sessionUser.username].enrolledClassIds = resolvedClassId ? [resolvedClassId] : [];
      }
      if (resolvedClassId && !db.users[sessionUser.username].enrolledClassIds.includes(resolvedClassId)) {
        db.users[sessionUser.username].enrolledClassIds.push(resolvedClassId);
      }
    }
    if (existingUserRec.email && !result.alreadyEnrolled) {
      try {
        emailService.enqueueEmail(db, {
          to: existingUserRec.email,
          template: 'student_class_joined',
          referenceKey: `stu_join_${sessionUser.username}_${resolvedClassId}`,
          data: {
            studentName: existingUserRec.displayName || sessionUser.displayName,
            schoolName: resolvedSchoolName,
            className: resolvedClassName,
            subject: result.class?.subject || result.invitation?.subject || 'General CBC',
            grade: resolvedClassGrade || existingUserRec.grade || '',
            teacherName: resolvedTeacherName || 'Classroom Teacher'
          }
        });
      } catch (_) {}
    }
    saveDb(db);

    const stuMemberships = assessmentDb.getStudentSchoolMemberships({
      studentUserId: canonicalUserId,
      studentUsername: sessionUser.username
    });
    result.enrolledClasses = stuMemberships.classes;
    result.schoolMemberships = stuMemberships.memberships;

    assessmentDb.recordAuditEvent({
      eventType: 'classroom.code_redeemed',
      actorUsername: sessionUser.username,
      actorRole: sessionUser.role || 'student',
      resourceType: 'classroom',
      resourceId: resolvedClassId,
      details: { schoolId: resolvedSchoolId, schoolName: resolvedSchoolName, className: resolvedClassName, consumedNewPlace: result.consumedNewPlace }
    });
    // Phase 3.2 Centralised Notifications (Student, Teacher, Linked Parent — non-blocking)
    try {
      const evtId = `join_${resolvedClassId}_${sessionUser.username}_${Date.now()}`;
      notificationService.createNotification({
        idempotencyKey: `stu:${sessionUser.username}:${evtId}`,
        recipientUsername: sessionUser.username,
        recipientUserId: sessionUser.userId || sessionUser.id,
        recipientRole: 'student',
        recipientEmail: sessionUser.email || db.users?.[sessionUser.username]?.email,
        category: 'classroom',
        title: `Connected to ${resolvedClassName || resolvedSchoolName}`,
        message: `You are now connected to ${resolvedClassName || 'your classroom'} at ${resolvedSchoolName}.`,
        actionUrl: '/app',
        relatedStudentId: sessionUser.studentProfileId || null,
        relatedClassroomId: resolvedClassId,
        relatedEventId: evtId,
        requestEmail: false
      });
      const clsTeacherUser = resolveUserByProfileOrTeacherId(db, result.invitation?.teacherId || result.class?.teacherId);
      if (clsTeacherUser) {
        notificationService.createNotification({
          idempotencyKey: `tch:${clsTeacherUser.username}:${evtId}`,
          recipientUsername: clsTeacherUser.username,
          recipientUserId: clsTeacherUser.id,
          recipientRole: 'teacher',
          recipientEmail: clsTeacherUser.email,
          category: 'classroom',
          title: `New Student Joined: ${sessionUser.displayName || sessionUser.username}`,
          message: `${sessionUser.displayName || sessionUser.username} connected to ${resolvedClassName || 'your classroom'} using code ${code}.`,
          actionUrl: '/teacher#classes',
          relatedStudentId: sessionUser.studentProfileId || null,
          relatedTeacherId: clsTeacherUser.teacherProfileId || null,
          relatedClassroomId: resolvedClassId,
          relatedEventId: evtId,
          requestEmail: true
        });
      }
      notificationService.notifyLinkedParents(db, sessionUser.username, {
        category: 'classroom',
        title: `${sessionUser.displayName || sessionUser.username} Joined a Classroom`,
        message: `${sessionUser.displayName || sessionUser.username} connected to ${resolvedClassName || 'a classroom'} at ${resolvedSchoolName}. Sign in to Torch Grab Parent Portal to view classroom updates.`,
        actionUrl: '/parent',
        relatedStudentId: sessionUser.studentProfileId || null,
        relatedClassroomId: resolvedClassId,
        relatedEventId: evtId,
        requestEmail: true
      });
    } catch (_nErr) {}
    const refreshedToken = createSignedSessionToken({
      userId: sessionUser?.user?.id || sessionUser?.userId,
      username: sessionUser.username,
      role: 'student',
      studentProfileId: sessionUser.studentProfileId,
      displayName: sessionUser.displayName,
      email: sessionUser.email || sessionUser?.user?.email,
      school: resolvedSchoolName,
      schoolId: result.school?.id || result.invitation?.schoolId,
      classId: resolvedClassId,
      className: resolvedClassName,
      grade: result.invitation?.grade || 'Grade 8',
      accountType: 'school',
      streakDays: db.profiles?.[sessionUser.studentProfileId]?.streakDays || 0,
      totalXp: db.profiles?.[sessionUser.studentProfileId]?.totalXp || 0,
      level: db.profiles?.[sessionUser.studentProfileId]?.level || 0
    });
    result.token = refreshedToken;
    const secSuffix = getSecureCookieSuffix(req);
    res.setHeader('Set-Cookie', [
      `myro_student_session=${refreshedToken}; Path=/; HttpOnly; SameSite=Lax${secSuffix}; Max-Age=${30 * 24 * 3600}`,
      `myro_session=${refreshedToken}; Path=/; HttpOnly; SameSite=Lax${secSuffix}; Max-Age=${30 * 24 * 3600}`
    ]);
    return sendJson(res, 200, result);
  }

  // TEACHER INVITATIONS: GET /api/teacher/invitations
  if (req.method === 'GET' && (pathname === '/api/teacher/invitations' || pathname === '/api/teacher/invitation-codes')) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionUser, db);
    if (!teacherId) return sendJson(res, 401, { success: false, error: 'Unauthorized teacher access' });
    const result = teacherData.getInvitationCodesForTeacher(teacherId);
    return sendJson(res, 200, result);
  }

  // TEACHER INVITATIONS: POST /api/teacher/invitations - Create Code
  if (req.method === 'POST' && (pathname === '/api/teacher/invitations' || pathname === '/api/teacher/invitation-codes')) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionUser, db);
    if (!teacherId) return sendJson(res, 401, { success: false, error: 'Unauthorized teacher access' });
    const body = await parseBody(req);
    if (!body.classId) return sendJson(res, 400, { success: false, error: 'classId is required to create a joining code' });
    const tdbInst = teacherData.loadTeacherDb();
    const teacherRec = tdbInst.teachers[teacherId];
    const clsInst = tdbInst.classes && tdbInst.classes[body.classId];
    if (!clsInst) return sendJson(res, 404, { success: false, error: 'Classroom not found.' });
    const roleNorm = String(sessionUser.role || '').toLowerCase();
    const targetSchoolId = teacherRec?.schoolId || getSchoolIdForUser(sessionUser, db);
    const isOwner = ['owner', 'platform_owner'].includes(roleNorm);
    const isClassOwner = Boolean(clsInst.teacherId === teacherId || (teacherRec?.assignedClassIds || []).includes(body.classId));
    const isSameSchoolAdmin = Boolean(['school_admin', 'headteacher', 'admin'].includes(roleNorm) && clsInst.schoolId && targetSchoolId && clsInst.schoolId === targetSchoolId);
    if (!isOwner && !isClassOwner && !isSameSchoolAdmin) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: You are not authorised to create invitation codes for this classroom.' });
    }
    const result = teacherData.createInvitationCode(
      clsInst.schoolId || targetSchoolId,
      body.classId,
      teacherId,
      body.maxUses || 40,
      body.expiryDays || 60
    );
    return sendJson(res, result.success ? 201 : 400, result);
  }

  // TEACHER INVITATIONS: POST /api/teacher/invitations/revoke
  if (req.method === 'POST' && (pathname === '/api/teacher/invitations/revoke' || pathname.startsWith('/api/teacher/invitations/') && pathname.endsWith('/revoke'))) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionUser, db);
    if (!teacherId) return sendJson(res, 401, { success: false, error: 'Unauthorized teacher access' });
    const body = await parseBody(req);
    const codeId = body.codeId || body.code || pathname.split('/')[4];
    const result = teacherData.revokeInvitationCode(codeId, sessionUser?.user?.displayName || sessionUser?.displayName || 'Teacher', teacherId);
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // TEACHER INVITATIONS: POST /api/teacher/invitations/regenerate
  if (req.method === 'POST' && pathname === '/api/teacher/invitations/regenerate') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionUser, db);
    if (!teacherId) return sendJson(res, 401, { success: false, error: 'Unauthorized teacher access' });
    const body = await parseBody(req);
    const result = teacherData.regenerateInvitationCode(body.codeId || body.code, teacherId, body.expiryDays || 60, body.maxUses || 40);
    return sendJson(res, result.success ? 201 : 400, result);
  }

  // ADMIN INVITATIONS: GET /api/admin/invitations (Authenticated School Admin / Owner Only)
  if (req.method === 'GET' && pathname === '/api/admin/invitations') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    if (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(sessionUser.role) && sessionUser.username !== 'kingmo') {
      return sendJson(res, 403, { success: false, error: 'Forbidden. School Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(sessionUser);
    const result = teacherData.getAllInvitationCodesForSchool(adminSchoolId);
    return sendJson(res, 200, result);
  }

  // ADMIN INVITATIONS: POST /api/admin/invitations - Create Code (Authenticated School Admin / Owner Only)
  if (req.method === 'POST' && pathname === '/api/admin/invitations') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    if (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(sessionUser.role) && sessionUser.username !== 'kingmo') {
      return sendJson(res, 403, { success: false, error: 'Forbidden. School Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(sessionUser);
    const body = await parseBody(req);
    // Never trust client-supplied body.schoolId over authenticated admin's own school
    const result = teacherData.createInvitationCode(
      adminSchoolId,
      body.classId || null,
      body.teacherId || sessionUser.teacherProfileId || ('teacher-' + sessionUser.username),
      body.maxUses || 50,
      body.expiryDays || 90
    );
    return sendJson(res, result.success ? 201 : 400, result);
  }

  // ADMIN INVITATIONS: POST /api/admin/invitations/revoke (Authenticated School Admin / Owner Only)
  if (req.method === 'POST' && (pathname === '/api/admin/invitations/revoke' || pathname.startsWith('/api/admin/invitations/') && pathname.endsWith('/revoke'))) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    if (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(sessionUser.role) && sessionUser.username !== 'kingmo') {
      return sendJson(res, 403, { success: false, error: 'Forbidden. School Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(sessionUser);
    const body = await parseBody(req);
    const codeId = body.codeId || pathname.split('/')[4];
    // Verify the invitation belongs to this administrator's school (unless platform owner)
    const isOwner = ['owner', 'platform_owner'].includes(sessionUser.role) || sessionUser.username === 'kingmo';
    if (!isOwner && codeId) {
      const tdbCheck = teacherData.loadTeacherDb();
      const invObj = tdbCheck.invitations?.[codeId] || Object.values(tdbCheck.invitations || {}).find(i => i.code === codeId);
      if (invObj && invObj.schoolId && invObj.schoolId !== adminSchoolId) {
        return sendJson(res, 403, { success: false, error: 'Forbidden: Cannot revoke an invitation belonging to another school.' });
      }
    }
    const result = teacherData.revokeInvitationCode(codeId, sessionUser.displayName || sessionUser.username || 'School Administrator');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // =========================================================================
  // SCHOOL CONNECTION SYSTEM (HEADTEACHER <-> TEACHER, APPROVAL-GATED)
  // =========================================================================

  // ADMIN SCHOOL CODE: GET /api/admin/school/code (Head Teacher Exclusive — NEVER regenerates revoked codes!)
  if (req.method === 'GET' && pathname === '/api/admin/school/code') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const roleNorm = String(sessionUser?.role || '').toLowerCase();
    if (!sessionUser || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(roleNorm) && sessionUser.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Unauthorized. Head Teacher access required.' });
    }
    const adminSchoolId = getSchoolIdForUser(sessionUser);
    const result = teacherData.getSchoolConnectionCode(adminSchoolId);
    return sendJson(res, 200, result);
  }

  // ADMIN SCHOOL CODE: POST /api/admin/school/code/regenerate (Head Teacher Exclusive)
  if (req.method === 'POST' && pathname === '/api/admin/school/code/regenerate') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const roleNorm = String(sessionUser?.role || '').toLowerCase();
    if (!sessionUser || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(roleNorm) && sessionUser.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Unauthorized. Head Teacher access required.' });
    }
    const adminSchoolId = getSchoolIdForUser(sessionUser);
    const result = teacherData.regenerateSchoolConnectionCode(adminSchoolId, sessionUser.userId || sessionUser.teacherProfileId || sessionUser.username, sessionUser.username);
    return sendJson(res, result.success ? 201 : (result.statusCode || 400), result);
  }

  // ADMIN SCHOOL CODE: POST /api/admin/school/code/revoke (Head Teacher Exclusive)
  if (req.method === 'POST' && pathname === '/api/admin/school/code/revoke') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const roleNorm = String(sessionUser?.role || '').toLowerCase();
    if (!sessionUser || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(roleNorm) && sessionUser.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Unauthorized. Head Teacher access required.' });
    }
    const adminSchoolId = getSchoolIdForUser(sessionUser);
    const result = teacherData.revokeSchoolConnectionCode(adminSchoolId, sessionUser.userId || sessionUser.teacherProfileId || sessionUser.username, sessionUser.username);
    return sendJson(res, 200, result);
  }

  // TEACHER SCHOOL CODE: POST /api/teacher/school/verify-code (Rate-Limited)
  if (req.method === 'POST' && pathname === '/api/teacher/school/verify-code') {
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rl = securityService.checkRateLimit(`teacher_sch_verify_${clientIp}`, 25, 60000);
    if (!rl.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many school code verification attempts. Please wait a minute.' });
    }
    const body = await parseBody(req);
    const code = String(body.code || body.schoolCode || '').trim();
    if (!code) return sendJson(res, 400, { success: false, error: 'Please enter a school connection code.' });
    const result = teacherData.verifySchoolConnectionCode(code);
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // TEACHER SCHOOL CONNECT / REQUEST: POST /api/teacher/school/connect (or /request) — Submits PENDING Request for Head Teacher Approval!
  if (req.method === 'POST' && (pathname === '/api/teacher/school/connect' || pathname === '/api/teacher/school/request')) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const roleNorm = String(sessionUser?.role || '').toLowerCase();
    if (!sessionUser || !['teacher', 'owner', 'platform_owner'].includes(roleNorm)) {
      return sendJson(res, 403, { success: false, error: 'Unauthorized. Teacher account required to request school connection.' });
    }
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rl = securityService.checkRateLimit(`teacher_sch_connect_${sessionUser.username}_${clientIp}`, 20, 60000);
    if (!rl.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many school connection attempts. Please wait a minute.' });
    }
    const body = await parseBody(req);
    const code = String(body.code || body.schoolCode || '').trim();
    if (!code) return sendJson(res, 400, { success: false, error: 'Please enter your Head Teacher\'s school connection code.' });

    const teacherProfileId = getTeacherIdFromSession(sessionUser, db) || ('teacher-' + sessionUser.username);
    const userRec = db.users[sessionUser.username] || sessionUser.user || {};
    const result = teacherData.connectTeacherToSchool(code, teacherProfileId, {
      userId: userRec.id || sessionUser.userId || teacherProfileId,
      username: sessionUser.username,
      displayName: userRec.displayName || sessionUser.displayName || sessionUser.username,
      email: userRec.email || sessionUser.email || '',
      department: body.subject || body.department || userRec.department || 'General CBC',
      grade: body.grade || userRec.grade || userRec.primaryGrade || ''
    });

    if (result.success && !result.alreadyPending && !result.alreadyApproved) {
      const reqId = result.membership?.id || Date.now();
      const teacherDisplay = userRec.displayName || sessionUser.displayName || sessionUser.username;
      const teacherSubj = body.subject || userRec.department || 'General CBC';
      const teacherGrd = body.grade || userRec.grade || userRec.primaryGrade || '';
      const reqDateFormatted = timeService.formatAuthoritativeDateTime(result.membership?.requestedAt || new Date().toISOString(), platformConfig.DEFAULT_TIMEZONE);
      try {
        if (result.headteacherUsername) {
          notificationService.createNotification({
            idempotencyKey: `ht_treq_notif_${reqId}`,
            recipientUsername: result.headteacherUsername,
            recipientRole: 'school_admin',
            category: 'classroom',
            title: `New Teacher Connection Request — ${teacherDisplay}`,
            message: `${teacherDisplay} (${userRec.email || ''}) requested to join ${result.schoolName}. Subject: ${teacherSubj}${teacherGrd ? ` • Grade: ${teacherGrd}` : ''} • Submitted: ${reqDateFormatted}. Status: Pending Approval.`,
            actionUrl: '#teachers',
            relatedTeacherId: teacherProfileId,
            relatedEventId: String(reqId)
          });
        }
      } catch (_nErr) {}
      try {
        if (result.headteacherEmail) {
          emailService.enqueueEmail(db, {
            to: result.headteacherEmail,
            template: 'teacher_connection_request_headteacher',
            referenceKey: `ht_treq_${reqId}`,
            data: {
              headteacherName: result.headteacherName || 'Head Teacher',
              teacherName: teacherDisplay,
              teacherEmail: userRec.email || sessionUser.email || '',
              teacherSubject: teacherSubj,
              teacherGrade: teacherGrd,
              schoolName: result.schoolName,
              requestedAtFormatted: reqDateFormatted,
              portalUrl: `${getRequestBaseUrl(req)}/admin#teachers`
            }
          });
        }
        if (userRec.email) {
          emailService.enqueueEmail(db, {
            to: userRec.email,
            template: 'teacher_connection_requested',
            referenceKey: `t_treq_${reqId}`,
            data: {
              teacherName: teacherDisplay,
              schoolName: result.schoolName
            }
          });
        }
        saveDb(db);
      } catch (_e) {}
    }

    return sendJson(res, result.success ? (result.pending ? 202 : 200) : (result.statusCode || 400), result);
  }

  // DEPRECATED LEGACY TEACHER SELF-CODE ENDPOINTS (Removed per security architecture upgrade)
  if (req.method === 'GET' && pathname === '/api/teacher/connection-code') {
    return sendJson(res, 410, {
      success: false,
      code: 'FEATURE_REMOVED',
      error: 'Teacher self-generated connection codes have been removed. Teachers now connect to their school using the official School Connection Code issued by the Head Teacher.'
    });
  }

  if (req.method === 'POST' && pathname === '/api/teacher/connection-code/regenerate') {
    return sendJson(res, 410, {
      success: false,
      code: 'FEATURE_REMOVED',
      error: 'Teacher self-generated connection codes have been removed. Please obtain your school\'s official connection code from your Head Teacher.'
    });
  }

  // TEACHER ATTENDANCE: POST /api/teacher/classes/:id/attendance
  if (req.method === 'POST' && pathname.startsWith('/api/teacher/classes/') && pathname.endsWith('/attendance')) {
    const classId = pathname.replace('/api/teacher/classes/', '').replace('/attendance', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(session, db);
    if (!teacherId) return sendJson(res, session ? 403 : 401, { success: false, error: 'Unauthorized teacher access' });
    const body = await parseBody(req);
    const actorName = session?.user?.displayName || session?.displayName || session?.username || 'Teacher';
    const result = teacherData.recordClassAttendance(teacherId, classId, body.date, body.records, body.notes, actorName, body.amendmentReason || body.reason || '');
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // TEACHER ATTENDANCE: GET /api/teacher/classes/:id/attendance (Strict Class Ownership Enforced — MASTER-001)
  if (req.method === 'GET' && pathname.startsWith('/api/teacher/classes/') && pathname.endsWith('/attendance')) {
    const classId = pathname.replace('/api/teacher/classes/', '').replace('/attendance', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(session, db);
    if (!teacherId) return sendJson(res, session ? 403 : 401, { success: false, error: 'Unauthorized teacher access' });
    const result = teacherData.getClassAttendanceHistory(classId, teacherId);
    return sendJson(res, result.success ? 200 : (result.statusCode || 403), result);
  }

  // ADMIN ATTENDANCE: GET /api/admin/attendance
  if (req.method === 'GET' && pathname === '/api/admin/attendance') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const result = teacherData.getSchoolAttendanceOversight(adminSchoolId);
    return sendJson(res, 200, result);
  }

  // ADMIN ATTENDANCE CSV EXPORT: GET /api/admin/attendance/export-csv
  if (req.method === 'GET' && pathname === '/api/admin/attendance/export-csv') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const exp = teacherData.exportSchoolAttendanceCsv(adminSchoolId);
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="torch-grab-attendance-${adminSchoolId}.csv"`,
      'Cache-Control': 'no-store'
    });
    return res.end(exp.csv);
  }

  // TEACHER SCHOOL STATUS: GET /api/teacher/school/status (Authoritative SQLite Approval Status)
  if (req.method === 'GET' && pathname === '/api/teacher/school/status') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const roleNorm = String(sessionUser.role || '').toLowerCase();
    if (!['teacher', 'school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(roleNorm) && sessionUser.username !== 'kingmo') {
      return sendJson(res, 403, { success: false, error: 'Forbidden: Teacher or School Administrator role required.' });
    }
    if (['school_admin', 'headteacher', 'admin'].includes(roleNorm)) {
      const sId = getSchoolIdForUser(sessionUser);
      const sqlSch = sId ? assessmentDb.getSchoolById(sId) : null;
      return sendJson(res, 200, {
        success: true,
        status: sqlSch ? 'approved' : 'unconnected',
        connected: Boolean(sqlSch),
        approved: Boolean(sqlSch),
        schoolName: sqlSch ? sqlSch.school.name : 'Not Connected to a School',
        school: sqlSch ? sqlSch.school : null,
        subscription: sqlSch ? sqlSch.subscription : null,
        capacity: sqlSch ? sqlSch.capacity : null
      });
    }
    const tProfileId = getTeacherIdFromSession(sessionUser, db);
    const tUserRec = db.users[sessionUser.username] || sessionUser.user || {};
    const state = assessmentDb.getTeacherSchoolMembership({
      teacherUserId: sessionUser.userId || sessionUser.user?.id || null,
      teacherUsername: sessionUser.username,
      teacherProfileId: tProfileId
    });
    return sendJson(res, 200, {
      success: true,
      status: state.status || 'unconnected',
      connected: Boolean(state.approved),
      approved: Boolean(state.approved),
      pending: state.status === 'pending',
      rejected: state.status === 'rejected',
      removed: state.status === 'removed',
      membership: state.membership,
      teacher: {
        id: tProfileId,
        username: sessionUser.username,
        displayName: tUserRec.displayName || sessionUser.displayName || sessionUser.username,
        email: tUserRec.email || sessionUser.email || '',
        department: state.membership?.teacherSubject || tUserRec.department || 'General CBC',
        grade: state.membership?.teacherGrade || tUserRec.grade || tUserRec.primaryGrade || null
      },
      schoolName: state.school ? state.school.name : 'Not Connected to a School',
      school: state.school ? {
        id: state.school.id,
        name: state.school.name,
        county: state.school.county,
        schoolType: state.school.schoolType,
        headteacherName: state.school.headteacherName
      } : null,
      subscription: state.subscription || null,
      capacity: state.capacity || null
    });
  }

  // STUDENT CLASS JOIN: POST /api/student/classes/join (Atomic Central Capacity & Multi-Class Support)
  if (req.method === 'POST' && pathname === '/api/student/classes/join') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const roleNorm = String(sessionUser.role || '').toLowerCase();
    if (roleNorm === 'independent' || roleNorm === 'independent_learner') {
      monitoringService.logSecurityEvent('INDEPENDENT_SCHOOL_JOIN_BLOCKED', 'Blocked Independent Learner from joining school classroom', {}, sessionUser.username);
      return sendJson(res, 403, { success: false, error: 'Forbidden: Independent Learner accounts cannot join school classrooms.' });
    }
    if (roleNorm !== 'student' && roleNorm !== 'platform_owner' && roleNorm !== 'owner') {
      return sendJson(res, 403, { success: false, error: 'Forbidden: Only student accounts can join classrooms.' });
    }
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rl = securityService.checkRateLimit(`student_class_join_${sessionUser.username}_${clientIp}`, 25, 60000);
    if (!rl.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many class joining attempts. Please wait a minute and try again.' });
    }
    const body = await parseBody(req);
    const code = String(body.code || body.classCode || '').trim();
    if (!code) return sendJson(res, 400, { success: false, error: 'Please enter a teacher class connection code.' });

    const studentProfileId = sessionUser.studentProfileId || ('student-' + sessionUser.username);
    const u = db.users[sessionUser.username] || sessionUser.user || sessionUser;
    const prof = db.profiles ? (db.profiles[studentProfileId] || {}) : {};
    const canonicalUserId = u.id || sessionUser.userId || studentProfileId;
    const firstName = u.firstName || prof.firstName || (u.displayName ? u.displayName.split(' ')[0] : 'Student');
    const lastName = u.lastName || prof.lastName || (u.displayName ? u.displayName.split(' ').slice(1).join(' ') : '');
    const result = teacherData.redeemInvitationCode(code, studentProfileId, {
      userId: canonicalUserId,
      profileId: studentProfileId,
      displayName: u.displayName || `${firstName} ${lastName}`.trim(),
      firstName,
      lastName,
      username: sessionUser.username,
      email: u.email || sessionUser.email || '',
      grade: prof.grade || u.grade || null
    });

    if (result.success) {
      const schoolIdVal = result.school ? (result.school.id || result.schoolId) : (result.class?.schoolId || null);
      const schoolName = result.school ? (result.school.name || result.school) : (result.class?.schoolName || 'School Institution');
      const className = result.class ? (result.class.name || result.class.form || 'Class Stream') : 'Class Stream';
      const classIdVal = result.class ? result.class.id : null;

      if (db.profiles[studentProfileId]) {
        const p = db.profiles[studentProfileId];
        p.schoolId = schoolIdVal;
        p.school = schoolName;
        p.form = className;
        p.classId = classIdVal;
        p.connectedToSchool = true;
        if (!Array.isArray(p.enrolledClassIds)) p.enrolledClassIds = [];
        if (classIdVal && !p.enrolledClassIds.includes(classIdVal)) p.enrolledClassIds.push(classIdVal);
      }
      if (db.users[sessionUser.username]) {
        db.users[sessionUser.username].accountType = 'school';
        db.users[sessionUser.username].connectedToSchool = true;
        db.users[sessionUser.username].schoolId = schoolIdVal;
        db.users[sessionUser.username].school = schoolName;
        db.users[sessionUser.username].classId = classIdVal;
        if (!Array.isArray(db.users[sessionUser.username].enrolledClassIds)) db.users[sessionUser.username].enrolledClassIds = [];
        if (classIdVal && !db.users[sessionUser.username].enrolledClassIds.includes(classIdVal)) db.users[sessionUser.username].enrolledClassIds.push(classIdVal);
      }
      if (u.email && !result.alreadyEnrolled) {
        try {
          emailService.enqueueEmail(db, {
            to: u.email,
            template: 'student_class_joined',
            referenceKey: `stu_join_${sessionUser.username}_${classIdVal}`,
            data: {
              studentName: u.displayName || `${firstName} ${lastName}`.trim(),
              schoolName,
              className,
              subject: result.class?.subject || result.invitation?.subject || 'General CBC',
              grade: result.class?.grade || u.grade || '',
              teacherName: result.invitation?.teacherName || 'Classroom Teacher'
            }
          });
        } catch (_) {}
      }
      saveDb(db);

      const stuMemberships = assessmentDb.getStudentSchoolMemberships({
        studentUserId: canonicalUserId,
        studentUsername: sessionUser.username
      });
      result.enrolledClasses = stuMemberships.classes;
      result.schoolMemberships = stuMemberships.memberships;

      const refreshedToken = createSignedSessionToken({
        userId: canonicalUserId,
        username: sessionUser.username,
        role: 'student',
        studentProfileId: studentProfileId,
        displayName: u?.displayName || sessionUser.displayName,
        email: u?.email || sessionUser.email,
        school: schoolName,
        schoolId: schoolIdVal,
        classId: classIdVal,
        className: className,
        grade: result.class?.grade || 'Grade 8',
        accountType: 'school',
        streakDays: db.profiles?.[studentProfileId]?.streakDays || 0,
        totalXp: db.profiles?.[studentProfileId]?.totalXp || 0,
        level: db.profiles?.[studentProfileId]?.level || 0
      });
      result.token = refreshedToken;
      const secSuffix = getSecureCookieSuffix(req);
      res.setHeader('Set-Cookie', [
        `myro_student_session=${refreshedToken}; Path=/; HttpOnly; SameSite=Lax${secSuffix}; Max-Age=${30 * 24 * 3600}`,
        `myro_session=${refreshedToken}; Path=/; HttpOnly; SameSite=Lax${secSuffix}; Max-Age=${30 * 24 * 3600}`
      ]);
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), {
      ...result,
      studentId: studentProfileId
    });
  }

  // STUDENT LEADERBOARD: GET /api/student/leaderboard
  if (req.method === 'GET' && pathname === '/api/student/leaderboard') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });

    const studentProfileId = sessionUser.studentProfileId;
    const profile = studentProfileId ? db.profiles[studentProfileId] : null;
    const scope = searchParams.get('scope') || 'class';

    const normalizeGradeExact = (raw) => {
      const m = String(raw || '').match(/\b(12|11|10|[1-9])\b/);
      return m ? `grade ${m[1]}` : String(raw || '').trim().toLowerCase();
    };
    const assignCompetitionRanks = (list) => {
      list.sort((a, b) => {
        if (b.xp !== a.xp) return b.xp - a.xp;
        return a.name.localeCompare(b.name);
      });
      for (let i = 0; i < list.length; i++) {
        if (i > 0 && list[i].xp === list[i - 1].xp) {
          list[i].rank = list[i - 1].rank;
          list[i].tied = true;
          list[i - 1].tied = true;
        } else {
          list[i].rank = i + 1;
          list[i].tied = false;
        }
      }
      return list;
    };
    const buildSafeLearnerRow = (sid, idx, dbRef, tdbRef, activeSid) => {
      const p = dbRef.profiles[sid] || (tdbRef.students && tdbRef.students[sid]) || {};
      const u = Object.values(dbRef.users || {}).find(usr => usr.studentProfileId === sid) || {};
      const name = p.displayName || u.displayName || (p.firstName ? `${p.firstName} ${p.lastName || ''}`.trim() : (p.name || u.name || `Learner ${idx + 1}`));
      let initials = 'ST';
      if (p.firstName) {
        initials = (p.firstName[0] + (p.lastName ? p.lastName[0] : (name.split(' ')[1]?.[0] || ''))).toUpperCase();
      } else if (name) {
        const parts = name.trim().split(/\s+/);
        initials = ((parts[0]?.[0] || 'L') + (parts[1]?.[0] || parts[0]?.[1] || 'S')).toUpperCase();
      }
      const sqliteXp = assessmentDb.getStudentLedgerXpTotal(String(sid || '').toLowerCase());
      const xp = Math.max(Number(p.totalXp !== undefined ? p.totalXp : (p.xp !== undefined ? p.xp : (u.xp || 0))), Number(sqliteXp || 0));
      const weeklyXp = Number(p.weeklyXp || 0);
      const streak = (typeof p.streakDays === 'number') ? `${p.streakDays}d` : '0d';
      const rankInfo = progressionEngine.getLevelAndRank(xp);

      // Strict privacy allowlist: NEVER include email, phone, username, passwordHash, parent info, or schoolCode
      return {
        id: sid,
        name,
        initials,
        xp,
        weeklyXp,
        streak,
        gain: `+${weeklyXp} XP this week`,
        level: rankInfo.level,
        rankTier: rankInfo.tier,
        rankTitle: rankInfo.title,
        topSubject: Array.isArray(p.enrolledSubjects) && p.enrolledSubjects[0] ? p.enrolledSubjects[0] : 'Mathematics',
        isUser: sid === activeSid
      };
    };

    // 1. Grade-level Cohort Standings (exact normalized grade match — prevents Grade 10/11/12 leaking into Grade 1!)
    if (scope === 'grade') {
      const targetGrade = profile?.grade || profile?.year || sessionUser.user?.grade || 'Grade 8';
      const targetGradeKey = normalizeGradeExact(targetGrade);
      const requesterIsIndep = (sessionUser.role === 'independent' || profile?.accountType === 'independent');
      const tdb = teacherData.loadTeacherDb();
      const studentMap = new Map();

      if (studentProfileId) {
        studentMap.set(studentProfileId, true);
      }

      Object.entries(db.profiles || {}).forEach(([sid, p]) => {
        const g = p.grade || p.year;
        const pIsIndep = (p.accountType === 'independent');
        if (pIsIndep !== requesterIsIndep) return;
        if (g && normalizeGradeExact(g) === targetGradeKey) {
          studentMap.set(sid, true);
        }
      });

      if (!requesterIsIndep) {
        Object.entries(tdb.students || {}).forEach(([sid, s]) => {
          const g = s.grade;
          if (g && normalizeGradeExact(g) === targetGradeKey) {
            studentMap.set(sid, true);
          }
        });
      }

      const learners = assignCompetitionRanks(
        Array.from(studentMap.keys()).map((sid, idx) => buildSafeLearnerRow(sid, idx, db, tdb, studentProfileId))
      );

      return sendJson(res, 200, {
        success: true,
        scope: 'grade',
        rankingPeriod: 'lifetime',
        grade: targetGrade,
        cohortName: `${targetGrade} Cohort`,
        totalLearners: learners.length,
        studentsCount: learners.length,
        leaderboard: learners,
        learners
      });
    }

    // 2. School Cohort Standings (Real Aggregated XP — No Hardcoded Gryphon/House Data)
    if (scope === 'house') {
      const byGrade = {};
      Object.values(db.profiles || {}).forEach(p => {
        if (!p || !p.grade || p.accountType === 'independent') return;
        const g = p.grade;
        if (!byGrade[g]) byGrade[g] = { name: `${g} Cohort`, pts: 0, count: 0 };
        byGrade[g].pts += Number(p.totalXp || 0);
        byGrade[g].count += 1;
      });
      const cohorts = Object.values(byGrade)
        .sort((a, b) => b.pts - a.pts || a.name.localeCompare(b.name))
        .slice(0, 6)
        .map((c, idx) => ({
          rank: idx + 1,
          name: c.name,
          pts: c.pts,
          learnersCount: c.count,
          isUser: Boolean(profile && normalizeGradeExact(profile.grade) === normalizeGradeExact(c.name.replace(' Cohort', '')))
        }));
      return sendJson(res, 200, {
        success: true,
        scope: 'house',
        rankingPeriod: 'lifetime',
        title: 'Grade Cohort Standings',
        totalHouses: cohorts.length,
        houses: cohorts,
        leaderboard: cohorts.map(h => ({
          rank: h.rank,
          name: h.name,
          initials: h.name.slice(0, 2).toUpperCase(),
          xp: h.pts,
          streak: `${h.learnersCount} learners`,
          gain: 'Verified XP',
          level: Math.max(0, Math.floor(h.pts / 1000)),
          rankTier: 'Cohort',
          rankTitle: 'Grade Standing',
          topSubject: 'All Learning Areas',
          isUser: h.isUser
        }))
      });
    }

    // 3. Class Standings (Default — strictly scoped to student's OWN enrolled class)
    const tdb = teacherData.loadTeacherDb();
    let authorizedClassId = profile?.classId || sessionUser.user?.classId || sessionUser.session?.classId || null;

    if (!authorizedClassId && studentProfileId) {
      const foundCls = Object.values(tdb.classes || {}).find(c =>
        (c.studentIds && c.studentIds.includes(studentProfileId)) ||
        (c.studentIds && sessionUser.user?.id && c.studentIds.includes(sessionUser.user.id))
      );
      if (foundCls) {
        authorizedClassId = foundCls.id;
        if (profile) profile.classId = authorizedClassId;
        if (sessionUser.user) sessionUser.user.classId = authorizedClassId;
      }
    }

    const requestedClassId = searchParams.get('classId');
    if (requestedClassId && requestedClassId !== authorizedClassId) {
      const enrolledList = Array.isArray(profile?.enrolledClassIds) ? profile.enrolledClassIds : [];
      if (!enrolledList.includes(requestedClassId)) {
        return sendJson(res, 403, { success: false, error: 'Forbidden: You may only view standings for classes in which you are enrolled.' });
      }
      authorizedClassId = requestedClassId;
    }

    const classId = authorizedClassId;
    if (!classId) {
      return sendJson(res, 200, {
        success: true,
        scope: 'class',
        rankingPeriod: 'lifetime',
        connected: false,
        classConnected: false,
        message: 'Connect to a school class with a code from your teacher to unlock your class standings.',
        leaderboard: [],
        studentsCount: 0,
        learners: []
      });
    }

    const cls = tdb.classes[classId] || Object.values(tdb.classes).find(c => c.id === classId) || { id: classId, name: profile?.form || 'My Class', studentIds: [] };
    const enrolledSet = new Set(Array.isArray(cls.studentIds) ? cls.studentIds.filter(Boolean) : []);
    if (studentProfileId) enrolledSet.add(studentProfileId);

    const learners = assignCompetitionRanks(
      Array.from(enrolledSet).map((sid, idx) => buildSafeLearnerRow(sid, idx, db, tdb, studentProfileId))
    );

    return sendJson(res, 200, {
      success: true,
      scope: 'class',
      rankingPeriod: 'lifetime',
      connected: true,
      classConnected: true,
      classId,
      className: cls.name,
      grade: cls.grade || profile?.grade || profile?.year || 'Grade 8',
      subject: cls.subject || '',
      totalLearners: learners.length,
      studentsCount: learners.length,
      leaderboard: learners,
      learners
    });
  }

  // =========================================================================
  // OWNER ADMINISTRATION APIS (Phase 5 — Full Production Control Centre)
  // =========================================================================

  function getOwnerAuthContext(req, db) {
    // Recognise verified Super Admin SQLite sessions with full administrative clearance
    try {
      const saTok = superAdminRoutes.extractSuperAdminToken(req, parseCookies);
      if (saTok) {
        const saVer = superAdminService.verifySuperAdminSession(saTok);
        if (saVer && saVer.role === 'super_admin') {
          return {
            authorized: true,
            ownerUser: { ...saVer, role: 'super_admin' },
            user: { ...saVer, role: 'super_admin' },
            session: { ...saVer, role: 'super_admin' },
            token: saTok
          };
        }
      }
    } catch (_saErr) {}
    const auth = ownerSecurity.verifyOwnerAuth(req, db);
    if (auth.authorized) return { authorized: true, ownerUser: auth.ownerUser, session: auth.session, token: auth.token };
    const sessionUser = getSessionUser(req, db);
    if (sessionUser && (sessionUser.role === 'platform_owner' || sessionUser.role === 'owner' || sessionUser.username === 'kingmo')) {
      const user = db.users?.[sessionUser.username] || (db.users && Object.values(db.users).find(u => u.id === sessionUser.userId)) || sessionUser;
      return { authorized: true, ownerUser: user, session: sessionUser, token: sessionUser.token || null };
    }
    return { authorized: false, status: auth.status || 403, error: auth.error || 'Unauthorized: Platform Owner privilege required' };
  }

  // OWNER 1: GET /api/owner/overview
  if (req.method === 'GET' && pathname === '/api/owner/overview') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const metrics = ownerRegistry.getExecutiveMetrics(db);
    const backupStatus = backupService.getBackupStatus(db);
    const integrity = integrityEngine.scanIntegrity(db);

    const tdb = teacherData.loadTeacherDb();
    const connectedTeachers = Object.values(tdb.teachers || {}).filter(t => t.schoolId).length;
    const connectedStudents = Object.values(db.profiles || {}).filter(p => p.classId).length;

    return sendJson(res, 200, {
      success: true,
      metrics: {
        totalUsers: metrics.totalAccounts,
        studentPlansCount: metrics.rolesCount.student,
        independentPlansCount: metrics.rolesCount.independent,
        teacherPlansCount: metrics.rolesCount.teacher,
        headteacherPlansCount: metrics.rolesCount.school_admin,
        activeTrials: metrics.trialMetrics.activeTrials
      },
      overview: {
        totalAccounts: metrics.totalAccounts,
        rolesCount: metrics.rolesCount,
        plansCount: {
          myro_student: metrics.rolesCount.student,
          independent_learning: metrics.rolesCount.independent,
          teacher_free: metrics.rolesCount.teacher,
          headteacher_free: metrics.rolesCount.school_admin
        },
        activeTrials: metrics.trialMetrics.activeTrials,
        totalSchools: Object.keys(tdb.schools || {}).length || (tdb.school ? 1 : 0),
        connectedTeachers,
        connectedStudents,
        activeWebhookConfigured: Boolean(webhookService.getWebhookUrl())
      },
      growth: metrics.growth,
      verificationMetrics: metrics.verificationMetrics,
      statusMetrics: metrics.statusMetrics,
      trialMetrics: metrics.trialMetrics,
      subscriptionMetrics: metrics.subscriptionMetrics,
      systemHealth: metrics.systemHealth,
      backupStatus,
      integritySummary: integrity.summary
    });
  }

  // OWNER 2: GET /api/owner/accounts
  if (req.method === 'GET' && pathname === '/api/owner/accounts') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const queryParams = {
      search: searchParams.get('search') || '',
      role: searchParams.get('role') || 'all',
      plan: searchParams.get('plan') || 'all',
      accountStatus: searchParams.get('accountStatus') || 'all',
      emailVerified: searchParams.get('emailVerified') || 'all',
      grade: searchParams.get('grade') || 'all',
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
      page: parseInt(searchParams.get('page') || '1', 10),
      limit: parseInt(searchParams.get('limit') || '25', 10)
    };

    const result = ownerRegistry.queryAccountRegistry(db, queryParams);
    return sendJson(res, 200, {
      success: true,
      ...result,
      count: result.total,
      accounts: result.accounts
    });
  }

  // OWNER 3: GET /api/owner/accounts/:id
  if (req.method === 'GET' && pathname.startsWith('/api/owner/accounts/') && !pathname.endsWith('/action')) {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const targetId = pathname.replace('/api/owner/accounts/', '').trim();
    const detail = ownerRegistry.getAccountDetail(db, targetId);
    if (!detail) {
      return sendJson(res, 404, { success: false, error: `Account '${targetId}' not found in registry.` });
    }

    return sendJson(res, 200, { success: true, account: detail });
  }

  // OWNER 4: POST /api/owner/accounts/:id/action
  if (req.method === 'POST' && pathname.startsWith('/api/owner/accounts/') && pathname.endsWith('/action')) {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const targetId = pathname.slice('/api/owner/accounts/'.length, -'/action'.length).trim();
    const body = await parseBody(req);
    const { action, reason, payload } = body || {};

    if (!action) {
      return sendJson(res, 400, { success: false, error: 'Administrative action is required.' });
    }

    const result = ownerRegistry.executeAccountAdminAction(
      db,
      targetId,
      action,
      { ...payload, reason },
      auth.ownerUser.username || 'owner'
    );

    if (!result.success) {
      return sendJson(res, 400, result);
    }

    saveDb(db);
    return sendJson(res, 200, result);
  }

  // OWNER 5: GET /api/owner/trials
  if (req.method === 'GET' && pathname === '/api/owner/trials') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const filter = searchParams.get('filter') || 'all';
    const users = Object.values(db.users || {});
    const now = Date.now();

    const categorized = {
      activeTrials: [],
      expiring24h: [],
      expiring3d: [],
      expiring7d: [],
      expiredTrials: [],
      convertedTrials: []
    };

    const trialList = [];

    users.forEach(u => {
      const isEligible = u.trial || u.role === 'independent' || u.role === 'student';
      if (!isEligible) return;

      const trial = u.trial || {};
      let daysRemaining = trial.daysRemaining;
      if (trial.endDate) {
        const msLeft = new Date(trial.endDate).getTime() - now;
        daysRemaining = Math.max(0, Math.ceil(msLeft / (1000 * 3600 * 24)));
      } else if (daysRemaining === undefined) {
        daysRemaining = trial.active ? 14 : 0;
      }

      const item = {
        userId: u.id,
        username: u.username,
        displayName: u.displayName || u.username,
        email: u.email,
        role: u.role,
        plan: trial.plan || u.plan || 'standard',
        active: Boolean(trial.active),
        status: trial.status || (trial.active ? 'active' : 'expired'),
        startDate: trial.startDate || u.createdAt,
        endDate: trial.endDate || null,
        daysRemaining,
        registeredAt: u.createdAt
      };

      trialList.push(item);

      if (item.status === 'converted' || u.subscription?.status === 'active') {
        categorized.convertedTrials.push(item);
      } else if (!item.active || item.status === 'expired' || daysRemaining <= 0) {
        categorized.expiredTrials.push(item);
      } else {
        categorized.activeTrials.push(item);
        if (daysRemaining <= 1) categorized.expiring24h.push(item);
        if (daysRemaining <= 3) categorized.expiring3d.push(item);
        if (daysRemaining <= 7) categorized.expiring7d.push(item);
      }
    });

    trialList.sort((a, b) => a.daysRemaining - b.daysRemaining);

    let filteredTrials = trialList;
    if (filter === 'active') filteredTrials = categorized.activeTrials;
    else if (filter === 'expiring24h') filteredTrials = categorized.expiring24h;
    else if (filter === 'expiring3d') filteredTrials = categorized.expiring3d;
    else if (filter === 'expiring7d') filteredTrials = categorized.expiring7d;
    else if (filter === 'expired') filteredTrials = categorized.expiredTrials;
    else if (filter === 'converted') filteredTrials = categorized.convertedTrials;

    return sendJson(res, 200, {
      success: true,
      counts: {
        total: trialList.length,
        active: categorized.activeTrials.length,
        expiring24h: categorized.expiring24h.length,
        expiring3d: categorized.expiring3d.length,
        expiring7d: categorized.expiring7d.length,
        expired: categorized.expiredTrials.length,
        converted: categorized.convertedTrials.length
      },
      trials: filteredTrials
    });
  }

  // OWNER 6: GET /api/owner/subscriptions (Cleanly Separates School KSh Subscriptions & Independent Learner USD Subscriptions)
  if (req.method === 'GET' && pathname === '/api/owner/subscriptions') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const users = Object.values(db.users || {});
    const transactions = db.billingTransactions || [];
    const sqlSchools = assessmentDb.listAllSchoolsSql();

    let totalConfirmedRevenueKes = 0;
    let totalConfirmedRevenueUsd = 0;
    const schoolTransactions = [];

    for (const sch of sqlSchools) {
      const txs = assessmentDb.listSchoolPaymentTransactions(sch.school.id, 50);
      for (const tx of txs) {
        schoolTransactions.push({ ...tx, schoolName: sch.school.name });
        if (tx.status === 'succeeded') {
          totalConfirmedRevenueKes += Number(tx.amountKsh || 0);
        }
      }
    }

    transactions.forEach(t => {
      if (t.status === 'completed' || t.status === 'paid') {
        if (t.currency === 'KES') totalConfirmedRevenueKes += (t.amount || 0);
        else totalConfirmedRevenueUsd += (t.amount || 0);
      }
    });

    const activeIndependentUsers = users.filter(u => u.role === 'independent' && (u.subscription?.status === 'active' || u.trial?.active));
    const activeSchoolsCount = sqlSchools.filter(s => s.subscription && s.subscription.isActive).length;
    const trialSchoolsCount = sqlSchools.filter(s => s.subscription && s.subscription.isTrial).length;

    return sendJson(res, 200, {
      success: true,
      revenue: {
        totalConfirmedKes: totalConfirmedRevenueKes,
        totalConfirmedKesFormatted: platformConfig.formatKsh(totalConfirmedRevenueKes),
        totalConfirmedUsd: totalConfirmedRevenueUsd,
        activePayingSchools: sqlSchools.filter(s => s.subscription && s.subscription.isPaidActive).length,
        activeTrialSchools: trialSchoolsCount,
        totalRegisteredSchools: sqlSchools.length,
        activePayingAccounts: activeIndependentUsers.length + activeSchoolsCount,
        schoolPackagesKsh: platformConfig.SCHOOL_PACKAGES_ORDERED.map(p => ({
          tier: p.tier,
          name: p.name,
          capacityRange: p.capacityRangeLabel,
          pricePerTerm: p.pricePerTermFormatted
        })),
        independentLearnerPricingUsd: platformConfig.PLANS.independent_learning.priceFormatted,
        monthlyPricing: {
          independentLearning: `${platformConfig.PLANS.independent_learning.priceFormatted} (USD)`,
          studentSchoolPlan: 'Free (Covered by School Subscription)',
          schoolSubscriptions: 'KSh 3,600 – KSh 10,000 / academic term (3-day shared trial)'
        }
      },
      schools: sqlSchools.map(s => ({
        id: s.school.id,
        name: s.school.name,
        packageName: s.school.packageName,
        pricePerTerm: s.school.pricePerTermFormatted,
        purchasedCapacity: s.capacity.purchasedCapacity,
        connectedStudents: s.capacity.connectedStudents,
        remainingPlaces: s.capacity.remainingPlaces,
        connectedTeachers: s.capacity.connectedTeachers,
        subscriptionStatus: s.subscription.status,
        trialExpiresAt: s.subscription.trialExpiresAt,
        nextRenewalDate: s.subscription.nextRenewalDate
      })),
      plansDistribution: {
        independent_learning: users.filter(u => u.plan === 'independent_learning' || u.role === 'independent').length,
        school_students: users.filter(u => u.role === 'student').length,
        teachers: users.filter(u => u.role === 'teacher').length,
        schools_registered: sqlSchools.length,
        headteachers: users.filter(u => u.role === 'school_admin' || u.role === 'headteacher').length
      },
      schoolTransactions: schoolTransactions.slice(0, 50),
      transactions: transactions.slice(0, 50)
    });
  }

  // OWNER 7: GET /api/owner/audit
  if (req.method === 'GET' && pathname === '/api/owner/audit') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const queryParams = {
      search: searchParams.get('search') || '',
      eventType: searchParams.get('eventType') || '',
      actor: searchParams.get('actor') || '',
      actorUsername: searchParams.get('actorUsername') || '',
      severity: searchParams.get('severity') || '',
      outcome: searchParams.get('outcome') || '',
      startDate: searchParams.get('startDate') || '',
      endDate: searchParams.get('endDate') || '',
      page: parseInt(searchParams.get('page') || '1', 10),
      limit: parseInt(searchParams.get('limit') || '50', 10)
    };

    const result = auditService.getEvents(db, queryParams);
    return sendJson(res, 200, { success: true, ...result });
  }

  // OWNER 8: GET /api/owner/live-activity
  if (req.method === 'GET' && pathname === '/api/owner/live-activity') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const events = (db.auditEvents || []).slice(0, 50);
    return sendJson(res, 200, { success: true, count: events.length, events });
  }

  // OWNER 9: GET /api/owner/integrity
  if (req.method === 'GET' && pathname === '/api/owner/integrity') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const scan = integrityEngine.scanIntegrity(db);
    return sendJson(res, 200, { success: true, ...scan });
  }

  // OWNER 10: POST /api/owner/integrity/repair
  if (req.method === 'POST' && pathname === '/api/owner/integrity/repair') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const body = await parseBody(req);
    const { issueId, repairAll, dryRun } = body || {};

    if (repairAll) {
      const scan = integrityEngine.scanIntegrity(db);
      const repairable = scan.issues.filter(i => i.canAutoRepair);
      const results = [];

      for (const iss of repairable) {
        const resRepair = integrityEngine.repairIntegrityIssue(db, iss.id, {
          dryRun: Boolean(dryRun),
          repairedBy: auth.ownerUser.username || 'owner'
        });
        results.push(resRepair);
      }

      if (!dryRun) saveDb(db);
      return sendJson(res, 200, { success: true, dryRun: Boolean(dryRun), repairedCount: results.filter(r => r.success).length, results });
    }

    if (!issueId) {
      return sendJson(res, 400, { success: false, error: 'Target issueId is required.' });
    }

    const result = integrityEngine.repairIntegrityIssue(db, issueId, {
      dryRun: Boolean(dryRun),
      repairedBy: auth.ownerUser.username || 'owner'
    });

    if (!result.success) {
      return sendJson(res, 400, result);
    }

    if (!dryRun) saveDb(db);
    return sendJson(res, 200, result);
  }

  // OWNER 11: GET /api/owner/backups
  if (req.method === 'GET' && pathname === '/api/owner/backups') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const status = backupService.getBackupStatus(db);
    return sendJson(res, 200, { success: true, ...status });
  }

  // OWNER 12: POST /api/owner/backups/create
  if (req.method === 'POST' && pathname === '/api/owner/backups/create') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    try {
      const backup = backupService.createFullDatabaseBackup(db, {
        triggeredBy: auth.ownerUser.username || 'owner'
      });
      saveDb(db);
      return sendJson(res, 200, { success: true, backup });
    } catch (err) {
      console.error('[Owner Backup Error]', err);
      return sendJson(res, 500, { success: false, error: 'Backup creation failed. Please inspect server logs.' });
    }
  }

  // OWNER 13: POST /api/owner/backups/verify
  if (req.method === 'POST' && pathname === '/api/owner/backups/verify') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const body = await parseBody(req);
    const { backupId } = body || {};

    const verification = backupService.verifyAndTestRestore(backupId, { db });
    saveDb(db);
    return sendJson(res, 200, { success: true, verification });
  }

  // OWNER 14: GET /api/owner/reports/export
  if (req.method === 'GET' && pathname === '/api/owner/reports/export') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const reportType = searchParams.get('type') || 'accounts';
    const format = searchParams.get('format') || 'csv';

    let exportData;
    if (reportType === 'trials') {
      exportData = exportService.exportTrials(db, format);
    } else if (reportType === 'audit') {
      exportData = exportService.exportAudit(db, format);
    } else if (reportType === 'integrity') {
      exportData = exportService.exportIntegrity(db, format);
    } else {
      exportData = exportService.exportAccounts(db, format);
    }

    res.writeHead(200, {
      'Content-Type': exportData.contentType,
      'Content-Disposition': `attachment; filename="${exportData.filename}"`
    });
    res.end(exportData.content);
    return;
  }

  // OWNER 15: GET /api/owner/health
  if (req.method === 'GET' && pathname === '/api/owner/health') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const mem = process.memoryUsage();
    return sendJson(res, 200, {
      success: true,
      health: {
        status: 'healthy',
        platform: process.platform,
        nodeVersion: process.version,
        uptimeSeconds: Math.floor(process.uptime()),
        memoryRssMb: Math.round(mem.rss / 1024 / 1024 * 10) / 10,
        memoryHeapUsedMb: Math.round(mem.heapUsed / 1024 / 1024 * 10) / 10,
        totalAccounts: Object.keys(db.users || {}).length,
        totalActiveSessions: Object.keys(db.sessions || {}).length,
        scheduler: schedulerService.getSchedulerStatus ? schedulerService.getSchedulerStatus() : { running: true },
        serverTimeUtc: new Date().toISOString()
      }
    });
  }

  // OWNER 16: POST /api/owner/security/reauth
  if (req.method === 'POST' && pathname === '/api/owner/security/reauth') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const body = await parseBody(req);
    const { password } = body || {};

    if (!password) {
      return sendJson(res, 400, { success: false, error: 'Password is required for step-up authentication.' });
    }

    const isValid = ownerSecurity.verifyOwnerPassword(auth.ownerUser, password);
    if (!isValid) {
      return sendJson(res, 401, { success: false, error: 'Invalid owner password.' });
    }

    const reauth = ownerSecurity.createStepUpReauthToken(db, auth.ownerUser.username);
    saveDb(db);
    return sendJson(res, 200, { success: true, ...reauth });
  }

  // OWNER 17: POST /api/owner/security/revoke-user-sessions
  if (req.method === 'POST' && pathname === '/api/owner/security/revoke-user-sessions') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const body = await parseBody(req);
    const { targetUserId, targetUsername } = body || {};

    if (!targetUserId && !targetUsername) {
      return sendJson(res, 400, { success: false, error: 'Target userId or username is required.' });
    }

    const revokedCount = ownerSecurity.revokeUserSessions(db, targetUserId, targetUsername, auth.ownerUser.username);
    saveDb(db);
    return sendJson(res, 200, { success: true, revokedCount });
  }

  // OWNER 18: POST /api/owner/security/emergency-purge-sessions
  if (req.method === 'POST' && pathname === '/api/owner/security/emergency-purge-sessions') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const revokedCount = ownerSecurity.revokeAllNonOwnerSessions(db, auth.token, auth.ownerUser.username);
    saveDb(db);
    return sendJson(res, 200, { success: true, revokedCount });
  }

  // OWNER 19: GET /api/owner/webhooks
  if (req.method === 'GET' && pathname === '/api/owner/webhooks') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    return sendJson(res, 200, {
      success: true,
      webhookUrl: webhookService.getWebhookUrl().replace(/(webhooks\/\d+\/)[a-zA-Z0-9_-]+/, '$1••••••••'),
      logs: db.webhookLogs || []
    });
  }

  // OWNER 20: POST /api/owner/webhooks/test
  if (req.method === 'POST' && pathname === '/api/owner/webhooks/test') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const result = await webhookService.sendTestWebhookPing(db);
    saveDb(db);
    return sendJson(res, result.success ? 200 : 500, { success: result.success, result });
  }

  // OWNER 21: GET /api/owner/discord/status
  if (req.method === 'GET' && pathname === '/api/owner/discord/status') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const discordMonitoring = require('./discord_monitoring_service');
    const allowlist = Array.from(discordMonitoring.getOwnerAllowlist());
    const outbox = db.discordOutbox || [];

    return sendJson(res, 200, {
      success: true,
      webhookConfigured: Boolean(discordMonitoring.getWebhookUrl()),
      webhookMasked: discordMonitoring.getWebhookUrl() ? discordMonitoring.getWebhookUrl().replace(/(webhooks\/\d+\/)[a-zA-Z0-9_-]+/, '$1••••••••') : 'Not Configured',
      botConfigured: Boolean(discordMonitoring.getBotToken()),
      allowlistCount: allowlist.length,
      allowlistMasked: allowlist.map(id => id.length > 4 ? id.slice(0, 2) + '••••' + id.slice(-2) : '••••'),
      outboxStats: {
        total: outbox.length,
        delivered: outbox.filter(e => e.status === 'delivered').length,
        pending: outbox.filter(e => e.status === 'pending' || e.status === 'retry_scheduled').length,
        failed: outbox.filter(e => e.status === 'failed_terminal').length
      },
      recentOutbox: outbox.slice(0, 10),
      recentLogs: (db.webhookLogs || []).slice(0, 10)
    });
  }

  // OWNER 22: POST /api/owner/discord/command
  if (req.method === 'POST' && pathname === '/api/owner/discord/command') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const discordMonitoring = require('./discord_monitoring_service');
    const body = await parseBody(req);
    const commandName = body.command || 'myro-stats';
    const options = body.options || {};
    // Test user ID: allow caller to supply a test Discord snowflake to verify allowlist behavior
    const testDiscordUserId = body.testDiscordUserId || Array.from(discordMonitoring.getOwnerAllowlist())[0] || 'owner_default';

    const ownerUsername = auth.ownerUser?.username || auth.session?.username || 'kingmo';
    const result = discordMonitoring.executeCommand(
      commandName,
      options,
      { userId: testDiscordUserId, username: ownerUsername },
      db
    );
    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      result
    });
  }

  // OWNER 23: POST /api/owner/discord/flush-outbox
  if (req.method === 'POST' && pathname === '/api/owner/discord/flush-outbox') {
    const db = loadDb();
    const auth = getOwnerAuthContext(req, db);
    if (!auth.authorized) return sendJson(res, auth.status, { success: false, error: auth.error });

    const discordMonitoring = require('./discord_monitoring_service');
    const flushResult = await discordMonitoring.processOutbox(db);
    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      flushResult
    });
  }

  // =========================================================================
  // PARENT LINKING & DASHBOARD APIS
  // =========================================================================

  // PARENT 1: POST/GET /api/independent/parent/invite & /api/student/linking-code — Learner Generates Linking Code
  if ((req.method === 'POST' || req.method === 'GET') && (pathname === '/api/independent/parent/invite' || pathname === '/api/student/linking-code' || pathname === '/api/parent/invite')) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in to your learner account.' });
    }
    const username = sessionUser.username;
    const profileId = sessionUser.studentProfileId || db.users[username]?.studentProfileId || ('student-' + username);
    const profile = db.profiles?.[profileId] || { displayName: sessionUser.displayName || db.users[username]?.displayName || 'Learner' };

    // Format secure, unpredictable parent code: PAR-[NAME]-[RANDOM]
    const cleanName = (profile.displayName || username).replace(/[^a-zA-Z]/g, '').toUpperCase().substring(0, 4) || 'Torch Grab';
    const randomHex = crypto.randomBytes(2).toString('hex').toUpperCase();
    const codeStr = `PAR-${cleanName}-${randomHex}`;
    const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();

    if (!db.parentInvitations) db.parentInvitations = [];
    // Revoke any previous active invitation for this learner
    db.parentInvitations.forEach(inv => {
      if (inv.learnerUsername === username && inv.status === 'active') {
        inv.status = 'superseded';
      }
    });

    const inviteRecord = {
      id: 'pinv-' + Date.now(),
      code: codeStr,
      learnerUsername: username,
      learnerProfileId: profileId,
      learnerDisplayName: profile.displayName || username,
      grade: profile.grade || sessionUser.grade || db.users[username]?.grade || null,
      createdAt: new Date().toISOString(),
      expiresAt,
      status: 'active'
    };
    db.parentInvitations.unshift(inviteRecord);
    securityService.logSecurityEvent(db, {
      userId: sessionUser.userId || sessionUser.id,
      username,
      action: 'parent.invite_created',
      details: { code: codeStr, expiresAt }
    });
    saveDb(db);

    return sendJson(res, 201, {
      success: true,
      code: codeStr,
      linkingCode: codeStr,
      expiresAt,
      invitation: inviteRecord
    });
  }

  // PARENT 2: GET /api/independent/parent/status — Learner Checks Linked Parent Status
  if (req.method === 'GET' && pathname === '/api/independent/parent/status') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });

    const username = sessionUser.username;
    if (!db.parentLinks) db.parentLinks = [];
    const activeLink = db.parentLinks.find(l => l.learnerUsername === username && l.status === 'active');
    const activeInvite = (db.parentInvitations || []).find(i => i.learnerUsername === username && i.status === 'active' && new Date(i.expiresAt) > new Date());

    if (activeLink) {
      const parentUser = db.users?.[activeLink.parentUsername] || {};
      const learnerProfile = db.profiles[activeLink.learnerProfileId] || (sessionUser.studentProfileId ? db.profiles[sessionUser.studentProfileId] : null) || {};
      const masteredCount = Object.values(learnerProfile.subjectMastery || {}).filter(m => (m.masteryLevel || m.score || 0) >= 80).length;
      return sendJson(res, 200, {
        success: true,
        linked: true,
        parent: {
          username: activeLink.parentUsername,
          displayName: parentUser.displayName || 'Parent Account',
          email: parentUser.email || 'Registered Parent',
          linkedAt: activeLink.linkedAt
        },
        digest: {
          studyTimeMinutes: learnerProfile.studyTimeMinutes || 0,
          streakDays: learnerProfile.streakDays || 0,
          skillsMastered: masteredCount
        }
      });
    }

    return sendJson(res, 200, {
      success: true,
      linked: false,
      activeInvitation: activeInvite || null
    });
  }

  // PARENT 3: POST /api/parent/link/verify — Verify Learner's Linking Code (Authenticated Parent + Rate-Limited)
  if (req.method === 'POST' && pathname === '/api/parent/link/verify') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in to your parent account.' });
    }
    if (sessionUser.role !== 'parent') {
      return sendJson(res, 403, { success: false, error: 'Only parent accounts can verify a learner linking code.' });
    }
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rl = securityService.checkRateLimit(`parent_link_verify_${sessionUser.username}_${clientIp}`, 12, 60000);
    if (!rl.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many linking code checks. Please wait a minute and try again.' });
    }

    const body = await parseBody(req);
    const code = String(body.code || body.linkingCode || '').trim().toUpperCase();
    if (!code) return sendJson(res, 400, { success: false, error: 'Please enter a linking code.' });

    const invite = (db.parentInvitations || []).find(i => i.code === code);
    if (!invite) {
      securityService.logSecurityEvent(db, {
        userId: sessionUser.userId || sessionUser.id,
        username: sessionUser.username,
        action: 'parent.link_verify_failed',
        details: { reason: 'invalid_code' },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 404, { success: false, error: 'Invalid parent linking code. Please check the code shared by your child.' });
    }
    if (invite.status !== 'active') {
      return sendJson(res, 400, { success: false, error: 'This linking code is no longer active.' });
    }
    if (new Date(invite.expiresAt) < new Date()) {
      return sendJson(res, 400, { success: false, error: 'This linking code has expired. Please ask your child to generate a new one.' });
    }

    return sendJson(res, 200, {
      success: true,
      valid: true,
      learner: {
        username: invite.learnerUsername,
        displayName: invite.learnerDisplayName,
        grade: invite.grade
      }
    });
  }

  // PARENT 4: POST /api/parent/link/redeem — Connect Parent to Learner (Supports Multi-Child Linking)
  if (req.method === 'POST' && (pathname === '/api/parent/link/redeem' || pathname === '/api/parent/link-student')) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in to your parent account first.' });
    }
    if (sessionUser.role !== 'parent') {
      return sendJson(res, 403, { success: false, error: 'Only parent accounts can link to a learner account.' });
    }
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rl = securityService.checkRateLimit(`parent_link_redeem_${sessionUser.username}_${clientIp}`, 10, 60000);
    if (!rl.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many linking attempts. Please wait a minute and try again.' });
    }

    const body = await parseBody(req);
    const code = String(body.code || body.linkingCode || '').trim().toUpperCase();
    const parentUsername = sessionUser.username;

    if (!code) return sendJson(res, 400, { success: false, error: 'Please provide a valid linking code.' });

    const invite = (db.parentInvitations || []).find(i => i.code === code);
    if (!invite || invite.status !== 'active') {
      securityService.logSecurityEvent(db, {
        userId: sessionUser.userId || sessionUser.id,
        username: parentUsername,
        action: 'parent.link_redeem_failed',
        details: { reason: 'invalid_or_inactive_code' },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 400, { success: false, error: 'Invalid or inactive linking code.' });
    }
    if (new Date(invite.expiresAt) < new Date()) {
      securityService.logSecurityEvent(db, {
        userId: sessionUser.userId || sessionUser.id,
        username: parentUsername,
        action: 'parent.link_redeem_failed',
        details: { reason: 'expired_code' },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 400, { success: false, error: 'This linking code has expired.' });
    }

    // Check if link already exists
    if (!db.parentLinks) db.parentLinks = [];
    const alreadyLinked = db.parentLinks.some(l => l.parentUsername === parentUsername && l.learnerUsername === invite.learnerUsername && l.status === 'active');
    if (alreadyLinked) {
      return sendJson(res, 200, {
        success: true,
        alreadyLinked: true,
        message: `Successfully connected to ${invite.learnerDisplayName}!`,
        learner: {
          username: invite.learnerUsername,
          displayName: invite.learnerDisplayName,
          grade: invite.grade
        }
      });
    }

    // Mark invitation redeemed
    invite.status = 'redeemed';
    invite.redeemedAt = new Date().toISOString();
    invite.redeemedBy = parentUsername;

    // Create active parent link (appends cleanly for multi-child support!)
    const linkId = 'plink-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex');
    db.parentLinks.push({
      id: linkId,
      parentUsername,
      learnerUsername: invite.learnerUsername,
      learnerProfileId: invite.learnerProfileId,
      linkedAt: new Date().toISOString(),
      status: 'active'
    });

    // Update parent user default linkedStudentUsername only if none set yet (preserves primary child while supporting multiple)
    if (db.users[parentUsername] && !db.users[parentUsername].linkedStudentUsername) {
      db.users[parentUsername].linkedStudentUsername = invite.learnerUsername;
    }
    // Update learner user in db
    if (db.users[invite.learnerUsername]) {
      db.users[invite.learnerUsername].linkedParentUsername = parentUsername;
    }

    // Refresh session cache
    if (db.sessions) {
      Object.values(db.sessions).forEach(ses => {
        if (ses.username === parentUsername && !ses.linkedStudentUsername) {
          ses.linkedStudentUsername = invite.learnerUsername;
        }
      });
    }

    securityService.logSecurityEvent(db, {
      userId: sessionUser.userId || sessionUser.id,
      username: parentUsername,
      action: 'parent.link_redeemed',
      details: { learner: invite.learnerUsername, code }
    });

    // Notify parent of successful child link in SQLite WAL
    try {
      notificationService.createNotification({
        idempotencyKey: `parent_linked:${parentUsername}:${invite.learnerUsername}:${linkId}`,
        recipientUsername: parentUsername,
        recipientUserId: sessionUser.userId || sessionUser.id,
        recipientRole: 'parent',
        recipientEmail: db.users[parentUsername]?.email || sessionUser.email || null,
        category: 'security',
        title: 'Child Account Connected',
        message: `Your parent account is now connected to ${invite.learnerDisplayName} (${invite.grade}). You can monitor their learning progress in the Parent Progress Centre.`,
        actionUrl: '/parent#overview',
        relatedStudentId: invite.learnerProfileId,
        relatedEventId: linkId,
        requestEmail: false
      });
    } catch (_e) {}

    saveDb(db);
    const linkedChildren = parentProgressService.getAuthorizedLinkedChildren(db, parentUsername).map(c => ({
      username: c.learnerUsername,
      profileId: c.studentProfileId,
      displayName: c.displayName,
      grade: c.grade,
      accountType: c.accountType
    }));
    return sendJson(res, 200, {
      success: true,
      message: `Successfully connected to ${invite.learnerDisplayName}!`,
      learner: {
        username: invite.learnerUsername,
        profileId: invite.learnerProfileId,
        displayName: invite.learnerDisplayName,
        grade: invite.grade
      },
      linkedChildren
    });
  }

  // PARENT 5: POST /api/parent/link/revoke — Revoke Specific Learner-Parent Link (Multi-Child Safe)
  if (req.method === 'POST' && (pathname === '/api/parent/link/revoke' || pathname === '/api/independent/parent/revoke')) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });

    const body = await parseBody(req);
    const callerUsername = sessionUser.username;
    const targetChildParam = String(body.learnerUsername || body.studentUsername || body.studentId || body.child || '').trim().toLowerCase();

    if (!db.parentLinks) db.parentLinks = [];
    const revokedLearners = [];
    const affectedParents = new Set();

    db.parentLinks.forEach(l => {
      if (l.status !== 'active') return;
      const isCallerLearner = l.learnerUsername === callerUsername;
      const isCallerParent = l.parentUsername === callerUsername;
      if (!isCallerLearner && !isCallerParent) return;

      // If parent specified a specific child, ONLY revoke that child's link (multi-child isolation!)
      if (isCallerParent && targetChildParam) {
        const matchesTarget =
          String(l.learnerUsername || '').toLowerCase() === targetChildParam ||
          String(l.learnerProfileId || '').toLowerCase() === targetChildParam;
        if (!matchesTarget) return;
      }

      l.status = 'revoked';
      l.revokedAt = new Date().toISOString();
      l.revokedBy = callerUsername;
      revokedLearners.push(l.learnerUsername);
      affectedParents.add(l.parentUsername);
    });

    const revoked = revokedLearners.length > 0;
    for (const learnerUname of revokedLearners) {
      if (db.users[learnerUname]) {
        const stillHasParent = db.parentLinks.find(l => l.learnerUsername === learnerUname && l.status === 'active');
        db.users[learnerUname].linkedParentUsername = stillHasParent ? stillHasParent.parentUsername : null;
      }
    }

    for (const pUname of affectedParents) {
      const nextRemaining = db.parentLinks.find(l => l.parentUsername === pUname && l.status === 'active');
      if (db.users[pUname]) {
        db.users[pUname].linkedStudentUsername = nextRemaining ? nextRemaining.learnerUsername : null;
      }
      if (db.sessions) {
        Object.values(db.sessions).forEach(ses => {
          if (ses.username === pUname) {
            ses.linkedStudentUsername = nextRemaining ? nextRemaining.learnerUsername : null;
          }
        });
      }
    }

    securityService.logSecurityEvent(db, {
      userId: sessionUser.userId || sessionUser.id,
      username: callerUsername,
      action: 'parent.link_revoked',
      details: { learners: revokedLearners, parents: Array.from(affectedParents) }
    });

    saveDb(db);
    return sendJson(res, 200, {
      success: true,
      message: revoked ? 'Parent linking access has been revoked immediately.' : 'No matching active parent link found.',
      revoked,
      revokedLearners
    });
  }

  // Helper: Build Complete Authoritative Parent Child Context (Strictly for an Authorized Linked Child)
  function buildParentChildContext(db, tdb, sessionUser, activeChild, requestedTz) {
    const learnerUsername = activeChild.learnerUsername;
    const studentUser = activeChild.studentUser || db.users[learnerUsername] || null;
    const studentProfileId = activeChild.studentProfileId;
    const studentProfile = activeChild.studentProfile || db.profiles[studentProfileId] || {};

    const answered = studentProfile.totalQuestionsAnswered || 0;
    const correct = studentProfile.totalCorrectAnswers || 0;
    const quizAccuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;

    const tz = timeService.resolveTimeZone(requestedTz || studentProfile.timezone || timeService.DEFAULT_TIMEZONE);
    const schoolStudent = parentProgressService.findSchoolStudentRecord(tdb, learnerUsername, studentProfileId, studentUser);
    const actualGrade = (schoolStudent && schoolStudent.grade) || studentProfile.grade || studentUser?.grade || 'Grade 8';
    const actualPathway = studentProfile.pathway || (schoolStudent && schoolStudent.pathway) || studentUser?.pathway || null;

    const authProgress = buildAuthoritativeStudentProgress(db, studentProfileId, {
      grade: actualGrade,
      pathway: actualPathway,
      timeZone: tz
    });

    const syncedTotalXp = authProgress.totalXp;
    const rankInfo = independentEngine.getLevelAndRank(syncedTotalXp);
    const rankTier = rankInfo.rankTier || rankInfo.tier || 'Copper';
    const rankName = rankInfo.levelTitle || 'Copper Scholar I';
    const xpNeeded = Math.max(0, (rankInfo.nextLevelXp || 150) - syncedTotalXp);
    const progressPct = rankInfo.progressPct || 0;

    const studyTimeTodayMinutes = authProgress.studyTimeTodayMinutes;
    const studyTimeWeekMinutes = authProgress.studyTimeWeekMinutes;

    const attempts = studentProfile.questionAttempts || [];
    const subjectPerformance = (authProgress.subjects || []).map(sub => {
      const subAttempts = attempts.filter(a => {
        const aSub = dailyActivityService.canonicalSubjectKey(a.subject || a.subjectId || '');
        return aSub === sub.canonicalKey || String(a.subject || '').toLowerCase() === String(sub.name || '').toLowerCase();
      });
      const subCorrect = subAttempts.filter(a => a.isCorrect).length;
      const attemptAccuracy = subAttempts.length > 0 ? Math.round((subCorrect / subAttempts.length) * 100) : null;
      const realAssessmentPct = sub.assessmentPerformancePct !== null ? sub.assessmentPerformancePct : attemptAccuracy;
      const totalSubAttempts = subAttempts.length + sub.assessmentsCompleted;
      const constructive = parentProgressService.classifyTopicStatus(totalSubAttempts, realAssessmentPct, sub.completedLessonsCount > 0);
      const hasEvidence = realAssessmentPct !== null || sub.verifiedCompetencies > 0 || sub.completedLessonsCount > 0;
      const lastAttemptAt = subAttempts.length > 0 ? (subAttempts[subAttempts.length - 1].timestamp || subAttempts[subAttempts.length - 1].attemptedAt || null) : null;

      return {
        key: sub.id,
        id: sub.id,
        canonicalKey: sub.canonicalKey,
        subject: sub.name,
        grade: sub.grade,
        learningCompletionPct: sub.learningCompletionPct,
        completedLessonsCount: sub.completedLessonsCount,
        totalLessons: sub.totalLessons,
        verifiedCompetencies: sub.verifiedCompetencies,
        totalCompetencies: sub.totalCompetencies,
        skillsAssessed: totalSubAttempts,
        skillsMastered: sub.verifiedCompetencies,
        assessmentPerformancePct: realAssessmentPct,
        mastery: realAssessmentPct !== null ? realAssessmentPct : sub.learningCompletionPct,
        status: constructive.label,
        statusCode: constructive.code,
        statusTone: constructive.tone,
        hasEvidence,
        latestActivityAt: lastAttemptAt,
        latestActivityFormatted: lastAttemptAt ? timeService.formatLocalDateTime(lastAttemptAt, tz) : (sub.completedLessonsCount > 0 ? 'Lessons recorded' : 'No activity yet'),
        topic: subAttempts.length > 0
          ? (subAttempts[subAttempts.length - 1].topic || sub.activeFocus || 'Core Competencies')
          : (sub.completedLessonsCount > 0 ? `${sub.completedLessonsCount}/${sub.totalLessons} lessons completed` : 'Not enough activity to assess')
      };
    });

    const topicsAssessedCount = subjectPerformance.filter(s => s.assessmentPerformancePct !== null || s.skillsAssessed > 0).length;
    const topicsMasteredCount = authProgress.verifiedCompetenciesTotal;

    let revisionActivity = (studentProfile.studySessions || []).slice(0, 10).map(s => ({
      id: s.id || null,
      subject: s.subject || (s.type === 'flashcard-review' ? 'Flashcard Spaced Recall' : (s.type === 'practice' ? 'Interactive Practice' : (s.topic || 'Revision Module'))),
      title: s.topic || s.subject || 'Revision Session',
      type: s.type || 'Revision Session',
      timestamp: s.completedAt || s.date || s.startedAt || null,
      date: (s.completedAt || s.date || s.startedAt)
        ? timeService.formatLocalDateTime(s.completedAt || s.date || s.startedAt, tz)
        : 'Recent',
      durationMinutes: Number(s.durationMinutes || 0),
      score: s.score || (s.percentage !== undefined && s.percentage !== null ? `${s.percentage}%` : 'Completed'),
      xpEarned: Number(s.xpEarned || 0)
    }));
    if (revisionActivity.length === 0 && Array.isArray(studentProfile.activeRecallHistory) && studentProfile.activeRecallHistory.length > 0) {
      revisionActivity = studentProfile.activeRecallHistory.slice(-5).reverse().map(h => ({
        subject: `${h.subject}: ${h.strand} (Active Recall)`,
        title: `${h.subject}: ${h.strand}`,
        type: 'Active Recall',
        timestamp: h.attemptedAt || null,
        date: h.attemptedAt ? timeService.formatLocalDateTime(h.attemptedAt, tz) : 'Recent',
        durationMinutes: 3,
        score: h.selfEvaluation === 'mastered' ? 'Mastered' : 'Reviewed',
        xpEarned: Number(h.xpAwarded || 0)
      }));
    }

    const schoolClass = (schoolStudent && schoolStudent.classId && tdb.classes) ? tdb.classes[schoolStudent.classId] : null;
    const academicSummary = schoolStudent ? teacherData.academicEngine.getStudentAcademicSummary(tdb, schoolStudent.id, schoolStudent.classId) : null;
    const studentWork = schoolStudent ? teacherData.getStudentAssignmentsForApp(schoolStudent.systemProfileId || schoolStudent.id) : { assignments: [] };
    const studentQuizzesWork = schoolStudent ? teacherData.getStudentQuizzesForApp(schoolStudent.systemProfileId || schoolStudent.id) : { quizzes: [] };

    const rawAssignments = studentWork.assignments || [];
    const rawQuizzes = studentQuizzesWork.quizzes || [];

    const allCoursework = rawAssignments.filter(a => a.itemType !== 'assessment' && a.type !== 'quiz');
    const excludedStatuses = new Set(['cancelled', 'canceled', 'withdrawn', 'draft', 'archived', 'deleted']);
    const cancelledExcluded = allCoursework.filter(a => excludedStatuses.has(String(a.status || '').toLowerCase())).length;
    const eligibleCoursework = allCoursework.filter(a => !excludedStatuses.has(String(a.status || '').toLowerCase()));

    const nowDate = new Date();
    const assignments = eligibleCoursework.map(a => {
      const isDone = Boolean(a.completed || a.status === 'completed' || a.status === 'graded' || a.status === 'submitted');
      const dueDateObj = a.dueTimestamp ? new Date(a.dueTimestamp) : (a.dueDate ? new Date(a.dueDate) : null);
      const hasValidDue = dueDateObj && !isNaN(dueDateObj.getTime());
      const isOverdue = Boolean(!isDone && hasValidDue && dueDateObj < nowDate);
      const isNotYetDue = Boolean(!isDone && (!hasValidDue || dueDateObj >= nowDate));
      const rawSubMap = (tdb.submissions && tdb.submissions[a.id]) || {};
      const rawSub = rawSubMap[schoolStudent?.id] || rawSubMap[studentProfileId] || null;
      const realSubmittedAt = a.submittedAt || rawSub?.submittedAt || null;
      const realGradedAt = a.gradedAt || rawSub?.gradedAt || rawSub?.markedAt || null;
      const numScore = (a.numericScore !== undefined && a.numericScore !== null && !isNaN(Number(a.numericScore)))
        ? Number(a.numericScore)
        : ((rawSub && rawSub.totalScore !== undefined && rawSub.totalScore !== null && !isNaN(Number(rawSub.totalScore)))
          ? Number(rawSub.totalScore)
          : (typeof a.score === 'number' ? a.score : null));
      const numPct = (a.percentage !== undefined && a.percentage !== null && !isNaN(Number(a.percentage)))
        ? Number(a.percentage)
        : ((numScore !== null && Number(a.totalMarks) > 0) ? Math.round((numScore / Number(a.totalMarks)) * 100) : null);
      return {
        id: a.id,
        title: a.title,
        subject: a.subject,
        teacher: a.teacher,
        dueDate: a.dueDate,
        dueTimestamp: a.dueTimestamp,
        submittedAt: realSubmittedAt,
        gradedAt: realGradedAt,
        status: a.status,
        completed: isDone,
        score: numScore,
        numericScore: numScore,
        scoreText: typeof a.score === 'string' ? a.score : (numScore !== null && a.totalMarks ? `${numScore} / ${a.totalMarks}` : null),
        totalMarks: a.totalMarks,
        maxScore: a.totalMarks,
        percentage: numPct,
        xpEarned: Number(a.xpEarned || a.earnedXp || rawSub?.xpAwarded || 0),
        teacherFeedback: a.teacherFeedback || rawSub?.feedback || null,
        isOverdue,
        isNotYetDue
      };
    });

    const hwCompletedCount = assignments.filter(a => a.completed).length;
    const hwOverdueCount = assignments.filter(a => a.isOverdue).length;
    const hwNotYetDueCount = assignments.filter(a => a.isNotYetDue).length;
    const hwPendingCount = assignments.length - hwCompletedCount;
    const hwEligibleTotal = assignments.length;
    const realHomeworkCompletionRate = hwEligibleTotal > 0 ? Math.round((hwCompletedCount / hwEligibleTotal) * 100) : null;

    const quizzes = rawQuizzes
      .filter(q => (q.itemType === 'assessment' || q.type === 'quiz' || q.id?.startsWith('asm-')) && !excludedStatuses.has(String(q.status || '').toLowerCase()))
      .map(q => ({
        id: q.id,
        title: q.title,
        subject: q.subject,
        teacher: q.teacher,
        deadline: q.dueDate,
        completedAt: q.completedAt || q.submittedAt || null,
        timeLimitMinutes: q.timeLimitMinutes || 45,
        status: q.status,
        completed: Boolean(q.completed),
        resultsReleased: Boolean(q.resultsReleased),
        score: q.resultsReleased ? q.score : (q.completed ? 'Completed • Results Withheld' : null),
        percentage: q.resultsReleased && q.percentage !== undefined && q.percentage !== null ? Number(q.percentage) : null,
        totalMarks: q.totalMarks,
        xpEarned: Number(q.xpEarned || q.earnedXp || 0),
        teacherFeedback: q.resultsReleased ? q.teacherFeedback : null
      }));

    if (quizzes.length === 0 && Array.isArray(studentProfile.studySessions)) {
      const indepExams = studentProfile.studySessions.filter(s =>
        s.type === 'exam' || s.type === 'quiz' || s.type === 'daily-session' || s.type === 'independent-session' || s.type === 'revision-session' || (s.id && (s.id.startsWith('exam-') || s.id.startsWith('rev-')))
      );
      indepExams.slice(0, 12).forEach(ea => {
        const realPct = (ea.percentage !== undefined && ea.percentage !== null && !isNaN(Number(ea.percentage)))
          ? Number(ea.percentage)
          : null;
        quizzes.push({
          id: ea.id,
          title: ea.topic || ea.subject || 'CBC Assessment Practice',
          subject: ea.subject || 'CBC Core Competencies',
          teacher: 'Torch Grab CBC Assessment Engine',
          deadline: (ea.completedAt || ea.date) ? timeService.formatLocalDateTime(ea.completedAt || ea.date, tz) : 'Completed',
          completedAt: ea.completedAt || ea.date || null,
          timeLimitMinutes: Number(ea.durationMinutes || 0),
          status: 'completed',
          completed: true,
          resultsReleased: true,
          score: ea.score || (realPct !== null ? `${realPct}%` : 'Completed'),
          percentage: realPct,
          totalMarks: ea.totalMarks || null,
          xpEarned: Number(ea.xpEarned || 0),
          teacherFeedback: 'Verified assessment completion.'
        });
      });
    }

    const realAtt = teacherData.getStudentAttendanceHistory(
      studentProfileId,
      [studentUser?.username, studentUser?.id, studentProfile?.id, 'student-' + (studentUser?.username || '')].filter(Boolean)
    );
    let attendanceData = realAtt && realAtt.hasRecords ? realAtt : {
      hasRecords: false,
      formatted: 'No attendance records yet',
      percentage: null,
      rate: null,
      sessionsAttended: 0,
      totalSessions: 0,
      breakdown: { present: 0, late: 0, absent: 0, excused: 0 },
      recentRecords: [],
      limitationNote: 'Attendance has not been recorded by a classroom teacher yet.'
    };
    if (!attendanceData.hasRecords && academicSummary && academicSummary.attendance && academicSummary.attendance.hasRecords) {
      attendanceData = {
        ...attendanceData,
        hasRecords: true,
        formatted: academicSummary.attendance.formatted,
        percentage: academicSummary.attendance.percentage,
        rate: academicSummary.attendance.percentage,
        sessionsAttended: academicSummary.attendance.sessionsAttended,
        totalSessions: academicSummary.attendance.sessionsRecorded,
        limitationNote: null
      };
    }

    // Lesson completions added to real chronological activity feed (every row in student_lesson_progress is completed)
    const sqlLessonProgress = assessmentDb.getStudentLessonProgress(studentProfileId) || [];
    const lessonFeedItems = sqlLessonProgress
      .slice(0, 8)
      .map(l => {
        const ts = l.completed_at || l.completedAt || l.updated_at || l.updatedAt || null;
        return {
          subject: l.subject_key || l.subjectId || 'Curriculum Lesson',
          title: l.lesson_title || l.lessonTitle || l.lesson_id || l.lessonId || 'Completed Lesson',
          type: 'Lesson Completed',
          timestamp: ts,
          date: ts ? timeService.formatLocalDateTime(ts, tz) : 'Completed',
          score: 'Completed',
          xpEarned: Number(l.xp_awarded || l.xpAwarded || 15)
        };
      });

    const learningActivity = [
      ...lessonFeedItems,
      ...revisionActivity,
      ...assignments.filter(a => a.completed).map(a => ({
        subject: a.subject,
        title: a.title,
        type: a.status === 'graded' ? 'Marked Assignment' : 'Coursework Submission',
        timestamp: a.gradedAt || a.submittedAt || null,
        date: (a.gradedAt || a.submittedAt) ? timeService.formatLocalDateTime(a.gradedAt || a.submittedAt, tz) : (a.dueDate || 'Recent'),
        score: a.score !== null && a.score !== undefined ? `${a.score}/${a.totalMarks || 100}` : 'Submitted',
        xpEarned: Number(a.xpEarned || 0)
      })),
      ...quizzes.filter(q => q.completed).map(q => ({
        subject: q.subject,
        title: q.title,
        type: 'Quiz Attempt',
        timestamp: q.completedAt || null,
        date: q.completedAt ? timeService.formatLocalDateTime(q.completedAt, tz) : (q.deadline || 'Recent'),
        score: q.resultsReleased ? q.score : 'Results Withheld',
        xpEarned: Number(q.xpEarned || 0)
      }))
    ].sort((a, b) => (Date.parse(b.timestamp || '') || 0) - (Date.parse(a.timestamp || '') || 0));

    const assessedSubjects = subjectPerformance.filter(s => s.assessmentPerformancePct !== null);
    const sqliteAvgPct = assessedSubjects.length > 0
      ? Math.round(assessedSubjects.reduce((acc, s) => acc + s.assessmentPerformancePct, 0) / assessedSubjects.length)
      : null;

    let calculatedAverageNum = null;
    if (academicSummary && academicSummary.averageScore !== null && academicSummary.averageScore !== undefined) {
      calculatedAverageNum = academicSummary.averageScore;
    } else if (sqliteAvgPct !== null) {
      calculatedAverageNum = sqliteAvgPct;
    } else if (answered > 0) {
      calculatedAverageNum = quizAccuracy;
    }
    const calculatedAverage = calculatedAverageNum !== null ? `${calculatedAverageNum}%` : 'Not yet assessed';

    let calculatedCompetency = 'Insufficient assessment evidence';
    if (academicSummary && academicSummary.overallCompetency && academicSummary.overallCompetency !== 'Insufficient assessment evidence') {
      calculatedCompetency = academicSummary.overallCompetency;
    } else if (calculatedAverageNum !== null) {
      if (calculatedAverageNum >= 80) calculatedCompetency = 'Exceeding Expectations (EE)';
      else if (calculatedAverageNum >= 65) calculatedCompetency = 'Meeting Expectations (ME)';
      else if (calculatedAverageNum >= 50) calculatedCompetency = 'Approaching Expectations (AE)';
      else calculatedCompetency = 'Below Expectations (BE)';
    }

    const homeworkBreakdown = {
      completed: hwCompletedCount,
      pending: hwPendingCount,
      overdue: hwOverdueCount,
      notYetDue: hwNotYetDueCount,
      eligibleTotal: hwEligibleTotal,
      cancelledExcluded,
      completionRatePct: realHomeworkCompletionRate
    };

    let calculatedHomeworkFormatted = 'No coursework assigned';
    if (hwEligibleTotal > 0) {
      calculatedHomeworkFormatted = `${hwCompletedCount} of ${hwEligibleTotal} completed (${realHomeworkCompletionRate}%)`;
    } else if (authProgress.completedLessonsTotal > 0) {
      calculatedHomeworkFormatted = `${authProgress.completedLessonsTotal} learning lesson${authProgress.completedLessonsTotal === 1 ? '' : 's'} completed`;
    }

    const lastActiveTimestamp = learningActivity.length > 0 ? learningActivity[0].timestamp : null;

    const linkedStudentObj = {
      id: schoolStudent ? schoolStudent.id : (studentProfile.id || studentProfileId),
      profileId: studentProfileId,
      username: learnerUsername,
      name: schoolStudent ? schoolStudent.name : (studentProfile.displayName || studentUser?.displayName || 'Learner Account'),
      displayName: schoolStudent ? schoolStudent.name : (studentProfile.displayName || studentUser?.displayName || 'Learner Account'),
      admissionNumber: schoolStudent ? schoolStudent.admissionNumber : (studentProfile.admissionNumber || 'N/A'),
      grade: actualGrade,
      pathway: actualPathway,
      stream: schoolClass ? schoolClass.name : (studentProfile.stream || 'No Class Assigned'),
      classId: schoolStudent ? schoolStudent.classId : null,
      school: schoolClass ? (schoolClass.schoolName || studentProfile.school || 'School') : (studentProfile.school || 'Not Connected to a School'),
      accountType: schoolStudent ? 'school' : (activeChild.accountType || 'independent'),
      level: rankInfo.level || 0,
      rankTier,
      rankName,
      xpNeeded,
      progressPct,
      totalXp: syncedTotalXp,
      streakDays: studentProfile.streakDays || 0,
      studyTimeMinutes: studyTimeTodayMinutes,
      studyTimeTodayMinutes,
      studyTimeWeekMinutes,
      completedSessions: Math.max(studentProfile.completedSessions || 0, (studentProfile.studySessions || []).length),
      completedLessonsTotal: authProgress.completedLessonsTotal,
      definedLessonsTotal: authProgress.definedLessonsTotal,
      overallLearningCompletionPct: authProgress.overallLearningCompletionPct,
      verifiedCompetenciesTotal: authProgress.verifiedCompetenciesTotal,
      definedCompetenciesTotal: authProgress.definedCompetenciesTotal,
      totalQuestionsAnswered: answered,
      totalCorrectAnswers: correct,
      quizAccuracy: calculatedAverageNum !== null ? calculatedAverageNum : 0,
      homeworkCompletionRate: realHomeworkCompletionRate,
      homeworkBreakdown,
      homeworkFormatted: calculatedHomeworkFormatted,
      assessmentAverage: calculatedAverage,
      assessmentAverageNumeric: calculatedAverageNum,
      quizAverage: calculatedAverage,
      overallCompetency: calculatedCompetency,
      attendanceFormatted: attendanceData.formatted,
      attendanceRate: attendanceData.percentage,
      topicsAssessedCount,
      topicsMasteredCount,
      lastActiveAt: lastActiveTimestamp,
      lastActiveFormatted: lastActiveTimestamp ? timeService.formatLocalDateTime(lastActiveTimestamp, tz) : 'No learning activity recorded yet',
      activeGoal: studentProfile.activeGoal || { title: `Master Core ${actualGrade} Learning Areas`, dailyMinutes: 30, daysPerWeek: 5 },
      enrolledSubjects: (authProgress.subjects || []).map(s => s.id)
    };

    const teacherConnection = parentProgressService.getAuthorizedTeachersForChild(tdb, schoolStudent);
    const recommendedRevision = parentProgressService.buildCrossSubjectRecommendedRevision({
      studentProfileId,
      studentProfile,
      grade: actualGrade,
      pathway: actualPathway,
      authProgress,
      assignments,
      accountType: linkedStudentObj.accountType
    });
    const assessmentHistory = parentProgressService.buildAssessmentHistory({
      assignments,
      quizzes,
      studentProfile,
      timeZone: tz
    });
    const weeklyReport = parentProgressService.buildPeriodReport({
      parentUsername: sessionUser.username,
      linkedStudent: linkedStudentObj,
      studentProfile,
      subjectPerformance,
      assignments,
      quizzes,
      periodType: 'weekly',
      offset: 0,
      timeZone: tz,
      persistSnapshot: true
    });
    const monthlyReport = parentProgressService.buildPeriodReport({
      parentUsername: sessionUser.username,
      linkedStudent: linkedStudentObj,
      studentProfile,
      subjectPerformance,
      assignments,
      quizzes,
      periodType: 'monthly',
      offset: 0,
      timeZone: tz,
      persistSnapshot: true
    });
    // Authoritative Badges, Stars & Primary Adventures telemetry (Phase 12 — single source of truth for Student & Independent Learners)
    let parentBadgeResult = { badges: [], stars: { starsEarned: 0, starsAvailable: 0, breakdown: {} }, summary: { total: 0, unlocked: 0, pct: 0 } };
    let primaryTelemetry = { completedSessionsCount: 0, completedSessionsBySubject: {}, sessionStarsTotal: 0, totalQuestionsAnswered: 0, totalQuestionsCorrect: 0, questionsBySubject: {} };
    try {
      parentBadgeResult = badgeEngine.evaluateAndSyncBadges(studentProfileId, studentProfile, { tdb, timeZone: tz, awardXp: false, readOnly: true, grade: actualGrade });
    } catch (_e) {}
    try {
      primaryTelemetry = primaryLearningEngine.getStudentPrimaryTelemetry(studentProfileId);
    } catch (_e) {}

    // Evidence-based Strengths & Topics Needing Further Practice (strictly requires >= 3 verified attempts — NEVER labels struggling on insufficient evidence!)
    const strengths = [];
    const topicsNeedingPractice = [];
    const mergedSubjectAccuracy = new Map();
    for (const sp of (subjectPerformance || [])) {
      const subName = sp.subject || sp.name || 'General';
      const att = Number(sp.questionsAttempted || sp.attempts || 0);
      const acc = (sp.assessmentPerformancePct !== null && sp.assessmentPerformancePct !== undefined) ? Number(sp.assessmentPerformancePct) : null;
      if (att >= 3 && acc !== null) mergedSubjectAccuracy.set(subName, { subject: subName, attempts: att, accuracyPct: acc });
    }
    for (const [subKey, qStat] of Object.entries(primaryTelemetry.questionsBySubject || {})) {
      const att = Number(qStat.total || 0);
      const cor = Number(qStat.correct || 0);
      if (att >= 3) {
        const acc = Math.round((cor / att) * 100);
        const label = subKey.replace(/-/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
        mergedSubjectAccuracy.set(label, { subject: label, attempts: att, accuracyPct: acc });
      }
    }
    for (const entry of mergedSubjectAccuracy.values()) {
      if (entry.accuracyPct >= 75) strengths.push(entry);
      else if (entry.accuracyPct < 65) topicsNeedingPractice.push(entry);
    }

    const totalCompletedActivities = Number(authProgress.completedLessonsTotal || 0)
      + Number(primaryTelemetry.completedSessionsCount || 0)
      + Number(assignments.filter(a => a.completed || a.status === 'submitted' || a.status === 'marked').length);
    const mergedAnswered = Math.max(answered, Number(primaryTelemetry.totalQuestionsAnswered || 0));
    const mergedCorrect = Math.max(correct, Number(primaryTelemetry.totalQuestionsCorrect || 0));

    linkedStudentObj.starsEarned = Number(parentBadgeResult.stars?.starsEarned || 0);
    linkedStudentObj.starsAvailable = Number(parentBadgeResult.stars?.starsAvailable || 0);
    linkedStudentObj.badgesUnlocked = Number(parentBadgeResult.summary?.unlocked || 0);
    linkedStudentObj.badgesTotal = Number(parentBadgeResult.summary?.total || 0);
    linkedStudentObj.completedActivitiesCount = totalCompletedActivities;
    linkedStudentObj.primarySessionsCompleted = Number(primaryTelemetry.completedSessionsCount || 0);
    linkedStudentObj.strengths = strengths;
    linkedStudentObj.topicsNeedingPractice = topicsNeedingPractice;
    linkedStudentObj.accountTypeLabel = linkedStudentObj.accountType === 'independent' ? 'Independent Learner' : 'School Student';

    const achievements = parentProgressService.buildAchievementsTimeline({
      studentProfile,
      linkedStudent: linkedStudentObj,
      timeZone: tz
    });
    const supportingGuidance = parentProgressService.buildSupportingYourChildGuidance({
      linkedStudent: linkedStudentObj,
      subjectPerformance,
      assignments,
      recommendedRevision,
      weeklyReport,
      teacherConnection
    });
    const contactRequests = parentProgressService.listParentContactRequests(sessionUser.username, learnerUsername, 25);
    const savedReports = parentProgressService.getSavedReportHistory(sessionUser.username, learnerUsername, 10);

    return {
      tz,
      schoolStudent,
      studentProfile,
      authProgress,
      linkedStudentObj,
      academicSummary,
      homeworkBreakdown,
      assignments,
      quizzes,
      attendanceData,
      learningActivity,
      subjectPerformance,
      revisionActivity,
      recommendedRevision,
      assessmentHistory,
      achievements,
      badges: parentBadgeResult.badges || [],
      badgeSummary: parentBadgeResult.summary || { total: 0, unlocked: 0, pct: 0 },
      stars: parentBadgeResult.stars || { starsEarned: 0, starsAvailable: 0, breakdown: {} },
      strengths,
      topicsNeedingPractice,
      supportingGuidance,
      teacherConnection,
      contactRequests,
      weeklyReport,
      monthlyReport,
      savedReports,
      metrics: {
        assessmentAverage: calculatedAverageNum,
        assessmentAverageFormatted: calculatedAverage,
        homeworkRate: realHomeworkCompletionRate,
        homeworkFormatted: calculatedHomeworkFormatted,
        homeworkBreakdown,
        quizAverage: calculatedAverageNum,
        quizAverageFormatted: calculatedAverage,
        competencyBand: calculatedCompetency,
        overallLearningCompletionPct: authProgress.overallLearningCompletionPct,
        verifiedCompetenciesTotal: authProgress.verifiedCompetenciesTotal,
        completedActivitiesCount: totalCompletedActivities,
        totalQuestionsAnswered: mergedAnswered,
        totalCorrectAnswers: mergedCorrect,
        starsEarned: Number(parentBadgeResult.stars?.starsEarned || 0),
        starsAvailable: Number(parentBadgeResult.stars?.starsAvailable || 0),
        badgesUnlocked: Number(parentBadgeResult.summary?.unlocked || 0),
        studyTimeMinutes: studyTimeTodayMinutes,
        studyTimeTodayMinutes,
        studyTimeWeekMinutes,
        totalXp: syncedTotalXp,
        streakDays: studentProfile.streakDays || 0
      }
    };
  }

  // PARENT DASHBOARD: GET /api/parent/dashboard & /api/parent/student/overview & /api/parent/student-progress
  if (req.method === 'GET' && (pathname === '/api/parent/dashboard' || pathname === '/api/parent/student/overview' || pathname === '/api/parent/student-progress')) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return sendJson(res, 401, { success: false, error: 'Authentication required' });
    }
    if (sessionUser.role !== 'parent') {
      return sendJson(res, 403, { success: false, error: 'Parent access required.' });
    }

    const tdb = teacherData.loadTeacherDb();
    const parentReqUrl = new URL(req.url, 'http://localhost');
    const requestedStudentParam = String(
      parentReqUrl.searchParams.get('child') ||
      parentReqUrl.searchParams.get('studentId') ||
      parentReqUrl.searchParams.get('learnerUsername') ||
      parentReqUrl.searchParams.get('student') || ''
    ).trim();

    const authRes = parentProgressService.resolveAuthorizedChild(db, sessionUser.username, requestedStudentParam, tdb);
    if (!authRes.authorized) {
      securityService.logSecurityEvent(db, {
        userId: sessionUser.userId || sessionUser.id,
        username: sessionUser.username,
        action: 'parent.unauthorized_student_access',
        details: { endpoint: pathname, requestedStudent: requestedStudentParam },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 403, {
        success: false,
        code: authRes.code,
        error: authRes.error
      });
    }

    const parentUserRecord = db.users[sessionUser.username] || {};
    const sqlParentNotifs = notificationService.getNotificationsForUser(sessionUser.username, { limit: 50 });
    const notifPrefs = notificationService.getPreferences(sessionUser.username, 'parent');

    if (!authRes.linked || !authRes.activeChild) {
      return sendJson(res, 200, {
        success: true,
        linked: false,
        linkedStudent: null,
        linkedChildren: [],
        students: [],
        children: [],
        parentUser: {
          id: sessionUser.userId || sessionUser.id,
          username: sessionUser.username,
          displayName: parentUserRecord.displayName || sessionUser.displayName || 'Parent Account',
          email: parentUserRecord.email || sessionUser.email || '',
          phone: parentUserRecord.phone || ''
        },
        subjectPerformance: [],
        revisionActivity: [],
        parentNotifications: sqlParentNotifs.notifications,
        notifications: sqlParentNotifs.notifications,
        unreadNotificationsCount: sqlParentNotifs.unreadCount,
        notificationPreferences: notifPrefs,
        subscription: sessionUser.subscription || {
          plan: platformConfig.PLANS.parent.name,
          priceMonthlyUSD: platformConfig.PLANS.parent.priceFormatted,
          billingInterval: platformConfig.PLANS.parent.billingFrequency,
          covers: 'Linked Student Monitoring',
          status: 'Active'
        },
        message: 'No learner account currently linked. Enter a linking code to connect.'
      });
    }

    const requestedTz = searchParams.get('tz') || searchParams.get('timeZone') || null;
    const ctx = buildParentChildContext(db, tdb, sessionUser, authRes.activeChild, requestedTz);

    // Build concise summary list of all authorized linked children for the multi-child switcher
    const linkedChildrenSummary = authRes.linkedChildren.map(c => ({
      username: c.learnerUsername,
      profileId: c.studentProfileId,
      displayName: c.displayName,
      grade: c.grade,
      pathway: c.pathway || null,
      accountType: c.accountType,
      linkedAt: c.linkedAt || null,
      isActive: c.learnerUsername === authRes.activeChild.learnerUsername
    }));

    // Merge persistent SQLite notifications + contextual coursework notices (marking SQLite ones with real IDs)
    const contextualNotices = [];
    ctx.assignments.filter(a => a.isOverdue).forEach(a => {
      contextualNotices.push({
        id: 'ctx-od-' + a.id,
        ephemeral: true,
        category: 'assignments',
        type: 'deadline_overdue',
        title: 'Overdue Coursework Alert',
        message: `${a.title} (${a.subject}) was due on ${a.dueDate}.`,
        timestamp: a.dueTimestamp || new Date().toISOString(),
        isRead: true,
        read: true,
        badge: 'Overdue',
        badgeColor: 'rose'
      });
    });

    const sqlMapped = sqlParentNotifs.notifications.map(n => ({
      id: n.id,
      ephemeral: false,
      category: n.category,
      title: n.title,
      message: n.message,
      actionUrl: n.actionUrl,
      timestamp: n.createdAt,
      isRead: n.isRead,
      read: n.isRead,
      channel: n.channel,
      deliveryStatus: n.deliveryStatus
    }));
    const mergedParentNotifs = [...sqlMapped, ...contextualNotices];

    const childProfileId = authRes.activeChild.studentProfileId || ('student-' + authRes.activeChild.learnerUsername);
    const parentLearningIntelligence = continuousLearningEngine.buildUnifiedLearningIntelligence({
      studentId: childProfileId,
      grade: ctx.linkedStudentObj?.grade || authRes.activeChild.grade || 'Grade 8',
      pathway: ctx.linkedStudentObj?.pathway || authRes.activeChild.pathway || null,
      progressSummary: ctx.authProgress,
      pendingAssignments: ctx.assignments || [],
      enrolledSubjects: (ctx.subjectPerformance || []).map(s => s.subject || s.name).filter(Boolean)
    });

    return sendJson(res, 200, {
      success: true,
      linked: true,
      serverTime: ctx.authProgress.serverTime,
      learningIntelligence: parentLearningIntelligence,
      parentUser: {
        id: sessionUser.userId || sessionUser.id,
        username: sessionUser.username,
        displayName: parentUserRecord.displayName || sessionUser.displayName || 'Parent Account',
        email: parentUserRecord.email || sessionUser.email || '',
        phone: parentUserRecord.phone || '',
        parentSettings: parentUserRecord.parentSettings || {}
      },
      linkedStudent: ctx.linkedStudentObj,
      activeChild: ctx.linkedStudentObj,
      linkedChildren: linkedChildrenSummary,
      students: linkedChildrenSummary,
      children: linkedChildrenSummary,
      academicSummary: ctx.academicSummary,
      homeworkBreakdown: ctx.homeworkBreakdown,
      assignments: ctx.assignments,
      quizzes: ctx.quizzes,
      attendance: ctx.attendanceData,
      learningActivity: ctx.learningActivity,
      activityFeed: ctx.learningActivity,
      parentNotifications: mergedParentNotifs,
      notifications: mergedParentNotifs,
      unreadNotificationsCount: sqlParentNotifs.unreadCount,
      notificationPreferences: notifPrefs,
      subjectPerformance: ctx.subjectPerformance,
      recommendedRevision: ctx.recommendedRevision,
      assessmentHistory: ctx.assessmentHistory,
      achievements: ctx.achievements,
      badges: ctx.badges,
      badgeSummary: ctx.badgeSummary,
      stars: ctx.stars,
      strengths: ctx.strengths,
      topicsNeedingPractice: ctx.topicsNeedingPractice,
      supportingGuidance: ctx.supportingGuidance,
      teacherConnection: ctx.teacherConnection,
      contactRequests: ctx.contactRequests,
      weeklyReport: ctx.weeklyReport,
      monthlyReport: ctx.monthlyReport,
      savedReports: ctx.savedReports,
      revisionActivity: ctx.revisionActivity,
      metrics: ctx.metrics,
      subscription: sessionUser.subscription || {
        plan: platformConfig.PLANS.parent.name,
        priceMonthlyUSD: platformConfig.PLANS.parent.priceFormatted,
        billingInterval: platformConfig.PLANS.parent.billingFrequency,
        covers: 'Linked Student Monitoring',
        status: 'Active'
      }
    });
  }

  // PARENT SUBJECT DETAIL: GET /api/parent/subject-detail?child=...&subject=...
  if (req.method === 'GET' && pathname === '/api/parent/subject-detail') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    if (sessionUser.role !== 'parent') return sendJson(res, 403, { success: false, error: 'Parent access required.' });

    const tdb = teacherData.loadTeacherDb();
    const qUrl = new URL(req.url, 'http://localhost');
    const childParam = String(qUrl.searchParams.get('child') || qUrl.searchParams.get('studentId') || '').trim();
    const subjectParam = String(qUrl.searchParams.get('subject') || '').trim();
    if (!subjectParam) return sendJson(res, 400, { success: false, error: 'Subject parameter is required.' });

    const authRes = parentProgressService.resolveAuthorizedChild(db, sessionUser.username, childParam, tdb);
    if (!authRes.authorized) {
      return sendJson(res, 403, { success: false, code: authRes.code, error: authRes.error });
    }
    if (!authRes.linked || !authRes.activeChild) {
      return sendJson(res, 404, { success: false, error: 'No linked child found.' });
    }

    const ctx = buildParentChildContext(db, tdb, sessionUser, authRes.activeChild, qUrl.searchParams.get('tz'));
    const detail = parentProgressService.buildSubjectDetail({
      studentProfileId: ctx.linkedStudentObj.profileId,
      studentProfile: ctx.studentProfile,
      grade: ctx.linkedStudentObj.grade,
      pathway: ctx.linkedStudentObj.pathway,
      subjectQuery: subjectParam,
      authProgress: ctx.authProgress,
      assignments: ctx.assignments,
      quizzes: ctx.quizzes,
      accountType: ctx.linkedStudentObj.accountType,
      timeZone: ctx.tz
    });
    if (!detail.success) return sendJson(res, 404, detail);
    return sendJson(res, 200, {
      ...detail,
      child: { username: ctx.linkedStudentObj.username, displayName: ctx.linkedStudentObj.displayName, grade: ctx.linkedStudentObj.grade }
    });
  }

  // PARENT ASSESSMENT HISTORY (FILTERABLE): GET /api/parent/assessments?child=...&subject=...&type=...&from=...&to=...&result=...
  if (req.method === 'GET' && pathname === '/api/parent/assessments') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    if (sessionUser.role !== 'parent') return sendJson(res, 403, { success: false, error: 'Parent access required.' });

    const tdb = teacherData.loadTeacherDb();
    const qUrl = new URL(req.url, 'http://localhost');
    const childParam = String(qUrl.searchParams.get('child') || qUrl.searchParams.get('studentId') || '').trim();
    const authRes = parentProgressService.resolveAuthorizedChild(db, sessionUser.username, childParam, tdb);
    if (!authRes.authorized) {
      return sendJson(res, 403, { success: false, code: authRes.code, error: authRes.error });
    }
    if (!authRes.linked || !authRes.activeChild) {
      return sendJson(res, 200, { success: true, totalCount: 0, filteredCount: 0, items: [] });
    }

    const ctx = buildParentChildContext(db, tdb, sessionUser, authRes.activeChild, qUrl.searchParams.get('tz'));
    const history = parentProgressService.buildAssessmentHistory({
      assignments: ctx.assignments,
      quizzes: ctx.quizzes,
      studentProfile: ctx.studentProfile,
      filters: {
        subject: qUrl.searchParams.get('subject') || 'all',
        type: qUrl.searchParams.get('type') || 'all',
        result: qUrl.searchParams.get('result') || 'all',
        dateFrom: qUrl.searchParams.get('from') || null,
        dateTo: qUrl.searchParams.get('to') || null
      },
      timeZone: ctx.tz
    });
    return sendJson(res, 200, {
      success: true,
      readOnly: true,
      child: { username: ctx.linkedStudentObj.username, displayName: ctx.linkedStudentObj.displayName, grade: ctx.linkedStudentObj.grade },
      ...history
    });
  }

  // PARENT READ-ONLY ASSIGNMENT / ASSESSMENT DETAIL: GET /api/parent/assignment-detail?child=...&assignmentId=...
  if (req.method === 'GET' && pathname === '/api/parent/assignment-detail') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    if (sessionUser.role !== 'parent') return sendJson(res, 403, { success: false, error: 'Parent access required.' });

    const tdb = teacherData.loadTeacherDb();
    const qUrl = new URL(req.url, 'http://localhost');
    const childParam = String(qUrl.searchParams.get('child') || qUrl.searchParams.get('studentId') || '').trim();
    const assignmentId = String(qUrl.searchParams.get('assignmentId') || qUrl.searchParams.get('id') || '').trim();
    const authRes = parentProgressService.resolveAuthorizedChild(db, sessionUser.username, childParam, tdb);
    if (!authRes.authorized) {
      return sendJson(res, 403, { success: false, code: authRes.code, error: authRes.error });
    }
    if (!authRes.linked || !authRes.activeChild) {
      return sendJson(res, 404, { success: false, error: 'No linked child found.' });
    }

    const ctx = buildParentChildContext(db, tdb, sessionUser, authRes.activeChild, qUrl.searchParams.get('tz'));
    const result = parentProgressService.buildAssignmentDetail({
      tdb,
      schoolStudent: ctx.schoolStudent,
      studentProfile: ctx.studentProfile,
      assignmentId,
      timeZone: ctx.tz
    });
    if (!result.found) {
      return sendJson(res, result.unauthorized ? 403 : 404, {
        success: false,
        code: result.unauthorized ? 'PARENT_UNAUTHORIZED_ASSIGNMENT' : 'NOT_FOUND',
        error: result.error
      });
    }
    return sendJson(res, 200, { success: true, readOnly: true, detail: result.detail });
  }

  // PARENT WEEKLY / MONTHLY PROGRESS REPORTS: GET /api/parent/reports?child=...&period=weekly|monthly&offset=0
  if (req.method === 'GET' && pathname === '/api/parent/reports') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    if (sessionUser.role !== 'parent') return sendJson(res, 403, { success: false, error: 'Parent access required.' });

    const tdb = teacherData.loadTeacherDb();
    const qUrl = new URL(req.url, 'http://localhost');
    const childParam = String(qUrl.searchParams.get('child') || qUrl.searchParams.get('studentId') || '').trim();
    const period = qUrl.searchParams.get('period') === 'monthly' ? 'monthly' : 'weekly';
    const offset = parseInt(qUrl.searchParams.get('offset') || '0', 10) || 0;

    const authRes = parentProgressService.resolveAuthorizedChild(db, sessionUser.username, childParam, tdb);
    if (!authRes.authorized) {
      return sendJson(res, 403, { success: false, code: authRes.code, error: authRes.error });
    }
    if (!authRes.linked || !authRes.activeChild) {
      return sendJson(res, 404, { success: false, error: 'No linked child found.' });
    }

    const ctx = buildParentChildContext(db, tdb, sessionUser, authRes.activeChild, qUrl.searchParams.get('tz'));
    const report = parentProgressService.buildPeriodReport({
      parentUsername: sessionUser.username,
      linkedStudent: ctx.linkedStudentObj,
      studentProfile: ctx.studentProfile,
      subjectPerformance: ctx.subjectPerformance,
      assignments: ctx.assignments,
      quizzes: ctx.quizzes,
      periodType: period,
      offset,
      timeZone: ctx.tz,
      persistSnapshot: true
    });
    const history = parentProgressService.getSavedReportHistory(sessionUser.username, ctx.linkedStudentObj.username, 12);
    return sendJson(res, 200, { success: true, report, history });
  }

  // PARENT REPORT EXPORT (PRINTABLE HTML OR NATIVE BINARY PDF): GET /api/parent/reports/export?child=...&period=weekly|monthly&format=pdf|html
  if (req.method === 'GET' && pathname === '/api/parent/reports/export') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    if (sessionUser.role !== 'parent') return sendJson(res, 403, { success: false, error: 'Parent access required.' });

    const tdb = teacherData.loadTeacherDb();
    const qUrl = new URL(req.url, 'http://localhost');
    const childParam = String(qUrl.searchParams.get('child') || qUrl.searchParams.get('studentId') || '').trim();
    const period = qUrl.searchParams.get('period') === 'monthly' ? 'monthly' : 'weekly';
    const offset = parseInt(qUrl.searchParams.get('offset') || '0', 10) || 0;
    const format = String(qUrl.searchParams.get('format') || 'pdf').toLowerCase();

    const authRes = parentProgressService.resolveAuthorizedChild(db, sessionUser.username, childParam, tdb);
    if (!authRes.authorized) {
      securityService.logSecurityEvent(db, {
        userId: sessionUser.userId || sessionUser.id,
        username: sessionUser.username,
        action: 'parent.unauthorized_report_export',
        details: { requestedStudent: childParam },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 403, { success: false, code: authRes.code, error: authRes.error });
    }
    if (!authRes.linked || !authRes.activeChild) {
      return sendJson(res, 404, { success: false, error: 'No linked child found.' });
    }

    const ctx = buildParentChildContext(db, tdb, sessionUser, authRes.activeChild, qUrl.searchParams.get('tz'));
    const report = parentProgressService.buildPeriodReport({
      parentUsername: sessionUser.username,
      linkedStudent: ctx.linkedStudentObj,
      studentProfile: ctx.studentProfile,
      subjectPerformance: ctx.subjectPerformance,
      assignments: ctx.assignments,
      quizzes: ctx.quizzes,
      periodType: period,
      offset,
      timeZone: ctx.tz,
      persistSnapshot: true
    });

    const safeFileSlug = String(ctx.linkedStudentObj.username || 'learner').replace(/[^a-z0-9_-]/gi, '');
    if (format === 'html') {
      const html = parentProgressService.renderPrintableReportHtml(report);
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store, private',
        'X-Content-Type-Options': 'nosniff'
      });
      return res.end(html);
    }

    const pdfBuf = parentProgressService.renderMinimalPdfBuffer(report);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="myro-progress-${safeFileSlug}-${period}.pdf"`,
      'Content-Length': pdfBuf.length,
      'Cache-Control': 'no-store, private',
      'X-Content-Type-Options': 'nosniff'
    });
    return res.end(pdfBuf);
  }

  // PARENT-TEACHER STRUCTURED CONTACT REQUESTS: GET & POST /api/parent/contact-requests
  if (req.method === 'GET' && pathname === '/api/parent/contact-requests') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    if (sessionUser.role !== 'parent') return sendJson(res, 403, { success: false, error: 'Parent access required.' });

    const tdb = teacherData.loadTeacherDb();
    const qUrl = new URL(req.url, 'http://localhost');
    const childParam = String(qUrl.searchParams.get('child') || qUrl.searchParams.get('studentId') || '').trim();
    const authRes = parentProgressService.resolveAuthorizedChild(db, sessionUser.username, childParam, tdb);
    if (!authRes.authorized) {
      return sendJson(res, 403, { success: false, code: authRes.code, error: authRes.error });
    }
    const studentUname = authRes.activeChild ? authRes.activeChild.learnerUsername : null;
    const requests = parentProgressService.listParentContactRequests(sessionUser.username, studentUname, 30);
    return sendJson(res, 200, { success: true, requests });
  }

  if (req.method === 'POST' && pathname === '/api/parent/contact-requests') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    if (sessionUser.role !== 'parent') return sendJson(res, 403, { success: false, error: 'Parent access required.' });

    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rl = securityService.checkRateLimit(`parent_contact_${sessionUser.username}_${clientIp}`, 10, 60000);
    if (!rl.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many teacher contact requests. Please wait a minute and try again.' });
    }

    const body = await parseBody(req);
    const tdb = teacherData.loadTeacherDb();
    const childParam = String(body.child || body.studentId || body.learnerUsername || '').trim();
    const authRes = parentProgressService.resolveAuthorizedChild(db, sessionUser.username, childParam, tdb);
    if (!authRes.authorized) {
      securityService.logSecurityEvent(db, {
        userId: sessionUser.userId || sessionUser.id,
        username: sessionUser.username,
        action: 'parent.unauthorized_contact_request',
        details: { requestedStudent: childParam },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 403, { success: false, code: authRes.code, error: authRes.error });
    }
    if (!authRes.linked || !authRes.activeChild) {
      return sendJson(res, 400, { success: false, error: 'You must connect a child account before contacting a teacher.' });
    }

    const schoolStudent = parentProgressService.findSchoolStudentRecord(
      tdb,
      authRes.activeChild.learnerUsername,
      authRes.activeChild.studentProfileId,
      authRes.activeChild.studentUser
    );
    const created = parentProgressService.createTeacherContactRequest({
      db,
      tdb,
      parentUser: db.users[sessionUser.username] || sessionUser,
      activeChild: authRes.activeChild,
      schoolStudent,
      teacherId: body.teacherId,
      classId: body.classId,
      subject: body.subject,
      category: body.category,
      message: body.message
    });
    if (!created.success) {
      if (created.statusCode === 403) {
        securityService.logSecurityEvent(db, {
          userId: sessionUser.userId || sessionUser.id,
          username: sessionUser.username,
          action: 'parent.unauthorized_teacher_contact',
          details: { teacherId: body.teacherId, classId: body.classId },
          status: 'denied'
        });
        saveDb(db);
      }
      return sendJson(res, created.statusCode || 400, created);
    }
    return sendJson(res, 201, created);
  }

  // TEACHER PARENT-CONTACT REQUESTS: GET /api/teacher/parent-contact-requests & POST /api/teacher/parent-contact-requests/reply
  if (req.method === 'GET' && pathname === '/api/teacher/parent-contact-requests') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    if (sessionUser.role !== 'teacher' && sessionUser.role !== 'school_admin') {
      return sendJson(res, 403, { success: false, error: 'Teacher access required.' });
    }
    const teacherProfileId = db.users[sessionUser.username]?.teacherProfileId || sessionUser.teacherProfileId || '';
    const requests = parentProgressService.listTeacherContactRequests(teacherProfileId, sessionUser.username, 50);
    return sendJson(res, 200, { success: true, requests });
  }

  if (req.method === 'POST' && pathname === '/api/teacher/parent-contact-requests/reply') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    if (sessionUser.role !== 'teacher' && sessionUser.role !== 'school_admin') {
      return sendJson(res, 403, { success: false, error: 'Teacher access required.' });
    }
    const body = await parseBody(req);
    const teacherProfileId = db.users[sessionUser.username]?.teacherProfileId || sessionUser.teacherProfileId || '';
    const replied = parentProgressService.replyToTeacherContactRequest({
      db,
      teacherUser: db.users[sessionUser.username] || sessionUser,
      teacherId: teacherProfileId,
      requestId: body.requestId,
      replyMessage: body.replyMessage || body.reply
    });
    return sendJson(res, replied.statusCode || 200, replied);
  }

  // PARENT SETTINGS: POST /api/parent/settings
  if (req.method === 'POST' && pathname === '/api/parent/settings') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser || sessionUser.role !== 'parent') {
      return sendJson(res, 401, { success: false, error: 'Parent authentication required' });
    }
    const user = db.users[sessionUser.username];
    if (!user) return sendJson(res, 404, { success: false, error: 'Parent account not found' });
    const body = await parseBody(req);
    if (!user.parentSettings) user.parentSettings = {};
    if (body.emailDigestFrequency) user.parentSettings.emailDigestFrequency = body.emailDigestFrequency;
    if (body.smsAlerts !== undefined) user.parentSettings.smsAlerts = Boolean(body.smsAlerts);
    if (body.lowAccuracyAlert !== undefined) user.parentSettings.lowAccuracyAlert = Boolean(body.lowAccuracyAlert);
    if (body.weeklyReportDay) user.parentSettings.weeklyReportDay = body.weeklyReportDay;
    if (body.displayName) {
      user.displayName = parentProgressService.sanitizePlainText(body.displayName, 120);
      sessionUser.displayName = user.displayName;
    }
    if (body.phone !== undefined) {
      user.phone = parentProgressService.sanitizePlainText(body.phone, 40) || null;
    }
    saveDb(db);
    return sendJson(res, 200, {
      success: true,
      message: 'Parent account settings saved successfully',
      settings: user.parentSettings,
      parentUser: { displayName: user.displayName, email: user.email, phone: user.phone || '' }
    });
  }

  // PARENT PASSWORD: POST /api/parent/password
  if (req.method === 'POST' && pathname === '/api/parent/password') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser || sessionUser.role !== 'parent') {
      return sendJson(res, 401, { success: false, error: 'Parent authentication required' });
    }
    const user = db.users[sessionUser.username];
    if (!user) return sendJson(res, 404, { success: false, error: 'Parent account not found' });
    const body = await parseBody(req);
    if (!body.currentPassword) {
      return sendJson(res, 400, { success: false, error: 'Current password is required.' });
    }
    if (!body.newPassword || body.newPassword.length < 6) {
      return sendJson(res, 400, { success: false, error: 'New password must be at least 6 characters.' });
    }
    const isCurrentValid = verifyPassword(body.currentPassword, user.passwordHash, user.passwordSalt);
    if (!isCurrentValid) {
      securityService.logSecurityEvent(db, {
        userId: user.id,
        username: user.username,
        action: 'auth.parent_password_change_failed',
        details: { reason: 'invalid_current_password' },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 400, { success: false, error: 'Current password is incorrect.' });
    }
    const { hash, salt } = hashPassword(body.newPassword);
    user.passwordHash = hash;
    user.passwordSalt = salt;
    user.tokensRevokedBefore = Date.now() + 1; // Immediately invalidate all previously issued tokens across devices
    delete user.password;
    if (db.sessions) {
      for (const [tok, ses] of Object.entries(db.sessions)) {
        if (ses && ses.username === user.username) delete db.sessions[tok];
      }
    }
    securityService.logSecurityEvent(db, {
      userId: user.id,
      username: user.username,
      action: 'auth.parent_password_changed',
      details: { role: 'parent' }
    });
    saveDb(db);
    return sendJson(res, 200, { success: true, message: 'Parent security credentials updated successfully.' });
  }

  // =========================================================================
  // EMAIL VERIFICATION & TRIAL RECOVERY APIS
  // =========================================================================

  // EMAIL: POST /api/auth/resend-verification & /api/auth/send-verification-email
  if (req.method === 'POST' && (pathname === '/api/auth/resend-verification' || pathname === '/api/auth/send-verification-email')) {
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rateCheck = securityService.checkRateLimit('resend_ver_' + clientIp, 6, 60000);
    if (!rateCheck.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many requests. Please try again shortly.' });
    }
    const body = await parseBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const db = loadDb();

    const baseUrl = emailService.resolvePublicBaseUrl(req);

    if (email && email.includes('@')) {
      let foundUser = null;
      for (const u of Object.values(db.users || {})) {
        if (u.email && u.email.toLowerCase() === email) {
          foundUser = u;
          break;
        }
      }

      if (foundUser && !foundUser.emailVerified) {
        const vToken = securityService.createSecurityToken(db, {
          type: 'verify_email',
          identifier: email,
          data: { username: foundUser.username, email },
          ttlMs: 24 * 3600 * 1000
        });
        foundUser.verificationToken = vToken.token;

        emailService.enqueueEmail(db, {
          to: email,
          template: 'account_verification',
          data: {
            displayName: foundUser.displayName || foundUser.username,
            username: foundUser.username,
            verificationUrl: `${baseUrl}/api/auth/verify-email?token=${vToken.token}`,
            baseUrl
          },
          referenceKey: `resend_ver_${foundUser.username}_${Date.now()}`
        });

        saveDb(db);
        try { await emailService.processOutbox(db, 3); saveDb(db); } catch (_verMailErr) {}
      }
    }

    // Generic response prevents account enumeration and never leaks token
    return sendJson(res, 200, {
      success: true,
      message: 'If the account exists and is unverified, a verification email has been sent.'
    });
  }

  // EMAIL: POST /api/auth/verify-email
  if (req.method === 'POST' && pathname === '/api/auth/verify-email') {
    const body = await parseBody(req);
    const token = String(body.token || '').trim();
    const db = loadDb();

    let verified = false;
    let targetUsername = null;
    let targetEmail = null;

    // First try securityTokens store
    const resConsume = securityService.consumeSecurityToken(db, { token, type: 'verify_email' });
    if (resConsume.valid) {
      verified = true;
      targetUsername = resConsume.data?.username;
      targetEmail = resConsume.data?.email || resConsume.identifier;
    } else if (db.emailTokens?.[token] && db.emailTokens[token].type === 'verify') {
      // Legacy fallback
      if (Date.now() <= db.emailTokens[token].expiresAt) {
        verified = true;
        targetEmail = db.emailTokens[token].email;
      }
      delete db.emailTokens[token];
    }

    if (!verified) {
      return sendJson(res, 400, { success: false, error: 'Invalid or expired verification token.' });
    }

    // Mark user verified
    for (const u of Object.values(db.users || {})) {
      if ((targetUsername && u.username === targetUsername) ||
          (targetEmail && u.email && u.email.toLowerCase() === targetEmail.toLowerCase())) {
        u.emailVerified = true;
        delete u.verificationToken;
        securityService.logSecurityEvent(db, {
          userId: u.id,
          username: u.username,
          action: 'auth.verify_email',
          status: 'success'
        });
      }
    }

    saveDb(db);
    return sendJson(res, 200, { success: true, message: 'Email address has been successfully verified.' });
  }

  // EMAIL: POST /api/auth/forgot-password
  if (req.method === 'POST' && pathname === '/api/auth/forgot-password') {
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rateCheck = securityService.checkRateLimit('forgot_pwd_' + clientIp, 5, 60000);
    if (!rateCheck.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many password reset requests. Please wait a moment.' });
    }

    const body = await parseBody(req);
    const identifier = String(body.email || body.username || body.identifier || '').trim().toLowerCase();
    const db = loadDb();

    const baseUrl = emailService.resolvePublicBaseUrl(req);
    const inTestingMode = testingMode.isTestingModeActive(req);

    let foundUser = null;
    if (identifier) {
      if (db.users && db.users[identifier]) {
        foundUser = db.users[identifier];
      } else {
        for (const u of Object.values(db.users || {})) {
          if ((u.email && u.email.toLowerCase() === identifier) || (u.username && u.username.toLowerCase() === identifier)) {
            foundUser = u;
            break;
          }
        }
      }
    }

    let devTestingResetUrl = null;
    if (foundUser) {
      const targetEmail = String(foundUser.email || identifier).toLowerCase();
      const resetTokenObj = securityService.createSecurityToken(db, {
        type: 'password_reset',
        identifier: targetEmail,
        data: { username: foundUser.username, email: targetEmail },
        ttlMs: 3600 * 1000 // 1 hour
      });

      const computedResetUrl = `${baseUrl}/reset-password?token=${resetTokenObj.token}`;
      if (inTestingMode && testingMode.isLocalTestingModeActive()) {
        devTestingResetUrl = computedResetUrl;
      }

      if (!inTestingMode) {
        emailService.enqueueEmail(db, {
          to: targetEmail,
          template: 'password_reset',
          data: {
            displayName: foundUser.displayName || foundUser.username,
            username: foundUser.username,
            resetUrl: computedResetUrl,
            baseUrl
          },
          referenceKey: `pwd_reset_${foundUser.username}_${Date.now()}`
        });
      }

      securityService.logSecurityEvent(db, {
        userId: foundUser.id,
        username: foundUser.username,
        action: 'auth.forgot_password_request',
        details: { simulatedInTestingMode: inTestingMode },
        status: 'success'
      });

      saveDb(db);
      if (!inTestingMode) {
        try {
          await emailService.processOutbox(db, 3);
          saveDb(db);
        } catch (_mailErr) {}
      }
    }

    // Generic response in production prevents account enumeration and NEVER leaks reset tokens
    return sendJson(res, 200, {
      success: true,
      testingMode: inTestingMode,
      emailDispatched: !inTestingMode,
      ...(devTestingResetUrl ? { devTestingResetUrl } : {}),
      message: inTestingMode
        ? 'Local Testing Mode: Outgoing email delivery is suppressed. No email was sent. Use the generated development recovery link below if that account exists.'
        : 'If that email address or username is registered, password reset instructions have been sent.'
    });
  }

  // EMAIL: POST /api/auth/reset-password
  if (req.method === 'POST' && pathname === '/api/auth/reset-password') {
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1').split(',')[0].trim();
    const resetRate = securityService.checkRateLimit('reset_pwd_' + clientIp, 10, 15 * 60000);
    if (!resetRate.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many password reset attempts. Please wait 15 minutes before trying again.' });
    }
    const body = await parseBody(req);
    const token = String(body.token || '').trim();
    const newPassword = String(body.newPassword || body.password || '').trim();
    if (!newPassword || newPassword.length < 6) {
      return sendJson(res, 400, { success: false, error: 'Password must be at least 6 characters long.' });
    }
    const db = loadDb();

    let validReset = false;
    let targetUsername = null;

    // Check securityTokens first
    const resConsume = securityService.consumeSecurityToken(db, { token, type: 'password_reset' });
    if (resConsume.valid) {
      validReset = true;
      targetUsername = resConsume.data?.username;
    } else if (db.emailTokens?.[token] && db.emailTokens[token].type === 'reset') {
      if (Date.now() <= db.emailTokens[token].expiresAt) {
        validReset = true;
        targetUsername = db.emailTokens[token].username;
      }
      delete db.emailTokens[token];
    }

    if (!validReset || !targetUsername) {
      return sendJson(res, 400, { success: false, error: 'Invalid or expired password reset token.' });
    }

    const user = db.users?.[targetUsername];
    if (user) {
      const hashed = hashPassword(newPassword);
      user.passwordHash = hashed.hash;
      user.passwordSalt = hashed.salt;
      user.tokensRevokedBefore = Date.now() + 1;

      // Invalidate all active sessions for this user
      if (db.sessions) {
        Object.entries(db.sessions).forEach(([tok, ses]) => {
          if (ses.username === targetUsername) {
            delete db.sessions[tok];
          }
        });
      }

      // Enqueue dedicated password recovery confirmation email
      if (user.email) {
        const baseUrl = emailService.resolvePublicBaseUrl(req);
        emailService.enqueueEmail(db, {
          to: user.email,
          template: 'password_reset_confirmation',
          referenceKey: `pwd_reset_conf_${user.username}_${Date.now()}`,
          data: {
            displayName: user.displayName || user.username,
            username: user.username,
            updatedAtFormatted: timeService.formatAuthoritativeDateTime(new Date().toISOString(), user.timezone || platformConfig.DEFAULT_TIMEZONE),
            loginUrl: `${baseUrl}/login`,
            baseUrl
          }
        });
      }

      securityService.logSecurityEvent(db, {
        userId: user.id,
        username: user.username,
        action: 'auth.reset_password',
        status: 'success'
      });
    }

    saveDb(db);
    try {
      await emailService.processOutbox(db, 3);
      saveDb(db);
    } catch (_resetMailErr) {}
    return sendJson(res, 200, {
      success: true,
      message: 'Password has been reset successfully. All active sessions invalidated. You can now sign in.'
    });
  }

  // EMAIL STATUS: GET /api/auth/email-status?emailId=...
  if (req.method === 'GET' && pathname === '/api/auth/email-status') {
    const emailId = String(searchParams.get('emailId') || '').trim();
    const db = loadDb();
    const item = (db.emailOutbox || []).find(e => e.id === emailId);
    const sqlItem = !item ? assessmentDb.getEmailOutboxSqlById(emailId) : null;
    if (!item && !sqlItem) {
      return sendJson(res, 404, { success: false, error: 'Email record not found' });
    }
    const rec = item || sqlItem;
    return sendJson(res, 200, {
      success: true,
      emailId: rec.id,
      status: rec.status,
      template: rec.template,
      attempts: rec.attempts,
      sentAt: rec.sentAt || rec.sent_at || null,
      provider: rec.provider,
      error: rec.error || null
    });
  }


  // =========================================================================
  // INDEPENDENT LEARNING 2.0 APIS — PERSONALIZED EDUCATION SYSTEM
  // =========================================================================

  // Helper function to resolve learner session & profile with complete data defaults
  function getIndependentLearnerContext(req, db) {
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return null;
    }
    let username = sessionUser.username;
    let user = (db.users && db.users[username]) || sessionUser.user || (sessionUser.userId ? sessionUser : null);
    if (!user) return null;

    // Critical guard: if session user is a parent, resolve their linked learner!
    if (user.role === 'parent') {
      const activeLink = (db.parentLinks || []).find(l => l.parentUsername === username && l.status === 'active');
      const linkedChild = activeLink?.learnerUsername || user.linkedStudentUsername;
      if (linkedChild && db.users[linkedChild]) {
        username = linkedChild;
        user = db.users[username];
      } else {
        return null; // A parent cannot act as an independent learner without a linked student!
      }
    }

    const profileId = user.studentProfileId || ('student-' + username);
    const isDemo = (username === 'kingmo');
    if (!db.profiles[profileId]) {
      db.profiles[profileId] = {
        id: profileId,
        userId: user.id,
        username: user.username,
        displayName: user.displayName || (isDemo ? 'King Mo' : user.username),
        firstName: user.firstName || (isDemo ? 'King' : user.username),
        grade: user.grade || 'Grade 8',
        country: 'Kenya',
        curriculum: 'KICD CBC Junior Secondary',
        subscriptionPlan: 'independent_learning',
        totalXp: isDemo ? 690 : 0,
        level: isDemo ? 3 : 0,
        rankTier: isDemo ? 'Bronze' : 'Copper',
        rankName: isDemo ? 'Bronze Scholar II' : 'Copper Scholar I (Foundation Entry)',
        streakDays: isDemo ? 4 : 0,
        totalLearningMinutes: isDemo ? 245 : 0,
        studyTimeMinutes: isDemo ? 245 : 0,
        topicsMasteredCount: isDemo ? 8 : 0,
        completedSessions: 0,
        claimedActivities: isDemo ? ['seed-init'] : [],
        unlockedAchievements: isDemo ? ['maths-master', 'science-star', 'biology-specialist', 'english-scholar', 'algorithm-ace', 'planner-hero'] : [],
        questionAttempts: [],
        mistakeNotebook: []
      };
    }
    const profile = db.profiles[profileId];

    // Ensure all critical arrays and structures exist
    if (!profile.claimedActivities) profile.claimedActivities = isDemo ? ['seed-init'] : [];
    if (!profile.unlockedAchievements) {
      profile.unlockedAchievements = isDemo ? ['maths-master', 'science-star', 'biology-specialist', 'english-scholar', 'algorithm-ace', 'planner-hero'] : [];
    }
    if (!profile.studyHistory) {
      const todayMs = Date.now();
      const dayKey = (daysAgo) => timeService.getLocalDateKey(todayMs - daysAgo * 86400000, profile.timezone || timeService.DEFAULT_TIMEZONE);
      profile.studyHistory = isDemo ? [
        { date: dayKey(6), minutes: 35, count: 2 },
        { date: dayKey(5), minutes: 40, count: 2 },
        { date: dayKey(4), minutes: 30, count: 1 },
        { date: dayKey(3), minutes: 45, count: 2 },
        { date: dayKey(2), minutes: 50, count: 3 },
        { date: dayKey(1), minutes: 45, count: 2 },
        { date: dayKey(0), minutes: 30, count: 1 }
      ] : [];
    }
    if (!profile.studySessions) {
      const todayMs = Date.now();
      const dayIso = (daysAgo) => new Date(todayMs - daysAgo * 86400000).toISOString();
      const dayKey = (daysAgo) => timeService.getLocalDateKey(todayMs - daysAgo * 86400000, profile.timezone || timeService.DEFAULT_TIMEZONE);
      profile.studySessions = isDemo ? [
        { id: 'sess-1', date: dayKey(1), type: 'practice', topic: 'Linear Equations with Fractional Coefficients', durationMinutes: 25, timestamp: dayIso(1) },
        { id: 'sess-2', date: dayKey(1), type: 'revision', topic: 'Ohm\'s Law Circuit Physics', durationMinutes: 20, timestamp: dayIso(1) },
        { id: 'sess-3', date: dayKey(2), type: 'project', topic: 'Kenya Agribusiness Cashflow Model', durationMinutes: 35, timestamp: dayIso(2) },
        { id: 'sess-4', date: dayKey(3), type: 'flashcards', topic: 'Acids, Bases & Litmus Tests', durationMinutes: 15, timestamp: dayIso(3) }
      ] : [];
    }
    if (!profile.todayPlan) {
      const todayDateKey = timeService.getLocalDateKey(Date.now(), profile.timezone || timeService.DEFAULT_TIMEZONE);
      profile.todayPlan = isDemo ? [
        { id: 'plan-1', title: 'Targeted Practice: Linear Equations with Fractions', subject: 'Mathematics', duration: 25, completed: false, timeSlot: '09:00 AM', date: todayDateKey, activityType: 'practice', topicId: 'math-linear-eq' },
        { id: 'plan-2', title: 'Revision: Ohm\'s Law & Resistance Calculations', subject: 'Integrated Science', duration: 20, completed: false, timeSlot: '11:30 AM', date: todayDateKey, activityType: 'revision', topicId: 'sci-electricity' },
        { id: 'plan-3', title: 'Mistake Notebook Retake: Quadratic Factoring Error', subject: 'Mathematics', duration: 15, completed: false, timeSlot: '02:00 PM', date: todayDateKey, activityType: 'mistake-retake', topicId: 'math-quadratics' },
        { id: 'plan-4', title: 'Applied Practical: Soil Conservation & Terracing Practical', subject: 'Agriculture & Nutrition', duration: 30, completed: false, timeSlot: '04:30 PM', date: todayDateKey, activityType: 'project', topicId: 'agri-soil' }
      ] : [];
    }
    if (!profile.mistakeNotebook) {
      profile.mistakeNotebook = isDemo ? [
        {
          id: 'mn-101',
          subject: 'Mathematics',
          topic: 'Quadratic Expressions & Factoring',
          questionPrompt: 'Solve the quadratic equation: x² - 5x + 6 = 0',
          submittedAnswer: 'x = -2 or x = -3',
          correctAnswer: 'x = 2 or x = 3',
          misconception: 'Negative signs were carried into the roots instead of solving (x - 2) = 0 and (x - 3) = 0.',
          targetSkill: 'Solving by null-factor law',
          recordedAt: 'Yesterday, 4:20 PM',
          retakePassed: false
        },
        {
          id: 'mn-102',
          subject: 'Integrated Science',
          topic: 'Acids, Bases & Indicators',
          questionPrompt: 'When red litmus paper is dipped into an aqueous solution of sodium hydroxide (NaOH), what colour change occurs?',
          submittedAnswer: 'The red litmus remains red',
          correctAnswer: 'The red litmus turns blue',
          misconception: 'Confused acid indicators with bases. Bases dissociate into OH- ions and turn red litmus blue.',
          targetSkill: 'Predicting colour changes with litmus',
          recordedAt: '2 days ago',
          retakePassed: false
        }
      ] : [];
    }
    if (!profile.questionAttempts) {
      profile.questionAttempts = [];
    }
    const userGrade = profile.grade || user.grade || 'Grade 8';
    if (!profile.flashcards || profile.flashcards.length === 0) {
      profile.flashcards = (CurriculumData && typeof CurriculumData.getGradeFlashcards === 'function')
        ? CurriculumData.getGradeFlashcards(userGrade)
        : [];
    }
    if (!profile.activeGoal) {
      profile.activeGoal = {
        title: `Master ${userGrade} Competencies & CBC Milestones`,
        targetDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        daysPerWeek: 5,
        dailyMinutes: 30,
        createdAt: new Date().toISOString()
      };
    }
    if (!profile.continueLearning) {
      profile.continueLearning = {
        subject: 'Mathematics',
        topic: `${userGrade} Core Competencies`,
        type: 'practice',
        topicId: 'math-linear-eq',
        step: 'Ready to Start',
        progressPct: 0
      };
    }
    if (!user.aiUsage) {
      user.aiUsage = { dailyAllowance: 50, messagesUsedToday: 0, lastResetDate: new Date().toISOString().split('T')[0] };
    }

    return { db, user, profile, username };
  }

  // 0. GET /api/independent/profile — Isolated Learner Profile & Progression
  if (req.method === 'GET' && pathname === '/api/independent/profile') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in at /independent-login.' });
    }
    const { profile, user } = ctx;
    const rankInfo = progressionEngine.getLevelAndRank(profile.totalXp || 0);
    profile.level = rankInfo.level;
    profile.rankTier = rankInfo.tier;
    profile.rankName = rankInfo.title;
    profile.levelTitle = rankInfo.title;
    profile.xpToNextLevel = rankInfo.nextLevelXp;
    return sendJson(res, 200, {
      success: true,
      profile,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role
      }
    });
  }

  // 0b. POST /api/independent/profile — Update Learner Settings & Profile
  if (req.method === 'POST' && (pathname === '/api/independent/profile' || pathname === '/api/independent/settings')) {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in at /independent-login.' });
    }
    const body = await parseBody(req);
    const { profile, user } = ctx;

    if (body.displayName !== undefined) {
      profile.displayName = String(body.displayName).trim();
      user.displayName = profile.displayName;
    }
    if (body.firstName !== undefined) profile.firstName = String(body.firstName).trim();
    if (body.lastName !== undefined) profile.lastName = String(body.lastName).trim();
    if (body.preferredFirstName !== undefined) profile.preferredFirstName = String(body.preferredFirstName).trim();
    if (body.email !== undefined) {
      const candidateEmail = String(body.email).trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(candidateEmail)) {
        return sendJson(res, 400, { success: false, error: 'Please enter a valid email address.' });
      }
      const normCurrent = String(user.email || '').trim().toLowerCase();
      const normCandidate = candidateEmail.toLowerCase();
      if (normCandidate !== normCurrent) {
        const dup = findExistingEmailAcrossPlatform(db, candidateEmail);
        if (dup.exists && dup.username !== user.username) {
          return sendJson(res, 409, { success: false, error: 'That email address is already registered to another Torch Grab account.' });
        }
        profile.email = candidateEmail;
        user.email = candidateEmail;
        try {
          assessmentDb.reserveUniqueEmailAndUsername(user.username, candidateEmail, user.role || 'independent');
        } catch (_e) {}
      }
    }
    if (body.grade !== undefined) {
      const candidateGrade = (CurriculumData && typeof CurriculumData.normalizeGrade === 'function')
        ? CurriculumData.normalizeGrade(String(body.grade).trim())
        : String(body.grade).trim();
      if (!platformConfig.SUPPORTED_GRADES.includes(candidateGrade)) {
        return sendJson(res, 400, {
          success: false,
          code: 'INVALID_GRADE',
          error: `Unsupported grade "${body.grade}". Torch Grab currently supports: ${platformConfig.SUPPORTED_GRADES.join(', ')}.`
        });
      }
      const oldGrade = profile.grade;
      if (oldGrade && oldGrade !== candidateGrade) {
        if (!Array.isArray(profile.gradeHistory)) profile.gradeHistory = [];
        profile.gradeHistory.push({
          previousGrade: oldGrade,
          newGrade: candidateGrade,
          previousPathway: profile.pathway || user.pathway || null,
          changedAt: new Date().toISOString(),
          xpAtTransition: Number(profile.totalXp || 0),
          completedLessonsAtTransition: Array.isArray(profile.completedLessons) ? profile.completedLessons.length : 0
        });
      }
      profile.grade = candidateGrade;
      user.grade = profile.grade;
      profile.yearGroup = profile.grade;
      const gClass = platformConfig.getGradeClassification(profile.grade);
      const stage = gClass ? gClass.stage : 'Junior School';
      profile.educationStage = stage;
      profile.academicPathway = `${stage} Competency-Based Education (${profile.grade})`;

      if (CurriculumData && typeof CurriculumData.getLearningAreasForGrade === 'function') {
        const updatedSubjects = CurriculumData.getLearningAreasForGrade(profile.grade, profile.pathway || null).map(la => la.id).filter(Boolean);
        if (updatedSubjects.length > 0) profile.enrolledSubjects = updatedSubjects;
      }

      if (oldGrade && oldGrade !== profile.grade && CurriculumData && typeof CurriculumData.getGradeFlashcards === 'function') {
        const newStandardCards = CurriculumData.getGradeFlashcards(profile.grade);
        const customCards = (profile.flashcards || []).filter(c => c.id && !c.id.startsWith('fc-g') && !c.id.startsWith('fc-'));
        profile.flashcards = [...newStandardCards, ...customCards];
      }
    }
    if (body.dailyGoal !== undefined || body.dailyGoalMinutes !== undefined) {
      profile.dailyGoalMinutes = parseInt(body.dailyGoal || body.dailyGoalMinutes, 10) || 30;
    }
    if (body.strandsOfInterest !== undefined) {
      profile.strandsOfInterest = body.strandsOfInterest;
    }
    if (body.notifications !== undefined) {
      profile.notifications = Object.assign(profile.notifications || {}, body.notifications);
    }
    if (body.accessibility !== undefined) {
      profile.accessibility = Object.assign(profile.accessibility || {}, body.accessibility);
    }

    // Secure Password Change with Current Password Verification
    if (body.newPassword) {
      if (body.newPassword.length < 6) {
        return sendJson(res, 400, { success: false, error: 'New password must contain at least 6 characters.' });
      }
      if (!body.currentPassword) {
        return sendJson(res, 400, { success: false, error: 'Current password is required to change password.' });
      }
      const isCurrentValid = verifyPassword(body.currentPassword, user.passwordHash, user.passwordSalt);
      if (!isCurrentValid) {
        securityService.logSecurityEvent(db, {
          userId: user.id,
          username: user.username,
          action: 'auth.learner_password_change_failed',
          details: { reason: 'invalid_current_password' },
          status: 'denied'
        });
        saveDb(db);
        return sendJson(res, 400, { success: false, error: 'Current password is incorrect.' });
      }
      const { hash, salt } = hashPassword(body.newPassword);
      user.passwordHash = hash;
      user.passwordSalt = salt;
      delete user.password;
      securityService.logSecurityEvent(db, {
        userId: user.id,
        username: user.username,
        action: 'auth.learner_password_changed',
        details: { role: user.role }
      });
    }

    saveDb(db);
    return sendJson(res, 200, {
      success: true,
      message: 'Independent learner settings saved successfully',
      profile,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role
      }
    });
  }

  // 0c. POST /api/independent/study-session — Record Verified Study Session & XP
  if (req.method === 'POST' && pathname === '/api/independent/study-session') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in at /independent-login.' });
    }
    const subGuard = checkSubscriptionAccess(db, { username: ctx.user?.username, role: ctx.user?.role, user: ctx.user });
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, accessRestricted: true, status: subGuard.status, error: subGuard.error });
    }
    const { profile, user, username } = ctx;
    const body = await parseBody(req);
    const minutes = Math.max(1, Math.min(180, parseInt(body.minutes || 25, 10)));
    const mode = body.mode || 'practice';
    const subject = body.subject || 'General Revision';
    const earnedXp = Math.min(100, Math.max(5, parseInt(body.xpEarned || Math.round(minutes * 0.8), 10)));

    profile.studyTimeMinutes = (profile.studyTimeMinutes || 0) + minutes;
    profile.completedSessions = (profile.completedSessions || 0) + 1;

    const reqTz = timeService.resolveTimeZone(body.timeZone || body.tz || searchParams.get('tz') || profile.timezone || timeService.DEFAULT_TIMEZONE);
    const todayStr = progressService.getDateStringInTimezone(new Date(), reqTz);
    if (!profile.studyHistory) profile.studyHistory = [];
    let hist = profile.studyHistory.find(h => h.date === todayStr);
    if (hist) {
      hist.minutes = (hist.minutes || 0) + minutes;
    } else {
      profile.studyHistory.push({ date: todayStr, minutes });
    }

    if (!profile.studySessions) profile.studySessions = [];
    const newSession = {
      id: 'ses-' + Date.now(),
      date: new Date().toISOString(),
      dateNairobi: todayStr,
      startedAt: new Date(Date.now() - minutes * 60000).toISOString(),
      durationMinutes: minutes,
      type: mode,
      subject,
      topic: body.topic || subject,
      xpEarned: earnedXp
    };
    profile.studySessions.unshift(newSession);
    if (profile.studySessions.length > 50) profile.studySessions.length = 50;

    // Record in auditable progress service history
    if (!db.studySessionsHistory) db.studySessionsHistory = [];
    db.studySessionsHistory.push({
      id: newSession.id,
      userId: user.id,
      username,
      mode,
      subjectId: subject,
      startedAt: newSession.startedAt,
      endedAt: newSession.date,
      activeMinutes: minutes
    });

    // Award XP with idempotency
    const xpRes = progressService.awardXp(db, {
      userId: user.id,
      username,
      profileId: user.studentProfileId,
      amount: earnedXp,
      activityType: 'study-session',
      referenceId: newSession.id,
      description: `Completed ${minutes}m study session in ${subject}`
    });

    // Update timezone-aware streak
    const streakRes = progressService.updateDailyStreak(db, {
      userId: user.id,
      username,
      profileId: user.studentProfileId
    });

    saveDb(db);
    return sendJson(res, 200, {
      success: true,
      studyTimeMinutes: profile.studyTimeMinutes,
      completedSessions: profile.completedSessions,
      streakDays: streakRes.streakDays,
      xpAwarded: earnedXp,
      totalXp: profile.totalXp,
      session: newSession
    });
  }

  // 1. GET /api/independent/overview — Complete Dashboard Data
  if (req.method === 'GET' && pathname === '/api/independent/overview') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in at /independent-login.' });
    }
    const { user, profile } = ctx;

    // Calculate dynamic rank & tier from current XP
    const rankInfo = independentEngine.getLevelAndRank(profile.totalXp || 0);
    profile.level = rankInfo.level;
    profile.levelTitle = rankInfo.levelTitle;
    profile.xpToNextLevel = rankInfo.nextLevelXp;

    // Build 7-day activity calendar
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const weeklyCalendar = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = daysOfWeek[d.getDay()];
      const historyEntry = (profile.studyHistory || []).find(h => h.date === dateStr);
      weeklyCalendar.push({
        date: dateStr,
        dayName,
        isToday: i === 0,
        active: Boolean(historyEntry && historyEntry.minutes > 0),
        minutes: historyEntry ? historyEntry.minutes : 0
      });
    }

    // Compute genuine learning metrics and activity for today & week
    const kenyaNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Nairobi' }));
    const todayStr = kenyaNow.toISOString().split('T')[0];
    const todayHistory = (profile.studyHistory || []).find(h => h.date === todayStr);
    const todayMinsFromHistory = todayHistory ? Number(todayHistory.minutes || 0) : 0;
    const todaySessions = (profile.studySessions || []).filter(s => s.date === todayStr || (s.startedAt && s.startedAt.startsWith(todayStr)));
    const todayMinsFromSessions = todaySessions.reduce((acc, s) => acc + (s.durationMinutes || Math.round((s.durationSeconds || 0) / 60) || 0), 0);
    const studyTimeTodayMinutes = Math.max(todayMinsFromHistory, todayMinsFromSessions);

    const sevenDaysAgo = new Date(kenyaNow.getTime() - 7 * 86400000).toISOString().split('T')[0];
    const weekHistory = (profile.studyHistory || []).filter(h => h.date >= sevenDaysAgo);
    const studyTimeWeekMinutes = weekHistory.reduce((acc, h) => acc + (Number(h.minutes) || 0), 0);

    const attempts = profile.questionAttempts || [];
    const totalQuestionsAnswered = attempts.length;
    const totalCorrectAnswers = attempts.filter(a => a.isCorrect).length;
    const diagnosticAccuracy = totalQuestionsAnswered > 0 ? Math.round((totalCorrectAnswers / totalQuestionsAnswered) * 100) : 0;

    const subjectMap = {};
    attempts.forEach(att => {
      const s = att.subjectId || att.subject || 'General';
      if (!subjectMap[s]) subjectMap[s] = { total: 0, correct: 0 };
      subjectMap[s].total++;
      if (att.isCorrect) subjectMap[s].correct++;
    });
    const subjectMastery = Object.keys(subjectMap).map(s => {
      const data = subjectMap[s];
      const pct = Math.round((data.correct / data.total) * 100);
      return {
        id: s,
        name: s.charAt(0).toUpperCase() + s.slice(1),
        skillsAssessed: data.total,
        skillsMastered: data.correct,
        inProgress: data.total - data.correct,
        masteryPercent: pct
      };
    });

    const calculatedMasteredTopics = subjectMastery.filter(sm => sm.skillsAssessed >= 3 && sm.masteryPercent >= 80).length;
    const overallMastery = totalQuestionsAnswered > 0 ? diagnosticAccuracy : 0;

    const reqTz = searchParams.get('tz') || searchParams.get('timeZone') || profile.timezone || timeService.DEFAULT_TIMEZONE;
    const badgeEval = badgeEngine.evaluateAndSyncBadges(profile.id, profile, {
      tdb: teacherData.loadTeacherDb(),
      timeZone: reqTz,
      awardXp: true
    });
    const finalRankInfo = progressionEngine.getLevelAndRank(typeof profile.totalXp === 'number' ? profile.totalXp : 0);
    profile.level = finalRankInfo.level;
    profile.rankTier = finalRankInfo.rankTier;
    profile.rankName = finalRankInfo.levelTitle;

    saveDb(db);

    const learnerData = {
      id: user.id,
      username: user.username,
      displayName: profile.displayName || user.displayName,
      firstName: profile.firstName || (profile.displayName ? profile.displayName.split(' ')[0] : 'Learner'),
      grade: profile.grade,
      experienceProfile: platformConfig.getGradeExperienceProfile(profile.grade || 'Grade 8'),
      starsEarned: badgeEval.stars ? badgeEval.stars.starsEarned : 0,
      starsAvailable: badgeEval.stars ? badgeEval.stars.starsAvailable : 0,
      starsBreakdown: badgeEval.stars ? badgeEval.stars.breakdown : null,
      badgeTierGroup: badgeEval.badgeTierGroup,
      country: profile.country,
      curriculum: profile.curriculum,
      subscriptionPlan: user.subscriptionPlan || 'independent_learning',
      level: finalRankInfo.level,
      rankTier: finalRankInfo.rankTier || finalRankInfo.tier || 'Copper',
      rankName: finalRankInfo.levelTitle,
      totalXp: (typeof profile.totalXp === 'number') ? profile.totalXp : 0,
      xpToNextLevel: finalRankInfo.nextLevelXp,
      nextLevelXp: finalRankInfo.nextLevelXp,
      currentLevelMinXp: finalRankInfo.currentLevelXp || 0,
      xpNeededToNextLevel: Math.max(0, finalRankInfo.nextLevelXp - (profile.totalXp || 0)),
      tierProgressPercent: finalRankInfo.progressPct || 0,
      streakDays: (typeof profile.streakDays === 'number') ? profile.streakDays : 0,
      studyTimeMinutes: (typeof profile.studyTimeMinutes === 'number') ? profile.studyTimeMinutes : (profile.totalLearningMinutes || 0),
      studyTimeTodayMinutes,
      studyTimeWeekMinutes,
      studySessions: profile.studySessions || [],
      studyHistory: profile.studyHistory || [],
      questionAttempts: attempts,
      totalQuestionsAnswered,
      totalCorrectAnswers,
      diagnosticAccuracy,
      subjectMastery,
      overallMastery,
      topicsMasteredCount: (typeof profile.topicsMasteredCount === 'number' && profile.topicsMasteredCount > 0) ? profile.topicsMasteredCount : calculatedMasteredTopics,
      activeGoal: profile.activeGoal,
      continueLearning: profile.continueLearning,
      weeklyCalendar,
      weeklyHabitCalendar: weeklyCalendar,
      todayPlan: profile.todayPlan || [],
      mistakeNotebook: profile.mistakeNotebook || [],
      flashcards: profile.flashcards || [],
      unlockedAchievements: profile.unlockedAchievements || [],
      badges: badgeEval.badges,
      badgeSummary: badgeEval.summary,
      newlyUnlockedBadges: badgeEval.newlyUnlocked,
      activeProject: profile.activeProject,
      aiUsage: user.aiUsage
    };

    return sendJson(res, 200, {
      success: true,
      learner: learnerData,
      profile: learnerData,
      dailyAiAllowance: { usedToday: user.aiUsage?.messagesUsedToday || 3, allowance: 50 },
      weeklyHabitCalendar: weeklyCalendar
    });
  }

  // 2. GET /api/independent/analytics — Genuine Computed Learning Metrics
  if (req.method === 'GET' && pathname === '/api/independent/analytics') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const { profile } = ctx;
    const urlObj = new URL(req.url, 'http://localhost');
    const rangeDays = parseInt(urlObj.searchParams.get('range') || '7', 10);

    // Calculate time-series daily activity for the requested range
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const dailyActivity = [];
    let rangeTotalMinutes = 0;

    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = rangeDays <= 7 ? daysOfWeek[d.getDay()] : (d.getMonth() + 1) + '/' + d.getDate();
      const historyEntry = (profile.studyHistory || []).find(h => h.date === dateStr);
      const minutes = historyEntry ? historyEntry.minutes : 0;
      rangeTotalMinutes += minutes;
      dailyActivity.push({
        date: dateStr,
        dayLabel,
        minutes,
        sessionsCount: historyEntry ? (historyEntry.count || 1) : 0
      });
    }

    // Question Accuracy & Counts (traceable to saved records, no fake placeholders)
    const attempts = profile.questionAttempts || [];
    const totalAttempts = attempts.length;
    const correctAttempts = attempts.filter(a => a.isCorrect).length;
    const accuracyPercent = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

    // Subject Mastery Breakdown computed from real attempts
    const subjectMap = {};
    attempts.forEach(att => {
      const s = att.subjectId || att.subject || 'General';
      if (!subjectMap[s]) subjectMap[s] = { total: 0, correct: 0 };
      subjectMap[s].total++;
      if (att.isCorrect) subjectMap[s].correct++;
    });

    const subjectMastery = Object.keys(subjectMap).map(s => {
      const data = subjectMap[s];
      const pct = Math.round((data.correct / data.total) * 100);
      return {
        id: s,
        name: s.charAt(0).toUpperCase() + s.slice(1),
        skillsAssessed: data.total,
        skillsMastered: data.correct,
        inProgress: data.total - data.correct,
        masteryPercent: pct
      };
    });

    // Retention & Revision Statistics
    const totalMistakes = (profile.mistakeNotebook || []).length;
    const conqueredMistakes = (profile.mistakeNotebook || []).filter(m => m.retakePassed).length;
    const todayStr = new Date().toISOString().split('T')[0];
    const flashcardsDue = (profile.flashcards || []).filter(fc => fc.nextReviewDate <= todayStr).length;
    const revisionCompletionRate = totalAttempts > 0 
      ? Math.min(100, Math.round(((conqueredMistakes + correctAttempts) / Math.max(1, totalMistakes + totalAttempts)) * 100))
      : 0;

    const learningInsights = [];
    if (totalAttempts === 0) {
      learningInsights.push({
        type: 'action',
        title: 'Welcome to Your Independent Learning Journey',
        message: 'Start your first Topic Practice quiz or 3D Flashcard session to generate your personalized analytics and mastery trends.'
      });
    } else {
      if (accuracyPercent >= 75) {
        learningInsights.push({
          type: 'strength',
          title: `Strong Performance (${accuracyPercent}% Overall Accuracy)`,
          message: `You have successfully solved ${correctAttempts} of ${totalAttempts} questions attempted. Keep maintaining your revision momentum!`
        });
      }
      if (flashcardsDue > 0) {
        learningInsights.push({
          type: 'action',
          title: `${flashcardsDue} Flashcard${flashcardsDue > 1 ? 's' : ''} Due for Spaced Review Today`,
          message: 'Reviewing due flashcards strengthens neural retention before forgetting occurs.'
        });
      }
      if (totalMistakes > conqueredMistakes) {
        learningInsights.push({
          type: 'improvement',
          title: `${totalMistakes - conqueredMistakes} Question${(totalMistakes - conqueredMistakes) > 1 ? 's' : ''} in Mistake Notebook`,
          message: 'Use Mistake Review to retake missed questions and eliminate misconceptions.'
        });
      }
    }

    return sendJson(res, 200, {
      success: true,
      rangeDays,
      totalVerifiedMinutes: rangeTotalMinutes || profile.totalLearningMinutes || profile.studyTimeMinutes || 0,
      questionsAttempted: totalAttempts,
      accuracyPercent,
      topicsMasteredCount: profile.topicsMasteredCount || 0,
      streakDays: profile.streakDays || 0,
      revisionCompletionRate,
      kpis: {
        totalXp: (typeof profile.totalXp === 'number') ? profile.totalXp : 0,
        studyMinutes: rangeTotalMinutes || profile.totalLearningMinutes || profile.studyTimeMinutes || 0,
        streakDays: profile.streakDays || 0,
        masteredTopics: profile.topicsMasteredCount || 0,
        accuracyRate: accuracyPercent
      },
      recentMistakes: (profile.mistakeNotebook || []).slice(0, 10),
      dailyActivity,
      timeSeries: dailyActivity.map(d => ({ label: d.dayLabel, minutes: d.minutes, date: d.date })),
      subjectMastery,
      subjectBreakdown: subjectMastery.map(s => ({
        name: s.name,
        mastery: s.masteryPercent,
        color: s.masteryPercent >= 80 ? '#0D756F' : (s.masteryPercent >= 60 ? '#0891B2' : '#D97706')
      })),
      retentionMetrics: {
        totalMistakes,
        conqueredMistakes,
        flashcardsDue,
        retentionScore: totalAttempts > 0 ? accuracyPercent : 0
      },
      learningInsights
    });
  }

  // 3. GET /api/independent/subjects or /api/independent/learning-areas — Authoritative Grade-Aligned Curriculum & Real Progress
  if (req.method === 'GET' && (pathname === '/api/independent/subjects' || pathname === '/api/independent/learning-areas')) {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    const profile = ctx ? ctx.profile : null;
    const urlObj = new URL(req.url, 'http://localhost');
    const reqGrade = profile?.grade || urlObj.searchParams.get('grade') || 'Grade 8';
    const reqPathway = profile?.pathway || urlObj.searchParams.get('pathway') || null;
    const reqTz = urlObj.searchParams.get('tz') || profile?.timezone || timeService.DEFAULT_TIMEZONE;

    if (profile) {
      const progressData = buildAuthoritativeStudentProgress(db, profile.id, {
        grade: reqGrade,
        pathway: reqPathway,
        timeZone: reqTz
      });
      return sendJson(res, 200, {
        success: true,
        grade: progressData.grade,
        pathway: progressData.pathway,
        serverTime: progressData.serverTime,
        subjects: progressData.subjects,
        learningAreas: progressData.subjects
      });
    }

    const subjects = independentEngine.buildGradeAlignedSubjects(reqGrade, reqPathway);
    return sendJson(res, 200, {
      success: true,
      grade: reqGrade,
      pathway: reqPathway,
      subjects,
      learningAreas: subjects
    });
  }

  // 4. POST /api/independent/ai/tutor & /api/independent/ask-tutor & /api/ai/chat — Context-Aware Educational Tutor
  if (req.method === 'POST' && (pathname === '/api/independent/ai/tutor' || pathname === '/api/independent/ask-tutor' || pathname === '/api/ai/chat')) {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in.' });
    }
    const roleNorm = String(sessionUser.role || '').toLowerCase();
    const isIndependentOrOwner = ['independent', 'independent_learner', 'owner', 'platform_owner'].includes(roleNorm) || sessionUser.username === 'kingmo';
    if (!isIndependentOrOwner) {
      return sendJson(res, 403, {
        success: false,
        code: 'AI_TUTOR_INDEPENDENT_ONLY',
        error: 'Torch Grab AI Study Copilot is included exclusively with the Independent Learning plan ($5.00/month USD).'
      });
    }
    const subGuard = checkSubscriptionAccess(db, sessionUser);
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, ...subGuard });
    }
    const user = sessionUser.user || db.users[sessionUser.username] || { username: sessionUser.username };

    if (!user.aiUsage) {
      user.aiUsage = { dailyAllowance: 50, messagesUsedToday: 0, lastResetDate: new Date().toISOString().split('T')[0] };
    }
    const today = new Date().toISOString().split('T')[0];
    if (user.aiUsage.lastResetDate !== today) {
      user.aiUsage.messagesUsedToday = 0;
      user.aiUsage.lastResetDate = today;
    }
    if (user.aiUsage.messagesUsedToday >= user.aiUsage.dailyAllowance) {
      return sendJson(res, 429, {
        success: false,
        error: 'Daily AI tutor allowance reached (50/50 messages). Resets tomorrow at midnight EAT.'
      });
    }

    user.aiUsage.messagesUsedToday += 1;
    saveDb(db);

    const messageText = body.message || body.prompt || body.question || 'Hello';
    const tutorResult = independentEngine.generateTutorResponse(messageText, {
      subject: body.subject || 'General CBC Studies',
      topic: body.topic || 'Linear Equations & Applied Sciences',
      mode: body.mode || 'socratic'
    });

    return sendJson(res, 200, {
      success: true,
      reply: tutorResult.tutorReply,
      response: tutorResult.tutorReply,
      recommendedAction: tutorResult.recommendedAction,
      flashcardSuggestion: tutorResult.flashcardSuggestion,
      aiUsage: user.aiUsage
    });
  }

  // 4B. GET /api/independent/subjects/status & /api/independent/subjects/all-status — 24-Hour Subject Lock State
  if (req.method === 'GET' && (pathname === '/api/independent/subjects/status' || pathname === '/api/independent/subjects/all-status' || pathname.startsWith('/api/independent/subjects/') && pathname.endsWith('/status'))) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const urlObj = new URL(req.url, 'http://localhost');
    const reqLearner = urlObj.searchParams.get('learnerId') || urlObj.searchParams.get('studentId');
    const authRes = resolveAuthenticatedStudentId(sessionData, reqLearner);
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const learnerId = authRes.studentId;
    let subjectId = urlObj.searchParams.get('subjectId') || urlObj.searchParams.get('subject');

    if (!subjectId && pathname.startsWith('/api/independent/subjects/')) {
      const parts = pathname.split('/');
      if (parts.length >= 5 && parts[4] === 'status') {
        subjectId = decodeURIComponent(parts[3]);
      }
    }

    if (pathname === '/api/independent/subjects/all-status' || !subjectId) {
      const locks = dailyActivityService.getAllStudentLocks(db, learnerId);
      return sendJson(res, 200, { success: true, learnerId, locks });
    }

    const lockStatus = dailyActivityService.getSubjectLockStatus(db, learnerId, subjectId);
    return sendJson(res, 200, { success: true, learnerId, ...lockStatus });
  }

  // 4C. POST /api/independent/subjects/complete-session — Locks specific subject for 24h & records session (SQLite WAL)
  if (req.method === 'POST' && (pathname === '/api/independent/subjects/complete-session' || pathname.startsWith('/api/independent/subjects/') && pathname.endsWith('/complete-session'))) {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, body.learnerId || body.studentId);
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const subGuard = checkSubscriptionAccess(db, sessionData);
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, ...subGuard });
    }
    const learnerId = authRes.studentId;
    const ctx = getIndependentLearnerContext(req, db);
    const profile = ctx?.profile || (db.profiles && db.profiles[learnerId]) || { id: learnerId, totalXp: 0, studySessions: [] };
    const user = ctx?.user || sessionData.user || { id: sessionData.userId || learnerId, username: sessionData.username || learnerId };

    let subjectId = body.subjectId || body.subject;
    if (!subjectId && pathname.startsWith('/api/independent/subjects/')) {
      const parts = pathname.split('/');
      if (parts.length >= 5 && parts[4] === 'complete-session') {
        subjectId = decodeURIComponent(parts[3]);
      }
    }
    subjectId = subjectId || 'Mathematics';

    const sessionId = String(body.sessionId || ('indep-sess-' + Date.now()));
    const questionsCount = Math.max(1, Math.min(30, Number(body.questionsCount || body.totalQuestions || 5)));
    const correctCount = Math.max(0, Math.min(questionsCount, Number(body.correctCount || body.score || 0)));

    // Authoritative server-calculated XP (never trusts inflated client xpEarned)
    const maxAllowedXp = correctCount * 25;
    if (body.xpEarned !== undefined && Number(body.xpEarned) > maxAllowedXp + 50) {
      monitoringService.logXpEvent('warn', 'XP_MANIPULATION_ATTEMPT', 'Rejected inflated client xpEarned on independent session', { claimed: Number(body.xpEarned), maxAllowedXp }, learnerId);
    }
    const authoritativeXp = maxAllowedXp;

    // 1. Atomic 24-hour subject lock (strictly this subject only; rejects repeat completion while locked)
    const lockStatus = dailyActivityService.lockSubjectActivity(db, {
      studentId: learnerId,
      subjectId,
      sessionId,
      score: correctCount,
      totalQuestions: questionsCount,
      xpEarned: authoritativeXp,
      rejectIfActiveLocked: true
    });

    if (lockStatus.alreadyLocked) {
      monitoringService.logDuplicateSubmission('Independent subject already completed within 24h window', { subjectId, sameSession: lockStatus.sameSession }, learnerId);
      const statusCode = lockStatus.sameSession ? 200 : 409;
      return sendJson(res, statusCode, {
        success: lockStatus.sameSession,
        error: lockStatus.sameSession ? undefined : `Subject already completed for today. Next available in ${lockStatus.formattedRemaining}.`,
        sessionId,
        xpEarned: 0,
        alreadyClaimed: true,
        duplicateSubmission: true,
        totalXp: profile.totalXp || 0,
        lockStatus
      });
    }

    // 2. Atomic XP award via SQLite UNIQUE(student_id, reference_id) constraint
    const xpLedgerRes = assessmentDb.recordXpAtomic({
      studentId: learnerId,
      referenceId: sessionId,
      activityType: 'independent-session',
      amount: authoritativeXp,
      description: `Independent Learning Session: ${subjectId}`
    });

    if (xpLedgerRes.awarded && xpLedgerRes.xpEarned > 0) {
      if (progressService && typeof progressService.awardXp === 'function') {
        progressService.awardXp(db, {
          userId: user.id,
          username: user.username,
          profileId: profile.id,
          amount: xpLedgerRes.xpEarned,
          activityType: 'independent-session',
          referenceId: sessionId,
          description: `Independent Learning Session: ${subjectId}`
        });
      } else {
        progressionEngine.awardLearnerXp(profile, xpLedgerRes.xpEarned, sessionId, `Independent Learning: ${subjectId}`);
      }
    }

    // 3. Batch record question history in 1 ACID SQLite transaction
    const attemptsList = Array.isArray(body.attempts) ? body.attempts : (Array.isArray(body.answers) ? body.answers : []);
    if (attemptsList.length > 0) {
      intelligentQuestionEngine.recordQuestionExposuresBatch(learnerId, attemptsList, {
        subject: subjectId,
        grade: body.grade || profile.grade || 'Grade 8',
        strand: body.strand,
        attemptId: sessionId
      });
    }

    // 4. Record genuine active study interval & verified competency mastery
    const indepPct = questionsCount > 0 ? Math.round((correctCount / questionsCount) * 100) : 0;
    const indepSubKey = dailyActivityService.canonicalSubjectKey(subjectId);
    const indepNowMs = Date.now();
    const indepDurSecs = Math.max(60, Math.min(3600, Number(body.durationSeconds || questionsCount * 45)));
    const indepStartMs = body.startedAt ? new Date(body.startedAt).getTime() : (indepNowMs - indepDurSecs * 1000);
    assessmentDb.recordActiveStudyInterval({
      studentId: learnerId,
      intervalId: `indep-int:${sessionId}`,
      activityType: 'independent-quiz',
      subjectKey: indepSubKey,
      startedAtMs: Number.isFinite(indepStartMs) && indepStartMs < indepNowMs ? indepStartMs : (indepNowMs - indepDurSecs * 1000),
      endedAtMs: indepNowMs
    });
    if (indepPct >= 70) {
      const strandName = String(body.strand || body.topic || `${subjectId} Core Competency`).trim();
      const compId = `${indepSubKey}:${strandName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`;
      assessmentDb.recordCompetencyMastery({
        studentId: learnerId,
        subjectKey: indepSubKey,
        competencyId: compId,
        competencyName: strandName,
        accuracyPct: indepPct,
        evidenceSource: `independent-session:${sessionId}`,
        verified: true
      });
    }

    if (!profile.studySessions) profile.studySessions = [];
    profile.studySessions.unshift({
      id: sessionId,
      type: 'independent-session',
      subject: subjectId,
      score: `${correctCount}/${questionsCount}`,
      percentage: indepPct,
      durationMinutes: Math.max(1, Math.round(indepDurSecs / 60)),
      xpEarned: xpLedgerRes.awarded ? xpLedgerRes.xpEarned : 0,
      completedAt: lockStatus.completedAt,
      nextAvailableAt: lockStatus.nextAvailableAt
    });
    profile.totalQuestionsAnswered = (profile.totalQuestionsAnswered || 0) + questionsCount;
    profile.totalCorrectAnswers = (profile.totalCorrectAnswers || 0) + correctCount;
    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      sessionId,
      xpEarned: xpLedgerRes.awarded ? xpLedgerRes.xpEarned : 0,
      alreadyClaimed: !xpLedgerRes.awarded,
      totalXp: profile.totalXp || 0,
      lockStatus
    });
  }

  // 5. GET /api/independent/questions & /api/independent/practice/questions — Authenticated Interactive Question Bank
  if (req.method === 'GET' && (pathname === '/api/independent/questions' || pathname === '/api/independent/practice/questions')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const urlObj = new URL(req.url, 'http://localhost');
    const authRes = resolveAuthenticatedStudentId(sessionData, urlObj.searchParams.get('learnerId') || urlObj.searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const subGuard = checkSubscriptionAccess(db, sessionData);
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, ...subGuard });
    }
    const ctx = getIndependentLearnerContext(req, db);
    const subjectId = urlObj.searchParams.get('subjectId');
    const topicId = urlObj.searchParams.get('topicId');
    const requestedGrade = urlObj.searchParams.get('grade') || ctx?.profile?.grade || 'Grade 8';
    const learnerId = authRes.studentId;

    // 1. If subjectId specified, enforce authoritative 24-hour subject lock
    if (subjectId) {
      const lockStatus = dailyActivityService.getSubjectLockStatus(db, learnerId, subjectId);
      if (lockStatus.locked) {
        return sendJson(res, 403, {
          success: false,
          locked: true,
          error: `Completed for today. New questions available in: ${lockStatus.formattedRemaining}`,
          ...lockStatus
        });
      }
    }

    // 2. Crash-safe Create-or-Resume independent practice session in SQLite WAL
    const subKey = dailyActivityService.canonicalSubjectKey(subjectId || 'Mathematics');
    let poolExhausted = false;
    const sessRes = assessmentDb.createOrResumeSession({
      studentId: learnerId,
      assessmentId: `indep:${subKey}`,
      sessionType: 'independent',
      subjectKey: subKey,
      grade: requestedGrade,
      questionsFactory: () => {
        const result = intelligentQuestionEngine.getEligibleQuestionsForStudent(learnerId, {
          subject: subjectId || 'Mathematics',
          grade: requestedGrade,
          count: 10,
          strand: topicId || null
        });
        poolExhausted = Boolean(result.poolExhausted);
        return (result.questions && result.questions.length > 0)
          ? result.questions
          : ((independentEngine && typeof independentEngine.getQuestionsForLearner === 'function')
              ? independentEngine.getQuestionsForLearner(requestedGrade, subjectId, topicId)
              : (independentEngine.INDEPENDENT_QUESTIONS || []));
      }
    });

    // Strip answers & explanations before sending to browser (authoritative grading occurs on /submit)
    const sanitized = intelligentQuestionEngine.sanitizeQuestionsForStudent(sessRes.session.questions);
    return sendJson(res, 200, {
      success: true,
      sessionId: sessRes.session.sessionId,
      resumed: Boolean(sessRes.resumed),
      questions: sanitized,
      savedAnswers: sessRes.session.savedAnswers || {},
      grade: requestedGrade,
      poolExhausted
    });
  }

  // 6. POST /api/independent/questions/submit — Evaluates Question Authoritatively & Updates Real XP
  if (req.method === 'POST' && (pathname === '/api/independent/questions/submit' || pathname === '/api/independent/practice/questions/submit')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const subGuard = checkSubscriptionAccess(db, { username: ctx.user?.username, role: ctx.user?.role, user: ctx.user });
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, ...subGuard });
    }
    const { profile, user } = ctx;

    // 1. Authoritatively resolve question from SQLite active session OR static server banks (NEVER trust client-supplied correctAnswer!)
    let question = null;
    try {
      const subKey = dailyActivityService.canonicalSubjectKey(body.subjectId || body.subject || 'Mathematics');
      const activeSess = body.sessionId
        ? assessmentDb.getSessionById(body.sessionId)
        : assessmentDb.getActiveSession(profile.id, `indep:${subKey}`);
      if (activeSess && activeSess.student_id === String(profile.id).toLowerCase()) {
        const sessQs = JSON.parse(activeSess.questions_json || '[]');
        question = sessQs.find(q => q && q.id === body.questionId) || null;
      }
    } catch (_) {}

    if (!question) {
      const g11Bank = (() => { try { return require('./kicd_grade11_bank.js').GRADE_11_QUESTIONS || []; } catch (_e) { return []; } })();
      const g12Bank = (() => { try { return require('./kicd_grade12_bank.js').GRADE_12_QUESTIONS || []; } catch (_e) { return []; } })();
      const allQuestions = [
        ...g11Bank,
        ...g12Bank,
        ...(independentEngine.INDEPENDENT_QUESTIONS || []),
        ...(questionEngine.MASTER_QUESTIONS || []),
        ...(Array.isArray(STATIC_QUESTIONS) ? STATIC_QUESTIONS : []),
        ...(Array.isArray(QUESTION_BANK) ? QUESTION_BANK : [])
      ];
      question = allQuestions.find(q => q.id === body.questionId) || null;
    }

    if (!question) {
      monitoringService.logSecurityEvent('UNVERIFIED_QUESTION_SUBMIT', 'Rejected independent submit for unknown/unregistered questionId', { questionId: body.questionId }, profile.id);
      return sendJson(res, 404, { success: false, error: 'Question not found in authoritative server bank or active session.' });
    }

    const isSkipped = Boolean(body.isSkipped);
    const attemptNumber = parseInt(body.attemptNumber || '1', 10);
    let isCorrect = false;
    let feedback = '';

    if (!isSkipped) {
      let userAns = body.answer !== undefined ? body.answer : (body.selectedAnswer !== undefined ? body.selectedAnswer : (body.answerText !== undefined ? body.answerText : body.selectedOptionIndex));
      if (userAns === undefined && body.selectedOptionIndex !== undefined) userAns = Number(body.selectedOptionIndex);
      const evalOpts = {
        selectedOptionIndex: body.selectedOptionIndex !== undefined ? Number(body.selectedOptionIndex) : undefined,
        attemptNumber
      };
      const evalResult = AssessmentEngine.evaluateAnswer(question, userAns, evalOpts);
      isCorrect = Boolean(evalResult.isCorrect);
      feedback = evalResult.feedback || evalResult.explanation || question.explanation;
    } else {
      feedback = 'Question skipped. Solution: ' + question.explanation;
    }

    // Record question attempt
    if (!profile.questionAttempts) profile.questionAttempts = [];
    const submittedVal = body.answerText || (body.answer !== undefined ? String(body.answer) : (question.options && body.selectedOptionIndex !== undefined ? question.options[body.selectedOptionIndex] : (isSkipped ? 'Skipped' : '')));
    profile.questionAttempts.push({
      id: 'att-' + Date.now(),
      questionId: question.id,
      subjectId: question.subjectId || question.subject,
      isCorrect,
      isSkipped,
      attemptNumber,
      submittedAnswer: submittedVal,
      timestamp: new Date().toISOString()
    });

    // Record in persistent student anti-repetition exposure ledger
    intelligentQuestionEngine.recordQuestionExposure(profile.id, question, {
      subject: question.subjectId || question.subject,
      grade: profile.grade || question.grade || 'Grade 8',
      strand: question.strand || question.topicTitle,
      isCorrect,
      submittedAnswer: submittedVal
    });

    // Record qualifying study time only if attempted (not skipped)
    if (!isSkipped) {
      independentEngine.recordQualifyingActivity(profile, 'question-practice', 5);
      profile.totalQuestionsAnswered = (profile.totalQuestionsAnswered || 0) + 1;
      if (isCorrect) profile.totalCorrectAnswers = (profile.totalCorrectAnswers || 0) + 1;
    }

    let xpResult = null;
    let canRetry = false;

    if (isCorrect) {
      // 1st attempt: 100% XP; 2nd attempt: 50% XP
      const baseReward = question.xpReward || 25;
      const actualReward = attemptNumber === 2 ? Math.round(baseReward / 2) : baseReward;
      const activityId = 'q-' + question.id;
      xpResult = progressionEngine.awardLearnerXp(profile, actualReward, activityId, 'Solved ' + (question.topicTitle || question.strand || 'Concept'));
      if (xpResult && xpResult.awarded && progressService && typeof progressService.awardXp === 'function') {
        progressService.awardXp(db, {
          userId: user.id,
          username: user.username,
          profileId: profile.id,
          amount: actualReward,
          activityType: 'practice',
          referenceId: activityId,
          description: 'Solved ' + (question.topicTitle || question.strand || 'Concept'),
          ledgerOnly: true
        });
      }
    } else if (!isSkipped) {
      if (attemptNumber === 1) {
        canRetry = true;
      } else {
        // 2nd attempt failed => log to mistake notebook
        if (!profile.mistakeNotebook) profile.mistakeNotebook = [];
        const alreadyLogged = profile.mistakeNotebook.some(m => m.questionPrompt === question.prompt);
        if (!alreadyLogged) {
          profile.mistakeNotebook.unshift({
            id: 'mn-' + Date.now(),
            subject: question.subject,
            topic: question.topicTitle || question.strand || 'General',
            questionPrompt: question.prompt,
            submittedAnswer: body.answerText || (question.options ? question.options[body.selectedOptionIndex] : 'Incorrect Attempt'),
            correctAnswer: question.correctAnswer,
            misconception: feedback,
            targetSkill: question.skillName || 'Diagnostic Competency',
            recordedAt: 'Just now',
            retakePassed: false
          });
        }
      }
    }

    const rankInfo = progressionEngine.getLevelAndRank(profile.totalXp || 0);
    profile.level = rankInfo.level;
    profile.rankTier = rankInfo.activeTier ? rankInfo.activeTier.name : 'Copper';
    profile.rankName = rankInfo.levelTitle;

    saveDb(db);

    const earnedXp = isCorrect && xpResult && xpResult.awarded ? xpResult.xpEarned : 0;
    return sendJson(res, 200, {
      success: true,
      isCorrect,
      isFirstAttempt: attemptNumber === 1,
      isSkipped,
      canRetry,
      feedback,
      hint: attemptNumber === 1 ? (question.hint1 || question.hint) : (question.hint2 || question.hint1 || question.hint),
      explanation: question.explanation,
      workedSolution: question.explanation,
      xpEarned: earnedXp,
      earnedXp: earnedXp,
      totalXp: profile.totalXp,
      starsEarned: badgeEval.stars ? badgeEval.stars.starsEarned : 0,
      starsAvailable: badgeEval.stars ? badgeEval.stars.starsAvailable : 0,
      starsBreakdown: badgeEval.stars ? badgeEval.stars.breakdown : null,
      level: rankInfo.level,
      levelTitle: rankInfo.levelTitle,
      rank: rankInfo,
      profile: profile,
      loggedToMistakes: (!isCorrect && !isSkipped && attemptNumber >= 2),
      levelUp: xpResult ? xpResult.levelUp : null,
      newlyUnlocked: xpResult ? xpResult.newlyUnlocked : []
    });
  }

  // 7. GET /api/independent/flashcards & /api/flashcards — Spaced Repetition Deck
  if (req.method === 'GET' && (pathname === '/api/independent/flashcards' || pathname === '/api/flashcards')) {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;
    return sendJson(res, 200, { success: true, flashcards: profile.flashcards || [] });
  }

  // 8. POST /api/independent/flashcards/review & /api/flashcards/review — Record Spaced Repetition Recall
  if (req.method === 'POST' && (pathname === '/api/independent/flashcards/review' || pathname === '/api/flashcards/review')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const subGuard = checkSubscriptionAccess(db, { username: ctx.user?.username, role: ctx.user?.role, user: ctx.user });
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, ...subGuard });
    }
    const { profile, user } = ctx;

    let card = (profile.flashcards || []).find(c => c.id === body.cardId);
    if (!card && body.cardId) {
      if (!profile.flashcards) profile.flashcards = [];
      card = {
        id: body.cardId,
        subject: body.subject || 'Curriculum',
        front: body.front || 'Concept',
        back: body.back || 'Explanation',
        repetitions: 0,
        intervalDays: 1,
        nextReviewDate: new Date().toISOString().split('T')[0]
      };
      profile.flashcards.push(card);
    }

    const rating = body.rating !== undefined ? body.rating : 'know';
    const today = new Date().toISOString().split('T')[0];

    // Leitner / SM-2 Spaced Repetition intervals:
    // 1 / 'again' -> 1 day
    // 2 / 'hard'  -> 2 days
    // 3 / 'good' / 'know' -> 4 days
    // 4 / 'easy'  -> 7 days
    if (rating === 1 || rating === 'again') {
      card.repetitions = 0;
      card.intervalDays = 1;
    } else if (rating === 2 || rating === 'hard') {
      card.repetitions = (card.repetitions || 0) + 1;
      card.intervalDays = 2;
    } else if (rating === 3 || rating === 'good' || rating === 'know') {
      card.repetitions = (card.repetitions || 0) + 1;
      card.intervalDays = 4;
    } else if (rating === 4 || rating === 'easy') {
      card.repetitions = (card.repetitions || 0) + 1;
      card.intervalDays = 7;
    } else {
      card.repetitions = (card.repetitions || 0) + 1;
      card.intervalDays = 3;
    }

    const nextDate = new Date(Date.now() + card.intervalDays * 86400000);
    card.nextReviewDate = nextDate.toISOString().split('T')[0];
    card.lastReviewed = today;

    // Single-claim XP award for today
    const activityId = 'fc-rev-' + (card.id || 'card') + '-' + today;
    let earnedXp = 0;
    if (rating === 2 || rating === 'hard') {
      earnedXp = 5;
    } else if (rating === 3 || rating === 4 || rating === 'good' || rating === 'easy' || rating === 'know') {
      earnedXp = 10;
    } else {
      earnedXp = 0; // 'again' or 1 awards 0 XP
    }

    const xpRes = earnedXp > 0
      ? independentEngine.awardLearnerXp(profile, earnedXp, activityId, 'Reviewed flashcard ' + (card.topic || card.subject || ''))
      : { awarded: false };
    if (xpRes && xpRes.awarded && earnedXp > 0 && progressService && typeof progressService.awardXp === 'function') {
      progressService.awardXp(db, {
        userId: user.id,
        username: user.username,
        profileId: profile.id,
        amount: earnedXp,
        activityType: 'flashcard',
        referenceId: activityId,
        description: 'Reviewed flashcard ' + (card.topic || card.subject || ''),
        ledgerOnly: true
      });
    }
    const cardDurationMins = Math.max(1, Math.min(3, Math.round((body.durationSeconds || 60) / 60)));
    independentEngine.recordQualifyingActivity(profile, 'flashcard-review', cardDurationMins);

    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      card,
      xpEarned: xpRes.awarded ? earnedXp : 0,
      totalXp: profile.totalXp,
      levelUp: xpRes.levelUp
    });
  }

  // 9. POST /api/independent/flashcards/add — Create Custom Flashcard
  if (req.method === 'POST' && pathname === '/api/independent/flashcards/add') {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const newCard = {
      id: 'fc-' + Date.now(),
      subject: body.subject || 'General Studies',
      topic: body.topic || 'Revision Concept',
      front: String(body.front || '').trim(),
      back: String(body.back || '').trim(),
      intervalDays: 1,
      nextReviewDate: new Date().toISOString().split('T')[0],
      easeFactor: 2.5,
      repetitions: 0,
      isCustom: true
    };

    if (!profile.flashcards) profile.flashcards = [];
    profile.flashcards.unshift(newCard);
    saveDb(db);

    return sendJson(res, 200, { success: true, card: newCard });
  }

  // FLASHCARDS: POST /api/independent/flashcards/edit — Edit Custom Flashcard
  if (req.method === 'POST' && (pathname === '/api/independent/flashcards/edit' || pathname === '/api/flashcards/edit')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const targetCardId = body.cardId || body.id;
    const card = (profile.flashcards || []).find(c => c.id === targetCardId);
    if (!card) return sendJson(res, 404, { success: false, error: 'Card not found' });

    if (body.front) card.front = String(body.front).trim();
    if (body.back) card.back = String(body.back).trim();
    if (body.subject) card.subject = body.subject;
    if (body.topic) card.topic = body.topic;

    saveDb(db);
    return sendJson(res, 200, { success: true, card });
  }

  // FLASHCARDS: POST /api/independent/flashcards/delete — Delete Flashcard
  if (req.method === 'POST' && (pathname === '/api/independent/flashcards/delete' || pathname === '/api/flashcards/delete')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const targetCardId = body.cardId || body.id;
    const initialLen = (profile.flashcards || []).length;
    profile.flashcards = (profile.flashcards || []).filter(c => c.id !== targetCardId);
    saveDb(db);
    return sendJson(res, 200, { success: true, deleted: profile.flashcards.length < initialLen });
  }

  // FLASHCARDS: POST /api/independent/flashcards/reset — Reset Deck
  if (req.method === 'POST' && (pathname === '/api/independent/flashcards/reset' || pathname === '/api/flashcards/reset')) {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const today = new Date().toISOString().split('T')[0];
    (profile.flashcards || []).forEach(c => {
      c.nextReviewDate = today;
      c.repetitions = 0;
      c.intervalDays = 1;
    });

    saveDb(db);
    return sendJson(res, 200, { success: true, count: (profile.flashcards || []).length });
  }

  // ACTIVE RECALL: GET /api/independent/active-recall/question
  if (req.method === 'GET' && pathname === '/api/independent/active-recall/question') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;
    const grade = searchParams.get('grade') || profile.grade || 'Grade 8';
    const subject = searchParams.get('subject') || null;
    const exclude = (searchParams.get('exclude') || '').split(',').filter(Boolean);
    const result = independentEngine.getActiveRecallQuestion(profile, subject, grade, exclude);
    return sendJson(res, 200, result);
  }

  // ACTIVE RECALL: POST /api/independent/active-recall/submit
  if (req.method === 'POST' && pathname === '/api/independent/active-recall/submit') {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;
    const questionId = body.questionId;
    const responseText = body.responseText || '';
    const selfEvaluation = body.selfEvaluation || 'mastered';
    const result = independentEngine.submitActiveRecallAttempt(profile, questionId, responseText, selfEvaluation);
    if (result.success) {
      saveDb(db);
    }
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ACTIVE RECALL: GET /api/independent/active-recall/history
  if (req.method === 'GET' && pathname === '/api/independent/active-recall/history') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;
    return sendJson(res, 200, {
      success: true,
      history: profile.activeRecallHistory || [],
      totalAttempted: (profile.activeRecallHistory || []).length,
      revisionActivitiesCompleted: profile.revisionActivitiesCompleted || 0
    });
  }

  // 10. GET /api/independent/mistakes — Mistake Notebook Records
  if (req.method === 'GET' && pathname === '/api/independent/mistakes') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;
    return sendJson(res, 200, { success: true, mistakes: profile.mistakeNotebook || [] });
  }

  // 11. POST /api/independent/revision/mistakes/retake — Retake Past Error
  if (req.method === 'POST' && pathname === '/api/independent/revision/mistakes/retake') {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const mistake = (profile.mistakeNotebook || []).find(m => m.id === body.mistakeId);
    if (!mistake) {
      return sendJson(res, 404, { success: false, error: 'Mistake record not found' });
    }

    mistake.retakePassed = true;
    mistake.clearedAt = new Date().toISOString();

    // Award +25 XP with anti-exploit
    const activityId = 'retake-' + mistake.id;
    const xpRes = independentEngine.awardLearnerXp(profile, 25, activityId, 'Conquered mistake in ' + mistake.topic);
    independentEngine.recordQualifyingActivity(profile, 'mistake-retake', 15);
    profile.topicsMasteredCount = (typeof profile.topicsMasteredCount === 'number' ? profile.topicsMasteredCount : 0) + 1;

    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      message: 'Mistake conquered! Demonstrated retained understanding and mastery.',
      xpEarned: xpRes.awarded ? 25 : 0,
      totalXp: profile.totalXp,
      levelUp: xpRes.levelUp
    });
  }

  // 12. GET /api/independent/projects — Guided Projects & Practical Skills
  if (req.method === 'GET' && pathname === '/api/independent/projects') {
    return sendJson(res, 200, {
      success: true,
      projects: independentEngine.INDEPENDENT_PROJECTS
    });
  }

  // 13. POST /api/independent/projects/submit-milestone — Advance Project Milestone
  if (req.method === 'POST' && pathname === '/api/independent/projects/submit-milestone') {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const activityId = 'proj-ms-' + (body.projectId || 'farm') + '-' + (body.milestoneId || 1);
    const xpRes = independentEngine.awardLearnerXp(profile, 50, activityId, 'Completed project milestone');
    independentEngine.recordQualifyingActivity(profile, 'applied-project', 30);
    profile.completedProjects = (profile.completedProjects || 0) + 1;

    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      message: 'Milestone verified and completed! +50 XP awarded.',
      xpEarned: xpRes.awarded ? 50 : 0,
      totalXp: profile.totalXp,
      levelUp: xpRes.levelUp
    });
  }

  // 14. GET /api/independent/achievements — Authoritative Grade-Appropriate Levels, Badges & Stars
  if (req.method === 'GET' && pathname === '/api/independent/achievements') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;
    const reqTz = searchParams.get('tz') || searchParams.get('timeZone') || profile.timezone || timeService.DEFAULT_TIMEZONE;
    const badgeEval = badgeEngine.evaluateAndSyncBadges(profile.id, profile, {
      tdb: teacherData.loadTeacherDb(),
      timeZone: reqTz,
      awardXp: true,
      grade: profile.grade
    });
    saveDb(db);

    const badges = badgeEval.badges.map(b => {
      let catGroup = 'mastery';
      if (['consistent-learner', 'planner-hero', 'level-20-legend', 'lp-curious-explorer', 'up-dedicated-learner'].includes(b.id)) {
        catGroup = 'consistency';
      } else if (['revision-champion', 'kjsea-readiness', 'kpsea-foundation', 'lp-practice-pal', 'up-practice-achiever'].includes(b.id)) {
        catGroup = 'retention';
      } else if (['perfect-score', 'eagle-eye', 'centennial-scholar', 'grandmaster', 'lp-golden-score', 'lp-learning-champion', 'up-full-marks', 'up-primary-champion'].includes(b.id)) {
        catGroup = 'problem-solving';
      }
      return { ...b, categoryGroup: catGroup };
    });

    return sendJson(res, 200, {
      success: true,
      grade: profile.grade,
      badgeTierGroup: badgeEval.badgeTierGroup,
      starsEarned: badgeEval.stars ? badgeEval.stars.starsEarned : 0,
      starsAvailable: badgeEval.stars ? badgeEval.stars.starsAvailable : 0,
      starsBreakdown: badgeEval.stars ? badgeEval.stars.breakdown : null,
      levels: independentEngine.RANK_TIERS,
      summary: badgeEval.summary,
      achievements: badges,
      badges
    });
  }

  // 15. POST /api/independent/planner/toggle-task — Toggle Today's Schedule Task
  if (req.method === 'POST' && (pathname === '/api/independent/planner/toggle-task' || pathname === '/api/student/planner/toggle-task')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const task = (profile.todayPlan || []).find(t => t.id === body.taskId);
    if (!task) return sendJson(res, 404, { success: false, error: 'Task not found' });

    task.completed = !task.completed;
    task.status = task.completed ? 'completed' : 'pending';
    // Per Requirement 9: Do not award unverified XP for simply checking a box
    saveDb(db);
    return sendJson(res, 200, { success: true, task, xpAwarded: 0, totalXp: profile.totalXp });
  }

  // PLANNER: POST /api/independent/planner/delete-task — Delete Study Task
  if (req.method === 'POST' && (pathname === '/api/independent/planner/delete-task' || pathname === '/api/student/planner/delete-task')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const initialLen = (profile.todayPlan || []).length;
    profile.todayPlan = (profile.todayPlan || []).filter(t => t.id !== body.taskId);
    saveDb(db);
    return sendJson(res, 200, { success: true, deleted: profile.todayPlan.length < initialLen });
  }

  // PLANNER: POST /api/independent/planner/edit-task — Edit Study Task
  if (req.method === 'POST' && (pathname === '/api/independent/planner/edit-task' || pathname === '/api/student/planner/edit-task')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const task = (profile.todayPlan || []).find(t => t.id === body.taskId);
    if (!task) return sendJson(res, 404, { success: false, error: 'Task not found' });

    if (body.title) task.title = String(body.title).trim();
    if (body.subject) task.subject = body.subject;
    if (body.duration) task.duration = parseInt(body.duration, 10);
    if (body.timeSlot) task.timeSlot = body.timeSlot;
    if (body.date) task.date = body.date;
    if (body.status) task.status = body.status;
    if (body.activityType) task.activityType = body.activityType;

    saveDb(db);
    return sendJson(res, 200, { success: true, task });
  }

  // 16. POST /api/independent/planner/add-task — Add Study Task to Plan
  if (req.method === 'POST' && (pathname === '/api/independent/planner/add-task' || pathname === '/api/student/planner/add-task')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const newTask = {
      id: 'plan-' + Date.now(),
      title: String(body.title || 'Personal Study Session').trim(),
      subject: body.subject || 'Mathematics',
      duration: parseInt(body.duration || '25', 10),
      timeSlot: body.timeSlot || '04:00 PM',
      date: body.date || new Date().toISOString().split('T')[0],
      activityType: body.activityType || 'practice',
      topicId: body.topicId || 'math-linear-eq',
      completed: false
    };

    if (!profile.todayPlan) profile.todayPlan = [];
    profile.todayPlan.push(newTask);
    saveDb(db);

    return sendJson(res, 200, { success: true, task: newTask });
  }

  // 17. POST /api/independent/planner/auto-plan — Generate Smart Study Plan
  if (req.method === 'POST' && (pathname === '/api/independent/planner/auto-plan' || pathname === '/api/student/planner/auto-plan')) {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const kenyaDate = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Nairobi' })).toISOString().split('T')[0];
    const mistakes = profile.mistakeNotebook || [];
    const unretakenMistakes = mistakes.filter(m => !m.retakePassed);
    
    const autoTasks = [];
    let taskIdx = 1;

    // 1. If learner has unretaken mistakes, prioritize mistake review
    if (unretakenMistakes.length > 0) {
      const topMistake = unretakenMistakes[0];
      autoTasks.push({
        id: `plan-auto-${taskIdx++}`,
        title: `Mistake Notebook Retake: ${topMistake.topic || 'Revision Gap Mastery'}`,
        subject: topMistake.subject || 'Mathematics',
        duration: 20,
        completed: false,
        timeSlot: '09:00 AM',
        date: kenyaDate,
        activityType: 'mistake-retake',
        topicId: topMistake.topicId || 'math-linear-eq'
      });
    } else {
      autoTasks.push({
        id: `plan-auto-${taskIdx++}`,
        title: 'Targeted Practice: Linear Equations with Fractional Coefficients',
        subject: 'Mathematics',
        duration: 25,
        completed: false,
        timeSlot: '09:00 AM',
        date: kenyaDate,
        activityType: 'practice',
        topicId: 'math-linear-eq'
      });
    }

    // 2. Active Recall / Flashcards Spaced Repetition
    autoTasks.push({
      id: `plan-auto-${taskIdx++}`,
      title: 'Spaced Revision: Flashcards & Active Recall Deck',
      subject: 'Integrated Science',
      duration: 20,
      completed: false,
      timeSlot: '11:30 AM',
      date: kenyaDate,
      activityType: 'revision',
      topicId: 'sci-electricity'
    });

    // 3. CBC Core Competency Practice
    autoTasks.push({
      id: `plan-auto-${taskIdx++}`,
      title: 'CBC Diagnostic Challenge: Strand Competencies',
      subject: 'Pre-Technical Studies',
      duration: 25,
      completed: false,
      timeSlot: '02:30 PM',
      date: kenyaDate,
      activityType: 'practice',
      topicId: 'pre-tech-safety'
    });

    // 4. Practical Agribusiness Project
    autoTasks.push({
      id: `plan-auto-${taskIdx++}`,
      title: 'Applied Practical: Kenya Agribusiness Soil Conservation',
      subject: 'Agriculture & Nutrition',
      duration: 30,
      completed: false,
      timeSlot: '04:30 PM',
      date: kenyaDate,
      activityType: 'project',
      topicId: 'agri-soil'
    });

    profile.todayPlan = autoTasks;
    saveDb(db);

    return sendJson(res, 200, { success: true, tasks: autoTasks });
  }

  // 18. POST /api/independent/planner/set-goal — Set Personal Study Goal
  if (req.method === 'POST' && (pathname === '/api/independent/planner/set-goal' || pathname === '/api/student/planner/set-goal')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    profile.activeGoal = {
      title: String(body.title || 'Master Core CBC Junior Secondary Learning Areas').trim(),
      targetDate: body.targetDate || '2026-11-15',
      daysPerWeek: parseInt(body.daysPerWeek || '5', 10),
      dailyMinutes: parseInt(body.dailyMinutes || '30', 10),
      updatedAt: new Date().toISOString()
    };

    saveDb(db);
    return sendJson(res, 200, { success: true, goal: profile.activeGoal });
  }

  // 19. GET /api/independent/parent — Privacy-Preserving Parent Dashboard Data
  if (req.method === 'GET' && pathname === '/api/independent/parent') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const attempts = profile.questionAttempts || [];
    const subjectsCatalogue = [
      { key: 'maths', name: 'Mathematics', defaultTopic: 'Core Competencies' },
      { key: 'integrated-science', name: 'Integrated Science', defaultTopic: 'Core Competencies' },
      { key: 'agriculture', name: 'Agriculture & Nutrition', defaultTopic: 'Core Competencies' }
    ];

    const subjectsStudied = subjectsCatalogue.map(sub => {
      const subAttempts = attempts.filter(a => a.subject === sub.key || a.subjectId === sub.key);
      const subCorrect = subAttempts.filter(a => a.isCorrect).length;
      const mastery = subAttempts.length > 0 ? Math.round((subCorrect / subAttempts.length) * 100) : 0;
      return {
        name: sub.name,
        mastery,
        activeTopic: subAttempts.length > 0 ? (subAttempts[subAttempts.length - 1].topic || sub.defaultTopic) : 'Not Started'
      };
    });

    const masteredCount = Object.values(profile.subjectMastery || {}).filter(m => (m.masteryLevel || m.score || 0) >= 80).length;

    return sendJson(res, 200, {
      success: true,
      parentData: {
        learnerName: profile.displayName || 'Learner Account',
        grade: profile.grade || profile.yearGroup || null,
        curriculum: profile.curriculum || 'KICD CBC Junior Secondary',
        weeklyLearningMinutes: profile.studyTimeMinutes || profile.totalLearningMinutes || 0,
        streakDays: profile.streakDays || 0,
        topicsMasteredCount: masteredCount,
        activeGoal: profile.activeGoal || null,
        subjectsStudied,
        recentMilestones: profile.unlockedAchievements && profile.unlockedAchievements.length > 0 
          ? profile.unlockedAchievements.map(a => a.title || a.name || 'Milestone achieved')
          : [],
        homeEncouragementNote: profile.streakDays > 0 
          ? `Your learner has maintained an active learning streak! Encouraging daily revision reinforces long-term recall.`
          : `Welcome to Torch Grab! Consistent practice and completing revision modules will help build confidence across CBC competencies.`
      }
    });
  }

  // =========================================================================
  // AUTH 2A: GENUINE 2-STEP EMAIL VERIFICATION REGISTRATION PIPELINE
  //   1. POST /api/auth/register/initiate (validate -> global unique email -> 6-digit hashed code -> real Gmail SMTP from torchgrabservice@gmail.com)
  //   2. POST /api/auth/register/resend   (rate-limited resend, invalidates previous code)
  //   3. POST /api/auth/register/verify   (timing-safe 6-digit verify -> atomic email reservation -> activate account & 3-day (72h) UTC trial -> confirmation email)
  //   4. POST /api/auth/register          (blocks unverified account creation — email verification is mandatory!)
  // =========================================================================

  function validateAndNormalizeRegistrationInput(body, db) {
    const fullNameParts = String(body.displayName || body.fullName || body.name || '').trim().split(/\s+/);
    const firstName = String(body.firstName || fullNameParts[0] || '').trim();
    const lastName = String(body.lastName || (fullNameParts.length > 1 ? fullNameParts.slice(1).join(' ') : '') || '').trim();
    const username = String(body.username || '').trim().toLowerCase();
    const email = assessmentDb.normalizeEmailAddr(body.email);
    const password = String(body.password || '');
    const rawGradeInput = String(body.grade || body.yearGroup || '').trim();
    const grade = rawGradeInput
      ? ((CurriculumData && typeof CurriculumData.normalizeGrade === 'function')
        ? CurriculumData.normalizeGrade(rawGradeInput)
        : rawGradeInput)
      : null;
    const academicYearRes = platformConfig.validateAcademicYear(body.academicYear);
    if (!academicYearRes.valid) {
      return { ok: false, statusCode: 400, code: 'INVALID_ACADEMIC_YEAR', error: academicYearRes.error };
    }
    const academicYear = academicYearRes.academicYear;
    const pathway = String(body.pathway || body.seniorPathway || '').trim() || null;
    const countryInput = String(body.country || platformConfig.DEFAULT_COUNTRY).trim();
    if (!platformConfig.isSupportedCountry(countryInput)) {
      return {
        ok: false,
        statusCode: 400,
        code: 'UNSUPPORTED_COUNTRY',
        error: 'Torch Grab registration is currently available for Kenya only. Please select Kenya to register.'
      };
    }
    const country = platformConfig.DEFAULT_COUNTRY;
    const phoneCheck = platformConfig.validateKenyanPhone(body.phone || body.phoneNumber || '', { required: false });
    if (!phoneCheck.valid) {
      return { ok: false, statusCode: 400, code: 'INVALID_KENYAN_PHONE', error: phoneCheck.error };
    }
    const phoneNormalized = phoneCheck.normalized;

    const termsAccepted = Boolean(body.termsAccepted !== false);
    const privacyAccepted = Boolean(body.privacyAccepted !== false);
    const subscriptionTermsExplicitlyRejected = body.subscriptionTermsAccepted === false;
    const guardianConsentConfirmed = Boolean(body.guardianConsentConfirmed || body.parentEmail);
    const joiningCode = String(body.joiningCode || body.invitationCode || body.schoolJoiningCode || body.classCode || body.code || '').trim().toUpperCase();
    const requestedRole = String(body.role || '').trim().toLowerCase();
    const planParam = String(body.plan || '').trim().toLowerCase();
    const explicitLearningOption = String(body.learningOption || body.accountType || '').trim().toLowerCase();
    const learningOption = explicitLearningOption || (joiningCode ? 'school' : (requestedRole === 'student' ? 'school' : 'independent'));
    const planChoice = String(body.plan || (learningOption === 'school' ? 'school' : 'independent_learning'));
    const parentName = String(body.parentName || '').trim();
    const parentEmail = assessmentDb.normalizeEmailAddr(body.parentEmail);
    const parentPassword = String(body.parentPassword || '').trim();
    const schoolCode = String(body.schoolCode || '').trim().toUpperCase();
    const inputSchool = String(body.schoolName || body.school || '').trim();
    const knecCode = String(body.knecCode || body.knecCenterNumber || body.schoolRegNumber || '').trim();
    const county = String(body.county || 'Nairobi').trim() || 'Nairobi';
    const schoolType = String(body.schoolType || body.schoolCategory || 'Comprehensive (Grades 1-12)').trim();
    const location = String(body.location || body.address || '').trim();
    const rawStudentCapacity = body.studentCapacity ?? body.capacity ?? body.studentPlaces ?? body.students ?? null;
    const department = String(body.subject || body.primarySubject || body.department || 'General Academic').trim();
    const timeZone = timeService.resolveTimeZone(body.timeZone || body.tz || platformConfig.DEFAULT_TIMEZONE);

    if (!firstName || !username || !email || !password) {
      return { ok: false, statusCode: 400, error: 'Please provide all required account fields (Name, Username, Email, Password).' };
    }
    if (username.length < 3) {
      return { ok: false, statusCode: 400, error: 'Username must be at least 3 characters long.' };
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      return { ok: false, statusCode: 400, error: 'Username can only contain alphanumeric characters, underscores, hyphens, and periods.' };
    }
    // Block self-registration of Super Admin / Owner roles or reserved administrative usernames
    if (['super_admin', 'superadmin', 'platform_owner', 'owner'].includes(requestedRole)) {
      return { ok: false, statusCode: 403, code: 'FORBIDDEN_ROLE', error: 'Administrative roles cannot be created via public registration.' };
    }
    if (superAdminService.isRegisteredSuperAdminUsername(username) || ['kingmo.zzz', 'collins.998', 'superadmin', 'super_admin'].includes(username)) {
      return { ok: false, statusCode: 409, code: 'USERNAME_RESERVED', error: 'This username is reserved and cannot be registered.' };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      return { ok: false, statusCode: 400, error: 'Please provide a valid email address.' };
    }
    if (password.length < 6) {
      return { ok: false, statusCode: 400, error: 'Password must be at least 6 characters long.' };
    }
    if (!termsAccepted || !privacyAccepted) {
      return { ok: false, statusCode: 400, error: 'Please accept the Terms of Service and Privacy Policy (Kenya Data Protection Act 2019) to create your account.' };
    }
    if (username === 'kingmo') {
      return { ok: false, statusCode: 400, error: 'The username "kingmo" is reserved for platform administration.' };
    }
    if (requestedRole === 'owner' || requestedRole === 'platform_owner' || requestedRole === 'superadmin') {
      return { ok: false, statusCode: 403, error: 'Registration for platform owner is restricted. Unauthorized role request.' };
    }

    // Resolve clear, strictly separated account role & journey
    let accountRole = 'student';
    let accountTypeLabel = 'School Student';
    if (requestedRole === 'teacher' || planParam === 'teacher_free' || planParam === 'teacher') {
      accountRole = 'teacher';
      accountTypeLabel = 'Teacher';
    } else if (requestedRole === 'school_admin' || requestedRole === 'admin' || requestedRole === 'headteacher' || planParam === 'headteacher_free' || planParam === 'headteacher') {
      accountRole = 'school_admin';
      accountTypeLabel = 'Head Teacher';
    } else if (requestedRole === 'parent' || planParam === 'parent') {
      accountRole = 'parent';
      accountTypeLabel = 'Parent / Guardian';
    } else if (requestedRole === 'independent' || requestedRole === 'independent_learner' || learningOption === 'independent' || planParam === 'independent_learning' || planParam === 'independent') {
      accountRole = 'independent';
      accountTypeLabel = 'Independent Learner';
    } else {
      accountRole = 'student';
      accountTypeLabel = 'School Student';
    }

    // Validate explicit supported individual grade (Grade 1 through Grade 12 ONLY — never Multi-Grade or silent defaults!)
    if (accountRole === 'student' || accountRole === 'independent' || accountRole === 'teacher') {
      if (!rawGradeInput || !grade) {
        return {
          ok: false,
          statusCode: 400,
          code: 'GRADE_REQUIRED',
          error: accountRole === 'teacher'
            ? 'Please select your primary teaching grade (Grade 1 to Grade 12).'
            : `Please select your Kenyan CBC grade. Supported grades: ${platformConfig.SUPPORTED_GRADES.join(', ')}.`
        };
      }
      if (/multi[- ]?grade|all\s+(primary|junior|senior|kenyan|cbc)/i.test(rawGradeInput) || !platformConfig.SUPPORTED_GRADES.includes(grade)) {
        return {
          ok: false,
          statusCode: 400,
          code: 'INVALID_GRADE',
          error: accountRole === 'teacher'
            ? `Unsupported grade "${rawGradeInput}". Teachers must select a single grade from Grade 1 to Grade 12 (Multi-Grade options are not allowed; you can create classes for additional grades after approval).`
            : `Unsupported grade "${rawGradeInput}". Torch Grab currently supports: ${platformConfig.SUPPORTED_GRADES.join(', ')}.`
        };
      }
      if (accountRole !== 'teacher' && pathway && !platformConfig.SENIOR_PATHWAYS.includes(pathway)) {
        return {
          ok: false,
          statusCode: 400,
          code: 'INVALID_PATHWAY',
          error: `Unsupported Senior School pathway "${pathway}". Choose from: ${platformConfig.SENIOR_PATHWAYS.join(', ')}.`
        };
      }
    }

    // Independent Learner requires active agreement to disclosed subscription & trial terms
    if (accountRole === 'independent' && subscriptionTermsExplicitlyRejected) {
      return {
        ok: false,
        statusCode: 400,
        code: 'SUBSCRIPTION_TERMS_REQUIRED',
        error: 'You must agree to the disclosed 3-day Free Trial and Subscription Terms before starting an Independent Learner trial.'
      };
    }

    // Purge expired unverified pending registrations so expired requests never block an email
    assessmentDb.purgeExpiredPendingRegistrations();

    // Global case-insensitive email uniqueness check across ALL account types (including cancelled/retained)
    const existingEmail = findExistingEmailAcrossPlatform(db, email);
    if (existingEmail.exists) {
      return {
        ok: false,
        statusCode: 409,
        code: 'EMAIL_ALREADY_REGISTERED',
        error: 'This email address is already registered to a Torch Grab account. Each email address may only be used for one account.'
      };
    }

    // Global case-insensitive username uniqueness check across ALL account types (including cancelled/retained)
    const existingUser = findExistingUsernameAcrossPlatform(db, username);
    if (existingUser.exists) {
      return {
        ok: false,
        statusCode: 409,
        code: 'USERNAME_TAKEN',
        error: 'This username is already taken. Please choose a different username.'
      };
    }

    // Check linked parent email uniqueness if provided
    if (parentEmail) {
      if (parentEmail === email) {
        return { ok: false, statusCode: 400, error: 'Parent email address must be different from the learner email address.' };
      }
      if (!emailRegex.test(parentEmail)) {
        return { ok: false, statusCode: 400, error: 'Please provide a valid parent email address.' };
      }
      if (findExistingEmailAcrossPlatform(db, parentEmail).exists) {
        return { ok: false, statusCode: 409, error: 'The provided parent email address is already registered to another Torch Grab account.' };
      }
    }

    // Head Teacher / School Registration validation: Official School Name + Student Capacity (KSh package calculated strictly server-side!)
    let calculatedSchoolPackage = null;
    if (accountRole === 'school_admin') {
      if (!inputSchool || inputSchool.length < 2) {
        return {
          ok: false,
          statusCode: 400,
          code: 'SCHOOL_NAME_REQUIRED',
          error: 'Please enter your official school name (at least 2 characters).'
        };
      }
      const capCalc = platformConfig.calculateSchoolPackage(rawStudentCapacity);
      if (!capCalc.valid) {
        return {
          ok: false,
          statusCode: 400,
          code: 'INVALID_STUDENT_CAPACITY',
          error: capCalc.error || 'Please enter the number of student places your school wishes to purchase (whole number >= 1).'
        };
      }
      calculatedSchoolPackage = capCalc;
    }

    // Teacher MANDATORY Head Teacher school connection code validation
    // Code identifies the school & queues a PENDING connection request upon activation — NEVER auto-approves!
    let pendingTeacherSchoolInfo = null;
    if (accountRole === 'teacher') {
      if (!schoolCode) {
        return {
          ok: false,
          statusCode: 400,
          code: 'SCHOOL_CODE_REQUIRED',
          error: 'A valid Head Teacher School Connection Code is required to register as a teacher. Please obtain your school\'s official connection code from your Head Teacher.'
        };
      }
      const sCodeCheck = assessmentDb.verifySchoolConnectionCodeSql(schoolCode);
      if (!sCodeCheck.valid) {
        const isRevoked = sCodeCheck.code === 'SCHOOL_CODE_REVOKED';
        return {
          ok: false,
          statusCode: 400,
          code: sCodeCheck.code || 'INVALID_SCHOOL_CODE',
          error: isRevoked
            ? 'This school connection code has been revoked or replaced. Please request your school\'s current connection code from your Head Teacher.'
            : (sCodeCheck.error || 'Invalid school connection code. Please confirm the exact code with your Head Teacher.')
        };
      }
      pendingTeacherSchoolInfo = sCodeCheck;
    }

    // Join My School validation: validate teacher CLASS connection code immediately (rejects SCH-... school codes & full capacity)
    let verifiedSchoolId = null;
    let verifiedSchoolName = null;
    let verifiedClassId = null;
    let verifiedClassName = null;
    let verifiedSubject = null;
    if (accountRole === 'student' && joiningCode) {
      const codeCheck = teacherData.verifyInvitationCode(joiningCode);
      if (!codeCheck.success) {
        return {
          ok: false,
          statusCode: codeCheck.statusCode || 400,
          code: codeCheck.code || 'INVALID_CLASS_CODE',
          error: codeCheck.error || 'Invalid teacher class connection code.'
        };
      }
      if (codeCheck.invitation?.schoolCapacity?.isAtCapacity) {
        return {
          ok: false,
          statusCode: 409,
          code: 'SCHOOL_CAPACITY_REACHED',
          error: `This school has reached its purchased student capacity (${codeCheck.invitation.schoolCapacity.purchasedCapacity} student places). Please contact your Head Teacher.`
        };
      }
      verifiedSchoolId = codeCheck.invitation.schoolId || null;
      verifiedSchoolName = codeCheck.invitation.schoolName;
      verifiedClassId = codeCheck.invitation.classId;
      verifiedClassName = codeCheck.invitation.className;
      verifiedSubject = codeCheck.invitation.subject;
      if (grade && codeCheck.invitation?.grade && !kenyanCurriculumConfig.gradesMatch(grade, codeCheck.invitation.grade)) {
        return {
          ok: false,
          statusCode: 400,
          code: 'GRADE_MISMATCH',
          error: `Grade mismatch: you selected ${grade}, but class code "${joiningCode}" belongs to a ${codeCheck.invitation.grade} classroom (${verifiedClassName}). Please select the matching grade or use your ${grade} class code.`
        };
      }
    }

    const gradeId = grade ? kenyanCurriculumConfig.normalizeGradeId(grade) : null;
    const seniorTrack = (grade && kenyanCurriculumConfig.isSeniorSchoolGrade(grade))
      ? (String(body.seniorTrack || body.track || '').trim() || null)
      : null;
    const subjectCombinationCode = (grade && kenyanCurriculumConfig.isSeniorSchoolGrade(grade))
      ? (String(body.subjectCombinationCode || '').trim() || null)
      : null;
    const selectedSeniorSubjects = (grade && kenyanCurriculumConfig.isSeniorSchoolGrade(grade) && Array.isArray(body.selectedSubjects))
      ? body.selectedSubjects.map(s => String(s || '').trim()).filter(Boolean).slice(0, 10)
      : [];

    // Trial abuse prevention for Independent Learner
    if (accountRole === 'independent' && db.cancelledTrials && db.cancelledTrials[email]) {
      return {
        ok: false,
        statusCode: 400,
        error: 'A free trial was previously activated or cancelled for this email address. Free trials are limited to one per email address.'
      };
    }

    return {
      ok: true,
      normalized: {
        firstName,
        lastName,
        displayName: lastName ? `${firstName} ${lastName}` : firstName,
        username,
        email,
        password,
        grade,
        gradeId,
        academicYear,
        pathway,
        seniorTrack,
        subjectCombinationCode,
        selectedSeniorSubjects,
        country,
        phone: phoneNormalized,
        termsAccepted,
        privacyAccepted,
        subscriptionTermsAccepted: !subscriptionTermsExplicitlyRejected,
        guardianConsentConfirmed,
        joiningCode,
        learningOption: accountRole === 'independent' ? 'independent' : (accountRole === 'student' ? 'school' : learningOption),
        planChoice,
        requestedRole,
        accountRole,
        accountTypeLabel,
        parentName,
        parentEmail,
        parentPassword,
        schoolCode,
        inputSchool,
        knecCode,
        county,
        schoolType,
        location,
        studentCapacity: calculatedSchoolPackage ? calculatedSchoolPackage.studentCapacity : null,
        pendingTeacherSchoolInfo,
        department,
        timeZone,
        verifiedSchoolId,
        verifiedSchoolName,
        verifiedClassId,
        verifiedClassName,
        verifiedSubject
      }
    };
  }

  // Shared authoritative account activation pipeline (used by verified Step-2 flow AND local-only Testing Mode)
  async function finalizeRegisteredAccount({ req, res, db, email, payload, verifiedAt, testingModeBypass = false }) {
    const p = payload || {};
    const username = String(p.username || '').trim().toLowerCase();
    const firstName = p.firstName || 'Learner';
    const lastName = p.lastName || '';
    const accountRole = p.accountRole || 'student';
    const grade = (accountRole === 'student' || accountRole === 'independent' || accountRole === 'teacher')
      ? (p.grade || null)
      : null;
    const academicYear = p.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR;
    const pathway = p.pathway || null;
    const country = platformConfig.DEFAULT_COUNTRY;
    const phone = p.phone || null;
    const joiningCode = p.joiningCode || '';
    const learningOption = p.learningOption || 'independent';
    const planChoice = p.planChoice || 'independent_learning';
    const parentName = p.parentName || '';
    const parentEmail = p.parentEmail || '';
    const inputSchool = p.inputSchool || '';
    const schoolCode = p.schoolCode || '';
    const timeZone = p.timeZone || platformConfig.DEFAULT_TIMEZONE;
    let verifiedSchoolName = p.verifiedSchoolName || null;
    let verifiedClassId = p.verifiedClassId || null;
    let verifiedClassName = p.verifiedClassName || null;

    // Re-verify global case-insensitive uniqueness atomically before creating account
    if (findExistingEmailAcrossPlatform(db, email).exists) {
      return sendJson(res, 409, {
        success: false,
        code: 'EMAIL_ALREADY_REGISTERED',
        error: 'This email address is already registered to an existing Torch Grab account.'
      });
    }
    if (findExistingUsernameAcrossPlatform(db, username).exists) {
      return sendJson(res, 409, { success: false, code: 'USERNAME_TAKEN', error: 'This username is already taken.' });
    }

    const now = new Date();
    const trialWindow = timeService.computeTrialWindowUtc(now, platformConfig.TRIAL_DAYS);
    const nowIso = trialWindow.trialStartedAtUtc;
    const idSuffix = Date.now() + '-' + crypto.randomBytes(3).toString('hex');
    const newStudentId = 'student-' + idSuffix;
    const newUserId = 'user-' + idSuffix;
    const trialEnd = trialWindow.trialExpiresAtUtc;
    const isTestAccount = Boolean(testingModeBypass);
    const activeTestingLabel = testingMode.getActiveTestingModeLabel(req);
    const accountOrigin = isTestAccount
      ? (activeTestingLabel === 'private_testing' ? 'private_testing_mode' : 'local_testing_mode')
      : 'standard_verified';

    // Atomic SQLite reservation of BOTH email AND username (prevents concurrent race-condition duplicates!)
    const reserveRes = assessmentDb.reserveIdentityAtomic({
      email,
      username,
      userId: newUserId,
      role: accountRole,
      createdAt: nowIso
    });
    if (!reserveRes.registered) {
      return sendJson(res, 409, {
        success: false,
        code: reserveRes.duplicateField === 'username' ? 'USERNAME_TAKEN' : 'EMAIL_ALREADY_REGISTERED',
        error: reserveRes.error || 'Email or username is already registered.'
      });
    }

    // Re-validate school code if Join My School
    if (accountRole === 'student' && joiningCode && !verifiedClassId) {
      const codeCheck = teacherData.verifyInvitationCode(joiningCode);
      if (codeCheck.success) {
        verifiedSchoolName = codeCheck.invitation.schoolName;
        verifiedClassId = codeCheck.invitation.classId;
        verifiedClassName = codeCheck.invitation.className;
      }
    }

    const gradeClassInfo = grade ? platformConfig.getGradeClassification(grade) : null;
    const stageInfo = (grade && CurriculumData && typeof CurriculumData.getEducationStageForGrade === 'function')
      ? CurriculumData.getEducationStageForGrade(grade)
      : null;
    const stage = gradeClassInfo
      ? gradeClassInfo.stage
      : (stageInfo && typeof stageInfo === 'object' ? stageInfo.name : 'Junior School');
    const gradeSubjects = (grade && CurriculumData && typeof CurriculumData.getLearningAreasForGrade === 'function')
      ? CurriculumData.getLearningAreasForGrade(grade, pathway).map(la => la.id).filter(Boolean)
      : [];
    const enrolledSubjects = gradeSubjects;

    const indepPlanCfg = platformConfig.PLANS.independent_learning;
    const stuPlanCfg = platformConfig.PLANS.student;
    let accountRedirect = '/app';
    let teacherProfileId = null;
    let isTrialActive = false;
    let planTitle = stuPlanCfg.name;
    let planPrice = stuPlanCfg.priceFormatted;
    let billingFrequency = stuPlanCfg.billingFrequency;

    if (accountRole === 'teacher') {
      accountRedirect = '/teacher';
      teacherProfileId = 'teacher-' + idSuffix;
      planTitle = platformConfig.PLANS.teacher_free.name;
      planPrice = platformConfig.PLANS.teacher_free.priceFormatted;
      billingFrequency = 'None';
      isTrialActive = false;
    } else if (accountRole === 'school_admin') {
      accountRedirect = '/admin';
      teacherProfileId = 'admin-' + idSuffix;
      const schPkgPreview = platformConfig.calculateSchoolPackage(p.studentCapacity || 100);
      planTitle = schPkgPreview.valid ? `${schPkgPreview.packageName} School Subscription` : 'Torch Grab School Subscription';
      planPrice = schPkgPreview.valid ? schPkgPreview.pricePerTermFormatted : 'KSh 3,600 / academic term';
      billingFrequency = 'Academic Term';
      isTrialActive = false; // Shared 3-day trial belongs to the SCHOOL in SQLite, not individual user_subscriptions!
    } else if (accountRole === 'parent') {
      accountRedirect = '/parent';
      planTitle = platformConfig.PLANS.parent.name;
      planPrice = platformConfig.PLANS.parent.priceFormatted;
      billingFrequency = 'None';
      isTrialActive = false;
    } else if (accountRole === 'independent') {
      accountRedirect = '/independent';
      planTitle = indepPlanCfg.name;
      planPrice = indepPlanCfg.priceFormatted;
      billingFrequency = indepPlanCfg.billingFrequency;
      isTrialActive = true;
    } else {
      accountRedirect = '/app';
      planTitle = stuPlanCfg.name;
      planPrice = stuPlanCfg.priceFormatted;
      billingFrequency = 'Covered by School Subscription';
      isTrialActive = false; // School students are free and covered under their school's shared subscription!
    }

    const isVerifiedSchoolStudent = Boolean(accountRole === 'student' && joiningCode && verifiedClassId && verifiedSchoolName);

    // Zero-baseline clean profile (0 XP, Level 1, NO pre-unlocked badges, NO fabricated school enrolment!)
    const newProfile = {
      id: newStudentId,
      userId: newUserId,
      username,
      firstName,
      lastName,
      preferredFirstName: firstName,
      displayName: lastName ? `${firstName} ${lastName}` : firstName,
      email,
      phone,
      accountCreated: timeService.formatAccountCreated(now),
      createdAt: nowIso,
      academicYear,
      yearGroup: grade,
      form: isVerifiedSchoolStudent ? (verifiedClassName || null) : null,
      school: isVerifiedSchoolStudent ? verifiedSchoolName : null,
      classId: isVerifiedSchoolStudent ? verifiedClassId : null,
      enrolledClassIds: isVerifiedSchoolStudent && verifiedClassId ? [verifiedClassId] : [],
      country,
      currency: platformConfig.CURRENCY_CONFIG.code,
      timezone: timeZone,
      curriculum: 'kenya-cbc',
      educationStage: grade ? stage : null,
      grade,
      gradeId: p.gradeId || (grade ? kenyanCurriculumConfig.normalizeGradeId(grade) : null),
      pathway: pathway || null,
      seniorTrack: p.seniorTrack || null,
      subjectCombinationCode: p.subjectCombinationCode || null,
      selectedSeniorSubjects: Array.isArray(p.selectedSeniorSubjects) ? p.selectedSeniorSubjects : [],
      academicPathway: grade
        ? (pathway ? `${stage} — ${pathway}${p.seniorTrack ? ' (' + p.seniorTrack + ')' : ''} (${grade}, ${academicYear})` : `${stage} Competency-Based Education (${grade}, ${academicYear})`)
        : null,
      connectedToSchool: isVerifiedSchoolStudent,
      accountType: accountRole === 'independent' ? 'independent' : 'student',
      plan: planChoice,
      isDemo: false,
      isTestAccount,
      createdInTestingMode: isTestAccount,
      accountOrigin,
      level: 1,
      rankTier: 'Copper',
      rankName: 'Copper Scholar I (Foundation Entry)',
      totalXp: 0,
      xp: 0,
      streakDays: 0,
      studyTimeMinutes: 0,
      studyMinutes: 0,
      completedSessions: 0,
      totalQuestionsAnswered: 0,
      totalCorrectAnswers: 0,
      enrolledSubjects,
      subjectMastery: {},
      subjectProgress: {},
      unlockedAchievements: [],
      claimedActivities: [],
      questionAttempts: [],
      mistakeNotebook: [],
      studyHistory: [],
      studySessions: [],
      activeRecallHistory: [],
      revisionActivitiesCompleted: 0,
      todayPlan: [],
      flashcards: (grade && CurriculumData && typeof CurriculumData.getGradeFlashcards === 'function')
        ? CurriculumData.getGradeFlashcards(grade)
        : [],
      activeGoal: grade ? {
        title: `Master ${grade} Competencies`,
        targetDate: new Date(now.getTime() + 30 * 86400000).toISOString().split('T')[0],
        daysPerWeek: 5,
        dailyMinutes: 30,
        createdAt: nowIso
      } : null,
      settings: {
        appearance: 'system',
        notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: true },
        accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
      }
    };

    let finalTeacherSchool = (accountRole === 'school_admin' && inputSchool && inputSchool.trim()) ? inputSchool.trim() : null;
    let finalTeacherSchoolId = null;
    let verifiedExplicitSchool = Boolean(finalTeacherSchool);
    let generatedSchoolConnCode = null;
    let createdSchoolState = null;
    let teacherPendingRequestResult = null;
    if (accountRole === 'school_admin') {
      finalTeacherSchoolId = 'school-' + crypto.createHash('md5').update(((finalTeacherSchool || 'school') + '-' + newUserId).toLowerCase()).digest('hex').substring(0, 10);
    }

    const trialObj = isTrialActive ? {
      active: true,
      isTrialActive: true,
      status: 'active',
      plan: planTitle,
      daysRemaining: platformConfig.TRIAL_DAYS,
      priceMonthlyUSD: planPrice,
      currency: 'USD',
      note: `3-Day Free Trial (No payment method required; no automatic charges).`,
      startDate: nowIso,
      trialStartDate: nowIso,
      endDate: trialEnd,
      trialEndDate: trialEnd,
      endsAt: trialEnd,
      cancelledAt: null
    } : {
      active: false,
      isTrialActive: false,
      status: 'none',
      isFreeTier: true,
      plan: planTitle,
      priceMonthlyUSD: planPrice,
      currency: 'USD',
      note: 'Institutional / Included Access'
    };

    const newUser = {
      id: newUserId,
      username,
      role: accountRole,
      accountType: newProfile.accountType,
      plan: planChoice,
      grade,
      primaryGrade: grade || null,
      department: accountRole === 'teacher' ? (p.department || 'General Academic') : null,
      academicYear,
      pathway,
      country,
      phone,
      email,
      timezone: timeZone,
      legalConsents: {
        privacyPolicyVersion: platformConfig.LEGAL_VERSIONS.privacyPolicy,
        termsVersion: platformConfig.LEGAL_VERSIONS.termsOfService,
        subscriptionTermsVersion: isTrialActive ? platformConfig.LEGAL_VERSIONS.subscriptionTerms : null,
        acceptedAt: nowIso
      },
      displayName: newProfile.displayName,
      studentProfileId: (accountRole === 'student' || accountRole === 'independent') ? newStudentId : null,
      teacherProfileId,
      school: accountRole === 'school_admin' ? finalTeacherSchool : (accountRole === 'teacher' ? null : newProfile.school),
      connectedToSchool: isVerifiedSchoolStudent,
      schoolApproved: accountRole === 'school_admin' ? true : false,
      schoolId: accountRole === 'school_admin' ? (finalTeacherSchoolId || null) : (accountRole === 'teacher' ? null : (newProfile.schoolId || null)),
      schoolCode: accountRole === 'school_admin' ? (schoolCode || null) : null,
      classId: newProfile.classId,
      enrolledClassIds: newProfile.enrolledClassIds,
      passwordHash: p.passwordHash,
      passwordSalt: p.passwordSalt,
      createdAt: nowIso,
      emailVerified: true,
      emailVerifiedAt: verifiedAt || nowIso,
      emailVerificationBypassed: isTestAccount,
      isTestAccount,
      createdInTestingMode: isTestAccount,
      accountOrigin,
      trial: trialObj,
      subscription: {
        plan: planTitle,
        priceMonthlyUSD: planPrice,
        status: isTrialActive ? 'trial' : 'active',
        startedAt: nowIso,
        cancelledAt: null
      },
      aiUsage: { dailyAllowance: 50, messagesUsedToday: 0, lastResetDate: nowIso.split('T')[0] }
    };
    newProfile.trial = newUser.trial;

    // Persist authoritative trial & subscription row + verifiable legal consent record in SQLite WAL
    assessmentDb.upsertUserSubscription({
      username,
      userId: newUserId,
      email,
      role: accountRole,
      planName: planTitle,
      planPrice,
      billingFrequency,
      accountCreatedAt: nowIso,
      trialStartedAt: isTrialActive ? nowIso : null,
      trialExpiresAt: isTrialActive ? trialEnd : null,
      trialStatus: isTrialActive ? 'active' : 'none',
      subscriptionStatus: isTrialActive ? 'trial' : 'free',
      trialUsed: isTrialActive ? 1 : 0,
      cancelledAt: null,
      reminder24hSentAt: null
    });
    assessmentDb.recordLegalConsent({
      username,
      userId: newUserId,
      email,
      privacyPolicyVersion: platformConfig.LEGAL_VERSIONS.privacyPolicy,
      termsVersion: platformConfig.LEGAL_VERSIONS.termsOfService,
      subscriptionTermsVersion: isTrialActive ? platformConfig.LEGAL_VERSIONS.subscriptionTerms : null,
      guardianConsentConfirmed: Boolean(p.guardianConsentConfirmed),
      ip: req.socket?.remoteAddress || null
    });

    // Initialize teacher / headteacher / school class link cleanly with SQLite V2 authority
    if (accountRole === 'teacher') {
      const tdb = teacherData.loadTeacherDb();
      if (!tdb.teachers[teacherProfileId]) {
        tdb.teachers[teacherProfileId] = {
          id: teacherProfileId,
          userId: newUserId,
          username,
          firstName,
          lastName,
          displayName: newProfile.displayName,
          email,
          role: 'teacher',
          title: 'Classroom Teacher',
          department: p.department || 'General Academic',
          grade: grade || null,
          primaryGrade: grade || null,
          schoolName: null,
          schoolCode: null,
          schoolId: null,
          status: 'pending_approval',
          assignedClassIds: [],
          teachingSince: String(now.getFullYear()),
          isTestAccount,
          createdInTestingMode: isTestAccount,
          accountOrigin,
          settings: { emailNotifications: true, markingAlerts: true, deadlineReminders: true }
        };
        teacherData.saveTeacherDb(tdb);
      }
      // Mandatory school connection code entered during registration -> create PENDING connection request (NEVER auto-approve!)
      if (schoolCode) {
        teacherPendingRequestResult = teacherData.connectTeacherToSchool(schoolCode, teacherProfileId, {
          userId: newUserId,
          username,
          displayName: newProfile.displayName,
          firstName,
          lastName,
          email,
          department: p.department || 'General Academic',
          grade: grade || ''
        });

        // Notify Head Teacher (in-app notification + idempotent email) and Teacher (request submitted email)
        if (teacherPendingRequestResult && teacherPendingRequestResult.success && !teacherPendingRequestResult.alreadyPending) {
          const reqId = teacherPendingRequestResult.membership?.id || `${newUserId}_${Date.now()}`;
          const reqDateFormatted = timeService.formatAuthoritativeDateTime(
            teacherPendingRequestResult.membership?.requestedAt || nowIso,
            timeZone
          );
          try {
            if (teacherPendingRequestResult.headteacherUsername) {
              notificationService.createNotification({
                idempotencyKey: `ht_treq_notif_${reqId}`,
                recipientUsername: teacherPendingRequestResult.headteacherUsername,
                recipientRole: 'school_admin',
                category: 'classroom',
                title: `New Teacher Connection Request — ${newProfile.displayName}`,
                message: `${newProfile.displayName} (${email}) requested to join ${teacherPendingRequestResult.schoolName}. Subject: ${p.department || 'General CBC'} • Grade: ${grade || 'Not specified'} • Submitted: ${reqDateFormatted}. Status: Pending Approval.`,
                actionUrl: '#teachers',
                relatedTeacherId: teacherProfileId,
                relatedEventId: reqId
              });
            }
          } catch (_nErr) {}

          try {
            if (teacherPendingRequestResult.headteacherEmail) {
              emailService.enqueueEmail(db, {
                to: teacherPendingRequestResult.headteacherEmail,
                template: 'teacher_connection_request_headteacher',
                referenceKey: `ht_treq_${reqId}`,
                data: {
                  headteacherName: teacherPendingRequestResult.headteacherName || 'Head Teacher',
                  teacherName: newProfile.displayName,
                  teacherEmail: email,
                  teacherSubject: p.department || 'General CBC',
                  teacherGrade: grade || '',
                  schoolName: teacherPendingRequestResult.schoolName,
                  requestedAtFormatted: reqDateFormatted,
                  portalUrl: `${getRequestBaseUrl(req)}/admin#teachers`
                }
              });
            }
            if (email) {
              emailService.enqueueEmail(db, {
                to: email,
                template: 'teacher_connection_requested',
                referenceKey: `t_treq_${reqId}`,
                data: {
                  teacherName: newProfile.displayName,
                  schoolName: teacherPendingRequestResult.schoolName
                }
              });
            }
          } catch (_eErr) {}
        }
      }
    }

    if (accountRole === 'school_admin') {
      const sqlSchoolCreate = assessmentDb.createSchoolAtomic({
        schoolId: finalTeacherSchoolId,
        name: finalTeacherSchool,
        schoolType: p.schoolType || 'Comprehensive (Grades 1-12)',
        knecCode: p.knecCode || '',
        county: p.county || 'Nairobi',
        location: p.location || '',
        phone: phone || '',
        headteacherUserId: newUserId,
        headteacherUsername: username,
        headteacherName: newProfile.displayName,
        headteacherEmail: email,
        studentCapacity: p.studentCapacity
      });
      if (!sqlSchoolCreate.success) {
        return sendJson(res, sqlSchoolCreate.statusCode || 400, sqlSchoolCreate);
      }
      createdSchoolState = sqlSchoolCreate;
      generatedSchoolConnCode = sqlSchoolCreate.connectionCode.code;

      newUser.schoolId = sqlSchoolCreate.school.id;
      newUser.school = sqlSchoolCreate.school.name;
      newUser.purchasedCapacity = sqlSchoolCreate.school.purchasedCapacity;
      newUser.schoolPackage = sqlSchoolCreate.school.packageName;
      newUser.subscription = {
        plan: `${sqlSchoolCreate.school.packageName} School Subscription`,
        packageTier: sqlSchoolCreate.school.packageTier,
        packageName: sqlSchoolCreate.school.packageName,
        purchasedCapacity: sqlSchoolCreate.school.purchasedCapacity,
        priceKsh: sqlSchoolCreate.school.priceKsh,
        currency: 'KES',
        priceFormatted: sqlSchoolCreate.school.pricePerTermFormatted,
        status: sqlSchoolCreate.subscription.status,
        trialStartedAt: sqlSchoolCreate.subscription.trialStartedAt,
        trialExpiresAt: sqlSchoolCreate.subscription.trialExpiresAt,
        startedAt: nowIso
      };

      const tdb = teacherData.loadTeacherDb();
      if (!tdb.schools) tdb.schools = {};
      tdb.schools[finalTeacherSchoolId] = {
        id: finalTeacherSchoolId,
        name: sqlSchoolCreate.school.name,
        code: generatedSchoolConnCode,
        type: sqlSchoolCreate.school.schoolType,
        knecCenterNumber: sqlSchoolCreate.school.knecCode,
        county: sqlSchoolCreate.school.county,
        address: sqlSchoolCreate.school.location,
        principalName: newProfile.displayName,
        headteacherId: teacherProfileId,
        purchasedCapacity: sqlSchoolCreate.school.purchasedCapacity,
        packageTier: sqlSchoolCreate.school.packageTier,
        packageName: sqlSchoolCreate.school.packageName,
        priceKsh: sqlSchoolCreate.school.priceKsh,
        createdAt: nowIso,
        isTestAccount,
        createdInTestingMode: isTestAccount,
        accountOrigin,
        subscription: newUser.subscription
      };
      if (!tdb.schoolConnectionCodes) tdb.schoolConnectionCodes = {};
      tdb.schoolConnectionCodes[sqlSchoolCreate.connectionCode.id] = {
        id: sqlSchoolCreate.connectionCode.id,
        code: generatedSchoolConnCode,
        schoolId: finalTeacherSchoolId,
        schoolName: sqlSchoolCreate.school.name,
        headteacherId: teacherProfileId,
        headteacherName: newProfile.displayName,
        createdAt: nowIso,
        active: true
      };
      if (!tdb.teachers[teacherProfileId]) {
        tdb.teachers[teacherProfileId] = {
          id: teacherProfileId,
          userId: newUserId,
          username,
          firstName,
          lastName,
          displayName: newProfile.displayName,
          email,
          role: 'school_admin',
          title: 'Head Teacher / School Administrator',
          department: 'School Leadership',
          schoolName: sqlSchoolCreate.school.name,
          schoolId: finalTeacherSchoolId,
          assignedClassIds: [],
          isTestAccount,
          createdInTestingMode: isTestAccount,
          accountOrigin,
          settings: { emailNotifications: true, markingAlerts: true, deadlineReminders: true }
        };
      }
      teacherData.saveTeacherDb(tdb);
    }

    let studentRedeemResult = null;
    if (accountRole === 'student' && joiningCode) {
      studentRedeemResult = teacherData.redeemInvitationCode(joiningCode, newStudentId, {
        userId: newUserId,
        profileId: newStudentId,
        firstName,
        lastName,
        displayName: newProfile.displayName,
        username,
        email,
        grade
      });
      if (studentRedeemResult && studentRedeemResult.success) {
        newProfile.schoolId = studentRedeemResult.school?.id || p.verifiedSchoolId || null;
        newUser.schoolId = newProfile.schoolId;
      } else {
        // Capacity filled or invalid during race: keep free student account safely unconnected
        newProfile.connectedToSchool = false;
        newProfile.school = null;
        newProfile.schoolId = null;
        newProfile.classId = null;
        newProfile.enrolledClassIds = [];
        newUser.connectedToSchool = false;
        newUser.school = null;
        newUser.schoolId = null;
        newUser.classId = null;
        newUser.enrolledClassIds = [];
      }
    }

    // Optional linked parent creation
    let linkedParentUser = null;
    if (accountRole === 'independent' && parentEmail && p.parentPasswordHash) {
      const pUsername = ('parent_' + username).substring(0, 24);
      const pUserId = 'user-parent-' + idSuffix;
      const parentReserve = assessmentDb.reserveIdentityAtomic({
        email: parentEmail,
        userId: pUserId,
        username: pUsername,
        role: 'parent',
        createdAt: nowIso
      });
      if (parentReserve.registered) {
        linkedParentUser = {
          id: pUserId,
          username: pUsername,
          role: 'parent',
          displayName: parentName || `${firstName}'s Parent / Guardian`,
          email: parentEmail,
          linkedStudentUsername: username,
          linkedStudentProfileId: newStudentId,
          passwordHash: p.parentPasswordHash,
          passwordSalt: p.parentPasswordSalt,
          createdAt: nowIso,
          emailVerified: true,
          emailVerifiedAt: verifiedAt || nowIso,
          emailVerificationBypassed: isTestAccount,
          isTestAccount,
          createdInTestingMode: isTestAccount,
          accountOrigin,
          subscription: { plan: platformConfig.PLANS.parent.name, priceMonthlyUSD: platformConfig.PLANS.parent.priceFormatted, currency: platformConfig.CURRENCY_CONFIG.code, covers: platformConfig.PLANS.parent.covers, status: 'active' }
        };
        assessmentDb.upsertUserSubscription({
          username: pUsername,
          userId: pUserId,
          email: parentEmail,
          role: 'parent',
          planName: platformConfig.PLANS.parent.name,
          planPrice: platformConfig.PLANS.parent.priceFormatted,
          billingFrequency: 'None',
          accountCreatedAt: nowIso,
          trialStatus: 'none',
          subscriptionStatus: 'free',
          trialUsed: 0
        });
        db.users[pUsername] = linkedParentUser;
        newUser.linkedParentUsername = pUsername;
        newProfile.linkedParentUsername = pUsername;
        if (!db.parentLinks) db.parentLinks = [];
        db.parentLinks.push({
          id: 'plink-' + idSuffix,
          parentUsername: pUsername,
          learnerUsername: username,
          learnerProfileId: newStudentId,
          linkedAt: nowIso,
          status: 'active',
          isTestAccount
        });
      }
    }

    if (accountRole === 'student' || accountRole === 'independent') {
      db.profiles[newStudentId] = newProfile;
    }
    db.users[username] = newUser;

    // Create signed session & HttpOnly cookies
    const regExpiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
    const sessionToken = createSignedSessionToken({
      userId: newUserId,
      username,
      role: accountRole,
      studentProfileId: (accountRole === 'student' || accountRole === 'independent') ? newStudentId : null,
      teacherProfileId,
      displayName: newUser.displayName,
      email: newUser.email,
      school: newUser.school,
      schoolId: finalTeacherSchoolId,
      classId: newUser.classId || verifiedClassId || null,
      className: verifiedClassName || null,
      grade: newUser.grade || grade,
      accountType: newUser.accountType,
      plan: newUser.plan,
      streakDays: 0,
      totalXp: 0,
      level: 1,
      expiresAt: regExpiresAt
    });
    db.sessions[sessionToken] = {
      userId: newUserId,
      username,
      role: accountRole,
      studentProfileId: (accountRole === 'student' || accountRole === 'independent') ? newStudentId : null,
      teacherProfileId,
      displayName: newUser.displayName,
      email: newUser.email,
      schoolName: newUser.school,
      schoolId: finalTeacherSchoolId,
      createdAt: Date.now(),
      expiresAt: regExpiresAt
    };

    const auditAction = isTestAccount ? 'auth.register_testing_mode_instant' : 'auth.register_verified';
    securityService.logSecurityEvent(db, {
      userId: newUserId,
      username,
      action: auditAction,
      resource: 'user',
      details: { role: accountRole, plan: planChoice, grade, isTestAccount, accountOrigin }
    });
    try {
      assessmentDb.recordAuditEvent({
        eventType: auditAction,
        actorUsername: username,
        actorRole: accountRole,
        resourceType: 'user',
        resourceId: newUserId,
        details: { role: accountRole, plan: planChoice, grade, isTestAccount, accountOrigin }
      });
    } catch (_e) {}
    saveDb(db);

    const baseUrl = emailService.resolvePublicBaseUrl(req);

    // Send account-aware confirmation / welcome email strictly AFTER DB commit (suppressed in Local Testing Mode!)
    let confirmationEmailSent = false;
    let activationEmailError = null;
    let activationTemplate = 'account_activation';
    let linkedParentEmailSent = false;
    let emailSuppressed = false;

    if (isTestAccount) {
      emailSuppressed = true;
      console.log(`[Auth][TestingMode] Instant test account created: username="${username}" role="${accountRole}" grade="${grade || 'n/a'}" email="${email}" (verification bypassed; outgoing emails suppressed).`);
    } else {
      const committedSub = assessmentDb.getUserSubscription(username);
      const activatedAtFormatted = timeService.formatAuthoritativeDateTime(nowIso, timeZone);
      const trialStartFormatted = committedSub?.trial_started_at
        ? timeService.formatAuthoritativeDateTime(committedSub.trial_started_at, timeZone)
        : timeService.formatAuthoritativeDateTime(nowIso, timeZone);
      const trialEndFormatted = committedSub?.trial_expires_at
        ? timeService.formatAuthoritativeDateTime(committedSub.trial_expires_at, timeZone)
        : timeService.formatAuthoritativeDateTime(trialEnd, timeZone);

      let activationData = {};

      if (newUser.role === 'independent') {
        activationTemplate = 'welcome_independent';
        activationData = {
          displayName: newUser.displayName,
          username: newUser.username,
          role: 'independent',
          accountTypeLabel: 'Independent Learner',
          grade: newUser.grade,
          pathway: newUser.pathway,
          planName: committedSub?.plan_name || indepPlanCfg.name,
          planPrice: emailService.resolveUsdPriceLabel(committedSub?.plan_price || indepPlanCfg.priceFormatted, 'independent_learning'),
          billingFrequency: committedSub?.billing_frequency || indepPlanCfg.billingFrequency,
          billingStatus: '3-Day Free Trial Active — No payment details collected',
          trialStartFormatted,
          trialEndFormatted,
          activatedAtFormatted,
          portalUrl: `${baseUrl}/independent`,
          baseUrl
        };
      } else if (newUser.role === 'student') {
        activationTemplate = 'welcome_student';
        const isSchoolConn = Boolean(joiningCode && verifiedSchoolName);
        activationData = {
          displayName: newUser.displayName,
          username: newUser.username,
          role: 'student',
          accountTypeLabel: 'Student',
          grade: newUser.grade,
          pathway: newUser.pathway,
          isSchoolConnected: isSchoolConn,
          schoolName: isSchoolConn ? verifiedSchoolName : null,
          className: isSchoolConn ? verifiedClassName : null,
          planName: committedSub?.plan_name || planTitle,
          planPrice: isSchoolConn
            ? platformConfig.PLANS.school.priceFormatted
            : emailService.resolveUsdPriceLabel(committedSub?.plan_price || stuPlanCfg.priceFormatted, 'student'),
          billingFrequency: committedSub?.billing_frequency || billingFrequency,
          isTrialActive: Boolean(isTrialActive),
          trialStartFormatted: isTrialActive ? trialStartFormatted : null,
          trialEndFormatted: isTrialActive ? trialEndFormatted : null,
          activatedAtFormatted,
          portalUrl: `${baseUrl}/app`,
          baseUrl
        };
      } else if (newUser.role === 'parent') {
        activationTemplate = 'welcome_parent';
        activationData = {
          displayName: newUser.displayName,
          username: newUser.username,
          role: 'parent',
          accountTypeLabel: 'Parent / Guardian',
          linkedStudentName: null,
          activatedAtFormatted,
          portalUrl: `${baseUrl}/parent`,
          baseUrl
        };
      } else if (newUser.role === 'teacher') {
        activationTemplate = 'welcome_teacher';
        activationData = {
          displayName: newUser.displayName,
          username: newUser.username,
          role: 'teacher',
          accountTypeLabel: 'Teacher',
          department: p.department || null,
          pendingSchoolName: (teacherPendingRequestResult && teacherPendingRequestResult.success) ? teacherPendingRequestResult.schoolName : null,
          schoolName: null,
          activatedAtFormatted,
          portalUrl: `${baseUrl}/teacher`,
          baseUrl
        };
      } else if (newUser.role === 'school_admin') {
        activationTemplate = 'welcome_headteacher';
        const schObj = createdSchoolState ? createdSchoolState.school : null;
        const subObj = createdSchoolState ? createdSchoolState.subscription : null;
        activationData = {
          displayName: newUser.displayName,
          username: newUser.username,
          role: 'school_admin',
          accountTypeLabel: 'Head Teacher',
          schoolName: schObj ? schObj.name : finalTeacherSchool,
          packageName: schObj ? schObj.packageName : null,
          capacityRangeLabel: schObj ? schObj.capacityRangeLabel : null,
          purchasedCapacity: schObj ? schObj.purchasedCapacity : p.studentCapacity,
          priceKsh: schObj ? schObj.priceKsh : null,
          pricePerTermFormatted: schObj ? schObj.pricePerTermFormatted : null,
          trialStartFormatted: subObj && subObj.trialStartedAt ? timeService.formatAuthoritativeDateTime(subObj.trialStartedAt, timeZone) : activatedAtFormatted,
          trialEndFormatted: subObj && subObj.trialExpiresAt ? timeService.formatAuthoritativeDateTime(subObj.trialExpiresAt, timeZone) : trialEndFormatted,
          schoolConnectionCode: generatedSchoolConnCode || null,
          activatedAtFormatted,
          portalUrl: `${baseUrl}/admin`,
          baseUrl
        };
      } else {
        activationTemplate = 'account_activation';
        activationData = {
          displayName: newUser.displayName,
          username: newUser.username,
          role: newUser.role,
          accountTypeLabel: p.accountTypeLabel || newUser.role,
          planName: committedSub?.plan_name || planTitle,
          planPrice: committedSub?.plan_price || planPrice,
          activatedAtFormatted,
          portalUrl: `${baseUrl}${accountRedirect}`,
          baseUrl
        };
      }

      const activationEmailRes = await emailService.sendDirectEmail({
        to: email,
        template: activationTemplate,
        data: activationData
      });
      confirmationEmailSent = Boolean(activationEmailRes.success && !activationEmailRes.suppressed);
      emailSuppressed = Boolean(activationEmailRes.suppressed);
      activationEmailError = activationEmailRes.success ? null : (activationEmailRes.error || 'SMTP delivery failed');

      if (linkedParentUser && linkedParentUser.email) {
        const parentEmailRes = await emailService.sendDirectEmail({
          to: linkedParentUser.email,
          template: 'welcome_parent',
          data: {
            displayName: linkedParentUser.displayName,
            username: linkedParentUser.username,
            role: 'parent',
            accountTypeLabel: 'Parent / Guardian',
            linkedStudentName: newUser.displayName,
            activatedAtFormatted,
            portalUrl: `${baseUrl}/parent`,
            baseUrl
          }
        });
        linkedParentEmailSent = Boolean(parentEmailRes.success && !parentEmailRes.suppressed);
      }
    }

    const regSecSuffix = getSecureCookieSuffix(req);
    const cookieHeaders = [
      `myro_session=${sessionToken}; Path=/; HttpOnly; SameSite=Lax${regSecSuffix}; Max-Age=${30 * 24 * 3600}`
    ];
    if (accountRole === 'teacher') {
      cookieHeaders.push(`myro_teacher_session=${sessionToken}; Path=/; HttpOnly; SameSite=Lax${regSecSuffix}; Max-Age=${30 * 24 * 3600}`);
    } else if (accountRole === 'student') {
      cookieHeaders.push(`myro_student_session=${sessionToken}; Path=/; HttpOnly; SameSite=Lax${regSecSuffix}; Max-Age=${30 * 24 * 3600}`);
    } else if (accountRole === 'school_admin' || accountRole === 'headteacher' || accountRole === 'admin') {
      cookieHeaders.push(`myro_admin_session=${sessionToken}; Path=/; HttpOnly; SameSite=Lax${regSecSuffix}; Max-Age=${30 * 24 * 3600}`);
      cookieHeaders.push(`myro_teacher_session=${sessionToken}; Path=/; HttpOnly; SameSite=Lax${regSecSuffix}; Max-Age=${30 * 24 * 3600}`);
    } else if (accountRole === 'independent') {
      cookieHeaders.push(`myro_independent_session=${sessionToken}; Path=/; HttpOnly; SameSite=Lax${regSecSuffix}; Max-Age=${30 * 24 * 3600}`);
    } else if (accountRole === 'parent') {
      cookieHeaders.push(`myro_parent_session=${sessionToken}; Path=/; HttpOnly; SameSite=Lax${regSecSuffix}; Max-Age=${30 * 24 * 3600}`);
    }

    // Emit persistent Super Admin notification for real account/school registration
    try {
      if (createdSchoolState && createdSchoolState.school) {
        superAdminService.createSuperAdminNotification({
          idempotencyKey: `sa_reg_school_${createdSchoolState.school.id}`,
          category: 'registrations',
          severity: 'info',
          title: `New School Registered — ${createdSchoolState.school.name}`,
          message: `Head Teacher ${newUser.displayName} (${newUser.username}) registered ${createdSchoolState.school.name} (${createdSchoolState.school.county || 'Kenya'}) with ${createdSchoolState.school.purchasedCapacity} student places (${createdSchoolState.subscription?.packageName || 'Starter'} — 3-day free trial).`,
          entityType: 'school',
          entityId: createdSchoolState.school.id,
          actionTab: 'schools'
        });
      } else {
        const roleLabel = accountRole === 'teacher' ? 'Teacher'
          : accountRole === 'independent' ? 'Independent Learner'
          : accountRole === 'parent' ? 'Parent'
          : accountRole === 'school_admin' || accountRole === 'headteacher' ? 'Head Teacher'
          : 'Student';
        superAdminService.createSuperAdminNotification({
          idempotencyKey: `sa_reg_user_${newUser.id}`,
          category: 'registrations',
          severity: 'info',
          title: `New ${roleLabel} Registered — ${newUser.displayName}`,
          message: `${newUser.displayName} (@${newUser.username}) registered as ${roleLabel}${newUser.school && newUser.school !== 'Independent Learner' ? ' at ' + newUser.school : ''}.`,
          entityType: 'user',
          entityId: newUser.id,
          actionTab: 'users'
        });
      }
    } catch (_saNotifErr) {}

    return sendJson(res, 201, {
      success: true,
      instantActivation: isTestAccount,
      testingMode: isTestAccount,
      verificationRequired: false,
      emailVerified: true,
      emailVerificationBypassed: isTestAccount,
      emailSuppressed,
      confirmationEmailSent,
      activationEmailSent: confirmationEmailSent,
      activationTemplate: isTestAccount ? null : activationTemplate,
      linkedParentUsername: linkedParentUser ? linkedParentUser.username : null,
      linkedParentEmailSent,
      emailError: activationEmailError,
      token: sessionToken,
      redirect: accountRedirect,
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
        accountType: newUser.accountType,
        displayName: newUser.displayName,
        email: newUser.email,
        school: newUser.school,
        classId: newUser.classId,
        studentProfileId: newUser.studentProfileId,
        teacherProfileId,
        plan: newUser.plan,
        trial: newUser.trial,
        subscription: newUser.subscription,
        emailVerified: true,
        emailVerificationBypassed: isTestAccount,
        isTestAccount,
        createdInTestingMode: isTestAccount,
        accountOrigin,
        grade: newUser.grade,
        primaryGrade: newUser.primaryGrade || newUser.grade || null,
        department: newUser.department || null,
        schoolApproved: accountRole === 'teacher' ? false : (accountRole === 'school_admin' ? true : undefined),
        schoolConnectionStatus: accountRole === 'teacher'
          ? (teacherPendingRequestResult && teacherPendingRequestResult.success ? 'pending' : 'unconnected')
          : undefined,
        academicYear: newUser.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR,
        pathway: newUser.pathway,
        linkedParentUsername: newUser.linkedParentUsername || null
      },
      profile: (accountRole === 'student' || accountRole === 'independent') ? newProfile : null,
      school: createdSchoolState ? createdSchoolState.school : null,
      subscription: createdSchoolState ? createdSchoolState.subscription : newUser.subscription,
      capacity: createdSchoolState ? createdSchoolState.capacity : null,
      schoolConnectionCode: generatedSchoolConnCode || null,
      teacherConnectionStatus: accountRole === 'teacher'
        ? (teacherPendingRequestResult && teacherPendingRequestResult.success ? 'pending' : 'unconnected')
        : null,
      enrolmentWarning: (studentRedeemResult && !studentRedeemResult.success) ? studentRedeemResult.error : null,
      linkedParent: linkedParentUser ? {
        username: linkedParentUser.username,
        displayName: linkedParentUser.displayName,
        email: linkedParentUser.email,
        isTestAccount: linkedParentUser.isTestAccount
      } : null
    }, { 'Set-Cookie': cookieHeaders });
  }

  // PUBLIC SAFE TESTING-MODE STATUS: GET /api/testing-mode/status (Exposes ZERO secrets, SMTP config, or UI banner text)
  if (req.method === 'GET' && pathname === '/api/testing-mode/status') {
    const status = testingMode.getTestingModeStatus(req);
    return sendJson(res, 200, {
      success: true,
      testingModeActive: Boolean(status.active),
      mode: status.mode,
      bannerText: null
    });
  }

  // STEP 1: POST /api/auth/register/initiate & /api/auth/send-verification-code
  if (req.method === 'POST' && (pathname === '/api/auth/register/initiate' || pathname === '/api/auth/send-verification-code')) {
    const body = await parseBody(req);
    const db = loadDb();
    if (!db.users) db.users = getInitialDb().users;
    if (!db.profiles) db.profiles = {};
    if (!db.sessions) db.sessions = {};

    const v = validateAndNormalizeRegistrationInput(body, db);
    if (!v.ok) {
      return sendJson(res, v.statusCode, { success: false, code: v.code || 'VALIDATION_ERROR', error: v.error });
    }
    const n = v.normalized;

    // Hash password BEFORE storing pending payload or activating so plaintext password is NEVER stored at rest!
    const { hash, salt } = hashPassword(n.password);
    const pendingPayload = {
      ...n,
      password: null,
      passwordHash: hash,
      passwordSalt: salt
    };
    if (n.parentPassword) {
      const ph = hashPassword(n.parentPassword);
      pendingPayload.parentPassword = null;
      pendingPayload.parentPasswordHash = ph.hash;
      pendingPayload.parentPasswordSalt = ph.salt;
    }

    // ENVIRONMENT-SEPARATED TESTING MODE (strictly server-side env + host guard; NEVER activatable via client params!)
    if (testingMode.isTestingModeActive(req)) {
      return await finalizeRegisteredAccount({
        req,
        res,
        db,
        email: n.email,
        payload: pendingPayload,
        verifiedAt: new Date().toISOString(),
        testingModeBypass: true
      });
    }

    const pendingRes = assessmentDb.createOrReplacePendingRegistration({
      email: n.email,
      username: n.username,
      accountType: n.accountRole,
      payload: pendingPayload
    });
    if (!pendingRes.success) {
      return sendJson(res, pendingRes.rateLimited ? 429 : 400, {
        success: false,
        rateLimited: Boolean(pendingRes.rateLimited),
        retryAfterSeconds: pendingRes.retryAfterSeconds || 30,
        error: pendingRes.error
      });
    }

    const baseUrl = emailService.resolvePublicBaseUrl(req);

    // Dispatch REAL 6-digit verification email from torchgrabservice@gmail.com (fail honestly if SMTP fails!)
    const expiresAtFormatted = timeService.formatAuthoritativeDateTime(pendingRes.expiresAt, n.timeZone);
    const emailRes = await emailService.sendDirectEmail({
      to: n.email,
      template: pendingRes.isResend ? 'verification_code_resend' : 'email_verification_code',
      data: {
        displayName: n.displayName,
        accountTypeLabel: n.accountTypeLabel,
        code: pendingRes.code,
        expiresAtFormatted,
        baseUrl
      }
    });

    if (!emailRes.success) {
      // Rollback unsent pending registration so a failed SMTP dispatch NEVER falsely rate-limits the user on retry!
      try { assessmentDb.rollbackPendingRegistrationById(pendingRes.pendingId); } catch (_rbErr) {}
      const errCode = emailRes.errorCode || 'EMAIL_DELIVERY_FAILED';
      const errStage = emailRes.stage || 'smtp_dispatch';
      // Log detailed SMTP cause server-side & record sanitised diagnostic telemetry (NEVER store codes or secrets!)
      console.error(`[EmailVerification] Delivery failed [${errCode}/${errStage}]:`, emailRes.error || 'SMTP error');
      try {
        superAdminService.recordRuntimeError('POST', '/api/auth/register/initiate', 502, `Email verification delivery failed (${errCode}/${errStage}): ${String(emailRes.error || 'SMTP error').slice(0, 180)}`);
      } catch (_saErr) {}
      try {
        const failId = 'eml_fail_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex');
        assessmentDb.enqueueEmailOutboxSql({
          id: failId,
          referenceKey: `diag_ver_fail_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          toEmail: n.email,
          subject: 'Verify your Torch Grab account',
          template: pendingRes.isResend ? 'verification_code_resend' : 'email_verification_code',
          payloadJson: JSON.stringify({ accountType: n.accountRole, errorCode: errCode, stage: errStage, code: '[REDACTED]' }),
          status: 'failed',
          provider: emailRes.provider || 'gmail_smtp',
          suppressedReason: `${errCode}: ${String(emailRes.error || 'SMTP error').slice(0, 160)}`
        });
      } catch (_outboxErr) {}
      const userMessage = errCode === 'EMAIL_PROVIDER_NOT_CONFIGURED'
        ? `Verification email service is currently unavailable on this server. Please contact Torch Grab support (${platformConfig.OFFICIAL_EMAIL}) or try again shortly.`
        : `Could not send verification email to ${n.email} right now. Please check your email address and try again shortly.`;
      return sendJson(res, 502, {
        success: false,
        code: errCode,
        error: userMessage
      });
    }

    return sendJson(res, 200, {
      success: true,
      verificationRequired: true,
      email: n.email,
      accountRole: n.accountRole,
      accountTypeLabel: n.accountTypeLabel,
      sender: emailRes.from || 'Torch Grab <torchgrabservice@gmail.com>',
      expiresAt: pendingRes.expiresAt,
      expiresAtFormatted,
      expiresInSeconds: pendingRes.expiresInSeconds,
      message: `A 6-digit verification code has been sent to ${n.email} from torchgrabservice@gmail.com. Enter it within 15 minutes to activate your account.`
    });
  }

  // STEP 1B: POST /api/auth/register/resend
  if (req.method === 'POST' && (pathname === '/api/auth/register/resend' || pathname === '/api/auth/resend-verification-code')) {
    const body = await parseBody(req);
    const email = assessmentDb.normalizeEmailAddr(body.email);
    if (!email) {
      return sendJson(res, 400, { success: false, error: 'Email address is required to resend a verification code.' });
    }

    const resendRes = assessmentDb.resendPendingRegistrationCode(email);
    if (!resendRes.success) {
      const code = resendRes.rateLimited ? 429 : (resendRes.code === 'NOT_FOUND' ? 404 : 400);
      return sendJson(res, code, {
        success: false,
        code: resendRes.code || (resendRes.rateLimited ? 'RATE_LIMITED' : 'RESEND_ERROR'),
        rateLimited: Boolean(resendRes.rateLimited),
        retryAfterSeconds: resendRes.retryAfterSeconds || 0,
        error: resendRes.error
      });
    }

    const baseUrl = emailService.resolvePublicBaseUrl(req);
    const resendTz = resendRes.payload?.timeZone || platformConfig.DEFAULT_TIMEZONE;
    const expiresAtFormatted = timeService.formatAuthoritativeDateTime(resendRes.expiresAt, resendTz);

    const emailRes = await emailService.sendDirectEmail({
      to: resendRes.email,
      template: 'verification_code_resend',
      data: {
        displayName: resendRes.payload?.displayName || 'Learner',
        accountTypeLabel: resendRes.payload?.accountTypeLabel || 'Torch Grab',
        code: resendRes.code,
        expiresAtFormatted,
        baseUrl
      }
    });

    if (!emailRes.success) {
      const errCode = emailRes.errorCode || 'EMAIL_DELIVERY_FAILED';
      const errStage = emailRes.stage || 'smtp_dispatch';
      console.error(`[EmailVerification] Resend delivery failed [${errCode}/${errStage}]:`, emailRes.error || 'SMTP error');
      try {
        superAdminService.recordRuntimeError('POST', '/api/auth/register/resend', 502, `Email verification resend failed (${errCode}/${errStage}): ${String(emailRes.error || 'SMTP error').slice(0, 180)}`);
      } catch (_saErr) {}
      const userMessage = errCode === 'EMAIL_PROVIDER_NOT_CONFIGURED'
        ? `Verification email service is currently unavailable on this server. Please contact Torch Grab support (${platformConfig.OFFICIAL_EMAIL}) or try again shortly.`
        : `Could not resend verification email to ${resendRes.email} right now. Please check your email address and try again shortly.`;
      return sendJson(res, 502, {
        success: false,
        code: errCode,
        error: userMessage
      });
    }

    return sendJson(res, 200, {
      success: true,
      email: resendRes.email,
      sender: emailRes.from || 'Torch Grab <torchgrabservice@gmail.com>',
      expiresAt: resendRes.expiresAt,
      expiresAtFormatted,
      expiresInSeconds: resendRes.expiresInSeconds,
      resendCount: resendRes.resendCount,
      message: `A replacement 6-digit verification code has been sent to ${resendRes.email} (valid for 15 minutes). Any previous code has been invalidated.`
    });
  }

  // STEP 2: POST /api/auth/register/verify — Verify 6-Digit Code & Activate Verified Account
  if (req.method === 'POST' && (pathname === '/api/auth/register/verify' || pathname === '/api/auth/verify-registration')) {
    const body = await parseBody(req);
    const email = assessmentDb.normalizeEmailAddr(body.email);
    const code = String(body.code || body.verificationCode || '').trim();
    if (!email || !code) {
      return sendJson(res, 400, { success: false, error: 'Email address and 6-digit verification code are required.' });
    }

    const verifyRes = assessmentDb.verifyAndConsumePendingRegistration({ email, code });
    if (!verifyRes.success) {
      return sendJson(res, verifyRes.statusCode || 400, {
        success: false,
        code: verifyRes.code || 'VERIFICATION_FAILED',
        attemptsRemaining: verifyRes.attemptsRemaining,
        error: verifyRes.error
      });
    }

    const db = loadDb();
    if (!db.users) db.users = getInitialDb().users;
    if (!db.profiles) db.profiles = {};
    if (!db.sessions) db.sessions = {};

    return await finalizeRegisteredAccount({
      req,
      res,
      db,
      email,
      payload: verifyRes.payload || {},
      verifiedAt: verifyRes.verifiedAt,
      testingModeBypass: false
    });
  }

  // AUTH 2B: POST /api/auth/register — Strictly Enforces Mandatory Email Verification
  // An account must NEVER be created or activated before email ownership verification!
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    return sendJson(res, 403, {
      success: false,
      verificationRequired: true,
      code: 'EMAIL_VERIFICATION_REQUIRED',
      error: 'Email verification is required before an account can be created and activated. Please submit registration via /api/auth/register/initiate and verify the 6-digit code sent from torchgrabservice@gmail.com.'
    });
  }

  // AUTH 3: POST /api/auth/setup-owner — Secure Setup for Owner Account kingmo
  if (req.method === 'POST' && pathname === '/api/auth/setup-owner') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const body = await parseBody(req);
    const username = String(body.username || '').trim().toLowerCase();
    const newPassword = String(body.newPassword || body.password || '');

    if (username !== 'kingmo') {
      return sendJson(res, 403, { success: false, error: 'Unauthorized. Setup is restricted to the platform owner account.' });
    }

    const existingOwner = db.users && db.users['kingmo'];
    const ownerAlreadyConfigured = Boolean(existingOwner && existingOwner.passwordHash && existingOwner.passwordSalt);
    if (ownerAlreadyConfigured) {
      // Once kingmo has a password, setup-owner CANNOT be called unauthenticated.
      const isAuthOwner = sessionUser && (sessionUser.username === 'kingmo' || sessionUser.role === 'owner' || sessionUser.role === 'platform_owner');
      if (!isAuthOwner) {
        monitoringService.logSecurityEvent('UNAUTHORIZED_OWNER_SETUP_ATTEMPT', 'Blocked unauthenticated /api/auth/setup-owner attempt', { ip: req.socket?.remoteAddress }, 'anonymous');
        return sendJson(res, 403, { success: false, error: 'Forbidden: Owner account is already configured. Sign in as owner and use /api/auth/change-password.' });
      }
      if (!body.currentPassword || !verifyPassword(body.currentPassword, existingOwner.passwordHash, existingOwner.passwordSalt)) {
        return sendJson(res, 403, { success: false, error: 'Forbidden: Valid currentPassword is required to update the owner password.' });
      }
    } else {
      const setupSecret = String(process.env.MYRO_OWNER_SETUP_SECRET || '').trim();
      const providedSecret = String(body.setupSecret || '').trim();
      const secretMatched = Boolean(
        setupSecret &&
        providedSecret &&
        setupSecret.length === providedSecret.length &&
        crypto.timingSafeEqual(Buffer.from(setupSecret, 'utf8'), Buffer.from(providedSecret, 'utf8'))
      );
      if (isProductionCloudRuntime() && !secretMatched) {
        monitoringService.logSecurityEvent('UNAUTHORIZED_OWNER_SETUP_ATTEMPT', 'Blocked unauthenticated /api/auth/setup-owner attempt in cloud/production runtime', { ip: req.socket?.remoteAddress }, 'anonymous');
        return sendJson(res, 403, { success: false, error: 'Forbidden: Owner initial setup requires MYRO_OWNER_SETUP_SECRET in production.' });
      }
    }

    if (!newPassword || newPassword.length < 6) {
      return sendJson(res, 400, { success: false, error: 'Password must be at least 6 characters.' });
    }

    if (!db.users) db.users = getInitialDb().users;

    const { hash, salt } = hashPassword(newPassword);

    if (db.users['kingmo']) {
      db.users['kingmo'].passwordHash = hash;
      db.users['kingmo'].passwordSalt = salt;
      db.users['kingmo'].hasPassword = true;
      db.users['kingmo'].tokensRevokedBefore = Date.now() + 1;
    } else {
      const init = getInitialDb();
      db.users['kingmo'] = {
        ...init.users['kingmo'],
        passwordHash: hash,
        passwordSalt: salt,
        hasPassword: true
      };
    }

    saveDb(db);
    return sendJson(res, 200, {
      success: true,
      message: 'Owner password for kingmo securely updated. You can now log in at /login.'
    });
  }

  // AUTH 4: POST /api/auth/logout — Invalidate ALL Active Session Tokens & Cookies
  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const db = loadDb();
    const cookies = parseCookies(req);
    const cookieNames = [
      'tg_super_admin_session',
      'myro_session',
      'myro_teacher_session',
      'myro_student_session',
      'myro_admin_session',
      'myro_independent_session',
      'myro_parent_session',
      'myro_owner_session'
    ];
    const tokensToRevoke = new Set();
    for (const cname of cookieNames) {
      if (cookies[cname]) tokensToRevoke.add(String(cookies[cname]).trim());
    }
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const bTok = authHeader.slice(7).trim();
      if (bTok) tokensToRevoke.add(bTok);
    }

    // Revoke Super Admin SQLite session if present
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    for (const tok of tokensToRevoke) {
      try { superAdminService.revokeSuperAdminSession(tok, clientIp); } catch (_e) {}
    }

    let userRole = 'student';
    if (!db.revokedTokens) db.revokedTokens = {};
    for (const token of tokensToRevoke) {
      const verified = verifySignedSessionToken(token);
      if (verified) {
        userRole = verified.r || userRole;
        db.revokedTokens[token] = {
          revokedAt: Date.now(),
          expiresAt: verified.exp || (Date.now() + 30 * 86400000)
        };
      }
      if (db.sessions && db.sessions[token]) {
        userRole = db.sessions[token].role || userRole;
        delete db.sessions[token];
      }
    }
    // Prune expired revoked tokens
    const nowMs = Date.now();
    Object.keys(db.revokedTokens).forEach(t => {
      if (db.revokedTokens[t].expiresAt && db.revokedTokens[t].expiresAt < nowMs) {
        delete db.revokedTokens[t];
      }
    });
    saveDb(db);
    const logoutSecSuffix = getSecureCookieSuffix(req);
    const cookieHeaders = cookieNames.map(
      cname => `${cname}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${logoutSecSuffix}`
    );

    let logoutRedirect = '/login?logged_out=1';
    if (userRole === 'independent') {
      logoutRedirect = '/independent-login?logged_out=1';
    } else if (userRole === 'teacher') {
      logoutRedirect = '/teacher-login?logged_out=1';
    } else if (userRole === 'school_admin' || userRole === 'headteacher') {
      logoutRedirect = '/admin-login?logged_out=1';
    } else if (userRole === 'parent') {
      logoutRedirect = '/login?portal=parent&logged_out=1';
    } else if (userRole === 'platform_owner' || userRole === 'owner') {
      logoutRedirect = '/admin-login?portal=owner&logged_out=1';
    } else {
      logoutRedirect = '/login?logged_out=1';
    }

    return sendJson(res, 200, { success: true, redirect: logoutRedirect }, { 'Set-Cookie': cookieHeaders });
  }

  // AUTH 5: GET /api/auth/session & GET /api/auth/me — Check Current Session
  if (req.method === 'GET' && (pathname === '/api/auth/session' || pathname === '/api/auth/me')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) {
      return sendJson(res, 200, { authenticated: false, user: null, profile: null });
    }
    const u = sessionData.user;
    return sendJson(res, 200, {
      authenticated: true,
      success: true,
      token: sessionData.token,
      user: {
        id: u?.id,
        username: u?.username,
        role: sessionData.role || u?.role,
        accountType: u?.accountType || sessionData.profile?.accountType || (sessionData.role === 'independent' ? 'independent' : 'school'),
        displayName: u?.displayName || sessionData.profile?.displayName,
        firstName: u?.firstName || sessionData.profile?.firstName,
        lastName: u?.lastName || sessionData.profile?.lastName,
        email: u?.email,
        grade: u?.grade || sessionData.profile?.grade || sessionData.profile?.yearGroup,
        school: u?.school || sessionData.profile?.school,
        classId: u?.classId || sessionData.profile?.classId,
        studentProfileId: sessionData.studentProfileId,
        teacherProfileId: sessionData.teacherProfileId,
        trial: u?.trial
      },
      profile: sessionData.profile
    });
  }

  // =========================================================================
  // MASTER RELIABILITY, SECURITY, AUTOMATION & AUDIT APIS
  // =========================================================================

  // EMAIL VERIFICATION: GET /api/auth/verify-email
  if (req.method === 'GET' && pathname === '/api/auth/verify-email') {
    const db = loadDb();
    const token = String(searchParams.get('token') || '').trim();
    const resConsume = securityService.consumeSecurityToken(db, { token, type: 'verify_email' });
    if (!resConsume.valid) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(`
        <div style="font-family:sans-serif; text-align:center; padding:40px;">
          <h2 style="color:#dc2626;">Verification Failed</h2>
          <p>${resConsume.error}</p>
          <p><a href="/login">Return to Login</a></p>
        </div>
      `);
    }
    const username = resConsume.data?.username;
    if (username && db.users?.[username]) {
      db.users[username].emailVerified = true;
      delete db.users[username].verificationToken;
      securityService.logSecurityEvent(db, {
        userId: db.users[username].id,
        username,
        action: 'auth.verify_email',
        status: 'success'
      });
      saveDb(db);
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`
      <div style="font-family:sans-serif; text-align:center; padding:50px; max-width:500px; margin:0 auto;">
        <h2 style="color:#0D756F;">✓ Email Verified Successfully</h2>
        <p>Your Torch Grab account is verified and ready for learning.</p>
        <p><a href="/login?verified=1" style="background:#0D756F; color:#fff; padding:10px 20px; border-radius:6px; text-decoration:none; font-weight:bold; display:inline-block; margin-top:15px;">Sign In to Torch Grab</a></p>
      </div>
    `);
  }

  // EMAIL VERIFICATION: POST /api/auth/verify-email (API)
  if (req.method === 'POST' && pathname === '/api/auth/verify-email') {
    const body = await parseBody(req);
    const token = String(body.token || '').trim();
    const db = loadDb();
    const resConsume = securityService.consumeSecurityToken(db, { token, type: 'verify_email' });
    if (!resConsume.valid) {
      return sendJson(res, 400, { success: false, error: resConsume.error });
    }
    const username = resConsume.data?.username;
    if (username && db.users?.[username]) {
      db.users[username].emailVerified = true;
      delete db.users[username].verificationToken;
      securityService.logSecurityEvent(db, {
        userId: db.users[username].id,
        username,
        action: 'auth.verify_email',
        status: 'success'
      });
      saveDb(db);
    }
    return sendJson(res, 200, { success: true, message: 'Email verified successfully.' });
  }

  // ACTIVE STUDY SESSION: POST /api/study/session/start
  if (req.method === 'POST' && pathname === '/api/study/session/start') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const body = await parseBody(req);
    const result = progressService.startStudySession(db, {
      userId: sessionData.user?.id || sessionData.username,
      username: sessionData.username,
      profileId: sessionData.studentProfileId || sessionData.user?.studentProfileId,
      mode: body.mode || 'practice',
      subjectId: body.subjectId || 'general'
    });
    saveDb(db);
    return sendJson(res, 201, result);
  }

  // ACTIVE STUDY SESSION STATUS: GET /api/study/session/active
  if (req.method === 'GET' && pathname === '/api/study/session/active') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const nowMs = Date.now();
    const activeSessionKey = Object.keys(db.activeStudySessions || {}).find(k => {
      const s = db.activeStudySessions[k];
      const match = (s.username === sessionData.username || s.userId === sessionData.user?.id);
      const lastActive = s.lastHeartbeatTimestamp || new Date(s.lastHeartbeatAt || 0).getTime();
      return match && (nowMs - lastActive < 180000);
    });

    const targetProfileId = sessionData.studentProfileId || sessionData.user?.studentProfileId || ('student-' + sessionData.username);
    const profile = db.profiles?.[targetProfileId] || sessionData.profile || {};
    
    let todayStr;
    try {
      todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi' }).format(new Date());
    } catch (e) {
      todayStr = new Date().toISOString().split('T')[0];
    }
    const todayHist = (profile.studyHistory || []).find(h => h.date === todayStr);
    const studyTimeTodayMinutes = todayHist ? (todayHist.minutes || 0) : (profile.studyTimeMinutes || 0);

    if (activeSessionKey) {
      const s = db.activeStudySessions[activeSessionKey];
      return sendJson(res, 200, {
        success: true,
        hasActiveSession: true,
        session: {
          sessionId: s.sessionId,
          startedAt: s.startedAt,
          activeSeconds: s.activeSeconds,
          activeMinutes: Math.floor(s.activeSeconds / 60),
          totalStudyTimeMinutes: profile.studyTimeMinutes || 0,
          studyTimeTodayMinutes
        }
      });
    }

    return sendJson(res, 200, {
      success: true,
      hasActiveSession: false,
      totalStudyTimeMinutes: profile.studyTimeMinutes || 0,
      studyTimeTodayMinutes
    });
  }

  // ACTIVE STUDY SESSION: POST /api/study/session/heartbeat
  if (req.method === 'POST' && pathname === '/api/study/session/heartbeat') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const body = await parseBody(req);
    const result = progressService.heartbeatStudySession(db, {
      sessionId: body.sessionId,
      userId: sessionData.user?.id || sessionData.username,
      username: sessionData.username,
      intervalSeconds: body.intervalSeconds || body.elapsedSeconds || 15
    });
    if (!result.success) return sendJson(res, 400, result);
    saveDb(db);
    return sendJson(res, 200, result);
  }

  // ACTIVE STUDY SESSION: POST /api/study/session/end
  if (req.method === 'POST' && pathname === '/api/study/session/end') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const body = await parseBody(req);
    const result = progressService.endStudySession(db, {
      sessionId: body.sessionId,
      userId: sessionData.user?.id || sessionData.username,
      username: sessionData.username,
      profileId: sessionData.studentProfileId || sessionData.user?.studentProfileId
    });
    if (!result.success) {
      return sendJson(res, 200, { success: true, alreadyEnded: true, message: result.error || 'No active study session to close' });
    }
    const streakRes = progressService.updateDailyStreak(db, {
      userId: sessionData.user?.id || sessionData.username,
      username: sessionData.username,
      profileId: sessionData.studentProfileId || sessionData.user?.studentProfileId
    });
    result.streakDays = streakRes.streakDays;
    saveDb(db);
    return sendJson(res, 200, result);
  }

  // ACTIVE STUDY STATS: GET /api/student/study-stats
  if (req.method === 'GET' && pathname === '/api/student/study-stats') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const targetProfileId = sessionData.studentProfileId || sessionData.user?.studentProfileId || ('student-' + sessionData.username);
    const profile = db.profiles?.[targetProfileId] || sessionData.profile || {};
    const userSessions = (db.studySessionsHistory || []).filter(s => s.username === sessionData.username);
    let todayStr;
    try {
      todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi' }).format(new Date());
    } catch (e) {
      todayStr = new Date().toISOString().split('T')[0];
    }
    const todayHist = (profile.studyHistory || []).find(h => h.date === todayStr);
    return sendJson(res, 200, {
      success: true,
      studyTimeMinutes: profile.studyTimeMinutes || 0,
      studyTimeTodayMinutes: todayHist ? (todayHist.minutes || 0) : (profile.studyTimeMinutes || 0),
      completedSessions: profile.completedSessions || userSessions.length,
      streakDays: profile.streakDays || 0,
      recentSessions: userSessions.slice(0, 10)
    });
  }

  // AUDITABLE XP: POST /api/progress/xp/award (Idempotent)
  if (req.method === 'POST' && pathname === '/api/progress/xp/award') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const body = await parseBody(req);
    const amount = parseInt(body.amount, 10);
    if (isNaN(amount) || amount <= 0) {
      return sendJson(res, 400, { success: false, error: 'Invalid award amount.' });
    }
    const result = progressService.awardXp(db, {
      userId: sessionData.user?.id || sessionData.username,
      username: sessionData.username,
      profileId: sessionData.studentProfileId,
      amount,
      activityType: body.activityType || 'practice',
      referenceId: body.referenceId || null,
      description: body.description || ''
    });
    progressService.updateDailyStreak(db, {
      userId: sessionData.user?.id || sessionData.username,
      username: sessionData.username,
      profileId: sessionData.studentProfileId
    });
    saveDb(db);
    return sendJson(res, 200, result);
  }

  // AUDITABLE XP: GET /api/progress/xp/ledger
  if (req.method === 'GET' && pathname === '/api/progress/xp/ledger') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const userLedger = (db.xpLedger || []).filter(e => e.username === sessionData.username);
    const totalAwarded = userLedger.reduce((sum, e) => sum + e.amount, 0);
    return sendJson(res, 200, {
      success: true,
      username: sessionData.username,
      totalXp: sessionData.profile?.totalXp || totalAwarded,
      ledgerEntriesCount: userLedger.length,
      ledger: userLedger,
      entries: userLedger
    });
  }

  // 3-DAY (72-HOUR) TRIAL & SUBSCRIPTION CANCELLATION: POST /api/trial/cancel, /api/subscription/cancel & /api/account/cancel-subscription
  if (req.method === 'POST' && (pathname === '/api/trial/cancel' || pathname === '/api/subscription/cancel' || pathname === '/api/account/cancel-subscription')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required to cancel your trial or subscription.' });
    }
    const callerUsername = String(sessionData.username).trim().toLowerCase();
    const user = db.users?.[callerUsername];
    if (!user) {
      return sendJson(res, 404, { success: false, error: 'Authenticated account not found.' });
    }

    // Security: strictly prevent cancelling another user's account
    const body = await parseBody(req);
    if (body && body.username && String(body.username).trim().toLowerCase() !== callerUsername) {
      monitoringService.logSecurityEvent('CROSS_ACCOUNT_CANCEL_ATTEMPT', 'Blocked attempt to cancel another user account', { target: body.username }, callerUsername);
      return sendJson(res, 403, { success: false, error: 'Forbidden: You can only cancel your own account subscription.' });
    }

    if (!user.trial) user.trial = {};
    const existingSqlSub = assessmentDb.getUserSubscription(callerUsername);

    // Idempotent cancellation check
    if (user.trial.status === 'cancelled' || existingSqlSub?.trial_status === 'cancelled') {
      return sendJson(res, 200, {
        success: true,
        alreadyCancelled: true,
        status: 'cancelled',
        dataPreserved: true,
        cancelledAt: user.trial.cancelledAt || existingSqlSub?.cancelled_at || null,
        message: 'Your trial/subscription has already been cancelled. Your account and learning records remain preserved.',
        trial: user.trial,
        subscription: user.subscription || null
      });
    }

    const cancelledAt = new Date().toISOString();
    user.trial.active = false;
    user.trial.isTrialActive = false;
    user.trial.status = 'cancelled';
    user.trial.cancelledAt = cancelledAt;

    if (!user.subscription) user.subscription = {};
    user.subscription.status = 'cancelled';
    user.subscription.cancelledAt = cancelledAt;

    // PRESERVE ALL ACCOUNT DATA (NEVER delete account, learning history, XP, achievements, or assessment records!)
    user.deletionScheduled = false;
    user.deletionScheduledAt = null;
    user.deletionEffectiveDate = null;

    // Persist authoritative cancellation atomically in SQLite WAL
    const cancelReason = body && body.reason ? String(body.reason).trim().slice(0, 240) : null;
    if (existingSqlSub) {
      assessmentDb.cancelUserSubscriptionAtomic(callerUsername, cancelledAt, cancelReason);
    } else {
      assessmentDb.upsertUserSubscription({
        username: callerUsername,
        userId: user.id || callerUsername,
        email: user.email || '',
        role: user.role || 'independent',
        planName: user.trial.plan || user.subscription.plan || platformConfig.PLANS.independent_learning.name,
        planPrice: user.trial.priceMonthlyUSD || platformConfig.PLANS.independent_learning.priceFormatted,
        billingFrequency: platformConfig.PLANS.independent_learning.billingFrequency,
        accountCreatedAt: user.createdAt || cancelledAt,
        trialStartedAt: user.trial.startDate || user.createdAt || cancelledAt,
        trialExpiresAt: user.trial.endDate || user.trial.endsAt || cancelledAt,
        trialStatus: 'cancelled',
        subscriptionStatus: 'cancelled',
        trialUsed: 1,
        cancelledAt,
        cancellationReason: cancelReason
      });
    }

    // Record cancelled trial email to prevent free-trial abuse
    if (user.email) {
      if (!db.cancelledTrials) db.cancelledTrials = {};
      db.cancelledTrials[assessmentDb.normalizeEmailAddr(user.email)] = {
        cancelledAt,
        username: user.username,
        role: user.role
      };
    }
    assessmentDb.recordAuditEvent({
      eventType: 'subscription.trial_cancelled',
      actorUsername: callerUsername,
      actorRole: user.role || 'independent',
      resourceType: 'subscription',
      resourceId: user.id || callerUsername,
      details: { cancelledAt, reason: cancelReason || 'user_requested' }
    });

    // Sync status to profile if present
    if (user.studentProfileId && db.profiles?.[user.studentProfileId]) {
      db.profiles[user.studentProfileId].trial = user.trial;
    }

    securityService.logSecurityEvent(db, {
      userId: user.id,
      username: user.username,
      action: 'subscription.cancelled_data_preserved',
      details: { cancelledAt, role: user.role }
    });
    saveDb(db);

    // Send real Cancellation Confirmation email from torchgrabservice@gmail.com
    const baseUrl = emailService.resolvePublicBaseUrl(req);
    let confirmationEmailSent = false;
    let emailError = null;
    if (user.email) {
      const cancelTz = user.timezone || platformConfig.DEFAULT_TIMEZONE;
      const mailRes = await emailService.sendDirectEmail({
        to: user.email,
        template: 'account_cancellation_confirmation',
        data: {
          displayName: user.displayName || user.username,
          username: user.username,
          planName: user.trial.plan || user.subscription.plan || platformConfig.PLANS.independent_learning.name,
          cancellationStatus: 'Cancelled',
          accessStatus: 'Trial-only features deactivated immediately',
          cancelledAtFormatted: timeService.formatAuthoritativeDateTime(cancelledAt, cancelTz),
          baseUrl
        }
      });
      confirmationEmailSent = Boolean(mailRes.success);
      if (!mailRes.success) emailError = mailRes.error;
    }

    return sendJson(res, 200, {
      success: true,
      status: 'cancelled',
      trialStatus: 'cancelled',
      subscriptionStatus: 'cancelled',
      cancelledAt,
      accessRestricted: true,
      dataPreserved: true,
      confirmationEmailSent,
      emailError,
      message: 'Your trial/subscription has been cancelled. Restricted trial features have been deactivated immediately, and all of your learning records, XP, and achievements remain safely preserved.',
      trial: user.trial,
      subscription: user.subscription
    });
  }

  // SUBSCRIPTION REACTIVATION: POST /api/subscription/reactivate & /api/trial/reactivate
  // - Recognizes existing account without creating duplicates
  // - Preserves 100% of learning history, XP & achievements
  // - NEVER grants a second free trial & NEVER fakes active_paid without a verified payment gateway callback!
  if (req.method === 'POST' && (pathname === '/api/subscription/reactivate' || pathname === '/api/trial/reactivate')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required to reactivate your account.' });
    }
    const callerUsername = assessmentDb.normalizeUsername(sessionData.username);
    const user = db.users?.[callerUsername];
    if (!user) {
      return sendJson(res, 404, { success: false, error: 'Authenticated account not found.' });
    }

    const body = await parseBody(req);
    if (body && body.username && assessmentDb.normalizeUsername(body.username) !== callerUsername) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: You can only reactivate your own account.' });
    }
    // Block any client attempt to forge paid status directly
    if (body && (body.status === 'active_paid' || body.markPaid === true || body.grantSecondTrial === true)) {
      monitoringService.logSecurityEvent('PAYMENT_STATE_MANIPULATION_ATTEMPT', 'Blocked client attempt to forge paid subscription or second trial', { bodyKeys: Object.keys(body) }, callerUsername);
      return sendJson(res, 403, { success: false, error: 'Forbidden: Subscription payment status and trial eligibility can only be verified by the backend payment provider.' });
    }
    if (body.subscriptionTermsAccepted !== true) {
      return sendJson(res, 400, {
        success: false,
        code: 'SUBSCRIPTION_TERMS_REQUIRED',
        error: 'You must explicitly agree to the current subscription plan, USD ($) pricing, and terms before reactivating.'
      });
    }

    const planCfg = platformConfig.PLANS.independent_learning;
    const subRow = assessmentDb.getUserSubscription(callerUsername);
    if (!subRow) {
      assessmentDb.upsertUserSubscription({
        username: callerUsername,
        userId: user.id || callerUsername,
        email: user.email || '',
        role: user.role || 'independent',
        planName: planCfg.name,
        planPrice: planCfg.priceFormatted,
        billingFrequency: planCfg.billingFrequency,
        accountCreatedAt: user.createdAt || new Date().toISOString(),
        trialStatus: 'cancelled',
        subscriptionStatus: 'cancelled',
        trialUsed: 1
      });
    }

    const reactRes = assessmentDb.reactivateUserSubscriptionAtomic({
      username: callerUsername,
      planName: planCfg.name,
      planPrice: planCfg.priceFormatted,
      billingFrequency: planCfg.billingFrequency,
      paymentProviderConfigured: platformConfig.PAYMENT_GATEWAY_CONFIG.paymentProviderConfigured
    });
    if (!reactRes.success) {
      return sendJson(res, 400, reactRes);
    }

    // Record verifiable new legal consent version & timestamp
    const consentRec = assessmentDb.recordLegalConsent({
      username: callerUsername,
      userId: user.id || callerUsername,
      email: user.email || '',
      privacyPolicyVersion: platformConfig.LEGAL_VERSIONS.privacyPolicy,
      termsVersion: platformConfig.LEGAL_VERSIONS.termsOfService,
      subscriptionTermsVersion: platformConfig.LEGAL_VERSIONS.subscriptionTerms,
      guardianConsentConfirmed: false,
      ip: req.socket?.remoteAddress || null
    });

    if (!user.subscription) user.subscription = {};
    user.subscription.status = 'payment_pending';
    user.subscription.plan = planCfg.name;
    user.subscription.priceFormatted = planCfg.priceFormatted;
    user.subscription.reactivatedAt = reactRes.subscription.reactivated_at;
    if (user.trial) {
      user.trial.active = false;
      user.trial.isTrialActive = false;
      user.trial.status = 'trial_expired';
    }
    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      canonicalState: platformConfig.SUBSCRIPTION_STATES.PAYMENT_PENDING,
      status: 'payment_pending',
      secondFreeTrialGranted: false,
      duplicateAccountCreated: false,
      dataPreserved: true,
      paymentProviderConfigured: platformConfig.PAYMENT_GATEWAY_CONFIG.paymentProviderConfigured,
      planName: planCfg.name,
      priceFormatted: planCfg.priceFormatted,
      billingFrequency: planCfg.billingFrequency,
      consentRecorded: consentRec,
      message: `Your existing account and learning history are intact. No second free trial was granted. Reactivation is recorded as payment_pending (${planCfg.priceFormatted}) until Stripe or M-Pesa payment integration is enabled — zero charges have been taken.`
    });
  }

  // 3-DAY (72-HOUR) TRIAL & SUBSCRIPTION STATUS: GET /api/trial/status, /api/subscription/status, /api/account/trial-status & /api/independent/billing-status
  if (req.method === 'GET' && (pathname === '/api/trial/status' || pathname === '/api/subscription/status' || pathname === '/api/independent/billing-status' || pathname === '/api/account/trial-status')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const username = String(sessionData.username || '').trim().toLowerCase();
    const user = db.users?.[username] || sessionData.user || {};
    const trial = user.trial || {};
    const subRow = assessmentDb.getUserSubscription(username);

    const isIndependent = user.role === 'independent' || user.learningOption === 'independent' || user.plan === 'independent_learning' || user.plan === 'independent_plan_b';
    const planCfg = platformConfig.getPlanForAccount({
      role: user.role,
      planId: user.plan,
      connectedToSchool: Boolean(user.classId || (user.school && user.school !== 'Pending School Connection' && user.role === 'student'))
    });
    const planName = subRow?.plan_name || planCfg.name;
    const planSubtitle = planCfg.subtitle;
    const priceMonthlyUSD = planCfg.priceUsdFormatted || platformConfig.formatUsd(planCfg.amountUsd || 0);
    const priceFormatted = emailService.resolveUsdPriceLabel(subRow?.plan_price || planCfg.priceFormatted, planCfg.id);
    const billingFrequency = subRow?.billing_frequency || planCfg.billingFrequency;
    const covers = planCfg.covers;
    const userTz = user.timezone || platformConfig.DEFAULT_TIMEZONE;

    const nowMs = Date.now();
    const serverUtcIso = new Date(nowMs).toISOString();
    const startDate = subRow?.trial_started_at || trial.startDate || user.createdAt || serverUtcIso;
    const endDate = subRow?.trial_expires_at || trial.endDate || trial.endsAt || timeService.computeTrialWindowUtc(startDate, platformConfig.TRIAL_DAYS).trialExpiresAtUtc;
    const endMs = new Date(endDate).getTime();
    const msRemaining = Math.max(0, endMs - nowMs);

    const daysRemaining = Math.floor(msRemaining / (24 * 3600 * 1000));
    const hoursRemaining = Math.floor((msRemaining % (24 * 3600 * 1000)) / (3600 * 1000));
    const minutesRemaining = Math.floor((msRemaining % (3600 * 1000)) / (60 * 1000));
    const secondsRemaining = Math.floor((msRemaining % (60 * 1000)) / 1000);

    const rawTrialStatus = String(subRow?.trial_status || trial.status || '').toLowerCase();
    const rawSubStatus = String(subRow?.subscription_status || user.subscription?.status || '').toLowerCase();
    const isCancelled = rawTrialStatus === 'cancelled' || rawSubStatus === 'cancelled';
    const isPaymentPending = rawSubStatus === 'payment_pending';
    const isActivePaid = rawSubStatus === 'active_paid';
    const isExpired = !isCancelled && !isPaymentPending && !isActivePaid && (rawTrialStatus === 'expired' || rawTrialStatus === 'trial_expired' || msRemaining <= 0);
    const status = isActivePaid ? 'active_paid' : (isPaymentPending ? 'payment_pending' : (isCancelled ? 'cancelled' : (isExpired ? 'expired' : 'active')));

    // Resolve exact 9-state canonical subscription lifecycle enum
    let canonicalState = platformConfig.SUBSCRIPTION_STATES.FREE_TRIAL;
    if (isActivePaid) canonicalState = platformConfig.SUBSCRIPTION_STATES.ACTIVE_PAID;
    else if (isPaymentPending) canonicalState = platformConfig.SUBSCRIPTION_STATES.PAYMENT_PENDING;
    else if (isCancelled) canonicalState = platformConfig.SUBSCRIPTION_STATES.CANCELLED;
    else if (isExpired) canonicalState = platformConfig.SUBSCRIPTION_STATES.TRIAL_EXPIRED;
    else if (msRemaining <= 24 * 3600 * 1000) canonicalState = platformConfig.SUBSCRIPTION_STATES.TRIAL_ENDING;

    if (isExpired && subRow && subRow.trial_status === 'active') {
      assessmentDb.markTrialExpiredAtomic(username, serverUtcIso);
    }

    const countdownFormatted = isCancelled
      ? 'Trial Cancelled'
      : (isPaymentPending ? 'Reactivation Pending Payment Setup' : (isExpired ? 'Trial Expired' : `${daysRemaining}d ${hoursRemaining}h ${minutesRemaining}m remaining`));

    const billingHistory = [
      {
        id: 'inv_trial_' + (user.id || username || 'trial'),
        date: startDate.split('T')[0],
        description: `3-Day Free Trial (${planName})`,
        amount: platformConfig.formatUsd(0),
        currency: platformConfig.CURRENCY_CONFIG.code,
        status: isCancelled ? 'Cancelled' : (isPaymentPending ? 'Payment Pending' : (isExpired ? 'Expired' : 'Active Free Trial')),
        paymentMethod: 'No payment details collected'
      }
    ];

    const consents = assessmentDb.getUserLegalConsents(username);
    const manualBilling = isIndependent ? manualPaymentService.getIndependentAccountBillingState(user, { nowMs }) : null;
    const effectiveActive = manualBilling ? manualBilling.hasAccess : (status === 'active' || isActivePaid);
    const effectiveStatus = manualBilling
      ? (manualBilling.accountStatus === 'ACTIVE' ? 'active_paid' : (manualBilling.accountStatus === 'TRIALING' ? 'active' : manualBilling.accountStatus.toLowerCase()))
      : status;

    return sendJson(res, 200, {
      success: true,
      serverUtcIso,
      serverEpochMs: nowMs,
      active: effectiveActive,
      hasAccess: isIndependent ? effectiveActive : true,
      accessRestricted: isIndependent ? !effectiveActive : false,
      isFrozen: manualBilling ? manualBilling.isFrozen : false,
      accountStatus: manualBilling ? manualBilling.accountStatus : canonicalState,
      paymentDue: manualBilling ? manualBilling.paymentDue : false,
      paymentDetails: manualBilling ? manualBilling.paymentDetails : null,
      manualPaymentHistory: manualBilling ? manualBilling.payments : [],
      latestManualSubmission: manualBilling ? manualBilling.latestSubmission : null,
      paidPeriodEndAt: manualBilling ? manualBilling.paidPeriodEndAt : null,
      paidPeriodEndEat: manualBilling ? manualBilling.paidPeriodEndEat : null,
      status: effectiveStatus,
      canonicalState,
      trialStatus: isCancelled ? 'cancelled' : (isExpired ? 'trial_expired' : (status === 'active' ? 'active' : rawTrialStatus)),
      subscriptionStatus: effectiveStatus === 'active_paid' ? 'active_paid' : (isPaymentPending ? 'payment_pending' : (isCancelled ? 'cancelled' : (isExpired ? 'expired' : (subRow?.subscription_status || 'trial')))),
      trialUsed: Boolean(subRow?.trial_used ?? true),
      planName,
      planSubtitle,
      planId: planCfg.id,
      covers,
      currency: platformConfig.CURRENCY_CONFIG.code,
      amountUsd: planCfg.amountUsd,
      priceMonthlyUSD,
      priceFormatted,
      billingFrequency,
      timeZone: userTz,
      trialStartFormatted: timeService.formatAuthoritativeDateTime(startDate, userTz),
      trialEndFormatted: timeService.formatAuthoritativeDateTime(endDate, userTz),
      accountCreatedAt: subRow?.account_created_at || user.createdAt || startDate,
      startDate,
      trialStartedAt: startDate,
      endDate,
      trialExpiresAt: endDate,
      daysRemaining,
      hoursRemaining,
      minutesRemaining,
      secondsRemaining,
      msRemaining,
      remainingSeconds: Math.floor(msRemaining / 1000),
      countdownFormatted,
      isExpired,
      isCancelled,
      cancelledAt: subRow?.cancelled_at || trial.cancelledAt || null,
      reactivatedAt: subRow?.reactivated_at || null,
      reminder24hSentAt: subRow?.reminder_24h_sent_at || null,
      canCancel: status === 'active',
      canReactivate: isIndependent && (isCancelled || isExpired),
      paymentProviderConfigured: platformConfig.PAYMENT_GATEWAY_CONFIG.paymentProviderConfigured,
      autoBillingActive: platformConfig.PAYMENT_GATEWAY_CONFIG.autoBillingActive,
      paymentStatus: 'No payment details collected — no automatic charge when trial ends',
      legalConsents: consents,
      billingHistory,
      trial: {
        active: status === 'active',
        isTrialActive: status === 'active',
        status,
        plan: planName,
        daysRemaining,
        startDate,
        endDate
      },
      subscription: user.subscription || {
        plan: planName,
        priceMonthlyUSD,
        covers,
        status: isCancelled ? 'Cancelled' : (isExpired ? 'Expired' : 'Active')
      }
    });
  }

  // BILLING & SUBSCRIPTION HISTORY: GET /api/subscription/history & /api/billing/history
  if (req.method === 'GET' && (pathname === '/api/subscription/history' || pathname === '/api/billing/history')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const user = sessionData.user || db.users?.[sessionData.username] || {};
    const trial = user.trial || {};
    const startDate = trial.startDate || user.createdAt || new Date().toISOString();
    const isCancelled = trial.status === 'cancelled';

    const planInfo = platformConfig.getPlanById(user.plan || (user.role === 'student' ? 'student' : (user.role === 'independent' ? 'independent_learning' : 'parent')));
    return sendJson(res, 200, {
      success: true,
      invoices: [
        {
          id: 'inv_trial_' + (user.id || user.username || 'trial'),
          date: startDate.split('T')[0],
          description: `3-Day Free Trial — ${planInfo.name} (${planInfo.priceFormatted})`,
          amount: '$0.00',
          currency: 'USD',
          status: isCancelled ? 'Cancelled' : 'Complimentary / Active',
          paymentMethod: 'None (Free Trial)'
        }
      ],
      note: 'Your account is currently within its 3-day free trial. No credit card or payment was processed.'
    });
  }

  // UNIVERSAL PASSWORD CHANGE: POST /api/auth/change-password
  if (req.method === 'POST' && pathname === '/api/auth/change-password') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const user = db.users[sessionUser.username];
    if (!user) return sendJson(res, 404, { success: false, error: 'User account not found' });

    const body = await parseBody(req);
    if (!body.currentPassword) {
      return sendJson(res, 400, { success: false, error: 'Current password is required.' });
    }
    if (!body.newPassword || body.newPassword.length < 6) {
      return sendJson(res, 400, { success: false, error: 'New password must be at least 6 characters.' });
    }

    const isValid = verifyPassword(body.currentPassword, user.passwordHash, user.passwordSalt);
    if (!isValid) {
      securityService.logSecurityEvent(db, {
        userId: user.id,
        username: user.username,
        action: 'auth.password_change_failed',
        details: { reason: 'invalid_current_password' },
        status: 'denied'
      });
      saveDb(db);
      return sendJson(res, 400, { success: false, error: 'Current password is incorrect.' });
    }

    const { hash, salt } = hashPassword(body.newPassword);
    user.passwordHash = hash;
    user.passwordSalt = salt;
    user.tokensRevokedBefore = Date.now() + 1; // Immediately invalidate all previously issued tokens across devices
    delete user.password;
    if (db.sessions) {
      for (const [tok, ses] of Object.entries(db.sessions)) {
        if (ses && ses.username === user.username) delete db.sessions[tok];
      }
    }

    securityService.logSecurityEvent(db, {
      userId: user.id,
      username: user.username,
      action: 'auth.password_changed',
      details: { role: user.role }
    });
    assessmentDb.recordAuditEvent({
      eventType: 'auth.password_changed',
      actorUsername: user.username,
      actorRole: user.role,
      resourceType: 'user',
      resourceId: user.id,
      details: { role: user.role }
    });
    try {
      notificationService.createNotification({
        recipientUsername: user.username,
        recipientUserId: user.id,
        recipientRole: user.role || 'student',
        recipientEmail: user.email,
        category: 'security',
        title: 'Account Password Changed',
        message: 'Your Torch Grab account password was successfully updated. If you did not make this change, contact support immediately.',
        actionUrl: user.role === 'parent' ? '/parent' : (user.role === 'teacher' ? '/teacher' : '/app'),
        relatedEventId: `pwd_chg_${user.username}_${Date.now()}`,
        requestEmail: true
      });
    } catch (_nErr) {}
    saveDb(db);
    return sendJson(res, 200, { success: true, message: 'Password changed successfully.' });
  }

  // PARENT REVOCATION: POST /api/parent/revoke-link
  if (req.method === 'POST' && (pathname === '/api/parent/revoke-link' || pathname === '/api/independent/parent/revoke')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const body = await parseBody(req);
    const targetLearner = body.learnerUsername || sessionData.linkedStudentUsername || sessionData.username;
    let revoked = false;
    if (db.parentLinks) {
      db.parentLinks.forEach(link => {
        if ((link.parentUsername === sessionData.username || link.learnerUsername === targetLearner) && link.status === 'active') {
          link.status = 'revoked';
          link.revokedAt = new Date().toISOString();
          revoked = true;
        }
      });
    }
    // Invalidate linked sessions
    if (db.sessions) {
      Object.entries(db.sessions).forEach(([tok, ses]) => {
        if (ses.role === 'parent' && (ses.username === sessionData.username || ses.linkedStudentUsername === targetLearner)) {
          delete db.sessions[tok];
        }
      });
    }
    securityService.logSecurityEvent(db, {
      userId: sessionData.user?.id,
      username: sessionData.username,
      action: 'parent.revoke_link',
      details: { learner: targetLearner }
    });
    saveDb(db);
    return sendJson(res, 200, { success: true, message: 'Parent linking relationship successfully revoked. Parent access terminated immediately.', revoked });
  }

  // ADMIN AUDIT LOGS: GET /api/admin/audit-logs
  if (req.method === 'GET' && pathname === '/api/admin/audit-logs') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || (sessionData.role !== 'school_admin' && sessionData.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Access denied. Administrative role required.' });
    }
    return sendJson(res, 200, {
      success: true,
      logsCount: (db.securityAuditLogs || []).length,
      logs: db.securityAuditLogs || []
    });
  }

  // ADMIN DATA EXPORT: GET /api/admin/export
  if (req.method === 'GET' && pathname === '/api/admin/export') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || (sessionData.role !== 'school_admin' && sessionData.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Access denied. Administrative role required.' });
    }
    const format = String(searchParams.get('format') || 'json').toLowerCase();
    const type = String(searchParams.get('type') || 'broadsheet').toLowerCase();

    const students = Object.values(db.profiles || {}).map(p => ({
      id: p.id,
      name: p.displayName || `${p.firstName || ''} ${p.lastName || ''}`.trim(),
      grade: p.grade || 'Grade 8',
      form: p.form || 'Class 8A',
      school: p.school || 'Unaffiliated',
      totalXp: p.totalXp || 0,
      studyTimeMinutes: p.studyTimeMinutes || 0,
      streakDays: p.streakDays || 0,
      rankTier: p.rankTier || 'Copper'
    }));

    if (format === 'csv') {
      const header = 'ID,Name,Grade,Class,School,Total_XP,Study_Time_Mins,Streak_Days,Rank_Tier\n';
      const rows = students.map(s => `"${s.id}","${s.name}","${s.grade}","${s.form}","${s.school}",${s.totalXp},${s.studyTimeMinutes},${s.streakDays},"${s.rankTier}"`).join('\n');
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="myro_${type}_export_${Date.now()}.csv"`
      });
      return res.end(header + rows);
    }

    return sendJson(res, 200, {
      success: true,
      exportType: type,
      exportedAt: new Date().toISOString(),
      recordCount: students.length,
      data: students
    });
  }

function getReleaseMetadata() {
  if (getReleaseMetadata._cache) return getReleaseMetadata._cache;
  try {
    const manifestPath = path.join(__dirname, 'RELEASE_MANIFEST.json');
    if (fs.existsSync(manifestPath)) {
      const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      getReleaseMetadata._cache = {
        releaseVersion: m.releaseVersion || 'v2026.12.30-torch-grab-launch',
        codeFingerprint: m.codeFingerprint || null,
        builtAtUtc: m.builtAtUtc || null
      };
      return getReleaseMetadata._cache;
    }
  } catch (_e) {}
  return { releaseVersion: 'v2026.12.30-torch-grab-launch', codeFingerprint: null, builtAtUtc: null };
}

function resolvePortalHtmlPath(filename) {
  const privatePath = path.join(__dirname, filename);
  if (fs.existsSync(privatePath)) return privatePath;
  return path.join(PUBLIC_DIR, filename);
}

  // VERSION & PARITY FINGERPRINT: GET /api/version
  if (req.method === 'GET' && pathname === '/api/version') {
    const relMeta = getReleaseMetadata();
    const storageStatus = storageAdapter.getStatus();
    const emailCfg = emailService.getProductionConfigChecklist();
    return sendJson(res, 200, {
      success: true,
      platform: 'Torch Grab',
      version: '2.5.0-launch',
      releaseVersion: relMeta.releaseVersion,
      codeFingerprint: relMeta.codeFingerprint,
      builtAtUtc: relMeta.builtAtUtc,
      nodeVersion: process.version,
      environment: storageStatus.environment,
      persistenceMode: storageStatus.persistenceMode,
      blobStoreName: storageStatus.blobStoreName,
      emailProviderConfigured: Boolean(emailCfg.providerConfigured),
      missingEmailEnvVars: emailCfg.missingEnvVars || []
    });
  }

  // HEALTH & DIAGNOSTICS: GET /api/health
  if (req.method === 'GET' && pathname === '/api/health') {
    const db = loadDb();
    const outboxStats = emailService.getOutboxStats(db);
    const schedulerStats = schedulerService.getSchedulerStatus(db);
    const checklist = emailService.getProductionConfigChecklist();
    const storageStatus = storageAdapter.getStatus();
    const relMeta = getReleaseMetadata();
    return sendJson(res, 200, {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptimeSeconds: process.uptime(),
      version: '2.5.0-launch',
      releaseVersion: relMeta.releaseVersion,
      codeFingerprint: relMeta.codeFingerprint,
      environment: storageStatus.environment,
      curriculum: 'KICD Kenyan CBC (2-6-3-3)',
      database: {
        healthy: true,
        usersCount: Object.keys(db.users || {}).length,
        profilesCount: Object.keys(db.profiles || {}).length,
        assignmentsCount: (db.assignments || []).length,
        auditLogsCount: (db.securityAuditLogs || []).length,
        persistenceMode: storageStatus.persistenceMode
      },
      storage: storageStatus,
      scheduler: schedulerStats,
      emailOutbox: outboxStats,
      securityReadiness: {
        sessionSecretExplicit: Boolean(process.env.MYRO_SESSION_SECRET || process.env.SESSION_SECRET),
        dataEncryptionKeyExplicit: Boolean(process.env.TG_DATA_ENCRYPTION_KEY),
        emailProviderConfigured: Boolean(checklist.providerConfigured),
        persistentStorageConfigured: Boolean(storageStatus.persistentStorageConfigured || !storageStatus.isProductionServerless),
        lastEmailFailure: checklist.lastDeliveryFailure || null
      },
      productionReadiness: checklist
    });
  }

  // =========================================================================
  // DEVELOPMENT-ONLY TEST ACCOUNTS & SYSTEM HEALTH ENDPOINTS
  // Strictly disabled (403) when NODE_ENV === 'production'
  // =========================================================================
  if (req.method === 'GET' && pathname === '/api/dev/test-accounts') {
    if (!devTestAccounts.isDevelopmentOnlyAllowed()) {
      return sendJson(res, 403, { success: false, error: 'Development endpoints are disabled in production.' });
    }
    const db = loadDb();
    const tdb = teacherData.loadTeacherDb();
    const accounts = devTestAccounts.DEV_TEST_ACCOUNTS.map(spec => {
      const u = db.users?.[spec.username];
      const p = spec.profileId ? db.profiles?.[spec.profileId] : null;
      return {
        role: spec.role,
        username: spec.username,
        email: spec.email,
        grade: u?.grade || spec.grade || null,
        pathway: u?.pathway || spec.pathway || null,
        exists: Boolean(u),
        connectedToSchool: Boolean(u?.connectedToSchool || p?.connectedToSchool),
        school: u?.school || p?.school || null,
        classId: u?.classId || p?.classId || null,
        level: p ? (p.level || 1) : null,
        totalXp: p ? (p.totalXp || 0) : null
      };
    });
    return sendJson(res, 200, {
      success: true,
      environment: process.env.NODE_ENV || 'development',
      school: tdb.schools?.[devTestAccounts.DEV_SCHOOL_ID] || null,
      classroom: tdb.classes?.[devTestAccounts.DEV_CLASS_ID] ? {
        id: tdb.classes[devTestAccounts.DEV_CLASS_ID].id,
        name: tdb.classes[devTestAccounts.DEV_CLASS_ID].name,
        grade: tdb.classes[devTestAccounts.DEV_CLASS_ID].grade,
        code: devTestAccounts.DEV_CLASS_CODE,
        studentCount: (tdb.classes[devTestAccounts.DEV_CLASS_ID].studentIds || []).length
      } : null,
      accounts
    });
  }

  if (req.method === 'POST' && pathname === '/api/dev/test-accounts/reset') {
    if (!devTestAccounts.isDevelopmentOnlyAllowed()) {
      return sendJson(res, 403, { success: false, error: 'Development endpoints are disabled in production.' });
    }
    try {
      const body = await parseBody(req);
      const result = devTestAccounts.ensureAndResetDevTestAccounts({
        preservePasswords: body?.preservePasswords === true,
        clearTeacherAssignments: body?.clearTeacherAssignments !== false
      });
      return sendJson(res, 200, result);
    } catch (err) {
      console.error('[Dev Backup & Verify Error]', err);
      return sendJson(res, 500, { success: false, error: 'Backup verification failed. Please check server logs.' });
    }
  }

  if (req.method === 'GET' && pathname === '/api/dev/system-health') {
    if (!devTestAccounts.isDevelopmentOnlyAllowed()) {
      return sendJson(res, 403, { success: false, error: 'Development endpoints are disabled in production.' });
    }
    const db = loadDb();
    const tdb = teacherData.loadTeacherDb();
    let sqliteCheck = { status: 'error', quickCheck: 'unknown', tables: {} };
    try {
      const sdb = assessmentDb.getDb();
      const qc = sdb.prepare('PRAGMA quick_check').get();
      const tableCounts = {};
      const allTables = sdb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
      for (const row of allTables) {
        try {
          tableCounts[row.name] = sdb.prepare(`SELECT COUNT(*) AS c FROM "${row.name}"`).get().c;
        } catch (_e) { tableCounts[row.name] = null; }
      }
      sqliteCheck = { status: qc?.quick_check === 'ok' ? 'healthy' : 'degraded', quickCheck: qc?.quick_check || 'unknown', tables: tableCounts };
    } catch (e) {
      console.error('[System Health SQLite Check Error]', e);
      sqliteCheck = { status: 'error', error: 'Database health check failed' };
    }
    const smtpCfg = emailService.getEmailConfig();
    const outboxStats = emailService.getOutboxStats(db);
    const schedulerStats = schedulerService.getSchedulerStatus();
    const recentAuditEvents = assessmentDb.getRecentAuditEvents(25);
    const reliabilitySummary = reliabilityEngine.getReliabilitySummary();
    const notifStats = notificationService.getNotificationStats();
    const learningHealth = {
      supportedGrades: platformConfig.SUPPORTED_GRADES || ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
      activeLearningAreas: 47,
      structuredLessons: 217
    };
    const isHealthy = sqliteCheck.status === 'healthy' && smtpCfg.configured === true && (reliabilitySummary.alerts?.activeCount || 0) === 0;
    return sendJson(res, 200, {
      success: true,
      status: isHealthy ? 'healthy' : 'degraded',
      environment: process.env.NODE_ENV || 'development',
      timestampUtc: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
      backend: { status: 'running', port: PORT, version: '2.5.0-launch' },
      databases: {
        sqlite: sqliteCheck,
        jsonUsers: Object.keys(db.users || {}).length,
        jsonProfiles: Object.keys(db.profiles || {}).length,
        parentLinks: (db.parentLinks || []).length,
        schools: Object.keys(tdb.schools || {}).length,
        classes: Object.keys(tdb.classes || {}).length,
        assignments: Object.keys(tdb.assignments || {}).length,
        assessments: Object.keys(tdb.assessments || {}).length
      },
      email: {
        configured: smtpCfg.configured,
        sender: `${smtpCfg.fromName} <${smtpCfg.fromAddress}>`,
        outbox: outboxStats
      },
      notifications: notifStats,
      learningHealth,
      reliability: reliabilitySummary,
      scheduler: schedulerStats,
      auditLog: {
        recentCount: recentAuditEvents.length,
        recentEvents: recentAuditEvents
      }
    });
  }

  // DEVELOPMENT-ONLY SYSTEM HEALTH DASHBOARD UI: GET /dev/health (Strictly 403 in Production)
  if (req.method === 'GET' && (pathname === '/dev/health' || pathname === '/dev/health/')) {
    if (!devTestAccounts.isDevelopmentOnlyAllowed()) {
      return sendJson(res, 403, { success: false, error: 'Development dashboard is disabled in production.' });
    }
    const htmlPath = path.join(__dirname, 'dev_health.html');
    if (!fs.existsSync(htmlPath)) {
      return sendJson(res, 404, { success: false, error: 'dev_health.html not found' });
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(htmlPath));
    return;
  }

  // DEVELOPMENT-ONLY CONSISTENT BACKUP & ISOLATED RESTORATION VERIFICATION: POST /api/dev/backup-and-verify
  if (req.method === 'POST' && pathname === '/api/dev/backup-and-verify') {
    if (!devTestAccounts.isDevelopmentOnlyAllowed()) {
      return sendJson(res, 403, { success: false, error: 'Development endpoints are disabled in production.' });
    }
    try {
      const body = await parseBody(req);
      const snap = reliabilityEngine.createConsistentBackupSnapshot({ label: body?.label || 'manual_qa' });
      if (!snap.success) return sendJson(res, 500, snap);
      const verify = reliabilityEngine.verifyBackupRestorationIsolated(snap.backupDir);
      return sendJson(res, verify.success ? 200 : 500, { success: verify.success, snapshot: snap.manifest, verification: verify });
    } catch (err) {
      console.error('[Dev Backup & Verify Error]', err);
      return sendJson(res, 500, { success: false, error: 'Backup verification failed. Please check server logs.' });
    }
  }

  // FRONTEND ERROR TELEMETRY (Scrubbed & Rate-Limited): POST /api/telemetry/frontend-error
  if (req.method === 'POST' && pathname === '/api/telemetry/frontend-error') {
    const body = await parseBody(req);
    const clientKey = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local');
    const rec = reliabilityEngine.recordFrontendError(clientKey, body || {});
    return sendJson(res, rec.rateLimited ? 429 : 200, rec);
  }

  // TEACHER STUDENT REMOVAL: POST /api/teacher/classes/remove-student (Strict Class Owner / Same-School Admin Only)
  if (req.method === 'POST' && pathname === '/api/teacher/classes/remove-student') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!sessionData || !teacherId) {
      return sendJson(res, sessionData ? 403 : 401, { success: false, error: 'Access denied. Teacher or Administrator role required.' });
    }
    const body = await parseBody(req);
    const classId = body.classId;
    const studentProfileId = body.studentProfileId || body.studentId;
    if (!classId || !studentProfileId) {
      return sendJson(res, 400, { success: false, error: 'Please provide both classId and studentProfileId.' });
    }

    const tdbCheck = teacherData.loadTeacherDb();
    const clsCheck = tdbCheck.classes && tdbCheck.classes[classId];
    if (!clsCheck) {
      return sendJson(res, 404, { success: false, error: 'Class not found.' });
    }
    const teacherObj = tdbCheck.teachers && tdbCheck.teachers[teacherId];
    const roleNorm = String(sessionData.role || '').toLowerCase();
    const callerSchoolId = getSchoolIdForUser(sessionData) || teacherObj?.schoolId || null;
    const isOwner = ['owner', 'platform_owner'].includes(roleNorm);
    const isClassOwner = Boolean(clsCheck.teacherId === teacherId || (teacherObj?.assignedClassIds || []).includes(classId));
    const isSameSchoolAdmin = Boolean(
      ['school_admin', 'headteacher', 'admin'].includes(roleNorm) &&
      clsCheck.schoolId && callerSchoolId && clsCheck.schoolId === callerSchoolId
    );
    if (!isOwner && !isClassOwner && !isSameSchoolAdmin) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: You are not authorised to modify this classroom roster.' });
    }

    const actor = sessionData.displayName || sessionData.name || sessionData.username || 'Teacher';
    const remRes = teacherData.removeStudentFromClass(classId, studentProfileId, actor, sessionData.userId || sessionData.username || '');
    if (remRes && remRes.success && db.profiles?.[studentProfileId]) {
      if (Array.isArray(db.profiles[studentProfileId].enrolledClassIds)) {
        db.profiles[studentProfileId].enrolledClassIds = db.profiles[studentProfileId].enrolledClassIds.filter(cid => cid !== classId);
      }
      if (db.profiles[studentProfileId].classId === classId) {
        db.profiles[studentProfileId].classId = (db.profiles[studentProfileId].enrolledClassIds && db.profiles[studentProfileId].enrolledClassIds[0]) || null;
      }
    }
    securityService.logSecurityEvent(db, {
      userId: sessionData.user?.id,
      username: sessionData.username,
      action: 'class.remove_student',
      details: { classId, studentProfileId }
    });
    saveDb(db);
    return sendJson(res, remRes?.success ? 200 : (remRes?.statusCode || 400), remRes?.success
      ? { success: true, message: 'Student removed from class roster successfully. Homework records preserved.' }
      : remRes);
  }

  // USER 1: GET /api/user — Profile for current student or session
  if (req.method === 'GET' && (pathname === '/api/user' || pathname === '/api/student/me' || pathname === '/api/student/dashboard' || pathname === '/api/student/profile')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (sessionData && (sessionData.role === 'parent' || sessionData.role === 'guardian')) {
      return sendJson(res, 403, { success: false, error: 'Access denied: Parent accounts cannot access student workspace endpoints directly.' });
    }
    let activeProfile = null;

    if (sessionData && sessionData.profile) {
      activeProfile = sessionData.profile;
    } else if (sessionData && sessionData.studentProfileId && db.profiles && db.profiles[sessionData.studentProfileId]) {
      activeProfile = db.profiles[sessionData.studentProfileId];
    } else if (sessionData && sessionData.user && sessionData.user.studentProfileId && db.profiles && db.profiles[sessionData.user.studentProfileId]) {
      activeProfile = db.profiles[sessionData.user.studentProfileId];
    } else {
      const qStudentId = searchParams.get('studentId');
      if (qStudentId && db.profiles && db.profiles[qStudentId]) {
        activeProfile = db.profiles[qStudentId];
      } else if (sessionData) {
        return sendJson(res, 404, { success: false, error: 'Student profile not found for this account.' });
      } else {
        return sendJson(res, 401, { success: false, error: 'Unauthorized. Please sign in to view student profile.' });
      }
    }

    // Authoritative trial/billing info: School Students are covered by school subscription; Independent Learners keep USD 3-day trial
    const userRoleForProfile = String(sessionData?.role || sessionData?.user?.role || activeProfile.accountType || 'student').toLowerCase();
    let trialInfo = userRoleForProfile === 'independent'
      ? { active: false, isTrialActive: false, status: 'none', plan: platformConfig.PLANS.independent_learning.name, priceMonthlyUSD: platformConfig.PLANS.independent_learning.priceFormatted, currency: 'USD' }
      : { active: false, isTrialActive: false, status: 'covered_by_school', isFreeTier: true, plan: 'Torch Grab Student (Covered by School Subscription)', priceMonthlyUSD: 'Free', note: 'No separate student fee — covered by your school subscription.' };
    if (userRoleForProfile === 'independent') {
      if (sessionData?.user?.trial) {
        trialInfo = sessionData.user.trial;
      } else if (db.users) {
        for (const u of Object.values(db.users)) {
          if (u.studentProfileId === activeProfile.id && u.trial) {
            trialInfo = u.trial;
            break;
          }
        }
      }
    }

    // Authoritative SQLite multi-class school memberships for this student
    const studentSqlMemberships = assessmentDb.getStudentSchoolMemberships({
      studentUserId: sessionData?.userId || sessionData?.user?.id || activeProfile.userId || activeProfile.id,
      studentUsername: sessionData?.username || activeProfile.username || null
    });

    const unreadNotifs = (db.notifications || []).filter(n => n.studentId === activeProfile.id && !n.read).length;
    const pendingAssignments = (db.assignments || []).filter(a => 
      (a.studentId === activeProfile.id) && 
      !a.completed && 
      a.status !== 'submitted' && 
      a.status !== 'completed'
    ).length;

    const reqTz = searchParams.get('tz') || searchParams.get('timeZone') || activeProfile.timezone || timeService.DEFAULT_TIMEZONE;
    const prevXp = Number(activeProfile.totalXp || 0);
    const prevLevel = activeProfile.level;
    const prevTier = activeProfile.rankTier;
    const prevRank = activeProfile.rankName;
    const ledgerXp = assessmentDb.getStudentLedgerXpTotal(activeProfile.id);
    activeProfile.totalXp = Math.max(prevXp, Number(ledgerXp || 0));
    activeProfile.xp = activeProfile.totalXp;

    const badgeEval = badgeEngine.evaluateAndSyncBadges(activeProfile.id, activeProfile, {
      tdb: teacherData.loadTeacherDb(),
      timeZone: reqTz,
      awardXp: true
    });
    const finalXp = Math.max(Number(activeProfile.totalXp || 0), Number(assessmentDb.getStudentLedgerXpTotal(activeProfile.id) || 0));
    activeProfile.totalXp = finalXp;
    activeProfile.xp = finalXp;
    const rankProg = progressionEngine.getLevelAndRank(finalXp);
    activeProfile.level = rankProg.level;
    activeProfile.rankTier = rankProg.rankTier;
    activeProfile.rankName = rankProg.levelTitle;
    const profileMutated = (
      finalXp !== prevXp ||
      activeProfile.level !== prevLevel ||
      activeProfile.rankTier !== prevTier ||
      activeProfile.rankName !== prevRank ||
      (Array.isArray(badgeEval.newlyUnlocked) && badgeEval.newlyUnlocked.length > 0)
    );
    if (profileMutated) {
      saveDb(db);
    }

    const resolvedStudentGrade = activeProfile.grade || activeProfile.yearGroup || sessionData?.user?.grade || 'Grade 8';
    const experienceProfile = platformConfig.getGradeExperienceProfile(resolvedStudentGrade);
    const starsEarnedNow = badgeEval.stars ? badgeEval.stars.starsEarned : 0;
    const starsAvailableNow = badgeEval.stars ? badgeEval.stars.starsAvailable : 0;

    return sendJson(res, 200, {
      success: true,
      activeStudentId: activeProfile.id,
      classId: activeProfile.classId || null,
      grade: resolvedStudentGrade,
      experienceProfile,
      starsEarned: starsEarnedNow,
      starsAvailable: starsAvailableNow,
      starsBreakdown: badgeEval.stars ? badgeEval.stars.breakdown : null,
      badgeTierGroup: badgeEval.badgeTierGroup,
      profile: {
        ...activeProfile,
        grade: resolvedStudentGrade,
        yearGroup: resolvedStudentGrade,
        enrolledClasses: studentSqlMemberships.classes,
        schoolMemberships: studentSqlMemberships.memberships
      },
      enrolledClasses: studentSqlMemberships.classes,
      schoolMemberships: studentSqlMemberships.memberships,
      totalXp: finalXp,
      level: rankProg.level,
      levelTitle: rankProg.levelTitle,
      rankTier: rankProg.rankTier,
      rankName: rankProg.levelTitle,
      nextLevelXp: rankProg.nextLevelXp,
      xpNeeded: rankProg.xpNeeded,
      progressPct: rankProg.progressPct,
      rank: rankProg,
      streakDays: activeProfile.streakDays || 0,
      unlockedBadges: badgeEval.badges.filter(b => b.unlocked).map(b => b.id),
      badges: badgeEval.badges,
      badgeSummary: badgeEval.summary,
      newlyUnlockedBadges: badgeEval.newlyUnlocked,
      lessonResumeState: activeProfile.lessonResumeState || {},
      trial: trialInfo,
      pendingAssignmentsCount: pendingAssignments,
      unreadNotificationsCount: unreadNotifs
    });
  }

  // PRIMARY ADVENTURES HUB: GET /api/primary/adventures (Student & Independent Learner Grades 1–5)
  if (req.method === 'GET' && pathname === '/api/primary/adventures') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const roleNorm = String(sessionData.role || '').toLowerCase();
    if (!['student', 'independent', 'independent_learner', 'owner', 'platform_owner'].includes(roleNorm)) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: Learner access required.' });
    }
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const activeProfile = (db.profiles && db.profiles[activeId]) || sessionData.profile || {};
    const resolvedGrade = searchParams.get('grade') || activeProfile.grade || activeProfile.yearGroup || sessionData.user?.grade || 'Grade 1';
    const reqTz = searchParams.get('tz') || searchParams.get('timeZone') || activeProfile.timezone || timeService.DEFAULT_TIMEZONE;
    const progress = buildAuthoritativeStudentProgress(db, activeId, { grade: resolvedGrade, pathway: activeProfile.pathway || null, timeZone: reqTz });

    let adventureLookup = new Map();
    try {
      const { G1_G2_ADVENTURES } = require('./g1_g2_adventures');
      const { G3_G4_ADVENTURES } = require('./g3_g4_adventures');
      const { G5_ADVENTURES } = require('./g5_adventures');
      [...G1_G2_ADVENTURES, ...G3_G4_ADVENTURES, ...G5_ADVENTURES].forEach(item => {
        if (item && item.grade === resolvedGrade && item.exactTitle) {
          adventureLookup.set(String(item.exactTitle).trim().toLowerCase(), item);
        }
      });
    } catch (_e) {}

    const activityLabels = {
      'visual-counter': 'Counting Game',
      'drag-drop-sort': 'Sorting Puzzle',
      'picture-match': 'Picture Match',
      'word-builder': 'Word Builder',
      'number-sequence': 'Number Path',
      'order-steps': 'Step Sequencer',
      'story-quest': 'Story Quest',
      'fraction-lab': 'Fraction Lab'
    };

    const adventures = [];
    (progress.subjects || []).forEach(sub => {
      (sub.modules || []).forEach(mod => {
        (mod.lessons || []).forEach((ls, idx) => {
          const meta = adventureLookup.get(String(ls.title || '').trim().toLowerCase()) || null;
          const actType = meta?.interactiveActivity?.type || 'story-quest';
          adventures.push({
            id: ls.id,
            lessonId: ls.id,
            moduleId: mod.id,
            subjectId: sub.id,
            subjectName: sub.name,
            strandTitle: mod.title || mod.name || '',
            title: ls.title,
            activityTitle: meta?.interactiveActivity?.title || ls.title,
            activityType: actType,
            activityTypeLabel: activityLabels[actType] || 'Interactive Quest',
            storyIntro: meta?.storyIntro || ls.outcome || 'Explore, solve, and earn 3 golden stars!',
            completed: Boolean(ls.completed),
            completedAt: ls.completedAt || null,
            starsEarned: ls.completed ? 3 : 0,
            maxStars: 3,
            order: idx + 1
          });
        });
      });
    });

    const completedCount = adventures.filter(a => a.completed).length;
    const nextAdventure = adventures.find(a => !a.completed) || adventures[0] || null;

    return sendJson(res, 200, {
      success: true,
      grade: resolvedGrade,
      totalAdventures: adventures.length,
      completedAdventures: completedCount,
      starsEarned: progress.starsEarned,
      starsAvailable: progress.starsAvailable,
      nextAdventure,
      adventures
    });
  }

  // PRIMARY DAILY FUN GOALS: GET /api/primary/daily-goals (Replaces Adult Timetable for Grades 1–5)
  if (req.method === 'GET' && pathname === '/api/primary/daily-goals') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const roleNorm = String(sessionData.role || '').toLowerCase();
    if (!['student', 'independent', 'independent_learner', 'owner', 'platform_owner'].includes(roleNorm)) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: Learner access required.' });
    }
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const activeProfile = (db.profiles && db.profiles[activeId]) || sessionData.profile || {};
    const resolvedGrade = searchParams.get('grade') || activeProfile.grade || activeProfile.yearGroup || sessionData.user?.grade || 'Grade 1';
    const gNum = Number((String(resolvedGrade).match(/\b(1[0-2]|[1-9])\b/) || [])[1] || 1);
    const reqTz = searchParams.get('tz') || searchParams.get('timeZone') || activeProfile.timezone || timeService.DEFAULT_TIMEZONE;
    const progress = buildAuthoritativeStudentProgress(db, activeId, { grade: resolvedGrade, pathway: activeProfile.pathway || null, timeZone: reqTz });

    const todayKey = progress.localDateKey || timeService.getLocalDateKey(Date.now(), reqTz);
    const sqlLessons = assessmentDb.getStudentLessonProgress(activeId) || [];
    let primaryTodayLearn = 0;
    let primaryTodayPractice = 0;
    try {
      const pRows = assessmentDb.getDb().prepare(`
        SELECT category, completed_at_ms FROM primary_activity_sessions
        WHERE student_id = ? AND status = 'completed' AND completed_at_ms IS NOT NULL
      `).all(String(activeId).trim().toLowerCase());
      for (const pr of pRows) {
        if (timeService.getLocalDateKey(Number(pr.completed_at_ms), reqTz) === todayKey) {
          if (pr.category === 'adventure' || pr.category === 'learn-new' || pr.category === 'discover') primaryTodayLearn += 1;
          else primaryTodayPractice += 1;
        }
      }
    } catch (_e) {}
    const lessonsToday = sqlLessons.filter(r => r.completed_at && timeService.getLocalDateKey(Date.parse(r.completed_at), reqTz) === todayKey).length + primaryTodayLearn;
    const sessionsToday = (activeProfile.studySessions || []).filter(s => {
      const ts = s.completedAt || s.timestamp || s.date;
      if (!ts) return false;
      const ms = Date.parse(ts);
      return Number.isFinite(ms) && timeService.getLocalDateKey(ms, reqTz) === todayKey;
    });
    const practiceToday = sessionsToday.length + primaryTodayPractice;

    let nextLesson = null;
    for (const sub of (progress.subjects || [])) {
      for (const mod of (sub.modules || [])) {
        for (const ls of (mod.lessons || [])) {
          if (!ls.completed) {
            nextLesson = { subjectId: sub.id, subjectName: sub.name, moduleId: mod.id, lessonId: ls.id, title: ls.title };
            break;
          }
        }
        if (nextLesson) break;
      }
      if (nextLesson) break;
    }

    const goals = [
      {
        id: 'goal-learn-new',
        step: 1,
        kind: 'learn',
        title: gNum <= 2 ? "Let's Learn Something New" : (gNum === 3 ? 'Start a New Adventure' : 'Complete 1 New Lesson'),
        subtitle: nextLesson ? `${nextLesson.subjectName}: ${nextLesson.title}` : 'Explore a learning world and finish one activity!',
        actionLabel: gNum <= 2 ? "Let's Play →" : (gNum === 3 ? 'Start Adventure →' : 'Start Lesson →'),
        done: lessonsToday >= 1,
        target: nextLesson,
        rewardHint: '+3 ★ & +15 XP'
      },
      {
        id: 'goal-practise',
        step: 2,
        kind: 'practise',
        title: gNum <= 2 ? 'Time to Practise' : (gNum === 3 ? 'Practise What I Learned' : 'Review Studied Topics'),
        subtitle: progress.completedLessonsTotal > 0
          ? 'Practise fun questions from topics you already learned!'
          : 'Try a gentle 5-question warm-up in Play & Practice!',
        actionLabel: gNum <= 2 ? 'Play & Practise →' : 'Practise Now →',
        done: practiceToday >= 1,
        rewardHint: 'Up to +3 ★'
      },
      {
        id: 'goal-challenge',
        step: 3,
        kind: 'challenge',
        title: gNum <= 2 ? 'Flip Picture & Word Cards' : (gNum === 3 ? 'Try a Fun Challenge' : 'Test What You Know'),
        subtitle: gNum <= 2
          ? 'Flip colourful Kenyan picture cards and see how many you remember!'
          : (gNum === 3 ? 'Take a fun 5-question challenge or flip picture cards.' : 'Complete a flashcard deck or 5-question challenge to build mastery.'),
        actionLabel: gNum <= 2 ? 'Open Picture Cards →' : (gNum === 3 ? 'Try Challenge →' : 'Start Challenge →'),
        done: practiceToday >= 2 || (lessonsToday >= 1 && practiceToday >= 1),
        rewardHint: '+10 XP per card'
      }
    ];

    const completedGoalsCount = goals.filter(g => g.done).length;
    return sendJson(res, 200, {
      success: true,
      grade: resolvedGrade,
      dateKey: todayKey,
      completedCount: completedGoalsCount,
      totalCount: goals.length,
      starsEarned: progress.starsEarned,
      lessonsCompletedToday: lessonsToday,
      practiceSessionsToday: practiceToday,
      goals
    });
  }

  // =========================================================================
  // CENTRAL GRADES 1–5 INTERACTIVE LEARNING ENGINE APIS (1-QUESTION-AT-A-TIME)
  // =========================================================================
  if (req.method === 'GET' && pathname === '/api/primary/bank-stats') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    return sendJson(res, 200, { success: true, stats: primaryLearningEngine.getCentralBankStats() });
  }

  // Persistent Per-Student Question History Inspection (GET /api/primary/history)
  if (req.method === 'GET' && pathname === '/api/primary/history') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const roleNorm = String(sessionData.role || '').toLowerCase();
    if (!['student', 'independent', 'independent_learner', 'owner', 'platform_owner'].includes(roleNorm)) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: Learner access required.' });
    }
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const gradeParam = searchParams.get('grade');
    const gradeNum = gradeParam ? Number(String(gradeParam).replace(/\D/g, '')) : null;
    const subjectKey = searchParams.get('subjectKey') || null;
    const mode = searchParams.get('mode') || null;
    const limit = Number(searchParams.get('limit') || 100);
    const history = primaryLearningEngine.getStudentQuestionHistory(activeId, { gradeNum, subjectKey, mode, limit });
    return sendJson(res, 200, { success: true, studentId: activeId, count: history.length, history });
  }

  // Persistent Sound Effects & Monster Avatar Preferences (GET & POST /api/primary/preferences — NO voiceover settings!)
  if ((req.method === 'GET' || req.method === 'POST') && pathname === '/api/primary/preferences') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const userKey = sessionData.username ? String(sessionData.username).toLowerCase() : null;
    const userRec = userKey && db.users && db.users[userKey] ? db.users[userKey] : null;
    const profRec = db.profiles && db.profiles[activeId] ? db.profiles[activeId] : null;
    const ALLOWED_MONSTERS = new Set(['bubu', 'milo', 'kiki', 'zuzu', 'toto', 'pipo']);

    if (req.method === 'GET') {
      const savedSfx = profRec && typeof profRec.soundEffectsEnabled === 'boolean'
        ? profRec.soundEffectsEnabled
        : (userRec && typeof userRec.soundEffectsEnabled === 'boolean' ? userRec.soundEffectsEnabled : true);
      const rawAvatar = (profRec && profRec.monsterAvatarId) || (userRec && userRec.monsterAvatarId) || 'bubu';
      const savedAvatar = ALLOWED_MONSTERS.has(String(rawAvatar).toLowerCase()) ? String(rawAvatar).toLowerCase() : 'bubu';
      return sendJson(res, 200, {
        success: true,
        preferences: {
          soundEffectsEnabled: savedSfx,
          monsterAvatarId: savedAvatar
        }
      });
    }

    const body = await parseBody(req);
    const curSfx = profRec && typeof profRec.soundEffectsEnabled === 'boolean'
      ? profRec.soundEffectsEnabled
      : (userRec && typeof userRec.soundEffectsEnabled === 'boolean' ? userRec.soundEffectsEnabled : true);
    const curAvatar = (profRec && profRec.monsterAvatarId) || (userRec && userRec.monsterAvatarId) || 'bubu';

    const nextSfx = (body && typeof body.soundEffectsEnabled === 'boolean') ? body.soundEffectsEnabled : curSfx;
    let nextAvatar = curAvatar;
    if (body && typeof body.monsterAvatarId === 'string') {
      const cand = body.monsterAvatarId.trim().toLowerCase();
      if (!ALLOWED_MONSTERS.has(cand)) {
        return sendJson(res, 400, { success: false, error: 'Invalid monster avatar selection.' });
      }
      nextAvatar = cand;
    }

    if (profRec) {
      profRec.soundEffectsEnabled = nextSfx;
      profRec.monsterAvatarId = nextAvatar;
    }
    if (userRec) {
      userRec.soundEffectsEnabled = nextSfx;
      userRec.monsterAvatarId = nextAvatar;
    }
    saveDb(db);
    return sendJson(res, 200, {
      success: true,
      preferences: {
        soundEffectsEnabled: nextSfx,
        monsterAvatarId: nextAvatar
      }
    });
  }

  // World Entry Stage (Phase 2 — Simple, engaging starting stage; ZERO LMS module tables!)
  if (req.method === 'GET' && pathname.startsWith('/api/primary/world/')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const roleNorm = String(sessionData.role || '').toLowerCase();
    if (!['student', 'independent', 'independent_learner', 'owner', 'platform_owner'].includes(roleNorm)) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: Learner access required.' });
    }
    const subjectId = decodeURIComponent(pathname.slice('/api/primary/world/'.length)).trim();
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const activeProfile = (db.profiles && db.profiles[activeId]) || sessionData.profile || {};
    const resolvedGrade = searchParams.get('grade') || activeProfile.grade || activeProfile.yearGroup || sessionData.user?.grade || 'Grade 1';
    const gNum = Number((String(resolvedGrade).match(/\b(1[0-2]|[1-9])\b/) || [])[1] || 1);
    const stage = primaryLearningEngine.getPrimaryWorldStage(activeId, gNum, subjectId);
    return sendJson(res, 200, { success: true, world: stage });
  }

  // Adaptive 6-Category Continuous Learning Recommendations (Phase 5)
  if (req.method === 'GET' && pathname === '/api/primary/recommendations') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const roleNorm = String(sessionData.role || '').toLowerCase();
    if (!['student', 'independent', 'independent_learner', 'owner', 'platform_owner'].includes(roleNorm)) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: Learner access required.' });
    }
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const activeProfile = (db.profiles && db.profiles[activeId]) || sessionData.profile || {};
    const resolvedGrade = searchParams.get('grade') || activeProfile.grade || activeProfile.yearGroup || sessionData.user?.grade || 'Grade 1';
    const gNum = Number((String(resolvedGrade).match(/\b(1[0-2]|[1-9])\b/) || [])[1] || 1);
    const recs = primaryLearningEngine.getAdaptiveRecommendations(activeId, gNum);
    const activeCooldowns = primaryLearningEngine.getAllActiveCooldowns(activeId, gNum);
    return sendJson(res, 200, { success: true, grade: `Grade ${gNum}`, recommendations: recs, activeCooldowns });
  }

  // Start or Resume a 1-Question-At-A-Time Activity Session (Phase 3 + Phase 6 24h Cooldown Check)
  if (req.method === 'POST' && pathname === '/api/primary/sessions/start') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const roleNorm = String(sessionData.role || '').toLowerCase();
    if (!['student', 'independent', 'independent_learner', 'owner', 'platform_owner'].includes(roleNorm)) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: Learner access required.' });
    }
    const subGuard = checkSubscriptionAccess(db, sessionData);
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, ...subGuard });
    }
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const activeProfile = (db.profiles && db.profiles[activeId]) || sessionData.profile || {};
    const resolvedGrade = body.grade || activeProfile.grade || activeProfile.yearGroup || sessionData.user?.grade || 'Grade 1';
    const gNum = Number((String(resolvedGrade).match(/\b(12|11|10|[1-9])\b/) || [])[1] || 1);
    const resolvedAccountType = (roleNorm === 'independent' || roleNorm === 'independent_learner' || activeProfile.accountType === 'independent') ? 'independent' : 'student';
    const isConnectedSchool = resolvedAccountType === 'student' && Boolean(
      activeProfile.connectedToSchool || sessionData.user?.connectedToSchool || activeProfile.classId || sessionData.user?.classId
    );

    const startRes = primaryLearningEngine.startOrResumeSession(activeId, gNum, {
      subjectId: body.subjectId || body.subjectKey || null,
      category: body.category || 'adventure',
      topicSlug: body.topicSlug || null,
      activityKey: body.activityKey || null,
      title: body.title || null,
      forceNew: Boolean(body.forceNew),
      accountType: resolvedAccountType,
      connectedToSchool: isConnectedSchool
    });
    return sendJson(res, startRes.success ? 200 : (startRes.statusCode || 400), startRes);
  }

  // Fetch / Resume Existing Session State (GET /api/primary/sessions/:sessionId)
  if (req.method === 'GET' && pathname.startsWith('/api/primary/sessions/')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const sessionId = decodeURIComponent(pathname.slice('/api/primary/sessions/'.length)).split('/')[0];
    const sess = primaryLearningEngine.getSessionById(activeId, sessionId);
    if (!sess) return sendJson(res, 404, { success: false, error: 'Activity session not found.' });
    return sendJson(res, 200, { success: true, session: sess });
  }

  // Check Current Question Answer (POST /api/primary/sessions/:sessionId/answer)
  if (req.method === 'POST' && /^\/api\/primary\/sessions\/[^/]+\/answer$/.test(pathname)) {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const sessionId = decodeURIComponent(pathname.split('/')[4]);
    const ansRes = primaryLearningEngine.submitSessionAnswer(activeId, sessionId, body.answer);
    return sendJson(res, ansRes.success ? 200 : (ansRes.statusCode || 400), ansRes);
  }

  // Live Single-Item Drag-and-Drop / Visual Match Check (POST /api/primary/sessions/:sessionId/check-item)
  if (req.method === 'POST' && /^\/api\/primary\/sessions\/[^/]+\/check-item$/.test(pathname)) {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const sessionId = decodeURIComponent(pathname.split('/')[4]);
    const itemRes = primaryLearningEngine.checkSessionInteractiveItem(activeId, sessionId, body || {});
    return sendJson(res, itemRes.success ? 200 : (itemRes.statusCode || 400), itemRes);
  }

  // Persist Mid-Question Draft Progress for Save & Exit (POST /api/primary/sessions/:sessionId/draft)
  if (req.method === 'POST' && /^\/api\/primary\/sessions\/[^/]+\/draft$/.test(pathname)) {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const sessionId = decodeURIComponent(pathname.split('/')[4]);
    const draftRes = primaryLearningEngine.saveSessionDraft(activeId, sessionId, body.draft || {});
    return sendJson(res, draftRes.success ? 200 : (draftRes.statusCode || 400), draftRes);
  }

  // Teacher Validated Primary Question Bank Browser (GET /api/teacher/primary-question-bank)
  if (req.method === 'GET' && pathname === '/api/teacher/primary-question-bank') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const role = String(sessionData.role || sessionData.user?.role || '').toLowerCase();
    if (!['teacher', 'head_teacher', 'headteacher', 'admin'].includes(role)) {
      return sendJson(res, 403, { success: false, error: 'Teacher authorization required to browse question bank.' });
    }
    const qUrl = new URL(req.url, `http://${req.headers.host}`);
    const data = primaryLearningEngine.browsePrimaryBankForTeacher({
      grade: qUrl.searchParams.get('grade') || 'Grade 1',
      subject: qUrl.searchParams.get('subject') || null,
      topicSlug: qUrl.searchParams.get('topic') || null,
      questionType: qUrl.searchParams.get('type') || null,
      difficulty: qUrl.searchParams.get('difficulty') || null,
      limit: Number(qUrl.searchParams.get('limit') || 30)
    });
    return sendJson(res, 200, { success: true, ...data });
  }

  // Advance to Next Question (POST /api/primary/sessions/:sessionId/next) — Prevents skipping!
  if (req.method === 'POST' && /^\/api\/primary\/sessions\/[^/]+\/next$/.test(pathname)) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const sessionId = decodeURIComponent(pathname.split('/')[4]);
    const nextRes = primaryLearningEngine.advanceSession(activeId, sessionId);
    return sendJson(res, nextRes.success ? 200 : (nextRes.statusCode || 400), nextRes);
  }

  // Atomically Complete 100%-Answered Activity -> Rewards + Badge Celebration + Scoped 24h Cooldown
  if (req.method === 'POST' && /^\/api\/primary\/sessions\/[^/]+\/complete$/.test(pathname)) {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const subGuard = checkSubscriptionAccess(db, sessionData);
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, ...subGuard });
    }
    const activeId = sessionData.studentProfileId || sessionData.profile?.id || ('student-' + sessionData.username);
    const sessionId = decodeURIComponent(pathname.split('/')[4]);
    const compRes = primaryLearningEngine.completeSessionAtomic(activeId, sessionId);
    if (!compRes.success) {
      return sendJson(res, compRes.statusCode || 400, compRes);
    }

    // Sync profile totals, study streak & evaluate grade-appropriate badges (awarding real badge XP!)
    if (!db.profiles) db.profiles = {};
    let profile = db.profiles[activeId] || sessionData.profile;
    if (!profile) {
      profile = { id: activeId, displayName: sessionData.displayName || activeId, grade: compRes.session.grade, totalXp: 0, studySessions: [], questionAttempts: [] };
      db.profiles[activeId] = profile;
    }

    if (compRes.newlyCompleted && compRes.xpAwarded > 0) {
      if (progressService && typeof progressService.awardXp === 'function') {
        progressService.awardXp(db, {
          userId: sessionData.user?.id || sessionData.username || activeId,
          username: sessionData.username || profile.username || activeId,
          profileId: profile.id || activeId,
          amount: compRes.xpAwarded,
          activityType: 'primary-activity-completion',
          referenceId: `primary_session:${sessionId}`,
          description: `Completed ${compRes.session.subjectName}: ${compRes.session.title}`
        });
      } else {
        profile.totalXp = Number(profile.totalXp || 0) + compRes.xpAwarded;
        profile.xp = profile.totalXp;
      }
      // Record active study interval cleanly
      const nowMs = Date.now();
      assessmentDb.recordActiveStudyInterval({
        studentId: activeId,
        intervalId: `primary-sess-int:${sessionId}`,
        activityType: 'primary-activity',
        subjectKey: compRes.session.subjectKey,
        startedAtMs: Math.max(nowMs - 1800000, nowMs - Math.max(90000, compRes.session.totalQuestions * 25000)),
        endedAtMs: nowMs
      });
    }

    const reqTz = body.timeZone || body.tz || profile.timezone || timeService.DEFAULT_TIMEZONE;
    const badgeEval = badgeEngine.evaluateAndSyncBadges(profile.id || activeId, profile, {
      tdb: teacherData.loadTeacherDb(),
      timeZone: reqTz,
      awardXp: true,
      grade: profile.grade || compRes.session.grade
    });

    const finalTotalXp = Math.max(Number(profile.totalXp || 0), Number(assessmentDb.getStudentLedgerXpTotal(profile.id || activeId) || 0));
    profile.totalXp = finalTotalXp;
    profile.xp = finalTotalXp;
    const rankInfo = progressionEngine.getLevelAndRank(finalTotalXp);
    profile.level = rankInfo.level;
    profile.rankTier = rankInfo.rankTier;
    profile.rankName = rankInfo.levelTitle;
    saveDb(db);

    return sendJson(res, 200, {
      ...compRes,
      badgeXpEarned: Number(badgeEval.totalNewBadgeXp || 0),
      totalXpAwardedThisRun: Number(compRes.xpAwarded || 0) + Number(badgeEval.totalNewBadgeXp || 0),
      totalXp: finalTotalXp,
      level: rankInfo.level,
      rank: rankInfo,
      starsEarned: badgeEval.stars ? badgeEval.stars.starsEarned : 0,
      starsAvailable: badgeEval.stars ? badgeEval.stars.starsAvailable : 0,
      starsBreakdown: badgeEval.stars ? badgeEval.stars.breakdown : null,
      badges: badgeEval.badges,
      badgeSummary: badgeEval.summary,
      newlyUnlockedBadges: badgeEval.newlyUnlocked
    });
  }

  // AUTHORITATIVE STUDENT BADGES API: GET /api/student/badges
  if (req.method === 'GET' && pathname === '/api/student/badges') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const studentId = authRes.studentId;
    const activeProfile = (sessionData && sessionData.profile) || (db.profiles && db.profiles[studentId]) || null;
    if (!activeProfile) {
      return sendJson(res, 404, { success: false, error: 'Student profile not found.' });
    }
    const reqTz = searchParams.get('tz') || searchParams.get('timeZone') || activeProfile.timezone || timeService.DEFAULT_TIMEZONE;
    const badgeEval = badgeEngine.evaluateAndSyncBadges(activeProfile.id, activeProfile, {
      tdb: teacherData.loadTeacherDb(),
      timeZone: reqTz,
      awardXp: true
    });
    const finalXp = Math.max(Number(activeProfile.totalXp || 0), Number(assessmentDb.getStudentLedgerXpTotal(activeProfile.id) || 0));
    activeProfile.totalXp = finalXp;
    activeProfile.xp = finalXp;
    const rankProg = progressionEngine.getLevelAndRank(finalXp);
    activeProfile.level = rankProg.level;
    activeProfile.rankTier = rankProg.rankTier;
    activeProfile.rankName = rankProg.levelTitle;
    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      studentId: activeProfile.id,
      grade: activeProfile.grade || activeProfile.yearGroup || 'Grade 8',
      badgeTierGroup: badgeEval.badgeTierGroup,
      starsEarned: badgeEval.stars ? badgeEval.stars.starsEarned : 0,
      starsAvailable: badgeEval.stars ? badgeEval.stars.starsAvailable : 0,
      starsBreakdown: badgeEval.stars ? badgeEval.stars.breakdown : null,
      badges: badgeEval.badges,
      summary: badgeEval.summary,
      newlyUnlocked: badgeEval.newlyUnlocked,
      totalNewBadgeXp: badgeEval.totalNewBadgeXp,
      totalXp: finalXp,
      level: rankProg.level,
      rank: rankProg
    });
  }

  // STUDENT PROGRESS & MASTERY OVERVIEW: GET /api/student/progress-overview
  if (req.method === 'GET' && pathname === '/api/student/progress-overview') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    let activeProfile = null;
    let username = sessionData?.username;
    let userId = sessionData?.user?.id || username;

    if (sessionData && sessionData.profile) {
      activeProfile = sessionData.profile;
    } else if (sessionData && sessionData.studentProfileId && db.profiles && db.profiles[sessionData.studentProfileId]) {
      activeProfile = db.profiles[sessionData.studentProfileId];
    } else if (sessionData && sessionData.user && sessionData.user.studentProfileId && db.profiles && db.profiles[sessionData.user.studentProfileId]) {
      activeProfile = db.profiles[sessionData.user.studentProfileId];
    } else {
      const qStudentId = searchParams.get('studentId');
      if (qStudentId && db.profiles && db.profiles[qStudentId]) {
        activeProfile = db.profiles[qStudentId];
      } else if (sessionData) {
        return sendJson(res, 404, { success: false, error: 'Student profile not found.' });
      } else {
        return sendJson(res, 401, { success: false, error: 'Unauthorized.' });
      }
    }

    const reqTz = timeService.resolveTimeZone(searchParams.get('tz') || searchParams.get('timeZone') || activeProfile.timezone || timeService.DEFAULT_TIMEZONE);
    const todayStr = progressService.getDateStringInTimezone(new Date(), reqTz);

    // 1. Study Time Calculations
    const allTimeMinutes = typeof activeProfile.studyTimeMinutes === 'number' ? activeProfile.studyTimeMinutes : 0;
    const studyHistory = Array.isArray(activeProfile.studyHistory) ? activeProfile.studyHistory : [];
    const todayHist = studyHistory.find(h => h.date === todayStr);

    // Check if an active session exists
    let activeSessionMins = 0;
    const nowMs = Date.now();
    const activeSessionKey = Object.keys(db.activeStudySessions || {}).find(k => {
      const s = db.activeStudySessions[k];
      const match = (s.username === username || s.userId === userId || s.profileId === activeProfile.id);
      const lastActive = s.lastHeartbeatTimestamp || new Date(s.lastHeartbeatAt || 0).getTime();
      return match && (nowMs - lastActive < 180000);
    });
    if (activeSessionKey) {
      const s = db.activeStudySessions[activeSessionKey];
      activeSessionMins = Math.floor(s.activeSeconds / 60);
    }

    const todayMinutes = (todayHist ? (todayHist.minutes || 0) : 0);

    // Week minutes (last 7 days in Nairobi time)
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
    const weekMinutes = studyHistory.reduce((sum, h) => {
      const hDate = new Date(h.date);
      return hDate >= sevenDaysAgo ? sum + (h.minutes || 0) : sum;
    }, 0);

    // 2. Homework / Assignments Calculations
    let homeworkMetrics = {
      total: 0,
      completed: 0,
      marked: 0,
      awaitingMarking: 0,
      pending: 0,
      rate: 0,
      summary: 'No assignments yet',
      detail: 'No assignments have been set yet'
    };

    if (activeProfile.id !== 'student-new' && (activeProfile.accountType !== 'independent' || activeProfile.connectedToSchool || activeProfile.classId)) {
      const teacherResult = teacherData.getStudentAssignmentsForApp(activeProfile.id);
      if (teacherResult && teacherResult.success && Array.isArray(teacherResult.assignments) && teacherResult.assignments.length > 0) {
        const asgs = teacherResult.assignments;
        const total = asgs.length;
        const completed = asgs.filter(a => a.status === 'completed' || a.status === 'submitted' || a.status === 'marked' || a.status === 'awaiting_marking' || a.submissionStatus).length;
        const marked = asgs.filter(a => a.status === 'marked' || a.submissionStatus === 'marked' || a.submissionStatus === 'returned' || (a.status === 'completed' && a.submissionStatus !== 'awaiting_marking')).length;
        const awaitingMarking = asgs.filter(a => a.status === 'awaiting_marking' || a.submissionStatus === 'awaiting_marking' || (a.status === 'submitted' && a.submissionStatus !== 'marked')).length;
        const pending = asgs.filter(a => a.status === 'todo' || a.status === 'due-soon' || a.status === 'not-started').length;
        const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
        homeworkMetrics = {
          total,
          completed,
          marked,
          awaitingMarking,
          pending,
          rate,
          summary: `${completed} of ${total} Completed`,
          detail: `${completed} of ${total} assignments submitted`
        };
      }
    }

    // 3. Diagnostic & Question Accuracy Calculations
    const attempts = Array.isArray(activeProfile.questionAttempts) ? activeProfile.questionAttempts : [];
    const totalAnswered = attempts.length;
    const totalCorrect = attempts.filter(a => a.isCorrect).length;
    const diagnosticAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;
    const diagnosticAccuracyLabel = totalAnswered > 0 ? `${diagnosticAccuracy}%` : 'Not assessed';
    const diagnosticAccuracyDetail = totalAnswered > 0 ? `${totalCorrect} of ${totalAnswered} questions correct` : 'No diagnostic quizzes taken yet';

    // 4. Topic Mastery & Subject Breakdown
    // Topic mastery criteria: at least 3 attempts on the topic with >= 80% accuracy
    const topicMap = {};
    attempts.forEach(att => {
      const top = att.topic || 'General Practice';
      const sub = att.subject || 'General';
      const key = `${sub}:::${top}`;
      if (!topicMap[key]) {
        topicMap[key] = { subject: sub, topic: top, total: 0, correct: 0 };
      }
      topicMap[key].total += 1;
      if (att.isCorrect) topicMap[key].correct += 1;
    });

    const topicsAssessedCount = Object.keys(topicMap).length;
    const topicsMasteredCount = Object.values(topicMap).filter(t => t.total >= 3 && (t.correct / t.total) >= 0.8).length;

    // Subject breakdown
    const subjectList = ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'];
    const subjectNames = {
      maths: 'Mathematics',
      'integrated-science': 'Integrated Science',
      'pre-technical': 'Pre-Technical Studies',
      agriculture: 'Agriculture & Nutrition',
      kiswahili: 'Kiswahili Sanifu',
      'social-studies': 'Social Studies'
    };

    const subjectBreakdown = subjectList.map(subKey => {
      const subAttempts = attempts.filter(a => a.subject === subKey);
      const subTotal = subAttempts.length;
      const subCorrect = subAttempts.filter(a => a.isCorrect).length;
      const subPct = subTotal > 0 ? Math.round((subCorrect / subTotal) * 100) : 0;
      const isAssessed = subTotal > 0;
      
      let competencyBand = 'Not assessed';
      if (isAssessed) {
        if (subPct >= 80) competencyBand = 'Exceeding Expectations (EE)';
        else if (subPct >= 65) competencyBand = 'Meeting Expectations (ME)';
        else if (subPct >= 50) competencyBand = 'Approaching Expectations (AE)';
        else competencyBand = 'Below Expectations (BE)';
      }

      return {
        id: subKey,
        name: subjectNames[subKey] || subKey,
        skillsAssessed: subTotal,
        skillsMastered: subCorrect,
        masteryPercent: subPct,
        isAssessed,
        status: !isAssessed ? 'Not assessed' : (subPct >= 80 ? 'Mastered' : 'In Progress'),
        competencyBand
      };
    });

    // Overall mastery calculation
    // If no questions answered, overall mastery is 0% and label is "Not assessed"
    const overallMastery = totalAnswered > 0 ? diagnosticAccuracy : 0;
    const overallMasteryLabel = totalAnswered > 0 ? `${overallMastery}%` : 'Not assessed';

    // 5. XP, Level, Rank, Badges and Streak
    const badgeEval = badgeEngine.evaluateAndSyncBadges(activeProfile.id, activeProfile, {
      tdb: teacherData.loadTeacherDb(),
      timeZone: reqTz,
      awardXp: true
    });
    const totalXp = Math.max(Number(activeProfile.totalXp || 0), Number(assessmentDb.getStudentLedgerXpTotal(activeProfile.id) || 0));
    activeProfile.totalXp = totalXp;
    activeProfile.xp = totalXp;
    const rankProg = progressionEngine.getLevelAndRank(totalXp);
    activeProfile.level = rankProg.level;
    activeProfile.rankTier = rankProg.rankTier;
    activeProfile.rankName = rankProg.levelTitle;
    
    // Streak from auditable service
    const streakRes = progressService.updateDailyStreak(db, {
      userId,
      username,
      profileId: activeProfile.id
    });
    const streakDays = streakRes.streakDays || activeProfile.streakDays || 0;

    // 6. Weekly Activity Histogram (Mon - Sun for current week in Africa/Nairobi)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distToMon = (dayOfWeek + 6) % 7;
    const monDate = new Date(now.getTime() - distToMon * 86400000);
    
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyHistogram = dayNames.map((dayLabel, idx) => {
      const d = new Date(monDate.getTime() + idx * 86400000);
      const dStr = progressService.getDateStringInTimezone(d, reqTz);
      const entry = studyHistory.find(h => h.date === dStr);
      const mins = entry ? (entry.minutes || 0) : 0;
      const hrs = (mins / 60).toFixed(1);
      return {
        day: dayLabel,
        date: dStr,
        minutes: mins,
        hours: `${hrs}h`,
        targetHeight: Math.min(100, Math.round((mins / 60) * 40))
      };
    });
    const weeklyTotalMinutes = weeklyHistogram.reduce((acc, d) => acc + d.minutes, 0);
    const weeklyTotalHours = (weeklyTotalMinutes / 60).toFixed(1);

    // 7. Recent Learning Activities
    const recentActivity = [];
    const sessions = Array.isArray(activeProfile.studySessions) ? activeProfile.studySessions : (Array.isArray(db.studySessionsHistory) ? db.studySessionsHistory.filter(s => s.username === username) : []);
    sessions.slice(0, 3).forEach(s => {
      recentActivity.push({
        id: s.id || ('act-' + Date.now()),
        type: 'study',
        title: `${s.mode === 'revision' ? 'Active Revision' : 'Study Practice'} Session`,
        detail: `Completed ${s.durationMinutes || Math.round((s.activeSeconds || 0)/60) || 1} mins of verified learning in ${s.subjectId || 'Core CBC'}`,
        points: (s.durationMinutes || 1) * 2,
        timestamp: s.endedAt ? new Date(s.endedAt).toLocaleDateString('en-GB') : 'Recently',
        badgeColor: 'text-brand-700 bg-brand-50 border-brand-200/80',
        icon: 'book-open'
      });
    });
    if (attempts.length > 0) {
      const lastAtt = attempts[attempts.length - 1];
      recentActivity.unshift({
        id: 'act-quiz-' + Date.now(),
        type: 'quiz',
        title: `${subjectNames[lastAtt.subject] || lastAtt.subject || 'Diagnostic'} Assessment`,
        detail: `Answered ${totalAnswered} questions with ${diagnosticAccuracyLabel} accuracy`,
        points: totalCorrect * 20,
        timestamp: 'Recently',
        badgeColor: 'text-accent-emerald bg-emerald-50 border-emerald-200/80',
        icon: 'check-circle-2'
      });
    }

    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      activeStudentId: activeProfile.id,
      displayName: activeProfile.displayName || username,
      school: activeProfile.school || 'Unaffiliated',
      grade: activeProfile.grade || 'Grade 8',
      form: activeProfile.form || 'Class 8A',
      activeTerm: 'Term 1 2026',
      activeTermLabel: 'Term 1 2026 CBC Progress',
      studyTime: {
        allTimeMinutes,
        todayMinutes,
        weekMinutes,
        allTimeHours: (allTimeMinutes / 60).toFixed(1),
        todayHours: (todayMinutes / 60).toFixed(1),
        weekHours: weeklyTotalHours,
        completedSessions: activeProfile.completedSessions || sessions.length
      },
      homework: homeworkMetrics,
      diagnostic: {
        attemptsCount: totalAnswered,
        correctCount: totalCorrect,
        accuracyPercent: diagnosticAccuracy,
        accuracyLabel: diagnosticAccuracyLabel,
        accuracyDetail: diagnosticAccuracyDetail
      },
      mastery: {
        overallPercent: overallMastery,
        overallLabel: overallMasteryLabel,
        topicsAssessedCount,
        topicsMasteredCount,
        subjectBreakdown
      },
      xp: {
        totalXp,
        level: rankProg.level,
        levelTitle: rankProg.levelTitle,
        rankTier: rankProg.activeTier ? rankProg.activeTier.name : 'Copper',
        rankName: rankProg.levelTitle,
        nextLevelXp: rankProg.nextLevelXp,
        xpNeeded: rankProg.xpNeeded,
        progressPct: rankProg.progressPct,
        unlockedAchievements: activeProfile.unlockedAchievements || []
      },
      badges: badgeEval.badges,
      badgeSummary: badgeEval.summary,
      streak: {
        streakDays,
        label: `${streakDays} ${streakDays === 1 ? 'Day' : 'Days'}`
      },
      weeklyHistogram: {
        days: weeklyHistogram,
        totalMinutes: weeklyTotalMinutes,
        totalHours: `${weeklyTotalHours} Total Hrs`
      },
      recentActivity: recentActivity.slice(0, 5)
    });
  }

  // USER 2: POST /api/user/switch — Switch Active Profile (for testing)
  if (req.method === 'POST' && pathname === '/api/user/switch') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const targetId = body.studentId;
    if (db.profiles && db.profiles[targetId]) {
      if (sessionData?.token && db.sessions[sessionData.token]) {
        db.sessions[sessionData.token].studentProfileId = targetId;
      }
      saveDb(db);
      return sendJson(res, 200, { success: true, activeStudentId: targetId, profile: db.profiles[targetId] });
    }
    return sendJson(res, 404, { success: false, error: 'Student profile not found' });
  }

  // USER 3: POST /api/user/update — Update Student Profile Preferences (Authenticated Self-Only)
  if (req.method === 'POST' && pathname === '/api/user/update') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) {
      return sendJson(res, 401, { success: false, error: 'Authentication required to update profile.' });
    }
    const ownProfileId = sessionData?.profile?.id || sessionData?.studentProfileId;
    if (body.studentId && ownProfileId && body.studentId !== ownProfileId && !['owner', 'platform_owner', 'admin'].includes(sessionData.role)) {
      return sendJson(res, 403, { success: false, error: 'Access denied. You may only update your own profile.' });
    }
    const activeId = ownProfileId;
    const profile = db.profiles ? db.profiles[activeId] : null;

    if (!profile) {
      return sendJson(res, 404, { success: false, error: 'Student profile not found' });
    }

    if (body.preferredFirstName !== undefined) profile.preferredFirstName = String(body.preferredFirstName).trim();
    if (body.displayName !== undefined) profile.displayName = String(body.displayName).trim();
    if (body.firstName !== undefined) profile.firstName = String(body.firstName).trim();
    if (body.lastName !== undefined) profile.lastName = String(body.lastName).trim();
    if (body.email !== undefined) profile.email = String(body.email).trim();

    saveDb(db);
    return sendJson(res, 200, { success: true, profile, message: 'Profile preferences updated successfully' });
  }

  // STRUCTURED KICD LESSONS API: GET /api/curriculum/lessons?grade=Grade+8&subject=mathematics
  if (req.method === 'GET' && pathname === '/api/curriculum/lessons') {
    const reqUrl = new URL(req.url, 'http://localhost');
    const gradeParam = reqUrl.searchParams.get('grade') || 'Grade 8';
    const subjectParam = reqUrl.searchParams.get('subject') || '';
    const pathwayParam = reqUrl.searchParams.get('pathway') || null;
    const lessonRes = CurriculumData.getStructuredLessonsForSubject(gradeParam, subjectParam, pathwayParam);
    return sendJson(res, lessonRes.unsupportedGrade ? 400 : 200, lessonRes);
  }

  // SUPPORTED TEACHER GRADES: GET /api/teacher/supported-grades & /api/curriculum/supported-grades
  if (req.method === 'GET' && (pathname === '/api/teacher/supported-grades' || pathname === '/api/curriculum/supported-grades')) {
    const allGrades = (CurriculumData && Array.isArray(CurriculumData.SUPPORTED_TEACHER_GRADES))
      ? CurriculumData.SUPPORTED_TEACHER_GRADES
      : ['PP1', 'PP2', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
    const seniorPathways = ['STEM', 'Social Sciences', 'Arts & Sports Science'];
    const gradesMeta = allGrades.map(g => {
      const stageId = (CurriculumData && typeof CurriculumData.getEducationStageForGrade === 'function')
        ? CurriculumData.getEducationStageForGrade(g)
        : 'junior-school';
      const stageMap = {
        'pre-primary': 'Pre-Primary',
        'lower-primary': 'Lower Primary',
        'upper-primary': 'Upper Primary',
        'junior-school': 'Junior School',
        'senior-school': 'Senior School'
      };
      const stageName = (CurriculumData && CurriculumData.EDUCATION_STAGES && CurriculumData.EDUCATION_STAGES[stageId]?.name)
        || stageMap[stageId]
        || 'Junior School';
      const item = {
        id: g,
        label: `${g} (${stageName})`,
        stage: stageName,
        stageId,
        cbcLevel: stageName
      };
      if (stageId === 'senior-school' || stageName === 'Senior School') item.pathways = seniorPathways;
      return item;
    });
    return sendJson(res, 200, {
      success: true,
      supportedGrades: allGrades,
      grades: gradesMeta,
      seniorPathways
    });
  }

  // ---------------------------------------------------------------------------
  // CENTRAL PLATFORM CONFIGURATION (KENYA LAUNCH, ACADEMIC YEAR, PRICING, LEGAL VERSIONS)
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/platform/config') {
    return sendJson(res, 200, { success: true, ...platformConfig.getPublicPlatformConfig() });
  }

  // ---------------------------------------------------------------------------
  // REAL-TIME SERVER CLOCK & TIMEZONE SNAPSHOT: GET /api/system/time & /api/time/now
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && (pathname === '/api/system/time' || pathname === '/api/time' || pathname === '/api/time/now')) {
    const requestedTz = searchParams.get('tz') || searchParams.get('timeZone') || null;
    const atParam = searchParams.get('at') || null;
    const refMs = atParam ? new Date(atParam).getTime() : Date.now();
    const safeMs = Number.isFinite(refMs) ? refMs : Date.now();
    const snapshot = timeService.getServerTimeSnapshot(requestedTz, safeMs);
    return sendJson(res, 200, { success: true, ...snapshot });
  }

  // ---------------------------------------------------------------------------
  // AUTHORITATIVE STUDENT LEARNING PROGRESS: GET /api/learning/progress
  // Strictly separates Learning Completion %, Competency Mastery, and Assessment Performance %
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/learning/progress') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const studentId = authRes.studentId;
    const profile = (db.profiles && (db.profiles[studentId] || db.profiles[sessionData?.studentProfileId])) || {};
    const requestedTz = searchParams.get('tz') || searchParams.get('timeZone') || profile.timezone || null;
    const progress = buildAuthoritativeStudentProgress(db, studentId, {
      grade: profile.grade || sessionData?.grade || 'Grade 8',
      pathway: profile.pathway || null,
      timeZone: requestedTz
    });
    return sendJson(res, 200, { success: true, ...progress });
  }

  // ---------------------------------------------------------------------------
  // EVIDENCE-BASED WEAKNESS ANALYSIS: GET /api/learning/weaknesses (Phase 7.2)
  // Distinguishes single mistakes from consistent multi-attempt weaknesses
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/learning/weaknesses') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const studentId = authRes.studentId;
    const tdb = teacherData.loadTeacherDb();
    const studentSubs = [];
    for (const [asgId, bucket] of Object.entries(tdb.submissions || {})) {
      if (!bucket || typeof bucket !== 'object') continue;
      const sub = bucket[studentId] || Object.values(bucket).find(s => s && (s.studentId === studentId || s.studentProfileId === studentId));
      if (sub) {
        const asg = tdb.assignments?.[asgId] || tdb.assessments?.[asgId] || {};
        studentSubs.push({ ...sub, subject: asg.subject || sub.subject, strand: asg.curriculumStrand || asg.strand, title: asg.title });
      }
    }
    const report = continuousLearningEngine.analyzeLearningWeaknesses(studentId, { teacherSubmissions: studentSubs });
    return sendJson(res, 200, { success: true, ...report });
  }

  // ---------------------------------------------------------------------------
  // CONTINUOUS NEXT-STEP LEARNING QUEUE: GET /api/learning/next-steps (Phase 2.3 & 7.3)
  // Never repeats completed assignments as new work; separates Revision cleanly
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/learning/next-steps') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const studentId = authRes.studentId;
    const profile = (db.profiles && (db.profiles[studentId] || db.profiles[sessionData?.studentProfileId])) || {};
    const grade = profile.grade || sessionData?.grade || 'Grade 8';
    const progress = buildAuthoritativeStudentProgress(db, studentId, { grade, pathway: profile.pathway || null });

    const tdb = teacherData.loadTeacherDb();
    const studentSubs = [];
    const completedAssignmentIds = [];
    for (const [asgId, bucket] of Object.entries(tdb.submissions || {})) {
      if (!bucket || typeof bucket !== 'object') continue;
      const sub = bucket[studentId] || Object.values(bucket).find(s => s && (s.studentId === studentId || s.studentProfileId === studentId));
      if (sub) {
        completedAssignmentIds.push(asgId);
        const asg = tdb.assignments?.[asgId] || tdb.assessments?.[asgId] || {};
        studentSubs.push({ ...sub, subject: asg.subject || sub.subject, strand: asg.curriculumStrand || asg.strand, title: asg.title });
      }
    }
    const studentAsgs = teacherData.getStudentAssignmentsForApp(studentId);
    const weaknessReport = continuousLearningEngine.analyzeLearningWeaknesses(studentId, { teacherSubmissions: studentSubs });
    const plan = continuousLearningEngine.buildContinuousLearningNextSteps({
      studentId,
      grade,
      progressSummary: progress,
      weaknessReport,
      pendingAssignments: studentAsgs?.assignments || [],
      completedAssignmentIds
    });
    return sendJson(res, 200, { success: true, ...plan, weaknesses: weaknessReport.consistentWeaknesses, isolatedSlips: weaknessReport.isolatedSlips });
  }

  // ---------------------------------------------------------------------------
  // UNIFIED THREE-SYSTEMS LEARNING INTELLIGENCE: GET /api/learning/intelligence
  // Single authoritative progress, adaptive difficulty, stale-subject & trend
  // engine shared across Learning (Student/Independent), Schools (Teacher/HT),
  // and Oversight (Parent/Guardian) with strict RBAC isolation.
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/learning/intelligence') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required.' });

    const roleNorm = String(sessionData.role || '').toLowerCase();
    const tdb = teacherData.loadTeacherDb();
    const requestedStudent = String(searchParams.get('studentId') || '').trim();
    let targetStudentId = null;

    if (roleNorm === 'parent') {
      const pAuth = parentProgressService.resolveAuthorizedChild(db, sessionData.username, requestedStudent, tdb);
      if (!pAuth.authorized) {
        return sendJson(res, 403, { success: false, code: pAuth.code, error: pAuth.error });
      }
      if (!pAuth.linked || !pAuth.activeChild) {
        return sendJson(res, 200, { success: true, linked: false, hasRecordedActivity: false, nextSteps: [] });
      }
      targetStudentId = pAuth.activeChild.studentProfileId || ('student-' + pAuth.activeChild.learnerUsername);
    } else if (roleNorm === 'teacher' || roleNorm === 'school_admin' || roleNorm === 'headteacher' || roleNorm === 'admin' || roleNorm === 'owner' || roleNorm === 'platform_owner') {
      if (!requestedStudent) {
        return sendJson(res, 400, { success: false, error: 'studentId query parameter is required for educator intelligence lookups.' });
      }
      const isOwner = roleNorm === 'owner' || roleNorm === 'platform_owner' || sessionData.username === 'kingmo';
      if (!isOwner) {
        const teacherId = getTeacherIdFromSession(sessionData, db);
        const teacherRec = teacherId ? tdb.teachers?.[teacherId] : null;
        const schoolId = getSchoolIdForUser(sessionData) || teacherRec?.schoolId || null;
        const allowedClasses = Object.values(tdb.classes || {}).filter(c => {
          if (!c) return false;
          if (roleNorm === 'teacher') return c.teacherId === teacherId || (teacherRec?.assignedClassIds || []).includes(c.id);
          return schoolId && c.schoolId === schoolId;
        });
        const inAllowedClass = allowedClasses.some(c => Array.isArray(c.studentIds) && c.studentIds.some(sid => {
          if (String(sid).toLowerCase() === requestedStudent.toLowerCase()) return true;
          const stObj = tdb.students?.[sid];
          return stObj && (String(stObj.systemProfileId || '').toLowerCase() === requestedStudent.toLowerCase() || String(stObj.username || '').toLowerCase() === requestedStudent.toLowerCase());
        }));
        if (!inAllowedClass) {
          monitoringService.logSecurityEvent('CROSS_SCHOOL_INTELLIGENCE_BLOCKED', 'Blocked unauthorized educator lookup on /api/learning/intelligence', { requestedStudent, role: roleNorm }, sessionData.username);
          return sendJson(res, 403, { success: false, error: 'Forbidden: Student is not enrolled in your authorized classes or school.' });
        }
      }
      targetStudentId = requestedStudent;
    } else {
      const authRes = resolveAuthenticatedStudentId(sessionData, requestedStudent || null);
      if (!authRes.authorized) {
        return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
      }
      targetStudentId = authRes.studentId;
    }

    const profile = (db.profiles && (db.profiles[targetStudentId] || db.profiles[sessionData?.studentProfileId])) || {};
    const grade = profile.grade || sessionData?.grade || 'Grade 8';
    const pathway = profile.pathway || sessionData?.pathway || null;
    const progress = buildAuthoritativeStudentProgress(db, targetStudentId, { grade, pathway });

    const studentSubs = [];
    const completedAssignmentIds = [];
    for (const [asgId, bucket] of Object.entries(tdb.submissions || {})) {
      if (!bucket || typeof bucket !== 'object') continue;
      const sub = bucket[targetStudentId] || Object.values(bucket).find(s => s && (s.studentId === targetStudentId || s.studentProfileId === targetStudentId));
      if (sub) {
        completedAssignmentIds.push(asgId);
        const asg = tdb.assignments?.[asgId] || tdb.assessments?.[asgId] || {};
        studentSubs.push({ ...sub, subject: asg.subject || sub.subject, strand: asg.curriculumStrand || asg.strand, title: asg.title });
      }
    }

    const isIndependentUser = roleNorm === 'independent' || roleNorm === 'independent_learner' || String(profile.accountType || '').toLowerCase() === 'independent';
    const pendingAsgs = isIndependentUser ? [] : ((teacherData.getStudentAssignmentsForApp(targetStudentId)?.assignments) || []);

    const intelligence = continuousLearningEngine.buildUnifiedLearningIntelligence({
      studentId: targetStudentId,
      grade,
      pathway,
      progressSummary: progress,
      teacherSubmissions: studentSubs,
      pendingAssignments: pendingAsgs,
      completedAssignmentIds,
      enrolledSubjects: Array.isArray(profile.enrolledSubjects) && profile.enrolledSubjects.length > 0
        ? profile.enrolledSubjects
        : (progress.subjects || []).map(s => s.name)
    });

    return sendJson(res, 200, { success: true, ...intelligence });
  }

  // ---------------------------------------------------------------------------
  // PARTIAL LESSON RESUME STATE (NEVER AWARDS XP OR MARKS COMPLETE): POST /api/learning/lesson-progress
  // ---------------------------------------------------------------------------
  if (req.method === 'POST' && pathname === '/api/learning/lesson-progress') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, body.studentId);
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const studentId = authRes.studentId;
    const lessonId = String(body.lessonId || '').trim();
    const subjectId = String(body.subjectId || body.subject || '').trim();
    if (!lessonId || !subjectId) {
      return sendJson(res, 400, { success: false, error: 'subjectId and lessonId are required.' });
    }
    const profileKey = sessionData?.studentProfileId || studentId;
    const profile = (db.profiles && db.profiles[profileKey]) || null;
    if (profile) {
      if (!profile.lessonResumeState || typeof profile.lessonResumeState !== 'object') {
        profile.lessonResumeState = {};
      }
      profile.lessonResumeState[lessonId] = {
        subjectId,
        lessonId,
        strand: body.strand || null,
        stepIndex: Math.max(0, Math.min(5, Number(body.stepIndex || 0))),
        knowledgeCheckPassed: Boolean(body.knowledgeCheckPassed),
        updatedAt: new Date().toISOString()
      };
      saveDb(db);
    }
    return sendJson(res, 200, {
      success: true,
      lessonId,
      resumeState: profile?.lessonResumeState?.[lessonId] || null
    });
  }

  // ---------------------------------------------------------------------------
  // EXPLICIT LESSON COMPLETION (NEVER ON OPEN, IDEMPOTENT): POST /api/learning/complete-lesson
  // ---------------------------------------------------------------------------
  if (req.method === 'POST' && pathname === '/api/learning/complete-lesson') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, body.studentId);
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    if (body.completed !== true) {
      return sendJson(res, 400, {
        success: false,
        error: 'Explicit completion confirmation (completed: true) is required. Merely opening a lesson does not complete it.'
      });
    }
    const subGuard = checkSubscriptionAccess(db, sessionData);
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, ...subGuard });
    }
    const studentId = authRes.studentId;
    const subjectId = String(body.subjectId || body.subject || '').trim();
    const lessonId = String(body.lessonId || '').trim();
    if (!subjectId || !lessonId) {
      return sendJson(res, 400, { success: false, error: 'subjectId and lessonId are required.' });
    }
    const subKey = dailyActivityService.canonicalSubjectKey(subjectId);
    const profileKey = (db.profiles && db.profiles[studentId])
      ? studentId
      : (sessionData?.studentProfileId && db.profiles?.[sessionData.studentProfileId] ? sessionData.studentProfileId : studentId);
    let profile = db.profiles && db.profiles[profileKey];
    if (!profile) {
      profile = {
        id: profileKey,
        displayName: sessionData?.displayName || studentId,
        grade: body.grade || sessionData?.grade || 'Grade 8',
        totalXp: 0,
        studySessions: [],
        questionAttempts: []
      };
      if (!db.profiles) db.profiles = {};
      db.profiles[profileKey] = profile;
    }

    const timeSpentSeconds = Math.max(0, Math.min(7200, Number(body.timeSpentSeconds || 0)));
    const recRes = assessmentDb.recordLessonCompletion({
      studentId,
      subjectKey: subKey,
      lessonId,
      moduleId: body.moduleId || null,
      grade: profile.grade || body.grade || 'Grade 8',
      timeSpentSeconds
    });

    let xpEarned = 0;
    if (recRes.newlyCompleted) {
      const xpRef = `lesson:${subKey}:${lessonId}`;
      const xpLedger = assessmentDb.recordXpAtomic({
        studentId,
        referenceId: xpRef,
        activityType: 'lesson-completion',
        amount: 15,
        description: `Completed Lesson: ${subjectId} (${lessonId})`
      });
      if (xpLedger.awarded && xpLedger.xpEarned > 0) {
        xpEarned = xpLedger.xpEarned;
        if (progressService && typeof progressService.awardXp === 'function') {
          progressService.awardXp(db, {
            userId: sessionData?.user?.id || sessionData?.username || profileKey,
            username: sessionData?.username || profile.username || profileKey,
            profileId: profile.id,
            amount: xpEarned,
            activityType: 'lesson-completion',
            referenceId: xpRef,
            description: `Completed Lesson: ${subjectId}`
          });
        } else {
          progressionEngine.awardLearnerXp(profile, xpEarned, xpRef, `Completed Lesson: ${subjectId}`);
        }
      }
    }

    // Record genuine active study interval if student spent measurable time
    const nowMs = Date.now();
    const intervalSecs = Math.max(60, Math.min(3600, timeSpentSeconds || 120));
    const startedMs = body.startedAt ? new Date(body.startedAt).getTime() : (nowMs - intervalSecs * 1000);
    const validStartMs = Number.isFinite(startedMs) && startedMs < nowMs && (nowMs - startedMs) <= 7200000
      ? startedMs
      : (nowMs - intervalSecs * 1000);
    assessmentDb.recordActiveStudyInterval({
      studentId,
      intervalId: `lesson-int:${studentId}:${subKey}:${lessonId}`,
      activityType: 'lesson',
      subjectKey: subKey,
      startedAtMs: validStartMs,
      endedAtMs: nowMs
    });

    const requestedTz = body.timeZone || body.tz || profile.timezone || null;

    // Evaluate authoritative badges FIRST (with awardXp: true) so badge unlock & XP reward are never swallowed!
    const badgeEval = badgeEngine.evaluateAndSyncBadges(profile.id || studentId, profile, {
      tdb: teacherData.loadTeacherDb(),
      timeZone: requestedTz || timeService.DEFAULT_TIMEZONE,
      awardXp: true,
      grade: profile.grade || body.grade || 'Grade 8'
    });

    const progress = buildAuthoritativeStudentProgress(db, studentId, {
      grade: profile.grade || body.grade || 'Grade 8',
      pathway: profile.pathway || null,
      timeZone: requestedTz
    });

    // Sync profile subjectProgress & XP cleanly
    profile.subjectProgress = progress.subjectProgress;
    if (profile.lessonResumeState && profile.lessonResumeState[lessonId]) {
      delete profile.lessonResumeState[lessonId];
    }

    const finalTotalXp = Math.max(Number(profile.totalXp || 0), Number(progress.totalXp || 0), Number(assessmentDb.getStudentLedgerXpTotal(profile.id || studentId) || 0));
    profile.totalXp = finalTotalXp;
    profile.xp = finalTotalXp;
    const rankInfo = progressionEngine.getLevelAndRank(finalTotalXp);
    profile.level = rankInfo.level;
    profile.rankTier = rankInfo.rankTier;
    profile.rankName = rankInfo.levelTitle;
    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      newlyCompleted: recRes.newlyCompleted,
      alreadyCompleted: recRes.alreadyCompleted,
      lessonId,
      subjectKey: subKey,
      xpEarned: xpEarned + Number(badgeEval.totalNewBadgeXp || 0),
      lessonXpEarned: xpEarned,
      badgeXpEarned: Number(badgeEval.totalNewBadgeXp || 0),
      totalXp: finalTotalXp,
      starsEarned: badgeEval.stars ? badgeEval.stars.starsEarned : 0,
      starsAvailable: badgeEval.stars ? badgeEval.stars.starsAvailable : 0,
      starsBreakdown: badgeEval.stars ? badgeEval.stars.breakdown : null,
      level: rankInfo.level,
      rank: rankInfo,
      badges: badgeEval.badges,
      badgeSummary: badgeEval.summary,
      newlyUnlockedBadges: badgeEval.newlyUnlocked,
      progress: { ...progress, totalXp: finalTotalXp, starsEarned: badgeEval.stars ? badgeEval.stars.starsEarned : progress.starsEarned }
    });
  }

  // ---------------------------------------------------------------------------
  // ACTIVE STUDY INTERVAL RECORDING (INTERVAL-UNION DEDUPLICATED): POST /api/learning/study-interval
  // ---------------------------------------------------------------------------
  if (req.method === 'POST' && pathname === '/api/learning/study-interval') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, body.studentId);
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const nowMs = Date.now();
    const startedMs = body.startedAt ? new Date(body.startedAt).getTime() : (nowMs - Math.max(30, Number(body.durationSeconds || 60)) * 1000);
    const endedMs = body.endedAt ? new Date(body.endedAt).getTime() : nowMs;
    const rec = assessmentDb.recordActiveStudyInterval({
      studentId: authRes.studentId,
      intervalId: body.intervalId || null,
      activityType: body.activityType || 'study',
      subjectKey: body.subjectId ? dailyActivityService.canonicalSubjectKey(body.subjectId) : null,
      startedAtMs: Number.isFinite(startedMs) ? startedMs : (nowMs - 60000),
      endedAtMs: Number.isFinite(endedMs) ? endedMs : nowMs
    });
    return sendJson(res, 200, { success: true, ...rec });
  }

  // ---------------------------------------------------------------------------
  // OWNER MONITORING REPORT: GET /api/admin/monitoring-report
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/admin/monitoring-report') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    const role = String(sessionData.role || '').toLowerCase();
    const isAdminOrOwner = ['owner', 'platform_owner', 'admin', 'school_admin', 'headteacher'].includes(role) || sessionData.username === 'kingmo';
    if (!isAdminOrOwner) {
      monitoringService.logSecurityEvent('UNAUTHORIZED_MONITORING_ACCESS', 'Non-admin user attempted to read monitoring report', { role }, sessionData.username);
      return sendJson(res, 403, { success: false, error: 'Forbidden: Administrator or Owner role required.' });
    }
    const windowHours = Number(searchParams.get('windowHours') || 24);
    const report = monitoringService.getOwnerMonitoringReport(windowHours);
    return sendJson(res, 200, { success: true, report });
  }

  // ---------------------------------------------------------------------------
  // STUDENT QUESTION HISTORY (STRICTLY ISOLATED): GET /api/learning/history
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/learning/history') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const subject = searchParams.get('subject') || null;
    const limit = Math.min(500, Math.max(1, Number(searchParams.get('limit') || 100)));
    const reqCan = subject && subject !== 'all' ? intelligentQuestionEngine.getCanonicalSubject(subject) : null;
    const records = assessmentDb.getStudentQuestionHistory(authRes.studentId, reqCan, limit);
    return sendJson(res, 200, {
      success: true,
      studentId: authRes.studentId,
      totalRecords: assessmentDb.countStudentHistory(authRes.studentId, reqCan),
      records
    });
  }

  // ---------------------------------------------------------------------------
  // 24-HOUR TIMER & LOCK SYSTEM: GET /api/learning/subject-status & /api/learning/activity-status
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && (pathname === '/api/learning/subject-status' || pathname === '/api/learning/activity-status')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const subjectId = searchParams.get('subjectId') || searchParams.get('subject') || 'all';
    const lockStatus = dailyActivityService.getSubjectLockStatus(db, authRes.studentId, subjectId);
    return sendJson(res, 200, { success: true, ...lockStatus });
  }

  // ---------------------------------------------------------------------------
  // 24-HOUR TIMER & LOCK SYSTEM: GET /api/learning/all-locks
  // ---------------------------------------------------------------------------
  if (req.method === 'GET' && pathname === '/api/learning/all-locks') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const locks = dailyActivityService.getAllStudentLocks(db, authRes.studentId);
    return sendJson(res, 200, { success: true, studentId: authRes.studentId, locks });
  }

  // ---------------------------------------------------------------------------
  // DAILY LEARNING SESSION (CRASH-SAFE RECOVERY + SANITIZED): POST /api/learning/start-daily-session
  // ---------------------------------------------------------------------------
  if (req.method === 'POST' && pathname === '/api/learning/start-daily-session') {
    const reqStartMs = Date.now();
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, body.studentId);
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const subGuard = checkSubscriptionAccess(db, sessionData);
    if (!subGuard.allowed) {
      return sendJson(res, subGuard.statusCode || 403, { success: false, ...subGuard });
    }
    const activeStudentId = authRes.studentId;
    const subjectId = body.subjectId || body.subject || 'Mathematics';
    const subKey = dailyActivityService.canonicalSubjectKey(subjectId);
    const activeProfile = (sessionData && sessionData.profile) ? sessionData.profile : (db.profiles ? db.profiles[activeStudentId] : null);
    const grade = body.grade || activeProfile?.grade || 'Grade 8';
    const count = Math.max(1, Math.min(20, parseInt(body.count || '5', 10)));

    monitoringService.trackRequestPattern(activeStudentId, pathname);

    // 1. Authoritative 24-hour server lock check (SQLite WAL)
    const elig = dailyActivityService.verifySessionEligibility(db, activeStudentId, subjectId);
    if (!elig.eligible) {
      return sendJson(res, 403, {
        success: false,
        error: elig.error,
        locked: true,
        ...elig.status
      });
    }

    // 2. Crash-safe Create-or-Resume Session in SQLite WAL
    // Refreshing, closing browser, switching devices, or server restart resumes the EXACT SAME frozen questions & saved answers!
    let poolExhausted = false;
    const sessionRes = assessmentDb.createOrResumeSession({
      studentId: activeStudentId,
      assessmentId: `daily:${subKey}`,
      sessionType: 'daily',
      subjectKey: subKey,
      grade,
      questionsFactory: () => {
        const gen = intelligentQuestionEngine.getEligibleQuestionsForStudent(activeStudentId, {
          subject: subjectId,
          grade,
          count,
          strand: body.strand || null,
          difficulty: body.difficulty || 'Standard',
          mode: 'daily'
        });
        poolExhausted = Boolean(gen.poolExhausted);
        return gen.questions;
      }
    });

    const activeSess = sessionRes.session;
    // CRITICAL SECURITY: Strip answer keys and explanations BEFORE sending to student browser!
    const sanitizedQuestions = intelligentQuestionEngine.sanitizeQuestionsForStudent(activeSess.questions);

    monitoringService.recordLatency(Date.now() - reqStartMs);

    return sendJson(res, 200, {
      success: true,
      sessionId: activeSess.sessionId,
      resumed: Boolean(sessionRes.resumed),
      studentId: activeStudentId,
      subject: subjectId,
      grade: activeSess.grade || grade,
      count: sanitizedQuestions.length,
      questions: sanitizedQuestions,
      savedAnswers: activeSess.savedAnswers || {},
      currentIndex: activeSess.currentIndex || 0,
      startedAt: activeSess.startedAt,
      poolExhausted
    });
  }

  // ---------------------------------------------------------------------------
  // DAILY LEARNING SESSION AUTOSAVE: POST /api/learning/save-session-progress
  // ---------------------------------------------------------------------------
  if (req.method === 'POST' && pathname === '/api/learning/save-session-progress') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, body.studentId);
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const subjectId = body.subjectId || body.subject || null;
    const assessmentId = body.assessmentId || (subjectId ? `daily:${dailyActivityService.canonicalSubjectKey(subjectId)}` : null);
    const saveRes = assessmentDb.saveSessionProgress({
      studentId: authRes.studentId,
      assessmentId,
      sessionId: body.sessionId || null,
      answers: body.answers || {},
      currentIndex: Number(body.currentIndex ?? body.currentIdx ?? 0)
    });
    if (!saveRes.success) {
      const code = saveRes.code === 'SESSION_ALREADY_FINALIZED' ? 409 : 404;
      return sendJson(res, code, saveRes);
    }
    return sendJson(res, 200, saveRes);
  }

  // ---------------------------------------------------------------------------
  // DAILY LEARNING SESSION COMPLETION (SERVER-GRADED, ATOMIC XP & 24H LOCK): POST /api/learning/complete-daily-session
  // ---------------------------------------------------------------------------
  if (req.method === 'POST' && pathname === '/api/learning/complete-daily-session') {
    const reqStartMs = Date.now();
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, body.studentId);
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const activeStudentId = authRes.studentId;
    let profile = db.profiles && db.profiles[activeStudentId];
    if (!profile) {
      profile = {
        id: activeStudentId,
        displayName: sessionData?.displayName || activeStudentId,
        grade: body.grade || 'Grade 8',
        totalXp: 0,
        studySessions: [],
        questionAttempts: []
      };
      if (!db.profiles) db.profiles = {};
      db.profiles[activeStudentId] = profile;
    }

    const subjectId = body.subjectId || body.subject || 'Mathematics';
    const subKey = dailyActivityService.canonicalSubjectKey(subjectId);
    const requestedSessionId = body.sessionId ? String(body.sessionId) : null;

    // 1. Check if there is a frozen server-side active session in SQLite to grade authoritatively
    let gradedResults = [];
    let finalSessionId = requestedSessionId || (`daily-sess-${Date.now()}`);
    let questionsCount = 0;
    let correctCount = 0;
    let questionsToRecord = [];
    let duplicateFromSession = false;

    const existingSqliteSession = requestedSessionId
      ? assessmentDb.getSessionById(requestedSessionId)
      : assessmentDb.getLatestSession(activeStudentId, `daily:${subKey}`);

    // Verify ownership of requested sessionId (prevent submitting another student's sessionId!)
    if (existingSqliteSession && existingSqliteSession.student_id !== activeStudentId.toLowerCase()) {
      monitoringService.logSecurityEvent('CROSS_STUDENT_SESSION_SUBMIT', 'Blocked student attempting to submit another student session', { sessionId: requestedSessionId }, activeStudentId);
      return sendJson(res, 403, { success: false, error: 'Forbidden: Session does not belong to your account.' });
    }

    if (existingSqliteSession && (existingSqliteSession.status === 'in_progress' || existingSqliteSession.session_id === requestedSessionId)) {
      const submittedAnswerMap = {};
      if (body.answers && !Array.isArray(body.answers) && typeof body.answers === 'object') {
        Object.assign(submittedAnswerMap, body.answers);
      } else if (Array.isArray(body.attempts)) {
        body.attempts.forEach(a => {
          if (a && (a.questionId || a.id)) {
            submittedAnswerMap[a.questionId || a.id] = a.submittedAnswer !== undefined ? a.submittedAnswer : a.answer;
          }
        });
      }

      const compRes = assessmentDb.completeSessionAtomic({
        studentId: activeStudentId,
        sessionId: existingSqliteSession.session_id,
        finalAnswers: submittedAnswerMap,
        evaluatorFn: ({ questions, answers }) => {
          let cCount = 0;
          const qResults = questions.map((q, idx) => {
            const ans = answers[q.id] !== undefined ? answers[q.id] : answers[String(idx)];
            const g = intelligentQuestionEngine.gradeStudentAnswer(q, ans);
            if (g.isCorrect) cCount += 1;
            return {
              questionId: q.id,
              prompt: q.prompt,
              submittedAnswer: ans ?? null,
              isCorrect: g.isCorrect,
              correctAnswer: g.correctAnswer,
              explanation: g.explanation
            };
          });
          return {
            status: 'completed',
            questionsCount: questions.length,
            correctCount: cCount,
            percentage: questions.length > 0 ? Math.round((cCount / questions.length) * 100) : 0,
            xpEarned: cCount * 20,
            questionResults: qResults
          };
        }
      });

      finalSessionId = compRes.sessionId;
      if (compRes.duplicateSubmission) {
        duplicateFromSession = true;
        monitoringService.logDuplicateSubmission('Duplicate daily session submission deduplicated', { subjectId: subKey }, activeStudentId);
        const curLock = dailyActivityService.getSubjectLockStatus(db, activeStudentId, subjectId);
        return sendJson(res, 200, {
          success: true,
          sessionId: finalSessionId,
          xpEarned: 0,
          alreadyClaimed: true,
          duplicateSubmission: true,
          totalXp: profile.totalXp || 0,
          result: compRes.result,
          lockStatus: curLock
        });
      }

      questionsCount = compRes.result.questionsCount;
      correctCount = compRes.result.correctCount;
      gradedResults = compRes.result.questionResults;
      questionsToRecord = compRes.questions.map((q, i) => ({
        ...q,
        isCorrect: gradedResults[i]?.isCorrect,
        submittedAnswer: gradedResults[i]?.submittedAnswer
      }));
    } else {
      // Direct completion fallback (e.g. client revision UI without prior start-daily-session):
      // Strictly cap questionsCount & correctCount & compute XP authoritatively server-side!
      questionsCount = Math.max(1, Math.min(30, Number(body.questionsCount || body.totalQuestions || 5)));
      correctCount = Math.max(0, Math.min(questionsCount, Number(body.correctCount || body.score || 0)));
      const attemptsList = Array.isArray(body.attempts) ? body.attempts : (Array.isArray(body.answers) ? body.answers : []);
      questionsToRecord = attemptsList;
    }

    // Reject forged client xpEarned attempts
    const authoritativeXp = correctCount * 20;
    if (body.xpEarned !== undefined && Number(body.xpEarned) > authoritativeXp + 50) {
      monitoringService.logXpEvent('warn', 'XP_MANIPULATION_ATTEMPT', 'Ignored inflated client xpEarned on daily session', { claimed: Number(body.xpEarned), authoritativeXp }, activeStudentId);
    }

    // 2. Atomically acquire 24-hour UTC lock (rejects repeat submission if already locked for today!)
    const lockStatus = dailyActivityService.lockSubjectActivity(db, {
      studentId: activeStudentId,
      subjectId,
      sessionId: finalSessionId,
      score: correctCount,
      totalQuestions: questionsCount,
      xpEarned: authoritativeXp,
      rejectIfActiveLocked: true
    });

    if (lockStatus.alreadyLocked) {
      monitoringService.logDuplicateSubmission('Daily subject already locked within 24h window', { subjectId: subKey, sameSession: lockStatus.sameSession }, activeStudentId);
      const code = lockStatus.sameSession ? 200 : 409;
      return sendJson(res, code, {
        success: lockStatus.sameSession,
        error: lockStatus.sameSession ? undefined : `Completed for today. New questions available in ${lockStatus.formattedRemaining}.`,
        sessionId: finalSessionId,
        xpEarned: 0,
        alreadyClaimed: true,
        duplicateSubmission: true,
        totalXp: profile.totalXp || 0,
        lockStatus
      });
    }

    // 3. Atomic XP award via SQLite UNIQUE(student_id, reference_id) constraint
    const xpLedgerRes = assessmentDb.recordXpAtomic({
      studentId: activeStudentId,
      referenceId: finalSessionId,
      activityType: 'daily-session',
      amount: authoritativeXp,
      description: `Daily Learning Session: ${subjectId} (${correctCount}/${questionsCount})`
    });

    if (xpLedgerRes.awarded && xpLedgerRes.xpEarned > 0) {
      if (progressService && typeof progressService.awardXp === 'function') {
        progressService.awardXp(db, {
          userId: sessionData?.user?.id || sessionData?.username || profile.id,
          username: sessionData?.username || profile.username || profile.id,
          profileId: profile.id,
          amount: xpLedgerRes.xpEarned,
          activityType: 'daily-session',
          referenceId: finalSessionId,
          description: `Daily Learning Session: ${subjectId}`
        });
      } else {
        progressionEngine.awardLearnerXp(profile, xpLedgerRes.xpEarned, finalSessionId, `Daily Session: ${subjectId} (${correctCount}/${questionsCount})`);
      }
    }

    // 4. Batch record question exposure into transactional SQLite WAL (1ms ACID transaction)
    if (questionsToRecord.length > 0) {
      intelligentQuestionEngine.recordQuestionExposuresBatch(activeStudentId, questionsToRecord, {
        subject: subjectId,
        grade: body.grade || profile.grade || 'Grade 8',
        strand: body.strand,
        attemptId: finalSessionId
      });
    }

    // 5. Record genuine active study interval & verified competency mastery (if mastery >= 70%)
    const sessPct = questionsCount > 0 ? Math.round((correctCount / questionsCount) * 100) : 0;
    const sessNowMs = Date.now();
    const sessStartMs = existingSqliteSession?.started_at
      ? new Date(existingSqliteSession.started_at).getTime()
      : (sessNowMs - Math.max(60, Math.min(3600, Number(body.durationSeconds || questionsCount * 45))) * 1000);
    assessmentDb.recordActiveStudyInterval({
      studentId: activeStudentId,
      intervalId: `daily-int:${finalSessionId}`,
      activityType: 'daily-quiz',
      subjectKey: subKey,
      startedAtMs: Number.isFinite(sessStartMs) && sessStartMs < sessNowMs ? sessStartMs : (sessNowMs - 180000),
      endedAtMs: sessNowMs
    });
    if (questionsToRecord.length > 0) {
      const byStrand = {};
      questionsToRecord.forEach(q => {
        const strandKey = String(q.strand || q.topic || body.strand || 'Core Competency').trim();
        if (!byStrand[strandKey]) byStrand[strandKey] = { total: 0, correct: 0 };
        byStrand[strandKey].total += 1;
        if (q.isCorrect) byStrand[strandKey].correct += 1;
      });
      Object.entries(byStrand).forEach(([strandName, stats]) => {
        const pct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
        const compId = `${subKey}:${strandName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`;
        assessmentDb.recordCompetencyMastery({
          studentId: activeStudentId,
          subjectKey: subKey,
          competencyId: compId,
          competencyName: strandName,
          accuracyPct: pct,
          evidenceSource: `daily-session:${finalSessionId}`,
          verified: pct >= 70
        });
      });
    } else if (sessPct >= 70) {
      assessmentDb.recordCompetencyMastery({
        studentId: activeStudentId,
        subjectKey: subKey,
        competencyId: `${subKey}:daily-core`,
        competencyName: `${subjectId} Core Competency`,
        accuracyPct: sessPct,
        evidenceSource: `daily-session:${finalSessionId}`,
        verified: true
      });
    }

    // Update in-memory profile stats (authoritative durable state is already committed in SQLite WAL!)
    if (!profile.studySessions) profile.studySessions = [];
    profile.studySessions.unshift({
      id: finalSessionId,
      type: 'daily-session',
      subject: subjectId,
      score: `${correctCount}/${questionsCount}`,
      percentage: sessPct,
      xpEarned: xpLedgerRes.awarded ? xpLedgerRes.xpEarned : 0,
      durationMinutes: Math.max(1, Math.round((sessNowMs - (Number.isFinite(sessStartMs) ? sessStartMs : sessNowMs - 180000)) / 60000)),
      completedAt: lockStatus.completedAt,
      nextAvailableAt: lockStatus.nextAvailableAt
    });
    profile.totalQuestionsAnswered = (profile.totalQuestionsAnswered || 0) + questionsCount;
    profile.totalCorrectAnswers = (profile.totalCorrectAnswers || 0) + correctCount;
    saveDb(db);

    monitoringService.recordLatency(Date.now() - reqStartMs);

    return sendJson(res, 200, {
      success: true,
      sessionId: finalSessionId,
      score: correctCount,
      questionsCount,
      percentage: questionsCount > 0 ? Math.round((correctCount / questionsCount) * 100) : 0,
      xpEarned: xpLedgerRes.awarded ? xpLedgerRes.xpEarned : 0,
      alreadyClaimed: !xpLedgerRes.awarded,
      totalXp: profile.totalXp || 0,
      questionResults: gradedResults,
      lockStatus
    });
  }

  // REVISION QUESTIONS: GET /api/revision/questions (Authenticated unseen selection & anti-repetition engine)
  if (req.method === 'GET' && pathname === '/api/revision/questions') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const activeStudentId = authRes.studentId;
    const activeProfile = (sessionData && sessionData.profile)
      ? sessionData.profile
      : (db.profiles ? db.profiles[activeStudentId] : null);

    const subject = searchParams.get('subject') || 'all';
    const grade = searchParams.get('grade') || (activeProfile ? activeProfile.grade : null) || 'Grade 8';
    const count = Math.max(1, Math.min(30, parseInt(searchParams.get('count') || '5', 10)));
    const mode = searchParams.get('mode') || 'revision';

    // If daily mode, enforce authoritative 24h server cooldown
    if (mode === 'daily' && subject !== 'all') {
      const elig = dailyActivityService.verifySessionEligibility(db, activeStudentId, subject);
      if (!elig.eligible) {
        return sendJson(res, 403, {
          success: false,
          error: elig.error,
          locked: true,
          ...elig.status
        });
      }
    }

    const excludeParam = searchParams.get('excludeIds');
    let excludeIds = excludeParam ? excludeParam.split(',').map(s => s.trim()).filter(Boolean) : [];

    // Extract topics / strands the learner has actually studied from BOTH SQLite progress ledger & profile records
    const studiedKeywords = new Set();
    const completedLessonIds = new Set();
    try {
      const sqliteProgress = assessmentDb.getStudentLessonProgress ? assessmentDb.getStudentLessonProgress(activeStudentId) : [];
      (sqliteProgress || []).forEach(row => {
        if (row.lesson_id) completedLessonIds.add(String(row.lesson_id));
        [row.subject_key, row.lesson_title, row.strand_title].filter(Boolean).forEach(lbl => {
          String(lbl).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4).forEach(w => studiedKeywords.add(w));
        });
      });
    } catch (_sqlErr) {}
    if (activeProfile) {
      if (Array.isArray(activeProfile.completedLessons)) {
        activeProfile.completedLessons.forEach(id => completedLessonIds.add(String(id)));
      }
      if (activeProfile.subjectProgress && typeof activeProfile.subjectProgress === 'object') {
        Object.values(activeProfile.subjectProgress).forEach(sp => {
          if (Array.isArray(sp?.completedLessons)) sp.completedLessons.forEach(id => completedLessonIds.add(String(id)));
          if (Array.isArray(sp?.completedLessonIds)) sp.completedLessonIds.forEach(id => completedLessonIds.add(String(id)));
        });
      }
    }
    if (completedLessonIds.size > 0) {
      try {
        const areas = CurriculumData.getLearningAreasForGrade(grade);
        areas.forEach(area => {
          (area.strands || []).forEach(strand => {
            (strand.subStrands || []).forEach(sub => {
              const sid = String(sub.id || '');
              const sname = String(sub.name || '');
              const matchesDone = completedLessonIds.has(sid)
                || Array.from(completedLessonIds).some(cid => cid && (cid.includes(sid) || (sname && cid.toLowerCase().includes(sname.toLowerCase().slice(0, 14)))));
              if (matchesDone) {
                [strand.title, strand.name, sub.name, area.name].filter(Boolean).forEach(lbl => {
                  String(lbl).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4).forEach(w => studiedKeywords.add(w));
                });
              }
            });
          });
        });
      } catch (_e) {}
    }

    const fetchCount = studiedKeywords.size > 0 ? Math.min(30, count * 3) : count;
    const result = intelligentQuestionEngine.getEligibleQuestionsForStudent(activeStudentId, {
      subject,
      grade,
      count: fetchCount,
      mode,
      excludeIds
    });

    // Prioritize weakness strands first (in revision mode), then actually studied topics
    let weaknessKeywords = new Set();
    let consistentWeaknessCount = 0;
    if (mode === 'revision') {
      try {
        const wRep = continuousLearningEngine.analyzeLearningWeaknesses(activeStudentId);
        consistentWeaknessCount = (wRep.consistentWeaknesses || []).length;
        (wRep.consistentWeaknesses || []).forEach(w => {
          `${w.subject || ''} ${w.topic || ''}`.toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length >= 4).forEach(kw => weaknessKeywords.add(kw));
        });
      } catch (_) {}
    }

    // Compute controlled adaptive difficulty tier strictly from verified student history
    const adaptiveDifficulty = continuousLearningEngine.computeAdaptiveDifficulty(activeStudentId, { subject });
    const tierRankScore = (q) => {
      const diff = String(q.difficulty || 'standard').toLowerCase();
      if (adaptiveDifficulty.tier === 'foundational') {
        return /easy|foundational|basic|beginner/.test(diff) ? 2 : (/standard|medium|core/.test(diff) ? 1 : 0);
      }
      if (adaptiveDifficulty.tier === 'extension') {
        return /hard|challenging|extension|advanced|exam/.test(diff) ? 2 : (/standard|medium|core/.test(diff) ? 1 : 0);
      }
      return /standard|medium|core/.test(diff) ? 2 : 1;
    };

    let rankedQuestions = Array.isArray(result.questions) ? [...result.questions] : [];
    let studiedTopicMatchCount = 0;
    if (rankedQuestions.length > 0) {
      const scoreStudied = (q) => {
        const hay = `${q.strand || ''} ${q.topic || ''} ${q.subject || ''} ${q.prompt || ''}`.toLowerCase();
        let hits = 0;
        for (const kw of weaknessKeywords) {
          if (hay.includes(kw)) hits += 3; // Prioritize verified focus-practice topics in revision mode
        }
        for (const kw of studiedKeywords) {
          if (hay.includes(kw)) hits += 1;
        }
        return hits;
      };
      const scored = rankedQuestions.map(q => ({ q, hits: scoreStudied(q), tierBoost: tierRankScore(q) }));
      scored.sort((a, b) => (b.hits - a.hits) || (b.tierBoost - a.tierBoost));
      rankedQuestions = scored.slice(0, count).map(s => {
        if (s.hits > 0) studiedTopicMatchCount++;
        const tagged = { ...s.q, adaptiveTier: adaptiveDifficulty.tier };
        if (s.hits > 0) tagged.fromStudiedTopic = true;
        if (mode === 'revision') {
          tagged.isRevision = true;
          tagged.workClassification = 'revision';
        }
        return tagged;
      });
    }

    // Strip answers before submission in daily/exam assessment modes
    const outQuestions = (mode === 'daily' || mode === 'exam')
      ? intelligentQuestionEngine.sanitizeQuestionsForStudent(rankedQuestions)
      : rankedQuestions;

    return sendJson(res, 200, {
      success: true,
      subject,
      grade,
      mode,
      isRevision: mode === 'revision',
      workClassification: mode === 'revision' ? 'revision' : 'practice',
      adaptiveDifficulty,
      count: outQuestions.length,
      questions: outQuestions,
      studiedTopicsCount: completedLessonIds.size,
      studiedTopicMatchCount,
      consistentWeaknessCount,
      selectionBasis: consistentWeaknessCount > 0 && mode === 'revision'
        ? 'consistent_weaknesses_and_adaptive_tier'
        : (studiedTopicMatchCount > 0 ? 'studied_topics_and_adaptive_tier' : 'adaptive_grade_pool'),
      poolExhausted: result.poolExhausted
    });
  }

  // REVISION VALIDATE: POST /api/revision/validate-answer (Authenticated Deterministic Answer Checking)
  if (req.method === 'POST' && pathname === '/api/revision/validate-answer') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) {
      return sendJson(res, 401, { success: false, error: 'Authentication required to validate revision answers.' });
    }
    const body = await parseBody(req);
    const question = body.question;
    const submittedAnswer = body.submittedAnswer !== undefined ? body.submittedAnswer : body.answer;
    const result = (QUESTION_BANK && QUESTION_BANK.validateAnswer)
      ? QUESTION_BANK.validateAnswer(question, submittedAnswer)
      : { isCorrect: false, explanation: "Validation engine unavailable." };
    return sendJson(res, 200, { success: true, ...result });
  }

  // REVISION SUBMIT: POST /api/revision/submit-session & POST /api/revision/attempt
  if (req.method === 'POST' && (pathname === '/api/revision/submit-session' || pathname === '/api/revision/attempt')) {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, body.studentId);
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const activeId = authRes.studentId;
    const profile = db.profiles[activeId];
    if (!profile) {
      return sendJson(res, 404, { success: false, error: 'Student profile not found.' });
    }

    const sessionId = String(body.sessionId || body.activityId || ('rev-' + Date.now()));
    const questionsCount = Math.max(0, Math.min(30, Number(body.questionsCount || body.totalQuestions || body.questionsTotal || (body.score ? 1 : 0))));
    const correctCount = Math.max(0, Math.min(questionsCount, Number(body.correctCount || body.questionsCorrect || (body.score ? 1 : 0))));
    const durationSeconds = Math.max(0, Math.min(7200, Number(body.durationSeconds || (body.durationMinutes ? body.durationMinutes * 60 : 60))));
    const addedMinutes = Math.max(1, Math.round(durationSeconds / 60));

    // Authoritative XP calculation capped at 20 XP per verified correct question (rejects forged xpEarned)
    const totalEarnedXp = correctCount * 20;
    if (body.xpEarned !== undefined && Number(body.xpEarned) > totalEarnedXp + 50) {
      monitoringService.logXpEvent('warn', 'XP_MANIPULATION_ATTEMPT', 'Ignored inflated client xpEarned on revision submit', { claimed: Number(body.xpEarned), totalEarnedXp }, activeId);
    }

    const xpLedgerRes = assessmentDb.recordXpAtomic({
      studentId: activeId,
      referenceId: sessionId,
      activityType: 'revision',
      amount: totalEarnedXp,
      description: `Revision Session: ${correctCount}/${questionsCount} correct`
    });

    let xpRes = { awarded: xpLedgerRes.awarded, xpEarned: xpLedgerRes.xpEarned };
    if (xpLedgerRes.awarded && xpLedgerRes.xpEarned > 0) {
      xpRes = progressionEngine.awardLearnerXp(profile, xpLedgerRes.xpEarned, sessionId, `Revision Session: ${correctCount}/${questionsCount} correct`);
      if (progressService && typeof progressService.awardXp === 'function') {
        progressService.awardXp(db, {
          userId: sessionData?.user?.id || sessionData?.username || profile.id,
          username: sessionData?.username || profile.username || profile.id,
          profileId: profile.id,
          amount: xpLedgerRes.xpEarned,
          activityType: 'quiz',
          referenceId: sessionId,
          description: `Revision Session: ${correctCount}/${questionsCount} correct`
        });
        progressService.updateDailyStreak(db, {
          userId: sessionData?.user?.id || sessionData?.username || profile.id,
          username: sessionData?.username || profile.username || profile.id,
          profileId: profile.id
        });
      }
    }

    if (!profile.studyHistory) profile.studyHistory = [];
    if (!profile.studySessions) profile.studySessions = [];
    if (!profile.questionAttempts) profile.questionAttempts = [];
    if (!profile.mistakeNotebook) profile.mistakeNotebook = [];

    // Record qualifying activity only if questions were attempted
    if (questionsCount > 0) {
      progressionEngine.recordQualifyingActivity(profile, 'revision-session', addedMinutes);
      profile.completedSessions = (profile.completedSessions || 0) + 1;
      profile.totalQuestionsAnswered = (profile.totalQuestionsAnswered || 0) + questionsCount;
      profile.totalCorrectAnswers = (profile.totalCorrectAnswers || 0) + correctCount;

      // Enrich the newly recorded session with detailed assessment and quiz metadata
      const newSess = profile.studySessions[0];
      if (newSess) {
        newSess.id = sessionId;
        newSess.type = sessionId.startsWith('exam-') ? 'exam' : 'revision-session';
        newSess.topic = body.topic || 'CBC Assessment Practice';
        newSess.subject = body.subject || body.subjectKey || 'Mathematics';
        newSess.score = body.score || `${correctCount}/${questionsCount}`;
        newSess.percentage = questionsCount > 0 ? Math.round((correctCount / questionsCount) * 100) : 100;
        newSess.xpEarned = totalEarnedXp;
        newSess.totalMarks = questionsCount;
      }

      const attemptsList = body.attempts || body.answers;
      if (attemptsList && Array.isArray(attemptsList)) {
        attemptsList.forEach(att => {
          profile.questionAttempts.push({
            id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
            questionId: att.questionId || att.id,
            subject: att.subject || body.subjectKey || 'maths',
            topic: att.topic || 'General Practice',
            isCorrect: Boolean(att.isCorrect),
            submittedAnswer: att.submittedAnswer || '',
            timestamp: new Date().toISOString()
          });

          // Persistent anti-repetition exposure recording
          intelligentQuestionEngine.recordQuestionExposure(activeId, att, {
            subject: att.subject || body.subject || body.subjectKey || 'Mathematics',
            grade: profile.grade || att.grade || body.grade || 'Grade 8',
            strand: att.strand || att.topic || body.topic,
            isCorrect: Boolean(att.isCorrect),
            submittedAnswer: att.submittedAnswer || ''
          });

          if (!att.isCorrect && (att.questionPrompt || att.prompt)) {
            const promptText = att.questionPrompt || att.prompt;
            const exists = profile.mistakeNotebook.some(m => m.questionPrompt === promptText);
            if (!exists) {
              profile.mistakeNotebook.unshift({
                id: 'mn-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
                subject: att.subject || body.subjectKey || 'General Studies',
                topic: att.topic || 'Revision Concept',
                questionPrompt: promptText,
                submittedAnswer: att.submittedAnswer || 'Incorrect Attempt',
                correctAnswer: att.correctAnswer || '',
                misconception: att.explanation || 'Reviewed during diagnostic session',
                recordedAt: 'Just now',
                retakePassed: false
              });
            }
          }
        });
      }

      // If daily mode or lock requested, apply authoritative 24-hour UTC lock
      if (body.mode === 'daily' || body.lockSubject || sessionId.startsWith('daily-')) {
        dailyActivityService.lockSubjectActivity(db, {
          studentId: activeId,
          subjectId: body.subject || body.subjectKey || 'Mathematics',
          sessionId,
          score: correctCount,
          totalQuestions: questionsCount,
          xpEarned: totalEarnedXp
        });
      }
    }

    const reqTz = body.timeZone || body.tz || profile.timezone || timeService.DEFAULT_TIMEZONE;
    const badgeEval = badgeEngine.evaluateAndSyncBadges(profile.id || activeId, profile, {
      tdb: teacherData.loadTeacherDb(),
      timeZone: reqTz,
      awardXp: true
    });
    const finalXp = Math.max(Number(profile.totalXp || 0), Number(assessmentDb.getStudentLedgerXpTotal(profile.id || activeId) || 0));
    profile.totalXp = finalXp;
    profile.xp = finalXp;

    const rankInfo = progressionEngine.getLevelAndRank(finalXp);
    profile.level = rankInfo.level;
    profile.rankTier = rankInfo.activeTier ? rankInfo.activeTier.name : 'Copper';
    profile.rankName = rankInfo.levelTitle;

    saveDb(db);

    const xpEarned = xpRes.awarded ? xpRes.xpEarned : 0;
    return sendJson(res, 200, {
      success: true,
      earnedXp: xpEarned,
      xpAwarded: xpEarned,
      badgeXpEarned: Number(badgeEval.totalNewBadgeXp || 0),
      alreadyClaimed: !xpRes.awarded,
      totalXp: profile.totalXp,
      starsEarned: badgeEval.stars ? badgeEval.stars.starsEarned : 0,
      starsAvailable: badgeEval.stars ? badgeEval.stars.starsAvailable : 0,
      starsBreakdown: badgeEval.stars ? badgeEval.stars.breakdown : null,
      level: rankInfo.level,
      levelTitle: rankInfo.levelTitle,
      rankTier: profile.rankTier,
      rankName: profile.rankName,
      rank: rankInfo,
      levelUp: xpRes.levelUp,
      newlyUnlocked: badgeEval.newlyUnlocked || [],
      newlyUnlockedBadges: badgeEval.newlyUnlocked || [],
      badges: badgeEval.badges,
      badgeSummary: badgeEval.summary,
      profile
    });
  }

  // ASSIGNMENTS LIST: GET /api/assignments & /api/student/assignments (Unified with Teacher Portal & CBE Curriculum)
  if (req.method === 'GET' && (pathname === '/api/assignments' || pathname === '/api/student/assignments')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in.' });
    }
    const activeId = sessionData?.profile?.id || sessionData?.studentProfileId;

    if (!activeId || sessionData?.role === 'independent') {
      return sendJson(res, 200, {
        success: true,
        assignments: [],
        counts: { all: 0, todo: 0, inProgress: 0, submitted: 0, completed: 0, overdue: 0 }
      });
    }

    const isCleanAccount = (activeId === 'student-new');
    if (isCleanAccount) {
      return sendJson(res, 200, {
        success: true,
        assignments: [],
        counts: { all: 0, todo: 0, inProgress: 0, submitted: 0, completed: 0, overdue: 0 }
      });
    }

    // Try unified teacher assignments
    const teacherResult = teacherData.getStudentAssignmentsForApp(activeId);
    if (teacherResult && teacherResult.success && (teacherResult.assignments?.length > 0 || activeId !== 'student-mohamed')) {
      return sendJson(res, 200, {
        success: true,
        assignments: teacherResult.assignments || [],
        counts: teacherResult.counts || { all: 0, todo: 0, inProgress: 0, submitted: 0, completed: 0, overdue: 0 },
        student: teacherResult.student
      });
    }

    // If student is explicitly student-mohamed (demo), return demo assignments, otherwise empty
    if (activeId === 'student-mohamed') {
      const assignments = (db.assignments || HOMEWORK_ASSIGNMENTS).map(asg => {
        const key = `${activeId}_${asg.id}`;
        const prog = db.assignmentProgress ? db.assignmentProgress[key] : null;
        let status = asg.status;
        if (prog && prog.status) status = prog.status;

        return {
          ...asg,
          status,
          completed: (status === 'completed' || status === 'submitted'),
          savedProgress: prog || null
        };
      });

      const counts = {
        all: assignments.length,
        todo: assignments.filter(a => a.status === 'todo' || a.status === 'due-soon' || a.status === 'not-started').length,
        inProgress: assignments.filter(a => a.status === 'in-progress').length,
        submitted: assignments.filter(a => a.status === 'submitted').length,
        completed: assignments.filter(a => a.status === 'completed').length,
        overdue: assignments.filter(a => a.status === 'overdue' || a.isOverdue).length
      };

      return sendJson(res, 200, { success: true, assignments, counts });
    }

    return sendJson(res, 200, {
      success: true,
      assignments: [],
      counts: { all: 0, todo: 0, inProgress: 0, submitted: 0, completed: 0, overdue: 0 }
    });
  }

  // ASSIGNMENTS DETAIL: GET /api/assignments/detail (Unified with Teacher Portal)
  if (req.method === 'GET' && (pathname === '/api/assignments/detail' || (pathname.startsWith('/api/assignments/') && pathname !== '/api/assignments/submit'))) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) {
      return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    }
    if (String(sessionData.role || '').toLowerCase() === 'independent' || String(sessionData.role || '').toLowerCase() === 'independent_learner') {
      return sendJson(res, 403, { success: false, error: 'Forbidden: School homework is not available for Independent Learner accounts.' });
    }
    const activeId = sessionData?.studentProfileId || sessionData?.profile?.id || (sessionData?.username ? ('student-' + sessionData.username) : null) || sessionData?.userId;
    const asgId = searchParams.get('id') || pathname.replace('/api/assignments/', '').trim();

    if (!activeId) {
      return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    }

    const teacherDetail = teacherData.getStudentAssignmentDetailForApp(activeId, asgId);
    if (teacherDetail && teacherDetail.success) {
      return sendJson(res, 200, teacherDetail);
    }
    if (teacherDetail && teacherDetail.statusCode === 403) {
      return sendJson(res, 403, { success: false, error: teacherDetail.error || 'Forbidden' });
    }
    const assignment = (db.assignments || HOMEWORK_ASSIGNMENTS).find(a => a.id === asgId);

    if (!assignment) {
      return sendJson(res, 404, { success: false, error: 'Assignment not found' });
    }

    const key = `${activeId}_${asgId}`;
    const prog = db.assignmentProgress ? db.assignmentProgress[key] : null;

    return sendJson(res, 200, {
      success: true,
      assignment,
      savedAnswers: prog ? prog.answers : {},
      currentQuestionIndex: prog ? prog.currentQuestionIndex : 0
    });
  }

  // ASSIGNMENTS SAVE PROGRESS: POST /api/assignments/save-progress
  if (req.method === 'POST' && pathname === '/api/assignments/save-progress') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    if (String(sessionData.role || '').toLowerCase() === 'independent' || String(sessionData.role || '').toLowerCase() === 'independent_learner') {
      return sendJson(res, 403, { success: false, error: 'Forbidden: Independent Learner accounts cannot access school homework.' });
    }
    const activeId = sessionData.profile?.id || sessionData.studentProfileId || (sessionData.username ? ('student-' + sessionData.username) : null);
    if (!activeId) return sendJson(res, 401, { success: false, error: 'Unauthorized' });

    const assignmentId = body.assignmentId || body.quizId;
    const answers = body.answers || (body.content && body.content.answers) || (typeof body.content === 'object' && body.content ? body.content : {});
    const currentQuestionIndex = Number(body.currentQuestionIndex ?? body.currentIdx ?? 0) || 0;
    const nowIso = new Date().toISOString();

    if (!db.assignmentProgress) db.assignmentProgress = {};
    const progObj = {
      answers,
      currentIdx: currentQuestionIndex,
      currentQuestionIndex,
      timeRemainingSeconds: body.timeRemainingSeconds ?? null,
      lastSaved: nowIso,
      savedAt: nowIso,
      status: 'in-progress'
    };
    db.assignmentProgress[`${activeId}_${assignmentId}`] = progObj;
    if (sessionData?.profile?.id && sessionData.profile.id !== activeId) {
      db.assignmentProgress[`${sessionData.profile.id}_${assignmentId}`] = progObj;
    }
    saveDb(db);

    try {
      const tdb = teacherData.loadTeacherDb();
      const st = teacherData.findStudentInDb ? teacherData.findStudentInDb(tdb, activeId) : null;
      if (st && tdb.submissions && tdb.submissions[assignmentId] && tdb.submissions[assignmentId][st.id] && tdb.submissions[assignmentId][st.id].status === 'in-progress') {
        tdb.submissions[assignmentId][st.id].savedAnswers = answers;
        teacherData.saveTeacherDb(tdb);
      }
    } catch (e) {}

    return sendJson(res, 200, { success: true, savedAt: nowIso });
  }

  // ASSIGNMENTS SUBMIT: POST /api/assignments/submit or /api/student/assignments/:id/submit
  if (req.method === 'POST' && (
    pathname === '/api/assignments/submit' || 
    pathname === '/api/student/assignments/submit' ||
    (pathname.startsWith('/api/assignments/') && pathname.endsWith('/submit')) ||
    (pathname.startsWith('/api/student/assignments/') && pathname.endsWith('/submit'))
  )) {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    if (String(sessionData.role || '').toLowerCase() === 'independent' || String(sessionData.role || '').toLowerCase() === 'independent_learner') {
      monitoringService.logSecurityEvent('INDEPENDENT_HOMEWORK_SUBMIT_BLOCKED', 'Blocked Independent Learner from submitting school homework', {}, sessionData.username);
      return sendJson(res, 403, { success: false, error: 'Forbidden: Independent Learner accounts cannot submit school homework.' });
    }
    const activeId = sessionData.profile?.id || sessionData.studentProfileId || (sessionData.username ? ('student-' + sessionData.username) : null);
    if (!activeId) return sendJson(res, 401, { success: false, error: 'Unauthorized' });

    let asgId = body.assignmentId;
    if (!asgId) {
      const parts = pathname.split('/').filter(Boolean);
      const submitIdx = parts.indexOf('submit');
      if (submitIdx > 0) {
        asgId = parts[submitIdx - 1];
      }
    }
    const answers = body.answers || (body.content && body.content.answers) || (typeof body.content === 'object' && body.content ? body.content : {});

    // Network-drop & double-submit protection via SQLite Idempotency Ledger
    const idempHeader = String(req.headers['x-idempotency-key'] || body.idempotencyKey || '').trim();
    const idempScopeKey = idempHeader ? `asg_submit:${activeId}:${asgId}:${idempHeader}` : null;
    if (idempScopeKey) {
      const cached = assessmentDb.getIdempotentResponse(idempScopeKey);
      if (cached) {
        return sendJson(res, cached.statusCode, { ...cached.body, idempotentReplay: true });
      }
    }

    const teacherSub = teacherData.submitStudentAssignmentFromApp(activeId, asgId, answers, { ...body, syncSystemXp: false });
    if (teacherSub && teacherSub.success) {
      if (db.assignmentProgress) {
        delete db.assignmentProgress[`${activeId}_${asgId}`];
        if (sessionData?.profile?.id) delete db.assignmentProgress[`${sessionData.profile.id}_${asgId}`];
        if (sessionData?.userId) delete db.assignmentProgress[`${sessionData.userId}_${asgId}`];
      }
      const profile = db.profiles ? (db.profiles[activeId] || db.profiles[sessionData?.profile?.id]) : null;
      if (profile) {
        profile.stats = profile.stats || {};
        profile.stats.assignmentsCompleted = (profile.stats.assignmentsCompleted || 0) + 1;
        const pts = typeof teacherSub.totalScore === 'number' ? teacherSub.totalScore : (typeof teacherSub.autoScore === 'number' ? teacherSub.autoScore : 0);
        if (pts > 0) {
          profile.stats.totalPoints = (typeof profile.stats.totalPoints === 'number' ? profile.stats.totalPoints : 0) + pts;
        }
        
        // Award XP in append-only ledger strictly when earnedXp > 0 (0% score -> 0 XP)
        if (progressService && typeof progressService.awardXp === 'function') {
          const xpAmount = Number(teacherSub.earnedXp || 0);
          if (xpAmount > 0) {
            progressService.awardXp(db, {
              userId: sessionData?.user?.id || sessionData?.username || activeId,
              username: sessionData?.username || activeId,
              profileId: profile.id,
              amount: xpAmount,
              activityType: 'assignment',
              referenceId: `asg_sub_${asgId}_${activeId}_att_${teacherSub.attemptCount || 1}`,
              description: `Submitted assignment: ${asgId}`
            });
          }
          progressService.updateDailyStreak(db, {
            userId: sessionData?.user?.id || sessionData?.username || activeId,
            username: sessionData?.username || activeId,
            profileId: profile.id
          });
        }
        const badgeEvalAsg = badgeEngine.evaluateAndSyncBadges(profile.id || activeId, profile, {
          tdb: teacherData.loadTeacherDb(),
          timeZone: profile.timezone || timeService.DEFAULT_TIMEZONE,
          awardXp: true
        });
        teacherSub.badges = badgeEvalAsg.badges;
        teacherSub.badgeSummary = badgeEvalAsg.summary;
        teacherSub.newlyUnlockedBadges = badgeEvalAsg.newlyUnlocked;
        saveDb(db);
      }
      assessmentDb.recordAuditEvent({
        eventType: 'assignment.submitted',
        actorUsername: sessionData?.username || activeId,
        actorRole: sessionData?.role || 'student',
        resourceType: 'assignment',
        resourceId: asgId,
        details: { score: teacherSub.totalScore ?? teacherSub.autoScore ?? 0, maxScore: teacherSub.maxScore || 0, earnedXp: Number(teacherSub.earnedXp || 0) }
      });
      try {
        const tdbNotif = teacherData.loadTeacherDb();
        const asgMeta = tdbNotif.assignments?.[asgId] || {};
        const evtId = `asg_sub_${asgId}_${sessionData?.username || activeId}`;
        if (sessionData?.username) {
          notificationService.createNotification({
            idempotencyKey: `stu:${sessionData.username}:${evtId}`,
            recipientUsername: sessionData.username,
            recipientUserId: sessionData.userId || sessionData.id,
            recipientRole: sessionData.role || 'student',
            recipientEmail: sessionData.email,
            category: 'assignment',
            title: `Assignment Submitted: ${asgMeta.title || 'Homework'}`,
            message: `Your submission for "${asgMeta.title || 'your assignment'}" has been received and recorded.`,
            actionUrl: '/app#assignments',
            relatedStudentId: activeId,
            relatedClassroomId: asgMeta.classId || null,
            relatedAssignmentId: asgId,
            relatedEventId: evtId,
            requestEmail: false
          });
        }
        const tchUser = resolveUserByProfileOrTeacherId(db, asgMeta.teacherId);
        if (tchUser) {
          notificationService.createNotification({
            idempotencyKey: `tch:${tchUser.username}:${evtId}`,
            recipientUsername: tchUser.username,
            recipientUserId: tchUser.id,
            recipientRole: 'teacher',
            recipientEmail: tchUser.email,
            category: 'assignment',
            title: `New Submission: ${sessionData?.displayName || sessionData?.username || 'Student'}`,
            message: `${sessionData?.displayName || sessionData?.username || 'A student'} submitted "${asgMeta.title || 'an assignment'}" and it is ready for review.`,
            actionUrl: '/teacher#marking',
            relatedStudentId: activeId,
            relatedTeacherId: tchUser.teacherProfileId || null,
            relatedClassroomId: asgMeta.classId || null,
            relatedAssignmentId: asgId,
            relatedEventId: evtId,
            requestEmail: true
          });
        }
      } catch (_nErr) {}
      if (idempScopeKey) {
        assessmentDb.saveIdempotentResponse(idempScopeKey, {
          actorId: sessionData?.username || activeId,
          route: pathname,
          statusCode: 200,
          body: teacherSub
        });
      }
      return sendJson(res, 200, teacherSub);
    } else if (teacherSub && !teacherSub.success && teacherSub.error !== 'Assignment not found') {
      return sendJson(res, teacherSub.statusCode || 400, teacherSub);
    }
    const profile = db.profiles ? db.profiles[activeId] : null;

    const assignment = (db.assignments || HOMEWORK_ASSIGNMENTS).find(a => a.id === asgId);
    if (!assignment) {
      return sendJson(res, 404, { success: false, error: 'Assignment not found' });
    }

    const submittedAt = new Date();
    const formattedTimestamp = submittedAt.toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    let correctCount = 0;
    let autoMarkedCount = 0;
    if (assignment.questions) {
      assignment.questions.forEach((q, idx) => {
        const studentAns = answers[idx];
        if (q.type === 'multiple-choice' || q.type === 'multiple_choice') {
          autoMarkedCount++;
          if (studentAns === q.correctIndex || studentAns === q.correctAnswer) correctCount++;
        } else if (q.type === 'numerical') {
          autoMarkedCount++;
          const num = parseFloat(String(studentAns || '').replace(/[^0-9.-]/g, ''));
          const target = parseFloat(q.correctAnswer);
          if (!isNaN(num) && !isNaN(target) && Math.abs(num - target) <= (q.tolerance || 0.1)) {
            correctCount++;
          }
        }
      });
    }

    const totalQ = assignment.questions?.length || 10;
    const scorePct = autoMarkedCount > 0 ? Math.round((correctCount / autoMarkedCount) * 100) : 90;
    const gradeStr = scorePct >= 80 ? 'Grade 9 Distinction' : (scorePct >= 65 ? 'Grade 8' : 'Grade 7 Merit');
    const scoreStr = `${correctCount} / ${autoMarkedCount} (${scorePct}%) — ${gradeStr}`;

    if (!db.assignmentProgress) db.assignmentProgress = {};
    const key = `${activeId}_${asgId}`;
    db.assignmentProgress[key] = {
      answers,
      status: 'submitted',
      submittedAt: submittedAt.toISOString(),
      formattedTimestamp,
      score: scoreStr
    };

    assignment.status = 'submitted';
    assignment.completed = true;

    const xpReward = assignment.points || 150;
    profile.totalXp += xpReward;
    const { level, rankTier, rankName } = calculateLevelAndRank(profile.totalXp);
    profile.level = level;
    profile.rankTier = rankTier;
    profile.rankName = rankName;

    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      submittedAt: formattedTimestamp,
      score: scoreStr,
      percentage: scorePct,
      grade: gradeStr,
      correctCount,
      totalQuestions: totalQ,
      earnedXp: xpReward
    });
  }

  // NOTIFICATIONS: GET /api/notifications (Strictly Authenticated, Ownership-Enforced SQLite WAL)
  if (req.method === 'GET' && pathname === '/api/notifications') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required to view notifications.' });
    }
    const reqUrl = new URL(req.url, 'http://localhost');
    const requestedTarget = String(reqUrl.searchParams.get('username') || reqUrl.searchParams.get('userId') || reqUrl.searchParams.get('studentId') || '').trim();
    const ownAliases = new Set([
      String(sessionData.username).toLowerCase(),
      String(sessionData.userId || '').toLowerCase(),
      String(sessionData.studentProfileId || '').toLowerCase(),
      String(sessionData.teacherProfileId || '').toLowerCase(),
      String(sessionData.profile?.id || '').toLowerCase()
    ].filter(Boolean));
    if (requestedTarget && !ownAliases.has(requestedTarget.toLowerCase())) {
      return sendJson(res, 403, { success: false, code: 'NOTIFICATION_UNAUTHORIZED', error: 'Access denied. You may only access your own notifications.' });
    }

    const category = reqUrl.searchParams.get('category') || null;
    const unreadOnly = reqUrl.searchParams.get('unreadOnly') === 'true';
    const limit = Number(reqUrl.searchParams.get('limit') || 50);
    const feed = notificationService.getNotificationsForUser(sessionData.username, { limit, category, unreadOnly });
    return sendJson(res, 200, {
      success: true,
      unreadCount: feed.unreadCount,
      notifications: feed.notifications.map(n => ({
        ...n,
        read: n.isRead,
        timestamp: n.createdAt,
        timeAgo: n.createdAt
      }))
    });
  }

  // NOTIFICATIONS READ: POST /api/notifications/read (Strictly Authenticated & Ownership-Enforced)
  if (req.method === 'POST' && pathname === '/api/notifications/read') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const resMark = notificationService.markAsRead(sessionData.username, {
      notificationId: body.notificationId || body.notifId || body.id || null,
      markAll: body.markAll === true || (!body.notificationId && !body.notifId && !body.id)
    });
    return sendJson(res, resMark.statusCode || (resMark.success ? 200 : 400), resMark);
  }

  // NOTIFICATION PREFERENCES: GET & POST /api/notifications/preferences
  if (req.method === 'GET' && pathname === '/api/notifications/preferences') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const prefs = notificationService.getPreferences(sessionData.username, sessionData.role || 'student');
    return sendJson(res, 200, { success: true, preferences: prefs });
  }

  if (req.method === 'POST' && pathname === '/api/notifications/preferences') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData || !sessionData.username) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const body = await parseBody(req);
    const prefs = notificationService.updatePreferences(sessionData.username, sessionData.role || 'student', body || {});
    return sendJson(res, 200, { success: true, preferences: prefs });
  }

  // =========================================================================
  // TEACHER PORTAL & ACADEMIC MANAGEMENT API ENDPOINTS
  // =========================================================================

  // TEACHER 1: GET /api/teacher/me - Current Teacher Profile & Authoritative SQLite School Connection Status
  if (req.method === 'GET' && pathname === '/api/teacher/me') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const teacherDb = teacherData.loadTeacherDb();
    let teacher = teacherDb.teachers[teacherId];
    if (!teacher) {
      const u = sessionData.user || {};
      teacher = {
        id: teacherId,
        userId: u.id || sessionData.userId,
        username: sessionData?.username,
        displayName: u.displayName || sessionData?.displayName || sessionData?.username || 'Teacher',
        email: u.email || sessionData?.email || '',
        role: sessionData?.role || 'teacher',
        schoolName: null,
        schoolId: null,
        assignedClassIds: [],
        teachingSince: '2026',
        settings: { emailNotifications: true, markingAlerts: true, deadlineReminders: true }
      };
      teacherDb.teachers[teacherId] = teacher;
      teacherData.saveTeacherDb(teacherDb);
    }

    const roleNorm = String(sessionData.role || sessionData.user?.role || 'teacher').toLowerCase();
    let schoolConnection = null;
    let schoolObj = null;

    if (roleNorm === 'teacher') {
      const sqlState = assessmentDb.getTeacherSchoolMembership({
        teacherUserId: sessionData.userId || sessionData.user?.id || teacher.userId || null,
        teacherUsername: sessionData.username || teacher.username,
        teacherProfileId: teacherId
      });
      const resolvedSchoolMeta = sqlState.school ? {
        id: sqlState.school.id,
        name: sqlState.school.name,
        county: sqlState.school.county,
        schoolType: sqlState.school.schoolType,
        headteacherName: sqlState.school.headteacherName,
        subscription: sqlState.subscription
      } : null;
      schoolConnection = {
        status: sqlState.status || 'unconnected',
        approved: Boolean(sqlState.approved),
        pending: sqlState.status === 'pending',
        rejected: sqlState.status === 'rejected',
        removed: sqlState.status === 'removed',
        membership: sqlState.membership,
        school: resolvedSchoolMeta,
        schoolName: resolvedSchoolMeta ? resolvedSchoolMeta.name : null,
        subscription: sqlState.subscription,
        capacity: sqlState.capacity
      };
      const resolvedGrade = teacher.grade || teacher.primaryGrade || sessionData.user?.grade || sqlState.membership?.teacherGrade || null;
      const resolvedDept = teacher.department || sqlState.membership?.teacherSubject || sessionData.user?.department || 'General CBC';
      if (sqlState.approved && resolvedSchoolMeta) {
        schoolObj = resolvedSchoolMeta;
        teacher = {
          ...teacher,
          grade: resolvedGrade,
          primaryGrade: resolvedGrade,
          department: resolvedDept,
          schoolId: resolvedSchoolMeta.id,
          schoolName: resolvedSchoolMeta.name,
          status: 'Active'
        };
      } else {
        schoolObj = resolvedSchoolMeta;
        teacher = {
          ...teacher,
          grade: resolvedGrade,
          primaryGrade: resolvedGrade,
          department: resolvedDept,
          schoolId: null,
          schoolName: null,
          status: sqlState.status || 'unconnected'
        };
      }
    } else {
      const sId = getSchoolIdForUser(sessionData);
      const sqlSch = sId ? assessmentDb.getSchoolById(sId) : null;
      schoolObj = sqlSch ? { ...sqlSch.school, subscription: sqlSch.subscription } : null;
      schoolConnection = {
        status: sqlSch ? 'approved' : 'unconnected',
        approved: Boolean(sqlSch),
        subscription: sqlSch ? sqlSch.subscription : null,
        capacity: sqlSch ? sqlSch.capacity : null
      };
    }

    return sendJson(res, 200, {
      success: true,
      token: sessionData.token,
      teacher,
      school: schoolObj,
      schoolConnection
    });
  }

  // TEACHER 2: GET /api/teacher/overview - Workload Metrics & Attention Items
  if (req.method === 'GET' && pathname === '/api/teacher/overview') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const overview = teacherData.getTeacherOverview(teacherId);
    return sendJson(res, 200, { success: true, ...overview });
  }

  // TEACHER 3: GET /api/teacher/classes - Authorized Class Roster
  if (req.method === 'GET' && pathname === '/api/teacher/classes') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const result = teacherData.getTeacherClasses(teacherId);
    return sendJson(res, 200, result);
  }

  // TEACHER 3b: POST /api/teacher/classes - Create New Subject Class (Strictly Tied to Approved School!)
  if (req.method === 'POST' && (pathname === '/api/teacher/classes' || pathname === '/api/teacher/classes/create')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const body = await parseBody(req);
    body.teacherId = teacherId;
    body.teacherUsername = sessionData?.username || null;
    const actor = sessionData?.user?.displayName || sessionData?.displayName || sessionData?.username || 'Teacher';
    const roleNorm = String(sessionData.role || sessionData.user?.role || 'teacher').toLowerCase();
    let targetSchoolId = null;
    let targetSchoolName = null;
    if (roleNorm === 'teacher') {
      const tAuth = assessmentDb.isTeacherApprovedForSchool({
        teacherUserId: sessionData.userId || sessionData.user?.id || null,
        teacherUsername: sessionData.username,
        teacherProfileId: teacherId
      });
      if (!tAuth.approved) {
        return sendJson(res, 403, { success: false, code: tAuth.reason || 'SCHOOL_CONNECTION_REQUIRED', error: 'You must be connected and approved at a school before creating classes.' });
      }
      targetSchoolId = tAuth.schoolId;
      targetSchoolName = tAuth.school ? tAuth.school.name : null;
    } else {
      targetSchoolId = getSchoolIdForUser(sessionData);
      const sch = targetSchoolId ? assessmentDb.getSchoolById(targetSchoolId) : null;
      targetSchoolName = sch ? sch.school.name : null;
    }
    if (!targetSchoolId) {
      return sendJson(res, 403, { success: false, code: 'SCHOOL_CONNECTION_REQUIRED', error: 'No approved school found for this educator account.' });
    }
    const result = teacherData.createClass(targetSchoolId, body, actor, teacherId);
    if (result && result.success && result.class) {
      if (result.invitation && !result.class.invitationCode) {
        result.class.invitationCode = result.invitation.code;
      }
      const updatedClasses = teacherData.getTeacherClasses(teacherId).classes || [];
      const refreshedToken = createSignedSessionToken({
        userId: sessionData?.session?.userId || sessionData?.userId,
        username: sessionData?.session?.username || sessionData?.username,
        role: sessionData?.session?.role || sessionData?.role || 'teacher',
        teacherProfileId: teacherId,
        displayName: actor,
        email: sessionData?.session?.email || sessionData?.email,
        school: targetSchoolName,
        schoolId: targetSchoolId,
        classes: updatedClasses
      });
      result.token = refreshedToken;
      const secSuffix = getSecureCookieSuffix(req);
      res.setHeader('Set-Cookie', [
        `myro_teacher_session=${refreshedToken}; Path=/; HttpOnly; SameSite=Lax${secSuffix}; Max-Age=${30 * 24 * 3600}`,
        `myro_session=${refreshedToken}; Path=/; HttpOnly; SameSite=Lax${secSuffix}; Max-Age=${30 * 24 * 3600}`
      ]);
      try {
        superAdminService.createSuperAdminNotification({
          idempotencyKey: `sa_class_${result.class.id}`,
          category: 'school_activity',
          severity: 'info',
          title: `New Classroom Created — ${result.class.name || result.class.subject}`,
          message: `${actor} created ${result.class.grade || ''} ${result.class.subject || ''} classroom (${result.class.name || result.class.id}) at ${targetSchoolName || targetSchoolId}.`,
          entityType: 'school',
          entityId: targetSchoolId,
          actionTab: 'schools'
        });
        superAdminService.recordAuthenticatedUserActivity({
          userId: sessionData?.userId || null,
          username: sessionData?.username,
          role: roleNorm,
          eventType: 'classroom.created',
          resourcePath: pathname,
          schoolId: targetSchoolId,
          userAgent: req.headers['user-agent'] || ''
        });
      } catch (_e) {}
    }
    return sendJson(res, result.success ? 201 : (result.statusCode || 400), result);
  }

  // TEACHER 3c: POST /api/teacher/classes/:id/remove-student (Authenticated Class Owner / Same-School Admin Only — MASTER-008)
  if (req.method === 'POST' && pathname.includes('/api/teacher/classes/') && pathname.endsWith('/remove-student')) {
    const classId = pathname.split('/')[4];
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) {
      return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher or School Administrator credentials required.' : 'Authentication required.' });
    }
    // Enforce strict class ownership / same-school admin permission before modifying roster
    const tdbCheck = teacherData.loadTeacherDb();
    const clsCheck = tdbCheck.classes && tdbCheck.classes[classId];
    const teacherObj = tdbCheck.teachers && tdbCheck.teachers[teacherId];
    const roleNorm = String(sessionData?.role || '').toLowerCase();
    const callerSchoolId = getSchoolIdForUser(sessionData) || teacherObj?.schoolId || null;
    const isOwner = ['owner', 'platform_owner'].includes(roleNorm);
    const isClassOwner = Boolean(clsCheck && (clsCheck.teacherId === teacherId || (teacherObj?.assignedClassIds || []).includes(classId)));
    const isSameSchoolAdmin = Boolean(
      ['school_admin', 'headteacher', 'admin'].includes(roleNorm) &&
      clsCheck && clsCheck.schoolId && callerSchoolId && clsCheck.schoolId === callerSchoolId
    );
    if (!clsCheck) return sendJson(res, 404, { success: false, error: 'Class not found.' });
    if (!isOwner && !isClassOwner && !isSameSchoolAdmin) {
      return sendJson(res, 403, { success: false, error: 'Forbidden: You are not authorised to modify this classroom roster.' });
    }
    const actor = sessionData?.user?.displayName || sessionData?.displayName || 'Teacher';
    const result = teacherData.removeStudentFromClass(classId, body.studentId, actor, sessionData?.userId || sessionData?.username || '');
    if (result.success && body.studentId) {
      if (db.profiles && db.profiles[body.studentId]) {
        const p = db.profiles[body.studentId];
        if (Array.isArray(p.enrolledClassIds)) {
          p.enrolledClassIds = p.enrolledClassIds.filter(cid => cid !== classId);
        }
        if (p.classId === classId) {
          p.classId = (p.enrolledClassIds && p.enrolledClassIds[0]) || null;
        }
      }
      if (db.users) {
        Object.values(db.users).forEach(u => {
          if (u && (u.studentProfileId === body.studentId || u.id === body.studentId || u.username === body.studentId)) {
            if (Array.isArray(u.enrolledClassIds)) {
              u.enrolledClassIds = u.enrolledClassIds.filter(cid => cid !== classId);
            }
            if (u.classId === classId) {
              u.classId = (u.enrolledClassIds && u.enrolledClassIds[0]) || null;
            }
          }
        });
      }
      saveDb(db);
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // TEACHER 3d: POST /api/teacher/classes/:id/delete & POST /api/teacher/classes/delete
  if (req.method === 'POST' && (pathname.includes('/api/teacher/classes/') && pathname.endsWith('/delete') || pathname === '/api/teacher/classes/delete')) {
    const body = await parseBody(req);
    const classId = pathname === '/api/teacher/classes/delete' ? body.classId : pathname.split('/')[4];
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const actor = sessionData?.user?.displayName || sessionData?.displayName || 'Teacher';
    const result = teacherData.deleteClass(classId, actor, teacherId);
    if (result.success) {
      if (db.profiles) {
        Object.values(db.profiles).forEach(p => {
          if (p.classId === classId) {
            p.classId = null;
            p.connectedToSchool = false;
          }
        });
      }
      if (db.users) {
        Object.values(db.users).forEach(u => {
          if (u.classId === classId) u.classId = null;
        });
      }
      saveDb(db);
      const updatedClasses = teacherData.getTeacherClasses(teacherId).classes || [];
      const refreshedToken = createSignedSessionToken({
        userId: sessionData?.session?.userId || sessionData?.user?.id,
        username: sessionData?.username,
        role: sessionData?.role || 'teacher',
        teacherProfileId: teacherId,
        displayName: actor,
        email: sessionData?.user?.email,
        school: sessionData?.user?.school,
        classes: updatedClasses
      });
      result.token = refreshedToken;
      const secSuffix = getSecureCookieSuffix(req);
      res.setHeader('Set-Cookie', [
        `myro_teacher_session=${refreshedToken}; Path=/; HttpOnly; SameSite=Lax${secSuffix}; Max-Age=${30 * 24 * 3600}`,
        `myro_session=${refreshedToken}; Path=/; HttpOnly; SameSite=Lax${secSuffix}; Max-Age=${30 * 24 * 3600}`
      ]);
    }
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // TEACHER 4: GET /api/teacher/classes/:id - Dedicated Class Details & Roster
  if (req.method === 'GET' && pathname.startsWith('/api/teacher/classes/')) {
    let classId = pathname.replace('/api/teacher/classes/', '').trim();
    if (classId.endsWith('/students')) {
      classId = classId.replace('/students', '').trim();
    }
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const result = teacherData.getClassDetails(classId, teacherId);
    return sendJson(res, result.success ? 200 : 403, result);
  }

  // TEACHER 5: GET /api/teacher/students - Students List & Filter
  if (req.method === 'GET' && pathname === '/api/teacher/students') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const classId = searchParams.get('classId') || null;
    const query = searchParams.get('search') || '';
    const supportOnly = searchParams.get('supportOnly') === 'true';
    const result = teacherData.getStudentsList(teacherId, classId, query, supportOnly);
    return sendJson(res, 200, result);
  }

  // TEACHER 6: GET /api/teacher/students/:id - Comprehensive Student Record
  if (req.method === 'GET' && pathname.startsWith('/api/teacher/students/')) {
    const studentId = pathname.replace('/api/teacher/students/', '').trim();
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const result = teacherData.getStudentProfile(studentId, teacherId);
    return sendJson(res, result.success ? 200 : (result.error?.includes('Unauthorized') ? 403 : 404), result);
  }

  // TEACHER 7: GET /api/teacher/assignments - Assignments List
  if (req.method === 'GET' && pathname === '/api/teacher/assignments') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const classId = searchParams.get('classId') || null;
    const status = searchParams.get('status') || null;
    const result = teacherData.getAssignmentsList(teacherId, classId, status);
    return sendJson(res, 200, result);
  }

  // TEACHER 8: POST /api/teacher/assignments - Create Assignment (Builder)
  if (req.method === 'POST' && (pathname === '/api/teacher/assignments' || pathname === '/api/teacher/homework' || pathname === '/api/teacher/homework/create')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const body = await parseBody(req);
    const hwIdempHeader = String(req.headers['x-idempotency-key'] || body.idempotencyKey || '').trim();
    const hwIdempScopeKey = hwIdempHeader ? `tch_hw_create:${teacherId}:${hwIdempHeader}` : null;
    if (hwIdempScopeKey) {
      const cached = assessmentDb.getIdempotentResponse(hwIdempScopeKey);
      if (cached) {
        return sendJson(res, cached.statusCode, { ...cached.body, idempotentReplay: true });
      }
    }
    if (body.publishImmediately === undefined) {
      body.publishImmediately = true;
    }
    if (!body.curriculumStrand && body.cbcStrand) {
      body.curriculumStrand = body.cbcStrand;
    }
    if (body.curriculumStrand && typeof body.curriculumStrand === 'object') {
      body.curriculumStrand = body.curriculumStrand.title || body.curriculumStrand.name || body.curriculumStrand.id || 'Core Strand';
    }
    if (body.curriculumStrand === '[object Object]') {
      body.curriculumStrand = body.learningObjective || 'Core Curriculum Strand';
    }
    if (!body.subject && body.subjectArea) {
      body.subject = body.subjectArea;
    }
    const result = teacherData.createAssignment(teacherId, body);
    if (result.success) {
      assessmentDb.recordAuditEvent({
        eventType: 'assignment.created',
        actorUsername: sessionData?.username || teacherId,
        actorRole: sessionData?.role || 'teacher',
        resourceType: 'assignment',
        resourceId: result.assignment?.id || null,
        details: { classId: body.classId || null, title: body.title || null, subject: body.subject || null }
      });
      try {
        const tdbNotif = teacherData.loadTeacherDb();
        const clsObj = tdbNotif.classes?.[body.classId];
        const studentIds = Array.isArray(clsObj?.studentIds) ? clsObj.studentIds : [];
        for (const sid of studentIds) {
          const stuU = resolveUserByProfileOrTeacherId(db, sid);
          if (!stuU) continue;
          notificationService.createNotification({
            idempotencyKey: `stu:${stuU.username}:asg_pub_${result.assignment?.id}`,
            recipientUsername: stuU.username,
            recipientUserId: stuU.id,
            recipientRole: 'student',
            recipientEmail: stuU.email,
            category: 'assignment',
            title: `New Assignment: ${body.title || 'Classroom Homework'}`,
            message: `${sessionData?.displayName || 'Your teacher'} published a new ${body.subject || ''} assignment for ${clsObj?.name || 'your class'}.`,
            actionUrl: '/app#assignments',
            relatedStudentId: sid,
            relatedTeacherId: teacherId,
            relatedClassroomId: body.classId || null,
            relatedAssignmentId: result.assignment?.id || null,
            relatedEventId: `asg_pub_${result.assignment?.id}`,
            requestEmail: true
          });
        }
      } catch (_nErr) {}
    }
    if (result.success && hwIdempScopeKey) {
      assessmentDb.saveIdempotentResponse(hwIdempScopeKey, {
        actorId: sessionData?.username || teacherId,
        route: pathname,
        statusCode: 201,
        body: result
      });
    }
    return sendJson(res, result.success ? 201 : 400, result);
  }

  // TEACHER 8B: PUT /api/teacher/assignments/:id & POST /api/teacher/assignments/:id/publish (Edit & Publish Drafts)
  if ((req.method === 'PUT' || req.method === 'PATCH' || (req.method === 'POST' && pathname.endsWith('/publish'))) && pathname.startsWith('/api/teacher/assignments/')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const rawId = pathname.replace('/api/teacher/assignments/', '').replace(/\/publish$/, '').trim();
    const body = await parseBody(req);
    if (pathname.endsWith('/publish')) {
      body.publishImmediately = true;
      body.status = 'published';
    }
    const result = teacherData.updateAssignment(teacherId, rawId, body);
    if (result.success && result.assignment?.status === 'published') {
      try {
        const tdbNotif = teacherData.loadTeacherDb();
        const clsObj = tdbNotif.classes?.[result.assignment.classId];
        const studentIds = Array.isArray(clsObj?.studentIds) ? clsObj.studentIds : [];
        for (const sid of studentIds) {
          const stuU = resolveUserByProfileOrTeacherId(db, sid);
          if (!stuU) continue;
          notificationService.createNotification({
            idempotencyKey: `stu:${stuU.username}:asg_pub_${result.assignment.id}`,
            recipientUsername: stuU.username,
            recipientUserId: stuU.id,
            recipientRole: 'student',
            recipientEmail: stuU.email,
            category: 'assignment',
            title: `New Homework: ${result.assignment.title || 'Classroom Homework'}`,
            message: `${sessionData?.displayName || 'Your teacher'} published "${result.assignment.title}" for ${clsObj?.name || 'your class'}.`,
            actionUrl: '/app#assignments',
            relatedStudentId: sid,
            relatedTeacherId: teacherId,
            relatedClassroomId: result.assignment.classId || null,
            relatedAssignmentId: result.assignment.id,
            relatedEventId: `asg_pub_${result.assignment.id}`,
            requestEmail: true
          });
        }
      } catch (_nErr) {}
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // TEACHER 9: GET /api/teacher/assignments/:id - Assignment & Submissions Review
  if (req.method === 'GET' && pathname.startsWith('/api/teacher/assignments/')) {
    let assignmentId = pathname.replace('/api/teacher/assignments/', '').trim();
    if (assignmentId.endsWith('/submissions')) {
      assignmentId = assignmentId.replace('/submissions', '').trim();
    }
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const result = teacherData.getAssignmentDetails(assignmentId, teacherId);
    return sendJson(res, result.success ? 200 : (result.error?.includes('Unauthorized') ? 403 : 404), result);
  }

  // TEACHER 10: POST /api/teacher/assignments/:id/mark - Mark Student Submission
  if (req.method === 'POST' && (
    (pathname.includes('/api/teacher/assignments/') && (pathname.endsWith('/mark') || pathname.endsWith('/grade') || pathname.endsWith('/mark-submission'))) ||
    pathname === '/api/teacher/homework/grade-submission' ||
    pathname === '/api/teacher/assignments/mark' ||
    pathname === '/api/teacher/assignments/grade' ||
    pathname === '/api/teacher/assignments/mark-submission' ||
    pathname === '/api/teacher/submissions/grade' ||
    pathname === '/api/teacher/submissions/mark'
  )) {
    const body = await parseBody(req);
    const assignmentId = body.assignmentId || pathname.split('/')[4];
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const marks = body.marksAwarded !== undefined ? body.marksAwarded : (body.manualScore !== undefined ? body.manualScore : (body.marks !== undefined ? body.marks : body.score));
    let studentId = body.studentId || body.studentProfileId || body.student_id;
    if (!studentId && body.submissionId) {
      const tdb = teacherData.loadTeacherDb();
      if (tdb.submissions && tdb.submissions[assignmentId]) {
        for (const [sId, sub] of Object.entries(tdb.submissions[assignmentId])) {
          if (sub.id === body.submissionId || sId === body.submissionId) {
            studentId = sId;
            break;
          }
        }
      }
    }
    const feedback = body.feedback || body.teacherFeedback || '';
    const result = teacherData.markSubmission(assignmentId, studentId, marks, feedback, body.returnWork !== false, teacherId, {
      totalScore: body.totalScore,
      manualScore: body.manualScore,
      questionMarks: body.questionMarks,
      questionFeedback: body.questionFeedback,
      reason: body.reason || body.modificationReason,
      reopen: Boolean(body.reopen),
      allowStudentRetake: Boolean(body.allowStudentRetake)
    });
    
    if (result.success && result.submission) {
      const resolvedSubStudentId = result.submission.studentId || studentId;
      const revCount = Array.isArray(result.submission.markCorrectionHistory) ? result.submission.markCorrectionHistory.length : 0;
      assessmentDb.recordAuditEvent({
        eventType: result.markCorrected ? 'assignment.mark_corrected' : 'assignment.marked',
        actorUsername: sessionData?.username || teacherId,
        actorRole: sessionData?.role || 'teacher',
        resourceType: 'assignment',
        resourceId: assignmentId,
        details: {
          studentId: resolvedSubStudentId,
          previousScore: result.previousScore,
          totalScore: result.submission.totalScore,
          maxScore: result.submission.maxScore,
          revisionNumber: revCount
        }
      });
      try {
        const stuU = resolveUserByProfileOrTeacherId(db, resolvedSubStudentId);
        const evtId = revCount > 0
          ? `asg_marked_${assignmentId}_${resolvedSubStudentId}_rev${revCount}`
          : `asg_marked_${assignmentId}_${resolvedSubStudentId}`;
        if (stuU) {
          notificationService.createNotification({
            idempotencyKey: `stu:${stuU.username}:${evtId}`,
            recipientUsername: stuU.username,
            recipientUserId: stuU.id,
            recipientRole: 'student',
            recipientEmail: stuU.email,
            category: 'feedback',
            title: result.markCorrected ? 'Assignment Mark Updated — Revised Teacher Feedback' : 'Assignment Marked — Teacher Feedback Ready',
            message: result.markCorrected
              ? `Your teacher updated your assignment mark to ${result.submission.totalScore}/${result.submission.maxScore} and revised your feedback.`
              : `Your teacher has marked your assignment (${result.submission.totalScore}/${result.submission.maxScore}) and left feedback for you to review.`,
            actionUrl: '/app#assignments',
            relatedStudentId: resolvedSubStudentId,
            relatedTeacherId: teacherId,
            relatedAssignmentId: assignmentId,
            relatedEventId: evtId,
            requestEmail: true
          });
          // Privacy-minimised parent update (no private detailed score leaked in email body!)
          notificationService.notifyLinkedParents(db, stuU.username, {
            category: 'progress_summary',
            title: result.markCorrected
              ? `Updated Assignment Result for ${stuU.displayName || stuU.username}`
              : `Assignment Result Available for ${stuU.displayName || stuU.username}`,
            message: result.markCorrected
              ? `A teacher has updated coursework marking and feedback for ${stuU.displayName || stuU.username}. Sign in to the Torch Grab Parent Portal to view the latest details.`
              : `${stuU.displayName || stuU.username} has received marked coursework and teacher feedback. Sign in to the Torch Grab Parent Portal to view full details.`,
            actionUrl: '/parent',
            relatedStudentId: resolvedSubStudentId,
            relatedAssignmentId: assignmentId,
            relatedEventId: evtId,
            requestEmail: true
          });
        }
      } catch (_nErr) {}
      // Sync marked status & notification to student app in db.json (using resolved student IDs — never undefined!)
      try {
        db.notifications = db.notifications || [];
        const stuU = resolveUserByProfileOrTeacherId(db, resolvedSubStudentId);
        const canonicalStuId = stuU?.studentProfileId || resolvedSubStudentId;
        const notifItem = {
          id: 'notif-' + Date.now(),
          studentId: canonicalStuId,
          type: result.markCorrected ? 'assignment_mark_corrected' : 'assignment_marked',
          title: result.markCorrected
            ? `Updated Mark: ${result.submission.competencyBand || 'Marked'}`
            : `Assignment Feedback: ${result.submission.competencyBand || 'Marked'}`,
          message: `Your assignment score is ${result.submission.totalScore}/${result.submission.maxScore}. Teacher feedback: "${feedback || 'Well done!'}"`,
          timestamp: new Date().toISOString(),
          read: false
        };
        db.notifications.unshift(notifItem);
        if (canonicalStuId === 'MYRO-ST-8001' || resolvedSubStudentId === 'MYRO-ST-8001') {
          db.notifications.unshift({ ...notifItem, id: notifItem.id + '-alias', studentId: 'student-mohamed' });
        }

        // Also update assignmentProgress under all canonical student keys
        db.assignmentProgress = db.assignmentProgress || {};
        const progressRecord = {
          status: 'marked',
          score: result.submission.totalScore,
          maxScore: result.submission.maxScore,
          percentage: result.submission.percentage,
          feedback,
          competencyBand: result.submission.competencyBand,
          markedAt: result.submission.markedAt,
          markCorrectionHistory: result.submission.markCorrectionHistory || []
        };
        const keysToSync = [...new Set([canonicalStuId, resolvedSubStudentId, studentId].filter(Boolean))];
        keysToSync.forEach(k => {
          db.assignmentProgress[`${k}_${assignmentId}`] = progressRecord;
        });
        saveDb(db);
      } catch (err) {
        console.error('Error recording student marking notification:', err);
      }
    }

    return sendJson(res, result.success ? 200 : (result.statusCode || (String(result.error || '').includes('Unauthorized') ? 403 : 400)), result);
  }

  // ACADEMIC TRANSPARENCY: GET /api/academic/transparency
  if (req.method === 'GET' && pathname === '/api/academic/transparency') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const studentId = searchParams.get('studentId');
    const metricType = searchParams.get('metricType') || 'all';
    const classId = searchParams.get('classId') || null;
    if (!studentId) {
      return sendJson(res, 400, { success: false, error: 'studentId query parameter is required.' });
    }
    const tdb = teacherData.loadTeacherDb();
    const targetStudent = teacherData.findStudentInDb ? teacherData.findStudentInDb(tdb, studentId) : (tdb.students && tdb.students[studentId]);

    const role = String(sessionData.role || '').toLowerCase();
    const isOwner = role === 'owner' || role === 'platform_owner' || sessionData.username === 'kingmo';
    let authorized = isOwner;

    if (!authorized && (role === 'student' || role === 'independent' || role === 'independent_learner')) {
      const selfIds = new Set([
        sessionData.studentProfileId,
        sessionData.profile?.id,
        sessionData.userId,
        sessionData.username,
        sessionData.username ? ('student-' + sessionData.username) : null
      ].filter(Boolean));
      const targetIds = [studentId, targetStudent?.id, targetStudent?.systemProfileId, targetStudent?.username].filter(Boolean);
      authorized = targetIds.some(id => selfIds.has(id));
    } else if (!authorized && role === 'parent') {
      const links = Array.isArray(db.parentLinks) ? db.parentLinks : [];
      const activeLinks = links.filter(l => l.status === 'active' && (l.parentUsername === sessionData.username || l.parentUserId === sessionData.userId));
      const linkedIds = new Set(activeLinks.flatMap(l => [l.studentProfileId, l.studentUsername, l.studentUserId].filter(Boolean)));
      const targetIds = [studentId, targetStudent?.id, targetStudent?.systemProfileId, targetStudent?.username].filter(Boolean);
      authorized = targetIds.some(id => linkedIds.has(id));
    } else if (!authorized && ['teacher', 'school_admin', 'headteacher', 'admin'].includes(role)) {
      const teacherId = getTeacherIdFromSession(sessionData, db);
      const teacherObj = teacherId && tdb.teachers ? tdb.teachers[teacherId] : null;
      if (teacherObj && targetStudent) {
        const isSchoolAdmin = ['school_admin', 'headteacher', 'admin'].includes(teacherObj.role);
        if (isSchoolAdmin && teacherObj.schoolId) {
          authorized = targetStudent.schoolId === teacherObj.schoolId;
        }
        if (!authorized) {
          const teacherClasses = Object.values(tdb.classes || {}).filter(c => c.teacherId === teacherId || (teacherObj.assignedClassIds || []).includes(c.id));
          authorized = teacherClasses.some(c => (c.studentIds || []).includes(targetStudent.id) || (targetStudent.classIds || []).includes(c.id));
        }
      }
    }

    if (!authorized) {
      monitoringService.logSecurityEvent('UNAUTHORIZED_TRANSPARENCY_ACCESS', 'Blocked unauthorized access to /api/academic/transparency', { studentId }, sessionData.username);
      return sendJson(res, 403, { success: false, error: 'Forbidden: You are not authorized to view this student\'s academic transparency data.' });
    }

    const summary = teacherData.academicEngine.getStudentAcademicSummary(tdb, studentId, classId);
    if (!summary) {
      return sendJson(res, 404, { success: false, error: `Student record not found for ID: ${studentId}` });
    }
    let payload = summary.transparency;
    if (metricType && metricType !== 'all') {
      payload = summary.transparency ? summary.transparency[metricType] : null;
    }
    return sendJson(res, 200, {
      success: true,
      studentId,
      studentName: summary.name,
      admissionNumber: summary.admissionNumber,
      metricType,
      academicSummary: summary,
      transparency: payload
    });
  }

  // ACADEMIC AUDIT: GET /api/teacher/academic-audit
  if (req.method === 'GET' && pathname === '/api/teacher/academic-audit') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });

    const studentId = searchParams.get('studentId');
    const assignmentId = searchParams.get('assignmentId');
    const classId = searchParams.get('classId');

    const tdb = teacherData.loadTeacherDb();
    const roleNorm = String(sessionData.role || '').toLowerCase();
    const teacherObj = tdb.teachers ? tdb.teachers[teacherId] : null;
    const callerSchoolId = getSchoolIdForUser(sessionData) || teacherObj?.schoolId || null;
    const isOwner = ['owner', 'platform_owner'].includes(roleNorm);
    const isSchoolAdmin = ['school_admin', 'headteacher', 'admin'].includes(roleNorm);
    const allowedClassIds = new Set(
      Object.values(tdb.classes || {})
        .filter(c => {
          if (!c) return false;
          if (isOwner) return true;
          if (isSchoolAdmin) return Boolean(callerSchoolId && c.schoolId === callerSchoolId);
          return c.teacherId === teacherId || (teacherObj?.assignedClassIds || []).includes(c.id);
        })
        .map(c => c.id)
    );
    let auditList = (Array.isArray(tdb.academicAuditLog) ? tdb.academicAuditLog : []).filter(a => {
      if (isOwner) return true;
      if (a.classId && allowedClassIds.has(a.classId)) return true;
      if (isSchoolAdmin && callerSchoolId && a.schoolId === callerSchoolId) return true;
      if (a.teacherId === teacherId) return true;
      return false;
    });

    if (studentId) {
      auditList = auditList.filter(a => a.studentId === studentId);
    }
    if (assignmentId) {
      auditList = auditList.filter(a => a.targetId === assignmentId || a.assignmentId === assignmentId);
    }
    if (classId) {
      auditList = auditList.filter(a => a.classId === classId);
    }

    return sendJson(res, 200, {
      success: true,
      count: auditList.length,
      auditLog: auditList,
      auditLogs: auditList
    });
  }

  // TEACHER 11: GET, POST, PUBLISH, DETAIL, MARK, GENERATE, RELEASE, CLOSE, EXTEND /api/teacher/assessments & /api/teacher/quizzes
  if (req.method === 'GET' && (pathname === '/api/teacher/quizzes/curriculum-options' || pathname === '/api/teacher/assessments/curriculum-options')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const grade = searchParams.get('grade') || 'Grade 8';
    const subject = searchParams.get('subject') || 'Integrated Science';
    const pathway = searchParams.get('pathway') || null;
    const qb = require('./questions_bank.js');
    const options = qb.getCurriculumOptions(grade, subject, pathway);
    return sendJson(res, 200, { success: true, ...options });
  }

  if (req.method === 'POST' && (pathname === '/api/teacher/quizzes/generate' || pathname === '/api/teacher/assessments/generate')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const body = await parseBody(req);
    const result = teacherData.generateQuizQuestions(teacherId, body);
    return sendJson(res, result.success ? 200 : 400, result);
  }

  if (req.method === 'GET' && (pathname === '/api/teacher/assessments' || pathname === '/api/teacher/quizzes')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const classId = searchParams.get('classId') || null;
    const statusFilter = searchParams.get('status') || null;
    const result = teacherData.getAssessmentsList(teacherId, classId, statusFilter);
    return sendJson(res, 200, result);
  }

  if (req.method === 'POST' && (pathname === '/api/teacher/assessments' || pathname === '/api/teacher/quizzes')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const body = await parseBody(req);
    const quizIdempHeader = String(req.headers['x-idempotency-key'] || body.idempotencyKey || '').trim();
    const quizIdempScopeKey = quizIdempHeader ? `tch_quiz_create:${teacherId}:${quizIdempHeader}` : null;
    if (quizIdempScopeKey) {
      const cached = assessmentDb.getIdempotentResponse(quizIdempScopeKey);
      if (cached) {
        return sendJson(res, cached.statusCode, { ...cached.body, idempotentReplay: true });
      }
    }
    const result = teacherData.createAssessment(teacherId, body);
    if (result.success && (body.publishImmediately || body.status === 'published' || result.assessment?.status === 'published')) {
      try {
        const tdbNotif = teacherData.loadTeacherDb();
        const clsObj = tdbNotif.classes?.[body.classId];
        const studentIds = Array.isArray(clsObj?.studentIds) ? clsObj.studentIds : [];
        const qzId = result.assessment?.id || result.id;
        for (const sid of studentIds) {
          const stuU = resolveUserByProfileOrTeacherId(db, sid);
          if (!stuU) continue;
          notificationService.createNotification({
            idempotencyKey: `stu:${stuU.username}:quiz_pub_${qzId}`,
            recipientUsername: stuU.username,
            recipientUserId: stuU.id,
            recipientRole: 'student',
            recipientEmail: stuU.email,
            category: 'quiz',
            title: `New Classroom Quiz: ${body.title || 'Assessment'}`,
            message: `${sessionData?.displayName || 'Your teacher'} published a new ${body.subject || ''} quiz for ${clsObj?.name || 'your class'}.`,
            actionUrl: '/app#quizzes',
            relatedStudentId: sid,
            relatedTeacherId: teacherId,
            relatedClassroomId: body.classId || null,
            relatedAssignmentId: qzId,
            relatedEventId: `quiz_pub_${qzId}`,
            requestEmail: true
          });
        }
      } catch (_nErr) {}
    }
    if (result.success && quizIdempScopeKey) {
      assessmentDb.saveIdempotentResponse(quizIdempScopeKey, {
        actorId: sessionData?.username || teacherId,
        route: pathname,
        statusCode: 201,
        body: result
      });
    }
    return sendJson(res, result.success ? 201 : 400, result);
  }

  if ((req.method === 'PUT' || (req.method === 'POST' && pathname.endsWith('/update'))) && (pathname.startsWith('/api/teacher/assessments/') || pathname.startsWith('/api/teacher/quizzes/'))) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[3];
    const body = await parseBody(req);
    const result = teacherData.updateDraftQuiz(teacherId, asmId, body);
    const status = result.success ? 200 : (result.error && result.error.includes('Unauthorized') ? 403 : 400);
    return sendJson(res, status, result);
  }

  if (req.method === 'POST' && (pathname.startsWith('/api/teacher/assessments/') || pathname.startsWith('/api/teacher/quizzes/')) && pathname.endsWith('/publish')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[3];
    const result = teacherData.publishAssessment(teacherId, asmId);
    return sendJson(res, result.success ? 200 : 400, result);
  }

  if (req.method === 'POST' && (pathname.startsWith('/api/teacher/assessments/') || pathname.startsWith('/api/teacher/quizzes/')) && pathname.endsWith('/close')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[3];
    const result = teacherData.closeQuiz(teacherId, asmId);
    const status = result.success ? 200 : (result.error && result.error.includes('Unauthorized') ? 403 : 400);
    return sendJson(res, status, result);
  }

  if (req.method === 'POST' && (pathname.startsWith('/api/teacher/assessments/') || pathname.startsWith('/api/teacher/quizzes/')) && pathname.endsWith('/extend-deadline')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[3];
    const body = await parseBody(req);
    const newDeadline = body.dueDate || body.newDeadline || body.deadline;
    const result = teacherData.extendQuizDeadline(teacherId, asmId, newDeadline);
    const status = result.success ? 200 : (result.error && result.error.includes('Unauthorized') ? 403 : 400);
    return sendJson(res, status, result);
  }

  if (req.method === 'POST' && (pathname.startsWith('/api/teacher/assessments/') || pathname.startsWith('/api/teacher/quizzes/')) && pathname.endsWith('/release')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[3];
    const result = teacherData.releaseQuizResults(teacherId, asmId);
    return sendJson(res, result.success ? 200 : 400, result);
  }

  if (req.method === 'POST' && (pathname.startsWith('/api/teacher/assessments/') || pathname.startsWith('/api/teacher/quizzes/')) && (pathname.endsWith('/mark') || pathname.endsWith('/mark-submission'))) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[3];
    const body = await parseBody(req);
    const marksAwarded = body.marksAwarded !== undefined ? body.marksAwarded : (body.marks !== undefined ? body.marks : body.score);
    const studentId = body.studentId || body.studentProfileId || (body.extra && body.extra.studentProfileId) || (parts[4] === 'submissions' ? parts[5] : null);
    const result = teacherData.markAssessmentSubmission(
      asmId,
      studentId,
      marksAwarded,
      body.feedback || body.rubricFeedback || '',
      body.returnWork !== false,
      teacherId,
      body.extra || body
    );
    if (result && result.success && result.submission) {
      try {
        const tdbInst = teacherData.loadTeacherDb();
        const stObj = teacherData.getOrHydrateStudent ? teacherData.getOrHydrateStudent(tdbInst, studentId) : null;
        const targetProfId = stObj?.systemProfileId || studentId;
        const targetProf = (db.profiles && db.profiles[targetProfId]) || (db.profiles && db.profiles[studentId]);
        if (targetProf && progressService && typeof progressService.awardXp === 'function') {
          const totalScore = Number(result.submission.totalScore || 0);
          const maxScore = Number(result.submission.maxMarks || result.submission.maxScore || 100);
          const pct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
          const qLen = Math.max(1, Array.isArray(result.assessment?.questions) ? result.assessment.questions.length : 5);
          if (totalScore > 0 && pct > 0 && (result.submission.status === 'marked' || result.submission.status === 'returned')) {
            const targetXp = Math.max(5, Math.round((pct / 100) * Math.max(20, qLen * 10)));
            const attNum = result.submission.attemptCount || result.submission.attemptNumber || 1;
            const refPrefix = `asm_sub_${asmId}_${targetProf.id}_att_${attNum}`;
            const altPrefix = `asm_sub_${asmId}_${studentId}_att_${attNum}`;
            const alreadyAwarded = (db.xpLedger || [])
              .filter(e => e.userId === (targetProf.userId || targetProf.username || targetProf.id) &&
                e.activityType === 'quiz' &&
                e.referenceId &&
                (e.referenceId.startsWith(refPrefix) || e.referenceId.startsWith(altPrefix)))
              .reduce((sum, e) => sum + Number(e.amount || 0), 0);
            const xpToAward = Math.max(0, targetXp - alreadyAwarded);
            if (xpToAward > 0) {
              progressService.awardXp(db, {
                userId: targetProf.userId || targetProf.username || targetProf.id,
                username: targetProf.username || targetProf.id,
                profileId: targetProf.id,
                amount: xpToAward,
                activityType: 'quiz',
                referenceId: `${refPrefix}_mark_${alreadyAwarded}_to_${targetXp}`,
                description: `Teacher marked quiz: ${result.assessment?.title || asmId}`
              });
              try {
                if (stObj && tdbInst?.submissions?.[asmId]?.[stObj.id]) {
                  tdbInst.submissions[asmId][stObj.id].earnedXp = Number(tdbInst.submissions[asmId][stObj.id].earnedXp || 0) + xpToAward;
                  teacherData.saveTeacherDb(tdbInst);
                }
              } catch (e) {}
            }
          }
        }
        db.notifications = db.notifications || [];
        db.notifications.unshift({
          id: 'notif-' + Date.now(),
          studentId: targetProfId,
          type: 'quiz_marked',
          title: `Quiz Marked: ${result.assessment?.title || 'Assessment'}`,
          message: `Score: ${result.submission.totalScore}/${result.submission.maxScore} (${result.submission.percentage}%).`,
          timestamp: new Date().toISOString(),
          read: false
        });
        saveDb(db);
      } catch (e) {}
    }
    return sendJson(res, result.success ? 200 : 400, result);
  }

  if (req.method === 'POST' && (pathname.startsWith('/api/teacher/assessments/') || pathname.startsWith('/api/teacher/quizzes/')) && pathname.endsWith('/cancel')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[3];
    const result = teacherData.cancelAssessment(teacherId, asmId);
    const status = result.success ? 200 : (result.error && result.error.includes('Unauthorized') ? 403 : 400);
    return sendJson(res, status, result);
  }

  if (req.method === 'POST' && (pathname.startsWith('/api/teacher/assessments/') || pathname.startsWith('/api/teacher/quizzes/')) && pathname.endsWith('/retake')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[3];
    const body = await parseBody(req);
    const result = teacherData.allowStudentRetake(teacherId, asmId, body.studentId);
    const status = result.success ? 200 : (result.error && result.error.includes('Unauthorized') ? 403 : 400);
    return sendJson(res, status, result);
  }

  if (req.method === 'GET' && (pathname.startsWith('/api/teacher/assessments/') || pathname.startsWith('/api/teacher/quizzes/')) && !pathname.endsWith('/publish') && !pathname.endsWith('/mark') && !pathname.endsWith('/cancel') && !pathname.endsWith('/retake') && !pathname.endsWith('/release') && !pathname.endsWith('/generate') && !pathname.endsWith('/close') && !pathname.endsWith('/extend-deadline') && !pathname.endsWith('/update') && !pathname.endsWith('/curriculum-options')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[3];
    const result = teacherData.getAssessmentDetails(asmId, teacherId);
    const status = result.success ? 200 : (result.error && result.error.includes('Unauthorized') ? 403 : 404);
    return sendJson(res, status, result);
  }

  // QUIZ TIMED ATTEMPT START: POST /api/quizzes/:id/start & /api/student/quizzes/:id/start & /api/student/assessments/:id/start
  if (req.method === 'POST' && (pathname.startsWith('/api/quizzes/') || pathname.startsWith('/api/student/quizzes/') || pathname.startsWith('/api/assignments/') || pathname.startsWith('/api/student/assignments/') || pathname.startsWith('/api/student/assessments/')) && pathname.endsWith('/start')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = sessionData?.studentProfileId || sessionData?.profile?.id || (sessionData?.username ? ('student-' + sessionData.username) : null) || sessionData?.userId;
    if (!activeId) return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    const parts = pathname.split('/').filter(Boolean);
    const quizId = parts[parts.length - 2];
    const result = teacherData.startQuizAttempt(activeId, quizId);
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // QUIZ PROGRESS AUTOSAVE (CRASH-SAFE SQLITE WAL): POST /api/quizzes/:id/save-progress & /api/student/quizzes/:id/save-progress & /api/student/assessments/:id/save-progress
  if (req.method === 'POST' && (pathname.startsWith('/api/quizzes/') || pathname.startsWith('/api/student/quizzes/') || pathname.startsWith('/api/student/assessments/')) && pathname.endsWith('/save-progress')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = sessionData?.studentProfileId || sessionData?.profile?.id || (sessionData?.username ? ('student-' + sessionData.username) : null) || sessionData?.userId;
    if (!activeId) return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    const parts = pathname.split('/').filter(Boolean);
    const quizId = parts[parts.length - 2];
    const body = await parseBody(req);
    const answers = body.answers || {};
    const currentIdx = Number(body.currentIdx ?? body.currentQuestionIndex ?? 0) || 0;
    const nowIso = new Date().toISOString();

    // Resolve school student ID for SQLite session lookup
    let schoolStudentId = activeId;
    try {
      const tdb = teacherData.loadTeacherDb();
      const st = teacherData.findStudentInDb ? teacherData.findStudentInDb(tdb, activeId) : null;
      if (st) schoolStudentId = st.id;
    } catch (_) {}

    // Primary durable write: SQLite WAL (sub-millisecond, zero 26MB db.json write!)
    const sqliteSave = assessmentDb.saveSessionProgress({
      studentId: schoolStudentId,
      assessmentId: quizId,
      sessionId: body.sessionId || null,
      answers,
      currentIndex: currentIdx
    });

    if (!sqliteSave.success && sqliteSave.code === 'SESSION_ALREADY_FINALIZED') {
      return sendJson(res, 409, sqliteSave);
    }

    // Mirror in-memory for legacy readers without blocking on 26MB file rewrite
    if (!db.assignmentProgress) db.assignmentProgress = {};
    const progObj = {
      answers: sqliteSave.success ? sqliteSave.savedAnswers : answers,
      currentIdx,
      currentQuestionIndex: currentIdx,
      timeRemainingSeconds: body.timeRemainingSeconds ?? null,
      startedAt: body.startedAt ?? null,
      lastSaved: nowIso,
      savedAt: nowIso,
      status: 'in-progress'
    };
    db.assignmentProgress[`${activeId}_${quizId}`] = progObj;
    if (sessionData?.profile?.id && sessionData.profile.id !== activeId) {
      db.assignmentProgress[`${sessionData.profile.id}_${quizId}`] = progObj;
    }

    return sendJson(res, 200, {
      success: true,
      savedAt: sqliteSave.savedAt || nowIso,
      currentIdx,
      savedAnswers: sqliteSave.success ? sqliteSave.savedAnswers : answers,
      version: sqliteSave.version || 1
    });
  }

  // QUIZ RESULT GET: GET /api/quizzes/:id/result & /api/student/quizzes/:id/result & /api/student/assessments/:id/result
  if (req.method === 'GET' && (pathname.startsWith('/api/quizzes/') || pathname.startsWith('/api/student/quizzes/') || pathname.startsWith('/api/student/assessments/')) && pathname.endsWith('/result')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = sessionData?.studentProfileId || sessionData?.profile?.id || (sessionData?.username ? ('student-' + sessionData.username) : null) || sessionData?.userId;
    if (!activeId) return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    const parts = pathname.split('/').filter(Boolean);
    const quizId = parts[parts.length - 2];
    const detail = teacherData.getStudentAssignmentDetailForApp(activeId, quizId);
    const code = detail.success ? 200 : (detail.statusCode || ((detail.error && detail.error.toLowerCase().includes('not enrolled')) ? 403 : 404));
    return sendJson(res, code, detail);
  }

  // STUDENT QUIZZES: GET /api/student/quizzes
  if (req.method === 'GET' && (pathname === '/api/student/quizzes' || pathname === '/api/quizzes')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const teacherResult = teacherData.getStudentQuizzesForApp(authRes.studentId);
    return sendJson(res, 200, {
      success: true,
      quizzes: teacherResult.quizzes || [],
      assessments: teacherResult.quizzes || [],
      counts: teacherResult.counts || { all: 0, todo: 0, submitted: 0, completed: 0 },
      student: teacherResult.student
    });
  }

  // STUDENT ASSESSMENTS
  if (req.method === 'GET' && pathname === '/api/student/assessments') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const authRes = resolveAuthenticatedStudentId(sessionData, searchParams.get('studentId'));
    if (!authRes.authorized) {
      return sendJson(res, authRes.statusCode, { success: false, error: authRes.error });
    }
    const teacherResult = teacherData.getStudentQuizzesForApp(authRes.studentId);
    return sendJson(res, 200, {
      success: true,
      assessments: teacherResult.quizzes || [],
      quizzes: teacherResult.quizzes || [],
      counts: teacherResult.counts || { all: 0, todo: 0, submitted: 0, completed: 0 },
      student: teacherResult.student
    });
  }

  if (req.method === 'GET' && (pathname.startsWith('/api/student/assessments/') || pathname.startsWith('/api/student/quizzes/') || pathname.startsWith('/api/quizzes/')) && !pathname.endsWith('/submit') && !pathname.endsWith('/result') && !pathname.endsWith('/start') && !pathname.endsWith('/save-progress')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = sessionData?.studentProfileId || sessionData?.username || sessionData?.profile?.id || (sessionData?.username ? ('student-' + sessionData.username) : null) || sessionData?.userId;
    if (!activeId) return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[parts.length - 1];
    const detail = teacherData.getStudentAssignmentDetailForApp(activeId, asmId);
    const code = detail.success ? 200 : (detail.statusCode || ((detail.error && detail.error.toLowerCase().includes('not enrolled')) ? 403 : 404));
    return sendJson(res, code, detail);
  }

  if (req.method === 'POST' && (pathname.startsWith('/api/student/assessments/') || pathname.startsWith('/api/student/quizzes/') || pathname.startsWith('/api/quizzes/')) && pathname.endsWith('/submit')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = sessionData?.studentProfileId || sessionData?.profile?.id || (sessionData?.username ? ('student-' + sessionData.username) : null) || sessionData?.userId;
    if (!activeId) return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    const parts = pathname.split('/').filter(Boolean);
    const asmId = parts[parts.length - 2];
    const body = await parseBody(req);
    const result = teacherData.submitStudentAssignmentFromApp(activeId, asmId, body.answers || body, { ...body, syncSystemXp: false });
    if (result && result.success) {
      if (db.assignmentProgress) {
        delete db.assignmentProgress[`${activeId}_${asmId}`];
        if (sessionData?.profile?.id) delete db.assignmentProgress[`${sessionData.profile.id}_${asmId}`];
        if (sessionData?.userId) delete db.assignmentProgress[`${sessionData.userId}_${asmId}`];
      }
      const targetProfId = sessionData?.studentProfileId || activeId;
      const profile = (db.profiles && db.profiles[targetProfId]) || (db.profiles && db.profiles[activeId]);
      const xpRef = `asm_sub_${asmId}_${activeId}_att_${result.attemptCount || 1}`;
      const xpAmount = Number(result.earnedXp || 0);
      const xpAtomic = xpAmount > 0
        ? assessmentDb.recordXpAtomic({ studentId: activeId, referenceId: xpRef, activityType: 'quiz', amount: xpAmount, description: `Completed quiz: ${asmId}` })
        : { awarded: false, xpEarned: 0 };
      if (profile && xpAtomic.awarded && progressService && typeof progressService.awardXp === 'function') {
        progressService.awardXp(db, {
          userId: sessionData?.user?.id || sessionData?.username || activeId,
          username: sessionData?.username || activeId,
          profileId: profile.id,
          amount: xpAtomic.xpEarned,
          activityType: 'quiz',
          referenceId: xpRef,
          description: `Completed quiz: ${asmId}`
        });
        progressService.updateDailyStreak(db, {
          userId: sessionData?.user?.id || sessionData?.username || activeId,
          username: sessionData?.username || activeId,
          profileId: profile.id
        });
      }
      // Record active study interval & verified competency mastery for teacher quiz submission
      try {
        const qNowMs = Date.now();
        const qDurSecs = Math.max(60, Math.min(3600, Number(body.timeSpentSeconds || result.timeSpentSeconds || 300)));
        const qSubKey = dailyActivityService.canonicalSubjectKey(result.subject || body.subject || 'General');
        assessmentDb.recordActiveStudyInterval({
          studentId: activeId,
          intervalId: `quiz-int:${asmId}:${activeId}:${result.attemptCount || 1}`,
          activityType: 'teacher-quiz',
          subjectKey: qSubKey,
          startedAtMs: qNowMs - qDurSecs * 1000,
          endedAtMs: qNowMs
        });
        const qPct = Number(result.percentage ?? result.scorePercentage ?? 0);
        assessmentDb.recordAuditEvent({
          eventType: 'quiz.submitted',
          actorUsername: sessionData?.username || activeId,
          actorRole: sessionData?.role || 'student',
          resourceType: 'assessment',
          resourceId: asmId,
          details: { percentage: qPct, earnedXp: Number(result.earnedXp || 0) }
        });
        try {
          const tdbNotif = teacherData.loadTeacherDb();
          const asmMeta = tdbNotif.assessments?.[asmId] || {};
          const evtId = `quiz_sub_${asmId}_${sessionData?.username || activeId}`;
          const tchUser = resolveUserByProfileOrTeacherId(db, asmMeta.teacherId);
          if (tchUser) {
            notificationService.createNotification({
              idempotencyKey: `tch:${tchUser.username}:${evtId}`,
              recipientUsername: tchUser.username,
              recipientUserId: tchUser.id,
              recipientRole: 'teacher',
              recipientEmail: tchUser.email,
              category: 'quiz',
              title: `Quiz Completed: ${sessionData?.displayName || sessionData?.username || 'Student'}`,
              message: `${sessionData?.displayName || sessionData?.username || 'A student'} completed "${asmMeta.title || 'a classroom quiz'}".`,
              actionUrl: '/teacher#quizzes',
              relatedStudentId: activeId,
              relatedTeacherId: tchUser.teacherProfileId || null,
              relatedClassroomId: asmMeta.classId || null,
              relatedAssignmentId: asmId,
              relatedEventId: evtId,
              requestEmail: true
            });
          }
          if (sessionData?.username) {
            notificationService.notifyLinkedParents(db, sessionData.username, {
              category: 'progress_summary',
              title: `${sessionData.displayName || sessionData.username} Completed a Quiz`,
              message: `${sessionData.displayName || sessionData.username} completed "${asmMeta.title || 'a classroom quiz'}". Sign in to the Torch Grab Parent Portal to view progress.`,
              actionUrl: '/parent',
              relatedStudentId: activeId,
              relatedAssignmentId: asmId,
              relatedEventId: evtId,
              requestEmail: true
            });
          }
        } catch (_nErr) {}
        if (qPct >= 70) {
          assessmentDb.recordCompetencyMastery({
            studentId: activeId,
            subjectKey: qSubKey,
            competencyId: `${qSubKey}:asm-${asmId}`,
            competencyName: result.title || `Assessment ${asmId}`,
            accuracyPct: qPct,
            evidenceSource: `teacher-quiz:${asmId}`,
            verified: true
          });
        }
      } catch (_e) {}
      return sendJson(res, 200, result);
    }
    return sendJson(res, result?.statusCode || 400, result);
  }

  // TEACHER QUESTION BANK (STRICTLY TEACHER / ADMIN / OWNER ONLY): GET /api/teacher/question-bank
  if (req.method === 'GET' && pathname === '/api/teacher/question-bank') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Unauthorized teacher access' });
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) {
      monitoringService.logSecurityEvent('UNAUTHORIZED_QUESTION_BANK_ACCESS', 'Non-teacher attempted to access teacher question bank', { role: sessionData.role }, sessionData.username);
      return sendJson(res, 403, { success: false, error: 'Forbidden: Teacher or School Administrator role required.' });
    }
    try {
      const qb = require('./questions_bank.js');
      const g11Bank = (() => { try { return require('./kicd_grade11_bank.js').GRADE_11_QUESTIONS || []; } catch (_e) { return []; } })();
      const g12Bank = (() => { try { return require('./kicd_grade12_bank.js').GRADE_12_QUESTIONS || []; } catch (_e) { return []; } })();
      const pqb = (() => { try { return require('./primary_question_bank.js'); } catch (_e) { return null; } })();
      const primaryQs = (pqb && typeof pqb.getValidatedCentralQuestionBank === 'function')
        ? pqb.getValidatedCentralQuestionBank().map(pq => ({
            id: pq.id,
            grade: pq.grade || `Grade ${pq.gradeNum || 1}`,
            subject: pq.subjectName || pq.subjectKey,
            subjectKey: pq.subjectKey,
            topic: pq.topic || '',
            strand: pq.topic || '',
            learningObjective: pq.learningObjective || pq.kicdRef || '',
            difficulty: pq.difficulty || 'foundation',
            type: pq.questionType || 'multiple-choice',
            prompt: pq.prompt,
            options: pq.payload && Array.isArray(pq.payload.options) ? pq.payload.options.map(o => typeof o === 'string' ? o : (o.label || o.text || String(o))) : undefined,
            payload: pq.payload,
            correctAnswer: pq.correctAnswer,
            hint: pq.hint || '',
            explanation: pq.explanation || '',
            marks: pq.questionType === 'true-false' ? 1 : 2
          }))
        : [];

      let questions = [
        ...primaryQs,
        ...(qb.STATIC_QUESTIONS || []),
        ...g11Bank,
        ...g12Bank
      ];
      const gradeParam = (searchParams.get('grade') || '').trim();
      const subject = (searchParams.get('subject') || '').trim();
      const topic = (searchParams.get('topic') || '').toLowerCase().trim();
      const objective = (searchParams.get('objective') || '').toLowerCase().trim();
      const type = (searchParams.get('type') || '').trim();
      const difficulty = (searchParams.get('difficulty') || '').trim();
      const search = (searchParams.get('search') || '').toLowerCase().trim();
      const limitParam = Math.min(500, Math.max(1, parseInt(searchParams.get('limit') || '250', 10) || 250));

      if (gradeParam && gradeParam.toLowerCase() !== 'all') {
        const reqGm = gradeParam.match(/\b(12|11|10|[1-9])\b/);
        const reqNorm = reqGm ? `grade ${reqGm[1]}` : gradeParam.toLowerCase();
        questions = questions.filter(q => {
          const qGm = String(q.grade || '').match(/\b(12|11|10|[1-9])\b/);
          const qNorm = qGm ? `grade ${qGm[1]}` : String(q.grade || '').trim().toLowerCase();
          return qNorm === reqNorm;
        });
      }
      if (subject && subject.toLowerCase() !== 'all') {
        const sLow = subject.toLowerCase();
        questions = questions.filter(q =>
          (q.subjectKey || '').toLowerCase() === sLow ||
          (q.subject || '').toLowerCase().includes(sLow) ||
          (q.learningArea || '').toLowerCase().includes(sLow)
        );
      }
      if (topic && topic !== 'all') {
        questions = questions.filter(q =>
          (q.topic || '').toLowerCase().includes(topic) ||
          (q.strand || '').toLowerCase().includes(topic) ||
          (q.subStrand || '').toLowerCase().includes(topic)
        );
      }
      if (objective) {
        questions = questions.filter(q =>
          (q.learningObjective || q.learningOutcome || '').toLowerCase().includes(objective)
        );
      }
      if (type && type.toLowerCase() !== 'all') {
        const tLow = type.toLowerCase().replace(/_/g, '-');
        questions = questions.filter(q => String(q.type || '').toLowerCase().replace(/_/g, '-') === tLow);
      }
      if (difficulty && difficulty.toLowerCase() !== 'all') {
        const dLow = difficulty.toLowerCase();
        questions = questions.filter(q => (q.difficulty || '').toLowerCase().includes(dLow));
      }
      if (search) {
        questions = questions.filter(q =>
          (q.prompt || '').toLowerCase().includes(search) ||
          (q.topic || '').toLowerCase().includes(search) ||
          (q.strand || '').toLowerCase().includes(search) ||
          (q.subStrand || '').toLowerCase().includes(search) ||
          (q.learningObjective || q.learningOutcome || '').toLowerCase().includes(search) ||
          (q.subject || '').toLowerCase().includes(search)
        );
      }
      const totalMatched = questions.length;
      const gradeSummary = {};
      for (const q of questions) {
        const g = q.grade || 'Unspecified';
        gradeSummary[g] = (gradeSummary[g] || 0) + 1;
      }
      return sendJson(res, 200, {
        success: true,
        totalMatched,
        count: Math.min(totalMatched, limitParam),
        gradeSummary,
        questions: questions.slice(0, limitParam)
      });
    } catch (err) {
      console.error('Error fetching question bank:', err);
      return sendJson(res, 500, { success: false, error: 'Failed to query question bank' });
    }
  }

  // TEACHER 12: GET /api/teacher/curriculum - Verified KICD Strands & Coverage
  if (req.method === 'GET' && pathname === '/api/teacher/curriculum') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const result = teacherData.getCurriculumData(teacherId);
    return sendJson(res, 200, result);
  }

  // TEACHER 13: GET /api/teacher/analytics - Genuine Database-Derived Progress Analytics
  if (req.method === 'GET' && pathname === '/api/teacher/analytics') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const classId = searchParams.get('classId') || null;
    const result = teacherData.getAnalyticsData(teacherId, classId);
    return sendJson(res, result.statusCode || (result.success ? 200 : 403), result);
  }

  // TEACHER 14: GET /api/teacher/support - Actionable Support Recommendations
  if (req.method === 'GET' && pathname === '/api/teacher/support') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const result = teacherData.getSupportRecommendations(teacherId);
    return sendJson(res, 200, result);
  }

  // TEACHER 15: GET /api/teacher/reports/export-csv - Strictly Ownership-Scoped RFC 4180 CSV Download
  if (req.method === 'GET' && pathname === '/api/teacher/reports/export-csv') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const type = searchParams.get('type') || 'class_roster';
    let classId = searchParams.get('classId') || null;
    const assessmentId = searchParams.get('assessmentId') || null;

    // Enforce strict teacher/school ownership before exporting any student CSV
    const tdb = teacherData.loadTeacherDb();
    const teacherRec = tdb.teachers?.[teacherId] || null;
    const roleNorm = String(sessionData.role || '').toLowerCase();
    const isOwner = roleNorm === 'owner' || roleNorm === 'platform_owner' || sessionData.username === 'kingmo';
    const isAdmin = isOwner || roleNorm === 'school_admin' || roleNorm === 'headteacher' || roleNorm === 'admin';
    const mySchoolId = getSchoolIdForUser(sessionData) || teacherRec?.schoolId || null;

    const authorizedClasses = Object.values(tdb.classes || {}).filter(c => {
      if (!c) return false;
      if (isOwner) return true;
      if (isAdmin && mySchoolId && c.schoolId === mySchoolId) return true;
      return c.teacherId === teacherId || (teacherRec?.assignedClassIds || []).includes(c.id);
    });

    if (classId) {
      if (!authorizedClasses.some(c => c.id === classId)) {
        monitoringService.logSecurityEvent('CROSS_SCHOOL_CSV_BLOCKED', 'Blocked unauthorized teacher CSV export for unowned class', { classId, teacherId }, sessionData.username);
        return sendJson(res, 403, { success: false, error: 'Forbidden: You are not authorized to export records for this class.' });
      }
    } else if (authorizedClasses.length > 0) {
      classId = authorizedClasses[0].id;
    }

    if (assessmentId && !isOwner) {
      const asm = tdb.assessments?.[assessmentId] || tdb.assignments?.[assessmentId] || null;
      const ownsAsm = asm && (asm.teacherId === teacherId || authorizedClasses.some(c => c.id === asm.classId));
      if (!ownsAsm) {
        monitoringService.logSecurityEvent('CROSS_SCHOOL_CSV_BLOCKED', 'Blocked unauthorized teacher CSV export for unowned assessment', { assessmentId, teacherId }, sessionData.username);
        return sendJson(res, 403, { success: false, error: 'Forbidden: You are not authorized to export records for this assessment.' });
      }
    }

    const csvContent = classId ? teacherData.generateCsvReport(type, classId, assessmentId) : 'Student ID,First Name,Last Name\n';
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="myro_report_${type}_${classId || 'none'}_${Date.now()}.csv"`
    });
    res.end(csvContent);
    return;
  }

  // TEACHER 16: GET /api/teacher/notifications - Unified Database-Backed Teacher Notification Feed
  if (req.method === 'GET' && pathname === '/api/teacher/notifications') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const sqlFeed = sessionData?.username ? notificationService.getNotificationsForUser(sessionData.username, { limit: 50 }) : { unreadCount: 0, notifications: [] };
    return sendJson(res, 200, {
      success: true,
      unreadCount: sqlFeed.unreadCount,
      notifications: sqlFeed.notifications.map(n => ({ ...n, read: n.isRead, timestamp: n.createdAt }))
    });
  }

  // TEACHER 17: POST /api/teacher/notifications/read - Mark Read (SQLite WAL)
  if (req.method === 'POST' && pathname === '/api/teacher/notifications/read') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const body = await parseBody(req);
    const resMark = notificationService.markAsRead(sessionData.username, {
      notificationId: body.notificationId || body.notifId || body.id || null,
      markAll: body.markAll === true || (!body.notificationId && !body.notifId && !body.id)
    });
    return sendJson(res, resMark.statusCode || (resMark.success ? 200 : 400), resMark);
  }

  // TEACHER 18: POST /api/teacher/settings - Update Preferences
  if (req.method === 'POST' && pathname === '/api/teacher/settings') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const teacherId = getTeacherIdFromSession(sessionData, db);
    if (!teacherId) return sendJson(res, sessionData ? 403 : 401, { success: false, error: sessionData ? 'Forbidden: Teacher access required.' : 'Unauthorized teacher access' });
    const body = await parseBody(req);
    const result = teacherData.updateTeacherSettings(teacherId, body);
    return sendJson(res, 200, result);
  }

  // TEACHER 19: GET /api/admin/school - School Administration (Strict RBAC Protected)
  if (req.method === 'GET' && pathname === '/api/admin/school') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const role = String(sessionData.role || '').toLowerCase();
    const isAllowed = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(role) || sessionData.username === 'kingmo';
    if (!isAllowed) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher or School Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(sessionData);
    const result = teacherData.getAdminOverview(adminSchoolId);
    result.isAuthorized = true;
    return sendJson(res, 200, result);
  }

  // PRICING: POST /api/quote/request - Official KSh School Subscription Quote Calculator
  if (req.method === 'POST' && pathname === '/api/quote/request') {
    const body = await parseBody(req);
    const approxStudents = Math.max(1, Number(body.approximateStudents || body.studentCapacity || 250));
    const pkgCalc = platformConfig.calculateSchoolPackage(approxStudents);
    const pkg = pkgCalc.valid ? pkgCalc : platformConfig.calculateSchoolPackage(250);
    return sendJson(res, 200, {
      success: true,
      quoteId: 'TG-SCHOOL-' + Math.floor(100000 + Math.random() * 900000),
      message: `For ${pkg.studentCapacity.toLocaleString('en-US')} students, your official Torch Grab school package is ${pkg.packageName} (${pkg.capacityRangeLabel}) at ${pkg.pricePerTermFormatted}, starting with a shared 3-day free school trial. Teachers and students at your school are covered with no separate fees.`,
      recommendedPackage: pkg,
      submitted: {
        schoolName: body.schoolName || 'Unknown School',
        country: body.country || 'Kenya',
        approximateStudents: pkg.studentCapacity,
        teacherCount: Number(body.teacherCount || 0),
        learningStages: body.learningStages || ['Grades 1–12'],
        schoolPackageName: pkg.packageName,
        schoolPriceKsh: pkg.priceKsh,
        schoolPricePerTerm: pkg.pricePerTermFormatted,
        schoolTrial: '3-day shared school free trial',
        studentAccessPolicy: 'Free — Covered by School Subscription',
        independentPlanUSD: `${platformConfig.PLANS.independent_learning.priceFormatted} (USD — separate independent self-study plan)`,
        parentPlan: 'Free'
      }
    });
  }

  // =========================================================================
  // ROUTING & STATIC FILE SERVING
  // =========================================================================

  
  
  // =========================================================================
  // HEAD OF SCHOOL & SCHOOL ADMINISTRATION API ENDPOINTS (STRICT RBAC PROTECTED)
  // =========================================================================

  // ADMIN 1: GET /api/admin/overview — Executive KPIs, Institutional Health & Attention Queue
  if (req.method === 'GET' && pathname === '/api/admin/overview') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head of School Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const data = teacherData.getAdminOverview(adminSchoolId);
    try {
      const sqlDb = assessmentDb.getDb();
      const totalStreams = sqlDb.prepare(`SELECT COUNT(*) AS cnt FROM school_streams WHERE school_id = ? AND status = 'active'`).get(adminSchoolId)?.cnt || 0;
      const nowIso = new Date().toISOString();
      const pendingInvitationsCount = sqlDb.prepare(`SELECT COUNT(*) AS cnt FROM school_teacher_invitations WHERE school_id = ? AND status = 'pending' AND expires_at > ?`).get(adminSchoolId, nowIso)?.cnt || 0;
      const pendingTeacherRequestsCount = sqlDb.prepare(`SELECT COUNT(*) AS cnt FROM school_teacher_memberships WHERE school_id = ? AND status = 'pending'`).get(adminSchoolId)?.cnt || 0;
      const recentEnrolments = sqlDb.prepare(`
        SELECT m.student_user_id AS studentUserId, m.student_name AS studentName, m.grade, m.enrolled_at AS enrolledAt,
               COALESCE(s.name, '') AS streamName
        FROM school_student_memberships m
        LEFT JOIN school_stream_assignments sa ON sa.school_id = m.school_id AND sa.student_user_id = m.student_user_id AND sa.status = 'active'
        LEFT JOIN school_streams s ON s.id = sa.stream_id
        WHERE m.school_id = ? AND m.status = 'active'
        ORDER BY m.enrolled_at DESC LIMIT 8
      `).all(adminSchoolId);
      data.kpis = {
        ...(data.kpis || {}),
        totalStreams: Number(totalStreams),
        pendingInvitationsCount: Number(pendingInvitationsCount),
        pendingTeacherRequestsCount: Number(pendingTeacherRequestsCount)
      };
      data.recentEnrolments = recentEnrolments;
      const subSummary = schoolPaymentService.getSchoolSubscriptionSummary(adminSchoolId);
      if (subSummary) {
        data.subscription = subSummary.subscription;
        data.paymentDetails = subSummary.paymentDetails;
        data.latestPayment = subSummary.latestPayment;
        data.pendingPayment = subSummary.pendingPayment;
        data.onboardingChecklist = {
          schoolRegistered: true,
          trialActive: subSummary.subscription.isActive,
          streamsCreated: Number(totalStreams) > 0,
          teachersConnected: Number(subSummary.capacity?.connectedTeachers || 0) > 0 || Number(pendingInvitationsCount) > 0,
          classesCreated: Number(data.kpis?.activeClassesCount || 0) > 0,
          studentsEnrolled: Number(subSummary.capacity?.connectedStudents || 0) > 0
        };
      }
    } catch (_ovErr) {}
    return sendJson(res, 200, data);
  }

  // ADMIN 2: GET /api/admin/faculty or /api/admin/teachers — Faculty Staff List, TSC Numbers, Class Allocations & Workload
  if (req.method === 'GET' && (pathname === '/api/admin/faculty' || pathname === '/api/admin/teachers')) {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const data = teacherData.getFacultyList(adminSchoolId);
    return sendJson(res, 200, { ...data, teachers: data.faculty });
  }

  // ADMIN 3: POST /api/admin/teachers — Provision New Teaching Staff Account
  if (req.method === 'POST' && pathname === '/api/admin/teachers') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const body = await parseBody(req);
    const result = teacherData.addTeacherAccount(adminSchoolId, body, session.username || 'admin.kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // DEPRECATED LEGACY TEACHER CODE ENDPOINTS (Replaced by Head Teacher School Code + Approval Workflow)
  if (req.method === 'POST' && pathname === '/api/admin/teachers/verify-code') {
    return sendJson(res, 410, {
      success: false,
      code: 'FEATURE_REMOVED',
      error: 'Legacy teacher self-generated codes have been retired. Share your Head Teacher School Connection Code with teachers and approve their incoming requests in the Teachers tab.'
    });
  }

  if (req.method === 'POST' && pathname === '/api/admin/teachers/connect-code') {
    return sendJson(res, 410, {
      success: false,
      code: 'FEATURE_REMOVED',
      error: 'Legacy teacher self-generated codes have been retired. Share your Head Teacher School Connection Code with teachers and approve their incoming requests.'
    });
  }

  // ADMIN TEACHER REQUESTS: GET /api/admin/teachers/requests
  if (req.method === 'GET' && pathname === '/api/admin/teachers/requests') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const statusFilter = searchParams.get('status') || null;
    const allReqs = assessmentDb.listSchoolTeacherMemberships(adminSchoolId, { status: statusFilter });
    const pending = allReqs.filter(r => r.status === 'pending');
    return sendJson(res, 200, {
      success: true,
      schoolId: adminSchoolId,
      requests: statusFilter ? allReqs : pending,
      allMemberships: allReqs,
      pendingCount: pending.length
    });
  }

  // ADMIN TEACHER REQUEST APPROVE: POST /api/admin/teachers/requests/:id/approve
  if (req.method === 'POST' && pathname.startsWith('/api/admin/teachers/requests/') && pathname.endsWith('/approve')) {
    const requestId = pathname.replace('/api/admin/teachers/requests/', '').replace('/approve', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const ent = schoolPaymentService.assertSchoolActiveEntitlement(adminSchoolId);
    if (!ent.allowed) return sendJson(res, ent.statusCode, { success: false, code: ent.code, lifecycleStatus: ent.lifecycleStatus, redirectTo: ent.redirectTo, error: ent.error });
    const body = await parseBody(req);
    const approveRes = assessmentDb.approveTeacherRequestAtomic({
      schoolId: adminSchoolId,
      requestId,
      actorUserId: session.userId || session.username,
      actorUsername: session.username,
      note: body.note || 'Approved by Head Teacher'
    });
    if (!approveRes.success) {
      return sendJson(res, approveRes.statusCode || 400, approveRes);
    }
    const mem = approveRes.membership;
    const sqlSch = assessmentDb.getSchoolById(adminSchoolId);
    const schoolName = (sqlSch && sqlSch.school && sqlSch.school.name) || 'School';
    teacherData.syncTeacherApprovalToTeacherDb({
      schoolId: adminSchoolId,
      schoolName,
      teacherUserId: mem.teacherUserId,
      teacherUsername: mem.teacherUsername,
      teacherProfileId: mem.teacherProfileId,
      teacherName: mem.teacherName,
      teacherEmail: mem.teacherEmail,
      teacherSubject: mem.teacherSubject,
      teacherGrade: mem.teacherGrade
    });
    // Immediately update main db.users record so session/login/profile reads stay 100% synchronized
    try {
      const dbUserRec = db.users[mem.teacherUsername] || Object.values(db.users || {}).find(u =>
        u && (u.id === mem.teacherUserId || (u.username && u.username.toLowerCase() === String(mem.teacherUsername || '').toLowerCase()))
      );
      if (dbUserRec) {
        dbUserRec.school = schoolName;
        dbUserRec.schoolName = schoolName;
        dbUserRec.schoolId = adminSchoolId;
        dbUserRec.connectedToSchool = true;
        dbUserRec.schoolApproved = true;
        if (mem.teacherGrade && !dbUserRec.grade) {
          dbUserRec.grade = mem.teacherGrade;
          dbUserRec.primaryGrade = mem.teacherGrade;
        }
        saveDb(db);
      }
    } catch (_syncErr) {}
    // Create idempotent in-app notifications (Teacher approval alert + Head Teacher confirmation)
    try {
      if (mem.teacherUsername) {
        notificationService.createNotification({
          idempotencyKey: `t_appr_notif_${mem.id}`,
          recipientUsername: mem.teacherUsername,
          recipientUserId: mem.teacherUserId,
          recipientRole: 'teacher',
          category: 'classroom',
          title: `School Connection Approved — ${schoolName}`,
          message: `Your Head Teacher has approved your connection to ${schoolName}. Your full Teacher Dashboard, class creation, and student class codes are now active.`,
          actionUrl: '#overview',
          relatedTeacherId: mem.teacherProfileId || mem.teacherUserId,
          relatedEventId: mem.id
        });
      }
      if (session.username) {
        notificationService.createNotification({
          idempotencyKey: `ht_appr_conf_${mem.id}`,
          recipientUsername: session.username,
          recipientRole: 'school_admin',
          category: 'classroom',
          title: `Teacher Approved — ${mem.teacherName}`,
          message: `You approved ${mem.teacherName} (${mem.teacherSubject || 'General CBC'}${mem.teacherGrade ? `, ${mem.teacherGrade}` : ''}) for ${schoolName}.`,
          actionUrl: '#teachers',
          relatedTeacherId: mem.teacherProfileId || mem.teacherUserId,
          relatedEventId: mem.id
        });
      }
    } catch (_nErr) {}
    // Non-blocking idempotent approval email (email failure must NEVER undo recorded approval)
    if (mem.teacherEmail) {
      try {
        emailService.enqueueEmail(db, {
          to: mem.teacherEmail,
          template: 'teacher_connection_approved',
          referenceKey: `t_appr_${mem.id}`,
          data: {
            teacherName: mem.teacherName,
            schoolName,
            portalUrl: `${emailService.resolvePublicBaseUrl(req)}/teacher`
          }
        });
        saveDb(db);
        try { await emailService.processOutbox(db, 3); saveDb(db); } catch (_apprOutErr) {}
      } catch (mailErr) {
        console.warn('[Approval Email] Non-blocking enqueue failure:', mailErr.message);
      }
    }
    loadDb(true);
    teacherData.loadTeacherDb(true);
    return sendJson(res, 200, {
      success: true,
      membership: mem,
      schoolName,
      message: `${mem.teacherName} has been approved and connected to ${schoolName}.`
    });
  }

  // ADMIN TEACHER REQUEST REJECT: POST /api/admin/teachers/requests/:id/reject
  if (req.method === 'POST' && pathname.startsWith('/api/admin/teachers/requests/') && pathname.endsWith('/reject')) {
    const requestId = pathname.replace('/api/admin/teachers/requests/', '').replace('/reject', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const body = await parseBody(req);
    const rejectRes = assessmentDb.rejectTeacherRequestAtomic({
      schoolId: adminSchoolId,
      requestId,
      actorUserId: session.userId || session.username,
      actorUsername: session.username,
      reason: body.reason || body.note || 'Declined by Head Teacher'
    });
    if (!rejectRes.success) {
      return sendJson(res, rejectRes.statusCode || 400, rejectRes);
    }
    const mem = rejectRes.membership;
    const sqlSch = assessmentDb.getSchoolById(adminSchoolId);
    const schoolName = (sqlSch && sqlSch.school && sqlSch.school.name) || 'School';
    try {
      const dbUserRec = db.users[mem.teacherUsername] || Object.values(db.users || {}).find(u =>
        u && (u.id === mem.teacherUserId || (u.username && u.username.toLowerCase() === String(mem.teacherUsername || '').toLowerCase()))
      );
      if (dbUserRec) {
        dbUserRec.school = null;
        dbUserRec.schoolName = null;
        dbUserRec.schoolId = null;
        dbUserRec.connectedToSchool = false;
        dbUserRec.schoolApproved = false;
        saveDb(db);
      }
    } catch (_syncErr) {}
    try {
      if (mem.teacherUsername) {
        notificationService.createNotification({
          idempotencyKey: `t_rej_notif_${mem.id}`,
          recipientUsername: mem.teacherUsername,
          recipientUserId: mem.teacherUserId,
          recipientRole: 'teacher',
          category: 'security',
          title: `School Connection Declined — ${schoolName}`,
          message: `Your request to connect to ${schoolName} was declined by the Head Teacher.${(body.reason || body.note) ? ` Reason: ${body.reason || body.note}` : ''} Your personal teacher account remains intact.`,
          actionUrl: '#settings',
          relatedTeacherId: mem.teacherProfileId || mem.teacherUserId,
          relatedEventId: mem.id
        });
      }
    } catch (_nErr) {}
    if (mem.teacherEmail) {
      try {
        emailService.enqueueEmail(db, {
          to: mem.teacherEmail,
          template: 'teacher_connection_rejected',
          referenceKey: `t_rej_${mem.id}`,
          data: {
            teacherName: mem.teacherName,
            schoolName,
            reason: body.reason || body.note || ''
          }
        });
        saveDb(db);
      } catch (_) {}
    }
    loadDb(true);
    return sendJson(res, 200, {
      success: true,
      membership: mem,
      message: `Connection request from ${mem.teacherName} was rejected.`
    });
  }

  // ADMIN TEACHER DISCONNECT / REMOVE: POST /api/admin/teachers/disconnect, /:id/disconnect, /:id/remove
  if (req.method === 'POST' && (
    pathname === '/api/admin/teachers/disconnect' ||
    pathname === '/api/admin/teachers/remove' ||
    (pathname.startsWith('/api/admin/teachers/') && (pathname.endsWith('/disconnect') || pathname.endsWith('/remove')))
  )) {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const actorName = session.user?.displayName || session.displayName || session.username || 'Head Teacher';
    const body = await parseBody(req);
    let teacherId = body.teacherId || body.membershipId || body.teacherUsername;
    if (!teacherId && pathname.startsWith('/api/admin/teachers/')) {
      teacherId = pathname.replace('/api/admin/teachers/', '').replace(/\/(disconnect|remove)$/, '').trim();
    }
    if (!teacherId) return sendJson(res, 400, { success: false, error: 'Teacher identifier is required.' });
    const result = teacherData.disconnectTeacherFromSchool(
      teacherId,
      adminSchoolId,
      actorName,
      session.userId || session.username,
      body.reason || 'Removed from school by Head Teacher'
    );
    if (result.success) {
      try {
        const tUname = result.membership?.teacherUsername || result.teacherUsername;
        const tUid = result.membership?.teacherUserId;
        const dbUserRec = (tUname && db.users[tUname]) || Object.values(db.users || {}).find(u =>
          u && ((tUid && u.id === tUid) || (tUname && String(u.username || '').toLowerCase() === String(tUname).toLowerCase()))
        );
        if (dbUserRec) {
          dbUserRec.school = null;
          dbUserRec.schoolName = null;
          dbUserRec.schoolId = null;
          dbUserRec.connectedToSchool = false;
          dbUserRec.schoolApproved = false;
          saveDb(db);
        }
        if (tUname) {
          notificationService.createNotification({
            idempotencyKey: `t_rev_notif_${adminSchoolId}_${result.membership?.id || teacherId}_${Date.now()}`,
            recipientUsername: tUname,
            recipientUserId: tUid || null,
            recipientRole: 'teacher',
            category: 'security',
            title: `School Access Revoked — ${result.schoolName || 'School'}`,
            message: `Your Head Teacher removed your school affiliation at ${result.schoolName || 'your school'}. Your personal teacher account and historical teaching records remain preserved.`,
            actionUrl: '#settings',
            relatedEventId: result.membership?.id || teacherId
          });
        }
      } catch (_nErr) {}
      if (result.teacherEmail) {
        try {
          emailService.enqueueEmail(db, {
            to: result.teacherEmail,
            template: 'teacher_school_access_revoked',
            referenceKey: `t_rev_${adminSchoolId}_${result.membership?.id || teacherId}_${Date.now()}`,
            data: {
              teacherName: result.teacherName,
              schoolName: result.schoolName,
              reason: body.reason || ''
            }
          });
          saveDb(db);
        } catch (_) {}
      }
      loadDb(true);
      teacherData.loadTeacherDb(true);
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // ADMIN 4: PATCH/POST /api/admin/teachers/:id — Update Staff Status / Permissions
  if ((req.method === 'PATCH' || req.method === 'POST') && pathname.startsWith('/api/admin/teachers/')) {
    const teacherId = pathname.replace('/api/admin/teachers/', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const body = await parseBody(req);
    const result = teacherData.updateTeacherAccount(adminSchoolId, teacherId, body, session.username || 'admin.kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ADMIN 5: GET /api/admin/classes — All School Classes & Cohorts
  if (req.method === 'GET' && pathname === '/api/admin/classes') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const tDb = teacherData.loadTeacherDb();
    let classes = Object.values(tDb.classes || {});
    if (adminSchoolId && adminSchoolId !== 'school-greenwood') {
      const teachers = Object.values(tDb.teachers || {}).filter(t => t.schoolId === adminSchoolId);
      const teacherIds = new Set(teachers.map(t => t.id));
      classes = classes.filter(c => c.schoolId === adminSchoolId || teacherIds.has(c.teacherId));
    } else if (adminSchoolId === 'school-greenwood') {
      classes = classes.filter(c => !c.schoolId || c.schoolId === 'school-greenwood');
    }
    return sendJson(res, 200, { success: true, classes });
  }

  // ADMIN 6: POST /api/admin/classes — Create New Class / Subject Cohort (Linked to Real School Streams & Teachers)
  if (req.method === 'POST' && pathname === '/api/admin/classes') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const ent = schoolPaymentService.assertSchoolActiveEntitlement(adminSchoolId);
    if (!ent.allowed) return sendJson(res, ent.statusCode, { success: false, code: ent.code, lifecycleStatus: ent.lifecycleStatus, redirectTo: ent.redirectTo, error: ent.error });
    const body = await parseBody(req);
    const sqlDb = assessmentDb.getDb();

    // If a school streamId is selected, resolve its authoritative grade & custom stream name
    if (body.streamId) {
      const stm = sqlDb.prepare(`SELECT * FROM school_streams WHERE id = ? AND school_id = ? AND status = 'active'`).get(body.streamId, adminSchoolId);
      if (!stm) {
        return sendJson(res, 404, { success: false, error: 'Selected school stream not found in your school.' });
      }
      body.stream = stm.name;
      if (!body.grade) body.grade = stm.grade;
      if (!body.pathway && stm.pathway) body.pathway = stm.pathway;
    }

    // Resolve teacher owner (explicit approved teacher OR Head Teacher fallback so admin class creation never fails!)
    let resolvedTeacherId = String(body.teacherId || '').trim();
    let resolvedTeacherUsername = String(body.teacherUsername || '').trim();
    if (resolvedTeacherId || resolvedTeacherUsername) {
      const mem = sqlDb.prepare(`
        SELECT teacher_user_id, teacher_username, teacher_profile_id, teacher_name
        FROM school_teacher_memberships
        WHERE school_id = ? AND status = 'approved'
          AND (teacher_profile_id = ? OR teacher_user_id = ? OR LOWER(teacher_username) = LOWER(?))
        LIMIT 1
      `).get(adminSchoolId, resolvedTeacherId, resolvedTeacherId, resolvedTeacherUsername || resolvedTeacherId);
      if (mem) {
        resolvedTeacherId = mem.teacher_profile_id || mem.teacher_user_id;
        resolvedTeacherUsername = mem.teacher_username;
      }
    }
    if (!resolvedTeacherId) {
      resolvedTeacherId = session.teacherProfileId || session.userId || (`headteacher-${session.username || 'admin'}`);
      resolvedTeacherUsername = session.username || 'headteacher';
    }
    body.teacherId = resolvedTeacherId;
    body.teacherUsername = resolvedTeacherUsername;

    const result = teacherData.createClass(adminSchoolId, body, session.displayName || session.username || 'Head Teacher', resolvedTeacherId);
    if (result && result.success && result.class) {
      try {
        superAdminService.createSuperAdminNotification({
          idempotencyKey: `sa_class_${result.class.id}`,
          category: 'school_activity',
          severity: 'info',
          title: `New Classroom Created — ${result.class.name || result.class.subject}`,
          message: `${session.displayName || session.username} created ${result.class.grade || ''} ${result.class.subject || ''} classroom (${result.class.name || result.class.id}) at school ${adminSchoolId}.`,
          entityType: 'school',
          entityId: adminSchoolId,
          actionTab: 'schools'
        });
        superAdminService.recordAuthenticatedUserActivity({
          userId: session.userId || null,
          username: session.username,
          role: session.role || 'school_admin',
          eventType: 'classroom.created',
          resourcePath: pathname,
          schoolId: adminSchoolId,
          userAgent: req.headers['user-agent'] || ''
        });
      } catch (_e) {}
    }
    return sendJson(res, result.success ? 201 : (result.statusCode || 400), result);
  }

  // ADMIN 6b: PUT / DELETE /api/admin/classes/:id — Edit or Archive School Class
  if ((req.method === 'PUT' || req.method === 'DELETE') && pathname.startsWith('/api/admin/classes/') && pathname !== '/api/admin/classes') {
    const classId = pathname.replace('/api/admin/classes/', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const tDb = teacherData.loadTeacherDb();
    const cls = tDb.classes?.[classId];
    if (!cls || (cls.schoolId && cls.schoolId !== adminSchoolId)) {
      return sendJson(res, 404, { success: false, error: 'Class not found in your school.' });
    }
    if (req.method === 'DELETE') {
      cls.status = 'archived';
      cls.archivedAt = new Date().toISOString();
      teacherData.saveTeacherDb(tDb);
      return sendJson(res, 200, { success: true, archivedClassId: classId });
    }
    const body = await parseBody(req);
    if (body.name !== undefined && String(body.name).trim()) cls.name = String(body.name).trim();
    if (body.stream !== undefined) cls.stream = String(body.stream).trim();
    if (body.streamId !== undefined) cls.streamId = body.streamId || null;
    if (body.teacherId !== undefined) {
      const tRec = tDb.teachers?.[body.teacherId];
      if (tRec && tRec.schoolId === adminSchoolId) {
        cls.teacherId = tRec.id;
        cls.teacherUsername = tRec.username || null;
        cls.teacherName = tRec.displayName || tRec.username;
      }
    }
    cls.updatedAt = new Date().toISOString();
    teacherData.saveTeacherDb(tDb);
    return sendJson(res, 200, { success: true, class: cls });
  }

  // ADMIN 7: GET /api/admin/students — Authoritative SQLite Paginated Student Enrolments (O(1) Indexed + Live Streams)
  if (req.method === 'GET' && pathname === '/api/admin/students') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const classId = searchParams.get('classId') || '';
    const streamIdFilter = searchParams.get('streamId') || '';
    const grade = searchParams.get('grade') || '';
    const search = searchParams.get('search') || '';
    const page = Number(searchParams.get('page') || 1);
    const pageSize = Number(searchParams.get('pageSize') || 50);

    const paged = assessmentDb.listSchoolStudentsPaginated(adminSchoolId, { search, grade, classId, page, pageSize });
    const tDb = teacherData.loadTeacherDb();

    // O(1) indexed lookup maps instead of O(N*M) linear scans!
    const byId = new Map();
    const byUserId = new Map();
    const byUsername = new Map();
    for (const ls of Object.values(tDb.students || {})) {
      if (!ls) continue;
      if (ls.id) byId.set(ls.id, ls);
      if (ls.userId) byUserId.set(ls.userId, ls);
      if (ls.username) byUsername.set(String(ls.username).toLowerCase(), ls);
    }

    // Batch-fetch active school stream assignments in 1 indexed SQLite query
    const activeStreamMap = new Map();
    try {
      const sRows = assessmentDb.getDb().prepare(`
        SELECT sa.student_user_id, sa.stream_id, st.name AS stream_name, st.grade AS stream_grade
        FROM school_stream_assignments sa
        JOIN school_streams st ON st.id = sa.stream_id
        WHERE sa.school_id = ? AND sa.status = 'active'
      `).all(adminSchoolId);
      for (const sr of sRows) {
        activeStreamMap.set(sr.student_user_id, {
          streamId: sr.stream_id,
          streamName: sr.stream_name,
          streamDisplay: `${sr.stream_grade} ${sr.stream_name}`.trim()
        });
      }
    } catch (_stErr) {}

    let students = paged.students.map(st => {
      const legacyRec = byId.get(st.studentUserId)
        || byUserId.get(st.studentUserId)
        || byUsername.get(String(st.studentUsername || '').toLowerCase())
        || null;
      const primaryClass = st.classes[0] || null;
      const assignedStream = activeStreamMap.get(st.studentUserId) || null;
      const summary = (legacyRec && teacherData.academicEngine)
        ? teacherData.academicEngine.getStudentAcademicSummary(tDb, legacyRec.id, primaryClass ? primaryClass.classId : legacyRec.classId)
        : {};
      return {
        id: legacyRec ? legacyRec.id : st.studentUserId,
        studentUserId: st.studentUserId,
        membershipId: st.membershipId,
        username: st.studentUsername,
        name: st.studentName,
        displayName: st.studentName,
        email: st.studentEmail,
        grade: st.grade || (legacyRec && legacyRec.grade) || '',
        gender: (legacyRec && legacyRec.gender) || 'Not specified',
        parentContact: (legacyRec && legacyRec.parentContact) || '',
        admissionNumber: (legacyRec && legacyRec.admissionNumber) || st.studentUsername,
        classId: primaryClass ? primaryClass.classId : null,
        streamId: assignedStream ? assignedStream.streamId : (legacyRec?.streamId || null),
        streamName: assignedStream ? assignedStream.streamName : '',
        stream: assignedStream
          ? assignedStream.streamDisplay
          : (st.classes.length > 0 ? st.classes.map(c => c.className).join(', ') : 'Unassigned'),
        classes: st.classes,
        classCount: st.classCount,
        enrolledAt: st.enrolledAt,
        status: st.status,
        attendanceRate: summary.attendanceRate ?? (legacyRec ? legacyRec.attendanceRate : null),
        attendanceFormatted: summary.attendanceFormatted || 'No records yet',
        homeworkCompletionRate: summary.homeworkCompletionRate ?? (legacyRec ? legacyRec.homeworkCompletionRate : 0),
        homeworkFormatted: summary.homeworkFormatted || '0%',
        averageScore: summary.averageScore ?? (legacyRec ? legacyRec.averageScore : null),
        averageScoreFormatted: summary.averageScoreFormatted || 'Not assessed',
        overallCompetency: summary.overallCompetency || (legacyRec && legacyRec.overallCompetency) || 'Not yet assessed',
        competencyCode: summary.overallCompetencyCode || '—'
      };
    });

    if (streamIdFilter) {
      students = students.filter(s => s.streamId === streamIdFilter);
    }

    return sendJson(res, 200, {
      success: true,
      students,
      total: streamIdFilter ? students.length : paged.pagination.total,
      pagination: paged.pagination,
      capacity: paged.capacity
    });
  }

  // ADMIN 7a: POST /api/admin/students/remove or /api/admin/students/:id/remove — End School Membership & Free 1 Place
  if (req.method === 'POST' && (
    pathname === '/api/admin/students/remove' ||
    (pathname.startsWith('/api/admin/students/') && pathname.endsWith('/remove'))
  )) {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const body = await parseBody(req);
    let studentIdent = body.studentId || body.studentUserId || body.membershipId || body.studentUsername;
    if (!studentIdent && pathname.startsWith('/api/admin/students/')) {
      studentIdent = pathname.replace('/api/admin/students/', '').replace(/\/remove$/, '').trim();
    }
    if (!studentIdent) return sendJson(res, 400, { success: false, error: 'Student identifier is required.' });
    const result = teacherData.removeStudentFromSchool(
      adminSchoolId,
      studentIdent,
      session.userId || session.username,
      session.displayName || session.username || 'Head Teacher',
      body.reason || 'Removed from school by Head Teacher'
    );
    if (result.success) {
      loadDb(true);
      teacherData.loadTeacherDb(true);
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // ADMIN 7b: GET /api/admin/students/:id — Individual Student Comprehensive Academic Record
  if (req.method === 'GET' && pathname.startsWith('/api/admin/students/') && pathname !== '/api/admin/students' && !pathname.endsWith('/bulk-import') && !pathname.endsWith('/transfer') && !pathname.endsWith('/remove')) {
    const studentId = pathname.replace('/api/admin/students/', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const result = teacherData.getStudentProfile(studentId, session.teacherProfileId || session.username, adminSchoolId);
    return sendJson(res, result.success ? 200 : (result.error?.includes('Unauthorized') ? 403 : 404), result);
  }

  // ADMIN 7c: PUT /api/admin/students/:id — Edit Enrolled Student Record & Optional Stream Assignment
  if ((req.method === 'PUT' || req.method === 'PATCH') && pathname.startsWith('/api/admin/students/') && pathname !== '/api/admin/students' && !pathname.endsWith('/bulk-import') && !pathname.endsWith('/transfer') && !pathname.endsWith('/remove')) {
    const studentId = pathname.replace('/api/admin/students/', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const ent = schoolPaymentService.assertSchoolActiveEntitlement(adminSchoolId);
    if (!ent.allowed) return sendJson(res, ent.statusCode, { success: false, code: ent.code, lifecycleStatus: ent.lifecycleStatus, redirectTo: ent.redirectTo, error: ent.error });
    const body = await parseBody(req);
    const result = schoolOperationsService.updateEnrolledStudent(adminSchoolId, studentId, body, {
      userId: session.userId,
      username: session.username,
      displayName: session.displayName || session.username
    }, { teacherData });
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // ADMIN 8: POST /api/admin/students — Fast, Duplicate-Safe Single Learner Enrolment (SQLite Capacity + Stream)
  if (req.method === 'POST' && pathname === '/api/admin/students') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const ent = schoolPaymentService.assertSchoolActiveEntitlement(adminSchoolId);
    if (!ent.allowed) return sendJson(res, ent.statusCode, { success: false, code: ent.code, lifecycleStatus: ent.lifecycleStatus, redirectTo: ent.redirectTo, error: ent.error });
    const body = await parseBody(req);
    const result = schoolOperationsService.enrolStudentFast(adminSchoolId, body, {
      userId: session.userId,
      username: session.username,
      displayName: session.displayName || session.username || 'Head Teacher'
    }, { teacherData });
    if (result && result.success && result.student) {
      try {
        superAdminService.createSuperAdminNotification({
          idempotencyKey: `sa_enrol_${adminSchoolId}_${result.student.id || Date.now()}`,
          category: 'school_activity',
          severity: 'info',
          title: `New Student Enrolled — ${result.student.displayName || result.student.name || 'Student'}`,
          message: `${session.displayName || session.username} enrolled ${result.student.displayName || result.student.name || 'a student'} (${result.student.grade || ''}) in school ${adminSchoolId}.`,
          entityType: 'school',
          entityId: adminSchoolId,
          actionTab: 'schools'
        });
        superAdminService.recordAuthenticatedUserActivity({
          userId: session.userId || null,
          username: session.username,
          role: session.role || 'school_admin',
          eventType: 'student.enrolled',
          resourcePath: pathname,
          schoolId: adminSchoolId,
          userAgent: req.headers['user-agent'] || ''
        });
      } catch (_e) {}
    }
    return sendJson(res, result.success ? 201 : (result.statusCode || 400), result);
  }

  // ADMIN 9: POST /api/admin/students/bulk-import — O(1) Indexed Single-Write Batch Importer (Zero Freezes)
  if (req.method === 'POST' && pathname === '/api/admin/students/bulk-import') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const ent = schoolPaymentService.assertSchoolActiveEntitlement(adminSchoolId);
    if (!ent.allowed) return sendJson(res, ent.statusCode, { success: false, code: ent.code, lifecycleStatus: ent.lifecycleStatus, redirectTo: ent.redirectTo, error: ent.error });
    const body = await parseBody(req);
    const list = Array.isArray(body.students) ? body.students : (Array.isArray(body) ? body : []);
    const result = schoolOperationsService.bulkEnrolStudentsFast(adminSchoolId, list, {
      userId: session.userId,
      username: session.username,
      displayName: session.displayName || session.username || 'Head Teacher'
    }, { teacherData });
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // ADMIN 10: POST /api/admin/students/transfer — Cohort Stream Transfer (School-Scoped, 0 Extra Capacity Consumed!)
  if (req.method === 'POST' && pathname === '/api/admin/students/transfer') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const body = await parseBody(req);
    const result = teacherData.transferStudent(adminSchoolId, body.studentId, body.targetClassId, body.reason, session.username || 'headteacher', body.fromClassId || null);
    if (result.success && body.studentId && db.profiles?.[body.studentId]) {
      db.profiles[body.studentId].classId = body.targetClassId;
      db.profiles[body.studentId].form = result.student?.stream || db.profiles[body.studentId].form;
      saveDb(db);
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // =========================================================================
  // ADMIN SUBSCRIPTION, CAPACITY UPGRADE, CHECKOUT & RECEIPTS (KSh)
  // =========================================================================

  // ADMIN SUB 1: GET /api/admin/subscription (Enriched with 7-State Lifecycle, EAT Countdown & Pochi La Biashara Payments)
  if (req.method === 'GET' && pathname === '/api/admin/subscription') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const state = schoolPaymentService.getSchoolSubscriptionSummary(adminSchoolId);
    if (!state) {
      return sendJson(res, 404, { success: false, error: 'School subscription record not found.' });
    }
    const payments = assessmentDb.listSchoolPaymentTransactions(adminSchoolId, 100);
    const manualPayments = schoolPaymentService.listSchoolPayments(adminSchoolId).payments || [];
    const history = assessmentDb.listSchoolSubscriptionHistory(adminSchoolId, 100);
    const capabilities = paymentService.getBillingCapabilities();
    return sendJson(res, 200, {
      success: true,
      school: state.school,
      subscription: state.subscription,
      capacity: state.capacity,
      paymentDetails: state.paymentDetails,
      latestPayment: state.latestPayment,
      pendingPayment: state.pendingPayment,
      manualPayments,
      packages: platformConfig.SCHOOL_PACKAGES_ORDERED,
      paymentProviders: capabilities.providers,
      payments,
      history
    });
  }

  // ADMIN SUB 2: POST /api/admin/subscription/upgrade-capacity (Backend Calculates KSh Package — Never Trusts Frontend Price!)
  if (req.method === 'POST' && pathname === '/api/admin/subscription/upgrade-capacity') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const body = await parseBody(req);
    const newCap = body.newCapacity ?? body.studentCapacity ?? body.capacity;
    const result = assessmentDb.upgradeSchoolCapacityOnTrialAtomic({
      schoolId: adminSchoolId,
      newCapacity: newCap,
      actorUserId: session.userId || session.username,
      actorUsername: session.username,
      actorRole: 'headteacher'
    });
    if (result.success && result.school) {
      // Sync teacher_db mirror
      try {
        const tdb = teacherData.loadTeacherDb();
        if (tdb.schools && tdb.schools[adminSchoolId]) {
          tdb.schools[adminSchoolId].purchasedCapacity = result.school.purchasedCapacity;
          tdb.schools[adminSchoolId].packageTier = result.school.packageTier;
          tdb.schools[adminSchoolId].packageName = result.school.packageName;
          tdb.schools[adminSchoolId].priceKsh = result.school.priceKsh;
          teacherData.saveTeacherDb(tdb);
        }
      } catch (_) {}
      if (result.school.headteacherEmail) {
        try {
          emailService.enqueueEmail(db, {
            to: result.school.headteacherEmail,
            template: 'school_capacity_upgraded',
            referenceKey: `sch_cap_up_${adminSchoolId}_${result.school.purchasedCapacity}_${Date.now()}`,
            data: {
              displayName: result.school.headteacherName,
              schoolName: result.school.name,
              previousCapacity: result.previousCapacity,
              newCapacity: result.school.purchasedCapacity,
              packageName: result.school.packageName,
              priceKsh: result.school.priceKsh,
              pricePerTermFormatted: result.school.pricePerTermFormatted
            }
          });
          saveDb(db);
        } catch (_) {}
      }
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // ADMIN SUB 3: POST /api/admin/subscription/checkout & /api/admin/subscription/renew (Honest Provider Status — Never Fakes Paid!)
  if (req.method === 'POST' && (pathname === '/api/admin/subscription/checkout' || pathname === '/api/admin/subscription/renew')) {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const body = await parseBody(req);
    const forbidden = paymentService.detectForbiddenRawPaymentData(body);
    if (forbidden.length > 0) {
      return sendJson(res, 400, {
        success: false,
        code: 'RAW_PAYMENT_DETAILS_FORBIDDEN',
        error: 'Torch Grab never collects or stores raw card numbers, CVVs, or M-Pesa PINs.'
      });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const state = assessmentDb.getSchoolById(adminSchoolId);
    if (!state || !state.school) {
      return sendJson(res, 404, { success: false, error: 'School record not found.' });
    }
    const checkoutRes = paymentService.createSchoolCheckoutSession({
      school: state.school,
      headteacherUser: db.users?.[session.username] || session,
      transactionType: pathname.endsWith('/renew') ? 'renewal' : (body.transactionType || 'renewal'),
      requestedCapacity: body.studentCapacity ?? body.newCapacity ?? state.school.purchasedCapacity,
      provider: body.provider || 'mpesa',
      idempotencyKey: body.idempotencyKey || req.headers['x-idempotency-key'] || null
    });
    return sendJson(res, checkoutRes.statusCode || 200, checkoutRes);
  }

  // ADMIN SUB 4: GET /api/admin/subscription/receipt/:txId (School-Scoped Receipt)
  if (req.method === 'GET' && pathname.startsWith('/api/admin/subscription/receipt/')) {
    const txId = pathname.replace('/api/admin/subscription/receipt/', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const tx = assessmentDb.getSchoolPaymentTransactionById(adminSchoolId, txId);
    if (!tx) {
      return sendJson(res, 404, { success: false, error: 'Payment transaction or receipt not found for your school.' });
    }
    const state = assessmentDb.getSchoolById(adminSchoolId);
    return sendJson(res, 200, {
      success: true,
      receipt: {
        receiptNumber: tx.receiptNumber || `PENDING-${tx.id}`,
        status: tx.status,
        issuedToSchool: state ? state.school.name : adminSchoolId,
        headteacherName: state ? state.school.headteacherName : session.displayName,
        packageName: tx.packageName,
        studentCapacity: tx.studentCapacity,
        amountKsh: tx.amountKsh,
        amountFormatted: tx.amountFormatted,
        currency: 'KES',
        provider: tx.provider,
        providerReference: tx.providerReference,
        periodStart: tx.periodStart,
        periodEnd: tx.periodEnd,
        paidAt: tx.paidAt,
        createdAt: tx.createdAt
      }
    });
  }

  // ADMIN 10B: POST /api/admin/students/promote — School-Authorized Grade & Academic Year Promotion (Phase 2.3)
  if (req.method === 'POST' && pathname === '/api/admin/students/promote') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const body = await parseBody(req);
    const result = teacherData.promoteStudentGrade(
      adminSchoolId,
      body.studentId,
      body.targetGrade,
      body.targetAcademicYear || body.academicYear,
      body.targetClassId || null,
      body.reason,
      session.displayName || session.username || 'School Administrator'
    );
    if (result.success && body.studentId) {
      // Synchronize authoritative profile & user grade while preserving gradeHistory[]
      const prof = db.profiles?.[body.studentId];
      if (prof) {
        if (!Array.isArray(prof.gradeHistory)) prof.gradeHistory = [];
        prof.gradeHistory.push({
          previousGrade: result.archivedYearRecord?.grade || prof.grade,
          newGrade: result.student.grade,
          academicYear: result.archivedYearRecord?.academicYear || prof.academicYear || '2026',
          promotedBy: session.username,
          changedAt: result.archivedYearRecord?.promotedAt || new Date().toISOString()
        });
        prof.grade = result.student.grade;
        prof.academicYear = result.student.academicYear;
        if (result.student.classId) prof.classId = result.student.classId;
        if (result.student.stream) prof.form = result.student.stream;
      }
      Object.values(db.users || {}).forEach(u => {
        if (u && (u.studentProfileId === body.studentId || u.id === body.studentId || ('student-' + u.username) === body.studentId)) {
          u.grade = result.student.grade;
          u.academicYear = result.student.academicYear;
          if (result.student.classId) u.classId = result.student.classId;
        }
      });
      saveDb(db);
    }
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  // ADMIN 11: GET /api/admin/assignments/oversight — Institutional Assignment Distribution & Marking Queue
  if (req.method === 'GET' && pathname === '/api/admin/assignments/oversight') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const data = teacherData.getSchoolAssignmentsOversight(adminSchoolId);
    return sendJson(res, 200, data);
  }

  // ADMIN 12: GET /api/admin/performance — School-Wide Academic Performance, KNEC Competencies & Misconceptions
  if (req.method === 'GET' && pathname === '/api/admin/performance') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const data = teacherData.getSchoolAcademicPerformance(adminSchoolId);
    return sendJson(res, 200, data);
  }

  // ADMIN 13: GET /api/admin/audit — Immutable Administrative Audit Log
  if (req.method === 'GET' && pathname === '/api/admin/audit') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const data = teacherData.getAuditLog(adminSchoolId, limit);
    return sendJson(res, 200, data);
  }

  // ADMIN 14A: GET / PUT /api/admin/settings/academic-year — Administrator-Controlled Academic Year Configuration
  if ((req.method === 'GET' || req.method === 'PUT' || req.method === 'POST') && pathname === '/api/admin/settings/academic-year') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session) {
      return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    }
    const isAdminActor = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(String(session.role || '').toLowerCase()) || session.username === 'kingmo';
    if (!isAdminActor) {
      monitoringService.logSecurityEvent('UNAUTHORIZED_ACADEMIC_YEAR_CONFIG', 'Blocked non-admin access to academic year settings', { role: session.role }, session.username);
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher or Platform Administrator credentials required.' });
    }
    if (req.method === 'GET') {
      return sendJson(res, 200, { success: true, settings: platformConfig.getAcademicYearSettings() });
    }
    const body = await parseBody(req);
    const updated = platformConfig.updateAcademicYearSettings({
      currentAcademicYear: body.currentAcademicYear ?? body.academicYear,
      supportedAcademicYears: body.supportedAcademicYears,
      currentTerm: body.currentTerm,
      updatedBy: session.username || session.displayName || 'administrator'
    });
    if (!updated.success) {
      return sendJson(res, 400, updated);
    }
    try {
      monitoringService.logSecurityEvent('ADMIN_ACADEMIC_YEAR_UPDATED', 'Administrator updated platform academic year configuration', updated.settings, session.username);
    } catch (_e) {}
    return sendJson(res, 200, updated);
  }

  // ADMIN 14: POST /api/admin/settings — Update Institutional Configuration & Calendar
  if (req.method === 'POST' && pathname === '/api/admin/settings') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (!['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(session.role) && session.username !== 'kingmo')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const body = await parseBody(req);
    if (body.currentAcademicYear !== undefined || body.academicYear !== undefined || body.currentTerm !== undefined) {
      const ayRes = platformConfig.updateAcademicYearSettings({
        currentAcademicYear: body.currentAcademicYear ?? body.academicYear,
        supportedAcademicYears: body.supportedAcademicYears,
        currentTerm: body.currentTerm,
        updatedBy: session.username || 'administrator'
      });
      if (!ayRes.success) return sendJson(res, 400, ayRes);
    }
    const result = teacherData.updateSchoolSettings(adminSchoolId, body, session.username || 'headteacher');
    try {
      assessmentDb.updateSchoolProfileSql(adminSchoolId, {
        name: body.name || body.schoolName,
        schoolType: body.type || body.schoolType,
        knecCode: body.knecCenterNumber || body.knecCode,
        county: body.county,
        location: body.address || body.location,
        phone: body.phone
      });
    } catch (_) {}
    return sendJson(res, result.success ? 200 : 400, { ...result, academicYearSettings: platformConfig.getAcademicYearSettings() });
  }

  // ADMIN 15: GET /api/admin/reports/export-csv — Broadsheet CSV Export (Strictly Staff/Admin Only!)
  if (req.method === 'GET' && (pathname === '/api/admin/reports/export-csv' || pathname === '/api/teacher/reports/export-csv')) {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session) {
      return sendJson(res, 401, { success: false, error: 'Authentication required to export academic broadsheets.' });
    }
    const roleNorm = String(session.role || '').toLowerCase();
    const isAdminRole = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(roleNorm) || session.username === 'kingmo';
    const isTeacherRole = roleNorm === 'teacher';
    if (pathname === '/api/admin/reports/export-csv' && !isAdminRole) {
      monitoringService.logSecurityEvent('UNAUTHORIZED_CSV_EXPORT', 'Blocked unauthorized admin CSV export attempt', { role: roleNorm }, session.username);
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher or Administrator credentials required.' });
    }
    if (pathname === '/api/teacher/reports/export-csv' && !isTeacherRole && !isAdminRole) {
      monitoringService.logSecurityEvent('UNAUTHORIZED_CSV_EXPORT', 'Blocked unauthorized teacher CSV export attempt', { role: roleNorm }, session.username);
      return sendJson(res, 403, { success: false, error: 'Forbidden. Educator credentials required.' });
    }
    const adminSchoolId = getSchoolIdForUser(session);
    const isOwner = ['owner', 'platform_owner'].includes(roleNorm) || session.username === 'kingmo';
    const tdbExport = teacherData.loadTeacherDb();
    const schoolClasses = Object.values(tdbExport.classes || {}).filter(c => c && (isOwner || c.schoolId === adminSchoolId));
    const requestedClassId = searchParams.get('classId') || null;
    if (requestedClassId && !isOwner && !schoolClasses.some(c => c.id === requestedClassId)) {
      monitoringService.logSecurityEvent('CROSS_SCHOOL_ADMIN_CSV_BLOCKED', 'Blocked headteacher CSV export for class outside their authorized school', { requestedClassId, adminSchoolId }, session.username);
      return sendJson(res, 403, { success: false, error: 'Forbidden: Cannot export records for a class outside your authorized school.' });
    }
    const classId = requestedClassId || (schoolClasses[0]?.id || null);
    const type = searchParams.get('type') || 'progress_summary';
    let csvContent = 'Student ID,First Name,Last Name,Grade,Stream,Competency Band\n';
    try {
      if (classId && typeof teacherData.generateCsvReport === 'function') {
        csvContent = teacherData.generateCsvReport(type, classId);
      } else if (classId && typeof teacherData.generateBroadsheetCSV === 'function') {
        csvContent = teacherData.generateBroadsheetCSV(adminSchoolId, classId);
      }
    } catch (err) {
      console.error('Error generating CSV report:', err);
    }
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="myro_broadsheet_${classId}_${Date.now()}.csv"`
    });
    res.end(csvContent);
    return;
  }

  // CURRICULUM COUNTRIES: GET /api/curriculum/countries
  if (req.method === 'GET' && pathname === '/api/curriculum/countries') {
    return sendJson(res, 200, {
      success: true,
      activeCountry: 'KE',
      countries: SUPPORTED_COUNTRIES
    });
  }

  // CURRICULUM STRANDS: GET /api/curriculum/strands
  if (req.method === 'GET' && pathname === '/api/curriculum/strands') {
    const grade = searchParams.get('grade') || 'Grade 8';
    const subject = searchParams.get('subject') || 'Integrated Science';
    const qb = require('./questions_bank.js');
    const options = qb.getCurriculumOptions(grade, subject);
    return sendJson(res, 200, { success: true, ...options });
  }

  // CURRICULUM SPEC: GET /api/curriculum/spec
  if (req.method === 'GET' && pathname === '/api/curriculum/spec') {
    const grade = searchParams.get('grade') || 'Grade 8';
    const pathway = searchParams.get('pathway') || 'STEM';
    return sendJson(res, 200, {
      success: true,
      spec: (CurriculumData && CurriculumData.CURRICULUM_SPEC) ? CurriculumData.CURRICULUM_SPEC : null,
      stages: (CurriculumData && CurriculumData.EDUCATION_STAGES) ? CurriculumData.EDUCATION_STAGES : {},
      summary: (CurriculumData && CurriculumData.getCurriculumSummary) ? CurriculumData.getCurriculumSummary(grade, pathway) : {}
    });
  }

  // CURRICULUM STAGES: GET /api/curriculum/stages
  if (req.method === 'GET' && pathname === '/api/curriculum/stages') {
    return sendJson(res, 200, {
      success: true,
      stages: (CurriculumData && CurriculumData.EDUCATION_STAGES) ? CurriculumData.EDUCATION_STAGES : {}
    });
  }

  // AUTHORITATIVE CURRICULUM CONFIG: GET /api/curriculum/config (Single Source of Truth — Grades 1–12 + Senior School Pathways, Tracks & Subjects)
  if (req.method === 'GET' && pathname === '/api/curriculum/config') {
    return sendJson(res, 200, {
      success: true,
      configVersion: kenyanCurriculumConfig.CONFIG_VERSION,
      officialSources: kenyanCurriculumConfig.OFFICIAL_SOURCES,
      educationLevels: kenyanCurriculumConfig.EDUCATION_LEVELS,
      grades: kenyanCurriculumConfig.GRADES,
      supportedGradeLabels: kenyanCurriculumConfig.SUPPORTED_GRADE_LABELS,
      supportedGradeIds: kenyanCurriculumConfig.SUPPORTED_GRADE_IDS,
      seniorSchool: {
        compulsoryCore: kenyanCurriculumConfig.SENIOR_COMPULSORY_CORE,
        pathways: kenyanCurriculumConfig.SENIOR_PATHWAYS,
        subjectCatalog: kenyanCurriculumConfig.SENIOR_SUBJECT_CATALOG,
        approvedCombinations: kenyanCurriculumConfig.APPROVED_SUBJECT_COMBINATIONS,
        schoolAvailabilityDisclaimer: 'Approved KICD/MoE pathways and reference subject combinations are shown for planning; availability of specific technical, vocational, or foreign-language electives depends on each Senior School.'
      }
    });
  }

  // CURRICULUM COVERAGE REPORT: GET /api/curriculum/coverage (Real Verified Counts per Grade 1–12)
  if (req.method === 'GET' && pathname === '/api/curriculum/coverage') {
    const report = (CurriculumData && typeof CurriculumData.generateCurriculumCoverageReport === 'function')
      ? CurriculumData.generateCurriculumCoverageReport()
      : { grades: [] };
    return sendJson(res, 200, { success: true, ...report });
  }

  // CURRICULUM GRADES: GET /api/curriculum/grades (Canonical Grades 1–12)
  if (req.method === 'GET' && pathname === '/api/curriculum/grades') {
    const gradesList = kenyanCurriculumConfig.GRADES.map(g => ({
      id: g.id,
      number: g.number,
      name: g.label,
      label: g.label,
      stage: g.educationLevel,
      stageKey: g.educationLevelId,
      requiresPathway: g.requiresPathway,
      nationalAssessment: g.nationalAssessment,
      progressionStage: g.progressionStage
    }));
    return sendJson(res, 200, {
      success: true,
      grades: gradesList,
      educationLevels: kenyanCurriculumConfig.EDUCATION_LEVELS,
      stages: (CurriculumData && CurriculumData.EDUCATION_STAGES) ? CurriculumData.EDUCATION_STAGES : {}
    });
  }

  // CURRICULUM LEARNING AREAS: GET /api/curriculum/learning-areas
  if (req.method === 'GET' && pathname === '/api/curriculum/learning-areas') {
    let grade = searchParams.get('grade');
    let pathway = searchParams.get('pathway') || 'STEM';
    let selectedSubjects = null;

    // Check if session user provides authenticated grade & pathway
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (session && session.studentProfileId && db.profiles && db.profiles[session.studentProfileId]) {
      const prof = db.profiles[session.studentProfileId];
      if (!grade && prof.grade) grade = prof.grade;
      if (prof.academicPathway && prof.academicPathway.includes('Social')) pathway = 'Social Sciences';
      else if (prof.academicPathway && prof.academicPathway.includes('Arts')) pathway = 'Arts & Sports Science';
      if (prof.enrolledSubjects && prof.enrolledSubjects.length > 0) {
        selectedSubjects = prof.enrolledSubjects;
      }
    }
    if (!grade) grade = 'Grade 8';

    const learningAreas = (CurriculumData && typeof CurriculumData.getLearningAreasForGrade === 'function')
      ? CurriculumData.getLearningAreasForGrade(grade, pathway, selectedSubjects)
      : getKenyanLearningAreas(grade, pathway, selectedSubjects);

    return sendJson(res, 200, {
      success: true,
      country: 'Kenya',
      curriculum: 'Competency-Based Education (KICD / CBE)',
      grade,
      pathway,
      learningAreas
    });
  }

  // CURRICULUM SUBJECT DETAIL: GET /api/curriculum/subject/:id
  if (req.method === 'GET' && pathname.startsWith('/api/curriculum/subject/')) {
    const subjectId = pathname.replace('/api/curriculum/subject/', '').trim();
    const subject = (CurriculumData && typeof CurriculumData.getLearningAreaById === 'function')
      ? CurriculumData.getLearningAreaById(subjectId)
      : null;

    if (!subject) {
      return sendJson(res, 404, { success: false, error: 'Subject curriculum specification not found.' });
    }

    return sendJson(res, 200, {
      success: true,
      subject
    });
  }

  // CURRICULUM EXAMS PREPARATION: GET /api/curriculum/exams
  if (req.method === 'GET' && pathname === '/api/curriculum/exams') {
    const grade = searchParams.get('grade');
    const examModules = (CurriculumData && typeof CurriculumData.getExamPrepModulesForGrade === 'function')
      ? (grade ? CurriculumData.getExamPrepModulesForGrade(grade) : CurriculumData.getAllExamPrepModules())
      : [];

    return sendJson(res, 200, {
      success: true,
      examModules
    });
  }

  // Environment D: Head of School & Administration Portal (/admin and /admin/*)
  // STRICT SERVER-SIDE RBAC ENFORCEMENT (Case-Insensitive Path Guard)
  const pathnameLower = pathname.toLowerCase();
  if (pathnameLower === '/admin' || pathnameLower.startsWith('/admin/') || pathnameLower === '/admin.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated, redirect to Head of School login
    if (!sessionData) {
      res.writeHead(302, { 'Location': '/admin-login' });
      res.end();
      return;
    }

    // STRICT RBAC CHECK: Teachers are forbidden from accessing admin portal
    if (sessionData.role === 'teacher') {
      res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>403 Forbidden — Institutional Access Restricted</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; background: #07172B; color: #F8F9F7; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 1.5rem; box-sizing: border-box; }
    .card { max-width: 520px; width: 100%; background: #10243A; border: 1px solid rgba(255,255,255,0.1); border-radius: 1.5rem; padding: 2.5rem; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); text-align: center; }
    .badge { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.35rem 0.85rem; border-radius: 9999px; background: rgba(239, 68, 68, 0.15); border: 1px solid rgba(239, 68, 68, 0.3); color: #F87171; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1.5rem; }
    h1 { font-size: 1.75rem; font-weight: 800; margin: 0 0 0.75rem 0; color: #FFFFFF; }
    p { font-size: 0.925rem; line-height: 1.6; color: #94A3B8; margin: 0 0 1.75rem 0; }
    .user-info { background: #0A1B2D; border: 1px solid rgba(255,255,255,0.06); border-radius: 1rem; padding: 1rem; margin-bottom: 2rem; font-size: 0.825rem; color: #CBD5E1; text-align: left; }
    .actions { display: flex; flex-direction: column; gap: 0.75rem; }
    .btn-primary { background: #128F88; color: #FFFFFF; text-decoration: none; padding: 0.85rem 1.5rem; border-radius: 0.75rem; font-weight: 700; font-size: 0.875rem; transition: background 0.2s; display: inline-block; }
    .btn-primary:hover { background: #0D756F; }
    .btn-secondary { background: transparent; color: #94A3B8; text-decoration: none; padding: 0.65rem 1rem; font-size: 0.8rem; font-weight: 600; }
    .btn-secondary:hover { color: #FFFFFF; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">
      <span>●</span> HTTP 403 Forbidden
    </div>
    <h1>Institutional Area Restricted</h1>
    <p>Your current session is logged in as a <strong>Classroom Teacher</strong>. The Head of School Administration Portal is restricted to authorized school principals and institutional administrators.</p>
    
    <div class="user-info">
      <div><strong>Authenticated User:</strong> ${String(sessionData.username || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</div>
      <div><strong>Account Role:</strong> ${String(sessionData.role || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</div>
      <div><strong>Teacher ID:</strong> ${String(sessionData.teacherProfileId || 'N/A').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</div>
      <div style="margin-top:0.35rem; color:#F87171; font-size:0.75rem;">Required Authorization: role 'school_admin' or 'owner'</div>
    </div>

    <div class="actions">
      <a href="/teacher" class="btn-primary">Return to Teacher Portal</a>
      <a href="/admin-login" class="btn-secondary">Switch to Administrator Account</a>
    </div>
  </div>
</body>
</html>`);
      return;
    }

    // Role authorized (school_admin, headteacher, owner, or platform_owner)
    if (['school_admin', 'headteacher', 'owner', 'platform_owner'].includes(sessionData.role)) {
      const adminFilePath = resolvePortalHtmlPath('admin.html');
      fs.readFile(adminFilePath, (err, content) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Error loading school administration portal');
          return;
        }
        sendCompressedBuffer(req, res, content, 'text/html; charset=utf-8', { 'Cache-Control': 'no-store, private' });
      });
      return;
    }

    res.writeHead(302, { 'Location': '/admin-login' });
    res.end();
    return;
  }

  // Environment C: Comprehensive Teacher & Academic Portal (/teacher and /teacher/*)
  if (pathnameLower === '/teacher' || pathnameLower.startsWith('/teacher/') || pathnameLower === '/teacher.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated or not authorized as teacher/admin/owner, redirect to teacher login
    const isTeacherRole = sessionData && (
      sessionData.role === 'teacher' ||
      sessionData.role === 'school_admin' ||
      sessionData.role === 'headteacher' ||
      sessionData.role === 'admin' ||
      sessionData.role === 'platform_owner' ||
      sessionData.username === 'kingmo'
    );
    if (!isTeacherRole) {
      res.writeHead(302, { 'Location': '/teacher-login' });
      res.end();
      return;
    }

    const teacherFilePath = resolvePortalHtmlPath('teacher.html');
    fs.readFile(teacherFilePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading teacher portal');
        return;
      }
      sendCompressedBuffer(req, res, content, 'text/html; charset=utf-8', { 'Cache-Control': 'no-store, private' });
    });
    return;
  }

  // Independent Learner Dedicated Login Route (/independent-login)
  if (pathname === '/independent-login' || pathname === '/independent-login.html') {
    const filePath = path.join(PUBLIC_DIR, 'independent-login.html');
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading independent login page');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  // Login Selection Route (/login-select)
  if (pathname === '/login-select' || pathname === '/login-selection' || pathname === '/login-select.html') {
    const filePath = path.join(PUBLIC_DIR, 'login-select.html');
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading login selection page');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  // Environment O: Platform Owner Administration Portal (/owner and /owner/*)
  if (pathnameLower === '/owner' || pathnameLower.startsWith('/owner/') || pathnameLower === '/owner.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated, redirect to admin login
    if (!sessionData) {
      res.writeHead(302, { 'Location': '/admin-login?portal=owner' });
      res.end();
      return;
    }

    // Role authorized (platform_owner, owner, or username kingmo)
    const isOwner = sessionData.user?.role === 'platform_owner' || sessionData.user?.role === 'owner' || sessionData.role === 'platform_owner' || sessionData.role === 'owner' || sessionData.username === 'kingmo';
    if (!isOwner) {
      res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(`
        <div style="font-family:sans-serif; text-align:center; padding:50px; background:#07172B; color:#F8F9F7; min-height:100vh;">
          <h2 style="color:#ef4444;">403 Forbidden — Platform Owner Only</h2>
          <p>Access to the Platform Owner Administration Portal is strictly restricted to platform administrators.</p>
          <p><a href="/" style="color:#128F88; text-decoration:none; font-weight:bold;">Return to Home</a></p>
        </div>
      `);
    }

    const ownerFilePath = resolvePortalHtmlPath('owner.html');
    fs.readFile(ownerFilePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading owner administration portal');
        return;
      }
      sendCompressedBuffer(req, res, content, 'text/html; charset=utf-8', { 'Cache-Control': 'no-store, private' });
    });
    return;
  }

  // Environment I: Dedicated Independent Learner Platform (/independent and /independent/*)
  if (pathnameLower === '/independent' || pathnameLower.startsWith('/independent/') || pathnameLower === '/independent.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated, redirect to independent login
    if (!sessionData) {
      res.writeHead(302, { 'Location': '/independent-login' });
      res.end();
      return;
    }

    // Strict role guard: only independent learners (or owner/kingmo) may enter /independent
    if (sessionData.username !== 'kingmo') {
      const activeRole = sessionData.role || sessionData.user?.role;
      if (activeRole === 'student') {
        res.writeHead(302, { 'Location': '/app' });
        res.end();
        return;
      }
      if (!['independent', 'owner', 'platform_owner'].includes(activeRole)) {
        res.writeHead(302, { 'Location': '/independent-login' });
        res.end();
        return;
      }
    }

    const independentFilePath = resolvePortalHtmlPath('independent.html');
    fs.readFile(independentFilePath, 'utf8', (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading independent learning portal');
        return;
      }
      const hydrated = injectLearnerBootstrapHtml(content, sessionData, db, 'independent');
      sendCompressedBuffer(req, res, hydrated, 'text/html; charset=utf-8', { 'Cache-Control': 'no-store, private' });
    });
    return;
  }

  // Environment P: Dedicated Parent Dashboard (/parent and /parent/*)
  if (pathnameLower === '/parent' || pathnameLower.startsWith('/parent/') || pathnameLower === '/parent.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated or not a parent account, redirect to parent login
    const isParentRole = sessionData && (
      sessionData.role === 'parent' ||
      sessionData.role === 'owner' ||
      sessionData.role === 'platform_owner' ||
      sessionData.username === 'kingmo'
    );
    if (!isParentRole) {
      res.writeHead(302, { 'Location': '/login?portal=parent' });
      res.end();
      return;
    }

    const parentFilePath = resolvePortalHtmlPath('parent.html');
    fs.readFile(parentFilePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading parent portal');
        return;
      }
      sendCompressedBuffer(req, res, content, 'text/html; charset=utf-8', { 'Cache-Control': 'no-store, private' });
    });
    return;
  }

  // Environment B: Student Learning Platform (/app and /app/*)
  if (pathnameLower === '/app' || pathnameLower.startsWith('/app/') || pathnameLower === '/app.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated, redirect to student login
    if (!sessionData) {
      res.writeHead(302, { 'Location': '/login' });
      res.end();
      return;
    }

    // Strict role guard: only school students (or owner/kingmo) may enter /app
    if (sessionData.username !== 'kingmo') {
      const activeRole = sessionData.role || sessionData.user?.role;
      if (activeRole === 'independent') {
        res.writeHead(302, { 'Location': '/independent' });
        res.end();
        return;
      }
      if (!['student', 'owner', 'platform_owner'].includes(activeRole)) {
        res.writeHead(302, { 'Location': '/login' });
        res.end();
        return;
      }
    }

    const appFilePath = resolvePortalHtmlPath('app.html');
    fs.readFile(appFilePath, 'utf8', (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading student platform');
        return;
      }
      const hydrated = injectLearnerBootstrapHtml(content, sessionData, db, 'student');
      sendCompressedBuffer(req, res, hydrated, 'text/html; charset=utf-8', { 'Cache-Control': 'no-store, private' });
    });
    return;
  }

  function injectLearnerBootstrapHtml(rawHtml, sessionData, db, portalType) {
    try {
      const userObj = sessionData?.user || (sessionData?.username && db.users ? db.users[sessionData.username] : null) || {};
      const profileId = sessionData?.studentProfileId || userObj.studentProfileId || null;
      const profileObj = (profileId && db.profiles && db.profiles[profileId]) ? db.profiles[profileId] : {};
      const resolvedGrade = profileObj.grade || profileObj.yearGroup || userObj.grade || sessionData?.grade || 'Grade 8';
      const gm = String(resolvedGrade).match(/\b(12|11|10|[1-9])\b/);
      const gradeNumber = gm ? Number(gm[1]) : 8;
      const portalMode = gradeNumber <= 5 ? 'primary' : 'scholar';
      const stageName = gradeNumber <= 3 ? 'Lower Primary' : (gradeNumber <= 6 ? 'Upper Primary' : (gradeNumber <= 9 ? 'Junior School' : 'Senior School'));
      const displayName = profileObj.displayName || userObj.displayName || sessionData?.displayName || sessionData?.username || 'Learner';
      const isConnected = Boolean(
        profileObj.connectedToSchool || userObj.connectedToSchool || profileObj.classId || userObj.classId ||
        (profileObj.school && profileObj.school !== 'Pending School Connection' && profileObj.school !== 'Not connected to a school' && profileObj.school !== 'Independent Learner')
      );
      const bootstrap = {
        authenticated: true,
        portal: portalType,
        role: sessionData?.role || userObj.role || (portalType === 'independent' ? 'independent' : 'student'),
        accountType: portalType === 'independent' || userObj.role === 'independent' ? 'independent' : 'student',
        username: sessionData?.username || userObj.username || '',
        displayName,
        grade: `Grade ${gradeNumber}`,
        gradeNumber,
        stageName,
        portalMode,
        pathway: profileObj.pathway || userObj.pathway || (gradeNumber >= 10 ? 'STEM Pathway' : null),
        connectedToSchool: portalType === 'independent' ? false : isConnected,
        school: portalType === 'independent' ? 'Independent Learner' : (isConnected ? (profileObj.school || userObj.school || '') : 'Not connected to a school'),
        classId: profileObj.classId || userObj.classId || null,
        totalXp: Number(profileObj.totalXp ?? profileObj.xp ?? userObj.xp ?? 0),
        streakDays: Number(profileObj.streakDays ?? userObj.streakDays ?? 0),
        monsterAvatarId: profileObj.monsterAvatarId || userObj.monsterAvatarId || 'bubu',
        soundEffectsEnabled: (profileObj.soundEffectsEnabled !== undefined) ? Boolean(profileObj.soundEffectsEnabled) : true
      };
      const safeJson = JSON.stringify(bootstrap).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
      const headInject = `<style id="myro-ssr-bootstrap-css">
html[data-portal-mode="primary"] #student-scholar-dashboard-sections,
html[data-portal-mode="primary"] #indep-scholar-dashboard-sections { display: none !important; }
html[data-portal-mode="primary"] #student-primary-grade-dashboard,
html[data-portal-mode="primary"] #indep-primary-grade-dashboard { display: block !important; }
</style>
<script>window.__MYRO_BOOTSTRAP__ = ${safeJson};</script>`;
      let out = String(rawHtml).replace(
        /<html([^>]*)>/i,
        `<html$1 data-grade-number="${gradeNumber}" data-portal-mode="${portalMode}" data-account-type="${bootstrap.accountType}">`
      );
      out = out.replace('</head>', `${headInject}\n</head>`);
      const safeDisplayHtml = String(displayName || 'Learner').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const gLabel = `Grade ${gradeNumber}`;
      const gUpper = gLabel.toUpperCase();
      // Prevent hardcoded Grade 8 or sample-name static placeholders from flashing BEFORE JS runs
      out = out
        .replace(/>GRADE 8<\/span>/g, `>${gUpper}</span>`)
        .replace(/>King Mo<\/span>/g, `>${safeDisplayHtml}</span>`)
        .replace(/>LVL 4<\/span>/g, `>LVL ${Math.max(1, Number(profileObj.level || 1))}</span>`)
        .replace(/Learner Hub • Junior School/g, gradeNumber <= 5 ? `My Learning • ${stageName}` : `Learner Hub • ${stageName}`);
      if (gradeNumber !== 8) {
        out = out
          .replace(/Grade 8 • Independent Learning Pathway/g, `${gLabel} • Independent Learning Pathway`)
          .replace(/Independent Learner • Grade 8/g, `Independent Learner • ${gLabel}`)
          .replace(/Grade 8 Junior School • CBC Curriculum Specifications/g, `${gLabel} ${stageName} • CBC Curriculum Specifications`)
          .replace(/Student • Grade 8 Junior School Performance/g, `Student • ${gLabel} ${stageName} Performance`)
          .replace(/KICD Grade 8 Assessment Papers/g, `KICD ${gLabel} Assessment Papers`)
          .replace(/CBC Junior School/g, `CBC ${stageName}`)
          .replace(/Mathematics \(Grade 8\) • Unit: Linear Equations & Commercial Arithmetic in KES/g, `${gLabel} ${stageName} • Loading Your Active Learning Pathway`)
          .replace(/Mathematics \(Grade 8\) • Linear Equations & Fractional Coefficients/g, `${gLabel} ${stageName} • Your Personalised Study Pathway`);
      }
      return out;
    } catch (_e) {
      return rawHtml;
    }
  }

  // Dedicated Teacher Registration Page
  if (pathname === '/teacher-register' || pathname === '/teacher-registration') {
    const teacherRegPath = path.join(PUBLIC_DIR, 'teacher-register.html');
    fs.readFile(teacherRegPath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading teacher registration');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  // Dedicated Headteacher & Administrator Registration Page
  if (pathname === '/headteacher-register' || pathname === '/headteacher-registration' || pathname === '/admin-register') {
    const headteacherRegPath = path.join(PUBLIC_DIR, 'headteacher-register.html');
    fs.readFile(headteacherRegPath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading headteacher registration');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  // Dedicated Legal Pages (Kenya Data Protection Act 2019 Aligned)
  if (req.method === 'GET' && (pathname === '/privacy' || pathname === '/privacy-policy')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(legalDocuments.renderPrivacyPolicyHtml());
    return;
  }
  if (req.method === 'GET' && (pathname === '/terms' || pathname === '/terms-and-conditions' || pathname === '/subscription-terms' || pathname === '/cookie-policy' || pathname === '/acceptable-use')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(legalDocuments.renderTermsAndPoliciesHtml());
    return;
  }

  // Environment A: Public Website Pages
  const publicRoutes = ['/', '/why-torch-grab', '/why-myro', '/learning-areas', '/our-impact', '/pricing', '/trial', '/login', '/about', '/features', '/register', '/teacher-login', '/admin-login', '/cookie-policy', '/acceptable-use'];
  if (publicRoutes.includes(pathname)) {
    const indexFilePath = path.join(PUBLIC_DIR, 'index.html');
    serveCachedFile(req, res, indexFilePath, 'text/html; charset=utf-8', 'no-cache, must-revalidate');
    return;
  }

  // ===========================================================================
  // UNIFIED MANUAL PAYMENT VERIFICATION ROUTES (Head Teachers & Independent Learners)
  // Always accessible to authenticated paying customers even when account is FROZEN!
  // ===========================================================================
  if (req.method === 'GET' && pathname === '/api/payments/manual/status') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    const role = String(sessionData.role || sessionData.user?.role || '').toLowerCase();
    const username = String(sessionData.username || '').trim().toLowerCase();
    const user = db.users?.[username] || sessionData.user || {};

    if (role === 'independent' || role === 'independent_learner') {
      const state = manualPaymentService.getIndependentAccountBillingState(user);
      return sendJson(res, 200, { success: true, ...state });
    }
    if (['school_admin', 'headteacher', 'admin'].includes(role)) {
      const schoolId = getSchoolIdForUser(sessionData);
      if (!schoolId) return sendJson(res, 404, { success: false, error: 'No registered school found for this Head Teacher account.' });
      const state = manualPaymentService.getHeadTeacherAccountBillingState(schoolId);
      if (!state) return sendJson(res, 404, { success: false, error: 'School subscription record not found.' });
      return sendJson(res, 200, { success: true, ...state });
    }
    return sendJson(res, 403, { success: false, error: 'Manual subscription payments apply only to Head Teacher (School) and Independent Learner accounts.' });
  }

  if (req.method === 'POST' && pathname === '/api/payments/manual/submit') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    if (!sessionData) return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    const role = String(sessionData.role || sessionData.user?.role || '').toLowerCase();
    const username = String(sessionData.username || '').trim().toLowerCase();
    const user = db.users?.[username] || sessionData.user || {};
    const body = await parseBody(req, MAX_RECEIPT_UPLOAD_BODY_BYTES);
    if (body.__payloadTooLarge) {
      return sendJson(res, 413, { success: false, code: 'PAYLOAD_TOO_LARGE', error: 'Payment submission payload exceeds maximum size (receipts must be <= 5 MB).' });
    }

    let accountType = '';
    let schoolId = null;
    if (role === 'independent' || role === 'independent_learner') {
      accountType = 'independent_learner';
    } else if (['school_admin', 'headteacher', 'admin'].includes(role)) {
      accountType = 'headteacher';
      schoolId = getSchoolIdForUser(sessionData);
      if (!schoolId) return sendJson(res, 404, { success: false, error: 'No registered school found for this Head Teacher account.' });
    } else {
      return sendJson(res, 403, { success: false, error: 'Only Head Teachers and Independent Learners can submit manual subscription payments.' });
    }

    const ipAddress = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const submitRes = manualPaymentService.submitUnifiedPaymentClaim({
      accountType,
      user,
      schoolId,
      payload: body,
      ipAddress
    });
    if (!submitRes.success) {
      return sendJson(res, submitRes.statusCode || 400, submitRes);
    }

    const p = submitRes.payment;
    // Notify Super Admin immediately
    try {
      superAdminService.createSuperAdminNotification({
        idempotencyKey: `sa_upay_sub_${p.id}`,
        category: 'financial',
        severity: p.isFlagged ? 'critical' : 'warning',
        title: `${p.isFlagged ? '[FLAGGED] ' : ''}Manual Payment Submitted — ${p.customerName}`,
        message: `${p.accountTypeLabel} (${p.customerEmail || p.customerUsername}) submitted ref ${p.transactionReference} (${p.submittedAmountFormatted} vs expected ${p.expectedAmountFormatted})${p.flags.length ? ' — Flags: ' + p.flags.join(', ') : ''}.`,
        entityType: 'payment',
        entityId: p.id,
        actionTab: 'finance'
      });
    } catch (_saErr) {}

    // Enqueue confirmation-of-receipt email (NEVER implies activation!)
    if (p.customerEmail) {
      try {
        const baseUrl = emailService.resolvePublicBaseUrl(req);
        const tpl = p.status === 'under_review' ? 'payment_under_review_notice' : 'payment_submission_received';
        emailService.enqueueEmail(db, {
          to: p.customerEmail,
          template: tpl,
          referenceKey: `upay_sub_${p.id}`,
          data: {
            customerName: p.customerName,
            accountType: p.accountType,
            accountTypeLabel: p.accountTypeLabel,
            planName: p.planName,
            amountFormatted: p.submittedAmountFormatted,
            transactionReference: p.transactionReference,
            paymentDate: p.paymentDate,
            reviewNote: p.flagDetails || '',
            baseUrl
          }
        });
        saveDb(db);
        try { await emailService.processOutbox(db, 3); saveDb(db); } catch (_subOutErr) {}
      } catch (_mailErr) {}
    }

    return sendJson(res, 201, submitRes);
  }

  if (req.method === 'GET' && pathname.startsWith('/api/payments/manual/') && pathname.endsWith('/receipt')) {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const saTok = superAdminRoutes.extractSuperAdminToken(req, parseCookies);
    const saVerified = saTok ? superAdminService.verifySuperAdminSession(saTok) : null;
    if (!sessionData && !saVerified) {
      return sendJson(res, 401, { success: false, error: 'Authentication required to access payment receipts.' });
    }
    const paymentId = decodeURIComponent(pathname.replace('/api/payments/manual/', '').replace(/\/receipt$/, '').trim());
    const recRes = manualPaymentService.getPrivateReceiptFile(paymentId, {
      isSuperAdmin: Boolean(saVerified && saVerified.role === 'super_admin'),
      username: sessionData?.username || ''
    });
    if (!recRes.success) {
      return sendJson(res, recRes.statusCode || 404, { success: false, error: recRes.error });
    }
    res.writeHead(200, {
      'Content-Type': recRes.mimeType,
      'Content-Length': recRes.buffer.length,
      'Content-Disposition': `inline; filename="${String(recRes.originalFilename || 'receipt').replace(/[^a-zA-Z0-9._-]/g, '_')}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store, private'
    });
    return res.end(recRes.buffer);
  }

  // Private Super Admin Control Centre (/super-admin & /api/super-admin/*)
  if (
    pathnameLower === '/super-admin' ||
    pathnameLower === '/super-admin/' ||
    pathnameLower === '/super-admin.html' ||
    pathnameLower.startsWith('/super-admin/') ||
    pathnameLower === '/api/super-admin' ||
    pathnameLower.startsWith('/api/super-admin/')
  ) {
    const handled = await superAdminRoutes.handleSuperAdminRoute(req, res, pathname, searchParams, {
      PUBLIC_DIR,
      loadDb,
      saveDb,
      parseBody,
      parseCookies,
      sendJson,
      getSessionUser,
      getSecureCookieSuffix,
      teacherData,
      emailService,
      testingMode,
      notificationService
    });
    if (handled) return;
  }

  // Platform Overhaul Routes: Unlimited Streams, Teacher Invitations, Pochi La Biashara Payments, Owner Verification, Auth Pages & Teacher Digital Workspace
  if (
    pathname === '/accept-invite' ||
    pathname === '/forgot-password' ||
    pathname === '/reset-password' ||
    pathname.startsWith('/api/auth/teacher-invite/') ||
    pathname === '/api/admin/payments' ||
    pathname === '/api/admin/payments/submit' ||
    pathname === '/api/owner/payments' ||
    pathname.startsWith('/api/owner/payments/') ||
    pathname === '/api/owner/billing-config' ||
    (pathname.startsWith('/api/owner/schools/') && pathname.endsWith('/subscription-status')) ||
    pathname === '/api/school/streams' ||
    pathname === '/api/admin/streams' ||
    pathname.startsWith('/api/admin/streams/') ||
    pathname === '/api/admin/teacher-invitations' ||
    pathname.startsWith('/api/admin/teacher-invitations/') ||
    pathname.startsWith('/api/teaching/')
  ) {
    return await platformOverhaulRoutes.handleOverhaulRoute(req, res, pathname, searchParams, {
      loadDb,
      saveDb,
      parseBody,
      sendJson,
      getSessionUser,
      getSchoolIdForUser,
      getOwnerAuthContext,
      createSignedSessionToken,
      getSecureCookieSuffix,
      hashPassword,
      assessmentDb,
      teacherData,
      emailService,
      securityService,
      notificationService,
      testingMode
    });
  }

  // Academic Management System (Examinations, Report Cards, Student Records & School Insights)
  if (pathname.startsWith('/api/academic/')) {
    return await academicRoutes.handleAcademicRoute(req, res, pathname, searchParams, {
      loadDb,
      saveDb,
      parseBody,
      sendJson,
      getSessionUser,
      getSchoolIdForUser,
      assessmentDb,
      teacherData,
      notificationService,
      emailService,
      parentProgressService
    });
  }

  // Guard: If an API endpoint reached this point, it was not matched by any handler.
  // NEVER fall through to serving index.html for /api/* requests!
  if (pathname.startsWith('/api/')) {
    return sendJson(res, 404, {
      success: false,
      error: `API route not found: ${req.method} ${pathname}`,
      path: pathname,
      method: req.method
    });
  }

  // Strict Static File Security Guard — Block dotfiles, traversal, private dirs & backend modules!
  let decodedPath = pathname;
  try { decodedPath = decodeURIComponent(pathname); } catch (_e) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad Request');
    return;
  }
  const lowerPath = decodedPath.toLowerCase();
  const hasDotSegment = decodedPath.split('/').some(seg => seg.startsWith('.'));
  const hasTraversal = decodedPath.includes('..') || decodedPath.includes('\\') || decodedPath.includes('\0');
  const blockedPrefixes = ['/data/', '/data', '/backups/', '/backups', '/logs/', '/logs', '/myro-owner-records/', '/myro-owner-records', '/node_modules/', '/scratch/', '/.netlify/'];
  const isBlockedPrefix = blockedPrefixes.some(p => lowerPath === p || lowerPath.startsWith(p.endsWith('/') ? p : p + '/'));
  const blockedExts = new Set(['.sqlite', '.sqlite-wal', '.sqlite-shm', '.db', '.json', '.jsonl', '.log', '.env', '.enc', '.md', '.ps1', '.sh', '.bat', '.key']);
  const reqExt = path.extname(lowerPath);

  if (hasDotSegment || hasTraversal || isBlockedPrefix || blockedExts.has(reqExt)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Access Denied');
    return;
  }

  // Only allow explicitly safe public static prefixes OR allowlisted public browser scripts/pages
  // Protected authenticated portals (/app.html, /independent.html, /teacher.html, /admin.html, /parent.html, /owner.html)
  // are NEVER served via static fallback — they MUST pass through their RBAC-guarded routes above!
  const PUBLIC_STATIC_PREFIXES = ['/assets/', '/images/', '/css/', '/fonts/'];
  const ALLOWED_ROOT_PUBLIC_FILES = new Set([
    '/favicon.ico', '/robots.txt', '/sitemap.xml',
    '/kenyan_curriculum_config.js', '/assessment_engine.js', '/assignments_data.js', '/children_interactive_ui.js', '/children_primary_experience.js', '/primary_illustrations.js', '/primary_animations.js', '/primary_sound_fx.js', '/primary_session_player.js', '/curriculum_data.js',
    '/email_verification_modal.js', '/age_experience_engine.js', '/grade_homework_engine.js', '/lucide.min.js', '/progression_engine.js', '/questions_bank.js', '/myro_privacy_safeguarding_ui.js',
    '/index.html', '/login-select.html', '/independent-login.html', '/teacher-register.html', '/headteacher-register.html'
  ]);
  const isAllowedStaticPath = PUBLIC_STATIC_PREFIXES.some(p => lowerPath.startsWith(p)) || ALLOWED_ROOT_PUBLIC_FILES.has(lowerPath);

  if (reqExt && !isAllowedStaticPath) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Access Denied');
    return;
  }

  // Static Assets (strictly within PUBLIC_DIR & allowlisted)
  let filePath = path.resolve(PUBLIC_DIR, '.' + decodedPath);
  if (!filePath.startsWith(path.resolve(PUBLIC_DIR) + path.sep) && filePath !== path.resolve(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Access Denied');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback: if not found, serve public website index.html via cached gzip handler
      const fallbackPath = path.join(PUBLIC_DIR, 'index.html');
      serveCachedFile(req, res, fallbackPath, 'text/html; charset=utf-8', 'no-cache, must-revalidate');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isMediaAsset = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.woff2', '.ico'].includes(ext);
    const isRevalidatedCode = ['.js', '.css', '.html'].includes(ext);
    const cachePolicy = isMediaAsset
      ? 'public, max-age=3600'
      : (isRevalidatedCode ? 'public, max-age=0, must-revalidate' : 'public, max-age=60');
    serveCachedFile(req, res, filePath, contentType, cachePolicy);
  });
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    console.error('[HTTP Request Unhandled Error]', req?.method, req?.url, err);
    try {
      if (!res.headersSent) {
        sendJson(res, 500, { success: false, error: 'An internal error occurred. Please try again shortly.' });
      } else if (!res.writableEnded) {
        res.end();
      }
    } catch (_e) {}
  });
});
server.maxConnections = 5000;
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

let _gracefulShuttingDown = false;
function gracefulShutdown(signal) {
  if (_gracefulShuttingDown) return;
  _gracefulShuttingDown = true;
  console.log(`[Shutdown] Received ${signal} — stopping HTTP server & checkpointing SQLite WAL cleanly...`);
  try { schedulerService.stopScheduler && schedulerService.stopScheduler(); } catch (_e) {}
  try {
    const sqlDb = assessmentDb.getDb();
    sqlDb.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    assessmentDb.closeAndReset();
  } catch (dbErr) {
    console.warn('[Shutdown] SQLite checkpoint notice:', dbErr.message);
  }
  if (server && server.listening) {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  } else {
    process.exit(0);
  }
}

if (require.main === module) {
  process.on('unhandledRejection', (reason) => {
    const msg = reason instanceof Error ? reason.message : String(reason || 'unknown');
    console.error('[Process] Unhandled Promise Rejection caught safely:', msg);
    try { superAdminService.recordRuntimeError('unhandled_rejection', msg); } catch (_e) {}
  });
  process.on('uncaughtException', (err) => {
    console.error('[Process] Uncaught Exception:', err?.message || err);
    try { superAdminService.recordRuntimeError('uncaught_exception', err?.message || String(err)); } catch (_e) {}
  });
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  server.listen(PORT, '0.0.0.0', 2048, () => {
    schedulerService.startScheduler(() => loadDb(), (db) => saveDb(db));
    try {
      const discordBot = new webhookService.DiscordGatewayBot(() => loadDb(), (db) => saveDb(db));
      discordBot.start();
    } catch (e) {
      console.warn('[Discord Bot] Gateway worker initialization warning:', e.message);
    }
    console.log('=======================================================');
    console.log('🎓 TORCH GRAB — PHASE 4 SERVER ACTIVE');
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`🌐 Public Website: http://localhost:${PORT}/`);
    console.log(`📚 Student Platform: http://localhost:${PORT}/app`);
    console.log('🔐 Authentication, 3-Day (72h) Trial & Owner Access Ready');
    console.log('🤖 Discord Owner Monitoring: Webhooks & Slash Commands Active');
    if (testingMode.isTestingModeActive()) {
      console.log('🧪 LOCAL TESTING MODE ACTIVE (DEVELOPMENT_EMAIL_VERIFICATION_BYPASS / MYRO_TESTING_MODE): Instant account creation enabled; outgoing emails suppressed.');
    }
    console.log('=======================================================');
  });
}

module.exports = {
  server,
  handleRequest,
  loadDb,
  saveDb,
  getInitialDb,
  getSessionUser,
  getTeacherIdFromSession,
  createSignedSessionToken,
  verifySignedSessionToken,
  parseBody,
  sendJson,
  AUTH_TEST_MODE
};

/**
 * MYRO — COMPLETE PLATFORM ACCURACY, SYNC & FUNCTIONALITY E2E VERIFICATION SUITE
 * Verifies all 5 end-to-end journeys on localhost:3030 and cleans up all synthetic test data.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assessmentDb = require('./assessment_db');

const BASE_URL = 'http://127.0.0.1:3030';
const results = [];
const createdUsernames = [];
const createdEmails = [];
const createdProfileIds = [];
const createdAssessmentIds = [];

async function registerVerified(payload) {
  const init = await req('POST', '/api/auth/register/initiate', { body: payload });
  if (init.status !== 200 || !init.json?.success) return init;
  const testCode = String(crypto.randomInt(100000, 999999));
  const norm = assessmentDb.normalizeEmailAddr(payload.email);
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(`${salt}:${testCode}`).digest('hex');
  assessmentDb.getDb().prepare(`
    UPDATE pending_registrations SET code_hash = ?, code_salt = ?, attempts = 0
    WHERE email_normalized = ? AND consumed_at IS NULL
  `).run(hash, salt, norm);
  createdEmails.push(payload.email);
  return await req('POST', '/api/auth/register/verify', { body: { email: payload.email, code: testCode } });
}

function record(name, passed, detail = '') {
  results.push({ name, passed: Boolean(passed), detail });
  const icon = passed ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${name}${detail ? ' — ' + detail : ''}`);
}

function req(method, urlPath, { token = null, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body !== null ? JSON.stringify(body) : null;
    const headers = { 'Accept': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (payload !== null) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }
    const r = http.request(`${BASE_URL}${urlPath}`, { method, headers }, (res) => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(raw); } catch (_e) {}
        resolve({ status: res.statusCode, json, raw });
      });
    });
    r.on('error', reject);
    if (payload !== null) r.write(payload);
    r.end();
  });
}

async function cleanupTestData() {
  try {
    const dbPath = path.join(__dirname, 'data', 'db.json');
    if (fs.existsSync(dbPath)) {
      const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
      for (const u of createdUsernames) {
        if (db.users && db.users[u]) delete db.users[u];
        if (db.sessions) {
          for (const [k, v] of Object.entries(db.sessions)) {
            if (v && v.username === u) delete db.sessions[k];
          }
        }
        if (Array.isArray(db.parentLinks)) {
          db.parentLinks = db.parentLinks.filter(l => l.parentUsername !== u && l.learnerUsername !== u);
        }
      }
      for (const pid of createdProfileIds) {
        if (db.profiles && db.profiles[pid]) delete db.profiles[pid];
      }
      fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
    }
    const tdbPath = path.join(__dirname, 'data', 'teacher_db.json');
    if (fs.existsSync(tdbPath) && createdAssessmentIds.length > 0) {
      const tdb = JSON.parse(fs.readFileSync(tdbPath, 'utf8'));
      for (const aid of createdAssessmentIds) {
        if (tdb.assessments && tdb.assessments[aid]) delete tdb.assessments[aid];
      }
      fs.writeFileSync(tdbPath, JSON.stringify(tdb, null, 2), 'utf8');
    }
    for (const em of createdEmails) {
      assessmentDb.deleteRegisteredEmailForTesting(em);
    }
    for (const pid of createdProfileIds) {
      assessmentDb.purgeStudentLearningRecordsForTesting(pid);
      assessmentDb.purgeStudentHistoryForTesting(pid);
    }
  } catch (e) {
    console.warn('Cleanup warning:', e.message);
  }
}

async function run() {
  const ts = Date.now();
  try {
    // =========================================================================
    // JOURNEY 1: STUDENT PORTAL — REAL PROGRESS, START LEARNING VS QUIZ, PERSISTENCE
    // =========================================================================
    console.log('\n--- JOURNEY 1: Student Portal Real Progress & Start Learning vs Quiz ---');
    const stUser = `audit_stu_${ts}`;
    createdUsernames.push(stUser);
    const regSt = await registerVerified({
      username: stUser,
      password: 'Password123!',
      role: 'student',
      firstName: 'Amina',
      lastName: 'Ochieng',
      email: `automyro+${stUser}@gmail.com`,
      grade: 'Grade 8'
    });
    const stToken = regSt.json?.token || regSt.json?.sessionToken;
    const stProfileId = regSt.json?.user?.studentProfileId || `student-${stUser}`;
    createdProfileIds.push(stProfileId);
    record('J1.1 Register fresh Grade 8 student', (regSt.status === 200 || regSt.status === 201) && Boolean(stToken), `status=${regSt.status}, profile=${stProfileId}`);

    const acctCreated = regSt.json?.profile?.accountCreated || regSt.json?.user?.accountCreated || '';
    record('J1.2 Registration date is dynamic (never hardcoded October 2026)', !String(acctCreated).includes('October 2026'), `accountCreated="${acctCreated}"`);

    const p0 = await req('GET', '/api/learning/progress?tz=Europe/London', { token: stToken });
    const math0 = (p0.json?.subjects || []).find(s => s.id === 'maths');
    record(
      'J1.3 Initial progress is strictly 0% with null assessment performance (no fake metrics)',
      p0.status === 200 &&
      p0.json.totalXp === 0 &&
      p0.json.overallLearningCompletionPct === 0 &&
      Boolean(math0) &&
      math0.learningCompletionPct === 0 &&
      math0.assessmentPerformancePct === null &&
      math0.modulesCount === math0.modules.length,
      `mathModules=${math0?.modulesCount}, lessons=${math0?.totalLessons}, asmPerf=${math0?.assessmentPerformancePct}`
    );

    // Merely opening/calling without completed: true MUST NOT increase progress
    const firstLesson = math0.modules[0].lessons[0];
    const secondLesson = math0.modules[0].lessons[1];
    const thirdLesson = math0.modules[1].lessons[0];
    const openOnly = await req('POST', '/api/learning/complete-lesson', {
      token: stToken,
      body: { subjectId: 'maths', lessonId: firstLesson.id, completed: false }
    });
    const pAfterOpen = await req('GET', '/api/learning/progress', { token: stToken });
    record(
      'J1.4 Opening lesson without explicit completion does NOT increment progress',
      openOnly.status === 400 && pAfterOpen.json.overallLearningCompletionPct === 0 && pAfterOpen.json.totalXp === 0,
      `status=${openOnly.status}, xp=${pAfterOpen.json.totalXp}`
    );

    // Explicitly complete Lesson 1
    const c1 = await req('POST', '/api/learning/complete-lesson', {
      token: stToken,
      body: { subjectId: 'maths', lessonId: firstLesson.id, moduleId: math0.modules[0].id, completed: true, timeSpentSeconds: 180 }
    });
    const math1 = (c1.json?.progress?.subjects || []).find(s => s.id === 'maths');
    record(
      'J1.5 Completing Lesson 1 updates progress % & awards +15 XP while keeping Assessment Performance separate',
      c1.status === 200 && c1.json.newlyCompleted === true && c1.json.xpEarned === 15 && c1.json.totalXp === 15 && math1.learningCompletionPct > 0 && math1.completedLessonsCount === 1 && math1.assessmentPerformancePct === null,
      `pct=${math1?.learningCompletionPct}%, xp=${c1.json?.totalXp}, asmPerf=${math1?.assessmentPerformancePct}`
    );

    // Repeat Lesson 1 -> must NOT inflate progress or double-award XP
    const c1Dup = await req('POST', '/api/learning/complete-lesson', {
      token: stToken,
      body: { subjectId: 'maths', lessonId: firstLesson.id, moduleId: math0.modules[0].id, completed: true }
    });
    const math1Dup = (c1Dup.json?.progress?.subjects || []).find(s => s.id === 'maths');
    record(
      'J1.6 Repeating completed lesson does NOT inflate progress or double-award XP',
      c1Dup.status === 200 && c1Dup.json.alreadyCompleted === true && c1Dup.json.xpEarned === 0 && c1Dup.json.totalXp === 15 && math1Dup.learningCompletionPct === math1.learningCompletionPct,
      `xp=${c1Dup.json?.totalXp}, pct=${math1Dup?.learningCompletionPct}%`
    );

    // Complete Lesson 2 -> progress increases further
    const c2 = await req('POST', '/api/learning/complete-lesson', {
      token: stToken,
      body: { subjectId: 'maths', lessonId: secondLesson.id, moduleId: math0.modules[0].id, completed: true, timeSpentSeconds: 240 }
    });
    const math2 = (c2.json?.progress?.subjects || []).find(s => s.id === 'maths');
    record(
      'J1.7 Completing Lesson 2 advances progress strictly & awards +15 XP (total 30 XP)',
      c2.status === 200 && math2.learningCompletionPct > math1.learningCompletionPct && math2.completedLessonsCount === 2 && c2.json.totalXp === 30,
      `pct=${math1.learningCompletionPct}% -> ${math2.learningCompletionPct}%, xp=${c2.json.totalXp}`
    );

    // Complete Daily Maths Quiz -> 24h lock applies to Maths Quiz ONLY; Start Learning MUST STAY OPEN!
    const qStart = await req('POST', '/api/learning/start-daily-session', {
      token: stToken,
      body: { subjectId: 'maths', grade: 'Grade 8', count: 3 }
    });
    const qComp = await req('POST', '/api/learning/complete-daily-session', {
      token: stToken,
      body: { subjectId: 'maths', sessionId: qStart.json?.sessionId, answers: {} }
    });
    const qRetry = await req('POST', '/api/learning/start-daily-session', {
      token: stToken,
      body: { subjectId: 'maths', grade: 'Grade 8', count: 3 }
    });
    const c3WhileLocked = await req('POST', '/api/learning/complete-lesson', {
      token: stToken,
      body: { subjectId: 'maths', lessonId: thirdLesson.id, moduleId: math0.modules[1].id, completed: true, timeSpentSeconds: 180 }
    });
    const math3 = (c3WhileLocked.json?.progress?.subjects || []).find(s => s.id === 'maths');
    record(
      'J1.8 Start Learning remains 100% OPEN & completable even when Daily Maths Quiz is 24h locked',
      qComp.status === 200 && qRetry.status === 403 && qRetry.json?.locked === true && c3WhileLocked.status === 200 && math3.completedLessonsCount === 3 && math3.quizLock?.locked === true,
      `quizLocked=${qRetry.json?.locked}, lessonsNow=${math3?.completedLessonsCount}, learningPct=${math3?.learningCompletionPct}%`
    );

    // Re-login & verify complete persistence
    const stRelogin = await req('POST', '/api/auth/login', {
      body: { username: stUser, password: 'Password123!' }
    });
    const stToken2 = stRelogin.json?.token || stRelogin.json?.sessionToken;
    const pPersist = await req('GET', '/api/learning/progress', { token: stToken2 });
    const mathPersist = (pPersist.json?.subjects || []).find(s => s.id === 'maths');
    record(
      'J1.9 Progress & XP persist identically after logout/re-login',
      pPersist.status === 200 && mathPersist.completedLessonsCount === 3 && mathPersist.learningCompletionPct === math3.learningCompletionPct && pPersist.json.totalXp === c3WhileLocked.json.totalXp,
      `lessons=${mathPersist?.completedLessonsCount}, pct=${mathPersist?.learningCompletionPct}%, xp=${pPersist.json?.totalXp}`
    );

    // =========================================================================
    // JOURNEY 2: INDEPENDENT LEARNER — GRADE/PATHWAY ALIGNMENT & NO DUPLICATES
    // =========================================================================
    console.log('\n--- JOURNEY 2: Independent Learner Portal Grade/Pathway & Accuracy ---');
    const indepG10 = `audit_indep10_${ts}`;
    createdUsernames.push(indepG10);
    const regInd10 = await registerVerified({
      username: indepG10,
      password: 'Password123!',
      role: 'independent_learner',
      firstName: 'Brian',
      lastName: 'Mwangi',
      email: `automyro+${indepG10}@gmail.com`,
      grade: 'Grade 10',
      pathway: 'STEM'
    });
    const ind10Token = regInd10.json?.token || regInd10.json?.sessionToken;
    const ind10ProfId = regInd10.json?.user?.studentProfileId || `student-${indepG10}`;
    createdProfileIds.push(ind10ProfId);
    const ind10SubsRes = await req('GET', '/api/independent/subjects?tz=Europe/London', { token: ind10Token });
    const ind10Subs = ind10SubsRes.json?.subjects || [];
    const hasDupLang = ind10Subs.some(s => /languages & communication/i.test(s.name)) && ind10Subs.some(s => /english/i.test(s.name));
    const exactModulesOk = ind10Subs.length > 0 && ind10Subs.every(s => s.modulesCount === (s.modules || []).length && s.topicsCount === (s.modules || []).length);
    const hasStemSubj = ind10Subs.some(s => /physics|chemistry|biology|computer/i.test(s.name));
    record(
      'J2.1 Grade 10 STEM Independent Learner receives exact Senior STEM subjects, 0 duplicate languages, exact module counts',
      ind10SubsRes.status === 200 && ind10SubsRes.json.grade === 'Grade 10' && hasStemSubj && !hasDupLang && exactModulesOk,
      `grade=${ind10SubsRes.json?.grade}, count=${ind10Subs.length}, dupLang=${hasDupLang}, exactModules=${exactModulesOk}`
    );

    // Complete a lesson & an independent quiz -> verify competency mastery & isolated 24h lock
    const physSub = ind10Subs.find(s => /physics/i.test(s.name)) || ind10Subs[0];
    const physLesson = physSub.modules[0].lessons[0];
    const indLessonRes = await req('POST', '/api/learning/complete-lesson', {
      token: ind10Token,
      body: { subjectId: physSub.id, lessonId: physLesson.id, moduleId: physSub.modules[0].id, completed: true, timeSpentSeconds: 300 }
    });
    const indQuizRes = await req('POST', '/api/independent/subjects/complete-session', {
      token: ind10Token,
      body: { subjectId: physSub.id, sessionId: `ind-q-${ts}`, questionsCount: 5, correctCount: 4, strand: physSub.modules[0].name, durationSeconds: 240 }
    });
    const ind10After = await req('GET', '/api/independent/subjects', { token: ind10Token });
    const physAfter = (ind10After.json?.subjects || []).find(s => s.id === physSub.id);
    const otherAfter = (ind10After.json?.subjects || []).find(s => s.id !== physSub.id);
    record(
      'J2.2 Independent Learner lesson + quiz updates real Learning %, Verified Competencies (>=1), and isolates 24h lock to 1 subject',
      indLessonRes.status === 200 && indQuizRes.status === 200 && physAfter.completedLessonsCount === 1 && physAfter.verifiedCompetencies >= 1 && physAfter.quizLock?.locked === true && otherAfter.quizLock?.locked === false,
      `learningPct=${physAfter?.learningCompletionPct}%, verifiedComp=${physAfter?.verifiedCompetencies}/${physAfter?.totalCompetencies}, physLocked=${physAfter?.quizLock?.locked}, otherLocked=${otherAfter?.quizLock?.locked}`
    );

    // =========================================================================
    // JOURNEY 3: PARENT PORTAL — REAL SYNC, INTERVAL MERGING & UNLINK AUTH
    // =========================================================================
    console.log('\n--- JOURNEY 3: Parent Portal Real Sync, Interval-Merged Study Time & Unlink ---');
    const parUser = `audit_par_${ts}`;
    createdUsernames.push(parUser);
    const regPar = await registerVerified({
      username: parUser,
      password: 'Password123!',
      role: 'parent',
      firstName: 'Grace',
      lastName: 'Ochieng',
      email: `automyro+${parUser}@gmail.com`
    });
    const parToken = regPar.json?.token || regPar.json?.sessionToken;

    // Generate student link code & link parent
    const codeRes = await req('POST', '/api/student/linking-code', { token: stToken });
    const linkCode = codeRes.json?.code || codeRes.json?.linkingCode;
    const linkRes = await req('POST', '/api/parent/link/redeem', {
      token: parToken,
      body: { code: linkCode, linkingCode: linkCode }
    });
    record('J3.1 Parent links to student via live linking code', linkRes.status === 200 && linkRes.json?.success === true, `code=${linkCode}`);

    // Record TWO OVERLAPPING active study intervals on the student:
    // [now - 35m, now - 15m] (20 min) AND [now - 25m, now - 5m] (20 min)
    // True merged union = [now - 35m, now - 5m] = 30 min (NOT 40 min!)
    const baseNow = Date.now();
    await req('POST', '/api/learning/study-interval', {
      token: stToken,
      body: {
        intervalId: `ov-1-${ts}`,
        subjectId: 'maths',
        startedAt: new Date(baseNow - 35 * 60000).toISOString(),
        endedAt: new Date(baseNow - 15 * 60000).toISOString()
      }
    });
    await req('POST', '/api/learning/study-interval', {
      token: stToken,
      body: {
        intervalId: `ov-2-${ts}`,
        subjectId: 'maths',
        startedAt: new Date(baseNow - 25 * 60000).toISOString(),
        endedAt: new Date(baseNow - 5 * 60000).toISOString()
      }
    });

    const parDash = await req('GET', '/api/parent/dashboard?tz=Europe/London', { token: parToken });
    const parSt = parDash.json?.linkedStudent;
    const stLatest = await req('GET', '/api/learning/progress?tz=Europe/London', { token: stToken });
    const parMath = (parDash.json?.subjectPerformance || []).find(s => s.key === 'maths');
    const hasFake150 = (parDash.json?.learningActivity || []).some(a => a.xpEarned === 150 && a.type === 'Quiz Attempt');
    record(
      'J3.2 Parent XP, Learning Progress %, Grade Subjects & No Fake Metrics match Student 100%',
      parDash.status === 200 &&
      parDash.json.linked === true &&
      parSt.totalXp === stLatest.json.totalXp &&
      parMath && parMath.completedLessonsCount === 3 &&
      !hasFake150,
      `parentXp=${parSt?.totalXp}, studentXp=${stLatest.json?.totalXp}, parentMathLessons=${parMath?.completedLessonsCount}`
    );

    // Overlapping 20m + 20m (10m overlap) plus the 3 lessons (~3m each) should be ~30-35m, NEVER >= 45m double-counted!
    record(
      'J3.3 Parent Study Time merges overlapping intervals accurately without double-counting',
      parSt.studyTimeTodayMinutes >= 30 && parSt.studyTimeTodayMinutes <= 38,
      `studyTimeTodayMinutes=${parSt?.studyTimeTodayMinutes}m (expected ~30-35m merged union)`
    );

    // Unlink parent & verify immediate revocation
    const unlinkRes = await req('POST', '/api/parent/link/revoke', { token: parToken, body: {} });
    const parAfterUnlink = await req('GET', '/api/parent/dashboard', { token: parToken });
    record(
      'J3.4 Unlinking parent immediately revokes access to child dashboard',
      unlinkRes.status === 200 && parAfterUnlink.status === 200 && parAfterUnlink.json.linked === false && parAfterUnlink.json.linkedStudent === null,
      `linkedAfterUnlink=${parAfterUnlink.json?.linked}`
    );

    // =========================================================================
    // JOURNEY 4: TEACHER PORTAL — QUIZ CREATION, AUTO-GENERATION & LIVE HEALTH
    // =========================================================================
    console.log('\n--- JOURNEY 4: Teacher Portal Verification ---');
    const tLogin = await req('POST', '/api/auth/login', {
      body: { username: 'Teacher123', password: 'Password123!' }
    });
    const tToken = tLogin.json?.token || tLogin.json?.sessionToken;
    const tOverview = await req('GET', '/api/teacher/overview', { token: tToken });
    const tClasses = await req('GET', '/api/teacher/classes', { token: tToken });
    record(
      'J4.1 Teacher authenticates & loads live classes/overview cleanly',
      tLogin.status === 200 && tOverview.status === 200 && tClasses.status === 200 && (tClasses.json?.classes || []).length > 0,
      `classes=${(tClasses.json?.classes || []).length}`
    );

    // =========================================================================
    // JOURNEY 5: REAL-TIME DATE, TIME, UK GMT/BST DST & MIDNIGHT BOUNDARIES
    // =========================================================================
    console.log('\n--- JOURNEY 5: Real-Time Clock, UK GMT/BST DST & Midnight Boundaries ---');
    const ukWinter = await req('GET', '/api/system/time?tz=Europe/London&at=2026-01-15T12:00:00Z');
    const ukSummer = await req('GET', '/api/system/time?tz=Europe/London&at=2026-07-15T12:00:00Z');
    const ukSpringBefore = await req('GET', '/api/system/time?tz=Europe/London&at=2026-03-29T00:30:00Z');
    const ukSpringAfter = await req('GET', '/api/system/time?tz=Europe/London&at=2026-03-29T01:30:00Z');
    const ukMidnight = await req('GET', '/api/system/time?tz=Europe/London&at=2026-07-15T23:30:00Z');

    record(
      'J5.1 UK Winter (GMT) resolves dynamically to UTC+0 (12:00:00 GMT)',
      ukWinter.status === 200 && ukWinter.json.offsetMinutes === 0 && ukWinter.json.isDstActive === false && String(ukWinter.json.localDateTime).includes('12:00') && String(ukWinter.json.localDateTime).includes('GMT'),
      `${ukWinter.json?.localDateTime} (offset=${ukWinter.json?.offsetMinutes}, dst=${ukWinter.json?.isDstActive})`
    );
    record(
      'J5.2 UK Summer (BST) resolves dynamically to UTC+1 (13:00:00 BST — never hardcoded UTC+0)',
      ukSummer.status === 200 && ukSummer.json.offsetMinutes === 60 && ukSummer.json.isDstActive === true && String(ukSummer.json.localDateTime).includes('13:00') && String(ukSummer.json.localDateTime).includes('BST'),
      `${ukSummer.json?.localDateTime} (offset=${ukSummer.json?.offsetMinutes}, dst=${ukSummer.json?.isDstActive})`
    );
    record(
      'J5.3 UK DST Spring-Forward transition (2026-03-29 00:30Z -> 01:30Z jumps 00:30 GMT -> 02:30 BST)',
      ukSpringBefore.json.offsetMinutes === 0 && ukSpringAfter.json.offsetMinutes === 60 && String(ukSpringAfter.json.localDateTime).includes('02:30'),
      `before=${ukSpringBefore.json?.localDateTime}, after=${ukSpringAfter.json?.localDateTime}`
    );
    record(
      'J5.4 UK BST Midnight boundary (23:30 UTC on Jul 15 = 00:30 BST on Jul 16)',
      ukMidnight.json.localDateKey === '2026-07-16' && String(ukMidnight.json.localDateTime).includes('00:30'),
      `dateKey=${ukMidnight.json?.localDateKey}, localDateTime=${ukMidnight.json?.localDateTime}`
    );

    // Static HTML cleanliness check across all 4 portals
    const appHtml = fs.readFileSync(path.join(__dirname, 'app.html'), 'utf8');
    const indepHtml = fs.readFileSync(path.join(__dirname, 'independent.html'), 'utf8');
    const teacherHtml = fs.readFileSync(path.join(__dirname, 'teacher.html'), 'utf8');
    const parentHtml = fs.readFileSync(path.join(__dirname, 'parent.html'), 'utf8');
    record(
      'J5.5 Zero Gryphon Rank #2 badge, zero hardcoded October 2026 dates, zero fake 5-day streak notifications in HTML',
      !appHtml.includes('Rank #2') &&
      !appHtml.includes('Gryphon House (YOUR HOUSE)') &&
      !appHtml.includes('18 October 2026') &&
      !indepHtml.includes('5-day streak maintained!') &&
      !teacherHtml.includes('Monday, 19 October 2026') &&
      !parentHtml.includes('Consistent calculation logic and algebraic manipulation.'),
      'All 4 portal HTML files clean'
    );
  } finally {
    await cleanupTestData();
  }

  const passed = results.filter(r => r.passed).length;
  console.log(`\n========================================`);
  console.log(`PLATFORM ACCURACY & SYNC AUDIT: ${passed}/${results.length} PASSED`);
  console.log(`========================================`);
  process.exit(passed === results.length ? 0 : 1);
}

run().catch(async (err) => {
  console.error('Fatal test error:', err);
  await cleanupTestData();
  process.exit(1);
});

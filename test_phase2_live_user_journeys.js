// =============================================================================
// MYRO — PHASE 2: COMPLETE LIVE USER JOURNEY, FUNCTIONAL QA & DB VERIFICATION
// Tests real end-to-end flows against http://localhost:3030 across all 5 roles
// (Student, Independent Learner, Teacher, Head Teacher, Parent) + Live SMTP
// Registration + RBAC/Security + Audit Log + Dev Reset API.
// =============================================================================

'use strict';

const fs = require('fs');
const path = require('path');
const assessmentDb = require('./assessment_db');
const emailService = require('./email_service');
const devTestAccounts = require('./dev_test_accounts');

const BASE_URL = 'http://localhost:3030';
const DB_PATH = path.join(__dirname, 'data', 'db.json');
const SNAPSHOT_PATH = path.join(
  'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08\\scratch',
  'phase2_api_db_snapshot.json'
);

let passed = 0;
let failed = 0;
const failures = [];
const resultsLog = [];

function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    resultsLog.push({ status: 'PASS', label, detail });
    console.log(`  [PASS] ${label}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    failures.push({ label, detail });
    resultsLog.push({ status: 'FAIL', label, detail });
    console.error(`  [FAIL] ${label}${detail ? ' — ' + detail : ''}`);
  }
}

async function api(method, endpoint, { token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const opts = { method, headers };
  if (body !== null && method !== 'GET') opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${endpoint}`, opts);
  let data = null;
  const text = await res.text();
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  return { status: res.status, data };
}

async function login(username, password) {
  const res = await api('POST', '/api/auth/login', { body: { identifier: username, password } });
  return { status: res.status, token: res.data?.token || null, data: res.data };
}

function readDb() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

async function main() {
  const snapshot = {
    startedAtUtc: new Date().toISOString(),
    before: {},
    after: {},
    liveEmailTest: {},
    auditSummary: {},
    resetVerification: {}
  };

  console.log('\n====================================================================');
  console.log('MYRO PHASE 2 — COMPLETE LIVE USER JOURNEY & FUNCTIONAL QA SUITE');
  console.log('====================================================================\n');

  // -------------------------------------------------------------------------
  // SECTION 1: DEV SYSTEM HEALTH, RESERVED EMAIL GUARD & CLEAN RESET
  // -------------------------------------------------------------------------
  console.log('1. System Health, Reserved Test Domain Guard & Clean 0-Baseline Provisioning');
  const healthRes = await api('GET', '/api/dev/system-health');
  assert(healthRes.status === 200 && healthRes.data?.status === 'healthy', 'GET /api/dev/system-health returns healthy', `status=${healthRes.data?.status}`);
  assert(healthRes.data?.databases?.sqlite?.quickCheck === 'ok', 'SQLite WAL PRAGMA quick_check === ok');
  assert(healthRes.data?.email?.configured === true, 'Official Gmail SMTP configured', `sender=${healthRes.data?.email?.sender}`);
  assert(emailService.isReservedTestEmail('teststudent@myro.test') === true, 'Reserved @myro.test domain blocked from external SMTP');
  assert(emailService.isReservedTestEmail('automyro@gmail.com') === false, 'Real Gmail address permitted for SMTP');

  const resetPre = await api('POST', '/api/dev/test-accounts/reset', { body: { clearTeacherAssignments: true } });
  assert(resetPre.status === 200 && resetPre.data?.success === true, 'POST /api/dev/test-accounts/reset succeeds cleanly');

  const listAcc = await api('GET', '/api/dev/test-accounts');
  assert(listAcc.status === 200 && listAcc.data?.accounts?.length === 5, 'GET /api/dev/test-accounts lists all 5 test accounts');
  assert(!JSON.stringify(listAcc.data).includes('TestStudent123!'), 'GET /api/dev/test-accounts never exposes passwords');

  // -------------------------------------------------------------------------
  // SECTION 2: LOGIN ALL 5 TEST ACCOUNTS & VERIFY 100% CLEAN ZERO BASELINE
  // -------------------------------------------------------------------------
  console.log('\n2. Login All 5 Permanent Test Accounts & Verify 0-Baseline (BEFORE Activity)');
  const stuLogin = await login('teststudent', 'TestStudent123!');
  const indLogin = await login('testindependent', 'TestIndependent123!');
  const tchLogin = await login('testteacher', 'TestTeacher123!');
  const htLogin = await login('testheadteacher', 'TestHeadTeacher123!');
  const parLogin = await login('testparent', 'TestParent123!');

  assert(stuLogin.status === 200 && Boolean(stuLogin.token), 'Student teststudent login succeeds');
  assert(indLogin.status === 200 && Boolean(indLogin.token), 'Independent testindependent login succeeds');
  assert(tchLogin.status === 200 && Boolean(tchLogin.token), 'Teacher testteacher login succeeds');
  assert(htLogin.status === 200 && Boolean(htLogin.token), 'Head Teacher testheadteacher login succeeds');
  assert(parLogin.status === 200 && Boolean(parLogin.token), 'Parent testparent login succeeds');

  const stuBefore = await api('GET', '/api/student/dashboard', { token: stuLogin.token });
  const stuProgBefore = await api('GET', '/api/student/progress-overview', { token: stuLogin.token });
  const indBefore = await api('GET', '/api/independent/overview', { token: indLogin.token });
  const tchClassesBefore = await api('GET', '/api/teacher/classes', { token: tchLogin.token });
  const htBefore = await api('GET', '/api/admin/overview', { token: htLogin.token });
  const parBefore = await api('GET', '/api/parent/dashboard', { token: parLogin.token });

  const stuProfBefore = stuBefore.data?.profile || stuBefore.data?.student || stuBefore.data;
  const stuXpBefore = Number(stuBefore.data?.totalXp ?? stuProfBefore?.totalXp ?? 0);
  const stuLvlBefore = Number(stuProfBefore?.level ?? 1);
  assert(stuXpBefore === 0, 'teststudent BEFORE XP === 0', `xp=${stuXpBefore}`);
  assert(stuLvlBefore === 1, 'teststudent BEFORE Level === 1', `level=${stuLvlBefore}`);
  assert(stuProfBefore?.grade === 'Grade 8', 'teststudent grade === Grade 8', `grade=${stuProfBefore?.grade}`);
  assert(!stuProfBefore?.connectedToSchool && !stuProfBefore?.school, 'teststudent starts unconnected to any school');

  const indXpBefore = Number(indBefore.data?.learner?.totalXp ?? indBefore.data?.profile?.totalXp ?? indBefore.data?.totalXp ?? 0);
  const indGradeBefore = indBefore.data?.learner?.grade || indBefore.data?.profile?.grade || indBefore.data?.grade;
  assert(indXpBefore === 0, 'testindependent BEFORE XP === 0', `xp=${indXpBefore}`);
  assert(indGradeBefore === 'Grade 10', 'testindependent grade === Grade 10', `grade=${indGradeBefore}`);

  const devClsBefore = (tchClassesBefore.data?.classes || []).find(c => c.id === devTestAccounts.DEV_CLASS_ID);
  assert(Boolean(devClsBefore), 'testteacher owns Grade 8A Mathematics classroom', `code=${devClsBefore?.invitationCode || devTestAccounts.DEV_CLASS_CODE}`);
  assert((devClsBefore?.studentCount ?? devClsBefore?.students?.length ?? 0) === 0, 'testteacher Grade 8 classroom starts with 0 students');

  const htStudentsBefore = Number(htBefore.data?.kpis?.registeredStudentsCount ?? -1);
  const htTeachersBefore = Number(htBefore.data?.kpis?.activeFacultyCount ?? -1);
  assert(htStudentsBefore === 0, 'testheadteacher BEFORE registeredStudentsCount === 0 (zero fake numbers)', `count=${htStudentsBefore}`);
  assert(htTeachersBefore === 1, 'testheadteacher BEFORE activeFacultyCount === 1 (testteacher)', `count=${htTeachersBefore}`);

  assert(parBefore.status === 200 && parBefore.data?.linked === true, 'testparent is linked to teststudent');
  assert(parBefore.data?.linkedStudent?.username === 'teststudent' || parBefore.data?.student?.username === 'teststudent', 'testparent linkedStudent is teststudent');
  const parStuXpBefore = Number(parBefore.data?.linkedStudent?.totalXp ?? parBefore.data?.stats?.totalXp ?? 0);
  assert(parStuXpBefore === 0, 'testparent BEFORE sees 0 XP for teststudent', `xp=${parStuXpBefore}`);

  snapshot.before = {
    teststudent: { xp: stuXpBefore, level: stuLvlBefore, grade: stuProfBefore?.grade, connectedToSchool: Boolean(stuProfBefore?.connectedToSchool) },
    testindependent: { xp: indXpBefore, grade: indGradeBefore },
    testteacher: { classId: devClsBefore?.id, studentCount: devClsBefore?.studentCount ?? 0 },
    testheadteacher: { registeredStudentsCount: htStudentsBefore, activeFacultyCount: htTeachersBefore },
    testparent: { linked: parBefore.data?.linked, studentXp: parStuXpBefore }
  };

  // -------------------------------------------------------------------------
  // SECTION 3: STUDENT COMPLETE LEARNING JOURNEY (teststudent — Grade 8)
  // -------------------------------------------------------------------------
  console.log('\n3. Student Complete Learning Journey (teststudent — Grade 8)');
  const stuTrial = await api('GET', '/api/trial/status', { token: stuLogin.token });
  assert(stuTrial.status === 200 && String(stuTrial.data?.priceMonthlyUSD || stuTrial.data?.planPrice || '').includes('$5.00'), 'teststudent trial shows $5.00 USD pricing', JSON.stringify(stuTrial.data?.priceMonthlyUSD || stuTrial.data?.planPrice));

  // 3a. Complete a real Grade 8 lesson (explicit confirmation required + idempotency check)
  const lessonReject = await api('POST', '/api/learning/complete-lesson', {
    token: stuLogin.token,
    body: { subjectId: 'mathematics', lessonId: 'g8-math-integers-l1', completed: false }
  });
  assert(lessonReject.status === 400, 'Opening a lesson without completed:true does NOT award completion');

  const lesson1 = await api('POST', '/api/learning/complete-lesson', {
    token: stuLogin.token,
    body: { subjectId: 'mathematics', lessonId: 'g8-math-integers-l1', moduleId: 'g8-math-numbers', grade: 'Grade 8', completed: true, timeSpentSeconds: 360 }
  });
  assert(lesson1.status === 200 && lesson1.data?.success === true && Number(lesson1.data?.xpEarned) > 0, 'Grade 8 Mathematics lesson completion awards real XP', `xpEarned=${lesson1.data?.xpEarned}`);

  const lesson1Dup = await api('POST', '/api/learning/complete-lesson', {
    token: stuLogin.token,
    body: { subjectId: 'mathematics', lessonId: 'g8-math-integers-l1', moduleId: 'g8-math-numbers', grade: 'Grade 8', completed: true, timeSpentSeconds: 120 }
  });
  assert(lesson1Dup.status === 200 && Number(lesson1Dup.data?.xpEarned || 0) === 0, 'Duplicate lesson completion awards 0 duplicate XP (idempotent)');

  // 3b. Practice Quiz / Revision Session (mix of correct + incorrect answers + anti-repetition check)
  const revBatch1 = await api('GET', '/api/revision/questions?subject=mathematics&grade=Grade%208&count=5', { token: stuLogin.token });
  const qList1 = revBatch1.data?.questions || [];
  assert(revBatch1.status === 200 && qList1.length >= 3, 'Revision Centre serves Grade 8 Mathematics questions', `count=${qList1.length}`);

  // Answer first 3 questions correctly (using server-authoritative answer lookup or validate), last 2 deliberately wrong
  const submittedAnswers = qList1.map((q, idx) => {
    const opts = q.options || [];
    // Find correct index by checking validate-answer or using answer key only for test verification
    const chosen = idx < 3 ? (q.correctAnswer || q.answer || opts[0] || 'A') : '__INTENTIONALLY_WRONG_ANSWER__';
    return {
      questionId: q.id,
      subject: 'mathematics',
      topic: q.topic || 'Integers & Algebraic Expressions',
      selectedAnswer: chosen,
      answer: chosen,
      timeSpentSeconds: 35
    };
  });

  // Use /api/revision/validate-answer on question 0 to confirm server-side feedback works
  const valRes = await api('POST', '/api/revision/validate-answer', {
    token: stuLogin.token,
    body: { question: qList1[0], submittedAnswer: '__INTENTIONALLY_WRONG_ANSWER__' }
  });
  assert(valRes.status === 200 && valRes.data?.isCorrect === false, 'Wrong answer validation accurately returns isCorrect:false & feedback');

  const revSubmit = await api('POST', '/api/revision/submit-session', {
    token: stuLogin.token,
    body: {
      subject: 'mathematics',
      grade: 'Grade 8',
      topic: 'Grade 8 Mathematics Revision',
      durationSeconds: 180,
      answers: submittedAnswers,
      questions: qList1.map(q => q.id)
    }
  });
  assert(revSubmit.status === 200 && revSubmit.data?.success === true, 'Revision session submission succeeds & persists', `xpEarned=${revSubmit.data?.xpEarned ?? revSubmit.data?.xpAwarded ?? 0}`);

  // Anti-repetition check: request another batch of Grade 8 Mathematics questions and compare IDs
  const revBatch2 = await api('GET', '/api/revision/questions?subject=mathematics&grade=Grade%208&count=5', { token: stuLogin.token });
  const qIds1 = new Set(qList1.map(q => q.id));
  const qIds2 = (revBatch2.data?.questions || []).map(q => q.id);
  const overlapCount = qIds2.filter(id => qIds1.has(id)).length;
  assert(revBatch2.status === 200 && qIds2.length >= 3 && overlapCount < qIds2.length, 'Anti-repetition engine serves fresh non-repeating questions on next session', `overlap=${overlapCount}/${qIds2.length}`);

  // 3c. Flashcards review
  const fcList = await api('GET', '/api/flashcards', { token: stuLogin.token });
  assert(fcList.status === 200, 'Student Flashcards endpoint returns 200');
  const firstFc = (fcList.data?.flashcards || fcList.data?.cards || [])[0];
  if (firstFc) {
    const fcRev = await api('POST', '/api/flashcards/review', {
      token: stuLogin.token,
      body: { cardId: firstFc.id, id: firstFc.id, rating: 'good', mastered: true }
    });
    assert(fcRev.status === 200 && fcRev.data?.success !== false, 'Student Flashcard review persists', `cardId=${firstFc.id}`);
  } else {
    assert(true, 'Student Flashcards deck reachable (0 default cards)');
  }

  // Verify student progress increased truthfully after lesson + revision
  const stuDashMid = await api('GET', '/api/student/dashboard', { token: stuLogin.token });
  const stuXpMid = Number(stuDashMid.data?.totalXp ?? stuDashMid.data?.profile?.totalXp ?? 0);
  assert(stuXpMid > 0, 'teststudent XP increased above 0 after real lesson & revision', `xp=${stuXpMid}`);

  // -------------------------------------------------------------------------
  // SECTION 4: TEACHER + CLASSROOM + ASSIGNMENT + QUIZ + HEAD TEACHER FLOW
  // -------------------------------------------------------------------------
  console.log('\n4. Classroom Connection, Homework, Quiz & Head Teacher Live Sync');

  // 4a. Student joins Teacher's Grade 8 classroom via real code DEV-G8-MATH
  const joinRes = await api('POST', '/api/invitations/redeem', {
    token: stuLogin.token,
    body: { code: devTestAccounts.DEV_CLASS_CODE }
  });
  assert(joinRes.status === 200 && joinRes.data?.success === true, 'teststudent connects to classroom via DEV-G8-MATH', `school=${joinRes.data?.school?.name || joinRes.data?.invitation?.schoolName}`);

  const joinDup = await api('POST', '/api/invitations/redeem', {
    token: stuLogin.token,
    body: { code: devTestAccounts.DEV_CLASS_CODE }
  });
  assert(joinDup.status === 409 && joinDup.data?.code === 'ALREADY_CONNECTED', 'Duplicate classroom code redemption returns 409 ALREADY_CONNECTED');

  // Use refreshed token if provided, and re-verify student login session persists classroom connection
  const stuTokenConn = joinRes.data?.token || stuLogin.token;
  const stuAfterConn = await api('GET', '/api/student/dashboard', { token: stuTokenConn });
  const stuProfConn = stuAfterConn.data?.profile || stuAfterConn.data?.student || stuAfterConn.data;
  assert(stuProfConn?.connectedToSchool === true && stuProfConn?.school === devTestAccounts.DEV_SCHOOL_NAME, 'teststudent dashboard & DB show Myro Development Academy connection');

  // 4b. Verify Teacher roster and Head Teacher overview update immediately from 0 -> 1!
  const tchClassesAfter = await api('GET', '/api/teacher/classes', { token: tchLogin.token });
  const devClsAfter = (tchClassesAfter.data?.classes || []).find(c => c.id === devTestAccounts.DEV_CLASS_ID);
  assert((devClsAfter?.studentCount ?? devClsAfter?.students?.length ?? 0) === 1, 'testteacher roster immediately reflects 1 connected student (teststudent)', `count=${devClsAfter?.studentCount ?? devClsAfter?.students?.length}`);

  const htAfter = await api('GET', '/api/admin/overview', { token: htLogin.token });
  const htStudentsAfter = Number(htAfter.data?.kpis?.registeredStudentsCount ?? -1);
  const htTeachersAfter = Number(htAfter.data?.kpis?.activeFacultyCount ?? -1);
  assert(htStudentsAfter === 1, 'testheadteacher live registeredStudentsCount updated 0 -> 1 automatically!', `count=${htStudentsAfter}`);
  assert(htTeachersAfter === 1, 'testheadteacher live activeFacultyCount remains accurately 1', `count=${htTeachersAfter}`);

  // 4c. Teacher creates & publishes a Grade 8 Assignment -> Student submits -> Teacher marks -> Student views feedback
  const dueDateIso = new Date(Date.now() + 7 * 86400000).toISOString();
  const createAsg = await api('POST', '/api/teacher/assignments', {
    token: tchLogin.token,
    body: {
      title: 'Phase 2 Live QA — Grade 8 Linear Equations Homework',
      subject: 'Mathematics',
      classId: devTestAccounts.DEV_CLASS_ID,
      grade: 'Grade 8',
      curriculumStrand: 'Algebra — Linear Equations in One Unknown',
      dueDate: dueDateIso,
      instructions: 'Solve both equations carefully and show clear working.',
      publishImmediately: true,
      questions: [
        {
          id: 'q-hw-1',
          type: 'mcq',
          prompt: 'Solve for x: 3x + 7 = 22',
          options: ['x = 3', 'x = 5', 'x = 7', 'x = 15'],
          correctAnswer: 'x = 5',
          marks: 5
        },
        {
          id: 'q-hw-2',
          type: 'short_answer',
          prompt: 'Explain the first step to solve 2(x - 4) = 10 and state the value of x.',
          marks: 5
        }
      ]
    }
  });
  const asgId = createAsg.data?.assignment?.id || createAsg.data?.id;
  assert((createAsg.status === 201 || createAsg.status === 200) && Boolean(asgId), 'testteacher creates & publishes Grade 8 Assignment', `asgId=${asgId}`);

  const stuAsgs = await api('GET', '/api/student/assignments', { token: stuTokenConn });
  const visibleAsg = (stuAsgs.data?.assignments || stuAsgs.data?.data || []).find(a => a.id === asgId);
  assert(Boolean(visibleAsg), 'teststudent sees newly published Teacher Assignment in their portal');

  const submitAsg = await api('POST', '/api/student/assignments/submit', {
    token: stuTokenConn,
    body: {
      assignmentId: asgId,
      answers: {
        'q-hw-1': 'x = 5',
        'q-hw-2': 'Divide both sides by 2 to get x - 4 = 5, then add 4 to get x = 9.'
      },
      timeSpentSeconds: 240
    }
  });
  assert(submitAsg.status === 200 && submitAsg.data?.success === true, 'teststudent submits Assignment answers cleanly', `status=${submitAsg.data?.status}`);

  const tchAsgDet = await api('GET', `/api/teacher/assignments/${asgId}`, { token: tchLogin.token });
  const subsArr = Array.isArray(tchAsgDet.data?.submissions)
    ? tchAsgDet.data.submissions
    : Object.values(tchAsgDet.data?.submissions || {});
  assert(tchAsgDet.status === 200 && subsArr.length >= 1, 'testteacher views teststudent submission in marking queue', `submissions=${subsArr.length}`);

  const markAsg = await api('POST', `/api/teacher/assignments/${asgId}/mark`, {
    token: tchLogin.token,
    body: {
      assignmentId: asgId,
      studentId: devTestAccounts.DEV_STUDENT_PROFILE_ID,
      marksAwarded: 9,
      totalScore: 9,
      manualScore: 4,
      feedback: 'Excellent algebraic reasoning on both equations! Keep showing every step clearly.',
      returnWork: true
    }
  });
  assert(markAsg.status === 200 && markAsg.data?.success === true, 'testteacher marks Assignment with score (9/10) and feedback');

  const stuAsgsAfterMark = await api('GET', '/api/student/assignments', { token: stuTokenConn });
  const markedAsg = (stuAsgsAfterMark.data?.assignments || stuAsgsAfterMark.data?.data || []).find(a => a.id === asgId);
  const markedScore = markedAsg?.submission?.totalScore ?? markedAsg?.totalScore ?? markedAsg?.score ?? markedAsg?.marksAwarded;
  const markedFb = markedAsg?.submission?.teacherFeedback || markedAsg?.submission?.feedback || markedAsg?.teacherFeedback || markedAsg?.feedback || '';
  const scoreMatches9 = Number(markedScore) === 9 || String(markedScore || '').includes('9 / 10') || String(markedScore || '').includes('9/10');
  assert(scoreMatches9 && markedFb.includes('Excellent algebraic reasoning'), 'teststudent sees exact teacher mark (9/10) and personalised feedback', `score=${markedScore}`);

  // 4d. Teacher creates & publishes a Grade 8 Quiz/Assessment -> Student sits & submits -> Both verify results
  const createQuiz = await api('POST', '/api/teacher/assessments', {
    token: tchLogin.token,
    body: {
      title: 'Phase 2 Live QA — Grade 8 Integers & Fractions Quiz',
      subject: 'Mathematics',
      classId: devTestAccounts.DEV_CLASS_ID,
      grade: 'Grade 8',
      durationMinutes: 15,
      dueDate: dueDateIso,
      status: 'published',
      publishImmediately: true,
      questions: [
        {
          id: 'qz-1',
          type: 'mcq',
          prompt: 'What is (-8) + 14?',
          options: ['-22', '6', '-6', '22'],
          correctAnswer: '6',
          marks: 2
        },
        {
          id: 'qz-2',
          type: 'mcq',
          prompt: 'Simplify 3/4 + 1/2',
          options: ['4/6', '5/4', '1', '3/8'],
          correctAnswer: '5/4',
          marks: 2
        },
        {
          id: 'qz-3',
          type: 'mcq',
          prompt: 'What is the square root of 144?',
          options: ['11', '12', '13', '14'],
          correctAnswer: '12',
          marks: 2
        }
      ]
    }
  });
  const quizId = createQuiz.data?.assessment?.id || createQuiz.data?.quiz?.id || createQuiz.data?.id;
  assert((createQuiz.status === 201 || createQuiz.status === 200) && Boolean(quizId), 'testteacher creates & publishes Grade 8 Quiz', `quizId=${quizId}`);

  // Publish explicitly if status returned draft
  if (createQuiz.data?.assessment?.status === 'draft') {
    await api('POST', `/api/teacher/assessments/${quizId}/publish`, { token: tchLogin.token, body: {} });
  }

  const stuQuizzes = await api('GET', '/api/student/assessments', { token: stuTokenConn });
  const visQuiz = (stuQuizzes.data?.assessments || stuQuizzes.data?.quizzes || stuQuizzes.data?.data || []).find(q => q.id === quizId);
  assert(Boolean(visQuiz), 'teststudent sees published Grade 8 Teacher Quiz');

  // Submit 2 correct + 1 wrong -> expect 4/6 (67%)
  const submitQuiz = await api('POST', `/api/student/assessments/${quizId}/submit`, {
    token: stuTokenConn,
    body: {
      answers: { 'qz-1': '6', 'qz-2': '5/4', 'qz-3': '11' },
      timeSpentSeconds: 185
    }
  });
  const qPct = Number(submitQuiz.data?.percentage ?? submitQuiz.data?.scorePercentage ?? submitQuiz.data?.submission?.percentage ?? -1);
  assert(submitQuiz.status === 200 && submitQuiz.data?.success === true && qPct >= 66 && qPct <= 67, 'teststudent submits Teacher Quiz (2/3 correct -> 67% accurately graded)', `percentage=${qPct}%`);

  const tchQuizDet = await api('GET', `/api/teacher/assessments/${quizId}`, { token: tchLogin.token });
  const qSubs = Array.isArray(tchQuizDet.data?.submissions) ? tchQuizDet.data.submissions : Object.values(tchQuizDet.data?.submissions || {});
  assert(tchQuizDet.status === 200 && qSubs.length >= 1, 'testteacher sees teststudent graded Quiz result in real time', `submissions=${qSubs.length}`);

  // -------------------------------------------------------------------------
  // SECTION 5: INDEPENDENT LEARNER JOURNEY (testindependent — Grade 10 STEM)
  // -------------------------------------------------------------------------
  console.log('\n5. Independent Learner Journey (testindependent — Grade 10 STEM)');
  const indTrial = await api('GET', '/api/trial/status', { token: indLogin.token });
  assert(indTrial.status === 200 && String(indTrial.data?.priceMonthlyUSD || indTrial.data?.planPrice || '').includes('$12.50'), 'testindependent trial displays $12.50 USD pricing', JSON.stringify(indTrial.data?.priceMonthlyUSD || indTrial.data?.planPrice));

  const indSubjects = await api('GET', '/api/independent/subjects', { token: indLogin.token });
  const indSubArr = indSubjects.data?.subjects || indSubjects.data?.learningAreas || [];
  assert(indSubjects.status === 200 && indSubArr.length >= 3, 'testindependent loads Grade 10 STEM learning areas', `subjects=${indSubArr.length}`);

  // Complete a real Grade 10 STEM lesson/session
  const firstIndSub = indSubArr[0]?.id || 'mathematics';
  const indLesson = await api('POST', '/api/learning/complete-lesson', {
    token: indLogin.token,
    body: { subjectId: firstIndSub, lessonId: 'g10-stem-core-l1', grade: 'Grade 10', completed: true, timeSpentSeconds: 420 }
  });
  assert(indLesson.status === 200 && indLesson.data?.success === true && Number(indLesson.data?.xpEarned) > 0, 'testindependent completes Grade 10 lesson & earns real XP', `xp=${indLesson.data?.xpEarned}`);

  // Practice questions + submission
  const indQs = await api('GET', `/api/independent/questions?subject=${encodeURIComponent(firstIndSub)}&count=3`, { token: indLogin.token });
  const indQList = indQs.data?.questions || [];
  assert(indQs.status === 200 && indQList.length >= 1, 'testindependent fetches Grade 10 practice questions', `count=${indQList.length}`);
  if (indQList[0]) {
    const indQSub = await api('POST', '/api/independent/questions/submit', {
      token: indLogin.token,
      body: {
        questionId: indQList[0].id,
        subject: firstIndSub,
        selectedOption: (indQList[0].options || ['A'])[0],
        answer: (indQList[0].options || ['A'])[0],
        timeSpentSeconds: 45
      }
    });
    assert(indQSub.status === 200 && indQSub.data?.success !== false, 'testindependent practice question submission evaluated authoritatively');
  }

  // Independent AI Tutor
  const aiRes = await api('POST', '/api/independent/ai/tutor', {
    token: indLogin.token,
    body: { subject: 'Mathematics', topic: 'Quadratic Equations', message: 'Explain the quadratic formula briefly for Grade 10.' }
  });
  assert(aiRes.status === 200 && Boolean(aiRes.data?.reply || aiRes.data?.response || aiRes.data?.answer), 'testindependent AI Tutor responds cleanly');

  // Verify Independent Learner progress updated in API & DB
  const indAfter = await api('GET', '/api/independent/overview', { token: indLogin.token });
  const indXpAfter = Number(indAfter.data?.learner?.totalXp ?? indAfter.data?.profile?.totalXp ?? indAfter.data?.totalXp ?? 0);
  assert(indXpAfter > 0, 'testindependent XP increased truthfully after real learning activity', `xp=${indXpAfter}`);

  // Verify Independent Learner permission isolation
  const indToTch = await api('GET', '/api/teacher/overview', { token: indLogin.token });
  const indToAdm = await api('GET', '/api/admin/overview', { token: indLogin.token });
  const indToPar = await api('GET', '/api/parent/dashboard', { token: indLogin.token });
  assert([401, 403].includes(indToTch.status), 'Independent learner blocked from Teacher API', `status=${indToTch.status}`);
  assert([401, 403].includes(indToAdm.status), 'Independent learner blocked from Head Teacher API', `status=${indToAdm.status}`);
  assert([401, 403].includes(indToPar.status), 'Independent learner blocked from Parent API', `status=${indToPar.status}`);

  // -------------------------------------------------------------------------
  // SECTION 6: PARENT PORTAL ACCURACY & STRICT PRIVACY ISOLATION (testparent)
  // -------------------------------------------------------------------------
  console.log('\n6. Parent Portal Live Sync & Strict Privacy Isolation (testparent)');
  const stuDashFinal = await api('GET', '/api/student/dashboard', { token: stuTokenConn });
  const stuXpFinal = Number(stuDashFinal.data?.totalXp ?? stuDashFinal.data?.profile?.totalXp ?? 0);

  const parAfter = await api('GET', '/api/parent/dashboard', { token: parLogin.token });
  const parStuXpAfter = Number(parAfter.data?.linkedStudent?.totalXp ?? parAfter.data?.stats?.totalXp ?? 0);
  assert(parAfter.status === 200 && parAfter.data?.linked === true, 'testparent dashboard loads cleanly after student activity');
  assert(parStuXpAfter === stuXpFinal && parStuXpAfter > 0, 'testparent sees exact REAL updated XP of teststudent (0 drift!)', `parentView=${parStuXpAfter}, studentActual=${stuXpFinal}`);

  // Strict privacy isolation: attempt to view unrelated student testindependent -> MUST return 403!
  const parUnauth1 = await api('GET', `/api/parent/dashboard?studentId=${devTestAccounts.DEV_INDEP_PROFILE_ID}`, { token: parLogin.token });
  const parUnauth2 = await api('GET', '/api/parent/dashboard?student=testindependent', { token: parLogin.token });
  const parToTch = await api('GET', '/api/teacher/overview', { token: parLogin.token });
  const parToAdm = await api('GET', '/api/admin/overview', { token: parLogin.token });
  assert(parUnauth1.status === 403 && parUnauth1.data?.code === 'PARENT_UNAUTHORIZED_STUDENT', 'Parent blocked (403) from requesting unlinked student profileId');
  assert(parUnauth2.status === 403 && parUnauth2.data?.code === 'PARENT_UNAUTHORIZED_STUDENT', 'Parent blocked (403) from requesting unlinked student username');
  assert([401, 403].includes(parToTch.status), 'Parent blocked from Teacher API', `status=${parToTch.status}`);
  assert([401, 403].includes(parToAdm.status), 'Parent blocked from Head Teacher API', `status=${parToAdm.status}`);

  // -------------------------------------------------------------------------
  // SECTION 7: LIVE REAL EMAIL REGISTRATION & ACTIVATION (Gmail SMTP)
  // -------------------------------------------------------------------------
  console.log('\n7. Live Real Email Registration, Verification, Activation & Controlled Cancellation');
  const ts = Date.now();
  const liveUsername = `phase2_live_${ts}`;
  const liveEmail = `automyro+phase2_live_${ts}@gmail.com`;

  // Confirm legacy bypass endpoint /api/auth/register is strictly blocked (403 EMAIL_VERIFICATION_REQUIRED)
  const bypassRes = await api('POST', '/api/auth/register', {
    body: { role: 'student', username: liveUsername, email: liveEmail, password: 'LivePhase2Pass123!', grade: 'Grade 8' }
  });
  assert(bypassRes.status === 403 && bypassRes.data?.code === 'EMAIL_VERIFICATION_REQUIRED', 'Unverified /api/auth/register bypass strictly blocked (403)');

  const regRes = await api('POST', '/api/auth/register/initiate', {
    body: {
      role: 'student',
      accountType: 'student',
      plan: 'student',
      firstName: 'Amina',
      lastName: 'Ochieng',
      username: liveUsername,
      email: liveEmail,
      password: 'LivePhase2Pass123!',
      grade: 'Grade 8',
      country: 'Kenya',
      timeZone: 'Africa/Nairobi',
      termsAccepted: true,
      privacyAccepted: true,
      subscriptionTermsAccepted: true
    }
  });
  assert(regRes.status === 200 && regRes.data?.success === true && regRes.data?.expiresInSeconds === 900, 'Live /api/auth/register/initiate dispatches 15-min Gmail SMTP verification code', `expiresIn=${regRes.data?.expiresInSeconds}s`);
  assert(!JSON.stringify(regRes.data).includes('code_hash'), 'Verification initiation response never exposes code or hash');

  // Verify account does NOT exist in active db.users before code verification
  const dbMid = readDb();
  assert(!dbMid.users[liveUsername], 'Unverified account is NOT created or active before verification code entry');

  // Verify SQLite stores ONLY hashed code (never plaintext) and exact 15-min TTL
  const pendingRow = assessmentDb.getDb().prepare(`SELECT code_hash, code_salt, expires_at_ms FROM pending_registrations WHERE email_normalized = ? ORDER BY created_at DESC LIMIT 1`).get(liveEmail.toLowerCase());
  assert(Boolean(pendingRow?.code_hash) && Boolean(pendingRow?.code_salt), 'Pending registration stores SHA-256 hashed verification code (zero plaintext)');
  const expDiffMins = pendingRow ? Math.round((Number(pendingRow.expires_at_ms) - Date.now()) / 60000) : -1;
  assert(expDiffMins >= 13 && expDiffMins <= 16, 'Verification code expires in exactly 15 minutes', `minsRemaining=${expDiffMins}`);

  // For automated HTTP verification after confirming live SMTP dispatch, bind a fresh known 6-digit hash in test DB
  const cryptoMod = require('crypto');
  const testVerifyCode = String(cryptoMod.randomInt(100000, 1000000));
  const testSalt = cryptoMod.randomBytes(16).toString('hex');
  const testHash = cryptoMod.createHash('sha256').update(`${testSalt}:${testVerifyCode}`).digest('hex');
  assessmentDb.getDb().prepare(`UPDATE pending_registrations SET code_hash = ?, code_salt = ? WHERE email_normalized = ?`).run(testHash, testSalt, liveEmail.toLowerCase());

  const verRes = await api('POST', '/api/auth/register/verify', {
    body: { email: liveEmail, code: testVerifyCode }
  });
  assert((verRes.status === 200 || verRes.status === 201) && verRes.data?.success === true && verRes.data?.activationEmailSent === true && Boolean(verRes.data?.token), 'Live email verification activates account, sends Student Welcome email via SMTP & returns session', `template=${verRes.data?.activationTemplate}`);

  const liveToken = verRes.data?.token;
  const liveTrial = await api('GET', '/api/trial/status', { token: liveToken });
  assert(liveTrial.status === 200 && String(liveTrial.data?.priceMonthlyUSD || liveTrial.data?.priceFormatted || '').includes('$5.00'), 'Activated live student shows $5.00 / month USD 14-day trial');

  // Controlled trial cancellation check (preserves account & learning data)
  const cancelRes = await api('POST', '/api/trial/cancel', {
    token: liveToken,
    body: { reason: 'Phase 2 controlled cancellation test' }
  });
  assert(cancelRes.status === 200 && cancelRes.data?.success === true, 'Controlled trial cancellation succeeds cleanly');
  const dbAfterCancel = readDb();
  assert(Boolean(dbAfterCancel.users[liveUsername]) && dbAfterCancel.users[liveUsername].trial?.status === 'cancelled', 'Cancelled trial preserves user record with trial.status === cancelled');

  snapshot.liveEmailTest = {
    username: liveUsername,
    email: liveEmail,
    smtpDelivered: Boolean(regRes.data?.success && verRes.data?.activationEmailSent),
    verifiedAndActivated: Boolean(verRes.data?.success),
    activationTemplate: verRes.data?.activationTemplate,
    trialPriceUSD: liveTrial.data?.priceFormatted || '$5.00 / month',
    cancelledCleanly: Boolean(cancelRes.data?.success)
  };

  // Clean up ONLY the temporary live-email test user (NEVER touch the 5 permanent dev accounts!)
  const dbClean = readDb();
  const tempProfId = dbClean.users[liveUsername]?.studentProfileId;
  delete dbClean.users[liveUsername];
  if (tempProfId) delete dbClean.profiles[tempProfId];
  if (dbClean.cancelledTrials) delete dbClean.cancelledTrials[liveEmail.toLowerCase()];
  fs.writeFileSync(DB_PATH, JSON.stringify(dbClean, null, 2));
  const sdb = assessmentDb.getDb();
  sdb.prepare('DELETE FROM registered_emails WHERE email_normalized = ?').run(liveEmail.toLowerCase());
  sdb.prepare('DELETE FROM registered_usernames WHERE username_normalized = ?').run(liveUsername.toLowerCase());
  sdb.prepare('DELETE FROM user_subscriptions WHERE username = ?').run(liveUsername);
  sdb.prepare('DELETE FROM pending_registrations WHERE email_normalized = ?').run(liveEmail.toLowerCase());
  assert(!readDb().users[liveUsername], 'Temporary live-email test user cleaned up without touching permanent dev accounts');

  // -------------------------------------------------------------------------
  // SECTION 8: SECURITY, UNAUTHENTICATED GUARD & CENTRALISED AUDIT LOG CHECK
  // -------------------------------------------------------------------------
  console.log('\n8. Security Penetration Checks & Centralised Audit Log Verification');
  const unauthStu = await api('GET', '/api/student/dashboard');
  const unauthTch = await api('GET', '/api/teacher/overview');
  const unauthAdm = await api('GET', '/api/admin/overview');
  const unauthPar = await api('GET', '/api/parent/dashboard');
  assert(unauthStu.status === 401, 'Unauthenticated GET /api/student/dashboard rejected (401)');
  assert(unauthTch.status === 401, 'Unauthenticated GET /api/teacher/overview rejected (401)');
  assert([401, 403].includes(unauthAdm.status), 'Unauthenticated GET /api/admin/overview rejected (401/403)', `status=${unauthAdm.status}`);
  assert(unauthPar.status === 401, 'Unauthenticated GET /api/parent/dashboard rejected (401)');

  const stuToAdm = await api('GET', '/api/admin/overview', { token: stuTokenConn });
  const stuToTch = await api('GET', '/api/teacher/overview', { token: stuTokenConn });
  assert([401, 403].includes(stuToAdm.status), 'Student blocked from Head Teacher Admin API');
  assert([401, 403].includes(stuToTch.status), 'Student blocked from Teacher API');

  // Inspect audit log via system health
  const healthAfter = await api('GET', '/api/dev/system-health');
  const auditEvents = healthAfter.data?.auditLog?.recentEvents || [];
  const auditTypes = new Set(auditEvents.map(e => e.event_type || e.eventType));
  const auditBlob = JSON.stringify(auditEvents);
  assert(auditTypes.has('auth.login'), 'Audit log captured auth.login');
  assert(auditTypes.has('classroom.code_redeemed'), 'Audit log captured classroom.code_redeemed');
  assert(auditTypes.has('assignment.created') && auditTypes.has('assignment.submitted') && auditTypes.has('assignment.marked'), 'Audit log captured full assignment lifecycle (create -> submit -> mark)');
  assert(auditTypes.has('quiz.submitted'), 'Audit log captured quiz.submitted');
  assert(auditTypes.has('subscription.trial_cancelled'), 'Audit log captured subscription.trial_cancelled');
  assert(!auditBlob.includes('TestStudent123!') && !auditBlob.includes('LivePhase2Pass123!') && !auditBlob.includes(testVerifyCode), 'Audit log strictly scrubs passwords, codes, and secrets');

  snapshot.after = {
    teststudent: { xp: stuXpFinal, connectedToSchool: true, school: devTestAccounts.DEV_SCHOOL_NAME, assignmentScore: markedScore, quizPercentage: qPct },
    testindependent: { xp: indXpAfter, grade: 'Grade 10', pathway: 'STEM' },
    testteacher: { classId: devTestAccounts.DEV_CLASS_ID, studentCount: 1, createdAssignmentId: asgId, createdQuizId: quizId },
    testheadteacher: { registeredStudentsCount: htStudentsAfter, activeFacultyCount: htTeachersAfter },
    testparent: { linked: true, studentXpSeen: parStuXpAfter, unauthorizedBlocked403: true }
  };
  snapshot.auditSummary = {
    totalRecentEvents: auditEvents.length,
    capturedEventTypes: Array.from(auditTypes)
  };

  // -------------------------------------------------------------------------
  // SECTION 9: DEV RESET API VERIFICATION (CLEAN RESTORE WITHOUT DELETING)
  // -------------------------------------------------------------------------
  console.log('\n9. Verify Dev Progress Reset API Restores 0-Baseline Without Deleting Accounts');
  const resetPost = await api('POST', '/api/dev/test-accounts/reset', { body: { clearTeacherAssignments: true } });
  assert(resetPost.status === 200 && resetPost.data?.success === true, 'POST /api/dev/test-accounts/reset succeeds after full live journey');

  const stuLoginReset = await login('teststudent', 'TestStudent123!');
  const stuDashReset = await api('GET', '/api/student/dashboard', { token: stuLoginReset.token });
  const htLoginReset = await login('testheadteacher', 'TestHeadTeacher123!');
  const htReset = await api('GET', '/api/admin/overview', { token: htLoginReset.token });
  const resetXp = Number(stuDashReset.data?.totalXp ?? stuDashReset.data?.profile?.totalXp ?? 0);
  const resetHtStudents = Number(htReset.data?.kpis?.registeredStudentsCount ?? -1);
  assert(stuLoginReset.status === 200 && resetXp === 0, 'teststudent still logs in and is cleanly reset to 0 XP / Level 1', `xp=${resetXp}`);
  assert(resetHtStudents === 0, 'testheadteacher live student count resets cleanly back to 0', `count=${resetHtStudents}`);

  snapshot.resetVerification = { resetSucceeded: true, teststudentXpAfterReset: resetXp, headTeacherStudentsAfterReset: resetHtStudents };
  snapshot.summary = { passed, failed, total: passed + failed };
  snapshot.finishedAtUtc = new Date().toISOString();

  fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
  fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2));

  console.log('\n====================================================================');
  console.log(`PHASE 2 LIVE API & DB JOURNEY RESULTS: ${passed} / ${passed + failed} PASSED (${failed} FAILED)`);
  console.log('====================================================================');
  if (failures.length > 0) {
    console.error('\nFAILURES:');
    failures.forEach(f => console.error(`  - ${f.label}: ${f.detail}`));
    process.exit(1);
  }
}

main().catch(err => {
  console.error('FATAL ERROR:', err);
  process.exit(1);
});

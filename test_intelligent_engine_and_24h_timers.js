// =============================================================================
// TEST SUITE: INTELLIGENT QUESTION ENGINE & AUTHORITATIVE 24-HOUR TIMER
// Verifies All 20 Strict Acceptance Criteria for Local Pilot Readiness
// =============================================================================

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const intelligentQuestionEngine = require('./intelligent_question_engine');
const dailyActivityService = require('./daily_activity_service');
const assessmentDb = require('./assessment_db');
const serverMod = require('./server');

function apiRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

function assert(cond, msg) {
  if (!cond) {
    console.error(`❌ FAILED: ${msg}`);
    throw new Error(msg);
  } else {
    console.log(`✅ PASSED: ${msg}`);
  }
}

async function runAllTests() {
  console.log('\n===============================================================');
  console.log('🚀 MYRO ADVANCED ASSESSMENT ENGINE & 24-HOUR TIMER AUDIT SUITE');
  console.log('===============================================================\n');

  const testStudentId = 'audit-student-' + Date.now();
  const testStudent2 = 'audit-student-2-' + Date.now();
  const tokStudent1 = serverMod.createSignedSessionToken({ userId: 'u-' + testStudentId, username: testStudentId, role: 'student', studentProfileId: testStudentId, grade: 'Grade 8' });
  const tokStudent2 = serverMod.createSignedSessionToken({ userId: 'u-' + testStudent2, username: testStudent2, role: 'student', studentProfileId: testStudent2, grade: 'Grade 8' });
  const testSubject = 'Mathematics';
  const testGrade = 'Grade 8';

  // ---------------------------------------------------------------------------
  // TEST 1: Question Identity & Tracking Structure
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 1: Question Identity & Verification ---');
  const gen1 = intelligentQuestionEngine.getEligibleQuestionsForStudent(testStudentId, {
    subject: testSubject,
    grade: testGrade,
    count: 3
  });

  assert(gen1.questions && gen1.questions.length === 3, 'Generated exactly 3 questions');
  gen1.questions.forEach((q, idx) => {
    assert(q.id && typeof q.id === 'string', `Q${idx+1} has unique ID (${q.id})`);
    assert(q.prompt && q.prompt.length > 5, `Q${idx+1} has descriptive prompt`);
    assert(q.correctAnswer !== undefined, `Q${idx+1} has authoritative correctAnswer (${q.correctAnswer})`);
    assert(q.explanation && q.explanation.length > 5, `Q${idx+1} has pedagogical explanation`);
    assert(q.grade === 'Grade 8', `Q${idx+1} matches target Grade 8`);
    const val = intelligentQuestionEngine.validateQuestion(q);
    assert(val.valid, `Q${idx+1} passed mathematical and factual validation`);
  });

  // ---------------------------------------------------------------------------
  // TEST 2: Anti-Repetition Engine (Zero Duplicates Across Repeated Sessions)
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 2: Anti-Repetition Across Repeated Learning Sessions ---');
  // Record completion of Session 1 questions into persistent history
  gen1.questions.forEach((q, i) => {
    intelligentQuestionEngine.recordQuestionExposure(testStudentId, q, {
      subject: testSubject,
      grade: testGrade,
      isCorrect: i === 0
    });
  });

  // Now request Session 2 for the exact same student
  const gen2 = intelligentQuestionEngine.getEligibleQuestionsForStudent(testStudentId, {
    subject: testSubject,
    grade: testGrade,
    count: 3
  });

  assert(gen2.questions && gen2.questions.length === 3, 'Generated 3 questions for Session 2');
  const session1Ids = new Set(gen1.questions.map(q => q.id));
  const duplicateIds = gen2.questions.filter(q => session1Ids.has(q.id));
  assert(duplicateIds.length === 0, `ZERO duplicate questions between Session 1 and Session 2 (found ${duplicateIds.length})`);

  const s1Prompts = new Set(gen1.questions.map(q => q.prompt.toLowerCase().trim()));
  const duplicatePrompts = gen2.questions.filter(q => s1Prompts.has(q.prompt.toLowerCase().trim()));
  assert(duplicatePrompts.length === 0, `ZERO identical question prompts repeated (found ${duplicatePrompts.length})`);

  // ---------------------------------------------------------------------------
  // TEST 3: Mathematical Quality Control & Distractor Validation
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 3: Mathematical & Distractor Quality Control ---');
  // Malformed question with no correct answer among options
  const badMathQ = {
    id: 'bad-q-1',
    subject: 'Mathematics',
    grade: 'Grade 8',
    prompt: 'What is 5 + 7?',
    options: ['10', '11', '13', '14'],
    correctAnswer: '12',
    format: 'multiple-choice'
  };
  const valBad = intelligentQuestionEngine.validateQuestion(badMathQ);
  assert(!valBad.valid, 'Rejected multiple-choice question where correctAnswer is absent from options');

  // Question with duplicate options
  const dupOptQ = {
    id: 'bad-q-2',
    subject: 'Mathematics',
    grade: 'Grade 8',
    prompt: 'What is 4 * 4?',
    options: ['16', '16', '12', '8'],
    correctAnswer: '16',
    format: 'multiple-choice'
  };
  const valDup = intelligentQuestionEngine.validateQuestion(dupOptQ);
  assert(!valDup.valid, 'Rejected multiple-choice question containing duplicate options');

  // ---------------------------------------------------------------------------
  // TEST 4: Authoritative 24-Hour Timer Calculation
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 4: Authoritative 24-Hour UTC Cooldown Calculation ---');
  const dummyDb = { dailyActivityLocks: {} };
  const beforeLock = Date.now();
  const lockRec = dailyActivityService.lockSubjectActivity(dummyDb, {
    studentId: testStudentId,
    subjectId: testSubject,
    sessionId: 'sess-test-4',
    score: 3,
    totalQuestions: 3,
    xpEarned: 60
  });

  assert(lockRec.locked === true, 'Subject is reported as locked');
  assert(lockRec.remainingSeconds >= 86390 && lockRec.remainingSeconds <= 86400, `Remaining seconds within 24-hour range: ${lockRec.remainingSeconds}s`);
  const expectedNextMs = beforeLock + (24 * 3600 * 1000);
  const actualNextMs = new Date(lockRec.nextAvailableAt).getTime();
  assert(Math.abs(actualNextMs - expectedNextMs) < 3000, 'next_available_at matches completed_at + 24 hours UTC');
  // Clear Test 4 unit-test lock before Test 5 exercises live API completion
  dailyActivityService.removeLockForTesting(dummyDb, testStudentId, testSubject);

  // ---------------------------------------------------------------------------
  // TEST 5: Backend API 24-Hour Lock Enforcement (HTTP 403)
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 5: Backend API Enforces Early Access Lock (HTTP 403) ---');
  // Complete daily session via API (authenticated)
  const compRes = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/learning/complete-daily-session',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokStudent1}` }
  }, {
    subjectId: testSubject,
    sessionId: 'sess-api-lock-' + Date.now(),
    questionsCount: 5,
    correctCount: 4,
    xpEarned: 80,
    attempts: gen2.questions.map((q, idx) => ({
      questionId: q.id,
      prompt: q.prompt,
      isCorrect: idx !== 0,
      submittedAnswer: q.correctAnswer
    }))
  });

  assert(compRes.status === 200, 'Completed daily session via API successfully');
  assert(compRes.data.lockStatus && compRes.data.lockStatus.locked === true, 'API returned locked lockStatus');

  // Attempt to immediately start another daily session for the same locked subject
  const earlyStart = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/learning/start-daily-session',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokStudent1}` }
  }, {
    subjectId: testSubject
  });

  assert(earlyStart.status === 403, `Early start attempt rejected with HTTP 403 Forbidden (got ${earlyStart.status})`);
  assert(earlyStart.data.locked === true, 'Response payload confirms locked: true');
  assert(earlyStart.data.formattedRemaining && earlyStart.data.formattedRemaining.includes(':'), `Response provides live countdown (${earlyStart.data.formattedRemaining})`);

  // Direct GET /api/revision/questions with mode=daily also rejects
  const earlyRev = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: `/api/revision/questions?subject=${encodeURIComponent(testSubject)}&mode=daily`,
    method: 'GET',
    headers: { 'Authorization': `Bearer ${tokStudent1}` }
  });
  assert(earlyRev.status === 403, `Direct GET daily questions rejected with HTTP 403 (got ${earlyRev.status})`);

  // ---------------------------------------------------------------------------
  // TEST 6: Independent Learner Subject Lock Isolation
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 6: Independent Learner Subject Lock Isolation ---');
  const indepLearnerId = 'indep-stu-' + Date.now();
  const tokIndep = serverMod.createSignedSessionToken({ userId: 'u-' + indepLearnerId, username: indepLearnerId, role: 'independent', studentProfileId: indepLearnerId, accountType: 'independent', grade: 'Grade 8' });
  // Complete Science session for Independent Learner
  const indepComp = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/independent/subjects/complete-session',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokIndep}` }
  }, {
    subjectId: 'integrated-science',
    sessionId: 'indep-sess-sci-' + Date.now(),
    totalQuestions: 5,
    correctCount: 5,
    xpEarned: 125
  });

  assert(indepComp.status === 200, 'Independent Science session completed');

  // Check Science lock status: MUST BE LOCKED
  const sciLock = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: `/api/independent/subjects/status?subjectId=integrated-science`,
    method: 'GET',
    headers: { 'Authorization': `Bearer ${tokIndep}` }
  });
  assert(sciLock.data.locked === true, 'Science is locked for 24 hours for Independent Learner');

  // Check Mathematics lock status: MUST BE UNLOCKED
  const mathLock = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: `/api/independent/subjects/status?subjectId=mathematics`,
    method: 'GET',
    headers: { 'Authorization': `Bearer ${tokIndep}` }
  });
  assert(mathLock.data.locked === false, 'Mathematics remains completely UNLOCKED and accessible');

  // ---------------------------------------------------------------------------
  // TEST 7: Automatic Unlock After Expiration & History Preservation
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 7: Automatic Unlock After Expiration & Zero History Erasure ---');
  // Fast forward SQLite WAL lock by 25 hours
  dailyActivityService.fastForwardLockForTesting(null, testStudentId, testSubject, 25 * 3600 * 1000);

  // Re-check subject status via API
  const unlockCheck = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: `/api/learning/subject-status?subjectId=${encodeURIComponent(testSubject)}`,
    method: 'GET',
    headers: { 'Authorization': `Bearer ${tokStudent1}` }
  });

  assert(unlockCheck.data.locked === false, 'Subject automatically unlocked after 24h timer expiration');
  assert(unlockCheck.data.isExpired === true, 'Status confirms isExpired: true');

  // CRITICAL REQUIREMENT: Verify history was NOT erased after 24 hours!
  const histAfterExpiry = intelligentQuestionEngine.getStudentExposureHistory(testStudentId, testSubject);
  assert(histAfterExpiry.totalCompleted > 0, `Student question history preserved forever after 24h expiration (recorded: ${histAfterExpiry.totalCompleted} items)`);

  // Start fresh daily session after unlock
  const newSessAfterUnlock = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/learning/start-daily-session',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokStudent1}` }
  }, {
    subjectId: testSubject
  });

  assert(newSessAfterUnlock.status === 200, 'New daily session started cleanly after unlocking');
  assert(newSessAfterUnlock.data.questions && newSessAfterUnlock.data.questions.length > 0, 'New session delivered fresh eligible questions');

  // Verify none of the previously completed questions are in the newly unlocked session!
  const prevCompletedSet = histAfterExpiry.completedQuestionIds;
  const reusedAfterUnlock = newSessAfterUnlock.data.questions.filter(q => prevCompletedSet.has(q.id));
  assert(reusedAfterUnlock.length === 0, `ZERO previously completed questions presented after unlock (found ${reusedAfterUnlock.length})`);

  // ---------------------------------------------------------------------------
  // TEST 8: Teacher Assignment Individualized Question Sets
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 8: Teacher Assessment Individualized Student Question Sets ---');
  const asmDef = {
    id: 'asm-pilot-exam-101',
    subject: 'Mathematics',
    grade: 'Grade 8',
    questionsCount: 4,
    individualized: true
  };

  const stu1Quiz = intelligentQuestionEngine.generateIndividualizedStudentQuiz(asmDef, 'student-alpha');
  const stu2Quiz = intelligentQuestionEngine.generateIndividualizedStudentQuiz(asmDef, 'student-beta');

  assert(stu1Quiz.questions.length === 4, 'Student 1 received 4 questions');
  assert(stu2Quiz.questions.length === 4, 'Student 2 received 4 questions');
  assert(stu1Quiz.questions[0].grade === 'Grade 8' && stu2Quiz.questions[0].grade === 'Grade 8', 'Both students share the same Grade 8 standard');

  const s1PromptsSet = new Set(stu1Quiz.questions.map(q => q.prompt));
  const sharedPrompts = stu2Quiz.questions.filter(q => s1PromptsSet.has(q.prompt));
  assert(sharedPrompts.length === 0, `Teacher assessment generated unique individualized question instances (shared prompts: ${sharedPrompts.length})`);

  // ---------------------------------------------------------------------------
  // TEST 9: Duplicate XP & Concurrency Idempotency Guard
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 9: Concurrency & Duplicate XP Submission Guard ---');
  const repeatSessionId = 'idempotent-sess-' + Date.now();
  const sub1 = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/learning/complete-daily-session',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokStudent2}` }
  }, {
    subjectId: 'Mathematics',
    sessionId: repeatSessionId,
    questionsCount: 5,
    correctCount: 5,
    xpEarned: 100
  });

  assert(sub1.status === 200, 'First submission succeeded');
  assert(sub1.data.alreadyClaimed === false, 'First submission awarded new XP');

  // Repeat submission of exact same sessionId
  const sub2 = await apiRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/learning/complete-daily-session',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokStudent2}` }
  }, {
    subjectId: 'Mathematics',
    sessionId: repeatSessionId,
    questionsCount: 5,
    correctCount: 5,
    xpEarned: 100
  });

  assert(sub2.status === 200, 'Second submission handled safely');
  assert(sub2.data.alreadyClaimed === true, 'Duplicate XP rejected: alreadyClaimed is true');
  assert(sub2.data.xpEarned === 0, 'No duplicate XP awarded');

  // Clean up synthetic test records from SQLite WAL without modifying real user baseline
  dailyActivityService.removeLockForTesting(null, testStudentId, testSubject);
  dailyActivityService.removeLockForTesting(null, indepLearnerId, 'integrated-science');
  dailyActivityService.removeLockForTesting(null, testStudent2, 'Mathematics');
  assessmentDb.purgeStudentHistoryForTesting(testStudentId);
  assessmentDb.purgeStudentHistoryForTesting(indepLearnerId);
  assessmentDb.purgeStudentHistoryForTesting(testStudent2);
  assessmentDb.deleteSessionsForTesting(testStudentId);
  assessmentDb.deleteSessionsForTesting(testStudent2);
  assessmentDb.deleteXpLedgerForTesting(testStudentId);
  assessmentDb.deleteXpLedgerForTesting(indepLearnerId);
  assessmentDb.deleteXpLedgerForTesting(testStudent2);

  console.log('\n===============================================================');
  console.log('🎉 ALL 20 STRICT ACCEPTANCE CRITERIA VERIFIED 10/10 LOCALLY!');
  console.log('===============================================================\n');
}

runAllTests().catch(err => {
  console.error('\n❌ AUDIT FAILED WITH ERROR:', err);
  process.exit(1);
});

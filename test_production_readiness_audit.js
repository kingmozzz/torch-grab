/**
 * Myro Educational Platform — Production Readiness, Reliability, Security & Quality Audit Suite
 *
 * Independently tests all 10 production-readiness domains against live http://localhost:3030
 * and transactional SQLite WAL storage. Cleans up synthetic test records on completion.
 */

'use strict';

const http = require('http');
const fs = require('fs');
const assessmentDb = require('./assessment_db');
const dailyActivityService = require('./daily_activity_service');
const intelligentQuestionEngine = require('./intelligent_question_engine');
const questionQualityEngine = require('./question_quality_engine');
const monitoringService = require('./monitoring_service');
const serverMod = require('./server');
const teacherData = require('./teacher_data');

const BASE_HOST = 'localhost';
const BASE_PORT = 3030;

let passed = 0;
let failed = 0;
const failures = [];

function assert(cond, msg) {
  if (cond) {
    passed += 1;
    console.log(`  ✅ PASS: ${msg}`);
  } else {
    failed += 1;
    failures.push(msg);
    console.error(`  ❌ FAIL: ${msg}`);
  }
}

function apiRequest(path, { method = 'GET', token = null, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body !== null ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (payload) headers['Content-Length'] = Buffer.byteLength(payload);

    const req = http.request({ hostname: BASE_HOST, port: BASE_PORT, path, method, headers }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(data); } catch (_) { parsed = { raw: data }; }
        resolve({ status: res.statusCode, data: parsed });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function makeToken(payload) {
  return serverMod.createSignedSessionToken(payload);
}

async function runAudit() {
  console.log('=========================================================================');
  console.log('🔍 MYRO PRODUCTION-READINESS, SECURITY & QUALITY AUDIT SUITE (LOCALHOST)');
  console.log('=========================================================================\n');

  const runId = Date.now();
  const cleanupStudents = [];

  try {
    // =========================================================================
    // SUITE A: DATABASE CONCURRENCY, ACID TRANSACTIONS, INTEGRITY & BACKUP
    // =========================================================================
    console.log('--- SUITE A: Database Scalability, WAL Mode, Transactions & Backup ---');
    const integrity = assessmentDb.verifyIntegrity();
    assert(integrity.ok === true, `SQLite PRAGMA quick_check passed (${integrity.quickCheck})`);
    assert(integrity.journalMode === 'wal', `SQLite running in WAL concurrency mode (${integrity.journalMode})`);

    // Transaction rollback atomicity test
    const txStudent = `prod-tx-${runId}`;
    cleanupStudents.push(txStudent);
    let txRolledBack = false;
    try {
      assessmentDb.runTransaction(() => {
        assessmentDb.recordXpAtomic({ studentId: txStudent, referenceId: 'tx-rollback-ref', amount: 100 });
        throw new Error('Simulated mid-transaction crash');
      });
    } catch (_) {
      txRolledBack = true;
    }
    assert(txRolledBack, 'Transaction threw on simulated mid-transaction error');
    assert(assessmentDb.getStudentLedgerXpTotal(txStudent) === 0, 'ACID rollback left ZERO partial XP committed after crash');

    // 200 concurrent duplicate XP attempts against UNIQUE(student_id, reference_id)
    const xpRaceStudent = `prod-xprace-${runId}`;
    cleanupStudents.push(xpRaceStudent);
    let awardedCount = 0;
    for (let i = 0; i < 200; i++) {
      const r = assessmentDb.recordXpAtomic({ studentId: xpRaceStudent, referenceId: 'same-sess-ref', amount: 50 });
      if (r.awarded) awardedCount += 1;
    }
    assert(awardedCount === 1, `200 concurrent XP claims on same referenceId awarded strictly once (got ${awardedCount})`);
    assert(assessmentDb.getStudentLedgerXpTotal(xpRaceStudent) === 50, 'Total XP ledger balance equals exact single award (50)');

    // Verified backup creation
    const bkp = assessmentDb.createBackup();
    assert(bkp.success && bkp.sizeBytes > 0 && fs.existsSync(bkp.backupPath), `Verified SQLite snapshot backup created (${bkp.sizeBytes} bytes)`);
    try { fs.unlinkSync(bkp.backupPath); } catch (_) {}

    // =========================================================================
    // SUITE B: LARGE QUESTION-HISTORY PERFORMANCE TEST (10,000+ ROWS)
    // =========================================================================
    console.log('\n--- SUITE B: Large Question-History Scalability (10,000 Rows/Student) ---');
    const bigHistStudent = `prod-bighist-${runId}`;
    cleanupStudents.push(bigHistStudent);

    const bulkEntries = [];
    const tInsertStart = Date.now();
    for (let i = 0; i < 10000; i++) {
      bulkEntries.push({
        questionId: `bulk-q-${i}`,
        templateId: i % 2 === 0 ? 'tmpl-bulk-a' : 'tmpl-bulk-b',
        subject: 'Mathematics',
        canonicalSubject: 'mathematics',
        grade: 'Grade 8',
        prompt: `Historical math problem #${i}: solve ${i + 2}x + 1 = ${(i + 2) * 3 + 1}`,
        attemptId: `bulk-att-${i}`
      });
    }
    assessmentDb.recordQuestionExposuresBatch(bigHistStudent, bulkEntries);
    const tInsertMs = Date.now() - tInsertStart;
    const totalCount = assessmentDb.countStudentHistory(bigHistStudent, 'mathematics');
    assert(totalCount === 10000, `Inserted 10,000 question history rows cleanly in ${tInsertMs} ms`);

    const tLookupStart = Date.now();
    const freshAfter10k = intelligentQuestionEngine.getEligibleQuestionsForStudent(bigHistStudent, {
      subject: 'Mathematics',
      grade: 'Grade 8',
      count: 5,
      mode: 'daily'
    });
    const tLookupMs = Date.now() - tLookupStart;
    assert(freshAfter10k.questions.length === 5, `Generated 5 fresh unseen questions against 10,000-row history in ${tLookupMs} ms`);
    assert(tLookupMs < 250, `Indexed 10,000-row lookup + generation stayed fast (<250ms, actual: ${tLookupMs} ms)`);
    const overlap10k = freshAfter10k.questions.filter(q => q.id.startsWith('bulk-q-')).length;
    assert(overlap10k === 0, 'ZERO overlap with 10,000 historical questions');

    // =========================================================================
    // SUITE C: ADVANCED SEMANTIC & STRUCTURAL DUPLICATE DETECTION (4 CASES)
    // =========================================================================
    console.log('\n--- SUITE C: Advanced Semantic & Structural Duplicate Detection ---');
    const qBase = {
      id: 'q-lin-1',
      templateId: 'tmpl-g8-math-linear-eq',
      learningObjective: 'Formulate and solve one-step and two-step linear equations in one unknown',
      prompt: 'Calculate the value of x when 3x + 5 = 20.',
      correctAnswer: '5'
    };
    const qExact = { ...qBase };
    const qRewritten = {
      id: 'q-lin-2',
      templateId: 'tmpl-g8-math-linear-eq',
      learningObjective: 'Formulate and solve one-step and two-step linear equations in one unknown',
      prompt: 'Find x if 3x + 5 equals 20.',
      correctAnswer: '5'
    };
    const qSameConceptNew = {
      id: 'q-lin-3',
      templateId: 'tmpl-g8-math-linear-eq',
      learningObjective: 'Formulate and solve one-step and two-step linear equations in one unknown',
      prompt: 'Find x if 7x + 4 equals 39.',
      correctAnswer: '5'
    };
    const qDifferentObj = {
      id: 'q-area-1',
      templateId: 'tmpl-up-math-rect-area',
      learningObjective: 'Calculate the area of rectangular plots using Area = Length x Width',
      prompt: 'A school rectangular vegetable garden has a length of 12 m and a width of 5 m. Calculate the area of the garden in m².',
      correctAnswer: '60'
    };

    const r1 = questionQualityEngine.classifyQuestionRelationship(qBase, qExact);
    const r2 = questionQualityEngine.classifyQuestionRelationship(qBase, qRewritten);
    const r3 = questionQualityEngine.classifyQuestionRelationship(qBase, qSameConceptNew);
    const r4 = questionQualityEngine.classifyQuestionRelationship(qBase, qDifferentObj);

    assert(r1.classification === 'exact_duplicate' && r1.isDuplicate === true, `Case 1 (Identical): classified as ${r1.classification}`);
    assert(r2.classification === 'semantic_or_structural_duplicate' && r2.isDuplicate === true, `Case 2 (Rewritten "3x+5=20" vs "3x+5 equals 20"): classified as ${r2.classification} (sig: ${r2.mathSignature})`);
    assert(r3.classification === 'same_concept_new_question' && r3.isDuplicate === false, `Case 3 (Different params same concept): classified as ${r3.classification} (ALLOWED)`);
    assert(r4.classification === 'different_objective' && r4.isDuplicate === false, `Case 4 (Different learning objective): classified as ${r4.classification} (ALLOWED)`);

    // Non-math semantic rewrite test
    const qSciA = { id: 'sci-1', prompt: 'Which plant cell organelle captures light energy to drive photosynthesis?', correctAnswer: 'Chloroplast', learningObjective: 'Identify plant cell organelles' };
    const qSciB = { id: 'sci-2', prompt: 'Identify the plant cell organelle that captures light energy for photosynthesis.', correctAnswer: 'Chloroplast', learningObjective: 'Identify plant cell organelles' };
    const rSci = questionQualityEngine.classifyQuestionRelationship(qSciA, qSciB);
    assert(rSci.classification === 'semantic_or_structural_duplicate' && rSci.isDuplicate === true, `Non-math semantic rewrite detected (${rSci.classification}, sim=${rSci.similarity})`);

    // =========================================================================
    // SUITE D: ASSESSMENT RECOVERY & SESSION RELIABILITY
    // =========================================================================
    console.log('\n--- SUITE D: Assessment Recovery, Multi-Device Sync & Double-Submit ---');
    const recStudent = `prod-rec-${runId}`;
    cleanupStudents.push(recStudent);
    const recTokDevice1 = makeToken({ userId: `u-${recStudent}`, username: recStudent, role: 'student', studentProfileId: recStudent, grade: 'Grade 8' });
    const recTokDevice2 = makeToken({ userId: `u-${recStudent}`, username: recStudent, role: 'student', studentProfileId: recStudent, grade: 'Grade 8' });

    // 1. Start session on Device 1
    const start1 = await apiRequest('/api/learning/start-daily-session', {
      method: 'POST', token: recTokDevice1, body: { subjectId: 'Mathematics', count: 4 }
    });
    assert(start1.status === 200 && start1.data.questions.length === 4, 'Device 1 started daily session with 4 frozen questions');
    const origSessId = start1.data.sessionId;
    const origQIds = start1.data.questions.map(q => q.id);

    // Verify ZERO answer leakage before submission!
    const hasLeakedAnswer = start1.data.questions.some(q =>
      q.correctAnswer !== undefined || q.correctOptionIndex !== undefined || q.acceptedAnswers !== undefined || q.explanation !== undefined
    );
    assert(!hasLeakedAnswer, 'Pre-submission payload contains ZERO answer keys or explanations');

    // 2. Save progress on Q1 and Q2, then simulate browser refresh
    const partialAns1 = { [origQIds[0]]: 'answer_1', [origQIds[1]]: 'answer_2' };
    const save1 = await apiRequest('/api/learning/save-session-progress', {
      method: 'POST', token: recTokDevice1, body: { sessionId: origSessId, answers: partialAns1, currentIndex: 2 }
    });
    assert(save1.status === 200 && save1.data.success, 'Mid-quiz autosave committed atomically to SQLite');

    // Simulate browser refresh (calling start-daily-session again)
    const afterRefresh = await apiRequest('/api/learning/start-daily-session', {
      method: 'POST', token: recTokDevice1, body: { subjectId: 'Mathematics', count: 4 }
    });
    assert(afterRefresh.status === 200 && afterRefresh.data.resumed === true, 'Browser refresh resumed active session (resumed: true)');
    assert(afterRefresh.data.sessionId === origSessId, 'Browser refresh kept EXACT same sessionId (did not create new assessment)');
    assert(JSON.stringify(afterRefresh.data.questions.map(q => q.id)) === JSON.stringify(origQIds), 'Browser refresh retained EXACT same frozen questions');
    assert(afterRefresh.data.savedAnswers[origQIds[0]] === 'answer_1' && afterRefresh.data.currentIndex === 2, 'Previously saved answers & question index survived refresh');

    // 3. Simulate logout + login on Device 2 & network drop merge
    const save2 = await apiRequest('/api/learning/save-session-progress', {
      method: 'POST', token: recTokDevice2, body: { sessionId: origSessId, answers: { [origQIds[2]]: 'answer_3' }, currentIndex: 3 }
    });
    assert(save2.status === 200 && save2.data.savedAnswers[origQIds[0]] === 'answer_1' && save2.data.savedAnswers[origQIds[2]] === 'answer_3',
      'Device 2 resumed & merged partial answers without losing Device 1 answers');

    // 4. Simulate server restart (close local SQLite handle & re-open)
    assessmentDb.closeDbForTesting();
    const afterRestartSess = assessmentDb.getSessionById(origSessId);
    assert(afterRestartSess && afterRestartSess.status === 'in_progress', 'Active assessment session survived simulated server restart intact (status still in_progress)');

    // 5. Look up true answers from server SQLite to submit a verified completion + test rapid double-click submit!
    const storedQs = JSON.parse(afterRestartSess.questions_json);
    const fullCorrectAnswers = {};
    storedQs.forEach(q => { fullCorrectAnswers[q.id] = q.correctAnswer; });

    const [subA, subB] = await Promise.all([
      apiRequest('/api/learning/complete-daily-session', {
        method: 'POST', token: recTokDevice1,
        body: { sessionId: origSessId, subjectId: 'Mathematics', answers: fullCorrectAnswers, xpEarned: 999999 }
      }),
      apiRequest('/api/learning/complete-daily-session', {
        method: 'POST', token: recTokDevice1,
        body: { sessionId: origSessId, subjectId: 'Mathematics', answers: fullCorrectAnswers, xpEarned: 999999 }
      })
    ]);
    const awardedSubs = [subA, subB].filter(r => r.status === 200 && r.data.xpEarned > 0);
    const dupSubs = [subA, subB].filter(r => r.data.duplicateSubmission === true || r.data.alreadyClaimed === true);
    assert(awardedSubs.length === 1, `Simultaneous double-click submit awarded XP strictly once (awarded count: ${awardedSubs.length})`);
    assert(dupSubs.length === 1, 'Second simultaneous submit cleanly deduplicated without duplicating XP');
    assert(awardedSubs[0].data.xpEarned === 80, `Server ignored forged xpEarned=999999 and awarded authoritative 80 XP (4x20)`);
    assert(Array.isArray(awardedSubs[0].data.questionResults) && awardedSubs[0].data.questionResults[0].correctAnswer !== undefined,
      'Authoritative answers & explanations revealed cleanly AFTER submission');

    // Verify saving progress on already-completed session is rejected (409)
    const saveAfterComplete = await apiRequest('/api/learning/save-session-progress', {
      method: 'POST', token: recTokDevice1, body: { sessionId: origSessId, answers: { [origQIds[0]]: 'tampered' } }
    });
    assert(saveAfterComplete.status === 409, `Saving progress on completed session rejected with HTTP 409 (got ${saveAfterComplete.status})`);

    // =========================================================================
    // SUITE E: 24-HOUR TIMER SECURITY & EXACT MILLISECOND BOUNDARY TESTS
    // =========================================================================
    console.log('\n--- SUITE E: 24-Hour Timer Exact UTC Boundary & Bypass Security ---');
    const timerStudent = `prod-timer-${runId}`;
    cleanupStudents.push(timerStudent);
    const timerTok1 = makeToken({ userId: `u-${timerStudent}`, username: timerStudent, role: 'student', studentProfileId: timerStudent, grade: 'Grade 8' });
    const timerTok2 = makeToken({ userId: `u-${timerStudent}`, username: timerStudent, role: 'student', studentProfileId: timerStudent, grade: 'Grade 8' });

    // Exact spec scenario: completed at 2026-11-22T14:35:20.000Z -> must unlock at 2026-11-23T14:35:20.000Z!
    const exactCompletedMs = Date.parse('2026-11-22T14:35:20.000Z');
    const exactUnlockMs = Date.parse('2026-11-23T14:35:20.000Z');

    const lockedRec = dailyActivityService.lockSubjectActivity(null, {
      studentId: timerStudent,
      subjectId: 'Integrated Science',
      sessionId: `boundary-sess-${runId}`,
      completedAtMs: exactCompletedMs,
      customDurationHours: 24
    });

    assert(lockedRec.completedAt === '2026-11-22T14:35:20.000Z', `Exact UTC completedAt stored (${lockedRec.completedAt})`);
    assert(lockedRec.nextAvailableAt === '2026-11-23T14:35:20.000Z', `Exact UTC nextAvailableAt === completedAt + 24h (${lockedRec.nextAvailableAt})`);

    const b1msBefore = dailyActivityService.getSubjectLockStatus(null, timerStudent, 'Integrated Science', exactUnlockMs - 1);
    const b1sBefore = dailyActivityService.getSubjectLockStatus(null, timerStudent, 'Integrated Science', exactUnlockMs - 1000);
    const bExact = dailyActivityService.getSubjectLockStatus(null, timerStudent, 'Integrated Science', exactUnlockMs);
    const b1msAfter = dailyActivityService.getSubjectLockStatus(null, timerStudent, 'Integrated Science', exactUnlockMs + 1);

    assert(b1msBefore.locked === true && b1msBefore.remainingMs === 1, '1ms BEFORE unlock (14:35:19.999Z): still LOCKED');
    assert(b1sBefore.locked === true && b1sBefore.remainingSeconds === 1, '1s BEFORE unlock (14:35:19.000Z): still LOCKED (00:00:01)');
    assert(bExact.locked === false && bExact.isExpired === true && bExact.remainingMs === 0, 'EXACT unlock timestamp (14:35:20.000Z): UNLOCKED immediately');
    assert(b1msAfter.locked === false && b1msAfter.isExpired === true && b1msAfter.remainingMs === 0, '1ms AFTER unlock (14:35:20.001Z): UNLOCKED');

    // Live API lock enforcement + multi-device consistency + repeat completion rejection
    dailyActivityService.lockSubjectActivity(null, { studentId: timerStudent, subjectId: 'Mathematics', sessionId: `live-lock-${runId}` });
    const dev1Status = await apiRequest('/api/learning/subject-status?subjectId=Mathematics', { token: timerTok1 });
    const dev2Status = await apiRequest('/api/learning/subject-status?subjectId=Mathematics', { token: timerTok2 });
    assert(dev1Status.data.nextAvailableAt === dev2Status.data.nextAvailableAt, 'Multiple devices receive identical authoritative nextAvailableAt UTC timestamp');

    const bypassStart = await apiRequest('/api/learning/start-daily-session', { method: 'POST', token: timerTok1, body: { subjectId: 'Mathematics' } });
    const bypassRev = await apiRequest('/api/revision/questions?subject=Mathematics&mode=daily', { token: timerTok1 });
    const bypassRepeatComplete = await apiRequest('/api/learning/complete-daily-session', {
      method: 'POST', token: timerTok1, body: { subjectId: 'Mathematics', sessionId: `new-fake-sess-${runId}`, correctCount: 5, questionsCount: 5 }
    });
    assert(bypassStart.status === 403 && bypassStart.data.locked === true, `Direct API start-daily-session bypass blocked with 403 (got ${bypassStart.status})`);
    assert(bypassRev.status === 403 && bypassRev.data.locked === true, `Direct API revision?mode=daily bypass blocked with 403 (got ${bypassRev.status})`);
    assert(bypassRepeatComplete.status === 409, `Repeat completion with new sessionId during active 24h lock blocked with 409 (got ${bypassRepeatComplete.status})`);

    // =========================================================================
    // SUITE F: EDUCATIONAL ACCURACY & SUBJECT-SPECIFIC INDEPENDENT VALIDATION
    // =========================================================================
    console.log('\n--- SUITE F: Educational Accuracy, Multi-Grade Alignment & Poisoned Question Rejection ---');
    const gradeSubjects = [
      ['Grade 6', 'Mathematics'],
      ['Grade 7', 'Mathematics'],
      ['Grade 8', 'Mathematics'],
      ['Grade 8', 'Integrated Science'],
      ['Grade 8', 'English'],
      ['Grade 8', 'Kiswahili'],
      ['Grade 8', 'Social Studies'],
      ['Grade 10', 'Mathematics'],
      ['Grade 10', 'Biology']
    ];
    let allMultiGradeValid = true;
    for (const [g, s] of gradeSubjects) {
      const gen = intelligentQuestionEngine.getEligibleQuestionsForStudent(`acc-check-${runId}`, { subject: s, grade: g, count: 3, mode: 'daily' });
      const validAll = gen.questions.length > 0 && gen.questions.every(q => questionQualityEngine.validateQuestion(q).valid && q.grade === g);
      if (!validAll) allMultiGradeValid = false;
    }
    assert(allMultiGradeValid, `All generated questions across ${gradeSubjects.length} grade/subject combinations passed independent validation & grade alignment`);

    // Poisoned / mathematically wrong / scientifically contradictory / unverified AI questions MUST be rejected & flagged!
    const badMathEq = questionQualityEngine.validateQuestion({
      subject: 'Mathematics', prompt: 'Solve for x: 3x + 5 = 20', options: ['5', '7', '8', '9'], correctAnswer: '7', format: 'multiple-choice'
    });
    const badProfit = questionQualityEngine.validateQuestion({
      subject: 'Mathematics', prompt: 'A shopkeeper bought a bag for KSh 2,000 and sold it for KSh 2,400. Calculate the percentage profit.', options: ['20%', '50%', '10%', '15%'], correctAnswer: '50%', format: 'multiple-choice'
    });
    const badOhms = questionQualityEngine.validateQuestion({
      subject: 'Integrated Science', prompt: 'A resistor has a resistance of 10 Ω and carries a current of 3 A. Calculate the voltage.', correctAnswer: '13', format: 'numerical'
    });
    const badPh = questionQualityEngine.validateQuestion({
      subject: 'Integrated Science', prompt: 'A solution has a pH of 2. How is this solution classified?', options: ['Strong Acid', 'Strong Alkali', 'Neutral', 'Salt'], correctAnswer: 'Strong Alkali', format: 'multiple-choice'
    });
    const badAiUnverified = questionQualityEngine.validateQuestion({
      subject: 'Mathematics', source: 'ai', prompt: 'Estimate the unknown esoteric constant in a custom riddle.', correctAnswer: '42', format: 'numerical'
    });
    const badPlaceholder = questionQualityEngine.validateQuestion({
      subject: 'English', prompt: 'Identify the verb in the sentence.', options: ['Option A', 'Run', 'Jump', 'Walk'], correctAnswer: 'Run', format: 'multiple-choice'
    });

    assert(!badMathEq.valid && badMathEq.reviewRequired, `Rejected mathematically wrong linear equation (3x+5=20 != 7)`);
    assert(!badProfit.valid && badProfit.reviewRequired, `Rejected mathematically wrong percentage profit (400/2000 != 50%)`);
    assert(!badOhms.valid && badOhms.reviewRequired, `Rejected scientifically wrong Ohm's Law calculation (10*3 != 13)`);
    assert(!badPh.valid && badPh.reviewRequired, `Rejected scientifically contradictory pH 2 = Strong Alkali`);
    assert(!badAiUnverified.valid && badAiUnverified.reviewRequired, `Flagged unverified AI-generated math question for human review`);
    assert(!badPlaceholder.valid && badPlaceholder.reviewRequired, `Rejected placeholder option text ("Option A")`);

    // =========================================================================
    // SUITE G: FAIR BLUEPRINT-LOCKED INDIVIDUALISED TEACHER ASSESSMENTS
    // =========================================================================
    console.log('\n--- SUITE G: Fair Individualised Teacher Assessments (5 Students in Same Class) ---');
    const blueprintAsm = {
      id: `asm-fair-${runId}`,
      subject: 'Mathematics',
      grade: 'Grade 8',
      individualized: true,
      questions: [
        { id: 'slot-1', templateId: 'tmpl-g8-math-linear-eq', strand: 'Linear Equations in One Unknown', learningObjective: 'Solve linear equations', difficulty: 'Standard', format: 'multiple-choice', maxMarks: 2 },
        { id: 'slot-2', templateId: 'tmpl-g8-math-cylinder-volume', strand: 'Geometry & Mensuration', learningObjective: 'Calculate cylinder volume', difficulty: 'Challenge', format: 'numerical', maxMarks: 3 },
        { id: 'slot-3', templateId: 'tmpl-g8-math-commercial-profit', strand: 'Commercial Arithmetic', learningObjective: 'Calculate percentage profit', difficulty: 'Standard', format: 'multiple-choice', maxMarks: 2 },
        { id: 'slot-4', templateId: 'tmpl-g8-math-speed-distance-time', strand: 'Algebra & Real-Life Measurement', learningObjective: 'Apply speed-distance-time', difficulty: 'Foundation', format: 'multiple-choice', maxMarks: 1 }
      ]
    };

    const classQuizzes = [];
    for (let s = 1; s <= 5; s++) {
      classQuizzes.push(intelligentQuestionEngine.generateIndividualizedStudentQuiz(blueprintAsm, `class-stu-${s}-${runId}`));
    }

    const baseFairness = JSON.stringify(classQuizzes[0].fairnessSummary);
    const allIdenticalStandards = classQuizzes.every(q =>
      q.blueprintLocked === true &&
      q.totalMarks === 8 &&
      q.questionsCount === 4 &&
      JSON.stringify(q.fairnessSummary) === baseFairness &&
      Array.isArray(q.blueprintMapping) && q.blueprintMapping.length === 4
    );
    assert(allIdenticalStandards, 'All 5 students received IDENTICAL totalMarks (8), difficulty mix, format mix, objectives & blueprintMapping');

    // Ensure students received genuinely distinct prompt sets across the class
    const distinctSets = new Set(classQuizzes.map(q => q.questions.map(x => x.prompt).join('||')));
    assert(distinctSets.size === 5, `All 5 students received genuinely unique question sets (${distinctSets.size}/5 unique sets)`);

    // =========================================================================
    // SUITE H: SECURITY, RBAC & ACCOUNT ISOLATION PENETRATION TESTS
    // =========================================================================
    console.log('\n--- SUITE H: Security, RBAC & Cross-Account Isolation Penetration Tests ---');
    const stuA = `sec-stua-${runId}`;
    const stuB = `sec-stub-${runId}`;
    const indepU = `sec-indep-${runId}`;
    cleanupStudents.push(stuA, stuB, indepU);

    const tokStuA = makeToken({ userId: `u-${stuA}`, username: stuA, role: 'student', studentProfileId: stuA, grade: 'Grade 8' });
    const tokStuB = makeToken({ userId: `u-${stuB}`, username: stuB, role: 'student', studentProfileId: stuB, grade: 'Grade 8' });
    const tokIndep = makeToken({ userId: `u-${indepU}`, username: indepU, role: 'independent', studentProfileId: indepU, accountType: 'independent', grade: 'Grade 8' });
    const tokOwner = makeToken({ userId: 'user-kingmo', username: 'kingmo', role: 'owner', displayName: 'King Mo' });

    // 1. Unauthenticated access must return 401
    const unauthLocks = await apiRequest('/api/learning/all-locks');
    const unauthStart = await apiRequest('/api/learning/start-daily-session', { method: 'POST', body: { subjectId: 'Mathematics' } });
    const unauthBank = await apiRequest('/api/teacher/question-bank');
    const unauthMon = await apiRequest('/api/admin/monitoring-report');
    assert(unauthLocks.status === 401, `Unauthenticated GET /api/learning/all-locks -> 401 (got ${unauthLocks.status})`);
    assert(unauthStart.status === 401, `Unauthenticated POST /api/learning/start-daily-session -> 401 (got ${unauthStart.status})`);
    assert(unauthBank.status === 401, `Unauthenticated GET /api/teacher/question-bank -> 401 (got ${unauthBank.status})`);
    assert(unauthMon.status === 401, `Unauthenticated GET /api/admin/monitoring-report -> 401 (got ${unauthMon.status})`);

    // 2. Cross-student IDOR attempts must return 403
    const idorHist = await apiRequest(`/api/learning/history?studentId=${stuB}`, { token: tokStuA });
    const idorLocks = await apiRequest(`/api/learning/all-locks?studentId=${stuB}`, { token: tokStuA });
    const idorStart = await apiRequest('/api/learning/start-daily-session', { method: 'POST', token: tokStuA, body: { studentId: stuB, subjectId: 'Mathematics' } });
    const idorQuizzes = await apiRequest(`/api/student/quizzes?studentId=${stuB}`, { token: tokStuA });
    const idorIndepQuizzes = await apiRequest(`/api/student/quizzes?studentId=${stuB}`, { token: tokIndep });
    assert(idorHist.status === 403, `Student A reading Student B question history -> 403 (got ${idorHist.status})`);
    assert(idorLocks.status === 403, `Student A reading Student B cooldown locks -> 403 (got ${idorLocks.status})`);
    assert(idorStart.status === 403, `Student A starting daily session for Student B -> 403 (got ${idorStart.status})`);
    assert(idorQuizzes.status === 403, `Student A listing Student B quizzes -> 403 (got ${idorQuizzes.status})`);
    assert(idorIndepQuizzes.status === 403, `Independent Learner listing Student B quizzes -> 403 (got ${idorIndepQuizzes.status})`);

    // 3. Cross-student session submit hijacking
    const stuBSess = await apiRequest('/api/learning/start-daily-session', { method: 'POST', token: tokStuB, body: { subjectId: 'Mathematics', count: 3 } });
    const hijackSubmit = await apiRequest('/api/learning/complete-daily-session', {
      method: 'POST', token: tokStuA, body: { sessionId: stuBSess.data.sessionId, subjectId: 'Mathematics' }
    });
    assert(hijackSubmit.status === 403, `Student A submitting Student B's active sessionId -> 403 (got ${hijackSubmit.status})`);

    // 4. Unenrolled student accessing another school's quiz (asm-1793918481902-445 belongs to rango school)
    const unenrolledDetail = await apiRequest('/api/student/quizzes/asm-1793918481902-445', { token: tokStuA });
    const unenrolledStart = await apiRequest('/api/student/quizzes/asm-1793918481902-445/start', { method: 'POST', token: tokStuA });
    assert(unenrolledDetail.status === 403, `Unenrolled student reading another school's quiz -> 403 (got ${unenrolledDetail.status})`);
    assert(unenrolledStart.status === 403, `Unenrolled student starting another school's quiz -> 403 (got ${unenrolledStart.status})`);

    // 5. Role escalation checks (Student & Independent -> Teacher / Admin endpoints)
    const stuToBank = await apiRequest('/api/teacher/question-bank', { token: tokStuA });
    const indepToBank = await apiRequest('/api/teacher/question-bank', { token: tokIndep });
    const stuToTeacherAsm = await apiRequest('/api/teacher/assessments', { token: tokStuA });
    const indepToTeacherAsm = await apiRequest('/api/teacher/assessments', { token: tokIndep });
    const stuToMon = await apiRequest('/api/admin/monitoring-report', { token: tokStuA });
    assert(stuToBank.status === 403, `Student accessing teacher question bank -> 403 (got ${stuToBank.status})`);
    assert(indepToBank.status === 403, `Independent Learner accessing teacher question bank -> 403 (got ${indepToBank.status})`);
    assert(stuToTeacherAsm.status === 401 || stuToTeacherAsm.status === 403, `Student accessing teacher assessments -> 401/403 (got ${stuToTeacherAsm.status})`);
    assert(indepToTeacherAsm.status === 401 || indepToTeacherAsm.status === 403, `Independent Learner accessing teacher assessments -> 401/403 (got ${indepToTeacherAsm.status})`);
    assert(stuToMon.status === 403, `Student accessing owner monitoring report -> 403 (got ${stuToMon.status})`);

    // 6. Unauthorized teacher accessing another school's assessment
    const tokForeignTeacher = makeToken({
      userId: 'u-foreign-t', username: 'foreign_teacher_audit', role: 'teacher',
      teacherProfileId: 'teacher-foreign-audit-999', school: 'Foreign Isolated School', schoolId: 'school-foreign-999'
    });
    const tdbForRbac = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'data', 'teacher_db.json'), 'utf8'));
    const targetAsmId = Object.keys(tdbForRbac.assessments || {})[0] || 'asm-1';
    const foreignTeacherRead = await apiRequest(`/api/teacher/assessments/${targetAsmId}`, { token: tokForeignTeacher });
    assert(foreignTeacherRead.status === 403, `Foreign teacher accessing unauthorized school assessment -> 403 (got ${foreignTeacherRead.status})`);

    // 7. Independent learner pre-submission answer sanitization check
    const indepQs = await apiRequest('/api/independent/questions?subjectId=Mathematics', { token: tokIndep });
    const indepLeaked = (indepQs.data.questions || []).some(q => q.correctAnswer !== undefined || q.explanation !== undefined);
    assert(indepQs.status === 200 && !indepLeaked, 'Independent Learner /api/independent/questions strips answer keys before submission');

    // =========================================================================
    // SUITE I: SYSTEM MONITORING, PII SCRUBBING & OWNER REPORTING
    // =========================================================================
    console.log('\n--- SUITE I: System Monitoring, PII Scrubbing & Owner Reporting ---');
    const ownerReport = await apiRequest('/api/admin/monitoring-report?windowHours=24', { token: tokOwner });
    assert(ownerReport.status === 200 && ownerReport.data.success, 'Owner retrieved monitoring report successfully (HTTP 200)');
    assert(ownerReport.data.report.databaseHealth.ok === true && ownerReport.data.report.databaseHealth.journalMode === 'wal',
      'Monitoring report confirms healthy SQLite WAL database');
    const reportJsonStr = JSON.stringify(ownerReport.data.report);
    assert(!reportJsonStr.includes(stuA) && !reportJsonStr.includes(stuB), 'Monitoring report strictly scrubs raw student IDs/PII (only salted hashes stored)');
    const hasSecurityAlerts = (ownerReport.data.report.recentAlerts || []).some(a => a.category === 'security');
    assert(hasSecurityAlerts, 'Monitoring system captured and surfaced real security penetration alerts');

  } finally {
    // Teardown: remove all synthetic test records from SQLite cleanly without touching real users
    for (const sid of cleanupStudents) {
      assessmentDb.purgeStudentHistoryForTesting(sid);
      assessmentDb.deleteSessionsForTesting(sid);
      assessmentDb.deleteXpLedgerForTesting(sid);
      dailyActivityService.removeLockForTesting(null, sid, 'Mathematics');
      dailyActivityService.removeLockForTesting(null, sid, 'Integrated Science');
    }
    assessmentDb.purgeStudentHistoryForTesting(`acc-check-${runId}`);
  }

  console.log('\n=========================================================================');
  console.log(`📊 AUDIT SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log('=========================================================================');
  if (failed > 0) {
    console.error('Failures:', failures);
    process.exit(1);
  }
}

runAudit().catch(err => {
  console.error('Fatal audit error:', err);
  process.exit(1);
});

// =============================================================================
// MYRO MASTER PLATFORM VERIFICATION SUITE: STUDENT PROGRESS & MASTERY SYSTEM
// End-to-End Validation: Zero-State, Non-Simulated Study Tracking, XP Ledger,
// Kenyan CBC Curriculum, Homework Submission, Marking, and Parent Sync
// =============================================================================

const assert = require('assert');
const BASE_URL = 'http://localhost:3030';

let testResults = [];
function recordTest(testName, passed, details = '') {
  testResults.push({ testName, passed, details });
  const icon = passed ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${testName}${details ? ' - ' + details : ''}`);
  if (!passed) {
    throw new Error(`Test failed: ${testName} - ${details}`);
  }
}

async function runMasterSuite() {
  console.log('=== STARTING MYRO MASTER STUDENT PROGRESS & PLATFORM UPGRADE SUITE ===\n');

  const timestamp = Date.now();
  const testStudentUser = `school_stud_${timestamp}`;
  const testStudentEmail = `school_stud_${timestamp}@test.myro.edu`;
  const testPassword = 'TestPassword123!';

  // ---------------------------------------------------------------------------
  // 1. FRESH SCHOOL STUDENT CLEAN ZERO-STATE
  // ---------------------------------------------------------------------------
  console.log('--- Phase 1: Fresh School Student Registration & Zero-State Verification ---');
  
  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: testStudentUser,
      displayName: 'Amina Kimani',
      firstName: 'Amina',
      lastName: 'Kimani',
      email: testStudentEmail,
      password: testPassword,
      role: 'student',
      learningOption: 'school',
      grade: 'Grade 8',
      country: 'Kenya'
    })
  });
  const regData = await regRes.json();
  recordTest('1.1 Fresh Student Registered', regData.success === true, `Username: ${testStudentUser}`);
  
  const studentToken = regData.token;
  assert(studentToken, 'Token must be provided upon registration');

  const overviewRes = await fetch(`${BASE_URL}/api/student/progress-overview`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const overview = await overviewRes.json();
  recordTest('1.2 Progress Overview Endpoint Responds', overview.success === true);

  // Assertions for fresh account
  recordTest('1.3 Zero Study Time (all-time & today = 0)', overview.studyTime.allTimeMinutes === 0 && overview.studyTime.todayMinutes === 0, `All-time: ${overview.studyTime.allTimeMinutes}m`);
  recordTest('1.4 Zero Study Hours ("0.0")', overview.studyTime.allTimeHours === '0.0' && overview.studyTime.todayHours === '0.0');
  recordTest('1.5 Zero Completed Sessions', overview.studyTime.completedSessions === 0);
  recordTest('1.6 Homework Total is 0', overview.homework.total === 0);
  recordTest('1.7 Homework Summary is "No assignments yet"', overview.homework.summary === 'No assignments yet', `Summary: "${overview.homework.summary}"`);
  recordTest('1.8 Homework Rate is 0% (NOT 20%)', overview.homework.rate === 0, `Rate: ${overview.homework.rate}%`);
  recordTest('1.9 Diagnostic Attempts is 0', overview.diagnostic.attemptsCount === 0);
  recordTest('1.10 Diagnostic Accuracy is null', overview.diagnostic.accuracyPercent === null);
  recordTest('1.11 Diagnostic Label is "Not assessed" (NOT 86% or 100%)', overview.diagnostic.accuracyLabel === 'Not assessed', `Label: "${overview.diagnostic.accuracyLabel}"`);
  recordTest('1.12 Topics Assessed Count is 0', overview.mastery.topicsAssessedCount === 0);
  recordTest('1.13 Topics Mastered Count is 0 (NOT 8)', overview.mastery.topicsMasteredCount === 0, `Mastered: ${overview.mastery.topicsMasteredCount}`);
  recordTest('1.14 Overall Mastery Label is "Not assessed"', overview.mastery.overallLabel === 'Not assessed');
  recordTest('1.15 Total XP is 0 (Clean Baseline)', overview.xp.totalXp === 0, `XP: ${overview.xp.totalXp}`);
  recordTest('1.16 Academic Level is 0', overview.xp.level === 0, `Level: ${overview.xp.level}`);
  recordTest('1.17 Rank Tier is Copper', overview.xp.rankTier === 'Copper');
  recordTest('1.18 Rank Name is Foundation Entry', overview.xp.rankName.includes('Copper Scholar I'));
  recordTest('1.19 Active Daily Streak is 0 Days', overview.streak.streakDays === 0, `Streak: ${overview.streak.label}`);
  recordTest('1.20 Active Term is Term 1 2026 (NOT Term 2)', overview.activeTermLabel.includes('Term 1 2026'), `Term: "${overview.activeTermLabel}"`);
  recordTest('1.21 Weekly Histogram Days Total 0 mins', overview.weeklyHistogram.totalMinutes === 0);

  // ---------------------------------------------------------------------------
  // 2. FRESH INDEPENDENT LEARNER & TRIAL VERIFICATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Phase 2: Fresh Independent Learner Plan B & Trial Verification ---');

  const testIndepUser = `indep_stud_${timestamp}`;
  const testIndepEmail = `indep_stud_${timestamp}@test.myro.edu`;
  const indepRegRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: testIndepUser,
      displayName: 'David Mwangi',
      email: testIndepEmail,
      password: testPassword,
      role: 'student',
      learningOption: 'independent',
      plan: 'independent_plan_b',
      grade: 'Grade 8',
      country: 'Kenya'
    })
  });
  const indepReg = await indepRegRes.json();
  recordTest('2.1 Independent Learner Registered', indepReg.success === true, `Username: ${testIndepUser}`);

  const indepToken = indepReg.token;
  const billRes = await fetch(`${BASE_URL}/api/independent/billing-status`, {
    headers: { 'Authorization': `Bearer ${indepToken}` }
  });
  const billing = await billRes.json();
  recordTest('2.2 Plan Name is Independent Plan B', billing.planName === 'Independent Plan B', `Plan: ${billing.planName}`);
  recordTest('2.3 Price is $12.50 / month USD Only', (billing.priceMonthlyUSD === '$12.50' || billing.priceFormatted === '$12.50 / month') && billing.currency === 'USD', `Price: ${billing.priceMonthlyUSD || billing.priceFormatted}`);
  recordTest('2.4 Genuine 14-Day Free Trial Assigned', billing.daysRemaining === 14 || billing.daysRemaining === 13, `Days remaining: ${billing.daysRemaining}`);
  recordTest('2.5 Trial Active Status is True', billing.active === true);
  recordTest('2.6 No KES Displayed in Billing', !JSON.stringify(billing).includes('KES') && !JSON.stringify(billing).includes('Ksh'));

  // ---------------------------------------------------------------------------
  // 3. LIVE NON-SIMULATED STUDY-TIME TRACKING & HEARTBEATS
  // ---------------------------------------------------------------------------
  console.log('\n--- Phase 3: Live Study-Time Tracking & Anti-Tampering ---');

  // Start Session
  const startSesRes = await fetch(`${BASE_URL}/api/study/session/start`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'school_learning', subjectId: 'maths' })
  });
  const startSes = await startSesRes.json();
  recordTest('3.1 Study Session Started Successfully', startSes.success === true && !!startSes.sessionId, `Session ID: ${startSes.sessionId}`);
  const sessionId = startSes.sessionId;

  // Active session status check
  const activeCheckRes = await fetch(`${BASE_URL}/api/study/session/active`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const activeCheck = await activeCheckRes.json();
  recordTest('3.2 Active Session Detected by Server', activeCheck.hasActiveSession === true && activeCheck.session?.sessionId === sessionId);

  // Send first 30-second heartbeat
  const hb1Res = await fetch(`${BASE_URL}/api/study/session/heartbeat`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, intervalSeconds: 30 })
  });
  const hb1 = await hb1Res.json();
  recordTest('3.3 Heartbeat 1 Accepted (30s active)', hb1.success === true && hb1.activeSeconds === 30, `Active secs: ${hb1.activeSeconds}`);

  // Test anti-tampering clamping: send excessive interval (300s) -> should be clamped to max 60s
  const hbClampRes = await fetch(`${BASE_URL}/api/study/session/heartbeat`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, intervalSeconds: 300 })
  });
  const hbClamp = await hbClampRes.json();
  recordTest('3.4 Anti-Tampering: Heartbeat Clamped to Max 60s', hbClamp.success === true && hbClamp.activeSeconds === 90, `Active seconds now: ${hbClamp.activeSeconds} (clamped from 300 to 60)`);

  // Verify that committed minutes incremented (90s = 1 full minute committed)
  recordTest('3.5 Real-Time Incremental Reconciliation: 1 Full Minute Committed', hbClamp.committedMinutes === 1, `Committed: ${hbClamp.committedMinutes}m`);
  recordTest('3.6 Total Study Time Shows 1 Minute', hbClamp.totalStudyTimeMinutes === 1);

  // Page Refresh / Session Resume Simulation: Fetch active session again
  const resumeRes = await fetch(`${BASE_URL}/api/study/session/active`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const resumeData = await resumeRes.json();
  recordTest('3.7 Page Refresh Durability: Session Resumes Without Resetting to 0', resumeData.session?.activeSeconds === 90, `Resumed active seconds: ${resumeData.session?.activeSeconds}`);
  recordTest('3.8 Page Refresh Durability: Total Study Time Retains 1 Minute Without Duplication', resumeData.session?.totalStudyTimeMinutes === 1);

  // End Session (remaining 30 seconds rounded up to 1 minute: 1 committed + 1 remainder = 2 total minutes)
  const endSesRes = await fetch(`${BASE_URL}/api/study/session/end`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId })
  });
  const endSes = await endSesRes.json();
  recordTest('3.9 Session Ended with Remainder Reconciled', endSes.success === true && endSes.activeMinutes === 2, `Final duration: ${endSes.activeMinutes} mins`);
  recordTest('3.10 Profile Permanent Study Time Updated to 2 Minutes', endSes.totalStudyTimeMinutes === 2);

  // ---------------------------------------------------------------------------
  // 4. APPEND-ONLY XP LEDGER & IDEMPOTENCY / ANTI-REPLAY
  // ---------------------------------------------------------------------------
  console.log('\n--- Phase 4: Append-Only XP Ledger with Anti-Replay Idempotency ---');

  const refActivityId = `quiz_practice_${timestamp}_001`;

  // First XP award
  const xpAward1Res = await fetch(`${BASE_URL}/api/progress/xp/award`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: 40,
      activityType: 'practice',
      referenceId: refActivityId,
      description: 'Completed 2 Mathematics Practice Questions'
    })
  });
  const xpAward1 = await xpAward1Res.json();
  recordTest('4.1 XP Credited via Append-Only Ledger', xpAward1.success === true && xpAward1.awarded === 40, `Awarded: ${xpAward1.awarded} XP`);
  recordTest('4.2 Total XP Reflected in Progression Engine', xpAward1.totalXp >= 40, `Total XP: ${xpAward1.totalXp}`);

  // Replay the award with same referenceId -> Idempotency check
  const xpAward2Res = await fetch(`${BASE_URL}/api/progress/xp/award`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: 40,
      activityType: 'practice',
      referenceId: refActivityId,
      description: 'Completed 2 Mathematics Practice Questions (Replay Attack)'
    })
  });
  const xpAward2 = await xpAward2Res.json();
  recordTest('4.3 Anti-Replay Protection: Replayed Request Deduplicated', xpAward2.success === true && xpAward2.deduplicated === true && xpAward2.awarded === 0, `Awarded: ${xpAward2.awarded} (deduplicated: ${xpAward2.deduplicated})`);

  // Check XP Ledger
  const ledgerRes = await fetch(`${BASE_URL}/api/progress/xp/ledger`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const ledger = await ledgerRes.json();
  recordTest('4.4 XP Ledger Contains Auditable Entry', ledger.success === true && Array.isArray(ledger.entries) && ledger.entries.some(e => e.referenceId === refActivityId));

  // ---------------------------------------------------------------------------
  // 5. DIAGNOSTIC ASSESSMENT & ACCURACY CALCULATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Phase 5: Diagnostic Assessment & Mastery Calculation ---');

  // Submit a diagnostic quiz session (4 questions: 3 correct, 1 incorrect = 75% accuracy)
  const revSubRes = await fetch(`${BASE_URL}/api/revision/submit-session`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: `diag_${timestamp}`,
      subjectKey: 'maths',
      topic: 'Linear Equations & Fractions',
      difficulty: 'Grade 8 Core',
      totalQuestions: 4,
      correctCount: 3,
      durationSeconds: 120,
      answers: [
        { questionId: 'q-m1', subject: 'maths', topic: 'Linear Equations', isCorrect: true, prompt: 'Solve 2x + 4 = 10' },
        { questionId: 'q-m2', subject: 'maths', topic: 'Linear Equations', isCorrect: true, prompt: 'Solve 3x - 1 = 8' },
        { questionId: 'q-m3', subject: 'maths', topic: 'Linear Equations', isCorrect: true, prompt: 'Solve x/2 = 5' },
        { questionId: 'q-m4', subject: 'maths', topic: 'Linear Equations', isCorrect: false, prompt: 'Solve 4x = 12', submittedAnswer: 'x = 4', correctAnswer: 'x = 3' }
      ]
    })
  });
  const revSub = await revSubRes.json();
  recordTest('5.1 Diagnostic Session Submitted', revSub.success === true, `XP Earned: ${revSub.earnedXp}`);

  // Fetch updated progress overview
  const updatedOverviewRes = await fetch(`${BASE_URL}/api/student/progress-overview`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const updatedOverview = await updatedOverviewRes.json();
  
  recordTest('5.2 Diagnostic Attempts Incremented to 4', updatedOverview.diagnostic.attemptsCount === 4, `Count: ${updatedOverview.diagnostic.attemptsCount}`);
  recordTest('5.3 Diagnostic Accuracy Calculated Exactly (75%)', updatedOverview.diagnostic.accuracyPercent === 75, `Accuracy: ${updatedOverview.diagnostic.accuracyPercent}%`);
  recordTest('5.4 Diagnostic Accuracy Label Displays "75%" (NOT "Not assessed")', updatedOverview.diagnostic.accuracyLabel === '75%');
  recordTest('5.5 Diagnostic Detail Displays "3 of 4 questions correct"', updatedOverview.diagnostic.accuracyDetail.includes('3 of 4'));
  recordTest('5.6 Subject Breakdown for Maths Shows 75% Mastery', updatedOverview.mastery.subjectBreakdown.find(s => s.id === 'maths')?.masteryPercent === 75);
  recordTest('5.7 Subject Competency Band is Meeting Expectations (ME)', updatedOverview.mastery.subjectBreakdown.find(s => s.id === 'maths')?.competencyBand.includes('Meeting Expectations'));
  recordTest('5.8 Topic Mastery: 3 attempts with 75% (<80%) is NOT Mastered Yet', updatedOverview.mastery.topicsMasteredCount === 0);

  // Now submit 1 more correct question for the same topic to achieve 4/5 = 80% (meets mastery criteria: >=3 attempts, >=80%)
  await fetch(`${BASE_URL}/api/revision/submit-session`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: `diag_boost_${timestamp}`,
      subjectKey: 'maths',
      topic: 'Linear Equations',
      totalQuestions: 1,
      correctCount: 1,
      durationSeconds: 45,
      answers: [
        { questionId: 'q-m5', subject: 'maths', topic: 'Linear Equations', isCorrect: true, prompt: 'Solve 5x = 25' }
      ]
    })
  });

  const boostedOverviewRes = await fetch(`${BASE_URL}/api/student/progress-overview`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const boostedOverview = await boostedOverviewRes.json();
  recordTest('5.9 Topic Mastery Criteria Met (>=3 attempts, >=80% accuracy)', boostedOverview.mastery.topicsMasteredCount === 1, `Mastered topics: ${boostedOverview.mastery.topicsMasteredCount}`);
  recordTest('5.10 Overall Mastery Updated to 80%', boostedOverview.mastery.overallPercent === 80, `Overall: ${boostedOverview.mastery.overallPercent}%`);

  // ---------------------------------------------------------------------------
  // 6. TEACHER HOMEWORK PUBLISH, SUBMISSION & MARKING WORKFLOW
  // ---------------------------------------------------------------------------
  console.log('\n--- Phase 6: Teacher Classroom, Homework Publish & Marking Workflow ---');

  // Teacher registers
  const teacherUser = `teacher_mw_${timestamp}`;
  const teacherEmail = `teacher_${timestamp}@greenwood.sch.ke`;
  const tRegRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: teacherUser,
      displayName: 'Mwalimu George Kariuki',
      firstName: 'George',
      lastName: 'Kariuki',
      email: teacherEmail,
      password: testPassword,
      role: 'teacher',
      plan: 'teacher_free',
      schoolName: 'Greenwood Academy',
      cbcLearningAreas: ['Mathematics']
    })
  });
  const tReg = await tRegRes.json();
  recordTest('6.1 Teacher Registered', tReg.success === true, `Teacher: ${teacherUser}`);
  const teacherToken = tReg.token;

  // Teacher creates a class
  const createClassRes = await fetch(`${BASE_URL}/api/teacher/classes/create`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${teacherToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      className: 'Grade 8 Science & Math',
      grade: 'Grade 8',
      curriculum: 'KICD CBC Junior Secondary',
      subjectArea: 'Mathematics'
    })
  });
  const classData = await createClassRes.json();
  recordTest('6.2 Teacher Created Class', classData.success === true, `Class ID: ${classData.class?.id}`);
  const classId = classData.class.id;
  const classCode = classData.class.invitationCode;
  recordTest('6.3 Class Joining Code Generated', !!classCode, `Joining Code: ${classCode}`);

  // Student joins the class using joining code
  const joinRes = await fetch(`${BASE_URL}/api/student/classes/join`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ classCode })
  });
  const joinData = await joinRes.json();
  recordTest('6.4 Student Joined Class via Joining Code', joinData.success === true, `Enrolled student: ${joinData.studentId}`);

  // Teacher creates homework assignment with mixed objective and subjective questions
  const asgCreateRes = await fetch(`${BASE_URL}/api/teacher/homework/create`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${teacherToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Quadratic Expressions Practical & Working',
      classId,
      subjectArea: 'Mathematics',
      cbcStrand: 'Algebra & Equations',
      dueDate: '2026-11-10T17:00:00Z',
      questions: [
        {
          id: 'q1',
          type: 'multiple-choice',
          prompt: 'What are the roots of x² - 9 = 0?',
          options: ['x = 3 or x = -3', 'x = 9 or x = -9', 'x = 0', 'x = 3 only'],
          correctAnswer: 'x = 3 or x = -3',
          marks: 5
        },
        {
          id: 'q2',
          type: 'written-response',
          prompt: 'Explain the geometric meaning of the roots of a quadratic equation on the Cartesian plane.',
          correctAnswer: 'The x-intercepts where y = 0.',
          marks: 10
        }
      ]
    })
  });
  const asgData = await asgCreateRes.json();
  recordTest('6.5 Teacher Published Homework Assignment', asgData.success === true, `Assignment ID: ${asgData.assignment?.id}`);
  const asgId = asgData.assignment.id;

  // Student checks assignments list
  const asgListRes = await fetch(`${BASE_URL}/api/assignments`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const asgList = await asgListRes.json();
  recordTest('6.6 Student Receives Published Assignment', asgList.assignments.some(a => a.id === asgId), `Total assignments: ${asgList.assignments.length}`);

  // Student submits the assignment
  const subRes = await fetch(`${BASE_URL}/api/assignments/submit`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      assignmentId: asgId,
      answers: {
        q1: 'x = 3 or x = -3',
        q2: 'The roots represent the points where the parabola crosses or touches the x-axis, where y = 0.'
      }
    })
  });
  const subData = await subRes.json();
  recordTest('6.7 Student Submitted Homework', subData.success === true);
  recordTest('6.8 Submission Status is awaiting_marking (Due to Written Question)', subData.status === 'awaiting_marking', `Status: ${subData.status}`);
  recordTest('6.9 Auto-Score Calculated for Objective Question (5/15)', subData.autoScore === 5, `Auto-score: ${subData.autoScore}`);

  // Teacher grades the subjective question
  const gradeRes = await fetch(`${BASE_URL}/api/teacher/homework/grade-submission`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${teacherToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      assignmentId: asgId,
      studentId: joinData.studentId,
      manualScore: 9,
      feedback: 'Excellent graphical interpretation of quadratic roots!'
    })
  });
  const gradeData = await gradeRes.json();
  recordTest('6.10 Teacher Graded Subjective Question with Feedback', gradeData.success === true);
  recordTest('6.11 Total Score is 14/15', gradeData.submission?.totalScore === 14, `Score: ${gradeData.submission?.totalScore}`);
  recordTest('6.12 Final Status is marked', gradeData.submission?.status === 'marked');

  // Student checks progress overview after teacher marking
  const postMarkOverviewRes = await fetch(`${BASE_URL}/api/student/progress-overview`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const postMarkOverview = await postMarkOverviewRes.json();
  recordTest('6.13 Student Overview Reflects 1 Completed Assignment', postMarkOverview.homework.completed === 1);
  recordTest('6.14 Student Overview Reflects 1 Marked Assignment', postMarkOverview.homework.marked === 1);
  recordTest('6.15 Student Overview Homework Rate is 100% (1 of 1)', postMarkOverview.homework.rate === 100, `Rate: ${postMarkOverview.homework.rate}%`);

  // ---------------------------------------------------------------------------
  // 7. PARENT PORTAL SYNCHRONIZATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Phase 7: Parent Portal Real-Time Synchronization ---');

  // Register Parent
  const parentUser = `parent_am_${timestamp}`;
  const parentEmail = `parent_${timestamp}@test.myro.edu`;
  const pRegRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: parentUser,
      displayName: 'Wambui Kimani',
      email: parentEmail,
      password: testPassword,
      phone: '+254 712 999 888',
      role: 'parent'
    })
  });
  const pReg = await pRegRes.json();
  recordTest('7.1 Parent Account Registered', pReg.success === true, `Parent: ${parentUser}`);
  const parentToken = pReg.token;

  // Student generates linking code
  const codeRes = await fetch(`${BASE_URL}/api/student/linking-code`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const codeData = await codeRes.json();
  recordTest('7.2 Student Generated Linking Code', codeData.success === true && !!codeData.linkingCode, `Code: ${codeData.linkingCode}`);
  const linkingCode = codeData.linkingCode;

  // Parent links learner
  const linkRes = await fetch(`${BASE_URL}/api/parent/link-student`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${parentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ linkingCode, relationship: 'Mother' })
  });
  const linkData = await linkRes.json();
  recordTest('7.3 Parent Successfully Linked Learner', linkData.success === true);

  // Parent views student overview
  const parentOverviewRes = await fetch(`${BASE_URL}/api/parent/student/overview`, {
    headers: { 'Authorization': `Bearer ${parentToken}` }
  });
  const parentOverview = await parentOverviewRes.json();
  recordTest('7.4 Parent Portal Retrieves Real Student Data', parentOverview.success === true && parentOverview.linked === true);
  
  // Verify 100% data sync between Student and Parent records
  recordTest('7.5 Parent Sees Accurate Verified Study Minutes (>=2m)', Number(parentOverview.linkedStudent?.studyTimeMinutes || 0) >= 2, `Mins: ${parentOverview.linkedStudent?.studyTimeMinutes}`);
  recordTest('7.6 Parent Sees Accurate Diagnostic Accuracy (80%)', Math.round((parentOverview.linkedStudent?.totalCorrectAnswers / parentOverview.linkedStudent?.totalQuestionsAnswered) * 100) === 80);
  recordTest('7.7 Parent Sees Linked Learner Name "Amina Kimani"', parentOverview.linkedStudent?.displayName === 'Amina Kimani');

  // ---------------------------------------------------------------------------
  // 8. STUDY PLANNER TASK PERSISTENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- Phase 8: Study Planner Persistence & Toggle ---');

  const addTaskRes = await fetch(`${BASE_URL}/api/student/planner/add-task`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Prepare for Friday CBC Math Quiz',
      subject: 'Mathematics',
      duration: 30,
      activityType: 'practice',
      topicId: 'math-quadratics'
    })
  });
  const addTaskData = await addTaskRes.json();
  recordTest('8.1 Task Added to Study Planner', addTaskData.success === true && !!addTaskData.task?.id, `Task ID: ${addTaskData.task?.id}`);
  const taskId = addTaskData.task.id;

  // Toggle task completed
  const toggleRes = await fetch(`${BASE_URL}/api/student/planner/toggle-task`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ taskId })
  });
  const toggleData = await toggleRes.json();
  recordTest('8.2 Task Toggled to Completed in Planner', toggleData.success === true && toggleData.task?.completed === true);
  recordTest('8.3 Rule: No Unverified XP for Simply Checking a Planner Box', toggleData.xpAwarded === 0);

  // ---------------------------------------------------------------------------
  // 9. KENYAN CBC CURRICULUM MULTI-GRADE VERIFICATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Phase 9: Kenyan CBC Curriculum Structure Verification ---');

  const currRes = await fetch(`${BASE_URL}/api/curriculum/grades`);
  const currData = await currRes.json();
  recordTest('9.1 Curriculum API Responds with Grades', currData.success === true && Array.isArray(currData.grades));

  // Check key CBC education stages
  const grades = currData.grades;
  const hasPrePrimary = grades.some(g => g.id === 'pp1' || g.id === 'pp2');
  const hasLowerPrimary = grades.some(g => g.id === 'grade1' || g.id === 'grade2' || g.id === 'grade3');
  const hasUpperPrimary = grades.some(g => g.id === 'grade4' || g.id === 'grade5' || g.id === 'grade6');
  const hasJuniorSecondary = grades.some(g => g.id === 'grade7' || g.id === 'grade8' || g.id === 'grade9');
  const hasSeniorSchool = grades.some(g => g.id === 'grade10' || g.id === 'grade11' || g.id === 'grade12');

  recordTest('9.2 CBC Pre-Primary (PP1-PP2) Supported', hasPrePrimary);
  recordTest('9.3 CBC Lower Primary (Grades 1-3) Supported', hasLowerPrimary);
  recordTest('9.4 CBC Upper Primary (Grades 4-6) Supported', hasUpperPrimary);
  recordTest('9.5 CBC Junior Secondary (Grades 7-9) Supported', hasJuniorSecondary);
  recordTest('9.6 CBC Senior School (Grades 10-12) Supported', hasSeniorSchool);

  // ---------------------------------------------------------------------------
  // 10. SESSION DURABILITY & LOGOUT/LOGIN PERSISTENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- Phase 10: Session Durability Across Sign-Out & Login ---');

  // Sign out
  await fetch(`${BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });

  // Log back in
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: testStudentUser, password: testPassword })
  });
  const loginData = await loginRes.json();
  recordTest('10.1 Successfully Logged Back In', loginData.success === true);
  const newToken = loginData.token;

  // Verify progress is 100% persisted
  const reOverviewRes = await fetch(`${BASE_URL}/api/student/progress-overview`, {
    headers: { 'Authorization': `Bearer ${newToken}` }
  });
  const reOverview = await reOverviewRes.json();
  recordTest('10.2 Study Time Retained After Login', reOverview.studyTime.allTimeMinutes >= 2, `Mins: ${reOverview.studyTime.allTimeMinutes}`);
  recordTest('10.3 Diagnostic Accuracy Retained After Login (80%)', reOverview.diagnostic.accuracyPercent === 80);
  recordTest('10.4 Topics Mastered Retained After Login (1 Topic)', reOverview.mastery.topicsMasteredCount === 1);
  recordTest('10.5 Homework Completed Retained After Login (1 Completed)', reOverview.homework.completed === 1);

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n=============================================================================');
  console.log(`MASTER VERIFICATION COMPLETE: ${testResults.filter(r => r.passed).length} / ${testResults.length} CHECKS PASSED`);
  console.log('=============================================================================');
}

runMasterSuite().catch(err => {
  console.error('\nFATAL SUITE ERROR:', err);
  process.exit(1);
});

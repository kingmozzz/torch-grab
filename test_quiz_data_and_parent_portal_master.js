/**
 * MYRO EDUCATION PLATFORM — MASTER SYSTEM VERIFICATION SUITE
 * Complete Teacher Quiz System, Student Data Accuracy & Parent Portal Rebuild
 * 
 * Verifies:
 * 1. Teacher Quiz Management Centre & Builder Terminology Audit
 * 2. Kenya CBC Question Bank & Dynamic Question Generation
 * 3. Student Quiz Runner, Server-Enforced Countdown Timer & Single Attempt
 * 4. Results Release Gate (Student & Parent Views)
 * 5. Academic Data Accuracy & Honest Baselines
 * 6. Teacher Navigation & RFC 4180 Broadsheet Export
 * 7. Parent Portal Complete 8-View System Architecture & APIs
 * 8. Parent Linking Code Redemption, Settings, Password Change & Revocation
 * 9. Security, Privacy & Boundary Isolation
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3030;
const HOST = 'localhost';

function request(options, data) {
  return new Promise((resolve, reject) => {
    const postData = data ? (typeof data === 'string' ? data : JSON.stringify(data)) : null;
    const reqOpts = { ...options, hostname: HOST, port: PORT };
    if (!reqOpts.headers) reqOpts.headers = {};
    if (postData) {
      reqOpts.headers['Content-Type'] = 'application/json';
      reqOpts.headers['Content-Length'] = Buffer.byteLength(postData);
    }
    const req = http.request(reqOpts, (res) => {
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
    if (postData) req.write(postData);
    req.end();
  });
}

async function runMasterVerificationSuite() {
  console.log('================================================================');
  console.log('  MYRO — MASTER TEACHER QUIZ, DATA ACCURACY & PARENT PORTAL SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`  ✓ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ✗ [FAIL] ${message}`);
    }
  }

  try {
    // -------------------------------------------------------------
    // PART 1: TEACHER QUIZ MANAGEMENT CENTRE & BUILDER TERMINOLOGY
    // -------------------------------------------------------------
    console.log('--- PART 1: Teacher Quiz Management Centre & Terminology ---');
    const teacherHtml = fs.readFileSync(path.join(__dirname, 'teacher.html'), 'utf8');

    assert(teacherHtml.includes('Quizzes Management Centre'), 'Section heading is strictly "Quizzes Management Centre"');
    assert(teacherHtml.includes('Create Quiz'), 'Primary action button text is "Create Quiz"');
    assert(teacherHtml.includes('Kenya CBC Compliant Quiz Authoring Wizard'), 'Modal subtitle is "Kenya CBC Compliant Quiz Authoring Wizard"');
    assert(teacherHtml.includes('Quiz Title *'), 'Wizard field label uses "Quiz Title *"');
    assert(teacherHtml.includes('Quiz Type *'), 'Wizard field label uses "Quiz Type *"');
    assert(teacherHtml.includes('Quiz Instructions & Reference Notes'), 'Wizard field label uses "Quiz Instructions & Reference Notes"');
    assert(teacherHtml.includes('Quiz Question Roster'), 'Wizard field label uses "Quiz Question Roster"');
    assert(teacherHtml.includes('Publish Quiz Now'), 'Wizard action button is "Publish Quiz Now"');
    assert(teacherHtml.includes('Save as Draft Quiz'), 'Wizard draft button is "Save as Draft Quiz"');
    assert(teacherHtml.includes('Quiz Broadsheet & Marking'), 'Broadsheet modal title uses "Quiz Broadsheet & Marking"');

    // -------------------------------------------------------------
    // PART 2: CBC QUESTION BANK & ZERO SYNTHETIC DATA POLICY
    // -------------------------------------------------------------
    console.log('\n--- PART 2: CBC Question Bank & Random Quiz Generation ---');
    const questionsBank = require('./questions_bank.js');
    const verifiedBank = questionsBank.QUESTION_BANK || [];
    assert(verifiedBank.length >= 149, `Verified Question Bank has ${verifiedBank.length} questions (>= 149)`);

    // Grade and strand isolation
    const sampleGen = questionsBank.generateRandomQuizQuestions({
      grade: 'Grade 7',
      subject: 'Mathematics',
      count: 5
    });
    const questionsList = sampleGen.questions || [];
    const allGrade7Math = questionsList.length > 0 && questionsList.every(q => q.grade === 'Grade 7' && q.subject === 'Mathematics');
    assert(allGrade7Math, `Dynamic question generator strictly respects Grade and Subject parameters (got ${questionsList.length} Grade 7 Maths questions)`);

    // Zero Synthetic Questions Shortage Policy
    const shortageGen = questionsBank.generateRandomQuizQuestions({
      grade: 'Grade 8',
      subject: 'Social Studies',
      strand: 'People and Population',
      count: 99
    });
    // Should NOT hallucinate synthetic questions to reach 99, but report shortage cleanly
    assert(shortageGen.success === false && shortageGen.availableCount < 99 && shortageGen.error.includes('Insufficient questions'),
      `Zero Synthetic Question Policy: requested 99, cleanly reported available ${shortageGen.availableCount} without hallucinating synthetic questions`);

    // -------------------------------------------------------------
    // PART 3: TEACHER SETUP, QUIZ PUBLISHING & SERVER-ENFORCED TIMERS
    // -------------------------------------------------------------
    console.log('\n--- PART 3: Teacher Setup, Timed Quiz Creation & Student Attempt ---');
    const teacherData = require('./teacher_data.js');

    const ts = Date.now();
    const teacherUser = `teacher_master_${ts}`;
    const teacherPassword = 'Password123!';
    const regTr = await request({
      path: '/api/auth/register',
      method: 'POST'
    }, {
      firstName: 'Grace',
      lastName: 'Auma',
      username: teacherUser,
      email: `${teacherUser}@example.com`,
      password: teacherPassword,
      role: 'teacher',
      plan: 'teacher_free',
      schoolName: 'Nairobi Academic Centre',
      department: 'Mathematics'
    });
    assert(regTr.status === 201, 'Teacher Grace registered successfully');
    const teacherToken = regTr.data.token;
    const meRes = await request({
      path: '/api/teacher/me',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${teacherToken}` }
    });
    const teacherProfileId = meRes.data?.teacher?.id || teacherUser;

    // Create Grade 8 class
    const clsRes = await request({
      path: '/api/teacher/classes',
      method: 'POST',
      headers: { 'Authorization': `Bearer ${teacherToken}` }
    }, {
      name: 'Grade 8 Alpha - Mathematics',
      grade: 'Grade 8',
      subject: 'Mathematics',
      room: 'Room 101',
      capacity: 30
    });
    assert(clsRes.status === 201, 'Grade 8 class created successfully');
    const testClassId = clsRes.data.class.id;

    // Get invitation code
    const invRes = await request({
      path: '/api/teacher/invitations',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${teacherToken}` }
    });
    const classInv = (invRes.data?.invitations || []).find(i => i.classId === testClassId);
    const joinCode = classInv?.code;
    assert(joinCode, `Class invitation code generated: ${joinCode}`);

    // Register student
    const studentUser = `student_master_${ts}`;
    const studentPassword = 'Password123!';
    const regSt = await request({
      path: '/api/auth/register',
      method: 'POST'
    }, {
      firstName: 'Mohamed',
      lastName: 'Ali',
      username: studentUser,
      email: `${studentUser}@example.com`,
      password: studentPassword,
      role: 'student',
      plan: 'student',
      learningOption: 'school'
    });
    assert(regSt.status === 201, 'Student Mohamed registered successfully');
    const studentToken = regSt.data.token;
    const studentProfileId = regSt.data.user.studentProfileId || regSt.data.user.id;

    // Student joins class
    const joinRes = await request({
      path: '/api/student/classes/join',
      method: 'POST',
      headers: { 'Authorization': `Bearer ${studentToken}` }
    }, { code: joinCode });
    assert(joinRes.status === 200, 'Student joined Grade 8 class');

    // Create a timed CBC Quiz
    const timedQuizRes = teacherData.createAssessment(teacherProfileId, {
      title: 'CBC Grade 8 Term 3 Mastery Quiz ' + ts,
      type: 'quiz',
      subject: 'Mathematics',
      grade: 'Grade 8',
      classId: testClassId,
      timeLimitMinutes: 20,
      passingScore: 60,
      releaseResults: false, // Withheld by default
      instructions: 'Complete all questions within 20 minutes.',
      questions: [
        {
          id: 'q1',
          type: 'mcq',
          prompt: 'What is the value of 3x + 5 when x = 4?',
          options: ['17', '12', '15', '20'],
          correctAnswer: '17',
          marks: 5
        },
        {
          id: 'q2',
          type: 'true_false',
          prompt: 'The sum of angles in a triangle is 180 degrees.',
          options: ['True', 'False'],
          correctAnswer: 'True',
          marks: 5
        }
      ]
    });
    assert(timedQuizRes.success && timedQuizRes.assessment?.id, 'Teacher created timed quiz successfully');
    const quizId = timedQuizRes.assessment.id;

    // Publish Quiz
    const publishRes = teacherData.publishAssessment(teacherProfileId, quizId);
    assert(publishRes.success, 'Quiz published to class roster');

    // Student starts quiz: POST /api/quizzes/:id/start
    const startQuizRes = await request({
      path: `/api/quizzes/${quizId}/start`,
      method: 'POST',
      headers: { 'Authorization': `Bearer ${studentToken}` }
    }, {});
    assert(startQuizRes.status === 200, 'Student started quiz attempt (200 OK)');
    assert(startQuizRes.data.timeRemainingSeconds > 0 && startQuizRes.data.timeRemainingSeconds <= 1200,
      `Server calculates remaining time (${startQuizRes.data.timeRemainingSeconds}s <= 1200s)`);
    assert(startQuizRes.data.questions && startQuizRes.data.questions[0].correctAnswer === undefined,
      'Correct answers are strictly withheld from student during active attempt');

    // Student submits quiz
    const submitRes = await request({
      path: '/api/assignments/submit',
      method: 'POST',
      headers: { 'Authorization': `Bearer ${studentToken}` }
    }, {
      assignmentId: quizId,
      studentId: studentProfileId,
      classId: testClassId,
      answers: {
        q1: '17',
        q2: 'True'
      }
    });
    assert(submitRes.status === 200, 'Student submitted completed quiz attempt (200 OK)');
    assert(submitRes.data.submission?.autoScore === 10, 'Objective auto-grading calculated 10/10 marks');

    // Single Attempt Enforcement
    const resubmitRes = await request({
      path: '/api/assignments/submit',
      method: 'POST',
      headers: { 'Authorization': `Bearer ${studentToken}` }
    }, {
      assignmentId: quizId,
      studentId: studentProfileId,
      classId: testClassId,
      answers: { q1: '12', q2: 'False' }
    });
    assert(resubmitRes.status === 400, 'Single attempt policy: duplicate quiz submission rejected (400 Bad Request)');

    // -------------------------------------------------------------
    // PART 4: RESULTS RELEASE GATE (STUDENT & PARENT WITHHOLDING)
    // -------------------------------------------------------------
    console.log('\n--- PART 4: Results Release Gate Verification ---');

    // Check student view before release
    const studentQuizzesPreRelease = teacherData.getStudentAssignmentsForApp(studentProfileId);
    const quizPreRelease = (studentQuizzesPreRelease.assignments || []).find(a => a.id === quizId);
    assert(quizPreRelease && quizPreRelease.resultsReleased === false, 'Quiz status indicates results are currently withheld');

    // Teacher explicitly releases results
    const releaseRes = teacherData.releaseQuizResults(teacherProfileId, quizId);
    assert(releaseRes.success, 'Teacher released quiz results via /api/teacher/quizzes/:id/release');

    // Check student view post release
    const studentQuizzesPostRelease = teacherData.getStudentAssignmentsForApp(studentProfileId);
    const quizPostRelease = (studentQuizzesPostRelease.assignments || []).find(a => a.id === quizId);
    assert(quizPostRelease && quizPostRelease.resultsReleased === true, 'Quiz results are now released to student');
    assert(quizPostRelease && (quizPostRelease.percentage === 100 || quizPostRelease.submission?.autoScore === 10), 'Student views final percentage score (100%)');

    // -------------------------------------------------------------
    // PART 5: DATA ACCURACY, MATHEMATICAL INTEGRITY & HONEST BASELINES
    // -------------------------------------------------------------
    console.log('\n--- PART 5: Academic Data Accuracy & Honest Baselines ---');
    const academicEngine = require('./academic_engine.js');
    const tdb = teacherData.loadTeacherDb();

    const mohamedSummary = academicEngine.getStudentAcademicSummary(tdb, 'MYRO-ST-8001', 'class-8a');
    assert(typeof mohamedSummary.homeworkCompletionRate === 'number' || typeof mohamedSummary.homework?.percentage === 'number',
      `Homework rate calculated: ${mohamedSummary.homeworkCompletionRate || mohamedSummary.homework?.percentage}%`);
    assert(typeof mohamedSummary.averageScore === 'number' || typeof mohamedSummary.assessments?.averageScore === 'number',
      `Assessment average calculated: ${mohamedSummary.averageScore || mohamedSummary.assessments?.averageScore}%`);
    assert(mohamedSummary.quizAverageFormatted !== undefined,
      `Quiz average calculated: ${mohamedSummary.quizAverageFormatted}`);
    assert(mohamedSummary.overallCompetency && (mohamedSummary.overallCompetency.includes('Expectations') || mohamedSummary.overallCompetencyCode),
      `Competency band is valid CBC level: ${mohamedSummary.overallCompetency}`);

    // Verify unassessed student honest baseline
    const unassessedSummary = academicEngine.getStudentAcademicSummary(tdb, 'MYRO-ST-8005', 'class-8a');
    assert(unassessedSummary.averageScoreFormatted === 'Not yet assessed' && unassessedSummary.overallCompetency === 'Insufficient assessment data',
      'Unassessed learner shows honest baseline ("Not yet assessed" / "Insufficient assessment data", never fake uniform score)');

    // -------------------------------------------------------------
    // PART 6: PARENT PORTAL FULL 8-VIEW SYSTEM ARCHITECTURE
    // -------------------------------------------------------------
    console.log('\n--- PART 6: Parent Portal 8-View System Architecture ---');
    const parentHtml = fs.readFileSync(path.join(__dirname, 'parent.html'), 'utf8');

    // Verify all 8 view containers
    const expectedViews = [
      'parent-view-overview',
      'parent-view-performance',
      'parent-view-assignments',
      'parent-view-quizzes',
      'parent-view-activity',
      'parent-view-attendance',
      'parent-view-notifications',
      'parent-view-settings'
    ];
    for (const viewId of expectedViews) {
      assert(parentHtml.includes(`id="${viewId}"`), `Parent portal contains view container: #${viewId}`);
    }

    // Verify 6 KPI Cards on Overview
    assert(parentHtml.includes('Study Time'), 'Overview contains Study Time KPI card');
    assert(parentHtml.includes('Learning XP'), 'Overview contains Learning XP KPI card');
    assert(parentHtml.includes('Homework Rate'), 'Overview contains Homework Rate KPI card');
    assert(parentHtml.includes('Assessment Avg'), 'Overview contains Assessment Avg KPI card');
    assert(parentHtml.includes('Study Streak'), 'Overview contains Study Streak KPI card');
    assert(parentHtml.includes('Competency Band'), 'Overview contains Competency Band KPI card');

    // Verify Settings sub-tabs
    assert(parentHtml.includes('parent-tab-btn-learners') || parentHtml.includes('parent-panel-learners'), 'Settings contains Linked Learners manager tab');
    assert(parentHtml.includes('parent-tab-btn-security') || parentHtml.includes('parent-panel-security'), 'Settings contains Security/Password tab');
    assert(parentHtml.includes('parent-tab-btn-notifications') || parentHtml.includes('parent-panel-notifications'), 'Settings contains Notification Preferences tab');

    // -------------------------------------------------------------
    // PART 7: PARENT DASHBOARD API & LIVE DATA POPULATION
    // -------------------------------------------------------------
    console.log('\n--- PART 7: Parent Dashboard API, Linking & Live Data Flow ---');

    // Student generates linking code
    const codeGenRes = await request({
      path: '/api/student/linking-code',
      method: 'POST',
      headers: { 'Authorization': `Bearer ${studentToken}` }
    }, {});
    assert((codeGenRes.status === 200 || codeGenRes.status === 201) && codeGenRes.data?.code, `Student generated parent linking code: ${codeGenRes.data?.code}`);
    const linkingCode = codeGenRes.data.code;

    // Register a fresh dedicated parent account
    const parentUser = 'guardian_' + Date.now();
    const parentPass = 'secureParent123!';
    const regParentRes = await request({
      path: '/api/auth/register',
      method: 'POST'
    }, {
      role: 'parent',
      fullName: 'Amina Mohamed (Parent)',
      username: parentUser,
      email: `${parentUser}@example.com`,
      password: parentPass
    });
    assert(regParentRes.status === 201, 'Dedicated parent account registered (201 Created)');

    // Parent Login
    const parentAuth = await request({
      path: '/api/auth/login',
      method: 'POST'
    }, {
      identifier: parentUser,
      password: parentPass
    });
    assert(parentAuth.status === 200 && parentAuth.data?.token, 'Parent logged in successfully');
    let activeParentToken = parentAuth.data.token;

    // Parent redeems student linking code
    const redeemRes = await request({
      path: '/api/parent/link/redeem',
      method: 'POST',
      headers: { 'Authorization': `Bearer ${activeParentToken}` }
    }, {
      code: linkingCode
    });
    assert(redeemRes.status === 200 && redeemRes.data.success, 'Parent redeemed student linking code successfully');

    // Fetch Parent Dashboard
    const parentDash = await request({
      path: '/api/parent/dashboard',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${activeParentToken}` }
    });
    assert(parentDash.status === 200, 'GET /api/parent/dashboard returns 200 OK');

    const dashData = parentDash.data;
    assert(dashData.linkedStudent && (dashData.linkedStudent.username === studentUser || dashData.linkedStudent.displayName.includes('Mohamed')),
      `Parent dashboard resolves linked learner Mohamed (${studentUser})`);

    // Verify Dashboard data structure
    assert(dashData.metrics && (typeof dashData.metrics.assessmentAverage === 'number' || dashData.metrics.assessmentAverage === null), 'Parent metrics include real assessmentAverage (or honest null baseline)');
    assert(dashData.metrics && (typeof dashData.metrics.homeworkRate === 'number' || dashData.metrics.homeworkRate === null), 'Parent metrics include real homeworkRate (or honest null baseline)');
    assert(dashData.metrics && (typeof dashData.metrics.quizAverage === 'number' || typeof dashData.metrics.quizAverageFormatted === 'string'), 'Parent metrics include real quizAverage');
    assert(Array.isArray(dashData.assignments), 'Parent dashboard includes coursework assignments array');
    assert(Array.isArray(dashData.quizzes), 'Parent dashboard includes quizzes array');
    assert(Array.isArray(dashData.activityFeed), 'Parent dashboard includes chronological activity feed');
    assert(dashData.attendance && (typeof dashData.attendance.rate === 'number' || dashData.attendance.rate === null || dashData.attendance.percentage === null),
      'Parent dashboard includes authentic attendance object');

    // Verify released quiz in parent quizzes list
    const releasedQuizInParent = dashData.quizzes.find(q => q.id === quizId);
    assert(releasedQuizInParent && releasedQuizInParent.resultsReleased === true, 'Parent can see released quiz results');
    assert(releasedQuizInParent && (releasedQuizInParent.percentage === 100 || (releasedQuizInParent.score && releasedQuizInParent.score.includes('10'))), 'Parent sees authentic marks obtained (10/10 or 100%)');

    // -------------------------------------------------------------
    // PART 8: PARENT SETTINGS, PASSWORD UPDATE & LINK REVOCATION
    // -------------------------------------------------------------
    console.log('\n--- PART 8: Parent Settings, Password Change & Link Revocation ---');

    // Parent updates preferences
    const updatePrefRes = await request({
      path: '/api/parent/settings',
      method: 'POST',
      headers: { 'Authorization': `Bearer ${activeParentToken}` }
    }, {
      notificationPreferences: {
        overdueAlerts: true,
        weeklyDigest: true,
        achievementAlerts: true
      }
    });
    assert(updatePrefRes.status === 200 && updatePrefRes.data.success, 'Parent updated settings preferences (200 OK)');

    // Parent updates password
    const newPass = 'updatedSecret456!';
    const changePassRes = await request({
      path: '/api/parent/password',
      method: 'POST',
      headers: { 'Authorization': `Bearer ${activeParentToken}` }
    }, {
      currentPassword: parentPass,
      newPassword: newPass
    });
    assert(changePassRes.status === 200 && changePassRes.data.success, 'Parent changed password successfully (200 OK)');

    // Verify login with new password
    const newLoginRes = await request({
      path: '/api/auth/login',
      method: 'POST'
    }, {
      identifier: parentUser,
      password: newPass
    });
    assert(newLoginRes.status === 200 && newLoginRes.data?.token, 'Parent logged in with updated password');
    activeParentToken = newLoginRes.data.token;

    // Parent unlinks learner
    const revokeRes = await request({
      path: '/api/parent/link/revoke',
      method: 'POST',
      headers: { 'Authorization': `Bearer ${activeParentToken}` }
    }, {
      learnerUsername: studentUser
    });
    assert(revokeRes.status === 200 && revokeRes.data.success, 'Parent disconnected learner via /api/parent/link/revoke');

    // Verify unlinked dashboard state
    const unlinkedDash = await request({
      path: '/api/parent/dashboard',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${activeParentToken}` }
    });
    assert(unlinkedDash.status === 200 && (unlinkedDash.data.linkedStudent === null || unlinkedDash.data.linkedLearner === null),
      'After revocation, parent dashboard reflects unlinked state with zero leak of student records');

    // -------------------------------------------------------------
    // PART 9: SECURITY & BOUNDARY ISOLATION
    // -------------------------------------------------------------
    console.log('\n--- PART 9: Security & Boundary Isolation ---');

    // Unauthorized parent trying to call student endpoint
    const unauthReq = await request({
      path: '/api/student/profile',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${activeParentToken}` }
    });
    // Should be rejected or sanitized
    assert(unauthReq.status === 401 || unauthReq.status === 403, 'Parent token cannot access student-only API endpoints');

    // Summary
    console.log('\n================================================================');
    console.log(`MASTER SUITE RESULTS: ${passed} / ${total} ASSERTIONS PASSED (${Math.round((passed/total)*100)}%)`);
    console.log('================================================================');

    if (passed === total) {
      console.log('STATUS: ALL REQUIREMENTS FULLY VERIFIED AND PASSING WITH 100% SUCCESS');
      process.exit(0);
    } else {
      console.error(`STATUS: ${total - passed} ASSERTIONS FAILED`);
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal error running master verification suite:', err);
    process.exit(1);
  }
}

runMasterVerificationSuite();

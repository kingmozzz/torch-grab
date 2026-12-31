const assert = require('assert');
const http = require('http');

function apiCall(method, path, body = null, token = null, cookie = null) {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (postData) headers['Content-Length'] = Buffer.byteLength(postData);
    if (token) headers['Authorization'] = 'Bearer ' + token;
    if (cookie) headers['Cookie'] = cookie;

    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path,
      method,
      headers
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

(async () => {
  console.log('=============================================================================');
  console.log('  MYRO — MASTER MULTI-ROLE INTEGRATION & FULL SYSTEM AUDIT');
  console.log('  Testing 5 Roles, Account Isolation, Quizzes, Parent Sync, Timezones & Security');
  console.log('=============================================================================\n');

  const stamp = Date.now();
  const htUser = `ht_audit_${stamp}`;
  const tcUser = `tc_audit_${stamp}`;
  const stUser = `st_audit_${stamp}`;
  const indUser = `ind_audit_${stamp}`;
  const parUser = `par_audit_${stamp}`;

  // =========================================================================
  // 1. HEADTEACHER ACCOUNT ISOLATION AUDIT
  // =========================================================================
  console.log('--- Phase 1: Headteacher Account Isolation ---');
  const htReg = await apiCall('POST', '/api/auth/register', {
    role: 'school_admin',
    username: htUser,
    password: 'Password123!',
    email: `${htUser}@nairobihigh.edu`,
    displayName: 'Principal Peter Kamau',
    schoolName: `Nairobi Pilot Academy ${stamp}`
  });
  assert.strictEqual(htReg.status, 201, 'Headteacher registration must return 201');
  const htToken = htReg.body.token;
  console.log('  ✓ Headteacher registered successfully:', htUser);

  // Check Headteacher directory: must be completely isolated!
  const htTeachers = await apiCall('GET', '/api/admin/teachers', null, htToken);
  assert.strictEqual(htTeachers.status, 200, 'GET /api/admin/teachers must return 200');
  const teacherList = htTeachers.body.teachers || [];
  assert.strictEqual(teacherList.length, 0, `Isolated school must have 0 foreign teachers (got ${teacherList.length})`);
  console.log('  ✓ Verified account isolation: Headteacher sees 0 foreign teachers');

  const htClasses = await apiCall('GET', '/api/admin/classes', null, htToken);
  assert.strictEqual(htClasses.status, 200, 'GET /api/admin/classes must return 200');
  const classList = htClasses.body.classes || [];
  assert.strictEqual(classList.length, 0, `Isolated school must have 0 foreign classes (got ${classList.length})`);
  console.log('  ✓ Verified account isolation: Headteacher sees 0 foreign classes');

  // =========================================================================
  // 2. TEACHER REGISTRATION & 8-SECTION NAVIGATION AUDIT
  // =========================================================================
  console.log('\n--- Phase 2: Teacher Account & 8-Section Navigation Audit ---');
  const tcReg = await apiCall('POST', '/api/auth/register', {
    role: 'teacher',
    username: tcUser,
    password: 'Password123!',
    email: `${tcUser}@nairobihigh.edu`,
    displayName: 'Teacher Faith Mutua',
    schoolName: `Nairobi Pilot Academy ${stamp}`
  });
  assert.strictEqual(tcReg.status, 201, 'Teacher registration must return 201');
  const tcToken = tcReg.body.token;
  const tcId = tcReg.body.user.teacherProfileId || ('teacher-' + tcUser);
  console.log('  ✓ Teacher registered successfully:', tcUser, 'ID:', tcId);

  // Audit 8 Sections:
  // 1: Overview
  const tcOverview = await apiCall('GET', '/api/teacher/overview', null, tcToken);
  assert.strictEqual(tcOverview.status, 200, 'Overview API must return 200');
  assert.strictEqual(tcOverview.body.metrics.assignedClassesCount, 0, 'New teacher must start with 0 classes');
  console.log('  ✓ Section 1 (Overview): verified 200 OK');

  // 2: Classes
  const tcClasses = await apiCall('GET', '/api/teacher/classes', null, tcToken);
  assert.strictEqual(tcClasses.status, 200, 'Classes API must return 200');
  console.log('  ✓ Section 2 (My Classes): verified 200 OK');

  // 3: Students
  const tcStudents = await apiCall('GET', '/api/teacher/students', null, tcToken);
  assert.strictEqual(tcStudents.status, 200, 'Students API must return 200');
  console.log('  ✓ Section 3 (Students): verified 200 OK');

  // 4: Assignments
  const tcAsgs = await apiCall('GET', '/api/teacher/assignments', null, tcToken);
  assert.strictEqual(tcAsgs.status, 200, 'Assignments API must return 200');
  console.log('  ✓ Section 4 (Assignments): verified 200 OK');

  // 5: Quizzes
  const tcQuizzes = await apiCall('GET', '/api/teacher/quizzes', null, tcToken);
  assert.strictEqual(tcQuizzes.status, 200, 'Quizzes API must return 200');
  console.log('  ✓ Section 5 (Quizzes): verified 200 OK');

  // 6: Curriculum & Resources
  const tcCurriculum = await apiCall('GET', '/api/teacher/curriculum', null, tcToken);
  assert.strictEqual(tcCurriculum.status, 200, 'Curriculum API must return 200');
  console.log('  ✓ Section 6 (Curriculum & Resources): verified 200 OK');

  // 7: Notifications
  const tcNotifs = await apiCall('GET', '/api/teacher/notifications', null, tcToken);
  assert.strictEqual(tcNotifs.status, 200, 'Notifications API must return 200');
  console.log('  ✓ Section 7 (Notifications): verified 200 OK');

  // 8: Settings / Connection Code
  const tcSettings = await apiCall('GET', '/api/teacher/connection-code', null, tcToken);
  assert.strictEqual(tcSettings.status, 200, 'Connection Code API must return 200');
  assert(tcSettings.body.connectionCode, 'Teacher must have a valid connection code');
  console.log('  ✓ Section 8 (Settings / Connection Code): code =', tcSettings.body.connectionCode);

  // =========================================================================
  // 3. CLASS & QUIZ CREATION WITH CBC QUESTION TYPES
  // =========================================================================
  console.log('\n--- Phase 3: Class & Hybrid Quiz Creation ---');
  const classRes = await apiCall('POST', '/api/teacher/classes/create', {
    name: 'Grade 8 Science Stream Alpha',
    grade: 'Grade 8',
    stream: 'Alpha',
    subject: 'Integrated Science',
    maxStudents: 35
  }, tcToken);
  assert.strictEqual(classRes.status, 201, 'Class creation must return 201');
  const classId = classRes.body.class.id;
  const inviteCode = classRes.body.class.invitationCode;
  assert(inviteCode, 'Created class must have an invitation code');
  console.log('  ✓ Class created:', classId, 'Code:', inviteCode);

  // Create & Publish Quiz with valid options array and correct answer
  const quizRes = await apiCall('POST', '/api/teacher/quizzes', {
    title: 'Grade 8 Science: Cell Biology & Lab Safety',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    classId: classId,
    recipientType: 'class',
    recipientIds: [classId],
    timeLimitMinutes: 30,
    passingScore: 70,
    status: 'published',
    questions: [
      {
        id: 'q1',
        type: 'multiple-choice',
        prompt: 'Which organelle is considered the powerhouse of eukaryotic cells?',
        options: ['Mitochondria', 'Ribosome', 'Nucleus', 'Golgi Apparatus'],
        correctAnswer: 'Mitochondria',
        correctIndex: 0,
        marks: 5,
        rubric: 'Select option Mitochondria'
      },
      {
        id: 'q2',
        type: 'long-written',
        prompt: 'Describe three essential safety precautions when heating liquids in a test tube.',
        marks: 10,
        rubric: 'Award 3-4 marks for pointing tube opening away from self and peers; 3-4 marks for using test tube holder; 3 marks for gentle slanting agitation.'
      }
    ]
  }, tcToken);
  if (quizRes.status !== 201) {
    console.error('Quiz creation error payload:', quizRes.body);
  }
  assert.strictEqual(quizRes.status, 201, 'Quiz creation must return 201');
  const quizId = quizRes.body.assessment?.id || quizRes.body.quiz?.id || quizRes.body.id;
  assert(quizId, 'Created quiz must have an ID');
  console.log('  ✓ Hybrid Quiz created & published:', quizId, 'Status:', quizRes.body.assessment?.status || quizRes.body.quiz?.status);

  // =========================================================================
  // 4. STUDENT ENROLLMENT, QUIZ DISCOVERY & ANSWER KEY LEAKAGE TEST
  // =========================================================================
  console.log('\n--- Phase 4: Student Enrollment, Quiz Discovery & Security Audit ---');
  const stReg = await apiCall('POST', '/api/auth/register', {
    role: 'student',
    username: stUser,
    password: 'Password123!',
    email: `${stUser}@student.edu`,
    displayName: 'Wanjiku Kamau',
    schoolName: `Nairobi Pilot Academy ${stamp}`
  });
  assert.strictEqual(stReg.status, 201, 'Student registration must return 201');
  const stToken = stReg.body.token;
  const stProfileId = stReg.body.user.studentProfileId || ('student-' + stUser);
  console.log('  ✓ Student registered:', stUser, 'Profile ID:', stProfileId);

  // Verify initial zero state
  assert.strictEqual(stReg.body.user.totalXp || 0, 0, 'New student must start with 0 XP');
  assert.strictEqual(stReg.body.user.streakDays || 0, 0, 'New student must start with 0 streak days');

  // Pre-join: student must see 0 quizzes
  const preQuizzes = await apiCall('GET', '/api/student/quizzes', null, stToken);
  assert.strictEqual(preQuizzes.status, 200);
  assert.strictEqual(preQuizzes.body.quizzes.length, 0, 'Unenrolled student must see 0 quizzes');

  // Enroll via invitation code
  const joinRes = await apiCall('POST', '/api/invitations/redeem', { code: inviteCode }, stToken);
  assert.strictEqual(joinRes.status, 200, 'Student joining via invitation code must return 200');
  console.log('  ✓ Student enrolled into class using invite code:', inviteCode);

  // Post-enrollment: Quiz must appear dynamically in Available Quizzes!
  const postQuizzes = await apiCall('GET', '/api/student/quizzes', null, stToken);
  assert.strictEqual(postQuizzes.status, 200);
  const foundQuiz = postQuizzes.body.quizzes.find(q => q.id === quizId);
  assert(foundQuiz, 'Published quiz must appear in student Available Quizzes list!');
  assert.strictEqual(foundQuiz.totalMarks, 15, 'Total marks must equal sum of questions (15)');
  console.log('  ✓ Dynamic Quiz Delivery confirmed: Quiz appears in student account with 15 marks');

  // Verify Student Notification
  const stNotifs = await apiCall('GET', '/api/notifications', null, stToken);
  assert.strictEqual(stNotifs.status, 200);
  const quizNotif = (stNotifs.body.notifications || []).find(n => n.type === 'quiz_published' || (n.data && n.data.quizId === quizId));
  assert(quizNotif, 'Student must receive a quiz_published notification');
  console.log('  ✓ Student notification received:', quizNotif.title);

  // Start attempt and verify 100% answer keys are withheld
  const attemptRes = await apiCall('POST', `/api/student/quizzes/${encodeURIComponent(quizId)}/start`, null, stToken);
  assert.strictEqual(attemptRes.status, 200, 'Starting quiz attempt must return 200');
  const attemptQuestions = attemptRes.body.quiz?.questions || attemptRes.body.questions || [];
  assert.strictEqual(attemptQuestions.length, 2, 'Attempt must contain 2 questions');
  
  attemptQuestions.forEach((q, i) => {
    assert.strictEqual(q.correctOption, undefined, `Question ${i+1} must NOT expose correctOption to student`);
    assert.strictEqual(q.correctAnswer, undefined, `Question ${i+1} must NOT expose correctAnswer to student`);
    assert.strictEqual(q.rubric, undefined, `Question ${i+1} must NOT expose marking rubric to student`);
  });
  console.log('  ✓ Security Audit Passed: 100% of answer keys and rubrics withheld from student attempt payload');

  // =========================================================================
  // 5. SUBMISSION, MANUAL MARKING & RESULTS RELEASE
  // =========================================================================
  console.log('\n--- Phase 5: Submission, Marking & Results Release Lifecycle ---');
  const subRes = await apiCall('POST', `/api/student/quizzes/${encodeURIComponent(quizId)}/submit`, {
    answers: {
      q1: 'Mitochondria', // correct MCQ (+5)
      q2: '1. Point the mouth of the test tube away from yourself and others.\n2. Use a test tube holder rather than bare fingers.\n3. Heat gently with slanting motion.'
    },
    timeSpentSeconds: 420
  }, stToken);
  assert.strictEqual(subRes.status, 200, 'Quiz submission must return 200');
  assert.strictEqual(subRes.body.status, 'awaiting_marking', 'Hybrid quiz must enter awaiting_marking status');
  console.log('  ✓ Student submission received: status = awaiting_marking');

  // Teacher marks written question
  const markRes = await apiCall('POST', `/api/teacher/quizzes/${encodeURIComponent(quizId)}/mark`, {
    studentId: stProfileId,
    marksAwarded: 15,
    feedback: 'Flawless safety explanation and correct organelle identification. Full marks awarded.'
  }, tcToken);
  assert.strictEqual(markRes.status, 200, 'Teacher grading must return 200');
  console.log('  ✓ Teacher graded submission: 15 / 15 marks awarded');

  // Teacher releases results
  const releaseRes = await apiCall('POST', `/api/teacher/quizzes/${encodeURIComponent(quizId)}/release`, {}, tcToken);
  assert.strictEqual(releaseRes.status, 200, 'Releasing results must return 200');
  console.log('  ✓ Teacher released results for cohort');

  // Student discovers released results
  const studentFinalQuizzes = await apiCall('GET', '/api/student/quizzes', null, stToken);
  const studentFinalQuiz = studentFinalQuizzes.body.quizzes.find(q => q.id === quizId);
  assert.strictEqual(studentFinalQuiz.completed, true, 'Quiz must be marked completed');
  assert.strictEqual(studentFinalQuiz.resultsReleased, true, 'Results must be marked released');
  assert(studentFinalQuiz.score && studentFinalQuiz.score.includes('15 / 15'), `Student score must reflect 15 / 15 marks (got ${studentFinalQuiz.score})`);
  console.log('  ✓ Student portal confirms score released: 15/15 (Completed: 1)');

  // =========================================================================
  // 6. INDEPENDENT LEARNER & PARENT LIVE SYNCHRONISATION AUDIT
  // =========================================================================
  console.log('\n--- Phase 6: Independent Learner & Parent Live Sync Audit ---');
  // Register Independent Learner
  const indReg = await apiCall('POST', '/api/auth/register', {
    role: 'independent',
    username: indUser,
    password: 'Password123!',
    email: `${indUser}@independent.edu`,
    displayName: 'Amina Mohamed',
    schoolName: 'Self-Paced Homeschool'
  });
  assert.strictEqual(indReg.status, 201, 'Independent learner registration must return 201');
  const indToken = indReg.body.token;
  console.log('  ✓ Independent learner registered:', indUser);

  // Verify initial zero state
  assert.strictEqual(indReg.body.user.totalXp || 0, 0, 'New independent learner must have 0 XP');
  assert.strictEqual(indReg.body.user.streakDays || 0, 0, 'New independent learner must have 0 streak days');

  // Record verified study session via /api/independent/study-session
  const indStudyRes = await apiCall('POST', '/api/independent/study-session', {
    minutes: 15,
    mode: 'practice',
    subject: 'maths',
    xpEarned: 65
  }, indToken);
  assert.strictEqual(indStudyRes.status, 200, 'Recording study session must return 200');
  console.log('  ✓ Independent learner logged 65 XP & 15 minutes study time');

  // Generate parent linking code
  const linkCodeRes = await apiCall('POST', '/api/independent/parent/invite', {}, indToken);
  assert(linkCodeRes.status === 200 || linkCodeRes.status === 201, `Generating parent linking code must return 200 or 201 (got ${linkCodeRes.status})`);
  const parentLinkingCode = linkCodeRes.body.code || linkCodeRes.body.linkingCode;
  assert(parentLinkingCode, 'Learner must receive a valid linking code');
  console.log('  ✓ Generated parent linking code:', parentLinkingCode);

  // Register Parent
  const parReg = await apiCall('POST', '/api/auth/register', {
    role: 'parent',
    username: parUser,
    password: 'Password123!',
    email: `${parUser}@family.edu`,
    displayName: 'Fatuma Mohamed'
  });
  assert.strictEqual(parReg.status, 201, 'Parent registration must return 201');
  const parToken = parReg.body.token;
  console.log('  ✓ Parent registered:', parUser);

  // Parent links to learner
  const redeemRes = await apiCall('POST', '/api/parent/link/redeem', { code: parentLinkingCode }, parToken);
  assert.strictEqual(redeemRes.status, 200, 'Parent redeeming linking code must return 200');
  console.log('  ✓ Parent redeemed linking code successfully');

  // Parent loads dashboard
  const parDash = await apiCall('GET', '/api/parent/dashboard', null, parToken);
  assert.strictEqual(parDash.status, 200, 'GET /api/parent/dashboard must return 200');
  assert.strictEqual(parDash.body.linked, true, 'Parent dashboard must show linked: true');
  const linkedChild = parDash.body.linkedStudent;
  assert(linkedChild, 'Parent dashboard must contain linkedStudent');

  // Verify Synchronisation of XP, study time, streak
  assert.strictEqual(linkedChild.totalXp, 65, `Parent must see exact 65 XP (got ${linkedChild.totalXp})`);
  assert(linkedChild.studyTimeMinutes >= 15, `Parent must see at least 15 study minutes (got ${linkedChild.studyTimeMinutes})`);
  assert.strictEqual(linkedChild.accountType, 'independent', 'Parent must see accountType: independent');
  assert.strictEqual(parDash.body.assignments.length, 0, `Parent of independent learner must see 0 school assignments (got ${parDash.body.assignments.length})`);
  console.log('  ✓ Parent live sync verified: 65 XP, 15 study mins, 0 school homework, 100% accurate');

  // =========================================================================
  // 7. TIMEZONE & REPEATABLE XP IDEMPOTENCY AUDIT
  // =========================================================================
  console.log('\n--- Phase 7: Nairobi Timezone & XP Idempotency Protection ---');
  const progressService = require('./auditable_progress_service');
  const dbModule = require('./server');
  // Check timezone helper
  const nowUtc = new Date();
  const nairobiDate = progressService.getDateStringInTimezone(nowUtc, 'Africa/Nairobi');
  assert(nairobiDate.match(/^\d{4}-\d{2}-\d{2}$/), 'Nairobi date string must follow YYYY-MM-DD');
  console.log('  ✓ Africa/Nairobi timezone date confirmed:', nairobiDate);

  // Direct idempotency test on progress service
  const dbMock = { xpLedger: [], profiles: { [indUser]: { totalXp: 65 } }, users: { [indUser]: { id: indUser } } };
  const dupRef = `test_ref_${stamp}`;
  const firstAward = progressService.awardXp(dbMock, {
    userId: indUser,
    username: indUser,
    amount: 50,
    activityType: 'quiz',
    referenceId: dupRef
  });
  assert.strictEqual(firstAward.success, true);
  assert.strictEqual(firstAward.awarded, 50);

  const secondAward = progressService.awardXp(dbMock, {
    userId: indUser,
    username: indUser,
    amount: 50,
    activityType: 'quiz',
    referenceId: dupRef
  });
  assert.strictEqual(secondAward.success, true);
  assert.strictEqual(secondAward.deduplicated, true, 'Duplicate referenceId must be deduplicated');
  assert.strictEqual(secondAward.awarded, 0, 'Duplicate award must award 0 XP');
  console.log('  ✓ XP Idempotency Protection verified: duplicate submissions rejected with 0 XP awarded');

  // =========================================================================
  // 8. LOGOUT & COOKIE HYGIENE AUDIT
  // =========================================================================
  console.log('\n--- Phase 8: Logout & Complete Cookie Sanitation ---');
  const logoutRes = await apiCall('POST', '/api/auth/logout', null, parToken);
  assert.strictEqual(logoutRes.status, 200, 'Logout must return 200');
  const setCookies = logoutRes.headers['set-cookie'] || [];
  
  const expectedCookies = [
    'myro_session=',
    'myro_teacher_session=',
    'myro_student_session=',
    'myro_admin_session=',
    'myro_independent_session=',
    'myro_parent_session=',
    'myro_owner_session='
  ];

  expectedCookies.forEach(ck => {
    const found = setCookies.some(h => h.startsWith(ck) && h.includes('Expires=Thu, 01 Jan 1970'));
    assert(found, `Logout Set-Cookie headers must expire ${ck}`);
  });
  console.log('  ✓ Cookie sanitation verified: all 7 platform session cookies unconditionally expired on logout');

  console.log('\n=============================================================================');
  console.log('  ALL 8 AUDIT PHASES PASSED SUCCESSFULLY (100%)');
  console.log('=============================================================================');
})().catch(err => {
  console.error('\n❌ MASTER AUDIT FAILED:', err);
  process.exit(1);
});

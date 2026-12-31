const assert = require('assert');
const http = require('http');
const server = require('./server.js');
const teacherData = require('./teacher_data.js');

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
  console.log('  MYRO — CRITICAL QUIZ DELIVERY & NOTIFICATION FULL LIFECYCLE E2E TEST');
  console.log('=============================================================================\n');

  const stamp = Date.now();
  const teacherUsername = `t_delivery_${stamp}`;
  const student1Username = `st1_delivery_${stamp}`;
  const student2Username = `st2_delivery_${stamp}`;

  // Step 1: Register Teacher & Authenticate
  console.log('--- Step 1: Teacher Registration & Setup ---');
  const tReg = await apiCall('POST', '/api/auth/register', {
    role: 'teacher',
    username: teacherUsername,
    password: 'Password123!',
    email: `${teacherUsername}@school.edu`,
    displayName: 'Teacher Grace Mwangi',
    schoolName: 'Moi Educational Centre'
  });
  assert.strictEqual(tReg.status, 201, 'Teacher registration must return 201');
  const teacherToken = tReg.body.token;
  const teacherId = tReg.body.user.teacherProfileId || ('teacher-' + teacherUsername);
  console.log('  ✓ Teacher registered:', teacherUsername, 'ID:', teacherId);

  // Step 2: Teacher Creates Class Stream (initially with 0 students)
  console.log('\n--- Step 2: Teacher Creates Class Stream (0 initial students) ---');
  const clsRes = await apiCall('POST', '/api/teacher/classes', {
    name: 'Grade 8 — North (Integrated Science)',
    grade: 'Grade 8',
    stream: 'North',
    subject: 'Integrated Science',
    academicYear: '2026',
    maxCapacity: 45
  }, teacherToken);
  assert.strictEqual(clsRes.status, 201, 'Class creation must return 201');
  const classId = clsRes.body.class.id;
  const invitationCode = clsRes.body.class.invitationCode || clsRes.body.invitationCode;
  assert.ok(classId && invitationCode, 'Class ID and invitation code must be generated');
  console.log('  ✓ Class created:', classId, 'Code:', invitationCode);

  // Step 3: Teacher Creates and Publishes Quiz for Class with 0 Students (Testing Late-Enrollment)
  console.log('\n--- Step 3: Teacher Publishes Quiz to Class (Before Students Join) ---');
  const quizPayload = {
    title: 'Grade 8 Living Things & Excretion Mastery Exam',
    classId: classId,
    subject: 'Integrated Science',
    grade: 'Grade 8',
    curriculumStrand: 'Living Things',
    instructions: 'Answer all questions independently within the 45-minute examination window.',
    timeLimitMinutes: 45,
    status: 'published',
    publishImmediately: true,
    audience: {
      type: 'whole_class',
      studentIds: []
    },
    questions: [
      {
        id: `q-mcq-${stamp}`,
        type: 'multiple-choice',
        prompt: 'Which organ in the human excretory system is primarily responsible for filtering urea from the blood?',
        options: ['Kidneys', 'Liver', 'Lungs', 'Skin'],
        correctIndex: 0,
        marks: 5,
        difficulty: 'Intermediate'
      },
      {
        id: `q-num-${stamp}`,
        type: 'numerical',
        prompt: 'A healthy human adult has 2 kidneys containing approximately 1,000,000 nephrons each. What is the total nephron count in millions?',
        correctAnswer: '2',
        numericalAnswer: 2,
        marks: 5,
        difficulty: 'Foundation'
      },
      {
        id: `q-written-${stamp}`,
        type: 'long-written',
        prompt: 'Explain how the kidneys maintain water balance (osmoregulation) during high environmental temperatures.',
        marks: 5,
        rubric: 'Award marks for mentioning ADH secretion, water reabsorption in nephron tubules, and concentrated urine.'
      }
    ]
  };

  const createQuizRes = await apiCall('POST', '/api/teacher/quizzes', quizPayload, teacherToken);
  assert.strictEqual(createQuizRes.status, 201, 'Quiz creation and publishing must return 201');
  const quizId = createQuizRes.body.assessment.id;
  assert.strictEqual(createQuizRes.body.assessment.status, 'published', 'Assessment status must be published');
  console.log('  ✓ Quiz published with 0 students in class:', quizId, 'Status:', createQuizRes.body.assessment.status);

  // Step 4: Student 1 Registers and Redeems Class Joining Code
  console.log('\n--- Step 4: Student 1 Joins Class via Invitation Code (Late Enrollment) ---');
  const st1Reg = await apiCall('POST', '/api/auth/register', {
    role: 'student',
    username: student1Username,
    password: 'Password123!',
    email: `${student1Username}@school.edu`,
    displayName: 'Wanjiku Kamau',
    grade: 'Grade 8'
  });
  assert.strictEqual(st1Reg.status, 201, 'Student 1 registration must return 201');
  const student1Token = st1Reg.body.token;
  const student1Id = st1Reg.body.user.studentProfileId;

  // Redeem invitation code
  const joinRes = await apiCall('POST', '/api/invitations/redeem', {
    code: invitationCode
  }, student1Token);
  assert.strictEqual(joinRes.status, 200, 'Student joining class via code must succeed');
  console.log('  ✓ Student 1 enrolled in class via code:', invitationCode);

  // Step 5: Verify Student 1 Discovers the Published Quiz & Notification
  console.log('\n--- Step 5: Verify Quiz Discovery & Notification Delivery for Late Enrollee ---');
  const quizzesRes = await apiCall('GET', '/api/student/quizzes', null, student1Token);
  assert.strictEqual(quizzesRes.status, 200, 'GET /api/student/quizzes must return 200');
  assert.strictEqual(quizzesRes.body.counts.all, 1, 'Total quiz count must be 1');
  assert.strictEqual(quizzesRes.body.counts.todo, 1, 'Available/todo quiz count must be 1');
  assert.strictEqual(quizzesRes.body.counts.submitted, 0, 'Submitted count must be 0');
  assert.strictEqual(quizzesRes.body.counts.completed, 0, 'Completed count must be 0');
  assert.strictEqual(quizzesRes.body.quizzes.length, 1, 'Quizzes array must contain exactly 1 quiz');
  assert.strictEqual(quizzesRes.body.quizzes[0].id, quizId, 'Discovered quiz ID must match created quiz');
  assert.strictEqual(quizzesRes.body.quizzes[0].status, 'todo', 'Quiz status must be todo');
  console.log('  ✓ Student 1 successfully discovers quiz:', quizzesRes.body.quizzes[0].title, 'Counts:', quizzesRes.body.counts);

  // Verify notifications
  const notifRes = await apiCall('GET', '/api/notifications', null, student1Token);
  assert.strictEqual(notifRes.status, 200, 'GET /api/notifications must return 200');
  const quizNotif = (notifRes.body.notifications || []).find(n => n.quizId === quizId || n.asgId === quizId || (n.title && n.title.includes('Living Things')));
  assert.ok(quizNotif, 'Student 1 must have received quiz_published notification');
  assert.strictEqual(quizNotif.read, false, 'Notification must be unread initially');
  console.log('  ✓ Student 1 received quiz notification:', quizNotif.title, 'Unread:', !quizNotif.read);

  // Mark notification read
  const markReadRes = await apiCall('POST', '/api/notifications/read', { studentId: student1Id }, student1Token);
  assert.strictEqual(markReadRes.status, 200, 'Marking notifications read must succeed');
  const postReadNotifRes = await apiCall('GET', '/api/notifications', null, student1Token);
  const updatedQuizNotif = (postReadNotifRes.body.notifications || []).find(n => n.quizId === quizId || n.asgId === quizId);
  assert.ok(updatedQuizNotif && updatedQuizNotif.read === true, 'Notification must be marked as read');
  console.log('  ✓ Notification marked read successfully');

  // Step 6: Student 1 Starts Timed Attempt
  console.log('\n--- Step 6: Student 1 Starts Timed Quiz Attempt ---');
  const startRes = await apiCall('POST', `/api/student/quizzes/${quizId}/start`, {}, student1Token);
  assert.strictEqual(startRes.status, 200, 'Starting quiz attempt must return 200');
  assert.strictEqual(startRes.body.success, true);
  assert.ok(startRes.body.remainingSeconds > 0, 'Server must enforce remaining countdown seconds');
  // Check that answer keys are withheld
  startRes.body.questions.forEach((q, idx) => {
    assert.strictEqual(q.correctAnswer, undefined, `Question ${idx + 1} correctAnswer must be withheld`);
    assert.strictEqual(q.correctIndex, undefined, `Question ${idx + 1} correctIndex must be withheld`);
  });
  console.log('  ✓ Timed attempt started (remainingSeconds:', startRes.body.remainingSeconds, ', answer keys withheld: 100%)');

  // Step 7: Student 1 Submits Answers
  console.log('\n--- Step 7: Student 1 Submits Quiz Answers ---');
  const answers = {
    [`q-mcq-${stamp}`]: 'Kidneys', // Correct (5 marks)
    [`q-num-${stamp}`]: '2',        // Correct (5 marks)
    [`q-written-${stamp}`]: 'The pituitary gland releases ADH which increases nephron water permeability, producing concentrated urine.'
  };
  const submitRes = await apiCall('POST', `/api/student/quizzes/${quizId}/submit`, { answers }, student1Token);
  assert.strictEqual(submitRes.status, 200, 'Quiz submission must return 200');
  console.log('  ✓ Quiz submitted. Score:', submitRes.body.score, 'XP awarded:', submitRes.body.earnedXp);

  // Step 8: Verify Student Quizzes View Updates to Submitted
  console.log('\n--- Step 8: Verify Student Dashboard Reflects Submitted Status ---');
  const postSubQuizzes = await apiCall('GET', '/api/student/quizzes', null, student1Token);
  assert.strictEqual(postSubQuizzes.body.counts.all, 1, 'Total quizzes remains 1');
  assert.strictEqual(postSubQuizzes.body.counts.todo, 0, 'Available/todo quizzes must be 0 (badge clears)');
  assert.strictEqual(postSubQuizzes.body.counts.submitted, 1, 'Submitted quizzes must be 1');
  assert.strictEqual(postSubQuizzes.body.quizzes[0].status, 'submitted', 'Quiz status must be submitted');
  console.log('  ✓ Student Quizzes counts accurately updated:', postSubQuizzes.body.counts);

  // Step 9: Teacher Marks / Releases Quiz Results
  console.log('\n--- Step 9: Teacher Marks & Releases Quiz Results ---');
  const markRes = await apiCall('POST', `/api/teacher/assessments/${quizId}/mark`, {
    studentId: student1Id,
    marksAwarded: 15,
    feedback: 'Exceptional mastery of junior school excretory biology.',
    releaseResultsImmediately: true
  }, teacherToken);
  assert.strictEqual(markRes.status, 200, 'Teacher marking must succeed with 200');

  // Release results explicitly to be thorough
  const releaseRes = await apiCall('POST', `/api/teacher/assessments/${quizId}/release`, {}, teacherToken);
  assert.strictEqual(releaseRes.status, 200, 'Releasing results must succeed');
  console.log('  ✓ Teacher graded 15/15 and released results');

  // Step 10: Verify Student Quizzes View Shows Completed with Score & Feedback
  console.log('\n--- Step 10: Verify Student Quizzes View Displays Completed State ---');
  const postGradeQuizzes = await apiCall('GET', '/api/student/quizzes', null, student1Token);
  assert.strictEqual(postGradeQuizzes.body.counts.all, 1, 'Total quizzes remains 1');
  assert.strictEqual(postGradeQuizzes.body.counts.todo, 0, 'Available/todo quizzes remains 0');
  assert.strictEqual(postGradeQuizzes.body.counts.submitted, 0, 'Submitted quizzes transitions to 0');
  assert.strictEqual(postGradeQuizzes.body.counts.completed, 1, 'Completed quizzes must be 1');
  const completedItem = postGradeQuizzes.body.quizzes[0];
  assert.strictEqual(completedItem.status, 'completed', 'Quiz status must be completed');
  assert.ok(completedItem.score && completedItem.score.includes('15 / 15'), 'Score string must display 15 / 15');
  assert.ok(completedItem.teacherFeedback.includes('Exceptional mastery'), 'Teacher feedback must be visible');
  console.log('  ✓ Student discovers completed quiz with verified score:', completedItem.score, 'Feedback:', completedItem.teacherFeedback);

  // Step 11: Individual Targeting Isolation Test
  console.log('\n--- Step 11: Individual Student Targeting Isolation Test ---');
  // Register Student 2
  const st2Reg = await apiCall('POST', '/api/auth/register', {
    role: 'student',
    username: student2Username,
    password: 'Password123!',
    email: `${student2Username}@school.edu`,
    displayName: 'Otieno Odhiambo',
    grade: 'Grade 8'
  });
  const student2Token = st2Reg.body.token;
  const student2Id = st2Reg.body.user.studentProfileId;
  await apiCall('POST', '/api/invitations/redeem', { code: invitationCode }, student2Token);

  // Teacher creates an individual targeted quiz for Student 1 ONLY
  const indQuizPayload = {
    title: 'Individual Remedial Challenge for Wanjiku',
    classId: classId,
    subject: 'Integrated Science',
    grade: 'Grade 8',
    curriculumStrand: 'Living Things',
    status: 'published',
    recipientType: 'individual',
    recipientIds: [student1Id],
    audience: {
      type: 'individual',
      studentIds: [student1Id]
    },
    questions: [
      {
        id: `q-ind-${stamp}`,
        type: 'multiple-choice',
        prompt: 'Identify the structural and functional unit of the human kidney.',
        options: ['Nephron', 'Neuron', 'Alveolus', 'Villus'],
        correctIndex: 0,
        marks: 5
      }
    ]
  };
  const indCreateRes = await apiCall('POST', '/api/teacher/quizzes', indQuizPayload, teacherToken);
  assert.strictEqual(indCreateRes.status, 201, 'Individual quiz creation must succeed');
  const indQuizId = indCreateRes.body.assessment.id;

  // Student 1 (targeted) MUST receive the quiz
  const st1Quizzes = await apiCall('GET', '/api/student/quizzes', null, student1Token);
  const st1HasIndQuiz = st1Quizzes.body.quizzes.some(q => q.id === indQuizId);
  assert.strictEqual(st1HasIndQuiz, true, 'Student 1 (targeted) MUST receive the individual quiz');
  console.log('  ✓ Target student (Wanjiku) receives targeted quiz');

  // Student 2 (NOT targeted) MUST NOT receive the quiz
  const st2Quizzes = await apiCall('GET', '/api/student/quizzes', null, student2Token);
  const st2HasIndQuiz = st2Quizzes.body.quizzes.some(q => q.id === indQuizId);
  assert.strictEqual(st2HasIndQuiz, false, 'Student 2 (not targeted) MUST NOT receive the individual quiz');
  console.log('  ✓ Non-targeted student (Otieno) does NOT receive the individual quiz (Isolation Verified)');

  // Step 12: Failure Safeguards Verification
  console.log('\n--- Step 12: Builder Safeguards & Failure Modes ---');
  // Attempt to create quiz with empty title
  const failTitleRes = await apiCall('POST', '/api/teacher/quizzes', { ...quizPayload, title: '   ' }, teacherToken);
  assert.strictEqual(failTitleRes.status, 400, 'Empty title must return 400 Bad Request');
  // Attempt to create quiz with no questions
  const failQRes = await apiCall('POST', '/api/teacher/quizzes', { ...quizPayload, questions: [] }, teacherToken);
  assert.strictEqual(failQRes.status, 400, 'Zero questions must return 400 Bad Request');
  // Attempt to create quiz for nonexistent class
  const failClassRes = await apiCall('POST', '/api/teacher/quizzes', { ...quizPayload, classId: 'nonexistent-class' }, teacherToken);
  assert.strictEqual(failClassRes.status, 400, 'Nonexistent class must return 400 Bad Request');
  console.log('  ✓ All 3 builder validation safeguards verified with 400 Bad Request');

  console.log('\n=============================================================================');
  console.log('  ALL 12 END-TO-END QUIZ DELIVERY & VERIFICATION STEPS PASSED WITH 100% SUCCESS');
  console.log('=============================================================================');
  process.exit(0);
})();

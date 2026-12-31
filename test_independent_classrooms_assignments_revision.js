// test_independent_classrooms_assignments_revision.js
// Independent Verification of Classrooms, Assignments, Grading, and Revision
const http = require('http');

const PORT = 3030;
const BASE_URL = `http://localhost:${PORT}`;

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqHeaders = Object.assign({
      'Accept': 'application/json'
    }, headers);

    let bodyData = null;
    if (body) {
      bodyData = typeof body === 'string' ? body : JSON.stringify(body);
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(bodyData);
    }

    const req = http.request({
      hostname: 'localhost',
      port: PORT,
      path: url.pathname + url.search,
      method: method,
      headers: reqHeaders
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = JSON.parse(data);
        } catch (e) {
          parsed = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: parsed
        });
      });
    });

    req.on('error', reject);
    if (bodyData) req.write(bodyData);
    req.end();
  });
}

async function run() {
  console.log('================================================================');
  console.log('🧪 INDEPENDENT AUDIT: CLASSROOMS, ASSIGNMENTS & REVISION ENGINE');
  console.log('================================================================\n');

  const ts = Date.now();
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${message}`);
      failed++;
    }
  }

  // 1. SETUP: REGISTER TEACHER A & TEACHER B
  console.log('--- 1. REGISTERING TEACHERS & VERIFYING ISOLATION ---');
  const t1Reg = await request('POST', '/api/auth/register', {
    displayName: 'Mr. Geoffrey Kariuki',
    username: `t_kariuki_${ts}`,
    email: `kariuki_${ts}@testmyro.com`,
    password: 'TeacherPassword2026!',
    role: 'teacher',
    plan: 'teacher_free',
    school: 'Alliance High School Nairobi',
    termsAccepted: true
  });
  assert(t1Reg.status === 201, 'Teacher 1 registered successfully');
  const t1Token = t1Reg.data.token;

  const t2Reg = await request('POST', '/api/auth/register', {
    displayName: 'Mrs. Halima Bakari',
    username: `t_bakari_${ts}`,
    email: `bakari_${ts}@testmyro.com`,
    password: 'TeacherPassword2026!',
    role: 'teacher',
    plan: 'teacher_free',
    school: 'Mombasa Coastal Academy',
    termsAccepted: true
  });
  assert(t2Reg.status === 201, 'Teacher 2 registered successfully');
  const t2Token = t2Reg.data.token;

  // 2. GRADE RESTRICTION ENFORCEMENT
  console.log('\n--- 2. GRADE RESTRICTION ENFORCEMENT (GRADES 7–10 ONLY) ---');
  const pp2Attempt = await request('POST', '/api/teacher/classes', {
    name: 'PP2 Infants',
    grade: 'PP2',
    subject: 'Language Activities'
  }, { 'Authorization': `Bearer ${t1Token}` });
  assert(pp2Attempt.status === 400, `PP2 class creation rejected with HTTP 400 (Got: ${pp2Attempt.status})`);
  assert(pp2Attempt.data.error.includes('Grades 7, 8, 9, and 10 only'), 'Helpful validation message on unsupported grade');

  const g11Attempt = await request('POST', '/api/teacher/classes', {
    name: 'Grade 11 Physics',
    grade: 'Grade 11',
    subject: 'Physics'
  }, { 'Authorization': `Bearer ${t1Token}` });
  assert(g11Attempt.status === 400, `Grade 11 class creation rejected with HTTP 400 (Got: ${g11Attempt.status})`);

  // Valid Grade 8 Class Creation
  const g8Class = await request('POST', '/api/teacher/classes', {
    name: 'Grade 8 — Alpha Stream',
    grade: 'Grade 8',
    stream: 'Alpha Stream',
    subject: 'Integrated Science & Mathematics'
  }, { 'Authorization': `Bearer ${t1Token}` });
  assert(g8Class.status === 201, 'Grade 8 class created successfully with HTTP 201');
  const g8ClassId = g8Class.data.class.id;

  // 3. JOINING CODE STABILITY
  console.log('\n--- 3. JOINING CODE STABILITY & CROSS-TEACHER PRIVACY ---');
  const code1Res = await request('GET', '/api/teacher/invitations', null, {
    'Authorization': `Bearer ${t1Token}`
  });
  const code1 = code1Res.data.invitations.find(i => i.classId === g8ClassId)?.code;
  assert(Boolean(code1), `Teacher 1 generated active code: ${code1}`);

  // Fetching codes again must return the exact same stable code (no duplicate churn)
  const code2Res = await request('GET', '/api/teacher/invitations', null, {
    'Authorization': `Bearer ${t1Token}`
  });
  const code2 = code2Res.data.invitations.find(i => i.classId === g8ClassId)?.code;
  assert(code1 === code2, `Joining code is stable across repeated requests (${code1} === ${code2})`);

  // Teacher 2 must NOT see Teacher 1's class or joining code
  const t2Classes = await request('GET', '/api/teacher/classes', null, {
    'Authorization': `Bearer ${t2Token}`
  });
  const leakedClass = (t2Classes.data.classes || []).find(c => c.id === g8ClassId);
  assert(leakedClass === undefined, 'Teacher 2 CANNOT see Teacher 1 classes (Strict Isolation)');

  const t2ClassDetail = await request('GET', `/api/teacher/classes/${g8ClassId}`, null, {
    'Authorization': `Bearer ${t2Token}`
  });
  assert(t2ClassDetail.status === 403, `Teacher 2 unauthorized access to Teacher 1 class returns HTTP 403 (Got: ${t2ClassDetail.status})`);

  // 4. STUDENT ENROLLMENT & ASSIGNMENT WORKFLOW
  console.log('\n--- 4. STUDENT ENROLLMENT & ASSIGNMENT CREATION ---');
  const studentReg = await request('POST', '/api/auth/register', {
    firstName: 'Mercy',
    lastName: 'Chebet',
    username: `s_chebet_${ts}`,
    email: `chebet_${ts}@testmyro.com`,
    password: 'StudentPassword2026!',
    grade: 'Grade 8',
    country: 'Kenya',
    learningOption: 'school',
    role: 'student',
    plan: 'school',
    invitationCode: code1,
    termsAccepted: true
  });
  assert(studentReg.status === 201, 'Student Mercy Chebet registered with code');
  const studentToken = studentReg.data.token;
  const studentId = studentReg.data.profile.id;

  // Teacher Creates Assignment with 3 diverse question types
  const newAssignment = await request('POST', '/api/teacher/assignments', {
    title: 'Grade 8 Linear Equations & Cell Biology Practice',
    subject: 'Integrated Science & Mathematics',
    grade: 'Grade 8',
    targetClasses: [g8ClassId],
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    status: 'published',
    questions: [
      {
        id: 'q1',
        type: 'multiple-choice',
        prompt: 'Solve for x: 3x - 5 = 16',
        options: ['x = 5', 'x = 7', 'x = 6', 'x = 8'],
        correctAnswer: 'x = 7',
        marks: 5
      },
      {
        id: 'q2',
        type: 'numeric',
        prompt: 'Calculate the potential difference (V) if Current = 3A and Resistance = 4 Ohms.',
        correctAnswer: '12',
        marks: 5
      },
      {
        id: 'q3',
        type: 'written',
        prompt: 'Explain the principle difference between Fanya Juu and Fanya Chini soil conservation techniques.',
        rubric: 'Fanya Juu throws soil uphill to trap runoff; Fanya Chini throws downhill to safely divert water.',
        marks: 10
      }
    ]
  }, { 'Authorization': `Bearer ${t1Token}` });

  assert(newAssignment.status === 201, `Teacher created assignment with HTTP 201 (Got: ${newAssignment.status})`);
  const asgId = newAssignment.data.assignment.id;
  assert(Boolean(asgId), `Assignment ID created: ${asgId}`);

  // 5. STUDENT VISIBILITY & HOMEWORK SUBMISSION
  console.log('\n--- 5. STUDENT HOMEWORK VISIBILITY & SUBMISSION ---');
  const studentAsgs = await request('GET', '/api/assignments', null, {
    'Authorization': `Bearer ${studentToken}`
  });
  assert(studentAsgs.status === 200, 'Student retrieves assignments (HTTP 200)');
  const foundAsg = (studentAsgs.data.assignments || []).find(a => a.id === asgId);
  assert(foundAsg !== undefined, `Enrolled student sees assigned homework: ${foundAsg?.title}`);

  // Student Submits Answers
  const submitRes = await request('POST', `/api/assignments/${asgId}/submit`, {
    answers: {
      q1: 'x = 7', // Correct multiple choice (+5)
      q2: '12',    // Correct numeric (+5)
      q3: 'In Fanya Juu terracing, soil is excavated and thrown uphill to form water-trapping ridges. In Fanya Chini, soil is thrown downhill to channel away excess runoff.'
    }
  }, { 'Authorization': `Bearer ${studentToken}` });

  assert(submitRes.status === 200, `Student submission returns HTTP 200 (Got: ${submitRes.status})`);
  assert(submitRes.data.submission.status === 'awaiting_marking', 'Submission status is awaiting_marking due to subjective written question');
  assert(submitRes.data.submission.autoScore === 10, `Objective questions auto-graded correctly to 10/10 marks (Got: ${submitRes.data.submission.autoScore})`);

  // 6. TEACHER GRADING & MARKS PERSISTENCE
  console.log('\n--- 6. TEACHER GRADING & MARKS PERSISTENCE ---');
  const reviewRes = await request('GET', `/api/teacher/assignments/${asgId}/submissions`, null, {
    'Authorization': `Bearer ${t1Token}`
  });
  assert(reviewRes.status === 200, 'Teacher retrieves assignment submissions (HTTP 200)');
  const submissions = reviewRes.data.submissions || [];
  assert(submissions.length === 1, `Teacher sees exactly 1 submission awaiting marking`);

  // Teacher grades subjective written answer with +9 marks and constructive feedback
  const targetStudentId = submissions[0].studentId || submissions[0].id || studentId;
  const gradeRes = await request('POST', `/api/teacher/assignments/${asgId}/grade`, {
    studentId: targetStudentId,
    submissionId: submissions[0].id,
    manualScore: 9,
    feedback: 'Excellent explanation of water retention in semi-arid CBC contexts. Well articulated!'
  }, { 'Authorization': `Bearer ${t1Token}` });

  assert(gradeRes.status === 200, `Teacher grading returns HTTP 200 (Got: ${gradeRes.status})`);
  assert(gradeRes.data.submission.status === 'marked', 'Submission status updated to marked');
  assert(gradeRes.data.submission.totalScore === 19, `Total combined score is 19/20 (Got: ${gradeRes.data.submission.totalScore})`);
  assert(gradeRes.data.submission.feedback.includes('Well articulated'), 'Teacher feedback successfully saved in record');

  // Student reviews marked assignment
  const studentReview = await request('GET', `/api/assignments/${asgId}`, null, {
    'Authorization': `Bearer ${studentToken}`
  });
  assert(studentReview.status === 200, 'Student reads assignment detail (HTTP 200)');
  assert(studentReview.data.submission.status === 'marked', 'Student confirms status is marked');
  assert(studentReview.data.submission.totalScore === 19, 'Student sees final score 19/20');
  const studentFeedbackText = studentReview.data.submission.feedback || studentReview.data.submission.teacherFeedback || '';
  assert(studentFeedbackText.includes('Well articulated'), `Student sees personalized teacher feedback: ${studentFeedbackText}`);

  // 7. REVISION ENGINE & QUESTION BANK VARIETY
  console.log('\n--- 7. REVISION ENGINE, FLASHCARDS & COMPETENCY PROGRESS ---');
  const areasRes = await request('GET', '/api/curriculum/learning-areas?grade=Grade+8', null, {
    'Authorization': `Bearer ${studentToken}`
  });
  assert(areasRes.status === 200, 'Learning areas for Grade 8 retrieved successfully (HTTP 200)');
  assert(areasRes.data.learningAreas.length >= 6, `Grade 8 has ${areasRes.data.learningAreas.length} KICD CBC learning areas`);

  // Flashcards for Grade 8
  const flashRes = await request('GET', '/api/flashcards?grade=Grade+8', null, {
    'Authorization': `Bearer ${studentToken}`
  });
  assert(flashRes.status === 200, 'Flashcard deck retrieved successfully (HTTP 200)');
  assert(flashRes.data.flashcards.length >= 5, `Grade 8 has ${flashRes.data.flashcards.length} curriculum-aligned flashcards`);

  // Record revision practice attempt
  const practiceRes = await request('POST', '/api/revision/attempt', {
    subject: 'mathematics',
    topicId: 'math-linear-eq',
    score: 85,
    xpEarned: 25,
    studyMinutes: 15
  }, { 'Authorization': `Bearer ${studentToken}` });
  assert(practiceRes.status === 200, 'Revision practice attempt recorded successfully (HTTP 200)');
  assert(practiceRes.data.totalXp >= 25, `Student XP updated after revision activity (Got: ${practiceRes.data.totalXp})`);

  console.log('\n================================================================');
  console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('================================================================');

  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error('Audit execution error:', err);
  process.exit(1);
});

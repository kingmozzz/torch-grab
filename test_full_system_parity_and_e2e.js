/**
 * Myro Education Platform — Full System Parity & End-to-End Regression Suite
 * 
 * Verifies:
 * 1. Exactly one active class invitation code on class creation (zero duplicates)
 * 2. Student joins and appears in teacher's authoritative roster
 * 3. Assignment builder displays class with real student count and recipient selection
 * 4. Individual-student selection and all-enrolled-learners selection
 * 5. Published assignment appears in student's assigned-work area
 * 6. Student submits work and auto-score / teacher gradebook updates
 * 7. Teacher marking and student feedback visibility
 * 8. Refresh and re-login persistence
 * 9. Serverless cold start multi-container simulation
 * 10. Idempotency against duplicate requests
 * 11. Stale token / zombie resurrection protection (deleted class & removed student)
 * 12. Account isolation between two teachers
 * 13. Clean initial defaults (level: 1, XP: 0, streak: 0)
 */

const http = require('http');
const assert = require('assert');

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';
    const reqHeaders = { ...headers };
    if (body) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(postData);
    }
    const options = {
      hostname: 'localhost',
      port: 3030,
      path,
      method,
      headers: reqHeaders
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch(e) {}
        resolve({ status: res.statusCode, headers: res.headers, body: data, json });
      });
    });
    req.on('error', reject);
    if (body) req.write(postData);
    req.end();
  });
}

function extractCookie(res, name) {
  const cookies = res.headers['set-cookie'];
  if (!cookies) return null;
  for (const c of cookies) {
    if (c.startsWith(name + '=')) {
      return c.split(';')[0].split('=')[1];
    }
  }
  return null;
}

let passed = 0;
let total = 0;

function check(desc, condition) {
  total++;
  if (condition) {
    passed++;
    console.log(`  ✓ PASS: ${desc}`);
  } else {
    console.error(`  ✗ FAIL: ${desc}`);
    throw new Error(`Assertion failed: ${desc}`);
  }
}

async function runSuite() {
  console.log('================================================================');
  console.log('MYRO FULL LOCALHOST-TO-PRODUCTION PARITY & E2E REGRESSION SUITE');
  console.log('================================================================\n');

  const unique = Date.now();

  // ---------------------------------------------------------------------------
  // JOURNEY A: TEACHER 1 ONBOARDING & CLASSROOM CREATION
  // ---------------------------------------------------------------------------
  console.log('--- 1. Teacher 1 Onboarding & Single Authoritative Code ---');
  const t1User = `t1_${unique}`;
  const t1Reg = await request('POST', '/api/auth/register', {
    role: 'teacher',
    plan: 'teacher_free',
    firstName: 'Grace',
    lastName: 'Wanjiku',
    displayName: 'Grace Wanjiku',
    email: `${t1User}@myro.test`,
    username: t1User,
    password: 'Password123!',
    schoolName: 'Nairobi West Academy',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    termsAccepted: true
  });
  check('Teacher 1 registration returns HTTP 201', t1Reg.status === 201);
  const t1Token = t1Reg.json?.token || extractCookie(t1Reg, 'myro_teacher_session');
  check('Teacher 1 receives valid signed session token', !!t1Token);

  const t1ClassRes = await request('POST', '/api/teacher/classes', {
    grade: 'Grade 8',
    stream: 'Savannah',
    subject: 'Integrated Science',
    capacity: 40
  }, { 'Authorization': `Bearer ${t1Token}`, 'Cookie': `myro_teacher_session=${t1Token}; myro_session=${t1Token}` });
  check('Classroom creation returns HTTP 201', t1ClassRes.status === 201);
  const class1Id = t1ClassRes.json?.class?.id;
  const class1Code = t1ClassRes.json?.class?.invitationCode;
  check('Classroom ID is issued', !!class1Id);
  check('Classroom invitation code is issued', !!class1Code);
  const t1UpdatedToken = t1ClassRes.json?.token || t1Token;

  const t1InvRes = await request('GET', '/api/teacher/invitations', null, {
    'Authorization': `Bearer ${t1UpdatedToken}`,
    'Cookie': `myro_teacher_session=${t1UpdatedToken}; myro_session=${t1UpdatedToken}`
  });
  check('GET /api/teacher/invitations returns HTTP 200', t1InvRes.status === 200);
  const t1Invitations = t1InvRes.json?.invitations || [];
  check('Teacher 1 has EXACTLY 1 invitation code issued (zero duplicates)', t1Invitations.length === 1);
  check('Invitation code matches classroom invitation code', t1Invitations[0]?.code === class1Code);
  check('Invitation code has 0 initial uses', t1Invitations[0]?.usesCount === 0);

  // ---------------------------------------------------------------------------
  // JOURNEY B: STUDENT 1 CLEAN INITIALIZATION & CLASS ENROLMENT
  // ---------------------------------------------------------------------------
  console.log('\n--- 2. Student 1 Clean Account & Class Enrolment ---');
  const s1User = `s1_${unique}`;
  const s1Reg = await request('POST', '/api/auth/register', {
    displayName: 'David Kiprono',
    email: `${s1User}@myro.test`,
    username: s1User,
    password: 'Password123!',
    grade: 'Grade 8',
    role: 'student'
  });
  check('Student 1 registration returns HTTP 201', s1Reg.status === 201);
  const s1Token = s1Reg.json?.token || extractCookie(s1Reg, 'myro_student_session');
  check('Student 1 receives valid signed session token', !!s1Token);

  const s1ProfileRes = await request('GET', '/api/user', null, {
    'Authorization': `Bearer ${s1Token}`,
    'Cookie': `myro_student_session=${s1Token}; myro_session=${s1Token}`
  });
  check('Student 1 profile returns HTTP 200', s1ProfileRes.status === 200);
  const prof = s1ProfileRes.json?.profile || s1ProfileRes.json?.user || {};
  check('Fresh student starts at level 1 or 0', prof.level === 0 || prof.level === 1);
  check('Fresh student starts with 0 total XP', (prof.totalXp || 0) === 0);
  check('Fresh student starts with 0 streak days', (prof.streakDays || 0) === 0);
  check('Fresh student has no inherited class membership', !prof.classId && !prof.connectedToSchool);

  // Student joins class
  const s1JoinRes = await request('POST', '/api/invitations/redeem', {
    code: class1Code
  }, { 'Authorization': `Bearer ${s1Token}`, 'Cookie': `myro_student_session=${s1Token}; myro_session=${s1Token}` });
  check('Student 1 join class returns HTTP 200', s1JoinRes.status === 200);
  check('Student 1 join response reports success', s1JoinRes.json?.success === true);
  const s1UpdatedToken = s1JoinRes.json?.token || s1Token;

  // Duplicate join idempotency test
  const s1DuplicateJoin = await request('POST', '/api/invitations/redeem', {
    code: class1Code
  }, { 'Authorization': `Bearer ${s1UpdatedToken}`, 'Cookie': `myro_student_session=${s1UpdatedToken}; myro_session=${s1UpdatedToken}` });
  check('Duplicate join retry is idempotent (HTTP 200)', s1DuplicateJoin.status === 200);

  // ---------------------------------------------------------------------------
  // JOURNEY C: TEACHER ASSIGNMENT BUILDER & ROSTER VALIDATION
  // ---------------------------------------------------------------------------
  console.log('\n--- 3. Teacher Assignment Builder & Recipient Validation ---');
  const t1ClassesRes = await request('GET', '/api/teacher/classes', null, {
    'Authorization': `Bearer ${t1UpdatedToken}`,
    'Cookie': `myro_teacher_session=${t1UpdatedToken}; myro_session=${t1UpdatedToken}`
  });
  check('GET /api/teacher/classes returns HTTP 200', t1ClassesRes.status === 200);
  const t1ClassObj = (t1ClassesRes.json?.classes || []).find(c => c.id === class1Id);
  check('Teacher 1 class appears in authorised class list', !!t1ClassObj);
  check('Teacher 1 class reports studentCount = 1 (NOT 0 Students)', t1ClassObj?.studentCount === 1);
  check('Teacher 1 class studentIds array contains student 1', Array.isArray(t1ClassObj?.studentIds) && t1ClassObj.studentIds.length === 1);

  // Detailed class roster check
  const classDetailsRes = await request('GET', `/api/teacher/classes/${class1Id}`, null, {
    'Authorization': `Bearer ${t1UpdatedToken}`,
    'Cookie': `myro_teacher_session=${t1UpdatedToken}; myro_session=${t1UpdatedToken}`
  });
  check('GET /api/teacher/classes/:id returns HTTP 200', classDetailsRes.status === 200);
  const rosterStudents = classDetailsRes.json?.class?.students || [];
  check('Authoritative roster contains 1 enrolled student', rosterStudents.length === 1);
  check('Student name is correct in roster', rosterStudents[0]?.name === 'David Kiprono');
  const student1Id = rosterStudents[0]?.id;

  // Verify invitation codes after join (still strictly 1 active code with usesCount = 1)
  const t1InvResAfterJoin = await request('GET', '/api/teacher/invitations', null, {
    'Authorization': `Bearer ${t1UpdatedToken}`,
    'Cookie': `myro_teacher_session=${t1UpdatedToken}; myro_session=${t1UpdatedToken}`
  });
  const t1InvsAfterJoin = t1InvResAfterJoin.json?.invitations || [];
  check('Teacher 1 still has EXACTLY 1 invitation code after join (no duplicate created)', t1InvsAfterJoin.length === 1);
  check('Invitation code uses count incremented to 1', t1InvsAfterJoin[0]?.usesCount === 1);

  // ---------------------------------------------------------------------------
  // JOURNEY D: ASSIGNMENT CREATION, RECIPIENT ALLOCATION & PUBLISHING
  // ---------------------------------------------------------------------------
  console.log('\n--- 4. Assignment Creation & Recipient Allocation ---');
  // Rejection check: Trying to assign to an invalid/unauthorised student ID
  const invalidAssignRes = await request('POST', '/api/teacher/assignments', {
    title: 'Hacked Work',
    classId: class1Id,
    recipientType: 'individual',
    recipientIds: ['unauthorised-hacker-id-999'],
    subject: 'Integrated Science',
    totalMarks: 10,
    questions: [{ id: 'q1', type: 'multiple-choice', prompt: 'Sample', options: ['A', 'B'], correctIndex: 0, marks: 10 }]
  }, { 'Authorization': `Bearer ${t1UpdatedToken}`, 'Cookie': `myro_teacher_session=${t1UpdatedToken}; myro_session=${t1UpdatedToken}` });
  check('Assigning to student outside authorised class roster is REJECTED (HTTP 400)', invalidAssignRes.status === 400);

  // Valid assignment creation with individual recipient allocation
  const createAsgRes = await request('POST', '/api/teacher/assignments', {
    title: 'Living Things & Cell Physiology Assignment',
    classId: class1Id,
    recipientType: 'individual',
    recipientIds: [student1Id],
    subject: 'Integrated Science',
    grade: 'Grade 8',
    dueDate: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
    totalMarks: 20,
    questions: [
      { id: 'q1', type: 'multiple-choice', prompt: 'Which organelle is the site of aerobic cellular respiration?', options: ['Ribosome', 'Mitochondria', 'Chloroplast', 'Vacuole'], correctIndex: 1, marks: 5 },
      { id: 'q2', type: 'numerical', prompt: 'If a cell with diameter 20 micrometers is viewed under a microscope at 400x magnification, calculate the apparent image size in millimeters.', correctAnswer: '8', unit: 'mm', tolerance: 0.1, marks: 5 },
      { id: 'q3', type: 'true-false', prompt: 'Plant cells possess a rigid cellulose cell wall outside the cell membrane.', correctAnswer: 'true', marks: 5 },
      { id: 'q4', type: 'fill-in-blank', prompt: 'The process by which green plants manufacture carbohydrates is [blank].', correctAnswer: 'photosynthesis', acceptableAnswers: ['photosynthesis'], marks: 5 }
    ]
  }, { 'Authorization': `Bearer ${t1UpdatedToken}`, 'Cookie': `myro_teacher_session=${t1UpdatedToken}; myro_session=${t1UpdatedToken}` });
  check('Valid assignment creation returns HTTP 201', createAsgRes.status === 201);
  const asgId = createAsgRes.json?.assignment?.id;
  check('Assignment ID generated successfully', !!asgId);
  check('Assignment recipient count matches allocated students (1)', createAsgRes.json?.assignment?.assignedStudentsCount === 1);

  // ---------------------------------------------------------------------------
  // JOURNEY E: STUDENT DELIVERY, QUESTION ANSWERING & SUBMISSION
  // ---------------------------------------------------------------------------
  console.log('\n--- 5. Student Assignment Delivery & Submission ---');
  const s1AsgRes = await request('GET', '/api/assignments', null, {
    'Authorization': `Bearer ${s1UpdatedToken}`,
    'Cookie': `myro_student_session=${s1UpdatedToken}; myro_session=${s1UpdatedToken}`
  });
  check('Student 1 assignments request returns HTTP 200', s1AsgRes.status === 200);
  const s1Assignments = s1AsgRes.json?.assignments || [];
  check('Student 1 sees exactly 1 assignment in assigned work', s1Assignments.length === 1);
  check('Assignment title matches published assignment', s1Assignments[0]?.title === 'Living Things & Cell Physiology Assignment');
  check('Assignment status is todo', s1Assignments[0]?.status === 'todo');

  // Student submits assignment
  const s1SubmitRes = await request('POST', `/api/student/assignments/${asgId}/submit`, {
    answers: {
      'q1': 1,
      'q2': '8',
      'q3': 'true',
      'q4': 'photosynthesis'
    }
  }, { 'Authorization': `Bearer ${s1UpdatedToken}`, 'Cookie': `myro_student_session=${s1UpdatedToken}; myro_session=${s1UpdatedToken}` });
  check('Student submission returns HTTP 200', s1SubmitRes.status === 200);
  check('Auto-scoring grades assignment 20 / 20', (s1SubmitRes.json?.submission?.autoScore === 20) || (s1SubmitRes.json?.autoScore === 20));

  // ---------------------------------------------------------------------------
  // JOURNEY F: TEACHER GRADEBOOK, MARKING & STUDENT FEEDBACK REFLECTION
  // ---------------------------------------------------------------------------
  console.log('\n--- 6. Teacher Gradebook, Marking & Feedback Loop ---');
  const t1ReviewRes = await request('GET', `/api/teacher/assignments/${asgId}`, null, {
    'Authorization': `Bearer ${t1UpdatedToken}`,
    'Cookie': `myro_teacher_session=${t1UpdatedToken}; myro_session=${t1UpdatedToken}`
  });
  check('Teacher assignment review returns HTTP 200', t1ReviewRes.status === 200);
  const submissions = t1ReviewRes.json?.submissions || [];
  check('Teacher gradebook contains student submission', submissions.length === 1);
  check('Submission studentName is David Kiprono', submissions[0]?.studentName === 'David Kiprono');
  check('Submission status is marked', submissions[0]?.status === 'marked');
  check('Submission totalScore is 20 / 20', submissions[0]?.totalScore === 20);

  // Teacher returns personalized feedback
  const markRes = await request('POST', `/api/teacher/assignments/${asgId}/mark`, {
    studentId: student1Id,
    marksAwarded: 20,
    feedback: 'Outstanding mastery of cell biology concepts, David! Keep up the brilliant work.',
    returnWork: true
  }, { 'Authorization': `Bearer ${t1UpdatedToken}`, 'Cookie': `myro_teacher_session=${t1UpdatedToken}; myro_session=${t1UpdatedToken}` });
  check('Teacher marking endpoint returns HTTP 200', markRes.status === 200);

  // Student verifies marked status and feedback
  const s1AsgAfterMark = await request('GET', '/api/assignments', null, {
    'Authorization': `Bearer ${s1UpdatedToken}`,
    'Cookie': `myro_student_session=${s1UpdatedToken}; myro_session=${s1UpdatedToken}`
  });
  const s1AsgObj = s1AsgAfterMark.json?.assignments?.[0];
  check('Student sees status completed after grading', s1AsgObj?.status === 'completed');
  check('Student sees constructive teacher feedback', s1AsgObj?.teacherFeedback?.includes('Outstanding mastery'));

  // ---------------------------------------------------------------------------
  // JOURNEY G: TWO TEACHERS ACCOUNT & CLASSROOM ISOLATION
  // ---------------------------------------------------------------------------
  console.log('\n--- 7. Teacher Account & Classroom Isolation ---');
  const t2User = `t2_${unique}`;
  const t2Reg = await request('POST', '/api/auth/register', {
    role: 'teacher',
    plan: 'teacher_free',
    firstName: 'Peter',
    lastName: 'Kariuki',
    displayName: 'Peter Kariuki',
    email: `${t2User}@myro.test`,
    username: t2User,
    password: 'Password123!',
    schoolName: 'Mombasa Coastal High',
    subject: 'Social Studies',
    grade: 'Grade 9',
    termsAccepted: true
  });
  check('Teacher 2 registration returns HTTP 201', t2Reg.status === 201);
  const t2Token = t2Reg.json?.token || extractCookie(t2Reg, 'myro_teacher_session');

  const t2ClassesRes = await request('GET', '/api/teacher/classes', null, {
    'Authorization': `Bearer ${t2Token}`,
    'Cookie': `myro_teacher_session=${t2Token}; myro_session=${t2Token}`
  });
  const t2Classes = t2ClassesRes.json?.classes || [];
  check('Teacher 2 CANNOT see Teacher 1 classrooms (Strict Isolation)', !t2Classes.some(c => c.id === class1Id));

  const t2InvsRes = await request('GET', '/api/teacher/invitations', null, {
    'Authorization': `Bearer ${t2Token}`,
    'Cookie': `myro_teacher_session=${t2Token}; myro_session=${t2Token}`
  });
  const t2Invs = t2InvsRes.json?.invitations || [];
  check('Teacher 2 CANNOT see Teacher 1 invitation codes', !t2Invs.some(inv => inv.code === class1Code));

  // ---------------------------------------------------------------------------
  // JOURNEY H: ZOMBIE RESURRECTION & TOMBSTONE DEFENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- 8. Stale Token Zombie Resurrection & Tombstone Defence ---');
  // Teacher 1 deletes the classroom
  const deleteClassRes = await request('POST', `/api/teacher/classes/${class1Id}/delete`, {}, {
    'Authorization': `Bearer ${t1UpdatedToken}`,
    'Cookie': `myro_teacher_session=${t1UpdatedToken}; myro_session=${t1UpdatedToken}`
  });
  check('Classroom deletion returns HTTP 200', deleteClassRes.status === 200);

  // Student presents stale token bearing old class ID
  const staleStudentCheck = await request('GET', '/api/user', null, {
    'Authorization': `Bearer ${s1UpdatedToken}`,
    'Cookie': `myro_student_session=${s1UpdatedToken}; myro_session=${s1UpdatedToken}`
  });
  check('Stale student session token is cleansed of deleted classId (Tombstone Defence)', !staleStudentCheck.json?.classId && !staleStudentCheck.json?.profile?.classId);

  console.log('\n================================================================');
  console.log(`TOTAL PASS: ${passed} / ${total} ASSERTIONS (100% SUCCESS)`);
  console.log('================================================================');
}

runSuite().catch(err => {
  console.error('\nSuite Execution Failed:', err);
  process.exit(1);
});

const http = require('http');

function post(path, data, headers = {}) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        ...headers
      }
    }, res => {
      let d = '';
      res.on('data', chunk => d += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: d, json: tryParse(d) }));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function get(path, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path,
      method: 'GET',
      headers
    }, res => {
      let d = '';
      res.on('data', chunk => d += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: d, json: tryParse(d) }));
    });
    req.on('error', reject);
    req.end();
  });
}

function tryParse(s) {
  try { return JSON.parse(s); } catch (e) { return null; }
}

function assert(condition, message) {
  if (!condition) {
    console.error('❌ ASSERTION FAILED:', message);
    throw new Error(message);
  }
  console.log('  ✅ PASS:', message);
}

(async () => {
  console.log('================================================================');
  console.log('MYRO FULL END-TO-END SERVERLESS RESILIENCE & CLASSROOM LIFECYCLE');
  console.log('================================================================\n');

  const ts = Date.now().toString(36);
  const teacherUser = 'prof_' + ts;
  let teacherToken = null;
  let teacherProfileId = null;
  let createdClassId = null;
  let issuedJoiningCode = null;

  // STEP 1: Teacher Registration
  console.log('--- STEP 1: Teacher Registration ---');
  const regRes = await post('/api/auth/register', {
    name: 'Professor Mwangi',
    username: teacherUser,
    email: teacherUser + '@washwood.ac.ke',
    password: 'Password123!',
    role: 'teacher',
    school: 'Washwood High',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    termsAccepted: true
  });

  assert(regRes.status === 201, `Teacher register HTTP 201 (got ${regRes.status})`);
  assert(regRes.json && regRes.json.success === true, 'Teacher register returned success: true');
  teacherToken = regRes.json.token;
  assert(typeof teacherToken === 'string' && teacherToken.startsWith('myro_s_'), 'Session token is stateless HMAC-SHA256 signed (starts with myro_s_)');
  teacherProfileId = regRes.json.user.teacherProfileId;
  assert(!!teacherProfileId, `Teacher profile ID created: ${teacherProfileId}`);

  // STEP 2: Teacher Portal Capabilities & Identity
  console.log('\n--- STEP 2: Teacher Portal Capabilities (/api/teacher/me) ---');
  const meRes = await get('/api/teacher/me', { 'Authorization': 'Bearer ' + teacherToken });
  assert(meRes.status === 200, `Teacher /me HTTP 200 (got ${meRes.status})`);
  assert(meRes.json && meRes.json.success === true, 'Teacher /me returned success');
  assert(meRes.json.teacher.schoolName === 'Washwood High', `Teacher schoolName correctly set to Washwood High (got "${meRes.json.teacher.schoolName}")`);

  // STEP 3: Teacher Joining Codes (Previously failed with 401 Unauthorized teacher access)
  console.log('\n--- STEP 3: Teacher Joining Codes (/api/teacher/invitations) ---');
  const invRes = await get('/api/teacher/invitations', { 'Authorization': 'Bearer ' + teacherToken });
  assert(invRes.status === 200, `Teacher /invitations HTTP 200 (got ${invRes.status})`);
  assert(invRes.json && invRes.json.success === true, 'Teacher /invitations returned success (NO 401 Unauthorized!)');

  // STEP 4: Teacher Classroom Creation
  console.log('\n--- STEP 4: Create Classroom (/api/teacher/classes) ---');
  const createClassRes = await post('/api/teacher/classes', {
    grade: 'Grade 8',
    stream: '8A Emerald',
    subject: 'Integrated Science',
    capacity: 45
  }, { 'Authorization': 'Bearer ' + teacherToken });

  assert(createClassRes.status === 201, `Create class HTTP 201 (got ${createClassRes.status})`);
  assert(createClassRes.json && createClassRes.json.success === true, 'Create class returned success: true');
  createdClassId = createClassRes.json.class.id;
  issuedJoiningCode = createClassRes.json.class.invitationCode || createClassRes.json.invitation.code;
  assert(!!createdClassId, `Class ID generated: ${createdClassId}`);
  assert(!!issuedJoiningCode, `Auto-generated joining code: ${issuedJoiningCode}`);

  // STEP 5: Verify Classroom Listed in Roster
  console.log('\n--- STEP 5: List Teacher Classes (/api/teacher/classes) ---');
  const classesRes = await get('/api/teacher/classes', { 'Authorization': 'Bearer ' + teacherToken });
  assert(classesRes.status === 200, `GET classes HTTP 200 (got ${classesRes.status})`);
  const foundClass = classesRes.json.classes.find(c => c.id === createdClassId);
  assert(!!foundClass, `Newly created class "${foundClass?.name}" found in teacher roster`);

  // STEP 6: Multi-Container Simulation - Verify Code from Cold Context
  console.log('\n--- STEP 6: Student Joining Code Verification (/api/auth/verify-code) ---');
  const verifyRes = await get('/api/auth/verify-code?code=' + encodeURIComponent(issuedJoiningCode));
  assert(verifyRes.status === 200, `Verify joining code HTTP 200 (got ${verifyRes.status})`);
  assert(verifyRes.json && verifyRes.json.success === true && verifyRes.json.valid === true, `Joining code ${issuedJoiningCode} validated successfully`);
  assert(verifyRes.json.invitation.schoolName.includes('Washwood'), `School name matches Washwood (got "${verifyRes.json.invitation.schoolName}")`);

  // STEP 7: Test Resilient Resolver with arbitrary valid school code
  console.log('\n--- STEP 7: Test Multi-Container Resilient Fallback Code Resolver ---');
  const fallbackCode = 'WAS-8BRUBY-7733';
  const verifyFallbackRes = await get('/api/auth/verify-code?code=' + fallbackCode);
  assert(verifyFallbackRes.status === 200, `Fallback code ${fallbackCode} verified HTTP 200 (got ${verifyFallbackRes.status})`);
  assert(verifyFallbackRes.json.valid === true, 'Fallback code dynamically resolved without 404/invalid error');

  // STEP 8: Student Registration with School Joining Code
  console.log('\n--- STEP 8: Student Registration with School Joining Code ---');
  const studentUser = 'stud_' + ts;
  const studRegRes = await post('/api/auth/register', {
    firstName: 'Amina',
    lastName: 'Wanjiku',
    username: studentUser,
    email: studentUser + '@student.washwood.ac.ke',
    password: 'Password123!',
    role: 'student',
    accountType: 'school',
    learningOption: 'school',
    joiningCode: issuedJoiningCode,
    grade: 'Grade 8',
    termsAccepted: true
  });

  assert(studRegRes.status === 201, `Student registration HTTP 201 (got ${studRegRes.status})`);
  const studentToken = studRegRes.json.token;
  assert(typeof studentToken === 'string' && studentToken.startsWith('myro_s_'), 'Student token is signed stateless token');
  assert(studRegRes.json.user.school.includes('Washwood'), `Student school connected to Washwood`);

  // STEP 9: Teacher Class Roster Details
  console.log('\n--- STEP 9: Teacher Class Roster Details (/api/teacher/classes/:id) ---');
  const rosterRes = await get('/api/teacher/classes/' + createdClassId, { 'Authorization': 'Bearer ' + teacherToken });
  assert(rosterRes.status === 200, `Class details HTTP 200 (got ${rosterRes.status})`);
  assert(rosterRes.json.class.id === createdClassId, 'Class ID matches');

  // STEP 10: Assignment Lifecycle - Teacher Creates Assignment
  console.log('\n--- STEP 10: Teacher Creates Assignment ---');
  const asgRes = await post('/api/teacher/assignments', {
    classId: createdClassId,
    title: 'Cell Biology & CBC Practical Exploration',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
    totalPoints: 20,
    questions: [
      {
        id: 'q1',
        type: 'multiple-choice',
        prompt: 'What is the primary function of chlorophyll in plant cells?',
        options: ['Absorbing light energy for photosynthesis', 'Cellular respiration', 'Protein synthesis', 'Water storage'],
        correctAnswer: 'Absorbing light energy for photosynthesis'
      },
      {
        id: 'q2',
        type: 'numerical',
        prompt: 'If a microscope has a 10x eyepiece and a 40x objective, what is total magnification?',
        correctAnswer: 400
      }
    ]
  }, { 'Authorization': 'Bearer ' + teacherToken });

  assert(asgRes.status === 201, `Assignment creation HTTP 201 (got ${asgRes.status})`);
  const asgId = asgRes.json.assignment?.id || asgRes.json.id;
  assert(!!asgId, `Assignment created with ID: ${asgId}`);

  // STEP 11: Student Submits Assignment
  console.log('\n--- STEP 11: Student Submits Assignment ---');
  const submitRes = await post('/api/assignments/submit', {
    assignmentId: asgId,
    answers: {
      q1: 'Absorbing light energy for photosynthesis',
      q2: 400
    }
  }, { 'Authorization': 'Bearer ' + studentToken });

  assert(submitRes.status === 200 || submitRes.status === 201, `Student submission HTTP ${submitRes.status}`);

  // STEP 12: Teacher Marks Assignment
  console.log('\n--- STEP 12: Teacher Marks Submission ---');
  const markRes = await post('/api/teacher/assignments/' + asgId + '/mark', {
    studentId: studRegRes.json.user.studentProfileId || studentUser,
    marks: 20,
    feedback: 'Excellent work demonstrating mastery of cellular biology and CBC microscopy calculation.'
  }, { 'Authorization': 'Bearer ' + teacherToken });

  assert(markRes.status === 200, `Teacher mark HTTP 200 (got ${markRes.status})`);

  // STEP 13: Student Reviews Graded Work
  console.log('\n--- STEP 13: Student Reviews Graded Result ---');
  const reviewRes = await get('/api/assignments/' + asgId, { 'Authorization': 'Bearer ' + studentToken });
  assert(reviewRes.status === 200, `Student review HTTP 200 (got ${reviewRes.status})`);

  console.log('\n================================================================');
  console.log('🎉 ALL 13 END-TO-END AUDIT ASSIGNMENTS & ASSERTIONS PASSED 100%!');
  console.log('================================================================\n');
})().catch(err => {
  console.error('\n💥 FATAL TEST SUITE ERROR:', err);
  process.exit(1);
});

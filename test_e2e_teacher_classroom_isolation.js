const http = require('http');

const BASE_URL = 'http://localhost:3030';

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqHeaders = { ...headers };
    let reqBody = null;

    if (body) {
      reqBody = typeof body === 'string' ? body : JSON.stringify(body);
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(reqBody);
    }

    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: reqHeaders
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (e) { json = data; }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: json
        });
      });
    });

    req.on('error', reject);
    if (reqBody) req.write(reqBody);
    req.end();
  });
}

let passedChecks = 0;
let totalChecks = 0;

function assert(condition, message) {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  ✓ PASS: ${message}`);
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runE2ETests() {
  console.log('===============================================================');
  console.log('🔬 STARTING MYRO FULL E2E CLASSROOM & ISOLATION TEST SUITE');
  console.log('===============================================================\n');

  const timestamp = Date.now();
  const teacher1Username = `t_alliance_${timestamp}`;
  const teacher1Email = `t_alliance_${timestamp}@alliancehigh.ac.ke`;
  const teacher2Username = `t_mombasa_${timestamp}`;
  const teacher2Email = `t_mombasa_${timestamp}@mombasa.ac.ke`;
  const student1Username = `s_kenya_${timestamp}`;
  const student1Email = `s_kenya_${timestamp}@gmail.com`;

  // -------------------------------------------------------------------------
  // 1. CURRICULUM VERIFICATION ACROSS ALL 14 KENYAN CBC GRADES
  // -------------------------------------------------------------------------
  console.log('--- 1. Testing KICD CBC Learning Areas Across All 14 Grades ---');
  const allGrades = [
    'PP1', 'PP2',
    'Grade 1', 'Grade 2', 'Grade 3',
    'Grade 4', 'Grade 5', 'Grade 6',
    'Grade 7', 'Grade 8', 'Grade 9',
    'Grade 10', 'Grade 11', 'Grade 12'
  ];

  for (const g of allGrades) {
    const isSenior = g.includes('10') || g.includes('11') || g.includes('12');
    const pathways = isSenior ? ['STEM', 'Social Sciences', 'Arts & Sports Science'] : [null];

    for (const p of pathways) {
      const q = `/api/curriculum/learning-areas?grade=${encodeURIComponent(g)}${p ? '&pathway=' + encodeURIComponent(p) : ''}`;
      const res = await request('GET', q);
      assert(res.status === 200, `Grade ${g}${p ? ' (' + p + ')' : ''} responds with 200`);
      assert(res.data.success === true, `Grade ${g} payload has success: true`);
      assert(Array.isArray(res.data.learningAreas) && res.data.learningAreas.length > 0, `Grade ${g} returns valid non-empty learning areas (Found: ${res.data.learningAreas?.length})`);
    }
  }

  // -------------------------------------------------------------------------
  // 2. TEACHER 1 REGISTRATION & CUSTOM SCHOOL STORAGE (Alliance High School)
  // -------------------------------------------------------------------------
  console.log('\n--- 2. Registering Teacher 1 with Custom School (Alliance High School) ---');
  const regT1 = await request('POST', '/api/auth/register', {
    username: teacher1Username,
    firstName: 'Kipchoge',
    lastName: 'Keino',
    email: teacher1Email,
    password: 'Password123!',
    role: 'teacher',
    schoolName: 'Alliance High School',
    department: 'Mathematics & STEM'
  });

  assert(regT1.status === 200 || regT1.status === 201, `Teacher 1 registered successfully (Status: ${regT1.status})`);
  assert(regT1.data.token, 'Teacher 1 received valid session token');
  const tokenT1 = regT1.data.token;

  // Verify /api/teacher/me for Teacher 1
  const meT1 = await request('GET', '/api/teacher/me', null, { 'Authorization': `Bearer ${tokenT1}` });
  assert(meT1.status === 200, 'Teacher 1 /api/teacher/me returned 200');
  assert(meT1.data.teacher.schoolName === 'Alliance High School', `Teacher 1 schoolName is Alliance High School (Got: ${meT1.data.teacher?.schoolName})`);
  assert(meT1.data.school.name === 'Alliance High School', `Teacher 1 school object has name 'Alliance High School' (Got: ${meT1.data.school?.name})`);
  assert(!meT1.data.teacher.schoolName.includes('Greenwood'), 'Teacher 1 is NOT contaminated with Greenwood Academy');

  // Verify /api/teacher/school/status for Teacher 1
  const statT1 = await request('GET', '/api/teacher/school/status', null, { 'Authorization': `Bearer ${tokenT1}` });
  assert(statT1.status === 200, 'Teacher 1 school status returned 200');
  assert(statT1.data.connected === true, 'Teacher 1 is connected to school');
  assert(statT1.data.school.name === 'Alliance High School', 'School status correctly reports Alliance High School');

  // -------------------------------------------------------------------------
  // 3. TEACHER 1 CREATING CLASSES & INVITATION CODES
  // -------------------------------------------------------------------------
  console.log('\n--- 3. Teacher 1 Creating CBC Classes and Permanent Codes ---');
  // Create Class 1: Grade 10 Senior School STEM
  const createClass1 = await request('POST', '/api/teacher/classes', {
    grade: 'Grade 10',
    stream: '10-STEM Alpha',
    subject: 'Advanced Mathematics',
    capacity: 35,
    pathway: 'STEM Pathway'
  }, { 'Authorization': `Bearer ${tokenT1}` });

  assert(createClass1.status === 200 || createClass1.status === 201, `Teacher 1 created Grade 10 STEM class (Status: ${createClass1.status})`);
  assert(createClass1.data.class && createClass1.data.class.id, 'Created class has unique ID');
  const class1Id = createClass1.data.class.id;

  // Issue Permanent Joining Code for Class 1
  const createCode1 = await request('POST', '/api/teacher/invitations', {
    classId: class1Id,
    targetCount: 35,
    expiresInDays: 365
  }, { 'Authorization': `Bearer ${tokenT1}` });

  assert(createCode1.status === 200 || createCode1.status === 201, `Teacher 1 created invitation code (Status: ${createCode1.status})`);
  assert(createCode1.data.invitation && createCode1.data.invitation.code, 'Invitation has valid code string');
  const joiningCode1 = createCode1.data.invitation.code;
  console.log(`    Generated Joining Code 1: ${joiningCode1}`);
  assert(createCode1.data.invitation.schoolName === 'Alliance High School', `Invitation code binds to Alliance High School (Got: ${createCode1.data.invitation?.schoolName})`);
  assert(joiningCode1.startsWith('ALL-') || joiningCode1.startsWith('AHS-'), `Joining code prefix derives dynamically from Alliance High School (Code: ${joiningCode1})`);

  // Verify code lookup
  const verifyCodeRes = await request('POST', '/api/invitations/verify', { code: joiningCode1 });
  assert(verifyCodeRes.status === 200, 'Code verification lookup returned 200');
  assert(verifyCodeRes.data.valid === true, 'Code is verified as valid');
  assert(verifyCodeRes.data.schoolName === 'Alliance High School', 'Lookup verified Alliance High School');
  assert(verifyCodeRes.data.grade === 'Grade 10', 'Lookup verified Grade 10');

  // -------------------------------------------------------------------------
  // 4. TEACHER 2 REGISTRATION & STRICT ACCOUNT ISOLATION (Mombasa Academy)
  // -------------------------------------------------------------------------
  console.log('\n--- 4. Registering Teacher 2 (Mombasa Academy) & Verifying Cross-Account Isolation ---');
  const regT2 = await request('POST', '/api/auth/register', {
    username: teacher2Username,
    firstName: 'Fatuma',
    lastName: 'Ahmed',
    email: teacher2Email,
    password: 'Password123!',
    role: 'teacher',
    schoolName: 'Mombasa Academy',
    department: 'Languages & Humanities'
  });

  assert(regT2.status === 200 || regT2.status === 201, 'Teacher 2 registered successfully');
  const tokenT2 = regT2.data.token;

  // Verify Teacher 2 school identity
  const meT2 = await request('GET', '/api/teacher/me', null, { 'Authorization': `Bearer ${tokenT2}` });
  assert(meT2.data.teacher.schoolName === 'Mombasa Academy', `Teacher 2 school is Mombasa Academy (Got: ${meT2.data.teacher?.schoolName})`);
  assert(!meT2.data.teacher.schoolName.includes('Alliance'), 'Teacher 2 has zero data from Teacher 1');

  // ISOLATION CHECK: Teacher 2 fetching classes
  const classesT2 = await request('GET', '/api/teacher/classes', null, { 'Authorization': `Bearer ${tokenT2}` });
  assert(classesT2.status === 200, 'Teacher 2 classes request returned 200');
  const t2ClassIds = (classesT2.data.classes || []).map(c => c.id);
  assert(!t2ClassIds.includes(class1Id), `Teacher 2 CANNOT see Teacher 1's class ${class1Id}`);

  // ISOLATION CHECK: Teacher 2 fetching invitations
  const invitesT2 = await request('GET', '/api/teacher/invitations', null, { 'Authorization': `Bearer ${tokenT2}` });
  assert(invitesT2.status === 200, 'Teacher 2 invitations request returned 200');
  const t2Codes = (invitesT2.data.invitations || []).map(i => i.code);
  assert(!t2Codes.includes(joiningCode1), `Teacher 2 CANNOT see Teacher 1's joining code ${joiningCode1}`);

  // ISOLATION CHECK: Teacher 2 trying to fetch Teacher 1's class roster
  const rosterT2Attempt = await request('GET', `/api/teacher/classes/${class1Id}/students`, null, { 'Authorization': `Bearer ${tokenT2}` });
  assert(rosterT2Attempt.status === 403 || rosterT2Attempt.status === 404 || rosterT2Attempt.status === 401, `Teacher 2 is blocked from Teacher 1's student roster (Status: ${rosterT2Attempt.status})`);

  // -------------------------------------------------------------------------
  // 5. STUDENT REGISTRATION WITH JOINING CODE & AUTO ENROLLMENT
  // -------------------------------------------------------------------------
  console.log('\n--- 5. Student Registering with Joining Code & Automatic Enrollment ---');
  const regStudent = await request('POST', '/api/auth/register', {
    username: student1Username,
    firstName: 'Baraka',
    lastName: 'Omondi',
    email: student1Email,
    password: 'Password123!',
    role: 'student',
    grade: 'Grade 10',
    learningOption: 'school',
    joiningCode: joiningCode1
  });

  assert(regStudent.status === 200 || regStudent.status === 201, `Student registered with joining code (Status: ${regStudent.status})`);
  assert(regStudent.data.token, 'Student received session token');
  const studentToken = regStudent.data.token;

  // Verify Student session user & profile
  const studentMe = await request('GET', '/api/auth/me', null, { 'Authorization': `Bearer ${studentToken}` });
  assert(studentMe.status === 200, 'Student /api/auth/me returned 200');
  assert(studentMe.data.profile.school === 'Alliance High School', `Student profile bound to 'Alliance High School' (Got: ${studentMe.data.profile.school})`);
  assert(studentMe.data.profile.classId === class1Id, `Student profile automatically enrolled in class ${class1Id}`);
  assert(studentMe.data.profile.totalXp === 0, `Fresh student has exactly 0 XP (Got: ${studentMe.data.profile.totalXp})`);
  assert(studentMe.data.profile.studyTimeMinutes === 0, `Fresh student has exactly 0 study minutes (Got: ${studentMe.data.profile.studyTimeMinutes})`);

  // Verify Teacher 1's class roster now includes Student 1
  const rosterT1 = await request('GET', `/api/teacher/classes/${class1Id}/students`, null, { 'Authorization': `Bearer ${tokenT1}` });
  assert(rosterT1.status === 200, 'Teacher 1 roster returned 200');
  const enrolledStudents = rosterT1.data.students || rosterT1.data.class?.students || [];
  const foundStudent = enrolledStudents.find(s => (s.username === student1Username) || (s.displayName && s.displayName.includes('Baraka')) || (s.name && s.name.includes('Baraka')) || (s.firstName && s.firstName.includes('Baraka')));
  assert(Boolean(foundStudent), `Student Baraka Omondi is officially on Teacher 1's roster (Total: ${enrolledStudents.length})`);

  // Verify duplicate join attempt is rejected
  const dupJoin = await request('POST', '/api/student/classes/join', { code: joiningCode1 }, { 'Authorization': `Bearer ${studentToken}` });
  assert(dupJoin.status === 400 || dupJoin.data.success === false, `Duplicate joining code attempt handled gracefully (Status: ${dupJoin.status})`);

  // -------------------------------------------------------------------------
  // 6. HOMEWORK CREATION, SUBMISSION & TEACHER MARKING WORKFLOW
  // -------------------------------------------------------------------------
  console.log('\n--- 6. Homework Creation, Student Submission & Teacher Marking Lifecycle ---');
  // Teacher 1 creates homework
  const createAsg = await request('POST', '/api/teacher/assignments', {
    classId: class1Id,
    title: 'Senior School Mathematics: Quadratic Form Analysis',
    subject: 'Advanced Mathematics',
    grade: 'Grade 10',
    curriculumStrand: 'Algebra & Functions',
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    totalMarks: 20,
    questions: [
      { id: 'q1', text: 'Solve for x: 2x^2 + 5x - 3 = 0', marks: 10, type: 'extended' },
      { id: 'q2', text: 'Determine the vertex coordinates of y = -(x-3)^2 + 4', marks: 10, type: 'extended' }
    ]
  }, { 'Authorization': `Bearer ${tokenT1}` });

  assert(createAsg.status === 200 || createAsg.status === 201, `Teacher 1 created assignment (Status: ${createAsg.status})`);
  const asgId = createAsg.data.assignment?.id;
  assert(Boolean(asgId), `Assignment ID created: ${asgId}`);

  // Student 1 submits coursework
  const submitRes = await request('POST', '/api/assignments/submit', {
    assignmentId: asgId,
    answers: {
      q1: 'x = 0.5 or x = -3',
      q2: 'Vertex is (3, 4)'
    }
  }, { 'Authorization': `Bearer ${studentToken}` });

  assert(submitRes.status === 200 || submitRes.status === 201, `Student submitted assignment (Status: ${submitRes.status})`);

  // Teacher 1 grades submission
  const markRes = await request('POST', `/api/teacher/assignments/${asgId}/mark`, {
    assignmentId: asgId,
    studentId: studentMe.data.profile.id,
    marks: 19,
    feedback: 'Superb algebraic formulation and clear vertex identification.'
  }, { 'Authorization': `Bearer ${tokenT1}` });

  assert(markRes.status === 200 || markRes.status === 201, `Teacher marked submission successfully (Status: ${markRes.status})`);

  // Verify Student sees graded assignment and XP updated
  const studentProg = await request('GET', '/api/auth/me', null, { 'Authorization': `Bearer ${studentToken}` });
  assert(studentProg.data.profile.totalXp > 0, `Student totalXp updated after marking (Got: ${studentProg.data.profile.totalXp} XP)`);

  // -------------------------------------------------------------------------
  // 7. ROLE ISOLATION & UNAUTHORIZED ACCESS PROTECTION
  // -------------------------------------------------------------------------
  console.log('\n--- 7. Verifying Protected Route Authorization & Role Isolation ---');
  // Student trying to access teacher class creation
  const studentCreateClass = await request('POST', '/api/teacher/classes', {
    grade: 'Grade 8', stream: 'Hacked', subject: 'Math'
  }, { 'Authorization': `Bearer ${studentToken}` });
  assert(studentCreateClass.status === 401 || studentCreateClass.status === 403, `Student blocked from creating classes (Status: ${studentCreateClass.status})`);

  // Student trying to issue teacher joining codes
  const studentIssueCode = await request('POST', '/api/teacher/invitations', {
    classId: class1Id
  }, { 'Authorization': `Bearer ${studentToken}` });
  assert(studentIssueCode.status === 401 || studentIssueCode.status === 403, `Student blocked from issuing codes (Status: ${studentIssueCode.status})`);

  // Unauthenticated request to teacher overview
  const unauthMe = await request('GET', '/api/teacher/me');
  assert(unauthMe.status === 401, `Unauthenticated request blocked from /api/teacher/me (Status: ${unauthMe.status})`);

  // Unauthenticated request to auth/me returns authenticated: false
  const unauthMeCheck = await request('GET', '/api/auth/me');
  assert(unauthMeCheck.data.authenticated === false, 'Unauthenticated /api/auth/me returns authenticated: false');

  // Unauthenticated request to protected student dashboard returns 401
  const unauthStudent = await request('GET', '/api/student/dashboard');
  assert(unauthStudent.status === 401, `Unauthenticated request blocked from /api/student/dashboard (Status: ${unauthStudent.status})`);

  console.log('\n===============================================================');
  console.log(`🏆 ALL ${passedChecks}/${totalChecks} E2E CHECKS PASSED WITH 100% SUCCESS!`);
  console.log('===============================================================');
}

runE2ETests().catch(err => {
  console.error('\n❌ E2E TEST SUITE TERMINATED WITH ERROR:', err);
  process.exit(1);
});

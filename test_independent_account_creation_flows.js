// test_independent_account_creation_flows.js
// Independent Verification of All 6 Account Creation Flows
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

async function runAudit() {
  console.log('================================================================');
  console.log('🧪 INDEPENDENT AUDIT: ALL ACCOUNT CREATION & CLASSROOM FLOWS');
  console.log('================================================================\n');

  const timestamp = Date.now();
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

  // ---------------------------------------------------------------------------
  // FLOW A: TEACHER REGISTRATION, CLASSROOM & JOINING CODE GENERATION
  // ---------------------------------------------------------------------------
  console.log('--- FLOW A: TEACHER REGISTRATION, CLASSROOM & CODE CREATION ---');
  const teacherUsername = `teach_aud_${timestamp}`;
  const teacherEmail = `teach_aud_${timestamp}@testmyro.com`;
  const teacherSchool = 'Washwood Academy Nairobi';

  const teacherReg = await request('POST', '/api/auth/register', {
    displayName: 'Wanjiku Mwangi',
    username: teacherUsername,
    email: teacherEmail,
    password: 'TeacherPassword2026!',
    role: 'teacher',
    plan: 'teacher_free',
    school: teacherSchool,
    country: 'Kenya',
    termsAccepted: true
  });

  assert(teacherReg.status === 201, `Teacher registration returns HTTP 201 (Got: ${teacherReg.status})`);
  assert(teacherReg.data.success === true, 'Teacher registration payload success is true');
  assert(teacherReg.data.user.role === 'teacher', `Teacher role is teacher (Got: ${teacherReg.data.user.role})`);
  assert(teacherReg.data.user.plan === 'teacher_free', `Teacher plan is teacher_free (Got: ${teacherReg.data.user.plan})`);
  assert(teacherReg.data.redirect === '/teacher', `Teacher redirect is /teacher (Got: ${teacherReg.data.redirect})`);
  const teacherToken = teacherReg.data.token;
  assert(teacherToken && teacherToken.startsWith('myro_'), 'Teacher received valid session token');

  // Verify Teacher Session via /api/teacher/me
  const teacherMe = await request('GET', '/api/teacher/me', null, {
    'Authorization': `Bearer ${teacherToken}`
  });
  assert(teacherMe.status === 200, `GET /api/teacher/me returns HTTP 200 (Got: ${teacherMe.status})`);
  assert(teacherMe.data.teacher.schoolName === teacherSchool, `Teacher school matches input: ${teacherSchool}`);

  // Teacher Creates Class: Grade 8
  const createClassRes = await request('POST', '/api/teacher/classes', {
    name: 'Grade 8 — North Stream',
    grade: 'Grade 8',
    subject: 'Integrated Science & Mathematics',
    academicYear: '2026',
    stream: 'North Stream',
    maxCapacity: 45
  }, {
    'Authorization': `Bearer ${teacherToken}`
  });
  assert(createClassRes.status === 201, `Create Grade 8 class returns HTTP 201 (Got: ${createClassRes.status})`);
  const createdClassId = createClassRes.data.class.id;
  assert(createdClassId && createdClassId.startsWith('class-'), `Class created with ID: ${createdClassId}`);

  // Teacher Generates / Fetches Joining Code
  const getCodesRes = await request('GET', '/api/teacher/invitations', null, {
    'Authorization': `Bearer ${teacherToken}`
  });
  assert(getCodesRes.status === 200, `GET /api/teacher/invitations returns HTTP 200`);
  const invitations = getCodesRes.data.invitations || [];
  const targetInvite = invitations.find(i => i.classId === createdClassId);
  assert(targetInvite && targetInvite.code, `Active joining code generated: ${targetInvite ? targetInvite.code : 'NONE'}`);
  const activeJoiningCode = targetInvite ? targetInvite.code : null;

  // Verify Joining Code lookup on public endpoint
  const verifyCodeRes = await request('POST', '/api/invitations/verify', {
    code: activeJoiningCode
  });
  assert(verifyCodeRes.status === 200, `POST /api/invitations/verify returns HTTP 200`);
  assert(verifyCodeRes.data.valid === true, `Active joining code ${activeJoiningCode} validates as true`);
  assert(verifyCodeRes.data.invitation.schoolName === teacherSchool, `Code lookup returns correct school: ${teacherSchool}`);
  assert(verifyCodeRes.data.invitation.className.includes('Grade 8 — North Stream'), `Code lookup returns correct class: ${verifyCodeRes.data.invitation.className}`);

  // ---------------------------------------------------------------------------
  // FLOW B: STUDENT REGISTRATION WITH TEACHER'S GENERATED JOINING CODE
  // ---------------------------------------------------------------------------
  console.log('\n--- FLOW B: STUDENT REGISTRATION WITH JOINING CODE ---');
  const studentUsername = `stud_code_${timestamp}`;
  const studentEmail = `stud_code_${timestamp}@testmyro.com`;

  const studentReg = await request('POST', '/api/auth/register', {
    firstName: 'Brian',
    lastName: 'Ochieng',
    username: studentUsername,
    email: studentEmail,
    password: 'StudentPassword2026!',
    grade: 'Grade 8',
    country: 'Kenya',
    learningOption: 'school',
    role: 'student',
    plan: 'school',
    invitationCode: activeJoiningCode,
    termsAccepted: true
  });

  assert(studentReg.status === 201, `Student with code returns HTTP 201 (Got: ${studentReg.status})`);
  assert(studentReg.data.success === true, 'Student registration succeeded');
  assert(studentReg.data.user.role === 'student', 'User role is student');
  assert(studentReg.data.user.school === teacherSchool, `Student auto-bound to teacher school: ${studentReg.data.user.school}`);
  assert(studentReg.data.user.classId === createdClassId, `Student auto-bound to class ID: ${studentReg.data.user.classId}`);
  assert(studentReg.data.user.trial.isTrialActive === true, 'Student receives active 14-day free trial');
  assert(studentReg.data.profile.connectedToSchool === true, 'Student profile marks connectedToSchool: true');
  const studentToken = studentReg.data.token;

  // Verify Student is now in Teacher's Class Roster
  const rosterRes = await request('GET', `/api/teacher/classes/${createdClassId}`, null, {
    'Authorization': `Bearer ${teacherToken}`
  });
  assert(rosterRes.status === 200, `Teacher retrieves class details (HTTP 200)`);
  const enrolledStudents = rosterRes.data.class.students || [];
  const foundStudent = enrolledStudents.find(s => s.username === studentUsername);
  assert(foundStudent !== undefined, `Student ${studentUsername} is officially enrolled in teacher class roster`);
  assert(enrolledStudents.length >= 1, `Class roster total student count: ${enrolledStudents.length}`);

  // Test Student Session Persistence: Student Logout & Re-login
  const studentLoginRes = await request('POST', '/api/auth/login', {
    username: studentUsername,
    password: 'StudentPassword2026!'
  });
  assert(studentLoginRes.status === 200, `Student login returns HTTP 200`);
  assert(studentLoginRes.data.user.school === teacherSchool, `Student school retained after login: ${studentLoginRes.data.user.school}`);
  assert(studentLoginRes.data.user.classId === createdClassId, `Student classId retained after login: ${studentLoginRes.data.user.classId}`);

  // ---------------------------------------------------------------------------
  // FLOW C: STUDENT REGISTRATION WITHOUT JOINING CODE (SCHOOL PENDING)
  // ---------------------------------------------------------------------------
  console.log('\n--- FLOW C: STUDENT REGISTRATION WITHOUT CODE ---');
  const nocodeUsername = `stud_nocode_${timestamp}`;
  const nocodeEmail = `stud_nocode_${timestamp}@testmyro.com`;

  const nocodeReg = await request('POST', '/api/auth/register', {
    firstName: 'Faith',
    lastName: 'Wambui',
    username: nocodeUsername,
    email: nocodeEmail,
    password: 'StudentPassword2026!',
    grade: 'Grade 8',
    country: 'Kenya',
    learningOption: 'school',
    role: 'student',
    plan: 'student',
    termsAccepted: true
  });

  assert(nocodeReg.status === 201, `Student without code returns HTTP 201 (Got: ${nocodeReg.status})`);
  assert(nocodeReg.data.user.role === 'student', 'Role is student');
  assert(nocodeReg.data.user.school === 'Pending School Connection', `School marked as Pending School Connection`);
  assert(nocodeReg.data.user.trial.priceMonthlyUSD === '$7.50 / month', `Plan price is $7.50 / month`);

  // ---------------------------------------------------------------------------
  // FLOW D: INDEPENDENT LEARNER PLAN B ($12.50) & LINKED PARENT
  // ---------------------------------------------------------------------------
  console.log('\n--- FLOW D: INDEPENDENT LEARNER (PLAN B $12.50) & PARENT ---');
  const indepUsername = `indep_${timestamp}`;
  const indepEmail = `indep_${timestamp}@testmyro.com`;
  const parentEmail = `parent_${timestamp}@testmyro.com`;

  const indepReg = await request('POST', '/api/auth/register', {
    firstName: 'Jabari',
    lastName: 'Kamau',
    username: indepUsername,
    email: indepEmail,
    password: 'StudentPassword2026!',
    grade: 'Grade 9',
    country: 'Kenya',
    learningOption: 'independent',
    role: 'independent',
    plan: 'independent_learning',
    parentName: 'Mary Kamau',
    parentEmail: parentEmail,
    parentPassword: 'ParentPassword2026!',
    termsAccepted: true
  });

  assert(indepReg.status === 201, `Plan B registration returns HTTP 201 (Got: ${indepReg.status})`);
  assert(indepReg.data.user.role === 'independent', 'User role is independent');
  assert(indepReg.data.user.plan === 'independent_learning', 'User plan is independent_learning');
  assert(indepReg.data.redirect === '/independent', 'User redirect is /independent');
  assert(indepReg.data.user.trial.priceMonthlyUSD === '$12.50 / month', 'Plan B monthly rate is $12.50 / month');
  assert(indepReg.data.linkedParent !== null, 'Linked parent object returned in registration');
  assert(indepReg.data.linkedParent.email === parentEmail, 'Linked parent email matches input');
  const parentUsername = indepReg.data.linkedParent.username;

  // Verify Linked Parent Login
  const parentLogin = await request('POST', '/api/auth/login', {
    username: parentUsername,
    password: 'ParentPassword2026!'
  });
  assert(parentLogin.status === 200, `Parent login returns HTTP 200 (Got: ${parentLogin.status})`);
  assert(parentLogin.data.user.role === 'parent', 'Parent role is parent');
  assert(parentLogin.data.user.linkedStudentUsername === indepUsername, `Parent links to learner: ${indepUsername}`);

  // ---------------------------------------------------------------------------
  // FLOW E: HEADTEACHER INSTITUTIONAL REGISTRATION & ACCESS
  // ---------------------------------------------------------------------------
  console.log('\n--- FLOW E: HEADTEACHER / INSTITUTIONAL REGISTRATION ---');
  const headUsername = `head_${timestamp}`;
  const headEmail = `head_${timestamp}@testmyro.com`;
  const headSchool = 'Moi Forces Academy Nairobi';

  const headReg = await request('POST', '/api/auth/register', {
    displayName: 'Principal Peter Odhiambo',
    firstName: 'Peter',
    lastName: 'Odhiambo',
    username: headUsername,
    email: headEmail,
    password: 'HeadPassword2026!',
    role: 'headteacher',
    plan: 'headteacher_free',
    school: headSchool,
    category: 'Public Junior & Senior Secondary',
    knecCode: 'KNEC-041029',
    enrolment: '800-1200',
    termsAccepted: true
  });

  assert(headReg.status === 201, `Headteacher registration returns HTTP 201 (Got: ${headReg.status})`);
  assert(headReg.data.user.role === 'school_admin', `Headteacher role is school_admin (Got: ${headReg.data.user.role})`);
  assert(headReg.data.user.plan === 'headteacher_free', 'Plan is headteacher_free');
  assert(headReg.data.redirect === '/admin', `Redirect target is /admin (Got: ${headReg.data.redirect})`);
  assert(headReg.data.user.trial.isFreeTier === true, 'Headteacher assigned permanent free tier');

  // ---------------------------------------------------------------------------
  // FLOW F: INPUT VALIDATION & SECURITY INTEGRITY
  // ---------------------------------------------------------------------------
  console.log('\n--- FLOW F: INPUT VALIDATION & SECURITY POLICIES ---');

  // Duplicate Username Rejection
  const dupUserRes = await request('POST', '/api/auth/register', {
    displayName: 'Duplicate User',
    username: teacherUsername,
    email: `unique_${timestamp}@testmyro.com`,
    password: 'ValidPassword2026!',
    role: 'teacher',
    termsAccepted: true
  });
  assert(dupUserRes.status === 400, `Duplicate username rejected with HTTP 400 (Got: ${dupUserRes.status})`);
  assert(dupUserRes.data.error.includes('already taken'), `Friendly error on duplicate username`);

  // Duplicate Email Rejection
  const dupEmailRes = await request('POST', '/api/auth/register', {
    displayName: 'Duplicate Email',
    username: `unique_user_${timestamp}`,
    email: teacherEmail,
    password: 'ValidPassword2026!',
    role: 'teacher',
    termsAccepted: true
  });
  assert(dupEmailRes.status === 400, `Duplicate email rejected with HTTP 400 (Got: ${dupEmailRes.status})`);
  assert(dupEmailRes.data.error.includes('already exists'), `Friendly error on duplicate email`);

  // Invalid Joining Code Rejection
  const invalidCodeRes = await request('POST', '/api/invitations/verify', {
    code: 'BOGUS-SCHOOL-9999'
  });
  assert(invalidCodeRes.status === 200, `Invalid code returns HTTP 200 (Got: ${invalidCodeRes.status})`);
  assert(invalidCodeRes.data.valid === false, `Invalid code returns valid: false`);
  assert(invalidCodeRes.data.error.includes('Invalid invitation code'), `Friendly message returned for invalid code`);

  // Reserved Username "kingmo" Protection
  const reservedRes = await request('POST', '/api/auth/register', {
    displayName: 'Fake Admin',
    username: 'kingmo',
    email: `fake_kingmo_${timestamp}@testmyro.com`,
    password: 'ValidPassword2026!',
    role: 'teacher',
    termsAccepted: true
  });
  assert(reservedRes.status === 400, `Reserved handle "kingmo" registration rejected with HTTP 400`);

  // Non-Owner Escalation Block
  const escalateRes = await request('POST', '/api/auth/register', {
    displayName: 'Hacker User',
    username: `hacker_${timestamp}`,
    email: `hacker_${timestamp}@testmyro.com`,
    password: 'ValidPassword2026!',
    role: 'platform_owner',
    termsAccepted: true
  });
  assert(escalateRes.status === 403, `Unauthorized platform_owner role escalation rejected with HTTP 403`);

  console.log('\n================================================================');
  console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('================================================================');

  if (failed > 0) process.exit(1);
}

runAudit().catch(err => {
  console.error('Audit execution error:', err);
  process.exit(1);
});

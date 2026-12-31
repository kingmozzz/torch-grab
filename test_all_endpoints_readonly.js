process.env.MYRO_DATA_DIR = 'Z:\\fake_ro_drive\\data';

const assert = require('assert');
const { handler } = require('./netlify/functions/api.js');

async function testAll() {
  console.log('Testing all endpoints in simulated read-only serverless environment...');

  // 1. Health
  const rHealth = await handler({ httpMethod: 'GET', path: '/api/health' }, {});
  console.log('1. GET /api/health:', rHealth.statusCode);
  assert.strictEqual(rHealth.statusCode, 200);

  // 2. Session
  const rSession = await handler({ httpMethod: 'GET', path: '/api/auth/session' }, {});
  console.log('2. GET /api/auth/session:', rSession.statusCode);
  assert.strictEqual(rSession.statusCode, 200);

  // 3. Curriculum
  const rCurric = await handler({ httpMethod: 'GET', path: '/api/curriculum/learning-areas', queryStringParameters: { grade: 'Grade 8' } }, {});
  console.log('3. GET /api/curriculum/learning-areas:', rCurric.statusCode);
  assert.strictEqual(rCurric.statusCode, 200);

  // 4. Verify code WINR-DJF29
  const rVerify = await handler({ httpMethod: 'POST', path: '/api/invitations/verify', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 'WINR-DJF29' }) }, {});
  console.log('4. POST /api/invitations/verify:', rVerify.statusCode);
  assert.strictEqual(rVerify.statusCode, 200);
  const vData = JSON.parse(rVerify.body);
  assert.strictEqual(vData.valid, true);

  // 5. Teacher Registration (Modal payload)
  const ts = Date.now();
  const rTeacher = await handler({
    httpMethod: 'POST',
    path: '/api/auth/register',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      displayName: 'Teacher Testing',
      username: 'teach_ro_' + ts,
      email: `teach_ro_${ts}@school.ke`,
      password: 'password123',
      role: 'teacher',
      plan: 'teacher_free',
      school: 'Washwood School',
      termsAccepted: true
    })
  }, {});
  console.log('5. Teacher Registration:', rTeacher.statusCode);
  assert.strictEqual(rTeacher.statusCode, 201);
  const tData = JSON.parse(rTeacher.body);
  assert.strictEqual(tData.success, true);
  assert.ok(tData.token);

  // 6. Headteacher Registration
  const rHead = await handler({
    httpMethod: 'POST',
    path: '/api/auth/register',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      displayName: 'Headteacher Testing',
      username: 'head_ro_' + ts,
      email: `head_ro_${ts}@school.ke`,
      password: 'password123',
      role: 'school_admin',
      plan: 'headteacher_free',
      school: 'Washwood School',
      termsAccepted: true
    })
  }, {});
  console.log('6. Headteacher Registration:', rHead.statusCode);
  assert.strictEqual(rHead.statusCode, 201);

  // 7. Student Registration with WINR-DJF29
  const rStudent = await handler({
    httpMethod: 'POST',
    path: '/api/auth/register',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      displayName: 'Student Testing',
      username: 'stu_ro_' + ts,
      email: `stu_ro_${ts}@school.ke`,
      password: 'password123',
      role: 'student',
      grade: 'Grade 8',
      learningOption: 'school',
      joiningCode: 'WINR-DJF29',
      termsAccepted: true
    })
  }, {});
  console.log('7. Student Registration with WINR-DJF29:', rStudent.statusCode);
  assert.strictEqual(rStudent.statusCode, 201);
  const sData = JSON.parse(rStudent.body);
  assert.strictEqual(sData.success, true);
  assert.strictEqual(sData.user.school, 'Winners Academy Nairobi');

  // 8. Independent Learner (Plan B $12.50) with Parent
  const rIndep = await handler({
    httpMethod: 'POST',
    path: '/api/auth/register',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      displayName: 'Indep Testing',
      username: 'indep_ro_' + ts,
      email: `indep_ro_${ts}@family.ke`,
      password: 'password123',
      role: 'independent',
      plan: 'independent_learning',
      grade: 'Grade 8',
      parentName: 'Parent Guardian',
      parentEmail: `parent_ro_${ts}@family.ke`,
      parentPassword: 'Password123!',
      termsAccepted: true
    })
  }, {});
  console.log('8. Independent Learner Plan B Registration:', rIndep.statusCode);
  assert.strictEqual(rIndep.statusCode, 201);
  const iData = JSON.parse(rIndep.body);
  assert.strictEqual(iData.success, true);
  assert.ok(iData.linkedParent);

  console.log('\n🎉 ALL READ-ONLY SERVERLESS ENDPOINTS VERIFIED WITH 100% SUCCESS!');
}

testAll().catch(e => {
  console.error('FAILED:', e);
  process.exit(1);
});

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Let's test what happens when a separate process runs with an isolated /tmp or without shared memory
const code = `
const api = require('./netlify/functions/api.js');
async function test() {
  const teacherToken = process.argv[2];
  const classId = process.argv[3];
  const res = await api.handler({
    httpMethod: 'GET',
    path: '/api/teacher/classes',
    headers: {
      'authorization': 'Bearer ' + teacherToken,
      'cookie': 'myro_teacher_session=' + teacherToken
    }
  }, {});
  const body = JSON.parse(res.body);
  const cls = (body.classes || []).find(c => c.id === classId);
  console.log(JSON.stringify(cls || null));
}
test();
`;
fs.writeFileSync('scratch_child.js', code);

async function run() {
  const api = require('./netlify/functions/api.js');
  const unique = Date.now();
  const teacherEmail = `net_t_${unique}@myro.test`;
  const teacherUsername = `net_t_${unique}`;

  // 1. Teacher registers & creates class
  const reg = await api.handler({
    httpMethod: 'POST',
    path: '/api/auth/register',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      role: 'teacher',
      plan: 'teacher_free',
      firstName: 'Jane',
      lastName: 'Muthoni',
      displayName: 'Jane Muthoni',
      email: teacherEmail,
      username: teacherUsername,
      password: 'Password123!',
      schoolName: 'Nairobi Apex Academy',
      subject: 'Mathematics',
      grade: 'Grade 8',
      termsAccepted: true
    })
  }, {});
  const tToken = JSON.parse(reg.body).token;

  const create = await api.handler({
    httpMethod: 'POST',
    path: '/api/teacher/classes',
    headers: { 'content-type': 'application/json', 'authorization': 'Bearer ' + tToken },
    body: JSON.stringify({ grade: 'Grade 8', stream: 'Diamond', subject: 'Mathematics', capacity: 40 })
  }, {});
  const createBody = JSON.parse(create.body);
  const classId = createBody.class.id;
  const initialCode = createBody.class.invitationCode;
  const updatedTeacherToken = createBody.token || tToken;

  // 2. Student registers & joins
  const sReg = await api.handler({
    httpMethod: 'POST',
    path: '/api/auth/register',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      displayName: 'Kevin Omondi',
      email: `net_s_${unique}@myro.test`,
      username: `net_s_${unique}`,
      password: 'Password123!',
      grade: 'Grade 8',
      role: 'student'
    })
  }, {});
  const sToken = JSON.parse(sReg.body).token;

  const join = await api.handler({
    httpMethod: 'POST',
    path: '/api/invitations/redeem',
    headers: { 'content-type': 'application/json', 'authorization': 'Bearer ' + sToken },
    body: JSON.stringify({ code: initialCode })
  }, {});
  console.log('Join response:', JSON.parse(join.body).message);

  // 3. Now execute in child process
  const childOut = execSync(`node scratch_child.js "${updatedTeacherToken}" "${classId}"`, { encoding: 'utf8' });
  console.log('Child process output:', childOut.trim());
}

run().catch(console.error);

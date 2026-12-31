const http = require('http');

async function testConflict() {
  // Let's create a teacher and a student
  const ts = Date.now();
  const tPayload = JSON.stringify({
    role: 'teacher',
    username: `t_conf_${ts}`,
    email: `t_conf_${ts}@school.ke`,
    password: 'Password123!',
    firstName: 'Teacher',
    lastName: 'One',
    termsAccepted: true
  });
  const sPayload = JSON.stringify({
    role: 'student',
    username: `s_conf_${ts}`,
    email: `s_conf_${ts}@school.ke`,
    password: 'Password123!',
    firstName: 'Student',
    lastName: 'One',
    termsAccepted: true
  });

  const tRes = await makeReq('/api/auth/register', 'POST', tPayload);
  const sRes = await makeReq('/api/auth/register', 'POST', sPayload);

  const teacherToken = tRes.body.token;
  const studentToken = sRes.body.token;

  console.log('Teacher token:', teacherToken.slice(0, 20));
  console.log('Student token:', studentToken.slice(0, 20));

  // Scenario 1: User has Teacher Cookie in browser, but localStorage has Student Token (or vice versa)!
  // In teacher.html:
  // var token = localStorage.getItem('myro_session_token'); // studentToken
  // var headers = { 'Authorization': 'Bearer ' + studentToken };
  // Browser sends: Cookie: myro_session=teacherToken AND Authorization: Bearer studentToken
  console.log('\n--- Scenario 1: Cookie=teacherToken, Header=studentToken ---');
  const res1 = await makeReq('/api/teacher/invitations', 'GET', null, studentToken, `myro_session=${teacherToken}`);
  console.log('Status:', res1.status, 'Body:', res1.body);

  console.log('\n--- Scenario 2: Cookie=studentToken, Header=teacherToken ---');
  const res2 = await makeReq('/api/teacher/invitations', 'GET', null, teacherToken, `myro_session=${studentToken}`);
  console.log('Status:', res2.status, 'Body:', res2.body);

  console.log('\n--- Scenario 3: Header is expired / invalid token, but Cookie is valid teacherToken ---');
  const res3 = await makeReq('/api/teacher/invitations', 'GET', null, 'invalid_old_token', `myro_session=${teacherToken}`);
  console.log('Status:', res3.status, 'Body:', res3.body);

  console.log('\n--- Scenario 4: Cookie is expired / invalid token, but Header is valid teacherToken ---');
  const res4 = await makeReq('/api/teacher/invitations', 'GET', null, teacherToken, `myro_session=invalid_old_cookie`);
  console.log('Status:', res4.status, 'Body:', res4.body);

  // Scenario 5: What if the teacher account has role 'teacher', but NO teacherProfile in teacher_db or username casing?
  // Let's test with uppercase username e.g. "TeacherX"
  console.log('\n--- Scenario 5: Login with case variation ---');
  const loginRes = await makeReq('/api/auth/login', 'POST', JSON.stringify({
    username: `T_CONF_${ts}`,
    password: 'Password123!'
  }));
  console.log('Login with uppercase status:', loginRes.status);
  if (loginRes.body.token) {
    const invRes = await makeReq('/api/teacher/invitations', 'GET', null, loginRes.body.token);
    console.log('/api/teacher/invitations with uppercase login token:', invRes.status, invRes.body);
  }
}

function makeReq(path, method, body, token, cookie) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, 'http://localhost:3030');
    const headers = { 'Content-Type': 'application/json' };
    if (body) headers['Content-Length'] = Buffer.byteLength(body);
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (cookie) headers['Cookie'] = cookie;

    const req = http.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers
    }, (res) => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => {
        let j = null;
        try { j = JSON.parse(b); } catch(e) {}
        resolve({ status: res.statusCode, body: j || b });
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

testConflict().catch(console.error);

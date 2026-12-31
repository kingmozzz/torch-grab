const http = require('http');

const data = JSON.stringify({
  username: 'dfgfd',
  password: 'Password123!' // wait, what was password? let's test with a fresh teacher
});

// Let's create a fresh teacher account and then log in and call /api/teacher/invitations
async function testTeacherFlow() {
  const ts = Date.now();
  const username = `test_teach_${ts}`;
  const email = `teach_${ts}@myschool.ac.ke`;
  const schoolName = 'Alliance High School Kikuyu';

  // 1. Register teacher
  console.log('1. Registering teacher with school:', schoolName);
  const regPayload = JSON.stringify({
    role: 'teacher',
    plan: 'teacher_free',
    firstName: 'Peter',
    lastName: 'Wanyama',
    displayName: 'Peter Wanyama',
    email,
    username,
    password: 'Password123!',
    schoolName: schoolName,
    subject: 'Mathematics',
    grade: 'Grade 8',
    termsAccepted: true
  });

  const regRes = await makeRequest('/api/auth/register', 'POST', regPayload);
  console.log('Register response:', regRes.status, regRes.body);

  const token = regRes.body.token;

  // 2. Call /api/teacher/me with Bearer token
  console.log('\n2. Calling /api/teacher/me with token...');
  const meRes = await makeRequest('/api/teacher/me', 'GET', null, token);
  console.log('/api/teacher/me:', meRes.status, meRes.body);

  // 3. Call /api/teacher/invitations with Bearer token
  console.log('\n3. Calling /api/teacher/invitations with token...');
  const invRes = await makeRequest('/api/teacher/invitations', 'GET', null, token);
  console.log('/api/teacher/invitations:', invRes.status, invRes.body);

  // 4. Now what if we call /api/teacher/invitations with COOKIE ONLY?
  console.log('\n4. Calling /api/teacher/invitations with COOKIE ONLY...');
  const cookieRes = await makeRequest('/api/teacher/invitations', 'GET', null, null, `myro_session=${token}`);
  console.log('/api/teacher/invitations (cookie):', cookieRes.status, cookieRes.body);

  // 5. Now what if we log in via /api/auth/login?
  console.log('\n5. Logging in via /api/auth/login...');
  const loginPayload = JSON.stringify({
    username,
    password: 'Password123!',
    portal: 'teacher'
  });
  const loginRes = await makeRequest('/api/auth/login', 'POST', loginPayload);
  console.log('Login response:', loginRes.status, loginRes.body);

  const loginToken = loginRes.body.token;
  console.log('\n6. Calling /api/teacher/invitations with new login token...');
  const inv2Res = await makeRequest('/api/teacher/invitations', 'GET', null, loginToken);
  console.log('/api/teacher/invitations (login token):', inv2Res.status, inv2Res.body);
}

function makeRequest(path, method, body, token, cookie) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, 'http://localhost:3030');
    const headers = {
      'Content-Type': 'application/json'
    };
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
      let resBody = '';
      res.on('data', c => resBody += c);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(resBody); } catch(e) {}
        resolve({ status: res.statusCode, headers: res.headers, body: json || resBody });
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

testTeacherFlow().catch(console.error);

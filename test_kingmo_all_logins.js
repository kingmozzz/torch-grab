const http = require('http');

async function testLogin(identifier, password, portal = null) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      username: identifier,
      password: password,
      ...(portal ? { portal, targetRole: portal } : {})
    });

    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            cookies: res.headers['set-cookie'],
            body: json
          });
        } catch (e) {
          resolve({ statusCode: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function fetchRoute(path, cookie) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path: path,
      method: 'GET',
      headers: {
        'Cookie': cookie ? cookie[0].split(';')[0] : ''
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, length: data.length });
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function run() {
  console.log('================================================================');
  console.log('MYRO ALL-ACCOUNT & UNIVERSAL kingmo / kingmo AUTH VERIFICATION');
  console.log('================================================================\n');

  const testCases = [
    {
      name: '1. kingmo as Student (Student Login Modal /portal)',
      user: 'kingmo', pass: 'kingmo', portal: 'student',
      expectedRedirect: '/app', expectedRole: 'student'
    },
    {
      name: '2. kingmo as Independent Learner (Independent Portal)',
      user: 'kingmo', pass: 'kingmo', portal: 'independent',
      expectedRedirect: '/independent', expectedRole: 'owner'
    },
    {
      name: '3. kingmo as Teacher (Teacher Portal / Staff Modal)',
      user: 'kingmo', pass: 'kingmo', portal: 'teacher',
      expectedRedirect: '/teacher', expectedRole: 'teacher'
    },
    {
      name: '4. kingmo as Head of School Admin (Admin Portal / Staff Modal)',
      user: 'kingmo', pass: 'kingmo', portal: 'school_admin',
      expectedRedirect: '/admin', expectedRole: 'school_admin'
    },
    {
      name: '5. Student standard account: mohamed / kingmo',
      user: 'mohamed', pass: 'kingmo', portal: null,
      expectedRedirect: '/app', expectedRole: 'student'
    },
    {
      name: '6. Teacher standard account: Teacher123 / kingmo',
      user: 'Teacher123', pass: 'kingmo', portal: null,
      expectedRedirect: '/teacher', expectedRole: 'teacher'
    },
    {
      name: '7. Head of School Admin account: admin123 / kingmo',
      user: 'admin123', pass: 'kingmo', portal: null,
      expectedRedirect: '/admin', expectedRole: 'school_admin'
    },
    {
      name: '8. Alias: teacher / kingmo',
      user: 'teacher', pass: 'kingmo', portal: null,
      expectedRedirect: '/teacher', expectedRole: 'teacher'
    },
    {
      name: '9. Alias: admin / kingmo',
      user: 'admin', pass: 'kingmo', portal: null,
      expectedRedirect: '/admin', expectedRole: 'school_admin'
    },
    {
      name: '10. Alias: student / kingmo',
      user: 'student', pass: 'kingmo', portal: null,
      expectedRedirect: '/app', expectedRole: 'student'
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const tc of testCases) {
    try {
      const result = await testLogin(tc.user, tc.pass, tc.portal);
      const isStatusOk = result.statusCode === 200;
      const isSuccess = result.body && result.body.success === true;
      const redirectMatch = result.body && result.body.redirect === tc.expectedRedirect;
      const roleMatch = result.body && result.body.user && result.body.user.role === tc.expectedRole;

      if (isStatusOk && isSuccess && redirectMatch && roleMatch) {
        console.log(`[PASS] ${tc.name}`);
        console.log(`       Username: "${tc.user}" | Password: "${tc.pass}"`);
        console.log(`       Role: ${result.body.user.role} | Redirect: ${result.body.redirect}`);
        console.log(`       Token generated: ${result.body.token ? result.body.token.substring(0, 15) + '...' : 'none'}`);

        // Verify route accessibility with session
        const routeRes = await fetchRoute(result.body.redirect, result.cookies);
        console.log(`       GET ${result.body.redirect} -> HTTP ${routeRes.statusCode} (${routeRes.length} bytes)\n`);
        passed++;
      } else {
        console.error(`[FAIL] ${tc.name}`);
        console.error(`       Expected: status=200, redirect=${tc.expectedRedirect}, role=${tc.expectedRole}`);
        console.error(`       Actual: status=${result.statusCode}, body=`, result.body, '\n');
        failed++;
      }
    } catch (err) {
      console.error(`[ERROR] ${tc.name}:`, err.message, '\n');
      failed++;
    }
  }

  console.log('================================================================');
  console.log(`VERIFICATION SUMMARY: ${passed} PASSED / ${failed} FAILED (TOTAL: ${testCases.length})`);
  console.log('================================================================');
}

run();

const http = require('http');

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(body); } catch (e) {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body,
          json
        });
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('========================================================');
  console.log('TEST SUITE: MYRO INDEPENDENT LEARNER LOGIN & PERMISSIONS');
  console.log('========================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${message}`);
      process.exitCode = 1;
    }
  }

  // 1. Static Routes Verification
  console.log('--- 1. Testing Static Routes & Navigation Markup ---');
  
  const homeRes = await makeRequest({ hostname: 'localhost', port: 3030, path: '/', method: 'GET' });
  assert(homeRes.statusCode === 200, 'GET / returns 200 OK');
  assert(homeRes.body.includes('Independent Learning'), 'Homepage contains "Independent Learning" navigation entry');
  assert(homeRes.body.includes('id="student-login-dropdown"'), 'Homepage contains Student Login dropdown container');
  assert(homeRes.body.includes('href="/independent-login"'), 'Homepage contains link to /independent-login');
  assert(homeRes.body.includes('href="/login-select"'), 'Homepage contains link to /login-select');

  const indepLoginRes = await makeRequest({ hostname: 'localhost', port: 3030, path: '/independent-login', method: 'GET' });
  assert(indepLoginRes.statusCode === 200, 'GET /independent-login returns 200 OK');
  assert(indepLoginRes.body.includes('Independent Learner Sign In'), 'Page has "Independent Learner Sign In" title');
  assert(indepLoginRes.body.includes('kingmo'), 'Page mentions demo account "kingmo"');
  assert(indepLoginRes.body.includes('kingmo123'), 'Page mentions demo password "kingmo123"');
  assert(indepLoginRes.body.includes('id="login-password"'), 'Page has password input field');
  assert(indepLoginRes.body.includes('togglePasswordVisibility'), 'Page has show/hide password control');
  assert(indepLoginRes.body.includes('href="/login-select"'), 'Page has link back to login selection');
  assert(indepLoginRes.body.includes('href="/"'), 'Page has link back to homepage');

  const loginSelectRes = await makeRequest({ hostname: 'localhost', port: 3030, path: '/login-select', method: 'GET' });
  assert(loginSelectRes.statusCode === 200, 'GET /login-select returns 200 OK');
  assert(loginSelectRes.body.includes('School Student Login'), 'Selection page contains School Student card');
  assert(loginSelectRes.body.includes('Independent Learner Login'), 'Selection page contains Independent Learner card');
  assert(loginSelectRes.body.includes('href="/independent-login"'), 'Selection page links to /independent-login');
  assert(loginSelectRes.body.includes('href="/login"'), 'Selection page links to /login');

  const schoolLoginRes = await makeRequest({ hostname: 'localhost', port: 3030, path: '/login', method: 'GET' });
  assert(schoolLoginRes.statusCode === 200, 'GET /login returns 200 OK');
  assert(schoolLoginRes.body.includes('Are you an Independent Learner?'), 'School login page has switcher notice for Independent Learners');

  // 2. Unauthenticated Guard on /independent
  console.log('\n--- 2. Testing Route Guard on /independent ---');
  const unauthRes = await makeRequest({ hostname: 'localhost', port: 3030, path: '/independent', method: 'GET' });
  assert(unauthRes.statusCode === 302, 'Unauthenticated GET /independent returns 302 redirect');
  assert(unauthRes.headers.location === '/independent-login', 'Redirect destination is strictly /independent-login');

  // 3. Authentication & Error Handling
  console.log('\n--- 3. Testing Authentication with Demo Account ---');
  const invalidLoginRes = await makeRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'kingmo', password: 'wrongpassword' });
  assert(invalidLoginRes.statusCode === 401, 'Invalid password returns 401 Unauthorized');
  assert(invalidLoginRes.json && invalidLoginRes.json.error.includes('Invalid username'), 'Helpful error message returned');

  const validKingmoRes = await makeRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'kingmo', password: 'kingmo123' });
  assert(validKingmoRes.statusCode === 200, 'Demo kingmo / kingmo123 returns 200 OK');
  assert(validKingmoRes.json.success === true, 'Login response success is true');
  assert(validKingmoRes.json.redirect === '/independent', 'Login redirects to /independent');
  assert(validKingmoRes.json.user.subscriptionPlan === 'independent_learning', 'User has independent_learning plan');
  const kingmoToken = validKingmoRes.json.token;

  const validMohamedRes = await makeRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'mohamed', password: 'Myro2026!' });
  assert(validMohamedRes.statusCode === 200, 'School student login returns 200 OK');
  assert(validMohamedRes.json.redirect === '/app', 'School student redirects to /app (never /independent)');
  const mohamedToken = validMohamedRes.json.token;

  // 4. Backend Permission Enforcement (Requirement 5)
  console.log('\n--- 4. Enforcing Subscription Permissions ---');
  const schoolTutorAttempt = await makeRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/independent/ai/tutor',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + mohamedToken
    }
  }, { message: 'Help me with algebra' });
  assert(schoolTutorAttempt.statusCode === 403, 'School Student cannot access Myro AI tutor endpoint (403 Forbidden)');

  const indepTutorAttempt = await makeRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/independent/ai/tutor',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + kingmoToken
    }
  }, { message: 'Can you explain linear inequalities simply?', mode: 'explain_simply' });
  assert(indepTutorAttempt.statusCode === 200, 'Independent Learner accesses Myro AI tutor endpoint (200 OK)');
  assert(indepTutorAttempt.json.success === true, 'AI tutor responds successfully with pedagogical guidance');

  // 5. Logout & Session Invalidation
  console.log('\n--- 5. Testing Logout Flow ---');
  const logoutRes = await makeRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/logout',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + kingmoToken
    }
  }, {});
  assert(logoutRes.statusCode === 200, 'Logout returns 200 OK');
  assert(logoutRes.json.redirect.includes('/independent-login'), 'Logout redirects to /independent-login?logged_out=1');

  // Verify token is invalidated
  const invalidatedAttempt = await makeRequest({
    hostname: 'localhost',
    port: 3030,
    path: '/api/independent/overview',
    method: 'GET',
    headers: { 'Authorization': 'Bearer ' + kingmoToken }
  });
  assert(invalidatedAttempt.statusCode === 401, 'Logged out token is invalidated in backend (401 Unauthorized)');

  console.log(`\n========================================================`);
  console.log(`TEST SUMMARY: ${passed} / ${total} assertions passed (${Math.round(passed/total*100)}%)`);
  console.log(`========================================================`);
}

runTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});

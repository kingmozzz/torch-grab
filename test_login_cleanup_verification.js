const http = require('http');
const fs = require('fs');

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

async function run() {
  console.log('================================================================');
  console.log('MYRO LOGIN SYSTEM CLEANUP & AUTHENTICATION VERIFICATION SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      passed++;
      console.log(`✓ PASS: ${message}`);
    } else {
      console.error(`✗ FAIL: ${message}`);
      process.exitCode = 1;
    }
  }

  // 1. Navigation Header Cleanup
  console.log('--- 1. Verification of Header Navigation & Button Removal ---');
  const indexHtml = fs.readFileSync('index.html', 'utf8');

  // Check that separate Independent Learning button is gone from header
  const headerMatch = indexHtml.match(/<header id="main-header"[\s\S]*?<\/header>/i);
  assert(headerMatch !== null, 'Header element found in index.html');
  const headerContent = headerMatch ? headerMatch[0] : '';

  const separateIndepBtn = headerContent.includes('title="Independent Learner Portal & AI Tutor"') ||
                           headerContent.includes('<span>Independent Learning</span></a>');
  assert(!separateIndepBtn, 'Separate "Independent Learning" header button is completely removed from header');

  // Check retained navigation links
  assert(headerContent.includes('Home</a>'), 'Desktop header retains "Home"');
  assert(headerContent.includes('Why Myro</a>'), 'Desktop header retains "Why Myro"');
  assert(headerContent.includes('Learning Areas</a>'), 'Desktop header retains "Learning Areas"');
  assert(headerContent.includes('Our Impact</a>'), 'Desktop header retains "Our Impact"');
  assert(headerContent.includes('Pricing</a>'), 'Desktop header retains "Pricing"');
  assert(headerContent.includes('Staff Portals</span>'), 'Desktop header retains "Staff Portals"');
  assert(headerContent.includes('id="student-login-dropdown"'), 'Desktop header retains "Student Login" dropdown');
  assert(headerContent.includes('Start 14-Day Trial'), 'Desktop header retains "Start 14-Day Trial" CTA');

  // 2. Dropdown Options & Keyboard Navigation Support
  console.log('\n--- 2. Verification of Student Login Dropdown Quality ---');
  assert(headerContent.includes('id="student-login-menu"'), 'Dropdown menu element is present');
  assert(headerContent.includes('pt-1.5'), 'Dropdown has padding bridge (pt-1.5) preventing accidental hover loss');
  assert(headerContent.includes('aria-expanded="false"'), 'Dropdown button has accessibility attribute aria-expanded');
  assert(headerContent.includes('onkeydown="handleStudentLoginKeydown(event)"'), 'Dropdown button has keyboard event handler');
  assert(headerContent.includes('href="/login"'), 'Dropdown contains link to School Student login (/login)');
  assert(headerContent.includes('Connected via school for homework and revision.'), 'Dropdown contains exact School Student description');
  assert(headerContent.includes('href="/independent-login"'), 'Dropdown contains link to Independent Learner login (/independent-login)');
  assert(headerContent.includes('Independent study, Myro AI and Revision Studio.'), 'Dropdown contains exact Independent Learner description');
  assert(headerContent.includes('href="/login-select"'), 'Dropdown contains link to account selection (/login-select)');

  // 3. Removal of Visible Testing Account Information
  console.log('\n--- 3. Verification of Zero Visible Testing Account Information ---');
  const indepLoginHtml = fs.readFileSync('independent-login.html', 'utf8');
  assert(!indepLoginHtml.includes('Testing Account'), 'independent-login.html contains NO "Testing Account" text');
  assert(!indepLoginHtml.includes('User: kingmo'), 'independent-login.html contains NO "User: kingmo" text');
  assert(!indepLoginHtml.includes('Pass: kingmo123'), 'independent-login.html contains NO "Pass: kingmo123" text');
  assert(!indepLoginHtml.includes('fillDemoCredentials'), 'independent-login.html contains NO fillDemoCredentials function');
  assert(!indexHtml.includes('Testing Account'), 'index.html contains NO "Testing Account" text');

  // 4. Verification of Independent Learner Login Page
  console.log('\n--- 4. Verification of Independent Learner Login Page Requirements ---');
  assert(indepLoginHtml.includes('Welcome to Myro Independent Learning'), 'Heading is "Welcome to Myro Independent Learning"');
  assert(indepLoginHtml.includes('Access your personalised study, revision tools and Myro AI.'), 'Description matches exact specification');
  assert(indepLoginHtml.includes('id="login-username"'), 'Username/email input present');
  assert(indepLoginHtml.includes('id="login-password"'), 'Password input present');
  assert(indepLoginHtml.includes('togglePasswordVisibility'), 'Show/hide password toggle present');
  assert(indepLoginHtml.includes('<span>Sign In</span>'), 'Clearly visible "Sign In" button present');
  assert(indepLoginHtml.includes('id="login-error-alert"'), 'Validation error alert container present');
  assert(indepLoginHtml.includes('href="/login-select"'), 'Link back to account selection screen present');
  assert(indepLoginHtml.includes('href="/trial"'), 'Link to registration / trial flow present');

  // 5. Authentication Engine & Permissions Testing
  console.log('\n--- 5. Verification of Authentication & Subscription RBAC ---');
  
  // Test invalid credentials
  const badLogin = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/auth/login', method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'kingmo', password: 'wrongpassword' });
  assert(badLogin.statusCode === 401, 'Invalid login attempt returns 401 Unauthorized');
  assert(badLogin.json && badLogin.json.error.includes('Invalid username'), 'Helpful error message returned without exposing credentials');

  // Test demo account login
  const demoLogin = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/auth/login', method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'kingmo', password: 'kingmo123' });
  assert(demoLogin.statusCode === 200, 'Demo account kingmo / kingmo123 authenticates successfully (200 OK)');
  assert(demoLogin.json.redirect === '/independent', 'Successful independent login directs to /independent');
  assert(demoLogin.json.user.role === 'student', 'Demo user has "student" role (NOT administrator)');
  const kingmoToken = demoLogin.json.token;

  // Test school student login
  const schoolLogin = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/auth/login', method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'mohamed', password: 'Myro2026!' });
  assert(schoolLogin.statusCode === 200, 'School student mohamed authenticates successfully (200 OK)');
  assert(schoolLogin.json.redirect === '/app', 'School student directs to /app (never /independent)');
  const mohamedToken = schoolLogin.json.token;

  // Test backend RBAC isolation: School student blocked from Independent AI Tutor
  const schoolAiAttempt = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/independent/ai/tutor', method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + mohamedToken
    }
  }, { message: 'Can you help me?' });
  assert(schoolAiAttempt.statusCode === 403, 'School Student account strictly blocked from AI Tutor API (403 Forbidden)');

  // Test Independent Learner access to AI Tutor
  const indepAiAttempt = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/independent/ai/tutor', method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + kingmoToken
    }
  }, { message: 'Can you explain linear equations simply?' });
  assert(indepAiAttempt.statusCode === 200, 'Independent Learner accesses AI Tutor API (200 OK)');

  // Test unauthenticated access guard on /independent
  const unauthAttempt = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/independent', method: 'GET'
  });
  assert(unauthAttempt.statusCode === 302, 'Unauthenticated access to /independent returns 302 redirect');
  assert(unauthAttempt.headers.location === '/independent-login', 'Unauthenticated user redirected to /independent-login');

  // Test logout session invalidation
  const logoutRes = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/auth/logout', method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + kingmoToken
    }
  }, {});
  assert(logoutRes.statusCode === 200, 'Logout API returns 200 OK');

  const afterLogoutAttempt = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/independent/overview', method: 'GET',
    headers: { 'Authorization': 'Bearer ' + kingmoToken }
  });
  assert(afterLogoutAttempt.statusCode === 401, 'Logged out token is invalidated in backend (401 Unauthorized)');

  console.log(`\n================================================================`);
  console.log(`TEST SUMMARY: ${passed} / ${total} assertions passed (${Math.round(passed/total*100)}%)`);
  console.log(`================================================================`);
}

run().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});

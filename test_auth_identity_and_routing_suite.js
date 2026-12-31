/**
 * test_auth_identity_and_routing_suite.js
 * Comprehensive Verification of Myro Authentication, Identity, Dynamic Role Routing & Safe API Shields
 */

const http = require('http');
const netlifyHandler = require('./netlify/functions/api').handler;

const BASE_URL = 'http://localhost:3030';

function postJson(path, payload, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const url = new URL(path, BASE_URL);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: 'POST',
      headers
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(body); } catch(e) {}
        resolve({ status: res.statusCode, headers: res.headers, body, json });
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function getJson(path, token) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: 'GET',
      headers
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(body); } catch(e) {}
        resolve({ status: res.statusCode, headers: res.headers, body, json });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function runAuthSuite() {
  console.log('================================================================');
  console.log('MYRO AUTHENTICATION, IDENTITY, ROUTING & API SHIELD TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  const ts = Date.now();

  // Test 1: API Fallthrough Guard on invalid API endpoint
  console.log('[Pillar 1] API Fallthrough Protection & Content-Type Integrity');
  const bogusApiRes = await getJson('/api/bogus-nonexistent-endpoint-' + ts);
  assert(bogusApiRes.status === 404, 'Unmatched /api/* returns HTTP 404');
  assert(bogusApiRes.headers['content-type'].includes('application/json'), 'Unmatched /api/* returns application/json (NOT text/html)');
  assert(bogusApiRes.json !== null, 'Response is valid JSON object');
  assert(bogusApiRes.json.success === false, 'Response has success: false');
  assert(!bogusApiRes.body.includes('<!DOCTYPE'), 'Response does NOT leak <!DOCTYPE html>');

  // Test 2: Netlify Functions Serverless Adapter verification
  console.log('\n[Pillar 2] Netlify Serverless Function Handler Simulation');
  const netlifyHealthEvent = {
    httpMethod: 'GET',
    path: '/.netlify/functions/api/health',
    queryStringParameters: {},
    headers: { host: 'localhost:8888' },
    body: null
  };
  const netlifyHealthRes = await netlifyHandler(netlifyHealthEvent, {});
  assert(netlifyHealthRes.statusCode === 200, 'Netlify Handler GET /api/health returns 200');
  const netlifyHealthData = JSON.parse(netlifyHealthRes.body);
  assert(netlifyHealthData.status === 'healthy', 'Netlify Handler health returns "healthy"');
  assert(netlifyHealthRes.headers['Content-Type'].includes('application/json'), 'Netlify Handler returns Content-Type: application/json');

  const netlifyBogusEvent = {
    httpMethod: 'GET',
    path: '/.netlify/functions/api/undefined-route-check',
    queryStringParameters: {},
    headers: { host: 'localhost:8888' },
    body: null
  };
  const netlifyBogusRes = await netlifyHandler(netlifyBogusEvent, {});
  assert(netlifyBogusRes.statusCode === 404, 'Netlify Handler unmatched route returns 404');
  assert(!netlifyBogusRes.body.includes('<!DOCTYPE'), 'Netlify Handler unmatched route does NOT leak <!DOCTYPE');
  const netlifyBogusJson = JSON.parse(netlifyBogusRes.body);
  assert(netlifyBogusJson.success === false, 'Netlify Handler unmatched route returns valid JSON error');

  // Test 3: Fresh School Student Registration WITHOUT Joining Code
  console.log('\n[Pillar 3] School Student Registration Without Joining Code (No Independent Hijack)');
  const freshStudentPayload = {
    role: 'student',
    username: `school_nocode_${ts}`,
    email: `school_nocode_${ts}@test.ac.ke`,
    password: 'Password123!',
    firstName: 'Joy',
    lastName: 'Wanjiku',
    grade: 'Grade 8',
    plan: 'student',
    learningOption: 'school'
  };
  const regStudentRes = await postJson('/api/auth/register', freshStudentPayload);
  assert(regStudentRes.status === 201, 'Student registration without code returns 201 Created');
  assert(regStudentRes.json.success === true, 'Student registration succeeds');
  assert(regStudentRes.json.redirect === '/app', 'Student registration redirects strictly to /app (NOT /independent)');
  assert(regStudentRes.json.user.role === 'student', 'Registered user role is strictly "student"');
  assert(regStudentRes.json.user.accountType === 'school' || regStudentRes.json.user.accountType === 'school_student', 'Registered user accountType is school/school_student');

  const studentToken = regStudentRes.json.token;

  // Test 4: School Student Login Routing
  console.log('\n[Pillar 4] School Student Login Routing Verification');
  const loginStudentRes = await postJson('/api/auth/login', {
    username: `school_nocode_${ts}`,
    password: 'Password123!'
  });
  assert(loginStudentRes.status === 200, 'Student login returns 200 OK');
  assert(loginStudentRes.json.redirect === '/app', 'Student login redirect is strictly /app');
  assert(loginStudentRes.json.user.role === 'student', 'Student login user.role is "student"');
  assert(loginStudentRes.json.user.grade === 'Grade 8', 'Student profile accurately preserves registered grade');

  // Test 5: Fresh Independent Learner Registration & Routing
  console.log('\n[Pillar 5] Independent Learner Registration & Strict Separation');
  const freshIndepPayload = {
    role: 'independent',
    username: `indep_learner_${ts}`,
    email: `indep_learner_${ts}@test.com`,
    password: 'Password123!',
    firstName: 'Brian',
    lastName: 'Kiprotich',
    grade: 'Grade 9',
    plan: 'independent_learning',
    learningOption: 'independent'
  };
  const regIndepRes = await postJson('/api/auth/register', freshIndepPayload);
  assert(regIndepRes.status === 201, 'Independent learner registration returns 201 Created');
  assert(regIndepRes.json.redirect === '/independent', 'Independent learner registration redirects to /independent');
  assert(regIndepRes.json.user.role === 'independent', 'Registered user role is "independent"');
  assert(regIndepRes.json.user.accountType === 'independent', 'Registered user accountType is "independent"');

  const indepToken = regIndepRes.json.token;

  // Test 6: Independent Learner Login Routing
  console.log('\n[Pillar 6] Independent Learner Login Routing Verification');
  const loginIndepRes = await postJson('/api/auth/login', {
    username: `indep_learner_${ts}`,
    password: 'Password123!'
  });
  assert(loginIndepRes.status === 200, 'Independent learner login returns 200 OK');
  assert(loginIndepRes.json.redirect === '/independent', 'Independent login redirect is /independent');
  assert(loginIndepRes.json.user.role === 'independent', 'Independent login user.role is "independent"');

  // Test 7: Role-Specific Logout Redirects
  console.log('\n[Pillar 7] Dynamic Role-Specific Logout Redirects');
  const studentLogoutRes = await postJson('/api/auth/logout', {}, studentToken);
  assert(studentLogoutRes.status === 200, 'Student logout returns 200 OK');
  assert(studentLogoutRes.json.redirect === '/login?logged_out=1', 'Student logout redirects to /login?logged_out=1 (NOT /independent-login)');

  const indepLogoutRes = await postJson('/api/auth/logout', {}, indepToken);
  assert(indepLogoutRes.status === 200, 'Independent logout returns 200 OK');
  assert(indepLogoutRes.json.redirect === '/independent-login?logged_out=1', 'Independent logout redirects to /independent-login?logged_out=1');

  // Test 8: Session Me/Session Endpoint Integrity
  console.log('\n[Pillar 8] Session Profile Endpoint Verification (/api/auth/session & /api/auth/me)');
  const loginAgainRes = await postJson('/api/auth/login', {
    username: `school_nocode_${ts}`,
    password: 'Password123!'
  });
  const newToken = loginAgainRes.json.token;

  const sessionRes = await getJson('/api/auth/session', newToken);
  assert(sessionRes.status === 200, 'GET /api/auth/session returns 200 OK');
  assert(sessionRes.json.user.username === `school_nocode_${ts}`, 'Session matches logged-in user');
  assert(sessionRes.json.user.role === 'student', 'Session user role is "student"');

  const meRes = await getJson('/api/auth/me', newToken);
  assert(meRes.status === 200, 'GET /api/auth/me returns 200 OK');
  assert(meRes.json.user.username === `school_nocode_${ts}`, 'Alias /api/auth/me matches /api/auth/session');

  // Test 9: Real Accounts Integrity (Preserve legitimate user profiles)
  console.log('\n[Pillar 9] Authentic Production Accounts Integrity');
  const kingmoRes = await postJson('/api/auth/login', {
    username: 'kingmo',
    password: 'Password123!'
  });
  assert(kingmoRes.status === 200, 'kingmo authentic account logs in successfully');
  assert(kingmoRes.json.user.role === 'platform_owner', 'kingmo role is strictly platform_owner');
  assert(kingmoRes.json.redirect === '/owner', 'kingmo redirects to /owner');

  const teacherGraceRes = await postJson('/api/auth/login', {
    username: 'Teacher123',
    password: 'Password123!'
  });
  assert(teacherGraceRes.status === 200, 'Teacher123 logs in successfully');
  assert(teacherGraceRes.json.user.role === 'teacher', 'Teacher123 role is strictly teacher');
  assert(teacherGraceRes.json.redirect === '/teacher', 'Teacher123 redirects to /teacher');

  console.log('\n================================================================');
  console.log(`AUTH TEST RESULTS: ${passed} PASSED / ${failed} FAILED`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runAuthSuite().catch(err => {
  console.error('Test suite error:', err);
  process.exit(1);
});

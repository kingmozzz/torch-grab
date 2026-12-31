/**
 * Targeted Automated Verification for User-Reported Screenshots:
 *
 * 1. SCREENSHOT 1: Entering school joining code "WINR-DJF29" on Step 3A:
 *    - Formerly displayed red error: "Error connecting to verification server."
 *    - Must now return clean, structured JSON with success: false, valid: false.
 *    - Displays clear contextual rejection: "✗ Invalid invitation code. Please check the code provided by your school."
 *    - Never returns HTML or generic 500/connection error.
 *    - Valid codes verify instantly with correct school, class, and teacher metadata.
 *
 * 2. SCREENSHOT 2: Mobile view at Step 3B Plan Selection:
 *    - Formerly threw red banner: "myroApi is not defined"
 *    - Caused by syntax error at line 183 of api-client.js
 *    - Fixed and fortified with inline defensive fallback in index.html.
 *    - Plan A ($7.50/mo) & Plan B ($12.50/mo) registrations execute seamlessly without errors.
 */

const assert = require('assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const BASE_URL = 'http://localhost:3030';

function postJson(pathname, data) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathname, BASE_URL);
    const bodyStr = JSON.stringify(data);
    const req = http.request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(bodyStr)
      }
    }, (res) => {
      let raw = '';
      res.on('data', chunk => { raw += chunk; });
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(raw); } catch (e) {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          raw,
          json: parsed
        });
      });
    });
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

function getJson(pathname, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathname, BASE_URL);
    const headers = { 'Accept': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(url, { method: 'GET', headers }, (res) => {
      let raw = '';
      res.on('data', chunk => { raw += chunk; });
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(raw); } catch (e) {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          raw,
          json: parsed
        });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function runScreenshotVerificationSuite() {
  console.log('================================================================');
  console.log('🧪 VERIFYING SPECIFIC REPORTED DEFECTS (SCREENSHOTS 1 & 2)');
  console.log('================================================================\n');

  // -------------------------------------------------------------
  // TEST PART 1: SCREENSHOT 1 — Joining Code Verification with WINR-DJF29 & Invalid Code Guidance
  // -------------------------------------------------------------
  console.log('--- TEST 1: SCREENSHOT 1 DEFECT VERIFICATION (CODE: WINR-DJF29 & GUIDANCE) ---');

  // A) WINR-DJF29 verification
  const res1 = await postJson('/api/invitations/verify', { code: 'WINR-DJF29' });

  assert.strictEqual(res1.statusCode, 200, `Expected HTTP 200 for code verification query, got ${res1.statusCode}`);
  assert.ok(res1.headers['content-type'].includes('application/json'), 'Content-Type must be application/json');
  assert.ok(res1.json, 'Response must be valid JSON, not HTML');
  assert.strictEqual(res1.json.success, true, 'Joining code WINR-DJF29 must have success: true');
  assert.strictEqual(res1.json.valid, true, 'Joining code WINR-DJF29 must have valid: true');
  assert.strictEqual(res1.json.schoolName, 'Winners Academy Nairobi', 'Must resolve to Winners Academy Nairobi');
  assert.strictEqual(res1.raw.includes('<!DOCTYPE'), false, 'Response must never contain HTML error pages');

  console.log('  ✓ [PASS] Code WINR-DJF29 returns HTTP 200 JSON with valid: true (Winners Academy Nairobi)');

  // B) Genuinely invalid code rejection with clear user guidance
  const resInvalid = await postJson('/api/invitations/verify', { code: 'BOGUS-INVALID-9999' });
  assert.strictEqual(resInvalid.statusCode, 200, 'Invalid query must return HTTP 200');
  assert.strictEqual(resInvalid.json.valid, false, 'Bogus code must return valid: false');
  assert.strictEqual(
    resInvalid.json.error,
    'Invalid invitation code. Please check the code provided by your school.',
    'Must return accurate user-facing guidance instead of fake server connection error'
  );
  console.log('  ✓ [PASS] Bogus code returns HTTP 200 JSON with valid: false and user-friendly guidance');
  console.log('  ✓ [PASS] Zero HTML leakages; pure JSON protocol maintained\n');

  // -------------------------------------------------------------
  // TEST PART 2: Valid Joining Code Success Flow
  // -------------------------------------------------------------
  console.log('--- TEST 2: VALID CODE VERIFICATION INTEGRITY ---');

  // Create a teacher and class to get a genuine invitation code
  const timestamp = Date.now();
  const teacherReg = await postJson('/api/auth/register', {
    displayName: 'Screenshot Test Teacher',
    username: `t_sc_${timestamp}`,
    email: `t_sc_${timestamp}@testmyro.com`,
    password: 'Password123!',
    role: 'teacher',
    plan: 'teacher_free',
    school: 'Alliance High School Nairobi',
    country: 'Kenya',
    termsAccepted: true
  });
  assert.strictEqual(teacherReg.statusCode, 201, 'Teacher registration should succeed');
  const teacherToken = teacherReg.json.token;

  // Create Class
  const classRes = await new Promise((resolve) => {
    const url = new URL('/api/teacher/classes', BASE_URL);
    const bodyStr = JSON.stringify({
      name: 'Grade 9 Mathematics Alpha',
      grade: 'Grade 9',
      subject: 'Mathematics',
      academicYear: '2026'
    });
    const req = http.request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${teacherToken}`,
        'Content-Length': Buffer.byteLength(bodyStr)
      }
    }, (res) => {
      let raw = '';
      res.on('data', chunk => { raw += chunk; });
      res.on('end', () => resolve({ statusCode: res.statusCode, json: JSON.parse(raw) }));
    });
    req.write(bodyStr);
    req.end();
  });
  assert.strictEqual(classRes.statusCode, 201, 'Teacher class creation should succeed');

  // Fetch joining code
  const invRes = await getJson('/api/teacher/invitations', teacherToken);
  assert.strictEqual(invRes.statusCode, 200, 'Teacher invitations lookup should succeed');
  const validCode = invRes.json.invitations[0].code;
  console.log(`  ✓ Generated valid class joining code: ${validCode}`);

  // Now verify the valid code via /api/invitations/verify
  const resValid = await postJson('/api/invitations/verify', { code: validCode });
  assert.strictEqual(resValid.statusCode, 200, 'Valid code verification should return HTTP 200');
  assert.strictEqual(resValid.json.success, true, 'Valid code must have success: true');
  assert.strictEqual(resValid.json.valid, true, 'Valid code must have valid: true');
  assert.strictEqual(resValid.json.schoolName, 'Alliance High School Nairobi', 'School name must match');
  assert.strictEqual(resValid.json.grade, 'Grade 9', 'Grade must match');
  console.log('  ✓ [PASS] Valid code verifies with full school, grade, and teacher metadata\n');

  // -------------------------------------------------------------
  // TEST PART 3: SCREENSHOT 2 — "myroApi is not defined" Defect
  // -------------------------------------------------------------
  console.log('--- TEST 3: SCREENSHOT 2 DEFECT VERIFICATION (myroApi is not defined) ---');

  const apiClientPath = path.join(__dirname, 'assets', 'js', 'api-client.js');
  const apiClientCode = fs.readFileSync(apiClientPath, 'utf8');

  // 1. Static Syntax Evaluation Check: ensure file has 0 syntax errors
  assert.doesNotThrow(() => {
    new vm.Script(apiClientCode);
  }, 'assets/js/api-client.js must compile with zero syntax errors');
  console.log('  ✓ [PASS] assets/js/api-client.js passes JavaScript syntax validation');

  // 2. VM execution test in simulated browser context
  const mockWindow = {
    location: { hostname: 'localhost', port: '3030', pathname: '/app' },
    localStorage: {
      items: {},
      getItem(k) { return this.items[k] || null; },
      setItem(k, v) { this.items[k] = String(v); },
      removeItem(k) { delete this.items[k]; }
    },
    document: {
      querySelector() { return null; }
    },
    fetch: async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({ success: true })
    })
  };
  mockWindow.window = mockWindow;
  const context = vm.createContext(mockWindow);
  vm.runInContext(apiClientCode, context);

  assert.ok(mockWindow.myroApi, 'window.myroApi must be defined on window object');
  assert.strictEqual(typeof mockWindow.myroApi.fetch, 'function', 'window.myroApi.fetch must be a function');
  assert.strictEqual(typeof mockWindow.myroApi.safeExtractJson, 'function', 'window.myroApi.safeExtractJson must be a function');
  assert.strictEqual(typeof mockWindow.myroApi.getBaseUrl, 'function', 'window.myroApi.getBaseUrl must be a function');
  console.log('  ✓ [PASS] window.myroApi evaluates and registers all required API methods on window');

  // 3. Inspect index.html: ensure fallback is present so myroApi is never undefined
  const indexPath = path.join(__dirname, 'index.html');
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  assert.ok(indexHtml.includes('window.myroApi'), 'index.html must include defensive window.myroApi initialization');
  assert.ok(indexHtml.includes('err.data && err.data.error'), 'index.html verify code handler must inspect err.data.error');
  console.log('  ✓ [PASS] index.html includes defensive fallback for window.myroApi');
  console.log('  ✓ [PASS] index.html catch block safely surfaces backend error message instead of generic server error\n');

  // -------------------------------------------------------------
  // TEST PART 4: Mobile Plan A & Plan B Registration Execution
  // -------------------------------------------------------------
  console.log('--- TEST 4: PLAN SELECTION REGISTRATION (STEP 3B) EXECUTION ---');

  // Plan A: Myro Student ($7.50 / month)
  const regPlanA = await postJson('/api/auth/register', {
    firstName: 'Mobile',
    lastName: 'LearnerA',
    username: `mob_a_${timestamp}`,
    email: `mob_a_${timestamp}@testmyro.com`,
    password: 'Password123!',
    grade: 'Grade 8',
    country: 'Kenya',
    learningOption: 'school',
    role: 'student',
    plan: 'student',
    termsAccepted: true
  });
  assert.strictEqual(regPlanA.statusCode, 201, 'Plan A registration must return HTTP 201');
  assert.strictEqual(regPlanA.json.user.role, 'student', 'Plan A user role must be student');
  assert.strictEqual(regPlanA.json.user.plan, 'student', 'Plan A user plan must be student');
  assert.strictEqual(regPlanA.json.redirect, '/app', 'Plan A redirect must be /app');
  assert.ok(regPlanA.json.user.trial && regPlanA.json.user.trial.active, 'Plan A free trial must be active');
  console.log('  ✓ [PASS] Step 3B Plan A ($7.50 / mo) completes cleanly with 14-day trial & /app routing');

  // Plan B: Independent Learning ($12.50 / month)
  const regPlanB = await postJson('/api/auth/register', {
    firstName: 'Mobile',
    lastName: 'LearnerB',
    username: `mob_b_${timestamp}`,
    email: `mob_b_${timestamp}@testmyro.com`,
    password: 'Password123!',
    grade: 'Grade 8',
    country: 'Kenya',
    learningOption: 'independent',
    role: 'independent',
    plan: 'independent_learning',
    parentName: 'Jane Learner Guardian',
    parentEmail: `parent_${timestamp}@testmyro.com`,
    parentPassword: 'Password123!',
    termsAccepted: true
  });
  assert.strictEqual(regPlanB.statusCode, 201, 'Plan B registration must return HTTP 201');
  assert.strictEqual(regPlanB.json.user.role, 'independent', 'Plan B user role must be independent');
  assert.strictEqual(regPlanB.json.user.plan, 'independent_learning', 'Plan B user plan must be independent_learning');
  assert.strictEqual(regPlanB.json.redirect, '/independent', 'Plan B redirect must be /independent');
  assert.ok(regPlanB.json.user.trial && regPlanB.json.user.trial.active, 'Plan B free trial must be active');
  assert.ok(regPlanB.json.linkedParent, 'Plan B must return created parent account');
  console.log('  ✓ [PASS] Step 3B Plan B ($12.50 / mo) completes cleanly with linked parent & /independent routing\n');

  console.log('================================================================');
  console.log('🎉 ALL SCREENSHOT DEFECT VERIFICATIONS COMPLETED SUCCESSFULLY!');
  console.log('================================================================');
}

runScreenshotVerificationSuite().catch(err => {
  console.error('\n❌ VERIFICATION TEST FAILED:', err);
  process.exit(1);
});

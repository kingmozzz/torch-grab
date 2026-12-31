/**
 * Comprehensive Verification Suite for Independent Learner, Parent Portal,
 * Billing, Security & Real-Time Learning Upgrade
 */

const http = require('http');
const fs = require('fs');

function request(method, pathUrl, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathUrl, 'http://localhost:3030');
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: { ...headers }
    };

    let postData = null;
    if (body) {
      postData = typeof body === 'string' ? body : JSON.stringify(body);
      options.headers['Content-Type'] = 'application/json';
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (e) {}
        resolve({ status: res.statusCode, headers: res.headers, body: json || data });
      });
    });

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${testName}`);
    failed++;
  }
}

async function run() {
  console.log('================================================================');
  console.log('MYRO: INDEPENDENT LEARNER & PARENT SYSTEM VERIFICATION SUITE');
  console.log('================================================================\n');

  // TEST 1: Static UI Verification (index.html & login-select.html)
  console.log('1. Checking Navigation & Portal Select UI...');
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  assert(indexHtml.includes('dropdown-option-school'), 'index.html contains School Student dropdown option');
  assert(indexHtml.includes('dropdown-option-independent'), 'index.html contains Independent Learner dropdown option');
  assert(indexHtml.includes('dropdown-option-parent'), 'index.html contains Parent Account dropdown option');
  assert(indexHtml.includes('3 Options'), 'index.html header shows 3 Options');

  const loginSelectHtml = fs.readFileSync('login-select.html', 'utf8');
  assert(loginSelectHtml.includes('Parent Account Login'), 'login-select.html contains Parent Account Login card');
  assert(loginSelectHtml.includes('Plan B Included'), 'login-select.html displays Plan B Included');
  assert(loginSelectHtml.includes('grid-cols-1 lg:grid-cols-3'), 'login-select.html uses 3-column layout');

  // TEST 2: Independent Learner Registration with Parent Account
  console.log('\n2. Testing Independent Learner Registration with Parent Account...');
  const uniqueId = Date.now();
  const testStudentUser = `indep_${uniqueId}`;
  const testStudentEmail = `student_${uniqueId}@testmyro.africa`;
  const testParentEmail = `parent_${uniqueId}@testmyro.africa`;
  const testParentPassword = 'SecureParent2026!';

  const regRes = await request('POST', '/api/auth/register', {
    firstName: 'Zainab',
    lastName: 'Omondi',
    username: testStudentUser,
    email: testStudentEmail,
    password: 'Password123!',
    accountType: 'independent',
    plan: 'independent_learning',
    parentName: 'Fatuma Omondi',
    parentEmail: testParentEmail,
    parentPassword: testParentPassword,
    termsAccepted: true
  });

  assert(regRes.status === 201 || regRes.status === 200, `Registration responded with ${regRes.status}`);
  assert(regRes.body.user && regRes.body.user.role === 'independent', 'Registered user has role independent');
  const studentToken = regRes.body.token;

  // TEST 3: USD Pricing & 14-Day Free Trial Engine
  console.log('\n3. Testing USD Pricing & 14-Day Free Trial Engine...');
  const trialRes = await request('GET', '/api/trial/status', null, { 'Authorization': `Bearer ${studentToken}` });
  assert(trialRes.status === 200, 'GET /api/trial/status responds 200');
  assert(trialRes.body.priceFormatted === '$12.50 / month', `Price is strictly $12.50 / month USD (got ${trialRes.body.priceFormatted})`);
  assert(!JSON.stringify(trialRes.body).includes('KES'), 'Zero KES references in trial status');
  assert(trialRes.body.daysRemaining !== undefined && trialRes.body.secondsRemaining !== undefined, 'Trial status returns dynamic daysRemaining and secondsRemaining');

  // TEST 4: Parent Login & Educational Oversight
  console.log('\n4. Testing Parent Login & Educational Oversight...');
  const expectedParentUsername = ('parent_' + testStudentUser).substring(0, 24);
  const parentLoginRes = await request('POST', '/api/auth/login', {
    username: expectedParentUsername,
    password: testParentPassword,
    portal: 'parent'
  });
  assert(parentLoginRes.status === 200, 'Parent logged in with separate credentials');
  assert(parentLoginRes.body.user && parentLoginRes.body.user.role === 'parent', 'Parent user role is parent');
  const parentToken = parentLoginRes.body.token;

  const parentDashRes = await request('GET', '/api/parent/dashboard', null, { 'Authorization': `Bearer ${parentToken}` });
  assert(parentDashRes.status === 200, 'GET /api/parent/dashboard responds 200');
  const pDash = parentDashRes.body;
  assert(pDash.linked === true, 'Parent dashboard confirms link is active');
  assert(pDash.linkedStudent.username === testStudentUser, 'Linked student username matches');
  assert(pDash.linkedStudent.quizAccuracy === 0, 'New student quiz accuracy is 0 (unassessed)');
  assert(pDash.linkedStudent.studyTimeMinutes === 0, 'New student initial study time is 0');
  assert(pDash.linkedStudent.studyTimeTodayMinutes === 0, 'Study time today is 0');
  assert(pDash.subjectPerformance && pDash.subjectPerformance.length >= 6, 'Contains 6 CBC subjects');
  assert(pDash.subjectPerformance[0].status === 'Not Assessed Yet', 'Unassessed subject status is "Not Assessed Yet"');

  // TEST 5: Real-Time Incremental Study-Time Tracking & Heartbeat Reconciliation
  console.log('\n5. Testing Real-Time Study-Time Tracking & Heartbeat Reconciliation...');
  // Start study session
  const startSessionRes = await request('POST', '/api/study/session/start', {
    mode: 'independent_revision',
    subjectId: 'maths'
  }, { 'Authorization': `Bearer ${studentToken}` });
  assert(startSessionRes.status === 201 || startSessionRes.status === 200, 'Started active study session');
  const activeSessionId = startSessionRes.body.sessionId;

  // Active session status check
  const activeCheckRes = await request('GET', '/api/study/session/active', null, { 'Authorization': `Bearer ${studentToken}` });
  assert(activeCheckRes.status === 200 && activeCheckRes.body.hasActiveSession, 'Active session check returns hasActiveSession=true');

  // Send 60-second heartbeat
  const hbRes = await request('POST', '/api/study/session/heartbeat', {
    sessionId: activeSessionId,
    elapsedSeconds: 60,
    active: true
  }, { 'Authorization': `Bearer ${studentToken}` });
  assert(hbRes.status === 200, 'Heartbeat accepted with 200');
  assert(hbRes.body.studyTimeTodayMinutes >= 1, `Heartbeat committed 1 full minute (got ${hbRes.body.studyTimeTodayMinutes})`);

  // End session
  const endRes = await request('POST', '/api/study/session/end', {
    sessionId: activeSessionId
  }, { 'Authorization': `Bearer ${studentToken}` });
  assert(endRes.status === 200, 'Session ended successfully');

  // Verify consistency between Home Dashboard and Analytics
  const overviewCheck = await request('GET', '/api/independent/overview', null, { 'Authorization': `Bearer ${studentToken}` });
  const analyticsCheck = await request('GET', '/api/independent/analytics?days=7', null, { 'Authorization': `Bearer ${studentToken}` });

  assert(overviewCheck.status === 200 && analyticsCheck.status === 200, 'Both Overview and Analytics return 200');
  const overviewMinutes = overviewCheck.body.learner.studyTimeTodayMinutes;
  const analyticsMinutes = analyticsCheck.body.dailyActivity.find(d => d.date === new Date().toISOString().split('T')[0])?.minutes || 0;
  assert(overviewMinutes === analyticsMinutes, `Overview today mins (${overviewMinutes}) matches Analytics today mins (${analyticsMinutes})`);
  assert(overviewCheck.body.learner.diagnosticAccuracy === analyticsCheck.body.accuracyPercent, 'Overview accuracy matches Analytics accuracy');

  // Verify Parent Dashboard sees the newly committed study time!
  const parentDashAfterStudy = await request('GET', '/api/parent/dashboard', null, { 'Authorization': `Bearer ${parentToken}` });
  assert(parentDashAfterStudy.body.linkedStudent.studyTimeTodayMinutes >= 1, `Parent dashboard reflects updated study time (${parentDashAfterStudy.body.linkedStudent.studyTimeTodayMinutes} mins)`);

  // TEST 6: Study Planner Dynamic Auto-Plan
  console.log('\n6. Testing Dynamic Study Planner Auto-Plan...');
  const autoPlanRes = await request('POST', '/api/independent/planner/auto-plan', {}, { 'Authorization': `Bearer ${studentToken}` });
  assert(autoPlanRes.status === 200, 'Auto-plan generated 200');
  const todayDateStr = new Date().toISOString().split('T')[0];
  const allTasksUseToday = autoPlanRes.body.tasks.every(t => t.date === todayDateStr);
  assert(allTasksUseToday, `All auto-plan tasks use today's Kenya date (${todayDateStr}) and not hardcoded 2026-10-21`);

  // TEST 7: Trial Cancellation, Session Revocation & Abuse Prevention
  console.log('\n7. Testing Free Trial Cancellation & Abuse Prevention...');
  const cancelRes = await request('POST', '/api/trial/cancel', {}, { 'Authorization': `Bearer ${studentToken}` });
  assert(cancelRes.status === 200, 'POST /api/trial/cancel responds 200');
  assert(cancelRes.body.signedOut === true, 'Cancellation reports signedOut=true');
  assert(cancelRes.body.redirect.includes('trial_cancelled'), 'Redirects to /login?notice=trial_cancelled');

  // Verify session is revoked
  const revokedAccess = await request('GET', '/api/independent/overview', null, { 'Authorization': `Bearer ${studentToken}` });
  assert(revokedAccess.status === 401, 'Revoked session is rejected with 401');

  // Verify Anti-Abuse: cancelled trial email cannot register for another free trial
  const reRegisterRes = await request('POST', '/api/auth/register', {
    firstName: 'Zainab',
    lastName: 'Omondi',
    username: `reuse_${uniqueId}`,
    email: testStudentEmail, // Same email as cancelled account
    password: 'Password123!',
    accountType: 'independent',
    termsAccepted: true
  });
  assert(reRegisterRes.status === 400, 'Re-registration with cancelled trial email is blocked with 400');
  assert(reRegisterRes.body.error && reRegisterRes.body.error.includes('Free trials are limited to one per user'), 'Returns clear trial abuse prevention error');

  console.log('\n================================================================');
  console.log(`VERIFICATION COMPLETE: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error('Test run failed with error:', err);
  process.exit(1);
});

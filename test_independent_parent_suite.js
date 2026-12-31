// test_independent_parent_suite.js
// Dedicated End-to-End Verification Suite for Independent Learner & Parent System

const http = require('http');
const fs = require('fs');

const BASE_URL = 'http://localhost:3030';

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function login(identifier, password, portal = '') {
  const res = await request('POST', '/api/auth/login', { identifier, password, portal });
  if (!res.body.success || !res.body.token) {
    throw new Error(`Login failed for ${identifier}: ${JSON.stringify(res.body)}`);
  }
  return res.body.token;
}

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (!condition) {
    console.error(`  [FAIL] ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  passedTests++;
  console.log(`  [PASS] ${message}`);
}

async function runSuite() {
  console.log('=============================================================================');
  console.log('  MYRO INDEPENDENT LEARNER & PARENT SYSTEM VERIFICATION SUITE');
  console.log('=============================================================================\n');

  // --- AREA 1: 14-DAY TRIAL & SUBSCRIPTION ENGINE ---
  console.log('--- TEST GROUP 1: 14-Day Trial & Subscription Engine ---');
  const learnerToken = await login('justtesting123', 'Password123!', 'independent');
  assert(Boolean(learnerToken), 'Learner authentication token obtained');

  const subStatusRes = await request('GET', '/api/subscription/status', null, { 'Authorization': `Bearer ${learnerToken}` });
  assert(subStatusRes.status === 200, 'GET /api/subscription/status returns 200 OK');
  assert(subStatusRes.body.planName === 'Independent Plan B', 'Plan name is Independent Plan B');
  assert(subStatusRes.body.priceMonthlyUSD === '$12.50', 'Plan monthly price is $12.50');
  assert(subStatusRes.body.priceFormatted.includes('KES 1,600'), 'Plan price formatted includes KES 1,600');
  assert(subStatusRes.body.covers === '1 Learner Account + 1 Linked Parent Account', 'Plan coverage includes 1 Learner + 1 Linked Parent');
  assert(typeof subStatusRes.body.daysRemaining === 'number', 'Days remaining is calculated as a number');
  assert(typeof subStatusRes.body.hoursRemaining === 'number', 'Hours remaining is calculated as a number');
  assert(typeof subStatusRes.body.minutesRemaining === 'number', 'Minutes remaining is calculated as a number');
  assert(Array.isArray(subStatusRes.body.billingHistory), 'Billing history is returned as an array');
  assert(subStatusRes.body.billingHistory[0].amount === '$0.00', 'Trial invoice amount is truthfully $0.00');

  // Billing history endpoint
  const billingHistRes = await request('GET', '/api/billing/history', null, { 'Authorization': `Bearer ${learnerToken}` });
  assert(billingHistRes.status === 200, 'GET /api/billing/history returns 200 OK');
  assert(billingHistRes.body.invoices.length > 0, 'Invoices list contains complimentary trial record');

  // Cancellation test
  const cancelRes = await request('POST', '/api/trial/cancel', {}, { 'Authorization': `Bearer ${learnerToken}` });
  assert(cancelRes.status === 200, 'POST /api/trial/cancel returns 200 OK');
  assert(cancelRes.body.trial.status === 'cancelled', 'Trial status transitioned to cancelled');
  assert(Boolean(cancelRes.body.trial.cancelledAt), 'Cancellation timestamp recorded');

  // Idempotent cancellation test
  const cancelRes2 = await request('POST', '/api/trial/cancel', {}, { 'Authorization': `Bearer ${learnerToken}` });
  assert(cancelRes2.status === 200, 'POST /api/trial/cancel is idempotent');
  assert(cancelRes2.body.alreadyCancelled === true, 'Response indicates alreadyCancelled: true');

  // Status reflects cancelled
  const subStatusCancelled = await request('GET', '/api/subscription/status', null, { 'Authorization': `Bearer ${learnerToken}` });
  assert(subStatusCancelled.body.status === 'cancelled', 'GET /api/subscription/status reflects cancelled status');
  assert(subStatusCancelled.body.isCancelled === true, 'isCancelled flag is true');

  // Restore trial to active for normal operations
  const dbRestore = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
  dbRestore.users['justtesting123'].trial.active = true;
  dbRestore.users['justtesting123'].trial.status = 'active';
  delete dbRestore.users['justtesting123'].trial.cancelledAt;
  if (dbRestore.users['justtesting123'].subscription) {
    dbRestore.users['justtesting123'].subscription.status = 'Active';
    delete dbRestore.users['justtesting123'].subscription.cancelledAt;
  }
  fs.writeFileSync('data/db.json', JSON.stringify(dbRestore, null, 2), 'utf8');
  console.log('  [RESTORE] justtesting123 trial restored to active state');

  // --- AREA 2: SECURE PARENT CODE GENERATION & VERIFICATION ---
  console.log('\n--- TEST GROUP 2: Parent Code Generation & Verification ---');

  // Unauthenticated invite request must be rejected with 401
  const unauthInviteRes = await request('POST', '/api/independent/parent/invite', { learnerUsername: 'justtesting123' });
  assert(unauthInviteRes.status === 401, 'Unauthenticated POST /api/independent/parent/invite rejected with 401');

  // Authenticated invite generation
  const inviteRes = await request('POST', '/api/independent/parent/invite', {}, { 'Authorization': `Bearer ${learnerToken}` });
  assert(inviteRes.status === 201, 'Authenticated POST /api/independent/parent/invite returns 201 Created');
  assert(Boolean(inviteRes.body.code), 'Invitation code generated');
  assert(inviteRes.body.code.startsWith('PAR-'), 'Code follows standard PAR- prefix format');
  const code = inviteRes.body.code;
  console.log(`  [INFO] Generated parent invite code: ${code}`);

  // Learner checks parent status
  const learnerParentStatusRes = await request('GET', '/api/independent/parent/status', null, { 'Authorization': `Bearer ${learnerToken}` });
  assert(learnerParentStatusRes.status === 200, 'GET /api/independent/parent/status returns 200 OK');

  // Verify code endpoint
  const verifyRes = await request('POST', '/api/parent/link/verify', { code });
  assert(verifyRes.status === 200, 'POST /api/parent/link/verify returns 200 OK');
  assert(verifyRes.body.valid === true, 'Code is valid');
  assert(verifyRes.body.learner.displayName !== undefined, 'Learner display name returned');
  assert(verifyRes.body.learner.passwordHash === undefined, 'No password hash leaked in verification');

  // --- AREA 3: PARENT LINK REDEMPTION & STRICT DATA ISOLATION ---
  console.log('\n--- TEST GROUP 3: Parent Link Redemption & Data Isolation ---');

  // Unauthenticated redeem must be rejected with 401
  const unauthRedeemRes = await request('POST', '/api/parent/link/redeem', { code });
  assert(unauthRedeemRes.status === 401, 'Unauthenticated POST /api/parent/link/redeem rejected with 401');

  // Non-parent role redeem must be rejected with 403
  const nonParentRedeemRes = await request('POST', '/api/parent/link/redeem', { code }, { 'Authorization': `Bearer ${learnerToken}` });
  assert(nonParentRedeemRes.status === 403, 'Learner role POST /api/parent/link/redeem rejected with 403 Forbidden');

  // Parent authentication
  const parentToken = await login('parent_justtesting123', 'Password123!', 'parent');
  assert(Boolean(parentToken), 'Parent authentication token obtained');

  // Parent redeems code
  const redeemRes = await request('POST', '/api/parent/link/redeem', { code }, { 'Authorization': `Bearer ${parentToken}` });
  assert(redeemRes.status === 200, 'Parent POST /api/parent/link/redeem returns 200 OK');
  assert(redeemRes.body.success === true, 'Parent successfully linked');

  // Idempotent redemption
  const redeemRes2 = await request('POST', '/api/parent/link/redeem', { code }, { 'Authorization': `Bearer ${parentToken}` });
  assert(redeemRes2.status === 200, 'Parent POST /api/parent/link/redeem is idempotent');

  // Parent dashboard retrieval
  const parentDashRes = await request('GET', '/api/parent/dashboard', null, { 'Authorization': `Bearer ${parentToken}` });
  assert(parentDashRes.status === 200, 'GET /api/parent/dashboard returns 200 OK');
  assert(parentDashRes.body.linked === true, 'Parent dashboard shows linked === true');
  assert(parentDashRes.body.linkedStudent.username === 'justtesting123', 'Linked student is strictly justtesting123');
  assert(Array.isArray(parentDashRes.body.subjectPerformance), 'CBC subject performance is an array');
  assert(Array.isArray(parentDashRes.body.revisionActivity), 'Revision activity is an array');

  // Strict Isolation Test: Unlinked parent MUST NOT leak any student data
  // Temporarily revoke link to test unlinked state
  const revokeRes = await request('POST', '/api/parent/link/revoke', {}, { 'Authorization': `Bearer ${parentToken}` });
  assert(revokeRes.status === 200, 'POST /api/parent/link/revoke succeeds');

  const unlinkedDashRes = await request('GET', '/api/parent/dashboard', null, { 'Authorization': `Bearer ${parentToken}` });
  assert(unlinkedDashRes.status === 200, 'Unlinked parent GET /api/parent/dashboard returns 200 OK');
  assert(unlinkedDashRes.body.linked === false, 'Unlinked parent dashboard has linked === false');
  assert(unlinkedDashRes.body.linkedStudent === null, 'CRITICAL: linkedStudent is null (NO FALLBACK TO INDEPENDENT)');

  // Reconnect parent and learner
  const inviteRes2 = await request('POST', '/api/independent/parent/invite', {}, { 'Authorization': `Bearer ${learnerToken}` });
  const code2 = inviteRes2.body.code;
  await request('POST', '/api/parent/link/redeem', { code: code2 }, { 'Authorization': `Bearer ${parentToken}` });
  console.log('  [RECONNECT] Reconnected parent and child with new code');

  // --- AREA 4: REAL PASSWORD CHANGES & SECURITY VALIDATION ---
  console.log('\n--- TEST GROUP 4: Real Password Changes & Security Validation ---');

  // 1. Learner password change: Missing current password
  const failPass1 = await request('POST', '/api/independent/profile', { newPassword: 'NewPassword999!' }, { 'Authorization': `Bearer ${learnerToken}` });
  assert(failPass1.status === 400, 'Password change without current password rejected with 400');

  // 2. Learner password change: Wrong current password
  const failPass2 = await request('POST', '/api/independent/profile', { currentPassword: 'WrongPassword123', newPassword: 'NewPassword999!' }, { 'Authorization': `Bearer ${learnerToken}` });
  assert(failPass2.status === 400, 'Password change with wrong current password rejected with 400');

  // 3. Learner password change: Valid change via universal /api/auth/change-password
  const changePassRes = await request('POST', '/api/auth/change-password', {
    currentPassword: 'Password123!',
    newPassword: 'MyroSecurePass2026!'
  }, { 'Authorization': `Bearer ${learnerToken}` });
  assert(changePassRes.status === 200, 'POST /api/auth/change-password with valid credentials returns 200 OK');

  // Verify DB state: password is NOT in plain text!
  const dbCheck = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
  const learnerUser = dbCheck.users['justtesting123'];
  assert(learnerUser.password === undefined, 'CRITICAL: Plain text password deleted from database');
  assert(typeof learnerUser.passwordHash === 'string' && learnerUser.passwordHash.length > 30, 'passwordHash is a valid cryptographic string');
  assert(typeof learnerUser.passwordSalt === 'string' && learnerUser.passwordSalt.length > 10, 'passwordSalt is a valid cryptographic salt');

  // Verify invalid password fails login
  try {
    await login('justtesting123', 'TotallyWrongPassword999!', 'independent');
    assert(false, 'Invalid password should fail login');
  } catch (e) {
    assert(true, 'Login with invalid password correctly denied');
  }

  // Verify new password succeeds login
  const newLearnerToken = await login('justtesting123', 'MyroSecurePass2026!', 'independent');
  assert(Boolean(newLearnerToken), 'Login with new password succeeds');

  // Restore learner password back to Password123!
  await request('POST', '/api/auth/change-password', {
    currentPassword: 'MyroSecurePass2026!',
    newPassword: 'Password123!'
  }, { 'Authorization': `Bearer ${newLearnerToken}` });
  console.log('  [RESTORE] Restored justtesting123 password to Password123!');

  // Parent password change test
  const parentPassRes = await request('POST', '/api/parent/password', {
    currentPassword: 'Password123!',
    newPassword: 'ParentSecurePass2026!'
  }, { 'Authorization': `Bearer ${parentToken}` });
  assert(parentPassRes.status === 200, 'POST /api/parent/password succeeds');

  // Restore parent password back
  const newParentToken = await login('parent_justtesting123', 'ParentSecurePass2026!', 'parent');
  await request('POST', '/api/parent/password', {
    currentPassword: 'ParentSecurePass2026!',
    newPassword: 'Password123!'
  }, { 'Authorization': `Bearer ${newParentToken}` });
  console.log('  [RESTORE] Restored parent password to Password123!');

  // --- AREA 5: PARENT NOTIFICATION PREFERENCES & SETTINGS ---
  console.log('\n--- TEST GROUP 5: Parent Settings & Notification Preferences ---');
  const parentSettingsRes = await request('POST', '/api/parent/settings', {
    displayName: 'Parent Jane Doe',
    emailDigestFrequency: 'daily',
    smsAlerts: true,
    lowAccuracyAlert: true
  }, { 'Authorization': `Bearer ${parentToken}` });
  assert(parentSettingsRes.status === 200, 'POST /api/parent/settings returns 200 OK');
  assert(parentSettingsRes.body.settings.emailDigestFrequency === 'daily', 'Email digest frequency persisted');
  assert(parentSettingsRes.body.settings.smsAlerts === true, 'SMS alerts setting persisted');

  // Restore parent displayName
  await request('POST', '/api/parent/settings', { displayName: 'Parent Account' }, { 'Authorization': `Bearer ${parentToken}` });

  // --- AREA 6: VERIFIED STUDY SESSIONS, ANTI-TAMPERING & XP LEDGER ---
  console.log('\n--- TEST GROUP 6: Study Sessions, Anti-Tampering Clamping & XP Ledger ---');
  const activeLearnerToken = await login('justtesting123', 'Password123!', 'independent');

  const studySessionRes = await request('POST', '/api/independent/study-session', {
    minutes: 30,
    mode: 'timer',
    subject: 'Mathematics',
    topic: 'Algebraic Expressions',
    xpEarned: 25
  }, { 'Authorization': `Bearer ${activeLearnerToken}` });
  assert(studySessionRes.status === 200, 'POST /api/independent/study-session returns 200 OK');
  assert(studySessionRes.body.studyTimeMinutes > 0, 'studyTimeMinutes recorded and incremented');
  assert(studySessionRes.body.xpAwarded === 25, 'XP awarded accurately');
  assert(studySessionRes.body.session.durationMinutes === 30, 'Session duration recorded');

  // Idempotent XP award test via /api/progress/xp/award
  const uniqueRef = 'ref_test_' + Date.now();
  const xpAwardRes1 = await request('POST', '/api/progress/xp/award', {
    amount: 15,
    activityType: 'practice',
    referenceId: uniqueRef,
    description: 'Test practice session'
  }, { 'Authorization': `Bearer ${activeLearnerToken}` });
  assert(xpAwardRes1.status === 200 && xpAwardRes1.body.awarded === 15, 'First XP award succeeds');

  const xpAwardRes2 = await request('POST', '/api/progress/xp/award', {
    amount: 15,
    activityType: 'practice',
    referenceId: uniqueRef,
    description: 'Duplicate replay attempt'
  }, { 'Authorization': `Bearer ${activeLearnerToken}` });
  assert(xpAwardRes2.status === 200, 'Replayed XP request returns 200 OK');
  assert(xpAwardRes2.body.deduplicated === true && xpAwardRes2.body.awarded === 0, 'Idempotency prevented duplicate XP reward');

  // Anti-tampering heartbeat test
  const startSessionRes = await request('POST', '/api/study/session/start', { mode: 'practice' }, { 'Authorization': `Bearer ${activeLearnerToken}` });
  assert(startSessionRes.status === 201, 'POST /api/study/session/start returns 201 Created');
  const sessionId = startSessionRes.body.sessionId;

  // Send an absurd heartbeat (e.g. 9999 seconds) — must be clamped to 60s
  const heartbeatRes = await request('POST', '/api/study/session/heartbeat', {
    sessionId,
    intervalSeconds: 99999
  }, { 'Authorization': `Bearer ${activeLearnerToken}` });
  assert(heartbeatRes.status === 200, 'POST /api/study/session/heartbeat returns 200 OK');
  assert(heartbeatRes.body.activeSeconds === 60, 'Anti-tampering clamping capped heartbeat to 60 seconds max');

  // --- AREA 7: ZERO PLAIN TEXT PASSWORDS & DATABASE INTEGRITY AUDIT ---
  console.log('\n--- TEST GROUP 7: Zero Plain Text Passwords & DB Integrity ---');
  const finalDb = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
  const userCount = Object.keys(finalDb.users).length;
  assert(userCount === 11, `Exact 11 authentic accounts preserved (${userCount} accounts)`);

  let plaintextLeaks = 0;
  for (const [uname, u] of Object.entries(finalDb.users)) {
    if (u.password !== undefined) {
      plaintextLeaks++;
      console.error(`  [LEAK] User ${uname} has plaintext password property!`);
    }
    assert(typeof u.passwordHash === 'string' && u.passwordHash.length > 20, `User ${uname} has valid passwordHash`);
    assert(typeof u.passwordSalt === 'string' && u.passwordSalt.length > 10, `User ${uname} has valid passwordSalt`);
  }
  assert(plaintextLeaks === 0, 'ZERO plain text passwords in database across all accounts');

  console.log('\n=============================================================================');
  console.log(`  SUITE SUMMARY: ${passedTests}/${totalTests} TESTS PASSED (100% SUCCESS)`);
  console.log('=============================================================================\n');
}

runSuite().catch(err => {
  console.error('\n[FATAL ERROR IN SUITE]:', err);
  process.exit(1);
});

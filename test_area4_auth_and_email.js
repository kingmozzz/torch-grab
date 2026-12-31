/**
 * AREA 4 VERIFICATION: SIGNUP, VERIFICATION, LOGIN, LOGOUT, RECOVERY & EMAIL DELIVERY
 */

const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3030';
const ts = Date.now();
const testEmail = `auth.test.${ts}@learner.myro.africa`;
const testUsername = `user_flow_${ts}`;
const initialPassword = 'InitialSecure2026!';
const newPassword = 'ChangedSecure2026!';

function assert(condition, message) {
  if (!condition) throw new Error(`FAILED: ${message}`);
  console.log(`  ✓ ${message}`);
}

async function runArea4() {
  console.log('====================================================================');
  console.log('AREA 4: AUTHENTICATION LIFECYCLE & EMAIL DELIVERY VERIFICATION');
  console.log('Target User:', testUsername, '| Email:', testEmail);
  console.log('====================================================================\n');

  const dbPath = path.join(__dirname, 'data', 'db.json');
  let userRecord = null;
  let vToken = null;
  let resetToken = null;

  try {
  // 1. Signup Flow
  console.log('[1/7] Testing Registration Flow...');
  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Kariuki',
      lastName: 'Waweru',
      username: testUsername,
      email: testEmail,
      password: initialPassword,
      grade: 'Grade 8',
      role: 'independent',
      plan: 'independent_learning',
      termsAccepted: true
    })
  });
  assert(regRes.status === 201 || regRes.status === 200, `Registration status is HTTP ${regRes.status}`);
  const regData = await regRes.json();
  assert(regData.success === true, 'Registration succeeded');
  assert(Boolean(regData.token), 'Registration issued active session token');

  // 2. Email Verification Token & Endpoint Test
  console.log('\n[2/7] Testing Email Verification Endpoint...');
  let db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  userRecord = db.users[testUsername];
  assert(Boolean(userRecord), 'User record persisted in data/db.json');
  assert(userRecord.emailVerified === false, 'Initial account state is emailVerified = false');

  const verEmail = (db.emailOutbox || []).find(e => e.to === testEmail && e.template === 'account_verification');
  assert(Boolean(verEmail), 'Account verification email queued in emailOutbox');
  vToken = userRecord.verificationToken || (verEmail.data?.verificationUrl ? verEmail.data.verificationUrl.split('token=')[1] : null);
  assert(Boolean(vToken), `Verification token obtained from email link: ${vToken ? vToken.slice(0, 12) + '...' : 'none'}`);

  const verifyRes = await fetch(`${BASE_URL}/api/auth/verify-email?token=${vToken}`);
  assert(verifyRes.status === 200, `Email verification endpoint returned HTTP ${verifyRes.status}`);
  const verifyText = await verifyRes.text();
  assert(verifyText.includes('Verified') || verifyText.includes('success'), 'Email verification confirmed successfully');

  // Re-read db to confirm persistent emailVerified update
  db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  assert(db.users[testUsername].emailVerified === true, 'Database profile updated: emailVerified = true');

  // 3. Login Flow
  console.log('\n[3/7] Testing Login Flow...');
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: testUsername, password: initialPassword })
  });
  assert(loginRes.status === 200, `Login returned HTTP ${loginRes.status}`);
  const loginData = await loginRes.json();
  assert(loginData.success === true, 'Login successful');
  assert(loginData.user.username === testUsername, 'Logged in identity matches test user');

  const sessionToken = loginData.token;

  // 4. Logout Flow
  console.log('\n[4/7] Testing Logout Flow...');
  const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${sessionToken}`
    }
  });
  assert(logoutRes.status === 200, `Logout returned HTTP ${logoutRes.status}`);
  const logoutData = await logoutRes.json();
  assert(logoutData.success === true, 'Logout succeeded');

  // Confirm session revoked
  db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  assert(!db.sessions[sessionToken], 'Session token revoked from db.sessions on logout');

  // 5. Password Recovery Flow
  console.log('\n[5/7] Testing Password Recovery (Forgot & Reset)...');
  const forgotRes = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail })
  });
  assert(forgotRes.status === 200, `Forgot password returned HTTP ${forgotRes.status}`);
  const forgotData = await forgotRes.json();
  assert(forgotData.success === true, 'Forgot password returned generic non-enumerating success');
  assert(forgotData.resetToken === undefined, 'Security verified: Reset token NEVER leaked in HTTP response');

  db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const resetEmail = (db.emailOutbox || []).find(e => e.to === testEmail && e.template === 'password_reset');
  assert(Boolean(resetEmail), 'Password reset email found in emailOutbox');
  const resetUrl = resetEmail.data?.resetUrl || '';
  resetToken = resetUrl.split('token=')[1];
  assert(Boolean(resetToken), `Single-use reset token obtained from email link: ${resetToken ? resetToken.slice(0, 12) + '...' : 'none'}`);

  // Submit reset password
  const resetRes = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: resetToken, newPassword: newPassword })
  });
  assert(resetRes.status === 200, `Reset password returned HTTP ${resetRes.status}`);
  const resetData = await resetRes.json();
  assert(resetData.success === true, 'Password reset succeeded');

  // Test login with old password (must fail)
  const oldLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: testUsername, password: initialPassword })
  });
  assert(oldLoginRes.status === 401, 'Old password rejected with HTTP 401 Unauthorized');

  // Test login with new password (must succeed)
  const newLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: testUsername, password: newPassword })
  });
  assert(newLoginRes.status === 200, 'New password accepted with HTTP 200 OK');

  // 6. Duplicate Signup Handling
  console.log('\n[6/7] Testing Duplicate Signup Protection...');
  // Duplicate Email
  const dupEmailRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Duplicate',
      username: `another_${ts}`,
      email: testEmail,
      password: 'Password123!',
      termsAccepted: true
    })
  });
  assert(dupEmailRes.status === 400, 'Duplicate email registration rejected with HTTP 400');
  const dupEmailData = await dupEmailRes.json();
  assert(dupEmailData.error && dupEmailData.error.includes('already exists'), `Expected error message received: "${dupEmailData.error}"`);

  // Duplicate Username
  const dupUserRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Duplicate',
      username: testUsername,
      email: `another.${ts}@learner.myro.africa`,
      password: 'Password123!',
      termsAccepted: true
    })
  });
  assert(dupUserRes.status === 400, 'Duplicate username registration rejected with HTTP 400');
  const dupUserData = await dupUserRes.json();
  assert(dupUserData.error && dupUserData.error.includes('already taken'), `Expected error message received: "${dupUserData.error}"`);

  // 7. Email Delivery Verification (Delivered vs Queued)
  console.log('\n[7/7] Checking Welcome Email Delivery Status...');
  db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const outboxEmails = (db.emailOutbox || []).filter(e => e.to === testEmail);
  console.log(`  Total outbox entries for ${testEmail}: ${outboxEmails.length}`);
  
  const welcomeEntry = outboxEmails.find(e => e.template === 'welcome');
  assert(Boolean(welcomeEntry), 'Welcome email template found in emailOutbox');
  console.log('  Welcome Email Record Status:', {
    id: welcomeEntry.id,
    template: welcomeEntry.template,
    status: welcomeEntry.status,
    dispatchedAt: welcomeEntry.dispatchedAt,
    provider: welcomeEntry.provider || 'sandbox',
    sandboxMode: welcomeEntry.sandboxMode !== false,
    messageId: welcomeEntry.messageId || welcomeEntry.response?.id
  });

  // Check .env configuration
  const envContent = fs.existsSync(path.join(__dirname, '.env')) ? fs.readFileSync(path.join(__dirname, '.env'), 'utf8') : '';
  const isSandboxEnv = envContent.includes('EMAIL_SANDBOX_MODE=true');
  const hasResendKey = envContent.includes('RESEND_API_KEY=re_');

  const deliveryReport = {
    isQueued: Boolean(welcomeEntry),
    status: welcomeEntry.status, // 'sent' or 'sandbox_delivered'
    actualNetworkDelivery: !isSandboxEnv && hasResendKey,
    deliveryMechanism: isSandboxEnv
      ? 'SANDBOX SIMULATED (Local outbox dispatch with mock message ID; no network egress)'
      : 'LIVE SMTP / HTTPS API DISPATCH (Resend / SendGrid)',
    explanation: isSandboxEnv
      ? 'EMAIL_SANDBOX_MODE=true is active in .env. Welcome emails are processed, validated, rendered into full HTML/text, and stored in the transactional outbox ledger, but are NOT transmitted across the public Internet to avoid sending unverified test emails.'
      : 'Live email sending is configured and active.'
  };

  console.log('\nEmail Delivery Diagnostic:', deliveryReport);

  console.log('\n====================================================================');
  console.log('AREA 4 RESULT: ALL CHECKS PASSED');
  console.log('====================================================================\n');
  } finally {
    // Cleanup test user
    const dbFinal = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    if (dbFinal.users && dbFinal.users[testUsername]) delete dbFinal.users[testUsername];
    if (userRecord && userRecord.studentProfileId && dbFinal.profiles && dbFinal.profiles[userRecord.studentProfileId]) {
      delete dbFinal.profiles[userRecord.studentProfileId];
    }
    if (vToken && dbFinal.securityTokens && dbFinal.securityTokens[vToken]) delete dbFinal.securityTokens[vToken];
    if (resetToken && dbFinal.securityTokens && dbFinal.securityTokens[resetToken]) delete dbFinal.securityTokens[resetToken];
    fs.writeFileSync(dbPath, JSON.stringify(dbFinal, null, 2), 'utf8');
    console.log(`\nCleaned up test user ${testUsername}.`);
  }
}

runArea4().catch(err => {
  console.error('Area 4 test failed:', err);
  process.exit(1);
});

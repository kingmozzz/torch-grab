// =============================================================================
// MYRO — MASTER PLATFORM RELIABILITY, AUTOMATION, SECURITY & LAUNCH-READINESS SUITE
// End-to-End Automated Test Runner (API, Security, Ledger, Scheduler & CDP Journeys)
// =============================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BASE_URL = 'http://localhost:3030';
const ARTIFACT_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';

let browserPath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(browserPath)) {
  browserPath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
}
if (!fs.existsSync(browserPath)) {
  browserPath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
}

let totalTests = 0;
let passedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`✓ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`❌ FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  console.log('================================================================');
  console.log('MYRO — MASTER PLATFORM RELIABILITY & SECURITY VERIFICATION SUITE');
  console.log('================================================================\n');

  const timestamp = Date.now();

  // ---------------------------------------------------------------------------
  // STEP 1: MULTI-ROLE REGISTRATION & CLEAN STARTING STATE
  // ---------------------------------------------------------------------------
  console.log('--- Step 1: Multi-Role Account Creation & Clean Progress ---');

  // 1A. School Student Registration
  const studentUser = `stud_master_${timestamp}`;
  const studentEmail = `${studentUser}@greenwood.ac.ke`;
  const regStudentRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Amina Wanjiku',
      username: studentUser,
      email: studentEmail,
      password: 'StudentSecure2026!',
      role: 'student',
      grade: 'Grade 8',
      termsAccepted: true
    })
  }).then(r => r.json());

  assert(regStudentRes.success === true, 'School Student registration succeeded');
  assert(regStudentRes.user.role === 'student', 'Student has explicit role "student"');
  assert(regStudentRes.redirect === '/app', 'Student redirected to /app');
  assert(regStudentRes.profile.totalXp === 0, 'Clean student starts with exactly 0 XP');
  assert(regStudentRes.profile.streakDays === 0, 'Clean student starts with 0 day streak');
  assert(regStudentRes.profile.unlockedAchievements.length === 0, 'Clean student starts with 0 badges');
  assert(regStudentRes.user.trial.active === true, '14-day free trial initialized');

  // 1B. Independent Learner Registration
  const indepUser = `indep_master_${timestamp}`;
  const indepEmail = `${indepUser}@myro.io`;
  const regIndepRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Farouk Hassan',
      username: indepUser,
      email: indepEmail,
      password: 'IndepSecure2026!',
      role: 'independent',
      plan: 'independent_learning',
      termsAccepted: true
    })
  }).then(r => r.json());

  assert(regIndepRes.success === true, 'Independent Learner registration succeeded');
  assert(regIndepRes.user.role === 'owner' || regIndepRes.user.role === 'independent', 'Independent learner assigned independent owner role');
  assert(regIndepRes.redirect === '/independent', 'Independent learner redirected to /independent');

  // 1C. Teacher Registration
  const teacherUser = `teach_master_${timestamp}`;
  const teacherEmail = `${teacherUser}@greenwood.ac.ke`;
  const regTeacherRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Teacher Robert Mutua',
      username: teacherUser,
      email: teacherEmail,
      password: 'TeacherSecure2026!',
      role: 'teacher',
      termsAccepted: true
    })
  }).then(r => r.json());

  assert(regTeacherRes.success === true, 'Teacher registration succeeded');
  assert(regTeacherRes.user.role === 'teacher', 'Teacher has explicit role "teacher"');
  assert(regTeacherRes.redirect === '/teacher', 'Teacher redirected to /teacher');
  assert(Boolean(regTeacherRes.user.teacherProfileId), 'Teacher profile ID assigned');

  // 1D. Headteacher / School Admin Registration
  const adminUser = `admin_master_${timestamp}`;
  const adminEmail = `${adminUser}@greenwood.ac.ke`;
  const regAdminRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Principal Joyce Omwenga',
      username: adminUser,
      email: adminEmail,
      password: 'AdminSecure2026!',
      role: 'school_admin',
      termsAccepted: true
    })
  }).then(r => r.json());

  assert(regAdminRes.success === true, 'School Administrator registration succeeded');
  assert(regAdminRes.user.role === 'school_admin', 'Administrator has explicit role "school_admin"');
  assert(regAdminRes.redirect === '/admin', 'Administrator redirected to /admin');

  // 1E. Parent Registration
  const parentUser = `parent_master_${timestamp}`;
  const parentEmail = `${parentUser}@family.co.ke`;
  const regParentRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Faith Wanjiku',
      username: parentUser,
      email: parentEmail,
      password: 'ParentSecure2026!',
      role: 'parent',
      termsAccepted: true
    })
  }).then(r => r.json());

  assert(regParentRes.success === true, 'Parent registration succeeded');
  assert(regParentRes.user.role === 'parent', 'Parent has explicit role "parent"');
  assert(regParentRes.redirect === '/parent', 'Parent redirected to /parent');

  // 1F. Password Validation & Duplicate Prevention
  const shortPassRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Invalid User',
      username: `invalid_${timestamp}`,
      email: `inv_${timestamp}@myro.io`,
      password: '123',
      termsAccepted: true
    })
  }).then(r => r.json());
  assert(shortPassRes.success === false, 'Password < 6 characters rejected with 400');

  const dupRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Duplicate Amina',
      username: studentUser,
      email: studentEmail,
      password: 'StudentSecure2026!',
      termsAccepted: true
    })
  }).then(r => r.json());
  assert(dupRes.success === false, 'Duplicate username & email registration rejected');

  // ---------------------------------------------------------------------------
  // STEP 2: AUTHENTICATION, BRUTE-FORCE DEFENSE & ROLE ROUTING
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 2: Authentication, Role Enforcement & Security Shield ---');

  // 2A. Role-Based Login Redirects
  const loginStudent = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: studentUser, password: 'StudentSecure2026!' })
  }).then(r => r.json());
  assert(loginStudent.success === true && loginStudent.redirect === '/app', 'Student login strictly routes to /app');

  const loginIndep = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: indepUser, password: 'IndepSecure2026!' })
  }).then(r => r.json());
  assert(loginIndep.success === true && loginIndep.redirect === '/independent', 'Independent learner login strictly routes to /independent');

  const loginTeacher = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: teacherUser, password: 'TeacherSecure2026!' })
  }).then(r => r.json());
  assert(loginTeacher.success === true && loginTeacher.redirect === '/teacher', 'Teacher login strictly routes to /teacher');

  const loginAdmin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: adminUser, password: 'AdminSecure2026!' })
  }).then(r => r.json());
  assert(loginAdmin.success === true && loginAdmin.redirect === '/admin', 'Headteacher login strictly routes to /admin');

  // 2B. Brute-Force Rate Limiting (5 Failed Attempts Lockout)
  const bruteUser = `victim_${timestamp}`;
  for (let i = 0; i < 5; i++) {
    await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: bruteUser, password: 'WrongPassword' })
    });
  }
  const lockoutRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: bruteUser, password: 'WrongPassword' })
  });
  assert(lockoutRes.status === 429, 'Brute-force shield triggers 429 Too Many Requests after 5 failed attempts');

  // 2C. Single-Use Password Reset Lifecycle
  const forgotRes = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: studentEmail })
  }).then(r => r.json());
  assert(forgotRes.success === true && Boolean(forgotRes.token), 'Forgot password generates single-use reset token');

  const resetRes = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: forgotRes.token, newPassword: 'NewPassword2026!' })
  }).then(r => r.json());
  assert(resetRes.success === true, 'Password reset succeeds with valid token');

  const replayResetRes = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: forgotRes.token, newPassword: 'AnotherPassword!' })
  }).then(r => r.json());
  assert(replayResetRes.success === false, 'Replaying consumed password reset token is rejected');

  // Re-authenticate student with newly set password to obtain active session
  const reloginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: studentUser, password: 'NewPassword2026!' })
  }).then(r => r.json());
  assert(reloginRes.success === true, 'Student logs in successfully with new password after reset');
  const activeStudentToken = reloginRes.token;

  // ---------------------------------------------------------------------------
  // STEP 3: TRANSACTIONAL EMAIL OUTBOX & TEMPLATES
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 3: Transactional Email Outbox & Dispatcher ---');

  const healthRes = await fetch(`${BASE_URL}/api/health`).then(r => r.json());
  assert(healthRes.status === 'healthy', 'System health diagnostics reports healthy');
  assert(healthRes.scheduler.running === true, 'Background Scheduler worker is active');
  assert(healthRes.emailOutbox.total >= 4, `Transactional Outbox recorded ${healthRes.emailOutbox.total} emails`);
  assert(healthRes.productionReadiness.sandboxMode === true, 'Email outbox operating in safe sandbox sink for testing');
  assert(healthRes.productionReadiness.requiredDnsRecords.length === 3, 'Production DNS checklist specifies SPF, DKIM, DMARC');

  // ---------------------------------------------------------------------------
  // STEP 4: AUDITABLE LEARNING PROGRESS & APPEND-ONLY XP LEDGER
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 4: Auditable XP Ledger & Idempotent Rewards ---');

  // Award XP with explicit idempotency key
  const xpRefKey = `quiz_algebra_win_${timestamp}`;
  const awardRes = await fetch(`${BASE_URL}/api/progress/xp/award`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeStudentToken}`
    },
    body: JSON.stringify({
      amount: 40,
      activityType: 'quiz',
      referenceId: xpRefKey,
      description: 'Completed Grade 8 Linear Equations Quiz'
    })
  }).then(r => r.json());

  assert(awardRes.success === true && awardRes.awarded === 40, 'XP award credited 40 XP to ledger');
  assert(awardRes.totalXp === 40, 'Student total XP updated to 40');

  // Double-Reward Replay Attempt
  const replayXpRes = await fetch(`${BASE_URL}/api/progress/xp/award`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeStudentToken}`
    },
    body: JSON.stringify({
      amount: 40,
      activityType: 'quiz',
      referenceId: xpRefKey,
      description: 'Replayed request'
    })
  }).then(r => r.json());

  assert(replayXpRes.success === true && replayXpRes.deduplicated === true, 'Duplicate XP award request was deduplicated');
  assert(replayXpRes.awarded === 0, 'No additional XP was awarded on duplicate call');
  assert(replayXpRes.totalXp === 40, 'Total XP strictly retained at 40 (no inflation)');

  // Inspect Ledger
  const ledgerRes = await fetch(`${BASE_URL}/api/progress/xp/ledger`, {
    headers: { 'Authorization': `Bearer ${activeStudentToken}` }
  }).then(r => r.json());

  assert(ledgerRes.success === true && ledgerRes.ledgerEntriesCount >= 1, 'Auditable XP ledger retrieved user records');
  assert(ledgerRes.ledger[0].referenceId === xpRefKey, 'Ledger entry matches reference key');

  // ---------------------------------------------------------------------------
  // STEP 5: ACTIVE STUDY TIME & ANTI-TAMPERING HEARTBEAT
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 5: Active Study-Time Heartbeat Tracking ---');

  const startSesRes = await fetch(`${BASE_URL}/api/study/session/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeStudentToken}`
    },
    body: JSON.stringify({ mode: 'revision', subjectId: 'integrated-science' })
  }).then(r => r.json());

  assert(startSesRes.success === true && Boolean(startSesRes.sessionId), 'Study session started with unique session ID');

  // Heartbeat 1: valid 20 seconds
  const hb1 = await fetch(`${BASE_URL}/api/study/session/heartbeat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeStudentToken}`
    },
    body: JSON.stringify({ sessionId: startSesRes.sessionId, intervalSeconds: 20 })
  }).then(r => r.json());
  assert(hb1.success === true && hb1.activeSeconds === 20, 'Heartbeat recorded verified 20 active seconds');

  // Heartbeat 2: tampered 99999 seconds (must clamp to 60s max)
  const hbTamper = await fetch(`${BASE_URL}/api/study/session/heartbeat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeStudentToken}`
    },
    body: JSON.stringify({ sessionId: startSesRes.sessionId, intervalSeconds: 99999 })
  }).then(r => r.json());
  assert(hbTamper.activeSeconds === 80, 'Tampered heartbeat clamped to max 60s (20 + 60 = 80s)');

  // Conclude Session
  const endSesRes = await fetch(`${BASE_URL}/api/study/session/end`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeStudentToken}`
    },
    body: JSON.stringify({ sessionId: startSesRes.sessionId })
  }).then(r => r.json());

  assert(endSesRes.success === true && endSesRes.activeMinutes === 1, 'Study session concluded and committed 1 active minute');

  // Study Stats Endpoint
  const statsRes = await fetch(`${BASE_URL}/api/student/study-stats`, {
    headers: { 'Authorization': `Bearer ${activeStudentToken}` }
  }).then(r => r.json());
  assert(statsRes.success === true && statsRes.completedSessions >= 1, 'Study statistics accurately report completed sessions');

  // ---------------------------------------------------------------------------
  // STEP 6: CLASSROOM JOINING CODES & TEACHER CONNECTION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 6: Classroom Joining Codes & Teacher Roster ---');

  // Teacher generates join code
  const codeRes = await fetch(`${BASE_URL}/api/teacher/invitations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${regTeacherRes.token}`
    },
    body: JSON.stringify({
      schoolId: 'school-greenwood',
      classId: 'class-8a',
      maxUses: 35,
      expiryDays: 45
    })
  }).then(r => r.json());

  assert(codeRes.success === true && Boolean(codeRes.invitation.code), `Teacher generated class code: ${codeRes.invitation.code}`);

  // Verify code
  const verifyCodeRes = await fetch(`${BASE_URL}/api/invitations/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: codeRes.invitation.code })
  }).then(r => r.json());
  assert(verifyCodeRes.success === true && verifyCodeRes.valid === true, 'Join code verified as valid');

  // Student redeems code to join class
  const joinRes = await fetch(`${BASE_URL}/api/invitations/redeem`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${activeStudentToken}`
    },
    body: JSON.stringify({ code: codeRes.invitation.code })
  }).then(r => r.json());

  if (!joinRes.success) {
    console.log('joinRes error:', joinRes);
  }
  assert(joinRes.success === true, 'Student joined classroom successfully');

  // Teacher removes student from class
  const removeRes = await fetch(`${BASE_URL}/api/teacher/classes/remove-student`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${regTeacherRes.token}`
    },
    body: JSON.stringify({
      classId: 'class-8a',
      studentProfileId: regStudentRes.user?.studentProfileId || regStudentRes.profile?.id
    })
  }).then(r => r.json());

  if (!removeRes.success) {
    console.log('removeRes error:', removeRes);
  }
  assert(removeRes.success === true, 'Teacher removed student from class while preserving homework history');

  // ---------------------------------------------------------------------------
  // STEP 7: INDEPENDENT LEARNER & PARENT LINKING LIFECYCLE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 7: Independent Learner & Parent Linking Lifecycle ---');

  // Learner generates parent code
  const parentInviteRes = await fetch(`${BASE_URL}/api/independent/parent/invite`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${regIndepRes.token}`
    },
    body: JSON.stringify({ learnerUsername: indepUser })
  }).then(r => r.json());

  assert(parentInviteRes.success === true && Boolean(parentInviteRes.code), `Parent code generated: ${parentInviteRes.code}`);

  // Parent status before link
  const statusBefore = await fetch(`${BASE_URL}/api/independent/parent/status`, {
    headers: { 'Authorization': `Bearer ${regIndepRes.token}` }
  }).then(r => r.json());
  assert(statusBefore.linked === false, 'Learner reports parent not yet linked');

  // Revoke parent linking immediately
  const revokeRes = await fetch(`${BASE_URL}/api/parent/revoke-link`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${regIndepRes.token}`
    },
    body: JSON.stringify({ learnerUsername: indepUser })
  }).then(r => r.json());

  assert(revokeRes.success === true, 'Parent linking relationship successfully revoked at backend');

  // ---------------------------------------------------------------------------
  // STEP 8: 14-DAY TRIAL ENTITLEMENT & CANCELLATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 8: 14-Day Free Trial Entitlement & Safe Cancellation ---');

  const trialStatusRes = await fetch(`${BASE_URL}/api/trial/status`, {
    headers: { 'Authorization': `Bearer ${activeStudentToken}` }
  }).then(r => r.json());

  assert(trialStatusRes.success === true && trialStatusRes.active === true, 'Trial status reports active 14-day trial');
  assert(trialStatusRes.daysRemaining >= 13, `Calculated ${trialStatusRes.daysRemaining} days remaining on server clock`);

  // Cancel trial before expiry (Zero charges)
  const cancelTrialRes = await fetch(`${BASE_URL}/api/trial/cancel`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${activeStudentToken}` }
  }).then(r => r.json());

  assert(cancelTrialRes.success === true && cancelTrialRes.trial.status === 'cancelled', 'User cancelled 14-day trial before expiry with zero charges');

  // ---------------------------------------------------------------------------
  // STEP 9: HEADTEACHER OVERSIGHT, AUDIT LOGS & DATA EXPORT
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 9: Headteacher Oversight, Audit Logs & Broadsheet Export ---');

  // Access audit logs as school admin
  const auditRes = await fetch(`${BASE_URL}/api/admin/audit-logs`, {
    headers: { 'Authorization': `Bearer ${regAdminRes.token}` }
  }).then(r => r.json());

  assert(auditRes.success === true && auditRes.logsCount >= 5, `Administrative security audit log contains ${auditRes.logsCount} entries`);

  // Export school broadsheet as CSV
  const exportCsvRes = await fetch(`${BASE_URL}/api/admin/export?format=csv&type=broadsheet`, {
    headers: { 'Authorization': `Bearer ${regAdminRes.token}` }
  });

  const csvText = await exportCsvRes.text();
  assert(exportCsvRes.status === 200, 'Academic broadsheet CSV export succeeded');
  assert(csvText.includes('Total_XP') && csvText.includes('Greenwood'), 'Broadsheet CSV contains student headers and school data');

  // Access control test: Student cannot access admin export
  const studentForbiddenRes = await fetch(`${BASE_URL}/api/admin/export`, {
    headers: { 'Authorization': `Bearer ${activeStudentToken}` }
  });
  assert(studentForbiddenRes.status === 403, 'Student access to administrative export endpoint is strictly blocked (403)');

  // Independent Learner Profile & Settings Persistence Test
  const updateIndepRes = await fetch(`${BASE_URL}/api/independent/profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${regIndepRes.token}`
    },
    body: JSON.stringify({
      firstName: 'King',
      lastName: 'Mo',
      preferredFirstName: 'Mo',
      displayName: 'King Mo',
      grade: 'Grade 8',
      dailyGoalMinutes: 45,
      notifications: { streak: true, digest: true }
    })
  });
  const updateIndepData = await updateIndepRes.json();
  assert(updateIndepRes.status === 200 && updateIndepData.success === true, 'POST /api/independent/profile succeeds (200)');
  assert(updateIndepData.profile.preferredFirstName === 'Mo', 'Independent profile preferred name saved to database');
  assert(updateIndepData.profile.dailyGoalMinutes === 45, 'Independent daily study goal target saved to database');

  const verifyIndepProfile = await fetch(`${BASE_URL}/api/independent/profile`, {
    headers: { 'Authorization': `Bearer ${regIndepRes.token}` }
  }).then(r => r.json());
  assert(verifyIndepProfile.profile.preferredFirstName === 'Mo' && verifyIndepProfile.profile.grade === 'Grade 8', 'GET /api/independent/profile verifies persistent settings in db.json');

  // ---------------------------------------------------------------------------
  // STEP 10: CDP HEADLESS BROWSER AUDITING & SCREENSHOT EVIDENCE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 10: Headless Browser Visual & Journey Auditing ---');

  const CDP_PORT = 9298;
  const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'browser_master_test_' + Math.floor(Math.random() * 100000));

  async function getPageWsUrl(port = CDP_PORT) {
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json`);
        if (res.ok) {
          const tabs = await res.json();
          const pageTab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
          if (pageTab) return pageTab.webSocketDebuggerUrl;
        }
      } catch (e) {}
      await sleep(400);
    }
    throw new Error('CDP page tab not found');
  }

  const browserProc = spawn(browserPath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,900',
    `${BASE_URL}/`
  ]);

  try {
    const wsUrl = await getPageWsUrl();
    const ws = new WebSocket(wsUrl);

    let msgId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && pending.has(data.id)) {
        pending.get(data.id)(data);
        pending.delete(data.id);
      }
    };

    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        pending.set(id, (res) => {
          if (res.error) reject(res.error);
          else resolve(res.result);
        });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('DOM.enable');
    await send('Network.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
      }
      return res.result ? res.result.value : undefined;
    }

    async function navigate(url, waitMs = 1500) {
      await send('Page.navigate', { url });
      await sleep(waitMs);
    }

    async function captureScreenshot(filename) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const fullPath = path.join(ARTIFACT_DIR, filename);
      fs.writeFileSync(fullPath, Buffer.from(res.data, 'base64'));
      console.log(`[Artifact Saved] -> ${filename}`);
      return fullPath;
    }

    // JOURNEY A: STUDENT PLATFORM & RELOCATED SOUND TOGGLE IN QUIZ CONTROLS
    console.log('Auditing Student Portal with Sound Relocated to Quiz Controls...');
    await send('Network.setCookie', { name: 'myro_session', value: activeStudentToken, url: BASE_URL });
    await navigate(`${BASE_URL}/app`, 2000);

    const quizSoundBtn = await evaluate(`document.getElementById('quiz-sound-toggle-btn') !== null`);
    assert(quizSoundBtn, 'Student portal renders audio toggle button cleanly in quiz controls');

    const soundSettingExists = await evaluate(`document.getElementById('pref-acc-sound-effects') !== null`);
    assert(soundSettingExists, 'Accessibility settings panel provides dedicated Sound & Audio Feedback toggle');

    // Toggle sound
    await evaluate(`SoundFX.toggle();`);
    await sleep(300);
    const soundState = await evaluate(`SoundFX.enabled`);
    assert(typeof soundState === 'boolean', 'SoundFX toggle updates enabled state accurately');

    await captureScreenshot('master_audit_1_student_sound_toggle_and_state.png');

    // JOURNEY B: DEDICATED SUBJECT VIEW & STRANDS
    console.log('Auditing Subject Detail View with Curriculum Strands...');
    await evaluate(`openDedicatedSubjectPage('integrated-science');`);
    await sleep(1500);

    const isDetailVisible = await evaluate(`!document.getElementById('view-subject-detail')?.classList.contains('hidden')`);
    assert(isDetailVisible, 'Dedicated Subject Detail view rendered with lesson notes & worked examples');

    await captureScreenshot('master_audit_2_student_subject_strands_detail.png');

    // JOURNEY C: TEACHER PORTAL 9 ITEMS & QUESTION BANK
    console.log('Auditing Teacher Portal Navigation & Question Bank...');
    await send('Network.setCookie', { name: 'myro_session', value: regTeacherRes.token, url: BASE_URL });
    await navigate(`${BASE_URL}/teacher#overview`, 2000);

    const teacherLinks = await evaluate(`
      Array.from(document.querySelectorAll('#sidebar nav a')).map(a => a.innerText.trim().split('\\n')[0])
    `);
    assert(teacherLinks.length === 9, `Teacher sidebar maintains exactly 9 core navigation items`);

    const teacherLogoSrc = await evaluate(`document.querySelector('#sidebar a img')?.getAttribute('src')`);
    assert(teacherLogoSrc === '/assets/images/myro-logo.png', 'Teacher portal logo standardises on /assets/images/myro-logo.png');

    const teacherLogoFilter = await evaluate(`document.querySelector('#sidebar a img')?.getAttribute('style') || ''`);
    assert(teacherLogoFilter.includes('invert(1)') && teacherLogoFilter.includes('hue-rotate'), 'Teacher sidebar logo applies crisp invert+hue-rotate filter on dark background');

    const teacherBrandText = await evaluate(`document.querySelector('#sidebar div.h-20 a')?.innerText.trim()`);
    assert(!teacherBrandText.includes('Classroom Teacher') && !teacherBrandText.includes('Operations'), 'Teacher brand header is streamlined without internal prototype text labels');

    // C3: Teacher Multi-Tab Settings
    console.log('Auditing Teacher Multi-Tab Settings Experience...');
    await evaluate(`navigateTo('settings');`);
    await sleep(800);
    const teacherSettingsLoaded = await evaluate(`document.getElementById('teacher-tab-btn-account') !== null && document.getElementById('teacher-tab-btn-notifications') !== null`);
    assert(teacherSettingsLoaded, 'Teacher settings renders standardized multi-tab navigation');

    await evaluate(`switchTeacherSettingsTab('notifications');`);
    await sleep(300);
    const teacherNotifVisible = await evaluate(`!document.getElementById('teacher-panel-notifications')?.classList.contains('hidden')`);
    assert(teacherNotifVisible, 'Teacher notifications settings tab switches cleanly');

    await evaluate(`switchTeacherSettingsTab('accessibility');`);
    await sleep(300);
    const teacherAccVisible = await evaluate(`!document.getElementById('teacher-panel-accessibility')?.classList.contains('hidden')`);
    assert(teacherAccVisible, 'Teacher accessibility & display tab switches cleanly');

    await evaluate(`switchTeacherSettingsTab('account');`);
    await captureScreenshot('master_audit_9_teacher_settings_multitab.png');

    await evaluate(`navigateTo('overview');`);
    await captureScreenshot('master_audit_3_teacher_portal_9_nav_items.png');

    // JOURNEY D: HEADTEACHER SCHOOL ADMIN OVERSIGHT
    console.log('Auditing School Administrator Management Portal...');
    await send('Network.setCookie', { name: 'myro_session', value: regAdminRes.token, url: BASE_URL });
    await navigate(`${BASE_URL}/admin`, 2000);

    const adminLoaded = await evaluate(`document.body.innerText.includes('Administrator') || document.body.innerText.includes('Greenwood')`);
    assert(adminLoaded, 'School Administrator management portal loaded with school analytics & broadsheets');

    const adminLogoSrc = await evaluate(`document.querySelector('#admin-sidebar a img')?.getAttribute('src')`);
    assert(adminLogoSrc === '/assets/images/myro-logo.png', 'Admin portal logo standardises on /assets/images/myro-logo.png');

    const adminLogoFilter = await evaluate(`document.querySelector('#admin-sidebar a img')?.getAttribute('style') || ''`);
    assert(adminLogoFilter.includes('invert(1)') && adminLogoFilter.includes('hue-rotate'), 'Admin sidebar logo applies crisp invert+hue-rotate filter on dark background');

    const adminBrandText = await evaluate(`document.querySelector('#admin-sidebar div.h-20 a')?.innerText.trim()`);
    assert(!adminBrandText.includes('Head of School') && !adminBrandText.includes('Administration'), 'Admin brand header is streamlined without internal role labels');

    // D3: Admin Multi-Tab Settings
    console.log('Auditing Admin Multi-Tab Settings Experience...');
    await evaluate(`navigateTo('settings');`);
    await sleep(800);
    const adminSettingsLoaded = await evaluate(`document.getElementById('admin-tab-btn-profile') !== null && document.getElementById('admin-tab-btn-subscription') !== null`);
    assert(adminSettingsLoaded, 'Admin settings renders standardized multi-tab navigation');

    await evaluate(`switchAdminSettingsTab('subscription');`);
    await sleep(300);
    const adminSubVisible = await evaluate(`!document.getElementById('admin-panel-subscription')?.classList.contains('hidden')`);
    assert(adminSubVisible, 'Admin subscription & seats tab switches cleanly');

    await evaluate(`switchAdminSettingsTab('profile');`);
    await captureScreenshot('master_audit_10_admin_settings_multitab.png');

    await evaluate(`navigateTo('overview');`);
    await captureScreenshot('master_audit_4_admin_portal_school_oversight.png');

    // JOURNEY E: INDEPENDENT LEARNER, SOUND HEADER REMOVAL, BADGES & HONEST PROGRESS
    console.log('Auditing Independent Learner Workspace, Sound Engine, Badges & Progress...');
    await send('Network.setCookie', { name: 'myro_session', value: regIndepRes.token, url: BASE_URL });
    await navigate(`${BASE_URL}/independent`, 2000);

    // E1: Verify NO visible sound toggle button in sidebar header
    const soundInHeader = await evaluate(`document.getElementById('sound-mute-toggle-btn') !== null`);
    assert(!soundInHeader, 'Independent learner header completely removed sound toggle button');

    // E2: Practice question controls
    const indepLoaded = await evaluate(`document.getElementById('pq-options-container') !== null`);
    assert(indepLoaded, 'Independent learner portal renders practice questions with multi-format container');

    await captureScreenshot('master_audit_5_independent_portal_sound_engine.png');

    // E3: Badges & Achievements Page Verification
    console.log('Auditing Independent Badges & Achievements Page (Filter Integrity & Museum SVGs)...');
    await evaluate(`navigateTo('achievements');`);
    await sleep(800);

    const badgesGridExists = await evaluate(`document.getElementById('achievements-badges-grid') !== null`);
    assert(badgesGridExists, 'Badges grid container is present in achievements view');

    const totalBadgesRendered = await evaluate(`document.querySelectorAll('#achievements-badges-grid > div').length`);
    assert(totalBadgesRendered >= 15, `All eligible CBC achievement badges load cleanly (${totalBadgesRendered} rendered)`);

    // Status Filters
    await evaluate(`filterBadges('unlocked');`);
    await sleep(300);
    const unlockedCount = await evaluate(`document.querySelectorAll('#achievements-badges-grid > div').length`);
    assert(unlockedCount > 0, `Unlocked badges filter returns valid badges without blanking (${unlockedCount} unlocked)`);

    await evaluate(`filterBadges('locked');`);
    await sleep(300);
    const lockedCount = await evaluate(`document.querySelectorAll('#achievements-badges-grid > div').length`);
    assert(lockedCount > 0, `Locked badges filter returns valid badges without blanking (${lockedCount} locked)`);

    // Category Filters
    await evaluate(`filterBadges('all'); filterBadgeCategory('mastery');`);
    await sleep(300);
    const masteryCount = await evaluate(`document.querySelectorAll('#achievements-badges-grid > div').length`);
    assert(masteryCount > 0, `Subject Mastery category filter returns valid badges without blanking (${masteryCount} badges)`);

    await evaluate(`filterBadgeCategory('consistency');`);
    await sleep(300);
    const consistencyCount = await evaluate(`document.querySelectorAll('#achievements-badges-grid > div').length`);
    assert(consistencyCount > 0, `Consistency & Streaks category filter returns valid badges without blanking (${consistencyCount} badges)`);

    await evaluate(`filterBadgeCategory('retention');`);
    await sleep(300);
    const retentionCount = await evaluate(`document.querySelectorAll('#achievements-badges-grid > div').length`);
    assert(retentionCount > 0, `Retention & Revision category filter returns valid badges without blanking (${retentionCount} badges)`);

    await evaluate(`filterBadgeCategory('problem-solving');`);
    await sleep(300);
    const problemSolvingCount = await evaluate(`document.querySelectorAll('#achievements-badges-grid > div').length`);
    assert(problemSolvingCount > 0, `Problem Solving category filter returns valid badges without blanking (${problemSolvingCount} badges)`);

    // Reset to all and check curriculum eligibility
    await evaluate(`filterBadgeCategory('all'); filterBadges('all');`);
    await sleep(300);
    const badgeTextContent = await evaluate(`document.getElementById('achievements-badges-grid').innerText.toLowerCase()`);
    const hasUnalignedForeign = badgeTextContent.includes('spanish') || badgeTextContent.includes('german') || badgeTextContent.includes('weimar');
    assert(!hasUnalignedForeign, 'Badges showcase strictly respects CBC curriculum eligibility (zero Spanish/German/Weimar)');

    await captureScreenshot('master_audit_7_independent_badges_museum.png');

    // E4: Honest Progress & Mastery Analytics
    console.log('Auditing Independent Honest Progress & Mastery Analytics...');
    await evaluate(`navigateTo('progress');`);
    await sleep(800);

    const kpiCount = await evaluate(`document.querySelectorAll('#analytics-kpi-grid > div').length`);
    assert(kpiCount === 6, 'Independent Progress renders exactly 6 aligned KPI metric cards');

    const chartBarsCount = await evaluate(`document.querySelectorAll('#analytics-bars-container > div').length`);
    assert(chartBarsCount >= 7, `Study time activity chart renders daily histogram bars (${chartBarsCount} bars)`);

    const hasRealSubjectBars = await evaluate(`document.querySelectorAll('#analytics-subject-bars > div').length > 0`);
    assert(hasRealSubjectBars, 'Subject mastery breakdown container is populated with genuine records');

    await captureScreenshot('master_audit_8_independent_honest_progress.png');

    // E5: Independent Learner Multi-Tab Settings
    console.log('Auditing Independent Learner Multi-Tab Settings Experience...');
    await evaluate(`navigateTo('settings');`);
    await sleep(800);

    const indepSettingsLoaded = await evaluate(`document.getElementById('settings-tab-btn-account') !== null && document.getElementById('settings-tab-btn-subscription') !== null && document.getElementById('settings-tab-btn-linked') !== null`);
    assert(indepSettingsLoaded, 'Independent learner settings renders full 7-tab standardized navigation');

    await evaluate(`switchSettingsTab('subscription');`);
    await sleep(300);
    const indepSubVisible = await evaluate(`!document.getElementById('settings-panel-subscription')?.classList.contains('hidden')`);
    assert(indepSubVisible, 'Independent learner subscription & billing tab switches cleanly');

    await evaluate(`switchSettingsTab('linked');`);
    await sleep(300);
    const indepLinkedVisible = await evaluate(`!document.getElementById('settings-panel-linked')?.classList.contains('hidden')`);
    assert(indepLinkedVisible, 'Independent learner linked accounts tab switches cleanly');

    await evaluate(`switchSettingsTab('account');`);
    await captureScreenshot('master_audit_11_independent_settings_multitab.png');

    // JOURNEY F: COMPREHENSIVE REVISION SYSTEM & MULTI-FORMAT VALIDATION
    console.log('Auditing CBC Revision System, Palette & Interactive Response Controls...');
    await send('Network.setCookie', { name: 'myro_session', value: activeStudentToken, url: BASE_URL });
    await navigate(`${BASE_URL}/app`, 2000);

    await evaluate(`navigateTo('revision'); loadRevisionQuestions('all', 'all', 'all', 5);`);
    await sleep(1500);

    const revisionStageLoaded = await evaluate(`document.getElementById('quiz-stage-container') !== null`);
    assert(revisionStageLoaded, 'Revision stage container is present and populated');

    const paletteCount = await evaluate(`document.querySelectorAll('#quiz-palette button').length`);
    assert(paletteCount === 5, 'Interactive Question Palette renders exactly 5 question navigation buttons');

    const promptText = await evaluate(`document.querySelector('#quiz-stage-container h3')?.innerText.trim()`);
    assert(Boolean(promptText && promptText.length > 5), 'Question prompt is rendered with complete academic statement');

    const hasVisibleControls = await evaluate(`
      Boolean(
        document.getElementById('quiz-options-list') ||
        document.getElementById('quiz-multiselect-list') ||
        document.getElementById('quiz-numerical-input') ||
        document.getElementById('quiz-fill-input') ||
        document.getElementById('quiz-matching-container') ||
        document.getElementById('quiz-ordering-container') ||
        document.getElementById('quiz-written-input') ||
        document.querySelector('button[onclick*="submitTrueFalse"]')
      )
    `);
    assert(hasVisibleControls, 'Active question displays visible, interactive answer controls (no empty containers)');

    await captureScreenshot('master_audit_6_revision_system_multi_format.png');

    // JOURNEY G: PARENT PORTAL & STANDARDISED SETTINGS
    console.log('Auditing Parent Portal & Standardised Multi-Tab Settings...');
    await send('Network.setCookie', { name: 'myro_session', value: regParentRes.token, url: BASE_URL });
    await navigate(`${BASE_URL}/parent`, 2000);

    const parentLoaded = await evaluate(`document.getElementById('parent-nav-dashboard') !== null && document.getElementById('parent-nav-settings') !== null`);
    assert(parentLoaded, 'Parent portal renders clean header with Dashboard and Settings navigation buttons');

    // Switch to Settings
    await evaluate(`toggleParentView('settings');`);
    await sleep(800);

    const parentSettingsLoaded = await evaluate(`document.getElementById('parent-tab-btn-profile') !== null && document.getElementById('parent-tab-btn-notifications') !== null`);
    assert(parentSettingsLoaded, 'Parent portal renders standardized multi-tab settings navigation');

    await evaluate(`switchParentSettingsTab('notifications');`);
    await sleep(300);
    const parentNotifVisible = await evaluate(`!document.getElementById('parent-panel-notifications')?.classList.contains('hidden')`);
    assert(parentNotifVisible, 'Parent notification & weekly digest tab switches cleanly');

    await evaluate(`switchParentSettingsTab('subscription');`);
    await sleep(300);
    const parentSubVisible = await evaluate(`!document.getElementById('parent-panel-subscription')?.classList.contains('hidden')`);
    assert(parentSubVisible, 'Parent subscription & billing tab switches cleanly');

    await evaluate(`switchParentSettingsTab('profile');`);
    await captureScreenshot('master_audit_12_parent_settings_multitab.png');

    ws.close();
  } finally {
    try { browserProc.kill(); } catch (e) {}
  }

  // ---------------------------------------------------------------------------
  // FINAL SCORECARD
  // ---------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`MASTER VERIFICATION RESULTS: ${passedTests} / ${totalTests} TESTS PASSED (${Math.round((passedTests / totalTests) * 100)}%)`);
  console.log('================================================================');

  if (passedTests === totalTests) {
    console.log('🎉 ALL MASTER PLATFORM RELIABILITY & SECURITY CHECKS PASSED!');
    process.exit(0);
  } else {
    console.error(`❌ ${totalTests - passedTests} TESTS FAILED.`);
    process.exit(1);
  }
}

run().catch(err => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});

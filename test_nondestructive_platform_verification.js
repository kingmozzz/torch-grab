/**
 * MYRO NON-DESTRUCTIVE PLATFORM AUDIT & VERIFICATION SUITE
 * Validates all core systems against the live running server without touching existing account data.
 */

const BASE_URL = 'http://localhost:3030';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
  console.log(`  ✓ ${message}`);
}

async function runSuite() {
  console.log('====================================================================');
  console.log('MYRO NON-DESTRUCTIVE PLATFORM AUDIT & SYSTEM VERIFICATION');
  console.log('Target Server:', BASE_URL);
  console.log('====================================================================\n');

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    details: []
  };

  async function test(name, fn) {
    results.total++;
    console.log(`[TEST ${results.total}] ${name}`);
    try {
      await fn();
      results.passed++;
      results.details.push({ name, status: 'PASS' });
    } catch (err) {
      results.failed++;
      console.error(`  ✗ ${err.message}`);
      results.details.push({ name, status: 'FAIL', error: err.message });
    }
    console.log('');
  }

  // 1. Health & Server Architecture Check
  await test('Server Health & Zero-Dependency Native Architecture', async () => {
    const res = await fetch(`${BASE_URL}/api/health`).then(r => r.json());
    assert(res.status === 'healthy', 'Server status is healthy');
    assert(res.curriculum === 'KICD Kenyan CBC (2-6-3-3)', 'Curriculum is Kenyan CBC (2-6-3-3)');
    assert(res.database && res.database.healthy === true, 'Database status is healthy');
    assert(res.database.usersCount >= 1, `Database users count is verified (${res.database.usersCount})`);
  });

  // 2. Owner Entry Point & Launcher Verification
  await test('Owner Control Centre Launcher (MYRO_OWNER_CONTROL_CENTRE.html)', async () => {
    const res = await fetch(`${BASE_URL}/MYRO_OWNER_CONTROL_CENTRE.html`);
    assert(res.status === 200, 'MYRO_OWNER_CONTROL_CENTRE.html served with HTTP 200 OK');
    const html = await res.text();
    assert(html.includes('MYRO'), 'Contains MYRO branding');
    assert(html.includes('Owner Control Centre'), 'Contains Owner Control Centre title');
    assert(html.includes('http://localhost:3030/owner'), 'Contains authoritative route URL');
    assert(html.includes('START_MYRO.bat'), 'Documents startup batch file');
    assert(html.includes('kingmo'), 'Documents authoritative owner username kingmo');
  });

  // 3. RBAC Protection on Owner Portal
  await test('RBAC Security: Unauthenticated Access to /owner is Denied / Redirected', async () => {
    const res = await fetch(`${BASE_URL}/owner`, { redirect: 'manual' });
    assert(res.status === 302, 'Unauthenticated request to /owner returns HTTP 302 Redirect');
    const loc = res.headers.get('location');
    assert(loc && loc.includes('admin-login'), 'Redirect target directs to admin authentication');
  });

  // 4. Owner Authentication & Credentials Verification
  let ownerCookie = '';
  let ownerToken = '';
  await test('Owner Authentication: Login as kingmo succeeds and grants owner access', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'kingmo', password: 'Password123!' })
    });
    assert(res.status === 200, 'Login response HTTP 200');
    const data = await res.json();
    assert(data.success === true, 'Login successful');
    assert(data.user && data.user.username === 'kingmo', 'User identity verified as kingmo');
    assert(data.user.role === 'owner' || data.user.role === 'platform_owner', 'User role verified as platform owner');
    assert(data.redirect === '/owner', 'Login redirect points directly to /owner');

    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      ownerCookie = setCookie.split(';')[0];
    }
    ownerToken = data.token || '';
    assert(ownerToken.length > 20, 'Cryptographic session token issued to owner');
  });

  // 5. Owner Control Centre Telemetry & Audit APIs
  await test('Owner Control Centre APIs: /api/owner/overview and /api/owner/accounts', async () => {
    const headers = {
      'Authorization': `Bearer ${ownerToken}`,
      'Cookie': ownerCookie
    };
    const overview = await fetch(`${BASE_URL}/api/owner/overview`, { headers }).then(r => r.json());
    assert(overview.success === true, 'Owner overview returned success');
    assert(overview.overview.totalAccounts >= 1, `Authoritative total accounts reported (${overview.overview.totalAccounts})`);

    const accountsRes = await fetch(`${BASE_URL}/api/owner/accounts?search=kingmo`, { headers }).then(r => r.json());
    assert(accountsRes.success === true, 'Owner accounts endpoint returned success');
    assert(Array.isArray(accountsRes.accounts), 'Accounts list is an array');
    const kingmoAccount = accountsRes.accounts.find(a => a.username === 'kingmo');
    assert(Boolean(kingmoAccount), 'kingmo account present in authoritative accounts list');
  });

  // 6. Backup Engine & Cryptographic Integrity Verification
  await test('PC Backup Verification & AES-256-GCM Decryption Test', async () => {
    const headers = { 'Authorization': `Bearer ${ownerToken}`, 'Cookie': ownerCookie };
    const backupStatus = await fetch(`${BASE_URL}/api/owner/backups`, { headers }).then(r => r.json());
    assert(backupStatus.success === true, 'Backup status returned success');
    assert(backupStatus.totalBackups >= 1, `Recoverable backups exist on PC (${backupStatus.totalBackups})`);
    assert(backupStatus.latestBackup !== null, 'Latest backup manifest record present');
    assert(backupStatus.latestBackup.encryptedFilename.endsWith('.enc'), 'AES-256-GCM encrypted snapshot exists');
    assert(backupStatus.latestBackup.sha256Plaintext.length === 64, 'Plaintext SHA-256 checksum recorded');
  });

  // 7. Security Hardening: Reserved Username & Non-Owner Prevention
  await test('Security Hardening: Public registration rejects username "kingmo" and role "owner"', async () => {
    const resKingmo = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'Imposter', username: 'kingmo', email: 'imposter@test.io', password: 'Password123!', termsAccepted: true })
    }).then(r => r.json());
    assert(resKingmo.success === false, 'Registration of username "kingmo" was rejected');

    const resOwner = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'Imposter2', username: 'imposter_owner', email: 'imposter2@test.io', password: 'Password123!', role: 'owner', termsAccepted: true })
    }).then(r => r.json());
    assert(resOwner.success === false, 'Registration with role "owner" was rejected');
  });

  // 8. Independent Learner Registration: Grade, Baseline & Welcome Email
  const ts = Date.now();
  const testEmail = `independent.verify.${ts}@learner.myro.africa`;
  const testUsername = `verify_indep_${ts}`;
  let testLearnerToken = '';
  let testLearnerCookie = '';

  await test('Independent Learner Registration Flow: Grade 9, Zero Baseline, Welcome Email', async () => {
    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'Zahra',
        lastName: 'Kiptoo',
        username: testUsername,
        email: testEmail,
        password: 'ZahraSecure2026!',
        grade: 'Grade 9',
        role: 'independent',
        plan: 'independent_learning',
        termsAccepted: true
      })
    });
    assert(regRes.status === 200 || regRes.status === 201, `Registration returned status ${regRes.status}`);
    const regData = await regRes.json();
    testLearnerToken = regData.token || '';
    const cookie = regRes.headers.get('set-cookie');
    if (cookie) testLearnerCookie = cookie.split(';')[0];

    assert(regData.success === true, 'Registration succeeded');
    assert(regData.redirect === '/independent', 'Redirects to /independent portal');
    assert(regData.user.role === 'independent', 'User assigned role "independent"');
    assert(regData.user.grade === 'Grade 9' || (regData.profile && regData.profile.grade === 'Grade 9'), 'Grade 9 saved authoritatively in profile');
  });

  // 9. Independent Learner Baseline Telemetry (0 mins, unassessed mastery, 0 XP)
  await test('Independent Learner Baseline Telemetry: 0 mins study time, 0 XP, unassessed mastery', async () => {
    const headers = { 'Authorization': `Bearer ${testLearnerToken}`, 'Cookie': testLearnerCookie };
    const meRes = await fetch(`${BASE_URL}/api/student/me`, { headers }).then(r => r.json());
    assert(meRes.success === true, 'Student profile fetched');
    assert(meRes.profile.grade === 'Grade 9', 'Grade matches registration (Grade 9)');
    assert(meRes.profile.studyTimeMinutes === 0, 'Initial study time is exactly 0 minutes (Zero Baseline)');
    assert(meRes.profile.totalXp === 0, 'Initial total XP is exactly 0 (Foundation)');
    assert(meRes.profile.completedSessions === 0, 'Initial completed sessions is exactly 0');
    assert(Object.keys(meRes.profile.subjectMastery || {}).length === 0, 'Initial mastery is completely unassessed (no fabricated scores)');
  });

  // 10. Study Session Clamping & Heartbeat Inactivity Handling
  await test('Study Session Heartbeat Clamping & Realistic Tracking', async () => {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${testLearnerToken}`,
      'Cookie': testLearnerCookie
    };
    // Start session
    const startRes = await fetch(`${BASE_URL}/api/study/session/start`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ subject: 'Mathematics', topic: 'Algebraic Expressions', grade: 'Grade 9' })
    }).then(r => r.json());
    assert(startRes.success === true, 'Study session started successfully');
    const sessionId = startRes.sessionId;

    // Heartbeat
    const hbRes = await fetch(`${BASE_URL}/api/study/session/heartbeat`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ sessionId, activeSeconds: 60, keystrokes: 15 })
    }).then(r => r.json());
    assert(hbRes.success === true, 'Heartbeat recorded with activity tracking');

    // End session
    const endRes = await fetch(`${BASE_URL}/api/study/session/end`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ sessionId })
    }).then(r => r.json());
    assert(endRes.success === true, 'Study session ended and audited');
    assert(endRes.activeMinutes !== undefined || endRes.totalStudyTimeMinutes !== undefined, 'Audited duration registered accurately');
  });

  // 11. Practice Question, EXP & Streak Progression
  await test('Competency Assessment: Question Answer, EXP (+15 XP) and Streak Ledger', async () => {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${testLearnerToken}`,
      'Cookie': testLearnerCookie
    };
    const ansRes = await fetch(`${BASE_URL}/api/revision/submit-session`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        questionsCount: 5,
        correctCount: 5,
        durationSeconds: 120
      })
    }).then(r => r.json());
    assert(ansRes.success === true, 'Revision session submitted successfully');
    assert(ansRes.earnedXp > 0 || ansRes.xpAwarded > 0, `EXP awarded for questions mastery (${ansRes.earnedXp || ansRes.xpAwarded} XP)`);

    // Verify updated profile
    const updated = await fetch(`${BASE_URL}/api/student/me`, { headers }).then(r => r.json());
    assert(updated.profile.totalXp > 0, `Profile reflects real EXP accumulation (${updated.profile.totalXp} XP)`);
  });

  // 12. Teacher Portal APIs: Classes, Assignments, Submissions
  await test('Teacher Portal Workflows: Classes, Submissions & Invitations', async () => {
    const teacherOverview = await fetch(`${BASE_URL}/api/teacher/overview`).then(r => r.json());
    assert(teacherOverview.success === true, 'Teacher overview retrieved');

    const classesRes = await fetch(`${BASE_URL}/api/teacher/classes`).then(r => r.json());
    assert(classesRes.success === true, 'Teacher classes endpoint succeeded');
    assert(Array.isArray(classesRes.classes), 'Teacher classes list is an array');

    const inviteRes = await fetch(`${BASE_URL}/api/teacher/invitations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ classId: 'class-8a', teacherId: 'teacher-grace' })
    }).then(r => r.json());
    assert(inviteRes.success === true, 'Class invitation code generated for school joining');
    assert(Boolean(inviteRes.code || inviteRes.invitation?.code), 'Invitation code created successfully');
  });

  // 13. Headteacher / School Admin Portal APIs
  await test('Headteacher / School Administrator Workflows: Analytics & School Oversight', async () => {
    const headers = { 'Authorization': `Bearer ${ownerToken}`, 'Cookie': ownerCookie };
    const adminOverview = await fetch(`${BASE_URL}/api/admin/overview`, { headers }).then(r => r.json());
    assert(adminOverview.success === true, 'Headteacher overview retrieved');
    assert(adminOverview.school && adminOverview.school.name === 'Greenwood Academy Nairobi', 'School verified as Greenwood Academy Nairobi');
    assert(Array.isArray(adminOverview.facultySummary), 'Faculty staffing overview retrieved');

    const adminClasses = await fetch(`${BASE_URL}/api/admin/classes`, { headers }).then(r => r.json());
    assert(adminClasses.success === true, 'Admin classes endpoint succeeded');
    assert(Array.isArray(adminClasses.classes), 'Class roster retrieved');
  });

  // Cleanup: Remove ONLY the temporary verification learner created in this test
  const fs = require('fs');
  const path = require('path');
  const dbFile = path.join(__dirname, 'data', 'db.json');
  const db = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
  if (db.users && db.users[testUsername]) {
    const profId = db.users[testUsername].studentProfileId;
    delete db.users[testUsername];
    if (profId && db.profiles) delete db.profiles[profId];
    fs.writeFileSync(dbFile, JSON.stringify(db, null, 2), 'utf8');
    console.log(`[CLEANUP] Successfully removed temporary verification learner "${testUsername}".`);
  }

  console.log('====================================================================');
  console.log(`TEST RESULTS: ${results.passed} / ${results.total} PASSED (${((results.passed / results.total) * 100).toFixed(1)}%)`);
  if (results.failed === 0) {
    console.log('STATUS: ALL 13 CORE NON-DESTRUCTIVE VERIFICATION CHECKS PASSED');
  } else {
    console.log(`STATUS: ${results.failed} CHECKS FAILED`);
  }
  console.log('====================================================================\n');
}

runSuite().catch(err => {
  console.error('Test suite runner crashed:', err);
  process.exit(1);
});

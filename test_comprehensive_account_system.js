// test_comprehensive_account_system.js
// Automated End-to-End Verification for Myro 4 Official Plans, School Connections & RBAC

const assert = require('assert');

const BASE_URL = 'http://localhost:3030';

async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    redirect: 'manual', // do not auto-follow redirects so we can inspect 302s
    ...options
  });
  let body = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      body = await res.json();
    } catch (e) {
      body = null;
    }
  } else {
    body = await res.text();
  }
  return {
    status: res.status,
    headers: res.headers,
    body
  };
}

async function runTests() {
  console.log('================================================================');
  console.log('MYRO MASTER PLATFORM VERIFICATION — 4 PLANS, RBAC & ISOLATION');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    return async () => {
      process.stdout.write(`• Testing: ${name}... `);
      try {
        await fn();
        console.log('✓ PASS');
        passed++;
      } catch (err) {
        console.log('✗ FAIL');
        console.error(`  Error: ${err.message}`);
        failed++;
      }
    };
  }

  const timestamp = Date.now();

  // Test 1: Plan 2 - Independent Learner Registration with Linked Parent
  let indepToken, indepUser, indepProfileId;
  const indepUsername = `indep_${timestamp}`;
  await test('Plan 2: Independent Learning ($12.50/mo) Registration & Data Isolation', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: 'Amina Wangari',
        firstName: 'Amina',
        lastName: 'Wangari',
        username: indepUsername,
        email: `${indepUsername}@example.com`,
        password: 'Password123!',
        grade: 'Grade 8',
        learningOption: 'independent',
        plan: 'independent_learning',
        parentName: 'Mary Wangari',
        parentEmail: `parent_${indepUsername}@example.com`,
        parentPassword: 'Password123!',
        termsAccepted: true
      })
    });

    assert.strictEqual(res.status, 201, `Expected 201 status, got ${res.status}`);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.redirect, '/independent', 'Independent learner must redirect to /independent');
    assert.strictEqual(res.body.user.role, 'independent', 'Role must be independent');
    assert.strictEqual(res.body.user.plan, 'independent_learning');
    assert.strictEqual(res.body.user.trial.active, true, '14-day trial must be active');
    assert.strictEqual(res.body.user.displayName, 'Amina Wangari', 'DisplayName must match new user');
    
    // Total Isolation Checks:
    assert.notStrictEqual(res.body.user.displayName, 'Mohamed Naser', 'Must NOT be Mohamed Naser');
    assert.strictEqual(res.body.profile.totalXp, 0, 'New independent account must start at 0 XP');
    assert.strictEqual(res.body.profile.streakDays, 0, 'New independent account must start at 0 streak');
    
    // Parent Account Verification:
    assert.ok(res.body.linkedParent, 'Linked parent must be returned');
    assert.strictEqual(res.body.linkedParent.email, `parent_${indepUsername}@example.com`);

    indepToken = res.body.token;
    indepUser = res.body.user;
    indepProfileId = res.body.profile.id;
  })();

  // Test 2: Independent Learner Homework Restriction
  await test('Plan 2 Restriction: No Teacher-Assigned School Homework', async () => {
    const res = await request('/api/assignments', {
      headers: { 'Authorization': `Bearer ${indepToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.assignments.length, 0, 'Independent learner must have 0 school homework assignments');
    assert.strictEqual(res.body.counts.all, 0);
  })();

  // Test 3: Plan 1 - School Student Registration
  let studentToken, studentUser, studentProfileId;
  const studentUsername = `student_${timestamp}`;
  await test('Plan 1: Myro Student ($7.50/mo) Registration & Fresh Baseline', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: 'Juma Mwangi',
        firstName: 'Juma',
        lastName: 'Mwangi',
        username: studentUsername,
        email: `${studentUsername}@example.com`,
        password: 'Password123!',
        grade: 'Grade 8',
        learningOption: 'school',
        plan: 'student',
        termsAccepted: true
      })
    });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.redirect, '/app', 'School student must redirect to /app');
    assert.strictEqual(res.body.user.role, 'student', 'Role must be student');
    assert.strictEqual(res.body.user.plan, 'student');
    assert.strictEqual(res.body.user.trial.active, true, '14-day trial must be active');
    assert.strictEqual(res.body.profile.totalXp, 0, 'Fresh student must have 0 XP baseline');
    assert.strictEqual(res.body.profile.streakDays, 0);

    studentToken = res.body.token;
    studentUser = res.body.user;
    studentProfileId = res.body.profile.id;
  })();

  // Test 4: Unassigned Student Homework Restriction
  await test('Plan 1 Restriction: No Assignments Before Class Connection', async () => {
    const res = await request('/api/assignments', {
      headers: { 'Authorization': `Bearer ${studentToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.assignments.length, 0, 'Unassigned student must receive 0 assignments');
    assert.strictEqual(res.body.counts.all, 0);
  })();

  // Test 5: Plan 4 - Headteacher FREE Registration
  let headteacherToken, headteacherUser;
  const headteacherUsername = `head_${timestamp}`;
  await test('Plan 4: Myro Headteacher (FREE Institutional) Registration', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: 'Dr. John Mutua',
        username: headteacherUsername,
        email: `${headteacherUsername}@school.ac.ke`,
        password: 'Password123!',
        role: 'school_admin',
        plan: 'headteacher_free',
        school: 'Kilimani Academy Nairobi',
        country: 'Kenya',
        termsAccepted: true
      })
    });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.redirect, '/admin', 'Headteacher must redirect to /admin');
    assert.strictEqual(res.body.user.role, 'school_admin');
    assert.strictEqual(res.body.user.plan, 'headteacher_free');
    assert.strictEqual(res.body.user.trial.active, false, 'Free institutional plan has no trial countdown');
    assert.ok(res.body.user.trial.plan.includes('Headteacher'), 'trial.plan must mention Headteacher');

    headteacherToken = res.body.token;
    headteacherUser = res.body.user;
  })();

  // Test 6: Plan 3 - Teacher FREE Registration
  let teacherToken, teacherUser;
  const teacherUsername = `teach_${timestamp}`;
  await test('Plan 3: Myro Teacher (FREE Institutional) Registration', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: 'Sarah Odhiambo',
        username: teacherUsername,
        email: `${teacherUsername}@school.ac.ke`,
        password: 'Password123!',
        role: 'teacher',
        plan: 'teacher_free',
        school: 'Kilimani Academy Nairobi',
        country: 'Kenya',
        termsAccepted: true
      })
    });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.redirect, '/teacher', 'Teacher must redirect to /teacher');
    assert.strictEqual(res.body.user.role, 'teacher');
    assert.strictEqual(res.body.user.plan, 'teacher_free');
    assert.strictEqual(res.body.user.trial.active, false, 'Permanent free tier');

    teacherToken = res.body.token;
    teacherUser = res.body.user;
  })();

  // Test 7: Headteacher School Connection Code Generation & Management
  let schoolCode;
  await test('School Connection Engine: Headteacher Generates Code', async () => {
    const res = await request('/api/admin/school/code', {
      headers: { 'Authorization': `Bearer ${headteacherToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.code.startsWith('SCH-'), 'Code must start with SCH-');
    assert.strictEqual(res.body.active, true);
    schoolCode = res.body.code;
  })();

  // Test 8: Teacher Connects to School Using Headteacher's Code
  await test('School Connection Engine: Teacher Connects via School Code', async () => {
    // Verify code first
    const vRes = await request('/api/teacher/school/verify-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: schoolCode })
    });
    assert.strictEqual(vRes.status, 200);
    assert.strictEqual(vRes.body.valid, true);

    // Connect
    const cRes = await request('/api/teacher/school/connect', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${teacherToken}`
      },
      body: JSON.stringify({ code: schoolCode })
    });
    assert.strictEqual(cRes.status, 200);
    assert.strictEqual(cRes.body.success, true);
    assert.strictEqual(cRes.body.connected, true);
  })();

  // Test 9: Teacher Creates a Class & Gets Class Joining Code
  let classJoiningCode, classId;
  await test('Teacher Class Creation & Joining Code Generation', async () => {
    const res = await request('/api/teacher/classes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${teacherToken}`
      },
      body: JSON.stringify({
        grade: 'Grade 8',
        stream: '8B Savannah',
        subject: 'Integrated Science',
        capacity: 35
      })
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.class.invitationCode, 'Class must receive an invitation code');
    classJoiningCode = res.body.class.invitationCode;
    classId = res.body.class.id;
  })();

  // Test 10: Student Joins Class with Class Code
  await test('Student Joins Class via Class Code', async () => {
    const res = await request('/api/student/classes/join', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({ code: classJoiningCode })
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.class.id, classId);
  })();

  // Test 11: Live Class Leaderboard (1 student in class shows ONLY that student at #1)
  await test('Live Leaderboard: 1 Student in Cohort Shows Only That Student (#1)', async () => {
    const res = await request('/api/student/leaderboard', {
      headers: { 'Authorization': `Bearer ${studentToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.classConnected, true);
    assert.strictEqual(res.body.studentsCount, 1, 'Class has exactly 1 enrolled student');
    assert.strictEqual(res.body.leaderboard.length, 1);
    assert.strictEqual(res.body.leaderboard[0].name, 'Juma Mwangi');
    assert.strictEqual(res.body.leaderboard[0].rank, 1);
    assert.strictEqual(res.body.leaderboard[0].isUser, true);
    assert.strictEqual(res.body.leaderboard.some(s => s.name === 'Maya Lin'), false, 'Mock user Maya Lin must NOT appear');
  })();

  // Test 12: Static Route RBAC Enforcement
  await test('Static Route RBAC: Strict Role Redirection & Isolation', async () => {
    // 1. Independent learner hitting /app must 302 redirect to /independent
    const indepAppRes = await request('/app', {
      headers: { 'Cookie': `myro_session=${indepToken}` }
    });
    assert.strictEqual(indepAppRes.status, 302);
    assert.strictEqual(indepAppRes.headers.get('location'), '/independent');

    // 2. School student hitting /independent must 302 redirect to /app
    const studentIndepRes = await request('/independent', {
      headers: { 'Cookie': `myro_session=${studentToken}` }
    });
    assert.strictEqual(studentIndepRes.status, 302);
    assert.strictEqual(studentIndepRes.headers.get('location'), '/app');

    // 3. Teacher hitting /admin must be forbidden (403)
    const teacherAdminRes = await request('/admin', {
      headers: { 'Cookie': `myro_session=${teacherToken}` }
    });
    assert.strictEqual(teacherAdminRes.status, 403);

    // 4. Student hitting /owner must be forbidden (403)
    const studentOwnerRes = await request('/owner', {
      headers: { 'Cookie': `myro_session=${studentToken}` }
    });
    assert.strictEqual(studentOwnerRes.status, 403);
  })();

  // Test 13: Owner-Only Dashboard & Registration Metrics
  await test('Owner Portal: Live Metrics & Discord Webhook Logs', async () => {
    // Login as owner kingmo
    const loginRes = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'kingmo',
        password: 'Password123!',
        portal: 'owner'
      })
    });
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginRes.body.success, true);
    const ownerToken = loginRes.body.token;

    // Access /owner HTML page
    const ownerPageRes = await request('/owner', {
      headers: { 'Cookie': `myro_session=${ownerToken}` }
    });
    assert.strictEqual(ownerPageRes.status, 200, 'Platform owner must be able to load /owner');

    // Query /api/owner/overview
    const overviewRes = await request('/api/owner/overview', {
      headers: { 'Authorization': `Bearer ${ownerToken}` }
    });
    assert.strictEqual(overviewRes.status, 200);
    assert.strictEqual(overviewRes.body.success, true);
    assert.ok(overviewRes.body.metrics.totalUsers >= 4, 'Must count all registered users');
    assert.ok(overviewRes.body.metrics.independentPlansCount >= 1);
    assert.ok(overviewRes.body.metrics.studentPlansCount >= 1);

    // Query /api/owner/webhooks
    const webhooksRes = await request('/api/owner/webhooks', {
      headers: { 'Authorization': `Bearer ${ownerToken}` }
    });
    assert.strictEqual(webhooksRes.status, 200);
    assert.strictEqual(webhooksRes.body.success, true);
    assert.ok(Array.isArray(webhooksRes.body.logs), 'Logs must be an array');
    console.log(`\n  Owner Webhook Logs Count: ${webhooksRes.body.logs.length}`);
    if (webhooksRes.body.logs.length > 0) {
      console.log(`  Latest Webhook Status: ${webhooksRes.body.logs[0].status} (HTTP ${webhooksRes.body.logs[0].statusCode}) for ${webhooksRes.body.logs[0].username}`);
    }
  })();

  console.log('\n================================================================');
  console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});

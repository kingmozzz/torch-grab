const http = require('http');
const fs = require('fs');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const postData = data ? (typeof data === 'string' ? data : JSON.stringify(data)) : null;
    if (postData && !options.headers) options.headers = {};
    if (postData) {
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runAudit() {
  console.log('=== RUNNING PARENT & STUDY TIME INTEGRITY AUDIT ===\n');
  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
    }
  }

  // 1. Login as justtesting123 (Ahmed gura)
  console.log('Test 1: Login as justtesting123 (Ahmed gura)');
  const loginRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    identifier: 'justtesting123',
    password: 'kingmo'
  });

  const token = loginRes.data?.token;
  assert(loginRes.status === 200 && token, 'justtesting123 logged in successfully and received token');

  // 2. Check /api/independent/parent/status for justtesting123
  console.log('\nTest 2: GET /api/independent/parent/status for justtesting123');
  const parentStatusRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/independent/parent/status',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` }
  });

  assert(parentStatusRes.status === 200 && parentStatusRes.data.linked === true, 'Parent is linked');
  assert(parentStatusRes.data.parent?.displayName === 'fufu (Parent/Guardian)', 'Parent display name is fufu (Parent/Guardian)');
  assert(parentStatusRes.data.digest?.studyTimeMinutes === 8, `Digest studyTimeMinutes is 8 mins (got ${parentStatusRes.data.digest?.studyTimeMinutes}, NOT 105)`);
  assert(parentStatusRes.data.digest?.streakDays === 1, `Digest streakDays is 1 day (got ${parentStatusRes.data.digest?.streakDays})`);
  assert(parentStatusRes.data.digest?.skillsMastered === 0, `Digest skillsMastered is 0 (got ${parentStatusRes.data.digest?.skillsMastered}, NOT 8)`);

  // 3. Check /api/parent/dashboard for parent_justtesting123
  console.log('\nTest 3: GET /api/parent/dashboard for parent_justtesting123');
  const parentLoginRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    identifier: 'parent_justtesting123',
    password: 'kingmo'
  });

  const parentToken = parentLoginRes.data?.token;
  assert(parentLoginRes.status === 200 && parentToken, 'parent_justtesting123 logged in successfully');

  const parentDashRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/parent/dashboard',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${parentToken}` }
  });

  assert(parentDashRes.status === 200, 'GET /api/parent/dashboard returns 200');
  const studentData = parentDashRes.data.linkedStudent;
  assert(studentData.displayName === 'Ahmed gura', 'Linked student is Ahmed gura');
  assert(studentData.studyTimeMinutes === 8, `Parent dashboard sees student studyTimeMinutes = 8 (NOT 195, got ${studentData.studyTimeMinutes})`);
  assert(studentData.totalXp === 75, `Parent dashboard sees student totalXp = 75 (NOT 320, got ${studentData.totalXp})`);
  assert(studentData.streakDays === 1, `Parent dashboard sees student streakDays = 1 (NOT 5, got ${studentData.streakDays})`);

  // Check subjectPerformance
  const subPerf = parentDashRes.data.subjectPerformance || [];
  const mathSub = subPerf.find(s => s.subject === 'Mathematics');
  const sciSub = subPerf.find(s => s.subject === 'Integrated Science');
  assert(mathSub && mathSub.mastery === 100, `Math mastery is 100% based on 1 correct question (got ${mathSub?.mastery}%)`);
  assert(sciSub && sciSub.mastery === 0, `Integrated Science mastery is 0% (NOT fake 80%, got ${sciSub?.mastery}%)`);

  // Check revisionActivity
  const revAct = parentDashRes.data.revisionActivity || [];
  assert(revAct.length > 0 && !revAct.some(r => r.subject === 'Integrated Science Recall'), 'No hardcoded fake "Integrated Science Recall" in revisionActivity');

  // 4. Test Brand-New User Registration
  console.log('\nTest 4: Register brand-new user and verify 0 baseline');
  const timestamp = Date.now();
  const regRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/register',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    firstName: 'Baraka',
    lastName: 'Kariuki',
    username: `baraka_${timestamp}`,
    email: `baraka_${timestamp}@example.com`,
    password: 'password123',
    role: 'independent',
    plan: 'independent_learning',
    learningOption: 'independent',
    grade: 'Grade 8'
  });

  assert((regRes.status === 200 || regRes.status === 201) && regRes.data.success, 'New independent learner registered');
  const newUsername = regRes.data.user?.username;

  const newLoginRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    identifier: newUsername,
    password: 'password123'
  });

  const newToken = newLoginRes.data?.token;
  assert(newToken, 'New user logged in');

  const newParentStatus = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/independent/parent/status',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${newToken}` }
  });

  assert(newParentStatus.data.linked === false, 'New user is initially unlinked');

  // Generate parent link code
  const inviteRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/independent/parent/invite',
    method: 'POST',
    headers: { 'Authorization': `Bearer ${newToken}` }
  });

  assert((inviteRes.status === 200 || inviteRes.status === 201) && inviteRes.data.code, 'Parent linking code generated');
  const linkCode = inviteRes.data.code;

  // Register parent using standard auth registration
  const regParentRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/register',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    firstName: 'Mama',
    lastName: 'Baraka',
    username: `mama_baraka_${timestamp}`,
    email: `mama_baraka_${timestamp}@example.com`,
    password: 'password123',
    role: 'parent'
  });

  assert((regParentRes.status === 200 || regParentRes.status === 201) && regParentRes.data.success, 'Parent registered successfully');

  // Parent logs in
  const parentLogin = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    identifier: `mama_baraka_${timestamp}`,
    password: 'password123'
  });

  const newParentToken = parentLogin.data?.token;
  assert(newParentToken, 'Parent logged in successfully');

  // Redeem linking code
  const redeemRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/parent/link/redeem',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${newParentToken}`
    }
  }, {
    code: linkCode
  });

  assert(redeemRes.status === 200 && redeemRes.data.success, 'Parent redeemed linking code successfully');

  // Fetch parent dashboard for brand-new linked pair
  const newParentDash = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/parent/dashboard',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${newParentToken}` }
  });

  const newStudent = newParentDash.data.linkedStudent;
  assert(newStudent.studyTimeMinutes === 0, `Fresh learner has strictly 0 study time (got ${newStudent.studyTimeMinutes})`);
  assert(newStudent.totalXp === 0, `Fresh learner has strictly 0 XP (got ${newStudent.totalXp})`);
  assert(newStudent.level === 0, `Fresh learner has strictly Level 0 (got ${newStudent.level})`);
  assert(newStudent.streakDays === 0, `Fresh learner has strictly 0 streak (got ${newStudent.streakDays})`);
  assert(newStudent.completedSessions === 0, `Fresh learner has strictly 0 completed sessions (got ${newStudent.completedSessions})`);
  assert(newStudent.totalQuestionsAnswered === 0, `Fresh learner has strictly 0 questions answered (got ${newStudent.totalQuestionsAnswered})`);
  assert(newStudent.quizAccuracy === 0, `Fresh learner has strictly 0% accuracy (got ${newStudent.quizAccuracy})`);

  // Check that all subjects are 0% mastery
  const newSubPerf = newParentDash.data.subjectPerformance || [];
  assert(newSubPerf.length === 6, 'Subject performance has 6 CBC subjects');
  assert(newSubPerf.every(s => s.mastery === 0), 'Every subject has strictly 0% mastery for new account');
  assert((newParentDash.data.revisionActivity || []).length === 0, 'Revision activity is strictly empty for new account');

  console.log(`\n========================================`);
  console.log(`RESULT: ${passed} / ${total} assertions passed (${Math.round(passed / total * 100)}%)`);
  console.log(`========================================`);

  if (passed !== total) {
    process.exit(1);
  }
}

runAudit().catch(err => {
  console.error('Audit failed with error:', err);
  process.exit(1);
});

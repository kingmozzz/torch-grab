const http = require('http');

function post(path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        ...headers
      }
    }, res => {
      let buf = '';
      res.on('data', chunk => buf += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(buf), raw: buf });
        } catch (e) {
          resolve({ status: res.statusCode, raw: buf });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path,
      method: 'GET',
      headers
    }, res => {
      let buf = '';
      res.on('data', chunk => buf += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(buf), raw: buf });
        } catch (e) {
          resolve({ status: res.statusCode, raw: buf });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING COMPREHENSIVE E2E VERIFICATION TEST SUITE');
  console.log('====================================================\n');

  let passes = 0;
  let fails = 0;

  function assert(desc, condition) {
    if (condition) {
      console.log(`  ✅ PASS: ${desc}`);
      passes++;
    } else {
      console.error(`  ❌ FAIL: ${desc}`);
      fails++;
    }
  }

  // TEST SUITE 1: STRICT REGISTRATION VALIDATION & CASE-INSENSITIVE UNIQUENESS
  console.log('--- TEST SUITE 1: Registration Validation & Uniqueness ---');
  
  // 1.1 Invalid username formats
  const shortUserRes = await post('/api/auth/register', {
    username: 'ab',
    email: 'valid_email_123@example.com',
    password: 'Password123!',
    firstName: 'Short',
    lastName: 'User',
    role: 'independent',
    grade: 'Grade 9'
  });
  assert('Rejects username shorter than 3 characters', shortUserRes.status === 400 && shortUserRes.data.error.includes('Username'));

  const specialUserRes = await post('/api/auth/register', {
    username: 'user@name!',
    email: 'valid_email_124@example.com',
    password: 'Password123!',
    firstName: 'Special',
    lastName: 'User',
    role: 'independent',
    grade: 'Grade 9'
  });
  assert('Rejects username with invalid characters (@, !)', specialUserRes.status === 400);

  // 1.2 Invalid email format
  const badEmailRes = await post('/api/auth/register', {
    username: 'validuser99',
    email: 'not-an-email',
    password: 'Password123!',
    firstName: 'Bad',
    lastName: 'Email',
    role: 'independent',
    grade: 'Grade 9'
  });
  assert('Rejects invalid email format without @ or domain', badEmailRes.status === 400 && badEmailRes.data.error.includes('email'));

  // 1.3 Case-insensitive duplicate username rejection against existing user "testibrl123"
  const dupUserRes = await post('/api/auth/register', {
    username: 'TESTIBRL123',
    email: 'brandnewemail@example.com',
    password: 'Password123!',
    firstName: 'Dup',
    lastName: 'Username',
    role: 'independent',
    grade: 'Grade 9'
  });
  assert('Rejects duplicate username case-insensitively (TESTIBRL123 vs testibrl123)', dupUserRes.status === 400 && dupUserRes.data.error.toLowerCase().includes('already taken'));

  // 1.4 Case-insensitive duplicate email rejection against existing user email "test@gmail.com"
  const dupEmailRes = await post('/api/auth/register', {
    username: 'brandnewuser_unique_1',
    email: 'TEST@GMAIL.COM',
    password: 'Password123!',
    firstName: 'Dup',
    lastName: 'Email',
    role: 'independent',
    grade: 'Grade 9'
  });
  assert('Rejects duplicate email case-insensitively (TEST@GMAIL.COM vs test@gmail.com)', dupEmailRes.status === 400 && (dupEmailRes.data.error.toLowerCase().includes('already exists') || dupEmailRes.data.error.toLowerCase().includes('already registered')));

  console.log('\n--- TEST SUITE 2: Multi-Grade Registration & Isolated Zero-Baseline ---');
  const timestamp = Date.now();
  
  // Test Grade 7
  const g7Username = `g7_learner_${timestamp}`;
  const g7Res = await post('/api/auth/register', {
    username: g7Username,
    email: `${g7Username}@test.co.ke`,
    password: 'Password123!',
    firstName: 'Amina',
    lastName: 'Mwanyalo',
    role: 'independent',
    grade: 'Grade 7'
  });
  assert('Grade 7 Registration succeeds', (g7Res.status === 201 || g7Res.status === 200) && g7Res.data.success);
  const g7Token = g7Res.data.token;

  // Verify G7 Overview baseline and grade
  const g7Overview = await get('/api/independent/overview', { 'Authorization': `Bearer ${g7Token}` });
  assert('Grade 7 profile.grade is Grade 7', g7Overview.data.profile.grade === 'Grade 7');
  assert('Grade 7 initial XP is strictly 0', g7Overview.data.profile.totalXp === 0);
  assert('Grade 7 initial Level is strictly 0', g7Overview.data.profile.level === 0);
  assert('Grade 7 initial Streak is strictly 0', g7Overview.data.profile.streakDays === 0);

  // Verify G7 Flashcards deck is Grade 7 specific
  const g7Cards = await get('/api/independent/flashcards', { 'Authorization': `Bearer ${g7Token}` });
  assert('Grade 7 Flashcards returned', g7Cards.data.success && g7Cards.data.flashcards.length >= 5);
  const g7HasGrade7Content = g7Cards.data.flashcards.some(f => f.front.includes('Integers') || f.front.includes('separation of mixtures') || f.front.includes('weather instrument'));
  assert('Grade 7 Flashcards contain authentic Grade 7 CBC questions', g7HasGrade7Content);

  // Test Grade 10
  const g10Username = `g10_scholar_${timestamp}`;
  const g10Res = await post('/api/auth/register', {
    username: g10Username,
    email: `${g10Username}@test.co.ke`,
    password: 'Password123!',
    firstName: 'Kipchoge',
    lastName: 'Rotich',
    role: 'independent',
    grade: 'Grade 10'
  });
  assert('Grade 10 Registration succeeds', (g10Res.status === 201 || g10Res.status === 200) && g10Res.data.success);
  const g10Token = g10Res.data.token;

  const g10Overview = await get('/api/independent/overview', { 'Authorization': `Bearer ${g10Token}` });
  assert('Grade 10 profile.grade is Grade 10', g10Overview.data.profile.grade === 'Grade 10');
  assert('Grade 10 initial XP is strictly 0', g10Overview.data.profile.totalXp === 0);

  // Verify G10 Flashcards deck is Grade 10 specific
  const g10Cards = await get('/api/independent/flashcards', { 'Authorization': `Bearer ${g10Token}` });
  const g10HasGrade10Content = g10Cards.data.flashcards.some(f => f.front.includes('quadratic formula') || f.front.includes("Newton's Second Law") || f.front.includes('mole concept'));
  assert('Grade 10 Flashcards contain authentic Senior School STEM questions', g10HasGrade10Content);

  console.log('\n--- TEST SUITE 3: Existing User (testibrl123) Verification & Reconciliation ---');
  // Login as testibrl123
  const loginRes = await post('/api/auth/login', {
    username: 'testibrl123',
    password: 'Password123!'
  });
  assert('Login as testibrl123 succeeds', loginRes.status === 200 && loginRes.data.token);
  const testToken = loginRes.data.token;

  // 3.1 Verify profile & grade
  const testOverview = await get('/api/independent/overview', { 'Authorization': `Bearer ${testToken}` });
  assert('testibrl123 grade is Grade 9', testOverview.data.profile.grade === 'Grade 9');
  const initialXp = testOverview.data.profile.totalXp;
  assert('testibrl123 total XP is recorded (> 0)', initialXp > 0);

  // 3.2 Verify Flashcards are Grade 9 KJSEA CBC content
  const testCards = await get('/api/independent/flashcards', { 'Authorization': `Bearer ${testToken}` });
  assert('testibrl123 receives 5 flashcards', testCards.data.flashcards && testCards.data.flashcards.length === 5);
  const hasSimultaneous = testCards.data.flashcards.some(f => f.front.includes('simultaneous'));
  const hasCovalent = testCards.data.flashcards.some(f => f.front.includes('covalent'));
  const hasDevolution = testCards.data.flashcards.some(f => f.front.includes('devolution') || f.front.includes('Constitution of Kenya'));
  const hasNetProfit = testCards.data.flashcards.some(f => f.front.includes('Net Farm Profit'));
  const hasIstiari = testCards.data.flashcards.some(f => f.front.includes('istiari'));
  assert('Flashcards include Simultaneous Equations (Maths)', hasSimultaneous);
  assert('Flashcards include Covalent Bonding (Science)', hasCovalent);
  assert('Flashcards include Devolution / Constitution (Social Studies)', hasDevolution);
  assert('Flashcards include Net Farm Profit (Agriculture)', hasNetProfit);
  assert('Flashcards include Istiari / Fasihi (Kiswahili)', hasIstiari);

  // 3.3 Verify Top Header XP vs Progress & Insights KPI Card Reconciliation
  const testAnalytics = await get('/api/independent/analytics?days=7', { 'Authorization': `Bearer ${testToken}` });
  assert('Analytics endpoint succeeds', testAnalytics.data.success);
  assert('Analytics kpis.totalXp matches profile totalXp exactly (Reconciliation Guaranteed)', testAnalytics.data.kpis.totalXp === testOverview.data.profile.totalXp);
  assert('Analytics streakDays matches profile streakDays', testAnalytics.data.streakDays === testOverview.data.profile.streakDays);

  // 3.4 Verify question submission awards XP and records to ledger
  const questionsRes = await get('/api/independent/questions', { 'Authorization': `Bearer ${testToken}` });
  assert('Practice Questions retrieved successfully', questionsRes.data.success && questionsRes.data.questions.length > 0);
  const g9Questions = questionsRes.data.questions.filter(q => q.grade === 'Grade 9');
  assert('Questions returned include Grade 9 CBC questions', g9Questions.length > 0);
  console.log(`  ℹ️ Verified ${g9Questions.length} Grade 9 questions available for learner.`);

  // Submit answer to a fresh practice question
  const sampleQ = g9Questions[0];
  const submitRes = await post('/api/independent/questions/submit', {
    questionId: sampleQ.id,
    selectedOptionIndex: sampleQ.correctOptionIndex !== undefined ? sampleQ.correctOptionIndex : 0,
    attemptNumber: 1
  }, { 'Authorization': `Bearer ${testToken}` });
  assert('Question submission completes successfully', submitRes.status === 200 && submitRes.data.success);

  // Re-verify Overview and Analytics reconciliation after practice submission
  const postSubmitOverview = await get('/api/independent/overview', { 'Authorization': `Bearer ${testToken}` });
  const postSubmitAnalytics = await get('/api/independent/analytics?days=7', { 'Authorization': `Bearer ${testToken}` });
  assert('Overview totalXp perfectly matches Analytics kpis.totalXp after activity', postSubmitOverview.data.profile.totalXp === postSubmitAnalytics.data.kpis.totalXp);
  assert('Streak days remain consistent between overview and analytics', postSubmitOverview.data.profile.streakDays === postSubmitAnalytics.data.streakDays);

  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passes} PASSED, ${fails} FAILED`);
  console.log('====================================================');

  if (fails > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test Suite Error:', err);
  process.exit(1);
});

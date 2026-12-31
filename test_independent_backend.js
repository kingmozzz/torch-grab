const fs = require('fs');

async function runTests() {
  console.log('=== TESTING MYRO INDEPENDENT LEARNING 2.0 BACKEND ===\n');
  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${message}`);
    }
  }

  // 1. Test Demo Account Login (kingmo / kingmo123)
  console.log('--- 1. Testing Demo Authentication ---');
  const loginRes = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'kingmo', password: 'kingmo123' })
  });
  const loginData = await loginRes.json();
  assert(loginRes.status === 200, 'Login status is 200 OK');
  assert(loginData.success === true, 'Login response success is true');
  assert(loginData.redirect === '/independent', 'Redirect destination is /independent');
  assert(loginData.user.username === 'kingmo', 'Authenticated username is kingmo');
  assert(loginData.user.role === 'student', 'User role is student (non-admin)');
  assert(loginData.user.trial.plan === 'independent_learning', 'Plan is independent_learning ($12.50/mo)');
  const token = loginData.token;

  // 2. Test Static Route /independent
  console.log('\n--- 2. Testing Static Route /independent ---');
  const indepPageRes = await fetch('http://localhost:3030/independent', {
    headers: { 'Cookie': `myro_session=${token}` }
  });
  assert(indepPageRes.status === 200, 'GET /independent returned status 200');
  const indepHtml = await indepPageRes.text();
  assert(indepHtml.includes('Independent Learning 2.0'), 'Page contains Independent Learning 2.0 title');
  assert(indepHtml.includes('Knowledge Gap Detector'), 'Page contains Knowledge Gap Detector');
  assert(indepHtml.includes('The Forgetting Prevention Engine'), 'Page contains The Forgetting Prevention Engine');

  // 3. Test GET /api/independent/overview
  console.log('\n--- 3. Testing GET /api/independent/overview ---');
  const overviewRes = await fetch('http://localhost:3030/api/independent/overview', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const overviewData = await overviewRes.json();
  assert(overviewRes.status === 200, 'GET /api/independent/overview returned 200');
  assert(overviewData.success === true, 'Overview success is true');
  assert(overviewData.learner.firstName === 'King', 'Learner first name is King');
  assert(overviewData.learner.level === 3, 'Initial level is 3 (Adept Scholar)');
  assert(overviewData.learner.totalXp === 640, 'Initial XP is 640');
  assert(overviewData.learner.streakDays === 4, 'Streak is 4 days');
  assert(overviewData.learner.knowledgeGaps.length > 0, 'Knowledge gaps list is populated');
  assert(overviewData.learner.forgettingPrevention.length > 0, 'Forgetting prevention list is populated');
  assert(overviewData.learner.todayPlan.length === 4, 'Today plan has 4 manageable items');

  // 4. Test GET /api/independent/subjects
  console.log('\n--- 4. Testing GET /api/independent/subjects ---');
  const subRes = await fetch('http://localhost:3030/api/independent/subjects');
  const subData = await subRes.json();
  assert(subRes.status === 200, 'GET /api/independent/subjects returned 200');
  assert(subData.subjects.length >= 6, `Catalogue has ${subData.subjects.length} subjects`);
  const mathSub = subData.subjects.find(s => s.id === 'maths');
  assert(mathSub && mathSub.topics.length > 0, 'Mathematics has structured topics');
  const firstSkill = mathSub.topics[0].subtopics[0].skills[0];
  assert(firstSkill && firstSkill.status === 'mastered', 'Skills contain real mastery status');

  // 5. Test POST /api/independent/ai/tutor (All 10 Modes)
  console.log('\n--- 5. Testing POST /api/independent/ai/tutor ---');
  const modesToTest = ['concept', 'explain_simply', 'step_by_step', 'practice', 'exam_prep', 'research', 'writing', 'coding', 'challenge', 'planner'];
  for (const m of modesToTest) {
    const aiRes = await fetch('http://localhost:3030/api/independent/ai/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ mode: m, subject: 'Mathematics', topic: 'Linear Equations', message: 'Hello' })
    });
    const aiData = await aiRes.json();
    assert(aiRes.status === 200 && aiData.success === true, `AI Tutor mode "${m}" responded successfully`);
    assert(aiData.usage && typeof aiData.usage.remaining === 'number', `AI Tutor returned usage tracking for mode "${m}"`);
  }

  // 6. Test Interactive Question Submission & XP Integrity
  console.log('\n--- 6. Testing Interactive Questions Engine ---');
  const qSubmitRes = await fetch('http://localhost:3030/api/independent/questions/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ questionId: 'iq-math-01', selectedOptionIndex: 0 })
  });
  const qSubmitData = await qSubmitRes.json();
  assert(qSubmitRes.status === 200, 'Question submission returned 200');
  assert(qSubmitData.isCorrect === true, 'Correct option validated');
  assert(qSubmitData.xpEarned === 25, 'Awarded 25 XP');
  assert(qSubmitData.currentXp === 665, `Updated total XP to 665 (was 640 + 25)`);

  // 7. Test Mistake Notebook Retake
  console.log('\n--- 7. Testing Mistake Notebook Retake ---');
  const retakeRes = await fetch('http://localhost:3030/api/independent/revision/mistakes/retake', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ mistakeId: 'mn-1' })
  });
  const retakeData = await retakeRes.json();
  assert(retakeRes.status === 200, 'Mistake retake returned 200');
  assert(retakeData.success === true, 'Mistake conquered successfully');
  assert(retakeData.xpEarned === 25, 'Earned 25 XP for conquering mistake');

  // 8. Test Projects & Achievements
  console.log('\n--- 8. Testing Projects & Achievements ---');
  const projRes = await fetch('http://localhost:3030/api/independent/projects');
  const projData = await projRes.json();
  assert(projData.projects.length >= 3, `Returned ${projData.projects.length} guided projects`);

  const achRes = await fetch('http://localhost:3030/api/independent/achievements');
  const achData = await achRes.json();
  assert(achData.levels.length === 10, 'Returned 10 progression levels');
  assert(achData.achievements.length >= 7, 'Returned achievements list');

  // 9. Verify School Student in app.html has NO AI
  console.log('\n--- 9. Verifying Subscription Separation in app.html ---');
  const appHtml = fs.readFileSync('app.html', 'utf8');
  assert(!appHtml.includes('id="nav-ai-study"'), 'app.html strictly has NO nav-ai-study button');
  assert(!appHtml.includes('id="view-ai-study"'), 'app.html strictly has NO view-ai-study section');

  console.log(`\n======================================================`);
  console.log(`VERIFICATION RESULT: ${passed} / ${total} tests passed (${Math.round((passed/total)*100)}%)`);
  console.log(`======================================================\n`);
}

runTests().catch(e => console.error(e));

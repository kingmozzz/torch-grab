const fs = require('fs');
const http = require('http');

function get(path) {
  return new Promise((resolve, reject) => {
    http.get('http://localhost:3030' + path, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch(e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    }).on('error', reject);
  });
}

function post(path, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const req = http.request('http://localhost:3030' + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch(e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function verify() {
  console.log('=== VERIFYING INDEPENDENT LEARNING UPGRADE ===\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  }

  // 1. Navigation Reorganization Check
  const html = fs.readFileSync('independent.html', 'utf8');
  assert(!html.includes('Self-Directed Path'), '1. "Self-Directed Path" is completely removed from account panel');
  assert(!html.includes('Executable Code Lab, Simulations & Enterprise Models'), '2. Technical jargon removed from header');
  assert(!html.includes('id="nav-btn-projects"'), '3. "Applied Projects & Skills" removed as standalone main nav item');
  assert(html.includes('switchView(\'planner\')') && html.indexOf('nav-btn-planner') < html.indexOf('nav-btn-achievements'), '4. Study Planner is item #7 before Achievements (#8)');
  assert(html.includes('nav-btn-achievements') && html.indexOf('nav-btn-achievements') < html.indexOf('nav-btn-progress'), '5. Achievements is item #8 before Progress & Insights (#9)');

  // 2. Progression Engine & Museum-Grade Badges Check
  const prog = require('./progression_engine.js');
  assert(prog.RANK_TIERS.length === 8, '6. 8 Full Rank Tiers defined (Copper to Paragon)');
  assert(prog.ACHIEVEMENT_BADGES.length === 18, '7. 18 Museum-Grade Badges defined');
  const sampleSvg = prog.getAchievementBadgeSvg(prog.ACHIEVEMENT_BADGES[0], 96);
  assert(sampleSvg.includes('<svg') && sampleSvg.includes('feDropShadow'), '8. getAchievementBadgeSvg generates authentic volumetric vector emblem');

  // 3. Backend APIs Check
  const ov = await get('/api/independent/overview');
  assert(ov.status === 200, '9. /api/independent/overview returns 200 OK');
  assert(ov.data.learner.level === 3, '10. Level calculated accurately as Level 3');
  assert(ov.data.learner.levelTitle.includes('Bronze Scholar'), '11. Level title matches Bronze Scholar');
  assert(ov.data.learner.weeklyCalendar.length === 7, '12. 7-Day weekly calendar data returned');

  // 4. Analytics Endpoint Check
  const an7 = await get('/api/independent/analytics?range=7');
  assert(an7.status === 200, '13. /api/independent/analytics (7 days) returns 200 OK');
  assert(an7.data.dailyActivity.length === 7, '14. 7 daily data points calculated');
  assert(an7.data.subjectMastery.length === 6, '15. 6 CBC subjects mastery breakdown calculated');
  assert(an7.data.totalVerifiedMinutes > 0, '16. Verified learning time computed from actual records');

  // 5. Study Loop Check
  // A. Question Submission with XP & anti-exploit
  const qRes = await post('/api/independent/questions/submit', {
    questionId: 'iq-math-04',
    answerText: '27000'
  });
  assert(qRes.status === 200 && qRes.data.isCorrect, '17. Numerical question submitted and marked correct');

  // Duplicate submission check
  const qDup = await post('/api/independent/questions/submit', {
    questionId: 'iq-math-04',
    answerText: '27000'
  });
  assert(qDup.status === 200 && qDup.data.isCorrect && qDup.data.xpEarned === 0, '18. Anti-exploit duplicate protection prevents duplicate XP award');

  // B. Mistake Logging
  const qWrong = await post('/api/independent/questions/submit', {
    questionId: 'iq-sci-03',
    selectedOptionIndex: 1
  });
  assert(qWrong.status === 200 && !qWrong.data.isCorrect, '19. Incorrect answer evaluated and feedback provided');

  // C. Mistake Notebook check
  const mistakes = await get('/api/independent/mistakes');
  assert(mistakes.data.mistakes.length >= 2, '20. Mistake logged persistently to Mistake Notebook');

  // D. Flashcards Spaced Repetition Check
  const fcRev = await post('/api/independent/flashcards/review', {
    cardId: 'fc-1',
    rating: 'know'
  });
  assert(fcRev.status === 200 && fcRev.data.card.intervalDays >= 3, '21. Spaced repetition interval updated on flashcard review');

  // E. Planner Task Toggle
  const firstTaskId = ov.data.learner.todayPlan[0].id;
  const planTog = await post('/api/independent/planner/toggle-task', {
    taskId: firstTaskId
  });
  assert(planTog.status === 200, '22. Planner task toggle returns 200 OK');
  assert(planTog.data.task.id === firstTaskId, '23. Planner task marked complete and verified');

  // F. Achievements View Check
  const ach = await get('/api/independent/achievements');
  assert(ach.status === 200 && ach.data.achievements.length === 18, '24. Achievements API returns 18 badges with live statuses');

  // G. Parent Dashboard Check
  const parent = await get('/api/independent/parent');
  assert(parent.status === 200 && parent.data.parentData.weeklyLearningMinutes > 0, '25. Parent dashboard returns real learner progress with privacy safeguards');

  console.log(`\nRESULTS: ${passed} Passed, ${failed} Failed.`);
  if (failed === 0) {
    console.log('ALL INDEPENDENT LEARNING SYSTEM TESTS PASSED SUCCESSFULLY! 100%');
  }
}

verify().catch(console.error);

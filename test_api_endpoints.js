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

async function runTests() {
  console.log('Testing Independent Learning Backend APIs:');

  // 1. Overview
  const ov = await get('/api/independent/overview');
  console.log('1. /api/independent/overview:', ov.status, 'Level:', ov.data?.learner?.level, ov.data?.learner?.levelTitle, 'Weekly cal:', ov.data?.learner?.weeklyCalendar?.length);

  // 2. Analytics (7-day)
  const an7 = await get('/api/independent/analytics?range=7');
  console.log('2. /api/independent/analytics (7d):', an7.status, 'Daily points:', an7.data?.dailyActivity?.length, 'Accuracy:', an7.data?.accuracyPercent + '%', 'Minutes:', an7.data?.totalVerifiedMinutes);

  // 3. Analytics (30-day)
  const an30 = await get('/api/independent/analytics?range=30');
  console.log('3. /api/independent/analytics (30d):', an30.status, 'Daily points:', an30.data?.dailyActivity?.length);

  // 4. Subjects
  const subj = await get('/api/independent/subjects');
  console.log('4. /api/independent/subjects:', subj.status, 'Count:', subj.data?.subjects?.length);

  // 5. Questions
  const qs = await get('/api/independent/questions?subjectId=maths');
  console.log('5. /api/independent/questions (maths):', qs.status, 'Count:', qs.data?.questions?.length);

  // 6. Submit Question
  const qSub = await post('/api/independent/questions/submit', {
    questionId: 'iq-math-01',
    selectedOptionIndex: 0
  });
  console.log('6. /api/independent/questions/submit:', qSub.status, 'isCorrect:', qSub.data?.isCorrect, 'XP Earned:', qSub.data?.xpEarned);

  // 7. Flashcards List
  const fc = await get('/api/independent/flashcards');
  console.log('7. /api/independent/flashcards:', fc.status, 'Count:', fc.data?.flashcards?.length);

  // 8. Flashcards Review
  const fcRev = await post('/api/independent/flashcards/review', {
    cardId: 'fc-1',
    rating: 'know'
  });
  console.log('8. /api/independent/flashcards/review:', fcRev.status, 'New interval:', fcRev.data?.card?.intervalDays);

  // 9. Mistakes List
  const mist = await get('/api/independent/mistakes');
  console.log('9. /api/independent/mistakes:', mist.status, 'Count:', mist.data?.mistakes?.length);

  // 10. Planner Auto-Plan
  const ap = await post('/api/independent/planner/auto-plan', {});
  console.log('10. /api/independent/planner/auto-plan:', ap.status, 'Tasks:', ap.data?.tasks?.length);

  // 11. Achievements
  const ach = await get('/api/independent/achievements');
  console.log('11. /api/independent/achievements:', ach.status, 'Badges:', ach.data?.achievements?.length);

  // 12. Parent
  const parent = await get('/api/independent/parent');
  console.log('12. /api/independent/parent:', parent.status, 'Learner:', parent.data?.parentData?.learnerName);

  console.log('\nAll API integration tests completed!');
}

runTests().catch(console.error);

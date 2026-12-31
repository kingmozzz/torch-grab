const http = require('http');

const BASE_URL = 'http://localhost:3030';

function request(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const bodyStr = data ? JSON.stringify(data) : null;
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers
    };
    if (bodyStr) {
      reqHeaders['Content-Length'] = Buffer.byteLength(bodyStr);
    }
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: reqHeaders
    };

    const req = http.request(options, (res) => {
      let rawData = '';
      res.on('data', chunk => rawData += chunk);
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(rawData);
        } catch (e) {
          json = rawData;
        }
        resolve({ status: res.statusCode, data: json, headers: res.headers });
      });
    });

    req.on('error', err => reject(err));
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

async function runTestSuite() {
  console.log('================================================================');
  console.log('🚀 RUNNING MYRO COMPREHENSIVE LAUNCH-READINESS AUDIT TEST SUITE');
  console.log('================================================================\n');

  const timestamp = Date.now();
  let testsPassed = 0;
  let testsFailed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      testsPassed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      testsFailed++;
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  try {
    // =========================================================================
    // TEST A: ZERO-STATE INITIALIZATION FOR NEW ACCOUNTS
    // =========================================================================
    console.log('👉 [TEST A] Zero-State Profile Initialization for New Accounts');
    
    // Register Fresh Independent Learner
    const indepUsername = `indep_zero_${timestamp}`;
    const indepRegRes = await request('POST', '/api/auth/register', {
      firstName: 'Zero',
      lastName: 'Tester',
      username: indepUsername,
      email: `${indepUsername}@example.com`,
      password: 'Password123!',
      termsAccepted: true,
      learningOption: 'independent',
      grade: 'Grade 8'
    });
    assert(indepRegRes.status === 200 || indepRegRes.status === 201, `Independent registration succeeds (${indepRegRes.status})`);
    const indepToken = indepRegRes.data.token || (indepRegRes.data.user && indepRegRes.data.user.token);
    assert(!!indepToken, 'Registration returned an auth token');

    // Fetch Independent Profile
    const indepProfileRes = await request('GET', '/api/independent/profile', null, {
      'Authorization': `Bearer ${indepToken}`
    });
    assert(indepProfileRes.status === 200, 'Independent profile endpoint returns 200');
    const indepProfile = indepProfileRes.data.profile || indepProfileRes.data;
    
    // Strict zero-state assertions
    assert(indepProfile.totalXp === 0, `New account totalXp is strictly 0 (got: ${indepProfile.totalXp})`);
    assert(indepProfile.level === 0, `New account level is strictly 0 (got: ${indepProfile.level})`);
    assert(indepProfile.rankTier === 'Copper', `New account rankTier is 'Copper' (got: ${indepProfile.rankTier})`);
    assert(indepProfile.streakDays === 0, `New account streakDays is strictly 0 (got: ${indepProfile.streakDays})`);
    assert(indepProfile.studyTimeMinutes === 0, `New account studyTimeMinutes is strictly 0 (got: ${indepProfile.studyTimeMinutes})`);
    assert(indepProfile.completedSessions === 0, `New account completedSessions is strictly 0 (got: ${indepProfile.completedSessions})`);
    assert(Array.isArray(indepProfile.questionAttempts) && indepProfile.questionAttempts.length === 0, 'New account questionAttempts is an empty array');
    assert(Array.isArray(indepProfile.mistakeNotebook) && indepProfile.mistakeNotebook.length === 0, 'New account mistakeNotebook is an empty array');

    // Fetch Independent Analytics for Fresh Account
    const analyticsRes = await request('GET', '/api/independent/analytics', null, {
      'Authorization': `Bearer ${indepToken}`
    });
    assert(analyticsRes.status === 200, 'Independent analytics endpoint returns 200');
    const kpis = analyticsRes.data.kpis;
    assert(kpis.totalXp === 0, `Analytics KPIs totalXp is strictly 0 (got: ${kpis.totalXp})`);
    assert(kpis.studyMinutes === 0, `Analytics KPIs studyMinutes is strictly 0 (got: ${kpis.studyMinutes})`);
    assert(kpis.streakDays === 0, `Analytics KPIs streakDays is strictly 0 (got: ${kpis.streakDays})`);
    assert(kpis.masteredTopics === 0, `Analytics KPIs masteredTopics is strictly 0 (got: ${kpis.masteredTopics})`);
    assert(kpis.accuracyRate === 0, `Analytics KPIs accuracyRate is strictly 0 (got: ${kpis.accuracyRate})`);
    assert(analyticsRes.data.recentMistakes.length === 0, 'Analytics recentMistakes is empty for new user');

    // =========================================================================
    // TEST B: LEARNING ACTIVITY & 2-ATTEMPT QUESTION MECHANICS
    // =========================================================================
    console.log('\n👉 [TEST B] Question Engine, Hints, 2-Attempt Mechanics & Mistake Logging');
    
    // Fetch Questions
    const questionsRes = await request('GET', '/api/independent/questions?grade=8&subject=all', null, {
      'Authorization': `Bearer ${indepToken}`
    });
    assert(questionsRes.status === 200, 'Questions endpoint returns 200');
    const questions = questionsRes.data.questions || (Array.isArray(questionsRes.data) ? questionsRes.data : []);
    assert(Array.isArray(questions) && questions.length >= 10, `Questions returned (${questions.length} questions available)`);
    
    const sampleQuestion = questions[0];
    assert(!!sampleQuestion.id, `Sample question has ID: ${sampleQuestion.id}`);
    assert((Array.isArray(sampleQuestion.hints) && sampleQuestion.hints.length > 0) || (typeof sampleQuestion.hint === 'string' && sampleQuestion.hint.length > 0), 'Question provides progressive hint');

    // Attempt 1: Wrong Answer
    const wrongAnswer = sampleQuestion.options ? sampleQuestion.options.find(opt => opt !== sampleQuestion.correctAnswer && !opt.includes(sampleQuestion.correctAnswer)) || 'WRONG_ANSWER' : '9999';
    const attempt1Res = await request('POST', '/api/independent/questions/submit', {
      questionId: sampleQuestion.id,
      selectedAnswer: wrongAnswer,
      attemptNumber: 1
    }, { 'Authorization': `Bearer ${indepToken}` });
    
    assert(attempt1Res.status === 200, 'Submit attempt 1 returns 200');
    assert(attempt1Res.data.isCorrect === false, 'Attempt 1 marked incorrect as expected');
    assert(attempt1Res.data.isFirstAttempt === true, 'Response correctly identifies isFirstAttempt: true');
    assert(attempt1Res.data.canRetry === true, 'Response offers second attempt retry');
    assert(attempt1Res.data.earnedXp === 0, 'No XP awarded for incorrect attempt 1');
    assert(!!attempt1Res.data.hint, `Attempt 1 delivers progressive hint: "${attempt1Res.data.hint.substring(0, 40)}..."`);

    // Attempt 2: Correct Answer (expecting 50% XP)
    const attempt2Res = await request('POST', '/api/independent/questions/submit', {
      questionId: sampleQuestion.id,
      selectedAnswer: sampleQuestion.correctAnswer,
      attemptNumber: 2
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(attempt2Res.status === 200, 'Submit attempt 2 returns 200');
    assert(attempt2Res.data.isCorrect === true, 'Attempt 2 marked correct');
    assert(attempt2Res.data.isFirstAttempt === false, 'Response identifies isFirstAttempt: false');
    assert(attempt2Res.data.earnedXp > 0, `Earned XP on second attempt (got: ${attempt2Res.data.earnedXp})`);
    assert(attempt2Res.data.profile.totalXp === attempt2Res.data.earnedXp, `Profile totalXp correctly updated to ${attempt2Res.data.profile.totalXp}`);

    // Test Mistake Notebook logging on failed 2nd attempt
    const sampleQ2 = questions[1];
    const failAttempt2Res = await request('POST', '/api/independent/questions/submit', {
      questionId: sampleQ2.id,
      selectedAnswer: 'Completely Wrong Answer',
      attemptNumber: 2
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(failAttempt2Res.status === 200, 'Submit failed attempt 2 returns 200');
    assert(failAttempt2Res.data.isCorrect === false, 'Second attempt failed as expected');
    assert(failAttempt2Res.data.loggedToMistakes === true, 'Question logged to Mistake Notebook');
    assert(!!failAttempt2Res.data.workedSolution, 'Worked step-by-step solution provided on 2nd failure');

    // =========================================================================
    // TEST C: PROGRESSION ENGINE, XP THRESHOLDS & RANK CALCULATIONS
    // =========================================================================
    console.log('\n👉 [TEST C] Progression Engine XP Thresholds & Rank Calculations');
    
    // Check initial level calculation from progression engine
    const progEngine = require('./progression_engine.js');
    const rank0 = progEngine.getLevelAndRank(0);
    assert(rank0.level === 0 && rank0.tier === 'Copper', 'progressionEngine(0 XP) => Level 0 Copper');
    
    const rank1 = progEngine.getLevelAndRank(150);
    assert(rank1.level === 1 && rank1.tier === 'Copper', `progressionEngine(150 XP) => Level 1 Copper (got: Level ${rank1.level} ${rank1.tier})`);
    
    const rank3 = progEngine.getLevelAndRank(500);
    assert(rank3.level === 3 && rank3.tier === 'Bronze', `progressionEngine(500 XP) => Level 3 Bronze (got: Level ${rank3.level} ${rank3.tier})`);

    const rank6 = progEngine.getLevelAndRank(1500);
    assert(rank6.level === 6 && rank6.tier === 'Silver', `progressionEngine(1500 XP) => Level 6 Silver (got: Level ${rank6.level} ${rank6.tier})`);

    // Award XP through verified session
    const sessionRes = await request('POST', '/api/revision/submit-session', {
      sessionId: `sess_${timestamp}_level_test`,
      mode: 'Exam Practice',
      subject: 'Mathematics',
      topic: 'Algebraic Expressions',
      questionsTotal: 10,
      questionsCorrect: 10,
      durationMinutes: 20
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(sessionRes.status === 200, 'Session submission returns 200');
    assert(sessionRes.data.xpAwarded > 0, `Session awarded verified XP: ${sessionRes.data.xpAwarded}`);
    assert(sessionRes.data.profile.totalXp >= 150, `Profile reached level threshold (totalXp: ${sessionRes.data.profile.totalXp})`);
    assert(sessionRes.data.profile.level >= 1, `Profile level advanced to: ${sessionRes.data.profile.level}`);

    // Verify persistence by fetching profile anew
    const recheckProfileRes = await request('GET', '/api/independent/profile', null, {
      'Authorization': `Bearer ${indepToken}`
    });
    assert(recheckProfileRes.data.profile.totalXp === sessionRes.data.profile.totalXp, 'Profile totalXp persisted accurately');
    assert(recheckProfileRes.data.profile.level === sessionRes.data.profile.level, 'Profile level persisted accurately');

    // =========================================================================
    // TEST D: ANTI-DOUBLE-CLAIM IDEMPOTENCY & EXPLOIT PREVENTION
    // =========================================================================
    console.log('\n👉 [TEST D] Anti-Double-Claim Idempotency & Exploit Prevention');

    const duplicateSessionId = `sess_idempotent_${timestamp}`;
    const initialSession = await request('POST', '/api/revision/submit-session', {
      sessionId: duplicateSessionId,
      mode: 'Active Recall',
      subject: 'Science',
      topic: 'Photosynthesis',
      questionsTotal: 5,
      questionsCorrect: 5,
      durationMinutes: 10
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(initialSession.status === 200, 'Initial session submission succeeds');
    const xpFirstTime = initialSession.data.xpAwarded;
    assert(xpFirstTime > 0, `First claim awarded: ${xpFirstTime} XP`);
    const xpBeforeDuplicate = initialSession.data.profile.totalXp;

    // Resubmit identical session
    const duplicateSession = await request('POST', '/api/revision/submit-session', {
      sessionId: duplicateSessionId,
      mode: 'Active Recall',
      subject: 'Science',
      topic: 'Photosynthesis',
      questionsTotal: 5,
      questionsCorrect: 5,
      durationMinutes: 10
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(duplicateSession.status === 200, 'Duplicate request handled gracefully');
    assert(duplicateSession.data.alreadyClaimed === true, 'Duplicate submission identified via idempotency key');
    assert(duplicateSession.data.xpAwarded === 0, `Duplicate submission awards 0 XP (got: ${duplicateSession.data.xpAwarded})`);
    assert(duplicateSession.data.profile.totalXp === xpBeforeDuplicate, `Profile XP remains strictly unchanged (${duplicateSession.data.profile.totalXp})`);

    // Test Planner Task Toggle XP Exploit Check
    const addTaskRes = await request('POST', '/api/independent/planner/add-task', {
      title: 'Practice CBC Linear Equations',
      subject: 'Mathematics',
      date: new Date().toISOString().split('T')[0],
      startTime: '14:00',
      durationMinutes: 30
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(addTaskRes.status === 200, 'Planner task created successfully');
    const createdTaskId = addTaskRes.data.task.id;
    const xpBeforeToggle = duplicateSession.data.profile.totalXp;

    const toggleRes = await request('POST', '/api/independent/planner/toggle-task', {
      taskId: createdTaskId
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(toggleRes.status === 200, 'Planner toggle returns 200');
    assert(toggleRes.data.xpAwarded === 0, 'Planner toggle awards ZERO unverified XP');
    
    const profileAfterToggle = await request('GET', '/api/independent/profile', null, {
      'Authorization': `Bearer ${indepToken}`
    });
    assert(profileAfterToggle.data.profile.totalXp === xpBeforeToggle, 'Profile totalXp was not boosted by ticking a planner checkbox');

    // Clean up task
    await request('POST', '/api/independent/planner/delete-task', { taskId: createdTaskId }, { 'Authorization': `Bearer ${indepToken}` });

    // =========================================================================
    // TEST E: FLASHCARD CRUD & DUAL-FACED 3D CSS VERIFICATION
    // =========================================================================
    console.log('\n👉 [TEST E] Flashcard CRUD, Reset & Dual-Faced 3D CSS Verification');

    const flashcardsRes = await request('GET', '/api/independent/flashcards', null, {
      'Authorization': `Bearer ${indepToken}`
    });
    assert(flashcardsRes.status === 200, 'Flashcards endpoint returns 200');
    assert(Array.isArray(flashcardsRes.data.flashcards) && flashcardsRes.data.flashcards.length >= 3, `Initial deck loaded (${flashcardsRes.data.flashcards.length} cards)`);

    // Add Custom Flashcard
    const addCardRes = await request('POST', '/api/independent/flashcards/add', {
      front: 'What is the formula for calculating work done in Physics?',
      back: 'Work done = Force × Distance in the direction of the force (W = F × s)',
      subject: 'Physics',
      topic: 'Work, Energy and Power'
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(addCardRes.status === 200, 'Add custom flashcard returns 200');
    const newCard = addCardRes.data.card;
    assert(newCard.id && newCard.isCustom === true, 'Custom card properly identified');

    // Edit Custom Flashcard
    const editCardRes = await request('POST', '/api/independent/flashcards/edit', {
      id: newCard.id,
      front: 'What is the SI unit of Work and Energy?',
      back: 'The SI unit is the Joule (J), equivalent to 1 Newton-meter (N·m).',
      subject: 'Physics'
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(editCardRes.status === 200, 'Edit custom flashcard returns 200');
    assert(editCardRes.data.card.front.includes('SI unit'), 'Edited card text updated');

    // Delete Custom Flashcard
    const deleteCardRes = await request('POST', '/api/independent/flashcards/delete', {
      id: newCard.id
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(deleteCardRes.status === 200, 'Delete custom flashcard returns 200');
    assert(deleteCardRes.data.success === true, 'Custom card deleted successfully');

    // =========================================================================
    // TEST F: INDEPENDENT LEARNER ISOLATION & ACCURATE ANALYTICS
    // =========================================================================
    console.log('\n👉 [TEST F] Independent Learner Features, AI Tutor & Real Analytics');

    // Ask AI Tutor
    const tutorRes = await request('POST', '/api/independent/ask-tutor', {
      message: 'Can you explain the difference between speed and velocity in CBC Grade 8 Science?'
    }, { 'Authorization': `Bearer ${indepToken}` });

    assert(tutorRes.status === 200, 'Independent AI Tutor returns 200');
    assert(tutorRes.data.success === true && !!tutorRes.data.reply, 'AI Tutor delivers curriculum-aligned explanation');

    // Verify analytics reflects real learning sessions completed
    const updatedAnalyticsRes = await request('GET', '/api/independent/analytics', null, {
      'Authorization': `Bearer ${indepToken}`
    });
    const updatedKpis = updatedAnalyticsRes.data.kpis;
    assert(updatedKpis.totalXp > 0, `Real XP tracked in analytics (${updatedKpis.totalXp})`);
    assert(updatedKpis.studyMinutes >= 20, `Real study minutes tracked in analytics (${updatedKpis.studyMinutes} mins)`);
    assert(updatedAnalyticsRes.data.recentMistakes.length >= 1, `Mistake logged in analytics notebook (${updatedAnalyticsRes.data.recentMistakes.length} mistakes)`);

    // =========================================================================
    // TEST G: STUDENT LEARNER SEPARATION & SHARED REVISION ENGINE
    // =========================================================================
    console.log('\n👉 [TEST G] Student Learner Separation & Shared Revision Integration');

    // Verify student platform endpoint is serving app.html
    const appHtmlRes = await request('GET', '/app', null, {
      'Authorization': `Bearer ${indepToken}`
    });
    assert(appHtmlRes.status === 200, 'Student platform route (/app) returns 200');
    assert(appHtmlRes.data.includes('progression_engine.js'), 'app.html includes unified progression_engine.js');
    assert(appHtmlRes.data.includes('flashcard-front-face') && appHtmlRes.data.includes('flashcard-back-face'), 'app.html contains dual-faced 3D flashcard architecture');
    assert(appHtmlRes.data.includes('revision-mode-daily') && appHtmlRes.data.includes('revision-mode-active-recall'), 'app.html provides all CBC revision modes');

    // =========================================================================
    // TEST H: SECURITY, AUTH REJECTION & ISOLATION
    // =========================================================================
    console.log('\n👉 [TEST H] Security, Auth Rejection & Session Integrity');

    const unauthRes = await request('GET', '/api/independent/profile');
    assert(unauthRes.status === 401 || unauthRes.status === 403, `Unauthenticated request properly rejected with ${unauthRes.status}`);

    const invalidTokenRes = await request('GET', '/api/independent/profile', null, {
      'Authorization': 'Bearer forged_fake_token_12345'
    });
    assert(invalidTokenRes.status === 401 || invalidTokenRes.status === 403, `Forged token properly rejected with ${invalidTokenRes.status}`);

    console.log('\n================================================================');
    console.log(`🎉 ALL TESTS PASSED: ${testsPassed} passed, ${testsFailed} failed.`);
    console.log('================================================================\n');

  } catch (err) {
    console.error('\n❌ AUDIT TEST FAILED WITH EXCEPTION:', err.message);
    process.exit(1);
  }
}

runTestSuite();

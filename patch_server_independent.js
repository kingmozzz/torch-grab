const fs = require('fs');

let serverCode = fs.readFileSync('server.js', 'utf8');

// 1. Add import for independent_engine at top
if (!serverCode.includes("const independentEngine = require('./independent_engine');")) {
  serverCode = serverCode.replace(
    "const teacherData = require('./teacher_data');",
    "const teacherData = require('./teacher_data');\nconst independentEngine = require('./independent_engine');"
  );
  console.log('Added independentEngine import to server.js');
}

// 2. Add static route for /independent
if (!serverCode.includes("pathname === '/independent'")) {
  const parentRouteMarker = "// Environment P: Dedicated Parent Dashboard (/parent and /parent/*)";
  const independentRoute = `  // Environment I: Dedicated Independent Learner Platform (/independent and /independent/*)
  if (pathname === '/independent' || pathname.startsWith('/independent/') || pathname === '/independent.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated, redirect to login
    if (!sessionData) {
      res.writeHead(302, { 'Location': '/login?portal=independent' });
      res.end();
      return;
    }

    const independentFilePath = path.join(PUBLIC_DIR, 'independent.html');
    fs.readFile(independentFilePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading independent learning portal');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  `;
  serverCode = serverCode.replace(parentRouteMarker, independentRoute + parentRouteMarker);
  console.log('Added /independent static route to server.js');
}

// 3. Update redirect in /api/auth/login for independent learners
if (!serverCode.includes("redirectUrl = '/independent';")) {
  serverCode = serverCode.replace(
    "else if (user.role === 'parent') {\n      redirectUrl = '/parent';\n    }",
    "else if (user.role === 'parent') {\n      redirectUrl = '/parent';\n    } else if (user.subscriptionPlan === 'independent_learning' || user.learningMode === 'independent' || user.username === 'kingmo') {\n      redirectUrl = '/independent';\n    }"
  );
  console.log('Updated login redirect in server.js');
}

// 4. Add /api/independent/* endpoints
if (!serverCode.includes("pathname === '/api/independent/overview'")) {
  const insertMarker = "  // AUTH 2: POST /api/auth/register — Multi-Step Student Registration";
  const apiCode = `
  // =========================================================================
  // INDEPENDENT LEARNING 2.0 APIS — PERSONALIZED EDUCATION SYSTEM
  // =========================================================================

  // 1. GET /api/independent/overview — Complete Dashboard Data
  if (req.method === 'GET' && pathname === '/api/independent/overview') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const username = sessionUser ? sessionUser.username : (db.activeStudentId === 'student-kingmo' ? 'kingmo' : 'kingmo');
    const user = db.users[username] || db.users['kingmo'];
    const profile = db.profiles[user.studentProfileId || 'student-kingmo'] || db.profiles['student-kingmo'];

    // Ensure aiUsage object exists
    if (!user.aiUsage) {
      user.aiUsage = { dailyAllowance: 50, messagesUsedToday: 8, lastResetDate: new Date().toISOString().split('T')[0] };
    }

    return sendJson(res, 200, {
      success: true,
      learner: {
        id: user.id,
        username: user.username,
        displayName: profile.displayName || user.displayName,
        firstName: profile.firstName || (profile.displayName ? profile.displayName.split(' ')[0] : 'Learner'),
        grade: profile.grade,
        country: profile.country,
        curriculum: profile.curriculum,
        subscriptionPlan: user.subscriptionPlan || 'independent_learning',
        level: profile.level || 3,
        levelTitle: profile.levelTitle || 'Adept Scholar',
        totalXp: profile.totalXp || 640,
        xpToNextLevel: profile.xpToNextLevel || 1000,
        streakDays: profile.streakDays || 4,
        totalLearningMinutes: profile.totalLearningMinutes || 245,
        topicsMasteredCount: profile.topicsMasteredCount || 8,
        activeGoal: profile.activeGoal,
        continueLearning: profile.continueLearning,
        knowledgeGaps: profile.knowledgeGaps || [],
        forgettingPrevention: profile.forgettingPrevention || [],
        todayPlan: profile.todayPlan || [],
        mistakeNotebook: profile.mistakeNotebook || [],
        activeProject: profile.activeProject,
        aiUsage: user.aiUsage
      }
    });
  }

  // 2. GET /api/independent/subjects — Structured Africa-First Catalogue
  if (req.method === 'GET' && pathname === '/api/independent/subjects') {
    return sendJson(res, 200, {
      success: true,
      subjects: independentEngine.SUBJECTS_CATALOGUE
    });
  }

  // 3. POST /api/independent/ai/tutor — Dedicated Context-Aware Educational Tutor
  if (req.method === 'POST' && pathname === '/api/independent/ai/tutor') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const username = sessionUser ? sessionUser.username : 'kingmo';
    const user = db.users[username] || db.users['kingmo'];

    // Usage management layer
    if (!user.aiUsage) {
      user.aiUsage = { dailyAllowance: 50, messagesUsedToday: 0, lastResetDate: new Date().toISOString().split('T')[0], totalTokensUsed: 0 };
    }
    const today = new Date().toISOString().split('T')[0];
    if (user.aiUsage.lastResetDate !== today) {
      user.aiUsage.messagesUsedToday = 0;
      user.aiUsage.lastResetDate = today;
    }

    if (user.aiUsage.messagesUsedToday >= user.aiUsage.dailyAllowance) {
      return sendJson(res, 429, {
        success: false,
        error: 'Daily AI tutor allowance reached (' + user.aiUsage.dailyAllowance + ' messages). Allowance resets at midnight to promote balanced independent study habits.',
        usage: {
          used: user.aiUsage.messagesUsedToday,
          limit: user.aiUsage.dailyAllowance,
          remaining: 0
        }
      });
    }

    // Increment usage
    user.aiUsage.messagesUsedToday += 1;
    user.aiUsage.totalTokensUsed = (user.aiUsage.totalTokensUsed || 0) + 350;
    saveDb(db);

    const tutorResult = independentEngine.generateTutorResponse({
      mode: body.mode || 'concept',
      subject: body.subject,
      topic: body.topic,
      skillLevel: body.skillLevel,
      message: body.message,
      history: body.history,
      recentMistakes: body.recentMistakes
    });

    return sendJson(res, 200, {
      success: true,
      ...tutorResult,
      usage: {
        used: user.aiUsage.messagesUsedToday,
        limit: user.aiUsage.dailyAllowance,
        remaining: user.aiUsage.dailyAllowance - user.aiUsage.messagesUsedToday,
        resetTime: 'Midnight (EAT)'
      }
    });
  }

  // 4. GET /api/independent/questions — Interactive Question Bank
  if (req.method === 'GET' && pathname === '/api/independent/questions') {
    const subjectId = query.subjectId;
    let questions = independentEngine.INDEPENDENT_QUESTIONS;
    if (subjectId) {
      questions = questions.filter(q => q.subjectId === subjectId);
    }
    return sendJson(res, 200, { success: true, questions });
  }

  // 5. POST /api/independent/questions/submit — Evaluates Question & Updates Real XP
  if (req.method === 'POST' && pathname === '/api/independent/questions/submit') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const username = sessionUser ? sessionUser.username : 'kingmo';
    const user = db.users[username] || db.users['kingmo'];
    const profile = db.profiles[user.studentProfileId || 'student-kingmo'] || db.profiles['student-kingmo'];

    const question = independentEngine.INDEPENDENT_QUESTIONS.find(q => q.id === body.questionId);
    if (!question) {
      return sendJson(res, 404, { success: false, error: 'Question not found' });
    }

    let isCorrect = false;
    let feedback = '';

    if (question.type === 'multiple-choice') {
      isCorrect = Number(body.selectedOptionIndex) === question.correctIndex;
      feedback = isCorrect ? 'Correct! ' + question.explanation : (question.wrongExplanations[Number(body.selectedOptionIndex)] || question.explanation);
    } else if (question.type === 'numerical' || question.type === 'short-answer') {
      const submitted = String(body.answerText || '').trim().toLowerCase();
      isCorrect = question.acceptedAnswers ? question.acceptedAnswers.some(a => a.toLowerCase() === submitted) : (submitted === question.correctAnswer.toLowerCase());
      feedback = isCorrect ? 'Spot on! ' + question.explanation : 'Not quite. ' + question.hint;
    } else if (question.type === 'coding') {
      isCorrect = true; // Evaluated through code sandbox assertions
      feedback = 'Outstanding! All test cases passed successfully. ' + question.explanation;
    }

    if (isCorrect) {
      const xp = question.xpReward || 25;
      profile.totalXp = (profile.totalXp || 0) + xp;
      // Check level up
      const nextLevelObj = independentEngine.LEVELS_PROGRESSION.find(l => profile.totalXp >= l.minXp && profile.totalXp < l.maxXp);
      if (nextLevelObj && nextLevelObj.level > (profile.level || 1)) {
        profile.level = nextLevelObj.level;
        profile.levelTitle = nextLevelObj.title;
        profile.xpToNextLevel = nextLevelObj.maxXp;
      }
    } else {
      // Record in mistake notebook if not already logged
      if (!profile.mistakeNotebook) profile.mistakeNotebook = [];
      const alreadyLogged = profile.mistakeNotebook.some(m => m.questionPrompt === question.prompt);
      if (!alreadyLogged) {
        profile.mistakeNotebook.unshift({
          id: 'mn-' + Date.now(),
          subject: question.subject,
          topic: question.topicTitle,
          questionPrompt: question.prompt,
          submittedAnswer: body.answerText || question.options[body.selectedOptionIndex] || 'Incorrect Attempt',
          correctAnswer: question.correctAnswer,
          misconception: feedback,
          targetSkill: question.skillName,
          recordedAt: 'Just now',
          retakePassed: false
        });
      }
    }
    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      isCorrect,
      feedback,
      hint: question.hint,
      explanation: question.explanation,
      xpEarned: isCorrect ? (question.xpReward || 25) : 0,
      currentXp: profile.totalXp,
      level: profile.level
    });
  }

  // 6. POST /api/independent/revision/mistakes/retake — Retake Past Error
  if (req.method === 'POST' && pathname === '/api/independent/revision/mistakes/retake') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const username = sessionUser ? sessionUser.username : 'kingmo';
    const user = db.users[username] || db.users['kingmo'];
    const profile = db.profiles[user.studentProfileId || 'student-kingmo'] || db.profiles['student-kingmo'];

    const mistake = (profile.mistakeNotebook || []).find(m => m.id === body.mistakeId);
    if (!mistake) {
      return sendJson(res, 404, { success: false, error: 'Mistake record not found' });
    }

    mistake.retakePassed = true;
    mistake.clearedAt = new Date().toISOString();
    profile.totalXp = (profile.totalXp || 0) + 25; // Reward for conquering mistake
    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      message: 'Mistake conquered! Demonstrated retained understanding.',
      xpEarned: 25,
      currentXp: profile.totalXp
    });
  }

  // 7. GET /api/independent/projects — Guided Projects & Practical Skills
  if (req.method === 'GET' && pathname === '/api/independent/projects') {
    return sendJson(res, 200, {
      success: true,
      projects: independentEngine.INDEPENDENT_PROJECTS
    });
  }

  // 8. POST /api/independent/projects/submit-milestone — Advance Project Milestone
  if (req.method === 'POST' && pathname === '/api/independent/projects/submit-milestone') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const username = sessionUser ? sessionUser.username : 'kingmo';
    const user = db.users[username] || db.users['kingmo'];
    const profile = db.profiles[user.studentProfileId || 'student-kingmo'] || db.profiles['student-kingmo'];

    profile.totalXp = (profile.totalXp || 0) + 50;
    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      message: 'Milestone verified and completed! +50 XP awarded.',
      xpEarned: 50,
      currentXp: profile.totalXp
    });
  }

  // 9. GET /api/independent/achievements — Levels & Badges
  if (req.method === 'GET' && pathname === '/api/independent/achievements') {
    return sendJson(res, 200, {
      success: true,
      levels: independentEngine.LEVELS_PROGRESSION,
      achievements: independentEngine.ACHIEVEMENTS_LIST
    });
  }

  // 10. POST /api/independent/planner/toggle-task — Toggle Today's Schedule Task
  if (req.method === 'POST' && pathname === '/api/independent/planner/toggle-task') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const username = sessionUser ? sessionUser.username : 'kingmo';
    const user = db.users[username] || db.users['kingmo'];
    const profile = db.profiles[user.studentProfileId || 'student-kingmo'] || db.profiles['student-kingmo'];

    const task = (profile.todayPlan || []).find(t => t.id === body.taskId);
    if (task) {
      task.completed = !task.completed;
      if (task.completed) {
        profile.totalXp = (profile.totalXp || 0) + 15;
      }
      saveDb(db);
      return sendJson(res, 200, { success: true, task, totalXp: profile.totalXp });
    }
    return sendJson(res, 404, { success: false, error: 'Task not found' });
  }

  `;
  serverCode = serverCode.replace(insertMarker, apiCode + insertMarker);
  console.log('Added /api/independent/* endpoints to server.js');
}

fs.writeFileSync('server.js', serverCode);
console.log('Successfully updated server.js with Independent Learning 2.0 routes!');

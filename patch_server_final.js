const fs = require('fs');
const path = require('path');

const serverFile = path.join(__dirname, 'server.js');
let code = fs.readFileSync(serverFile, 'utf8');

// 1. Add progressionEngine and questionEngine imports if missing
if (!code.includes("const progressionEngine = require('./progression_engine');")) {
  code = code.replace(
    "const independentEngine = require('./independent_engine');",
    "const independentEngine = require('./independent_engine');\nconst progressionEngine = require('./progression_engine');\nconst questionEngine = require('./question_engine');"
  );
}

// 2. Replace legacy calculateLevelAndRank
const legacyCalcRegex = /function calculateLevelAndRank\(totalXp\) \{[\s\S]*?return \{ level, rankTier: rank\.tier, rankName: rank\.name \};\s*\}/;
const unifiedCalc = `function calculateLevelAndRank(totalXp) {
  const info = progressionEngine.getLevelAndRank(totalXp);
  return {
    level: info.level,
    rankTier: info.activeTier ? info.activeTier.name : 'Copper',
    rankName: info.levelTitle,
    activeTier: info.activeTier,
    nextTier: info.nextTier,
    progressPct: info.progressPct,
    xpNeeded: info.xpNeeded
  };
}`;
code = code.replace(legacyCalcRegex, unifiedCalc);

// 3. Update /api/independent/analytics to remove fake fallbacks
const analyticsRegex = /\/\/ Question Accuracy & Counts[\s\S]*?return sendJson\(res, 200, \{[\s\S]*?learningInsights\s*\}\);/;
const cleanAnalytics = `// Question Accuracy & Counts (traceable to saved records, no fake placeholders)
    const attempts = profile.questionAttempts || [];
    const totalAttempts = attempts.length;
    const correctAttempts = attempts.filter(a => a.isCorrect).length;
    const accuracyPercent = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

    // Subject Mastery Breakdown computed from real attempts
    const subjectMap = {};
    attempts.forEach(att => {
      const s = att.subjectId || att.subject || 'General';
      if (!subjectMap[s]) subjectMap[s] = { total: 0, correct: 0 };
      subjectMap[s].total++;
      if (att.isCorrect) subjectMap[s].correct++;
    });

    const subjectMastery = Object.keys(subjectMap).map(s => {
      const data = subjectMap[s];
      const pct = Math.round((data.correct / data.total) * 100);
      return {
        id: s,
        name: s.charAt(0).toUpperCase() + s.slice(1),
        skillsAssessed: data.total,
        skillsMastered: data.correct,
        inProgress: data.total - data.correct,
        masteryPercent: pct
      };
    });

    // Retention & Revision Statistics
    const totalMistakes = (profile.mistakeNotebook || []).length;
    const conqueredMistakes = (profile.mistakeNotebook || []).filter(m => m.retakePassed).length;
    const todayStr = new Date().toISOString().split('T')[0];
    const flashcardsDue = (profile.flashcards || []).filter(fc => fc.nextReviewDate <= todayStr).length;
    const revisionCompletionRate = totalAttempts > 0 
      ? Math.min(100, Math.round(((conqueredMistakes + correctAttempts) / Math.max(1, totalMistakes + totalAttempts)) * 100))
      : 0;

    const learningInsights = [];
    if (totalAttempts === 0) {
      learningInsights.push({
        type: 'action',
        title: 'Welcome to Your Independent Learning Journey',
        message: 'Start your first Topic Practice quiz or 3D Flashcard session to generate your personalized analytics and mastery trends.'
      });
    } else {
      if (accuracyPercent >= 75) {
        learningInsights.push({
          type: 'strength',
          title: \`Strong Performance (\${accuracyPercent}% Overall Accuracy)\`,
          message: \`You have successfully solved \${correctAttempts} of \${totalAttempts} questions attempted. Keep maintaining your revision momentum!\`
        });
      }
      if (flashcardsDue > 0) {
        learningInsights.push({
          type: 'action',
          title: \`\${flashcardsDue} Flashcard\${flashcardsDue > 1 ? 's' : ''} Due for Spaced Review Today\`,
          message: 'Reviewing due flashcards strengthens neural retention before forgetting occurs.'
        });
      }
      if (totalMistakes > conqueredMistakes) {
        learningInsights.push({
          type: 'improvement',
          title: \`\${totalMistakes - conqueredMistakes} Question\${(totalMistakes - conqueredMistakes) > 1 ? 's' : ''} in Mistake Notebook\`,
          message: 'Use Mistake Review to retake missed questions and eliminate misconceptions.'
        });
      }
    }

    return sendJson(res, 200, {
      success: true,
      rangeDays,
      totalVerifiedMinutes: rangeTotalMinutes || profile.totalLearningMinutes || 0,
      questionsAttempted: totalAttempts,
      accuracyPercent,
      topicsMasteredCount: profile.topicsMasteredCount || 0,
      streakDays: profile.streakDays || 0,
      revisionCompletionRate,
      dailyActivity,
      subjectMastery,
      retentionMetrics: {
        totalMistakes,
        conqueredMistakes,
        flashcardsDue,
        retentionScore: totalAttempts > 0 ? accuracyPercent : 0
      },
      learningInsights
    });`;
code = code.replace(analyticsRegex, cleanAnalytics);

// 4. Update /api/independent/questions to support rich questions + parametric + shuffling
const questionsGetRegex = /\/\/ 5\. GET \/api\/independent\/questions — Interactive Question Bank[\s\S]*?return sendJson\(res, 200, \{ success: true, questions \};\s*\}/;
const enhancedQuestionsGet = `// 5. GET /api/independent/questions — Interactive Question Bank
  if (req.method === 'GET' && pathname === '/api/independent/questions') {
    const urlObj = new URL(req.url, 'http://localhost');
    const subjectId = urlObj.searchParams.get('subjectId');
    const topicId = urlObj.searchParams.get('topicId');
    const includeParametric = urlObj.searchParams.get('parametric') === 'true';

    let questions = [...(independentEngine.INDEPENDENT_QUESTIONS || []), ...(questionEngine.MASTER_QUESTIONS || [])];
    const seen = new Set();
    questions = questions.filter(q => {
      if (seen.has(q.id)) return false;
      seen.add(q.id);
      return true;
    });

    if (subjectId && subjectId !== 'all') {
      questions = questions.filter(q => q.subjectId === subjectId);
    }
    if (topicId && topicId !== 'all') {
      questions = questions.filter(q => q.topicId === topicId);
    }

    if (includeParametric && topicId) {
      const generated = questionEngine.generateParametricQuestion(topicId);
      questions.unshift(generated);
    }

    const shuffled = questions.map(q => questionEngine.shuffleOptions(q));
    return sendJson(res, 200, { success: true, questions: shuffled });
  }`;
code = code.replace(questionsGetRegex, enhancedQuestionsGet);

// 5. Update /api/independent/questions/submit to support 2 attempts, hints, retry, skipping, and duplicate prevention
const questionsSubmitRegex = /\/\/ 6\. POST \/api\/independent\/questions\/submit — Evaluates Question & Updates Real XP[\s\S]*?saveDb\(db\);[\s\S]*?return sendJson\(res, 200, \{[\s\S]*?newlyUnlocked: xpResult \? xpResult\.newlyUnlocked : \[\]\s*\}\);\s*\}/;
const enhancedQuestionsSubmit = `// 6. POST /api/independent/questions/submit — Evaluates Question & Updates Real XP
  if (req.method === 'POST' && pathname === '/api/independent/questions/submit') {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const allQuestions = [...(independentEngine.INDEPENDENT_QUESTIONS || []), ...(questionEngine.MASTER_QUESTIONS || [])];
    let question = allQuestions.find(q => q.id === body.questionId);
    if (!question && body.question) {
      question = body.question;
    }
    if (!question) {
      return sendJson(res, 404, { success: false, error: 'Question not found' });
    }

    const isSkipped = Boolean(body.isSkipped);
    const attemptNumber = parseInt(body.attemptNumber || '1', 10);
    let isCorrect = false;
    let feedback = '';

    if (!isSkipped) {
      if (question.type === 'multiple-choice' || question.type === 'mcq') {
        let selectedIdx = body.selectedOptionIndex !== undefined ? Number(body.selectedOptionIndex) : -1;
        if (selectedIdx === -1 && body.answer !== undefined) {
          selectedIdx = question.options ? question.options.findIndex(opt => opt === body.answer || opt.startsWith(body.answer)) : -1;
          if (selectedIdx === -1 && !isNaN(body.answer)) selectedIdx = Number(body.answer);
        }
        isCorrect = (selectedIdx === question.correctIndex);
        feedback = isCorrect 
          ? ('Correct! ' + question.explanation) 
          : ((question.wrongExplanations && question.wrongExplanations[selectedIdx]) || question.explanation);
      } else {
        const submitted = String(body.answerText || body.answer || '').trim().toLowerCase();
        isCorrect = question.acceptedAnswers 
          ? question.acceptedAnswers.some(a => a.toLowerCase() === submitted) 
          : (question.correctAnswer && submitted === question.correctAnswer.toLowerCase());
        feedback = isCorrect 
          ? ('Spot on! ' + question.explanation) 
          : ('Not quite. ' + (question.hint2 || question.hint1 || question.hint || question.explanation));
      }
    } else {
      feedback = 'Question skipped. Solution: ' + question.explanation;
    }

    // Record question attempt
    if (!profile.questionAttempts) profile.questionAttempts = [];
    profile.questionAttempts.push({
      id: 'att-' + Date.now(),
      questionId: question.id,
      subjectId: question.subjectId || question.subject,
      isCorrect,
      isSkipped,
      attemptNumber,
      submittedAnswer: body.answerText || (question.options ? question.options[body.selectedOptionIndex] : (isSkipped ? 'Skipped' : '')),
      timestamp: new Date().toISOString()
    });

    // Record qualifying study time only if attempted (not skipped)
    if (!isSkipped) {
      independentEngine.recordQualifyingActivity(profile, 'question-practice', 5);
      profile.totalQuestionsAnswered = (profile.totalQuestionsAnswered || 0) + 1;
      if (isCorrect) profile.totalCorrectAnswers = (profile.totalCorrectAnswers || 0) + 1;
    }

    let xpResult = null;
    let canRetry = false;

    if (isCorrect) {
      // 1st attempt: 100% XP; 2nd attempt: 50% XP
      const baseReward = question.xpReward || 25;
      const actualReward = attemptNumber === 2 ? Math.round(baseReward / 2) : baseReward;
      const activityId = 'q-' + question.id;
      xpResult = progressionEngine.awardLearnerXp(profile, actualReward, activityId, 'Solved ' + (question.topicTitle || question.strand || 'Concept'));
    } else if (!isSkipped) {
      if (attemptNumber === 1) {
        canRetry = true;
      } else {
        // 2nd attempt failed => log to mistake notebook
        if (!profile.mistakeNotebook) profile.mistakeNotebook = [];
        const alreadyLogged = profile.mistakeNotebook.some(m => m.questionPrompt === question.prompt);
        if (!alreadyLogged) {
          profile.mistakeNotebook.unshift({
            id: 'mn-' + Date.now(),
            subject: question.subject,
            topic: question.topicTitle || question.strand || 'General',
            questionPrompt: question.prompt,
            submittedAnswer: body.answerText || (question.options ? question.options[body.selectedOptionIndex] : 'Incorrect Attempt'),
            correctAnswer: question.correctAnswer,
            misconception: feedback,
            targetSkill: question.skillName || 'Diagnostic Competency',
            recordedAt: 'Just now',
            retakePassed: false
          });
        }
      }
    }

    const rankInfo = progressionEngine.getLevelAndRank(profile.totalXp || 0);
    profile.level = rankInfo.level;
    profile.rankTier = rankInfo.activeTier ? rankInfo.activeTier.name : 'Copper';
    profile.rankName = rankInfo.levelTitle;

    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      isCorrect,
      isSkipped,
      canRetry,
      feedback,
      hint: attemptNumber === 1 ? (question.hint1 || question.hint) : (question.hint2 || question.hint1 || question.hint),
      explanation: question.explanation,
      xpEarned: isCorrect && xpResult && xpResult.awarded ? xpResult.xpEarned : 0,
      totalXp: profile.totalXp,
      level: rankInfo.level,
      levelTitle: rankInfo.levelTitle,
      rank: rankInfo,
      levelUp: xpResult ? xpResult.levelUp : null,
      newlyUnlocked: xpResult ? xpResult.newlyUnlocked : []
    });
  }`;
code = code.replace(questionsSubmitRegex, enhancedQuestionsSubmit);

// 6. Add Flashcards edit, delete, reset endpoints and planner delete/edit endpoints
const flashcardEndpointsToAdd = `
  // FLASHCARDS: POST /api/independent/flashcards/edit — Edit Custom Flashcard
  if (req.method === 'POST' && (pathname === '/api/independent/flashcards/edit' || pathname === '/api/flashcards/edit')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const card = (profile.flashcards || []).find(c => c.id === body.cardId);
    if (!card) return sendJson(res, 404, { success: false, error: 'Card not found' });

    if (body.front) card.front = String(body.front).trim();
    if (body.back) card.back = String(body.back).trim();
    if (body.subject) card.subject = body.subject;
    if (body.topic) card.topic = body.topic;

    saveDb(db);
    return sendJson(res, 200, { success: true, card });
  }

  // FLASHCARDS: POST /api/independent/flashcards/delete — Delete Flashcard
  if (req.method === 'POST' && (pathname === '/api/independent/flashcards/delete' || pathname === '/api/flashcards/delete')) {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const initialLen = (profile.flashcards || []).length;
    profile.flashcards = (profile.flashcards || []).filter(c => c.id !== body.cardId);
    saveDb(db);
    return sendJson(res, 200, { success: true, deleted: profile.flashcards.length < initialLen });
  }

  // FLASHCARDS: POST /api/independent/flashcards/reset — Reset Deck
  if (req.method === 'POST' && (pathname === '/api/independent/flashcards/reset' || pathname === '/api/flashcards/reset')) {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const today = new Date().toISOString().split('T')[0];
    (profile.flashcards || []).forEach(c => {
      c.nextReviewDate = today;
      c.repetitions = 0;
      c.intervalDays = 1;
    });

    saveDb(db);
    return sendJson(res, 200, { success: true, count: (profile.flashcards || []).length });
  }
`;

if (!code.includes('/api/independent/flashcards/edit')) {
  code = code.replace(
    "// 10. GET /api/independent/mistakes — Mistake Notebook Records",
    flashcardEndpointsToAdd + "\n  // 10. GET /api/independent/mistakes — Mistake Notebook Records"
  );
}

// 7. Update planner toggle-task and add delete-task and edit-task
const plannerToggleRegex = /\/\/ 15\. POST \/api\/independent\/planner\/toggle-task — Toggle Today's Schedule Task[\s\S]*?saveDb\(db\);[\s\S]*?return sendJson\(res, 200, \{[\s\S]*?levelUp: xpRes\.levelUp\s*\}\);\s*\}/;
const enhancedPlannerEndpoints = `// 15. POST /api/independent/planner/toggle-task — Toggle Today's Schedule Task
  if (req.method === 'POST' && pathname === '/api/independent/planner/toggle-task') {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const task = (profile.todayPlan || []).find(t => t.id === body.taskId);
    if (!task) return sendJson(res, 404, { success: false, error: 'Task not found' });

    task.completed = !task.completed;
    task.status = task.completed ? 'completed' : 'pending';
    // Per Requirement 9: Do not award unverified XP for simply checking a box
    saveDb(db);
    return sendJson(res, 200, { success: true, task, totalXp: profile.totalXp });
  }

  // PLANNER: POST /api/independent/planner/delete-task — Delete Study Task
  if (req.method === 'POST' && pathname === '/api/independent/planner/delete-task') {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const initialLen = (profile.todayPlan || []).length;
    profile.todayPlan = (profile.todayPlan || []).filter(t => t.id !== body.taskId);
    saveDb(db);
    return sendJson(res, 200, { success: true, deleted: profile.todayPlan.length < initialLen });
  }

  // PLANNER: POST /api/independent/planner/edit-task — Edit Study Task
  if (req.method === 'POST' && pathname === '/api/independent/planner/edit-task') {
    const body = await parseBody(req);
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) return sendJson(res, 401, { success: false, error: 'Authentication required' });
    const { profile } = ctx;

    const task = (profile.todayPlan || []).find(t => t.id === body.taskId);
    if (!task) return sendJson(res, 404, { success: false, error: 'Task not found' });

    if (body.title) task.title = String(body.title).trim();
    if (body.subject) task.subject = body.subject;
    if (body.duration) task.duration = parseInt(body.duration, 10);
    if (body.timeSlot) task.timeSlot = body.timeSlot;
    if (body.date) task.date = body.date;
    if (body.status) task.status = body.status;
    if (body.activityType) task.activityType = body.activityType;

    saveDb(db);
    return sendJson(res, 200, { success: true, task });
  }`;
code = code.replace(plannerToggleRegex, enhancedPlannerEndpoints);

// 8. Update /api/revision/submit-session to use progressionEngine.awardLearnerXp with idempotency key
const revisionSubmitRegex = /\/\/ REVISION SUBMIT: POST \/api\/revision\/submit-session[\s\S]*?return sendJson\(res, 200, \{[\s\S]*?profile\s*\}\);\s*\}/;
const enhancedRevisionSubmit = `// REVISION SUBMIT: POST /api/revision/submit-session
  if (req.method === 'POST' && pathname === '/api/revision/submit-session') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = body.studentId || (sessionData && sessionData.profile ? sessionData.profile.id : db.activeStudentId) || 'student-mohamed';
    const profile = db.profiles[activeId];
    if (!profile) {
      return sendJson(res, 404, { success: false, error: 'Student profile not found.' });
    }

    const sessionId = body.sessionId || body.activityId || ('rev-' + Date.now());
    const questionsCount = Number(body.questionsCount || body.totalQuestions || 0);
    const correctCount = Number(body.correctCount || 0);
    const durationSeconds = Number(body.durationSeconds || 60);
    const addedMinutes = Math.max(1, Math.round(durationSeconds / 60));

    // Award XP only for correct answers: 20 XP per correct question
    const totalEarnedXp = correctCount * 20;

    let xpRes = { awarded: false, xpEarned: 0 };
    if (totalEarnedXp > 0) {
      xpRes = progressionEngine.awardLearnerXp(profile, totalEarnedXp, sessionId, \`Revision Session: \${correctCount}/\${questionsCount} correct\`);
    }

    if (!profile.studyHistory) profile.studyHistory = [];
    if (!profile.studySessions) profile.studySessions = [];
    if (!profile.questionAttempts) profile.questionAttempts = [];
    if (!profile.mistakeNotebook) profile.mistakeNotebook = [];

    // Record qualifying activity only if questions were attempted
    if (questionsCount > 0) {
      progressionEngine.recordQualifyingActivity(profile, 'revision-session', addedMinutes);
      profile.completedSessions = (profile.completedSessions || 0) + 1;
      profile.totalQuestionsAnswered = (profile.totalQuestionsAnswered || 0) + questionsCount;
      profile.totalCorrectAnswers = (profile.totalCorrectAnswers || 0) + correctCount;

      const attemptsList = body.attempts || body.answers;
      if (attemptsList && Array.isArray(attemptsList)) {
        attemptsList.forEach(att => {
          profile.questionAttempts.push({
            id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
            questionId: att.questionId || att.id,
            subject: att.subject || body.subjectKey || 'maths',
            topic: att.topic || 'General Practice',
            isCorrect: Boolean(att.isCorrect),
            submittedAnswer: att.submittedAnswer || '',
            timestamp: new Date().toISOString()
          });

          if (!att.isCorrect && (att.questionPrompt || att.prompt)) {
            const promptText = att.questionPrompt || att.prompt;
            const exists = profile.mistakeNotebook.some(m => m.questionPrompt === promptText);
            if (!exists) {
              profile.mistakeNotebook.unshift({
                id: 'mn-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
                subject: att.subject || body.subjectKey || 'General Studies',
                topic: att.topic || 'Revision Concept',
                questionPrompt: promptText,
                submittedAnswer: att.submittedAnswer || 'Incorrect Attempt',
                correctAnswer: att.correctAnswer || '',
                misconception: att.explanation || 'Reviewed during diagnostic session',
                recordedAt: 'Just now',
                retakePassed: false
              });
            }
          }
        });
      }
    }

    const rankInfo = progressionEngine.getLevelAndRank(profile.totalXp || 0);
    profile.level = rankInfo.level;
    profile.rankTier = rankInfo.activeTier ? rankInfo.activeTier.name : 'Copper';
    profile.rankName = rankInfo.levelTitle;

    saveDb(db);

    return sendJson(res, 200, {
      success: true,
      earnedXp: xpRes.awarded ? xpRes.xpEarned : 0,
      totalXp: profile.totalXp,
      level: rankInfo.level,
      levelTitle: rankInfo.levelTitle,
      rankTier: profile.rankTier,
      rankName: profile.rankName,
      levelUp: xpRes.levelUp,
      newlyUnlocked: xpRes.newlyUnlocked || [],
      profile
    });
  }`;
code = code.replace(revisionSubmitRegex, enhancedRevisionSubmit);

// 9. Fix new user registration initial state
code = code.replace(
  "level: 1,\n      rankTier: 'Bronze',\n      rankName: 'Bronze Scholar I',",
  "level: 0,\n      rankTier: 'Copper',\n      rankName: 'Copper Scholar I (Foundation Entry)',"
);

fs.writeFileSync(serverFile, code, 'utf8');
console.log('Successfully patched server.js!');

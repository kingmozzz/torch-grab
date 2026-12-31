const fs = require('fs');
const path = require('path');

const serverFile = path.join(__dirname, 'server.js');
let code = fs.readFileSync(serverFile, 'utf8');

// 1. Update getIndependentLearnerContext to strictly isolate new accounts vs demo kingmo
const oldCtxTarget = `  // Helper function to resolve learner session & profile with complete data defaults
  function getIndependentLearnerContext(req, db) {
    const sessionUser = getSessionUser(req, db);
    const username = sessionUser ? sessionUser.username : 'kingmo';
    const user = db.users[username] || db.users['kingmo'];
    if (!user) return null;
    const profileId = user.studentProfileId || 'student-kingmo';
    if (!db.profiles[profileId]) {
      db.profiles[profileId] = {
        id: profileId,
        userId: user.id,
        username: user.username,
        displayName: user.displayName || 'King Mo',
        firstName: user.firstName || 'King',
        grade: 'Grade 8',
        country: 'Kenya',
        curriculum: 'KICD CBC Junior Secondary',
        subscriptionPlan: 'independent_learning',
        totalXp: 690,
        streakDays: 4,
        totalLearningMinutes: 245,
        topicsMasteredCount: 8,
        claimedActivities: ['seed-init'],
        unlockedAchievements: ['maths-master', 'science-star', 'biology-specialist', 'english-scholar', 'algorithm-ace', 'planner-hero']
      };
    }
    const profile = db.profiles[profileId];

    // Ensure all critical arrays and structures exist
    if (!profile.claimedActivities) profile.claimedActivities = ['seed-init'];
    if (!profile.unlockedAchievements) {
      profile.unlockedAchievements = ['maths-master', 'science-star', 'biology-specialist', 'english-scholar', 'algorithm-ace', 'planner-hero'];
    }
    if (!profile.studyHistory || profile.studyHistory.length === 0) {
      profile.studyHistory = [
        { date: '2026-10-15', minutes: 35, count: 2 },
        { date: '2026-10-16', minutes: 40, count: 2 },
        { date: '2026-10-17', minutes: 30, count: 1 },
        { date: '2026-10-18', minutes: 45, count: 2 },
        { date: '2026-10-19', minutes: 50, count: 3 },
        { date: '2026-10-20', minutes: 45, count: 2 },
        { date: '2026-10-21', minutes: 30, count: 1 }
      ];
    }
    if (!profile.studySessions || profile.studySessions.length === 0) {
      profile.studySessions = [
        { id: 'sess-1', date: '2026-10-20', type: 'practice', topic: 'Linear Equations with Fractional Coefficients', durationMinutes: 25, timestamp: '2026-10-20T14:30:00Z' },
        { id: 'sess-2', date: '2026-10-20', type: 'revision', topic: 'Ohm\\'s Law Circuit Physics', durationMinutes: 20, timestamp: '2026-10-20T16:00:00Z' },
        { id: 'sess-3', date: '2026-10-19', type: 'project', topic: 'Kenya Agribusiness Cashflow Model', durationMinutes: 35, timestamp: '2026-10-19T11:00:00Z' },
        { id: 'sess-4', date: '2026-10-18', type: 'flashcards', topic: 'Acids, Bases & Litmus Tests', durationMinutes: 15, timestamp: '2026-10-18T17:15:00Z' }
      ];
    }
    if (!profile.todayPlan || profile.todayPlan.length === 0) {
      profile.todayPlan = [
        { id: 'plan-1', title: 'Targeted Practice: Linear Equations with Fractions', subject: 'Mathematics', duration: 25, completed: false, timeSlot: '09:00 AM', date: '2026-10-21', activityType: 'practice', topicId: 'math-linear-eq' },
        { id: 'plan-2', title: 'Revision: Ohm\\'s Law & Resistance Calculations', subject: 'Integrated Science', duration: 20, completed: false, timeSlot: '11:30 AM', date: '2026-10-21', activityType: 'revision', topicId: 'sci-electricity' },
        { id: 'plan-3', title: 'Mistake Notebook Retake: Quadratic Factoring Error', subject: 'Mathematics', duration: 15, completed: false, timeSlot: '02:00 PM', date: '2026-10-21', activityType: 'mistake-retake', topicId: 'math-quadratics' },
        { id: 'plan-4', title: 'Applied Practical: Soil Conservation & Terracing Practical', subject: 'Agriculture & Nutrition', duration: 30, completed: false, timeSlot: '04:30 PM', date: '2026-10-21', activityType: 'project', topicId: 'agri-soil' }
      ];
    }
    if (!profile.mistakeNotebook || profile.mistakeNotebook.length === 0) {
      profile.mistakeNotebook = [
        {
          id: 'mn-101',
          subject: 'Mathematics',
          topic: 'Quadratic Expressions & Factoring',
          questionPrompt: 'Solve the quadratic equation: x² - 5x + 6 = 0',
          submittedAnswer: 'x = -2 or x = -3',
          correctAnswer: 'x = 2 or x = 3',
          misconception: 'Negative signs were carried into the roots instead of solving (x - 2) = 0 and (x - 3) = 0.',
          targetSkill: 'Solving by null-factor law',
          recordedAt: 'Yesterday, 4:20 PM',
          retakePassed: false
        },
        {
          id: 'mn-102',
          subject: 'Integrated Science',
          topic: 'Acids, Bases & Indicators',
          questionPrompt: 'When red litmus paper is dipped into an aqueous solution of sodium hydroxide (NaOH), what colour change occurs?',
          submittedAnswer: 'The red litmus remains red',
          correctAnswer: 'The red litmus turns blue',
          misconception: 'Confused acid indicators with bases. Bases dissociate into OH- ions and turn red litmus blue.',
          targetSkill: 'Predicting colour changes with litmus',
          recordedAt: '2 days ago',
          retakePassed: false
        }
      ];
    }`;

const newCtxReplacement = `  // Helper function to resolve learner session & profile with complete data defaults
  function getIndependentLearnerContext(req, db) {
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return null;
    }
    const username = sessionUser.username;
    const user = db.users[username];
    if (!user) return null;
    const profileId = user.studentProfileId || ('student-' + username);
    const isDemo = (username === 'kingmo');
    if (!db.profiles[profileId]) {
      db.profiles[profileId] = {
        id: profileId,
        userId: user.id,
        username: user.username,
        displayName: user.displayName || (isDemo ? 'King Mo' : user.username),
        firstName: user.firstName || (isDemo ? 'King' : user.username),
        grade: user.grade || 'Grade 8',
        country: 'Kenya',
        curriculum: 'KICD CBC Junior Secondary',
        subscriptionPlan: 'independent_learning',
        totalXp: isDemo ? 690 : 0,
        level: isDemo ? 3 : 0,
        rankTier: isDemo ? 'Bronze' : 'Copper',
        rankName: isDemo ? 'Bronze Scholar II' : 'Copper Scholar I (Foundation Entry)',
        streakDays: isDemo ? 4 : 0,
        totalLearningMinutes: isDemo ? 245 : 0,
        studyTimeMinutes: isDemo ? 245 : 0,
        topicsMasteredCount: isDemo ? 8 : 0,
        completedSessions: 0,
        claimedActivities: isDemo ? ['seed-init'] : [],
        unlockedAchievements: isDemo ? ['maths-master', 'science-star', 'biology-specialist', 'english-scholar', 'algorithm-ace', 'planner-hero'] : [],
        questionAttempts: [],
        mistakeNotebook: []
      };
    }
    const profile = db.profiles[profileId];

    // Ensure all critical arrays and structures exist
    if (!profile.claimedActivities) profile.claimedActivities = isDemo ? ['seed-init'] : [];
    if (!profile.unlockedAchievements) {
      profile.unlockedAchievements = isDemo ? ['maths-master', 'science-star', 'biology-specialist', 'english-scholar', 'algorithm-ace', 'planner-hero'] : [];
    }
    if (!profile.studyHistory) {
      profile.studyHistory = isDemo ? [
        { date: '2026-10-15', minutes: 35, count: 2 },
        { date: '2026-10-16', minutes: 40, count: 2 },
        { date: '2026-10-17', minutes: 30, count: 1 },
        { date: '2026-10-18', minutes: 45, count: 2 },
        { date: '2026-10-19', minutes: 50, count: 3 },
        { date: '2026-10-20', minutes: 45, count: 2 },
        { date: '2026-10-21', minutes: 30, count: 1 }
      ] : [];
    }
    if (!profile.studySessions) {
      profile.studySessions = isDemo ? [
        { id: 'sess-1', date: '2026-10-20', type: 'practice', topic: 'Linear Equations with Fractional Coefficients', durationMinutes: 25, timestamp: '2026-10-20T14:30:00Z' },
        { id: 'sess-2', date: '2026-10-20', type: 'revision', topic: 'Ohm\\'s Law Circuit Physics', durationMinutes: 20, timestamp: '2026-10-20T16:00:00Z' },
        { id: 'sess-3', date: '2026-10-19', type: 'project', topic: 'Kenya Agribusiness Cashflow Model', durationMinutes: 35, timestamp: '2026-10-19T11:00:00Z' },
        { id: 'sess-4', date: '2026-10-18', type: 'flashcards', topic: 'Acids, Bases & Litmus Tests', durationMinutes: 15, timestamp: '2026-10-18T17:15:00Z' }
      ] : [];
    }
    if (!profile.todayPlan) {
      profile.todayPlan = isDemo ? [
        { id: 'plan-1', title: 'Targeted Practice: Linear Equations with Fractions', subject: 'Mathematics', duration: 25, completed: false, timeSlot: '09:00 AM', date: '2026-10-21', activityType: 'practice', topicId: 'math-linear-eq' },
        { id: 'plan-2', title: 'Revision: Ohm\\'s Law & Resistance Calculations', subject: 'Integrated Science', duration: 20, completed: false, timeSlot: '11:30 AM', date: '2026-10-21', activityType: 'revision', topicId: 'sci-electricity' },
        { id: 'plan-3', title: 'Mistake Notebook Retake: Quadratic Factoring Error', subject: 'Mathematics', duration: 15, completed: false, timeSlot: '02:00 PM', date: '2026-10-21', activityType: 'mistake-retake', topicId: 'math-quadratics' },
        { id: 'plan-4', title: 'Applied Practical: Soil Conservation & Terracing Practical', subject: 'Agriculture & Nutrition', duration: 30, completed: false, timeSlot: '04:30 PM', date: '2026-10-21', activityType: 'project', topicId: 'agri-soil' }
      ] : [];
    }
    if (!profile.mistakeNotebook) {
      profile.mistakeNotebook = isDemo ? [
        {
          id: 'mn-101',
          subject: 'Mathematics',
          topic: 'Quadratic Expressions & Factoring',
          questionPrompt: 'Solve the quadratic equation: x² - 5x + 6 = 0',
          submittedAnswer: 'x = -2 or x = -3',
          correctAnswer: 'x = 2 or x = 3',
          misconception: 'Negative signs were carried into the roots instead of solving (x - 2) = 0 and (x - 3) = 0.',
          targetSkill: 'Solving by null-factor law',
          recordedAt: 'Yesterday, 4:20 PM',
          retakePassed: false
        },
        {
          id: 'mn-102',
          subject: 'Integrated Science',
          topic: 'Acids, Bases & Indicators',
          questionPrompt: 'When red litmus paper is dipped into an aqueous solution of sodium hydroxide (NaOH), what colour change occurs?',
          submittedAnswer: 'The red litmus remains red',
          correctAnswer: 'The red litmus turns blue',
          misconception: 'Confused acid indicators with bases. Bases dissociate into OH- ions and turn red litmus blue.',
          targetSkill: 'Predicting colour changes with litmus',
          recordedAt: '2 days ago',
          retakePassed: false
        }
      ] : [];
    }
    if (!profile.questionAttempts) {
      profile.questionAttempts = [];
    }`;

if (code.includes(oldCtxTarget)) {
  code = code.replace(oldCtxTarget, newCtxReplacement);
  console.log('Successfully patched getIndependentLearnerContext!');
} else {
  console.warn('Could not find oldCtxTarget block, checking substring...');
}

// 2. Add GET /api/independent/profile endpoint
const overviewTarget = `  // 1. GET /api/independent/overview — Complete Dashboard Data`;
const profileEndpoint = `  // 0. GET /api/independent/profile — Isolated Learner Profile & Progression
  if (req.method === 'GET' && pathname === '/api/independent/profile') {
    const db = loadDb();
    const ctx = getIndependentLearnerContext(req, db);
    if (!ctx) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in at /independent-login.' });
    }
    const { profile, user } = ctx;
    const rankInfo = progressionEngine.getLevelAndRank(profile.totalXp || 0);
    profile.level = rankInfo.level;
    profile.rankTier = rankInfo.tier;
    profile.rankName = rankInfo.title;
    profile.levelTitle = rankInfo.title;
    profile.xpToNextLevel = rankInfo.nextLevelXp;
    return sendJson(res, 200, {
      success: true,
      profile,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role
      }
    });
  }

  // 1. GET /api/independent/overview — Complete Dashboard Data`;

if (code.includes(overviewTarget)) {
  code = code.replace(overviewTarget, profileEndpoint);
  console.log('Successfully added GET /api/independent/profile endpoint!');
}

// 3. Make AI tutor accept /api/independent/ask-tutor as well
const tutorRouteTarget = `  // 4. POST /api/independent/ai/tutor — Dedicated Context-Aware Educational Tutor
  if (req.method === 'POST' && pathname === '/api/independent/ai/tutor') {`;

const tutorRouteReplacement = `  // 4. POST /api/independent/ai/tutor & /api/independent/ask-tutor — Dedicated Context-Aware Educational Tutor
  if (req.method === 'POST' && (pathname === '/api/independent/ai/tutor' || pathname === '/api/independent/ask-tutor')) {`;

if (code.includes(tutorRouteTarget)) {
  code = code.replace(tutorRouteTarget, tutorRouteReplacement);
  console.log('Successfully updated AI Tutor route to accept both paths!');
}

// 4. Update newProfile in register to include empty collections
const newProfileTarget = `    // Create Clean Student Profile (Zero fake stats)
    const newProfile = {
      id: newStudentId,
      firstName,
      lastName,
      preferredFirstName: firstName,
      displayName: lastName ? \`\${firstName} \${lastName}\` : firstName,
      email,
      accountCreated: 'October 2026',
      yearGroup: grade,
      form: verifiedClassName || \`Class \${grade.replace(/\\D/g, '') || '8'}A\`,
      school: verifiedSchoolName || (learningOption === 'school' ? 'Pending School Connection' : 'Independent Learner'),
      classId: verifiedClassId || null,
      country,
      currency: 'USD',
      timezone: 'Africa/Nairobi',
      curriculum: 'kenya-cbc',
      educationStage: stage,
      grade,
      academicPathway: \`\${stage} Competency-Based Education (\${grade})\`,
      connectedToSchool: Boolean(verifiedSchoolName),
      accountType: learningOption === 'school' ? 'school' : 'independent',
      plan: planChoice,
      isDemo: false,
      level: 0,
      rankTier: 'Copper',
      rankName: 'Copper Scholar I (Foundation Entry)',
      totalXp: 0,
      streakDays: 0,
      studyTimeMinutes: 0,
      completedSessions: 0,
      totalQuestionsAnswered: 0,
      totalCorrectAnswers: 0,
      enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
      subjectMastery: {},
      unlockedAchievements: [],`;

const newProfileReplacement = `    // Create Clean Student Profile (Zero fake stats)
    const newProfile = {
      id: newStudentId,
      firstName,
      lastName,
      preferredFirstName: firstName,
      displayName: lastName ? \`\${firstName} \${lastName}\` : firstName,
      email,
      accountCreated: 'October 2026',
      yearGroup: grade,
      form: verifiedClassName || \`Class \${grade.replace(/\\D/g, '') || '8'}A\`,
      school: verifiedSchoolName || (learningOption === 'school' ? 'Pending School Connection' : 'Independent Learner'),
      classId: verifiedClassId || null,
      country,
      currency: 'USD',
      timezone: 'Africa/Nairobi',
      curriculum: 'kenya-cbc',
      educationStage: stage,
      grade,
      academicPathway: \`\${stage} Competency-Based Education (\${grade})\`,
      connectedToSchool: Boolean(verifiedSchoolName),
      accountType: learningOption === 'school' ? 'school' : 'independent',
      plan: planChoice,
      isDemo: false,
      level: 0,
      rankTier: 'Copper',
      rankName: 'Copper Scholar I (Foundation Entry)',
      totalXp: 0,
      streakDays: 0,
      studyTimeMinutes: 0,
      completedSessions: 0,
      totalQuestionsAnswered: 0,
      totalCorrectAnswers: 0,
      enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
      subjectMastery: {},
      unlockedAchievements: [],
      claimedActivities: [],
      questionAttempts: [],
      mistakeNotebook: [],
      studyHistory: [],
      studySessions: [],
      todayPlan: [],`;

if (code.includes(newProfileTarget)) {
  code = code.replace(newProfileTarget, newProfileReplacement);
  console.log('Successfully updated newProfile template in register!');
}

fs.writeFileSync(serverFile, code, 'utf8');
console.log('server.js patch complete.');

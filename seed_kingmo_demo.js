const fs = require('fs');
const crypto = require('crypto');

function hashPassword(password, salt = null) {
  if (!salt) {
    salt = crypto.randomBytes(16).toString('hex');
  }
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));

// 1. Configure kingmo demo learner
const learnerCreds = hashPassword('kingmo123');
db.users['kingmo'] = {
  id: 'user-kingmo',
  username: 'kingmo',
  role: 'student',
  learningMode: 'independent',
  subscriptionPlan: 'independent_learning',
  email: 'kingmo@learner.myro.africa',
  displayName: 'King Mo',
  firstName: 'King',
  studentProfileId: 'student-kingmo',
  passwordHash: learnerCreds.hash,
  passwordSalt: learnerCreds.salt,
  createdAt: new Date().toISOString(),
  trial: {
    active: true,
    plan: 'independent_learning',
    priceMonthly: '$12.50',
    currency: 'USD',
    daysRemaining: 14,
    note: 'Myro Independent Learning Plan ($12.50/mo). Includes 1 Learner + 1 Linked Parent.'
  },
  aiUsage: {
    dailyAllowance: 50,
    messagesUsedToday: 8,
    lastResetDate: new Date().toISOString().split('T')[0],
    totalTokensUsed: 14200
  }
};

// 2. Configure linked parent
const parentCreds = hashPassword('kingmo123');
db.users['parent_kingmo'] = {
  id: 'user-parent-kingmo',
  username: 'parent_kingmo',
  role: 'parent',
  email: 'parent.kingmo@family.myro.africa',
  displayName: 'Parent of King Mo',
  linkedStudentUsername: 'kingmo',
  linkedStudentId: 'student-kingmo',
  passwordHash: parentCreds.hash,
  passwordSalt: parentCreds.salt,
  createdAt: new Date().toISOString(),
  subscriptionPlan: 'independent_learning'
};

// 3. Configure student-kingmo profile with genuine educational data for Kenya CBC / Africa
if (!db.profiles) db.profiles = {};
db.profiles['student-kingmo'] = {
  id: 'student-kingmo',
  userId: 'user-kingmo',
  username: 'kingmo',
  displayName: 'King Mo',
  firstName: 'King',
  grade: 'Junior Secondary (Grade 8)',
  country: 'Kenya',
  curriculum: 'KICD CBC / Junior Secondary',
  school: 'Independent Learner (Self-Directed)',
  schoolId: null,
  connectedToSchool: false,
  accountType: 'independent',
  subscriptionPlan: 'independent_learning',
  level: 3,
  levelTitle: 'Adept Scholar',
  totalXp: 640,
  xpToNextLevel: 1000,
  streakDays: 4,
  totalLearningMinutes: 245,
  topicsMasteredCount: 8,
  activeGoal: {
    title: 'Master Linear Equations & Kenyan Agribusiness Cashflow',
    targetDate: '2026-11-15',
    progressPercent: 65,
    weeklyTargetHours: 5,
    completedHoursThisWeek: 3.5
  },
  continueLearning: {
    subject: 'Integrated Science',
    topic: 'Photosynthesis & Transpiration in African Arid Zones',
    subtopic: 'Plant Adaptations in Kenya ASAL Regions',
    progress: 70,
    nextAction: 'Continue Guided Experiment',
    url: '/independent#subjects'
  },
  knowledgeGaps: [
    {
      id: 'kg-1',
      subject: 'Mathematics',
      topic: 'Algebraic Fractions',
      missingSkill: 'Finding LCM of Algebraic Monomials',
      impact: 'Impacting performance in Solving Fractional Equations & Ratio Word Problems',
      recommendation: '3-minute worked walkthrough & 3 targeted practice problems',
      severity: 'medium',
      detectedDate: 'Yesterday'
    }
  ],
  forgettingPrevention: [
    {
      id: 'fp-1',
      subject: 'Mathematics',
      concept: 'Quadratic Factorisation (Common Factors & Trinomials)',
      lastReviewed: '3 days ago',
      dueIn: 'Today',
      decayRisk: 'Elevated (80% retention threshold)',
      reviewType: 'Spaced Retrieval'
    },
    {
      id: 'fp-2',
      subject: 'Integrated Science',
      concept: 'Ohm’s Law & Resistance in Series Circuits',
      lastReviewed: '5 days ago',
      dueIn: 'Today',
      decayRisk: 'Moderate (75% retention threshold)',
      reviewType: 'Spaced Retrieval'
    }
  ],
  mistakeNotebook: [
    {
      id: 'mn-1',
      subject: 'Mathematics',
      topic: 'Linear Equations',
      questionPrompt: 'Solve for x: (3x - 5) / 4 = 7',
      submittedAnswer: 'x = 33',
      correctAnswer: 'x = 11',
      misconception: 'Multiplied 7 by 4 and added 5 to get 33, but forgot to divide by the coefficient 3.',
      targetSkill: 'Multi-step algebraic operations',
      recordedAt: '2 days ago',
      retakePassed: false
    },
    {
      id: 'mn-2',
      subject: 'Agriculture & Nutrition',
      topic: 'Soil Conservation',
      questionPrompt: 'Which soil conservation method is best for steep slopes in Murang’a County?',
      submittedAnswer: 'Strip cropping',
      correctAnswer: 'Bench terracing',
      misconception: 'Strip cropping is suitable for gentle slopes; steep terrain requires bench terracing to prevent gully erosion.',
      targetSkill: 'Appropriate slope soil erosion management',
      recordedAt: '3 days ago',
      retakePassed: false
    }
  ],
  todayPlan: [
    { id: 'tp-1', type: 'concept', title: 'Learn: Factorising Trinomials with Positive Coefficients', duration: '15 min', completed: true },
    { id: 'tp-2', type: 'retrieval', title: 'Forgetting Prevention: Ohm’s Law Spaced Recall', duration: '10 min', completed: true },
    { id: 'tp-3', type: 'gap', title: 'Knowledge Gap Bridge: LCM of Algebraic Terms', duration: '10 min', completed: false },
    { id: 'tp-4', type: 'practice', title: 'Practice: 5 Questions on Linear Inequations', duration: '15 min', completed: false }
  ],
  activeProject: {
    id: 'proj-1',
    title: 'Nairobi Smart Farm Soil Moisture Sensor Simulator',
    domain: 'Computer Programming & Agriculture',
    currentMilestone: 2,
    totalMilestones: 3,
    status: 'In Progress',
    description: 'Code a Python/JavaScript logic controller that reads soil moisture sensors and automatically triggers drip irrigation for Kenyan tomatoes.'
  }
};

fs.writeFileSync('data/db.json', JSON.stringify(db, null, 2));
console.log('Successfully configured kingmo demo learner and parent_kingmo in data/db.json!');

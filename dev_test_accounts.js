// =============================================================================
// MYRO — PERMANENT DEVELOPMENT TEST ACCOUNTS PROVISIONER & PROGRESS RESET
// Strictly restricted to non-production development environments.
// Uses identical password hashing, curriculum, subscription, consent, and
// classroom services as real user registrations — zero fake frontend mocks.
// =============================================================================

'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const platformConfig = require('./platform_config');
const timeService = require('./time_service');
const assessmentDb = require('./assessment_db');
const notificationService = require('./notification_service');
const badgeEngine = require('./badge_engine');
const teacherData = require('./teacher_data');
const CurriculumData = require('./curriculum_data');

const DB_PATH = path.join(__dirname, 'data', 'db.json');

const DEV_SCHOOL_ID = 'school-dev-myro';
const DEV_SCHOOL_NAME = 'Myro Development Academy';
const DEV_CLASS_ID = 'class-dev-g8-maths';
const DEV_CLASS_NAME = 'Grade 8A Mathematics';
const DEV_CLASS_CODE = 'DEV-G8-MATH';
const DEV_TEACHER_PROFILE_ID = 'teacher-dev-testteacher';
const DEV_HEADTEACHER_PROFILE_ID = 'admin-dev-testheadteacher';
const DEV_STUDENT_PROFILE_ID = 'student-dev-teststudent';
const DEV_INDEP_PROFILE_ID = 'student-dev-testindependent';

const DEV_TEST_ACCOUNTS = Object.freeze([
  Object.freeze({
    role: 'student',
    username: 'teststudent',
    password: 'TestStudent123!',
    email: 'teststudent@myro.test',
    firstName: 'Test',
    lastName: 'Student',
    displayName: 'Test Student',
    grade: 'Grade 8',
    pathway: null,
    planId: 'student',
    profileId: DEV_STUDENT_PROFILE_ID
  }),
  Object.freeze({
    role: 'independent',
    username: 'testindependent',
    password: 'TestIndependent123!',
    email: 'testindependent@myro.test',
    firstName: 'Test',
    lastName: 'Independent',
    displayName: 'Test Independent Learner',
    grade: 'Grade 10',
    pathway: 'STEM',
    planId: 'independent_learning',
    profileId: DEV_INDEP_PROFILE_ID
  }),
  Object.freeze({
    role: 'teacher',
    username: 'testteacher',
    password: 'TestTeacher123!',
    email: 'testteacher@myro.test',
    firstName: 'Test',
    lastName: 'Teacher',
    displayName: 'Test Teacher',
    department: 'Mathematics',
    planId: 'teacher_free',
    teacherProfileId: DEV_TEACHER_PROFILE_ID
  }),
  Object.freeze({
    role: 'school_admin',
    username: 'testheadteacher',
    password: 'TestHeadTeacher123!',
    email: 'testheadteacher@myro.test',
    firstName: 'Test',
    lastName: 'HeadTeacher',
    displayName: 'Test Head Teacher',
    planId: 'headteacher_free',
    teacherProfileId: DEV_HEADTEACHER_PROFILE_ID
  }),
  Object.freeze({
    role: 'parent',
    username: 'testparent',
    password: 'TestParent123!',
    email: 'testparent@myro.test',
    firstName: 'Test',
    lastName: 'Parent',
    displayName: 'Test Parent',
    planId: 'parent',
    linkedStudentUsername: 'teststudent',
    linkedStudentProfileId: DEV_STUDENT_PROFILE_ID
  })
]);

const DEV_TEST_USERNAMES = new Set(DEV_TEST_ACCOUNTS.map(a => a.username));

function isDevelopmentOnlyAllowed() {
  if (
    String(process.env.NODE_ENV || '').toLowerCase() === 'production' ||
    String(process.env.NETLIFY || '').toLowerCase() === 'true' ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(process.env.RENDER)
  ) {
    return false;
  }
  return true;
}

function hashPasswordScrypt(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function buildFreshLearnerProfile(spec, now, nowIso, trialObj) {
  const gradeClass = platformConfig.getGradeClassification(spec.grade);
  const stage = gradeClass ? gradeClass.stage : 'Junior School';
  const enrolledSubjects = CurriculumData.getLearningAreasForGrade(spec.grade, spec.pathway)
    .map(la => la.id)
    .filter(Boolean);

  return {
    id: spec.profileId,
    userId: `user-dev-${spec.username}`,
    username: spec.username,
    firstName: spec.firstName,
    lastName: spec.lastName,
    preferredFirstName: spec.firstName,
    displayName: spec.displayName,
    email: spec.email,
    phone: null,
    accountCreated: timeService.formatAccountCreated(now),
    createdAt: nowIso,
    academicYear: platformConfig.CURRENT_ACADEMIC_YEAR,
    yearGroup: spec.grade,
    form: null,
    school: null,
    classId: null,
    enrolledClassIds: [],
    country: platformConfig.DEFAULT_COUNTRY,
    currency: platformConfig.CURRENCY_CONFIG.code,
    timezone: platformConfig.DEFAULT_TIMEZONE,
    curriculum: 'kenya-cbc',
    educationStage: stage,
    grade: spec.grade,
    pathway: spec.pathway || null,
    academicPathway: spec.pathway
      ? `${stage} — ${spec.pathway} (${spec.grade}, ${platformConfig.CURRENT_ACADEMIC_YEAR})`
      : `${stage} Competency-Based Education (${spec.grade}, ${platformConfig.CURRENT_ACADEMIC_YEAR})`,
    connectedToSchool: false,
    accountType: spec.role === 'independent' ? 'independent' : 'student',
    plan: spec.planId,
    isDemo: false,
    isDevTestAccount: true,
    level: 1,
    rankTier: 'Copper',
    rankName: 'Copper Scholar I (Foundation Entry)',
    totalXp: 0,
    xp: 0,
    streakDays: 0,
    studyTimeMinutes: 0,
    studyMinutes: 0,
    completedSessions: 0,
    totalQuestionsAnswered: 0,
    totalCorrectAnswers: 0,
    enrolledSubjects,
    subjectMastery: {},
    subjectProgress: {},
    unlockedAchievements: [],
    claimedActivities: [],
    questionAttempts: [],
    mistakeNotebook: [],
    studyHistory: [],
    studySessions: [],
    activeRecallHistory: [],
    revisionActivitiesCompleted: 0,
    todayPlan: [],
    flashcards: CurriculumData.getGradeFlashcards(spec.grade) || [],
    activeGoal: {
      title: `Master ${spec.grade} Competencies`,
      targetDate: new Date(now.getTime() + 30 * 86400000).toISOString().split('T')[0],
      daysPerWeek: 5,
      dailyMinutes: 30,
      createdAt: nowIso
    },
    trial: trialObj,
    settings: {
      appearance: 'system',
      notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: true },
      accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
    }
  };
}

/**
 * Provisions (or resets to 100% fresh Level 1 / 0-progress state) all 5 permanent dev test accounts.
 * Strictly blocked in production environments.
 */
function ensureAndResetDevTestAccounts({ preservePasswords = false, clearTeacherAssignments = true, seedDevClassroom = false } = {}) {
  if (!isDevelopmentOnlyAllowed()) {
    throw new Error('Development test account provisioning/reset is strictly disabled in production.');
  }

  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  if (!db.users) db.users = {};
  if (!db.profiles) db.profiles = {};
  if (!db.parentLinks) db.parentLinks = [];
  if (!db.notifications) db.notifications = [];
  if (!db.xpLedger) db.xpLedger = [];

  const tdb = teacherData.loadTeacherDb();
  if (!tdb.schools) tdb.schools = {};
  if (!tdb.teachers) tdb.teachers = {};
  if (!tdb.classes) tdb.classes = {};
  if (!tdb.students) tdb.students = {};
  if (!tdb.invitationCodes) tdb.invitationCodes = {};
  if (!tdb.teacherConnectionCodes) tdb.teacherConnectionCodes = {};
  if (!tdb.schoolConnectionCodes) tdb.schoolConnectionCodes = {};
  if (!tdb.assignments) tdb.assignments = {};
  if (!tdb.assessments) tdb.assessments = {};

  // Clean up any legacy synthetic dev class artifacts if present
  if (tdb.classes['class-dev-math']) delete tdb.classes['class-dev-math'];
  for (const [k, inv] of Object.entries(tdb.invitationCodes)) {
    if (inv?.code === DEV_CLASS_CODE && k !== 'inv-dev-g8-math') {
      delete tdb.invitationCodes[k];
    }
  }

  const now = new Date();
  const trialWin = timeService.computeTrialWindowUtc(now, platformConfig.TRIAL_DAYS);
  const nowIso = trialWin.trialStartedAtUtc;
  const trialEnd = trialWin.trialExpiresAtUtc;

  // 1. Clean SQLite progress/locks/history/sessions for test learners (NEVER deleting accounts)
  for (const stuId of [DEV_STUDENT_PROFILE_ID, DEV_INDEP_PROFILE_ID, 'teststudent', 'testindependent']) {
    assessmentDb.purgeStudentLearningRecordsForTesting(stuId);
    assessmentDb.purgeStudentHistoryForTesting(stuId);
    assessmentDb.deleteSessionsForTesting(stuId);
    assessmentDb.deleteXpLedgerForTesting(stuId);
    badgeEngine.clearStudentBadgesForTesting(stuId);
    try {
      assessmentDb.getDb().prepare(`DELETE FROM daily_activity_locks WHERE student_id = ?`).run(stuId);
    } catch (_e) {}
  }

  // Clean xpLedger, notifications & SQLite centralised notifications for test accounts
  db.xpLedger = db.xpLedger.filter(e => !DEV_TEST_USERNAMES.has(String(e?.username || '').toLowerCase()));
  db.notifications = db.notifications.filter(n => !DEV_TEST_USERNAMES.has(String(n?.username || '').toLowerCase()));
  for (const uname of DEV_TEST_USERNAMES) {
    try { notificationService.clearNotificationsForUser(uname); } catch (_e) {}
  }
  try {
    const parentProgressService = require('./parent_progress_service');
    parentProgressService.clearParentProgressRecordsForTesting(Array.from(DEV_TEST_USERNAMES));
  } catch (_e) {}

  // 2. Provision / Reset all 5 users using real hashing, subscriptions, and legal consents
  for (const spec of DEV_TEST_ACCOUNTS) {
    const existing = db.users[spec.username];
    const creds = (preservePasswords && existing?.passwordHash && existing?.passwordSalt)
      ? { hash: existing.passwordHash, salt: existing.passwordSalt }
      : hashPasswordScrypt(spec.password);

    const planCfg = platformConfig.getPlanById(spec.planId);
    const isTrial = spec.role === 'student' || spec.role === 'independent';
    const userId = `user-dev-${spec.username}`;

    const trialObj = isTrial ? {
      active: true,
      isTrialActive: true,
      status: 'active',
      plan: planCfg.name,
      daysRemaining: platformConfig.TRIAL_DAYS,
      priceMonthlyUSD: planCfg.priceFormatted,
      currency: platformConfig.CURRENCY_CONFIG.code,
      note: '3-Day Free Trial (No payment method required; no automatic charges).',
      startDate: nowIso,
      trialStartDate: nowIso,
      endDate: trialEnd,
      trialEndDate: trialEnd,
      endsAt: trialEnd,
      cancelledAt: null
    } : {
      active: false,
      isTrialActive: false,
      status: 'none',
      isFreeTier: true,
      plan: planCfg.name,
      priceMonthlyUSD: planCfg.priceFormatted,
      currency: platformConfig.CURRENCY_CONFIG.code,
      note: 'Free Account'
    };

    const userObj = {
      id: userId,
      username: spec.username,
      role: spec.role,
      accountType: spec.role === 'independent' ? 'independent' : (spec.role === 'student' ? 'student' : spec.role),
      plan: spec.planId,
      grade: spec.grade || null,
      academicYear: platformConfig.CURRENT_ACADEMIC_YEAR,
      pathway: spec.pathway || null,
      country: platformConfig.DEFAULT_COUNTRY,
      phone: null,
      email: spec.email,
      timezone: platformConfig.DEFAULT_TIMEZONE,
      displayName: spec.displayName,
      studentProfileId: spec.profileId || null,
      teacherProfileId: spec.teacherProfileId || null,
      school: (spec.role === 'teacher' || spec.role === 'school_admin') ? DEV_SCHOOL_NAME : null,
      connectedToSchool: false,
      schoolId: (spec.role === 'teacher' || spec.role === 'school_admin') ? DEV_SCHOOL_ID : null,
      classId: null,
      enrolledClassIds: [],
      linkedStudentUsername: spec.linkedStudentUsername || null,
      linkedStudentProfileId: spec.linkedStudentProfileId || null,
      linkedParentUsername: spec.username === 'teststudent' ? 'testparent' : null,
      passwordHash: creds.hash,
      passwordSalt: creds.salt,
      createdAt: existing?.createdAt || nowIso,
      emailVerified: true,
      emailVerifiedAt: existing?.emailVerifiedAt || nowIso,
      isDevTestAccount: true,
      legalConsents: {
        privacyPolicyVersion: platformConfig.LEGAL_VERSIONS.privacyPolicy,
        termsVersion: platformConfig.LEGAL_VERSIONS.termsOfService,
        subscriptionTermsVersion: isTrial ? platformConfig.LEGAL_VERSIONS.subscriptionTerms : null,
        acceptedAt: nowIso
      },
      trial: trialObj,
      subscription: {
        plan: planCfg.name,
        priceMonthlyUSD: planCfg.priceFormatted,
        currency: platformConfig.CURRENCY_CONFIG.code,
        status: isTrial ? 'trial' : 'active',
        startedAt: nowIso,
        cancelledAt: null
      },
      aiUsage: { dailyAllowance: 50, messagesUsedToday: 0, lastResetDate: nowIso.split('T')[0] }
    };

    db.users[spec.username] = userObj;

    if (spec.profileId) {
      db.profiles[spec.profileId] = buildFreshLearnerProfile(spec, now, nowIso, trialObj);
    }

    // Upsert SQLite unique registries, subscriptions, and legal consent
    assessmentDb.getDb().prepare(`
      INSERT OR REPLACE INTO registered_emails (email_normalized, user_id, username, role, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(spec.email, userId, spec.username, spec.role, userObj.createdAt);
    assessmentDb.getDb().prepare(`
      INSERT OR REPLACE INTO registered_usernames (username_normalized, user_id, email_normalized, role, status, created_at)
      VALUES (?, ?, ?, ?, 'active', ?)
    `).run(spec.username, userId, spec.email, spec.role, userObj.createdAt);

    assessmentDb.upsertUserSubscription({
      username: spec.username,
      userId,
      email: spec.email,
      role: spec.role,
      planName: planCfg.name,
      planPrice: planCfg.priceFormatted,
      billingFrequency: planCfg.billingFrequency,
      accountCreatedAt: userObj.createdAt,
      trialStartedAt: isTrial ? nowIso : null,
      trialExpiresAt: isTrial ? trialEnd : null,
      trialStatus: isTrial ? 'active' : 'none',
      subscriptionStatus: isTrial ? 'trial' : 'free',
      trialUsed: isTrial ? 1 : 0,
      cancelledAt: null,
      reminder24hSentAt: null
    });
  }

  // 3. Ensure authoritative Parent <-> Student relationship (testparent -> teststudent)
  db.parentLinks = db.parentLinks.filter(pl => !(pl.parentUsername === 'testparent' && pl.learnerUsername === 'teststudent'));
  db.parentLinks.push({
    id: 'plink-dev-testparent-teststudent',
    parentUsername: 'testparent',
    learnerUsername: 'teststudent',
    learnerProfileId: DEV_STUDENT_PROFILE_ID,
    linkedAt: nowIso,
    status: 'active',
    isDevTestAccount: true
  });

  // 4. Provision Development School, Head Teacher, Teacher, Grade 8 Classroom & Valid Classroom Code
  tdb.schools[DEV_SCHOOL_ID] = {
    id: DEV_SCHOOL_ID,
    name: DEV_SCHOOL_NAME,
    code: 'MDA',
    principalName: 'Test Head Teacher',
    headteacherId: DEV_HEADTEACHER_PROFILE_ID,
    subscription: {
      planName: 'Myro Head Teacher & School Portal — Free',
      status: 'Active (Free)',
      amountUsd: 0,
      rateMonthlyUSD: 'Free ($0.00)',
      billingCycle: 'None',
      isFreePortal: true
    },
    isDevTestAccount: true,
    createdAt: tdb.schools[DEV_SCHOOL_ID]?.createdAt || nowIso
  };

  tdb.teachers[DEV_HEADTEACHER_PROFILE_ID] = {
    id: DEV_HEADTEACHER_PROFILE_ID,
    username: 'testheadteacher',
    firstName: 'Test',
    lastName: 'HeadTeacher',
    displayName: 'Test Head Teacher',
    email: 'testheadteacher@myro.test',
    role: 'school_admin',
    title: 'Head Teacher',
    department: 'School Leadership',
    schoolName: DEV_SCHOOL_NAME,
    schoolId: DEV_SCHOOL_ID,
    assignedClassIds: [],
    isDevTestAccount: true,
    settings: { emailNotifications: true, markingAlerts: true, deadlineReminders: true }
  };

  tdb.teachers[DEV_TEACHER_PROFILE_ID] = {
    id: DEV_TEACHER_PROFILE_ID,
    username: 'testteacher',
    firstName: 'Test',
    lastName: 'Teacher',
    displayName: 'Test Teacher',
    email: 'testteacher@myro.test',
    role: 'teacher',
    title: 'Classroom Teacher',
    department: 'Mathematics',
    schoolName: DEV_SCHOOL_NAME,
    schoolId: DEV_SCHOOL_ID,
    assignedClassIds: seedDevClassroom ? [DEV_CLASS_ID] : [],
    connectionCode: 'TCH-DEV-0001',
    teachingSince: String(now.getFullYear()),
    isDevTestAccount: true,
    settings: { emailNotifications: true, markingAlerts: true, deadlineReminders: true }
  };

  tdb.teacherConnectionCodes['TCH-DEV-0001'] = {
    code: 'TCH-DEV-0001',
    teacherId: DEV_TEACHER_PROFILE_ID,
    teacherName: 'Test Teacher',
    teacherEmail: 'testteacher@myro.test',
    schoolId: DEV_SCHOOL_ID,
    schoolName: DEV_SCHOOL_NAME,
    status: 'active',
    createdAt: nowIso,
    linkedAt: nowIso
  };

  // School connection code for Head Teacher
  const devSchoolConnCode = 'SCH-DEV-MYRO';
  tdb.schoolConnectionCodes[devSchoolConnCode] = {
    code: devSchoolConnCode,
    schoolId: DEV_SCHOOL_ID,
    schoolName: DEV_SCHOOL_NAME,
    active: true,
    createdAt: nowIso
  };

  // Separate dev test fixture classroom from fresh Teacher accounts:
  // By default, testteacher starts 100% FRESH (0 classrooms, 0 joining codes, 0 students).
  // Fixtures are only seeded when explicitly opted in via { seedDevClassroom: true }.
  if (seedDevClassroom) {
    tdb.classes[DEV_CLASS_ID] = {
      id: DEV_CLASS_ID,
      name: DEV_CLASS_NAME,
      grade: 'Grade 8',
      stream: 'A',
      subject: 'Mathematics',
      subjectId: 'maths',
      schoolId: DEV_SCHOOL_ID,
      schoolName: DEV_SCHOOL_NAME,
      teacherId: DEV_TEACHER_PROFILE_ID,
      teacherName: 'Test Teacher',
      academicYear: String(platformConfig.CURRENT_ACADEMIC_YEAR),
      capacity: 40,
      studentIds: [],
      studentCount: 0,
      invitationCode: DEV_CLASS_CODE,
      isDevTestAccount: true,
      isTestFixture: true,
      createdAt: nowIso
    };
    tdb.invitationCodes['inv-dev-g8-math'] = {
      id: 'inv-dev-g8-math',
      code: DEV_CLASS_CODE,
      schoolId: DEV_SCHOOL_ID,
      schoolName: DEV_SCHOOL_NAME,
      classId: DEV_CLASS_ID,
      className: DEV_CLASS_NAME,
      teacherId: DEV_TEACHER_PROFILE_ID,
      teacherName: 'Test Teacher',
      subject: 'Mathematics',
      grade: 'Grade 8',
      academicYear: String(platformConfig.CURRENT_ACADEMIC_YEAR),
      maxUses: 40,
      usesCount: 0,
      redeemedBy: [],
      active: true,
      status: 'active',
      isTestFixture: true,
      createdAt: nowIso,
      expiresAt: new Date(now.getTime() + 90 * 24 * 3600 * 1000).toISOString()
    };
  } else {
    // Detach pre-seeded fixture classroom/code without touching any real teacher-created classes
    if (tdb.classes[DEV_CLASS_ID]?.isDevTestAccount) delete tdb.classes[DEV_CLASS_ID];
    if (tdb.invitationCodes['inv-dev-g8-math']?.code === DEV_CLASS_CODE) delete tdb.invitationCodes['inv-dev-g8-math'];
  }

  // Remove teststudent from tdb.students so classroom connection starts clean
  if (tdb.students[DEV_STUDENT_PROFILE_ID]) {
    delete tdb.students[DEV_STUDENT_PROFILE_ID];
  }

  // Optionally clear previous dev-classroom test assignments/quizzes on reset
  if (clearTeacherAssignments) {
    for (const [aid, a] of Object.entries(tdb.assignments)) {
      if (a?.classId === DEV_CLASS_ID || a?.teacherId === DEV_TEACHER_PROFILE_ID) delete tdb.assignments[aid];
    }
    for (const [qid, q] of Object.entries(tdb.assessments)) {
      if (q?.classId === DEV_CLASS_ID || q?.teacherId === DEV_TEACHER_PROFILE_ID) delete tdb.assessments[qid];
    }
  }

  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  teacherData.saveTeacherDb(tdb);

  assessmentDb.recordAuditEvent({
    eventType: 'dev.test_accounts_provisioned_or_reset',
    actorUsername: 'dev_system',
    actorRole: 'system',
    resourceType: 'dev_test_accounts',
    details: { accountsCount: DEV_TEST_ACCOUNTS.length, classroomCode: DEV_CLASS_CODE, schoolCode: devSchoolConnCode }
  });

  return {
    success: true,
    environment: process.env.NODE_ENV || 'development',
    school: { id: DEV_SCHOOL_ID, name: DEV_SCHOOL_NAME, connectionCode: devSchoolConnCode },
    classroom: { id: DEV_CLASS_ID, name: DEV_CLASS_NAME, grade: 'Grade 8', code: DEV_CLASS_CODE },
    accounts: DEV_TEST_ACCOUNTS.map(a => ({
      role: a.role,
      username: a.username,
      email: a.email,
      grade: a.grade || null,
      pathway: a.pathway || null,
      planId: a.planId
    }))
  };
}

module.exports = {
  DEV_TEST_ACCOUNTS,
  DEV_TEST_USERNAMES,
  DEV_SCHOOL_ID,
  DEV_SCHOOL_NAME,
  DEV_CLASS_ID,
  DEV_CLASS_CODE,
  DEV_TEACHER_PROFILE_ID,
  DEV_HEADTEACHER_PROFILE_ID,
  DEV_STUDENT_PROFILE_ID,
  DEV_INDEP_PROFILE_ID,
  isDevelopmentOnlyAllowed,
  ensureAndResetDevTestAccounts
};

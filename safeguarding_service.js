/**
 * Torch Grab — Child Safeguarding & Data Protection (KDPA 2019 / UK GDPR) Service
 *
 * Provides:
 *  - Authenticated safeguarding & abuse concern reporting and owner moderation queue
 *  - Authoritative Data Subject Access Export (strictly scoped to authenticated user)
 *  - Account Erasure / Rectification Requests without bypassing audit trails
 *  - Adult-to-Child communication boundary verification helpers
 */

'use strict';

const crypto = require('crypto');
const assessmentDb = require('./assessment_db');
const teacherData = require('./teacher_data');

const VALID_SAFEGUARDING_CATEGORIES = new Set([
  'inappropriate_content',
  'harassment_or_bullying',
  'unsafe_adult_contact',
  'privacy_violation',
  'technical_safety_bug',
  'other_concern'
]);

const VALID_SEVERITIES = new Set(['low', 'medium', 'high', 'urgent']);

function submitSafeguardingReport({ user, category, severity = 'medium', subjectUsername = null, description }) {
  if (!user || !user.username) {
    return { success: false, statusCode: 401, error: 'Authentication required to submit a safeguarding report.' };
  }
  const cleanDesc = String(description || '').trim();
  if (cleanDesc.length < 10) {
    return { success: false, statusCode: 400, error: 'Please provide a clear description (at least 10 characters) so our safeguarding team can investigate.' };
  }
  const cat = VALID_SAFEGUARDING_CATEGORIES.has(String(category)) ? String(category) : 'other_concern';
  const sev = VALID_SEVERITIES.has(String(severity)) ? String(severity) : 'medium';
  const id = `sg_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  const report = assessmentDb.createSafeguardingReportSql({
    id,
    reporterUsername: user.username,
    reporterRole: user.role || 'student',
    category: cat,
    severity: sev,
    subjectUsername,
    schoolId: user.schoolId || null,
    description: cleanDesc
  });

  assessmentDb.recordAuditEvent({
    eventType: 'safeguarding.report_submitted',
    actorUsername: user.username,
    actorRole: user.role || 'student',
    resourceType: 'safeguarding_report',
    resourceId: id,
    details: { category: cat, severity: sev }
  });

  return { success: true, statusCode: 201, report };
}

/**
 * Generates an authoritative self-service Data Subject Access Export for the authenticated account.
 * Excludes password hashes, salts, session tokens, and other users' data.
 */
function buildUserPrivacyExport(db, username) {
  const normU = assessmentDb.normalizeUsername(username);
  const user = db.users?.[normU];
  if (!user) return null;

  const profileId = user.studentProfileId || null;
  const profile = profileId ? (db.profiles?.[profileId] || null) : null;
  const lookupIds = [normU, profileId].filter(Boolean);

  const lessons = [];
  const mastery = [];
  const history = [];
  const assessmentsBySubject = {};
  for (const sid of [...new Set(lookupIds)]) {
    const lRes = assessmentDb.getStudentLessonProgress(sid);
    if (Array.isArray(lRes)) lessons.push(...lRes);
    const mRes = assessmentDb.getStudentCompetencyMastery(sid);
    if (Array.isArray(mRes)) mastery.push(...mRes);
    const hRes = assessmentDb.getStudentQuestionHistory(sid);
    if (Array.isArray(hRes)) history.push(...hRes);
    const aRes = assessmentDb.getStudentAssessmentPerformanceBySubject(sid);
    if (aRes && typeof aRes === 'object') {
      Object.assign(assessmentsBySubject, aRes);
    }
  }

  const legalConsents = assessmentDb.getUserLegalConsents(normU);
  const subscription = assessmentDb.getUserSubscription(normU);
  const paymentTransactions = assessmentDb.getUserPaymentTransactionsSql(normU);
  const notifications = (db.notifications || []).filter(n => assessmentDb.normalizeUsername(n.username) === normU);
  const safeguardingReports = assessmentDb.listSafeguardingReportsSql({ reporterUsername: normU });
  const dataRequests = assessmentDb.listUserDataRequestsSql({ username: normU });

  return {
    exportGeneratedAtUtc: new Date().toISOString(),
    dataController: 'Torch Grab (Kenya DPA 2019 / UK GDPR)',
    account: {
      id: user.id,
      username: user.username,
      displayName: user.displayName || profile?.displayName || user.username,
      role: user.role,
      accountType: user.accountType || user.role,
      grade: user.grade || profile?.grade || null,
      pathway: user.pathway || profile?.pathway || null,
      country: user.country || 'Kenya',
      timezone: user.timezone || 'Africa/Nairobi',
      email: user.email || null,
      createdAt: user.createdAt || null
    },
    profileSummary: profile ? {
      id: profile.id,
      firstName: profile.firstName,
      lastName: profile.lastName,
      level: profile.level || 1,
      rankName: profile.rankName || null,
      totalXp: profile.totalXp || 0,
      streakDays: profile.streakDays || 0,
      studyTimeMinutes: profile.studyTimeMinutes || 0,
      enrolledSubjects: profile.enrolledSubjects || []
    } : null,
    subscriptionLifecycle: subscription ? {
      planName: subscription.plan_name,
      planPrice: subscription.plan_price,
      trialStatus: subscription.trial_status,
      subscriptionStatus: subscription.subscription_status,
      trialStartedAt: subscription.trial_started_at,
      trialExpiresAt: subscription.trial_expires_at,
      cancelledAt: subscription.cancelled_at
    } : null,
    legalConsents,
    learningRecords: {
      completedLessonsCount: lessons.length,
      completedLessons: lessons,
      competencyMasteryCount: mastery.length,
      competencyMastery: mastery,
      questionHistoryCount: history.length,
      assessmentPerformanceBySubject: assessmentsBySubject
    },
    notificationsCount: notifications.length,
    paymentTransactions,
    safeguardingReportsSubmitted: safeguardingReports,
    privacyRequestsHistory: dataRequests
  };
}

function submitDataRequest({ user, requestType = 'erasure', reason = '' }) {
  if (!user || !user.username) {
    return { success: false, statusCode: 401, error: 'Authentication required.' };
  }
  const allowed = new Set(['erasure', 'export', 'rectification']);
  const type = allowed.has(String(requestType)) ? String(requestType) : 'erasure';
  const id = `dpr_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const reqRecord = assessmentDb.createUserDataRequestSql({
    id,
    username: user.username,
    userId: user.id || user.username,
    emailNormalized: user.email || `${user.username}@unknown.local`,
    requestType: type,
    reason,
    detailsJson: JSON.stringify({ role: user.role, requestedVia: 'portal_self_service' })
  });
  assessmentDb.recordAuditEvent({
    eventType: `privacy.request_${type}`,
    actorUsername: user.username,
    actorRole: user.role || 'user',
    resourceType: 'user_data_request',
    resourceId: id,
    details: { requestType: type }
  });
  return { success: true, statusCode: 201, request: reqRecord };
}

/**
 * Checks whether an adult educator/parent is authorized to view a specific learner's classroom/linked data.
 */
function canAdultAccessLearnerRecord({ db, actorUser, learnerUsernameOrProfileId }) {
  if (!actorUser || !learnerUsernameOrProfileId) return false;
  const role = String(actorUser.role || '').toLowerCase();
  if (role === 'owner' || role === 'platform_owner') return true;
  const target = String(learnerUsernameOrProfileId).trim().toLowerCase();

  if (role === 'parent') {
    const links = db.parentLinks || [];
    return links.some(l =>
      l && l.status !== 'revoked' &&
      String(l.parentUsername || '').toLowerCase() === String(actorUser.username || '').toLowerCase() &&
      (String(l.learnerUsername || '').toLowerCase() === target || String(l.learnerProfileId || '').toLowerCase() === target)
    );
  }

  if (role === 'teacher' || role === 'school_admin') {
    const tdb = teacherData.loadTeacherDb();
    const actorTeacherId = String(actorUser.teacherProfileId || '').toLowerCase();
    return Object.values(tdb.classes || {}).some(c => {
      if (!c) return false;
      const classOwnerMatch = role === 'school_admin'
        ? (c.schoolId && actorUser.schoolId && c.schoolId === actorUser.schoolId)
        : (String(c.teacherId || '').toLowerCase() === actorTeacherId);
      if (!classOwnerMatch) return false;
      const students = Array.isArray(c.students) ? c.students : [];
      return students.some(s =>
        String(s.id || s.profileId || s.studentId || s.username || '').toLowerCase() === target
      );
    });
  }

  return false;
}

module.exports = {
  submitSafeguardingReport,
  buildUserPrivacyExport,
  submitDataRequest,
  canAdultAccessLearnerRecord
};

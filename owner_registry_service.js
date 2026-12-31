// =============================================================================
// Torch Grab OWNER REGISTRY & ACCOUNT INTELLIGENCE SERVICE
// Authoritative Query Engine, Metrics Aggregator, & Account Lifecycle Manager
// =============================================================================

const crypto = require('crypto');
const auditService = require('./audit_ledger_service');
const securityService = require('./security_service');
const emailService = require('./email_service');
const platformConfig = require('./platform_config');

/**
 * Compute true, authoritative platform executive metrics from live db
 */
function getExecutiveMetrics(db) {
  const users = Object.values(db.users || {});
  const now = Date.now();
  const oneDayAgo = now - 24 * 3600 * 1000;
  const sevenDaysAgo = now - 7 * 24 * 3600 * 1000;
  const thirtyDaysAgo = now - 30 * 24 * 3600 * 1000;

  let newToday = 0;
  let newThisWeek = 0;
  let newThisMonth = 0;

  const rolesCount = {
    student: 0,
    independent: 0,
    teacher: 0,
    school_admin: 0,
    parent: 0,
    owner: 0
  };

  let verifiedCount = 0;
  let unverifiedCount = 0;
  let activeAccounts = 0;
  let suspendedAccounts = 0;
  let pendingDeletionAccounts = 0;

  let activeTrials = 0;
  let expiring24h = 0;
  let expiring3d = 0;
  let expiring7d = 0;
  let expiredTrials = 0;
  let convertedTrials = 0;

  let activePaidSubs = 0;
  let cancelledInPeriodSubs = 0;
  let expiredSubs = 0;

  for (const u of users) {
    const createdTime = u.createdAt ? new Date(u.createdAt).getTime() : 0;
    if (createdTime >= oneDayAgo) newToday++;
    if (createdTime >= sevenDaysAgo) newThisWeek++;
    if (createdTime >= thirtyDaysAgo) newThisMonth++;

    const role = u.role || 'student';
    if (rolesCount[role] !== undefined) {
      rolesCount[role]++;
    } else {
      rolesCount[role] = 1;
    }

    if (u.emailVerified) verifiedCount++;
    else unverifiedCount++;

    if (u.accountStatus === 'suspended' || u.isSuspended) suspendedAccounts++;
    else if (u.accountStatus === 'pending_deletion') pendingDeletionAccounts++;
    else activeAccounts++;

    // Trials
    if (u.trial) {
      if (u.trial.status === 'converted') {
        convertedTrials++;
      } else if (u.trial.active) {
        activeTrials++;
        const daysLeft = u.trial.daysRemaining !== undefined ? u.trial.daysRemaining : 0;
        if (daysLeft <= 1) expiring24h++;
        if (daysLeft <= 3) expiring3d++;
        if (daysLeft <= 7) expiring7d++;
      } else {
        expiredTrials++;
      }
    }

    // Subscriptions
    if (u.subscription) {
      if (u.subscription.status === 'active') activePaidSubs++;
      else if (u.subscription.status === 'cancelled') cancelledInPeriodSubs++;
      else if (u.subscription.status === 'expired') expiredSubs++;
    } else if (u.plan && u.plan !== 'free' && !u.trial?.active && role === 'independent') {
      activePaidSubs++;
    }
  }

  // Backups status
  const latestBackup = (db.backupHistory && db.backupHistory[0]) || null;
  const backupVerified = Boolean(db.backupVerification?.checksumVerified && db.backupVerification?.status === 'verified_healthy');

  return {
    totalAccounts: users.length,
    growth: {
      newToday,
      newThisWeek,
      newThisMonth
    },
    rolesCount,
    verificationMetrics: {
      verified: verifiedCount,
      unverified: unverifiedCount,
      verificationRatePct: users.length > 0 ? Math.round((verifiedCount / users.length) * 100) : 0
    },
    statusMetrics: {
      active: activeAccounts,
      suspended: suspendedAccounts,
      pendingDeletion: pendingDeletionAccounts
    },
    trialMetrics: {
      activeTrials,
      expiring24h,
      expiring3d,
      expiring7d,
      expiredTrials,
      convertedTrials
    },
    subscriptionMetrics: {
      activePaidSubs,
      cancelledInPeriodSubs,
      expiredSubs,
      monthlyRateIndependent: platformConfig.PLANS.independent_learning.priceFormatted,
      monthlyRateStudent: platformConfig.PLANS.student.priceFormatted
    },
    systemHealth: {
      dbSizeBytes: JSON.stringify(db).length,
      totalProfiles: Object.keys(db.profiles || {}).length,
      totalSessions: Object.keys(db.sessions || {}).length,
      totalXpTransactions: (db.xpLedger || []).length,
      totalAuditEvents: (db.auditEvents || []).length,
      lastBackupTimestamp: latestBackup ? latestBackup.timestamp : null,
      backupVerified,
      verificationDetails: db.backupVerification?.details || 'Initial verification pending'
    }
  };
}

/**
 * Filter, sort, and paginate the full Account Registry
 */
function queryAccountRegistry(db, {
  search = '',
  role = 'all',
  grade = 'all',
  school = 'all',
  plan = 'all',
  verificationStatus = 'all',
  accountStatus = 'all',
  trialStatus = 'all',
  sortBy = 'createdAt',
  sortOrder = 'desc',
  page = 1,
  pageSize = 15,
  limit = null
} = {}) {
  const users = Object.values(db.users || {});
  const profiles = db.profiles || {};
  const effectivePageSize = limit || pageSize || 15;

  let filtered = users.filter(u => {
    // Search filter: ID, username, displayName, email
    if (search) {
      const q = search.toLowerCase().trim();
      const matchId = (u.id || '').toLowerCase().includes(q);
      const matchUser = (u.username || '').toLowerCase().includes(q);
      const matchName = (u.displayName || '').toLowerCase().includes(q);
      const matchEmail = (u.email || '').toLowerCase().includes(q);
      if (!matchId && !matchUser && !matchName && !matchEmail) return false;
    }

    // Role filter
    if (role !== 'all') {
      if (role === 'independent' && (u.role === 'independent' || u.role === 'owner')) {
        // match
      } else if (u.role !== role) {
        return false;
      }
    }

    // Grade filter
    if (grade !== 'all') {
      const uGrade = u.grade || (profiles[u.studentProfileId]?.grade);
      if (uGrade !== grade) return false;
    }

    // School filter
    if (school !== 'all') {
      const uSchool = (u.school || '').toLowerCase();
      if (!uSchool.includes(school.toLowerCase())) return false;
    }

    // Plan filter
    if (plan !== 'all') {
      if (plan === 'independent_learning' && (u.plan === 'independent_learning' || u.plan === 'independent')) {
        // match
      } else if (plan === 'myro_student' && (u.plan === 'myro_student' || u.plan === 'student')) {
        // match
      } else if (plan === 'teacher_free' && (u.plan === 'teacher_free' || u.plan === 'teacher')) {
        // match
      } else if (plan === 'headteacher_free' && (u.plan === 'headteacher_free' || u.plan === 'school_admin')) {
        // match
      } else if (u.plan !== plan) {
        return false;
      }
    }

    // Verification Status
    if (verificationStatus !== 'all') {
      if (verificationStatus === 'verified' && !u.emailVerified) return false;
      if (verificationStatus === 'unverified' && u.emailVerified) return false;
    }

    // Account Status
    if (accountStatus !== 'all') {
      const st = u.accountStatus || (u.isSuspended ? 'suspended' : 'active');
      if (st !== accountStatus) return false;
    }

    // Trial Status
    if (trialStatus !== 'all') {
      if (trialStatus === 'active' && (!u.trial || !u.trial.active)) return false;
      if (trialStatus === 'expired' && (!u.trial || u.trial.active)) return false;
      if (trialStatus === 'none' && u.trial) return false;
    }

    return true;
  });

  // Sorting
  filtered.sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];

    if (sortBy === 'createdAt' || sortBy === 'lastLoginAt') {
      valA = valA ? new Date(valA).getTime() : 0;
      valB = valB ? new Date(valB).getTime() : 0;
    } else if (sortBy === 'totalXp') {
      const pA = profiles[a.studentProfileId || ('student-' + a.username)];
      const pB = profiles[b.studentProfileId || ('student-' + b.username)];
      valA = pA?.totalXp || 0;
      valB = pB?.totalXp || 0;
    } else {
      valA = String(valA || '').toLowerCase();
      valB = String(valB || '').toLowerCase();
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const total = filtered.length;
  const p = Math.max(1, parseInt(page, 10));
  const ps = Math.max(1, Math.min(100, parseInt(effectivePageSize, 10)));
  const totalPages = Math.ceil(total / ps) || 1;
  const offset = (p - 1) * ps;
  const pagedRecords = filtered.slice(offset, offset + ps);

  // Sanitize rows (never return password hashes or raw secrets)
  const sanitizedRows = pagedRecords.map(u => {
    const profId = u.studentProfileId || ('student-' + u.username);
    const prof = profiles[profId] || {};
    return {
      id: u.id,
      username: u.username,
      displayName: u.displayName || u.username,
      email: u.email || '',
      role: u.role || 'student',
      grade: u.grade || prof.grade || 'Grade 8',
      plan: u.plan || 'standard',
      accountStatus: u.accountStatus || (u.isSuspended ? 'suspended' : 'active'),
      isSuspended: Boolean(u.isSuspended || u.accountStatus === 'suspended'),
      emailVerified: Boolean(u.emailVerified),
      trial: u.trial || null,
      school: u.school || (u.role === 'independent' ? 'Independent Study' : 'Not Connected'),
      classId: u.classId || null,
      linkedParentUsername: u.linkedParentUsername || null,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt || null,
      totalXp: prof.totalXp || 0,
      streakDays: prof.streakDays || 0
    };
  });

  return {
    accounts: sanitizedRows,
    total,
    pagination: {
      page: p,
      pageSize: ps,
      limit: ps,
      total,
      totalRecords: total,
      pages: totalPages,
      totalPages,
      hasNext: p < totalPages,
      hasPrev: p > 1
    }
  };
}

/**
 * Get Comprehensive Individual Account Intelligence Detail
 */
function getAccountDetail(db, userIdOrUsername) {
  const users = Object.values(db.users || {});
  const user = users.find(u => u.id === userIdOrUsername || u.username === userIdOrUsername);
  if (!user) return null;

  const profId = user.studentProfileId || ('student-' + user.username);
  const profile = db.profiles?.[profId] || {};

  // Lifecycle Timeline
  const userEvents = (db.auditEvents || []).filter(e =>
    e.targetId === user.id ||
    e.targetId === user.username ||
    e.actorUsername === user.username
  ).slice(0, 50);

  // Ledger Transactions
  const ledgerEntries = (db.xpLedger || []).filter(l =>
    l.userId === user.id ||
    l.username === user.username ||
    l.profileId === profId
  );

  // Active Sessions Count
  const userSessions = Object.entries(db.sessions || {}).filter(([tok, sess]) =>
    sess.username === user.username || sess.userId === user.id
  ).map(([tok, sess]) => ({
    tokenPrefix: tok.substring(0, 10) + '...',
    createdAt: sess.createdAt ? new Date(sess.createdAt).toISOString() : null,
    expiresAt: sess.expiresAt ? new Date(sess.expiresAt).toISOString() : null
  }));

  // Parent links
  const parentLinks = (db.parentLinks || []).filter(l =>
    l.learnerUsername === user.username || l.parentUsername === user.username
  );

  return {
    overview: {
      id: user.id,
      username: user.username,
      displayName: user.displayName || user.username,
      email: user.email,
      role: user.role,
      grade: user.grade || profile.grade || 'Grade 8',
      yearGroup: profile.yearGroup || user.grade || 'Grade 8',
      educationStage: profile.educationStage || 'Junior School',
      academicPathway: profile.academicPathway || 'CBC Junior School',
      plan: user.plan || 'standard',
      accountStatus: user.accountStatus || (user.isSuspended ? 'suspended' : 'active'),
      isSuspended: Boolean(user.isSuspended || user.accountStatus === 'suspended'),
      emailVerified: Boolean(user.emailVerified),
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt || null,
      school: user.school || (user.role === 'independent' ? 'Independent Study' : 'Not Connected'),
      classId: user.classId || null,
      linkedParentUsername: user.linkedParentUsername || null
    },
    trial: user.trial || null,
    learningActivity: {
      totalXp: profile.totalXp || 0,
      level: profile.level || 0,
      rankName: profile.rankName || 'Copper Scholar I',
      rankTier: profile.rankTier || 'Copper',
      streakDays: profile.streakDays || 0,
      studyTimeMinutes: profile.studyTimeMinutes || 0,
      questionsAttempted: (profile.questionAttempts || []).length,
      questionsCorrect: (profile.questionAttempts || []).filter(q => q.isCorrect).length,
      accuracyPct: (profile.questionAttempts && profile.questionAttempts.length > 0)
        ? Math.round(((profile.questionAttempts.filter(q => q.isCorrect).length) / profile.questionAttempts.length) * 100)
        : 0,
      flashcardsCount: (profile.flashcards || []).length,
      mistakesCount: (profile.mistakeNotebook || []).length,
      xpLedgerCount: ledgerEntries.length,
      xpLedgerSum: ledgerEntries.reduce((acc, curr) => acc + (curr.amount || 0), 0)
    },
    timeline: userEvents,
    lifecycleTimeline: userEvents,
    learningProfile: {
      totalXp: profile.totalXp || 0,
      streakDays: profile.streakDays || 0,
      grade: profile.grade || user.grade,
      accuracyPct: (profile.questionAttempts && profile.questionAttempts.length > 0)
        ? Math.round(((profile.questionAttempts.filter(q => q.isCorrect).length) / profile.questionAttempts.length) * 100)
        : 0,
      subjectsMastery: profile.subjectsMastery || {}
    },
    activeSessionsCount: userSessions.length,
    sessions: userSessions,
    relationships: {
      parentLinks,
      linkedParent: user.linkedParentUsername ? { username: user.linkedParentUsername } : null
    },
    parentLinks,
    recentLedgerEntries: ledgerEntries.slice(0, 10)
  };
}

/**
 * Controlled Administrative Actions on an Account
 */
function executeAccountAdminAction(db, userIdOrUsername, action, payload = {}, actorOwner = 'owner') {
  const users = Object.values(db.users || {});
  const user = users.find(u => u.id === userIdOrUsername || u.username === userIdOrUsername);
  if (!user) {
    return { success: false, error: 'Target account not found.' };
  }

  const profId = user.studentProfileId || ('student-' + user.username);
  const profile = db.profiles?.[profId];

  let actionResult = null;

  switch (action) {
    case 'suspend': {
      user.isSuspended = true;
      user.accountStatus = 'suspended';
      user.suspendedAt = new Date().toISOString();
      user.suspensionReason = payload.reason || 'Administrative hold placed by platform owner.';
      // Purge active sessions
      let revoked = 0;
      if (db.sessions) {
        for (const [tok, sess] of Object.entries(db.sessions)) {
          if (sess.username === user.username || sess.userId === user.id) {
            delete db.sessions[tok];
            revoked++;
          }
        }
      }
      actionResult = { message: `Account '${user.username}' suspended. ${revoked} active sessions revoked.` };
      break;
    }

    case 'restore': {
      user.isSuspended = false;
      user.accountStatus = 'active';
      delete user.suspendedAt;
      delete user.suspensionReason;
      actionResult = { message: `Account '${user.username}' successfully restored to active status.` };
      break;
    }

    case 'resend_verification': {
      const baseUrl = emailService.getDefaultBaseUrl();
      const vTok = securityService.createSecurityToken(db, {
        type: 'verify_email',
        identifier: user.email || user.username,
        data: { username: user.username, email: user.email || '' },
        ttlMs: 24 * 3600 * 1000
      });
      user.verificationToken = vTok.token;
      if (user.email) {
        emailService.enqueueEmail(db, {
          to: user.email,
          template: 'account_verification',
          data: {
            displayName: user.displayName || user.username,
            username: user.username,
            verificationUrl: `${baseUrl}/api/auth/verify-email?token=${vTok.token}`,
            baseUrl
          },
          referenceKey: `resend_ver_${user.username}_${Date.now()}`
        });
      }
      actionResult = { message: `Verification email queued for '${user.email}'. Token generated.` };
      break;
    }

    case 'send_password_reset': {
      const baseUrl = emailService.getDefaultBaseUrl();
      const resetRes = securityService.createSecurityToken(db, {
        type: 'password_reset',
        identifier: user.username,
        data: { userId: user.id, email: user.email }
      });
      if (user.email) {
        emailService.enqueueEmail(db, {
          to: user.email,
          template: 'password_reset',
          data: {
            displayName: user.displayName || user.username,
            resetUrl: `${baseUrl}/reset-password?token=${resetRes.token}`,
            baseUrl
          },
          referenceKey: `owner_reset_${user.username}_${Date.now()}`
        });
      }
      actionResult = { message: `Cryptographic password reset token generated and queued for '${user.email}'. Visible password was never exposed.` };
      break;
    }

    case 'correct_fields': {
      if (payload.grade) {
        user.grade = payload.grade;
        if (profile) {
          profile.grade = payload.grade;
          profile.yearGroup = payload.grade;
        }
      }
      if (payload.displayName) {
        user.displayName = payload.displayName;
        if (profile) profile.displayName = payload.displayName;
      }
      if (payload.email) {
        user.email = payload.email;
        if (profile) profile.email = payload.email;
      }
      actionResult = { message: `Account fields updated for '${user.username}'.` };
      break;
    }

    case 'correct_plan': {
      if (payload.plan) {
        user.plan = payload.plan;
        if (profile) profile.subscriptionPlan = payload.plan;
      }
      if (payload.extendTrialDays && user.trial) {
        const extDays = parseInt(payload.extendTrialDays, 10);
        const currEnd = new Date(user.trial.endDate || Date.now());
        const newEnd = new Date(currEnd.getTime() + extDays * 86400000);
        user.trial.endDate = newEnd.toISOString();
        user.trial.active = true;
        user.trial.status = 'active';
        user.trial.daysRemaining = Math.max(0, Math.ceil((newEnd - Date.now()) / 86400000));
      }
      actionResult = { message: `Plan entitlement updated for '${user.username}'.` };
      break;
    }

    case 'revoke_sessions': {
      let revoked = 0;
      if (db.sessions) {
        for (const [tok, sess] of Object.entries(db.sessions)) {
          if (sess.username === user.username || sess.userId === user.id) {
            delete db.sessions[tok];
            revoked++;
          }
        }
      }
      actionResult = { message: `Revoked ${revoked} active sessions for '${user.username}'.` };
      break;
    }

    case 'schedule_deletion': {
      user.accountStatus = 'pending_deletion';
      user.deletionScheduledAt = new Date().toISOString();
      user.deletionEffectiveDate = new Date(Date.now() + 14 * 86400000).toISOString(); // 14-day statutory grace period
      actionResult = { message: `Account scheduled for deletion with 14-day statutory grace period.` };
      break;
    }

    default:
      return { success: false, error: `Unrecognized administrative action: ${action}` };
  }

  // Audit event log
  auditService.recordEvent(db, {
    eventType: `admin.action_${action}`,
    actor: 'owner',
    actorUsername: actorOwner,
    targetId: user.id,
    targetType: 'account',
    outcome: 'success',
    severity: (action === 'suspend' || action === 'schedule_deletion') ? 'warning' : 'info',
    details: {
      action,
      targetUsername: user.username,
      payload,
      result: actionResult.message,
      timestamp: new Date().toISOString()
    }
  });

  return { success: true, ...actionResult };
}

module.exports = {
  getExecutiveMetrics,
  queryAccountRegistry,
  getAccountDetail,
  executeAccountAdminAction
};

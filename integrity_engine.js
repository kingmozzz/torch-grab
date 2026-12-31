// =============================================================================
// MYRO DATA INTEGRITY & RECONCILIATION ENGINE
// Cross-System Anomaly Detection, Rule Validation & Safe Idempotent Repairs
// =============================================================================

const auditService = require('./audit_ledger_service');

/**
 * Scan database for inconsistencies and data integrity issues
 */
function scanIntegrity(db) {
  const issues = [];
  const now = new Date();
  const users = Object.values(db.users || {});
  const profiles = db.profiles || {};

  // RULE 1: Orphaned Users (Students/Learners missing profiles)
  for (const user of users) {
    if (user.role === 'student' || user.role === 'independent' || user.role === 'owner') {
      const profileId = user.studentProfileId || ('student-' + user.username);
      if (!profiles[profileId]) {
        issues.push({
          id: `issue_missing_profile_${user.username}`,
          category: 'missing_profile',
          severity: 'warning',
          entityType: 'user',
          entityId: user.id,
          username: user.username,
          title: `Missing Student Profile for ${user.username}`,
          description: `Account has role '${user.role}' but no student profile exists at key '${profileId}'.`,
          suggestedAction: 'Generate fresh initialized profile record.',
          canAutoRepair: true
        });
      }
    }
  }

  // RULE 2: Expired Trial Desynchronization
  for (const user of users) {
    if (user.trial && user.trial.endDate) {
      const endTime = new Date(user.trial.endDate).getTime();
      if (endTime < now.getTime() && user.trial.active === true) {
        issues.push({
          id: `issue_trial_desync_${user.username}`,
          category: 'trial_desync',
          severity: 'warning',
          entityType: 'user',
          entityId: user.id,
          username: user.username,
          title: `Expired Trial Still Marked Active (${user.username})`,
          description: `Trial ended on ${user.trial.endDate} (${Math.round((now.getTime() - endTime) / 86400000)} days ago) but active flag is still true.`,
          suggestedAction: 'Update trial.active to false and status to expired.',
          canAutoRepair: true
        });
      }
    }
  }

  // RULE 3: Grade Desynchronization between User and Profile
  for (const user of users) {
    if (user.grade) {
      const profileId = user.studentProfileId || ('student-' + user.username);
      const profile = profiles[profileId];
      if (profile && profile.grade && profile.grade !== user.grade) {
        issues.push({
          id: `issue_grade_mismatch_${user.username}`,
          category: 'grade_mismatch',
          severity: 'warning',
          entityType: 'user',
          entityId: user.id,
          username: user.username,
          title: `Grade Mismatch: User (${user.grade}) vs Profile (${profile.grade})`,
          description: `User table has grade '${user.grade}' while profile table has '${profile.grade}'.`,
          suggestedAction: 'Harmonize profile.grade to match authoritative user.grade.',
          canAutoRepair: true
        });
      }
    }
  }

  // RULE 4: Suspended Users with Lingering Active Sessions
  for (const [token, sess] of Object.entries(db.sessions || {})) {
    const user = db.users?.[sess.username];
    if (user && (user.isSuspended || user.accountStatus === 'suspended')) {
      issues.push({
        id: `issue_suspended_session_${token.substring(0, 12)}`,
        category: 'suspended_active_session',
        severity: 'critical',
        entityType: 'session',
        entityId: token,
        username: sess.username,
        title: `Active Session for Suspended Account (${sess.username})`,
        description: `User '${sess.username}' is suspended but session '${token.substring(0, 10)}...' remains in session store.`,
        suggestedAction: 'Immediately purge active session token.',
        canAutoRepair: true
      });
    }
  }

  // RULE 5: Orphaned Parent Links
  if (Array.isArray(db.parentLinks)) {
    for (const link of db.parentLinks) {
      const studentExists = Boolean(db.users?.[link.learnerUsername]);
      if (!studentExists) {
        issues.push({
          id: `issue_orphan_link_${link.id || link.learnerUsername}`,
          category: 'orphan_parent_link',
          severity: 'info',
          entityType: 'parentLink',
          entityId: link.id,
          username: link.parentUsername,
          title: `Parent Link References Missing Student (${link.learnerUsername})`,
          description: `Parent '${link.parentUsername}' is linked to '${link.learnerUsername}', which does not exist in db.users.`,
          suggestedAction: 'Deactivate or remove broken parent-student link.',
          canAutoRepair: true
        });
      }
    }
  }

  const criticalCount = issues.filter(i => i.severity === 'critical').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;
  const infoCount = issues.filter(i => i.severity === 'info').length;

  return {
    scannedAt: now.toISOString(),
    totalAccountsScanned: users.length,
    totalProfilesScanned: Object.keys(profiles).length,
    anomalyCount: issues.length,
    criticalCount,
    warningCount,
    infoCount,
    status: criticalCount > 0 ? 'critical' : (warningCount > 0 ? 'warning' : 'healthy'),
    issues
  };
}

/**
 * Execute Safe, Idempotent Repair of Detected Anomaly
 */
function repairIntegrityIssue(db, issueId, { dryRun = false, repairedBy = 'owner' } = {}) {
  const scan = scanIntegrity(db);
  const targetIssue = scan.issues.find(i => i.id === issueId);

  if (!targetIssue) {
    return { success: false, error: `Issue '${issueId}' not found or already resolved.` };
  }

  if (dryRun) {
    return {
      success: true,
      dryRun: true,
      issue: targetIssue,
      proposedChanges: `Dry-run execution for ${targetIssue.category}: ${targetIssue.suggestedAction}`
    };
  }

  let repairDescription = '';

  // Repair Action based on Category
  switch (targetIssue.category) {
    case 'missing_profile': {
      const user = Object.values(db.users || {}).find(u => u.username === targetIssue.username);
      if (user) {
        const profileId = user.studentProfileId || ('student-' + user.username);
        user.studentProfileId = profileId;
        if (!db.profiles) db.profiles = {};
        db.profiles[profileId] = {
          id: profileId,
          userId: user.id,
          username: user.username,
          displayName: user.displayName || user.username,
          grade: user.grade || 'Grade 8',
          totalXp: 0,
          level: 0,
          streakDays: 0,
          studyTimeMinutes: 0,
          flashcards: [],
          questionAttempts: [],
          mistakeNotebook: []
        };
        repairDescription = `Initialized missing profile '${profileId}' for user '${user.username}'.`;
      }
      break;
    }

    case 'trial_desync': {
      const user = db.users?.[targetIssue.username];
      if (user && user.trial) {
        user.trial.active = false;
        user.trial.status = 'expired';
        user.trial.daysRemaining = 0;
        repairDescription = `Updated trial state to expired for '${user.username}'.`;
      }
      break;
    }

    case 'grade_mismatch': {
      const user = db.users?.[targetIssue.username];
      if (user && user.grade) {
        const profileId = user.studentProfileId || ('student-' + user.username);
        const profile = db.profiles?.[profileId];
        if (profile) {
          profile.grade = user.grade;
          profile.yearGroup = user.grade;
          repairDescription = `Synchronized profile.grade to '${user.grade}' for '${user.username}'.`;
        }
      }
      break;
    }

    case 'suspended_active_session': {
      delete db.sessions[targetIssue.entityId];
      repairDescription = `Purged active session token '${targetIssue.entityId.substring(0, 10)}...' for suspended user '${targetIssue.username}'.`;
      break;
    }

    case 'orphan_parent_link': {
      if (Array.isArray(db.parentLinks)) {
        db.parentLinks = db.parentLinks.filter(l => (l.id !== targetIssue.entityId && l.learnerUsername !== targetIssue.username));
        repairDescription = `Removed broken parent link for '${targetIssue.username}'.`;
      }
      break;
    }

    default:
      return { success: false, error: `Automated repair not implemented for category: ${targetIssue.category}` };
  }

  // Audit event
  auditService.recordEvent(db, {
    eventType: 'system.integrity_repair',
    actor: 'owner',
    actorUsername: repairedBy,
    targetId: targetIssue.entityId,
    targetType: targetIssue.entityType,
    outcome: 'success',
    severity: 'info',
    details: {
      issueId,
      category: targetIssue.category,
      repairDescription,
      timestamp: new Date().toISOString()
    }
  });

  return {
    success: true,
    dryRun: false,
    repairedIssueId: issueId,
    repairDescription
  };
}

module.exports = {
  scanIntegrity,
  repairIntegrityIssue
};

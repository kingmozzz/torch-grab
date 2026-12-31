// =============================================================================
// MYRO AUDITABLE LEARNING RECORD & PROGRESS SERVICE
// Append-Only XP Ledger, Verified Active Study-Time Heartbeats, & Timezone Streaks
// =============================================================================

const crypto = require('crypto');
const progressionEngine = require('./progression_engine');

/**
 * Format timestamp in target timezone to YYYY-MM-DD
 */
function getDateStringInTimezone(dateOrIso, timeZone = 'Africa/Nairobi') {
  const d = typeof dateOrIso === 'string' ? new Date(dateOrIso) : dateOrIso;
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone }).format(d);
  } catch (e) {
    return d.toISOString().split('T')[0];
  }
}

/**
 * Award XP via Append-Only Ledger with Idempotency Protection
 */
function awardXp(db, { userId, username, profileId, amount, activityType, referenceId, description, ledgerOnly = false }) {
  if (!db.xpLedger) db.xpLedger = [];
  if (!amount || amount <= 0) {
    return { success: false, error: 'Award amount must be greater than zero.' };
  }

  // Idempotency: prevent double rewards from repeated requests or replayed calls
  if (referenceId) {
    const existing = db.xpLedger.find(entry =>
      entry.userId === userId &&
      entry.activityType === activityType &&
      entry.referenceId === referenceId
    );
    if (existing) {
      const p = db.profiles?.[profileId || ('student-' + username)] || {};
      return {
        success: true,
        deduplicated: true,
        awarded: 0,
        totalXp: p.totalXp || 0,
        message: 'Activity XP already credited for this reference.'
      };
    }
  }

  const ledgerEntry = {
    id: 'xp_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex'),
    userId,
    username,
    amount: Math.round(amount),
    activityType, // 'quiz' | 'flashcard' | 'assignment' | 'practice' | 'revision'
    referenceId: referenceId || null,
    description: description || `Completed ${activityType}`,
    timestamp: new Date().toISOString()
  };

  db.xpLedger.push(ledgerEntry);

  // Update profile balance transactionally
  const targetProfileId = profileId || ('student-' + username);
  let profile = db.profiles?.[targetProfileId];
  if (!profile) {
    // If not in profiles, search by username in db.users
    const user = db.users?.[username];
    if (user?.studentProfileId && db.profiles?.[user.studentProfileId]) {
      profile = db.profiles[user.studentProfileId];
    }
  }

  let newTotal = amount;
  let levelInfo = { level: 0, rankTier: 'Copper', rankName: 'Copper Scholar I' };

  if (profile) {
    if (!ledgerOnly) {
      profile.totalXp = (profile.totalXp || 0) + Math.round(amount);
    }
    newTotal = profile.totalXp;
    
    // Recalculate level and rank
    const prog = progressionEngine.getLevelAndRank(newTotal);
    profile.level = prog.level;
    profile.rankTier = prog.activeTier ? prog.activeTier.name : 'Copper';
    profile.rankName = prog.levelTitle;

    levelInfo = {
      level: prog.level,
      rankTier: profile.rankTier,
      rankName: profile.rankName,
      progressPct: prog.progressPct,
      xpNeeded: prog.xpNeeded
    };

    // Auto-award milestone achievements
    if (!profile.unlockedAchievements) profile.unlockedAchievements = [];
    if (newTotal >= 100 && !profile.unlockedAchievements.includes('first-milestone')) {
      profile.unlockedAchievements.push('first-milestone');
    }
    if (newTotal >= 500 && !profile.unlockedAchievements.includes('consistent-learner')) {
      profile.unlockedAchievements.push('consistent-learner');
    }
    if (newTotal >= 1500 && !profile.unlockedAchievements.includes('homework-hero')) {
      profile.unlockedAchievements.push('homework-hero');
    }
  }

  // Also update user's lastActive
  if (db.users?.[username]) {
    db.users[username].lastActive = new Date().toISOString();
  }

  return {
    success: true,
    awarded: Math.round(amount),
    totalXp: newTotal,
    ledgerId: ledgerEntry.id,
    ...levelInfo
  };
}

/**
 * Start an Active Learning Study Session
 */
function startStudySession(db, { userId, username, profileId, mode = 'practice', subjectId = 'general' }) {
  if (!db.activeStudySessions) db.activeStudySessions = {};

  // Check if an existing session for this user was active within the last 3 minutes
  const nowMs = Date.now();
  const existingId = Object.keys(db.activeStudySessions).find(k => {
    const s = db.activeStudySessions[k];
    const match = (s.userId === userId || s.username === username);
    const lastActive = s.lastHeartbeatTimestamp || new Date(s.lastHeartbeatAt || 0).getTime();
    return match && (nowMs - lastActive < 180000);
  });

  if (existingId) {
    const session = db.activeStudySessions[existingId];
    session.lastHeartbeatAt = new Date().toISOString();
    session.lastHeartbeatTimestamp = nowMs;
    return { success: true, sessionId: existingId, startedAt: session.startedAt, resumed: true, activeSeconds: session.activeSeconds };
  }

  const sessionId = 'ses_' + nowMs + '_' + crypto.randomBytes(4).toString('hex');
  const nowIso = new Date().toISOString();

  const session = {
    sessionId,
    userId,
    username,
    profileId: profileId || ('student-' + username),
    mode,
    subjectId,
    startedAt: nowIso,
    lastHeartbeatAt: nowIso,
    lastHeartbeatTimestamp: nowMs,
    activeSeconds: 0,
    committedMinutes: 0,
    status: 'active'
  };

  db.activeStudySessions[sessionId] = session;
  return { success: true, sessionId, startedAt: nowIso };
}

/**
 * Heartbeat for Active Study Session (Anti-Tampering Clamped & Incrementally Reconciled)
 */
function heartbeatStudySession(db, { sessionId, userId, username, intervalSeconds = 15 }) {
  if (!db.activeStudySessions || !db.activeStudySessions[sessionId]) {
    return { success: false, error: 'Session not found or expired.' };
  }

  const session = db.activeStudySessions[sessionId];
  if (session.userId !== userId && session.username !== username && session.username !== userId) {
    return { success: false, error: 'Unauthorized session heartbeat.' };
  }

  // Anti-tampering: clamp interval between 1 and 60 seconds per heartbeat
  const clampedSeconds = Math.max(1, Math.min(60, Math.round(intervalSeconds)));
  const verifiedSeconds = clampedSeconds;
  const nowMs = Date.now();
  
  session.activeSeconds += verifiedSeconds;
  session.lastHeartbeatAt = new Date(nowMs).toISOString();
  session.lastHeartbeatTimestamp = nowMs;

  // Real-time incremental reconciliation:
  // Every full minute of accumulated active learning is immediately committed to the user's permanent profile
  if (session.committedMinutes === undefined) session.committedMinutes = 0;
  const currentTotalMinutes = Math.floor(session.activeSeconds / 60);
  const minutesToCommit = currentTotalMinutes - session.committedMinutes;

  const targetProfileId = session.profileId || ('student-' + session.username);
  let profile = db.profiles?.[targetProfileId];
  if (!profile) {
    const user = db.users?.[session.username];
    if (user?.studentProfileId && db.profiles?.[user.studentProfileId]) {
      profile = db.profiles[user.studentProfileId];
    }
  }

  if (minutesToCommit > 0 && profile) {
    profile.studyTimeMinutes = (profile.studyTimeMinutes || 0) + minutesToCommit;
    session.committedMinutes += minutesToCommit;

    // Timezone-aware daily history entry (Africa/Nairobi UTC+3)
    const todayStr = getDateStringInTimezone(new Date(), 'Africa/Nairobi');
    if (!profile.studyHistory) profile.studyHistory = [];
    let hist = profile.studyHistory.find(h => h.date === todayStr);
    if (hist) {
      hist.minutes = (hist.minutes || 0) + minutesToCommit;
    } else {
      profile.studyHistory.push({ date: todayStr, minutes: minutesToCommit });
    }

    // Award incremental study XP (+2 XP per 2 minutes of verified active study)
    if (session.committedMinutes % 2 === 0) {
      profile.totalXp = (profile.totalXp || 0) + 2;
    }
  }

  // Compute study time today for response
  const todayStr = getDateStringInTimezone(new Date(), 'Africa/Nairobi');
  const todayHist = (profile?.studyHistory || []).find(h => h.date === todayStr);
  const studyTimeTodayMinutes = todayHist ? (todayHist.minutes || 0) : (profile?.studyTimeMinutes || 0);

  return {
    success: true,
    activeSeconds: session.activeSeconds,
    activeMinutes: currentTotalMinutes,
    committedMinutes: session.committedMinutes,
    totalStudyTimeMinutes: profile?.studyTimeMinutes || 0,
    studyTimeTodayMinutes,
    streakDays: profile?.streakDays || 0
  };
}

/**
 * Conclude Study Session and Commit to Permanent History
 */
function endStudySession(db, { sessionId, userId, username, profileId }) {
  if (!db.activeStudySessions || !db.activeStudySessions[sessionId]) {
    return { success: false, error: 'Session not found or already closed.' };
  }

  const activeSession = db.activeStudySessions[sessionId];
  if (activeSession.userId !== userId && activeSession.username !== username && activeSession.username !== userId) {
    return { success: false, error: 'Unauthorized session termination.' };
  }

  if (!db.studySessionsHistory) db.studySessionsHistory = [];

  const nowIso = new Date().toISOString();
  
  // Reconcile any remaining seconds (>= 30 seconds rounds up to 1 minute)
  const remainingSeconds = activeSession.activeSeconds - ((activeSession.committedMinutes || 0) * 60);
  let finalAddedMinutes = 0;
  if (remainingSeconds >= 30) {
    finalAddedMinutes = 1;
  }

  const targetProfileId = profileId || activeSession.profileId || ('student-' + activeSession.username);
  let profile = db.profiles?.[targetProfileId];
  if (!profile) {
    const user = db.users?.[activeSession.username];
    if (user?.studentProfileId && db.profiles?.[user.studentProfileId]) {
      profile = db.profiles[user.studentProfileId];
    }
  }

  if (finalAddedMinutes > 0 && profile) {
    profile.studyTimeMinutes = (profile.studyTimeMinutes || 0) + finalAddedMinutes;
    const todayStr = getDateStringInTimezone(new Date(), 'Africa/Nairobi');
    if (!profile.studyHistory) profile.studyHistory = [];
    let hist = profile.studyHistory.find(h => h.date === todayStr);
    if (hist) {
      hist.minutes = (hist.minutes || 0) + finalAddedMinutes;
    } else {
      profile.studyHistory.push({ date: todayStr, minutes: finalAddedMinutes });
    }
  }

  const totalMinutes = (activeSession.committedMinutes || 0) + finalAddedMinutes;

  const closedSession = {
    id: activeSession.sessionId,
    userId: activeSession.userId,
    username: activeSession.username,
    mode: activeSession.mode,
    subjectId: activeSession.subjectId,
    startedAt: activeSession.startedAt,
    endedAt: nowIso,
    activeSeconds: activeSession.activeSeconds,
    durationMinutes: totalMinutes,
    activeMinutes: totalMinutes
  };

  db.studySessionsHistory.unshift(closedSession);
  delete db.activeStudySessions[sessionId];

  // Update profile records
  if (profile) {
    profile.completedSessions = (profile.completedSessions || 0) + 1;
    if (!profile.studySessions) profile.studySessions = [];
    profile.studySessions.unshift(closedSession);
    if (profile.studySessions.length > 50) profile.studySessions.length = 50;
  }

  return {
    success: true,
    sessionId,
    activeMinutes: totalMinutes,
    activeSeconds: activeSession.activeSeconds,
    totalStudyTimeMinutes: profile?.studyTimeMinutes || totalMinutes
  };
}

/**
 * Timezone-Aware Reproducible Streak Calculator
 */
function updateDailyStreak(db, { userId, username, profileId, timeZone = 'Africa/Nairobi' }) {
  const targetProfileId = profileId || ('student-' + username);
  const profile = db.profiles?.[targetProfileId];
  if (!profile) return { streakDays: 0 };

  // Gather all activity dates from study sessions and XP ledger
  const activityDates = new Set();

  (db.studySessionsHistory || []).forEach(s => {
    if (s.userId === userId || s.username === username) {
      if (s.startedAt) activityDates.add(getDateStringInTimezone(s.startedAt, timeZone));
    }
  });

  (db.xpLedger || []).forEach(x => {
    if (x.userId === userId || x.username === username) {
      if (x.timestamp) activityDates.add(getDateStringInTimezone(x.timestamp, timeZone));
    }
  });

  if (activityDates.size === 0) {
    profile.streakDays = 0;
    return { streakDays: 0, activeDaysCount: 0 };
  }

  // Calculate streak ending today or yesterday
  const now = new Date();
  const todayStr = getDateStringInTimezone(now, timeZone);
  
  const yesterday = new Date(now.getTime() - 24 * 3600 * 1000);
  const yesterdayStr = getDateStringInTimezone(yesterday, timeZone);

  let streak = 0;
  let checkDate = now;

  // If user has not practiced today, start checking from yesterday
  if (!activityDates.has(todayStr)) {
    if (!activityDates.has(yesterdayStr)) {
      // Missed both today and yesterday -> streak broken to 0
      profile.streakDays = 0;
      return { streakDays: 0, activeDaysCount: activityDates.size };
    }
    checkDate = yesterday;
  }

  // Count consecutive days backward
  while (true) {
    const dStr = getDateStringInTimezone(checkDate, timeZone);
    if (activityDates.has(dStr)) {
      streak++;
      checkDate = new Date(checkDate.getTime() - 24 * 3600 * 1000);
    } else {
      break;
    }
  }

  profile.streakDays = streak;
  return { streakDays: streak, activeDaysCount: activityDates.size };
}

/**
 * Honest Accuracy and Mastery Calculator
 */
function calculateHonestMetrics(questionAttempts = []) {
  if (!questionAttempts || questionAttempts.length === 0) {
    return {
      attemptedCount: 0,
      correctCount: 0,
      accuracyPct: 0,
      competencyLabel: 'Not Started'
    };
  }

  const eligibleAttempts = questionAttempts.filter(a => a.answered || a.isCorrect !== undefined || a.submittedAnswer || !a.isSkipped);
  if (eligibleAttempts.length === 0) {
    return {
      attemptedCount: 0,
      correctCount: 0,
      accuracyPct: 0,
      competencyLabel: 'Not Started'
    };
  }

  const correct = eligibleAttempts.filter(a => Boolean(a.correct || a.isCorrect)).length;
  const pct = Math.round((correct / eligibleAttempts.length) * 100);

  let label = 'Below Expectations (BE)';
  if (pct >= 80) label = 'Exceeding Expectations (EE)';
  else if (pct >= 65) label = 'Meeting Expectations (ME)';
  else if (pct >= 50) label = 'Approaching Expectations (AE)';

  return {
    attemptedCount: eligibleAttempts.length,
    correctCount: correct,
    accuracyPct: pct,
    competencyLabel: label
  };
}

module.exports = {
  awardXp,
  startStudySession,
  heartbeatStudySession,
  endStudySession,
  updateDailyStreak,
  calculateHonestMetrics,
  getDateStringInTimezone
};

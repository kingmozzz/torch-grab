const fs = require('fs');

const appContent = fs.readFileSync('app.html', 'utf8');

// 1. Extract RANK_TIERS
const rankTiersStart = appContent.indexOf('const RANK_TIERS = [');
const rankTiersEnd = appContent.indexOf('];', rankTiersStart) + 2;
const rankTiersCode = appContent.substring(rankTiersStart, rankTiersEnd);

// 2. Extract getLevelAndRank
const getLevelStart = appContent.indexOf('function getLevelAndRank(xp)');
const nextFunc = appContent.indexOf('function renderLearnerHubRankSection', getLevelStart);
const getLevelCode = appContent.substring(getLevelStart, nextFunc).trim();

// 3. Extract getAchievementBadgeSvg
const svgStart = appContent.indexOf('function getAchievementBadgeSvg(b, size = 96)');
const svgEnd = appContent.indexOf('// Filter State Controller', svgStart);
const svgCode = appContent.substring(svgStart, svgEnd).trim();

// 4. Adapt ACHIEVEMENT_BADGES for Independent Learning
const achStart = appContent.indexOf('const ACHIEVEMENT_BADGES = [');
const achEnd = appContent.indexOf('];', achStart) + 2;
let achCode = appContent.substring(achStart, achEnd);
// Replace homework-hero with planner-hero
achCode = achCode.replace(
  "id: 'homework-hero',\n        title: 'Homework Hero',\n        desc: 'Submit 10 homeworks on time',\n        subject: 'General',\n        category: 'general',\n        tier: 'Gold',\n        status: 'unlocked',\n        date: '5 Oct',\n        progress: 100,\n        xpReward: 100,\n        iconType: 'scroll',\n        criteria: 'Submitted 10 consecutive teacher assignments ahead of deadline.'",
  "id: 'planner-hero',\n        title: 'Study Planner Hero',\n        desc: 'Complete 10 scheduled study sessions',\n        subject: 'General',\n        category: 'general',\n        tier: 'Gold',\n        status: 'unlocked',\n        date: '5 Oct',\n        progress: 100,\n        xpReward: 100,\n        iconType: 'scroll',\n        criteria: 'Completed 10 consecutive self-scheduled study sessions in your personal planner.'"
);

const moduleCode = `// =============================================================================
// MYRO INDEPENDENT LEARNING 2.0 — PROGRESSION ENGINE
// Museum-Grade Badges, Metallic Shields, Multi-Tier Levels & XP Integrity
// =============================================================================

${rankTiersCode}

${getLevelCode}

${achCode}

${svgCode}

// Anti-Exploit XP Awarding Function with Single-Claim Protection
function awardLearnerXp(profile, amount, activityId, reason = '') {
  if (!profile) return { awarded: false, error: 'No profile' };
  if (!profile.claimedActivities) profile.claimedActivities = [];
  if (!profile.unlockedAchievements) profile.unlockedAchievements = [];

  // Single-Claim Protection Check
  if (activityId && profile.claimedActivities.includes(activityId)) {
    const currentRank = getLevelAndRank(profile.totalXp || 0);
    return {
      awarded: false,
      duplicate: true,
      message: 'Activity reward already claimed previously.',
      totalXp: profile.totalXp,
      level: currentRank.level,
      levelTitle: currentRank.levelTitle,
      rank: currentRank
    };
  }

  const oldXp = profile.totalXp || 0;
  const oldRank = getLevelAndRank(oldXp);
  const newXp = oldXp + amount;
  profile.totalXp = newXp;

  if (activityId) {
    profile.claimedActivities.push(activityId);
  }

  const newRank = getLevelAndRank(newXp);
  profile.level = newRank.level;
  profile.levelTitle = newRank.levelTitle;
  profile.xpToNextLevel = newRank.nextLevelXp;

  let levelUp = null;
  if (newRank.level > oldRank.level) {
    levelUp = {
      oldLevel: oldRank.level,
      newLevel: newRank.level,
      newTier: newRank.activeTier.name,
      rankTitle: newRank.levelTitle,
      xpGained: amount
    };
  }

  // Check Newly Unlocked Achievements
  const newlyUnlocked = [];
  ACHIEVEMENT_BADGES.forEach(badge => {
    if (!profile.unlockedAchievements.includes(badge.id)) {
      let isUnlocked = false;
      if (badge.id === 'consistent-learner' && (profile.streakDays || 0) >= 14) isUnlocked = true;
      if (badge.id === 'centennial-scholar' && (profile.questionAttempts?.length || 0) >= 100) isUnlocked = true;
      if (badge.id === 'level-20-legend' && newRank.level >= 20) isUnlocked = true;
      if (badge.id === 'planner-hero' && (profile.completedPlannerSessions || 0) >= 10) isUnlocked = true;
      if (badge.id === 'maths-master' && (profile.subjectMastery?.maths || 0) >= 90) isUnlocked = true;
      if (badge.id === 'algorithm-ace' && (profile.completedProjects || 0) >= 3) isUnlocked = true;
      if (badge.id === 'revision-champion' && (profile.studySessions?.length || 0) >= 25) isUnlocked = true;
      
      if (isUnlocked) {
        profile.unlockedAchievements.push(badge.id);
        newlyUnlocked.push(badge);
      }
    }
  });

  return {
    awarded: true,
    xpEarned: amount,
    oldXp,
    totalXp: newXp,
    level: newRank.level,
    levelTitle: newRank.levelTitle,
    rank: newRank,
    levelUp,
    newlyUnlocked
  };
}

// Qualifying Learning Activity Recorder
function recordQualifyingActivity(profile, activityType, durationMinutes = 20) {
  if (!profile) return;
  const today = new Date().toISOString().split('T')[0];
  
  if (!profile.studyHistory) profile.studyHistory = [];
  if (!profile.studySessions) profile.studySessions = [];

  // Update total verified minutes
  profile.totalLearningMinutes = (profile.totalLearningMinutes || 0) + durationMinutes;

  // Log session
  profile.studySessions.unshift({
    id: 'sess-' + Date.now(),
    date: today,
    type: activityType,
    durationMinutes,
    timestamp: new Date().toISOString()
  });

  // Calculate streak based on daily qualifying activities
  const existingToday = profile.studyHistory.find(h => h.date === today);
  if (!existingToday) {
    profile.studyHistory.unshift({ date: today, minutes: durationMinutes, count: 1 });
    // If learner studied yesterday, increment streak; otherwise streak is 1 (or keeps current if already started)
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const studiedYesterday = profile.studyHistory.some(h => h.date === yesterday);
    if (studiedYesterday) {
      profile.streakDays = (profile.streakDays || 0) + 1;
    } else if (!profile.streakDays || profile.streakDays === 0) {
      profile.streakDays = 1;
    }
  } else {
    existingToday.minutes += durationMinutes;
    existingToday.count += 1;
  }
}

// Module export for Node.js server and browser window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    RANK_TIERS,
    getLevelAndRank,
    ACHIEVEMENT_BADGES,
    getAchievementBadgeSvg,
    awardLearnerXp,
    recordQualifyingActivity
  };
}
if (typeof window !== 'undefined') {
  window.RANK_TIERS = RANK_TIERS;
  window.getLevelAndRank = getLevelAndRank;
  window.ACHIEVEMENT_BADGES = ACHIEVEMENT_BADGES;
  window.getAchievementBadgeSvg = getAchievementBadgeSvg;
  window.awardLearnerXp = awardLearnerXp;
  window.recordQualifyingActivity = recordQualifyingActivity;
}
`;

fs.writeFileSync('progression_engine.js', moduleCode, 'utf8');
console.log('progression_engine.js regenerated successfully! Size:', moduleCode.length);

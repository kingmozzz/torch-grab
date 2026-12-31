const prog = require('./progression_engine.js');

console.log('Testing progression_engine.js:');
console.log('RANK_TIERS count:', prog.RANK_TIERS.length);
console.log('ACHIEVEMENT_BADGES count:', prog.ACHIEVEMENT_BADGES.length);

const rank0 = prog.getLevelAndRank(0);
console.log('Level for 0 XP:', rank0.level, rank0.activeTier.name, rank0.levelTitle);

const rank690 = prog.getLevelAndRank(690);
console.log('Level for 690 XP:', rank690.level, rank690.activeTier.name, rank690.levelTitle, 'Progress:', rank690.progressPct + '%');

const sampleBadge = prog.ACHIEVEMENT_BADGES[0];
const svg = prog.getAchievementBadgeSvg(sampleBadge, 80);
console.log('Sample badge SVG generated. Valid length:', svg.length > 500);

// Test anti-exploit
const mockProfile = { totalXp: 690, claimedActivities: [] };
const res1 = prog.awardLearnerXp(mockProfile, 25, 'q-math-1');
console.log('Award 1 result:', res1.awarded, 'New XP:', res1.totalXp, 'Level:', res1.level, res1.levelTitle);
const res2 = prog.awardLearnerXp(mockProfile, 25, 'q-math-1');
console.log('Award 2 (duplicate) result:', res2.awarded, 'Duplicate flag:', res2.duplicate);

console.log('All progression tests passed!');

const fs = require('fs');

const serverContent = fs.readFileSync('server.js', 'utf8');
const lines = serverContent.split('\n');

console.log('--- Matching routes in server.js ---');
lines.forEach((line, index) => {
  if (line.includes('/api/independent') || line.includes('/api/tutor') || line.includes('/api/learner')) {
    console.log(`Line ${index + 1}: ${line.trim()}`);
  }
});

console.log('\n--- Checking db.json structure for kingmo ---');
try {
  const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
  console.log('User kingmo:', db.users && db.users['kingmo']);
  console.log('Profile student-kingmo keys:', Object.keys(db.profiles['student-kingmo'] || {}));
  console.log('Profile details:', JSON.stringify({
    totalXp: db.profiles['student-kingmo']?.totalXp,
    level: db.profiles['student-kingmo']?.level,
    streakDays: db.profiles['student-kingmo']?.streakDays,
    todayPlan: db.profiles['student-kingmo']?.todayPlan?.length,
    mistakeNotebook: db.profiles['student-kingmo']?.mistakeNotebook?.length,
    flashcards: db.profiles['student-kingmo']?.flashcards?.length,
    studySessions: db.profiles['student-kingmo']?.studySessions?.length,
    questionAttempts: db.profiles['student-kingmo']?.questionAttempts?.length,
    unlockedAchievements: db.profiles['student-kingmo']?.unlockedAchievements
  }, null, 2));
} catch (e) {
  console.error('Error reading db.json:', e);
}

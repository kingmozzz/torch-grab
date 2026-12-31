const fs = require('fs');
const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
const u = db.users['testibrl123'];
console.log('User:', u ? { id: u.id, username: u.username, studentProfileId: u.studentProfileId } : 'Not found');
if (u) {
  const p = db.profiles[u.studentProfileId];
  console.log('Profile XP:', p?.totalXp);
  console.log('Profile streakDays:', p?.streakDays);
  console.log('Profile studyTimeMinutes:', p?.studyTimeMinutes);
  const ledger = (db.xpLedger || []).filter(x => x.username === 'testibrl123' || x.userId === u.id);
  console.log('XP ledger entries count:', ledger.length, ledger);
  const sessions = (db.studySessions || []).filter(s => s.username === 'testibrl123' || s.userId === u.id);
  console.log('Study sessions count in global db:', sessions.length);
}

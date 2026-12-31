const fs = require('fs');
const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
for (const [id, prof] of Object.entries(db.profiles || {})) {
  if (prof.totalXp === 58 || prof.totalXp === 50) {
    console.log('Profile with XP:', id, prof.displayName, prof.totalXp);
  }
}

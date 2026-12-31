const fs = require('fs');
if (fs.existsSync('data/db.json')) {
  const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
  console.log('db.json exists, keys:', Object.keys(db));
  console.log('activeStudentId:', db.activeStudentId);
  console.log('profiles count:', Object.keys(db.profiles || {}).length);
  if (db.users) {
    console.log('users count:', Object.keys(db.users).length);
  } else {
    console.log('no users object yet');
  }
} else {
  console.log('data/db.json does not exist');
}

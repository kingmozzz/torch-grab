const fs = require('fs');
const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));

console.log('db.json keys:', Object.keys(db));
console.log('Sample user:', db.users['mohamed']);
console.log('Sample profile:', db.profiles['student-mohamed']);

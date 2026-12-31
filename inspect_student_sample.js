const fs = require('fs');
const tdb = JSON.parse(fs.readFileSync('data/teacher_db.json', 'utf8'));
const firstStudent = Object.values(tdb.students)[0];
console.log('Sample student:', firstStudent);

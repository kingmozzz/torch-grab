const fs = require('fs');
const tdb = JSON.parse(fs.readFileSync('data/teacher_db.json', 'utf8'));
console.log('teacher_db keys:', Object.keys(tdb));
if (Array.isArray(tdb.studentsRoster)) {
  console.log('studentsRoster count:', tdb.studentsRoster.length);
} else if (tdb.students) {
  console.log('students keys or count:', Object.keys(tdb.students).length);
}

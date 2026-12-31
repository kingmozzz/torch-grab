const fs = require('fs');

if (fs.existsSync('data/db.json')) {
  const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
  console.log('db.json keys:', Object.keys(db));
  console.log('users in db.json:', Object.keys(db.users || {}));
  console.log('profiles in db.json:', Object.keys(db.profiles || {}));
  console.log('assignments count in db.json:', db.assignments ? db.assignments.length : 'none');
}

if (fs.existsSync('data/teacher_db.json')) {
  const tdb = JSON.parse(fs.readFileSync('data/teacher_db.json', 'utf8'));
  console.log('teacher_db.json keys:', Object.keys(tdb));
  console.log('classes count in teacher_db:', tdb.classes ? tdb.classes.length : 'none');
  console.log('students count in teacher_db:', tdb.students ? tdb.students.length : 'none');
  console.log('assignments count in teacher_db:', tdb.assignments ? Object.keys(tdb.assignments).length : 'none');
}

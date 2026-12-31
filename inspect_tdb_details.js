const fs = require('fs');
const tdb = JSON.parse(fs.readFileSync('data/teacher_db.json', 'utf8'));

console.log('=== tdb.school ===');
console.log(JSON.stringify(tdb.school, null, 2));

console.log('\n=== tdb.schoolConnectionCodes ===');
console.log(JSON.stringify(tdb.schoolConnectionCodes, null, 2));

console.log('\n=== tdb.classes sample ===');
const classes = Object.values(tdb.classes || {});
console.log(`Classes count: ${classes.length}`);
classes.slice(0, 3).forEach(c => {
  console.log(`- ID: ${c.id}, Name: ${c.name}, SchoolId: ${c.schoolId}, TeacherId: ${c.teacherId}, Students: ${c.studentIds?.length || 0}`);
});

console.log('\n=== tdb.students sample ===');
const students = Object.values(tdb.students || {});
console.log(`Students count: ${students.length}`);
students.slice(0, 3).forEach(s => {
  console.log(`- ID: ${s.id}, Name: ${s.name || (s.firstName + ' ' + s.lastName)}, SchoolId: ${s.schoolId}, ClassId: ${s.classId}`);
});

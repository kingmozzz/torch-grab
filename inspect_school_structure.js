const fs = require('fs');
const tdb = JSON.parse(fs.readFileSync('data/teacher_db.json', 'utf8'));
const sdb = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));

console.log('=== TEACHER_DB KEYS ===');
console.log(Object.keys(tdb));

console.log('\n=== SCHOOLS IN TEACHER_DB ===');
const schools = Object.values(tdb.schools || {});
console.log(`Count: ${schools.length}`);
schools.slice(0, 5).forEach(s => {
  console.log(`- ID: ${s.id}, Name: ${s.name}, Code: ${s.code}, Admin: ${s.headteacherName || s.adminEmail || 'N/A'}`);
});

console.log('\n=== SAMPLE TEACHERS IN TEACHER_DB ===');
const teachers = Object.values(tdb.teachers || {});
console.log(`Total teachers: ${teachers.length}`);
teachers.slice(0, 5).forEach(t => {
  console.log(`- ID: ${t.id}, Username: ${t.username}, Name: ${t.displayName || t.name}, SchoolId: ${t.schoolId}, SchoolName: ${t.schoolName}, ConnectionCode: ${t.connectionCode || t.schoolCode || 'NONE'}`);
});

console.log('\n=== HEADTEACHERS IN DB.USERS ===');
const users = Object.values(sdb.users || {});
const headteachers = users.filter(u => u.role === 'school_admin' || u.role === 'headteacher');
console.log(`Headteachers count: ${headteachers.length}`);
headteachers.slice(0, 5).forEach(h => {
  console.log(`- Username: ${h.username}, Role: ${h.role}, School: ${h.schoolName || h.school}, SchoolId: ${h.schoolId}`);
});

const fs = require('fs');
const path = require('path');

const db = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'db.json'), 'utf8'));
console.log('=== DATA/DB.JSON KEYS ===');
console.log(Object.keys(db));

console.log('\n=== USERS ===');
for (const [k, u] of Object.entries(db.users || {})) {
  console.log(`- ${k}: username="${u.username}", role="${u.role}", studentProfileId="${u.studentProfileId}", teacherId="${u.teacherId}", parentId="${u.parentId}"`);
}

console.log('\n=== TARGET ROLES VERIFICATION ===');
const targetAccounts = ['student', 'independent', 'teacher', 'admin', 'parent', 'kingmo'];
targetAccounts.forEach(acc => {
  const u = db.users[acc];
  console.log(acc + ' -> ' + (u ? JSON.stringify({ username: u.username, role: u.role, plan: u.subscriptionPlan, mode: u.learningMode }) : 'MISSING'));
});

console.log('\n=== INVITATIONS / CODES ===');
console.log(`Count: ${(db.invitations || []).length}`);
(db.invitations || []).forEach(inv => {
  console.log(`- [${inv.code}] Type: ${inv.type || inv.role}, School: ${inv.school}, Class: ${inv.classId || inv.className}, Active: ${inv.active}`);
});

console.log('\n=== ASSIGNMENTS ===');
console.log(`Count: ${(db.assignments || []).length}`);
(db.assignments || []).slice(0, 5).forEach(a => {
  console.log(`- [${a.id}] "${a.title}" - Subject: ${a.subject}, Class: ${a.classId}, Submissions: ${(a.submissions || []).length}`);
});

console.log('\n=== TEACHER_DB.JSON ===');
const tdbPath = path.join(__dirname, 'data', 'teacher_db.json');
if (fs.existsSync(tdbPath)) {
  const tdb = JSON.parse(fs.readFileSync(tdbPath, 'utf8'));
  console.log('Teacher DB keys:', Object.keys(tdb));
  console.log('Classes count:', Object.keys(tdb.classes || {}).length);
  console.log('Classes:', Object.values(tdb.classes || {}).map(c => ({ id: c.id, name: c.name, code: c.code, studentCount: (c.studentIds || []).length })));
  console.log('Invitations count:', Array.isArray(tdb.invitations) ? tdb.invitations.length : Object.keys(tdb.invitations || {}).length);
  if (Array.isArray(tdb.invitations)) {
    tdb.invitations.forEach(inv => console.log(' - ' + JSON.stringify(inv)));
  }
} else {
  console.log('teacher_db.json does NOT exist');
}

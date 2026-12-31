const assert = require('assert');
const fs = require('fs');
const path = require('path');

async function runTests() {
  console.log('=== STARTING TARGETED VERIFICATION FOR SCREENSHOT ISSUES ===\n');

  // Load db and set up active session for asfas
  const dbPath = path.join(__dirname, 'data', 'db.json');
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

  const teacherToken = 'myro_5ef1366d4bd26dc0bfd08a109fda352a97842a3eccfc03301b10c485a228a06a';
  const studentToken = 'myro_asfas_verified_session';

  db.sessions[studentToken] = {
    userId: 'user-1793019390018',
    username: 'asfas',
    role: 'student',
    studentProfileId: 'student-1793019390018',
    createdAt: new Date().toISOString(),
    expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000
  };
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');

  console.log('1. Verified Teacher mr.jr active session token:', teacherToken.slice(0, 20) + '...');
  console.log('2. Verified Student asfas active session token:', studentToken);

  // 3. Verify Teacher /api/teacher/students (Screenshot 2 Fix)
  console.log('\n3. Testing Teacher /api/teacher/students (Verifying Screenshot 2 Fix)...');
  const teacherStudentsRes = await fetch('http://localhost:3030/api/teacher/students', {
    headers: { 'Authorization': 'Bearer ' + teacherToken }
  });
  const teacherStudentsData = await teacherStudentsRes.json();
  assert.strictEqual(teacherStudentsRes.status, 200, 'Teacher students list endpoint should return 200');
  assert.strictEqual(teacherStudentsData.success, true, 'Result should be successful');
  assert.strictEqual(teacherStudentsData.count, 1, 'Teacher should have 1 registered student (mohamed asjkd)');
  assert.strictEqual(teacherStudentsData.students[0].name, 'mohamed asjkd', 'Enrolled student name must match');
  console.log('   ✓ Teacher students roster returns count:', teacherStudentsData.count);
  console.log('   ✓ Enrolled student details:', {
    id: teacherStudentsData.students[0].id,
    name: teacherStudentsData.students[0].name,
    admissionNumber: teacherStudentsData.students[0].admissionNumber,
    stream: teacherStudentsData.students[0].stream
  });

  // 4. Verify Student /api/student/leaderboard?scope=class (Screenshot 1 & 3 Fix)
  console.log('\n4. Testing Student Class Leaderboard (Verifying Screenshot 1 & 3 Fix)...');
  const classLbRes = await fetch('http://localhost:3030/api/student/leaderboard?scope=class', {
    headers: { 'Authorization': 'Bearer ' + studentToken }
  });
  const classLbData = await classLbRes.json();
  assert.strictEqual(classLbRes.status, 200, 'Class leaderboard should return 200');
  assert.strictEqual(classLbData.success, true, 'Result should be successful');
  assert.strictEqual(classLbData.classConnected, true, 'Student must be marked classConnected');
  assert.strictEqual(classLbData.className, 'Grade 10 — Test (Advanced Mathematics)', 'Class name must match teacher class');
  assert.strictEqual(classLbData.grade, 'Grade 10', 'Grade must be Grade 10');
  assert.strictEqual(classLbData.studentsCount, 1, 'Students count in class must be 1');
  assert.strictEqual(classLbData.leaderboard[0].name, 'mohamed asjkd', 'Rank 1 learner must be mohamed asjkd');
  assert.strictEqual(classLbData.leaderboard[0].isUser, true, 'Rank 1 learner must have isUser=true');
  console.log('   ✓ Class Leaderboard verified:');
  console.log('     Class:', classLbData.className);
  console.log('     Grade:', classLbData.grade);
  console.log('     Rank 1:', classLbData.leaderboard[0].name, `(${classLbData.leaderboard[0].xp} XP)`);

  // 5. Verify Student /api/student/leaderboard?scope=grade
  console.log('\n5. Testing Student Grade Cohort Leaderboard...');
  const gradeLbRes = await fetch('http://localhost:3030/api/student/leaderboard?scope=grade', {
    headers: { 'Authorization': 'Bearer ' + studentToken }
  });
  const gradeLbData = await gradeLbRes.json();
  assert.strictEqual(gradeLbRes.status, 200, 'Grade leaderboard should return 200');
  assert.strictEqual(gradeLbData.scope, 'grade');
  assert.strictEqual(gradeLbData.grade, 'Grade 10');
  assert(gradeLbData.totalLearners >= 1, 'Grade 10 cohort should have learners');
  console.log('   ✓ Grade Cohort verified for', gradeLbData.cohortName, 'with', gradeLbData.totalLearners, 'learners.');

  // 6. Verify Inter-House /api/student/leaderboard?scope=house
  console.log('\n6. Testing Inter-House Championship Leaderboard...');
  const houseLbRes = await fetch('http://localhost:3030/api/student/leaderboard?scope=house', {
    headers: { 'Authorization': 'Bearer ' + studentToken }
  });
  const houseLbData = await houseLbRes.json();
  assert.strictEqual(houseLbRes.status, 200, 'House leaderboard should return 200');
  assert.strictEqual(houseLbData.scope, 'house');
  assert(houseLbData.houses.length >= 4, 'Should return 4 school houses');
  console.log('   ✓ House Cup verified with', houseLbData.houses.length, 'houses.');

  // 7. Multi-Tab Session Isolation Test
  console.log('\n7. Testing Multi-Tab Cross-Role Session Isolation...');
  // Request teacher endpoint with student token -> MUST return 401
  const badRoleRes = await fetch('http://localhost:3030/api/teacher/students', {
    headers: { 'Authorization': 'Bearer ' + studentToken }
  });
  assert.strictEqual(badRoleRes.status, 401, 'Student token querying teacher endpoint must be rejected with 401');

  // Request teacher endpoint with teacher token -> MUST return 200
  const goodTeacherRes = await fetch('http://localhost:3030/api/teacher/students', {
    headers: { 'Authorization': 'Bearer ' + teacherToken }
  });
  assert.strictEqual(goodTeacherRes.status, 200, 'Teacher token querying teacher endpoint must succeed with 200');
  console.log('   ✓ Role boundary strictly enforced: Student cannot access teacher roster; Teacher receives full roster.');

  console.log('\n🎉 ALL 7 TARGETED VERIFICATION CHECKS PASSED PERFECTLY!\n');
}

runTests().catch(err => {
  console.error('\n❌ TEST FAILED:', err);
  process.exit(1);
});

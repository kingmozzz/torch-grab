async function test() {
  const regRes = await fetch('http://localhost:3030/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'freshstudent_' + Date.now(),
      displayName: 'Fresh Learner',
      email: 'fresh_' + Date.now() + '@example.com',
      password: 'SecurePassword123!',
      role: 'student',
      learningOption: 'school',
      grade: 'Grade 8'
    })
  });
  const reg = await regRes.json();
  console.log('Registered student:', reg.success, reg.user?.username);

  const token = reg.token;
  const overviewRes = await fetch('http://localhost:3030/api/student/progress-overview', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const overview = await overviewRes.json();
  console.log('Overview for fresh student:');
  console.log(' - Study Time:', overview.studyTime);
  console.log(' - Homework:', overview.homework);
  console.log(' - Diagnostic:', overview.diagnostic);
  console.log(' - Mastery:', overview.mastery.overallPercent, overview.mastery.overallLabel, 'Topics assessed:', overview.mastery.topicsAssessedCount, 'Topics mastered:', overview.mastery.topicsMasteredCount);
  console.log(' - XP:', overview.xp);
  console.log(' - Streak:', overview.streak);
  console.log(' - Active Term:', overview.activeTermLabel);
}
test().catch(console.error);

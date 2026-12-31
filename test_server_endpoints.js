const fs = require('fs');

async function testEndpoints() {
  console.log('Testing server endpoints on http://localhost:3030...');

  // 1. Teacher login with Teacher123 / TungTung123
  const tLogin = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'Teacher123', password: 'TungTung123' })
  });
  const tData = await tLogin.json();
  console.log('Teacher login:', tData.success ? '✓ SUCCESS' : '✗ FAIL', tData.user?.role, tData.user?.username);

  // 2. Admin login with admin123 / 8508017743
  const aLogin = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin123', password: '8508017743' })
  });
  const aData = await aLogin.json();
  console.log('Admin login:', aData.success ? '✓ SUCCESS' : '✗ FAIL', aData.user?.role, aData.user?.username);

  // 3. Student login with mohamed / Myro2026!
  const sLogin = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'mohamed', password: 'Myro2026!' })
  });
  const sData = await sLogin.json();
  console.log('Student login:', sData.success ? '✓ SUCCESS' : '✗ FAIL', sData.user?.role, sData.user?.username);

  // 4. Test Teacher Overview with cookie
  const tOverview = await fetch('http://localhost:3030/api/teacher/overview', {
    headers: { 'Cookie': `myro_session=${tData.token}` }
  });
  const tOverData = await tOverview.json();
  console.log('Teacher overview:', tOverData.teacher ? `✓ SUCCESS (${tOverData.teacher.displayName})` : '✗ FAIL');

  // 5. Test Admin Overview with cookie
  const aOverview = await fetch('http://localhost:3030/api/admin/overview', {
    headers: { 'Cookie': `myro_session=${aData.token}` }
  });
  const aOverData = await aOverview.json();
  console.log('Admin overview:', aOverData.metrics ? `✓ SUCCESS (${aOverData.metrics.registeredStudents} students, ${aOverData.metrics.activeFaculty} faculty)` : '✗ FAIL');

  // 6. Test Teacher Forbidden on /admin
  const forbiddenCheck = await fetch('http://localhost:3030/admin', {
    headers: { 'Cookie': `myro_session=${tData.token}` },
    redirect: 'manual'
  });
  console.log('Teacher visiting /admin HTTP status:', forbiddenCheck.status === 403 ? '✓ 403 Forbidden' : `Status: ${forbiddenCheck.status}`);
}

testEndpoints().catch(console.error);

const assert = require('assert');

async function runTests() {
  console.log('================================================================');
  console.log('VERIFYING INDEPENDENT LEARNER LOGIN & REDIRECT INTEGRITY');
  console.log('================================================================\n');

  // Test 1: Unauthenticated request to /independent
  console.log('• Testing: Unauthenticated /independent routes cleanly to /independent-login...');
  let res = await fetch('http://localhost:3030/independent', { redirect: 'manual' });
  assert.strictEqual(res.status, 302, 'Must return 302');
  assert.strictEqual(res.headers.get('location'), '/independent-login', 'Must redirect to /independent-login');
  let nextRes = await fetch('http://localhost:3030/independent-login');
  assert.strictEqual(nextRes.status, 200, '/independent-login must return HTTP 200');
  console.log('✓ PASS: Unauthenticated user cleanly routed to /independent-login');

  // Test 2: kingmo login to independent portal
  console.log('\n• Testing: kingmo login via portal: "independent"...');
  let loginRes = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'kingmo', password: 'kingmo', portal: 'independent' })
  });
  let loginData = await loginRes.json();
  assert.strictEqual(loginRes.status, 200, 'Login must succeed');
  assert.strictEqual(loginData.redirect, '/independent', 'Redirect must be /independent');
  const setCookie = loginRes.headers.get('set-cookie');
  assert(setCookie && setCookie.includes('myro_session='), 'Cookie must be set');
  const cookieMatch = setCookie.match(/myro_session=([^;]+)/);
  const sessionCookie = `myro_session=${cookieMatch[1]}`;

  // Request /independent with the session cookie
  let indepPageRes = await fetch('http://localhost:3030/independent', {
    redirect: 'manual',
    headers: { 'Cookie': sessionCookie }
  });
  assert.strictEqual(indepPageRes.status, 200, '/independent must load with HTTP 200 (NO REDIRECT LOOP!)');
  let html = await indepPageRes.text();
  assert(html.includes('Independent Learning'), 'Page must contain Independent Learning');
  console.log('✓ PASS: kingmo accesses /independent with 0 redirects and HTTP 200');

  // Test 3: kingmo also accesses /app without redirect loop
  console.log('\n• Testing: kingmo accesses /app without redirect loop...');
  let appPageRes = await fetch('http://localhost:3030/app', {
    redirect: 'manual',
    headers: { 'Cookie': sessionCookie }
  });
  assert.strictEqual(appPageRes.status, 200, '/app must load with HTTP 200 for kingmo');
  console.log('✓ PASS: kingmo accesses /app with 0 redirects and HTTP 200');

  // Test 4: Newly registered independent learner
  console.log('\n• Testing: Fresh independent learner registration and immediate /independent access...');
  const testIndepUser = 'test_indep_' + Date.now();
  let regRes = await fetch('http://localhost:3030/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: testIndepUser,
      email: `${testIndepUser}@myro.io`,
      password: 'Password123!',
      firstName: 'Farida',
      lastName: 'Achieng',
      role: 'independent',
      plan: 'independent_learning',
      termsAccepted: true
    })
  });
  let regData = await regRes.json();
  assert(regRes.status === 200 || regRes.status === 201, 'Registration must succeed (200 or 201)');
  assert.strictEqual(regData.redirect, '/independent', 'Registration redirect must be /independent');

  // Log in as fresh independent learner
  let indepLoginRes = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: testIndepUser, password: 'Password123!', portal: 'independent' })
  });
  assert.strictEqual(indepLoginRes.status, 200, 'Independent login must succeed');
  const indepCookie = indepLoginRes.headers.get('set-cookie').match(/myro_session=([^;]+)/)[0];

  // Request /independent
  let indepDirectRes = await fetch('http://localhost:3030/independent', {
    redirect: 'manual',
    headers: { 'Cookie': indepCookie }
  });
  assert.strictEqual(indepDirectRes.status, 200, 'Fresh independent learner loads /independent with HTTP 200');
  console.log('✓ PASS: Fresh independent learner loads /independent directly with HTTP 200');

  // Test 5: Fresh independent learner accessing /app should cleanly redirect to /independent (single 302, no loop)
  console.log('\n• Testing: Fresh independent learner visiting /app cleanly redirects to /independent (single 302)...');
  let appBlockRes = await fetch('http://localhost:3030/app', {
    redirect: 'manual',
    headers: { 'Cookie': indepCookie }
  });
  assert.strictEqual(appBlockRes.status, 302, '/app must return 302 for independent learner');
  assert.strictEqual(appBlockRes.headers.get('location'), '/independent', 'Must redirect to /independent');
  // Following the redirect:
  let followedRes = await fetch('http://localhost:3030/independent', {
    redirect: 'manual',
    headers: { 'Cookie': indepCookie }
  });
  assert.strictEqual(followedRes.status, 200, 'Followed redirect to /independent returns HTTP 200 (terminal, no loop)');
  console.log('✓ PASS: Independent learner visiting /app is cleanly redirected to /independent (single hop)');

  // Test 6: School student accessing /independent should cleanly redirect to /app (single 302, no loop)
  console.log('\n• Testing: School student visiting /independent cleanly redirects to /app (single 302)...');
  const testStudentUser = 'test_student_' + Date.now();
  let regStudRes = await fetch('http://localhost:3030/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: testStudentUser,
      email: `${testStudentUser}@greenwood.ac.ke`,
      password: 'Password123!',
      firstName: 'Brian',
      lastName: 'Mutua',
      role: 'student',
      plan: 'student',
      termsAccepted: true
    })
  });
  assert(regStudRes.status === 200 || regStudRes.status === 201, 'Student registration must succeed');

  let studLoginRes = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: testStudentUser, password: 'Password123!', portal: 'student' })
  });
  const studCookie = studLoginRes.headers.get('set-cookie').match(/myro_session=([^;]+)/)[0];

  let indepBlockRes = await fetch('http://localhost:3030/independent', {
    redirect: 'manual',
    headers: { 'Cookie': studCookie }
  });
  assert.strictEqual(indepBlockRes.status, 302, '/independent must return 302 for school student');
  assert.strictEqual(indepBlockRes.headers.get('location'), '/app', 'Must redirect to /app');

  let followedAppRes = await fetch('http://localhost:3030/app', {
    redirect: 'manual',
    headers: { 'Cookie': studCookie }
  });
  assert.strictEqual(followedAppRes.status, 200, 'Followed redirect to /app returns HTTP 200 (terminal, no loop)');
  console.log('✓ PASS: School student visiting /independent is cleanly redirected to /app (single hop)');

  console.log('\n================================================================');
  console.log('ALL INDEPENDENT LEARNER LOGIN & REDIRECT CHECKS PASSED (100%)');
  console.log('================================================================');
}

runTests().catch(err => {
  console.error('\n❌ Test assertion failed:', err);
  process.exit(1);
});

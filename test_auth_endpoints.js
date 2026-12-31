async function test() {
  console.log('Testing Phase 4 server endpoints...');

  // 1. Test Public Home
  const homeRes = await fetch('http://localhost:3030/');
  const homeText = await homeRes.text();
  console.log('GET / -> Status:', homeRes.status, 'Has Myro branding:', homeText.includes('Learning that makes sense.'));

  // 2. Test Student App Route
  const appRes = await fetch('http://localhost:3030/app');
  const appText = await appRes.text();
  console.log('GET /app -> Status:', appRes.status, 'Has Learner Hub:', appText.includes('view-dashboard'));

  // 3. Test Login (student: mohamed)
  const loginRes = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'mohamed', password: 'Myro2026!' })
  });
  const loginData = await loginRes.json();
  console.log('POST /api/auth/login (mohamed) -> Success:', loginData.success, 'Redirect:', loginData.redirect);

  // 4. Test Login (owner: kingmo)
  const ownerLoginRes = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'kingmo', password: 'Kingmo2026!' })
  });
  const ownerData = await ownerLoginRes.json();
  console.log('POST /api/auth/login (kingmo) -> Success:', ownerData.success, 'Role:', ownerData.user?.role);

  // 5. Test Register (new student trial)
  const regRes = await fetch('http://localhost:3030/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Sarah',
      lastName: 'Ochieng',
      username: 'sarah' + Date.now().toString().slice(-4),
      email: 'sarah' + Date.now().toString().slice(-4) + '@greenwood.sch.uk',
      password: 'SecurePassword123!',
      yearGroup: 'Year 11'
    })
  });
  const regData = await regRes.json();
  console.log('POST /api/auth/register -> Success:', regData.success, 'Trial days:', regData.user?.trial?.daysRemaining);

  // 6. Test Invalid Credentials
  const badLoginRes = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'mohamed', password: 'WrongPassword' })
  });
  const badLoginData = await badLoginRes.json();
  console.log('POST /api/auth/login (wrong password) -> Success:', badLoginData.success, 'Error:', badLoginData.error);
}

test().catch(console.error);

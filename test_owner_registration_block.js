(async () => {
  const r1 = await fetch('http://localhost:3030/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName: 'Hacker', username: 'kingmo', email: 'fake@myro.internal', password: 'Password123!', termsAccepted: true })
  }).then(r => r.json());
  console.log('Test reserved username kingmo:', r1);

  const r2 = await fetch('http://localhost:3030/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName: 'Hacker', username: 'fakeowner', email: 'fake2@myro.internal', password: 'Password123!', role: 'owner', termsAccepted: true })
  }).then(r => r.json());
  console.log('Test role owner block:', r2);
})();

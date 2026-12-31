const fs = require('fs');

async function testLogin() {
  const res = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'kingmo', password: 'kingmo123' })
  });
  const data = await res.json();
  console.log('Login status:', res.status);
  console.log('Login response:', data);
}

testLogin().catch(e => console.error(e));

const fs = require('fs');

async function test() {
  const loginRes = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'testibrl123', password: 'Password123!' })
  });
  const loginData = await loginRes.json();
  const token = loginData.token;
  console.log('Login result:', loginData.success, 'Token:', token ? 'YES' : 'NO');

  const anRes = await fetch('http://localhost:3030/api/independent/analytics?days=7', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const anData = await anRes.json();
  console.log('Analytics response success:', anData.success);
  console.log('Analytics KPIs:', JSON.stringify(anData.kpis));
  console.log('Total verified mins:', anData.totalVerifiedMinutes);
  console.log('Daily activity:', JSON.stringify(anData.dailyActivity));
}

test().catch(console.error);

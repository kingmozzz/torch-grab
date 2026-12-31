async function debugAdmin() {
  const aLogin = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin123', password: '8508017743' })
  });
  const aData = await aLogin.json();
  console.log('Login token:', aData.token);
  console.log('User:', aData.user);

  const aOverview = await fetch('http://localhost:3030/api/admin/overview', {
    headers: { 
      'Cookie': `myro_session=${aData.token}`,
      'Authorization': `Bearer ${aData.token}`
    }
  });
  console.log('Status:', aOverview.status);
  const text = await aOverview.text();
  console.log('Body:', text.substring(0, 300));
}
debugAdmin();

async function inspectAdminOverview() {
  const aLogin = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin123', password: '8508017743' })
  });
  const aData = await aLogin.json();
  const aOverview = await fetch('http://localhost:3030/api/admin/overview', {
    headers: { 'Cookie': `myro_session=${aData.token}` }
  });
  const data = await aOverview.json();
  console.log('Admin overview keys:', Object.keys(data));
  console.log('KPIs:', data.kpis);
}
inspectAdminOverview();

const http = require('http');

async function testEndpoints() {
  try {
    const loginRes = await fetch('http://localhost:3030/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Teacher123', password: 'TungTung123' })
    });
    const loginData = await loginRes.json();
    console.log('Teacher login:', loginData);

    const invRes = await fetch('http://localhost:3030/api/teacher/invitations', {
      headers: { 'Authorization': 'Bearer ' + loginData.token }
    });
    console.log('Teacher invitations status:', invRes.status);
    const invData = await invRes.json();
    console.log('Teacher invitations count:', invData.invitations?.length);
    console.log('Teacher invitations sample:', invData.invitations?.[0]);

    const adminLogin = await fetch('http://localhost:3030/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin123', password: '8508017743' })
    });
    const adminData = await adminLogin.json();
    console.log('Admin login:', adminData);

    const adminInvRes = await fetch('http://localhost:3030/api/admin/invitations', {
      headers: { 'Authorization': 'Bearer ' + adminData.token }
    });
    console.log('Admin invitations status:', adminInvRes.status);
    const adminInvData = await adminInvRes.json();
    console.log('Admin invitations count:', adminInvData.invitations?.length);
    console.log('Admin invitations sample:', adminInvData.invitations?.[0]);
  } catch (e) {
    console.error(e);
  }
}

testEndpoints();

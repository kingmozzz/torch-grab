const http = require('http');

async function debugTeacher() {
  const pageRes = await fetch('http://127.0.0.1:9301/json');
  const pages = await pageRes.json();
  const page = pages.find(p => p.type === 'page');
  const ws = new (require('ws'))(page.webSocketDebuggerUrl);

  let id = 1;
  const send = (method, params = {}) => new Promise((resolve) => {
    const msgId = id++;
    const handler = (data) => {
      const msg = JSON.parse(data);
      if (msg.id === msgId) {
        ws.off('message', handler);
        resolve(msg.result);
      }
    };
    ws.on('message', handler);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });

  await new Promise(r => ws.on('open', r));

  const evaluate = async (expr) => {
    const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return res?.result?.value;
  };

  // Login as teacher
  const tLogin = await evaluate(`(async () => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Teacher123', password: 'TungTung123' })
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem('myro_session_token', data.token);
      localStorage.setItem('myro_user', JSON.stringify(data.user));
    }
    return data;
  })()`);
  console.log('tLogin:', tLogin);

  await send('Network.setCookie', { name: 'myro_session', value: tLogin.token, domain: 'localhost', path: '/' });
  await send('Page.navigate', { url: 'http://localhost:3030/teacher' });
  await new Promise(r => setTimeout(r, 2000));

  console.log('Current URL:', await evaluate('window.location.href'));

  const navRes = await evaluate(`(async () => {
    if (typeof navigateTo === 'function') navigateTo('classes');
    await new Promise(r => setTimeout(r, 1500));
    const tbody = document.getElementById('teacher-joining-codes-tbody');
    return {
      tbodyHtml: tbody ? tbody.innerHTML : 'NOT FOUND',
      tbodyText: tbody ? tbody.innerText : 'NOT FOUND',
      teacherJoiningCodes: window.teacherJoiningCodes
    };
  })()`);

  console.log('Teacher debug navRes:', JSON.stringify(navRes, null, 2));

  // Now debug admin
  const aLogin = await evaluate(`(async () => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin123', password: '8508017743' })
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem('myro_session_token', data.token);
      localStorage.setItem('myro_user', JSON.stringify(data.user));
    }
    return data;
  })()`);

  await send('Network.setCookie', { name: 'myro_session', value: aLogin.token, domain: 'localhost', path: '/' });
  await send('Page.navigate', { url: 'http://localhost:3030/admin' });
  await new Promise(r => setTimeout(r, 2000));

  const adminNavRes = await evaluate(`(async () => {
    if (typeof navigateTo === 'function') navigateTo('classes');
    await new Promise(r => setTimeout(r, 1500));
    const tbody = document.getElementById('admin-joining-codes-tbody');
    return {
      tbodyHtml: tbody ? tbody.innerHTML : 'NOT FOUND',
      tbodyText: tbody ? tbody.innerText : 'NOT FOUND',
      adminJoiningCodes: window.adminJoiningCodes
    };
  })()`);

  console.log('Admin debug adminNavRes:', JSON.stringify(adminNavRes, null, 2));

  ws.close();
}

debugTeacher().catch(console.error);

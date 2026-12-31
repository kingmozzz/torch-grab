const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3030';
const PORT = 9333;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_kingmo_' + Date.now());

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

let edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
}
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
}

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1540,1100',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  'about:blank'
]);

async function getPageWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json`);
      if (res.ok) {
        const tabs = await res.json();
        const pageTab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (pageTab) return pageTab.webSocketDebuggerUrl;
      }
    } catch (e) {}
    await sleep(250);
  }
  throw new Error('Could not connect to CDP WebSocket endpoint.');
}

async function run() {
  console.log('Connecting to Edge browser via CDP...');
  const wsUrl = await getPageWsUrl();
  const ws = new WebSocket(wsUrl);

  let idCounter = 1;
  const pendingRequests = new Map();

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id && pendingRequests.has(data.id)) {
      const { resolve } = pendingRequests.get(data.id);
      pendingRequests.delete(data.id);
      resolve(data.result);
    }
  };

  await new Promise(r => ws.onopen = r);

  function sendCdp(method, params = {}) {
    return new Promise((resolve) => {
      const id = idCounter++;
      pendingRequests.set(id, { resolve });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression) {
    const res = await sendCdp('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    return res && res.result ? res.result.value : null;
  }

  async function navigate(url) {
    await sendCdp('Page.navigate', { url });
    await sleep(1500);
  }

  try {
    console.log('\n--- TEST 1: Student Login UI (/login) with kingmo / kingmo ---');
    await navigate(`${BASE_URL}/login`);
    await sleep(1000);
    // Fill credentials & submit student login form
    const studentSubmitResult = await evaluate(`
      (async () => {
        const u = document.getElementById('login-username');
        const p = document.getElementById('login-password');
        if (!u || !p) return { error: 'Inputs not found' };
        u.value = 'kingmo';
        p.value = 'kingmo';
        const form = u.closest('form');
        if (form) {
          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          return { submitted: true };
        }
        return { error: 'Form not found' };
      })()
    `);
    console.log('Student submit trigger:', studentSubmitResult);
    await sleep(2000);
    const studentUrl = await evaluate('window.location.href');
    console.log('Final URL after Student Login:', studentUrl);
    const pass1 = studentUrl.includes('/app');
    console.log(pass1 ? '=> [PASS] Student Login correctly redirects to /app' : '=> [FAIL] Expected /app');

    console.log('\n--- TEST 2: Independent Learner UI (/independent-login) with kingmo / kingmo ---');
    await navigate(`${BASE_URL}/independent-login`);
    await sleep(1000);
    // Fill credentials & submit independent login form
    const indepSubmitResult = await evaluate(`
      (async () => {
        const u = document.getElementById('login-username');
        const p = document.getElementById('login-password');
        if (!u || !p) return { error: 'Inputs not found' };
        u.value = 'kingmo';
        p.value = 'kingmo';
        const form = document.querySelector('form');
        if (form) {
          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          return { submitted: true };
        }
        return { error: 'Form not found' };
      })()
    `);
    console.log('Independent submit trigger:', indepSubmitResult);
    await sleep(2000);
    const indepUrl = await evaluate('window.location.href');
    console.log('Final URL after Independent Login:', indepUrl);
    const pass2 = indepUrl.includes('/independent');
    console.log(pass2 ? '=> [PASS] Independent Login correctly redirects to /independent' : '=> [FAIL] Expected /independent');

    console.log('\n--- TEST 3: Teacher Portal Staff Modal with kingmo / kingmo ---');
    await navigate(`${BASE_URL}/`);
    await sleep(1000);
    // Open staff modal for teacher
    await evaluate(`openStaffPortalModal('teacher')`);
    await sleep(500);
    const teacherSubmitResult = await evaluate(`
      (async () => {
        const u = document.getElementById('teacher-login-username');
        const p = document.getElementById('teacher-login-password');
        if (!u || !p) return { error: 'Teacher inputs not found' };
        u.value = 'kingmo';
        p.value = 'kingmo';
        const form = u.closest('form');
        if (form) {
          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          return { submitted: true };
        }
        return { error: 'Teacher form not found' };
      })()
    `);
    console.log('Teacher submit trigger:', teacherSubmitResult);
    await sleep(2000);
    const teacherUrl = await evaluate('window.location.href');
    console.log('Final URL after Teacher Login:', teacherUrl);
    const pass3 = teacherUrl.includes('/teacher');
    console.log(pass3 ? '=> [PASS] Teacher Login correctly redirects to /teacher' : '=> [FAIL] Expected /teacher');

    console.log('\n--- TEST 4: Head of School Admin Staff Modal with kingmo / kingmo ---');
    await navigate(`${BASE_URL}/`);
    await sleep(1000);
    // Open staff modal for school_admin
    await evaluate(`openStaffPortalModal('school_admin')`);
    await sleep(500);
    const adminSubmitResult = await evaluate(`
      (async () => {
        const u = document.getElementById('admin-login-username');
        const p = document.getElementById('admin-login-password');
        if (!u || !p) return { error: 'Admin inputs not found' };
        u.value = 'kingmo';
        p.value = 'kingmo';
        const form = u.closest('form');
        if (form) {
          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          return { submitted: true };
        }
        return { error: 'Admin form not found' };
      })()
    `);
    console.log('Admin submit trigger:', adminSubmitResult);
    await sleep(2000);
    const adminUrl = await evaluate('window.location.href');
    console.log('Final URL after Admin Login:', adminUrl);
    const pass4 = adminUrl.includes('/admin');
    console.log(pass4 ? '=> [PASS] Admin Login correctly redirects to /admin' : '=> [FAIL] Expected /admin');

    console.log('\n================================================================');
    if (pass1 && pass2 && pass3 && pass4) {
      console.log('ALL 4 PORTAL UI BROWSER TESTS PASSED PERFECTLY!');
    } else {
      console.log('SOME BROWSER TESTS FAILED.');
    }
    console.log('================================================================');
  } finally {
    try { ws.close(); } catch (e) {}
    try { browserProc.kill(); } catch (e) {}
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
  }
}

run().catch(err => {
  console.error('Test execution error:', err);
  try { browserProc.kill(); } catch (e) {}
  process.exit(1);
});

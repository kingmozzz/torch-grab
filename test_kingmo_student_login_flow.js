const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 9888;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_kflow_' + Date.now());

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

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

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
  console.log('Connecting to browser via CDP...');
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

  await sendCdp('Page.enable');
  await sendCdp('Runtime.enable');

  console.log('\n================================================================');
  console.log('TESTING REAL BROWSER LOGIN: kingmo on Student Login (/login)');
  console.log('================================================================');

  // 1. Navigate to /login (Student Login)
  await sendCdp('Page.navigate', { url: 'http://localhost:3030/login' });
  await sleep(1500);

  // 2. Type kingmo and kingmo and submit form
  console.log('Submitting Student login form with kingmo / kingmo...');
  const submitRes = await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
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
    `,
    returnByValue: true
  });
  console.log('Form submit action:', submitRes.result.value);

  // Wait 3.5 seconds to ensure page loads AND does not get redirected to /independent!
  console.log('Waiting 3.5s to verify page destination and stability...');
  await sleep(3500);

  const studentFinalUrl = await sendCdp('Runtime.evaluate', {
    expression: 'window.location.href',
    returnByValue: true
  });
  console.log('Final URL after Student Login:', studentFinalUrl.result.value);

  const studentPageCheck = await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
        return {
          title: document.title,
          hasLearnerHub: document.body.innerText.includes('Learner Hub'),
          hasProgression: document.body.innerText.includes('Academic Level & Rank Progression'),
          hasAssignments: document.body.innerText.includes('Assignments & Tests'),
          localStorageUser: localStorage.getItem('myro_user')
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Student Page State:', studentPageCheck.result.value);

  const ssStudent = await sendCdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08/test_kingmo_student_portal_verified.png', Buffer.from(ssStudent.data, 'base64'));
  console.log('Student Hub screenshot saved to test_kingmo_student_portal_verified.png');

  const studentPass = studentFinalUrl.result.value === 'http://localhost:3030/app' &&
                      studentPageCheck.result.value.hasLearnerHub &&
                      studentPageCheck.result.value.hasProgression;
  console.log(studentPass ? '\n[PASS] Student Login strictly stays on /app!' : '\n[FAIL] Student Login did not stay on /app!');

  console.log('\n================================================================');
  console.log('TESTING REAL BROWSER LOGIN: kingmo on Independent Login (/independent-login)');
  console.log('================================================================');

  // Navigate to /independent-login
  await sendCdp('Page.navigate', { url: 'http://localhost:3030/independent-login' });
  await sleep(1500);

  console.log('Submitting Independent login form with kingmo / kingmo...');
  await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
        const u = document.getElementById('login-username');
        const p = document.getElementById('login-password');
        u.value = 'kingmo';
        p.value = 'kingmo';
        const form = u.closest('form');
        form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      })()
    `
  });
  await sleep(3500);

  const indepFinalUrl = await sendCdp('Runtime.evaluate', {
    expression: 'window.location.href',
    returnByValue: true
  });
  console.log('Final URL after Independent Login:', indepFinalUrl.result.value);

  const indepPageCheck = await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
        return {
          title: document.title,
          hasAiTutor: document.body.innerText.includes('Myro AI Tutor'),
          hasStudyPlanner: document.body.innerText.includes('Study Planner')
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Independent Page State:', indepPageCheck.result.value);

  const ssIndep = await sendCdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08/test_kingmo_independent_portal_verified.png', Buffer.from(ssIndep.data, 'base64'));
  console.log('Independent Hub screenshot saved to test_kingmo_independent_portal_verified.png');

  const indepPass = indepFinalUrl.result.value === 'http://localhost:3030/independent' &&
                    indepPageCheck.result.value.hasAiTutor;
  console.log(indepPass ? '\n[PASS] Independent Login strictly stays on /independent!' : '\n[FAIL] Independent Login failed!');

  ws.close();
  browserProc.kill();
  try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}

  if (!studentPass || !indepPass) {
    process.exit(1);
  }
}

run().catch(err => {
  console.error(err);
  try { browserProc.kill(); } catch (e) {}
  process.exit(1);
});

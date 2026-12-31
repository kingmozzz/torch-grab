const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 9666;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_full_audit_' + Date.now());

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
  const consoleErrors = [];

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(data.params.exceptionDetails);
    }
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

  // Login as mohamed (student)
  console.log('Authenticating as student...');
  await sendCdp('Page.navigate', { url: 'http://localhost:3030/login' });
  await sleep(1500);

  await sendCdp('Runtime.evaluate', {
    expression: `
      (async () => {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'mohamed', password: 'kingmo', portal: 'student' })
        });
        const data = await res.json();
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        return data;
      })()
    `,
    awaitPromise: true,
    returnByValue: true
  });

  console.log('Navigating to http://localhost:3030/app ...');
  await sendCdp('Page.navigate', { url: 'http://localhost:3030/app' });
  await sleep(2000);

  const viewsToTest = [
    { id: 'dashboard', name: '1. Learner Hub (Dashboard)', checkSel: '#view-dashboard, .bg-navy-700' },
    { id: 'subjects', name: '2. Learning Areas', checkSel: '#view-subjects, #subjects-container' },
    { id: 'assignments', name: '3. Assignments & Tests', checkSel: '#view-assignments, #assignments-list' },
    { id: 'revision', name: '4. Revision Centre', checkSel: '#view-revision, #revision-tabs' },
    { id: 'progress', name: '5. My Progress & Analytics', checkSel: '#view-progress' },
    { id: 'leaderboards', name: '6. Leaderboards', checkSel: '#view-leaderboards' },
    { id: 'badges', name: '7. Badges & Achievements', checkSel: '#view-badges' }
  ];

  const results = [];

  for (const v of viewsToTest) {
    console.log(`\nTesting view: ${v.name}...`);
    await sendCdp('Runtime.evaluate', { expression: `navigateTo('${v.id}')` });
    await sleep(800);

    const check = await sendCdp('Runtime.evaluate', {
      expression: `
        (() => {
          const viewElem = document.getElementById('view-${v.id}');
          const visible = viewElem && !viewElem.classList.contains('hidden') && window.getComputedStyle(viewElem).display !== 'none';
          const unrenderedIcons = document.querySelectorAll('#view-${v.id} i[data-lucide]').length;
          const renderedSvgs = document.querySelectorAll('#view-${v.id} svg.lucide').length;
          return {
            exists: !!viewElem,
            visible,
            unrenderedIcons,
            renderedSvgs
          };
        })()
      `,
      returnByValue: true
    });

    console.log(`Result for ${v.name}:`, check.result.value);
    results.push({ name: v.name, ...check.result.value });

    // Capture screenshot of each view
    const ss = await sendCdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08/audit_student_${v.id}.png`, Buffer.from(ss.data, 'base64'));
  }

  // Also test Independent Learner at /independent
  console.log('\n--- VERIFYING INDEPENDENT LEARNING SEPARATION (/independent) ---');
  await sendCdp('Page.navigate', { url: 'http://localhost:3030/independent-login' });
  await sleep(1500);
  await sendCdp('Runtime.evaluate', {
    expression: `
      (async () => {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'kingmo', password: 'kingmo', portal: 'independent' })
        });
        const data = await res.json();
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        return data;
      })()
    `,
    awaitPromise: true,
    returnByValue: true
  });
  await sendCdp('Page.navigate', { url: 'http://localhost:3030/independent' });
  await sleep(2000);

  const indepAudit = await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
        const unrenderedIcons = document.querySelectorAll('i[data-lucide]').length;
        const renderedSvgs = document.querySelectorAll('svg.lucide').length;
        const hasAiTutor = !!document.getElementById('nav-ai-tutor');
        const hasSchoolHomework = !!document.getElementById('nav-assignments');
        const hasLeaderboard = !!document.getElementById('nav-leaderboards');
        return {
          unrenderedIcons,
          renderedSvgs,
          hasAiTutor,
          hasSchoolHomework,
          hasLeaderboard
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Independent Learner Separation Audit:', indepAudit.result.value);

  const indepSs = await sendCdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08/audit_independent_home.png', Buffer.from(indepSs.data, 'base64'));

  console.log('\n================================================================');
  console.log('SUMMARY OF CDP RUNTIME AUDIT');
  console.log('================================================================');
  console.log('Runtime Exception Count in browser:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.log('Exceptions:', JSON.stringify(consoleErrors, null, 2));
  }
  for (const r of results) {
    console.log(`${r.name}: Visible=${r.visible}, UnrenderedIcons=${r.unrenderedIcons}, RenderedSvgs=${r.renderedSvgs}`);
  }
  console.log('Independent separation: AI Tutor=' + indepAudit.result.value.hasAiTutor + 
              ', SchoolHomework=' + indepAudit.result.value.hasSchoolHomework + 
              ', Leaderboard=' + indepAudit.result.value.hasLeaderboard);

  ws.close();
  browserProc.kill();
  try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
}

run().catch(err => {
  console.error(err);
  try { browserProc.kill(); } catch (e) {}
});

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const browserPath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CDP_PORT = 9297;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_audit_verify_' + Date.now());
const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';

async function run() {
  console.log('Launching browser for visual verification capture...');
  const browserProc = spawn(browserPath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1400,900',
    'about:blank'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json`);
        if (res.ok) {
          const tabs = await res.json();
          const tab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
          if (tab) { wsUrl = tab.webSocketDebuggerUrl; break; }
        }
      } catch (e) {}
      await new Promise(r => setTimeout(r, 200));
    }

    if (!wsUrl) throw new Error('Could not connect to Edge via CDP');
    const ws = new WebSocket(wsUrl);

    let msgId = 1;
    const pending = new Map();
    ws.onmessage = e => {
      const d = JSON.parse(e.data);
      if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
    };
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        pending.set(id, r => r.error ? reject(r.error) : resolve(r.result));
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Runtime.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      return res.result ? res.result.value : null;
    }

    // 1. Navigate to independent login
    console.log('Navigating to http://localhost:3030/independent-login ...');
    await send('Page.navigate', { url: 'http://localhost:3030/independent-login' });
    await new Promise(r => setTimeout(r, 1000));

    // Authenticate as testibrl123
    console.log('Authenticating as testibrl123 ...');
    await evaluate(`
      (async function() {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'testibrl123', password: 'Password123!', portal: 'independent' })
        });
        const data = await res.json();
        if (data.token) {
          localStorage.setItem('myro_session_token', data.token);
          localStorage.setItem('myro_user', JSON.stringify(data.user));
          document.cookie = 'myro_session=' + data.token + '; path=/;';
          window.location.href = '/independent';
        }
      })()
    `);

    // Wait for redirect to /independent and initial data loading
    await new Promise(r => setTimeout(r, 3000));

    const currentUrl = await evaluate('window.location.href');
    console.log('Current URL after auth:', currentUrl);

    if (!currentUrl.includes('/independent')) {
      console.log('Explicitly navigating to /independent ...');
      await send('Page.navigate', { url: 'http://localhost:3030/independent' });
      await new Promise(r => setTimeout(r, 2000));
    }

    // Capture 1: Home Dashboard (Sidebar Grade 9, User Role, Overview)
    console.log('Capturing Screenshot 1: Overview Dashboard ...');
    const shot1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'verification_01_dashboard_grade9_persistence.png'), Buffer.from(shot1.data, 'base64'));
    console.log('Saved verification_01_dashboard_grade9_persistence.png');

    // Capture 2: Revision Centre / Flashcards
    console.log('Navigating to Revision Centre ...');
    await evaluate(`(function() {
      if (typeof window.switchView === 'function') {
        window.switchView('revision');
      } else {
        const btn = document.getElementById('nav-btn-revision');
        if (btn) btn.click();
      }
    })()`);
    await new Promise(r => setTimeout(r, 1500));

    const shot2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'verification_02_revision_grade9_flashcards.png'), Buffer.from(shot2.data, 'base64'));
    console.log('Saved verification_02_revision_grade9_flashcards.png');

    // Capture 3: Progress & Insights View (Header XP vs KPI Card Reconciliation)
    console.log('Navigating to Progress & Insights ...');
    await evaluate(`(function() {
      if (typeof window.switchView === 'function') {
        window.switchView('progress');
      } else {
        const btn = document.getElementById('nav-btn-progress');
        if (btn) btn.click();
      }
    })()`);
    await new Promise(r => setTimeout(r, 1500));

    const shot3 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'verification_03_progress_xp_reconciliation.png'), Buffer.from(shot3.data, 'base64'));
    console.log('Saved verification_03_progress_xp_reconciliation.png');

    ws.close();
    console.log('Visual verification capture finished successfully!');
  } finally {
    try { browserProc.kill(); } catch (e) {}
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
  }
}

run().catch(err => {
  console.error('Screenshot error:', err);
  process.exit(1);
});

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const browserPath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CDP_PORT = 9298;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_owner_verify_' + Date.now());
const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';

async function run() {
  console.log('Launching browser for Owner Control Centre visual capture...');
  const browserProc = spawn(browserPath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1480,960',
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

    async function takeScreenshot(filename) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const targetPath = path.join(ARTIFACT_DIR, filename);
      fs.writeFileSync(targetPath, Buffer.from(res.data, 'base64'));
      console.log(`[SCREENSHOT CAPTURED] ${filename}`);
    }

    // 1. Authenticate as kingmo via login page
    console.log('Navigating to http://localhost:3030/login?portal=owner ...');
    await send('Page.navigate', { url: 'http://localhost:3030/login?portal=owner' });
    await new Promise(r => setTimeout(r, 800));

    // Execute login in browser session
    await evaluate(`
      (async function() {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: 'kingmo', password: 'Password123!', portal: 'owner' })
        });
        const data = await res.json();
        if (data.token) {
          localStorage.setItem('myro_session_token', data.token);
          document.cookie = 'myro_session=' + data.token + '; path=/; max-age=86400';
        }
        return data;
      })()
    `);

    // 2. Navigate to Owner Control Centre
    console.log('Navigating to http://localhost:3030/owner ...');
    await send('Page.navigate', { url: 'http://localhost:3030/owner' });
    await new Promise(r => setTimeout(r, 1500));

    // View 1: Executive Overview
    console.log('Capturing View 1: Executive Overview...');
    await evaluate(`switchTab('overview')`);
    await new Promise(r => setTimeout(r, 600));
    await takeScreenshot('owner_01_executive_overview.png');

    // View 2: Account Registry
    console.log('Capturing View 2: Account Registry...');
    await evaluate(`switchTab('accounts')`);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('owner_02_account_registry.png');

    // View 3: Account Detail Inspector Modal
    console.log('Capturing View 3: Account Intelligence Modal...');
    await evaluate(`inspectAccountDetail('kingmo')`);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('owner_03_account_inspector_modal.png');

    // Close modal
    await evaluate(`closeAccountModal()`);
    await new Promise(r => setTimeout(r, 300));

    // View 4: Trial Lifecycle Management
    console.log('Capturing View 4: Trial Lifecycle...');
    await evaluate(`switchTab('trials')`);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('owner_04_trials_lifecycle.png');

    // View 5: Subscriptions & Revenue
    console.log('Capturing View 5: Subscriptions & Revenue...');
    await evaluate(`switchTab('subscriptions')`);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('owner_05_subscriptions_revenue.png');

    // View 6: Central Audit Trail
    console.log('Capturing View 6: Central Audit Trail...');
    await evaluate(`switchTab('audit')`);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('owner_06_audit_trail.png');

    // View 7: Data Integrity Engine
    console.log('Capturing View 7: Data Integrity Engine...');
    await evaluate(`switchTab('integrity')`);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('owner_07_data_integrity.png');

    // View 8: PC Backups & Disaster Recovery
    console.log('Capturing View 8: PC Backups & Disaster Recovery...');
    await evaluate(`switchTab('backups')`);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('owner_08_pc_backups.png');

    console.log('ALL 8 SCREENSHOTS CAPTURED SUCCESSFULLY!');
  } finally {
    try { browserProc.kill(); } catch (e) {}
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
  }
}

run().catch(err => {
  console.error('Screenshot capture failed:', err);
  process.exit(1);
});

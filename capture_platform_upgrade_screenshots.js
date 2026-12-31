// capture_platform_upgrade_screenshots.js
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9298;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'audit_screenshots_plans_' + Date.now());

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

console.log('Starting Edge process with CDP debugging on port', PORT);
const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1540,1100',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  `${BASE_URL}/`
]);

async function getPageWsUrl() {
  for (let i = 0; i < 35; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json`);
      if (res.ok) {
        const tabs = await res.json();
        const pageTab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (pageTab) return pageTab.webSocketDebuggerUrl;
      }
    } catch (e) {}
    await sleep(400);
  }
  throw new Error('Failed to connect to browser CDP endpoint');
}

async function run() {
  try {
    const wsUrl = await getPageWsUrl();
    console.log('Connected to CDP endpoint:', wsUrl);

    const ws = new WebSocket(wsUrl);
    let msgId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && pending.has(data.id)) {
        pending.get(data.id)(data);
        pending.delete(data.id);
      }
    };

    function send(method, params = {}) {
      return new Promise((resolve) => {
        const id = msgId++;
        pending.set(id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await new Promise((resolve) => ws.onopen = resolve);

    await send('Page.enable');
    await send('Runtime.enable');
    await send('DOM.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (res.result && res.result.exceptionDetails) {
        throw new Error(JSON.stringify(res.result.exceptionDetails));
      }
      return res.result?.result?.value;
    }

    async function navigate(url) {
      await send('Page.navigate', { url });
      await sleep(2000);
    }

    async function capture(fileName) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(res.result.data, 'base64');
      const outPath = path.join(ARTIFACT_DIR, fileName);
      fs.writeFileSync(outPath, buffer);
      console.log(`📸 Saved screenshot: ${fileName} (${buffer.length} bytes)`);
    }

    await send('Network.enable');

    async function setSessionCookie(token) {
      await send('Network.setCookie', {
        name: 'myro_session',
        value: token,
        domain: 'localhost',
        path: '/'
      });
    }

    async function loginAndGetToken(username, password, portal) {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, portal })
      });
      const data = await res.json();
      if (!data.success || !data.token) {
        throw new Error(`Login failed for ${username}: ${JSON.stringify(data)}`);
      }
      return data.token;
    }

    // 1. Capture Pricing Page (Four Official Plans)
    console.log('\n--- Screenshot 1: Pricing Page (4 Plans) ---');
    await navigate(`${BASE_URL}/#page-pricing`);
    await sleep(1000);
    await evaluate(`
      const pagePricing = document.getElementById('page-pricing');
      if (pagePricing) {
        document.querySelectorAll('.app-page, .page-route').forEach(p => p.classList.remove('active'));
        pagePricing.classList.add('active');
        pagePricing.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    `);
    await sleep(1000);
    await capture('audit_pricing_four_plans.png');

    // 2. Admin School Connection Code
    console.log('\n--- Screenshot 2: Admin School Connection Code ---');
    const adminToken = await loginAndGetToken('admin', 'Password123!', 'admin');
    await setSessionCookie(adminToken);
    await navigate(`${BASE_URL}/admin.html#settings`);
    await sleep(2000);
    await evaluate(`
      if (typeof showTab === 'function') showTab('settings');
      else if (typeof switchTab === 'function') switchTab('settings');
      const codeCard = document.getElementById('school-connection-code-card') || document.querySelector('[data-card="school-code"]');
      if (codeCard) {
        codeCard.scrollIntoView({ behavior: 'instant', block: 'center' });
      }
    `);
    await sleep(1000);
    await capture('audit_admin_school_code.png');

    // 3. Teacher School Connection & Affiliation Card
    console.log('\n--- Screenshot 3: Teacher School Connection Settings ---');
    const teacherToken = await loginAndGetToken('teacher', 'Password123!', 'teacher');
    await setSessionCookie(teacherToken);
    await navigate(`${BASE_URL}/teacher.html#settings`);
    await sleep(2000);
    await evaluate(`
      if (typeof showTab === 'function') showTab('settings');
      else if (typeof switchTab === 'function') switchTab('settings');
      const tCard = document.getElementById('teacher-school-connect-card') || document.querySelector('.school-connection-card');
      if (tCard) {
        tCard.scrollIntoView({ behavior: 'instant', block: 'center' });
      }
    `);
    await sleep(1000);
    await capture('audit_teacher_school_connect.png');

    // 4. Owner Portal Live Metrics & Discord Logs
    console.log('\n--- Screenshot 4: Owner Portal Dashboard ---');
    const ownerToken = await loginAndGetToken('kingmo', 'Password123!', 'owner');
    await setSessionCookie(ownerToken);
    await navigate(`${BASE_URL}/owner`);
    await sleep(2500);
    await capture('audit_owner_portal_live.png');

    console.log('\n✅ All 4 audit screenshots successfully captured and saved to artifact directory!');
  } catch (err) {
    console.error('Audit screenshot error:', err);
  } finally {
    try {
      browserProc.kill();
    } catch (e) {}
  }
}

run();

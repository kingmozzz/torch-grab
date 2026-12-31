const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9302;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_admin_code_focus_' + Date.now());

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

let edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) edgePath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) edgePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1540,1100',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  `${BASE_URL}/admin-login`
]);

async function run() {
  await sleep(1500);
  const res = await fetch(`http://127.0.0.1:${PORT}/json`);
  const tabs = await res.json();
  const pageTab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
  const ws = new (require('ws'))(pageTab.webSocketDebuggerUrl);
  await new Promise(r => ws.on('open', r));

  let msgId = 1;
  const pending = new Map();
  ws.on('message', (data) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg.result);
      pending.delete(msg.id);
    }
  });

  const send = (method, params = {}) => new Promise(r => {
    const id = msgId++;
    pending.set(id, r);
    ws.send(JSON.stringify({ id, method, params }));
  });

  const evaluate = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return r?.result?.value;
  };

  const loginRes = await evaluate(`(async () => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin123', password: '8508017743' })
    });
    const d = await res.json();
    if (d.token) {
      localStorage.setItem('myro_session_token', d.token);
      localStorage.setItem('myro_user', JSON.stringify(d.user));
    }
    return d;
  })()`);

  if (loginRes.token) {
    await send('Network.setCookie', { name: 'myro_session', value: loginRes.token, domain: 'localhost', path: '/' });
  }

  await send('Page.navigate', { url: `${BASE_URL}/admin#students` });
  await sleep(1500);

  await evaluate(`(async () => {
    if (typeof navigateTo === 'function') navigateTo('students');
    if (typeof loadAdminJoiningCodes === 'function') await loadAdminJoiningCodes();
    const target = document.getElementById('admin-joining-codes-tbody')?.closest('.bg-white');
    if (target) {
      target.scrollIntoView({ behavior: 'instant', block: 'center' });
    }
  })()`);
  await sleep(800);

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (shot && shot.data) {
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'myro_24_admin_institutional_joining_codes.png'), Buffer.from(shot.data, 'base64'));
    console.log('Saved focused screenshot myro_24_admin_institutional_joining_codes.png');
  }

  ws.close();
  browserProc.kill();
  process.exit(0);
}

run().catch(console.error);

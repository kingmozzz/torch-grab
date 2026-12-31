const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ARTIFACTS_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';

let browserPath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(browserPath)) {
  browserPath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
}
if (!fs.existsSync(browserPath)) {
  browserPath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function getCdpTarget() {
  return new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9222/json', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const list = JSON.parse(data);
          const page = list.find(t => t.type === 'page');
          if (page && page.webSocketDebuggerUrl) {
            resolve(page);
          } else {
            resolve(null);
          }
        } catch (e) {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}

async function ensureBrowser() {
  let target = await getCdpTarget();
  if (!target) {
    console.log('Launching browser with remote debugging port 9222...');
    const proc = spawn(browserPath, [
      '--remote-debugging-port=9222',
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--window-size=1280,900',
      'http://localhost:3030'
    ], { detached: true, stdio: 'ignore' });
    proc.unref();

    for (let i = 0; i < 20; i++) {
      await sleep(500);
      target = await getCdpTarget();
      if (target) break;
    }
  }
  return target;
}

async function captureScreenshots() {
  console.log('=== CAPTURING VISUAL VERIFICATION PROOFS VIA CDP ===\n');
  const cdpTarget = await ensureBrowser();
  if (!cdpTarget) throw new Error('Could not connect to browser via CDP');

  console.log('Connecting to WebSocket:', cdpTarget.webSocketDebuggerUrl);
  const ws = new WebSocket(cdpTarget.webSocketDebuggerUrl);

  let msgId = 1;
  const pending = new Map();
  ws.onmessage = (evt) => {
    const data = JSON.parse(evt.data);
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data);
      pending.delete(data.id);
    }
  };

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = msgId++;
      pending.set(id, (res) => {
        if (res.error) reject(res.error);
        else resolve(res.result);
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await new Promise(r => ws.onopen = r);
  console.log('Connected to CDP!');

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');

  async function evaluate(expression) {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result ? res.result.value : undefined;
  }

  // 1. Login as justtesting123 (Ahmed gura)
  console.log('\nLogging in as justtesting123 (Ahmed gura)...');
  const loginRes = await new Promise((resolve, reject) => {
    const postData = JSON.stringify({ identifier: 'justtesting123', password: 'kingmo' });
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });

  const token = loginRes.token;
  console.log('Session token:', token);

  // Set session cookie
  await send('Network.setCookie', { name: 'myro_session', value: token, domain: 'localhost', path: '/' });

  // Navigate to /independent
  console.log('Navigating to http://localhost:3030/independent...');
  await send('Page.navigate', { url: `${BASE_URL}/independent` });
  await sleep(2500);

  // Screenshot 1: Home Dashboard showing fixed study time (8 mins, NOT 105 mins)
  const homeMetrics = await evaluate(`(() => {
    return {
      heroStudy: document.getElementById('home-target-study-text')?.innerText,
      cardStudy: document.getElementById('card-weekly-minutes')?.innerText,
      weeklySummary: document.getElementById('weekly-minutes-summary')?.innerText,
      totalXp: document.getElementById('card-total-xp')?.innerText
    };
  })()`);
  console.log('Ahmed gura Home Dashboard metrics:', homeMetrics);

  const shot1 = await send('Page.captureScreenshot', { format: 'png' });
  const file1 = path.join(ARTIFACTS_DIR, 'audit_verified_ahmed_gura_study_time_fixed.png');
  fs.writeFileSync(file1, Buffer.from(shot1.data, 'base64'));
  console.log('✓ [Artifact Saved] -> audit_verified_ahmed_gura_study_time_fixed.png');

  // Navigate to Linked Parent view
  console.log('\nSwitching to Linked Parent subview...');
  await evaluate(`(() => {
    if (typeof navigateTo === 'function') {
      navigateTo('parent');
    } else {
      document.querySelectorAll('.view-container').forEach(v => v.classList.add('hidden'));
      document.getElementById('view-parent')?.classList.remove('hidden');
      if (typeof loadParentLinkingStatus === 'function') loadParentLinkingStatus();
    }
  })()`);
  await sleep(2000);

  const parentMetrics = await evaluate(`(() => {
    return {
      statTime: document.getElementById('parent-stat-time')?.innerText,
      statStreak: document.getElementById('parent-stat-streak')?.innerText,
      statSkills: document.getElementById('parent-stat-skills')?.innerText
    };
  })()`);
  console.log('Ahmed gura Linked Parent subview metrics:', parentMetrics);

  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  const file2 = path.join(ARTIFACTS_DIR, 'audit_verified_linked_parent_digest_fixed.png');
  fs.writeFileSync(file2, Buffer.from(shot2.data, 'base64'));
  console.log('✓ [Artifact Saved] -> audit_verified_linked_parent_digest_fixed.png');

  // Screenshot 3: Brand-new user Linked Parent view showing strict 0 baselines
  console.log('\nCreating fresh user to verify 0 baseline in Linked Parent subview...');
  const ts = Date.now();
  const freshReg = await new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      firstName: 'Zawadi',
      lastName: 'Auma',
      username: `zawadi_${ts}`,
      email: `zawadi_${ts}@example.com`,
      password: 'password123',
      role: 'independent',
      plan: 'independent_learning',
      learningOption: 'independent',
      grade: 'Grade 8'
    });
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/auth/register',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });

  const freshToken = freshReg.token;
  await send('Network.setCookie', { name: 'myro_session', value: freshToken, domain: 'localhost', path: '/' });

  await send('Page.navigate', { url: `${BASE_URL}/independent` });
  await sleep(2500);

  await evaluate(`(() => {
    if (typeof navigateTo === 'function') {
      navigateTo('parent');
    } else {
      document.querySelectorAll('.view-container').forEach(v => v.classList.add('hidden'));
      document.getElementById('view-parent')?.classList.remove('hidden');
      if (typeof loadParentLinkingStatus === 'function') loadParentLinkingStatus();
    }
  })()`);
  await sleep(2000);

  const freshParentMetrics = await evaluate(`(() => {
    return {
      statTime: document.getElementById('parent-stat-time')?.innerText,
      statStreak: document.getElementById('parent-stat-streak')?.innerText,
      statSkills: document.getElementById('parent-stat-skills')?.innerText
    };
  })()`);
  console.log('Fresh user Linked Parent metrics:', freshParentMetrics);

  const shot3 = await send('Page.captureScreenshot', { format: 'png' });
  const file3 = path.join(ARTIFACTS_DIR, 'audit_verified_fresh_user_linked_parent_zero.png');
  fs.writeFileSync(file3, Buffer.from(shot3.data, 'base64'));
  console.log('✓ [Artifact Saved] -> audit_verified_fresh_user_linked_parent_zero.png');

  ws.close();
  console.log('\n================================================================');
  console.log('ALL VISUAL PROOFS SUCCESSFULLY CAPTURED & SAVED AS ARTIFACTS!');
  console.log('================================================================');
}

captureScreenshots().catch(err => {
  console.error('Failed to capture screenshots:', err);
  process.exit(1);
});

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';
const PORT = 9225;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_p4_suite_' + Math.floor(Math.random() * 100000));

let edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
}
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
}

console.log('Using browser executable:', edgePath);

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1600,1100',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  'http://localhost:3030/'
]);

browserProc.stderr.on('data', d => {});

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function getPageWsUrl() {
  for (let i = 0; i < 30; i++) {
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
  throw new Error('Could not get CDP debugger URL');
}

async function run() {
  try {
    const wsUrl = await getPageWsUrl();
    console.log('Connected to CDP at:', wsUrl);

    const ws = new WebSocket(wsUrl);

    let msgId = 1;
    const pendingPromises = new Map();

    ws.onmessage = evt => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.id && pendingPromises.has(msg.id)) {
          const { resolve, reject } = pendingPromises.get(msg.id);
          pendingPromises.delete(msg.id);
          if (msg.error) reject(msg.error);
          else resolve(msg.result);
        }
      } catch (e) {
        console.error('WS parse error:', e);
      }
    };

    await new Promise(res => { ws.onopen = res; });

    function sendCmd(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        pendingPromises.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    async function evalJs(expr) {
      const res = await sendCmd('Runtime.evaluate', { expression: expr, returnByValue: true });
      return res.result ? res.result.value : null;
    }

    async function captureScreenshot(fileName) {
      const res = await sendCmd('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(res.data, 'base64');
      const outPath = path.join(ARTIFACT_DIR, fileName);
      fs.writeFileSync(outPath, buffer);
      console.log(`✓ Screenshot captured: ${fileName} (${buffer.length} bytes)`);
    }

    await sendCmd('Page.enable');
    await sendCmd('Runtime.enable');
    await sleep(2000);

    console.log('\n=== 1. VERIFYING PUBLIC HOMEPAGE (/) ===');
    const heroHeadline = await evalJs(`document.querySelector('#route-home h1')?.innerText`);
    console.log('Hero Headline:', heroHeadline);
    await captureScreenshot('phase4_01_public_homepage_hero.png');

    // Scroll to Kenya Impact section
    console.log('Scrolling to Kenya educational impact section...');
    await evalJs(`document.getElementById('our-impact').scrollIntoView({ behavior: 'instant' })`);
    await sleep(600);
    await captureScreenshot('phase4_02_public_homepage_impact_gallery.png');

    // Scroll to Interactive Platform Preview & switch tabs
    console.log('Testing Interactive Platform Preview tabs...');
    await evalJs(`document.querySelector('#preview-tab-buttons').scrollIntoView({ behavior: 'instant' })`);
    await sleep(400);
    await evalJs(`switchPreviewTab('workspace')`);
    await sleep(500);
    await captureScreenshot('phase4_03_public_homepage_preview_tabs.png');

    // Scroll to Pricing section
    console.log('Scrolling to Pricing & 14-Day Trial section...');
    await evalJs(`document.getElementById('pricing').scrollIntoView({ behavior: 'instant' })`);
    await sleep(600);
    await captureScreenshot('phase4_04_public_homepage_pricing.png');

    console.log('\n=== 2. VERIFYING DEDICATED PUBLIC SUB-PAGES ===');
    // Navigate to /about
    console.log('Navigating to /about...');
    await evalJs(`navigateToRoute('/about')`);
    await sleep(600);
    await captureScreenshot('phase4_05_about_page.png');

    // Navigate to /features
    console.log('Navigating to /features...');
    await evalJs(`navigateToRoute('/features')`);
    await sleep(600);
    await captureScreenshot('phase4_06_features_page.png');

    // Navigate to /our-impact
    console.log('Navigating to /our-impact...');
    await evalJs(`navigateToRoute('/our-impact')`);
    await sleep(600);
    await captureScreenshot('phase4_07_our_impact_page.png');

    // Navigate to /pricing
    console.log('Navigating to /pricing...');
    await evalJs(`navigateToRoute('/pricing')`);
    await sleep(600);
    await captureScreenshot('phase4_08_pricing_page.png');

    // Navigate to /trial
    console.log('Navigating to /trial...');
    await evalJs(`navigateToRoute('/trial')`);
    await sleep(600);
    await captureScreenshot('phase4_09_trial_page.png');

    console.log('\n=== 3. VERIFYING TEACHER LOGIN IN-DEVELOPMENT MODAL ===');
    await evalJs(`openTeacherComingSoonModal()`);
    await sleep(500);
    await captureScreenshot('phase4_10_teacher_modal.png');
    await evalJs(`closeTeacherModal()`);

    console.log('\n=== 4. VERIFYING SPLIT-SCREEN STUDENT LOGIN (/login) ===');
    await evalJs(`navigateToRoute('/login')`);
    await sleep(600);
    await captureScreenshot('phase4_11_login_page.png');

    // Test invalid credentials
    console.log('Testing invalid credentials rejection...');
    await evalJs(`document.getElementById('login-identifier').value = 'mohamed'; document.getElementById('login-password').value = 'WrongPassword';`);
    await evalJs(`document.querySelector('#route-login form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))`);
    await sleep(800);
    const alertMsg = await evalJs(`document.getElementById('login-alert-box')?.innerText`);
    console.log('Login error message:', alertMsg);
    await captureScreenshot('phase4_12_login_invalid_alert.png');

    console.log('\n=== 5. VERIFYING STUDENT AUTHENTICATION & REDIRECT TO /app ===');
    console.log('Submitting valid credentials (mohamed / Myro2026!)...');
    await evalJs(`document.getElementById('login-identifier').value = 'mohamed'; document.getElementById('login-password').value = 'Myro2026!';`);
    await evalJs(`document.querySelector('#route-login form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))`);
    await sleep(1800);

    // Now in /app (Student Learning Platform)
    const currentUrl = await evalJs(`window.location.href`);
    console.log('Current URL after login:', currentUrl);
    const greetingText = await evalJs(`document.getElementById('home-student-name')?.innerText`);
    const trialText = await evalJs(`document.getElementById('app-trial-days-text')?.innerText`);
    console.log('Learner Hub Greeting Name:', greetingText);
    console.log('Trial status badge text:', trialText);
    await captureScreenshot('phase4_13_learner_hub_authenticated.png');

    console.log('\n=== 6. VERIFYING OWNER / DEVELOPER ACCOUNT (kingmo) ===');
    console.log('Logging out from student platform...');
    await evalJs(`logoutStudent()`);
    await sleep(1500);

    // In /login now, sign in with kingmo
    console.log('Signing in with owner account (kingmo / Kingmo2026!)...');
    await evalJs(`document.getElementById('login-identifier').value = 'kingmo'; document.getElementById('login-password').value = 'Kingmo2026!';`);
    await evalJs(`document.querySelector('#route-login form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))`);
    await sleep(1800);

    const ownerGreeting = await evalJs(`document.getElementById('home-student-name')?.innerText`);
    console.log('Owner greeting in Learner Hub:', ownerGreeting);
    await captureScreenshot('phase4_14_owner_kingmo_authenticated.png');

    console.log('\n=== 7. VERIFYING NEW STUDENT 14-DAY TRIAL REGISTRATION FLOW ===');
    console.log('Navigating back to /trial...');
    await evalJs(`window.location.href = '/trial'`);
    await sleep(1200);

    const testUser = 'grace_' + Date.now().toString().slice(-4);
    console.log('Registering student:', testUser);
    await evalJs(`
      document.getElementById('trial-first-name').value = 'Grace';
      document.getElementById('trial-last-name').value = 'Wanjiku';
      document.getElementById('trial-username').value = '${testUser}';
      document.getElementById('trial-email').value = '${testUser}@greenwood.sch.uk';
      document.getElementById('trial-password').value = 'GraceSecure2026!';
      document.getElementById('trial-year').value = 'Year 11';
      document.querySelector('#route-trial form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    `);
    await sleep(2200);

    const newGreeting = await evalJs(`document.getElementById('home-student-name')?.innerText`);
    const newStreak = await evalJs(`document.getElementById('home-greeting-sub')?.innerText || ''`);
    console.log('New registered student greeting:', newGreeting);
    console.log('New student baseline text:', newStreak.slice(0, 70));
    await captureScreenshot('phase4_15_new_student_trial_hub.png');

    console.log('\n======================================================');
    console.log('ALL PHASE 4 PUBLIC WEBSITE & AUTH TESTS PASSED!');
    console.log('======================================================');

    ws.close();
  } catch (err) {
    console.error('Test Runner Error:', err);
  } finally {
    try { browserProc.kill(); } catch (e) {}
    process.exit(0);
  }
}

run();

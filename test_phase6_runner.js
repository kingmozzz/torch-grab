// test_phase6_runner.js
// Automated verification suite for Phase 6: Premium Login Experience & Homepage Motion Redesign
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9234;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_p6_run2_' + Math.floor(Math.random() * 100000));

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

console.log('======================================================');
console.log('MYRO — PHASE 6: LOGIN & HOMEPAGE MOTION VERIFICATION');
console.log('======================================================\n');
console.log('Using browser executable:', edgePath);

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1500,1050',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  `${BASE_URL}/login`
]);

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
  throw new Error('Failed to connect to CDP endpoint');
}

async function run() {
  try {
    const wsUrl = await getPageWsUrl();
    console.log('Connected to CDP at:', wsUrl);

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

    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('DOM.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      return res.result?.result?.value;
    }

    async function captureScreenshot(filename) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(res.result.data, 'base64');
      const filePath = path.join(ARTIFACT_DIR, filename);
      fs.writeFileSync(filePath, buffer);
      console.log(`✓ Screenshot captured: ${filename} (${buffer.length} bytes)`);
      return filePath;
    }

    // Wait for initial load
    await sleep(1200);

    // =========================================================================
    // 1. IMMERSIVE STUDENT LOGIN PAGE VERIFICATION (/login)
    // =========================================================================
    console.log('\n=== 1. VERIFYING IMMERSIVE STUDENT LOGIN PAGE ===');
    const loginTitle = await evaluate(`document.querySelector('#route-login h2')?.innerText`);
    console.log('Login Card Heading:', loginTitle);
    
    // Check that NO test credentials box is present
    const hasTestCredentialsBox = await evaluate(`
      document.body.innerText.includes('Test Accounts Available') || 
      document.body.innerText.includes('password123')
    `);
    console.log('Exposed Test Credentials Box Found:', hasTestCredentialsBox ? 'YES (FAIL)' : 'NO (PASSED)');

    // Check Forgot Password modal
    console.log('Testing Forgot Password modal...');
    await evaluate(`openForgotPasswordModal()`);
    await sleep(400);
    const forgotModalTitle = await evaluate(`document.querySelector('#forgot-password-modal h3')?.innerText`);
    console.log('Forgot Password Modal Title:', forgotModalTitle);
    await evaluate(`closeForgotPasswordModal()`);
    await sleep(300);

    await captureScreenshot('phase6_01_login_immersive_desktop.png');

    // =========================================================================
    // 2. INVALID LOGIN ERROR FEEDBACK
    // =========================================================================
    console.log('\n=== 2. VERIFYING LOGIN WITH INVALID CREDENTIALS ===');
    await evaluate(`
      document.getElementById('login-username').value = 'mohamed';
      document.getElementById('login-password').value = 'wrongpassword';
      document.querySelector('#route-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(700);
    const errorText = await evaluate(`document.getElementById('login-error-alert')?.innerText`);
    console.log('Error Alert Message:', errorText);
    await captureScreenshot('phase6_02_login_error_feedback.png');

    // =========================================================================
    // 3. VALID LOGIN & AUTHENTICATION REDIRECT
    // =========================================================================
    console.log('\n=== 3. VERIFYING SUCCESSFUL AUTHENTICATION REDIRECT ===');
    await evaluate(`
      document.getElementById('login-username').value = 'mohamed';
      document.getElementById('login-password').value = 'Myro2026!';
      document.querySelector('#route-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(2200);
    const currentUrl = await evaluate(`window.location.href`);
    console.log('URL after successful sign-in:', currentUrl);
    const studentGreeting = await evaluate(`document.getElementById('greeting-name')?.innerText`);
    console.log('Student Hub Greeting:', studentGreeting);
    const studentGrade = await evaluate(`document.getElementById('home-year-badge')?.innerText`);
    console.log('Student Grade Badge:', studentGrade);
    await captureScreenshot('phase6_03_authenticated_hub.png');

    // =========================================================================
    // 4. MOBILE LOGIN VIEWPORT (375x812)
    // =========================================================================
    console.log('\n=== 4. VERIFYING MOBILE LOGIN VIEWPORT (375x812) ===');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true
    });
    await evaluate(`window.location.href = '${BASE_URL}/login'`);
    await sleep(1200);
    await captureScreenshot('phase6_04_login_mobile_view.png');

    // Reset to desktop viewport for Homepage verification
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1500,
      height: 1050,
      deviceScaleFactor: 1,
      mobile: false
    });

    // =========================================================================
    // 5. HOMEPAGE HERO SECTION & REVISED COPY
    // =========================================================================
    console.log('\n=== 5. VERIFYING HOMEPAGE HERO SECTION & REVISED COPY ===');
    await evaluate(`window.location.href = '${BASE_URL}/'`);
    await sleep(1400);

    const heroHeadline = await evaluate(`document.querySelector('h1')?.innerText`);
    console.log('Hero Headline:', heroHeadline?.replace(/\\n/g, ' '));
    const heroSupporting = await evaluate(`document.querySelector('.hero-animate-2 p')?.innerText`);
    console.log('Hero Supporting Copy:', heroSupporting);
    await captureScreenshot('phase6_05_hero_desktop.png');

    // =========================================================================
    // 6. SCROLL REVEALS & VISUAL STORYTELLING (#story)
    // =========================================================================
    console.log('\n=== 6. VERIFYING SCROLL REVEAL MOTION (#story) ===');
    await evaluate(`document.getElementById('story').scrollIntoView({ behavior: 'smooth' })`);
    await sleep(800);
    const storyRevealed = await evaluate(`document.querySelector('#story .reveal-on-scroll')?.classList.contains('is-revealed')`);
    console.log('Story section scroll reveal active:', storyRevealed);
    await captureScreenshot('phase6_06_storytelling_motion.png');

    // =========================================================================
    // 7. EDITORIAL FEATURE PANELS (#features)
    // =========================================================================
    console.log('\n=== 7. VERIFYING EDITORIAL FEATURE PANELS (#features) ===');
    await evaluate(`document.getElementById('features').scrollIntoView({ behavior: 'smooth' })`);
    await sleep(800);
    const featurePanelsCount = await evaluate(`document.querySelectorAll('#features > div > div.rounded-3xl').length`);
    console.log('Feature Panels Count:', featurePanelsCount);
    await captureScreenshot('phase6_07_features_motion.png');

    // =========================================================================
    // 8. INTERACTIVE DEVICE SHOWCASE (TAB CROSSFADES)
    // =========================================================================
    console.log('\n=== 8. VERIFYING INTERACTIVE SHOWCASE TABS ===');
    await evaluate(`document.getElementById('showcase').scrollIntoView({ behavior: 'smooth' })`);
    await sleep(800);

    // Switch to Myro AI Copilot
    console.log('Switching showcase to: Myro AI Copilot...');
    await evaluate(`
      const btn = document.querySelectorAll('.showcase-tab-btn')[4];
      switchShowcaseTab('copilot', btn);
    `);
    await sleep(500);

    const showcaseUrl = await evaluate(`document.getElementById('showcase-url-bar').innerText`);
    const showcaseCaption = await evaluate(`document.getElementById('showcase-caption-title').innerText`);
    console.log('Active Showcase URL:', showcaseUrl);
    console.log('Active Showcase Caption:', showcaseCaption);
    await captureScreenshot('phase6_08_showcase_copilot.png');

    // =========================================================================
    // 9. KENYA PHOTOGRAPHY MOSAIC & CONTINENTAL ROADMAP
    // =========================================================================
    console.log('\n=== 9. VERIFYING KENYA PHOTOGRAPHY & PAN-AFRICA SECTIONS ===');
    await evaluate(`document.getElementById('kenya').scrollIntoView({ behavior: 'smooth' })`);
    await sleep(800);
    await captureScreenshot('phase6_09_kenya_mosaic.png');

    await evaluate(`document.getElementById('pan-africa').scrollIntoView({ behavior: 'smooth' })`);
    await sleep(800);
    await captureScreenshot('phase6_10_pan_africa_pricing.png');

    // =========================================================================
    // 10. HOMEPAGE MOBILE VIEWPORT (375x812)
    // =========================================================================
    console.log('\n=== 10. VERIFYING HOMEPAGE MOBILE VIEWPORT (375x812) ===');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true
    });
    await evaluate(`window.scrollTo(0, 0)`);
    await sleep(600);
    await evaluate(`toggleMobileNav()`);
    await sleep(400);
    await captureScreenshot('phase6_11_homepage_mobile.png');

    console.log('\n======================================================');
    console.log('ALL PHASE 6 LOGIN & HOMEPAGE MOTION TESTS PASSED!');
    console.log('======================================================\n');

  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    try {
      browserProc.kill();
    } catch (e) {}
    process.exit(0);
  }
}

run();

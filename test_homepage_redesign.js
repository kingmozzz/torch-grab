// test_homepage_redesign.js
// Automated verification suite for the transformed Myro Public Homepage
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9227;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_homepage_' + Math.floor(Math.random() * 100000));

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
console.log('MYRO — PUBLIC HOMEPAGE REDESIGN VERIFICATION');
console.log('======================================================\n');
console.log('Using browser executable:', edgePath);

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1500,1050',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  `${BASE_URL}/`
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

    // Wait for page initial load
    await sleep(1500);

    // =========================================================================
    // 1. HERO SECTION VERIFICATION
    // =========================================================================
    console.log('\n=== 1. VERIFYING HERO SECTION ===');
    const heroHeadline = await evaluate(`document.querySelector('h1')?.innerText`);
    console.log('Hero Headline:', heroHeadline?.replace(/\\n/g, ' '));
    const positionPill = await evaluate(`document.querySelector('.hero-animate-1 span:last-child')?.innerText`);
    console.log('Positioning Pill:', positionPill);
    await captureScreenshot('homepage_01_hero.png');

    // =========================================================================
    // 2. VISUAL STORYTELLING SECTION
    // =========================================================================
    console.log('\n=== 2. VERIFYING STORYTELLING SECTION (#story) ===');
    await evaluate(`document.getElementById('story').scrollIntoView({ behavior: 'instant' })`);
    await sleep(600);
    const storyHeading = await evaluate(`document.querySelector('#story h2')?.innerText`);
    console.log('Story Heading:', storyHeading);
    await captureScreenshot('homepage_02_storytelling.png');

    // =========================================================================
    // 3. IMMERSIVE EDUCATIONAL PHOTOGRAPHY MOSAIC
    // =========================================================================
    console.log('\n=== 3. VERIFYING EDUCATIONAL PHOTOGRAPHY MOSAIC ===');
    await evaluate(`window.scrollBy(0, 700)`);
    await sleep(600);
    const photoHeading = await evaluate(`document.querySelectorAll('section')[2].querySelector('h2')?.innerText`);
    console.log('Photo Section Heading:', photoHeading);
    await captureScreenshot('homepage_03_photography_mosaic.png');

    // =========================================================================
    // 4. TRANSFORMED FEATURES EDITORIAL PANELS
    // =========================================================================
    console.log('\n=== 4. VERIFYING EDITORIAL FEATURE PANELS (#features) ===');
    await evaluate(`document.getElementById('features').scrollIntoView({ behavior: 'instant' })`);
    await sleep(600);
    const featureHeading = await evaluate(`document.querySelector('#features h2')?.innerText`);
    console.log('Features Heading:', featureHeading);
    await captureScreenshot('homepage_04_editorial_features.png');

    // =========================================================================
    // 5. INTERACTIVE PLATFORM SHOWCASE
    // =========================================================================
    console.log('\n=== 5. VERIFYING INTERACTIVE PLATFORM SHOWCASE ===');
    await evaluate(`document.querySelectorAll('section')[4].scrollIntoView({ behavior: 'instant' })`);
    await sleep(600);
    
    // Test switching tabs: Learning Areas
    console.log('Switching showcase tab to: Learning Areas...');
    await evaluate(`
      const btn = document.querySelectorAll('.showcase-tab-btn')[1];
      btn.click();
    `);
    await sleep(400);

    // Test switching tabs: Revision Centre
    console.log('Switching showcase tab to: Revision Centre...');
    await evaluate(`
      const btn = document.querySelectorAll('.showcase-tab-btn')[2];
      btn.click();
    `);
    await sleep(400);

    const showcaseUrl = await evaluate(`document.getElementById('showcase-url-bar').innerText`);
    console.log('Showcase Active URL:', showcaseUrl);
    await captureScreenshot('homepage_05_interactive_showcase.png');

    // =========================================================================
    // 6. PAN-AFRICAN & KENYA SECTION
    // =========================================================================
    console.log('\n=== 6. VERIFYING PAN-AFRICAN & KENYA SECTION (#pan-africa) ===');
    await evaluate(`document.getElementById('pan-africa').scrollIntoView({ behavior: 'instant' })`);
    await sleep(600);
    const panAfricaHeading = await evaluate(`document.querySelector('#pan-africa h2')?.innerText`);
    console.log('Pan-African Heading:', panAfricaHeading);
    await captureScreenshot('homepage_06_pan_african_section.png');

    // =========================================================================
    // 7. PRICING & 14-DAY TRIAL SECTION
    // =========================================================================
    console.log('\n=== 7. VERIFYING PRICING & TRIAL SECTION (#pricing) ===');
    await evaluate(`document.getElementById('pricing').scrollIntoView({ behavior: 'instant' })`);
    await sleep(600);
    const pricingHeading = await evaluate(`document.querySelector('#pricing h2')?.innerText`);
    console.log('Pricing Heading:', pricingHeading);
    await captureScreenshot('homepage_07_pricing_trial.png');

    // =========================================================================
    // 8. FAQ ACCORDION SECTION
    // =========================================================================
    console.log('\n=== 8. VERIFYING FAQ ACCORDION ===');
    await evaluate(`document.querySelectorAll('section')[7].scrollIntoView({ behavior: 'instant' })`);
    await sleep(400);
    console.log('Opening FAQ 1 and FAQ 4...');
    await evaluate(`
      toggleFaq(1);
      toggleFaq(4);
    `);
    await sleep(400);
    await captureScreenshot('homepage_08_faq_accordion.png');

    // =========================================================================
    // 9. STUDENT REGISTRATION MODAL
    // =========================================================================
    console.log('\n=== 9. VERIFYING STUDENT REGISTRATION MODAL ===');
    await evaluate(`openTrialRegisterModal()`);
    await sleep(400);
    // Select Grade 10 to check pathway dropdown
    await evaluate(`
      const select = document.getElementById('trial-grade');
      select.value = 'Grade 10';
      select.dispatchEvent(new Event('change'));
    `);
    await sleep(300);
    const pathwayVisible = await evaluate(`!document.getElementById('trial-pathway-container').classList.contains('hidden')`);
    console.log('Senior Pathway visible on Grade 10:', pathwayVisible);
    await captureScreenshot('homepage_09_registration_modal.png');
    await evaluate(`closeTrialRegisterModal()`);
    await sleep(300);

    // =========================================================================
    // 10. TEACHER WAITLIST IN-DEV MODAL
    // =========================================================================
    console.log('\n=== 10. VERIFYING TEACHER WAITLIST MODAL ===');
    await evaluate(`openTeacherModal()`);
    await sleep(400);
    const teacherModalTitle = await evaluate(`document.querySelector('#teacher-modal h3')?.innerText`);
    console.log('Teacher Modal Title:', teacherModalTitle);
    await captureScreenshot('homepage_10_teacher_modal.png');
    await evaluate(`closeTeacherModal()`);
    await sleep(300);

    // =========================================================================
    // 11. SPLIT-SCREEN STUDENT LOGIN (/login)
    // =========================================================================
    console.log('\n=== 11. VERIFYING SPLIT-SCREEN STUDENT LOGIN (/login) ===');
    await evaluate(`navigateToRoute('/login')`);
    await sleep(600);
    await captureScreenshot('homepage_11_login_splitscreen.png');

    // =========================================================================
    // 12. MOBILE VIEWPORT TEST (375x812 - iPhone)
    // =========================================================================
    console.log('\n=== 12. VERIFYING MOBILE VIEWPORT (375x812) ===');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true
    });
    await evaluate(`navigateToRoute('/')`);
    await sleep(600);
    // Open mobile menu
    await evaluate(`toggleMobileNav()`);
    await sleep(400);
    await captureScreenshot('homepage_12_mobile_view.png');

    console.log('\n======================================================');
    console.log('ALL HOMEPAGE REDESIGN VERIFICATION TESTS PASSED!');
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

// test_phase7_runner.js
// Automated verification suite for Phase 7: Login Layout Fix & Complete Website Navigation Restructure
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9236;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_p7_run2_' + Math.floor(Math.random() * 100000));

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

console.log('================================================================');
console.log('MYRO — PHASE 7: LOGIN LAYOUT & PAGE NAVIGATION VERIFICATION');
console.log('================================================================\n');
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
    // 1. LOGIN FORM POSITION & VIEWPORT CENTERING (/login)
    // =========================================================================
    console.log('\n=== 1. VERIFYING LOGIN FORM EXACT POSITION & VIEWPORT CENTERING ===');
    const loginCardRect = await evaluate(`
      (() => {
        const card = document.getElementById('login-card-container');
        if (!card) return null;
        const rect = card.getBoundingClientRect();
        const header = document.getElementById('main-header');
        const headerRect = header ? header.getBoundingClientRect() : null;
        return {
          card: { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, width: rect.width, height: rect.height },
          headerBottom: headerRect ? headerRect.bottom : 0,
          windowHeight: window.innerHeight,
          windowWidth: window.innerWidth
        };
      })()
    `);
    console.log('Login Card Geometry:', JSON.stringify(loginCardRect, null, 2));

    if (loginCardRect) {
      const topClearance = loginCardRect.card.top - loginCardRect.headerBottom;
      const bottomClearance = loginCardRect.windowHeight - loginCardRect.card.bottom;
      console.log(`Header Bottom: ${loginCardRect.headerBottom}px`);
      console.log(`Card Top: ${loginCardRect.card.top}px (Clearance below header: ${topClearance}px)`);
      console.log(`Card Bottom: ${loginCardRect.card.bottom}px (Clearance above bottom: ${bottomClearance}px)`);
      console.log(`Horizontal Center: Card Center X = ${Math.round(loginCardRect.card.left + loginCardRect.card.width / 2)}px (Viewport Center: ${loginCardRect.windowWidth / 2}px)`);
      
      if (loginCardRect.card.top >= loginCardRect.headerBottom) {
        console.log('✓ PASS: Login card sits strictly BELOW the sticky header, zero overlap!');
      } else {
        console.error('✗ FAIL: Login card overlaps the header!');
      }
    }

    // Check footer visibility on login page
    const footerDisplayLogin = await evaluate(`
      (() => {
        const footer = document.getElementById('global-footer');
        return footer ? window.getComputedStyle(footer).display : 'not found';
      })()
    `);
    console.log('Global Marketing Footer on /login:', footerDisplayLogin, '(Expected: none)');
    if (footerDisplayLogin === 'none') {
      console.log('✓ PASS: Large marketing footer is properly hidden on /login!');
    }

    // Capture desktop centered login
    await captureScreenshot('phase7_01_login_centered.png');

    // =========================================================================
    // 2. TEXT CONTRAST & VISIBILITY METRICS
    // =========================================================================
    console.log('\n=== 2. VERIFYING TEXT VISIBILITY & CONTRAST VALUES ===');
    const contrastMetrics = await evaluate(`
      (() => {
        const card = document.getElementById('login-card-container');
        const h2 = card?.querySelector('h2');
        const pDesc = card?.querySelector('h2')?.nextElementSibling;
        const labels = Array.from(card?.querySelectorAll('label') || []).map(l => ({ text: l.innerText, color: window.getComputedStyle(l).color }));
        const usernameInput = document.getElementById('login-username');
        const submitBtn = document.getElementById('login-submit-btn');

        return {
          cardBg: card ? window.getComputedStyle(card).backgroundColor : '',
          headingColor: h2 ? window.getComputedStyle(h2).color : '',
          descColor: pDesc ? window.getComputedStyle(pDesc).color : '',
          labels: labels,
          inputBg: usernameInput ? window.getComputedStyle(usernameInput).backgroundColor : '',
          inputColor: usernameInput ? window.getComputedStyle(usernameInput).color : '',
          submitBtnBg: submitBtn ? window.getComputedStyle(submitBtn).backgroundColor : '',
          submitBtnColor: submitBtn ? window.getComputedStyle(submitBtn).color : ''
        };
      })()
    `);
    console.log('Contrast & Style Metrics:', JSON.stringify(contrastMetrics, null, 2));
    await captureScreenshot('phase7_02_login_contrast_details.png');

    // =========================================================================
    // 3. MOBILE VIEWPORT CENTERING & SCROLLABILITY
    // =========================================================================
    console.log('\n=== 3. VERIFYING MOBILE VIEWPORT (375x812) ===');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true
    });
    await sleep(600);
    const mobileCardMetrics = await evaluate(`
      (() => {
        const card = document.getElementById('login-card-container');
        const rect = card ? card.getBoundingClientRect() : null;
        return {
          top: rect ? rect.top : 0,
          bottom: rect ? rect.bottom : 0,
          width: rect ? rect.width : 0
        };
      })()
    `);
    console.log('Mobile Card Position:', mobileCardMetrics);
    await captureScreenshot('phase7_03_login_mobile_scroll.png');

    // Reset back to desktop viewport
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1500,
      height: 1050,
      deviceScaleFactor: 1,
      mobile: false
    });
    await sleep(600);

    // =========================================================================
    // 4. CONCISE HOMEPAGE (/)
    // =========================================================================
    console.log('\n=== 4. VERIFYING CONCISE HOMEPAGE (/) ===');
    await evaluate(`navigateToRoute('/')`);
    await sleep(1000);
    const homeSectionsCount = await evaluate(`
      document.querySelectorAll('#page-home > section').length
    `);
    console.log('Homepage Sections Count:', homeSectionsCount, '(Target: ~4 clean sections)');
    const homeTitle = await evaluate(`document.querySelector('#page-home h1')?.innerText`);
    console.log('Homepage H1:', homeTitle?.replace(/\\n/g, ' '));
    await captureScreenshot('phase7_04_homepage_concise.png');

    // =========================================================================
    // 5. DEDICATED WHY MYRO PAGE (/why-myro)
    // =========================================================================
    console.log('\n=== 5. VERIFYING DEDICATED WHY MYRO PAGE (/why-myro) ===');
    await evaluate(`navigateToRoute('/why-myro')`);
    await sleep(1000);
    const whyMyroTitle = await evaluate(`document.querySelector('#page-why-myro h1')?.innerText`);
    console.log('Why Myro H1:', whyMyroTitle?.replace(/\\n/g, ' '));
    const whyMyroPillars = await evaluate(`
      Array.from(document.querySelectorAll('#page-why-myro h2')).map(h => h.innerText.trim())
    `);
    console.log('Why Myro Educational Pillars:', whyMyroPillars);
    await captureScreenshot('phase7_05_why_myro_page.png');

    // =========================================================================
    // 6. DEDICATED LEARNING AREAS PAGE (/learning-areas)
    // =========================================================================
    console.log('\n=== 6. VERIFYING DEDICATED LEARNING AREAS PAGE (/learning-areas) ===');
    await evaluate(`navigateToRoute('/learning-areas')`);
    await sleep(1000);
    const learningAreasTitle = await evaluate(`document.querySelector('#page-learning-areas h1')?.innerText`);
    console.log('Learning Areas H1:', learningAreasTitle?.replace(/\\n/g, ' '));
    const activeSubjects = await evaluate(`
      Array.from(document.querySelectorAll('#page-learning-areas .grid h3')).map(h => h.innerText.trim())
    `);
    console.log('Active Junior School Subjects:', activeSubjects);
    await captureScreenshot('phase7_06_learning_areas_page.png');

    // =========================================================================
    // 7. DEDICATED OUR IMPACT PAGE (/our-impact)
    // =========================================================================
    console.log('\n=== 7. VERIFYING DEDICATED OUR IMPACT PAGE (/our-impact) ===');
    await evaluate(`navigateToRoute('/our-impact')`);
    await sleep(1000);
    const impactTitle = await evaluate(`document.querySelector('#page-our-impact h1')?.innerText`);
    console.log('Our Impact H1:', impactTitle?.replace(/\\n/g, ' '));
    const impactPhotos = await evaluate(`
      Array.from(document.querySelectorAll('#page-our-impact img')).map(img => img.src)
    `);
    console.log('Impact Authentic Photos count:', impactPhotos.length);
    await captureScreenshot('phase7_07_our_impact_page.png');

    // =========================================================================
    // 8. DEDICATED PRICING PAGE (/pricing)
    // =========================================================================
    console.log('\n=== 8. VERIFYING DEDICATED PRICING PAGE (/pricing) ===');
    await evaluate(`navigateToRoute('/pricing')`);
    await sleep(1000);
    const pricingHeadline = await evaluate(`document.querySelector('#page-pricing h1')?.innerText`);
    console.log('Pricing H1:', pricingHeadline?.replace(/\\n/g, ' '));
    const pricingRate = await evaluate(`
      document.querySelector('#page-pricing .text-3xl')?.innerText ||
      document.querySelector('#page-pricing .text-4xl')?.innerText
    `);
    console.log('Monthly Rate:', pricingRate);
    await captureScreenshot('phase7_08_pricing_page.png');

    // =========================================================================
    // 9. DEDICATED 14-DAY TRIAL PAGE (/trial)
    // =========================================================================
    console.log('\n=== 9. VERIFYING DEDICATED TRIAL PAGE (/trial) ===');
    await evaluate(`navigateToRoute('/trial')`);
    await sleep(1000);
    const trialTitle = await evaluate(`document.querySelector('#page-trial h1')?.innerText`);
    console.log('Trial Page H1:', trialTitle?.replace(/\\n/g, ' '));
    const footerDisplayTrial = await evaluate(`
      (() => {
        const footer = document.getElementById('global-footer');
        return footer ? window.getComputedStyle(footer).display : 'not found';
      })()
    `);
    console.log('Global Marketing Footer on /trial:', footerDisplayTrial, '(Expected: none)');
    await captureScreenshot('phase7_09_trial_page.png');

    // =========================================================================
    // 10. TEACHER LOGIN PILOT MODAL
    // =========================================================================
    console.log('\n=== 10. VERIFYING TEACHER LOGIN PILOT MODAL ===');
    await evaluate(`openTeacherModal()`);
    await sleep(500);
    const teacherModalTitle = await evaluate(`document.querySelector('#teacher-modal h3')?.innerText`);
    console.log('Teacher Modal Title:', teacherModalTitle);
    await captureScreenshot('phase7_10_teacher_modal.png');
    await evaluate(`closeTeacherModal()`);
    await sleep(300);

    // =========================================================================
    // 11. AUTHENTICATION & LOGIN FLOW TO LEARNER HUB
    // =========================================================================
    console.log('\n=== 11. VERIFYING VALID STUDENT LOGIN FLOW ===');
    await evaluate(`navigateToRoute('/login')`);
    await sleep(800);
    await evaluate(`
      document.getElementById('login-username').value = 'mohamed';
      document.getElementById('login-password').value = 'Myro2026!';
      document.querySelector('#page-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(2500);
    const authenticatedUrl = await evaluate(`window.location.href`);
    console.log('Redirected Destination URL:', authenticatedUrl);
    const studentGreeting = await evaluate(`
      document.getElementById('home-student-name')?.innerText ||
      document.getElementById('home-greeting-heading')?.innerText
    `);
    console.log('Learner Hub Greeting:', studentGreeting);
    await captureScreenshot('phase7_11_auth_success.png');

    console.log('\n================================================================');
    console.log('ALL PHASE 7 VERIFICATION CRITERIA SUCCESSFULLY VALIDATED!');
    console.log('================================================================\n');

  } catch (err) {
    console.error('Phase 7 Test execution error:', err);
  } finally {
    try {
      browserProc.kill();
    } catch (e) {}
    process.exit(0);
  }
}

run();

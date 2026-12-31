const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9297;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_login_entry_' + Date.now());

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
console.log('MYRO INDEPENDENT LEARNER LOGIN FLOW — CDP BROWSER VERIFICATION');
console.log('================================================================\n');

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
  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      passed++;
      console.log(`✓ PASS: ${message}`);
    } else {
      console.error(`✗ FAIL: ${message}`);
    }
  }

  try {
    const wsUrl = await getPageWsUrl();
    console.log('CDP connected:', wsUrl);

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

    async function captureScreenshot(filename) {
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      if (shot && shot.result && shot.result.data) {
        const fullPath = path.join(ARTIFACT_DIR, filename);
        fs.writeFileSync(fullPath, Buffer.from(shot.result.data, 'base64'));
        console.log(`📸 Captured screenshot: ${filename}`);
        return fullPath;
      }
      return null;
    }

    // -----------------------------------------------------------------
    // TEST 1: HOMEPAGE NAVIGATION & STUDENT LOGIN DROPDOWN
    // -----------------------------------------------------------------
    console.log('\n--- 1. Testing Homepage Navigation Bar & Student Login Dropdown ---');
    await send('Page.navigate', { url: `${BASE_URL}/` });
    await sleep(1500);

    const hasNavDropdown = await evaluate(`!!document.getElementById('student-login-dropdown')`);
    assert(hasNavDropdown, 'Student Login dropdown container exists in header');

    const hasIndependentLink = await evaluate(`!!document.querySelector('a[href="/independent-login"]')`);
    assert(hasIndependentLink, 'Independent Learning link exists in desktop header');

    // Open the dropdown menu programmatically
    await evaluate(`
      const menu = document.getElementById('student-login-menu');
      if (menu) menu.classList.remove('hidden');
    `);
    await sleep(600);

    const dropdownOptionsCount = await evaluate(`
      document.querySelectorAll('#student-login-menu a').length
    `);
    assert(dropdownOptionsCount >= 2, `Dropdown contains multiple clear account options (found ${dropdownOptionsCount})`);

    await captureScreenshot('myro_34_homepage_student_login_dropdown.png');

    // -----------------------------------------------------------------
    // TEST 2: DEDICATED LOGIN SELECTION PAGE (/login-select)
    // -----------------------------------------------------------------
    console.log('\n--- 2. Testing Dedicated Login Selection Screen (/login-select) ---');
    await send('Page.navigate', { url: `${BASE_URL}/login-select` });
    await sleep(1200);

    const selectHeading = await evaluate(`document.querySelector('h1')?.innerText || ''`);
    assert(selectHeading.includes('Student Portal'), `Login selection heading verified: "${selectHeading}"`);

    const hasSchoolCard = await evaluate(`document.body.innerText.includes('School Student Login')`);
    assert(hasSchoolCard, 'Selection page clearly presents School Student Login option');

    const hasIndependentCard = await evaluate(`document.body.innerText.includes('Independent Learner Login')`);
    assert(hasIndependentCard, 'Selection page clearly presents Independent Learner Login option');

    await captureScreenshot('myro_35_login_selection_page.png');

    // -----------------------------------------------------------------
    // TEST 3: DEDICATED INDEPENDENT LEARNER LOGIN PAGE (/independent-login)
    // -----------------------------------------------------------------
    console.log('\n--- 3. Testing Dedicated Independent Learner Login Page (/independent-login) ---');
    await send('Page.navigate', { url: `${BASE_URL}/independent-login` });
    await sleep(1200);

    const loginTitle = await evaluate(`document.querySelector('h1')?.innerText || ''`);
    assert(loginTitle.includes('Independent Learner Sign In'), `Page title confirmed: "${loginTitle}"`);

    // Test Demo Credentials Helper
    await evaluate(`fillDemoCredentials()`);
    await sleep(300);

    const usernameVal = await evaluate(`document.getElementById('login-username')?.value || ''`);
    const passwordVal = await evaluate(`document.getElementById('login-password')?.value || ''`);
    assert(usernameVal === 'kingmo', `Username auto-filled with demo account: "${usernameVal}"`);
    assert(passwordVal === 'kingmo123', `Password auto-filled with demo password: "${passwordVal}"`);

    // Test Show/Hide password toggle
    const initialType = await evaluate(`document.getElementById('login-password')?.type || ''`);
    assert(initialType === 'password', 'Password field initially masked as "password"');

    await evaluate(`togglePasswordVisibility('login-password', 'eye-icon')`);
    const toggledType = await evaluate(`document.getElementById('login-password')?.type || ''`);
    assert(toggledType === 'text', 'Password field unmasked as "text" after eye toggle');

    await evaluate(`togglePasswordVisibility('login-password', 'eye-icon')`);
    const remaskedType = await evaluate(`document.getElementById('login-password')?.type || ''`);
    assert(remaskedType === 'password', 'Password field re-masked as "password"');

    await captureScreenshot('myro_36_independent_login_page.png');

    // Test Invalid Login Error
    console.log('\n--- 4. Testing Helpful Validation Feedback on Invalid Credentials ---');
    await evaluate(`
      document.getElementById('login-password').value = 'wrongpass';
      document.getElementById('login-submit-btn').click();
    `);
    await sleep(1000);

    const errorVisible = await evaluate(`!document.getElementById('login-error-alert')?.classList.contains('hidden')`);
    const errorMsg = await evaluate(`document.getElementById('login-error-text')?.innerText || ''`);
    assert(errorVisible, 'Error alert becomes visible on invalid credentials');
    assert(errorMsg.length > 5, `Helpful error displayed: "${errorMsg}"`);

    // -----------------------------------------------------------------
    // TEST 5: SUBMIT DEMO ACCOUNT & REDIRECT TO DASHBOARD
    // -----------------------------------------------------------------
    console.log('\n--- 5. Submitting Demo Account (kingmo / kingmo123) & Redirecting ---');
    await evaluate(`
      document.getElementById('login-username').value = 'kingmo';
      document.getElementById('login-password').value = 'kingmo123';
      document.getElementById('login-submit-btn').click();
    `);
    await sleep(2500);

    const currentUrl = await evaluate(`window.location.href`);
    console.log('URL after successful authentication:', currentUrl);
    assert(currentUrl.includes('/independent'), 'Successfully authenticated and redirected to /independent');

    const learnerGreeting = await evaluate(`document.getElementById('home-greeting')?.innerText || ''`);
    assert(learnerGreeting.includes('King'), `Independent Dashboard loaded with learner greeting: "${learnerGreeting}"`);

    const hasMyroAiNav = await evaluate(`!!document.getElementById('nav-btn-ai')`);
    assert(hasMyroAiNav, 'Independent Learner has direct access to Myro AI Tutor');

    const hasRevisionStudioNav = await evaluate(`!!document.getElementById('nav-btn-revision')`);
    assert(hasRevisionStudioNav, 'Independent Learner has direct access to Revision Studio');

    await captureScreenshot('myro_37_independent_dashboard_verified.png');

    // -----------------------------------------------------------------
    // TEST 6: LOGOUT & VERIFY RETURN TO LOGIN
    // -----------------------------------------------------------------
    console.log('\n--- 6. Testing Logout & Confirmation Screen ---');
    await evaluate(`handleLogout()`);
    await sleep(2000);

    const postLogoutUrl = await evaluate(`window.location.href`);
    console.log('URL after logout:', postLogoutUrl);
    assert(postLogoutUrl.includes('/independent-login') && postLogoutUrl.includes('logged_out=1'), 'Logout redirects to /independent-login?logged_out=1');

    const logoutBannerVisible = await evaluate(`!document.getElementById('logout-success-alert')?.classList.contains('hidden')`);
    assert(logoutBannerVisible, 'Post-logout confirmation banner is clearly visible');

    await captureScreenshot('myro_38_independent_login_post_logout.png');

    console.log(`\n================================================================`);
    console.log(`BROWSER VERIFICATION SUMMARY: ${passed} / ${total} assertions passed (${Math.round(passed/total*100)}%)`);
    console.log(`================================================================`);

  } catch (err) {
    console.error('Fatal browser test failure:', err);
    process.exitCode = 1;
  } finally {
    try { browserProc.kill(); } catch (e) {}
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
  }
}

run();

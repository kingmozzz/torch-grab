const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9298;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_cleanup_' + Date.now());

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
console.log('MYRO LOGIN CLEANUP & UX — CDP BROWSER AUTOMATION TEST');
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
    // TEST 1: HOMEPAGE HEADER CLEANUP & DROPDOWN
    // -----------------------------------------------------------------
    console.log('--- 1. Testing Cleaned Header & Keyboard Accessible Dropdown ---');
    await send('Page.navigate', { url: `${BASE_URL}/` });
    await sleep(1500);

    // Verify separate Independent Learning button is NOT present in the header
    const hasSeparateBtn = await evaluate(`
      (() => {
        const header = document.getElementById('main-header');
        const links = Array.from(header.querySelectorAll('a'));
        return links.some(a => a.innerText.trim() === 'Independent Learning' && !a.closest('#student-login-menu'));
      })()
    `);
    assert(!hasSeparateBtn, 'Separate "Independent Learning" header button is absent from the header bar');

    // Test Keyboard navigation on Student Login dropdown
    await evaluate(`
      const btn = document.getElementById('student-login-btn');
      btn.focus();
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    `);
    await sleep(500);

    const isDropdownVisible = await evaluate(`
      !document.getElementById('student-login-menu').classList.contains('hidden')
    `);
    assert(isDropdownVisible, 'Pressing ArrowDown opens the Student Login dropdown menu');

    const focusedOption = await evaluate(`document.activeElement?.innerText || ''`);
    assert(focusedOption.includes('School Student'), `First option focused via keyboard: "${focusedOption.split('\\n')[0]}"`);

    // Traverse to second option via ArrowDown
    await evaluate(`
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    `);
    await sleep(300);

    const nextFocusedOption = await evaluate(`document.activeElement?.innerText || ''`);
    assert(nextFocusedOption.includes('Independent Learner'), `Second option focused via keyboard: "${nextFocusedOption.split('\\n')[0]}"`);

    await captureScreenshot('myro_39_header_cleaned_dropdown_active.png');

    // Close via Escape
    await evaluate(`
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    `);
    await sleep(300);

    const isClosedAfterEscape = await evaluate(`
      document.getElementById('student-login-menu').classList.contains('hidden')
    `);
    assert(isClosedAfterEscape, 'Pressing Escape closes the dropdown menu');

    // -----------------------------------------------------------------
    // TEST 2: DEDICATED INDEPENDENT LEARNER LOGIN PAGE (NO CREDENTIALS VISIBLE)
    // -----------------------------------------------------------------
    console.log('\n--- 2. Testing Independent Learner Login Page (/independent-login) ---');
    await send('Page.navigate', { url: `${BASE_URL}/independent-login` });
    await sleep(1200);

    const pageHeading = await evaluate(`document.querySelector('h1')?.innerText || ''`);
    assert(pageHeading === 'Welcome to Myro Independent Learning', `Exact page heading verified: "${pageHeading}"`);

    const pageDesc = await evaluate(`document.querySelector('main p')?.innerText || ''`);
    assert(pageDesc.includes('Access your personalised study'), `Exact description verified: "${pageDesc}"`);

    // Verify ZERO visible testing account information
    const bodyText = await evaluate(`document.body.innerText`);
    assert(!bodyText.includes('Testing Account'), 'Page has NO "Testing Account" text');
    assert(!bodyText.includes('kingmo123'), 'Page has NO visible password credentials ("kingmo123")');
    assert(!bodyText.includes('User: kingmo'), 'Page has NO "User: kingmo" label');

    // Test Show/Hide Password Toggle
    await evaluate(`
      const pwd = document.getElementById('login-password');
      pwd.value = 'MySecretPass';
    `);
    const initialMask = await evaluate(`document.getElementById('login-password')?.type`);
    assert(initialMask === 'password', 'Password input initially masked as "password"');

    await evaluate(`togglePasswordVisibility('login-password', 'eye-icon')`);
    const unmasked = await evaluate(`document.getElementById('login-password')?.type`);
    assert(unmasked === 'text', 'Password input toggled to "text" (visible)');

    await evaluate(`togglePasswordVisibility('login-password', 'eye-icon')`);
    const remasked = await evaluate(`document.getElementById('login-password')?.type`);
    assert(remasked === 'password', 'Password input toggled back to "password"');

    // Test Invalid Login Error
    await evaluate(`
      document.getElementById('login-username').value = 'wronguser';
      document.getElementById('login-password').value = 'wrongpass';
      document.getElementById('login-submit-btn').click();
    `);
    await sleep(1000);

    const errorDisplayed = await evaluate(`!document.getElementById('login-error-alert')?.classList.contains('hidden')`);
    const errorText = await evaluate(`document.getElementById('login-error-text')?.innerText || ''`);
    assert(errorDisplayed, 'Invalid credentials show error alert');
    assert(errorText === 'Invalid username, email, or password.', `Helpful error text displayed: "${errorText}"`);

    await captureScreenshot('myro_40_independent_login_clean_no_credentials.png');

    // -----------------------------------------------------------------
    // TEST 3: AUTHENTICATE DEMO ACCOUNT VIA INPUT & OPEN DASHBOARD
    // -----------------------------------------------------------------
    console.log('\n--- 3. Submitting Demo Account Credentials via Standard Inputs ---');
    await evaluate(`
      document.getElementById('login-username').value = 'kingmo';
      document.getElementById('login-password').value = 'kingmo123';
      document.getElementById('login-submit-btn').click();
    `);
    await sleep(2500);

    const dashUrl = await evaluate(`window.location.href`);
    console.log('URL after login:', dashUrl);
    assert(dashUrl.includes('/independent'), 'Redirected to /independent dashboard');

    const greetingText = await evaluate(`document.getElementById('home-greeting')?.innerText || ''`);
    assert(greetingText.includes('King'), `Independent dashboard personalized for King: "${greetingText}"`);

    await captureScreenshot('myro_41_independent_dashboard_authenticated.png');

    // -----------------------------------------------------------------
    // TEST 4: LOGOUT & VERIFY CONFIRMATION SCREEN
    // -----------------------------------------------------------------
    console.log('\n--- 4. Testing Dashboard Sign Out & Confirmation Banner ---');
    await evaluate(`handleLogout()`);
    await sleep(2000);

    const logoutUrl = await evaluate(`window.location.href`);
    console.log('URL after logout:', logoutUrl);
    assert(logoutUrl.includes('/independent-login') && logoutUrl.includes('logged_out=1'), 'Signed out and returned to /independent-login?logged_out=1');

    const logoutSuccessVisible = await evaluate(`!document.getElementById('logout-success-alert')?.classList.contains('hidden')`);
    assert(logoutSuccessVisible, 'Success confirmation banner "You have been signed out successfully." is visible');

    await captureScreenshot('myro_42_independent_login_post_logout_clean.png');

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

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9295;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_indep_run_' + Date.now());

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
console.log('MYRO INDEPENDENT LEARNING 2.0 — FULL BROWSER TEST SUITE');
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
    // TEST 1: HOME PAGE LOGIN WITH DEMO ACCOUNT (kingmo / kingmo123)
    // -----------------------------------------------------------------
    console.log('\n--- 1. Testing Demo Authentication Flow (kingmo / kingmo123) ---');
    await send('Page.navigate', { url: `${BASE_URL}/` });
    await sleep(2000);

    // Navigate to /login route
    await evaluate(`navigateToRoute('/login')`);
    await sleep(800);

    // Fill in demo credentials
    await evaluate(`
      document.getElementById('login-username').value = 'kingmo';
      document.getElementById('login-password').value = 'kingmo123';
      document.getElementById('login-submit-btn').click();
    `);
    await sleep(2500);

    const currentUrl = await evaluate(`window.location.href`);
    console.log('Current URL after login:', currentUrl);
    assert(currentUrl.includes('/independent'), 'Login successfully redirected to /independent');

    // -----------------------------------------------------------------
    // TEST 2: INDEPENDENT LEARNER HOME DASHBOARD INSPECTION
    // -----------------------------------------------------------------
    console.log('\n--- 2. Testing Independent Learner Home Dashboard ---');
    const greeting = await evaluate(`document.getElementById('home-greeting')?.innerText`);
    console.log('Greeting text:', greeting);
    assert(greeting && greeting.includes('Habari, King!'), 'Greeting uses learner’s first name only ("Habari, King!")');

    const xpText = await evaluate(`document.getElementById('header-xp-display')?.innerText`);
    assert(xpText && xpText.includes('XP'), `Header XP display is visible: ${xpText}`);

    const aiUsageText = await evaluate(`document.getElementById('header-ai-usage')?.innerText`);
    assert(aiUsageText && aiUsageText.includes('/ 50'), `AI allowance usage correctly tracks: ${aiUsageText}`);

    // Check Knowledge Gap Detector card
    const kgText = await evaluate(`document.querySelector('.view-panel#view-home')?.innerText`);
    assert(kgText.includes('KNOWLEDGE GAP DETECTOR'), 'Home dashboard features Knowledge Gap Detector');
    assert(kgText.includes('LCM of Algebraic Fractions'), 'Diagnosed prerequisite topic is highlighted');

    // Check Manageable Today's Plan
    assert(kgText.includes("Today's Manageable Learning Plan"), 'Home dashboard has personalized today schedule');

    // Capture Home Dashboard Screenshot
    await captureScreenshot('myro_29_independent_home_dashboard.png');

    // -----------------------------------------------------------------
    // TEST 3: MYRO AI PERSONAL TUTOR WORKSPACE (10 MODES)
    // -----------------------------------------------------------------
    console.log('\n--- 3. Testing Myro AI Personal Tutor Workspace ---');
    await evaluate(`switchView('ai')`);
    await sleep(1000);

    const modeSelectCount = await evaluate(`document.querySelectorAll('#ai-mode-select option').length`);
    assert(modeSelectCount === 10, `Tutor mode selector provides exactly 10 modes (found ${modeSelectCount})`);

    const aiTitle = await evaluate(`document.getElementById('header-view-title')?.innerText`);
    assert(aiTitle.includes('AI') || aiTitle.includes('Tutor'), 'Header updates to AI Educational Tutor');

    // Test sending quick prompt
    await evaluate(`sendQuickPrompt('Multiply both sides by 4')`);
    await sleep(1500);

    const messagesCount = await evaluate(`document.querySelectorAll('#ai-messages-container > div').length`);
    assert(messagesCount >= 2, `Tutor conversation thread active with ${messagesCount} messages`);

    await captureScreenshot('myro_30_independent_ai_tutor_workspace.png');

    // -----------------------------------------------------------------
    // TEST 4: REVISION STUDIO & THE FORGETTING PREVENTION ENGINE
    // -----------------------------------------------------------------
    console.log('\n--- 4. Testing Revision Studio & Forgetting Prevention Engine ---');
    await evaluate(`switchView('revision')`);
    await sleep(1000);

    const revText = await evaluate(`document.getElementById('view-revision')?.innerText`);
    assert(revText.toLowerCase().includes('forgetting prevention'), 'Revision Studio features Forgetting Prevention Engine');
    assert(revText.includes('Concepts Scheduled for Retrieval Today'), 'Spaced retention queue active');
    assert(revText.includes('Quadratic Factorisation'), 'Shows scheduled concept due today');

    // Switch to Mistake Notebook
    await evaluate(`switchRevisionTab('mistakes')`);
    await sleep(800);
    const mistakesText = await evaluate(`document.getElementById('rev-panel-mistakes')?.innerText`);
    assert(mistakesText.includes('Mistake Notebook'), 'Mistake Notebook subtab opens cleanly');
    assert(mistakesText.includes('Your Submitted Answer:'), 'Displays previous incorrect answer alongside correct solution');

    await captureScreenshot('myro_31_independent_revision_studio_forgetting_prevention.png');

    // -----------------------------------------------------------------
    // TEST 5: PROJECTS & PRACTICAL SKILLS (PYTHON LAB)
    // -----------------------------------------------------------------
    console.log('\n--- 5. Testing Projects & Practical Skills Sandbox ---');
    await evaluate(`switchView('projects')`);
    await sleep(1000);

    // Run Python Sandbox
    await evaluate(`runPythonSandbox()`);
    await sleep(800);

    const sandboxOutput = await evaluate(`document.getElementById('sandbox-output')?.innerText`);
    assert(sandboxOutput.includes('Test assertion PASSED!'), 'Python sandbox successfully executes and verifies assertions');

    await captureScreenshot('myro_32_independent_projects_skills_sandbox.png');

    // -----------------------------------------------------------------
    // TEST 6: SUBSCRIPTION SEPARATION VERIFICATION (app.html has NO AI)
    // -----------------------------------------------------------------
    console.log('\n--- 6. Testing Subscription Separation in app.html ---');
    // Navigate directly to /app
    await send('Page.navigate', { url: `${BASE_URL}/app` });
    await sleep(2500);

    // Notice: kingmo is an independent learner so app.html should redirect to /independent!
    const redirectedUrl = await evaluate(`window.location.href`);
    console.log('URL when independent learner loads /app:', redirectedUrl);
    assert(redirectedUrl.includes('/independent'), 'Independent learner accessing /app is seamlessly guarded and routed to /independent');

    // Now test that app.html source code has NO AI chatbot
    const appRaw = fs.readFileSync('app.html', 'utf8');
    assert(!appRaw.includes('id="nav-ai-study"'), 'app.html strictly has NO nav-ai-study button');
    assert(!appRaw.includes('id="view-ai-study"'), 'app.html strictly has NO view-ai-study section');

    await captureScreenshot('myro_33_school_student_no_ai_app.png');

    console.log('\n======================================================');
    console.log(`BROWSER VERIFICATION SUMMARY: ${passed} / ${total} assertions passed (${Math.round((passed/total)*100)}%)`);
    console.log('======================================================\n');

  } catch (err) {
    console.error('Browser test error:', err);
  } finally {
    browserProc.kill();
  }
}

run();

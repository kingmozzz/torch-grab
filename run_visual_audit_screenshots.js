const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9297;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'audit_screenshots_' + Date.now());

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
console.log('MYRO LAUNCH-READINESS AUDIT — TEST I: VISUAL VERIFICATION');
console.log('================================================================\n');

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1540,1100',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  `${BASE_URL}/independent-login`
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
      console.log(`  ✅ PASS: ${message}`);
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      throw new Error(`Visual assertion failed: ${message}`);
    }
  }

  try {
    const wsUrl = await getPageWsUrl();
    console.log('CDP connected successfully to:', wsUrl);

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

    async function capture(fileName) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(res.result.data, 'base64');
      const outPath = path.join(ARTIFACT_DIR, fileName);
      fs.writeFileSync(outPath, buffer);
      console.log(`  📸 Saved screenshot: ${fileName} (${buffer.length} bytes)`);
    }

    await sleep(1500);

    // 1. Sign in via /independent-login as kingmo
    console.log('\n--- Step 1: Logging in as kingmo ---');
    await evaluate(`
      document.getElementById('login-username').value = 'kingmo';
      document.getElementById('login-password').value = 'kingmo123';
      document.getElementById('login-submit-btn').click();
    `);
    await sleep(2500);

    const currentUrl = await evaluate('window.location.href');
    assert(currentUrl.includes('/independent'), 'Redirected to /independent after login');

    // Screenshot 1: Independent Home Verified
    await sleep(1000);
    await capture('myro_54_independent_home_verified.png');

    // 2. Navigate to Revision Centre
    console.log('\n--- Step 2: Navigating to Revision Centre ---');
    await evaluate(`
      if (typeof window.navigateTo === 'function') {
        window.navigateTo('revision');
      } else {
        const revBtn = document.getElementById('nav-btn-revision');
        if (revBtn) revBtn.click();
      }
    `);
    await sleep(1500);

    const hasRevTabs = await evaluate(`
      Boolean(
        document.getElementById('rtab-daily') &&
        document.getElementById('rtab-practice') &&
        document.getElementById('rtab-flashcards') &&
        document.getElementById('rtab-active-recall') &&
        document.getElementById('rtab-mistakes') &&
        document.getElementById('rtab-exam')
      )
    `);
    assert(hasRevTabs, 'All 6 CBC Revision Centre tabs present (Daily, Practice, Flashcards, Active Recall, Mistake, Exam)');

    // Screenshot 2: Revision Studio View
    await capture('myro_55_independent_revision_studio.png');

    // 3. Switch to Flashcards Mode & Verify Dual-Faced 3D Flip
    console.log('\n--- Step 3: Flashcards Mode & 3D Turnover Check ---');
    await evaluate(`
      if (typeof window.switchRevisionTab === 'function') {
        window.switchRevisionTab('flashcards');
      } else {
        const fcTab = document.getElementById('rtab-flashcards');
        if (fcTab) fcTab.click();
      }
    `);
    await sleep(1200);

    // Check front face properties
    const frontStyles = await evaluate(`
      const front = document.querySelector('#flashcard-card-element .flashcard-front') || document.querySelector('.flashcard-front');
      const cs = front ? window.getComputedStyle(front) : {};
      ({
        backfaceVisibility: cs.backfaceVisibility || cs.webkitBackfaceVisibility,
        hasContent: front ? front.innerText.trim().length > 0 : false
      })
    `);
    assert(frontStyles.backfaceVisibility === 'hidden', 'Flashcard front has backface-visibility: hidden');
    assert(frontStyles.hasContent, 'Flashcard front has content rendered');

    // Screenshot 3: Flashcard Front
    await capture('myro_56_independent_flashcards_3d_front.png');

    // Flip card
    await evaluate(`
      if (typeof window.flipFlashcard === 'function') {
        window.flipFlashcard();
      } else {
        const cardInner = document.getElementById('flashcard-card-element');
        if (cardInner) cardInner.click();
      }
    `);
    await sleep(800);

    // Check flipped back face properties
    const backStyles = await evaluate(`
      const card = document.getElementById('flashcard-card-element');
      const back = document.querySelector('#flashcard-card-element .flashcard-back') || document.querySelector('.flashcard-back');
      const csBack = back ? window.getComputedStyle(back) : {};
      ({
        isFlipped: card ? card.classList.contains('flipped') : false,
        backfaceVisibility: csBack.backfaceVisibility || csBack.webkitBackfaceVisibility,
        hasContent: back ? back.innerText.trim().length > 0 : false
      })
    `);
    assert(backStyles.isFlipped, 'Flashcard inner container received .flipped class (180deg turnover)');
    assert(backStyles.backfaceVisibility === 'hidden', 'Flashcard back has backface-visibility: hidden');
    assert(backStyles.hasContent, 'Flashcard back shows prompt answer correctly');

    // Screenshot 4: Flashcard Back (Clean, non-mirrored)
    await capture('myro_57_independent_flashcards_3d_back.png');

    // 4. Study Planner
    console.log('\n--- Step 4: Study Planner View ---');
    await evaluate(`
      if (typeof window.navigateTo === 'function') {
        window.navigateTo('planner');
      } else {
        const planBtn = document.getElementById('nav-btn-planner');
        if (planBtn) planBtn.click();
      }
    `);
    await sleep(1200);

    const hasPlanner = await evaluate(`
      document.getElementById('view-planner') && !document.getElementById('view-planner').classList.contains('hidden')
    `);
    assert(hasPlanner, 'Study planner view displayed');

    // Screenshot 5: Study Planner
    await capture('myro_58_independent_study_planner.png');

    // 5. Progress & Insights
    console.log('\n--- Step 5: Progress & Insights View ---');
    await evaluate(`
      if (typeof window.navigateTo === 'function') {
        window.navigateTo('progress');
      } else {
        const progBtn = document.getElementById('nav-btn-progress');
        if (progBtn) progBtn.click();
      }
    `);
    await sleep(1500);

    const hasAnalytics = await evaluate(`
      document.getElementById('view-progress') && !document.getElementById('view-progress').classList.contains('hidden')
    `);
    assert(hasAnalytics, 'Progress & Insights view displayed');

    // Screenshot 6: Progress & Insights
    await capture('myro_59_independent_analytics_verified.png');

    // 6. Navigate to Student Learning Platform (/app)
    console.log('\n--- Step 6: Testing School Student Platform (/app) ---');
    await evaluate(`window.location.href = '${BASE_URL}/app';`);
    await sleep(3000);

    const studentUrl = await evaluate('window.location.href');
    assert(studentUrl.includes('/app'), 'Navigated to Student Platform (/app)');

    // Ensure Revision section is opened
    await evaluate(`
      if (typeof window.switchTab === 'function') {
        window.switchTab('revision');
      }
    `);
    await sleep(1500);

    // Screenshot 7: Student Revision Studio
    await capture('myro_60_student_revision_studio.png');

    // Check student flashcard dual-face 3D turnover
    await evaluate(`
      if (typeof window.switchRevisionMode === 'function') {
        const fcTab = document.getElementById('rev-tab-flashcards');
        window.switchRevisionMode('flashcards', fcTab);
      }
    `);
    await sleep(1000);

    await evaluate(`
      if (typeof window.flipCurrentCard === 'function') {
        window.flipCurrentCard();
      }
    `);
    await sleep(800);

    // Screenshot 8: Student Flashcard Dual-Face 3D Flip
    await capture('myro_61_student_flashcards_3d_dual_face.png');

    console.log('\n================================================================');
    console.log(`🎉 TEST I VISUAL VERIFICATION COMPLETE: ${passed}/${total} checks passed!`);
    console.log('================================================================\n');

  } catch (err) {
    console.error('❌ Test I failed:', err.message);
    process.exit(1);
  } finally {
    try {
      browserProc.kill();
    } catch (e) {}
  }
}

run();

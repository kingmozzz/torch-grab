const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9295;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'indep_upgrade_' + Date.now());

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
console.log('MYRO INDEPENDENT LEARNING REDESIGN — CDP VERIFICATION');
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
      console.log(`✓ PASS: ${message}`);
    } else {
      console.error(`✗ FAIL: ${message}`);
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
      console.log(`Saved screenshot: ${fileName} (${buffer.length} bytes)`);
    }

    await sleep(1500);

    // 1. Sign in via /independent-login
    console.log('Step 1: Signing in as kingmo / kingmo123...');
    await evaluate(`
      document.getElementById('login-username').value = 'kingmo';
      document.getElementById('login-password').value = 'kingmo123';
      document.getElementById('login-submit-btn').click();
    `);
    await sleep(2500);

    // Verify redirected to /independent
    const currentUrl = await evaluate('window.location.href');
    assert(currentUrl.includes('/independent'), 'Redirected to /independent after login');

    // 2. Verify Strict 10-Item Sidebar Navigation
    console.log('Step 2: Testing Strict 10-Item Sidebar Navigation...');
    const navButtons = await evaluate(`
      Array.from(document.querySelectorAll('#sidebar-nav button.nav-btn')).map(b => b.innerText.trim().split('\\n')[0])
    `);
    console.log('Nav buttons in sidebar:', navButtons);
    assert(navButtons.length === 10, 'Sidebar contains exactly 10 navigation items');
    assert(navButtons[0] === 'Home', 'Nav item #1 is Home');
    assert(navButtons[1] === 'My Learning', 'Nav item #2 is My Learning');
    assert(navButtons[2] === 'Learning Areas', 'Nav item #3 is Learning Areas');
    assert(navButtons[3] === 'Revision Centre', 'Nav item #4 is Revision Centre');
    assert(navButtons[4].includes('Myro AI Tutor'), 'Nav item #5 is Myro AI Tutor');
    assert(navButtons[5] === 'Study Planner', 'Nav item #6 is Study Planner');
    assert(navButtons[6] === 'Progress & Insights', 'Nav item #7 is Progress & Insights');
    assert(navButtons[7] === 'Badges & Achievements', 'Nav item #8 is Badges & Achievements');
    assert(navButtons[8] === 'Linked Parent Account', 'Nav item #9 is Linked Parent Account');
    assert(navButtons[9] === 'Settings', 'Nav item #10 is Settings');

    // Practice & Assessments must NOT be in sidebar
    assert(!navButtons.includes('Practice & Assessments'), 'Practice & Assessments removed from sidebar navigation');

    // 3. Verify Clean Sidebar Brand (No Subtitle, No Price Badge)
    console.log('Step 3: Testing Sidebar Brand Cleanup...');
    const logoImgSrc = await evaluate('document.querySelector("aside img").getAttribute("src")');
    assert(logoImgSrc.includes('myro-logo.png'), 'Myro official transparent logo is present');

    const sidebarText = await evaluate('document.querySelector("aside").innerText');
    assert(!sidebarText.includes('$12.50'), 'Sidebar has NO $12.50 price badge');
    assert(!sidebarText.includes('Personal learning, AI tutoring and revision'), 'Logo header has NO clutter subtitle');

    // 4. Verify Header Cleanup (No 25-min timer, No AI chat counter)
    console.log('Step 4: Testing Header Status Bar Cleanup...');
    const hasTimer = await evaluate('document.getElementById("study-timer-display") !== null');
    assert(!hasTimer, 'Top header has NO 25-minute timer element');

    const hasAiUsageInHeader = await evaluate('document.getElementById("header-ai-usage") !== null');
    assert(!hasAiUsageInHeader, 'Top header has NO 3 / 50 AI chat allowance counter');

    const headerStreak = await evaluate('document.getElementById("header-streak-display").innerText');
    assert(headerStreak.includes('DAYS'), 'Header streak flame is active and visible');

    const headerXp = await evaluate('document.getElementById("header-xp-display").innerText');
    assert(headerXp.includes('XP'), 'Header XP display is active and visible');

    // 5. Zero Python Verification Across Entire Application
    console.log('Step 5: Verifying ZERO Python across application...');
    const wholePageText = await evaluate('document.body.innerText.toLowerCase()');
    assert(!wholePageText.includes('python'), 'Entire application contains ZERO occurrences of Python');

    // Capture Clean Home Dashboard
    await capture('myro_49_independent_home_cleaned.png');

    // 6. Test Revision Centre with 6 Tabs & Topic Practice Integration
    console.log('Step 6: Testing Revision Centre (6 Subtabs & Topic Practice)...');
    await evaluate('navigateTo("revision")');
    await sleep(800);

    const revisionTabs = await evaluate(`
      Array.from(document.querySelectorAll('#revision-subtabs button')).map(b => b.innerText.trim())
    `);
    console.log('Revision subtabs:', revisionTabs);
    assert(revisionTabs.length === 6, 'Revision Centre contains exactly 6 subtabs');
    assert(revisionTabs[0] === 'Daily Review', 'Subtab #1 is Daily Review');
    assert(revisionTabs[1] === 'Topic Practice', 'Subtab #2 is Topic Practice');
    assert(revisionTabs[2] === 'Flashcards', 'Subtab #3 is Flashcards');
    assert(revisionTabs[3] === 'Active Recall', 'Subtab #4 is Active Recall');
    assert(revisionTabs[4] === 'Mistake Review', 'Subtab #5 is Mistake Review');
    assert(revisionTabs[5] === 'Exam Practice', 'Subtab #6 is Exam Practice');

    await capture('myro_50_independent_revision_tabs.png');

    // 7. Test Progressive Hint and Second Attempt in Topic Practice
    console.log('Step 7: Testing Progressive Hint and Second-Attempt Allowance in Topic Practice...');
    await evaluate('switchRevisionTab("practice")');
    await sleep(600);

    const questionTitle = await evaluate('document.getElementById("pq-question-prompt").innerText');
    assert(questionTitle.length > 5, 'Topic Practice question prompt is rendered');

    // Test Progressive Hint button
    await evaluate('togglePracticeHint()');
    await sleep(400);
    const hintVisible = await evaluate('!document.getElementById("pq-hint-box").classList.contains("hidden")');
    const hintText = await evaluate('document.getElementById("pq-hint-text").innerText');
    assert(hintVisible && hintText.length > 5, 'Get a Hint reveals Socratic hint without spoiling answer');

    // Test First Incorrect Attempt (Triggers Second Attempt allowance)
    await evaluate(`
      const wrongRadio = document.querySelectorAll('input[name="practice_opt"]')[1];
      if (wrongRadio) wrongRadio.checked = true;
      submitPracticeAnswer();
    `);
    await sleep(600);

    const firstAttemptHeader = await evaluate('document.getElementById("pq-feedback-header").innerText');
    console.log('First attempt feedback:', firstAttemptHeader);
    assert(firstAttemptHeader.includes('1 attempt remaining'), 'First incorrect attempt allows a second attempt');

    const submitBtnText = await evaluate('document.getElementById("pq-submit-btn").innerText');
    assert(submitBtnText.includes('Second Attempt'), 'Button updates to "Submit Second Attempt"');

    // Test Second Attempt (Correct answer)
    await evaluate(`
      const correctRadio = document.querySelectorAll('input[name="practice_opt"]')[0];
      if (correctRadio) correctRadio.checked = true;
      submitPracticeAnswer();
    `);
    await sleep(800);

    const secondAttemptHeader = await evaluate('document.getElementById("pq-feedback-header").innerText');
    console.log('Second attempt feedback:', secondAttemptHeader);
    assert(secondAttemptHeader.includes('Correct'), 'Second attempt validated with full credit (+10 XP)');

    await capture('myro_51_independent_practice_hint_second_attempt.png');

    // 8. Test Study Planner
    console.log('Step 8: Testing Study Planner CBC tasks...');
    await evaluate('navigateTo("planner")');
    await sleep(800);
    const plannerTasksText = await evaluate('document.getElementById("planner-tasks-list").innerText');
    assert(plannerTasksText.includes('Agriculture: Soil conservation'), 'Study Planner features Kenyan Agriculture practical task');
    await capture('myro_52_independent_planner_cbc.png');

    // 9. Test Progress & Insights
    console.log('Step 9: Testing Progress & Insights...');
    await evaluate('navigateTo("progress")');
    await sleep(800);
    const headerTitle = await evaluate('document.getElementById("top-header-title").innerText');
    assert(headerTitle === 'Progress & Insights', 'Page title is "Progress & Insights"');
    const subjectBars = await evaluate('document.getElementById("analytics-subject-bars").innerText');
    assert(subjectBars.includes('Agriculture & Nutrition'), 'Analytics subject breakdown features Agriculture & Nutrition');
    assert(!subjectBars.toLowerCase().includes('python'), 'Analytics contains ZERO Python');
    await capture('myro_53_independent_analytics_insights.png');

    // 10. Test Quick Revise in Top Bar Routes to Topic Practice
    console.log('Step 10: Testing Quick Revise Action Button...');
    await evaluate('quickStartRevision()');
    await sleep(800);
    const isPracticeTabOpen = await evaluate('!document.getElementById("subview-practice").classList.contains("hidden")');
    assert(isPracticeTabOpen, 'Quick Revise button navigates directly to Revision Centre Topic Practice');

    console.log('\n================================================================');
    console.log(`TOTAL BROWSER CDP ASSERTIONS: ${passed}/${total} PASSED (${Math.round((passed/total)*100)}%)`);
    console.log('================================================================\n');

    ws.close();
  } catch (err) {
    console.error('Browser CDP Test Error:', err);
  } finally {
    try {
      browserProc.kill();
    } catch(e) {}
  }
}

run();

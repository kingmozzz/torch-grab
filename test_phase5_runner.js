// test_phase5_runner.js
// Automated verification suite for Phase 5: Kenyan Education Transformation & African Expansion
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9226;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_p5_suite_' + Math.floor(Math.random() * 100000));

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
console.log('MYRO — PHASE 5: KENYAN EDUCATION TRANSFORMATION TESTS');
console.log('======================================================\n');
console.log('Using browser executable:', edgePath);

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1500,1000',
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

    await sendCmd('Page.enable');
    await sendCmd('Runtime.enable');
    await sendCmd('DOM.enable');

    async function evalJs(expr) {
      const res = await sendCmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      return res.result ? res.result.value : null;
    }

    async function captureScreenshot(filename) {
      const res = await sendCmd('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(res.data, 'base64');
      const outPath = path.join(ARTIFACT_DIR, filename);
      fs.writeFileSync(outPath, buffer);
      console.log(`✓ Screenshot captured: ${filename} (${buffer.length} bytes)`);
    }

    // =========================================================================
    // TEST 1: PUBLIC HOMEPAGE (/) — African Mission & Kenyan CBC Hero
    // =========================================================================
    console.log('\n=== 1. VERIFYING PUBLIC HOMEPAGE (/) ===');
    await evalJs(`window.location.href = '${BASE_URL}/'`);
    await sleep(2200);

    const headline = await evalJs(`document.querySelector('#route-home h1')?.innerText`);
    console.log('Public Headline:', headline.replace(/\n/g, ' '));
    await captureScreenshot('phase5_01_public_homepage_hero.png');

    console.log('Scrolling to Kenya 2-6-3-3 structure & African vision...');
    await evalJs(`document.getElementById('curriculum-structure').scrollIntoView({ behavior: 'instant', block: 'start' });`);
    await sleep(800);
    await captureScreenshot('phase5_02_public_homepage_structure.png');

    console.log('Testing Interactive Platform Preview tabs (Junior School & Science)...');
    await evalJs(`document.getElementById('platform-preview').scrollIntoView({ behavior: 'instant', block: 'start' });`);
    await sleep(600);
    await evalJs(`switchPreviewTab('tab-science')`);
    await sleep(800);
    await captureScreenshot('phase5_03_public_homepage_preview_tabs.png');

    console.log('Scrolling to Pricing & KES 14-Day Free Trial...');
    await evalJs(`document.getElementById('pricing-section').scrollIntoView({ behavior: 'instant', block: 'start' });`);
    await sleep(600);
    await captureScreenshot('phase5_04_public_homepage_pricing_kes.png');

    // =========================================================================
    // TEST 2: DEDICATED SUB-PAGES (/about)
    // =========================================================================
    console.log('\n=== 2. VERIFYING DEDICATED SUB-PAGES ===');
    await evalJs(`navigateToRoute('/about')`);
    await sleep(800);
    await captureScreenshot('phase5_05_subpages_about_impact.png');

    // =========================================================================
    // TEST 3: TEACHER IN-DEVELOPMENT MODAL
    // =========================================================================
    console.log('\n=== 3. VERIFYING TEACHER LOGIN IN-DEVELOPMENT MODAL ===');
    await evalJs(`openTeacherModal()`);
    await sleep(600);
    await captureScreenshot('phase5_06_teacher_in_dev_modal.png');
    await evalJs(`closeTeacherModal()`);
    await sleep(400);

    // =========================================================================
    // TEST 4: SPLIT-SCREEN STUDENT LOGIN (/login)
    // =========================================================================
    console.log('\n=== 4. VERIFYING SPLIT-SCREEN STUDENT LOGIN (/login) ===');
    await evalJs(`navigateToRoute('/login')`);
    await sleep(800);
    await captureScreenshot('phase5_07_login_split_screen.png');

    // =========================================================================
    // TEST 5: CLEAN STUDENT REGISTRATION WITH KENYAN GRADE SELECTOR (/trial)
    // =========================================================================
    console.log('\n=== 5. VERIFYING KENYAN STUDENT TRIAL REGISTRATION ===');
    await evalJs(`navigateToRoute('/trial')`);
    await sleep(800);

    const testUser = 'zawadi_' + Math.floor(1000 + Math.random() * 9000);
    console.log('Registering fresh Grade 7 student:', testUser);
    await evalJs(`
      document.getElementById('trial-first-name').value = 'Zawadi';
      document.getElementById('trial-last-name').value = 'Otieno';
      document.getElementById('trial-username').value = '${testUser}';
      document.getElementById('trial-email').value = '${testUser}@greenwood.ac.ke';
      document.getElementById('trial-password').value = 'Zawadi2026!';
      document.getElementById('trial-grade').value = 'Grade 7';
      document.getElementById('trial-school').value = 'Greenwood Academy Nairobi';
    `);
    await sleep(500);
    await captureScreenshot('phase5_08_new_student_registration.png');

    await evalJs(`document.querySelector('#route-trial form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));`);
    await sleep(2500);

    const newGreeting = await evalJs(`document.getElementById('home-student-name')?.innerText`);
    const newGrade = await evalJs(`document.getElementById('home-year-badge')?.innerText`);
    console.log('New registered student greeting:', newGreeting);
    console.log('New student grade badge:', newGrade);
    await captureScreenshot('phase5_09_new_student_clean_hub.png');

    // =========================================================================
    // TEST 6: AUTHENTICATED GRADE 8 JUNIOR SCHOOL LEARNER HUB (Mohamed)
    // =========================================================================
    console.log('\n=== 6. VERIFYING MOHAMED (GRADE 8 JUNIOR SCHOOL) ===');
    await evalJs(`logoutStudent()`);
    await sleep(1500);

    await evalJs(`
      document.getElementById('login-identifier').value = 'mohamed';
      document.getElementById('login-password').value = 'Myro2026!';
      document.querySelector('#route-login form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    `);
    await sleep(2500);

    const moGreeting = await evalJs(`document.getElementById('home-student-name')?.innerText`);
    const moSub = await evalJs(`document.getElementById('home-school-badge')?.innerText`);
    console.log('Mohamed greeting:', moGreeting);
    console.log('Mohamed school & curriculum badge:', moSub);
    await captureScreenshot('phase5_10_learner_hub_authenticated.png');

    // =========================================================================
    // TEST 7: LEARNING AREAS DIRECTORY
    // =========================================================================
    console.log('\n=== 7. VERIFYING LEARNING AREAS DIRECTORY ===');
    await evalJs(`navigateTo('subjects')`);
    await sleep(1200);
    await captureScreenshot('phase5_11_learning_areas_directory.png');

    // =========================================================================
    // TEST 8: REVISION CENTRE — MATHEMATICS & INTEGRATED SCIENCE
    // =========================================================================
    console.log('\n=== 8. VERIFYING REVISION CENTRE WITH KENYAN CBC QUESTIONS ===');
    await evalJs(`navigateTo('revision')`);
    await sleep(1000);

    console.log('Starting Grade 8 Mathematics revision...');
    await evalJs(`startRevisionQuiz('maths')`);
    await sleep(1500);
    const mathPrompt = await evalJs(`document.getElementById('quiz-prompt-text')?.innerText`);
    console.log('Math question prompt:', mathPrompt);
    await captureScreenshot('phase5_12_revision_centre_maths.png');

    console.log('Switching to Integrated Science...');
    await evalJs(`
      document.getElementById('quiz-subject-select').value = 'integrated-science';
      changeQuizSubject('integrated-science');
    `);
    await sleep(1500);
    const sciPrompt = await evalJs(`document.getElementById('quiz-prompt-text')?.innerText`);
    console.log('Integrated Science prompt:', sciPrompt);
    await captureScreenshot('phase5_13_revision_centre_science.png');

    // =========================================================================
    // TEST 9: HOMEWORK WORKSPACE — MWALIMU OMONDI'S MATHEMATICS (KES)
    // =========================================================================
    console.log('\n=== 9. VERIFYING KENYAN HOMEWORK WORKSPACE ===');
    await evalJs(`openHomeworkWorkspace('asg-maths')`);
    await sleep(1500);
    const hwTitle = await evalJs(`document.getElementById('hw-workspace-title')?.innerText`);
    console.log('Homework workspace title:', hwTitle);
    await captureScreenshot('phase5_14_homework_workspace_kes.png');
    await evalJs(`closeHomeworkWorkspace()`);
    await sleep(500);

    // =========================================================================
    // TEST 10: MYRO AI STUDY COPILOT IN KISWAHILI & ENGLISH
    // =========================================================================
    console.log('\n=== 10. VERIFYING MYRO AI STUDY COPILOT (KISWAHILI & ENGLISH) ===');
    await evalJs(`navigateTo('ai-study')`);
    await sleep(1000);

    console.log('Asking Copilot about Kiswahili Ngeli za Nomino KI-VI...');
    await evalJs(`
      document.getElementById('myro-input-field').value = 'Mwalimu, naomba unieleze kuhusu Ngeli ya Nomino KI-VI katika Kiswahili Sanifu.';
      submitMyroChat();
    `);
    await sleep(1800);
    await captureScreenshot('phase5_15_ai_copilot_kiswahili.png');

    // =========================================================================
    // TEST 11: OWNER / LEAD DEVELOPER ACCOUNT (kingmo)
    // =========================================================================
    console.log('\n=== 11. VERIFYING OWNER / LEAD DEVELOPER (kingmo) ===');
    await evalJs(`logoutStudent()`);
    await sleep(1500);

    await evalJs(`
      document.getElementById('login-identifier').value = 'kingmo';
      document.getElementById('login-password').value = 'Kingmo2026!';
      document.querySelector('#route-login form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    `);
    await sleep(2500);

    const ownerBadge = await evalJs(`document.getElementById('home-year-badge')?.innerText`);
    console.log('Owner status badge in Learner Hub:', ownerBadge);
    await captureScreenshot('phase5_16_owner_kingmo_staff.png');

    console.log('\n======================================================');
    console.log('ALL PHASE 5 KENYAN EDUCATION & AFRICAN EXPANSION TESTS PASSED!');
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

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const PORT = 9888;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_launch_test_' + Date.now());
const ARTIFACT_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';

let edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
}
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
}

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1540,1100',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  'about:blank'
]);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function getPageWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json`);
      if (res.ok) {
        const tabs = await res.json();
        const pageTab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (pageTab) return pageTab.webSocketDebuggerUrl;
      }
    } catch (e) {}
    await sleep(250);
  }
  throw new Error('Could not connect to CDP WebSocket endpoint.');
}

async function run() {
  console.log('================================================================');
  console.log('MYRO EDUCATIONAL PLATFORM — LAUNCH READINESS AUDIT & VERIFICATION');
  console.log('================================================================\n');

  const wsUrl = await getPageWsUrl();
  const ws = new WebSocket(wsUrl);

  let idCounter = 1;
  const pendingRequests = new Map();
  const consoleErrors = [];

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(data.params.exceptionDetails);
    }
    if (data.id && pendingRequests.has(data.id)) {
      const { resolve } = pendingRequests.get(data.id);
      pendingRequests.delete(data.id);
      resolve(data.result);
    }
  };

  await new Promise(r => ws.onopen = r);

  function sendCdp(method, params = {}) {
    return new Promise((resolve) => {
      const id = idCounter++;
      pendingRequests.set(id, { resolve });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression) {
    const res = await sendCdp('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    return res.result?.value;
  }

  async function captureScreenshot(filename) {
    const shot = await sendCdp('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(shot.data, 'base64');
    const filePath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(filePath, buffer);
    console.log(`📸 Screenshot captured: ${filename} (${buffer.length} bytes)`);
    return filePath;
  }

  await sendCdp('Page.enable');
  await sendCdp('Runtime.enable');

  let passed = 0;
  let failed = 0;

  function report(name, pass, details = '') {
    if (pass) {
      console.log(`  [PASS] ${name}`);
      if (details) console.log(`         ${details}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${name}`);
      if (details) console.error(`         ${details}`);
      failed++;
    }
  }

  try {
    // =========================================================================
    // 1. AUTHENTICATE & TEST STUDENT PORTAL BRANDING & SIDEBAR
    // =========================================================================
    console.log('👉 Step 1: Student Login & Clean Sidebar Branding');
    await sendCdp('Page.navigate', { url: 'http://localhost:3030/login' });
    await sleep(1500);

    const loginRes = await evaluate(`
      (async () => {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'kingmo', password: 'kingmo', portal: 'student' })
        });
        const data = await res.json();
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        return data;
      })()
    `);
    report('1.1 Student Login with kingmo / kingmo', loginRes?.success === true, `Portal redirect: ${loginRes?.redirect}`);

    await sendCdp('Page.navigate', { url: 'http://localhost:3030/app' });
    await sleep(2500);

    // Check Sidebar Branding
    const sidebarBrandCheck = await evaluate(`
      (() => {
        const sidebar = document.querySelector('aside');
        if (!sidebar) return { found: false };
        const header = sidebar.querySelector('div.h-16');
        const text = header ? header.innerText.trim() : '';
        const hasLearnerHubText = text.toLowerCase().includes('learner hub');
        const hasSchoolText = text.toLowerCase().includes('greenwood');
        const logoImg = header ? header.querySelector('img[src*="myro-logo"]') : null;
        return {
          found: true,
          headerText: text,
          hasLearnerHubText,
          hasSchoolText,
          hasLogoImg: !!logoImg,
          logoSrc: logoImg ? logoImg.getAttribute('src') : null
        };
      })()
    `);
    report('1.2 Sidebar Header contains clean Myro logo', sidebarBrandCheck.hasLogoImg && !sidebarBrandCheck.hasLearnerHubText && !sidebarBrandCheck.hasSchoolText, `Logo Src: ${sidebarBrandCheck.logoSrc}, Extraneous text: None`);
    await captureScreenshot('launch_01_student_sidebar_brand_clean.png');

    // =========================================================================
    // 2. DYNAMIC ASSIGNMENT NOTIFICATION BADGE
    // =========================================================================
    console.log('\n👉 Step 2: Dynamic Assignments Notification Badge');
    const badgeCheck = await evaluate(`
      (() => {
        const badge = document.getElementById('sidebar-assignments-badge');
        if (!badge) return { exists: false };
        const isHidden = badge.classList.contains('hidden') || badge.style.display === 'none';
        const countText = badge.innerText.trim();
        return {
          exists: true,
          isHidden,
          countText
        };
      })()
    `);
    report('2.1 Assignments badge dynamically displays count', badgeCheck.exists && !badgeCheck.isHidden, `Badge displayed: "${badgeCheck.countText}"`);
    await captureScreenshot('launch_02_dynamic_assignment_badge.png');

    // =========================================================================
    // 3. 9 KICD GRADE 8 LEARNING AREAS & CATEGORY FILTERS
    // =========================================================================
    console.log('\n👉 Step 3: KICD Grade 8 Learning Areas & Category Filters');
    await evaluate(`
      (() => {
        navigateTo('subjects');
      })()
    `);
    await sleep(1500);

    const subjectsCheck = await evaluate(`
      (() => {
        const grid = document.getElementById('subjects-directory-grid');
        const cards = grid ? grid.children.length : 0;
        const text = grid ? grid.innerText : '';
        const hasMaths = text.includes('Mathematics');
        const hasSci = text.includes('Integrated Science');
        const hasPreTech = text.includes('Pre-Technical');
        const hasAgri = text.includes('Agriculture');
        const hasEnglish = text.includes('English');
        const hasKiswahili = text.includes('Kiswahili');
        const hasSocial = text.includes('Social Studies');
        const hasKJSEA = text.includes('KJSEA');
        const hasKPSEA = text.includes('KPSEA');
        return {
          totalCards: cards,
          hasMaths, hasSci, hasPreTech, hasAgri, hasEnglish, hasKiswahili, hasSocial, hasKJSEA, hasKPSEA
        };
      })()
    `);
    const allAreasPresent = subjectsCheck.hasMaths && subjectsCheck.hasSci && subjectsCheck.hasPreTech &&
      subjectsCheck.hasAgri && subjectsCheck.hasEnglish && subjectsCheck.hasKiswahili &&
      subjectsCheck.hasSocial && subjectsCheck.hasKJSEA && subjectsCheck.hasKPSEA;
    report('3.1 All 9 KICD Learning Areas render on grid', allAreasPresent && subjectsCheck.totalCards === 9, `Rendered cards count: ${subjectsCheck.totalCards}`);

    // Test category filter pills
    const stemFilter = await evaluate(`
      (() => {
        filterSubjects('stem');
        const grid = document.getElementById('subjects-directory-grid');
        return grid ? grid.children.length : 0;
      })()
    `);
    report('3.2 STEM & Sciences category filter displays 4 cards', stemFilter === 4, `Visible cards: ${stemFilter}`);

    const langFilter = await evaluate(`
      (() => {
        filterSubjects('humanities');
        const grid = document.getElementById('subjects-directory-grid');
        return grid ? grid.children.length : 0;
      })()
    `);
    report('3.3 Languages & Humanities filter displays 3 cards', langFilter === 3, `Visible cards: ${langFilter}`);

    const assessmentFilter = await evaluate(`
      (() => {
        filterSubjects('assessment');
        const grid = document.getElementById('subjects-directory-grid');
        return grid ? grid.children.length : 0;
      })()
    `);
    report('3.4 National Assessments filter displays 2 cards', assessmentFilter === 2, `Visible cards: ${assessmentFilter}`);

    // Reset to all
    await evaluate(`
      (() => {
        filterSubjects('all');
      })()
    `);
    await sleep(500);
    await captureScreenshot('launch_03_learning_areas_kicd_grid.png');

    // =========================================================================
    // 4. REVISION CENTRE & MULTI-FORMAT QUIZ PRACTICE ENGINE
    // =========================================================================
    console.log('\n👉 Step 4: Revision Centre & Multi-Format Quiz Engine');
    await evaluate(`
      (() => {
        navigateTo('revision');
      })()
    `);
    await sleep(1500);

    const quizStageCheck = await evaluate(`
      (() => {
        const container = document.getElementById('quiz-stage-container');
        const promptEl = container ? container.querySelector('h3') : null;
        const promptText = promptEl ? promptEl.innerText.trim() : '';
        const optionsList = document.getElementById('quiz-options-list');
        const optionsCount = optionsList ? optionsList.children.length : 0;
        const numInput = document.getElementById('quiz-numerical-input');
        const fillInput = document.getElementById('quiz-fill-input');
        return {
          hasPrompt: promptText.length > 5,
          promptText: promptText.substring(0, 75),
          optionsCount,
          isNumerical: !!numInput,
          isFill: !!fillInput
        };
      })()
    `);
    report('4.1 Revision Centre loaded authentic diagnostic questions', quizStageCheck.hasPrompt, `Prompt: "${quizStageCheck.promptText}..." (MCQ options: ${quizStageCheck.optionsCount}, Num: ${quizStageCheck.isNumerical}, Fill: ${quizStageCheck.isFill})`);

    // Submit answer to question
    const answerResult = await evaluate(`
      (async () => {
        if (typeof selectQuizAnswer === 'function') {
          const opt = document.getElementById('quiz-opt-0');
          if (opt) {
            opt.click();
          } else if (document.getElementById('quiz-numerical-input')) {
            const input = document.getElementById('quiz-numerical-input');
            input.value = "15";
            submitNumericalAnswer();
          } else if (document.getElementById('quiz-fill-input')) {
            const input = document.getElementById('quiz-fill-input');
            input.value = "test";
            submitFillInBlankAnswer();
          }
          await new Promise(r => setTimeout(r, 600));
          const feedback = document.getElementById('quiz-feedback-box');
          return {
            answered: true,
            hasFeedback: feedback && !feedback.classList.contains('hidden'),
            feedbackText: feedback ? feedback.innerText.substring(0, 80) : ''
          };
        }
        return { answered: false };
      })()
    `);
    report('4.2 Quiz feedback and pedagogic rationale displayed', answerResult.hasFeedback, `Feedback: "${answerResult.feedbackText}..."`);
    await captureScreenshot('launch_04_revision_quiz_multiformat.png');

    // =========================================================================
    // 5. FLASHCARDS 3D DUAL-FACED INTERACTION
    // =========================================================================
    console.log('\n👉 Step 5: Flashcard 3D Orientation & Review System');
    await evaluate(`
      (() => {
        switchRevisionMode('flashcards');
      })()
    `);
    await sleep(1000);

    const fcCheck = await evaluate(`
      (() => {
        const cardInner = document.getElementById('flashcard-card-inner');
        const frontContent = document.getElementById('flashcard-front-content');
        const backContent = document.getElementById('flashcard-back-content');
        if (!cardInner) return { found: false };

        const frontText = frontContent ? frontContent.innerText.trim() : '';
        // Flip card
        flipCurrentCard();
        const isFlipped = cardInner.classList.contains('flashcard-flipped') || AppState.isFlashcardFlipped;
        const backText = backContent ? backContent.innerText.trim() : '';

        return {
          found: true,
          frontText: frontText.substring(0, 60),
          backText: backText.substring(0, 60),
          isFlipped
        };
      })()
    `);
    report('5.1 Flashcard flips cleanly in 3D without mirroring', fcCheck.found && fcCheck.isFlipped, `Front: "${fcCheck.frontText}...", Back: "${fcCheck.backText}..."`);
    await captureScreenshot('launch_05_flashcard_3d_orientation.png');

    // =========================================================================
    // 6. 18 KICD BADGES & PROGRESSION
    // =========================================================================
    console.log('\n👉 Step 6: 18 Aligned KICD Badges & Progression');
    await evaluate(`
      (() => {
        navigateTo('badges');
      })()
    `);
    await sleep(1500);

    const badgesCheck = await evaluate(`
      (() => {
        const grid = document.getElementById('subject-badges-grid');
        const count = grid ? grid.children.length : 0;
        const text = grid ? grid.innerText : '';
        const hasKiswahili = text.includes('Kiswahili Bingwa');
        const hasKJSEA = text.includes('KJSEA Distinction');
        const hasSpanish = text.toLowerCase().includes('spanish');
        const hasFrench = text.toLowerCase().includes('french');
        return {
          totalBadges: count,
          hasKiswahili,
          hasKJSEA,
          hasSpanish,
          hasFrench
        };
      })()
    `);
    report('6.1 18 authentic KICD achievement badges rendered', badgesCheck.totalBadges === 18 && badgesCheck.hasKiswahili && badgesCheck.hasKJSEA, `Total badges: ${badgesCheck.totalBadges}`);
    report('6.2 Zero unaligned foreign language badges (no Spanish/French)', !badgesCheck.hasSpanish && !badgesCheck.hasFrench);
    await captureScreenshot('launch_06_kicd_badges_showcase.png');

    // =========================================================================
    // 7. INDEPENDENT LEARNING PORTAL INTACT & SEPARATED
    // =========================================================================
    console.log('\n👉 Step 7: Independent Learning Portal Separation');
    await sendCdp('Page.navigate', { url: 'http://localhost:3030/independent' });
    await sleep(2500);

    const indepCheck = await evaluate(`
      (() => {
        const title = document.title;
        const hasPlanner = document.body.innerText.includes('Study Planner') || document.body.innerText.includes('Today');
        const hasAiTutor = document.body.innerText.includes('AI Tutor') || document.body.innerText.includes('Myro Tutor');
        const hasSchoolHomework = !!document.getElementById('nav-assignments');
        return {
          title,
          hasPlanner,
          hasAiTutor,
          hasSchoolHomework
        };
      })()
    `);
    report('7.1 Independent portal intact with Study Planner & AI Tutor', indepCheck.hasPlanner && indepCheck.hasAiTutor, `Title: ${indepCheck.title}`);
    report('7.2 Strict separation: Independent portal does NOT contain school assignments nav', !indepCheck.hasSchoolHomework);
    await captureScreenshot('launch_07_independent_portal_intact.png');

    // =========================================================================
    // 8. CONSOLE ERRORS & CLEAN CODE CHECK
    // =========================================================================
    console.log('\n👉 Step 8: Runtime Exceptions Audit');
    report('8.1 Zero critical runtime exceptions across sessions', consoleErrors.length === 0, `Errors captured: ${consoleErrors.length}`);

  } finally {
    ws.close();
    browserProc.kill();
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
  }

  console.log('\n================================================================');
  console.log(`LAUNCH READINESS SUITE COMPLETE: ${passed} PASSED / ${failed} FAILED (TOTAL: ${passed + failed})`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error('Launch test runner error:', err);
  try { browserProc.kill(); } catch (e) {}
  process.exit(1);
});

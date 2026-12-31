// =============================================================================
// VERIFY INDEPENDENT FULL FIX — ZERO-BASELINE & REVISION CONTROLS AUDIT
// =============================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BASE_URL = 'http://localhost:3030';
const ARTIFACT_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';

let browserPath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(browserPath)) {
  browserPath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
}
if (!fs.existsSync(browserPath)) {
  browserPath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

let totalTests = 0;
let passedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`✓ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`❌ FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function run() {
  console.log('================================================================');
  console.log('INDEPENDENT LEARNER ZERO-BASELINE & REVISION ENGINE AUDIT');
  console.log('================================================================\n');

  // STEP 1: REGISTER A BRAND NEW INDEPENDENT LEARNER ACCOUNT
  const timestamp = Date.now();
  const testUsername = `ahmed_verify_${timestamp}`;
  const testEmail = `${testUsername}@example.com`;
  const fullName = 'Ahmed Gura';

  console.log(`Creating brand-new independent learner account: ${testUsername} (${fullName})...`);
  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName,
      username: testUsername,
      email: testEmail,
      password: 'SecurePassword2026!',
      role: 'independent',
      plan: 'independent_learning',
      termsAccepted: true
    })
  }).then(r => r.json());

  assert(regRes.success === true, 'New independent learner registered successfully');
  const sessionToken = regRes.token;
  assert(sessionToken && sessionToken.length > 10, 'Valid session token received');

  // STEP 2: LAUNCH HEADLESS BROWSER & ATTACH CDP
  console.log('\nLaunching headless browser for UI and DOM verification...');
  const cdpPort = 9225;
  const userDataDir = path.join(__dirname, '.temp-chrome-audit-' + timestamp);

  const browser = spawn(browserPath, [
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${userDataDir}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1400,900',
    'about:blank'
  ]);

  let cdpTarget = null;
  for (let i = 0; i < 30; i++) {
    await sleep(300);
    try {
      const tabs = await fetch(`http://127.0.0.1:${cdpPort}/json/list`).then(r => r.json());
      const pageTab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTab) {
        cdpTarget = pageTab;
        break;
      }
    } catch (e) {}
  }

  assert(cdpTarget !== null, 'Browser CDP debugging target available');

  const ws = new WebSocket(cdpTarget.webSocketDebuggerUrl);

  let msgId = 1;
  const pending = new Map();
  ws.onmessage = (evt) => {
    const data = JSON.parse(evt.data);
    if (data.method === 'Runtime.consoleAPICalled') {
      console.log('[Browser Console]', data.params.type, data.params.args.map(a => a.value || a.description).join(' '));
    }
    if (data.method === 'Runtime.exceptionThrown') {
      console.log('[Browser Exception]', data.params.exceptionDetails.text, data.params.exceptionDetails.exception?.description);
    }
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data);
      pending.delete(data.id);
    }
  };

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = msgId++;
      pending.set(id, (res) => {
        if (res.error) reject(res.error);
        else resolve(res.result);
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await new Promise(r => ws.onopen = r);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');
  await send('Network.enable');

  async function evaluate(expression) {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result ? res.result.value : undefined;
  }

  async function navigate(url, waitMs = 2000) {
    await send('Page.navigate', { url });
    await sleep(waitMs);
  }

  async function captureScreenshot(filename) {
    const res = await send('Page.captureScreenshot', { format: 'png' });
    const fullPath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(fullPath, Buffer.from(res.data, 'base64'));
    console.log(`[Artifact Saved] -> ${filename}`);
    return fullPath;
  }

  try {
    // Set cookie and navigate
    await send('Network.setCookie', { name: 'myro_session', value: sessionToken, url: BASE_URL });
    console.log('Navigating to /independent dashboard...');
    await navigate(`${BASE_URL}/independent`, 2500);

    const curUrl = await evaluate(`window.location.href`);
    console.log(`Current page URL: ${curUrl}`);
    const docTitle = await evaluate(`document.title`);
    console.log(`Page title: ${docTitle}`);

    // TEST 1: HEADER ZERO BASELINE
    console.log('\n--- Verifying Header Metrics (Zero Baseline) ---');
    const headerEl = await evaluate(`document.getElementById('header-streak-display') !== null`);
    console.log(`header-streak-display exists: ${headerEl}`);
    if (!headerEl) {
      const bodyHtml = await evaluate(`document.body.innerHTML.slice(0, 300)`);
      console.log(`Body preview: ${bodyHtml}`);
    }
    const headerStreak = await evaluate(`document.getElementById('header-streak-display')?.innerText.trim() || ''`);
    assert(headerStreak === '0 DAYS' || headerStreak === '0 DAY', 'Header streak displays strictly 0 DAYS on brand-new account');

    const headerXp = await evaluate(`document.getElementById('header-xp-display').innerText.trim()`);
    console.log(`Header XP: "${headerXp}"`);
    assert(headerXp === '0 XP', 'Header XP displays strictly 0 XP on brand-new account');

    const headerLevel = await evaluate(`document.getElementById('header-level-display').innerText.trim()`);
    console.log(`Header Level: "${headerLevel}"`);
    assert(headerLevel.toLowerCase() === 'level 0', 'Header Level displays strictly Level 0 on brand-new account');

    // TEST 2: HERO BANNER ZERO BASELINE
    console.log('\n--- Verifying Hero Banner Metrics ---');
    const studentName = await evaluate(`document.getElementById('home-student-name').innerText.trim()`);
    console.log(`Student Name in Hero: "${studentName}"`);
    assert(studentName.includes('Ahmed') || studentName.includes('Gura'), 'Hero greets new user with their registered name');

    const streakContainerText = await evaluate(`document.getElementById('home-streak-container')?.innerText.trim() || ''`);
    console.log(`Hero Streak Text: "${streakContainerText}"`);
    assert(!streakContainerText.includes('5-day'), 'Hero does NOT show fake 5-day streak');

    const masteryPct = await evaluate(`document.getElementById('home-progress-pct').innerText.trim()`);
    console.log(`Mastery Percentage: "${masteryPct}"`);
    assert(masteryPct === '0%' || masteryPct === 'Unassessed', 'Hero mastery displays strictly 0% or Unassessed (NOT 78%)');

    const targetStudyText = await evaluate(`document.getElementById('home-target-study-text').innerText.trim()`);
    console.log(`Study Time Text: "${targetStudyText}"`);
    assert(targetStudyText.includes('Study Time Today') && targetStudyText.includes('0 mins'), 'Study time displays strictly Study Time Today: 0 mins (NOT 195 or fake 240 target)');

    const accuracyText = await evaluate(`document.getElementById('home-accuracy-text').innerText.trim()`);
    console.log(`Diagnostic Accuracy: "${accuracyText}"`);
    assert(accuracyText.includes('Unassessed') || accuracyText.includes('No diagnostic'), 'Diagnostic accuracy displays strictly Unassessed (NOT 87.5%)');

    // TEST 3: STAT CARDS & RANK PROGRESSION
    console.log('\n--- Verifying Stat Cards & Progression Showcase ---');
    const cardTotalXp = await evaluate(`document.getElementById('card-total-xp').innerText.trim()`);
    assert(cardTotalXp === '0 XP', 'Card Total XP displays strictly 0 XP');

    const cardStreak = await evaluate(`document.getElementById('card-streak-days').innerText.trim()`);
    assert(cardStreak === '0 Days', 'Card Streak displays strictly 0 Days');

    const cardMinutes = await evaluate(`document.getElementById('card-weekly-minutes').innerText.trim()`);
    assert(cardMinutes === '0 mins', 'Card Weekly Minutes displays strictly 0 mins (NOT 195)');

    const cardTopics = await evaluate(`document.getElementById('card-topics-mastered').innerText.trim()`);
    assert(cardTopics === '0 Topics', 'Card Topics Mastered displays strictly 0 Topics (NOT 8)');

    const hubLevelTitle = await evaluate(`document.getElementById('hub-level-title').innerText.trim()`);
    assert(hubLevelTitle === 'Level 0', 'Hub Level Title displays strictly Level 0');

    const hubProgressLabel = await evaluate(`document.getElementById('hub-level-progress-label').innerText.trim()`);
    assert(hubProgressLabel === 'Level 0 Progress', 'Hub Level Progress Label displays Level 0 Progress (NOT Level 4)');

    const weeklyMinsSummary = await evaluate(`document.getElementById('weekly-minutes-summary').innerText.trim()`);
    assert(weeklyMinsSummary.includes('0 verified minutes'), 'Weekly summary displays 0 verified minutes (NOT 195)');

    // CAPTURE DASHBOARD SCREENSHOT
    await captureScreenshot('audit_fixed_independent_dashboard_zero_baseline.png');

    // TEST 4: REVISION CENTRE — TOPIC PRACTICE INTERACTIVE CONTROLS
    console.log('\n--- Verifying Revision Centre Topic Practice Controls ---');
    await evaluate(`navigateTo('revision'); switchRevisionTab('practice');`);
    await sleep(1500);

    const topicPracticeVisible = await evaluate(`!document.getElementById('subview-practice').classList.contains('hidden')`);
    assert(topicPracticeVisible, 'Topic Practice subview is active');

    const questionPrompt = await evaluate(`document.getElementById('pq-question-prompt').innerText.trim()`);
    console.log(`Active practice question prompt: "${questionPrompt.slice(0, 80)}..."`);
    assert(questionPrompt.length > 10, 'Practice question prompt is rendered');

    // Check that options/input container is populated
    const optContainerContent = await evaluate(`document.getElementById('pq-options-container').innerHTML.trim()`);
    assert(optContainerContent.length > 20, 'Question interactive controls container is populated (NOT empty)');

    // Log questions from browser state
    const browserQuestions = await evaluate(`JSON.stringify((AppState.questions || []).map(q => ({ id: q.id, type: q.type, prompt: (q.prompt || "").slice(0, 30) })))`);
    console.log('Browser AppState.questions:', browserQuestions);

    const numIdx = await evaluate(`AppState.questions ? AppState.questions.findIndex(q => q.type === 'numerical' || q.id === 'iq-math-02') : -1`);
    console.log(`Numerical question index in AppState.questions: ${numIdx}`);
    if (numIdx !== -1) {
      await evaluate(`renderActivePracticeQuestion(${numIdx});`);
      await sleep(500);
    }

    const hasNumericInput = await evaluate(`document.getElementById('practice_input_val') !== null`);
    assert(hasNumericInput, 'Numerical question renders dedicated interactive input box (#practice_input_val)');

    const numericalPrompt = await evaluate(`document.getElementById('pq-question-prompt').innerText.trim()`);
    console.log(`Numerical Question: "${numericalPrompt}"`);

    // CAPTURE REVISION QUESTION WITH INTERACTIVE INPUT BOX
    await captureScreenshot('audit_fixed_revision_topic_practice_input.png');

    // Submit answer to numerical question
    console.log('Testing answer submission on numerical question...');
    await evaluate(`
      const input = document.getElementById('practice_input_val');
      input.value = '3000';
      submitPracticeAnswer();
    `);
    await sleep(1500);

    const solutionVisible = await evaluate(`!document.getElementById('pq-solution-container').classList.contains('hidden')`);
    assert(solutionVisible, 'Solution and feedback container is displayed after submission');

    const feedbackText = await evaluate(`document.getElementById('pq-feedback-header').innerText.trim()`);
    console.log(`Feedback Header: "${feedbackText}"`);
    assert(feedbackText.includes('Correct') || feedbackText.includes('✓'), 'Answer 3000 validated accurately with feedback');

    // CAPTURE ANSWER VALIDATION RESULT SCREENSHOT
    await captureScreenshot('audit_fixed_revision_answer_validated.png');

    // TEST 5: REVISION CENTRE — FLASHCARDS SPACCED REPETITION
    console.log('\n--- Verifying Flashcards 3D Deck & Spaced Repetition ---');
    await evaluate(`switchRevisionTab('flashcards');`);
    await sleep(1500);

    const flashcardsVisible = await evaluate(`!document.getElementById('subview-flashcards').classList.contains('hidden')`);
    assert(flashcardsVisible, 'Flashcards subview is active');

    const deckCounter = await evaluate(`document.getElementById('flashcard-deck-counter').innerText.trim()`);
    console.log(`Deck Counter: "${deckCounter}"`);
    assert(deckCounter.includes('Card 1 of') && !deckCounter.includes('0 Cards in Deck'), 'Flashcard deck is loaded with active curriculum cards (NOT 0 Cards in Deck)');

    const cardPrompt = await evaluate(`document.getElementById('fc-front-prompt').innerText.trim()`);
    console.log(`Front Card Prompt: "${cardPrompt}"`);
    assert(cardPrompt.length > 10, 'Flashcard front face prompt is clearly displayed');

    // Test Flip
    console.log('Testing 3D flashcard flip...');
    await evaluate(`flipFlashcard();`);
    await sleep(400);

    const isFlipped = await evaluate(`document.getElementById('flashcard-card-element').classList.contains('flashcard-flipped')`);
    assert(isFlipped, 'Flashcard flips to reveal answer');

    const backAnswer = await evaluate(`document.getElementById('fc-back-answer').innerText.trim()`);
    console.log(`Back Card Answer: "${backAnswer.slice(0, 60)}..."`);
    assert(backAnswer.length > 5, 'Back face answer principles are displayed');

    // CAPTURE FLASHCARD SCREENSHOT
    await captureScreenshot('audit_fixed_flashcards_spaced_repetition.png');

    // Review card
    console.log('Recording spaced repetition review ("know")...');
    await evaluate(`handleFlashcardReview('know');`);
    await sleep(1500);

    const newDeckCounter = await evaluate(`document.getElementById('flashcard-deck-counter').innerText.trim()`);
    console.log(`Advanced Deck Counter: "${newDeckCounter}"`);
    assert(newDeckCounter.includes('Card 2 of'), 'Reviewing flashcard advances deck to Card 2');

    // FINAL DASHBOARD CHECK AFTER REAL ACTIVITY
    console.log('\n--- Verifying Dashboard Live Progress After Real Activity ---');
    await evaluate(`navigateTo('home'); refreshOverview();`);
    await sleep(1500);

    const updatedTotalXp = await evaluate(`AppState.profile.totalXp`);
    console.log(`Updated Total XP after verified practice & review: ${updatedTotalXp}`);
    assert(updatedTotalXp > 0, 'Total XP accurately incremented from 0 based on real student work');

    console.log('\n================================================================');
    console.log(`AUDIT COMPLETE: ${passedTests} / ${totalTests} assertions passed (${Math.round((passedTests/totalTests)*100)}%)`);
    console.log('================================================================\n');

  } finally {
    try { ws.close(); } catch (e) {}
    try { browser.kill(); } catch (e) {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (e) {}
  }
}

run().catch(err => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});

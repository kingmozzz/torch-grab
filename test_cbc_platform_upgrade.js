// test_cbc_platform_upgrade.js
// Comprehensive End-to-End Automated Verification for CBC Platform Upgrade
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const QuestionsBank = require('./questions_bank.js');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9297;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_cbc_test_' + Math.floor(Math.random() * 100000));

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
console.log('MYRO — KENYAN CBC CURRICULUM & PLATFORM RELIABILITY UPGRADE SUITE');
console.log('End-to-End Visual Verification & User Journey Test Runner');
console.log('================================================================');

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
  throw new Error('Failed to connect to browser CDP endpoint');
}

async function run() {
  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`✓ PASS: ${message}`);
    } else {
      console.error(`✗ FAIL: ${message}`);
    }
  }

  // ---------------------------------------------------------------------------
  // STEP 1: VERIFY BACKEND CURRICULUM ENDPOINTS ACROSS CBC STAGES
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 1: Testing Curriculum Endpoints & Stage Filtering ---');
  
  // A. Curriculum Spec & Stages
  const specRes = await fetch(`${BASE_URL}/api/curriculum/spec`).then(r => r.json());
  assert(specRes.success && specRes.stages && specRes.stages['junior-school'], 'GET /api/curriculum/spec returns KICD education stages');
  
  // B. Pre-Primary (PP1)
  const pp1Res = await fetch(`${BASE_URL}/api/curriculum/learning-areas?grade=PP1`).then(r => r.json());
  assert(pp1Res.success && pp1Res.learningAreas.length >= 4, 'GET /api/curriculum/learning-areas?grade=PP1 returns pre-primary areas');
  const pp1Names = pp1Res.learningAreas.map(a => a.name);
  assert(pp1Names.includes('Language Activities') && pp1Names.includes('Mathematical Activities'), 'PP1 contains Language and Mathematical activities');

  // C. Lower Primary (Grade 2)
  const lpRes = await fetch(`${BASE_URL}/api/curriculum/learning-areas?grade=Grade%202`).then(r => r.json());
  assert(lpRes.success && lpRes.learningAreas.length >= 6, 'Lower Primary (Grade 2) returns foundational learning areas');

  // D. Upper Primary (Grade 5)
  const upRes = await fetch(`${BASE_URL}/api/curriculum/learning-areas?grade=Grade%205`).then(r => r.json());
  assert(upRes.success && upRes.learningAreas.length >= 7, 'Upper Primary (Grade 5) returns upper primary areas (Science & Tech, Social, Agriculture)');

  // E. Junior School (Grade 8)
  const jsRes = await fetch(`${BASE_URL}/api/curriculum/learning-areas?grade=Grade%208`).then(r => r.json());
  assert(jsRes.success && jsRes.learningAreas.length === 9, 'Junior School (Grade 8) returns exact 9 CBC core learning areas');
  const jsIds = jsRes.learningAreas.map(a => a.id);
  assert(jsIds.includes('maths') && jsIds.includes('integrated-science') && jsIds.includes('pre-technical'), 'Junior School contains STEM and Pre-Technical subjects');
  assert(!jsIds.includes('kpsea-prep') && !jsIds.includes('kjsea-prep'), 'National Exam preps are NOT mixed into standard subject cards');

  // F. Senior School Pathway Filtering (Grade 10)
  const stemRes = await fetch(`${BASE_URL}/api/curriculum/learning-areas?grade=Grade%2010&pathway=STEM`).then(r => r.json());
  assert(stemRes.success && stemRes.learningAreas.length >= 5, 'Senior School Grade 10 STEM pathway returns STEM subjects');
  const stemNames = stemRes.learningAreas.map(a => a.name);
  assert(stemNames.includes('Advanced Mathematics') && stemNames.includes('Physics'), 'STEM pathway includes Advanced Mathematics and Physics');

  const socRes = await fetch(`${BASE_URL}/api/curriculum/learning-areas?grade=Grade%2010&pathway=Social%20Sciences`).then(r => r.json());
  assert(socRes.success && socRes.learningAreas.length >= 4, 'Senior School Grade 10 Social Sciences pathway returns Humanities subjects');
  const socNames = socRes.learningAreas.map(a => a.name);
  assert(socNames.includes('History and Citizenship') && socNames.includes('Business Studies'), 'Social Sciences pathway includes History and Business Studies');

  const artsRes = await fetch(`${BASE_URL}/api/curriculum/learning-areas?grade=Grade%2010&pathway=Arts%20%26%20Sports%20Science`).then(r => r.json());
  assert(artsRes.success && artsRes.learningAreas.length >= 3, 'Senior School Arts & Sports Science pathway returns creative areas');

  // G. Exam Preparation Modules
  const examsRes = await fetch(`${BASE_URL}/api/curriculum/exams`).then(r => r.json());
  assert(examsRes.success && examsRes.examModules.length >= 2, 'GET /api/curriculum/exams returns separate exam prep modules');
  const examIds = examsRes.examModules.map(e => e.id);
  assert(examIds.includes('kpsea-prep') && examIds.includes('kjsea-prep'), 'Includes KPSEA (Grade 6) and KJSEA (Grade 9) specifications');

  // H. Subject Detail Deep-Dive
  const sciDetail = await fetch(`${BASE_URL}/api/curriculum/subject/integrated-science`).then(r => r.json());
  assert(sciDetail.success && sciDetail.subject.strands.length >= 4, 'GET /api/curriculum/subject/integrated-science returns full strands structure');
  assert(sciDetail.subject.workedExamples && sciDetail.subject.workedExamples.length > 0, 'Subject detail includes worked examples');

  // ---------------------------------------------------------------------------
  // STEP 2: VERIFY QUESTION ENGINE MULTI-FORMAT ITEMS & VALIDATION
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 2: Testing Multi-Format Question Bank & Validation ---');
  
  const allQuestions = QuestionsBank.getQuestions({ subject: 'all', count: 'all' });
  assert(allQuestions.length >= 34, `Questions bank pool has 34+ items (actual: ${allQuestions.length})`);

  // Multi-select validation
  const multiQ = QuestionsBank.getQuestions({ type: 'multi-select', count: 'all' })[0];
  assert(multiQ !== undefined, 'Questions bank contains multi-select question items');
  if (multiQ) {
    const correctAns = multiQ.correctIndices || multiQ.correctAnswers;
    const validMulti = QuestionsBank.validateAnswer(multiQ, correctAns);
    assert(validMulti.isCorrect, 'Multi-select answer validation passes for correct choices');
    const wrongMulti = QuestionsBank.validateAnswer(multiQ, [correctAns[0]]);
    assert(!wrongMulti.isCorrect, 'Multi-select answer validation rejects incomplete choices');
  }

  // Matching validation
  const matchQ = QuestionsBank.getQuestions({ type: 'matching', count: 'all' })[0];
  assert(matchQ !== undefined, 'Questions bank contains matching question items');
  if (matchQ) {
    const matchAns = {};
    (matchQ.pairs || []).forEach(p => { matchAns[p.key] = p.val; });
    const validMatch = QuestionsBank.validateAnswer(matchQ, matchAns);
    assert(validMatch.isCorrect, 'Matching answer validation passes for correct mapping');
  }

  // Ordering validation
  const orderQ = QuestionsBank.getQuestions({ type: 'ordering', count: 'all' })[0];
  assert(orderQ !== undefined, 'Questions bank contains ordering question items');
  if (orderQ) {
    const validOrder = QuestionsBank.validateAnswer(orderQ, orderQ.correctOrder || orderQ.correctAnswer);
    assert(validOrder.isCorrect, 'Ordering answer validation passes for correct sequence');
  }

  // Short answer validation
  const shortQ = QuestionsBank.getQuestions({ type: 'short-answer', count: 'all' })[0];
  assert(shortQ !== undefined, 'Questions bank contains short-answer question items');
  if (shortQ) {
    const validShort = QuestionsBank.validateAnswer(shortQ, shortQ.correctAnswer);
    assert(validShort.isCorrect, 'Short-answer validation passes with case/trim tolerance');
  }

  // Written question rubric
  const writtenQ = QuestionsBank.getQuestions({ type: 'written', count: 'all' })[0];
  assert(writtenQ !== undefined && writtenQ.rubric !== undefined, 'Questions bank contains written inquiry questions with KNEC rubric');

  // ---------------------------------------------------------------------------
  // STEP 3: VERIFY FLASHCARDS SRS SPACED REPETITION ENDPOINT
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 3: Testing Flashcards SRS Intervals ---');
  
  // Login as demo student to test flashcard review
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'student', password: 'student123' })
  }).then(r => r.json());
  assert(loginRes.success && loginRes.token, 'Student authentication succeeds');
  const studentToken = loginRes.token;

  // Rate flashcard as Easy (7d)
  const fcRevRes = await fetch(`${BASE_URL}/api/flashcards/review`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + studentToken
    },
    body: JSON.stringify({
      cardId: 'fc-srs-test-1',
      rating: 4,
      subject: 'Integrated Science',
      front: 'What is the function of the vacuum in a thermos flask?',
      back: 'Prevents conduction and convection heat loss.'
    })
  }).then(r => r.json());
  assert(fcRevRes.success && fcRevRes.card.intervalDays === 7, 'SRS rating 4 (Easy) schedules next review interval to 7 days');

  // Rate flashcard as Hard (2d)
  const fcRevHard = await fetch(`${BASE_URL}/api/flashcards/review`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + studentToken
    },
    body: JSON.stringify({
      cardId: 'fc-srs-test-2',
      rating: 2,
      subject: 'Mathematics',
      front: 'State the Pythagorean theorem formula.',
      back: 'a^2 + b^2 = c^2 for a right-angled triangle.'
    })
  }).then(r => r.json());
  assert(fcRevHard.success && fcRevHard.card.intervalDays === 2, 'SRS rating 2 (Hard) schedules next review interval to 2 days');

  // ---------------------------------------------------------------------------
  // STEP 4: VERIFY CLEAN ACCOUNT STARTING STATE
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 4: Testing Clean Account Initialization ---');
  const cleanUsername = 'clean_cbc_' + Date.now();
  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: cleanUsername,
      email: `${cleanUsername}@example.ke`,
      password: 'password123',
      firstName: 'Amina',
      lastName: 'Mwangi',
      fullName: 'Amina Mwangi',
      grade: 'Grade 8',
      curriculum: 'Kenyan CBC',
      learningOption: 'school',
      termsAccepted: true
    })
  }).then(r => r.json());
  assert(regRes.success, `Clean student registration succeeded for ${cleanUsername}`);

  // Fetch clean student profile overview
  const cleanProfileRes = await fetch(`${BASE_URL}/api/student/dashboard`, {
    headers: { 'Authorization': 'Bearer ' + regRes.token }
  }).then(r => r.json());

  const cleanXp = cleanProfileRes.totalXp !== undefined ? cleanProfileRes.totalXp : cleanProfileRes.xp || 0;
  const cleanStreak = cleanProfileRes.streakDays || 0;
  const cleanBadges = cleanProfileRes.unlockedBadges || [];
  assert(cleanXp === 0, `Clean account starts with exactly 0 XP (actual: ${cleanXp})`);
  assert(cleanStreak === 0, `Clean account starts with 0 day streak (actual: ${cleanStreak})`);
  assert(cleanBadges.length === 0, `Clean account starts with 0 unlocked badges (actual: ${cleanBadges.length})`);

  // ---------------------------------------------------------------------------
  // STEP 5: BROWSER AUTOMATION VIA CDP
  // ---------------------------------------------------------------------------
  console.log('\n--- Step 5: Launching Headless Browser for Visual & Journey Auditing ---');

  const browserProc = spawn(edgePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1540,1100',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    `${BASE_URL}/`
  ]);

  try {
    const wsUrl = await getPageWsUrl();
    console.log('CDP connected to browser:', wsUrl);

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

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (res.exceptionDetails) {
        const desc = res.exceptionDetails.exception?.description || res.exceptionDetails.text;
        console.error('CDP Evaluate Exception Detail:', desc || res.exceptionDetails);
        throw new Error(desc || res.exceptionDetails.text || 'Evaluation failed');
      }
      return res.result ? res.result.value : undefined;
    }

    async function navigate(url, waitMs = 1500) {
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

    // JOURNEY A: CLEAN STUDENT PORTAL & HONEST STARTING PROGRESS
    console.log('\nChecking Clean Student Portal & Honest Progress...');
    await send('Network.enable');
    await send('Network.setCookie', {
      name: 'myro_session',
      value: regRes.token,
      url: BASE_URL
    });

    await navigate(`${BASE_URL}/app`, 2000);
    
    // Inject clean student token into localStorage as well
    await evaluate(`
      localStorage.setItem('myro_session_token', '${regRes.token}');
      localStorage.setItem('myro_user', JSON.stringify({
        username: '${cleanUsername}',
        displayName: 'Amina Mwangi',
        role: 'student',
        grade: 'Grade 8'
      }));
    `);

    // Navigate to Subjects Directory
    await evaluate(`navigateTo('subjects');`);
    await sleep(1000);

    const subjectCardsCount = await evaluate(`document.querySelectorAll('.subject-dir-card').length`);
    assert(subjectCardsCount >= 8, `Rendered ${subjectCardsCount} curriculum subject cards`);

    const honestStartCheck = await evaluate(`
      (() => {
        const text = document.getElementById('subjects-directory-grid')?.innerText || '';
        return text.includes('0%') || text.includes('Start learning');
      })()
    `);
    assert(honestStartCheck, 'Subject cards display honest starting state (0% • Start learning) for new student');

    await captureScreenshot('cbc_test_1_clean_student_honest_progress.png');

    // JOURNEY B: DEDICATED SUBJECT DETAIL PAGE & STRANDS ACCORDION
    console.log('\nChecking Dedicated Subject Detail Deep-Dive...');
    await evaluate(`openDedicatedSubjectPage('integrated-science');`);
    await sleep(1500);

    const isSubjectDetailVisible = await evaluate(`!document.getElementById('view-subject-detail')?.classList.contains('hidden')`);
    assert(isSubjectDetailVisible, 'Dedicated Subject Detail view (#view-subject-detail) opened successfully');

    const detailTitle = await evaluate(`document.getElementById('detail-subject-title')?.innerText`);
    assert(detailTitle && detailTitle.includes('Integrated Science'), `Subject Detail displays correct title: ${detailTitle}`);

    const strandsRendered = await evaluate(`document.querySelectorAll('#sub-detail-pane-strands > div').length`);
    assert(strandsRendered >= 4, `Rendered ${strandsRendered} curriculum strands with outcomes`);

    // Switch to Worked Examples Tab
    await evaluate(`switchSubjectDetailTab('examples');`);
    await sleep(800);
    const examplesRendered = await evaluate(`document.querySelectorAll('#sub-detail-pane-examples > div').length`);
    assert(examplesRendered >= 1, `Worked Examples tab renders step-by-step problem walkthroughs (${examplesRendered} items)`);

    await captureScreenshot('cbc_test_2_dedicated_subject_detail_strands.png');

    // JOURNEY C: FLASHCARDS 3D FLIP & SRS RATING
    console.log('\nChecking Flashcards SRS Interaction & Keyboard Shortcuts...');
    await evaluate(`
      navigateTo('revision');
      switchRevisionMode('flashcards');
    `);
    await sleep(1200);

    const isFlashcardVisible = await evaluate(`!document.getElementById('revision-mode-flashcards')?.classList.contains('hidden')`);
    assert(isFlashcardVisible, 'Flashcards Revision view opened');

    // Flip card
    await evaluate(`flipCurrentCard();`);
    await sleep(600);
    const isFlipped = await evaluate(`document.getElementById('flashcard-card-inner')?.classList.contains('flashcard-flipped')`);
    assert(isFlipped, 'Flashcard performed 3D dual-face flip');

    // Check SRS buttons exist
    const srsButtonsExist = await evaluate(`
      document.getElementById('fc-rate-1') !== null &&
      document.getElementById('fc-rate-2') !== null &&
      document.getElementById('fc-rate-3') !== null &&
      document.getElementById('fc-rate-4') !== null
    `);
    assert(srsButtonsExist, 'Flashcard action bar contains all 4 SRS Leitner rating buttons [1-4]');

    // Click Easy [4]
    await evaluate(`rateFlashcardSRS(4);`);
    await sleep(1000);

    await captureScreenshot('cbc_test_3_flashcards_srs_rating.png');

    // JOURNEY D: TEACHER PORTAL 9 NAVIGATION ITEMS & SUB-TABS
    console.log('\nChecking Teacher Portal 9 Navigation Items & Question Bank Subtabs...');
    const teacherLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'teacher', password: 'teacher123' })
    }).then(r => r.json());

    await send('Network.setCookie', {
      name: 'myro_session',
      value: teacherLogin.token,
      url: BASE_URL
    });

    await navigate(`${BASE_URL}/teacher#overview`, 2000);
    await evaluate(`
      localStorage.setItem('myro_session_token', '${teacherLogin.token}');
      localStorage.setItem('myro_user', JSON.stringify({
        username: 'teacher',
        displayName: 'Teacher Grace Kariuki',
        role: 'teacher',
        school: 'Greenwood Academy'
      }));
    `);

    const teacherNavItems = await evaluate(`
      Array.from(document.querySelectorAll('#sidebar nav a')).map(a => a.innerText.trim().split('\\n')[0])
    `);
    console.log('Teacher Sidebar Items:', teacherNavItems);
    assert(teacherNavItems.length === 9, `Teacher sidebar contains exactly 9 items (actual: ${teacherNavItems.length})`);
    assert(teacherNavItems.includes('Quizzes & Assessments'), 'Sidebar contains Quizzes & Assessments');
    assert(teacherNavItems.includes('Progress & Reports'), 'Sidebar contains Progress & Reports');

    // Navigate to Quizzes & Assessments -> CBC Question Bank
    await evaluate(`navigateTo('question-bank');`);
    await sleep(1500);

    const qbVisible = await evaluate(`!document.getElementById('view-question-bank')?.classList.contains('hidden')`);
    assert(qbVisible, 'Question Bank view accessible from Quizzes & Assessments sub-tabs');

    const qbCount = await evaluate(`document.getElementById('qb-count-label')?.innerText`);
    assert(qbCount && qbCount.includes('34'), `Question Bank loads 34+ curriculum questions (label: ${qbCount})`);

    await captureScreenshot('cbc_test_4_teacher_9_nav_and_question_bank.png');

    // JOURNEY E: TEACHER PROGRESS & REPORTS (CLASS ANALYTICS)
    console.log('\nChecking Teacher Progress & Reports Sub-tabs...');
    await evaluate(`navigateTo('reports');`);
    await sleep(1200);

    const reportsVisible = await evaluate(`!document.getElementById('view-reports')?.classList.contains('hidden')`);
    assert(reportsVisible, 'Academic Reports & Broadsheets view opened');

    // Switch to Analytics sub-tab
    await evaluate(`navigateTo('analytics');`);
    await sleep(1200);

    const analyticsVisible = await evaluate(`!document.getElementById('view-analytics')?.classList.contains('hidden')`);
    assert(analyticsVisible, 'Class Analytics & Competency view accessible from Reports subtabs');

    await captureScreenshot('cbc_test_5_teacher_progress_reports_analytics.png');

    ws.close();
  } finally {
    try { browserProc.kill(); } catch (e) {}
  }

  // ---------------------------------------------------------------------------
  // FINAL TEST SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`TEST SUITE RESULTS: ${passedTests} / ${totalTests} TESTS PASSED (${Math.round((passedTests / totalTests) * 100)}%)`);
  console.log('================================================================');

  if (passedTests === totalTests) {
    console.log('🎉 ALL CBC PLATFORM UPGRADE VERIFICATIONS PASSED SUCCESSFULLY!');
    process.exit(0);
  } else {
    console.error(`❌ ${totalTests - passedTests} TESTS FAILED.`);
    process.exit(1);
  }
}

run().catch(err => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});

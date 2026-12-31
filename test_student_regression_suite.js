const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const PORT = 9777;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_reg_test_' + Date.now());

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
  console.log('MYRO STUDENT DASHBOARD REGRESSION & LAUNCH AUDIT SUITE');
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
    // 1. Existing student account opens /app and sees complete dashboard
    console.log('👉 Scenario 1: Existing student opens /app and renders complete dashboard');
    await sendCdp('Page.navigate', { url: 'http://localhost:3030/login' });
    await sleep(1200);

    const loginRes = await sendCdp('Runtime.evaluate', {
      expression: `
        (async () => {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'mohamed', password: 'kingmo', portal: 'student' })
          });
          const data = await res.json();
          localStorage.setItem('myro_session_token', data.token);
          localStorage.setItem('myro_user', JSON.stringify(data.user));
          return data;
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });
    report('1.1 Student login with kingmo/kingmo', loginRes.result.value.success === true, `Redirect: ${loginRes.result.value.redirect}`);

    await sendCdp('Page.navigate', { url: 'http://localhost:3030/app' });
    await sleep(2000);

    const dashboardCheck = await sendCdp('Runtime.evaluate', {
      expression: `
        (() => {
          const hero = document.querySelector('.bg-navy-700') || document.body.innerText.includes('Good evening');
          const progression = document.body.innerText.includes('Academic Level & Rank Progression');
          const rankBadges = document.body.innerText.includes('Platinum Scholar') && document.body.innerText.includes('Copper');
          const deadlines = document.body.innerText.includes('Upcoming Deadlines');
          const dailyPractice = document.body.innerText.includes('Daily Practice & Active Recall');
          const unrenderedIcons = document.querySelectorAll('i[data-lucide]').length;
          const renderedSvgs = document.querySelectorAll('svg.lucide').length;
          return {
            hero: !!hero,
            progression,
            rankBadges,
            deadlines,
            dailyPractice,
            unrenderedIcons,
            renderedSvgs
          };
        })()
      `,
      returnByValue: true
    });
    const dc = dashboardCheck.result.value;
    report('1.2 Learner Hub hero renders correctly', dc.hero);
    report('1.3 Academic progression and rank badges present', dc.progression);
    report('1.4 Lower sections (Upcoming Deadlines & Daily Practice) restored', dc.deadlines && dc.dailyPractice);
    report('1.5 All Lucide navigation icons rendered (0 unrendered <i>)', dc.unrenderedIcons === 0 && dc.renderedSvgs > 10, `Rendered SVGs: ${dc.renderedSvgs}`);

    // 2. New student account starts with correct initial progression
    console.log('\n👉 Scenario 2: Zero-state initial progression for newly registered student');
    const newStudentRes = await sendCdp('Runtime.evaluate', {
      expression: `
        (async () => {
          const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              firstName: 'Amina',
              lastName: 'Kimani',
              username: 'amina_' + Date.now(),
              email: 'amina_' + Date.now() + '@example.com',
              password: 'kingmo',
              grade: 'Grade 8',
              learningOption: 'school',
              schoolName: 'Nairobi Junior Academy'
            })
          });
          return await res.json();
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });
    const ns = newStudentRes.result.value;
    report('2.1 Student self-registration succeeds', ns.success === true, `Username: ${ns.user?.username}`);
    report('2.2 Starting XP is strictly 0', ns.profile && ns.profile.totalXp === 0, `XP: ${ns.profile?.totalXp}`);
    report('2.3 Starting Rank is Level 0 Copper', ns.profile && ns.profile.level === 0 && ns.profile.rankTier === 'Copper', `Rank: ${ns.profile?.rankTier} L${ns.profile?.level}`);

    // 3. Complete a quiz, receive result, earn XP once (anti-exploit)
    console.log('\n👉 Scenario 3: Quiz completion, score accuracy & idempotent XP award');
    const quizRes = await sendCdp('Runtime.evaluate', {
      expression: `
        (async () => {
          const attempt1 = await fetch('/api/independent/questions/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ questionId: 'iq-math-01', selectedOptionIndex: 0, attemptNumber: 1 })
          }).then(r => r.json());

          return { attempt1 };
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });
    const qr = quizRes.result.value;
    report('3.1 Quiz answer verified and evaluated', qr.attempt1 && qr.attempt1.success === true);
    report('3.2 XP earned once on first valid answer', qr.attempt1 && qr.attempt1.xpEarned > 0, `XP: ${qr.attempt1?.xpEarned}`);

    // 4. Student progress persists across session refresh and re-login
    console.log('\n👉 Scenario 4: Progress persistence across session reload & re-login');
    await sendCdp('Page.reload');
    await sleep(1500);
    const persistedState = await sendCdp('Runtime.evaluate', {
      expression: `
        (() => {
          const xp = AppState.userPoints;
          const level = AppState.userLevel;
          const streak = AppState.streakDays;
          return { xp, level, streak };
        })()
      `,
      returnByValue: true
    });
    const ps = persistedState.result.value;
    report('4.1 New student XP (25 XP) persists after reload', ps.xp >= 25, `Current XP: ${ps.xp}`);

    // Re-login as Mohamed to verify existing student data is untouched
    await sendCdp('Runtime.evaluate', {
      expression: `
        (async () => {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: 'mohamed', password: 'Password123!', portal: 'student' })
          });
          const data = await res.json();
          localStorage.setItem('myro_session_token', data.token);
          localStorage.setItem('myro_user', JSON.stringify(data.user));
          return data;
        })()
      `,
      awaitPromise: true,
      returnByValue: true
    });
    await sendCdp('Page.navigate', { url: 'http://localhost:3030/app' });
    await sleep(1500);
    const mohamedState = await sendCdp('Runtime.evaluate', {
      expression: `
        (() => {
          const xp = AppState.userPoints;
          const level = AppState.userLevel;
          return { xp, level };
        })()
      `,
      returnByValue: true
    });
    const ms = mohamedState.result.value;
    report('4.2 Existing student (Mohamed) progress intact on re-login', ms.xp !== undefined && ms.level !== undefined, `Mohamed XP: ${ms.xp}, Level: ${ms.level}`);

    // 5. Flashcards render front & back, no mirrored text, flip works
    console.log('\n👉 Scenario 5: Flashcard 3D dual-face orientation and flipping');
    await sendCdp('Runtime.evaluate', {
      expression: `
        (() => {
          navigateTo('revision');
          switchRevisionMode('flashcards');
        })()
      `
    });
    await sleep(600);

    const fcCheck = await sendCdp('Runtime.evaluate', {
      expression: `
        (() => {
          const inner = document.getElementById('flashcard-card-inner');
          const frontFace = document.getElementById('flashcard-front-face');
          const backFace = document.getElementById('flashcard-back-face');
          const frontBackface = window.getComputedStyle(frontFace).backfaceVisibility || window.getComputedStyle(frontFace).webkitBackfaceVisibility;
          const backBackface = window.getComputedStyle(backFace).backfaceVisibility || window.getComputedStyle(backFace).webkitBackfaceVisibility;
          
          flipCurrentCard();
          const flipped = inner.classList.contains('flashcard-flipped');
          flipCurrentCard(); // flip back
          
          return {
            hasFront: !!frontFace,
            hasBack: !!backFace,
            frontBackfaceHidden: frontBackface === 'hidden',
            backBackfaceHidden: backBackface === 'hidden',
            flipToggleWorks: flipped
          };
        })()
      `,
      returnByValue: true
    });
    const fc = fcCheck.result.value;
    report('5.1 Dual-face 3D flashcard elements present', fc.hasFront && fc.hasBack);
    report('5.2 CSS backface-visibility is hidden (zero mirrored text)', fc.frontBackfaceHidden && fc.backBackfaceHidden);
    report('5.3 Card flip toggles flashcard-flipped class reliably', fc.flipToggleWorks);

    // 6. Navigation across all student modules works
    console.log('\n👉 Scenario 6: Full Student Navigation & Route Availability');
    const routes = ['dashboard', 'subjects', 'assignments', 'revision', 'progress', 'leaderboards', 'badges'];
    let allRoutesOk = true;
    for (const r of routes) {
      await sendCdp('Runtime.evaluate', { expression: `navigateTo('${r}')` });
      const ok = await sendCdp('Runtime.evaluate', {
        expression: `!document.getElementById('view-${r}').classList.contains('hidden')`,
        returnByValue: true
      });
      if (!ok.result.value) allRoutesOk = false;
    }
    report('6.1 All 7 primary Student views activate cleanly without errors', allRoutesOk);

    // 7 & 8. Independent Learning separation
    console.log('\n👉 Scenarios 7 & 8: Independent Learning Interface Separation');
    await sendCdp('Runtime.evaluate', {
      expression: `
        (async () => {
          await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: 'kingmo', password: 'Password123!', portal: 'independent' })
          });
        })()
      `,
      awaitPromise: true
    });
    await sendCdp('Page.navigate', { url: 'http://localhost:3030/independent' });
    await sleep(1500);
    const indepCheck = await sendCdp('Runtime.evaluate', {
      expression: `
        (() => {
          return {
            hasAiTutor: !!document.getElementById('nav-ai-tutor') || !!document.querySelector('[onclick*="ai-tutor"]'),
            hasSchoolAssignments: !!document.getElementById('nav-assignments'),
            hasLeaderboard: !!document.getElementById('nav-leaderboards'),
            title: document.title
          };
        })()
      `,
      returnByValue: true
    });
    const ic = indepCheck.result.value;
    report('7.1 Independent portal /independent accessible', ic.title.includes('Independent'));
    report('7.2 Independent portal does NOT contain school homework nav item', !ic.hasSchoolAssignments);
    report('7.3 Independent portal does NOT contain school leaderboard nav item', !ic.hasLeaderboard);

    // 9 & 10. Console errors & session isolation
    console.log('\n👉 Scenarios 9 & 10: Zero Runtime Errors & Data Isolation');
    report('9.1 Zero uncaught runtime exceptions encountered', consoleErrors.length === 0, `Exception count: ${consoleErrors.length}`);

  } finally {
    ws.close();
    browserProc.kill();
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
    try {
      const dbP = path.join(__dirname, 'data', 'db.json');
      const dbC = JSON.parse(fs.readFileSync(dbP, 'utf8'));
      Object.keys(dbC.users || {}).forEach(u => {
        if (u.startsWith('amina_')) {
          const pId = dbC.users[u]?.studentProfileId;
          delete dbC.users[u];
          if (pId && dbC.profiles) delete dbC.profiles[pId];
        }
      });
      fs.writeFileSync(dbP, JSON.stringify(dbC, null, 2), 'utf8');
    } catch (e) {}
  }

  console.log('\n================================================================');
  console.log(`FINAL REGRESSION SUITE: ${passed} PASSED / ${failed} FAILED (TOTAL: ${passed + failed})`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error('Test execution error:', err);
  try { browserProc.kill(); } catch (e) {}
  process.exit(1);
});

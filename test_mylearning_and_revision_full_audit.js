const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 3030;
const BASE_URL = `http://localhost:${PORT}`;
const ARTIFACT_DIR = path.resolve('C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08');

function assert(condition, message) {
  if (!condition) {
    console.error(`✗ FAIL: ${message}`);
    throw new Error(message);
  }
  console.log(`✓ PASS: ${message}`);
}

async function request(method, path, body = null, headers = {}) {
  const url = `${BASE_URL}${path}`;
  const options = {
    method,
    headers: { 'Content-Type': 'application/json', ...headers }
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(url, options);
  let json = null;
  const text = await res.text();
  try { json = JSON.parse(text); } catch (e) { json = text; }
  return { status: res.status, headers: res.headers, data: json };
}

// Simple CDP client using Node 24 native WebSocket
class CdpSession {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 1;
    this.callbacks = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => {
      this.ws.onopen = res;
      this.ws.onerror = rej;
    });
    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.callbacks.has(msg.id)) {
        const { resolve, reject } = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    };
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      throw new Error(JSON.stringify(res.exceptionDetails));
    }
    return res.result ? res.result.value : undefined;
  }
  async captureScreenshot(filename) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(res.data, 'base64');
    const targetPath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(targetPath, buf);
    console.log(`[Artifact Saved] -> ${filename}`);
  }
  async close() {
    if (this.ws) this.ws.close();
  }
}

async function findChromeOrEdge() {
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No Chrome or Edge browser executable found');
}

async function run() {
  console.log('================================================================');
  console.log('MYRO FULL AUDIT: MY LEARNING, LEARNING AREAS & REVISION CENTRE');
  console.log('================================================================\n');

  const timestamp = Date.now();
  const indepUsername = `audit_indep_${timestamp}`;
  const testEmail = `${indepUsername}@autommyro.ke`;
  const testName = 'Fatima Omar';

  console.log(`Creating fresh independent account: ${testEmail} (${testName})...`);
  const regRes = await request('POST', '/api/auth/register', {
    displayName: testName,
    firstName: 'Fatima',
    lastName: 'Omar',
    username: indepUsername,
    email: testEmail,
    password: 'Password123!',
    grade: 'Grade 8',
    learningOption: 'independent',
    accountType: 'independent_learner',
    plan: 'independent_learning',
    parentName: 'Mary Omar',
    parentEmail: `parent_${indepUsername}@autommyro.ke`,
    parentPassword: 'Password123!',
    termsAccepted: true
  });

  assert(regRes.status === 201 || regRes.status === 200, `Registration returns success status (got ${regRes.status})`);
  const token = regRes.data.sessionToken || regRes.data.token;
  assert(!!token, 'Received valid session token');

  // Verify /api/independent/subjects returns honest zero baseline
  const subjectsApiRes = await request('GET', '/api/independent/subjects', null, {
    'Authorization': `Bearer ${token}`
  });
  assert(subjectsApiRes.status === 200, 'GET /api/independent/subjects returns 200');
  const subjects = subjectsApiRes.data.subjects;
  assert(Array.isArray(subjects) && subjects.length > 0, 'Subjects catalogue is returned');
  const nonZeroSubjects = subjects.filter(s => (s.completionPercent || 0) > 0 || (s.skillsMastered || 0) > 0);
  assert(nonZeroSubjects.length === 0, 'ALL subjects strictly report 0% completion and 0 skills mastered on brand new account');

  // Launch browser via CDP
  const browserPath = await findChromeOrEdge();
  const remotePort = 9444;
  const browserProc = spawn(browserPath, [
    `--remote-debugging-port=${remotePort}`,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1400,900',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 1500));

  let cdp = null;
  try {
    const listRes = await fetch(`http://127.0.0.1:${remotePort}/json/list`).then(r => r.json());
    const pageTarget = listRes.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
    assert(!!pageTarget, 'Browser CDP debugging target available');

    cdp = new CdpSession(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('DOM.enable');

    await cdp.send('Network.enable');
    await cdp.send('Network.setCookie', { name: 'myro_session', value: token, url: BASE_URL });

    console.log('Navigating to /independent dashboard with authenticated session cookie...');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/independent` });
    await new Promise(r => setTimeout(r, 2500));

    // Also populate localStorage for client-side API fetches
    await cdp.evaluate(`
      localStorage.setItem('myro_independent_token', '${token}');
      localStorage.setItem('myro_session_token', '${token}');
      localStorage.setItem('myro_user_role', 'independent');
    `);

    const currentUrl = await cdp.evaluate('window.location.href');
    console.log(`Current page URL: ${currentUrl}`);

    // --- AUDIT VIEW 1: MY LEARNING ZERO BASELINE ---
    console.log('\n--- Auditing My Learning View (Courses 0% & Practical Projects Ready) ---');
    await cdp.evaluate("navigateTo('mylearning')");
    await new Promise(r => setTimeout(r, 600));

    const myLearningCourses = await cdp.evaluate(`
      Array.from(document.querySelectorAll('#mylearning-courses-grid > div')).map(el => {
        const title = el.querySelector('h4')?.innerText || '';
        const badge = el.querySelector('span.uppercase')?.innerText || '';
        const pct = el.querySelector('span.font-mono')?.innerText || '';
        const barWidth = el.querySelector('.bg-teal-500')?.style?.width || '';
        const buttonText = el.querySelector('button')?.innerText || '';
        return { title, badge, pct, barWidth, buttonText };
      })
    `);

    console.log('My Learning Active Courses rendered:', myLearningCourses);
    assert(myLearningCourses.length >= 3, 'My Learning renders course cards');
    myLearningCourses.forEach((c, idx) => {
      assert(c.pct === '0%', `Course ${idx + 1} (${c.title}) displays 0% completion (NOT 50%, 43%, or 58%)`);
      assert(c.badge === 'NOT STARTED', `Course ${idx + 1} badge is "NOT STARTED" (NOT "Course in Progress")`);
      assert(c.barWidth === '0%', `Course ${idx + 1} progress bar is strictly 0% width`);
      assert(c.buttonText.includes('Start Course'), `Course ${idx + 1} action button displays "Start Course" (NOT "Continue")`);
    });

    const proj1Status = await cdp.evaluate("document.getElementById('mylearning-proj-1-status')?.innerText");
    const proj2Status = await cdp.evaluate("document.getElementById('mylearning-proj-2-status')?.innerText");
    console.log('Applied Practical Projects Statuses:', { proj1Status, proj2Status });
    assert(proj1Status.includes('Ready to Start') || proj1Status.includes('0 / 3'), 'Agriculture practical starts at Ready to Start (NOT Milestone 2 of 3)');
    assert(proj2Status.includes('Ready to Start'), 'Science simulation starts at Ready to Start (NOT In Progress)');

    await cdp.captureScreenshot('audit_verified_mylearning_zero_baseline.png');

    // --- AUDIT VIEW 2: LEARNING AREAS ZERO BASELINE ---
    console.log('\n--- Auditing Learning Areas View (Zero Demonstrated Mastery) ---');
    await cdp.evaluate("navigateTo('learningareas')");
    await new Promise(r => setTimeout(r, 600));

    const learningAreasCards = await cdp.evaluate(`
      Array.from(document.querySelectorAll('#learning-areas-cards-grid > div')).map(el => {
        const title = el.querySelector('h3')?.innerText || '';
        const score = el.querySelector('span.font-mono')?.innerText || '';
        const comp = el.querySelectorAll('strong')[1]?.innerText || '';
        return { title, score, comp };
      })
    `);

    console.log(`Learning Areas Cards Count: ${learningAreasCards.length}`);
    assert(learningAreasCards.length >= 6, 'Learning areas grid renders subjects');
    learningAreasCards.forEach(c => {
      assert(c.score.includes('0%') || c.score.includes('Not Assessed'), `Subject ${c.title} displays 0% • Not Assessed (NOT 50% Mastered)`);
      assert(c.comp.startsWith('0 /'), `Subject ${c.title} displays 0 verified competencies`);
    });

    await cdp.captureScreenshot('audit_verified_learningareas_zero_baseline.png');

    // --- AUDIT VIEW 3: REVISION CENTRE & DAILY REVIEW QUEUE ---
    console.log('\n--- Auditing Revision Centre (Daily Review Queue Populated & Interactive) ---');
    await cdp.evaluate("navigateTo('revision')");
    await new Promise(r => setTimeout(r, 600));

    const isDailyActive = await cdp.evaluate("!document.getElementById('subview-daily').classList.contains('hidden')");
    assert(isDailyActive, 'Revision Centre opens on Daily Review by default');

    const dailyItems = await cdp.evaluate(`
      Array.from(document.querySelectorAll('#daily-review-items > div')).map(el => {
        const title = el.querySelector('h4')?.innerText || '';
        const badge = el.querySelector('span.uppercase')?.innerText || '';
        const button = el.querySelector('button')?.innerText || '';
        return { title, badge, button };
      })
    `);

    console.log('Daily Review Queue Items rendered:', dailyItems);
    assert(dailyItems.length === 4, 'Daily Review Queue renders exactly 4 scheduled revision modules (NOT blank!)');
    assert(dailyItems.some(i => i.title.includes('Flashcards')), 'Flashcards module present in Daily Review queue');
    assert(dailyItems.some(i => i.title.includes('Topic Practice')), 'Topic Practice module present in Daily Review queue');
    assert(dailyItems.some(i => i.title.includes('Active Recall')), 'Active Recall module present in Daily Review queue');
    assert(dailyItems.some(i => i.title.includes('Mistake Notebook')), 'Mistake Notebook module present in Daily Review queue');

    await cdp.captureScreenshot('audit_verified_daily_review_queue.png');

    // --- AUDIT 4: FLASHCARD HARD XP (+5 XP) & IDEMPOTENCE ---
    console.log('\n--- Auditing Flashcards Hard Rating (+5 XP Award & Single-Claim Idempotence) ---');
    await cdp.evaluate("switchRevisionTab('flashcards')");
    await new Promise(r => setTimeout(r, 600));

    const initialXp = await cdp.evaluate("Number(AppState.profile?.totalXp || 0)");
    console.log(`Initial total XP before flashcard: ${initialXp}`);

    // Call flashcards review with 'hard'
    const hardReviewRes = await request('POST', '/api/independent/flashcards/review', {
      cardId: 'fc-math-01',
      rating: 'hard'
    }, {
      'Authorization': `Bearer ${token}`
    });

    assert(hardReviewRes.status === 200, 'POST /api/independent/flashcards/review returns 200');
    assert(hardReviewRes.data.xpEarned === 5, 'Flashcard marked Hard awards exactly 5 XP');
    assert(hardReviewRes.data.totalXp === initialXp + 5, `Total XP increments by 5 (${initialXp} -> ${initialXp + 5})`);

    // Verify idempotence: submitting review for same card today should NOT duplicate XP
    const repeatReviewRes = await request('POST', '/api/independent/flashcards/review', {
      cardId: 'fc-math-01',
      rating: 'hard'
    }, {
      'Authorization': `Bearer ${token}`
    });

    assert(repeatReviewRes.status === 200, 'Repeat review returns 200');
    assert(repeatReviewRes.data.xpEarned === 0, 'Duplicate flashcard review today awards 0 XP (idempotent, no inflation)');
    assert(repeatReviewRes.data.totalXp === initialXp + 5, 'Total XP remains strictly unchanged on repeat review');

    // Test Again rating awards 0 XP
    const againReviewRes = await request('POST', '/api/independent/flashcards/review', {
      cardId: 'fc-sci-01',
      rating: 'again'
    }, {
      'Authorization': `Bearer ${token}`
    });
    assert(againReviewRes.status === 200, 'Again review returns 200');
    assert(againReviewRes.data.xpEarned === 0, 'Flashcard marked Again awards strictly 0 XP');

    await cdp.captureScreenshot('audit_verified_flashcard_hard_5xp.png');

    // --- AUDIT 5: STUDY TIME TODAY REAL ACCURACY ---
    console.log('\n--- Auditing Study Time Today Metric ---');
    await cdp.evaluate("navigateTo('home')");
    await new Promise(r => setTimeout(r, 600));

    const studyTodayHeroText = await cdp.evaluate("document.getElementById('home-target-study-text')?.innerText");
    const studyTodayCardText = await cdp.evaluate("document.getElementById('card-weekly-minutes')?.innerText");
    console.log('Study Time Today Text:', { studyTodayHeroText, studyTodayCardText });
    assert(studyTodayHeroText.includes('Study Time Today'), 'Hero banner displays Study Time Today metric (NOT 0 of 240 mins)');
    assert(!studyTodayHeroText.includes('240 mins'), 'No fake 240 mins target shown for learner');

    console.log('\n================================================================');
    console.log('FULL AUDIT RESULTS: ALL ASSERTIONS PASSED (100%)');
    console.log('================================================================');

  } finally {
    if (cdp) await cdp.close();
    browserProc.kill();
  }
}

run().catch(err => {
  console.error('\n✗ TEST FAILED WITH EXCEPTION:', err);
  process.exit(1);
});

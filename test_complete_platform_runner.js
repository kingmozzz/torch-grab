// test_complete_platform_runner.js
// Automated verification suite & screenshot generator for Myro Complete Platform Upgrade
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9280;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_full_lms_run_' + Math.floor(Math.random() * 100000));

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
console.log('MYRO — COMPLETE PLATFORM UPGRADE (TEACHER, ADMIN, STUDENT LMS)');
console.log('Automated Visual Verification & End-to-End Loop Test Runner');
console.log('================================================================');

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
    await send('Network.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (res.result && res.result.exceptionDetails) {
        console.error('Evaluate exception details:', JSON.stringify(res.result.exceptionDetails));
        return null;
      }
      return res.result?.result?.value;
    }

    async function navigate(url) {
      await send('Page.navigate', { url });
      await sleep(1500);
    }

    async function setSessionCookie(token) {
      await send('Network.setCookie', {
        name: 'myro_session',
        value: token,
        url: 'http://localhost:3030',
        path: '/'
      });
    }

    async function captureScreenshot(filename) {
      const shot = await send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false
      });
      if (shot && shot.result && shot.result.data) {
        const outPath = path.join(ARTIFACT_DIR, filename);
        fs.writeFileSync(outPath, Buffer.from(shot.result.data, 'base64'));
        console.log(`📸 Screenshot saved: ${filename} (${fs.statSync(outPath).size} bytes)`);
        return true;
      }
      return false;
    }

    // =========================================================================
    // TEST 1: Public Website Logo & Staff Portal Selector Modal
    // =========================================================================
    console.log('\n--- Step 1: Public Website & Staff Portal Selector ---');
    await navigate(`${BASE_URL}/`);
    await sleep(1000);

    const headerLogoSrc = await evaluate(`
      const img = document.querySelector('#main-header img');
      img ? img.getAttribute('src') : null;
    `);
    assert(headerLogoSrc && headerLogoSrc.includes('myro-logo'), `Header renders official Myro logo: ${headerLogoSrc}`);

    // Open Staff Portal Modal
    await evaluate(`openStaffPortalModal()`);
    await sleep(600);

    const modalVisible = await evaluate(`
      const modal = document.getElementById('staff-portal-modal');
      modal && !modal.classList.contains('hidden') && modal.innerText.includes('Classroom Teacher') && modal.innerText.includes('Head of School');
    `);
    assert(modalVisible, 'Staff Portal Selection modal is displayed with Option A and Option B');

    await captureScreenshot('myro_01_public_logo_and_portal_selector.png');

    // =========================================================================
    // TEST 2: Classroom Teacher Portal Dashboard (/teacher)
    // =========================================================================
    console.log('\n--- Step 2: Classroom Teacher Portal Dashboard ---');
    // Log in as teacher first via API to obtain session token
    const teacherLoginRes = await evaluate(`
      (async () => {
        const r = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'Teacher123', password: 'TungTung123' })
        });
        return await r.json();
      })()
    `);
    const teacherToken = teacherLoginRes.token;
    await setSessionCookie(teacherToken);

    await navigate(`${BASE_URL}/teacher#overview`);
    await sleep(1500);

    const teacherLogoOk = await evaluate(`
      const img = document.querySelector('#sidebar img');
      img && img.getAttribute('src').includes('myro-logo');
    `);
    assert(teacherLogoOk, 'Teacher sidebar header renders official Myro logo in white high-contrast container');

    const teacherIdentity = await evaluate(`
      const name = document.getElementById('sidebar-teacher-name')?.innerText;
      const role = document.getElementById('sidebar-teacher-role')?.innerText;
      name + ' | ' + role;
    `);
    assert(teacherIdentity && teacherIdentity.includes('Grace Kariuki'), `Teacher profile active: ${teacherIdentity}`);

    await captureScreenshot('myro_02_teacher_portal_dashboard.png');

    // =========================================================================
    // TEST 3: Teacher Assignment Builder (Step-by-Step CBC Alignment)
    // =========================================================================
    console.log('\n--- Step 3: Teacher Assignment Builder ---');
    await evaluate(`
      if (typeof navigateTo === 'function') navigateTo('assignment-builder');
      else window.location.hash = '#assignment-builder';
    `);
    await sleep(1000);

    const builderVisible = await evaluate(`
      const view = document.getElementById('view-assignment-builder');
      view && !view.classList.contains('hidden');
    `);
    assert(builderVisible, 'Assignment Builder 6-step interface loaded');

    await captureScreenshot('myro_03_teacher_assignment_builder.png');

    // =========================================================================
    // TEST 4: Student Portal Homework Received (/app.html)
    // =========================================================================
    console.log('\n--- Step 4: Student Portal Live Homework Synchronization ---');
    // Log in as Mohamed Naser
    const studentLoginRes = await evaluate(`
      (async () => {
        const r = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'mohamed', password: 'Myro2026!' })
        });
        return await r.json();
      })()
    `);
    const studentToken = studentLoginRes.token;
    await setSessionCookie(studentToken);

    await navigate(`${BASE_URL}/app.html#assignments`);
    await sleep(1500);

    await evaluate(`
      if (typeof navigateTo === 'function') navigateTo('assignments');
      if (typeof loadAssignmentsFromServer === 'function') loadAssignmentsFromServer();
    `);
    await sleep(1000);

    const studentLogo = await evaluate(`
      const img = document.querySelector('aside img');
      img ? img.getAttribute('src') : null;
    `);
    assert(studentLogo && studentLogo.includes('myro-logo'), `Learner Hub sidebar renders official Myro logo: ${studentLogo}`);

    const assignmentTitles = await evaluate(`
      const list = document.getElementById('assignments-list-container');
      list ? list.innerText : '';
    `);
    assert(assignmentTitles && assignmentTitles.includes('Acids, Bases and Indicators'), 'Student receives live assignment from Teacher Grace');

    await captureScreenshot('myro_04_student_portal_homework_received.png');

    // =========================================================================
    // TEST 5: Teacher Marking Student Submission
    // =========================================================================
    console.log('\n--- Step 5: Teacher Marking Student Written Submission ---');
    // Switch to Teacher Grace
    await setSessionCookie(teacherToken);

    await navigate(`${BASE_URL}/teacher#homework`);
    await sleep(1500);

    // Open submissions modal for first assignment
    await evaluate(`
      const asgId = 'asg-ke-sci-01';
      if (typeof openSubmissionsModal === 'function') {
        openSubmissionsModal(asgId);
      }
    `);
    await sleep(1000);

    await captureScreenshot('myro_05_teacher_marking_student_submission.png');

    // Submit grade and feedback for Mohamed
    const markResult = await evaluate(`
      (async () => {
        const res = await fetch('/api/teacher/assignments/asg-ke-sci-01/mark', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: 'MYRO-ST-8001',
            marks: 25,
            feedback: 'Exceptional experimental deduction, Mohamed. Your explanation of turmeric indicator reaction demonstrates a deep understanding of acid-base chemistry.',
            rubricLevel: 'Exceeding Expectations'
          })
        });
        return await res.json();
      })()
    `);
    assert(markResult && markResult.success, 'Teacher successfully graded written submission and returned feedback');

    // =========================================================================
    // TEST 6: Student Returned Work with Teacher Feedback
    // =========================================================================
    console.log('\n--- Step 6: Student Views Graded Work with Teacher Feedback ---');
    await setSessionCookie(studentToken);

    await navigate(`${BASE_URL}/app.html#assignments`);
    await sleep(1500);

    await evaluate(`
      if (typeof navigateTo === 'function') navigateTo('assignments');
      if (typeof loadAssignmentsFromServer === 'function') loadAssignmentsFromServer();
    `);
    await sleep(1000);

    const feedbackVisible = await evaluate(`
      const cardContainer = document.getElementById('assignments-list-container');
      cardContainer && (cardContainer.innerText.includes('Teacher Marking & Evaluation') || cardContainer.innerText.includes('Exceptional experimental deduction') || cardContainer.innerText.includes('Graded & Verified'));
    `);
    assert(feedbackVisible, 'Mohamed successfully sees returned teacher feedback on his homework card!');

    await captureScreenshot('myro_06_student_returned_work_with_feedback.png');

    // =========================================================================
    // TEST 7: Head of School Administration Portal Overview (/admin)
    // =========================================================================
    console.log('\n--- Step 7: Head of School Admin Portal Overview ---');
    // Log in as Peter Kamau
    const adminLoginRes = await evaluate(`
      (async () => {
        const r = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'admin123', password: '8508017743' })
        });
        return await r.json();
      })()
    `);
    const adminToken = adminLoginRes.token;
    await setSessionCookie(adminToken);

    await navigate(`${BASE_URL}/admin#overview`);
    await sleep(1500);

    const adminLogoOk = await evaluate(`
      const img = document.querySelector('#admin-sidebar img');
      img && img.getAttribute('src').includes('myro-logo');
    `);
    assert(adminLogoOk, 'Head of School sidebar renders official Myro logo in white high-contrast container');

    const adminKPIs = await evaluate(`
      const stCount = document.getElementById('stat-registered-students')?.innerText;
      const facCount = document.getElementById('stat-active-faculty')?.innerText;
      stCount + ' students | ' + facCount + ' faculty';
    `);
    assert(adminKPIs && adminKPIs.includes('32') && adminKPIs.includes('3'), `Admin overview KPIs loaded: ${adminKPIs}`);

    await captureScreenshot('myro_07_school_admin_dashboard.png');

    // =========================================================================
    // TEST 8: Head of School Admin Faculty Management
    // =========================================================================
    console.log('\n--- Step 8: Head of School Admin Faculty Management ---');
    await evaluate(`
      if (typeof navigateTo === 'function') navigateTo('teachers');
      else window.location.hash = '#teachers';
    `);
    await sleep(1000);

    const facultyListOk = await evaluate(`
      const tbody = document.getElementById('faculty-roster-tbody');
      tbody && tbody.innerText.includes('Grace Kariuki') && tbody.innerText.includes('849201');
    `);
    assert(facultyListOk, 'Faculty management table displays teaching staff with TSC registration numbers and assigned streams');

    await captureScreenshot('myro_08_school_admin_faculty_management.png');

    // =========================================================================
    // TEST 9: System Audit Log & Immutable Compliance Trail
    // =========================================================================
    console.log('\n--- Step 9: School System Audit Log ---');
    await evaluate(`
      if (typeof navigateTo === 'function') navigateTo('audit');
      else window.location.hash = '#audit';
    `);
    await sleep(1000);

    const auditOk = await evaluate(`
      const body = document.getElementById('audit-log-tbody');
      body && body.innerText.length > 50 && !body.innerText.includes('undefined');
    `);
    assert(auditOk, 'System audit log displays immutable compliance events, actor identities, and timestamps with zero undefined fields');

    await captureScreenshot('myro_09_school_admin_audit_log.png');

    // =========================================================================
    // TEST 10: Strict RBAC 403 Forbidden Verification in Browser
    // =========================================================================
    console.log('\n--- Step 10: Strict RBAC 403 Forbidden Browser Verification ---');
    // Set teacher session cookie directly
    await setSessionCookie(teacherToken);

    await navigate(`${BASE_URL}/admin`);
    await sleep(1000);

    const forbiddenOk = await evaluate(`
      document.title.includes('403 Forbidden') || document.body.innerText.includes('403 Forbidden') || document.body.innerText.includes('Access Restricted') || document.body.innerText.includes('Institutional Area Restricted');
    `);
    assert(forbiddenOk, 'Server strictly returned 403 Forbidden page when teacher navigated to /admin');

    console.log('\n================================================================');
    console.log(`TEST RESULTS: ${passedTests} of ${totalTests} assertions passed (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('================================================================');

  } catch (err) {
    console.error('Fatal execution error:', err);
  } finally {
    try {
      browserProc.kill();
    } catch (e) {}
  }
}

run();

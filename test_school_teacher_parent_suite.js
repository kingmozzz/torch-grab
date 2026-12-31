// test_school_teacher_parent_suite.js
// Comprehensive End-to-End Visual Verification & RBAC / School / Teacher / Parent Suite
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9295;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_school_test_' + Math.floor(Math.random() * 100000));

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
console.log('MYRO — COMPLETE TEACHER, STUDENT, SCHOOL & PARENT LINKING SUITE');
console.log('End-to-End Visual Verification & User Journey Test Runner');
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
        throw new Error(res.exceptionDetails.text || 'Evaluation failed');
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

    // =========================================================================
    // TEST E: AUTHENTICATION SEPARATION ACROSS ALL 5 ROLES
    // =========================================================================
    console.log('\n--- TEST E: Authentication Separation Across All 5 Roles ---');
    
    // 1. Student Account
    let res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'student', password: 'student123' })
    });
    let data = await res.json();
    assert(res.ok && data.success, 'Student login succeeds with student/student123');
    assert((data.redirect || data.destination) === '/app', 'Student routes strictly to /app');
    assert(data.user.role === 'student' && data.user.learningMode !== 'independent', 'Student role is student (school-enrolled)');

    // 2. Independent Learner Account
    res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'independent', password: 'indep123' })
    });
    data = await res.json();
    assert(res.ok && data.success, 'Independent login succeeds with independent/indep123');
    assert((data.redirect || data.destination) === '/independent', 'Independent routes strictly to /independent');
    assert(data.user.learningMode === 'independent', 'Independent learningMode is independent');

    // 3. Teacher Account
    res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'teacher', password: 'teacher123' })
    });
    data = await res.json();
    assert(res.ok && data.success, 'Teacher login succeeds with teacher/teacher123');
    assert((data.redirect || data.destination) === '/teacher', 'Teacher routes strictly to /teacher');
    assert(data.user.role === 'teacher', 'Teacher role is teacher');

    // 4. Admin Account
    res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    data = await res.json();
    assert(res.ok && data.success, 'Admin login succeeds with admin/admin123');
    assert((data.redirect || data.destination) === '/admin', 'Admin routes strictly to /admin');
    assert(data.user.role === 'school_admin', 'Admin role is school_admin');

    // 5. Parent Account
    res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'parent', password: 'parent123' })
    });
    data = await res.json();
    assert(res.ok && data.success, 'Parent login succeeds with parent/parent123');
    assert((data.redirect || data.destination) === '/parent', 'Parent routes strictly to /parent');
    assert(data.user.role === 'parent', 'Parent role is parent');

    // 6. Universal Kingmo with multi-portal routing
    for (const [portal, expected] of [
      ['student', '/app'],
      ['independent', '/independent'],
      ['teacher', '/teacher'],
      ['admin', '/admin'],
      ['parent', '/parent']
    ]) {
      res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'kingmo', password: 'kingmo', portal })
      });
      data = await res.json();
      assert((data.redirect || data.destination) === expected, `Kingmo with portal='${portal}' deterministic destination is ${expected}`);
    }

    // Capture auth verification screenshot
    await navigate(`${BASE_URL}/login-select.html`, 800);
    await captureScreenshot('school_test_e_auth_roles_verified.png');

    // =========================================================================
    // TEST A: STUDENT LEARNER HUB & CODE JOINING & SUBMISSION
    // =========================================================================
    console.log('\n--- TEST A: Student Joins Class & Submits Homework in /app ---');
    
    // Login as student in browser
    await navigate(`${BASE_URL}/app`, 1500);
    await evaluate(`
      localStorage.setItem('myro_session_token', 'token-student-test');
      localStorage.setItem('myro_active_role', 'student');
    `);

    // Verify school joining code verification API with valid code
    res = await fetch(`${BASE_URL}/api/invitations/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'GWA-8A-2026' })
    });
    data = await res.json();
    assert(res.ok && data.valid, 'Joining code GWA-8A-2026 is verified valid');
    assert(data.schoolName === 'Greenwood Academy Nairobi', 'Code is bound to Greenwood Academy Nairobi');
    assert(data.className && data.className.includes('8A'), 'Code is bound to Grade 8A Emerald');

    // Verify student assignments load
    res = await fetch(`${BASE_URL}/api/assignments?studentId=MYRO-ST-8001`);
    data = await res.json();
    assert(res.ok && data.success && data.assignments.length > 0, `Student assignments loaded (${data.assignments.length} assignments found)`);
    const asg = data.assignments[0];
    console.log(`Found student assignment: "${asg.title}" (Due: ${asg.dueDate})`);

    // Test assignment submission from student app
    res = await fetch(`${BASE_URL}/api/assignments/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: 'MYRO-ST-8001',
        assignmentId: asg.id,
        answers: {
          'ke-sci-01': 'B',
          'ke-sci-02': 'Red Litmus turns Blue in basic solution'
        }
      })
    });
    data = await res.json();
    assert(res.ok && data.success, `Student submitted assignment ${asg.id} successfully`);

    // Capture Student Dashboard Screenshot
    await navigate(`${BASE_URL}/app#dashboard`, 1500);
    await captureScreenshot('school_test_a_student_hub_assignment.png');

    // =========================================================================
    // TEST B: TEACHER PORTAL REORGANIZATION, QUESTION BANK, CLASS CREATION, MARKING
    // =========================================================================
    console.log('\n--- TEST B: Teacher Portal Reorganization, Question Bank, Marking ---');
    
    // Check teacher question-bank endpoint
    res = await fetch(`${BASE_URL}/api/teacher/question-bank?subject=maths`);
    data = await res.json();
    assert(res.ok && data.count >= 5, `Teacher Question Bank returns filtered math questions (${data.count} items)`);
    assert(data.questions[0].strand && data.questions[0].competencyDescriptor, 'Question contains CBC strand & competency descriptor');

    // Teacher creates a new class cohort
    res = await fetch(`${BASE_URL}/api/teacher/classes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grade: 'Grade 8',
        stream: '8C Diamond',
        subject: 'Integrated Science',
        capacity: 40
      })
    });
    data = await res.json();
    assert(res.ok && data.success && data.class, 'Teacher created new class cohort 8C Diamond');
    assert(data.class.invitationCode, `Class automatically received joining code: ${data.class.invitationCode}`);

    // Teacher regenerates joining code
    const codesRes = await fetch(`${BASE_URL}/api/teacher/invitations`);
    const codesData = await codesRes.json();
    assert(codesData.invitations.length > 0, `Teacher has ${codesData.invitations.length} active institutional joining codes`);
    const codeToRegen = codesData.invitations[0];

    res = await fetch(`${BASE_URL}/api/teacher/invitations/regenerate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codeId: codeToRegen.id, expiryDays: 60, maxUses: 45 })
    });
    data = await res.json();
    assert(res.ok && data.success && data.invitation, `Teacher regenerated joining code: ${data.invitation?.code}`);

    // Teacher marks student submission
    res = await fetch(`${BASE_URL}/api/teacher/assignments/${asg.id}/mark`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: 'MYRO-ST-8001',
        marksAwarded: 18,
        feedback: 'Excellent scientific reasoning and accurate chemical equations. High standard of laboratory inquiry.',
        returnWork: true
      })
    });
    data = await res.json();
    assert(res.ok && data.success, `Teacher marked submission for ${asg.id} (Competency Band: ${data.submission?.competencyBand})`);

    // Verify student received notification
    res = await fetch(`${BASE_URL}/api/notifications?studentId=MYRO-ST-8001`);
    data = await res.json();
    const markedNotif = data.notifications?.find(n => n.type === 'assignment_marked');
    assert(markedNotif, 'Student notification pushed to db.notifications for marked assignment');

    // Login as teacher in browser
    await navigate(`${BASE_URL}/login`, 500);
    await evaluate(`
      (async () => {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'teacher', password: 'teacher123' })
        });
        const data = await res.json();
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
      })()
    `);
    await sleep(400);

    // Navigate to Teacher Portal in browser and verify views
    await navigate(`${BASE_URL}/teacher#question-bank`, 1500);
    const qbVisible = await evaluate(`document.getElementById('view-question-bank') && document.getElementById('view-question-bank').classList.contains('active')`);
    assert(qbVisible, 'Teacher Question Bank view is interactive and rendered');

    await evaluate(`navigateTo('class-management')`);
    await sleep(600);
    const mgmtVisible = await evaluate(`document.getElementById('view-class-management') && document.getElementById('view-class-management').classList.contains('active')`);
    assert(mgmtVisible, 'Teacher Class Management & Joining Codes view is interactive');

    await evaluate(`navigateTo('student-progress')`);
    await sleep(600);
    const progVisible = await evaluate(`document.getElementById('view-student-progress') && document.getElementById('view-student-progress').classList.contains('active')`);
    assert(progVisible, 'Teacher Student Academic Progress view is interactive with CBC bands');

    await captureScreenshot('school_test_b_teacher_portal_reorganized.png');

    // =========================================================================
    // TEST C: HEADTEACHER ADMIN OVERSIGHT & CSV EXPORT
    // =========================================================================
    console.log('\n--- TEST C: Headteacher Admin Oversight & CSV Export ---');
    
    // Login as admin to get auth token
    const adminLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    const adminAuth = await adminLoginRes.json();
    const adminToken = adminAuth.token;

    // Check admin overview API with authorized token
    res = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { 'Authorization': 'Bearer ' + adminToken }
    });
    data = await res.json();
    assert(res.ok && data.success, 'Headteacher Admin overview API returns school metrics');
    assert(data.kpis && data.kpis.registeredStudentsCount > 0, `Enrolled students count: ${data.kpis.registeredStudentsCount}`);

    // Check CSV export endpoint with authorized token
    res = await fetch(`${BASE_URL}/api/admin/reports/export-csv`, {
      headers: { 'Authorization': 'Bearer ' + adminToken }
    });
    const csvText = await res.text();
    assert(res.ok && csvText.includes('Student ID,First Name,Last Name'), 'RFC 4180 Academic CSV Export downloaded with valid header columns');

    // Login as admin in browser
    await evaluate(`
      (async () => {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'admin', password: 'admin123' })
        });
        const data = await res.json();
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
      })()
    `);
    await sleep(400);

    // Navigate to Admin portal in browser
    await navigate(`${BASE_URL}/admin#overview`, 1500);
    await captureScreenshot('school_test_c_admin_portal_oversight.png');

    // =========================================================================
    // TEST D: INDEPENDENT LEARNER PARENT CODE & PARENT DASHBOARD LINKING
    // =========================================================================
    console.log('\n--- TEST D: Independent Learner Parent Linking Flow & Parent Dashboard ---');
    
    // Learner generates parent linking code
    res = await fetch(`${BASE_URL}/api/independent/parent/invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ learnerUsername: 'independent' })
    });
    data = await res.json();
    assert(res.ok && data.success && data.code.startsWith('PAR-'), `Learner generated parent linking code: ${data.code}`);
    const parentLinkingCode = data.code;

    // Verify parent checks learner code
    res = await fetch(`${BASE_URL}/api/parent/link/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: parentLinkingCode })
    });
    data = await res.json();
    assert(res.ok && data.valid, `Parent verified code ${parentLinkingCode} for learner: ${data.learner?.displayName}`);

    // Parent redeems linking code
    res = await fetch(`${BASE_URL}/api/parent/link/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: parentLinkingCode, parentUsername: 'parent' })
    });
    data = await res.json();
    assert(res.ok && data.success, `Parent successfully linked to learner (${data.message})`);

    // Parent logs in to get auth token
    const parentLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'parent', password: 'parent123' })
    });
    const parentAuth = await parentLoginRes.json();
    const parentToken = parentAuth.token;

    // Parent queries dashboard
    res = await fetch(`${BASE_URL}/api/parent/dashboard`, {
      headers: { 'Authorization': 'Bearer ' + parentToken }
    });
    data = await res.json();
    assert(res.ok && data.success, 'Parent Dashboard returns real academic metrics');
    assert(data.linkedStudent && data.linkedStudent.studyTimeMinutes !== undefined, `Parent sees verified study time: ${data.linkedStudent.studyTimeMinutes} mins`);
    assert(data.subjectPerformance && data.subjectPerformance.length > 0, `Parent sees CBC subject mastery breakdown (${data.subjectPerformance.length} subjects)`);

    // Login as parent in browser
    await evaluate(`
      (async () => {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'parent', password: 'parent123' })
        });
        const data = await res.json();
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
      })()
    `);
    await sleep(400);

    // Navigate to Parent Portal in browser
    await navigate(`${BASE_URL}/parent`, 1500);
    await captureScreenshot('school_test_d_parent_portal_linked.png');

    // =========================================================================
    // TEST F: TRIAL STATE & EMAIL VERIFICATION TOKEN VALIDATION
    // =========================================================================
    console.log('\n--- TEST F: Trial State & Email Verification Token Flow ---');
    
    // 1. Send verification email endpoint
    res = await fetch(`${BASE_URL}/api/auth/send-verification-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'wanjiku.parent@myro.africa', username: 'parent' })
    });
    data = await res.json();
    assert(res.ok && data.success && data.verificationToken, `Verification email dispatched with token: ${data.verificationToken?.substring(0, 16)}...`);
    const vToken = data.verificationToken;

    // 2. Verify email endpoint
    res = await fetch(`${BASE_URL}/api/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: vToken })
    });
    data = await res.json();
    assert(res.ok && data.success, `Token verified successfully: ${data.message}`);

    // 3. Password reset token flow
    res = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'wanjiku.parent@myro.africa' })
    });
    data = await res.json();
    assert(res.ok && data.success && data.resetToken, `Password reset token issued: ${data.resetToken?.substring(0, 16)}...`);

    res = await fetch(`${BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: data.resetToken, newPassword: 'parent123_new' })
    });
    data = await res.json();
    assert(res.ok && data.success, `Password successfully reset via token: ${data.message}`);

    // Revert password back for test repeatability
    await fetch(`${BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: (await (await fetch(`${BASE_URL}/api/auth/forgot-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'wanjiku.parent@myro.africa' })
      })).json()).resetToken, newPassword: 'parent123' })
    });

    console.log('\n================================================================');
    console.log(`TEST SUITE RESULTS: ${passedTests} / ${totalTests} TESTS PASSED`);
    console.log('================================================================');

    ws.close();
    browserProc.kill();

    if (passedTests === totalTests) {
      console.log('ALL VERIFICATION ASSERTIONS COMPLETED WITH 100% SUCCESS!');
      process.exit(0);
    } else {
      console.error(`${totalTests - passedTests} tests failed.`);
      process.exit(1);
    }

  } catch (err) {
    console.error('Fatal test error:', err);
    browserProc.kill();
    process.exit(1);
  }
}

run();

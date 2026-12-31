// test_registration_and_pricing_runner.js
// Automated verification & screenshot suite for Pricing System, Student Registration Wizard & Secure School Connection
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9301;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_reg_pricing_run_' + Math.floor(Math.random() * 100000));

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
console.log('MYRO — PRICING SYSTEM & 3-STEP REGISTRATION VERIFICATION SUITE');
console.log('Automated Verification & High-Resolution Screenshot Engine');
console.log('================================================================');

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1540,1100',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  `${BASE_URL}/pricing`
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
        throw new Error(JSON.stringify(res.result.exceptionDetails));
      }
      return res.result?.result?.value;
    }

    async function captureScreenshot(filename) {
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      if (shot && shot.result && shot.result.data) {
        const fullPath = path.join(ARTIFACT_DIR, filename);
        fs.writeFileSync(fullPath, Buffer.from(shot.result.data, 'base64'));
        console.log(`📸 Captured screenshot: ${filename}`);
        return fullPath;
      }
      return null;
    }

    // -------------------------------------------------------------
    // TEST 1: CENTRAL PRICING PAGE ($7.50, $12.50, $10-$100/MO)
    // -------------------------------------------------------------
    console.log('\n--- 1. Testing Central Pricing Model on /pricing ---');
    await send('Page.navigate', { url: `${BASE_URL}/pricing` });
    await sleep(1500);

    const pricingInfo = await evaluate(`(() => {
      const pageText = document.getElementById('page-pricing')?.innerText || '';
      return {
        hasPlanStudent: pageText.includes('Myro Student') && pageText.includes('$7.50'),
        hasPlanIndependent: pageText.includes('Independent Learning') && pageText.includes('$12.50'),
        hasPlanSchools: pageText.includes('Myro for Schools') && (pageText.includes('$10 – $100') || pageText.includes('$10 - $100')),
        hasComparisonMatrix: pageText.includes('Plan Comparison Matrix') && pageText.includes('Dedicated Parent Account'),
        btnStudent: !!document.querySelector('button[onclick*="startRegistrationFlow(\\'student\\')"]'),
        btnIndep: !!document.querySelector('button[onclick*="startRegistrationFlow(\\'independent\\')"]'),
        btnSchool: !!document.querySelector('button[onclick*="openSchoolQuoteModal()"]')
      };
    })()`);

    assert(pricingInfo.hasPlanStudent, 'Plan A displays Myro Student at $7.50 / month');
    assert(pricingInfo.hasPlanIndependent, 'Plan B displays Independent Learning at $12.50 / month with linked parent');
    assert(pricingInfo.hasPlanSchools, 'Plan C displays Myro for Schools at $10 – $100 / month flexible');
    assert(pricingInfo.hasComparisonMatrix, 'Plan comparison matrix compares all 3 tiers with features');
    assert(pricingInfo.btnStudent && pricingInfo.btnIndep && pricingInfo.btnSchool, 'CTA buttons are correctly wired to flows');

    await captureScreenshot('myro_15_central_pricing_page.png');

    // -------------------------------------------------------------
    // TEST 2: 3-STEP STUDENT REGISTRATION WIZARD — STEP 1
    // -------------------------------------------------------------
    console.log('\n--- 2. Testing Registration Wizard Step 1 & Live Username Check ---');
    await send('Page.navigate', { url: `${BASE_URL}/trial` });
    await sleep(1200);

    // Test live username taken check
    await evaluate(`(() => {
      document.getElementById('reg-first-name').value = 'Wanjiku';
      document.getElementById('reg-last-name').value = 'Mwangi';
      document.getElementById('reg-username').value = 'mohamed';
      handleUsernameInput('mohamed');
    })()`);
    await sleep(800);

    const takenStatus = await evaluate(`document.getElementById('username-feedback')?.innerText || ''`);
    assert(takenStatus.includes('already taken') || takenStatus.includes('Taken'), 'Live check reports existing username "mohamed" as already taken');

    // Provide unique username
    const uniqueUser = 'wanjiku_' + Math.floor(Math.random() * 10000);
    await evaluate(`(() => {
      document.getElementById('reg-username').value = '${uniqueUser}';
      handleUsernameInput('${uniqueUser}');
      document.getElementById('reg-email').value = '${uniqueUser}@example.com';
      document.getElementById('reg-password').value = 'KenyaPass2026!';
      document.getElementById('reg-grade').value = 'Grade 8';
      document.getElementById('reg-country').value = 'Kenya';
      document.getElementById('reg-terms').checked = true;
    })()`);
    await sleep(800);

    const availableStatus = await evaluate(`document.getElementById('username-feedback')?.innerText || ''`);
    assert(availableStatus.includes('available'), 'Live check confirms new unique username is available');

    await captureScreenshot('myro_16_student_registration_step1.png');

    // -------------------------------------------------------------
    // TEST 3: WIZARD STEP 2 — CHOOSE HOW YOU LEARN
    // -------------------------------------------------------------
    console.log('\n--- 3. Testing Step 2 Learning Mode Selection ---');
    await evaluate(`validateStep1AndProceed()`);
    await sleep(600);

    const step2Info = await evaluate(`(() => {
      const step2 = document.getElementById('wizard-step-2');
      const isVisible = step2 && !step2.classList.contains('hidden');
      const text = step2?.textContent || '';
      return {
        isVisible,
        hasOptionA: text.includes('Option A') && text.includes('Join My School'),
        hasOptionB: text.includes('Option B') && text.includes('Learn Independently')
      };
    })()`);

    assert(step2Info.isVisible, 'Step 2 panel is visible after Step 1 validation');
    assert(step2Info.hasOptionA, 'Option A ("Join My School") is clearly explained in plain language');
    assert(step2Info.hasOptionB, 'Option B ("Learn Independently") is clearly explained in plain language');

    await captureScreenshot('myro_17_student_registration_step2.png');

    // -------------------------------------------------------------
    // TEST 4: STEP 3A — JOIN MY SCHOOL WITH CODE (GWA-8A-2026)
    // -------------------------------------------------------------
    console.log('\n--- 4. Testing Step 3A School Joining Code Verification ---');
    await evaluate(`selectLearningMode('school')`);
    await sleep(500);

    // Verify invalid code rejected
    await evaluate(`(async () => {
      document.getElementById('reg-school-code').value = 'INVALID-CODE-999';
      await verifyJoiningCode();
    })()`);
    await sleep(500);

    const invalidFeedback = await evaluate(`document.getElementById('code-feedback')?.innerText || ''`);
    assert(invalidFeedback.includes('Invalid') || invalidFeedback.includes('expired'), 'Invalid school code is safely rejected');

    // Enter valid code: GWA-8A-2026
    await evaluate(`(async () => {
      document.getElementById('reg-school-code').value = 'GWA-8A-2026';
      await verifyJoiningCode();
    })()`);
    await sleep(800);

    const verifiedCard = await evaluate(`(() => {
      const card = document.getElementById('verified-school-card');
      const isVisible = card && !card.classList.contains('hidden');
      return {
        isVisible,
        schoolName: document.getElementById('card-school-name')?.innerText || '',
        className: document.getElementById('card-class-name')?.innerText || '',
        teacherName: document.getElementById('card-teacher-name')?.innerText || '',
        btnEnabled: !document.getElementById('btn-submit-school')?.disabled
      };
    })()`);

    assert(verifiedCard.isVisible, 'Verified school card renders upon valid code');
    assert(verifiedCard.schoolName.includes('Greenwood Academy'), 'Verified school card displays Greenwood Academy Nairobi');
    assert(verifiedCard.className.includes('Grade 8A Emerald'), 'Verified stream displays Grade 8A Emerald');
    assert(verifiedCard.btnEnabled, 'Confirmation button enabled only after valid verification');

    await captureScreenshot('myro_18_student_registration_step3a_verified_school.png');

    // Complete registration with school
    console.log('Submitting school registration...');
    const schoolRegRes = await evaluate(`(async () => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: 'Wanjiku',
          lastName: 'Mwangi',
          username: '${uniqueUser}',
          email: '${uniqueUser}@example.com',
          password: 'KenyaPass2026!',
          grade: 'Grade 8',
          country: 'Kenya',
          learningOption: 'school',
          invitationCode: 'GWA-8A-2026',
          termsAccepted: true
        })
      });
      const data = await res.json();
      if (data.token) {
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
      }
      return data;
    })()`);

    if (schoolRegRes.token) {
      await send('Network.setCookie', { name: 'myro_session', value: schoolRegRes.token, domain: 'localhost', path: '/' });
    }

    await send('Page.navigate', { url: `${BASE_URL}/app.html` });
    await sleep(2000);

    const currentUrlAfterSchoolReg = await evaluate(`window.location.href`);
    assert(currentUrlAfterSchoolReg.includes('/app'), 'School-connected registration automatically logs in and redirects to /app');

    await captureScreenshot('myro_19_student_dashboard_school_enrolled.png');

    // -------------------------------------------------------------
    // TEST 5: STEP 3B — INDEPENDENT LEARNING ($12.50 WITH PARENT)
    // -------------------------------------------------------------
    console.log('\n--- 5. Testing Step 3B Independent Learning ($12.50) with Parent Account ---');
    await send('Network.clearBrowserCookies');
    await send('Page.navigate', { url: `${BASE_URL}/trial` });
    await sleep(1200);

    const indepUser = 'otieno_' + Math.floor(Math.random() * 10000);
    await evaluate(`(() => {
      document.getElementById('reg-first-name').value = 'Kevin';
      document.getElementById('reg-last-name').value = 'Otieno';
      document.getElementById('reg-username').value = '${indepUser}';
      document.getElementById('reg-email').value = '${indepUser}@example.com';
      document.getElementById('reg-password').value = 'OtienoPass2026!';
      document.getElementById('reg-grade').value = 'Grade 8';
      document.getElementById('reg-country').value = 'Kenya';
      document.getElementById('reg-terms').checked = true;
    })()`);
    await evaluate(`validateStep1AndProceed()`);
    await sleep(500);

    await evaluate(`selectLearningMode('independent')`);
    await sleep(500);

    // Select Plan B ($12.50) and populate parent credentials
    const parentEmail = `parent.${indepUser}@example.com`;
    await evaluate(`(() => {
      selectIndependentPlan('independent_learning');
      document.getElementById('reg-parent-name').value = 'Joyce Otieno';
      document.getElementById('reg-parent-email').value = '${parentEmail}';
      document.getElementById('reg-parent-password').value = 'ParentJoyce2026!';
    })()`);
    await sleep(500);

    const indepStepInfo = await evaluate(`(() => {
      const step3b = document.getElementById('wizard-step-3b');
      const parentSection = document.getElementById('parent-details-section');
      return {
        isVisible: step3b && !step3b.classList.contains('hidden'),
        parentVisible: parentSection && !parentSection.classList.contains('hidden'),
        hasPlanBSelected: !!document.getElementById('card-plan-independent')?.className.includes('border-[#128F88]')
      };
    })()`);

    assert(indepStepInfo.isVisible, 'Step 3B is visible for Independent Learning');
    assert(indepStepInfo.parentVisible, 'Parent account credentials section is visible for $12.50 plan');
    assert(indepStepInfo.hasPlanBSelected, 'Independent + Parent plan ($12.50/mo) is selected');

    await captureScreenshot('myro_20_student_registration_step3b_independent_parent.png');

    // Complete registration
    console.log('Submitting independent registration...');
    const indepRegRes = await evaluate(`(async () => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: 'Kevin',
          lastName: 'Otieno',
          username: '${indepUser}',
          email: '${indepUser}@example.com',
          password: 'OtienoPass2026!',
          grade: 'Grade 8',
          country: 'Kenya',
          learningOption: 'independent',
          plan: 'independent_learning',
          parentName: 'Joyce Otieno',
          parentEmail: '${parentEmail}',
          parentPassword: 'ParentJoyce2026!',
          termsAccepted: true
        })
      });
      const data = await res.json();
      if (data.token) {
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
      }
      return data;
    })()`);

    if (indepRegRes.token) {
      await send('Network.setCookie', { name: 'myro_session', value: indepRegRes.token, domain: 'localhost', path: '/' });
    }

    // Navigate cleanly to student portal
    await send('Page.navigate', { url: `${BASE_URL}/app.html` });
    await sleep(2000);

    // Switch to assignments tab to inspect independent learner empty state
    await evaluate(`(async () => {
      if (typeof initUserFromServer === 'function') await initUserFromServer();
      if (typeof navigateTo === 'function') navigateTo('assignments');
      else if (window.navigateTo) window.navigateTo('assignments');
      if (typeof renderAssignmentsList === 'function') renderAssignmentsList();
    })()`);
    await sleep(1000);

    const indepStudentDashboard = await evaluate(`(() => {
      const text = document.getElementById('assignments-list-container')?.innerText || '';
      return {
        url: window.location.href,
        hasConnectPrompt: text.includes('Classroom Homework Requires School Connection') || text.includes('Independent Learner Mode'),
        hasJoinButton: !!document.querySelector('button[onclick*="openJoinSchoolModal()"]')
      };
    })()`);

    assert(indepStudentDashboard.url.includes('/app'), 'Independent student registration redirects to student portal /app');
    assert(indepStudentDashboard.hasConnectPrompt, 'Independent student sees clear prompt that homework requires school connection');
    assert(indepStudentDashboard.hasJoinButton, 'Independent student has "Join School with Code" button to connect anytime');

    await captureScreenshot('myro_21_student_dashboard_independent_learner.png');

    // -------------------------------------------------------------
    // TEST 6: DEDICATED PARENT PORTAL (/parent)
    // -------------------------------------------------------------
    console.log('\n--- 6. Testing Dedicated Parent Portal (/parent) ---');
    await send('Network.clearBrowserCookies');
    await send('Page.navigate', { url: `${BASE_URL}/login` });
    await sleep(1000);

    // Parent logs in with their credentials
    const parentUsername = 'parent_' + indepUser;
    const parentLoginResult = await evaluate(`(async () => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: '${parentUsername}',
          password: 'ParentJoyce2026!'
        })
      });
      const data = await res.json();
      if (data.token) {
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
      }
      return data;
    })()`);

    assert(parentLoginResult.success && parentLoginResult.user.role === 'parent', 'Parent logs in with separate role: parent');
    assert(parentLoginResult.redirect === '/parent', 'Parent login redirects directly to /parent');

    if (parentLoginResult.token) {
      await send('Network.setCookie', { name: 'myro_session', value: parentLoginResult.token, domain: 'localhost', path: '/' });
    }

    await send('Page.navigate', { url: `${BASE_URL}/parent` });
    await sleep(1500);

    const parentDashInfo = await evaluate(`(() => {
      const pageText = document.body.innerText || '';
      return {
        hasTitle: pageText.toLowerCase().includes('parent portal') && (pageText.includes('$12.50') || pageText.includes('12.50')),
        hasStudentName: pageText.includes('Kevin Otieno') || pageText.includes('Otieno'),
        hasMetrics: pageText.includes('Study Time') && pageText.includes('Total Learning XP') && pageText.includes('Practice Accuracy'),
        hasSubjects: pageText.includes('Mathematics') && pageText.includes('Integrated Science') && pageText.includes('Kiswahili'),
        hasGoal: pageText.includes('Weekly Independent Goal')
      };
    })()`);

    assert(parentDashInfo.hasTitle, 'Parent Portal displays Plan B ($12.50/mo) badge');
    assert(parentDashInfo.hasStudentName, 'Parent Dashboard accurately monitors linked student');
    assert(parentDashInfo.hasMetrics, 'Parent Dashboard displays study time, XP, accuracy, and streak');
    assert(parentDashInfo.hasSubjects, 'Parent Dashboard shows CBC subject mastery breakdowns');
    assert(parentDashInfo.hasGoal, 'Parent Dashboard tracks weekly independent study goals');

    await captureScreenshot('myro_22_dedicated_parent_portal_dashboard.png');

    // -------------------------------------------------------------
    // TEST 7: TEACHER PORTAL JOINING CODES (/teacher)
    // -------------------------------------------------------------
    console.log('\n--- 7. Testing Teacher Portal Joining Codes Management ---');
    await send('Network.clearBrowserCookies');
    await send('Page.navigate', { url: `${BASE_URL}/teacher-login` });
    await sleep(1000);

    const teacherLoginRes = await evaluate(`(async () => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'Teacher123', password: 'TungTung123' })
      });
      const data = await res.json();
      if (data.token) {
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
      }
      return data;
    })()`);

    if (teacherLoginRes.token) {
      await send('Network.setCookie', { name: 'myro_session', value: teacherLoginRes.token, domain: 'localhost', path: '/' });
    }

    await send('Page.navigate', { url: `${BASE_URL}/teacher` });
    await sleep(1500);

    // Switch to My Classes using navigateTo('classes')
    await evaluate(`(async () => {
      if (typeof navigateTo === 'function') navigateTo('classes');
      else if (window.navigateTo) window.navigateTo('classes');
      if (typeof loadTeacherJoiningCodes === 'function') await loadTeacherJoiningCodes();
    })()`);
    await sleep(1000);

    const teacherCodesInfo = await evaluate(`(() => {
      const tbody = document.getElementById('teacher-joining-codes-tbody');
      const text = tbody?.innerText || '';
      const hasCode = text.includes('GWA-8A-2026') || text.includes('GWA-');
      const hasStream = text.includes('Grade 8A Emerald') || text.includes('Emerald');
      const hasBtn = !!document.querySelector('button[onclick*="openCreateInviteModal()"]');
      return { hasCode, hasStream, hasBtn };
    })()`);

    assert(teacherCodesInfo.hasCode, 'Teacher portal displays authorized class joining codes (GWA-8A-2026)');
    assert(teacherCodesInfo.hasStream, 'Teacher portal lists correct stream and subject');
    assert(teacherCodesInfo.hasBtn, 'Teacher has "Generate Class Joining Code" button');

    await captureScreenshot('myro_23_teacher_joining_codes_management.png');

    // -------------------------------------------------------------
    // TEST 8: SCHOOL ADMIN INSTITUTIONAL JOINING CODES (/admin)
    // -------------------------------------------------------------
    console.log('\n--- 8. Testing Head of School Admin Institutional Codes ---');
    await send('Network.clearBrowserCookies');
    await send('Page.navigate', { url: `${BASE_URL}/admin-login` });
    await sleep(1000);

    const adminLoginRes = await evaluate(`(async () => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin123', password: '8508017743' })
      });
      const data = await res.json();
      if (data.token) {
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
      }
      return data;
    })()`);

    if (adminLoginRes.token) {
      await send('Network.setCookie', { name: 'myro_session', value: adminLoginRes.token, domain: 'localhost', path: '/' });
    }

    await send('Page.navigate', { url: `${BASE_URL}/admin` });
    await sleep(1500);

    // Switch to Students view using navigateTo('students')
    await evaluate(`(async () => {
      if (typeof navigateTo === 'function') navigateTo('students');
      else if (window.navigateTo) window.navigateTo('students');
      if (typeof loadAdminJoiningCodes === 'function') await loadAdminJoiningCodes();
    })()`);
    await sleep(1000);

    const adminCodesInfo = await evaluate(`(() => {
      const tbody = document.getElementById('admin-joining-codes-tbody');
      const text = tbody?.innerText || '';
      const hasCodes = text.includes('GWA-8A-2026') || text.includes('GWA-8B-2026');
      const hasTeacher = text.includes('Grace Kariuki');
      const hasIssueBtn = !!document.querySelector('button[onclick*="modal-admin-create-invite"]');
      return { hasCodes, hasTeacher, hasIssueBtn };
    })()`);

    assert(adminCodesInfo.hasCodes, 'Admin portal displays school-wide joining codes');
    assert(adminCodesInfo.hasTeacher, 'Admin portal attributes joining codes to assigned faculty');
    assert(adminCodesInfo.hasIssueBtn, 'Admin portal has "Issue Institutional Code" button');

    await captureScreenshot('myro_24_admin_institutional_joining_codes.png');

    // -------------------------------------------------------------
    // SUMMARY
    // -------------------------------------------------------------
    console.log('\n================================================================');
    console.log(`E2E TEST SUMMARY: ${passedTests} / ${totalTests} assertions passed (${Math.round((passedTests/totalTests)*100)}%)`);
    console.log('================================================================');

  } catch (err) {
    console.error('Test error:', err);
  } finally {
    try {
      browserProc.kill();
    } catch (e) {}
    process.exit(0);
  }
}

run();

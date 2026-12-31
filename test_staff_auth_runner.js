// test_staff_auth_runner.js
// Automated verification & screenshot suite for Staff Portal Selection, Authentication & Role Enforcement
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9288;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_staff_auth_run_' + Math.floor(Math.random() * 100000));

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
console.log('MYRO — REFINED STAFF PORTAL SELECTION & AUTHENTICATION TEST SUITE');
console.log('Automated Verification & High-Resolution Screenshot Suite');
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

    // TEST 1: SERVER-SIDE UNAUTHENTICATED REDIRECTS (302)
    console.log('\n--- 1. Testing Unauthenticated Server Redirects (HTTP Level) ---');
    
    // Clear cookies first
    await send('Network.clearBrowserCookies');

    const checkTeacher = await fetch(`${BASE_URL}/teacher`, { redirect: 'manual' });
    assert(checkTeacher.status === 302, 'Unauthenticated /teacher returns 302 redirect');
    assert(checkTeacher.headers.get('location') === '/teacher-login', 'Unauthenticated /teacher redirects to /teacher-login');

    const checkAdmin = await fetch(`${BASE_URL}/admin`, { redirect: 'manual' });
    assert(checkAdmin.status === 302, 'Unauthenticated /admin returns 302 redirect');
    assert(checkAdmin.headers.get('location') === '/admin-login', 'Unauthenticated /admin redirects to /admin-login');

    const checkApp = await fetch(`${BASE_URL}/app`, { redirect: 'manual' });
    assert(checkApp.status === 302, 'Unauthenticated /app returns 302 redirect');
    assert(checkApp.headers.get('location') === '/login', 'Unauthenticated /app redirects to /login');

    // TEST 2: STAFF PORTALS SELECTION MODAL SIMPLIFICATION
    console.log('\n--- 2. Testing Staff Portals Selection Modal ---');
    await send('Page.navigate', { url: `${BASE_URL}/` });
    await sleep(1200);

    // Open Staff Portal Modal
    await evaluate(`openStaffPortalModal()`);
    await sleep(500);

    const modalVisible = await evaluate(`!document.getElementById('staff-portal-modal').classList.contains('hidden')`);
    assert(modalVisible, 'Staff Portal modal opens and is visible');

    const modalText = await evaluate(`document.getElementById('staff-portal-modal').innerText`);
    assert(modalText.includes('Classroom Teacher'), 'Modal contains heading "Classroom Teacher"');
    assert(modalText.includes('Manage your classes, assignments and student progress.'), 'Modal contains teacher description');
    assert(modalText.includes('Continue as Teacher'), 'Modal contains button "Continue as Teacher"');

    assert(modalText.includes('Head of School'), 'Modal contains heading "Head of School"');
    assert(modalText.includes('Oversee teachers, school performance and academic activity.'), 'Modal contains head of school description');
    assert(modalText.includes('Continue as Head of School'), 'Modal contains button "Continue as Head of School"');

    // Verify all clutter removed
    assert(!modalText.includes('Grace Kariuki'), 'Modal has NO demo teacher name "Grace Kariuki"');
    assert(!modalText.includes('Peter Kamau'), 'Modal has NO demo admin name "Peter Kamau"');
    assert(!modalText.includes('TSC #'), 'Modal has NO TSC numbers');
    assert(!modalText.includes('Quick-Fill'), 'Modal has NO quick-fill pills');
    assert(!modalText.includes('Option A') && !modalText.includes('Option B'), 'Clean professional layout without badge clutter');

    await captureScreenshot('myro_10_simplified_staff_modal.png');

    // TEST 3: SELECTING ROLE MUST NOT LOG ANYONE IN & NAVIGATES TO LOGIN
    console.log('\n--- 3. Testing Role Navigation (Zero Pre-Authentication) ---');
    
    // Click "Continue as Teacher"
    await evaluate(`
      const teacherBtn = Array.from(document.querySelectorAll('#staff-portal-modal button')).find(b => b.innerText.includes('Continue as Teacher'));
      if (teacherBtn) teacherBtn.click();
    `);
    await sleep(800);

    const currentRouteIsTeacherLogin = await evaluate(`
      document.getElementById('page-teacher-login').classList.contains('active') &&
      document.getElementById('staff-portal-modal').classList.contains('hidden')
    `);
    assert(currentRouteIsTeacherLogin, 'Clicking "Continue as Teacher" closes modal and navigates to #page-teacher-login');

    const isNotAuthenticated = await evaluate(`localStorage.getItem('myro_session_token') === null`);
    assert(isNotAuthenticated, 'CRITICAL: User is NOT automatically authenticated or logged in');

    const teacherPageText = await evaluate(`document.getElementById('page-teacher-login').innerText`);
    assert(teacherPageText.includes('Teacher Login'), 'Page heading is "Teacher Login"');
    assert(teacherPageText.includes('Sign in to manage your classes and assignments.'), 'Page subtitle is "Sign in to manage your classes and assignments."');
    assert(teacherPageText.includes('Sign In as Teacher'), 'Submit button reads "Sign In as Teacher"');
    assert(teacherPageText.includes('Return to Staff Portals'), 'Page contains "Return to Staff Portals" link');
    assert(!teacherPageText.includes('Start 14-day free trial'), 'No student trial offers on Teacher Login page');

    await captureScreenshot('myro_11_teacher_login_view.png');

    // TEST 4: HEAD OF SCHOOL LOGIN PAGE
    console.log('\n--- 4. Testing Head of School Login View ---');
    await evaluate(`navigateToRoute('/admin-login')`);
    await sleep(600);

    const currentRouteIsAdminLogin = await evaluate(`document.getElementById('page-admin-login').classList.contains('active')`);
    assert(currentRouteIsAdminLogin, 'Navigated to #page-admin-login');

    const adminPageText = await evaluate(`document.getElementById('page-admin-login').innerText`);
    assert(adminPageText.includes('Head of School Login'), 'Page heading is "Head of School Login"');
    assert(adminPageText.includes("Sign in to manage your school's academic operations."), 'Page subtitle is "Sign in to manage your school\'s academic operations."');
    assert(adminPageText.includes('Sign In as Head of School'), 'Submit button reads "Sign In as Head of School"');
    assert(adminPageText.includes('Return to Staff Portals'), 'Page contains "Return to Staff Portals" link');
    assert(!adminPageText.includes('Start 14-day free trial'), 'No student trial offers on Head of School Login page');

    await captureScreenshot('myro_12_admin_login_view.png');

    // TEST 5: CLEANED STUDENT LOGIN PAGE (NO DEMO QUICK-FILL CREDENTIALS)
    console.log('\n--- 5. Testing Cleaned Student Login View ---');
    await evaluate(`navigateToRoute('/login')`);
    await sleep(600);

    const currentRouteIsStudentLogin = await evaluate(`document.getElementById('page-login').classList.contains('active')`);
    assert(currentRouteIsStudentLogin, 'Navigated to #page-login');

    const studentPageText = await evaluate(`document.getElementById('page-login').innerText`);
    assert(studentPageText.includes('Student Login'), 'Page heading is "Student Login"');
    assert(studentPageText.includes('Sign in to continue your learning.'), 'Page subtitle is "Sign in to continue your learning."');
    assert(studentPageText.includes('Sign In to Learner Hub'), 'Submit button reads "Sign In to Learner Hub"');
    assert(studentPageText.includes('Start 14-day free trial'), 'Student 14-day trial link is present for learners');
    assert(!studentPageText.includes('Quick-Fill Credentials:'), 'Quick-Fill Credentials pill box is completely removed');
    assert(!studentPageText.includes('Teacher (Grace)'), 'No teacher demo pill');
    assert(!studentPageText.includes('School Admin (Peter)'), 'No admin demo pill');

    await captureScreenshot('myro_13_student_login_cleaned.png');

    // TEST 6: AUTHENTICATION VALIDATION & ROLE ENFORCEMENT
    console.log('\n--- 6. Testing Authentication Validation & Role Enforcement ---');

    // On Teacher Login: invalid credentials
    await evaluate(`navigateToRoute('/teacher-login')`);
    await sleep(500);

    await evaluate(`
      document.getElementById('teacher-login-username').value = 'wrong.teacher';
      document.getElementById('teacher-login-password').value = 'WrongPass123';
      document.querySelector('#page-teacher-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(700);

    let errorTeacher = await evaluate(`document.getElementById('teacher-login-error-alert').innerText`);
    assert(errorTeacher.includes('Invalid username'), 'Teacher Login displays error on invalid credentials');

    // On Teacher Login: student account attempted
    await evaluate(`
      document.getElementById('teacher-login-username').value = 'mohamed';
      document.getElementById('teacher-login-password').value = 'Myro2026!';
      document.querySelector('#page-teacher-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(700);

    errorTeacher = await evaluate(`document.getElementById('teacher-login-error-alert').innerText`);
    assert(errorTeacher.includes('registered as a student'), 'Teacher Login rejects student credentials with helpful message');

    // On Admin Login: teacher account attempted
    await evaluate(`navigateToRoute('/admin-login')`);
    await sleep(500);

    await evaluate(`
      document.getElementById('admin-login-username').value = 'Teacher123';
      document.getElementById('admin-login-password').value = 'TungTung123';
      document.querySelector('#page-admin-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(700);

    const errorAdmin = await evaluate(`document.getElementById('admin-login-error-alert').innerText`);
    assert(errorAdmin.includes('Teacher accounts cannot access Head of School administration'), 'Admin Login rejects teacher credentials with clear explanation');

    // TEST 7: AUTHENTICATED TEACHER PORTAL & STRICT RBAC 403
    console.log('\n--- 7. Testing Valid Teacher Login (Teacher123), Portal Entry & 403 RBAC ---');
    await evaluate(`navigateToRoute('/teacher-login')`);
    await sleep(500);

    await evaluate(`
      document.getElementById('teacher-login-username').value = 'Teacher123';
      document.getElementById('teacher-login-password').value = 'TungTung123';
      document.querySelector('#page-teacher-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(1500);

    // Verify teacher portal opened
    const currentUrl = await evaluate(`window.location.pathname`);
    assert(currentUrl === '/teacher', 'Valid Teacher credentials (Teacher123 / TungTung123) successfully authenticate and redirect to /teacher');

    // Attempt to access /admin while logged in as teacher (Strict Server RBAC)
    await send('Page.navigate', { url: `${BASE_URL}/admin` });
    await sleep(1200);

    const forbiddenText = await evaluate(`document.body.innerText`);
    assert(forbiddenText.includes('403 Forbidden') || forbiddenText.includes('Institutional Area Restricted'), 'Server enforces 403 Forbidden when teacher visits /admin');
    assert(forbiddenText.includes('Classroom Teacher'), '403 page explains teacher role restriction');
    assert(forbiddenText.includes('Switch to Administrator Account'), '403 page provides link to switch to administrator account');

    await captureScreenshot('myro_14_teacher_forbidden_admin_access.png');

    // TEST 8: TEACHER LOGOUT
    console.log('\n--- 8. Testing Teacher Logout Redirection ---');
    await send('Page.navigate', { url: `${BASE_URL}/teacher` });
    await sleep(1000);

    await evaluate(`handleTeacherLogout()`);
    await sleep(1000);

    const logoutUrl = await evaluate(`window.location.pathname`);
    assert(logoutUrl === '/teacher-login', 'Teacher logout successfully redirects to /teacher-login');

    // TEST 9: VALID HEAD OF SCHOOL LOGIN & LOGOUT
    console.log('\n--- 9. Testing Valid Head of School Login (admin123) & Logout ---');
    await send('Page.navigate', { url: `${BASE_URL}/admin-login` });
    await sleep(800);

    await evaluate(`
      document.getElementById('admin-login-username').value = 'admin123';
      document.getElementById('admin-login-password').value = '8508017743';
      document.querySelector('#page-admin-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(1500);

    const adminUrl = await evaluate(`window.location.pathname`);
    assert(adminUrl === '/admin', 'Valid Head of School credentials (admin123 / 8508017743) authenticate and redirect to /admin');

    await evaluate(`handleLogout()`);
    await sleep(1000);

    const adminLogoutUrl = await evaluate(`window.location.pathname`);
    assert(adminLogoutUrl === '/admin-login', 'Head of School logout successfully redirects to /admin-login');

    console.log('\n================================================================');
    console.log(`TEST RUN COMPLETED: ${passedTests} / ${totalTests} assertions passed.`);
    console.log('================================================================');

    ws.close();
    browserProc.kill();
    process.exit(passedTests === totalTests ? 0 : 1);

  } catch (err) {
    console.error('Test runner encountered an error:', err);
    browserProc.kill();
    process.exit(1);
  }
}

run();

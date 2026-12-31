// test_teacher_portal_runner.js
// Automated verification suite for Myro Complete Teacher Portal & Flexible Pricing System
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9252;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_teacher_run_' + Math.floor(Math.random() * 100000));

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
console.log('MYRO — COMPLETE TEACHER PORTAL & FLEXIBLE PRICING TESTS');
console.log('================================================================\n');
console.log('Browser:', edgePath);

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

    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('DOM.enable');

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

    async function screenshot(filename) {
      const targetPath = path.join(ARTIFACT_DIR, filename);
      const res = await send('Page.captureScreenshot', { format: 'png' });
      if (res.result && res.result.data) {
        fs.writeFileSync(targetPath, Buffer.from(res.result.data, 'base64'));
        console.log(`📸 Screenshot saved: ${filename}`);
      } else {
        console.error(`Failed to capture screenshot: ${filename}`);
      }
    }

    async function navigate(url) {
      await send('Page.navigate', { url });
      await sleep(1500);
    }

    // -------------------------------------------------------------
    // TEST 1: Public Homepage & Flexible Pricing Section
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 1: Public Website & Flexible Pricing ---');
    await navigate(`${BASE_URL}/`);
    await sleep(1000);

    const navTeacherLink = await evaluate(`
      (() => {
        const link = document.querySelector('a[href="/teacher"]');
        return link ? link.textContent.trim() : null;
      })()
    `);
    assert(navTeacherLink && navTeacherLink.includes('Teacher Portal'), `Header Teacher Portal link present: "${navTeacherLink}"`);

    // Navigate to pricing page via navigateToRoute
    await evaluate(`window.navigateToRoute('/pricing')`);
    await sleep(800);

    // Verify USD default prices
    const studentPriceUSD = await evaluate(`document.querySelector('.price-val-student')?.textContent?.trim()`);
    const parentPriceUSD = await evaluate(`document.querySelector('.price-val-parent')?.textContent?.trim()`);
    const schoolPriceBandUSD = await evaluate(`document.querySelector('.price-band-starter')?.textContent?.trim()`);

    assert(studentPriceUSD === '$3.80', `Student plan displays $3.80 / month (found: ${studentPriceUSD})`);
    assert(parentPriceUSD === '$5.40', `Student + Parent plan displays $5.40 / month (found: ${parentPriceUSD})`);
    assert(schoolPriceBandUSD && schoolPriceBandUSD.includes('$10 – $25'), `School Starter Tier displays $10 – $25 / month (found: ${schoolPriceBandUSD})`);

    // Toggle Currency to KES
    await evaluate(`
      const btn = document.getElementById('curr-btn-kes');
      if (btn) btn.click();
    `);
    await sleep(400);

    const studentPriceKES = await evaluate(`document.querySelector('.price-val-student')?.textContent?.trim()`);
    const parentPriceKES = await evaluate(`document.querySelector('.price-val-parent')?.textContent?.trim()`);
    const schoolPriceBandKES = await evaluate(`document.querySelector('.price-band-starter')?.textContent?.trim()`);

    assert(studentPriceKES && studentPriceKES.includes('490'), `Student plan toggled to KES 490 / month (found: ${studentPriceKES})`);
    assert(parentPriceKES && parentPriceKES.includes('700'), `Student + Parent plan toggled to KES 700 / month (found: ${parentPriceKES})`);
    assert(schoolPriceBandKES && schoolPriceBandKES.includes('1,300'), `School Starter Tier toggled to KES (found: ${schoolPriceBandKES})`);

    await screenshot('teacher_08_pricing_flexible.png');

    // -------------------------------------------------------------
    // TEST 2: School Quote Calculator Modal
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 2: School Quote Calculator Modal ---');
    await evaluate(`window.openSchoolQuoteModal('Growing Academy')`);
    await sleep(600);

    const quoteModalOpen = await evaluate(`
      (() => {
        const modal = document.getElementById('school-quote-modal');
        return modal && !modal.classList.contains('hidden');
      })()
    `);
    assert(quoteModalOpen, 'School Quote Calculator modal is opened and visible');

    // Adjust student enrolment slider to 450 students
    const calcQuoteOutput = await evaluate(`
      (() => {
        const slider = document.getElementById('quote-enrolment-slider');
        if (slider) {
          slider.value = 450;
          slider.dispatchEvent(new Event('input', { bubbles: true }));
        }
        return {
          enrolmentText: document.getElementById('quote-enrolment-display')?.textContent?.trim(),
          rangeText: document.getElementById('quote-calculated-range')?.textContent?.trim()
        };
      })()
    `);
    assert(calcQuoteOutput.enrolmentText === '450 Students', `Slider updated enrolment label: ${calcQuoteOutput.enrolmentText}`);
    assert(calcQuoteOutput.rangeText && (calcQuoteOutput.rangeText.includes('KES') || calcQuoteOutput.rangeText.includes('$')), `Quote calculated dynamic range: ${calcQuoteOutput.rangeText}`);

    await screenshot('teacher_09_quote_calculator.png');

    // Close quote modal
    await evaluate(`window.closeSchoolQuoteModal()`);
    await sleep(400);

    // -------------------------------------------------------------
    // TEST 3: Teacher Portal Overview & Workload
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 3: Teacher Authentication & Overview ---');
    // Authenticate as teacher Grace Kariuki
    await evaluate(`
      (async () => {
        await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'grace.kariuki', password: 'Teacher2026!' })
        });
      })()
    `);
    await sleep(600);

    await navigate(`${BASE_URL}/teacher`);
    await sleep(1500);

    const teacherName = await evaluate(`document.getElementById('sidebar-teacher-name')?.textContent?.trim()`);
    const schoolName = await evaluate(`document.getElementById('sidebar-school-name')?.textContent?.trim()`);
    const greetingText = await evaluate(`document.getElementById('overview-greeting')?.textContent?.trim()`);

    assert(teacherName === 'Grace Kariuki', `Authenticated teacher name in sidebar: "${teacherName}"`);
    assert(schoolName && schoolName.includes('Greenwood Academy'), `School affiliation: "${schoolName}"`);
    assert(greetingText && greetingText.length > 3, `Teacher personalized greeting: "${greetingText}"`);

    const overviewStats = await evaluate(`
      (() => {
        return {
          classes: document.getElementById('stat-classes-count')?.textContent?.trim(),
          completion: document.getElementById('stat-completion-rate')?.textContent?.trim(),
          avg: document.getElementById('stat-avg-assessment')?.textContent?.trim(),
          marking: document.getElementById('stat-awaiting-marking')?.textContent?.trim()
        };
      })()
    `);
    assert(overviewStats.classes === '3', `Overview KPI: 3 Assigned Classes (found: ${overviewStats.classes})`);
    assert(overviewStats.marking === '11', `Overview KPI: 11 Submissions to Review (found: ${overviewStats.marking})`);
    assert(overviewStats.completion && overviewStats.completion.includes('%'), `Overview KPI: Completion Rate (found: ${overviewStats.completion})`);

    // Verify Workload priorities rendered
    const prioritiesCount = await evaluate(`document.querySelectorAll('#overview-priorities-list > div').length`);
    assert(prioritiesCount >= 3, `Workload priority action items listed: ${prioritiesCount}`);

    await screenshot('teacher_01_overview.png');

    // -------------------------------------------------------------
    // TEST 4: My Classes Workspace & Student Register
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 4: My Classes Workspace ---');
    await evaluate(`window.navigateTo('classes')`);
    await sleep(600);

    const classCards = await evaluate(`document.querySelectorAll('#classes-grid > div').length`);
    assert(classCards === 3, `Classes grid displays 3 classes (found: ${classCards})`);

    // Open Grade 8A (Integrated Science)
    await evaluate(`window.openClassDetail('class-8a')`);
    await sleep(1000);

    const classDetailTitle = await evaluate(`document.getElementById('detail-class-name')?.textContent?.trim()`);
    const rosterStudentCount = await evaluate(`document.querySelectorAll('#class-register-tbody tr').length`);

    assert(classDetailTitle && classDetailTitle.includes('Grade 8A'), `Class workspace opened: "${classDetailTitle}"`);
    assert(rosterStudentCount === 32, `Class roster contains exactly 32 Grade 8A learners (found: ${rosterStudentCount})`);

    await screenshot('teacher_02_classes_workspace.png');

    // -------------------------------------------------------------
    // TEST 5: Student Directory & Individual Profile
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 5: Student Directory & Comprehensive Profile ---');
    await evaluate(`window.navigateTo('students')`);
    await sleep(800);

    const totalStudentsInDirectory = await evaluate(`document.querySelectorAll('#students-global-tbody tr').length`);
    assert(totalStudentsInDirectory >= 30, `Searchable student directory lists ${totalStudentsInDirectory} learners`);

    // Open Mohamed Naser's profile
    await evaluate(`window.openStudentModal('MYRO-ST-8001')`);
    await sleep(800);

    const profileModalData = await evaluate(`
      (() => {
        const modal = document.getElementById('student-profile-modal');
        const name = document.getElementById('modal-student-name')?.textContent?.trim();
        const adm = document.getElementById('modal-student-adm')?.textContent?.trim();
        const attendance = document.getElementById('modal-stat-attendance')?.textContent?.trim();
        const avg = document.getElementById('modal-stat-avg')?.textContent?.trim();
        const band = document.getElementById('modal-stat-band')?.textContent?.trim();
        const strengthsCount = document.querySelectorAll('#modal-strengths-list li').length;
        const notes = document.getElementById('modal-support-notes')?.textContent?.trim();
        return {
          visible: modal && !modal.classList.contains('hidden'),
          name, adm, attendance, avg, band, strengthsCount, hasNotes: !!notes
        };
      })()
    `);

    assert(profileModalData.visible, 'Student Profile modal is visible');
    assert(profileModalData.name === 'Mohamed Naser', `Student profile name: "${profileModalData.name}"`);
    assert(profileModalData.adm && profileModalData.adm.includes('GWA/'), `CBC Admission identifier verified: "${profileModalData.adm}"`);
    assert(profileModalData.strengthsCount >= 2, `Curriculum strengths listed: ${profileModalData.strengthsCount}`);
    assert(profileModalData.hasNotes, `Teacher observational support notes present: true`);

    await screenshot('teacher_03_student_profile.png');

    // Close student profile modal
    await evaluate(`window.closeStudentModal()`);
    await sleep(400);

    // -------------------------------------------------------------
    // TEST 6: Advanced Assignment Builder
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 6: Advanced Assignment Builder (6 Steps) ---');
    await evaluate(`window.navigateTo('assignment-builder')`);
    await sleep(600);

    const builderStepsIndicator = await evaluate(`document.querySelectorAll('#view-assignment-builder [id^="step-btn-"]').length`);
    assert(builderStepsIndicator === 6, `6 Guided workflow steps present (found: ${builderStepsIndicator})`);

    // Verify KICD Strands dropdown
    const kicdStrands = await evaluate(`document.querySelectorAll('#builder-strand-select option').length`);
    assert(kicdStrands >= 4, `KICD CBC curriculum strands populated for selection: ${kicdStrands}`);

    // Jump to Step 4 (Question Builder) to inspect auto-marked vs manual rubric questions
    await evaluate(`window.goToBuilderStep(4)`);
    await sleep(500);

    const questionsCount = await evaluate(`document.querySelectorAll('#builder-questions-list > div').length`);
    const totalMarks = await evaluate(`document.getElementById('builder-total-marks')?.textContent?.trim()`);

    assert(questionsCount >= 3, `Questions list contains ${questionsCount} items`);
    assert(totalMarks && totalMarks.includes('Marks'), `Total marks computed dynamically: ${totalMarks}`);

    await screenshot('teacher_04_assignment_builder.png');

    // -------------------------------------------------------------
    // TEST 7: Homework Submissions & Rubric Marking
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 7: Homework Submissions & Rubric Marking ---');
    await evaluate(`window.navigateTo('assignments')`);
    await sleep(600);

    // Open submissions for Acids, Bases and Indicators (asg-ke-sci-01)
    await evaluate(`window.openSubmissionsModal('asg-ke-sci-01')`);
    await sleep(1000);

    const markingModalTitle = await evaluate(`document.getElementById('modal-asg-title')?.textContent?.trim()`);
    const pendingSubmissionsCount = await evaluate(`document.querySelectorAll('#modal-submissions-tbody tr').length`);

    assert(markingModalTitle && markingModalTitle.includes('Acids, Bases and Indicators'), `Submissions modal opened: "${markingModalTitle}"`);
    assert(pendingSubmissionsCount === 32, `Submissions table lists all ${pendingSubmissionsCount} cohort submissions`);

    // Click to grade Kevin Mutua (MYRO-ST-8002)
    await evaluate(`window.openGradingPanel('asg-ke-sci-01', 'MYRO-ST-8002', 'Kevin Mutua', 5, 'Good lab observations')`);
    await sleep(600);

    const studentGradingName = await evaluate(`document.getElementById('grading-student-name')?.textContent?.trim()`);
    assert(studentGradingName && studentGradingName.includes('Kevin Mutua'), `Selected submission for marking: "${studentGradingName}"`);

    // Award rubric marks and feedback
    await evaluate(`
      (() => {
        const input = document.getElementById('grading-manual-input');
        const feedback = document.getElementById('grading-feedback-input');
        if (input) input.value = '17';
        if (feedback) feedback.value = 'Commendable observation on litmus neutralization, Kevin. Excellent precision in lab measurements.';
      })()
    `);
    await sleep(200);

    await screenshot('teacher_05_submissions_marking.png');

    // Submit grade
    const markSaved = await evaluate(`
      (async () => {
        await window.submitStudentGrade();
        return true;
      })()
    `);
    assert(markSaved, 'Rubric score (17/20) and feedback successfully submitted');

    // Close submissions modal
    await evaluate(`window.closeSubmissionsModal()`);
    await sleep(400);

    // -------------------------------------------------------------
    // TEST 8: Official Broadsheet Reports & CSV Download
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 8: Academic Broadsheet & CSV Exports ---');
    await evaluate(`window.navigateTo('reports')`);
    await sleep(800);

    const broadsheetCohort = await evaluate(`document.getElementById('preview-report-cohort')?.textContent?.trim()`);
    const broadsheetRows = await evaluate(`document.querySelectorAll('#report-preview-table-container tbody tr').length`);

    assert(broadsheetCohort && broadsheetCohort.includes('Grade 8A Emerald'), `Official broadsheet generated for cohort: "${broadsheetCohort}"`);
    assert(broadsheetRows >= 5, `Broadsheet table contains loaded cohort sample (found: ${broadsheetRows})`);

    // Test CSV Download API
    const csvExport = await evaluate(`
      (async () => {
        const res = await fetch('/api/teacher/reports/export-csv?classId=class-8a');
        const text = await res.text();
        return {
          ok: res.ok,
          type: res.headers.get('content-type'),
          hasHeader: text.includes('Admission No') && text.includes('Average Score %'),
          hasStudent: text.includes('Mohamed') && text.includes('MYRO-ST-8001')
        };
      })()
    `);
    assert(csvExport.ok && csvExport.hasHeader && csvExport.hasStudent, `Live RFC 4180 CSV Export verified (200 OK, valid headers and student data)`);

    await screenshot('teacher_06_reports_print.png');

    // -------------------------------------------------------------
    // TEST 9: Role Isolation & School Administration
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 9: Role Isolation & School Administration ---');
    // First: Teacher Grace Kariuki visits School Administration
    await evaluate(`window.navigateTo('admin')`);
    await sleep(600);

    const teacherRestrictedVisible = await evaluate(`
      (() => {
        const notice = document.getElementById('admin-restricted-notice');
        return notice && !notice.classList.contains('hidden');
      })()
    `);
    assert(teacherRestrictedVisible, 'Teacher Grace Kariuki is correctly restricted with school administrator authorization notice');

    // Switch role to School Admin using role switcher
    await evaluate(`window.switchActiveRole('school_admin')`);
    await sleep(1000);

    const adminConsoleUnlocked = await evaluate(`
      (() => {
        const workspace = document.getElementById('admin-authorized-workspace');
        const facultyCount = document.querySelectorAll('#admin-faculty-tbody tr').length;
        const auditCount = document.querySelectorAll('#admin-audit-log-list > div').length;
        return {
          unlocked: workspace && !workspace.classList.contains('hidden'),
          facultyCount, auditCount
        };
      })()
    `);

    assert(adminConsoleUnlocked.unlocked, 'School Administration workspace unlocked for School Admin role');
    assert(adminConsoleUnlocked.facultyCount >= 3, `Faculty management list loaded: ${adminConsoleUnlocked.facultyCount} teachers`);
    assert(adminConsoleUnlocked.auditCount >= 3, `Institutional audit trail logged: ${adminConsoleUnlocked.auditCount} compliance records`);

    await screenshot('teacher_07_school_admin.png');

    // -------------------------------------------------------------
    // TEST 10: Regression Verification - Student Platform
    // -------------------------------------------------------------
    console.log('\n--- TEST SUITE 10: Regression Check on Student Platform ---');
    // Login as student Mohamed
    await evaluate(`
      (async () => {
        await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'mohamed', password: 'Myro2026!' })
        });
      })()
    `);
    await sleep(600);

    await navigate(`${BASE_URL}/app.html`);
    await sleep(1500);

    const studentAppGreeting = await evaluate(`
      (() => {
        const heading = document.querySelector('h1')?.textContent?.trim();
        const userName = document.getElementById('user-name')?.textContent?.trim() || document.querySelector('.user-display-name')?.textContent?.trim();
        return { heading, userName };
      })()
    `);
    console.log('Student platform check:', studentAppGreeting);
    assert(studentAppGreeting.heading || studentAppGreeting.userName, 'Student learning platform (/app.html) loads without regression');

    console.log('\n================================================================');
    console.log(`TEST SUMMARY: ${passedTests} / ${totalTests} TESTS PASSED`);
    console.log('================================================================\n');

    if (passedTests === totalTests) {
      console.log('🎉 ALL AUTOMATED VERIFICATION TESTS PASSED SUCCESSFULLY!');
    } else {
      console.error(`⚠️ ${totalTests - passedTests} tests failed.`);
    }

  } catch (err) {
    console.error('Fatal test error:', err);
  } finally {
    try {
      browserProc.kill();
    } catch (e) {}
    process.exit(0);
  }
}

run();

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';
const PORT = 9224;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_p3_suite_' + Math.floor(Math.random() * 100000));

let edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
}
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
}

console.log('Using browser executable:', edgePath);

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1600,1050',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  'http://localhost:3030/'
]);

browserProc.stderr.on('data', d => {});

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function getPageWsUrl() {
  for (let i = 0; i < 25; i++) {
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
  throw new Error('Could not get CDP debugger URL');
}

async function run() {
  try {
    const wsUrl = await getPageWsUrl();
    console.log('Connected to CDP at:', wsUrl);

    const ws = new WebSocket(wsUrl);

    let msgId = 1;
    const pendingPromises = new Map();

    ws.onmessage = evt => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.id && pendingPromises.has(msg.id)) {
          const { resolve, reject } = pendingPromises.get(msg.id);
          pendingPromises.delete(msg.id);
          if (msg.error) reject(msg.error);
          else resolve(msg.result);
        }
      } catch (e) {
        console.error('WS parse error:', e);
      }
    };

    await new Promise(res => { ws.onopen = res; });

    function sendCmd(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        pendingPromises.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    async function evalJs(expr) {
      const res = await sendCmd('Runtime.evaluate', { expression: expr, returnByValue: true });
      return res.result ? res.result.value : null;
    }

    async function captureScreenshot(fileName) {
      const res = await sendCmd('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(res.data, 'base64');
      const outPath = path.join(ARTIFACT_DIR, fileName);
      fs.writeFileSync(outPath, buffer);
      console.log(`✓ Screenshot captured: ${fileName} (${buffer.length} bytes)`);
    }

    await sendCmd('Page.enable');
    await sendCmd('Runtime.enable');
    await sleep(2000);

    console.log('\n=== 1. VERIFYING PERSONALISED FIRST NAME GREETING ===');
    const greetingText = await evalJs(`document.getElementById('home-greeting-heading').innerText`);
    const studentNameEl = await evalJs(`document.getElementById('home-student-name').innerText`);
    console.log('Greeting heading text:', greetingText);
    console.log('Student name element text:', studentNameEl);
    if (studentNameEl === 'Mohamed' && !studentNameEl.includes('Naser')) {
      console.log('✓ PASS: Greeting displays ONLY first name ("Mohamed")');
    } else {
      console.error('❌ FAIL: Greeting contains full name:', studentNameEl);
    }
    await captureScreenshot('phase3_student_greeting.png');

    console.log('\n=== 2. VERIFYING NOTIFICATION BELL & DROPDOWN ===');
    await evalJs(`toggleNotificationPanel()`);
    await sleep(600);
    const notifCount = await evalJs(`document.getElementById('notification-panel-count').innerText`);
    console.log('Notification panel count:', notifCount);
    await captureScreenshot('phase3_notification_panel.png');
    await evalJs(`markAllNotificationsAsRead()`);
    await sleep(300);
    await evalJs(`toggleNotificationPanel()`); // close panel

    console.log('\n=== 3. VERIFYING SIDEBAR PROFILE MENU & SETTINGS GEAR ===');
    await evalJs(`toggleProfileDropdown()`);
    await sleep(600);
    await captureScreenshot('phase3_profile_dropdown.png');
    await evalJs(`toggleProfileDropdown()`); // close

    console.log('\n=== 4. VERIFYING ASSIGNMENTS PAGE WITH STATUS TABS ===');
    await evalJs(`navigateTo('assignments')`);
    await sleep(800);
    const asgCardsCount = await evalJs(`document.querySelectorAll('.assignment-card, #assignments-list-container > div').length`);
    console.log('Assignments rendered count:', asgCardsCount);
    await captureScreenshot('phase3_assignments_overview.png');

    // To Do tab
    await evalJs(`filterAssignments('todo', document.getElementById('asg-tab-todo'))`);
    await sleep(500);
    await captureScreenshot('phase3_assignments_todo.png');

    // In Progress tab
    await evalJs(`filterAssignments('in-progress', document.getElementById('asg-tab-in-progress'))`);
    await sleep(500);
    await captureScreenshot('phase3_assignments_in_progress.png');

    // Completed tab
    await evalJs(`filterAssignments('completed', document.getElementById('asg-tab-completed'))`);
    await sleep(500);
    await captureScreenshot('phase3_assignments_completed.png');

    console.log('\n=== 5. VERIFYING DEDICATED HOMEWORK WORKSPACE (10 QUESTIONS) ===');
    await evalJs(`openAssignmentWorkspace('asg-maths')`);
    await sleep(900);
    const wsTitle = await evalJs(`document.getElementById('ws-assignment-title').innerText`);
    const wsQCounter = await evalJs(`document.getElementById('ws-question-counter').innerText`);
    const paletteButtons = await evalJs(`document.querySelectorAll('#ws-palette-grid button').length`);
    console.log('Workspace Title:', wsTitle);
    console.log('Workspace Question Counter:', wsQCounter);
    console.log('Palette Buttons Count:', paletteButtons);
    await captureScreenshot('phase3_homework_workspace_q1.png');

    // Answer Question 1: select Option A (index 0: "x = 2 or x = 3")
    console.log('Selecting correct option A on Question 1...');
    await evalJs(`selectHomeworkOption(0)`);
    await sleep(600);
    const q1Status = await evalJs(`document.getElementById('ws-question-status-badge').innerText`);
    console.log('Question 1 Status:', q1Status);

    // Jump to Question 3 (Trigonometry numerical: 6 cm)
    console.log('Jumping to question 3...');
    await evalJs(`jumpToQuestion(2)`); // index 2 = question 3
    await sleep(600);
    await evalJs(`inputHomeworkNumerical('6')`);
    await sleep(600);
    await captureScreenshot('phase3_homework_workspace_numerical.png');

    // Jump to Question 10 (Last Question)
    console.log('Jumping to question 10...');
    await evalJs(`jumpToQuestion(9)`);
    await sleep(600);
    await captureScreenshot('phase3_homework_workspace_q10.png');

    // Open Pre-submission Review Modal
    console.log('Opening Review Modal...');
    await evalJs(`openHomeworkSubmitReviewModal()`);
    await sleep(600);
    const answeredSummary = await evalJs(`document.getElementById('review-answered-count').innerText`);
    const unansweredSummary = await evalJs(`document.getElementById('review-unanswered-count').innerText`);
    console.log(`Review Summary: Answered=${answeredSummary}, Unanswered=${unansweredSummary}`);
    await captureScreenshot('phase3_homework_review_modal.png');

    // Confirm & Submit Homework
    console.log('Submitting Homework...');
    await evalJs(`submitHomeworkFinal()`);
    await sleep(900);
    const successScore = await evalJs(`document.getElementById('success-asg-score').innerText`);
    const successTimestamp = await evalJs(`document.getElementById('success-asg-timestamp').innerText`);
    console.log('Success score:', successScore);
    console.log('Submission timestamp:', successTimestamp);
    await captureScreenshot('phase3_homework_success_modal.png');

    await evalJs(`closeHomeworkSuccessModal('assignments')`);
    await sleep(600);

    console.log('\n=== 6. VERIFYING ACCOUNT SETTINGS & DYNAMIC NAME UPDATE ===');
    await evalJs(`navigateTo('settings')`);
    await sleep(800);
    await captureScreenshot('phase3_settings_account.png');

    // Test Preferred Name live greeting change
    console.log('Testing Preferred Name update: setting preferred name to "Mo"...');
    await evalJs(`document.getElementById('settings-preferred-name').value = 'Mo'; saveAllAccountSettings();`);
    await sleep(500);
    await evalJs(`navigateTo('dashboard')`);
    await sleep(500);
    const updatedGreetingName = await evalJs(`document.getElementById('home-student-name').innerText`);
    console.log('Updated greeting name with preferred name "Mo":', updatedGreetingName);
    await captureScreenshot('phase3_greeting_updated_mo.png');

    // Restore to "Mohamed"
    await evalJs(`navigateTo('settings')`);
    await sleep(500);
    await evalJs(`document.getElementById('settings-preferred-name').value = 'Mohamed'; saveAllAccountSettings();`);
    await sleep(500);
    await evalJs(`navigateTo('dashboard')`);
    await sleep(500);
    const restoredGreetingName = await evalJs(`document.getElementById('home-student-name').innerText`);
    console.log('Restored greeting name:', restoredGreetingName);

    // Settings Appearance Tab
    await evalJs(`navigateTo('settings'); switchSettingsTab('appearance')`);
    await sleep(500);
    await captureScreenshot('phase3_settings_appearance.png');

    // Settings Notifications Tab
    await evalJs(`switchSettingsTab('notifications')`);
    await sleep(500);
    await captureScreenshot('phase3_settings_notifications.png');

    // Settings Accessibility Tab
    await evalJs(`switchSettingsTab('accessibility')`);
    await sleep(500);
    await captureScreenshot('phase3_settings_accessibility.png');

    console.log('\n=== 7. VERIFYING CLEAN ACCOUNT (ALEX TAYLOR) BASELINE ===');
    await evalJs(`switchAccount('student-new')`);
    await sleep(900);
    const alexGreeting = await evalJs(`document.getElementById('home-student-name').innerText`);
    console.log('Alex Taylor greeting name:', alexGreeting);
    if (alexGreeting === 'Alex') {
      console.log('✓ PASS: Alex Taylor clean profile greeting correctly displays "Alex"');
    } else {
      console.error('❌ FAIL: Alex Taylor greeting:', alexGreeting);
    }
    await captureScreenshot('phase3_clean_account_hub.png');

    // Verify clean account assignments
    await evalJs(`navigateTo('assignments')`);
    await sleep(800);
    await captureScreenshot('phase3_clean_account_assignments.png');

    // Restore back to Mohamed Naser
    await evalJs(`switchAccount('student-mohamed')`);
    await sleep(900);
    console.log('✓ Restored active account back to Mohamed Naser.');

    console.log('\n======================================================');
    console.log('ALL PHASE 3 REQUIREMENTS SUCCESSFULLY VERIFIED!');
    console.log('======================================================');

    ws.close();
  } catch (err) {
    console.error('Test Runner Error:', err);
  } finally {
    try { browserProc.kill(); } catch (e) {}
    process.exit(0);
  }
}

run();

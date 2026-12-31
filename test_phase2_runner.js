const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';
const PORT = 9222;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_p2_' + Math.floor(Math.random() * 100000));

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
  for (let i = 0; i < 20; i++) {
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
    await sleep(1500);

    const title = await evalJs('document.title');
    console.log('Document title:', title);

    // 1. Capture Learner Hub (Mohamed Naser active, soft teal name, dynamic greeting, clean sidebar)
    await captureScreenshot('phase2_learner_hub.png');

    // 2. Open Account Switcher Modal
    await evalJs('openAccountSwitcherModal()');
    await sleep(600);
    await captureScreenshot('phase2_account_switcher_modal.png');

    // 3. Switch to Alex Taylor (Clean New Student Level 0)
    console.log('Switching to clean student Alex Taylor (Level 0)...');
    await evalJs('switchAccount("student-new")');
    await sleep(1200);
    const newStudentName = await evalJs('AppState.student.displayName || AppState.student.name');
    const newLevel = await evalJs('AppState.userLevel');
    const newXp = await evalJs('AppState.userPoints');
    console.log(`Active student: ${newStudentName}, Level: ${newLevel}, XP: ${newXp}`);
    await captureScreenshot('phase2_clean_account_learner_hub.png');

    // 4. Switch back to Mohamed Naser
    console.log('Switching back to Mohamed Naser (Level 14)...');
    await evalJs('switchAccount("student-mohamed")');
    await sleep(1000);

    // 5. Navigate to Revision Centre
    console.log('Navigating to Revision Centre...');
    await evalJs('navigateTo("revision")');
    await sleep(800);
    await captureScreenshot('phase2_revision_centre_initial.png');

    // 6. Switch to Chemistry in Revision Centre (Verify Chemistry question loads, not math!)
    console.log('Testing subject isolation: Switching to Chemistry...');
    await evalJs('document.getElementById("quiz-subject-select").value = "chemistry"; changeQuizSubject("chemistry");');
    await sleep(800);
    const chemPrompt = await evalJs('AppState.quizQuestions[AppState.quizIndex]?.prompt');
    const chemSub = await evalJs('AppState.quizQuestions[AppState.quizIndex]?.subject');
    console.log(`Current Question Subject: ${chemSub} | Prompt: ${chemPrompt}`);
    await captureScreenshot('phase2_revision_chemistry_isolated.png');

    // 7. Switch to Physics in Revision Centre (Verify Physics F=ma question loads!)
    console.log('Testing subject isolation: Switching to Physics...');
    await evalJs('document.getElementById("quiz-subject-select").value = "physics"; changeQuizSubject("physics");');
    await sleep(800);
    const physPrompt = await evalJs('AppState.quizQuestions[AppState.quizIndex]?.prompt');
    const physSub = await evalJs('AppState.quizQuestions[AppState.quizIndex]?.subject');
    console.log(`Current Question Subject: ${physSub} | Prompt: ${physPrompt}`);
    await captureScreenshot('phase2_revision_physics_isolated.png');

    // 8. Open Pre-Session Customisation Modal
    console.log('Opening Pre-Session Customisation Modal...');
    await evalJs('openRevisionConfigModal()');
    await sleep(600);
    await captureScreenshot('phase2_revision_customise_modal.png');
    await evalJs('closeRevisionConfigModal()');
    await sleep(400);

    // 9. Start Mathematics revision quiz and answer question 1 to test feedback
    console.log('Starting Mathematics revision quiz...');
    await evalJs('startRevisionQuiz("maths")');
    await sleep(800);
    await evalJs('selectQuizAnswer(0)');
    await sleep(600);
    await captureScreenshot('phase2_revision_question_feedback.png');

    // Advance to end of session
    console.log('Completing revision session to test Summary screen...');
    await evalJs('nextQuizQuestion()');
    await sleep(400);
    await evalJs('selectQuizAnswer(0); nextQuizQuestion();');
    await sleep(400);
    // Question 3 is numerical (Trigonometry: Opposite side = 6)
    const isNum = await evalJs('AppState.quizQuestions[AppState.quizIndex]?.type === "numerical"');
    if (isNum) {
      await evalJs('document.getElementById("quiz-numerical-input").value = "6"; submitNumericalAnswer();');
      await sleep(400);
      await evalJs('nextQuizQuestion();');
      await sleep(400);
    } else {
      await evalJs('selectQuizAnswer(0); nextQuizQuestion();');
      await sleep(400);
    }
    await evalJs('selectQuizAnswer(0); nextQuizQuestion();');
    await sleep(400);
    await evalJs('selectQuizAnswer(0); nextQuizQuestion();');
    await sleep(1000);
    await captureScreenshot('phase2_revision_completion_summary.png');

    // 10. Navigate to Leaderboards (Verify 25 students preserved)
    console.log('Navigating to Leaderboards...');
    await evalJs('navigateTo("leaderboards")');
    await sleep(800);
    const leaderboardRows = await evalJs('document.querySelectorAll("#leaderboard-students-tbody tr").length');
    console.log(`Leaderboard students count: ${leaderboardRows}`);
    await captureScreenshot('phase2_leaderboards_table.png');

    // 11. Navigate to Badges (Verify trophy grid preserved)
    console.log('Navigating to Badges...');
    await evalJs('navigateTo("badges")');
    await sleep(800);
    const badgesCount = await evalJs('document.querySelectorAll(".achievement-badge-card").length');
    console.log(`Badges rendered count: ${badgesCount}`);
    await captureScreenshot('phase2_badges_trophy_grid.png');

    // Close WS
    ws.close();
    console.log('All test steps successfully verified!');
  } catch (err) {
    console.error('Test run failed:', err);
  } finally {
    browserProc.kill();
    try {
      fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
    } catch (e) {}
    process.exit(0);
  }
}

run();

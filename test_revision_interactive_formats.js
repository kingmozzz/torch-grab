const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3030';
const ARTIFACT_DIR = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08';

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function run() {
  console.log('================================================================');
  console.log('MYRO — REVISION SYSTEM INTERACTION & PALETTE VERIFICATION');
  console.log('================================================================');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const debuggingPort = 9225;
  const browserProc = spawn(chromePath, [
    `--remote-debugging-port=${debuggingPort}`,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1280,800',
    `--user-data-dir=${path.join(process.cwd(), 'temp_chrome_rev')}`
  ]);

  await sleep(1500);

  try {
    const listRes = await fetch(`http://127.0.0.1:${debuggingPort}/json`);
    const tabs = await listRes.json();
    const targetTab = tabs.find(t => t.type === 'page');
    const ws = new WebSocket(targetTab.webSocketDebuggerUrl);
    const pending = new Map();
    let msgId = 1;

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

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      return res.result.value;
    }

    async function captureScreenshot(fileName) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const fullPath = path.join(ARTIFACT_DIR, fileName);
      fs.writeFileSync(fullPath, Buffer.from(res.data, 'base64'));
      console.log(`[Artifact Saved] -> ${fileName}`);
      return fullPath;
    }

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');

    // Create a verified session token directly
    const testToken = 'rev_session_' + Date.now();
    const dbPath = path.join(__dirname, 'data', 'db.json');
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    if (!db.sessions) db.sessions = {};
    db.sessions[testToken] = {
      userId: 'usr_student_test',
      username: 'student',
      role: 'student',
      studentProfileId: 'student-mohamed',
      expiresAt: Date.now() + 86400000
    };
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

    await send('Network.setCookie', { name: 'myro_session', value: testToken, url: BASE_URL });

    // 1. Navigate to student portal
    console.log('Navigating to Student Portal...');
    await send('Page.navigate', { url: `${BASE_URL}/app` });
    await sleep(2500);

    // 2. Open Revision Quests
    console.log('Opening Revision Quests...');
    await evaluate(`navigateTo('revision');`);
    await sleep(800);

    // 3. Load 5 Questions (All Learning Areas)
    console.log('Loading 5 Diagnostic Revision Questions...');
    await evaluate(`loadRevisionQuestions('all', 'all', 'all', 5);`);
    await sleep(1200);

    // 4. Verify Question 1 is loaded
    const q1Prompt = await evaluate(`document.querySelector('#quiz-stage-container h3')?.innerText.trim()`);
    console.log('Question 1 Prompt:', q1Prompt);

    // 5. Toggle Socratic Hint
    console.log('Testing Socratic Hint Toggle...');
    await evaluate(`toggleQuizHint();`);
    await sleep(400);
    const hintVisible = await evaluate(`!document.getElementById('quiz-hint-box')?.classList.contains('hidden')`);
    console.log('Socratic Hint Visible:', hintVisible);

    await captureScreenshot('rev_audit_1_question_prompt_and_socratic_hint.png');

    // 6. Answer Question 1
    console.log('Selecting Answer for Question 1...');
    // If MCQ: click first option or selectQuizAnswer(1)
    await evaluate(`
      const firstOpt = document.getElementById('quiz-opt-0') || document.getElementById('quiz-opt-1');
      if (firstOpt) {
        firstOpt.click();
      } else if (document.getElementById('quiz-numerical-input')) {
        const inp = document.getElementById('quiz-numerical-input');
        inp.value = AppState.quizQuestions[0].correctAnswer || '10';
        submitNumericalAnswer();
      }
    `);
    await sleep(1000);

    // 7. Check that Feedback Box is visible
    const feedbackShown = await evaluate(`!document.getElementById('quiz-feedback-box')?.classList.contains('hidden')`);
    console.log('Feedback Box Displayed:', feedbackShown);

    // 8. Check that palette updated
    const q1PaletteClass = (await evaluate(`document.querySelector('#quiz-palette button')?.className`)) || '';
    console.log('Question 1 Palette Button Status:', q1PaletteClass.includes('emerald') ? 'CORRECT' : (q1PaletteClass.includes('rose') ? 'INCORRECT' : 'ACTIVE'));

    await captureScreenshot('rev_audit_2_question_answered_feedback_and_palette.png');

    // 9. Jump to Question 2 using Question Palette!
    console.log('Testing Palette Navigation: Jumping to Question 2...');
    await evaluate(`jumpToQuizQuestion(1);`);
    await sleep(800);

    const q2Prompt = await evaluate(`document.querySelector('#quiz-stage-container h3')?.innerText.trim()`);
    console.log('Question 2 Prompt:', q2Prompt);

    // 10. Check Question 2 Format controls
    const q2Type = await evaluate(`AppState.quizQuestions[1].type`);
    console.log('Question 2 Format Type:', q2Type);

    // Answer Question 2
    await evaluate(`
      const q = AppState.quizQuestions[1];
      if (q.type === 'multiple-choice' || q.type === 'mcq') {
        selectQuizAnswer(q.correctIndex !== undefined ? q.correctIndex : 0);
      } else if (q.type === 'true-false') {
        submitTrueFalseAnswer(q.correctAnswer);
      } else if (q.type === 'numerical') {
        const inp = document.getElementById('quiz-numerical-input');
        if (inp) { inp.value = q.correctAnswer; submitNumericalAnswer(); }
      } else if (q.type === 'fill-in-blank' || q.type === 'short-answer') {
        const inp = document.getElementById('quiz-fill-input');
        if (inp) { inp.value = q.correctAnswer; submitFillInBlankAnswer(); }
      } else if (q.type === 'matching') {
        submitMatchingAnswer();
      } else if (q.type === 'ordering') {
        submitOrderingAnswer();
      } else if (q.type === 'written') {
        const inp = document.getElementById('quiz-written-input');
        if (inp) {
          inp.value = "Vacuum prevents heat transfer by conduction and convection while silvered walls reflect infrared radiation back.";
          submitWrittenAnswer();
        }
      }
    `);
    await sleep(1000);

    await captureScreenshot('rev_audit_3_question_2_answered_multi_format.png');

    // 11. Answer remaining questions (3, 4, 5) to test Session Completion!
    console.log('Completing all remaining questions to trigger completion summary...');
    for (let i = 2; i < 5; i++) {
      await evaluate(`jumpToQuizQuestion(${i});`);
      await sleep(500);
      await evaluate(`
        const q = AppState.quizQuestions[${i}];
        if (q.type === 'multiple-choice' || q.type === 'mcq') {
          selectQuizAnswer(q.correctIndex !== undefined ? q.correctIndex : 0);
        } else if (q.type === 'true-false') {
          submitTrueFalseAnswer(q.correctAnswer);
        } else if (q.type === 'numerical') {
          const inp = document.getElementById('quiz-numerical-input');
          if (inp) { inp.value = q.correctAnswer; submitNumericalAnswer(); }
        } else if (q.type === 'fill-in-blank' || q.type === 'short-answer') {
          const inp = document.getElementById('quiz-fill-input');
          if (inp) { inp.value = q.correctAnswer; submitFillInBlankAnswer(); }
        } else if (q.type === 'matching') {
          const pairs = q.pairs || [];
          pairs.forEach((p, idx) => {
            const sel = document.getElementById('match-select-' + idx);
            if (sel) sel.value = p.val;
          });
          submitMatchingAnswer();
        } else if (q.type === 'ordering') {
          q._userOrder = [...(q.correctOrder || [])];
          submitOrderingAnswer();
        } else if (q.type === 'written') {
          const inp = document.getElementById('quiz-written-input');
          if (inp) {
            inp.value = "Vacuum prevents heat transfer by conduction and convection while silvered walls reflect infrared radiation back.";
            submitWrittenAnswer();
          }
        }
      `);
      await sleep(500);
    }

    // Now trigger completion summary screen
    console.log('Viewing Session Completion Screen...');
    await evaluate(`nextQuizQuestion();`);
    await sleep(1200);

    const completionTitle = await evaluate(`document.querySelector('#quiz-stage-container h3')?.innerText.trim()`);
    console.log('Completion Screen Title:', completionTitle);

    await captureScreenshot('rev_audit_4_session_completion_diagnostics.png');

    ws.close();
    console.log('\n🎉 REVISION SYSTEM INTERACTION VERIFICATION COMPLETE!');
  } finally {
    try { browserProc.kill(); } catch (e) {}
  }
}

run().catch(err => {
  console.error('Fatal Test Error:', err);
  process.exit(1);
});

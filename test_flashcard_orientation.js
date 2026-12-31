const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 9555;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_fc_test_' + Date.now());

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
  console.log('Connecting to browser via CDP...');
  const wsUrl = await getPageWsUrl();
  const ws = new WebSocket(wsUrl);

  let idCounter = 1;
  const pendingRequests = new Map();

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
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

  // Authenticate as student
  console.log('Authenticating as student (mohamed)...');
  await sendCdp('Page.navigate', { url: 'http://localhost:3030/login' });
  await sleep(1500);

  await sendCdp('Runtime.evaluate', {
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

  console.log('Navigating to http://localhost:3030/app ...');
  await sendCdp('Page.navigate', { url: 'http://localhost:3030/app' });
  await sleep(2000);

  // Switch to Revision Centre and open Flashcards
  console.log('Navigating to Revision Centre and selecting Flashcards...');
  await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
        navigateTo('revision');
        switchRevisionMode('flashcards');
      })()
    `
  });
  await sleep(1000);

  // Verify flashcard front state
  const frontState = await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
        const inner = document.getElementById('flashcard-card-inner');
        const front = document.getElementById('flashcard-front-face');
        const back = document.getElementById('flashcard-back-face');
        const frontText = document.getElementById('flashcard-front-content')?.innerText;
        const progressLabel = document.getElementById('fc-progress-label')?.innerText;
        
        return {
          isFlippedClass: inner?.classList.contains('flashcard-flipped'),
          frontDisplay: window.getComputedStyle(front).display,
          backDisplay: window.getComputedStyle(back).display,
          frontText: frontText?.substring(0, 80),
          progressLabel
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Flashcard Front State:', frontState.result.value);

  // Take screenshot of front
  let ss = await sendCdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08/test_fc_front_restored.png', Buffer.from(ss.data, 'base64'));
  console.log('Front screenshot saved.');

  // Flip flashcard
  console.log('Flipping flashcard to back face...');
  await sendCdp('Runtime.evaluate', { expression: 'flipCurrentCard()' });
  await sleep(700);

  // Verify flashcard back state
  const backState = await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
        const inner = document.getElementById('flashcard-card-inner');
        const backText = document.getElementById('flashcard-back-content')?.innerText;
        return {
          isFlippedClass: inner?.classList.contains('flashcard-flipped'),
          backText: backText?.substring(0, 80)
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Flashcard Back State:', backState.result.value);

  // Take screenshot of back
  ss = await sendCdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08/test_fc_back_restored.png', Buffer.from(ss.data, 'base64'));
  console.log('Back screenshot saved.');

  // Test next card
  console.log('Advancing to next flashcard...');
  await sendCdp('Runtime.evaluate', { expression: 'nextFlashcard()' });
  await sleep(500);

  const nextState = await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
        const inner = document.getElementById('flashcard-card-inner');
        const frontText = document.getElementById('flashcard-front-content')?.innerText;
        const progressLabel = document.getElementById('fc-progress-label')?.innerText;
        return {
          isFlippedClass: inner?.classList.contains('flashcard-flipped'),
          frontText: frontText?.substring(0, 80),
          progressLabel
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Next Card State:', nextState.result.value);

  ws.close();
  browserProc.kill();
  try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}

  console.log('Flashcard test completed successfully!');
}

run().catch(err => {
  console.error(err);
  try { browserProc.kill(); } catch (e) {}
});

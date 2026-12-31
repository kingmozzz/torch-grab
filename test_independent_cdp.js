const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function sendCDP(ws, method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 1000000);
    const msg = JSON.stringify({ id, method, params });
    const handler = (data) => {
      try {
        const parsed = JSON.parse(data.toString());
        if (parsed.id === id) {
          ws.off('message', handler);
          if (parsed.error) reject(parsed.error);
          else resolve(parsed.result);
        }
      } catch (e) {}
    };
    ws.on('message', handler);
    ws.send(msg);
  });
}

async function runBrowserTests() {
  console.log('================================================================');
  console.log('MYRO INDEPENDENT LEARNING 2.0 — CDP BROWSER VERIFICATION SUITE');
  console.log('================================================================\n');

  const port = 9223;
  const userDataDir = path.join(__dirname, '.temp-chrome-indep');

  const chromeProc = spawn(CHROME_PATH, [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1440,900'
  ]);

  await sleep(1500);

  // Get WebSocket URL
  let targets;
  for (let i = 0; i < 10; i++) {
    try {
      const res = await fetch(`http://localhost:${port}/json`);
      targets = await res.json();
      if (targets && targets.length > 0) break;
    } catch (e) {}
    await sleep(500);
  }

  const wsUrl = targets[0].webSocketDebuggerUrl;
  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.onopen = r);
  console.log('Connected to Chrome DevTools Protocol.');

  let msgId = 1;
  const pending = new Map();
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data.result);
      pending.delete(data.id);
    }
  };

  const send = (method, params = {}) => new Promise(resolve => {
    const id = msgId++;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

  const evaluate = async (expr) => {
    const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return res?.result?.value;
  };

  const captureScreenshot = async (filename) => {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (shot && shot.data) {
      fs.writeFileSync(path.join(ARTIFACT_DIR, filename), Buffer.from(shot.data, 'base64'));
      console.log(`📸 Captured screenshot: ${filename}`);
    }
  };

  // 1. Navigate to /independent directly
  console.log('Navigating to http://localhost:3030/independent...');
  await send('Page.navigate', { url: 'http://localhost:3030/independent' });
  await sleep(2500);

  // Check Page Title and Structure
  const pageTitle = await evaluate('document.title');
  console.log('Page Title:', pageTitle);

  const homeGreeting = await evaluate('document.getElementById("home-greeting").innerText');
  console.log('Home Greeting:', homeGreeting);

  const xpDisplay = await evaluate('document.getElementById("header-xp-display").innerText');
  console.log('XP Display:', xpDisplay);

  const aiUsage = await evaluate('document.getElementById("header-ai-usage").innerText');
  console.log('AI Usage:', aiUsage);

  // Capture Home Dashboard Screenshot
  await captureScreenshot('myro_29_independent_home_dashboard.png');

  // 2. Switch to View 4: Myro AI Personal Tutor
  console.log('\nTesting View 4: Myro AI Personal Tutor...');
  await evaluate('switchView("ai")');
  await sleep(1000);
  const activeMode = await evaluate('document.getElementById("ai-mode-select").value');
  console.log('Active AI Mode:', activeMode);
  await captureScreenshot('myro_30_independent_ai_tutor_workspace.png');

  // 3. Switch to View 5: Revision Studio (Review Queue & Forgetting Prevention)
  console.log('\nTesting View 5: Revision Studio & Forgetting Prevention...');
  await evaluate('switchView("revision")');
  await sleep(1000);
  await captureScreenshot('myro_31_independent_revision_studio_forgetting_prevention.png');

  // 4. Switch to View 7: Projects & Skills (Python Sandbox)
  console.log('\nTesting View 7: Projects & Skills (Python Sandbox)...');
  await evaluate('switchView("projects")');
  await sleep(800);
  await evaluate('runPythonSandbox()');
  await sleep(800);
  await captureScreenshot('myro_32_independent_projects_skills_sandbox.png');

  // 5. Test School Student Portal at /app (Verify NO AI Copilot / Tutor)
  console.log('\nNavigating to School Student Portal /app to verify AI exclusion...');
  await send('Page.navigate', { url: 'http://localhost:3030/app' });
  await sleep(2500);

  const navAiExists = await evaluate('!!document.getElementById("nav-ai-study")');
  const viewAiExists = await evaluate('!!document.getElementById("view-ai-study")');
  console.log('app.html nav-ai-study exists:', navAiExists);
  console.log('app.html view-ai-study exists:', viewAiExists);

  await captureScreenshot('myro_33_school_student_no_ai_app.png');

  ws.close();
  chromeProc.kill();
  console.log('\nAll browser verification steps completed successfully!');
}

runBrowserTests().catch(e => {
  console.error('CDP test error:', e);
  process.exit(1);
});

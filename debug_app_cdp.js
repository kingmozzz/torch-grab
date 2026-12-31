const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 9444;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_app_debug_' + Date.now());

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
  const consoleLogs = [];
  const pageErrors = [];

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.method === 'Console.messageAdded') {
      consoleLogs.push(data.params.message);
    } else if (data.method === 'Runtime.consoleAPICalled') {
      consoleLogs.push(data.params);
    } else if (data.method === 'Runtime.exceptionThrown') {
      pageErrors.push(data.params);
    }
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

  await sendCdp('Console.enable');
  await sendCdp('Runtime.enable');
  await sendCdp('Page.enable');

  // Login as mohamed first to set cookies and localStorage
  console.log('Logging in as student (mohamed)...');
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
  await sleep(2500);

  console.log('=== CONSOLE LOGS & ERRORS ===');
  console.log('Page Errors:', JSON.stringify(pageErrors, null, 2));
  console.log('Console Logs count:', consoleLogs.length);
  for (const log of consoleLogs) {
    if (log.type === 'error' || log.level === 'error') {
      console.log('ERROR LOG:', log);
    }
  }

  // Inspect DOM elements in /app
  const domInspection = await sendCdp('Runtime.evaluate', {
    expression: `
      (() => {
        const icons = document.querySelectorAll('svg.lucide, i[data-lucide]');
        const renderedSvgs = document.querySelectorAll('svg.lucide');
        const emptyI = document.querySelectorAll('i[data-lucide]');
        const hero = document.querySelector('.bg-navy-700, [class*="bg-navy"]');
        const progression = document.getElementById('academic-progression') || document.querySelector('[class*="progression"]');
        const deadlines = document.getElementById('upcoming-deadlines') || document.querySelector('[class*="deadlines"]');
        const practice = document.getElementById('daily-practice') || document.querySelector('[class*="practice"]');
        const viewDashboard = document.getElementById('view-dashboard');
        
        return {
          totalLucideTags: icons.length,
          renderedSvgsCount: renderedSvgs.length,
          unrenderedICount: emptyI.length,
          hasViewDashboard: !!viewDashboard,
          dashboardDisplay: viewDashboard ? window.getComputedStyle(viewDashboard).display : null,
          dashboardChildren: viewDashboard ? Array.from(viewDashboard.children).map(c => ({
            id: c.id,
            className: c.className.substring(0, 50),
            clientHeight: c.clientHeight,
            offsetHeight: c.offsetHeight,
            display: window.getComputedStyle(c).display,
            visibility: window.getComputedStyle(c).visibility
          })) : [],
          windowLucideExists: typeof window.lucide !== 'undefined',
          windowLucideCreateIcons: typeof window.lucide?.createIcons
        };
      })()
    `,
    returnByValue: true
  });

  console.log('DOM Inspection:', JSON.stringify(domInspection.result.value, null, 2));

  // Take screenshot to see exact state
  const screenshot = await sendCdp('Page.captureScreenshot', { format: 'png' });
  if (screenshot && screenshot.data) {
    fs.writeFileSync('debug_app_screenshot.png', Buffer.from(screenshot.data, 'base64'));
    console.log('Screenshot saved to debug_app_screenshot.png');
  }

  ws.close();
  browserProc.kill();
  try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
}

run().catch(err => {
  console.error(err);
  try { browserProc.kill(); } catch (e) {}
});

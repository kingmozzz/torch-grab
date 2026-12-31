const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const browserPath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CDP_PORT = 9298;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_fc_verify_' + Date.now());
const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';

async function run() {
  const browserProc = spawn(browserPath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1400,900',
    'about:blank'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json`);
        if (res.ok) {
          const tabs = await res.json();
          const tab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
          if (tab) { wsUrl = tab.webSocketDebuggerUrl; break; }
        }
      } catch (e) {}
      await new Promise(r => setTimeout(r, 200));
    }

    if (!wsUrl) throw new Error('Could not connect to Edge');
    const ws = new WebSocket(wsUrl);

    let msgId = 1;
    const pending = new Map();
    ws.onmessage = e => {
      const d = JSON.parse(e.data);
      if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
    };
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        pending.set(id, r => r.error ? reject(r.error) : resolve(r.result));
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Runtime.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      return res.result ? res.result.value : null;
    }

    await send('Page.navigate', { url: 'http://localhost:3030/independent-login' });
    await new Promise(r => setTimeout(r, 800));

    await evaluate(`
      (async function() {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'testibrl123', password: 'Password123!', portal: 'independent' })
        });
        const data = await res.json();
        if (data.token) {
          localStorage.setItem('myro_session_token', data.token);
          localStorage.setItem('myro_user', JSON.stringify(data.user));
          document.cookie = 'myro_session=' + data.token + '; path=/;';
          window.location.href = '/independent';
        }
      })()
    `);

    await new Promise(r => setTimeout(r, 2500));

    // Navigate to revision and switch to flashcards subtab
    await evaluate(`(function() {
      if (typeof window.switchView === 'function') window.switchView('revision');
      if (typeof window.switchRevisionTab === 'function') window.switchRevisionTab('flashcards');
    })()`);

    await new Promise(r => setTimeout(r, 1200));

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'verification_04_flashcard_interactive_deck.png'), Buffer.from(shot.data, 'base64'));
    console.log('Saved verification_04_flashcard_interactive_deck.png');

    ws.close();
  } finally {
    try { browserProc.kill(); } catch (e) {}
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (e) {}
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});

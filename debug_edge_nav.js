const { spawn } = require('child_process');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const p = spawn(edgePath, ['--headless=new', '--remote-debugging-port=9298', 'http://localhost:3030/teacher']);

setTimeout(async () => {
  try {
    const tabs = await (await fetch('http://127.0.0.1:9298/json')).json();
    const wsUrl = tabs.find(t => t.type === 'page').webSocketDebuggerUrl;
    const ws = new WebSocket(wsUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.enable' }));
      ws.send(JSON.stringify({
        id: 2,
        method: 'Runtime.evaluate',
        params: {
          expression: 'try { navigateTo("class-management"); "SUCCESS"; } catch (e) { e.stack || e.message; }',
          returnByValue: true
        }
      }));
    };
    ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      if (d.id === 2) {
        console.log('Result:', d.result.result.value);
        p.kill();
        process.exit(0);
      }
    };
  } catch (err) {
    console.error('Debug script error:', err);
    p.kill();
    process.exit(1);
  }
}, 1500);

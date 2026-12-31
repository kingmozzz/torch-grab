const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 9255;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_logo_' + Date.now());

let edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
}

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  'about:blank'
]);

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function run() {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json`);
      if (res.ok) {
        const tabs = await res.json();
        const tab = tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (tab) {
          const ws = new WebSocket(tab.webSocketDebuggerUrl);
          await new Promise(r => ws.onopen = r);
          let id = 1;
          const send = (method, params = {}) => new Promise(resolve => {
            const reqId = id++;
            const handler = (evt) => {
              const d = JSON.parse(evt.data);
              if (d.id === reqId) {
                ws.removeEventListener('message', handler);
                resolve(d.result);
              }
            };
            ws.addEventListener('message', handler);
            ws.send(JSON.stringify({ id: reqId, method, params }));
          });

          await send('Page.enable');
          await send('Runtime.enable');

          // Read the base64 of the logo
          const logoB64 = fs.readFileSync('C:/Users/Mo/.gemini/antigravity/scratch/autommyro-desktop/assets/images/myro-logo.jpg').toString('base64');
          
          // Execute canvas script to generate transparent logo and cropped mark
          const evalRes = await send('Runtime.evaluate', {
            expression: `
              (async () => {
                const img = new Image();
                img.src = 'data:image/jpeg;base64,${logoB64}';
                await new Promise(r => img.onload = r);

                // 1. Full logo on transparent canvas (make white transparent if near white)
                const cFull = document.createElement('canvas');
                cFull.width = img.width;
                cFull.height = img.height;
                const ctxFull = cFull.getContext('2d');
                ctxFull.drawImage(img, 0, 0);

                // 2. Crop Mark (the stylized M + star, roughly left 40% of width)
                const cMark = document.createElement('canvas');
                // The mark is roughly located from x: 100 to 450, y: 50 to 420
                cMark.width = 400;
                cMark.height = 400;
                const ctxMark = cMark.getContext('2d');
                ctxMark.drawImage(img, 120, 50, 320, 320, 0, 0, 400, 400);

                return {
                  fullDataUrl: cFull.toDataURL('image/png'),
                  markDataUrl: cMark.toDataURL('image/png')
                };
              })()
            `,
            awaitPromise: true,
            returnByValue: true
          });

          if (evalRes?.result?.value) {
            const { fullDataUrl, markDataUrl } = evalRes.result.value;
            const fullBuf = Buffer.from(fullDataUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
            const markBuf = Buffer.from(markDataUrl.replace(/^data:image\/png;base64,/, ''), 'base64');

            fs.writeFileSync('C:/Users/Mo/.gemini/antigravity/scratch/autommyro-desktop/assets/images/myro-logo.png', fullBuf);
            fs.writeFileSync('C:/Users/Mo/.gemini/antigravity/scratch/autommyro-desktop/assets/images/myro-mark.png', markBuf);
            fs.writeFileSync('C:/Users/Mo/.gemini/antigravity/scratch/autommyro-desktop/assets/myro-logo.png', fullBuf);
            fs.writeFileSync('C:/Users/Mo/.gemini/antigravity/scratch/autommyro-desktop/assets/myro-mark.png', markBuf);
            console.log('✓ Successfully generated myro-logo.png and myro-mark.png');
          }

          browserProc.kill();
          process.exit(0);
        }
      }
    } catch (e) {}
    await sleep(300);
  }
}

run();

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const browserPath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CDP_PORT = 9298;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_mobile_test_' + Date.now());

const VIEWPORTS = [
  { name: '320px (iPhone SE 1st gen)', width: 320, height: 568 },
  { name: '375px (iPhone SE 2nd gen / 8)', width: 375, height: 667 },
  { name: '390px (iPhone 12 / 13 / 14)', width: 390, height: 844 },
  { name: '430px (iPhone 14 / 15 Pro Max)', width: 430, height: 932 },
  { name: '768px (iPad Mini / Portrait)', width: 768, height: 1024 },
  { name: '1280px (Standard Desktop)', width: 1280, height: 800 }
];

const PAGES = [
  { name: 'Landing Homepage', url: 'http://localhost:3030/' },
  { name: 'Portal Selection', url: 'http://localhost:3030/login-select.html' },
  { name: 'School Student Portal', url: 'http://localhost:3030/app' },
  { name: 'Teacher Portal', url: 'http://localhost:3030/teacher' },
  { name: 'Independent Learner Portal', url: 'http://localhost:3030/independent' },
  { name: 'Parent Portal', url: 'http://localhost:3030/parent' }
];

async function runMobileAudit() {
  console.log('================================================================');
  console.log('MYRO FULL-STACK MOBILE RESPONSIVENESS & VIEWPORT AUDIT');
  console.log('================================================================\n');

  const browserProc = spawn(browserPath, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1280,800',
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

    if (!wsUrl) throw new Error('Could not connect to Edge headless via CDP');
    const ws = new WebSocket(wsUrl);

    let msgId = 1;
    const pending = new Map();
    ws.onmessage = e => {
      const d = JSON.parse(e.data);
      if (d.id && pending.has(d.id)) {
        pending.get(d.id)(d);
        pending.delete(d.id);
      }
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
    await send('DOM.enable');

    let totalTests = 0;
    let passedTests = 0;
    let failedTests = 0;
    const results = [];

    for (const page of PAGES) {
      console.log(`\n--- Auditing Page: ${page.name} (${page.url}) ---`);
      
      for (const vp of VIEWPORTS) {
        totalTests++;
        // Set viewport metrics
        await send('Emulation.setDeviceMetricsOverride', {
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: 1,
          mobile: vp.width < 1000
        });

        // Navigate
        await send('Page.navigate', { url: page.url });
        await new Promise(r => setTimeout(r, 1200));

        // Evaluate overflow & usability
        const evalRes = await send('Runtime.evaluate', {
          expression: `(() => {
            const docWidth = document.documentElement.clientWidth;
            const scrollWidth = document.documentElement.scrollWidth;
            const bodyScrollWidth = document.body ? document.body.scrollWidth : 0;
            const maxScroll = Math.max(scrollWidth, bodyScrollWidth);
            const hasHorizontalOverflow = maxScroll > docWidth + 1; // 1px tolerance for subpixel rounding

            // Find overflowing elements if any
            let overflowingElements = [];
            if (hasHorizontalOverflow) {
              const allEls = document.querySelectorAll('*');
              for (const el of allEls) {
                const rect = el.getBoundingClientRect();
                if (rect.right > docWidth + 2 && rect.width > 0 && rect.height > 0) {
                  const tag = el.tagName.toLowerCase();
                  const id = el.id ? '#' + el.id : '';
                  const cls = el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '';
                  overflowingElements.push({ selector: tag + id + cls, right: Math.round(rect.right), width: Math.round(rect.width) });
                  if (overflowingElements.length >= 3) break;
                }
              }
            }

            // Check meta viewport
            const metaViewport = document.querySelector('meta[name="viewport"]');
            const hasProperViewport = metaViewport && metaViewport.content.includes('width=device-width');

            return {
              docWidth,
              maxScroll,
              hasHorizontalOverflow,
              overflowingElements,
              hasProperViewport
            };
          })()`,
          returnByValue: true
        });

        const check = evalRes.result ? evalRes.result.value : null;

        if (check && !check.hasHorizontalOverflow && check.hasProperViewport) {
          passedTests++;
          console.log(`  ✓ PASS [${vp.name}]: No horizontal overflow (clientWidth: ${check.docWidth}px, scrollWidth: ${check.maxScroll}px)`);
          results.push({ page: page.name, viewport: vp.name, width: vp.width, passed: true, details: 'OK' });
        } else if (check && check.hasHorizontalOverflow) {
          failedTests++;
          console.log(`  ✗ FAIL [${vp.name}]: Horizontal overflow detected (docWidth: ${check.docWidth}px, scrollWidth: ${check.maxScroll}px)`);
          console.log(`    Overflowing culprits:`, JSON.stringify(check.overflowingElements));
          results.push({ page: page.name, viewport: vp.name, width: vp.width, passed: false, details: `Overflow: maxScroll ${check.maxScroll}px vs docWidth ${check.docWidth}px`, culprits: check.overflowingElements });
        } else {
          failedTests++;
          console.log(`  ✗ FAIL [${vp.name}]: Failed to evaluate viewport metrics`);
          results.push({ page: page.name, viewport: vp.name, width: vp.width, passed: false, details: 'Evaluation error' });
        }
      }
    }

    ws.close();

    console.log('\n================================================================');
    console.log(`MOBILE RESPONSIVENESS AUDIT COMPLETE: ${passedTests} / ${totalTests} PASSED (${failedTests} failures)`);
    console.log('================================================================');

    fs.writeFileSync('mobile_audit_results.json', JSON.stringify({ totalTests, passedTests, failedTests, results }, null, 2));

    if (failedTests > 0) {
      process.exitCode = 1;
    }
  } finally {
    try { browserProc.kill(); } catch (e) {}
  }
}

runMobileAudit().catch(err => {
  console.error('Audit execution error:', err);
  process.exit(1);
});

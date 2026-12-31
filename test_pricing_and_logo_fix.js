// test_pricing_and_logo_fix.js
// Automated verification & screenshot suite for Pricing Page Redesign & Logo Fix
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9303;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_pricing_logo_test_' + Date.now());

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

let edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) edgePath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) edgePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

console.log('================================================================');
console.log('MYRO — PRICING PAGE REDESIGN & LOGO FIX VERIFICATION SUITE');
console.log('Automated Verification & High-Resolution Inspection Engine');
console.log('================================================================');

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1540,1100',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  `${BASE_URL}/pricing`
]);

async function getPageWsUrl() {
  for (let i = 0; i < 35; i++) {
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
  throw new Error('Failed to connect to browser CDP endpoint');
}

async function run() {
  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      passed++;
      console.log(`✓ PASS: ${message}`);
    } else {
      console.error(`✗ FAIL: ${message}`);
    }
  }

  try {
    const wsUrl = await getPageWsUrl();
    const ws = new WebSocket(wsUrl);
    await new Promise(r => ws.onopen = r);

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

    await send('Page.navigate', { url: `${BASE_URL}/pricing` });
    await sleep(2000);

    // -------------------------------------------------------------
    // TEST 1: LOGO IN NAVIGATION HEADER
    // -------------------------------------------------------------
    console.log('\n--- 1. Testing Navigation Header Logo ---');
    const headerLogoInfo = await evaluate(`(() => {
      const img = document.querySelector('#main-header a img');
      if (!img) return null;
      const rect = img.getBoundingClientRect();
      const parent = img.parentElement;
      const grandParent = parent?.parentElement;
      const hasWhiteBox = (parent && getComputedStyle(parent).backgroundColor === 'rgb(255, 255, 255)' && parent.tagName === 'DIV') ||
                          (img.style.backgroundColor === 'rgb(255, 255, 255)');
      return {
        src: img.src,
        renderedWidth: rect.width,
        renderedHeight: rect.height,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        hasWhiteBox: !!hasWhiteBox,
        headerBg: getComputedStyle(document.getElementById('main-header')).backgroundColor
      };
    })()`);

    assert(headerLogoInfo !== null, 'Logo element exists in navigation header');
    assert(!headerLogoInfo?.hasWhiteBox, 'Header logo is not enclosed in an unnecessary white box or container');
    assert(headerLogoInfo?.renderedHeight >= 36, `Header logo rendered at prominent, readable height (${headerLogoInfo?.renderedHeight}px >= 36px)`);
    assert(headerLogoInfo?.renderedWidth > 100, `Header logo rendered at balanced proportional width (${headerLogoInfo?.renderedWidth}px)`);

    await captureScreenshot('myro_26_header_logo_prominent_transparent.png');

    // -------------------------------------------------------------
    // TEST 2: TWO BALANCED PRICING CARDS
    // -------------------------------------------------------------
    console.log('\n--- 2. Testing 2-Plan Pricing System ---');
    const pricingCardsInfo = await evaluate(`(() => {
      const pricingSection = document.getElementById('page-pricing');
      if (!pricingSection) return null;
      const text = pricingSection.innerText || '';
      
      const cards = pricingSection.querySelectorAll('.grid > .bg-white.rounded-3xl');
      
      const hasSchoolsCard = text.includes('Myro for Schools') || 
                             text.includes('Starter School') || 
                             text.includes('Growing Academy') || 
                             text.includes('Comprehensive School') ||
                             text.includes('$10 – $100');

      const hasStudentCard = text.includes('Myro Student') && text.includes('$7.50');
      const hasIndependentCard = text.includes('Independent Learning') && text.includes('$12.50');

      // AI separation check scoped to pricingSection features list
      const planCards = pricingSection.querySelectorAll('.grid > div');
      const studentCard = planCards[0];
      const studentFeatures = Array.from(studentCard?.querySelectorAll('ul li') || []).map(li => li.innerText).join(' ');
      const studentHasAi = /\bai\b/i.test(studentFeatures) || 
                           /copilot/i.test(studentFeatures) ||
                           /chatbot/i.test(studentFeatures);

      // Independent card MUST include AI Chatbot
      const indepCard = planCards[1];
      const indepText = indepCard ? indepCard.innerText : '';
      const indepHasAi = indepText.includes('Myro AI Chatbot') && indepText.includes('usage limits');

      return {
        cardCount: cards.length,
        hasSchoolsCard,
        hasStudentCard,
        hasIndependentCard,
        studentHasAi,
        indepHasAi
      };
    })()`);

    assert(pricingCardsInfo?.cardCount === 2, `Pricing page contains exactly 2 subscription cards (found ${pricingCardsInfo?.cardCount})`);
    assert(!pricingCardsInfo?.hasSchoolsCard, 'Myro for Schools ($10–$100/mo) and institutional tiers are completely removed');
    assert(pricingCardsInfo?.hasStudentCard, 'Plan A: Myro Student at $7.50/month is present and clearly displayed');
    assert(!pricingCardsInfo?.studentHasAi, 'Important restriction enforced: Myro Student does NOT include AI chatbot assistance');
    assert(pricingCardsInfo?.hasIndependentCard, 'Plan B: Independent Learning at $12.50/month is present and clearly displayed');
    assert(pricingCardsInfo?.indepHasAi, 'Independent Learning includes Myro AI Chatbot with daily usage limits');

    await captureScreenshot('myro_25_pricing_page_two_plans.png');

    // -------------------------------------------------------------
    // TEST 3: SIMPLIFIED PLAN COMPARISON MATRIX
    // -------------------------------------------------------------
    console.log('\n--- 3. Testing Simplified Plan Comparison Matrix ---');
    const matrixInfo = await evaluate(`(() => {
      const table = document.querySelector('#page-pricing table');
      if (!table) return null;
      const ths = Array.from(table.querySelectorAll('thead th')).map(th => th.innerText.trim());
      const rows = Array.from(table.querySelectorAll('tbody tr')).map(tr => {
        const tds = Array.from(tr.querySelectorAll('td')).map(td => td.innerText.trim());
        return { feature: tds[0], student: tds[1], independent: tds[2] };
      });
      const tableText = table.innerText || '';
      const hasSchoolsColumn = tableText.includes('Myro for Schools') || tableText.includes('10 – $100');

      return {
        thCount: ths.length,
        headers: ths,
        rowCount: rows.length,
        rows,
        hasSchoolsColumn
      };
    })()`);

    assert(matrixInfo?.thCount === 3, `Comparison table has exactly 3 columns: Feature, Myro Student, Independent Learning (found ${matrixInfo?.thCount})`);
    assert(!matrixInfo?.hasSchoolsColumn, 'Comparison table contains NO references to Myro for Schools');
    assert(matrixInfo?.rowCount === 8, `Comparison table contains all 8 required comparison rows (found ${matrixInfo?.rowCount})`);

    // Verify row values
    const aiRow = matrixInfo?.rows.find(r => r.feature.toLowerCase().includes('ai chatbot'));
    assert(aiRow && aiRow.student === 'Not included' && aiRow.independent.includes('Included, with usage limits'), 'Matrix correctly specifies AI chatbot: Not included for Student, Included with usage limits for Independent');

    const homeworkRow = matrixInfo?.rows.find(r => r.feature.toLowerCase().includes('homework'));
    assert(homeworkRow && homeworkRow.student === 'With school connection' && homeworkRow.independent.includes('supported school connection'), 'Matrix correctly specifies Homework: With school connection');

    const parentRow = matrixInfo?.rows.find(r => r.feature.toLowerCase().includes('parent account'));
    assert(parentRow && parentRow.student === 'Not included' && parentRow.independent === 'Included', 'Matrix correctly specifies Parent Account: Not included for Student, Included for Independent');

    // Scroll table into view for screenshot
    await evaluate(`(() => {
      document.querySelector('#page-pricing table')?.scrollIntoView({ behavior: 'instant', block: 'center' });
    })()`);
    await sleep(600);
    await captureScreenshot('myro_28_plan_comparison_matrix_simplified.png');

    // -------------------------------------------------------------
    // TEST 4: FOOTER LOGO
    // -------------------------------------------------------------
    console.log('\n--- 4. Testing Footer Logo ---');
    const footerLogoInfo = await evaluate(`(() => {
      const footer = document.getElementById('global-footer');
      const img = footer?.querySelector('img');
      if (!img) return null;
      const rect = img.getBoundingClientRect();
      const parent = img.parentElement;
      const hasWhiteBox = parent && getComputedStyle(parent).backgroundColor === 'rgb(255, 255, 255)' && parent.tagName === 'DIV';
      return {
        src: img.src,
        renderedWidth: rect.width,
        renderedHeight: rect.height,
        hasWhiteBox: !!hasWhiteBox,
        footerBg: getComputedStyle(footer).backgroundColor
      };
    })()`);

    assert(footerLogoInfo !== null, 'Footer logo exists');
    assert(!footerLogoInfo?.hasWhiteBox, 'Footer logo is not trapped in an unnecessary white box or container');
    assert(footerLogoInfo?.renderedHeight >= 28, `Footer logo rendered at proper proportion (${footerLogoInfo?.renderedHeight}px >= 28px)`);

    await evaluate(`(() => {
      document.getElementById('global-footer')?.scrollIntoView({ behavior: 'instant', block: 'end' });
    })()`);
    await sleep(600);
    await captureScreenshot('myro_27_footer_logo_seamless.png');

    // -------------------------------------------------------------
    // SUMMARY
    // -------------------------------------------------------------
    console.log('\n================================================================');
    console.log(`VERIFICATION SUMMARY: ${passed} / ${total} assertions passed (${Math.round((passed/total)*100)}%)`);
    console.log('================================================================');

    ws.close();
    browserProc.kill();
    process.exit(0);

  } catch (err) {
    console.error('Test execution error:', err);
    try { browserProc.kill(); } catch (e) {}
    process.exit(1);
  }
}

run();

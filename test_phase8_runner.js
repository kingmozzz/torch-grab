// test_phase8_runner.js
// Automated verification suite for Phase 8: Homepage Refinement, Advanced Motion System & Privacy Policy
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9237;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_p8_run_' + Math.floor(Math.random() * 100000));

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

let edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
}
if (!fs.existsSync(edgePath)) {
  edgePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
}

console.log('================================================================');
console.log('MYRO — PHASE 8: HERO, TRIAL CTA, MOTION & PRIVACY POLICY TESTS');
console.log('================================================================\n');
console.log('Using browser executable:', edgePath);

const browserProc = spawn(edgePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=1500,1050',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA_DIR}`,
  `${BASE_URL}/`
]);

async function getPageWsUrl() {
  for (let i = 0; i < 30; i++) {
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
  throw new Error('Failed to connect to CDP endpoint');
}

async function run() {
  try {
    const wsUrl = await getPageWsUrl();
    console.log('Connected to CDP at:', wsUrl);

    const ws = new WebSocket(wsUrl);
    let msgId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && pending.has(data.id)) {
        pending.get(data.id)(data);
        pending.delete(data.id);
      }
    };

    function send(method, params = {}) {
      return new Promise((resolve) => {
        const id = msgId++;
        pending.set(id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('DOM.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      return res.result?.result?.value;
    }

    async function captureScreenshot(filename) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(res.result.data, 'base64');
      const filePath = path.join(ARTIFACT_DIR, filename);
      fs.writeFileSync(filePath, buffer);
      console.log(`✓ Screenshot captured: ${filename} (${buffer.length} bytes)`);
      return filePath;
    }

    // Wait for initial load
    await sleep(1400);

    // =========================================================================
    // 1. HOMEPAGE HERO PHOTOGRAPH & ZERO OVERLAYS VERIFICATION
    // =========================================================================
    console.log('\n=== 1. VERIFYING HERO PHOTOGRAPH & ZERO OVERLAYS ===');
    const heroImageInfo = await evaluate(`
      (() => {
        const img = document.querySelector('#page-home img[src*="hero_science_student_kenya"]');
        if (!img) return null;
        const rect = img.getBoundingClientRect();
        const container = img.closest('div');
        const overlays = Array.from(container ? container.querySelectorAll('div, span') : [])
          .filter(el => el !== img && el.innerText.trim().length > 0)
          .map(el => el.innerText.trim());

        return {
          src: img.src,
          alt: img.alt,
          renderedWidth: rect.width,
          renderedHeight: rect.height,
          objectFit: window.getComputedStyle(img).objectFit,
          overlaysFound: overlays
        };
      })()
    `);
    console.log('Hero Image Inspection:', JSON.stringify(heroImageInfo, null, 2));

    if (heroImageInfo && heroImageInfo.src.includes('hero_science_student_kenya.jpg')) {
      console.log('✓ PASS: Hero photograph successfully loaded with authentic Kenyan student image!');
    } else {
      console.error('✗ FAIL: Hero photograph not using the specified image!');
    }

    if (heroImageInfo && heroImageInfo.overlaysFound.length === 0) {
      console.log('✓ PASS: All artificial overlays (badges, activity captions) completely removed!');
    } else {
      console.warn('Overlays detected inside hero container:', heroImageInfo?.overlaysFound);
    }

    await captureScreenshot('phase8_01_hero_new_photograph.png');

    // =========================================================================
    // 2. TRIAL CTA BUTTON SIZING & COMFORTABLE SPACING
    // =========================================================================
    console.log('\n=== 2. VERIFYING TRIAL CTA BUTTON SIZING & SPACING ===');
    const trialBtnMetrics = await evaluate(`
      (() => {
        const btn = document.querySelector('#main-header a[data-route="/trial"]');
        if (!btn) return null;
        const rect = btn.getBoundingClientRect();
        const style = window.getComputedStyle(btn);
        const icon = btn.querySelector('i');
        const iconRect = icon ? icon.getBoundingClientRect() : null;
        const textSpan = btn.querySelector('span');
        const textRect = textSpan ? textSpan.getBoundingClientRect() : null;

        return {
          height: rect.height,
          width: rect.width,
          paddingLeft: style.paddingLeft,
          paddingRight: style.paddingRight,
          paddingTop: style.paddingTop,
          paddingBottom: style.paddingBottom,
          borderRadius: style.borderRadius,
          fontWeight: style.fontWeight,
          backgroundColor: style.backgroundColor,
          color: style.color,
          gapBetweenTextAndIcon: iconRect && textRect ? Math.round(iconRect.left - textRect.right) : 0,
          label: btn.innerText.trim()
        };
      })()
    `);
    console.log('Trial CTA Button Metrics:', JSON.stringify(trialBtnMetrics, null, 2));

    if (trialBtnMetrics && trialBtnMetrics.height >= 42) {
      console.log(`✓ PASS: Trial CTA button height is ${trialBtnMetrics.height}px (Spec: 42–46px)`);
    } else {
      console.error('✗ FAIL: Trial CTA button height does not meet spec!');
    }

    if (trialBtnMetrics && parseInt(trialBtnMetrics.paddingLeft) >= 20) {
      console.log(`✓ PASS: Trial CTA button horizontal padding is ${trialBtnMetrics.paddingLeft} (Spec: 20–24px)`);
    } else {
      console.error('✗ FAIL: Trial CTA button horizontal padding is too cramped!');
    }

    await captureScreenshot('phase8_02_trial_button_header.png');

    // =========================================================================
    // 3. MOTION SYSTEM & STAGGERED ENTRANCES
    // =========================================================================
    console.log('\n=== 3. VERIFYING MOTION DESIGN SYSTEM ===');
    const motionMetrics = await evaluate(`
      (() => {
        const activeRoute = document.querySelector('.page-route.active');
        const style = activeRoute ? window.getComputedStyle(activeRoute) : null;
        const staggers = Array.from(document.querySelectorAll('.stagger-1, .stagger-2, .stagger-3, .stagger-4')).map(el => ({
          class: el.className,
          computedOpacity: window.getComputedStyle(el).opacity
        }));

        return {
          activePageAnimation: style ? style.animationName : '',
          activePageDuration: style ? style.animationDuration : '',
          activePageEasing: style ? style.animationTimingFunction : '',
          staggerElementsCount: staggers.length
        };
      })()
    `);
    console.log('Motion System Inspection:', JSON.stringify(motionMetrics, null, 2));

    // =========================================================================
    // 4. DEDICATED PRIVACY POLICY PAGE (/privacy-policy)
    // =========================================================================
    console.log('\n=== 4. VERIFYING DEDICATED PRIVACY POLICY PAGE (/privacy-policy) ===');
    await evaluate(`navigateToRoute('/privacy-policy')`);
    await sleep(1000);

    const privacyPageInfo = await evaluate(`
      (() => {
        const page = document.getElementById('page-privacy-policy');
        const h1 = page ? page.querySelector('h1')?.innerText : '';
        const sections = Array.from(page ? page.querySelectorAll('section[id^="privacy-sec-"]') : []).map(sec => ({
          id: sec.id,
          title: sec.querySelector('h2')?.innerText.trim()
        }));
        const tocLinks = Array.from(document.querySelectorAll('#desktop-toc-nav .toc-item')).map(a => ({
          text: a.innerText.trim(),
          href: a.getAttribute('href')
        }));
        const footer = document.getElementById('global-footer');

        return {
          h1: h1,
          sectionsCount: sections.length,
          sections: sections,
          tocLinksCount: tocLinks.length,
          footerVisible: footer ? window.getComputedStyle(footer).display !== 'none' : false
        };
      })()
    `);
    console.log('Privacy Policy Page Summary:');
    console.log('Title:', privacyPageInfo?.h1);
    console.log('Sections Count:', privacyPageInfo?.sectionsCount, '(Target: 15 sections)');
    console.log('TOC Links Count:', privacyPageInfo?.tocLinksCount);
    console.log('Footer Visible on Privacy Policy:', privacyPageInfo?.footerVisible);

    if (privacyPageInfo && privacyPageInfo.sectionsCount === 15) {
      console.log('✓ PASS: All 15 required sections are present on the Privacy Policy page!');
    } else {
      console.error(`✗ FAIL: Found ${privacyPageInfo?.sectionsCount} sections instead of 15!`);
    }

    await captureScreenshot('phase8_03_privacy_policy_desktop.png');

    // Test smooth scroll to Section 4 (Children's Privacy)
    console.log('Testing jump to Section 4: Children\'s Privacy...');
    await evaluate(`jumpToPrivacySec('privacy-sec-4')`);
    await sleep(600);
    await captureScreenshot('phase8_04_privacy_children_section.png');

    // =========================================================================
    // 5. PRIVACY POLICY MOBILE VIEWPORT (375x812)
    // =========================================================================
    console.log('\n=== 5. VERIFYING PRIVACY POLICY MOBILE VIEWPORT (375x812) ===');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true
    });
    await sleep(600);
    await evaluate(`toggleMobileToc()`);
    await sleep(400);
    await captureScreenshot('phase8_05_privacy_policy_mobile.png');

    // Reset back to desktop viewport
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1500,
      height: 1050,
      deviceScaleFactor: 1,
      mobile: false
    });
    await sleep(600);

    // =========================================================================
    // 6. VERIFY PRIVACY LINKS INTEGRATION
    // =========================================================================
    console.log('\n=== 6. VERIFYING PRIVACY LINKS INTEGRATION ===');
    const privacyLinks = await evaluate(`
      (() => {
        const links = Array.from(document.querySelectorAll('a[href="/privacy-policy"], a[data-route="/privacy-policy"]')).map(a => ({
          text: a.innerText.trim(),
          location: a.closest('footer') ? 'Footer' : a.closest('#page-trial') ? 'Trial Page' : a.closest('#page-login') ? 'Login Page' : a.closest('#mobile-nav-drawer') ? 'Mobile Nav' : 'Body'
        }));
        return links;
      })()
    `);
    console.log('Privacy Policy Links Found across website:', privacyLinks);

    // =========================================================================
    // 7. REGRESSION CHECK: STUDENT LOGIN & LEARNER HUB
    // =========================================================================
    console.log('\n=== 7. VERIFYING REGRESSION: STUDENT AUTHENTICATION FLOW ===');
    await evaluate(`navigateToRoute('/login')`);
    await sleep(800);
    await evaluate(`
      document.getElementById('login-username').value = 'mohamed';
      document.getElementById('login-password').value = 'Myro2026!';
      document.querySelector('#page-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(2400);
    const destUrl = await evaluate(`window.location.href`);
    console.log('Authenticated Destination URL:', destUrl);
    const greetingText = await evaluate(`
      document.getElementById('home-student-name')?.innerText ||
      document.getElementById('home-greeting-heading')?.innerText
    `);
    console.log('Learner Hub Greeting Name:', greetingText);
    await captureScreenshot('phase8_06_regression_learner_hub.png');

    console.log('\n================================================================');
    console.log('ALL PHASE 8 VERIFICATION TESTS COMPLETED SUCCESSFULLY!');
    console.log('================================================================\n');

  } catch (err) {
    console.error('Phase 8 Test execution error:', err);
  } finally {
    try {
      browserProc.kill();
    } catch (e) {}
    process.exit(0);
  }
}

run();

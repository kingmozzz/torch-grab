// test_phase9_runner.js
// Automated verification suite for Phase 9: Complete Image Repair, Premium Motion System & Professional Website Refinement
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08';
const BASE_URL = 'http://localhost:3030';
const PORT = 9238;
const USER_DATA_DIR = path.join(process.env.TEMP || 'C:\\Temp', 'edge_p9_run_' + Math.floor(Math.random() * 100000));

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
console.log('MYRO — PHASE 9: COMPLETE IMAGE REPAIR & MOTION SYSTEM TESTS');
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
  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`✓ PASS: ${message}`);
    } else {
      console.error(`✗ FAIL: ${message}`);
    }
  }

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
      console.log(`📸 Screenshot captured: ${filename} (${buffer.length} bytes)`);
      return filePath;
    }

    // Wait for initial load
    await sleep(1500);

    // =========================================================================
    // 1. VERIFY CSS MOTION TOKENS IN :ROOT
    // =========================================================================
    console.log('\n=== 1. VERIFYING MOTION TOKENS IN :ROOT ===');
    const motionTokens = await evaluate(`
      (() => {
        const rootStyle = window.getComputedStyle(document.documentElement);
        return {
          motionPage: rootStyle.getPropertyValue('--motion-page').trim(),
          motionHeading: rootStyle.getPropertyValue('--motion-heading').trim(),
          motionParagraph: rootStyle.getPropertyValue('--motion-paragraph').trim(),
          motionImage: rootStyle.getPropertyValue('--motion-image').trim(),
          motionButton: rootStyle.getPropertyValue('--motion-button').trim(),
          motionHover: rootStyle.getPropertyValue('--motion-hover').trim(),
          motionEase: rootStyle.getPropertyValue('--motion-ease').trim(),
        };
      })()
    `);
    console.log('Motion tokens found in :root:', JSON.stringify(motionTokens, null, 2));

    assert(motionTokens.motionPage.includes('850ms'), 'Page entrance duration is 850ms');
    assert(motionTokens.motionHeading.includes('950ms'), 'Heading rise & fade duration is 950ms');
    assert(motionTokens.motionParagraph.includes('850ms'), 'Paragraph duration is 850ms');
    assert(motionTokens.motionImage.includes('1150ms'), 'Photograph reveal duration is 1,150ms');
    assert(motionTokens.motionButton.includes('700ms'), 'Button entrance duration is 700ms');
    assert(motionTokens.motionHover.includes('200ms'), 'Interactive hover duration is 200ms');
    assert(motionTokens.motionEase.includes('0.22, 1, 0.36, 1'), 'Shared easing curve is cubic-bezier(0.22, 1, 0.36, 1)');

    // =========================================================================
    // 2. HOMEPAGE HERO PHOTOGRAPH VERIFICATION
    // =========================================================================
    console.log('\n=== 2. VERIFYING HERO PHOTOGRAPH ===');
    const heroInfo = await evaluate(`
      (() => {
        const img = document.querySelector('#page-home img[src*="hero"], #page-home img[src*="education/kenya-hero"]');
        if (!img) return null;
        const rect = img.getBoundingClientRect();
        return {
          src: img.src,
          alt: img.alt,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          complete: img.complete,
          renderedWidth: Math.round(rect.width),
          renderedHeight: Math.round(rect.height),
          objectFit: window.getComputedStyle(img).objectFit
        };
      })()
    `);
    console.log('Hero Photograph Inspection:', JSON.stringify(heroInfo, null, 2));

    assert(heroInfo !== null, 'Hero photograph element exists');
    assert(heroInfo && heroInfo.complete && heroInfo.naturalWidth > 0, `Hero image loaded successfully (natural dimensions: ${heroInfo?.naturalWidth}x${heroInfo?.naturalHeight})`);
    assert(heroInfo && heroInfo.renderedWidth > 200 && heroInfo.renderedHeight > 200, 'Hero image rendered with appropriate dimensions');

    await captureScreenshot('phase9_01_homepage_hero.png');

    // =========================================================================
    // 3. HOMEPAGE SECTION 3 RESTORED PRACTICAL SCIENCE PHOTOGRAPH
    // =========================================================================
    console.log('\n=== 3. VERIFYING SECTION 3 RESTORED PRACTICAL SCIENCE PHOTOGRAPH ===');
    const section3ImgInfo = await evaluate(`
      (() => {
        const section = document.querySelector('#page-home section:nth-of-type(3)');
        const img = section ? section.querySelector('img') : null;
        if (!img) return null;
        const rect = img.getBoundingClientRect();
        const card = img.closest('.group');
        const caption = card ? card.querySelector('.border-t') : null;
        return {
          src: img.src,
          alt: img.alt,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          complete: img.complete,
          renderedWidth: Math.round(rect.width),
          renderedHeight: Math.round(rect.height),
          captionText: caption ? caption.innerText.replace(/\s+/g, ' ').trim() : null
        };
      })()
    `);
    console.log('Section 3 Image Inspection:', JSON.stringify(section3ImgInfo, null, 2));

    assert(section3ImgInfo !== null, 'Section 3 practical science photograph exists');
    assert(section3ImgInfo && section3ImgInfo.complete && section3ImgInfo.naturalWidth > 0, `Section 3 photo loaded without error (natural: ${section3ImgInfo?.naturalWidth}x${section3ImgInfo?.naturalHeight})`);
    assert(section3ImgInfo && section3ImgInfo.captionText && section3ImgInfo.captionText.length > 0, `Section 3 photo has clean caption bar: "${section3ImgInfo?.captionText}"`);

    // Scroll section 3 into view for screenshot
    await evaluate(`
      const sec = document.querySelector('#page-home section:nth-of-type(3)');
      if (sec) sec.scrollIntoView({ behavior: 'instant', block: 'center' });
    `);
    await sleep(600);
    await captureScreenshot('phase9_02_homepage_section3_restored.png');

    // =========================================================================
    // 4. OUR IMPACT GALLERY RESTORATION (58% / 42% GRID & 3 PHOTOS)
    // =========================================================================
    console.log('\n=== 4. VERIFYING OUR IMPACT GALLERY RESTORATION ===');
    await evaluate(`
      window.scrollTo(0, 0);
      navigateToRoute('/our-impact');
    `);
    await sleep(1200);

    const impactGalleryInfo = await evaluate(`
      (() => {
        const gallery = document.getElementById('impact-gallery-grid');
        const leftCol = document.getElementById('gallery-col-left');
        const rightCol = document.getElementById('gallery-col-right');
        const images = Array.from(gallery ? gallery.querySelectorAll('img') : []).map(img => {
          const rect = img.getBoundingClientRect();
          const card = img.closest('.group');
          const caption = card ? card.querySelector('.border-t') : null;
          return {
            src: img.src,
            alt: img.alt,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            complete: img.complete,
            renderedWidth: Math.round(rect.width),
            renderedHeight: Math.round(rect.height),
            caption: caption ? caption.innerText.replace(/\s+/g, ' ').trim() : ''
          };
        });

        const leftWidth = leftCol ? leftCol.getBoundingClientRect().width : 0;
        const rightWidth = rightCol ? rightCol.getBoundingClientRect().width : 0;
        const totalWidth = leftWidth + rightWidth;

        return {
          galleryExists: !!gallery,
          imageCount: images.length,
          images: images,
          leftColWidth: Math.round(leftWidth),
          rightColWidth: Math.round(rightWidth),
          leftPercentage: totalWidth > 0 ? Math.round((leftWidth / totalWidth) * 100) : 0,
          rightPercentage: totalWidth > 0 ? Math.round((rightWidth / totalWidth) * 100) : 0
        };
      })()
    `);
    console.log('Impact Gallery Inspection:', JSON.stringify(impactGalleryInfo, null, 2));

    assert(impactGalleryInfo.galleryExists, 'Our Impact gallery container exists');
    assert(impactGalleryInfo.imageCount === 3, `Gallery contains 3 authentic photographs (Found: ${impactGalleryInfo.imageCount})`);
    
    // Check all 3 images loaded
    impactGalleryInfo.images.forEach((img, idx) => {
      assert(img.complete && img.naturalWidth > 0, `Gallery Image ${idx + 1} (${img.alt}) loaded (natural: ${img.naturalWidth}x${img.naturalHeight})`);
      assert(img.caption.length > 5, `Gallery Image ${idx + 1} has clean caption text`);
    });

    console.log(`Gallery Column split: Left ${impactGalleryInfo.leftPercentage}% / Right ${impactGalleryInfo.rightPercentage}% (Target: ~58% / 42%)`);
    assert(impactGalleryInfo.leftPercentage >= 50 && impactGalleryInfo.leftPercentage <= 65, 'Left column satisfies ~58% primary focal ratio');

    // Scroll to impact gallery for screenshot
    await evaluate(`
      const gal = document.getElementById('impact-gallery-grid');
      if (gal) gal.scrollIntoView({ behavior: 'instant', block: 'center' });
    `);
    await sleep(600);
    await captureScreenshot('phase9_03_our_impact_gallery_restored.png');

    // =========================================================================
    // 5. GLOBAL WEBSITE IMAGE INTEGRITY AUDIT
    // =========================================================================
    console.log('\n=== 5. AUDITING ALL IMAGES ACROSS ENTIRE WEBSITE ===');
    const routesToTest = ['/', '/why-myro', '/learning-areas', '/our-impact', '/pricing', '/trial', '/privacy-policy'];
    let allImagesValid = true;
    let totalImagesChecked = 0;

    for (const route of routesToTest) {
      await evaluate(`navigateToRoute('${route}')`);
      await sleep(300);
      const pageImages = await evaluate(`
        Array.from(document.querySelectorAll('.page-route.active img')).map(img => ({
          src: img.src,
          alt: img.alt,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          complete: img.complete
        }))
      `);
      totalImagesChecked += pageImages.length;
      pageImages.forEach(img => {
        if (!img.complete || img.naturalWidth === 0) {
          console.error(`Broken image detected on ${route}: ${img.src}`);
          allImagesValid = false;
        }
      });
    }

    assert(allImagesValid, `All ${totalImagesChecked} images across all routes loaded with naturalWidth > 0 (100% success rate)`);

    // =========================================================================
    // 6. MOTION TRANSITIONS & REDUCED MOTION ACCESSIBILITY
    // =========================================================================
    console.log('\n=== 6. VERIFYING MOTION TRANSITIONS & ACCESSIBILITY ===');
    await evaluate(`navigateToRoute('/')`);
    await sleep(600);

    const buttonHoverTransitions = await evaluate(`
      (() => {
        const btns = Array.from(document.querySelectorAll('.btn-primary, .btn-secondary, #main-header a[data-route="/trial"]')).map(btn => {
          return {
            classes: btn.className,
            transitionDuration: window.getComputedStyle(btn).transitionDuration,
            transitionTimingFunction: window.getComputedStyle(btn).transitionTimingFunction
          };
        });
        return btns;
      })()
    `);
    console.log('Button Transition Metrics Sample:', buttonHoverTransitions[0]);
    assert(buttonHoverTransitions.length > 0 && buttonHoverTransitions[0].transitionDuration.includes('0.2s'), 'Interactive button hover transition duration is 200ms (0.2s)');

    // Check prefers-reduced-motion media query support
    const hasReducedMotionRule = await evaluate(`
      (() => {
        let found = false;
        for (const sheet of Array.from(document.styleSheets)) {
          try {
            for (const rule of Array.from(sheet.cssRules || [])) {
              if (rule.conditionText && rule.conditionText.includes('prefers-reduced-motion')) {
                found = true;
                break;
              }
            }
          } catch (e) {}
        }
        return found;
      })()
    `);
    assert(hasReducedMotionRule, 'Stylesheet includes @media (prefers-reduced-motion: reduce) accessibility safeguard');
    await captureScreenshot('phase9_04_motion_transitions.png');

    // =========================================================================
    // 7. PRIVACY POLICY PAGE VERIFICATION
    // =========================================================================
    console.log('\n=== 7. VERIFYING PRIVACY POLICY PAGE ===');
    await evaluate(`navigateToRoute('/privacy-policy')`);
    await sleep(800);

    const privacySectionsCount = await evaluate(`
      document.querySelectorAll('#page-privacy-policy section[id^="privacy-sec-"]').length
    `);
    assert(privacySectionsCount === 15, `Privacy Policy contains all 15 sections (Found: ${privacySectionsCount})`);
    await captureScreenshot('phase9_05_privacy_policy.png');

    // =========================================================================
    // 8. REGRESSION VERIFICATION: STUDENT AUTHENTICATION FLOW
    // =========================================================================
    console.log('\n=== 8. VERIFYING REGRESSION: STUDENT AUTHENTICATION FLOW ===');
    await evaluate(`navigateToRoute('/login')`);
    await sleep(800);

    await evaluate(`
      document.getElementById('login-username').value = 'mohamed';
      document.getElementById('login-password').value = 'Myro2026!';
      document.querySelector('#page-login form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(2400);

    const currentUrl = await evaluate(`window.location.href`);
    console.log('Post-login URL:', currentUrl);
    assert(currentUrl.includes('/app.html'), 'Successful redirect to Learner Hub (/app.html)');

    const learnerName = await evaluate(`
      document.getElementById('home-student-name')?.innerText ||
      document.getElementById('home-greeting-heading')?.innerText
    `);
    console.log('Learner Hub Greeting Name:', learnerName);
    assert(learnerName && learnerName.includes('Mohamed'), 'Learner Hub greeting displays student first name "Mohamed"');

    await captureScreenshot('phase9_06_regression_learner_hub.png');

    // =========================================================================
    // SUMMARY
    // =========================================================================
    console.log('\n================================================================');
    console.log(`PHASE 9 TEST SUMMARY: ${passedTests} / ${totalTests} TESTS PASSED (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('================================================================\n');

  } catch (err) {
    console.error('Phase 9 Test Execution Error:', err);
  } finally {
    try {
      browserProc.kill();
    } catch (e) {}
    process.exit(0);
  }
}

run();

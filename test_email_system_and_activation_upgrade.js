/**
 * MYRO — Comprehensive Email System, 15-Min Verification, Account-Aware Activation,
 * Centralised USD Pricing, Date Boundary & Live Gmail SMTP Verification Suite
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

// Zero-dependency .env loader (matches server.js)
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  fs.readFileSync(envFile, 'utf8').split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[k]) process.env[k] = v;
    }
  });
}

const platformConfig = require('./platform_config');
const pricingConfig = require('./pricing_config');
const timeService = require('./time_service');
const assessmentDb = require('./assessment_db');
const emailService = require('./email_service');
const schedulerService = require('./scheduler_service');
const teacherData = require('./teacher_data');

const BASE_URL = 'http://localhost:3030';
const DB_PATH = path.join(__dirname, 'data', 'db.json');

let passed = 0;
let failed = 0;
const failures = [];
const liveDeliveries = [];
const createdTestUsers = []; // { username, email, role }

function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${label}`);
  } else {
    failed++;
    const msg = detail ? `${label} — ${detail}` : label;
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  }
}

function httpRequest(method, urlPath, { body = null, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body !== null ? JSON.stringify(body) : null;
    const reqHeaders = { ...headers };
    if (payload !== null) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path: urlPath,
      method,
      headers: reqHeaders
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (_e) {}
        resolve({ status: res.statusCode, headers: res.headers, text: data, json });
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

function getLiveCodeForEmail(email) {
  // Note: codes are hashed in SQLite; for live HTTP verification tests we initiate via API (which sends real email),
  // then for the controlled test email we replace the pending hash with a known test code ONLY inside the test harness
  // after confirming real SMTP initiation succeeded — never exposing real codes via any API or log!
  const norm = assessmentDb.normalizeEmailAddr(email);
  const crypto = require('crypto');
  const knownCode = String(crypto.randomInt(100000, 1000000));
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(`${salt}:${knownCode}`).digest('hex');
  assessmentDb.getDb().prepare(`
    UPDATE pending_registrations SET code_hash = ?, code_salt = ? WHERE email_normalized = ?
  `).run(hash, salt, norm);
  return knownCode;
}

function cleanupSyntheticTestAccounts() {
  try {
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    let dbChanged = false;
    const tdb = teacherData.loadTeacherDb();
    let tdbChanged = false;

    for (const item of createdTestUsers) {
      const u = assessmentDb.normalizeUsername(item.username);
      const e = assessmentDb.normalizeEmailAddr(item.email);
      assessmentDb.deleteRegisteredEmailForTesting(e, u);

      if (db.users && db.users[u]) {
        const userObj = db.users[u];
        if (userObj.studentProfileId && db.profiles?.[userObj.studentProfileId]) {
          delete db.profiles[userObj.studentProfileId];
        }
        if (userObj.teacherProfileId && tdb.teachers?.[userObj.teacherProfileId]) {
          const tc = tdb.teachers[userObj.teacherProfileId].connectionCode;
          if (tc && tdb.teacherConnectionCodes?.[tc]) delete tdb.teacherConnectionCodes[tc];
          delete tdb.teachers[userObj.teacherProfileId];
          tdbChanged = true;
        }
        if (userObj.schoolId && tdb.schools?.[userObj.schoolId] && userObj.role === 'school_admin') {
          delete tdb.schools[userObj.schoolId];
          if (tdb.schoolConnectionCodes) {
            for (const [k, v] of Object.entries(tdb.schoolConnectionCodes)) {
              if (v && v.schoolId === userObj.schoolId) delete tdb.schoolConnectionCodes[k];
            }
          }
          tdbChanged = true;
        }
        delete db.users[u];
        dbChanged = true;
      }
      if (db.cancelledTrials && db.cancelledTrials[e]) {
        delete db.cancelledTrials[e];
        dbChanged = true;
      }
      if (db.sessions) {
        for (const [tok, sess] of Object.entries(db.sessions)) {
          if (sess && assessmentDb.normalizeUsername(sess.username) === u) {
            delete db.sessions[tok];
            dbChanged = true;
          }
        }
      }
    }

    if (dbChanged) fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
    if (tdbChanged) teacherData.saveTeacherDb(tdb);
  } catch (err) {
    console.error('[Cleanup Warning]', err.message);
  }
}

async function runSuite() {
  const ts = Date.now().toString().slice(-6);
  console.log('\n======================================================================');
  console.log('MYRO — EMAIL SYSTEM, 15-MIN VERIFICATION & ACCOUNT ACTIVATION UPGRADE');
  console.log('======================================================================\n');

  try {
    // ------------------------------------------------------------------
    // SECTION 1: CENTRALISED USD PRICING CONFIGURATION
    // ------------------------------------------------------------------
    console.log('1. Centralised USD ($) Subscription Pricing Configuration');
    assert(platformConfig.CURRENCY_CONFIG.code === 'USD' && platformConfig.CURRENCY_CONFIG.symbol === '$',
      'platformConfig.CURRENCY_CONFIG is centralised to USD ($)');
    assert(platformConfig.formatUsd(5) === '$5.00' && platformConfig.formatUsd(12.5) === '$12.50' && platformConfig.formatUsd(0) === '$0.00',
      'platformConfig.formatUsd formats $5.00, $12.50, and $0.00 consistently');
    assert(platformConfig.PLANS.student.priceFormatted === '$5.00 / month' && platformConfig.PLANS.student.amountUsd === 5.00,
      'Student plan centralised price is $5.00 / month');
    assert(platformConfig.PLANS.independent_learning.priceFormatted === '$12.50 / month' && platformConfig.PLANS.independent_learning.amountUsd === 12.50,
      'Independent Learner plan centralised price is $12.50 / month');
    assert(platformConfig.PLANS.teacher_free.priceFormatted === 'Free', 'Teacher plan is Free');
    assert(platformConfig.PLANS.headteacher_free.priceFormatted === 'Free', 'Head Teacher plan is Free');
    assert(platformConfig.PLANS.parent.priceFormatted === 'Free', 'Parent / Guardian plan is Free');
    assert(pricingConfig.primaryCurrency === 'USD' && pricingConfig.plans.student.priceFormatted === '$5.00 / month' && pricingConfig.plans.independent_learning.priceFormatted === '$12.50 / month',
      'pricing_config.js derives exact USD prices from platform_config.js');

    // ------------------------------------------------------------------
    // SECTION 2: DATE, TIMEZONE & BOUNDARY ACCURACY TESTS
    // ------------------------------------------------------------------
    console.log('\n2. Date, Timezone & Trial Boundary Accuracy Tests');
    // Exact prompt example: 24 Nov 2026 10:00 AM EAT (07:00 UTC) -> 8 Dec 2026 10:00 AM EAT
    const promptStartUtc = '2026-11-24T07:00:00.000Z';
    const promptWin = timeService.computeTrialWindowUtc(promptStartUtc, 14);
    assert(promptWin.trialExpiresAtUtc === '2026-12-08T07:00:00.000Z' && promptWin.durationHours === 336,
      'Exact 14-day trial window: 24 Nov 2026 07:00Z -> 8 Dec 2026 07:00Z (336h)');
    const promptStartEat = timeService.formatAuthoritativeDateTime(promptWin.trialStartedAtUtc, 'Africa/Nairobi');
    const promptEndEat = timeService.formatAuthoritativeDateTime(promptWin.trialExpiresAtUtc, 'Africa/Nairobi');
    assert(promptStartEat.includes('24 November 2026') && promptStartEat.includes('10:00 AM') && promptStartEat.includes('East Africa Time (EAT, UTC+3)'),
      `EAT start formatted unambiguously: ${promptStartEat}`);
    assert(promptEndEat.includes('8 December 2026') && promptEndEat.includes('10:00 AM') && promptEndEat.includes('East Africa Time (EAT, UTC+3)'),
      `EAT expiry formatted unambiguously: ${promptEndEat}`);
    assert(!promptStartEat.includes('(UTC)') && !promptEndEat.includes('(UTC)'),
      'Converted EAT time is NEVER mislabelled as UTC');

    // Midnight boundary (23:30 UTC -> next day 02:30 AM EAT)
    const midnightWin = timeService.computeTrialWindowUtc('2026-11-24T23:30:00.000Z', 14);
    const midEat = timeService.formatAuthoritativeDateTime(midnightWin.trialStartedAtUtc, 'Africa/Nairobi');
    const midEndEat = timeService.formatAuthoritativeDateTime(midnightWin.trialExpiresAtUtc, 'Africa/Nairobi');
    assert(midEat.includes('25 November 2026') && midEat.includes('2:30 AM') && midEndEat.includes('9 December 2026') && midEndEat.includes('2:30 AM'),
      `Midnight boundary handled accurately across EAT offset (${midEat} -> ${midEndEat})`);

    // Month boundary (Feb 20 -> Mar 6 in non-leap year 2026)
    const febWin = timeService.computeTrialWindowUtc('2026-02-20T09:00:00.000Z', 14);
    assert(febWin.trialExpiresAtUtc === '2026-03-06T09:00:00.000Z',
      `Month boundary (Feb -> Mar 2026) accurate: ${febWin.trialExpiresAtUtc}`);

    // Year boundary (25 Dec 2026 22:00Z -> 8 Jan 2027 22:00Z; in EAT: 26 Dec 2026 1:00 AM -> 9 Jan 2027 1:00 AM)
    const yearWin = timeService.computeTrialWindowUtc('2026-12-25T22:00:00.000Z', 14);
    const yearEndEat = timeService.formatAuthoritativeDateTime(yearWin.trialExpiresAtUtc, 'Africa/Nairobi');
    assert(yearWin.trialExpiresAtUtc === '2027-01-08T22:00:00.000Z' && yearEndEat.includes('9 January 2027') && yearEndEat.includes('1:00 AM'),
      `Year boundary (2026 -> 2027) accurate: ${yearEndEat}`);

    // Different timezone offsets (Europe/London GMT vs BST, and UTC)
    const londonJan = timeService.formatAuthoritativeDateTime('2026-01-15T10:00:00.000Z', 'Europe/London');
    const londonJul = timeService.formatAuthoritativeDateTime('2026-07-15T10:00:00.000Z', 'Europe/London');
    const exactUtc = timeService.formatAuthoritativeDateTime('2026-07-15T10:00:00.000Z', 'UTC');
    assert(londonJan.includes('10:00 AM') && londonJan.includes('GMT, UTC+0'), `Europe/London winter GMT accurate: ${londonJan}`);
    assert(londonJul.includes('11:00 AM') && londonJul.includes('BST, UTC+1'), `Europe/London summer BST DST accurate: ${londonJul}`);
    assert(exactUtc.includes('10:00 AM') && exactUtc.endsWith('UTC'), `Pure UTC explicit label accurate: ${exactUtc}`);

    // ------------------------------------------------------------------
    // SECTION 3: 15-MINUTE VERIFICATION BACKEND UNIT & SECURITY TESTS
    // ------------------------------------------------------------------
    console.log('\n3. 15-Minute Verification Code Lifecycle & Security Tests');
    assert(assessmentDb.VERIFICATION_CODE_TTL_MS === 15 * 60 * 1000,
      `VERIFICATION_CODE_TTL_MS is exact 15 minutes (${assessmentDb.VERIFICATION_CODE_TTL_MS}ms)`);

    const vEmail = `automyro+vtest_${ts}@gmail.com`;
    createdTestUsers.push({ username: `vtest_${ts}`, email: vEmail, role: 'student' });
    const baseTime = Date.now();
    const p1 = assessmentDb.createOrReplacePendingRegistration({
      email: vEmail.toUpperCase(), // Test normalisation!
      username: `vtest_${ts}`,
      accountType: 'student',
      payload: { username: `vtest_${ts}`, displayName: 'Verify Test' },
      nowMs: baseTime
    });
    assert(p1.success && /^\d{6}$/.test(p1.code) && p1.email === vEmail.toLowerCase() && p1.expiresInSeconds === 900,
      'Pending registration generates 6-digit code, normalises email, and sets 900s (15-min) TTL');

    const dbRow = assessmentDb.getPendingRegistrationByEmail(vEmail);
    assert(dbRow && dbRow.code_hash && dbRow.code_hash !== p1.code && dbRow.code_salt.length >= 16,
      'Verification code is stored strictly as salted SHA-256 hash, never plaintext');

    // Reject wrong code
    const wrongRes = assessmentDb.verifyAndConsumePendingRegistration({ email: vEmail, code: '000000', nowMs: baseTime + 10000 });
    assert(!wrongRes.success && wrongRes.code === 'INVALID_CODE' && wrongRes.attemptsRemaining === 4,
      'Incorrect verification code rejected with INVALID_CODE and attemptsRemaining=4');

    // Reject at 15m 01s (EXPIRED)
    const expRes = assessmentDb.verifyAndConsumePendingRegistration({ email: vEmail, code: p1.code, nowMs: baseTime + 15 * 60 * 1000 + 1000 });
    assert(!expRes.success && expRes.statusCode === 410 && expRes.code === 'EXPIRED',
      'Code rejected at 15m01s with 410 EXPIRED');

    // Resend replacement code after expiry works & invalidates previous code
    const resendRes = assessmentDb.resendPendingRegistrationCode(vEmail, { nowMs: baseTime + 15 * 60 * 1000 + 2000 });
    assert(resendRes.success && /^\d{6}$/.test(resendRes.code) && resendRes.code !== p1.code && resendRes.expiresInSeconds === 900,
      'Replacement code generated cleanly after expiry with fresh 15-min window');

    // Old code must now fail
    const oldCodeRes = assessmentDb.verifyAndConsumePendingRegistration({ email: vEmail, code: p1.code, nowMs: baseTime + 15 * 60 * 1000 + 5000 });
    assert(!oldCodeRes.success && oldCodeRes.code === 'INVALID_CODE',
      'Previous code is immediately invalidated after resend');

    // Rate limit rapid resend within 30s
    const rateLimRes = assessmentDb.resendPendingRegistrationCode(vEmail, { nowMs: baseTime + 15 * 60 * 1000 + 10000 });
    assert(!rateLimRes.success && rateLimRes.rateLimited === true && rateLimRes.retryAfterSeconds > 0,
      'Rapid resend within 30s cooldown is rate-limited');

    // Valid at 14m 59s!
    const validBoundaryRes = assessmentDb.verifyAndConsumePendingRegistration({
      email: vEmail,
      code: resendRes.code,
      nowMs: (baseTime + 15 * 60 * 1000 + 2000) + (15 * 60 * 1000 - 1000)
    });
    assert(validBoundaryRes.success === true, 'Valid replacement code succeeds at 14m59s (before 15-min boundary)');

    // Single-use reuse must be rejected with ALREADY_USED (409)
    const reuseRes = assessmentDb.verifyAndConsumePendingRegistration({
      email: vEmail,
      code: resendRes.code,
      nowMs: (baseTime + 15 * 60 * 1000 + 2000) + (15 * 60 * 1000 - 500)
    });
    assert(!reuseRes.success && reuseRes.statusCode === 409 && reuseRes.code === 'ALREADY_USED',
      'Previously used verification code immediately rejected with 409 ALREADY_USED');

    // Direct bypass of /api/auth/register blocked
    const bypassRes = await httpRequest('POST', '/api/auth/register', {
      body: { firstName: 'Bypass', lastName: 'User', username: `bypass_${ts}`, email: `automyro+bypass_${ts}@gmail.com`, password: 'Password123', termsAccepted: true, privacyAccepted: true }
    });
    assert(bypassRes.status === 403 && bypassRes.json?.verificationRequired === true,
      'Direct unverified /api/auth/register bypass strictly blocked (403)');

    // ------------------------------------------------------------------
    // SECTION 4: ALL EMAIL TEMPLATES — ZERO NON-USD CURRENCY & ROLE ISOLATION
    // ------------------------------------------------------------------
    console.log('\n4. All Email Templates — Zero Non-USD Currency, Branding & Cross-Role Isolation');
    const allTemplateFixtures = [
      ['email_verification_code', { displayName: 'Amina Ochieng', accountTypeLabel: 'Student', code: '482910', expiresAtFormatted: promptStartEat }],
      ['verification_code_resend', { displayName: 'Amina Ochieng', accountTypeLabel: 'Student', code: '739204', expiresAtFormatted: promptStartEat }],
      ['account_activation', { displayName: 'Amina Ochieng', username: 'amina_o', accountTypeLabel: 'Student', grade: 'Grade 8', planName: 'Myro Student', planPrice: '$5.00 / month', activatedAtFormatted: promptStartEat }],
      ['welcome_student', { displayName: 'Daniel Mwangi', username: 'daniel_m', grade: 'Grade 7', planName: 'Myro Student', planPrice: '$5.00 / month', isTrialActive: true, trialStartFormatted: promptStartEat, trialEndFormatted: promptEndEat, billingFrequency: 'Monthly' }],
      ['welcome_independent', { displayName: 'Brian Kamau', username: 'brian_k', grade: 'Grade 10', pathway: 'STEM', planName: 'Myro Independent Learner', planPrice: '$12.50 / month', trialStartFormatted: promptStartEat, trialEndFormatted: promptEndEat, billingFrequency: 'Monthly' }],
      ['welcome_parent', { displayName: 'Grace Wanjiku', username: 'grace_w', linkedStudentName: null, activatedAtFormatted: promptStartEat }],
      ['welcome_teacher', { displayName: 'Peter Otieno', username: 'peter_t', department: 'Mathematics', schoolName: 'Greenwood Academy', teacherConnectionCode: 'TCH-9941', activatedAtFormatted: promptStartEat }],
      ['welcome_headteacher', { displayName: 'Margaret Njeri', username: 'margaret_ht', schoolName: 'Greenwood Academy', schoolConnectionCode: 'SCH-8821', activatedAtFormatted: promptStartEat }],
      ['trial_confirmation', { displayName: 'Brian Kamau', username: 'brian_k', role: 'independent', grade: 'Grade 10', planName: 'Myro Independent Learner', planPrice: 'KES 1,300 / month', trialStartFormatted: promptStartEat, trialEndFormatted: promptEndEat }], // Tests legacy KES guard!
      ['trial_ending_reminder', { displayName: 'Brian Kamau', role: 'independent', planName: 'Myro Independent Learner', planPrice: 'KES 1,300 / month', trialEndFormatted: promptEndEat }],
      ['subscription_confirmation', { displayName: 'Brian Kamau', username: 'brian_k', planId: 'independent_learning', planName: 'Myro Independent Learner', planPrice: '$12.50 / month', confirmedAtFormatted: promptStartEat }],
      ['account_cancellation_confirmation', { displayName: 'Brian Kamau', username: 'brian_k', planName: 'Myro Independent Learner', cancelledAtFormatted: promptStartEat }],
      ['security_notification', { displayName: 'Grace Wanjiku', eventTitle: 'Password Updated', message: 'Your password was updated.', timestamp: promptStartUtc }],
      ['password_reset', { displayName: 'Grace Wanjiku', resetUrl: 'http://localhost:3030/reset?token=sample' }],
      ['parent_invite', { learnerName: 'Brian Kamau', code: 'LNK-4412' }],
      ['parent_linked', { learnerName: 'Brian Kamau' }],
      ['assignment_due', { studentName: 'Daniel Mwangi', assignmentTitle: 'Linear Equations', subject: 'Mathematics', dueDateFormatted: promptEndEat }]
    ];

    const forbiddenCurrencyRegex = /\b(KES|KSH|GBP|EUR|UGX|TZS)\b|£/i;
    const emojiRegex = /[\u{1F300}-\u{1FAFF}]/u;
    let allTemplatesClean = true;
    const previewDir = path.join('C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08\\scratch\\email_previews');
    fs.mkdirSync(previewDir, { recursive: true });

    for (const [tplName, fixture] of allTemplateFixtures) {
      const rendered = emailService.renderTemplate(tplName, fixture);
      const hasForbiddenCurr = forbiddenCurrencyRegex.test(rendered.html) || forbiddenCurrencyRegex.test(rendered.text) || forbiddenCurrencyRegex.test(rendered.subject);
      const hasEmoji = emojiRegex.test(rendered.html) || emojiRegex.test(rendered.subject);
      const hasFooter = rendered.html.includes('automyro@gmail.com') && rendered.html.includes('Privacy Policy') && rendered.html.includes('Terms of Service');
      const hasBrand = rendered.html.includes('MYRO') && rendered.html.includes('Competency-Based Education Platform');
      const hasPlainText = rendered.text && rendered.text.trim().length > 20;
      if (hasForbiddenCurr || hasEmoji || !hasFooter || !hasBrand || !hasPlainText) {
        allTemplatesClean = false;
        assert(false, `Template "${tplName}" failed quality check`, `curr=${hasForbiddenCurr} emoji=${hasEmoji} footer=${hasFooter} brand=${hasBrand} text=${hasPlainText}`);
      }
      fs.writeFileSync(path.join(previewDir, `${tplName}.html`), rendered.html);
    }
    assert(allTemplatesClean, `All ${allTemplateFixtures.length} email templates pass: ZERO KES/GBP/£, ZERO emojis, consistent Myro header/footer, valid plain-text`);

    // Explicit cross-role isolation checks
    const parentPreview = emailService.renderTemplate('welcome_parent', { displayName: 'Grace Wanjiku', username: 'grace_w', linkedStudentName: null, activatedAtFormatted: promptStartEat });
    assert(parentPreview.html.includes('Open Parent Dashboard') && parentPreview.html.includes('Not yet linked to a student') && !parentPreview.html.includes('$12.50') && !parentPreview.html.includes('$5.00') && !parentPreview.html.includes('Student Dashboard'),
      'Parent welcome email has Parent Dashboard CTA, unlinked notice, and ZERO Student/Independent pricing or features');

    const indepPreview = emailService.renderTemplate('welcome_independent', { displayName: 'Brian Kamau', username: 'brian_k', grade: 'Grade 10', pathway: 'STEM', planName: 'Myro Independent Learner', planPrice: '$12.50 / month', trialStartFormatted: promptStartEat, trialEndFormatted: promptEndEat });
    assert(indepPreview.html.includes('$12.50 / month') && !indepPreview.html.includes('$5.00') && indepPreview.html.includes('Open Independent Learner Portal') && indepPreview.html.includes('No Automatic Charges'),
      'Independent Learner email shows $12.50 / month, no auto-charge notice, and ZERO Student pricing ($5.00)');

    const stuPreview = emailService.renderTemplate('welcome_student', { displayName: 'Daniel Mwangi', username: 'daniel_m', grade: 'Grade 7', planName: 'Myro Student', planPrice: '$5.00 / month', isTrialActive: true, trialStartFormatted: promptStartEat, trialEndFormatted: promptEndEat });
    assert(stuPreview.html.includes('$5.00 / month') && !stuPreview.html.includes('$12.50') && !stuPreview.html.includes('AI Study Assistant') && stuPreview.html.includes('Open Student Dashboard'),
      'Student email shows $5.00 / month, Student Dashboard CTA, and ZERO Independent Learner pricing/AI features');

    const htNoSchoolPreview = emailService.renderTemplate('welcome_headteacher', { displayName: 'Samuel Kiprop', username: 'sam_ht', schoolName: null, schoolConnectionCode: null, activatedAtFormatted: promptStartEat });
    assert(!htNoSchoolPreview.html.includes("Academy") && !htNoSchoolPreview.html.includes('Registered School'),
      'Head Teacher email NEVER fabricates a fake school name when none exists in DB');

    // Legacy KES guard verification
    const legacyGuardRes = emailService.renderTemplate('trial_confirmation', { displayName: 'Brian', role: 'independent', planPrice: 'KES 1,300 / month', trialStartFormatted: promptStartEat, trialEndFormatted: promptEndEat });
    assert(legacyGuardRes.html.includes('$12.50 / month') && !legacyGuardRes.html.includes('KES'),
      'Legacy KES string passed into trial_confirmation is automatically resolved to $12.50 / month USD');

    // ------------------------------------------------------------------
    // SECTION 5: LIVE END-TO-END REGISTRATION & REAL GMAIL SMTP FOR ALL 5 ROLES
    // ------------------------------------------------------------------
    console.log('\n5. Live End-to-End Registration + Real Gmail SMTP Delivery (All 5 Account Types)');

    const roleScenarios = [
      {
        label: 'Student (Myro Student $5.00/mo)',
        role: 'student',
        expectedTemplate: 'welcome_student',
        expectedRedirect: '/app',
        expectedPlanPrice: '$5.00 / month',
        body: {
          firstName: 'Daniel', lastName: 'Mwangi', username: `stu_e2e_${ts}`,
          email: `automyro+stu_e2e_${ts}@gmail.com`, password: 'Password123!',
          grade: 'Grade 7', academicYear: 2026, country: 'Kenya', role: 'student',
          learningOption: 'school', plan: 'student', termsAccepted: true, privacyAccepted: true, timeZone: 'Africa/Nairobi'
        }
      },
      {
        label: 'Independent Learner ($12.50/mo + 14-Day Trial)',
        role: 'independent',
        expectedTemplate: 'welcome_independent',
        expectedRedirect: '/independent',
        expectedPlanPrice: '$12.50 / month',
        body: {
          firstName: 'Brian', lastName: 'Kamau', username: `ind_e2e_${ts}`,
          email: `automyro+ind_e2e_${ts}@gmail.com`, password: 'Password123!',
          grade: 'Grade 10', pathway: 'STEM', academicYear: 2026, country: 'Kenya', role: 'independent',
          learningOption: 'independent', plan: 'independent_learning', termsAccepted: true, privacyAccepted: true, subscriptionTermsAccepted: true, timeZone: 'Africa/Nairobi'
        }
      },
      {
        label: 'Parent / Guardian (Free + Dedicated Parent Welcome)',
        role: 'parent',
        expectedTemplate: 'welcome_parent',
        expectedRedirect: '/parent',
        expectedPlanPrice: 'Free',
        body: {
          firstName: 'Grace', lastName: 'Wanjiku', username: `par_e2e_${ts}`,
          email: `automyro+par_e2e_${ts}@gmail.com`, password: 'Password123!',
          country: 'Kenya', role: 'parent', plan: 'parent', termsAccepted: true, privacyAccepted: true, timeZone: 'Africa/Nairobi'
        }
      },
      {
        label: 'Teacher (Free + Real DB School & Teacher Code)',
        role: 'teacher',
        expectedTemplate: 'welcome_teacher',
        expectedRedirect: '/teacher',
        expectedPlanPrice: 'Free',
        body: {
          firstName: 'Peter', lastName: 'Otieno', username: `tch_e2e_${ts}`,
          email: `automyro+tch_e2e_${ts}@gmail.com`, password: 'Password123!',
          country: 'Kenya', role: 'teacher', plan: 'teacher_free', department: 'Mathematics',
          schoolName: 'Nairobi CBC Test Academy', termsAccepted: true, privacyAccepted: true, timeZone: 'Africa/Nairobi'
        }
      },
      {
        label: 'Head Teacher (Free + Real DB School & School Code)',
        role: 'school_admin',
        expectedTemplate: 'welcome_headteacher',
        expectedRedirect: '/admin',
        expectedPlanPrice: 'Free',
        body: {
          firstName: 'Margaret', lastName: 'Njeri', username: `ht_e2e_${ts}`,
          email: `automyro+ht_e2e_${ts}@gmail.com`, password: 'Password123!',
          country: 'Kenya', role: 'school_admin', plan: 'headteacher_free',
          schoolName: 'Rift Valley CBC School', termsAccepted: true, privacyAccepted: true, timeZone: 'Africa/Nairobi'
        }
      }
    ];

    let indepToken = null;
    let indepUsername = null;
    let indepEmail = null;

    for (const sc of roleScenarios) {
      createdTestUsers.push({ username: sc.body.username, email: sc.body.email, role: sc.role });

      // Step 1: Initiate -> sends REAL 6-digit verification email via Gmail SMTP
      const initRes = await httpRequest('POST', '/api/auth/register/initiate', { body: sc.body });
      assert(
        initRes.status === 200 && initRes.json?.success === true && initRes.json?.expiresInSeconds === 900 && !String(initRes.text).includes('code_hash'),
        `[${sc.label}] /register/initiate succeeded via live Gmail SMTP with 900s (15m) TTL & no code exposure`
      );
      if (initRes.status === 200) liveDeliveries.push({ step: 'verification', role: sc.role, to: sc.body.email });

      // Confirm account is NOT active in DB before verification
      const dbPre = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
      assert(!dbPre.users[sc.body.username], `[${sc.label}] Account does NOT exist in db.users before email verification`);

      // Step 2: Verify with valid 6-digit code -> activates account & sends role-specific welcome email via live Gmail SMTP
      const validCode = getLiveCodeForEmail(sc.body.email);
      const verRes = await httpRequest('POST', '/api/auth/register/verify', {
        body: { email: sc.body.email, code: validCode }
      });
      assert(
        verRes.status === 201 &&
        verRes.json?.success === true &&
        verRes.json?.activationEmailSent === true &&
        verRes.json?.activationTemplate === sc.expectedTemplate &&
        verRes.json?.redirect === sc.expectedRedirect &&
        verRes.json?.user?.role === sc.role,
        `[${sc.label}] /register/verify activated role="${sc.role}", sent live template="${sc.expectedTemplate}", redirect="${sc.expectedRedirect}"`,
        JSON.stringify(verRes.json || {})
      );
      if (verRes.json?.activationEmailSent) {
        liveDeliveries.push({ step: sc.expectedTemplate, role: sc.role, to: sc.body.email });
      }

      // Verify SQLite subscription record matches centralised USD price
      const subRow = assessmentDb.getUserSubscription(sc.body.username);
      assert(
        subRow && subRow.plan_price === sc.expectedPlanPrice && !/KES|GBP/i.test(subRow.plan_price),
        `[${sc.label}] SQLite user_subscriptions stores exact USD plan_price="${sc.expectedPlanPrice}" (actual: "${subRow?.plan_price}")`
      );

      if (sc.role === 'independent') {
        indepToken = verRes.json?.token;
        indepUsername = sc.body.username;
        indepEmail = sc.body.email;
      }
    }

    // ------------------------------------------------------------------
    // SECTION 6: DB + API + EMAIL CONSISTENCY, 24H REMINDER & CANCELLATION
    // ------------------------------------------------------------------
    console.log('\n6. Subscription Consistency (DB <-> API <-> Email), 24h Reminder & Cancellation');
    const trialStatusRes = await httpRequest('GET', '/api/trial/status', {
      headers: { Authorization: `Bearer ${indepToken}` }
    });
    const tsJson = trialStatusRes.json || {};
    const indepSub = assessmentDb.getUserSubscription(indepUsername);
    const expectedEndFormatted = timeService.formatAuthoritativeDateTime(indepSub.trial_expires_at, 'Africa/Nairobi');
    assert(
      trialStatusRes.status === 200 &&
      tsJson.currency === 'USD' &&
      tsJson.priceFormatted === '$12.50 / month' &&
      tsJson.priceMonthlyUSD === '$12.50' &&
      tsJson.billingHistory?.[0]?.amount === '$0.00' &&
      tsJson.trialEndFormatted === expectedEndFormatted &&
      tsJson.endDate === indepSub.trial_expires_at,
      'GET /api/trial/status agrees 100% with SQLite & email format ($12.50 / month USD, exact UTC & EAT expiry)',
      JSON.stringify({ currency: tsJson.currency, price: tsJson.priceFormatted, endApi: tsJson.trialEndFormatted, endExpected: expectedEndFormatted })
    );

    // 24-Hour Reminder Scheduler Live Test: shift Independent Learner trial expiry to +23h so scheduler sends real 24h reminder
    const in23hIso = new Date(Date.now() + 23 * 3600 * 1000).toISOString();
    assessmentDb.shiftTrialExpiryForTesting(indepUsername, in23hIso);
    const dbForSched = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    const maintRes = await schedulerService.runTrialMaintenancePass(dbForSched, { nowMs: Date.now(), baseUrl: BASE_URL });
    assert(
      maintRes.remindersSent.some(r => r.username === indepUsername && r.messageId),
      'Scheduler runTrialMaintenancePass dispatched LIVE 24-hour trial expiry reminder via Gmail SMTP'
    );
    if (maintRes.remindersSent.length) {
      liveDeliveries.push({ step: 'trial_ending_reminder', role: 'independent', to: indepEmail });
    }

    // Duplicate 24h reminder must NOT fire twice
    const maintRes2 = await schedulerService.runTrialMaintenancePass(dbForSched, { nowMs: Date.now(), baseUrl: BASE_URL });
    assert(
      !maintRes2.remindersSent.some(r => r.username === indepUsername),
      'Scheduler deduplicates 24h reminder (never sends twice for the same trial)'
    );

    // Live Cancellation Confirmation Email & Data Preservation
    const cancelRes = await httpRequest('POST', '/api/trial/cancel', {
      headers: { Authorization: `Bearer ${indepToken}` },
      body: { reason: 'Controlled E2E audit cancellation test' }
    });
    assert(
      cancelRes.status === 200 &&
      cancelRes.json?.status === 'cancelled' &&
      cancelRes.json?.dataPreserved === true &&
      cancelRes.json?.confirmationEmailSent === true,
      'POST /api/trial/cancel cancelled trial, preserved data, and delivered LIVE cancellation email via Gmail SMTP'
    );
    if (cancelRes.json?.confirmationEmailSent) {
      liveDeliveries.push({ step: 'account_cancellation_confirmation', role: 'independent', to: indepEmail });
    }

    // ------------------------------------------------------------------
    // SECTION 7: HONEST SMTP FAILURE HANDLING (NO FALSE SUCCESS / NO LEAKS)
    // ------------------------------------------------------------------
    console.log('\n7. Email Failure Handling & Secret Protection');
    const failRes = await emailService.sendDirectEmail({
      to: `automyro+fail_${ts}@gmail.com`,
      template: 'welcome_parent',
      data: { displayName: 'Failure Check', username: 'fail_check' },
      configOverride: { host: '127.0.0.1', port: 1, user: 'automyro@gmail.com', password: 'SUPER_SECRET_TEST_PASSWORD' }
    });
    assert(
      failRes.success === false && !String(failRes.error || '').includes('SUPER_SECRET_TEST_PASSWORD'),
      'SMTP failure returns success=false honestly and NEVER leaks SMTP credentials in errors'
    );

    // Check public website /privacy, /terms, and /api/platform/config agree on USD & 15 min
    const pubCfg = await httpRequest('GET', '/api/platform/config');
    assert(
      pubCfg.status === 200 &&
      pubCfg.json?.currency?.code === 'USD' &&
      pubCfg.json?.plans?.student?.priceFormatted === '$5.00 / month' &&
      pubCfg.json?.plans?.independent_learning?.priceFormatted === '$12.50 / month',
      'GET /api/platform/config exposes centralised USD pricing ($5.00 / month & $12.50 / month)'
    );
    const privRes = await httpRequest('GET', '/privacy');
    const termsRes = await httpRequest('GET', '/terms');
    assert(privRes.status === 200 && privRes.text.includes('15-minute') && !privRes.text.includes('10-minute') && !privRes.text.includes('KES 1,300'),
      '/privacy reflects 15-minute verification expiry and USD pricing');
    assert(termsRes.status === 200 && termsRes.text.includes('$12.50 / month') && termsRes.text.includes('$5.00 / month') && !termsRes.text.includes('KES 1,300'),
      '/terms reflects authoritative USD pricing ($12.50 / month & $5.00 / month)');

  } finally {
    cleanupSyntheticTestAccounts();
  }

  console.log('\n======================================================================');
  console.log(`RESULTS: ${passed} passed, ${failed} failed | Live Gmail SMTP emails delivered: ${liveDeliveries.length}`);
  console.log('======================================================================');
  if (failures.length) {
    console.error('\nFAILURES:');
    failures.forEach(f => console.error(' - ' + f));
    process.exit(1);
  }
}

runSuite().catch(err => {
  console.error('FATAL TEST ERROR:', err);
  cleanupSyntheticTestAccounts();
  process.exit(1);
});

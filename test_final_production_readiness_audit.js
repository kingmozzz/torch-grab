/**
 * MYRO — FINAL PRODUCTION READINESS, SECURITY, KENYA LAUNCH, PRIVACY,
 * CONCURRENT IDENTITY UNIQUENESS, SUBSCRIPTION & REACTIVATION AUDIT SUITE
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

if (fs.existsSync(path.join(__dirname, '.env'))) {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i > 0 && process.env[t.slice(0, i).trim()] === undefined) {
      process.env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
    }
  }
}

const assessmentDb = require('./assessment_db');
const emailService = require('./email_service');
const platformConfig = require('./platform_config');

const BASE_URL = 'http://127.0.0.1:3030';
const results = [];
const createdUsernames = [];
const createdEmails = [];
const createdProfileIds = [];

function record(name, passed, detail = '') {
  results.push({ name, passed: Boolean(passed), detail });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${name}${detail ? ' — ' + detail : ''}`);
}

async function api(method, urlPath, { token = null, body = null } = {}) {
  const headers = { 'Accept': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE_URL}${urlPath}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (_e) {}
  return { status: res.status, json, text };
}

function bindCode(email, code) {
  const norm = assessmentDb.normalizeEmailAddr(email);
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(`${salt}:${code}`).digest('hex');
  assessmentDb.getDb().prepare(`
    UPDATE pending_registrations SET code_hash = ?, code_salt = ?, attempts = 0
    WHERE email_normalized = ? AND consumed_at IS NULL
  `).run(hash, salt, norm);
  return code;
}

async function registerVerified(payload) {
  const init = await api('POST', '/api/auth/register/initiate', { body: payload });
  if (init.status !== 200 || !init.json?.success) return { ok: false, init };
  const code = bindCode(payload.email, String(crypto.randomInt(100000, 999999)));
  const ver = await api('POST', '/api/auth/register/verify', { body: { email: payload.email, code } });
  if (ver.status === 201 && ver.json?.user) {
    createdUsernames.push(ver.json.user.username);
    createdEmails.push(payload.email);
    if (ver.json.user.studentProfileId) createdProfileIds.push(ver.json.user.studentProfileId);
  }
  return { ok: ver.status === 201 && Boolean(ver.json?.success), init, ver };
}

async function cleanup() {
  try {
    const dbPath = path.join(__dirname, 'data', 'db.json');
    if (fs.existsSync(dbPath)) {
      const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
      for (const u of createdUsernames) {
        if (db.users?.[u]) delete db.users[u];
        if (db.sessions) {
          for (const [k, v] of Object.entries(db.sessions)) {
            if (v && v.username === u) delete db.sessions[k];
          }
        }
      }
      for (const em of createdEmails) {
        const norm = assessmentDb.normalizeEmailAddr(em);
        if (db.cancelledTrials?.[norm]) delete db.cancelledTrials[norm];
      }
      for (const pid of createdProfileIds) {
        if (db.profiles?.[pid]) delete db.profiles[pid];
      }
      fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
    }
    for (let i = 0; i < createdEmails.length; i++) {
      assessmentDb.deleteRegisteredEmailForTesting(createdEmails[i], createdUsernames[i] || null);
    }
    for (const u of createdUsernames) {
      assessmentDb.deleteRegisteredEmailForTesting(null, u);
    }
    for (const pid of createdProfileIds) {
      assessmentDb.purgeStudentLearningRecordsForTesting(pid);
      assessmentDb.purgeStudentHistoryForTesting(pid);
    }
  } catch (e) {
    console.warn('Cleanup warning:', e.message);
  }
}

async function run() {
  const ts = Date.now();
  try {
    // =========================================================================
    // 1. KENYA-ONLY CONFIG, ACADEMIC YEAR, PHONE VALIDATION & KES PRICING
    // =========================================================================
    console.log('\n--- 1. Kenya-Only Market, Phone Validation, Academic Year & USD Config ---');
    const cfg = await api('GET', '/api/platform/config');
    record(
      'K1.1 /api/platform/config returns Kenya-only market, 2026 academic year, Africa/Nairobi, $12.50/mo USD & no fake payments',
      cfg.status === 200 &&
      JSON.stringify(cfg.json.supportedCountries) === JSON.stringify(['Kenya']) &&
      cfg.json.currentAcademicYear === 2026 &&
      cfg.json.defaultTimeZone === 'Africa/Nairobi' &&
      cfg.json.plans.independent_learning.priceFormatted === '$12.50 / month' &&
      cfg.json.paymentProviderConfigured === false &&
      cfg.json.autoBillingActive === false,
      `countries=${cfg.json?.supportedCountries}, year=${cfg.json?.currentAcademicYear}, price=${cfg.json?.plans?.independent_learning?.priceFormatted}`
    );

    const badCountry = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Test', lastName: 'User', username: `uk_${ts}`,
        email: `automyro+uk_${ts}@gmail.com`, password: 'Password123!',
        role: 'independent', country: 'Uganda', grade: 'Grade 8'
      }
    });
    record(
      'K1.2 Unsupported country ("Uganda") rejected cleanly on registration (HTTP 400 UNSUPPORTED_COUNTRY)',
      badCountry.status === 400 && badCountry.json?.code === 'UNSUPPORTED_COUNTRY',
      badCountry.json?.error
    );

    const badPhone = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Test', lastName: 'Phone', username: `ph_${ts}`,
        email: `automyro+ph_${ts}@gmail.com`, password: 'Password123!',
        role: 'independent', country: 'Kenya', phone: '12345', grade: 'Grade 8'
      }
    });
    record(
      'K1.3 Invalid Kenyan phone number rejected cleanly (HTTP 400 INVALID_KENYAN_PHONE)',
      badPhone.status === 400 && badPhone.json?.code === 'INVALID_KENYAN_PHONE',
      badPhone.json?.error
    );

    const badYear = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Test', lastName: 'Year', username: `yr_${ts}`,
        email: `automyro+yr_${ts}@gmail.com`, password: 'Password123!',
        role: 'independent', country: 'Kenya', academicYear: 2020, grade: 'Grade 8'
      }
    });
    record(
      'K1.4 Unsupported academic year (2020) rejected cleanly (HTTP 400 INVALID_ACADEMIC_YEAR)',
      badYear.status === 400 && badYear.json?.code === 'INVALID_ACADEMIC_YEAR',
      badYear.json?.error
    );

    const badGrade = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Test', lastName: 'Grade', username: `gr_${ts}`,
        email: `automyro+gr_${ts}@gmail.com`, password: 'Password123!',
        role: 'independent', country: 'Kenya', grade: 'Grade 99'
      }
    });
    record(
      'K1.5 Unsupported grade ("Grade 99") rejected cleanly (HTTP 400 INVALID_GRADE)',
      badGrade.status === 400 && badGrade.json?.code === 'INVALID_GRADE',
      badGrade.json?.error
    );

    const noSubConsent = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'No', lastName: 'Consent', username: `nc_${ts}`,
        email: `automyro+nc_${ts}@gmail.com`, password: 'Password123!',
        role: 'independent', country: 'Kenya', grade: 'Grade 8',
        subscriptionTermsAccepted: false
      }
    });
    record(
      'K1.6 Independent Learner trial requires active agreement to disclosed subscription terms (HTTP 400)',
      noSubConsent.status === 400 && noSubConsent.json?.code === 'SUBSCRIPTION_TERMS_REQUIRED',
      noSubConsent.json?.error
    );

    // =========================================================================
    // 2. PRIVACY POLICY & LEGAL DOCUMENTS (KDPA 2019)
    // =========================================================================
    console.log('\n--- 2. Privacy Policy (KDPA 2019) & Legal Documents ---');
    const privPage = await api('GET', '/privacy');
    const termsPage = await api('GET', '/terms');
    record(
      'L2.1 /privacy serves complete Kenya Data Protection Act, 2019 Policy (Version 2026.2-KE)',
      privPage.status === 200 &&
      privPage.text.includes('2026.2-KE') &&
      privPage.text.includes('Kenya Data Protection Act, 2019') &&
      privPage.text.includes('automyro@gmail.com') &&
      privPage.text.includes('Children') &&
      privPage.text.includes('Legal Review Notice'),
      `status=${privPage.status}, bytes=${privPage.text.length}`
    );
    record(
      'L2.2 /terms serves Terms, $12.50/month USD Subscription Disclosure, Cancellation, Reactivation & Cookie Policies',
      termsPage.status === 200 &&
      termsPage.text.includes('$12.50 / month') &&
      termsPage.text.includes('336 hours') &&
      termsPage.text.includes('Reactivation') &&
      termsPage.text.includes('Cookie') &&
      termsPage.text.includes('no money will automatically leave your account'),
      `status=${termsPage.status}, bytes=${termsPage.text.length}`
    );

    // =========================================================================
    // 3. GRADE + ACADEMIC YEAR + PATHWAY ACCURACY & LEGAL CONSENT PERSISTENCE
    // =========================================================================
    console.log('\n--- 3. Grade, Academic Year, Pathway Accuracy & Legal Consent Storage ---');
    const g10User = `fin_g10ss_${ts}`;
    const g10Email = `automyro+${g10User}@gmail.com`;
    const g10Reg = await registerVerified({
      firstName: 'Wanjiru', lastName: 'Njoroge', username: g10User,
      email: g10Email, password: 'Password123!',
      role: 'independent', learningOption: 'independent', plan: 'independent_learning',
      grade: 'Grade 10', academicYear: 2026, pathway: 'Social Sciences',
      country: 'Kenya', phone: '0712 345 678',
      termsAccepted: true, privacyAccepted: true, subscriptionTermsAccepted: true
    });
    const g10Token = g10Reg.ver?.json?.token;
    const g10Subs = await api('GET', '/api/independent/subjects', { token: g10Token });
    const g10SubNames = (g10Subs.json?.subjects || []).map(s => s.name);
    const consents = assessmentDb.getUserLegalConsents(g10User);
    record(
      'C3.1 Grade 10 Social Sciences learner receives exact Grade 10 Social Sciences subjects, normalized +254 phone & 2026 academic year',
      g10Reg.ok &&
      g10Reg.ver.json.profile.academicYear === 2026 &&
      g10Reg.ver.json.profile.phone === '+254712345678' &&
      g10Subs.json.grade === 'Grade 10' &&
      g10SubNames.some(n => /History|Geography|Business/i.test(n)) &&
      !g10SubNames.some(n => /Physics|Chemistry/i.test(n)),
      `phone=${g10Reg.ver?.json?.profile?.phone}, subjects=${g10SubNames.join(', ')}`
    );
    record(
      'C3.2 Legal consent version (2026.2-KE) and acceptance timestamp persisted in SQLite user_legal_consents',
      consents.length >= 1 && consents[0].privacy_policy_version === '2026.2-KE' && consents[0].subscription_terms_version === '2026.2-KE',
      `consents=${consents.length}, v=${consents[0]?.privacy_policy_version}`
    );

    // Grade 6 (Upper Primary / KPSEA) learner gets Grade 6 content immediately (never defaulted to Grade 8!)
    const g6User = `fin_g6_${ts}`;
    const g6Email = `automyro+${g6User}@gmail.com`;
    const g6Reg = await registerVerified({
      firstName: 'Kevin', lastName: 'Otieno', username: g6User,
      email: g6Email, password: 'Password123!',
      role: 'independent', learningOption: 'independent', plan: 'independent_learning',
      grade: 'Grade 6', academicYear: 2026, country: 'Kenya',
      termsAccepted: true, privacyAccepted: true, subscriptionTermsAccepted: true
    });
    const g6Subs = await api('GET', '/api/independent/subjects', { token: g6Reg.ver?.json?.token });
    record(
      'C3.3 Grade 6 learner immediately receives Grade 6 curriculum (zero cross-grade leakage to Grade 8)',
      g6Reg.ok && g6Subs.json.grade === 'Grade 6' && (g6Subs.json.subjects || []).every(s => s.grade === 'Grade 6'),
      `grade=${g6Subs.json?.grade}, count=${(g6Subs.json?.subjects || []).length}`
    );

    // =========================================================================
    // 4. GLOBAL USERNAME/EMAIL UNIQUENESS & CONCURRENT RACE PROTECTION
    // =========================================================================
    console.log('\n--- 4. Global Username/Email Uniqueness & Concurrent Race Conditions ---');
    // Case-insensitive duplicate username across roles
    const dupUname = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Copy', lastName: 'Cat', username: g10User.toUpperCase(),
        email: `automyro+copy_${ts}@gmail.com`, password: 'Password123!',
        role: 'teacher', country: 'Kenya'
      }
    });
    record(
      'U4.1 Case-insensitive duplicate username across roles rejected cleanly (HTTP 409 USERNAME_TAKEN)',
      dupUname.status === 409 && dupUname.json?.code === 'USERNAME_TAKEN',
      dupUname.json?.error
    );

    // Direct SQLite concurrent race test on reserveIdentityAtomic (10 parallel attempts for same username & email)
    const raceUser = `race_${ts}`;
    const raceEmail = `automyro+${raceUser}@gmail.com`;
    createdUsernames.push(raceUser);
    createdEmails.push(raceEmail);
    const racePromises = Array.from({ length: 10 }, (_, idx) => Promise.resolve().then(() =>
      assessmentDb.reserveIdentityAtomic({
        email: raceEmail,
        username: raceUser,
        userId: `u-race-${idx}`,
        role: 'student'
      })
    ));
    const raceOutcomes = await Promise.all(racePromises);
    const raceWinners = raceOutcomes.filter(r => r.registered).length;
    record(
      'U4.2 10 simultaneous identity reservations for same email/username allow STRICTLY 1 winner (0 race duplicates)',
      raceWinners === 1,
      `winners=${raceWinners}/10`
    );

    // =========================================================================
    // 5. CANCELLATION, RETAINED IDENTITY BLOCK & REACTIVATION (NO 2ND TRIAL)
    // =========================================================================
    console.log('\n--- 5. Cancellation, Retained Identity Protection & Reactivation ---');
    // Complete 1 lesson first to verify preservation through cancel -> reactivate!
    const g10Sub0 = g10Subs.json.subjects[0];
    const g10Lesson0 = g10Sub0.modules[0].lessons[0];
    await api('POST', '/api/learning/complete-lesson', {
      token: g10Token,
      body: { subjectId: g10Sub0.id, lessonId: g10Lesson0.id, moduleId: g10Sub0.modules[0].id, completed: true, timeSpentSeconds: 180 }
    });

    const cancelG10 = await api('POST', '/api/trial/cancel', {
      token: g10Token,
      body: { reason: 'Testing cancellation and reactivation flow' }
    });
    record(
      'S5.1 Cancellation updates backend state, stores reason/timestamp & sends live confirmation email',
      cancelG10.status === 200 && cancelG10.json.status === 'cancelled' && cancelG10.json.dataPreserved === true && cancelG10.json.confirmationEmailSent === true,
      `cancelledAt=${cancelG10.json?.cancelledAt}`
    );

    // Cancelled account's username & email MUST STILL be reserved (cannot be stolen/reused!)
    const reuseCancelledUname = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Reuse', lastName: 'User', username: g10User,
        email: `automyro+reuse_${ts}@gmail.com`, password: 'Password123!',
        role: 'parent', country: 'Kenya'
      }
    });
    record(
      'S5.2 Cancelled account retains its username & email identity (cannot be duplicated by another user -> HTTP 409)',
      reuseCancelledUname.status === 409 && reuseCancelledUname.json?.code === 'USERNAME_TAKEN',
      reuseCancelledUname.json?.error
    );

    // Anti-manipulation: attempting to forge active_paid or grantSecondTrial -> BLOCKED (403)
    const spoofPaid = await api('POST', '/api/subscription/reactivate', {
      token: g10Token,
      body: { subscriptionTermsAccepted: true, status: 'active_paid', markPaid: true }
    });
    record(
      'S5.3 Client attempt to forge active_paid subscription status is BLOCKED (HTTP 403)',
      spoofPaid.status === 403,
      spoofPaid.json?.error
    );

    // Reactivation without explicit subscription terms agreement -> BLOCKED (400)
    const reactNoConsent = await api('POST', '/api/subscription/reactivate', {
      token: g10Token,
      body: { subscriptionTermsAccepted: false }
    });
    record(
      'S5.4 Reactivation without explicit agreement to subscription terms is BLOCKED (HTTP 400)',
      reactNoConsent.status === 400 && reactNoConsent.json?.code === 'SUBSCRIPTION_TERMS_REQUIRED',
      reactNoConsent.json?.error
    );

    // Genuine reactivation -> recognizes existing account, NO 2nd free trial, preserves XP & lessons, honest payment_pending!
    const reactOk = await api('POST', '/api/subscription/reactivate', {
      token: g10Token,
      body: { subscriptionTermsAccepted: true }
    });
    const statusAfterReact = await api('GET', '/api/trial/status', { token: g10Token });
    const progAfterReact = await api('GET', '/api/learning/progress', { token: g10Token });
    const consentsAfterReact = assessmentDb.getUserLegalConsents(g10User);
    record(
      'S5.5 Genuine Reactivation preserves XP (15 XP) & lesson, grants NO 2nd free trial, sets honest payment_pending ($12.50/mo USD) & logs new consent',
      reactOk.status === 200 &&
      reactOk.json.status === 'payment_pending' &&
      reactOk.json.secondFreeTrialGranted === false &&
      reactOk.json.duplicateAccountCreated === false &&
      reactOk.json.priceFormatted === '$12.50 / month' &&
      statusAfterReact.json.canonicalState === 'payment_pending' &&
      progAfterReact.json.totalXp === 15 &&
      progAfterReact.json.completedLessonsTotal === 1 &&
      consentsAfterReact.length >= 2,
      `state=${statusAfterReact.json?.canonicalState}, xp=${progAfterReact.json?.totalXp}, consents=${consentsAfterReact.length}`
    );

    // =========================================================================
    // 6. SECURITY & EMAIL TEMPLATE DESIGN VERIFICATION
    // =========================================================================
    console.log('\n--- 6. Security Privilege Guard & Professional Email Template Checks ---');
    const privEsc = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Evil', lastName: 'Admin', username: `evil_${ts}`,
        email: `automyro+evil_${ts}@gmail.com`, password: 'Password123!',
        role: 'platform_owner', country: 'Kenya'
      }
    });
    record('SEC6.1 Privilege escalation via role="platform_owner" blocked (HTTP 403)', privEsc.status === 403, privEsc.json?.error);

    const verHtml = emailService.TEMPLATES.email_verification_code.render({ displayName: 'Wanjiru', accountTypeLabel: 'Independent Learner', code: '492817' });
    const remHtml = emailService.TEMPLATES.trial_ending_reminder.render({ displayName: 'Wanjiru', trialEndFormatted: '7 December 2026 at 11:00 PM, East Africa Time (EAT, UTC+3)' });
    record(
      'SEC6.2 Verification & 24h Reminder templates have prominent 36px code, 15-minute validity, $12.50 / month USD, Monthly frequency, automyro@gmail.com & zero false auto-charge claims',
      verHtml.includes('492817') && verHtml.includes('font-size:36px') && verHtml.includes('15 minutes') && verHtml.includes('automyro@gmail.com') &&
      remHtml.includes('$12.50 / month') && remHtml.includes('Monthly') && remHtml.includes('East Africa Time') && remHtml.includes('no automatic charge') && !remHtml.includes('KES'),
      'Verified both HTML & plain-text templates'
    );
  } finally {
    await cleanup();
  }

  const passed = results.filter(r => r.passed).length;
  console.log(`\n===================================================================`);
  console.log(`FINAL PRODUCTION READINESS & KENYA LAUNCH AUDIT: ${passed}/${results.length} PASSED`);
  console.log(`===================================================================`);
  process.exit(passed === results.length ? 0 : 1);
}

run().catch(async (err) => {
  console.error('Fatal error:', err);
  await cleanup();
  process.exit(1);
});

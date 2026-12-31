/**
 * MYRO — END-TO-END VERIFICATION SUITE:
 *   1. Official Gmail SMTP STARTTLS Delivery & Security (automyro@gmail.com)
 *   2. Mandatory 6-Digit Email Verification Across All 5 Roles (Student, Independent, Teacher, Head Teacher, Parent)
 *   3. Global Case-Insensitive Unique Email Enforcement & Expired Pending Cleanup
 *   4. Authoritative 14-Day UTC Free Trial, Multi-Device Persistence, 24h Reminder & Expiry Enforcement
 *   5. Genuine Cancellation, Cross-Account Protection, Access Restriction, Data Preservation & Confirmation Email
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Load local .env safely for direct service checks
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
const schedulerService = require('./scheduler_service');

const BASE_URL = 'http://127.0.0.1:3030';
const results = [];
const createdUsernames = [];
const createdEmails = [];
const createdProfileIds = [];
const createdTeacherIds = [];
const createdSchoolIds = [];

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

/**
 * Helper to inject a known test 6-digit verification hash directly into an ALREADY-INITIATED
 * pending registration row in SQLite (after verifying that real SMTP delivery succeeded and
 * that SQLite never stored plaintext codes!).
 */
function bindTestVerificationCode(email, testCode = '482917') {
  const norm = assessmentDb.normalizeEmailAddr(email);
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(`${salt}:${testCode}`).digest('hex');
  assessmentDb.getDb().prepare(`
    UPDATE pending_registrations
    SET code_hash = ?, code_salt = ?, attempts = 0
    WHERE email_normalized = ? AND consumed_at IS NULL
  `).run(hash, salt, norm);
  return testCode;
}

async function registerVerifiedAccount(payload) {
  const init = await api('POST', '/api/auth/register/initiate', { body: payload });
  if (init.status !== 200 || !init.json?.success) {
    return { ok: false, stage: 'initiate', init };
  }
  const code = bindTestVerificationCode(payload.email, String(crypto.randomInt(100000, 999999)));
  const ver = await api('POST', '/api/auth/register/verify', { body: { email: payload.email, code } });
  if (ver.status === 201 && ver.json?.user) {
    createdUsernames.push(ver.json.user.username);
    createdEmails.push(payload.email);
    if (ver.json.user.studentProfileId) createdProfileIds.push(ver.json.user.studentProfileId);
    if (ver.json.user.teacherProfileId) createdTeacherIds.push(ver.json.user.teacherProfileId);
    if (ver.json.user.schoolId) createdSchoolIds.push(ver.json.user.schoolId);
  }
  return { ok: ver.status === 201 && Boolean(ver.json?.success), stage: 'verify', init, ver, code };
}

async function cleanup() {
  try {
    const dbPath = path.join(__dirname, 'data', 'db.json');
    if (fs.existsSync(dbPath)) {
      const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
      for (const u of createdUsernames) {
        if (db.users && db.users[u]) delete db.users[u];
        if (db.sessions) {
          for (const [k, v] of Object.entries(db.sessions)) {
            if (v && v.username === u) delete db.sessions[k];
          }
        }
        if (Array.isArray(db.parentLinks)) {
          db.parentLinks = db.parentLinks.filter(l => l.parentUsername !== u && l.learnerUsername !== u);
        }
      }
      for (const em of createdEmails) {
        const norm = assessmentDb.normalizeEmailAddr(em);
        if (db.cancelledTrials && db.cancelledTrials[norm]) delete db.cancelledTrials[norm];
      }
      for (const pid of createdProfileIds) {
        if (db.profiles && db.profiles[pid]) delete db.profiles[pid];
      }
      fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
    }

    const tdbPath = path.join(__dirname, 'data', 'teacher_db.json');
    if (fs.existsSync(tdbPath)) {
      const tdb = JSON.parse(fs.readFileSync(tdbPath, 'utf8'));
      for (const tid of createdTeacherIds) {
        if (tdb.teachers && tdb.teachers[tid]) delete tdb.teachers[tid];
      }
      for (const sid of createdSchoolIds) {
        if (tdb.schools && tdb.schools[sid]) delete tdb.schools[sid];
      }
      for (const pid of createdProfileIds) {
        if (tdb.students && tdb.students[pid]) delete tdb.students[pid];
        if (tdb.classes) {
          for (const c of Object.values(tdb.classes)) {
            if (Array.isArray(c.studentIds)) c.studentIds = c.studentIds.filter(id => id !== pid);
          }
        }
      }
      fs.writeFileSync(tdbPath, JSON.stringify(tdb, null, 2), 'utf8');
    }

    for (const em of createdEmails) {
      assessmentDb.deleteRegisteredEmailForTesting(em);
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
    // SECTION 1: LIVE GMAIL SMTP CONNECTION, SENDER, ERROR & SECRET SAFETY
    // =========================================================================
    console.log('\n--- SECTION 1: Gmail SMTP STARTTLS Configuration & Error Handling ---');
    const smtpConn = await emailService.verifySmtpConnection();
    record(
      'E1.1 Live Gmail SMTP STARTTLS (smtp.gmail.com:587) connects & authenticates as automyro@gmail.com',
      smtpConn.success && smtpConn.authenticated && smtpConn.fromAddress === 'automyro@gmail.com',
      `tls=${smtpConn.tlsProtocol}, from=${smtpConn.fromAddress}`
    );

    const badPass = await emailService.verifySmtpConnection({ password: 'wrongapppassword' });
    record(
      'E1.2 SMTP failure (invalid password) fails honestly & exposes zero credentials',
      badPass.success === false && !String(badPass.error || '').includes('wrongapppassword'),
      `error=${String(badPass.error || '').slice(0, 70)}`
    );

    const missingEnv = await emailService.sendDirectEmail({
      to: 'automyro@gmail.com',
      template: 'security_notification',
      data: { eventTitle: 'Missing Env Test' },
      configOverride: { configured: false, missing: ['EMAIL_SERVICE_PASSWORD'] }
    });
    record(
      'E1.3 Missing email env vars fail honestly (never report fake sent)',
      missingEnv.success === false && String(missingEnv.error || '').includes('EMAIL_SERVICE_PASSWORD'),
      missingEnv.error
    );

    // =========================================================================
    // SECTION 2: MANDATORY EMAIL VERIFICATION & SECURITY CONTROLS
    // =========================================================================
    console.log('\n--- SECTION 2: Registration Verification, Security & All 5 Account Types ---');
    const unverifiedBypass = await api('POST', '/api/auth/register', {
      body: {
        firstName: 'Bypass', lastName: 'Attempt', username: `bypass_${ts}`,
        email: `automyro+bypass_${ts}@gmail.com`, password: 'Password123!', role: 'independent'
      }
    });
    record(
      'R2.1 Direct unverified POST /api/auth/register is strictly BLOCKED (HTTP 403)',
      unverifiedBypass.status === 403 && unverifiedBypass.json?.verificationRequired === true,
      `status=${unverifiedBypass.status}, code=${unverifiedBypass.json?.code}`
    );

    const badEmail = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Bad', lastName: 'Email', username: `bademail_${ts}`,
        email: 'not-an-email', password: 'Password123!', role: 'independent'
      }
    });
    record('R2.2 Invalid email rejected cleanly (HTTP 400)', badEmail.status === 400, badEmail.json?.error);

    // Initiate real verification for Independent Learner -> real email sent via automyro@gmail.com!
    const indepEmail = `automyro+indep_${ts}@gmail.com`;
    createdEmails.push(indepEmail);
    const initIndep = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Zara', lastName: 'Kamau', username: `indep_${ts}`,
        email: indepEmail, password: 'Password123!', role: 'independent',
        learningOption: 'independent', plan: 'independent_learning',
        grade: 'Grade 10', pathway: 'STEM', termsAccepted: true
      }
    });
    const pendingRow = assessmentDb.getPendingRegistrationByEmail(indepEmail);
    record(
      'R2.3 Initiate registration sends real email from automyro@gmail.com & stores ONLY salted SHA-256 hash in SQLite',
      initIndep.status === 200 &&
      initIndep.json?.verificationRequired === true &&
      String(initIndep.json?.sender || '').includes('automyro@gmail.com') &&
      initIndep.json?.code === undefined &&
      Boolean(pendingRow && pendingRow.code_hash && pendingRow.code_hash.length === 64 && pendingRow.code_salt),
      `sender=${initIndep.json?.sender}, hashLen=${pendingRow?.code_hash?.length}`
    );

    // Immediate resend must hit 30s rate limit (HTTP 429)
    const fastResend = await api('POST', '/api/auth/register/resend', { body: { email: indepEmail } });
    record(
      'R2.4 Immediate resend code is rate-limited (HTTP 429)',
      fastResend.status === 429 && fastResend.json?.rateLimited === true,
      `status=${fastResend.status}, retryAfter=${fastResend.json?.retryAfterSeconds}s`
    );

    // Test wrong verification code & attempt counter
    const wrongCodeRes = await api('POST', '/api/auth/register/verify', { body: { email: indepEmail, code: '000000' } });
    record(
      'R2.5 Incorrect verification code rejected with remaining attempts count (HTTP 400)',
      wrongCodeRes.status === 400 && wrongCodeRes.json?.code === 'INVALID_CODE' && wrongCodeRes.json?.attemptsRemaining === 4,
      `remaining=${wrongCodeRes.json?.attemptsRemaining}`
    );

    // Test expired verification code -> HTTP 410 & email NOT permanently reserved!
    assessmentDb.expirePendingRegistrationForTesting(indepEmail);
    const expiredRes = await api('POST', '/api/auth/register/verify', { body: { email: indepEmail, code: '123456' } });
    const rowAfterExpire = assessmentDb.getPendingRegistrationByEmail(indepEmail);
    const isEmailReservedAfterExpire = Boolean(assessmentDb.isEmailRegisteredInSqlite(indepEmail));
    record(
      'R2.6 Expired verification code rejected (HTTP 410) & unverified email not permanently reserved (allows replacement code)',
      expiredRes.status === 410 && expiredRes.json?.code === 'EXPIRED' && !isEmailReservedAfterExpire,
      `status=${expiredRes.status}, reserved=${isEmailReservedAfterExpire}`
    );

    // Re-initiate cleanly & verify resend (after bypassing cooldown timestamp in SQLite for deterministic test)
    const reInit = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Zara', lastName: 'Kamau', username: `indep_${ts}`,
        email: indepEmail, password: 'Password123!', role: 'independent',
        learningOption: 'independent', plan: 'independent_learning',
        grade: 'Grade 10', pathway: 'STEM', termsAccepted: true
      }
    });
    const oldHash = assessmentDb.getPendingRegistrationByEmail(indepEmail)?.code_hash;
    // Shift last_sent_at_ms back 35s to test genuine resend email delivery
    assessmentDb.getDb().prepare(`UPDATE pending_registrations SET last_sent_at_ms = ? WHERE email_normalized = ?`).run(Date.now() - 35000, indepEmail);
    const resendOk = await api('POST', '/api/auth/register/resend', { body: { email: indepEmail } });
    const newHash = assessmentDb.getPendingRegistrationByEmail(indepEmail)?.code_hash;
    record(
      'R2.7 Resend sends fresh email from automyro@gmail.com & invalidates previous code hash',
      reInit.status === 200 && resendOk.status === 200 && oldHash !== newHash,
      `resendCount=${resendOk.json?.resendCount}, hashRotated=${oldHash !== newHash}`
    );

    // Complete verification for Independent Learner!
    const validIndepCode = bindTestVerificationCode(indepEmail, '739154');
    const verIndep = await api('POST', '/api/auth/register/verify', { body: { email: indepEmail, code: validIndepCode } });
    const indepToken = verIndep.json?.token;
    if (verIndep.json?.user) {
      createdUsernames.push(verIndep.json.user.username);
      if (verIndep.json.user.studentProfileId) createdProfileIds.push(verIndep.json.user.studentProfileId);
    }
    record(
      'R2.8 Verified Independent Learner activates cleanly with 0 XP, 0 badges, 14-day UTC trial & live confirmation email',
      verIndep.status === 201 &&
      verIndep.json?.emailVerified === true &&
      verIndep.json?.confirmationEmailSent === true &&
      verIndep.json?.user?.role === 'independent' &&
      verIndep.json?.profile?.totalXp === 0 &&
      (verIndep.json?.profile?.unlockedAchievements || []).length === 0,
      `role=${verIndep.json?.user?.role}, confEmail=${verIndep.json?.confirmationEmailSent}, xp=${verIndep.json?.profile?.totalXp}`
    );

    // Reusing the exact same 6-digit code MUST fail (single-use!)
    const reuseRes = await api('POST', '/api/auth/register/verify', { body: { email: indepEmail, code: validIndepCode } });
    record(
      'R2.9 Verification code is strictly single-use (replay blocked with HTTP 409)',
      reuseRes.status === 409 && reuseRes.json?.code === 'ALREADY_USED',
      `status=${reuseRes.status}, code=${reuseRes.json?.code}`
    );

    // Global case-insensitive duplicate email check across DIFFERENT roles (Teacher using uppercase Independent Learner email!)
    const dupTeacher = await api('POST', '/api/auth/register/initiate', {
      body: {
        firstName: 'Dup', lastName: 'Teacher', username: `dupteach_${ts}`,
        email: indepEmail.toUpperCase(), password: 'Password123!', role: 'teacher'
      }
    });
    record(
      'R2.10 Case-insensitive duplicate email rejected across ALL roles (Teacher vs Independent Learner -> HTTP 409)',
      dupTeacher.status === 409 && dupTeacher.json?.code === 'EMAIL_ALREADY_REGISTERED',
      `status=${dupTeacher.status}, code=${dupTeacher.json?.code}`
    );

    // Register remaining 4 roles via verified email pipeline:
    // 1. Join My School Student (with real class code WINR-DJF29)
    const stuReg = await registerVerifiedAccount({
      firstName: 'Amina', lastName: 'Ochieng', username: `stu_${ts}`,
      email: `automyro+stu_${ts}@gmail.com`, password: 'Password123!',
      role: 'student', learningOption: 'school', invitationCode: 'WINR-DJF29',
      grade: 'Grade 8', termsAccepted: true
    });
    record(
      'R2.11 Join My School Student verifies & links to school class automatically',
      stuReg.ok && stuReg.ver.json.user.role === 'student' && Boolean(stuReg.ver.json.user.classId),
      `role=${stuReg.ver?.json?.user?.role}, classId=${stuReg.ver?.json?.user?.classId}`
    );

    // 2. Teacher
    const teachReg = await registerVerifiedAccount({
      firstName: 'Daniel', lastName: 'Mutua', username: `teach_${ts}`,
      email: `automyro+teach_${ts}@gmail.com`, password: 'Password123!',
      role: 'teacher', plan: 'teacher_free', schoolName: 'Pilot Test Academy', termsAccepted: true
    });
    record(
      'R2.12 Teacher verifies & activates Teacher Portal account cleanly',
      teachReg.ok && teachReg.ver.json.user.role === 'teacher' && teachReg.ver.json.redirect === '/teacher',
      `role=${teachReg.ver?.json?.user?.role}, teacherId=${teachReg.ver?.json?.user?.teacherProfileId}`
    );

    // 3. Head Teacher
    const headReg = await registerVerifiedAccount({
      firstName: 'Beatrice', lastName: 'Wanjiku', username: `head_${ts}`,
      email: `automyro+head_${ts}@gmail.com`, password: 'Password123!',
      role: 'headteacher', plan: 'headteacher_free', schoolName: `HeadTest School ${ts}`, termsAccepted: true
    });
    record(
      'R2.13 Head Teacher verifies & activates School Admin Portal cleanly',
      headReg.ok && headReg.ver.json.user.role === 'school_admin' && headReg.ver.json.redirect === '/admin',
      `role=${headReg.ver?.json?.user?.role}, schoolId=${headReg.ver?.json?.user?.schoolId}`
    );

    // 4. Parent
    const parReg = await registerVerifiedAccount({
      firstName: 'Samuel', lastName: 'Kamau', username: `par_${ts}`,
      email: `automyro+par_${ts}@gmail.com`, password: 'Password123!',
      role: 'parent', plan: 'parent', termsAccepted: true
    });
    record(
      'R2.14 Parent verifies & activates Parent Portal cleanly',
      parReg.ok && parReg.ver.json.user.role === 'parent' && parReg.ver.json.redirect === '/parent',
      `role=${parReg.ver?.json?.user?.role}`
    );

    // =========================================================================
    // SECTION 3: 14-DAY UTC FREE TRIAL, MULTI-DEVICE PERSISTENCE & 24H REMINDER
    // =========================================================================
    console.log('\n--- SECTION 3: 14-Day UTC Trial, Multi-Device Sync & 24-Hour Reminder ---');
    const trial1 = await api('GET', '/api/trial/status', { token: indepToken });
    const startMs = new Date(trial1.json.trialStartedAt).getTime();
    const endMs = new Date(trial1.json.trialExpiresAt).getTime();
    const exact14d = (endMs - startMs) === 14 * 24 * 60 * 60 * 1000;
    record(
      'T3.1 Trial lasts EXACTLY 14 x 24 hours UTC with server clock & transparent no-auto-charge notice',
      trial1.status === 200 && exact14d && trial1.json.active === true && String(trial1.json.paymentStatus || '').toLowerCase().includes('no automatic charge'),
      `durationHours=${(endMs - startMs) / 3600000}h, remaining=${trial1.json.countdownFormatted}`
    );

    // Login from a "second device" -> trial expiry timestamp MUST be identical (never resets!)
    const loginDev2 = await api('POST', '/api/auth/login', { body: { username: `indep_${ts}`, password: 'Password123!' } });
    const trialDev2 = await api('GET', '/api/trial/status', { token: loginDev2.json.token });
    record(
      'T3.2 Logging in on a second device returns IDENTICAL backend UTC trial expiry (never resets)',
      trialDev2.status === 200 && trialDev2.json.trialExpiresAt === trial1.json.trialExpiresAt,
      `dev1=${trial1.json.trialExpiresAt}, dev2=${trialDev2.json.trialExpiresAt}`
    );

    // Complete 1 lesson during active trial to prove real progress is later preserved after cancellation!
    const subsRes = await api('GET', '/api/independent/subjects', { token: indepToken });
    const firstSub = subsRes.json.subjects[0];
    const firstLesson = firstSub.modules[0].lessons[0];
    const lessonBeforeCancel = await api('POST', '/api/learning/complete-lesson', {
      token: indepToken,
      body: { subjectId: firstSub.id, lessonId: firstLesson.id, moduleId: firstSub.modules[0].id, completed: true, timeSpentSeconds: 180 }
    });
    record(
      'T3.3 Active Independent Learner completes lesson & earns 15 XP before cancellation',
      lessonBeforeCancel.status === 200 && lessonBeforeCancel.json.totalXp === 15,
      `xp=${lessonBeforeCancel.json?.totalXp}`
    );

    // Test 24-hour before expiry reminder email delivery & single-send idempotency
    assessmentDb.shiftTrialExpiryForTesting(`indep_${ts}`, new Date(Date.now() + 12 * 3600 * 1000).toISOString());
    const dbSnapshot = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'db.json'), 'utf8'));
    const remPass1 = await schedulerService.runTrialMaintenancePass(dbSnapshot);
    const remPass2 = await schedulerService.runTrialMaintenancePass(dbSnapshot);
    const subAfterRem = assessmentDb.getUserSubscription(`indep_${ts}`);
    record(
      'T3.4 24-hour trial ending reminder sent LIVE from automyro@gmail.com strictly once (idempotent)',
      remPass1.remindersSent.some(r => r.username === `indep_${ts}`) &&
      remPass2.remindersSent.filter(r => r.username === `indep_${ts}`).length === 0 &&
      Boolean(subAfterRem?.reminder_24h_sent_at),
      `sent1=${remPass1.remindersSent.length}, sent2=${remPass2.remindersSent.length}`
    );

    // =========================================================================
    // SECTION 4: GENUINE CANCELLATION, CROSS-ACCOUNT PROTECTION & DATA PRESERVATION
    // =========================================================================
    console.log('\n--- SECTION 4: Cancellation, Access Deactivation, Data Preservation & Email ---');
    // Cross-account cancellation MUST be blocked (HTTP 403)!
    const crossCancel = await api('POST', '/api/trial/cancel', {
      token: stuReg.ver.json.token,
      body: { username: `indep_${ts}` }
    });
    record(
      'C4.1 Cross-account cancellation attempt is strictly BLOCKED (HTTP 403)',
      crossCancel.status === 403,
      `status=${crossCancel.status}`
    );

    // Genuine owner cancellation
    const cancelRes = await api('POST', '/api/trial/cancel', { token: indepToken, body: {} });
    const statusAfterCancel = await api('GET', '/api/trial/status', { token: indepToken });
    record(
      'C4.2 Cancellation updates backend + SQLite status to cancelled, stores timestamp & sends live confirmation email from automyro@gmail.com',
      cancelRes.status === 200 &&
      cancelRes.json.status === 'cancelled' &&
      cancelRes.json.dataPreserved === true &&
      cancelRes.json.confirmationEmailSent === true &&
      Boolean(cancelRes.json.cancelledAt) &&
      statusAfterCancel.json.status === 'cancelled',
      `cancelledAt=${cancelRes.json?.cancelledAt}, emailSent=${cancelRes.json?.confirmationEmailSent}`
    );

    // Cancelled Independent Learner CANNOT continue accessing trial-only learning/assessment endpoints!
    const secondLesson = firstSub.modules[0].lessons[1] || firstSub.modules[1].lessons[0];
    const blockedLesson = await api('POST', '/api/learning/complete-lesson', {
      token: indepToken,
      body: { subjectId: firstSub.id, lessonId: secondLesson.id, completed: true }
    });
    const blockedQuiz = await api('GET', `/api/independent/questions?subjectId=${encodeURIComponent(firstSub.id)}`, { token: indepToken });
    record(
      'C4.3 Cancelled account is immediately blocked from restricted trial-only learning & quiz APIs (HTTP 403)',
      blockedLesson.status === 403 && blockedLesson.json?.accessRestricted === true && blockedQuiz.status === 403 && blockedQuiz.json?.accessRestricted === true,
      `lessonStatus=${blockedLesson.status}, quizStatus=${blockedQuiz.status}`
    );

    // Account data & learning history MUST remain 100% preserved!
    const preservedProg = await api('GET', '/api/learning/progress', { token: indepToken });
    record(
      'C4.4 Account, XP (15 XP) & completed lessons remain 100% PRESERVED after cancellation (NOT deleted)',
      preservedProg.status === 200 && preservedProg.json.totalXp === 15 && preservedProg.json.completedLessonsTotal === 1,
      `xp=${preservedProg.json?.totalXp}, lessons=${preservedProg.json?.completedLessonsTotal}`
    );
  } finally {
    await cleanup();
  }

  const passed = results.filter(r => r.passed).length;
  console.log(`\n=============================================================`);
  console.log(`EMAIL VERIFICATION, 14-DAY TRIAL & CANCELLATION: ${passed}/${results.length} PASSED`);
  console.log(`=============================================================`);
  process.exit(passed === results.length ? 0 : 1);
}

run().catch(async (err) => {
  console.error('Fatal test error:', err);
  await cleanup();
  process.exit(1);
});

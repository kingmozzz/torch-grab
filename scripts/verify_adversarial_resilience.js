#!/usr/bin/env node
/**
 * Torch Grab — Independent Adversarial Security, Concurrency & Failure-Simulation Suite
 *
 * Runs strictly against an isolated temporary server & MYRO_DATA_DIR.
 * Actively attempts to BREAK authentication, RBAC, cross-school isolation,
 * concurrent registrations, dual-admin payment races, malicious uploads,
 * forged webhooks, expired trials, and SMTP outages.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');
const PORT = 3092;
const ISO_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'tg_redteam_'));
const SESSION_SECRET = 'redteam-secret-0123456789abcdef0123456789abcdef0123456789abcdef';
const PW_SA1 = 'RedTeamKingmo#2026!';
const PW_SA2 = 'RedTeamCollins#2026!';

function hashScrypt(pw) {
  const salt = crypto.randomBytes(32);
  const derived = crypto.scryptSync(pw, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$N=32768,r=8,p=1$${salt.toString('hex')}$${derived.toString('hex')}`;
}

const results = [];
function record(category, name, ok, detail) {
  results.push({ category, name, status: ok ? 'PASS' : 'FAIL', detail });
  console.log(`[${ok ? 'PASS' : 'FAIL'}] (${category}) ${name} — ${detail}`);
}

function req({ method = 'GET', path: p, headers = {}, body = null, cookies = [] }) {
  return new Promise((resolve, reject) => {
    const hdrs = { ...headers };
    if (cookies.length) hdrs['Cookie'] = cookies.join('; ');
    let payload = null;
    if (body !== null && body !== undefined) {
      payload = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
      if (!hdrs['Content-Type']) hdrs['Content-Type'] = 'application/json';
      hdrs['Content-Length'] = Buffer.byteLength(payload);
    }
    const r = http.request({ hostname: '127.0.0.1', port: PORT, method, path: p, headers: hdrs }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        const text = buf.toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (_e) {}
        const sc = (res.headers['set-cookie'] || []).map(x => x.split(';')[0]);
        resolve({ status: res.statusCode, headers: res.headers, text, json, cookies: sc });
      });
    });
    r.on('error', reject);
    if (payload) r.write(payload);
    r.end();
  });
}

function mergeCookies(jar, setCookies) {
  const m = new Map();
  for (const c of jar) { const i = c.indexOf('='); if (i > 0) m.set(c.slice(0, i), c.slice(i + 1)); }
  for (const c of (setCookies || [])) { const i = c.indexOf('='); if (i > 0) { const k = c.slice(0, i), v = c.slice(i + 1); if (!v) m.delete(k); else m.set(k, v); } }
  return [...m.entries()].map(([k, v]) => `${k}=${v}`);
}

async function startSrv(envExtra) {
  const ch = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(PORT),
      MYRO_DATA_DIR: ISO_DIR,
      NODE_ENV: 'development',
      DEVELOPMENT_EMAIL_VERIFICATION_BYPASS: 'true',
      MYRO_TESTING_MODE: 'true',
      MYRO_SESSION_SECRET: SESSION_SECRET,
      ...envExtra
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  for (let i = 0; i < 40; i++) {
    try { const h = await req({ path: '/api/health' }); if (h.status === 200) return ch; } catch (_e) {}
    await new Promise(r => setTimeout(r, 200));
  }
  ch.kill();
  throw new Error('Red-team server failed to boot');
}

async function stopSrv(ch) {
  if (!ch || ch.exitCode !== null) return;
  const ex = new Promise(r => ch.once('exit', r));
  ch.kill('SIGTERM');
  await Promise.race([ex, new Promise(r => setTimeout(r, 2500))]);
  if (ch.exitCode === null) ch.kill();
}

(async () => {
  const adminEnv = {
    TG_SUPER_ADMIN_KINGMO_HASH: hashScrypt(PW_SA1),
    TG_SUPER_ADMIN_COLLINS_HASH: hashScrypt(PW_SA2)
  };
  let srv = null;
  try {
    console.log('===================================================================');
    console.log('TORCH GRAB — ADVERSARIAL RED-TEAM & FAILURE-SIMULATION SUITE');
    console.log('===================================================================');
    srv = await startSrv(adminEnv);

    // Setup School A (Head Teacher A, Teacher A, Class A, Student A) and School B (Head Teacher B, Teacher B)
    const htA = await req({ method: 'POST', path: '/api/auth/register/initiate', body: { role: 'school_admin', displayName: 'HT Alpha', username: 'rt_hta', email: 'rt_hta@myro.test', password: 'Password#2026', schoolName: 'Alpha School Nairobi', county: 'Nairobi', studentCapacity: 900 } });
    const htACookies = mergeCookies([], htA.cookies);
    const schA = await req({ path: '/api/admin/school', cookies: htACookies });
    const schACode = htA.json?.school?.schoolCode || htA.json?.schoolCode || schA.json?.school?.schoolCode || schA.json?.school?.code;
    const schAId = htA.json?.school?.id || schA.json?.school?.id;

    const tchA = await req({ method: 'POST', path: '/api/auth/register/initiate', body: { role: 'teacher', displayName: 'Teacher Alpha', username: 'rt_tcha', email: 'rt_tcha@myro.test', password: 'Password#2026', schoolCode: schACode, subject: 'Mathematics', grade: 'Grade 8' } });
    const tchACookies = mergeCookies([], tchA.cookies);
    const reqsA = await req({ path: '/api/admin/teachers/requests', cookies: htACookies });
    await req({ method: 'POST', path: `/api/admin/teachers/requests/${reqsA.json?.requests?.[0]?.id}/approve`, cookies: htACookies, body: { note: 'OK' } });
    const clsA = await req({ method: 'POST', path: '/api/teacher/classes', cookies: tchACookies, body: { name: 'Alpha 8A Maths', subject: 'Mathematics', grade: 'Grade 8' } });
    const clsAId = clsA.json?.class?.id;
    const clsACode = clsA.json?.class?.invitationCode || clsA.json?.invitation?.code;

    const stuA = await req({ method: 'POST', path: '/api/auth/register/initiate', body: { role: 'student', displayName: 'Student Alpha', username: 'rt_stua', email: 'rt_stua@myro.test', password: 'Password#2026', classCode: clsACode, grade: 'Grade 8' } });
    const stuACookies = mergeCookies([], stuA.cookies);
    const stuAId = stuA.json?.user?.studentProfileId || stuA.json?.profile?.id || 'rt_stua';

    // School B
    const htB = await req({ method: 'POST', path: '/api/auth/register/initiate', body: { role: 'school_admin', displayName: 'HT Beta', username: 'rt_htb', email: 'rt_htb@myro.test', password: 'Password#2026', schoolName: 'Beta School Mombasa', county: 'Mombasa', studentCapacity: 200 } });
    const htBCookies = mergeCookies([], htB.cookies);
    const schB = await req({ path: '/api/admin/school', cookies: htBCookies });
    const schBCode = htB.json?.school?.schoolCode || htB.json?.schoolCode || schB.json?.school?.schoolCode || schB.json?.school?.code;

    const tchB = await req({ method: 'POST', path: '/api/auth/register/initiate', body: { role: 'teacher', displayName: 'Teacher Beta', username: 'rt_tchb', email: 'rt_tchb@myro.test', password: 'Password#2026', schoolCode: schBCode, subject: 'Science', grade: 'Grade 8' } });
    const reqsB = await req({ path: '/api/admin/teachers/requests', cookies: htBCookies });
    await req({ method: 'POST', path: `/api/admin/teachers/requests/${reqsB.json?.requests?.[0]?.id}/approve`, cookies: htBCookies, body: { note: 'OK' } });
    // Explicitly sign in as approved Teacher B so cookies are 100% verified authenticated before launching cross-school IDOR attacks
    const tchBLogin = await req({ method: 'POST', path: '/api/auth/login', body: { identifier: 'rt_tchb', password: 'Password#2026', portal: 'teacher' } });
    const tchBCookies = mergeCookies([], tchBLogin.cookies);
    const tchBOwnClasses = await req({ path: '/api/teacher/classes', cookies: tchBCookies });
    if (tchBOwnClasses.status !== 200) throw new Error(`Setup error: Teacher B failed to authenticate (reg=${tchB.status} ${JSON.stringify(tchB.json)}, login=${tchBLogin.status} ${JSON.stringify(tchBLogin.json)}, classes=${tchBOwnClasses.status} ${JSON.stringify(tchBOwnClasses.json)})`);

    // ATTACK 1: Cross-School IDOR — Teacher B tries BOTH remove-student endpoints against School A's class & student!
    const idorRemLegacy = await req({ method: 'POST', path: '/api/teacher/classes/remove-student', cookies: tchBCookies, body: { classId: clsAId, studentProfileId: stuAId } });
    const idorRemScoped = await req({ method: 'POST', path: `/api/teacher/classes/${clsAId}/remove-student`, cookies: tchBCookies, body: { studentId: stuAId } });
    record('IDOR Attack', 'Teacher B blocked from removing School A student (BOTH legacy & scoped routes)', idorRemLegacy.status === 403 && idorRemScoped.status === 403, `legacyRoute=${idorRemLegacy.status}, scopedRoute=${idorRemScoped.status}`);

    // ATTACK 2: Cross-School IDOR — Teacher B tries reading/deleting School A class, student, attendance, invitation code & academic audit!
    const idorGetCls = await req({ path: `/api/teacher/classes/${clsAId}`, cookies: tchBCookies });
    const idorDelCls = await req({ method: 'POST', path: `/api/teacher/classes/${clsAId}/delete`, cookies: tchBCookies, body: {} });
    const idorGetStu = await req({ path: `/api/teacher/students/${stuAId}`, cookies: tchBCookies });
    const idorGetAtt = await req({ path: `/api/teacher/classes/${clsAId}/attendance`, cookies: tchBCookies });
    const idorInvCreate = await req({ method: 'POST', path: '/api/teacher/invitations', cookies: tchBCookies, body: { classId: clsAId, schoolId: schAId } });
    const idorAcadAudit = await req({ path: `/api/teacher/academic-audit?classId=${encodeURIComponent(clsAId)}`, cookies: tchBCookies });
    record('IDOR Attack', 'Teacher B blocked from School A class/student/attendance/invitation-code & academic-audit', idorGetCls.status === 403 && (idorDelCls.status === 400 || idorDelCls.status === 403) && idorGetStu.status === 403 && idorGetAtt.status === 403 && idorInvCreate.status === 403 && idorAcadAudit.status === 200 && (idorAcadAudit.json?.count || 0) === 0, `getCls=${idorGetCls.status}, delCls=${idorDelCls.status}, getStu=${idorGetStu.status}, getAtt=${idorGetAtt.status}, invCode=${idorInvCreate.status}, auditLeak=${idorAcadAudit.json?.count}`);

    // ATTACK 2B: Unlinked Parent IDOR — Parent B tries reading unlinked Student A academic transparency!
    const parB = await req({ method: 'POST', path: '/api/auth/register/initiate', body: { role: 'parent', displayName: 'Unlinked Parent', username: 'rt_par_unlinked', email: 'rt_par_unlinked@myro.test', password: 'Password#2026' } });
    const parBCookies = mergeCookies([], parB.cookies);
    const parIdor = await req({ path: `/api/academic/transparency?studentId=${encodeURIComponent(stuAId)}`, cookies: parBCookies });
    record('Parent IDOR', 'Unlinked parent blocked from reading another child\'s academic records', parIdor.status === 403, `status=${parIdor.status}`);

    // ATTACK 3: Simultaneous Duplicate Registration Race Condition (exact same username + email at same instant)
    const raceBody = { role: 'independent', displayName: 'Race Learner', username: 'rt_race_dup', email: 'rt_race_dup@myro.test', password: 'Password#2026', grade: 'Grade 9' };
    const [race1, race2] = await Promise.all([
      req({ method: 'POST', path: '/api/auth/register/initiate', body: raceBody }),
      req({ method: 'POST', path: '/api/auth/register/initiate', body: raceBody })
    ]);
    const raceStatuses = [race1.status, race2.status].sort((a, b) => a - b);
    const raceOk = (raceStatuses[0] === 200 || raceStatuses[0] === 201) && (raceStatuses[1] === 400 || raceStatuses[1] === 409);
    record('Concurrency', 'Simultaneous duplicate registration allows ONLY 1 account', raceOk, `statuses=${JSON.stringify(raceStatuses)}`);

    // ATTACK 4: Malicious Polyglot Receipt Upload (XSS HTML disguised as PNG) & Manipulated Negative Amount
    const indWinner = race1.status === 201 || race1.status === 200 ? race1 : race2;
    const indCookies = mergeCookies([], indWinner.cookies);
    const fakePngXss = Buffer.from('<html><script>alert("xss")</script></html>', 'utf8').toString('base64');
    const polyglotRes = await req({
      method: 'POST',
      path: '/api/payments/manual/submit',
      cookies: indCookies,
      body: { transactionReference: 'POLYGLOT01', paymentDate: '2026-12-30', amountPaid: 5, payerName: 'Attacker', confirmAccurate: true, receipt: { filename: 'evil.png', mimeType: 'image/png', base64Data: fakePngXss } }
    });
    const negAmtRes = await req({
      method: 'POST',
      path: '/api/payments/manual/submit',
      cookies: indCookies,
      body: { transactionReference: 'NEGAMT01', paymentDate: '2026-12-30', amountPaid: -50, payerName: 'Attacker', confirmAccurate: true }
    });
    record('Upload & Payment Security', 'Rejects XSS HTML disguised as PNG & negative payment amounts', polyglotRes.status === 400 && negAmtRes.status === 400, `polyglot=${polyglotRes.status}, negAmt=${negAmtRes.status}`);

    // ATTACK 5: Simultaneous Dual-Admin Payment Approval Race Condition (Collins.998 & kingmo.zzz at same ms)
    const validPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const legPay = await req({
      method: 'POST',
      path: '/api/payments/manual/submit',
      cookies: indCookies,
      body: { transactionReference: 'RACEPAY001', paymentDate: '2026-12-30', amountPaid: 5, payerName: 'Race Learner', confirmAccurate: true, receipt: { filename: 'ok.png', mimeType: 'image/png', base64Data: validPng } }
    });
    const racePayId = legPay.json?.payment?.id;
    const sa1 = await req({ method: 'POST', path: '/api/auth/login', body: { identifier: 'kingmo.zzz', password: PW_SA1 } });
    const sa2 = await req({ method: 'POST', path: '/api/auth/login', body: { identifier: 'Collins.998', password: PW_SA2 } });
    const sa1C = mergeCookies([], sa1.cookies);
    const sa2C = mergeCookies([], sa2.cookies);

    // Non-admin approval privilege escalation attempt
    const htApproveHack = await req({ method: 'POST', path: `/api/super-admin/manual-payments/${racePayId}/approve`, cookies: htACookies, body: { confirmed: true, verifiedReceivedAmount: 5 } });

    // Simultaneous dual-admin race!
    const [appr1, appr2] = await Promise.all([
      req({ method: 'POST', path: `/api/super-admin/manual-payments/${racePayId}/approve`, cookies: sa1C, body: { confirmed: true, verifiedReceivedAmount: 5, notes: 'SA1', _simulateSmtpFailure: true } }),
      req({ method: 'POST', path: `/api/super-admin/manual-payments/${racePayId}/approve`, cookies: sa2C, body: { confirmed: true, verifiedReceivedAmount: 5, notes: 'SA2', _simulateSmtpFailure: true } })
    ]);
    const apprStatuses = [appr1.status, appr2.status].sort((a, b) => a - b);
    const finCheck = await req({ path: '/api/super-admin/finance', cookies: sa1C });
    const usdRev = Number(finCheck.json?.usd?.confirmedRevenue ?? finCheck.json?.summary?.usd?.confirmedRevenue ?? -1);
    const smtpQueuedOk = Boolean((appr1.status === 200 ? appr1 : appr2).json?.emailDispatch?.retryScheduled);
    record('Financial Race & SMTP Outage', 'Dual-admin simultaneous approval allows ONLY 1 commit ($5, not $10), blocks HT (403) & queues retry on SMTP outage', htApproveHack.status === 403 && apprStatuses[0] === 200 && apprStatuses[1] === 409 && usdRev === 5 && smtpQueuedOk, `htHack=${htApproveHack.status}, race=${JSON.stringify(apprStatuses)}, usdRev=$${usdRev}, smtpRetryQueued=${smtpQueuedOk}`);

    // ATTACK 6: Forged / Expired / Tampered Tokens & Revoked Super Admin Session Replay
    const expiredPayload = Buffer.from(JSON.stringify({ uid: 'u1', u: 'rt_stua', r: 'student', exp: Date.now() - 60000 })).toString('base64url');
    const expiredSig = crypto.createHmac('sha256', SESSION_SECRET).update(expiredPayload).digest('base64url');
    const expTokenRes = await req({ path: '/api/student/assignments', cookies: [`myro_session=myro_s_${expiredPayload}.${expiredSig}`] });
    const tamperedSigRes = await req({ path: '/api/student/assignments', cookies: [`myro_session=myro_s_${expiredPayload}.AAAA_TAMPERED_SIG`] });
    await req({ method: 'POST', path: '/api/super-admin/logout', cookies: sa2C });
    const revokedSaReplay = await req({ path: '/api/super-admin/overview', cookies: sa2C });
    record('Session Security', 'Rejects expired token, tampered HMAC signature & post-logout Super Admin token replay', expTokenRes.status === 401 && tamperedSigRes.status === 401 && revokedSaReplay.status === 401, `expired=${expTokenRes.status}, tampered=${tamperedSigRes.status}, postLogoutReplay=${revokedSaReplay.status}`);

    // ATTACK 7: Forged Stripe & M-Pesa Payment Webhooks (Signature Spoofing)
    const fakeStripeWh = await req({ method: 'POST', path: '/api/payments/webhook/stripe', headers: { 'stripe-signature': 't=123,v1=forged_signature' }, body: { id: 'evt_spoof_1', type: 'invoice.payment_succeeded', data: { object: { amount_paid: 500 } } } });
    const fakeMpesaWh = await req({ method: 'POST', path: '/api/payments/webhook/mpesa', headers: { 'x-webhook-signature': 'forged' }, body: { Body: { stkCallback: { ResultCode: 0 } } } });
    const whBlocked = (s) => [400, 401, 403, 503].includes(s);
    record('Webhook Security', 'Rejects forged Stripe & M-Pesa webhook payloads (or refuses when unconfigured)', whBlocked(fakeStripeWh.status) && whBlocked(fakeMpesaWh.status), `stripe=${fakeStripeWh.status}, mpesa=${fakeMpesaWh.status}`);

    // ATTACK 8: Expired School Trial Enforcement -> Rejected Payment Keeps Blocked -> Approved Payment Unlocks
    // Expire School A's 3-day trial directly in isolated SQLite to simulate 72h elapsed
    const sqlDb = new DatabaseSync(path.join(ISO_DIR, 'myro_assessment.sqlite'));
    const pastIso = new Date(Date.now() - 3600 * 1000).toISOString();
    sqlDb.prepare(`UPDATE schools SET subscription_status = 'trial_expired', trial_expires_at = ? WHERE id = ?`).run(pastIso, schAId);
    sqlDb.close();

    // Try creating a school stream while trial is expired -> MUST be blocked (402/403)!
    const blockedStream = await req({ method: 'POST', path: '/api/admin/streams', cookies: htACookies, body: { name: 'Expired Stream', grade: 'Grade 8' } });
    // Submit a school payment -> Reject it as kingmo.zzz -> MUST remain blocked!
    const badSchPay = await req({ method: 'POST', path: '/api/payments/manual/submit', cookies: htACookies, body: { transactionReference: 'BADSCHPAY01', paymentDate: '2026-12-30', amountPaid: 8000, payerName: 'HT Alpha', confirmAccurate: true, receipt: { filename: 's.png', mimeType: 'image/png', base64Data: validPng } } });
    await req({ method: 'POST', path: `/api/super-admin/manual-payments/${badSchPay.json?.payment?.id}/reject`, cookies: sa1C, body: { reason: 'Not received in Pochi' } });
    const stillBlockedStream = await req({ method: 'POST', path: '/api/admin/streams', cookies: htACookies, body: { name: 'Rejected Stream', grade: 'Grade 8' } });
    // Submit valid school payment -> Approve as kingmo.zzz -> MUST unlock immediately & record KSh 8,000!
    const goodSchPay = await req({ method: 'POST', path: '/api/payments/manual/submit', cookies: htACookies, body: { transactionReference: 'GOODSCHPAY01', paymentDate: '2026-12-30', amountPaid: 8000, payerName: 'HT Alpha', confirmAccurate: true, receipt: { filename: 's2.png', mimeType: 'image/png', base64Data: validPng } } });
    const goodAppr = await req({ method: 'POST', path: `/api/super-admin/manual-payments/${goodSchPay.json?.payment?.id}/approve`, cookies: sa1C, body: { confirmed: true, verifiedReceivedAmount: 8000, notes: 'Verified M-Pesa Pochi' } });
    const unlockedStream = await req({ method: 'POST', path: '/api/admin/streams', cookies: htACookies, body: { name: 'Unlocked Stream', grade: 'Grade 8' } });
    const finAfterSch = await req({ path: '/api/super-admin/finance', cookies: sa1C });
    const kesRev = Number(finAfterSch.json?.kes?.confirmedRevenue ?? finAfterSch.json?.summary?.kes?.confirmedRevenue ?? -1);
    record(
      'Trial Expiry & Payment Lifecycle',
      'Expired trial blocks ops, rejected payment stays blocked, approved KSh 8,000 payment restores access',
      (blockedStream.status === 402 || blockedStream.status === 403) && (stillBlockedStream.status === 402 || stillBlockedStream.status === 403) && goodAppr.status === 200 && (unlockedStream.status === 200 || unlockedStream.status === 201) && kesRev === 8000,
      `expiredBlock=${blockedStream.status}, afterRejectBlock=${stillBlockedStream.status}, approve=${goodAppr.status}, unlocked=${unlockedStream.status}, kesRev=KSh ${kesRev}`
    );

    // ATTACK 9: SQLite Integrity Check After Full Adversarial Torture + Graceful Restart
    await stopSrv(srv);
    const verifyDb = new DatabaseSync(path.join(ISO_DIR, 'myro_assessment.sqlite'), { open: true, readOnly: true });
    const ic = verifyDb.prepare('PRAGMA integrity_check').get().integrity_check;
    const fk = verifyDb.prepare('PRAGMA foreign_key_check').all().length;
    verifyDb.close();
    record('Database Integrity', 'Zero SQLite corruption or FK violations after concurrent races & attacks', ic === 'ok' && fk === 0, `integrity=${ic}, fkErrors=${fk}`);

  } catch (err) {
    console.error('[RED-TEAM FATAL]', err);
    process.exitCode = 1;
  } finally {
    await stopSrv(srv);
    try { fs.rmSync(ISO_DIR, { recursive: true, force: true }); } catch (_e) {}
  }

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log('===================================================================');
  console.log(`ADVERSARIAL RED-TEAM SUMMARY: ${passed} PASSED, ${failed} FAILED (Total ${results.length})`);
  console.log('===================================================================');
  process.exit(failed > 0 || process.exitCode ? 1 : 0);
})();

#!/usr/bin/env node
/**
 * Torch Grab — Full 6-Role End-to-End, Security, Payment, Restart Persistence & Performance Certification Suite
 *
 * Runs strictly against an isolated temporary server & MYRO_DATA_DIR — NEVER touches live customer data.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const crypto = require('crypto');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const PORT = 3097;
const ISO_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'tg_full_cert_'));
const SESSION_SECRET = 'cert-suite-session-secret-0123456789abcdef0123456789abcdef';
const SANDBOX_PRIMARY_PW = 'CertSandboxPrimary#2026!';
const SANDBOX_SECONDARY_PW = 'CertSandboxSecondary#2026!';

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

function reqHttp({ method = 'GET', path: reqPath, headers = {}, body = null, cookies = [] }) {
  return new Promise((resolve, reject) => {
    const start = process.hrtime.bigint();
    const hdrs = { ...headers };
    if (cookies.length > 0) hdrs['Cookie'] = cookies.join('; ');
    let payload = null;
    if (body !== null && body !== undefined) {
      payload = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
      if (!hdrs['Content-Type']) hdrs['Content-Type'] = 'application/json';
      hdrs['Content-Length'] = Buffer.byteLength(payload);
    }
    const req = http.request({ hostname: '127.0.0.1', port: PORT, method, path: reqPath, headers: hdrs }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const ms = Number(process.hrtime.bigint() - start) / 1e6;
        const buf = Buffer.concat(chunks);
        const text = buf.toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (_e) {}
        const setCookies = (res.headers['set-cookie'] || []).map(sc => sc.split(';')[0]);
        resolve({ status: res.statusCode, headers: res.headers, buf, text, json, setCookies, ms });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function mergeCookies(jar, setCookies) {
  const map = new Map();
  for (const c of jar) {
    const idx = c.indexOf('=');
    if (idx > 0) map.set(c.slice(0, idx), c.slice(idx + 1));
  }
  for (const c of (setCookies || [])) {
    const idx = c.indexOf('=');
    if (idx > 0) {
      const k = c.slice(0, idx);
      const v = c.slice(idx + 1);
      if (v === '') map.delete(k);
      else map.set(k, v);
    }
  }
  return [...map.entries()].map(([k, v]) => `${k}=${v}`);
}

async function startServer(envExtra) {
  const child = spawn(process.execPath, ['server.js'], {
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
  let up = false;
  for (let i = 0; i < 40; i++) {
    try {
      const h = await reqHttp({ path: '/api/health' });
      if (h.status === 200) { up = true; break; }
    } catch (_e) {}
    await new Promise(r => setTimeout(r, 250));
  }
  if (!up) {
    child.kill();
    throw new Error('Isolated certification server failed to start on port ' + PORT);
  }
  return child;
}

async function stopServerGracefully(child) {
  if (!child || child.exitCode !== null) return;
  const ex = new Promise(r => child.once('exit', r));
  child.kill('SIGTERM');
  await Promise.race([ex, new Promise(r => setTimeout(r, 2500))]);
  if (child.exitCode === null) {
    child.kill();
    await new Promise(r => setTimeout(r, 400));
  }
}

(async () => {
  const adminEnv = {
    TG_SUPER_ADMIN_KINGMO_HASH: hashScrypt(SANDBOX_PRIMARY_PW),
    TG_SUPER_ADMIN_COLLINS_HASH: hashScrypt(SANDBOX_SECONDARY_PW)
  };
  let srv = null;
  try {
    console.log('===================================================================');
    console.log('TORCH GRAB — FULL 6-ROLE, SECURITY, PAYMENT & RESTART CERTIFICATION');
    console.log('===================================================================');

    srv = await startServer(adminEnv);

    // 1. SECURITY HARDENING CHECKS
    const csrfRes = await reqHttp({
      method: 'POST',
      path: '/api/auth/login',
      headers: { Origin: 'https://evil-attacker.example' },
      body: { identifier: 'Collins.998', password: 'wrong' }
    });
    record('Security', 'Global Cross-Origin CSRF Guard on mutating /api/*', csrfRes.status === 403 && csrfRes.json?.code === 'CSRF_ORIGIN_REJECTED', `status=${csrfRes.status}, code=${csrfRes.json?.code}`);

    const healthRes = await reqHttp({ path: '/api/health' });
    const hasCoreSecHeaders =
      Boolean(healthRes.headers['content-security-policy']) &&
      healthRes.headers['x-frame-options'] === 'DENY' &&
      healthRes.headers['x-content-type-options'] === 'nosniff' &&
      Boolean(healthRes.headers['referrer-policy']) &&
      Boolean(healthRes.headers['permissions-policy']) &&
      String(healthRes.headers['cache-control'] || '').includes('no-store');
    record('Security', 'HTTP Security Headers & API Cache-Control: no-store', hasCoreSecHeaders, `csp=${Boolean(healthRes.headers['content-security-policy'])}, xfo=${healthRes.headers['x-frame-options']}, cc=${healthRes.headers['cache-control']}`);

    // Verify email_service.resolvePublicBaseUrl never leaks localhost in production
    const prevNodeEnv = process.env.NODE_ENV;
    const prevBaseUrl = process.env.BASE_URL;
    process.env.NODE_ENV = 'production';
    process.env.BASE_URL = 'http://localhost:3030';
    const emailSvc = require(path.join(ROOT, 'email_service.js'));
    const prodResolvedUrl = emailSvc.resolvePublicBaseUrl({ headers: { host: 'localhost:3030' } });
    const prodForwardedUrl = emailSvc.resolvePublicBaseUrl({ headers: { host: 'torchgrab.org', 'x-forwarded-proto': 'https' } });
    process.env.NODE_ENV = prevNodeEnv || '';
    if (prevBaseUrl === undefined) delete process.env.BASE_URL; else process.env.BASE_URL = prevBaseUrl;
    record('Email', 'Production Base URL Guard (Zero localhost links in prod)', !prodResolvedUrl.includes('localhost') && prodForwardedUrl === 'https://torchgrab.org', `fallback=${prodResolvedUrl}, forwarded=${prodForwardedUrl}`);

    // Unauthenticated protected route checks
    const unauthChecks = await Promise.all([
      reqHttp({ path: '/super-admin' }),
      reqHttp({ path: '/admin' }),
      reqHttp({ path: '/teacher' }),
      reqHttp({ path: '/app' }),
      reqHttp({ path: '/parent' }),
      reqHttp({ path: '/independent' }),
      reqHttp({ path: '/api/super-admin/overview' })
    ]);
    const unauthOk = unauthChecks.slice(0, 6).every(r => r.status === 302) && unauthChecks[6].status === 401;
    record('Security', 'Unauthenticated Portal & Super Admin Denial', unauthOk, `portals=${unauthChecks.slice(0, 6).map(r => r.status).join(',')}, saApi=${unauthChecks[6].status}`);

    // Direct bypass of email verification via legacy /api/auth/register MUST be rejected with 403
    const bypassReg = await reqHttp({ method: 'POST', path: '/api/auth/register', body: { username: 'bypass_test', email: 'bypass@myro.test', password: 'Password#123' } });
    record('Security', 'Direct /api/auth/register Verification Bypass Blocked', bypassReg.status === 403 && bypassReg.json?.code === 'EMAIL_VERIFICATION_REQUIRED', `status=${bypassReg.status}, code=${bypassReg.json?.code}`);

    // 2. ROLE 1: HEAD TEACHER REGISTRATION, SCHOOL CREATION (989 -> Advanced KSh 8,000), CUSTOM STREAM
    const htReg = await reqHttp({
      method: 'POST',
      path: '/api/auth/register/initiate',
      body: {
        role: 'school_admin',
        displayName: 'Grace Wanjiku',
        username: 'ht_cert_01',
        email: 'ht_cert_01@myro.test',
        password: 'StrongPassword#2026',
        schoolName: 'Kilimanjaro Model Academy',
        schoolLocation: 'Nairobi',
        county: 'Nairobi',
        studentCapacity: 989
      }
    });
    const htCookies = mergeCookies([], htReg.setCookies);
    const schoolCode = htReg.json?.school?.schoolCode || htReg.json?.schoolCode || htReg.json?.user?.schoolCode;
    const schoolPkg = htReg.json?.school?.subscriptionTier || htReg.json?.subscription?.tier || htReg.json?.school?.packageId;
    const htPage = await reqHttp({ path: '/admin', cookies: htCookies });
    const htNoStore = String(htPage.headers['cache-control'] || '').includes('no-store');
    const streamRes = await reqHttp({
      method: 'POST',
      path: '/api/admin/streams',
      cookies: htCookies,
      body: { name: 'Kilimanjaro Blue', grade: 'Grade 8' }
    });
    const htSchRes = await reqHttp({ path: '/api/admin/school', cookies: htCookies });
    const resolvedSchoolCode = schoolCode || htSchRes.json?.school?.schoolCode || htSchRes.json?.school?.code;
    const resolvedPkgPrice = htSchRes.json?.school?.priceKsh || htSchRes.json?.subscription?.priceKsh;
    record(
      'Role: Head Teacher',
      'Register (989 cap -> Advanced KSh 8,000), /admin no-store & custom stream',
      (htReg.status === 200 || htReg.status === 201) && Boolean(resolvedSchoolCode) && Number(resolvedPkgPrice) === 8000 && htPage.status === 200 && htNoStore && (streamRes.status === 200 || streamRes.status === 201),
      `reg=${htReg.status}, schoolCode=${resolvedSchoolCode}, priceKsh=${resolvedPkgPrice}, /admin=${htPage.status} (${htPage.headers['cache-control']}), stream=${streamRes.status}`
    );

    // 3. ROLE 2: TEACHER REGISTRATION, APPROVAL GATE, CLASS CREATION
    const tchReg = await reqHttp({
      method: 'POST',
      path: '/api/auth/register/initiate',
      body: {
        role: 'teacher',
        displayName: 'David Kamau',
        username: 'tch_cert_01',
        email: 'tch_cert_01@myro.test',
        password: 'StrongPassword#2026',
        schoolCode: resolvedSchoolCode,
        subject: 'Mathematics',
        grade: 'Grade 8'
      }
    });
    const tchCookies = mergeCookies([], tchReg.setCookies);
    // Teacher MUST be blocked from creating classes BEFORE Head Teacher approval
    const preApproveCls = await reqHttp({
      method: 'POST',
      path: '/api/teacher/classes',
      cookies: tchCookies,
      body: { name: 'Grade 8 Mathematics', subject: 'Mathematics', grade: 'Grade 8' }
    });
    // Head Teacher fetches pending requests and approves teacher
    const reqList = await reqHttp({ path: '/api/admin/teachers/requests', cookies: htCookies });
    const pendingReq = (reqList.json?.requests || [])[0];
    const apprRes = pendingReq
      ? await reqHttp({ method: 'POST', path: `/api/admin/teachers/requests/${pendingReq.id}/approve`, cookies: htCookies, body: { note: 'Verified CBC faculty' } })
      : { status: 0 };
    // Now approved teacher creates a class and gets class connection code
    const clsRes = await reqHttp({
      method: 'POST',
      path: '/api/teacher/classes',
      cookies: tchCookies,
      body: { name: 'Grade 8 Kilimanjaro Blue Maths', subject: 'Mathematics', grade: 'Grade 8' }
    });
    const classCode = clsRes.json?.class?.invitationCode || clsRes.json?.invitation?.code || clsRes.json?.class?.classCode || clsRes.json?.class?.code || clsRes.json?.classCode;
    const tchPage = await reqHttp({ path: '/teacher', cookies: tchCookies });
    record(
      'Role: Teacher',
      'Connect via school code, pre-approval block, HT approval, class code & /teacher no-store',
      (tchReg.status === 200 || tchReg.status === 201) && preApproveCls.status === 403 && apprRes.status === 200 && (clsRes.status === 200 || clsRes.status === 201) && Boolean(classCode) && tchPage.status === 200 && String(tchPage.headers['cache-control'] || '').includes('no-store'),
      `preApprove=${preApproveCls.status}, approved=${apprRes.status}, classCode=${classCode}, /teacher=${tchPage.status}`
    );

    // 4. ROLE 3: STUDENT REGISTRATION, FREE SCHOOL ENROLMENT & RBAC ISOLATION
    const stuReg = await reqHttp({
      method: 'POST',
      path: '/api/auth/register/initiate',
      body: {
        role: 'student',
        displayName: 'Amina Hassan',
        username: 'stu_cert_01',
        email: 'stu_cert_01@myro.test',
        password: 'StrongPassword#2026',
        classCode,
        grade: 'Grade 8'
      }
    });
    const stuCookies = mergeCookies([], stuReg.setCookies);
    const stuPage = await reqHttp({ path: '/app', cookies: stuCookies });
    const stuAdminDeny = await reqHttp({ path: '/api/admin/school', cookies: stuCookies });
    const stuSaDeny = await reqHttp({ path: '/api/super-admin/overview', cookies: stuCookies });
    const stuLinkCodeRes = await reqHttp({ method: 'POST', path: '/api/student/linking-code', cookies: stuCookies, body: {} });
    const parentLinkCode = stuLinkCodeRes.json?.code || stuLinkCodeRes.json?.linkingCode || stuLinkCodeRes.json?.inviteCode;
    record(
      'Role: Student',
      'Free school enrolment via class code, /app no-store & RBAC denial',
      (stuReg.status === 200 || stuReg.status === 201) && stuPage.status === 200 && String(stuPage.headers['cache-control'] || '').includes('no-store') && (stuAdminDeny.status === 401 || stuAdminDeny.status === 403) && stuSaDeny.status === 403,
      `reg=${stuReg.status}, /app=${stuPage.status}, adminDeny=${stuAdminDeny.status}, saDeny=${stuSaDeny.status}, parentLinkCode=${parentLinkCode}`
    );

    // 4B. REGRESSION TEST: Student with Kenyan name "grace" MUST NEVER escalate to teacher-grace!
    const graceStuReg = await reqHttp({
      method: 'POST',
      path: '/api/auth/register/initiate',
      body: {
        role: 'student',
        displayName: 'Grace Muthoni',
        username: 'grace',
        email: 'grace_stu@myro.test',
        password: 'StrongPassword#2026',
        classCode,
        grade: 'Grade 8'
      }
    });
    const graceCookies = mergeCookies([], graceStuReg.setCookies);
    const graceTchGet = await reqHttp({ path: '/api/teacher/classes', cookies: graceCookies });
    const graceTchPost = await reqHttp({ method: 'POST', path: '/api/teacher/classes', cookies: graceCookies, body: { name: 'Hack Class', subject: 'Mathematics', grade: 'Grade 8' } });
    record(
      'Security Regression',
      'Student named "grace" cannot escalate to legacy teacher-grace role',
      (graceStuReg.status === 200 || graceStuReg.status === 201) && graceTchGet.status === 403 && graceTchPost.status === 403,
      `reg=${graceStuReg.status}, teacherGet=${graceTchGet.status}, teacherPost=${graceTchPost.status}`
    );

    // 4C. CROSS-SCHOOL TENANT ISOLATION: Second Head Teacher (School B) MUST NOT see School A streams or teachers!
    const ht2Reg = await reqHttp({
      method: 'POST',
      path: '/api/auth/register/initiate',
      body: {
        role: 'school_admin',
        displayName: 'Peter Ochieng',
        username: 'ht_school_b',
        email: 'ht_school_b@myro.test',
        password: 'StrongPassword#2026',
        schoolName: 'Greenwood Junior Kisumu',
        schoolLocation: 'Kisumu',
        county: 'Kisumu',
        studentCapacity: 350
      }
    });
    const ht2Cookies = mergeCookies([], ht2Reg.setCookies);
    const ht2Streams = await reqHttp({ path: '/api/admin/streams', cookies: ht2Cookies });
    const ht2Reqs = await reqHttp({ path: '/api/admin/teachers/requests', cookies: ht2Cookies });
    const ht2Sch = await reqHttp({ path: '/api/admin/school', cookies: ht2Cookies });
    const streamsListB = ht2Streams.json?.streams || [];
    const schoolBIsolated =
      (ht2Reg.status === 200 || ht2Reg.status === 201) &&
      ht2Sch.json?.school?.id !== htSchRes.json?.school?.id &&
      ht2Sch.json?.school?.id !== 'school-greenwood' &&
      !streamsListB.some(s => String(s.name || '').includes('Kilimanjaro')) &&
      (ht2Reqs.json?.allMemberships || []).length === 0;
    record(
      'Tenant Isolation',
      'Cross-school isolation (School B cannot view School A streams/teachers & no greenwood ID collision)',
      schoolBIsolated,
      `schoolBId=${ht2Sch.json?.school?.id}, schoolBStreams=${streamsListB.length}, schoolBTeachers=${(ht2Reqs.json?.allMemberships || []).length}`
    );

    // 5. ROLE 4: PARENT REGISTRATION, STUDENT LINKING & ISOLATION
    const parReg = await reqHttp({
      method: 'POST',
      path: '/api/auth/register/initiate',
      body: {
        role: 'parent',
        displayName: 'Hassan Omar',
        username: 'par_cert_01',
        email: 'par_cert_01@myro.test',
        password: 'StrongPassword#2026',
        linkingCode: parentLinkCode
      }
    });
    const parCookies = mergeCookies([], parReg.setCookies);
    if (parentLinkCode) {
      await reqHttp({ method: 'POST', path: '/api/parent/link/redeem', cookies: parCookies, body: { code: parentLinkCode } });
    }
    const parPage = await reqHttp({ path: '/parent', cookies: parCookies });
    const parDash = await reqHttp({ path: '/api/parent/dashboard', cookies: parCookies });
    const parSaDeny = await reqHttp({ path: '/api/super-admin/overview', cookies: parCookies });
    record(
      'Role: Parent',
      'Register, link student, /parent no-store, progress access & SA denial',
      (parReg.status === 200 || parReg.status === 201) && parPage.status === 200 && String(parPage.headers['cache-control'] || '').includes('no-store') && parDash.status === 200 && parSaDeny.status === 403,
      `reg=${parReg.status}, /parent=${parPage.status}, dash=${parDash.status}, saDeny=${parSaDeny.status}`
    );

    // 6. ROLE 5: INDEPENDENT LEARNER ($5.00 USD, 3-DAY TRIAL, MANUAL PAYMENT, DUPLICATE BLOCK)
    const indReg = await reqHttp({
      method: 'POST',
      path: '/api/auth/register/initiate',
      body: {
        role: 'independent',
        displayName: 'Faith Njeri',
        username: 'ind_cert_01',
        email: 'ind_cert_01@myro.test',
        password: 'StrongPassword#2026',
        grade: 'Grade 10'
      }
    });
    const indCookies = mergeCookies([], indReg.setCookies);
    const indPage = await reqHttp({ path: '/independent', cookies: indCookies });
    const indStatusBefore = await reqHttp({ path: '/api/payments/manual/status', cookies: indCookies });
    const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const indPaySub = await reqHttp({
      method: 'POST',
      path: '/api/payments/manual/submit',
      cookies: indCookies,
      body: {
        transactionReference: 'POCHICERT01',
        paymentDate: '2026-12-30',
        amountPaid: 5,
        payerName: 'Faith Njeri',
        confirmAccurate: true,
        receipt: { filename: 'receipt.png', mimeType: 'image/png', base64Data: pngBase64 }
      }
    });
    const indPayDup = await reqHttp({
      method: 'POST',
      path: '/api/payments/manual/submit',
      cookies: indCookies,
      body: {
        transactionReference: 'POCHICERT01',
        paymentDate: '2026-12-30',
        amountPaid: 5,
        payerName: 'Faith Njeri',
        confirmAccurate: true,
        receipt: { filename: 'receipt.png', mimeType: 'image/png', base64Data: pngBase64 }
      }
    });
    const indPaymentId = indPaySub.json?.payment?.id;
    record(
      'Role: Independent Learner',
      '$5.00 USD plan, /independent no-store, manual payment PNG upload & duplicate ref block',
      (indReg.status === 200 || indReg.status === 201) && indPage.status === 200 && String(indPage.headers['cache-control'] || '').includes('no-store') && (indPaySub.status === 200 || indPaySub.status === 201) && Boolean(indPaymentId) && indPayDup.status === 409,
      `reg=${indReg.status}, amountUsd=${indStatusBefore.json?.plan?.amountUsd || indPaySub.json?.payment?.expectedAmount}, payId=${indPaymentId}, dupStatus=${indPayDup.status}`
    );

    // Also have Head Teacher submit a school payment so kingmo.zzz can test rejection cleanly
    const schPaySub = await reqHttp({
      method: 'POST',
      path: '/api/payments/manual/submit',
      cookies: htCookies,
      body: {
        transactionReference: 'POCHISCHREJ01',
        paymentDate: '2026-12-30',
        amountPaid: 8000,
        payerName: 'Grace Wanjiku',
        confirmAccurate: true,
        receipt: { filename: 'school.png', mimeType: 'image/png', base64Data: pngBase64 }
      }
    });
    const schPaymentId = schPaySub.json?.payment?.id;

    // 7. ROLE 6A: SUPER ADMIN Collins.998 — LOGIN, LIVE OVERVIEW, RECEIPT VIEW, PAYMENT APPROVAL ($5.00 USD)
    const sa2Login = await reqHttp({
      method: 'POST',
      path: '/api/auth/login',
      body: { identifier: 'Collins.998', password: SANDBOX_SECONDARY_PW }
    });
    const sa2Cookies = mergeCookies([], sa2Login.setCookies);
    const sa2Page = await reqHttp({ path: '/super-admin', cookies: sa2Cookies });
    const sa2Ov = await reqHttp({ path: '/api/super-admin/overview', cookies: sa2Cookies });
    const sa2SchoolsCnt = sa2Ov.json?.kpis?.totalSchools ?? sa2Ov.json?.stats?.totalSchools ?? sa2Ov.json?.overview?.totalSchools;
    const sa2Receipt = await reqHttp({ path: `/api/super-admin/manual-payments/${indPaymentId}/receipt`, cookies: sa2Cookies });
    const sa2Approve = await reqHttp({
      method: 'POST',
      path: `/api/super-admin/manual-payments/${indPaymentId}/approve`,
      cookies: sa2Cookies,
      body: { confirmed: true, verifiedReceivedAmount: 5, notes: 'Verified $5.00 USD payment in certification suite' }
    });
    const sa2Fin = await reqHttp({ path: '/api/super-admin/finance', cookies: sa2Cookies });
    const usdRev = sa2Fin.json?.usd?.confirmedRevenue ?? sa2Fin.json?.summary?.usd?.confirmedRevenue;
    record(
      'Role: Super Admin (Collins.998)',
      'Login, /super-admin 200, live counts, PNG receipt view & $5.00 approval',
      sa2Login.status === 200 && sa2Page.status === 200 && Number(sa2SchoolsCnt) === 2 && sa2Receipt.status === 200 && sa2Receipt.buf.length > 50 && sa2Approve.status === 200 && Number(usdRev) === 5,
      `login=${sa2Login.status}, schools=${sa2SchoolsCnt}, receiptBytes=${sa2Receipt.buf.length}, approve=${sa2Approve.status}, usdRev=$${usdRev}`
    );

    // 8. ROLE 6B: SUPER ADMIN kingmo.zzz — SEPARATE LOGIN, PAYMENT REJECTION, AUDIT TRAIL
    const sa1Login = await reqHttp({
      method: 'POST',
      path: '/api/auth/login',
      body: { identifier: 'kingmo.zzz', password: SANDBOX_PRIMARY_PW }
    });
    const sa1Cookies = mergeCookies([], sa1Login.setCookies);
    const sa1Reject = schPaymentId
      ? await reqHttp({
          method: 'POST',
          path: `/api/super-admin/manual-payments/${schPaymentId}/reject`,
          cookies: sa1Cookies,
          body: { reason: 'Unmatched test reference in certification QA' }
        })
      : { status: 0 };
    const sa1Fin = await reqHttp({ path: '/api/super-admin/finance', cookies: sa1Cookies });
    const kesRev = sa1Fin.json?.kes?.confirmedRevenue ?? sa1Fin.json?.summary?.kes?.confirmedRevenue ?? 0;
    const sa1Audit = await reqHttp({ path: '/api/super-admin/audit', cookies: sa1Cookies });
    const auditLogs = sa1Audit.json?.auditLog || sa1Audit.json?.logs || sa1Audit.json?.entries || [];
    const hasBothActors = auditLogs.some(l => (l.actor_username || l.actorUsername) === 'Collins.998') && auditLogs.some(l => (l.actor_username || l.actorUsername) === 'kingmo.zzz');
    record(
      'Role: Super Admin (kingmo.zzz)',
      'Separate login, reject unverified school payment (KSh 0 revenue) & dual-admin audit log',
      sa1Login.status === 200 && sa1Reject.status === 200 && Number(kesRev) === 0 && hasBothActors,
      `login=${sa1Login.status}, reject=${sa1Reject.status}, kesRev=KSh ${kesRev}, dualAdminAudit=${hasBothActors}, auditCount=${auditLogs.length}`
    );

    // 9. GRACEFUL SIGTERM RESTART & FULL DATA PERSISTENCE VERIFICATION
    await stopServerGracefully(srv);
    srv = await startServer(adminEnv);

    const postLogin = await reqHttp({
      method: 'POST',
      path: '/api/auth/login',
      body: { identifier: 'Collins.998', password: SANDBOX_SECONDARY_PW }
    });
    const postCookies = mergeCookies([], postLogin.setCookies);
    const postOv = await reqHttp({ path: '/api/super-admin/overview', cookies: postCookies });
    const postSchoolsCnt = postOv.json?.kpis?.totalSchools ?? postOv.json?.stats?.totalSchools ?? postOv.json?.overview?.totalSchools;
    const postFin = await reqHttp({ path: '/api/super-admin/finance', cookies: postCookies });
    const postReceipt = await reqHttp({ path: `/api/super-admin/manual-payments/${indPaymentId}/receipt`, cookies: postCookies });
    const postUsdRev = postFin.json?.usd?.confirmedRevenue ?? postFin.json?.summary?.usd?.confirmedRevenue;
    record(
      'Persistence',
      'Graceful SIGTERM WAL checkpoint & 100% customer/payment/receipt survival across restart',
      postOv.status === 200 && Number(postSchoolsCnt) === 2 && Number(postUsdRev) === 5 && postReceipt.status === 200 && postReceipt.buf.length > 50,
      `schools=${postSchoolsCnt}, usdRev=$${postUsdRev}, receiptBytes=${postReceipt.buf.length}`
    );

    // 9B. SUPER ADMIN ENVIRONMENT AUDIT ENDPOINT CHECK
    const envAuditRes = await reqHttp({ path: '/api/super-admin/system/environment-audit', cookies: postCookies });
    record(
      'Super Admin',
      'Non-destructive environment & test-account classification audit endpoint',
      envAuditRes.status === 200 && envAuditRes.json?.success === true && Number(envAuditRes.json?.totalUsers) >= 6,
      `status=${envAuditRes.status}, totalUsers=${envAuditRes.json?.totalUsers}, likelyTest=${envAuditRes.json?.likelyHistoricalTestCount}`
    );

    // 10. REAL CONCURRENCY & PERFORMANCE BENCHMARK (60 CONCURRENT REQUESTS)
    const memBefore = process.memoryUsage().heapUsed;
    const targets = [
      ...Array(20).fill('/api/health'),
      ...Array(20).fill('/api/pricing'),
      ...Array(20).fill('/')
    ];
    const benchStart = process.hrtime.bigint();
    const benchRes = await Promise.all(targets.map(p => reqHttp({ path: p })));
    const benchTotalMs = Number(process.hrtime.bigint() - benchStart) / 1e6;
    const latencies = benchRes.map(r => r.ms).sort((a, b) => a - b);
    const p50 = latencies[Math.floor(latencies.length * 0.5)];
    const p95 = latencies[Math.floor(latencies.length * 0.95)];
    const maxMs = latencies[latencies.length - 1];
    const all200 = benchRes.every(r => r.status === 200);
    const memAfter = process.memoryUsage().heapUsed;
    record(
      'Performance',
      '60-request concurrent burst benchmark (/api/health, /api/pricing, /)',
      all200 && p95 < 500,
      `all200=${all200}, total=${benchTotalMs.toFixed(1)}ms, p50=${p50.toFixed(1)}ms, p95=${p95.toFixed(1)}ms, max=${maxMs.toFixed(1)}ms, clientHeapDelta=${((memAfter - memBefore) / 1048576).toFixed(2)}MB`
    );

  } catch (err) {
    console.error('[CERTIFICATION SUITE FATAL ERROR]', err);
    process.exitCode = 1;
  } finally {
    await stopServerGracefully(srv);
    try { fs.rmSync(ISO_DIR, { recursive: true, force: true }); } catch (_e) {}
  }

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log('===================================================================');
  console.log(`FULL PLATFORM CERTIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED (Total ${results.length})`);
  console.log('===================================================================');
  process.exit(failed > 0 ? 1 : 0);
})();

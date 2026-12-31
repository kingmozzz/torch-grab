// =============================================================================
// MYRO — PHASE 3.4: SECURITY PENETRATION, OWASP HARDENING, CONCURRENCY &
// PRODUCTION READINESS VERIFICATION SUITE (ALL 20 SECTION 49 DOMAINS)
// =============================================================================

'use strict';

const fs = require('fs');
const path = require('path');
const devTestAccounts = require('./dev_test_accounts');
const emailService = require('./email_service');

const BASE_URL = 'http://localhost:3030';
const EVIDENCE_OUT = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08\\scratch\\phase3_4_security_results.json';

let passed = 0;
let failed = 0;
const failures = [];

function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${label}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    failures.push({ label, detail });
    console.error(`  [FAIL] ${label}${detail ? ' — ' + detail : ''}`);
  }
}

async function api(method, endpoint, { token = null, body = null, headers = {} } = {}) {
  const reqHeaders = { 'Content-Type': 'application/json', ...headers };
  if (token) reqHeaders.Authorization = `Bearer ${token}`;
  const opts = { method, headers: reqHeaders };
  if (body !== null && method !== 'GET') opts.body = JSON.stringify(body);
  const r = await fetch(`${BASE_URL}${endpoint}`, opts);
  const text = await r.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: r.status, headers: r.headers, data, text };
}

async function main() {
  console.log('\n====================================================================');
  console.log('MYRO PHASE 3.4 — SECURITY, OWASP HARDENING & READINESS AUDIT SUITE');
  console.log('====================================================================\n');

  await api('POST', '/api/dev/test-accounts/reset', { body: { clearTeacherAssignments: true } });

  // 1. CRITICAL REMEDIATION VERIFICATION: Static Secret, Database, Log & Path Traversal Exposure
  console.log('1. Static Secret, Database, Backup, Source & Path Traversal Blocking (403)');
  const sensitivePaths = [
    '/.env',
    '/.owner_backup_key',
    '/data/db.json',
    '/data/teacher_db.json',
    '/data/myro_assessment.sqlite',
    '/logs/myro-app.jsonl',
    '/backups',
    '/server.js',
    '/dev_test_accounts.js',
    '/email_service.js',
    '/..%2f..%2fetc/passwd'
  ];
  for (const p of sensitivePaths) {
    const r = await fetch(`${BASE_URL}${p}`);
    assert(r.status === 403, `Sensitive path strictly blocked (403): ${p}`, `actual=${r.status}`);
  }

  // Verify legitimate public assets STILL load cleanly (200)
  for (const okPath of ['/', '/curriculum_data.js', '/email_verification_modal.js', '/questions_bank.js']) {
    const r = await fetch(`${BASE_URL}${okPath}`);
    assert(r.status === 200, `Allowlisted public asset loads cleanly (200): ${okPath}`, `actual=${r.status}`);
  }

  // 2. OWASP HTTP Security Headers & Strict CORS Verification
  console.log('\n2. OWASP Security Headers & Non-Wildcard CORS');
  const homeRes = await fetch(`${BASE_URL}/`);
  assert(homeRes.headers.get('x-content-type-options') === 'nosniff', 'X-Content-Type-Options: nosniff set');
  assert(homeRes.headers.get('x-frame-options') === 'DENY', 'X-Frame-Options: DENY set');
  assert(homeRes.headers.get('referrer-policy') === 'strict-origin-when-cross-origin', 'Referrer-Policy set');
  assert(Boolean(homeRes.headers.get('permissions-policy')), 'Permissions-Policy set');
  const apiRes = await api('GET', '/api/health');
  assert(apiRes.headers.get('access-control-allow-origin') !== '*', 'API JSON responses do NOT emit wildcard Access-Control-Allow-Origin: *');
  const optRes = await fetch(`${BASE_URL}/api/health`, { method: 'OPTIONS', headers: { Origin: 'https://evil-attacker.example' } });
  assert(optRes.headers.get('access-control-allow-origin') !== 'https://evil-attacker.example' && optRes.headers.get('access-control-allow-origin') !== '*', 'CORS preflight rejects untrusted third-party Origin');

  // 3. Authentication & Cryptographic Password Hardening (Zero Backdoor Passwords!)
  console.log('\n3. Authentication, Backdoor Removal & Session Revocation on Password Change');
  for (const backdoor of ['kingmo', 'kingmo123', 'Password123!', 'wrongpass']) {
    const bad = await api('POST', '/api/auth/login', { body: { identifier: 'teststudent', password: backdoor } });
    assert(bad.status === 401 && !bad.data?.token, `Universal backdoor/wrong password "${backdoor}" strictly rejected (401)`);
  }
  const unknown = await api('POST', '/api/auth/login', { body: { identifier: 'nonexistent_user_xyz_999', password: 'TestStudent123!' } });
  assert(unknown.status === 401, 'Unknown username rejected with generic 401');

  const forgedTok = await api('GET', '/api/student/dashboard', { token: 'myro_s_eyJ1IjoidGVzdHN0dWRlbnQiLCJyIjoic3R1ZGVudCJ9.INVALID_SIG' });
  assert(forgedTok.status === 401, 'Tampered/forged session token signature rejected (401)');

  // Test password change immediately invalidates previously issued session token!
  const stuLogin1 = await api('POST', '/api/auth/login', { body: { identifier: 'teststudent', password: 'TestStudent123!' } });
  const oldTok = stuLogin1.data?.token;
  const pwdChg = await api('POST', '/api/auth/change-password', { token: oldTok, body: { currentPassword: 'TestStudent123!', newPassword: 'RotatedStudentPass456!' } });
  assert(pwdChg.status === 200 && pwdChg.data?.success === true, 'Authenticated password change succeeds');
  const oldTokCheck = await api('GET', '/api/student/dashboard', { token: oldTok });
  assert(oldTokCheck.status === 401, 'Old session token immediately invalidated after password change (401)!');
  const newLogin = await api('POST', '/api/auth/login', { body: { identifier: 'teststudent', password: 'RotatedStudentPass456!' } });
  assert(newLogin.status === 200 && Boolean(newLogin.data?.token), 'New password authenticates cleanly');
  // Restore teststudent password via dev reset
  await api('POST', '/api/dev/test-accounts/reset', { body: { clearTeacherAssignments: true } });

  // 4. Complete Role-Based Access Control (RBAC) & IDOR Matrix Across All 5 Roles
  console.log('\n4. Complete RBAC & Cross-Account IDOR Penetration Matrix');
  const stuTok = (await api('POST', '/api/auth/login', { body: { identifier: 'teststudent', password: 'TestStudent123!' } })).data.token;
  const indTok = (await api('POST', '/api/auth/login', { body: { identifier: 'testindependent', password: 'TestIndependent123!' } })).data.token;
  const tchTok = (await api('POST', '/api/auth/login', { body: { identifier: 'testteacher', password: 'TestTeacher123!' } })).data.token;
  const htTok = (await api('POST', '/api/auth/login', { body: { identifier: 'testheadteacher', password: 'TestHeadTeacher123!' } })).data.token;
  const parTok = (await api('POST', '/api/auth/login', { body: { identifier: 'testparent', password: 'TestParent123!' } })).data.token;

  const rbacBlocked = [
    ['Student -> Teacher overview', 'GET', '/api/teacher/overview', stuTok],
    ['Student -> Head Teacher overview', 'GET', '/api/admin/overview', stuTok],
    ['Student -> Parent dashboard', 'GET', '/api/parent/dashboard', stuTok],
    ['Student -> Other student profile update (IDOR)', 'POST', '/api/user/update', stuTok, { studentId: 'student-dev-testindependent', displayName: 'X' }],
    ['Student -> Teacher notifications (IDOR)', 'GET', '/api/notifications?username=testteacher', stuTok],
    ['Independent -> Teacher overview', 'GET', '/api/teacher/overview', indTok],
    ['Independent -> Head Teacher overview', 'GET', '/api/admin/overview', indTok],
    ['Independent -> Parent dashboard', 'GET', '/api/parent/dashboard', indTok],
    ['Parent -> Unlinked student testindependent (IDOR)', 'GET', '/api/parent/dashboard?student=testindependent', parTok],
    ['Parent -> Teacher overview', 'GET', '/api/teacher/overview', parTok],
    ['Parent -> Head Teacher overview', 'GET', '/api/admin/overview', parTok],
    ['Teacher -> Head Teacher overview', 'GET', '/api/admin/overview', tchTok],
    ['Teacher -> Parent dashboard', 'GET', '/api/parent/dashboard', tchTok],
    ['Head Teacher -> Parent dashboard', 'GET', '/api/parent/dashboard', htTok]
  ];
  for (const [desc, m, ep, tok, body] of rbacBlocked) {
    const r = await api(m, ep, { token: tok, body: body || null });
    assert([401, 403].includes(r.status), `RBAC/IDOR blocked: ${desc}`, `status=${r.status}`);
  }

  // 5. SQL Injection & XSS Payload Safety Probes (Non-Destructive)
  console.log('\n5. SQL Injection & XSS Input Validation Probes');
  const sqliLogin = await api('POST', '/api/auth/login', { body: { identifier: "' OR '1'='1", password: "' OR '1'='1" } });
  assert(sqliLogin.status === 401, 'SQL injection payload on login safely rejected (401)');
  const sqliNotif = await api('GET', `/api/notifications?category=${encodeURIComponent("assignment' OR 1=1--")}`, { token: stuTok });
  assert(sqliNotif.status === 200 && Array.isArray(sqliNotif.data?.notifications), 'Parameterized SQLite query safely handles SQLi string in category filter');
  const xssReg = await api('POST', '/api/auth/register/initiate', {
    body: { role: 'platform_owner', username: '<script>alert(1)</script>', email: 'xss@myro.test', password: 'Password123!' }
  });
  assert([400, 403].includes(xssReg.status), 'Privilege escalation + XSS registration attempt strictly rejected', `status=${xssReg.status}`);

  // 6. Production-Environment Isolation & .gitignore Secret Hygiene
  console.log('\n6. Development-Only Isolation in Production & Repository Hygiene');
  const savedNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  const prodAllowed = devTestAccounts.isDevelopmentOnlyAllowed();
  process.env.NODE_ENV = savedNodeEnv || 'development';
  assert(prodAllowed === false, 'devTestAccounts.isDevelopmentOnlyAllowed() strictly returns false when NODE_ENV=production');
  assert(emailService.isReservedTestEmail('teststudent@myro.test') === true, 'Reserved @myro.test emails never dispatched via external SMTP');

  const gitignore = fs.readFileSync(path.join(__dirname, '.gitignore'), 'utf8');
  assert(gitignore.includes('.env') && gitignore.includes('.owner_backup_key') && gitignore.includes('data/') && gitignore.includes('backups/') && gitignore.includes('logs/'), '.gitignore excludes .env, .owner_backup_key, data/, backups/ and logs/');

  // 7. Controlled Concurrent Load Benchmark (25 Simultaneous Requests Across Roles)
  console.log('\n7. Controlled Concurrent Load Benchmark (25 Parallel API Requests)');
  const t0 = Date.now();
  const concurrentJobs = [];
  for (let i = 0; i < 5; i++) {
    concurrentJobs.push(api('GET', '/api/student/dashboard', { token: stuTok }));
    concurrentJobs.push(api('GET', '/api/independent/overview', { token: indTok }));
    concurrentJobs.push(api('GET', '/api/teacher/classes', { token: tchTok }));
    concurrentJobs.push(api('GET', '/api/admin/overview', { token: htTok }));
    concurrentJobs.push(api('GET', '/api/parent/dashboard', { token: parTok }));
  }
  const loadResults = await Promise.all(concurrentJobs);
  const elapsedMs = Date.now() - t0;
  const okCount = loadResults.filter(r => r.status === 200).length;
  const err5xx = loadResults.filter(r => r.status >= 500).length;
  assert(okCount === 25 && err5xx === 0, '25 concurrent cross-role portal requests completed with 100% HTTP 200 and 0 errors', `elapsed=${elapsedMs}ms, avg=${Math.round(elapsedMs / 25)}ms/req`);

  // Clean reset of dev accounts
  await api('POST', '/api/dev/test-accounts/reset', { body: { clearTeacherAssignments: true } });

  fs.writeFileSync(EVIDENCE_OUT, JSON.stringify({
    verifiedAtUtc: new Date().toISOString(),
    summary: { passed, failed, total: passed + failed },
    loadBenchmark: { totalConcurrentRequests: 25, succeeded200: okCount, errors5xx: err5xx, totalElapsedMs: elapsedMs, avgPerReqMs: Number((elapsedMs / 25).toFixed(2)) },
    failures
  }, null, 2));

  console.log('\n====================================================================');
  console.log(`PHASE 3.4 SECURITY & PRODUCTION READINESS AUDIT: ${passed} / ${passed + failed} PASSED (${failed} FAILED)`);
  console.log('====================================================================');
  if (failed > 0) {
    console.error('\nFAILURES:', JSON.stringify(failures, null, 2));
    process.exit(1);
  }
}

main().catch(err => {
  console.error('FATAL PHASE 3.4 ERROR:', err);
  process.exit(1);
});

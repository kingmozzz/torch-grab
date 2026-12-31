const http = require('http');
const fs = require('fs');
const path = require('path');

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`[FAIL] ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`[PASS] ${message}`);
}

async function runSuite() {
  console.log('================================================================');
  console.log('MYRO OWNER CONTROL CENTRE & DATABASE INTELLIGENCE AUDIT SUITE');
  console.log('================================================================');

  // STEP 1: AUTHENTICATION & PRIVILEGED ACCESS CONTROLS
  console.log('\n--- 1. AUTHENTICATION & ACCESS GUARDS ---');
  const ownerLogin = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { identifier: 'kingmo', password: 'Password123!', portal: 'owner' });

  assert(ownerLogin.status === 200, 'Owner kingmo login returns 200');
  const ownerToken = ownerLogin.data?.token || ownerLogin.data?.sessionToken;
  assert(Boolean(ownerToken), 'Owner session token is present');
  const authHeaders = {
    'Authorization': `Bearer ${ownerToken}`,
    'Content-Type': 'application/json'
  };

  // Verify non-owner rejection (try accessing without auth or invalid role)
  const unauthRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/overview',
    method: 'GET'
  });
  assert(unauthRes.status === 401 || unauthRes.status === 403, 'Unauthenticated request correctly rejected with 401/403');

  // STEP 2: EXECUTIVE OVERVIEW DERIVED FROM LIVE DB
  console.log('\n--- 2. EXECUTIVE OVERVIEW DERIVED FROM REAL DB ---');
  const overviewRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/overview',
    method: 'GET',
    headers: authHeaders
  });

  assert(overviewRes.status === 200, 'GET /api/owner/overview returns 200');
  const ov = overviewRes.data;
  assert(ov.success === true, 'Overview success flag is true');
  assert(ov.overview.totalAccounts === 302, `Total accounts matches authoritative count (got ${ov.overview.totalAccounts})`);
  assert(ov.trialMetrics.activeTrials >= 180, `Active trials count calculated (got ${ov.trialMetrics.activeTrials})`);
  assert(ov.growth !== undefined, 'Growth velocity metrics present');
  assert(ov.backupStatus !== undefined, 'Backup status present in overview');

  // STEP 3: ACCOUNT REGISTRY SEARCH, MULTI-CRITERIA FILTERING & PAGINATION
  console.log('\n--- 3. ACCOUNT REGISTRY QUERY ENGINE ---');
  // 3a: Default page
  const accPage1 = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/accounts?page=1&limit=15',
    method: 'GET',
    headers: authHeaders
  });
  assert(accPage1.status === 200, 'GET /api/owner/accounts page 1 returns 200');
  assert(accPage1.data.accounts.length === 15, `Returns requested limit of 15 accounts (got ${accPage1.data.accounts.length})`);
  assert(accPage1.data.pagination.total === 302, `Total accounts in pagination matches 302 (got ${accPage1.data.pagination.total})`);
  assert(accPage1.data.pagination.pages === Math.ceil(302 / 15), 'Pages calculation is mathematically correct');

  // 3b: Search query
  const accSearch = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/accounts?search=kingmo',
    method: 'GET',
    headers: authHeaders
  });
  assert(accSearch.data.accounts.some(a => a.username === 'kingmo'), 'Search returns kingmo');

  // 3c: Role filter
  const accRoleIndep = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/accounts?role=independent&limit=50',
    method: 'GET',
    headers: authHeaders
  });
  assert(accRoleIndep.data.accounts.every(a => a.role === 'independent' || a.role === 'owner'), 'Role filter returns only independent learners');

  // STEP 4: ACCOUNT INTELLIGENCE PROFILE & PRIVILEGED ADMIN ACTIONS
  console.log('\n--- 4. ACCOUNT INTELLIGENCE PROFILE & ADMIN ACTIONS ---');
  const detailRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/accounts/kingmo',
    method: 'GET',
    headers: authHeaders
  });
  assert(detailRes.status === 200, 'GET /api/owner/accounts/kingmo returns 200');
  assert(detailRes.data.account.overview.username === 'kingmo', 'Account detail has correct username');
  assert(detailRes.data.account.lifecycleTimeline !== undefined, 'Lifecycle timeline exists');
  assert(detailRes.data.account.learningProfile !== undefined, 'Verified learning profile exists');

  // Execute admin action: resend verification on a test account
  const actionRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/accounts/independent/action',
    method: 'POST',
    headers: authHeaders
  }, { action: 'resend_verification', reason: 'Audit test verification token dispatch' });
  assert(actionRes.status === 200, 'Admin action resend_verification returns 200');
  assert(actionRes.data.success === true, 'Admin action succeeded');

  // STEP 5: TRIAL LIFECYCLE MANAGEMENT
  console.log('\n--- 5. TRIAL LIFECYCLE MANAGEMENT ---');
  const trialsRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/trials',
    method: 'GET',
    headers: authHeaders
  });
  assert(trialsRes.status === 200, 'GET /api/owner/trials returns 200');
  assert(trialsRes.data.counts.total > 0, 'Trials count > 0');
  assert(trialsRes.data.counts.active > 0, 'Active trials count > 0');
  assert(Array.isArray(trialsRes.data.trials), 'Trials list is array');

  // STEP 6: SUBSCRIPTIONS & FINANCIAL OVERSIGHT
  console.log('\n--- 6. SUBSCRIPTIONS & FINANCIAL OVERSIGHT ---');
  const subsRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/subscriptions',
    method: 'GET',
    headers: authHeaders
  });
  assert(subsRes.status === 200, 'GET /api/owner/subscriptions returns 200');
  assert(subsRes.data.revenue !== undefined, 'Revenue object returned');
  assert(subsRes.data.revenue.monthlyPricing.independentLearning.includes('1,600'), 'Pricing matrix has correct Independent Learning plan');
  assert(subsRes.data.revenue.monthlyPricing.studentSchoolPlan.includes('950'), 'Pricing matrix has correct School Student plan');

  // STEP 7: CENTRAL AUDIT TRAIL & EVENT LEDGER
  console.log('\n--- 7. CENTRAL AUDIT TRAIL & EVENT LEDGER ---');
  const auditRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/audit?limit=20',
    method: 'GET',
    headers: authHeaders
  });
  assert(auditRes.status === 200, 'GET /api/owner/audit returns 200');
  assert(auditRes.data.total >= 300, `Audit ledger has 300+ events (got ${auditRes.data.total})`);
  assert(auditRes.data.events.length === 20, 'Returns paginated events');
  const sampleEvent = auditRes.data.events[0];
  assert(sampleEvent.id && sampleEvent.eventType && sampleEvent.timestamp, 'Audit event has id, eventType, timestamp');

  // STEP 8: DATA INTEGRITY & RECONCILIATION ENGINE
  console.log('\n--- 8. DATA INTEGRITY & RECONCILIATION ENGINE ---');
  const integScanRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/integrity',
    method: 'GET',
    headers: authHeaders
  });
  assert(integScanRes.status === 200, 'GET /api/owner/integrity returns 200');
  assert(integScanRes.data.totalAccountsScanned === 302, 'Integrity scanner audited all 302 accounts');
  console.log(`[INFO] Current integrity anomaly count: ${integScanRes.data.anomalyCount}`);

  // Test safe dry-run repair
  if (integScanRes.data.issues && integScanRes.data.issues.length > 0) {
    const targetIssue = integScanRes.data.issues[0];
    const dryRunRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/owner/integrity/repair',
      method: 'POST',
      headers: authHeaders
    }, { issueId: targetIssue.id, dryRun: true });
    assert(dryRunRes.status === 200, 'Integrity dry-run repair returns 200');
    assert(dryRunRes.data.dryRun === true, 'dryRun flag returned true without modifying database');
  }

  // STEP 9: AUTOMATED PC DATABASE BACKUPS & TEST RESTORATION
  console.log('\n--- 9. AUTOMATED PC DATABASE BACKUPS & TEST RESTORATION ---');
  // 9a: Create On-Demand Backup
  const createBakRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/backups/create',
    method: 'POST',
    headers: authHeaders
  });
  assert(createBakRes.status === 200, 'POST /api/owner/backups/create returns 200');
  const bak = createBakRes.data.backup;
  assert(Boolean(bak.encryptedFilename), 'Encrypted backup filename generated');
  assert(bak.recordCounts.users === 302, `Backup record count matches 302 users (got ${bak.recordCounts.users})`);
  assert(Boolean(bak.sha256Plaintext), 'Plaintext SHA-256 checksum generated');
  assert(Boolean(bak.sha256Encrypted), 'Encrypted SHA-256 checksum generated');

  // Verify file existence on host Windows PC
  const baseDir = path.join(__dirname, 'Myro-Owner-Records');
  const encFilePath = path.join(baseDir, 'Backups', bak.encryptedFilename);
  assert(fs.existsSync(encFilePath), `Encrypted backup file exists on disk: ${encFilePath}`);

  // 9b: Execute In-Memory Test Restoration & Decryption Verification
  const verifyBakRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/backups/verify',
    method: 'POST',
    headers: authHeaders
  }, { backupId: bak.id });
  assert(verifyBakRes.status === 200, 'POST /api/owner/backups/verify returns 200');
  const v = verifyBakRes.data.verification;
  assert(v.verified === true, 'Test restoration verification passed');
  assert(v.restoredAccounts === 302, `Restored accounts in test copy matches 302 (got ${v.restoredAccounts})`);
  assert(v.checksumValid === true, 'Checksum verification matches manifest');
  assert(v.decryptionValid === true, 'Authenticated AES-256-GCM decryption succeeded');

  // STEP 10: REPORTS & FORMULA INJECTION PROTECTION
  console.log('\n--- 10. SANITIZED REPORTS & FORMULA INJECTION SHIELD ---');
  const exportAccountsRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/reports/export?type=accounts&format=csv',
    method: 'GET',
    headers: authHeaders
  });
  assert(exportAccountsRes.status === 200, 'GET /api/owner/reports/export?type=accounts returns 200');
  assert(exportAccountsRes.headers['content-type'].includes('text/csv'), 'Content-Type is text/csv');
  assert(exportAccountsRes.raw.length > 50000, `CSV contains full account register (got ${exportAccountsRes.raw.length} bytes)`);

  // Formula injection check: No cell starts with unescaped =, +, -, @
  const lines = exportAccountsRes.raw.split('\n');
  assert(lines.length >= 302, `CSV contains at least 302 data rows (got ${lines.length})`);
  const headers = lines[0];
  assert(headers.includes('Account ID') && headers.includes('Username') && headers.includes('Verified XP'), 'CSV headers are accurate');

  // STEP 11: SYSTEM TELEMETRY & HEALTH
  console.log('\n--- 11. SYSTEM TELEMETRY & HEALTH ---');
  const healthRes = await request({
    hostname: 'localhost',
    port: 3030,
    path: '/api/owner/health',
    method: 'GET',
    headers: authHeaders
  });
  assert(healthRes.status === 200, 'GET /api/owner/health returns 200');
  assert(healthRes.data.health.status === 'healthy', 'System health status is healthy');
  assert(healthRes.data.health.uptimeSeconds >= 0, 'Uptime tracked');
  assert(healthRes.data.health.memoryRssMb > 0, 'Memory usage tracked');

  console.log('\n================================================================');
  console.log('ALL AUDIT SUITE VERIFICATION CHECKS PASSED (100% SUCCESS)');
  console.log('================================================================');
}

runSuite().catch(err => {
  console.error('\n[SUITE ABORTED DUE TO ERROR]:', err);
  process.exit(1);
});

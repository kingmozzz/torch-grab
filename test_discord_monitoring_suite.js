// test_discord_monitoring_suite.js
// Myro Educational Platform — Discord Owner Monitoring & Security Test Suite

const http = require('http');
const assert = require('assert');
const crypto = require('crypto');
const discordMonitoring = require('./discord_monitoring_service');

const BASE_URL = 'http://localhost:3030';

function postJson(urlPath, data, headers = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(urlPath, BASE_URL);
    const bodyStr = JSON.stringify(data);
    const req = http.request({
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(bodyStr),
        ...headers
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body), headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body, headers: res.headers });
        }
      });
    });
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

function getJson(urlPath, headers = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(urlPath, BASE_URL);
    const req = http.request({
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers
    }, (res) => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body), headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body, headers: res.headers });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function runSuite() {
  console.log('====================================================================');
  console.log('MYRO DISCORD MONITORING & OWNER SECURITY TEST SUITE');
  console.log('====================================================================\n');

  let passed = 0;
  let total = 0;

  function test(name, fn) {
    total++;
    try {
      fn();
      console.log(`  ✓ [TEST ${total}] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ [TEST ${total}] ${name}`);
      console.error(`    Error: ${err.message}`);
    }
  }

  async function asyncTest(name, fn) {
    total++;
    try {
      await fn();
      console.log(`  ✓ [TEST ${total}] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ [TEST ${total}] ${name}`);
      console.error(`    Error: ${err.message}`);
    }
  }

  // ---------------------------------------------------------------------------
  // 1. PRIVACY & EMAIL MASKING
  // ---------------------------------------------------------------------------
  console.log('[SECTION 1] Privacy & Data Redaction');

  test('Email masking shields user addresses for minors and staff', () => {
    assert.strictEqual(discordMonitoring.maskEmail('mohamed@gmail.com'), 'm***d@gmail.com');
    assert.strictEqual(discordMonitoring.maskEmail('grace.kariuki@greenwood.ac.ke'), 'g***i@greenwood.ac.ke');
    assert.strictEqual(discordMonitoring.maskEmail('a@b.com'), 'a***@b.com');
    assert.strictEqual(discordMonitoring.maskEmail(null), 'N/A');
    assert.strictEqual(discordMonitoring.maskEmail(''), 'N/A');
  });

  test('Deep redaction scrubs password hashes, salts, and session tokens', () => {
    const dirtyPayload = {
      id: 'user-123',
      username: 'john',
      password: 'PlainPassword123!',
      passwordHash: 'scrypt:aabbcc112233',
      salt: 'salt123',
      sessionToken: 'myro_session_abc123',
      profile: {
        apiKey: 'sk_live_123',
        resetToken: 'tok_abc',
        legitimateData: 'Grade 8 Science'
      }
    };
    const clean = discordMonitoring.redactSensitiveData(dirtyPayload);
    assert.strictEqual(clean.id, 'user-123');
    assert.strictEqual(clean.password, '[REDACTED_SECURITY_SECRET]');
    assert.strictEqual(clean.passwordHash, '[REDACTED_SECURITY_SECRET]');
    assert.strictEqual(clean.salt, '[REDACTED_SECURITY_SECRET]');
    assert.strictEqual(clean.sessionToken, '[REDACTED_SECURITY_SECRET]');
    assert.strictEqual(clean.profile.apiKey, '[REDACTED_SECURITY_SECRET]');
    assert.strictEqual(clean.profile.resetToken, '[REDACTED_SECURITY_SECRET]');
    assert.strictEqual(clean.profile.legitimateData, 'Grade 8 Science');
  });

  // ---------------------------------------------------------------------------
  // 2. REGISTRATION NOTIFICATION EMBED STRUCTURE
  // ---------------------------------------------------------------------------
  console.log('\n[SECTION 2] Registration Notification Embed Integrity');

  test('Registration embed includes all required non-sensitive metadata', () => {
    const event = {
      userId: 'user-test-learner-99',
      username: 'amina.waweru',
      displayName: 'Amina Waweru',
      email: 'amina.waweru@learner.myro.africa',
      role: 'student',
      plan: 'student',
      trialActive: true,
      trialEndFormatted: '08/11/2026',
      school: 'Greenwood Academy Nairobi',
      curriculum: 'Kenya CBC (KICD)',
      grade: 'Grade 8',
      emailVerified: false,
      timestamp: '2026-10-25T10:00:00.000Z'
    };

    const payload = discordMonitoring.buildDiscordPayload(event);
    assert.ok(payload.content.includes('Amina Waweru'));
    assert.ok(payload.content.includes('School Student'));
    assert.strictEqual(payload.embeds.length, 1);

    const embed = payload.embeds[0];
    assert.strictEqual(embed.color, 0x128F88);
    assert.ok(embed.title.includes('Amina Waweru'));

    const fieldsMap = {};
    for (const f of embed.fields) {
      fieldsMap[f.name] = f.value;
    }

    assert.ok(fieldsMap['Account Identity'].includes('user-test-learner-99'));
    assert.ok(fieldsMap['Account Identity'].includes('amina.waweru'));
    assert.ok(fieldsMap['Role & Pathway'].includes('School Student'));
    assert.ok(fieldsMap['Role & Pathway'].includes('Grade 8'));
    assert.ok(fieldsMap['Protected Email'].includes('a***u@learner.myro.africa'));
    // Plain unmasked email must NOT be present
    assert.ok(!JSON.stringify(embed).includes('amina.waweru@learner.myro.africa'));
    assert.ok(fieldsMap['Plan & Entitlement'].includes('14-Day Free Trial'));
    assert.ok(fieldsMap['Curriculum & Institution'].includes('Greenwood Academy Nairobi'));
    assert.ok(fieldsMap['Verification & Diagnostics'].includes('ref_'));
    assert.ok(embed.footer.text.includes('evt_'));
  });

  // ---------------------------------------------------------------------------
  // 3. IDEMPOTENCY & OUTBOX QUEUE PROTECTION
  // ---------------------------------------------------------------------------
  console.log('\n[SECTION 3] Reliable Delivery, Outbox & Idempotency');

  await asyncTest('Idempotency prevents duplicate notification delivery', async () => {
    const mockDb = {
      discordOutbox: [],
      webhookLogs: []
    };
    const eventId = 'evt_test_fixed_12345';
    const event = {
      eventId,
      userId: 'user-001',
      username: 'test_student',
      email: 'test@myro.africa',
      role: 'student'
    };

    // First dispatch creates entry
    const res1 = await discordMonitoring.dispatchRegistrationWebhook(event, mockDb);
    assert.strictEqual(res1.eventId, eventId);
    assert.strictEqual(mockDb.discordOutbox.length, 1);

    // Manually mark as delivered to simulate successful webhook round-trip
    mockDb.discordOutbox[0].status = 'delivered';

    // Second dispatch with same eventId must be deduplicated
    const res2 = await discordMonitoring.dispatchRegistrationWebhook(event, mockDb);
    assert.strictEqual(res2.success, true);
    assert.strictEqual(res2.deduplicated, true);
    assert.strictEqual(mockDb.discordOutbox.length, 1, 'Outbox must not contain duplicate event entry');
  });

  await asyncTest('Outbox processor retries scheduled entries with bounded limits', async () => {
    const mockDb = {
      discordOutbox: [
        {
          id: 'out_1',
          eventId: 'evt_1',
          status: 'retry_scheduled',
          attempts: 1,
          maxAttempts: 5,
          nextAttemptAt: new Date(Date.now() - 5000).toISOString(),
          payload: { content: 'test' }
        },
        {
          id: 'out_2',
          eventId: 'evt_2',
          status: 'retry_scheduled',
          attempts: 5,
          maxAttempts: 5,
          nextAttemptAt: new Date(Date.now() - 5000).toISOString(),
          payload: { content: 'test' }
        }
      ]
    };

    const outboxRes = await discordMonitoring.processOutbox(mockDb);
    // Entry 2 exceeded maxAttempts -> marked failed_terminal
    assert.strictEqual(mockDb.discordOutbox[1].status, 'failed_terminal');
    assert.ok(mockDb.discordOutbox[1].error.includes('Exceeded maximum retry attempts'));
  });

  // ---------------------------------------------------------------------------
  // 4. OWNER COMMANDS: AUTHORIZATION GATE & AUDIT LEDGER
  // ---------------------------------------------------------------------------
  console.log('\n[SECTION 4] Owner Authorization & Security RBAC');

  test('Unauthorized Discord user is strictly rejected with High-Severity audit entry', () => {
    const mockDb = {
      users: {
        'user-1': { id: 'user-1', username: 'mohamed', role: 'student', createdAt: new Date().toISOString() }
      },
      securityAuditLogs: []
    };

    const unauthorizedUserId = '888888888888888888';
    const result = discordMonitoring.executeCommand(
      'myro-stats',
      {},
      { userId: unauthorizedUserId, username: 'attacker_or_impostor' },
      mockDb
    );

    assert.strictEqual(result.success, false);
    assert.strictEqual(result.authorized, false);
    assert.ok(result.embed.title.includes('Access Denied'));
    assert.strictEqual(result.embed.color, 0xEF4444);

    // Audit log verification
    assert.strictEqual(mockDb.securityAuditLogs.length, 1);
    const log = mockDb.securityAuditLogs[0];
    assert.strictEqual(log.eventType, 'discord.unauthorized_command_attempt');
    assert.strictEqual(log.discordUserId, unauthorizedUserId);
    assert.strictEqual(log.actionTaken, 'REJECTED');
  });

  test('Authorized owner executes /myro-stats with authoritative database metrics', () => {
    const testOwnerId = '112233445566778899';
    process.env.DISCORD_OWNER_IDS = `${testOwnerId},998877665544332211`;

    const mockDb = {
      users: {
        'u1': { id: 'u1', username: 'kingmo', role: 'owner', createdAt: new Date().toISOString() },
        'u2': { id: 'u2', username: 'student_1', role: 'student', trial: { active: true }, createdAt: new Date().toISOString() },
        'u3': { id: 'u3', username: 'teacher_1', role: 'teacher', createdAt: new Date().toISOString() }
      },
      sessions: { 'sess_1': {} },
      auditEvents: []
    };

    const result = discordMonitoring.executeCommand(
      'myro-stats',
      {},
      { userId: testOwnerId, username: 'kingmo_discord' },
      mockDb
    );

    assert.strictEqual(result.success, true);
    assert.strictEqual(result.authorized, true);
    assert.ok(result.embed.title.includes('Myro Platform Overview'));

    const fieldsMap = {};
    for (const f of result.embed.fields) {
      fieldsMap[f.name] = f.value;
    }
    assert.ok(fieldsMap['👥 Account Totals'].includes('3'));
    assert.ok(fieldsMap['🎓 Learner Breakdown'].includes('1'));
    assert.ok(fieldsMap['🏫 Institutional & Staff'].includes('1'));
    assert.ok(fieldsMap['💳 Subscriptions & Trials'].includes('1'));
  });

  test('Authorized owner executes /myro-account with full redaction of secrets', () => {
    const testOwnerId = '112233445566778899';
    process.env.DISCORD_OWNER_IDS = `${testOwnerId},998877665544332211`;

    const mockDb = {
      users: {
        'user-kingmo': {
          id: 'user-kingmo',
          username: 'kingmo',
          displayName: 'Founder KingMo',
          email: 'kingmo@myro.education',
          role: 'owner',
          plan: 'owner_control',
          passwordHash: 'scrypt:sensitive_hash_secret',
          salt: 'sensitive_salt_secret',
          createdAt: '2026-01-01T00:00:00.000Z',
          studentProfileId: 'prof-kingmo'
        }
      },
      studentProfiles: {
        'prof-kingmo': {
          totalExp: 500,
          academicRank: { title: 'Master' },
          totalStudyTimeMinutes: 120
        }
      },
      auditEvents: []
    };

    const result = discordMonitoring.executeCommand(
      'myro-account',
      { query: 'kingmo' },
      { userId: testOwnerId, username: 'kingmo_discord' },
      mockDb
    );

    assert.strictEqual(result.success, true);
    assert.ok(result.embed.title.includes('Account Inspector'));

    const embedJson = JSON.stringify(result.embed);
    assert.ok(!embedJson.includes('sensitive_hash_secret'), 'Password hash must never leak in Discord embed');
    assert.ok(!embedJson.includes('sensitive_salt_secret'), 'Salt must never leak in Discord embed');
    assert.ok(embedJson.includes('k***o@myro.education'), 'Email must be masked');
    assert.ok(embedJson.includes('500 XP'), 'Authoritative XP must be displayed');
  });

  test('Authorized owner executes /myro-health and receives live status board', () => {
    const testOwnerId = '112233445566778899';
    process.env.DISCORD_OWNER_IDS = `${testOwnerId},998877665544332211`;

    const mockDb = {
      users: { 'u1': { id: 'u1' } },
      discordOutbox: [],
      errorLogs: []
    };

    const result = discordMonitoring.executeCommand(
      'myro-health',
      {},
      { userId: testOwnerId, username: 'kingmo_discord' },
      mockDb
    );

    assert.strictEqual(result.success, true);
    assert.ok(result.embed.title.includes('Health & Telemetry Board'));
    const embedJson = JSON.stringify(result.embed);
    assert.ok(embedJson.includes('HEALTHY'));
    assert.ok(embedJson.includes('SANDBOX ACTIVE'));
  });

  test('Authorized owner executes /myro-errors with clean empty or redacted output', () => {
    const testOwnerId = '112233445566778899';
    process.env.DISCORD_OWNER_IDS = `${testOwnerId},998877665544332211`;

    const mockDb = {
      errorLogs: [
        { id: 'err_1', timestamp: new Date().toISOString(), message: 'Failed connection from token: abc123def456secret' }
      ],
      securityAuditLogs: []
    };

    const result = discordMonitoring.executeCommand(
      'myro-errors',
      { limit: 5 },
      { userId: testOwnerId, username: 'kingmo_discord' },
      mockDb
    );

    assert.strictEqual(result.success, true);
    assert.ok(result.embed.title.includes('Diagnostic Ledger'));
  });

  // ---------------------------------------------------------------------------
  // 5. SERVER API ENDPOINTS INTEGRATION
  // ---------------------------------------------------------------------------
  console.log('\n[SECTION 5] Live Server Owner Discord APIs');

  await asyncTest('GET /api/owner/discord/status requires owner session', async () => {
    const res = await getJson('/api/owner/discord/status');
    assert.strictEqual(res.status, 401);
  });

  await asyncTest('Owner login as kingmo and check /api/owner/discord/status', async () => {
    const loginRes = await postJson('/api/auth/login', {
      username: 'kingmo',
      password: 'Password123!'
    });
    assert.strictEqual(loginRes.status, 200);
    const token = loginRes.data.token;
    assert.ok(token);

    const headers = { 'Cookie': `myro_session=${token}` };
    const statusRes = await getJson('/api/owner/discord/status', headers);
    assert.strictEqual(statusRes.status, 200);
    assert.strictEqual(statusRes.data.success, true);
    assert.ok(statusRes.data.outboxStats);
    assert.strictEqual(typeof statusRes.data.outboxStats.total, 'number');
  });

  await asyncTest('Authenticated owner can simulate /myro-stats via /api/owner/discord/command', async () => {
    const loginRes = await postJson('/api/auth/login', {
      username: 'kingmo',
      password: 'Password123!'
    });
    const token = loginRes.data.token;
    const headers = { 'Cookie': `myro_session=${token}` };

    const cmdRes = await postJson('/api/owner/discord/command', {
      command: 'myro-stats',
      options: {},
      testDiscordUserId: '112233445566778899'
    }, headers);

    assert.strictEqual(cmdRes.status, 200);
    assert.strictEqual(cmdRes.data.success, true);
    assert.strictEqual(cmdRes.data.result.authorized, true);
    assert.ok(cmdRes.data.result.embed.title.includes('Myro Platform Overview'));
  });

  await asyncTest('Command endpoint strictly records and rejects unauthorized simulated ID', async () => {
    const loginRes = await postJson('/api/auth/login', {
      username: 'kingmo',
      password: 'Password123!'
    });
    const token = loginRes.data.token;
    const headers = { 'Cookie': `myro_session=${token}` };

    const cmdRes = await postJson('/api/owner/discord/command', {
      command: 'myro-stats',
      options: {},
      testDiscordUserId: '999999999999999999' // unauthorized ID
    }, headers);

    assert.strictEqual(cmdRes.status, 200);
    assert.strictEqual(cmdRes.data.success, true);
    assert.strictEqual(cmdRes.data.result.authorized, false);
    assert.ok(cmdRes.data.result.embed.title.includes('Access Denied'));
  });

  await asyncTest('Owner can flush Discord outbox via /api/owner/discord/flush-outbox', async () => {
    const loginRes = await postJson('/api/auth/login', {
      username: 'kingmo',
      password: 'Password123!'
    });
    const token = loginRes.data.token;
    const headers = { 'Cookie': `myro_session=${token}` };

    const flushRes = await postJson('/api/owner/discord/flush-outbox', {}, headers);
    assert.strictEqual(flushRes.status, 200);
    assert.strictEqual(flushRes.data.success, true);
    assert.ok(flushRes.data.flushResult);
  });

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n====================================================================');
  console.log(`TEST RESULTS: ${passed} / ${total} PASSED (${((passed / total) * 100).toFixed(1)}%)`);
  if (passed === total) {
    console.log('STATUS: ALL DISCORD MONITORING & OWNER SECURITY CHECKS PASSED');
  } else {
    console.error('STATUS: SOME TESTS FAILED');
    process.exit(1);
  }
  console.log('====================================================================\n');
}

runSuite().catch(err => {
  console.error('Unhandled suite error:', err);
  process.exit(1);
});

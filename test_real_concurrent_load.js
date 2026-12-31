/**
 * Myro Educational Platform — Genuine Concurrent Multi-Stage HTTP Load Test
 *
 * Exercises live http://localhost:3030 across progressive concurrency stages:
 *   10, 50, 100, 250, 500, and 1,000 simultaneous virtual students.
 *
 * Each virtual student executes a real 4-request end-to-end learning lifecycle:
 *   1. POST /api/learning/start-daily-session (question gen + SQLite session freeze + sanitization)
 *   2. POST /api/learning/save-session-progress (mid-quiz autosave)
 *   3. POST /api/learning/complete-daily-session (server grading + atomic 24h lock + atomic XP + SQLite batch history)
 *   4. Simultaneous duplicate POST /api/learning/complete-daily-session (verifies 0 duplicate XP under contention)
 *
 * Cleans up all synthetic load-test student rows from SQLite after measuring & verifying integrity.
 */

'use strict';

const http = require('http');
const assessmentDb = require('./assessment_db');
const dailyActivityService = require('./daily_activity_service');
const serverMod = require('./server');

const maxSocketsArg = process.argv.includes('--pooled') ? 150 : 1024;
const agent = new http.Agent({ keepAlive: true, maxSockets: maxSocketsArg });

function httpPost(path, token, body) {
  return new Promise((resolve) => {
    const start = performance.now();
    const payload = JSON.stringify(body);
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path,
      method: 'POST',
      agent,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Content-Length': Buffer.byteLength(payload)
      }
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        const ms = performance.now() - start;
        let parsed = null;
        try { parsed = JSON.parse(data); } catch (_) {}
        resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, ms, data: parsed, error: null });
      });
    });
    req.on('timeout', () => {
      req.destroy();
      resolve({ ok: false, status: 0, ms: performance.now() - start, data: null, error: 'TIMEOUT' });
    });
    req.on('error', (err) => {
      resolve({ ok: false, status: 0, ms: performance.now() - start, data: null, error: err.code || err.message });
    });
    req.write(payload);
    req.end();
  });
}

function httpGet(path, token) {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path,
      method: 'GET',
      agent,
      headers: { 'Authorization': `Bearer ${token}` }
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(data); } catch (_) {}
        resolve({ status: res.statusCode, data: parsed });
      });
    });
    req.on('error', () => resolve({ status: 0, data: null }));
    req.end();
  });
}

function pct(sorted, p) {
  if (!sorted.length) return 0;
  return Number(sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))].toFixed(2));
}

async function runStage(concurrency, stageId) {
  const createdStudentIds = [];
  const latencies = [];
  let totalRequests = 0;
  let successRequests = 0;
  let failedRequests = 0;
  let duplicateXpErrors = 0;
  let duplicateQuestionSessions = 0;
  const errorCodes = {};

  const stageStart = performance.now();

  const tasks = [];
  for (let i = 0; i < concurrency; i++) {
    const sid = `load-s${concurrency}-${stageId}-${i}`;
    createdStudentIds.push(sid);
    const token = serverMod.createSignedSessionToken({
      userId: `u-${sid}`,
      username: sid,
      role: 'student',
      studentProfileId: sid,
      grade: 'Grade 8'
    });

    tasks.push((async () => {
      // 1. Start Daily Session (all hitting same subject: Mathematics!)
      const rStart = await httpPost('/api/learning/start-daily-session', token, { subjectId: 'Mathematics', count: 3 });
      totalRequests++;
      latencies.push(rStart.ms);
      if (!rStart.ok || !rStart.data?.sessionId) {
        failedRequests++;
        const k = rStart.error || `HTTP_${rStart.status}`;
        errorCodes[k] = (errorCodes[k] || 0) + 1;
        return;
      }
      successRequests++;

      const qs = rStart.data.questions || [];
      const uniquePrompts = new Set(qs.map(q => q.prompt));
      if (uniquePrompts.size !== qs.length) duplicateQuestionSessions++;

      const sessId = rStart.data.sessionId;
      const ansMap = {};
      qs.forEach((q, idx) => { ansMap[q.id] = (Array.isArray(q.options) && q.options[0]) ? q.options[0] : '10'; });

      // 2. Autosave progress
      const rSave = await httpPost('/api/learning/save-session-progress', token, { sessionId: sessId, answers: ansMap, currentIndex: qs.length });
      totalRequests++;
      latencies.push(rSave.ms);
      if (rSave.ok) successRequests++; else {
        failedRequests++;
        const k = rSave.error || `HTTP_${rSave.status}`;
        errorCodes[k] = (errorCodes[k] || 0) + 1;
      }

      // 3 & 4. Simultaneous double-click submit (race test!)
      const [rSub1, rSub2] = await Promise.all([
        httpPost('/api/learning/complete-daily-session', token, { sessionId: sessId, subjectId: 'Mathematics', answers: ansMap }),
        httpPost('/api/learning/complete-daily-session', token, { sessionId: sessId, subjectId: 'Mathematics', answers: ansMap })
      ]);

      for (const rSub of [rSub1, rSub2]) {
        totalRequests++;
        latencies.push(rSub.ms);
        if (rSub.ok) successRequests++; else {
          failedRequests++;
          const k = rSub.error || `HTTP_${rSub.status}`;
          errorCodes[k] = (errorCodes[k] || 0) + 1;
        }
      }

      // Verify zero duplicate XP on double-submit
      const bothAwarded = (rSub1.data?.xpEarned > 0) && (rSub2.data?.xpEarned > 0);
      if (bothAwarded) duplicateXpErrors++;
    })());
  }

  await Promise.all(tasks);
  const elapsedSec = (performance.now() - stageStart) / 1000;
  latencies.sort((a, b) => a - b);
  const avgMs = latencies.length ? Number((latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(2)) : 0;

  // Verify DB integrity + history row accuracy for sample of students, then clean up stage test records
  let historyRecordedCorrectly = 0;
  const sampleSize = Math.min(20, createdStudentIds.length);
  for (let i = 0; i < sampleSize; i++) {
    if (assessmentDb.countStudentHistory(createdStudentIds[i], 'mathematics') === 3) {
      historyRecordedCorrectly++;
    }
  }

  // Clean up synthetic load-test rows inside single transaction
  assessmentDb.runTransaction(() => {
    for (const sid of createdStudentIds) {
      assessmentDb.purgeStudentHistoryForTesting(sid);
      assessmentDb.deleteSessionsForTesting(sid);
      assessmentDb.deleteXpLedgerForTesting(sid);
      dailyActivityService.removeLockForTesting(null, sid, 'Mathematics');
    }
  });

  return {
    concurrency,
    totalRequests,
    successRequests,
    failedRequests,
    successRatePct: Number(((successRequests / Math.max(1, totalRequests)) * 100).toFixed(2)),
    elapsedSec: Number(elapsedSec.toFixed(2)),
    throughputReqPerSec: Number((totalRequests / Math.max(0.001, elapsedSec)).toFixed(1)),
    latencyMs: {
      min: Number((latencies[0] || 0).toFixed(2)),
      avg: avgMs,
      p50: pct(latencies, 50),
      p95: pct(latencies, 95),
      p99: pct(latencies, 99),
      max: Number((latencies[latencies.length - 1] || 0).toFixed(2))
    },
    duplicateXpErrors,
    duplicateQuestionSessions,
    historySampleAccuracy: `${historyRecordedCorrectly}/${sampleSize}`,
    errorCodes
  };
}

async function main() {
  console.log('=========================================================================');
  console.log('⚡ MYRO GENUINE CONCURRENT HTTP LOAD TEST (10 -> 1,000 SIMULTANEOUS USERS)');
  console.log('=========================================================================\n');

  const ownerTok = serverMod.createSignedSessionToken({ userId: 'user-kingmo', username: 'kingmo', role: 'owner' });
  const preHealth = await httpGet('/api/admin/monitoring-report?windowHours=1', ownerTok);
  const preMem = preHealth.data?.report?.runtimeMetrics || {};
  console.log(`Server Pre-Load Memory: RSS=${preMem.rssMB} MB | Heap=${preMem.heapUsedMB} MB\n`);

  const stages = [10, 50, 100, 250, 500, 1000];
  const results = [];
  const stageId = Date.now();

  for (const n of stages) {
    process.stdout.write(`Running stage: ${n} simultaneous students (${n * 4} HTTP requests)... `);
    const res = await runStage(n, stageId);
    results.push(res);
    console.log(
      `Done in ${res.elapsedSec}s | Success: ${res.successRequests}/${res.totalRequests} (${res.successRatePct}%) | ` +
      `RPS: ${res.throughputReqPerSec} | P50: ${res.latencyMs.p50}ms | P95: ${res.latencyMs.p95}ms | P99: ${res.latencyMs.p99}ms | ` +
      `DupXP: ${res.duplicateXpErrors} | HistSample: ${res.historySampleAccuracy}`
    );
    if (Object.keys(res.errorCodes).length > 0) {
      console.log('   Errors:', res.errorCodes);
    }
  }

  const postHealth = await httpGet('/api/admin/monitoring-report?windowHours=1', ownerTok);
  const postMem = postHealth.data?.report?.runtimeMetrics || {};
  const dbIntegrity = assessmentDb.verifyIntegrity();

  console.log('\n=========================================================================');
  console.log(`Server Post-Load Memory: RSS=${postMem.rssMB} MB | Heap=${postMem.heapUsedMB} MB`);
  console.log(`SQLite Post-Load Integrity: quick_check=${dbIntegrity.quickCheck} | journal=${dbIntegrity.journalMode}`);
  console.log('=========================================================================');

  agent.destroy();

  const totalFailed = results.reduce((acc, r) => acc + r.failedRequests, 0);
  const totalDupXp = results.reduce((acc, r) => acc + r.duplicateXpErrors, 0);
  const totalDupQ = results.reduce((acc, r) => acc + r.duplicateQuestionSessions, 0);
  if (totalFailed > 0 || totalDupXp > 0 || totalDupQ > 0 || !dbIntegrity.ok) {
    console.error(`LOAD TEST DETECTED ISSUES: failed=${totalFailed}, dupXP=${totalDupXp}, dupQ=${totalDupQ}, dbOk=${dbIntegrity.ok}`);
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal load test error:', err);
  process.exit(1);
});

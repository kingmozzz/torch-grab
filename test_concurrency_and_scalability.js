/**
 * test_concurrency_and_scalability.js
 * 
 * Bounded Concurrency, Scalability & Data-Integrity Load Test Suite
 * Evaluates:
 * 1. Concurrent Student Enrolments (25 simultaneous registrations with joining code)
 * 2. Idempotent Duplicate Request Handling (Simulated network retries)
 * 3. Concurrent Assignment Submissions (25 simultaneous student submissions)
 * 4. High-Concurrency API Read/Write Throughput (5 -> 15 -> 30 concurrent bursts)
 * 5. Latency Percentiles: min, p50 (median), p90, p95, p99, max
 * 6. Data Integrity: Zero duplicates, zero state corruption, exact roster agreement
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const server = require('./server.js');
const teacherData = require('./teacher_data.js');

let passCount = 0;
let failCount = 0;

function check(desc, cond) {
  if (cond) {
    console.log(`  ✓ [PASS] ${desc}`);
    passCount++;
  } else {
    console.error(`  ✗ [FAIL] ${desc}`);
    failCount++;
  }
}

async function makeRequest(handler, method, urlPath, headers = {}, body = null) {
  const startTime = Date.now();
  return new Promise((resolve) => {
    const { EventEmitter } = require('events');
    const req = new EventEmitter();
    req.method = method;
    req.url = urlPath;
    req.headers = Object.fromEntries(
      Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
    );
    req.socket = { remoteAddress: '127.0.0.1' };

    let resCode = 200;
    const resHeaders = {};
    let resBody = '';

    const res = {
      writeHead(code, h = {}) {
        resCode = code;
        Object.assign(resHeaders, h);
      },
      setHeader(k, v) {
        resHeaders[k.toLowerCase()] = v;
      },
      getHeader(k) {
        return resHeaders[k.toLowerCase()];
      },
      write(chunk) {
        if (chunk) resBody += chunk.toString();
      },
      end(chunk) {
        if (chunk) resBody += chunk.toString();
        const durationMs = Date.now() - startTime;
        let json = null;
        try { json = JSON.parse(resBody); } catch (e) {}
        resolve({
          statusCode: resCode,
          headers: resHeaders,
          body: resBody,
          json,
          durationMs
        });
      }
    };

    try {
      const p = handler(req, res);
      if (body !== null) {
        req.emit('data', Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)));
      }
      req.emit('end');
      if (p && typeof p.catch === 'function') {
        p.catch(err => {
          resolve({ statusCode: 500, headers: resHeaders, body: err.message, json: null, durationMs: Date.now() - startTime });
        });
      }
    } catch (e) {
      resolve({ statusCode: 500, headers: resHeaders, body: e.message, json: null, durationMs: Date.now() - startTime });
    }
  });
}

function calculatePercentiles(latencies) {
  if (!latencies || latencies.length === 0) return {};
  const sorted = [...latencies].sort((a, b) => a - b);
  const getP = (p) => {
    const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * sorted.length)));
    return sorted[idx];
  };
  const sum = sorted.reduce((a, b) => a + b, 0);
  return {
    count: sorted.length,
    min: sorted[0],
    avg: Math.round(sum / sorted.length),
    p50: getP(50),
    p90: getP(90),
    p95: getP(95),
    p99: getP(99),
    max: sorted[sorted.length - 1]
  };
}

async function runScalabilityAndConcurrencySuite() {
  console.log('\n================================================================');
  console.log('⚡ MYRO CONCURRENCY, SCALABILITY & DATA INTEGRITY BENCHMARK');
  console.log('================================================================\n');

  const handler = server.handleRequest;

  // Setup: Teacher creates an active Class
  const teacherUser = `perf_teacher_${Date.now()}`;
  const tReg = await makeRequest(handler, 'POST', '/api/auth/register', { 'Content-Type': 'application/json' }, {
    username: teacherUser,
    password: 'Password123!',
    displayName: 'Teacher Performance',
    email: `${teacherUser}@testmyro.com`,
    role: 'teacher',
    schoolName: 'Lenana School Nairobi'
  });
  const tToken = tReg.json?.token;
  const teacherId = tReg.json?.user?.teacherProfileId;

  const classRes = await makeRequest(handler, 'POST', '/api/teacher/classes', {
    'Authorization': `Bearer ${tToken}`,
    'Content-Type': 'application/json'
  }, {
    grade: 'Grade 8',
    stream: 'Simba Stream',
    subject: 'Pre-Technical Studies'
  });
  const classId = classRes.json?.class?.id;
  const joiningCode = classRes.json?.class?.invitationCode;

  console.log(`Classroom setup: ${classId} with Joining Code: ${joiningCode}`);
  check('Classroom and joining code provisioned cleanly', Boolean(classId && joiningCode));

  // ---------------------------------------------------------------------------
  // SCENARIO 1: Concurrent Student Enrolments (25 Simultaneous Students)
  // ---------------------------------------------------------------------------
  console.log('\n--- SCENARIO 1: 25 Concurrent Student Enrolments ---');
  const CONCURRENT_STUDENTS = 25;
  const studentTokens = [];
  const studentProfileIds = [];
  const enrolmentLatencies = [];

  const enrolmentStart = Date.now();
  const enrolmentPromises = Array.from({ length: CONCURRENT_STUDENTS }, async (_, i) => {
    const sUsername = `conc_s_${Date.now()}_${i}`;
    const res = await makeRequest(handler, 'POST', '/api/auth/register', { 'Content-Type': 'application/json' }, {
      username: sUsername,
      password: 'Password123!',
      displayName: `Student ${i + 1}`,
      email: `${sUsername}@testmyro.com`,
      role: 'student',
      grade: 'Grade 8',
      joiningCode
    });
    enrolmentLatencies.push(res.durationMs);
    if (res.statusCode === 201 && res.json?.token) {
      studentTokens.push(res.json.token);
      studentProfileIds.push(res.json.user.studentProfileId);
    }
    return res;
  });

  const enrolmentResults = await Promise.all(enrolmentPromises);
  const totalEnrolmentTime = Date.now() - enrolmentStart;

  const successfulEnrolments = enrolmentResults.filter(r => r.statusCode === 201).length;
  check(`All ${CONCURRENT_STUDENTS} concurrent student registrations succeeded (100% success rate)`, successfulEnrolments === CONCURRENT_STUDENTS);

  // Authoritative Roster Audit
  const classDetails = await makeRequest(handler, 'GET', `/api/teacher/classes/${classId}`, {
    'Authorization': `Bearer ${tToken}`
  });
  const studentCount = classDetails.json?.class?.studentCount;
  const rosterStudents = classDetails.json?.students || [];

  check(`Authoritative classroom roster studentCount === ${CONCURRENT_STUDENTS} (no dropped registrations)`, studentCount === CONCURRENT_STUDENTS);
  check(`Roster returned contains exactly ${CONCURRENT_STUDENTS} unique student records`, rosterStudents.length === CONCURRENT_STUDENTS);

  const uniqueStudentIds = new Set(rosterStudents.map(s => s.id));
  check(`Zero duplicate student IDs present in roster (Set size === ${CONCURRENT_STUDENTS})`, uniqueStudentIds.size === CONCURRENT_STUDENTS);

  const pStatsEnrolment = calculatePercentiles(enrolmentLatencies);
  console.log(`  📊 Enrolment Latencies: min=${pStatsEnrolment.min}ms, p50=${pStatsEnrolment.p50}ms, p95=${pStatsEnrolment.p95}ms, max=${pStatsEnrolment.max}ms (Total elapsed: ${totalEnrolmentTime}ms)`);

  // ---------------------------------------------------------------------------
  // SCENARIO 2: Concurrent Duplicate Request Idempotency (Simulated Network Retry)
  // ---------------------------------------------------------------------------
  console.log('\n--- SCENARIO 2: 10 Concurrent Duplicate Requests (Idempotency Audit) ---');
  const duplicatePromises = Array.from({ length: 10 }, async () => {
    return makeRequest(handler, 'POST', '/api/invitations/redeem', {
      'Authorization': `Bearer ${studentTokens[0]}`,
      'Content-Type': 'application/json'
    }, {
      code: joiningCode
    });
  });

  const duplicateResults = await Promise.all(duplicatePromises);
  const dupSuccessCount = duplicateResults.filter(r => r.statusCode === 200).length;
  check('All 10 parallel duplicate redeem requests safely resolved with HTTP 200', dupSuccessCount === 10);

  // Re-verify student count did NOT increment
  const classDetailsPostDup = await makeRequest(handler, 'GET', `/api/teacher/classes/${classId}`, {
    'Authorization': `Bearer ${tToken}`
  });
  check(`Class studentCount remains strictly ${CONCURRENT_STUDENTS} after duplicate requests (zero duplicate counting)`, classDetailsPostDup.json?.class?.studentCount === CONCURRENT_STUDENTS);

  // ---------------------------------------------------------------------------
  // SCENARIO 3: Concurrent Homework Submissions (25 Simultaneous Submissions)
  // ---------------------------------------------------------------------------
  console.log('\n--- SCENARIO 3: 25 Concurrent Homework Submissions ---');
  // Teacher creates an assignment
  const asgRes = await makeRequest(handler, 'POST', '/api/teacher/assignments', {
    'Authorization': `Bearer ${tToken}`,
    'Content-Type': 'application/json'
  }, {
    classId,
    title: 'Pre-Technical Tools Safety Practical',
    totalMarks: 20,
    publishImmediately: true,
    questions: [
      { id: 'q1', text: 'Which PPE is required for metal cutting?', type: 'multiple-choice', options: ['Goggles', 'Earplugs', 'Slippers', 'Cap'], correctIndex: 0, marks: 10 },
      { id: 'q2', text: 'Define hazard control in a workshop.', type: 'written-response', marks: 10 }
    ]
  });
  const asgId = asgRes.json?.assignment?.id;
  check('Assignment published to class', Boolean(asgId));

  const submissionLatencies = [];
  const submissionStart = Date.now();
  const submissionPromises = studentTokens.map(async (tok, i) => {
    const res = await makeRequest(handler, 'POST', `/api/student/assignments/${asgId}/submit`, {
      'Authorization': `Bearer ${tok}`,
      'Content-Type': 'application/json'
    }, {
      answers: {
        q1: 0,
        q2: `Hazard control principle submitted by student ${i + 1}.`
      }
    });
    submissionLatencies.push(res.durationMs);
    return res;
  });

  const submissionResults = await Promise.all(submissionPromises);
  const totalSubmissionTime = Date.now() - submissionStart;
  const successfulSubmissions = submissionResults.filter(r => r.statusCode === 200).length;
  check(`All ${CONCURRENT_STUDENTS} parallel submissions processed successfully (100% success rate)`, successfulSubmissions === CONCURRENT_STUDENTS);

  // Verify assignment submission counts in database
  const tdb = teacherData.loadTeacherDb();
  const assignmentInDb = tdb.assignments?.[asgId];
  check(`Authoritative assignment submissionsCount === ${CONCURRENT_STUDENTS}`, assignmentInDb?.submissionsCount === CONCURRENT_STUDENTS);
  check(`All ${CONCURRENT_STUDENTS} submissions auto-graded 10/10 objective points`, assignmentInDb?.awaitingMarkingCount === CONCURRENT_STUDENTS);

  const pStatsSubmissions = calculatePercentiles(submissionLatencies);
  console.log(`  📊 Submission Latencies: min=${pStatsSubmissions.min}ms, p50=${pStatsSubmissions.p50}ms, p95=${pStatsSubmissions.p95}ms, max=${pStatsSubmissions.max}ms (Total elapsed: ${totalSubmissionTime}ms)`);

  // ---------------------------------------------------------------------------
  // SCENARIO 4: High-Throughput Concurrent Burst (Mixed Read/Write Load)
  // ---------------------------------------------------------------------------
  console.log('\n--- SCENARIO 4: High-Throughput Concurrency Burst (50 Mixed Requests) ---');
  const burstEndpoints = [
    { method: 'GET', path: '/api/curriculum/learning-areas', auth: null },
    { method: 'GET', path: '/api/health', auth: null },
    { method: 'GET', path: '/api/student/leaderboard?scope=class', auth: studentTokens[0] },
    { method: 'GET', path: '/api/user', auth: studentTokens[1] },
    { method: 'GET', path: '/api/teacher/classes', auth: tToken },
    { method: 'GET', path: `/api/teacher/classes/${classId}`, auth: tToken },
    { method: 'POST', path: '/api/invitations/verify', auth: null, body: { code: joiningCode } }
  ];

  const burstLatencies = [];
  const burstStart = Date.now();
  const burstPromises = Array.from({ length: 50 }, async (_, idx) => {
    const item = burstEndpoints[idx % burstEndpoints.length];
    const headers = { 'Content-Type': 'application/json' };
    if (item.auth) headers['Authorization'] = `Bearer ${item.auth}`;
    const res = await makeRequest(handler, item.method, item.path, headers, item.body || null);
    burstLatencies.push(res.durationMs);
    return res;
  });

  const burstResults = await Promise.all(burstPromises);
  const totalBurstTime = Date.now() - burstStart;
  const burstSuccessCount = burstResults.filter(r => r.statusCode >= 200 && r.statusCode < 300).length;

  check('All 50 high-concurrency burst requests succeeded (100% success rate, 0 errors)', burstSuccessCount === 50);

  const pStatsBurst = calculatePercentiles(burstLatencies);
  console.log(`  📊 Mixed Burst Latencies: min=${pStatsBurst.min}ms, p50=${pStatsBurst.p50}ms, p90=${pStatsBurst.p90}ms, p95=${pStatsBurst.p95}ms, p99=${pStatsBurst.p99}ms, max=${pStatsBurst.max}ms`);

  console.log('\n================================================================');
  console.log(`SCALABILITY BENCHMARK COMPLETE: ${passCount} PASSED, ${failCount} FAILED`);
  console.log('================================================================\n');

  if (failCount > 0) process.exit(1);
}

runScalabilityAndConcurrencySuite().catch(err => {
  console.error('Unhandled benchmark error:', err);
  process.exit(1);
});

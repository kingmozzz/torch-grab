/**
 * test_parity_reproduction_and_fix.js
 * 
 * Verifies targeted fixes for:
 * 1. Bug A: Teacher classroom disappearing, teacher roster showing 0 students, student showing "Not Connected to a Class"
 * 2. Bug B: Fresh student receiving 14 streak instead of 0
 * 3. Bug C: Ephemeral container isolation and multi-container state desynchronization
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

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
  return new Promise((resolve, reject) => {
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
      setHeader(name, val) {
        resHeaders[name.toLowerCase()] = val;
      },
      getHeader(name) {
        return resHeaders[name.toLowerCase()];
      },
      write(chunk) {
        if (chunk) resBody += chunk.toString();
      },
      end(chunk) {
        if (chunk) resBody += chunk.toString();
        resolve({
          status: resCode,
          headers: resHeaders,
          body: resBody,
          json: () => {
            try { return JSON.parse(resBody); } catch(e) { return null; }
          }
        });
      }
    };

    try {
      const p = handler(req, res);
      if (body) {
        req.emit('data', typeof body === 'string' ? body : JSON.stringify(body));
      }
      req.emit('end');
      if (p && typeof p.catch === 'function') p.catch(reject);
    } catch (e) {
      reject(e);
    }
  });
}

async function runAudit() {
  console.log('================================================================');
  console.log('🔍 RUNNING TARGETED LOCALHOST VS NETLIFY PARITY AUDIT SUITE');
  console.log('================================================================\n');

  const ts = Date.now();
  const teacherUsername = `tr_tungo_${ts}`;
  const studentUsername = `st_tungo_${ts}`;

  // --------------------------------------------------------------------------
  // STEP 1: Teacher Registration & Classroom Creation
  // --------------------------------------------------------------------------
  console.log('--- TEST 1: Teacher Registration & Class Creation ---');
  const trReg = await makeRequest(server.handleRequest, 'POST', '/api/auth/register', {
    'Content-Type': 'application/json'
  }, {
    firstName: 'TungoTeacher',
    lastName: 'Kariuki',
    username: teacherUsername,
    email: `${teacherUsername}@myrotest.com`,
    password: 'Password123!',
    role: 'teacher',
    schoolName: 'Washwood High',
    grade: 'Grade 8'
  });

  check('Teacher registration succeeds HTTP 201', trReg.status === 201);
  const trData = trReg.json();
  const teacherToken = trData.token;
  check('Teacher receives signed session token (myro_s_)', teacherToken && teacherToken.startsWith('myro_s_'));

  // Create classroom "Grade 8 — Tungo (Mathematics)"
  const classCreate = await makeRequest(server.handleRequest, 'POST', '/api/teacher/classes', {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${teacherToken}`
  }, {
    grade: 'Grade 8',
    stream: 'Tungo',
    subject: 'Mathematics',
    capacity: 40
  });

  check('Create classroom "Grade 8 — Tungo (Mathematics)" succeeds HTTP 201', classCreate.status === 201);
  const classData = classCreate.json();
  const createdClass = classData.class;
  const invitationCode = createdClass.invitationCode || (classData.invitation && classData.invitation.code);
  check('Class has generated ID', createdClass && createdClass.id && createdClass.id.includes('tungo'));
  check('Class has active joining code', Boolean(invitationCode && invitationCode.startsWith('WAS-')));
  console.log(`    Generated Code: ${invitationCode} for Class ID: ${createdClass.id}`);

  // --------------------------------------------------------------------------
  // STEP 2: Teacher Invitations API
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 2: Teacher Invitations Table (Never Empty When Classes Exist) ---');
  const invRes = await makeRequest(server.handleRequest, 'GET', '/api/teacher/invitations', {
    'Authorization': `Bearer ${teacherToken}`
  });
  check('Teacher invitations endpoint returns HTTP 200', invRes.status === 200);
  const invData = invRes.json();
  check('Invitations list is NOT empty', Array.isArray(invData.invitations) && invData.invitations.length > 0);
  const foundInv = invData.invitations.find(i => i.code === invitationCode || i.classId === createdClass.id);
  check(`Invitation code ${invitationCode} is present in teacher invitations list`, Boolean(foundInv));

  // --------------------------------------------------------------------------
  // STEP 3: Student Registration with Code & Zero Baseline Verification
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 3: Student Registration & Zero Baseline Verification ---');
  const stReg = await makeRequest(server.handleRequest, 'POST', '/api/auth/register', {
    'Content-Type': 'application/json'
  }, {
    firstName: 'Kamau',
    lastName: 'Otieno',
    username: studentUsername,
    email: `${studentUsername}@myrotest.com`,
    password: 'Password123!',
    role: 'student',
    joiningCode: invitationCode,
    grade: 'Grade 8'
  });

  check('Student registration with joining code succeeds HTTP 201', stReg.status === 201);
  const stData = stReg.json();
  const studentToken = stData.token;
  check('Student receives signed session token (myro_s_)', studentToken && studentToken.startsWith('myro_s_'));

  // Verify decoded student token carries classId, grade, and zero baseline
  const decodedStToken = server.verifySignedSessionToken(studentToken);
  check('Student token carries classId (cid)', decodedStToken && decodedStToken.cid === createdClass.id);
  check('Student token carries grade (g)', decodedStToken && decodedStToken.g === 'Grade 8');
  check('Student token carries zero streak (streak: 0)', decodedStToken && decodedStToken.streak === 0);
  check('Student token carries zero XP (xp: 0)', decodedStToken && decodedStToken.xp === 0);
  check('Student token carries zero Level (lvl: 0)', decodedStToken && decodedStToken.lvl === 0);

  // --------------------------------------------------------------------------
  // STEP 4: Student Leaderboard Standings (Never "Not Connected to a Class")
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 4: Student Class Leaderboard & Standings ---');
  const lbRes = await makeRequest(server.handleRequest, 'GET', '/api/student/leaderboard?scope=class', {
    'Authorization': `Bearer ${studentToken}`
  });
  check('Student class leaderboard returns HTTP 200', lbRes.status === 200);
  const lbData = lbRes.json();
  check('Student is connected to class (classConnected: true)', lbData.classConnected === true);
  check('Leaderboard classId matches registered class', lbData.classId === createdClass.id);
  check('Enrolled learners list includes the new student', Array.isArray(lbData.leaderboard) && lbData.leaderboard.length >= 1);
  const studentRow = (lbData.leaderboard || []).find(l => l.id === decodedStToken.sid || l.name.includes('Kamau'));
  check('Student appears in class standings with initial streak 0d', studentRow && studentRow.streak === '0d');
  check('Student appears in class standings with initial 0 XP', studentRow && studentRow.xp === 0);

  // --------------------------------------------------------------------------
  // STEP 5: Teacher Dashboard Class Roster Synchronisation
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 5: Teacher Dashboard Class Roster & Student Count ---');
  const trClassesRes = await makeRequest(server.handleRequest, 'GET', '/api/teacher/classes', {
    'Authorization': `Bearer ${teacherToken}`
  });
  check('Teacher classes endpoint returns HTTP 200', trClassesRes.status === 200);
  const trClassesData = trClassesRes.json();
  const inspectedClass = (trClassesData.classes || []).find(c => c.id === createdClass.id);
  check('Teacher class "Grade 8 — Tungo (Mathematics)" is present in list', Boolean(inspectedClass));
  check('Teacher class studentCount updated to 1 (NOT 0!)', inspectedClass && inspectedClass.studentCount === 1);

  // Class detail roster endpoint
  const classDetailRes = await makeRequest(server.handleRequest, 'GET', `/api/teacher/classes/${createdClass.id}`, {
    'Authorization': `Bearer ${teacherToken}`
  });
  check('Teacher class details returns HTTP 200', classDetailRes.status === 200);
  const classDetailData = classDetailRes.json();
  check('Class roster has 1 student enrolled', Array.isArray(classDetailData.students) && classDetailData.students.length === 1);
  const enrolledStudent = classDetailData.students[0];
  check('Enrolled student name matches Kamau Otieno', enrolledStudent && enrolledStudent.displayName.includes('Kamau'));

  // --------------------------------------------------------------------------
  // STEP 6: Multi-Container Stateless Rehydration Simulation
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 6: Multi-Container Cold Start Simulation ---');
  // Simulate completely fresh container by clearing in-memory caches
  server.loadDb(true); // reload fresh from disk
  teacherData.loadTeacherDb();

  // Test that fresh request with studentToken on "Container 2" still resolves class & leaderboard
  const coldLbRes = await makeRequest(server.handleRequest, 'GET', '/api/student/leaderboard?scope=class', {
    'Authorization': `Bearer ${studentToken}`
  });
  check('[Cold Start] Student class leaderboard resolves HTTP 200', coldLbRes.status === 200);
  const coldLbData = coldLbRes.json();
  check('[Cold Start] Student remains classConnected: true across containers', coldLbData.classConnected === true);
  check('[Cold Start] Class ID preserved across cold start', coldLbData.classId === createdClass.id);

  // --------------------------------------------------------------------------
  // STEP 7: Frontend app.html Verification for Bug B (Zero Streak Default)
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 7: Frontend app.html Zero-Streak Default Verification ---');
  const appHtmlPath = path.join(__dirname, 'app.html');
  const appHtml = fs.readFileSync(appHtmlPath, 'utf8');

  // Verify header streak is NOT hardcoded to 14 DAYS
  const hasHardcodedHeader14 = /title="14-Day Consecutive Study Streak!"[\s\S]*?14 DAYS/i.test(appHtml);
  check('Hardcoded static "14 DAYS" flame removed from app.html header', !hasHardcodedHeader14);
  check('Dynamic id="global-streak-display" present in app.html', appHtml.includes('id="global-streak-display"'));
  check('Default initial streak text is "0 DAYS"', appHtml.includes('>0 DAYS</div>'));
  check('Default initial sublabel is "Habit Streak"', /id="global-streak-sub"[^>]*>Habit Streak<\/span>/i.test(appHtml));
  check('updatePointsDisplays dynamically sets global-streak-display', appHtml.includes('globalStreak.innerText'));

  console.log('\n================================================================');
  console.log(`TOTAL CHECKS: ${passCount + failCount} | PASSED: ${passCount} | FAILED: ${failCount}`);
  console.log('================================================================');

  if (failCount > 0) {
    process.exit(1);
  } else {
    console.log('🎉 ALL PARITY AUDIT TESTS PASSED WITH 100% SUCCESS!');
    process.exit(0);
  }
}

runAudit().catch(err => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});

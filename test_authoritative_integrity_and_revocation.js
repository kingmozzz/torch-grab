/**
 * test_authoritative_integrity_and_revocation.js
 * 
 * Verifies:
 * 1. Single source of truth & authoritative database precedence
 * 2. Explicit session revocation on logout
 * 3. User-level & global timestamp revocation (tokensRevokedBefore)
 * 4. Stale token claim protection: removed students cannot be resurrected
 * 5. Deleted class tombstone protection: deleted classes cannot be resurrected
 * 6. Invitation code redemption returns refreshed token & Set-Cookie
 * 7. Cross-container student assignment submission auto-hydration
 * 8. Clean new-account zero-baseline initialization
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
        let json = null;
        try { json = JSON.parse(resBody); } catch (e) {}
        resolve({
          statusCode: resCode,
          headers: resHeaders,
          body: resBody,
          json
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
          resolve({ statusCode: 500, headers: resHeaders, body: err.message, json: null });
        });
      }
    } catch (e) {
      resolve({ statusCode: 500, headers: resHeaders, body: e.message, json: null });
    }
  });
}

async function runIntegrityAndRevocationSuite() {
  console.log('\n================================================================');
  console.log('🔒 MYRO AUTHORITATIVE DATA INTEGRITY & REVOCATION AUDIT SUITE');
  console.log('================================================================\n');

  const handler = server.handleRequest;

  // ---------------------------------------------------------------------------
  // TEST 1: Clean New-Account Zero-Baseline Initialisation
  // ---------------------------------------------------------------------------
  console.log('--- TEST 1: Accurate New-Account Initialization (Zero Baseline) ---');
  const freshStudentUser = `audit_student_${Date.now()}`;
  const regRes = await makeRequest(handler, 'POST', '/api/auth/register', { 'Content-Type': 'application/json' }, {
    username: freshStudentUser,
    password: 'Password123!',
    displayName: 'Ruth Wanjiku',
    email: `${freshStudentUser}@myro.africa`,
    role: 'student',
    grade: 'Grade 8'
  });

  check('Registration succeeds with HTTP 201', regRes.statusCode === 201);
  check('Profile returned has totalXp === 0', regRes.json?.profile?.totalXp === 0);
  check('Profile returned has streakDays === 0', regRes.json?.profile?.streakDays === 0);
  check('Profile returned has level === 0', regRes.json?.profile?.level === 0);
  check('Profile returned has studyTimeMinutes === 0', regRes.json?.profile?.studyTimeMinutes === 0);
  check('Profile returned has empty unlockedAchievements', Array.isArray(regRes.json?.profile?.unlockedAchievements) && regRes.json.profile.unlockedAchievements.length === 0);

  const studentToken = regRes.json?.token;
  check('Session token is issued and starts with myro_s_', typeof studentToken === 'string' && studentToken.startsWith('myro_s_'));

  // ---------------------------------------------------------------------------
  // TEST 2: Stateless Token Verification & Tamper Resistance
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 2: Token Cryptographic Integrity & Tamper Resistance ---');
  const validPayload = server.verifySignedSessionToken(studentToken);
  check('Cryptographic token signature validates cleanly', validPayload !== null && validPayload.u === freshStudentUser);
  check('Token payload contains issuance timestamp iat', typeof validPayload.iat === 'number' && validPayload.iat > 0);

  // Tamper with the payload portion
  const parts = studentToken.slice(7).split('.');
  const tamperedData = Buffer.from(JSON.stringify({ ...validPayload, r: 'platform_owner' })).toString('base64url');
  const tamperedToken = `myro_s_${tamperedData}.${parts[1]}`;
  const tamperedVerified = server.verifySignedSessionToken(tamperedToken);
  check('Tampered token payload is strictly rejected (signature mismatch)', tamperedVerified === null);

  // Expired token rejection
  const expiredToken = server.createSignedSessionToken({
    ...validPayload,
    expiresAt: Date.now() - 10000 // 10 seconds in the past
  });
  const expiredVerified = server.verifySignedSessionToken(expiredToken);
  check('Expired token is rejected', expiredVerified === null);

  // ---------------------------------------------------------------------------
  // TEST 3: Explicit Token Revocation (Logout)
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 3: Explicit Token Revocation on Logout ---');
  // First verify session is active
  const checkActive = await makeRequest(handler, 'GET', '/api/auth/session', {
    'Authorization': `Bearer ${studentToken}`
  });
  check('Token authenticates successfully before logout', checkActive.json?.authenticated === true);

  // Perform logout
  const logoutRes = await makeRequest(handler, 'POST', '/api/auth/logout', {
    'Authorization': `Bearer ${studentToken}`,
    'Cookie': `myro_session=${studentToken}; myro_student_session=${studentToken}`
  });
  check('Logout endpoint returns 200 success', logoutRes.statusCode === 200 && logoutRes.json?.success === true);

  // Try using the logged-out token again
  const checkLoggedOut = await makeRequest(handler, 'GET', '/api/auth/session', {
    'Authorization': `Bearer ${studentToken}`
  });
  check('Logged-out token is rejected immediately on subsequent requests (authenticated: false)', checkLoggedOut.json?.authenticated === false);

  // ---------------------------------------------------------------------------
  // TEST 4: User-Level Timestamp Revocation (tokensRevokedBefore)
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 4: User-Level Revocation via tokensRevokedBefore ---');
  // Register another test user
  const user2 = `user_rev_${Date.now()}`;
  const reg2 = await makeRequest(handler, 'POST', '/api/auth/register', { 'Content-Type': 'application/json' }, {
    username: user2,
    password: 'Password123!',
    displayName: 'Test Revoke',
    email: `${user2}@myro.africa`,
    role: 'student'
  });
  const token2 = reg2.json?.token;
  check('User 2 registered and authenticated', reg2.statusCode === 201 && !!token2);

  // Simulate admin revoking all sessions for user2
  const db = server.loadDb();
  if (db.users && db.users[user2]) {
    db.users[user2].tokensRevokedBefore = Date.now() + 500; // all tokens issued before now are invalidated
    server.saveDb(db);
  }

  // Request with token2 should now be rejected
  const checkRevokedUser = await makeRequest(handler, 'GET', '/api/auth/session', {
    'Authorization': `Bearer ${token2}`
  });
  check('Token issued prior to tokensRevokedBefore is rejected', checkRevokedUser.json?.authenticated === false);

  // ---------------------------------------------------------------------------
  // TEST 5: Authoritative Database Role Precedence Over Stale Token
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 5: Authoritative Role Precedence Over Token Claims ---');
  const user3 = `user_role_${Date.now()}`;
  const reg3 = await makeRequest(handler, 'POST', '/api/auth/register', { 'Content-Type': 'application/json' }, {
    username: user3,
    password: 'Password123!',
    displayName: 'Student Promoted',
    email: `${user3}@myro.africa`,
    role: 'student'
  });
  const token3 = reg3.json?.token;
  check('User 3 registered as student', reg3.json?.user?.role === 'student');

  // Authoritatively promote user in db.users
  const dbRole = server.loadDb();
  if (dbRole.users && dbRole.users[user3]) {
    dbRole.users[user3].role = 'teacher';
    server.saveDb(dbRole);
  }

  // Request with token3 (which has r: 'student')
  const sessionCheck = await makeRequest(handler, 'GET', '/api/auth/session', {
    'Authorization': `Bearer ${token3}`
  });
  check('Authoritative database role (teacher) takes precedence over token claim (student)', sessionCheck.json?.user?.role === 'teacher');

  // ---------------------------------------------------------------------------
  // TEST 6: Student Removal & Stale Token Zombie Protection
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 6: Removed Student Protection (No Stale Token Re-attachment) ---');
  // 1. Create teacher & classroom
  const teacherUser = `teacher_audit_${Date.now()}`;
  const tReg = await makeRequest(handler, 'POST', '/api/auth/register', { 'Content-Type': 'application/json' }, {
    username: teacherUser,
    password: 'Password123!',
    displayName: 'Mr. Otieno',
    email: `${teacherUser}@testmyro.com`,
    role: 'teacher',
    schoolName: 'Nairobi Academic High'
  });
  const tToken = tReg.json?.token;
  const teacherId = tReg.json?.user?.teacherProfileId;

  const createClassRes = await makeRequest(handler, 'POST', '/api/teacher/classes', {
    'Authorization': `Bearer ${tToken}`,
    'Content-Type': 'application/json'
  }, {
    grade: 'Grade 8',
    stream: 'Science A',
    subject: 'Integrated Science'
  });
  check('Class created successfully', createClassRes.statusCode === 201 && createClassRes.json?.class?.id);
  const classId = createClassRes.json.class.id;
  const joiningCode = createClassRes.json.class.invitationCode || createClassRes.json.invitation?.code;
  check('Joining code created and present', Boolean(joiningCode));

  // 2. Student registers with joining code
  const studentUser4 = `student_rem_${Date.now()}`;
  const sReg = await makeRequest(handler, 'POST', '/api/auth/register', { 'Content-Type': 'application/json' }, {
    username: studentUser4,
    password: 'Password123!',
    displayName: 'Learner A',
    email: `${studentUser4}@testmyro.com`,
    role: 'student',
    grade: 'Grade 8',
    joiningCode
  });
  check('Student enrolled via joining code', sReg.statusCode === 201 && sReg.json?.user?.classId === classId);
  const sTokenWithClass = sReg.json?.token;
  const sProfileId = sReg.json?.user?.studentProfileId;

  // Verify student is in roster
  const rosterBefore = await makeRequest(handler, 'GET', `/api/teacher/classes/${classId}`, {
    'Authorization': `Bearer ${tToken}`
  });
  check('Teacher roster reports 1 enrolled student', rosterBefore.json?.class?.studentCount === 1);

  // 3. Teacher removes student from class
  const removeRes = await makeRequest(handler, 'POST', `/api/teacher/classes/${classId}/remove-student`, {
    'Authorization': `Bearer ${tToken}`,
    'Content-Type': 'application/json'
  }, {
    studentId: sProfileId
  });
  check('Teacher successfully removes student from class', removeRes.statusCode === 200 && removeRes.json?.success === true);

  // Verify roster updated to 0
  const rosterAfter = await makeRequest(handler, 'GET', `/api/teacher/classes/${classId}`, {
    'Authorization': `Bearer ${tToken}`
  });
  check('Teacher roster now reports 0 enrolled students', rosterAfter.json?.class?.studentCount === 0);

  // 4. CRITICAL TEST: Student makes request with OLD token containing cid: classId
  const studentLeaderboardCheck = await makeRequest(handler, 'GET', '/api/student/leaderboard?scope=class', {
    'Authorization': `Bearer ${sTokenWithClass}`
  });
  check('Student leaderboard correctly reports classConnected: false (stale token claim did NOT restore membership)', studentLeaderboardCheck.json?.classConnected === false);

  const studentProfileCheck = await makeRequest(handler, 'GET', '/api/user', {
    'Authorization': `Bearer ${sTokenWithClass}`
  });
  check('Student authoritative profile has classId === null', studentProfileCheck.json?.classId === null || studentProfileCheck.json?.user?.classId === null);

  // ---------------------------------------------------------------------------
  // TEST 7: Deleted Class Tombstone Protection
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 7: Deleted Classroom Tombstone Protection ---');
  // Create another class
  const c2Res = await makeRequest(handler, 'POST', '/api/teacher/classes', {
    'Authorization': `Bearer ${tToken}`,
    'Content-Type': 'application/json'
  }, {
    grade: 'Grade 9',
    stream: 'Arts Stream',
    subject: 'Creative Arts'
  });
  const delClassId = c2Res.json?.class?.id;
  const teacherTokenWithDelClass = c2Res.json?.token;
  check('Second classroom created', Boolean(delClassId));

  // Delete the class
  const delRes = await makeRequest(handler, 'POST', `/api/teacher/classes/${delClassId}/delete`, {
    'Authorization': `Bearer ${tToken}`,
    'Content-Type': 'application/json'
  }, {});
  check('Teacher successfully deletes classroom', delRes.statusCode === 200 && delRes.json?.success === true);

  // Check tdb.deletedClasses tombstone exists
  const tdbAfterDel = teacherData.loadTeacherDb();
  check('Class marked in tdb.deletedClasses tombstone', Boolean(tdbAfterDel.deletedClasses?.[delClassId]));
  check('Class removed from tdb.classes', !tdbAfterDel.classes?.[delClassId]);

  // Request using teacherTokenWithDelClass (which carries delClassId in token.classes array)
  const teacherClassesCheck = await makeRequest(handler, 'GET', '/api/teacher/classes', {
    'Authorization': `Bearer ${teacherTokenWithDelClass}`
  });
  const classesList = teacherClassesCheck.json?.classes || [];
  const resurrected = classesList.some(c => c.id === delClassId);
  check('Deleted class is NOT resurrected by stale token classes claim', resurrected === false);

  // ---------------------------------------------------------------------------
  // TEST 8: Invitation Redeem Refreshed Token & Set-Cookie
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 8: Invitation Code Redeem Refreshes Token & Set-Cookie ---');
  // Create a third class for code redemption
  const c3Res = await makeRequest(handler, 'POST', '/api/teacher/classes', {
    'Authorization': `Bearer ${tToken}`,
    'Content-Type': 'application/json'
  }, {
    grade: 'Grade 8',
    stream: 'East Stream',
    subject: 'Mathematics'
  });
  const c3Code = c3Res.json?.class?.invitationCode;

  // Unlinked student connects using code via /api/invitations/redeem
  const redeemRes = await makeRequest(handler, 'POST', '/api/invitations/redeem', {
    'Authorization': `Bearer ${sTokenWithClass}`,
    'Content-Type': 'application/json'
  }, {
    code: c3Code
  });
  check('Invitation redeem succeeds with HTTP 200', redeemRes.statusCode === 200 && redeemRes.json?.success === true);
  check('Refreshed token is returned in response body', typeof redeemRes.json?.token === 'string' && redeemRes.json.token.startsWith('myro_s_'));

  const setCookie = redeemRes.headers['set-cookie'];
  const hasStudentCookie = Array.isArray(setCookie) ? setCookie.some(c => c.includes('myro_student_session')) : (typeof setCookie === 'string' && setCookie.includes('myro_student_session'));
  check('Set-Cookie header returned with updated myro_student_session', hasStudentCookie);

  // Verify student is now attached to East Stream
  const sProfileNew = await makeRequest(handler, 'GET', '/api/user', {
    'Authorization': `Bearer ${redeemRes.json.token}`
  });
  check('Student user profile reflects newly joined East Stream classId', sProfileNew.json?.classId === c3Res.json.class.id);

  // ---------------------------------------------------------------------------
  // TEST 9: Cross-Container Student Homework Submission Auto-Hydration
  // ---------------------------------------------------------------------------
  console.log('\n--- TEST 9: Cross-Container Student Assignment Submission Auto-Hydration ---');
  // Teacher creates an assignment
  const asgRes = await makeRequest(handler, 'POST', '/api/teacher/assignments', {
    'Authorization': `Bearer ${tToken}`,
    'Content-Type': 'application/json'
  }, {
    classId: c3Res.json.class.id,
    title: 'Grade 8 Mathematics Quiz',
    totalMarks: 20,
    publishImmediately: true,
    questions: [
      { id: 'q1', text: 'Solve for x: 2x = 10', type: 'multiple-choice', options: ['2', '3', '5', '10'], correctIndex: 2, marks: 10 },
      { id: 'q2', text: 'Explain the distributive property.', type: 'written-response', marks: 10 }
    ]
  });
  check('Teacher publishes assignment', asgRes.statusCode === 201 && Boolean(asgRes.json?.assignment?.id));
  const asgId = asgRes.json.assignment.id;

  // Student submits assignment
  const submitRes = await makeRequest(handler, 'POST', `/api/student/assignments/${asgId}/submit`, {
    'Authorization': `Bearer ${redeemRes.json.token}`,
    'Content-Type': 'application/json'
  }, {
    answers: {
      q1: 2,
      q2: 'The distributive property lets you multiply a sum by multiplying each addend separately.'
    }
  });
  check('Student submits assignment successfully', submitRes.statusCode === 200 && submitRes.json?.success === true);
  check('Submission correctly marks status awaiting_marking for written portion', submitRes.json?.status === 'awaiting_marking');
  check('Auto-graded portion scored 10 marks', submitRes.json?.autoScore === 10);

  // Teacher marks the submission
  const markRes = await makeRequest(handler, 'POST', `/api/teacher/assignments/${asgId}/mark`, {
    'Authorization': `Bearer ${tToken}`,
    'Content-Type': 'application/json'
  }, {
    studentId: sProfileId,
    marksAwarded: 10,
    feedback: 'Excellent explanation and flawless calculation!'
  });
  check('Teacher marks submission and awards 20/20 total score', markRes.statusCode === 200 && markRes.json?.submission?.totalScore === 20);
  check('Competency band is Exceeding Expectations (EE)', markRes.json?.submission?.competencyBand === 'Exceeding Expectations (EE)');

  console.log('\n================================================================');
  console.log(`AUDIT COMPLETE: ${passCount} PASSED, ${failCount} FAILED`);
  console.log('================================================================\n');

  if (failCount > 0) process.exit(1);
}

runIntegrityAndRevocationSuite().catch(err => {
  console.error('Unhandled error:', err);
  process.exit(1);
});

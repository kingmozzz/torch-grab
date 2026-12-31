/**
 * test_e2e_session_and_connection.js
 * Comprehensive End-to-End Test for Teacher-Student Connection,
 * Multi-Tab Session Isolation, Role-Dedicated Cookies, and Persistence.
 */

const http = require('http');

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, 'http://localhost:3030');
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers
    };
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers: reqHeaders
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          let data = null;
          try {
            data = JSON.parse(raw);
          } catch (e) {
            data = raw;
          }
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data
          });
        });
      }
    );
    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

function parseSetCookies(setCookieHeaders) {
  const cookies = {};
  if (!setCookieHeaders) return cookies;
  const list = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
  for (const item of list) {
    const [nameVal] = item.split(';');
    const [name, val] = nameVal.split('=');
    if (name && val) {
      cookies[name.trim()] = val.trim();
    }
  }
  return cookies;
}

async function run() {
  console.log('=== RUNNING COMPLETE TEACHER-STUDENT CONNECTION & SESSION ISOLATION AUDIT ===\n');

  const stamp = Date.now();
  const teacherUsername = `tr_iso_${stamp}`;
  const teacherEmail = `${teacherUsername}@standrews.ac.ke`;
  const schoolName = 'St Andrews Senior Academy Nairobi';

  // 1. Teacher Registration
  console.log('1. Testing Teacher Registration with Custom School...');
  const regRes = await request('POST', '/api/auth/register', {
    username: teacherUsername,
    email: teacherEmail,
    password: 'SecurePassword123!',
    role: 'teacher',
    fullName: 'Dr. Gregory Otieno',
    school: schoolName,
    country: 'Kenya',
    termsAccepted: true
  });

  if (regRes.statusCode !== 201 || !regRes.data.success) {
    throw new Error(`Teacher registration failed: ${JSON.stringify(regRes.data)}`);
  }
  const teacherToken = regRes.data.token;
  const teacherCookies = parseSetCookies(regRes.headers['set-cookie']);
  console.log(`   ✓ Teacher registered: ${teacherUsername} (${teacherToken.substring(0, 15)}...)`);
  console.log(`   ✓ Set-Cookie headers received:`, Object.keys(teacherCookies));
  if (!teacherCookies['myro_teacher_session']) {
    throw new Error('myro_teacher_session cookie was NOT set on teacher registration!');
  }

  // 2. Teacher Profile Verification
  console.log('\n2. Verifying Teacher Profile via /api/teacher/me...');
  const meRes = await request('GET', '/api/teacher/me', null, {
    'Authorization': `Bearer ${teacherToken}`,
    'Cookie': `myro_teacher_session=${teacherToken}`
  });
  if (meRes.statusCode !== 200 || !meRes.data.success) {
    throw new Error(`Teacher /me failed: ${JSON.stringify(meRes.data)}`);
  }
  console.log(`   ✓ Teacher profile verified: ${meRes.data.teacher.displayName} at ${meRes.data.teacher.schoolName}`);
  if (meRes.data.teacher.schoolName !== schoolName) {
    throw new Error(`Expected school "${schoolName}", got "${meRes.data.teacher.schoolName}"`);
  }

  // 3. Teacher creates a class
  console.log('\n3. Creating Classroom "Grade 9 Chemistry"...');
  const classRes = await request('POST', '/api/teacher/classes', {
    grade: 'Grade 9',
    stream: '9 Chemistry — Advanced Stream',
    subject: 'chemistry',
    capacity: 35,
    pathway: 'STEM Pathway'
  }, {
    'Authorization': `Bearer ${teacherToken}`,
    'Cookie': `myro_teacher_session=${teacherToken}`
  });
  if (classRes.statusCode !== 201 || !classRes.data.success) {
    throw new Error(`Class creation failed: ${JSON.stringify(classRes.data)}`);
  }
  const createdClass = classRes.data.class;
  const inviteCode = createdClass.invitationCode || (classRes.data.invitation && classRes.data.invitation.code);
  console.log(`   ✓ Class created: ${createdClass.id} (${createdClass.name})`);
  console.log(`   ✓ Issued Class Joining Code: ${inviteCode}`);
  if (!inviteCode) {
    throw new Error('No joining code issued for class!');
  }

  // 4. Student Registration with Joining Code
  console.log('\n4. Student Registration using Joining Code...');
  const studentUsername = `st_iso_${stamp}`;
  const studentEmail = `${studentUsername}@student.standrews.ac.ke`;

  const stRegRes = await request('POST', '/api/auth/register', {
    username: studentUsername,
    email: studentEmail,
    password: 'StudentPassword123!',
    role: 'student',
    fullName: 'Jane Wanjiku Mwangi',
    schoolJoiningCode: inviteCode,
    country: 'Kenya',
    termsAccepted: true
  });
  if (stRegRes.statusCode !== 201 || !stRegRes.data.success) {
    throw new Error(`Student registration failed: ${JSON.stringify(stRegRes.data)}`);
  }
  const studentToken = stRegRes.data.token;
  const studentCookies = parseSetCookies(stRegRes.headers['set-cookie']);
  console.log(`   ✓ Student registered: ${studentUsername} (${studentToken.substring(0, 15)}...)`);
  console.log(`   ✓ Set-Cookie headers received:`, Object.keys(studentCookies));
  if (!studentCookies['myro_student_session']) {
    throw new Error('myro_student_session cookie was NOT set on student registration!');
  }
  console.log(`   ✓ Student enrolled in class: ${stRegRes.data.user.classId}`);

  // 5. Student Leaderboard Verification
  console.log('\n5. Verifying Student Dynamic Class Leaderboard...');
  const lbRes = await request('GET', '/api/student/leaderboard?scope=class', null, {
    'Authorization': `Bearer ${studentToken}`,
    'Cookie': `myro_student_session=${studentToken}`
  });
  if (lbRes.statusCode !== 200 || !lbRes.data.success) {
    throw new Error(`Student leaderboard failed: ${JSON.stringify(lbRes.data)}`);
  }
  console.log(`   ✓ Leaderboard class name: ${lbRes.data.className}`);
  console.log(`   ✓ Rank 1 learner: ${lbRes.data.leaderboard[0]?.name}`);
  if (lbRes.data.leaderboard[0]?.name !== 'Jane Wanjiku Mwangi') {
    throw new Error(`Expected Jane Wanjiku Mwangi on podium, got: ${lbRes.data.leaderboard[0]?.name}`);
  }

  // 6. Teacher Roster Verification (Cookie Only - simulating page refresh)
  console.log('\n6. Verifying Teacher Roster via Cookie Only (Simulating Browser Refresh)...');
  const rosterRes = await request('GET', '/api/teacher/students', null, {
    'Cookie': `myro_teacher_session=${teacherToken}`
  });
  if (rosterRes.statusCode !== 200 || !rosterRes.data.success) {
    throw new Error(`Teacher students roster failed with cookie: ${JSON.stringify(rosterRes.data)}`);
  }
  console.log(`   ✓ Teacher students count: ${rosterRes.data.students.length}`);
  const enrolledStudent = rosterRes.data.students.find(s => s.name.includes('Jane Wanjiku') || s.displayName?.includes('Jane Wanjiku'));
  if (!enrolledStudent) {
    throw new Error('Enrolled student NOT found in teacher roster!');
  }
  console.log(`   ✓ Verified enrolled student in teacher roster: ${enrolledStudent.name} (${enrolledStudent.stream})`);

  // 7. Multi-Tab Session Collision Stress Test
  console.log('\n7. Stress-Testing Multi-Tab Session Collision (The exact bug from screenshot)...');
  // Scenario: Student is logged into Tab 3, setting myro_session cookie and student token in localStorage.
  // Tab 2 (teacher) refreshes or queries /api/teacher/students with:
  // - Cookie contains myro_session=studentToken, but ALSO myro_teacher_session=teacherToken
  // - Request erroneously presents Authorization: Bearer studentToken
  const collisionRes = await request('GET', '/api/teacher/students', null, {
    'Authorization': `Bearer ${studentToken}`,
    'Cookie': `myro_session=${studentToken}; myro_teacher_session=${teacherToken}; myro_student_session=${studentToken}`
  });
  console.log(`   ✓ Collision request status: ${collisionRes.statusCode}`);
  if (collisionRes.statusCode === 401) {
    throw new Error('Collision failed: Server returned 401 Unauthorized teacher access during cross-tab collision!');
  }
  if (collisionRes.statusCode !== 200 || !collisionRes.data.success) {
    throw new Error(`Collision request failed: ${JSON.stringify(collisionRes.data)}`);
  }
  console.log(`   ✓ Multi-tab collision PROTECTED! Teacher roster correctly served (${collisionRes.data.students.length} students).`);

  // 8. Teacher Classes & Codes Persistence Verification
  console.log('\n8. Verifying Teacher Joining Codes Listing...');
  const codesRes = await request('GET', '/api/teacher/invitations', null, {
    'Cookie': `myro_teacher_session=${teacherToken}`
  });
  if (codesRes.statusCode !== 200 || !codesRes.data.success) {
    throw new Error(`Teacher invitations failed: ${JSON.stringify(codesRes.data)}`);
  }
  console.log(`   ✓ Teacher has ${codesRes.data.invitations.length} active joining code(s).`);
  const foundCode = codesRes.data.invitations.find(c => c.code === inviteCode);
  if (!foundCode) {
    throw new Error(`Created code ${inviteCode} was not found in teacher invitations list!`);
  }
  console.log(`   ✓ Code ${inviteCode} verified in teacher invitations list (used: ${foundCode.usedCount || 1}/${foundCode.maxUses || 50}).`);

  console.log('\n🎉 ALL 8 COMPREHENSIVE CONNECTION & SESSION ISOLATION TESTS PASSED!');
}

run().catch(err => {
  console.error('\n❌ TEST RUN FAILED:', err.message);
  process.exit(1);
});

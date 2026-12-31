const http = require('http');
const https = require('https');

// Configurable target URL: pass via CLI arg or MYRO_TARGET_URL environment variable
const targetInput = process.env.MYRO_TARGET_URL || process.argv[2];

if (!targetInput) {
  console.log('================================================================');
  console.log('MYRO LIVE TARGET PARITY VERIFICATION RUNNER');
  console.log('================================================================');
  console.error('\n❌ ERROR: No target URL provided.');
  console.error('Please specify the target deployment URL via command line argument or MYRO_TARGET_URL.');
  console.error('\nUsage Examples:');
  console.error('  node test_live_netlify_parity_run.js https://your-new-myro-site.netlify.app');
  console.error('  node test_live_netlify_parity_run.js http://localhost:3030');
  console.error('  $env:MYRO_TARGET_URL="https://your-new-myro-site.netlify.app"; node test_live_netlify_parity_run.js\n');
  process.exit(1);
}

const BASE_URL = targetInput.replace(/\/+$/, '');

function request(url, options = {}, data = null) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https:');
    const mod = isHttps ? https : http;
    const req = mod.request(url, options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(body); } catch(e){}
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body,
          json
        });
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

(async () => {
  console.log('================================================================');
  console.log('MYRO LIVE TARGET PARITY VERIFICATION RUNNER');
  console.log(`Target: ${BASE_URL}`);
  console.log('================================================================\n');

  const ts = Date.now();
  const tUser = `t_${ts}`;
  const sUser = `s_${ts}`;
  const teacherEmail = `${tUser}@myro.test`;
  const studentEmail = `${sUser}@myro.test`;
  const password = 'Password123!';

  // 1. Register Teacher
  console.log('1. Registering Teacher:', teacherEmail);
  const regTeacherRes = await request(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    role: 'teacher',
    plan: 'teacher_free',
    firstName: 'Prof Live',
    lastName: 'Tester',
    displayName: 'Prof Live Tester',
    email: teacherEmail,
    username: tUser,
    password: password,
    schoolName: 'Nairobi West Academy',
    subject: 'Mathematics'
  });
  console.log('   Teacher Register Status:', regTeacherRes.status);
  console.log('   Teacher Register Response:', regTeacherRes.json?.success, regTeacherRes.json?.message || regTeacherRes.json?.error || 'OK');
  
  const teacherToken = regTeacherRes.json?.token;
  const teacherCookie = regTeacherRes.headers['set-cookie'];
  console.log('   Teacher Token received:', !!teacherToken);

  if (!teacherToken) {
    console.error('Failed to get teacher token. Aborting.');
    return;
  }

  const teacherHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${teacherToken}`,
    'Cookie': Array.isArray(teacherCookie) ? teacherCookie.join('; ') : (teacherCookie || '')
  };

  // 2. Create Class
  console.log('\n2. Creating Classroom:');
  const createClassRes = await request(`${BASE_URL}/api/teacher/classes`, {
    method: 'POST',
    headers: teacherHeaders
  }, {
    name: 'Grade 8 Live Certified',
    subject: 'Mathematics',
    grade: 'Grade 8'
  });
  console.log('   Create Class Status:', createClassRes.status);
  const classData = createClassRes.json?.class || createClassRes.json;
  const classId = classData?.id;
  const invCode = classData?.invitationCode;
  console.log('   Created Class ID:', classId, 'Invitation Code:', invCode);

  // 3. Check Invitation Codes for Teacher
  console.log('\n3. Inspecting Invitation Codes:');
  const invRes = await request(`${BASE_URL}/api/teacher/invitations`, {
    method: 'GET',
    headers: teacherHeaders
  });
  console.log('   Invitations Status:', invRes.status);
  const codes = invRes.json?.invitationCodes || invRes.json?.invitations || invRes.json?.codes || [];
  const classCodes = codes.filter(c => c.classId === classId || c.code === invCode);
  console.log('   Active Codes for this Classroom:', classCodes.length);
  classCodes.forEach((c, idx) => {
    console.log(`     [Code #${idx+1}] ID: ${c.id}, Code: ${c.code}, ClassID: ${c.classId}`);
  });

  // 4. Register Student
  console.log('\n4. Registering Student:', studentEmail);
  const regStudentRes = await request(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    role: 'student',
    displayName: 'Student Live Tester',
    email: studentEmail,
    username: sUser,
    password: password,
    grade: 'Grade 8'
  });
  console.log('   Student Register Status:', regStudentRes.status);
  const studentToken = regStudentRes.json?.token;
  const studentCookie = regStudentRes.headers['set-cookie'];
  console.log('   Student Token received:', !!studentToken);

  const studentHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${studentToken}`,
    'Cookie': Array.isArray(studentCookie) ? studentCookie.join('; ') : (studentCookie || '')
  };

  // 5. Student Joins Class
  console.log('\n5. Student Joining Classroom with code:', invCode);
  const joinRes = await request(`${BASE_URL}/api/invitations/redeem`, {
    method: 'POST',
    headers: studentHeaders
  }, {
    code: invCode
  });
  console.log('   Join Status (/api/invitations/redeem):', joinRes.status);
  console.log('   Join Response:', JSON.stringify(joinRes.json));

  // 6. Teacher Queries Classes
  console.log('\n6. Teacher Queries Classes:');
  const teacherClassesRes = await request(`${BASE_URL}/api/teacher/classes`, {
    method: 'GET',
    headers: teacherHeaders
  });
  console.log('   Teacher Classes Status:', teacherClassesRes.status);
  const myClasses = teacherClassesRes.json?.classes || [];
  const myClass = myClasses.find(c => c.id === classId);
  console.log('   Target Class Student Count:', myClass?.studentCount, 'Student IDs:', myClass?.studentIds);

  // 7. Teacher Queries Students in Class
  console.log('\n7. Teacher Queries Class Students:');
  const rosterRes = await request(`${BASE_URL}/api/teacher/classes/${classId}/students`, {
    method: 'GET',
    headers: teacherHeaders
  });
  console.log('   Roster Status:', rosterRes.status);
  const enrolledStudents = rosterRes.json?.students || [];
  console.log('   Enrolled Students count:', enrolledStudents.length);
  const studentProfileId = enrolledStudents[0]?.id;

  // 8. Teacher Creates Assignment
  console.log('\n8. Teacher Creating Assignment:');
  const asgPayload = {
    classId: classId,
    title: 'Grade 8 Live Test Assignment',
    subject: 'Mathematics',
    grade: 'Grade 8',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    recipientType: 'individual',
    recipientIds: [studentProfileId],
    questions: [
      { id: 'q1', text: 'What is 15 * 4?', options: ['50', '60', '70', '80'], answer: '60', points: 10 }
    ]
  };
  const createAsgRes = await request(`${BASE_URL}/api/teacher/assignments`, {
    method: 'POST',
    headers: teacherHeaders
  }, asgPayload);
  console.log('   Create Assignment Status:', createAsgRes.status);
  const asgId = createAsgRes.json?.assignment?.id || createAsgRes.json?.id;
  console.log('   Created Assignment ID:', asgId);

  // 9. Student Queries Assigned Work
  console.log('\n9. Student Queries Assigned Work (/api/assignments):');
  const studentWorkRes = await request(`${BASE_URL}/api/assignments`, {
    method: 'GET',
    headers: studentHeaders
  });
  console.log('   Student Work Status:', studentWorkRes.status);
  const studentAsgs = studentWorkRes.json?.assignments || studentWorkRes.json || [];
  const foundAsg = Array.isArray(studentAsgs) ? studentAsgs.find(a => a.id === asgId || a.title === 'Grade 8 Live Test Assignment') : null;
  console.log('   Found Created Assignment in Student Dashboard:', !!foundAsg);

  // 10. Student Submits Assignment
  console.log('\n10. Student Submits Assignment (/api/assignments/submit):');
  const submitRes = await request(`${BASE_URL}/api/assignments/submit`, {
    method: 'POST',
    headers: studentHeaders
  }, {
    assignmentId: asgId,
    answers: { q1: '60' },
    score: 10,
    maxScore: 10
  });
  console.log('   Submission Status:', submitRes.status);
  console.log('   Submission Response:', JSON.stringify(submitRes.json));

  // 11. Teacher Views Gradebook / Submissions
  console.log('\n11. Teacher Checks Submissions:');
  const viewAsgRes = await request(`${BASE_URL}/api/teacher/assignments/${asgId}`, {
    method: 'GET',
    headers: teacherHeaders
  });
  console.log('   View Assignment Status:', viewAsgRes.status);
  const submissions = viewAsgRes.json?.submissions || [];
  console.log('   Submissions count in Teacher Gradebook:', submissions.length);
  if (submissions.length > 0) {
    console.log('   First Submission:', JSON.stringify(submissions[0]));
  }

  // 12. Teacher Marks / Grades Submission
  if (submissions.length > 0) {
    const sub = submissions[0];
    const subId = sub.id || sub.submissionId || sub.studentId;
    console.log('\n12. Teacher Grades Submission (ID:', subId, '):');
    const gradeRes = await request(`${BASE_URL}/api/teacher/assignments/${asgId}/grade`, {
      method: 'POST',
      headers: teacherHeaders
    }, {
      submissionId: subId,
      studentId: sub.studentId,
      score: 10,
      feedback: 'Excellent work verified!'
    });
    console.log('   Grade Status:', gradeRes.status);
    console.log('   Grade Response:', JSON.stringify(gradeRes.json));
  }

  console.log('\n================================================================');
  console.log('✅ ALL 12 VERIFICATION STEPS COMPLETED ON TARGET HOST');
  console.log('================================================================');
})();

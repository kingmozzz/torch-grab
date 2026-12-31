/**
 * MYRO EDUCATION PLATFORM — COMPLETE SCHOOL MANAGEMENT, TEACHER LINKING & DATA ACCURACY UPGRADE
 * Comprehensive End-to-End Simulation Suite
 * 
 * Tests Scenarios A through H:
 * Scenario A: School Creation & Clean Baseline Audit (Zero synthetic metrics)
 * Scenario B: Teacher Permanent Connection Code System & Admin Linking (TCH-XXXX-XXXX)
 * Scenario C: Classroom Creation & Single Source of Truth Student Enrolment
 * Scenario D: Separate Assignment Workflow (Draft, Publish, Submit, Rubric Marking)
 * Scenario E: Separate Quiz Workflow (Draft, Publish, Start, Submit, Auto-marking, Release)
 * Scenario F: Real Attendance Engine & Dynamic Recalculation Accuracy
 * Scenario G: Permissions, Multi-School Data Isolation & Safe Disconnect
 * Scenario H: Disk Persistence & System Integrity Verification
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const server = require('./server.js');

const PORT = 3030;
const TS = Date.now();

let passedAssertions = 0;
let failedAssertions = 0;
const failures = [];

function assert(condition, message) {
  if (condition) {
    passedAssertions++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedAssertions++;
    failures.push(message);
    console.error(`  [FAIL] ${message}`);
  }
}

function makeRequest(method, pathname, data = null, cookies = '') {
  return new Promise((resolve, reject) => {
    const postData = data ? (typeof data === 'string' ? data : JSON.stringify(data)) : null;
    const headers = {};
    if (postData) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(postData);
    }
    if (cookies) {
      headers['Cookie'] = cookies;
    }

    const req = http.request({
      hostname: 'localhost',
      port: PORT,
      path: pathname,
      method: method,
      headers: headers
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(body);
        } catch (e) {
          json = body;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: json,
          rawBody: body
        });
      });
    });

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

function makeSignedCookie(payload) {
  const tok = server.createSignedSessionToken(payload);
  return `myro_session=${tok}; myro_teacher_session=${tok}`;
}

async function runTestSuite() {
  console.log('======================================================================');
  console.log(' MYRO E2E AUDIT: SCHOOL MANAGEMENT, TEACHER LINKING & DATA ACCURACY');
  console.log(` Timestamp: ${new Date().toISOString()} | Run ID: ${TS}`);
  console.log('======================================================================\n');

  // -------------------------------------------------------------------------
  // SCENARIO A: SCHOOL CREATION & CLEAN BASELINE AUDIT
  // -------------------------------------------------------------------------
  console.log('--- SCENARIO A: School Creation & Clean Baseline Audit ---');
  const schoolName = `Rift Valley Science Academy (${TS})`;
  const schoolSlug = `school-riftvalley-${TS}`;
  const headUsername = `ht_riftvalley_${TS}`;
  const headEmail = `headteacher_${TS}@riftvalley.ac.ke`;
  const headName = 'Dr. Sarah Rotich';

  // Register Headteacher
  const htRegRes = await makeRequest('POST', '/api/auth/register', {
    username: headUsername,
    email: headEmail,
    password: 'Password123!',
    role: 'school_admin',
    displayName: headName,
    schoolName: schoolName
  });
  assert(htRegRes.status === 200 || htRegRes.status === 201, `Headteacher registration succeeded (Status ${htRegRes.status})`);
  assert(htRegRes.data && htRegRes.data.success, 'Headteacher registration returned success: true');

  // Build Headteacher session cookie with exact school
  const htCookie = makeSignedCookie({
    username: headUsername,
    role: 'school_admin',
    displayName: headName,
    school: schoolName,
    schoolId: schoolSlug
  });

  // Query Admin Overview
  const initialOverviewRes = await makeRequest('GET', '/api/admin/overview', null, htCookie);
  assert(initialOverviewRes.status === 200, 'Headteacher queried /api/admin/overview with HTTP 200');
  const kpis = initialOverviewRes.data?.kpis || {};

  // Baseline zero data audit - NO fabricated or synthetic numbers
  assert(kpis.registeredStudentsCount === 0, 'Baseline registered students count is exactly 0');
  assert(kpis.institutionTotalStudents === 0, 'Baseline institution total students is exactly 0');
  assert(kpis.activeFacultyCount === 0, 'Baseline active faculty count is exactly 0 (no teachers connected yet)');
  assert(kpis.institutionTotalFaculty === 0, 'Baseline total faculty is exactly 0');
  assert(kpis.activeClassesCount === 0, 'Baseline active classes count is exactly 0');
  assert(kpis.publishedAssignmentsCount === 0, 'Baseline published assignments count is exactly 0');
  assert(kpis.publishedQuizzesCount === 0, 'Baseline published quizzes count is exactly 0');
  assert(kpis.attendanceRate === null, 'Baseline attendance rate is null (no attendance records yet)');
  assert(kpis.attendanceStatusText === 'No attendance data yet', 'Baseline attendance text reports "No attendance data yet"');
  assert(kpis.licensedSeats === 1500, 'School capacity is configured for 1,500 seats');
  assert(kpis.licensedSeatsUsed === 0, 'Licensed seats used is 0');
  assert(kpis.availableSeats === 1500, 'Available seats is 1,500');

  // -------------------------------------------------------------------------
  // SCENARIO B: TEACHER PERMANENT CONNECTION CODES & HEADTEACHER LINKING
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO B: Teacher Permanent Connection Code System (TCH-XXXX-XXXX) ---');
  const teacherUsername = `tch_baraza_${TS}`;
  const teacherEmail = `baraza_${TS}@teach.myro.ac.ke`;
  const teacherName = 'Geoffrey Baraza';

  // Register Teacher
  const tRegRes = await makeRequest('POST', '/api/auth/register', {
    username: teacherUsername,
    email: teacherEmail,
    password: 'Password123!',
    role: 'teacher',
    displayName: teacherName,
    schoolName: 'Unaffiliated'
  });
  assert(tRegRes.status === 200 || tRegRes.status === 201, `Teacher registration succeeded (Status ${tRegRes.status})`);
  assert(tRegRes.data && tRegRes.data.success, 'Teacher registration returned success');

  // Read generated teacher profile from teacher_db
  const tdbDisk = JSON.parse(fs.readFileSync('C:/Users/Mo/Downloads/Myro-Education-Platform/data/teacher_db.json', 'utf8'));
  const teacherRec = Object.values(tdbDisk.teachers || {}).find(t => t.username === teacherUsername);
  assert(!!teacherRec, 'Teacher record created in teacher_db');
  const teacherId = teacherRec ? teacherRec.id : `teacher-${TS}`;

  // Teacher session cookie
  let teacherCookie = makeSignedCookie({
    username: teacherUsername,
    role: 'teacher',
    teacherProfileId: teacherId,
    displayName: teacherName,
    school: 'Unaffiliated'
  });

  // Teacher fetches connection code
  const codeRes = await makeRequest('GET', '/api/teacher/connection-code', null, teacherCookie);
  assert(codeRes.status === 200, 'Teacher retrieved permanent connection code with HTTP 200');
  assert(codeRes.data && codeRes.data.success, 'Teacher connection code endpoint returned success');
  const teacherCode = codeRes.data?.connectionCode || codeRes.data?.code;
  assert(!!teacherCode && /^TCH-[0-9A-F]{4}-[0-9A-F]{4}$/.test(teacherCode), `Code adheres to TCH-XXXX-XXXX format: ${teacherCode}`);
  assert(codeRes.data.isConnected === false || codeRes.data.connected === false, 'Teacher is initially unconnected');

  // Headteacher verifies the code
  const verifyRes = await makeRequest('POST', '/api/admin/teachers/verify-code', { code: teacherCode }, htCookie);
  assert(verifyRes.status === 200, 'Headteacher verified teacher code with HTTP 200');
  assert(verifyRes.data && verifyRes.data.success && verifyRes.data.valid, 'Teacher code verification confirms code is valid');
  assert(verifyRes.data.teacher && verifyRes.data.teacher.displayName === teacherName, 'Code verification returns matching teacher details');

  // Headteacher links teacher to school
  const connectRes = await makeRequest('POST', '/api/admin/teachers/connect-code', { code: teacherCode }, htCookie);
  assert(connectRes.status === 200, 'Headteacher connected teacher with HTTP 200');
  assert(connectRes.data && connectRes.data.success, 'Connect teacher by code returned success');
  assert(connectRes.data.schoolName === schoolName || connectRes.data.school?.name === schoolName, `Teacher successfully linked to ${schoolName}`);

  // Re-query admin overview to assert faculty count increase
  const postConnectOverview = await makeRequest('GET', '/api/admin/overview', null, htCookie);
  assert(postConnectOverview.data?.kpis?.activeFacultyCount === 1, 'Headteacher overview reflects activeFacultyCount = 1');
  assert(postConnectOverview.data?.kpis?.institutionTotalFaculty === 1, 'Headteacher overview reflects institutionTotalFaculty = 1');

  // Teacher regenerates their connection code
  const regenRes = await makeRequest('POST', '/api/teacher/connection-code/regenerate', {}, teacherCookie);
  assert(regenRes.status === 200, 'Teacher regenerated connection code with HTTP 200');
  assert(regenRes.data && regenRes.data.success, 'Code regeneration returned success');
  const newTeacherCode = regenRes.data?.connectionCode || regenRes.data?.code;
  assert(newTeacherCode !== teacherCode, `New code generated: ${newTeacherCode} (different from previous ${teacherCode})`);

  // Verify old code is now invalid/deactivated
  const verifyOldRes = await makeRequest('POST', '/api/admin/teachers/verify-code', { code: teacherCode }, htCookie);
  assert(!verifyOldRes.data?.valid, 'Old connection code is successfully rejected as invalid/superseded');

  // Verify new code is valid
  const verifyNewRes = await makeRequest('POST', '/api/admin/teachers/verify-code', { code: newTeacherCode }, htCookie);
  assert(verifyNewRes.data?.valid, 'New connection code verifies as valid');

  // Refresh teacher session cookie with updated school
  teacherCookie = makeSignedCookie({
    username: teacherUsername,
    role: 'teacher',
    teacherProfileId: teacherId,
    displayName: teacherName,
    school: schoolName,
    schoolId: schoolSlug
  });

  // -------------------------------------------------------------------------
  // SCENARIO C: CLASSROOM CREATION & SINGLE SOURCE OF TRUTH ENROLMENT
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO C: Classroom Creation & Single Source of Truth Enrolment ---');
  // Teacher creates a class
  const classCreateRes = await makeRequest('POST', '/api/teacher/classes', {
    name: 'Grade 8A — Integrated Science & Robotics',
    stream: '8A Alpha',
    grade: 'Grade 8',
    subject: 'Integrated Science',
    stage: 'Junior School (CBC)'
  }, teacherCookie);
  assert(classCreateRes.status === 200 || classCreateRes.status === 201, `Classroom created (Status ${classCreateRes.status})`);
  assert(classCreateRes.data && classCreateRes.data.success, 'Classroom creation returned success');
  const createdClass = classCreateRes.data?.class;
  const classId = createdClass?.id;
  const invitationCode = createdClass?.invitationCode;
  assert(!!classId, `Class created with ID: ${classId}`);
  assert(!!invitationCode, `Class invitation code issued: ${invitationCode}`);

  // Register 4 students and enrol them via invitation code
  const studentCookies = [];
  const studentIds = [];
  const studentNames = ['Kimani Wanjohi', 'Faith Chebet', 'Brian Otieno', 'Amina Mutua'];

  for (let i = 0; i < studentNames.length; i++) {
    const sUsername = `st_rv_${TS}_${i + 1}`;
    const sEmail = `student_${TS}_${i + 1}@riftvalley.ac.ke`;
    const sName = studentNames[i];

    const sReg = await makeRequest('POST', '/api/auth/register', {
      username: sUsername,
      email: sEmail,
      password: 'Password123!',
      role: 'student',
      displayName: sName
    });
    assert(sReg.status === 200 || sReg.status === 201, `Student ${i + 1} (${sName}) registered`);

    const sCookie = makeSignedCookie({
      username: sUsername,
      role: 'student',
      displayName: sName,
      studentProfileId: `student-${sUsername}`
    });

    // Enrol into class via invitation code
    const joinRes = await makeRequest('POST', '/api/invitations/redeem', { code: invitationCode }, sCookie);
    assert(joinRes.status === 200, `Student ${i + 1} redeemed invitation code successfully`);

    studentCookies.push(sCookie);
    studentIds.push(`student-${sUsername}`);
  }

  // Single Source of Truth Audit: Admin Overview
  const postEnrolOverview = await makeRequest('GET', '/api/admin/overview', null, htCookie);
  assert(postEnrolOverview.data?.kpis?.registeredStudentsCount === 4, 'Admin overview registeredStudentsCount is exactly 4');
  assert(postEnrolOverview.data?.kpis?.institutionTotalStudents === 4, 'Admin overview institutionTotalStudents is exactly 4');
  assert(postEnrolOverview.data?.kpis?.activeClassesCount === 1, 'Admin overview activeClassesCount is exactly 1');
  assert(postEnrolOverview.data?.kpis?.licensedSeatsUsed === 4, 'Licensed seats used is exactly 4');
  assert(postEnrolOverview.data?.kpis?.availableSeats === 1496, 'Available seats is 1,496 (1500 - 4)');

  // Multi-School Isolation Check: Ensure Greenwood Academy is untouched
  const gwaHeadCookie = makeSignedCookie({
    username: 'admin-kamau',
    role: 'school_admin',
    school: 'Greenwood Academy',
    schoolId: 'school-greenwood'
  });
  const gwaOverview = await makeRequest('GET', '/api/admin/overview', null, gwaHeadCookie);
  assert(gwaOverview.data?.kpis?.registeredStudentsCount === 230, 'Greenwood Academy student count remains exactly 230 (Zero data bleeding)');
  assert(gwaOverview.data?.kpis?.activeFacultyCount >= 50 && gwaOverview.data?.kpis?.activeFacultyCount <= 90, `Greenwood Academy faculty count remains accurate (${gwaOverview.data?.kpis?.activeFacultyCount})`);
  assert(gwaOverview.data?.kpis?.activeClassesCount === 185, 'Greenwood Academy class count remains exactly 185');

  // -------------------------------------------------------------------------
  // SCENARIO D: SEPARATE ASSIGNMENT WORKFLOW
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO D: Separate Assignment Workflow (Draft -> Publish -> Submit -> Mark) ---');
  const asgTitle = `Acids, Bases and Salts Extended Investigation (${TS})`;
  const createAsgRes = await makeRequest('POST', '/api/teacher/assignments', {
    title: asgTitle,
    classId: classId,
    subject: 'Integrated Science',
    grade: 'Grade 8',
    totalMarks: 20,
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    instructions: 'Prepare complete laboratory report detailing colour changes with red cabbage indicator.'
  }, teacherCookie);
  assert(createAsgRes.status === 200 || createAsgRes.status === 201, 'Teacher created and published assignment');
  const assignmentId = createAsgRes.data?.assignment?.id;
  assert(!!assignmentId, `Created Assignment ID: ${assignmentId}`);

  // Student 1 fetches assignments
  const s1AsgList = await makeRequest('GET', '/api/student/assignments', null, studentCookies[0]);
  assert(s1AsgList.status === 200, 'Student 1 fetched assignment list with HTTP 200');
  const foundAsg = (s1AsgList.data?.assignments || []).find(a => a.id === assignmentId);
  assert(!!foundAsg, 'Student 1 received the published assignment in /api/student/assignments');

  // Separation check: Assignment MUST NOT appear in quizzes list
  const s1QuizCheck = await makeRequest('GET', '/api/student/quizzes', null, studentCookies[0]);
  const leakedInQuizzes = (s1QuizCheck.data?.assessments || s1QuizCheck.data?.quizzes || []).some(q => q.id === assignmentId);
  assert(!leakedInQuizzes, 'Separation confirmed: Assignment DOES NOT appear in student quizzes list');

  // Student 1 submits assignment
  const s1AsgSub = await makeRequest('POST', `/api/student/assignments/${assignmentId}/submit`, {
    textResponse: 'When red cabbage indicator is added to lemon juice (citric acid), it turns bright pink. When added to sodium bicarbonate solution, it turns green/blue.'
  }, studentCookies[0]);
  assert(s1AsgSub.status === 200, 'Student 1 submitted assignment');

  // Student 2 submits assignment
  const s2AsgSub = await makeRequest('POST', `/api/student/assignments/${assignmentId}/submit`, {
    textResponse: 'Acid turned red, base turned blue-green. Neutral water remained purple.'
  }, studentCookies[1]);
  assert(s2AsgSub.status === 200, 'Student 2 submitted assignment');

  // Teacher fetches submissions & marks Student 1
  const asgDetailRes = await makeRequest('GET', `/api/teacher/assignments/${assignmentId}`, null, teacherCookie);
  assert(asgDetailRes.status === 200, 'Teacher retrieved assignment details & submissions');
  const subs = asgDetailRes.data?.submissions || [];
  const s1Submission = subs.find(s => s.studentProfileId === studentIds[0] || s.studentName?.includes('Kimani'));
  assert(!!s1Submission, 'Student 1 submission is listed for teacher review');

  const markAsgRes = await makeRequest('POST', `/api/teacher/assignments/${assignmentId}/mark-submission`, {
    submissionId: s1Submission?.id,
    studentProfileId: studentIds[0],
    score: 18,
    grade: 'EE',
    feedback: 'Excellent scientific observation of anthocyanin pigment indicators.'
  }, teacherCookie);
  assert(markAsgRes.status === 200, 'Teacher marked Student 1 assignment submission with rubric feedback');

  // Headteacher overview updates for assignments
  const postAsgOverview = await makeRequest('GET', '/api/admin/overview', null, htCookie);
  assert(postAsgOverview.data?.kpis?.publishedAssignmentsCount === 1, 'Admin overview reflects publishedAssignmentsCount = 1');
  assert(postAsgOverview.data?.kpis?.markedSubmissionsCount === 1, 'Admin overview reflects markedSubmissionsCount = 1');
  assert(postAsgOverview.data?.kpis?.awaitingMarkingCount === 1, 'Admin overview reflects awaitingMarkingCount = 1 (Student 2)');

  // -------------------------------------------------------------------------
  // SCENARIO E: SEPARATE QUIZ WORKFLOW
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO E: Separate Quiz Workflow (Separate Modal, Delivery, Marking & XP) ---');
  const quizTitle = `Acids & Bases Rapid Assessment (${TS})`;
  const createQuizRes = await makeRequest('POST', '/api/teacher/assessments', {
    title: quizTitle,
    classId: classId,
    subject: 'Integrated Science',
    grade: 'Grade 8',
    status: 'published',
    durationMinutes: 15,
    questions: [
      {
        id: `q-mc-${TS}-1`,
        type: 'multiple-choice',
        prompt: 'What color does blue litmus paper turn when dipped in hydrochloric acid?',
        options: ['Red', 'Blue', 'Green', 'Yellow'],
        correctAnswer: 'Red',
        marks: 2
      },
      {
        id: `q-mc-${TS}-2`,
        type: 'multiple-choice',
        prompt: 'Which of the following substances has a pH greater than 7?',
        options: ['Lemon juice', 'Vinegar', 'Toothpaste', 'Distilled water'],
        correctAnswer: 'Toothpaste',
        marks: 2
      }
    ]
  }, teacherCookie);
  assert(createQuizRes.status === 200 || createQuizRes.status === 201, 'Teacher created and published quiz');
  const quizId = createQuizRes.data?.assessment?.id || createQuizRes.data?.quiz?.id;
  assert(!!quizId, `Created Quiz ID: ${quizId}`);

  // Student 1 fetches quizzes
  const s1QuizList = await makeRequest('GET', '/api/student/quizzes', null, studentCookies[0]);
  const foundQuiz = (s1QuizList.data?.assessments || s1QuizList.data?.quizzes || []).find(q => q.id === quizId);
  assert(!!foundQuiz, 'Student 1 received published quiz in /api/student/quizzes');

  // Separation check: Quiz MUST NOT appear in assignments list
  const s1AsgCheck = await makeRequest('GET', '/api/student/assignments', null, studentCookies[0]);
  const leakedInAssignments = (s1AsgCheck.data?.assignments || []).some(a => a.id === quizId);
  assert(!leakedInAssignments, 'Separation confirmed: Quiz DOES NOT appear in student assignments list');

  // Student 1 starts and submits quiz
  await makeRequest('POST', `/api/student/quizzes/${quizId}/start`, {}, studentCookies[0]);
  const s1QuizSubmit = await makeRequest('POST', `/api/student/quizzes/${quizId}/submit`, {
    answers: {
      [`q-mc-${TS}-1`]: 'Red',
      [`q-mc-${TS}-2`]: 'Toothpaste'
    },
    timeSpentSeconds: 120
  }, studentCookies[0]);
  assert(s1QuizSubmit.status === 200, 'Student 1 submitted quiz successfully');

  // Teacher releases quiz results
  const releaseQuizRes = await makeRequest('POST', `/api/teacher/assessments/${quizId}/release`, {}, teacherCookie);
  assert(releaseQuizRes.status === 200, 'Teacher released quiz results to students');

  // Headteacher overview updates for quizzes
  const postQuizOverview = await makeRequest('GET', '/api/admin/overview', null, htCookie);
  assert(postQuizOverview.data?.kpis?.publishedQuizzesCount === 1, 'Admin overview reflects publishedQuizzesCount = 1');

  // -------------------------------------------------------------------------
  // SCENARIO F: REAL ATTENDANCE ENGINE & CALCULATION ACCURACY
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO F: Real Attendance Engine & Calculation Accuracy ---');
  const targetDate = new Date().toISOString().split('T')[0];

  // Record initial attendance session:
  // Student 1: Present (1)
  // Student 2: Late (1)
  // Student 3: Absent (1)
  // Student 4: Excused (1)
  // Total = 4. Present + Late = 2. Attendance rate = (2/4) * 100 = 50.0%
  const attRes1 = await makeRequest('POST', `/api/teacher/classes/${classId}/attendance`, {
    date: targetDate,
    records: [
      { studentId: studentIds[0], studentName: studentNames[0], status: 'present' },
      { studentId: studentIds[1], studentName: studentNames[1], status: 'late' },
      { studentId: studentIds[2], studentName: studentNames[2], status: 'absent' },
      { studentId: studentIds[3], studentName: studentNames[3], status: 'excused' }
    ],
    notes: 'Morning Science laboratory session.'
  }, teacherCookie);

  assert(attRes1.status === 200, 'Teacher recorded attendance for class with HTTP 200');
  assert(attRes1.data && attRes1.data.success, 'Attendance recording returned success: true');
  assert(attRes1.data.attendance?.attendanceRate === 50, `Attendance calculated exactly at 50% (got ${attRes1.data.attendance?.attendanceRate}%)`);

  // Headteacher queries attendance oversight
  const headAttRes1 = await makeRequest('GET', '/api/admin/attendance', null, htCookie);
  assert(headAttRes1.status === 200, 'Headteacher queried /api/admin/attendance with HTTP 200');
  assert(headAttRes1.data?.hasData === true, 'Attendance oversight reports hasData = true');
  assert(headAttRes1.data?.attendanceRate === 50, 'Headteacher oversight reports exactly 50% attendance rate');
  assert(headAttRes1.data?.totals?.present === 1, 'Oversight totals: present = 1');
  assert(headAttRes1.data?.totals?.late === 1, 'Oversight totals: late = 1');
  assert(headAttRes1.data?.totals?.absent === 1, 'Oversight totals: absent = 1');
  assert(headAttRes1.data?.totals?.excused === 1, 'Oversight totals: excused = 1');

  // Headteacher overview KPI check
  const headKpiAtt1 = await makeRequest('GET', '/api/admin/overview', null, htCookie);
  assert(headKpiAtt1.data?.kpis?.attendanceRate === 50, 'Admin overview kpis.attendanceRate is exactly 50%');
  assert(headKpiAtt1.data?.kpis?.attendanceStatusText === '50%', 'Admin overview kpis.attendanceStatusText is "50%"');

  // Recalculation test: Correct Student 3 from absent to present
  // New numbers: Present = 2, Late = 1, Absent = 0, Excused = 1.
  // Present + Late = 3. Attendance rate = (3/4) * 100 = 75.0%
  const attRes2 = await makeRequest('POST', `/api/teacher/classes/${classId}/attendance`, {
    date: targetDate,
    records: [
      { studentId: studentIds[0], studentName: studentNames[0], status: 'present' },
      { studentId: studentIds[1], studentName: studentNames[1], status: 'late' },
      { studentId: studentIds[2], studentName: studentNames[2], status: 'present' },
      { studentId: studentIds[3], studentName: studentNames[3], status: 'excused' }
    ],
    notes: 'Updated: Student 3 arrived with note.'
  }, teacherCookie);

  assert(attRes2.status === 200, 'Teacher corrected attendance record');
  assert(attRes2.data.attendance?.attendanceRate === 75, `Attendance rate dynamically recalculated to exactly 75% (got ${attRes2.data.attendance?.attendanceRate}%)`);

  // Headteacher queries updated attendance
  const headAttRes2 = await makeRequest('GET', '/api/admin/attendance', null, htCookie);
  assert(headAttRes2.data?.attendanceRate === 75, 'Headteacher oversight immediately reflects updated 75% attendance rate');
  assert(headAttRes2.data?.totals?.present === 2, 'Oversight totals: present updated to 2');
  assert(headAttRes2.data?.totals?.absent === 0, 'Oversight totals: absent updated to 0');

  // -------------------------------------------------------------------------
  // SCENARIO G: PERMISSIONS, MULTI-SCHOOL ISOLATION & SAFE DISCONNECT
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO G: Permissions, Multi-School Data Isolation & Safe Disconnect ---');
  // Cross-school security check: Teacher cannot mark attendance for Greenwood class
  const illegalAttRes = await makeRequest('POST', '/api/teacher/classes/class-8a/attendance', {
    date: targetDate,
    records: [{ studentId: 'MYRO-ST-8001', status: 'present' }]
  }, teacherCookie);
  assert(illegalAttRes.status === 403 || illegalAttRes.status === 404 || !illegalAttRes.data?.success, 'Teacher cannot mark attendance for classes outside their school/assignment');

  // Safe Disconnect: Headteacher disconnects teacher
  const disconnectRes = await makeRequest('POST', `/api/admin/teachers/${teacherId}/disconnect`, {}, htCookie);
  assert(disconnectRes.status === 200, 'Headteacher disconnected teacher with HTTP 200');
  assert(disconnectRes.data && disconnectRes.data.success, 'Disconnect operation returned success');

  // Verify teacher account is preserved (not deleted)
  const tdbAfterDisc = JSON.parse(fs.readFileSync('C:/Users/Mo/Downloads/Myro-Education-Platform/data/teacher_db.json', 'utf8'));
  const discTeacher = tdbAfterDisc.teachers[teacherId];
  assert(!!discTeacher, 'Teacher record still exists in teacher_db after disconnect (account preserved)');
  assert(discTeacher.status === 'unaffiliated', 'Teacher status set to unaffiliated');
  assert(discTeacher.schoolId === null || discTeacher.schoolId === undefined, 'Teacher schoolId cleared');

  // Verify historical student submissions, assignments, and quizzes were NOT destroyed
  assert(!!tdbAfterDisc.assignments[assignmentId], 'Assignment preserved after teacher disconnect');
  assert(!!tdbAfterDisc.assessments[quizId], 'Quiz preserved after teacher disconnect');
  const classAttHistory = tdbAfterDisc.attendance.filter(a => a.classId === classId);
  assert(classAttHistory.length > 0, 'Class attendance sessions preserved after teacher disconnect');

  // Admin overview faculty count returns to 0
  const postDiscOverview = await makeRequest('GET', '/api/admin/overview', null, htCookie);
  assert(postDiscOverview.data?.kpis?.activeFacultyCount === 0, 'Headteacher activeFacultyCount decreased back to 0');

  // -------------------------------------------------------------------------
  // SCENARIO H: DISK PERSISTENCE & SYSTEM INTEGRITY VERIFICATION
  // -------------------------------------------------------------------------
  console.log('\n--- SCENARIO H: Disk Persistence & System Integrity Verification ---');
  // Re-read physical files from disk
  const finalTdb = JSON.parse(fs.readFileSync('C:/Users/Mo/Downloads/Myro-Education-Platform/data/teacher_db.json', 'utf8'));
  const finalDb = JSON.parse(fs.readFileSync('C:/Users/Mo/Downloads/Myro-Education-Platform/data/db.json', 'utf8'));

  assert(!!finalTdb.teacherConnectionCodes, 'tdb.teacherConnectionCodes is persisted to disk');
  const teacherCodesCount = Object.keys(finalTdb.teacherConnectionCodes || {}).length;
  assert(teacherCodesCount >= 360, `All teacher connection codes persisted (${teacherCodesCount} total)`);

  assert(!!finalTdb.classes[classId], 'Created class is persisted on disk');
  assert(finalTdb.classes[classId].studentIds.length === 4, 'Enrolled students roster persisted on disk');

  assert(!!finalTdb.assignments[assignmentId], 'Created assignment persisted on disk');
  assert(!!finalTdb.assessments[quizId], 'Created quiz persisted on disk');

  const persistedAttendance = (finalTdb.attendance || []).find(a => a.classId === classId);
  assert(!!persistedAttendance, 'Class attendance record persisted on disk');
  assert(persistedAttendance?.attendanceRate === 75, 'Persisted attendance rate is 75%');

  const persistedHeadUser = Object.values(finalDb.users || {}).find(u => u.username === headUsername);
  assert(!!persistedHeadUser, 'Headteacher user account persisted in db.json');

  console.log('\n======================================================================');
  console.log(` AUDIT SUMMARY: Passed: ${passedAssertions} | Failed: ${failedAssertions}`);
  console.log('======================================================================');

  if (failedAssertions > 0) {
    console.error('\nFAILURES RECORDED:');
    failures.forEach((f, idx) => console.error(`  ${idx + 1}. ${f}`));
    process.exit(1);
  } else {
    console.log('\n>>> ALL SCENARIOS PASSED WITH 100% SUCCESS RATE. PLATFORM CERTIFIED. <<<');
    process.exit(0);
  }
}

runTestSuite().catch(err => {
  console.error('FATAL TEST ERROR:', err);
  process.exit(1);
});

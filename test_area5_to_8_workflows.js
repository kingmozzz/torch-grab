/**
 * AREAS 5, 6, 7 & 8: WORKFLOW VERIFICATION SUITE
 * Validates Student, Teacher, Headteacher, Parent & Independent Learner flows against the live server.
 */

const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3030';
const ts = Date.now();

function assert(condition, message) {
  if (!condition) throw new Error(`ASSERTION FAILED: ${message}`);
  console.log(`  ✓ ${message}`);
}

async function runWorkflows() {
  console.log('====================================================================');
  console.log('AREAS 5 - 8: END-TO-END ROLE WORKFLOWS & RBAC VERIFICATION');
  console.log('Target Server:', BASE_URL);
  console.log('====================================================================\n');

  // Track temporary test records for clean teardown
  const tempUsernames = [];
  const tempProfileIds = [];
  const tempTeacherProfileIds = [];
  const tempAssignmentIds = [];
  const tempStudentIds = [];
  const tempInviteCodes = [];

  try {
    // =========================================================================
    // AREA 5: COMPLETE STUDENT WORKFLOW
    // =========================================================================
    console.log('[AREA 5] Complete Student Workflow Verification...');
    const studentUser = `stud_wf_${ts}`;
    const studentEmail = `${studentUser}@greenwood.ac.ke`;
    tempUsernames.push(studentUser);

    // 1. Signup & Grade Selection (Grade 7)
    const regStudentRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'Amina',
        lastName: 'Ochieng',
        username: studentUser,
        email: studentEmail,
        password: 'AminaSecure2026!',
        grade: 'Grade 7',
        role: 'student',
        learningOption: 'school',
        termsAccepted: true
      })
    }).then(r => r.json());
    assert(regStudentRes.success === true, 'Student registered successfully');
    assert(regStudentRes.user.grade === 'Grade 7' || regStudentRes.profile.grade === 'Grade 7', 'Grade 7 authoritatively selected and saved');
    const studentToken = regStudentRes.token;
    const studentProfileId = regStudentRes.user.studentProfileId || regStudentRes.profile?.id;
    tempProfileIds.push(studentProfileId);

    // 2. Initial Telemetry: Zero Baseline (0 mins, 0 XP, unassessed mastery)
    const headersStudent = { 'Authorization': `Bearer ${studentToken}` };
    const meRes = await fetch(`${BASE_URL}/api/student/me`, { headers: headersStudent }).then(r => r.json());
    assert(meRes.profile.studyTimeMinutes === 0, 'Baseline study time starts at exactly 0 minutes');
    assert(meRes.profile.totalXp === 0, 'Baseline EXP starts at exactly 0');
    assert(meRes.profile.level === 0 || meRes.profile.level === 1, 'Initial level is Level 0/1 Foundation');
    assert(Object.keys(meRes.profile.subjectMastery || {}).length === 0, 'Subject mastery begins at completely unassessed baseline');

    // 3. Active Study Session Tracking & Heartbeat
    const startStudy = await fetch(`${BASE_URL}/api/study/session/start`, {
      method: 'POST',
      headers: { ...headersStudent, 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectId: 'maths' })
    }).then(r => r.json());
    assert(startStudy.success === true, 'Study session started');
    const studySessionId = startStudy.sessionId;

    // Send active heartbeat
    const hbRes = await fetch(`${BASE_URL}/api/study/session/heartbeat`, {
      method: 'POST',
      headers: { ...headersStudent, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: studySessionId, intervalSeconds: 60 })
    }).then(r => r.json());
    assert(hbRes.success === true, 'Heartbeat recorded with activity tracking');

    // End study session
    const endStudy = await fetch(`${BASE_URL}/api/study/session/end`, {
      method: 'POST',
      headers: { ...headersStudent, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: studySessionId })
    }).then(r => r.json());
    assert(endStudy.success === true, 'Study session ended and audited');
    assert(endStudy.totalStudyTimeMinutes >= 1 || endStudy.activeMinutes >= 1, 'Study time incremented reliably via audited session');

    // 4. Revision & EXP Progression
    const revSubmit = await fetch(`${BASE_URL}/api/revision/submit-session`, {
      method: 'POST',
      headers: { ...headersStudent, 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionsCount: 5, correctCount: 5, durationSeconds: 120 })
    }).then(r => r.json());
    assert(revSubmit.success === true, 'Revision session submitted successfully');
    assert(revSubmit.earnedXp > 0 || revSubmit.xpAwarded > 0, `EXP awarded (+${revSubmit.earnedXp || revSubmit.xpAwarded} XP)`);

    // 5. Logout & Re-login: Persistence Check
    await fetch(`${BASE_URL}/api/auth/logout`, { method: 'POST', headers: headersStudent });
    const reLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: studentUser, password: 'AminaSecure2026!' })
    }).then(r => r.json());
    assert(reLogin.success === true, 'Student logged back in successfully');
    headersStudent.Authorization = `Bearer ${reLogin.token}`;
    const reProfile = await fetch(`${BASE_URL}/api/student/me`, { headers: headersStudent }).then(r => r.json());
    assert(reProfile.profile.grade === 'Grade 7', 'Grade 7 persisted across logout and login');
    assert(reProfile.profile.totalXp > 0, 'Accumulated EXP persisted across sessions');

    // =========================================================================
    // AREA 6: COMPLETE TEACHER WORKFLOW
    // =========================================================================
    console.log('\n[AREA 6] Complete Teacher Workflow Verification...');
    const teacherUser = `teach_wf_${ts}`;
    const teacherEmail = `${teacherUser}@greenwood.ac.ke`;
    tempUsernames.push(teacherUser);

    // 1. Authorised Teacher Registration
    const regTeacherRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'Robert',
        lastName: 'Mutua',
        username: teacherUser,
        email: teacherEmail,
        password: 'TeacherSecure2026!',
        role: 'teacher',
        plan: 'teacher_free',
        termsAccepted: true
      })
    }).then(r => r.json());
    assert(regTeacherRes.success === true, 'Teacher account registered successfully');
    assert(regTeacherRes.user.role === 'teacher', 'User assigned role "teacher"');
    const teacherToken = regTeacherRes.token;
    const teacherProfileId = regTeacherRes.user.teacherProfileId;
    tempTeacherProfileIds.push(teacherProfileId);
    const headersTeacher = { 'Authorization': `Bearer ${teacherToken}`, 'Content-Type': 'application/json' };

    // 2. Class Linking & Roster
    const teacherClasses = await fetch(`${BASE_URL}/api/teacher/classes`, { headers: headersTeacher }).then(r => r.json());
    assert(teacherClasses.success === true, 'Teacher classes list retrieved');
    assert(Array.isArray(teacherClasses.classes), 'Teacher assigned classes list is valid array');

    // 2b. Teacher generates invitation code for class-8a
    const inviteRes = await fetch(`${BASE_URL}/api/teacher/invitations`, {
      method: 'POST',
      headers: headersTeacher,
      body: JSON.stringify({
        schoolId: 'school-greenwood',
        classId: 'class-8a',
        maxUses: 10,
        expiryDays: 30
      })
    }).then(r => r.json());
    assert(inviteRes.success === true, 'Teacher generated class invitation code');
    const inviteCode = inviteRes.invitation.code;
    const inviteCodeId = inviteRes.invitation.id;
    tempInviteCodes.push(inviteCodeId);

    // 2c. Student joins class-8a via invitation code
    const redeemRes = await fetch(`${BASE_URL}/api/invitations/redeem`, {
      method: 'POST',
      headers: { ...headersStudent, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: inviteCode })
    }).then(r => r.json());
    assert(redeemRes.success === true, 'Student successfully joined class-8a via teacher invitation code');
    tempStudentIds.push(studentProfileId);

    // 3. Assignment Creation & Publishing
    const createAsgRes = await fetch(`${BASE_URL}/api/teacher/assignments`, {
      method: 'POST',
      headers: headersTeacher,
      body: JSON.stringify({
        title: `CBE Grade 8 Mathematics Term 1 Homework ${ts}`,
        subject: 'Mathematics',
        classId: 'class-8a',
        publishImmediately: true,
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        totalMarks: 30,
        instructions: 'Solve algebraic equations showing working steps.',
        status: 'published'
      })
    }).then(r => r.json());
    assert(createAsgRes.success === true, 'Teacher created and published assignment');
    const asgId = createAsgRes.assignment?.id || createAsgRes.id;
    assert(Boolean(asgId), `Assignment ID created: ${asgId}`);
    tempAssignmentIds.push(asgId);

    // 4. Student Submission
    const submitAsgRes = await fetch(`${BASE_URL}/api/assignments/submit`, {
      method: 'POST',
      headers: { ...headersStudent, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assignmentId: asgId,
        studentId: studentProfileId,
        answers: { q1: '2x + 5 = 15 => x = 5', q2: 'y = 4' }
      })
    }).then(r => r.json());
    assert(submitAsgRes.success === true, 'Student successfully submitted assignment');

    // 5. Teacher Marking & Feedback Return
    const markRes = await fetch(`${BASE_URL}/api/teacher/assignments/${asgId}/mark`, {
      method: 'POST',
      headers: headersTeacher,
      body: JSON.stringify({
        studentId: studentProfileId,
        marksAwarded: 28,
        feedback: 'Excellent mathematical working and clear step-by-step logic.',
        returnWork: true
      })
    }).then(r => r.json());
    assert(markRes.success === true, 'Teacher successfully graded submission and issued feedback');

    // =========================================================================
    // AREA 7: COMPLETE HEADTEACHER WORKFLOW
    // =========================================================================
    console.log('\n[AREA 7] Complete Headteacher Workflow & RBAC Verification...');
    // Login as owner / school admin to obtain headteacher authority
    const ownerAuth = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'kingmo', password: 'Password123!' })
    }).then(r => r.json());
    const adminToken = ownerAuth.token;
    const headersAdmin = { 'Authorization': `Bearer ${adminToken}` };

    // 1. School Permissions & Overview
    const adminOverview = await fetch(`${BASE_URL}/api/admin/overview`, { headers: headersAdmin }).then(r => r.json());
    assert(adminOverview.success === true, 'Headteacher overview retrieved');
    assert(adminOverview.school?.name === 'Greenwood Academy Nairobi', 'Institution verified as Greenwood Academy Nairobi');
    assert(adminOverview.kpis && (adminOverview.kpis.registeredStudentsCount !== undefined || adminOverview.kpis.institutionTotalStudents !== undefined), 'School-wide KPIs retrieved');

    // 2. Faculty Staff Oversight
    const facultyRes = await fetch(`${BASE_URL}/api/admin/faculty`, { headers: headersAdmin }).then(r => r.json());
    assert(facultyRes.success === true, 'Faculty staff roster retrieved for administrative review');
    assert(Array.isArray(facultyRes.faculty), 'Faculty list is an array');

    // 3. Class Cohorts Oversight
    const classesRes = await fetch(`${BASE_URL}/api/admin/classes`, { headers: headersAdmin }).then(r => r.json());
    assert(classesRes.success === true, 'Class cohorts roster retrieved');
    assert(Array.isArray(classesRes.classes), 'Classes roster is an array');

    // 4. Strict RBAC Block: Student token attempting to access headteacher overview must be DENIED (HTTP 403)
    const forbiddenRes = await fetch(`${BASE_URL}/api/admin/overview`, { headers: headersStudent });
    assert(forbiddenRes.status === 403, 'RBAC Enforced: Student session accessing /api/admin/overview returned HTTP 403 Forbidden');

    // =========================================================================
    // AREA 8: PARENT LINKING & INDEPENDENT LEARNER FEATURES
    // =========================================================================
    console.log('\n[AREA 8] Parent Linking & Independent Learner Verification...');
    const indepUser = `indep_wf_${ts}`;
    const indepEmail = `${indepUser}@myro.africa`;
    const parentEmail = `parent_${ts}@family.co.ke`;
    tempUsernames.push(indepUser);
    tempUsernames.push(('parent_' + indepUser).substring(0, 24));

    // 1. Independent Learner Registration with Linked Parent
    const regIndepRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'Tariq',
        lastName: 'Mwangi',
        username: indepUser,
        email: indepEmail,
        password: 'TariqSecure2026!',
        grade: 'Grade 8',
        role: 'independent',
        plan: 'independent_learning',
        parentName: 'Fatuma Mwangi',
        parentEmail: parentEmail,
        parentPassword: 'ParentSecure2026!',
        termsAccepted: true
      })
    }).then(r => r.json());
    assert(regIndepRes.success === true, 'Independent Learner registered with linked parent');
    assert(regIndepRes.redirect === '/independent', 'Redirects to /independent portal');
    const indepToken = regIndepRes.token;
    tempProfileIds.push(regIndepRes.user.studentProfileId || regIndepRes.profile?.id);

    // 2. Parent Login & Dashboard
    const parentLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: parentEmail, password: 'ParentSecure2026!' })
    }).then(r => r.json());
    assert(parentLogin.success === true, 'Linked parent logged in successfully');
    assert(parentLogin.redirect === '/parent', 'Parent redirected to /parent portal');

    const parentDash = await fetch(`${BASE_URL}/api/parent/dashboard`, {
      headers: { 'Authorization': `Bearer ${parentLogin.token}` }
    }).then(r => r.json());
    assert(parentDash.success === true, 'Parent dashboard data fetched');
    assert(Array.isArray(parentDash.subjectPerformance), 'Subject performance metrics retrieved for linked student');

    // 3. Independent Learner Revision & Study Features
    const headersIndep = { 'Authorization': `Bearer ${indepToken}` };
    const flashcardsRes = await fetch(`${BASE_URL}/api/revision/questions?grade=Grade%208`, { headers: headersIndep }).then(r => r.json());
    assert(flashcardsRes.success === true, 'Independent learning curriculum questions retrieved for Grade 8');
    assert(Array.isArray(flashcardsRes.questions), 'Questions array available for independent practice');

    console.log('\n====================================================================');
    console.log('AREAS 5 - 8 RESULTS: ALL WORKFLOWS PASSED 100%');
    console.log('====================================================================\n');

  } finally {
    // Clean up ONLY temporary workflow test records
    console.log('[CLEANUP] Removing temporary workflow test records...');
    const dbPath = path.join(__dirname, 'data', 'db.json');
    const teacherDbPath = path.join(__dirname, 'data', 'teacher_db.json');

    const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const tdb = JSON.parse(fs.readFileSync(teacherDbPath, 'utf8'));

    // Remove temp users from db.json
    tempUsernames.forEach(u => {
      if (db.users && db.users[u]) delete db.users[u];
    });
    tempProfileIds.forEach(p => {
      if (db.profiles && db.profiles[p]) delete db.profiles[p];
    });

    // Remove temp teachers from teacher_db.json
    tempTeacherProfileIds.forEach(t => {
      if (tdb.teachers && tdb.teachers[t]) delete tdb.teachers[t];
    });
    // Remove temp assignments from teacher_db.json
    tempAssignmentIds.forEach(a => {
      if (tdb.assignments && tdb.assignments[a]) delete tdb.assignments[a];
      if (tdb.submissions && tdb.submissions[a]) delete tdb.submissions[a];
    });
    // Remove temp students and class roster entries from teacher_db.json
    tempStudentIds.forEach(s => {
      if (tdb.students && tdb.students[s]) delete tdb.students[s];
      if (tdb.classes && tdb.classes['class-8a'] && Array.isArray(tdb.classes['class-8a'].studentIds)) {
        tdb.classes['class-8a'].studentIds = tdb.classes['class-8a'].studentIds.filter(id => id !== s);
        tdb.classes['class-8a'].studentCount = tdb.classes['class-8a'].studentIds.length;
      }
    });
    // Remove temp invitation codes from teacher_db.json
    tempInviteCodes.forEach(c => {
      if (tdb.invitationCodes && tdb.invitationCodes[c]) delete tdb.invitationCodes[c];
    });

    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
    fs.writeFileSync(teacherDbPath, JSON.stringify(tdb, null, 2), 'utf8');
    console.log(`Cleaned up ${tempUsernames.length} temporary users, leaving authoritative accounts completely intact.`);
  }
}

runWorkflows().catch(err => {
  console.error('Workflow tests failed:', err);
  process.exit(1);
});

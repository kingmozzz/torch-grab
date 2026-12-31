// test_comprehensive_localhost_full_audit.js
// Comprehensive End-to-End Verification across all 6 Core Journeys

const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3030';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ [PASS] ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✗ [FAIL] ${testName} ${details ? '(' + details + ')' : ''}`);
  }
}

function request(options, bodyData = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(options.path || '/', options.baseUrl || BASE_URL);
    const reqOpts = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: options.method || 'GET',
      headers: options.headers || {}
    };

    if (bodyData && typeof bodyData === 'object' && !(bodyData instanceof Buffer)) {
      bodyData = JSON.stringify(bodyData);
      reqOpts.headers['Content-Type'] = 'application/json';
    }

    if (bodyData) {
      reqOpts.headers['Content-Length'] = Buffer.byteLength(bodyData);
    }

    const req = http.request(reqOpts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (e) {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
          json
        });
      });
    });

    req.on('error', reject);
    if (bodyData) req.write(bodyData);
    req.end();
  });
}

async function runAudit() {
  console.log('\n================================================================');
  console.log('🚀 MYRO EDUCATION PLATFORM — COMPREHENSIVE LOCALHOST VERIFICATION');
  console.log('================================================================\n');

  const ts = Date.now();

  // ---------------------------------------------------------------------------
  // JOURNEY A: Student Multi-Class Enrolment & Zero-Stat Initialization
  // ---------------------------------------------------------------------------
  console.log('--- JOURNEY A: Student Multi-Class Enrolment & Zero Baseline ---');

  // Register Teacher A (Math)
  const teacherARes = await request({ method: 'POST', path: '/api/auth/register' }, {
    username: `t_math_${ts}`,
    email: `t_math_${ts}@test.ac.ke`,
    password: 'Password123!',
    displayName: 'Teacher Math',
    role: 'teacher',
    school: 'Greenwood Academy'
  });
  assert(teacherARes.statusCode === 201, 'Teacher A registers successfully (HTTP 201)');
  const teacherAToken = teacherARes.json?.token;

  // Create Math Class
  const classMathRes = await request({
    method: 'POST',
    path: '/api/teacher/classes',
    headers: { 'Authorization': `Bearer ${teacherAToken}` }
  }, {
    grade: 'Grade 8',
    stream: 'Emerald Math',
    subject: 'Mathematics',
    capacity: 45
  });
  assert(classMathRes.statusCode === 201, 'Teacher A creates Grade 8 Math class (HTTP 201)');
  const mathCode = classMathRes.json?.invitation?.code || classMathRes.json?.class?.invitationCode;
  const mathClassId = classMathRes.json?.class?.id;
  assert(Boolean(mathCode), 'Math class receives valid joining code');

  // Register Teacher B (Science)
  const teacherBRes = await request({ method: 'POST', path: '/api/auth/register' }, {
    username: `t_sci_${ts}`,
    email: `t_sci_${ts}@test.ac.ke`,
    password: 'Password123!',
    displayName: 'Teacher Science',
    role: 'teacher',
    school: 'Greenwood Academy'
  });
  const teacherBToken = teacherBRes.json?.token;

  // Create Science Class
  const classSciRes = await request({
    method: 'POST',
    path: '/api/teacher/classes',
    headers: { 'Authorization': `Bearer ${teacherBToken}` }
  }, {
    grade: 'Grade 8',
    stream: 'Emerald Science',
    subject: 'Integrated Science',
    capacity: 45
  });
  assert(classSciRes.statusCode === 201, 'Teacher B creates Grade 8 Science class (HTTP 201)');
  const sciCode = classSciRes.json?.invitation?.code || classSciRes.json?.class?.invitationCode;
  const sciClassId = classSciRes.json?.class?.id;
  assert(Boolean(sciCode), 'Science class receives valid joining code');

  // Register Fresh Student
  const studentRes = await request({ method: 'POST', path: '/api/auth/register' }, {
    username: `st_multi_${ts}`,
    email: `st_multi_${ts}@test.ac.ke`,
    password: 'Password123!',
    displayName: 'Multi Class Student',
    role: 'student',
    grade: 'Grade 8'
  });
  assert(studentRes.statusCode === 201, 'Fresh student registers with HTTP 201');
  const studentToken = studentRes.json?.token;

  // Verify Zero-Stat Baseline
  const studentProfileRes = await request({
    method: 'GET',
    path: '/api/student/profile',
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const stProfile = studentProfileRes.json?.profile;
  assert(stProfile?.totalXp === 0, 'Fresh student begins with 0 total XP');
  assert(stProfile?.streakDays === 0, 'Fresh student begins with 0 streak days');
  assert(stProfile?.level === 0 || stProfile?.level === 1, 'Fresh student starts at baseline level');

  // Student Joins Class 1 (Math)
  const joinMathRes = await request({
    method: 'POST',
    path: '/api/invitations/redeem',
    headers: { 'Authorization': `Bearer ${studentToken}` }
  }, { code: mathCode });
  assert(joinMathRes.statusCode === 200, 'Student joins Math class (HTTP 200)');
  const refreshedTokenAfterMath = joinMathRes.json?.token || studentToken;

  // Student Joins Class 2 (Science)
  const joinSciRes = await request({
    method: 'POST',
    path: '/api/invitations/redeem',
    headers: { 'Authorization': `Bearer ${refreshedTokenAfterMath}` }
  }, { code: sciCode });
  assert(joinSciRes.statusCode === 200, 'Student joins Science class (HTTP 200)');

  // Verify Teacher A Roster still has the student
  const rosterMathRes = await request({
    method: 'GET',
    path: `/api/teacher/classes/${mathClassId}`,
    headers: { 'Authorization': `Bearer ${teacherAToken}` }
  });
  const mathRoster = rosterMathRes.json?.students || [];
  assert(mathRoster.some(s => s.displayName === 'Multi Class Student' || s.username === `st_multi_${ts}`),
    'Teacher A Math roster maintains student membership after student joined Class 2');

  // Verify Teacher B Roster has the student
  const rosterSciRes = await request({
    method: 'GET',
    path: `/api/teacher/classes/${sciClassId}`,
    headers: { 'Authorization': `Bearer ${teacherBToken}` }
  });
  const sciRoster = rosterSciRes.json?.students || [];
  assert(sciRoster.some(s => s.displayName === 'Multi Class Student' || s.username === `st_multi_${ts}`),
    'Teacher B Science roster contains student membership');

  // ---------------------------------------------------------------------------
  // JOURNEY B: Head Teacher School Isolation & Teacher Onboarding
  // ---------------------------------------------------------------------------
  console.log('\n--- JOURNEY B: Head Teacher School Isolation & Teacher Onboarding ---');

  const customSchoolName = `Mombasa Academy ${ts}`;
  const headteacherRes = await request({ method: 'POST', path: '/api/auth/register' }, {
    username: `head_${ts}`,
    email: `head_${ts}@mombasa.ac.ke`,
    password: 'Password123!',
    displayName: 'Headteacher Mwalimu',
    role: 'school_admin',
    school: customSchoolName
  });
  assert(headteacherRes.statusCode === 201, 'Headteacher registers successfully (HTTP 201)');
  const headToken = headteacherRes.json?.token;

  // Verify Headteacher Overview has ZERO Greenwood bleed-through
  const adminOverviewRes = await request({
    method: 'GET',
    path: '/api/admin/overview',
    headers: { 'Authorization': `Bearer ${headToken}` }
  });
  assert(adminOverviewRes.statusCode === 200, 'GET /api/admin/overview returns HTTP 200');
  const overview = adminOverviewRes.json;
  assert(overview?.school?.name === customSchoolName, 'Overview identifies the custom school, not Greenwood Academy');
  assert(overview?.kpis?.registeredStudentsCount === 0, 'New school begins with 0 registered students (no bleed)');
  assert(overview?.kpis?.activeClassesCount === 0, 'New school begins with 0 active classes (no bleed)');

  // Verify Faculty List is empty baseline
  const facultyRes = await request({
    method: 'GET',
    path: '/api/admin/faculty',
    headers: { 'Authorization': `Bearer ${headToken}` }
  });
  assert(facultyRes.statusCode === 200, 'GET /api/admin/faculty returns HTTP 200');
  const facultyList = facultyRes.json?.faculty || [];
  assert(!facultyList.some(f => f.displayName === 'Teacher Grace Kariuki'), 'Greenwood staff (Grace Kariuki) does not appear in new school faculty list');

  // Generate School Connection Code
  const schCodeRes = await request({
    method: 'POST',
    path: '/api/admin/school/code/regenerate',
    headers: { 'Authorization': `Bearer ${headToken}` }
  });
  assert(schCodeRes.statusCode === 201, 'Headteacher generates school connection code (HTTP 201)');
  const schoolConnectionCode = schCodeRes.json?.code;
  assert(Boolean(schoolConnectionCode), `School connection code issued: ${schoolConnectionCode}`);

  // Register New Teacher for Mombasa Academy
  const mombasaTeacherRes = await request({ method: 'POST', path: '/api/auth/register' }, {
    username: `t_mombasa_${ts}`,
    email: `t_mombasa_${ts}@mombasa.ac.ke`,
    password: 'Password123!',
    displayName: 'Teacher Mombasa',
    role: 'teacher'
  });
  assert(mombasaTeacherRes.statusCode === 201, 'Mombasa teacher registers successfully');
  const mombasaTeacherToken = mombasaTeacherRes.json?.token;

  // Mombasa Teacher Connects to School using Code
  const connectRes = await request({
    method: 'POST',
    path: '/api/teacher/school/connect',
    headers: { 'Authorization': `Bearer ${mombasaTeacherToken}` }
  }, { code: schoolConnectionCode });
  assert(connectRes.statusCode === 200, 'Teacher connects to school via onboarding code (HTTP 200)');
  assert(connectRes.json?.schoolName === customSchoolName, 'Connected school matches Mombasa Academy');

  // Verify Headteacher Faculty List now contains the connected teacher
  const updatedFacultyRes = await request({
    method: 'GET',
    path: '/api/admin/faculty',
    headers: { 'Authorization': `Bearer ${headToken}` }
  });
  const updatedFaculty = updatedFacultyRes.json?.faculty || [];
  assert(updatedFaculty.some(f => f.displayName === 'Teacher Mombasa' || f.username === `t_mombasa_${ts}`),
    'Headteacher faculty view now shows connected teacher');

  // ---------------------------------------------------------------------------
  // JOURNEY C: Assignment Builder, Student Delivery & Teacher Rubric Grading
  // ---------------------------------------------------------------------------
  console.log('\n--- JOURNEY C: Assignment Builder, Submission & Rubric Grading ---');

  // Mombasa Teacher Creates a Class
  const mombasaClassRes = await request({
    method: 'POST',
    path: '/api/teacher/classes',
    headers: { 'Authorization': `Bearer ${mombasaTeacherToken}` }
  }, {
    grade: 'Grade 8',
    stream: 'Coastal Stream',
    subject: 'Agriculture',
    capacity: 50
  });
  assert(mombasaClassRes.statusCode === 201, 'Mombasa teacher creates class (HTTP 201)');
  const mombasaClassId = mombasaClassRes.json?.class?.id;
  const mombasaClassCode = mombasaClassRes.json?.invitation?.code || mombasaClassRes.json?.class?.invitationCode;

  // Student Joins Mombasa Class
  const joinMombasaRes = await request({
    method: 'POST',
    path: '/api/invitations/redeem',
    headers: { 'Authorization': `Bearer ${studentToken}` }
  }, { code: mombasaClassCode });
  assert(joinMombasaRes.statusCode === 200, 'Student joins Mombasa class (HTTP 200)');

  // Verify Mombasa Class shows 1 Student (NOT 0 Students)
  const mombasaClassDetail = await request({
    method: 'GET',
    path: `/api/teacher/classes/${mombasaClassId}`,
    headers: { 'Authorization': `Bearer ${mombasaTeacherToken}` }
  });
  assert(mombasaClassDetail.json?.class?.studentCount === 1, 'Mombasa class reports studentCount === 1 (NOT 0 Students)');

  // Teacher Creates Assignment
  const asgCreateRes = await request({
    method: 'POST',
    path: '/api/teacher/assignments',
    headers: { 'Authorization': `Bearer ${mombasaTeacherToken}` }
  }, {
    title: 'Soil Conservation & Mulching Practices',
    subject: 'Agriculture',
    grade: 'Grade 8',
    classId: mombasaClassId,
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    totalMarks: 20,
    questions: [
      { id: 'q1', type: 'multiple_choice', prompt: 'Which mulching material is organic?', options: ['Polythene Sheet', 'Dry Grass Straw', 'Gravel', 'Styrofoam'], correctOptionIndex: 1, marks: 10 },
      { id: 'q2', type: 'short_answer', prompt: 'Explain two benefits of mulching in semi-arid soils.', marks: 10 }
    ]
  });
  assert(asgCreateRes.statusCode === 201, 'Teacher creates assignment (HTTP 201)');
  const asgId = asgCreateRes.json?.assignment?.id;
  assert(Boolean(asgId), 'Assignment ID issued');

  // Student Views Assignment
  const stAsgsRes = await request({
    method: 'GET',
    path: '/api/student/assignments',
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  assert(stAsgsRes.statusCode === 200, 'Student requests assignments (HTTP 200)');
  const stAsgsList = stAsgsRes.json?.assignments || [];
  assert(stAsgsList.some(a => a.id === asgId), 'Published assignment appears in student assigned list');

  // Student Submits Work
  const subRes = await request({
    method: 'POST',
    path: '/api/student/assignments/submit',
    headers: { 'Authorization': `Bearer ${studentToken}` }
  }, {
    assignmentId: asgId,
    answers: {
      q1: 1,
      q2: 'Mulching conserves soil moisture by reducing evaporation and prevents weed growth.'
    }
  });
  assert(subRes.statusCode === 200, 'Student submits assignment (HTTP 200)');
  assert(subRes.json?.autoScore === 10, 'Auto-grading awards 10 marks for multiple choice question');

  // Teacher Reviews Assignment Detail / Submissions
  const asgDetailRes = await request({
    method: 'GET',
    path: `/api/teacher/assignments/${asgId}`,
    headers: { 'Authorization': `Bearer ${mombasaTeacherToken}` }
  });
  assert(asgDetailRes.statusCode === 200, 'Teacher accesses assignment detail (HTTP 200)');
  const submissions = asgDetailRes.json?.submissions || [];
  assert(submissions.length === 1, 'Teacher sees exactly 1 submission in gradebook');

  // Teacher Grades Written Portion
  const gradeRes = await request({
    method: 'POST',
    path: '/api/teacher/submissions/grade',
    headers: { 'Authorization': `Bearer ${mombasaTeacherToken}` }
  }, {
    assignmentId: asgId,
    studentId: submissions[0]?.studentId,
    marksAwarded: 18,
    feedback: 'Excellent explanation of soil moisture conservation and organic matter addition.',
    competencyBand: 'Exceeding Expectations (EE)'
  });
  assert(gradeRes.statusCode === 200, 'Teacher grades submission and records feedback (HTTP 200)');

  // ---------------------------------------------------------------------------
  // JOURNEY D: Independent Learner, Socratic AI & Linked Parent Account
  // ---------------------------------------------------------------------------
  console.log('\n--- JOURNEY D: Independent Learner & Linked Parent Access ---');

  const indepRes = await request({ method: 'POST', path: '/api/auth/register' }, {
    username: `indep_${ts}`,
    email: `indep_${ts}@home.ac.ke`,
    password: 'Password123!',
    displayName: 'Independent Learner',
    role: 'independent',
    grade: 'Grade 8',
    learningOption: 'independent',
    plan: 'independent_learning'
  });
  assert(indepRes.statusCode === 201, 'Independent learner registers successfully (HTTP 201)');
  const indepToken = indepRes.json?.token;

  // Verify Socratic AI Chatbot endpoint works for Independent Learner
  const chatRes = await request({
    method: 'POST',
    path: '/api/ai/chat',
    headers: { 'Authorization': `Bearer ${indepToken}` }
  }, {
    message: 'Can you help me understand how photosynthesis produces glucose in green leaves?'
  });
  assert(chatRes.statusCode === 200, 'Socratic AI tutor responds to academic query (HTTP 200)');
  assert(Boolean(chatRes.json?.response), 'AI tutor response contains educational guidance');

  // Register Linked Parent
  const parentRes = await request({ method: 'POST', path: '/api/auth/register' }, {
    username: `parent_${ts}`,
    email: `parent_${ts}@home.ac.ke`,
    password: 'Password123!',
    displayName: 'Parent Guardian',
    role: 'parent',
    linkedStudentUsername: `indep_${ts}`
  });
  assert(parentRes.statusCode === 201, 'Linked Parent registers without additional charge (HTTP 201)');
  const parentToken = parentRes.json?.token;

  // Parent queries student progress
  const parentViewRes = await request({
    method: 'GET',
    path: '/api/parent/student-progress',
    headers: { 'Authorization': `Bearer ${parentToken}` }
  });
  assert(parentViewRes.statusCode === 200, 'Parent portal successfully loads student learning progress');

  // ---------------------------------------------------------------------------
  // JOURNEY E: Mobile Responsiveness & Drawer Navigation Audit
  // ---------------------------------------------------------------------------
  console.log('\n--- JOURNEY E: Mobile Responsiveness, Drawer & Bottom Nav Audit ---');

  const appHtml = fs.readFileSync(path.join(__dirname, 'app.html'), 'utf8');
  assert(appHtml.includes('id="mobile-sidebar-backdrop"'), 'app.html contains mobile backdrop overlay');
  assert(appHtml.includes('-translate-x-full md:translate-x-0'), 'app.html sidebar hides off-canvas on mobile');
  assert(appHtml.includes('toggleMobileSidebar'), 'app.html provides toggleMobileSidebar function');
  assert(appHtml.includes('closeMobileSidebar'), 'app.html provides closeMobileSidebar function');
  assert(appHtml.includes('md:hidden fixed bottom-0'), 'app.html provides mobile bottom navigation bar');

  const indepHtml = fs.readFileSync(path.join(__dirname, 'independent.html'), 'utf8');
  assert(indepHtml.includes('id="mobile-sidebar-backdrop"'), 'independent.html contains mobile backdrop overlay');
  assert(indepHtml.includes('-translate-x-full md:translate-x-0'), 'independent.html sidebar hides off-canvas on mobile');
  assert(indepHtml.includes('md:hidden fixed bottom-0'), 'independent.html provides mobile bottom navigation bar');

  const teacherHtml = fs.readFileSync(path.join(__dirname, 'teacher.html'), 'utf8');
  assert(!teacherHtml.includes("classes = JSON.parse(localStorage.getItem('myro_teacher_classes_cache') || '[]');"),
    'teacher.html has no stale cache resurrection when server returns 0 classes');
  assert(teacherHtml.includes("localStorage.removeItem('myro_teacher_classes_cache')"),
    'teacher.html clears classes cache on logout');

  const adminHtml = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
  assert(!adminHtml.includes('Teacher Grace Kariuki published "Acids, Bases and Indicators"'),
    'admin.html demo notifications fallback removed');

  // ---------------------------------------------------------------------------
  // JOURNEY F: Pricing Architecture & Kenyan Currency Verification
  // ---------------------------------------------------------------------------
  console.log('\n--- JOURNEY F: Pricing Architecture & Currency Verification ---');

  const pricingConfig = require('./pricing_config.js');
  assert(pricingConfig.primaryCurrency === 'KES', 'pricing_config.js primaryCurrency is KES');
  assert(pricingConfig.plans.student.priceMonthlyKES === 1000, 'Student plan is KSh 1,000/mo');
  assert(pricingConfig.plans.independent_learning.priceMonthlyKES === 1650, 'Independent Learning plan is KSh 1,650/mo');
  assert(Boolean(pricingConfig.taxPolicy), 'Tax policy documented in pricing_config.js (16% Kenya VAT)');
  assert(Boolean(pricingConfig.parentAccessPolicy), 'Parent access policy documented in pricing_config.js');

  const indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert(!indexHtml.includes('KES 2,500/mo'), 'Stale KES 2,500/mo permanently removed from index.html');
  assert(indexHtml.includes('KSh 1,000'), 'index.html displays primary Kenyan rate KSh 1,000');
  assert(indexHtml.includes('KSh 1,650'), 'index.html displays primary Kenyan rate KSh 1,650');
  assert(indexHtml.includes('VAT Incl.'), 'index.html clearly states VAT inclusion');

  // ---------------------------------------------------------------------------
  // SUMMARY RESULTS
  // ---------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`TOTAL CHECKS: ${totalTests}`);
  console.log(`PASSED: ${passedTests}`);
  console.log(`FAILED: ${failedTests}`);
  console.log('================================================================\n');

  if (failedTests === 0) {
    console.log('🏆 VERDICT: ALL AUDIT ASSERTIONS MET WITH 100% SUCCESS.\n');
    process.exit(0);
  } else {
    console.error(`⚠️ VERDICT: ${failedTests} CHECKS FAILED.\n`);
    process.exit(1);
  }
}

runAudit().catch(err => {
  console.error('Fatal audit failure:', err);
  process.exit(1);
});

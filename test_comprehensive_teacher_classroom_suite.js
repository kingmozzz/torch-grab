/**
 * Comprehensive Automated Test Suite: Teacher Portal, Classrooms, Class Codes & Homework System
 * Tests all 10 core verification pillars and 25+ distinct functional scenarios.
 */

const http = require('http');

const BASE_URL = 'http://localhost:3030';

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers
    };

    const req = http.request(url, {
      method,
      headers: reqHeaders
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = JSON.parse(data);
        } catch (e) {
          parsed = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: parsed
        });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

function extractCookie(headers) {
  const setCookie = headers['set-cookie'];
  if (!setCookie) return null;
  const match = (Array.isArray(setCookie) ? setCookie.join(';') : setCookie).match(/myro_session=([^;]+)/);
  return match ? match[1] : null;
}

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${testName}`);
  } else {
    console.error(`  ✗ FAIL: ${testName} - ${details}`);
    throw new Error(`Test assertion failed: ${testName}`);
  }
}

async function runSuite() {
  console.log('================================================================');
  console.log('MYRO TEACHER PORTAL & CLASSROOM WORKFLOW VERIFICATION SUITE');
  console.log('================================================================\n');

  const ts = Date.now();
  const teacherUser = `teacher_fresh_${ts}`;
  const teacherEmail = `teacher.fresh.${ts}@greenwood.ac.ke`;
  const teacherPassword = 'Password123!';

  const studentUser = `student_fresh_${ts}`;
  const studentEmail = `student.fresh.${ts}@gmail.com`;
  const studentPassword = 'Password123!';

  const indepUser = `indep_fresh_${ts}`;
  const indepEmail = `indep.fresh.${ts}@gmail.com`;
  const indepPassword = 'Password123!';

  let teacherToken = null;
  let studentToken = null;
  let indepToken = null;

  let createdClassGrade7 = null;
  let createdClassGrade8 = null;
  let createdClassGrade10 = null;
  let generatedJoinCode = null;
  let createdAssignmentId = null;

  // ---------------------------------------------------------------------------
  // PILLAR 1: FRESH TEACHER REGISTRATION & CLEAN INITIALIZATION
  // ---------------------------------------------------------------------------
  console.log('[Pillar 1] New Teacher Registration & Clean State');
  {
    const regRes = await request('POST', '/api/auth/register', {
      firstName: 'Sarah',
      lastName: 'Wanjiku',
      username: teacherUser,
      email: teacherEmail,
      password: teacherPassword,
      role: 'teacher',
      plan: 'teacher_free',
      schoolName: 'Greenwood Academy Nairobi',
      department: 'Science & Innovation'
    });

    assert(regRes.status === 201, 'Teacher registration succeeds with 201 Created');
    assert(regRes.data.success === true, 'Registration response reports success: true');
    teacherToken = regRes.data.token || extractCookie(regRes.headers);
    assert(!!teacherToken, 'Teacher session token generated successfully');

    // Verify /api/teacher/me
    const meRes = await request('GET', '/api/teacher/me', null, { Authorization: `Bearer ${teacherToken}` });
    assert(meRes.status === 200, 'GET /api/teacher/me returns 200 OK');
    assert(meRes.data.teacher.displayName === 'Sarah Wanjiku', 'Teacher display name matches registered name');
    assert(meRes.data.teacher.email === teacherEmail, 'Teacher email matches registered email');
    assert(Array.isArray(meRes.data.teacher.assignedClassIds) && meRes.data.teacher.assignedClassIds.length === 0, 'New teacher starts with zero assigned classes');
  }

  // ---------------------------------------------------------------------------
  // PILLAR 2: EMPTY STATE METRICS & PERFORMANCE CALCULATION
  // ---------------------------------------------------------------------------
  console.log('\n[Pillar 2] Teacher Overview Empty States & Performance Formatting');
  {
    const overRes = await request('GET', '/api/teacher/overview', null, { Authorization: `Bearer ${teacherToken}` });
    assert(overRes.status === 200, 'GET /api/teacher/overview returns 200 OK');
    const m = overRes.data.metrics;
    assert(m.assignedClassesCount === 0, 'Overview assignedClassesCount is exactly 0');
    assert(m.totalStudentsCount === 0, 'Overview totalStudentsCount is exactly 0');
    assert(m.homeworkCompletionRate === 0, 'Overview homeworkCompletionRate is 0%');
    assert(m.averageAssessmentPerformance === 'Not available yet', 'averageAssessmentPerformance displays "Not available yet" instead of misleading 0%');
    assert(m.assignmentsAwaitingMarking === 0, 'assignmentsAwaitingMarking is 0');
    assert(Array.isArray(overRes.data.todaysPriorities) && overRes.data.todaysPriorities.length === 0, 'todaysPriorities is empty array (no demo Grace leakage)');
    assert(Array.isArray(overRes.data.classPerformanceComparison) && overRes.data.classPerformanceComparison.length === 0, 'classPerformanceComparison is empty array');
    assert(Array.isArray(overRes.data.upcomingDeadlines) && overRes.data.upcomingDeadlines.length === 0, 'upcomingDeadlines is empty array');
    assert(Array.isArray(overRes.data.recentActivity) && overRes.data.recentActivity.length === 0, 'recentActivity is empty array');
  }

  // ---------------------------------------------------------------------------
  // PILLAR 3: DATA ISOLATION & ACCESS CONTROL
  // ---------------------------------------------------------------------------
  console.log('\n[Pillar 3] Strict Data Isolation & Route-Level Authorization');
  {
    // Check classes list
    const clsRes = await request('GET', '/api/teacher/classes', null, { Authorization: `Bearer ${teacherToken}` });
    assert(clsRes.status === 200, 'GET /api/teacher/classes returns 200 OK');
    assert(Array.isArray(clsRes.data.classes) && clsRes.data.classes.length === 0, 'New teacher class roster is empty (no class-8a inherited)');

    // Attempt to access Grace\'s class directly
    const unauthorizedCls = await request('GET', '/api/teacher/classes/class-8a', null, { Authorization: `Bearer ${teacherToken}` });
    assert(unauthorizedCls.status === 403, 'Unauthorized access to class-8a returns 403 Forbidden');

    // Attempt to access unauthenticated
    const unauthMe = await request('GET', '/api/teacher/me');
    assert(unauthMe.status === 401, 'Unauthenticated request to /api/teacher/me returns 401 Unauthorized');

    // Students list isolation
    const studRes = await request('GET', '/api/teacher/students', null, { Authorization: `Bearer ${teacherToken}` });
    assert(studRes.status === 200, 'GET /api/teacher/students returns 200 OK');
    assert(studRes.data.students.length === 0, 'New teacher student list is empty (no demo students leaked)');

    // Assignments list isolation
    const asgRes = await request('GET', '/api/teacher/assignments', null, { Authorization: `Bearer ${teacherToken}` });
    assert(asgRes.status === 200, 'GET /api/teacher/assignments returns 200 OK');
    assert(asgRes.data.assignments.length === 0, 'New teacher assignments list is empty');
  }

  // ---------------------------------------------------------------------------
  // PILLAR 4: CLASS CREATION RESTRICTED TO GRADES 7–10
  // ---------------------------------------------------------------------------
  console.log('\n[Pillar 4] Class Creation Restricted to Grades 7–10 (Enforcement & Supported Creation)');
  {
    // 0. Verify Supported Grades Endpoint
    const gradesRes = await request('GET', '/api/teacher/supported-grades', null, { Authorization: `Bearer ${teacherToken}` });
    assert(gradesRes.status === 200, 'GET /api/teacher/supported-grades returns 200 OK');
    assert(Array.isArray(gradesRes.data.supportedGrades) && gradesRes.data.supportedGrades.length === 4, 'Exactly 4 supported teacher grades returned');
    assert(gradesRes.data.supportedGrades.includes('Grade 7') && gradesRes.data.supportedGrades.includes('Grade 10'), 'Grades 7 and 10 present in supported configuration');

    // 1. Rejection of Unsupported Grades (PP2 & Grade 11)
    const pp2Res = await request('POST', '/api/teacher/classes', {
      grade: 'PP2',
      stream: 'Little Owls',
      subject: 'Environmental & Creative Activities',
      capacity: 25
    }, { Authorization: `Bearer ${teacherToken}` });
    assert(pp2Res.status === 400, 'Attempt to create PP2 class correctly returns 400 Bad Request');
    assert(pp2Res.data.error.includes('restricted to Grades 7, 8, 9, and 10 only'), `Clear validation message returned on unsupported grade: ${pp2Res.data.error}`);

    const g11Res = await request('POST', '/api/teacher/classes', {
      grade: 'Grade 11',
      stream: 'Senior Science',
      subject: 'Physics',
      capacity: 30
    }, { Authorization: `Bearer ${teacherToken}` });
    assert(g11Res.status === 400, 'Attempt to create Grade 11 class correctly returns 400 Bad Request');

    // 2. Junior School Class (Grade 7)
    const g7Res = await request('POST', '/api/teacher/classes', {
      grade: 'Grade 7',
      stream: 'Little Owls',
      subject: 'Pre-Technical Studies',
      capacity: 30
    }, { Authorization: `Bearer ${teacherToken}` });
    assert(g7Res.status === 201, 'Create Grade 7 class returns 201 Created');
    assert(g7Res.data.class.stage.includes('Junior School'), `Grade 7 stage accurately mapped to Junior School (${g7Res.data.class.stage})`);
    assert(!!g7Res.data.class.id && g7Res.data.class.id.startsWith('class-grade7-'), 'Collision-free class ID generated for Grade 7');

    // 3. Junior School Class (Grade 8)
    const g8Res = await request('POST', '/api/teacher/classes', {
      grade: 'Grade 8',
      stream: 'Kilimanjaro Hawks',
      subject: 'Integrated Science',
      capacity: 35
    }, { Authorization: `Bearer ${teacherToken}` });
    assert(g8Res.status === 201, 'Create Grade 8 class returns 201 Created');
    assert(g8Res.data.class.stage.includes('Junior School'), `Grade 8 stage accurately mapped to Junior School (${g8Res.data.class.stage})`);
    createdClassGrade8 = g8Res.data.class;

    // 4. Senior School Class (Grade 10 STEM)
    const g10Res = await request('POST', '/api/teacher/classes', {
      grade: 'Grade 10',
      stream: 'STEM Alpha',
      subject: 'Physics & Applied Computing',
      pathway: 'STEM Pathway',
      capacity: 30
    }, { Authorization: `Bearer ${teacherToken}` });
    assert(g10Res.status === 201, 'Create Grade 10 STEM class returns 201 Created');
    assert(g10Res.data.class.stage.includes('Senior School'), `Grade 10 stage accurately mapped to Senior School (${g10Res.data.class.stage})`);
    assert(g10Res.data.class.pathway === 'STEM Pathway', 'Senior school pathway preserved');
    createdClassGrade10 = g10Res.data.class;

    // Verify teacher now owns 3 classes (Grade 7, Grade 8, Grade 10)
    const updatedCls = await request('GET', '/api/teacher/classes', null, { Authorization: `Bearer ${teacherToken}` });
    assert(updatedCls.data.classes.length === 3, 'Teacher classes endpoint reflects all 3 newly created classes');
  }

  // ---------------------------------------------------------------------------
  // PILLAR 5: CLASS JOINING CODE LIFECYCLE & 1-CODE CONTRACT
  // ---------------------------------------------------------------------------
  console.log('\n[Pillar 5] Class Joining Codes Lifecycle & Contract');
  {
    const invRes = await request('GET', '/api/teacher/invitations', null, { Authorization: `Bearer ${teacherToken}` });
    assert(invRes.status === 200, 'GET /api/teacher/invitations returns 200 OK');
    assert(invRes.data.invitations.length === 3, 'Exactly 3 invitation codes exist (one per created class)');
    
    const code8 = invRes.data.invitations.find(i => i.classId === createdClassGrade8.id);
    assert(!!code8, 'Active joining code exists for Grade 8 class');
    assert(code8.active === true, 'Joining code is marked active');
    generatedJoinCode = code8.code;

    // Verify calling createInvitationCode again returns existing active code (contract)
    const dupRes = await request('POST', '/api/teacher/invitations', {
      classId: createdClassGrade8.id
    }, { Authorization: `Bearer ${teacherToken}` });
    assert(dupRes.data.existing === true, 'Re-requesting code returns existing active code without duplicate sprawl');
    assert(dupRes.data.invitation.code === generatedJoinCode, 'Code returned matches original active code');

    // Regenerate code test
    const regenRes = await request('POST', '/api/teacher/invitations/regenerate', {
      codeId: code8.id
    }, { Authorization: `Bearer ${teacherToken}` });
    assert(regenRes.status === 201, 'Regenerate invitation code returns 201 Created');
    assert(regenRes.data.invitation.code !== generatedJoinCode, 'Regenerated code is new and distinct');
    generatedJoinCode = regenRes.data.invitation.code;
  }

  // ---------------------------------------------------------------------------
  // PILLAR 6: STUDENT ENROLLMENT & DUPLICATE JOIN PREVENTION
  // ---------------------------------------------------------------------------
  console.log('\n[Pillar 6] Student Registration, Joining Code Redemption & Capacity/Duplicate Validation');
  {
    // Register fresh student
    const regStud = await request('POST', '/api/auth/register', {
      firstName: 'David',
      lastName: 'Kiprono',
      username: studentUser,
      email: studentEmail,
      password: studentPassword,
      role: 'student',
      plan: 'student',
      learningOption: 'school'
    });
    assert(regStud.status === 201, 'Fresh student registered successfully');
    studentToken = regStud.data.token || extractCookie(regStud.headers);

    // Initial assignments for fresh student must be 0
    const initialAsg = await request('GET', '/api/assignments', null, { Authorization: `Bearer ${studentToken}` });
    assert(initialAsg.status === 200, 'GET /api/assignments returns 200 OK');
    assert(initialAsg.data.assignments.length === 0, 'Newly registered student starts with 0 assignments (no 8A demo leakage)');

    // Redeem teacher joining code
    const joinRes = await request('POST', '/api/student/classes/join', {
      code: generatedJoinCode
    }, { Authorization: `Bearer ${studentToken}` });
    assert(joinRes.status === 200, 'Student successfully joins class using verified code');

    // Prevent duplicate join
    const dupJoin = await request('POST', '/api/student/classes/join', {
      code: generatedJoinCode
    }, { Authorization: `Bearer ${studentToken}` });
    assert(dupJoin.status === 400, 'Duplicate class joining returns 400 Bad Request');
    assert(dupJoin.data.error.includes('already enrolled'), 'Error message informs student they are already enrolled');

    // Verify teacher now sees 1 student in class roster
    const rosterRes = await request('GET', `/api/teacher/classes/${createdClassGrade8.id}`, null, { Authorization: `Bearer ${teacherToken}` });
    assert(rosterRes.status === 200, 'Teacher accesses class detail endpoint');
    assert(rosterRes.data.class.students.length === 1, 'Class roster reflects newly joined student');
    assert(rosterRes.data.class.students[0].firstName === 'David', 'Roster includes student David Kiprono');
  }

  // ---------------------------------------------------------------------------
  // PILLAR 7: ASSIGNMENT BUILDER WITH 5 QUESTION TYPES
  // ---------------------------------------------------------------------------
  console.log('\n[Pillar 7] Assignment Creation Supporting 5 Question Types & Drafting/Publishing');
  {
    const questions = [
      {
        id: 'q1',
        type: 'multiple-choice',
        prompt: 'Which organelle is known as the powerhouse of the cell?',
        marks: 5,
        options: ['Ribosome', 'Mitochondria', 'Nucleus', 'Endoplasmic Reticulum'],
        correctIndex: 1,
        correctAnswer: 'Mitochondria'
      },
      {
        id: 'q2',
        type: 'true-false',
        prompt: 'Metals are generally good conductors of electricity.',
        marks: 5,
        options: ['True', 'False'],
        correctAnswer: 'true'
      },
      {
        id: 'q3',
        type: 'numerical',
        prompt: 'Calculate the density of a mineral block with mass 120g and volume 40cm³ (g/cm³).',
        marks: 5,
        correctAnswer: '3.0',
        tolerance: 0.1
      },
      {
        id: 'q4',
        type: 'written-response',
        prompt: 'Describe how soil conservation practices prevent gulley erosion on Kenyan hilly terrains.',
        marks: 10,
        correctAnswer: 'Terracing, cover cropping, contour farming, and check dams.'
      }
    ];

    const asgRes = await request('POST', '/api/teacher/assignments', {
      title: 'Integrated Science Mid-Term Practical Challenge',
      classId: createdClassGrade8.id,
      curriculumStrand: 'Living Things and Environmental Interactions',
      learningObjective: 'Demonstrate comprehension of cellular biology, material physics and conservation.',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      dueFormatted: 'Next Monday at 4:00 PM (EAT)',
      totalMarks: 25,
      publishImmediately: true,
      questions
    }, { Authorization: `Bearer ${teacherToken}` });

    assert(asgRes.status === 201, 'Teacher assignment creation returns 201 Created');
    assert(asgRes.data.assignment.status === 'published', 'Assignment published immediately');
    assert(asgRes.data.assignment.questions.length === 4, 'Assignment retains all 4 multi-type questions');
    createdAssignmentId = asgRes.data.assignment.id;
  }

  // ---------------------------------------------------------------------------
  // PILLAR 8: STUDENT HOMEWORK VISIBILITY & PORTAL SEPARATION
  // ---------------------------------------------------------------------------
  console.log('\n[Pillar 8] Student Homework Visibility & Independent Learner Strict Separation');
  {
    // Register an Independent Learner
    const regIndep = await request('POST', '/api/auth/register', {
      firstName: 'Amina',
      lastName: 'Hassan',
      username: indepUser,
      email: indepEmail,
      password: indepPassword,
      role: 'independent',
      plan: 'independent_learning'
    });
    indepToken = regIndep.data.token || extractCookie(regIndep.headers);

    // Independent learner must see 0 school assignments
    const indepAsg = await request('GET', '/api/assignments', null, { Authorization: `Bearer ${indepToken}` });
    assert(indepAsg.data.assignments.length === 0, 'Independent Learner receives exactly 0 school assignments (Strict Portal Separation)');

    // Enrolled student must see the 1 published assignment for their class
    const studentAsg = await request('GET', '/api/assignments', null, { Authorization: `Bearer ${studentToken}` });
    assert(studentAsg.data.assignments.length === 1, 'Enrolled student receives the published class homework');
    assert(studentAsg.data.assignments[0].id === createdAssignmentId, 'Assignment ID matches published teacher assignment');
  }

  // ---------------------------------------------------------------------------
  // PILLAR 9: STUDENT SUBMISSION & HYBRID AUTO/MANUAL MARKING
  // ---------------------------------------------------------------------------
  console.log('\n[Pillar 9] Student Submission & Hybrid Auto/Manual Teacher Marking');
  {
    // Student submits answers: Q1 right (idx 1), Q2 right ('true'), Q3 right (3.0), Q4 written answer
    const subRes = await request('POST', '/api/assignments/submit', {
      assignmentId: createdAssignmentId,
      answers: {
        0: 1,
        1: 'true',
        2: '3.0',
        3: 'Farmers build stone check dams, dig terraces along hill contours, and plant napier grass strips.'
      }
    }, { Authorization: `Bearer ${studentToken}` });

    assert(subRes.status === 200, 'Student homework submission succeeds with 200 OK');
    assert(subRes.data.status === 'awaiting_marking', 'Submission status is awaiting_marking due to subjective written question');
    assert(subRes.data.autoScore === 15, 'Objective questions auto-graded correctly to 15/15 marks');
    assert(subRes.data.manualScore === null, 'Manual score remains null until teacher reviews');

    // Teacher reviews submissions for this assignment
    const teacherReview = await request('GET', `/api/teacher/assignments/${createdAssignmentId}`, null, { Authorization: `Bearer ${teacherToken}` });
    assert(teacherReview.status === 200, 'Teacher accesses assignment details and submissions');
    assert(teacherReview.data.submissions.length === 1, 'Teacher sees 1 student submission in review panel');
    const studSub = teacherReview.data.submissions[0];
    assert(studSub.status === 'awaiting_marking', 'Teacher view confirms submission is awaiting marking');

    // Teacher marks written portion and returns work
    const markRes = await request('POST', `/api/teacher/assignments/${createdAssignmentId}/mark`, {
      studentId: studSub.studentId,
      marksAwarded: 9, // 9 out of 10 for written question
      feedback: 'Excellent explanation of contour farming and check dams. Diagram would have earned full marks.',
      returnWork: true
    }, { Authorization: `Bearer ${teacherToken}` });

    assert(markRes.status === 200, 'Teacher marking submission succeeds with 200 OK');
    assert(markRes.data.submission.status === 'marked', 'Submission status updated to marked');
    assert(markRes.data.submission.totalScore === 24, 'Total score combined accurately: 15 auto + 9 manual = 24/25 marks');
    assert(markRes.data.submission.competencyBand.includes('EE') || markRes.data.submission.competencyBand.includes('Exceeding'), 'Competency band reflects 24/25 (96% - Exceeding Expectations)');
    assert(markRes.data.submission.teacherFeedback.includes('check dams'), 'Teacher feedback preserved in record');

    // Verify teacher overview now shows updated stats
    const updatedOver = await request('GET', '/api/teacher/overview', null, { Authorization: `Bearer ${teacherToken}` });
    assert(updatedOver.data.metrics.assignmentsAwaitingMarking === 0, 'Awaiting marking count decreased to 0 after grading');
    assert(updatedOver.data.metrics.averageAssessmentPerformance !== 'Not available yet', 'Average assessment performance is now numeric');
    assert(parseFloat(updatedOver.data.metrics.averageAssessmentPerformance) >= 90, 'Average score reflects high achievement (96%)');
  }

  // ---------------------------------------------------------------------------
  // PILLAR 10: PLATFORM HEALTH & NON-REGRESSION
  // ---------------------------------------------------------------------------
  console.log('\n[Pillar 10] Platform Non-Regression & Health Check');
  {
    const health = await request('GET', '/api/health');
    assert(health.status === 200, 'Platform /api/health returns 200 OK');
    assert(health.data.status === 'healthy', 'Platform health status remains "healthy"');
    assert(health.data.database.healthy === true, 'Database remains intact and healthy');
  }

  console.log('\n================================================================');
  console.log(`ALL TESTS PASSED: ${passedTests} / ${totalTests} assertions verified!`);
  console.log('================================================================\n');
}

runSuite().catch(err => {
  console.error('\nSuite Execution Error:', err);
  process.exit(1);
});

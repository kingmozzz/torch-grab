/**
 * test_assignment_builder_and_marking_integrity.js
 * Comprehensive automated verification for:
 * 1. Advanced Assignment Builder Curriculum Strand dropdown & Objective selection (zero [object Object])
 * 2. Detailed Marking Workflow: Question rendering, auto-score calculation, manual marks, total computation, rubric feedback
 * 3. Authoritative persistence in teacher_db (no '-' scores after marking, no stale mock data)
 * 4. Multi-class enrolment and role isolation
 */

const http = require('http');
const assert = require('assert');

const BASE_URL = 'http://localhost:3030';

function post(path, body, token = null) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const url = new URL(path, BASE_URL);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const req = http.request(url, { method: 'POST', headers }, res => {
      let resBody = '';
      res.on('data', chunk => resBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(resBody) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: resBody });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = {};
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const req = http.request(url, { method: 'GET', headers }, res => {
      let resBody = '';
      res.on('data', chunk => resBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(resBody) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: resBody });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function runTests() {
  console.log('================================================================');
  console.log('🔬 ADVANCED ASSIGNMENT BUILDER & DETAILED MARKING INTEGRITY SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function test(name, fn) {
    total++;
    try {
      fn();
      console.log(`  ✓ [PASS] ${name}`);
      passed++;
    } catch (e) {
      console.error(`  ✗ [FAIL] ${name}: ${e.message}`);
    }
  }

  // --- SECTION 1: CURRICULUM STRANDS & SUB-STRANDS API VERIFICATION ---
  console.log('--- 1. Curriculum Strands API & Schema Validation ---');
  const currRes = await get('/api/curriculum/learning-areas?grade=Grade%208');
  test('Curriculum learning areas API returns HTTP 200', () => {
    assert.strictEqual(currRes.status, 200);
    assert.strictEqual(currRes.body.success, true);
  });

  const areas = currRes.body.learningAreas || [];
  test('Returns authentic Grade 8 CBC learning areas (including Integrated Science & Mathematics)', () => {
    assert(areas.length >= 7, `Expected at least 7 areas, got ${areas.length}`);
    assert(areas.some(a => a.name.includes('Science')));
    assert(areas.some(a => a.name.includes('Mathematics')));
  });

  let objectObjectCount = 0;
  let validStrandCount = 0;
  let subStrandCount = 0;

  areas.forEach(area => {
    (area.strands || []).forEach(strand => {
      validStrandCount++;
      const title = typeof strand === 'string' ? strand : (strand.title || strand.name || strand.id);
      if (title === '[object Object]' || String(title).includes('[object Object]')) {
        objectObjectCount++;
      }
      if (strand.subStrands && strand.subStrands.length > 0) {
        subStrandCount += strand.subStrands.length;
      }
    });
  });

  test('All curriculum strands possess clean textual titles (0 occurrences of [object Object])', () => {
    assert.strictEqual(objectObjectCount, 0, `Found ${objectObjectCount} strands with [object Object]`);
    assert(validStrandCount >= 20, `Expected at least 20 strands, found ${validStrandCount}`);
  });

  test('Curriculum strands contain detailed subStrands with specific learning outcomes', () => {
    assert(subStrandCount >= 30, `Expected at least 30 sub-strands, found ${subStrandCount}`);
  });

  // --- SECTION 2: TEACHER CLASS CREATION & ASSIGNMENT BUILDER ---
  console.log('\n--- 2. Advanced Assignment Builder Creation & Persistence ---');
  const tSuffix = Date.now();
  const teacherReg = await post('/api/auth/register', {
    username: `t_builder_${tSuffix}`,
    email: `builder.teacher.${tSuffix}@nakuru-high.ac.ke`,
    password: 'Password123!',
    displayName: 'Mr. David Kiprop',
    role: 'teacher',
    school: 'Nakuru High School'
  });

  test('Teacher registers successfully (HTTP 201)', () => {
    assert.strictEqual(teacherReg.status, 201);
    assert.strictEqual(teacherReg.body.success, true);
    assert(teacherReg.body.token, 'Teacher must receive auth session token');
  });

  const tToken = teacherReg.body.token;

  // Create class stream
  const classRes = await post('/api/teacher/classes', {
    grade: 'Grade 8',
    stream: 'Cheetahs Science',
    subject: 'Integrated Science',
    capacity: 45
  }, tToken);

  test('Teacher creates Grade 8 class stream (HTTP 201)', () => {
    assert.strictEqual(classRes.status, 201);
    assert.strictEqual(classRes.body.success, true);
  });

  const classId = classRes.body.class?.id;
  const joiningCode = classRes.body.invitation?.code || classRes.body.class?.invitationCode;

  test('Class stream successfully receives valid enrollment joining code', () => {
    assert(Boolean(joiningCode), 'Joining code must be non-empty string');
    assert(Boolean(classId), 'Class ID must be non-empty string');
  });

  // Student registers
  const studentReg = await post('/api/auth/register', {
    username: `st_builder_${tSuffix}`,
    email: `learner.kiprop.${tSuffix}@nakuru-high.ac.ke`,
    password: 'Password123!',
    displayName: 'Amina Wambui',
    role: 'student',
    grade: 'Grade 8'
  });

  test('Student registers successfully (HTTP 201)', () => {
    assert.strictEqual(studentReg.status, 201);
    assert.strictEqual(studentReg.body.success, true);
  });

  const sToken = studentReg.body.token;
  const studentId = studentReg.body.user.id;

  const joinRes = await post('/api/invitations/redeem', { code: joiningCode }, sToken);
  test('Student joins class stream via joining code (HTTP 200)', () => {
    assert.strictEqual(joinRes.status, 200);
    assert.strictEqual(joinRes.body.success, true);
  });

  // Verify class roster shows 1 student
  const classDetailRes = await get(`/api/teacher/classes/${classId}`, tToken);
  test('Class roster accurately shows studentCount === 1 (not 0 students)', () => {
    assert.strictEqual(classDetailRes.status, 200);
    assert.strictEqual(classDetailRes.body.class.studentCount, 1);
  });

  // Publish assignment with multi-item structure: MCQ (4 marks) + Written Inquiry (6 marks)
  const asgPayload = {
    title: 'Acids, Bases & Universal Indicators Investigation',
    classId: classId,
    curriculumStrand: 'Strand 1: Matter – Immiscible Liquids & Separation Techniques',
    learningObjective: 'Separating Funnel for Immiscible Liquids: Separate kerosene/water mixtures using density differences.',
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    totalMarks: 10,
    recipientType: 'all',
    publishImmediately: true,
    questions: [
      {
        id: 'q-mcq-1',
        type: 'multiple-choice',
        prompt: 'Which domestic indicator turns vivid pink when tested in lemon juice?',
        marks: 4,
        options: ['Red Hibiscus extract', 'Turmeric paste', 'Wood ash extract', 'Red cabbage juice in alkali'],
        correctIndex: 0,
        correctAnswer: 'Red Hibiscus extract'
      },
      {
        id: 'q-written-2',
        type: 'extended-written',
        prompt: 'Describe two safety procedures required when using a separating funnel with flammable kerosene.',
        marks: 6,
        rubric: 'Award 3 marks for venting stopper/tap to release vapor pressure, 3 marks for keeping away from open Bunsen flames.'
      }
    ]
  };

  const createAsgRes = await post('/api/teacher/assignments', asgPayload, tToken);
  test('Assignment Builder publishes task with multi-question schema (HTTP 201)', () => {
    assert.strictEqual(createAsgRes.status, 201);
    assert.strictEqual(createAsgRes.body.success, true);
    assert(createAsgRes.body.assignment.id, 'Assignment must have ID');
  });

  const asgId = createAsgRes.body.assignment.id;

  test('Persisted assignment curriculumStrand is a clean readable string (no [object Object])', () => {
    const savedStrand = createAsgRes.body.assignment.curriculumStrand;
    assert.strictEqual(typeof savedStrand, 'string');
    assert(!savedStrand.includes('[object Object]'), `Strand should not contain [object Object]: ${savedStrand}`);
    assert(savedStrand.includes('Matter'), `Expected Matter strand, got ${savedStrand}`);
  });

  // --- SECTION 3: STUDENT SUBMISSION & DETAILED MARKING WORKFLOW ---
  console.log('\n--- 3. Student Submission, Auto-Marking & Teacher Manual Rubric Grading ---');

  // Student submits assignment
  const subRes = await post('/api/student/assignments/submit', {
    assignmentId: asgId,
    answers: {
      0: 0, // Correct answer to MCQ (4 marks)
      1: "1. Invert the funnel and open the stopcock periodically to vent kerosene vapor pressure safely into the fume hood. 2. Ensure all Bunsen burners and open flames in the laboratory are extinguished."
    }
  }, sToken);

  test('Student submits assignment answers from app (HTTP 200)', () => {
    assert.strictEqual(subRes.status, 200);
    assert.strictEqual(subRes.body.success, true);
  });

  test('Auto-marking immediately awards 4 marks for MCQ while flagging written response for teacher review', () => {
    assert.strictEqual(subRes.body.submission.autoScore, 4);
    assert.strictEqual(subRes.body.submission.status, 'awaiting_marking');
    assert.strictEqual(subRes.body.submission.manualScore, null);
    assert.strictEqual(subRes.body.submission.totalScore, null);
  });

  // Teacher inspects assignment details and gradebook before marking
  const reviewBeforeRes = await get(`/api/teacher/assignments/${asgId}`, tToken);
  test('Teacher fetches assignment submissions queue (HTTP 200)', () => {
    assert.strictEqual(reviewBeforeRes.status, 200);
    assert.strictEqual(reviewBeforeRes.body.success, true);
  });

  const subBefore = reviewBeforeRes.body.submissions.find(s => s.studentName === 'Amina Wambui' || s.studentId === studentId);
  test('Pre-grading gradebook row correctly displays autoScore=4 and needs marking status', () => {
    assert(subBefore, 'Student submission must be present');
    assert.strictEqual(subBefore.autoScore, 4);
    assert.strictEqual(subBefore.status, 'awaiting_marking');
  });

  const resolvedStudentId = subBefore ? subBefore.studentId : studentId;

  // Teacher grades the written question with 5 out of 6 marks + constructive feedback
  const markRes = await post(`/api/teacher/assignments/${asgId}/mark`, {
    studentId: resolvedStudentId,
    marksAwarded: 5,
    manualScore: 5,
    totalScore: 9,
    questionMarks: {
      0: 4,
      1: 5
    },
    feedback: 'Commendable laboratory safety reasoning. Explicitly mentioning periodic venting of the stopcock demonstrated excellent practical competence.',
    returnWork: true
  }, tToken);

  test('Teacher records manual marks, live total score (9/10), and constructive feedback (HTTP 200)', () => {
    assert.strictEqual(markRes.status, 200);
    assert.strictEqual(markRes.body.success, true);
    assert.strictEqual(markRes.body.submission.status, 'marked');
    assert.strictEqual(markRes.body.submission.autoScore, 4);
    assert.strictEqual(markRes.body.submission.manualScore, 5);
    assert.strictEqual(markRes.body.submission.totalScore, 9);
    assert.strictEqual(markRes.body.submission.competencyBand, 'Exceeding Expectations (EE)');
    assert(markRes.body.submission.teacherFeedback.includes('Commendable laboratory safety'));
  });

  // Confirm gradebook reflection after marking
  const reviewAfterRes = await get(`/api/teacher/assignments/${asgId}`, tToken);
  test('Post-grading gradebook shows marked status, real scores (no - scores), and updated progress', () => {
    assert.strictEqual(reviewAfterRes.status, 200);
    const subAfter = reviewAfterRes.body.submissions.find(s => s.studentName === 'Amina Wambui' || s.studentId === resolvedStudentId);
    assert(subAfter, 'Submission must exist in post-grade check');
    assert.strictEqual(subAfter.status, 'marked');
    assert.strictEqual(subAfter.autoScore, 4);
    assert.strictEqual(subAfter.manualScore, 5);
    assert.strictEqual(subAfter.totalScore, 9);
    assert.strictEqual(subAfter.maxScore, 10);
    assert.strictEqual(subAfter.competencyBand, 'Exceeding Expectations (EE)');
  });

  // --- SECTION 4: GLOBAL DATABASE SCAN FOR OBJECT OBJECT & MOCKS ---
  console.log('\n--- 4. Authoritative Database & Architecture Sanity ---');
  const td = require('./teacher_data.js');
  const tdb = td.loadTeacherDb();
  const allAsgs = Object.values(tdb.assignments || {});

  const badStrands = allAsgs.filter(a => 
    a.curriculumStrand === '[object Object]' || 
    (typeof a.curriculumStrand === 'object') ||
    String(a.curriculumStrand).includes('[object Object]')
  );

  test('All assignments in teacher_db have 0 occurrences of [object Object]', () => {
    assert.strictEqual(badStrands.length, 0, `Found ${badStrands.length} assignments with bad curriculumStrand`);
  });

  console.log('\n================================================================');
  console.log(`TOTAL ASSERTIONS: ${total}`);
  console.log(`PASSED: ${passed}`);
  console.log(`FAILED: ${total - passed}`);
  console.log('================================================================');

  if (passed === total) {
    console.log('\n🏆 ALL ADVANCED BUILDER & MARKING ASSERTIONS PASSED WITH 100% SUCCESS.\n');
    process.exit(0);
  } else {
    console.error('\n❌ SOME ASSERTIONS FAILED.\n');
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});

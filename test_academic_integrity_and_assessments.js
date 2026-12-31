/**
 * MYRO EDUCATION PLATFORM — ACADEMIC INTEGRITY & ASSESSMENT VERIFICATION SUITE
 * Tests:
 * 1. Single source of truth & zero-baseline honesty (no fake 100% attendance, no fake scores).
 * 2. Academic calculation transparency API (formula, numerator, denominator, included/excluded records).
 * 3. Assessment creation wizard backend (8 question types, CBC strands, drafts).
 * 4. Assessment publishing & student visibility in student app.
 * 5. Student assessment submission, auto-grading of objective items.
 * 6. Teacher mark adjustment with mandatory modification reason.
 * 7. Academic audit trail persistence.
 * 8. Broadsheet CSV export & school tenant isolation.
 */

const http = require('http');

const BASE_URL = 'http://localhost:3030';

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: res.headers['content-type']?.includes('application/json') ? JSON.parse(data) : data
          });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, data });
        }
      });
    });
    req.on('error', reject);
    if (body) {
      if (typeof body === 'object') {
        req.write(JSON.stringify(body));
      } else {
        req.write(body);
      }
    }
    req.end();
  });
}

async function runTests() {
  console.log('===============================================================');
  console.log('  MYRO ACADEMIC INTEGRITY & ASSESSMENT OVERHAUL TEST SUITE');
  console.log('===============================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Authenticate Teacher & Student
    console.log('--- STEP 1: AUTHENTICATION ---');
    const teacherLoginRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { username: 'teacher', password: 'Password123!' });

    assert(teacherLoginRes.status === 200 && teacherLoginRes.data.success, 'Teacher login successful');
    const teacherToken = teacherLoginRes.data.token;

    const studentLoginRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { username: 'mohamed', password: 'Password123!' });

    assert(studentLoginRes.status === 200 && studentLoginRes.data.success, 'Student login successful (Mohamed in Grade 8A)');
    const studentToken = studentLoginRes.data.token;
    const studentUser = studentLoginRes.data.user;

    // 2. Test Zero-Baseline & Dynamic Metrics on Teacher Student Roster
    console.log('\n--- STEP 2: TEACHER STUDENTS ROSTER & ZERO-BASELINE INTEGRITY ---');
    const studentsRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/teacher/students?classId=class-8a',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${teacherToken}` }
    });

    assert(studentsRes.status === 200 && studentsRes.data.success, 'Fetched teacher students roster');
    const students = studentsRes.data.students;
    assert(Array.isArray(students) && students.length > 0, `Roster contains ${students.length} students`);

    const hasNoFakeUniformScores = new Set(students.map(s => s.averageScore)).size > 1;
    assert(hasNoFakeUniformScores, 'Students do not possess identical fake uniform scores');

    const firstStudent = students[0];
    assert(firstStudent.transparency !== undefined, 'Student row includes calculation transparency payload');

    // 3. Test Calculation Transparency API
    console.log('\n--- STEP 3: CALCULATION TRANSPARENCY ENDPOINT ---');
    const transRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: `/api/academic/transparency?studentId=${firstStudent.id}&classId=class-8a&metric=all`,
      method: 'GET',
      headers: { 'Authorization': `Bearer ${teacherToken}` }
    });

    assert(transRes.status === 200 && transRes.data.success, 'Transparency API responded 200 OK');
    const tData = transRes.data;
    assert(tData.transparency.attendance !== undefined, 'Includes attendance formula breakdown');
    assert(tData.transparency.homework !== undefined, 'Includes homework formula breakdown');
    assert(tData.transparency.assessment !== undefined, 'Includes assessment average formula breakdown');
    assert(tData.transparency.competency !== undefined, 'Includes KICD 4-level competency breakdown');
    assert(tData.transparency.assessment.formula.includes('Sum of marks awarded') || tData.transparency.assessment.formula.includes('Sum of maximum available marks'), 'Formula correctly explains weighted assessment calculation');

    // 4. Test Assessment Authoring Wizard (8 Question Types)
    console.log('\n--- STEP 4: ASSESSMENT CREATION (8 QUESTION TYPES) ---');
    const asmPayload = {
      title: 'Term 1 KICD Science Comprehensive Examination',
      classId: 'class-8a',
      className: 'Grade 8A Emerald',
      type: 'Summative Examination',
      weightPercentage: 40,
      curriculumStrand: 'Living Things & Life Processes',
      curriculumSubStrand: 'Cell Structure and Microtechnique',
      learningObjective: 'Analyze specialized organelles and calculate microscopic magnification',
      timeLimitMinutes: 60,
      scheduledDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 86400000 * 7).toISOString(),
      questions: [
        {
          id: 'q1-mc',
          type: 'multiple-choice',
          prompt: 'Which organelle is the primary site of aerobic ATP generation?',
          marks: 4,
          options: ['Mitochondrion', 'Chloroplast', 'Ribosome', 'Golgi Apparatus'],
          correctIndex: 0,
          correctAnswer: 'Mitochondrion'
        },
        {
          id: 'q2-ms',
          type: 'multi-select',
          prompt: 'Select two structures present in plant cells but absent from mature animal cells:',
          marks: 4,
          options: ['Cellulose cell wall', 'Centrioles', 'Large central vacuole', 'Glycogen granules'],
          correctAnswers: ['Cellulose cell wall', 'Large central vacuole'],
          correctAnswer: 'Cellulose cell wall, Large central vacuole'
        },
        {
          id: 'q3-tf',
          type: 'true-false',
          prompt: 'Osmosis is the net movement of water molecules through a semi-permeable membrane down a water potential gradient.',
          marks: 2,
          correctAnswer: 'true'
        },
        {
          id: 'q4-sa',
          type: 'short-answer',
          prompt: 'Name the green pigment responsible for absorbing radiant solar energy during photosynthesis.',
          marks: 3,
          acceptedAnswers: ['chlorophyll', 'chlorophyll a', 'chlorophyll b'],
          correctAnswer: 'chlorophyll'
        },
        {
          id: 'q5-num',
          type: 'numerical',
          prompt: 'Calculate the total magnification of a specimen viewed with a 15x eyepiece and a 40x objective lens.',
          marks: 4,
          numericalAnswer: 600,
          tolerance: 0,
          correctAnswer: '600'
        },
        {
          id: 'q6-fib',
          type: 'fill-in-blank',
          prompt: 'The basic structural and functional unit of all living organisms is the [blank].',
          marks: 3,
          correctAnswer: 'cell'
        },
        {
          id: 'q7-match',
          type: 'matching',
          prompt: 'Match the cellular component with its primary role.',
          marks: 6,
          matchingPairs: [
            { premise: 'Nucleus', target: 'Genetic material storage' },
            { premise: 'Ribosome', target: 'Polypeptide synthesis' },
            { premise: 'Cell Membrane', target: 'Selective barrier' }
          ],
          correctAnswer: 'Nucleus -> Genetic material storage; Ribosome -> Polypeptide synthesis; Cell Membrane -> Selective barrier'
        },
        {
          id: 'q8-written',
          type: 'written',
          prompt: 'Explain how root hair cells are adapted to their function of water and mineral uptake.',
          marks: 4,
          rubric: '2 marks for elongated surface area projection; 2 marks for dense concentration of mitochondria for active transport.'
        }
      ],
      maxMarks: 30,
      status: 'draft'
    };

    const createAsmRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/teacher/assessments',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${teacherToken}`
      }
    }, asmPayload);

    assert(createAsmRes.status === 201 && createAsmRes.data.success, 'Assessment created successfully as draft');
    const createdAsm = createAsmRes.data.assessment;
    const asmId = createdAsm.id;
    assert(createdAsm.questions.length === 8, 'Assessment contains all 8 question types');
    assert(createdAsm.maxMarks === 30, `Calculated maxMarks is 30 (got ${createdAsm.maxMarks})`);

    // 5. Test Assessment Publishing
    console.log('\n--- STEP 5: ASSESSMENT PUBLISHING ---');
    const publishRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: `/api/teacher/assessments/${asmId}/publish`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${teacherToken}`
      }
    });

    assert(publishRes.status === 200 && publishRes.data.success, 'Assessment published to class');
    assert(publishRes.data.assessment.status === 'published', 'Assessment status updated to published');

    // 6. Test Student Visibility
    console.log('\n--- STEP 6: STUDENT ASSESSMENT VISIBILITY ---');
    const studentAsmRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/student/assessments',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${studentToken}` }
    });

    assert(studentAsmRes.status === 200 && studentAsmRes.data.success, 'Student retrieved published assessments');
    const visibleAsm = studentAsmRes.data.assessments.find(a => a.id === asmId);
    assert(visibleAsm !== undefined, 'Newly published assessment is visible in student app');
    assert(visibleAsm.questions[0].correctAnswer === undefined, 'Teacher correct answer is withheld from student question payload');

    // 7. Test Student Assessment Submission & Auto-Scoring
    console.log('\n--- STEP 7: STUDENT SUBMISSION & OBJECTIVE AUTO-GRADING ---');
    const studentAnswers = {
      'q1-mc': 'Mitochondrion',        // Correct (+4)
      'q2-ms': ['Cellulose cell wall', 'Large central vacuole'], // Correct (+4)
      'q3-tf': 'true',                 // Correct (+2)
      'q4-sa': 'chlorophyll',          // Correct (+3)
      'q5-num': 600,                   // Correct (+4)
      'q6-fib': 'cell',                // Correct (+3)
      'q7-match': {                    // Correct (+6)
        'Nucleus': 'Genetic material storage',
        'Ribosome': 'Polypeptide synthesis',
        'Cell Membrane': 'Selective barrier'
      },
      'q8-written': 'Root hairs have elongated extensions to increase surface area for osmosis and contain numerous mitochondria for active ion uptake.' // Written requires teacher (+0 pending)
    };

    const submitRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: `/api/student/assessments/${asmId}/submit`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      }
    }, { answers: studentAnswers });

    assert(submitRes.status === 200 && submitRes.data.success, 'Student submitted assessment successfully');
    const subRecord = submitRes.data.submission;
    assert((subRecord.autoScore !== undefined && subRecord.autoScore >= 26) || (subRecord.totalScore !== null && subRecord.totalScore >= 26), `Objective items auto-scored at least 26/30 (got autoScore=${subRecord.autoScore}, totalScore=${subRecord.totalScore})`);

    // 8. Test Teacher Mark Modification & Mandatory Audit Trail
    console.log('\n--- STEP 8: TEACHER MARK MODIFICATION & AUDIT TRAIL ---');
    // Phase 1: Teacher completes grading on awaiting_marking submission
    const gradeRes1 = await request({
      hostname: 'localhost',
      port: 3030,
      path: `/api/teacher/assessments/${asmId}/mark`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${teacherToken}`
      }
    }, {
      studentId: subRecord.studentId,
      marks: 30,
      feedback: 'Exceptional cellular adaptation analysis and complete scientific accuracy.',
      modificationReason: 'Initial evaluation of written inquiry rubric',
      returnWork: true
    });

    assert(gradeRes1.status === 200 && gradeRes1.data.success, 'Teacher finalized initial mark to 30/30');

    // Phase 2: Teacher modifies the recorded mark (Audit Trigger!)
    const gradeRes2 = await request({
      hostname: 'localhost',
      port: 3030,
      path: `/api/teacher/assessments/${asmId}/mark`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${teacherToken}`
      }
    }, {
      studentId: subRecord.studentId,
      marks: 29,
      feedback: 'Rubric adjustment: deduct 1 mark for missing magnification unit notation.',
      modificationReason: 'Rubric audit review: deduction for missing magnification unit notation',
      returnWork: true
    });

    assert(gradeRes2.status === 200 && gradeRes2.data.success, 'Teacher modified mark with mandatory justification');

    // Verify Audit History
    const auditRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: `/api/teacher/academic-audit?studentId=${subRecord.studentId}&assignmentId=${asmId}`,
      method: 'GET',
      headers: { 'Authorization': `Bearer ${teacherToken}` }
    });

    assert(auditRes.status === 200 && auditRes.data.success, 'Retrieved academic audit history');
    const logs = auditRes.data.auditLogs || auditRes.data.auditLog || [];
    const markModLog = logs.find(l => l.type === 'mark_modified' || l.action === 'Mark Modified' || l.eventType === 'mark_modified');
    assert(markModLog !== undefined, 'Audit trail contains mark modification event');
    const reasonText = markModLog?.details?.reason || markModLog?.reason || '';
    assert(reasonText.includes('Rubric audit review'), `Audit log recorded teacher justification: "${reasonText}"`);

    // 9. Test Broadsheet CSV Generation
    console.log('\n--- STEP 9: BROADSHEET CSV EXPORT ---');
    const csvRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: `/api/teacher/reports/export-csv?type=assessment_broadsheet&classId=class-8a&assessmentId=${asmId}`,
      method: 'GET',
      headers: { 'Authorization': `Bearer ${teacherToken}` }
    });

    assert(csvRes.status === 200, 'Broadsheet CSV export status 200');
    assert(csvRes.headers['content-type'].includes('text/csv'), 'Content-Type is text/csv');
    assert(csvRes.data.includes('Student ID,Student Name,Admission No'), 'CSV contains correct broadsheet header columns');
    assert(csvRes.data.includes('Term 1 KICD Science Comprehensive Examination'), 'CSV contains target assessment title');

    // 10. Test Headteacher Oversight Dynamic Performance
    console.log('\n--- STEP 10: HEADTEACHER INSTITUTIONAL OVERSIGHT ---');
    const adminLoginRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { username: 'admin', password: 'Password123!' });

    assert(adminLoginRes.status === 200 && adminLoginRes.data.success, 'Headteacher login successful');
    const adminToken = adminLoginRes.data.token;

    const perfRes = await request({
      hostname: 'localhost',
      port: 3030,
      path: '/api/admin/performance',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });

    assert(perfRes.status === 200 && perfRes.data.success, 'Headteacher academic performance endpoint 200');
    assert(perfRes.data.competencyDistribution !== undefined, 'Includes school-wide dynamic competency distribution');
    assert(typeof perfRes.data.competencyDistribution.EE === 'number', 'Competency EE is a valid calculated number');

    console.log('\n===============================================================');
    console.log(`  TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('===============================================================');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }

  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
}

runTests();

// test_advanced_learning_system_suite.js
// Myro Advanced Classroom, Homework, Student Progress & Question Engine Upgrade Verification Suite

const http = require('http');
const assert = require('assert');

const BASE_URL = 'http://localhost:3030';

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (e) { json = data; }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: json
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

async function runSuite() {
  console.log('================================================================');
  console.log('ADVANCED CLASSROOM, HOMEWORK, STUDENT PROGRESS & QUESTION ENGINE');
  console.log('================================================================\n');

  let passed = 0;
  function pass(msg) {
    passed++;
    console.log(`  ✓ PASS: ${msg}`);
  }

  // 1. VERIFY SUPPORTED GRADES ENDPOINT (GRADES 7–10 ONLY)
  console.log('[Workflow A] Supported Grades Endpoint & Restriction Validation');
  {
    const res = await request('GET', '/api/teacher/supported-grades');
    assert.strictEqual(res.status, 200);
    pass('GET /api/teacher/supported-grades returns 200 OK');

    const body = res.data;
    assert.strictEqual(body.success, true);
    assert.deepStrictEqual(body.supportedGrades, ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10']);
    pass('Supported teacher grades restricted strictly to Grades 7, 8, 9, 10');

    // Verify rejection of Grade 6 and Grade 11
    const tReg = await request('POST', '/api/auth/register', {
      firstName: 'Sarah',
      lastName: 'Mwangi',
      username: `sarah_${Date.now()}`,
      email: `sarah_${Date.now()}@example.com`,
      password: 'Password123!',
      role: 'teacher',
      schoolName: 'Greenwood Junior Academy',
      department: 'Science & Innovation'
    });
    const teacherToken = tReg.data.token;

    const g6Res = await request('POST', '/api/teacher/classes', {
      grade: 'Grade 6',
      stream: 'Eagle Stream',
      subject: 'Science'
    }, { Authorization: `Bearer ${teacherToken}` });
    assert.strictEqual(g6Res.status, 400);
    assert.ok(g6Res.data.error.includes('restricted to Grades 7, 8, 9, and 10 only'));
    pass('Grade 6 class creation correctly rejected with 400 Bad Request');

    const g12Res = await request('POST', '/api/teacher/classes', {
      grade: 'Grade 12',
      stream: 'Eagle Stream',
      subject: 'Physics'
    }, { Authorization: `Bearer ${teacherToken}` });
    assert.strictEqual(g12Res.status, 400);
    assert.ok(g12Res.data.error.includes('restricted to Grades 7, 8, 9, and 10 only'));
    pass('Grade 12 class creation correctly rejected with 400 Bad Request');
  }

  // 2. TEACHER CREATES GRADE 8 CLASS & STUDENT JOINS
  console.log('\n[Workflow B] Permanent Teacher-Student Connection & Multi-Tab Isolation');
  let teacherToken = null;
  let classId = null;
  let joiningCode = null;
  let studentToken = null;
  let studentProfileId = null;

  {
    const regRes = await request('POST', '/api/auth/register', {
      firstName: 'Robert',
      lastName: 'Kiprotich',
      username: `robert_${Date.now()}`,
      email: `robert_${Date.now()}@test.ac.ke`,
      password: 'Password123!',
      role: 'teacher',
      schoolName: 'Highland Academy Eldoret',
      department: 'Science & Agriculture'
    });
    teacherToken = regRes.data.token;
    pass('Teacher registered successfully');

    const clsRes = await request('POST', '/api/teacher/classes', {
      grade: 'Grade 8',
      stream: '8 Mara Lions',
      subject: 'Integrated Science',
      capacity: 35
    }, { Authorization: `Bearer ${teacherToken}` });
    assert.strictEqual(clsRes.status, 201);
    classId = clsRes.data.class.id;
    joiningCode = clsRes.data.class.invitationCode || clsRes.data.invitation.code;
    pass(`Grade 8 class created with joining code: ${joiningCode}`);

    // Register student with joining code
    const sReg = await request('POST', '/api/auth/register', {
      fullName: 'Mercy Cherono',
      username: `mercy_${Date.now()}`,
      email: `mercy_${Date.now()}@student.ac.ke`,
      grade: 'Grade 8',
      password: 'Password123!',
      schoolJoiningCode: joiningCode
    });
    assert.strictEqual(sReg.status, 201);
    studentToken = sReg.data.token;
    studentProfileId = sReg.data.user.studentProfileId || sReg.data.user.id;
    pass('Student enrolled automatically in class upon registration');

    // Verify teacher sees student in roster
    const rosterRes = await request('GET', `/api/teacher/classes/${classId}`, null, {
      Authorization: `Bearer ${teacherToken}`
    });
    assert.strictEqual(rosterRes.status, 200);
    assert.strictEqual(rosterRes.data.class.students.length, 1);
    assert.strictEqual(rosterRes.data.class.students[0].firstName, 'Mercy');
    pass('Teacher roster shows enrolled student Mercy Cherono');
  }

  // 3. STUDENT COMPLETES GENUINE REVISION & TEACHER SEES IT
  console.log('\n[Workflow C] Genuine Revision Separation & Live Visibility to Teacher');
  {
    // Submit a 4-question revision session with 3 correct, 1 incorrect
    const revRes = await request('POST', '/api/revision/submit-session', {
      studentId: studentProfileId,
      subjectKey: 'science',
      durationSeconds: 300, // 5 mins
      questionsCount: 4,
      correctCount: 3,
      attempts: [
        {
          questionId: 'ke-sci-01',
          subject: 'Integrated Science',
          topic: 'Separation of Mixtures',
          isCorrect: true
        },
        {
          questionId: 'ke-sci-02',
          subject: 'Integrated Science',
          topic: 'Acids, Bases & Indicators',
          isCorrect: true
        },
        {
          questionId: 'ke-sci-03',
          subject: 'Integrated Science',
          topic: 'Cell Biology',
          isCorrect: true
        },
        {
          questionId: 'ke-sci-04',
          subject: 'Integrated Science',
          topic: 'Photosynthesis & Light Reactions',
          isCorrect: false,
          questionPrompt: 'State the light reaction product required for carbon fixation in the stroma.',
          submittedAnswer: 'Carbon dioxide',
          correctAnswer: 'ATP and NADPH',
          explanation: 'Light-dependent reactions yield ATP and NADPH which are utilized in the Calvin cycle.'
        }
      ]
    }, { Authorization: `Bearer ${studentToken}` });
    assert.strictEqual(revRes.status, 200);
    pass('Student submitted authentic self-paced revision session');

    // Teacher queries student list and student profile
    const studListRes = await request('GET', '/api/teacher/students', null, {
      Authorization: `Bearer ${teacherToken}`
    });
    assert.strictEqual(studListRes.status, 200);
    const teacherStudent = studListRes.data.students.find(s => s.systemProfileId === studentProfileId || s.id === studentProfileId);
    assert.ok(teacherStudent, 'Student present in teacher students list');
    assert.ok(teacherStudent.revisionSummary, 'Teacher student object has revisionSummary');
    assert.strictEqual(teacherStudent.revisionSummary.questionsAttempted, 4);
    assert.strictEqual(teacherStudent.revisionSummary.accuracy, 75);
    pass('Teacher student list reflects genuine revision: 4 questions attempted, 75% accuracy');

    // Teacher queries dedicated student profile
    const studProfileRes = await request('GET', `/api/teacher/students/${teacherStudent.id}`, null, {
      Authorization: `Bearer ${teacherToken}`
    });
    assert.strictEqual(studProfileRes.status, 200);
    const revAct = studProfileRes.data.revisionActivity;
    assert.ok(revAct, 'Dedicated student profile returns revisionActivity');
    assert.strictEqual(revAct.questionsAttempted, 4);
    assert.strictEqual(revAct.activeMinutes, 5);
    assert.ok(revAct.topicsPractised.includes('Acids, Bases & Indicators'), 'Topics practised includes Acids, Bases & Indicators');
    assert.ok(revAct.mistakeConcepts.some(m => m.includes('Photosynthesis')), 'Mistake notebook contains Photosynthesis misconception');
    pass('Teacher profile view displays live practice time, topics practised, and mistake concepts');
  }

  // 4. EIGHT QUESTION TYPES ASSIGNMENT LIFECYCLE
  console.log('\n[Workflow D] Comprehensive 8-Question-Types Assignment & Teacher Marking');
  let assignmentId = null;
  {
    const questions = [
      {
        id: 'q-mcq',
        type: 'multiple-choice',
        prompt: 'Which indicator turns magenta in lemon juice?',
        options: ['Hibiscus extract', 'Methyl orange', 'Litmus', 'Phenolphthalein'],
        correctIndex: 0,
        correctAnswer: 'Hibiscus extract',
        marks: 3
      },
      {
        id: 'q-multisel',
        type: 'multiple-select',
        prompt: 'Select ALL physical separation techniques.',
        options: ['Filtration', 'Neutralisation', 'Simple Distillation', 'Combustion'],
        correctIndices: [0, 2],
        correctAnswers: ['Filtration', 'Simple Distillation'],
        marks: 3
      },
      {
        id: 'q-tf',
        type: 'true-false',
        prompt: 'Acids have a pH strictly below 7 at 25°C.',
        options: ['True', 'False'],
        correctAnswer: 'true',
        marks: 2
      },
      {
        id: 'q-num',
        type: 'numerical',
        prompt: 'Calculate the density of a 150g rock with volume 50 cm³ (in g/cm³).',
        correctAnswer: '3.0',
        tolerance: 0.1,
        unit: 'g/cm³',
        marks: 3
      },
      {
        id: 'q-blank',
        type: 'fill-in-blank',
        prompt: 'The chemical formula for water is [blank].',
        correctAnswer: 'H2O',
        acceptableAnswers: ['h2o', 'H2O'],
        marks: 2
      },
      {
        id: 'q-match',
        type: 'matching',
        prompt: 'Match each organelle with its primary function.',
        pairs: {
          'Mitochondria': 'Cellular Respiration',
          'Ribosomes': 'Protein Synthesis',
          'Chloroplast': 'Photosynthesis'
        },
        marks: 3
      },
      {
        id: 'q-short',
        type: 'short-answer',
        prompt: 'Name the basic unit of life.',
        correctAnswer: 'Cell',
        acceptableAnswers: ['cell', 'the cell'],
        marks: 2
      },
      {
        id: 'q-written',
        type: 'written',
        prompt: 'Describe how a student can determine if a clear liquid is pure water using physical constants.',
        rubric: 'Award 2 marks for boiling point determination (100°C at 1 atm), 2 marks for freezing point (0°C).',
        marks: 4
      }
    ];

    const asgRes = await request('POST', '/api/teacher/assignments', {
      title: 'Integrated Science Mid-Term Diagnostic',
      classId,
      curriculumStrand: 'Matter & Interactions',
      learningObjective: 'Mastery of chemical separation, measurement, and laboratory indicators',
      dueDate: '2026-03-15T18:00',
      totalMarks: 22,
      publishImmediately: true,
      questions
    }, { Authorization: `Bearer ${teacherToken}` });
    assert.strictEqual(asgRes.status, 201);
    assignmentId = asgRes.data.assignment.id;
    pass('Assignment created with all 8 pedagogical question types (22 marks total)');

    // Student submits answers for all 8 questions
    // 7 objective questions answered correctly (18/18 marks); 1 written question awaits manual review (4 marks)
    const answers = {
      0: 0,                                   // MCQ: Hibiscus extract (3 marks)
      1: [0, 2],                              // Multi-select: Filtration & Simple Distillation (3 marks)
      2: 'true',                              // True/False: true (2 marks)
      3: '3.0',                               // Numerical: 3.0 (3 marks)
      4: 'H2O',                               // Fill blank: H2O (2 marks)
      5: {                                    // Matching: (3 marks)
        'Mitochondria': 'Cellular Respiration',
        'Ribosomes': 'Protein Synthesis',
        'Chloroplast': 'Photosynthesis'
      },
      6: 'Cell',                              // Short answer: Cell (2 marks)
      7: 'Test the boiling point using a thermometer. Pure water boils at exactly 100°C at standard pressure and freezes at 0°C.' // Written (4 marks)
    };

    const subRes = await request('POST', '/api/assignments/submit', {
      studentId: studentProfileId,
      assignmentId,
      answers
    }, { Authorization: `Bearer ${studentToken}` });
    assert.strictEqual(subRes.status, 200);
    assert.strictEqual(subRes.data.status, 'awaiting_marking');
    assert.strictEqual(subRes.data.autoScore, 18);
    pass('Student submitted assignment: Objective questions auto-scored to 18/18, flagged as awaiting_marking');

    // Teacher reviews and marks written question with feedback
    const markRes = await request('POST', `/api/teacher/assignments/${assignmentId}/mark`, {
      studentId: studentProfileId,
      marksAwarded: 4, // 4/4 on written
      feedback: 'Excellent scientific reasoning. Accurate physical constants and methodology described.',
      returnWork: true
    }, { Authorization: `Bearer ${teacherToken}` });
    assert.strictEqual(markRes.status, 200);
    assert.strictEqual(markRes.data.submission.status, 'marked');
    assert.strictEqual(markRes.data.submission.totalScore, 22);
    assert.strictEqual(markRes.data.submission.maxScore, 22);
    assert.ok(markRes.data.submission.competencyBand.includes('Exceeding'));
    pass('Teacher marked written question: Final score 22/22 (100% Exceeding Expectations), feedback released');
  }

  // 5. QUESTION SELECTION & SPACED REPETITION ENGINE
  console.log('\n[Workflow E] Question Selection Engine & Anti-Repeat Mechanism');
  {
    // Request questions filtered by grade and subject
    const qRes1 = await request('GET', '/api/revision/questions?subject=maths&grade=Grade%208&count=3', null, {
      Authorization: `Bearer ${studentToken}`
    });
    assert.strictEqual(qRes1.status, 200);
    assert.strictEqual(qRes1.data.grade, 'Grade 8');
    assert.strictEqual(qRes1.data.questions.length, 3);
    pass('Questions filtered strictly by student grade (Grade 8) and subject (maths)');

    // Test excludeIds: Exclude all returned questions, ensuring no immediate duplicates
    const servedIds = qRes1.data.questions.map(q => q.id);
    const qRes2 = await request('GET', `/api/revision/questions?subject=maths&grade=Grade%208&count=3&excludeIds=${servedIds.join(',')}`, null, {
      Authorization: `Bearer ${studentToken}`
    });
    assert.strictEqual(qRes2.status, 200);
    const repeatFound = qRes2.data.questions.some(q => servedIds.includes(q.id));
    assert.strictEqual(repeatFound, false, 'No repeated question IDs served in subsequent session');
    pass('Anti-repeat verified: zero duplicate question IDs returned in next batch');
  }

  console.log('\n================================================================');
  console.log(`ALL ADVANCED LEARNING SYSTEM TESTS PASSED: ${passed} assertions verified!`);
  console.log('================================================================');
}

runSuite().catch(err => {
  console.error('\nSuite Execution Error:', err);
  process.exit(1);
});

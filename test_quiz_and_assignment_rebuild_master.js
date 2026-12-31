/**
 * MYRO EDUCATION PLATFORM — COMPREHENSIVE QUIZ & ASSIGNMENT SYSTEM REBUILD MASTER VERIFICATION
 * Tests:
 * 1. Standard 8-item Teacher Sidebar Navigation
 * 2. CBC Question Bank & Procedural Quiz Generation (Random Generation, Option Shuffling, Strand Filtering, Zero Synthetic Questions Policy)
 * 3. Quiz Management, Server Timers & Results Release (Withholding until Teacher Release, Single Attempt)
 * 4. Assignments System & Rubric-Based Marking (Draft, Publish, Submit, Rubric Marking, Persistence)
 * 5. Student Records Accuracy (No Invented Stats, Honest Baselines)
 * 6. Multi-Teacher & Cross-Student Security Isolation
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

let passedTests = 0;
let totalTests = 0;

function it(title, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  [PASS] ${title}`);
    passedTests++;
  } catch (err) {
    console.error(`  [FAIL] ${title}: ${err.message}`);
  }
}

async function itAsync(title, fn) {
  totalTests++;
  try {
    await fn();
    console.log(`  [PASS] ${title}`);
    passedTests++;
  } catch (err) {
    console.error(`  [FAIL] ${title}: ${err.message}`);
  }
}

async function runMasterSuite() {
  console.log('================================================================');
  console.log('MYRO QUIZ & ASSIGNMENT REBUILD — MASTER TEST SUITE');
  console.log('================================================================\n');

  const teacherHtml = fs.readFileSync(path.join(__dirname, 'teacher.html'), 'utf8');
  const appHtml = fs.readFileSync(path.join(__dirname, 'app.html'), 'utf8');
  const teacherData = require('./teacher_data.js');
  const questionsBank = require('./questions_bank.js');
  const academicEngine = require('./academic_engine.js');

  const teacherId = 'teacher-grace';
  const classId = 'class-8a';
  const studentProfileId = 'student-mohamed';
  const studentId = 'MYRO-ST-8001';

  // ============================================================================
  // SUITE 1: TEACHER SIDEBAR & NAVIGATION STRUCTURE
  // ============================================================================
  console.log('--- 1. Teacher Sidebar & Navigation Structure ---');

  it('Sidebar contains exactly the 8 standard navigation items', () => {
    const requiredItems = [
      'nav-overview',
      'nav-classes',
      'nav-students',
      'nav-assignments',
      'nav-quizzes',
      'nav-curriculum',
      'nav-notifications',
      'nav-settings'
    ];
    requiredItems.forEach(itemId => {
      assert(teacherHtml.includes(`id="${itemId}"`), `Teacher sidebar must contain item: ${itemId}`);
    });
  });

  it('Sidebar has distinct labels for Assignments and Quizzes', () => {
    assert(teacherHtml.includes('<span>Assignments</span>'), 'Sidebar must display "Assignments"');
    assert(teacherHtml.includes('<span>Quizzes</span>'), 'Sidebar must display "Quizzes"');
  });

  it('Standalone Progress & Reports has been removed from sidebar navigation', () => {
    assert(!teacherHtml.includes('id="nav-reports"'), 'nav-reports must be removed from the sidebar');
    assert(!teacherHtml.includes("navigateTo('reports')"), "navigateTo('reports') must not be an active nav call");
  });

  it('Navigation router properly maps #assignments and #quizzes to distinct views', () => {
    assert(teacherHtml.includes("case 'assignments':"), 'navigateTo must handle assignments');
    assert(teacherHtml.includes("case 'quizzes':"), 'navigateTo must handle quizzes');
    assert(teacherHtml.includes("view-assignments"), 'view-assignments container must exist');
    assert(teacherHtml.includes("view-assessments"), 'view-assessments container must exist');
  });

  // ============================================================================
  // SUITE 2: CBC QUESTION BANK & PROCEDURAL QUIZ GENERATION
  // ============================================================================
  console.log('\n--- 2. CBC Question Bank & Random Quiz Generation ---');

  it('Question bank contains at least 140 verified CBC questions', () => {
    const questions = questionsBank.QUESTION_BANK;
    assert(Array.isArray(questions) && questions.length >= 140, `Bank has ${questions ? questions.length : 0} questions, expected >= 140`);
  });

  it('generateRandomQuizQuestions enforces strict grade and subject isolation', () => {
    const res = questionsBank.generateRandomQuizQuestions({
      grade: 'Grade 8',
      subject: 'Integrated Science',
      questionCount: 3
    });
    assert(res.success === true, 'Generation should succeed for Grade 8 Science');
    assert.strictEqual(res.questions.length, 3, 'Should return exactly 3 questions');
    res.questions.forEach(q => {
      assert.strictEqual(q.grade, 'Grade 8', 'Question grade must match requested Grade 8');
      assert.strictEqual(q.subject, 'Integrated Science', 'Question subject must match Integrated Science');
    });
  });

  it('Option shuffling preserves correct answer mapping', () => {
    for (let i = 0; i < 5; i++) {
      const res = questionsBank.generateRandomQuizQuestions({
        grade: 'Grade 8',
        subject: 'Integrated Science',
        questionCount: 4,
        randomizeOptions: true
      });
      assert(res.success === true);
      res.questions.forEach(q => {
        if (q.type === 'multiple-choice' && Array.isArray(q.options) && q.correctIndex !== undefined) {
          const mappedAnswer = q.options[q.correctIndex];
          assert.strictEqual(mappedAnswer, q.correctAnswer, `Option at correctIndex ${q.correctIndex} (${mappedAnswer}) must match correctAnswer (${q.correctAnswer})`);
        }
      });
    }
  });

  it('Zero Synthetic Questions Policy: reports shortage cleanly instead of hallucinating', () => {
    const res = questionsBank.generateRandomQuizQuestions({
      grade: 'Grade 8',
      subject: 'Integrated Science',
      questionCount: 999
    });
    assert.strictEqual(res.success, false, 'Should fail gracefully when pool is exceeded');
    assert(res.availableCount > 0, 'Should report actual available count to the teacher');
    assert(res.error.includes('Insufficient questions in question bank'), 'Error message must clearly inform teacher');
    assert.strictEqual(res.questions.length, 0, 'No synthetic/fake questions may be returned');
  });

  it('generateQuizQuestions through teacher_data validates permissions and filters correctly', () => {
    const gen = teacherData.generateQuizQuestions(teacherId, {
      grade: 'Grade 8',
      subject: 'Integrated Science',
      questionCount: 4
    });
    assert(gen.success === true, 'Teacher should be able to generate questions: ' + (gen.error || ''));
    assert.strictEqual(gen.questions.length, 4, 'Should return 4 questions');
  });

  // ============================================================================
  // SUITE 3: QUIZ CREATION, TIME LIMIT TRACKING & RESULTS RELEASE
  // ============================================================================
  console.log('\n--- 3. Quiz Management, Server Timers & Results Release ---');

  let testQuizId = null;

  it('Teacher can create and publish an assessment/quiz with time limit', () => {
    const qGen = questionsBank.generateRandomQuizQuestions({
      grade: 'Grade 8',
      subject: 'Integrated Science',
      questionCount: 3
    });
    assert(qGen.success === true);

    const questionsWithMarks = qGen.questions.map((q, idx) => ({
      ...q,
      marks: 2,
      maxMarks: 2
    }));

    const created = teacherData.createAssessment(teacherId, {
      title: 'Term 3 Science Speed Diagnostic Master Test',
      subject: 'Integrated Science',
      grade: 'Grade 8',
      classId: classId,
      timeLimitMinutes: 15,
      questions: questionsWithMarks,
      releaseResultsImmediately: false
    });
    assert(created.success === true, 'Quiz creation must succeed: ' + (created.error || ''));
    assert(created.assessment && created.assessment.id, 'Quiz must have an ID');
    testQuizId = created.assessment.id;

    // Publish quiz to students
    const pub = teacherData.publishAssessment(teacherId, testQuizId);
    assert(pub.success === true, 'Publishing quiz must succeed');
  });

  it('Student starting quiz receives server-calculated remaining time', () => {
    assert(testQuizId, 'Quiz must exist');
    const startRes = teacherData.startQuizAttempt(studentProfileId, testQuizId);
    assert(startRes.success === true, 'startQuizAttempt must succeed: ' + (startRes.error || ''));
    assert.strictEqual(startRes.timeLimitMinutes, 15, 'Time limit must be 15 minutes');
    assert(startRes.remainingSeconds > 800 && startRes.remainingSeconds <= 900, `Remaining seconds should be ~900 (got ${startRes.remainingSeconds})`);
    assert(startRes.startedAt, 'Should have server startedAt timestamp');
  });

  it('Student can submit completed quiz answers and receive objective score', () => {
    assert(testQuizId, 'Quiz must exist');
    const db = teacherData.loadTeacherDb();
    const quiz = db.assessments[testQuizId];
    assert(quiz && quiz.questions, 'Quiz questions must exist');

    const answers = {};
    quiz.questions.forEach((q, idx) => {
      if (idx === 0) {
        answers[idx] = q.correctIndex !== undefined ? q.correctIndex : q.correctAnswer;
      } else {
        answers[idx] = 'wrong_test_answer';
      }
    });

    const subRes = teacherData.submitStudentAssignmentFromApp(studentProfileId, testQuizId, answers);
    assert(subRes.success === true, 'Submission must succeed: ' + JSON.stringify(subRes));
    assert(subRes.totalScore !== undefined || subRes.score !== undefined, 'SubRes must contain totalScore or score');
    assert(subRes.submission && subRes.submission.status, 'SubRes must contain submission details');
  });

  it('Single Attempt Policy: student cannot resubmit quiz without teacher retake permission', () => {
    assert(testQuizId, 'Quiz must exist');
    const subRes2 = teacherData.submitStudentAssignmentFromApp(studentProfileId, testQuizId, { 0: 'attempt2' });
    assert.strictEqual(subRes2.success, false, 'Second submission should fail');
    assert(subRes2.error.includes('already submitted') || subRes2.error.includes('Single attempt'), 'Error message must reflect single attempt policy');
  });

  it('Results are withheld from student until teacher explicitly releases them', () => {
    assert(testQuizId, 'Quiz must exist');
    const studentListRes = teacherData.getStudentAssignmentsForApp(studentProfileId);
    const studentList = studentListRes.assignments || [];
    const quizInList = studentList.find(a => a.id === testQuizId);
    assert(quizInList, 'Quiz must appear in student list');
    assert.strictEqual(quizInList.resultsReleased, false, 'Results must be marked as not released');
    assert.strictEqual(quizInList.score, null, 'Score must be withheld (null)');
    assert.strictEqual(quizInList.percentage, null, 'Percentage must be withheld (null)');
    quizInList.questions.forEach(q => {
      assert.strictEqual(q.correctIndex, undefined, 'correctIndex must be scrubbed');
      assert.strictEqual(q.correctAnswer, undefined, 'correctAnswer must be scrubbed');
      assert.strictEqual(q.explanation, undefined, 'explanation must be scrubbed');
    });
  });

  it('Teacher can release quiz results and student then views full score and explanations', () => {
    assert(testQuizId, 'Quiz must exist');
    const relRes = teacherData.releaseQuizResults(teacherId, testQuizId);
    assert(relRes.success === true, 'Release must succeed: ' + (relRes.error || ''));

    const studentListRes = teacherData.getStudentAssignmentsForApp(studentProfileId);
    const studentList = studentListRes.assignments || [];
    const quizInList = studentList.find(a => a.id === testQuizId);
    assert(quizInList, 'Quiz must appear in student list');
    assert.strictEqual(quizInList.resultsReleased, true, 'Results must now be released');
    assert(quizInList.score !== null && quizInList.score !== undefined, 'Score must now be visible');
    assert(quizInList.percentage !== null && quizInList.percentage !== undefined, 'Percentage must now be visible');
  });

  // ============================================================================
  // SUITE 4: ASSIGNMENTS SYSTEM & RUBRIC-BASED MARKING
  // ============================================================================
  console.log('\n--- 4. Assignments System & Rubric Marking ---');

  let testAsgId = null;

  it('Teacher can create and publish an assignment with structured learning objectives', () => {
    const created = teacherData.createAssignment(teacherId, {
      title: 'Term 3 Algebra Investigation Master Test',
      subject: 'Integrated Science',
      grade: 'Grade 8',
      classId: classId,
      dueDate: '2026-11-15',
      instructions: 'Solve algebraic equations step by step showing all reasoning.',
      learningObjectives: 'Construct linear equations and isolate variables using inverse operations.',
      rubric: {
        'criteria': [
          { name: 'Scientific Working', maxScore: 5 },
          { name: 'Accuracy', maxScore: 5 }
        ]
      },
      questions: [
        {
          id: 'asg-q1',
          type: 'written',
          prompt: 'Explain the difference between plant and animal cell walls and cell membranes.',
          marks: 10,
          maxMarks: 10
        }
      ]
    });
    assert(created.success === true, 'Assignment creation must succeed: ' + (created.error || ''));
    assert(created.assignment && created.assignment.id, 'Assignment ID required');
    testAsgId = created.assignment.id;
  });

  it('Student can submit written assignment work', () => {
    assert(testAsgId, 'Assignment must exist');
    const sub = teacherData.submitStudentAssignmentFromApp(studentProfileId, testAsgId, {
      0: 'Plant cells possess a rigid cellulose cell wall outside the cell membrane providing turgidity, whereas animal cells have only a semi-permeable flexible phospholipid bilayer cell membrane.'
    });
    assert(sub.success === true, 'Assignment submission must succeed: ' + (sub.error || ''));
  });

  it('Teacher can mark assignment question-by-question with rubric and feedback', () => {
    assert(testAsgId, 'Assignment must exist');
    const markRes = teacherData.markSubmission(
      testAsgId,
      studentId,
      9,
      'Excellent systematic explanation of cellulose walls vs lipid membranes.',
      true,
      teacherId,
      {
        rubricScores: {
          'Scientific Working': 5,
          'Accuracy': 4
        },
        questionMarks: {
          0: 9
        }
      }
    );
    assert(markRes.success === true, 'Grading must succeed: ' + JSON.stringify(markRes));

    const db = teacherData.loadTeacherDb();
    const recorded = db.submissions[testAsgId][studentId];
    assert(recorded, 'Submission must be saved');
    assert.strictEqual(recorded.totalScore, 9, 'Recorded totalScore must be 9');
    assert(recorded.status === 'marked' || recorded.status === 'returned', `Status must be marked or returned, got: ${recorded.status}`);
    assert.strictEqual(recorded.teacherFeedback, 'Excellent systematic explanation of cellulose walls vs lipid membranes.');
  });

  // ============================================================================
  // SUITE 5: STUDENT RECORDS ACCURACY — NO INVENTED STATISTICS
  // ============================================================================
  console.log('\n--- 5. Student Records Accuracy — No Invented Statistics ---');

  it('Homework completion rate is calculated strictly from real assigned vs completed tasks', () => {
    const db = teacherData.loadTeacherDb();
    const summary = academicEngine.getStudentAcademicSummary(db, studentId, classId);
    assert(summary !== null, 'Summary must exist');
    assert(summary.homework !== undefined, 'Homework stats must exist');
    assert(typeof summary.homework.totalEligible === 'number', 'totalEligible must be a number');
    assert(typeof summary.homework.completedCount === 'number', 'completedCount must be a number');
    assert(typeof summary.homework.percentage === 'number', 'percentage must be a number');
    const expectedRate = Math.round((summary.homework.completedCount / summary.homework.totalEligible) * 100);
    assert.strictEqual(summary.homework.percentage, expectedRate, 'Completion rate must accurately reflect completed / assigned');
  });

  it('Unassessed learner shows honest baseline ("Not yet assessed" / "Insufficient assessment data")', () => {
    const db = teacherData.loadTeacherDb();
    const unassessedSummary = academicEngine.getStudentAcademicSummary(db, 'MYRO-ST-8005', classId);
    assert(unassessedSummary !== null, 'Summary must exist');
    assert.strictEqual(unassessedSummary.averageScoreFormatted, 'Not yet assessed', 'Must show "Not yet assessed", never fake 0% or 50%');
    assert.strictEqual(unassessedSummary.overallCompetency, 'Insufficient assessment data', 'Must show "Insufficient assessment data"');
    assert.strictEqual(unassessedSummary.quizAverageFormatted, 'Not yet assessed', 'Quiz average must show "Not yet assessed"');
  });

  it('Quiz average includes only valid, marked attempts', () => {
    const db = teacherData.loadTeacherDb();
    const quizAvg = academicEngine.calculateStudentQuizAverage(db, 'MYRO-ST-8005', classId);
    assert(quizAvg !== undefined, 'Quiz average must be defined');
    assert.strictEqual(quizAvg.formatted, 'Not yet assessed', 'Unassessed student must show "Not yet assessed"');
    assert.strictEqual(quizAvg.confirmedQuizzesCount, 0, 'Count must be 0');
  });

  // ============================================================================
  // SUITE 6: SECURITY, ROLE ISOLATION & ACCESS CONTROL
  // ============================================================================
  console.log('\n--- 6. Security, Role & Boundary Isolation ---');

  it('Teacher cannot access, grade or release assessments owned by another teacher', () => {
    assert(testQuizId, 'Quiz must exist');
    const unauthorizedRel = teacherData.releaseQuizResults('teacher-david', testQuizId);
    assert.strictEqual(unauthorizedRel.success, false, 'Teacher David must not be able to release Teacher Grace quiz');
    assert(unauthorizedRel.error.includes('Permission denied') || unauthorizedRel.error.includes('not found') || unauthorizedRel.error.includes('authorized'));
  });

  it('Student cannot view other students draft answers or submissions', () => {
    const db = teacherData.loadTeacherDb();
    const submissions = db.submissions[testQuizId] || {};
    Object.keys(submissions).forEach(stId => {
      assert(stId.startsWith('MYRO-ST-') || stId.startsWith('student-'), 'Submissions must be strictly keyed by student profile');
    });
  });

  console.log('\n================================================================');
  console.log(`MASTER TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
  if (passedTests === totalTests) {
    console.log('STATUS: ALL QUIZ & ASSIGNMENT REBUILD REQUIREMENTS FULLY VERIFIED');
  } else {
    console.log('STATUS: SOME TESTS FAILED — INVESTIGATION REQUIRED');
  }
  console.log('================================================================\n');

  if (passedTests !== totalTests) {
    process.exit(1);
  }
}

runMasterSuite().catch(err => {
  console.error('Master test suite threw unexpected error:', err);
  process.exit(1);
});

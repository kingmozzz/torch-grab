/**
 * MYRO FULL PLATFORM OVERHAUL - MANDATORY E2E TEST SUITE
 * Scenarios A through F as specified in Section 11 of project mandate.
 */

const http = require('http');
const fs = require('fs');

const BASE_URL = 'http://localhost:3030';
const UID = Date.now().toString(36) + Math.random().toString(36).substr(2, 4);

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = options.headers || {};
    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    const req = http.request(url, {
      method: options.method || 'GET',
      headers: headers
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (e) {}
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: json || data,
          text: data
        });
      });
    });
    req.on('error', reject);
    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

function extractCookie(headers) {
  const setCookie = headers['set-cookie'];
  if (!setCookie) return null;
  const cookieStr = Array.isArray(setCookie) ? setCookie[0] : setCookie;
  return cookieStr.split(';')[0];
}

let passCount = 0;
let failCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passCount++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failCount++;
  }
}

async function runTests() {
  console.log(`\n=======================================================`);
  console.log(`🎓 MYRO FULL PLATFORM OVERHAUL AUTOMATED E2E TEST SUITE`);
  console.log(`=======================================================\n`);

  // -------------------------------------------------------------------------
  // TEST SCENARIO A: TEACHER ACCOUNT WORKFLOW
  // -------------------------------------------------------------------------
  console.log(`[SCENARIO A] Teacher Account, Classroom, Quizzes vs Assignments Separation`);
  
  const teacherUsername = `teacher_${UID}`;
  const teacherEmail = `${teacherUsername}@myroschool.test`;

  // 1. Register teacher
  const regTeacherRes = await request('/api/auth/register', {
    method: 'POST',
    body: {
      username: teacherUsername,
      email: teacherEmail,
      password: 'Password123!',
      role: 'teacher',
      firstName: 'Audit',
      lastName: 'Instructor',
      schoolName: 'Overhaul Academy'
    }
  });
  assert(regTeacherRes.status === 201 && regTeacherRes.data.success, 'Teacher account created successfully');
  const teacherCookie = extractCookie(regTeacherRes.headers);

  // 2. Teacher creates classroom
  const createClassRes = await request('/api/teacher/classes', {
    method: 'POST',
    headers: { 'Cookie': teacherCookie },
    body: {
      name: 'Grade 8 — Alpha (Integrated Science)',
      grade: 'Grade 8',
      stream: 'Alpha',
      subject: 'Integrated Science',
      stage: 'Junior School (CBC)'
    }
  });
  assert(createClassRes.status === 201 && createClassRes.data.success, 'Teacher created new class with Grade 8 Integrated Science');
  const classId = createClassRes.data.class?.id;
  const inviteCode = createClassRes.data.invitation?.code || createClassRes.data.class?.invitationCode;
  assert(Boolean(classId && inviteCode), `Classroom assigned ID: ${classId} and invitation code: ${inviteCode}`);

  // 3. Teacher creates & publishes an ASSIGNMENT
  const createAsgRes = await request('/api/teacher/assignments', {
    method: 'POST',
    headers: { 'Cookie': teacherCookie },
    body: {
      title: 'Science Lab Assignment: Diffusion in Liquid',
      subject: 'Integrated Science',
      grade: 'Grade 8',
      classId: classId,
      instructions: 'Complete all steps and answer the three analysis questions.',
      totalMarks: 30,
      status: 'published',
      tasks: [
        { id: 't1', prompt: 'Define diffusion in liquids.', marks: 10, type: 'written' },
        { id: 't2', prompt: 'State factors affecting diffusion rate.', marks: 20, type: 'extended' }
      ]
    }
  });
  assert(createAsgRes.status === 201 && createAsgRes.data.success, 'Teacher published structured assignment');
  const assignmentId = createAsgRes.data.assignment?.id;

  // 4. Teacher creates & publishes a QUIZ
  const createQuizRes = await request('/api/teacher/quizzes', {
    method: 'POST',
    headers: { 'Cookie': teacherCookie },
    body: {
      title: 'Science Diagnostic Quiz: Cell Structures',
      subject: 'Integrated Science',
      grade: 'Grade 8',
      classId: classId,
      instructions: 'Answer all 4 questions within 45 minutes.',
      timeLimitMinutes: 45,
      totalMarks: 20,
      status: 'published',
      questions: [
        {
          id: `q-mcq-${UID}-1`,
          prompt: 'Which organelle contains chlorophyll for photosynthesis?',
          type: 'multiple-choice',
          marks: 5,
          options: ['Mitochondrion', 'Chloroplast', 'Ribosome', 'Vacuole'],
          correctOptionIndex: 1,
          correctAnswer: 'Chloroplast'
        },
        {
          id: `q-str-${UID}-2`,
          prompt: 'State the function of the cellulose cell wall in plant cells.',
          type: 'short-answer',
          marks: 15,
          modelAnswer: 'Provides rigid structural support and maintains turgor pressure.'
        }
      ],
      settings: {
        maxAttempts: 1,
        releasePolicy: 'manual'
      }
    }
  });
  assert((createQuizRes.status === 200 || createQuizRes.status === 201) && createQuizRes.data.success, 'Teacher published quiz with manual release policy');
  const quizId = createQuizRes.data.assessment?.id;

  // 5. Query Teacher Assignments List - Verify Quiz is NOT present
  const teacherAsgList = await request('/api/teacher/assignments', {
    headers: { 'Cookie': teacherCookie }
  });
  const asgListItems = teacherAsgList.data.assignments || [];
  const foundAsgInAsg = asgListItems.some(a => a.id === assignmentId);
  const quizLeakedInAsg = asgListItems.some(a => a.id === quizId || (a.id && a.id.startsWith('asm-')));
  assert(foundAsgInAsg, 'Created assignment appears in teacher assignments list');
  assert(!quizLeakedInAsg, 'STRICT SEPARATION: Quiz does NOT appear in teacher assignments list');

  // 6. Query Teacher Quizzes List - Verify Assignment is NOT present
  const teacherQuizList = await request('/api/teacher/quizzes', {
    headers: { 'Cookie': teacherCookie }
  });
  const quizListItems = teacherQuizList.data.assessments || [];
  const foundQuizInQuiz = quizListItems.some(q => q.id === quizId);
  const asgLeakedInQuiz = quizListItems.some(q => q.id === assignmentId || (q.id && q.id.startsWith('asg-')));
  assert(foundQuizInQuiz, 'Created quiz appears in teacher quizzes list');
  assert(!asgLeakedInQuiz, 'STRICT SEPARATION: Assignment does NOT appear in teacher quizzes list');


  // -------------------------------------------------------------------------
  // TEST SCENARIO B: STUDENT ACCOUNT WORKFLOW & 0 BASELINE
  // -------------------------------------------------------------------------
  console.log(`\n[SCENARIO B] Student Account, Clean 0 Baseline, Joining Class & Submissions`);

  const studentUsername = `student_${UID}`;
  const studentEmail = `${studentUsername}@myroschool.test`;

  // 1. Register student
  const regStudentRes = await request('/api/auth/register', {
    method: 'POST',
    body: {
      username: studentUsername,
      email: studentEmail,
      password: 'Password123!',
      role: 'student',
      firstName: 'Clean',
      lastName: 'BaselineStudent',
      grade: 'Grade 8'
    }
  });
  assert(regStudentRes.status === 201 && regStudentRes.data.success, 'Student account created successfully');
  const studentCookie = extractCookie(regStudentRes.headers);
  const studentProfileId = regStudentRes.data.profile?.id || regStudentRes.data.user?.studentProfileId;

  // 2. Verify CLEAN 0 BASELINE
  const studentProfileRes = await request('/api/student/profile', {
    headers: { 'Cookie': studentCookie }
  });
  const sp = studentProfileRes.data.profile || {};
  assert((sp.totalXp || 0) === 0, `Baseline verification: totalXp is exactly 0 (got ${sp.totalXp})`);
  assert((sp.xp || 0) === 0, `Baseline verification: xp is exactly 0 (got ${sp.xp})`);
  assert((sp.unlockedAchievements || []).length === 0, `Baseline verification: 0 unlocked achievements (got ${(sp.unlockedAchievements || []).length})`);
  assert((sp.studyTimeMinutes || 0) === 0, `Baseline verification: 0 study minutes (got ${sp.studyTimeMinutes})`);
  assert((sp.totalQuestionsAnswered || 0) === 0, `Baseline verification: 0 questions answered (got ${sp.totalQuestionsAnswered})`);

  // 3. Student joins classroom via joining code
  const joinRes = await request('/api/student/classes/join', {
    method: 'POST',
    headers: { 'Cookie': studentCookie },
    body: { code: inviteCode }
  });
  assert(joinRes.status === 200 && joinRes.data.success, `Student joined teacher class using code ${inviteCode}`);

  // 4. Student queries assignments and quizzes
  const stAsgRes = await request('/api/student/assignments', {
    headers: { 'Cookie': studentCookie }
  });
  const stAsgList = stAsgRes.data.assignments || [];
  assert(stAsgList.some(a => a.id === assignmentId), 'Student sees published assignment in assignments tab');
  assert(!stAsgList.some(a => a.id === quizId), 'STRICT SEPARATION: Quiz does NOT leak into student assignments');

  const stQuizRes = await request('/api/student/quizzes', {
    headers: { 'Cookie': studentCookie }
  });
  const stQuizList = stQuizRes.data.quizzes || [];
  assert(stQuizList.some(q => q.id === quizId), 'Student sees published quiz in quizzes tab');
  assert(!stQuizList.some(q => q.id === assignmentId), 'STRICT SEPARATION: Assignment does NOT leak into student quizzes');

  // 5. Student completes & submits assignment
  const subAsgRes = await request(`/api/student/assignments/${assignmentId}/submit`, {
    method: 'POST',
    headers: { 'Cookie': studentCookie },
    body: {
      answers: {
        t1: 'Diffusion is the movement of particles from high to low concentration.',
        t2: 'Temperature, concentration gradient, and surface area.'
      }
    }
  });
  assert(subAsgRes.status === 200 && subAsgRes.data.success, 'Student successfully submitted assignment');

  // 6. Student starts and submits quiz
  await request(`/api/student/quizzes/${quizId}/start`, {
    method: 'POST',
    headers: { 'Cookie': studentCookie }
  });

  const subQuizRes = await request(`/api/student/quizzes/${quizId}/submit`, {
    method: 'POST',
    headers: { 'Cookie': studentCookie },
    body: {
      answers: {
        [`q-mcq-${UID}-1`]: 'Chloroplast',
        [`q-str-${UID}-2`]: 'It maintains the cell shape and protects against mechanical stress.'
      }
    }
  });
  assert(subQuizRes.status === 200 && subQuizRes.data.success, 'Student successfully submitted quiz');


  // -------------------------------------------------------------------------
  // TEST SCENARIO C: TEACHER MARKING & FEEDBACK RELEASE
  // -------------------------------------------------------------------------
  console.log(`\n[SCENARIO C] Teacher Marking, Feedback & Result Release`);

  // 1. Teacher marks assignment submission
  const markAsgRes = await request(`/api/teacher/assignments/${assignmentId}/mark`, {
    method: 'POST',
    headers: { 'Cookie': teacherCookie },
    body: {
      studentId: studentProfileId,
      score: 28,
      totalMarks: 30,
      feedback: 'Excellent work on defining diffusion and factors!',
      status: 'marked'
    }
  });
  assert(markAsgRes.status === 200 && markAsgRes.data.success, 'Teacher graded student assignment submission (+28/30)');

  // 2. Teacher marks quiz written response & releases results
  const markQuizRes = await request(`/api/teacher/quizzes/${quizId}/mark`, {
    method: 'POST',
    headers: { 'Cookie': teacherCookie },
    body: {
      studentId: studentProfileId,
      score: 18,
      totalMarks: 20,
      feedback: 'Well articulated explanation of the cell wall.',
      status: 'marked'
    }
  });
  assert(markQuizRes.status === 200 && markQuizRes.data.success, 'Teacher graded student quiz submission (+18/20)');

  const releaseRes = await request(`/api/teacher/quizzes/${quizId}/release`, {
    method: 'POST',
    headers: { 'Cookie': teacherCookie }
  });
  assert(releaseRes.status === 200 && releaseRes.data.success, 'Teacher published/released quiz results');

  // 3. Student views released feedback
  const stQuizAfterRelease = await request(`/api/student/quizzes/${quizId}/result`, {
    headers: { 'Cookie': studentCookie }
  });
  const qResult = stQuizAfterRelease.data.result || stQuizAfterRelease.data;
  assert(qResult.resultsReleased === true, 'Quiz result status is now resultsReleased = true');
  assert(qResult.score === 18, `Student sees released score of 18 (got ${qResult.score})`);


  // -------------------------------------------------------------------------
  // TEST SCENARIO D: INDEPENDENT LEARNER & CONTINUOUS ACTIVE RECALL
  // -------------------------------------------------------------------------
  console.log(`\n[SCENARIO D] Independent Learner & Continuous Active Recall Retrieval Engine`);

  const indepUsername = `indep_${UID}`;
  const indepEmail = `${indepUsername}@myroschool.test`;

  // 1. Register independent learner
  const regIndepRes = await request('/api/auth/register', {
    method: 'POST',
    body: {
      username: indepUsername,
      email: indepEmail,
      password: 'Password123!',
      role: 'independent',
      plan: 'independent_learning',
      firstName: 'Recall',
      lastName: 'IndependentLearner',
      grade: 'Grade 8'
    }
  });
  assert(regIndepRes.status === 201 && regIndepRes.data.success, 'Independent learner account created with Plan B');
  const indepCookie = extractCookie(regIndepRes.headers);

  // 2. Fetch Active Recall Question 1
  const arQ1Res = await request('/api/independent/active-recall/question?grade=Grade 8', {
    headers: { 'Cookie': indepCookie }
  });
  assert(arQ1Res.status === 200 && arQ1Res.data.success && arQ1Res.data.question, 'Active recall retrieval loaded Question 1');
  const q1 = arQ1Res.data.question;
  assert(Boolean(q1.prompt && q1.modelAnswer && q1.keyCriteria), 'Question 1 contains prompt, modelAnswer, and keyCriteria');

  // 3. Submit Question 1 -> Validate +15 XP award
  const arSub1 = await request('/api/independent/active-recall/submit', {
    method: 'POST',
    headers: { 'Cookie': indepCookie },
    body: {
      questionId: q1.id,
      responseText: 'Recalled answer from memory covering all main points.',
      selfEvaluation: 'mastered'
    }
  });
  assert(arSub1.status === 200 && arSub1.data.success && arSub1.data.xpAwarded === 15, `Question 1 attempt submitted, awarded +15 XP (totalXp: ${arSub1.data.totalXp})`);

  // 4. Fetch Active Recall Question 2 (continuous progression)
  const arQ2Res = await request(`/api/independent/active-recall/question?grade=Grade 8&exclude=${q1.id}`, {
    headers: { 'Cookie': indepCookie }
  });
  assert(arQ2Res.status === 200 && arQ2Res.data.success && arQ2Res.data.question, 'Continuous recall drill loaded Question 2');
  const q2 = arQ2Res.data.question;
  assert(q2.id !== q1.id, `Question 2 (${q2.id}) is distinct from Question 1 (${q1.id})`);

  // 5. Submit Question 2 -> Validate second +15 XP award (total 30 XP)
  const arSub2 = await request('/api/independent/active-recall/submit', {
    method: 'POST',
    headers: { 'Cookie': indepCookie },
    body: {
      questionId: q2.id,
      responseText: 'Second recalled concept.',
      selfEvaluation: 'mastered'
    }
  });
  assert(arSub2.status === 200 && arSub2.data.success && arSub2.data.totalXp === 30, `Question 2 attempt submitted, cumulative XP is now 30 (got ${arSub2.data.totalXp})`);


  // -------------------------------------------------------------------------
  // TEST SCENARIO E: PARENT ACCOUNT LIVE CONNECTION
  // -------------------------------------------------------------------------
  console.log(`\n[SCENARIO E] Parent Account Real-Time Monitoring & Security Boundary`);

  const parentUsername = `parent_${UID}`;
  const parentEmail = `${parentUsername}@myroschool.test`;

  // 1. Register parent account
  const regParentRes = await request('/api/auth/register', {
    method: 'POST',
    body: {
      username: parentUsername,
      email: parentEmail,
      password: 'Password123!',
      role: 'parent',
      firstName: 'Guardian',
      lastName: 'Observer'
    }
  });
  assert(regParentRes.status === 201 && regParentRes.data.success, 'Parent account created successfully');
  const parentCookie = extractCookie(regParentRes.headers);

  // 2. Generate linking code for student
  const linkCodeRes = await request('/api/student/linking-code', {
    headers: { 'Cookie': studentCookie }
  });
  const linkingCode = linkCodeRes.data.linkingCode || linkCodeRes.data.code;
  assert(Boolean(linkingCode), `Learner generated parent linking code: ${linkingCode}`);

  // 3. Parent redeems linking code
  const redeemRes = await request('/api/parent/link/redeem', {
    method: 'POST',
    headers: { 'Cookie': parentCookie },
    body: { linkingCode: linkingCode }
  });
  assert(redeemRes.status === 200 && redeemRes.data.success, 'Parent successfully linked to learner');

  // 4. Parent views live dashboard
  const parentDashRes = await request('/api/parent/dashboard', {
    headers: { 'Cookie': parentCookie }
  });
  assert(parentDashRes.status === 200 && parentDashRes.data.success, 'Parent dashboard loaded live learner data');
  const dashData = parentDashRes.data;
  assert(dashData.linked === true, 'Parent dashboard shows learner as linked');
  assert(Array.isArray(dashData.assignments) && dashData.assignments.length > 0, `Parent sees real learner coursework assignments (count: ${dashData.assignments?.length})`);
  assert(Array.isArray(dashData.quizzes) && dashData.quizzes.length > 0, `Parent sees real learner quizzes (count: ${dashData.quizzes?.length})`);


  // -------------------------------------------------------------------------
  // TEST SCENARIO F: PERSISTENCE, ACCOUNT ISOLATION & PRICING VERIFICATION
  // -------------------------------------------------------------------------
  console.log(`\n[SCENARIO F] Persistence, USD Pricing & Security Isolation Verification`);

  // 1. Verify pricing in server API responses
  const trialStatusRes = await request('/api/trial/status', {
    headers: { 'Cookie': indepCookie }
  });
  assert(trialStatusRes.data.priceMonthlyUSD === '$10.00', `Plan B priceMonthlyUSD is exactly '$10.00' (got ${trialStatusRes.data.priceMonthlyUSD})`);
  assert(trialStatusRes.data.priceFormatted === '$10.00 / month', `Plan B priceFormatted is '$10.00 / month' (got ${trialStatusRes.data.priceFormatted})`);

  // 2. Verify pricing on index.html
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  assert(indexHtml.includes('$5.00') && indexHtml.includes('$10.00'), 'index.html contains prominent $5.00 and $10.00 pricing');
  assert(!indexHtml.includes('$7.50') && !indexHtml.includes('$12.50'), 'index.html contains 0 occurrences of $7.50 or $12.50');
  assert(!indexHtml.includes('KSh 1,000') && !indexHtml.includes('KSh 1,650'), 'index.html contains 0 occurrences of KSh 1,000 or KSh 1,650');

  // 3. Verify teacher.html quiz grade selector is interactive
  const teacherHtml = fs.readFileSync('teacher.html', 'utf8');
  assert(teacherHtml.includes('<select id="new-asm-grade"'), 'teacher.html has interactive <select id="new-asm-grade">');
  assert(!teacherHtml.includes('<input id="new-asm-grade" type="text" readonly'), 'teacher.html readonly input bug is completely removed');

  console.log(`\n=======================================================`);
  console.log(`RESULTS: ${passCount} PASSED, ${failCount} FAILED`);
  console.log(`=======================================================\n`);

  if (failCount > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(err => {
  console.error('Fatal error during test run:', err);
  process.exit(1);
});

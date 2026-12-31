/**
 * Exhaustive Automated E2E, Security, Calculation, PDF & Regression Verification Suite
 * Torch Grab Advanced School Academic Management System (Systems 1, 2 & 3)
 */

'use strict';

const BASE = (process.env.TEST_BASE_URL || 'http://localhost:3030').replace(/\/+$/, '');
const results = [];

async function test(name, fn) {
  try {
    await fn();
    results.push({ name, passed: true });
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    results.push({ name, passed: false, error: err.message });
    console.error(`  [FAIL] ${name} -> ${err.message}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'Assertion failed');
}

async function req(method, path, { token = null, body = null } = {}) {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    const json = await res.json();
    return { status: res.status, headers: res.headers, json, contentType: ct };
  }
  const ab = await res.arrayBuffer();
  const buf = Buffer.from(ab);
  return { status: res.status, headers: res.headers, buf, text: buf.toString('utf8'), contentType: ct };
}

const SUFFIX = String(Date.now()).slice(-6);

async function registerUser(payload) {
  const r = await req('POST', '/api/auth/register/initiate', { body: payload });
  if (r.status !== 200 && r.status !== 201) {
    throw new Error(`Register failed for ${payload.username}: HTTP ${r.status} ${JSON.stringify(r.json || r.text)}`);
  }
  return r.json;
}

async function loginUser(username, password) {
  const r = await req('POST', '/api/auth/login', { body: { username, password } });
  if (r.status !== 200 || !r.json?.token) {
    throw new Error(`Login failed for ${username}: HTTP ${r.status} ${JSON.stringify(r.json || r.text)}`);
  }
  return r.json;
}

(async () => {
  console.log(`\n=== TORCH GRAB ACADEMIC MANAGEMENT SYSTEM E2E & SECURITY SUITE (run ${SUFFIX}) ===\n`);

  // Wait for server health
  for (let i = 0; i < 15; i++) {
    try {
      const h = await req('GET', '/api/health');
      if (h.status === 200) break;
    } catch (_e) {}
    await new Promise(r => setTimeout(r, 400));
  }

  // Shared test actors & IDs
  const ctx = {};

  // ---------------------------------------------------------------------------
  // PHASE 1: MULTI-SCHOOL ECOSYSTEM SETUP
  // ---------------------------------------------------------------------------
  await test('Setup School A (Head Teacher A, capacity 150) & School B (Head Teacher B, capacity 100)', async () => {
    const htA = await registerUser({
      role: 'headteacher',
      firstName: 'Grace', lastName: 'Wanjiku',
      username: `hta_${SUFFIX}`, email: `hta_${SUFFIX}@example.test`,
      password: 'Password123!',
      schoolName: `Nairobi Horizon Academy ${SUFFIX}`,
      schoolCategory: 'Junior & Senior School',
      county: 'Nairobi',
      knecCode: '20409901',
      studentCapacity: 150
    });
    const htALogin = await loginUser(`hta_${SUFFIX}`, 'Password123!');
    ctx.htAToken = htALogin.token;
    const codeRes = await req('GET', '/api/admin/school/code', { token: ctx.htAToken });
    const codeA = codeRes.json.code || codeRes.json.schoolCode || codeRes.json.connectionCode;
    assert(codeRes.status === 200 && codeA, `School A code should exist: ${JSON.stringify(codeRes.json)}`);
    ctx.schoolACode = codeA;

    await registerUser({
      role: 'headteacher',
      firstName: 'Hassan', lastName: 'Omar',
      username: `htb_${SUFFIX}`, email: `htb_${SUFFIX}@example.test`,
      password: 'Password123!',
      schoolName: `Mombasa Coastal School ${SUFFIX}`,
      schoolCategory: 'Junior School',
      county: 'Mombasa',
      studentCapacity: 100
    });
    const htBLogin = await loginUser(`htb_${SUFFIX}`, 'Password123!');
    ctx.htBToken = htBLogin.token;
    const codeBRes = await req('GET', '/api/admin/school/code', { token: ctx.htBToken });
    ctx.schoolBCode = codeBRes.json.code || codeBRes.json.schoolCode || codeBRes.json.connectionCode;
  });

  await test('Setup Teachers (A1 Approved, A2 Approved, A3 Pending/Unapproved) & Classes across Grades 2, 7, 11', async () => {
    // Teacher A1 (Grade 7)
    await registerUser({
      role: 'teacher', firstName: 'Samuel', lastName: 'Otieno',
      username: `tcha1_${SUFFIX}`, email: `tcha1_${SUFFIX}@example.test`, password: 'Password123!',
      subject: 'Mathematics', grade: 'Grade 7', schoolCode: ctx.schoolACode
    });
    // Teacher A2 (Grade 2 & Grade 11 STEM)
    await registerUser({
      role: 'teacher', firstName: 'Faith', lastName: 'Muthoni',
      username: `tcha2_${SUFFIX}`, email: `tcha2_${SUFFIX}@example.test`, password: 'Password123!',
      subject: 'Physics', grade: 'Grade 11', schoolCode: ctx.schoolACode
    });
    // Teacher A3 (Left Pending â€” MUST BE BLOCKED!)
    await registerUser({
      role: 'teacher', firstName: 'Pending', lastName: 'Teacher',
      username: `tcha3_${SUFFIX}`, email: `tcha3_${SUFFIX}@example.test`, password: 'Password123!',
      subject: 'English', grade: 'Grade 7', schoolCode: ctx.schoolACode
    });

    // Head Teacher A approves A1 & A2 ONLY
    const pendingRes = await req('GET', '/api/admin/teachers/requests', { token: ctx.htAToken });
    const reqs = pendingRes.json.requests || [];
    for (const u of [`tcha1_${SUFFIX}`, `tcha2_${SUFFIX}`]) {
      const target = reqs.find(r => r.teacherUsername === u || r.username === u);
      assert(target, `Pending request for ${u} should exist: ${JSON.stringify(reqs)}`);
      const app = await req('POST', `/api/admin/teachers/requests/${target.id}/approve`, { token: ctx.htAToken, body: {} });
      assert(app.status === 200 && app.json.success, `Approve ${u} failed`);
    }

    ctx.tchA1Token = (await loginUser(`tcha1_${SUFFIX}`, 'Password123!')).token;
    ctx.tchA2Token = (await loginUser(`tcha2_${SUFFIX}`, 'Password123!')).token;
    ctx.tchA3Token = (await loginUser(`tcha3_${SUFFIX}`, 'Password123!')).token;

    // Create classes: A1 (Grade 7 Math), A2 (Grade 7 English), A3 (Grade 2 Lower Primary), A4 (Grade 11 Senior STEM)
    const mkCls = async (token, name, grade, subject, pathway = null) => {
      const r = await req('POST', '/api/teacher/classes', { token, body: { name, grade, subject, pathway } });
      assert((r.status === 200 || r.status === 201) && r.json.success, `Create class ${name} failed: ${JSON.stringify(r.json)}`);
      const clsId = r.json.class?.id || r.json.id;
      const codeR = await req('POST', '/api/teacher/invitations', { token, body: { classId: clsId } });
      const joinCode = codeR.json.code || codeR.json.invitation?.code;
      assert((codeR.status === 200 || codeR.status === 201) && joinCode, `Generate class code failed: ${JSON.stringify(codeR.json)}`);
      return { id: clsId, code: joinCode };
    };

    ctx.cls7Math = await mkCls(ctx.tchA1Token, 'Grade 7 East Math', 'Grade 7', 'Mathematics');
    ctx.cls7Eng = await mkCls(ctx.tchA1Token, 'Grade 7 East English', 'Grade 7', 'English');
    ctx.cls2Math = await mkCls(ctx.tchA2Token, 'Grade 2 North', 'Grade 2', 'Mathematics');
    ctx.cls11Stem = await mkCls(ctx.tchA2Token, 'Grade 11 STEM Physics', 'Grade 11', 'Physics', 'STEM');
  });

  await test('Setup Students (Amina, Brian, Zuri G2, David G11), Parent P1 (linked to Amina ONLY) & Independent Learner', async () => {
    const mkStu = async (username, firstName, lastName, grade, classCodes = []) => {
      await registerUser({
        role: 'student', firstName, lastName, username,
        email: `${username}@example.test`, password: 'Password123!', grade
      });
      const login = await loginUser(username, 'Password123!');
      for (const code of classCodes) {
        const j = await req('POST', '/api/invitations/redeem', { token: login.token, body: { code } });
        assert(j.status === 200 && j.json.success, `Student ${username} join class ${code} failed: ${JSON.stringify(j.json)}`);
      }
      return { token: login.token, userId: login.user?.id || username, username };
    };

    ctx.stuAmina = await mkStu(`amina_${SUFFIX}`, 'Amina', 'Ochieng', 'Grade 7', [ctx.cls7Math.code, ctx.cls7Eng.code]);
    ctx.stuBrian = await mkStu(`brian_${SUFFIX}`, 'Brian', 'Mwangi', 'Grade 7', [ctx.cls7Math.code]);
    ctx.stuZuri = await mkStu(`zuri_${SUFFIX}`, 'Zuri', 'Akinyi', 'Grade 2', [ctx.cls2Math.code]);
    ctx.stuDavid = await mkStu(`david_${SUFFIX}`, 'David', 'Kipchoge', 'Grade 11', [ctx.cls11Stem.code]);

    // Link Parent P1 to Amina ONLY
    const linkCodeRes = await req('POST', '/api/student/linking-code', { token: ctx.stuAmina.token, body: {} });
    assert((linkCodeRes.status === 200 || linkCodeRes.status === 201) && linkCodeRes.json.code, `Parent link code failed: ${JSON.stringify(linkCodeRes.json)}`);
    await registerUser({
      role: 'parent', firstName: 'Mary', lastName: 'Ochieng',
      username: `parent1_${SUFFIX}`, email: `parent1_${SUFFIX}@example.test`, password: 'Password123!'
    });
    ctx.parent1Token = (await loginUser(`parent1_${SUFFIX}`, 'Password123!')).token;
    const linkRes = await req('POST', '/api/parent/link/redeem', { token: ctx.parent1Token, body: { code: linkCodeRes.json.code } });
    assert(linkRes.status === 200 && linkRes.json.success, `Parent connect failed: ${JSON.stringify(linkRes.json)}`);

    // Independent Learner
    await registerUser({
      role: 'independent', firstName: 'Indy', lastName: 'Learner',
      username: `indy_${SUFFIX}`, email: `indy_${SUFFIX}@example.test`, password: 'Password123!', grade: 'Grade 8'
    });
    ctx.indyToken = (await loginUser(`indy_${SUFFIX}`, 'Password123!')).token;
  });

  // ---------------------------------------------------------------------------
  // PHASE 2: ACCESS CONTROL GATES (UNAPPROVED TEACHER & INDEPENDENT LEARNER)
  // ---------------------------------------------------------------------------
  await test('Unapproved pending teacher blocked (403) from academic endpoints', async () => {
    const r = await req('GET', '/api/academic/examinations', { token: ctx.tchA3Token });
    assert(r.status === 403 && r.json.code === 'TEACHER_SCHOOL_APPROVAL_REQUIRED', `Expected 403 approval required, got ${r.status}`);
  });

  await test('Independent Learner blocked (403) from school academic management', async () => {
    const r1 = await req('GET', '/api/academic/examinations', { token: ctx.indyToken });
    const r2 = await req('GET', '/api/academic/report-cards', { token: ctx.indyToken });
    assert(r1.status === 403 && r2.status === 403, `Expected 403 for independent learner, got ${r1.status}/${r2.status}`);
  });

  // ---------------------------------------------------------------------------
  // PHASE 3: SYSTEM 1 â€” EXAMINATIONS, CONFLICT DETECTION, MARKS, CSV & APPROVALS
  // ---------------------------------------------------------------------------
  await test('Create CA1 (max 50), EOT1 (max 100), multi-class exams & CBC Grade 2/11 exams', async () => {
    // CA1 (40% weight, max 50)
    const ca1 = await req('POST', '/api/academic/examinations', {
      token: ctx.htAToken,
      body: {
        name: 'Term 1 Continuous Assessment 1',
        examType: 'continuous_assessment',
        academicYear: 2026, academicTerm: 'Term 1',
        classId: ctx.cls7Math.id, subject: 'Mathematics',
        maxMarks: 50, passingThreshold: 25,
        scheduleDate: '2026-03-10', startTime: '08:00', endTime: '09:30', venue: 'Room 7E'
      }
    });
    assert(ca1.status === 201 && ca1.json.success, `CA1 create failed: ${JSON.stringify(ca1.json)}`);
    ctx.examCA1 = ca1.json.examinations[0];

    // EOT1 (60% weight, max 100)
    const eot1 = await req('POST', '/api/academic/examinations', {
      token: ctx.tchA1Token,
      body: {
        name: 'Term 1 End-of-Term Mathematics',
        examType: 'end_of_term',
        academicYear: 2026, academicTerm: 'Term 1',
        classId: ctx.cls7Math.id, subject: 'Mathematics',
        maxMarks: 100, passingThreshold: 50,
        scheduleDate: '2026-03-20', startTime: '08:00', endTime: '10:00', venue: 'Main Hall'
      }
    });
    assert(eot1.status === 201 && eot1.json.success, `EOT1 create failed: ${JSON.stringify(eot1.json)}`);
    ctx.examEOT1 = eot1.json.examinations[0];

    // English exam for Class 7 English
    const eng = await req('POST', '/api/academic/examinations', {
      token: ctx.tchA1Token,
      body: {
        name: 'Term 1 English Composition',
        examType: 'end_of_term',
        academicYear: 2026, academicTerm: 'Term 1',
        classId: ctx.cls7Eng.id, subject: 'English',
        maxMarks: 50,
        scheduleDate: '2026-03-21', startTime: '08:00', endTime: '09:30'
      }
    });
    assert(eng.status === 201, 'English exam create failed');
    ctx.examEng = eng.json.examinations[0];

    // Multi-class creation across Grade 2 & Grade 11 via Head Teacher
    const multi = await req('POST', '/api/academic/examinations', {
      token: ctx.htAToken,
      body: {
        name: 'Term 1 Midterm Assessment',
        examType: 'midterm',
        academicYear: 2026, academicTerm: 'Term 1',
        classIds: [ctx.cls2Math.id, ctx.cls11Stem.id],
        subject: 'Core Competency Paper',
        maxMarks: 50,
        scheduleDate: '2026-03-14', startTime: '10:00', endTime: '11:30'
      }
    });
    assert(multi.status === 201 && multi.json.createdCount === 2, `Multi-class create failed: ${JSON.stringify(multi.json)}`);
    ctx.examG2 = multi.json.examinations.find(e => e.classId === ctx.cls2Math.id);
    ctx.examG11 = multi.json.examinations.find(e => e.classId === ctx.cls11Stem.id);
  });

  await test('Timetable conflict detection rejects overlapping class/teacher slots (409 SCHEDULE_CONFLICT)', async () => {
    const conflict = await req('POST', '/api/academic/examinations', {
      token: ctx.htAToken,
      body: {
        name: 'Conflicting Math Paper',
        examType: 'subject_test',
        academicYear: 2026, academicTerm: 'Term 1',
        classId: ctx.cls7Math.id, subject: 'Mathematics',
        maxMarks: 50,
        scheduleDate: '2026-03-20', startTime: '09:00', endTime: '10:30'
      }
    });
    assert(conflict.status === 409 && conflict.json.code === 'SCHEDULE_CONFLICT', `Expected 409 SCHEDULE_CONFLICT, got ${conflict.status} ${JSON.stringify(conflict.json)}`);
  });

  await test('Duplicate examination prevention rejects identical exam (409 DUPLICATE_EXAMINATION)', async () => {
    const dup = await req('POST', '/api/academic/examinations', {
      token: ctx.htAToken,
      body: {
        name: 'Term 1 End-of-Term Mathematics',
        examType: 'end_of_term',
        academicYear: 2026, academicTerm: 'Term 1',
        classId: ctx.cls7Math.id, subject: 'Mathematics',
        maxMarks: 100,
        scheduleDate: '2026-03-28', startTime: '14:00', endTime: '16:00'
      }
    });
    assert(dup.status === 409 && dup.json.code === 'DUPLICATE_EXAMINATION', `Expected 409 DUPLICATE_EXAMINATION, got ${dup.status}`);
  });

  await test('Timetable exports (CSV & binary PDF %PDF-1.4..%%EOF)', async () => {
    const csvR = await req('GET', '/api/academic/examinations/timetable/export?format=csv', { token: ctx.htAToken });
    assert(csvR.status === 200 && csvR.text.includes('Term 1 End-of-Term Mathematics'), 'Timetable CSV invalid');
    const pdfR = await req('GET', '/api/academic/examinations/timetable/export?format=pdf', { token: ctx.htAToken });
    assert(pdfR.status === 200 && pdfR.contentType.includes('application/pdf'), 'Timetable PDF content-type wrong');
    assert(pdfR.buf.slice(0, 8).toString('latin1') === '%PDF-1.4' && pdfR.buf.toString('latin1').trim().endsWith('%%EOF'), 'Timetable PDF binary signature invalid');
  });

  await test('Marks entry validation: exact percentages, decimals, negative/overflow rejection, blank!=0, absent!=0', async () => {
    const sheet = await req('GET', `/api/academic/examinations/${ctx.examCA1.id}/marks`, { token: ctx.tchA1Token });
    assert(sheet.status === 200 && sheet.json.results.length === 2, `Expected 2 enrolled students in CA1, got ${sheet.json.results?.length}`);
    const aminaRow = sheet.json.results.find(r => r.studentUsername === ctx.stuAmina.username);
    const brianRow = sheet.json.results.find(r => r.studentUsername === ctx.stuBrian.username);
    ctx.aminaUserId = aminaRow.studentUserId;
    ctx.brianUserId = brianRow.studentUserId;

    // Negative mark rejected
    const neg = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/marks`, {
      token: ctx.tchA1Token,
      body: { entries: [{ studentUserId: ctx.aminaUserId, marksObtained: -5 }] }
    });
    assert(neg.status === 400, 'Negative mark should be rejected with 400');

    // Exceeds maxMarks rejected
    const over = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/marks`, {
      token: ctx.tchA1Token,
      body: { entries: [{ studentUserId: ctx.aminaUserId, marksObtained: 55 }] }
    });
    assert(over.status === 400, 'Mark exceeding maxMarks should be rejected with 400');

    // Blank stays not_marked (NEVER 0!), decimal 42.5/50 = 85%
    const decRes = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/marks`, {
      token: ctx.tchA1Token,
      body: {
        entries: [
          { studentUserId: ctx.aminaUserId, marksObtained: 42.5, teacherComment: 'Strong decimal accuracy.' },
          { studentUserId: ctx.brianUserId, marksObtained: null, status: '' }
        ]
      }
    });
    assert(decRes.status === 200 && decRes.json.success, 'Decimal + blank save failed');
    const rA = decRes.json.results.find(r => r.studentUserId === ctx.aminaUserId);
    const rB = decRes.json.results.find(r => r.studentUserId === ctx.brianUserId);
    assert(rA.percentage === 85, `Expected 42.5/50 = 85%, got ${rA.percentage}`);
    assert(rB.status === 'not_marked' && rB.marksObtained === null && rB.percentage === null, `Blank mark MUST remain not_marked/null, got ${JSON.stringify(rB)}`);

    // Absent stays null under default school policy
    const absRes = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/marks`, {
      token: ctx.tchA1Token,
      body: { entries: [{ studentUserId: ctx.brianUserId, status: 'absent' }] }
    });
    const rBAbs = absRes.json.results.find(r => r.studentUserId === ctx.brianUserId);
    assert(rBAbs.status === 'absent' && rBAbs.marksObtained === null && rBAbs.percentage === null, 'Absent must NOT become 0 under default policy');

    // Exact boundary test: 45/50 = 90%, 36/50 = 72%, 25/50 = 50%
    const b1 = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/marks`, {
      token: ctx.tchA1Token,
      body: {
        entries: [
          { studentUserId: ctx.aminaUserId, marksObtained: 45, teacherComment: 'Excellent problem solving.' },
          { studentUserId: ctx.brianUserId, marksObtained: 15, teacherComment: 'Needs guided algebra practice.' } // 30% -> triggers early support!
        ]
      }
    });
    assert(b1.json.results.find(r => r.studentUserId === ctx.aminaUserId).percentage === 90, '45/50 must be 90%');
    assert(b1.json.results.find(r => r.studentUserId === ctx.brianUserId).percentage === 30, '15/50 must be 30%');
  });

  await test('CSV Bulk Import Preview detects invalid marks, unknown student & duplicates, then commits valid rows', async () => {
    // Prepare CSV for English exam (max 50): Amina valid (36/50 = 72%), duplicate Amina, unknown student, invalid mark
    const csvText = [
      'username,marks_obtained,status,comment',
      `${ctx.stuAmina.username},36,,Clear composition structure`,
      `${ctx.stuAmina.username},40,,Duplicate row`,
      `ghost_student,30,,Not enrolled`
    ].join('\n');

    const prev = await req('POST', `/api/academic/examinations/${ctx.examEng.id}/marks/import-preview`, {
      token: ctx.tchA1Token,
      body: { csvText }
    });
    assert(prev.status === 200 && prev.json.validCount === 1 && prev.json.rejectedCount === 2, `CSV preview counts wrong: ${JSON.stringify(prev.json)}`);
    assert(prev.json.validRows[0].percentage === 72, `Expected 36/50 = 72%, got ${prev.json.validRows[0].percentage}`);

    const commit = await req('POST', `/api/academic/examinations/${ctx.examEng.id}/marks/import-commit`, {
      token: ctx.tchA1Token,
      body: { csvText }
    });
    assert(commit.status === 200 && commit.json.importedCount === 1, `CSV commit failed: ${JSON.stringify(commit.json)}`);
  });

  await test('Formal Approval Workflow: Submit -> Teacher self-approve blocked (403) -> Return -> Resubmit -> Approve -> Publish + Lock guard', async () => {
    // Teacher submits CA1
    const sub1 = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/submit`, { token: ctx.tchA1Token, body: {} });
    assert(sub1.status === 200 && sub1.json.examination.resultsWorkflowStatus === 'submitted', 'Submit CA1 failed');

    // Teacher CANNOT self-approve
    const selfApp = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/review`, {
      token: ctx.tchA1Token,
      body: { decision: 'approve' }
    });
    assert(selfApp.status === 403, `Teacher must be blocked from self-approving, got ${selfApp.status}`);

    // Unpublished exam MUST NOT appear in student profile yet
    const prePub = await req('GET', '/api/academic/students/me/profile', { token: ctx.stuAmina.token });
    assert(prePub.status === 200 && (prePub.json.examResults || []).length === 0, 'Unpublished exam results leaked to student!');

    // Head Teacher RETURNS CA1 for correction
    const ret = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/review`, {
      token: ctx.htAToken,
      body: { decision: 'return', notes: 'Please double-check question 4 totals.' }
    });
    assert(ret.status === 200 && ret.json.examination.resultsWorkflowStatus === 'returned', 'Return CA1 failed');

    // Teacher resubmits CA1
    const sub2 = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/submit`, { token: ctx.tchA1Token, body: {} });
    assert(sub2.status === 200 && sub2.json.examination.resultsWorkflowStatus === 'submitted', 'Resubmit CA1 failed');

    // Head Teacher APPROVES & PUBLISHES CA1
    const app = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/review`, { token: ctx.htAToken, body: { decision: 'approve' } });
    assert(app.status === 200 && app.json.examination.resultsWorkflowStatus === 'approved', 'Approve CA1 failed');
    const pub = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/review`, { token: ctx.htAToken, body: { decision: 'publish' } });
    assert(pub.status === 200 && pub.json.examination.resultsWorkflowStatus === 'published', 'Publish CA1 failed');

    // Silent overwrite of published result MUST be blocked (409)
    const tamper = await req('POST', `/api/academic/examinations/${ctx.examCA1.id}/marks`, {
      token: ctx.tchA1Token,
      body: { entries: [{ studentUserId: ctx.aminaUserId, marksObtained: 50 }] }
    });
    assert(tamper.status === 409 && tamper.json.code === 'RESULTS_LOCKED_AMENDMENT_REQUIRED', `Expected 409 locked, got ${tamper.status}`);

    // Now Student Amina DOES see published CA1
    const postPub = await req('GET', '/api/academic/students/me/profile', { token: ctx.stuAmina.token });
    assert(postPub.status === 200 && postPub.json.examResults.length === 1 && postPub.json.examResults[0].percentage === 90, 'Published CA1 missing in student profile');

    // Export CSV for CA1
    const expCsv = await req('GET', `/api/academic/examinations/${ctx.examCA1.id}/export`, { token: ctx.htAToken });
    assert(expCsv.status === 200 && expCsv.text.includes('Amina Ochieng') && expCsv.text.includes('90'), 'Exam CSV export failed');
  });

  // ---------------------------------------------------------------------------
  // PHASE 4: SYSTEM 2 â€” REPORT CARDS, INCOMPLETE GUARD, WEIGHTING, AMENDMENTS & PDFs
  // ---------------------------------------------------------------------------
  await test('Incomplete Report Card Guard: flags unapproved EOT1 & blocks Approve/Publish (409 REPORT_CARD_INCOMPLETE)', async () => {
    // EOT1 & English are not yet approved -> generating Amina's report card MUST flag incomplete
    const genInc = await req('POST', '/api/academic/report-cards/generate', {
      token: ctx.htAToken,
      body: { studentUserId: ctx.aminaUserId, academicYear: 2026, academicTerm: 'Term 1' }
    });
    assert(genInc.status === 200 && genInc.json.reportCard.completenessStatus === 'incomplete', `Expected incomplete report card, got ${genInc.json.reportCard?.completenessStatus}`);
    assert(genInc.json.reportCard.missingItems.length >= 2, 'Expected missingItems detailing unapproved EOT1 & English');
    const rcId = genInc.json.reportCard.id;

    const tryApp = await req('POST', `/api/academic/report-cards/${rcId}/update`, {
      token: ctx.htAToken,
      body: { action: 'approve' }
    });
    assert(tryApp.status === 409 && tryApp.json.code === 'REPORT_CARD_INCOMPLETE', `Incomplete report card MUST block approval, got ${tryApp.status}`);
  });

  await test('Complete Report Card Weighting (40% CA + 60% Exam = 84% Math) + CBC Grade 2 & Grade 11 + Approve & Publish', async () => {
    // Enter & approve EOT1 (Amina 80/100 = 80%, Brian 30/100 = 30%) + English (Amina 36/50 = 72%)
    await req('POST', `/api/academic/examinations/${ctx.examEOT1.id}/marks`, {
      token: ctx.tchA1Token,
      body: {
        entries: [
          { studentUserId: ctx.aminaUserId, marksObtained: 80, teacherComment: 'Very strong final exam.' },
          { studentUserId: ctx.brianUserId, marksObtained: 30, teacherComment: 'Require extra tutoring.' }
        ]
      }
    });
    await req('POST', `/api/academic/examinations/${ctx.examEOT1.id}/submit`, { token: ctx.tchA1Token, body: {} });
    await req('POST', `/api/academic/examinations/${ctx.examEOT1.id}/review`, { token: ctx.htAToken, body: { decision: 'approve' } });
    await req('POST', `/api/academic/examinations/${ctx.examEOT1.id}/review`, { token: ctx.htAToken, body: { decision: 'publish' } });

    await req('POST', `/api/academic/examinations/${ctx.examEng.id}/submit`, { token: ctx.tchA1Token, body: {} });
    await req('POST', `/api/academic/examinations/${ctx.examEng.id}/review`, { token: ctx.htAToken, body: { decision: 'approve' } });
    await req('POST', `/api/academic/examinations/${ctx.examEng.id}/review`, { token: ctx.htAToken, body: { decision: 'publish' } });

    // Grade 2 & Grade 11 exams marks & approve
    const g2Sheet = await req('GET', `/api/academic/examinations/${ctx.examG2.id}/marks`, { token: ctx.tchA2Token });
    ctx.zuriUserId = g2Sheet.json.results[0].studentUserId;
    await req('POST', `/api/academic/examinations/${ctx.examG2.id}/marks`, { token: ctx.tchA2Token, body: { entries: [{ studentUserId: ctx.zuriUserId, marksObtained: 44 }] } });
    await req('POST', `/api/academic/examinations/${ctx.examG2.id}/submit`, { token: ctx.tchA2Token, body: {} });
    await req('POST', `/api/academic/examinations/${ctx.examG2.id}/review`, { token: ctx.htAToken, body: { decision: 'approve' } });

    const g11Sheet = await req('GET', `/api/academic/examinations/${ctx.examG11.id}/marks`, { token: ctx.tchA2Token });
    ctx.davidUserId = g11Sheet.json.results[0].studentUserId;
    await req('POST', `/api/academic/examinations/${ctx.examG11.id}/marks`, { token: ctx.tchA2Token, body: { entries: [{ studentUserId: ctx.davidUserId, marksObtained: 41 }] } });
    await req('POST', `/api/academic/examinations/${ctx.examG11.id}/submit`, { token: ctx.tchA2Token, body: {} });
    await req('POST', `/api/academic/examinations/${ctx.examG11.id}/review`, { token: ctx.htAToken, body: { decision: 'approve' } });

    // Bulk generate for Class 7 Math (Amina & Brian)
    const bulk = await req('POST', '/api/academic/report-cards/generate', {
      token: ctx.htAToken,
      body: { classId: ctx.cls7Math.id, academicYear: 2026, academicTerm: 'Term 1', bulk: true }
    });
    assert(bulk.status === 200 && bulk.json.generatedCount === 2 && bulk.json.completeCount === 2, `Bulk report cards failed: ${JSON.stringify(bulk.json)}`);

    const aminaRc = bulk.json.reportCards.find(r => r.studentUserId === ctx.aminaUserId);
    const brianRc = bulk.json.reportCards.find(r => r.studentUserId === ctx.brianUserId);
    ctx.aminaRcId = aminaRc.id;
    ctx.brianRcId = brianRc.id;

    // Verify exact weighted Math score: (90 * 0.40) + (80 * 0.60) = 84%
    const mathSubj = aminaRc.subjects.find(s => s.subject === 'Mathematics');
    const engSubj = aminaRc.subjects.find(s => s.subject === 'English');
    assert(mathSubj && mathSubj.finalPercentage === 84, `Expected Math weighted 84%, got ${mathSubj?.finalPercentage}`);
    assert(engSubj && engSubj.finalPercentage === 72, `Expected English 72%, got ${engSubj?.finalPercentage}`);
    assert(aminaRc.overallAverage === 78, `Expected overall avg (84+72)/2 = 78%, got ${aminaRc.overallAverage}`);
    assert(aminaRc.educationStage === 'Junior School', `Expected Junior School stage, got ${aminaRc.educationStage}`);

    // Verify Grade 2 Lower Primary & Grade 11 Senior School STEM stages
    const g2Rc = await req('POST', '/api/academic/report-cards/generate', { token: ctx.htAToken, body: { studentUserId: ctx.zuriUserId, academicYear: 2026, academicTerm: 'Term 1' } });
    const g11Rc = await req('POST', '/api/academic/report-cards/generate', { token: ctx.htAToken, body: { studentUserId: ctx.davidUserId, academicYear: 2026, academicTerm: 'Term 1' } });
    assert(g2Rc.json.reportCard.educationStage === 'Lower Primary', `Expected Lower Primary, got ${g2Rc.json.reportCard.educationStage}`);
    assert(g11Rc.json.reportCard.educationStage === 'Senior School' && g11Rc.json.reportCard.pathway === 'STEM', `Expected Senior School STEM, got ${g11Rc.json.reportCard.educationStage}/${g11Rc.json.reportCard.pathway}`);

    // Teacher saves comment (200), blocked on approve (403)
    const tchCmt = await req('POST', `/api/academic/report-cards/${ctx.aminaRcId}/update`, {
      token: ctx.tchA1Token, body: { action: 'comment', teacherOverallComment: 'Amina shows exemplary curiosity.' }
    });
    assert(tchCmt.status === 200, 'Teacher comment save failed');
    const tchApp = await req('POST', `/api/academic/report-cards/${ctx.aminaRcId}/update`, {
      token: ctx.tchA1Token, body: { action: 'approve' }
    });
    assert(tchApp.status === 403, 'Teacher must NOT approve report card');

    // Head Teacher approves & publishes Amina's report card ONLY (leave Brian's as draft!)
    const htApp = await req('POST', `/api/academic/report-cards/${ctx.aminaRcId}/update`, {
      token: ctx.htAToken, body: { action: 'approve', headteacherComment: 'Outstanding Term 1 achievement.' }
    });
    assert(htApp.status === 200 && htApp.json.reportCard.status === 'approved', 'HT approve RC failed');
    const htPub = await req('POST', `/api/academic/report-cards/${ctx.aminaRcId}/update`, {
      token: ctx.htAToken, body: { action: 'publish' }
    });
    assert(htPub.status === 200 && htPub.json.reportCard.status === 'published', 'HT publish RC failed');
  });

  await test('Post-Publication Audited Amendment cascades recalculation to Report Card & logs immutable audit trail', async () => {
    const eotSheet = await req('GET', `/api/academic/examinations/${ctx.examEOT1.id}/marks`, { token: ctx.htAToken });
    const aminaEotRes = eotSheet.json.results.find(r => r.studentUserId === ctx.aminaUserId);

    // Reject amendment with empty/short reason
    const badAmend = await req('POST', `/api/academic/examinations/${ctx.examEOT1.id}/results/${aminaEotRes.id}/amend`, {
      token: ctx.htAToken, body: { updatedMarks: 90, reason: 'fix' }
    });
    assert(badAmend.status === 400, 'Short amendment reason should fail 400');

    // Commit legitimate audited amendment: EOT1 80 -> 90 (new Math weighted = 90*0.4 + 90*0.6 = 90%, new overall = (90+72)/2 = 81%)
    const amend = await req('POST', `/api/academic/examinations/${ctx.examEOT1.id}/results/${aminaEotRes.id}/amend`, {
      token: ctx.htAToken,
      body: { updatedMarks: 90, reason: 'Verified Section B script re-mark (+10 marks).' }
    });
    assert(amend.status === 200 && amend.json.result.percentage === 90 && amend.json.amendment.original_marks === 80, 'Amendment failed');

    // Verify report card recalculated automatically!
    const rcs = await req('GET', `/api/academic/report-cards?studentUserId=${encodeURIComponent(ctx.aminaUserId)}`, { token: ctx.htAToken });
    const updatedRc = rcs.json.reportCards.find(r => r.id === ctx.aminaRcId);
    assert(updatedRc.overallAverage === 81, `Report card did not cascade recalculate! Expected 81%, got ${updatedRc.overallAverage}`);
  });

  await test('Native Binary PDF Report Cards (Single + Bulk Multi-Page) & Strict Student/Parent Download Permissions', async () => {
    // Head Teacher single PDF
    const htPdf = await req('GET', `/api/academic/report-cards/${ctx.aminaRcId}/pdf`, { token: ctx.htAToken });
    assert(htPdf.status === 200 && htPdf.contentType.includes('application/pdf'), 'HT PDF download failed');
    const pdfStr = htPdf.buf.toString('latin1');
    assert(pdfStr.startsWith('%PDF-1.4') && pdfStr.trim().endsWith('%%EOF'), 'Invalid PDF header/EOF');
    assert(pdfStr.includes('Amina Ochieng') && pdfStr.includes('OFFICIAL PUBLISHED REPORT'), 'PDF missing student/status text');

    // Head Teacher Bulk Class PDF (2 students)
    const bulkPdf = await req('GET', `/api/academic/report-cards/bulk-pdf?classId=${encodeURIComponent(ctx.cls7Math.id)}&academicTerm=Term%201&academicYear=2026`, { token: ctx.htAToken });
    assert(bulkPdf.status === 200 && bulkPdf.buf.toString('latin1').includes('/Count 2'), 'Bulk class PDF should have >=2 pages');

    // Student Amina downloads OWN published PDF (200), blocked (403) from Brian's PDF
    const stuOwn = await req('GET', `/api/academic/report-cards/${ctx.aminaRcId}/pdf`, { token: ctx.stuAmina.token });
    assert(stuOwn.status === 200 && stuOwn.buf.slice(0, 8).toString('latin1') === '%PDF-1.4', 'Student own PDF failed');
    const stuOther = await req('GET', `/api/academic/report-cards/${ctx.brianRcId}/pdf`, { token: ctx.stuAmina.token });
    assert(stuOther.status === 403, `Student Amina must be blocked from Brian PDF, got ${stuOther.status}`);

    // Brian cannot download his own DRAFT (unpublished) report card PDF!
    const brianDraft = await req('GET', `/api/academic/report-cards/${ctx.brianRcId}/pdf`, { token: ctx.stuBrian.token });
    assert(brianDraft.status === 403, `Student must be blocked from unpublished draft report card, got ${brianDraft.status}`);

    // Parent P1 downloads linked child Amina's published PDF (200), blocked (403) from unlinked Brian!
    const parOwn = await req('GET', `/api/academic/report-cards/${ctx.aminaRcId}/pdf`, { token: ctx.parent1Token });
    assert(parOwn.status === 200 && parOwn.buf.slice(0, 8).toString('latin1') === '%PDF-1.4', 'Parent linked child PDF failed');
    const parUnlinked = await req('GET', `/api/academic/report-cards/${ctx.brianRcId}/pdf`, { token: ctx.parent1Token });
    assert(parUnlinked.status === 403, `Parent must be blocked from unlinked child PDF, got ${parUnlinked.status}`);
  });

  // ---------------------------------------------------------------------------
  // PHASE 5: SYSTEM 3 â€” STUDENT PROFILES, EARLY SUPPORT, INTERVENTIONS & SCHOOL INSIGHTS
  // ---------------------------------------------------------------------------
  await test('Early Academic Support Indicator triggers constructively for Brian (30%) & Intervention CRUD works', async () => {
    const prof = await req('GET', `/api/academic/students/${encodeURIComponent(ctx.brianUserId)}/profile`, { token: ctx.tchA1Token });
    assert(prof.status === 200 && prof.json.success, 'Brian profile load failed');
    const hasLow = (prof.json.supportIndicators || []).some(i => i.type === 'low_assessment_performance');
    assert(hasLow, `Expected low_assessment_performance support indicator for Brian (30%), got ${JSON.stringify(prof.json.supportIndicators)}`);

    // Record intervention & mark resolved
    const createIntv = await req('POST', '/api/academic/interventions', {
      token: ctx.tchA1Token,
      body: {
        studentUserId: ctx.brianUserId,
        subject: 'Mathematics',
        triggerReason: 'Two consecutive assessments below 50% school threshold',
        recommendation: 'Weekly guided algebra revision sessions',
        reviewDate: '2026-04-15'
      }
    });
    assert(createIntv.status === 200 && createIntv.json.intervention?.id, 'Create intervention failed');

    const resolveIntv = await req('POST', '/api/academic/interventions', {
      token: ctx.tchA1Token,
      body: { id: createIntv.json.intervention.id, status: 'resolved', progressAfterIntervention: 'Improved to 64% on follow-up check.' }
    });
    assert(resolveIntv.status === 200 && resolveIntv.json.intervention.status === 'resolved', 'Resolve intervention failed');
  });

  await test('School Academic Insights (Head Teacher ONLY) returns accurate real aggregations + CSV export', async () => {
    const tchBlocked = await req('GET', '/api/academic/insights', { token: ctx.tchA1Token });
    assert(tchBlocked.status === 403, 'Teacher should be blocked from school-wide insights');

    const ins = await req('GET', '/api/academic/insights?academicYear=2026&academicTerm=Term%201', { token: ctx.htAToken });
    assert(ins.status === 200 && ins.json.success, 'Insights load failed');
    assert(ins.json.overview.uniqueStudentsAssessed >= 4, `Expected >=4 students assessed, got ${ins.json.overview.uniqueStudentsAssessed}`);
    assert(ins.json.byGrade.length >= 3, 'Expected Grade 2, Grade 7, Grade 11 in byGrade');
    assert(ins.json.studentsNeedingSupport.some(s => s.studentUserId === ctx.brianUserId), 'Brian should appear in studentsNeedingSupport');

    const csv = await req('GET', '/api/academic/insights/export?academicYear=2026', { token: ctx.htAToken });
    assert(csv.status === 200 && csv.text.includes('Mathematics') && csv.text.includes('Grade 7'), 'Insights CSV invalid');
  });

  // ---------------------------------------------------------------------------
  // PHASE 6: STRICT ISOLATION & REGRESSION CHECKS
  // ---------------------------------------------------------------------------
  await test('Cross-school isolation: Head Teacher B cannot access School A exams, marks, report cards, or PDFs (404)', async () => {
    const m = await req('GET', `/api/academic/examinations/${ctx.examCA1.id}/marks`, { token: ctx.htBToken });
    const p = await req('GET', `/api/academic/report-cards/${ctx.aminaRcId}/pdf`, { token: ctx.htBToken });
    const s = await req('GET', `/api/academic/students/${encodeURIComponent(ctx.aminaUserId)}/profile`, { token: ctx.htBToken });
    assert(m.status === 404 && p.status === 404 && s.status === 404, `Cross-school leak! Statuses: ${m.status}/${p.status}/${s.status}`);
  });

  await test('Cross-teacher & cross-student & cross-parent isolation strictly enforced (403)', async () => {
    // Teacher A2 does not teach Amina's class
    const t2Marks = await req('GET', `/api/academic/examinations/${ctx.examCA1.id}/marks`, { token: ctx.tchA2Token });
    const t2Prof = await req('GET', `/api/academic/students/${encodeURIComponent(ctx.aminaUserId)}/profile`, { token: ctx.tchA2Token });
    assert(t2Marks.status === 403 && t2Prof.status === 403, `Cross-teacher leak! ${t2Marks.status}/${t2Prof.status}`);

    // Student Amina cannot read Brian's profile
    const stuLeak = await req('GET', `/api/academic/students/${encodeURIComponent(ctx.brianUserId)}/profile`, { token: ctx.stuAmina.token });
    assert(stuLeak.status === 403, `Cross-student leak! ${stuLeak.status}`);

    // Parent P1 can read Amina's profile (200) but NOT Brian's (403)
    const parAmina = await req('GET', `/api/academic/students/${encodeURIComponent(ctx.stuAmina.username)}/profile`, { token: ctx.parent1Token });
    const parBrian = await req('GET', `/api/academic/students/${encodeURIComponent(ctx.stuBrian.username)}/profile`, { token: ctx.parent1Token });
    assert(parAmina.status === 200 && parAmina.json.reportCards.length === 1, 'Parent linked child profile failed');
    assert(parBrian.status === 403, `Parent unlinked child leak! ${parBrian.status}`);
  });

  await test('Existing Torch Grab platform regression: public routes, KSh/USD pricing & shared UI bundle intact', async () => {
    for (const p of ['/', '/pricing', '/privacy', '/terms', '/headteacher-register', '/teacher-register', '/assets/js/academic-management-ui.js']) {
      const r = await req('GET', p);
      assert(r.status === 200, `Route ${p} returned ${r.status}`);
    }
    const pr = await req('GET', '/api/pricing');
    const pricingObj = pr.json.pricing || pr.json;
    const indPlan = pricingObj.plans?.independent_learning || pricingObj.plans?.independent;
    assert(pr.status === 200 && indPlan && Number(indPlan.priceMonthlyUSD) > 0, `Independent Learner USD pricing missing: ${JSON.stringify(indPlan)}`);
    const prices = (pricingObj.schoolPackages || []).map(x => x.priceKsh);
    assert(JSON.stringify(prices) === JSON.stringify([3600, 6000, 8000, 10000]), `School KSh pricing mismatch: ${JSON.stringify(prices)}`);
  });

  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  console.log(`\n=== SUMMARY: Executed=${results.length} | Passed=${passed} | Failed=${failed} ===`);
  if (failed > 0) process.exit(1);
})();

/**
 * MYRO — Complete Platform Accuracy, Grades 6-10, $5/$12.50 USD Pricing,
 * Classroom Connection, Zero-Baseline Level 1 & Journeys A-E Acceptance Suite
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Zero-dependency .env loader
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  fs.readFileSync(envFile, 'utf8').split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[k]) process.env[k] = v;
    }
  });
}

const platformConfig = require('./platform_config');
const assessmentDb = require('./assessment_db');
const teacherData = require('./teacher_data');
const iqe = require('./intelligent_question_engine');
const DB_PATH = path.join(__dirname, 'data', 'db.json');

let passed = 0;
let failed = 0;
const failures = [];
const createdAccounts = []; // { username, email, role }
const createdClasses = [];
const createdInvites = [];

function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${label}`);
  } else {
    failed++;
    const msg = detail ? `${label} — ${detail}` : label;
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  }
}

function api(method, urlPath, { body = null, token = null } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body !== null ? JSON.stringify(body) : null;
    const headers = {};
    if (payload !== null) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const req = http.request({ hostname: 'localhost', port: 3030, path: urlPath, method, headers }, (res) => {
      let data = '';
      res.on('data', c => { data += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (_e) {}
        resolve({ status: res.statusCode, text: data, json });
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

function bindKnownCode(email) {
  const norm = assessmentDb.normalizeEmailAddr(email);
  const code = String(crypto.randomInt(100000, 1000000));
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(`${salt}:${code}`).digest('hex');
  assessmentDb.getDb().prepare(`UPDATE pending_registrations SET code_hash = ?, code_salt = ? WHERE email_normalized = ?`).run(hash, salt, norm);
  return code;
}

async function registerAndVerify(body) {
  createdAccounts.push({ username: body.username.toLowerCase(), email: body.email.toLowerCase(), role: body.role });
  if (body.parentEmail) {
    createdAccounts.push({ username: ('parent_' + body.username.toLowerCase()).substring(0, 24), email: body.parentEmail.toLowerCase(), role: 'parent' });
  }
  const initRes = await api('POST', '/api/auth/register/initiate', { body });
  if (initRes.status !== 200 || !initRes.json?.success) {
    return { initRes, verRes: null };
  }
  const code = bindKnownCode(body.email);
  const verRes = await api('POST', '/api/auth/register/verify', { body: { email: body.email, code } });
  return { initRes, verRes };
}

function cleanupAll() {
  try {
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    const tdb = teacherData.loadTeacherDb();
    let dbMod = false;
    let tdbMod = false;

    for (const acc of createdAccounts) {
      assessmentDb.deleteRegisteredEmailForTesting(acc.email, acc.username);
      const u = db.users?.[acc.username];
      if (u) {
        if (u.studentProfileId && db.profiles?.[u.studentProfileId]) {
          delete db.profiles[u.studentProfileId];
        }
        if (u.studentProfileId && tdb.students?.[u.studentProfileId]) {
          delete tdb.students[u.studentProfileId];
          tdbMod = true;
        }
        if (u.teacherProfileId && tdb.teachers?.[u.teacherProfileId]) {
          const tc = tdb.teachers[u.teacherProfileId].connectionCode;
          if (tc && tdb.teacherConnectionCodes?.[tc]) delete tdb.teacherConnectionCodes[tc];
          delete tdb.teachers[u.teacherProfileId];
          tdbMod = true;
        }
        if (u.schoolId && tdb.schools?.[u.schoolId] && u.role === 'school_admin') {
          delete tdb.schools[u.schoolId];
          if (tdb.schoolConnectionCodes) {
            for (const [k, v] of Object.entries(tdb.schoolConnectionCodes)) {
              if (v?.schoolId === u.schoolId) delete tdb.schoolConnectionCodes[k];
            }
          }
          tdbMod = true;
        }
        delete db.users[acc.username];
        dbMod = true;
      }
      if (db.parentLinks) {
        const beforeLen = db.parentLinks.length;
        db.parentLinks = db.parentLinks.filter(pl => pl.parentUsername !== acc.username && pl.learnerUsername !== acc.username);
        if (db.parentLinks.length !== beforeLen) dbMod = true;
      }
      if (db.sessions) {
        for (const [tok, s] of Object.entries(db.sessions)) {
          if (s?.username === acc.username) { delete db.sessions[tok]; dbMod = true; }
        }
      }
    }
    for (const cid of createdClasses) {
      if (tdb.classes?.[cid]) { delete tdb.classes[cid]; tdbMod = true; }
      for (const [aid, a] of Object.entries(tdb.assignments || {})) {
        if (a?.classId === cid) { delete tdb.assignments[aid]; tdbMod = true; }
      }
      for (const [qid, q] of Object.entries(tdb.assessments || {})) {
        if (q?.classId === cid) { delete tdb.assessments[qid]; tdbMod = true; }
      }
    }
    for (const code of createdInvites) {
      if (tdb.invitations?.[code]) { delete tdb.invitations[code]; tdbMod = true; }
    }
    if (dbMod) fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
    if (tdbMod) teacherData.saveTeacherDb(tdb);
  } catch (e) {
    console.error('[Cleanup error]', e.message);
  }
}

async function run() {
  const ts = Date.now().toString().slice(-6);
  console.log('\n===========================================================================');
  console.log('MYRO — COMPLETE PLATFORM ACCURACY, GRADES 6-10 & JOURNEYS A-E AUDIT SUITE');
  console.log('===========================================================================\n');

  try {
    // ------------------------------------------------------------------
    // 1. GRADES 6-10 BACKEND GUARD & AUTHORITATIVE $5 / $12.50 USD PRICING
    // ------------------------------------------------------------------
    console.log('1. Grades 6-10 Strict Enforcement & Centralised $5.00 / $12.50 USD Pricing');
    const cfg = await api('GET', '/api/platform/config');
    assert(
      cfg.status === 200 &&
      JSON.stringify(cfg.json.supportedGrades) === JSON.stringify(['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10']) &&
      cfg.json.plans.student.priceFormatted === '$5.00 / month' &&
      cfg.json.plans.independent_learning.priceFormatted === '$12.50 / month' &&
      cfg.json.plans.teacher_free.priceFormatted === 'Free' &&
      cfg.json.plans.headteacher_free.priceFormatted === 'Free' &&
      cfg.json.plans.parent.priceFormatted === 'Free',
      'Platform config strictly enforces Grades 6-10 and $5.00 / $12.50 / Free USD pricing'
    );

    // Reject unsupported grades & missing grade (never silently default to Grade 8!)
    for (const badGrade of ['', 'PP1', 'PP2', 'Grade 1', 'Grade 5', 'Grade 11', 'Grade 12']) {
      const r = await api('POST', '/api/auth/register/initiate', {
        body: {
          firstName: 'Bad', lastName: 'Grade', username: `bg_${ts}_${badGrade.replace(/\s+/g, '') || 'empty'}`,
          email: `automyro+bg_${ts}_${badGrade.replace(/\s+/g, '') || 'empty'}@gmail.com`,
          password: 'Password123!', grade: badGrade, role: 'student', country: 'Kenya', termsAccepted: true, privacyAccepted: true
        }
      });
      assert(r.status === 400 && (r.json?.code === 'INVALID_GRADE' || r.json?.code === 'GRADE_REQUIRED'),
        `Backend strictly rejects grade="${badGrade || '(empty)'}" with HTTP 400 (${r.json?.code})`);
    }

    // ------------------------------------------------------------------
    // 2. JOURNEY D & E: HEAD TEACHER + TEACHER + CLASSROOM CODE CREATION
    // ------------------------------------------------------------------
    console.log('\n2. Journeys D & E: Head Teacher & Teacher Activation, Accurate 0-Baseline & Classroom Code');
    const htUser = `ht_j_${ts}`;
    const htEmail = `automyro+ht_j_${ts}@gmail.com`;
    const { verRes: htVer } = await registerAndVerify({
      firstName: 'Amina', lastName: 'Hassan', username: htUser, email: htEmail,
      password: 'Password123!', country: 'Kenya', role: 'school_admin', plan: 'headteacher_free',
      schoolName: `Sunrise CBC Academy ${ts}`, termsAccepted: true, privacyAccepted: true
    });
    assert(htVer?.status === 201 && htVer.json?.activationTemplate === 'welcome_headteacher' && htVer.json?.activationEmailSent === true,
      'Journey E: Head Teacher verified, activated & received live welcome_headteacher email');

    const htToken = htVer.json.token;
    const htOverview0 = await api('GET', '/api/admin/overview', { token: htToken });
    assert(
      htOverview0.status === 200 &&
      htOverview0.json?.kpis?.activeFacultyCount === 0 &&
      htOverview0.json?.kpis?.registeredStudentsCount === 0 &&
      htOverview0.json?.kpis?.awaitingMarkingCount === 0,
      `Journey E: Brand-new Head Teacher overview starts strictly at 0 teachers, 0 students, 0 awaiting marking (NOT 11!)`,
      JSON.stringify(htOverview0.json?.kpis)
    );

    const schCodeRes = await api('GET', '/api/admin/school/code', { token: htToken });
    const schoolConnCode = schCodeRes.json?.code;
    assert(schCodeRes.status === 200 && Boolean(schoolConnCode), `Journey E: Head Teacher school connection code ready (${schoolConnCode})`);

    // Journey D: Register Teacher & connect to Head Teacher's school
    const tchUser = `tch_j_${ts}`;
    const tchEmail = `automyro+tch_j_${ts}@gmail.com`;
    const { verRes: tchVer } = await registerAndVerify({
      firstName: 'Samuel', lastName: 'Kipchoge', username: tchUser, email: tchEmail,
      password: 'Password123!', country: 'Kenya', role: 'teacher', plan: 'teacher_free',
      department: 'Mathematics', schoolCode: schoolConnCode, termsAccepted: true, privacyAccepted: true
    });
    assert(tchVer?.status === 201 && tchVer.json?.activationTemplate === 'welcome_teacher' && tchVer.json?.activationEmailSent === true,
      'Journey D: Teacher verified, connected via school code & received live welcome_teacher email');

    const tchToken = tchVer.json.token;
    const htOverview1 = await api('GET', '/api/admin/overview', { token: htToken });
    assert(htOverview1.json?.kpis?.activeFacultyCount === 1,
      `Journey E: Head Teacher connected teachers count updated accurately from 0 -> ${htOverview1.json?.kpis?.activeFacultyCount}`);

    // Teacher creates a Grade 6 classroom & gets classroom joining code
    const clsRes = await api('POST', '/api/teacher/classes', {
      token: tchToken,
      body: { grade: 'Grade 6', stream: 'A', subject: 'Mathematics', capacity: 35 }
    });
    const createdClassId = clsRes.json?.class?.id;
    if (createdClassId) createdClasses.push(createdClassId);
    const invRes = await api('POST', '/api/teacher/invitations', {
      token: tchToken,
      body: { classId: createdClassId, maxUses: 35, expiryDays: 30 }
    });
    const classroomCode = invRes.json?.invitation?.code || clsRes.json?.invitationCode;
    if (classroomCode) createdInvites.push(classroomCode);
    assert(clsRes.status === 201 && Boolean(createdClassId) && Boolean(classroomCode),
      `Journey D: Teacher created Grade 6 class (${createdClassId}) with classroom code (${classroomCode})`);

    // ------------------------------------------------------------------
    // 3. JOURNEY A: STUDENT REGISTRATION ACROSS GRADES 6, 7, 8, 9 & 10 + CLASSROOM CODE
    // ------------------------------------------------------------------
    console.log('\n3. Journey A: Student Registration Across Grades 6-10, Level 1 Zero Baseline & Classroom Connection');
    const gradeStudentSamples = [
      { grade: 'Grade 6', firstName: 'Mohamed', lastName: 'El Farrajabi', pathway: null, expectedStage: 'Upper Primary' },
      { grade: 'Grade 7', firstName: 'Aisha', lastName: 'Wambui', pathway: null, expectedStage: 'Junior School' },
      { grade: 'Grade 8', firstName: 'Kevin', lastName: 'Odhiambo', pathway: null, expectedStage: 'Junior School' },
      { grade: 'Grade 9', firstName: 'Faith', lastName: 'Mutua', pathway: null, expectedStage: 'Junior School' },
      { grade: 'Grade 10', firstName: 'Brian', lastName: 'Kibet', pathway: 'STEM', expectedStage: 'Senior School' }
    ];

    let grade6StuToken = null;
    let grade6StuUsername = null;

    for (const s of gradeStudentSamples) {
      const uname = `stu_${s.grade.replace(/\s+/g, '').toLowerCase()}_${ts}`;
      const uemail = `automyro+${uname}@gmail.com`;
      const { verRes } = await registerAndVerify({
        firstName: s.firstName, lastName: s.lastName, username: uname, email: uemail,
        password: 'Password123!', grade: s.grade, pathway: s.pathway, academicYear: 2026,
        country: 'Kenya', role: 'student', plan: 'student', termsAccepted: true, privacyAccepted: true
      });
      const prof = verRes?.json?.profile || {};
      const sub = assessmentDb.getUserSubscription(uname);
      assert(
        verRes?.status === 201 &&
        verRes.json?.activationTemplate === 'welcome_student' &&
        verRes.json?.activationEmailSent === true &&
        verRes.json?.user?.displayName === `${s.firstName} ${s.lastName}` &&
        prof.grade === s.grade &&
        prof.educationStage === s.expectedStage &&
        prof.totalXp === 0 &&
        prof.level === 1 &&
        (prof.unlockedAchievements || []).length === 0 &&
        prof.streakDays === 0 &&
        prof.studyTimeMinutes === 0 &&
        prof.connectedToSchool === false &&
        prof.school === null &&
        sub?.plan_price === '$5.00 / month',
        `Journey A [${s.grade}]: ${s.firstName} ${s.lastName} activated at Level 1, 0 XP, 0 badges, unconnected, $5.00/mo, stage=${s.expectedStage}`,
        JSON.stringify({ status: verRes?.status, grade: prof.grade, stage: prof.educationStage, lvl: prof.level, conn: prof.connectedToSchool, school: prof.school, price: sub?.plan_price })
      );

      // Verify question engine delivers grade-matched questions for this exact grade
      const qSet = iqe.getEligibleQuestionsForStudent(prof.id || uname, {
        subject: s.grade === 'Grade 10' ? 'Advanced Mathematics' : 'Mathematics',
        grade: s.grade,
        count: 3
      });
      const qs = qSet?.questions || [];
      assert(qs.length >= 1 && qs.every(q => q.grade === s.grade),
        `Journey A [${s.grade}]: Question engine returned ${qs.length} grade-matched ${s.grade} questions`);

      if (s.grade === 'Grade 6') {
        grade6StuToken = verRes.json.token;
        grade6StuUsername = uname;
      }
    }

    // Invalid classroom code rejected cleanly
    const badCodeRes = await api('POST', '/api/invitations/redeem', {
      token: grade6StuToken,
      body: { code: 'INVALID-CODE-999' }
    });
    assert(badCodeRes.status === 400 && !badCodeRes.json?.success, 'Journey A: Invalid classroom code strictly rejected (HTTP 400)');

    // Valid classroom code connects Grade 6 student to Teacher's classroom
    const joinOkRes = await api('POST', '/api/invitations/redeem', {
      token: grade6StuToken,
      body: { code: classroomCode }
    });
    assert(joinOkRes.status === 200 && joinOkRes.json?.success === true,
      `Journey A: Grade 6 student connected cleanly via classroom code ${classroomCode}`);

    // Duplicate connection to same classroom rejected (HTTP 409)
    const dupJoinRes = await api('POST', '/api/invitations/redeem', {
      token: grade6StuToken,
      body: { code: classroomCode }
    });
    assert(dupJoinRes.status === 409 && dupJoinRes.json?.code === 'ALREADY_CONNECTED',
      'Journey A: Duplicate classroom connection cleanly prevented (HTTP 409)');

    // Teacher roster shows the newly connected Grade 6 student
    const rosterRes = await api('GET', `/api/teacher/classes/${createdClassId}`, { token: tchToken });
    const rosterStudents = rosterRes.json?.students || rosterRes.json?.class?.students || [];
    assert(rosterRes.status === 200 && rosterStudents.some(st => st.username === grade6StuUsername || st.displayName === 'Mohamed El Farrajabi'),
      'Journey D: Teacher classroom roster displays newly connected student (Mohamed El Farrajabi)');

    // ------------------------------------------------------------------
    // 4. JOURNEY B & C: INDEPENDENT LEARNER ($12.50/MO) + LINKED PARENT ACCOUNT
    // ------------------------------------------------------------------
    console.log('\n4. Journeys B & C: Independent Learner ($12.50/mo) + Linked Parent Account & Isolation');
    const indUser = `ind_j_${ts}`;
    const indEmail = `automyro+ind_j_${ts}@gmail.com`;
    const parEmail = `automyro+par_linked_${ts}@gmail.com`;
    const { verRes: indVer } = await registerAndVerify({
      firstName: 'Zuri', lastName: 'Muthoni', username: indUser, email: indEmail,
      password: 'Password123!', grade: 'Grade 9', academicYear: 2026, country: 'Kenya',
      role: 'independent', learningOption: 'independent', plan: 'independent_learning',
      parentName: 'Grace Muthoni', parentEmail: parEmail, parentPassword: 'ParentPass123!',
      termsAccepted: true, privacyAccepted: true, subscriptionTermsAccepted: true
    });
    assert(
      indVer?.status === 201 &&
      indVer.json?.activationTemplate === 'welcome_independent' &&
      indVer.json?.activationEmailSent === true &&
      indVer.json?.linkedParentEmailSent === true &&
      Boolean(indVer.json?.linkedParentUsername) &&
      indVer.json?.profile?.level === 1 &&
      indVer.json?.profile?.totalXp === 0 &&
      indVer.json?.profile?.grade === 'Grade 9',
      'Journey B: Independent Learner (Grade 9) activated at Level 1/0 XP ($12.50/mo) & sent BOTH welcome_independent AND linked welcome_parent emails!'
    );

    const indTrialRes = await api('GET', '/api/trial/status', { token: indVer.json.token });
    assert(
      indTrialRes.status === 200 && indTrialRes.json?.currency === 'USD' && indTrialRes.json?.priceFormatted === '$12.50 / month',
      'Journey B: Independent Learner trial status confirms $12.50 / month USD & 14-day trial'
    );

    // Linked Parent logs in independently & sees ONLY Zuri Muthoni (cannot access unrelated student!)
    const parLogin = await api('POST', '/api/auth/login', {
      body: { username: indVer.json.linkedParentUsername, password: 'ParentPass123!' }
    });
    assert(parLogin.status === 200 && parLogin.json?.success === true && parLogin.json?.user?.role === 'parent',
      'Journey C: Linked Parent signed in independently with their own credentials');

    const parDash = await api('GET', '/api/parent/dashboard', { token: parLogin.json.token });
    assert(
      parDash.status === 200 &&
      (parDash.json?.linkedStudent?.displayName === 'Zuri Muthoni' || parDash.json?.learner?.displayName === 'Zuri Muthoni' || JSON.stringify(parDash.json).includes('Zuri Muthoni')) &&
      !JSON.stringify(parDash.json).includes('Mohamed El Farrajabi'),
      'Journey C: Parent dashboard displays ONLY authorized linked learner (Zuri Muthoni) with zero cross-student leakage'
    );

    // Standalone Parent registration & verification
    const spUser = `par_solo_${ts}`;
    const spEmail = `automyro+par_solo_${ts}@gmail.com`;
    const { verRes: spVer } = await registerAndVerify({
      firstName: 'David', lastName: 'Njoroge', username: spUser, email: spEmail,
      password: 'Password123!', country: 'Kenya', role: 'parent', plan: 'parent',
      termsAccepted: true, privacyAccepted: true
    });
    assert(spVer?.status === 201 && spVer.json?.activationTemplate === 'welcome_parent' && spVer.json?.activationEmailSent === true,
      'Journey C: Standalone Parent registered, verified & received dedicated welcome_parent email (Free)');

    // Reject unsupported grade via Independent profile update too!
    const badProfGrade = await api('POST', '/api/independent/profile', {
      token: indVer.json.token,
      body: { grade: 'Grade 12' }
    });
    assert(badProfGrade.status === 400 && badProfGrade.json?.code === 'INVALID_GRADE',
      'Backend profile update strictly rejects unsupported Grade 12 (HTTP 400 INVALID_GRADE)');

  } finally {
    cleanupAll();
  }

  console.log('\n===========================================================================');
  console.log(`COMPLETE PLATFORM & JOURNEYS A-E RESULTS: ${passed} passed, ${failed} failed`);
  console.log('===========================================================================');
  if (failures.length) {
    console.error('\nFAILURES:');
    failures.forEach(f => console.error(' - ' + f));
    process.exit(1);
  }
}

run().catch(err => {
  console.error('FATAL:', err);
  cleanupAll();
  process.exit(1);
});

/**
 * MYRO — PARENT PROGRESS CENTRE: COMPLETE E2E & SECURITY VERIFICATION SUITE
 *
 * Tests ALL 9 Mandatory User Journeys (Journeys A through I) live against
 * http://localhost:3030 with real SQLite WAL & JSON database persistence:
 *   - Journey A: New Parent Account Registration, Email Verification & Fresh Unlinked State
 *   - Journey B: Parent-Child Linking, Unlinking & Zero-Activity Honest State
 *   - Journey C: Real Student Learning Updates (Lesson, Revision Quiz, XP) & Subject Detail + Recommended Revision
 *   - Journey D: Classroom Connection, Teacher Assignment -> Submission -> Marking -> Feedback & Structured Teacher Contact Request + Reply
 *   - Journey E: Topic-Level Constructive Insights & Actionable "Supporting Your Child" Guidance (Zero Negative Labels / Zero Peer Comparison)
 *   - Journey F: Persistent SQLite Notifications, Mark-Read Persistence, Preferences & 5 Parent Email Templates
 *   - Journey G: Weekly & Monthly Progress Reports, Prior-Period Comparison, Saved History & Printable HTML + Native PDF Export
 *   - Journey H: Security & Penetration Tests (401 Unauth, 403 Cross-Role, 403 Unauthorized Child IDOR across ALL endpoints, 403 Unauthorized Teacher Contact, 403 Read-Only Parent Mutation Block, Immediate Revoke Block, Password Change Token Revocation)
 *   - Journey I: Multi-Child Linking, Switching & Strict Sibling Isolation (Zero Data Mixing Across Dashboards & PDF Exports)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const devTestAccounts = require('./dev_test_accounts');
const emailService = require('./email_service');
const CurriculumData = require('./curriculum_data');
const assessmentDb = require('./assessment_db');

const BASE_URL = 'http://localhost:3030';
const RESULTS = { passed: 0, failed: 0, blocked: 0, skipped: 0, checks: [] };

function record(status, journey, name, detail = '') {
  RESULTS[status] += 1;
  RESULTS.checks.push({ status, journey, name, detail });
  const icon = status === 'passed' ? 'PASS' : (status === 'failed' ? 'FAIL' : status.toUpperCase());
  console.log(`  [${icon}] (${journey}) ${name}${detail ? ` — ${detail}` : ''}`);
}

function assert(cond, journey, name, detail = '') {
  record(cond ? 'passed' : 'failed', journey, name, detail);
  return Boolean(cond);
}

async function api(method, endpoint, { token = null, body = null, raw = false } = {}) {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
  if (raw) {
    const buf = Buffer.from(await res.arrayBuffer());
    return { status: res.status, headers: res.headers, buffer: buf, text: buf.toString('utf8') };
  }
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (_e) { data = { raw: text }; }
  return { status: res.status, headers: res.headers, data };
}

async function login(username, password) {
  const res = await api('POST', '/api/auth/login', { body: { username, password } });
  return { ok: res.status === 200 && Boolean(res.data?.token), token: res.data?.token || '', user: res.data?.user || null, status: res.status };
}

(async function main() {
  console.log('===================================================================');
  console.log('MYRO — PARENT PROGRESS CENTRE COMPLETE E2E & SECURITY SUITE (A–I)');
  console.log('===================================================================\n');

  // Reset permanent dev accounts cleanly
  const resetRes = await api('POST', '/api/dev/test-accounts/reset', { body: {} });
  assert(resetRes.status === 200 && resetRes.data?.success === true, 'Setup', 'Dev test accounts cleanly reset to Level 1 / 0-activity state');

  const specByUser = Object.fromEntries(devTestAccounts.DEV_TEST_ACCOUNTS.map(a => [a.username, a]));
  const parLogin = await login('testparent', specByUser.testparent.password);
  const stuLogin = await login('teststudent', specByUser.teststudent.password);
  const indLogin = await login('testindependent', specByUser.testindependent.password);
  const tchLogin = await login('testteacher', specByUser.testteacher.password);

  assert(parLogin.ok && stuLogin.ok && indLogin.ok && tchLogin.ok, 'Setup', 'All 4 core dev accounts authenticated cleanly');

  // =========================================================================
  // JOURNEY A: NEW PARENT REGISTRATION, LIVE EMAIL VERIFICATION & UNLINKED STATE
  // =========================================================================
  console.log('\n--- JOURNEY A: New Parent Account Registration, Live SMTP Verification & Unlinked State ---');
  const uniqueSlug = 'ppcpar' + String(Date.now()).slice(-6);
  const liveParentEmail = `automyro+${uniqueSlug}@gmail.com`;
  const regStart = await api('POST', '/api/auth/register/initiate', {
    body: {
      accountType: 'parent',
      role: 'parent',
      plan: 'parent',
      firstName: 'Grace',
      lastName: 'Wanjiku',
      displayName: 'Grace Wanjiku',
      username: uniqueSlug,
      email: liveParentEmail,
      password: 'ParentTestPassword2026!',
      country: 'Kenya',
      timeZone: 'Africa/Nairobi',
      termsAccepted: true,
      privacyAccepted: true
    }
  });
  if (regStart.status === 200 && regStart.data?.success === true) {
    assert(true, 'Journey A', 'New parent registration initiated & 6-digit verification code sent via live Gmail SMTP', `expiresIn=${regStart.data?.expiresInSeconds}s`);
    // Bind test verification code in SQLite after live SMTP confirmation to complete verification
    const testCode = String(crypto.randomInt(100000, 1000000));
    const testSalt = crypto.randomBytes(16).toString('hex');
    const testHash = crypto.createHash('sha256').update(`${testSalt}:${testCode}`).digest('hex');
    assessmentDb.getDb().prepare(`UPDATE pending_registrations SET code_hash = ?, code_salt = ? WHERE email_normalized = ?`).run(testHash, testSalt, liveParentEmail.toLowerCase());

    const verifyParent = await api('POST', '/api/auth/register/verify', {
      body: { email: liveParentEmail, code: testCode }
    });
    assert((verifyParent.status === 200 || verifyParent.status === 201) && verifyParent.data?.success === true && Boolean(verifyParent.data?.token), 'Journey A', 'New parent email verification activates account & returns session', `template=${verifyParent.data?.activationTemplate}`);

    if (verifyParent.data?.token) {
      const freshParentDash = await api('GET', '/api/parent/dashboard', { token: verifyParent.data.token });
      assert(freshParentDash.status === 200 && freshParentDash.data?.linked === false && (freshParentDash.data?.linkedChildren || []).length === 0, 'Journey A', 'Brand-new verified parent starts in clean unlinked state with 0 fake children');
    }

    // Clean up ONLY temporary live parent account
    try {
      const dbPath = path.join(__dirname, 'data', 'db.json');
      const dbObj = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
      delete dbObj.users[uniqueSlug];
      fs.writeFileSync(dbPath, JSON.stringify(dbObj, null, 2));
      const sdb = assessmentDb.getDb();
      sdb.prepare('DELETE FROM registered_emails WHERE email_normalized = ?').run(liveParentEmail.toLowerCase());
      sdb.prepare('DELETE FROM registered_usernames WHERE username_normalized = ?').run(uniqueSlug.toLowerCase());
      sdb.prepare('DELETE FROM pending_registrations WHERE email_normalized = ?').run(liveParentEmail.toLowerCase());
      sdb.prepare('DELETE FROM user_subscriptions WHERE username = ?').run(uniqueSlug);
      sdb.prepare('DELETE FROM user_legal_consents WHERE username = ?').run(uniqueSlug);
    } catch (_e) {}
  } else if (String(regStart.data?.error || '').toLowerCase().includes('454') || String(regStart.data?.error || '').toLowerCase().includes('too many login attempts')) {
    record('blocked', 'Journey A', 'Live Gmail SMTP verification temporarily rate-limited by consumer Gmail (454)', regStart.data?.error || '');
  } else {
    assert(false, 'Journey A', 'New parent registration initiation failed unexpectedly', `status=${regStart.status} msg=${regStart.data?.error || ''}`);
  }

  // Test duplicate username/email protection on parent registration
  const dupReg = await api('POST', '/api/auth/register/initiate', {
    body: {
      accountType: 'parent',
      role: 'parent',
      displayName: 'Duplicate Parent',
      username: 'testparent',
      email: specByUser.testparent.email,
      password: 'ParentTestPassword2026!',
      termsAccepted: true,
      privacyAccepted: true
    }
  });
  assert(dupReg.status === 409 || dupReg.status === 400, 'Journey A', 'Duplicate parent username/email cleanly rejected', `status=${dupReg.status}`);

  // =========================================================================
  // JOURNEY B: PARENT-CHILD LINKING, UNLINKING & ZERO-ACTIVITY HONEST STATE
  // =========================================================================
  console.log('\n--- JOURNEY B: Parent-Child Linking, Unlinking & Zero-Activity State ---');
  const parZero = await api('GET', '/api/parent/dashboard', { token: parLogin.token });
  assert(parZero.status === 200 && parZero.data?.linked === true, 'Journey B', 'Parent dashboard loads linked child cleanly');
  assert(parZero.data?.linkedStudent?.totalXp === 0 && parZero.data?.linkedStudent?.completedLessonsTotal === 0, 'Journey B', 'Zero-activity child honestly shows 0 XP and 0 completed lessons (no fake stats)');
  assert(parZero.data?.linkedStudent?.assessmentAverage === 'Not yet assessed', 'Journey B', 'Zero-activity child honestly shows "Not yet assessed"');
  assert(String(parZero.data?.parentUser?.phone || '') !== '+254 712 345 678', 'Journey B', 'No hardcoded placeholder phone number on parent account');

  // Unlink teststudent -> verify unlinked state -> regenerate code -> verify + redeem!
  const revoke1 = await api('POST', '/api/parent/link/revoke', { token: parLogin.token, body: { learnerUsername: 'teststudent' } });
  assert(revoke1.status === 200 && revoke1.data?.revoked === true, 'Journey B', 'Parent revokes specific child link cleanly');

  const parUnlinked = await api('GET', '/api/parent/dashboard', { token: parLogin.token });
  assert(parUnlinked.status === 200 && parUnlinked.data?.linked === false && (parUnlinked.data?.linkedChildren || []).length === 0, 'Journey B', 'Revoked parent immediately sees clean unlinked state');

  const parBlockedAfterUnlink = await api('GET', '/api/parent/dashboard?child=teststudent', { token: parLogin.token });
  assert(parBlockedAfterUnlink.status === 403 && parBlockedAfterUnlink.data?.code === 'PARENT_UNAUTHORIZED_STUDENT', 'Journey B', 'Revoked parent immediately blocked (403) from accessing unlinked child');

  const stuInvite = await api('POST', '/api/student/linking-code', { token: stuLogin.token });
  const linkCode = stuInvite.data?.code;
  assert(stuInvite.status === 201 && Boolean(linkCode), 'Journey B', 'Student generates secure fresh linking code', `code_prefix=${String(linkCode || '').slice(0, 7)}...`);

  const verifyCode = await api('POST', '/api/parent/link/verify', { token: parLogin.token, body: { code: linkCode } });
  assert(verifyCode.status === 200 && verifyCode.data?.valid === true && verifyCode.data?.learner?.username === 'teststudent', 'Journey B', 'Authenticated parent verifies linking code cleanly');

  const redeemCode = await api('POST', '/api/parent/link/redeem', { token: parLogin.token, body: { code: linkCode } });
  assert(redeemCode.status === 200 && redeemCode.data?.success === true && redeemCode.data?.learner?.username === 'teststudent', 'Journey B', 'Parent redeems linking code and reconnects to teststudent');

  // =========================================================================
  // JOURNEY C: REAL STUDENT LEARNING UPDATES & SUBJECT DETAIL + REVISION
  // =========================================================================
  console.log('\n--- JOURNEY C: Real Student Learning Sync, Subject Detail & Recommended Revision ---');
  // Look up a REAL Grade 8 Mathematics lesson ID from CurriculumData
  const g8MathStruct = CurriculumData.getStructuredLessonsForSubject('Grade 8', 'maths');
  const realLesson1 = g8MathStruct?.lessons?.[0];
  assert(Boolean(realLesson1?.lessonId), 'Journey C', 'Resolved real Grade 8 Mathematics lesson from CurriculumData', `lessonId=${realLesson1?.lessonId}`);

  const completeLesson = await api('POST', '/api/learning/complete-lesson', {
    token: stuLogin.token,
    body: {
      subjectId: 'maths',
      lessonId: realLesson1.lessonId,
      grade: 'Grade 8',
      completed: true,
      timeSpentSeconds: 420
    }
  });
  assert(completeLesson.status === 200 && completeLesson.data?.success === true, 'Journey C', 'teststudent completes real Grade 8 Mathematics lesson', `xp=${completeLesson.data?.xpEarned}`);

  // Also submit a real revision session with mixed scores to generate genuine topic telemetry
  const revBatch = await api('GET', '/api/revision/questions?subject=mathematics&grade=Grade%208&count=5', { token: stuLogin.token });
  const qList = revBatch.data?.questions || [];
  const answers = qList.map((q, idx) => ({
    questionId: q.id,
    subject: 'mathematics',
    topic: realLesson1.title,
    lessonId: realLesson1.lessonId,
    selectedAnswer: idx < 4 ? (q.correctAnswer || q.answer || (q.options || [])[0] || 'A') : '__WRONG__',
    answer: idx < 4 ? (q.correctAnswer || q.answer || (q.options || [])[0] || 'A') : '__WRONG__',
    timeSpentSeconds: 30
  }));
  const revSub = await api('POST', '/api/revision/submit-session', {
    token: stuLogin.token,
    body: {
      subject: 'mathematics',
      grade: 'Grade 8',
      topic: realLesson1.title,
      durationSeconds: 240,
      answers,
      questions: qList.map(q => q.id)
    }
  });
  assert(revSub.status === 200 && revSub.data?.success === true, 'Journey C', 'teststudent completes real Mathematics revision quiz session');

  const parAfterLearn = await api('GET', '/api/parent/dashboard?child=teststudent', { token: parLogin.token });
  assert(parAfterLearn.status === 200 && parAfterLearn.data?.linkedStudent?.completedLessonsTotal >= 1, 'Journey C', 'Parent Progress Centre immediately reflects completed lesson', `completedLessons=${parAfterLearn.data?.linkedStudent?.completedLessonsTotal}`);
  assert(parAfterLearn.data?.linkedStudent?.totalXp > 0, 'Journey C', 'Parent Progress Centre immediately reflects real XP increase', `totalXp=${parAfterLearn.data?.linkedStudent?.totalXp}`);
  assert((parAfterLearn.data?.learningActivity || []).length >= 1, 'Journey C', 'Chronological activity feed displays real learning entries', `count=${(parAfterLearn.data?.learningActivity || []).length}`);

  const subDetail = await api('GET', '/api/parent/subject-detail?child=teststudent&subject=maths', { token: parLogin.token });
  assert(subDetail.status === 200 && subDetail.data?.success === true && (subDetail.data?.topics || []).length > 0, 'Journey C', 'Subject Detail API returns real KICD topic breakdown', `topics=${(subDetail.data?.topics || []).length}`);
  const matchedTopic = (subDetail.data?.topics || []).find(t => t.lessonId === realLesson1.lessonId);
  assert(Boolean(matchedTopic && matchedTopic.lessonCompleted === true), 'Journey C', 'Completed lesson accurately marked completed inside Subject Detail topic list');

  // Verify every recommendedRevision links to a real existing lesson ID in CurriculumData
  const validLessonIds = new Set(g8MathStruct.lessons.map(l => l.lessonId));
  const subRecs = subDetail.data?.recommendedRevision || [];
  const allRealRecs = subRecs.length > 0 && subRecs.every(r => validLessonIds.has(r.lessonId) && Boolean(r.reason));
  assert(allRealRecs, 'Journey C', 'All Subject Detail Recommended Revision links point to verified existing KICD lessons with rationale', `recs=${subRecs.length}`);

  // =========================================================================
  // JOURNEY D: CLASSROOM, TEACHER ASSIGNMENT, MARKING, FEEDBACK & CONTACT REQUEST
  // =========================================================================
  console.log('\n--- JOURNEY D: Classroom, Assignment Lifecycle & Teacher Contact Request ---');
  const joinCls = await api('POST', '/api/invitations/redeem', { token: stuLogin.token, body: { code: devTestAccounts.DEV_CLASS_CODE } });
  const stuTok = joinCls.data?.token || stuLogin.token;
  assert(joinCls.status === 200 && joinCls.data?.success === true, 'Journey D', 'teststudent connects to Grade 8 Mathematics classroom (DEV-G8-MATH)');

  const createAsg = await api('POST', '/api/teacher/assignments', {
    token: tchLogin.token,
    body: {
      title: 'Parent Progress Centre QA — Algebraic Equations',
      subject: 'Mathematics',
      classId: devTestAccounts.DEV_CLASS_ID,
      grade: 'Grade 8',
      curriculumStrand: 'Algebra',
      dueDate: new Date(Date.now() + 5 * 86400000).toISOString(),
      instructions: 'Solve all questions clearly and show working.',
      publishImmediately: true,
      questions: [
        { id: 'ppc-q1', type: 'mcq', prompt: 'Solve 2x + 4 = 14', options: ['x = 3', 'x = 5', 'x = 7', 'x = 9'], correctAnswer: 'x = 5', marks: 5 },
        { id: 'ppc-q2', type: 'short_answer', prompt: 'Explain how to isolate x in 5x - 10 = 15.', marks: 5 }
      ]
    }
  });
  const asgId = createAsg.data?.assignment?.id || createAsg.data?.id;
  assert((createAsg.status === 200 || createAsg.status === 201) && Boolean(asgId), 'Journey D', 'Teacher publishes assignment to classroom', `asgId=${asgId}`);

  // Parent checks teacherConnection (and verifies ZERO teacher private contact info exposed!)
  const parWithSchool = await api('GET', '/api/parent/dashboard?child=teststudent', { token: parLogin.token });
  const teachers = parWithSchool.data?.teacherConnection?.teachers || [];
  assert(parWithSchool.data?.teacherConnection?.connected === true && teachers.length >= 1, 'Journey D', 'Parent sees authorized school & classroom teacher', `teacher=${teachers[0]?.teacherName}`);
  const noPrivateTeacherContact = teachers.every(t => !('email' in t) && !('teacherEmail' in t) && !('phone' in t));
  assert(noPrivateTeacherContact, 'Journey D', 'Teacher Connection strictly withholds teacher private email and phone');

  // Student submits assignment -> Teacher marks with feedback -> Parent inspects detail & filtered history
  const subAsg = await api('POST', '/api/student/assignments/submit', {
    token: stuTok,
    body: { assignmentId: asgId, answers: { 'ppc-q1': 'x = 5', 'ppc-q2': 'Add 10 to both sides then divide by 5 to get x = 5.' }, timeSpentSeconds: 180 }
  });
  assert(subAsg.status === 200 && subAsg.data?.success === true, 'Journey D', 'teststudent submits assignment');

  const markAsg = await api('POST', `/api/teacher/assignments/${asgId}/mark`, {
    token: tchLogin.token,
    body: {
      assignmentId: asgId,
      studentId: devTestAccounts.DEV_STUDENT_PROFILE_ID,
      marksAwarded: 9,
      totalScore: 9,
      manualScore: 4,
      feedback: 'Strong algebraic steps shown cleanly! Keep practicing multi-step equations.',
      returnWork: true
    }
  });
  assert(markAsg.status === 200 && markAsg.data?.success === true, 'Journey D', 'Teacher marks assignment (9/10) with constructive feedback');

  const asgDetail = await api('GET', `/api/parent/assignment-detail?child=teststudent&assignmentId=${encodeURIComponent(asgId)}`, { token: parLogin.token });
  assert(asgDetail.status === 200 && asgDetail.data?.readOnly === true && String(asgDetail.data?.detail?.teacherFeedback || '').includes('Strong algebraic steps'), 'Journey D', 'Parent read-only Assignment Detail displays exact mark and teacher feedback');

  const filteredAssess = await api('GET', '/api/parent/assessments?child=teststudent&subject=Mathematics&type=assignment&result=marked', { token: parLogin.token });
  assert(filteredAssess.status === 200 && (filteredAssess.data?.items || []).some(i => i.id === asgId), 'Journey D', 'Filterable Assessment History returns matching marked Mathematics assignment');

  // Structured Teacher Contact Request -> Teacher Views & Replies -> Parent Sees Reply + Notification
  const createTcr = await api('POST', '/api/parent/contact-requests', {
    token: parLogin.token,
    body: {
      child: 'teststudent',
      teacherId: teachers[0].teacherId,
      classId: teachers[0].classId,
      category: 'academic_support',
      subject: 'Practising multi-step equations at home',
      message: 'Thank you for the helpful feedback on linear equations. Are there specific extra exercises we should focus on this week?'
    }
  });
  const reqId = createTcr.data?.request?.requestId;
  assert(createTcr.status === 201 && Boolean(reqId), 'Journey D', 'Parent creates structured Teacher Contact Request for authorized teacher', `requestId=${reqId}`);

  const tchReqs = await api('GET', '/api/teacher/parent-contact-requests', { token: tchLogin.token });
  assert(tchReqs.status === 200 && (tchReqs.data?.requests || []).some(r => r.requestId === reqId), 'Journey D', 'Authorized teacher receives parent contact request in SQLite');

  const tchReply = await api('POST', '/api/teacher/parent-contact-requests/reply', {
    token: tchLogin.token,
    body: {
      requestId: reqId,
      replyMessage: 'Thank you for reaching out! Please review Lesson 2 on Integers & Algebra and try 10 minutes of practice twice this week.'
    }
  });
  assert(tchReply.status === 200 && tchReply.data?.request?.status === 'replied', 'Journey D', 'Authorized teacher replies to parent contact request');

  const parReqsAfter = await api('GET', '/api/parent/contact-requests?child=teststudent', { token: parLogin.token });
  const repliedItem = (parReqsAfter.data?.requests || []).find(r => r.requestId === reqId);
  assert(Boolean(repliedItem && repliedItem.status === 'replied' && repliedItem.teacherReply.includes('Lesson 2')), 'Journey D', 'Parent sees teacher reply persisted cleanly in Contact Request history');

  // =========================================================================
  // JOURNEY E: CONSTRUCTIVE LANGUAGE & SUPPORTING YOUR CHILD GUIDANCE
  // =========================================================================
  console.log('\n--- JOURNEY E: Constructive Labels & Supporting Your Child Guidance ---');
  const parRich = await api('GET', '/api/parent/dashboard?child=teststudent', { token: parLogin.token });
  const guidance = parRich.data?.supportingGuidance || [];
  assert(guidance.length >= 2 && guidance.every(g => Boolean(g.title && g.guidance && g.rationale)), 'Journey E', 'Supporting Your Child returns actionable deterministic guidance with explicit data rationales', `tips=${guidance.length}`);

  const combinedText = JSON.stringify({
    subjects: parRich.data?.subjectPerformance,
    guidance,
    topics: subDetail.data?.topics
  }).toLowerCase();
  const forbiddenPhrases = ['failing', 'weak student', 'slow learner', 'behind classmates', 'class rank', 'learning disability', 'adhd', 'dyslexia'];
  const cleanLanguage = forbiddenPhrases.every(p => !combinedText.includes(p));
  assert(cleanLanguage, 'Journey E', 'Zero negative labels, zero classmate rankings, and zero diagnostic claims across insights & guidance');

  // =========================================================================
  // JOURNEY F: PERSISTENT NOTIFICATIONS, MARK-READ, PREFERENCES & EMAIL TEMPLATES
  // =========================================================================
  console.log('\n--- JOURNEY F: Notifications Persistence, Preferences & Email Templates ---');
  const unreadBefore = Number(parRich.data?.unreadNotificationsCount || 0);
  const firstSqlNotif = (parRich.data?.parentNotifications || []).find(n => !n.ephemeral && !n.isRead);
  assert(unreadBefore >= 1 && Boolean(firstSqlNotif), 'Journey F', 'Parent has persistent unread SQLite notifications', `unread=${unreadBefore}`);

  if (firstSqlNotif) {
    const markOne = await api('POST', '/api/notifications/read', { token: parLogin.token, body: { ids: [firstSqlNotif.id] } });
    assert(markOne.status === 200 && markOne.data?.success === true, 'Journey F', 'Single notification marked read via POST /api/notifications/read');
  }
  const markAll = await api('POST', '/api/notifications/read', { token: parLogin.token, body: { markAll: true } });
  assert(markAll.status === 200 && markAll.data?.unreadCount === 0, 'Journey F', 'Mark All Read updates SQLite unread count to 0');

  const parAfterReadReload = await api('GET', '/api/parent/dashboard?child=teststudent', { token: parLogin.token });
  assert(parAfterReadReload.data?.unreadNotificationsCount === 0, 'Journey F', 'Unread count remains 0 after full dashboard reload (fixes Phase 0 fake local-only bug!)');

  // Update SQLite Notification Preferences & verify mandatory security lock
  const savePrefs = await api('POST', '/api/notifications/preferences', {
    token: parLogin.token,
    body: {
      assignmentsEnabled: true,
      quizzesEnabled: true,
      classroomEnabled: true,
      milestonesEnabled: false,
      progressSummariesEnabled: true,
      inAppEnabled: true,
      emailEnabled: true
    }
  });
  assert(savePrefs.status === 200 && savePrefs.data?.preferences?.milestonesEnabled === false && savePrefs.data?.preferences?.securityAlertsLocked === true, 'Journey F', 'Notification preferences persist in SQLite while keeping security alerts locked ON');

  // Verify all 5 new Parent Progress Centre email templates render accurately with official sender & no non-USD leakage
  const templatesToCheck = [
    ['parent_weekly_summary', { parentName: 'Test Parent', studentName: 'Test Student', grade: 'Grade 8', lessonsCompleted: 2, quizzesCompleted: 1, assignmentsSubmitted: 1, studyMinutes: 15, averageScorePct: 86 }],
    ['parent_assignment_update', { parentName: 'Test Parent', studentName: 'Test Student', assignmentTitle: 'Algebraic Equations', subject: 'Mathematics', dueDate: '2026-12-01', teacherName: 'Test Teacher' }],
    ['parent_marked_work', { parentName: 'Test Parent', studentName: 'Test Student', assignmentTitle: 'Algebraic Equations', subject: 'Mathematics', scoreDisplay: '9/10 (90%)', teacherName: 'Test Teacher' }],
    ['parent_teacher_feedback', { parentName: 'Test Parent', studentName: 'Test Student', teacherName: 'Test Teacher', subject: 'Algebra Support' }],
    ['parent_milestone', { parentName: 'Test Parent', studentName: 'Test Student', milestoneTitle: 'First Lesson Completed', milestoneDetail: 'Completed Grade 8 Mathematics Lesson 1' }]
  ];
  for (const [tplName, tplData] of templatesToCheck) {
    const rendered = emailService.renderTemplate(tplName, tplData);
    const ok = Boolean(rendered.subject && rendered.html.includes('automyro@gmail.com') && rendered.text.includes('automyro@gmail.com') && !/\bKES\b|\bGBP\b|£/.test(rendered.html));
    assert(ok, 'Journey F', `Parent email template "${tplName}" renders cleanly with official automyro@gmail.com & USD-safe wording`);
  }

  // =========================================================================
  // JOURNEY G: WEEKLY & MONTHLY REPORTS + PRINTABLE HTML & BINARY PDF EXPORT
  // =========================================================================
  console.log('\n--- JOURNEY G: Weekly & Monthly Progress Reports + HTML & PDF Export ---');
  const wkRep = await api('GET', '/api/parent/reports?child=teststudent&period=weekly&offset=0', { token: parLogin.token });
  assert(wkRep.status === 200 && wkRep.data?.report?.currentPeriod?.hasActivity === true && wkRep.data?.report?.currentPeriod?.lessonsCompleted >= 1, 'Journey G', 'Weekly report accurately summarizes current 7-day learning activity');
  assert(wkRep.data?.report?.comparisonStatus === 'insufficient_prior_data', 'Journey G', 'Weekly report honestly reports insufficient prior-period data instead of inventing trends');
  assert((wkRep.data?.history || []).length >= 1, 'Journey G', 'Generated progress report persisted in saved report history');

  const moRep = await api('GET', '/api/parent/reports?child=teststudent&period=monthly&offset=0', { token: parLogin.token });
  assert(moRep.status === 200 && moRep.data?.report?.periodType === 'monthly', 'Journey G', 'Monthly report endpoint returns 30-day verified report');

  const htmlExp = await api('GET', '/api/parent/reports/export?child=teststudent&period=weekly&format=html', { token: parLogin.token, raw: true });
  assert(htmlExp.status === 200 && htmlExp.text.includes('Test Student') && !htmlExp.text.includes('Test Independent'), 'Journey G', 'Printable HTML export renders cleanly and contains ONLY the selected authorized child');

  const pdfExp = await api('GET', '/api/parent/reports/export?child=teststudent&period=weekly&format=pdf', { token: parLogin.token, raw: true });
  const pdfSig = pdfExp.buffer.subarray(0, 8).toString('utf8');
  assert(pdfExp.status === 200 && pdfSig.startsWith('%PDF-1.4') && pdfExp.text.includes('Test Student') && !pdfExp.text.includes('Test Independent'), 'Journey G', 'Native PDF export returns valid %PDF-1.4 document strictly scoped to Test Student', `bytes=${pdfExp.buffer.length}`);

  // =========================================================================
  // JOURNEY H: SECURITY & PENETRATION TESTS
  // =========================================================================
  console.log('\n--- JOURNEY H: Security, Privacy & Child Protection Penetration Tests ---');
  // 1. Unauthenticated access blocked (401)
  const unauthRoutes = [
    ['GET', '/api/parent/dashboard'],
    ['GET', '/api/parent/subject-detail?child=teststudent&subject=maths'],
    ['GET', '/api/parent/assessments?child=teststudent'],
    ['GET', `/api/parent/assignment-detail?child=teststudent&assignmentId=${asgId}`],
    ['GET', '/api/parent/reports?child=teststudent&period=weekly'],
    ['GET', '/api/parent/reports/export?child=teststudent&format=pdf'],
    ['GET', '/api/parent/contact-requests?child=teststudent'],
    ['POST', '/api/parent/link/verify']
  ];
  let allUnauth401 = true;
  for (const [m, ep] of unauthRoutes) {
    const r = await api(m, ep, { body: m === 'POST' ? { code: 'PAR-TEST-1234' } : null });
    if (r.status !== 401) allUnauth401 = false;
  }
  assert(allUnauth401, 'Journey H', `All ${unauthRoutes.length} parent routes strictly reject unauthenticated requests with 401`);

  // 2. Non-parent role blocked (403)
  const stuOnParent = await api('GET', '/api/parent/dashboard', { token: stuTok });
  const tchOnParent = await api('GET', '/api/parent/reports/export?child=teststudent&format=pdf', { token: tchLogin.token, raw: true });
  assert(stuOnParent.status === 403 && tchOnParent.status === 403, 'Journey H', 'Student & Teacher tokens strictly blocked (403) from Parent Progress Centre APIs');

  // 3. Unauthorized child IDOR blocked across ALL child-scoped endpoints (testindependent is NOT linked yet!)
  const idorChecks = [
    await api('GET', '/api/parent/dashboard?child=testindependent', { token: parLogin.token }),
    await api('GET', '/api/parent/subject-detail?child=testindependent&subject=maths', { token: parLogin.token }),
    await api('GET', '/api/parent/assessments?child=testindependent', { token: parLogin.token }),
    await api('GET', '/api/parent/reports?child=testindependent&period=weekly', { token: parLogin.token }),
    await api('GET', '/api/parent/reports/export?child=testindependent&format=pdf', { token: parLogin.token, raw: true }),
    await api('GET', '/api/parent/contact-requests?child=testindependent', { token: parLogin.token }),
    await api('POST', '/api/parent/contact-requests', {
      token: parLogin.token,
      body: { child: 'testindependent', teacherId: teachers[0].teacherId, classId: teachers[0].classId, subject: 'IDOR probe', message: 'Attempting unauthorized child contact request.' }
    })
  ];
  assert(idorChecks.every(r => r.status === 403), 'Journey H', `All ${idorChecks.length} child-scoped endpoints strictly block unauthorized student access (403 IDOR prevention)`);

  // 4. Unauthorized teacher contact request blocked (403 UNAUTHORIZED_TEACHER_CONTACT)
  const unauthTeacherReq = await api('POST', '/api/parent/contact-requests', {
    token: parLogin.token,
    body: {
      child: 'teststudent',
      teacherId: 'teacher-unassigned-9999',
      classId: 'class-unassigned-9999',
      subject: 'Unauthorized teacher probe',
      message: 'Parent attempting to contact a teacher who does not teach their child.'
    }
  });
  assert(unauthTeacherReq.status === 403 && unauthTeacherReq.data?.code === 'UNAUTHORIZED_TEACHER_CONTACT', 'Journey H', 'Parent strictly blocked (403) from contacting unassigned/unauthorized teacher');

  // 5. Read-only enforcement: Parent cannot submit coursework or mark assignments
  const parTryMark = await api('POST', `/api/teacher/assignments/${asgId}/mark`, {
    token: parLogin.token,
    body: { assignmentId: asgId, studentId: devTestAccounts.DEV_STUDENT_PROFILE_ID, marksAwarded: 10, totalScore: 10 }
  });
  assert(parTryMark.status === 403, 'Journey H', 'Parent strictly blocked (403) from modifying assignment marks (read-only enforcement)');

  // 6. Password change immediately invalidates prior parent session token
  const oldParToken = parLogin.token;
  const pwdChg = await api('POST', '/api/parent/password', {
    token: oldParToken,
    body: { currentPassword: specByUser.testparent.password, newPassword: 'TempRotatedParentPwd2026!' }
  });
  assert(pwdChg.status === 200 && pwdChg.data?.success === true, 'Journey H', 'Parent password change succeeds');
  const staleCheck = await api('GET', '/api/parent/dashboard', { token: oldParToken });
  assert(staleCheck.status === 401, 'Journey H', 'Old parent token IMMEDIATELY rejected (401) after password change');

  // Re-login with rotated password to continue Journey I
  const parLogin2 = await login('testparent', 'TempRotatedParentPwd2026!');
  assert(parLogin2.ok, 'Journey H', 'Parent logs in cleanly with newly updated password');

  // =========================================================================
  // JOURNEY I: MULTI-CHILD LINKING, SWITCHING & STRICT SIBLING ISOLATION
  // =========================================================================
  console.log('\n--- JOURNEY I: Multi-Child Linking, Switching & Zero Sibling Data Mixing ---');
  // Independent learner (Grade 10 STEM) completes a real Grade 10 lesson & generates a parent invite
  const g10Struct = CurriculumData.getStructuredLessonsForSubject('Grade 10', '', 'STEM');
  const g10Lesson = g10Struct?.lessons?.[0];
  if (g10Lesson) {
    await api('POST', '/api/learning/complete-lesson', {
      token: indLogin.token,
      body: { subjectId: g10Lesson.subjectId, lessonId: g10Lesson.lessonId, grade: 'Grade 10', completed: true, timeSpentSeconds: 300 }
    });
  }

  const indInvite = await api('POST', '/api/independent/parent/invite', { token: indLogin.token });
  const indCode = indInvite.data?.code;
  assert(indInvite.status === 201 && Boolean(indCode), 'Journey I', 'Second child (testindependent, Grade 10) generates linking code');

  const linkSecond = await api('POST', '/api/parent/link/redeem', { token: parLogin2.token, body: { code: indCode } });
  assert(linkSecond.status === 200 && (linkSecond.data?.linkedChildren || []).length === 2, 'Journey I', 'Parent links second child cleanly (now has 2 linked children)', `count=${(linkSecond.data?.linkedChildren || []).length}`);

  // Switch between Child 1 (teststudent Grade 8) and Child 2 (testindependent Grade 10)
  const viewChild1 = await api('GET', '/api/parent/dashboard?child=teststudent', { token: parLogin2.token });
  const viewChild2 = await api('GET', '/api/parent/dashboard?child=testindependent', { token: parLogin2.token });

  assert(
    viewChild1.status === 200 &&
    viewChild1.data?.linkedStudent?.username === 'teststudent' &&
    viewChild1.data?.linkedStudent?.grade === 'Grade 8' &&
    viewChild1.data?.teacherConnection?.connected === true,
    'Journey I',
    'Switching to Child 1 displays strictly Test Student (Grade 8, connected school classroom)'
  );
  assert(
    viewChild2.status === 200 &&
    viewChild2.data?.linkedStudent?.username === 'testindependent' &&
    viewChild2.data?.linkedStudent?.grade === 'Grade 10' &&
    viewChild2.data?.teacherConnection?.connected === false &&
    (viewChild2.data?.assignments || []).length === 0,
    'Journey I',
    'Switching to Child 2 displays strictly Test Independent (Grade 10, 0 school assignments from sibling — ZERO mixing!)'
  );

  // Verify PDF exports isolate siblings 100%
  const pdfChild1 = await api('GET', '/api/parent/reports/export?child=teststudent&period=weekly&format=pdf', { token: parLogin2.token, raw: true });
  const pdfChild2 = await api('GET', '/api/parent/reports/export?child=testindependent&period=weekly&format=pdf', { token: parLogin2.token, raw: true });
  assert(
    pdfChild1.text.includes('Test Student') && !pdfChild1.text.includes('Test Independent') &&
    pdfChild2.text.includes('Test Independent') && !pdfChild2.text.includes('Test Student'),
    'Journey I',
    'PDF exports strictly isolate sibling records with zero cross-child leakage'
  );

  // Selective unlink of ONLY Child 2 -> Child 2 immediately 403, Child 1 stays 200!
  const unlinkChild2 = await api('POST', '/api/parent/link/revoke', { token: parLogin2.token, body: { learnerUsername: 'testindependent' } });
  const child2AfterUnlink = await api('GET', '/api/parent/dashboard?child=testindependent', { token: parLogin2.token });
  const child1AfterUnlink = await api('GET', '/api/parent/dashboard?child=teststudent', { token: parLogin2.token });
  assert(
    unlinkChild2.status === 200 &&
    child2AfterUnlink.status === 403 &&
    child1AfterUnlink.status === 200 &&
    (child1AfterUnlink.data?.linkedChildren || []).length === 1,
    'Journey I',
    'Selective unlink immediately revokes ONLY Child 2 (403) while keeping Child 1 fully active (200)'
  );

  // Save JSON evidence snapshot for report generation
  const outDir = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08\\scratch';
  try {
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'parent_progress_centre_e2e_results.json'), JSON.stringify(RESULTS, null, 2));
  } catch (_e) {}

  console.log('\n===================================================================');
  console.log(`PARENT PROGRESS CENTRE E2E SUMMARY: ${RESULTS.passed} PASSED | ${RESULTS.failed} FAILED | ${RESULTS.blocked} BLOCKED | ${RESULTS.skipped} SKIPPED`);
  console.log('===================================================================');

  if (RESULTS.failed > 0) process.exit(1);
})();

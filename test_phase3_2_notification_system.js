// =============================================================================
// MYRO — PHASE 3.2 ACCEPTANCE TEST SUITE: PARENT & TEACHER NOTIFICATION SYSTEM
// Covers Tests A (Classroom Connection), B (Assignment Lifecycle), C (Quiz),
// D (Notification Security & Privacy), E (SMTP Outage Failure, Retry &
// Idempotency), Preferences + Mandatory Security Lock, & SQLite Persistence.
// =============================================================================

'use strict';

const fs = require('fs');
const path = require('path');
// Load local .env natively (zero external dependencies)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq > 0 && process.env[t.slice(0, eq).trim()] === undefined) {
      process.env[t.slice(0, eq).trim()] = t.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    }
  }
}
const assessmentDb = require('./assessment_db');
const notificationService = require('./notification_service');

const BASE_URL = 'http://localhost:3030';
const EVIDENCE_OUT = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08\\scratch\\phase3_2_notification_results.json';

let passed = 0;
let failed = 0;
const failures = [];

function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${label}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    failures.push({ label, detail });
    console.error(`  [FAIL] ${label}${detail ? ' — ' + detail : ''}`);
  }
}

async function api(method, endpoint, { token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const opts = { method, headers };
  if (body !== null && method !== 'GET') opts.body = JSON.stringify(body);
  const r = await fetch(`${BASE_URL}${endpoint}`, opts);
  const text = await r.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: r.status, data };
}

async function login(username, password) {
  const r = await api('POST', '/api/auth/login', { body: { identifier: username, password } });
  return r.data?.token || null;
}

async function main() {
  console.log('\n====================================================================');
  console.log('MYRO PHASE 3.2 — PARENT & TEACHER NOTIFICATION SYSTEM TEST SUITE');
  console.log('====================================================================\n');

  // Clean reset of dev test accounts before Tests A–E
  await api('POST', '/api/dev/test-accounts/reset', { body: { clearTeacherAssignments: true } });

  const stuTok = await login('teststudent', 'TestStudent123!');
  const indTok = await login('testindependent', 'TestIndependent123!');
  const tchTok = await login('testteacher', 'TestTeacher123!');
  const parTok = await login('testparent', 'TestParent123!');

  assert(Boolean(stuTok && indTok && tchTok && parTok), 'All test accounts authenticated cleanly');

  // -------------------------------------------------------------------------
  // TEST A: CLASSROOM CONNECTION WORKFLOW
  // -------------------------------------------------------------------------
  console.log('\nTest A: Classroom Connection Notification Workflow');
  const joinRes = await api('POST', '/api/invitations/redeem', { token: stuTok, body: { code: 'DEV-G8-MATH' } });
  assert(joinRes.status === 200 && joinRes.data?.success === true, 'Student connected to Grade 8A Mathematics via DEV-G8-MATH');
  const stuTok2 = joinRes.data?.token || stuTok;

  const tchNotifsA = await api('GET', '/api/teacher/notifications', { token: tchTok });
  const stuNotifsA = await api('GET', '/api/notifications', { token: stuTok2 });
  const parNotifsA = await api('GET', '/api/notifications', { token: parTok });
  const parDashA = await api('GET', '/api/parent/dashboard', { token: parTok });

  assert(tchNotifsA.status === 200 && tchNotifsA.data.notifications.some(n => n.category === 'classroom' && n.title.includes('Test Student')), 'Teacher received real-time classroom join notification for Test Student', `unread=${tchNotifsA.data.unreadCount}`);
  assert(stuNotifsA.status === 200 && stuNotifsA.data.notifications.some(n => n.category === 'classroom' && n.title.includes('Grade 8A')), 'Student received classroom connection confirmation notification');
  assert(parNotifsA.status === 200 && parNotifsA.data.notifications.some(n => n.category === 'classroom' && n.title.includes('Joined a Classroom')), 'Linked Parent received classroom join notification');
  assert(parDashA.status === 200 && parDashA.data.linkedStudent?.school === 'Myro Development Academy', 'Parent dashboard reflects exact school name (zero Greenwood Academy hardcoding)', parDashA.data.linkedStudent?.school);

  // Verify unrelated Independent Learner received ZERO notifications from this classroom event
  const indNotifsA = await api('GET', '/api/notifications', { token: indTok });
  assert(indNotifsA.status === 200 && indNotifsA.data.notifications.length === 0, 'Unrelated student (testindependent) received 0 classroom notifications (zero leakage)');

  // -------------------------------------------------------------------------
  // TEST B: ASSIGNMENT FULL LIFECYCLE (PUBLISH -> SUBMIT -> MARK -> PARENT)
  // -------------------------------------------------------------------------
  console.log('\nTest B: Assignment Publish -> Submit -> Mark -> Parent Notification Workflow');
  const createAsg = await api('POST', '/api/teacher/assignments', {
    token: tchTok,
    body: {
      title: 'Phase 3.2 Notification QA — Grade 8 Algebra',
      subject: 'Mathematics',
      classId: 'class-dev-g8-maths',
      grade: 'Grade 8',
      curriculumStrand: 'Algebra',
      dueDate: new Date(Date.now() + 5 * 86400000).toISOString(),
      publishImmediately: true,
      questions: [
        { id: 'n-q1', type: 'mcq', prompt: 'Solve 2x + 4 = 14', options: ['x = 3', 'x = 5', 'x = 7', 'x = 9'], correctAnswer: 'x = 5', marks: 5 }
      ]
    }
  });
  const asgId = createAsg.data?.assignment?.id;
  assert(Boolean(asgId), 'Teacher published Grade 8 Assignment', `asgId=${asgId}`);

  const stuNotifsB1 = await api('GET', '/api/notifications', { token: stuTok2 });
  assert(stuNotifsB1.data.notifications.some(n => n.category === 'assignment' && n.relatedAssignmentId === asgId), 'Student received new assignment notification with exact relatedAssignmentId');

  const subAsg = await api('POST', '/api/student/assignments/submit', {
    token: stuTok2,
    body: { assignmentId: asgId, answers: { 'n-q1': 'x = 5' }, timeSpentSeconds: 120 }
  });
  assert(subAsg.status === 200 && subAsg.data?.success === true, 'Student submitted assignment');

  const tchNotifsB2 = await api('GET', '/api/teacher/notifications', { token: tchTok });
  assert(tchNotifsB2.data.notifications.some(n => n.category === 'assignment' && n.relatedAssignmentId === asgId && n.title.includes('New Submission')), 'Teacher received assignment submission notification');

  const markAsg = await api('POST', `/api/teacher/assignments/${asgId}/mark`, {
    token: tchTok,
    body: { assignmentId: asgId, studentId: 'student-dev-teststudent', marksAwarded: 5, totalScore: 5, feedback: 'Clear algebra steps!', returnWork: true }
  });
  assert(markAsg.status === 200 && markAsg.data?.success === true, 'Teacher marked assignment with feedback');

  const stuNotifsB3 = await api('GET', '/api/notifications', { token: stuTok2 });
  const parNotifsB3 = await api('GET', '/api/notifications', { token: parTok });
  assert(stuNotifsB3.data.notifications.some(n => n.category === 'feedback' && n.relatedAssignmentId === asgId), 'Student received marked feedback notification');
  const parMarkNotif = parNotifsB3.data.notifications.find(n => n.category === 'progress_summary' && n.relatedAssignmentId === asgId);
  assert(Boolean(parMarkNotif), 'Linked Parent received assignment result availability notification');
  assert(parMarkNotif && !parMarkNotif.message.includes('5/5') && parMarkNotif.message.includes('Parent Portal'), 'Parent notification applies privacy minimisation (directs to secure portal without leaking private mark text in email summary)');

  // -------------------------------------------------------------------------
  // TEST C: QUIZ PUBLISH -> COMPLETE -> TEACHER & PARENT NOTIFICATIONS
  // -------------------------------------------------------------------------
  console.log('\nTest C: Classroom Quiz Notification Workflow');
  const createQuiz = await api('POST', '/api/teacher/assessments', {
    token: tchTok,
    body: {
      title: 'Phase 3.2 Notification QA — Grade 8 Integers Quiz',
      subject: 'Mathematics',
      classId: 'class-dev-g8-maths',
      grade: 'Grade 8',
      durationMinutes: 10,
      status: 'published',
      publishImmediately: true,
      questions: [
        { id: 'nqz-1', type: 'mcq', prompt: '(-5) + 12 = ?', options: ['7', '-7', '17', '-17'], correctAnswer: '7', marks: 2 }
      ]
    }
  });
  const quizId = createQuiz.data?.assessment?.id;
  assert(Boolean(quizId), 'Teacher published Grade 8 Quiz', `quizId=${quizId}`);

  const stuNotifsC1 = await api('GET', '/api/notifications', { token: stuTok2 });
  assert(stuNotifsC1.data.notifications.some(n => n.category === 'quiz' && n.relatedAssignmentId === quizId), 'Student received new quiz published notification');

  const subQuiz = await api('POST', `/api/student/assessments/${quizId}/submit`, {
    token: stuTok2,
    body: { answers: { 'nqz-1': '7' }, timeSpentSeconds: 90 }
  });
  assert(subQuiz.status === 200 && subQuiz.data?.success === true, 'Student completed classroom quiz');

  const tchNotifsC2 = await api('GET', '/api/teacher/notifications', { token: tchTok });
  const parNotifsC2 = await api('GET', '/api/notifications', { token: parTok });
  assert(tchNotifsC2.data.notifications.some(n => n.category === 'quiz' && n.relatedAssignmentId === quizId), 'Teacher received quiz completion notification');
  assert(parNotifsC2.data.notifications.some(n => n.category === 'progress_summary' && n.relatedAssignmentId === quizId), 'Linked Parent received quiz completion summary notification');

  // -------------------------------------------------------------------------
  // TEST D: NOTIFICATION SECURITY, RBAC, READ STATE, PREFERENCES & PERSISTENCE
  // -------------------------------------------------------------------------
  console.log('\nTest D: Notification Security, Ownership Isolation, Read Persistence & Preferences');
  const unauthNotif = await api('GET', '/api/notifications');
  assert(unauthNotif.status === 401, 'Unauthenticated GET /api/notifications strictly rejected (401)');

  const crossRead1 = await api('GET', '/api/notifications?studentId=student-dev-teststudent', { token: indTok });
  const crossRead2 = await api('GET', '/api/notifications?username=testteacher', { token: stuTok2 });
  assert(crossRead1.status === 403 && crossRead1.data?.code === 'NOTIFICATION_UNAUTHORIZED', 'Independent learner blocked (403) from reading teststudent notifications');
  assert(crossRead2.status === 403 && crossRead2.data?.code === 'NOTIFICATION_UNAUTHORIZED', 'Student blocked (403) from reading testteacher notifications');

  const firstStuNotifId = stuNotifsC1.data.notifications[0]?.id;
  const crossMark = await api('POST', '/api/notifications/read', { token: indTok, body: { notificationId: firstStuNotifId } });
  assert(crossMark.status === 403, 'Cross-user mark-as-read attempt strictly rejected (403)');

  const ownMark = await api('POST', '/api/notifications/read', { token: stuTok2, body: { notificationId: firstStuNotifId } });
  assert(ownMark.status === 200 && ownMark.data?.updatedCount === 1, 'Owner mark-as-read succeeds for single notification');

  // Re-login as teststudent to confirm read status and notifications persist in SQLite across fresh sessions!
  const stuTokFresh = await login('teststudent', 'TestStudent123!');
  const stuReload = await api('GET', '/api/notifications', { token: stuTokFresh });
  const reloadedItem = stuReload.data.notifications.find(n => n.id === firstStuNotifId);
  assert(reloadedItem && reloadedItem.isRead === true, 'Notification & read state persist in SQLite across logout/login');

  // Preferences test: disable milestones, confirm milestone suppressed while mandatory security still delivers!
  const prefUp = await api('POST', '/api/notifications/preferences', { token: parTok, body: { milestonesEnabled: false, emailEnabled: false } });
  assert(prefUp.status === 200 && prefUp.data?.preferences?.milestonesEnabled === false && prefUp.data?.preferences?.securityAlertsLocked === true, 'Notification preferences saved in SQLite with securityAlertsLocked:true');

  const suppressedMilestone = notificationService.createNotification({
    recipientUsername: 'testparent',
    recipientRole: 'parent',
    category: 'milestone',
    title: 'Suppressed Milestone Test',
    message: 'Should be suppressed by user preference'
  });
  const mandatorySecurity = notificationService.createNotification({
    recipientUsername: 'testparent',
    recipientRole: 'parent',
    category: 'security',
    title: 'Security Notice Test',
    message: 'Essential security notifications cannot be disabled.'
  });
  assert(suppressedMilestone.suppressedByPreference === true, 'Disabled optional category (milestone) properly suppressed by user preference');
  assert(mandatorySecurity.success === true && !mandatorySecurity.suppressedByPreference && Boolean(mandatorySecurity.notificationId), 'Mandatory security notification delivered even when optional categories disabled');

  // -------------------------------------------------------------------------
  // TEST E: SIMULATED SMTP FAILURE -> RETRY SCHEDULED -> IDEMPOTENT RECOVERY
  // -------------------------------------------------------------------------
  console.log('\nTest E: Simulated SMTP Outage, Exponential Backoff Retry & Duplicate Prevention');
  // Re-enable email notifications for testparent before testing SMTP delivery & retry queue
  await api('POST', '/api/notifications/preferences', { token: parTok, body: { emailEnabled: true, assignmentsEnabled: true } });
  const failIdempKey = `phase32_fail_test_${Date.now()}`;
  const queued = notificationService.createNotification({
    idempotencyKey: failIdempKey,
    recipientUsername: 'testparent',
    recipientRole: 'parent',
    recipientEmail: `automyro+p32_retry_${Date.now()}@gmail.com`,
    category: 'assignment',
    title: 'Phase 3.2 SMTP Retry Verification',
    message: 'Controlled retry test for Myro notification worker.',
    requestEmail: true
  });
  assert(queued.success && queued.emailDeliveryStatus === 'pending', 'Real-domain notification queued with emailDeliveryStatus=pending');

  // Duplicate creation with identical idempotencyKey must deduplicate cleanly!
  const dupAttempt = notificationService.createNotification({
    idempotencyKey: failIdempKey,
    recipientUsername: 'testparent',
    recipientRole: 'parent',
    recipientEmail: `automyro+p32_retry_${Date.now()}@gmail.com`,
    category: 'assignment',
    title: 'Phase 3.2 SMTP Retry Verification',
    message: 'Duplicate retry call',
    requestEmail: true
  });
  assert(dupAttempt.deduplicated === true && dupAttempt.notificationId === queued.notificationId, 'Idempotency key prevents duplicate notification/email creation');

  // Simulate unreachable SMTP host (127.0.0.1:1) -> MUST mark retry_scheduled with backoff, NOT lose record!
  const failPass = await notificationService.processPendingEmailDeliveries({
    nowMs: Date.now(),
    smtpConfigOverride: { host: '127.0.0.1', port: 1, configured: true, sandboxMode: false, user: 'automyro@gmail.com', pass: 'x', fromAddress: 'automyro@gmail.com', fromName: 'Myro' }
  });
  const rowAfterFail = assessmentDb.getDb().prepare(`SELECT email_delivery_status, retry_count, next_retry_at_ms, last_error FROM platform_notifications WHERE notification_id = ?`).get(queued.notificationId);
  assert(failPass.scheduledRetry >= 1 && rowAfterFail.email_delivery_status === 'retry_scheduled' && rowAfterFail.retry_count === 1 && rowAfterFail.next_retry_at_ms > Date.now(), 'SMTP outage retains record, sets retry_scheduled, increments retry_count=1 & schedules backoff', `err=${rowAfterFail.last_error}`);

  // Simulate recovery when SMTP is back online (advance clock past backoff) -> delivers LIVE via real Gmail SMTP once!
  const recoverPass = await notificationService.processPendingEmailDeliveries({
    nowMs: rowAfterFail.next_retry_at_ms + 1000
  });
  const rowAfterRecover = assessmentDb.getDb().prepare(`SELECT email_delivery_status, email_message_id, delivered_at FROM platform_notifications WHERE notification_id = ?`).get(queued.notificationId);
  assert(recoverPass.delivered >= 1 && rowAfterRecover.email_delivery_status === 'delivered' && Boolean(rowAfterRecover.email_message_id), 'Retry worker recovers and delivers via live Gmail SMTP when service returns', `msgId=${rowAfterRecover.email_message_id}`);

  // Run worker again immediately -> 0 duplicate deliveries!
  const secondPass = await notificationService.processPendingEmailDeliveries({ nowMs: Date.now() + 3600000 });
  assert(secondPass.delivered === 0, 'Subsequent worker pass delivers 0 duplicates for already-delivered notifications');

  // Verify SQLite stats surfaced cleanly in GET /api/dev/system-health
  const sysHealth = await api('GET', '/api/dev/system-health');
  assert(sysHealth.status === 200 && sysHealth.data?.notifications?.total > 0 && sysHealth.data?.notifications?.emailQueue?.delivered >= 1, 'System health endpoint reports live SQLite notification queue metrics', JSON.stringify(sysHealth.data?.notifications));

  // Clean reset of dev test accounts
  await api('POST', '/api/dev/test-accounts/reset', { body: { clearTeacherAssignments: true } });

  fs.writeFileSync(EVIDENCE_OUT, JSON.stringify({
    verifiedAtUtc: new Date().toISOString(),
    summary: { passed, failed, total: passed + failed },
    retryRecoverySample: {
      notificationId: queued.notificationId,
      afterOutage: rowAfterFail,
      afterRecovery: rowAfterRecover
    },
    failures
  }, null, 2));

  console.log('\n====================================================================');
  console.log(`PHASE 3.2 NOTIFICATION SYSTEM ACCEPTANCE: ${passed} / ${passed + failed} PASSED (${failed} FAILED)`);
  console.log('====================================================================');
  if (failed > 0) {
    console.error('\nFAILURES:', JSON.stringify(failures, null, 2));
    process.exit(1);
  }
}

main().catch(err => {
  console.error('FATAL PHASE 3.2 ERROR:', err);
  process.exit(1);
});

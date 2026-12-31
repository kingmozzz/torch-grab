// =============================================================================
// TORCH GRAB — CENTRALISED NOTIFICATION SERVICE (PHASE 3.2)
// SQLite WAL persistent notifications, user preferences, strict RBAC & parent-
// child privacy verification, idempotent email delivery via email_service.js,
// and automatic exponential-backoff retry queue.
// =============================================================================

'use strict';

const crypto = require('crypto');
const assessmentDb = require('./assessment_db');
const emailService = require('./email_service');

const VALID_CATEGORIES = new Set([
  'assignment',
  'quiz',
  'classroom',
  'milestone',
  'feedback',
  'progress_summary',
  'announcement',
  'security'
]);

const CATEGORY_TO_PREF_COL = {
  assignment: 'assignments_enabled',
  quiz: 'quizzes_enabled',
  classroom: 'classroom_enabled',
  announcement: 'classroom_enabled',
  milestone: 'milestones_enabled',
  feedback: 'assignments_enabled',
  progress_summary: 'progress_summaries_enabled',
  security: null // Mandatory — cannot be disabled
};

let schemaInitialized = false;

function ensureNotificationSchema() {
  if (schemaInitialized) return;
  const db = assessmentDb.getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS platform_notifications (
      notification_id TEXT PRIMARY KEY,
      idempotency_key TEXT UNIQUE,
      recipient_username TEXT NOT NULL,
      recipient_user_id TEXT,
      recipient_role TEXT NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      action_url TEXT,
      related_student_id TEXT,
      related_teacher_id TEXT,
      related_classroom_id TEXT,
      related_assignment_id TEXT,
      related_event_id TEXT,
      channel TEXT NOT NULL DEFAULT 'in_app',
      delivery_status TEXT NOT NULL DEFAULT 'delivered',
      email_target TEXT,
      email_delivery_status TEXT DEFAULT 'not_requested',
      email_message_id TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      read_at TEXT,
      retry_count INTEGER NOT NULL DEFAULT 0,
      max_retries INTEGER NOT NULL DEFAULT 4,
      next_retry_at_ms INTEGER,
      last_error TEXT,
      created_at TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL,
      delivered_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_pnotif_recipient ON platform_notifications (recipient_username, created_at_ms DESC);
    CREATE INDEX IF NOT EXISTS idx_pnotif_unread ON platform_notifications (recipient_username, is_read);
    CREATE INDEX IF NOT EXISTS idx_pnotif_delivery ON platform_notifications (email_delivery_status, next_retry_at_ms);

    CREATE TABLE IF NOT EXISTS notification_preferences (
      username TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      assignments_enabled INTEGER NOT NULL DEFAULT 1,
      quizzes_enabled INTEGER NOT NULL DEFAULT 1,
      classroom_enabled INTEGER NOT NULL DEFAULT 1,
      milestones_enabled INTEGER NOT NULL DEFAULT 1,
      progress_summaries_enabled INTEGER NOT NULL DEFAULT 1,
      in_app_enabled INTEGER NOT NULL DEFAULT 1,
      email_enabled INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );
  `);
  schemaInitialized = true;
}

function getPreferences(username, role = 'student') {
  ensureNotificationSchema();
  const normUser = String(username || '').trim().toLowerCase();
  const db = assessmentDb.getDb();
  const row = db.prepare(`SELECT * FROM notification_preferences WHERE username = ?`).get(normUser);
  if (!row) {
    return {
      username: normUser,
      role,
      assignmentsEnabled: true,
      quizzesEnabled: true,
      classroomEnabled: true,
      milestonesEnabled: true,
      progressSummariesEnabled: true,
      inAppEnabled: true,
      emailEnabled: true,
      securityAlertsLocked: true,
      updatedAt: null
    };
  }
  return {
    username: row.username,
    role: row.role,
    assignmentsEnabled: row.assignments_enabled === 1,
    quizzesEnabled: row.quizzes_enabled === 1,
    classroomEnabled: row.classroom_enabled === 1,
    milestonesEnabled: row.milestones_enabled === 1,
    progressSummariesEnabled: row.progress_summaries_enabled === 1,
    inAppEnabled: row.in_app_enabled === 1,
    emailEnabled: row.email_enabled === 1,
    securityAlertsLocked: true,
    updatedAt: row.updated_at
  };
}

function updatePreferences(username, role = 'student', updates = {}) {
  ensureNotificationSchema();
  const normUser = String(username || '').trim().toLowerCase();
  const cur = getPreferences(normUser, role);
  const next = {
    assignmentsEnabled: updates.assignmentsEnabled !== undefined ? Boolean(updates.assignmentsEnabled) : cur.assignmentsEnabled,
    quizzesEnabled: updates.quizzesEnabled !== undefined ? Boolean(updates.quizzesEnabled) : cur.quizzesEnabled,
    classroomEnabled: updates.classroomEnabled !== undefined ? Boolean(updates.classroomEnabled) : cur.classroomEnabled,
    milestonesEnabled: updates.milestonesEnabled !== undefined ? Boolean(updates.milestonesEnabled) : cur.milestonesEnabled,
    progressSummariesEnabled: updates.progressSummariesEnabled !== undefined ? Boolean(updates.progressSummariesEnabled) : cur.progressSummariesEnabled,
    inAppEnabled: updates.inAppEnabled !== undefined ? Boolean(updates.inAppEnabled) : cur.inAppEnabled,
    emailEnabled: updates.emailEnabled !== undefined ? Boolean(updates.emailEnabled) : cur.emailEnabled
  };
  const nowIso = new Date().toISOString();
  assessmentDb.getDb().prepare(`
    INSERT INTO notification_preferences (
      username, role, assignments_enabled, quizzes_enabled, classroom_enabled,
      milestones_enabled, progress_summaries_enabled, in_app_enabled, email_enabled, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      role = excluded.role,
      assignments_enabled = excluded.assignments_enabled,
      quizzes_enabled = excluded.quizzes_enabled,
      classroom_enabled = excluded.classroom_enabled,
      milestones_enabled = excluded.milestones_enabled,
      progress_summaries_enabled = excluded.progress_summaries_enabled,
      in_app_enabled = excluded.in_app_enabled,
      email_enabled = excluded.email_enabled,
      updated_at = excluded.updated_at
  `).run(
    normUser,
    role,
    next.assignmentsEnabled ? 1 : 0,
    next.quizzesEnabled ? 1 : 0,
    next.classroomEnabled ? 1 : 0,
    next.milestonesEnabled ? 1 : 0,
    next.progressSummariesEnabled ? 1 : 0,
    next.inAppEnabled ? 1 : 0,
    next.emailEnabled ? 1 : 0,
    nowIso
  );
  return { ...next, username: normUser, role, securityAlertsLocked: true, updatedAt: nowIso };
}

function isCategoryAllowedByPrefs(prefs, category) {
  if (category === 'security') return true; // Mandatory essential security communications
  const col = CATEGORY_TO_PREF_COL[category];
  if (!col) return true;
  if (col === 'assignments_enabled') return prefs.assignmentsEnabled;
  if (col === 'quizzes_enabled') return prefs.quizzesEnabled;
  if (col === 'classroom_enabled') return prefs.classroomEnabled;
  if (col === 'milestones_enabled') return prefs.milestonesEnabled;
  if (col === 'progress_summaries_enabled') return prefs.progressSummariesEnabled;
  return true;
}

/**
 * Create a persistent, idempotent notification in SQLite WAL.
 * Optionally queues an email delivery (respecting preferences & reserved @myro.test guard).
 */
function createNotification({
  idempotencyKey = null,
  recipientUsername,
  recipientUserId = null,
  recipientRole = 'student',
  recipientEmail = null,
  category = 'announcement',
  title,
  message,
  actionUrl = null,
  relatedStudentId = null,
  relatedTeacherId = null,
  relatedClassroomId = null,
  relatedAssignmentId = null,
  relatedEventId = null,
  requestEmail = false
}) {
  ensureNotificationSchema();
  const normUser = String(recipientUsername || '').trim().toLowerCase();
  if (!normUser || !title || !message) {
    return { success: false, error: 'recipientUsername, title, and message are required.' };
  }
  const safeCat = VALID_CATEGORIES.has(category) ? category : 'announcement';
  const prefs = getPreferences(normUser, recipientRole);

  // Respect user category preferences (never suppressing mandatory security notifications)
  if (!isCategoryAllowedByPrefs(prefs, safeCat)) {
    return { success: true, suppressedByPreference: true, category: safeCat };
  }

  const wantInApp = safeCat === 'security' || prefs.inAppEnabled;
  const wantEmail = Boolean(requestEmail && recipientEmail && (safeCat === 'security' || prefs.emailEnabled));
  if (!wantInApp && !wantEmail) {
    return { success: true, suppressedByPreference: true, category: safeCat };
  }

  const db = assessmentDb.getDb();
  const idempKey = idempotencyKey || `ntf:${normUser}:${safeCat}:${relatedEventId || relatedAssignmentId || Date.now()}:${crypto.randomBytes(4).toString('hex')}`;

  const existing = db.prepare(`SELECT notification_id, delivery_status, email_delivery_status FROM platform_notifications WHERE idempotency_key = ?`).get(idempKey);
  if (existing) {
    return {
      success: true,
      deduplicated: true,
      notificationId: existing.notification_id,
      deliveryStatus: existing.delivery_status,
      emailDeliveryStatus: existing.email_delivery_status
    };
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const notificationId = 'ntf_' + nowMs + '_' + crypto.randomBytes(4).toString('hex');
  const channel = wantInApp && wantEmail ? 'both' : (wantEmail ? 'email' : 'in_app');
  const emailTarget = wantEmail ? String(recipientEmail).trim().toLowerCase() : null;
  const isReserved = emailTarget ? emailService.isReservedTestEmail(emailTarget) : false;
  const emailStatus = !wantEmail ? 'not_requested' : (isReserved ? 'suppressed_test_domain' : 'pending');
  const deliveryStatus = wantInApp ? 'delivered' : (emailStatus === 'pending' ? 'pending' : 'delivered');

  db.prepare(`
    INSERT INTO platform_notifications (
      notification_id, idempotency_key, recipient_username, recipient_user_id, recipient_role,
      category, title, message, action_url, related_student_id, related_teacher_id,
      related_classroom_id, related_assignment_id, related_event_id, channel,
      delivery_status, email_target, email_delivery_status, is_read, retry_count, max_retries,
      next_retry_at_ms, created_at, created_at_ms, delivered_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 4, ?, ?, ?, ?)
  `).run(
    notificationId,
    idempKey,
    normUser,
    recipientUserId,
    recipientRole,
    safeCat,
    String(title).slice(0, 180),
    String(message).slice(0, 1000),
    actionUrl,
    relatedStudentId,
    relatedTeacherId,
    relatedClassroomId,
    relatedAssignmentId,
    relatedEventId,
    channel,
    deliveryStatus,
    emailTarget,
    emailStatus,
    emailStatus === 'pending' ? nowMs : null,
    nowIso,
    nowMs,
    deliveryStatus === 'delivered' ? nowIso : null
  );

  return {
    success: true,
    deduplicated: false,
    notificationId,
    idempotencyKey: idempKey,
    channel,
    deliveryStatus,
    emailDeliveryStatus: emailStatus,
    createdAt: nowIso
  };
}

/**
 * Notify all active verified parents linked to a student (backend-verified via db.parentLinks).
 * Applies privacy minimisation: never embeds detailed private grades in email body.
 */
function notifyLinkedParents(db, studentUsername, {
  category = 'progress_summary',
  title,
  message,
  emailSummary = null,
  actionUrl = '/parent',
  relatedStudentId = null,
  relatedClassroomId = null,
  relatedAssignmentId = null,
  relatedEventId = null,
  requestEmail = true
}) {
  const normStu = String(studentUsername || '').trim().toLowerCase();
  if (!db || !normStu) return [];
  const activeLinks = (db.parentLinks || []).filter(
    l => l && l.status === 'active' && String(l.learnerUsername || '').trim().toLowerCase() === normStu
  );
  const results = [];
  for (const link of activeLinks) {
    const parentUser = db.users?.[link.parentUsername];
    if (!parentUser || parentUser.role !== 'parent') continue;
    const res = createNotification({
      idempotencyKey: relatedEventId ? `parent:${link.parentUsername}:${relatedEventId}` : null,
      recipientUsername: parentUser.username,
      recipientUserId: parentUser.id,
      recipientRole: 'parent',
      recipientEmail: parentUser.email || null,
      category,
      title,
      message: emailSummary || message,
      actionUrl,
      relatedStudentId: relatedStudentId || link.learnerProfileId || null,
      relatedClassroomId,
      relatedAssignmentId,
      relatedEventId,
      requestEmail
    });
    results.push({ parentUsername: parentUser.username, ...res });
  }
  return results;
}

function getNotificationsForUser(username, { limit = 50, category = null, unreadOnly = false } = {}) {
  ensureNotificationSchema();
  const normUser = String(username || '').trim().toLowerCase();
  const db = assessmentDb.getDb();
  const lim = Math.max(1, Math.min(200, Number(limit) || 50));

  let sql = `SELECT * FROM platform_notifications WHERE recipient_username = ?`;
  const params = [normUser];
  if (category && VALID_CATEGORIES.has(category)) {
    sql += ` AND category = ?`;
    params.push(category);
  }
  if (unreadOnly) {
    sql += ` AND is_read = 0`;
  }
  sql += ` ORDER BY created_at_ms DESC LIMIT ?`;
  params.push(lim);

  const rows = db.prepare(sql).all(...params);
  const unreadCount = db.prepare(`SELECT COUNT(*) AS c FROM platform_notifications WHERE recipient_username = ? AND is_read = 0`).get(normUser)?.c || 0;

  return {
    success: true,
    unreadCount,
    totalReturned: rows.length,
    notifications: rows.map(r => ({
      id: r.notification_id,
      recipientUsername: r.recipient_username,
      recipientRole: r.recipient_role,
      category: r.category,
      title: r.title,
      message: r.message,
      actionUrl: r.action_url,
      relatedStudentId: r.related_student_id,
      relatedTeacherId: r.related_teacher_id,
      relatedClassroomId: r.related_classroom_id,
      relatedAssignmentId: r.related_assignment_id,
      relatedEventId: r.related_event_id,
      channel: r.channel,
      deliveryStatus: r.delivery_status,
      emailDeliveryStatus: r.email_delivery_status,
      isRead: r.is_read === 1,
      readAt: r.read_at,
      retryCount: r.retry_count,
      createdAt: r.created_at
    }))
  };
}

function markAsRead(username, { notificationId = null, markAll = false } = {}) {
  ensureNotificationSchema();
  const normUser = String(username || '').trim().toLowerCase();
  const db = assessmentDb.getDb();
  const nowIso = new Date().toISOString();

  if (markAll) {
    const info = db.prepare(`UPDATE platform_notifications SET is_read = 1, read_at = ? WHERE recipient_username = ? AND is_read = 0`).run(nowIso, normUser);
    return { success: true, updatedCount: info.changes, unreadCount: 0 };
  }

  if (!notificationId) {
    return { success: false, statusCode: 400, error: 'notificationId or markAll:true is required.' };
  }

  const row = db.prepare(`SELECT recipient_username FROM platform_notifications WHERE notification_id = ?`).get(notificationId);
  if (!row) {
    return { success: false, statusCode: 404, error: 'Notification not found.' };
  }
  if (row.recipient_username !== normUser) {
    return { success: false, statusCode: 403, error: 'Access denied. You cannot modify another user\'s notification.' };
  }

  db.prepare(`UPDATE platform_notifications SET is_read = 1, read_at = ? WHERE notification_id = ?`).run(nowIso, notificationId);
  const unreadCount = db.prepare(`SELECT COUNT(*) AS c FROM platform_notifications WHERE recipient_username = ? AND is_read = 0`).get(normUser)?.c || 0;
  return { success: true, updatedCount: 1, unreadCount };
}

/**
 * Background persistent delivery worker with exponential backoff & idempotent dedupe.
 * Safe to invoke from scheduler_service.js AND controlled failure-simulation tests.
 */
async function processPendingEmailDeliveries({ nowMs = Date.now(), limit = 20, smtpConfigOverride = null, baseUrl = emailService.resolvePublicBaseUrl() } = {}) {
  ensureNotificationSchema();
  const db = assessmentDb.getDb();

  // Recover any stale 'processing' rows left by a prior crash (> 2 minutes old)
  db.prepare(`
    UPDATE platform_notifications
    SET email_delivery_status = 'retry_scheduled', next_retry_at_ms = ?
    WHERE email_delivery_status = 'processing' AND (next_retry_at_ms IS NULL OR next_retry_at_ms < ?)
  `).run(nowMs, nowMs - 120000);

  const dueRows = db.prepare(`
    SELECT * FROM platform_notifications
    WHERE email_delivery_status IN ('pending', 'retry_scheduled')
      AND email_target IS NOT NULL
      AND (next_retry_at_ms IS NULL OR next_retry_at_ms <= ?)
    ORDER BY created_at_ms ASC
    LIMIT ?
  `).all(nowMs, limit);

  let processed = 0;
  let delivered = 0;
  let scheduledRetry = 0;
  let permanentlyFailed = 0;

  for (const row of dueRows) {
    // Atomic claim to prevent concurrent double-delivery
    const claim = db.prepare(`
      UPDATE platform_notifications
      SET email_delivery_status = 'processing', next_retry_at_ms = ?
      WHERE notification_id = ? AND email_delivery_status IN ('pending', 'retry_scheduled')
    `).run(nowMs, row.notification_id);
    if (claim.changes === 0) continue;

    processed++;
    const portalLink = `${baseUrl}${row.action_url || (row.recipient_role === 'parent' ? '/parent' : (row.recipient_role === 'teacher' ? '/teacher' : '/app'))}`;
    // Privacy-minimised email summary — directs user to secure Torch Grab portal
    const safeSubject = `[Torch Grab] ${row.title}`;
    const sendRes = await emailService.sendDirectEmail({
      to: row.email_target,
      subject: safeSubject,
      template: 'custom',
      data: {
        title: row.title,
        body: `${row.message}\n\nOpen your Torch Grab portal for full details: ${portalLink}`,
        ctaLabel: 'Open Torch Grab Portal',
        ctaUrl: portalLink
      },
      configOverride: smtpConfigOverride || undefined
    });

    if (sendRes && sendRes.success) {
      const doneIso = new Date().toISOString();
      db.prepare(`
        UPDATE platform_notifications
        SET email_delivery_status = 'delivered',
            delivery_status = 'delivered',
            email_message_id = ?,
            last_error = NULL,
            next_retry_at_ms = NULL,
            delivered_at = ?
        WHERE notification_id = ?
      `).run(sendRes.messageId || 'delivered', doneIso, row.notification_id);
      delivered++;
    } else {
      const nextRetryCount = (row.retry_count || 0) + 1;
      const errMsg = String(sendRes?.error || 'Temporary SMTP delivery failure').slice(0, 300);
      if (nextRetryCount >= (row.max_retries || 4)) {
        db.prepare(`
          UPDATE platform_notifications
          SET email_delivery_status = 'failed',
              retry_count = ?,
              last_error = ?,
              next_retry_at_ms = NULL
          WHERE notification_id = ?
        `).run(nextRetryCount, errMsg, row.notification_id);
        permanentlyFailed++;
      } else {
        // Exponential backoff: 30s, 2m, 8m, 30m
        const backoffMs = Math.min(30 * 60 * 1000, 30000 * Math.pow(4, nextRetryCount - 1));
        db.prepare(`
          UPDATE platform_notifications
          SET email_delivery_status = 'retry_scheduled',
              retry_count = ?,
              last_error = ?,
              next_retry_at_ms = ?
          WHERE notification_id = ?
        `).run(nextRetryCount, errMsg, nowMs + backoffMs, row.notification_id);
        scheduledRetry++;
      }
    }
  }

  return { processed, delivered, scheduledRetry, permanentlyFailed };
}

function getNotificationStats() {
  ensureNotificationSchema();
  const db = assessmentDb.getDb();
  const total = db.prepare(`SELECT COUNT(*) AS c FROM platform_notifications`).get().c;
  const unread = db.prepare(`SELECT COUNT(*) AS c FROM platform_notifications WHERE is_read = 0`).get().c;
  const emailPending = db.prepare(`SELECT COUNT(*) AS c FROM platform_notifications WHERE email_delivery_status = 'pending'`).get().c;
  const emailRetry = db.prepare(`SELECT COUNT(*) AS c FROM platform_notifications WHERE email_delivery_status = 'retry_scheduled'`).get().c;
  const emailDelivered = db.prepare(`SELECT COUNT(*) AS c FROM platform_notifications WHERE email_delivery_status = 'delivered'`).get().c;
  const emailFailed = db.prepare(`SELECT COUNT(*) AS c FROM platform_notifications WHERE email_delivery_status = 'failed'`).get().c;
  const lastErrorRow = db.prepare(`SELECT last_error, created_at FROM platform_notifications WHERE last_error IS NOT NULL ORDER BY created_at_ms DESC LIMIT 1`).get();

  return {
    total,
    unread,
    inAppDelivered: total,
    emailQueue: {
      pending: emailPending,
      retryScheduled: emailRetry,
      delivered: emailDelivered,
      failed: emailFailed,
      lastError: lastErrorRow ? { message: lastErrorRow.last_error, timestamp: lastErrorRow.created_at } : null
    }
  };
}

function clearNotificationsForUser(username) {
  ensureNotificationSchema();
  const normUser = String(username || '').trim().toLowerCase();
  const db = assessmentDb.getDb();
  db.prepare(`DELETE FROM platform_notifications WHERE recipient_username = ?`).run(normUser);
  db.prepare(`DELETE FROM notification_preferences WHERE username = ?`).run(normUser);
}

module.exports = {
  VALID_CATEGORIES,
  ensureNotificationSchema,
  getPreferences,
  updatePreferences,
  createNotification,
  notifyLinkedParents,
  getNotificationsForUser,
  markAsRead,
  processPendingEmailDeliveries,
  getNotificationStats,
  clearNotificationsForUser
};

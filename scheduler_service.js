// =============================================================================
// MYRO REAL BACKGROUND SCHEDULER & PERSISTENT TASK RUNNER
// Outbox Dispatcher, Assignment Due-Date Alerts, Trial Expiration, & Spaced Repetition
// =============================================================================

const emailService = require('./email_service');
const backupService = require('./backup_service');
const discordMonitoring = require('./discord_monitoring_service');
const assessmentDb = require('./assessment_db');
const notificationService = require('./notification_service');
const timeService = require('./time_service');
const platformConfig = require('./platform_config');

let schedulerTimer = null;
let isJobRunning = false;
let totalRuns = 0;
let lastRunTimestamp = null;
let lastError = null;

/**
 * Authoritative Trial & Pending Registration Maintenance Pass:
 * 1. Purges expired unverified registrations so emails are never permanently reserved.
 * 2. Sends 24-hour-before-expiry trial reminder emails from torchgrabservice@gmail.com.
 * 3. Transitions expired active trials to 'expired' in both SQLite and db.users.
 */
async function runTrialMaintenancePass(db, { nowMs = Date.now(), baseUrl = emailService.resolvePublicBaseUrl() } = {}) {
  let modified = false;
  const remindersSent = [];
  const expiredUsers = [];

  // A. Purge expired unverified pending registrations
  const purgedPending = assessmentDb.purgeExpiredPendingRegistrations(nowMs);

  // B. 24-Hour Before Expiry Trial Reminders (SQLite authoritative ledger)
  const dueReminders = assessmentDb.listTrialsNeeding24hReminder(nowMs);
  for (const sub of dueReminders) {
    const user = db.users?.[sub.username];
    const targetEmail = sub.email_normalized || user?.email;
    if (!targetEmail) continue;

    const tz = user?.timezone || platformConfig.DEFAULT_TIMEZONE;
    const trialEndFormatted = timeService.formatAuthoritativeDateTime(sub.trial_expires_at, tz);
    const fallbackPlanId = sub.role === 'student' ? 'student' : 'independent_learning';
    const planCfg = platformConfig.getPlanById(fallbackPlanId);
    const sendRes = await emailService.sendDirectEmail({
      to: targetEmail,
      template: 'trial_ending_reminder',
      data: {
        displayName: user?.displayName || sub.username,
        role: sub.role || 'independent',
        planId: fallbackPlanId,
        planName: sub.plan_name || planCfg.name,
        planPrice: emailService.resolveUsdPriceLabel(sub.plan_price, fallbackPlanId),
        billingFrequency: sub.billing_frequency || planCfg.billingFrequency,
        timeZoneLabel: tz,
        trialEndFormatted,
        cancelUrl: `${baseUrl}${sub.role === 'independent' ? '/independent#settings' : '/app#settings'}`,
        baseUrl
      }
    });

    if (sendRes.success) {
      const sentIso = new Date(nowMs).toISOString();
      assessmentDb.markTrialReminder24hSent(sub.username, sentIso);
      if (user) {
        if (!user.trialReminders) user.trialReminders = {};
        user.trialReminders['24h'] = sentIso;
        modified = true;
      }
      remindersSent.push({ username: sub.username, email: targetEmail, messageId: sendRes.messageId });
    }
  }

  // C. Expire Active Trials whose UTC trial_expires_at has passed
  const expiredRows = assessmentDb.listExpiredActiveTrials(nowMs);
  const nowIso = new Date(nowMs).toISOString();
  for (const sub of expiredRows) {
    assessmentDb.markTrialExpiredAtomic(sub.username, nowIso);
    const user = db.users?.[sub.username];
    if (user) {
      if (!user.trial) user.trial = {};
      user.trial.active = false;
      user.trial.isTrialActive = false;
      user.trial.status = 'expired';
      user.trial.expiredAt = nowIso;
      if (!user.subscription) user.subscription = {};
      user.subscription.status = 'expired';
      modified = true;

      // Enqueue idempotent Payment Due + Account Frozen emails for expired Independent Learners
      const targetEmail = sub.email_normalized || user.email;
      const roleNorm = String(sub.role || user.role || '').toLowerCase();
      if (targetEmail && (roleNorm === 'independent' || roleNorm === 'independent_learner')) {
        const planCfg = platformConfig.PLANS.independent_learning;
        const amtStr = `${planCfg.priceUsdFormatted} USD / month`;
        emailService.enqueueEmail(db, {
          to: targetEmail,
          template: 'payment_due_instructions',
          referenceKey: `ind_pay_due_${sub.username}_${String(sub.trial_expires_at || '').slice(0, 10)}`,
          data: {
            customerName: user.displayName || sub.username,
            accountType: 'independent_learner',
            accountTypeLabel: 'Independent Learner',
            planName: planCfg.name,
            amountFormatted: amtStr,
            dueDateFormatted: timeService.formatAuthoritativeDateTime(sub.trial_expires_at || nowIso),
            baseUrl
          }
        });
        emailService.enqueueEmail(db, {
          to: targetEmail,
          template: 'account_frozen_notice',
          referenceKey: `ind_frozen_${sub.username}_${String(sub.trial_expires_at || '').slice(0, 10)}`,
          data: {
            customerName: user.displayName || sub.username,
            accountType: 'independent_learner',
            accountTypeLabel: 'Independent Learner',
            planName: planCfg.name,
            amountFormatted: amtStr,
            baseUrl
          }
        });
      }
    }
    expiredUsers.push(sub.username);
  }

  // Also sync any legacy db.users trials that expired without a SQLite row yet
  if (db.users) {
    for (const user of Object.values(db.users)) {
      if (!user.trial || !user.trial.active || !user.trial.endDate) continue;
      const trialEndTime = new Date(user.trial.endDate).getTime();
      if (Number.isFinite(trialEndTime) && trialEndTime <= nowMs) {
        user.trial.active = false;
        user.trial.isTrialActive = false;
        user.trial.status = 'expired';
        user.trial.expiredAt = nowIso;
        if (!user.subscription) user.subscription = {};
        user.subscription.status = 'expired';
        modified = true;
      }
    }
  }

  return { modified, purgedPending, remindersSent, expiredUsers };
}

/**
 * Initialize and start the background scheduler
 */
function startScheduler(getDb, saveDb, intervalMs = 20000) {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
  }

  console.log(`[Scheduler] Background Job Worker initialized (interval: ${intervalMs}ms)`);

  schedulerTimer = setInterval(async () => {
    if (isJobRunning) return; // Prevent overlapping runs
    isJobRunning = true;

    try {
      const db = getDb();
      let modified = false;

      // 1. Process Transactional Email Outbox (properly awaited!)
      const outboxRes = await emailService.processOutbox(db);
      if (outboxRes.processed > 0) {
        modified = true;
      }

      // 1b. Process Discord Webhook Outbox Retries
      const discordOutboxRes = await discordMonitoring.processOutbox(db);
      if (discordOutboxRes.processed > 0) {
        modified = true;
      }

      // 1c. Process Centralised Notification Email Queue & Exponential Backoff Retries
      try {
        await notificationService.processPendingEmailDeliveries({ nowMs: Date.now(), limit: 20 });
      } catch (nErr) {
        console.warn('[Scheduler] Notification delivery pass warning:', nErr.message);
      }

      // 2. Assignment & Quiz Due Date Monitor (24-Hour Advance Warning — Real Enrolled Unsubmitted Students Only)
      const now = Date.now();
      const in24Hours = now + 24 * 3600 * 1000;
      const baseUrl = emailService.resolvePublicBaseUrl();

      try {
        const teacherData = require('./teacher_data');
        const tdb = teacherData.loadTeacherDb();
        const publishedItems = [
          ...Object.values(tdb.assignments || {}),
          ...Object.values(tdb.assessments || {})
        ].filter(item => item && item.status === 'published' && item.dueDate);

        for (const asg of publishedItems) {
          const dueTime = new Date(asg.dueDate).getTime();
          if (!Number.isFinite(dueTime) || dueTime <= now || dueTime > in24Hours) continue;

          const cls = asg.classId && tdb.classes ? tdb.classes[asg.classId] : null;
          const enrolledIds = Array.isArray(asg.recipientIds) && asg.recipientIds.length > 0
            ? asg.recipientIds
            : (cls && Array.isArray(cls.studentIds) ? cls.studentIds : []);
          const existingSubs = (tdb.submissions && tdb.submissions[asg.id]) || {};

          for (const sid of enrolledIds) {
            // Skip students who already submitted!
            const tStu = tdb.students && tdb.students[sid];
            const alreadySubmitted = Boolean(
              (existingSubs[sid] && existingSubs[sid].submittedAt) ||
              (tStu?.systemProfileId && existingSubs[tStu.systemProfileId] && existingSubs[tStu.systemProfileId].submittedAt)
            );
            if (alreadySubmitted) continue;

            // Resolve user account in db.users
            const student = Object.values(db.users || {}).find(u =>
              u.role === 'student' && (
                u.studentProfileId === sid ||
                (tStu?.systemProfileId && u.studentProfileId === tStu.systemProfileId) ||
                (tStu?.username && u.username === tStu.username) ||
                ('student-' + u.username) === sid
              )
            );
            if (!student) continue;

            const refKey = `asg_due_${asg.id}_${student.username}`;
            if (!db.notifications) db.notifications = [];
            const alreadyNotified = db.notifications.some(n => n.referenceKey === refKey);
            if (alreadyNotified) continue;

            const tz = student.timezone || platformConfig.DEFAULT_TIMEZONE;
            const dueFormatted = timeService.formatAuthoritativeDateTime(asg.dueDate, tz);

            db.notifications.unshift({
              id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
              userId: student.id,
              username: student.username,
              type: 'assignment_due',
              title: `Upcoming Deadline: ${asg.title}`,
              message: `Assignment for ${asg.subject || 'CBC'} is due on ${dueFormatted}.`,
              targetView: 'assignments',
              read: false,
              referenceKey: refKey,
              createdAt: new Date(now).toISOString()
            });

            if (student.email) {
              emailService.enqueueEmail(db, {
                to: student.email,
                template: 'assignment_due',
                data: {
                  studentName: student.displayName || student.username,
                  teacherName: asg.teacherName || 'Your Teacher',
                  assignmentTitle: asg.title,
                  subject: asg.subject || 'CBC Learning Area',
                  dueDateFormatted: dueFormatted,
                  assignmentUrl: `${baseUrl}/app#assignments`
                },
                referenceKey: refKey
              });
            }
            modified = true;
          }
        }
      } catch (dueErr) {
        console.warn('[Scheduler] Assignment due-date monitor warning:', dueErr.message);
      }

      // 3. Authoritative 3-Day (72-Hour) Free Trial Monitor (24h Reminders + Exact UTC Expiry + Pending Cleanup)
      const trialMaint = await runTrialMaintenancePass(db, { nowMs: now });
      if (trialMaint.modified) {
        modified = true;
      }

      // 4. Automated Scheduled PC Database Backup Runner
      if (db.ownerSettings?.autoBackupEnabled !== false) {
        const intervalHours = db.ownerSettings?.backupIntervalHours || 6;
        const intervalMsBack = intervalHours * 3600 * 1000;
        const lastBackupTime = db.backupHistory?.[0]?.timestamp ? new Date(db.backupHistory[0].timestamp).getTime() : 0;

        if (!lastBackupTime || (now - lastBackupTime >= intervalMsBack)) {
          try {
            const targetDir = db.ownerSettings?.backupDirectory || backupService.DEFAULT_BASE_DIR;
            const backup = backupService.createFullDatabaseBackup(db, {
              triggeredBy: 'scheduled_background_worker',
              baseDir: targetDir
            });
            backupService.verifyAndTestRestore(backup.id, {
              baseDir: targetDir,
              db
            });
            modified = true;
          } catch (bErr) {
            console.error('[Scheduler Backup Error]:', bErr.message);
          }
        }
      }

      // 5. Update Scheduler Stats
      totalRuns++;
      lastRunTimestamp = new Date().toISOString();
      lastError = null;

      if (!db.schedulerStats) db.schedulerStats = {};
      db.schedulerStats.totalRuns = totalRuns;
      db.schedulerStats.lastRunTimestamp = lastRunTimestamp;
      db.schedulerStats.active = true;

      if (modified) {
        saveDb(db);
      }
    } catch (err) {
      console.error('[Scheduler Worker Error]:', err.message);
      lastError = err.message;
    } finally {
      isJobRunning = false;
    }
  }, intervalMs);

  return schedulerTimer;
}

/**
 * Stop background scheduler
 */
function stopScheduler() {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
    console.log('[Scheduler] Background worker stopped');
  }
}

/**
 * Get Scheduler status for health check (merges local interval worker & persisted serverless cron heartbeat)
 */
function getSchedulerStatus(db = null) {
  let persisted = (db && db.schedulerStats && typeof db.schedulerStats === 'object') ? db.schedulerStats : null;
  if (!persisted && typeof assessmentDb.getSchemaMeta === 'function') {
    try {
      const raw = assessmentDb.getSchemaMeta('scheduled_maintenance_heartbeat');
      if (raw) persisted = JSON.parse(raw);
    } catch (_e) {}
  }
  const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const effectiveRuns = Math.max(totalRuns, Number(persisted?.totalRuns || 0));
  const effectiveLastRun = lastRunTimestamp || persisted?.lastRunTimestamp || null;
  return {
    running: Boolean(schedulerTimer) || Boolean(isServerless && persisted?.active),
    mode: schedulerTimer ? 'interval_worker' : (isServerless ? 'netlify_scheduled_cron' : 'stopped'),
    schedule: isServerless ? '*/15 * * * *' : '20s',
    totalRuns: effectiveRuns,
    lastRunTimestamp: effectiveLastRun,
    lastError: lastError || persisted?.lastError || null,
    lastSummary: persisted?.lastSummary || null,
    uptimeSeconds: process.uptime()
  };
}

module.exports = {
  startScheduler,
  stopScheduler,
  getSchedulerStatus,
  runTrialMaintenancePass
};

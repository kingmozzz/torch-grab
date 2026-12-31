/**
 * Torch Grab — Netlify Scheduled Background Maintenance Function
 * Runs automatically every 15 minutes on Netlify serverless deployments to execute
 * trial expiry transitions, 24-hour reminder emails, and email outbox retries —
 * maintaining parity with localhost/Render's 24/7 scheduler_service.js loop.
 */
'use strict';

const serverModule = require('../../server.js');
const storageAdapter = require('../../storage_adapter.js');
const schedulerService = require('../../scheduler_service.js');
const emailService = require('../../email_service.js');
const notificationService = require('../../notification_service.js');
const assessmentDb = require('../../assessment_db.js');

exports.config = {
  schedule: '*/15 * * * *'
};

exports.handler = async function(event) {
  const startedAt = new Date().toISOString();
  try {
    if (storageAdapter && typeof storageAdapter.connectNetlifyEvent === 'function') {
      storageAdapter.connectNetlifyEvent(event || {});
    }
    if (storageAdapter && typeof storageAdapter.syncFromRemote === 'function') {
      await storageAdapter.syncFromRemote();
      if (typeof storageAdapter.syncSqliteFromRemote === 'function') {
        await storageAdapter.syncSqliteFromRemote();
      }
    }

    const db = serverModule.loadDb();
    const trialRes = await schedulerService.runTrialMaintenancePass(db, { nowMs: Date.now() });
    const outboxRes = await emailService.processOutbox(db, 20);
    let notifRes = null;
    try {
      notifRes = await notificationService.processPendingEmailDeliveries({ nowMs: Date.now(), limit: 20 });
    } catch (nErr) {
      notifRes = { warning: nErr.message };
    }

    // Persist authoritative scheduled maintenance heartbeat across Lambda containers
    const finishedAt = new Date().toISOString();
    if (!db.schedulerStats || typeof db.schedulerStats !== 'object') db.schedulerStats = {};
    db.schedulerStats.mode = 'netlify_scheduled_cron';
    db.schedulerStats.active = true;
    db.schedulerStats.totalRuns = Number(db.schedulerStats.totalRuns || 0) + 1;
    db.schedulerStats.lastRunTimestamp = finishedAt;
    db.schedulerStats.lastError = null;
    db.schedulerStats.lastSummary = {
      purgedPending: trialRes?.purgedPending || 0,
      remindersSent: (trialRes?.remindersSent || []).length,
      expiredUsers: (trialRes?.expiredUsers || []).length,
      outboxProcessed: outboxRes?.processed || 0,
      outboxSent: outboxRes?.sent || 0
    };
    try {
      if (typeof assessmentDb.setSchemaMeta === 'function') {
        assessmentDb.setSchemaMeta('scheduled_maintenance_heartbeat', JSON.stringify(db.schedulerStats));
      }
    } catch (_metaErr) {}

    serverModule.saveDb(db);
    if (storageAdapter && typeof storageAdapter.flush === 'function') {
      await storageAdapter.flush();
    }
    if (storageAdapter && typeof storageAdapter.saveSqliteToRemote === 'function') {
      await storageAdapter.saveSqliteToRemote();
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        startedAt,
        finishedAt,
        schedulerStats: db.schedulerStats,
        trialRes,
        outboxRes,
        notifRes
      })
    };
  } catch (err) {
    console.error('[ScheduledMaintenance] Error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, startedAt, error: err.message })
    };
  }
};

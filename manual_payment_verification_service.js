/**
 * Torch Grab — Unified Manual Payment Verification, Reconciliation & Atomic Approval Engine
 *
 * Covers BOTH paid account types on one shared, atomic, tamper-resistant SQLite infrastructure:
 *  1. Head Teacher (School Subscription — KES / KSh per configured school package)
 *  2. Independent Learner (Individual Plan — $5.00 USD / month, 3-day free trial)
 *
 * Payment Destination (Displayed strictly when payment is due):
 *  - Payment Method:    Pochi La Biashara
 *  - Payment Number:    0721142125
 *  - Account Recipient: Collins Malaba
 *
 * Core Guarantees:
 *  - Submitting a claim or receipt NEVER activates an account (always starts PENDING_VERIFICATION or UNDER_REVIEW).
 *  - Partial SQLite UNIQUE index guarantees one normalized transaction reference can NEVER be approved twice
 *    or allocated to two different subscriptions — even under simultaneous administrator approvals.
 *  - Amount mismatches, duplicate references, and duplicate receipt SHA-256 hashes are automatically flagged
 *    and routed to UNDER_REVIEW for administrator investigation.
 *  - Approval executes inside a single SQLite BEGIN IMMEDIATE transaction (atomic rollback on any DB error).
 *  - Payment confirmation emails are enqueued strictly AFTER transaction commit; SMTP failure never rolls back approval.
 *  - Append-only immutable audit log records every payment & account status transition.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const assessmentDb = require('./assessment_db');
const platformConfig = require('./platform_config');
const schoolPaymentService = require('./school_payment_service');

const POCHI_DETAILS = Object.freeze({
  paymentMethod: 'Pochi La Biashara',
  paymentNumber: '0721142125',
  accountRecipient: 'Collins Malaba'
});

function resolvePrivateReceiptsDir() {
  const preferred = path.join(
    process.env.MYRO_DATA_DIR ? path.resolve(process.env.MYRO_DATA_DIR) : path.join(__dirname, 'data'),
    'private_receipts'
  );
  try {
    fs.mkdirSync(preferred, { recursive: true });
    const probe = path.join(preferred, `.w_${process.pid}_${Date.now()}`);
    fs.writeFileSync(probe, '1');
    fs.unlinkSync(probe);
    return preferred;
  } catch (_e) {
    const tmpDir = path.join(os.tmpdir(), 'myro_data', 'private_receipts');
    try { fs.mkdirSync(tmpDir, { recursive: true }); } catch (_e2) {}
    return tmpDir;
  }
}

const PRIVATE_RECEIPTS_DIR = resolvePrivateReceiptsDir();
const MAX_RECEIPT_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_RECEIPT_MIMES = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp'],
  ['application/pdf', '.pdf']
]);

const FORBIDDEN_SECRET_FIELDS = ['mpesapin', 'pin', 'otp', 'password', 'passcode', 'cvv', 'cvc', 'cardnumber', 'pan'];

// Canonical 9-state account subscription model
const ACCOUNT_STATUSES = Object.freeze({
  TRIALING: 'TRIALING',
  ACTIVE: 'ACTIVE',
  PAYMENT_DUE: 'PAYMENT_DUE',
  PENDING_VERIFICATION: 'PENDING_VERIFICATION',
  UNDER_REVIEW: 'UNDER_REVIEW',
  PAST_DUE: 'PAST_DUE',
  FROZEN: 'FROZEN',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED'
});

let _schemaReady = false;
if (typeof assessmentDb.registerResetListener === 'function') {
  assessmentDb.registerResetListener(() => { _schemaReady = false; });
}

function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(5).toString('hex')}`;
}

function normalizeReference(raw) {
  return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function formatEatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  try {
    return d.toLocaleString('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short' }) + ' EAT';
  } catch (_e) {
    return d.toISOString();
  }
}

function formatAmount(amount, currency) {
  const cur = String(currency || 'KES').toUpperCase();
  const num = Number(amount || 0);
  if (cur === 'USD') return platformConfig.formatUsd(num);
  return platformConfig.formatKsh(num);
}

function detectMagicMime(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return null;
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) return 'image/png';
  // JPEG: FF D8 FF
  if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return 'image/jpeg';
  // PDF: 25 50 44 46 (%PDF)
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) return 'application/pdf';
  // WEBP: RIFF....WEBP
  if (buf.length >= 12 && buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  return null;
}

function initUnifiedPaymentSchema() {
  const db = assessmentDb.getDb();
  if (_schemaReady) return db;
  schoolPaymentService.initSchoolPaymentSchema();

  // Migration-safe paid period columns on user_subscriptions + file_blob on unified_payment_receipts
  for (const alterSql of [
    'ALTER TABLE user_subscriptions ADD COLUMN current_period_start TEXT',
    'ALTER TABLE user_subscriptions ADD COLUMN current_period_end TEXT',
    'ALTER TABLE user_subscriptions ADD COLUMN next_billing_date TEXT',
    'ALTER TABLE unified_payment_receipts ADD COLUMN file_blob BLOB'
  ]) {
    try { db.exec(alterSql); } catch (_e) {}
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS unified_payment_submissions (
      id TEXT PRIMARY KEY,
      account_type TEXT NOT NULL CHECK(account_type IN ('headteacher', 'independent_learner')),
      customer_user_id TEXT NOT NULL,
      customer_username TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      school_id TEXT,
      school_name TEXT DEFAULT '',
      subscription_id TEXT NOT NULL,
      billing_period_key TEXT NOT NULL,
      plan_id TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      expected_amount REAL NOT NULL,
      submitted_amount REAL NOT NULL,
      verified_received_amount REAL,
      currency TEXT NOT NULL CHECK(currency IN ('KES', 'USD')),
      payment_method TEXT NOT NULL DEFAULT 'Pochi La Biashara',
      payment_number TEXT NOT NULL DEFAULT '0721142125',
      payment_recipient TEXT NOT NULL DEFAULT 'Collins Malaba',
      submitted_reference_raw TEXT NOT NULL,
      normalized_reference TEXT NOT NULL,
      payment_date TEXT NOT NULL,
      payer_name TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      receipt_file_id TEXT,
      receipt_filename TEXT,
      receipt_mime TEXT,
      receipt_size_bytes INTEGER,
      receipt_sha256 TEXT,
      status TEXT NOT NULL DEFAULT 'pending_verification'
        CHECK(status IN ('pending_verification', 'under_review', 'approved', 'rejected')),
      fraud_flags_json TEXT NOT NULL DEFAULT '[]',
      is_duplicate_reference INTEGER NOT NULL DEFAULT 0,
      amount_mismatch INTEGER NOT NULL DEFAULT 0,
      resubmission_of_id TEXT,
      review_reason TEXT NOT NULL DEFAULT '',
      decision_notes TEXT NOT NULL DEFAULT '',
      reviewed_by_id TEXT,
      reviewed_by_username TEXT,
      reviewed_by_name TEXT,
      reviewed_at TEXT,
      period_start_at TEXT,
      period_end_at TEXT,
      next_payment_due_at TEXT,
      submitted_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- HARD DATABASE UNIQUENESS GUARD: One normalized transaction reference can NEVER be approved twice!
    CREATE UNIQUE INDEX IF NOT EXISTS idx_ups_unique_approved_ref
      ON unified_payment_submissions(normalized_reference)
      WHERE status = 'approved';

    CREATE INDEX IF NOT EXISTS idx_ups_norm_ref
      ON unified_payment_submissions(normalized_reference);

    CREATE INDEX IF NOT EXISTS idx_ups_customer
      ON unified_payment_submissions(customer_username, submitted_at DESC);

    CREATE INDEX IF NOT EXISTS idx_ups_school
      ON unified_payment_submissions(school_id, submitted_at DESC);

    CREATE INDEX IF NOT EXISTS idx_ups_status
      ON unified_payment_submissions(status, submitted_at DESC);

    CREATE INDEX IF NOT EXISTS idx_ups_receipt_hash
      ON unified_payment_submissions(receipt_sha256);

    CREATE TABLE IF NOT EXISTS unified_payment_receipts (
      id TEXT PRIMARY KEY,
      payment_id TEXT NOT NULL,
      owner_username TEXT NOT NULL,
      original_filename TEXT NOT NULL,
      stored_filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      sha256 TEXT NOT NULL,
      file_blob BLOB,
      uploaded_at TEXT NOT NULL,
      FOREIGN KEY (payment_id) REFERENCES unified_payment_submissions(id)
    );

    CREATE TABLE IF NOT EXISTS unified_payment_audit_log (
      id TEXT PRIMARY KEY,
      payment_id TEXT NOT NULL,
      admin_id TEXT,
      admin_username TEXT NOT NULL,
      admin_role TEXT NOT NULL,
      action TEXT NOT NULL,
      customer_user_id TEXT,
      customer_username TEXT NOT NULL,
      account_type TEXT NOT NULL,
      subscription_id TEXT,
      transaction_reference TEXT,
      previous_payment_status TEXT,
      new_payment_status TEXT,
      previous_subscription_status TEXT,
      new_subscription_status TEXT,
      reason TEXT NOT NULL DEFAULT '',
      ip_address TEXT NOT NULL DEFAULT '',
      details_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_upal_payment
      ON unified_payment_audit_log(payment_id, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_upal_time
      ON unified_payment_audit_log(created_at DESC);
  `);

  _schemaReady = true;
  return db;
}

function appendPaymentAudit(tx, entry) {
  tx.prepare(`
    INSERT INTO unified_payment_audit_log (
      id, payment_id, admin_id, admin_username, admin_role, action,
      customer_user_id, customer_username, account_type, subscription_id,
      transaction_reference, previous_payment_status, new_payment_status,
      previous_subscription_status, new_subscription_status, reason, ip_address,
      details_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    uid('upa'),
    String(entry.paymentId || ''),
    entry.adminId ? String(entry.adminId) : null,
    String(entry.adminUsername || 'system'),
    String(entry.adminRole || 'system'),
    String(entry.action || 'event'),
    entry.customerUserId ? String(entry.customerUserId) : null,
    String(entry.customerUsername || ''),
    String(entry.accountType || 'independent_learner'),
    entry.subscriptionId ? String(entry.subscriptionId) : null,
    entry.transactionReference ? String(entry.transactionReference) : null,
    entry.previousPaymentStatus || null,
    entry.newPaymentStatus || null,
    entry.previousSubscriptionStatus || null,
    entry.newSubscriptionStatus || null,
    String(entry.reason || '').slice(0, 500),
    String(entry.ipAddress || '').slice(0, 64),
    JSON.stringify(entry.details || {}),
    new Date().toISOString()
  );
}

function formatSubmissionRow(r) {
  if (!r) return null;
  let flags = [];
  try { flags = JSON.parse(r.fraud_flags_json || '[]'); } catch (_e) {}
  const statusLabels = {
    pending_verification: 'Pending Verification',
    under_review: 'Under Review',
    approved: 'Approved',
    rejected: 'Rejected'
  };
  return {
    id: r.id,
    accountType: r.account_type,
    accountTypeLabel: r.account_type === 'headteacher' ? 'Head Teacher (School)' : 'Independent Learner',
    customerUserId: r.customer_user_id,
    customerUsername: r.customer_username,
    customerName: r.customer_name,
    customerEmail: r.customer_email,
    schoolId: r.school_id || null,
    schoolName: r.school_name || '',
    subscriptionId: r.subscription_id,
    billingPeriodKey: r.billing_period_key,
    planId: r.plan_id,
    planName: r.plan_name,
    expectedAmount: Number(r.expected_amount),
    expectedAmountFormatted: formatAmount(r.expected_amount, r.currency),
    submittedAmount: Number(r.submitted_amount),
    submittedAmountFormatted: formatAmount(r.submitted_amount, r.currency),
    verifiedReceivedAmount: r.verified_received_amount !== null && r.verified_received_amount !== undefined ? Number(r.verified_received_amount) : null,
    verifiedReceivedFormatted: r.verified_received_amount !== null && r.verified_received_amount !== undefined ? formatAmount(r.verified_received_amount, r.currency) : null,
    verifiedAmount: r.verified_received_amount !== null && r.verified_received_amount !== undefined ? Number(r.verified_received_amount) : Number(r.submitted_amount),
    verifiedAmountFormatted: formatAmount(r.verified_received_amount !== null && r.verified_received_amount !== undefined ? r.verified_received_amount : r.submitted_amount, r.currency),
    currency: r.currency,
    paymentMethod: r.payment_method,
    paymentNumber: r.payment_number,
    paymentRecipient: r.payment_recipient,
    submittedReferenceRaw: r.submitted_reference_raw,
    transactionReference: r.submitted_reference_raw,
    normalizedReference: r.normalized_reference,
    paymentDate: r.payment_date,
    payerName: r.payer_name,
    notes: r.notes,
    hasReceipt: Boolean(r.receipt_file_id),
    receiptFileId: r.receipt_file_id || null,
    receiptFilename: r.receipt_filename || null,
    receiptMime: r.receipt_mime || null,
    receiptMimeType: r.receipt_mime || null,
    receiptSizeBytes: r.receipt_size_bytes || null,
    receiptSha256: r.receipt_sha256 || null,
    status: r.status,
    statusLabel: statusLabels[r.status] || r.status,
    fraudFlags: flags,
    flags,
    isFlagged: flags.length > 0,
    flagDetails: r.review_reason || '',
    isDuplicateReference: Boolean(r.is_duplicate_reference),
    amountMismatch: Boolean(r.amount_mismatch),
    resubmissionOfId: r.resubmission_of_id || null,
    reviewReason: r.review_reason || '',
    reviewNote: r.review_reason || r.decision_notes || '',
    rejectionReason: r.status === 'rejected' ? (r.review_reason || r.decision_notes || '') : '',
    decisionNotes: r.decision_notes || '',
    reviewedById: r.reviewed_by_id || null,
    reviewedByUsername: r.reviewed_by_username || null,
    reviewedByName: r.reviewed_by_name || null,
    reviewedAt: r.reviewed_at || null,
    reviewedAtEat: r.reviewed_at ? formatEatDateTime(r.reviewed_at) : null,
    periodStartAt: r.period_start_at || null,
    periodEndAt: r.period_end_at || null,
    periodEndEat: r.period_end_at ? formatEatDateTime(r.period_end_at) : null,
    nextPaymentDueAt: r.next_payment_due_at || null,
    nextPaymentDueEat: r.next_payment_due_at ? formatEatDateTime(r.next_payment_due_at) : null,
    submittedAt: r.submitted_at,
    submittedAtEat: formatEatDateTime(r.submitted_at),
    updatedAt: r.updated_at
  };
}

// =============================================================================
// 1. AUTHORITATIVE 9-STATE ACCOUNT SUBSCRIPTION & ENTITLEMENT EVALUATOR
// =============================================================================

function getIndependentAccountBillingState(user, nowOrOpts = Date.now()) {
  const nowMs = (typeof nowOrOpts === 'object' && nowOrOpts !== null) ? (Number(nowOrOpts.nowMs) || Date.now()) : (Number(nowOrOpts) || Date.now());
  const db = initUnifiedPaymentSchema();
  if (!user || !user.username) return null;
  const uname = String(user.username).trim().toLowerCase();
  const plan = platformConfig.PLANS.independent_learning; // Strictly $5.00 USD / month

  const subRow = assessmentDb.getUserSubscription(uname);
  const latestUnified = db.prepare(`
    SELECT * FROM unified_payment_submissions
    WHERE account_type = 'independent_learner' AND LOWER(customer_username) = ?
    ORDER BY submitted_at DESC LIMIT 1
  `).get(uname);
  const pendingUnified = db.prepare(`
    SELECT * FROM unified_payment_submissions
    WHERE account_type = 'independent_learner' AND LOWER(customer_username) = ?
      AND status IN ('pending_verification', 'under_review')
    ORDER BY submitted_at DESC LIMIT 1
  `).get(uname);
  const latestApproved = db.prepare(`
    SELECT * FROM unified_payment_submissions
    WHERE account_type = 'independent_learner' AND LOWER(customer_username) = ?
      AND status = 'approved'
    ORDER BY reviewed_at DESC LIMIT 1
  `).get(uname);

  const rawTrialSt = String(subRow?.trial_status || user.trial?.status || '').toLowerCase();
  const rawSubSt = String(subRow?.subscription_status || user.subscription?.status || 'trial').toLowerCase();
  const trialStartIso = subRow?.trial_started_at || user.trial?.startDate || user.createdAt || new Date(nowMs).toISOString();
  const trialExpIso = subRow?.trial_expires_at || user.trial?.endDate || new Date(Date.parse(trialStartIso) + platformConfig.TRIAL_DURATION_MS).toISOString();
  const trialExpMs = Date.parse(trialExpIso) || 0;
  const paidEndIso = latestApproved?.period_end_at || subRow?.current_period_end || user.subscription?.currentPeriodEnd || null;
  const paidEndMs = paidEndIso ? Date.parse(paidEndIso) : 0;

  const isTrialValid = Boolean(trialExpMs && nowMs < trialExpMs && rawTrialSt !== 'expired' && rawTrialSt !== 'cancelled');
  const hasVerifiedPaid = Boolean(latestApproved || (rawSubSt === 'active_paid' && paidEndMs > nowMs));
  const isPaidValid = Boolean(hasVerifiedPaid && paidEndMs && nowMs < paidEndMs);

  let accountStatus = ACCOUNT_STATUSES.TRIALING;
  if (rawTrialSt === 'cancelled' || rawSubSt === 'cancelled') {
    accountStatus = ACCOUNT_STATUSES.CANCELLED;
  } else if (isPaidValid) {
    accountStatus = ACCOUNT_STATUSES.ACTIVE;
  } else if (pendingUnified && !isTrialValid) {
    accountStatus = pendingUnified.status === 'under_review'
      ? ACCOUNT_STATUSES.UNDER_REVIEW
      : ACCOUNT_STATUSES.PENDING_VERIFICATION;
  } else if (isTrialValid) {
    accountStatus = ACCOUNT_STATUSES.TRIALING;
  } else if (hasVerifiedPaid && paidEndMs && nowMs >= paidEndMs) {
    accountStatus = ACCOUNT_STATUSES.FROZEN;
  } else {
    // Trial expired & no verified paid period -> FROZEN (Payment Due)
    accountStatus = ACCOUNT_STATUSES.FROZEN;
  }

  const isEntitled = (accountStatus === ACCOUNT_STATUSES.TRIALING) || (accountStatus === ACCOUNT_STATUSES.ACTIVE);
  const isFrozen = !isEntitled;
  const paymentDue = isFrozen || (accountStatus === ACCOUNT_STATUSES.TRIALING && (trialExpMs - nowMs) <= 24 * 3600000);

  const remainingMs = accountStatus === ACCOUNT_STATUSES.ACTIVE
    ? Math.max(0, paidEndMs - nowMs)
    : Math.max(0, trialExpMs - nowMs);
  const daysRemaining = Math.ceil(remainingMs / 86400000);

  return {
    accountType: 'independent_learner',
    accountTypeLabel: 'Independent Learner',
    customerUserId: user.id || uname,
    customerUsername: uname,
    customerName: user.displayName || uname,
    customerEmail: user.email || '',
    subscriptionId: `sub_ind_${uname}`,
    planId: plan.id,
    planName: plan.name,
    amountDue: plan.amountUsd, // Strictly $5.00 USD
    amountDueFormatted: plan.priceUsdFormatted,
    priceFormatted: plan.priceFormatted,
    currency: 'USD',
    billingPeriodDays: 30,
    billingPeriodLabel: 'Monthly (30 Days)',
    billingPeriodKey: new Date(nowMs).toISOString().slice(0, 7),
    accountStatus,
    isEntitled,
    hasAccess: isEntitled,
    isFrozen,
    paymentDue,
    trialStartedAt: trialStartIso,
    trialExpiresAt: trialExpIso,
    trialExpiresAtEat: formatEatDateTime(trialExpIso),
    currentPeriodEnd: paidEndIso,
    currentPeriodEndEat: paidEndIso ? formatEatDateTime(paidEndIso) : null,
    paidPeriodEndAt: paidEndIso,
    paidPeriodEndEat: paidEndIso ? formatEatDateTime(paidEndIso) : null,
    nextPaymentDueAt: isPaidValid ? paidEndIso : trialExpIso,
    nextPaymentDueEat: formatEatDateTime(isPaidValid ? paidEndIso : trialExpIso),
    daysRemaining,
    paymentDetails: paymentDue ? POCHI_DETAILS : null,
    latestSubmission: formatSubmissionRow(latestUnified),
    pendingSubmission: formatSubmissionRow(pendingUnified),
    payments: listCustomerPaymentHistory(uname, 'independent_learner')
  };
}

function getHeadTeacherAccountBillingState(schoolId, user = null, nowOrOpts = Date.now()) {
  const nowMs = (typeof nowOrOpts === 'object' && nowOrOpts !== null) ? (Number(nowOrOpts.nowMs) || Date.now()) : (Number(nowOrOpts) || Date.now());
  const db = initUnifiedPaymentSchema();
  const summary = schoolPaymentService.getSchoolSubscriptionSummary(schoolId, nowMs);
  if (!summary) return null;

  const latestUnified = db.prepare(`
    SELECT * FROM unified_payment_submissions
    WHERE account_type = 'headteacher' AND school_id = ?
    ORDER BY submitted_at DESC LIMIT 1
  `).get(schoolId);
  const pendingUnified = db.prepare(`
    SELECT * FROM unified_payment_submissions
    WHERE account_type = 'headteacher' AND school_id = ?
      AND status IN ('pending_verification', 'under_review')
    ORDER BY submitted_at DESC LIMIT 1
  `).get(schoolId);

  const lc = summary.subscription.lifecycleStatus;
  let accountStatus = ACCOUNT_STATUSES.TRIALING;
  if (lc === 'active') accountStatus = ACCOUNT_STATUSES.ACTIVE;
  else if (lc === 'trial_active') accountStatus = ACCOUNT_STATUSES.TRIALING;
  else if (pendingUnified && pendingUnified.status === 'under_review') accountStatus = ACCOUNT_STATUSES.UNDER_REVIEW;
  else if (lc === 'payment_pending' || pendingUnified) accountStatus = ACCOUNT_STATUSES.PENDING_VERIFICATION;
  else if (lc === 'cancelled') accountStatus = ACCOUNT_STATUSES.CANCELLED;
  else if (lc === 'suspended' || lc === 'trial_expired' || lc === 'expired' || lc === 'payment_rejected' || lc === 'payment_failed') {
    accountStatus = ACCOUNT_STATUSES.FROZEN;
  }

  const isEntitled = Boolean(summary.subscription.isActive);
  const isFrozen = !isEntitled;
  const paymentDue = isFrozen || (accountStatus === ACCOUNT_STATUSES.TRIALING && Number(summary.subscription.daysRemaining || 0) <= 1);
  const termKey = `${new Date(nowMs).getFullYear()}-T${Math.ceil((new Date(nowMs).getMonth() + 1) / 4)}`;

  return {
    accountType: 'headteacher',
    accountTypeLabel: 'Head Teacher (School)',
    customerUserId: summary.school.headteacherUserId || user?.id || summary.school.headteacherUsername,
    customerUsername: summary.school.headteacherUsername || user?.username || '',
    customerName: summary.school.headteacherName || user?.displayName || 'Head Teacher',
    customerEmail: summary.school.headteacherEmail || user?.email || '',
    schoolId: summary.school.id,
    schoolName: summary.school.name,
    subscriptionId: `sub_sch_${summary.school.id}`,
    planId: summary.school.packageTier || 'starter',
    planName: `${summary.subscription.packageName} School Package (${summary.school.purchasedCapacity} places)`,
    amountDue: Number(summary.subscription.priceKsh),
    amountDueFormatted: summary.subscription.priceFormatted,
    priceFormatted: summary.subscription.pricePerTermFormatted,
    currency: 'KES',
    billingPeriodDays: Number(summary.subscription.billingPeriodDays || 90),
    billingPeriodLabel: summary.subscription.billingPeriodLabel || 'Academic Term (90 Days)',
    billingPeriodKey: termKey,
    accountStatus,
    isEntitled,
    hasAccess: isEntitled,
    isFrozen,
    paymentDue,
    trialStartedAt: summary.school.trialStartedAt,
    trialExpiresAt: summary.school.trialExpiresAt,
    trialExpiresAtEat: summary.subscription.trialExpiresAtEat,
    currentPeriodEnd: summary.school.currentPeriodEnd,
    currentPeriodEndEat: summary.subscription.currentPeriodEndEat,
    nextPaymentDueAt: summary.school.currentPeriodEnd || summary.school.trialExpiresAt,
    nextPaymentDueEat: formatEatDateTime(summary.school.currentPeriodEnd || summary.school.trialExpiresAt),
    daysRemaining: Number(summary.subscription.daysRemaining || 0),
    paymentDetails: paymentDue ? POCHI_DETAILS : null,
    latestSubmission: formatSubmissionRow(latestUnified),
    pendingSubmission: formatSubmissionRow(pendingUnified),
    payments: listCustomerPaymentHistory(summary.school.headteacherUsername || user?.username || '', 'headteacher'),
    schoolSummary: summary
  };
}

function assertIndependentActiveEntitlement(user, opts = {}) {
  if (!user || !user.username) return { allowed: true };
  const roleNorm = String(user.role || '').toLowerCase();
  if (roleNorm !== 'independent' && roleNorm !== 'independent_learner') return { allowed: true };
  const state = getIndependentAccountBillingState(user, opts);
  if (!state || state.isEntitled) return { allowed: true, accountStatus: state?.accountStatus || ACCOUNT_STATUSES.ACTIVE, state };
  return {
    allowed: false,
    statusCode: 402,
    code: 'SUBSCRIPTION_FROZEN_PAYMENT_REQUIRED',
    accountStatus: state.accountStatus,
    redirectTo: '/independent#subscription',
    amountDue: state.amountDue,
    currency: state.currency,
    paymentDetails: POCHI_DETAILS,
    error: state.accountStatus === ACCOUNT_STATUSES.PENDING_VERIFICATION
      ? 'Your Pochi La Biashara payment submission is pending administrator verification. Your learning history is safely preserved and full access will unlock once verified.'
      : state.accountStatus === ACCOUNT_STATUSES.UNDER_REVIEW
        ? 'Your payment submission is currently under administrator review. Your account remains preserved and will reactivate once verification completes.'
        : `Your 3-day free trial has ended and paid features are paused. Submit your ${state.amountDueFormatted} USD Pochi La Biashara payment (0721142125 — Collins Malaba) in Subscription & Billing to reactivate.`
  };
}

// =============================================================================
// 2. PRIVATE RECEIPT UPLOAD VALIDATION & SECURE STORAGE
// =============================================================================

function validateAndStoreReceipt(receiptPayload, ownerUsername, paymentId) {
  if (!receiptPayload || !receiptPayload.base64Data) return { provided: false };

  const rawFilename = String(receiptPayload.filename || 'receipt').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  const declaredMime = String(receiptPayload.mimeType || '').trim().toLowerCase();

  // Strip optional data URI prefix
  const b64 = String(receiptPayload.base64Data).replace(/^data:[^;]+;base64,/i, '').trim();
  if (!b64 || b64.length > Math.ceil(MAX_RECEIPT_BYTES * 1.4)) {
    return { provided: true, valid: false, statusCode: 400, error: 'Receipt file exceeds maximum allowed size of 5 MB.' };
  }

  let buf;
  try {
    buf = Buffer.from(b64, 'base64');
  } catch (_e) {
    return { provided: true, valid: false, statusCode: 400, error: 'Invalid receipt upload encoding.' };
  }
  if (!buf || buf.length < 16 || buf.length > MAX_RECEIPT_BYTES) {
    return { provided: true, valid: false, statusCode: 400, error: 'Receipt file must be between 16 bytes and 5 MB.' };
  }

  // Verify actual magic bytes — NEVER trust file extension or declared MIME alone!
  const detectedMime = detectMagicMime(buf);
  if (!detectedMime || !ALLOWED_RECEIPT_MIMES.has(detectedMime)) {
    return {
      provided: true,
      valid: false,
      statusCode: 400,
      code: 'INVALID_RECEIPT_FILE_TYPE',
      error: 'Only verified PNG, JPEG, WebP images or PDF documents are permitted for payment receipts.'
    };
  }
  if (declaredMime && declaredMime !== detectedMime && !(declaredMime === 'image/jpg' && detectedMime === 'image/jpeg')) {
    return {
      provided: true,
      valid: false,
      statusCode: 400,
      code: 'RECEIPT_MIME_MISMATCH',
      error: 'Uploaded file contents do not match its declared file type.'
    };
  }

  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const receiptId = uid('rcpt');
  const ext = ALLOWED_RECEIPT_MIMES.get(detectedMime);
  const storedFilename = `${receiptId}${ext}`;

  try {
    fs.mkdirSync(PRIVATE_RECEIPTS_DIR, { recursive: true });
    fs.writeFileSync(path.join(PRIVATE_RECEIPTS_DIR, storedFilename), buf);
  } catch (_diskErr) {
    // Fallback strictly to SQLite BLOB storage if disk is read-only
  }

  return {
    provided: true,
    valid: true,
    receiptId,
    originalFilename: rawFilename,
    storedFilename,
    mimeType: detectedMime,
    sizeBytes: buf.length,
    sha256,
    fileBuffer: buf,
    paymentId,
    ownerUsername
  };
}

function getPrivateReceiptFile(paymentId, requester) {
  const db = initUnifiedPaymentSchema();
  const pay = db.prepare('SELECT * FROM unified_payment_submissions WHERE id = ?').get(String(paymentId || '').trim());
  if (!pay || !pay.receipt_file_id) {
    return { success: false, statusCode: 404, error: 'Receipt not found.' };
  }
  const isSuperAdmin = Boolean(requester && (requester.isSuperAdmin === true || requester.role === 'super_admin'));
  const isOwner = Boolean(requester && String(requester.username || '').toLowerCase() === String(pay.customer_username || '').toLowerCase());
  if (!isSuperAdmin && !isOwner) {
    return { success: false, statusCode: 403, error: 'Forbidden. You are not authorised to view this private receipt.' };
  }
  const rec = db.prepare('SELECT * FROM unified_payment_receipts WHERE id = ?').get(pay.receipt_file_id);
  if (!rec) return { success: false, statusCode: 404, error: 'Receipt metadata missing.' };
  const fullPath = path.join(PRIVATE_RECEIPTS_DIR, path.basename(rec.stored_filename));
  let buf = null;
  if (fs.existsSync(fullPath)) {
    buf = fs.readFileSync(fullPath);
  } else if (rec.file_blob) {
    buf = Buffer.isBuffer(rec.file_blob) ? rec.file_blob : Buffer.from(rec.file_blob);
  }
  if (!buf || buf.length === 0) return { success: false, statusCode: 404, error: 'Receipt file not found on storage.' };
  return {
    success: true,
    buffer: buf,
    mimeType: rec.mime_type,
    filename: rec.original_filename,
    originalFilename: rec.original_filename,
    sizeBytes: buf.length
  };
}

// =============================================================================
// 3. UNIFIED PAYMENT CLAIM SUBMISSION (HEAD TEACHER & INDEPENDENT LEARNER)
// =============================================================================

function submitUnifiedPaymentClaim(billingStateOrOpts, payloadArg = {}, actorArg = {}, ipArg = '') {
  const db = initUnifiedPaymentSchema();
  let billingState = billingStateOrOpts;
  let payload = payloadArg;
  let actor = actorArg;
  let ipAddress = ipArg;

  // Support unified options call: { accountType, user, schoolId, payload, ipAddress }
  if (billingStateOrOpts && !billingStateOrOpts.subscriptionId && billingStateOrOpts.accountType) {
    const opts = billingStateOrOpts;
    payload = opts.payload || {};
    ipAddress = opts.ipAddress || '';
    actor = {
      userId: opts.user?.id || opts.user?.username || '',
      username: opts.user?.username || '',
      role: opts.accountType
    };
    billingState = opts.accountType === 'headteacher'
      ? getHeadTeacherAccountBillingState(opts.schoolId, opts.user)
      : getIndependentAccountBillingState(opts.user);
  }
  if (!billingState) {
    return { success: false, statusCode: 404, error: 'Subscription billing context not found.' };
  }

  // Reject confidential payment credentials (M-Pesa PIN, OTP, CVV, Card PAN)
  for (const k of Object.keys(payload || {})) {
    const cleanK = String(k).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (FORBIDDEN_SECRET_FIELDS.includes(cleanK) && String(payload[k] ?? '').trim() !== '') {
      return {
        success: false,
        statusCode: 400,
        code: 'FORBIDDEN_PAYMENT_CREDENTIAL',
        error: 'Never enter M-Pesa PINs, OTPs, passwords, or card numbers. Submit only your Pochi La Biashara transaction reference.'
      };
    }
  }

  if (payload.accuracyConfirmed === false) {
    return { success: false, statusCode: 400, error: 'Please confirm that the submitted payment details are accurate.' };
  }

  const rawRef = String(payload.transactionReference || payload.reference || '').trim();
  const normRef = normalizeReference(rawRef);
  if (normRef.length < 5 || normRef.length > 40) {
    return { success: false, statusCode: 400, error: 'Enter a valid Pochi La Biashara transaction reference (5–40 alphanumeric characters).' };
  }

  const paymentDate = String(payload.paymentDate || new Date().toISOString().slice(0, 10)).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) {
    return { success: false, statusCode: 400, error: 'Payment date must use YYYY-MM-DD format.' };
  }
  const dateMs = Date.parse(paymentDate + 'T00:00:00Z');
  if (Number.isNaN(dateMs) || dateMs > Date.now() + 86400000) {
    return { success: false, statusCode: 400, error: 'Payment date cannot be in the future.' };
  }

  const submittedAmount = Number(payload.amountPaid ?? payload.submittedAmount ?? payload.amount);
  if (!Number.isFinite(submittedAmount) || submittedAmount <= 0 || submittedAmount > 10000000) {
    return { success: false, statusCode: 400, error: 'Enter a valid positive payment amount.' };
  }

  const payerName = String(payload.payerName || billingState.customerName || '').trim().slice(0, 120);
  const notes = String(payload.notes || '').trim().slice(0, 500);
  const expectedAmount = Number(billingState.amountDue);
  const currency = billingState.currency;

  // Check if customer already has an open pending/under_review claim for this same billing period
  const existingOpenForCustomer = db.prepare(`
    SELECT id, submitted_reference_raw, status FROM unified_payment_submissions
    WHERE LOWER(customer_username) = LOWER(?) AND subscription_id = ?
      AND status IN ('pending_verification', 'under_review')
    LIMIT 1
  `).get(billingState.customerUsername, billingState.subscriptionId);

  if (existingOpenForCustomer) {
    return {
      success: false,
      statusCode: 409,
      code: 'DUPLICATE_OPEN_SUBMISSION',
      existingPaymentId: existingOpenForCustomer.id,
      error: `You already have an active payment submission (${existingOpenForCustomer.submitted_reference_raw}) currently marked ${existingOpenForCustomer.status.replace(/_/g, ' ')}. Please wait for administrator review before submitting again.`
    };
  }

  // Check if this normalized reference was ALREADY APPROVED for THIS SAME user (block immediately!)
  // If another account submits an already-approved reference, flag DUPLICATE_REFERENCE -> under_review for fraud audit,
  // while approval remains 100% hard-blocked (409) by both explicit check and SQLite partial UNIQUE index!
  const alreadyApprovedRef = db.prepare(`
    SELECT id, customer_username, subscription_id FROM unified_payment_submissions
    WHERE normalized_reference = ? AND status = 'approved'
    LIMIT 1
  `).get(normRef);
  if (alreadyApprovedRef && String(alreadyApprovedRef.customer_username || '').toLowerCase() === String(billingState.customerUsername || '').toLowerCase()) {
    return {
      success: false,
      statusCode: 409,
      code: 'DUPLICATE_APPROVED_REFERENCE',
      error: 'This transaction reference has already been verified and allocated to your subscription. It cannot be reused.'
    };
  }

  // Check duplicate reference across pending/under_review/other claims (flag for investigation!)
  const otherRefHits = db.prepare(`
    SELECT id, customer_username, status FROM unified_payment_submissions
    WHERE normalized_reference = ?
  `).all(normRef);
  const isDuplicateRef = otherRefHits.length > 0;

  // Check exact amount reconciliation (tolerance 0.01 for USD, 0 for KES)
  const tolerance = currency === 'USD' ? 0.01 : 0;
  const amountMismatch = Math.abs(submittedAmount - expectedAmount) > tolerance;

  const paymentId = uid('pay');
  const receiptRes = validateAndStoreReceipt(payload.receipt, billingState.customerUsername, paymentId);
  if (receiptRes.provided && !receiptRes.valid) {
    return { success: false, statusCode: receiptRes.statusCode || 400, code: receiptRes.code, error: receiptRes.error };
  }

  // Check duplicate receipt upload SHA-256 across all submissions
  let isDuplicateReceipt = false;
  if (receiptRes.provided && receiptRes.sha256) {
    const dupRcpt = db.prepare(`SELECT id FROM unified_payment_submissions WHERE receipt_sha256 = ? LIMIT 1`).get(receiptRes.sha256);
    isDuplicateReceipt = Boolean(dupRcpt);
  }

  const fraudFlags = [];
  if (isDuplicateRef) fraudFlags.push('DUPLICATE_REFERENCE');
  if (amountMismatch) fraudFlags.push('AMOUNT_MISMATCH');
  if (isDuplicateReceipt) fraudFlags.push('DUPLICATE_RECEIPT');

  // Automatic investigation routing: mismatches or duplicate refs/receipts start in UNDER_REVIEW!
  const initialStatus = fraudFlags.length > 0 ? 'under_review' : 'pending_verification';
  const reviewReason = fraudFlags.length > 0
    ? `Automatically flagged for administrator review: ${fraudFlags.join(', ')}`
    : '';

  // Link to previous rejected submission if this is a resubmission
  const prevRejected = db.prepare(`
    SELECT id FROM unified_payment_submissions
    WHERE LOWER(customer_username) = LOWER(?) AND subscription_id = ? AND status = 'rejected'
    ORDER BY submitted_at DESC LIMIT 1
  `).get(billingState.customerUsername, billingState.subscriptionId);

  const nowIso = new Date().toISOString();
  const prevSubStatus = billingState.accountStatus;
  const nextSubStatus = billingState.isEntitled
    ? prevSubStatus
    : (initialStatus === 'under_review' ? ACCOUNT_STATUSES.UNDER_REVIEW : ACCOUNT_STATUSES.PENDING_VERIFICATION);

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      INSERT INTO unified_payment_submissions (
        id, account_type, customer_user_id, customer_username, customer_name, customer_email,
        school_id, school_name, subscription_id, billing_period_key, plan_id, plan_name,
        expected_amount, submitted_amount, verified_received_amount, currency,
        payment_method, payment_number, payment_recipient,
        submitted_reference_raw, normalized_reference, payment_date, payer_name, notes,
        receipt_file_id, receipt_filename, receipt_mime, receipt_size_bytes, receipt_sha256,
        status, fraud_flags_json, is_duplicate_reference, amount_mismatch,
        resubmission_of_id, review_reason, submitted_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      paymentId,
      billingState.accountType,
      String(billingState.customerUserId),
      String(billingState.customerUsername).toLowerCase(),
      billingState.customerName,
      billingState.customerEmail || '',
      billingState.schoolId || null,
      billingState.schoolName || '',
      billingState.subscriptionId,
      billingState.billingPeriodKey,
      billingState.planId,
      billingState.planName,
      expectedAmount,
      submittedAmount,
      currency,
      POCHI_DETAILS.paymentMethod,
      POCHI_DETAILS.paymentNumber,
      POCHI_DETAILS.accountRecipient,
      rawRef,
      normRef,
      paymentDate,
      payerName,
      notes,
      receiptRes.provided ? receiptRes.receiptId : null,
      receiptRes.provided ? receiptRes.originalFilename : null,
      receiptRes.provided ? receiptRes.mimeType : null,
      receiptRes.provided ? receiptRes.sizeBytes : null,
      receiptRes.provided ? receiptRes.sha256 : null,
      initialStatus,
      JSON.stringify(fraudFlags),
      isDuplicateRef ? 1 : 0,
      amountMismatch ? 1 : 0,
      prevRejected ? prevRejected.id : null,
      reviewReason,
      nowIso,
      nowIso
    );

    if (receiptRes.provided) {
      tx.prepare(`
        INSERT INTO unified_payment_receipts (
          id, payment_id, owner_username, original_filename, stored_filename, mime_type, size_bytes, sha256, file_blob, uploaded_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        receiptRes.receiptId,
        paymentId,
        String(billingState.customerUsername).toLowerCase(),
        receiptRes.originalFilename,
        receiptRes.storedFilename,
        receiptRes.mimeType,
        receiptRes.sizeBytes,
        receiptRes.sha256,
        receiptRes.fileBuffer || null,
        nowIso
      );
    }

    // Mirror Head Teacher claims into legacy school_manual_payments so existing dashboards stay 100% synced
    if (billingState.accountType === 'headteacher' && billingState.schoolId) {
      tx.prepare(`
        INSERT INTO school_manual_payments (
          id, school_id, school_name, headteacher_user_id, headteacher_username, headteacher_name,
          payment_method, payment_number, account_recipient,
          transaction_reference, transaction_reference_norm, payment_date, amount_paid_ksh, expected_amount_ksh,
          package_tier, package_name, purchased_capacity, billing_period_days, billing_period_label,
          payer_name, notes, status, submitted_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_verification', ?, ?)
      `).run(
        paymentId,
        billingState.schoolId,
        billingState.schoolName || '',
        String(billingState.customerUserId),
        String(billingState.customerUsername).toLowerCase(),
        billingState.customerName,
        POCHI_DETAILS.paymentMethod,
        POCHI_DETAILS.paymentNumber,
        POCHI_DETAILS.accountRecipient,
        rawRef,
        normRef,
        paymentDate,
        Math.round(submittedAmount),
        Math.round(expectedAmount),
        billingState.planId,
        billingState.schoolSummary?.subscription?.packageName || billingState.planName,
        Number(billingState.schoolSummary?.school?.purchasedCapacity || 0),
        billingState.billingPeriodDays,
        billingState.billingPeriodLabel,
        payerName,
        notes,
        nowIso,
        nowIso
      );
      if (billingState.isFrozen) {
        tx.prepare(`UPDATE schools SET subscription_status = 'payment_pending', updated_at = ? WHERE id = ?`).run(nowIso, billingState.schoolId);
      }
    }

    appendPaymentAudit(tx, {
      paymentId,
      adminId: actor.userId || billingState.customerUserId,
      adminUsername: actor.username || billingState.customerUsername,
      adminRole: actor.role || billingState.accountType,
      action: fraudFlags.length > 0 ? 'payment.submitted_flagged_under_review' : 'payment.submitted_pending',
      customerUserId: billingState.customerUserId,
      customerUsername: billingState.customerUsername,
      accountType: billingState.accountType,
      subscriptionId: billingState.subscriptionId,
      transactionReference: rawRef,
      previousPaymentStatus: null,
      newPaymentStatus: initialStatus,
      previousSubscriptionStatus: prevSubStatus,
      newSubscriptionStatus: nextSubStatus,
      reason: reviewReason,
      ipAddress,
      details: { expectedAmount, submittedAmount, currency, fraudFlags, hasReceipt: receiptRes.provided }
    });
  });

  const saved = formatSubmissionRow(db.prepare('SELECT * FROM unified_payment_submissions WHERE id = ?').get(paymentId));
  return {
    success: true,
    payment: saved,
    flaggedForReview: fraudFlags.length > 0,
    message: fraudFlags.length > 0
      ? `Payment claim ${rawRef} submitted and routed to Under Review for administrator verification (${fraudFlags.join(', ')}). Your account will activate only after actual receipt is confirmed.`
      : `Payment claim ${rawRef} submitted and marked Pending Verification. An administrator will verify actual Pochi La Biashara receipt before activating your subscription.`
  };
}

// =============================================================================
// 4. ATOMIC ADMINISTRATOR PAYMENT VERIFICATION: APPROVE / UNDER REVIEW / REJECT
// =============================================================================

function approveUnifiedPayment(paymentId, opts = {}, adminActor = {}, { loadDb, saveDb, ipAddress = '' } = {}) {
  const {
    confirmed = false,
    verifiedReceivedAmount = opts.verifiedAmount ?? null,
    notes = '',
    allowAmountOverride = Boolean(opts.allowAmountOverride || opts.overrideMismatch),
    _simulateDbFailureAfterMark = false
  } = opts || {};
  const db = initUnifiedPaymentSchema();
  if (!adminActor || adminActor.role !== 'super_admin') {
    return { success: false, statusCode: 403, code: 'SUPER_ADMIN_REQUIRED', error: 'Forbidden. Only an authorised Torch Grab Super Admin may approve payments.' };
  }
  if (confirmed !== true) {
    return { success: false, statusCode: 400, code: 'CONFIRMATION_REQUIRED', error: 'Explicit verification confirmation is required before approving a payment.' };
  }

  const pId = String(paymentId || '').trim();
  const nowIso = new Date().toISOString();
  let committedPayment = null;
  let updatedPeriodEnd = null;
  let prevSubStatus = null;

  try {
    assessmentDb.runTransaction((tx) => {
      // 1. Lock & re-fetch inside BEGIN IMMEDIATE transaction (prevents simultaneous dual-admin approval!)
      const row = tx.prepare('SELECT * FROM unified_payment_submissions WHERE id = ?').get(pId);
      if (!row) {
        const err = new Error('Payment submission not found.');
        err.statusCode = 404;
        err.code = 'NOT_FOUND';
        throw err;
      }

      // 2. Prevent self-approval
      if (String(row.customer_username || '').toLowerCase() === String(adminActor.username || '').toLowerCase()) {
        const err = new Error('Administrators cannot approve their own payment submission.');
        err.statusCode = 403;
        err.code = 'SELF_APPROVAL_BLOCKED';
        throw err;
      }

      // 3. Enforce single approval (duplicate approval / simultaneous race protection)
      if (row.status === 'approved') {
        const err = new Error(`Payment ${row.submitted_reference_raw} has already been approved by ${row.reviewed_by_username || 'an administrator'}.`);
        err.statusCode = 409;
        err.code = 'ALREADY_APPROVED';
        throw err;
      }
      if (!['pending_verification', 'under_review'].includes(row.status)) {
        const err = new Error(`Only Pending Verification or Under Review payments can be approved (current status: ${row.status}).`);
        err.statusCode = 409;
        err.code = 'INVALID_STATUS_TRANSITION';
        throw err;
      }

      // 4. Verify normalized reference is not already approved on any other record
      const dupApproved = tx.prepare(`
        SELECT id, customer_username FROM unified_payment_submissions
        WHERE normalized_reference = ? AND status = 'approved' AND id != ?
        LIMIT 1
      `).get(row.normalized_reference, pId);
      if (dupApproved) {
        const err = new Error(`Transaction reference ${row.submitted_reference_raw} is already allocated to payment ${dupApproved.id}.`);
        err.statusCode = 409;
        err.code = 'DUPLICATE_APPROVED_REFERENCE';
        throw err;
      }

      // 5. Verify amount reconciliation (never auto-approve mismatched amount without explicit override + note)
      const receivedAmt = (verifiedReceivedAmount !== null && verifiedReceivedAmount !== undefined && String(verifiedReceivedAmount).trim() !== '')
        ? Number(verifiedReceivedAmount)
        : Number(row.submitted_amount);
      if (!Number.isFinite(receivedAmt) || receivedAmt <= 0) {
        const err = new Error('Verified received amount must be a positive number.');
        err.statusCode = 400;
        err.code = 'INVALID_AMOUNT';
        throw err;
      }
      const tol = row.currency === 'USD' ? 0.01 : 0;
      const differs = Math.abs(receivedAmt - Number(row.expected_amount)) > tol;
      if (differs && !allowAmountOverride) {
        const err = new Error(`Amount mismatch: expected ${formatAmount(row.expected_amount, row.currency)}, received ${formatAmount(receivedAmt, row.currency)}. Route to Under Review or provide explicit override confirmation.`);
        err.statusCode = 400;
        err.code = 'AMOUNT_MISMATCH_BLOCKED';
        throw err;
      }

      // 6. Compute authoritative billing period
      const periodDays = row.account_type === 'headteacher'
        ? Number(schoolPaymentService.getBillingConfig(row.school_id).billingPeriodDays || 90)
        : 30;
      const startMs = Date.now();
      const endMs = startMs + periodDays * 86400000;
      const startIso = new Date(startMs).toISOString();
      const endIso = new Date(endMs).toISOString();
      updatedPeriodEnd = endIso;

      // 7. Update payment submission atomically (WHERE status IN prevents stale races)
      const upd = tx.prepare(`
        UPDATE unified_payment_submissions
        SET status = 'approved',
            verified_received_amount = ?,
            decision_notes = ?,
            reviewed_by_id = ?,
            reviewed_by_username = ?,
            reviewed_by_name = ?,
            reviewed_at = ?,
            period_start_at = ?,
            period_end_at = ?,
            next_payment_due_at = ?,
            updated_at = ?
        WHERE id = ? AND status IN ('pending_verification', 'under_review')
      `).run(
        receivedAmt,
        String(notes || '').trim().slice(0, 500),
        String(adminActor.id || adminActor.username),
        String(adminActor.username),
        String(adminActor.displayName || adminActor.username),
        nowIso,
        startIso,
        endIso,
        endIso,
        nowIso,
        pId
      );
      if (!upd || upd.changes !== 1) {
        const err = new Error('Payment was concurrently processed by another administrator.');
        err.statusCode = 409;
        err.code = 'CONCURRENT_APPROVAL_CONFLICT';
        throw err;
      }

      // Controlled rollback test hook (used strictly in automated DB failure test)
      if (_simulateDbFailureAfterMark === true) {
        throw new Error('SIMULATED_DB_FAILURE_MID_TRANSACTION');
      }

      // 8. Activate the EXACT target subscription & account inside the SAME transaction!
      if (row.account_type === 'headteacher' && row.school_id) {
        const school = tx.prepare('SELECT * FROM schools WHERE id = ?').get(row.school_id);
        if (!school) {
          const err = new Error('Associated school record not found.');
          err.statusCode = 404;
          throw err;
        }
        prevSubStatus = school.subscription_status;

        tx.prepare(`
          UPDATE schools
          SET account_status = 'active',
              subscription_status = 'active',
              current_period_start = ?,
              current_period_end = ?,
              next_renewal_date = ?,
              last_payment_at = ?,
              updated_at = ?
          WHERE id = ?
        `).run(startIso, endIso, endIso, nowIso, nowIso, row.school_id);

        // Sync school_manual_payments & school_subscription_history & school_payment_transactions
        tx.prepare(`
          UPDATE school_manual_payments
          SET status = 'approved',
              amount_paid_ksh = ?,
              reviewed_at = ?,
              reviewed_by_user_id = ?,
              reviewed_by_username = ?,
              reviewed_by_name = ?,
              review_notes = ?,
              period_start_at = ?,
              period_end_at = ?,
              updated_at = ?
          WHERE id = ?
        `).run(
          Math.round(receivedAmt), nowIso, String(adminActor.id || adminActor.username),
          String(adminActor.username), String(adminActor.displayName || adminActor.username),
          String(notes || '').trim(), startIso, endIso, nowIso, pId
        );

        tx.prepare(`
          INSERT OR IGNORE INTO school_payment_transactions (
            id, idempotency_key, school_id, headteacher_user_id, headteacher_username,
            transaction_type, package_tier, package_name, student_capacity,
            amount_ksh, currency, provider, provider_reference, status, receipt_number,
            period_start, period_end, metadata_json, created_at, updated_at, paid_at
          ) VALUES (?, ?, ?, ?, ?, 'school_subscription_pochi', ?, ?, ?, ?, 'KES', 'pochi_la_biashara', ?, 'paid', ?, ?, ?, ?, ?, ?, ?)
        `).run(
          uid('spt'), `upay_${pId}`, row.school_id, row.customer_user_id, row.customer_username,
          school.package_tier, school.package_name, school.purchased_capacity,
          Math.round(receivedAmt), row.submitted_reference_raw, `TG-RCP-${Date.now().toString(36).toUpperCase()}`,
          startIso, endIso, JSON.stringify({ unifiedPaymentId: pId, approvedBy: adminActor.username }),
          nowIso, nowIso, nowIso
        );

        tx.prepare(`
          INSERT INTO school_subscription_history (
            id, school_id, event_type, previous_package_tier, new_package_tier,
            previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
            subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
          ) VALUES (?, ?, 'payment_approved', ?, ?, ?, ?, ?, ?, 'active', ?, 'super_admin', ?, ?, ?)
        `).run(
          uid('ssh'), row.school_id, school.package_tier, school.package_tier,
          school.purchased_capacity, school.purchased_capacity, school.price_ksh, Math.round(receivedAmt),
          String(adminActor.id || adminActor.username),
          `Approved Pochi La Biashara payment ${row.submitted_reference_raw}`,
          JSON.stringify({ unifiedPaymentId: pId, periodEnd: endIso }), nowIso
        );
      } else {
        // Independent Learner atomic subscription activation in SQLite user_subscriptions & payment_transactions
        const curSub = tx.prepare('SELECT * FROM user_subscriptions WHERE LOWER(username) = LOWER(?)').get(row.customer_username);
        prevSubStatus = curSub ? (curSub.subscription_status || curSub.trial_status || 'expired') : 'trial_expired';
        if (curSub) {
          tx.prepare(`
            UPDATE user_subscriptions
            SET subscription_status = 'active_paid',
                plan_name = ?,
                plan_price = ?,
                billing_frequency = 'Monthly',
                current_period_start = ?,
                current_period_end = ?,
                next_billing_date = ?,
                reactivated_at = ?,
                payment_provider = 'pochi_la_biashara',
                updated_at = ?
            WHERE LOWER(username) = LOWER(?)
          `).run(
            platformConfig.PLANS.independent_learning.name,
            platformConfig.PLANS.independent_learning.priceFormatted,
            startIso, endIso, endIso, nowIso, nowIso, row.customer_username
          );
        } else {
          tx.prepare(`
            INSERT INTO user_subscriptions (
              username, user_id, email_normalized, role, plan_name, plan_price,
              billing_frequency, account_created_at, trial_started_at, trial_expires_at,
              trial_status, subscription_status, trial_used,
              current_period_start, current_period_end, next_billing_date,
              payment_provider, updated_at
            ) VALUES (?, ?, ?, 'independent', ?, ?, 'Monthly', ?, ?, ?, 'expired', 'active_paid', 1, ?, ?, ?, 'pochi_la_biashara', ?)
          `).run(
            row.customer_username, row.customer_user_id,
            String(row.customer_email || '').toLowerCase(),
            platformConfig.PLANS.independent_learning.name,
            platformConfig.PLANS.independent_learning.priceFormatted,
            nowIso, nowIso, nowIso, startIso, endIso, endIso, nowIso
          );
        }

        tx.prepare(`
          INSERT OR IGNORE INTO payment_transactions (
            id, idempotency_key, username, user_id, plan_id, provider, provider_payment_intent,
            amount_usd, currency, status, metadata_json, created_at, updated_at
          ) VALUES (?, ?, ?, ?, 'independent_learning', 'pochi_la_biashara', ?, ?, 'USD', 'paid', ?, ?, ?)
        `).run(
          uid('ptx'), `upay_${pId}`, row.customer_username, row.customer_user_id,
          row.submitted_reference_raw, receivedAmt,
          JSON.stringify({ unifiedPaymentId: pId, approvedBy: adminActor.username, periodEnd: endIso }),
          nowIso, nowIso
        );
      }

      // 9. Append immutable payment audit record
      appendPaymentAudit(tx, {
        paymentId: pId,
        adminId: adminActor.id || adminActor.username,
        adminUsername: adminActor.username,
        adminRole: 'super_admin',
        action: 'payment.approved_and_activated',
        customerUserId: row.customer_user_id,
        customerUsername: row.customer_username,
        accountType: row.account_type,
        subscriptionId: row.subscription_id,
        transactionReference: row.submitted_reference_raw,
        previousPaymentStatus: row.status,
        newPaymentStatus: 'approved',
        previousSubscriptionStatus: prevSubStatus,
        newSubscriptionStatus: ACCOUNT_STATUSES.ACTIVE,
        reason: String(notes || 'Actual Pochi La Biashara receipt verified').trim(),
        ipAddress,
        details: { verifiedReceivedAmount: receivedAmt, currency: row.currency, periodStart: startIso, periodEnd: endIso }
      });

      committedPayment = formatSubmissionRow(tx.prepare('SELECT * FROM unified_payment_submissions WHERE id = ?').get(pId));
    });
  } catch (err) {
    if (String(err.message || '').includes('UNIQUE constraint failed')) {
      return {
        success: false,
        statusCode: 409,
        code: 'DUPLICATE_APPROVED_REFERENCE',
        error: 'Transaction reference has already been approved for another subscription.'
      };
    }
    return {
      success: false,
      statusCode: err.statusCode || 500,
      code: err.code || 'APPROVAL_TRANSACTION_FAILED',
      error: err.message || 'Atomic payment approval transaction failed and was safely rolled back.'
    };
  }

  // STRICTLY POST-COMMIT: Mirror Independent Learner activation & verified USD ledger into db.json
  if (committedPayment && committedPayment.accountType === 'independent_learner' && typeof loadDb === 'function' && typeof saveDb === 'function') {
    try {
      const appDb = loadDb();
      const targetKey = Object.keys(appDb.users || {}).find(k => String(k).toLowerCase() === committedPayment.customerUsername.toLowerCase());
      if (targetKey && appDb.users[targetKey]) {
        const u = appDb.users[targetKey];
        u.accountStatus = 'active';
        u.subscriptionStatus = 'active_paid';
        u.subscription = {
          ...(u.subscription || {}),
          status: 'active_paid',
          planId: 'independent_learning',
          planName: platformConfig.PLANS.independent_learning.name,
          amountUsd: platformConfig.PLANS.independent_learning.amountUsd,
          priceFormatted: platformConfig.PLANS.independent_learning.priceFormatted,
          currentPeriodStart: committedPayment.periodStartAt,
          currentPeriodEnd: committedPayment.periodEndAt,
          nextBillingDate: committedPayment.nextPaymentDueAt,
          lastPaymentRef: committedPayment.submittedReferenceRaw,
          lastPaymentAt: committedPayment.reviewedAt
        };
      }
      if (!Array.isArray(appDb.billingTransactions)) appDb.billingTransactions = [];
      if (!appDb.billingTransactions.some(t => t && t.unifiedPaymentId === committedPayment.id)) {
        appDb.billingTransactions.push({
          id: `btx_${committedPayment.id}`,
          unifiedPaymentId: committedPayment.id,
          username: committedPayment.customerUsername,
          planId: 'independent_learning',
          amount: committedPayment.verifiedReceivedAmount ?? committedPayment.submittedAmount,
          currency: 'USD',
          status: 'confirmed',
          provider: 'pochi_la_biashara',
          transactionReference: committedPayment.submittedReferenceRaw,
          createdAt: committedPayment.reviewedAt
        });
      }
      saveDb(appDb);
    } catch (_mirrorErr) {}
  }

  return {
    success: true,
    payment: committedPayment,
    nextPaymentDueAt: updatedPeriodEnd,
    nextPaymentDueEat: formatEatDateTime(updatedPeriodEnd),
    message: `Payment ${committedPayment.submittedReferenceRaw} verified and approved. ${committedPayment.customerName}'s ${committedPayment.accountTypeLabel} account is now ACTIVE until ${formatEatDateTime(updatedPeriodEnd)}.`
  };
}

function markUnifiedPaymentUnderReview(paymentId, opts = {}, adminActor = {}, ipOrOpts = '') {
  const reason = opts.reason || opts.note || '';
  const ipAddress = typeof ipOrOpts === 'string' ? ipOrOpts : (ipOrOpts?.ipAddress || '');
  const db = initUnifiedPaymentSchema();
  if (!adminActor || adminActor.role !== 'super_admin') {
    return { success: false, statusCode: 403, error: 'Forbidden. Super Admin privileges required.' };
  }
  const cleanReason = String(reason || '').trim();
  if (cleanReason.length < 4) {
    return { success: false, statusCode: 400, error: 'Provide a clear investigation note (at least 4 characters).' };
  }
  const pId = String(paymentId || '').trim();
  const row = db.prepare('SELECT * FROM unified_payment_submissions WHERE id = ?').get(pId);
  if (!row) return { success: false, statusCode: 404, error: 'Payment submission not found.' };
  if (row.status === 'approved') {
    return { success: false, statusCode: 409, error: 'Already-approved payments cannot be moved to Under Review.' };
  }

  const nowIso = new Date().toISOString();
  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      UPDATE unified_payment_submissions
      SET status = 'under_review',
          review_reason = ?,
          reviewed_by_id = ?,
          reviewed_by_username = ?,
          reviewed_by_name = ?,
          updated_at = ?
      WHERE id = ?
    `).run(cleanReason, String(adminActor.id || adminActor.username), String(adminActor.username), String(adminActor.displayName || adminActor.username), nowIso, pId);

    appendPaymentAudit(tx, {
      paymentId: pId,
      adminId: adminActor.id || adminActor.username,
      adminUsername: adminActor.username,
      adminRole: 'super_admin',
      action: 'payment.marked_under_review',
      customerUserId: row.customer_user_id,
      customerUsername: row.customer_username,
      accountType: row.account_type,
      subscriptionId: row.subscription_id,
      transactionReference: row.submitted_reference_raw,
      previousPaymentStatus: row.status,
      newPaymentStatus: 'under_review',
      reason: cleanReason,
      ipAddress
    });
  });

  return {
    success: true,
    payment: formatSubmissionRow(db.prepare('SELECT * FROM unified_payment_submissions WHERE id = ?').get(pId)),
    message: `Payment ${row.submitted_reference_raw} placed Under Review.`
  };
}

function rejectUnifiedPayment(paymentId, { reason = '' } = {}, adminActor = {}, ipOrOpts = '') {
  const ipAddress = typeof ipOrOpts === 'string' ? ipOrOpts : (ipOrOpts?.ipAddress || '');
  const db = initUnifiedPaymentSchema();
  if (!adminActor || adminActor.role !== 'super_admin') {
    return { success: false, statusCode: 403, error: 'Forbidden. Super Admin privileges required.' };
  }
  const cleanReason = String(reason || '').trim();
  if (cleanReason.length < 4) {
    return { success: false, statusCode: 400, error: 'Provide a clear rejection reason (at least 4 characters).' };
  }
  const pId = String(paymentId || '').trim();
  const row = db.prepare('SELECT * FROM unified_payment_submissions WHERE id = ?').get(pId);
  if (!row) return { success: false, statusCode: 404, error: 'Payment submission not found.' };
  if (row.status === 'approved') {
    return { success: false, statusCode: 409, error: 'Already-approved payments cannot be rejected.' };
  }
  if (row.status === 'rejected') {
    return { success: false, statusCode: 409, error: 'This payment submission has already been rejected.' };
  }

  const nowIso = new Date().toISOString();
  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      UPDATE unified_payment_submissions
      SET status = 'rejected',
          review_reason = ?,
          decision_notes = ?,
          reviewed_by_id = ?,
          reviewed_by_username = ?,
          reviewed_by_name = ?,
          reviewed_at = ?,
          updated_at = ?
      WHERE id = ? AND status IN ('pending_verification', 'under_review')
    `).run(
      cleanReason, cleanReason,
      String(adminActor.id || adminActor.username), String(adminActor.username),
      String(adminActor.displayName || adminActor.username), nowIso, nowIso, pId
    );

    if (row.account_type === 'headteacher' && row.school_id) {
      tx.prepare(`
        UPDATE school_manual_payments
        SET status = 'rejected', rejection_reason = ?, reviewed_at = ?,
            reviewed_by_user_id = ?, reviewed_by_username = ?, reviewed_by_name = ?, updated_at = ?
        WHERE id = ?
      `).run(cleanReason, nowIso, String(adminActor.id || adminActor.username), String(adminActor.username), String(adminActor.displayName || adminActor.username), nowIso, pId);

      const sch = tx.prepare('SELECT subscription_status FROM schools WHERE id = ?').get(row.school_id);
      if (sch && !['active', 'trial'].includes(String(sch.subscription_status || '').toLowerCase())) {
        tx.prepare(`UPDATE schools SET subscription_status = 'payment_rejected', updated_at = ? WHERE id = ?`).run(nowIso, row.school_id);
      }
    }

    appendPaymentAudit(tx, {
      paymentId: pId,
      adminId: adminActor.id || adminActor.username,
      adminUsername: adminActor.username,
      adminRole: 'super_admin',
      action: 'payment.rejected',
      customerUserId: row.customer_user_id,
      customerUsername: row.customer_username,
      accountType: row.account_type,
      subscriptionId: row.subscription_id,
      transactionReference: row.submitted_reference_raw,
      previousPaymentStatus: row.status,
      newPaymentStatus: 'rejected',
      reason: cleanReason,
      ipAddress
    });
  });

  return {
    success: true,
    payment: formatSubmissionRow(db.prepare('SELECT * FROM unified_payment_submissions WHERE id = ?').get(pId)),
    message: `Payment ${row.submitted_reference_raw} rejected. Customer has been notified and may submit a corrected claim.`
  };
}

// =============================================================================
// 5. SUPER ADMIN PAYMENT MANAGEMENT QUERIES & AUDIT VIEWER
// =============================================================================

function listUnifiedPaymentsForAdmin({ status = '', accountType = '', search = '', flaggedOnly = false, limit = 100 } = {}) {
  const db = initUnifiedPaymentSchema();
  const where = ['1 = 1'];
  const params = [];

  if (status && ['pending_verification', 'under_review', 'approved', 'rejected'].includes(status)) {
    where.push('status = ?');
    params.push(status);
  }
  if (accountType && ['headteacher', 'independent_learner'].includes(accountType)) {
    where.push('account_type = ?');
    params.push(accountType);
  }
  if (flaggedOnly) {
    where.push('(is_duplicate_reference = 1 OR amount_mismatch = 1 OR status = \'under_review\')');
  }
  const q = String(search || '').trim();
  if (q) {
    where.push(`(
      LOWER(customer_name) LIKE LOWER(?) OR
      LOWER(customer_username) LIKE LOWER(?) OR
      LOWER(customer_email) LIKE LOWER(?) OR
      LOWER(school_name) LIKE LOWER(?) OR
      LOWER(submitted_reference_raw) LIKE LOWER(?) OR
      LOWER(normalized_reference) LIKE LOWER(?) OR
      LOWER(subscription_id) LIKE LOWER(?) OR
      LOWER(id) LIKE LOWER(?)
    )`);
    const pat = `%${q}%`;
    params.push(pat, pat, pat, pat, pat, pat, pat, pat);
  }

  const rows = db.prepare(`
    SELECT * FROM unified_payment_submissions
    WHERE ${where.join(' AND ')}
    ORDER BY
      CASE status WHEN 'under_review' THEN 0 WHEN 'pending_verification' THEN 1 WHEN 'rejected' THEN 2 ELSE 3 END,
      submitted_at DESC
    LIMIT ?
  `).all(...params, Math.min(250, Math.max(10, Number(limit) || 100)));

  const stats = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'pending_verification' THEN 1 ELSE 0 END) AS pendingCount,
      SUM(CASE WHEN status = 'under_review' THEN 1 ELSE 0 END) AS underReviewCount,
      SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approvedCount,
      SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejectedCount,
      SUM(CASE WHEN is_duplicate_reference = 1 THEN 1 ELSE 0 END) AS duplicateClaimsCount,
      SUM(CASE WHEN amount_mismatch = 1 THEN 1 ELSE 0 END) AS mismatchCount
    FROM unified_payment_submissions
  `).get() || {};

  return {
    success: true,
    stats: {
      total: Number(stats.total || 0),
      pendingCount: Number(stats.pendingCount || 0),
      underReviewCount: Number(stats.underReviewCount || 0),
      approvedCount: Number(stats.approvedCount || 0),
      rejectedCount: Number(stats.rejectedCount || 0),
      duplicateClaimsCount: Number(stats.duplicateClaimsCount || 0),
      mismatchCount: Number(stats.mismatchCount || 0),
      flaggedCount: Number(stats.duplicateClaimsCount || 0) + Number(stats.mismatchCount || 0)
    },
    payments: rows.map(formatSubmissionRow)
  };
}

function listPaymentAuditHistory(paymentId = null, limit = 100) {
  const db = initUnifiedPaymentSchema();
  const rows = paymentId
    ? db.prepare('SELECT * FROM unified_payment_audit_log WHERE payment_id = ? ORDER BY created_at DESC LIMIT ?').all(String(paymentId), Math.min(200, Number(limit) || 100))
    : db.prepare('SELECT * FROM unified_payment_audit_log ORDER BY created_at DESC LIMIT ?').all(Math.min(200, Number(limit) || 100));

  const mapped = rows.map(r => ({
      id: r.id,
      paymentId: r.payment_id,
      adminId: r.admin_id,
      adminUsername: r.admin_username,
      actorUsername: r.admin_username,
      adminRole: r.admin_role,
      actorRole: r.admin_role,
      action: r.action,
      customerUsername: r.customer_username,
      accountType: r.account_type,
      subscriptionId: r.subscription_id,
      transactionReference: r.transaction_reference,
      previousPaymentStatus: r.previous_payment_status,
      previousStatus: r.previous_payment_status,
      newPaymentStatus: r.new_payment_status,
      newStatus: r.new_payment_status,
      previousSubscriptionStatus: r.previous_subscription_status,
      newSubscriptionStatus: r.new_subscription_status,
      reason: r.reason,
      notes: r.reason,
      ipAddress: r.ip_address,
      details: (() => { try { return JSON.parse(r.details_json || '{}'); } catch (_e) { return {}; } })(),
      createdAt: r.created_at,
      createdAtEat: formatEatDateTime(r.created_at)
    }));
  return {
    success: true,
    events: mapped,
    audit: mapped
  };
}

function listCustomerPaymentHistory(username, accountType = null) {
  const db = initUnifiedPaymentSchema();
  const cleanUser = String(username || '').trim().toLowerCase();
  const rows = accountType
    ? db.prepare('SELECT * FROM unified_payment_submissions WHERE LOWER(customer_username) = ? AND account_type = ? ORDER BY submitted_at DESC LIMIT 50').all(cleanUser, accountType)
    : db.prepare('SELECT * FROM unified_payment_submissions WHERE LOWER(customer_username) = ? ORDER BY submitted_at DESC LIMIT 50').all(cleanUser);
  return rows.map(formatSubmissionRow);
}

module.exports = {
  POCHI_DETAILS,
  ACCOUNT_STATUSES,
  initUnifiedPaymentSchema,
  normalizeReference,
  formatEatDateTime,
  formatAmount,
  getIndependentAccountBillingState,
  getHeadTeacherAccountBillingState,
  assertIndependentActiveEntitlement,
  submitUnifiedPaymentClaim,
  approveUnifiedPayment,
  markUnifiedPaymentUnderReview,
  rejectUnifiedPayment,
  getPrivateReceiptFile,
  listUnifiedPaymentsForAdmin,
  listPaymentAuditHistory,
  listCustomerPaymentHistory
};

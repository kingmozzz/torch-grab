/**
 * Torch Grab — Kenyan School Subscription Lifecycle & Pochi La Biashara Payment Service
 *
 * Official Payment Details (Authoritative):
 *   Payment Method:    Pochi La Biashara
 *   Payment Number:    0721142125
 *   Account Recipient: Collins Malaba
 *
 * Implements:
 *  1. 7-State School Subscription Lifecycle (trial_active, trial_expired, payment_pending,
 *     active, payment_rejected, expired, suspended) with Africa/Nairobi (EAT) presentation
 *  2. Configurable School Subscription Pricing & Billing Periods (Platform Owner controlled)
 *  3. Manual Pochi La Biashara Payment Reference Submission (duplicate & credential guarded)
 *  4. Platform Owner Payment Verification (Approve / Reject with mandatory reason + Audit Trail)
 *  5. Strict Backend Subscription Entitlement Enforcement (preserves ALL school records on expiry)
 */

'use strict';

const crypto = require('crypto');
const assessmentDb = require('./assessment_db');
const platformConfig = require('./platform_config');

let _paymentSchemaReady = false;
if (typeof assessmentDb.registerResetListener === 'function') {
  assessmentDb.registerResetListener(() => { _paymentSchemaReady = false; });
}

const POCHI_PAYMENT_DETAILS = Object.freeze({
  paymentMethod: 'Pochi La Biashara',
  paymentNumber: '0721142125',
  accountRecipient: 'Collins Malaba',
  currency: 'KES',
  currencySymbol: 'KSh',
  instructions: Object.freeze([
    'Open the appropriate mobile money menu (e.g. M-Pesa) on your phone.',
    'Select Lipa na M-Pesa and choose Pochi La Biashara.',
    'Enter the official Torch Grab payment number: 0721142125.',
    'Confirm that the recipient name displayed is Collins Malaba before entering your PIN.',
    'Enter the exact subscription amount shown on your Torch Grab payment page.',
    'Complete the transaction on your phone and note the confirmation message.',
    'Return to this Torch Grab School Payment page.',
    'Enter your transaction reference, payment date, amount paid, and payer name below for verification.'
  ])
});

const FORBIDDEN_CREDENTIAL_KEYS = [
  'pin', 'mpesapin', 'mpesa_pin', 'password', 'passcode', 'otp',
  'cvv', 'cvc', 'cardnumber', 'card_number', 'pan', 'securitycode', 'security_code'
];

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
}

function formatEatDate(isoString, includeTime = true) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return String(isoString);
  try {
    const opts = includeTime
      ? { timeZone: 'Africa/Nairobi', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }
      : { timeZone: 'Africa/Nairobi', day: 'numeric', month: 'short', year: 'numeric' };
    return d.toLocaleString('en-KE', opts) + (includeTime ? ' EAT' : '');
  } catch (_e) {
    return d.toISOString();
  }
}

function initSchoolPaymentSchema() {
  const db = assessmentDb.getDb();
  if (_paymentSchemaReady) return db;

  db.exec(`
    CREATE TABLE IF NOT EXISTS school_billing_settings (
      id TEXT PRIMARY KEY,
      billing_period_days INTEGER NOT NULL DEFAULT 90,
      billing_period_label TEXT NOT NULL DEFAULT 'Academic Term (90 Days)',
      starter_price_ksh INTEGER NOT NULL DEFAULT 3600,
      growth_price_ksh INTEGER NOT NULL DEFAULT 6000,
      advanced_price_ksh INTEGER NOT NULL DEFAULT 8000,
      premium_price_ksh INTEGER NOT NULL DEFAULT 10000,
      updated_by TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS school_billing_overrides (
      school_id TEXT PRIMARY KEY,
      custom_price_ksh INTEGER,
      custom_billing_period_days INTEGER,
      custom_billing_period_label TEXT,
      notes TEXT,
      updated_by TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS school_manual_payments (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      school_name TEXT NOT NULL,
      headteacher_user_id TEXT,
      headteacher_username TEXT NOT NULL,
      headteacher_name TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'Pochi La Biashara',
      payment_number TEXT NOT NULL DEFAULT '0721142125',
      account_recipient TEXT NOT NULL DEFAULT 'Collins Malaba',
      transaction_reference TEXT NOT NULL,
      transaction_reference_norm TEXT NOT NULL,
      payment_date TEXT NOT NULL,
      amount_paid_ksh INTEGER NOT NULL,
      expected_amount_ksh INTEGER NOT NULL,
      package_tier TEXT NOT NULL,
      package_name TEXT NOT NULL,
      purchased_capacity INTEGER NOT NULL,
      billing_period_days INTEGER NOT NULL DEFAULT 90,
      billing_period_label TEXT NOT NULL DEFAULT 'Academic Term',
      payer_name TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending_verification',
      submitted_at TEXT NOT NULL,
      reviewed_at TEXT,
      reviewed_by_user_id TEXT,
      reviewed_by_username TEXT,
      reviewed_by_name TEXT,
      review_notes TEXT,
      rejection_reason TEXT,
      resubmission_of_payment_id TEXT,
      period_start_at TEXT,
      period_end_at TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_smp_school
      ON school_manual_payments(school_id, submitted_at DESC);

    CREATE INDEX IF NOT EXISTS idx_smp_status
      ON school_manual_payments(status, submitted_at DESC);

    CREATE INDEX IF NOT EXISTS idx_smp_ref
      ON school_manual_payments(transaction_reference_norm);

    CREATE TABLE IF NOT EXISTS school_payment_audit (
      id TEXT PRIMARY KEY,
      payment_id TEXT,
      school_id TEXT,
      action TEXT NOT NULL,
      actor_user_id TEXT,
      actor_username TEXT,
      actor_role TEXT,
      details_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_spa_school
      ON school_payment_audit(school_id, created_at DESC);
  `);

  // Seed default billing settings row once if absent
  const existingCfg = db.prepare(`SELECT id FROM school_billing_settings WHERE id = 'default'`).get();
  if (!existingCfg) {
    db.prepare(`
      INSERT INTO school_billing_settings (
        id, billing_period_days, billing_period_label,
        starter_price_ksh, growth_price_ksh, advanced_price_ksh, premium_price_ksh,
        updated_by, updated_at
      ) VALUES ('default', 90, 'Academic Term (90 Days)', 3600, 6000, 8000, 10000, 'system', ?)
    `).run(new Date().toISOString());
  }

  _paymentSchemaReady = true;
  return db;
}

function logPaymentAudit(db, { paymentId = null, schoolId = null, action, actor = {}, details = {} }) {
  db.prepare(`
    INSERT INTO school_payment_audit (
      id, payment_id, school_id, action, actor_user_id, actor_username, actor_role, details_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    uid('spa'),
    paymentId,
    schoolId,
    String(action || 'event'),
    actor.userId || null,
    actor.username || 'system',
    actor.role || 'system',
    JSON.stringify(details || {}),
    new Date().toISOString()
  );
}

function detectForbiddenCredentials(payload) {
  if (!payload || typeof payload !== 'object') return [];
  const found = [];
  for (const key of Object.keys(payload)) {
    const norm = String(key || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (FORBIDDEN_CREDENTIAL_KEYS.includes(norm) && String(payload[key] ?? '').trim() !== '') {
      found.push(key);
    }
  }
  return found;
}

// =============================================================================
// 1. CONFIGURABLE SCHOOL BILLING SETTINGS (OWNER-CONTROLLED)
// =============================================================================

function getBillingConfig(schoolId = null) {
  const db = initSchoolPaymentSchema();
  const cfg = db.prepare(`SELECT * FROM school_billing_settings WHERE id = 'default'`).get() || {
    billing_period_days: 90,
    billing_period_label: 'Academic Term (90 Days)',
    starter_price_ksh: 3600,
    growth_price_ksh: 6000,
    advanced_price_ksh: 8000,
    premium_price_ksh: 10000
  };

  let override = null;
  if (schoolId) {
    override = db.prepare(`SELECT * FROM school_billing_overrides WHERE school_id = ?`).get(String(schoolId).trim()) || null;
  }

  const tierPrices = {
    starter: Number(cfg.starter_price_ksh || 3600),
    growth: Number(cfg.growth_price_ksh || 6000),
    advanced: Number(cfg.advanced_price_ksh || 8000),
    premium: Number(cfg.premium_price_ksh || 10000)
  };

  return {
    paymentDetails: POCHI_PAYMENT_DETAILS,
    billingPeriodDays: Number(override?.custom_billing_period_days || cfg.billing_period_days || 90),
    billingPeriodLabel: String(override?.custom_billing_period_label || cfg.billing_period_label || 'Academic Term (90 Days)'),
    tierPrices,
    schoolOverride: override ? {
      schoolId: override.school_id,
      customPriceKsh: override.custom_price_ksh !== null ? Number(override.custom_price_ksh) : null,
      customBillingPeriodDays: override.custom_billing_period_days !== null ? Number(override.custom_billing_period_days) : null,
      customBillingPeriodLabel: override.custom_billing_period_label || null,
      notes: override.notes || '',
      updatedBy: override.updated_by || '',
      updatedAt: override.updated_at
    } : null,
    updatedBy: cfg.updated_by || 'system',
    updatedAt: cfg.updated_at || null
  };
}

function resolveSchoolExpectedAmountKsh(schoolRow, billingCfg) {
  if (billingCfg?.schoolOverride && Number(billingCfg.schoolOverride.customPriceKsh) > 0) {
    return Number(billingCfg.schoolOverride.customPriceKsh);
  }
  const tier = String(schoolRow?.packageTier || schoolRow?.package_tier || 'starter').toLowerCase();
  if (billingCfg?.tierPrices && Number(billingCfg.tierPrices[tier]) > 0) {
    return Number(billingCfg.tierPrices[tier]);
  }
  return Number(schoolRow?.priceKsh || schoolRow?.price_ksh || 3600);
}

function updateBillingConfig(payload = {}, ownerActor = {}) {
  const db = initSchoolPaymentSchema();
  const nowIso = new Date().toISOString();
  const actorName = ownerActor.displayName || ownerActor.username || 'owner';

  // Per-school custom billing override
  if (payload.schoolId) {
    const sId = String(payload.schoolId).trim();
    const school = db.prepare('SELECT id, name FROM schools WHERE id = ?').get(sId);
    if (!school) return { success: false, statusCode: 404, error: 'School not found.' };

    const customPrice = payload.customPriceKsh !== undefined && payload.customPriceKsh !== null && String(payload.customPriceKsh).trim() !== ''
      ? Math.round(Number(payload.customPriceKsh))
      : null;
    if (customPrice !== null && (!Number.isFinite(customPrice) || customPrice < 100 || customPrice > 5000000)) {
      return { success: false, statusCode: 400, error: 'Custom school price must be between KSh 100 and KSh 5,000,000.' };
    }
    const customDays = payload.customBillingPeriodDays !== undefined && payload.customBillingPeriodDays !== null && String(payload.customBillingPeriodDays).trim() !== ''
      ? Math.round(Number(payload.customBillingPeriodDays))
      : null;
    if (customDays !== null && (!Number.isInteger(customDays) || customDays < 7 || customDays > 730)) {
      return { success: false, statusCode: 400, error: 'Custom billing period must be between 7 and 730 days.' };
    }
    const customLabel = String(payload.customBillingPeriodLabel || '').trim() || null;

    assessmentDb.runTransaction((tx) => {
      tx.prepare(`
        INSERT INTO school_billing_overrides (
          school_id, custom_price_ksh, custom_billing_period_days, custom_billing_period_label, notes, updated_by, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(school_id) DO UPDATE SET
          custom_price_ksh = excluded.custom_price_ksh,
          custom_billing_period_days = excluded.custom_billing_period_days,
          custom_billing_period_label = excluded.custom_billing_period_label,
          notes = excluded.notes,
          updated_by = excluded.updated_by,
          updated_at = excluded.updated_at
      `).run(sId, customPrice, customDays, customLabel, String(payload.notes || '').trim(), actorName, nowIso);

      if (customPrice !== null) {
        tx.prepare('UPDATE schools SET price_ksh = ?, updated_at = ? WHERE id = ?').run(customPrice, nowIso, sId);
      }

      logPaymentAudit(tx, {
        schoolId: sId,
        action: 'school_billing_override_updated',
        actor: ownerActor,
        details: { schoolName: school.name, customPriceKsh: customPrice, customBillingPeriodDays: customDays, customBillingPeriodLabel: customLabel }
      });
    });

    return { success: true, config: getBillingConfig(sId) };
  }

  // Global configurable billing period & default school tier amounts
  const cur = db.prepare(`SELECT * FROM school_billing_settings WHERE id = 'default'`).get();
  const rawDays = payload.billingPeriodDays !== undefined ? payload.billingPeriodDays : payload.billingDurationDays;
  const nextDays = rawDays !== undefined ? Math.round(Number(rawDays)) : Number(cur.billing_period_days);
  if (!Number.isInteger(nextDays) || nextDays < 7 || nextDays > 730) {
    return { success: false, statusCode: 400, error: 'Billing period days must be a whole number between 7 and 730.' };
  }
  const nextLabel = payload.billingPeriodLabel !== undefined ? String(payload.billingPeriodLabel).trim() : cur.billing_period_label;
  if (!nextLabel || nextLabel.length < 3 || nextLabel.length > 80) {
    return { success: false, statusCode: 400, error: 'Billing period label must be between 3 and 80 characters.' };
  }

  const validateKsh = (val, fallback, name) => {
    if (val === undefined || val === null || String(val).trim() === '') return Number(fallback);
    const n = Math.round(Number(val));
    if (!Number.isFinite(n) || n < 100 || n > 5000000) throw new Error(`${name} price must be between KSh 100 and KSh 5,000,000.`);
    return n;
  };

  const tp = payload.tierPrices || payload.tierPricesKsh || {};
  let starter, growth, advanced, premium;
  try {
    starter = validateKsh(payload.starterPriceKsh !== undefined ? payload.starterPriceKsh : tp.starter, cur.starter_price_ksh, 'Starter');
    growth = validateKsh(payload.growthPriceKsh !== undefined ? payload.growthPriceKsh : tp.growth, cur.growth_price_ksh, 'Growth');
    advanced = validateKsh(payload.advancedPriceKsh !== undefined ? payload.advancedPriceKsh : tp.advanced, cur.advanced_price_ksh, 'Advanced');
    premium = validateKsh(payload.premiumPriceKsh !== undefined ? payload.premiumPriceKsh : tp.premium, cur.premium_price_ksh, 'Premium');
  } catch (err) {
    return { success: false, statusCode: 400, error: err.message };
  }

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      UPDATE school_billing_settings
      SET billing_period_days = ?, billing_period_label = ?,
          starter_price_ksh = ?, growth_price_ksh = ?, advanced_price_ksh = ?, premium_price_ksh = ?,
          updated_by = ?, updated_at = ?
      WHERE id = 'default'
    `).run(nextDays, nextLabel, starter, growth, advanced, premium, actorName, nowIso);

    logPaymentAudit(tx, {
      action: 'global_billing_config_updated',
      actor: ownerActor,
      details: { billingPeriodDays: nextDays, billingPeriodLabel: nextLabel, starter, growth, advanced, premium }
    });
  });

  return { success: true, config: getBillingConfig() };
}

// =============================================================================
// 2. 7-STATE SCHOOL SUBSCRIPTION LIFECYCLE & COUNTDOWN ENGINE
// =============================================================================

function formatManualPaymentRow(r) {
  if (!r) return null;
  const statusLabels = {
    pending_verification: 'Pending Verification',
    approved: 'Approved',
    rejected: 'Rejected'
  };
  return {
    id: r.id,
    schoolId: r.school_id,
    schoolName: r.school_name,
    headteacherUserId: r.headteacher_user_id || null,
    headteacherUsername: r.headteacher_username,
    headteacherName: r.headteacher_name,
    paymentMethod: r.payment_method || POCHI_PAYMENT_DETAILS.paymentMethod,
    paymentNumber: r.payment_number || POCHI_PAYMENT_DETAILS.paymentNumber,
    accountRecipient: r.account_recipient || POCHI_PAYMENT_DETAILS.accountRecipient,
    transactionReference: r.transaction_reference,
    paymentDate: r.payment_date,
    amountPaidKsh: Number(r.amount_paid_ksh || 0),
    amountPaidFormatted: platformConfig.formatKsh(r.amount_paid_ksh || 0),
    expectedAmountKsh: Number(r.expected_amount_ksh || 0),
    expectedAmountFormatted: platformConfig.formatKsh(r.expected_amount_ksh || 0),
    packageTier: r.package_tier,
    packageName: r.package_name,
    purchasedCapacity: Number(r.purchased_capacity || 0),
    billingPeriodDays: Number(r.billing_period_days || 90),
    billingPeriodLabel: r.billing_period_label || 'Academic Term',
    payerName: r.payer_name || '',
    notes: r.notes || '',
    status: r.status,
    statusLabel: statusLabels[r.status] || r.status,
    submittedAt: r.submitted_at,
    submittedAtEat: formatEatDate(r.submitted_at, true),
    reviewedAt: r.reviewed_at || null,
    reviewedAtEat: r.reviewed_at ? formatEatDate(r.reviewed_at, true) : null,
    reviewedByUserId: r.reviewed_by_user_id || null,
    reviewedByUsername: r.reviewed_by_username || null,
    reviewedByName: r.reviewed_by_name || null,
    reviewNotes: r.review_notes || '',
    rejectionReason: r.rejection_reason || '',
    resubmissionOfPaymentId: r.resubmission_of_payment_id || null,
    periodStartAt: r.period_start_at || null,
    periodEndAt: r.period_end_at || null,
    periodStartEat: r.period_start_at ? formatEatDate(r.period_start_at, false) : null,
    periodEndEat: r.period_end_at ? formatEatDate(r.period_end_at, false) : null,
    updatedAt: r.updated_at
  };
}

function getSchoolSubscriptionSummary(schoolId, nowMs = Date.now()) {
  const db = initSchoolPaymentSchema();
  const sId = String(schoolId || '').trim();
  const base = assessmentDb.evaluateSchoolSubscriptionState(sId, nowMs);
  if (!base || !base.school) return null;

  const billingCfg = getBillingConfig(sId);
  const expectedAmountKsh = resolveSchoolExpectedAmountKsh(base.school, billingCfg);

  const latestPaymentRow = db.prepare(`
    SELECT * FROM school_manual_payments
    WHERE school_id = ?
    ORDER BY submitted_at DESC LIMIT 1
  `).get(sId);
  const pendingPaymentRow = db.prepare(`
    SELECT * FROM school_manual_payments
    WHERE school_id = ? AND status = 'pending_verification'
    ORDER BY submitted_at DESC LIMIT 1
  `).get(sId);
  const verifiedManualAgg = db.prepare(`
    SELECT COUNT(*) AS cnt, COALESCE(SUM(amount_paid_ksh), 0) AS total_ksh
    FROM school_manual_payments
    WHERE school_id = ? AND status = 'approved'
  `).get(sId) || { cnt: 0, total_ksh: 0 };
  let verifiedProviderAgg = { cnt: 0, total_ksh: 0 };
  try {
    verifiedProviderAgg = db.prepare(`
      SELECT COUNT(*) AS cnt, COALESCE(SUM(amount_ksh), 0) AS total_ksh
      FROM school_payment_transactions
      WHERE school_id = ? AND LOWER(status) IN ('paid', 'succeeded', 'confirmed', 'completed')
        AND provider != 'pochi_la_biashara'
    `).get(sId) || { cnt: 0, total_ksh: 0 };
  } catch (_e) {}

  const verifiedPaymentsCount = Number(verifiedManualAgg.cnt || 0) + Number(verifiedProviderAgg.cnt || 0);
  const totalVerifiedPaidKsh = Number(verifiedManualAgg.total_ksh || 0) + Number(verifiedProviderAgg.total_ksh || 0);
  const hasVerifiedPayment = verifiedPaymentsCount > 0;

  const latestPayment = formatManualPaymentRow(latestPaymentRow);
  const pendingPayment = formatManualPaymentRow(pendingPaymentRow);

  const rawStatus = String(base.subscription.status || 'trial').toLowerCase();
  const isSuspended = base.school.accountStatus === 'suspended' || rawStatus === 'suspended';
  const trialExpMs = base.school.trialExpiresAt ? Date.parse(base.school.trialExpiresAt) : 0;
  const periodEndMs = base.school.currentPeriodEnd ? Date.parse(base.school.currentPeriodEnd) : 0;
  const isTrialStillValid = Boolean(trialExpMs && nowMs < trialExpMs);
  const isPaidPeriodStillValid = hasVerifiedPayment && (!periodEndMs || periodEndMs > nowMs);

  // Authoritative 9-State Canonical Lifecycle Mapping:
  // A school NEVER becomes Active Paid without a verified payment record!
  let lifecycleStatus = 'trial_expired';
  if (isSuspended) {
    lifecycleStatus = 'suspended';
  } else if (rawStatus === 'cancelled') {
    lifecycleStatus = 'cancelled';
  } else if (rawStatus === 'active' && isPaidPeriodStillValid) {
    lifecycleStatus = 'active';
  } else if (rawStatus === 'active' && hasVerifiedPayment && periodEndMs && nowMs >= periodEndMs) {
    lifecycleStatus = 'expired';
  } else if (pendingPayment && !isTrialStillValid) {
    lifecycleStatus = 'payment_pending';
  } else if (rawStatus === 'payment_pending' && pendingPayment) {
    lifecycleStatus = 'payment_pending';
  } else if (rawStatus === 'payment_failed') {
    lifecycleStatus = 'payment_failed';
  } else if (rawStatus === 'payment_rejected' || (!isTrialStillValid && !isPaidPeriodStillValid && latestPayment && latestPayment.status === 'rejected')) {
    lifecycleStatus = 'payment_rejected';
  } else if (rawStatus === 'expired') {
    lifecycleStatus = 'expired';
  } else if (rawStatus === 'trial' && isTrialStillValid) {
    lifecycleStatus = 'trial_active';
  } else if (isTrialStillValid && !hasVerifiedPayment) {
    lifecycleStatus = 'trial_active';
  } else {
    lifecycleStatus = 'trial_expired';
  }

  const LIFECYCLE_LABELS = {
    trial_active: 'Trial Active',
    trial_expired: 'Trial Expired',
    payment_pending: 'Pending Payment',
    active: 'Active Paid',
    payment_rejected: 'Payment Rejected',
    payment_failed: 'Payment Failed',
    cancelled: 'Subscription Cancelled',
    expired: 'Subscription Expired',
    suspended: 'Suspended'
  };

  const isEntitled = !isSuspended && (lifecycleStatus === 'trial_active' || lifecycleStatus === 'active');

  // Accurate Trial Countdown
  const daysRemaining = Number(base.subscription.daysRemaining || 0);
  const hoursRemaining = Number(base.subscription.trialRemainingHours || 0);
  let countdownState = 'active';
  let countdownLabel = 'Active Paid Subscription';
  let countdownSeverity = 'ok';

  if (lifecycleStatus === 'trial_active') {
    if (daysRemaining >= 3) {
      countdownState = 'three_days';
      countdownLabel = '3 days remaining in your free trial';
      countdownSeverity = 'info';
    } else if (daysRemaining === 2) {
      countdownState = 'two_days';
      countdownLabel = '2 days remaining in your free trial';
      countdownSeverity = 'warning';
    } else {
      countdownState = 'one_day';
      countdownLabel = hoursRemaining <= 24 ? `1 day remaining (${hoursRemaining}h left)` : '1 day remaining in your free trial';
      countdownSeverity = 'urgent';
    }
  } else if (lifecycleStatus === 'trial_expired') {
    countdownState = 'expired';
    countdownLabel = 'Trial expired — submit Pochi La Biashara payment to restore access';
    countdownSeverity = 'expired';
  } else if (lifecycleStatus === 'payment_pending') {
    countdownState = 'payment_pending';
    countdownLabel = 'Payment submitted — pending verification by Torch Grab administrator';
    countdownSeverity = 'warning';
  } else if (lifecycleStatus === 'payment_rejected') {
    countdownState = 'payment_rejected';
    countdownLabel = 'Payment verification declined — review reason and resubmit reference';
    countdownSeverity = 'expired';
  } else if (lifecycleStatus === 'payment_failed') {
    countdownState = 'payment_failed';
    countdownLabel = 'Payment failed — please retry via Pochi La Biashara';
    countdownSeverity = 'expired';
  } else if (lifecycleStatus === 'cancelled') {
    countdownState = 'cancelled';
    countdownLabel = 'Subscription cancelled — renew to restore school access';
    countdownSeverity = 'expired';
  } else if (lifecycleStatus === 'expired') {
    countdownState = 'expired';
    countdownLabel = 'Subscription term ended — renew via Pochi La Biashara';
    countdownSeverity = 'expired';
  } else if (lifecycleStatus === 'suspended') {
    countdownState = 'suspended';
    countdownLabel = 'School account suspended — contact Torch Grab support';
    countdownSeverity = 'expired';
  }

  return {
    school: {
      ...base.school,
      priceKsh: expectedAmountKsh,
      priceFormatted: platformConfig.formatKsh(expectedAmountKsh),
      pricePerTermFormatted: `${platformConfig.formatKsh(expectedAmountKsh)} / ${billingCfg.billingPeriodLabel}`
    },
    capacity: base.capacity,
    activeConnectionCode: base.activeConnectionCode,
    subscription: {
      ...base.subscription,
      lifecycleStatus,
      lifecycleLabel: LIFECYCLE_LABELS[lifecycleStatus] || lifecycleStatus,
      statusLabel: LIFECYCLE_LABELS[lifecycleStatus] || base.subscription.statusLabel,
      isActive: isEntitled,
      isPaidActive: lifecycleStatus === 'active',
      hasVerifiedPayment,
      verifiedPaymentsCount,
      totalVerifiedPaidKsh,
      isRestricted: !isEntitled,
      hasPendingPayment: Boolean(pendingPayment),
      priceKsh: expectedAmountKsh,
      priceFormatted: platformConfig.formatKsh(expectedAmountKsh),
      pricePerTermFormatted: `${platformConfig.formatKsh(expectedAmountKsh)} / ${billingCfg.billingPeriodLabel}`,
      billingPeriodDays: billingCfg.billingPeriodDays,
      billingPeriodLabel: billingCfg.billingPeriodLabel,
      trialStartedAtEat: formatEatDate(base.school.trialStartedAt, true),
      trialExpiresAtEat: formatEatDate(base.school.trialExpiresAt, true),
      currentPeriodStartEat: formatEatDate(base.school.currentPeriodStart, false),
      currentPeriodEndEat: formatEatDate(base.school.currentPeriodEnd, false),
      nextRenewalDateEat: formatEatDate(base.subscription.nextRenewalDate, true),
      countdown: {
        state: countdownState,
        label: countdownLabel,
        severity: countdownSeverity,
        daysRemaining,
        hoursRemaining
      }
    },
    paymentDetails: POCHI_PAYMENT_DETAILS,
    latestPayment,
    pendingPayment
  };
}

/**
 * Authoritative server-side entitlement guard for all restricted school actions.
 * NEVER deletes school records; cleanly blocks restricted operations when expired/suspended.
 */
function assertSchoolActiveEntitlement(schoolId) {
  const sId = String(schoolId || '').trim();
  if (!sId) return { allowed: true, summary: null };
  // Legacy demo school fallback should not break non-SQLite fixtures if missing from SQLite
  const summary = getSchoolSubscriptionSummary(sId);
  if (!summary) return { allowed: true, summary: null };
  if (summary.subscription.isActive) {
    return { allowed: true, summary };
  }

  const st = summary.subscription.lifecycleStatus;
  let error = 'Your school\'s 3-day free trial has expired. All your school records are safely preserved. Please complete payment via Pochi La Biashara (0721142125 — Collins Malaba) and submit your transaction reference in Subscription & Billing to restore full access.';
  if (st === 'payment_pending') {
    error = 'Your Pochi La Biashara payment submission is currently Pending Verification by a Torch Grab administrator. School records remain safely preserved and full access will be restored automatically once approved.';
  } else if (st === 'payment_rejected') {
    const why = summary.latestPayment?.rejectionReason ? ` Reason: ${summary.latestPayment.rejectionReason}` : '';
    error = `Your recent payment submission could not be verified.${why} Please review your Subscription & Billing page and submit a corrected transaction reference.`;
  } else if (st === 'suspended') {
    error = 'This school account is currently suspended. Please contact Torch Grab support at torchgrabservice@gmail.com.';
  }

  return {
    allowed: false,
    statusCode: 402,
    code: 'SCHOOL_SUBSCRIPTION_RESTRICTED',
    lifecycleStatus: st,
    error,
    redirectTo: '/admin#subscription',
    summary
  };
}

// =============================================================================
// 3. MANUAL POCHI LA BIASHARA PAYMENT SUBMISSION (HEAD TEACHER)
// =============================================================================

function submitManualPayment(schoolId, payload = {}, actor = {}) {
  const db = initSchoolPaymentSchema();
  const sId = String(schoolId || '').trim();
  if (!sId) return { success: false, statusCode: 400, error: 'School context is required.' };

  // Ironclad security check: reject any confidential payment credentials immediately
  const forbidden = detectForbiddenCredentials(payload);
  if (forbidden.length > 0) {
    return {
      success: false,
      statusCode: 400,
      code: 'RAW_PAYMENT_CREDENTIALS_FORBIDDEN',
      error: 'Torch Grab never asks for or accepts M-Pesa PINs, passwords, OTPs, CVVs, or card numbers. Submit only your Pochi La Biashara transaction reference.'
    };
  }

  const summary = getSchoolSubscriptionSummary(sId);
  if (!summary || !summary.school) {
    return { success: false, statusCode: 404, error: 'Registered school not found.' };
  }

  const rawRef = String(payload.transactionReference || payload.reference || '').trim();
  const cleanRef = rawRef.toUpperCase().replace(/\s+/g, '');
  if (!cleanRef || cleanRef.length < 5 || cleanRef.length > 40 || !/^[A-Z0-9_-]+$/.test(cleanRef)) {
    return {
      success: false,
      statusCode: 400,
      code: 'INVALID_TRANSACTION_REFERENCE',
      error: 'Enter a valid Pochi La Biashara transaction reference (5–40 letters/numbers, e.g. SJK48H92LM).'
    };
  }

  const paymentDate = String(payload.paymentDate || new Date().toISOString().slice(0, 10)).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) {
    return { success: false, statusCode: 400, error: 'Enter a valid payment date (YYYY-MM-DD).' };
  }

  const amountNum = Math.round(Number(payload.amountPaid ?? payload.amountPaidKsh ?? payload.amount));
  if (!Number.isFinite(amountNum) || amountNum < 100 || amountNum > 5000000) {
    return { success: false, statusCode: 400, error: 'Enter a valid payment amount in Kenyan Shillings (KSh).' };
  }

  const payerName = String(payload.payerName || actor.displayName || summary.school.headteacherName || '').trim().slice(0, 120);
  if (payerName.length < 2) {
    return { success: false, statusCode: 400, error: 'Enter the name associated with the Pochi La Biashara payment.' };
  }
  const notes = String(payload.notes || '').trim().slice(0, 500);

  // Prevent duplicate transaction references (approved or pending) across the platform
  const dupRef = db.prepare(`
    SELECT id, school_id, status FROM school_manual_payments
    WHERE transaction_reference_norm = ? AND status IN ('pending_verification', 'approved')
    LIMIT 1
  `).get(cleanRef);
  if (dupRef) {
    return {
      success: false,
      statusCode: 409,
      code: 'DUPLICATE_TRANSACTION_REFERENCE',
      error: `Transaction reference "${cleanRef}" has already been submitted (${dupRef.status === 'approved' ? 'already approved' : 'currently pending verification'}).`
    };
  }

  // Prevent accidental duplicate pending submission by the same school
  const existingPending = db.prepare(`
    SELECT id, transaction_reference, submitted_at FROM school_manual_payments
    WHERE school_id = ? AND status = 'pending_verification'
    LIMIT 1
  `).get(sId);
  if (existingPending) {
    return {
      success: false,
      statusCode: 409,
      code: 'PAYMENT_ALREADY_PENDING',
      error: `Payment reference "${existingPending.transaction_reference}" is already Pending Verification for your school. Wait for administrator confirmation before submitting another reference.`
    };
  }

  const lastRejected = db.prepare(`
    SELECT id FROM school_manual_payments
    WHERE school_id = ? AND status = 'rejected'
    ORDER BY submitted_at DESC LIMIT 1
  `).get(sId);

  const nowIso = new Date().toISOString();
  const paymentId = uid('pay');
  const expectedAmount = summary.subscription.priceKsh;

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      INSERT INTO school_manual_payments (
        id, school_id, school_name, headteacher_user_id, headteacher_username, headteacher_name,
        payment_method, payment_number, account_recipient,
        transaction_reference, transaction_reference_norm, payment_date,
        amount_paid_ksh, expected_amount_ksh,
        package_tier, package_name, purchased_capacity,
        billing_period_days, billing_period_label,
        payer_name, notes, status, submitted_at, resubmission_of_payment_id, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_verification', ?, ?, ?)
    `).run(
      paymentId, sId, summary.school.name,
      actor.userId || summary.school.headteacherUserId || null,
      actor.username || summary.school.headteacherUsername || 'headteacher',
      actor.displayName || summary.school.headteacherName || 'Head Teacher',
      POCHI_PAYMENT_DETAILS.paymentMethod,
      POCHI_PAYMENT_DETAILS.paymentNumber,
      POCHI_PAYMENT_DETAILS.accountRecipient,
      cleanRef, cleanRef, paymentDate,
      amountNum, expectedAmount,
      summary.school.packageTier, summary.school.packageName, summary.school.purchasedCapacity,
      summary.subscription.billingPeriodDays, summary.subscription.billingPeriodLabel,
      payerName, notes, nowIso, lastRejected ? lastRejected.id : null, nowIso
    );

    // If the school is currently expired or previously rejected, mark subscription_status = 'payment_pending'
    // IMPORTANT: Never auto-activate subscription on submission!
    if (!summary.subscription.isActive) {
      tx.prepare(`UPDATE schools SET subscription_status = 'payment_pending', updated_at = ? WHERE id = ?`).run(nowIso, sId);
    }

    logPaymentAudit(tx, {
      paymentId,
      schoolId: sId,
      action: 'payment_submitted',
      actor,
      details: {
        transactionReference: cleanRef,
        amountPaidKsh: amountNum,
        expectedAmountKsh: expectedAmount,
        paymentDate,
        payerName,
        paymentMethod: POCHI_PAYMENT_DETAILS.paymentMethod
      }
    });
  });

  const savedRow = db.prepare('SELECT * FROM school_manual_payments WHERE id = ?').get(paymentId);
  return {
    success: true,
    payment: formatManualPaymentRow(savedRow),
    summary: getSchoolSubscriptionSummary(sId),
    message: `Payment reference ${cleanRef} (${platformConfig.formatKsh(amountNum)}) submitted successfully and is now Pending Verification by an authorised Torch Grab administrator.`
  };
}

function listSchoolPayments(schoolId) {
  const db = initSchoolPaymentSchema();
  const sId = String(schoolId || '').trim();
  const rows = db.prepare(`
    SELECT * FROM school_manual_payments
    WHERE school_id = ?
    ORDER BY submitted_at DESC LIMIT 100
  `).all(sId);
  return {
    success: true,
    payments: rows.map(formatManualPaymentRow)
  };
}

// =============================================================================
// 4. PLATFORM OWNER PAYMENT VERIFICATION (APPROVE / REJECT / AUDIT)
// =============================================================================

function listAllPaymentsForOwner({ status = '', search = '', schoolId = '' } = {}) {
  const db = initSchoolPaymentSchema();
  const where = ['1 = 1'];
  const params = [];
  if (status && status !== 'all') {
    where.push('status = ?');
    params.push(String(status).trim().toLowerCase());
  }
  if (schoolId) {
    where.push('school_id = ?');
    params.push(String(schoolId).trim());
  }
  if (search) {
    const q = `%${String(search).trim().toLowerCase()}%`;
    where.push('(LOWER(school_name) LIKE ? OR LOWER(transaction_reference) LIKE ? OR LOWER(payer_name) LIKE ? OR LOWER(headteacher_name) LIKE ?)');
    params.push(q, q, q, q);
  }

  const rows = db.prepare(`
    SELECT * FROM school_manual_payments
    WHERE ${where.join(' AND ')}
    ORDER BY
      CASE WHEN status = 'pending_verification' THEN 0 ELSE 1 END,
      submitted_at DESC
    LIMIT 300
  `).all(...params);

  const counts = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'pending_verification' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
      SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected,
      COALESCE(SUM(CASE WHEN status = 'approved' THEN amount_paid_ksh ELSE 0 END), 0) AS totalApprovedKsh
    FROM school_manual_payments
  `).get();

  const auditRows = db.prepare(`
    SELECT * FROM school_payment_audit
    ORDER BY created_at DESC LIMIT 60
  `).all().map(a => ({
    id: a.id,
    paymentId: a.payment_id,
    schoolId: a.school_id,
    action: a.action,
    actorUsername: a.actor_username,
    actorRole: a.actor_role,
    details: (() => { try { return JSON.parse(a.details_json || '{}'); } catch (_) { return {}; } })(),
    createdAt: a.created_at,
    createdAtEat: formatEatDate(a.created_at, true)
  }));

  return {
    success: true,
    payments: rows.map(formatManualPaymentRow),
    counts: {
      total: Number(counts?.total || 0),
      pending: Number(counts?.pending || 0),
      approved: Number(counts?.approved || 0),
      rejected: Number(counts?.rejected || 0),
      totalApprovedKsh: Number(counts?.totalApprovedKsh || 0),
      totalApprovedFormatted: platformConfig.formatKsh(counts?.totalApprovedKsh || 0)
    },
    billingConfig: getBillingConfig(),
    audit: auditRows
  };
}

function approveManualPayment(paymentId, { reviewNotes = '', billingPeriodDays = null } = {}, ownerActor = {}) {
  const db = initSchoolPaymentSchema();
  const pId = String(paymentId || '').trim();
  const row = db.prepare('SELECT * FROM school_manual_payments WHERE id = ?').get(pId);
  if (!row) return { success: false, statusCode: 404, error: 'Payment submission not found.' };
  if (row.status === 'approved') {
    return { success: false, statusCode: 409, error: 'This payment has already been approved.' };
  }
  if (row.status !== 'pending_verification') {
    return { success: false, statusCode: 409, error: `Only pending payments can be approved (current status: ${row.status}).` };
  }

  const school = db.prepare('SELECT * FROM schools WHERE id = ?').get(row.school_id);
  if (!school) return { success: false, statusCode: 404, error: 'Associated school record not found.' };

  const cfg = getBillingConfig(row.school_id);
  const periodDays = Number.isInteger(Number(billingPeriodDays)) && Number(billingPeriodDays) >= 7
    ? Number(billingPeriodDays)
    : Number(row.billing_period_days || cfg.billingPeriodDays || 90);

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  // If renewing early while already active, extend from current_period_end; otherwise start now
  const existingEndMs = (school.subscription_status === 'active' && school.current_period_end)
    ? Date.parse(school.current_period_end)
    : 0;
  const startMs = existingEndMs > nowMs ? existingEndMs : nowMs;
  const startIso = new Date(startMs).toISOString();
  const endIso = new Date(startMs + periodDays * 86400000).toISOString();

  const reviewerName = ownerActor.displayName || ownerActor.username || 'Platform Administrator';
  const reviewerUsername = ownerActor.username || 'owner';

  assessmentDb.runTransaction((tx) => {
    const upd = tx.prepare(`
      UPDATE school_manual_payments
      SET status = 'approved',
          reviewed_at = ?,
          reviewed_by_user_id = ?,
          reviewed_by_username = ?,
          reviewed_by_name = ?,
          review_notes = ?,
          period_start_at = ?,
          period_end_at = ?,
          updated_at = ?
      WHERE id = ? AND status = 'pending_verification'
    `).run(nowIso, ownerActor.userId || null, reviewerUsername, reviewerName, String(reviewNotes || '').trim(), startIso, endIso, nowIso, pId);

    if (upd.changes !== 1) {
      throw new Error('Payment status changed concurrently. Reload and try again.');
    }

    // Activate school subscription & restore full access immediately!
    tx.prepare(`
      UPDATE schools
      SET subscription_status = 'active',
          account_status = 'active',
          current_period_start = ?,
          current_period_end = ?,
          next_renewal_date = ?,
          last_payment_at = ?,
          last_payment_amount_ksh = ?,
          updated_at = ?
      WHERE id = ?
    `).run(startIso, endIso, endIso, nowIso, Number(row.amount_paid_ksh), nowIso, row.school_id);

    // Record into official school_subscription_history & school_payment_transactions
    tx.prepare(`
      INSERT INTO school_subscription_history (
        id, school_id, event_type, previous_package_tier, new_package_tier,
        previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
        subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
      ) VALUES (?, ?, 'payment_approved_active', ?, ?, ?, ?, ?, ?, 'active', ?, 'platform_owner', ?, ?, ?)
    `).run(
      uid('ssh'), row.school_id,
      school.package_tier, school.package_tier,
      school.purchased_capacity, school.purchased_capacity,
      school.price_ksh, Number(row.amount_paid_ksh),
      ownerActor.userId || reviewerUsername,
      `Approved Pochi La Biashara payment ${row.transaction_reference} (${platformConfig.formatKsh(row.amount_paid_ksh)}). Active until ${formatEatDate(endIso, false)}.`,
      JSON.stringify({ paymentId: pId, transactionReference: row.transaction_reference, periodDays, periodEnd: endIso }),
      nowIso
    );

    tx.prepare(`
      INSERT INTO school_payment_transactions (
        id, idempotency_key, school_id, headteacher_user_id, headteacher_username,
        transaction_type, package_tier, package_name,
        student_capacity, amount_ksh, currency, provider, provider_reference,
        status, receipt_number, period_start, period_end,
        failure_reason, metadata_json, created_at, updated_at, paid_at
      ) VALUES (?, ?, ?, ?, ?, 'school_subscription_pochi', ?, ?, ?, ?, 'KES', 'pochi_la_biashara', ?, 'paid', ?, ?, ?, NULL, ?, ?, ?, ?)
    `).run(
      uid('spt'), `pochi_${pId}`, row.school_id,
      row.headteacher_user_id || row.headteacher_username || 'headteacher',
      row.headteacher_username || 'headteacher',
      school.package_tier, school.package_name,
      school.purchased_capacity, Number(row.amount_paid_ksh), row.transaction_reference,
      `TG-RCP-${Date.now().toString(36).toUpperCase()}`, startIso, endIso,
      JSON.stringify({ manualPaymentId: pId, approvedBy: reviewerUsername, paymentNumber: POCHI_PAYMENT_DETAILS.paymentNumber, recipient: POCHI_PAYMENT_DETAILS.accountRecipient }),
      nowIso, nowIso, nowIso
    );

    logPaymentAudit(tx, {
      paymentId: pId,
      schoolId: row.school_id,
      action: 'payment_approved',
      actor: ownerActor,
      details: {
        transactionReference: row.transaction_reference,
        amountPaidKsh: Number(row.amount_paid_ksh),
        periodStart: startIso,
        periodEnd: endIso,
        reviewNotes: String(reviewNotes || '').trim()
      }
    });
  });

  const updatedPayment = formatManualPaymentRow(db.prepare('SELECT * FROM school_manual_payments WHERE id = ?').get(pId));
  return {
    success: true,
    payment: updatedPayment,
    schoolSummary: getSchoolSubscriptionSummary(row.school_id),
    message: `Payment ${row.transaction_reference} approved. ${row.school_name} subscription is now Active until ${formatEatDate(endIso, false)}.`
  };
}

function rejectManualPayment(paymentId, { reason = '' } = {}, ownerActor = {}) {
  const db = initSchoolPaymentSchema();
  const pId = String(paymentId || '').trim();
  const cleanReason = String(reason || '').trim();
  if (cleanReason.length < 4) {
    return { success: false, statusCode: 400, error: 'Provide a clear reason for rejecting this payment submission (at least 4 characters).' };
  }

  const row = db.prepare('SELECT * FROM school_manual_payments WHERE id = ?').get(pId);
  if (!row) return { success: false, statusCode: 404, error: 'Payment submission not found.' };
  if (row.status !== 'pending_verification') {
    return { success: false, statusCode: 409, error: `Only pending payments can be rejected (current status: ${row.status}).` };
  }

  const school = db.prepare('SELECT * FROM schools WHERE id = ?').get(row.school_id);
  const nowIso = new Date().toISOString();
  const reviewerName = ownerActor.displayName || ownerActor.username || 'Platform Administrator';
  const reviewerUsername = ownerActor.username || 'owner';

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      UPDATE school_manual_payments
      SET status = 'rejected',
          reviewed_at = ?,
          reviewed_by_user_id = ?,
          reviewed_by_username = ?,
          reviewed_by_name = ?,
          rejection_reason = ?,
          updated_at = ?
      WHERE id = ? AND status = 'pending_verification'
    `).run(nowIso, ownerActor.userId || null, reviewerUsername, reviewerName, cleanReason, nowIso, pId);

    // If school is not currently in an active paid/trial period, surface payment_rejected clearly
    if (school && !['active', 'trial'].includes(String(school.subscription_status || '').toLowerCase())) {
      tx.prepare(`UPDATE schools SET subscription_status = 'payment_rejected', updated_at = ? WHERE id = ?`).run(nowIso, row.school_id);
    }

    logPaymentAudit(tx, {
      paymentId: pId,
      schoolId: row.school_id,
      action: 'payment_rejected',
      actor: ownerActor,
      details: { transactionReference: row.transaction_reference, rejectionReason: cleanReason }
    });
  });

  const updatedPayment = formatManualPaymentRow(db.prepare('SELECT * FROM school_manual_payments WHERE id = ?').get(pId));
  return {
    success: true,
    payment: updatedPayment,
    schoolSummary: getSchoolSubscriptionSummary(row.school_id),
    message: `Payment ${row.transaction_reference} rejected. ${row.school_name} has been notified with your explanation.`
  };
}

/**
 * Controlled testing helper (LOCALHOST TESTING MODE ONLY!) to simulate trial expiry
 * on a newly registered isolated test school without waiting 3 real days.
 */
function simulateSchoolTrialStateForLocalTest(schoolId, { offsetHours = -1 } = {}, actor = {}) {
  const db = initSchoolPaymentSchema();
  const sId = String(schoolId || '').trim();
  const row = db.prepare('SELECT * FROM schools WHERE id = ?').get(sId);
  if (!row) return { success: false, statusCode: 404, error: 'School not found.' };
  const targetIso = new Date(Date.now() + Number(offsetHours) * 3600000).toISOString();
  const nowIso = new Date().toISOString();

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      UPDATE schools
      SET subscription_status = 'trial', trial_expires_at = ?, next_renewal_date = ?, updated_at = ?
      WHERE id = ?
    `).run(targetIso, targetIso, nowIso, sId);
    logPaymentAudit(tx, {
      schoolId: sId,
      action: 'dev_test_trial_clock_shift',
      actor,
      details: { offsetHours: Number(offsetHours), newTrialExpiresAt: targetIso }
    });
  });

  return {
    success: true,
    summary: getSchoolSubscriptionSummary(sId)
  };
}

function setSchoolStatusByOwner(schoolId, { status, reason = '' } = {}, ownerActor = {}) {
  const db = initSchoolPaymentSchema();
  const sId = String(schoolId || '').trim();
  const allowed = ['active', 'trial_active', 'suspended', 'cancelled', 'expired', 'trial_expired', 'payment_failed'];
  const cleanStatus = String(status || '').trim().toLowerCase();
  if (!allowed.includes(cleanStatus)) {
    return { success: false, statusCode: 400, error: `Status must be one of: ${allowed.join(', ')}.` };
  }
  const school = db.prepare('SELECT * FROM schools WHERE id = ?').get(sId);
  if (!school) return { success: false, statusCode: 404, error: 'School not found.' };

  const cleanReason = String(reason || '').trim();
  if (['suspended', 'cancelled'].includes(cleanStatus) && cleanReason.length < 4) {
    return { success: false, statusCode: 400, error: 'A clear reason (at least 4 characters) is required when suspending or cancelling a school.' };
  }

  // Enforce strict invariant: cannot mark a school as Active Paid without an approved/verified payment!
  if (cleanStatus === 'active') {
    const approvedCnt = Number(db.prepare(`SELECT COUNT(*) AS c FROM school_manual_payments WHERE school_id = ? AND status = 'approved'`).get(sId)?.c || 0);
    const paidTxCnt = Number(db.prepare(`SELECT COUNT(*) AS c FROM school_payment_transactions WHERE school_id = ? AND LOWER(status) IN ('paid','succeeded','confirmed','completed')`).get(sId)?.c || 0);
    if ((approvedCnt + paidTxCnt) === 0) {
      return {
        success: false,
        statusCode: 400,
        code: 'PAYMENT_VERIFICATION_REQUIRED',
        error: 'A school cannot be marked Active Paid without a verified payment record. Approve a payment submission first, or reactivate its trial status.'
      };
    }
  }

  const nowIso = new Date().toISOString();
  const dbSubStatus = cleanStatus === 'trial_active' ? 'trial' : cleanStatus;
  assessmentDb.runTransaction((tx) => {
    const nextAcc = cleanStatus === 'suspended' ? 'suspended' : 'active';
    tx.prepare(`UPDATE schools SET account_status = ?, subscription_status = ?, updated_at = ? WHERE id = ?`)
      .run(nextAcc, dbSubStatus, nowIso, sId);
    tx.prepare(`
      INSERT INTO school_subscription_history (
        id, school_id, event_type, previous_package_tier, new_package_tier,
        previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
        subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uid('ssh'), sId, `status_${cleanStatus}`,
      school.package_tier, school.package_tier,
      school.purchased_capacity, school.purchased_capacity,
      school.price_ksh, school.price_ksh,
      dbSubStatus, ownerActor.userId || ownerActor.username || 'super_admin',
      ownerActor.role || 'super_admin',
      cleanReason || `Administrative status update to ${cleanStatus}`,
      JSON.stringify({ previousStatus: school.subscription_status, newStatus: cleanStatus }),
      nowIso
    );
    logPaymentAudit(tx, {
      schoolId: sId,
      action: 'owner_school_status_changed',
      actor: ownerActor,
      details: { previousStatus: school.subscription_status, newStatus: cleanStatus, reason: cleanReason }
    });
  });

  return { success: true, summary: getSchoolSubscriptionSummary(sId) };
}

module.exports = {
  POCHI_PAYMENT_DETAILS,
  initSchoolPaymentSchema,
  getBillingConfig,
  updateBillingConfig,
  getSchoolSubscriptionSummary,
  assertSchoolActiveEntitlement,
  submitManualPayment,
  listSchoolPayments,
  listAllPaymentsForOwner,
  approveManualPayment,
  rejectManualPayment,
  simulateSchoolTrialStateForLocalTest,
  setSchoolStatusByOwner,
  formatEatDate
};

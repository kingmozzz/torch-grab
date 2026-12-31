/**
 * Torch Grab — Payment Provider Abstraction Layer
 *
 * Designed cleanly for Stripe and M-Pesa (Safaricom Daraja) integration.
 * - Never stores raw bank card numbers, CVVs, expiry dates, or M-Pesa PINs.
 * - Never simulates fake successful live charges when credentials are unset.
 * - Verifies webhook HMAC-SHA256 signatures with timing-safe comparison.
 * - Enforces idempotency via SQLite `payment_webhook_events` and `payment_transactions`.
 */

'use strict';

const crypto = require('crypto');
const platformConfig = require('./platform_config');
const assessmentDb = require('./assessment_db');

const SENSITIVE_PAYMENT_FIELDS = new Set([
  'cardnumber', 'card_number', 'pan', 'cvv', 'cvc', 'securitycode',
  'expiry', 'expirymonth', 'expiryyear', 'mpesapin', 'mpesa_pin', 'pin'
]);

/**
 * Inspect a request object for forbidden raw card/PIN attributes before touching any logic.
 */
function detectForbiddenRawPaymentData(body) {
  if (!body || typeof body !== 'object') return [];
  const found = [];
  for (const key of Object.keys(body)) {
    if (SENSITIVE_PAYMENT_FIELDS.has(String(key).toLowerCase())) {
      found.push(key);
    }
  }
  return found;
}

/**
 * Timing-safe HMAC-SHA256 verification supporting either `t=...,v1=...` or hex digest headers.
 */
function verifyWebhookHmacSignature(rawBody, signatureHeader, secret) {
  if (!rawBody || !signatureHeader || !secret) return false;
  try {
    const sigStr = String(signatureHeader).trim();
    const rawStr = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8');

    // Support Stripe-style "t=timestamp,v1=signature" (with ±300s replay protection) as well as raw hex "sha256=..." or hex digest
    let signedPayload = rawStr;
    let candidateHex = sigStr.replace(/^sha256=/i, '');
    if (sigStr.includes('v1=')) {
      const parts = Object.fromEntries(
        sigStr.split(',').map(p => p.split('=').map(s => String(s || '').trim()))
      );
      if (!parts.v1 || !parts.t) return false;
      const tsSec = Number(parts.t);
      const nowSec = Math.floor(Date.now() / 1000);
      if (!Number.isFinite(tsSec) || Math.abs(nowSec - tsSec) > 300) {
        return false; // Reject stale/replayed signed timestamps outside ±5 minute window
      }
      signedPayload = `${parts.t}.${rawStr}`;
      candidateHex = parts.v1;
    }

    const expectedHex = crypto.createHmac('sha256', String(secret)).update(signedPayload, 'utf8').digest('hex');
    const a = Buffer.from(candidateHex, 'hex');
    const b = Buffer.from(expectedHex, 'hex');
    if (a.length === 0 || a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch (_err) {
    return false;
  }
}

function getBillingCapabilities() {
  const cfg = platformConfig.PAYMENT_GATEWAY_CONFIG;
  return {
    providerConfigured: cfg.paymentProviderConfigured,
    autoBillingActive: cfg.autoBillingActive,
    providers: {
      stripe: {
        configured: cfg.stripeConfigured,
        status: cfg.stripeConfigured ? 'configured' : 'pending_integration'
      },
      mpesa: {
        configured: cfg.mpesaConfigured,
        status: cfg.mpesaConfigured ? 'configured' : 'pending_integration'
      }
    },
    currency: platformConfig.CURRENCY_CONFIG.code,
    schoolCurrency: platformConfig.SCHOOL_CURRENCY_CONFIG.code,
    schoolCurrencySymbol: platformConfig.SCHOOL_CURRENCY_CONFIG.symbol,
    schoolPackages: platformConfig.SCHOOL_PACKAGES_ORDERED,
    trialPolicy: {
      days: platformConfig.TRIAL_DAYS,
      hours: platformConfig.TRIAL_HOURS
    },
    plans: Object.values(platformConfig.PLANS).map(p => ({
      id: p.id,
      role: p.role,
      name: p.name,
      amountUsd: p.amountUsd,
      priceFormatted: p.priceFormatted,
      trialDays: p.trialDays,
      trialHours: p.trialHours
    }))
  };
}

/**
 * Initiates a hosted checkout session ONLY when a verified provider is configured.
 * When unconfigured (`pending_integration`), returns honest structured status and NEVER simulates a charge.
 */
function createCheckoutSession({ user, planId = null, provider = 'stripe', idempotencyKey = null }) {
  if (!user || !user.username) {
    return { success: false, statusCode: 401, error: 'Authentication required.' };
  }
  const plan = platformConfig.getPlanForAccount({
    role: user.role,
    planId: planId || user.plan,
    connectedToSchool: Boolean(user.connectedToSchool)
  });

  if (!plan || plan.amountUsd <= 0) {
    return {
      success: true,
      statusCode: 200,
      freeTier: true,
      planId: plan ? plan.id : 'free',
      priceFormatted: 'Free',
      message: 'This account role is permanently free and does not require payment.'
    };
  }

  const cfg = platformConfig.PAYMENT_GATEWAY_CONFIG;
  const chosenProvider = String(provider || 'stripe').toLowerCase() === 'mpesa' ? 'mpesa' : 'stripe';
  const providerReady = chosenProvider === 'stripe' ? cfg.stripeConfigured : cfg.mpesaConfigured;

  if (!providerReady) {
    return {
      success: false,
      statusCode: 501,
      configured: false,
      status: 'pending_integration',
      provider: chosenProvider,
      planId: plan.id,
      amountUsd: plan.amountUsd,
      currency: platformConfig.CURRENCY_CONFIG.code,
      priceFormatted: plan.priceFormatted,
      message: 'Payment provider integration is pending (Stripe / M-Pesa credentials are not configured on this environment). No payment was processed and no billing details were collected.'
    };
  }

  const txId = `tx_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const txRes = assessmentDb.upsertPaymentTransactionSql({
    id: txId,
    idempotencyKey: idempotencyKey || `chk_${user.username}_${plan.id}_${Date.now()}`,
    username: user.username,
    userId: user.id || user.username,
    planId: plan.id,
    provider: chosenProvider,
    amountUsd: plan.amountUsd,
    currency: platformConfig.CURRENCY_CONFIG.code,
    status: 'checkout_created',
    metadata: { role: user.role, priceFormatted: plan.priceFormatted }
  });

  return {
    success: true,
    statusCode: 200,
    configured: true,
    idempotentReplay: txRes.idempotentReplay,
    transaction: txRes.transaction
  };
}

/**
 * Initiates a School Subscription checkout / renewal / capacity upgrade session in Kenyan Shillings (KSh).
 * ALWAYS calculates package & KSh price strictly on the backend from studentCapacity.
 * NEVER simulates a fake successful payment when Stripe / M-Pesa credentials are unset.
 */
function createSchoolCheckoutSession({
  school,
  headteacherUser,
  transactionType = 'renewal',
  requestedCapacity = null,
  provider = 'mpesa',
  idempotencyKey = null
}) {
  if (!school || !school.id) {
    return { success: false, statusCode: 404, error: 'School record not found.' };
  }
  if (!headteacherUser || !headteacherUser.username) {
    return { success: false, statusCode: 401, error: 'Head Teacher authentication required.' };
  }

  const targetCapacity = requestedCapacity !== null && requestedCapacity !== undefined
    ? Number(requestedCapacity)
    : Number(school.purchasedCapacity || 0);
  const calc = platformConfig.calculateSchoolPackage(targetCapacity);
  if (!calc.valid) {
    return { success: false, statusCode: 400, code: 'INVALID_CAPACITY', error: calc.error };
  }

  const capStats = assessmentDb.getSchoolCapacityStats(school.id);
  if (capStats && calc.studentCapacity < capStats.connectedStudents) {
    return {
      success: false,
      statusCode: 400,
      code: 'CAPACITY_BELOW_ENROLLED',
      error: `Requested capacity (${calc.studentCapacity}) cannot be lower than currently connected students (${capStats.connectedStudents}).`
    };
  }

  const cfg = platformConfig.PAYMENT_GATEWAY_CONFIG;
  const chosenProvider = String(provider || 'mpesa').toLowerCase() === 'stripe' ? 'stripe' : 'mpesa';
  const providerReady = chosenProvider === 'stripe' ? cfg.stripeConfigured : cfg.mpesaConfigured;
  const cleanType = ['initial_subscription', 'renewal', 'capacity_upgrade'].includes(transactionType)
    ? transactionType
    : 'renewal';
  const effectiveKey = idempotencyKey || `sch_${school.id}_${cleanType}_${calc.studentCapacity}_${Date.now()}`;

  if (!providerReady) {
    // Record transparent pending_integration payment intent without EVER activating or marking paid
    const intentRes = assessmentDb.createSchoolPaymentTransactionAtomic({
      idempotencyKey: effectiveKey,
      schoolId: school.id,
      headteacherUserId: headteacherUser.id || headteacherUser.username,
      headteacherUsername: headteacherUser.username,
      transactionType: cleanType,
      studentCapacity: calc.studentCapacity,
      provider: chosenProvider,
      status: 'pending_integration',
      metadata: {
        packageName: calc.packageName,
        pricePerTermFormatted: calc.pricePerTermFormatted,
        providerConfigured: false
      }
    });

    return {
      success: false,
      statusCode: 501,
      configured: false,
      status: 'pending_integration',
      provider: chosenProvider,
      schoolId: school.id,
      transactionType: cleanType,
      packageTier: calc.tier,
      packageName: calc.packageName,
      studentCapacity: calc.studentCapacity,
      amountKsh: calc.priceKsh,
      currency: 'KES',
      currencySymbol: 'KSh',
      priceFormatted: calc.priceFormatted,
      pricePerTermFormatted: calc.pricePerTermFormatted,
      transaction: intentRes.success ? intentRes.transaction : null,
      message: `Live ${chosenProvider === 'mpesa' ? 'M-Pesa Daraja' : 'Stripe'} payment gateway credentials are not yet configured in this local environment. Your quote (${calc.packageName} — ${calc.pricePerTermFormatted} for ${calc.studentCapacity} students) has been logged without charging or altering your subscription.`
    };
  }

  const txRes = assessmentDb.createSchoolPaymentTransactionAtomic({
    idempotencyKey: effectiveKey,
    schoolId: school.id,
    headteacherUserId: headteacherUser.id || headteacherUser.username,
    headteacherUsername: headteacherUser.username,
    transactionType: cleanType,
    studentCapacity: calc.studentCapacity,
    provider: chosenProvider,
    status: 'pending',
    providerSessionId: `sess_${chosenProvider}_${crypto.randomBytes(8).toString('hex')}`,
    metadata: {
      packageName: calc.packageName,
      pricePerTermFormatted: calc.pricePerTermFormatted
    }
  });
  if (!txRes.success) return txRes;

  return {
    success: true,
    statusCode: 200,
    configured: true,
    idempotentReplay: Boolean(txRes.idempotent),
    transaction: txRes.transaction,
    package: calc
  };
}

/**
 * Processes an inbound provider webhook cleanly using HMAC verification and SQLite idempotency.
 */
function handleWebhookEvent({ provider, rawBody, signatureHeader, payload, secretOverride = null }) {
  const cleanProvider = String(provider || '').toLowerCase() === 'mpesa' ? 'mpesa' : 'stripe';
  const secret = secretOverride !== null
    ? secretOverride
    : (cleanProvider === 'stripe' ? process.env.STRIPE_WEBHOOK_SECRET : process.env.MPESA_WEBHOOK_SECRET);

  if (!secret) {
    return {
      success: false,
      statusCode: 503,
      code: 'WEBHOOK_SECRET_UNCONFIGURED',
      error: `${cleanProvider.toUpperCase()} webhook secret is not configured.`
    };
  }

  const signatureVerified = verifyWebhookHmacSignature(rawBody, signatureHeader, secret);
  const bodyObj = payload && typeof payload === 'object' ? payload : {};
  const eventId = String(bodyObj.id || bodyObj.eventId || '').trim();
  const eventType = String(bodyObj.type || bodyObj.eventType || 'unknown').trim();
  const payloadHash = crypto.createHash('sha256').update(typeof rawBody === 'string' ? rawBody : JSON.stringify(bodyObj)).digest('hex');

  if (!signatureVerified) {
    if (eventId) {
      assessmentDb.processPaymentWebhookEventAtomic({
        eventId: `rej_${eventId}_${Date.now()}`,
        provider: cleanProvider,
        eventType,
        signatureVerified: false,
        payloadHash,
        username: bodyObj.username || bodyObj.data?.username || null
      });
    }
    return {
      success: false,
      statusCode: 401,
      code: 'INVALID_WEBHOOK_SIGNATURE',
      error: 'Webhook signature verification failed.'
    };
  }

  if (!eventId) {
    return {
      success: false,
      statusCode: 400,
      code: 'MISSING_EVENT_ID',
      error: 'Webhook event ID is required for idempotent processing.'
    };
  }

  const eventData = bodyObj.data || bodyObj;

  // Route School Subscription Webhooks (KSh / KES) cleanly to SQLite school_payment_transactions
  const isSchoolEvent = Boolean(
    eventData.entityType === 'school' ||
    eventData.schoolId ||
    (eventData.metadata && eventData.metadata.schoolId) ||
    eventType.startsWith('school.')
  );
  if (isSchoolEvent) {
    const schoolId = eventData.schoolId || eventData.metadata?.schoolId || null;
    const txId = eventData.transactionId || eventData.metadata?.transactionId || null;
    const requestedCapacity = eventData.studentCapacity || eventData.requestedCapacity || eventData.metadata?.studentCapacity || null;
    const amountKsh = eventData.amountKsh !== undefined ? Number(eventData.amountKsh) : (eventData.amount !== undefined ? Number(eventData.amount) : null);
    const currency = eventData.currency || 'KES';
    const providerReference = eventData.providerReference || eventData.mpesaReceiptNumber || eventData.paymentIntentId || eventId;
    const failureReason = eventData.failureReason || eventData.reason || null;

    let outcome = 'pending';
    if (['school.payment.succeeded', 'checkout.session.completed', 'payment.succeeded', 'mpesa.stk.succeeded'].includes(eventType)) {
      outcome = 'succeeded';
    } else if (['school.payment.failed', 'invoice.payment_failed', 'payment.failed', 'mpesa.stk.failed'].includes(eventType)) {
      outcome = 'failed';
    } else if (['school.payment.pending', 'payment.pending'].includes(eventType)) {
      outcome = 'pending';
    }

    const schoolResult = assessmentDb.processSchoolPaymentWebhookAtomic({
      eventId,
      provider: cleanProvider,
      eventType,
      signatureVerified: true,
      payloadHash,
      transactionId: txId,
      schoolId,
      providerReference,
      outcome,
      amountKsh,
      currency,
      requestedCapacity,
      failureReason,
      rawMetadata: eventData.metadata || {}
    });

    if (!schoolResult.success) {
      return {
        success: false,
        statusCode: schoolResult.statusCode || 400,
        code: schoolResult.code || 'SCHOOL_WEBHOOK_REJECTED',
        error: schoolResult.error
      };
    }

    return {
      success: true,
      statusCode: 200,
      entityType: 'school',
      duplicateEvent: Boolean(schoolResult.duplicate),
      outcome: schoolResult.outcome || outcome,
      schoolId: schoolResult.schoolId || schoolId,
      receiptNumber: schoolResult.receiptNumber || null,
      transaction: schoolResult.transaction || null,
      processedStatus: schoolResult.processedStatus
    };
  }

  const targetUsername = eventData.username || eventData.metadata?.username || null;
  const transactionId = eventData.transactionId || eventData.paymentIntentId || null;
  const planId = eventData.planId || 'independent_learning';
  const plan = platformConfig.getPlanById(planId);
  const amountUsd = Number(eventData.amountUsd || plan?.amountUsd || 0);

  let targetSubStatus = null;
  let refundAmountUsd = 0;
  let refundReason = null;
  let emailTemplate = null;

  if (eventType === 'checkout.session.completed' || eventType === 'payment.succeeded') {
    targetSubStatus = platformConfig.SUBSCRIPTION_STATES.ACTIVE_PAID;
    emailTemplate = 'payment_succeeded';
  } else if (eventType === 'invoice.payment_succeeded' || eventType === 'subscription.renewed') {
    targetSubStatus = platformConfig.SUBSCRIPTION_STATES.ACTIVE_PAID;
    emailTemplate = 'subscription_renewed';
  } else if (eventType === 'invoice.payment_failed' || eventType === 'payment.failed') {
    targetSubStatus = platformConfig.SUBSCRIPTION_STATES.PAYMENT_FAILED;
    emailTemplate = 'payment_failed';
  } else if (eventType === 'customer.subscription.deleted' || eventType === 'subscription.cancelled') {
    targetSubStatus = platformConfig.SUBSCRIPTION_STATES.CANCELLED;
    emailTemplate = 'account_cancellation_confirmation';
  } else if (eventType === 'charge.refunded' || eventType === 'payment.refunded') {
    targetSubStatus = platformConfig.SUBSCRIPTION_STATES.CANCELLED;
    refundAmountUsd = Number(eventData.refundAmountUsd || amountUsd);
    refundReason = eventData.reason || 'Provider refund processed';
    emailTemplate = 'account_cancellation_confirmation';
  }

  const result = assessmentDb.processPaymentWebhookEventAtomic({
    eventId,
    provider: cleanProvider,
    eventType,
    signatureVerified: true,
    payloadHash,
    transactionId,
    username: targetUsername,
    planId,
    amountUsd,
    targetSubStatus,
    refundAmountUsd,
    refundReason
  });

  if (result.accepted && targetUsername && targetSubStatus) {
    assessmentDb.recordAuditEvent({
      eventType: `payment.webhook.${eventType}`,
      actorUsername: targetUsername,
      actorRole: 'system_webhook',
      resourceType: 'subscription',
      resourceId: transactionId || eventId,
      details: { provider: cleanProvider, targetSubStatus, duplicateEvent: result.duplicateEvent }
    });
  }

  return {
    success: true,
    statusCode: 200,
    duplicateEvent: Boolean(result.duplicateEvent),
    event: result.event,
    emailEvent: (!result.duplicateEvent && emailTemplate && targetUsername) ? {
      template: emailTemplate,
      eventId,
      username: targetUsername,
      planId,
      planName: plan?.name || 'Torch Grab Independent Learner',
      amountUsd,
      amountFormatted: platformConfig.formatUsd(amountUsd),
      currency: platformConfig.CURRENCY_CONFIG.code,
      transactionReference: transactionId || eventId,
      failureReason: eventData.failureReason || eventData.reason || ''
    } : null
  };
}

module.exports = {
  detectForbiddenRawPaymentData,
  verifyWebhookHmacSignature,
  getBillingCapabilities,
  createCheckoutSession,
  createSchoolCheckoutSession,
  handleWebhookEvent
};

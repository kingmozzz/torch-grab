/**
 * Torch Grab — Private Super Admin Control Centre HTTP & API Router
 *
 * Strictly protected by server-side SQLite-backed Super Admin session verification
 * (`tg_super_admin_session` HttpOnly cookie or Bearer token) + CSRF Origin guard +
 * immutable audit logging + security escalation alerting.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const superAdminService = require('./super_admin_service');
const schoolPaymentService = require('./school_payment_service');
const manualPaymentService = require('./manual_payment_verification_service');

function getClientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}

function extractSuperAdminToken(req, parseCookies) {
  const cookies = typeof parseCookies === 'function' ? parseCookies(req) : {};
  const cookieTok = cookies && cookies['tg_super_admin_session'] ? String(cookies['tg_super_admin_session']).trim() : '';
  if (cookieTok) return cookieTok;
  const authHeader = String(req.headers['authorization'] || '');
  if (authHeader.startsWith('Bearer ')) {
    const b = authHeader.slice(7).trim();
    if (b) return b;
  }
  return '';
}

function isCsrfOriginValid(req) {
  const origin = String(req.headers['origin'] || '').trim();
  const referer = String(req.headers['referer'] || '').trim();
  const host = String(req.headers['host'] || '').trim().toLowerCase();
  if (!origin && !referer) return true; // Non-browser CLI / same-origin fetch without Origin
  try {
    if (origin) {
      const u = new URL(origin);
      if (u.host.toLowerCase() !== host) return false;
    }
    if (!origin && referer) {
      const r = new URL(referer);
      if (r.host.toLowerCase() !== host) return false;
    }
    return true;
  } catch (_e) {
    return false;
  }
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function sendForbiddenHtml(res, ordinaryUser) {
  res.writeHead(403, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store, private',
    'X-Robots-Tag': 'noindex, nofollow, noarchive'
  });
  res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>403 Forbidden — Private Super Admin Control Centre</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0B192C; color: #F8FAFC; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; }
    .card { max-width: 480px; width: 100%; background: #10243A; border: 1px solid rgba(255,255,255,0.1); border-radius: 18px; padding: 32px; text-align: center; box-shadow: 0 24px 48px rgba(0,0,0,0.45); }
    .pill { display: inline-block; padding: 5px 12px; border-radius: 999px; background: rgba(239,68,68,0.16); color: #FCA5A5; border: 1px solid rgba(239,68,68,0.35); font-size: 12px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 16px; }
    h1 { margin: 0 0 10px; font-size: 22px; color: #FFFFFF; }
    p { margin: 0 0 20px; font-size: 14px; color: #CBD5E1; line-height: 1.6; }
    a { display: inline-block; padding: 11px 20px; border-radius: 10px; background: #128F88; color: #FFFFFF; text-decoration: none; font-weight: 700; font-size: 14px; }
    a:hover { background: #0D756F; }
  </style>
</head>
<body>
  <div class="card">
    <div class="pill">403 Forbidden</div>
    <h1>Super Admin Access Required</h1>
    <p>This private control centre is strictly restricted to the authorised Torch Grab Super Admin. Your current account (${escapeHtml(ordinaryUser?.role || 'standard user')}) does not have administrative clearance, and this attempt has been logged.</p>
    <a href="/">Return to Torch Grab</a>
  </div>
</body>
</html>`);
}

function recordUnauthorizedAttempt(req, pathname, ordinarySession) {
  const ip = getClientIp(req);
  const actorName = ordinarySession?.username || 'unauthenticated';
  const actorRole = ordinarySession?.role || ordinarySession?.user?.role || 'anonymous';
  try {
    superAdminService.appendAuditLog({
      actorUsername: actorName,
      actorRole,
      action: 'security.unauthorized_super_admin_access',
      targetType: 'route',
      targetId: pathname,
      ipAddress: ip,
      details: { method: req.method, path: pathname, role: actorRole }
    });
    if (ordinarySession) {
      superAdminService.createSuperAdminNotification({
        idempotencyKey: `sec_unauth_${actorName}_${pathname}_${Math.floor(Date.now() / 60000)}`,
        category: 'security',
        severity: 'critical',
        title: `Unauthorised Super Admin Access Attempt (${actorName})`,
        message: `Account "${actorName}" (role: ${actorRole}) attempted to access ${req.method} ${pathname} from ${ip} and was blocked with 403 Forbidden.`,
        entityType: 'security',
        entityId: pathname,
        actionTab: 'security'
      });
    }
  } catch (_e) {}
}

async function handleSuperAdminRoute(req, res, pathname, searchParams, deps) {
  const {
    PUBLIC_DIR,
    loadDb,
    saveDb,
    parseBody,
    parseCookies,
    sendJson,
    getSessionUser,
    getSecureCookieSuffix,
    teacherData,
    emailService,
    testingMode,
    notificationService
  } = deps;

  const lowerPath = String(pathname || '').toLowerCase();
  const isSuperAdminPage = lowerPath === '/super-admin' || lowerPath === '/super-admin/' || lowerPath === '/super-admin.html' || lowerPath.startsWith('/super-admin/');
  const isSuperAdminApi = lowerPath === '/api/super-admin' || lowerPath.startsWith('/api/super-admin/');

  if (!isSuperAdminPage && !isSuperAdminApi) {
    return false;
  }

  // Always prevent indexing & caching of private Super Admin routes
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Cache-Control', 'no-store, private');

  const rawToken = extractSuperAdminToken(req, parseCookies);
  const verified = rawToken ? superAdminService.verifySuperAdminSession(rawToken) : null;

  // 1. PRIVATE PAGE ROUTE: GET /super-admin
  if (isSuperAdminPage) {
    if (!verified || verified.role !== 'super_admin') {
      // Distinguish ordinary authenticated user (403 Forbidden + security alert) vs unauthenticated visitor (302 Login)
      const db = loadDb();
      const ordinarySession = getSessionUser(req, db);
      if (ordinarySession) {
        recordUnauthorizedAttempt(req, pathname, ordinarySession);
        sendForbiddenHtml(res, ordinarySession);
        return true;
      }
      res.writeHead(302, { 'Location': '/login?portal=super_admin' });
      res.end();
      return true;
    }

    const htmlCandidates = [
      path.join(__dirname, 'super-admin.html'),
      path.join(PUBLIC_DIR, 'super-admin.html')
    ];
    const htmlPath = htmlCandidates.find(p => fs.existsSync(p));
    if (!htmlPath) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Super Admin Control Centre interface not found.');
      return true;
    }
    const content = fs.readFileSync(htmlPath);
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, private',
      'X-Robots-Tag': 'noindex, nofollow, noarchive'
    });
    res.end(content);
    return true;
  }

  // 2. PRIVATE API ROUTES: /api/super-admin/*
  if (!verified || verified.role !== 'super_admin') {
    const db = loadDb();
    const ordinarySession = getSessionUser(req, db);
    recordUnauthorizedAttempt(req, pathname, ordinarySession);
    if (ordinarySession) {
      sendJson(res, 403, {
        success: false,
        code: 'SUPER_ADMIN_FORBIDDEN',
        error: 'Forbidden. Super Admin server-side clearance is required for this endpoint.'
      });
      return true;
    }
    sendJson(res, 401, {
      success: false,
      code: 'SUPER_ADMIN_AUTH_REQUIRED',
      error: 'Authentication required. Please sign in with authorised Super Admin credentials.'
    });
    return true;
  }

  // CSRF Origin/Referer check on all mutating Super Admin API actions
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !isCsrfOriginValid(req)) {
    superAdminService.appendAuditLog({
      actorId: verified.id,
      actorUsername: verified.username,
      actorRole: 'super_admin',
      action: 'security.csrf_origin_blocked',
      targetType: 'route',
      targetId: pathname,
      ipAddress: getClientIp(req),
      details: { origin: req.headers['origin'] || '', host: req.headers['host'] || '' }
    });
    sendJson(res, 403, { success: false, code: 'CSRF_ORIGIN_MISMATCH', error: 'Cross-origin administrative mutation blocked.' });
    return true;
  }

  const actor = {
    id: verified.id,
    username: verified.username,
    displayName: verified.displayName,
    role: 'super_admin',
    ipAddress: getClientIp(req)
  };

  // GET /api/super-admin/me
  if (req.method === 'GET' && pathname === '/api/super-admin/me') {
    const caps = superAdminService.getSuperAdminCapabilities();
    sendJson(res, 200, {
      success: true,
      account: {
        id: verified.id,
        username: verified.username,
        displayName: verified.displayName,
        role: 'super_admin',
        isSuperAdmin: true,
        capabilities: caps.capabilities
      },
      sessionExpiresAt: verified.expiresAt
    });
    return true;
  }

  // GET /api/super-admin/accounts (Safe dual Super Admin roster & permission parity check — ZERO password hashes)
  if (req.method === 'GET' && pathname === '/api/super-admin/accounts') {
    sendJson(res, 200, superAdminService.listAuthorizedSuperAdmins());
    return true;
  }

  // POST /api/super-admin/logout
  if (req.method === 'POST' && pathname === '/api/super-admin/logout') {
    superAdminService.revokeSuperAdminSession(rawToken, actor.ipAddress);
    const secSuffix = getSecureCookieSuffix(req);
    const clearNames = ['tg_super_admin_session', 'myro_owner_session', 'myro_session', 'myro_admin_session'];
    res.setHeader(
      'Set-Cookie',
      clearNames.map(c => `${c}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${secSuffix}`)
    );
    sendJson(res, 200, { success: true, redirect: '/login?logged_out=1', message: 'Super Admin session securely terminated.' });
    return true;
  }

  // GET /api/super-admin/overview
  if (req.method === 'GET' && pathname === '/api/super-admin/overview') {
    const rangeDays = Number(searchParams.get('rangeDays') || 30);
    const data = superAdminService.getDashboardOverview({ loadDb, teacherData, rangeDays });
    sendJson(res, 200, data);
    return true;
  }

  // GET /api/super-admin/schools
  if (req.method === 'GET' && pathname === '/api/super-admin/schools') {
    const data = superAdminService.listSchoolsDetailed({
      loadDb,
      teacherData,
      filter: searchParams.get('filter') || 'all',
      search: searchParams.get('search') || '',
      sort: searchParams.get('sort') || 'newest',
      page: Number(searchParams.get('page') || 1),
      pageSize: Number(searchParams.get('pageSize') || 20)
    });
    sendJson(res, 200, data);
    return true;
  }

  // POST /api/super-admin/schools/:id/status (Controlled Suspend / Reactivate / Status Update)
  if (req.method === 'POST' && pathname.startsWith('/api/super-admin/schools/') && pathname.endsWith('/status')) {
    const schoolId = decodeURIComponent(pathname.replace('/api/super-admin/schools/', '').replace(/\/status$/, '').trim());
    const body = await parseBody(req);
    if (body.confirmed !== true) {
      sendJson(res, 400, { success: false, error: 'Explicit confirmation is required before changing a school account status.' });
      return true;
    }
    const targetStatus = String(body.status || '').trim().toLowerCase();
    const reason = String(body.reason || '').trim();
    const result = schoolPaymentService.setSchoolStatusByOwner(
      schoolId,
      { status: targetStatus, reason },
      { userId: actor.id, username: actor.username, displayName: actor.displayName, role: 'super_admin' }
    );
    if (!result.success) {
      sendJson(res, result.statusCode || 400, result);
      return true;
    }
    superAdminService.appendAuditLog({
      actorUsername: actor.username,
      actorRole: 'super_admin',
      action: `school.status_${targetStatus}`,
      targetType: 'school',
      targetId: schoolId,
      ipAddress: actor.ipAddress,
      details: { status: targetStatus, reason }
    });
    superAdminService.createSuperAdminNotification({
      idempotencyKey: `sa_school_status_${schoolId}_${targetStatus}_${Date.now()}`,
      category: 'school_activity',
      severity: targetStatus === 'suspended' ? 'warning' : 'info',
      title: `School Status Updated (${targetStatus})`,
      message: `School ${result.summary?.school?.name || schoolId} status was set to ${targetStatus} by ${actor.username}.${reason ? ' Reason: ' + reason : ''}`,
      entityType: 'school',
      entityId: schoolId,
      actionTab: 'schools'
    });
    sendJson(res, 200, result);
    return true;
  }

  // GET /api/super-admin/schools/:id
  if (req.method === 'GET' && pathname.startsWith('/api/super-admin/schools/')) {
    const schoolId = decodeURIComponent(pathname.replace('/api/super-admin/schools/', '').trim());
    const data = superAdminService.getSchoolProfile(schoolId, { loadDb, teacherData });
    sendJson(res, data.success ? 200 : (data.statusCode || 404), data);
    return true;
  }

  // GET /api/super-admin/users
  if (req.method === 'GET' && pathname === '/api/super-admin/users') {
    const data = superAdminService.listUsersByRole({
      loadDb,
      teacherData,
      roleTab: searchParams.get('role') || 'all',
      status: searchParams.get('status') || 'all',
      search: searchParams.get('search') || '',
      page: Number(searchParams.get('page') || 1),
      pageSize: Number(searchParams.get('pageSize') || 25)
    });
    sendJson(res, 200, data);
    return true;
  }

  // POST /api/super-admin/users/:id/status (Controlled Suspend / Reactivate User)
  if (req.method === 'POST' && pathname.startsWith('/api/super-admin/users/') && pathname.endsWith('/status')) {
    const userId = decodeURIComponent(pathname.replace('/api/super-admin/users/', '').replace(/\/status$/, '').trim());
    const body = await parseBody(req);
    if (body.confirmed !== true) {
      sendJson(res, 400, { success: false, error: 'Explicit confirmation is required before modifying a user account status.' });
      return true;
    }
    const result = superAdminService.setUserAccountStatus(
      userId,
      { action: body.action, reason: body.reason },
      actor,
      { loadDb, saveDb, ipAddress: actor.ipAddress }
    );
    sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    return true;
  }

  // GET /api/super-admin/users/:id
  if (req.method === 'GET' && pathname.startsWith('/api/super-admin/users/')) {
    const userId = decodeURIComponent(pathname.replace('/api/super-admin/users/', '').trim());
    const data = superAdminService.getUserProfile(userId, { loadDb, teacherData });
    sendJson(res, data.success ? 200 : (data.statusCode || 404), data);
    return true;
  }

  // GET /api/super-admin/finance
  if (req.method === 'GET' && pathname === '/api/super-admin/finance') {
    const data = superAdminService.getFinancialControlCentre({
      loadDb,
      dateFrom: searchParams.get('from') || '',
      dateTo: searchParams.get('to') || ''
    });
    sendJson(res, 200, data);
    return true;
  }

  // POST /api/super-admin/finance/expenses
  if (req.method === 'POST' && pathname === '/api/super-admin/finance/expenses') {
    const body = await parseBody(req);
    const result = superAdminService.recordExpense(body, actor, actor.ipAddress);
    sendJson(res, result.success ? 201 : (result.statusCode || 400), result);
    return true;
  }

  // POST /api/super-admin/finance/refunds
  if (req.method === 'POST' && pathname === '/api/super-admin/finance/refunds') {
    const body = await parseBody(req);
    const result = superAdminService.recordRefund(body, actor, actor.ipAddress);
    sendJson(res, result.success ? 201 : (result.statusCode || 400), result);
    return true;
  }

  // GET /api/super-admin/finance/export (CSV download — audit logged)
  if (req.method === 'GET' && pathname === '/api/super-admin/finance/export') {
    const expRes = superAdminService.exportFinancialCsv({
      loadDb,
      dateFrom: searchParams.get('from') || '',
      dateTo: searchParams.get('to') || ''
    }, actor, actor.ipAddress);
    const buf = Buffer.from('\uFEFF' + String(expRes.csv || ''), 'utf8');
    const fname = expRes.filename || `torch-grab-financial-report-${new Date().toISOString().slice(0, 10)}.csv`;
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${fname}"`,
      'Content-Length': buf.length,
      'Cache-Control': 'no-store, private'
    });
    res.end(buf);
    return true;
  }

  // ===========================================================================
  // UNIFIED MANUAL PAYMENT VERIFICATION QUEUE (Head Teachers + Independent Learners)
  // ===========================================================================

  // GET /api/super-admin/manual-payments
  if (req.method === 'GET' && pathname === '/api/super-admin/manual-payments') {
    const data = manualPaymentService.listUnifiedPaymentsForAdmin({
      status: searchParams.get('status') || '',
      accountType: searchParams.get('accountType') || '',
      search: searchParams.get('search') || '',
      flaggedOnly: searchParams.get('flaggedOnly') === 'true'
    });
    sendJson(res, 200, data);
    return true;
  }

  // GET /api/super-admin/manual-payments/:id/receipt (Private authenticated receipt download)
  if (req.method === 'GET' && pathname.startsWith('/api/super-admin/manual-payments/') && pathname.endsWith('/receipt')) {
    const paymentId = decodeURIComponent(pathname.replace('/api/super-admin/manual-payments/', '').replace(/\/receipt$/, '').trim());
    const rec = manualPaymentService.getPrivateReceiptFile(paymentId, { isSuperAdmin: true, username: actor.username });
    if (!rec.success) {
      sendJson(res, rec.statusCode || 404, { success: false, error: rec.error });
      return true;
    }
    superAdminService.appendAuditLog({
      actorId: actor.id,
      actorUsername: actor.username,
      actorRole: 'super_admin',
      action: 'finance.receipt_inspected',
      targetType: 'payment',
      targetId: paymentId,
      ipAddress: actor.ipAddress,
      details: { filename: rec.originalFilename, mimeType: rec.mimeType, sizeBytes: rec.sizeBytes }
    });
    res.writeHead(200, {
      'Content-Type': rec.mimeType,
      'Content-Length': rec.buffer.length,
      'Content-Disposition': `inline; filename="${String(rec.originalFilename || 'receipt').replace(/[^a-zA-Z0-9._-]/g, '_')}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store, private'
    });
    res.end(rec.buffer);
    return true;
  }

  // GET /api/super-admin/manual-payments/:id/audit
  if (req.method === 'GET' && pathname.startsWith('/api/super-admin/manual-payments/') && pathname.endsWith('/audit')) {
    const paymentId = decodeURIComponent(pathname.replace('/api/super-admin/manual-payments/', '').replace(/\/audit$/, '').trim());
    const data = manualPaymentService.listPaymentAuditHistory(paymentId === 'all' ? null : paymentId, 150);
    sendJson(res, 200, data);
    return true;
  }

  // POST /api/super-admin/manual-payments/:id/approve (ATOMIC TRANSACTION + STRICT POST-COMMIT EMAIL)
  if (req.method === 'POST' && pathname.startsWith('/api/super-admin/manual-payments/') && pathname.endsWith('/approve')) {
    const paymentId = decodeURIComponent(pathname.replace('/api/super-admin/manual-payments/', '').replace(/\/approve$/, '').trim());
    const body = await parseBody(req);
    const result = manualPaymentService.approveUnifiedPayment(
      paymentId,
      body,
      actor,
      { loadDb, saveDb, ipAddress: actor.ipAddress }
    );
    if (!result.success) {
      sendJson(res, result.statusCode || 400, result);
      return true;
    }

    const p = result.payment;
    superAdminService.appendAuditLog({
      actorId: actor.id,
      actorUsername: actor.username,
      actorRole: 'super_admin',
      action: 'finance.unified_payment_approved',
      targetType: 'payment',
      targetId: paymentId,
      ipAddress: actor.ipAddress,
      details: {
        accountType: p.accountType,
        customerUsername: p.customerUsername,
        customerName: p.customerName,
        schoolId: p.schoolId,
        amount: p.verifiedAmount,
        currency: p.currency,
        reference: p.transactionReference,
        periodEndAt: p.periodEndAt
      }
    });
    superAdminService.createSuperAdminNotification({
      idempotencyKey: `sa_upay_appr_${paymentId}`,
      category: 'financial',
      severity: 'success',
      title: `Payment Approved & Account Activated — ${p.verifiedAmountFormatted}`,
      message: `Approved ${p.accountTypeLabel} payment ${p.transactionReference} for ${p.customerName}. Active until ${p.periodEndEat || 'next cycle'}.`,
      entityType: 'payment',
      entityId: paymentId,
      actionTab: 'finance'
    });

    // STRICTLY POST-COMMIT: Enqueue & dispatch official confirmation email with retry safety.
    // Even if SMTP fails temporarily, approval & account activation STAY committed!
    let emailDispatch = { queued: false, sent: false, retryScheduled: false, error: null };
    if (p.customerEmail && emailService) {
      try {
        const appDb = loadDb();
        const baseUrl = typeof emailService.resolvePublicBaseUrl === 'function' ? emailService.resolvePublicBaseUrl(req) : (process.env.BASE_URL || `http://${req.headers.host || 'localhost:3030'}`);
        const enq = emailService.enqueueEmail(appDb, {
          to: p.customerEmail,
          template: 'payment_approved_active',
          referenceKey: `upay_appr_email_${paymentId}`,
          data: {
            customerName: p.customerName,
            accountType: p.accountType,
            accountTypeLabel: p.accountTypeLabel,
            planName: p.planName,
            amountFormatted: p.verifiedAmountFormatted,
            transactionReference: p.transactionReference,
            verifiedAtFormatted: p.reviewedAtEat,
            nextPaymentDueDateFormatted: p.periodEndEat,
            baseUrl
          }
        });
        saveDb(appDb);
        emailDispatch.queued = Boolean(enq && enq.success);
        emailDispatch.emailId = enq?.emailId || null;

        // Attempt immediate live delivery unless test explicitly triggers simulated SMTP outage (strictly blocked in cloud/production!)
        const isCloudOrProd =
          String(process.env.NODE_ENV || '').toLowerCase() === 'production' ||
          String(process.env.NETLIFY || '').toLowerCase() === 'true' ||
          Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
          Boolean(process.env.RENDER);
        if (body._simulateSmtpFailure === true && !isCloudOrProd) {
          const rec = (appDb.emailOutbox || []).find(e => e.id === enq?.emailId);
          if (rec) {
            rec.attempts = 1;
            rec.status = 'retry_scheduled';
            rec.error = 'Simulated transient SMTP failure for retry-safety verification';
            rec.nextRetryAt = new Date(Date.now() + 30000).toISOString();
            saveDb(appDb);
          }
          emailDispatch.sent = false;
          emailDispatch.retryScheduled = true;
          emailDispatch.error = 'Simulated transient SMTP failure — payment approval remains committed and email is queued for automatic retry.';
        } else {
          const proc = await emailService.processOutbox(appDb, 5);
          saveDb(appDb);
          const rec = (appDb.emailOutbox || []).find(e => e.id === enq?.emailId);
          emailDispatch.sent = rec?.status === 'sent' || proc.sent > 0;
          emailDispatch.retryScheduled = rec?.status === 'retry_scheduled';
          emailDispatch.error = rec?.error || null;
        }
      } catch (mailErr) {
        emailDispatch.retryScheduled = true;
        emailDispatch.error = mailErr.message;
      }
    }

    sendJson(res, 200, { ...result, emailDispatch });
    return true;
  }

  // POST /api/super-admin/manual-payments/:id/under-review
  if (req.method === 'POST' && pathname.startsWith('/api/super-admin/manual-payments/') && pathname.endsWith('/under-review')) {
    const paymentId = decodeURIComponent(pathname.replace('/api/super-admin/manual-payments/', '').replace(/\/under-review$/, '').trim());
    const body = await parseBody(req);
    const result = manualPaymentService.markUnifiedPaymentUnderReview(paymentId, body, actor, actor.ipAddress);
    if (!result.success) {
      sendJson(res, result.statusCode || 400, result);
      return true;
    }
    const p = result.payment;
    superAdminService.appendAuditLog({
      actorId: actor.id,
      actorUsername: actor.username,
      actorRole: 'super_admin',
      action: 'finance.unified_payment_under_review',
      targetType: 'payment',
      targetId: paymentId,
      ipAddress: actor.ipAddress,
      details: { reference: p.transactionReference, note: p.reviewNote }
    });
    if (p.customerEmail && emailService) {
      try {
        const appDb = loadDb();
        const baseUrl = typeof emailService.resolvePublicBaseUrl === 'function' ? emailService.resolvePublicBaseUrl(req) : (process.env.BASE_URL || `http://${req.headers.host || 'localhost:3030'}`);
        emailService.enqueueEmail(appDb, {
          to: p.customerEmail,
          template: 'payment_under_review_notice',
          referenceKey: `upay_ur_email_${paymentId}`,
          data: {
            customerName: p.customerName,
            accountType: p.accountType,
            planName: p.planName,
            amountFormatted: p.submittedAmountFormatted,
            transactionReference: p.transactionReference,
            reviewNote: p.reviewNote,
            baseUrl
          }
        });
        saveDb(appDb);
        try { await emailService.processOutbox(appDb, 5); saveDb(appDb); } catch (_mErr2) {}
      } catch (_mErr) {}
    }
    sendJson(res, 200, result);
    return true;
  }

  // POST /api/super-admin/manual-payments/:id/reject
  if (req.method === 'POST' && pathname.startsWith('/api/super-admin/manual-payments/') && pathname.endsWith('/reject')) {
    const paymentId = decodeURIComponent(pathname.replace('/api/super-admin/manual-payments/', '').replace(/\/reject$/, '').trim());
    const body = await parseBody(req);
    const result = manualPaymentService.rejectUnifiedPayment(paymentId, body, actor, actor.ipAddress);
    if (!result.success) {
      sendJson(res, result.statusCode || 400, result);
      return true;
    }
    const p = result.payment;
    superAdminService.appendAuditLog({
      actorId: actor.id,
      actorUsername: actor.username,
      actorRole: 'super_admin',
      action: 'finance.unified_payment_rejected',
      targetType: 'payment',
      targetId: paymentId,
      ipAddress: actor.ipAddress,
      details: { reference: p.transactionReference, reason: p.rejectionReason }
    });
    superAdminService.createSuperAdminNotification({
      idempotencyKey: `sa_upay_rej_${paymentId}`,
      category: 'financial',
      severity: 'warning',
      title: `Payment Rejected — ${p.customerName}`,
      message: `Rejected ${p.accountTypeLabel} ref ${p.transactionReference}. Reason: ${p.rejectionReason}`,
      entityType: 'payment',
      entityId: paymentId,
      actionTab: 'finance'
    });
    if (p.customerEmail && emailService) {
      try {
        const appDb = loadDb();
        const baseUrl = typeof emailService.resolvePublicBaseUrl === 'function' ? emailService.resolvePublicBaseUrl(req) : (process.env.BASE_URL || `http://${req.headers.host || 'localhost:3030'}`);
        emailService.enqueueEmail(appDb, {
          to: p.customerEmail,
          template: 'payment_rejected_notice',
          referenceKey: `upay_rej_email_${paymentId}`,
          data: {
            customerName: p.customerName,
            accountType: p.accountType,
            planName: p.planName,
            amountFormatted: p.submittedAmountFormatted,
            transactionReference: p.transactionReference,
            rejectionReason: p.rejectionReason,
            baseUrl
          }
        });
        saveDb(appDb);
        try { await emailService.processOutbox(appDb, 5); saveDb(appDb); } catch (_mErr3) {}
      } catch (_mErr) {}
    }
    sendJson(res, 200, result);
    return true;
  }

  // GET /api/super-admin/payments (Legacy School Pochi La Biashara Queue)
  if (req.method === 'GET' && pathname === '/api/super-admin/payments') {
    const data = schoolPaymentService.listAllPaymentsForOwner({
      status: searchParams.get('status') || '',
      search: searchParams.get('search') || '',
      schoolId: searchParams.get('schoolId') || ''
    });
    sendJson(res, 200, data);
    return true;
  }

  // POST /api/super-admin/payments/:id/approve
  if (req.method === 'POST' && pathname.startsWith('/api/super-admin/payments/') && pathname.endsWith('/approve')) {
    const paymentId = decodeURIComponent(pathname.replace('/api/super-admin/payments/', '').replace(/\/approve$/, '').trim());
    const body = await parseBody(req);
    const result = schoolPaymentService.approveManualPayment(paymentId, body, {
      userId: actor.id,
      username: actor.username,
      displayName: actor.displayName,
      role: 'super_admin'
    });
    if (result.success) {
      superAdminService.appendAuditLog({
        actorUsername: actor.username,
        actorRole: 'super_admin',
        action: 'finance.payment_approved',
        targetType: 'payment',
        targetId: paymentId,
        ipAddress: actor.ipAddress,
        details: {
          schoolId: result.payment?.schoolId,
          schoolName: result.payment?.schoolName,
          amountKsh: result.payment?.amountPaidKsh,
          reference: result.payment?.transactionReference
        }
      });
      superAdminService.createSuperAdminNotification({
        idempotencyKey: `sa_pay_appr_${paymentId}`,
        category: 'financial',
        severity: 'success',
        title: `Confirmed Revenue — ${result.payment?.amountPaidFormatted || ''}`,
        message: `Approved Pochi La Biashara payment ${result.payment?.transactionReference} for ${result.payment?.schoolName}. School subscription is now Active.`,
        entityType: 'payment',
        entityId: paymentId,
        actionTab: 'finance'
      });
      if (notificationService && result.payment?.headteacherUsername) {
        try {
          notificationService.createNotification({
            idempotencyKey: `ht_pay_appr_${result.payment.id}`,
            recipientUsername: result.payment.headteacherUsername,
            recipientRole: 'school_admin',
            category: 'billing',
            title: `School Subscription Activated — ${result.payment.schoolName}`,
            message: `Your Pochi La Biashara payment (${result.payment.transactionReference}, ${result.payment.amountPaidFormatted}) has been verified and approved. Full school access is active until ${result.payment.periodEndEat || 'next renewal'}.`,
            actionUrl: '#subscription',
            relatedEventId: result.payment.id
          });
        } catch (_e) {}
      }
    }
    sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    return true;
  }

  // POST /api/super-admin/payments/:id/reject
  if (req.method === 'POST' && pathname.startsWith('/api/super-admin/payments/') && pathname.endsWith('/reject')) {
    const paymentId = decodeURIComponent(pathname.replace('/api/super-admin/payments/', '').replace(/\/reject$/, '').trim());
    const body = await parseBody(req);
    const result = schoolPaymentService.rejectManualPayment(paymentId, body, {
      userId: actor.id,
      username: actor.username,
      displayName: actor.displayName,
      role: 'super_admin'
    });
    if (result.success) {
      superAdminService.appendAuditLog({
        actorUsername: actor.username,
        actorRole: 'super_admin',
        action: 'finance.payment_rejected',
        targetType: 'payment',
        targetId: paymentId,
        ipAddress: actor.ipAddress,
        details: {
          schoolId: result.payment?.schoolId,
          schoolName: result.payment?.schoolName,
          reference: result.payment?.transactionReference,
          reason: result.payment?.rejectionReason
        }
      });
      superAdminService.createSuperAdminNotification({
        idempotencyKey: `sa_pay_rej_${paymentId}`,
        category: 'financial',
        severity: 'warning',
        title: `Payment Rejected — ${result.payment?.schoolName || ''}`,
        message: `Rejected payment reference ${result.payment?.transactionReference}. Reason: ${result.payment?.rejectionReason}`,
        entityType: 'payment',
        entityId: paymentId,
        actionTab: 'finance'
      });
      if (notificationService && result.payment?.headteacherUsername) {
        try {
          notificationService.createNotification({
            idempotencyKey: `ht_pay_rej_${result.payment.id}`,
            recipientUsername: result.payment.headteacherUsername,
            recipientRole: 'school_admin',
            category: 'billing',
            title: `Payment Verification Declined — Action Needed`,
            message: `Payment reference ${result.payment.transactionReference} could not be confirmed. Reason: ${result.payment.rejectionReason}. Open Subscription & Billing to submit a corrected reference.`,
            actionUrl: '#subscription',
            relatedEventId: result.payment.id
          });
        } catch (_e) {}
      }
    }
    sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    return true;
  }

  // GET / PUT /api/super-admin/billing-config
  if (pathname === '/api/super-admin/billing-config') {
    if (req.method === 'GET') {
      sendJson(res, 200, { success: true, config: schoolPaymentService.getBillingConfig(searchParams.get('schoolId') || null) });
      return true;
    }
    if (req.method === 'PUT' || req.method === 'POST') {
      const body = await parseBody(req);
      const result = schoolPaymentService.updateBillingConfig(body, {
        userId: actor.id,
        username: actor.username,
        displayName: actor.displayName,
        role: 'super_admin'
      });
      if (result.success) {
        superAdminService.appendAuditLog({
          actorUsername: actor.username,
          actorRole: 'super_admin',
          action: 'finance.billing_config_updated',
          targetType: 'billing_config',
          targetId: 'global',
          ipAddress: actor.ipAddress,
          details: body
        });
      }
      sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
      return true;
    }
  }

  // GET /api/super-admin/subscriptions
  if (req.method === 'GET' && pathname === '/api/super-admin/subscriptions') {
    const data = superAdminService.getSubscriptionMonitoring({ loadDb });
    sendJson(res, 200, data);
    return true;
  }

  // GET /api/super-admin/notifications
  if (req.method === 'GET' && pathname === '/api/super-admin/notifications') {
    const data = superAdminService.listSuperAdminNotifications({
      category: searchParams.get('category') || 'all',
      unreadOnly: searchParams.get('unreadOnly') === 'true',
      limit: Number(searchParams.get('limit') || 60)
    });
    sendJson(res, 200, data);
    return true;
  }

  // POST /api/super-admin/notifications/read
  if (req.method === 'POST' && pathname === '/api/super-admin/notifications/read') {
    const body = await parseBody(req);
    const result = superAdminService.markNotificationsRead({
      notificationId: body.id || body.notificationId || null,
      markAll: Boolean(body.markAll),
      category: body.category || null
    });
    sendJson(res, 200, result);
    return true;
  }

  // GET /api/super-admin/analytics
  if (req.method === 'GET' && pathname === '/api/super-admin/analytics') {
    const data = superAdminService.getPlatformAnalytics({ loadDb, teacherData });
    sendJson(res, 200, data);
    return true;
  }

  // GET /api/super-admin/health
  if (req.method === 'GET' && pathname === '/api/super-admin/health') {
    const data = superAdminService.getSystemHealth({ emailService, testingMode });
    sendJson(res, 200, data);
    return true;
  }

  // GET /api/super-admin/integrity
  if (req.method === 'GET' && pathname === '/api/super-admin/integrity') {
    const data = superAdminService.runDataIntegrityAudit({ loadDb, teacherData });
    sendJson(res, 200, data);
    return true;
  }

  // GET /api/super-admin/system/environment-audit — Non-destructive live environment & test-account classification
  if (req.method === 'GET' && pathname === '/api/super-admin/system/environment-audit') {
    const appDb = loadDb();
    const storageAdapter = require('./storage_adapter');
    const storageStatus = storageAdapter.getStatus();
    const emailChecklist = emailService ? emailService.getProductionConfigChecklist() : {};
    const usersList = Object.values(appDb.users || {}).filter(Boolean);
    const testDomainRe = /@(myro\.test|example\.com|example\.org|fake-modal-test\.invalid|school\.myro\.africa|greenwood\.ac\.ke|test\.local)$/i;
    const testUserRe = /^(test|demo|qa_|cert_|pochi_|phase\d|mohamed|alex|teacher123|admin123|prince|waqdwa|awdad)/i;
    const classified = {
      likelyHistoricalTest: [],
      potentialRealCustomer: []
    };
    for (const u of usersList) {
      const email = String(u.email || '');
      const username = String(u.username || '');
      const isLikelyTest = testDomainRe.test(email) || testUserRe.test(username) || Boolean(u.isTestAccount || u.devOnly);
      const summary = {
        username,
        displayName: u.displayName || '',
        role: u.role || 'unknown',
        email,
        createdAt: u.createdAt || null
      };
      if (isLikelyTest) classified.likelyHistoricalTest.push(summary);
      else classified.potentialRealCustomer.push(summary);
    }
    sendJson(res, 200, {
      success: true,
      environment: storageStatus.environment,
      persistenceMode: storageStatus.persistenceMode,
      blobStoreName: storageStatus.blobStoreName,
      blobsSiteId: storageStatus.blobsSiteId,
      emailConfigured: Boolean(emailChecklist.providerConfigured),
      missingEmailEnvVars: emailChecklist.missingEnvVars || [],
      totalUsers: usersList.length,
      likelyHistoricalTestCount: classified.likelyHistoricalTest.length,
      potentialRealCustomerCount: classified.potentialRealCustomer.length,
      classified
    });
    return true;
  }

  // GET /api/super-admin/audit
  if (req.method === 'GET' && pathname === '/api/super-admin/audit') {
    const data = superAdminService.listAuditLog({
      limit: Number(searchParams.get('limit') || 100),
      action: searchParams.get('action') || ''
    });
    sendJson(res, 200, data);
    return true;
  }

  sendJson(res, 404, { success: false, error: 'Super Admin endpoint not found.' });
  return true;
}

module.exports = {
  handleSuperAdminRoute,
  extractSuperAdminToken
};

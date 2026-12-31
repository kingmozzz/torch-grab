// =============================================================================
// TORCH GRAB OFFICIAL TRANSACTIONAL EMAIL SERVICE (GMAIL SMTP STARTTLS + OUTBOX)
// Official Contact / Target Sender: Torch Grab <torchgrabservice@gmail.com>
// Unified EdTech Design System • Strictly Account-Aware • Centralised KSh & USD Pricing
// Zero external dependencies — native Node.js net/tls RFC 5321 STARTTLS client
// =============================================================================

const fs = require('fs');
const path = require('path');
const net = require('net');
const tls = require('tls');
const crypto = require('crypto');
const platformConfig = require('./platform_config');
const timeService = require('./time_service');
const testingMode = require('./testing_mode');
const assessmentDb = require('./assessment_db');

const INLINE_LOGO_CID = 'torch-grab-logo@torchgrab.org';
let _cachedInlineLogoBuf = undefined;
let _lastDeliveryFailure = null;

function classifyEmailError(errMsg = '', missing = []) {
  const msg = String(errMsg || '');
  if (missing && missing.length > 0) return { errorCode: 'EMAIL_PROVIDER_NOT_CONFIGURED', stage: 'config_validation' };
  if (/\(535\)|Username and Password not accepted|Authentication/i.test(msg)) return { errorCode: 'SMTP_AUTH_FAILED', stage: 'smtp_auth' };
  if (/timeout|ETIMEDOUT|ECONNRESET|ECONNREFUSED|ENOTFOUND/i.test(msg)) return { errorCode: 'SMTP_CONNECTION_FAILED', stage: 'smtp_connect' };
  if (/DATA rejected|RCPT|550|553/i.test(msg)) return { errorCode: 'SMTP_RECIPIENT_REJECTED', stage: 'smtp_rcpt' };
  return { errorCode: 'EMAIL_DELIVERY_FAILED', stage: 'smtp_dispatch' };
}

function recordDeliveryFailure({ template, host, port, errorCode, stage, message }) {
  const safeMsg = String(message || 'SMTP delivery failed')
    .replace(/AUTH\s+LOGIN[\s\S]*/i, 'AUTH LOGIN [REDACTED]')
    .replace(/\b\d{6}\b/g, '[CODE]')
    .slice(0, 240);
  _lastDeliveryFailure = {
    timestamp: new Date().toISOString(),
    template: String(template || 'custom'),
    host: String(host || 'smtp.gmail.com'),
    port: Number(port || 587),
    errorCode: String(errorCode || 'EMAIL_DELIVERY_FAILED'),
    stage: String(stage || 'smtp_dispatch'),
    message: safeMsg
  };
  return _lastDeliveryFailure;
}

function getLastDeliveryFailure() {
  return _lastDeliveryFailure;
}

function getInlineLogoPngBuffer() {
  if (_cachedInlineLogoBuf !== undefined) return _cachedInlineLogoBuf;
  const candidates = [
    path.join(__dirname, 'assets', 'images', 'torch-grab-favicon.png'),
    path.join(__dirname, 'public', 'assets', 'images', 'torch-grab-favicon.png'),
    path.join(__dirname, 'assets', 'images', 'torch-grab-symbol.png'),
    path.join(__dirname, 'public', 'assets', 'images', 'torch-grab-symbol.png')
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        _cachedInlineLogoBuf = fs.readFileSync(p);
        return _cachedInlineLogoBuf;
      }
    } catch (_e) {}
  }
  _cachedInlineLogoBuf = null;
  return null;
}

function getEmailConfig() {
  const user = String(
    process.env.EMAIL_SERVICE_USER ||
    process.env.SMTP_USER ||
    process.env.GMAIL_USER ||
    ''
  ).trim();
  const rawPass = String(
    process.env.EMAIL_SERVICE_PASSWORD ||
    process.env.SMTP_PASS ||
    process.env.SMTP_PASSWORD ||
    process.env.GMAIL_APP_PASSWORD ||
    ''
  ).trim();
  const password = rawPass.replace(/\s+/g, ''); // Gmail App Passwords may include spaces
  const host = String(process.env.EMAIL_SERVICE_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.EMAIL_SERVICE_PORT || 587);
  const rawFromName = String(process.env.EMAIL_FROM_NAME || '').trim();
  const fromName = (!rawFromName || /^myro$/i.test(rawFromName)) ? 'Torch Grab' : rawFromName;
  const fromAddress = String(process.env.EMAIL_FROM_ADDRESS || user || platformConfig.OFFICIAL_EMAIL).trim();
  const replyTo = platformConfig.OFFICIAL_EMAIL;
  const sandboxMode = String(process.env.EMAIL_SANDBOX_MODE || 'false').toLowerCase() === 'true';

  const missing = [];
  if (!user) missing.push('EMAIL_SERVICE_USER');
  if (!password) missing.push('EMAIL_SERVICE_PASSWORD');
  if (!host) missing.push('EMAIL_SERVICE_HOST');
  if (!port || isNaN(port)) missing.push('EMAIL_SERVICE_PORT');
  if (!fromAddress) missing.push('EMAIL_FROM_ADDRESS');

  const officialSenderAligned = Boolean(
    user &&
    user.toLowerCase() === platformConfig.OFFICIAL_EMAIL.toLowerCase() &&
    fromAddress.toLowerCase() === platformConfig.OFFICIAL_EMAIL.toLowerCase()
  );

  return {
    user,
    password,
    host,
    port,
    fromName,
    fromAddress,
    replyTo,
    officialEmail: platformConfig.OFFICIAL_EMAIL,
    officialSenderAligned,
    sandboxMode,
    configured: missing.length === 0,
    missing
  };
}

/**
 * Validate required email environment variables on startup without exposing credentials.
 */
function validateEmailConfig({ log = true } = {}) {
  const cfg = getEmailConfig();
  const testingSuppressed = testingMode.isTestingModeActive();
  const summary = {
    configured: cfg.configured,
    officialSenderAligned: cfg.officialSenderAligned,
    officialEmail: cfg.officialEmail,
    host: cfg.host,
    port: cfg.port,
    fromName: cfg.fromName,
    fromAddress: cfg.fromAddress,
    replyTo: cfg.replyTo,
    userSet: Boolean(cfg.user),
    passwordSet: Boolean(cfg.password),
    sandboxMode: cfg.sandboxMode,
    testingModeSuppressed: testingSuppressed,
    missing: cfg.missing
  };
  if (log) {
    if (testingSuppressed) {
      const modeLabel = (typeof testingMode.getTestingModeType === 'function' && testingMode.getTestingModeType() === 'private_testing')
        ? 'PRIVATE TESTING MODE ACTIVE'
        : 'LOCAL TESTING MODE ACTIVE';
      console.warn(`[EmailService] ${modeLabel}: Outgoing emails are temporarily suppressed in this testing environment (Official contact: ${cfg.officialEmail}; Gmail SMTP templates ready).`);
    } else if (cfg.configured && !cfg.sandboxMode) {
      console.log(`[EmailService] SMTP READY: ${cfg.fromName} <${cfg.fromAddress}> via ${cfg.host}:${cfg.port} (STARTTLS)`);
      if (!cfg.officialSenderAligned) {
        console.warn(`[EmailService] NOTICE: SMTP account (${cfg.user}) does not yet match official email (${cfg.officialEmail}). Configure Gmail App Password for ${cfg.officialEmail} in .env before production launch.`);
      }
    } else if (cfg.sandboxMode) {
      console.warn('[EmailService] WARNING: EMAIL_SANDBOX_MODE=true — live SMTP delivery disabled.');
    } else {
      console.error(`[EmailService] CONFIGURATION ERROR: Missing required environment variables: ${cfg.missing.join(', ')}. Live email delivery will fail until configured.`);
    }
  }
  return summary;
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Resolves customer-facing Independent Learner plan price strictly in USD ($) from centralised platform_config.
 * Guards against non-USD strings ever appearing in Independent Learner emails.
 */
function resolveUsdPriceLabel(rawPrice, fallbackPlanId = 'independent_learning') {
  const plan = platformConfig.getPlanById(fallbackPlanId);
  const str = String(rawPrice || '').trim();
  if (!str) return platformConfig.formatPlanPrice(plan);
  // Reject non-USD legacy currency labels or superseded legacy pricing ($12.50 / $10.00 / $7.50)
  if (/\b(KES|KSH|GBP|EUR|UGX|TZS)\b|£|12\.50|10\.00|\$10\b|7\.50/i.test(str)) {
    return platformConfig.formatPlanPrice(plan);
  }
  return str;
}

/**
 * Resolves authoritative Official School Subscription price strictly in Kenyan Shillings (KSh).
 * Never mixes USD Independent Learner pricing into School emails.
 */
function resolveSchoolKshPriceLabel(rawPrice, studentCapacity = null, priceKsh = null) {
  if (studentCapacity !== null && studentCapacity !== undefined) {
    const calc = platformConfig.calculateSchoolPackage(studentCapacity);
    if (calc.valid) return calc.pricePerTermFormatted;
  }
  if (priceKsh !== null && priceKsh !== undefined && Number.isFinite(Number(priceKsh)) && Number(priceKsh) > 0) {
    return `${platformConfig.formatKsh(Number(priceKsh))} / academic term`;
  }
  const str = String(rawPrice || '').trim();
  if (str && /KSh/i.test(str) && !/\$|USD|GBP|£/i.test(str)) return str;
  return platformConfig.SCHOOL_SUBSCRIPTION_PACKAGES.starter.pricePerTermFormatted;
}

// =============================================================================
// UNIFIED Torch Grab EDTECH EMAIL DESIGN SYSTEM (EMAIL-SAFE TABLES + INLINE CSS)
// =============================================================================

function renderDetailTable(rows = [], { surface = '#f8fafc', border = '#e2e8f0', labelColor = '#475569', valueColor = '#0f172a' } = {}) {
  const validRows = (rows || []).filter(r => r && r.label && r.value !== undefined && r.value !== null && String(r.value).trim() !== '');
  if (!validRows.length) return '';
  const trs = validRows.map((row, idx) => {
    const borderBottom = idx < validRows.length - 1 ? `border-bottom:1px solid ${border};` : '';
    const valueHtml = row.strong
      ? `<strong style="color:${valueColor};font-weight:700;">${escapeHtml(row.value)}</strong>`
      : escapeHtml(row.value);
    return `
      <tr>
        <td style="padding:10px 14px;${borderBottom}font-size:13px;font-weight:600;color:${labelColor};width:40%;vertical-align:top;line-height:1.45;">${escapeHtml(row.label)}</td>
        <td style="padding:10px 14px;${borderBottom}font-size:13px;color:${valueColor};width:60%;vertical-align:top;line-height:1.45;word-break:break-word;">${valueHtml}</td>
      </tr>`;
  }).join('');
  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:${surface};border:1px solid ${border};border-radius:10px;border-collapse:separate;margin:20px 0;overflow:hidden;">
      ${trs}
    </table>`;
}

function renderCallout({ title, bodyHtml, tone = 'teal' }) {
  const palette = {
    teal: { bg: '#f0fdfa', border: '#0D756F', titleColor: '#0B253A', textColor: '#1e3a3a' },
    amber: { bg: '#fffbeb', border: '#d97706', titleColor: '#78350f', textColor: '#78350f' },
    slate: { bg: '#f8fafc', border: '#64748b', titleColor: '#0f172a', textColor: '#334155' },
    red: { bg: '#fef2f2', border: '#dc2626', titleColor: '#7f1d1d', textColor: '#7f1d1d' }
  }[tone] || { bg: '#f0fdfa', border: '#0D756F', titleColor: '#0B253A', textColor: '#1e3a3a' };

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;">
      <tr>
        <td style="background-color:${palette.bg};border-left:4px solid ${palette.border};border-radius:0 8px 8px 0;padding:14px 16px;font-size:13px;line-height:1.6;color:${palette.textColor};">
          ${title ? `<div style="font-weight:700;color:${palette.titleColor};margin-bottom:4px;">${escapeHtml(title)}</div>` : ''}
          <div>${bodyHtml}</div>
        </td>
      </tr>
    </table>`;
}

function renderActionButton({ label, href, bgColor = '#0D756F' }) {
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px auto;">
      <tr>
        <td align="center" bgcolor="${bgColor}" style="border-radius:8px;">
          <a href="${escapeHtml(href)}" target="_blank" rel="noopener" style="display:inline-block;padding:13px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px;letter-spacing:0.1px;">
            ${escapeHtml(label)}
          </a>
        </td>
      </tr>
    </table>`;
}

function renderBulletList(items = []) {
  const clean = (items || []).filter(Boolean);
  if (!clean.length) return '';
  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:10px 0 18px 0;">
      ${clean.map(item => `
        <tr>
          <td width="18" valign="top" style="padding:4px 0;font-size:14px;line-height:1.55;color:#0D756F;font-weight:700;">&bull;</td>
          <td style="padding:4px 0;font-size:14px;line-height:1.55;color:#334155;">${escapeHtml(item)}</td>
        </tr>
      `).join('')}
    </table>`;
}

function renderNumberedSteps(steps = []) {
  const clean = (steps || []).filter(Boolean);
  if (!clean.length) return '';
  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:10px 0 18px 0;">
      ${clean.map((step, idx) => `
        <tr>
          <td width="28" valign="top" style="padding:5px 0;">
            <span style="display:inline-block;width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;background-color:#e6f4f1;color:#0B253A;font-size:11px;font-weight:700;">${idx + 1}</span>
          </td>
          <td style="padding:5px 0;font-size:14px;line-height:1.55;color:#334155;">${escapeHtml(step)}</td>
        </tr>
      `).join('')}
    </table>`;
}

function renderSectionHeading(text) {
  return `<h2 style="margin:22px 0 8px 0;font-size:15px;line-height:1.35;font-weight:700;color:#0B253A;border-bottom:1px solid #e2e8f0;padding-bottom:6px;">${escapeHtml(text)}</h2>`;
}

function isProductionRuntime() {
  return (
    String(process.env.NODE_ENV || '').toLowerCase() === 'production' ||
    Boolean(process.env.NETLIFY) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(process.env.RENDER)
  );
}

function getDefaultBaseUrl() {
  const isProd = isProductionRuntime();
  const configured = process.env.BASE_URL || process.env.RENDER_EXTERNAL_URL || process.env.URL || process.env.DEPLOY_PRIME_URL || '';
  if (configured) {
    const clean = String(configured).trim().replace(/\/+$/, '');
    if (isProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)) {
      return 'https://torchgrab.com';
    }
    return clean;
  }
  return isProd ? 'https://torchgrab.com' : 'http://localhost:3030';
}

function resolvePublicBaseUrl(req) {
  const isProd = isProductionRuntime();
  const envUrl = process.env.BASE_URL || process.env.RENDER_EXTERNAL_URL || process.env.URL || process.env.DEPLOY_PRIME_URL || '';
  if (envUrl) {
    const clean = String(envUrl).trim().replace(/\/+$/, '');
    if (!(isProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean))) {
      return clean;
    }
  }
  if (req && req.headers && req.headers.host) {
    const host = String(req.headers.host).trim();
    const isLocalHost = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
    if (!isProd || !isLocalHost) {
      const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
      const proto = forwardedProto === 'https' || forwardedProto === 'http'
        ? forwardedProto
        : (isProd || !isLocalHost ? 'https' : 'http');
      return `${proto}://${host}`;
    }
  }
  return getDefaultBaseUrl();
}

function wrapEmailLayout({ preheader = '', heading, categoryLabel = '', categoryColor = '#0D756F', bodyHtml, baseUrl = getDefaultBaseUrl() }) {
  const year = new Date().getFullYear();
  const cleanBase = String(baseUrl || getDefaultBaseUrl()).replace(/\/+$/, '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${escapeHtml(heading)} — Torch Grab</title>
  <style>
    @media only screen and (max-width: 620px) {
      .tg-shell { padding: 14px 8px !important; }
      .tg-card { border-radius: 10px !important; }
      .tg-header { padding: 20px 20px !important; }
      .tg-body { padding: 22px 20px !important; }
      .tg-footer { padding: 18px 20px !important; }
      .tg-h1 { font-size: 20px !important; }
      .tg-code-box { font-size: 30px !important; letter-spacing: 7px !important; padding: 12px 16px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="tg-shell" style="background-color:#f1f5f9;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="tg-card" style="max-width:600px;background-color:#ffffff;border:1px solid #dbe4ea;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(11,37,58,0.06);">
          <!-- Brand Header -->
          <tr>
            <td class="tg-header" bgcolor="#10243A" style="background-color:#10243A;background:linear-gradient(135deg,#0B253A 0%,#0D756F 100%);padding:24px 32px;text-align:left;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td width="56" valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" width="52" height="52" style="width:52px;height:52px;border-radius:12px;background-color:#ffffff;border:1px solid rgba(255,255,255,0.22);box-shadow:0 2px 6px rgba(0,0,0,0.18);">
                      <tr>
                        <td align="center" valign="middle" style="padding:6px;line-height:0;font-size:0;">
                          <img src="cid:${INLINE_LOGO_CID}" alt="Torch Grab" width="40" height="40" style="display:block;width:40px;height:40px;border:0;outline:none;text-decoration:none;border-radius:6px;" />
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td valign="middle" style="padding-left:16px;">
                    <div style="font-size:22px;font-weight:800;letter-spacing:-0.35px;color:#ffffff;line-height:1.15;margin:0;">Torch Grab</div>
                    <div style="font-size:11.5px;font-weight:500;color:#ccfbf1;letter-spacing:0.2px;margin-top:4px;line-height:1.3;">Kenya &bull; CBC Education &amp; School Management Platform</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Main Content -->
          <tr>
            <td class="tg-body" style="padding:30px 32px;">
              ${categoryLabel ? `<div style="display:inline-block;background-color:#f0fdfa;border:1px solid #99f6e4;color:${categoryColor};font-size:11px;font-weight:700;letter-spacing:0.7px;text-transform:uppercase;padding:4px 10px;border-radius:4px;margin-bottom:14px;">${escapeHtml(categoryLabel)}</div>` : ''}
              <h1 class="tg-h1" style="margin:0 0 16px 0;font-size:22px;line-height:1.3;font-weight:800;color:#10243A;letter-spacing:-0.2px;">${escapeHtml(heading)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <!-- Consistent Footer -->
          <tr>
            <td class="tg-footer" style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 32px;text-align:center;font-size:12px;color:#64748b;line-height:1.6;">
              <p style="margin:0;color:#475569;">Sent by <strong>Torch Grab</strong> (<a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;text-decoration:none;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a>)</p>
              <p style="margin:6px 0 0 0;">Torch Grab &bull; Kenyan CBC Education &amp; School Management Platform</p>
              <p style="margin:6px 0 0 0;">
                <a href="${escapeHtml(cleanBase)}/privacy" style="color:#64748b;text-decoration:underline;">Privacy Policy</a>
                &nbsp;&bull;&nbsp;
                <a href="${escapeHtml(cleanBase)}/terms" style="color:#64748b;text-decoration:underline;">Terms of Service</a>
              </p>
              <p style="margin:8px 0 0 0;font-size:11px;color:#94a3b8;">&copy; ${year} Torch Grab. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// =============================================================================
// ACCOUNT-AWARE Torch Grab EMAIL TEMPLATES (ALL USD-CENTRALISED & ROLE-ISOLATED)
// =============================================================================

const TEMPLATES = {
  // 1. Email Verification Code (Exact 15-minute validity)
  email_verification_code: {
    subject: () => 'Verify your Torch Grab account',
    render: (d) => wrapEmailLayout({
      preheader: 'Enter your 6-digit Torch Grab verification code within 15 minutes to activate your account.',
      heading: 'Confirm Your Email Address',
      categoryLabel: 'Email Verification',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'there')}</strong>,</p>
        <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#334155;">Thank you for registering for a <strong>${escapeHtml(d.accountTypeLabel || 'Torch Grab')}</strong> account on Torch Grab. Enter the 6-digit verification code below to confirm your email address and activate your account.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;">
          <tr>
            <td align="center" style="background-color:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;padding:24px 16px;">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.4px;color:#0f766e;margin-bottom:10px;">Your 6-Digit Verification Code</div>
              <div class="tg-code-box" style="font-family:'Courier New',Courier,monospace;font-size:36px;line-height:1.15;font-weight:800;letter-spacing:10px;color:#0B253A;background-color:#ffffff;display:inline-block;padding:14px 26px;border-radius:8px;border:1px solid #cbd5e1;">${escapeHtml(d.code)}</div>
              <div style="font-size:13px;color:#115e59;margin-top:12px;font-weight:600;">Valid for exactly <strong>15 minutes</strong> &bull; Single-use code</div>
              ${d.expiresAtFormatted ? `<div style="font-size:12px;color:#475569;margin-top:4px;">Expires: ${escapeHtml(d.expiresAtFormatted)}</div>` : ''}
            </td>
          </tr>
        </table>
        <p style="margin:0 0 10px 0;font-size:13px;line-height:1.6;color:#475569;">Once you enter all six digits in the verification screen, your account will be verified and activated automatically.</p>
        <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;"><strong>Did not request this registration?</strong> You may safely ignore this email. No account will be created or activated without verification.</p>
      `
    }),
    renderText: (d) => [
      'Torch Grab — Confirm Your Email Address',
      '=================================',
      `Hello ${d.displayName || 'there'},`,
      '',
      `Enter this 6-digit verification code to complete your ${d.accountTypeLabel || 'Torch Grab'} registration:`,
      '',
      `    VERIFICATION CODE: ${d.code}`,
      '',
      'Valid for: Exactly 15 minutes (single-use)',
      d.expiresAtFormatted ? `Expires: ${d.expiresAtFormatted}` : null,
      '',
      'Your account will not be activated until this code is verified.',
      'If you did not request this registration, please ignore this message.',
      '',
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].filter(Boolean).join('\n')
  },

  // 2. Verification Code Resend (Invalidates previous code, 15-minute validity)
  verification_code_resend: {
    subject: () => 'Your replacement Torch Grab verification code (15-minute validity)',
    render: (d) => wrapEmailLayout({
      preheader: 'Here is your new 6-digit Torch Grab verification code. Previous codes have been invalidated.',
      heading: 'Replacement Verification Code',
      categoryLabel: 'New Verification Code',
      categoryColor: '#0B253A',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'there')}</strong>,</p>
        <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#334155;">You requested a replacement verification code for your <strong>${escapeHtml(d.accountTypeLabel || 'Torch Grab')}</strong> registration. Any earlier code sent to this address has been invalidated immediately.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;">
          <tr>
            <td align="center" style="background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:24px 16px;">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.4px;color:#0B253A;margin-bottom:10px;">Replacement 6-Digit Code</div>
              <div class="tg-code-box" style="font-family:'Courier New',Courier,monospace;font-size:36px;line-height:1.15;font-weight:800;letter-spacing:10px;color:#0B253A;background-color:#ffffff;display:inline-block;padding:14px 26px;border-radius:8px;border:1px solid #cbd5e1;">${escapeHtml(d.code)}</div>
              <div style="font-size:13px;color:#334155;margin-top:12px;font-weight:600;">Valid for exactly <strong>15 minutes</strong> &bull; Single-use only</div>
              ${d.expiresAtFormatted ? `<div style="font-size:12px;color:#64748b;margin-top:4px;">Expires: ${escapeHtml(d.expiresAtFormatted)}</div>` : ''}
            </td>
          </tr>
        </table>
        <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">If you did not request a replacement code, you can ignore this email safely.</p>
      `
    }),
    renderText: (d) => [
      'Torch Grab — Replacement Verification Code',
      '====================================',
      `Hello ${d.displayName || 'there'},`,
      '',
      `Your replacement 6-digit verification code is: ${d.code}`,
      '',
      'All previous verification codes have been invalidated.',
      'This code is single-use and expires in exactly 15 minutes.',
      d.expiresAtFormatted ? `Expires: ${d.expiresAtFormatted}` : null,
      '',
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].filter(Boolean).join('\n')
  },

  // 3. General Account Activation Confirmation (role-neutral fallback)
  account_activation: {
    subject: (d) => `Your Torch Grab ${d.accountTypeLabel || ''} Account Is Now Active`.replace(/\s+/g, ' ').trim(),
    render: (d) => wrapEmailLayout({
      preheader: 'Your email has been verified and your Torch Grab account is officially active.',
      heading: 'Your Torch Grab Account Is Active',
      categoryLabel: 'Account Activated',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || d.username || 'there')}</strong>,</p>
        <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#334155;">Your email address has been verified and your Torch Grab account is now officially active. Your confirmed account details are summarised below.</p>
        ${renderDetailTable([
          { label: 'Full Name', value: d.displayName, strong: true },
          { label: 'Username', value: d.username },
          { label: 'Account Type', value: d.accountTypeLabel || d.roleTitle || d.role },
          { label: 'Grade Level', value: d.grade },
          { label: 'Selected Plan', value: d.planName },
          { label: 'Plan Price', value: d.planPrice ? resolveUsdPriceLabel(d.planPrice, d.planId || 'student') : null },
          { label: 'Activated On', value: d.activatedAtFormatted }
        ])}
        <p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:#334155;">You can sign in to your Torch Grab portal at any time using your username and password.</p>
        ${renderActionButton({ label: d.ctaLabel || 'Sign In to Torch Grab', href: d.portalUrl || d.loginUrl || `${d.baseUrl || getDefaultBaseUrl()}/login` })}
      `
    }),
    renderText: (d) => [
      'Torch Grab — Your Account Is Officially Active',
      '========================================',
      `Hello ${d.displayName || d.username || 'there'},`,
      '',
      'Your email address has been verified and your Torch Grab account is now active.',
      `Full Name: ${d.displayName || ''}`,
      `Username: ${d.username || ''}`,
      `Account Type: ${d.accountTypeLabel || d.roleTitle || d.role || ''}`,
      d.grade ? `Grade Level: ${d.grade}` : null,
      d.planName ? `Selected Plan: ${d.planName}` : null,
      d.activatedAtFormatted ? `Activated On: ${d.activatedAtFormatted}` : null,
      '',
      `Sign In: ${d.portalUrl || d.loginUrl || (d.baseUrl || getDefaultBaseUrl()) + '/login'}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].filter(Boolean).join('\n')
  },

  // 4. Dedicated Student Account Welcome & Activation Email (Free account — covered by school subscription!)
  welcome_student: {
    subject: (d) => `Welcome to Torch Grab, ${d.displayName || 'Student'} — Your Student Account Is Active`,
    render: (d) => {
      const isSchoolConnected = Boolean(d.isSchoolConnected);
      const rows = [
        { label: 'Student Name', value: d.displayName, strong: true },
        { label: 'Username', value: d.username },
        { label: 'Account Type', value: 'School Student' },
        { label: 'Grade Level', value: d.pathway ? `${d.grade} (${d.pathway} Pathway)` : d.grade },
        { label: 'Classroom Status', value: isSchoolConnected && d.schoolName ? `Enrolled at ${d.schoolName}${d.className ? ` — ${d.className}` : ''}` : 'Ready to join your class using a teacher class connection code' },
        { label: 'Account Billing', value: 'Free — Covered by Your School Subscription', strong: true },
        { label: 'Activated On', value: d.activatedAtFormatted }
      ];

      return wrapEmailLayout({
        preheader: `Welcome to Torch Grab! Your free Student account (${d.grade || 'CBC'}) is now active.`,
        heading: `Welcome to Torch Grab, ${d.displayName || 'Student'}`,
        categoryLabel: 'Student Account Activated',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Student')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your <strong>Torch Grab Student</strong> account is now officially active for <strong>${escapeHtml(d.grade || 'your selected grade')}</strong> under the Kenyan Competency-Based Curriculum (CBC). School students are never charged separately — your learning access is covered by your school's Torch Grab subscription.</p>
          ${renderDetailTable(rows)}
          ${renderSectionHeading('Your Student Learning Environment')}
          ${renderBulletList([
            'Join all your school subject classes using the class connection codes provided by your classroom teachers.',
            'Joining multiple subject classes within the same school uses only one school student place.',
            'Access grade-aligned CBC learning areas, structured lessons, homework assignments, and practice quizzes.',
            'Track your completed lessons, teacher marks, formative feedback, and progress in one dashboard.'
          ])}
          ${renderActionButton({ label: 'Open Student Dashboard', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/app` })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">Need help getting started? Contact our support team at <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;text-decoration:none;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a>.</p>
        `
      });
    },
    renderText: (d) => {
      const isSchoolConnected = Boolean(d.isSchoolConnected);
      return [
        `Torch Grab — Welcome, ${d.displayName || 'Student'}! Your Student Account Is Active`,
        '================================================================',
        `Hello ${d.displayName || 'Student'},`,
        '',
        'Your Torch Grab Student account is officially active. School student accounts are free and covered by your school subscription.',
        `Student Name: ${d.displayName || ''}`,
        `Username: ${d.username || ''}`,
        'Account Type: School Student (Covered by School Subscription)',
        `Grade Level: ${d.pathway ? `${d.grade} (${d.pathway})` : (d.grade || '')}`,
        `Classroom Status: ${isSchoolConnected && d.schoolName ? `Enrolled at ${d.schoolName}${d.className ? ` — ${d.className}` : ''}` : 'Ready to join your classes via teacher class connection codes'}`,
        '',
        'NEXT STEPS:',
        '- Join your subject classes using the class connection codes shared by your teachers.',
        '- Complete your homework, quizzes, and CBC revision activities.',
        '',
        `Open Student Dashboard: ${d.portalUrl || (d.baseUrl || getDefaultBaseUrl()) + '/app'}`,
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].filter(Boolean).join('\n');
    }
  },

  // 5. Dedicated Independent Learner Welcome & 3-Day Trial Confirmation Email (NEVER shows Student pricing/features!)
  welcome_independent: {
    subject: (d) => `Welcome to Torch Grab, ${d.displayName || 'Learner'} — Your Independent Learner 3-Day Free Trial Is Active`,
    render: (d) => {
      const indepPlan = platformConfig.PLANS.independent_learning;
      const priceDisplay = resolveUsdPriceLabel(d.planPrice, 'independent_learning');
      const billingFreq = d.billingFrequency || indepPlan.billingFrequency;
      const rows = [
        { label: 'Account Holder', value: d.displayName, strong: true },
        { label: 'Username', value: d.username },
        { label: 'Account Type', value: 'Independent Learner' },
        { label: 'Grade Level', value: d.pathway ? `${d.grade} (${d.pathway} Pathway)` : d.grade },
        { label: 'Selected Plan', value: d.planName || indepPlan.name, strong: true },
        { label: 'Trial Duration', value: `${indepPlan.trialDays} days (${indepPlan.trialHours} hours)` },
        { label: 'Trial Start', value: d.trialStartFormatted },
        { label: 'Trial Expiry', value: d.trialEndFormatted, strong: true },
        { label: 'Standard Plan Price', value: `${priceDisplay} (after trial)` },
        { label: 'Billing Frequency', value: billingFreq },
        { label: 'Current Billing Status', value: d.billingStatus || '3-Day Free Trial Active — No payment details collected' }
      ];

      return wrapEmailLayout({
        preheader: `Your Torch Grab Independent Learner account and 3-day free trial are active (${priceDisplay} after trial, no automatic charges).`,
        heading: `Welcome to Torch Grab Independent Learning`,
        categoryLabel: 'Independent Learner • 3-Day Free Trial Active',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Learner')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your email address has been verified and your <strong>Torch Grab Independent Learner</strong> account is officially active. Your 3-day free trial has started, giving you full access to self-paced Kenyan CBC learning and revision for <strong>${escapeHtml(d.grade || 'your selected grade')}</strong>.</p>
          ${renderDetailTable(rows)}
          ${renderCallout({
            title: 'Billing Transparency — No Automatic Charges',
            tone: 'teal',
            bodyHtml: `Torch Grab has not collected any payment method or card details for this trial. You will <strong>not</strong> be automatically charged when your 3-day trial expires. Continuing on the <strong>${escapeHtml(priceDisplay)}</strong> (${escapeHtml(billingFreq)}) plan after your trial will require choosing a payment method once billing is enabled. We will send you a reminder email <strong>24 hours before</strong> your trial ends, and you can manage or cancel your trial at any time from <strong>Account Settings &rarr; Subscription &amp; Billing</strong>.`
          })}
          ${renderSectionHeading('What You Can Do in Independent Learning')}
          ${renderBulletList([
            'Study at your own pace across all available Kenyan CBC subjects and competency strands for your grade.',
            'Build lasting mastery with adaptive, anti-repetition revision quizzes and guided explanations.',
            'Use the Torch Grab AI Study Assistant for step-by-step explanations during home revision.',
            'Track your verified completed lessons, active study time, assessment performance, and learning streaks.',
            'Optionally connect a Parent / Guardian account to share verified learning summaries.'
          ])}
          ${renderActionButton({ label: 'Open Independent Learner Portal', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/independent` })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">Questions about your account or trial? Email us at <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;text-decoration:none;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a>.</p>
        `
      });
    },
    renderText: (d) => {
      const indepPlan = platformConfig.PLANS.independent_learning;
      const priceDisplay = resolveUsdPriceLabel(d.planPrice, 'independent_learning');
      const billingFreq = d.billingFrequency || indepPlan.billingFrequency;
      return [
        `Torch Grab — Welcome to Independent Learning (${d.displayName || 'Learner'})`,
        '===================================================================',
        `Hello ${d.displayName || 'Learner'},`,
        '',
        'Your email address has been verified and your Torch Grab Independent Learner account is officially active.',
        '',
        `Account Holder: ${d.displayName || ''}`,
        `Username: ${d.username || ''}`,
        'Account Type: Independent Learner',
        `Grade Level: ${d.pathway ? `${d.grade} (${d.pathway})` : (d.grade || '')}`,
        `Selected Plan: ${d.planName || indepPlan.name}`,
        `Trial Duration: ${indepPlan.trialDays} days (${indepPlan.trialHours} hours)`,
        `Trial Start: ${d.trialStartFormatted || ''}`,
        `Trial Expiry: ${d.trialEndFormatted || ''}`,
        `Standard Plan Price: ${priceDisplay} (after trial)`,
        `Billing Frequency: ${billingFreq}`,
        `Current Billing Status: ${d.billingStatus || '3-Day Free Trial Active — No payment details collected'}`,
        '',
        'BILLING TRANSPARENCY:',
        '- No payment method has been collected and you will NOT be automatically charged when your trial ends.',
        '- A payment method will only be required if you choose to continue after the trial once billing is enabled.',
        '- You will receive a reminder 24 hours before expiry and can cancel anytime in Account Settings.',
        '',
        `Open Independent Learner Portal: ${d.portalUrl || (d.baseUrl || getDefaultBaseUrl()) + '/independent'}`,
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].join('\n');
    }
  },

  // 6. Dedicated Parent / Guardian Welcome & Activation Email
  welcome_parent: {
    subject: (d) => `Welcome to Torch Grab, ${d.displayName || 'Parent'} — Your Parent / Guardian Account Is Active`,
    render: (d) => {
      const parentPlan = platformConfig.PLANS.parent;
      const hasLinkedStudent = Boolean(d.linkedStudentName);
      const rows = [
        { label: 'Account Holder', value: d.displayName, strong: true },
        { label: 'Username', value: d.username },
        { label: 'Account Type', value: 'Parent / Guardian' },
        { label: 'Subscription Plan', value: `${parentPlan.name} (${parentPlan.priceFormatted})` },
        { label: 'Linked Student Status', value: hasLinkedStudent ? `Linked to ${d.linkedStudentName}` : 'Not yet linked to a student account' },
        { label: 'Activated On', value: d.activatedAtFormatted }
      ];

      return wrapEmailLayout({
        preheader: 'Welcome to Torch Grab! Your Parent / Guardian account is active and ready to link with your child.',
        heading: 'Welcome to Torch Grab for Parents & Guardians',
        categoryLabel: 'Parent / Guardian Account Activated',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Parent / Guardian')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Welcome to <strong>Torch Grab</strong>. Your email address has been verified and your <strong>Parent / Guardian</strong> account is now officially active.</p>
          ${renderDetailTable(rows)}
          ${renderSectionHeading('About Torch Grab')}
          <p style="margin:0 0 14px 0;font-size:14px;line-height:1.65;color:#334155;">Torch Grab is a competency-based education platform built to support structured learning, genuine academic development, and measurable educational progress aligned with the Kenyan Competency-Based Curriculum (CBC).</p>
          ${renderSectionHeading('What You Can Do with Your Parent Account')}
          ${renderBulletList([
            'Access your dedicated Parent / Guardian dashboard from any desktop or mobile browser.',
            'Link to your child\'s Torch Grab student account using the supported parent-linking code process.',
            'View verified academic progress, completed lessons, and subject performance made available for linked students.',
            'Stay informed about learning activity, active study time, and assessment results.',
            'Manage your own account details and security settings at any time.'
          ])}
          ${!hasLinkedStudent ? renderCallout({
            title: 'No Student Account Linked Yet',
            tone: 'slate',
            bodyHtml: 'Your Parent / Guardian account is active, but it is <strong>not yet linked to a student account</strong>. Once your child generates a parent-linking code inside their Torch Grab portal, enter that code in your Parent Dashboard to view their verified learning progress.'
          }) : ''}
          ${renderSectionHeading('Getting Started')}
          ${renderNumberedSteps([
            'Sign in to the Parent / Guardian portal using your registered username and password.',
            'Open your Parent Dashboard to review your account overview.',
            hasLinkedStudent
              ? `Review the verified learning overview for ${d.linkedStudentName}.`
              : 'Follow the on-screen instructions to enter a parent-linking code and connect to your child\'s student account.',
            'Explore your available parental monitoring tools and account security settings.'
          ])}
          ${renderActionButton({ label: 'Open Parent Dashboard', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent` })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">If you have any questions about linking a student account or managing your portal, please contact <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;text-decoration:none;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a>.</p>
        `
      });
    },
    renderText: (d) => {
      const parentPlan = platformConfig.PLANS.parent;
      const hasLinkedStudent = Boolean(d.linkedStudentName);
      return [
        `Torch Grab — Welcome, ${d.displayName || 'Parent / Guardian'}! Your Parent Account Is Active`,
        '========================================================================',
        `Hello ${d.displayName || 'Parent / Guardian'},`,
        '',
        'Your email address has been verified and your Parent / Guardian account is officially active.',
        '',
        `Account Holder: ${d.displayName || ''}`,
        `Username: ${d.username || ''}`,
        'Account Type: Parent / Guardian',
        `Plan: ${parentPlan.name} (${parentPlan.priceFormatted})`,
        `Linked Student Status: ${hasLinkedStudent ? `Linked to ${d.linkedStudentName}` : 'Not yet linked to a student account'}`,
        d.activatedAtFormatted ? `Activated On: ${d.activatedAtFormatted}` : null,
        '',
        'ABOUT Torch Grab:',
        'Torch Grab is a competency-based education platform designed to support structured learning, academic development, and measurable educational progress.',
        '',
        'WHAT YOU CAN DO:',
        '- Access your Parent / Guardian dashboard.',
        '- Link to a student account using the supported parent-linking process.',
        '- View verified learning information and academic progress made available to linked parents.',
        '- Stay informed about learning activity and study progress.',
        '- Manage your own account and security settings.',
        '',
        !hasLinkedStudent
          ? 'NOTE: Your account is not yet linked to a student. Once your child shares a parent-linking code from their Torch Grab account, enter it in your Parent Dashboard.'
          : null,
        '',
        'GETTING STARTED:',
        '1. Sign in to the Parent / Guardian portal.',
        '2. Open your Parent Dashboard.',
        '3. Follow the instructions to link a student account (if not yet linked).',
        '4. Explore your available parental features.',
        '',
        `Open Parent Dashboard: ${d.portalUrl || (d.baseUrl || getDefaultBaseUrl()) + '/parent'}`,
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].filter(Boolean).join('\n');
    }
  },

  // 7. Dedicated Teacher Welcome & Activation Email (Head Teacher school code + approval workflow — NO legacy TCH codes!)
  welcome_teacher: {
    subject: (d) => `Welcome to Torch Grab, ${d.displayName || 'Teacher'} — Connect to Your School`,
    render: (d) => {
      const pendingSchool = d.pendingSchoolName || null;
      const rows = [
        { label: 'Full Name', value: d.displayName, strong: true },
        { label: 'Username', value: d.username },
        { label: 'Account Role', value: 'Teacher' },
        { label: 'Access Policy', value: 'Covered by Your School Subscription (No personal teacher fee)' },
        ...(d.department ? [{ label: 'Department / Subject', value: d.department }] : []),
        {
          label: 'School Connection Status',
          value: pendingSchool
            ? `Pending Head Teacher approval at ${pendingSchool}`
            : (d.schoolName ? `Connected to ${d.schoolName}` : 'Not yet connected to a school'),
          strong: true
        },
        { label: 'Activated On', value: d.activatedAtFormatted }
      ];

      return wrapEmailLayout({
        preheader: 'Your Torch Grab Teacher account is active. Enter your Head Teacher\'s school connection code to join your school.',
        heading: 'Welcome to Torch Grab for Teachers',
        categoryLabel: 'Teacher Account Activated',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Teacher')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your <strong>Torch Grab Teacher</strong> account is now active. To create classes, generate student class connection codes, and manage CBC assignments, connect to your school using the official <strong>School Connection Code</strong> issued by your Head Teacher.</p>
          ${renderDetailTable(rows)}
          ${renderSectionHeading('How to Connect to Your School')}
          ${renderNumberedSteps([
            'Sign in to your Teacher Portal using your username and password.',
            pendingSchool
              ? `Your connection request to ${pendingSchool} has been submitted. Once your Head Teacher approves it, your full classroom tools will unlock automatically.`
              : 'Request your school\'s official School Connection Code from your Head Teacher and submit it in the Connect to School screen.',
            'Once your Head Teacher approves your request, create classes for each grade and subject you teach.',
            'Share each class\'s unique student class connection code with learners in that subject.'
          ])}
          ${renderActionButton({ label: 'Open Teacher Portal', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/teacher` })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">For educator onboarding assistance, contact <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;text-decoration:none;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a>.</p>
        `
      });
    },
    renderText: (d) => [
      `Torch Grab — Welcome, ${d.displayName || 'Teacher'}! Connect to Your School`,
      '=================================================================',
      `Hello ${d.displayName || 'Teacher'},`,
      '',
      'Your Torch Grab Teacher account is active.',
      `Full Name: ${d.displayName || ''}`,
      `Username: ${d.username || ''}`,
      'Account Role: Teacher (Covered by School Subscription)',
      d.pendingSchoolName ? `School Connection Status: Pending Head Teacher approval at ${d.pendingSchoolName}` : 'School Connection Status: Not yet connected',
      '',
      'HOW TO GET STARTED:',
      '1. Sign in to the Teacher Portal.',
      '2. Enter the official School Connection Code provided by your Head Teacher.',
      '3. Once your Head Teacher approves your request, create your subject classes and share unique student class codes.',
      '',
      `Open Teacher Portal: ${d.portalUrl || (d.baseUrl || getDefaultBaseUrl()) + '/teacher'}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].filter(Boolean).join('\n')
  },

  // 8. Dedicated Head Teacher & School Registration Confirmation Email (Official KSh Pricing + Shared 3-Day School Trial!)
  welcome_headteacher: {
    subject: (d) => `School Registered on Torch Grab: ${d.schoolName || 'Your School'} — 3-Day Free Trial Active`,
    render: (d) => {
      const priceLabel = resolveSchoolKshPriceLabel(d.planPrice || d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh);
      const rows = [
        { label: 'Official School Name', value: d.schoolName || 'Registered School', strong: true },
        { label: 'Head Teacher', value: d.displayName, strong: true },
        { label: 'Username', value: d.username },
        { label: 'Selected School Package', value: d.packageName ? `${d.packageName} (${d.capacityRangeLabel || ''})`.trim() : 'School Subscription', strong: true },
        { label: 'Purchased Student Capacity', value: d.purchasedCapacity ? `${Number(d.purchasedCapacity).toLocaleString('en-US')} student places` : null, strong: true },
        { label: 'Official Subscription Price', value: priceLabel, strong: true },
        { label: 'Shared School Free Trial', value: '3-Day Free Trial — Covers Head Teacher, all approved teachers & students' },
        { label: 'Trial Start', value: d.trialStartFormatted || d.activatedAtFormatted },
        { label: 'Trial Expiry', value: d.trialEndFormatted, strong: true },
        ...(d.schoolConnectionCode ? [{ label: 'Head Teacher School Code (Teachers Only)', value: d.schoolConnectionCode, strong: true }] : [])
      ];

      return wrapEmailLayout({
        preheader: `${d.schoolName || 'Your school'} is registered on Torch Grab (${d.packageName || 'School'} — ${priceLabel}). Shared 3-day free trial active.`,
        heading: `Welcome to Torch Grab — ${d.schoolName || 'School Registered'}`,
        categoryLabel: 'School Registration & 3-Day Free Trial',
        categoryColor: '#0B253A',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Head Teacher')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Congratulations — <strong>${escapeHtml(d.schoolName || 'your school')}</strong> is officially registered on Torch Grab. Your school's shared <strong>3-day free trial</strong> is now active, covering your Head Teacher account, approved teachers, and up to <strong>${escapeHtml(d.purchasedCapacity ? Number(d.purchasedCapacity).toLocaleString('en-US') : '')} students</strong>.</p>
          ${renderDetailTable(rows)}
          ${renderCallout({
            title: 'Important: School Code vs Student Class Codes',
            tone: 'amber',
            bodyHtml: 'Your <strong>Head Teacher School Connection Code</strong> is strictly for <strong>teachers</strong> to request connection to your school (subject to your approval). Do not distribute it to students — approved teachers generate separate <strong>Class Connection Codes</strong> for each subject class.'
          })}
          ${renderSectionHeading('Next Steps in Your School Management Dashboard')}
          ${renderNumberedSteps([
            'Open your Head Teacher School Management Dashboard to review your school overview and student capacity.',
            d.schoolConnectionCode
              ? `Share your unique School Connection Code (${d.schoolConnectionCode}) with authorised teachers at your school.`
              : 'Copy your unique School Connection Code from the dashboard and share it with authorised teachers.',
            'Approve teacher connection requests so teachers can create classes across subjects and grades.',
            'Monitor central student capacity, faculty activity, and subscription billing in Kenyan Shillings (KSh).'
          ])}
          ${renderActionButton({ label: 'Open School Management Dashboard', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin` })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">Questions about school onboarding or subscriptions? Contact <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;text-decoration:none;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a>.</p>
        `
      });
    },
    renderText: (d) => {
      const priceLabel = resolveSchoolKshPriceLabel(d.planPrice || d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh);
      return [
        `Torch Grab — School Registered: ${d.schoolName || 'Your School'}`,
        '=========================================================================',
        `Hello ${d.displayName || 'Head Teacher'},`,
        '',
        `${d.schoolName || 'Your school'} is officially registered on Torch Grab with a shared 3-day free school trial.`,
        `Head Teacher: ${d.displayName || ''}`,
        `Username: ${d.username || ''}`,
        `Package: ${d.packageName || 'School Subscription'}`,
        `Purchased Student Capacity: ${d.purchasedCapacity || ''} student places`,
        `Official Subscription Price: ${priceLabel}`,
        d.trialStartFormatted ? `Trial Start: ${d.trialStartFormatted}` : null,
        d.trialEndFormatted ? `Trial Expiry: ${d.trialEndFormatted}` : null,
        d.schoolConnectionCode ? `Head Teacher School Code (Teachers Only): ${d.schoolConnectionCode}` : null,
        '',
        'NOTE: Share the School Connection Code ONLY with authorised teachers. Students join using class codes created by approved teachers.',
        '',
        `Open School Management Dashboard: ${d.portalUrl || (d.baseUrl || getDefaultBaseUrl()) + '/admin'}`,
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].filter(Boolean).join('\n');
    }
  },

  // 8B. School 24-Hour Trial Expiry Reminder (Head Teacher — KSh)
  school_trial_expiry_reminder: {
    subject: (d) => `Reminder: ${d.schoolName || 'Your School'}'s Torch Grab 3-Day Free Trial Ends in 24 Hours`,
    render: (d) => {
      const priceLabel = resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh);
      return wrapEmailLayout({
        preheader: `Your school's shared 3-day Torch Grab trial expires soon (${d.trialEndFormatted || ''}). Renew for ${priceLabel}.`,
        heading: 'Your School Free Trial Ends in 24 Hours',
        categoryLabel: 'School Trial Reminder',
        categoryColor: '#b45309',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Head Teacher')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">This is a 24-hour reminder that the shared 3-day free trial for <strong>${escapeHtml(d.schoolName || 'your school')}</strong> is approaching expiry.</p>
          ${renderDetailTable([
            { label: 'School', value: d.schoolName, strong: true },
            { label: 'Selected Package', value: d.packageName, strong: true },
            { label: 'Purchased Student Capacity', value: d.purchasedCapacity ? `${Number(d.purchasedCapacity).toLocaleString('en-US')} students` : null },
            { label: 'Official Price Per Term', value: priceLabel, strong: true },
            { label: 'Trial Expires', value: d.trialEndFormatted, strong: true }
          ], { surface: '#fffbeb', border: '#fde68a', labelColor: '#92400e', valueColor: '#78350f' })}
          ${renderActionButton({ label: 'Manage School Subscription', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin#subscription`, bgColor: '#0B253A' })}
        `
      });
    },
    renderText: (d) => `Reminder: ${d.schoolName || 'Your school'}'s 3-day Torch Grab free trial ends in 24 hours (${d.trialEndFormatted || ''}). Package: ${d.packageName || ''} — ${resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh)}. Manage subscription at ${d.portalUrl || getDefaultBaseUrl() + '/admin'}.`
  },

  // 8C. School Trial Expired Notice (Head Teacher — KSh)
  school_trial_expired: {
    subject: (d) => `Action Required: ${d.schoolName || 'Your School'}'s Torch Grab Free Trial Has Expired`,
    render: (d) => {
      const priceLabel = resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh);
      return wrapEmailLayout({
        preheader: `Your school's 3-day Torch Grab trial has expired. All school, teacher, and student records are safely preserved.`,
        heading: 'School Free Trial Expired',
        categoryLabel: 'Renewal Required',
        categoryColor: '#b91c1c',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Head Teacher')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">The shared 3-day free trial for <strong>${escapeHtml(d.schoolName || 'your school')}</strong> has ended. New student enrolments and teacher class management are paused until the school subscription is activated.</p>
          ${renderDetailTable([
            { label: 'School', value: d.schoolName, strong: true },
            { label: 'Selected Package', value: d.packageName, strong: true },
            { label: 'Purchased Student Capacity', value: d.purchasedCapacity ? `${Number(d.purchasedCapacity).toLocaleString('en-US')} students` : null },
            { label: 'Subscription Price', value: priceLabel, strong: true },
            { label: 'Account Data Status', value: 'All teacher, class, and student records preserved safely' }
          ], { surface: '#fef2f2', border: '#fecaca', labelColor: '#991b1b', valueColor: '#7f1d1d' })}
          ${renderActionButton({ label: 'Renew School Subscription', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin#subscription`, bgColor: '#0B253A' })}
        `
      });
    },
    renderText: (d) => `${d.schoolName || 'Your school'}'s 3-day Torch Grab free trial has expired. All records are safely preserved. Activate ${d.packageName || ''} (${resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh)}) in your Head Teacher dashboard.`
  },

  // 8D. School Payment Confirmed & Receipt (Head Teacher — KSh)
  school_payment_confirmed: {
    subject: (d) => `Payment Receipt ${d.receiptNumber || ''} — ${d.schoolName || 'School'} Subscription Confirmed`,
    render: (d) => {
      const priceLabel = resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh);
      return wrapEmailLayout({
        preheader: `Verified payment confirmed (${priceLabel}) for ${d.schoolName || 'your school'}. Receipt ${d.receiptNumber || ''}.`,
        heading: 'School Subscription Payment Confirmed',
        categoryLabel: 'Official KSh Receipt',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Head Teacher')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Thank you. Your verified payment for <strong>${escapeHtml(d.schoolName || 'your school')}</strong> has been confirmed and your academic-term subscription is active.</p>
          ${renderDetailTable([
            { label: 'Receipt Number', value: d.receiptNumber, strong: true },
            { label: 'School', value: d.schoolName, strong: true },
            { label: 'Package', value: d.packageName, strong: true },
            { label: 'Purchased Student Capacity', value: d.purchasedCapacity ? `${Number(d.purchasedCapacity).toLocaleString('en-US')} student places` : null },
            { label: 'Amount Paid', value: priceLabel, strong: true },
            { label: 'Payment Provider', value: d.provider || 'Verified Gateway' },
            { label: 'Provider Reference', value: d.providerReference },
            { label: 'Next Renewal Date', value: d.nextRenewalDateFormatted, strong: true }
          ])}
          ${renderActionButton({ label: 'View Billing History & Receipt', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin#subscription` })}
        `
      });
    },
    renderText: (d) => `Torch Grab Payment Confirmed — Receipt ${d.receiptNumber || ''}\nSchool: ${d.schoolName || ''}\nPackage: ${d.packageName || ''} (${d.purchasedCapacity || ''} students)\nAmount: ${resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh)}\nNext Renewal: ${d.nextRenewalDateFormatted || ''}`
  },

  // 8E. School Payment Failed Notice (Head Teacher — KSh)
  school_payment_failed: {
    subject: (d) => `Payment Unsuccessful — ${d.schoolName || 'Your School'} Torch Grab Subscription`,
    render: (d) => {
      const priceLabel = resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh);
      return wrapEmailLayout({
        preheader: `Your recent school subscription payment (${priceLabel}) could not be completed.`,
        heading: 'School Payment Unsuccessful',
        categoryLabel: 'Payment Failed',
        categoryColor: '#b91c1c',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Head Teacher')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">We could not complete your recent subscription payment for <strong>${escapeHtml(d.schoolName || 'your school')}</strong>. Your subscription has not been upgraded or extended.</p>
          ${renderDetailTable([
            { label: 'School', value: d.schoolName, strong: true },
            { label: 'Package', value: d.packageName },
            { label: 'Amount Attempted', value: priceLabel },
            { label: 'Failure Reason', value: d.failureReason || 'Payment was declined or cancelled by provider' }
          ], { surface: '#fef2f2', border: '#fecaca', labelColor: '#991b1b', valueColor: '#7f1d1d' })}
          ${renderActionButton({ label: 'Retry in Subscription & Billing', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin#subscription`, bgColor: '#0B253A' })}
        `
      });
    },
    renderText: (d) => `Payment unsuccessful for ${d.schoolName || 'your school'} (${resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh)}). Reason: ${d.failureReason || 'Declined'}.`
  },

  // 8F. School Subscription Renewed / Capacity Upgraded (Head Teacher — KSh)
  school_subscription_renewed: {
    subject: (d) => `Subscription Renewed — ${d.schoolName || 'Your School'} (${d.packageName || 'Torch Grab'})`,
    render: (d) => {
      const priceLabel = resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh);
      return wrapEmailLayout({
        preheader: `${d.schoolName || 'Your school'} subscription renewed (${priceLabel}).`,
        heading: 'School Subscription Renewed',
        categoryLabel: 'Subscription Renewed',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Head Teacher')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your academic-term subscription for <strong>${escapeHtml(d.schoolName || 'your school')}</strong> has been renewed successfully.</p>
          ${renderDetailTable([
            { label: 'Receipt Number', value: d.receiptNumber, strong: true },
            { label: 'School', value: d.schoolName, strong: true },
            { label: 'Package', value: d.packageName, strong: true },
            { label: 'Student Capacity', value: d.purchasedCapacity ? `${Number(d.purchasedCapacity).toLocaleString('en-US')} students` : null },
            { label: 'Amount', value: priceLabel, strong: true },
            { label: 'Next Renewal Date', value: d.nextRenewalDateFormatted, strong: true }
          ])}
          ${renderActionButton({ label: 'Open Head Teacher Dashboard', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin` })}
        `
      });
    },
    renderText: (d) => `Subscription renewed for ${d.schoolName || ''}: ${d.packageName || ''} (${d.purchasedCapacity || ''} students) — ${resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.purchasedCapacity, d.priceKsh)}. Receipt: ${d.receiptNumber || ''}.`
  },

  school_capacity_upgraded: {
    subject: (d) => `Student Capacity Updated — ${d.schoolName || 'Your School'} (${d.packageName || ''})`,
    render: (d) => {
      const priceLabel = resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.newCapacity || d.purchasedCapacity, d.priceKsh);
      return wrapEmailLayout({
        preheader: `Your school capacity is now ${d.newCapacity || d.purchasedCapacity} student places (${d.packageName} — ${priceLabel}).`,
        heading: 'School Student Capacity Updated',
        categoryLabel: 'Capacity Upgrade',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Head Teacher')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">The student capacity for <strong>${escapeHtml(d.schoolName || 'your school')}</strong> has been updated.</p>
          ${renderDetailTable([
            { label: 'School', value: d.schoolName, strong: true },
            { label: 'Previous Capacity', value: d.previousCapacity ? `${Number(d.previousCapacity).toLocaleString('en-US')} students` : null },
            { label: 'New Purchased Capacity', value: `${Number(d.newCapacity || d.purchasedCapacity || 0).toLocaleString('en-US')} student places`, strong: true },
            { label: 'Active Package', value: d.packageName, strong: true },
            { label: 'Official Package Price', value: priceLabel, strong: true }
          ])}
          ${renderActionButton({ label: 'View School Dashboard', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin` })}
        `
      });
    },
    renderText: (d) => `Capacity updated for ${d.schoolName || ''}: ${d.newCapacity || d.purchasedCapacity} students (${d.packageName || ''} — ${resolveSchoolKshPriceLabel(d.pricePerTermFormatted, d.newCapacity || d.purchasedCapacity, d.priceKsh)}).`
  },

  // 8G. Teacher Connection Lifecycle Emails (Head Teacher & Teacher)
  teacher_connection_request_headteacher: {
    subject: (d) => `New Teacher Connection Request — ${d.teacherName || 'Teacher'} wants to join ${d.schoolName || 'your school'}`,
    render: (d) => wrapEmailLayout({
      preheader: `${d.teacherName || 'A teacher'} submitted a request to connect to ${d.schoolName || 'your school'}.`,
      heading: 'New Teacher Connection Request',
      categoryLabel: 'Approval Required',
      categoryColor: '#0B253A',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.headteacherName || 'Head Teacher')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">A teacher has used your school connection code to request access to <strong>${escapeHtml(d.schoolName || 'your school')}</strong>. They will not be able to create classes or manage students until you approve their request.</p>
        ${renderDetailTable([
          { label: 'Teacher Name', value: d.teacherName, strong: true },
          { label: 'Teacher Email', value: d.teacherEmail },
          { label: 'Requested Subject', value: d.teacherSubject || 'General CBC' },
          ...(d.teacherGrade ? [{ label: 'Selected Grade Level', value: d.teacherGrade }] : []),
          { label: 'School', value: d.schoolName },
          ...(d.requestedAtFormatted ? [{ label: 'Request Date', value: d.requestedAtFormatted }] : []),
          { label: 'Approval Status', value: 'Pending Head Teacher Approval' }
        ])}
        ${renderActionButton({ label: 'Review & Approve Teacher Request', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin#teachers` })}
      `
    }),
    renderText: (d) => `New teacher request for ${d.schoolName || ''}: ${d.teacherName || ''} (${d.teacherEmail || ''}). Review and approve or reject in your Head Teacher dashboard.`
  },

  teacher_connection_requested: {
    subject: (d) => `Connection Request Submitted — ${d.schoolName || 'School'} (Pending Head Teacher Approval)`,
    render: (d) => wrapEmailLayout({
      preheader: `Your request to join ${d.schoolName || 'your school'} is pending Head Teacher approval.`,
      heading: 'School Connection Request Submitted',
      categoryLabel: 'Pending Approval',
      categoryColor: '#b45309',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.teacherName || 'Teacher')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your request to connect to <strong>${escapeHtml(d.schoolName || 'the school')}</strong> has been received and is awaiting review by the Head Teacher.</p>
        ${renderCallout({
          title: 'What Happens Next',
          tone: 'teal',
          bodyHtml: 'As soon as your Head Teacher approves your connection request, we will notify you and unlock class creation, student class codes, and school management tools in your Teacher Portal.'
        })}
        ${renderActionButton({ label: 'Check Status in Teacher Portal', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/teacher` })}
      `
    }),
    renderText: (d) => `Your request to join ${d.schoolName || 'your school'} has been submitted and is awaiting Head Teacher approval.`
  },

  teacher_connection_approved: {
    subject: (d) => `Approved: You Are Now Connected to ${d.schoolName || 'Your School'} on Torch Grab`,
    render: (d) => wrapEmailLayout({
      preheader: `Your Head Teacher approved your connection to ${d.schoolName || 'your school'}. You can now create classes.`,
      heading: 'School Connection Approved',
      categoryLabel: 'Approved Educator',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.teacherName || 'Teacher')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Great news! The Head Teacher of <strong>${escapeHtml(d.schoolName || 'your school')}</strong> has approved your school connection request.</p>
        ${renderBulletList([
          'Create multiple classes across different subjects and CBC grades (e.g. Mathematics Grade 7, English Grade 7, Science Grade 7).',
          'Generate unique student class connection codes for each class.',
          'Assign homework, publish quizzes, record attendance, and mark student submissions.'
        ])}
        ${renderActionButton({ label: 'Open Teacher Dashboard', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/teacher` })}
      `
    }),
    renderText: (d) => `Approved! You are now connected to ${d.schoolName || 'your school'} on Torch Grab. Sign in at ${d.portalUrl || getDefaultBaseUrl() + '/teacher'} to create classes and class codes.`
  },

  teacher_connection_rejected: {
    subject: (d) => `Update on Your School Connection Request — ${d.schoolName || 'School'}`,
    render: (d) => wrapEmailLayout({
      preheader: `Your request to connect to ${d.schoolName || 'the school'} was not approved.`,
      heading: 'School Connection Request Declined',
      categoryLabel: 'Request Declined',
      categoryColor: '#b91c1c',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.teacherName || 'Teacher')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your request to connect to <strong>${escapeHtml(d.schoolName || 'the school')}</strong> was declined by the Head Teacher.</p>
        ${d.reason ? renderDetailTable([{ label: 'Note from Head Teacher', value: d.reason }]) : ''}
        <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#475569;">If you believe this was in error or entered the wrong school code, please confirm the correct school connection code directly with your Head Teacher.</p>
      `
    }),
    renderText: (d) => `Your request to connect to ${d.schoolName || 'the school'} was declined by the Head Teacher.${d.reason ? ' Note: ' + d.reason : ''}`
  },

  teacher_school_access_revoked: {
    subject: (d) => `Notice: Your School Access at ${d.schoolName || 'School'} Has Been Revoked`,
    render: (d) => wrapEmailLayout({
      preheader: `Your teacher connection to ${d.schoolName || 'the school'} has been revoked by the Head Teacher.`,
      heading: 'School Access Revoked',
      categoryLabel: 'School Affiliation Ended',
      categoryColor: '#b91c1c',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.teacherName || 'Teacher')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">The Head Teacher of <strong>${escapeHtml(d.schoolName || 'your school')}</strong> has removed your account from the school's active faculty roster.</p>
        ${renderDetailTable([
          { label: 'School', value: d.schoolName, strong: true },
          { label: 'Access Status', value: 'School management & class codes revoked immediately' },
          { label: 'Account Status', value: 'Your personal Torch Grab Teacher account and historical records remain preserved' },
          ...(d.reason ? [{ label: 'Note', value: d.reason }] : [])
        ], { surface: '#fef2f2', border: '#fecaca', labelColor: '#991b1b', valueColor: '#7f1d1d' })}
      `
    }),
    renderText: (d) => `Your school access at ${d.schoolName || 'the school'} has been revoked by the Head Teacher. Your Torch Grab account and historical academic records remain preserved.`
  },

  // 8H. Student Class Enrolment Emails
  student_class_joined: {
    subject: (d) => `Joined Class: ${d.className || 'Class'} at ${d.schoolName || 'Your School'}`,
    render: (d) => wrapEmailLayout({
      preheader: `You have joined ${d.className || 'your class'} (${d.subject || 'CBC'}) at ${d.schoolName || 'your school'}.`,
      heading: 'Class Enrolment Confirmed',
      categoryLabel: 'Enrolled in Class',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.studentName || 'Student')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">You have successfully joined <strong>${escapeHtml(d.className || 'your class')}</strong> at <strong>${escapeHtml(d.schoolName || 'your school')}</strong>.</p>
        ${renderDetailTable([
          { label: 'School', value: d.schoolName, strong: true },
          { label: 'Class', value: d.className, strong: true },
          { label: 'Subject', value: d.subject || 'General CBC' },
          { label: 'Grade', value: d.grade },
          { label: 'Teacher', value: d.teacherName },
          { label: 'Billing Status', value: 'Covered by your school subscription (Free for students)' }
        ])}
        ${renderActionButton({ label: 'Open Student Dashboard', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/app` })}
      `
    }),
    renderText: (d) => `Enrolment confirmed: You joined ${d.className || ''} (${d.subject || ''}) at ${d.schoolName || ''}. Covered by your school subscription.`
  },

  student_class_join_failed: {
    subject: (d) => `Unable to Join Class — ${d.schoolName || 'School'}`,
    render: (d) => wrapEmailLayout({
      preheader: `We could not complete your class enrolment (${d.reason || 'capacity or subscription restriction'}).`,
      heading: 'Class Enrolment Could Not Be Completed',
      categoryLabel: 'Enrolment Notice',
      categoryColor: '#b45309',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.studentName || 'Student')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your attempt to join <strong>${escapeHtml(d.className || 'a class')}</strong> could not be completed at this time.</p>
        ${renderDetailTable([
          ...(d.schoolName ? [{ label: 'School', value: d.schoolName }] : []),
          ...(d.className ? [{ label: 'Class', value: d.className }] : []),
          { label: 'Reason', value: d.reason || 'School capacity reached or school subscription inactive', strong: true }
        ], { surface: '#fffbeb', border: '#fde68a', labelColor: '#92400e', valueColor: '#78350f' })}
        <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">Please let your teacher or Head Teacher know so they can assist or upgrade the school's student capacity.</p>
      `
    }),
    renderText: (d) => `Unable to join ${d.className || 'class'}: ${d.reason || 'School capacity reached or subscription inactive'}. Please contact your teacher or Head Teacher.`
  },

  // 9. Subscription & Free Trial Confirmation (Account-aware USD pricing, single authoritative timestamp)
  trial_confirmation: {
    subject: (d) => `Your Torch Grab 3-Day Free Trial Is Active — ${d.planName || platformConfig.PLANS.independent_learning.name}`,
    render: (d) => {
      const isStudent = d.role === 'student' || d.planId === 'student';
      const planCfg = isStudent ? platformConfig.PLANS.student : platformConfig.PLANS.independent_learning;
      const priceDisplay = resolveUsdPriceLabel(d.planPrice, planCfg.id);
      const billingFreq = d.billingFrequency || planCfg.billingFrequency;
      const portalHref = d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}${isStudent ? '/app' : '/independent'}`;
      const ctaText = isStudent ? 'Open Student Dashboard' : 'Open Independent Learner Portal';

      const rows = [
        { label: 'Account Holder', value: d.displayName, strong: true },
        ...(d.username ? [{ label: 'Username', value: d.username }] : []),
        { label: 'Account Type', value: d.accountTypeLabel || (isStudent ? 'Student' : 'Independent Learner') },
        { label: 'Selected Plan', value: d.planName || planCfg.name, strong: true },
        { label: 'Grade Level', value: d.pathway ? `${d.grade} (${d.pathway} Pathway)` : d.grade },
        { label: 'Trial Start', value: d.trialStartFormatted },
        { label: 'Trial Expiry', value: d.trialEndFormatted, strong: true },
        { label: 'Trial Duration', value: `${planCfg.trialDays} days (${planCfg.trialHours} hours)` },
        { label: 'Standard Subscription Price', value: `${priceDisplay} (after trial)` },
        { label: 'Billing Frequency', value: billingFreq },
        { label: 'Current Billing Status', value: d.billingStatus || '3-Day Free Trial Active — No payment details collected' }
      ];

      return wrapEmailLayout({
        preheader: `Your 3-day free trial for ${d.planName || planCfg.name} is active. Standard rate ${priceDisplay}, no automatic charges.`,
        heading: 'Your 3-Day Free Trial Is Active',
        categoryLabel: '3-Day Free Trial Confirmed',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Learner')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your email has been verified and your 3-day free trial for <strong>${escapeHtml(d.planName || planCfg.name)}</strong> is now officially active.</p>
          ${renderDetailTable(rows)}
          ${renderCallout({
            title: 'Billing Transparency — No Automatic Charges',
            tone: 'teal',
            bodyHtml: `Torch Grab has not collected any payment details for this free trial, and automatic billing is not configured. You will <strong>not</strong> be charged automatically when your 3-day trial expires. To continue after your trial once paid billing is enabled, a payment method will be required. We will send you a reminder <strong>24 hours before</strong> expiry, and you can manage or cancel your subscription at any time in <strong>Account Settings</strong>.`
          })}
          ${renderActionButton({ label: ctaText, href: portalHref })}
        `
      });
    },
    renderText: (d) => {
      const isStudent = d.role === 'student' || d.planId === 'student';
      const planCfg = isStudent ? platformConfig.PLANS.student : platformConfig.PLANS.independent_learning;
      const priceDisplay = resolveUsdPriceLabel(d.planPrice, planCfg.id);
      const billingFreq = d.billingFrequency || planCfg.billingFrequency;
      const portalHref = d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}${isStudent ? '/app' : '/independent'}`;
      return [
        `Torch Grab — Your 3-Day Free Trial Is Active (${d.planName || planCfg.name})`,
        '===================================================================',
        `Hello ${d.displayName || 'Learner'},`,
        '',
        `Account Holder: ${d.displayName || ''}`,
        `Account Type: ${d.accountTypeLabel || (isStudent ? 'Student' : 'Independent Learner')}`,
        `Selected Plan: ${d.planName || planCfg.name}`,
        d.grade ? `Grade Level: ${d.grade}` : null,
        `Trial Start: ${d.trialStartFormatted || ''}`,
        `Trial Expiry: ${d.trialEndFormatted || ''}`,
        `Trial Duration: ${planCfg.trialDays} days (${planCfg.trialHours} hours)`,
        `Standard Subscription Price: ${priceDisplay} (after trial)`,
        `Billing Frequency: ${billingFreq}`,
        `Current Billing Status: ${d.billingStatus || '3-Day Free Trial Active — No payment details collected'}`,
        '',
        'NO AUTOMATIC CHARGES: Torch Grab has not collected payment details and will NOT automatically charge you when your trial ends.',
        'You will receive a reminder 24 hours before expiry and can cancel anytime in Account Settings.',
        '',
        `Portal: ${portalHref}`,
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].filter(Boolean).join('\n');
    }
  },

  // 10. Trial Ending Reminder (24 hours before expiry — USD only, explicit timezone)
  trial_ending_reminder: {
    subject: () => 'Reminder: Your Torch Grab 3-Day Free Trial Ends in 24 Hours',
    render: (d) => {
      const isStudent = d.role === 'student' || d.planId === 'student';
      const planCfg = isStudent ? platformConfig.PLANS.student : platformConfig.PLANS.independent_learning;
      const priceDisplay = resolveUsdPriceLabel(d.planPrice, planCfg.id);
      const billingFreq = d.billingFrequency || planCfg.billingFrequency;
      const cancelHref = d.cancelUrl || `${d.baseUrl || getDefaultBaseUrl()}${isStudent ? '/app#settings' : '/independent#settings'}`;

      const rows = [
        { label: 'Account Holder', value: d.displayName, strong: true },
        { label: 'Selected Plan', value: d.planName || planCfg.name },
        { label: 'Trial Expires', value: d.trialEndFormatted, strong: true },
        { label: 'First Billing Date (If Subscribed)', value: d.firstBillingDateFormatted || d.trialEndFormatted },
        { label: 'Standard Subscription Price', value: `${priceDisplay} (${billingFreq})`, strong: true },
        { label: 'Automatic Billing Status', value: 'Not active — no payment method collected, no automatic charge' }
      ];

      return wrapEmailLayout({
        preheader: `Your Torch Grab 3-day free trial ends in less than 24 hours (${d.trialEndFormatted}). No automatic charge will be taken.`,
        heading: 'Your Free Trial Ends in 24 Hours',
        categoryLabel: '24-Hour Trial Reminder',
        categoryColor: '#b45309',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Learner')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">This is your scheduled 24-hour reminder that your 3-day free trial for <strong>${escapeHtml(d.planName || planCfg.name)}</strong> is approaching its expiry time.</p>
          ${renderDetailTable(rows, { surface: '#fffbeb', border: '#fde68a', labelColor: '#92400e', valueColor: '#78350f' })}
          ${renderSectionHeading('What Happens When Your Trial Ends')}
          ${renderBulletList([
            'No automatic payment will be taken — Torch Grab does not automatically charge expired free trials.',
            'Trial-only learning and assessment features will pause until a paid subscription is explicitly activated.',
            'Your account, completed lessons, XP, assessment history, and achievements remain safely preserved.'
          ])}
          ${renderActionButton({ label: 'Manage Subscription in Account Settings', href: cancelHref, bgColor: '#0B253A' })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">To cancel immediately, open <strong>Account Settings &rarr; Subscription &amp; Billing</strong> and select <strong>Cancel Free Trial</strong>.</p>
        `
      });
    },
    renderText: (d) => {
      const isStudent = d.role === 'student' || d.planId === 'student';
      const planCfg = isStudent ? platformConfig.PLANS.student : platformConfig.PLANS.independent_learning;
      const priceDisplay = resolveUsdPriceLabel(d.planPrice, planCfg.id);
      const billingFreq = d.billingFrequency || planCfg.billingFrequency;
      const cancelHref = d.cancelUrl || `${d.baseUrl || getDefaultBaseUrl()}${isStudent ? '/app#settings' : '/independent#settings'}`;
      return [
        'Torch Grab — Your 3-Day Free Trial Ends in 24 Hours',
        '==============================================',
        `Hello ${d.displayName || 'Learner'},`,
        '',
        `Plan: ${d.planName || planCfg.name}`,
        `Trial Expires: ${d.trialEndFormatted || ''}`,
        `Standard Subscription Price: ${priceDisplay} (${billingFreq})`,
        'Automatic Billing: Not active (no payment method collected; no automatic charge)',
        '',
        'WHAT HAPPENS WHEN YOUR TRIAL ENDS:',
        '- No automatic payment will be taken.',
        '- Trial-only features will pause upon expiry.',
        '- Your account, completed lessons, XP, and assessment history remain safely preserved.',
        '',
        `Manage or cancel in Account Settings: ${cancelHref}`,
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].join('\n');
    }
  },

  // 11. Subscription Confirmation (USD only — for future provider-confirmed paid subscriptions)
  subscription_confirmation: {
    subject: (d) => `Torch Grab Subscription Confirmed — ${d.planName || platformConfig.PLANS.independent_learning.name}`,
    render: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const priceDisplay = resolveUsdPriceLabel(d.planPrice, planCfg.id);
      const rows = [
        { label: 'Account Holder', value: d.displayName, strong: true },
        ...(d.username ? [{ label: 'Username', value: d.username }] : []),
        { label: 'Account Type', value: d.accountTypeLabel || 'Subscriber' },
        { label: 'Subscription Plan', value: d.planName || planCfg.name, strong: true },
        { label: 'Subscription Price', value: priceDisplay, strong: true },
        { label: 'Billing Frequency', value: d.billingFrequency || planCfg.billingFrequency },
        { label: 'Subscription Status', value: d.subscriptionStatus || 'Active' },
        { label: 'Confirmed On', value: d.confirmedAtFormatted },
        ...(d.nextBillingDateFormatted ? [{ label: 'Next Billing Date', value: d.nextBillingDateFormatted }] : []),
        ...(d.transactionReference ? [{ label: 'Payment Reference', value: d.transactionReference }] : [])
      ];

      return wrapEmailLayout({
        preheader: `Your Torch Grab ${d.planName || planCfg.name} subscription (${priceDisplay}) is confirmed.`,
        heading: 'Subscription Confirmed',
        categoryLabel: 'Subscription Confirmation',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Learner')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Thank you for subscribing to Torch Grab. Your subscription details are confirmed below.</p>
          ${renderDetailTable(rows)}
          ${renderActionButton({ label: 'Manage Subscription', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/independent#settings` })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">All Torch Grab consumer subscription pricing is billed in USD (${platformConfig.CURRENCY_CONFIG.symbol}). You can review your billing history or cancel at any time in Account Settings.</p>
        `
      });
    },
    renderText: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const priceDisplay = resolveUsdPriceLabel(d.planPrice, planCfg.id);
      return [
        'Torch Grab — Subscription Confirmed',
        '=============================',
        `Hello ${d.displayName || 'Learner'},`,
        '',
        `Subscription Plan: ${d.planName || planCfg.name}`,
        `Subscription Price: ${priceDisplay}`,
        `Billing Frequency: ${d.billingFrequency || planCfg.billingFrequency}`,
        `Status: ${d.subscriptionStatus || 'Active'}`,
        d.confirmedAtFormatted ? `Confirmed On: ${d.confirmedAtFormatted}` : null,
        d.nextBillingDateFormatted ? `Next Billing Date: ${d.nextBillingDateFormatted}` : null,
        d.transactionReference ? `Reference: ${d.transactionReference}` : null,
        '',
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].filter(Boolean).join('\n');
    }
  },

  // 12. Subscription / Trial Cancellation Confirmation (Accurate status, access state, $0.00 USD)
  account_cancellation_confirmation: {
    subject: () => 'Confirmation: Your Torch Grab Trial / Subscription Has Been Cancelled',
    render: (d) => {
      const zeroUsd = platformConfig.formatUsd(0);
      const rows = [
        { label: 'Account Holder', value: d.displayName, strong: true },
        ...(d.username ? [{ label: 'Username', value: d.username }] : []),
        { label: 'Plan', value: d.planName || platformConfig.PLANS.independent_learning.name },
        { label: 'Cancellation Status', value: d.cancellationStatus || 'Cancelled', strong: true },
        { label: 'Cancelled On', value: d.cancelledAtFormatted },
        { label: 'Access Status', value: d.accessStatus || 'Trial-only features deactivated immediately' },
        { label: 'Charges Incurred', value: `${zeroUsd} USD (No charges)` }
      ];

      return wrapEmailLayout({
        preheader: `Your Torch Grab subscription has been cancelled (${zeroUsd} USD charged). Your learning history remains preserved.`,
        heading: 'Cancellation Confirmed',
        categoryLabel: 'Subscription Cancelled',
        categoryColor: '#b91c1c',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Learner')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">This email confirms that your <strong>${escapeHtml(d.planName || platformConfig.PLANS.independent_learning.name)}</strong> trial/subscription has been cancelled as requested.</p>
          ${renderDetailTable(rows, { surface: '#fef2f2', border: '#fecaca', labelColor: '#991b1b', valueColor: '#7f1d1d' })}
          ${renderCallout({
            title: 'Your Learning Records Remain Safely Preserved',
            tone: 'teal',
            bodyHtml: 'Cancelling does <strong>not</strong> delete your account, completed lessons, XP, assessment history, or achievements. Restricted trial features have been deactivated immediately, and no future charges will be generated.'
          })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">If you did not request this cancellation, please contact us immediately at <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;font-weight:600;text-decoration:none;">${platformConfig.OFFICIAL_EMAIL}</a>.</p>
        `
      });
    },
    renderText: (d) => {
      const zeroUsd = platformConfig.formatUsd(0);
      return [
        'Torch Grab — Subscription / Trial Cancellation Confirmed',
        '==================================================',
        `Hello ${d.displayName || 'Learner'},`,
        '',
        `Plan: ${d.planName || platformConfig.PLANS.independent_learning.name}`,
        `Cancellation Status: ${d.cancellationStatus || 'Cancelled'}`,
        `Cancelled On: ${d.cancelledAtFormatted || ''}`,
        `Access Status: ${d.accessStatus || 'Trial-only features deactivated immediately'}`,
        `Charges Incurred: ${zeroUsd} USD (No charges)`,
        '',
        'YOUR DATA IS PRESERVED: Your account, completed lessons, XP, achievements, and assessment records have NOT been deleted.',
        '',
        `If you did not request this cancellation, contact ${platformConfig.OFFICIAL_EMAIL} immediately.`,
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].join('\n');
    }
  },

  // 13. Account Security Notification
  security_notification: {
    subject: (d) => `Torch Grab Security Notification: ${d.eventTitle || 'Account Security Event'}`,
    render: (d) => {
      const tsDisplay = d.timestampFormatted || (d.timestamp ? timeService.formatAuthoritativeDateTime(d.timestamp, d.timeZone || platformConfig.DEFAULT_TIMEZONE) : timeService.formatAuthoritativeDateTime(Date.now(), platformConfig.DEFAULT_TIMEZONE));
      return wrapEmailLayout({
        preheader: `Security alert for your Torch Grab account: ${d.eventTitle || 'Account activity detected'}.`,
        heading: d.eventTitle || 'Account Security Notification',
        categoryLabel: 'Security Alert',
        categoryColor: '#b91c1c',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || d.username || 'Torch Grab User')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">${escapeHtml(d.message || 'We recorded a security-relevant event on your Torch Grab account.')}</p>
          ${renderDetailTable([
            { label: 'Event', value: d.action || d.eventTitle || 'Account Security Event', strong: true },
            { label: 'Date & Time', value: tsDisplay },
            ...(d.ip ? [{ label: 'Source IP', value: d.ip }] : [])
          ])}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">If you recognise this activity, no further action is needed. If you did not authorise it, update your password immediately and contact <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;font-weight:600;text-decoration:none;">${platformConfig.OFFICIAL_EMAIL}</a>.</p>
        `
      });
    },
    renderText: (d) => {
      const tsDisplay = d.timestampFormatted || (d.timestamp ? timeService.formatAuthoritativeDateTime(d.timestamp, d.timeZone || platformConfig.DEFAULT_TIMEZONE) : timeService.formatAuthoritativeDateTime(Date.now(), platformConfig.DEFAULT_TIMEZONE));
      return [
        `Torch Grab SECURITY NOTIFICATION: ${d.eventTitle || 'Account Security Event'}`,
        '========================================================',
        `Hello ${d.displayName || d.username || 'Torch Grab User'},`,
        '',
        d.message || 'We recorded a security-relevant event on your Torch Grab account.',
        `Event: ${d.action || d.eventTitle || 'Account Security Event'}`,
        `Date & Time: ${tsDisplay}`,
        '',
        `If this was not you, update your password immediately and contact ${platformConfig.OFFICIAL_EMAIL}.`,
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].join('\n');
    }
  },

  // 14. Password Reset
  password_reset: {
    subject: () => 'Reset your Torch Grab password',
    render: (d) => wrapEmailLayout({
      preheader: 'Use this secure single-use link to reset your Torch Grab password.',
      heading: 'Password Reset Request',
      categoryLabel: 'Account Security',
      categoryColor: '#0B253A',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || d.username || 'Torch Grab User')}</strong>,</p>
        <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#334155;">We received a request to reset the password for your Torch Grab account. Click the button below to choose a new password. This single-use link expires in <strong>60 minutes</strong>.</p>
        ${renderActionButton({ label: 'Reset Password', href: d.resetUrl || `${d.baseUrl || getDefaultBaseUrl()}/login` })}
        <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">If you did not request a password reset, you can safely ignore this email and your current password will remain unchanged.</p>
      `
    }),
    renderText: (d) => [
      'Torch Grab — Password Reset Request',
      '=============================',
      `Hello ${d.displayName || d.username || 'Torch Grab User'},`,
      '',
      `Reset your Torch Grab password (single-use link, expires in 60 minutes): ${d.resetUrl}`,
      'If you did not request this reset, please ignore this email.',
      '',
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  // 15. Parent Invite & Linked Confirmations
  parent_invite: {
    subject: (d) => `Invitation to Connect Your Parent Account with ${d.learnerName} on Torch Grab`,
    render: (d) => wrapEmailLayout({
      preheader: `${d.learnerName} shared a Torch Grab parent-linking code with you.`,
      heading: 'Parent Account Linking Invitation',
      categoryLabel: 'Parent Portal',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello,</p>
        <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#334155;"><strong>${escapeHtml(d.learnerName)}</strong> has invited you to link your Torch Grab Parent / Guardian account to view their verified learning progress.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0;">
          <tr>
            <td align="center" style="background-color:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;padding:20px;">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#0f766e;margin-bottom:8px;">Parent Linking Code</div>
              <div style="font-family:'Courier New',Courier,monospace;font-size:26px;font-weight:800;letter-spacing:4px;color:#0B253A;">${escapeHtml(d.code)}</div>
            </td>
          </tr>
        </table>
        ${renderActionButton({ label: 'Open Parent Dashboard', href: `${d.baseUrl || getDefaultBaseUrl()}/parent` })}
      `
    }),
    renderText: (d) => [
      'Torch Grab — Parent Account Linking Invitation',
      '========================================',
      `${d.learnerName} invited you to connect your Torch Grab Parent / Guardian account.`,
      `Parent Linking Code: ${d.code}`,
      `Open Parent Dashboard: ${(d.baseUrl || getDefaultBaseUrl()) + '/parent'}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  parent_linked: {
    subject: (d) => `Confirmed: Your Parent Account Is Linked to ${d.learnerName}`,
    render: (d) => wrapEmailLayout({
      preheader: `Your Torch Grab Parent / Guardian account is now linked to ${d.learnerName}.`,
      heading: 'Parent Account Linked',
      categoryLabel: 'Parent Portal Confirmed',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your Torch Grab Parent / Guardian account has been securely linked to <strong>${escapeHtml(d.learnerName)}</strong>. You can now view verified learning progress, study activity, and assessment summaries in your Parent Dashboard.</p>
        ${renderActionButton({ label: 'Open Parent Dashboard', href: `${d.baseUrl || getDefaultBaseUrl()}/parent` })}
      `
    }),
    renderText: (d) => [
      'Torch Grab — Parent Account Linked',
      '============================',
      `Your Torch Grab Parent / Guardian account is now linked to ${d.learnerName}.`,
      `Open Parent Dashboard: ${(d.baseUrl || getDefaultBaseUrl()) + '/parent'}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  assignment_due: {
    subject: (d) => `Reminder: Assignment "${d.assignmentTitle}" Due Soon`,
    render: (d) => wrapEmailLayout({
      preheader: `Your assignment "${d.assignmentTitle}" (${d.subject}) is due soon.`,
      heading: 'Upcoming Assignment Deadline',
      categoryLabel: 'Deadline Reminder',
      categoryColor: '#b45309',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.studentName || 'Student')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">This is a reminder that your classroom assignment is due soon.</p>
        ${renderDetailTable([
          { label: 'Assignment', value: d.assignmentTitle, strong: true },
          { label: 'Learning Area', value: d.subject },
          { label: 'Due Date & Time', value: d.dueDateFormatted, strong: true }
        ], { surface: '#fffbeb', border: '#fde68a', labelColor: '#92400e', valueColor: '#78350f' })}
        ${renderActionButton({ label: 'Open Assignments', href: d.assignmentUrl || `${d.baseUrl || getDefaultBaseUrl()}/app#assignments` })}
      `
    }),
    renderText: (d) => [
      'Torch Grab — Upcoming Assignment Deadline',
      '===================================',
      `Hello ${d.studentName || 'Student'},`,
      `Assignment: ${d.assignmentTitle}`,
      `Learning Area: ${d.subject}`,
      `Due: ${d.dueDateFormatted}`,
      `Open Assignments: ${d.assignmentUrl || (d.baseUrl || getDefaultBaseUrl()) + '/app#assignments'}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  // Backward-compatible aliases (routed cleanly into the unified templates)
  account_verification: {
    subject: (d) => d.code ? TEMPLATES.email_verification_code.subject(d) : 'Verify your Torch Grab account',
    render: (d) => d.code
      ? TEMPLATES.email_verification_code.render(d)
      : wrapEmailLayout({
          heading: 'Verify Your Email Address',
          categoryLabel: 'Email Verification',
          baseUrl: d.baseUrl,
          bodyHtml: `<p style="font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || d.username)}</strong>,</p><p style="font-size:15px;line-height:1.6;color:#334155;">Please verify your email address to activate your Torch Grab account.</p>${renderActionButton({ label: 'Verify Account', href: d.verificationUrl || `${d.baseUrl || getDefaultBaseUrl()}/login` })}`
        }),
    renderText: (d) => d.code
      ? TEMPLATES.email_verification_code.renderText(d)
      : `Hello ${d.displayName || d.username},\nVerify your Torch Grab account: ${d.verificationUrl}\nOfficial Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
  },

  welcome: {
    subject: (d) => {
      const r = String(d.role || '').toLowerCase();
      if (r === 'parent') return TEMPLATES.welcome_parent.subject(d);
      if (r === 'independent') return TEMPLATES.welcome_independent.subject(d);
      if (r === 'teacher') return TEMPLATES.welcome_teacher.subject(d);
      if (r === 'school_admin' || r === 'headteacher') return TEMPLATES.welcome_headteacher.subject(d);
      if (r === 'student') return TEMPLATES.welcome_student.subject(d);
      return TEMPLATES.account_activation.subject(d);
    },
    render: (d) => {
      const r = String(d.role || '').toLowerCase();
      if (r === 'parent') return TEMPLATES.welcome_parent.render(d);
      if (r === 'independent') return TEMPLATES.welcome_independent.render(d);
      if (r === 'teacher') return TEMPLATES.welcome_teacher.render(d);
      if (r === 'school_admin' || r === 'headteacher') return TEMPLATES.welcome_headteacher.render(d);
      if (r === 'student') return TEMPLATES.welcome_student.render(d);
      return TEMPLATES.account_activation.render(d);
    },
    renderText: (d) => {
      const r = String(d.role || '').toLowerCase();
      if (r === 'parent') return TEMPLATES.welcome_parent.renderText(d);
      if (r === 'independent') return TEMPLATES.welcome_independent.renderText(d);
      if (r === 'teacher') return TEMPLATES.welcome_teacher.renderText(d);
      if (r === 'school_admin' || r === 'headteacher') return TEMPLATES.welcome_headteacher.renderText(d);
      if (r === 'student') return TEMPLATES.welcome_student.renderText(d);
      return TEMPLATES.account_activation.renderText(d);
    }
  },

  trial_started: {
    subject: (d) => TEMPLATES.trial_confirmation.subject(d),
    render: (d) => TEMPLATES.trial_confirmation.render({ ...d, trialEndFormatted: d.trialEndFormatted || d.endDate }),
    renderText: (d) => TEMPLATES.trial_confirmation.renderText({ ...d, trialEndFormatted: d.trialEndFormatted || d.endDate })
  },

  trial_expiring: {
    subject: (d) => TEMPLATES.trial_ending_reminder.subject(d),
    render: (d) => TEMPLATES.trial_ending_reminder.render({ ...d, trialEndFormatted: d.trialEndFormatted || d.endDate, cancelUrl: d.cancelUrl || d.accountSettingsUrl }),
    renderText: (d) => TEMPLATES.trial_ending_reminder.renderText({ ...d, trialEndFormatted: d.trialEndFormatted || d.endDate, cancelUrl: d.cancelUrl || d.accountSettingsUrl })
  },

  security_alert: {
    subject: (d) => TEMPLATES.security_notification.subject(d),
    render: (d) => TEMPLATES.security_notification.render(d),
    renderText: (d) => TEMPLATES.security_notification.renderText(d)
  },

  // 13. Parent Progress Centre — Weekly Summary (Privacy-minimised, constructive, real data only)
  parent_weekly_summary: {
    subject: (d) => `Torch Grab Weekly Learning Summary for ${d.studentName || 'Your Child'}`,
    render: (d) => {
      const rows = [
        { label: 'Learner', value: d.studentName || 'Linked Learner', strong: true },
        ...(d.grade ? [{ label: 'Grade', value: d.grade }] : []),
        { label: 'Report Period', value: d.periodRange || 'Past 7 Days' },
        { label: 'Lessons Completed', value: String(d.lessonsCompleted ?? 0), strong: true },
        { label: 'Quizzes / Practice', value: String(d.quizzesCompleted ?? 0) },
        { label: 'Assignments Submitted', value: String(d.assignmentsSubmitted ?? 0) },
        { label: 'Tracked Study Time', value: `${Number(d.studyMinutes || 0)} min` },
        { label: 'Average Score', value: d.averageScorePct !== null && d.averageScorePct !== undefined ? `${d.averageScorePct}%` : 'Not enough activity to assess' }
      ];
      return wrapEmailLayout({
        preheader: `Weekly Torch Grab progress update for ${d.studentName || 'your child'}.`,
        heading: 'Weekly Learning Summary',
        categoryLabel: 'Parent Progress Centre',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.parentName || 'Parent / Guardian')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Here is the verified weekly learning snapshot for <strong>${escapeHtml(d.studentName || 'your child')}</strong> on Torch Grab.</p>
          ${renderDetailTable(rows)}
          ${d.comparisonSummary ? `<p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(d.comparisonSummary)}</p>` : ''}
          ${renderActionButton({ label: 'Open Parent Progress Centre', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#reports` })}
          <p style="margin:0;font-size:12.5px;line-height:1.6;color:#64748b;">You can manage your weekly summary preferences at any time inside Parent Settings.</p>
        `
      });
    },
    renderText: (d) => [
      `Torch Grab — Weekly Learning Summary for ${d.studentName || 'Your Child'}`,
      '================================================================',
      `Hello ${d.parentName || 'Parent / Guardian'},`,
      '',
      `Period: ${d.periodRange || 'Past 7 Days'}`,
      `Lessons Completed: ${d.lessonsCompleted ?? 0}`,
      `Quizzes / Practice: ${d.quizzesCompleted ?? 0}`,
      `Assignments Submitted: ${d.assignmentsSubmitted ?? 0}`,
      `Tracked Study Time: ${Number(d.studyMinutes || 0)} min`,
      `Average Score: ${d.averageScorePct !== null && d.averageScorePct !== undefined ? `${d.averageScorePct}%` : 'Not enough activity to assess'}`,
      d.comparisonSummary ? `\n${d.comparisonSummary}` : '',
      '',
      `View full report: ${d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#reports`}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].filter(Boolean).join('\n')
  },

  // 14. Parent Progress Centre — Assignment Published / Due Update
  parent_assignment_update: {
    subject: (d) => `Torch Grab Assignment Update: ${d.assignmentTitle || 'Coursework'} (${d.studentName || 'Your Child'})`,
    render: (d) => {
      const rows = [
        { label: 'Learner', value: d.studentName || 'Linked Learner', strong: true },
        { label: 'Assignment', value: d.assignmentTitle || 'Coursework', strong: true },
        { label: 'Subject', value: d.subject || 'General' },
        ...(d.dueDate ? [{ label: 'Due Date', value: d.dueDate }] : []),
        ...(d.teacherName ? [{ label: 'Teacher', value: d.teacherName }] : [])
      ];
      return wrapEmailLayout({
        preheader: `Assignment update for ${d.studentName || 'your child'}: ${d.assignmentTitle || 'Coursework'}.`,
        heading: 'New Assignment Update',
        categoryLabel: 'Coursework Notice',
        categoryColor: '#10243A',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.parentName || 'Parent / Guardian')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">A coursework assignment update has been recorded for <strong>${escapeHtml(d.studentName || 'your child')}</strong>.</p>
          ${renderDetailTable(rows)}
          ${renderActionButton({ label: 'View Assignments & Quizzes', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#assignments` })}
        `
      });
    },
    renderText: (d) => [
      `Torch Grab — Assignment Update (${d.studentName || 'Your Child'})`,
      '========================================',
      `Assignment: ${d.assignmentTitle || 'Coursework'}`,
      `Subject: ${d.subject || 'General'}`,
      d.dueDate ? `Due Date: ${d.dueDate}` : null,
      d.teacherName ? `Teacher: ${d.teacherName}` : null,
      '',
      `View in Parent Portal: ${d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#assignments`}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].filter(Boolean).join('\n')
  },

  // 15. Parent Progress Centre — Marked Work / Released Results
  parent_marked_work: {
    subject: (d) => `Torch Grab Marked Work Ready: ${d.assignmentTitle || 'Assessment'} (${d.studentName || 'Your Child'})`,
    render: (d) => {
      const rows = [
        { label: 'Learner', value: d.studentName || 'Linked Learner', strong: true },
        { label: 'Work Marked', value: d.assignmentTitle || 'Assessment', strong: true },
        { label: 'Subject', value: d.subject || 'General' },
        { label: 'Result', value: d.scoreDisplay || 'Marked — View in Portal', strong: true },
        ...(d.teacherName ? [{ label: 'Marked By', value: d.teacherName }] : [])
      ];
      return wrapEmailLayout({
        preheader: `Marked work is now available for ${d.studentName || 'your child'}.`,
        heading: 'Marked Work Available',
        categoryLabel: 'Assessment Result',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.parentName || 'Parent / Guardian')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Marked results have been published for <strong>${escapeHtml(d.studentName || 'your child')}</strong>. Sign in to the Parent Progress Centre to review full details and teacher notes.</p>
          ${renderDetailTable(rows)}
          ${renderActionButton({ label: 'Review Marked Work', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#assignments` })}
        `
      });
    },
    renderText: (d) => [
      `Torch Grab — Marked Work Ready (${d.studentName || 'Your Child'})`,
      '========================================',
      `Work: ${d.assignmentTitle || 'Assessment'}`,
      `Subject: ${d.subject || 'General'}`,
      `Result: ${d.scoreDisplay || 'View in Parent Portal'}`,
      d.teacherName ? `Marked By: ${d.teacherName}` : null,
      '',
      `Review in Parent Portal: ${d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#assignments`}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].filter(Boolean).join('\n')
  },

  // 16. Parent Progress Centre — Teacher Feedback / Contact Reply Notice
  parent_teacher_feedback: {
    subject: (d) => `Teacher Update from ${d.teacherName || 'Torch Grab Teacher'} (${d.studentName || 'Your Child'})`,
    render: (d) => {
      const rows = [
        { label: 'Learner', value: d.studentName || 'Linked Learner', strong: true },
        { label: 'Teacher', value: d.teacherName || 'Assigned Teacher', strong: true },
        ...(d.subject ? [{ label: 'Topic / Subject', value: d.subject }] : [])
      ];
      return wrapEmailLayout({
        preheader: `New teacher feedback is ready to view in your Torch Grab Parent Progress Centre.`,
        heading: 'Teacher Feedback Available',
        categoryLabel: 'Parent-Teacher Communication',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.parentName || 'Parent / Guardian')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;"><strong>${escapeHtml(d.teacherName || 'Your child’s teacher')}</strong> has posted an update regarding <strong>${escapeHtml(d.studentName || 'your child')}</strong>. For student privacy, please sign in to read the full teacher note inside Torch Grab.</p>
          ${renderDetailTable(rows)}
          ${renderActionButton({ label: 'View Teacher Update', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#teachers` })}
        `
      });
    },
    renderText: (d) => [
      `Torch Grab — Teacher Update (${d.studentName || 'Your Child'})`,
      '========================================',
      `Teacher: ${d.teacherName || 'Assigned Teacher'}`,
      d.subject ? `Topic: ${d.subject}` : null,
      '',
      `Sign in to read the full note: ${d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#teachers`}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].filter(Boolean).join('\n')
  },

  // 17. Parent Progress Centre — Learning Milestone Celebration
  parent_milestone: {
    subject: (d) => `Learning Milestone Achieved by ${d.studentName || 'Your Child'} on Torch Grab`,
    render: (d) => {
      const rows = [
        { label: 'Learner', value: d.studentName || 'Linked Learner', strong: true },
        { label: 'Milestone', value: d.milestoneTitle || 'New Learning Milestone', strong: true },
        ...(d.milestoneDetail ? [{ label: 'Details', value: d.milestoneDetail }] : [])
      ];
      return wrapEmailLayout({
        preheader: `${d.studentName || 'Your child'} reached a new learning milestone on Torch Grab.`,
        heading: 'Learning Milestone Achieved',
        categoryLabel: 'Achievements & Milestones',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.parentName || 'Parent / Guardian')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;"><strong>${escapeHtml(d.studentName || 'Your child')}</strong> has achieved a verified learning milestone on Torch Grab!</p>
          ${renderDetailTable(rows)}
          ${renderActionButton({ label: 'View Achievements', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#achievements` })}
        `
      });
    },
    renderText: (d) => [
      `Torch Grab — Learning Milestone (${d.studentName || 'Your Child'})`,
      '========================================',
      `Milestone: ${d.milestoneTitle || 'New Learning Milestone'}`,
      d.milestoneDetail ? `Details: ${d.milestoneDetail}` : null,
      '',
      `View achievements: ${d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/parent#achievements`}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].filter(Boolean).join('\n')
  },

  // 18. Academic Management — Examination Scheduled Notification
  exam_scheduled: {
    subject: (d) => `Examination Scheduled: ${d.examName || 'School Examination'} — ${d.schoolName || 'Torch Grab'}`,
    render: (d) => wrapEmailLayout({
      preheader: `${d.examName || 'An examination'} has been scheduled for ${d.className || d.grade || 'your class'}.`,
      heading: 'Examination Scheduled',
      categoryLabel: 'Examinations & Timetable',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.recipientName || 'Educator')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">A new school examination has been scheduled at <strong>${escapeHtml(d.schoolName || 'your school')}</strong>.</p>
        ${renderDetailTable([
          { label: 'Examination', value: d.examName || '-', strong: true },
          { label: 'Subject', value: d.subject || '-' },
          { label: 'Grade & Class', value: `${d.grade || ''} ${d.className ? `— ${d.className}` : ''}`.trim() || '-' },
          { label: 'Academic Term', value: `${d.academicTerm || ''} ${d.academicYear || ''}`.trim() || '-' },
          { label: 'Date & Time', value: `${d.scheduleDate || '-'} ${d.startTime && d.endTime ? `(${d.startTime}–${d.endTime})` : ''}`.trim() },
          ...(d.venue ? [{ label: 'Venue', value: d.venue }] : []),
          { label: 'Maximum Marks', value: String(d.maxMarks || '-') }
        ])}
        ${renderActionButton({ label: 'Open Examination Portal', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/teacher#examinations` })}
      `
    }),
    renderText: (d) => [
      `Torch Grab — Examination Scheduled (${d.schoolName || 'School'})`,
      `Examination: ${d.examName || '-'}`,
      `Subject: ${d.subject || '-'} | Class: ${d.grade || ''} ${d.className || ''}`,
      `Date: ${d.scheduleDate || '-'} ${d.startTime && d.endTime ? `${d.startTime}-${d.endTime}` : ''}`,
      `Max Marks: ${d.maxMarks || '-'}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  // 19. Academic Management — Teacher Submitted Results to Head Teacher
  exam_results_submitted_headteacher: {
    subject: (d) => `Results Awaiting Approval: ${d.examName || 'Examination'} (${d.className || d.subject || ''})`,
    render: (d) => wrapEmailLayout({
      preheader: `${d.teacherName || 'A teacher'} submitted examination marks for Head Teacher review.`,
      heading: 'Examination Results Awaiting Approval',
      categoryLabel: 'Results Review Queue',
      categoryColor: '#10243A',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.headteacherName || 'Head Teacher')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;"><strong>${escapeHtml(d.teacherName || 'A teacher')}</strong> has submitted marks for review and official approval at <strong>${escapeHtml(d.schoolName || 'your school')}</strong>.</p>
        ${renderDetailTable([
          { label: 'Examination', value: d.examName || '-', strong: true },
          { label: 'Subject', value: d.subject || '-' },
          { label: 'Class & Grade', value: `${d.className || '-'} (${d.grade || '-'})` },
          { label: 'Academic Term', value: `${d.academicTerm || ''} ${d.academicYear || ''}`.trim() },
          { label: 'Submitted By', value: d.teacherName || '-' }
        ])}
        ${renderActionButton({ label: 'Review & Approve Results', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin#examinations` })}
      `
    }),
    renderText: (d) => [
      `Torch Grab — Examination Results Awaiting Approval`,
      `Examination: ${d.examName || '-'} (${d.subject || '-'})`,
      `Class: ${d.className || '-'} (${d.grade || '-'})`,
      `Submitted by: ${d.teacherName || '-'}`,
      `Review in Head Teacher Dashboard: ${d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/admin#examinations`}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  // 20. Academic Management — Head Teacher Returned Results to Teacher
  exam_results_returned_teacher: {
    subject: (d) => `Action Required: Examination Marks Returned for Correction — ${d.examName || ''}`,
    render: (d) => wrapEmailLayout({
      preheader: `Your Head Teacher returned ${d.examName || 'examination results'} for review.`,
      heading: 'Examination Results Returned for Correction',
      categoryLabel: 'Results Review',
      categoryColor: '#B45309',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.teacherName || 'Teacher')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">The Head Teacher has returned your submitted marks for <strong>${escapeHtml(d.examName || 'this examination')}</strong> so corrections can be made before official approval.</p>
        ${renderDetailTable([
          { label: 'Examination', value: d.examName || '-', strong: true },
          { label: 'Subject & Class', value: `${d.subject || '-'} — ${d.className || '-'}` },
          { label: 'Head Teacher Notes', value: d.reviewNotes || 'Please review marks and resubmit.' }
        ])}
        ${renderActionButton({ label: 'Review & Update Marks', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/teacher#examinations`, bgColor: '#10243A' })}
      `
    }),
    renderText: (d) => [
      `Torch Grab — Results Returned for Correction`,
      `Examination: ${d.examName || '-'} (${d.subject || '-'})`,
      `Notes: ${d.reviewNotes || 'Please review marks and resubmit.'}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  // 21. Academic Management — Examination Results Published
  exam_results_published: {
    subject: (d) => `Published Examination Results: ${d.examName || 'School Assessment'} — ${d.schoolName || 'Torch Grab'}`,
    render: (d) => wrapEmailLayout({
      preheader: `Official approved results for ${d.examName || 'your examination'} have been published.`,
      heading: 'Official Examination Results Published',
      categoryLabel: 'Published Results',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.recipientName || 'Learner')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Approved examination results for <strong>${escapeHtml(d.examName || 'your assessment')}</strong> (${escapeHtml(d.subject || '')}) at <strong>${escapeHtml(d.schoolName || 'your school')}</strong> are now published on Torch Grab.</p>
        ${renderDetailTable([
          { label: 'Examination', value: d.examName || '-', strong: true },
          { label: 'Subject', value: d.subject || '-' },
          { label: 'Academic Term', value: `${d.academicTerm || ''} ${d.academicYear || ''}`.trim() },
          { label: 'Published By', value: d.publishedBy || 'Head Teacher' }
        ])}
        ${renderActionButton({ label: 'View Published Results', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/app` })}
      `
    }),
    renderText: (d) => [
      `Torch Grab — Published Examination Results`,
      `Examination: ${d.examName || '-'} (${d.subject || '-'})`,
      `School: ${d.schoolName || '-'}`,
      `Sign in to view results: ${d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/app`}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  // 22. Academic Management — Official Student Report Card Published
  report_card_published: {
    subject: (d) => `Official ${d.academicTerm || 'Term'} ${d.academicYear || ''} Report Card Ready — ${d.studentName || 'Student'}`,
    render: (d) => wrapEmailLayout({
      preheader: `The official approved report card for ${d.studentName || 'your learner'} is ready to view and download as PDF.`,
      heading: 'Official Student Report Card Published',
      categoryLabel: 'Student Report Cards',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.recipientName || 'Learner / Guardian')}</strong>,</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">The official Head Teacher-approved <strong>${escapeHtml(d.academicTerm || 'Term')} ${escapeHtml(String(d.academicYear || ''))}</strong> report card for <strong>${escapeHtml(d.studentName || 'Student')}</strong> at <strong>${escapeHtml(d.schoolName || 'your school')}</strong> is now available.</p>
        ${renderDetailTable([
          { label: 'Student', value: d.studentName || '-', strong: true },
          { label: 'Grade & Class', value: `${d.grade || '-'} ${d.className ? `— ${d.className}` : ''}`.trim() },
          { label: 'Academic Period', value: `${d.academicTerm || '-'} ${d.academicYear || ''}`.trim() },
          { label: 'Approved By', value: d.approvedBy || 'Head Teacher' }
        ])}
        ${renderActionButton({ label: 'View & Download PDF Report Card', href: d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/app` })}
      `
    }),
    renderText: (d) => [
      `Torch Grab — Official Report Card Published`,
      `Student: ${d.studentName || '-'} (${d.grade || '-'})`,
      `Period: ${d.academicTerm || '-'} ${d.academicYear || ''}`,
      `View & download PDF: ${d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}/app`}`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  // 23. School-Managed Teacher Onboarding Invitation Link
  teacher_invitation_link: {
    subject: (d) => `You are invited to join ${d.schoolName || 'your school'} on Torch Grab`,
    render: (d) => wrapEmailLayout({
      preheader: `${d.invitedByName || 'Your Head Teacher'} invited you to join ${d.schoolName || 'your school'} on Torch Grab.`,
      heading: `Join ${d.schoolName || 'Your School'} on Torch Grab`,
      categoryLabel: 'School Teacher Invitation',
      categoryColor: '#0D756F',
      baseUrl: d.baseUrl,
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.teacherName || 'Educator')}</strong>,</p>
        <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#334155;"><strong>${escapeHtml(d.invitedByName || 'Your Head Teacher')}</strong> has invited you to activate your <strong>Torch Grab Teacher</strong> account for <strong>${escapeHtml(d.schoolName || 'your school')}</strong>. Click the secure link below to choose your own password and connect straight to your school — no additional school code is required.</p>
        ${renderDetailTable([
          { label: 'School', value: d.schoolName || '-', strong: true },
          { label: 'Assigned Role', value: 'School Teacher' },
          { label: 'Primary Subject', value: d.subject || '-' },
          { label: 'Grade Level', value: d.grade || '-' },
          { label: 'Stream', value: d.streamName || 'Assigned in portal' },
          { label: 'Link Expires', value: d.expiresAtFormatted || '7 days' }
        ])}
        ${renderActionButton({ label: 'Set Password & Join School', href: d.inviteUrl || `${d.baseUrl || getDefaultBaseUrl()}/teacher-login` })}
        <p style="margin:0;font-size:12.5px;line-height:1.6;color:#64748b;">This invitation link is single-use and automatically expires after the date shown above. If you were not expecting this invitation, you can safely ignore this message.</p>
      `
    }),
    renderText: (d) => [
      `Torch Grab — School Teacher Invitation (${d.schoolName || 'School'})`,
      `Hello ${d.teacherName || 'Educator'},`,
      '',
      `${d.invitedByName || 'Your Head Teacher'} has invited you to join ${d.schoolName || 'your school'} on Torch Grab as a School Teacher (${d.subject || 'CBC'}, ${d.grade || ''}).`,
      `Activate your account and choose your own password here:`,
      d.inviteUrl || '',
      '',
      `Expires: ${d.expiresAtFormatted || '7 days'} (single-use link)`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },
  // 47. Password Reset Confirmation Email (Section 6C)
  password_reset_confirmation: {
    subject: () => 'Your Torch Grab password has been updated',
    render: (d) => {
      const loginHref = d.loginUrl || `${d.baseUrl || getDefaultBaseUrl()}/login`;
      const rows = [
        { label: 'Account Holder', value: d.displayName || d.username || 'Torch Grab User', strong: true },
        ...(d.username ? [{ label: 'Username', value: d.username }] : []),
        { label: 'Updated At', value: d.updatedAtFormatted || timeService.formatAuthoritativeDateTime(new Date().toISOString()), strong: true },
        { label: 'Session Security', value: 'All previous active sessions have been signed out automatically' }
      ];
      return wrapEmailLayout({
        preheader: 'Your Torch Grab account password was changed and previous sessions were signed out.',
        heading: 'Password Successfully Updated',
        categoryLabel: 'Account Security',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || d.username || 'there')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">This message confirms that the password for your Torch Grab account has been updated. For your protection, all earlier browser sessions have been revoked.</p>
          ${renderDetailTable(rows)}
          ${renderActionButton({ label: 'Sign In to Torch Grab', href: loginHref })}
          ${renderCallout({
            title: 'Did you not make this change?',
            tone: 'amber',
            bodyHtml: `Contact Torch Grab Support immediately at <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#78350f;font-weight:700;">${platformConfig.OFFICIAL_EMAIL}</a> so we can secure your account.`
          })}
        `
      });
    },
    renderText: (d) => [
      'Torch Grab — Password Successfully Updated',
      '==========================================',
      `Hello ${d.displayName || d.username || 'there'},`,
      '',
      'Your Torch Grab account password has been updated and all previous sessions have been signed out.',
      `Updated At: ${d.updatedAtFormatted || new Date().toISOString()}`,
      '',
      `If you did not make this change, contact ${platformConfig.OFFICIAL_EMAIL} immediately.`,
      `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
    ].join('\n')
  },

  // 48. Upcoming Payment Notification (Section 6G — Independent Learner $5.00 USD)
  upcoming_payment_notice: {
    subject: (d) => `Upcoming Torch Grab Payment Notice — ${resolveUsdPriceLabel(d.planPrice, d.planId || 'independent_learning')}`,
    render: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const amountDisplay = d.amountFormatted || planCfg.priceUsdFormatted;
      const manageHref = d.manageUrl || `${d.baseUrl || getDefaultBaseUrl()}/independent#settings`;
      const rows = [
        { label: 'Account Holder', value: d.displayName || d.username || 'Learner', strong: true },
        { label: 'Subscription Plan', value: d.planName || planCfg.name },
        { label: 'Scheduled Payment Amount', value: `${amountDisplay} ${d.currency || 'USD'}`, strong: true },
        { label: 'Billing Date', value: d.billingDateFormatted || d.trialEndFormatted || 'Upcoming cycle', strong: true },
        { label: 'Billing Frequency', value: d.billingFrequency || planCfg.billingFrequency }
      ];
      return wrapEmailLayout({
        preheader: `Upcoming Torch Grab payment of ${amountDisplay} ${d.currency || 'USD'} scheduled for ${d.billingDateFormatted || 'your next billing date'}.`,
        heading: 'Upcoming Payment Notification',
        categoryLabel: 'Billing Notice',
        categoryColor: '#0B253A',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Learner')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Here is advance notice of your upcoming Torch Grab Independent Learner subscription billing details.</p>
          ${renderDetailTable(rows)}
          ${renderActionButton({ label: 'Manage Subscription & Billing', href: manageHref, bgColor: '#0B253A' })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">You can review your plan or cancel at any time in Account Settings before billing takes place. Support: <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a></p>
        `
      });
    },
    renderText: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const amountDisplay = d.amountFormatted || planCfg.priceUsdFormatted;
      return [
        'Torch Grab — Upcoming Payment Notification',
        '==========================================',
        `Hello ${d.displayName || 'Learner'},`,
        '',
        `Plan: ${d.planName || planCfg.name}`,
        `Amount: ${amountDisplay} ${d.currency || 'USD'}`,
        `Billing Date: ${d.billingDateFormatted || d.trialEndFormatted || ''}`,
        `Manage Subscription: ${d.manageUrl || `${d.baseUrl || getDefaultBaseUrl()}/independent#settings`}`,
        '',
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].join('\n');
    }
  },

  // 49. Successful Payment Confirmation (Section 6H — Only after verified confirmation)
  payment_succeeded: {
    subject: (d) => `Payment Received — Torch Grab (${d.amountFormatted || platformConfig.PLANS.independent_learning.priceUsdFormatted} ${d.currency || 'USD'})`,
    render: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const amountDisplay = d.amountFormatted || planCfg.priceUsdFormatted;
      const manageHref = d.manageUrl || `${d.baseUrl || getDefaultBaseUrl()}/independent#settings`;
      const rows = [
        { label: 'Account Holder', value: d.displayName || d.username || 'Learner', strong: true },
        { label: 'Subscription Plan', value: d.planName || planCfg.name },
        { label: 'Amount Paid', value: `${amountDisplay} ${d.currency || 'USD'}`, strong: true },
        { label: 'Payment Date', value: d.paymentDateFormatted || timeService.formatAuthoritativeDateTime(new Date().toISOString()) },
        ...(d.transactionReference ? [{ label: 'Transaction Reference', value: d.transactionReference, strong: true }] : []),
        { label: 'Subscription Status', value: d.subscriptionStatus || 'Active Paid', strong: true },
        ...(d.nextBillingDateFormatted ? [{ label: 'Next Billing Date', value: d.nextBillingDateFormatted }] : [])
      ];
      return wrapEmailLayout({
        preheader: `Thank you! Your Torch Grab payment of ${amountDisplay} ${d.currency || 'USD'} has been confirmed.`,
        heading: 'Payment Confirmed',
        categoryLabel: 'Payment Receipt',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Learner')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">We have received and verified your payment. Your Torch Grab subscription is active.</p>
          ${renderDetailTable(rows)}
          ${renderActionButton({ label: 'View Subscription & Receipts', href: manageHref })}
        `
      });
    },
    renderText: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const amountDisplay = d.amountFormatted || planCfg.priceUsdFormatted;
      return [
        'Torch Grab — Payment Confirmed',
        '==============================',
        `Hello ${d.displayName || 'Learner'},`,
        '',
        `Plan: ${d.planName || planCfg.name}`,
        `Amount Paid: ${amountDisplay} ${d.currency || 'USD'}`,
        `Payment Date: ${d.paymentDateFormatted || ''}`,
        d.transactionReference ? `Transaction Reference: ${d.transactionReference}` : null,
        `Subscription Status: ${d.subscriptionStatus || 'Active Paid'}`,
        d.nextBillingDateFormatted ? `Next Billing Date: ${d.nextBillingDateFormatted}` : null,
        '',
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].filter(Boolean).join('\n');
    }
  },

  // 50. Failed Payment Notification (Section 6I)
  payment_failed: {
    subject: () => 'Action Needed: Your Torch Grab Payment Could Not Be Completed',
    render: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const amountDisplay = d.amountFormatted || planCfg.priceUsdFormatted;
      const manageHref = d.manageUrl || `${d.baseUrl || getDefaultBaseUrl()}/independent#settings`;
      const rows = [
        { label: 'Account Holder', value: d.displayName || d.username || 'Learner', strong: true },
        { label: 'Subscription Plan', value: d.planName || planCfg.name },
        { label: 'Attempted Amount', value: `${amountDisplay} ${d.currency || 'USD'}` },
        { label: 'Payment Status', value: 'Payment Failed', strong: true },
        { label: 'Reason', value: d.failureReason || 'The payment provider was unable to authorise this transaction.' }
      ];
      return wrapEmailLayout({
        preheader: 'Your recent Torch Grab payment was unsuccessful. Update your payment details to keep uninterrupted access.',
        heading: 'Payment Could Not Be Processed',
        categoryLabel: 'Payment Attention Required',
        categoryColor: '#dc2626',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Learner')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">We were unable to process your latest subscription payment. Your learning history and progress remain safely preserved while you resolve this.</p>
          ${renderDetailTable(rows, { surface: '#fef2f2', border: '#fecaca', labelColor: '#991b1b', valueColor: '#7f1d1d' })}
          ${renderSectionHeading('Recommended Next Steps')}
          ${renderNumberedSteps([
            'Verify that your payment method has sufficient funds and is enabled for online payments.',
            'Sign in to Torch Grab Account Settings to update your payment method or retry payment.',
            `If the issue continues, contact Torch Grab Support at ${platformConfig.OFFICIAL_EMAIL}.`
          ])}
          ${renderActionButton({ label: 'Update Payment Method', href: manageHref, bgColor: '#0B253A' })}
        `
      });
    },
    renderText: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const amountDisplay = d.amountFormatted || planCfg.priceUsdFormatted;
      return [
        'Torch Grab — Payment Could Not Be Processed',
        '===========================================',
        `Hello ${d.displayName || 'Learner'},`,
        '',
        `Plan: ${d.planName || planCfg.name}`,
        `Amount: ${amountDisplay} ${d.currency || 'USD'}`,
        'Status: Payment Failed',
        `Reason: ${d.failureReason || 'The payment provider was unable to authorise this transaction.'}`,
        '',
        `Manage Payment: ${d.manageUrl || `${d.baseUrl || getDefaultBaseUrl()}/independent#settings`}`,
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].join('\n');
    }
  },

  // 51. Subscription Renewal Confirmation (Section 6K)
  subscription_renewed: {
    subject: (d) => `Torch Grab Subscription Renewed — ${d.amountFormatted || platformConfig.PLANS.independent_learning.priceUsdFormatted} ${d.currency || 'USD'}`,
    render: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const amountDisplay = d.amountFormatted || planCfg.priceUsdFormatted;
      const manageHref = d.manageUrl || `${d.baseUrl || getDefaultBaseUrl()}/independent#settings`;
      const rows = [
        { label: 'Account Holder', value: d.displayName || d.username || 'Learner', strong: true },
        { label: 'Subscription Plan', value: d.planName || planCfg.name },
        { label: 'Confirmed Renewal Amount', value: `${amountDisplay} ${d.currency || 'USD'}`, strong: true },
        { label: 'Payment Date', value: d.paymentDateFormatted || timeService.formatAuthoritativeDateTime(new Date().toISOString()) },
        ...(d.transactionReference ? [{ label: 'Transaction Reference', value: d.transactionReference, strong: true }] : []),
        { label: 'Next Renewal Date', value: d.nextRenewalDateFormatted || 'Next monthly billing cycle', strong: true }
      ];
      return wrapEmailLayout({
        preheader: `Your Torch Grab subscription has been renewed (${amountDisplay} ${d.currency || 'USD'}).`,
        heading: 'Subscription Renewed',
        categoryLabel: 'Renewal Confirmation',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.displayName || 'Learner')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your Torch Grab subscription renewal payment has been confirmed. Full access continues without interruption.</p>
          ${renderDetailTable(rows)}
          ${renderActionButton({ label: 'Open Torch Grab Dashboard', href: manageHref })}
        `
      });
    },
    renderText: (d) => {
      const planCfg = platformConfig.getPlanById(d.planId || 'independent_learning');
      const amountDisplay = d.amountFormatted || planCfg.priceUsdFormatted;
      return [
        'Torch Grab — Subscription Renewed',
        '=================================',
        `Hello ${d.displayName || 'Learner'},`,
        '',
        `Plan: ${d.planName || planCfg.name}`,
        `Confirmed Amount: ${amountDisplay} ${d.currency || 'USD'}`,
        `Payment Date: ${d.paymentDateFormatted || ''}`,
        d.transactionReference ? `Transaction Reference: ${d.transactionReference}` : null,
        `Next Renewal Date: ${d.nextRenewalDateFormatted || ''}`,
        '',
        `Official Sender: Torch Grab <${platformConfig.OFFICIAL_EMAIL}>`
      ].filter(Boolean).join('\n');
    }
  },

  // 52. Payment Due & Pochi La Biashara Instructions (Displayed strictly to paying customer when due)
  payment_due_instructions: {
    subject: (d) => `Payment Due — Torch Grab ${d.planName || 'Subscription'} (${d.amountFormatted || ''})`,
    render: (d) => {
      const manageHref = d.paymentUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin#subscription' : '/independent#settings'}`;
      const rows = [
        { label: 'Customer Name', value: d.customerName || d.displayName || 'Customer', strong: true },
        { label: 'Account Type', value: d.accountTypeLabel || (d.accountType === 'headteacher' ? 'Head Teacher (School Subscription)' : 'Independent Learner') },
        { label: 'Subscription Plan', value: d.planName || 'Torch Grab Subscription', strong: true },
        { label: 'Amount Due', value: d.amountFormatted || '', strong: true },
        { label: 'Payment Method', value: 'Pochi La Biashara', strong: true },
        { label: 'Payment Number', value: '0721142125', strong: true },
        { label: 'Account Recipient', value: 'COLLINS MALABA', strong: true },
        ...(d.dueDateFormatted ? [{ label: 'Due Date', value: d.dueDateFormatted }] : [])
      ];
      return wrapEmailLayout({
        preheader: `Your Torch Grab subscription payment (${d.amountFormatted || ''}) is now due. Follow the Pochi La Biashara instructions inside.`,
        heading: 'Subscription Payment Due',
        categoryLabel: 'Payment Instructions',
        categoryColor: '#0B253A',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.customerName || d.displayName || 'Customer')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Payment is now due for your <strong>${escapeHtml(d.planName || 'Torch Grab Subscription')}</strong>. To activate or continue uninterrupted access, complete payment via <strong>Pochi La Biashara</strong> and submit your transaction reference in your Torch Grab portal for manual verification.</p>
          ${renderDetailTable(rows, { surface: '#f0fdfa', border: '#99f6e4', labelColor: '#0f766e', valueColor: '#0b253a' })}
          ${renderSectionHeading('How to Complete Payment')}
          ${renderNumberedSteps([
            'Open M-Pesa and select Pochi La Biashara.',
            'Enter Payment Number 0721142125 and confirm the recipient name displays COLLINS MALABA.',
            `Send the exact due amount (${d.amountFormatted || 'shown in your portal'}).`,
            'Sign in to Torch Grab, submit your transaction reference and optional payment receipt, and our team will manually verify and activate your account.'
          ])}
          ${renderActionButton({ label: 'Submit Payment Reference', href: manageHref, bgColor: '#0D756F' })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">Your data, progress, and records are always preserved safely. Questions? Contact <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a>.</p>
        `
      });
    },
    renderText: (d) => [
      'Torch Grab — Subscription Payment Due',
      '=====================================',
      `Hello ${d.customerName || d.displayName || 'Customer'},`,
      '',
      `Account Type: ${d.accountTypeLabel || (d.accountType === 'headteacher' ? 'Head Teacher (School Subscription)' : 'Independent Learner')}`,
      `Subscription Plan: ${d.planName || 'Torch Grab Subscription'}`,
      `Amount Due: ${d.amountFormatted || ''}`,
      'Payment Method: Pochi La Biashara',
      'Payment Number: 0721142125',
      'Account Recipient: COLLINS MALABA',
      d.dueDateFormatted ? `Due Date: ${d.dueDateFormatted}` : null,
      '',
      `Submit Reference: ${d.paymentUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin#subscription' : '/independent#settings'}`}`,
      `Support: ${platformConfig.OFFICIAL_EMAIL}`
    ].filter(Boolean).join('\n')
  },

  // 53. Manual Payment Submission Received (Strictly Pending Verification — NEVER implies activated!)
  payment_submission_received: {
    subject: (d) => `Payment Reference Received — Pending Verification (${d.transactionReference || 'Torch Grab'})`,
    render: (d) => {
      const manageHref = d.paymentUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin#subscription' : '/independent#settings'}`;
      const rows = [
        { label: 'Customer Name', value: d.customerName || d.displayName || 'Customer', strong: true },
        { label: 'Account Type', value: d.accountTypeLabel || (d.accountType === 'headteacher' ? 'Head Teacher (School Subscription)' : 'Independent Learner') },
        { label: 'Subscription Plan', value: d.planName || 'Torch Grab Subscription' },
        { label: 'Submitted Amount', value: d.amountFormatted || '', strong: true },
        { label: 'Transaction Reference', value: d.transactionReference || '', strong: true },
        { label: 'Payment Date', value: d.paymentDate || '' },
        { label: 'Verification Status', value: 'Pending Manual Verification', strong: true }
      ];
      return wrapEmailLayout({
        preheader: `We received your payment reference (${d.transactionReference || ''}). Our team is manually verifying it before activating your account.`,
        heading: 'Payment Submission Received',
        categoryLabel: 'Pending Verification',
        categoryColor: '#b45309',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.customerName || d.displayName || 'Customer')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Thank you for submitting your Pochi La Biashara payment details. Your submission has been queued for manual verification by an authorised Torch Grab administrator.</p>
          ${renderDetailTable(rows, { surface: '#fffbeb', border: '#fde68a', labelColor: '#92400e', valueColor: '#78350f' })}
          ${renderCallout({
            title: 'Account Activation Happens Only After Verification',
            tone: 'slate',
            bodyHtml: 'Your account remains restricted until your transaction reference is confirmed against Pochi La Biashara (<strong>0721142125 — COLLINS MALABA</strong>). You will receive an immediate confirmation email the moment your payment is approved.'
          })}
          ${renderActionButton({ label: 'Check Verification Status', href: manageHref, bgColor: '#0B253A' })}
        `
      });
    },
    renderText: (d) => [
      'Torch Grab — Payment Submission Received (Pending Verification)',
      '===============================================================',
      `Hello ${d.customerName || d.displayName || 'Customer'},`,
      '',
      `Plan: ${d.planName || 'Torch Grab Subscription'}`,
      `Submitted Amount: ${d.amountFormatted || ''}`,
      `Transaction Reference: ${d.transactionReference || ''}`,
      `Status: Pending Manual Verification`,
      '',
      'Your account will be activated as soon as an authorised administrator confirms your payment.',
      `Support: ${platformConfig.OFFICIAL_EMAIL}`
    ].join('\n')
  },

  // 54. Manual Payment Approved & Account Active (EXACT REQUIRED SUBJECT & DETAILS — Sent strictly post-commit!)
  payment_approved_active: {
    subject: () => 'Payment Confirmed — Your Torch Grab Account Is Active',
    render: (d) => {
      const portalHref = d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin' : '/independent'}`;
      const rows = [
        { label: 'Customer Name', value: d.customerName || d.displayName || 'Customer', strong: true },
        { label: 'Account Type', value: d.accountTypeLabel || (d.accountType === 'headteacher' ? 'Head Teacher (School Subscription)' : 'Independent Learner'), strong: true },
        { label: 'Subscription Plan', value: d.planName || 'Torch Grab Subscription', strong: true },
        { label: 'Amount Paid', value: d.amountFormatted || '', strong: true },
        { label: 'Transaction Reference', value: d.transactionReference || '', strong: true },
        { label: 'Payment Verification Date', value: d.verifiedAtFormatted || timeService.formatAuthoritativeDateTime(new Date().toISOString()) },
        { label: 'Account Status', value: 'Active', strong: true },
        { label: 'Next Payment Due Date', value: d.nextPaymentDueDateFormatted || '', strong: true },
        { label: 'Support Contact', value: platformConfig.OFFICIAL_EMAIL }
      ];
      return wrapEmailLayout({
        preheader: `Your Torch Grab payment (${d.amountFormatted || ''}, ref ${d.transactionReference || ''}) has been verified. Your account is now Active.`,
        heading: 'Payment Confirmed — Your Torch Grab Account Is Active',
        categoryLabel: 'Official Payment Confirmation',
        categoryColor: '#0D756F',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.customerName || d.displayName || 'Customer')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your manual payment has been verified and confirmed by Torch Grab. Your <strong>${escapeHtml(d.accountTypeLabel || 'Torch Grab')}</strong> account is now <strong>Active</strong> and full access has been restored immediately.</p>
          ${renderDetailTable(rows, { surface: '#f0fdf4', border: '#bbf7d0', labelColor: '#166534', valueColor: '#14532d' })}
          ${renderActionButton({ label: 'Open Your Torch Grab Account', href: portalHref, bgColor: '#0D756F' })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">Keep this email for your billing records. For assistance at any time, contact <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a>.</p>
        `
      });
    },
    renderText: (d) => [
      'Payment Confirmed — Your Torch Grab Account Is Active',
      '=====================================================',
      `Hello ${d.customerName || d.displayName || 'Customer'},`,
      '',
      'Your payment has been verified and your Torch Grab account is now Active.',
      '',
      `Customer Name: ${d.customerName || d.displayName || 'Customer'}`,
      `Account Type: ${d.accountTypeLabel || (d.accountType === 'headteacher' ? 'Head Teacher (School Subscription)' : 'Independent Learner')}`,
      `Subscription Plan: ${d.planName || 'Torch Grab Subscription'}`,
      `Amount Paid: ${d.amountFormatted || ''}`,
      `Transaction Reference: ${d.transactionReference || ''}`,
      `Payment Verification Date: ${d.verifiedAtFormatted || ''}`,
      'Account Status: Active',
      `Next Payment Due Date: ${d.nextPaymentDueDateFormatted || ''}`,
      `Support Contact: ${platformConfig.OFFICIAL_EMAIL}`,
      '',
      `Open Torch Grab: ${d.portalUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin' : '/independent'}`}`
    ].join('\n')
  },

  // 55. Manual Payment Rejected Notice
  payment_rejected_notice: {
    subject: (d) => `Action Required: Torch Grab Payment Reference ${d.transactionReference || ''} Could Not Be Verified`,
    render: (d) => {
      const manageHref = d.paymentUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin#subscription' : '/independent#settings'}`;
      const rows = [
        { label: 'Customer Name', value: d.customerName || d.displayName || 'Customer', strong: true },
        { label: 'Subscription Plan', value: d.planName || 'Torch Grab Subscription' },
        { label: 'Submitted Reference', value: d.transactionReference || '', strong: true },
        { label: 'Submitted Amount', value: d.amountFormatted || '' },
        { label: 'Verification Outcome', value: 'Rejected — Not Confirmed', strong: true },
        { label: 'Administrator Reason', value: d.rejectionReason || 'Transaction reference could not be matched to a confirmed payment.', strong: true }
      ];
      return wrapEmailLayout({
        preheader: `Your submitted payment reference (${d.transactionReference || ''}) could not be verified. Review the reason and resubmit.`,
        heading: 'Payment Verification Rejected',
        categoryLabel: 'Action Required',
        categoryColor: '#dc2626',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.customerName || d.displayName || 'Customer')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Our verification team could not confirm your recent payment submission. Your account records remain safely preserved; please review the reason below and submit a valid Pochi La Biashara reference (<strong>0721142125 — COLLINS MALABA</strong>).</p>
          ${renderDetailTable(rows, { surface: '#fef2f2', border: '#fecaca', labelColor: '#991b1b', valueColor: '#7f1d1d' })}
          ${renderActionButton({ label: 'Submit Corrected Payment Reference', href: manageHref, bgColor: '#0B253A' })}
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">If you believe this is an error, reply or write to <a href="mailto:${platformConfig.OFFICIAL_EMAIL}" style="color:#0D756F;font-weight:600;">${platformConfig.OFFICIAL_EMAIL}</a> with your M-Pesa confirmation details.</p>
        `
      });
    },
    renderText: (d) => [
      'Torch Grab — Payment Verification Rejected',
      '==========================================',
      `Hello ${d.customerName || d.displayName || 'Customer'},`,
      '',
      `Submitted Reference: ${d.transactionReference || ''}`,
      `Amount: ${d.amountFormatted || ''}`,
      `Reason: ${d.rejectionReason || 'Transaction could not be confirmed.'}`,
      '',
      `Resubmit at: ${d.paymentUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin#subscription' : '/independent#settings'}`}`,
      `Support: ${platformConfig.OFFICIAL_EMAIL}`
    ].join('\n')
  },

  // 56. Manual Payment Marked Under Review
  payment_under_review_notice: {
    subject: (d) => `Payment Under Review — Torch Grab (${d.transactionReference || 'Manual Verification'})`,
    render: (d) => {
      const manageHref = d.paymentUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin#subscription' : '/independent#settings'}`;
      const rows = [
        { label: 'Customer Name', value: d.customerName || d.displayName || 'Customer', strong: true },
        { label: 'Subscription Plan', value: d.planName || 'Torch Grab Subscription' },
        { label: 'Transaction Reference', value: d.transactionReference || '', strong: true },
        { label: 'Submitted Amount', value: d.amountFormatted || '' },
        { label: 'Current Status', value: 'Under Administrator Review', strong: true },
        ...(d.reviewNote ? [{ label: 'Review Note', value: d.reviewNote }] : [])
      ];
      return wrapEmailLayout({
        preheader: `Your Torch Grab payment (${d.transactionReference || ''}) is currently under manual administrator review.`,
        heading: 'Payment Currently Under Review',
        categoryLabel: 'Additional Verification',
        categoryColor: '#d97706',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.customerName || d.displayName || 'Customer')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your payment submission is undergoing additional verification by our billing team (for example, awaiting delayed Pochi La Biashara settlement or checking amount/reference reconciliation). We will notify you as soon as review is complete.</p>
          ${renderDetailTable(rows, { surface: '#fffbeb', border: '#fde68a', labelColor: '#92400e', valueColor: '#78350f' })}
          ${renderActionButton({ label: 'View Payment Status', href: manageHref, bgColor: '#0B253A' })}
        `
      });
    },
    renderText: (d) => [
      'Torch Grab — Payment Under Review',
      '=================================',
      `Hello ${d.customerName || d.displayName || 'Customer'},`,
      '',
      `Transaction Reference: ${d.transactionReference || ''}`,
      `Amount: ${d.amountFormatted || ''}`,
      'Status: Under Administrator Review',
      d.reviewNote ? `Note: ${d.reviewNote}` : null,
      '',
      `Support: ${platformConfig.OFFICIAL_EMAIL}`
    ].filter(Boolean).join('\n')
  },

  // 57. Account Frozen Pending Payment (Preserves 100% of records/progress)
  account_frozen_notice: {
    subject: (d) => `Account Temporarily Frozen Pending Payment — Torch Grab`,
    render: (d) => {
      const manageHref = d.paymentUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin#subscription' : '/independent#settings'}`;
      const rows = [
        { label: 'Customer Name', value: d.customerName || d.displayName || 'Customer', strong: true },
        { label: 'Account Type', value: d.accountTypeLabel || (d.accountType === 'headteacher' ? 'Head Teacher (School Subscription)' : 'Independent Learner') },
        { label: 'Subscription Plan', value: d.planName || 'Torch Grab Subscription' },
        { label: 'Account Status', value: 'Frozen — Payment Required', strong: true },
        { label: 'Amount Due', value: d.amountFormatted || '', strong: true },
        { label: 'Payment Method', value: 'Pochi La Biashara — 0721142125 (COLLINS MALABA)', strong: true },
        { label: 'Your Data & Records', value: '100% Safely Preserved — Nothing Deleted' }
      ];
      return wrapEmailLayout({
        preheader: `Your Torch Grab account is temporarily frozen pending subscription payment (${d.amountFormatted || ''}). All records are preserved.`,
        heading: 'Account Temporarily Frozen Pending Payment',
        categoryLabel: 'Subscription Status',
        categoryColor: '#b91c1c',
        baseUrl: d.baseUrl,
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Hello <strong>${escapeHtml(d.customerName || d.displayName || 'Customer')}</strong>,</p>
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">Your trial or billing period has expired, so protected features on your Torch Grab account have been temporarily paused. <strong>None of your data, learning progress, classes, or records have been deleted.</strong></p>
          ${renderDetailTable(rows, { surface: '#fef2f2', border: '#fecaca', labelColor: '#991b1b', valueColor: '#7f1d1d' })}
          <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#334155;">You can still sign in at any time to view payment instructions and submit your Pochi La Biashara transaction reference. Full access is restored automatically once verified.</p>
          ${renderActionButton({ label: 'Complete Payment & Reactivate Account', href: manageHref, bgColor: '#0D756F' })}
        `
      });
    },
    renderText: (d) => [
      'Torch Grab — Account Temporarily Frozen Pending Payment',
      '=======================================================',
      `Hello ${d.customerName || d.displayName || 'Customer'},`,
      '',
      `Plan: ${d.planName || 'Torch Grab Subscription'}`,
      `Amount Due: ${d.amountFormatted || ''}`,
      'Payment Method: Pochi La Biashara — 0721142125 (COLLINS MALABA)',
      'Data Protection: 100% of your records and learning progress remain safely preserved.',
      '',
      `Reactivate at: ${d.paymentUrl || `${d.baseUrl || getDefaultBaseUrl()}${d.accountType === 'headteacher' ? '/admin#subscription' : '/independent#settings'}`}`,
      `Support: ${platformConfig.OFFICIAL_EMAIL}`
    ].join('\n')
  }
};

/**
 * Pure helper for rendering any template to { subject, html, text } for previewing & automated testing.
 */
function renderTemplate(template, data = {}, subjectOverride = null) {
  const templateDef = TEMPLATES[template];
  const renderedSubject = subjectOverride || (templateDef ? templateDef.subject(data) : 'Torch Grab Notification');
  const renderedHtml = templateDef ? templateDef.render(data) : `<p>${escapeHtml(data.message || 'Notification')}</p>`;
  const renderedText = templateDef && typeof templateDef.renderText === 'function'
    ? templateDef.renderText(data)
    : String(data.message || 'Torch Grab Notification');
  return { subject: renderedSubject, html: renderedHtml, text: renderedText };
}

// =============================================================================
// NATIVE RFC 5321 STARTTLS SMTP CLIENT (Gmail smtp.gmail.com:587)
// =============================================================================

function createSmtpLineReader(socket) {
  let buffer = '';
  const lineQueue = [];
  const waiters = [];

  function onData(chunk) {
    buffer += chunk.toString('utf8');
    let idx;
    while ((idx = buffer.indexOf('\r\n')) !== -1) {
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      if (waiters.length > 0) {
        const w = waiters.shift();
        w.resolve(line);
      } else {
        lineQueue.push(line);
      }
    }
  }

  function onError(err) {
    while (waiters.length > 0) {
      waiters.shift().reject(err);
    }
  }

  function onClose() {
    const err = new Error('SMTP connection closed unexpectedly');
    while (waiters.length > 0) {
      waiters.shift().reject(err);
    }
  }

  socket.on('data', onData);
  socket.on('error', onError);
  socket.on('close', onClose);

  function readLine(timeoutMs = 15000) {
    if (lineQueue.length > 0) return Promise.resolve(lineQueue.shift());
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const i = waiters.indexOf(entry);
        if (i !== -1) waiters.splice(i, 1);
        reject(new Error('SMTP response timeout'));
      }, timeoutMs);
      const entry = {
        resolve: (line) => { clearTimeout(timer); resolve(line); },
        reject: (err) => { clearTimeout(timer); reject(err); }
      };
      waiters.push(entry);
    });
  }

  async function readResponse(timeoutMs = 15000) {
    const lines = [];
    let code = 0;
    while (true) {
      const line = await readLine(timeoutMs);
      lines.push(line);
      const m = line.match(/^(\d{3})([ -])(.*)$/);
      if (m) {
        code = Number(m[1]);
        if (m[2] === ' ') break; // final line of multiline SMTP reply
      } else {
        break;
      }
    }
    return { code, message: lines.join('\n') };
  }

  function detach() {
    socket.removeListener('data', onData);
    socket.removeListener('error', onError);
    socket.removeListener('close', onClose);
  }

  return { readResponse, detach };
}

function buildMimeMessage({ fromName, fromAddress, replyTo, to, subject, text, html, messageId }) {
  const altBoundary = `----=_TorchGrabAlt_${crypto.randomBytes(12).toString('hex')}`;
  const relBoundary = `----=_TorchGrabRel_${crypto.randomBytes(12).toString('hex')}`;
  const encodedSubject = `=?UTF-8?B?${Buffer.from(String(subject || 'Torch Grab Notification'), 'utf8').toString('base64')}?=`;
  const safeFromName = String(fromName || 'Torch Grab').replace(/[\r\n"]/g, '');
  const safeFromAddr = String(fromAddress || platformConfig.OFFICIAL_EMAIL).replace(/[\r\n<>]/g, '');
  const safeReplyTo = String(replyTo || platformConfig.OFFICIAL_EMAIL || safeFromAddr).replace(/[\r\n<>]/g, '');
  const safeTo = String(to || '').replace(/[\r\n<>]/g, '');

  const wrapB64 = (bufOrStr) => {
    const b64 = Buffer.isBuffer(bufOrStr)
      ? bufOrStr.toString('base64')
      : Buffer.from(String(bufOrStr || ''), 'utf8').toString('base64');
    return b64.match(/.{1,76}/g)?.join('\r\n') || '';
  };

  const inlineLogoBuf = String(html || '').includes(`cid:${INLINE_LOGO_CID}`)
    ? getInlineLogoPngBuffer()
    : null;

  const altPart = [
    `--${altBoundary}`,
    `Content-Type: text/plain; charset="UTF-8"`,
    `Content-Transfer-Encoding: base64`,
    ``,
    wrapB64(text),
    ``,
    `--${altBoundary}`,
    `Content-Type: text/html; charset="UTF-8"`,
    `Content-Transfer-Encoding: base64`,
    ``,
    wrapB64(html),
    ``,
    `--${altBoundary}--`
  ].join('\r\n');

  let headers;
  let body;
  if (inlineLogoBuf) {
    headers = [
      `From: "${safeFromName}" <${safeFromAddr}>`,
      `Reply-To: ${safeReplyTo}`,
      `To: <${safeTo}>`,
      `Subject: ${encodedSubject}`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${messageId}>`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/related; type="multipart/alternative"; boundary="${relBoundary}"`
    ].join('\r\n');

    body = [
      `--${relBoundary}`,
      `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
      ``,
      altPart,
      ``,
      `--${relBoundary}`,
      `Content-Type: image/png; name="torch-grab-logo.png"`,
      `Content-Transfer-Encoding: base64`,
      `Content-ID: <${INLINE_LOGO_CID}>`,
      `Content-Disposition: inline; filename="torch-grab-logo.png"`,
      ``,
      wrapB64(inlineLogoBuf),
      ``,
      `--${relBoundary}--`
    ].join('\r\n');
  } else {
    headers = [
      `From: "${safeFromName}" <${safeFromAddr}>`,
      `Reply-To: ${safeReplyTo}`,
      `To: <${safeTo}>`,
      `Subject: ${encodedSubject}`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${messageId}>`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/alternative; boundary="${altBoundary}"`
    ].join('\r\n');
    body = altPart;
  }

  // RFC 5321 dot-stuffing
  const raw = `${headers}\r\n\r\n${body}`;
  return raw.replace(/\r\n\./g, '\r\n..');
}

async function smtpSingleAttempt(cfg, { sendPayload = null, timeoutMs = 7000, useDirectTls = false } = {}) {
  let rawSocket = null;
  let tlsSocket = null;
  let reader = null;
  const targetPort = useDirectTls ? 465 : cfg.port;

  try {
    let activeSocket;
    if (useDirectTls || Number(targetPort) === 465) {
      tlsSocket = tls.connect({
        host: cfg.host,
        port: targetPort,
        servername: cfg.host,
        rejectUnauthorized: true,
        minVersion: 'TLSv1.2'
      });
      await new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error(`SMTPS TLS connect timeout (${cfg.host}:${targetPort})`)), timeoutMs);
        tlsSocket.once('secureConnect', () => { clearTimeout(t); resolve(); });
        tlsSocket.once('error', (err) => { clearTimeout(t); reject(err); });
      });
      reader = createSmtpLineReader(tlsSocket);
      const greet = await reader.readResponse(timeoutMs);
      if (greet.code !== 220) throw new Error(`SMTPS greeting rejected (${greet.code})`);
      activeSocket = tlsSocket;
    } else {
      rawSocket = net.createConnection({ host: cfg.host, port: targetPort });
      await new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error(`SMTP TCP connect timeout (${cfg.host}:${targetPort})`)), timeoutMs);
        rawSocket.once('connect', () => { clearTimeout(t); resolve(); });
        rawSocket.once('error', (err) => { clearTimeout(t); reject(err); });
      });

      reader = createSmtpLineReader(rawSocket);
      const greet = await reader.readResponse(timeoutMs);
      if (greet.code !== 220) throw new Error(`SMTP greeting rejected (${greet.code})`);

      const sendPlain = async (cmd, expectedCodes) => {
        rawSocket.write(`${cmd}\r\n`);
        const resp = await reader.readResponse(timeoutMs);
        if (!expectedCodes.includes(resp.code)) {
          throw new Error(`SMTP rejected command (${resp.code}): ${resp.message.replace(/[\r\n]+/g, ' ').slice(0, 180)}`);
        }
        return resp;
      };
      await sendPlain('EHLO torchgrab.org', [250]);
      await sendPlain('STARTTLS', [220]);

      reader.detach();
      tlsSocket = tls.connect({
        socket: rawSocket,
        servername: cfg.host,
        rejectUnauthorized: true,
        minVersion: 'TLSv1.2'
      });
      await new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error('SMTP STARTTLS handshake timeout')), timeoutMs);
        tlsSocket.once('secureConnect', () => { clearTimeout(t); resolve(); });
        tlsSocket.once('error', (err) => { clearTimeout(t); reject(err); });
      });
      reader = createSmtpLineReader(tlsSocket);
      activeSocket = tlsSocket;
    }

    const sendCmd = async (socket, cmd, expectedCodes) => {
      socket.write(`${cmd}\r\n`);
      const resp = await reader.readResponse(timeoutMs);
      if (!expectedCodes.includes(resp.code)) {
        const safeErr = resp.message.replace(/[\r\n]+/g, ' ').slice(0, 180);
        throw new Error(`SMTP rejected command (${resp.code}): ${safeErr}`);
      }
      return resp;
    };

    await sendCmd(activeSocket, 'EHLO torchgrab.org', [250]);

    // AUTH LOGIN (credentials encoded strictly on wire over TLS, never logged)
    await sendCmd(activeSocket, 'AUTH LOGIN', [334]);
    await sendCmd(activeSocket, Buffer.from(cfg.user, 'utf8').toString('base64'), [334]);
    await sendCmd(activeSocket, Buffer.from(cfg.password, 'utf8').toString('base64'), [235]);

    let acceptedMessageId = null;
    if (sendPayload) {
      const messageId = `torchgrab.${Date.now()}.${crypto.randomBytes(6).toString('hex')}@torchgrab.org`;
      await sendCmd(activeSocket, `MAIL FROM:<${cfg.fromAddress}>`, [250]);
      await sendCmd(activeSocket, `RCPT TO:<${sendPayload.to}>`, [250, 251]);
      await sendCmd(activeSocket, 'DATA', [354]);

      const mime = buildMimeMessage({
        fromName: cfg.fromName,
        fromAddress: cfg.fromAddress,
        replyTo: cfg.replyTo || platformConfig.OFFICIAL_EMAIL,
        to: sendPayload.to,
        subject: sendPayload.subject,
        text: sendPayload.text,
        html: sendPayload.html,
        messageId
      });
      activeSocket.write(`${mime}\r\n.\r\n`);
      const dataResp = await reader.readResponse(timeoutMs);
      if (dataResp.code !== 250) {
        throw new Error(`SMTP DATA rejected (${dataResp.code}): ${dataResp.message.slice(0, 160)}`);
      }
      acceptedMessageId = messageId;
    }

    try { activeSocket.write('QUIT\r\n'); } catch (_e) {}

    return {
      success: true,
      authenticated: true,
      port: targetPort,
      tlsProtocol: tlsSocket.getProtocol ? tlsSocket.getProtocol() : 'TLSv1.2+',
      messageId: acceptedMessageId
    };
  } finally {
    if (reader) reader.detach();
    if (tlsSocket) { try { tlsSocket.destroy(); } catch (_e) {} }
    if (rawSocket) { try { rawSocket.destroy(); } catch (_e) {} }
  }
}

async function smtpSession(cfg, { sendPayload = null, timeoutMs = null } = {}) {
  if (!cfg.configured) {
    throw new Error(`SMTP not configured. Missing env vars: ${cfg.missing.join(', ')}`);
  }
  // On AWS Lambda / Netlify Functions (10s free-tier limit), cap each attempt at 4200ms so
  // primary STARTTLS :587 + automatic SMTPS :465 failover both complete before Lambda timeout!
  const isServerlessCloud = Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY);
  const effectiveTimeoutMs = Number(timeoutMs) || (isServerlessCloud ? 4200 : 7000);
  try {
    return await smtpSingleAttempt(cfg, { sendPayload, timeoutMs: effectiveTimeoutMs, useDirectTls: Number(cfg.port) === 465 });
  } catch (primaryErr) {
    // Cloud/Lambda resilience: if STARTTLS port 587 fails/times out on Gmail, automatically retry over SMTPS port 465!
    const isAuthFail = String(primaryErr.message || '').includes('(535)');
    if (!isAuthFail && Number(cfg.port) !== 465 && /gmail\.com$/i.test(cfg.host)) {
      console.warn(`[EmailService] Port ${cfg.port} failed (${primaryErr.message}); retrying via SMTPS port 465...`);
      return await smtpSingleAttempt(cfg, { sendPayload, timeoutMs: effectiveTimeoutMs, useDirectTls: true });
    }
    throw primaryErr;
  }
}

/**
 * Verify live Gmail SMTP STARTTLS connection and authentication (without exposing credentials).
 */
async function verifySmtpConnection(configOverride = null) {
  const cfg = configOverride ? { ...getEmailConfig(), ...configOverride } : getEmailConfig();
  if (!cfg.configured) {
    return {
      success: false,
      connected: false,
      authenticated: false,
      error: `Missing required email environment variables: ${cfg.missing.join(', ')}`
    };
  }
  try {
    const res = await smtpSession(cfg, { sendPayload: null });
    return {
      success: true,
      connected: true,
      authenticated: true,
      host: cfg.host,
      port: cfg.port,
      fromAddress: cfg.fromAddress,
      tlsProtocol: res.tlsProtocol
    };
  } catch (err) {
    return {
      success: false,
      connected: false,
      authenticated: false,
      host: cfg.host,
      port: cfg.port,
      error: err.message
    };
  }
}

const RESERVED_NON_DELIVERABLE_DOMAINS = new Set(['myro.test', 'myro.local', 'test.local', 'example.com', 'example.org', 'example.net', 'invalid']);

function isReservedTestEmail(email) {
  const clean = String(email || '').trim().toLowerCase();
  const domain = clean.split('@')[1] || '';
  return RESERVED_NON_DELIVERABLE_DOMAINS.has(domain) || domain.endsWith('.test') || domain.endsWith('.local') || domain.endsWith('.invalid');
}

/**
 * Directly send an email via official Gmail SMTP STARTTLS.
 * NEVER claims success if SMTP submission fails or env vars are missing!
 * NEVER transmits reserved development-only domains (e.g. @myro.test, @test.local) to external SMTP!
 * In Temporary Local Testing Mode (MYRO_TESTING_MODE=true on localhost), suppresses all outgoing emails cleanly.
 */
async function sendDirectEmail({ to, template, data = {}, subject = null, configOverride = null }) {
  const cleanTo = String(to || '').trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(cleanTo)) {
    return { success: false, provider: 'gmail_smtp', error: 'Invalid recipient email address format.' };
  }
  if (testingMode.isTestingModeActive() && !configOverride) {
    const cfgSnap = getEmailConfig();
    const cleanTemplate = template || 'custom';
    console.log(`[EmailService] LOCAL TESTING MODE: Suppressed outgoing email template="${cleanTemplate}" to="${cleanTo}" (zero SMTP dispatch).`);
    return {
      success: true,
      suppressed: true,
      testingMode: true,
      provider: 'local_testing_mode_suppressed',
      from: `${cfgSnap.fromName} <${cfgSnap.fromAddress}>`,
      to: cleanTo,
      template: cleanTemplate,
      messageId: `local-test-suppressed-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      sentAt: null
    };
  }
  if (isReservedTestEmail(cleanTo) && !configOverride) {
    console.log(`[EmailService] Blocked external SMTP dispatch for reserved test domain recipient="${cleanTo}" (template="${template || 'custom'}")`);
    return {
      success: false,
      blockedTestDomain: true,
      provider: 'blocked_reserved_test_domain',
      to: cleanTo,
      template: template || 'custom',
      error: 'Reserved development test email domains (@myro.test / @*.local) are never dispatched via external SMTP.'
    };
  }

  const cfg = configOverride ? { ...getEmailConfig(), ...configOverride } : getEmailConfig();
  if (cfg.sandboxMode && !configOverride) {
    return {
      success: false,
      provider: 'sandbox',
      error: 'EMAIL_SANDBOX_MODE is enabled; real email delivery is disabled.'
    };
  }
  if (!cfg.configured) {
    const errMsg = `Email service is not configured (missing: ${cfg.missing.join(', ')}).`;
    recordDeliveryFailure({
      template,
      host: cfg.host,
      port: cfg.port,
      errorCode: 'EMAIL_PROVIDER_NOT_CONFIGURED',
      stage: 'config_validation',
      message: errMsg
    });
    console.error(`[EmailService] Delivery failed: missing env vars (${cfg.missing.join(', ')})`);
    return {
      success: false,
      provider: 'gmail_smtp',
      errorCode: 'EMAIL_PROVIDER_NOT_CONFIGURED',
      stage: 'config_validation',
      missingEnvVars: cfg.missing,
      error: errMsg
    };
  }

  const rendered = renderTemplate(template, data, subject);

  try {
    const smtpRes = await smtpSession(cfg, {
      sendPayload: {
        to: cleanTo,
        subject: rendered.subject,
        text: rendered.text,
        html: rendered.html
      }
    });
    console.log(`[EmailService] Delivered template="${template || 'custom'}" to="${cleanTo}" from="${cfg.fromAddress}" msgId="${smtpRes.messageId}"`);
    return {
      success: true,
      provider: 'gmail_smtp',
      from: `${cfg.fromName} <${cfg.fromAddress}>`,
      to: cleanTo,
      template: template || 'custom',
      subject: rendered.subject,
      messageId: smtpRes.messageId,
      port: smtpRes.port,
      tlsProtocol: smtpRes.tlsProtocol,
      sentAt: new Date().toISOString()
    };
  } catch (err) {
    // Log diagnostics safely — NEVER include passwords or verification codes
    const cls = classifyEmailError(err.message, []);
    recordDeliveryFailure({
      template,
      host: cfg.host,
      port: cfg.port,
      errorCode: cls.errorCode,
      stage: cls.stage,
      message: err.message || 'SMTP delivery failed'
    });
    console.error(`[EmailService] SMTP delivery failed [${cls.errorCode}/${cls.stage}] for template="${template || 'custom'}" to="${cleanTo}": ${err.message}`);
    return {
      success: false,
      provider: 'gmail_smtp',
      errorCode: cls.errorCode,
      stage: cls.stage,
      to: cleanTo,
      template: template || 'custom',
      error: err.message || 'SMTP delivery failed'
    };
  }
}

const RETRY_BACKOFF_MS = [30 * 1000, 120 * 1000, 600 * 1000];

function computeNextRetryIso(attempts, nowMs = Date.now()) {
  const idx = Math.max(0, Math.min(RETRY_BACKOFF_MS.length - 1, Number(attempts || 1) - 1));
  return new Date(nowMs + RETRY_BACKOFF_MS[idx]).toISOString();
}

/**
 * Enqueue a transactional email into persistent SQLite outbox & mirror array (scrubbing sensitive codes).
 */
function enqueueEmail(db, { to, subject, template, data = {}, referenceKey = null }) {
  if (!db.emailOutbox) db.emailOutbox = [];

  const cleanTo = String(to || '').toLowerCase().trim();
  const safeData = { ...data };
  if (safeData.code) safeData.code = '[REDACTED]';

  if (testingMode.isTestingModeActive()) {
    const supId = 'eml_suppressed_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex');
    try {
      assessmentDb.enqueueEmailOutboxSql({
        id: supId,
        referenceKey,
        toEmail: cleanTo,
        subject: subject || String(template || 'Notification'),
        template: template || 'custom',
        payloadJson: JSON.stringify(safeData),
        status: 'suppressed_testing_mode',
        provider: 'local_testing_mode_suppressed',
        suppressedReason: 'MYRO_TESTING_MODE=true'
      });
    } catch (_e) {}
    console.log(`[EmailService] LOCAL TESTING MODE: Suppressed queued email template="${template || 'custom'}" to="${cleanTo}" (zero SMTP dispatch).`);
    return {
      success: true,
      suppressed: true,
      testingMode: true,
      emailId: supId,
      status: 'suppressed_testing_mode'
    };
  }

  if (referenceKey) {
    const existing = db.emailOutbox.find(item => item.referenceKey === referenceKey);
    if (existing) {
      return { success: true, deduplicated: true, emailId: existing.id, status: existing.status };
    }
  }

  const emailId = 'eml_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex');
  const rendered = renderTemplate(template, data, subject);

  try {
    const sqlRes = assessmentDb.enqueueEmailOutboxSql({
      id: emailId,
      referenceKey,
      toEmail: cleanTo,
      subject: rendered.subject,
      template: template || 'custom',
      payloadJson: JSON.stringify(safeData),
      htmlContent: safeData.code ? '[REDACTED]' : rendered.html,
      textContent: safeData.code ? '[REDACTED]' : rendered.text,
      status: 'pending',
      provider: 'gmail_smtp',
      maxAttempts: 3
    });
    if (sqlRes.deduplicated && sqlRes.record) {
      return { success: true, deduplicated: true, emailId: sqlRes.record.id, status: sqlRes.record.status };
    }
  } catch (_e) {}

  const emailRecord = {
    id: emailId,
    to: cleanTo,
    subject: rendered.subject,
    template,
    data: safeData,
    renderedContent: safeData.code ? '[REDACTED]' : rendered.html,
    plainTextContent: safeData.code ? '[REDACTED]' : rendered.text,
    referenceKey,
    status: 'pending',
    provider: 'gmail_smtp',
    providerMessageId: null,
    attempts: 0,
    maxAttempts: 3,
    nextRetryAt: null,
    error: null,
    createdAt: new Date().toISOString(),
    lastAttemptAt: null,
    sentAt: null
  };

  db.emailOutbox.push(emailRecord);
  return { success: true, emailId, status: 'pending' };
}

/**
 * Process pending emails in the outbox using real Gmail SMTP STARTTLS + exponential backoff retries.
 * Never marks an email as 'sent' if SMTP delivery fails!
 */
async function processOutbox(db, maxBatch = 10) {
  if (testingMode.isTestingModeActive()) {
    return {
      processed: 0,
      sent: 0,
      failed: 0,
      suppressed: true,
      testingMode: true,
      remainingPending: (db.emailOutbox || []).filter(e => e.status === 'pending').length
    };
  }

  // Merge SQLite persistent pending items not yet in memory array (crash recovery across restarts)
  try {
    const sqlDue = assessmentDb.listPendingEmailOutboxSql(maxBatch);
    if (!db.emailOutbox) db.emailOutbox = [];
    for (const row of sqlDue) {
      if (!db.emailOutbox.some(e => e.id === row.id)) {
        db.emailOutbox.push({
          id: row.id,
          to: row.to_email,
          subject: row.subject,
          template: row.template,
          renderedContent: row.html_content,
          plainTextContent: row.text_content,
          referenceKey: row.reference_key,
          status: row.status,
          provider: row.provider,
          providerMessageId: row.provider_message_id,
          attempts: row.attempts || 0,
          maxAttempts: row.max_attempts || 3,
          nextRetryAt: row.next_retry_at,
          error: row.error,
          createdAt: row.created_at,
          lastAttemptAt: row.last_attempt_at,
          sentAt: row.sent_at
        });
      }
    }
  } catch (_e) {}

  if (!db.emailOutbox || db.emailOutbox.length === 0) {
    return { processed: 0, sent: 0, failed: 0, remainingPending: 0 };
  }

  const nowMs = Date.now();
  const pendingEmails = db.emailOutbox.filter(e => {
    const eligibleStatus = e.status === 'pending' || ((e.status === 'failed' || e.status === 'retry_scheduled') && e.attempts < (e.maxAttempts || 3));
    if (!eligibleStatus) return false;
    if (e.nextRetryAt && new Date(e.nextRetryAt).getTime() > nowMs) return false;
    return true;
  });
  if (pendingEmails.length === 0) {
    return { processed: 0, sent: 0, failed: 0, remainingPending: 0 };
  }

  const cfg = getEmailConfig();
  let sentCount = 0;
  let failedCount = 0;

  for (let i = 0; i < Math.min(pendingEmails.length, maxBatch); i++) {
    const email = pendingEmails[i];
    email.attempts += 1;
    email.lastAttemptAt = new Date().toISOString();

    if (!email.to || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.to)) {
      email.status = 'failed';
      email.error = 'Invalid recipient email address format';
      try { assessmentDb.updateEmailOutboxSqlAttempt({ id: email.id, status: 'failed', attempts: email.attempts, error: email.error, lastAttemptAt: email.lastAttemptAt }); } catch (_e) {}
      failedCount++;
      continue;
    }

    if (isReservedTestEmail(email.to)) {
      email.status = 'failed';
      email.provider = 'blocked_reserved_test_domain';
      email.error = 'Reserved development test email domains are never dispatched via external SMTP.';
      try { assessmentDb.updateEmailOutboxSqlAttempt({ id: email.id, status: 'failed', provider: email.provider, attempts: email.attempts, error: email.error, lastAttemptAt: email.lastAttemptAt }); } catch (_e) {}
      failedCount++;
      continue;
    }

    if (!cfg.configured || cfg.sandboxMode) {
      email.error = cfg.sandboxMode
        ? 'EMAIL_SANDBOX_MODE is enabled; real delivery skipped'
        : `Missing email env vars: ${cfg.missing.join(', ')}`;
      email.nextRetryAt = email.attempts >= (email.maxAttempts || 3) ? null : computeNextRetryIso(email.attempts);
      email.status = email.attempts >= (email.maxAttempts || 3) ? 'failed' : 'retry_scheduled';
      try { assessmentDb.updateEmailOutboxSqlAttempt({ id: email.id, status: email.status, attempts: email.attempts, nextRetryAt: email.nextRetryAt, error: email.error, lastAttemptAt: email.lastAttemptAt }); } catch (_e) {}
      failedCount++;
      continue;
    }

    try {
      const smtpRes = await smtpSession(cfg, {
        sendPayload: {
          to: email.to,
          subject: email.subject,
          text: email.plainTextContent || email.subject,
          html: email.renderedContent || `<p>${escapeHtml(email.subject)}</p>`
        }
      });
      email.provider = 'gmail_smtp';
      email.status = 'sent';
      email.deliveryStage = 'smtp_accepted';
      email.providerMessageId = smtpRes.messageId;
      email.sentAt = new Date().toISOString();
      email.nextRetryAt = null;
      email.error = null;
      try {
        assessmentDb.updateEmailOutboxSqlAttempt({
          id: email.id,
          status: 'sent',
          provider: 'gmail_smtp',
          providerMessageId: smtpRes.messageId,
          attempts: email.attempts,
          nextRetryAt: null,
          error: null,
          lastAttemptAt: email.lastAttemptAt,
          sentAt: email.sentAt
        });
      } catch (_e) {}
      sentCount++;
    } catch (err) {
      email.error = err.message || 'SMTP dispatch error';
      if (email.attempts >= (email.maxAttempts || 3)) {
        email.status = 'failed';
        email.nextRetryAt = null;
      } else {
        email.status = 'retry_scheduled';
        email.nextRetryAt = computeNextRetryIso(email.attempts);
      }
      try {
        assessmentDb.updateEmailOutboxSqlAttempt({
          id: email.id,
          status: email.status,
          attempts: email.attempts,
          nextRetryAt: email.nextRetryAt,
          error: email.error,
          lastAttemptAt: email.lastAttemptAt
        });
      } catch (_e) {}
      failedCount++;
    }
  }

  return {
    processed: sentCount + failedCount,
    sent: sentCount,
    failed: failedCount,
    remainingPending: db.emailOutbox.filter(e => e.status === 'pending' || e.status === 'retry_scheduled').length
  };
}

function getOutboxStats(db) {
  const box = db.emailOutbox || [];
  let sqliteStats = null;
  try { sqliteStats = assessmentDb.getEmailOutboxStatsSql(); } catch (_e) {}
  return {
    total: box.length,
    sent: box.filter(e => e.status === 'sent').length,
    pending: box.filter(e => e.status === 'pending').length,
    retryScheduled: box.filter(e => e.status === 'retry_scheduled').length,
    failed: box.filter(e => e.status === 'failed').length,
    sqliteOutbox: sqliteStats
  };
}

function getProductionConfigChecklist() {
  const cfg = getEmailConfig();
  return {
    service: 'Official Torch Grab Gmail SMTP Gateway (STARTTLS)',
    senderAddress: cfg.fromAddress,
    fromName: cfg.fromName,
    host: cfg.host,
    port: cfg.port,
    providerConfigured: cfg.configured,
    activeProvider: testingMode.isTestingModeActive()
      ? 'Temporarily Suppressed (Local Testing Mode)'
      : (cfg.configured && !cfg.sandboxMode ? 'Gmail SMTP (STARTTLS :587)' : 'Unconfigured / Disabled'),
    sandboxMode: cfg.sandboxMode,
    testingModeSuppressed: testingMode.isTestingModeActive(),
    missingEnvVars: cfg.missing,
    lastDeliveryFailure: _lastDeliveryFailure,
    templatesAvailable: Object.keys(TEMPLATES)
  };
}

module.exports = {
  TEMPLATES,
  renderTemplate,
  getDefaultBaseUrl,
  resolvePublicBaseUrl,
  resolveUsdPriceLabel,
  resolveSchoolKshPriceLabel,
  getEmailConfig,
  validateEmailConfig,
  getLastDeliveryFailure,
  isReservedTestEmail,
  verifySmtpConnection,
  sendDirectEmail,
  enqueueEmail,
  processOutbox,
  getOutboxStats,
  getProductionConfigChecklist
};

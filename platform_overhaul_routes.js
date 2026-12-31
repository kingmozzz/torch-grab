/**
 * Torch Grab — Platform Overhaul Routes & Standalone Auth Pages
 * Handles:
 *  1. Unlimited Custom School Stream Management (/api/admin/streams*, /api/school/streams)
 *  2. School-Managed Teacher Invitations (/api/admin/teacher-invitations*, /api/auth/teacher-invite/*)
 *  3. Standalone Responsive Auth Pages (/accept-invite, /forgot-password, /reset-password)
 *  4. Digital Teacher Workspace API (/api/teaching/* — Lesson Plans, Schemes of Work, Digital Track Books)
 */

'use strict';

const schoolOps = require('./school_operations_service');
const teacherWs = require('./teacher_workspace_service');
const schoolPayments = require('./school_payment_service');
const manualPaymentService = require('./manual_payment_verification_service');
const superAdminService = require('./super_admin_service');
const platformConfig = require('./platform_config');
const emailService = require('./email_service');

function getBaseUrl(req) {
  return emailService.resolvePublicBaseUrl(req);
}

function sendHtml(res, statusCode, html) {
  const buf = Buffer.from(String(html || ''), 'utf8');
  res.writeHead(statusCode, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': buf.length,
    'Cache-Control': 'no-store'
  });
  res.end(buf);
}

function sendCsv(res, filename, csvString) {
  const safeName = String(filename || 'torch-grab-export.csv').replace(/[^a-zA-Z0-9._-]/g, '-');
  const buf = Buffer.from('\uFEFF' + String(csvString || ''), 'utf8');
  res.writeHead(200, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="${safeName}"`,
    'Content-Length': buf.length,
    'Cache-Control': 'no-store'
  });
  res.end(buf);
}

function resolveStaffContext(req, db, deps) {
  const { getSessionUser, getSchoolIdForUser, assessmentDb } = deps;
  const session = getSessionUser(req, db);
  if (!session) {
    return { ok: false, statusCode: 401, error: 'Authentication required. Please sign in to Torch Grab.' };
  }
  const role = String(session.role || session.user?.role || '').trim().toLowerCase();
  const username = String(session.username || session.user?.username || '').trim().toLowerCase();
  const userId = String(session.userId || session.user?.id || username).trim();
  const displayName = session.displayName || session.user?.displayName || username;

  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(role) || username === 'kingmo';
  if (isHeadTeacher) {
    const schoolId = getSchoolIdForUser(session);
    if (!schoolId) return { ok: false, statusCode: 403, error: 'No registered school found for this Head Teacher account.' };
    return { ok: true, isHeadTeacher: true, isTeacher: false, role: 'headteacher', schoolId, userId, username, displayName, session };
  }

  if (role === 'teacher') {
    const tAuth = assessmentDb.isTeacherApprovedForSchool({
      teacherUserId: userId,
      teacherUsername: username,
      teacherProfileId: session.teacherProfileId || session.user?.teacherProfileId || null
    });
    if (!tAuth || !tAuth.approved || !tAuth.schoolId) {
      return {
        ok: false,
        statusCode: 403,
        code: 'TEACHER_SCHOOL_APPROVAL_REQUIRED',
        error: 'Your teacher account must be connected and approved by your school Head Teacher before using school workspace tools.'
      };
    }
    return { ok: true, isHeadTeacher: false, isTeacher: true, role: 'teacher', schoolId: tAuth.schoolId, userId, username, displayName, session };
  }

  return {
    ok: false,
    statusCode: 403,
    code: 'STAFF_AUTHORIZATION_REQUIRED',
    error: 'This feature is restricted to authorised Head Teachers and approved School Teachers.'
  };
}

function renderAuthPageShell({ title, subtitle, badgeText, bodyHtml, scriptJs }) {
  const brand = platformConfig.BRAND_NAME || 'Torch Grab';
  const email = platformConfig.OFFICIAL_EMAIL || 'torchgrabservice@gmail.com';
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${title} — ${brand}</title>
  <link rel="icon" type="image/png" href="/assets/images/torch-grab-favicon.png" />
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; max-width: 100%; overflow-x: clip; min-height: 100vh; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: linear-gradient(155deg, #F4F7FA 0%, #EAF4F3 52%, #F8FAFC 100%);
      color: #0F172A;
      display: flex;
      flex-direction: column;
    }
    header {
      background: #10243A;
      color: #fff;
      padding: 16px max(18px, env(safe-area-inset-left));
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .hdr-inner {
      max-width: 960px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    }
    .brand { display: inline-flex; align-items: center; gap: 10px; color: #fff; text-decoration: none; font-weight: 800; font-size: 19px; letter-spacing: -0.025em; }
    .brand-icon { display: inline-flex; align-items: center; justify-content: center; background: #fff; border-radius: 9px; padding: 4px 5px; }
    .brand-icon img { height: 26px; width: auto; display: block; }
    .hdr-links { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
    .hdr-links a { color: #CCFBF1; font-size: 13px; font-weight: 600; text-decoration: none; }
    .hdr-links a:hover { color: #fff; text-decoration: underline; }
    main {
      flex: 1; display: flex; align-items: center; justify-content: center;
      padding: 28px max(14px, env(safe-area-inset-left)) 44px;
    }
    .card {
      width: 100%; max-width: 520px; background: #fff; border: 1px solid #E2E8F0;
      border-radius: 20px; padding: clamp(22px, 4.5vw, 34px);
      box-shadow: 0 18px 42px -18px rgba(16, 36, 58, 0.16);
    }
    .pill {
      display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px; border-radius: 999px;
      background: #F0FDFA; border: 1px solid #99F6E4; color: #0F766E;
      font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 12px;
    }
    h1 { margin: 0 0 8px; font-size: clamp(21px, 4.5vw, 26px); font-weight: 800; color: #10243A; letter-spacing: -0.02em; line-height: 1.25; }
    .sub { margin: 0 0 22px; font-size: 14px; color: #475569; line-height: 1.55; }
    .field { margin-bottom: 16px; }
    .row-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    label { display: block; font-size: 12.5px; font-weight: 700; color: #1E293B; margin-bottom: 6px; }
    input[type="text"], input[type="email"], input[type="password"] {
      width: 100%; padding: 11px 13px; border: 1.5px solid #CBD5E1; border-radius: 11px;
      font-family: inherit; font-size: 14px; color: #0F172A; background: #fff; transition: border-color 0.15s, box-shadow 0.15s;
    }
    input:focus { outline: none; border-color: #128F88; box-shadow: 0 0 0 3px rgba(18, 143, 136, 0.14); }
    input[readonly] { background: #F8FAFC; color: #475569; }
    .hint { font-size: 12px; color: #64748B; margin-top: 5px; line-height: 1.45; }
    .btn {
      width: 100%; min-height: 44px; padding: 12px 18px; border: none; border-radius: 12px;
      background: #10243A; color: #fff; font-family: inherit; font-size: 14px; font-weight: 700;
      cursor: pointer; transition: background 0.15s, transform 0.1s; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    }
    .btn:hover:not(:disabled) { background: #0D756F; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-secondary { background: #F1F5F9; color: #10243A; border: 1px solid #CBD5E1; margin-top: 10px; text-decoration: none; }
    .btn-secondary:hover { background: #E2E8F0; }
    .alert { padding: 12px 14px; border-radius: 12px; font-size: 13px; line-height: 1.5; margin-bottom: 16px; display: none; }
    .alert.show { display: block; }
    .alert-err { background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; }
    .alert-ok { background: #F0FDF4; border: 1px solid #BBF7D0; color: #166534; }
    .alert-info { background: #F0FDFA; border: 1px solid #99F6E4; color: #115E59; }
    .summary-box {
      background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; padding: 14px 16px; margin-bottom: 18px;
      font-size: 13px; color: #334155;
    }
    .summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 14px; margin-top: 8px; }
    .summary-grid div span { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #64748B; }
    .summary-grid div strong { color: #10243A; font-size: 13px; }
    .foot-links { margin-top: 18px; text-align: center; font-size: 13px; color: #64748B; }
    .foot-links a { color: #0D756F; font-weight: 700; text-decoration: none; }
    .foot-links a:hover { text-decoration: underline; }
    footer { text-align: center; padding: 16px; font-size: 12px; color: #64748B; }
    footer a { color: #0D756F; text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <header>
    <div class="hdr-inner">
      <a class="brand" href="/">
        <span class="brand-icon"><img src="/assets/images/torch-grab-symbol.png" alt="${brand}" /></span>
        <span>${brand}</span>
      </a>
      <nav class="hdr-links">
        <a href="/">Home</a>
        <a href="/pricing">Pricing</a>
        <a href="/login">Sign In</a>
      </nav>
    </div>
  </header>
  <main>
    <div class="card">
      <div class="pill">${badgeText}</div>
      <h1>${title}</h1>
      <p class="sub">${subtitle}</p>
      ${bodyHtml}
    </div>
  </main>
  <footer>
    &copy; ${year} ${brand} &bull; Kenya CBC Education Platform &bull; Support: <a href="mailto:${email}">${email}</a> &bull; <a href="/privacy">Privacy</a> &bull; <a href="/terms">Terms</a>
  </footer>
  <script>${scriptJs}</script>
</body>
</html>`;
}

function renderAcceptInvitePage() {
  return renderAuthPageShell({
    title: 'Accept Your School Teacher Invitation',
    subtitle: 'Set your personal Torch Grab teacher username and password to connect directly to your school — no extra school code required.',
    badgeText: 'School-Managed Teacher Onboarding',
    bodyHtml: `
      <div id="inv-loading" class="alert alert-info show">Verifying your invitation link with Torch Grab…</div>
      <div id="inv-error" class="alert alert-err"></div>
      <div id="inv-success" class="alert alert-ok"></div>
      <div id="inv-summary" class="summary-box" style="display:none;">
        <div style="font-weight:800;color:#10243A;font-size:14px;" id="inv-school-name">School</div>
        <div class="summary-grid">
          <div><span>Invited Role</span><strong>School Teacher</strong></div>
          <div><span>Primary Subject</span><strong id="inv-subject">—</strong></div>
          <div><span>Grade Level</span><strong id="inv-grade">—</strong></div>
          <div><span>Assigned Stream</span><strong id="inv-stream">School-wide</strong></div>
        </div>
      </div>
      <form id="inv-form" style="display:none;" novalidate>
        <div class="row-2">
          <div class="field">
            <label for="inv-fname">First Name</label>
            <input id="inv-fname" type="text" required autocomplete="given-name" />
          </div>
          <div class="field">
            <label for="inv-lname">Last Name</label>
            <input id="inv-lname" type="text" required autocomplete="family-name" />
          </div>
        </div>
        <div class="field">
          <label for="inv-email">School / Work Email</label>
          <input id="inv-email" type="email" readonly />
        </div>
        <div class="field">
          <label for="inv-username">Choose Your Teacher Username</label>
          <input id="inv-username" type="text" required minlength="3" maxlength="40" autocomplete="username" placeholder="e.g. grace.wanjiku" />
          <div class="hint">Lowercase letters, numbers, dots, underscores, or hyphens.</div>
        </div>
        <div class="field">
          <label for="inv-password">Create a Strong Password</label>
          <input id="inv-password" type="password" required minlength="8" autocomplete="new-password" placeholder="At least 8 characters with letters & numbers" />
        </div>
        <div class="field">
          <label for="inv-confirm">Confirm Password</label>
          <input id="inv-confirm" type="password" required minlength="8" autocomplete="new-password" placeholder="Re-enter your password" />
        </div>
        <button id="inv-submit" class="btn" type="submit">Activate Teacher Account &amp; Enter Portal</button>
      </form>
      <div class="foot-links">Already activated your account? <a href="/teacher-login">Sign in to Teacher Portal</a></div>
    `,
    scriptJs: `
      (async function() {
        const params = new URLSearchParams(window.location.search);
        const token = (params.get('token') || '').trim();
        const loadingEl = document.getElementById('inv-loading');
        const errEl = document.getElementById('inv-error');
        const okEl = document.getElementById('inv-success');
        const sumEl = document.getElementById('inv-summary');
        const form = document.getElementById('inv-form');
        const btn = document.getElementById('inv-submit');

        function showErr(msg) {
          loadingEl.classList.remove('show');
          errEl.textContent = msg;
          errEl.classList.add('show');
        }
        if (!token) {
          showErr('Missing invitation token. Please open the full invitation link sent by your Head Teacher.');
          return;
        }
        try {
          const res = await fetch('/api/auth/teacher-invite/' + encodeURIComponent(token));
          const data = await res.json();
          if (!res.ok || !data.success) {
            showErr(data.error || 'This invitation link is invalid or has expired.');
            return;
          }
          const inv = data.invitation;
          loadingEl.classList.remove('show');
          document.getElementById('inv-school-name').textContent = inv.schoolName || 'Registered School';
          document.getElementById('inv-subject').textContent = inv.subject || 'CBC Subject';
          document.getElementById('inv-grade').textContent = inv.grade || 'Grade 7';
          document.getElementById('inv-stream').textContent = inv.streamName || 'Assigned after onboarding';
          document.getElementById('inv-fname').value = inv.firstName || '';
          document.getElementById('inv-lname').value = inv.lastName || '';
          document.getElementById('inv-email').value = inv.email || '';
          const suggested = (inv.email || '').split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '');
          document.getElementById('inv-username').value = suggested;
          sumEl.style.display = 'block';
          form.style.display = 'block';
        } catch (e) {
          showErr('Unable to verify invitation right now. Please check your internet connection and reload.');
          return;
        }

        let inFlight = false;
        form.addEventListener('submit', async function(ev) {
          ev.preventDefault();
          if (inFlight) return;
          errEl.classList.remove('show');
          okEl.classList.remove('show');

          const firstName = document.getElementById('inv-fname').value.trim();
          const lastName = document.getElementById('inv-lname').value.trim();
          const username = document.getElementById('inv-username').value.trim().toLowerCase();
          const password = document.getElementById('inv-password').value;
          const confirm = document.getElementById('inv-confirm').value;

          if (!firstName || !lastName) { showErr('Please confirm your first and last name.'); return; }
          if (username.length < 3) { showErr('Username must be at least 3 characters.'); return; }
          if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
            showErr('Password must be at least 8 characters and include both letters and numbers.'); return;
          }
          if (password !== confirm) { showErr('Passwords do not match.'); return; }

          inFlight = true;
          btn.disabled = true;
          btn.textContent = 'Activating Teacher Account…';
          try {
            const res = await fetch('/api/auth/teacher-invite/' + encodeURIComponent(token) + '/accept', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ firstName, lastName, username, password })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
              showErr(data.error || 'Could not activate teacher account.');
              btn.disabled = false;
              btn.textContent = 'Activate Teacher Account & Enter Portal';
              inFlight = false;
              return;
            }
            if (data.token) {
              try {
                localStorage.setItem('myro_teacher_session_token', data.token);
                localStorage.setItem('myro_session_token', data.token);
                localStorage.setItem('myro_role', 'teacher');
              } catch (_e) {}
            }
            okEl.textContent = 'Account activated! Connected to ' + (data.schoolName || 'your school') + '. Redirecting to your Teacher Portal…';
            okEl.classList.add('show');
            form.style.display = 'none';
            setTimeout(function() { window.location.href = '/teacher'; }, 900);
          } catch (e) {
            showErr('Network error while activating account. Please try again.');
            btn.disabled = false;
            btn.textContent = 'Activate Teacher Account & Enter Portal';
            inFlight = false;
          }
        });
      })();
    `
  });
}

function renderForgotPasswordPage() {
  return renderAuthPageShell({
    title: 'Reset Your Torch Grab Password',
    subtitle: 'Enter the email address or username associated with your Torch Grab account and we will send you password recovery instructions.',
    badgeText: 'Account Recovery',
    bodyHtml: `
      <div id="fp-error" class="alert alert-err"></div>
      <div id="fp-success" class="alert alert-ok"></div>
      <div id="fp-dev-box" class="alert alert-info" style="word-break:break-all;"></div>
      <form id="fp-form" novalidate>
        <div class="field">
          <label for="fp-ident">Email Address or Username</label>
          <input id="fp-ident" type="text" required autocomplete="username" placeholder="e.g. teacher@school.ac.ke or username" />
        </div>
        <button id="fp-submit" class="btn" type="submit">Send Password Reset Link</button>
      </form>
      <div class="foot-links">Remembered your password? <a href="/login">Back to Sign In</a></div>
    `,
    scriptJs: `
      (function() {
        const form = document.getElementById('fp-form');
        const errEl = document.getElementById('fp-error');
        const okEl = document.getElementById('fp-success');
        const btn = document.getElementById('fp-submit');
        let inFlight = false;

        form.addEventListener('submit', async function(ev) {
          ev.preventDefault();
          if (inFlight) return;
          errEl.classList.remove('show');
          okEl.classList.remove('show');
          const identifier = document.getElementById('fp-ident').value.trim();
          if (!identifier) {
            errEl.textContent = 'Please enter your registered email address or username.';
            errEl.classList.add('show');
            return;
          }
          inFlight = true;
          btn.disabled = true;
          btn.textContent = 'Sending Recovery Request…';
          try {
            const res = await fetch('/api/auth/forgot-password', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ identifier, email: identifier })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
              errEl.textContent = data.error || 'Could not process your request. Please try again.';
              errEl.classList.add('show');
            } else {
              okEl.textContent = data.message || 'If that account exists, password reset instructions have been sent.';
              okEl.classList.add('show');
              const devBox = document.getElementById('fp-dev-box');
              if (devBox) {
                if (data.devTestingResetUrl) {
                  devBox.innerHTML = '<strong>Local Testing Mode (Email Suppressed):</strong> Open this generated recovery link to test password reset directly:<br><a href="' + data.devTestingResetUrl.replace(/"/g, '&quot;') + '" style="color:#0D756F;font-weight:800;text-decoration:underline;">' + data.devTestingResetUrl.replace(/</g, '&lt;') + '</a>';
                  devBox.classList.add('show');
                } else {
                  devBox.classList.remove('show');
                }
              }
              form.reset();
            }
          } catch (e) {
            errEl.textContent = 'Network error. Please check your connection and try again.';
            errEl.classList.add('show');
          } finally {
            btn.disabled = false;
            btn.textContent = 'Send Password Reset Link';
            inFlight = false;
          }
        });
      })();
    `
  });
}

function renderResetPasswordPage() {
  return renderAuthPageShell({
    title: 'Choose a New Password',
    subtitle: 'Set a strong new password for your Torch Grab account. For your security, existing active sessions will be signed out automatically.',
    badgeText: 'Secure Password Reset',
    bodyHtml: `
      <div id="rp-error" class="alert alert-err"></div>
      <div id="rp-success" class="alert alert-ok"></div>
      <form id="rp-form" novalidate>
        <div class="field">
          <label for="rp-password">New Password</label>
          <input id="rp-password" type="password" required minlength="8" autocomplete="new-password" placeholder="At least 8 characters with letters & numbers" />
        </div>
        <div class="field">
          <label for="rp-confirm">Confirm New Password</label>
          <input id="rp-confirm" type="password" required minlength="8" autocomplete="new-password" placeholder="Re-enter your new password" />
        </div>
        <button id="rp-submit" class="btn" type="submit">Update Password</button>
      </form>
      <a id="rp-login-link" href="/login" class="btn btn-secondary" style="display:none;">Proceed to Sign In</a>
      <div class="foot-links">Need a fresh reset link? <a href="/forgot-password">Request another link</a></div>
    `,
    scriptJs: `
      (function() {
        const params = new URLSearchParams(window.location.search);
        const token = (params.get('token') || '').trim();
        const form = document.getElementById('rp-form');
        const errEl = document.getElementById('rp-error');
        const okEl = document.getElementById('rp-success');
        const btn = document.getElementById('rp-submit');
        const loginLink = document.getElementById('rp-login-link');

        if (!token) {
          errEl.textContent = 'Missing password reset token. Please open the reset link from your email or request a new one.';
          errEl.classList.add('show');
          form.style.display = 'none';
          return;
        }
        let inFlight = false;
        form.addEventListener('submit', async function(ev) {
          ev.preventDefault();
          if (inFlight) return;
          errEl.classList.remove('show');
          okEl.classList.remove('show');

          const newPassword = document.getElementById('rp-password').value;
          const confirm = document.getElementById('rp-confirm').value;
          if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
            errEl.textContent = 'Password must be at least 8 characters and include both letters and numbers.';
            errEl.classList.add('show');
            return;
          }
          if (newPassword !== confirm) {
            errEl.textContent = 'Passwords do not match.';
            errEl.classList.add('show');
            return;
          }
          inFlight = true;
          btn.disabled = true;
          btn.textContent = 'Updating Password…';
          try {
            const res = await fetch('/api/auth/reset-password', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token, newPassword })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
              errEl.textContent = data.error || 'This reset link is invalid or expired.';
              errEl.classList.add('show');
              btn.disabled = false;
              btn.textContent = 'Update Password';
              inFlight = false;
              return;
            }
            okEl.textContent = data.message || 'Password updated successfully. You may now sign in with your new password.';
            okEl.classList.add('show');
            form.style.display = 'none';
            loginLink.style.display = 'inline-flex';
          } catch (e) {
            errEl.textContent = 'Network error. Please try again.';
            errEl.classList.add('show');
            btn.disabled = false;
            btn.textContent = 'Update Password';
            inFlight = false;
          }
        });
      })();
    `
  });
}

async function handleOverhaulRoute(req, res, pathname, searchParams, deps) {
  const {
    loadDb, saveDb, parseBody, sendJson, getSessionUser, getSchoolIdForUser, getOwnerAuthContext,
    createSignedSessionToken, getSecureCookieSuffix, hashPassword,
    assessmentDb, teacherData, emailService, securityService, notificationService, testingMode
  } = deps;

  // ===========================================================================
  // 1. STANDALONE AUTH & RECOVERY PAGES
  // ===========================================================================
  if (req.method === 'GET' && pathname === '/accept-invite') {
    return sendHtml(res, 200, renderAcceptInvitePage());
  }
  if (req.method === 'GET' && pathname === '/forgot-password') {
    return sendHtml(res, 200, renderForgotPasswordPage());
  }
  if (req.method === 'GET' && pathname === '/reset-password') {
    return sendHtml(res, 200, renderResetPasswordPage());
  }

  // ===========================================================================
  // 2. PUBLIC RATE-LIMITED TEACHER INVITATION VALIDATION & ACCEPTANCE
  // ===========================================================================
  if (pathname.startsWith('/api/auth/teacher-invite/')) {
    const clientIp = req.socket?.remoteAddress || '127.0.0.1';
    const rl = securityService.checkRateLimit('t_invite_' + clientIp, 20, 60000);
    if (!rl.allowed) {
      return sendJson(res, 429, { success: false, error: 'Too many invitation requests. Please wait a minute and try again.' });
    }

    const tail = pathname.replace('/api/auth/teacher-invite/', '');
    if (req.method === 'GET' && !tail.includes('/')) {
      const token = decodeURIComponent(tail);
      const resVal = schoolOps.validateTeacherInvitationToken(token);
      return sendJson(res, resVal.success ? 200 : (resVal.statusCode || 400), resVal);
    }

    if (req.method === 'POST' && tail.endsWith('/accept')) {
      const token = decodeURIComponent(tail.replace(/\/accept$/, ''));
      const body = await parseBody(req);
      const acceptRes = schoolOps.acceptTeacherInvitation(token, body, { loadDb, saveDb, hashPassword, teacherData });
      if (!acceptRes.success) {
        return sendJson(res, acceptRes.statusCode || 400, acceptRes);
      }

      const u = acceptRes.user;
      const issuedToken = createSignedSessionToken({
        userId: u.id,
        username: u.username,
        role: 'teacher',
        teacherProfileId: u.teacherProfileId,
        displayName: u.displayName,
        email: u.email,
        school: acceptRes.schoolName,
        schoolId: acceptRes.schoolId,
        grade: u.grade || 'Grade 7'
      });

      try {
        const db = loadDb();
        if (!db.sessions) db.sessions = {};
        db.sessions[issuedToken] = {
          userId: u.id,
          username: u.username,
          role: 'teacher',
          teacherProfileId: u.teacherProfileId,
          displayName: u.displayName,
          email: u.email,
          schoolId: acceptRes.schoolId,
          schoolName: acceptRes.schoolName,
          createdAt: Date.now(),
          expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000
        };
        securityService.logSecurityEvent(db, {
          userId: u.id,
          username: u.username,
          action: 'auth.teacher_invitation_accepted',
          details: { schoolId: acceptRes.schoolId, invitationId: acceptRes.invitationId },
          status: 'success'
        });
        saveDb(db);
      } catch (_e) {}

      // Notify Head Teacher cleanly in-app
      try {
        const school = assessmentDb.getDb().prepare('SELECT headteacher_username, name FROM schools WHERE id = ?').get(acceptRes.schoolId);
        if (school && school.headteacher_username && notificationService) {
          notificationService.createNotification({
            idempotencyKey: `t_inv_acc_${acceptRes.invitationId}`,
            recipientUsername: school.headteacher_username,
            recipientRole: 'school_admin',
            category: 'classroom',
            title: `Invited Teacher Joined — ${u.displayName}`,
            message: `${u.displayName} (${u.primarySubject}, ${u.grade}) accepted their invitation and is now active at ${school.name}.`,
            actionUrl: '#teachers',
            relatedEventId: acceptRes.invitationId
          });
        }
      } catch (_e) {}

      const secSuffix = getSecureCookieSuffix(req);
      const maxAge = 30 * 24 * 60 * 60;
      res.setHeader('Set-Cookie', [
        `myro_teacher_session=${encodeURIComponent(issuedToken)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secSuffix}`,
        `myro_session=${encodeURIComponent(issuedToken)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secSuffix}`
      ]);
      return sendJson(res, 200, {
        success: true,
        token: issuedToken,
        schoolId: acceptRes.schoolId,
        schoolName: acceptRes.schoolName,
        user: {
          id: u.id,
          username: u.username,
          displayName: u.displayName,
          email: u.email,
          role: 'teacher',
          grade: u.grade,
          subject: u.primarySubject,
          schoolId: acceptRes.schoolId,
          schoolName: acceptRes.schoolName
        }
      });
    }
    return sendJson(res, 404, { success: false, error: 'Teacher invitation endpoint not found.' });
  }

  // ===========================================================================
  // 2b. HEAD TEACHER — POCHI LA BIASHARA SCHOOL PAYMENTS & SUBSCRIPTION PORTAL
  //     (ALWAYS accessible even when school trial/subscription is expired!)
  // ===========================================================================
  if (pathname === '/api/admin/payments' || pathname === '/api/admin/payments/submit') {
    const db = loadDb();
    const auth = resolveStaffContext(req, db, deps);
    if (!auth.ok) return sendJson(res, auth.statusCode, { success: false, code: auth.code, error: auth.error });
    if (!auth.isHeadTeacher) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required for school payment management.' });
    }
    const actor = { userId: auth.userId, username: auth.username, displayName: auth.displayName, role: auth.role };

    if (req.method === 'GET' && pathname === '/api/admin/payments') {
      const summary = schoolPayments.getSchoolSubscriptionSummary(auth.schoolId);
      const list = schoolPayments.listSchoolPayments(auth.schoolId);
      return sendJson(res, 200, {
        success: true,
        summary,
        paymentDetails: schoolPayments.POCHI_PAYMENT_DETAILS,
        payments: list.payments
      });
    }

    if (req.method === 'POST' && pathname === '/api/admin/payments/submit') {
      const body = await parseBody(req, 8 * 1024 * 1024);
      const userObj = db.users?.[auth.username] || { id: auth.userId, username: auth.username, displayName: auth.displayName, email: auth.session?.user?.email || '' };
      const ipAddress = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
      const result = manualPaymentService.submitUnifiedPaymentClaim({
        accountType: 'headteacher',
        user: userObj,
        schoolId: auth.schoolId,
        payload: body,
        ipAddress
      });
      if (result.success) {
        const p = result.payment;
        if (notificationService) {
          try {
            notificationService.createNotification({
              idempotencyKey: `owner_pay_sub_${p.id}`,
              recipientUsername: 'kingmo',
              recipientRole: 'owner',
              category: 'billing',
              title: `Pochi La Biashara Payment Submitted — ${p.schoolName || p.customerName}`,
              message: `${p.schoolName || p.customerName} submitted ref ${p.transactionReference} (${p.submittedAmountFormatted}) for manual verification.`,
              actionUrl: '#payments',
              relatedEventId: p.id
            });
          } catch (_nErr) {}
        }
        try {
          superAdminService.createSuperAdminNotification({
            idempotencyKey: `sa_pay_sub_${p.id}`,
            category: 'financial',
            severity: p.isFlagged ? 'critical' : 'warning',
            title: `${p.isFlagged ? '[FLAGGED] ' : ''}Pochi La Biashara Payment Submitted — ${p.schoolName || p.customerName}`,
            message: `${p.schoolName || p.customerName} submitted ref ${p.transactionReference} (${p.submittedAmountFormatted}) awaiting manual verification.${p.flags?.length ? ' Flags: ' + p.flags.join(', ') : ''}`,
            entityType: 'payment',
            entityId: p.id,
            actionTab: 'finance'
          });
          superAdminService.recordAuthenticatedUserActivity({
            userId: actor.userId,
            username: actor.username,
            role: actor.role,
            eventType: 'payment.submitted',
            resourcePath: pathname,
            schoolId: auth.schoolId,
            userAgent: req.headers['user-agent'] || ''
          });
        } catch (_saErr) {}
        if (p.customerEmail && emailService) {
          try {
            emailService.enqueueEmail(db, {
              to: p.customerEmail,
              template: p.status === 'under_review' ? 'payment_under_review_notice' : 'payment_submission_received',
              referenceKey: `upay_sub_${p.id}`,
              data: {
                customerName: p.customerName,
                accountType: 'headteacher',
                accountTypeLabel: p.accountTypeLabel,
                planName: p.planName,
                amountFormatted: p.submittedAmountFormatted,
                transactionReference: p.transactionReference,
                paymentDate: p.paymentDate,
                reviewNote: p.flagDetails || '',
                baseUrl: getBaseUrl(req)
              }
            });
            saveDb(db);
            try { await emailService.processOutbox(db, 3); saveDb(db); } catch (_poOutErr1) {}
          } catch (_mailErr) {}
        }
      }
      return sendJson(res, result.success ? 201 : (result.statusCode || 400), result);
    }

    return sendJson(res, 405, { success: false, error: 'Method not allowed.' });
  }

  // ===========================================================================
  // 2c. PLATFORM OWNER — PAYMENT VERIFICATION, BILLING CONFIG & SCHOOL STATUS
  //     STRICTLY PLATFORM OWNER ONLY (Head Teachers get 403!)
  // ===========================================================================
  if (
    pathname === '/api/owner/payments' ||
    pathname.startsWith('/api/owner/payments/') ||
    pathname === '/api/owner/billing-config' ||
    (pathname.startsWith('/api/owner/schools/') && pathname.endsWith('/subscription-status'))
  ) {
    const db = loadDb();
    if (typeof getOwnerAuthContext !== 'function') {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Platform Administrator credentials required.' });
    }
    const ownerAuth = getOwnerAuthContext(req, db);
    if (!ownerAuth || !ownerAuth.authorized) {
      return sendJson(res, ownerAuth?.status || 403, {
        success: false,
        code: 'OWNER_AUTHORIZATION_REQUIRED',
        error: ownerAuth?.error || 'Forbidden. Only authorised Torch Grab platform administrators can verify school payments or modify billing configuration.'
      });
    }
    const ownerActor = {
      userId: ownerAuth.user?.id || ownerAuth.session?.userId || 'owner-kingmo',
      username: ownerAuth.user?.username || ownerAuth.session?.username || 'kingmo',
      displayName: ownerAuth.user?.displayName || ownerAuth.user?.username || 'Platform Owner',
      role: 'platform_owner'
    };

    if (req.method === 'GET' && pathname === '/api/owner/payments') {
      const result = schoolPayments.listAllPaymentsForOwner({
        status: searchParams.get('status') || '',
        search: searchParams.get('search') || '',
        schoolId: searchParams.get('schoolId') || ''
      });
      return sendJson(res, 200, result);
    }

    if (req.method === 'POST' && pathname.startsWith('/api/owner/payments/') && pathname.endsWith('/approve')) {
      const paymentId = pathname.replace('/api/owner/payments/', '').replace(/\/approve$/, '').trim();
      const body = await parseBody(req);
      const result = schoolPayments.approveManualPayment(paymentId, body, ownerActor);
      if (result.success && notificationService && result.payment?.headteacherUsername) {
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
        } catch (_nErr) {}
      }
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    if (req.method === 'POST' && pathname.startsWith('/api/owner/payments/') && pathname.endsWith('/reject')) {
      const paymentId = pathname.replace('/api/owner/payments/', '').replace(/\/reject$/, '').trim();
      const body = await parseBody(req);
      const result = schoolPayments.rejectManualPayment(paymentId, body, ownerActor);
      if (result.success && notificationService && result.payment?.headteacherUsername) {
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
        } catch (_nErr) {}
      }
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    if (pathname === '/api/owner/billing-config') {
      if (req.method === 'GET') {
        const schoolId = searchParams.get('schoolId') || null;
        return sendJson(res, 200, { success: true, config: schoolPayments.getBillingConfig(schoolId) });
      }
      if (req.method === 'PUT' || req.method === 'POST') {
        const body = await parseBody(req);
        const result = schoolPayments.updateBillingConfig(body, ownerActor);
        return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
      }
    }

    if (req.method === 'POST' && pathname.startsWith('/api/owner/schools/') && pathname.endsWith('/subscription-status')) {
      const schoolId = pathname.replace('/api/owner/schools/', '').replace(/\/subscription-status$/, '').trim();
      const body = await parseBody(req);
      if (body.action === 'simulate_trial_clock') {
        // Strictly gated to localhost testing mode!
        if (!testingMode || !testingMode.isLocalTestingModeActive()) {
          return sendJson(res, 403, { success: false, error: 'Simulated trial clock shifts are strictly restricted to localhost testing mode.' });
        }
        const sim = schoolPayments.simulateSchoolTrialStateForLocalTest(schoolId, { offsetHours: body.offsetHours ?? -1 }, ownerActor);
        return sendJson(res, sim.success ? 200 : (sim.statusCode || 400), sim);
      }
      const resSt = schoolPayments.setSchoolStatusByOwner(schoolId, body, ownerActor);
      return sendJson(res, resSt.success ? 200 : (resSt.statusCode || 400), resSt);
    }

    return sendJson(res, 404, { success: false, error: 'Owner payment endpoint not found.' });
  }

  // ===========================================================================
  // 3. SCHOOL STREAMS API (HEAD TEACHER FULL CRUD + TEACHER READ-ONLY)
  // ===========================================================================
  if (req.method === 'GET' && pathname === '/api/school/streams') {
    const db = loadDb();
    const auth = resolveStaffContext(req, db, deps);
    if (!auth.ok) return sendJson(res, auth.statusCode, { success: false, code: auth.code, error: auth.error });
    const result = schoolOps.listSchoolStreams(auth.schoolId, {
      grade: searchParams.get('grade') || '',
      search: searchParams.get('search') || ''
    }, () => teacherData.loadTeacherDb());
    return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
  }

  if (pathname === '/api/admin/streams' || pathname.startsWith('/api/admin/streams/')) {
    const db = loadDb();
    const auth = resolveStaffContext(req, db, deps);
    if (!auth.ok) return sendJson(res, auth.statusCode, { success: false, code: auth.code, error: auth.error });
    if (!auth.isHeadTeacher) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher or School Administrator credentials required to manage school streams.' });
    }
    const actor = { userId: auth.userId, username: auth.username, displayName: auth.displayName, role: auth.role };

    if (req.method === 'GET' && pathname === '/api/admin/streams') {
      const result = schoolOps.listSchoolStreams(auth.schoolId, {
        grade: searchParams.get('grade') || '',
        search: searchParams.get('search') || '',
        includeArchived: searchParams.get('includeArchived') === 'true'
      }, () => teacherData.loadTeacherDb());
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    if (req.method === 'POST' && pathname === '/api/admin/streams') {
      const ent = schoolPayments.assertSchoolActiveEntitlement(auth.schoolId);
      if (!ent.allowed) return sendJson(res, ent.statusCode, { success: false, code: ent.code, lifecycleStatus: ent.lifecycleStatus, redirectTo: ent.redirectTo, error: ent.error });
      const body = await parseBody(req);
      const result = schoolOps.createSchoolStream(auth.schoolId, body, actor);
      if (result && result.success && result.stream) {
        try {
          superAdminService.createSuperAdminNotification({
            idempotencyKey: `sa_stream_${result.stream.id}`,
            category: 'school_activity',
            severity: 'info',
            title: `New Stream Created — ${result.stream.grade} ${result.stream.name}`,
            message: `${actor.displayName} created stream "${result.stream.name}" (${result.stream.grade}) at school ${auth.schoolId}.`,
            entityType: 'school',
            entityId: auth.schoolId,
            actionTab: 'schools'
          });
          superAdminService.recordAuthenticatedUserActivity({
            userId: actor.userId,
            username: actor.username,
            role: actor.role,
            eventType: 'stream.created',
            resourcePath: pathname,
            schoolId: auth.schoolId,
            userAgent: req.headers['user-agent'] || ''
          });
        } catch (_saErr) {}
      }
      return sendJson(res, result.success ? 201 : (result.statusCode || 400), result);
    }

    if (req.method === 'POST' && pathname === '/api/admin/streams/assign-student') {
      const ent = schoolPayments.assertSchoolActiveEntitlement(auth.schoolId);
      if (!ent.allowed) return sendJson(res, ent.statusCode, { success: false, code: ent.code, lifecycleStatus: ent.lifecycleStatus, redirectTo: ent.redirectTo, error: ent.error });
      const body = await parseBody(req);
      const result = schoolOps.assignOrTransferStudentStream(
        auth.schoolId,
        body,
        actor,
        () => teacherData.loadTeacherDb(),
        (d) => teacherData.saveTeacherDb(d)
      );
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    const streamId = pathname.replace('/api/admin/streams/', '').trim();
    if (streamId && !streamId.includes('/')) {
      if (req.method === 'GET') {
        const result = schoolOps.getStreamDetails(auth.schoolId, streamId, () => teacherData.loadTeacherDb());
        return sendJson(res, result.success ? 200 : (result.statusCode || 404), result);
      }
      if (req.method === 'PUT' || req.method === 'PATCH') {
        const body = await parseBody(req);
        const result = schoolOps.updateSchoolStream(
          auth.schoolId,
          streamId,
          body,
          actor,
          () => teacherData.loadTeacherDb(),
          (d) => teacherData.saveTeacherDb(d)
        );
        return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
      }
      if (req.method === 'DELETE') {
        const forceArchive = searchParams.get('archive') === 'true';
        const result = schoolOps.deleteSchoolStream(auth.schoolId, streamId, { forceArchive });
        return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
      }
    }
    return sendJson(res, 404, { success: false, error: 'Stream endpoint not found.' });
  }

  // ===========================================================================
  // 4. HEAD TEACHER — SCHOOL-MANAGED TEACHER INVITATIONS API
  // ===========================================================================
  if (pathname === '/api/admin/teacher-invitations' || pathname.startsWith('/api/admin/teacher-invitations/')) {
    const db = loadDb();
    const auth = resolveStaffContext(req, db, deps);
    if (!auth.ok) return sendJson(res, auth.statusCode, { success: false, code: auth.code, error: auth.error });
    if (!auth.isHeadTeacher) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head Teacher credentials required to manage teacher invitations.' });
    }
    const actor = { userId: auth.userId, username: auth.username, displayName: auth.displayName, role: auth.role };

    if (req.method === 'GET' && pathname === '/api/admin/teacher-invitations') {
      const result = schoolOps.listTeacherInvitations(auth.schoolId, { status: searchParams.get('status') || '' });
      return sendJson(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/admin/teacher-invitations') {
      const ent = schoolPayments.assertSchoolActiveEntitlement(auth.schoolId);
      if (!ent.allowed) return sendJson(res, ent.statusCode, { success: false, code: ent.code, lifecycleStatus: ent.lifecycleStatus, redirectTo: ent.redirectTo, error: ent.error });
      const body = await parseBody(req);
      const baseUrl = getBaseUrl(req);
      const result = schoolOps.createTeacherInvitation(auth.schoolId, body, actor, { baseUrl });
      if (!result.success) {
        return sendJson(res, result.statusCode || 400, result);
      }
      try {
        superAdminService.createSuperAdminNotification({
          idempotencyKey: `sa_tinv_${result.invitation.id}`,
          category: 'school_activity',
          severity: 'info',
          title: `New Teacher Invited — ${result.invitation.fullName}`,
          message: `${actor.displayName} invited ${result.invitation.fullName} (${result.invitation.subject}, ${result.invitation.grade}) to ${result.invitation.schoolName}.`,
          entityType: 'school',
          entityId: auth.schoolId,
          actionTab: 'schools'
        });
      } catch (_saErr) {}
      const isLocalTest = Boolean(testingMode && testingMode.isTestingModeActive(req));
      // Non-blocking invitation email dispatch (never blocks or fails invitation creation!)
      if (!isLocalTest) {
        try {
          emailService.enqueueEmail(db, {
            to: result.invitation.email,
            template: 'teacher_invitation_link',
            referenceKey: `t_inv_${result.invitation.id}`,
            data: {
              teacherName: result.invitation.fullName,
              schoolName: result.invitation.schoolName,
              subject: result.invitation.subject,
              grade: result.invitation.grade,
              streamName: result.invitation.streamName,
              invitedByName: actor.displayName,
              inviteUrl: result.inviteUrl,
              expiresAtFormatted: new Date(result.invitation.expiresAt).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short' }) + ' EAT',
              baseUrl
            }
          });
          saveDb(db);
          try { await emailService.processOutbox(db, 3); saveDb(db); } catch (_poOutErr2) {}
        } catch (_mailErr) {}
      }

      return sendJson(res, 201, {
        success: true,
        testingMode: isLocalTest,
        emailDispatched: !isLocalTest,
        invitation: result.invitation,
        inviteUrl: result.inviteUrl,
        message: isLocalTest
          ? `Local Testing Mode: Invitation link generated for ${result.invitation.fullName} (outgoing email suppressed — copy the link directly below).`
          : `Secure invitation generated for ${result.invitation.fullName}. Copy and share the invitation link directly or via school email.`
      });
    }

    if (req.method === 'POST' && pathname.endsWith('/revoke')) {
      const inviteId = pathname.replace('/api/admin/teacher-invitations/', '').replace(/\/revoke$/, '').trim();
      const result = schoolOps.revokeTeacherInvitation(auth.schoolId, inviteId, actor);
      return sendJson(res, result.success ? 200 : (result.statusCode || 400), result);
    }

    return sendJson(res, 404, { success: false, error: 'Teacher invitation admin endpoint not found.' });
  }

  // ===========================================================================
  // 5. DIGITAL TEACHER WORKSPACE API (/api/teaching/*)
  //    Strictly Approved Teachers & Head Teachers (School-Isolated)
  // ===========================================================================
  if (pathname.startsWith('/api/teaching/')) {
    const db = loadDb();
    const auth = resolveStaffContext(req, db, deps);
    if (!auth.ok) return sendJson(res, auth.statusCode, { success: false, code: auth.code, error: auth.error });
    const ent = schoolPayments.assertSchoolActiveEntitlement(auth.schoolId);
    if (!ent.allowed) {
      return sendJson(res, ent.statusCode, { success: false, code: ent.code, lifecycleStatus: ent.lifecycleStatus, redirectTo: ent.redirectTo, error: ent.error });
    }
    const actor = { userId: auth.userId, username: auth.username, displayName: auth.displayName, role: auth.role };

    // 5a. CBC Metadata + Live School Classes & Streams
    if (req.method === 'GET' && pathname === '/api/teaching/cbc-metadata') {
      const meta = teacherWs.getCbcPlanningMetadata({
        grade: searchParams.get('grade') || 'Grade 7',
        subject: searchParams.get('subject') || '',
        pathway: searchParams.get('pathway') || ''
      });
      const streamsRes = schoolOps.listSchoolStreams(auth.schoolId, {}, () => teacherData.loadTeacherDb());
      const tdb = teacherData.loadTeacherDb();
      let classes = Object.values(tdb?.classes || {}).filter(c => c && c.schoolId === auth.schoolId && c.status !== 'archived');
      if (auth.isTeacher) {
        classes = classes.filter(c => {
          const tRec = c.teacherId ? tdb?.teachers?.[c.teacherId] : null;
          return String(c.teacherUsername || tRec?.username || '').toLowerCase() === auth.username;
        });
      }
      return sendJson(res, 200, {
        ...meta,
        streams: streamsRes.success ? streamsRes.streams : [],
        classes: classes.map(c => ({ id: c.id, name: c.name, grade: c.grade, subject: c.subject, streamId: c.streamId || null, stream: c.stream || '' }))
      });
    }

    // 5b. Digital Lesson Plans
    if (pathname === '/api/teaching/lesson-plans') {
      if (req.method === 'GET') {
        const resLp = teacherWs.listLessonPlans(auth.schoolId, {
          grade: searchParams.get('grade') || '',
          subject: searchParams.get('subject') || '',
          academicTerm: searchParams.get('academicTerm') || '',
          academicYear: searchParams.get('academicYear') || '',
          status: searchParams.get('status') || '',
          search: searchParams.get('search') || '',
          teacherUsername: searchParams.get('teacherUsername') || ''
        }, actor);
        return sendJson(res, 200, resLp);
      }
      if (req.method === 'POST') {
        const body = await parseBody(req);
        const resLp = teacherWs.createLessonPlan(auth.schoolId, body, actor);
        return sendJson(res, resLp.success ? 201 : (resLp.statusCode || 400), resLp);
      }
    }
    if (pathname.startsWith('/api/teaching/lesson-plans/')) {
      const tail = pathname.replace('/api/teaching/lesson-plans/', '');
      if (req.method === 'POST' && tail.endsWith('/duplicate')) {
        const planId = tail.replace(/\/duplicate$/, '').trim();
        const resDup = teacherWs.duplicateLessonPlan(auth.schoolId, planId, actor);
        return sendJson(res, resDup.success ? 201 : (resDup.statusCode || 400), resDup);
      }
      if (!tail.includes('/')) {
        if (req.method === 'PUT' || req.method === 'PATCH') {
          const body = await parseBody(req);
          const resUpd = teacherWs.updateLessonPlan(auth.schoolId, tail, body, actor);
          return sendJson(res, resUpd.success ? 200 : (resUpd.statusCode || 400), resUpd);
        }
        if (req.method === 'DELETE') {
          const resDel = teacherWs.deleteLessonPlan(auth.schoolId, tail, actor);
          return sendJson(res, resDel.success ? 200 : (resDel.statusCode || 400), resDel);
        }
      }
    }

    // 5c. Schemes of Work & Genuine Syllabus Coverage Tracking
    if (pathname === '/api/teaching/schemes') {
      if (req.method === 'GET') {
        const resS = teacherWs.listSchemesOfWork(auth.schoolId, {
          grade: searchParams.get('grade') || '',
          subject: searchParams.get('subject') || '',
          academicTerm: searchParams.get('academicTerm') || '',
          academicYear: searchParams.get('academicYear') || '',
          teacherUsername: searchParams.get('teacherUsername') || ''
        }, actor);
        return sendJson(res, 200, resS);
      }
      if (req.method === 'POST') {
        const body = await parseBody(req);
        const resS = teacherWs.createSchemeOfWork(auth.schoolId, body, actor);
        return sendJson(res, resS.success ? 201 : (resS.statusCode || 400), resS);
      }
    }
    if (pathname.startsWith('/api/teaching/schemes/')) {
      const tail = pathname.replace('/api/teaching/schemes/', '');
      const covMatch = tail.match(/^([^/]+)\/weeks\/([^/]+)\/coverage$/);
      if (req.method === 'POST' && covMatch) {
        const body = await parseBody(req);
        const resCov = teacherWs.updateSchemeWeekCoverage(auth.schoolId, covMatch[1], covMatch[2], body, actor);
        return sendJson(res, resCov.success ? 200 : (resCov.statusCode || 400), resCov);
      }
      if (req.method === 'POST' && tail.endsWith('/duplicate')) {
        const schemeId = tail.replace(/\/duplicate$/, '').trim();
        const body = await parseBody(req);
        const resDup = teacherWs.duplicateSchemeOfWork(auth.schoolId, schemeId, body, actor);
        return sendJson(res, resDup.success ? 201 : (resDup.statusCode || 400), resDup);
      }
      if (!tail.includes('/')) {
        if (req.method === 'GET') {
          const resDet = teacherWs.getSchemeOfWorkDetail(auth.schoolId, tail, actor);
          return sendJson(res, resDet.success ? 200 : (resDet.statusCode || 404), resDet);
        }
        if (req.method === 'PUT' || req.method === 'PATCH') {
          const body = await parseBody(req);
          const resUpd = teacherWs.updateSchemeOfWork(auth.schoolId, tail, body, actor);
          return sendJson(res, resUpd.success ? 200 : (resUpd.statusCode || 400), resUpd);
        }
      }
    }

    // 5d. Digital Teacher Track Books + Audit Trail + CSV Export
    if (req.method === 'GET' && pathname === '/api/teaching/track-book/export') {
      const exp = teacherWs.exportTrackBookCsv(auth.schoolId, {
        dateFrom: searchParams.get('dateFrom') || '',
        dateTo: searchParams.get('dateTo') || '',
        grade: searchParams.get('grade') || '',
        subject: searchParams.get('subject') || '',
        classId: searchParams.get('classId') || '',
        streamId: searchParams.get('streamId') || '',
        search: searchParams.get('search') || ''
      }, actor);
      if (!exp.success) return sendJson(res, 400, exp);
      return sendCsv(res, exp.filename, exp.csv);
    }
    if (pathname === '/api/teaching/track-book') {
      if (req.method === 'GET') {
        const resTb = teacherWs.listTrackBookEntries(auth.schoolId, {
          dateFrom: searchParams.get('dateFrom') || '',
          dateTo: searchParams.get('dateTo') || '',
          grade: searchParams.get('grade') || '',
          subject: searchParams.get('subject') || '',
          classId: searchParams.get('classId') || '',
          streamId: searchParams.get('streamId') || '',
          search: searchParams.get('search') || '',
          teacherUsername: searchParams.get('teacherUsername') || ''
        }, actor);
        return sendJson(res, 200, resTb);
      }
      if (req.method === 'POST') {
        const body = await parseBody(req);
        const resTb = teacherWs.createTrackBookEntry(auth.schoolId, body, actor);
        return sendJson(res, resTb.success ? 201 : (resTb.statusCode || 400), resTb);
      }
    }
    if (pathname.startsWith('/api/teaching/track-book/')) {
      const entryId = pathname.replace('/api/teaching/track-book/', '').trim();
      if ((req.method === 'PUT' || req.method === 'PATCH') && entryId && !entryId.includes('/')) {
        const body = await parseBody(req);
        const resUpd = teacherWs.updateTrackBookEntry(auth.schoolId, entryId, body, actor);
        return sendJson(res, resUpd.success ? 200 : (resUpd.statusCode || 400), resUpd);
      }
    }

    return sendJson(res, 404, { success: false, error: 'Teaching workspace endpoint not found.' });
  }

  return false;
}

module.exports = {
  handleOverhaulRoute,
  renderAcceptInvitePage,
  renderForgotPasswordPage,
  renderResetPasswordPage
};

/**
 * Torch Grab — Unified 6-Digit Email Verification Modal (Auto-Submit on 6th Digit)
 * - Enforces real email ownership verification (torchgrabservice@gmail.com) before account activation
 * - Exact 15-minute backend-synced countdown
 * - Automatically submits as soon as all 6 digits are entered or pasted (no Verify click needed)
 * - Displays clear loading state, specific error states (incorrect / expired / already used),
 *   and replacement code resend with cooldown protection
 */
(function () {
  if (window.startMyroEmailVerificationRegistration) return;

  function detectClientTimeZone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Nairobi';
    } catch (_e) {
      return 'Africa/Nairobi';
    }
  }

  function ensureModalStyles() {
    if (document.getElementById('myro-ev-styles')) return;
    const st = document.createElement('style');
    st.id = 'myro-ev-styles';
    st.textContent = `
      @keyframes myroEvSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      .myro-ev-spinner {
        width: 16px; height: 16px; border: 2.5px solid #99f6e4; border-top-color: #0D756F;
        border-radius: 50%; display: inline-block; animation: myroEvSpin 0.75s linear infinite;
        flex-shrink: 0;
      }
      #myro-ev-code:focus {
        border-color: #0D756F !important;
        box-shadow: 0 0 0 3px rgba(13, 117, 111, 0.16) !important;
      }
      #myro-ev-code:disabled {
        background-color: #f8fafc !important;
        color: #64748b !important;
        cursor: wait !important;
      }
    `;
    document.head.appendChild(st);
  }

  function removeExistingModal() {
    const prev = document.getElementById('myro-email-verify-modal');
    if (prev) prev.remove();
    if (window._myroVerifyExpiryTimer) {
      clearInterval(window._myroVerifyExpiryTimer);
      window._myroVerifyExpiryTimer = null;
    }
    if (window._myroVerifyResendTimer) {
      clearInterval(window._myroVerifyResendTimer);
      window._myroVerifyResendTimer = null;
    }
  }

  function escapeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const PENDING_VERIFY_KEY = 'tg_pending_email_verification';

  function savePendingVerificationState(info) {
    try {
      if (!info || !info.email) return;
      localStorage.setItem(PENDING_VERIFY_KEY, JSON.stringify({
        email: info.email,
        accountTypeLabel: info.accountTypeLabel || 'Torch Grab',
        expiresAt: info.expiresAt || new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        savedAt: Date.now()
      }));
    } catch (_e) {}
  }

  function clearPendingVerificationState() {
    try { localStorage.removeItem(PENDING_VERIFY_KEY); } catch (_e) {}
    const b = document.getElementById('tg-resume-verify-banner');
    if (b) b.remove();
  }

  function loadPendingVerificationState() {
    try {
      const raw = localStorage.getItem(PENDING_VERIFY_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.email) return null;
      const exp = parsed.expiresAt ? new Date(parsed.expiresAt).getTime() : 0;
      if (exp && Date.now() >= exp) {
        clearPendingVerificationState();
        return null;
      }
      return parsed;
    } catch (_e) {
      return null;
    }
  }

  function openVerificationModal({ email, accountTypeLabel, expiresAt, onVerified, onCancel }) {
    removeExistingModal();
    ensureModalStyles();
    savePendingVerificationState({ email, accountTypeLabel, expiresAt });

    const modal = document.createElement('div');
    modal.id = 'myro-email-verify-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'myro-ev-heading');
    modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(11,37,58,0.74);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;overflow-y:auto;';

    modal.innerHTML = `
      <div style="width:100%;max-width:456px;max-height:calc(100dvh - 24px);display:flex;flex-direction:column;background:#ffffff;border-radius:18px;box-shadow:0 24px 64px rgba(11,37,58,0.34);overflow:hidden;border:1px solid #dbe4ea;">
        <div style="background:linear-gradient(135deg,#0B253A 0%,#0D756F 100%);padding:18px 20px;color:#ffffff;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
          <div>
            <div style="font-size:11px;font-weight:700;letter-spacing:0.9px;text-transform:uppercase;color:#99f6e4;">Email Ownership Verification</div>
            <h3 id="myro-ev-heading" style="margin:4px 0 0 0;font-size:18px;font-weight:800;letter-spacing:-0.2px;">Verify Your Email Address</h3>
          </div>
          <button id="myro-ev-close" type="button" aria-label="Close verification dialog" style="background:rgba(255,255,255,0.16);border:none;color:#ffffff;width:44px;height:44px;border-radius:12px;font-size:20px;cursor:pointer;line-height:1;flex-shrink:0;">&times;</button>
        </div>

        <div style="padding:20px;overflow-y:auto;-webkit-overflow-scrolling:touch;">
          <p style="margin:0 0 10px 0;font-size:14px;line-height:1.55;color:#334155;">
            We sent a single-use <strong>6-digit verification code</strong> from <strong>torchgrabservice@gmail.com</strong> to:
          </p>
          <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;padding:10px 14px;font-size:13px;font-weight:700;color:#0f766e;margin-bottom:14px;word-break:break-all;">
            ${escapeText(email)}
          </div>
          <p style="margin:0 0 16px 0;font-size:12px;color:#64748b;line-height:1.55;">
            Your <strong>${escapeText(accountTypeLabel || 'Torch Grab')}</strong> account will activate automatically once all 6 digits are verified by our server. Codes remain valid for <strong>15 minutes</strong>.
          </p>

          <div id="myro-ev-error" role="alert" style="display:none;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;border-radius:10px;padding:11px 13px;font-size:12px;font-weight:600;line-height:1.45;margin-bottom:12px;"></div>
          <div id="myro-ev-info" role="status" style="display:none;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;border-radius:10px;padding:11px 13px;font-size:12px;font-weight:600;line-height:1.45;margin-bottom:12px;"></div>

          <label for="myro-ev-code" style="display:block;font-size:12px;font-weight:700;color:#1e293b;margin-bottom:6px;">Enter 6-Digit Verification Code</label>
          <input id="myro-ev-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" aria-describedby="myro-ev-status"
            style="width:100%;box-sizing:border-box;text-align:center;font-family:'Courier New',Courier,monospace;font-size:clamp(22px,6vw,30px);font-weight:800;letter-spacing:clamp(5px,2vw,10px);padding:12px 10px;border:2px solid #cbd5e1;border-radius:12px;color:#0B253A;outline:none;margin-bottom:12px;transition:border-color 0.15s ease, box-shadow 0.15s ease;" />

          <div id="myro-ev-status" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:10px 14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#475569;margin-bottom:16px;">
            <span>Type or paste all 6 digits &mdash; verification submits automatically</span>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#64748b;padding-top:4px;border-top:1px solid #f1f5f9;">
            <span>Code valid for: <strong id="myro-ev-timer" style="color:#0D756F;font-family:monospace;font-size:13px;">15:00</strong></span>
            <button id="myro-ev-resend" type="button" style="background:none;border:none;color:#0D756F;font-weight:700;font-size:12px;cursor:pointer;padding:6px 0;text-decoration:underline;">Request Replacement Code</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const codeInput = document.getElementById('myro-ev-code');
    const errBox = document.getElementById('myro-ev-error');
    const infoBox = document.getElementById('myro-ev-info');
    const statusBox = document.getElementById('myro-ev-status');
    const resendBtn = document.getElementById('myro-ev-resend');
    const timerEl = document.getElementById('myro-ev-timer');
    const closeBtn = document.getElementById('myro-ev-close');

    let expiryMs = expiresAt ? new Date(expiresAt).getTime() : (Date.now() + 15 * 60 * 1000);
    let resendCooldownSec = 30;
    let isSubmitting = false;
    let verifiedDone = false;
    let lastAttemptedCode = '';

    function showError(msg) {
      infoBox.style.display = 'none';
      errBox.textContent = msg;
      errBox.style.display = 'block';
    }
    function showInfo(msg) {
      errBox.style.display = 'none';
      infoBox.textContent = msg;
      infoBox.style.display = 'block';
    }
    function setStatus(state, message) {
      if (state === 'loading') {
        statusBox.style.background = '#f0fdfa';
        statusBox.style.borderColor = '#99f6e4';
        statusBox.style.color = '#0f766e';
        statusBox.innerHTML = `<span class="myro-ev-spinner" aria-hidden="true"></span><span>${escapeText(message || 'Verifying code and activating your account...')}</span>`;
      } else if (state === 'success') {
        statusBox.style.background = '#ecfdf5';
        statusBox.style.borderColor = '#6ee7b7';
        statusBox.style.color = '#065f46';
        statusBox.innerHTML = `<span>&#10003; ${escapeText(message || 'Email verified! Activating your account...')}</span>`;
      } else if (state === 'error') {
        statusBox.style.background = '#fef2f2';
        statusBox.style.borderColor = '#fecaca';
        statusBox.style.color = '#991b1b';
        statusBox.innerHTML = `<span>${escapeText(message || 'Verification unsuccessful. Please check your code or request a replacement.')}</span>`;
      } else {
        statusBox.style.background = '#f8fafc';
        statusBox.style.borderColor = '#e2e8f0';
        statusBox.style.color = '#475569';
        statusBox.innerHTML = `<span>${escapeText(message || 'Type or paste all 6 digits — verification submits automatically')}</span>`;
      }
    }

    function updateExpiryTimer() {
      const remSec = Math.max(0, Math.ceil((expiryMs - Date.now()) / 1000));
      const m = String(Math.floor(remSec / 60)).padStart(2, '0');
      const s = String(remSec % 60).padStart(2, '0');
      timerEl.textContent = remSec > 0 ? `${m}:${s}` : 'Expired';
      if (remSec === 0) {
        timerEl.style.color = '#dc2626';
        if (!verifiedDone && !isSubmitting) {
          resendBtn.disabled = false;
          resendBtn.style.opacity = '1';
          resendBtn.textContent = 'Request Replacement Code';
          if (window._myroVerifyResendTimer) {
            clearInterval(window._myroVerifyResendTimer);
            window._myroVerifyResendTimer = null;
          }
        }
      } else {
        timerEl.style.color = '#0D756F';
      }
    }
    updateExpiryTimer();
    window._myroVerifyExpiryTimer = setInterval(updateExpiryTimer, 1000);

    function startResendCooldown(sec) {
      resendCooldownSec = sec;
      if (window._myroVerifyResendTimer) clearInterval(window._myroVerifyResendTimer);
      const tick = () => {
        if (Date.now() >= expiryMs) {
          resendBtn.disabled = false;
          resendBtn.style.opacity = '1';
          resendBtn.textContent = 'Request Replacement Code';
          clearInterval(window._myroVerifyResendTimer);
          window._myroVerifyResendTimer = null;
          return;
        }
        if (resendCooldownSec > 0) {
          resendBtn.disabled = true;
          resendBtn.style.opacity = '0.5';
          resendBtn.textContent = `Resend in ${resendCooldownSec}s`;
          resendCooldownSec -= 1;
        } else {
          resendBtn.disabled = false;
          resendBtn.style.opacity = '1';
          resendBtn.textContent = 'Request Replacement Code';
          clearInterval(window._myroVerifyResendTimer);
          window._myroVerifyResendTimer = null;
        }
      };
      tick();
      window._myroVerifyResendTimer = setInterval(tick, 1000);
    }
    startResendCooldown(30);

    closeBtn.addEventListener('click', () => {
      if (isSubmitting) return;
      removeExistingModal();
      if (typeof onCancel === 'function') onCancel();
    });

    async function doVerify(codeOverride) {
      if (isSubmitting || verifiedDone) return;
      const code = String(codeOverride !== undefined ? codeOverride : codeInput.value).replace(/\D/g, '').slice(0, 6);
      if (!/^\d{6}$/.test(code)) {
        showError('Please enter all 6 numeric digits from your verification email.');
        codeInput.focus();
        return;
      }

      isSubmitting = true;
      lastAttemptedCode = code;
      codeInput.disabled = true;
      errBox.style.display = 'none';
      infoBox.style.display = 'none';
      setStatus('loading', 'Verifying your 6-digit code and activating your account...');

      try {
        const r = await fetch('/api/auth/register/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, code })
        });
        const j = await r.json();
        if (!r.ok || !j.success) {
          let friendlyError = j.error || 'Verification failed. Please check your code and try again.';
          let statusNote = 'Enter a valid 6-digit code or request a replacement code below.';
          if (j.code === 'EXPIRED') {
            friendlyError = j.error || 'This verification code has expired (15-minute validity limit). Please request a replacement code.';
            statusNote = 'Code expired — click "Request Replacement Code" below.';
            expiryMs = Date.now() - 1000;
            updateExpiryTimer();
          } else if (j.code === 'ALREADY_USED') {
            friendlyError = j.error || 'This verification code has already been used.';
            statusNote = 'Code already used — sign in or request a replacement code.';
          } else if (j.code === 'MAX_ATTEMPTS_EXCEEDED') {
            statusNote = 'Too many attempts — click "Request Replacement Code" below.';
          } else if (j.code === 'INVALID_CODE') {
            statusNote = 'Incorrect code — edit the digits to automatically retry.';
          }
          showError(friendlyError);
          setStatus('error', statusNote);
          isSubmitting = false;
          codeInput.disabled = false;
          codeInput.focus();
          codeInput.select();
          return;
        }

        verifiedDone = true;
        setStatus('success', 'Email verified! Your Torch Grab account is now active.');
        showInfo('Verification successful! Redirecting you to your Torch Grab portal...');
        setTimeout(() => {
          removeExistingModal();
          if (typeof onVerified === 'function') {
            clearPendingVerificationState();
            onVerified(j);
          }
        }, 280);
      } catch (_e) {
        showError('Network error during verification. Please check your connection and try again.');
        setStatus('error', 'Connection error — please try entering your code again.');
        isSubmitting = false;
        codeInput.disabled = false;
        codeInput.focus();
      }
    }

    function handleDigitsChanged() {
      const cleaned = codeInput.value.replace(/\D/g, '').slice(0, 6);
      if (codeInput.value !== cleaned) {
        codeInput.value = cleaned;
      }
      if (cleaned.length < 6) {
        lastAttemptedCode = '';
        if (!isSubmitting && !verifiedDone) {
          setStatus('idle', 'Type or paste all 6 digits — verification submits automatically');
        }
        return;
      }
      // Automatically submit as soon as the 6th digit is entered or pasted
      if (cleaned.length === 6 && !isSubmitting && !verifiedDone && cleaned !== lastAttemptedCode) {
        setTimeout(() => {
          if (codeInput.value === cleaned && !isSubmitting && !verifiedDone) {
            doVerify(cleaned);
          }
        }, 25);
      }
    }

    codeInput.addEventListener('input', handleDigitsChanged);
    codeInput.addEventListener('paste', (ev) => {
      const pasted = (ev.clipboardData || window.clipboardData)?.getData('text') || '';
      const digits = pasted.replace(/\D/g, '').slice(0, 6);
      if (digits) {
        ev.preventDefault();
        codeInput.value = digits;
        lastAttemptedCode = '';
        handleDigitsChanged();
      }
    });
    codeInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' && codeInput.value.length === 6) {
        lastAttemptedCode = '';
        doVerify();
      }
    });

    resendBtn.addEventListener('click', async () => {
      if (isSubmitting || verifiedDone) return;
      resendBtn.disabled = true;
      errBox.style.display = 'none';
      setStatus('loading', 'Sending a fresh 6-digit verification code...');
      try {
        const r = await fetch('/api/auth/register/resend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email })
        });
        const j = await r.json();
        if (!r.ok || !j.success) {
          showError(j.error || 'Could not send a replacement verification code.');
          setStatus('error', 'Unable to send replacement code right now.');
          if (j.retryAfterSeconds) startResendCooldown(Math.min(60, j.retryAfterSeconds));
          else resendBtn.disabled = false;
          return;
        }
        expiryMs = j.expiresAt ? new Date(j.expiresAt).getTime() : (Date.now() + 15 * 60 * 1000);
        savePendingVerificationState({ email, accountTypeLabel, expiresAt: new Date(expiryMs).toISOString() });
        updateExpiryTimer();
        lastAttemptedCode = '';
        showInfo('A replacement 6-digit code has been sent from torchgrabservice@gmail.com (valid for 15 minutes). Previous codes are now invalid.');
        setStatus('idle', 'Enter or paste your new 6-digit code — submits automatically');
        codeInput.value = '';
        codeInput.disabled = false;
        codeInput.focus();
        startResendCooldown(30);
      } catch (_e) {
        showError('Network error while requesting a replacement code. Please try again.');
        setStatus('error', 'Connection error while requesting replacement code.');
        resendBtn.disabled = false;
      }
    });

    setTimeout(() => codeInput.focus(), 50);
  }

  /**
   * Initiates email-verified registration via /api/auth/register/initiate and opens the 6-digit auto-submit modal.
   */
  window.startMyroEmailVerificationRegistration = async function (payload, onVerified, onCancel) {
    const enriched = {
      ...payload,
      timeZone: payload.timeZone || detectClientTimeZone()
    };
    const res = await fetch('/api/auth/register/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(enriched)
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Could not start registration. Please check your details.');
    }
    // Server-controlled Local Testing Mode instant activation (never triggered by client parameters)
    if (data.instantActivation === true && data.verificationRequired === false && data.token && data.user) {
      removeExistingModal();
      if (typeof onVerified === 'function') {
        onVerified(data);
      }
      return data;
    }
    openVerificationModal({
      email: data.email || enriched.email,
      accountTypeLabel: data.accountTypeLabel || 'Torch Grab',
      expiresAt: data.expiresAt,
      onVerified,
      onCancel
    });
    return data;
  };

  // Resume unfinished email verification across page refreshes or browser reopening
  function mountPendingVerificationResumeBanner() {
    if (typeof document === 'undefined') return;
    const pending = loadPendingVerificationState();
    if (!pending || document.getElementById('myro-email-verify-modal') || document.getElementById('tg-resume-verify-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'tg-resume-verify-banner';
    banner.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:99990;max-width:390px;background:#10243A;color:#ffffff;border:1px solid rgba(18,143,136,0.55);border-radius:14px;padding:14px 16px;box-shadow:0 16px 36px rgba(10,24,40,0.34);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
    banner.innerHTML =
      '<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#5eead4;">Email Verification Pending</div>' +
      '<div style="font-size:13px;line-height:1.45;margin:4px 0 10px 0;">Finish verifying <strong>' + escapeText(pending.email) + '</strong> to activate your Torch Grab account.</div>' +
      '<div style="display:flex;gap:8px;align-items:center;">' +
        '<button id="tg-resume-verify-open" type="button" style="background:#128F88;color:#ffffff;border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;">Enter 6-Digit Code</button>' +
        '<button id="tg-resume-verify-dismiss" type="button" style="background:transparent;color:#cbd5e1;border:1px solid rgba(255,255,255,0.2);border-radius:8px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;">Dismiss</button>' +
      '</div>';
    document.body.appendChild(banner);
    document.getElementById('tg-resume-verify-open').addEventListener('click', () => {
      banner.remove();
      openVerificationModal({
        email: pending.email,
        accountTypeLabel: pending.accountTypeLabel,
        expiresAt: pending.expiresAt,
        onVerified: (data) => {
          if (data && data.token && data.user) {
            try {
              localStorage.setItem('myro_session_token', data.token);
              localStorage.setItem('myro_user', JSON.stringify(data.user));
            } catch (_e) {}
          }
          window.location.href = (data && data.redirect) || '/login';
        }
      });
    });
    document.getElementById('tg-resume-verify-dismiss').addEventListener('click', () => {
      clearPendingVerificationState();
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountPendingVerificationResumeBanner);
    } else {
      setTimeout(mountPendingVerificationResumeBanner, 150);
    }
  }

  // Ensure no legacy testing-mode banner element exists in the DOM
  try {
    const staleBanner = typeof document !== 'undefined' && document.getElementById('myro-testing-mode-banner');
    if (staleBanner) staleBanner.remove();
  } catch (_e) {}
})();

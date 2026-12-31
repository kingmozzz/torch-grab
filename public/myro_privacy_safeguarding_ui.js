(function () {
  'use strict';

  function getAuthHeaders(extra) {
    var headers = Object.assign({}, extra || {});
    try {
      var token = localStorage.getItem('myro_session_token') ||
        localStorage.getItem('myro_student_token') ||
        localStorage.getItem('myro_teacher_token') ||
        localStorage.getItem('myro_parent_token') ||
        localStorage.getItem('myro_admin_token');
      if (token) headers['Authorization'] = 'Bearer ' + token;
    } catch (_e) {}
    return headers;
  }

  function injectAccessibilityHelpers() {
    if (document.getElementById('myro-wcag-a11y-style')) return;
    var style = document.createElement('style');
    style.id = 'myro-wcag-a11y-style';
    style.textContent = [
      'a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, [tabindex]:focus-visible {',
      '  outline: 3px solid #0D756F !important;',
      '  outline-offset: 2px !important;',
      '}',
      '.myro-skip-link { position: fixed; left: -9999px; top: 8px; z-index: 99999; background: #0B253A; color: #fff; padding: 10px 16px; border-radius: 10px; font-weight: 700; font-size: 13px; text-decoration: none; }',
      '.myro-skip-link:focus { left: 12px; }'
    ].join('\n');
    document.head.appendChild(style);

    var mainEl = document.querySelector('main, [role="main"], #main-content, #view-home, #view-dashboard, .flex-1');
    if (mainEl && !document.querySelector('.myro-skip-link')) {
      if (!mainEl.id) mainEl.id = 'myro-main-content';
      if (!mainEl.hasAttribute('role') && mainEl.tagName !== 'MAIN') {
        mainEl.setAttribute('role', 'main');
      }
      var skip = document.createElement('a');
      skip.href = '#' + mainEl.id;
      skip.className = 'myro-skip-link';
      skip.textContent = 'Skip to main content';
      document.body.insertBefore(skip, document.body.firstChild);
    }
  }

  function mountPrivacyAndSafeguardingCard(containerOrSelector) {
    injectAccessibilityHelpers();
    var host = typeof containerOrSelector === 'string'
      ? document.querySelector(containerOrSelector)
      : containerOrSelector;
    if (!host) return;
    if (host.querySelector('[data-myro-privacy-sg-card="true"]')) return;

    var card = document.createElement('div');
    card.setAttribute('data-myro-privacy-sg-card', 'true');
    card.style.cssText = 'background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px;margin-top:16px;font-family:inherit;color:#0f172a;';
    card.innerHTML = [
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid #f1f5f9;padding-bottom:12px;margin-bottom:14px;">',
      '  <div>',
      '    <h3 style="margin:0;font-size:14px;font-weight:800;color:#10243A;">Safeguarding, Privacy &amp; Your Data Rights (UK GDPR &amp; Kenya DPA 2019)</h3>',
      '    <p style="margin:3px 0 0 0;font-size:12px;color:#475569;">Download your learning records, report a child-safety concern, or request account erasure.</p>',
      '  </div>',
      '  <div style="display:flex;gap:10px;font-size:12px;font-weight:700;">',
      '    <a href="/privacy" target="_blank" rel="noopener" style="color:#0D756F;text-decoration:underline;">Privacy Policy</a>',
      '    <a href="/terms" target="_blank" rel="noopener" style="color:#0D756F;text-decoration:underline;">Terms</a>',
      '  </div>',
      '</div>',
      '<div style="display:flex;flex-wrap:wrap;gap:10px;">',
      '  <button type="button" data-action="export" style="padding:8px 14px;border-radius:10px;border:1px solid #0D756F;background:#f0fdfa;color:#0f766e;font-size:12px;font-weight:700;cursor:pointer;">Download My Data (JSON)</button>',
      '  <button type="button" data-action="toggle-sg" style="padding:8px 14px;border-radius:10px;border:1px solid #d97706;background:#fffbeb;color:#92400e;font-size:12px;font-weight:700;cursor:pointer;">Report Safety Concern</button>',
      '  <button type="button" data-action="toggle-del" style="padding:8px 14px;border-radius:10px;border:1px solid #e11d48;background:#fff1f2;color:#be123c;font-size:12px;font-weight:700;cursor:pointer;">Request Account Deletion</button>',
      '</div>',
      '<div data-panel="sg" hidden style="margin-top:14px;padding:14px;border-radius:12px;background:#fffbeb;border:1px solid #fde68a;">',
      '  <div style="font-size:12px;font-weight:800;color:#78350f;margin-bottom:8px;">Confidential Child Safeguarding &amp; Safety Report</div>',
      '  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">',
      '    <div>',
      '      <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;" for="myro-sg-category">Concern Category</label>',
      '      <select id="myro-sg-category" style="width:100%;padding:7px;border-radius:8px;border:1px solid #fcd34d;font-size:12px;background:#fff;">',
      '        <option value="inappropriate_content">Inappropriate Content</option>',
      '        <option value="harassment_or_bullying">Bullying / Harassment</option>',
      '        <option value="unsafe_adult_contact">Unsafe Contact</option>',
      '        <option value="privacy_violation">Privacy / Account Safety</option>',
      '        <option value="technical_safety_bug">Safety Bug</option>',
      '        <option value="other_concern">Other Concern</option>',
      '      </select>',
      '    </div>',
      '    <div>',
      '      <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;" for="myro-sg-severity">Urgency</label>',
      '      <select id="myro-sg-severity" style="width:100%;padding:7px;border-radius:8px;border:1px solid #fcd34d;font-size:12px;background:#fff;">',
      '        <option value="medium">Medium</option>',
      '        <option value="high">High</option>',
      '        <option value="urgent">Urgent</option>',
      '        <option value="low">Low</option>',
      '      </select>',
      '    </div>',
      '  </div>',
      '  <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;" for="myro-sg-desc">Describe what happened (min 10 characters)</label>',
      '  <textarea id="myro-sg-desc" rows="3" placeholder="Tell us what happened so our safeguarding team can investigate..." style="width:100%;padding:8px;border-radius:8px;border:1px solid #fcd34d;font-size:12px;box-sizing:border-box;"></textarea>',
      '  <div style="margin-top:8px;display:flex;gap:8px;justify-content:flex-end;">',
      '    <button type="button" data-action="submit-sg" style="padding:7px 14px;border-radius:8px;border:none;background:#b45309;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Submit Safeguarding Report</button>',
      '  </div>',
      '</div>',
      '<div data-panel="del" hidden style="margin-top:14px;padding:14px;border-radius:12px;background:#fff1f2;border:1px solid #fecdd3;">',
      '  <div style="font-size:12px;font-weight:800;color:#881337;margin-bottom:6px;">Request Permanent Data Erasure (UK GDPR &amp; Kenya DPA 2019)</div>',
      '  <p style="margin:0 0 8px 0;font-size:11px;color:#881337;">This logs a formal deletion request for review while safeguarding statutory school/audit records. Use Cancel Trial if you only want to pause billing while keeping your progress.</p>',
      '  <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;" for="myro-del-reason">Reason (optional)</label>',
      '  <input id="myro-del-reason" type="text" placeholder="Optional reason for deletion request" style="width:100%;padding:7px;border-radius:8px;border:1px solid #fda4af;font-size:12px;box-sizing:border-box;" />',
      '  <div style="margin-top:8px;display:flex;justify-content:flex-end;">',
      '    <button type="button" data-action="submit-del" style="padding:7px 14px;border-radius:8px;border:none;background:#be123c;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Confirm Deletion Request</button>',
      '  </div>',
      '</div>',
      '<div data-status="true" role="status" aria-live="polite" style="margin-top:10px;font-size:12px;font-weight:600;color:#0f766e;"></div>'
    ].join('');

    host.appendChild(card);

    var statusEl = card.querySelector('[data-status="true"]');
    var sgPanel = card.querySelector('[data-panel="sg"]');
    var delPanel = card.querySelector('[data-panel="del"]');

    card.querySelector('[data-action="toggle-sg"]').addEventListener('click', function () {
      sgPanel.hidden = !sgPanel.hidden;
      delPanel.hidden = true;
    });
    card.querySelector('[data-action="toggle-del"]').addEventListener('click', function () {
      delPanel.hidden = !delPanel.hidden;
      sgPanel.hidden = true;
    });

    card.querySelector('[data-action="export"]').addEventListener('click', async function () {
      statusEl.style.color = '#0f766e';
      statusEl.textContent = 'Preparing your Torch Grab data export...';
      try {
        var res = await fetch('/api/privacy/export-my-data', { credentials: 'include', headers: getAuthHeaders() });
        var data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Could not export data.');
        var blob = new Blob([JSON.stringify(data.export, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'torch-grab-data-export-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        statusEl.textContent = 'Your Torch Grab data export JSON has been downloaded.';
      } catch (err) {
        statusEl.style.color = '#be123c';
        statusEl.textContent = err.message || 'Failed to download privacy export.';
      }
    });

    card.querySelector('[data-action="submit-sg"]').addEventListener('click', async function () {
      var cat = card.querySelector('#myro-sg-category').value;
      var sev = card.querySelector('#myro-sg-severity').value;
      var desc = card.querySelector('#myro-sg-desc').value.trim();
      if (desc.length < 10) {
        statusEl.style.color = '#be123c';
        statusEl.textContent = 'Please describe the safety concern using at least 10 characters.';
        return;
      }
      statusEl.style.color = '#92400e';
      statusEl.textContent = 'Submitting safeguarding report...';
      try {
        var res = await fetch('/api/safeguarding/report', {
          method: 'POST',
          credentials: 'include',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ category: cat, severity: sev, description: desc })
        });
        var data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Could not submit report.');
        card.querySelector('#myro-sg-desc').value = '';
        sgPanel.hidden = true;
        statusEl.style.color = '#0f766e';
        statusEl.textContent = 'Safeguarding report submitted (Ref: ' + (data.report?.id || 'logged') + '). Our safety team reviews every concern.';
      } catch (err) {
        statusEl.style.color = '#be123c';
        statusEl.textContent = err.message || 'Failed to submit safeguarding report.';
      }
    });

    card.querySelector('[data-action="submit-del"]').addEventListener('click', async function () {
      var reason = card.querySelector('#myro-del-reason').value.trim();
      statusEl.style.color = '#881337';
      statusEl.textContent = 'Logging data erasure request...';
      try {
        var res = await fetch('/api/privacy/deletion-request', {
          method: 'POST',
          credentials: 'include',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ requestType: 'erasure', reason: reason })
        });
        var data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Could not log deletion request.');
        card.querySelector('#myro-del-reason').value = '';
        delPanel.hidden = true;
        statusEl.style.color = '#0f766e';
        statusEl.textContent = 'Account deletion request logged for review (Ref: ' + (data.request?.id || 'logged') + ').';
      } catch (err) {
        statusEl.style.color = '#be123c';
        statusEl.textContent = err.message || 'Failed to log deletion request.';
      }
    });
  }

  window.MyroPrivacyUI = {
    mount: mountPrivacyAndSafeguardingCard,
    injectAccessibilityHelpers: injectAccessibilityHelpers
  };

  document.addEventListener('DOMContentLoaded', function () {
    injectAccessibilityHelpers();
    var targets = ['#settings-panel-privacy', '#teacher-panel-privacy', '#admin-panel-security', '#tab-settings > div:last-child', '#view-settings .space-y-6'];
    for (var i = 0; i < targets.length; i++) {
      var el = document.querySelector(targets[i]);
      if (el) {
        mountPrivacyAndSafeguardingCard(el);
        break;
      }
    }
  });
})();

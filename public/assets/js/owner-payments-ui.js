/**
 * Torch Grab — Platform Owner School Payment Verification & Billing Config UI (owner.html)
 * Strictly restricted to Platform Owner / Authorised Platform Administrators.
 */
(function () {
  'use strict';

  const state = {
    payments: [],
    counts: {},
    billingConfig: null,
    audit: [],
    selectedPayment: null,
    locks: new Set()
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function showOwnerNotice(msg, isError) {
    const box = document.getElementById('owner-payments-feedback');
    if (!box) return;
    box.className = isError
      ? 'p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold tg-fade-in'
      : 'p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold tg-fade-in';
    box.textContent = msg;
    box.classList.remove('hidden');
    setTimeout(() => box.classList.add('hidden'), 5000);
  }

  function badgeHtml(status) {
    if (status === 'approved') return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 uppercase">Approved</span>`;
    if (status === 'rejected') return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-800 border border-rose-200 uppercase">Rejected</span>`;
    return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300 uppercase">Pending Verification</span>`;
  }

  async function loadOwnerPayments() {
    const tbody = document.getElementById('owner-pochi-payments-tbody');
    if (!tbody) return;
    const status = document.getElementById('owner-pay-status-filter')?.value || 'all';
    const search = (document.getElementById('owner-pay-search')?.value || '').trim();
    const qs = new URLSearchParams();
    if (status && status !== 'all') qs.set('status', status);
    if (search) qs.set('search', search);

    try {
      const res = await fetch('/api/owner/payments?' + qs.toString(), { credentials: 'include' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-xs text-rose-600 font-semibold">${esc(data.error || 'Failed to load payments.')}</td></tr>`;
        return;
      }

      state.payments = data.payments || [];
      state.counts = data.counts || {};
      state.billingConfig = data.billingConfig || null;
      state.audit = data.audit || [];

      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setTxt('owner-pay-kpi-pending', String(state.counts.pending || 0));
      setTxt('owner-pay-kpi-approved', String(state.counts.approved || 0));
      setTxt('owner-pay-kpi-rejected', String(state.counts.rejected || 0));
      setTxt('owner-pay-kpi-total-ksh', state.counts.totalApprovedFormatted || 'KSh 0');
      setTxt('nav-badge-payments', String(state.counts.pending || 0));

      if (state.billingConfig) {
        const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
        setVal('cfg-billing-days', state.billingConfig.billingPeriodDays);
        setVal('cfg-billing-label', state.billingConfig.billingPeriodLabel);
        setVal('cfg-price-starter', state.billingConfig.tierPrices?.starter);
        setVal('cfg-price-growth', state.billingConfig.tierPrices?.growth);
        setVal('cfg-price-advanced', state.billingConfig.tierPrices?.advanced);
        setVal('cfg-price-premium', state.billingConfig.tierPrices?.premium);
      }

      if (state.payments.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-xs text-slate-400">No Pochi La Biashara school payment submissions match your filter.</td></tr>`;
      } else {
        tbody.innerHTML = state.payments.map(p => `
          <tr class="hover:bg-slate-50/80 transition text-xs">
            <td class="py-3 px-4">
              <div class="font-extrabold text-[#10243A]">${esc(p.schoolName)}</div>
              <div class="text-[10px] text-slate-500">HT: ${esc(p.headteacherName)} &bull; ${esc(p.packageName)} (${p.purchasedCapacity} places)</div>
            </td>
            <td class="py-3 px-4">
              <div class="font-mono font-extrabold text-[#10243A]">${esc(p.transactionReference)}</div>
              <div class="text-[10px] text-slate-500">Payer: ${esc(p.payerName)} &bull; Paid ${esc(p.paymentDate)}</div>
            </td>
            <td class="py-3 px-4">
              <div class="font-mono font-extrabold text-[#128F88]">${esc(p.amountPaidFormatted)}</div>
              <div class="text-[10px] text-slate-400">Expected: ${esc(p.expectedAmountFormatted)}</div>
            </td>
            <td class="py-3 px-4 text-[11px] text-slate-600">
              <div>${esc(p.submittedAtEat)}</div>
              ${p.notes ? `<div class="text-[10px] text-slate-400 truncate max-w-[180px]" title="${esc(p.notes)}">${esc(p.notes)}</div>` : ''}
            </td>
            <td class="py-3 px-4">
              ${badgeHtml(p.status)}
              ${p.reviewedByName ? `<div class="text-[10px] text-slate-500 mt-1">By ${esc(p.reviewedByName)}</div>` : ''}
              ${p.rejectionReason ? `<div class="text-[10px] text-rose-700 mt-0.5 max-w-[200px]">${esc(p.rejectionReason)}</div>` : ''}
            </td>
            <td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
              ${p.status === 'pending_verification'
                ? `<button type="button" onclick="window.OwnerPayUI.openApproveModal('${esc(p.id)}')" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs transition">Approve</button>
                   <button type="button" onclick="window.OwnerPayUI.openRejectModal('${esc(p.id)}')" class="px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-700 font-bold text-[11px] transition">Reject</button>`
                : `<span class="text-[10px] text-slate-400 font-mono">${p.periodEndEat ? 'Until ' + esc(p.periodEndEat) : 'Decided'}</span>`}
            </td>
          </tr>
        `).join('');
      }

      const auditBody = document.getElementById('owner-pochi-audit-tbody');
      if (auditBody) {
        auditBody.innerHTML = state.audit.length === 0
          ? `<tr><td colspan="4" class="py-6 text-center text-xs text-slate-400">No payment audit events recorded yet.</td></tr>`
          : state.audit.slice(0, 25).map(a => `
            <tr class="text-xs">
              <td class="py-2.5 px-4 font-mono text-[11px] text-slate-500">${esc(a.createdAtEat)}</td>
              <td class="py-2.5 px-4 font-bold text-[#10243A]">${esc(a.action)}</td>
              <td class="py-2.5 px-4 text-slate-600">${esc(a.actorUsername)} <span class="text-[10px] text-slate-400">(${esc(a.actorRole)})</span></td>
              <td class="py-2.5 px-4 font-mono text-[11px] text-slate-600">${esc(a.details?.transactionReference || a.details?.schoolName || a.details?.billingPeriodLabel || '—')}</td>
            </tr>
          `).join('');
      }
    } catch (_e) {
      tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-xs text-rose-600 font-semibold">Network error loading payment verification queue.</td></tr>`;
    }
  }

  function openApproveModal(paymentId) {
    const p = state.payments.find(x => x.id === paymentId);
    if (!p) return;
    state.selectedPayment = p;
    document.getElementById('approve-pay-id').value = p.id;
    document.getElementById('approve-pay-summary').textContent = `${p.schoolName} — Ref ${p.transactionReference} — ${p.amountPaidFormatted} (${p.payerName})`;
    document.getElementById('approve-pay-days').value = String(p.billingPeriodDays || state.billingConfig?.billingPeriodDays || 90);
    document.getElementById('approve-pay-notes').value = '';
    document.getElementById('modal-owner-approve-payment').classList.remove('hidden');
  }

  async function confirmApprovePayment(e) {
    e.preventDefault();
    if (state.locks.has('approve')) return;
    const id = document.getElementById('approve-pay-id').value;
    const billingPeriodDays = Number(document.getElementById('approve-pay-days').value || 90);
    const reviewNotes = (document.getElementById('approve-pay-notes').value || '').trim();
    const btn = document.getElementById('btn-confirm-approve-pay');

    state.locks.add('approve');
    if (btn) { btn.disabled = true; btn.textContent = 'Activating School…'; }
    try {
      const res = await fetch('/api/owner/payments/' + encodeURIComponent(id) + '/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ billingPeriodDays, reviewNotes })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showOwnerNotice(data.error || 'Could not approve payment.', true);
        return;
      }
      document.getElementById('modal-owner-approve-payment').classList.add('hidden');
      showOwnerNotice(data.message || 'Payment approved and school subscription activated!', false);
      await loadOwnerPayments();
      if (typeof window.refreshAllData === 'function') window.refreshAllData();
    } finally {
      state.locks.delete('approve');
      if (btn) { btn.disabled = false; btn.textContent = 'Confirm Approval & Activate Subscription'; }
    }
  }

  function openRejectModal(paymentId) {
    const p = state.payments.find(x => x.id === paymentId);
    if (!p) return;
    state.selectedPayment = p;
    document.getElementById('reject-pay-id').value = p.id;
    document.getElementById('reject-pay-summary').textContent = `${p.schoolName} — Ref ${p.transactionReference} — ${p.amountPaidFormatted}`;
    document.getElementById('reject-pay-reason').value = '';
    document.getElementById('modal-owner-reject-payment').classList.remove('hidden');
  }

  async function confirmRejectPayment(e) {
    e.preventDefault();
    if (state.locks.has('reject')) return;
    const id = document.getElementById('reject-pay-id').value;
    const reason = (document.getElementById('reject-pay-reason').value || '').trim();
    const btn = document.getElementById('btn-confirm-reject-pay');
    if (reason.length < 4) {
      showOwnerNotice('Provide a clear reason for rejecting this payment (at least 4 characters).', true);
      return;
    }

    state.locks.add('reject');
    if (btn) { btn.disabled = true; btn.textContent = 'Rejecting…'; }
    try {
      const res = await fetch('/api/owner/payments/' + encodeURIComponent(id) + '/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showOwnerNotice(data.error || 'Could not reject payment.', true);
        return;
      }
      document.getElementById('modal-owner-reject-payment').classList.add('hidden');
      showOwnerNotice(data.message || 'Payment submission rejected.', false);
      await loadOwnerPayments();
    } finally {
      state.locks.delete('reject');
      if (btn) { btn.disabled = false; btn.textContent = 'Reject Payment Submission'; }
    }
  }

  async function saveGlobalBillingConfig(e) {
    e.preventDefault();
    if (state.locks.has('cfg')) return;
    const btn = document.getElementById('btn-save-billing-cfg');
    state.locks.add('cfg');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
    try {
      const payload = {
        billingPeriodDays: Number(document.getElementById('cfg-billing-days')?.value || 90),
        billingPeriodLabel: (document.getElementById('cfg-billing-label')?.value || '').trim(),
        starterPriceKsh: Number(document.getElementById('cfg-price-starter')?.value || 3600),
        growthPriceKsh: Number(document.getElementById('cfg-price-growth')?.value || 6000),
        advancedPriceKsh: Number(document.getElementById('cfg-price-advanced')?.value || 8000),
        premiumPriceKsh: Number(document.getElementById('cfg-price-premium')?.value || 10000)
      };
      const res = await fetch('/api/owner/billing-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showOwnerNotice(data.error || 'Failed to update billing configuration.', true);
        return;
      }
      showOwnerNotice('Central school billing period & KSh package configuration updated successfully.', false);
      await loadOwnerPayments();
    } finally {
      state.locks.delete('cfg');
      if (btn) { btn.disabled = false; btn.textContent = 'Save Billing Configuration'; }
    }
  }

  function initOwnerPaymentsHook() {
    const origSwitch = window.switchTab;
    if (typeof origSwitch === 'function') {
      window.switchTab = function (tabId) {
        origSwitch(tabId);
        if (tabId === 'payments') loadOwnerPayments();
      };
    }
    loadOwnerPayments();
  }

  window.OwnerPayUI = {
    loadOwnerPayments,
    openApproveModal,
    confirmApprovePayment,
    openRejectModal,
    confirmRejectPayment,
    saveGlobalBillingConfig
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initOwnerPaymentsHook);
  else initOwnerPaymentsHook();
})();

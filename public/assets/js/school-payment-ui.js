/**
 * Torch Grab — Kenyan School Subscription, Trial Countdown, Onboarding Checklist
 * & Pochi La Biashara Payment Portal UI (admin.html)
 *
 * Official Payment Details displayed verbatim from backend configuration:
 *   Payment Method:    Pochi La Biashara
 *   Payment Number:    0721142125
 *   Account Recipient: Collins Malaba
 */
(function () {
  'use strict';

  const state = {
    summary: null,
    payments: [],
    submitting: false,
    autoGuidedToBilling: false
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function toast(msg, type) {
    if (typeof window.showToast === 'function') window.showToast(msg, type || 'success');
    else console.log('[SchoolPay]', type || 'info', msg);
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function statusBadgeHtml(lifecycleStatus, label) {
    const map = {
      trial_active: 'bg-teal-50 text-[#0F766E] border-teal-200',
      active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      payment_pending: 'bg-amber-50 text-amber-800 border-amber-200',
      trial_expired: 'bg-rose-50 text-rose-800 border-rose-200',
      payment_rejected: 'bg-rose-50 text-rose-800 border-rose-200',
      expired: 'bg-rose-50 text-rose-800 border-rose-200',
      suspended: 'bg-slate-200 text-slate-800 border-slate-300'
    };
    const cls = map[lifecycleStatus] || 'bg-slate-100 text-slate-700 border-slate-200';
    return `<span class="tg-status-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${cls}"><span class="w-1.5 h-1.5 rounded-full bg-current"></span>${esc(label || lifecycleStatus)}</span>`;
  }

  function paymentRowBadgeHtml(status) {
    if (status === 'approved') return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">Approved</span>`;
    if (status === 'rejected') return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200">Rejected</span>`;
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">Pending Verification</span>`;
  }

  // ===========================================================================
  // 1. PERSISTENT TRIAL COUNTDOWN & RESTRICTED-ACCESS BANNER
  // ===========================================================================
  function renderTrialCountdownBanner(summary) {
    const banner = document.getElementById('admin-trial-countdown-banner');
    if (!banner || !summary || !summary.subscription) return;
    const sub = summary.subscription;
    const cd = sub.countdown || {};
    const st = sub.lifecycleStatus;

    // Hide banner cleanly only if fully paid Active with > 14 days remaining
    if (st === 'active' && Number(sub.daysRemaining || 0) > 14) {
      banner.classList.add('hidden');
      return;
    }

    let wrapCls = 'bg-teal-50/90 border-teal-200 text-[#10243A]';
    let pillCls = 'bg-[#128F88] text-white';
    let title = cd.label || sub.lifecycleLabel;
    let detail = '';
    let ctaLabel = 'View Payment & Subscription';

    if (st === 'trial_active') {
      if (cd.state === 'one_day') {
        wrapCls = 'bg-amber-50 border-amber-300 text-amber-950';
        pillCls = 'bg-amber-600 text-white';
      } else if (cd.state === 'two_days') {
        wrapCls = 'bg-amber-50/70 border-amber-200 text-[#10243A]';
        pillCls = 'bg-amber-500 text-white';
      }
      detail = `3-Day Free School Trial active until <strong>${esc(sub.trialExpiresAtEat || '—')}</strong>. Full school functionality is unlocked while you evaluate Torch Grab.`;
      ctaLabel = 'Pay via Pochi La Biashara';
    } else if (st === 'payment_pending') {
      wrapCls = 'bg-amber-50 border-amber-300 text-amber-950';
      pillCls = 'bg-amber-600 text-white';
      const ref = summary.pendingPayment?.transactionReference || summary.latestPayment?.transactionReference || '';
      detail = `Reference <strong class="font-mono">${esc(ref)}</strong> is <strong>Pending Verification</strong> by an authorised Torch Grab administrator. All school records remain safely preserved.`;
      ctaLabel = 'View Payment Status';
    } else if (st === 'payment_rejected') {
      wrapCls = 'bg-rose-50 border-rose-300 text-rose-950';
      pillCls = 'bg-rose-600 text-white';
      const reason = summary.latestPayment?.rejectionReason || 'Verification details did not match.';
      detail = `Your recent submission could not be confirmed: <strong>${esc(reason)}</strong>. All school records remain safely preserved — submit a corrected reference below.`;
      ctaLabel = 'Resubmit Payment Reference';
    } else if (sub.isRestricted) {
      wrapCls = 'bg-rose-50 border-rose-300 text-rose-950';
      pillCls = 'bg-rose-600 text-white';
      detail = `Your school trial or term ended on <strong>${esc(sub.trialExpiresAtEat || sub.nextRenewalDateEat || '—')}</strong>. <strong>All students, teachers, streams, lesson plans, schemes, track books &amp; exam records are preserved.</strong> Complete payment via Pochi La Biashara to restore full access.`;
      ctaLabel = 'Complete Pochi La Biashara Payment';
    } else if (st === 'active') {
      wrapCls = 'bg-emerald-50 border-emerald-200 text-emerald-950';
      pillCls = 'bg-emerald-600 text-white';
      detail = `Subscription active until <strong>${esc(sub.currentPeriodEndEat || sub.nextRenewalDateEat || '—')}</strong> (${sub.daysRemaining || 0} days remaining).`;
      ctaLabel = 'Manage Subscription';
    }

    banner.className = `tg-fade-in rounded-2xl border px-4 sm:px-5 py-3.5 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm ${wrapCls}`;
    banner.innerHTML = `
      <div class="flex items-start gap-3 min-w-0">
        <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider shrink-0 mt-0.5 ${pillCls}">${esc(sub.lifecycleLabel)}</span>
        <div class="min-w-0">
          <div class="text-xs sm:text-sm font-extrabold leading-snug">${esc(title)}</div>
          <div class="text-[11px] sm:text-xs opacity-90 mt-0.5 leading-relaxed">${detail}</div>
        </div>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button type="button" onclick="navigateTo('subscription')" class="px-4 py-2 rounded-xl bg-[#10243A] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm transition whitespace-nowrap">${esc(ctaLabel)} &rarr;</button>
      </div>
    `;
    banner.classList.remove('hidden');

    // If school access is expired/restricted, guide administrator directly to Payment & Subscription on initial load
    if (sub.isRestricted && !state.autoGuidedToBilling) {
      state.autoGuidedToBilling = true;
      const hash = (window.location.hash || '').replace('#', '');
      if (!hash || hash === 'overview') {
        if (typeof window.navigateTo === 'function') {
          setTimeout(() => window.navigateTo('subscription'), 120);
        }
      }
    }
  }

  // ===========================================================================
  // 2. HEAD TEACHER ONBOARDING CHECKLIST (OVERVIEW)
  // ===========================================================================
  function renderOnboardingChecklist(overviewData) {
    const container = document.getElementById('admin-onboarding-checklist');
    if (!container || !overviewData) return;
    const chk = overviewData.onboardingChecklist;
    if (!chk) return;

    const steps = [
      { done: Boolean(chk.schoolRegistered), title: 'School Registered & 3-Day Free Trial Started', desc: 'Your school identity and central student capacity are active.', action: null },
      { done: Boolean(chk.streamsCreated), title: 'Create Custom School Streams', desc: 'Add any streams your school uses (e.g. East, West, Blue, Alpha — no limit).', action: "navigateTo('classes')", btn: 'Add Streams' },
      { done: Boolean(chk.teachersConnected), title: 'Invite or Approve Teachers', desc: 'Send direct one-click teacher invitation links or share your school code.', action: "navigateTo('teachers')", btn: 'Invite Teachers' },
      { done: Boolean(chk.classesCreated), title: 'Create Subject Classes', desc: 'Set up CBC Grades 1–12 subject cohorts linked to your streams.', action: "navigateTo('classes')", btn: 'Create Class' },
      { done: Boolean(chk.studentsEnrolled), title: 'Enrol School Students', desc: 'Add individual students or bulk-import via CSV without freezes.', action: "navigateTo('students')", btn: 'Enrol Students' }
    ];

    const doneCount = steps.filter(s => s.done).length;
    const pct = Math.round((doneCount / steps.length) * 100);
    if (doneCount === steps.length) {
      container.classList.add('hidden');
      return;
    }

    container.classList.remove('hidden');
    container.innerHTML = `
      <div class="bg-white rounded-3xl border border-slate-200/90 shadow-card p-5 sm:p-6 space-y-4 tg-fade-in">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#128F88]">Quick School Setup Guide</span>
            <h3 class="text-base font-extrabold text-[#10243A] mt-0.5">Complete Your School Onboarding (${doneCount}/${steps.length})</h3>
          </div>
          <div class="w-full sm:w-44">
            <div class="flex justify-between text-[11px] font-bold text-slate-600 mb-1"><span>Progress</span><span>${pct}%</span></div>
            <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-[#128F88] rounded-full transition-all duration-500" style="width:${pct}%"></div></div>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-5 gap-3">
          ${steps.map((st, idx) => `
            <div class="p-3.5 rounded-2xl border ${st.done ? 'bg-emerald-50/60 border-emerald-200' : 'bg-slate-50/70 border-slate-200'} flex flex-col justify-between gap-2.5">
              <div class="space-y-1">
                <div class="flex items-center gap-2">
                  <span class="w-5 h-5 rounded-full text-[10px] font-extrabold inline-flex items-center justify-center shrink-0 ${st.done ? 'bg-emerald-600 text-white' : 'bg-[#10243A] text-white'}">${st.done ? '&#10003;' : (idx + 1)}</span>
                  <span class="text-xs font-extrabold text-[#10243A] leading-tight">${esc(st.title)}</span>
                </div>
                <p class="text-[11px] text-slate-600 leading-snug">${esc(st.desc)}</p>
              </div>
              ${st.done
                ? `<span class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">Completed</span>`
                : (st.action ? `<button type="button" onclick="${st.action}" class="w-full py-1.5 px-2.5 rounded-xl bg-white hover:bg-[#128F88] hover:text-white border border-slate-200 text-[#10243A] text-[11px] font-bold transition">${esc(st.btn)} &rarr;</button>` : '')}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ===========================================================================
  // 3. POCHI LA BIASHARA KENYAN SCHOOL PAYMENT PORTAL (#view-subscription)
  // ===========================================================================
  async function loadPochiPaymentPortal() {
    const root = document.getElementById('pochi-payment-portal-root');
    if (!root) return;

    root.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
        <div class="lg:col-span-6 h-80 bg-white rounded-3xl border border-slate-200 p-6"></div>
        <div class="lg:col-span-6 h-80 bg-white rounded-3xl border border-slate-200 p-6"></div>
      </div>
    `;

    try {
      const res = await fetch('/api/admin/payments', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok || !data.success || !data.summary) {
        root.innerHTML = `<div class="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">${esc(data.error || 'Could not load school payment details.')}</div>`;
        return;
      }

      state.summary = data.summary;
      state.payments = data.payments || [];
      renderTrialCountdownBanner(state.summary);
      renderPochiPortalContent(root, state.summary, state.payments);
    } catch (_e) {
      root.innerHTML = `<div class="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">Network error loading Pochi La Biashara payment portal. Please refresh.</div>`;
    }
  }

  function renderPochiPortalContent(root, summary, payments) {
    const sch = summary.school || {};
    const sub = summary.subscription || {};
    const pd = summary.paymentDetails || { paymentMethod: 'Pochi La Biashara', paymentNumber: '0721142125', accountRecipient: 'Collins Malaba', instructions: [] };
    const latest = summary.latestPayment;
    const pending = summary.pendingPayment;

    const rejectionAlert = (latest && latest.status === 'rejected' && !pending) ? `
      <div class="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-950 text-xs space-y-1 tg-fade-in">
        <div class="font-extrabold text-sm">Previous Submission Declined (Ref: <span class="font-mono">${esc(latest.transactionReference)}</span>)</div>
        <p><strong>Administrator Explanation:</strong> ${esc(latest.rejectionReason || 'Transaction reference could not be verified.')}</p>
        <p class="text-[11px] text-rose-800">Please double-check your mobile money confirmation SMS and submit a corrected transaction reference using the form below.</p>
      </div>
    ` : '';

    const pendingBanner = pending ? `
      <div class="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-1.5 tg-fade-in">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="font-extrabold text-sm">Payment Reference Pending Verification</span>
          <span class="px-2.5 py-0.5 rounded-full bg-amber-200/80 text-amber-900 font-bold text-[10px] uppercase">Pending Verification</span>
        </div>
        <p>Reference <strong class="font-mono">${esc(pending.transactionReference)}</strong> for <strong>${esc(pending.amountPaidFormatted)}</strong> (submitted ${esc(pending.submittedAtEat)}) is queued for manual review by an authorised Torch Grab administrator. Your subscription will activate automatically as soon as payment is confirmed.</p>
      </div>
    ` : '';

    const preservedNotice = sub.isRestricted ? `
      <div class="p-4 rounded-2xl bg-[#10243A] text-white text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 tg-fade-in">
        <div class="space-y-0.5">
          <div class="font-extrabold text-teal-300 uppercase tracking-wider text-[10px]">School Data Protection Guarantee</div>
          <div class="text-sm font-bold">Your school records are 100% preserved.</div>
          <p class="text-slate-300 text-[11px]">Students, teachers, classes, custom streams, lesson plans, schemes of work, track books, and examination results are untouched and will unlock immediately once your payment is approved.</p>
        </div>
      </div>
    ` : '';

    root.innerHTML = `
      <div class="space-y-6 tg-fade-in">
        ${preservedNotice}
        ${rejectionAlert}
        ${pendingBanner}

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- LEFT COLUMN: Official Pochi La Biashara Details & 8-Step Instructions -->
          <div class="lg:col-span-6 space-y-5">
            <div class="bg-gradient-to-br from-[#10243A] via-[#132E4B] to-[#0D5A5B] text-white rounded-3xl p-6 sm:p-7 shadow-lg space-y-5 relative overflow-hidden">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <span class="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-teal-200 text-[10px] font-extrabold uppercase tracking-wider">Official Kenyan School Payment</span>
                  <h3 class="text-xl font-extrabold mt-2 tracking-tight">${esc(pd.paymentMethod)}</h3>
                  <p class="text-xs text-slate-300 mt-0.5">Manual verification during launch stage &bull; School: <strong class="text-white">${esc(sch.name || 'Your School')}</strong></p>
                </div>
                <div class="shrink-0">${statusBadgeHtml(sub.lifecycleStatus, sub.lifecycleLabel)}</div>
              </div>

              <!-- Prominent Payment Number & Copy Control -->
              <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 sm:p-5 space-y-3">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div class="text-[10px] font-bold uppercase tracking-widest text-teal-200">Payment Number (Pochi La Biashara)</div>
                    <div id="pochi-number-display" class="text-2xl sm:text-3xl font-extrabold font-mono tracking-wider text-white mt-0.5 select-all">${esc(pd.paymentNumber)}</div>
                  </div>
                  <button type="button" id="btn-copy-pochi-number" onclick="window.SchoolPayUI.copyPochiNumber('${esc(pd.paymentNumber)}')" class="tg-copy-btn px-4 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-extrabold shadow-sm transition flex items-center justify-center gap-2 shrink-0">
                    <span id="copy-pochi-label">Copy Number</span>
                  </button>
                </div>
                <div class="pt-3 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <div class="text-[10px] uppercase tracking-wider text-teal-200 font-bold">Account Recipient</div>
                    <div class="text-sm font-extrabold text-white mt-0.5">${esc(pd.accountRecipient)}</div>
                  </div>
                  <div>
                    <div class="text-[10px] uppercase tracking-wider text-teal-200 font-bold">Subscription Amount</div>
                    <div class="text-sm font-extrabold font-mono text-white mt-0.5">${esc(sub.priceFormatted)} <span class="text-[11px] font-sans font-medium text-teal-100">/ ${esc(sub.billingPeriodLabel)}</span></div>
                  </div>
                </div>
              </div>

              <!-- Key Summary Strip -->
              <div class="grid grid-cols-2 gap-3 text-[11px]">
                <div class="p-3 rounded-xl bg-white/10 border border-white/10">
                  <div class="text-teal-200 font-semibold">Package &amp; Capacity</div>
                  <div class="font-extrabold text-white mt-0.5">${esc(sub.packageName)} (${Number(sch.purchasedCapacity || 0).toLocaleString('en-US')} places)</div>
                </div>
                <div class="p-3 rounded-xl bg-white/10 border border-white/10">
                  <div class="text-teal-200 font-semibold">${sub.lifecycleStatus === 'trial_active' ? 'Trial Expires (EAT)' : 'Renewal / Status Date (EAT)'}</div>
                  <div class="font-extrabold text-white mt-0.5">${esc(sub.lifecycleStatus === 'trial_active' ? sub.trialExpiresAtEat : (sub.currentPeriodEndEat || sub.trialExpiresAtEat || '—'))}</div>
                </div>
              </div>
            </div>

            <!-- 8-Step Simple Instructions Card -->
            <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6 space-y-4">
              <div>
                <h4 class="text-sm font-extrabold text-[#10243A]">How to Pay via Pochi La Biashara</h4>
                <p class="text-xs text-slate-500 mt-0.5">Follow these 8 simple steps on your mobile phone, then submit your reference on the right.</p>
              </div>
              <ol class="space-y-2.5 text-xs text-slate-700">
                ${(pd.instructions || []).map((step, i) => `
                  <li class="flex items-start gap-3">
                    <span class="w-6 h-6 rounded-full bg-teal-50 border border-teal-200 text-[#0F766E] font-extrabold text-[11px] inline-flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
                    <span class="leading-relaxed pt-0.5">${esc(step)}</span>
                  </li>
                `).join('')}
              </ol>
            </div>
          </div>

          <!-- RIGHT COLUMN: Manual Payment Reference Submission Form -->
          <div class="lg:col-span-6 space-y-5">
            <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6 space-y-4">
              <div class="pb-3 border-b border-slate-100">
                <span class="text-[10px] font-extrabold uppercase tracking-wider text-[#128F88]">Step 2 — Confirm Payment Reference</span>
                <h3 class="text-lg font-extrabold text-[#10243A] mt-0.5">Submit Pochi La Biashara Payment for Verification</h3>
                <p class="text-xs text-slate-500 mt-0.5">After completing mobile payment to <strong>0721142125 (Collins Malaba)</strong>, enter your confirmation details below.</p>
              </div>

              <div id="pochi-submit-error" class="hidden p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"></div>
              <div id="pochi-submit-success" class="hidden p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1 tg-confirm-pop"></div>

              <form id="form-pochi-payment" onsubmit="window.SchoolPayUI.submitPayment(event)" class="space-y-4 text-xs" ${pending ? 'data-has-pending="true"' : ''}>
                <div>
                  <label class="block font-bold text-slate-700 mb-1.5" for="pochi-tx-ref">Transaction Reference Code *</label>
                  <input id="pochi-tx-ref" type="text" required minlength="5" maxlength="40" autocomplete="off" placeholder="e.g. SJK48H92LM" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono uppercase font-extrabold tracking-wider text-[#10243A]" ${pending ? 'disabled' : ''}>
                  <p class="text-[11px] text-slate-500 mt-1">Copy the exact transaction code from your mobile money confirmation SMS.</p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label class="block font-bold text-slate-700 mb-1.5" for="pochi-pay-date">Payment Date *</label>
                    <input id="pochi-pay-date" type="date" required value="${todayIso()}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-medium" ${pending ? 'disabled' : ''}>
                  </div>
                  <div>
                    <label class="block font-bold text-slate-700 mb-1.5" for="pochi-amount">Amount Paid (KSh) *</label>
                    <input id="pochi-amount" type="number" required min="100" max="5000000" step="1" value="${Number(sub.priceKsh || 3600)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono font-extrabold text-[#10243A]" ${pending ? 'disabled' : ''}>
                  </div>
                </div>

                <div>
                  <label class="block font-bold text-slate-700 mb-1.5" for="pochi-payer-name">Name Associated with the Payment *</label>
                  <input id="pochi-payer-name" type="text" required value="${esc(sch.headteacherName || '')}" placeholder="e.g. School Bursar / Principal Name" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-medium" ${pending ? 'disabled' : ''}>
                </div>

                <div>
                  <label class="block font-bold text-slate-700 mb-1.5" for="pochi-receipt">Upload Payment Receipt <span class="text-slate-400 font-normal">(Optional — PNG, JPEG, WebP or PDF, max 5 MB)</span></label>
                  <input id="pochi-receipt" type="file" accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf" class="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-teal-50 file:text-[#0F766E] hover:file:bg-teal-100" ${pending ? 'disabled' : ''}>
                </div>

                <div>
                  <label class="block font-bold text-slate-700 mb-1.5" for="pochi-notes">Additional Notes <span class="text-slate-400 font-normal">(Optional)</span></label>
                  <textarea id="pochi-notes" rows="2" placeholder="e.g. Term 1 2026 school subscription payment" class="w-full p-3 rounded-xl border border-slate-300" ${pending ? 'disabled' : ''}></textarea>
                </div>

                <label class="flex items-start gap-2.5 cursor-pointer text-[11px] text-slate-700">
                  <input id="pochi-confirm-accurate" type="checkbox" required class="mt-0.5 rounded border-slate-300 text-[#128F88]" ${pending ? 'disabled' : ''}>
                  <span>I confirm that this Pochi La Biashara payment was sent to <strong>0721142125 (Collins Malaba)</strong> and that the reference and amount entered above are accurate.</span>
                </label>

                <div class="p-3 rounded-xl bg-teal-50/70 border border-teal-200/80 text-[11px] text-[#115E59] leading-relaxed">
                  <strong>Security Notice:</strong> Never enter your M-Pesa PIN, password, or OTP. Torch Grab verifies payments manually using only your transaction reference, optional receipt, and payer details.
                </div>

                <button id="btn-submit-pochi" type="submit" ${pending ? 'disabled' : ''} class="w-full py-3 px-4 rounded-xl bg-[#128F88] hover:bg-[#0D756F] disabled:opacity-50 text-white text-xs sm:text-sm font-extrabold shadow-sm transition">
                  ${pending ? 'Payment Already Pending Verification' : 'Submit Payment Reference for Verification'}
                </button>
              </form>
            </div>

            <!-- Submitted Payment History Card -->
            <div class="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
              <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 class="text-sm font-extrabold text-[#10243A]">School Payment Submissions &amp; History</h4>
                  <p class="text-[11px] text-slate-500">All Pochi La Biashara references submitted by your school</p>
                </div>
                <button type="button" onclick="window.SchoolPayUI.loadPochiPaymentPortal()" class="text-xs font-bold text-[#128F88] hover:underline">Refresh</button>
              </div>
              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                  <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th class="py-2.5 px-4">Reference &amp; Date</th>
                      <th class="py-2.5 px-4">Amount</th>
                      <th class="py-2.5 px-4">Status</th>
                      <th class="py-2.5 px-4">Verification Details</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${payments.length === 0
                      ? `<tr><td colspan="4" class="py-6 text-center text-slate-400">No Pochi La Biashara payment references submitted yet.</td></tr>`
                      : payments.map(p => `
                        <tr class="hover:bg-slate-50/70">
                          <td class="py-3 px-4">
                            <div class="font-mono font-extrabold text-[#10243A]">${esc(p.transactionReference)}</div>
                            <div class="text-[10px] text-slate-500">${esc(p.paymentDate)} &bull; ${esc(p.payerName)}</div>
                          </td>
                          <td class="py-3 px-4 font-mono font-bold text-[#10243A]">${esc(p.amountPaidFormatted)}</td>
                          <td class="py-3 px-4">${paymentRowBadgeHtml(p.status)}</td>
                          <td class="py-3 px-4 text-[11px] text-slate-600">
                            ${p.status === 'approved'
                              ? `<span class="text-emerald-700 font-semibold">Approved by ${esc(p.reviewedByName || 'Admin')}</span><div class="text-[10px] text-slate-500">Active until ${esc(p.periodEndEat || '—')}</div>`
                              : (p.status === 'rejected'
                                ? `<span class="text-rose-700 font-semibold">Declined:</span> ${esc(p.rejectionReason || 'Verification failed')}`
                                : `Submitted ${esc(p.submittedAtEat)}`)}
                          </td>
                        </tr>
                      `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function copyPochiNumber(num) {
    const btn = document.getElementById('btn-copy-pochi-number');
    const lbl = document.getElementById('copy-pochi-label');
    const done = () => {
      if (btn) btn.classList.add('tg-copied');
      if (lbl) lbl.textContent = '✓ Copied ' + num;
      toast('Copied Pochi La Biashara number ' + num + ' (Collins Malaba)');
      setTimeout(() => {
        if (btn) btn.classList.remove('tg-copied');
        if (lbl) lbl.textContent = 'Copy Number';
      }, 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(num).then(done).catch(done);
    } else {
      done();
    }
  }

  async function submitPayment(e) {
    e.preventDefault();
    if (state.submitting) return;
    const errEl = document.getElementById('pochi-submit-error');
    const okEl = document.getElementById('pochi-submit-success');
    const btn = document.getElementById('btn-submit-pochi');
    if (errEl) errEl.classList.add('hidden');
    if (okEl) okEl.classList.add('hidden');

    const transactionReference = (document.getElementById('pochi-tx-ref')?.value || '').trim().toUpperCase();
    const paymentDate = document.getElementById('pochi-pay-date')?.value || todayIso();
    const amountPaid = Number(document.getElementById('pochi-amount')?.value || 0);
    const payerName = (document.getElementById('pochi-payer-name')?.value || '').trim();
    const notes = (document.getElementById('pochi-notes')?.value || '').trim();
    const confirmAccurate = Boolean(document.getElementById('pochi-confirm-accurate')?.checked);
    const receiptInput = document.getElementById('pochi-receipt');

    if (transactionReference.length < 5) {
      if (errEl) { errEl.textContent = 'Enter a valid Pochi La Biashara transaction reference (at least 5 characters).'; errEl.classList.remove('hidden'); }
      return;
    }

    let receipt = null;
    if (receiptInput && receiptInput.files && receiptInput.files[0]) {
      const f = receiptInput.files[0];
      if (f.size > 5 * 1024 * 1024) {
        if (errEl) { errEl.textContent = 'Receipt file exceeds the 5 MB maximum limit.'; errEl.classList.remove('hidden'); }
        return;
      }
      receipt = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const raw = String(reader.result || '');
          resolve({ filename: f.name, mimeType: f.type || 'application/octet-stream', base64Data: raw.includes(',') ? raw.split(',')[1] : raw });
        };
        reader.onerror = () => reject(new Error('Could not read receipt file.'));
        reader.readAsDataURL(f);
      }).catch(() => null);
    }

    state.submitting = true;
    if (btn) { btn.disabled = true; btn.textContent = 'Submitting Reference…'; }
    try {
      const res = await fetch('/api/admin/payments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ transactionReference, paymentDate, amountPaid, payerName, notes, confirmAccurate, receipt })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (errEl) { errEl.textContent = data.error || 'Could not submit payment reference.'; errEl.classList.remove('hidden'); }
        toast(data.error || 'Submission failed.', 'error');
        if (btn) { btn.disabled = false; btn.textContent = 'Submit Payment Reference for Verification'; }
        return;
      }

      if (okEl) {
        okEl.innerHTML = `<div class="font-extrabold text-sm">✓ Payment Reference Submitted — Pending Verification</div><div>${esc(data.message)}</div>`;
        okEl.classList.remove('hidden');
      }
      toast('Payment reference submitted! Status: Pending Verification.');
      setTimeout(() => {
        loadPochiPaymentPortal();
        if (typeof window.loadOverview === 'function') window.loadOverview();
      }, 650);
    } catch (_err) {
      if (errEl) { errEl.textContent = 'Network error submitting payment. Please try again.'; errEl.classList.remove('hidden'); }
      if (btn) { btn.disabled = false; btn.textContent = 'Submit Payment Reference for Verification'; }
    } finally {
      state.submitting = false;
    }
  }

  // Hook into admin.html lifecycle cleanly
  function bindPaymentHooks() {
    const origLoadSub = window.loadSchoolSubscription;
    if (typeof origLoadSub === 'function') {
      window.loadSchoolSubscription = async function () {
        await Promise.all([origLoadSub(), loadPochiPaymentPortal()]);
      };
    }

    const origLoadOverview = window.loadOverview;
    if (typeof origLoadOverview === 'function') {
      window.loadOverview = async function () {
        await origLoadOverview();
        try {
          const res = await fetch('/api/admin/overview', { credentials: 'include' });
          const ov = await res.json();
          if (ov && ov.success) {
            renderOnboardingChecklist(ov);
            if (ov.subscription) {
              renderTrialCountdownBanner({
                school: ov.school,
                subscription: ov.subscription,
                paymentDetails: ov.paymentDetails,
                latestPayment: ov.latestPayment,
                pendingPayment: ov.pendingPayment
              });
            }
          }
        } catch (_e) {}
      };
    }

    // Immediate banner hydration on load
    fetch('/api/admin/payments', { credentials: 'include' })
      .then(r => r.json())
      .then(d => {
        if (d && d.success && d.summary) {
          state.summary = d.summary;
          renderTrialCountdownBanner(d.summary);
        }
      })
      .catch(() => {});
  }

  window.SchoolPayUI = {
    loadPochiPaymentPortal,
    copyPochiNumber,
    submitPayment,
    renderTrialCountdownBanner,
    renderOnboardingChecklist
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindPaymentHooks);
  else bindPaymentHooks();
})();

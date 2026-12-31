/**
 * Torch Grab — Private Super Admin Control Centre UI Controller
 * Strictly backed by live /api/super-admin/* endpoints (HttpOnly session cookie).
 * Zero fabricated numbers, strict XSS escaping, interactive SVG charts, and explicit confirmation modals.
 */
(function () {
  'use strict';

  const state = {
    section: 'overview',
    overviewRange: 30,
    schoolsFilter: 'all',
    schoolsSearch: '',
    schoolsSort: 'newest',
    schoolsPage: 1,
    usersRole: 'all',
    usersStatus: 'all',
    usersSearch: '',
    usersPage: 1,
    finFrom: '',
    finTo: '',
    payStatus: '',
    notifCategory: 'all',
    notifUnreadOnly: false,
    auditFilter: '',
    autoRefreshPaused: false,
    pollInFlight: false,
    pollTimer: null
  };

  const SECTION_META = {
    overview: ['Executive Overview', 'Live verified Torch Grab metrics — East Africa Time (EAT)'],
    schools: ['School Management & Monitoring', 'Every registered school, capacity utilisation, trial expiry & payment standing'],
    users: ['User Management', 'Role-segmented accounts with data minimisation and audited suspension controls'],
    finance: ['Financial Control Centre', 'Reconciled KES (Schools) & USD (Independent) revenue, Pochi verification & expenses'],
    subscriptions: ['Subscription & Trial Monitoring', 'Live 3-day school trials, conversion rate, churn & renewal buckets'],
    notifications: ['Live Notification Centre', 'Persistent real-time platform alerts (auto-refreshes every 20 seconds)'],
    analytics: ['Platform Analytics & BI', 'Real DAU / WAU / MAU and genuine CBC feature adoption counts'],
    health: ['System Health & Backend Monitoring', 'Honest service status, SQLite integrity, latency & error buffer'],
    security: ['Security & Immutable Audit Log', 'Append-only administrative & security event ledger']
  };

  function esc(val) {
    return String(val == null ? '' : val).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function numFmt(n) {
    return Number(n || 0).toLocaleString('en-KE');
  }

  function toast(msg, isError) {
    const el = document.getElementById('sa-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'sa-toast show' + (isError ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 4200);
  }

  async function api(url, opts) {
    const o = Object.assign({ credentials: 'same-origin', headers: {} }, opts || {});
    if (o.body && typeof o.body === 'object' && !(o.body instanceof FormData)) {
      o.headers['Content-Type'] = 'application/json';
      o.body = JSON.stringify(o.body);
    }
    const res = await fetch(url, o);
    if (res.status === 401) {
      window.location.href = '/login?portal=super_admin';
      throw new Error('Super Admin session expired. Redirecting to sign in.');
    }
    const data = await res.json().catch(function () { return {}; });
    if (!res.ok || data.success === false) {
      throw new Error(data.error || ('Request failed (HTTP ' + res.status + ')'));
    }
    return data;
  }

  function statusPill(status, label) {
    const s = String(status || '').toLowerCase();
    const text = label || status || '—';
    let cls = 'pill-slate';
    if (['active', 'approved', 'working', 'paid'].includes(s)) cls = 'pill-green';
    else if (['trial_active', 'info'].includes(s)) cls = 'pill-teal';
    else if (['payment_pending', 'pending_verification', 'degraded', 'warning'].includes(s)) cls = 'pill-amber';
    else if (['trial_expired', 'payment_rejected', 'rejected', 'suspended', 'expired', 'unavailable', 'critical'].includes(s)) cls = 'pill-red';
    else if (['not_configured', 'not_yet_integrated'].includes(s)) cls = 'pill-blue';
    return '<span class="pill ' + cls + '">' + esc(text) + '</span>';
  }

  function openModal(title, html, small) {
    const bg = document.getElementById('sa-modal-bg');
    const box = document.getElementById('sa-modal');
    document.getElementById('sa-modal-title').textContent = title;
    document.getElementById('sa-modal-body').innerHTML = html;
    box.className = 'modal' + (small ? ' modal-sm' : '');
    bg.classList.add('open');
  }

  function closeModal() {
    document.getElementById('sa-modal-bg').classList.remove('open');
  }

  function closeDrawer() {
    document.getElementById('sa-sidebar').classList.remove('open');
    document.getElementById('sa-backdrop').classList.remove('show');
  }

  // =========================================================================
  // NAVIGATION & SECTION SWITCHING
  // =========================================================================
  function switchSection(sec, opts) {
    if (!SECTION_META[sec]) sec = 'overview';
    state.section = sec;
    document.querySelectorAll('.sa-nav-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-section') === sec);
    });
    document.querySelectorAll('.sa-section').forEach(function (el) {
      el.classList.toggle('active', el.id === 'sec-' + sec);
    });
    document.getElementById('sa-section-title').textContent = SECTION_META[sec][0];
    document.getElementById('sa-section-sub').textContent = SECTION_META[sec][1];
    closeDrawer();

    if (opts && opts.schoolsFilter) {
      state.schoolsFilter = opts.schoolsFilter;
      state.schoolsPage = 1;
      syncPillGroup('sch-filter-pills', 'data-filter', state.schoolsFilter);
    }
    if (opts && opts.usersRole) {
      state.usersRole = opts.usersRole;
      state.usersPage = 1;
      syncPillGroup('usr-role-pills', 'data-role', state.usersRole);
    }
    loadActiveSection();
  }

  function syncPillGroup(id, attr, val) {
    const wrap = document.getElementById(id);
    if (!wrap) return;
    wrap.querySelectorAll('.fpill').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute(attr) === val);
    });
  }

  function loadActiveSection() {
    switch (state.section) {
      case 'overview': return loadOverview();
      case 'schools': return loadSchools();
      case 'users': return loadUsers();
      case 'finance': return loadFinance();
      case 'subscriptions': return loadSubscriptions();
      case 'notifications': return loadNotifications();
      case 'analytics': return loadAnalytics();
      case 'health': return loadHealth();
      case 'security': return loadAudit();
    }
  }

  // =========================================================================
  // SVG BAR CHART RENDERER (CLEAN INTEGER Y-TICKS + PROFESSIONAL EMPTY STATE)
  // =========================================================================
  function computeNiceMax(rawMax) {
    if (rawMax <= 4) return 4;
    const mag = Math.pow(10, Math.floor(Math.log10(rawMax)));
    const norm = rawMax / mag;
    if (norm <= 1.2) return Math.ceil(rawMax / (mag / 4)) * (mag / 4);
    if (norm <= 2) return 2 * mag;
    if (norm <= 4) return 4 * mag;
    if (norm <= 8) return 8 * mag;
    return 10 * mag;
  }

  function renderSvgBarChart(containerId, items, opts) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const totalVal = (items || []).reduce(function (s, d) { return s + Number(d.value || 0); }, 0);
    if (!items || !items.length || totalVal <= 0) {
      const emptyMsg = (opts && opts.emptyMessage) || 'No records recorded for this period yet.';
      el.innerHTML = '<div class="empty-state" style="padding:36px 20px;border:1px dashed var(--tg-border-strong);border-radius:12px;background:#FAFBFD;">' +
        '<div style="font-weight:700;color:var(--tg-navy);margin-bottom:4px;">' + esc((opts && opts.emptyTitle) || 'No Data Yet') + '</div>' +
        '<div style="font-size:12.5px;color:var(--tg-ink-muted);max-width:420px;margin:0 auto;">' + esc(emptyMsg) + '</div>' +
      '</div>';
      return;
    }
    const rawMax = Math.max.apply(null, items.map(function (d) { return Number(d.value || 0); }));
    const maxVal = computeNiceMax(rawMax);
    const W = 560;
    const H = 200;
    const padL = 44;
    const padR = 14;
    const padT = 18;
    const padB = 34;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const barStep = chartW / items.length;
    const barW = Math.max(5, Math.min(34, barStep * 0.66));
    const color = (opts && opts.color) || '#128F88';
    const labelEvery = items.length > 14 ? Math.ceil(items.length / 7) : 1;

    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;" role="img" aria-label="' + esc((opts && opts.aria) || 'Chart') + '">';
    for (let g = 0; g <= 4; g++) {
      const y = padT + (chartH / 4) * g;
      const tickVal = Math.round(maxVal * (1 - g / 4));
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#E2E8F0" stroke-width="1"/>';
      svg += '<text x="' + (padL - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="#64748B">' + esc(numFmt(tickVal)) + '</text>';
    }
    items.forEach(function (pt, idx) {
      const val = Number(pt.value || 0);
      const h = val > 0 ? Math.max(4, (val / maxVal) * chartH) : 1;
      const x = padL + idx * barStep + (barStep - barW) / 2;
      const y = padT + chartH - h;
      const tip = pt.tooltip || (pt.label + ': ' + numFmt(val));
      svg += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + (val > 0 ? color : '#E2E8F0') + '"><title>' + esc(tip) + '</title></rect>';
      if (idx % labelEvery === 0 || idx === items.length - 1) {
        svg += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="9.5" fill="#64748B">' + esc(pt.label) + '</text>';
      }
    });
    svg += '</svg>';
    el.innerHTML = svg;
  }

  // =========================================================================
  // 1. EXECUTIVE OVERVIEW (REAL CLICKABLE KPIS + PROFESSIONAL EMPTY STATES)
  // =========================================================================
  async function loadOverview() {
    try {
      const data = await api('/api/super-admin/overview?rangeDays=' + state.overviewRange);
      const k = data.kpis || {};
      const fin = data.financialSnapshot || {};

      const schoolCards = [
        { label: 'Registered Schools', val: numFmt(k.totalSchools), meta: 'All registered schools', click: { sec: 'schools', schoolsFilter: 'all' } },
        { label: 'Active Schools', val: numFmt(k.activeSchools), meta: 'Trial active or verified paid', click: { sec: 'schools', schoolsFilter: 'active' } },
        { label: '3-Day Free Trial', val: numFmt(k.trialSchools), meta: 'Currently evaluating', click: { sec: 'schools', schoolsFilter: 'trial' } },
        { label: 'Expired Trials', val: numFmt(k.expiredTrialSchools), meta: 'Awaiting payment', click: { sec: 'schools', schoolsFilter: 'expired' } },
        { label: 'Active Paid Schools', val: numFmt(k.paidSchools), meta: (fin.confirmedKesFormatted || 'KSh 0') + ' verified', click: { sec: 'schools', schoolsFilter: 'paid' } },
        { label: 'Pending Payments', val: numFmt(k.pendingPaymentSchools), meta: (fin.pendingKesFormatted || 'KSh 0') + ' unverified', click: { sec: 'finance' } }
      ];

      const peopleCards = [
        { label: 'Teachers', val: numFmt(k.totalTeachers), meta: numFmt(k.activeTeachers) + ' active accounts', click: { sec: 'users', usersRole: 'teacher' } },
        { label: 'Students', val: numFmt(k.totalStudents), meta: numFmt(k.activeStudents) + ' active • ' + numFmt(k.schoolEnrolledStudents) + ' enrolled', click: { sec: 'users', usersRole: 'student' } },
        { label: 'Independent Learners', val: numFmt(k.totalIndependentLearners), meta: 'USD individual plans', click: { sec: 'users', usersRole: 'independent' } },
        { label: 'Head Teachers', val: numFmt(k.totalHeadTeachers), meta: 'School administrators', click: { sec: 'users', usersRole: 'headteacher' } },
        { label: 'Parents / Guardians', val: numFmt(k.totalParents), meta: 'Linked guardian accounts', click: { sec: 'users', usersRole: 'parent' } },
        { label: 'Classrooms', val: numFmt(k.totalClassrooms), meta: numFmt(k.activeClassrooms) + ' active • ' + numFmt(k.totalStreams) + ' streams', click: { sec: 'analytics' } }
      ];

      const growthLabel = k.registrationsMonth === 0 && k.registrationsPrevMonth === 0
        ? 'Pre-launch baseline'
        : (k.monthGrowthPct >= 0 ? ('+' + k.monthGrowthPct + '% vs prior 30d') : (k.monthGrowthPct + '% vs prior 30d'));
      const velocityCards = [
        { label: 'Registrations Today', val: numFmt(k.registrationsToday), meta: 'Since 00:00 EAT', click: { sec: 'users', usersRole: 'all' } },
        { label: 'Registrations This Week', val: numFmt(k.registrationsWeek), meta: 'Rolling 7-day window', click: { sec: 'users', usersRole: 'all' } },
        { label: 'Registrations This Month', val: numFmt(k.registrationsMonth), meta: growthLabel, click: { sec: 'users', usersRole: 'all' } },
        { label: 'Active Users (DAU / MAU)', val: numFmt(k.dau) + ' / ' + numFmt(k.mau), meta: 'WAU: ' + numFmt(k.wau) + ' authenticated', click: { sec: 'analytics' } },
        { label: 'Confirmed School Revenue', val: fin.confirmedKesFormatted || 'KSh 0', meta: 'Verified KES only', click: { sec: 'finance' } },
        { label: 'Confirmed USD Revenue', val: fin.confirmedUsdFormatted || '$0.00', meta: 'Independent learners', click: { sec: 'finance' } }
      ];

      renderKpiRow('ov-kpi-schools', schoolCards);
      renderKpiRow('ov-kpi-people', peopleCards);
      renderKpiRow('ov-kpi-velocity', velocityCards);

      const series = (data.growthSeries || []).map(function (pt) {
        return {
          label: pt.label,
          value: Number(pt.registrations || 0) + Number(pt.schools || 0),
          tooltip: pt.date + ' — Users: ' + pt.registrations + ', Schools: ' + pt.schools
        };
      });
      const totalSpanEvents = series.reduce(function (s, x) { return s + x.value; }, 0);
      document.getElementById('ov-growth-summary').textContent = numFmt(totalSpanEvents) + ' in ' + state.overviewRange + 'd';
      renderSvgBarChart('ov-growth-chart', series, {
        color: '#128F88',
        aria: 'Platform registration growth',
        emptyTitle: 'No registrations recorded in this period',
        emptyMessage: 'No schools registered yet. Your school registration analytics will appear here once schools and users begin joining Torch Grab.'
      });

      // Subscription lifecycle breakdown bars (with clean empty state when 0 schools)
      const brkEl = document.getElementById('ov-sub-breakdown');
      if (Number(k.totalSchools || 0) === 0) {
        brkEl.innerHTML = '<div class="empty-state" style="padding:36px 20px;border:1px dashed var(--tg-border-strong);border-radius:12px;background:#FAFBFD;">' +
          '<div style="font-weight:700;color:var(--tg-navy);margin-bottom:4px;">No schools registered yet</div>' +
          '<div style="font-size:12.5px;color:var(--tg-ink-muted);max-width:380px;margin:0 auto;">Your school subscription lifecycle distribution will populate automatically once schools register on Torch Grab.</div>' +
        '</div>';
      } else {
        const brk = data.subscriptionBreakdown || [];
        const totalSch = Math.max(1, Number(k.totalSchools || 0));
        const colorMap = {
          trial_active: '#128F88',
          active: '#15803D',
          payment_pending: '#D97706',
          trial_expired: '#DC2626',
          payment_rejected: '#991B1B',
          payment_failed: '#B91C1C',
          cancelled: '#475569',
          expired: '#64748B',
          suspended: '#334155'
        };
        brkEl.innerHTML = brk.map(function (b) {
          const pct = Math.round((Number(b.count || 0) / totalSch) * 100);
          return '<div class="bar-row">' +
            '<div class="bar-row-hd"><span>' + esc(b.label) + '</span><span>' + numFmt(b.count) + ' (' + pct + '%)</span></div>' +
            '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:' + (colorMap[b.key] || '#10243A') + ';"></div></div>' +
          '</div>';
        }).join('');
      }
    } catch (err) {
      toast(err.message, true);
    }
  }

  function renderKpiRow(containerId, cards) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = cards.map(function (c, i) {
      const clickable = Boolean(c.click);
      return '<button type="button" class="kpi-card' + (clickable ? '' : ' static') + '" data-kpi-idx="' + i + '">' +
        '<span class="kpi-label">' + esc(c.label) + '</span>' +
        '<span class="kpi-val">' + esc(c.val) + '</span>' +
        '<span class="kpi-meta">' + esc(c.meta || '') + '</span>' +
      '</button>';
    }).join('');
    el.querySelectorAll('.kpi-card').forEach(function (btn) {
      const c = cards[Number(btn.getAttribute('data-kpi-idx'))];
      if (c && c.click) {
        btn.addEventListener('click', function () { switchSection(c.click.sec, c.click); });
      }
    });
  }

  // =========================================================================
  // 2. SCHOOLS MANAGEMENT & DEEP SCHOOL PROFILE INSPECTOR
  // =========================================================================
  async function loadSchools() {
    try {
      const qs = new URLSearchParams({
        filter: state.schoolsFilter,
        search: state.schoolsSearch,
        sort: state.schoolsSort,
        page: String(state.schoolsPage),
        pageSize: '20'
      });
      const data = await api('/api/super-admin/schools?' + qs.toString());
      const rows = data.schools || [];
      const dupNotice = document.getElementById('sch-dup-notice');
      const dups = data.possibleDuplicateNames || [];
      if (dupNotice) {
        if (dups.length > 0) {
          dupNotice.style.display = 'block';
          dupNotice.innerHTML = '<strong>Possible Duplicate School Names Flagged for Review:</strong> ' +
            dups.map(function (d) { return esc(d.name) + ' (' + d.count + ' distinct IDs)'; }).join(', ') +
            '. Schools are always distinguished by unique school ID — inspect before merging or suspending.';
        } else {
          dupNotice.style.display = 'none';
        }
      }
      const tbody = document.getElementById('sch-tbody');
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No schools registered yet (or none match the current filter).</td></tr>';
      } else {
        tbody.innerHTML = rows.map(function (s) {
          const dupBadge = s.hasDuplicateName ? ' <span class="pill pill-amber">Shared Name</span>' : '';
          return '<tr>' +
            '<td><strong>' + esc(s.name) + '</strong>' + dupBadge + '<div style="font-size:11.5px;color:var(--tg-ink-muted);">' + esc(s.county) + ' • ID: <code>' + esc(s.id) + '</code> • Reg ' + esc(s.registeredAtEat) + '</div></td>' +
            '<td>' + esc(s.headteacherName || '—') + '<div style="font-size:11.5px;color:var(--tg-ink-muted);">' + esc(s.headteacherEmail || s.headteacherUsername || '') + '</div></td>' +
            '<td class="num">' + numFmt(s.teachersCount) + ' T / ' + numFmt(s.studentsCount) + ' S<div style="font-size:11.5px;font-weight:500;color:var(--tg-ink-muted);">Cap: ' + numFmt(s.purchasedCapacity) + '</div></td>' +
            '<td class="num">' + numFmt(s.classroomsCount) + ' cls / ' + numFmt(s.streamsCount) + ' str</td>' +
            '<td><strong>' + esc(s.packageName) + '</strong><div style="font-size:11.5px;color:var(--tg-ink-muted);">' + esc(s.priceFormatted) + '</div></td>' +
            '<td style="font-size:12px;">' + esc(s.trialExpiresAtEat || '—') + '</td>' +
            '<td class="num">' + esc(s.totalPaidFormatted) + '<div style="font-size:11px;font-weight:500;color:var(--tg-ink-muted);">' + esc(s.outstandingStatus) + '</div></td>' +
            '<td>' + statusPill(s.lifecycleStatus, s.lifecycleLabel) + '</td>' +
            '<td><button class="btn btn-sm" type="button" data-open-school="' + esc(s.id) + '">Inspect</button></td>' +
          '</tr>';
        }).join('');
        tbody.querySelectorAll('[data-open-school]').forEach(function (b) {
          b.addEventListener('click', function () { openSchoolProfile(b.getAttribute('data-open-school')); });
        });
      }
      renderPager('sch-pager', data.pagination, function (p) { state.schoolsPage = p; loadSchools(); });
    } catch (err) {
      toast(err.message, true);
    }
  }

  async function openSchoolProfile(schoolId) {
    try {
      const data = await api('/api/super-admin/schools/' + encodeURIComponent(schoolId));
      const sch = data.summary.school;
      const sub = data.summary.subscription;
      const cap = data.summary.capacity || {};
      const fu = data.featureUsage || {};
      const isSuspended = sub.lifecycleStatus === 'suspended';

      let html = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px;">' +
        '<div><div style="font-size:13px;color:var(--tg-ink-muted);">' + esc(sch.county || 'Kenya') + ' • KNEC/MoE: ' + esc(sch.knecCode || 'Not specified') + '</div>' +
        '<div style="font-size:13px;margin-top:4px;">Head Teacher: <strong>' + esc(sch.headteacherName) + '</strong> (' + esc(sch.headteacherEmail || sch.headteacherUsername) + ')</div></div>' +
        '<div>' + statusPill(sub.lifecycleStatus, sub.lifecycleLabel) + '</div>' +
      '</div>';

      html += '<div class="kpi-grid" style="margin-bottom:14px;">' +
        '<div class="kpi-card static"><span class="kpi-label">Package</span><span class="kpi-val" style="font-size:18px;">' + esc(sub.packageName) + '</span><span class="kpi-meta">' + esc(sub.priceFormatted) + '</span></div>' +
        '<div class="kpi-card static"><span class="kpi-label">Student Places</span><span class="kpi-val" style="font-size:18px;">' + numFmt(cap.connectedStudents) + ' / ' + numFmt(sch.purchasedCapacity) + '</span><span class="kpi-meta">' + numFmt(cap.remainingPlaces) + ' remaining</span></div>' +
        '<div class="kpi-card static"><span class="kpi-label">Teachers / Classes</span><span class="kpi-val" style="font-size:18px;">' + numFmt(cap.connectedTeachers) + ' T • ' + numFmt((data.classes || []).length) + ' C</span><span class="kpi-meta">' + numFmt((data.streams || []).length) + ' active streams</span></div>' +
        '<div class="kpi-card static"><span class="kpi-label">Academic Output</span><span class="kpi-val" style="font-size:18px;">' + numFmt(fu.exams) + ' Exams</span><span class="kpi-meta">' + numFmt(fu.reportCards) + ' reports • ' + numFmt(fu.lessonPlans) + ' plans</span></div>' +
      '</div>';

      html += '<div style="margin-bottom:14px;font-size:12.5px;color:var(--tg-ink-soft);background:#F8FAFC;border:1px solid var(--tg-border);border-radius:10px;padding:10px 13px;">' +
        '<strong>Trial Window:</strong> ' + esc(sub.trialStartedAtEat || '—') + ' &rarr; ' + esc(sub.trialExpiresAtEat || '—') +
        (sub.currentPeriodEndEat ? '<br/><strong>Paid Period Ends:</strong> ' + esc(sub.currentPeriodEndEat) : '') +
      '</div>';

      // Payment history
      const pays = data.payments || [];
      html += '<h4 style="margin:12px 0 6px;font-size:13px;color:var(--tg-navy);">School Payment History (' + pays.length + ')</h4>';
      if (!pays.length) {
        html += '<div style="font-size:12.5px;color:var(--tg-ink-muted);margin-bottom:12px;">No payment submissions recorded for this school yet.</div>';
      } else {
        html += '<div class="table-wrap" style="margin-bottom:12px;"><table><thead><tr><th>Ref</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>' +
          pays.map(function (p) {
            return '<tr><td><strong>' + esc(p.transactionReference) + '</strong></td><td class="num">' + esc(p.amountPaidFormatted) + '</td><td>' + esc(p.paymentDate) + '</td><td>' + statusPill(p.status, p.status) + '</td></tr>';
          }).join('') +
        '</tbody></table></div>';
      }

      // Teachers list
      const teachers = data.teachers || [];
      html += '<h4 style="margin:12px 0 6px;font-size:13px;color:var(--tg-navy);">Connected Teachers (' + teachers.length + ')</h4>';
      if (!teachers.length) {
        html += '<div style="font-size:12.5px;color:var(--tg-ink-muted);margin-bottom:12px;">No teachers connected yet.</div>';
      } else {
        html += '<div class="table-wrap" style="margin-bottom:14px;"><table><thead><tr><th>Name</th><th>Subject / Grade</th><th>Status</th></tr></thead><tbody>' +
          teachers.slice(0, 15).map(function (t) {
            return '<tr><td>' + esc(t.name || t.username) + '</td><td>' + esc((t.subject || '—') + ' • ' + (t.grade || '—')) + '</td><td>' + statusPill(t.status, t.status) + '</td></tr>';
          }).join('') +
        '</tbody></table></div>';
      }

      // Controlled Administrative Action
      html += '<div style="border-top:1px solid var(--tg-border);padding-top:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '<span style="font-size:12px;color:var(--tg-ink-muted);">All administrative school actions are permanently recorded in the audit log.</span>' +
        '<button type="button" id="mdl-school-status-btn" class="btn btn-sm ' + (isSuspended ? 'btn-teal' : 'btn-danger') + '">' +
          (isSuspended ? 'Reactivate School' : 'Suspend School') +
        '</button>' +
      '</div>';

      openModal(sch.name + ' — School Profile', html, false);

      document.getElementById('mdl-school-status-btn').addEventListener('click', function () {
        const nextSt = isSuspended ? 'trial_active' : 'suspended';
        openConfirmActionModal({
          title: isSuspended ? 'Confirm School Reactivation' : 'Confirm School Suspension',
          summary: (isSuspended ? 'Reactivate ' : 'Suspend ') + sch.name + '?',
          requireReason: !isSuspended,
          confirmLabel: isSuspended ? 'Reactivate School' : 'Suspend School',
          danger: !isSuspended,
          onConfirm: async function (reason) {
            await api('/api/super-admin/schools/' + encodeURIComponent(schoolId) + '/status', {
              method: 'POST',
              body: { status: nextSt, reason: reason, confirmed: true }
            });
            toast('School status updated successfully.');
            closeModal();
            loadSchools();
          }
        });
      });
    } catch (err) {
      toast(err.message, true);
    }
  }

  // =========================================================================
  // 3. USER MANAGEMENT (5 ROLE TABS + PROFILE + AUDITED SUSPEND/REACTIVATE)
  // =========================================================================
  async function loadUsers() {
    try {
      const qs = new URLSearchParams({
        role: state.usersRole,
        status: state.usersStatus,
        search: state.usersSearch,
        page: String(state.usersPage),
        pageSize: '25'
      });
      const data = await api('/api/super-admin/users?' + qs.toString());
      const rows = data.users || [];
      const tbody = document.getElementById('usr-tbody');
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No users match this filter.</td></tr>';
      } else {
        tbody.innerHTML = rows.map(function (u) {
          return '<tr>' +
            '<td><strong>' + esc(u.displayName) + '</strong><div style="font-size:11.5px;color:var(--tg-ink-muted);">@' + esc(u.username) + ' • ' + esc(u.email) + '</div></td>' +
            '<td>' + statusPill('info', u.roleLabel || u.role) + '</td>' +
            '<td>' + esc(u.schoolName || '—') + '<div style="font-size:11.5px;color:var(--tg-ink-muted);">' + esc(u.classroomOrGrade || '') + '</div></td>' +
            '<td style="font-size:12px;">' + esc(u.registeredAtEat || '—') + '</td>' +
            '<td style="font-size:12px;">' + esc(u.lastActiveEat || '—') + '</td>' +
            '<td>' + statusPill(u.accountStatus, u.accountStatus) + '</td>' +
            '<td><button class="btn btn-sm" type="button" data-open-user="' + esc(u.username) + '">Inspect</button></td>' +
          '</tr>';
        }).join('');
        tbody.querySelectorAll('[data-open-user]').forEach(function (b) {
          b.addEventListener('click', function () { openUserProfile(b.getAttribute('data-open-user')); });
        });
      }
      renderPager('usr-pager', data.pagination, function (p) { state.usersPage = p; loadUsers(); });
    } catch (err) {
      toast(err.message, true);
    }
  }

  async function openUserProfile(username) {
    try {
      const data = await api('/api/super-admin/users/' + encodeURIComponent(username));
      const u = data.user;
      const isSusp = u.accountStatus === 'suspended';

      let html = '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">' +
        '<div><strong style="font-size:16px;color:var(--tg-navy);">' + esc(u.displayName) + '</strong><div style="font-size:12.5px;color:var(--tg-ink-muted);">@' + esc(u.username) + ' • ' + esc(u.email) + '</div></div>' +
        '<div>' + statusPill(u.accountStatus, u.accountStatus) + '</div>' +
      '</div>';

      html += '<div class="grid-2" style="margin-bottom:14px;font-size:13px;">' +
        '<div><strong>Role:</strong> ' + esc(u.role) + '<br/><strong>School:</strong> ' + esc(u.schoolName) + '<br/><strong>Grade / Subject:</strong> ' + esc(u.grade + ' / ' + u.primarySubject) + '</div>' +
        '<div><strong>Registered:</strong> ' + esc(u.registeredAtEat) + '<br/><strong>Last Active:</strong> ' + esc(u.lastActiveEat) + '<br/><strong>Email Verified:</strong> ' + (u.emailVerified ? 'Yes' : 'No') + '</div>' +
      '</div>';

      if (u.suspendedReason) {
        html += '<div class="notice warn"><strong>Suspension Reason:</strong> ' + esc(u.suspendedReason) + '</div>';
      }

      const evs = data.auditEvents || [];
      html += '<h4 style="margin:10px 0 6px;font-size:13px;color:var(--tg-navy);">Administrative Audit History (' + evs.length + ')</h4>';
      if (!evs.length) {
        html += '<div style="font-size:12.5px;color:var(--tg-ink-muted);margin-bottom:14px;">No administrative modifications recorded for this account.</div>';
      } else {
        html += '<div class="table-wrap" style="margin-bottom:14px;"><table><thead><tr><th>Time (EAT)</th><th>Action</th><th>Actor</th></tr></thead><tbody>' +
          evs.map(function (e) {
            return '<tr><td style="font-size:12px;">' + esc(e.createdAtEat) + '</td><td><code>' + esc(e.action) + '</code></td><td>' + esc(e.actor) + '</td></tr>';
          }).join('') +
        '</tbody></table></div>';
      }

      html += '<div style="border-top:1px solid var(--tg-border);padding-top:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '<span style="font-size:12px;color:var(--tg-ink-muted);">Suspending immediately revokes active user sessions.</span>' +
        '<button type="button" id="mdl-user-status-btn" class="btn btn-sm ' + (isSusp ? 'btn-teal' : 'btn-danger') + '">' +
          (isSusp ? 'Reactivate Account' : 'Suspend Account') +
        '</button>' +
      '</div>';

      openModal('User Profile — @' + u.username, html, false);

      document.getElementById('mdl-user-status-btn').addEventListener('click', function () {
        const act = isSusp ? 'reactivate' : 'suspend';
        openConfirmActionModal({
          title: isSusp ? 'Reactivate User Account' : 'Suspend User Account',
          summary: (isSusp ? 'Restore access for ' : 'Immediately suspend & revoke sessions for ') + u.displayName + ' (@' + u.username + ')?',
          requireReason: !isSusp,
          confirmLabel: isSusp ? 'Reactivate Account' : 'Suspend Account',
          danger: !isSusp,
          onConfirm: async function (reason) {
            await api('/api/super-admin/users/' + encodeURIComponent(u.username) + '/status', {
              method: 'POST',
              body: { action: act, reason: reason, confirmed: true }
            });
            toast('User account ' + (isSusp ? 'reactivated' : 'suspended') + '.');
            closeModal();
            loadUsers();
          }
        });
      });
    } catch (err) {
      toast(err.message, true);
    }
  }

  // =========================================================================
  // 4. FINANCIAL CONTROL CENTRE + POCHI LA BIASHARA VERIFICATION QUEUE
  // =========================================================================
  async function loadFinance() {
    try {
      const qs = new URLSearchParams();
      if (state.finFrom) qs.set('from', state.finFrom);
      if (state.finTo) qs.set('to', state.finTo);
      const exportBtn = document.getElementById('fin-export-csv-btn');
      if (exportBtn) exportBtn.href = '/api/super-admin/finance/export' + (qs.toString() ? '?' + qs.toString() : '');

      const payQs = new URLSearchParams();
      if (state.payStatus === 'flagged') payQs.set('flaggedOnly', 'true');
      else if (state.payStatus) payQs.set('status', state.payStatus);
      if (state.payAccountType) payQs.set('accountType', state.payAccountType);
      if (state.paySearch) payQs.set('search', state.paySearch);

      const [fin, payData] = await Promise.all([
        api('/api/super-admin/finance' + (qs.toString() ? '?' + qs.toString() : '')),
        api('/api/super-admin/manual-payments' + (payQs.toString() ? '?' + payQs.toString() : ''))
      ]);

      const kes = fin.kes || {};
      const usd = fin.usd || {};
      const rec = fin.reconciliation || {};
      const recBanner = document.getElementById('fin-reconcile-banner');
      if (recBanner) {
        recBanner.style.display = 'block';
        recBanner.className = rec.allChecksPassed ? 'notice' : 'notice warn';
        recBanner.innerHTML = '<strong>Financial Reconciliation (' + (rec.allChecksPassed ? 'Verified OK' : 'Review Required') + '):</strong> ' +
          'Ledger matches approved transactions minus refunds (' + (rec.kesLedgerReconciled ? 'PASS' : 'FAIL') + ') &bull; ' +
          'School totals match centre (' + (rec.schoolBreakdownReconciled ? 'PASS' : 'FAIL') + ') &bull; ' +
          'Unverified paid schools: <strong>' + numFmt(rec.paidSchoolsWithoutPayment) + '</strong> &bull; ' +
          'Duplicate approved refs: <strong>' + numFmt(rec.duplicateApprovedReferences) + '</strong>.';
      }

      renderKpiRow('fin-kes-kpis', [
        { label: 'Confirmed Revenue (KSh)', val: kes.confirmedRevenueFormatted || 'KSh 0', meta: numFmt(kes.confirmedCount) + ' approved payments minus refunds' },
        { label: 'Today / This Week', val: kes.todayFormatted || 'KSh 0', meta: 'Week: ' + (kes.thisWeekFormatted || 'KSh 0') },
        { label: 'This Month / Year', val: kes.thisMonthFormatted || 'KSh 0', meta: 'Year: ' + (kes.thisYearFormatted || 'KSh 0') },
        { label: 'Pending Verification', val: kes.pendingAmountFormatted || 'KSh 0', meta: numFmt(kes.pendingCount) + ' awaiting review (NOT revenue)' },
        { label: 'Rejected / Refunded', val: kes.refundedFormatted || 'KSh 0', meta: numFmt(kes.failedRejectedCount) + ' rejected submissions' },
        { label: 'Recorded Expenses', val: kes.recordedExpensesFormatted || 'KSh 0', meta: 'Est. costs: ' + (kes.estimatedCostsFormatted || 'KSh 0') },
        { label: 'Net Profit (KES)', val: kes.netProfitComplete ? kes.netProfitFormatted : 'Incomplete', meta: kes.netProfitComplete ? 'Confirmed minus recorded expenses' : 'Incomplete — expense records required.' }
      ]);

      renderKpiRow('fin-usd-kpis', [
        { label: 'Confirmed Revenue (USD)', val: usd.confirmedRevenueFormatted || '$0.00', meta: numFmt(usd.confirmedCount) + ' verified learner transactions' },
        { label: 'Pending / Failed (USD)', val: numFmt(usd.pendingCount) + ' / ' + numFmt(usd.failedCount), meta: 'Strict USD separation' },
        { label: 'Refunded (USD)', val: usd.refundedFormatted || '$0.00', meta: 'Subtracted from USD revenue' },
        { label: 'Recorded Expenses (USD)', val: usd.recordedExpensesFormatted || '$0.00', meta: 'Est. costs: ' + (usd.estimatedCostsFormatted || '$0.00') },
        { label: 'Net Profit (USD)', val: usd.netProfitComplete ? usd.netProfitFormatted : 'Incomplete', meta: usd.netProfitComplete ? 'Confirmed minus recorded USD expenses' : 'Incomplete — expense records required.' }
      ]);

      // Monthly KES chart
      renderSvgBarChart('fin-monthly-chart', (fin.monthlySeries || []).map(function (m) {
        return { label: m.label, value: m.confirmedKsh, tooltip: m.label + ': KSh ' + numFmt(m.confirmedKsh) };
      }), {
        color: '#10243A',
        aria: 'Monthly confirmed school revenue in KSh',
        emptyTitle: 'No confirmed revenue yet',
        emptyMessage: 'Verified Pochi La Biashara school payments will appear here by month once approved.'
      });

      // Revenue by school
      const bySch = fin.revenueBySchool || [];
      const schChartEl = document.getElementById('fin-school-chart');
      if (!bySch.length) {
        schChartEl.innerHTML = '<div class="empty-state">No approved school revenue yet. Verify a Pochi La Biashara payment below to see confirmed revenue by school.</div>';
      } else {
        const topMax = Math.max(1, bySch[0].amountKsh);
        schChartEl.innerHTML = bySch.slice(0, 8).map(function (s) {
          const pct = Math.round((s.amountKsh / topMax) * 100);
          return '<div class="bar-row"><div class="bar-row-hd"><span>' + esc(s.schoolName) + '</span><span>' + esc(s.amountFormatted) + ' (' + s.paymentsCount + ')</span></div><div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;"></div></div></div>';
        }).join('');
      }

      // Unified Manual Payment Verification Queue (Head Teachers + Independent Learners)
      const qStats = payData.stats || {};
      const statsEl = document.getElementById('pay-queue-stats');
      if (statsEl) {
        statsEl.innerHTML =
          '<span class="pill warn">Pending: ' + numFmt(qStats.pendingCount || 0) + '</span>' +
          '<span class="pill warn">Under Review: ' + numFmt(qStats.underReviewCount || 0) + '</span>' +
          '<span class="pill ok">Approved: ' + numFmt(qStats.approvedCount || 0) + '</span>' +
          '<span class="pill bad">Rejected: ' + numFmt(qStats.rejectedCount || 0) + '</span>' +
          '<span class="pill ' + ((qStats.flaggedCount || 0) > 0 ? 'bad' : 'muted') + '">Flagged / Duplicates: ' + numFmt(qStats.flaggedCount || 0) + '</span>';
      }

      const pays = payData.payments || [];
      window._unifiedPayById = {};
      pays.forEach(function (item) { window._unifiedPayById[item.id] = item; });
      const ptbody = document.getElementById('pay-tbody');
      if (!pays.length) {
        ptbody.innerHTML = '<tr><td colspan="7" class="empty-state">No manual payment submissions match this filter.</td></tr>';
      } else {
        ptbody.innerHTML = pays.map(function (p) {
          const flagsHtml = (p.flags || []).length
            ? '<div style="margin-top:4px;display:flex;gap:4px;flex-wrap:wrap;">' + p.flags.map(function (f) {
                return '<span class="pill bad" style="font-size:10px;padding:2px 6px;">' + esc(f.replace(/_/g, ' ')) + '</span>';
              }).join('') + '</div>'
            : '';
          const receiptHtml = p.hasReceipt
            ? '<button class="btn btn-sm" type="button" data-pay-receipt="' + esc(p.id) + '" style="margin-bottom:3px;">View Receipt</button>'
            : '<span style="font-size:11px;color:var(--tg-ink-muted);">No receipt file</span>';
          const canDecide = p.status === 'pending_verification' || p.status === 'under_review';
          const actions = '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
            (canDecide ? '<button class="btn btn-sm btn-teal" type="button" data-upay-approve="' + esc(p.id) + '">Approve</button>' : '') +
            (p.status === 'pending_verification' ? '<button class="btn btn-sm" type="button" data-upay-review="' + esc(p.id) + '">Under Review</button>' : '') +
            (canDecide ? '<button class="btn btn-sm btn-danger" type="button" data-upay-reject="' + esc(p.id) + '">Reject</button>' : '') +
            '<button class="btn btn-sm" type="button" data-upay-audit="' + esc(p.id) + '">Audit</button>' +
          '</div>';
          return '<tr>' +
            '<td><strong>' + esc(p.customerName) + '</strong><div style="font-size:11px;color:var(--tg-ink-muted);">' + esc(p.customerEmail || p.customerUsername) + ' &bull; ' + esc(p.planName) + '</div></td>' +
            '<td>' + statusPill(p.accountType === 'headteacher' ? 'info' : 'ok', p.accountType === 'headteacher' ? 'Head Teacher' : 'Independent') + '</td>' +
            '<td><code>' + esc(p.transactionReference) + '</code>' + flagsHtml + '</td>' +
            '<td class="num"><strong>' + esc(p.submittedAmountFormatted) + '</strong><div style="font-size:11px;color:var(--tg-ink-muted);">Expected: ' + esc(p.expectedAmountFormatted) + '</div></td>' +
            '<td>' + receiptHtml + '<div style="font-size:11px;color:var(--tg-ink-muted);">' + esc(p.payerName || '—') + ' &bull; ' + esc(p.paymentDate || '') + '</div></td>' +
            '<td>' + statusPill(p.status, String(p.status || '').replace(/_/g, ' ')) +
              (p.rejectionReason ? '<div style="font-size:11px;color:#B91C1C;margin-top:3px;">' + esc(p.rejectionReason) + '</div>' : '') +
              (p.reviewNote && p.status !== 'rejected' ? '<div style="font-size:11px;color:var(--tg-ink-muted);margin-top:3px;">' + esc(p.reviewNote) + '</div>' : '') +
            '</td>' +
            '<td>' + actions + '</td>' +
          '</tr>';
        }).join('');

        // View Private Receipt Modal
        ptbody.querySelectorAll('[data-pay-receipt]').forEach(function (b) {
          b.addEventListener('click', function () {
            const p = window._unifiedPayById[b.getAttribute('data-pay-receipt')];
            if (!p) return;
            const url = '/api/super-admin/manual-payments/' + encodeURIComponent(p.id) + '/receipt';
            const isPdf = String(p.receiptMimeType || '').includes('pdf');
            const previewHtml = isPdf
              ? '<iframe src="' + esc(url) + '" style="width:100%;height:520px;border:1px solid var(--tg-border);border-radius:10px;"></iframe>'
              : '<img src="' + esc(url) + '" alt="Payment Receipt" style="max-width:100%;max-height:520px;border-radius:10px;border:1px solid var(--tg-border);display:block;margin:0 auto;" />';
            openModal('Private Receipt — ' + p.transactionReference,
              '<div style="font-size:12.5px;margin-bottom:12px;"><strong>Customer:</strong> ' + esc(p.customerName) + ' &bull; <strong>File:</strong> ' + esc(p.receiptFilename || 'receipt') + '</div>' +
              previewHtml +
              '<div style="margin-top:12px;text-align:right;"><a class="btn btn-sm btn-primary" href="' + esc(url) + '" target="_blank" rel="noopener">Open Full Receipt</a></div>',
              false
            );
          });
        });

        // Mandatory 8-Field Verification Confirmation Modal before Atomic Approval
        ptbody.querySelectorAll('[data-upay-approve]').forEach(function (b) {
          b.addEventListener('click', function () {
            const p = window._unifiedPayById[b.getAttribute('data-upay-approve')];
            if (!p) return;
            const isMismatch = (p.flags || []).includes('AMOUNT_MISMATCH');
            const html =
              '<div class="notice ' + (p.isFlagged ? 'warn' : '') + '"><strong>Verify Against Pochi La Biashara (0721142125 — COLLINS MALABA) Before Approving:</strong> Confirm all 8 fields below match the real received payment.</div>' +
              '<div class="table-wrap" style="margin-bottom:14px;"><table><tbody>' +
                '<tr><td><strong>1. Customer Name</strong></td><td>' + esc(p.customerName) + ' (@' + esc(p.customerUsername) + ')</td></tr>' +
                '<tr><td><strong>2. Customer Email</strong></td><td>' + esc(p.customerEmail || '—') + '</td></tr>' +
                '<tr><td><strong>3. Account Type</strong></td><td>' + esc(p.accountTypeLabel) + '</td></tr>' +
                '<tr><td><strong>4. Subscription Plan</strong></td><td>' + esc(p.planName) + '</td></tr>' +
                '<tr><td><strong>5. Expected Amount</strong></td><td><strong>' + esc(p.expectedAmountFormatted) + '</strong></td></tr>' +
                '<tr><td><strong>6. Submitted Amount</strong></td><td>' + esc(p.submittedAmountFormatted) + (isMismatch ? ' <span class="pill bad">MISMATCH</span>' : '') + '</td></tr>' +
                '<tr><td><strong>7. Transaction Reference</strong></td><td><code>' + esc(p.transactionReference) + '</code></td></tr>' +
                '<tr><td><strong>8. Payer &amp; Date</strong></td><td>' + esc(p.payerName || '—') + ' &bull; ' + esc(p.paymentDate || '') + '</td></tr>' +
              '</tbody></table></div>' +
              '<form id="sa-approve-unified-form">' +
                '<div class="form-field"><label>Verified Amount Actually Received (' + esc(p.currency) + ')</label>' +
                  '<input class="input" type="number" step="' + (p.currency === 'USD' ? '0.01' : '1') + '" name="verifiedAmount" required value="' + esc(String(p.expectedAmount)) + '" /></div>' +
                '<div class="form-field"><label>Verification Note (optional)</label><textarea class="textarea" name="notes" rows="2" placeholder="Confirmed in Pochi La Biashara statement"></textarea></div>' +
                (isMismatch ? '<div class="form-field"><label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" name="overrideMismatch" /> Override amount mismatch flag after manual reconciliation</label></div>' : '') +
                '<div class="form-field"><label style="display:flex;align-items:center;gap:8px;color:var(--tg-navy);"><input type="checkbox" name="confirmed" required /> I confirm this payment is genuine and authorise immediate account activation + confirmation email.</label></div>' +
                '<div style="display:flex;justify-content:flex-end;gap:8px;"><button type="button" class="btn btn-sm" id="sa-appr-cancel">Cancel</button><button type="submit" class="btn btn-sm btn-teal">Approve &amp; Activate Account</button></div>' +
              '</form>';
            openModal('Confirm Manual Payment Approval', html, false);
            document.getElementById('sa-appr-cancel').addEventListener('click', closeModal);
            document.getElementById('sa-approve-unified-form').addEventListener('submit', async function (ev) {
              ev.preventDefault();
              const fd = new FormData(ev.target);
              try {
                const resp = await api('/api/super-admin/manual-payments/' + encodeURIComponent(p.id) + '/approve', {
                  method: 'POST',
                  body: {
                    confirmed: fd.get('confirmed') === 'on',
                    verifiedAmount: Number(fd.get('verifiedAmount')),
                    notes: String(fd.get('notes') || '').trim(),
                    overrideMismatch: fd.get('overrideMismatch') === 'on'
                  }
                });
                const emailNote = resp.emailDispatch?.sent ? ' Confirmation email delivered.' : (resp.emailDispatch?.retryScheduled ? ' Email queued for retry.' : '');
                toast('Payment approved & account activated.' + emailNote);
                closeModal();
                loadFinance();
                refreshNotificationBadge();
              } catch (err) { toast(err.message, true); }
            });
          });
        });

        // Mark Under Review Modal
        ptbody.querySelectorAll('[data-upay-review]').forEach(function (b) {
          b.addEventListener('click', function () {
            const p = window._unifiedPayById[b.getAttribute('data-upay-review')];
            if (!p) return;
            openConfirmActionModal({
              title: 'Mark Payment Under Review',
              summary: 'Place ' + p.customerName + ' (ref ' + p.transactionReference + ') Under Review while awaiting delayed settlement or reconciliation?',
              requireReason: true,
              reasonLabel: 'Review note (visible to audit trail & customer notice)',
              confirmLabel: 'Mark Under Review',
              danger: false,
              onConfirm: async function (note) {
                await api('/api/super-admin/manual-payments/' + encodeURIComponent(p.id) + '/under-review', {
                  method: 'POST',
                  body: { note: note }
                });
                toast('Payment marked Under Review.');
                closeModal();
                loadFinance();
              }
            });
          });
        });

        // Reject Modal
        ptbody.querySelectorAll('[data-upay-reject]').forEach(function (b) {
          b.addEventListener('click', function () {
            const p = window._unifiedPayById[b.getAttribute('data-upay-reject')];
            if (!p) return;
            openConfirmActionModal({
              title: 'Reject Payment Submission',
              summary: 'Reject ref ' + p.transactionReference + ' for ' + p.customerName + '? The account will remain restricted and the customer will receive your rejection reason.',
              requireReason: true,
              reasonLabel: 'Rejection reason (required)',
              confirmLabel: 'Reject Payment',
              danger: true,
              onConfirm: async function (reason) {
                await api('/api/super-admin/manual-payments/' + encodeURIComponent(p.id) + '/reject', {
                  method: 'POST',
                  body: { reason: reason }
                });
                toast('Payment rejected & customer notified.');
                closeModal();
                loadFinance();
                refreshNotificationBadge();
              }
            });
          });
        });

        // Per-Payment Immutable Audit Trail Modal
        ptbody.querySelectorAll('[data-upay-audit]').forEach(function (b) {
          b.addEventListener('click', async function () {
            const pid = b.getAttribute('data-upay-audit');
            try {
              const res = await api('/api/super-admin/manual-payments/' + encodeURIComponent(pid) + '/audit');
              const evs = res.events || [];
              const html = evs.length
                ? '<div class="table-wrap"><table><thead><tr><th>Time (EAT)</th><th>Action</th><th>Actor</th><th>Transition</th><th>Notes / Details</th></tr></thead><tbody>' +
                    evs.map(function (e) {
                      return '<tr><td style="font-size:11.5px;">' + esc(e.createdAtEat) + '</td><td><code>' + esc(e.action) + '</code></td><td>' + esc(e.actorUsername) + ' <span style="font-size:10.5px;color:var(--tg-ink-muted);">(' + esc(e.actorRole) + ')</span></td><td style="font-size:11.5px;">' + esc((e.previousStatus || '—') + ' -> ' + (e.newStatus || '—')) + '</td><td style="font-size:11.5px;">' + esc(e.notes || '') + '</td></tr>';
                    }).join('') +
                  '</tbody></table></div>'
                : '<div class="empty-state">No audit trail events recorded for this payment.</div>';
              openModal('Immutable Payment Audit Trail — ' + pid, html, false);
            } catch (err) { toast(err.message, true); }
          });
        });
      }

      // Expenses & Refunds lists
      const expEl = document.getElementById('fin-expenses-list');
      const exps = fin.expenses || [];
      expEl.innerHTML = exps.length
        ? '<div class="table-wrap"><table><thead><tr><th>Title</th><th>Type</th><th>Amount</th><th>Date</th></tr></thead><tbody>' +
            exps.slice(0, 15).map(function (e) {
              const amt = e.currency === 'KES' ? ('KSh ' + numFmt(e.amount)) : ('$' + Number(e.amount).toFixed(2));
              return '<tr><td><strong>' + esc(e.title) + '</strong><div style="font-size:11px;color:var(--tg-ink-muted);">' + esc(e.category) + '</div></td><td>' + statusPill(e.expense_type === 'recorded' ? 'info' : 'warning', e.expense_type) + '</td><td class="num">' + esc(amt) + '</td><td>' + esc(e.expense_date) + '</td></tr>';
            }).join('') +
          '</tbody></table></div>'
        : '<div class="empty-state">No expenses recorded yet. Net Profit remains marked Incomplete until verified operating expenses are logged.</div>';

      const refEl = document.getElementById('fin-refunds-list');
      const refs = fin.refunds || [];
      refEl.innerHTML = refs.length
        ? '<div class="table-wrap"><table><thead><tr><th>School / Ref</th><th>Amount</th><th>Reason</th></tr></thead><tbody>' +
            refs.slice(0, 15).map(function (r) {
              const amt = r.currency === 'KES' ? ('KSh ' + numFmt(r.amount)) : ('$' + Number(r.amount).toFixed(2));
              return '<tr><td><strong>' + esc(r.school_name || r.payment_id || 'Platform') + '</strong></td><td class="num">' + esc(amt) + '</td><td style="font-size:12px;">' + esc(r.reason) + '</td></tr>';
            }).join('') +
          '</tbody></table></div>'
        : '<div class="empty-state">No refunds recorded.</div>';
    } catch (err) {
      toast(err.message, true);
    }
  }

  function openExpenseModal() {
    openModal('Record Operating Expense',
      '<form id="sa-exp-form">' +
        '<div class="form-field"><label>Expense Title</label><input class="input" name="title" required placeholder="e.g. Cloud Server Hosting" /></div>' +
        '<div class="grid-2">' +
          '<div class="form-field"><label>Category</label><input class="input" name="category" value="Infrastructure" /></div>' +
          '<div class="form-field"><label>Type</label><select class="select" name="expenseType"><option value="recorded">Recorded (Verified Expense)</option><option value="estimated">Estimated Operating Cost</option></select></div>' +
        '</div>' +
        '<div class="grid-3">' +
          '<div class="form-field"><label>Currency</label><select class="select" name="currency"><option value="KES">KES (KSh)</option><option value="USD">USD ($)</option></select></div>' +
          '<div class="form-field"><label>Amount</label><input class="input" name="amount" type="number" step="0.01" min="1" required /></div>' +
          '<div class="form-field"><label>Date</label><input class="input" name="expenseDate" type="date" value="' + new Date().toISOString().slice(0, 10) + '" required /></div>' +
        '</div>' +
        '<div class="form-field"><label>Notes</label><textarea class="textarea" name="notes" rows="2"></textarea></div>' +
        '<button class="btn btn-teal" type="submit">Save Expense</button>' +
      '</form>', true);

    document.getElementById('sa-exp-form').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      try {
        await api('/api/super-admin/finance/expenses', {
          method: 'POST',
          body: {
            title: fd.get('title'),
            category: fd.get('category'),
            expenseType: fd.get('expenseType'),
            currency: fd.get('currency'),
            amount: Number(fd.get('amount')),
            expenseDate: fd.get('expenseDate'),
            notes: fd.get('notes')
          }
        });
        toast('Expense recorded.');
        closeModal();
        loadFinance();
      } catch (err) { toast(err.message, true); }
    });
  }

  function openRefundModal() {
    openModal('Record Verified Refund',
      '<form id="sa-ref-form">' +
        '<div class="form-field"><label>Approved Payment ID (optional)</label><input class="input" name="paymentId" placeholder="Leave blank for general refund" /></div>' +
        '<div class="grid-2">' +
          '<div class="form-field"><label>Currency</label><select class="select" name="currency"><option value="KES">KES (KSh)</option><option value="USD">USD ($)</option></select></div>' +
          '<div class="form-field"><label>Refund Amount</label><input class="input" name="amount" type="number" step="0.01" min="1" required /></div>' +
        '</div>' +
        '<div class="form-field"><label>Refund Reason (required)</label><textarea class="textarea" name="reason" rows="2" required minlength="4"></textarea></div>' +
        '<button class="btn btn-danger" type="submit">Record Refund</button>' +
      '</form>', true);

    document.getElementById('sa-ref-form').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      try {
        await api('/api/super-admin/finance/refunds', {
          method: 'POST',
          body: {
            paymentId: fd.get('paymentId'),
            currency: fd.get('currency'),
            amount: Number(fd.get('amount')),
            reason: fd.get('reason')
          }
        });
        toast('Refund recorded and subtracted from confirmed revenue.');
        closeModal();
        loadFinance();
      } catch (err) { toast(err.message, true); }
    });
  }

  async function openBillingConfigModal() {
    try {
      const res = await api('/api/super-admin/billing-config');
      const cfg = res.config || {};
      const t = cfg.tierPrices || cfg.tierPricesKsh || { starter: 3600, growth: 6000, advanced: 8000, premium: 10000 };
      const periodDays = cfg.billingPeriodDays || cfg.billingDurationDays || 90;
      openModal('Central School Billing Configuration (KES)',
        '<form id="sa-bcfg-form">' +
          '<div class="notice"><strong>Payment Destination:</strong> Pochi La Biashara — 0721142125 (Collins Malaba)</div>' +
          '<div class="grid-2">' +
            '<div class="form-field"><label>Starter (1–399) KSh</label><input class="input" name="starter" type="number" min="100" value="' + esc(t.starter) + '" required /></div>' +
            '<div class="form-field"><label>Growth (400–799) KSh</label><input class="input" name="growth" type="number" min="100" value="' + esc(t.growth) + '" required /></div>' +
            '<div class="form-field"><label>Advanced (800–1,199) KSh</label><input class="input" name="advanced" type="number" min="100" value="' + esc(t.advanced) + '" required /></div>' +
            '<div class="form-field"><label>Premium (1,200+) KSh</label><input class="input" name="premium" type="number" min="100" value="' + esc(t.premium) + '" required /></div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="form-field"><label>Billing Period Label</label><input class="input" name="billingPeriodLabel" value="' + esc(cfg.billingPeriodLabel || 'Academic Term (90 Days)') + '" required /></div>' +
            '<div class="form-field"><label>Billing Duration (Days)</label><input class="input" name="billingPeriodDays" type="number" min="7" max="730" value="' + esc(periodDays) + '" required /></div>' +
          '</div>' +
          '<button class="btn btn-primary" type="submit">Update Central Pricing</button>' +
        '</form>', true);

      document.getElementById('sa-bcfg-form').addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        try {
          await api('/api/super-admin/billing-config', {
            method: 'PUT',
            body: {
              starterPriceKsh: Number(fd.get('starter')),
              growthPriceKsh: Number(fd.get('growth')),
              advancedPriceKsh: Number(fd.get('advanced')),
              premiumPriceKsh: Number(fd.get('premium')),
              billingPeriodLabel: fd.get('billingPeriodLabel'),
              billingPeriodDays: Number(fd.get('billingPeriodDays'))
            }
          });
          toast('Central billing configuration updated.');
          closeModal();
          loadFinance();
        } catch (err) { toast(err.message, true); }
      });
    } catch (err) { toast(err.message, true); }
  }

  // =========================================================================
  // 5. SUBSCRIPTIONS & TRIAL MONITORING
  // =========================================================================
  async function loadSubscriptions() {
    try {
      const data = await api('/api/super-admin/subscriptions');
      const m = data.metrics || {};
      const b = data.buckets || {};

      renderKpiRow('sub-kpis', [
        { label: 'Trial-to-Paid Conversion', val: (m.trialToPaidConversionPct || 0) + '%', meta: numFmt(m.everPaidSchools) + ' of ' + numFmt(m.totalSchools) + ' schools' },
        { label: 'Active Paying Schools', val: numFmt(m.activePayingSchools), meta: 'Verified paid term access' },
        { label: 'Active 3-Day Trials', val: numFmt((b.trialActive || []).length), meta: 'Evaluating Torch Grab' },
        { label: 'Expired Trials', val: numFmt((b.trialExpired || []).length), meta: numFmt((b.paymentPending || []).length) + ' awaiting payment review' },
        { label: 'Churn Rate', val: m.churnRatePct == null ? 'N/A (0 paid)' : (m.churnRatePct + '%'), meta: 'Previously paid now expired/suspended' }
      ]);

      document.getElementById('sub-mrr-note').innerHTML = '<strong>MRR / ARR Policy (' + esc(m.mrrStatus) + '):</strong> ' + esc(m.mrrNote) + '<br/><span style="font-size:12px;">Churn Definition: ' + esc(m.churnDefinition) + '</span>';

      renderSubBucket('sub-trials-list', b.trialActive || [], 'No schools currently on a 3-day free trial.');
      renderSubBucket('sub-expired-list', (b.trialExpired || []).concat(b.paymentPending || [], b.paymentRejected || []), 'No expired trials or pending payment verifications.');
      renderSubBucket('sub-paid-list', b.activePaid || [], 'No active paid school subscriptions yet.');
    } catch (err) {
      toast(err.message, true);
    }
  }

  function renderSubBucket(elId, list, emptyMsg) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!list.length) {
      el.innerHTML = '<div class="empty-state">' + esc(emptyMsg) + '</div>';
      return;
    }
    el.innerHTML = '<div class="table-wrap"><table><thead><tr><th>School</th><th>Package</th><th>Window / Status</th><th>Action</th></tr></thead><tbody>' +
      list.slice(0, 25).map(function (x) {
        return '<tr><td><strong>' + esc(x.schoolName) + '</strong><div style="font-size:11.5px;color:var(--tg-ink-muted);">' + esc(x.county) + ' • ' + esc(x.headteacherName) + '</div></td>' +
          '<td>' + esc(x.packageName) + ' (' + esc(x.priceFormatted) + ')</td>' +
          '<td>' + statusPill(x.lifecycleStatus, x.lifecycleLabel) + '<div style="font-size:11px;color:var(--tg-ink-muted);margin-top:3px;">' + esc(x.countdownLabel || x.trialExpiresAtEat || '') + '</div></td>' +
          '<td><button class="btn btn-sm" type="button" data-sub-school="' + esc(x.schoolId) + '">Inspect</button></td></tr>';
      }).join('') +
    '</tbody></table></div>';
    el.querySelectorAll('[data-sub-school]').forEach(function (btn) {
      btn.addEventListener('click', function () { openSchoolProfile(btn.getAttribute('data-sub-school')); });
    });
  }

  // =========================================================================
  // 6. LIVE PERSISTENT NOTIFICATION CENTRE
  // =========================================================================
  async function loadNotifications() {
    try {
      const qs = new URLSearchParams({
        category: state.notifCategory,
        unreadOnly: String(state.notifUnreadOnly),
        limit: '80'
      });
      const data = await api('/api/super-admin/notifications?' + qs.toString());
      updateNotifBadges(data.unread || {});
      const list = data.notifications || [];
      const el = document.getElementById('notif-list');
      if (!list.length) {
        el.innerHTML = '<div class="empty-state">No notifications in this category.</div>';
        return;
      }
      el.innerHTML = list.map(function (n) {
        const cls = 'notif-item' + (!n.isRead ? ' unread' : '') + (n.severity === 'critical' ? ' critical' : '');
        return '<div class="' + cls + '">' +
          '<div style="min-width:0;flex:1;">' +
            '<div class="notif-title">' + esc(n.title) + ' ' + statusPill(n.severity, n.category.replace(/_/g, ' ')) + '</div>' +
            '<div class="notif-msg">' + esc(n.message) + '</div>' +
            '<div class="notif-meta"><span>' + esc(n.createdAtEat) + '</span><span>' + (n.isRead ? 'Read' : 'Unread') + '</span></div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-shrink:0;">' +
            (n.actionTab ? '<button class="btn btn-sm" type="button" data-notif-jump="' + esc(n.actionTab) + '">View</button>' : '') +
            (!n.isRead ? '<button class="btn btn-sm btn-teal" type="button" data-notif-read="' + esc(n.id) + '">Mark Read</button>' : '') +
          '</div>' +
        '</div>';
      }).join('');

      el.querySelectorAll('[data-notif-read]').forEach(function (b) {
        b.addEventListener('click', async function () {
          await api('/api/super-admin/notifications/read', { method: 'POST', body: { id: b.getAttribute('data-notif-read') } });
          loadNotifications();
        });
      });
      el.querySelectorAll('[data-notif-jump]').forEach(function (b) {
        b.addEventListener('click', function () { switchSection(b.getAttribute('data-notif-jump')); });
      });
    } catch (err) {
      toast(err.message, true);
    }
  }

  async function refreshNotificationBadge() {
    try {
      const data = await api('/api/super-admin/notifications?limit=1');
      updateNotifBadges(data.unread || {});
    } catch (_e) {}
  }

  function updateNotifBadges(unread) {
    const total = Number(unread.total || 0);
    const navB = document.getElementById('nav-notif-badge');
    const topB = document.getElementById('top-notif-count');
    if (navB) {
      navB.textContent = String(total);
      navB.classList.toggle('hidden', total <= 0);
    }
    if (topB) {
      topB.textContent = String(total);
      topB.style.display = total > 0 ? 'inline-flex' : 'none';
    }
  }

  // =========================================================================
  // 7. PLATFORM ANALYTICS & BI (REAL AUTHENTICATED ACTIVITY DEFINITIONS)
  // =========================================================================
  async function loadAnalytics() {
    try {
      const data = await api('/api/super-admin/analytics');
      const a = data.activeUsers || {};
      const r = data.registrationSummary || {};
      const f = data.featureUsage || {};
      const def = data.definitions || {};

      const defEl = document.getElementById('ana-def-notice');
      if (defEl) {
        defEl.innerHTML = '<strong>Activity Definitions (' + esc(data.timezone || 'Africa/Nairobi (EAT)') + '):</strong> ' +
          esc(def.dau || 'Active users reflect authenticated non-admin platform actions.') + ' ' +
          esc(def.exclusions || '');
      }

      renderKpiRow('ana-active-kpis', [
        { label: 'Daily Active Users (DAU)', val: numFmt(a.dau), meta: 'Authenticated actions (24h)' },
        { label: 'Weekly Active Users (WAU)', val: numFmt(a.wau), meta: 'Authenticated actions (7d)' },
        { label: 'Monthly Active Users (MAU)', val: numFmt(a.mau), meta: 'Authenticated actions (30d)' },
        { label: 'Total Customer Accounts', val: numFmt(a.totalNonAdminUsers), meta: 'Excludes Super Admin' }
      ]);

      renderKpiRow('ana-reg-kpis', [
        { label: 'Registrations Today', val: numFmt(r.today), meta: 'EAT calendar day' },
        { label: 'Registrations (7 Days)', val: numFmt(r.last7Days), meta: 'Rolling 7-day window' },
        { label: 'Registrations (30 Days)', val: numFmt(r.last30Days), meta: 'Rolling 30-day window' },
        { label: 'Registrations (90 Days)', val: numFmt(r.last90Days), meta: 'Rolling 90-day window' }
      ]);

      const features = [
        ['Classrooms Created', f.classroomsCreated],
        ['Custom School Streams', f.customStreamsCreated],
        ['Homework Assignments', f.homeworkAssignments],
        ['Published Quizzes', f.quizzesPublished],
        ['Examinations Created', f.examinationsCreated],
        ['Examination Marks Recorded', f.examMarksRecorded],
        ['Generated Report Cards', f.reportCardsGenerated],
        ['Digital Lesson Plans', f.lessonPlansCreated],
        ['Schemes of Work', f.schemesOfWorkCreated],
        ['Digital Track Book Entries', f.trackBookEntries]
      ];
      const totalFeat = features.reduce(function (s, x) { return s + Number(x[1] || 0); }, 0);
      const maxF = Math.max.apply(null, features.map(function (x) { return Number(x[1] || 0); }).concat([1]));
      document.getElementById('ana-features-bars').innerHTML = totalFeat === 0
        ? '<div class="empty-state">No CBC feature usage recorded yet. Real counts will appear automatically as schools create classrooms, streams, exams, report cards, and lesson plans.</div>'
        : features.map(function (row) {
            const pct = Math.round((Number(row[1] || 0) / maxF) * 100);
            return '<div class="bar-row"><div class="bar-row-hd"><span>' + esc(row[0]) + '</span><span>' + numFmt(row[1]) + '</span></div><div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;"></div></div></div>';
          }).join('');

      const evs = data.recentEvents || [];
      document.getElementById('ana-recent-events').innerHTML = evs.length
        ? evs.slice(0, 12).map(function (e) {
            return '<div style="padding:9px 0;border-bottom:1px solid #F1F5F9;">' +
              '<div style="font-size:13px;font-weight:700;color:var(--tg-navy);">' + esc(e.title) + '</div>' +
              '<div style="font-size:12px;color:var(--tg-ink-soft);margin-top:2px;">' + esc(e.message) + '</div>' +
              '<div style="font-size:11px;color:var(--tg-ink-muted);margin-top:3px;">' + esc(e.createdAtEat) + '</div>' +
            '</div>';
          }).join('')
        : '<div class="empty-state">No recent activity events recorded yet.</div>';
    } catch (err) {
      toast(err.message, true);
    }
  }

  // =========================================================================
  // 8. SYSTEM HEALTH & AUTOMATED DATA INTEGRITY MONITOR
  // =========================================================================
  async function loadIntegrityAudit() {
    const el = document.getElementById('hlth-integrity-list');
    if (!el) return;
    try {
      const data = await api('/api/super-admin/integrity');
      const checks = data.checks || [];
      el.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Integrity Check</th><th>Status</th><th>Measured Evidence</th></tr></thead><tbody>' +
        checks.map(function (c) {
          const badge = c.status === 'pass' ? statusPill('working', 'PASS') : (c.status === 'warn' ? statusPill('warning', 'REVIEW') : statusPill('critical', 'FAIL'));
          return '<tr><td><strong>' + esc(c.label) + '</strong></td><td>' + badge + '</td><td style="font-size:12.5px;color:var(--tg-ink-soft);">' + esc(c.detail) + '</td></tr>';
        }).join('') +
      '</tbody></table></div>';
    } catch (err) {
      el.innerHTML = '<div class="empty-state">Failed to run integrity check: ' + esc(err.message) + '</div>';
    }
  }

  async function loadHealth() {
    try {
      const data = await api('/api/super-admin/health');
      const upMins = Math.floor(Number(data.uptimeSeconds || 0) / 60);
      renderKpiRow('hlth-kpis', [
        { label: 'Server Uptime', val: numFmt(upMins) + ' min', meta: 'Checked ' + (data.checkedAtEat || '') },
        { label: 'Avg API Latency', val: (data.avgApiLatencyMs || 0) + ' ms', meta: 'Rolling 50 API calls' },
        { label: 'SQLite Query Latency', val: (data.dbQueryLatencyMs || 0) + ' ms', meta: 'PRAGMA integrity_check' },
        { label: 'Recent Runtime Errors', val: numFmt((data.recentErrors || []).length), meta: 'Sanitised error ring buffer' }
      ]);

      document.getElementById('hlth-services').innerHTML = (data.services || []).map(function (s) {
        return '<div class="health-card">' +
          '<div class="health-top"><span class="health-name">' + esc(s.name) + '</span>' + statusPill(s.status, s.status.replace(/_/g, ' ')) + '</div>' +
          '<div class="health-detail">' + esc(s.detail) + '</div>' +
        '</div>';
      }).join('');

      const errs = data.recentErrors || [];
      document.getElementById('hlth-errors').innerHTML = errs.length
        ? '<div class="table-wrap"><table><thead><tr><th>Time</th><th>Source</th><th>Message</th></tr></thead><tbody>' +
            errs.map(function (e) {
              return '<tr><td style="font-size:12px;">' + esc(e.timestamp) + '</td><td><code>' + esc(e.source) + '</code></td><td>' + esc(e.message) + '</td></tr>';
            }).join('') +
          '</tbody></table></div>'
        : '<div class="empty-state">Zero runtime errors recorded in this session.</div>';

      loadIntegrityAudit();
    } catch (err) {
      toast(err.message, true);
    }
  }

  // =========================================================================
  // 9. IMMUTABLE AUDIT LOG
  // =========================================================================
  async function loadAudit() {
    try {
      const qs = new URLSearchParams({ limit: '120' });
      if (state.auditFilter) qs.set('action', state.auditFilter);
      const [data, acctData] = await Promise.all([
        api('/api/super-admin/audit?' + qs.toString()),
        api('/api/super-admin/accounts').catch(function () { return null; })
      ]);

      // Render Authorised Super Administrators roster (visible to both kingmo.zzz & Collins.998)
      const saTbody = document.getElementById('sa-accounts-tbody');
      const saBadge = document.getElementById('sa-roster-badge');
      if (saTbody && acctData && acctData.success) {
        const accts = acctData.accounts || [];
        if (saBadge) saBadge.textContent = accts.length + ' Active Super Admins';
        saTbody.innerHTML = accts.length
          ? accts.map(function (a) {
              const caps = (a.capabilities || []).length;
              return '<tr>' +
                '<td><strong>' + esc(a.displayName || a.username) + '</strong><div style="font-size:11.5px;color:var(--tg-ink-muted);">@' + esc(a.username) + ' &bull; ' + esc(a.id) + '</div></td>' +
                '<td>' + statusPill('info', 'Super Admin') + '<div style="font-size:11px;color:var(--tg-ink-muted);margin-top:3px;">' + caps + ' equivalent capabilities</div></td>' +
                '<td>' + statusPill(a.isLocked ? 'bad' : a.status, a.isLocked ? 'Locked' : a.status) + '</td>' +
                '<td class="num">' + numFmt(a.activeSessionsCount || 0) + '</td>' +
                '<td style="font-size:12px;">' + esc(a.lastLoginAtEat || 'Never') + '</td>' +
              '</tr>';
            }).join('')
          : '<tr><td colspan="5" class="empty-state">No Super Administrators found.</td></tr>';
      }

      const rows = data.auditLog || [];
      const tbody = document.getElementById('aud-tbody');
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No audit records match this filter.</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map(function (a) {
        const det = a.details ? JSON.stringify(a.details) : '{}';
        return '<tr>' +
          '<td style="font-size:12px;white-space:nowrap;">' + esc(a.createdAtEat) + '</td>' +
          '<td><strong>' + esc(a.actorUsername) + '</strong><div style="font-size:11px;color:var(--tg-ink-muted);">' + esc(a.actorRole) + '</div></td>' +
          '<td><code>' + esc(a.action) + '</code></td>' +
          '<td style="font-size:12px;">' + esc((a.targetType ? a.targetType + ': ' : '') + (a.targetId || '—')) + '</td>' +
          '<td style="font-size:12px;">' + esc(a.ipAddress || '—') + '</td>' +
          '<td style="font-size:11.5px;max-width:300px;word-break:break-word;color:var(--tg-ink-soft);">' + esc(det.slice(0, 180)) + '</td>' +
        '</tr>';
      }).join('');
    } catch (err) {
      toast(err.message, true);
    }
  }

  // =========================================================================
  // SHARED CONFIRMATION MODAL & PAGINATION
  // =========================================================================
  function openConfirmActionModal(cfg) {
    openModal(cfg.title,
      '<p style="margin:0 0 14px;font-size:13.5px;line-height:1.55;color:var(--tg-ink-soft);">' + esc(cfg.summary) + '</p>' +
      '<form id="sa-confirm-form">' +
        '<div class="form-field"><label>' + esc(cfg.reasonLabel || (cfg.requireReason ? 'Reason (required)' : 'Optional note')) + '</label>' +
          '<textarea class="textarea" name="reason" rows="2" ' + (cfg.requireReason ? 'required minlength="4"' : '') + ' placeholder="Recorded permanently in the Super Admin audit trail..."></textarea>' +
        '</div>' +
        '<label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--tg-navy);margin-bottom:16px;">' +
          '<input type="checkbox" name="confirmChk" required /> I confirm this administrative action.' +
        '</label>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
          '<button type="button" class="btn" id="sa-cancel-cfm">Cancel</button>' +
          '<button type="submit" class="btn ' + (cfg.danger ? 'btn-danger' : 'btn-teal') + '">' + esc(cfg.confirmLabel || 'Confirm') + '</button>' +
        '</div>' +
      '</form>', true);

    document.getElementById('sa-cancel-cfm').addEventListener('click', closeModal);
    document.getElementById('sa-confirm-form').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      try {
        await cfg.onConfirm(String(fd.get('reason') || '').trim());
      } catch (err) {
        toast(err.message, true);
      }
    });
  }

  function renderPager(elId, pg, onPage) {
    const el = document.getElementById(elId);
    if (!el || !pg) return;
    el.innerHTML = '<span>Showing page <strong>' + pg.page + '</strong> of <strong>' + pg.totalPages + '</strong> (' + numFmt(pg.total) + ' total)</span>' +
      '<div style="display:flex;gap:6px;">' +
        '<button type="button" class="btn btn-sm" id="' + elId + '-prev" ' + (pg.page <= 1 ? 'disabled' : '') + '>Previous</button>' +
        '<button type="button" class="btn btn-sm" id="' + elId + '-next" ' + (pg.page >= pg.totalPages ? 'disabled' : '') + '>Next</button>' +
      '</div>';
    const prev = document.getElementById(elId + '-prev');
    const next = document.getElementById(elId + '-next');
    if (prev) prev.addEventListener('click', function () { if (pg.page > 1) onPage(pg.page - 1); });
    if (next) next.addEventListener('click', function () { if (pg.page < pg.totalPages) onPage(pg.page + 1); });
  }

  // =========================================================================
  // BOOTSTRAP & EVENT LISTENERS
  // =========================================================================
  async function init() {
    try {
      const me = await api('/api/super-admin/me');
      if (me.account) {
        document.getElementById('sa-acct-name').textContent = me.account.displayName || 'Super Admin';
        document.getElementById('sa-acct-user').textContent = '@' + me.account.username;
      }
    } catch (_e) {
      return;
    }

    // Sidebar navigation
    document.querySelectorAll('.sa-nav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { switchSection(btn.getAttribute('data-section')); });
    });

    // Mobile menu drawer
    document.getElementById('sa-menu-btn').addEventListener('click', function () {
      document.getElementById('sa-sidebar').classList.add('open');
      document.getElementById('sa-backdrop').classList.add('show');
    });
    document.getElementById('sa-backdrop').addEventListener('click', closeDrawer);

    // Top actions (including interactive Auto-Refresh pause/resume toggle)
    document.getElementById('sa-refresh-pill').addEventListener('click', function () {
      state.autoRefreshPaused = !state.autoRefreshPaused;
      document.getElementById('sa-refresh-text').textContent = state.autoRefreshPaused ? 'Auto-refresh (Paused)' : 'Auto-refresh (20s)';
      const dot = document.getElementById('sa-refresh-dot');
      if (dot) dot.style.background = state.autoRefreshPaused ? '#94A3B8' : '#128F88';
      toast(state.autoRefreshPaused ? 'Auto-refresh paused.' : 'Auto-refresh resumed (20s).');
    });
    document.getElementById('sa-refresh-btn').addEventListener('click', function () {
      loadActiveSection();
      refreshNotificationBadge();
      toast('Live data refreshed.');
    });
    document.getElementById('sa-quick-notif-btn').addEventListener('click', function () { switchSection('notifications'); });
    document.getElementById('sa-logout-btn').addEventListener('click', async function () {
      try {
        const res = await api('/api/super-admin/logout', { method: 'POST' });
        window.location.href = res.redirect || '/login?logged_out=1';
      } catch (_e) {
        window.location.href = '/login';
      }
    });

    // Modal close
    document.getElementById('sa-modal-close').addEventListener('click', closeModal);
    document.getElementById('sa-modal-bg').addEventListener('click', function (ev) {
      if (ev.target.id === 'sa-modal-bg') closeModal();
    });

    // Overview range pills
    document.getElementById('ov-range-pills').addEventListener('click', function (ev) {
      const b = ev.target.closest('.fpill');
      if (!b) return;
      state.overviewRange = Number(b.getAttribute('data-days')) || 30;
      syncPillGroup('ov-range-pills', 'data-days', String(state.overviewRange));
      loadOverview();
    });

    // Schools filters, sort & search
    document.getElementById('sch-filter-pills').addEventListener('click', function (ev) {
      const b = ev.target.closest('.fpill');
      if (!b) return;
      state.schoolsFilter = b.getAttribute('data-filter');
      state.schoolsPage = 1;
      syncPillGroup('sch-filter-pills', 'data-filter', state.schoolsFilter);
      loadSchools();
    });
    document.getElementById('sch-sort').addEventListener('change', function (ev) {
      state.schoolsSort = ev.target.value;
      state.schoolsPage = 1;
      loadSchools();
    });
    let schDebounce;
    document.getElementById('sch-search').addEventListener('input', function (ev) {
      clearTimeout(schDebounce);
      schDebounce = setTimeout(function () {
        state.schoolsSearch = ev.target.value.trim();
        state.schoolsPage = 1;
        loadSchools();
      }, 250);
    });

    // Users filters & search
    document.getElementById('usr-role-pills').addEventListener('click', function (ev) {
      const b = ev.target.closest('.fpill');
      if (!b) return;
      state.usersRole = b.getAttribute('data-role');
      state.usersPage = 1;
      syncPillGroup('usr-role-pills', 'data-role', state.usersRole);
      loadUsers();
    });
    document.getElementById('usr-status-filter').addEventListener('change', function (ev) {
      state.usersStatus = ev.target.value;
      state.usersPage = 1;
      loadUsers();
    });
    let usrDebounce;
    document.getElementById('usr-search').addEventListener('input', function (ev) {
      clearTimeout(usrDebounce);
      usrDebounce = setTimeout(function () {
        state.usersSearch = ev.target.value.trim();
        state.usersPage = 1;
        loadUsers();
      }, 250);
    });

    // Finance controls
    document.getElementById('fin-apply-dates').addEventListener('click', function () {
      state.finFrom = document.getElementById('fin-from').value;
      state.finTo = document.getElementById('fin-to').value;
      loadFinance();
    });
    document.getElementById('fin-clear-dates').addEventListener('click', function () {
      state.finFrom = '';
      state.finTo = '';
      document.getElementById('fin-from').value = '';
      document.getElementById('fin-to').value = '';
      loadFinance();
    });
    document.getElementById('pay-status-pills').addEventListener('click', function (ev) {
      const b = ev.target.closest('.fpill');
      if (!b) return;
      state.payStatus = b.getAttribute('data-status');
      syncPillGroup('pay-status-pills', 'data-status', state.payStatus);
      loadFinance();
    });
    const payAcctSel = document.getElementById('pay-account-type');
    if (payAcctSel) {
      payAcctSel.addEventListener('change', function (ev) {
        state.payAccountType = ev.target.value;
        loadFinance();
      });
    }
    let paySearchDebounce;
    const paySearchEl = document.getElementById('pay-search');
    if (paySearchEl) {
      paySearchEl.addEventListener('input', function (ev) {
        clearTimeout(paySearchDebounce);
        paySearchDebounce = setTimeout(function () {
          state.paySearch = ev.target.value.trim();
          loadFinance();
        }, 250);
      });
    }
    document.getElementById('fin-add-expense-btn').addEventListener('click', openExpenseModal);
    document.getElementById('fin-add-refund-btn').addEventListener('click', openRefundModal);
    document.getElementById('fin-billing-cfg-btn').addEventListener('click', openBillingConfigModal);

    // Notifications controls
    document.getElementById('notif-cat-pills').addEventListener('click', function (ev) {
      const b = ev.target.closest('.fpill');
      if (!b) return;
      state.notifCategory = b.getAttribute('data-cat');
      syncPillGroup('notif-cat-pills', 'data-cat', state.notifCategory);
      loadNotifications();
    });
    document.getElementById('notif-unread-only').addEventListener('change', function (ev) {
      state.notifUnreadOnly = ev.target.checked;
      loadNotifications();
    });
    document.getElementById('notif-mark-all-btn').addEventListener('click', async function () {
      await api('/api/super-admin/notifications/read', { method: 'POST', body: { markAll: true, category: state.notifCategory } });
      toast('Notifications marked as read.');
      loadNotifications();
    });

    // Audit controls
    let audDebounce;
    document.getElementById('aud-filter').addEventListener('input', function (ev) {
      clearTimeout(audDebounce);
      audDebounce = setTimeout(function () {
        state.auditFilter = ev.target.value.trim();
        loadAudit();
      }, 250);
    });
    document.getElementById('aud-refresh-btn').addEventListener('click', loadAudit);
    document.getElementById('hlth-run-integrity-btn').addEventListener('click', function () {
      loadIntegrityAudit();
      toast('Data integrity audit completed.');
    });

    // Initial load + non-overlapping 20-second periodic refresh
    await Promise.all([loadOverview(), refreshNotificationBadge()]);
    state.pollTimer = setInterval(async function () {
      if (state.autoRefreshPaused || state.pollInFlight) return;
      state.pollInFlight = true;
      try {
        await refreshNotificationBadge();
        if (state.section === 'notifications') await loadNotifications();
      } finally {
        state.pollInFlight = false;
      }
    }, 20000);
  }

  document.addEventListener('DOMContentLoaded', init);
})();

/**
 * Torch Grab — Academic Management System UI Module
 * Shared responsive components for:
 *  - Head Teacher Portal (admin.html): Examinations, Timetable, Grading Policy, Report Cards, Student Records & School Insights
 *  - Teacher Portal (teacher.html): Examinations, Marks Entry, CSV Import Preview/Commit, Student Performance & Interventions
 *  - Student Portal (app.html): Published Examination Results, Progress Charts & Official PDF Report Cards
 *  - Parent Progress Centre (parent.html): Linked Child Published Results & Official PDF Report Cards
 *
 * Zero external chart/PDF CDN dependencies. Clean inline SVG charts & Torch Grab Navy/Teal branding.
 */

(function (global) {
  'use strict';

  const STATE = {
    meta: null,
    examsRole: 'headteacher',
    examsContainerId: null,
    examsViewMode: 'list', // 'list' | 'timetable'
    examsFilters: { academicYear: '', academicTerm: '', grade: '', classId: '', workflowStatus: '', search: '' },
    examsList: [],
    rcRole: 'headteacher',
    rcContainerId: null,
    rcFilters: { academicYear: '', academicTerm: '', grade: '', classId: '', status: '' },
    rcList: [],
    insightsContainerId: null,
    insightsTab: 'insights', // 'insights' | 'records'
    insightsFilters: { academicYear: '', academicTerm: '', grade: '', classId: '', subject: '' },
    recordsRole: 'headteacher',
    recordsContainerId: null,
    recordsFilters: { grade: '', classId: '', search: '' },
    activeCsvPreview: null
  };

  function esc(val) {
    return String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAuthToken() {
    try {
      const p = String(window.location.pathname || '').toLowerCase();
      let keys = ['myro_auth_token', 'myro_token', 'myro_session_token'];
      if (p.startsWith('/admin')) keys = ['myro_admin_token', ...keys];
      else if (p.startsWith('/teacher')) keys = ['myro_teacher_token', ...keys];
      else if (p.startsWith('/parent')) keys = ['myro_parent_token', ...keys];
      else if (p.startsWith('/app')) keys = ['myro_student_token', ...keys];
      for (const k of keys) {
        const v = localStorage.getItem(k) || sessionStorage.getItem(k);
        if (v && v.trim()) return v.trim();
      }
      return '';
    } catch (_e) { return ''; }
  }

  async function api(url, options = {}) {
    const token = getAuthToken();
    const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    if (token && !headers['Authorization']) headers['Authorization'] = 'Bearer ' + token;
    const res = await fetch(url, Object.assign({}, options, { headers, credentials: 'same-origin' }));
    let data = null;
    try { data = await res.json(); } catch (_e) { data = { success: false, error: `HTTP ${res.status}` }; }
    return { ok: res.ok, status: res.status, data };
  }

  async function downloadWithAuth(url, fallbackFilename) {
    try {
      const token = getAuthToken();
      const headers = {};
      if (token) headers['Authorization'] = 'Bearer ' + token;
      const res = await fetch(url, { headers, credentials: 'same-origin' });
      if (!res.ok) {
        let msg = `Download failed (HTTP ${res.status})`;
        try { const errJson = await res.json(); if (errJson?.error) msg = errJson.error; } catch (_e) {}
        toast(msg, true);
        return false;
      }
      const blob = await res.blob();
      const cd = res.headers.get('Content-Disposition') || '';
      const fnMatch = cd.match(/filename="?([^"]+)"?/i);
      const filename = (fnMatch && fnMatch[1]) || fallbackFilename || 'torch-grab-document';
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try { document.body.removeChild(a); URL.revokeObjectURL(objUrl); } catch (_e) {}
      }, 400);
      toast(`Downloaded ${filename}`);
      return true;
    } catch (err) {
      toast('Download error: ' + err.message, true);
      return false;
    }
  }

  function toast(msg, isError = false) {
    let el = document.getElementById('tg-academic-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tg-academic-toast';
      el.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:99999;max-width:420px;padding:12px 16px;border-radius:12px;font-size:13px;font-weight:600;box-shadow:0 12px 30px rgba(16,36,58,0.22);transition:opacity .25s ease;';
      document.body.appendChild(el);
    }
    el.style.background = isError ? '#991B1B' : '#10243A';
    el.style.color = '#FFFFFF';
    el.style.borderLeft = isError ? '4px solid #FCA5A5' : '4px solid #128F88';
    el.textContent = msg;
    el.style.opacity = '1';
    el.style.display = 'block';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.opacity = '0'; setTimeout(() => { el.style.display = 'none'; }, 260); }, 4200);
  }

  function ensureModalRoot() {
    let root = document.getElementById('tg-academic-modal-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'tg-academic-modal-root';
      root.style.cssText = 'display:none;position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,0.58);backdrop-filter:blur(2px);align-items:center;justify-content:center;padding:14px;overflow-y:auto;';
      root.addEventListener('click', (e) => { if (e.target === root) closeModal(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.style.display !== 'none') closeModal(); });
      document.body.appendChild(root);
    }
    return root;
  }

  function openModal(title, bodyHtml, maxWidth = '920px') {
    const root = ensureModalRoot();
    root.innerHTML = `
      <div style="background:#fff;border-radius:16px;width:100%;max-width:${maxWidth};max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(16,36,58,0.28);border:1px solid #E2E8F0;margin:auto;">
        <div style="background:#10243A;color:#fff;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:3px solid #128F88;">
          <div style="font-weight:800;font-size:15px;letter-spacing:-0.2px;">${esc(title)}</div>
          <button type="button" onclick="window.TorchGrabAcademic.closeModal()" aria-label="Close modal" style="background:rgba(255,255,255,0.14);color:#fff;border:none;width:30px;height:30px;border-radius:8px;font-size:18px;line-height:1;cursor:pointer;">&times;</button>
        </div>
        <div id="tg-academic-modal-body" style="padding:18px 20px;overflow-y:auto;flex:1;color:#0F172A;font-size:13px;">${bodyHtml}</div>
      </div>`;
    root.style.display = 'flex';
  }

  function closeModal() {
    const root = document.getElementById('tg-academic-modal-root');
    if (root) { root.style.display = 'none'; root.innerHTML = ''; }
  }

  function statusBadge(status) {
    const s = String(status || '').toLowerCase();
    const map = {
      published: { bg: '#DCFCE7', fg: '#166534', label: 'Published' },
      approved: { bg: '#CCFBF1', fg: '#115E59', label: 'Approved' },
      submitted: { bg: '#FEF3C7', fg: '#92400E', label: 'Awaiting Approval' },
      returned: { bg: '#FEE2E2', fg: '#991B1B', label: 'Returned for Correction' },
      draft: { bg: '#E0F2FE', fg: '#075985', label: 'Draft' },
      open: { bg: '#F1F5F9', fg: '#475569', label: 'Open' },
      scheduled: { bg: '#E0F2FE', fg: '#0369A1', label: 'Scheduled' },
      active: { bg: '#CCFBF1', fg: '#0F766E', label: 'Active' },
      completed: { bg: '#E2E8F0', fg: '#1E293B', label: 'Completed' },
      cancelled: { bg: '#FEE2E2', fg: '#991B1B', label: 'Cancelled' },
      absent: { bg: '#FEF3C7', fg: '#92400E', label: 'Absent' },
      exempted: { bg: '#F3E8FF', fg: '#6B21A8', label: 'Exempted' },
      not_marked: { bg: '#F1F5F9', fg: '#64748B', label: 'Not Marked' },
      complete: { bg: '#DCFCE7', fg: '#166534', label: 'Complete' },
      incomplete: { bg: '#FEF3C7', fg: '#92400E', label: 'Incomplete' },
      needs_refresh: { bg: '#FEF3C7', fg: '#92400E', label: 'Needs Refresh' },
      in_progress: { bg: '#E0F2FE', fg: '#075985', label: 'In Progress' },
      reviewed: { bg: '#CCFBF1', fg: '#115E59', label: 'Reviewed' },
      resolved: { bg: '#DCFCE7', fg: '#166534', label: 'Resolved' }
    };
    const style = map[s] || { bg: '#F1F5F9', fg: '#334155', label: status || '-' };
    return `<span style="display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;background:${style.bg};color:${style.fg};white-space:nowrap;">${esc(style.label)}</span>`;
  }

  function formatDate(iso) {
    if (!iso) return '-';
    try { return new Date(iso).toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' }); } catch (_e) { return String(iso).slice(0, 10); }
  }

  // Clean Inline SVG Charts (Zero CDN Dependencies, Honest Empty States)
  function renderBarChartSvg(items, { valueKey = 'averagePercentage', labelKey = 'label', subKey = '', emptyMsg = 'Insufficient approved assessment data to display this chart.' } = {}) {
    const valid = (items || []).filter(x => x && x[valueKey] !== null && x[valueKey] !== undefined && Number.isFinite(Number(x[valueKey])));
    if (valid.length === 0) {
      return `<div style="padding:20px;text-align:center;color:#64748B;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:10px;font-size:12px;">${esc(emptyMsg)}</div>`;
    }
    const shown = valid.slice(0, 10);
    const rowH = 30;
    const h = shown.length * rowH + 14;
    const rows = shown.map((item, idx) => {
      const pct = Math.max(0, Math.min(100, Number(item[valueKey])));
      const y = 8 + idx * rowH;
      const barMax = 240;
      const barW = Math.max(4, Math.round((pct / 100) * barMax));
      const color = pct >= 75 ? '#128F88' : (pct >= 50 ? '#10243A' : '#D97706');
      const label = String(item[labelKey] || '').slice(0, 26);
      const sub = subKey && item[subKey] ? ` (${item[subKey]})` : '';
      return `
        <text x="4" y="${y + 15}" font-size="11" font-weight="600" fill="#1E293B">${esc(label)}</text>
        <rect x="175" y="${y + 4}" width="${barMax}" height="14" rx="7" fill="#E2E8F0"></rect>
        <rect x="175" y="${y + 4}" width="${barW}" height="14" rx="7" fill="${color}"></rect>
        <text x="${175 + barMax + 8}" y="${y + 15}" font-size="11" font-weight="700" fill="#10243A">${pct.toFixed(1)}%${esc(sub)}</text>`;
    }).join('');
    return `<svg viewBox="0 0 510 ${h}" style="width:100%;height:auto;display:block;font-family:Inter,system-ui,sans-serif;" role="img" aria-label="Academic performance bar chart">${rows}</svg>`;
  }

  function renderTrendLineSvg(points, { labelKey = 'label', valueKey = 'averagePercentage', emptyMsg = 'At least 2 academic periods with approved scores are required to plot a trend line.' } = {}) {
    const valid = (points || []).filter(p => p && p[valueKey] !== null && p[valueKey] !== undefined && Number.isFinite(Number(p[valueKey])));
    if (valid.length < 2) {
      if (valid.length === 1) {
        return `<div style="padding:18px;text-align:center;color:#475569;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:10px;font-size:12px;">Current recorded period: <strong>${esc(valid[0][labelKey])} — ${Number(valid[0][valueKey]).toFixed(1)}%</strong>. ${esc(emptyMsg)}</div>`;
      }
      return `<div style="padding:18px;text-align:center;color:#64748B;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:10px;font-size:12px;">${esc(emptyMsg)}</div>`;
    }
    const w = 500, h = 165, padL = 40, padR = 24, padT = 18, padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const coords = valid.map((p, idx) => {
      const x = padL + (idx / (valid.length - 1)) * plotW;
      const val = Math.max(0, Math.min(100, Number(p[valueKey])));
      const y = padT + plotH - (val / 100) * plotH;
      return { x, y, val, label: String(p[labelKey] || '') };
    });
    const grid = [0, 25, 50, 75, 100].map(v => {
      const gy = padT + plotH - (v / 100) * plotH;
      return `<line x1="${padL}" y1="${gy}" x2="${w - padR}" y2="${gy}" stroke="#E2E8F0" stroke-width="1"/><text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="10" fill="#64748B">${v}%</text>`;
    }).join('');
    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${padT + plotH} L ${coords[0].x.toFixed(1)} ${padT + plotH} Z`;
    const dots = coords.map(c => `
      <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#128F88" stroke="#fff" stroke-width="2"></circle>
      <text x="${c.x.toFixed(1)}" y="${Math.max(12, c.y - 9).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#10243A">${c.val.toFixed(1)}%</text>
      <text x="${c.x.toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="10" fill="#475569">${esc(c.label.slice(0, 14))}</text>
    `).join('');
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;font-family:Inter,system-ui,sans-serif;" role="img" aria-label="Academic trend line chart">${grid}<path d="${areaPath}" fill="rgba(18,143,136,0.12)"/><path d="${linePath}" fill="none" stroke="#10243A" stroke-width="2.5"/>${dots}</svg>`;
  }

  async function ensureMeta(force = false) {
    if (STATE.meta && !force) return STATE.meta;
    const res = await api('/api/academic/curriculum-options');
    if (res.ok && res.data?.success) STATE.meta = res.data;
    return STATE.meta || { currentAcademicYear: 2026, currentTerm: 'Term 1', validTerms: ['Term 1', 'Term 2', 'Term 3'], examTypes: {}, classes: [], teachers: [] };
  }

  function gradeOptionsHtml(selected = '') {
    const groups = [
      { label: 'Lower Primary (Grades 1–3)', items: ['Grade 1', 'Grade 2', 'Grade 3'] },
      { label: 'Upper Primary (Grades 4–6)', items: ['Grade 4', 'Grade 5', 'Grade 6'] },
      { label: 'Junior School (Grades 7–9)', items: ['Grade 7', 'Grade 8', 'Grade 9'] },
      { label: 'Senior School (Grades 10–12)', items: ['Grade 10', 'Grade 11', 'Grade 12'] }
    ];
    return `<option value="">All Grades</option>` + groups.map(g =>
      `<optgroup label="${esc(g.label)}">${g.items.map(gr => `<option value="${esc(gr)}" ${selected === gr ? 'selected' : ''}>${esc(gr)}</option>`).join('')}</optgroup>`
    ).join('');
  }

  // ===========================================================================
  // SYSTEM 1: EXAMINATIONS, TIMETABLE, MARKS ENTRY, CSV IMPORT & APPROVALS
  // ===========================================================================

  async function mountExaminationsView(containerId, { role = 'headteacher' } = {}) {
    STATE.examsRole = role;
    STATE.examsContainerId = containerId;
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `<div style="padding:28px;text-align:center;color:#64748B;">Loading Torch Grab Examination &amp; Results Management...</div>`;

    const meta = await ensureMeta(true);
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(STATE.examsFilters)) if (v) qs.set(k, v);
    const res = await api('/api/academic/examinations' + (qs.toString() ? `?${qs.toString()}` : ''));
    if (!res.ok || !res.data?.success) {
      el.innerHTML = `<div style="padding:20px;border-radius:12px;background:#FEF2F2;border:1px solid #FECACA;color:#991B1B;font-weight:600;">${esc(res.data?.error || 'Unable to load examinations.')}</div>`;
      return;
    }

    const exams = res.data.examinations || [];
    STATE.examsList = exams;
    const s = res.data.summary || {};
    const isHT = role === 'headteacher';
    const classes = meta.classes || [];

    const kpiCard = (label, val, sub = '', accent = '#10243A') => `
      <div style="background:#fff;border:1px solid #E2E8F0;border-top:3px solid ${accent};border-radius:12px;padding:14px;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:#64748B;">${esc(label)}</div>
        <div style="font-size:22px;font-weight:800;color:#10243A;margin-top:4px;">${esc(val)}</div>
        ${sub ? `<div style="font-size:11px;color:#64748B;margin-top:2px;">${esc(sub)}</div>` : ''}
      </div>`;

    const listRows = exams.length === 0
      ? `<tr><td colspan="7" style="padding:28px;text-align:center;color:#64748B;">No examinations match the selected filters. Click <strong>Create Examination</strong> to schedule one.</td></tr>`
      : exams.map(ex => {
          const st = ex.stats || {};
          const slot = ex.scheduleDate ? `${ex.scheduleDate}${ex.startTime ? ` • ${ex.startTime}–${ex.endTime}` : ''}` : 'Unscheduled';
          return `
            <tr style="border-top:1px solid #E2E8F0;">
              <td style="padding:12px 10px;">
                <div style="font-weight:700;color:#10243A;">${esc(ex.name)}</div>
                <div style="font-size:11px;color:#64748B;">${esc(ex.examTypeLabel)} • ${esc(ex.academicTerm)} ${esc(ex.academicYear)} • Max ${esc(ex.maxMarks)}</div>
              </td>
              <td style="padding:12px 10px;">
                <div style="font-weight:600;color:#0F172A;">${esc(ex.subject)}</div>
                <div style="font-size:11px;color:#64748B;">${esc(ex.grade)} — ${esc(ex.className)}</div>
              </td>
              <td style="padding:12px 10px;font-size:12px;color:#334155;">
                <div>${esc(slot)}</div>
                <div style="font-size:11px;color:#64748B;">${esc(ex.venue || ex.assignedTeacherName || '-')}</div>
              </td>
              <td style="padding:12px 10px;font-size:12px;">
                <div><strong>${st.markedCount || 0}/${st.totalStudents || 0}</strong> marked</div>
                <div style="font-size:11px;color:#64748B;">Avg: ${st.averagePercentage !== null && st.averagePercentage !== undefined ? `${st.averagePercentage}%` : '—'}</div>
              </td>
              <td style="padding:12px 10px;">${statusBadge(ex.status)}</td>
              <td style="padding:12px 10px;">${statusBadge(ex.resultsWorkflowStatus)}</td>
              <td style="padding:12px 10px;">
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <button type="button" onclick="window.TorchGrabAcademic.openMarksModal('${esc(ex.id)}')" style="background:#10243A;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;">${isHT ? 'Marks & Review' : 'Enter Marks'}</button>
                  <button type="button" onclick="window.TorchGrabAcademic.openEditExamModal('${esc(ex.id)}')" style="background:#F1F5F9;color:#1E293B;border:1px solid #CBD5E1;border-radius:8px;padding:6px 9px;font-size:11px;font-weight:600;cursor:pointer;">Schedule</button>
                  <button type="button" onclick="window.TorchGrabAcademic.exportExamCsv('${esc(ex.id)}')" style="background:#fff;color:#0D756F;border:1px solid #99F6E4;border-radius:8px;padding:6px 9px;font-size:11px;font-weight:600;cursor:pointer;">CSV</button>
                </div>
              </td>
            </tr>`;
        }).join('');

    const timetableRows = exams.filter(e => e.status !== 'cancelled').sort((a, b) => `${a.scheduleDate} ${a.startTime}`.localeCompare(`${b.scheduleDate} ${b.startTime}`)).map(ex => `
      <tr style="border-top:1px solid #E2E8F0;">
        <td style="padding:10px;font-weight:700;color:#10243A;white-space:nowrap;">${esc(ex.scheduleDate || '-')}</td>
        <td style="padding:10px;white-space:nowrap;color:#0D756F;font-weight:700;">${ex.startTime && ex.endTime ? `${esc(ex.startTime)}–${esc(ex.endTime)}` : 'TBA'}</td>
        <td style="padding:10px;font-weight:600;">${esc(ex.name)}</td>
        <td style="padding:10px;">${esc(ex.grade)} — ${esc(ex.className)}</td>
        <td style="padding:10px;font-weight:600;color:#10243A;">${esc(ex.subject)}</td>
        <td style="padding:10px;color:#475569;">${esc(ex.venue || '-')}</td>
        <td style="padding:10px;color:#475569;">${esc(ex.assignedTeacherName || '-')}</td>
      </tr>`).join('');

    el.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">
        <div>
          <h2 style="margin:0;font-size:20px;font-weight:800;color:#10243A;">${isHT ? 'School Examination & Results Management' : 'My Class Examinations & Marks Entry'}</h2>
          <p style="margin:3px 0 0 0;font-size:12.5px;color:#64748B;">Kenyan CBC Grades 1–12 scheduling, conflict detection, validated marks entry, CSV bulk import &amp; Head Teacher approval workflow.</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" onclick="window.TorchGrabAcademic.openCreateExamModal()" style="background:#128F88;color:#fff;border:none;border-radius:10px;padding:9px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">+ Create Examination</button>
          <button type="button" onclick="window.TorchGrabAcademic.toggleExamViewMode()" style="background:#10243A;color:#fff;border:none;border-radius:10px;padding:9px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">${STATE.examsViewMode === 'timetable' ? 'Management List' : 'Timetable View'}</button>
          ${isHT ? `<button type="button" onclick="window.TorchGrabAcademic.openPolicyModal()" style="background:#fff;color:#10243A;border:1px solid #CBD5E1;border-radius:10px;padding:9px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">Grading Policy</button>` : ''}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:16px;">
        ${kpiCard('Total Exams', s.totalExaminations ?? 0, `${s.classesParticipating ?? 0} class(es)`, '#10243A')}
        ${kpiCard('Upcoming / Active', `${s.upcomingExaminations ?? 0} / ${s.activeExaminations ?? 0}`, `${s.completedExaminations ?? 0} completed`, '#0284C7')}
        ${kpiCard('Awaiting Submission', s.resultsAwaitingSubmission ?? 0, 'Open / draft / returned', '#D97706')}
        ${kpiCard('Awaiting Approval', s.resultsAwaitingApproval ?? 0, 'Head Teacher queue', '#B45309')}
        ${kpiCard('Published Results', s.publishedResults ?? 0, 'Visible to learners', '#128F88')}
        ${kpiCard('School Average', s.overallSchoolPerformance !== null && s.overallSchoolPerformance !== undefined ? `${s.overallSchoolPerformance}%` : '—', `Completion: ${s.completionRate !== null && s.completionRate !== undefined ? `${s.completionRate}%` : '—'}`, '#0F766E')}
      </div>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px;margin-bottom:16px;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;align-items:end;">
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Term</label>
            <select onchange="window.TorchGrabAcademic.setExamFilter('academicTerm', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
              <option value="">All Terms</option>
              ${['Term 1', 'Term 2', 'Term 3'].map(t => `<option value="${t}" ${STATE.examsFilters.academicTerm === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Grade</label>
            <select onchange="window.TorchGrabAcademic.setExamFilter('grade', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
              ${gradeOptionsHtml(STATE.examsFilters.grade)}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Class</label>
            <select onchange="window.TorchGrabAcademic.setExamFilter('classId', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
              <option value="">All Classes</option>
              ${classes.map(c => `<option value="${esc(c.id)}" ${STATE.examsFilters.classId === c.id ? 'selected' : ''}>${esc(c.name)} (${esc(c.grade)})</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Approval Status</label>
            <select onchange="window.TorchGrabAcademic.setExamFilter('workflowStatus', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
              <option value="">All Statuses</option>
              ${['open', 'draft', 'submitted', 'returned', 'approved', 'published'].map(w => `<option value="${w}" ${STATE.examsFilters.workflowStatus === w ? 'selected' : ''}>${w.charAt(0).toUpperCase() + w.slice(1)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Search</label>
            <input type="text" value="${esc(STATE.examsFilters.search)}" placeholder="Exam or subject..." onchange="window.TorchGrabAcademic.setExamFilter('search', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
          </div>
        </div>
      </div>

      ${STATE.examsViewMode === 'timetable' ? `
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">
          <div style="padding:12px 16px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <strong style="color:#10243A;font-size:14px;">Examination Timetable</strong>
            <div style="display:flex;gap:8px;">
              <button type="button" onclick="window.TorchGrabAcademic.exportTimetable('csv')" style="background:#fff;color:#10243A;border:1px solid #CBD5E1;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;">Export CSV</button>
              <button type="button" onclick="window.TorchGrabAcademic.exportTimetable('pdf')" style="background:#128F88;color:#fff;border:none;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;">Download PDF Timetable</button>
            </div>
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:12.5px;min-width:680px;">
              <thead><tr style="background:#10243A;color:#fff;text-align:left;">
                <th style="padding:10px;">Date</th><th style="padding:10px;">Time</th><th style="padding:10px;">Examination</th><th style="padding:10px;">Grade &amp; Class</th><th style="padding:10px;">Subject</th><th style="padding:10px;">Venue</th><th style="padding:10px;">Teacher</th>
              </tr></thead>
              <tbody>${timetableRows || '<tr><td colspan="7" style="padding:24px;text-align:center;color:#64748B;">No scheduled examinations found.</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      ` : `
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:12px;min-width:620px;">
              <thead><tr style="background:#10243A;color:#fff;text-align:left;">
                <th style="padding:9px 8px;">Examination</th><th style="padding:9px 8px;">Subject &amp; Class</th><th style="padding:9px 8px;">Schedule</th><th style="padding:9px 8px;">Progress</th><th style="padding:9px 8px;">Status</th><th style="padding:9px 8px;">Results</th><th style="padding:9px 8px;">Actions</th>
              </tr></thead>
              <tbody>${listRows}</tbody>
            </table>
          </div>
        </div>
      `}`;
  }

  function setExamFilter(key, val) {
    STATE.examsFilters[key] = val;
    mountExaminationsView(STATE.examsContainerId, { role: STATE.examsRole });
  }

  function toggleExamViewMode() {
    STATE.examsViewMode = STATE.examsViewMode === 'timetable' ? 'list' : 'timetable';
    mountExaminationsView(STATE.examsContainerId, { role: STATE.examsRole });
  }

  function exportExamCsv(examId) {
    downloadWithAuth(`/api/academic/examinations/${encodeURIComponent(examId)}/export`, `exam-${examId}-results.csv`);
  }

  function exportTimetable(fmt) {
    const qs = new URLSearchParams({ format: fmt });
    for (const [k, v] of Object.entries(STATE.examsFilters)) if (v) qs.set(k, v);
    downloadWithAuth(`/api/academic/examinations/timetable/export?${qs.toString()}`, `torch-grab-timetable.${fmt}`);
  }

  async function openCreateExamModal() {
    const meta = await ensureMeta(true);
    const classes = meta.classes || [];
    const today = new Date().toISOString().slice(0, 10);
    const examTypeEntries = Object.entries(meta.examTypes || {
      end_of_term: { label: 'End-of-Term Examination' },
      midterm: { label: 'Midterm Examination' },
      end_of_year: { label: 'End-of-Year Examination' },
      continuous_assessment: { label: 'Continuous Assessment' },
      subject_test: { label: 'Subject-Specific Test' },
      practical: { label: 'Practical Assessment' },
      school_assessment: { label: 'School-Created Assessment' }
    });

    const html = `
      <form id="tg-create-exam-form" onsubmit="window.TorchGrabAcademic.submitCreateExam(event)" style="display:grid;gap:12px;">
        <div id="tg-create-exam-error" style="display:none;padding:10px 12px;border-radius:8px;background:#FEF2F2;border:1px solid #FCA5A5;color:#991B1B;font-weight:600;font-size:12px;"></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Examination Name *</label>
            <input name="name" required placeholder="e.g. Term 1 End-of-Term Mathematics" style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Examination Type *</label>
            <select name="examType" style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
              ${examTypeEntries.map(([k, v]) => `<option value="${esc(k)}">${esc(v.label)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Academic Year *</label>
            <input name="academicYear" type="number" value="${esc(meta.currentAcademicYear || 2026)}" min="2024" max="2035" required style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Academic Term *</label>
            <select name="academicTerm" style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
              ${['Term 1', 'Term 2', 'Term 3'].map(t => `<option value="${t}" ${meta.currentTerm === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Maximum Marks *</label>
            <input name="maxMarks" type="number" value="100" min="1" max="1000" step="0.5" required style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Passing Threshold</label>
            <input name="passingThreshold" type="number" value="50" min="0" max="1000" step="0.5" style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
        </div>
        <div>
          <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Select Class(es) * <span style="font-weight:400;color:#64748B;">(Select one or multiple classes)</span></label>
          ${classes.length === 0
            ? `<div style="padding:10px;background:#FEF3C7;border-radius:8px;color:#92400E;font-size:12px;">No active classes found. Create a school class first so students can be automatically linked to examinations.</div>`
            : `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;max-height:130px;overflow-y:auto;padding:8px;border:1px solid #CBD5E1;border-radius:8px;background:#F8FAFC;">
                ${classes.map((c, idx) => `
                  <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;padding:4px 6px;border-radius:6px;background:#fff;border:1px solid #E2E8F0;">
                    <input type="checkbox" name="classIds" value="${esc(c.id)}" ${idx === 0 ? 'checked' : ''} onchange="window.TorchGrabAcademic.syncSubjectFromClass(this)">
                    <span><strong>${esc(c.name)}</strong> (${esc(c.grade)}${c.subject ? ` • ${esc(c.subject)}` : ''})</span>
                  </label>`).join('')}
              </div>`}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Subject / CBC Learning Area *</label>
            <input name="subject" id="tg-exam-subject-input" required value="${esc(classes[0]?.subject || 'Mathematics')}" placeholder="e.g. Mathematics, English, Integrated Science" style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Venue / Room</label>
            <input name="venue" placeholder="e.g. Main Exam Hall / Room 7B" style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;">
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Exam Date *</label>
            <input name="scheduleDate" type="date" value="${today}" required style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Start Time (HH:MM)</label>
            <input name="startTime" type="time" value="08:00" style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Finish Time (HH:MM)</label>
            <input name="endTime" type="time" value="10:00" style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
        </div>
        <div>
          <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Instructions (Optional)</label>
          <textarea name="instructions" rows="2" placeholder="Answer all questions clearly. Show working for full credit." style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;"></textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:6px;border-top:1px solid #E2E8F0;">
          <button type="button" onclick="window.TorchGrabAcademic.closeModal()" style="background:#F1F5F9;color:#334155;border:none;border-radius:8px;padding:9px 14px;font-weight:700;cursor:pointer;">Cancel</button>
          <button type="submit" style="background:#128F88;color:#fff;border:none;border-radius:8px;padding:9px 16px;font-weight:700;cursor:pointer;">Create Examination</button>
        </div>
      </form>`;
    openModal('Create School Examination', html, '760px');
  }

  function syncSubjectFromClass(cb) {
    if (!cb?.checked || !STATE.meta?.classes) return;
    const cls = STATE.meta.classes.find(c => c.id === cb.value);
    const subjInp = document.getElementById('tg-exam-subject-input');
    if (cls?.subject && subjInp && !subjInp.dataset.userEdited) subjInp.value = cls.subject;
  }

  async function submitCreateExam(e) {
    e.preventDefault();
    const form = e.target;
    const errEl = document.getElementById('tg-create-exam-error');
    const classIds = Array.from(form.querySelectorAll('input[name="classIds"]:checked')).map(i => i.value);
    if (classIds.length === 0) {
      errEl.textContent = 'Select at least one class.';
      errEl.style.display = 'block';
      return;
    }
    const payload = {
      name: form.name.value.trim(),
      examType: form.examType.value,
      academicYear: Number(form.academicYear.value),
      academicTerm: form.academicTerm.value,
      maxMarks: Number(form.maxMarks.value),
      passingThreshold: form.passingThreshold.value !== '' ? Number(form.passingThreshold.value) : null,
      classIds,
      subject: form.subject.value.trim(),
      venue: form.venue.value.trim(),
      scheduleDate: form.scheduleDate.value,
      startDate: form.scheduleDate.value,
      endDate: form.scheduleDate.value,
      startTime: form.startTime.value,
      endTime: form.endTime.value,
      instructions: form.instructions.value.trim()
    };
    const res = await api('/api/academic/examinations', { method: 'POST', body: JSON.stringify(payload) });
    if (!res.ok || !res.data?.success) {
      errEl.textContent = res.data?.error || 'Could not create examination.';
      errEl.style.display = 'block';
      return;
    }
    closeModal();
    toast(`Created ${res.data.createdCount || 1} examination(s) successfully.`);
    mountExaminationsView(STATE.examsContainerId, { role: STATE.examsRole });
  }

  function openEditExamModal(examId) {
    const ex = STATE.examsList.find(x => x.id === examId);
    if (!ex) return;
    openModal(`Update Schedule — ${ex.name}`, `
      <form onsubmit="window.TorchGrabAcademic.submitUpdateExam(event, '${esc(examId)}')" style="display:grid;gap:12px;">
        <div id="tg-edit-exam-err" style="display:none;padding:10px;background:#FEF2F2;border:1px solid #FCA5A5;border-radius:8px;color:#991B1B;font-size:12px;font-weight:600;"></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Schedule Date</label>
            <input name="scheduleDate" type="date" value="${esc(ex.scheduleDate || '')}" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Start Time</label>
            <input name="startTime" type="time" value="${esc(ex.startTime || '')}" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Finish Time</label>
            <input name="endTime" type="time" value="${esc(ex.endTime || '')}" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Venue</label>
            <input name="venue" value="${esc(ex.venue || '')}" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Examination Status</label>
            <select name="status" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
              ${['scheduled', 'active', 'completed', 'cancelled'].map(st => `<option value="${st}" ${ex.status === st ? 'selected' : ''}>${st.charAt(0).toUpperCase() + st.slice(1)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Instructions</label>
          <textarea name="instructions" rows="2" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">${esc(ex.instructions || '')}</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" onclick="window.TorchGrabAcademic.closeModal()" style="background:#F1F5F9;color:#334155;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Close</button>
          <button type="submit" style="background:#10243A;color:#fff;border:none;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Save Schedule</button>
        </div>
      </form>`, '620px');
  }

  async function submitUpdateExam(e, examId) {
    e.preventDefault();
    const f = e.target;
    const errEl = document.getElementById('tg-edit-exam-err');
    const res = await api(`/api/academic/examinations/${encodeURIComponent(examId)}`, {
      method: 'PUT',
      body: JSON.stringify({
        scheduleDate: f.scheduleDate.value,
        startDate: f.scheduleDate.value,
        endDate: f.scheduleDate.value,
        startTime: f.startTime.value,
        endTime: f.endTime.value,
        venue: f.venue.value.trim(),
        status: f.status.value,
        instructions: f.instructions.value.trim()
      })
    });
    if (!res.ok || !res.data?.success) {
      errEl.textContent = res.data?.error || 'Could not update schedule.';
      errEl.style.display = 'block';
      return;
    }
    closeModal();
    toast('Examination schedule updated.');
    mountExaminationsView(STATE.examsContainerId, { role: STATE.examsRole });
  }

  async function openMarksModal(examId) {
    openModal('Loading Examination Marks...', `<div style="padding:30px;text-align:center;color:#64748B;">Fetching live marks sheet...</div>`, '1060px');
    const res = await api(`/api/academic/examinations/${encodeURIComponent(examId)}/marks`);
    if (!res.ok || !res.data?.success) {
      openModal('Error', `<div style="color:#991B1B;font-weight:600;">${esc(res.data?.error || 'Could not load marks sheet.')}</div>`, '520px');
      return;
    }
    const { examination: ex, results = [], policy = {}, approvalHistory = [], amendments = [] } = res.data;
    const isHT = STATE.examsRole === 'headteacher';
    const isLocked = ['approved', 'published'].includes(ex.resultsWorkflowStatus) || ex.status === 'cancelled';
    const teacherLocked = !isHT && (isLocked || ex.resultsWorkflowStatus === 'submitted');
    const canEdit = !isLocked && !teacherLocked;

    const rowsHtml = results.length === 0
      ? `<tr><td colspan="7" style="padding:20px;text-align:center;color:#64748B;">No students are enrolled in ${esc(ex.className)} yet.</td></tr>`
      : results.map(r => `
        <tr data-student-id="${esc(r.studentUserId)}" style="border-top:1px solid #E2E8F0;">
          <td style="padding:8px;">
            <div style="font-weight:700;color:#10243A;">${esc(r.studentName)}</div>
            <div style="font-size:11px;color:#64748B;">${esc(r.admissionNumber)} • @${esc(r.studentUsername)}</div>
          </td>
          <td style="padding:8px;width:110px;">
            <input type="number" step="0.5" min="0" max="${esc(ex.maxMarks)}" class="tg-mark-input"
              value="${r.marksObtained !== null && r.marksObtained !== undefined ? esc(r.marksObtained) : ''}"
              placeholder="Blank"
              ${!canEdit ? 'disabled' : ''}
              oninput="window.TorchGrabAcademic.recalcMarkRow(this, ${Number(ex.maxMarks)})"
              style="width:92px;padding:6px 8px;border:1px solid #CBD5E1;border-radius:7px;font-weight:700;">
          </td>
          <td style="padding:8px;font-weight:800;color:#0D756F;" class="tg-mark-pct">${r.percentage !== null && r.percentage !== undefined ? `${r.percentage}%` : '—'}</td>
          <td style="padding:8px;font-weight:700;color:#10243A;" class="tg-mark-band">${esc(r.performanceLevelCode || '—')}</td>
          <td style="padding:8px;width:138px;">
            ${canEdit ? `
              <select class="tg-mark-status" style="width:100%;padding:6px;border:1px solid #CBD5E1;border-radius:7px;font-size:12px;">
                <option value="draft" ${['draft', 'submitted', 'returned'].includes(r.status) ? 'selected' : ''}>Marked</option>
                <option value="not_marked" ${r.status === 'not_marked' ? 'selected' : ''}>Not Marked</option>
                <option value="absent" ${r.status === 'absent' ? 'selected' : ''}>Absent</option>
                <option value="exempted" ${r.status === 'exempted' ? 'selected' : ''}>Exempted</option>
              </select>` : statusBadge(r.status)}
          </td>
          <td style="padding:8px;">
            <input type="text" class="tg-mark-comment" value="${esc(r.teacherComment || '')}" ${!canEdit ? 'disabled' : ''} placeholder="Constructive comment..." style="width:100%;min-width:160px;padding:6px 8px;border:1px solid #CBD5E1;border-radius:7px;font-size:12px;">
          </td>
          <td style="padding:8px;">
            ${isHT && isLocked && ex.status !== 'cancelled' ? `<button type="button" onclick="window.TorchGrabAcademic.openAmendModal('${esc(ex.id)}','${esc(r.id)}','${esc(r.studentName)}',${Number(ex.maxMarks)},'${r.marksObtained ?? ''}','${esc(r.status)}')" style="background:#FEF3C7;color:#92400E;border:1px solid #F59E0B;border-radius:7px;padding:5px 9px;font-size:11px;font-weight:700;cursor:pointer;">Amend</button>` : '—'}
          </td>
        </tr>`).join('');

    const html = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:14px;">
        <div>
          <div style="font-size:15px;font-weight:800;color:#10243A;">${esc(ex.name)} — ${esc(ex.subject)}</div>
          <div style="font-size:12px;color:#475569;">${esc(ex.grade)} • ${esc(ex.className)} • ${esc(ex.academicTerm)} ${esc(ex.academicYear)} • Max Marks: <strong>${esc(ex.maxMarks)}</strong></div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${statusBadge(ex.resultsWorkflowStatus)}
          <button type="button" onclick="window.TorchGrabAcademic.exportExamCsv('${esc(ex.id)}')" style="background:#fff;color:#10243A;border:1px solid #CBD5E1;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer;">Export CSV</button>
        </div>
      </div>

      ${ex.resultsWorkflowStatus === 'returned' && ex.reviewNotes ? `
        <div style="padding:10px 14px;border-radius:10px;background:#FEF2F2;border:1px solid #FCA5A5;color:#991B1B;margin-bottom:12px;font-size:12.5px;">
          <strong>Returned by Head Teacher:</strong> ${esc(ex.reviewNotes)}
        </div>` : ''}

      <div id="tg-marks-error" style="display:none;padding:10px 12px;border-radius:8px;background:#FEF2F2;border:1px solid #FCA5A5;color:#991B1B;margin-bottom:10px;font-weight:600;"></div>

      <div style="font-size:11.5px;color:#475569;margin-bottom:8px;">
        <strong>Validation rules:</strong> Marks must be between 0 and ${esc(ex.maxMarks)}. Empty marks remain <em>Not Marked</em> (never converted to 0). Absent students ${policy.absentCountsAsZero ? 'count as 0 under current school policy' : 'do NOT receive 0 under school policy'}.
      </div>

      <div style="overflow-x:auto;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:14px;">
        <table id="tg-marks-table" style="width:100%;border-collapse:collapse;font-size:12.5px;min-width:740px;">
          <thead><tr style="background:#10243A;color:#fff;text-align:left;">
            <th style="padding:9px 8px;">Student</th>
            <th style="padding:9px 8px;">Marks / ${esc(ex.maxMarks)}</th>
            <th style="padding:9px 8px;">%</th>
            <th style="padding:9px 8px;">Band</th>
            <th style="padding:9px 8px;">Status</th>
            <th style="padding:9px 8px;">Teacher Comment</th>
            <th style="padding:9px 8px;">Audit</th>
          </tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>

      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-top:8px;border-top:1px solid #E2E8F0;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${canEdit ? `
            <button type="button" onclick="window.TorchGrabAcademic.saveDraftMarks('${esc(ex.id)}')" style="background:#10243A;color:#fff;border:none;border-radius:8px;padding:9px 14px;font-weight:700;cursor:pointer;">Save Draft Marks</button>
            <button type="button" onclick="window.TorchGrabAcademic.openCsvImportModal('${esc(ex.id)}')" style="background:#fff;color:#0D756F;border:1px solid #128F88;border-radius:8px;padding:9px 14px;font-weight:700;cursor:pointer;">CSV Bulk Import</button>
            <button type="button" onclick="window.TorchGrabAcademic.submitExamForApproval('${esc(ex.id)}')" style="background:#128F88;color:#fff;border:none;border-radius:8px;padding:9px 14px;font-weight:700;cursor:pointer;">Submit for Approval</button>
          ` : ''}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${isHT && ['submitted', 'draft', 'returned'].includes(ex.resultsWorkflowStatus) ? `
            <button type="button" onclick="window.TorchGrabAcademic.reviewExam('${esc(ex.id)}','approve')" style="background:#0F766E;color:#fff;border:none;border-radius:8px;padding:9px 14px;font-weight:700;cursor:pointer;">Approve Results</button>
            ${ex.resultsWorkflowStatus === 'submitted' ? `<button type="button" onclick="window.TorchGrabAcademic.reviewExam('${esc(ex.id)}','return')" style="background:#FEF2F2;color:#991B1B;border:1px solid #FCA5A5;border-radius:8px;padding:9px 14px;font-weight:700;cursor:pointer;">Return for Correction</button>` : ''}
          ` : ''}
          ${isHT && ex.resultsWorkflowStatus === 'approved' ? `
            <button type="button" onclick="window.TorchGrabAcademic.reviewExam('${esc(ex.id)}','publish')" style="background:#128F88;color:#fff;border:none;border-radius:8px;padding:9px 16px;font-weight:700;cursor:pointer;">Publish Official Results</button>
          ` : ''}
        </div>
      </div>

      ${(approvalHistory.length > 0 || amendments.length > 0) ? `
        <div style="margin-top:16px;padding:12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;">
          <div style="font-weight:800;font-size:12px;color:#10243A;margin-bottom:6px;">Approval &amp; Amendment Audit Trail</div>
          ${amendments.map(a => `<div style="font-size:11.5px;color:#92400E;padding:4px 0;border-bottom:1px solid #E2E8F0;"><strong>AMENDED:</strong> ${esc(a.original_marks ?? a.original_status)} &rarr; ${esc(a.updated_marks ?? a.updated_status)} by ${esc(a.approved_by_name)} • Reason: ${esc(a.reason)} (${formatDate(a.created_at)})</div>`).join('')}
          ${approvalHistory.slice(0, 6).map(h => `<div style="font-size:11.5px;color:#475569;padding:3px 0;"><strong>${esc(h.action).toUpperCase()}</strong> by ${esc(h.actor_name)} (${esc(h.actor_role)}) ${h.notes ? `— ${esc(h.notes)}` : ''} <span style="color:#94A3B8;">• ${formatDate(h.created_at)}</span></div>`).join('')}
        </div>` : ''}
    `;
    openModal(`Marks & Results — ${ex.name}`, html, '1060px');
  }

  function recalcMarkRow(input, maxMarks) {
    const tr = input.closest('tr');
    if (!tr) return;
    const pctCell = tr.querySelector('.tg-mark-pct');
    const bandCell = tr.querySelector('.tg-mark-band');
    const statusSel = tr.querySelector('.tg-mark-status');
    const raw = input.value.trim();
    if (raw === '') {
      pctCell.textContent = '—';
      bandCell.textContent = '—';
      if (statusSel && statusSel.value === 'draft') statusSel.value = 'not_marked';
      return;
    }
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0 || num > maxMarks) {
      pctCell.textContent = 'Invalid';
      pctCell.style.color = '#DC2626';
      bandCell.textContent = '!';
      return;
    }
    const pct = Math.round((num / maxMarks) * 10000) / 100;
    pctCell.style.color = '#0D756F';
    pctCell.textContent = `${pct}%`;
    bandCell.textContent = pct >= 80 ? 'EE' : (pct >= 60 ? 'ME' : (pct >= 40 ? 'AE' : 'BE'));
    if (statusSel && statusSel.value === 'not_marked') statusSel.value = 'draft';
  }

  function collectMarksFromTable() {
    const rows = Array.from(document.querySelectorAll('#tg-marks-table tbody tr[data-student-id]'));
    return rows.map(tr => {
      const marksVal = tr.querySelector('.tg-mark-input')?.value?.trim();
      const statusSel = tr.querySelector('.tg-mark-status')?.value || '';
      const comment = tr.querySelector('.tg-mark-comment')?.value || '';
      return {
        studentUserId: tr.getAttribute('data-student-id'),
        marksObtained: marksVal === '' ? null : marksVal,
        status: statusSel,
        teacherComment: comment
      };
    });
  }

  async function saveDraftMarks(examId) {
    const errEl = document.getElementById('tg-marks-error');
    const entries = collectMarksFromTable();
    const res = await api(`/api/academic/examinations/${encodeURIComponent(examId)}/marks`, {
      method: 'POST',
      body: JSON.stringify({ entries })
    });
    if (!res.ok || !res.data?.success) {
      if (errEl) { errEl.textContent = res.data?.error || 'Marks validation failed.'; errEl.style.display = 'block'; }
      return false;
    }
    toast(`Saved draft marks for ${res.data.savedCount} student(s).`);
    openMarksModal(examId);
    mountExaminationsView(STATE.examsContainerId, { role: STATE.examsRole });
    return true;
  }

  async function submitExamForApproval(examId) {
    // Save current edits first, then confirm and submit
    const entries = collectMarksFromTable();
    const saveRes = await api(`/api/academic/examinations/${encodeURIComponent(examId)}/marks`, {
      method: 'POST',
      body: JSON.stringify({ entries })
    });
    if (!saveRes.ok || !saveRes.data?.success) {
      const errEl = document.getElementById('tg-marks-error');
      if (errEl) { errEl.textContent = saveRes.data?.error || 'Fix invalid marks before submitting.'; errEl.style.display = 'block'; }
      return;
    }
    if (!confirm('Submit these marks to the Head Teacher for official review and approval? You will not be able to edit them while under review.')) return;
    const res = await api(`/api/academic/examinations/${encodeURIComponent(examId)}/submit`, { method: 'POST', body: '{}' });
    if (!res.ok || !res.data?.success) {
      const errEl = document.getElementById('tg-marks-error');
      if (errEl) { errEl.textContent = res.data?.error || 'Submission failed.'; errEl.style.display = 'block'; }
      return;
    }
    toast('Examination results submitted for Head Teacher approval.');
    openMarksModal(examId);
    mountExaminationsView(STATE.examsContainerId, { role: STATE.examsRole });
  }

  async function reviewExam(examId, decision) {
    let notes = '';
    if (decision === 'return') {
      notes = prompt('Enter clear correction notes for the teacher:') || '';
      if (!notes.trim()) { toast('Please provide a reason when returning results.', true); return; }
    } else if (decision === 'publish') {
      if (!confirm('Publish these approved examination results? Students and linked parents will immediately see them.')) return;
    }
    const res = await api(`/api/academic/examinations/${encodeURIComponent(examId)}/review`, {
      method: 'POST',
      body: JSON.stringify({ decision, notes })
    });
    if (!res.ok || !res.data?.success) {
      toast(res.data?.error || 'Action failed.', true);
      return;
    }
    toast(`Examination results ${decision === 'approve' ? 'approved' : (decision === 'return' ? 'returned to teacher' : 'published')} successfully.`);
    openMarksModal(examId);
    mountExaminationsView(STATE.examsContainerId, { role: STATE.examsRole });
  }

  function openAmendModal(examId, resultId, studentName, maxMarks, currentMarks, currentStatus) {
    openModal(`Audited Amendment — ${studentName}`, `
      <form onsubmit="window.TorchGrabAcademic.submitAmendment(event,'${esc(examId)}','${esc(resultId)}')" style="display:grid;gap:12px;">
        <div style="padding:10px 12px;border-radius:8px;background:#FFFBEB;border:1px solid #F59E0B;color:#92400E;font-size:12px;">
          <strong>Immutable Audit Notice:</strong> Amending an approved or published mark logs original vs. updated values, actor, timestamp, and reason, and automatically recalculates dependent report cards &amp; analytics.
        </div>
        <div id="tg-amend-err" style="display:none;padding:9px;border-radius:8px;background:#FEF2F2;color:#991B1B;font-weight:600;font-size:12px;"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Updated Marks (0–${esc(maxMarks)})</label>
            <input name="updatedMarks" type="number" step="0.5" min="0" max="${esc(maxMarks)}" value="${esc(currentMarks)}" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Status Override</label>
            <select name="updatedStatus" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
              <option value="">Keep Approved/Published</option>
              <option value="absent" ${currentStatus === 'absent' ? 'selected' : ''}>Absent</option>
              <option value="exempted" ${currentStatus === 'exempted' ? 'selected' : ''}>Exempted</option>
            </select>
          </div>
        </div>
        <div>
          <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Audit Reason (Mandatory, min 5 characters) *</label>
          <textarea name="reason" rows="2" required minlength="5" placeholder="e.g. Script re-mark verified addition error on Section B (+4 marks)." style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;"></textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" onclick="window.TorchGrabAcademic.openMarksModal('${esc(examId)}')" style="background:#F1F5F9;color:#334155;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Back</button>
          <button type="submit" style="background:#B45309;color:#fff;border:none;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Commit Audited Amendment</button>
        </div>
      </form>`, '560px');
  }

  async function submitAmendment(e, examId, resultId) {
    e.preventDefault();
    const f = e.target;
    const errEl = document.getElementById('tg-amend-err');
    const res = await api(`/api/academic/examinations/${encodeURIComponent(examId)}/results/${encodeURIComponent(resultId)}/amend`, {
      method: 'POST',
      body: JSON.stringify({
        updatedMarks: f.updatedMarks.value === '' ? null : Number(f.updatedMarks.value),
        updatedStatus: f.updatedStatus.value || undefined,
        reason: f.reason.value.trim()
      })
    });
    if (!res.ok || !res.data?.success) {
      errEl.textContent = res.data?.error || 'Amendment failed.';
      errEl.style.display = 'block';
      return;
    }
    toast('Result amended & dependent records recalculated.');
    openMarksModal(examId);
  }

  function openCsvImportModal(examId) {
    STATE.activeCsvPreview = null;
    openModal('CSV Spreadsheet Bulk Marks Import', `
      <div style="display:grid;gap:12px;">
        <div style="font-size:12px;color:#475569;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px 12px;">
          Upload or paste CSV with columns: <code>username</code> (or <code>admission_number</code> / <code>student_name</code>), <code>marks_obtained</code>, optional <code>status</code> (<code>absent</code>/<code>exempted</code>), and optional <code>comment</code>. Preview validates every row before any data is saved.
        </div>
        <input type="file" accept=".csv,text/csv" onchange="window.TorchGrabAcademic.loadCsvFile(this)" style="font-size:12px;">
        <textarea id="tg-csv-textarea" rows="6" placeholder="username,marks_obtained,status,comment&#10;student1,84,,Strong work&#10;student2,,absent,Medical leave" style="width:100%;padding:10px;border:1px solid #CBD5E1;border-radius:8px;font-family:monospace;font-size:12px;"></textarea>
        <div id="tg-csv-preview-box"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" onclick="window.TorchGrabAcademic.openMarksModal('${esc(examId)}')" style="background:#F1F5F9;color:#334155;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Back to Marks</button>
          <button type="button" onclick="window.TorchGrabAcademic.runCsvPreview('${esc(examId)}')" style="background:#10243A;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Validate &amp; Preview CSV</button>
          <button type="button" id="tg-csv-commit-btn" disabled onclick="window.TorchGrabAcademic.commitCsvImport('${esc(examId)}')" style="background:#128F88;color:#fff;opacity:0.5;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:not-allowed;">Confirm &amp; Import Valid Rows</button>
        </div>
      </div>`, '760px');
  }

  function loadCsvFile(input) {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ta = document.getElementById('tg-csv-textarea');
      if (ta) ta.value = String(reader.result || '');
    };
    reader.readAsText(file);
  }

  async function runCsvPreview(examId) {
    const csvText = document.getElementById('tg-csv-textarea')?.value || '';
    const box = document.getElementById('tg-csv-preview-box');
    const btn = document.getElementById('tg-csv-commit-btn');
    const res = await api(`/api/academic/examinations/${encodeURIComponent(examId)}/marks/import-preview`, {
      method: 'POST',
      body: JSON.stringify({ csvText })
    });
    if (!res.ok || !res.data?.success) {
      box.innerHTML = `<div style="padding:10px;background:#FEF2F2;border:1px solid #FCA5A5;border-radius:8px;color:#991B1B;font-weight:600;">${esc(res.data?.error || 'Preview failed.')}</div>`;
      return;
    }
    const d = res.data;
    STATE.activeCsvPreview = d;
    box.innerHTML = `
      <div style="padding:10px 12px;border-radius:8px;background:#F0FDFA;border:1px solid #99F6E4;margin-bottom:8px;font-size:12.5px;">
        <strong>Validation Summary:</strong> ${d.validCount} valid row(s) ready to import • ${d.rejectedCount} rejected row(s).
      </div>
      ${d.rejectedRows.length > 0 ? `<div style="padding:10px;background:#FEF2F2;border:1px solid #FCA5A5;border-radius:8px;margin-bottom:8px;font-size:12px;color:#991B1B;">
        <strong>Rejected Rows:</strong>
        ${d.rejectedRows.map(r => `<div>Row ${r.rowNumber} (${esc(r.identifier)}): ${esc(r.reason)}</div>`).join('')}
      </div>` : ''}
      ${d.validRows.length > 0 ? `<div style="max-height:160px;overflow-y:auto;border:1px solid #E2E8F0;border-radius:8px;">
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead><tr style="background:#F8FAFC;text-align:left;"><th style="padding:6px 8px;">Student</th><th style="padding:6px 8px;">Marks</th><th style="padding:6px 8px;">%</th><th style="padding:6px 8px;">Status</th></tr></thead>
          <tbody>${d.validRows.map(r => `<tr style="border-top:1px solid #E2E8F0;"><td style="padding:6px 8px;">${esc(r.studentName)}</td><td style="padding:6px 8px;">${r.marksObtained ?? '—'}</td><td style="padding:6px 8px;">${r.percentage !== null ? `${r.percentage}%` : '—'}</td><td style="padding:6px 8px;">${statusBadge(r.status)}</td></tr>`).join('')}</tbody>
        </table>
      </div>` : ''}`;
    if (d.validCount > 0 && btn) {
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.style.cursor = 'pointer';
    }
  }

  async function commitCsvImport(examId) {
    const csvText = document.getElementById('tg-csv-textarea')?.value || '';
    const res = await api(`/api/academic/examinations/${encodeURIComponent(examId)}/marks/import-commit`, {
      method: 'POST',
      body: JSON.stringify({ csvText })
    });
    if (!res.ok || !res.data?.success) {
      toast(res.data?.error || 'CSV import failed.', true);
      return;
    }
    toast(`Imported ${res.data.importedCount} validated student mark(s).`);
    openMarksModal(examId);
  }

  async function openPolicyModal() {
    const res = await api('/api/academic/policy');
    if (!res.ok || !res.data?.success) { toast('Could not load policy.', true); return; }
    const p = res.data.policy;
    openModal('School Grading Weighting & Early Support Policy', `
      <form onsubmit="window.TorchGrabAcademic.savePolicy(event)" style="display:grid;gap:12px;">
        <div style="font-size:12px;color:#475569;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px 12px;">
          Configure your school's official assessment weighting and early support alert thresholds. These are school-configured policies (not invented KICD mandates) and are transparently shown on report cards.
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Continuous Assessment Weight (%)</label>
            <input name="caWeightPct" type="number" min="0" max="100" value="${Math.round((p.caWeight || 0.4) * 100)}" required style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">End-of-Term Exam Weight (%)</label>
            <input name="examWeightPct" type="number" min="0" max="100" value="${Math.round((p.examWeight || 0.6) * 100)}" required style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Early Support Low-Score Threshold (%)</label>
            <input name="supportLowScoreThreshold" type="number" min="10" max="90" value="${esc(p.supportLowScoreThreshold ?? 50)}" required style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
          <div>
            <label style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;">Declining Performance Drop Alert (pts)</label>
            <input name="supportDeclineDropThreshold" type="number" min="5" max="50" value="${esc(p.supportDeclineDropThreshold ?? 10)}" required style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;">
          </div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer;">
          <input name="absentCountsAsZero" type="checkbox" ${p.absentCountsAsZero ? 'checked' : ''}>
          <span>Count Absent students as 0% (Default unchecked: absent learners are excluded from zero penalty)</span>
        </label>
        <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:6px;border-top:1px solid #E2E8F0;">
          <button type="button" onclick="window.TorchGrabAcademic.closeModal()" style="background:#F1F5F9;color:#334155;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Cancel</button>
          <button type="submit" style="background:#128F88;color:#fff;border:none;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Save School Policy</button>
        </div>
      </form>`, '600px');
  }

  async function savePolicy(e) {
    e.preventDefault();
    const f = e.target;
    const ca = Number(f.caWeightPct.value) / 100;
    const ex = Number(f.examWeightPct.value) / 100;
    if (Math.abs((ca + ex) - 1) > 0.01) {
      toast('CA Weight % and Exam Weight % must add up to 100%.', true);
      return;
    }
    const res = await api('/api/academic/policy', {
      method: 'POST',
      body: JSON.stringify({
        caWeight: ca,
        examWeight: ex,
        supportLowScoreThreshold: Number(f.supportLowScoreThreshold.value),
        supportDeclineDropThreshold: Number(f.supportDeclineDropThreshold.value),
        absentCountsAsZero: f.absentCountsAsZero.checked
      })
    });
    if (!res.ok || !res.data?.success) { toast(res.data?.error || 'Could not update policy.', true); return; }
    closeModal();
    toast('School grading & support policy saved.');
  }

  // ===========================================================================
  // SYSTEM 2: AUTOMATED KENYAN CBC STUDENT REPORT CARDS & PDF DOWNLOAD
  // ===========================================================================

  async function mountReportCardsView(containerId, { role = 'headteacher' } = {}) {
    STATE.rcRole = role;
    STATE.rcContainerId = containerId;
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `<div style="padding:28px;text-align:center;color:#64748B;">Loading Official Report Cards...</div>`;

    const meta = await ensureMeta(true);
    if (!STATE.rcFilters.academicYear) STATE.rcFilters.academicYear = String(meta.currentAcademicYear || 2026);
    if (!STATE.rcFilters.academicTerm) STATE.rcFilters.academicTerm = meta.currentTerm || 'Term 1';

    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(STATE.rcFilters)) if (v) qs.set(k, v);
    const res = await api('/api/academic/report-cards?' + qs.toString());
    if (!res.ok || !res.data?.success) {
      el.innerHTML = `<div style="padding:20px;border-radius:12px;background:#FEF2F2;color:#991B1B;font-weight:600;">${esc(res.data?.error || 'Could not load report cards.')}</div>`;
      return;
    }

    const rcs = res.data.reportCards || [];
    STATE.rcList = rcs;
    const isHT = role === 'headteacher';
    const classes = meta.classes || [];

    const rowsHtml = rcs.length === 0
      ? `<tr><td colspan="7" style="padding:28px;text-align:center;color:#64748B;">No generated report cards for this filter yet. ${isHT ? 'Select a term/class above and click <strong>Generate Report Cards</strong>.' : ''}</td></tr>`
      : rcs.map(rc => `
        <tr style="border-top:1px solid #E2E8F0;">
          <td style="padding:11px 10px;">
            <div style="font-weight:700;color:#10243A;">${esc(rc.studentName)}</div>
            <div style="font-size:11px;color:#64748B;">${esc(rc.admissionNumber)} • @${esc(rc.studentUsername)}</div>
          </td>
          <td style="padding:11px 10px;">
            <div style="font-weight:600;">${esc(rc.grade)} — ${esc(rc.className || '-')}</div>
            <div style="font-size:11px;color:#64748B;">${esc(rc.educationStage)}${rc.pathway ? ` • ${esc(rc.pathway)}` : ''}</div>
          </td>
          <td style="padding:11px 10px;font-weight:600;">${esc(rc.academicTerm)} ${esc(rc.academicYear)}</td>
          <td style="padding:11px 10px;">
            <div style="font-weight:800;color:#10243A;">${rc.overallAverage !== null ? `${rc.overallAverage}%` : '—'}</div>
            <div style="font-size:11px;color:#0D756F;font-weight:700;">${esc(rc.overallPerformanceCode || '')} ${esc(rc.overallPerformanceLabel || '')}</div>
          </td>
          <td style="padding:11px 10px;">
            ${statusBadge(rc.completenessStatus)}
            ${rc.missingItems?.length ? `<div style="font-size:10.5px;color:#92400E;margin-top:2px;">${rc.missingItems.length} pending item(s)</div>` : ''}
          </td>
          <td style="padding:11px 10px;">${statusBadge(rc.status)}</td>
          <td style="padding:11px 10px;">
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <button type="button" onclick="window.TorchGrabAcademic.openReportCardPreviewById('${esc(rc.id)}')" style="background:#10243A;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;">Preview &amp; Manage</button>
              <button type="button" onclick="window.TorchGrabAcademic.downloadReportCardPdf('${esc(rc.id)}')" style="background:#128F88;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;">PDF</button>
            </div>
          </td>
        </tr>`).join('');

    el.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">
        <div>
          <h2 style="margin:0;font-size:20px;font-weight:800;color:#10243A;">Automated Kenyan CBC Student Report Cards</h2>
          <p style="margin:3px 0 0 0;font-size:12.5px;color:#64748B;">Generated directly from approved examination records. Incomplete records are flagged automatically and blocked from official publication.</p>
        </div>
        ${isHT ? `
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" onclick="window.TorchGrabAcademic.generateBulkReportCards()" style="background:#128F88;color:#fff;border:none;border-radius:10px;padding:9px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">Generate Report Cards</button>
            <button type="button" onclick="window.TorchGrabAcademic.downloadBulkReportCardsPdf()" style="background:#10243A;color:#fff;border:none;border-radius:10px;padding:9px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">Download Bulk Class PDF</button>
          </div>` : ''}
      </div>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px;margin-bottom:16px;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Academic Year</label>
            <input type="number" value="${esc(STATE.rcFilters.academicYear)}" onchange="window.TorchGrabAcademic.setRcFilter('academicYear', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Academic Term</label>
            <select onchange="window.TorchGrabAcademic.setRcFilter('academicTerm', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
              ${['Term 1', 'Term 2', 'Term 3'].map(t => `<option value="${t}" ${STATE.rcFilters.academicTerm === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Grade</label>
            <select onchange="window.TorchGrabAcademic.setRcFilter('grade', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">${gradeOptionsHtml(STATE.rcFilters.grade)}</select>
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Class</label>
            <select onchange="window.TorchGrabAcademic.setRcFilter('classId', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
              <option value="">All Classes</option>
              ${classes.map(c => `<option value="${esc(c.id)}" ${STATE.rcFilters.classId === c.id ? 'selected' : ''}>${esc(c.name)} (${esc(c.grade)})</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px;">Status</label>
            <select onchange="window.TorchGrabAcademic.setRcFilter('status', this.value)" style="width:100%;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
              <option value="">All Statuses</option>
              ${['draft', 'approved', 'published'].map(st => `<option value="${st}" ${STATE.rcFilters.status === st ? 'selected' : ''}>${st.charAt(0).toUpperCase() + st.slice(1)}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;min-width:740px;">
            <thead><tr style="background:#10243A;color:#fff;text-align:left;">
              <th style="padding:10px;">Student</th><th style="padding:10px;">Grade &amp; Class</th><th style="padding:10px;">Term</th><th style="padding:10px;">Weighted Avg</th><th style="padding:10px;">Completeness</th><th style="padding:10px;">Status</th><th style="padding:10px;">Actions</th>
            </tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>`;
  }

  function setRcFilter(key, val) {
    STATE.rcFilters[key] = val;
    mountReportCardsView(STATE.rcContainerId, { role: STATE.rcRole });
  }

  async function generateBulkReportCards() {
    const payload = {
      academicYear: Number(STATE.rcFilters.academicYear || 2026),
      academicTerm: STATE.rcFilters.academicTerm || 'Term 1',
      grade: STATE.rcFilters.grade || undefined,
      classId: STATE.rcFilters.classId || undefined,
      bulk: true
    };
    const res = await api('/api/academic/report-cards/generate', { method: 'POST', body: JSON.stringify(payload) });
    if (!res.ok || !res.data?.success) {
      toast(res.data?.error || 'Could not generate report cards.', true);
      return;
    }
    toast(`Generated ${res.data.generatedCount} report card(s): ${res.data.completeCount} complete, ${res.data.incompleteCount} incomplete.`);
    mountReportCardsView(STATE.rcContainerId, { role: STATE.rcRole });
  }

  function downloadReportCardPdf(rcId) {
    downloadWithAuth(`/api/academic/report-cards/${encodeURIComponent(rcId)}/pdf`, `torch-grab-report-card-${rcId}.pdf`);
  }

  function downloadBulkReportCardsPdf() {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(STATE.rcFilters)) if (v) qs.set(k, v);
    downloadWithAuth(`/api/academic/report-cards/bulk-pdf?${qs.toString()}`, `torch-grab-class-report-cards.pdf`);
  }

  function openReportCardPreviewById(rcId) {
    const rc = STATE.rcList.find(x => x.id === rcId);
    if (rc) openReportCardPreview(rc, STATE.rcRole);
  }

  function openReportCardPreview(rc, role = 'student') {
    const isHT = role === 'headteacher';
    const isStaff = role === 'headteacher' || role === 'teacher';
    const isComplete = rc.completenessStatus === 'complete';
    const subjectsHtml = (rc.subjects || []).length === 0
      ? `<tr><td colspan="6" style="padding:18px;text-align:center;color:#64748B;">No approved examination records for this term yet.</td></tr>`
      : rc.subjects.map(s => `
        <tr style="border-top:1px solid #E2E8F0;">
          <td style="padding:8px;font-weight:700;color:#10243A;">${esc(s.subject)}</td>
          <td style="padding:8px;text-align:center;">${s.caAverage !== null ? `${s.caAverage}%` : '—'}</td>
          <td style="padding:8px;text-align:center;">${s.examAverage !== null ? `${s.examAverage}%` : '—'}</td>
          <td style="padding:8px;text-align:center;font-weight:800;color:#0D756F;">${s.finalPercentage !== null ? `${s.finalPercentage}%` : esc(s.status)}</td>
          <td style="padding:8px;text-align:center;font-weight:700;">${esc(s.performanceLevelCode || '—')}</td>
          <td style="padding:8px;font-size:12px;color:#475569;">${esc(s.teacherComment || s.performanceDescriptor || '—')}</td>
        </tr>`).join('');

    const html = `
      <div id="tg-printable-rc" style="border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;margin-bottom:14px;">
        <div style="background:#10243A;color:#fff;padding:16px 20px;border-bottom:4px solid #128F88;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <div style="font-size:10.5px;font-weight:800;letter-spacing:1px;color:#99F6E4;">TORCH GRAB • OFFICIAL CBC REPORT CARD</div>
            <div style="font-size:18px;font-weight:800;margin-top:2px;">${esc(rc.schoolName)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:800;font-size:14px;">${esc(rc.academicTerm)} • ${esc(rc.academicYear)}</div>
            <div style="margin-top:4px;">${statusBadge(rc.status)}</div>
          </div>
        </div>

        <div style="padding:16px 18px;background:#fff;">
          ${!isComplete ? `
            <div style="padding:10px 12px;border-radius:8px;background:#FFFBEB;border:1px solid #F59E0B;color:#92400E;margin-bottom:12px;font-size:12px;">
              <strong>Incomplete Academic Record:</strong> This report card cannot be approved or published until all missing/unapproved exams are resolved:
              <ul style="margin:4px 0 0 18px;padding:0;">${(rc.missingItems || []).map(m => `<li>${esc(m.reason || m.subject)}</li>`).join('')}</ul>
            </div>` : ''}

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;padding:12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:14px;font-size:12.5px;">
            <div><span style="color:#64748B;">Student:</span> <strong>${esc(rc.studentName)}</strong></div>
            <div><span style="color:#64748B;">Admission No:</span> <strong>${esc(rc.admissionNumber)}</strong></div>
            <div><span style="color:#64748B;">Grade / Stage:</span> <strong>${esc(rc.grade)} (${esc(rc.educationStage)})</strong></div>
            <div><span style="color:#64748B;">Class:</span> <strong>${esc(rc.className || '—')}</strong>${rc.pathway ? ` • ${esc(rc.pathway)}` : ''}</div>
            <div><span style="color:#64748B;">Overall Average:</span> <strong style="color:#0D756F;">${rc.overallAverage !== null ? `${rc.overallAverage}% (${rc.overallPerformanceCode || ''})` : 'Not Available'}</strong></div>
            <div><span style="color:#64748B;">Attendance:</span> <strong>${rc.attendanceSummary?.recorded ? `${rc.attendanceSummary.daysPresent}/${rc.attendanceSummary.totalSchoolDays} days` : 'Not recorded'}</strong></div>
          </div>

          <div style="overflow-x:auto;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:14px;">
            <table style="width:100%;border-collapse:collapse;font-size:12.5px;min-width:560px;">
              <thead><tr style="background:#10243A;color:#fff;">
                <th style="padding:8px;text-align:left;">Subject / Learning Area</th>
                <th style="padding:8px;text-align:center;">CA %</th>
                <th style="padding:8px;text-align:center;">Exam %</th>
                <th style="padding:8px;text-align:center;">Final %</th>
                <th style="padding:8px;text-align:center;">Band</th>
                <th style="padding:8px;text-align:left;">Teacher Observations</th>
              </tr></thead>
              <tbody>${subjectsHtml}</tbody>
            </table>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-bottom:14px;">
            <div style="padding:10px 12px;border-radius:10px;background:#F0FDFA;border:1px solid #99F6E4;">
              <div style="font-size:11px;font-weight:800;color:#0F766E;margin-bottom:4px;">AREAS OF STRENGTH</div>
              <div style="font-size:12px;color:#0F172A;">${rc.strengths?.length ? esc(rc.strengths.join(' • ')) : 'Consistent learner participation.'}</div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:#F8FAFC;border:1px solid #CBD5E1;">
              <div style="font-size:11px;font-weight:800;color:#1E3A5F;margin-bottom:4px;">AREAS FOR IMPROVEMENT</div>
              <div style="font-size:12px;color:#0F172A;">${rc.improvementAreas?.length ? esc(rc.improvementAreas.join(' • ')) : 'Continue steady CBC revision.'}</div>
            </div>
          </div>

          ${isStaff ? `
            <div style="display:grid;gap:10px;margin-bottom:12px;">
              <div>
                <label style="display:block;font-size:11.5px;font-weight:700;color:#10243A;margin-bottom:3px;">Class Teacher's Overall Comment</label>
                <textarea id="tg-rc-teacher-comment" rows="2" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;font-size:12.5px;">${esc(rc.teacherOverallComment || '')}</textarea>
              </div>
              ${isHT ? `
                <div>
                  <label style="display:block;font-size:11.5px;font-weight:700;color:#10243A;margin-bottom:3px;">Head Teacher's Comment</label>
                  <textarea id="tg-rc-ht-comment" rows="2" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;font-size:12.5px;">${esc(rc.headteacherComment || '')}</textarea>
                </div>` : ''}
              <div>
                <label style="display:block;font-size:11.5px;font-weight:700;color:#10243A;margin-bottom:3px;">Next Steps for Learning</label>
                <textarea id="tg-rc-next-steps" rows="2" style="width:100%;padding:8px;border:1px solid #CBD5E1;border-radius:8px;font-size:12.5px;">${esc(rc.nextSteps || '')}</textarea>
              </div>
            </div>
          ` : `
            <div style="display:grid;gap:8px;margin-bottom:12px;font-size:12.5px;">
              <div style="padding:10px;border:1px solid #E2E8F0;border-radius:8px;"><strong>Class Teacher Comment:</strong> ${esc(rc.teacherOverallComment || '—')}</div>
              <div style="padding:10px;border:1px solid #E2E8F0;border-radius:8px;"><strong>Head Teacher Comment:</strong> ${esc(rc.headteacherComment || '—')}</div>
              <div style="padding:10px;border:1px solid #E2E8F0;border-radius:8px;"><strong>Next Steps for Learning:</strong> ${esc(rc.nextSteps || '—')}</div>
            </div>`}

          <div style="font-size:11px;color:#64748B;border-top:1px solid #E2E8F0;padding-top:8px;">
            ${rc.approvedAt ? `Officially approved by <strong>${esc(rc.approvedByName)}</strong> on ${formatDate(rc.approvedAt)}.` : '<em>Pending official Head Teacher approval.</em>'}
            ${rc.publishedAt ? ` Published on ${formatDate(rc.publishedAt)}.` : ''}
          </div>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" onclick="window.TorchGrabAcademic.downloadReportCardPdf('${esc(rc.id)}')" style="background:#10243A;color:#fff;border:none;border-radius:8px;padding:9px 14px;font-weight:700;cursor:pointer;">Download Official PDF</button>
          <button type="button" onclick="window.print()" style="background:#F1F5F9;color:#1E293B;border:1px solid #CBD5E1;border-radius:8px;padding:9px 12px;font-weight:700;cursor:pointer;">Print</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${isStaff ? `<button type="button" onclick="window.TorchGrabAcademic.transitionReportCard('${esc(rc.id)}','comment')" style="background:#fff;color:#10243A;border:1px solid #10243A;border-radius:8px;padding:9px 12px;font-weight:700;cursor:pointer;">Save Comments</button>` : ''}
          ${isHT && rc.status === 'draft' ? `<button type="button" ${!isComplete ? 'disabled title="Complete all missing/unapproved exams first"' : ''} onclick="window.TorchGrabAcademic.transitionReportCard('${esc(rc.id)}','approve')" style="background:#0F766E;color:#fff;border:none;border-radius:8px;padding:9px 14px;font-weight:700;cursor:${isComplete ? 'pointer' : 'not-allowed'};opacity:${isComplete ? '1' : '0.45'};">Approve Report Card</button>` : ''}
          ${isHT && rc.status === 'approved' ? `<button type="button" onclick="window.TorchGrabAcademic.transitionReportCard('${esc(rc.id)}','publish')" style="background:#128F88;color:#fff;border:none;border-radius:8px;padding:9px 16px;font-weight:700;cursor:pointer;">Publish to Student &amp; Parent</button>` : ''}
        </div>
      </div>`;
    openModal(`Report Card — ${rc.studentName} (${rc.academicTerm} ${rc.academicYear})`, html, '900px');
  }

  async function transitionReportCard(rcId, action) {
    const payload = {
      action,
      teacherOverallComment: document.getElementById('tg-rc-teacher-comment')?.value,
      headteacherComment: document.getElementById('tg-rc-ht-comment')?.value,
      nextSteps: document.getElementById('tg-rc-next-steps')?.value
    };
    const res = await api(`/api/academic/report-cards/${encodeURIComponent(rcId)}/update`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (!res.ok || !res.data?.success) {
      toast(res.data?.error || 'Could not update report card.', true);
      return;
    }
    toast(action === 'publish' ? 'Report card published to student & linked parents.' : (action === 'approve' ? 'Report card officially approved.' : 'Comments saved.'));
    openReportCardPreview(res.data.reportCard, STATE.rcRole);
    if (STATE.rcContainerId) mountReportCardsView(STATE.rcContainerId, { role: STATE.rcRole });
  }

  // ===========================================================================
  // SYSTEM 3: STUDENT ACADEMIC RECORDS, EARLY SUPPORT & SCHOOL ACADEMIC INSIGHTS
  // ===========================================================================

  async function mountInsightsAndRecordsView(containerId, { role = 'headteacher' } = {}) {
    STATE.insightsContainerId = containerId;
    STATE.recordsRole = role;
    if (role !== 'headteacher') STATE.insightsTab = 'records';
    const el = document.getElementById(containerId);
    if (!el) return;

    const isHT = role === 'headteacher';
    const tabsHtml = isHT ? `
      <div style="display:flex;gap:8px;margin-bottom:16px;border-bottom:1px solid #E2E8F0;padding-bottom:10px;flex-wrap:wrap;">
        <button type="button" onclick="window.TorchGrabAcademic.switchInsightsTab('insights')" style="padding:8px 16px;border-radius:10px;border:none;font-size:12.5px;font-weight:700;cursor:pointer;background:${STATE.insightsTab === 'insights' ? '#10243A' : '#F1F5F9'};color:${STATE.insightsTab === 'insights' ? '#fff' : '#334155'};">School Academic Insights</button>
        <button type="button" onclick="window.TorchGrabAcademic.switchInsightsTab('records')" style="padding:8px 16px;border-radius:10px;border:none;font-size:12.5px;font-weight:700;cursor:pointer;background:${STATE.insightsTab === 'records' ? '#10243A' : '#F1F5F9'};color:${STATE.insightsTab === 'records' ? '#fff' : '#334155'};">Student Academic Records &amp; Support</button>
      </div>` : '';

    el.innerHTML = `${tabsHtml}<div id="tg-insights-body"><div style="padding:24px;text-align:center;color:#64748B;">Loading academic analytics...</div></div>`;
    if (isHT && STATE.insightsTab === 'insights') {
      await renderSchoolInsightsBody('tg-insights-body');
    } else {
      await renderStudentDirectoryBody('tg-insights-body', role);
    }
  }

  function switchInsightsTab(tab) {
    STATE.insightsTab = tab;
    mountInsightsAndRecordsView(STATE.insightsContainerId, { role: STATE.recordsRole });
  }

  async function renderSchoolInsightsBody(bodyId) {
    const bodyEl = document.getElementById(bodyId);
    if (!bodyEl) return;
    const meta = await ensureMeta();
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(STATE.insightsFilters)) if (v) qs.set(k, v);
    const res = await api('/api/academic/insights' + (qs.toString() ? `?${qs.toString()}` : ''));
    if (!res.ok || !res.data?.success) {
      bodyEl.innerHTML = `<div style="padding:18px;background:#FEF2F2;color:#991B1B;border-radius:10px;">${esc(res.data?.error || 'Could not load insights.')}</div>`;
      return;
    }
    const d = res.data;
    const ov = d.overview || {};
    const classes = meta.classes || [];

    bodyEl.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <div>
          <h2 style="margin:0;font-size:19px;font-weight:800;color:#10243A;">School Academic Insights</h2>
          <p style="margin:2px 0 0 0;font-size:12.5px;color:#64748B;">100% traceable aggregations calculated exclusively from Head Teacher approved and published academic records.</p>
        </div>
        <button type="button" onclick="window.TorchGrabAcademic.exportInsightsCsv()" style="background:#128F88;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;">Export Insights CSV</button>
      </div>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:12px;margin-bottom:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
        <select onchange="window.TorchGrabAcademic.setInsightFilter('academicTerm', this.value)" style="padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
          <option value="">All Terms</option>
          ${['Term 1', 'Term 2', 'Term 3'].map(t => `<option value="${t}" ${STATE.insightsFilters.academicTerm === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
        <select onchange="window.TorchGrabAcademic.setInsightFilter('grade', this.value)" style="padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">${gradeOptionsHtml(STATE.insightsFilters.grade)}</select>
        <select onchange="window.TorchGrabAcademic.setInsightFilter('classId', this.value)" style="padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
          <option value="">All Classes</option>
          ${classes.map(c => `<option value="${esc(c.id)}" ${STATE.insightsFilters.classId === c.id ? 'selected' : ''}>${esc(c.name)} (${esc(c.grade)})</option>`).join('')}
        </select>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px;margin-bottom:16px;">
        <div style="background:#fff;border:1px solid #E2E8F0;border-top:3px solid #128F88;border-radius:12px;padding:14px;">
          <div style="font-size:11px;font-weight:700;color:#64748B;">OVERALL SCHOOL AVG</div>
          <div style="font-size:24px;font-weight:800;color:#10243A;margin-top:4px;">${ov.overallSchoolAverage !== null ? `${ov.overallSchoolAverage}%` : '—'}</div>
          <div style="font-size:11px;color:#0D756F;font-weight:700;">${esc(ov.overallPerformanceBand?.label || 'Awaiting approved marks')}</div>
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-top:3px solid #10243A;border-radius:12px;padding:14px;">
          <div style="font-size:11px;font-weight:700;color:#64748B;">STUDENTS ASSESSED</div>
          <div style="font-size:24px;font-weight:800;color:#10243A;margin-top:4px;">${ov.uniqueStudentsAssessed ?? 0}</div>
          <div style="font-size:11px;color:#64748B;">${ov.approvedResultCount ?? 0} approved result(s)</div>
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-top:3px solid #0284C7;border-radius:12px;padding:14px;">
          <div style="font-size:11px;font-weight:700;color:#64748B;">PUBLISHED EXAMS</div>
          <div style="font-size:24px;font-weight:800;color:#10243A;margin-top:4px;">${ov.publishedExaminations ?? 0} / ${ov.totalExaminations ?? 0}</div>
          <div style="font-size:11px;color:#64748B;">${ov.pendingApprovalExaminations ?? 0} pending approval</div>
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-top:3px solid #D97706;border-radius:12px;padding:14px;">
          <div style="font-size:11px;font-weight:700;color:#64748B;">ACADEMIC SUPPORT</div>
          <div style="font-size:24px;font-weight:800;color:#B45309;margin-top:4px;">${ov.studentsNeedingSupportCount ?? 0}</div>
          <div style="font-size:11px;color:#64748B;">${ov.openInterventionsCount ?? 0} active intervention(s)</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-bottom:16px;">
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
          <h3 style="margin:0 0 10px 0;font-size:14px;font-weight:800;color:#10243A;">Performance by Subject</h3>
          ${renderBarChartSvg(d.bySubject, { valueKey: 'averagePercentage', labelKey: 'label', subKey: 'performanceLevelCode' })}
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
          <h3 style="margin:0 0 10px 0;font-size:14px;font-weight:800;color:#10243A;">Performance by Grade</h3>
          ${renderBarChartSvg(d.byGrade, { valueKey: 'averagePercentage', labelKey: 'label', subKey: 'performanceLevelCode' })}
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
          <h3 style="margin:0 0 10px 0;font-size:14px;font-weight:800;color:#10243A;">Performance by Class</h3>
          ${renderBarChartSvg(d.byClass, { valueKey: 'averagePercentage', labelKey: 'label', subKey: 'performanceLevelCode' })}
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
          <h3 style="margin:0 0 10px 0;font-size:14px;font-weight:800;color:#10243A;">Historical Term Comparison</h3>
          ${renderTrendLineSvg(d.byTerm, { labelKey: 'label', valueKey: 'averagePercentage' })}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
          <h3 style="margin:0 0 8px 0;font-size:14px;font-weight:800;color:#92400E;">Students Flagged for Early Academic Support</h3>
          ${(d.studentsNeedingSupport || []).length === 0
            ? `<div style="font-size:12px;color:#64748B;">No students currently fall below the school support threshold (${esc(d.policy?.supportLowScoreThreshold ?? 50)}%).</div>`
            : d.studentsNeedingSupport.map(s => `
              <div style="padding:9px;border:1px solid #FDE68A;background:#FFFBEB;border-radius:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <div style="font-weight:700;color:#10243A;">${esc(s.studentName)} <span style="font-weight:500;color:#64748B;">(${esc(s.grade)})</span></div>
                  <div style="font-size:11.5px;color:#92400E;">${esc(s.reason)}</div>
                </div>
                <button type="button" onclick="window.TorchGrabAcademic.openStudentProfileModal('${esc(s.studentUserId)}')" style="background:#10243A;color:#fff;border:none;border-radius:7px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;">Profile</button>
              </div>`).join('')}
        </div>
        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
          <h3 style="margin:0 0 8px 0;font-size:14px;font-weight:800;color:#0F766E;">Improving vs. Declining Trends</h3>
          <div style="font-size:11.5px;font-weight:700;color:#0F766E;margin-bottom:4px;">Improving (+5 pts or more)</div>
          ${(d.studentsImproving || []).length === 0 ? `<div style="font-size:12px;color:#64748B;margin-bottom:10px;">Insufficient multi-assessment improvement data yet.</div>` : d.studentsImproving.map(s => `<div style="font-size:12px;padding:4px 0;border-bottom:1px solid #F1F5F9;"><strong>${esc(s.studentName)}</strong> (${esc(s.grade)}): +${s.deltaPct} pts (latest ${s.latestPct}%)</div>`).join('')}
          <div style="font-size:11.5px;font-weight:700;color:#B45309;margin:10px 0 4px 0;">Declining (alert threshold)</div>
          ${(d.studentsDeclining || []).length === 0 ? `<div style="font-size:12px;color:#64748B;">No significant multi-assessment declines detected.</div>` : d.studentsDeclining.map(s => `<div style="font-size:12px;padding:4px 0;border-bottom:1px solid #F1F5F9;"><strong>${esc(s.studentName)}</strong> (${esc(s.grade)}): ${s.deltaPct} pts (latest ${s.latestPct}%)</div>`).join('')}
        </div>
      </div>`;
  }

  function setInsightFilter(key, val) {
    STATE.insightsFilters[key] = val;
    renderSchoolInsightsBody('tg-insights-body');
  }

  function exportInsightsCsv() {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(STATE.insightsFilters)) if (v) qs.set(k, v);
    downloadWithAuth('/api/academic/insights/export' + (qs.toString() ? `?${qs.toString()}` : ''), 'torch-grab-school-academic-insights.csv');
  }

  async function renderStudentDirectoryBody(bodyId, role) {
    const bodyEl = document.getElementById(bodyId);
    if (!bodyEl) return;
    const meta = await ensureMeta();
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(STATE.recordsFilters)) if (v) qs.set(k, v);
    const res = await api('/api/academic/students' + (qs.toString() ? `?${qs.toString()}` : ''));
    if (!res.ok || !res.data?.success) {
      bodyEl.innerHTML = `<div style="padding:18px;background:#FEF2F2;color:#991B1B;border-radius:10px;">${esc(res.data?.error || 'Could not load students.')}</div>`;
      return;
    }
    const students = res.data.students || [];
    const classes = meta.classes || [];

    bodyEl.innerHTML = `
      <div style="margin-bottom:14px;">
        <h2 style="margin:0;font-size:19px;font-weight:800;color:#10243A;">Central Student Academic Records &amp; Support</h2>
        <p style="margin:2px 0 0 0;font-size:12.5px;color:#64748B;">Inspect individual learner profiles, subject mastery, historical snapshots, early academic support indicators, and intervention logs.</p>
      </div>
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:12px;margin-bottom:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;">
        <select onchange="window.TorchGrabAcademic.setRecordFilter('grade', this.value)" style="padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">${gradeOptionsHtml(STATE.recordsFilters.grade)}</select>
        <select onchange="window.TorchGrabAcademic.setRecordFilter('classId', this.value)" style="padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
          <option value="">All Classes</option>
          ${classes.map(c => `<option value="${esc(c.id)}" ${STATE.recordsFilters.classId === c.id ? 'selected' : ''}>${esc(c.name)} (${esc(c.grade)})</option>`).join('')}
        </select>
        <input type="text" value="${esc(STATE.recordsFilters.search)}" placeholder="Search student name..." onchange="window.TorchGrabAcademic.setRecordFilter('search', this.value)" style="padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;">
      </div>
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;min-width:680px;">
            <thead><tr style="background:#10243A;color:#fff;text-align:left;">
              <th style="padding:10px;">Student</th><th style="padding:10px;">Grade &amp; Classes</th><th style="padding:10px;">Approved Avg</th><th style="padding:10px;">Reports</th><th style="padding:10px;">Support Status</th><th style="padding:10px;">Action</th>
            </tr></thead>
            <tbody>
              ${students.length === 0
                ? `<tr><td colspan="6" style="padding:24px;text-align:center;color:#64748B;">No enrolled students match the selected filters.</td></tr>`
                : students.map(s => `
                  <tr style="border-top:1px solid #E2E8F0;">
                    <td style="padding:10px;"><div style="font-weight:700;color:#10243A;">${esc(s.studentName)}</div><div style="font-size:11px;color:#64748B;">@${esc(s.studentUsername)}</div></td>
                    <td style="padding:10px;"><div>${esc(s.grade)}</div><div style="font-size:11px;color:#64748B;">${s.classes.map(c => esc(c.className)).join(', ') || 'No active class'}</div></td>
                    <td style="padding:10px;font-weight:800;color:#0D756F;">${s.approvedExamAverage !== null ? `${s.approvedExamAverage}% (${esc(s.performanceLevelCode)})` : '—'} <span style="font-weight:400;color:#64748B;font-size:11px;">(${s.approvedExamCount} exam)</span></td>
                    <td style="padding:10px;">${s.reportCardsCount}</td>
                    <td style="padding:10px;">${s.needsSupportFlag ? `<span style="background:#FEF3C7;color:#92400E;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;">Support Recommended</span>` : `<span style="color:#64748B;font-size:11.5px;">On Track</span>`} ${s.openInterventionsCount ? `<span style="font-size:11px;color:#0369A1;font-weight:700;">• ${s.openInterventionsCount} log</span>` : ''}</td>
                    <td style="padding:10px;"><button type="button" onclick="window.TorchGrabAcademic.openStudentProfileModal('${esc(s.studentUserId)}')" style="background:#10243A;color:#fff;border:none;border-radius:8px;padding:6px 11px;font-size:11.5px;font-weight:700;cursor:pointer;">Academic Profile</button></td>
                  </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function setRecordFilter(key, val) {
    STATE.recordsFilters[key] = val;
    renderStudentDirectoryBody('tg-insights-body', STATE.recordsRole);
  }

  async function openStudentProfileModal(studentUserId) {
    openModal('Loading Student Academic Profile...', `<div style="padding:30px;text-align:center;color:#64748B;">Retrieving verified school records...</div>`, '1020px');
    const res = await api(`/api/academic/students/${encodeURIComponent(studentUserId)}/profile`);
    if (!res.ok || !res.data?.success) {
      openModal('Error', `<div style="color:#991B1B;font-weight:600;">${esc(res.data?.error || 'Could not load student profile.')}</div>`, '520px');
      return;
    }
    const { student: stu, analytics: an, examResults = [], reportCards = [], supportIndicators = [], interventions = [] } = res.data;

    const termPoints = (an.termProgression || []).map(t => ({
      label: `${t.academicTerm} ${t.academicYear}`,
      averagePercentage: t.overallAverage
    }));

    const html = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;padding:12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;margin-bottom:14px;">
        <div><div style="font-size:11px;color:#64748B;">LEARNER</div><div style="font-weight:800;color:#10243A;font-size:14px;">${esc(stu.fullName)}</div><div style="font-size:11px;color:#64748B;">${esc(stu.admissionNumber)} • @${esc(stu.username)}</div></div>
        <div><div style="font-size:11px;color:#64748B;">GRADE &amp; STAGE</div><div style="font-weight:700;color:#10243A;">${esc(stu.grade)}</div><div style="font-size:11px;color:#64748B;">${esc(stu.educationStage)} • ${esc(stu.enrolmentStatus)}</div></div>
        <div><div style="font-size:11px;color:#64748B;">APPROVED EXAM AVG</div><div style="font-weight:800;color:#0D756F;font-size:18px;">${an.overallExamAverage !== null ? `${an.overallExamAverage}%` : '—'}</div><div style="font-size:11px;color:#64748B;">${an.totalApprovedExams} approved exam(s)</div></div>
        <div><div style="font-size:11px;color:#64748B;">HOMEWORK &amp; LESSONS</div><div style="font-weight:700;color:#10243A;">HW: ${an.homeworkSummary?.completionRate !== null ? `${an.homeworkSummary.completionRate}%` : '—'}</div><div style="font-size:11px;color:#64748B;">${an.lessonsCompleted} lessons • ${an.competencyRecordsCount} competencies</div></div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:14px;">
        <div style="border:1px solid #E2E8F0;border-radius:12px;padding:12px;">
          <div style="font-weight:800;font-size:13px;color:#10243A;margin-bottom:8px;">Subject Averages</div>
          ${renderBarChartSvg(an.subjectAverages, { valueKey: 'averagePercentage', labelKey: 'subject', subKey: 'performanceLevelCode' })}
        </div>
        <div style="border:1px solid #E2E8F0;border-radius:12px;padding:12px;">
          <div style="font-weight:800;font-size:13px;color:#10243A;margin-bottom:8px;">Historical Term Progression</div>
          ${renderTrendLineSvg(termPoints, { labelKey: 'label', valueKey: 'averagePercentage' })}
        </div>
      </div>

      ${supportIndicators.length > 0 ? `
        <div style="margin-bottom:14px;padding:12px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;">
          <div style="font-weight:800;font-size:13px;color:#92400E;margin-bottom:6px;">Early Academic Support Indicators (Constructive Guidance)</div>
          ${supportIndicators.map(ind => `<div style="font-size:12px;color:#78350F;margin-bottom:4px;"><strong>${esc(ind.title)}:</strong> ${esc(ind.explanation)}</div>`).join('')}
        </div>` : ''}

      <div style="border:1px solid #E2E8F0;border-radius:12px;padding:12px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div style="font-weight:800;font-size:13px;color:#10243A;">Academic Support Interventions &amp; Follow-Up Log</div>
        </div>
        <form onsubmit="window.TorchGrabAcademic.submitIntervention(event,'${esc(stu.studentUserId)}')" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;padding:10px;background:#F8FAFC;border-radius:8px;margin-bottom:10px;">
          <input name="triggerReason" required placeholder="Observation / support trigger..." style="padding:7px;border:1px solid #CBD5E1;border-radius:7px;font-size:12px;">
          <input name="recommendation" required placeholder="Support recommendation..." style="padding:7px;border:1px solid #CBD5E1;border-radius:7px;font-size:12px;">
          <input name="followUpNotes" placeholder="Intervention plan / follow-up note..." style="padding:7px;border:1px solid #CBD5E1;border-radius:7px;font-size:12px;">
          <input name="reviewDate" type="date" style="padding:7px;border:1px solid #CBD5E1;border-radius:7px;font-size:12px;">
          <button type="submit" style="background:#128F88;color:#fff;border:none;border-radius:7px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;">+ Record Support Log</button>
        </form>
        ${interventions.length === 0
          ? `<div style="font-size:12px;color:#64748B;">No support interventions recorded yet.</div>`
          : interventions.map(iv => `
            <div style="padding:8px 10px;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:6px;font-size:12px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;">
              <div>
                <div><strong>${esc(iv.trigger_reason)}</strong> ${statusBadge(iv.status)}</div>
                <div style="color:#334155;">Recommendation: ${esc(iv.recommendation)} ${iv.follow_up_notes ? `• Notes: ${esc(iv.follow_up_notes)}` : ''}</div>
                <div style="font-size:11px;color:#64748B;">Recorded by ${esc(iv.created_by_name)} • Review: ${esc(iv.review_date || 'Not set')}</div>
              </div>
              ${iv.status !== 'resolved' ? `<button type="button" onclick="window.TorchGrabAcademic.resolveIntervention('${esc(iv.id)}','${esc(stu.studentUserId)}')" style="background:#F0FDFA;color:#0F766E;border:1px solid #99F6E4;border-radius:7px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;align-self:center;">Mark Resolved</button>` : ''}
            </div>`).join('')}
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">
        <div style="border:1px solid #E2E8F0;border-radius:12px;padding:12px;">
          <div style="font-weight:800;font-size:13px;color:#10243A;margin-bottom:8px;">Examination Results (${examResults.length})</div>
          <div style="max-height:220px;overflow-y:auto;">
            ${examResults.length === 0 ? `<div style="font-size:12px;color:#64748B;">No examination results recorded yet.</div>` : examResults.map(r => `
              <div style="padding:7px 0;border-bottom:1px solid #F1F5F9;display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;">
                <div><strong>${esc(r.subject)}</strong> — ${esc(r.examName)}<div style="font-size:11px;color:#64748B;">${esc(r.academicTerm)} ${esc(r.academicYear)}</div></div>
                <div style="text-align:right;"><strong>${r.percentage !== null ? `${r.percentage}%` : '—'}</strong> ${statusBadge(r.status)}</div>
              </div>`).join('')}
          </div>
        </div>
        <div style="border:1px solid #E2E8F0;border-radius:12px;padding:12px;">
          <div style="font-weight:800;font-size:13px;color:#10243A;margin-bottom:8px;">Official Report Cards (${reportCards.length})</div>
          ${reportCards.length === 0 ? `<div style="font-size:12px;color:#64748B;">No report cards generated yet.</div>` : reportCards.map(rc => `
            <div style="padding:8px;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div><div style="font-weight:700;color:#10243A;">${esc(rc.academicTerm)} ${esc(rc.academicYear)}</div><div style="font-size:11px;color:#64748B;">Avg: ${rc.overallAverage !== null ? `${rc.overallAverage}%` : '—'} • ${statusBadge(rc.status)}</div></div>
              <button type="button" onclick="window.TorchGrabAcademic.downloadReportCardPdf('${esc(rc.id)}')" style="background:#128F88;color:#fff;border:none;border-radius:7px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">Download PDF</button>
            </div>`).join('')}
        </div>
      </div>`;
    openModal(`Student Academic Record — ${stu.fullName}`, html, '1020px');
  }

  async function submitIntervention(e, studentUserId) {
    e.preventDefault();
    const f = e.target;
    const res = await api('/api/academic/interventions', {
      method: 'POST',
      body: JSON.stringify({
        studentUserId,
        triggerReason: f.triggerReason.value.trim(),
        recommendation: f.recommendation.value.trim(),
        followUpNotes: f.followUpNotes.value.trim(),
        reviewDate: f.reviewDate.value
      })
    });
    if (!res.ok || !res.data?.success) { toast(res.data?.error || 'Could not save intervention.', true); return; }
    toast('Academic support intervention recorded.');
    openStudentProfileModal(studentUserId);
  }

  async function resolveIntervention(id, studentUserId) {
    const note = prompt('Record progress following intervention:') || 'Learner showed improved engagement.';
    const res = await api('/api/academic/interventions', {
      method: 'POST',
      body: JSON.stringify({ id, status: 'resolved', progressAfterIntervention: note })
    });
    if (!res.ok || !res.data?.success) { toast(res.data?.error || 'Update failed.', true); return; }
    toast('Intervention marked as resolved.');
    openStudentProfileModal(studentUserId);
  }

  // ===========================================================================
  // STUDENT & PARENT PORTALS: PUBLISHED RESULTS & REPORT CARDS (READ-ONLY)
  // ===========================================================================

  async function mountPublishedAcademicView(containerId, { role = 'student', studentIdentifier = 'me' } = {}) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `<div style="padding:28px;text-align:center;color:#64748B;">Loading published examination results &amp; official report cards...</div>`;

    const ident = role === 'student' ? 'me' : encodeURIComponent(studentIdentifier || '');
    if (!ident) {
      el.innerHTML = `<div style="padding:24px;text-align:center;color:#64748B;background:#F8FAFC;border-radius:12px;border:1px solid #E2E8F0;">Select a linked child to view their published examination results and official report cards.</div>`;
      return;
    }

    const res = await api(`/api/academic/students/${ident}/profile`);
    if (!res.ok || !res.data?.success) {
      el.innerHTML = `<div style="padding:18px;background:#FEF2F2;border:1px solid #FCA5A5;color:#991B1B;border-radius:12px;font-weight:600;">${esc(res.data?.error || 'Unable to load published academic records.')}</div>`;
      return;
    }

    const { student: stu = {}, analytics: an = {}, examResults = [], reportCards = [] } = res.data;
    // Cache report cards locally so preview button can open them cleanly
    STATE.rcList = reportCards;
    const termPoints = (an.termProgression || []).map(t => ({ label: `${t.academicTerm} ${t.academicYear}`, averagePercentage: t.overallAverage }));

    el.innerHTML = `
      <div style="display:grid;gap:16px;">
        <div style="background:linear-gradient(135deg,#10243A 0%,#0D756F 100%);color:#fff;border-radius:16px;padding:18px 22px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:0.9px;color:#99F6E4;text-transform:uppercase;">Torch Grab Official Academic Records</div>
            <h2 style="margin:3px 0 0 0;font-size:20px;font-weight:800;color:#fff;">${role === 'parent' ? `${esc(stu.fullName || studentIdentifier)}'s Published Results & Report Cards` : 'My Published Results & Report Cards'}</h2>
            <div style="font-size:12.5px;color:#CCFBF1;margin-top:3px;">${esc(stu.schoolName || 'School enrolment pending')} ${stu.grade ? `• ${esc(stu.grade)}` : ''}</div>
          </div>
          <div style="display:flex;gap:16px;flex-wrap:wrap;">
            <div style="background:rgba(255,255,255,0.14);padding:10px 14px;border-radius:12px;text-align:center;">
              <div style="font-size:10px;text-transform:uppercase;color:#CCFBF1;font-weight:700;">Published Average</div>
              <div style="font-size:20px;font-weight:800;">${an.overallExamAverage !== null && an.overallExamAverage !== undefined ? `${an.overallExamAverage}%` : '—'}</div>
            </div>
            <div style="background:rgba(255,255,255,0.14);padding:10px 14px;border-radius:12px;text-align:center;">
              <div style="font-size:10px;text-transform:uppercase;color:#CCFBF1;font-weight:700;">Report Cards</div>
              <div style="font-size:20px;font-weight:800;">${reportCards.length}</div>
            </div>
          </div>
        </div>

        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
          <h3 style="margin:0 0 10px 0;font-size:15px;font-weight:800;color:#10243A;">Official Published Report Cards</h3>
          ${reportCards.length === 0
            ? `<div style="padding:18px;text-align:center;color:#64748B;background:#F8FAFC;border-radius:10px;font-size:12.5px;">No officially published report cards are available yet. Once your Head Teacher approves and publishes term report cards, they will appear here for viewing and PDF download.</div>`
            : `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
                ${reportCards.map(rc => `
                  <div style="border:1px solid #CBD5E1;border-top:3px solid #128F88;border-radius:12px;padding:14px;background:#F8FAFC;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <strong style="color:#10243A;font-size:14px;">${esc(rc.academicTerm)} ${esc(rc.academicYear)}</strong>
                      ${statusBadge(rc.status)}
                    </div>
                    <div style="font-size:12px;color:#475569;margin:6px 0;">${esc(rc.grade)} • ${esc(rc.className || '')}</div>
                    <div style="font-size:18px;font-weight:800;color:#0D756F;margin-bottom:10px;">${rc.overallAverage !== null ? `${rc.overallAverage}%` : '—'} <span style="font-size:12px;color:#10243A;font-weight:700;">${esc(rc.overallPerformanceLabel || '')}</span></div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      <button type="button" onclick="window.TorchGrabAcademic.openPublishedRc('${esc(rc.id)}','${esc(role)}')" style="background:#10243A;color:#fff;border:none;border-radius:8px;padding:7px 11px;font-size:12px;font-weight:700;cursor:pointer;">Preview</button>
                      <button type="button" onclick="window.TorchGrabAcademic.downloadReportCardPdf('${esc(rc.id)}')" style="background:#128F88;color:#fff;border:none;border-radius:8px;padding:7px 11px;font-size:12px;font-weight:700;cursor:pointer;">Download PDF</button>
                    </div>
                  </div>`).join('')}
              </div>`}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;">
          <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
            <h3 style="margin:0 0 10px 0;font-size:14px;font-weight:800;color:#10243A;">Subject Performance</h3>
            ${renderBarChartSvg(an.subjectAverages, { valueKey: 'averagePercentage', labelKey: 'subject', subKey: 'performanceLevelCode', emptyMsg: 'Published subject averages will appear here once examinations are published.' })}
          </div>
          <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
            <h3 style="margin:0 0 10px 0;font-size:14px;font-weight:800;color:#10243A;">Term-to-Term Academic Progress</h3>
            ${renderTrendLineSvg(termPoints, { labelKey: 'label', valueKey: 'averagePercentage' })}
          </div>
        </div>

        <div style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">
          <div style="padding:14px 16px;border-bottom:1px solid #E2E8F0;font-weight:800;color:#10243A;font-size:14px;">Published Examination Results (${examResults.length})</div>
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:12.5px;min-width:600px;">
              <thead><tr style="background:#10243A;color:#fff;text-align:left;">
                <th style="padding:9px 10px;">Subject</th><th style="padding:9px 10px;">Examination</th><th style="padding:9px 10px;">Term</th><th style="padding:9px 10px;">Marks</th><th style="padding:9px 10px;">% &amp; Band</th><th style="padding:9px 10px;">Teacher Comment</th>
              </tr></thead>
              <tbody>
                ${examResults.length === 0
                  ? `<tr><td colspan="6" style="padding:22px;text-align:center;color:#64748B;">No published examination results yet.</td></tr>`
                  : examResults.map(r => `
                    <tr style="border-top:1px solid #E2E8F0;">
                      <td style="padding:9px 10px;font-weight:700;color:#10243A;">${esc(r.subject)}</td>
                      <td style="padding:9px 10px;">${esc(r.examName)}</td>
                      <td style="padding:9px 10px;">${esc(r.academicTerm)} ${esc(r.academicYear)}</td>
                      <td style="padding:9px 10px;">${r.marksObtained !== null ? `${r.marksObtained}/${r.maxMarks}` : statusBadge(r.status)}</td>
                      <td style="padding:9px 10px;font-weight:800;color:#0D756F;">${r.percentage !== null ? `${r.percentage}% (${esc(r.performanceLevelCode || '')})` : '—'}</td>
                      <td style="padding:9px 10px;color:#475569;">${esc(r.teacherComment || '—')}</td>
                    </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
  }

  function openPublishedRc(rcId, role) {
    const rc = (STATE.rcList || []).find(x => x.id === rcId);
    if (rc) openReportCardPreview(rc, role);
  }

  global.TorchGrabAcademic = {
    closeModal,
    mountExaminationsView,
    setExamFilter,
    toggleExamViewMode,
    exportExamCsv,
    exportTimetable,
    openCreateExamModal,
    syncSubjectFromClass,
    submitCreateExam,
    openEditExamModal,
    submitUpdateExam,
    openMarksModal,
    recalcMarkRow,
    saveDraftMarks,
    submitExamForApproval,
    reviewExam,
    openAmendModal,
    submitAmendment,
    openCsvImportModal,
    loadCsvFile,
    runCsvPreview,
    commitCsvImport,
    openPolicyModal,
    savePolicy,
    mountReportCardsView,
    setRcFilter,
    generateBulkReportCards,
    downloadReportCardPdf,
    downloadBulkReportCardsPdf,
    openReportCardPreviewById,
    openReportCardPreview,
    transitionReportCard,
    mountInsightsAndRecordsView,
    switchInsightsTab,
    setInsightFilter,
    exportInsightsCsv,
    setRecordFilter,
    openStudentProfileModal,
    submitIntervention,
    resolveIntervention,
    mountPublishedAcademicView,
    openPublishedRc
  };
})(window);

/**
 * Torch Grab — Digital Teacher Workspace UI
 * Powers three persistent, Kenyan CBC-aligned teacher productivity modules in teacher.html:
 *  1. Digital Lesson Planning (/api/teaching/lesson-plans)
 *  2. Schemes of Work & Genuine Teacher-Confirmed Syllabus Coverage (/api/teaching/schemes)
 *  3. Digital Teacher Track Books with Immutable Audit Trail & CSV Export (/api/teaching/track-book)
 * Also connects real school custom streams (/api/school/streams) into Create Class modal.
 */
(function () {
  'use strict';

  const GRADES_BY_STAGE = [
    { stage: 'Lower Primary (Grades 1–3)', grades: ['Grade 1', 'Grade 2', 'Grade 3'] },
    { stage: 'Upper Primary (Grades 4–6)', grades: ['Grade 4', 'Grade 5', 'Grade 6'] },
    { stage: 'Junior School (Grades 7–9)', grades: ['Grade 7', 'Grade 8', 'Grade 9'] },
    { stage: 'Senior School (Grades 10–12)', grades: ['Grade 10', 'Grade 11', 'Grade 12'] }
  ];

  const state = {
    meta: { subjects: [], strands: [], classes: [], streams: [], currentAcademicYear: 2026, currentTerm: 'Term 1' },
    plans: [],
    schemes: [],
    activeScheme: null,
    trackEntries: [],
    locks: new Set()
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function toast(msg, type) {
    if (typeof window.showToast === 'function') window.showToast(msg, type || 'success');
    else console.log('[TeacherTools]', type || 'info', msg);
  }

  function gradeOptionsHtml(selected) {
    return GRADES_BY_STAGE.map(g =>
      `<optgroup label="${esc(g.stage)}">${g.grades.map(gr =>
        `<option value="${esc(gr)}" ${gr === selected ? 'selected' : ''}>${esc(gr)}</option>`
      ).join('')}</optgroup>`
    ).join('');
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function getAuthHeaders(extra) {
    const h = Object.assign({ 'Content-Type': 'application/json' }, extra || {});
    try {
      const tok = localStorage.getItem('myro_teacher_session_token') || localStorage.getItem('myro_session_token');
      if (tok) h['Authorization'] = 'Bearer ' + tok;
    } catch (_e) {}
    return h;
  }

  async function apiFetch(url, opts) {
    const o = Object.assign({ credentials: 'include' }, opts || {});
    o.headers = getAuthHeaders(o.headers);
    const res = await fetch(url, o);
    const data = await res.json().catch(() => ({ success: false, error: 'Invalid server response' }));
    return { ok: res.ok, status: res.status, data };
  }

  async function loadCbcMetadata(grade, subject, pathway) {
    const qs = new URLSearchParams({ grade: grade || 'Grade 7' });
    if (subject) qs.set('subject', subject);
    if (pathway) qs.set('pathway', pathway);
    const { ok, data } = await apiFetch('/api/teaching/cbc-metadata?' + qs.toString());
    if (ok && data.success) {
      state.meta = data;
    }
    return state.meta;
  }

  function printHtmlWindow(title, bodyHtml) {
    const w = window.open('', '_blank', 'width=960,height=780');
    if (!w) { toast('Allow pop-ups to print or save as PDF.', 'error'); return; }
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)} — Torch Grab</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 24px; line-height: 1.5; }
        header { border-bottom: 2px solid #10243A; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; }
        h1 { margin: 0; font-size: 20px; color: #10243A; }
        .meta { font-size: 12px; color: #475569; margin-top: 4px; }
        table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 12px; }
        th, td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; vertical-align: top; }
        th { background: #f1f5f9; color: #10243A; font-weight: 700; }
        .sec { margin: 14px 0; }
        .sec h3 { margin: 0 0 6px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: #0D756F; }
        .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; background: #f8fafc; font-size: 13px; white-space: pre-wrap; }
        @media print { button { display: none; } }
      </style></head><body>
      <header>
        <div><h1>Torch Grab — ${esc(title)}</h1><div class="meta">Kenyan Competency-Based Curriculum (CBC) Official Teacher Record</div></div>
        <button onclick="window.print()" style="padding:8px 14px;background:#10243A;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Print / Save PDF</button>
      </header>
      ${bodyHtml}
    </body></html>`);
    w.document.close();
  }

  // ===========================================================================
  // MODULE 1: DIGITAL LESSON PLANNING
  // ===========================================================================
  async function mountLessonPlans(rootId) {
    const root = document.getElementById(rootId || 'teacher-lesson-plans-root');
    if (!root) return;

    root.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#128F88]">CBC Instructional Preparation</span>
            <h2 class="text-xl font-extrabold text-[#10243A]">Digital Lesson Planning</h2>
            <p class="text-xs text-slate-500">Prepare, save drafts, duplicate, and print KICD CBC-aligned lesson plans across Grades 1–12</p>
          </div>
          <button type="button" onclick="window.TeacherTools.openLessonPlanModal()" class="btn-action px-4 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 self-start sm:self-auto">
            <span>+ New Lesson Plan</span>
          </button>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <input id="lp-filter-search" type="text" placeholder="Search topic, strand, or subject…" oninput="window.TeacherTools.refreshLessonPlans()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#128F88]">
          <select id="lp-filter-grade" onchange="window.TeacherTools.refreshLessonPlans()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
            <option value="">All Grades (1–12)</option>${gradeOptionsHtml('')}
          </select>
          <select id="lp-filter-term" onchange="window.TeacherTools.refreshLessonPlans()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
            <option value="">All Terms</option>
            <option value="Term 1">Term 1</option>
            <option value="Term 2">Term 2</option>
            <option value="Term 3">Term 3</option>
          </select>
          <select id="lp-filter-status" onchange="window.TeacherTools.refreshLessonPlans()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="ready">Ready to Teach</option>
            <option value="delivered">Delivered</option>
          </select>
          <button type="button" onclick="window.TeacherTools.refreshLessonPlans()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-bold text-slate-700">Refresh List</button>
        </div>

        <div id="lp-list-container" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="col-span-full py-10 text-center text-xs text-slate-400">Loading your CBC lesson plans…</div>
        </div>
      </div>

      <!-- Lesson Plan Editor Modal -->
      <div id="modal-lesson-plan" class="hidden fixed inset-0 z-[90] bg-[#10243A]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 id="lp-modal-title" class="text-base font-extrabold text-[#10243A]">New CBC Lesson Plan</h3>
              <p class="text-xs text-slate-500">Structured for Kenyan CBC strands, sub-strands, learning outcomes &amp; formative assessment</p>
            </div>
            <button type="button" onclick="window.TeacherTools.closeModal('modal-lesson-plan')" class="text-slate-400 hover:text-slate-700 text-lg font-bold px-2">&times;</button>
          </div>
          <div id="lp-form-error" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"></div>
          <form id="form-lesson-plan" onsubmit="window.TeacherTools.submitLessonPlan(event)" class="space-y-3.5 text-xs">
            <input type="hidden" id="lp-id">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-grade">CBC Grade *</label>
                <select id="lp-grade" onchange="window.TeacherTools.syncLessonPlanCurriculum()" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">${gradeOptionsHtml('Grade 7')}</select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-subject">Subject *</label>
                <select id="lp-subject" onchange="window.TeacherTools.syncLessonPlanStrands()" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"></select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-term">Academic Term *</label>
                <select id="lp-term" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  <option value="Term 1">Term 1</option>
                  <option value="Term 2">Term 2</option>
                  <option value="Term 3">Term 3</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-strand">CBC Strand</label>
                <input id="lp-strand" list="lp-strand-datalist" type="text" placeholder="Select or enter CBC strand" class="w-full px-3 py-2 rounded-xl border border-slate-300">
                <datalist id="lp-strand-datalist"></datalist>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-substrand">Sub-Strand</label>
                <input id="lp-substrand" list="lp-substrand-datalist" type="text" placeholder="Select or enter sub-strand" class="w-full px-3 py-2 rounded-xl border border-slate-300">
                <datalist id="lp-substrand-datalist"></datalist>
              </div>
            </div>

            <div>
              <label class="block font-bold text-slate-700 mb-1" for="lp-topic">Lesson Topic *</label>
              <input id="lp-topic" type="text" required placeholder="e.g. Solving Linear Equations in One Unknown" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-date">Lesson Date *</label>
                <input id="lp-date" type="date" required value="${todayIso()}" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-duration">Duration (min)</label>
                <input id="lp-duration" type="number" min="15" max="240" value="40" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-stream">Stream</label>
                <select id="lp-stream" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"><option value="">Any stream</option></select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-status">Plan Status</label>
                <select id="lp-status" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  <option value="draft">Draft</option>
                  <option value="ready">Ready to Teach</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block font-bold text-slate-700 mb-1" for="lp-outcomes">Specific Learning Outcomes (one per line)</label>
              <textarea id="lp-outcomes" rows="3" placeholder="By the end of the lesson, the learner should be able to:&#10;1. Identify linear expressions&#10;2. Solve one-step equations accurately" class="w-full p-3 rounded-xl border border-slate-300"></textarea>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1" for="lp-experiences">Key Learning Experiences (Introduction, Lesson Development, Conclusion)</label>
              <textarea id="lp-experiences" rows="3" placeholder="Learners work in pairs to model equations using balance scales…" class="w-full p-3 rounded-xl border border-slate-300"></textarea>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-resources">Teaching &amp; Learning Resources</label>
                <textarea id="lp-resources" rows="2" placeholder="KICD Learner's Book, chalkboards, manipulatives, charts" class="w-full p-3 rounded-xl border border-slate-300"></textarea>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-assessment">Assessment Methods</label>
                <textarea id="lp-assessment" rows="2" placeholder="Observation checklist, oral questioning, 5-question exit ticket" class="w-full p-3 rounded-xl border border-slate-300"></textarea>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-competencies">Core Competencies &amp; Values</label>
                <input id="lp-competencies" type="text" placeholder="Critical thinking, Collaboration, Integrity" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="lp-notes">Teacher Reflection / Notes</label>
                <input id="lp-notes" type="text" placeholder="Remedial follow-up notes or lab safety reminders" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
            </div>

            <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onclick="window.TeacherTools.closeModal('modal-lesson-plan')" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50">Cancel</button>
              <button id="btn-submit-lesson-plan" type="submit" class="px-5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] disabled:opacity-50 text-white font-bold">Save Lesson Plan</button>
            </div>
          </form>
        </div>
      </div>
    `;

    await Promise.all([loadCbcMetadata('Grade 7'), refreshLessonPlans()]);
  }

  async function refreshLessonPlans() {
    const box = document.getElementById('lp-list-container');
    if (!box) return;
    const qs = new URLSearchParams();
    const s = document.getElementById('lp-filter-search')?.value.trim();
    const g = document.getElementById('lp-filter-grade')?.value;
    const t = document.getElementById('lp-filter-term')?.value;
    const st = document.getElementById('lp-filter-status')?.value;
    if (s) qs.set('search', s);
    if (g) qs.set('grade', g);
    if (t) qs.set('academicTerm', t);
    if (st) qs.set('status', st);

    const { ok, data } = await apiFetch('/api/teaching/lesson-plans?' + qs.toString());
    if (!ok || !data.success) {
      box.innerHTML = `<div class="col-span-full p-4 rounded-2xl bg-rose-50 text-rose-700 text-xs font-semibold">${esc(data.error || 'Could not load lesson plans.')}</div>`;
      return;
    }
    state.plans = data.lessonPlans || [];
    if (state.plans.length === 0) {
      box.innerHTML = `
        <div class="col-span-full p-10 rounded-3xl border-2 border-dashed border-slate-200 bg-white text-center space-y-2">
          <p class="text-sm font-extrabold text-[#10243A]">No CBC lesson plans yet</p>
          <p class="text-xs text-slate-500">Create your first structured digital lesson plan with real KICD strands, learning outcomes, and assessment methods.</p>
          <button type="button" onclick="window.TeacherTools.openLessonPlanModal()" class="mt-2 px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold">+ Create Lesson Plan</button>
        </div>`;
      return;
    }

    box.innerHTML = state.plans.map(p => {
      const badge = p.status === 'delivered'
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
        : (p.status === 'ready' ? 'bg-teal-50 text-[#0F766E] border-teal-200' : 'bg-amber-50 text-amber-800 border-amber-200');
      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-3">
          <div class="space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="px-2 py-0.5 rounded-md bg-[#10243A] text-white text-[10px] font-bold">${esc(p.grade)}</span>
                <span class="px-2 py-0.5 rounded-md bg-teal-50 text-[#0F766E] text-[10px] font-bold">${esc(p.subject)}</span>
                <span class="text-[11px] text-slate-500">${esc(p.academicTerm)} ${esc(p.academicYear)}</span>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${badge}">${esc(p.status)}</span>
            </div>
            <h4 class="text-sm font-extrabold text-[#10243A]">${esc(p.topic)}</h4>
            <div class="text-[11px] text-slate-600">
              ${p.strand ? `<span><strong>Strand:</strong> ${esc(p.strand)}</span>` : ''}
              ${p.subStrand ? `<span> &bull; <strong>Sub-strand:</strong> ${esc(p.subStrand)}</span>` : ''}
            </div>
            <div class="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
              <span>Date: <strong>${esc(p.lessonDate)}</strong></span>
              <span>Duration: <strong>${p.durationMinutes} min</strong></span>
              ${p.streamName ? `<span>Stream: <strong>${esc(p.streamName)}</strong></span>` : ''}
            </div>
            ${Array.isArray(p.learningOutcomes) && p.learningOutcomes.length ? `<ul class="list-disc pl-4 text-[11px] text-slate-600 space-y-0.5">${p.learningOutcomes.slice(0, 2).map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100 text-[11px]">
            <button type="button" onclick="window.TeacherTools.openLessonPlanModal('${esc(p.id)}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#10243A] hover:text-white font-bold text-slate-700 transition">Edit</button>
            <button type="button" onclick="window.TeacherTools.duplicateLessonPlan('${esc(p.id)}')" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-slate-700 transition">Duplicate</button>
            <button type="button" onclick="window.TeacherTools.printLessonPlan('${esc(p.id)}')" class="px-3 py-1.5 rounded-lg border border-teal-200 text-[#0F766E] hover:bg-teal-50 font-bold transition">Print / PDF</button>
            <button type="button" onclick="window.TeacherTools.deleteLessonPlan('${esc(p.id)}')" class="ml-auto px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold transition">Delete</button>
          </div>
        </div>`;
    }).join('');
  }

  async function syncLessonPlanCurriculum(presetSubject) {
    const grade = document.getElementById('lp-grade')?.value || 'Grade 7';
    const meta = await loadCbcMetadata(grade, presetSubject || '');
    const subSel = document.getElementById('lp-subject');
    if (subSel) {
      const subs = meta.subjects && meta.subjects.length ? meta.subjects : ['Mathematics', 'English', 'Kiswahili', 'Integrated Science'];
      subSel.innerHTML = subs.map(s => `<option value="${esc(s)}" ${s === presetSubject ? 'selected' : ''}>${esc(s)}</option>`).join('');
    }
    const stmSel = document.getElementById('lp-stream');
    if (stmSel) {
      const prev = stmSel.value;
      stmSel.innerHTML = `<option value="">Any stream</option>` +
        (meta.streams || []).map(st => `<option value="${esc(st.id)}" data-name="${esc(st.displayName)}">${esc(st.displayName)}</option>`).join('');
      if (prev) stmSel.value = prev;
    }
    await syncLessonPlanStrands();
  }

  async function syncLessonPlanStrands() {
    const grade = document.getElementById('lp-grade')?.value || 'Grade 7';
    const subject = document.getElementById('lp-subject')?.value || '';
    const meta = await loadCbcMetadata(grade, subject);
    const dl1 = document.getElementById('lp-strand-datalist');
    const dl2 = document.getElementById('lp-substrand-datalist');
    if (dl1) {
      dl1.innerHTML = (meta.strands || []).map(st => `<option value="${esc(st.name)}"></option>`).join('');
    }
    if (dl2) {
      const subs = [];
      (meta.strands || []).forEach(st => (st.subStrands || []).forEach(ss => subs.push(ss)));
      dl2.innerHTML = subs.map(ss => `<option value="${esc(ss)}"></option>`).join('');
    }
  }

  async function openLessonPlanModal(planId) {
    const errEl = document.getElementById('lp-form-error');
    if (errEl) errEl.classList.add('hidden');
    const existing = planId ? state.plans.find(p => p.id === planId) : null;
    document.getElementById('lp-modal-title').textContent = existing ? 'Edit CBC Lesson Plan' : 'New CBC Lesson Plan';
    document.getElementById('lp-id').value = existing ? existing.id : '';
    document.getElementById('lp-grade').value = existing ? existing.grade : 'Grade 7';
    await syncLessonPlanCurriculum(existing ? existing.subject : '');
    if (existing) document.getElementById('lp-subject').value = existing.subject;
    document.getElementById('lp-term').value = existing ? existing.academicTerm : (state.meta.currentTerm || 'Term 1');
    document.getElementById('lp-strand').value = existing ? existing.strand : '';
    document.getElementById('lp-substrand').value = existing ? existing.subStrand : '';
    document.getElementById('lp-topic').value = existing ? existing.topic : '';
    document.getElementById('lp-date').value = existing ? existing.lessonDate : todayIso();
    document.getElementById('lp-duration').value = existing ? existing.durationMinutes : 40;
    document.getElementById('lp-stream').value = existing && existing.streamId ? existing.streamId : '';
    document.getElementById('lp-status').value = existing ? existing.status : 'draft';
    document.getElementById('lp-outcomes').value = existing && Array.isArray(existing.learningOutcomes) ? existing.learningOutcomes.join('\n') : '';
    document.getElementById('lp-experiences').value = existing ? existing.learningExperiences : '';
    document.getElementById('lp-resources').value = existing ? existing.resources : '';
    document.getElementById('lp-assessment').value = existing ? existing.assessmentMethods : '';
    document.getElementById('lp-competencies').value = existing ? existing.coreCompetencies : '';
    document.getElementById('lp-notes').value = existing ? existing.teacherNotes : '';
    document.getElementById('modal-lesson-plan').classList.remove('hidden');
  }

  async function submitLessonPlan(e) {
    e.preventDefault();
    if (state.locks.has('save-lp')) return;
    const errEl = document.getElementById('lp-form-error');
    const btn = document.getElementById('btn-submit-lesson-plan');
    if (errEl) errEl.classList.add('hidden');

    const id = document.getElementById('lp-id').value.trim();
    const stmSel = document.getElementById('lp-stream');
    const stmOpt = stmSel && stmSel.selectedOptions[0];
    const payload = {
      grade: document.getElementById('lp-grade').value,
      subject: document.getElementById('lp-subject').value,
      academicTerm: document.getElementById('lp-term').value,
      strand: document.getElementById('lp-strand').value.trim(),
      subStrand: document.getElementById('lp-substrand').value.trim(),
      topic: document.getElementById('lp-topic').value.trim(),
      lessonDate: document.getElementById('lp-date').value,
      durationMinutes: Number(document.getElementById('lp-duration').value || 40),
      streamId: stmSel?.value || null,
      streamName: stmOpt && stmOpt.value ? (stmOpt.dataset.name || stmOpt.textContent) : '',
      status: document.getElementById('lp-status').value,
      learningOutcomes: document.getElementById('lp-outcomes').value,
      learningExperiences: document.getElementById('lp-experiences').value.trim(),
      resources: document.getElementById('lp-resources').value.trim(),
      assessmentMethods: document.getElementById('lp-assessment').value.trim(),
      coreCompetencies: document.getElementById('lp-competencies').value.trim(),
      teacherNotes: document.getElementById('lp-notes').value.trim()
    };

    state.locks.add('save-lp');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
    try {
      const url = id ? ('/api/teaching/lesson-plans/' + encodeURIComponent(id)) : '/api/teaching/lesson-plans';
      const { ok, data } = await apiFetch(url, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      if (!ok || !data.success) {
        if (errEl) { errEl.textContent = data.error || 'Could not save lesson plan.'; errEl.classList.remove('hidden'); }
        return;
      }
      closeModal('modal-lesson-plan');
      toast(id ? 'Lesson plan updated.' : 'CBC Lesson Plan created.');
      await refreshLessonPlans();
    } finally {
      state.locks.delete('save-lp');
      if (btn) { btn.disabled = false; btn.textContent = 'Save Lesson Plan'; }
    }
  }

  async function duplicateLessonPlan(planId) {
    const { ok, data } = await apiFetch('/api/teaching/lesson-plans/' + encodeURIComponent(planId) + '/duplicate', { method: 'POST', body: '{}' });
    if (!ok || !data.success) { toast(data.error || 'Duplicate failed.', 'error'); return; }
    toast('Lesson plan duplicated as a new draft.');
    await refreshLessonPlans();
  }

  async function deleteLessonPlan(planId) {
    if (!confirm('Delete this lesson plan permanently?')) return;
    const { ok, data } = await apiFetch('/api/teaching/lesson-plans/' + encodeURIComponent(planId), { method: 'DELETE' });
    if (!ok || !data.success) { toast(data.error || 'Delete failed.', 'error'); return; }
    toast('Lesson plan deleted.');
    await refreshLessonPlans();
  }

  function printLessonPlan(planId) {
    const p = state.plans.find(x => x.id === planId);
    if (!p) return;
    printHtmlWindow(`Lesson Plan — ${p.topic}`, `
      <table>
        <tr><th>Grade</th><td>${esc(p.grade)} (${esc(p.educationStage)})</td><th>Subject</th><td>${esc(p.subject)}</td></tr>
        <tr><th>Term &amp; Year</th><td>${esc(p.academicTerm)} ${esc(p.academicYear)}</td><th>Date &amp; Duration</th><td>${esc(p.lessonDate)} (${p.durationMinutes} min)</td></tr>
        <tr><th>CBC Strand</th><td>${esc(p.strand || '—')}</td><th>Sub-Strand</th><td>${esc(p.subStrand || '—')}</td></tr>
        <tr><th>Teacher</th><td>${esc(p.teacherName)}</td><th>Stream</th><td>${esc(p.streamName || 'All')}</td></tr>
      </table>
      <div class="sec"><h3>Specific Learning Outcomes</h3><div class="box">${(p.learningOutcomes || []).map((o, i) => `${i + 1}. ${esc(o)}`).join('\n') || '—'}</div></div>
      <div class="sec"><h3>Key Learning Experiences</h3><div class="box">${esc(p.learningExperiences || '—')}</div></div>
      <div class="sec"><h3>Teaching &amp; Learning Resources</h3><div class="box">${esc(p.resources || '—')}</div></div>
      <div class="sec"><h3>Assessment Methods</h3><div class="box">${esc(p.assessmentMethods || '—')}</div></div>
      <div class="sec"><h3>Core Competencies &amp; Teacher Notes</h3><div class="box">${esc([p.coreCompetencies, p.teacherNotes].filter(Boolean).join('\n\n') || '—')}</div></div>
    `);
  }

  // ===========================================================================
  // MODULE 2: SCHEMES OF WORK & GENUINE SYLLABUS COVERAGE TRACKING
  // ===========================================================================
  async function mountSchemesOfWork(rootId) {
    const root = document.getElementById(rootId || 'teacher-schemes-root');
    if (!root) return;
    root.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#128F88]">CBC Term Planning &amp; Genuine Syllabus Coverage</span>
            <h2 class="text-xl font-extrabold text-[#10243A]">Schemes of Work</h2>
            <p class="text-xs text-slate-500">Organise term topics by week and confirm actual syllabus coverage — topics are never auto-marked by calendar date</p>
          </div>
          <button type="button" onclick="window.TeacherTools.openSchemeModal()" class="btn-action px-4 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm self-start sm:self-auto">+ New Scheme of Work</button>
        </div>
        <div id="sow-list-container" class="space-y-4">
          <div class="py-10 text-center text-xs text-slate-400">Loading schemes of work…</div>
        </div>
      </div>

      <!-- Create / Edit Scheme of Work Modal -->
      <div id="modal-scheme-work" class="hidden fixed inset-0 z-[90] bg-[#10243A]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 id="sow-modal-title" class="text-base font-extrabold text-[#10243A]">New Scheme of Work</h3>
              <p class="text-xs text-slate-500">Define weekly topics, learning outcomes, resources, and assessment methods</p>
            </div>
            <button type="button" onclick="window.TeacherTools.closeModal('modal-scheme-work')" class="text-slate-400 hover:text-slate-700 text-lg font-bold px-2">&times;</button>
          </div>
          <div id="sow-form-error" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"></div>
          <form onsubmit="window.TeacherTools.submitSchemeOfWork(event)" class="space-y-4 text-xs">
            <input type="hidden" id="sow-id">
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="sow-grade">Grade *</label>
                <select id="sow-grade" onchange="window.TeacherTools.syncSchemeSubjects()" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">${gradeOptionsHtml('Grade 7')}</select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="sow-subject">Subject *</label>
                <select id="sow-subject" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"></select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="sow-term">Term *</label>
                <select id="sow-term" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  <option value="Term 1">Term 1</option><option value="Term 2">Term 2</option><option value="Term 3">Term 3</option>
                </select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="sow-year">Year *</label>
                <input id="sow-year" type="number" min="2024" max="2035" value="2026" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1" for="sow-title">Scheme Title</label>
              <input id="sow-title" type="text" placeholder="e.g. Grade 7 Mathematics — Term 1 2026 Scheme of Work" class="w-full px-3 py-2 rounded-xl border border-slate-300">
            </div>
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="font-extrabold text-[#10243A]">Weekly Breakdown *</label>
                <button type="button" onclick="window.TeacherTools.addSchemeWeekRow()" class="px-3 py-1.5 rounded-lg bg-[#10243A] text-white font-bold text-[11px]">+ Add Week</button>
              </div>
              <div id="sow-weeks-editor" class="space-y-2.5"></div>
            </div>
            <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onclick="window.TeacherTools.closeModal('modal-scheme-work')" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold">Cancel</button>
              <button id="btn-submit-sow" type="submit" class="px-5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] disabled:opacity-50 text-white font-bold">Save Scheme of Work</button>
            </div>
          </form>
        </div>
      </div>
    `;
    await Promise.all([loadCbcMetadata('Grade 7'), refreshSchemes()]);
  }

  async function refreshSchemes() {
    const box = document.getElementById('sow-list-container');
    if (!box) return;
    const { ok, data } = await apiFetch('/api/teaching/schemes');
    if (!ok || !data.success) {
      box.innerHTML = `<div class="p-4 rounded-2xl bg-rose-50 text-rose-700 text-xs font-semibold">${esc(data.error || 'Could not load schemes of work.')}</div>`;
      return;
    }
    state.schemes = data.schemes || [];
    if (state.schemes.length === 0) {
      box.innerHTML = `
        <div class="p-10 rounded-3xl border-2 border-dashed border-slate-200 bg-white text-center space-y-2">
          <p class="text-sm font-extrabold text-[#10243A]">No Schemes of Work created yet</p>
          <p class="text-xs text-slate-500">Build your weekly CBC scheme and track real teacher-confirmed syllabus coverage across the term.</p>
          <button type="button" onclick="window.TeacherTools.openSchemeModal()" class="mt-2 px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold">+ Create Scheme of Work</button>
        </div>`;
      return;
    }

    box.innerHTML = state.schemes.map(sc => {
      const cov = sc.coverage || { totalTopics: 0, completedCount: 0, inProgressCount: 0, notCoveredCount: 0, outstandingCount: 0, coveragePercentage: 0 };
      return `
        <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2 py-0.5 rounded-md bg-[#10243A] text-white text-[10px] font-bold">${esc(sc.grade)}</span>
                <span class="px-2 py-0.5 rounded-md bg-teal-50 text-[#0F766E] text-[10px] font-bold">${esc(sc.subject)}</span>
                <span class="text-xs text-slate-500 font-semibold">${esc(sc.academicTerm)} ${esc(sc.academicYear)}</span>
              </div>
              <h3 class="text-base font-extrabold text-[#10243A]">${esc(sc.title)}</h3>
              <div class="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
                <span><strong class="text-emerald-700">${cov.completedCount}</strong> Completed</span>
                <span><strong class="text-amber-700">${cov.inProgressCount}</strong> In Progress</span>
                <span><strong class="text-slate-700">${cov.notCoveredCount}</strong> Not Yet Covered</span>
                <span>&bull; <strong>${cov.outstandingCount}</strong> Outstanding of ${cov.totalTopics}</span>
              </div>
            </div>
            <div class="w-full lg:w-64 space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-bold text-slate-600">Teacher-Confirmed Coverage</span>
                <span class="font-mono font-extrabold text-[#10243A]">${cov.coveragePercentage}%</span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full rounded-full bg-[#128F88] transition-all duration-300" style="width:${Math.min(100, cov.coveragePercentage)}%;"></div>
              </div>
              <div class="flex items-center gap-1.5 pt-1">
                <button type="button" onclick="window.TeacherTools.duplicateScheme('${esc(sc.id)}')" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-slate-700">Duplicate</button>
                <button type="button" onclick="window.TeacherTools.printScheme('${esc(sc.id)}')" class="px-2.5 py-1 rounded-lg border border-teal-200 hover:bg-teal-50 text-[11px] font-bold text-[#0F766E]">Print / PDF</button>
              </div>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th class="py-2.5 px-4">Week</th>
                  <th class="py-2.5 px-4">Topic &amp; Subtopic</th>
                  <th class="py-2.5 px-4">Learning Outcomes &amp; Assessment</th>
                  <th class="py-2.5 px-4">Resources</th>
                  <th class="py-2.5 px-4 text-right">Confirm Syllabus Coverage</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${(sc.weeks || []).map(w => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="py-3 px-4 font-extrabold text-[#10243A] whitespace-nowrap">Wk ${w.weekNumber}<div class="text-[10px] font-normal text-slate-400">Lsn ${esc(w.lessonNumber)}</div></td>
                    <td class="py-3 px-4">
                      <div class="font-bold text-[#10243A]">${esc(w.topic)}</div>
                      ${w.subtopic ? `<div class="text-[11px] text-slate-500">${esc(w.subtopic)}</div>` : ''}
                      ${w.coveredDate ? `<div class="text-[10px] text-emerald-700 font-semibold mt-0.5">Confirmed ${esc(w.coveredDate)}</div>` : ''}
                    </td>
                    <td class="py-3 px-4 text-slate-600 max-w-xs">
                      <div>${esc(w.learningOutcomes || '—')}</div>
                      ${w.assessmentMethods ? `<div class="text-[10px] text-slate-400 mt-0.5">Assess: ${esc(w.assessmentMethods)}</div>` : ''}
                    </td>
                    <td class="py-3 px-4 text-slate-600">${esc(w.resources || '—')}</td>
                    <td class="py-3 px-4 text-right whitespace-nowrap">
                      <div class="inline-flex rounded-xl border border-slate-200 overflow-hidden bg-white text-[10px] font-bold">
                        <button type="button" onclick="window.TeacherTools.setWeekCoverage('${esc(sc.id)}','${esc(w.id)}','not_covered')" class="px-2.5 py-1.5 ${w.coverageStatus === 'not_covered' ? 'bg-slate-700 text-white' : 'text-slate-600 hover:bg-slate-50'}">Not Covered</button>
                        <button type="button" onclick="window.TeacherTools.setWeekCoverage('${esc(sc.id)}','${esc(w.id)}','in_progress')" class="px-2.5 py-1.5 border-x border-slate-200 ${w.coverageStatus === 'in_progress' ? 'bg-amber-500 text-white' : 'text-amber-700 hover:bg-amber-50'}">In Progress</button>
                        <button type="button" onclick="window.TeacherTools.setWeekCoverage('${esc(sc.id)}','${esc(w.id)}','completed')" class="px-2.5 py-1.5 ${w.coverageStatus === 'completed' ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'}">Completed</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>`;
    }).join('');
  }

  async function syncSchemeSubjects() {
    const grade = document.getElementById('sow-grade')?.value || 'Grade 7';
    const meta = await loadCbcMetadata(grade);
    const subSel = document.getElementById('sow-subject');
    if (subSel) {
      const subs = meta.subjects && meta.subjects.length ? meta.subjects : ['Mathematics', 'English', 'Kiswahili', 'Integrated Science'];
      subSel.innerHTML = subs.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
    }
  }

  function addSchemeWeekRow(preset) {
    const ed = document.getElementById('sow-weeks-editor');
    if (!ed) return;
    const idx = ed.children.length + 1;
    const p = preset || { weekNumber: idx, lessonNumber: '1-4', topic: '', subtopic: '', learningOutcomes: '', resources: '', assessmentMethods: '' };
    const row = document.createElement('div');
    row.className = 'sow-week-row p-3 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-6 gap-2';
    row.innerHTML = `
      <input type="number" min="1" max="52" value="${p.weekNumber}" class="wk-num px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold" placeholder="Wk">
      <input type="text" value="${esc(p.topic)}" class="wk-topic sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium" placeholder="Topic *">
      <input type="text" value="${esc(p.subtopic)}" class="wk-subtopic sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white" placeholder="Subtopic">
      <button type="button" onclick="this.closest('.sow-week-row').remove()" class="px-2 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold text-[11px]">Remove</button>
      <input type="text" value="${esc(p.learningOutcomes)}" class="wk-outcomes sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white" placeholder="Learning outcomes">
      <input type="text" value="${esc(p.resources)}" class="wk-resources sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white" placeholder="Resources">
      <input type="text" value="${esc(p.assessmentMethods)}" class="wk-assess sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white" placeholder="Assessment methods">
    `;
    ed.appendChild(row);
  }

  async function openSchemeModal() {
    document.getElementById('sow-form-error')?.classList.add('hidden');
    document.getElementById('sow-id').value = '';
    document.getElementById('sow-title').value = '';
    await syncSchemeSubjects();
    const ed = document.getElementById('sow-weeks-editor');
    if (ed) {
      ed.innerHTML = '';
      addSchemeWeekRow({ weekNumber: 1, lessonNumber: '1-4', topic: '', subtopic: '', learningOutcomes: '', resources: '', assessmentMethods: '' });
      addSchemeWeekRow({ weekNumber: 2, lessonNumber: '1-4', topic: '', subtopic: '', learningOutcomes: '', resources: '', assessmentMethods: '' });
    }
    document.getElementById('modal-scheme-work').classList.remove('hidden');
  }

  async function submitSchemeOfWork(e) {
    e.preventDefault();
    if (state.locks.has('save-sow')) return;
    const errEl = document.getElementById('sow-form-error');
    const btn = document.getElementById('btn-submit-sow');
    if (errEl) errEl.classList.add('hidden');

    const rows = Array.from(document.querySelectorAll('#sow-weeks-editor .sow-week-row')).map((r, i) => ({
      weekNumber: Number(r.querySelector('.wk-num')?.value || (i + 1)),
      topic: (r.querySelector('.wk-topic')?.value || '').trim(),
      subtopic: (r.querySelector('.wk-subtopic')?.value || '').trim(),
      learningOutcomes: (r.querySelector('.wk-outcomes')?.value || '').trim(),
      resources: (r.querySelector('.wk-resources')?.value || '').trim(),
      assessmentMethods: (r.querySelector('.wk-assess')?.value || '').trim()
    })).filter(w => w.topic);

    if (rows.length === 0) {
      if (errEl) { errEl.textContent = 'Enter at least one week topic.'; errEl.classList.remove('hidden'); }
      return;
    }

    state.locks.add('save-sow');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
    try {
      const { ok, data } = await apiFetch('/api/teaching/schemes', {
        method: 'POST',
        body: JSON.stringify({
          grade: document.getElementById('sow-grade').value,
          subject: document.getElementById('sow-subject').value,
          academicTerm: document.getElementById('sow-term').value,
          academicYear: Number(document.getElementById('sow-year').value || 2026),
          title: document.getElementById('sow-title').value.trim() || undefined,
          weeks: rows
        })
      });
      if (!ok || !data.success) {
        if (errEl) { errEl.textContent = data.error || 'Could not save scheme of work.'; errEl.classList.remove('hidden'); }
        return;
      }
      closeModal('modal-scheme-work');
      toast('Scheme of Work saved (coverage starts at 0% until you confirm topics taught).');
      await refreshSchemes();
    } finally {
      state.locks.delete('save-sow');
      if (btn) { btn.disabled = false; btn.textContent = 'Save Scheme of Work'; }
    }
  }

  async function setWeekCoverage(schemeId, weekId, status) {
    const { ok, data } = await apiFetch(`/api/teaching/schemes/${encodeURIComponent(schemeId)}/weeks/${encodeURIComponent(weekId)}/coverage`, {
      method: 'POST',
      body: JSON.stringify({ coverageStatus: status })
    });
    if (!ok || !data.success) { toast(data.error || 'Coverage update failed.', 'error'); return; }
    toast(`Syllabus coverage updated (${data.scheme?.coverage?.coveragePercentage ?? 0}% complete).`);
    await refreshSchemes();
  }

  async function duplicateScheme(schemeId) {
    const { ok, data } = await apiFetch(`/api/teaching/schemes/${encodeURIComponent(schemeId)}/duplicate`, { method: 'POST', body: '{}' });
    if (!ok || !data.success) { toast(data.error || 'Could not duplicate scheme.', 'error'); return; }
    toast('Scheme of Work duplicated with fresh 0% coverage.');
    await refreshSchemes();
  }

  function printScheme(schemeId) {
    const sc = state.schemes.find(s => s.id === schemeId);
    if (!sc) return;
    printHtmlWindow(sc.title, `
      <p><strong>Grade:</strong> ${esc(sc.grade)} &bull; <strong>Subject:</strong> ${esc(sc.subject)} &bull; <strong>Term:</strong> ${esc(sc.academicTerm)} ${esc(sc.academicYear)} &bull; <strong>Teacher:</strong> ${esc(sc.teacherName)} &bull; <strong>Confirmed Coverage:</strong> ${sc.coverage?.coveragePercentage || 0}%</p>
      <table>
        <thead><tr><th>Wk</th><th>Topic &amp; Subtopic</th><th>Learning Outcomes</th><th>Resources</th><th>Assessment</th><th>Status</th></tr></thead>
        <tbody>${(sc.weeks || []).map(w => `<tr><td>${w.weekNumber}</td><td><strong>${esc(w.topic)}</strong><br>${esc(w.subtopic)}</td><td>${esc(w.learningOutcomes)}</td><td>${esc(w.resources)}</td><td>${esc(w.assessmentMethods)}</td><td>${esc(w.coverageStatus)}</td></tr>`).join('')}</tbody>
      </table>
    `);
  }

  // ===========================================================================
  // MODULE 3: DIGITAL TEACHER TRACK BOOKS (PERSISTENT + IMMUTABLE AUDIT TRAIL)
  // ===========================================================================
  async function mountTrackBook(rootId) {
    const root = document.getElementById(rootId || 'teacher-track-book-root');
    if (!root) return;
    await loadCbcMetadata('Grade 7');

    root.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#128F88]">Verified Electronic Teaching Log</span>
            <h2 class="text-xl font-extrabold text-[#10243A]">Digital Teacher Track Book</h2>
            <p class="text-xs text-slate-500">Record delivered lessons, attendance, assessments &amp; stream coverage with full edit audit history and CSV export</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <a href="/api/teaching/track-book/export" target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">Export CSV</a>
            <button type="button" onclick="window.TeacherTools.printTrackBook()" class="px-3.5 py-2 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 text-[#0F766E] text-xs font-bold">Print Log</button>
            <button type="button" onclick="window.TeacherTools.openTrackBookModal()" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm">+ Record Lesson Entry</button>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <input id="tb-filter-search" type="text" placeholder="Search topic, content, subject…" oninput="window.TeacherTools.refreshTrackBook()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
          <input id="tb-filter-from" type="date" onchange="window.TeacherTools.refreshTrackBook()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
          <input id="tb-filter-to" type="date" onchange="window.TeacherTools.refreshTrackBook()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
          <select id="tb-filter-stream" onchange="window.TeacherTools.refreshTrackBook()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
            <option value="">All Streams</option>
            ${(state.meta.streams || []).map(st => `<option value="${esc(st.id)}">${esc(st.displayName)}</option>`).join('')}
          </select>
          <button type="button" onclick="window.TeacherTools.refreshTrackBook()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-bold text-slate-700">Refresh</button>
        </div>

        <div id="tb-entries-container" class="space-y-3">
          <div class="py-10 text-center text-xs text-slate-400">Loading track book entries…</div>
        </div>
      </div>

      <!-- Track Book Entry Modal -->
      <div id="modal-track-book" class="hidden fixed inset-0 z-[90] bg-[#10243A]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 id="tb-modal-title" class="text-base font-extrabold text-[#10243A]">New Track Book Entry</h3>
              <p class="text-xs text-slate-500">Every edit is automatically logged in the entry's permanent audit history</p>
            </div>
            <button type="button" onclick="window.TeacherTools.closeModal('modal-track-book')" class="text-slate-400 hover:text-slate-700 text-lg font-bold px-2">&times;</button>
          </div>
          <div id="tb-form-error" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"></div>
          <form onsubmit="window.TeacherTools.submitTrackBook(event)" class="space-y-3.5 text-xs">
            <input type="hidden" id="tb-id">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-date">Date *</label>
                <input id="tb-date" type="date" required value="${todayIso()}" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-grade">Grade *</label>
                <select id="tb-grade" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">${gradeOptionsHtml('Grade 7')}</select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-stream">School Stream</label>
                <select id="tb-stream" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  <option value="">Any stream</option>
                  ${(state.meta.streams || []).map(st => `<option value="${esc(st.id)}" data-name="${esc(st.displayName)}">${esc(st.displayName)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-duration">Duration (min)</label>
                <input id="tb-duration" type="number" min="10" max="240" value="40" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-subject">Subject *</label>
                <input id="tb-subject" type="text" required placeholder="e.g. Mathematics" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-class">Class (Optional)</label>
                <select id="tb-class" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  <option value="">Select class…</option>
                  ${(state.meta.classes || []).map(c => `<option value="${esc(c.id)}" data-name="${esc(c.name)}">${esc(c.name)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1" for="tb-topic">Lesson Topic *</label>
              <input id="tb-topic" type="text" required placeholder="e.g. Algebraic Expressions — Simplifying Like Terms" class="w-full px-3 py-2 rounded-xl border border-slate-300">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1" for="tb-content">Content Covered *</label>
              <textarea id="tb-content" rows="3" required placeholder="Summarise exact syllabus content taught and worked examples completed…" class="w-full p-3 rounded-xl border border-slate-300"></textarea>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-present">Students Present</label>
                <input id="tb-present" type="number" min="0" max="500" placeholder="e.g. 38" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-absent">Students Absent</label>
                <input id="tb-absent" type="number" min="0" max="500" placeholder="e.g. 2" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div class="col-span-2 sm:col-span-1">
                <label class="block font-bold text-slate-700 mb-1" for="tb-att-notes">Attendance Note</label>
                <input id="tb-att-notes" type="text" placeholder="Optional note" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-assess">Assessment Activities</label>
                <input id="tb-assess" type="text" placeholder="e.g. Group exercise p. 42, quick quiz" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1" for="tb-notes">Additional Teacher Notes</label>
                <input id="tb-notes" type="text" placeholder="Remedial needs or follow-up" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
            </div>
            <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div class="text-[11px] font-extrabold text-[#10243A]">Link to Lesson Plan &amp; Scheme of Work (Unified Teacher Workspace)</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select id="tb-link-plan" class="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white"><option value="">Link a Lesson Plan (optional)</option></select>
                <label class="flex items-center gap-2 text-[11px] text-slate-700"><input id="tb-mark-plan-delivered" type="checkbox"><span>Mark linked Lesson Plan as Delivered</span></label>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <select id="tb-link-scheme" onchange="window.TeacherTools.syncTrackBookSchemeWeeks()" class="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white"><option value="">Link a Scheme of Work (optional)</option></select>
                <select id="tb-link-scheme-week" class="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white"><option value="">Select Scheme Week…</option></select>
                <select id="tb-mark-scheme-coverage" class="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white">
                  <option value="">Keep coverage unchanged</option>
                  <option value="in_progress">Mark Week: In Progress</option>
                  <option value="completed">Confirm Week: Completed</option>
                </select>
              </div>
            </div>
            <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onclick="window.TeacherTools.closeModal('modal-track-book')" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold">Cancel</button>
              <button id="btn-submit-tb" type="submit" class="px-5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] disabled:opacity-50 text-white font-bold">Save Track Book Entry</button>
            </div>
          </form>
        </div>
      </div>
    `;

    await refreshTrackBook();
  }

  async function refreshTrackBook() {
    const box = document.getElementById('tb-entries-container');
    if (!box) return;
    const qs = new URLSearchParams();
    const s = document.getElementById('tb-filter-search')?.value.trim();
    const df = document.getElementById('tb-filter-from')?.value;
    const dt = document.getElementById('tb-filter-to')?.value;
    const stm = document.getElementById('tb-filter-stream')?.value;
    if (s) qs.set('search', s);
    if (df) qs.set('dateFrom', df);
    if (dt) qs.set('dateTo', dt);
    if (stm) qs.set('streamId', stm);

    const { ok, data } = await apiFetch('/api/teaching/track-book?' + qs.toString());
    if (!ok || !data.success) {
      box.innerHTML = `<div class="p-4 rounded-2xl bg-rose-50 text-rose-700 text-xs font-semibold">${esc(data.error || 'Could not load track book entries.')}</div>`;
      return;
    }
    state.trackEntries = data.entries || [];
    if (state.trackEntries.length === 0) {
      box.innerHTML = `
        <div class="p-10 rounded-3xl border-2 border-dashed border-slate-200 bg-white text-center space-y-2">
          <p class="text-sm font-extrabold text-[#10243A]">No Track Book records yet</p>
          <p class="text-xs text-slate-500">Log delivered lessons, class attendance, and assessment activities permanently inside Torch Grab.</p>
          <button type="button" onclick="window.TeacherTools.openTrackBookModal()" class="mt-2 px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold">+ Record First Entry</button>
        </div>`;
      return;
    }

    box.innerHTML = state.trackEntries.map(e => {
      const att = (e.studentsPresent !== null || e.studentsAbsent !== null)
        ? `Present: <strong>${e.studentsPresent ?? '—'}</strong> / Absent: <strong>${e.studentsAbsent ?? '—'}</strong>`
        : 'Attendance not entered';
      const auditCount = Array.isArray(e.auditHistory) ? e.auditHistory.length : 0;
      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5 text-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-lg bg-[#10243A] text-white font-mono font-bold text-[11px]">${esc(e.entryDate)}</span>
              <span class="px-2 py-0.5 rounded-md bg-teal-50 text-[#0F766E] font-bold">${esc(e.grade)} &bull; ${esc(e.subject)}</span>
              ${e.streamName ? `<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">${esc(e.streamName)}</span>` : ''}
              <span class="text-slate-500">${e.durationMinutes} min</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="window.TeacherTools.openTrackBookModal('${esc(e.id)}')" class="px-3 py-1 rounded-lg bg-slate-100 hover:bg-[#10243A] hover:text-white font-bold text-slate-700">Edit</button>
              <button type="button" onclick="document.getElementById('tb-audit-${esc(e.id)}').classList.toggle('hidden')" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-slate-600">Audit (${auditCount})</button>
            </div>
          </div>
          <div>
            <h4 class="text-sm font-extrabold text-[#10243A]">${esc(e.lessonTopic)}</h4>
            <p class="text-slate-700 mt-1 leading-relaxed">${esc(e.contentCovered)}</p>
          </div>
          <div class="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
            <span>${att}</span>
            ${e.assessmentActivities ? `<span>Assessment: <strong class="text-slate-700">${esc(e.assessmentActivities)}</strong></span>` : ''}
            ${e.teacherNotes ? `<span>Notes: <strong class="text-slate-700">${esc(e.teacherNotes)}</strong></span>` : ''}
          </div>
          <div id="tb-audit-${esc(e.id)}" class="hidden p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-[11px]">
            <div class="font-bold text-[#10243A]">Immutable Edit Audit Trail</div>
            ${(e.auditHistory || []).map(a => `<div class="text-slate-600"><strong>${esc(a.action.toUpperCase())}</strong> by ${esc(a.actorName)} &bull; ${new Date(a.createdAt).toLocaleString('en-KE')}</div>`).join('')}
          </div>
        </div>`;
    }).join('');
  }

  async function openTrackBookModal(entryId) {
    document.getElementById('tb-form-error')?.classList.add('hidden');
    const existing = entryId ? state.trackEntries.find(x => x.id === entryId) : null;
    document.getElementById('tb-modal-title').textContent = existing ? 'Edit Track Book Entry' : 'New Track Book Entry';
    document.getElementById('tb-id').value = existing ? existing.id : '';
    document.getElementById('tb-date').value = existing ? existing.entryDate : todayIso();
    document.getElementById('tb-grade').value = existing ? existing.grade : 'Grade 7';
    document.getElementById('tb-stream').value = existing && existing.streamId ? existing.streamId : '';
    document.getElementById('tb-duration').value = existing ? existing.durationMinutes : 40;
    document.getElementById('tb-subject').value = existing ? existing.subject : '';
    document.getElementById('tb-class').value = existing && existing.classId ? existing.classId : '';
    document.getElementById('tb-topic').value = existing ? existing.lessonTopic : '';
    document.getElementById('tb-content').value = existing ? existing.contentCovered : '';
    document.getElementById('tb-present').value = existing && existing.studentsPresent !== null ? existing.studentsPresent : '';
    document.getElementById('tb-absent').value = existing && existing.studentsAbsent !== null ? existing.studentsAbsent : '';
    document.getElementById('tb-att-notes').value = existing ? existing.attendanceNotes : '';
    document.getElementById('tb-assess').value = existing ? existing.assessmentActivities : '';
    document.getElementById('tb-notes').value = existing ? existing.teacherNotes : '';

    // Populate linkable lesson plans
    const lpSel = document.getElementById('tb-link-plan');
    if (lpSel) {
      if (!state.plans.length) {
        const res = await apiFetch('/api/teaching/lesson-plans');
        if (res.ok && res.data.success) state.plans = res.data.lessonPlans || [];
      }
      lpSel.innerHTML = `<option value="">Link a Lesson Plan (optional)</option>` +
        state.plans.map(p => `<option value="${esc(p.id)}" ${existing && existing.linkedLessonPlanId === p.id ? 'selected' : ''}>${esc(p.lessonDate)} — ${esc(p.topic)} (${esc(p.grade)})</option>`).join('');
    }
    // Populate linkable Schemes of Work
    const swSel = document.getElementById('tb-link-scheme');
    if (swSel) {
      if (!state.schemes.length) {
        const sres = await apiFetch('/api/teaching/schemes');
        if (sres.ok && sres.data.success) state.schemes = sres.data.schemes || [];
      }
      swSel.innerHTML = `<option value="">Link a Scheme of Work (optional)</option>` +
        state.schemes.map(sc => `<option value="${esc(sc.id)}" ${existing && existing.linkedSchemeId === sc.id ? 'selected' : ''}>${esc(sc.title)} (${esc(sc.grade)})</option>`).join('');
      syncTrackBookSchemeWeeks(existing ? existing.linkedSchemeWeekId : null);
    }
    document.getElementById('modal-track-book').classList.remove('hidden');
  }

  function syncTrackBookSchemeWeeks(presetWeekId) {
    const swSel = document.getElementById('tb-link-scheme');
    const wkSel = document.getElementById('tb-link-scheme-week');
    if (!swSel || !wkSel) return;
    const sc = state.schemes.find(s => s.id === swSel.value);
    if (!sc || !Array.isArray(sc.weeks) || !sc.weeks.length) {
      wkSel.innerHTML = `<option value="">Select Scheme Week…</option>`;
      return;
    }
    wkSel.innerHTML = `<option value="">Select Scheme Week…</option>` +
      sc.weeks.map(w => `<option value="${esc(w.id)}" ${presetWeekId === w.id ? 'selected' : ''}>Wk ${w.weekNumber}: ${esc(w.topic)} (${esc(w.coverageStatus)})</option>`).join('');
  }

  async function submitTrackBook(e) {
    e.preventDefault();
    if (state.locks.has('save-tb')) return;
    const errEl = document.getElementById('tb-form-error');
    const btn = document.getElementById('btn-submit-tb');
    if (errEl) errEl.classList.add('hidden');

    const id = document.getElementById('tb-id').value.trim();
    const stmSel = document.getElementById('tb-stream');
    const stmOpt = stmSel && stmSel.selectedOptions[0];
    const clsSel = document.getElementById('tb-class');
    const clsOpt = clsSel && clsSel.selectedOptions[0];

    const payload = {
      entryDate: document.getElementById('tb-date').value,
      grade: document.getElementById('tb-grade').value,
      streamId: stmSel?.value || null,
      streamName: stmOpt && stmOpt.value ? (stmOpt.dataset.name || stmOpt.textContent) : '',
      classId: clsSel?.value || null,
      className: clsOpt && clsOpt.value ? (clsOpt.dataset.name || clsOpt.textContent) : '',
      subject: document.getElementById('tb-subject').value.trim(),
      lessonTopic: document.getElementById('tb-topic').value.trim(),
      contentCovered: document.getElementById('tb-content').value.trim(),
      durationMinutes: Number(document.getElementById('tb-duration').value || 40),
      studentsPresent: document.getElementById('tb-present').value,
      studentsAbsent: document.getElementById('tb-absent').value,
      attendanceNotes: document.getElementById('tb-att-notes').value.trim(),
      assessmentActivities: document.getElementById('tb-assess').value.trim(),
      teacherNotes: document.getElementById('tb-notes').value.trim(),
      linkedLessonPlanId: document.getElementById('tb-link-plan')?.value || null,
      markPlanDelivered: Boolean(document.getElementById('tb-mark-plan-delivered')?.checked),
      linkedSchemeId: document.getElementById('tb-link-scheme')?.value || null,
      linkedSchemeWeekId: document.getElementById('tb-link-scheme-week')?.value || null,
      markSchemeCoverage: document.getElementById('tb-mark-scheme-coverage')?.value || ''
    };

    state.locks.add('save-tb');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
    try {
      const url = id ? ('/api/teaching/track-book/' + encodeURIComponent(id)) : '/api/teaching/track-book';
      const { ok, data } = await apiFetch(url, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      if (!ok || !data.success) {
        if (errEl) { errEl.textContent = data.error || 'Could not save track book entry.'; errEl.classList.remove('hidden'); }
        return;
      }
      closeModal('modal-track-book');
      toast(id ? 'Track book entry updated (edit logged in audit trail).' : 'Track book entry saved.');
      await refreshTrackBook();
    } finally {
      state.locks.delete('save-tb');
      if (btn) { btn.disabled = false; btn.textContent = 'Save Track Book Entry'; }
    }
  }

  function printTrackBook() {
    printHtmlWindow('Digital Teacher Track Book', `
      <table>
        <thead><tr><th>Date</th><th>Grade &amp; Stream</th><th>Subject</th><th>Topic &amp; Content Covered</th><th>Attendance</th><th>Assessment</th></tr></thead>
        <tbody>${state.trackEntries.map(e => `<tr><td>${esc(e.entryDate)}</td><td>${esc(e.grade)} ${esc(e.streamName)}</td><td>${esc(e.subject)}</td><td><strong>${esc(e.lessonTopic)}</strong><br>${esc(e.contentCovered)}</td><td>P: ${e.studentsPresent ?? '—'} / A: ${e.studentsAbsent ?? '—'}</td><td>${esc(e.assessmentActivities || '—')}</td></tr>`).join('')}</tbody>
      </table>
    `);
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
  }

  // Hydrate real school custom streams into Create Class modal on teacher.html
  async function hydrateTeacherClassModalStreams() {
    const sel = document.getElementById('modal-class-school-stream');
    if (!sel) return;
    const { ok, data } = await apiFetch('/api/school/streams');
    if (!ok || !data.success) return;
    const list = data.streams || [];
    sel.innerHTML = `<option value="">Or type custom stream name below (${list.length} school stream${list.length === 1 ? '' : 's'})</option>` +
      list.map(st => `<option value="${esc(st.id)}" data-grade="${esc(st.grade)}" data-name="${esc(st.name)}">${esc(st.displayName)}</option>`).join('');
  }

  function pickTeacherSchoolStream() {
    const sel = document.getElementById('modal-class-school-stream');
    const opt = sel && sel.selectedOptions[0];
    if (!opt || !opt.value) return;
    const streamInp = document.getElementById('modal-class-stream');
    const gradeSel = document.getElementById('modal-class-grade');
    if (streamInp) streamInp.value = opt.dataset.name || '';
    if (gradeSel && opt.dataset.grade && gradeSel.value !== opt.dataset.grade) {
      gradeSel.value = opt.dataset.grade;
      if (typeof window.handleModalGradeChange === 'function') window.handleModalGradeChange();
    }
  }

  // Wrap openCreateClassModal if present
  function initHooks() {
    const origOpen = window.openCreateClassModal;
    if (typeof origOpen === 'function') {
      window.openCreateClassModal = function () {
        origOpen();
        hydrateTeacherClassModalStreams();
      };
    }
  }

  window.TeacherTools = {
    mountLessonPlans,
    refreshLessonPlans,
    openLessonPlanModal,
    syncLessonPlanCurriculum,
    syncLessonPlanStrands,
    submitLessonPlan,
    duplicateLessonPlan,
    deleteLessonPlan,
    printLessonPlan,
    mountSchemesOfWork,
    refreshSchemes,
    openSchemeModal,
    syncSchemeSubjects,
    addSchemeWeekRow,
    submitSchemeOfWork,
    setWeekCoverage,
    duplicateScheme,
    printScheme,
    mountTrackBook,
    refreshTrackBook,
    openTrackBookModal,
    syncTrackBookSchemeWeeks,
    submitTrackBook,
    printTrackBook,
    closeModal,
    pickTeacherSchoolStream
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHooks);
  else initHooks();
})();

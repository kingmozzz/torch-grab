/**
 * Torch Grab — School Operations UI Module (Head Teacher / Admin Portal)
 * Upgrades admin.html with:
 *  1. Unlimited Custom School Stream Management (Create single/batch, Rename/Edit, Assign Teacher, Inspect Roster, Delete)
 *  2. Working Create Class Modal (#modal-add-class) synced to real CBC subjects, approved teachers & school streams
 *  3. Reliable, Duplicate-Safe Student Enrolment, Bulk Import, Edit Student, Stream/Class Transfer, Debounced Search & Pagination
 *  4. School-Managed Teacher Invitations Panel (Generate Single-Use Expiring Link, Copy Link, Revoke, Live Status)
 */
(function () {
  'use strict';

  const GRADES_BY_STAGE = [
    { stage: 'Lower Primary (Grades 1–3)', grades: ['Grade 1', 'Grade 2', 'Grade 3'] },
    { stage: 'Upper Primary (Grades 4–6)', grades: ['Grade 4', 'Grade 5', 'Grade 6'] },
    { stage: 'Junior School (Grades 7–9)', grades: ['Grade 7', 'Grade 8', 'Grade 9'] },
    { stage: 'Senior School (Grades 10–12)', grades: ['Grade 10', 'Grade 11', 'Grade 12'] }
  ];

  const FALLBACK_SUBJECTS = {
    lower: ['Mathematics', 'English', 'Kiswahili', 'Environmental Activities', 'Creative Activities', 'Religious Education (CRE/IRE/HRE)'],
    upper: ['Mathematics', 'English', 'Kiswahili', 'Science and Technology', 'Social Studies', 'Agriculture and Nutrition', 'Creative Arts', 'Religious Education (CRE/IRE/HRE)'],
    junior: ['Mathematics', 'English', 'Kiswahili', 'Integrated Science', 'Social Studies', 'Pre-Technical Studies', 'Agriculture', 'Creative Arts and Sports', 'Religious Education (CRE/IRE/HRE)'],
    senior: ['Mathematics', 'English', 'Kiswahili', 'Biology', 'Chemistry', 'Physics', 'Computer Studies', 'Geography', 'History and Citizenship', 'Business Studies', 'Agriculture', 'Christian Religious Education']
  };

  const state = {
    streams: [],
    classes: [],
    teachers: [],
    invitations: [],
    students: [],
    studentsPage: 1,
    studentsPageSize: 25,
    studentsTotal: 0,
    studentsTotalPages: 1,
    searchTimer: null,
    locks: new Set()
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function toast(msg, type) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, type || 'success');
    } else {
      console.log('[AdminOps]', type || 'info', msg);
    }
  }

  function setInlineError(elId, msg) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!msg) {
      el.textContent = '';
      el.classList.add('hidden');
    } else {
      el.textContent = msg;
      el.classList.remove('hidden');
    }
  }

  function gradeOptionsHtml(selected) {
    return GRADES_BY_STAGE.map(g =>
      `<optgroup label="${esc(g.stage)}">${g.grades.map(gr =>
        `<option value="${esc(gr)}" ${gr === selected ? 'selected' : ''}>${esc(gr)}</option>`
      ).join('')}</optgroup>`
    ).join('');
  }

  function fallbackSubjectsForGrade(grade) {
    const num = parseInt(String(grade || '7').replace(/[^0-9]/g, ''), 10) || 7;
    if (num <= 3) return FALLBACK_SUBJECTS.lower;
    if (num <= 6) return FALLBACK_SUBJECTS.upper;
    if (num <= 9) return FALLBACK_SUBJECTS.junior;
    return FALLBACK_SUBJECTS.senior;
  }

  async function fetchSubjectsForGrade(grade, pathway) {
    try {
      const qs = new URLSearchParams({ grade: grade || 'Grade 7' });
      if (pathway) qs.set('pathway', pathway);
      const res = await fetch('/api/academic/curriculum-options?' + qs.toString());
      const data = await res.json();
      if (res.ok && data.success && data.curriculumStructure && Array.isArray(data.curriculumStructure.subjects) && data.curriculumStructure.subjects.length) {
        return data.curriculumStructure.subjects;
      }
    } catch (_e) {}
    return fallbackSubjectsForGrade(grade);
  }

  async function refreshReferenceData() {
    try {
      const [sRes, cRes, fRes] = await Promise.all([
        fetch('/api/admin/streams'),
        fetch('/api/admin/classes'),
        fetch('/api/admin/faculty')
      ]);
      const [sData, cData, fData] = await Promise.all([sRes.json(), cRes.json(), fRes.json()]);
      if (sData && sData.success) state.streams = sData.streams || [];
      if (cData && cData.success) state.classes = (cData.classes || []).filter(c => c && c.status !== 'archived');
      if (fData && fData.success) state.teachers = fData.faculty || [];
    } catch (e) {
      console.warn('[AdminOps] Reference refresh notice:', e);
    }
    syncDynamicDropdowns();
  }

  function syncDynamicDropdowns() {
    // 1. Enrol Student modal: Real School Streams & Classes
    const stuStreamSel = document.getElementById('student-stream-select');
    if (stuStreamSel) {
      const prev = stuStreamSel.value;
      stuStreamSel.innerHTML = `<option value="">No specific stream yet</option>` +
        state.streams.map(s => `<option value="${esc(s.id)}" data-grade="${esc(s.grade)}">${esc(s.displayName)} (${s.studentCount} students)</option>`).join('');
      if (prev) stuStreamSel.value = prev;
    }

    const stuClsSel = document.getElementById('student-cls');
    if (stuClsSel) {
      const prev = stuClsSel.value;
      stuClsSel.innerHTML = `<option value="">No specific subject class yet (Enrol into Grade / Stream)</option>` +
        state.classes.map(c => `<option value="${esc(c.id)}" data-grade="${esc(c.grade || '')}">${esc(c.name)} — ${esc(c.subject || 'CBC')}</option>`).join('');
      if (prev && state.classes.some(c => c.id === prev)) stuClsSel.value = prev;
    }

    // 2. Transfer Student modal: Real School Streams + Real School Classes
    const trStreamSel = document.getElementById('transfer-target-stream');
    if (trStreamSel) {
      trStreamSel.innerHTML = `<option value="">Select destination stream…</option>` +
        state.streams.map(s => `<option value="${esc(s.id)}">${esc(s.displayName)} (${s.studentCount} students)</option>`).join('');
    }
    const trClsSel = document.getElementById('transfer-target-class');
    if (trClsSel) {
      trClsSel.innerHTML = `<option value="">Optional: also transfer class cohort…</option>` +
        state.classes.map(c => `<option value="${esc(c.id)}">${esc(c.name)} (${esc(c.subject || 'CBC')})</option>`).join('');
    }

    // 3. Student Directory Stream Filter
    const dirStreamFilter = document.getElementById('admin-student-stream-filter');
    if (dirStreamFilter) {
      const prev = dirStreamFilter.value;
      dirStreamFilter.innerHTML = `<option value="">All School Streams (${state.streams.length})</option>` +
        state.streams.map(s => `<option value="${esc(s.id)}">${esc(s.displayName)} (${s.studentCount})</option>`).join('');
      if (prev) dirStreamFilter.value = prev;
    }

    // 4. Bulk Import Default Stream Selector
    const bulkStreamSel = document.getElementById('bulk-default-stream');
    if (bulkStreamSel) {
      bulkStreamSel.innerHTML = `<option value="">Match stream column or grade only</option>` +
        state.streams.map(s => `<option value="${esc(s.id)}">${esc(s.displayName)}</option>`).join('');
    }

    // 5. Joining Code Modal Class Selector (remove Greenwood hardcoded options!)
    const invClsSel = document.getElementById('admin-modal-invite-class');
    if (invClsSel) {
      invClsSel.innerHTML = state.classes.length
        ? state.classes.map(c => `<option value="${esc(c.id)}">${esc(c.name)} — ${esc(c.subject || 'CBC')} (${esc(c.teacherName || 'Teacher')})</option>`).join('')
        : `<option value="">Create a class first in Classes &amp; Streams</option>`;
    }

    // 6. Invite Teacher Modal Stream Selector
    const tInvStream = document.getElementById('invite-teacher-stream');
    if (tInvStream) {
      tInvStream.innerHTML = `<option value="">None / Assign later</option>` +
        state.streams.map(s => `<option value="${esc(s.id)}">${esc(s.displayName)}</option>`).join('');
    }

    // 7. Create Class Modal: Streams & Approved Teachers
    const addClsStream = document.getElementById('add-class-stream-select');
    if (addClsStream) {
      addClsStream.innerHTML = `<option value="">Custom stream name (type below)</option>` +
        state.streams.map(s => `<option value="${esc(s.id)}" data-grade="${esc(s.grade)}" data-name="${esc(s.name)}">${esc(s.displayName)}</option>`).join('');
    }
    const addClsTeacher = document.getElementById('add-class-teacher');
    if (addClsTeacher) {
      addClsTeacher.innerHTML = `<option value="">Assign later (Head Teacher managed)</option>` +
        state.teachers.map(t => `<option value="${esc(t.username || t.id)}">${esc(t.displayName || t.name || t.username)} (${esc(t.department || 'CBC')})</option>`).join('');
    }

    // 8. Stream Modal: Class Teacher Selectors
    const stmTeacherOpts = `<option value="">Unassigned (assign later)</option>` +
      state.teachers.map(t => `<option value="${esc(t.username || t.id)}">${esc(t.displayName || t.name || t.username)} (${esc(t.department || 'CBC')})</option>`).join('');
    const stmCreateT = document.getElementById('stream-create-teacher');
    if (stmCreateT) stmCreateT.innerHTML = stmTeacherOpts;
    const stmEditT = document.getElementById('stream-edit-teacher');
    if (stmEditT) stmEditT.innerHTML = stmTeacherOpts;
  }

  // ===========================================================================
  // 1. UNLIMITED SCHOOL STREAMS MANAGEMENT UI
  // ===========================================================================
  async function loadStreamsPanel() {
    const container = document.getElementById('admin-streams-list');
    if (!container) return;
    container.innerHTML = `<div class="col-span-full py-6 text-center text-xs text-slate-400">Loading school streams…</div>`;
    try {
      const gradeFilter = document.getElementById('streams-grade-filter')?.value || '';
      const qs = gradeFilter ? ('?grade=' + encodeURIComponent(gradeFilter)) : '';
      const res = await fetch('/api/admin/streams' + qs);
      const data = await res.json();
      if (!res.ok || !data.success) {
        container.innerHTML = `<div class="col-span-full p-4 rounded-2xl bg-rose-50 text-rose-700 text-xs font-semibold">${esc(data.error || 'Failed to load streams.')}</div>`;
        return;
      }
      if (!gradeFilter) {
        state.streams = data.streams || [];
        syncDynamicDropdowns();
      }
      const list = data.streams || [];
      const countBadge = document.getElementById('admin-streams-total-badge');
      if (countBadge) countBadge.textContent = `${list.length} Custom Stream${list.length === 1 ? '' : 's'}`;

      if (list.length === 0) {
        container.innerHTML = `
          <div class="col-span-full p-8 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 text-center space-y-2">
            <p class="text-sm font-extrabold text-[#10243A]">No custom streams created yet${gradeFilter ? ' for ' + esc(gradeFilter) : ''}</p>
            <p class="text-xs text-slate-500 max-w-md mx-auto">Add as many streams as your school uses — e.g. East, West, North, South, Blue, Green, Red, Yellow, Alpha, Beta — with zero limits.</p>
            <button type="button" onclick="window.AdminOps.openCreateStreamModal()" class="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm">+ Create Custom Stream(s)</button>
          </div>`;
        return;
      }

      container.innerHTML = list.map(st => `
        <div class="bg-white rounded-2xl border border-slate-200 hover:border-[#128F88]/60 p-4 shadow-sm transition flex flex-col justify-between gap-3">
          <div class="space-y-1.5">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="inline-block px-2 py-0.5 rounded-md bg-[#10243A]/10 text-[#10243A] text-[10px] font-extrabold uppercase tracking-wider">${esc(st.grade)}</span>
                ${st.code ? `<span class="ml-1 font-mono text-[10px] text-slate-400">${esc(st.code)}</span>` : ''}
                <h4 class="text-base font-extrabold text-[#10243A] mt-1">${esc(st.displayName)}</h4>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200/80 text-[11px] font-extrabold whitespace-nowrap">${st.studentCount} learner${st.studentCount === 1 ? '' : 's'}</span>
            </div>
            <div class="text-[11px] text-slate-600 space-y-0.5">
              <div>Class Teacher: <strong class="text-slate-800">${esc(st.classTeacherName || 'Unassigned')}</strong></div>
              <div>Subject Classes: <strong class="text-slate-800">${st.classCount || 0}</strong>${st.capacity ? ` &bull; Target Cap: <strong>${st.capacity}</strong>` : ''}</div>
            </div>
          </div>
          <div class="flex items-center gap-1.5 pt-2 border-t border-slate-100">
            <button type="button" onclick="window.AdminOps.inspectStream('${esc(st.id)}')" class="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-[#10243A] hover:text-white text-slate-700 text-[11px] font-bold transition">Roster</button>
            <button type="button" onclick="window.AdminOps.openEditStreamModal('${esc(st.id)}')" class="py-1.5 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-bold transition">Edit</button>
            <button type="button" onclick="window.AdminOps.deleteStream('${esc(st.id)}', '${esc(st.displayName)}')" class="py-1.5 px-2.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-700 text-[11px] font-bold transition">Delete</button>
          </div>
        </div>
      `).join('');
      if (window.lucide) window.lucide.createIcons();
    } catch (e) {
      container.innerHTML = `<div class="col-span-full p-4 rounded-2xl bg-rose-50 text-rose-700 text-xs font-semibold">Network error loading streams.</div>`;
    }
  }

  function openCreateStreamModal() {
    setInlineError('stream-create-error', '');
    const form = document.getElementById('form-create-stream');
    if (form) form.reset();
    syncDynamicDropdowns();
    openModal('modal-create-stream');
  }

  async function handleCreateStreamSubmit(e) {
    e.preventDefault();
    if (state.locks.has('create-stream')) return;
    setInlineError('stream-create-error', '');

    const grade = document.getElementById('stream-create-grade')?.value || '';
    const name = (document.getElementById('stream-create-name')?.value || '').trim();
    const capacity = (document.getElementById('stream-create-capacity')?.value || '').trim();
    const classTeacherUsername = document.getElementById('stream-create-teacher')?.value || '';
    const btn = document.getElementById('btn-submit-create-stream');

    if (!grade || !name) {
      setInlineError('stream-create-error', 'Select a CBC grade and enter at least one custom stream name.');
      return;
    }

    state.locks.add('create-stream');
    if (btn) { btn.disabled = true; btn.textContent = 'Creating Stream(s)…'; }
    try {
      const res = await fetch('/api/admin/streams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade, name, capacity: capacity || null, classTeacherUsername: classTeacherUsername || null })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setInlineError('stream-create-error', data.error || 'Could not create stream.');
        toast(data.error || 'Could not create stream.', 'error');
        return;
      }
      closeModal('modal-create-stream');
      toast(`Created ${data.createdCount} custom stream${data.createdCount === 1 ? '' : 's'} under ${grade}.`);
      await Promise.all([loadStreamsPanel(), refreshReferenceData(), typeof window.loadOverview === 'function' ? window.loadOverview() : Promise.resolve()]);
    } catch (_err) {
      setInlineError('stream-create-error', 'Network error while creating stream. Please retry.');
    } finally {
      state.locks.delete('create-stream');
      if (btn) { btn.disabled = false; btn.textContent = 'Create Stream(s)'; }
    }
  }

  function openEditStreamModal(streamId) {
    const st = state.streams.find(s => s.id === streamId);
    if (!st) return;
    setInlineError('stream-edit-error', '');
    syncDynamicDropdowns();
    document.getElementById('stream-edit-id').value = st.id;
    document.getElementById('stream-edit-grade-label').textContent = st.grade;
    document.getElementById('stream-edit-name').value = st.name;
    document.getElementById('stream-edit-code').value = st.code || '';
    document.getElementById('stream-edit-capacity').value = st.capacity || '';
    const tSel = document.getElementById('stream-edit-teacher');
    if (tSel) tSel.value = st.classTeacherUsername || '';
    openModal('modal-edit-stream');
  }

  async function handleEditStreamSubmit(e) {
    e.preventDefault();
    if (state.locks.has('edit-stream')) return;
    setInlineError('stream-edit-error', '');
    const id = document.getElementById('stream-edit-id')?.value;
    const name = (document.getElementById('stream-edit-name')?.value || '').trim();
    const code = (document.getElementById('stream-edit-code')?.value || '').trim();
    const capacity = (document.getElementById('stream-edit-capacity')?.value || '').trim();
    const classTeacherUsername = document.getElementById('stream-edit-teacher')?.value || '';
    const btn = document.getElementById('btn-submit-edit-stream');

    if (!name) { setInlineError('stream-edit-error', 'Stream name is required.'); return; }
    state.locks.add('edit-stream');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
    try {
      const res = await fetch('/api/admin/streams/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, code, capacity: capacity || null, classTeacherUsername })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setInlineError('stream-edit-error', data.error || 'Failed to update stream.');
        return;
      }
      closeModal('modal-edit-stream');
      toast(`Updated stream "${data.stream.displayName}".`);
      await Promise.all([loadStreamsPanel(), refreshReferenceData(), typeof window.loadClasses === 'function' ? window.loadClasses() : Promise.resolve()]);
    } catch (_err) {
      setInlineError('stream-edit-error', 'Network error saving stream changes.');
    } finally {
      state.locks.delete('edit-stream');
      if (btn) { btn.disabled = false; btn.textContent = 'Save Changes'; }
    }
  }

  async function deleteStream(streamId, label) {
    if (!confirm(`Delete custom stream "${label}"?\n\nStreams with active students cannot be deleted until students are transferred to another stream.`)) return;
    try {
      const res = await fetch('/api/admin/streams/' + encodeURIComponent(streamId), { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(data.error || 'Could not delete stream.', 'error');
        return;
      }
      toast(`Deleted stream "${label}".`);
      await Promise.all([loadStreamsPanel(), refreshReferenceData(), typeof window.loadOverview === 'function' ? window.loadOverview() : Promise.resolve()]);
    } catch (_e) {
      toast('Network error deleting stream.', 'error');
    }
  }

  async function inspectStream(streamId) {
    const bodyEl = document.getElementById('modal-stream-detail-body');
    const titleEl = document.getElementById('modal-stream-detail-title');
    if (titleEl) titleEl.textContent = 'Loading stream details…';
    if (bodyEl) bodyEl.innerHTML = `<div class="py-8 text-center text-xs text-slate-400">Loading roster &amp; academic stats…</div>`;
    openModal('modal-stream-detail');
    try {
      const res = await fetch('/api/admin/streams/' + encodeURIComponent(streamId));
      const data = await res.json();
      if (!res.ok || !data.success) {
        bodyEl.innerHTML = `<div class="p-4 rounded-xl bg-rose-50 text-rose-700 text-xs">${esc(data.error || 'Stream not found.')}</div>`;
        return;
      }
      const st = data.stream;
      titleEl.textContent = `${st.displayName} — Stream Overview`;
      const avgLabel = data.streamAcademicAverage !== null && data.streamAcademicAverage !== undefined
        ? `${data.streamAcademicAverage}%`
        : 'Not yet assessed';

      bodyEl.innerHTML = `
        <div class="grid grid-cols-3 gap-3 text-xs">
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[10px] font-bold uppercase text-slate-500">Enrolled Students</div><div class="text-xl font-extrabold text-[#10243A] mt-0.5">${data.students.length}</div></div>
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[10px] font-bold uppercase text-slate-500">Linked Classes</div><div class="text-xl font-extrabold text-[#128F88] mt-0.5">${data.classes.length}</div></div>
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[10px] font-bold uppercase text-slate-500">Approved Exam Avg</div><div class="text-lg font-extrabold text-[#10243A] mt-0.5">${esc(avgLabel)}</div></div>
        </div>
        <div class="text-xs text-slate-600">Class Teacher: <strong class="text-[#10243A]">${esc(st.classTeacherName || 'Unassigned')}</strong></div>
        <div>
          <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Students Assigned to ${esc(st.displayName)}</h4>
          ${data.students.length === 0
            ? `<div class="p-4 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">No students assigned to this stream yet. Use Enrol Student or Transfer in the Students tab.</div>`
            : `<div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">${data.students.map(stu => `
                <div class="px-3.5 py-2.5 flex items-center justify-between text-xs bg-white">
                  <div>
                    <div class="font-bold text-[#10243A]">${esc(stu.studentName)}</div>
                    <div class="text-[10px] text-slate-400 font-mono">${esc(stu.studentUsername)} ${stu.email ? '&bull; ' + esc(stu.email) : ''}</div>
                  </div>
                  <button type="button" onclick="closeModal('modal-stream-detail'); window.openTransferModal('${esc(stu.studentUserId)}', '${esc(stu.studentName)}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#128F88] hover:text-white text-[11px] font-bold transition">Transfer</button>
                </div>`).join('')}</div>`}
        </div>
      `;
    } catch (_e) {
      bodyEl.innerHTML = `<div class="p-4 rounded-xl bg-rose-50 text-rose-700 text-xs">Network error loading stream details.</div>`;
    }
  }

  // ===========================================================================
  // 2. WORKING CREATE CLASS MODAL (#modal-add-class)
  // ===========================================================================
  async function populateAddClassSubjects() {
    const grade = document.getElementById('add-class-grade')?.value || 'Grade 7';
    const pathwayWrap = document.getElementById('add-class-pathway-wrap');
    const pathwaySel = document.getElementById('add-class-pathway');
    const num = parseInt(grade.replace(/[^0-9]/g, ''), 10) || 7;
    const isSenior = num >= 10;
    if (pathwayWrap) pathwayWrap.classList.toggle('hidden', !isSenior);
    const pathway = isSenior ? (pathwaySel?.value || 'STEM') : '';
    const subSel = document.getElementById('add-class-subject');
    if (!subSel) return;
    subSel.innerHTML = `<option value="">Loading KICD CBC subjects…</option>`;
    const subjects = await fetchSubjectsForGrade(grade, pathway);
    subSel.innerHTML = subjects.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  }

  function handleAddClassStreamPick() {
    const sel = document.getElementById('add-class-stream-select');
    const opt = sel && sel.selectedOptions[0];
    const customInput = document.getElementById('add-class-stream-custom');
    const gradeSel = document.getElementById('add-class-grade');
    if (opt && opt.value) {
      if (customInput) customInput.value = opt.dataset.name || '';
      if (gradeSel && opt.dataset.grade && gradeSel.value !== opt.dataset.grade) {
        gradeSel.value = opt.dataset.grade;
        populateAddClassSubjects();
      }
    }
  }

  async function handleCreateClassSubmit(e) {
    e.preventDefault();
    if (state.locks.has('create-class')) return;
    setInlineError('add-class-error', '');

    const grade = document.getElementById('add-class-grade')?.value || '';
    const subject = document.getElementById('add-class-subject')?.value || '';
    const streamId = document.getElementById('add-class-stream-select')?.value || '';
    const stream = (document.getElementById('add-class-stream-custom')?.value || '').trim();
    const teacherUsername = document.getElementById('add-class-teacher')?.value || '';
    const name = (document.getElementById('add-class-name')?.value || '').trim();
    const pathway = document.getElementById('add-class-pathway')?.value || '';
    const btn = document.getElementById('btn-submit-add-class');

    if (!grade || !subject) {
      setInlineError('add-class-error', 'Select both a CBC Grade and a Subject.');
      return;
    }

    state.locks.add('create-class');
    if (btn) { btn.disabled = true; btn.textContent = 'Creating Class…'; }
    try {
      const res = await fetch('/api/admin/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade,
          subject,
          streamId: streamId || undefined,
          stream: stream || undefined,
          teacherUsername: teacherUsername || undefined,
          name: name || undefined,
          pathway: parseInt(grade.replace(/[^0-9]/g, ''), 10) >= 10 ? pathway : undefined
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setInlineError('add-class-error', data.error || 'Could not create class.');
        toast(data.error || 'Could not create class.', 'error');
        return;
      }
      closeModal('modal-add-class');
      document.getElementById('form-add-class')?.reset();
      toast(`Created class "${data.class?.name || (grade + ' ' + subject)}" successfully!`);
      await Promise.all([
        refreshReferenceData(),
        loadStreamsPanel(),
        typeof window.loadClasses === 'function' ? window.loadClasses() : Promise.resolve(),
        typeof window.loadOverview === 'function' ? window.loadOverview() : Promise.resolve()
      ]);
    } catch (_err) {
      setInlineError('add-class-error', 'Network error creating class. Please retry.');
    } finally {
      state.locks.delete('create-class');
      if (btn) { btn.disabled = false; btn.textContent = 'Create Class'; }
    }
  }

  // ===========================================================================
  // 3. RELIABLE STUDENT ENROLMENT, EDIT, TRANSFER, BULK IMPORT & PAGINATION
  // ===========================================================================
  async function loadStudentsPaginated(page) {
    state.studentsPage = Math.max(1, Number(page || state.studentsPage || 1));
    const q = (document.getElementById('admin-student-search')?.value || '').trim();
    const classId = document.getElementById('admin-student-class-filter')?.value || '';
    const streamId = document.getElementById('admin-student-stream-filter')?.value || '';
    const tbody = document.getElementById('admin-students-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-xs text-slate-400">Loading enrolled learners…</td></tr>`;

    try {
      const qs = new URLSearchParams({
        page: String(state.studentsPage),
        pageSize: String(state.studentsPageSize)
      });
      if (q) qs.set('search', q);
      if (classId) qs.set('classId', classId);
      if (streamId) qs.set('streamId', streamId);

      const [stuRes] = await Promise.all([
        fetch('/api/admin/students?' + qs.toString()),
        refreshReferenceData()
      ]);
      const data = await stuRes.json();
      if (!stuRes.ok || !data.success) {
        if (tbody) tbody.innerHTML = `<tr><td colspan="6" class="py-6 text-center text-xs text-rose-600 font-semibold">${esc(data.error || 'Failed to load students.')}</td></tr>`;
        return;
      }

      state.students = data.students || [];
      if (window.AdminApp && window.AdminApp.data) {
        window.AdminApp.data.students = state.students;
      }

      if (data.capacity) {
        const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = Number(v || 0).toLocaleString('en-US'); };
        setTxt('students-cap-purchased', data.capacity.purchasedCapacity);
        setTxt('students-cap-connected', data.capacity.connectedStudents);
        setTxt('students-cap-remaining', data.capacity.remainingPlaces);
      }

      const filterSelect = document.getElementById('admin-student-class-filter');
      if (filterSelect) {
        const prev = filterSelect.value;
        filterSelect.innerHTML = `<option value="">All School Classes (${state.classes.length})</option>` +
          state.classes.map(c => `<option value="${esc(c.id)}">${esc(c.name)} (${esc(c.subject || 'CBC')})</option>`).join('');
        filterSelect.value = prev;
      }

      const pg = data.pagination || { page: 1, totalPages: 1, total: (data.students || []).length };
      state.studentsTotal = Number(data.total ?? pg.total ?? 0);
      state.studentsTotalPages = Math.max(1, Number(pg.totalPages || 1));

      renderStudentsRows(data.students || []);
      renderPaginationControls();
    } catch (_e) {
      if (tbody) tbody.innerHTML = `<tr><td colspan="6" class="py-6 text-center text-xs text-rose-600 font-semibold">Network error loading students. Please refresh.</td></tr>`;
    }
  }

  function renderStudentsRows(list) {
    const tbody = document.getElementById('admin-students-tbody');
    const counter = document.getElementById('admin-students-counter');
    if (counter) {
      counter.innerText = `Showing ${list.length} of ${state.studentsTotal} active learner${state.studentsTotal === 1 ? '' : 's'} (Page ${state.studentsPage}/${state.studentsTotalPages})`;
    }
    if (!tbody) return;
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-slate-400 text-xs">No matching enrolled students found. Click <strong>Enrol Student</strong> or <strong>Bulk CSV Import</strong> above to add learners cleanly.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(s => {
      const displayName = s.displayName || s.name || s.username;
      const att = (s.attendanceRate !== null && s.attendanceRate !== undefined && s.attendanceRate !== 'Not recorded') ? s.attendanceRate + '%' : 'Not recorded';
      const avg = (s.averageScore !== null && s.averageScore !== undefined && s.averageScore !== 'Not recorded') ? s.averageScore + '%' : 'Not assessed';
      const streamBadge = s.streamName
        ? `<span class="inline-block px-2 py-0.5 rounded bg-[#10243A]/10 text-[#10243A] text-[10px] font-extrabold mr-1 mb-1">${esc(s.grade)} ${esc(s.streamName)}</span>`
        : '';
      const classesHtml = Array.isArray(s.classes) && s.classes.length > 0
        ? streamBadge + s.classes.map(c => `<span class="inline-block px-2 py-0.5 rounded bg-teal-50 text-[#0F766E] border border-teal-200/70 text-[10px] font-bold mr-1 mb-1">${esc(c.className || c.subject || 'Class')}</span>`).join('')
        : (streamBadge || `<span class="text-slate-400 text-[11px]">${esc(s.stream || 'Unassigned')}</span>`);
      const sid = esc(s.studentUserId || s.id);
      const safeName = esc(displayName).replace(/'/g, '&#39;');
      return `
        <tr class="hover:bg-slate-50 transition">
          <td class="py-2.5 px-3">
            <div class="font-bold text-[#10243A]">${esc(displayName)}</div>
            <div class="text-[10px] text-slate-400 font-mono">${esc(s.admissionNumber || s.username || s.id)} ${s.email ? '&bull; ' + esc(s.email) : ''}</div>
          </td>
          <td class="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap">${esc(s.grade || '—')}</td>
          <td class="py-2.5 px-3">${classesHtml}</td>
          <td class="py-2.5 px-3 text-center text-slate-600">${att}</td>
          <td class="py-2.5 px-3 text-center font-bold text-[#10243A]">${avg}</td>
          <td class="py-2.5 px-3 text-right whitespace-nowrap space-x-1">
            <button type="button" onclick="window.AdminOps.openEditStudentModal('${sid}')" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold transition">Edit</button>
            <button type="button" onclick="window.openTransferModal('${sid}', '${safeName}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#128F88] hover:text-white font-bold transition">Transfer</button>
            <button type="button" onclick="confirmRemoveStudentFromSchool('${sid}', '${safeName}')" class="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold transition">Remove</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderPaginationControls() {
    const bar = document.getElementById('admin-students-pagination');
    if (!bar) return;
    if (state.studentsTotalPages <= 1) {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    bar.innerHTML = `
      <span class="text-xs text-slate-500">Page <strong>${state.studentsPage}</strong> of <strong>${state.studentsTotalPages}</strong> (${state.studentsTotal} learners)</span>
      <div class="flex items-center gap-2">
        <button type="button" ${state.studentsPage <= 1 ? 'disabled' : ''} onclick="window.AdminOps.loadStudentsPaginated(${state.studentsPage - 1})" class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-bold text-slate-700">Previous</button>
        <button type="button" ${state.studentsPage >= state.studentsTotalPages ? 'disabled' : ''} onclick="window.AdminOps.loadStudentsPaginated(${state.studentsPage + 1})" class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-bold text-slate-700">Next</button>
      </div>
    `;
  }

  async function handleCreateStudentSafe(e) {
    e.preventDefault();
    if (state.locks.has('enrol-student')) return;
    setInlineError('enrol-student-error', '');

    const firstName = (document.getElementById('student-fn')?.value || '').trim();
    const lastName = (document.getElementById('student-ln')?.value || '').trim();
    const grade = document.getElementById('student-grade')?.value || '';
    const streamId = document.getElementById('student-stream-select')?.value || '';
    const classId = document.getElementById('student-cls')?.value || '';
    const admissionNumber = (document.getElementById('student-adm')?.value || '').trim();
    const email = (document.getElementById('student-email')?.value || '').trim();
    const gender = document.getElementById('student-gender')?.value || 'Not specified';
    const parentContact = (document.getElementById('student-parent')?.value || '').trim();
    const btn = document.getElementById('btn-submit-enrol-student');

    if (!firstName || !lastName) {
      setInlineError('enrol-student-error', 'Enter both first name and last name.');
      return;
    }
    if (!grade && !streamId && !classId) {
      setInlineError('enrol-student-error', 'Select a CBC grade, custom stream, or subject class.');
      return;
    }

    state.locks.add('enrol-student');
    if (btn) { btn.disabled = true; btn.textContent = 'Enrolling Learner…'; }
    try {
      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName, lastName, grade: grade || undefined,
          streamId: streamId || undefined, classId: classId || undefined,
          admissionNumber: admissionNumber || undefined, email: email || undefined,
          gender, parentContact
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        const msg = data.error || 'Unable to enrol learner. Check capacity and duplicate records.';
        setInlineError('enrol-student-error', msg);
        toast(msg, 'error');
        return;
      }
      closeModal('modal-add-student');
      document.getElementById('form-enrol-student')?.reset();
      toast(`Enrolled ${firstName} ${lastName} into ${data.student?.stream || grade} cleanly.`);
      await Promise.all([
        loadStudentsPaginated(1),
        loadStreamsPanel(),
        typeof window.loadOverview === 'function' ? window.loadOverview() : Promise.resolve()
      ]);
    } catch (_err) {
      setInlineError('enrol-student-error', 'Network error while enrolling student. Your request was not lost—please try again.');
      toast('Network error enrolling student.', 'error');
    } finally {
      state.locks.delete('enrol-student');
      if (btn) { btn.disabled = false; btn.textContent = 'Enrol Learner'; }
    }
  }

  function openEditStudentModal(studentUserId) {
    const list = (state.students && state.students.length)
      ? state.students
      : ((window.AdminApp && window.AdminApp.data && window.AdminApp.data.students) || []);
    const stu = list.find(s => (s.studentUserId || s.id) === studentUserId || s.id === studentUserId);
    if (!stu) {
      toast('Could not locate student record. Please refresh the directory.', 'error');
      return;
    }
    setInlineError('edit-student-error', '');
    syncDynamicDropdowns();
    const parts = String(stu.displayName || stu.name || '').trim().split(/\s+/);
    document.getElementById('edit-student-id').value = stu.studentUserId || stu.id;
    document.getElementById('edit-student-fn').value = parts[0] || '';
    document.getElementById('edit-student-ln').value = parts.slice(1).join(' ') || '';
    document.getElementById('edit-student-grade').value = stu.grade || 'Grade 7';
    document.getElementById('edit-student-adm').value = stu.admissionNumber || '';
    document.getElementById('edit-student-email').value = stu.email || '';
    document.getElementById('edit-student-parent').value = stu.parentContact || '';
    const stmSel = document.getElementById('edit-student-stream');
    if (stmSel) {
      stmSel.innerHTML = `<option value="">Keep current stream</option>` +
        state.streams.map(s => `<option value="${esc(s.id)}" ${s.id === stu.streamId ? 'selected' : ''}>${esc(s.displayName)}</option>`).join('');
    }
    openModal('modal-edit-student');
  }

  async function handleEditStudentSubmit(e) {
    e.preventDefault();
    if (state.locks.has('edit-student')) return;
    setInlineError('edit-student-error', '');
    const id = document.getElementById('edit-student-id')?.value;
    const firstName = (document.getElementById('edit-student-fn')?.value || '').trim();
    const lastName = (document.getElementById('edit-student-ln')?.value || '').trim();
    const grade = document.getElementById('edit-student-grade')?.value || '';
    const admissionNumber = (document.getElementById('edit-student-adm')?.value || '').trim();
    const email = (document.getElementById('edit-student-email')?.value || '').trim();
    const parentContact = (document.getElementById('edit-student-parent')?.value || '').trim();
    const streamId = document.getElementById('edit-student-stream')?.value || '';
    const btn = document.getElementById('btn-submit-edit-student');

    state.locks.add('edit-student');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
    try {
      const res = await fetch('/api/admin/students/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, grade, admissionNumber, email, parentContact, streamId: streamId || undefined })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setInlineError('edit-student-error', data.error || 'Could not update student record.');
        return;
      }
      closeModal('modal-edit-student');
      toast(`Updated student record for ${firstName} ${lastName}.`);
      await Promise.all([loadStudentsPaginated(state.studentsPage), loadStreamsPanel()]);
    } catch (_err) {
      setInlineError('edit-student-error', 'Network error updating student record.');
    } finally {
      state.locks.delete('edit-student');
      if (btn) { btn.disabled = false; btn.textContent = 'Save Changes'; }
    }
  }

  async function handleTransferSubmitSafe(e) {
    e.preventDefault();
    if (state.locks.has('transfer-student')) return;
    setInlineError('transfer-student-error', '');

    const studentId = document.getElementById('transfer-student-id')?.value;
    const targetStreamId = document.getElementById('transfer-target-stream')?.value || '';
    const targetClassId = document.getElementById('transfer-target-class')?.value || '';
    const reason = (document.getElementById('transfer-reason')?.value || 'Stream / Class Transfer').trim();
    const btn = document.getElementById('btn-submit-transfer');

    if (!targetStreamId && !targetClassId) {
      setInlineError('transfer-student-error', 'Select a destination stream or class to transfer the learner.');
      return;
    }

    state.locks.add('transfer-student');
    if (btn) { btn.disabled = true; btn.textContent = 'Transferring…'; }
    try {
      let msg = '';
      if (targetStreamId) {
        const res = await fetch('/api/admin/streams/assign-student', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentUserId: studentId, targetStreamId, reason })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setInlineError('transfer-student-error', data.error || 'Stream transfer failed.');
          toast(data.error || 'Stream transfer failed.', 'error');
          return;
        }
        msg = `Transferred learner to stream ${data.stream?.displayName || ''}.`;
      }
      if (targetClassId) {
        const res = await fetch('/api/admin/students/transfer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentId, targetClassId, reason })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setInlineError('transfer-student-error', data.error || 'Class transfer failed.');
          toast(data.error || 'Class transfer failed.', 'error');
          return;
        }
        msg = msg ? `${msg} Updated subject class.` : `Transferred learner to ${data.student?.stream || 'new class'}.`;
      }
      closeModal('modal-transfer-student');
      toast(msg || 'Learner transferred successfully (0 extra capacity used).');
      await Promise.all([loadStudentsPaginated(state.studentsPage), loadStreamsPanel()]);
    } catch (_err) {
      setInlineError('transfer-student-error', 'Network error during transfer. Please try again.');
    } finally {
      state.locks.delete('transfer-student');
      if (btn) { btn.disabled = false; btn.textContent = 'Confirm Transfer'; }
    }
  }

  async function handleBulkImportSafe(e) {
    e.preventDefault();
    if (state.locks.has('bulk-import')) return;
    setInlineError('bulk-import-error', '');
    const csv = (document.getElementById('bulk-csv-input')?.value || '').trim();
    const defaultGrade = document.getElementById('bulk-default-grade')?.value || 'Grade 7';
    const defaultStreamId = document.getElementById('bulk-default-stream')?.value || '';
    const btn = document.getElementById('btn-submit-bulk-import');
    if (!csv) {
      setInlineError('bulk-import-error', 'Paste at least one CSV student line before importing.');
      return;
    }

    const students = csv.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
      const parts = line.split(',').map(p => p.trim());
      return {
        admissionNumber: parts[0] || '',
        firstName: parts[1] || '',
        lastName: parts[2] || '',
        gender: parts[3] || 'Not specified',
        grade: parts[4] || defaultGrade,
        streamName: parts[5] || '',
        streamId: (!parts[5] && defaultStreamId) ? defaultStreamId : undefined
      };
    }).filter(s => s.firstName && s.lastName);

    if (students.length === 0) {
      setInlineError('bulk-import-error', 'No valid rows detected. Format: AdmissionNo, FirstName, LastName, Gender, Grade, StreamName');
      return;
    }

    state.locks.add('bulk-import');
    if (btn) { btn.disabled = true; btn.textContent = `Importing ${students.length} Learners…`; }
    try {
      const res = await fetch('/api/admin/students/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ students })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setInlineError('bulk-import-error', data.error || 'Bulk import failed.');
        return;
      }
      closeModal('modal-bulk-import');
      document.getElementById('bulk-csv-input').value = '';
      toast(`Imported ${data.imported} learner(s). Skipped: ${data.duplicates} duplicate(s), ${data.capacityBlocked} over capacity.`);
      await Promise.all([
        loadStudentsPaginated(1),
        loadStreamsPanel(),
        typeof window.loadOverview === 'function' ? window.loadOverview() : Promise.resolve()
      ]);
    } catch (_err) {
      setInlineError('bulk-import-error', 'Network error during batch import.');
    } finally {
      state.locks.delete('bulk-import');
      if (btn) { btn.disabled = false; btn.textContent = 'Validate & Import'; }
    }
  }

  // ===========================================================================
  // 4. SCHOOL-MANAGED TEACHER INVITATIONS PANEL (PHASE 5A)
  // ===========================================================================
  async function loadTeacherInvitations() {
    const tbody = document.getElementById('teacher-invitations-tbody');
    if (!tbody) return;
    try {
      const res = await fetch('/api/admin/teacher-invitations');
      const data = await res.json();
      if (!res.ok || !data.success) return;
      state.invitations = data.invitations || [];
      const pendingCount = state.invitations.filter(i => i.status === 'pending').length;
      const pill = document.getElementById('teacher-invitations-count-pill');
      if (pill) pill.textContent = `${pendingCount} Pending`;

      if (state.invitations.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-xs text-slate-400">No direct teacher invitations generated yet. Click <strong>+ Invite Teacher</strong> to onboard staff with a one-click secure link.</td></tr>`;
        return;
      }

      tbody.innerHTML = state.invitations.map(inv => {
        const badgeCls = inv.status === 'accepted'
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : (inv.status === 'pending' ? 'bg-teal-50 text-[#0F766E] border-teal-200' : 'bg-slate-100 text-slate-500 border-slate-200');
        const expText = inv.expiresAt ? new Date(inv.expiresAt).toLocaleDateString('en-KE', { dateStyle: 'medium' }) : '—';
        return `
          <tr class="hover:bg-slate-50 transition text-xs">
            <td class="py-2.5 px-4">
              <div class="font-bold text-[#10243A]">${esc(inv.fullName)}</div>
              <div class="text-[10px] text-slate-400">${esc(inv.email)}</div>
            </td>
            <td class="py-2.5 px-4 text-slate-700">
              <div class="font-semibold">${esc(inv.subject)}</div>
              <div class="text-[10px] text-slate-400">${esc(inv.grade)}${inv.streamName ? ' &bull; ' + esc(inv.streamName) : ''}</div>
            </td>
            <td class="py-2.5 px-4 text-slate-500">${esc(expText)}</td>
            <td class="py-2.5 px-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${badgeCls}">${esc(inv.status)}</span></td>
            <td class="py-2.5 px-4 text-right">
              ${inv.status === 'pending'
                ? `<button type="button" onclick="window.AdminOps.revokeTeacherInvitation('${esc(inv.id)}', '${esc(inv.fullName)}')" class="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-[11px] font-bold">Revoke</button>`
                : `<span class="text-[10px] text-slate-400">${inv.acceptedUsername ? '@' + esc(inv.acceptedUsername) : '—'}</span>`}
            </td>
          </tr>
        `;
      }).join('');
    } catch (_e) {}
  }

  function openInviteTeacherModal() {
    setInlineError('invite-teacher-error', '');
    document.getElementById('form-invite-teacher')?.reset();
    document.getElementById('invite-teacher-result-box')?.classList.add('hidden');
    syncDynamicDropdowns();
    openModal('modal-invite-teacher');
  }

  async function handleInviteTeacherSubmit(e) {
    e.preventDefault();
    if (state.locks.has('invite-teacher')) return;
    setInlineError('invite-teacher-error', '');

    const firstName = (document.getElementById('invite-teacher-fn')?.value || '').trim();
    const lastName = (document.getElementById('invite-teacher-ln')?.value || '').trim();
    const email = (document.getElementById('invite-teacher-email')?.value || '').trim();
    const subject = (document.getElementById('invite-teacher-subject')?.value || '').trim();
    const grade = document.getElementById('invite-teacher-grade')?.value || 'Grade 7';
    const streamId = document.getElementById('invite-teacher-stream')?.value || '';
    const tscNumber = (document.getElementById('invite-teacher-tsc')?.value || '').trim();
    const expiryDays = Number(document.getElementById('invite-teacher-expiry')?.value || 7);
    const btn = document.getElementById('btn-submit-invite-teacher');

    if (!firstName || !lastName || !email || !subject) {
      setInlineError('invite-teacher-error', 'First name, last name, email, and primary subject are required.');
      return;
    }

    state.locks.add('invite-teacher');
    if (btn) { btn.disabled = true; btn.textContent = 'Generating Secure Link…'; }
    try {
      const res = await fetch('/api/admin/teacher-invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, email, subject, grade, streamId: streamId || undefined, tscNumber, expiryDays })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setInlineError('invite-teacher-error', data.error || 'Failed to generate teacher invitation.');
        return;
      }

      const resBox = document.getElementById('invite-teacher-result-box');
      const linkInput = document.getElementById('invite-teacher-generated-url');
      if (linkInput) linkInput.value = data.inviteUrl || '';
      if (resBox) resBox.classList.remove('hidden');
      toast(`Invitation link created for ${firstName} ${lastName}. Copy & share securely.`);
      await Promise.all([loadTeacherInvitations(), typeof window.loadOverview === 'function' ? window.loadOverview() : Promise.resolve()]);
    } catch (_err) {
      setInlineError('invite-teacher-error', 'Network error generating teacher invitation.');
    } finally {
      state.locks.delete('invite-teacher');
      if (btn) { btn.disabled = false; btn.textContent = 'Generate Secure Invitation Link'; }
    }
  }

  function copyGeneratedInviteLink() {
    const inp = document.getElementById('invite-teacher-generated-url');
    if (!inp || !inp.value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(inp.value).then(() => toast('Teacher invitation link copied to clipboard!'));
    } else {
      inp.select();
      document.execCommand('copy');
      toast('Teacher invitation link copied!');
    }
  }

  async function revokeTeacherInvitation(inviteId, name) {
    if (!confirm(`Revoke the pending teacher invitation for ${name}? Their link will immediately stop working.`)) return;
    try {
      const res = await fetch('/api/admin/teacher-invitations/' + encodeURIComponent(inviteId) + '/revoke', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(data.error || 'Could not revoke invitation.', 'error');
        return;
      }
      toast(`Invitation for ${name} revoked immediately.`);
      await loadTeacherInvitations();
    } catch (_e) {
      toast('Network error revoking invitation.', 'error');
    }
  }

  // ===========================================================================
  // 5. HOOK INTO ADMIN.HTML LIFECYCLE CLEANLY
  // ===========================================================================
  function bindEnhancements() {
    // Populate CBC grade optgroups on all grade selectors we own
    ['stream-create-grade', 'add-class-grade', 'student-grade', 'edit-student-grade', 'bulk-default-grade', 'invite-teacher-grade'].forEach(id => {
      const sel = document.getElementById(id);
      if (sel) sel.innerHTML = gradeOptionsHtml(id === 'student-grade' ? 'Grade 7' : 'Grade 7');
    });
    const streamFilter = document.getElementById('streams-grade-filter');
    if (streamFilter) {
      streamFilter.innerHTML = `<option value="">All Grades (Grades 1–12)</option>` + gradeOptionsHtml('');
    }

    // Override legacy silent/hardcoded handlers safely
    window.handleCreateStudent = handleCreateStudentSafe;
    window.handleTransferSubmit = handleTransferSubmitSafe;
    window.handleBulkImport = handleBulkImportSafe;
    window.loadStudents = () => loadStudentsPaginated(1);
    window.filterAdminStudents = function () {
      clearTimeout(state.searchTimer);
      state.searchTimer = setTimeout(() => loadStudentsPaginated(1), 220);
    };

    const origOpenModal = window.openModal;
    window.openModal = function (id) {
      if (id === 'modal-add-class') {
        setInlineError('add-class-error', '');
        refreshReferenceData().then(() => populateAddClassSubjects());
      } else if (id === 'modal-add-student' || id === 'modal-transfer-student' || id === 'modal-bulk-import' || id === 'modal-admin-create-invite') {
        setInlineError('enrol-student-error', '');
        setInlineError('transfer-student-error', '');
        setInlineError('bulk-import-error', '');
        refreshReferenceData();
      }
      if (typeof origOpenModal === 'function') origOpenModal(id);
    };

    // Sync student grade automatically when Head Teacher picks a Stream in Enrol Student modal
    const stuStreamSel = document.getElementById('student-stream-select');
    if (stuStreamSel) {
      stuStreamSel.addEventListener('change', function () {
        const opt = stuStreamSel.selectedOptions[0];
        const gSel = document.getElementById('student-grade');
        if (opt && opt.dataset.grade && gSel) gSel.value = opt.dataset.grade;
      });
    }

    // Wrap loadTeachers, loadClasses & loadOverview to refresh our new panels automatically
    const origLoadTeachers = window.loadTeachers;
    if (typeof origLoadTeachers === 'function') {
      window.loadTeachers = async function () {
        await origLoadTeachers();
        await loadTeacherInvitations();
      };
    }

    const origLoadClasses = window.loadClasses;
    if (typeof origLoadClasses === 'function') {
      window.loadClasses = async function () {
        await Promise.all([loadStreamsPanel(), origLoadClasses()]);
      };
    }

    const origLoadOverview = window.loadOverview;
    if (typeof origLoadOverview === 'function') {
      window.loadOverview = async function () {
        await origLoadOverview();
        try {
          const ov = window.AdminApp && window.AdminApp.data && window.AdminApp.data.overview;
          const k = ov && ov.kpis ? ov.kpis : {};
          const stmEl = document.getElementById('stat-total-streams-inline');
          if (stmEl) stmEl.textContent = `${Number(k.totalStreams || 0)} custom stream${Number(k.totalStreams || 0) === 1 ? '' : 's'}`;
          const invEl = document.getElementById('stat-pending-invites-inline');
          if (invEl && Number(k.pendingInvitationsCount || 0) > 0) {
            invEl.textContent = ` • ${k.pendingInvitationsCount} invite${k.pendingInvitationsCount === 1 ? '' : 's'} pending`;
          }
        } catch (_e) {}
      };
    }

    refreshReferenceData().then(() => {
      loadStreamsPanel();
      loadTeacherInvitations();
    });
  }

  window.AdminOps = {
    loadStreamsPanel,
    openCreateStreamModal,
    handleCreateStreamSubmit,
    openEditStreamModal,
    handleEditStreamSubmit,
    deleteStream,
    inspectStream,
    populateAddClassSubjects,
    handleAddClassStreamPick,
    handleCreateClassSubmit,
    loadStudentsPaginated,
    openEditStudentModal,
    handleEditStudentSubmit,
    loadTeacherInvitations,
    openInviteTeacherModal,
    handleInviteTeacherSubmit,
    copyGeneratedInviteLink,
    revokeTeacherInvitation
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindEnhancements);
  } else {
    bindEnhancements();
  }
})();

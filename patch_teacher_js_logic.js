const fs = require('fs');

let html = fs.readFileSync('teacher.html', 'utf8');

// 1. Update pageNames in navigateTo
const pageNamesTarget = `      const pageNames = {
        'overview': 'Overview Dashboard',
        'classes': 'My Classes',
        'students': 'Students & Records',
        'assignments': 'Homework & Assignments',
        'assignment-builder': 'Advanced Assignment Builder',
        'assessments': 'Assessments & Results',
        'curriculum': 'Subjects & Curriculum',
        'analytics': 'Progress Analytics',
        'support': 'Learning Support',
        'reports': 'Reports & Exports',
        'notifications': 'Notification Centre',
        'settings': 'Account Settings',
        'marking': 'Marking and Feedback Workspace'
      };`;

const newPageNames = `      const pageNames = {
        'overview': 'Overview Dashboard',
        'classes': 'My Classes',
        'students': 'Students & Records',
        'assignments': 'Homework & Assignments',
        'assignment-builder': 'Quiz & Test Builder',
        'question-bank': 'CBC Question Bank',
        'assessments': 'Assessments & Results',
        'curriculum': 'Subjects & Curriculum',
        'analytics': 'Class Analytics',
        'support': 'Learning Support',
        'reports': 'Reports & Exports',
        'notifications': 'Notification Centre',
        'settings': 'Account Settings',
        'marking': 'Marking & Feedback Workspace',
        'student-progress': 'Student Academic Progress',
        'class-management': 'Class Management & Joining Codes'
      };`;

html = html.replace(pageNamesTarget, newPageNames);

// 2. Update switch (viewId) in loadViewData
const switchTarget = `        case 'assignments':
          await renderAssignmentsView();
          break;
        case 'assignment-builder':
          renderAssignmentBuilder();
          break;`;

const newSwitch = `        case 'assignments':
          await renderAssignmentsView();
          break;
        case 'assignment-builder':
          renderAssignmentBuilder();
          break;
        case 'question-bank':
          await loadQuestionBank();
          break;
        case 'student-progress':
          await loadStudentProgress();
          break;
        case 'class-management':
          await loadClassManagement();
          break;`;

html = html.replace(switchTarget, newSwitch);

// 3. Add JS functions for Question Bank, Student Progress, Class Management before </script>
const newScriptLogic = `
    // =========================================================================
    // CBC QUESTION BANK WORKSPACE
    // =========================================================================
    let cachedQuestionsBank = [];

    async function loadQuestionBank() {
      const label = document.getElementById('qb-count-label');
      const container = document.getElementById('qb-cards-container');
      if (label) label.innerText = 'Loading curriculum questions...';

      const subject = document.getElementById('qb-subject-filter')?.value || 'all';
      const type = document.getElementById('qb-type-filter')?.value || 'all';
      const difficulty = document.getElementById('qb-difficulty-filter')?.value || 'all';
      const search = document.getElementById('qb-search-input')?.value || '';

      const queryParams = new URLSearchParams();
      if (subject !== 'all') queryParams.set('subject', subject);
      if (type !== 'all') queryParams.set('type', type);
      if (difficulty !== 'all') queryParams.set('difficulty', difficulty);
      if (search) queryParams.set('search', search);

      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/teacher/question-bank?' + queryParams.toString(), { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load question bank');

        cachedQuestionsBank = data.questions || [];
        renderQuestionBank(cachedQuestionsBank);
      } catch (err) {
        if (container) {
          container.innerHTML = '<div class="p-6 text-center text-rose-500 bg-rose-50 rounded-2xl border border-rose-200">Error loading questions: ' + err.message + '</div>';
        }
      }
    }

    function filterQuestionBank() {
      loadQuestionBank();
    }

    function renderQuestionBank(questions) {
      const label = document.getElementById('qb-count-label');
      const container = document.getElementById('qb-cards-container');
      if (!container) return;

      if (label) {
        label.innerText = 'Showing ' + questions.length + ' CBC questions';
      }

      if (questions.length === 0) {
        container.innerHTML = '<div class="p-8 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">No questions found matching your filter criteria. Try adjusting your subject or difficulty search.</div>';
        return;
      }

      container.innerHTML = questions.map((q, idx) => {
        const difficultyColor = q.difficulty === 'Advanced' ? 'bg-purple-50 text-purple-700 border-purple-200' : (q.difficulty === 'Intermediate' ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-slate-100 text-slate-700 border-slate-200');
        
        let answerPreview = '';
        if (q.options && q.options.length > 0) {
          answerPreview = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">' +
            q.options.map((opt, i) => {
              const isCorrect = i === q.correctIndex || opt === q.correctAnswer;
              return '<div class="p-2.5 rounded-xl border text-xs flex items-center justify-between ' + (isCorrect ? 'bg-emerald-50/80 border-emerald-300 font-bold text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-700') + '">' +
                '<span><strong class="mr-1.5">' + String.fromCharCode(65 + i) + '.</strong> ' + opt + '</span>' +
                (isCorrect ? '<span class="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">Correct</span>' : '') +
              '</div>';
            }).join('') +
          '</div>';
        } else if (q.correctAnswer) {
          answerPreview = '<div class="mt-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">' +
            '<span class="font-bold text-slate-900">Correct Answer / Model: </span>' + q.correctAnswer +
          '</div>';
        }

        return '<div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:border-slate-300 transition">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">' +
            '<div class="flex items-center gap-2 flex-wrap">' +
              '<span class="px-2.5 py-0.5 rounded-full font-bold bg-[#10243A] text-white">' + (q.subject || 'CBC') + '</span>' +
              '<span class="px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-700 border border-slate-200">' + (q.strand || 'General Strand') + '</span>' +
              (q.subStrand ? '<span class="text-slate-400">&rsaquo;</span><span class="text-slate-600 font-medium">' + q.subStrand + '</span>' : '') +
            '</div>' +
            '<div class="flex items-center gap-2">' +
              '<span class="px-2 py-0.5 rounded-full font-bold border ' + difficultyColor + '">' + (q.difficulty || 'Intermediate') + '</span>' +
              '<span class="px-2 py-0.5 rounded-md font-bold bg-amber-50 text-amber-800 border border-amber-200 capitalize">' + (q.type || 'Multiple Choice') + '</span>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<p class="text-sm font-bold text-[#10243A] leading-relaxed">' + q.prompt + '</p>' +
            answerPreview +
          '</div>' +
          (q.explanation ? '<div class="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100"><strong>Pedagogical Rationale:</strong> ' + q.explanation + '</div>' : '') +
          '<div class="pt-2 flex items-center justify-between border-t border-slate-100">' +
            '<span class="text-[11px] text-teal-700 font-semibold">' + (q.competencyDescriptor?.rubric || q.learningOutcome || 'KICD Curriculum Descriptors Met') + '</span>' +
            '<button onclick="addQuestionToAssignment(\\'' + q.id + '\\')" class="px-3.5 py-1.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold text-xs transition flex items-center gap-1.5 shadow-sm">' +
              '<i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>' +
              '<span>Add to Assignment Builder</span>' +
            '</button>' +
          '</div>' +
        '</div>';
      }).join('');

      if (window.lucide) window.lucide.createIcons();
    }

    function addQuestionToAssignment(questionId) {
      const q = cachedQuestionsBank.find(item => item.id === questionId);
      if (!q) return;

      AppState.builderQuestions = AppState.builderQuestions || [];
      AppState.builderQuestions.push({
        id: q.id,
        type: q.type || 'multiple-choice',
        marks: q.marks || (q.difficulty === 'Advanced' ? 5 : 3),
        prompt: q.prompt,
        options: q.options ? [...q.options] : [],
        correctAnswer: q.correctAnswer || (q.options ? q.options[q.correctIndex || 0] : ''),
        rubric: q.competencyDescriptor?.rubric || q.explanation || '',
        strand: q.strand || 'General Strand'
      });

      showToast('Added "' + q.prompt.substring(0, 30) + '..." to Quiz Builder!');
      navigateTo('assignment-builder');
      goToBuilderStep(3);
      renderBuilderQuestionsList();
    }

    // =========================================================================
    // STUDENT ACADEMIC PROGRESS WORKSPACE
    // =========================================================================
    let cachedStudentsList = [];

    async function loadStudentProgress() {
      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/teacher/students', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load students');

        cachedStudentsList = data.students || [];

        // Calculate KPI distributions
        const ee = cachedStudentsList.filter(s => s.overallCompetency && (s.overallCompetency.includes('EE') || s.overallCompetency.includes('Exceeding'))).length;
        const me = cachedStudentsList.filter(s => s.overallCompetency && (s.overallCompetency.includes('ME') || s.overallCompetency.includes('Meeting'))).length;
        const ae = cachedStudentsList.filter(s => s.overallCompetency && (s.overallCompetency.includes('AE') || s.overallCompetency.includes('Approaching'))).length;
        const be = cachedStudentsList.filter(s => s.overallCompetency && (s.overallCompetency.includes('BE') || s.overallCompetency.includes('Below'))).length;

        const kpiEe = document.getElementById('prog-kpi-ee');
        const kpiMe = document.getElementById('prog-kpi-me');
        const kpiAe = document.getElementById('prog-kpi-ae');
        const kpiBe = document.getElementById('prog-kpi-be');
        if (kpiEe) kpiEe.innerText = ee;
        if (kpiMe) kpiMe.innerText = me;
        if (kpiAe) kpiAe.innerText = ae;
        if (kpiBe) kpiBe.innerText = be;

        filterStudentProgress();
      } catch (err) {
        console.error('Error loading student progress:', err);
      }
    }

    function filterStudentProgress() {
      const classId = document.getElementById('prog-class-filter')?.value || 'all';
      const band = document.getElementById('prog-band-filter')?.value || 'all';
      const search = (document.getElementById('prog-search-input')?.value || '').toLowerCase().trim();

      let filtered = cachedStudentsList;
      if (classId !== 'all') {
        filtered = filtered.filter(s => s.classId === classId);
      }
      if (band !== 'all') {
        filtered = filtered.filter(s => s.overallCompetency && s.overallCompetency.includes(band));
      }
      if (search) {
        filtered = filtered.filter(s => 
          (s.firstName + ' ' + s.lastName).toLowerCase().includes(search) ||
          (s.admissionNumber || '').toLowerCase().includes(search)
        );
      }

      renderStudentProgress(filtered);
    }

    function renderStudentProgress(students) {
      const tbody = document.getElementById('student-progress-tbody');
      if (!tbody) return;

      if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-8 text-center text-slate-400">No students match the current progress filter.</td></tr>';
        return;
      }

      tbody.innerHTML = students.map(s => {
        let bandBadge = '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">ME</span>';
        if (s.overallCompetency && s.overallCompetency.includes('EE')) {
          bandBadge = '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">EE (Exceeding)</span>';
        } else if (s.overallCompetency && s.overallCompetency.includes('AE')) {
          bandBadge = '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">AE (Approaching)</span>';
        } else if (s.overallCompetency && s.overallCompetency.includes('BE')) {
          bandBadge = '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">BE (Below)</span>';
        }

        const hwRate = s.homeworkCompletionRate || 90;
        const avgScore = s.averageScore || 80;

        return '<tr class="hover:bg-slate-50 transition">' +
          '<td class="py-3 px-4">' +
            '<div class="flex items-center gap-2.5">' +
              '<div class="w-8 h-8 rounded-full bg-[#10243A] text-white flex items-center justify-center font-bold text-xs">' +
                (s.firstName[0] + s.lastName[0]) +
              '</div>' +
              '<div>' +
                '<span class="font-bold text-[#10243A] block">' + s.firstName + ' ' + s.lastName + '</span>' +
                '<span class="text-[10px] text-slate-400 font-mono">' + (s.admissionNumber || s.id) + '</span>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td class="py-3 px-3 text-slate-600 font-medium">' + (s.stream || s.grade) + '</td>' +
          '<td class="py-3 px-3 text-center">' + bandBadge + '</td>' +
          '<td class="py-3 px-3 text-center">' +
            '<div class="flex items-center justify-center gap-1.5">' +
              '<div class="w-16 bg-slate-200 rounded-full h-1.5 overflow-hidden">' +
                '<div class="bg-[#128F88] h-1.5 rounded-full" style="width: ' + hwRate + '%;"></div>' +
              '</div>' +
              '<span class="font-bold font-mono text-[11px] text-slate-700">' + hwRate + '%</span>' +
            '</div>' +
          '</td>' +
          '<td class="py-3 px-3 text-center font-extrabold font-mono text-slate-800">' + avgScore + '%</td>' +
          '<td class="py-3 px-3">' +
            '<div class="text-[11px] text-slate-600 max-w-[200px] truncate">' +
              ((s.topicStrengths && s.topicStrengths.length > 0) ? s.topicStrengths[0] : 'Solid core performance') +
            '</div>' +
          '</td>' +
          '<td class="py-3 px-3 text-right">' +
            '<button onclick="openStudentModal(\\'' + s.id + '\\')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition">' +
              'Profile' +
            '</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    // =========================================================================
    // CLASS MANAGEMENT & JOINING CODES WORKSPACE
    // =========================================================================
    let cachedTeacherClasses = [];

    async function loadClassManagement() {
      // Refresh joining codes
      await loadTeacherJoiningCodes();
      syncManagementCodesTable();

      // Refresh classes list
      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/teacher/classes', { headers });
        const data = await res.json();
        if (res.ok && data.classes) {
          cachedTeacherClasses = data.classes;
          populateClassSelects();
          renderManagementRoster();
        }
      } catch (err) {
        console.error('Error loading classes in management:', err);
      }
    }

    function syncManagementCodesTable() {
      const targetTbody = document.getElementById('management-joining-codes-tbody');
      const sourceTbody = document.getElementById('teacher-joining-codes-tbody');
      if (targetTbody && sourceTbody) {
        targetTbody.innerHTML = sourceTbody.innerHTML;
      }
    }

    function populateClassSelects() {
      const select = document.getElementById('mgmt-roster-class-select');
      if (!select) return;

      select.innerHTML = cachedTeacherClasses.map(cls => 
        '<option value="' + cls.id + '">' + cls.name + ' (' + (cls.studentCount || 0) + ' Students)</option>'
      ).join('');
    }

    async function renderManagementRoster() {
      const select = document.getElementById('mgmt-roster-class-select');
      const tbody = document.getElementById('mgmt-roster-tbody');
      if (!select || !tbody) return;

      const classId = select.value || (cachedTeacherClasses[0]?.id || 'class-8a');
      tbody.innerHTML = '<tr><td colspan="7" class="py-4 text-center text-slate-400">Loading roster...</td></tr>';

      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/teacher/classes/' + classId, { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load class details');

        const students = data.class?.students || [];
        if (students.length === 0) {
          tbody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-slate-400">No students currently enrolled in this class stream. Share the joining code with your learners to connect them.</td></tr>';
          return;
        }

        tbody.innerHTML = students.map(s => {
          return '<tr class="hover:bg-slate-50 transition">' +
            '<td class="py-2.5 px-3 font-bold text-[#10243A]">' + s.firstName + ' ' + s.lastName + '</td>' +
            '<td class="py-2.5 px-3 font-mono text-slate-500 text-[11px]">' + (s.admissionNumber || s.id) + '</td>' +
            '<td class="py-2.5 px-3 text-slate-500">' + (s.gender || '—') + '</td>' +
            '<td class="py-2.5 px-3 text-center font-mono font-semibold text-slate-700">' + (s.attendanceRate || 95) + '%</td>' +
            '<td class="py-2.5 px-3 text-center font-mono font-bold text-slate-800">' + (s.averageScore || 80) + '%</td>' +
            '<td class="py-2.5 px-3 text-center">' +
              '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">' +
                (s.overallCompetency ? s.overallCompetency.substring(0, 2) : 'ME') +
              '</span>' +
            '</td>' +
            '<td class="py-2.5 px-3 text-right">' +
              '<button onclick="handleRemoveStudentFromClass(\\'' + classId + '\\', \\'' + s.id + '\\', \\'' + s.firstName + ' ' + s.lastName + '\\')" class="px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 font-bold text-xs transition">' +
                'Remove' +
              '</button>' +
            '</td>' +
          '</tr>';
        }).join('');
      } catch (err) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-4 text-center text-rose-500">Error loading roster: ' + err.message + '</td></tr>';
      }
    }

    async function handleRemoveStudentFromClass(classId, studentId, studentName) {
      if (!confirm('Are you sure you want to remove ' + studentName + ' from this class cohort?')) {
        return;
      }

      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': 'Bearer ' + token } : {})
        };
        const res = await fetch('/api/teacher/classes/' + classId + '/remove-student', {
          method: 'POST',
          headers,
          body: JSON.stringify({ studentId })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to remove student');

        showToast('Removed ' + studentName + ' from class successfully.');
        renderManagementRoster();
      } catch (err) {
        showToast('Error removing student: ' + err.message, 'error');
      }
    }

    function openCreateClassModal() {
      const modal = document.getElementById('modal-create-class');
      if (modal) {
        modal.classList.remove('hidden');
        if (window.lucide) window.lucide.createIcons();
      }
    }

    function closeCreateClassModal() {
      const modal = document.getElementById('modal-create-class');
      if (modal) modal.classList.add('hidden');
    }

    async function handleCreateClass(e) {
      e.preventDefault();
      const grade = document.getElementById('modal-class-grade').value;
      const stream = document.getElementById('modal-class-stream').value;
      const subject = document.getElementById('modal-class-subject').value;
      const capacity = parseInt(document.getElementById('modal-class-capacity').value, 10);
      const btn = document.getElementById('btn-submit-create-class');

      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="inline-block animate-spin mr-1">&#9696;</span> Creating...';
      }

      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': 'Bearer ' + token } : {})
        };
        const res = await fetch('/api/teacher/classes', {
          method: 'POST',
          headers,
          body: JSON.stringify({ grade, stream, subject, capacity })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create class');

        showToast('Created class ' + (data.class?.name || stream) + ' with joining code ' + (data.class?.invitationCode || 'issued') + '!');
        closeCreateClassModal();
        e.target.reset();
        await loadClassManagement();
      } catch (err) {
        showToast('Error creating class: ' + err.message, 'error');
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i data-lucide="check" class="w-4 h-4"></i><span>Create Class</span>';
          if (window.lucide) window.lucide.createIcons();
        }
      }
    }
`;

// Insert newScriptLogic before last </script>
const lastScriptIdx = html.lastIndexOf('</script>');
html = html.substring(0, lastScriptIdx) + newScriptLogic + '\n' + html.substring(lastScriptIdx);

fs.writeFileSync('teacher.html', html, 'utf8');
console.log('Teacher script logic successfully patched!');

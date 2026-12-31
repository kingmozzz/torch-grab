const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// Replace updateGreeting function
const oldUpdateGreeting = `    function updateGreeting() {
      const heading = document.getElementById('home-greeting-heading');
      if (!heading) return;

      const hour = new Date().getHours();
      let timeGreeting = 'Good morning';
      if (hour >= 12 && hour < 18) {
        timeGreeting = 'Good afternoon';
      } else if (hour >= 18 || hour < 5) {
        timeGreeting = 'Good evening';
      }

      const studentName = AppState.student.displayName || AppState.student.name;
      heading.innerHTML = \`\${timeGreeting}, <span class="text-teal-300 font-extrabold" id="home-student-name">\${studentName}</span>\`;
      
      const streakSub = document.getElementById('home-greeting-sub');
      if (streakSub) {
        streakSub.innerHTML = \`Welcome back. You’re on a <strong class="text-amber-300 font-semibold">\${AppState.streakDays}-day study streak</strong>. Review your immediate homework deadlines and continue your GCSE curriculum revision below.\`;
      }
      
      const yearBadge = document.getElementById('home-year-badge');
      if (yearBadge) {
        yearBadge.innerHTML = \`<span class="w-1.5 h-1.5 rounded-full bg-teal-400"></span> \${AppState.student.year || 'Year 11'} • \${AppState.student.form || 'Form 11B'}\`;
      }

      const schoolBadge = document.getElementById('home-school-badge');
      if (schoolBadge) {
        schoolBadge.innerText = \`\${AppState.student.school || 'Greenwood Secondary'} • GCSE Academic Pathway\`;
      }
    }`;

const newUpdateGreeting = `    // Returns ONLY the student's first name, prioritizing preferred name (Phase 3 requirement)
    function getStudentGreetingName() {
      if (AppState.student.preferredFirstName && AppState.student.preferredFirstName.trim()) {
        return AppState.student.preferredFirstName.trim();
      }
      if (AppState.student.firstName && AppState.student.firstName.trim()) {
        return AppState.student.firstName.trim();
      }
      if (AppState.student.displayName && AppState.student.displayName.trim()) {
        return AppState.student.displayName.trim().split(/\\s+/)[0];
      }
      if (AppState.student.name && AppState.student.name.trim()) {
        return AppState.student.name.trim().split(/\\s+/)[0];
      }
      return '';
    }

    function updateGreeting() {
      const heading = document.getElementById('home-greeting-heading');
      if (!heading) return;

      const hour = new Date().getHours();
      let timeGreeting = 'Good morning';
      if (hour >= 12 && hour < 18) {
        timeGreeting = 'Good afternoon';
      } else if (hour >= 18 || hour < 5) {
        timeGreeting = 'Good evening';
      }

      const firstName = getStudentGreetingName();
      if (firstName) {
        heading.innerHTML = \`\${timeGreeting}, <span class="text-teal-300 font-extrabold" id="home-student-name">\${firstName}</span>\`;
      } else {
        heading.innerHTML = \`\${timeGreeting}\`;
      }
      
      const streakSub = document.getElementById('home-greeting-sub');
      if (streakSub) {
        if (AppState.streakDays > 0) {
          streakSub.innerHTML = \`Welcome back. You’re on a <strong class="text-amber-300 font-semibold">\${AppState.streakDays}-day study streak</strong>. Review your immediate homework deadlines and continue your GCSE curriculum revision below.\`;
        } else {
          streakSub.innerHTML = \`Welcome to Myro! Review your upcoming coursework deadlines and begin your foundational GCSE diagnostic assessments below.\`;
        }
      }
      
      const yearBadge = document.getElementById('home-year-badge');
      if (yearBadge) {
        yearBadge.innerHTML = \`<span class="w-1.5 h-1.5 rounded-full bg-teal-400"></span> \${AppState.student.year || 'Year 11'} • \${AppState.student.form || 'Form 11B'}\`;
      }

      const schoolBadge = document.getElementById('home-school-badge');
      if (schoolBadge) {
        schoolBadge.innerText = \`\${AppState.student.school || 'Greenwood Secondary'} • \${AppState.student.academicPathway || 'GCSE Academic Pathway'}\`;
      }

      // Dynamically update "Continue Where You Left Off" card inside dark hero banner
      updateContinueLearningCard();
    }

    function updateContinueLearningCard() {
      const card = document.getElementById('continue-learning-card');
      if (!card) return;

      // Clean/baseline account (Alex Taylor) vs established account (Mohamed Naser)
      if (AppState.completedSessions === 0 && (!AppState.assignments || AppState.assignments.length === 0 || AppState.assignments.every(a => a.status === 'not-started' || a.status === 'todo'))) {
        card.innerHTML = \`
          <div class="w-8 h-8 rounded-lg bg-teal-500 group-hover:bg-teal-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-xs transition-colors">
            <i data-lucide="compass" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Getting Started</div>
            <div class="text-xs sm:text-sm font-bold text-white group-hover:text-teal-300 transition-colors">
              Diagnostic Baseline Assessment • Foundational Check
            </div>
          </div>
          <span class="text-xs font-semibold text-teal-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">Start →</span>
        \`;
      } else {
        card.innerHTML = \`
          <div class="w-8 h-8 rounded-lg bg-coral-500 group-hover:bg-coral-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-xs transition-colors">
            <i data-lucide="play" class="w-4 h-4 fill-white"></i>
          </div>
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Continue Where You Left Off</div>
            <div class="text-xs sm:text-sm font-bold text-white group-hover:text-coral-300 transition-colors">
              Mathematics (Higher Tier) • Unit 3: Quadratic Factorisation
            </div>
          </div>
          <span class="text-xs font-semibold text-coral-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">Resume →</span>
        \`;
      }
      lucide.createIcons();
    }

    function handleContinueLearningClick() {
      if (AppState.completedSessions === 0) {
        startRevisionQuiz('all');
      } else {
        openAssignmentWorkspace('asg-maths');
      }
    }`;

if (html.includes(oldUpdateGreeting)) {
  html = html.replace(oldUpdateGreeting, newUpdateGreeting);
  console.log('✓ Replaced updateGreeting with Phase 3 first-name logic and dynamic continue card');
} else {
  console.log('⚠ oldUpdateGreeting exact match not found');
}

// Update navigateTo to support settings and assignment-workspace
const oldNavigateToHeader = `      // Distinct visual color identities for each section
      const sectionThemes = {`;

const newNavigateToThemes = `      // Distinct visual color identities for each section
      const sectionThemes = {
        'settings': {
          btnClass: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700',
          iconClass: 'bg-slate-700 text-white',
          dotClass: 'bg-slate-500'
        },
        'assignment-workspace': {
          btnClass: 'bg-coral-50/80 dark:bg-coral-950/50 text-coral-800 dark:text-coral-200 border-coral-200/80 dark:border-coral-900/50',
          iconClass: 'bg-coral-500 text-white',
          dotClass: 'bg-coral-500'
        },`;

if (html.includes(oldNavigateToHeader) && !html.includes("'assignment-workspace':")) {
  html = html.replace(oldNavigateToHeader, newNavigateToThemes);
  console.log('✓ Added settings and assignment-workspace themes to navigateTo');
}

const oldSectionTitles = `      const sectionTitles = {
        'dashboard': { title: 'Learner Hub', subtitle: 'Greenwood Secondary • Year 11 GCSE' },`;

const newSectionTitles = `      const sectionTitles = {
        'dashboard': { title: 'Learner Hub', subtitle: 'Greenwood Secondary • Year 11 GCSE' },
        'settings': { title: 'Account Settings', subtitle: 'Student Profile, Preferences & Accessibility' },
        'assignment-workspace': { title: 'Assessment Workspace', subtitle: 'Formal Coursework Submission' },`;

if (html.includes(oldSectionTitles) && !html.includes("'settings': { title: 'Account Settings'")) {
  html = html.replace(oldSectionTitles, newSectionTitles);
  console.log('✓ Added settings and assignment-workspace titles to navigateTo');
}

// Add call to initSettingsView when navigating to settings
const oldNavBadgesCall = `      if (viewId === 'badges') {
        renderSubjectBadges('all');
      }`;

const newNavViewHandlers = `      if (viewId === 'badges') {
        renderSubjectBadges('all');
      }
      if (viewId === 'settings') {
        populateSettingsInputs();
      }
      if (viewId === 'assignments') {
        loadAssignmentsFromServer();
      }`;

if (html.includes(oldNavBadgesCall) && !html.includes('populateSettingsInputs')) {
  html = html.replace(oldNavBadgesCall, newNavViewHandlers);
  console.log('✓ Injected view-specific navigation initializers');
}

// Update applyProfileToAppState
const oldApplyProfile = `    function applyProfileToAppState(profile) {
      AppState.activeStudentId = profile.id;
      AppState.student = {
        name: profile.displayName,
        displayName: profile.displayName,
        initials: profile.displayName.split(' ').map(n => n[0]).join(''),
        year: profile.yearGroup,
        form: profile.form,
        school: profile.school
      };
      AppState.userPoints = profile.totalXp || 0;
      AppState.userLevel = profile.level || 0;
      AppState.streakDays = profile.streakDays || 0;
      AppState.studyTimeMinutes = profile.studyTimeMinutes || 0;
      AppState.completedSessions = profile.completedSessions || 0;
      AppState.subjectProgress = profile.subjectMastery || {};`;

const newApplyProfile = `    function applyProfileToAppState(profile) {
      AppState.activeStudentId = profile.id;
      AppState.student = {
        name: profile.displayName,
        displayName: profile.displayName,
        firstName: profile.firstName || (profile.displayName ? profile.displayName.split(' ')[0] : ''),
        lastName: profile.lastName || (profile.displayName ? profile.displayName.split(' ').slice(1).join(' ') : ''),
        preferredFirstName: profile.preferredFirstName || '',
        email: profile.email || \`\${(profile.firstName || 'student').toLowerCase()}.\${(profile.lastName || 'student').toLowerCase()}@greenwood.sch.uk\`,
        initials: (profile.preferredFirstName || profile.firstName || profile.displayName || 'ST').substring(0, 2).toUpperCase(),
        year: profile.yearGroup,
        form: profile.form,
        school: profile.school,
        academicPathway: profile.academicPathway,
        isDemo: profile.isDemo || false,
        settings: profile.settings || {}
      };
      AppState.userPoints = profile.totalXp || 0;
      AppState.userLevel = profile.level || 0;
      AppState.streakDays = profile.streakDays || 0;
      AppState.studyTimeMinutes = profile.studyTimeMinutes || 0;
      AppState.completedSessions = profile.completedSessions || 0;
      AppState.subjectProgress = profile.subjectMastery || {};`;

if (html.includes(oldApplyProfile)) {
  html = html.replace(oldApplyProfile, newApplyProfile);
  console.log('✓ Updated applyProfileToAppState with full profile attributes');
}

// Now replace renderAssignmentsList, filterAssignments, and openAssignmentModal with full Phase 3 Engine
const oldAssignmentBlockTarget = `    // =========================================================================
    // ASSIGNMENTS & HOMEWORK (Dedicated Section — View 3)
    // =========================================================================`;

const phase3AssignmentsAndWorkspaceEngine = `    // =========================================================================
    // PHASE 3: HOMEWORK & ASSESSMENT WORKSPACE ENGINE
    // Structured desktop assessment, auto-save, variable questions & submission
    // =========================================================================

    AppState.currentWorkspaceAssignment = null;
    AppState.currentQuestionIndex = 0;
    AppState.workspaceAnswers = {};
    AppState.isSavingHomework = false;
    AppState.saveDebounceTimer = null;
    AppState.activeAssignmentFilter = 'all';

    // Load assignments from server or fallback to local assignments_data.js
    async function loadAssignmentsFromServer() {
      try {
        const res = await fetch('/api/assignments');
        if (res.ok) {
          const data = await res.json();
          if (data.assignments) {
            AppState.assignments = data.assignments;
            updateAssignmentFilterBadges(data.counts);
            renderAssignmentsList(AppState.activeAssignmentFilter);
            return;
          }
        }
      } catch (err) {
        console.warn('Could not load assignments from API, using local fallback:', err);
      }

      if (typeof MYRO_ASSIGNMENTS !== 'undefined') {
        AppState.assignments = MYRO_ASSIGNMENTS;
      }
      renderAssignmentsList(AppState.activeAssignmentFilter);
    }

    function updateAssignmentFilterBadges(counts) {
      if (!counts) return;
      const setBadge = (id, count) => {
        const el = document.getElementById(id);
        if (el) el.innerText = count !== undefined ? count : 0;
      };
      setBadge('count-asg-all', counts.all);
      setBadge('count-asg-todo', counts.todo);
      setBadge('count-asg-in-progress', counts.inProgress);
      setBadge('count-asg-submitted', counts.submitted);
      setBadge('count-asg-completed', counts.completed);
      setBadge('count-asg-overdue', counts.overdue);
    }

    function filterAssignments(filterKey, btn) {
      AppState.activeAssignmentFilter = filterKey;
      document.querySelectorAll('.asg-filter-btn').forEach(b => {
        b.className = "asg-filter-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white transition-colors whitespace-nowrap";
      });
      if (btn) {
        btn.className = "asg-filter-btn px-3 py-1 rounded-lg bg-coral-500 text-white shadow-xs transition-colors whitespace-nowrap";
      }
      renderAssignmentsList(filterKey);
    }

    function renderAssignmentsList(filterKey = AppState.activeAssignmentFilter) {
      const container = document.getElementById('assignments-list-container');
      if (!container) return;

      let list = AppState.assignments || [];
      if (filterKey === 'todo') {
        list = list.filter(a => a.status === 'todo' || a.status === 'not-started' || a.status === 'due-soon');
      } else if (filterKey === 'in-progress') {
        list = list.filter(a => a.status === 'in-progress');
      } else if (filterKey === 'submitted') {
        list = list.filter(a => a.status === 'submitted');
      } else if (filterKey === 'completed') {
        list = list.filter(a => a.status === 'completed');
      } else if (filterKey === 'overdue') {
        list = list.filter(a => a.status === 'overdue' || a.isOverdue);
      }

      if (list.length === 0) {
        const emptyStateMessages = {
          'all': { title: 'No Assignments Assigned', desc: 'You have no homework tasks currently assigned.' },
          'todo': { title: 'All Caught Up!', desc: 'You have no outstanding assignments to complete.' },
          'in-progress': { title: 'No Assignments In Progress', desc: 'You do not have any saved homework in progress.' },
          'submitted': { title: 'No Submitted Work', desc: 'You have not submitted any assignments awaiting teacher grading.' },
          'completed': { title: 'No Completed Assignments Yet', desc: 'Completed and verified assignments will appear here with your grade.' },
          'overdue': { title: 'No Overdue Tasks', desc: 'Great job! You have no overdue assignments.' }
        };
        const msg = emptyStateMessages[filterKey] || emptyStateMessages['all'];
        container.innerHTML = \`
          <div class="p-10 text-center rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 space-y-3">
            <div class="w-12 h-12 rounded-2xl bg-surface-100 dark:bg-surface-800 text-surface-400 flex items-center justify-center mx-auto">
              <i data-lucide="clipboard-check" class="w-6 h-6"></i>
            </div>
            <h3 class="text-base font-extrabold text-surface-900 dark:text-white mt-2">\${msg.title}</h3>
            <p class="text-xs text-surface-500 max-w-sm mx-auto">\${msg.desc}</p>
          </div>
        \`;
        lucide.createIcons();
        return;
      }

      container.innerHTML = list.map(asg => {
        const qCount = (asg.questions && asg.questions.length) || asg.questionsCount || 10;
        const answeredCount = asg.savedProgress ? Object.keys(asg.savedProgress.answers || {}).length : (asg.answeredCount || (asg.status === 'completed' || asg.status === 'submitted' ? qCount : 0));
        const progressPct = Math.round((answeredCount / qCount) * 100);

        // Subject styling
        const subjectPillClasses = {
          'maths': 'bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300',
          'chemistry': 'bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-200',
          'physics': 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200',
          'biology': 'bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200',
          'english': 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200',
          'cs': 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200',
          'history': 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200'
        }[asg.subjectKey] || 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300';

        // Due date / Status Pill
        let statusBadge = '';
        if (asg.status === 'completed') {
          statusBadge = '<span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center gap-1"><i data-lucide="check" class="w-3 h-3"></i> Graded & Verified</span>';
        } else if (asg.status === 'submitted') {
          statusBadge = '<span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center gap-1"><i data-lucide="clock" class="w-3 h-3"></i> Submitted • Awaiting Grade</span>';
        } else if (asg.status === 'overdue' || asg.isOverdue) {
          statusBadge = '<span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 flex items-center gap-1"><i data-lucide="alert-circle" class="w-3 h-3"></i> Overdue</span>';
        } else if (asg.status === 'in-progress') {
          statusBadge = '<span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 flex items-center gap-1"><i data-lucide="loader" class="w-3 h-3 animate-spin"></i> In Progress (' + answeredCount + '/' + qCount + ')</span>';
        } else {
          statusBadge = '<span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-600">' + asg.dueDate + '</span>';
        }

        // Action Button
        let actionButton = '';
        if (asg.status === 'completed') {
          actionButton = \`
            <button onclick="openAssignmentWorkspace('\${asg.id}')" class="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5 transition-colors">
              <i data-lucide="award" class="w-3.5 h-3.5"></i>
              <span>Review Feedback</span>
            </button>
          \`;
        } else if (asg.status === 'submitted') {
          actionButton = \`
            <button onclick="openAssignmentWorkspace('\${asg.id}')" class="px-4 py-2 rounded-xl bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 dark:hover:bg-surface-700 text-surface-800 dark:text-surface-200 font-bold text-xs border border-surface-200 dark:border-surface-700 flex items-center gap-1.5 transition-colors">
              <i data-lucide="file-check" class="w-3.5 h-3.5"></i>
              <span>View Submission</span>
            </button>
          \`;
        } else if (asg.status === 'in-progress') {
          actionButton = \`
            <button onclick="openAssignmentWorkspace('\${asg.id}')" class="px-5 py-2.5 rounded-xl bg-coral-500 hover:bg-coral-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-coral-500/20 transition-all">
              <span>Continue Assignment</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
          \`;
        } else if (asg.status === 'overdue' || asg.isOverdue) {
          actionButton = \`
            <button onclick="openAssignmentWorkspace('\${asg.id}')" class="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-rose-600/20 transition-all">
              <span>Complete Overdue Work</span>
              <i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i>
            </button>
          \`;
        } else {
          actionButton = \`
            <button onclick="openAssignmentWorkspace('\${asg.id}')" class="px-5 py-2.5 rounded-xl bg-coral-500 hover:bg-coral-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-coral-500/20 transition-all">
              <span>Start Assignment</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
          \`;
        }

        return \`
          <div class="p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-coral-300 transition-all">
            <div class="space-y-2 max-w-2xl flex-1">
              <div class="flex items-center gap-2">
                <span class="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded \${subjectPillClasses}">\${asg.subject}</span>
                <span class="text-[10px] font-mono text-surface-400">\${asg.spec}</span>
                \${statusBadge}
              </div>

              <h3 class="text-sm sm:text-base font-extrabold text-surface-900 dark:text-white leading-snug cursor-pointer hover:text-coral-500 transition-colors" onclick="openAssignmentWorkspace('\${asg.id}')">
                \${asg.title}
              </h3>
              
              <div class="flex flex-wrap items-center gap-3 text-xs text-surface-500">
                <span>Teacher: <strong class="text-surface-700 dark:text-surface-300">\${asg.teacher}</strong> (\${asg.teacherRole})</span>
                <span>•</span>
                <span>\${qCount} Questions</span>
                <span>•</span>
                <span class="text-amber-500 font-mono font-bold">+\${asg.points || 150} XP</span>
              </div>

              <!-- Progress Bar -->
              <div class="pt-1 max-w-md">
                <div class="flex items-center justify-between text-[11px] mb-1">
                  <span class="text-surface-400 font-medium">\${answeredCount} of \${qCount} Answered</span>
                  <span class="font-mono font-bold text-turquoise-600">\${progressPct}%</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-surface-100 dark:bg-surface-800 overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-teal-400 to-turquoise-500 rounded-full transition-all duration-300" style="width: \${progressPct}%"></div>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-3 self-end md:self-center flex-shrink-0">
              \${actionButton}
            </div>
          </div>
        \`;
      }).join('');

      lucide.createIcons();
    }

    // =========================================================================
    // DEDICATED WORKSPACE CONTROLLER (View 3B)
    // =========================================================================

    async function openAssignmentWorkspace(asgId) {
      let asg = (AppState.assignments || []).find(a => a.id === asgId);
      if (!asg && typeof MYRO_ASSIGNMENTS !== 'undefined') {
        asg = MYRO_ASSIGNMENTS.find(a => a.id === asgId);
      }
      if (!asg) {
        showToast('Assignment not found', 'error');
        return;
      }

      AppState.currentWorkspaceAssignment = asg;
      AppState.currentQuestionIndex = 0;
      AppState.workspaceAnswers = {};

      // Load saved answers from server or localStorage
      try {
        const res = await fetch(\`/api/assignments/detail?id=\${asgId}\`);
        if (res.ok) {
          const detail = await res.json();
          if (detail.assignment) {
            AppState.currentWorkspaceAssignment = detail.assignment;
          }
          if (detail.savedAnswers) {
            AppState.workspaceAnswers = detail.savedAnswers;
          }
          if (detail.currentQuestionIndex !== undefined) {
            AppState.currentQuestionIndex = detail.currentQuestionIndex;
          }
        }
      } catch (err) {
        console.warn('API detail fetch failed, checking localStorage fallback:', err);
        const localKey = \`myro_asg_\${AppState.activeStudentId || 'mohamed'}_\${asgId}\`;
        const localData = localStorage.getItem(localKey);
        if (localData) {
          try {
            const parsed = JSON.parse(localData);
            AppState.workspaceAnswers = parsed.answers || {};
            AppState.currentQuestionIndex = parsed.currentQuestionIndex || 0;
          } catch (e) {}
        }
      }

      // Populate Workspace Header
      document.getElementById('ws-subject-pill').innerText = asg.subject.toUpperCase();
      document.getElementById('ws-spec-pill').innerText = asg.spec || '';
      document.getElementById('ws-due-pill').innerText = asg.dueDate || 'Coursework';
      document.getElementById('ws-assignment-title').innerText = asg.title;
      document.getElementById('ws-teacher-name').innerText = asg.teacher;
      document.getElementById('ws-teacher-instructions').innerText = asg.teacherNote || 'Ensure all working is shown.';

      // Switch to workspace view
      navigateTo('assignment-workspace');

      // Render Question Palette Grid
      renderWorkspacePalette();

      // Render Active Question
      renderWorkspaceQuestion();

      lucide.createIcons();
    }

    function exitHomeworkWorkspace() {
      saveHomeworkProgress(false);
      navigateTo('assignments');
      loadAssignmentsFromServer();
    }

    function formatMathNotation(text) {
      if (!text) return '';
      return text
        .replace(/\\^2/g, '²')
        .replace(/\\^3/g, '³')
        .replace(/x\\^2/g, 'x²')
        .replace(/\\bOmega\\b/g, 'Ω')
        .replace(/\\bdegrees\\b/g, '°')
        .replace(/m\\/s\\^2/g, 'm/s²');
    }

    function renderWorkspaceQuestion() {
      const asg = AppState.currentWorkspaceAssignment;
      if (!asg || !asg.questions || asg.questions.length === 0) return;

      const idx = AppState.currentQuestionIndex;
      const q = asg.questions[idx];
      const total = asg.questions.length;

      // Update question counter & type
      document.getElementById('ws-question-counter').innerText = \`Question \${idx + 1} of \${total}\`;
      const qTypeLabels = {
        'multiple_choice': 'Multiple Choice (GCSE AQA/Edexcel)',
        'numerical': 'Numerical Value with Units',
        'text': 'Short Algebraic / Evaluative Response'
      };
      document.getElementById('ws-question-type').innerText = qTypeLabels[q.type] || 'Multiple Choice';

      // Answer status badge
      const currentAns = AppState.workspaceAnswers[idx];
      const hasAnswer = currentAns !== undefined && currentAns !== null && String(currentAns).trim() !== '';
      const statusBadge = document.getElementById('ws-question-status-badge');
      if (statusBadge) {
        if (hasAnswer) {
          statusBadge.className = "text-[11px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/80 px-2.5 py-0.5 rounded-full border border-teal-200 dark:border-teal-800 flex items-center gap-1";
          statusBadge.innerHTML = '<i data-lucide="check" class="w-3 h-3"></i> Answered & Saved';
        } else {
          statusBadge.className = "text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 rounded-full border border-amber-200/60 dark:border-amber-900/40";
          statusBadge.innerHTML = 'Not Answered Yet';
        }
      }

      // Question Prompt
      document.getElementById('ws-question-prompt').innerHTML = formatMathNotation(q.prompt);

      // Question Context (if present)
      const contextEl = document.getElementById('ws-question-context');
      if (q.context) {
        contextEl.classList.remove('hidden');
        contextEl.innerHTML = formatMathNotation(q.context);
      } else {
        contextEl.classList.add('hidden');
      }

      // Input Area
      const inputArea = document.getElementById('ws-question-input-area');
      if (q.type === 'multiple_choice' && q.options) {
        inputArea.innerHTML = q.options.map((opt, optIdx) => {
          const isSelected = currentAns === optIdx;
          const letter = String.fromCharCode(65 + optIdx);
          return \`
            <div onclick="selectHomeworkOption(\${optIdx})" class="p-3.5 sm:p-4 rounded-xl border-2 \${
              isSelected 
                ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/40 text-teal-950 dark:text-teal-100 shadow-sm' 
                : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 text-surface-800 dark:text-surface-200 hover:border-turquoise-400'
            } cursor-pointer transition-all flex items-center gap-3 group">
              <div class="w-7 h-7 rounded-lg \${
                isSelected ? 'bg-teal-500 text-white font-extrabold' : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 font-bold'
              } flex items-center justify-center text-xs flex-shrink-0 transition-colors">
                \${letter}
              </div>
              <div class="text-xs sm:text-sm font-semibold flex-1">
                \${formatMathNotation(opt)}
              </div>
              <input type="radio" name="ws_mcq_opt" value="\${optIdx}" \${isSelected ? 'checked' : ''} class="w-4 h-4 text-teal-600 focus:ring-teal-500">
            </div>
          \`;
        }).join('');
      } else if (q.type === 'numerical') {
        const val = currentAns !== undefined ? currentAns : '';
        inputArea.innerHTML = \`
          <div class="p-4 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 space-y-3">
            <label class="block text-xs font-bold text-surface-700 dark:text-surface-300">
              Enter your numerical answer:
            </label>
            <div class="flex items-center gap-2 max-w-sm">
              <input id="ws-num-input" type="text" value="\${val}" oninput="inputHomeworkNumerical(this.value)" placeholder="e.g. 12.5" class="w-full px-4 py-2.5 rounded-xl text-sm font-mono font-bold bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-turquoise-500">
              <span class="px-3 py-2 rounded-xl bg-surface-200 dark:bg-surface-800 font-mono font-bold text-xs text-surface-700 dark:text-surface-300 flex-shrink-0">
                \${q.unit || 'units'}
              </span>
            </div>
            <p class="text-[11px] text-surface-400">
              Enter integer or decimal to 2 d.p. Units are included automatically.
            </p>
          </div>
        \`;
      } else {
        const val = currentAns !== undefined ? currentAns : '';
        inputArea.innerHTML = \`
          <div class="p-4 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 space-y-2">
            <label class="block text-xs font-bold text-surface-700 dark:text-surface-300">
              Write your mathematical/written solution:
            </label>
            <textarea id="ws-text-input" rows="4" oninput="inputHomeworkText(this.value)" placeholder="Type your working or answer here..." class="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-turquoise-500">\${val}</textarea>
          </div>
        \`;
      }

      // Teacher Hint Box
      const hintBox = document.getElementById('ws-hint-box');
      const hintContent = document.getElementById('ws-hint-content');
      if (q.hint) {
        document.getElementById('ws-hint-toggle-btn').classList.remove('hidden');
        hintContent.innerHTML = formatMathNotation(q.hint);
      } else {
        document.getElementById('ws-hint-toggle-btn').classList.add('hidden');
      }
      hintBox.classList.add('hidden');

      // Prev & Next Buttons
      const prevBtn = document.getElementById('ws-btn-prev');
      const nextBtn = document.getElementById('ws-btn-next');
      if (idx === 0) {
        prevBtn.classList.add('opacity-50', 'pointer-events-none');
      } else {
        prevBtn.classList.remove('opacity-50', 'pointer-events-none');
      }

      if (idx === total - 1) {
        nextBtn.innerHTML = '<span>Review & Submit</span><i data-lucide="send" class="w-4 h-4"></i>';
        nextBtn.onclick = openHomeworkSubmitReviewModal;
      } else {
        nextBtn.innerHTML = '<span>Next Question</span><i data-lucide="chevron-right" class="w-4 h-4"></i>';
        nextBtn.onclick = nextHomeworkQuestion;
      }

      // Update palette grid & progress
      renderWorkspacePalette();
      lucide.createIcons();
    }

    function renderWorkspacePalette() {
      const asg = AppState.currentWorkspaceAssignment;
      if (!asg || !asg.questions) return;

      const total = asg.questions.length;
      let answeredCount = 0;
      for (let i = 0; i < total; i++) {
        const a = AppState.workspaceAnswers[i];
        if (a !== undefined && a !== null && String(a).trim() !== '') {
          answeredCount++;
        }
      }

      // Palette Progress Text & Bar
      const pct = Math.round((answeredCount / total) * 100);
      const progText = document.getElementById('ws-palette-progress-text');
      if (progText) progText.innerText = \`\${answeredCount} of \${total} Answered\`;
      const progBar = document.getElementById('ws-palette-progress-bar');
      if (progBar) progBar.style.width = \`\${pct}%\`;

      // Palette Grid
      const grid = document.getElementById('ws-palette-grid');
      if (!grid) return;

      grid.innerHTML = asg.questions.map((q, i) => {
        const isCurrent = i === AppState.currentQuestionIndex;
        const ans = AppState.workspaceAnswers[i];
        const isAnswered = ans !== undefined && ans !== null && String(ans).trim() !== '';

        let btnClass = "w-10 h-10 rounded-xl font-mono text-xs font-bold flex items-center justify-center transition-all cursor-pointer ";
        if (isCurrent) {
          btnClass += "ring-2 ring-turquoise-500 bg-white dark:bg-surface-800 text-turquoise-600 dark:text-turquoise-400 font-extrabold shadow-sm";
        } else if (isAnswered) {
          btnClass += "bg-teal-500 text-white shadow-xs hover:bg-teal-600";
        } else {
          btnClass += "bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 border border-surface-200 dark:border-surface-700 hover:border-turquoise-400";
        }

        return \`
          <button onclick="jumpToQuestion(\${i})" class="\${btnClass}">
            \${i + 1}
          </button>
        \`;
      }).join('');
    }

    function selectHomeworkOption(optIdx) {
      const idx = AppState.currentQuestionIndex;
      AppState.workspaceAnswers[idx] = optIdx;
      saveHomeworkProgress(true);
      renderWorkspaceQuestion();
    }

    function inputHomeworkNumerical(val) {
      const idx = AppState.currentQuestionIndex;
      AppState.workspaceAnswers[idx] = val;
      if (AppState.saveDebounceTimer) clearTimeout(AppState.saveDebounceTimer);
      AppState.saveDebounceTimer = setTimeout(() => {
        saveHomeworkProgress(true);
        renderWorkspacePalette();
      }, 400);
    }

    function inputHomeworkText(val) {
      const idx = AppState.currentQuestionIndex;
      AppState.workspaceAnswers[idx] = val;
      if (AppState.saveDebounceTimer) clearTimeout(AppState.saveDebounceTimer);
      AppState.saveDebounceTimer = setTimeout(() => {
        saveHomeworkProgress(true);
        renderWorkspacePalette();
      }, 500);
    }

    function toggleWorkspaceHint() {
      const box = document.getElementById('ws-hint-box');
      if (box) box.classList.toggle('hidden');
    }

    function jumpToQuestion(idx) {
      AppState.currentQuestionIndex = idx;
      renderWorkspaceQuestion();
    }

    function prevHomeworkQuestion() {
      if (AppState.currentQuestionIndex > 0) {
        AppState.currentQuestionIndex--;
        renderWorkspaceQuestion();
      }
    }

    function nextHomeworkQuestion() {
      const total = AppState.currentWorkspaceAssignment?.questions?.length || 0;
      if (AppState.currentQuestionIndex < total - 1) {
        AppState.currentQuestionIndex++;
        renderWorkspaceQuestion();
      }
    }

    // Auto-save logic with server and localStorage synchronization
    async function saveHomeworkProgress(showIndicator = true) {
      const asg = AppState.currentWorkspaceAssignment;
      if (!asg) return;

      const indicator = document.getElementById('ws-autosave-indicator');
      const text = document.getElementById('ws-autosave-text');

      if (showIndicator && indicator && text) {
        indicator.className = "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-900/60";
        indicator.innerHTML = '<i data-lucide="loader" class="w-3.5 h-3.5 text-amber-500 animate-spin"></i><span>Saving...</span>';
        lucide.createIcons();
      }

      // 1. Save to local storage immediately
      const studentId = AppState.activeStudentId || 'student-mohamed';
      const localKey = \`myro_asg_\${studentId}_\${asg.id}\`;
      localStorage.setItem(localKey, JSON.stringify({
        answers: AppState.workspaceAnswers,
        currentQuestionIndex: AppState.currentQuestionIndex,
        timestamp: Date.now()
      }));

      // 2. Post to server
      try {
        await fetch('/api/assignments/save-progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId,
            assignmentId: asg.id,
            answers: AppState.workspaceAnswers,
            currentQuestionIndex: AppState.currentQuestionIndex
          })
        });
      } catch (err) {
        console.warn('Network autosave failed, cached locally:', err);
      }

      // Reset indicator back to "All changes saved"
      setTimeout(() => {
        if (indicator && text) {
          indicator.className = "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-900/60";
          indicator.innerHTML = '<i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-500"></i><span>All changes saved</span>';
          lucide.createIcons();
        }
      }, 350);
    }

    // Homework Review Modal before final submission
    function openHomeworkSubmitReviewModal() {
      const asg = AppState.currentWorkspaceAssignment;
      if (!asg || !asg.questions) return;

      const total = asg.questions.length;
      let answeredCount = 0;
      for (let i = 0; i < total; i++) {
        const a = AppState.workspaceAnswers[i];
        if (a !== undefined && a !== null && String(a).trim() !== '') {
          answeredCount++;
        }
      }
      const unanswered = total - answeredCount;

      document.getElementById('review-modal-asg-title').innerText = asg.title;
      document.getElementById('review-answered-count').innerText = answeredCount;
      document.getElementById('review-unanswered-count').innerText = unanswered;

      const warning = document.getElementById('review-unanswered-warning');
      const warningText = document.getElementById('review-warning-text');
      if (unanswered > 0) {
        warning.classList.remove('hidden');
        warningText.innerText = \`You have \${unanswered} unanswered question\${unanswered > 1 ? 's' : ''}. Unanswered questions will receive 0 marks.\`;
      } else {
        warning.classList.add('hidden');
      }

      document.getElementById('modal-homework-review').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeHomeworkReviewModal() {
      document.getElementById('modal-homework-review').classList.add('hidden');
    }

    // Final Homework Submission to Server
    async function submitHomeworkFinal() {
      closeHomeworkReviewModal();
      const asg = AppState.currentWorkspaceAssignment;
      if (!asg) return;

      const studentId = AppState.activeStudentId || 'student-mohamed';
      let result = null;

      try {
        const res = await fetch('/api/assignments/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId,
            assignmentId: asg.id,
            answers: AppState.workspaceAnswers
          })
        });
        if (res.ok) {
          result = await res.json();
        }
      } catch (err) {
        console.warn('API submission failed, computing locally:', err);
      }

      // Local score computation fallback if offline
      if (!result) {
        let earned = 0;
        const total = asg.questions.length;
        asg.questions.forEach((q, idx) => {
          if (AppState.workspaceAnswers[idx] === q.correctAnswer) earned++;
        });
        result = {
          success: true,
          score: earned,
          totalQuestions: total,
          percentage: Math.round((earned / total) * 100),
          grade: earned / total >= 0.8 ? 'Grade 9 Distinction' : 'Grade 7 Merit',
          submittedAtFormatted: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
          pointsAwarded: asg.points || 150
        };
      }

      // Update AppState
      asg.status = 'completed';
      asg.completed = true;
      asg.savedProgress = { answers: AppState.workspaceAnswers, status: 'completed' };

      const oldPoints = AppState.userPoints;
      AppState.userPoints += (result.pointsAwarded || 150);
      updatePointsDisplays();

      // Meaningfully boost subject progress
      if (AppState.subjectProgress[asg.subjectKey]) {
        AppState.subjectProgress[asg.subjectKey] = Math.min(100, AppState.subjectProgress[asg.subjectKey] + 4);
      }
      calculateOverallProgress();

      // Show Confirmation Modal
      document.getElementById('success-asg-title').innerText = asg.title;
      document.getElementById('success-asg-teacher').innerText = asg.teacher;
      document.getElementById('success-asg-timestamp').innerText = result.submittedAtFormatted || 'Just now';
      document.getElementById('success-asg-score').innerText = \`\${result.score} / \${result.totalQuestions} (\${result.percentage}%) — \${result.grade}\`;

      document.getElementById('modal-homework-success').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeHomeworkSuccessModal(targetView) {
      document.getElementById('modal-homework-success').classList.add('hidden');
      if (targetView) {
        navigateTo(targetView);
        if (targetView === 'assignments') {
          loadAssignmentsFromServer();
        }
      }
    }

    // =========================================================================
    // SETTINGS CONTROLLER (View 8)
    // =========================================================================

    function switchSettingsTab(tabName) {
      document.querySelectorAll('.settings-panel').forEach(p => p.classList.add('hidden'));
      document.querySelectorAll('.settings-nav-btn').forEach(btn => {
        btn.className = "settings-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors";
      });

      const panel = document.getElementById(\`settings-panel-\${tabName}\`);
      if (panel) panel.classList.remove('hidden');

      const activeBtn = document.getElementById(\`settings-tab-btn-\${tabName}\`);
      if (activeBtn) {
        activeBtn.className = "settings-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-turquoise-50 dark:bg-turquoise-950/60 text-turquoise-800 dark:text-turquoise-200 border border-turquoise-200/80 dark:border-turquoise-900/50 transition-colors";
      }
      lucide.createIcons();
    }

    function populateSettingsInputs() {
      const student = AppState.student;
      if (!student) return;

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };

      setVal('settings-first-name', student.firstName || 'Mohamed');
      setVal('settings-last-name', student.lastName || 'Naser');
      setVal('settings-preferred-name', student.preferredFirstName || student.firstName || 'Mohamed');
      setVal('settings-email', student.email || 'mohamed.naser@greenwood.sch.uk');
      setVal('settings-school', student.school || 'Greenwood Secondary School');
      setVal('settings-year-group', student.year || 'Year 11');
      setVal('settings-pathway', student.academicPathway || 'GCSE Academic Pathway (Final Revision & Mocks)');

      const avatar = document.getElementById('settings-avatar-preview');
      if (avatar) avatar.innerText = student.initials || 'MN';
      const profName = document.getElementById('settings-profile-name');
      if (profName) profName.innerText = student.displayName || 'Mohamed Naser';
      const profSub = document.getElementById('settings-profile-sub');
      if (profSub) profSub.innerText = \`\${student.school || 'Greenwood Secondary School'} • \${student.year || 'Year 11'} • \${student.form || 'Form 11B'}\`;
    }

    async function saveAllAccountSettings() {
      const preferredFirstName = document.getElementById('settings-preferred-name')?.value?.trim() || '';
      const firstName = document.getElementById('settings-first-name')?.value?.trim() || '';
      const lastName = document.getElementById('settings-last-name')?.value?.trim() || '';
      const email = document.getElementById('settings-email')?.value?.trim() || '';

      // Update AppState.student immediately
      if (preferredFirstName) AppState.student.preferredFirstName = preferredFirstName;
      if (firstName) AppState.student.firstName = firstName;
      if (lastName) AppState.student.lastName = lastName;
      if (email) AppState.student.email = email;
      AppState.student.displayName = \`\${firstName} \${lastName}\`;
      AppState.student.initials = (preferredFirstName || firstName || 'MN').substring(0, 2).toUpperCase();

      // Instantly update UI greetings and profile names
      updateGreeting();
      const sidebarName = document.getElementById('sidebar-user-name');
      if (sidebarName) sidebarName.innerText = AppState.student.displayName;
      const sidebarAvatar = document.getElementById('sidebar-user-avatar');
      if (sidebarAvatar) sidebarAvatar.innerText = AppState.student.initials;
      const dropdownName = document.getElementById('dropdown-user-name');
      if (dropdownName) dropdownName.innerText = AppState.student.displayName;
      const dropdownEmail = document.getElementById('dropdown-user-email');
      if (dropdownEmail) dropdownEmail.innerText = AppState.student.email;

      // Post update to server
      try {
        await fetch('/api/user/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: AppState.activeStudentId || 'student-mohamed',
            firstName,
            lastName,
            preferredFirstName,
            email
          })
        });
      } catch (e) {
        console.warn('API update failed, updated locally:', e);
      }

      showToast('Account details and preferred name updated successfully!', 'success');
    }

    function setThemePreference(theme) {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else if (theme === 'light') {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      } else {
        // System
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        localStorage.removeItem('theme');
      }

      // Update radios
      ['light', 'dark', 'system'].forEach(t => {
        const r = document.getElementById(\`theme-radio-\${t}\`);
        if (r) r.checked = (t === theme);
      });
      showToast(\`Theme updated to \${theme} mode\`, 'info');
    }

    function saveNotificationPreferences() {
      showToast('Notification preferences saved', 'success');
    }

    function saveAccessibilityPreferences() {
      showToast('Accessibility settings applied', 'success');
    }

    function toggleReducedMotion(enabled) {
      if (enabled) {
        document.documentElement.classList.add('reduce-motion');
      } else {
        document.documentElement.classList.remove('reduce-motion');
      }
    }

    function toggleHighContrast(enabled) {
      if (enabled) {
        document.documentElement.classList.add('high-contrast');
      } else {
        document.documentElement.classList.remove('high-contrast');
      }
    }

    function setTextScale(scale) {
      document.documentElement.classList.remove('text-scale-medium', 'text-scale-large');
      if (scale === 'medium') {
        document.documentElement.classList.add('text-scale-medium');
      } else if (scale === 'large') {
        document.documentElement.classList.add('text-scale-large');
      }
      showToast(\`Text scale set to \${scale}\`, 'info');
    }

    async function logoutStudent() {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch (e) {}

      showToast('Logging out... Switching to demo profile', 'info');
      setTimeout(() => {
        switchStudentAccount('student-new');
      }, 700);
    }

    // =========================================================================
    // NOTIFICATION CENTRE & PROFILE MENU
    // =========================================================================

    function toggleNotificationPanel(e) {
      if (e) e.stopPropagation();
      const panel = document.getElementById('notification-panel');
      if (panel) {
        panel.classList.toggle('hidden');
        if (!panel.classList.contains('hidden')) {
          loadNotificationsFromServer();
        }
      }
    }

    async function loadNotificationsFromServer() {
      const list = document.getElementById('notification-items-list');
      if (!list) return;

      try {
        const res = await fetch('/api/notifications');
        if (res.ok) {
          const data = await res.json();
          renderNotificationsList(data.notifications || []);
          return;
        }
      } catch (e) {}

      // Embedded default fallback notifications
      renderNotificationsList([
        {
          id: 'notif-1',
          type: 'assignment',
          title: 'New Homework Assigned',
          message: 'Mr. Harrison assigned "Solving Quadratics by Factorising"',
          timeAgo: '2 hours ago',
          read: false,
          asgId: 'asg-maths'
        },
        {
          id: 'notif-2',
          type: 'feedback',
          title: 'Teacher Feedback Published',
          message: 'Mrs. Jenkins graded Elizabethan England: 96% (Grade 9)',
          timeAgo: 'Yesterday',
          read: false,
          asgId: 'asg-hist'
        },
        {
          id: 'notif-3',
          type: 'streak',
          title: '14-Day Streak Milestone!',
          message: 'Congratulations! You have studied 14 consecutive days.',
          timeAgo: 'Today',
          read: true
        }
      ]);
    }

    function renderNotificationsList(notifications) {
      const list = document.getElementById('notification-items-list');
      if (!list) return;

      const unreadCount = notifications.filter(n => !n.read).length;
      const countBadge = document.getElementById('notification-panel-count');
      if (countBadge) countBadge.innerText = \`\${unreadCount} New\`;

      const headerPing = document.getElementById('notification-badge');
      if (headerPing) {
        if (unreadCount > 0) headerPing.classList.remove('hidden');
        else headerPing.classList.add('hidden');
      }

      if (notifications.length === 0) {
        list.innerHTML = '<div class="p-4 text-center text-xs text-surface-400">No notifications</div>';
        return;
      }

      list.innerHTML = notifications.map(n => \`
        <div onclick="handleNotificationClick('\${n.asgId || ''}')" class="p-3 hover:bg-surface-50 dark:hover:bg-surface-800/50 cursor-pointer transition-colors \${!n.read ? 'bg-turquoise-50/20 dark:bg-turquoise-950/20' : ''}">
          <div class="flex items-start gap-2.5">
            <span class="w-2 h-2 rounded-full mt-1.5 \${!n.read ? 'bg-coral-500' : 'bg-surface-300 dark:bg-surface-700'} flex-shrink-0"></span>
            <div class="space-y-0.5 flex-1 min-w-0">
              <div class="flex items-center justify-between gap-1">
                <span class="text-xs font-bold text-surface-900 dark:text-white truncate">\${n.title}</span>
                <span class="text-[10px] text-surface-400 flex-shrink-0">\${n.timeAgo}</span>
              </div>
              <p class="text-[11px] text-surface-500 line-clamp-2 leading-relaxed">\${n.message}</p>
            </div>
          </div>
        </div>
      \`).join('');
      lucide.createIcons();
    }

    async function markAllNotificationsAsRead() {
      try {
        await fetch('/api/notifications/read', { method: 'POST' });
      } catch (e) {}

      const ping = document.getElementById('notification-badge');
      if (ping) ping.classList.add('hidden');
      const badge = document.getElementById('notification-panel-count');
      if (badge) badge.innerText = '0 New';
      showToast('All notifications marked as read', 'info');
    }

    function handleNotificationClick(asgId) {
      const panel = document.getElementById('notification-panel');
      if (panel) panel.classList.add('hidden');
      if (asgId) {
        openAssignmentWorkspace(asgId);
      }
    }

    function toggleProfileDropdown(e) {
      if (e) e.stopPropagation();
      const menu = document.getElementById('profile-dropdown-menu');
      if (menu) menu.classList.toggle('hidden');
    }

    function openHelpSupportModal() {
      document.getElementById('modal-help-support').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeHelpSupportModal() {
      document.getElementById('modal-help-support').classList.add('hidden');
    }

    function showToast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      if (!container) return;

      const toast = document.createElement('div');
      const bgColors = {
        'success': 'bg-emerald-600 text-white',
        'error': 'bg-rose-600 text-white',
        'info': 'bg-surface-900 dark:bg-surface-100 text-white dark:text-surface-900'
      }[type] || 'bg-surface-900 text-white';

      toast.className = \`px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2 pointer-events-auto transform translate-y-4 opacity-0 transition-all duration-300 \${bgColors}\`;
      toast.innerHTML = \`<span>\${message}</span>\`;
      container.appendChild(toast);

      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-4', 'opacity-0');
      });

      setTimeout(() => {
        toast.classList.add('translate-y-4', 'opacity-0');
        setTimeout(() => toast.remove(), 350);
      }, 3000);
    }

    // Global click listener to close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
      const notifPanel = document.getElementById('notification-panel');
      const notifBtn = document.getElementById('btn-notifications');
      if (notifPanel && !notifPanel.classList.contains('hidden') && notifBtn && !notifBtn.contains(e.target) && !notifPanel.contains(e.target)) {
        notifPanel.classList.add('hidden');
      }

      const profileMenu = document.getElementById('profile-dropdown-menu');
      if (profileMenu && !profileMenu.classList.contains('hidden') && !profileMenu.contains(e.target)) {
        profileMenu.classList.add('hidden');
      }
    });

`;

// Replace from oldAssignmentBlockTarget down to openAssignmentModal
const oldAssignmentBlockEnd = `    function closeAssignmentModal() {
      document.getElementById('modal-assignment').classList.add('hidden');
    }`;

const oldBlockStartIndex = html.indexOf(oldAssignmentBlockTarget);
const oldBlockEndIndex = html.indexOf(oldAssignmentBlockEnd);

if (oldBlockStartIndex !== -1 && oldBlockEndIndex !== -1) {
  const before = html.substring(0, oldBlockStartIndex);
  const after = html.substring(oldBlockEndIndex + oldAssignmentBlockEnd.length);
  html = before + phase3AssignmentsAndWorkspaceEngine + after;
  console.log('✓ Successfully replaced legacy assignment modal with Phase 3 Assessment & Settings Engine');
} else {
  console.log('⚠ Could not find exact boundaries for assignment block replacement, appending engine instead.');
  html = html.replace('</script>\n</body>', phase3AssignmentsAndWorkspaceEngine + '\n</script>\n</body>');
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Phase 3 JavaScript successfully applied to index.html! New length:', html.length);

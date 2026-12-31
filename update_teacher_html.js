const fs = require('fs');
let html = fs.readFileSync('teacher.html', 'utf8');

console.log('Original length:', html.length);

// 1. Remove Teacher Verification & Institutional RBAC Notice
const tscNoticePattern = /<!-- Teacher Verification & Institutional RBAC Notice -->[\s\S]*?<\/div>\s*<\/div>/;
if (tscNoticePattern.test(html)) {
  html = html.replace(tscNoticePattern, '');
  console.log('✓ Removed TSC Verified Educator notice block');
} else {
  console.log('! Could not find tscNoticePattern');
}

// 2. Replace navigation list with the 12 clean views
const oldNavRegex = /<!-- Navigation Scroll Container -->[\s\S]*?<\/nav>/;
const newNav = `<!-- Navigation Scroll Container -->
    <nav class="flex-1 overflow-y-auto px-3 py-2 space-y-5 text-xs">
      
      <!-- Group: Academic Core -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Academic Core</div>
        <div class="space-y-0.5">
          <a href="#overview" onclick="navigateTo('overview')" id="nav-overview" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="layout-dashboard" class="w-4 h-4 text-slate-400"></i>
            <span>Overview</span>
          </a>
          <a href="#classes" onclick="navigateTo('classes')" id="nav-classes" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="users-round" class="w-4 h-4 text-slate-400"></i>
            <span>My Classes</span>
          </a>
          <a href="#students" onclick="navigateTo('students')" id="nav-students" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="graduation-cap" class="w-4 h-4 text-slate-400"></i>
            <span>Students</span>
          </a>
        </div>
      </div>

      <!-- Group: Teaching & Learning -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Teaching & Learning</div>
        <div class="space-y-0.5">
          <a href="#assignments" onclick="navigateTo('assignments')" id="nav-assignments" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="book-open-check" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Homework</span>
            <span id="badge-awaiting-marking" class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">4</span>
          </a>
          <a href="#assignment-builder" onclick="navigateTo('assignment-builder')" id="nav-assignment-builder" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="file-plus-2" class="w-4 h-4 text-slate-400"></i>
            <span>Assignment Builder</span>
          </a>
          <a href="#assessments" onclick="navigateTo('assessments')" id="nav-assessments" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="clipboard-check" class="w-4 h-4 text-slate-400"></i>
            <span>Quizzes and Assessments</span>
          </a>
          <a href="#marking" onclick="navigateTo('marking')" id="nav-marking" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="check-square" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Marking and Feedback</span>
            <span id="badge-nav-marking-count" class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">4</span>
          </a>
        </div>
      </div>

      <!-- Group: Insights & Curriculum -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Insights & Curriculum</div>
        <div class="space-y-0.5">
          <a href="#analytics" onclick="navigateTo('analytics')" id="nav-analytics" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="line-chart" class="w-4 h-4 text-slate-400"></i>
            <span>Progress Analytics</span>
          </a>
          <a href="#curriculum" onclick="navigateTo('curriculum')" id="nav-curriculum" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="library" class="w-4 h-4 text-slate-400"></i>
            <span>Subjects and Curriculum</span>
          </a>
          <a href="#reports" onclick="navigateTo('reports')" id="nav-reports" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="file-text" class="w-4 h-4 text-slate-400"></i>
            <span>Reports and Exports</span>
          </a>
        </div>
      </div>

      <!-- Group: Account & Administration -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Account & School</div>
        <div class="space-y-0.5">
          <a href="#notifications" onclick="navigateTo('notifications')" id="nav-notifications" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="bell" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Notifications</span>
            <span id="badge-unread-notifs" class="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#128F88] text-white">2</span>
          </a>
          <a href="#settings" onclick="navigateTo('settings')" id="nav-settings" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="settings" class="w-4 h-4 text-slate-400"></i>
            <span>Account Settings</span>
          </a>
        </div>
      </div>

    </nav>`;

if (oldNavRegex.test(html)) {
  html = html.replace(oldNavRegex, newNav);
  console.log('✓ Replaced navigation with 12 structured items');
} else {
  console.log('! Could not find oldNavRegex');
}

// 3. Replace view-admin with view-marking
const oldViewAdminRegex = /<!-- =+ -->\s*<!-- VIEW 13: SCHOOL ADMINISTRATION[\s\S]*?<\/section>/;
const newViewMarking = `<!-- ===================================================================== -->
      <!-- VIEW 7: MARKING AND FEEDBACK WORKSPACE (#marking)                     -->
      <!-- ===================================================================== -->
      <section id="view-marking" class="portal-view space-y-6">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-[#128F88]">Evaluation Workspace</span>
              <span class="text-xs text-slate-500 font-medium">CBC Competency Rubric</span>
            </div>
            <h1 class="text-2xl font-extrabold text-[#10243A] mt-1">Marking and Student Feedback</h1>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs px-3 py-1 rounded-full bg-amber-50 text-amber-700 font-bold border border-amber-200">
              <span id="marking-pending-kpi">4</span> Submissions Awaiting Marking
            </span>
          </div>
        </div>

        <!-- Marking Summary KPIs -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
            <span class="text-slate-400 text-xs block">Awaiting Marking</span>
            <span id="marking-kpi-awaiting" class="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1 block">4</span>
            <span class="text-[11px] text-slate-500">Requires teacher rubric review</span>
          </div>
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
            <span class="text-slate-400 text-xs block">Graded & Returned</span>
            <span id="marking-kpi-graded" class="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1 block">28</span>
            <span class="text-[11px] text-slate-500">Feedback released to students</span>
          </div>
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
            <span class="text-slate-400 text-xs block">Average Score</span>
            <span id="marking-kpi-avg" class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-1 block">76%</span>
            <span class="text-[11px] text-slate-500">Meeting Expectations band</span>
          </div>
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
            <span class="text-slate-400 text-xs block">Evaluation System</span>
            <span class="text-2xl sm:text-3xl font-extrabold text-[#128F88] mt-1 block">CBC</span>
            <span class="text-[11px] text-slate-500">KICD 4-Level Performance Scale</span>
          </div>
        </div>

        <!-- Submissions Roster & Interactive Grading -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 class="text-base font-extrabold text-[#10243A]">Submissions Queue</h3>
              <p class="text-xs text-slate-500">Review student written answers, award marks, apply rubrics, and return feedback</p>
            </div>
            <div class="flex items-center gap-2">
              <select id="marking-filter-status" onchange="filterMarkingSubmissions()" class="text-xs px-3 py-1.5 rounded-lg border border-slate-200 font-medium">
                <option value="all">All Submissions</option>
                <option value="awaiting" selected>Awaiting Marking (4)</option>
                <option value="marked">Graded & Returned</option>
              </select>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th class="py-2.5 px-3">Student</th>
                  <th class="py-2.5 px-3">Assignment</th>
                  <th class="py-2.5 px-3">Class</th>
                  <th class="py-2.5 px-3">Submitted</th>
                  <th class="py-2.5 px-3 text-center">Score</th>
                  <th class="py-2.5 px-3 text-center">Status</th>
                  <th class="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody id="marking-workspace-tbody" class="divide-y divide-slate-100 text-slate-700">
                <!-- Populated dynamically -->
              </tbody>
            </table>
          </div>
        </div>

      </section>`;

if (oldViewAdminRegex.test(html)) {
  html = html.replace(oldViewAdminRegex, newViewMarking);
  console.log('✓ Replaced view-admin with view-marking');
} else {
  console.log('! Could not find oldViewAdminRegex');
}

// 4. Update pageNames mapping in navigateTo
html = html.replace(
  /'admin': 'School Administration'/,
  `'marking': 'Marking and Feedback Workspace'`
);

// 5. Update loadViewData
html = html.replace(
  /case 'admin':\s*renderAdminView\(\);\s*break;/,
  `case 'marking': await renderMarkingWorkspace(); break;`
);

// 6. Clean up KNEC Center and TSC Number strings
html = html.replace(/KNEC Center No: 20401089 &bull; /g, '');
html = html.replace(/TSC Teacher Registration Number/g, 'Staff Registration Reference');
html = html.replace(/value="TSC\/849201\/KE"/g, 'value="STF-GK-2026-042"');

fs.writeFileSync('teacher.html', html, 'utf8');
console.log('Updated teacher.html successfully! New length:', html.length);

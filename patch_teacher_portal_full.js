const fs = require('fs');

let html = fs.readFileSync('teacher.html', 'utf8');

// 1. UPDATE NAVIGATION
const navRegex = /<!-- Navigation Scroll Container -->[\s\S]*?<\/nav>/;

const newNav = `<!-- Navigation Scroll Container -->
    <nav class="flex-1 overflow-y-auto px-3 py-2 space-y-5 text-xs">
      
      <!-- Group 1: Academic Overview -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Academic Overview</div>
        <div class="space-y-0.5">
          <a href="#overview" onclick="navigateTo('overview')" id="nav-overview" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="layout-dashboard" class="w-4 h-4 text-slate-400"></i>
            <span>Overview Dashboard</span>
          </a>
          <a href="#classes" onclick="navigateTo('classes')" id="nav-classes" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="users-round" class="w-4 h-4 text-slate-400"></i>
            <span>My Classes</span>
          </a>
          <a href="#students" onclick="navigateTo('students')" id="nav-students" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="graduation-cap" class="w-4 h-4 text-slate-400"></i>
            <span>Students</span>
          </a>
        </div>
      </div>

      <!-- Group 2: Teaching and Assessment -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Teaching and Assessment</div>
        <div class="space-y-0.5">
          <a href="#assignments" onclick="navigateTo('assignments')" id="nav-assignments" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="book-open-check" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Homework & Assignments</span>
            <span id="badge-awaiting-marking" class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">4</span>
          </a>
          <a href="#assignment-builder" onclick="navigateTo('assignment-builder')" id="nav-assignment-builder" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="file-plus-2" class="w-4 h-4 text-slate-400"></i>
            <span>Quiz & Test Builder</span>
          </a>
          <a href="#question-bank" onclick="navigateTo('question-bank')" id="nav-question-bank" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="help-circle" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Question Bank</span>
            <span class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300">28+</span>
          </a>
          <a href="#marking" onclick="navigateTo('marking')" id="nav-marking" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="check-square" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Marking & Feedback</span>
            <span id="badge-nav-marking-count" class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">4</span>
          </a>
        </div>
      </div>

      <!-- Group 3: Insights and Curriculum -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Insights and Curriculum</div>
        <div class="space-y-0.5">
          <a href="#student-progress" onclick="navigateTo('student-progress')" id="nav-student-progress" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="trending-up" class="w-4 h-4 text-slate-400"></i>
            <span>Student Progress</span>
          </a>
          <a href="#analytics" onclick="navigateTo('analytics')" id="nav-analytics" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="line-chart" class="w-4 h-4 text-slate-400"></i>
            <span>Class Analytics</span>
          </a>
          <a href="#curriculum" onclick="navigateTo('curriculum')" id="nav-curriculum" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="library" class="w-4 h-4 text-slate-400"></i>
            <span>Subjects & Curriculum</span>
          </a>
          <a href="#reports" onclick="navigateTo('reports')" id="nav-reports" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="file-text" class="w-4 h-4 text-slate-400"></i>
            <span>Reports & Exports</span>
          </a>
        </div>
      </div>

      <!-- Group 4: School and Account Management -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">School and Account Management</div>
        <div class="space-y-0.5">
          <a href="#class-management" onclick="navigateTo('class-management')" id="nav-class-management" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="shield-check" class="w-4 h-4 text-slate-400"></i>
            <span>Class Management & Joining Codes</span>
          </a>
          <a href="#notifications" onclick="navigateTo('notifications')" id="nav-notifications" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="bell" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Notifications</span>
            <span id="badge-unread-notifs" class="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#128F88] text-white">2</span>
          </a>
          <a href="#settings" onclick="navigateTo('settings')" id="nav-settings" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white transition">
            <i data-lucide="settings" class="w-4 h-4 text-slate-400"></i>
            <span>Account Settings</span>
          </a>
        </div>
      </div>

    </nav>`;

html = html.replace(navRegex, newNav);

// 2. INJECT NEW VIEWS: #view-question-bank, #view-student-progress, #view-class-management
const newViewsMarkup = `
      <!-- =================================================================== -->
      <!-- VIEW: QUESTION BANK                                                 -->
      <!-- =================================================================== -->
      <section id="view-question-bank" class="portal-view space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">CBC Question Bank</h1>
            <p class="text-sm text-slate-600 mt-0.5">Curriculum-aligned items across junior secondary strands. Add questions directly to quizzes and assignments.</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-[#128F88] border border-teal-200">
              Kenya Junior School • Grade 8
            </span>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center gap-3 text-xs">
          <div class="flex-1 min-w-[200px]">
            <input type="text" id="qb-search-input" oninput="debounce(filterQuestionBank, 300)()" placeholder="Search prompt, strand, or learning outcome..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#128F88] bg-slate-50" />
          </div>
          <div>
            <select id="qb-subject-filter" onchange="filterQuestionBank()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium focus:outline-none focus:border-[#128F88]">
              <option value="all">All Subjects</option>
              <option value="maths">Mathematics</option>
              <option value="science">Integrated Science</option>
              <option value="pre-technical">Pre-Technical Studies</option>
              <option value="agriculture">Agriculture & Nutrition</option>
              <option value="kiswahili">Kiswahili & Fasihi</option>
              <option value="social-studies">Social Studies</option>
              <option value="english">English Language</option>
            </select>
          </div>
          <div>
            <select id="qb-type-filter" onchange="filterQuestionBank()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium focus:outline-none focus:border-[#128F88]">
              <option value="all">All Question Types</option>
              <option value="multiple-choice">Multiple Choice</option>
              <option value="numerical">Numerical Calculation</option>
              <option value="fill-in-blank">Fill in the Blank</option>
              <option value="true-false">True / False</option>
              <option value="written">Written / Inquiry</option>
            </select>
          </div>
          <div>
            <select id="qb-difficulty-filter" onchange="filterQuestionBank()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium focus:outline-none focus:border-[#128F88]">
              <option value="all">All Difficulties</option>
              <option value="Introductory">Introductory</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div class="flex items-center justify-between text-xs text-slate-500 px-1">
          <span id="qb-count-label">Loading questions...</span>
          <span>Aligned to KICD 2026 CBC Framework</span>
        </div>

        <!-- Question Cards Grid -->
        <div id="qb-cards-container" class="space-y-4">
          <!-- Rendered dynamically -->
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- VIEW: STUDENT PROGRESS                                              -->
      <!-- =================================================================== -->
      <section id="view-student-progress" class="portal-view space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Student Academic Progress</h1>
            <p class="text-sm text-slate-600 mt-0.5">CBC Competency-based progression, learning milestones, and competency bands across enrolled cohorts.</p>
          </div>
          <button onclick="navigateTo('reports')" class="px-4 py-2 rounded-xl bg-[#10243A] hover:bg-[#1A3452] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
            <i data-lucide="download" class="w-3.5 h-3.5"></i>
            <span>Export Progress Report</span>
          </button>
        </div>

        <!-- Competency KPI Distribution -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm border-l-4 border-l-emerald-500">
            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Exceeding Expectations (EE)</div>
            <div class="text-2xl font-extrabold text-emerald-600 font-mono mt-1" id="prog-kpi-ee">14</div>
            <div class="text-[11px] text-slate-500 mt-0.5">36.8% of enrolled students</div>
          </div>
          <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm border-l-4 border-l-teal-500">
            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Meeting Expectations (ME)</div>
            <div class="text-2xl font-extrabold text-teal-600 font-mono mt-1" id="prog-kpi-me">19</div>
            <div class="text-[11px] text-slate-500 mt-0.5">50.0% of enrolled students</div>
          </div>
          <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm border-l-4 border-l-amber-500">
            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Approaching Expectations (AE)</div>
            <div class="text-2xl font-extrabold text-amber-600 font-mono mt-1" id="prog-kpi-ae">4</div>
            <div class="text-[11px] text-slate-500 mt-0.5">10.5% require targeted support</div>
          </div>
          <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm border-l-4 border-l-rose-500">
            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Below Expectations (BE)</div>
            <div class="text-2xl font-extrabold text-rose-600 font-mono mt-1" id="prog-kpi-be">1</div>
            <div class="text-[11px] text-slate-500 mt-0.5">2.6% intensive intervention</div>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-3 flex-wrap">
            <select id="prog-class-filter" onchange="filterStudentProgress()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium focus:outline-none focus:border-[#128F88]">
              <option value="all">All Classes</option>
              <option value="class-8a">Grade 8A Emerald (Integrated Science)</option>
              <option value="class-8b">Grade 8B Topaz (Kiswahili & Fasihi)</option>
              <option value="class-7b">Grade 7B Sapphire (Integrated Science)</option>
            </select>
            <select id="prog-band-filter" onchange="filterStudentProgress()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium focus:outline-none focus:border-[#128F88]">
              <option value="all">All CBC Bands</option>
              <option value="EE">Exceeding Expectations (EE)</option>
              <option value="ME">Meeting Expectations (ME)</option>
              <option value="AE">Approaching Expectations (AE)</option>
              <option value="BE">Below Expectations (BE)</option>
            </select>
          </div>
          <input type="text" id="prog-search-input" oninput="debounce(filterStudentProgress, 250)()" placeholder="Search by name or admission no..." class="w-64 px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#128F88] bg-slate-50" />
        </div>

        <!-- Progress Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="overflow-x-auto text-xs">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold">
                  <th class="py-3 px-4">Student & Adm No.</th>
                  <th class="py-3 px-3">Class</th>
                  <th class="py-3 px-3 text-center">CBC Competency Band</th>
                  <th class="py-3 px-3 text-center">HW Completion</th>
                  <th class="py-3 px-3 text-center">Avg Assessment</th>
                  <th class="py-3 px-3">Topic Strengths</th>
                  <th class="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="student-progress-tbody" class="divide-y divide-slate-100">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- VIEW: CLASS MANAGEMENT & JOINING CODES                             -->
      <!-- =================================================================== -->
      <section id="view-class-management" class="portal-view space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Class Management & Joining Codes</h1>
            <p class="text-sm text-slate-600 mt-0.5">Create classes, issue student enrolment codes, manage rosters, and supervise cohort capacity.</p>
          </div>
          <div class="flex items-center gap-3">
            <button onclick="openCreateClassModal()" class="px-4 py-2 rounded-xl bg-[#10243A] hover:bg-[#1A3452] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
              <i data-lucide="folder-plus" class="w-3.5 h-3.5"></i>
              <span>Create New Class</span>
            </button>
            <button onclick="openCreateInviteModal()" class="px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
              <i data-lucide="key" class="w-3.5 h-3.5"></i>
              <span>Issue Joining Code</span>
            </button>
          </div>
        </div>

        <!-- ACTIVE JOINING CODES TABLE -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg bg-teal-50 text-[#128F88] flex items-center justify-center font-bold">
                <i data-lucide="key-round" class="w-3.5 h-3.5"></i>
              </div>
              <h3 class="text-sm font-bold text-[#10243A]">Active Student Enrolment Codes</h3>
            </div>
            <button onclick="loadTeacherJoiningCodes()" class="text-xs text-[#128F88] hover:underline font-semibold flex items-center gap-1">
              <i data-lucide="refresh-cw" class="w-3 h-3"></i>
              <span>Refresh</span>
            </button>
          </div>

          <div class="overflow-x-auto text-xs">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <th class="py-2.5 px-3">Joining Code</th>
                  <th class="py-2.5 px-3">Assigned Class</th>
                  <th class="py-2.5 px-3">Subject</th>
                  <th class="py-2.5 px-3 text-center">Enrolled / Cap</th>
                  <th class="py-2.5 px-3">Expires At</th>
                  <th class="py-2.5 px-3 text-center">Status</th>
                  <th class="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="management-joining-codes-tbody" class="divide-y divide-slate-100">
                <!-- Dynamically loaded -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- CLASS ROSTER MANAGEMENT -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <i data-lucide="users" class="w-3.5 h-3.5"></i>
              </div>
              <div>
                <h3 class="text-sm font-bold text-[#10243A]">Class Enrolment Roster & Student Removal</h3>
                <p class="text-[11px] text-slate-500">Supervise students enrolled via joining codes. Remove students if enrolled erroneously.</p>
              </div>
            </div>
            <div>
              <select id="mgmt-roster-class-select" onchange="renderManagementRoster()" class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-medium text-xs focus:outline-none focus:border-[#128F88]">
                <!-- Loaded dynamically -->
              </select>
            </div>
          </div>

          <div class="overflow-x-auto text-xs">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <th class="py-2.5 px-3">Student Name</th>
                  <th class="py-2.5 px-3">Admission No.</th>
                  <th class="py-2.5 px-3">Gender</th>
                  <th class="py-2.5 px-3 text-center">Attendance</th>
                  <th class="py-2.5 px-3 text-center">Average Score</th>
                  <th class="py-2.5 px-3 text-center">CBC Band</th>
                  <th class="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody id="mgmt-roster-tbody" class="divide-y divide-slate-100">
                <!-- Rendered dynamically -->
              </tbody>
            </table>
          </div>
        </div>
      </section>
`;

// Insert new views before </main>
const mainEnd = html.indexOf('</main>');
html = html.substring(0, mainEnd) + newViewsMarkup + '\n' + html.substring(mainEnd);

// 3. ADD CREATE CLASS MODAL
const newClassModalMarkup = `
  <!-- CREATE CLASS MODAL -->
  <div id="modal-create-class" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 hidden">
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-left space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center font-bold">
            <i data-lucide="folder-plus" class="w-4 h-4"></i>
          </div>
          <h3 class="text-base font-extrabold text-[#10243A]">Create New Class Cohort</h3>
        </div>
        <button onclick="closeCreateClassModal()" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleCreateClass(event)" class="space-y-3.5 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1" for="modal-class-grade">Curriculum Grade *</label>
          <select id="modal-class-grade" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-[#128F88]">
            <option value="Grade 8" selected>Junior School Grade 8</option>
            <option value="Grade 7">Junior School Grade 7</option>
            <option value="Grade 9">Junior School Grade 9</option>
          </select>
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1" for="modal-class-stream">Class Stream / Cohort Name *</label>
          <input id="modal-class-stream" type="text" required placeholder="e.g. 8A Emerald, 8C Diamond" class="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-[#128F88]" />
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1" for="modal-class-subject">Subject / Learning Area *</label>
          <select id="modal-class-subject" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-[#128F88]">
            <option value="Integrated Science" selected>Integrated Science</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Pre-Technical Studies">Pre-Technical Studies</option>
            <option value="Agriculture & Nutrition">Agriculture & Nutrition</option>
            <option value="Kiswahili & Fasihi">Kiswahili & Fasihi</option>
            <option value="Social Studies">Social Studies</option>
            <option value="English Language">English Language</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1" for="modal-class-capacity">Max Enrolments</label>
            <input id="modal-class-capacity" type="number" min="5" max="80" value="40" class="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-[#128F88]" />
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1" for="modal-class-term">Academic Term</label>
            <select id="modal-class-term" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-[#128F88]">
              <option value="Term 1 2026" selected>Term 1 2026</option>
              <option value="Term 2 2026">Term 2 2026</option>
            </select>
          </div>
        </div>

        <div class="p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 leading-relaxed text-[11px]">
          <span class="font-bold">Instant Student Joining:</span> Creating a class automatically provisions an official institutional joining code so learners can connect immediately from <span class="font-mono font-bold">/app</span>.
        </div>

        <div class="pt-2 flex items-center justify-end gap-2.5">
          <button type="button" onclick="closeCreateClassModal()" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold">
            Cancel
          </button>
          <button type="submit" id="btn-submit-create-class" class="px-5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold transition flex items-center gap-1.5">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Create Class</span>
          </button>
        </div>
      </form>
    </div>
  </div>
`;

// Insert before </body>
html = html.replace('</body>', newClassModalMarkup + '\n</body>');

fs.writeFileSync('teacher.html', html, 'utf8');
console.log('Navigation, views, and modal successfully injected into teacher.html!');

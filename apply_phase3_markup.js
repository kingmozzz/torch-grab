const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// Backup original index.html
fs.writeFileSync(path.join(__dirname, 'index.html.bak_phase3'), html, 'utf8');
console.log('Original index.html backed up. Length:', html.length);

// 1. Add assignments_data.js to <head> if not already present
if (!html.includes('assignments_data.js')) {
  html = html.replace(
    '<script src="questions_bank.js"></script>',
    '<script src="questions_bank.js"></script>\n  <script src="assignments_data.js"></script>'
  );
  console.log('✓ Added assignments_data.js script tag to <head>');
}

// 2. Fix the Learner Hub Greeting in HTML markup (Remove "Naser" default, only "Mohamed")
html = html.replace(
  '<span class="text-teal-300 font-extrabold" id="home-student-name">Mohamed Naser</span>',
  '<span class="text-teal-300 font-extrabold" id="home-student-name">Mohamed</span>'
);
console.log('✓ Fixed default greeting text to first name only in markup');

// 3. Add id="continue-learning-card" to the Continue Where You Left Off card
const oldContinueCard = `<div class="inline-flex items-center gap-4 px-4 py-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 hover:border-coral-400/50 transition-all cursor-pointer group shadow-sm" onclick="openSubjectModal('maths')">`;
const newContinueCard = `<div id="continue-learning-card" class="inline-flex items-center gap-4 px-4 py-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 hover:border-coral-400/50 transition-all cursor-pointer group shadow-sm" onclick="handleContinueLearningClick()">`;
if (html.includes(oldContinueCard)) {
  html = html.replace(oldContinueCard, newContinueCard);
  console.log('✓ Added dynamic hook to Continue Where You Left Off card');
}

// 4. Add Notification Bell and Dropdown to Header
const headerTarget = `<!-- Dark/Light Mode Switcher -->`;
const notificationBellMarkup = `<!-- Notification Bell with Live Unread Badge & Interactive Panel -->
          <div class="relative">
            <button id="btn-notifications" onclick="toggleNotificationPanel(event)" class="relative p-1.5 sm:p-2 text-surface-500 hover:text-surface-800 dark:hover:text-surface-200 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors" title="Notifications & Deadlines">
              <i data-lucide="bell" class="w-4.5 h-4.5"></i>
              <span id="notification-badge" class="absolute top-1 right-1 flex h-2.5 w-2.5">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
              </span>
            </button>

            <!-- Dropdown Notification Panel -->
            <div id="notification-panel" class="hidden absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-2xl z-50 overflow-hidden animate-popIn">
              <div class="p-3.5 border-b border-surface-100 dark:border-surface-800 flex items-center justify-between bg-surface-50/50 dark:bg-surface-950/50">
                <div class="flex items-center gap-2">
                  <span class="text-xs font-bold text-surface-900 dark:text-white">Notifications</span>
                  <span id="notification-panel-count" class="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-coral-100 dark:bg-coral-950 text-coral-600 dark:text-coral-300">2 New</span>
                </div>
                <button onclick="markAllNotificationsAsRead()" class="text-[11px] font-semibold text-turquoise-600 hover:text-turquoise-700 dark:text-turquoise-400">Mark all as read</button>
              </div>
              <div id="notification-items-list" class="divide-y divide-surface-100 dark:divide-surface-800/60 max-h-80 overflow-y-auto">
                <!-- Notifications injected via JS -->
              </div>
            </div>
          </div>

          `;

if (html.includes(headerTarget) && !html.includes('id="btn-notifications"')) {
  html = html.replace(headerTarget, notificationBellMarkup + headerTarget);
  console.log('✓ Added notification bell and panel to header');
}

// 5. Update Sidebar Footer with Profile Dropdown Menu & Settings Gear Icon
const oldSidebarFooter = `      <!-- Bottom User Profile Card (Dynamic with Account Switcher) -->
      <div class="p-3 border-t border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-950/50">
        <div class="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 shadow-xs">
          <div class="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1" onclick="openAccountSwitcherModal()" title="Switch Student Profile / Test Baseline">
            <div class="relative flex-shrink-0">
              <div id="sidebar-user-avatar" class="w-9 h-9 rounded-xl bg-navy-800 text-white font-extrabold text-xs flex items-center justify-center shadow-xs border border-navy-700">
                MN
              </div>
              <span id="sidebar-user-status-dot" class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-turquoise-500 border-2 border-white dark:border-surface-900"></span>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span id="sidebar-user-name" class="text-xs font-bold text-surface-900 dark:text-white leading-tight truncate">Mohamed Naser</span>
                <span id="profile-lvl-badge" class="text-[9px] font-extrabold px-1 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex-shrink-0">LVL 14</span>
              </div>
              <p id="sidebar-user-sub" class="text-[10px] text-surface-400 font-medium truncate">Year 11 • Greenwood</p>
            </div>
          </div>
          <button onclick="openAccountSwitcherModal()" class="p-1.5 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors flex-shrink-0" title="Switch Student Profile">
            <i data-lucide="users" class="w-4 h-4"></i>
          </button>
        </div>
      </div>`;

const newSidebarFooter = `      <!-- Bottom User Profile Card (Dynamic with Profile Dropdown & Settings Gear) -->
      <div class="p-3 border-t border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-950/50 relative">
        <div class="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 shadow-xs">
          <!-- Clickable profile card opens Profile Dropdown Menu -->
          <div class="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1 group" onclick="toggleProfileDropdown(event)" title="Student Account Menu">
            <div class="relative flex-shrink-0">
              <div id="sidebar-user-avatar" class="w-9 h-9 rounded-xl bg-navy-800 text-white font-extrabold text-xs flex items-center justify-center shadow-xs border border-navy-700">
                MN
              </div>
              <span id="sidebar-user-status-dot" class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-turquoise-500 border-2 border-white dark:border-surface-900"></span>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span id="sidebar-user-name" class="text-xs font-bold text-surface-900 dark:text-white leading-tight truncate group-hover:text-coral-500 transition-colors">Mohamed Naser</span>
                <span id="profile-lvl-badge" class="text-[9px] font-extrabold px-1 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex-shrink-0">LVL 14</span>
              </div>
              <p id="sidebar-user-sub" class="text-[10px] text-surface-400 font-medium truncate">Year 11 Student • Form 11B</p>
            </div>
            <i data-lucide="chevron-up" class="w-3.5 h-3.5 text-surface-400 group-hover:text-surface-700 dark:group-hover:text-surface-200 transition-transform"></i>
          </div>

          <!-- Subtle Gear Icon directly to Settings -->
          <button onclick="navigateTo('settings')" class="p-1.5 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors flex-shrink-0 ml-1" title="Account Settings">
            <i data-lucide="settings" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Student Profile Dropdown Menu (Requirement: Small Profile Menu) -->
        <div id="profile-dropdown-menu" class="hidden absolute bottom-16 left-3 right-3 p-2 bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 shadow-2xl z-50 space-y-1 animate-popIn">
          <div class="px-3 py-2 border-b border-surface-100 dark:border-surface-800">
            <p id="dropdown-user-name" class="text-xs font-extrabold text-surface-900 dark:text-white">Mohamed Naser</p>
            <p id="dropdown-user-email" class="text-[10px] text-surface-500 truncate">mohamed.naser@greenwood.sch.uk</p>
          </div>
          <button onclick="navigateTo('progress'); toggleProfileDropdown()" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
            <i data-lucide="user" class="w-3.5 h-3.5 text-surface-400"></i>
            <span>My Profile</span>
          </button>
          <button onclick="navigateTo('settings'); toggleProfileDropdown()" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
            <i data-lucide="settings" class="w-3.5 h-3.5 text-surface-400"></i>
            <span>Account Settings</span>
          </button>
          <button onclick="openHelpSupportModal(); toggleProfileDropdown()" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
            <i data-lucide="help-circle" class="w-3.5 h-3.5 text-surface-400"></i>
            <span>Help & Support</span>
          </button>
          <button onclick="openAccountSwitcherModal(); toggleProfileDropdown()" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
            <i data-lucide="users" class="w-3.5 h-3.5 text-turquoise-600"></i>
            <span>Switch Profile</span>
          </button>
          <div class="border-t border-surface-100 dark:border-surface-800 my-1"></div>
          <button onclick="logoutStudent(); toggleProfileDropdown()" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors">
            <i data-lucide="log-out" class="w-3.5 h-3.5 text-rose-500"></i>
            <span>Log Out</span>
          </button>
        </div>
      </div>`;

if (html.includes(oldSidebarFooter)) {
  html = html.replace(oldSidebarFooter, newSidebarFooter);
  console.log('✓ Updated sidebar footer with profile dropdown and settings gear');
}

// 6. Update view-assignments with proper filter tabs (To Do, In Progress, Submitted, Completed, Overdue)
const oldAssignmentTabs = `<div class="flex items-center gap-1.5 bg-surface-100 dark:bg-surface-800 p-1 rounded-xl text-xs font-semibold" id="assignment-filter-tabs">
            <button onclick="filterAssignments('all', this)" class="asg-filter-btn px-3 py-1 rounded-lg bg-white dark:bg-surface-900 text-surface-900 dark:text-white shadow-xs">All (5)</button>
            <button onclick="filterAssignments('due-soon', this)" class="asg-filter-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white">Due Soon (2)</button>
            <button onclick="filterAssignments('in-progress', this)" class="asg-filter-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white">In Progress (1)</button>
            <button onclick="filterAssignments('not-started', this)" class="asg-filter-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white">Not Started (1)</button>
            <button onclick="filterAssignments('completed', this)" class="asg-filter-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white">Completed (1)</button>
          </div>`;

const newAssignmentTabs = `<div class="flex items-center gap-1 bg-surface-100 dark:bg-surface-800 p-1 rounded-xl text-xs font-semibold overflow-x-auto max-w-full" id="assignment-filter-tabs">
            <button id="asg-tab-all" onclick="filterAssignments('all', this)" class="asg-filter-btn px-3 py-1 rounded-lg bg-white dark:bg-surface-900 text-surface-900 dark:text-white shadow-xs transition-colors whitespace-nowrap">All (<span id="count-asg-all">7</span>)</button>
            <button id="asg-tab-todo" onclick="filterAssignments('todo', this)" class="asg-filter-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white transition-colors whitespace-nowrap">To Do (<span id="count-asg-todo">2</span>)</button>
            <button id="asg-tab-in-progress" onclick="filterAssignments('in-progress', this)" class="asg-filter-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white transition-colors whitespace-nowrap">In Progress (<span id="count-asg-in-progress">2</span>)</button>
            <button id="asg-tab-submitted" onclick="filterAssignments('submitted', this)" class="asg-filter-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white transition-colors whitespace-nowrap">Submitted (<span id="count-asg-submitted">1</span>)</button>
            <button id="asg-tab-completed" onclick="filterAssignments('completed', this)" class="asg-filter-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white transition-colors whitespace-nowrap">Completed (<span id="count-asg-completed">1</span>)</button>
            <button id="asg-tab-overdue" onclick="filterAssignments('overdue', this)" class="asg-filter-btn px-3 py-1 rounded-lg text-rose-600 dark:text-rose-400 hover:text-rose-700 transition-colors whitespace-nowrap">Overdue (<span id="count-asg-overdue">1</span>)</button>
          </div>`;

if (html.includes(oldAssignmentTabs)) {
  html = html.replace(oldAssignmentTabs, newAssignmentTabs);
  console.log('✓ Updated assignments page filter tabs');
}

// 7. Inject view-assignment-workspace & view-settings before view-revision
const viewRevisionTarget = `<!-- =====================================================================
           VIEW 4: DEDICATED REVISION SYSTEM (QUIZ & FLASHCARDS)`;

const newViewsMarkup = `<!-- =====================================================================
           VIEW 3B: FULL DEDICATED HOMEWORK ASSESSMENT WORKSPACE
           Replaces narrow modal popup with complete desktop assessment canvas
           ===================================================================== -->
      <div id="view-assignment-workspace" class="flex-1 flex flex-col h-full overflow-hidden hidden bg-surface-50 dark:bg-surface-950 view-container">
        <!-- Structured Top Bar -->
        <header class="h-16 px-4 sm:px-6 bg-white dark:bg-surface-900 border-b border-surface-200 dark:border-surface-800 flex items-center justify-between gap-4 flex-shrink-0 z-10">
          <div class="flex items-center gap-3 min-w-0">
            <button onclick="exitHomeworkWorkspace()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 hover:bg-surface-100 dark:hover:bg-surface-700 text-xs font-bold text-surface-700 dark:text-surface-200 transition-colors flex-shrink-0">
              <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
              <span>Assignments</span>
            </button>
            <div class="h-6 w-px bg-surface-200 dark:border-surface-700 hidden sm:block"></div>
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span id="ws-subject-pill" class="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300">MATHEMATICS</span>
                <span id="ws-spec-pill" class="text-[10px] text-surface-400 font-mono hidden md:inline">Edexcel 1MA1</span>
                <span id="ws-due-pill" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-600">Due Tomorrow, 4:00 PM</span>
              </div>
              <h2 id="ws-assignment-title" class="text-sm sm:text-base font-extrabold text-surface-900 dark:text-white truncate">Solving Quadratics by Factorising & Completing the Square</h2>
            </div>
          </div>

          <div class="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
            <!-- Auto-save Status Indicator -->
            <div id="ws-autosave-indicator" class="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-900/60">
              <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-500"></i>
              <span id="ws-autosave-text">All changes saved</span>
            </div>

            <!-- Submit Button Trigger -->
            <button onclick="openHomeworkSubmitReviewModal()" class="px-4 py-2 rounded-xl bg-coral-500 hover:bg-coral-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-coral-500/20 transition-all">
              <i data-lucide="send" class="w-3.5 h-3.5"></i>
              <span>Review & Submit</span>
            </button>
          </div>
        </header>

        <!-- Main Workspace Assessment Canvas: 2-Column Desktop Layout -->
        <div class="flex-1 overflow-hidden flex flex-col lg:flex-row">
          
          <!-- Left / Center: Question Canvas Area -->
          <div class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <div class="max-w-3xl mx-auto space-y-6">

              <!-- Teacher Instructions Callout -->
              <div class="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
                <i data-lucide="info" class="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0"></i>
                <div class="space-y-1">
                  <div class="font-bold flex items-center gap-2">
                    <span id="ws-teacher-name">Mr. Harrison</span>
                    <span class="text-[10px] text-amber-700 dark:text-amber-400 font-normal">• Head of Mathematics</span>
                  </div>
                  <p id="ws-teacher-instructions" class="text-amber-800 dark:text-amber-300/90 leading-relaxed">
                    Ensure full working is shown where required. Answers auto-save continuously to your teacher's gradebook.
                  </p>
                </div>
              </div>

              <!-- Main Active Question Card -->
              <div class="rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 p-6 sm:p-8 shadow-card space-y-6">
                
                <!-- Question Header -->
                <div class="flex items-center justify-between border-b border-surface-100 dark:border-surface-800 pb-4">
                  <div class="flex items-center gap-2.5">
                    <span id="ws-question-counter" class="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200">
                      Question 1 of 10
                    </span>
                    <span id="ws-question-type" class="text-[11px] font-semibold text-surface-500">
                      Multiple Choice
                    </span>
                  </div>
                  <span id="ws-question-status-badge" class="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 rounded-full border border-amber-200/60 dark:border-amber-900/40">
                    Not Answered Yet
                  </span>
                </div>

                <!-- Question Prompt with Math Rendering -->
                <div class="space-y-4">
                  <div id="ws-question-prompt" class="text-base sm:text-lg font-bold text-surface-900 dark:text-white leading-relaxed">
                    <!-- Prompt inserted dynamically -->
                  </div>

                  <!-- Optional Diagram or Code/Context Block -->
                  <div id="ws-question-context" class="hidden p-4 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 font-mono text-xs">
                    <!-- Context inserted dynamically -->
                  </div>
                </div>

                <!-- Answer Input Area -->
                <div id="ws-question-input-area" class="space-y-3 pt-2">
                  <!-- Injected via renderWorkspaceQuestion() -->
                </div>

                <!-- Teacher Hint Expander -->
                <div class="pt-2">
                  <button id="ws-hint-toggle-btn" onclick="toggleWorkspaceHint()" class="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                    <i data-lucide="lightbulb" class="w-3.5 h-3.5 text-amber-500"></i>
                    <span id="ws-hint-toggle-text">Show Teacher Guidance / Concept Hint</span>
                  </button>
                  <div id="ws-hint-box" class="hidden mt-2 p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200/60 dark:border-purple-900/40 text-xs text-purple-900 dark:text-purple-200 animate-fadeIn">
                    <p id="ws-hint-content" class="leading-relaxed"></p>
                  </div>
                </div>

                <!-- Navigation Controls -->
                <div class="flex items-center justify-between border-t border-surface-100 dark:border-surface-800 pt-6">
                  <button id="ws-btn-prev" onclick="prevHomeworkQuestion()" class="px-4 py-2 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 hover:bg-surface-50 dark:hover:bg-surface-800 text-xs font-bold text-surface-700 dark:text-surface-300 flex items-center gap-1.5 transition-colors">
                    <i data-lucide="chevron-left" class="w-4 h-4"></i>
                    <span>Previous Question</span>
                  </button>

                  <div class="text-xs font-semibold text-surface-500 hidden sm:block">
                    Auto-saved continuously
                  </div>

                  <button id="ws-btn-next" onclick="nextHomeworkQuestion()" class="px-5 py-2 rounded-xl bg-turquoise-600 hover:bg-turquoise-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors">
                    <span>Next Question</span>
                    <i data-lucide="chevron-right" class="w-4 h-4"></i>
                  </button>
                </div>

              </div>

            </div>
          </div>

          <!-- Right: Question Palette & Submission Navigation Panel -->
          <div class="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 p-6 flex flex-col justify-between overflow-y-auto flex-shrink-0 space-y-6">
            
            <div class="space-y-6">
              <!-- Palette Header & Progress -->
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <h3 class="text-xs font-extrabold text-surface-900 dark:text-white uppercase tracking-wider">Question Palette</h3>
                  <span id="ws-palette-progress-text" class="text-xs font-mono font-bold text-turquoise-600 dark:text-turquoise-400">0 of 10 Answered</span>
                </div>
                
                <!-- Progress Bar -->
                <div class="w-full h-2 rounded-full bg-surface-100 dark:bg-surface-800 overflow-hidden">
                  <div id="ws-palette-progress-bar" class="h-full bg-gradient-to-r from-teal-400 to-turquoise-500 rounded-full transition-all duration-300" style="width: 0%"></div>
                </div>
              </div>

              <!-- Question Grid Palette (1 to N) -->
              <div>
                <p class="text-[11px] text-surface-400 mb-2 font-medium">Jump directly to any question:</p>
                <div id="ws-palette-grid" class="grid grid-cols-5 gap-2">
                  <!-- Dynamically generated 1..N buttons -->
                </div>
              </div>

              <!-- Legend -->
              <div class="space-y-1.5 text-[11px] text-surface-500 border-t border-surface-100 dark:border-surface-800 pt-3">
                <div class="flex items-center gap-2">
                  <span class="w-3 h-3 rounded bg-teal-500"></span>
                  <span>Answered & saved</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-3 h-3 rounded border-2 border-turquoise-500 bg-surface-100 dark:bg-surface-800"></span>
                  <span>Currently viewing</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-3 h-3 rounded bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700"></span>
                  <span>Unanswered</span>
                </div>
              </div>
            </div>

            <!-- Bottom Submit Card -->
            <div class="p-4 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 space-y-3">
              <div class="flex items-center justify-between text-xs">
                <span class="text-surface-500">Homework XP Reward</span>
                <span class="font-mono font-bold text-amber-500">+150 XP</span>
              </div>
              <button onclick="openHomeworkSubmitReviewModal()" class="w-full py-2.5 rounded-xl bg-coral-500 hover:bg-coral-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm shadow-coral-500/20 transition-all">
                <i data-lucide="check-circle-2" class="w-4 h-4"></i>
                <span>Review & Submit</span>
              </button>
            </div>

          </div>

        </div>
      </div>

      <!-- =====================================================================
           VIEW 8: DEDICATED STUDENT ACCOUNT & SETTINGS SYSTEM
           Complete multi-tab settings management (Account, Appearance, Notifications, Accessibility, Privacy)
           ===================================================================== -->
      <div id="view-settings" class="flex-1 flex flex-col h-full overflow-hidden hidden bg-surface-50 dark:bg-surface-950 view-container">
        <!-- Settings Header -->
        <header class="h-16 px-6 bg-white dark:bg-surface-900 border-b border-surface-200 dark:border-surface-800 flex items-center justify-between flex-shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold">
              <i data-lucide="settings" class="w-4.5 h-4.5"></i>
            </div>
            <div>
              <h2 class="text-base font-extrabold text-surface-900 dark:text-white">Account & System Settings</h2>
              <p class="text-xs text-surface-500">Manage your profile, appearance, notification preferences and accessibility</p>
            </div>
          </div>
          <button onclick="saveAllAccountSettings()" class="px-4 py-2 rounded-xl bg-turquoise-600 hover:bg-turquoise-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors">
            <i data-lucide="save" class="w-3.5 h-3.5"></i>
            <span>Save Changes</span>
          </button>
        </header>

        <!-- Settings Body Canvas (Tab Navigation + Settings Panels) -->
        <div class="flex-1 overflow-hidden flex flex-col md:flex-row">
          
          <!-- Left Navigation Tabs -->
          <div class="w-full md:w-64 border-b md:border-b-0 md:border-r border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 p-4 space-y-1 flex-shrink-0">
            <button onclick="switchSettingsTab('account')" id="settings-tab-btn-account" class="settings-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-turquoise-50 dark:bg-turquoise-950/60 text-turquoise-800 dark:text-turquoise-200 border border-turquoise-200/80 dark:border-turquoise-900/50 transition-colors">
              <i data-lucide="user" class="w-4 h-4 text-turquoise-600"></i>
              <span>My Account</span>
            </button>
            <button onclick="switchSettingsTab('appearance')" id="settings-tab-btn-appearance" class="settings-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
              <i data-lucide="palette" class="w-4 h-4 text-surface-400"></i>
              <span>Appearance</span>
            </button>
            <button onclick="switchSettingsTab('notifications')" id="settings-tab-btn-notifications" class="settings-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
              <i data-lucide="bell" class="w-4 h-4 text-surface-400"></i>
              <span>Notifications</span>
            </button>
            <button onclick="switchSettingsTab('accessibility')" id="settings-tab-btn-accessibility" class="settings-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
              <i data-lucide="eye" class="w-4 h-4 text-surface-400"></i>
              <span>Accessibility</span>
            </button>
            <button onclick="switchSettingsTab('privacy')" id="settings-tab-btn-privacy" class="settings-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
              <i data-lucide="shield" class="w-4 h-4 text-surface-400"></i>
              <span>Privacy & Security</span>
            </button>
            <div class="border-t border-surface-100 dark:border-surface-800 my-2"></div>
            <button onclick="logoutStudent()" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors">
              <i data-lucide="log-out" class="w-4 h-4 text-rose-500"></i>
              <span>Log Out</span>
            </button>
          </div>

          <!-- Right Content Area -->
          <div class="flex-1 overflow-y-auto p-6 sm:p-8">
            <div class="max-w-3xl mx-auto space-y-6">

              <!-- TAB 1: MY ACCOUNT -->
              <div id="settings-panel-account" class="settings-panel space-y-6">
                <!-- Profile Avatar Card -->
                <div class="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-card flex flex-col sm:flex-row items-center gap-6">
                  <div class="relative">
                    <div id="settings-avatar-preview" class="w-20 h-20 rounded-2xl bg-navy-800 text-white font-extrabold text-2xl flex items-center justify-center shadow-md border-2 border-navy-700">
                      MN
                    </div>
                    <span class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-surface-900"></span>
                  </div>
                  <div class="space-y-1 text-center sm:text-left flex-1">
                    <div class="flex items-center justify-center sm:justify-start gap-2">
                      <h3 id="settings-profile-name" class="text-base font-extrabold text-surface-900 dark:text-white">Mohamed Naser</h3>
                      <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">STUDENT</span>
                    </div>
                    <p id="settings-profile-sub" class="text-xs text-surface-500">Greenwood Secondary School • Year 11 • Form 11B</p>
                    <div class="pt-2 flex items-center justify-center sm:justify-start gap-2">
                      <span class="text-[11px] font-mono font-bold text-surface-400">Student ID: MYRO-2026-11B-042</span>
                    </div>
                  </div>
                </div>

                <!-- Personal Information Form -->
                <div class="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-card space-y-5">
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white border-b border-surface-100 dark:border-surface-800 pb-3">Personal & Academic Details</h3>
                  
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1.5">First Name</label>
                      <input id="settings-first-name" type="text" value="Mohamed" class="w-full px-3 py-2 rounded-xl text-xs bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 text-surface-900 dark:text-white focus:outline-none focus:border-brand-500">
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1.5">Last Name</label>
                      <input id="settings-last-name" type="text" value="Naser" class="w-full px-3 py-2 rounded-xl text-xs bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 text-surface-900 dark:text-white focus:outline-none focus:border-brand-500">
                    </div>
                  </div>

                  <!-- Preferred Name (Highlighted requirement) -->
                  <div class="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/60 dark:border-teal-900/40 space-y-2">
                    <div class="flex items-center justify-between">
                      <label class="block text-xs font-extrabold text-teal-900 dark:text-teal-200">
                        Preferred First Name (Used in Learner Hub Greeting)
                      </label>
                      <span class="text-[10px] text-teal-600 dark:text-teal-400 font-medium">Displayed as "Good evening, Mohamed"</span>
                    </div>
                    <input id="settings-preferred-name" type="text" value="Mohamed" placeholder="e.g. Mohamed" class="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-surface-900 border border-teal-300 dark:border-teal-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400">
                    <p class="text-[11px] text-teal-700 dark:text-teal-300/80">
                      If set, your greeting will address you by this name. If left blank, your official first name will be used automatically.
                    </p>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1.5">School Email</label>
                      <input id="settings-email" type="email" value="mohamed.naser@greenwood.sch.uk" class="w-full px-3 py-2 rounded-xl text-xs bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 text-surface-900 dark:text-white focus:outline-none focus:border-brand-500">
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1.5">School</label>
                      <input id="settings-school" type="text" value="Greenwood Secondary School" disabled class="w-full px-3 py-2 rounded-xl text-xs bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-500 cursor-not-allowed">
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1.5">Year Group</label>
                      <input id="settings-year-group" type="text" value="Year 11" disabled class="w-full px-3 py-2 rounded-xl text-xs bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-500 cursor-not-allowed">
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1.5">Academic Pathway</label>
                      <input id="settings-pathway" type="text" value="GCSE Academic Pathway (Final Revision & Mocks)" disabled class="w-full px-3 py-2 rounded-xl text-xs bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-500 cursor-not-allowed">
                    </div>
                  </div>

                  <div class="pt-3 flex justify-end">
                    <button onclick="saveAllAccountSettings()" class="px-5 py-2.5 rounded-xl bg-turquoise-600 hover:bg-turquoise-700 text-white font-bold text-xs shadow-sm transition-colors">
                      Save Profile Changes
                    </button>
                  </div>
                </div>
              </div>

              <!-- TAB 2: APPEARANCE -->
              <div id="settings-panel-appearance" class="settings-panel hidden space-y-6">
                <div class="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-card space-y-4">
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white border-b border-surface-100 dark:border-surface-800 pb-3">Theme Selection</h3>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <!-- Light Theme -->
                    <div onclick="setThemePreference('light')" class="p-4 rounded-xl border-2 border-surface-200 dark:border-surface-700 hover:border-turquoise-500 cursor-pointer space-y-3 transition-colors group">
                      <div class="h-20 rounded-lg bg-surface-100 p-2 flex flex-col justify-between border border-surface-200">
                        <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-slate-400"></span><span class="w-8 h-1.5 rounded bg-slate-300"></span></div>
                        <div class="h-6 rounded bg-white border border-surface-200"></div>
                      </div>
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-surface-900 dark:text-white">Light Mode</span>
                        <input type="radio" name="theme-pref" id="theme-radio-light" class="text-turquoise-600">
                      </div>
                    </div>
                    <!-- Dark Theme -->
                    <div onclick="setThemePreference('dark')" class="p-4 rounded-xl border-2 border-surface-200 dark:border-surface-700 hover:border-turquoise-500 cursor-pointer space-y-3 transition-colors group">
                      <div class="h-20 rounded-lg bg-[#0F172A] p-2 flex flex-col justify-between border border-slate-700">
                        <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-slate-600"></span><span class="w-8 h-1.5 rounded bg-slate-700"></span></div>
                        <div class="h-6 rounded bg-slate-800 border border-slate-700"></div>
                      </div>
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-surface-900 dark:text-white">Dark Mode</span>
                        <input type="radio" name="theme-pref" id="theme-radio-dark" checked class="text-turquoise-600">
                      </div>
                    </div>
                    <!-- System Default -->
                    <div onclick="setThemePreference('system')" class="p-4 rounded-xl border-2 border-surface-200 dark:border-surface-700 hover:border-turquoise-500 cursor-pointer space-y-3 transition-colors group">
                      <div class="h-20 rounded-lg bg-gradient-to-r from-surface-100 to-slate-900 p-2 flex flex-col justify-between border border-surface-300 dark:border-slate-700">
                        <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-teal-400"></span><span class="w-8 h-1.5 rounded bg-slate-400"></span></div>
                        <div class="h-6 rounded bg-white/70 dark:bg-slate-800"></div>
                      </div>
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-surface-900 dark:text-white">System Default</span>
                        <input type="radio" name="theme-pref" id="theme-radio-system" class="text-turquoise-600">
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- TAB 3: NOTIFICATIONS -->
              <div id="settings-panel-notifications" class="settings-panel hidden space-y-6">
                <div class="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-card space-y-5">
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white border-b border-surface-100 dark:border-surface-800 pb-3">Notification Preferences</h3>
                  
                  <div class="space-y-4">
                    <div class="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                      <div>
                        <div class="text-xs font-bold text-surface-900 dark:text-white">New Homework Assignments</div>
                        <p class="text-[11px] text-surface-500">Receive an alert when a teacher assigns a new task</p>
                      </div>
                      <input id="pref-notif-assignments" type="checkbox" checked class="w-4 h-4 text-turquoise-600 rounded">
                    </div>

                    <div class="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                      <div>
                        <div class="text-xs font-bold text-surface-900 dark:text-white">Upcoming Homework Deadlines</div>
                        <p class="text-[11px] text-surface-500">Reminders 24 hours prior to homework submission cutoff</p>
                      </div>
                      <input id="pref-notif-deadlines" type="checkbox" checked class="w-4 h-4 text-turquoise-600 rounded">
                    </div>

                    <div class="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                      <div>
                        <div class="text-xs font-bold text-surface-900 dark:text-white">Teacher Marks & Diagnostic Feedback</div>
                        <p class="text-[11px] text-surface-500">Notify when marked scores and teacher notes are published</p>
                      </div>
                      <input id="pref-notif-feedback" type="checkbox" checked class="w-4 h-4 text-turquoise-600 rounded">
                    </div>

                    <div class="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                      <div>
                        <div class="text-xs font-bold text-surface-900 dark:text-white">Daily Study Streak Alerts</div>
                        <p class="text-[11px] text-surface-500">Reminder to complete 1 session per day to protect your streak</p>
                      </div>
                      <input id="pref-notif-streak" type="checkbox" checked class="w-4 h-4 text-turquoise-600 rounded">
                    </div>
                  </div>

                  <div class="pt-3 flex justify-end">
                    <button onclick="saveNotificationPreferences()" class="px-5 py-2.5 rounded-xl bg-turquoise-600 hover:bg-turquoise-700 text-white font-bold text-xs shadow-sm transition-colors">
                      Save Notification Preferences
                    </button>
                  </div>
                </div>
              </div>

              <!-- TAB 4: ACCESSIBILITY -->
              <div id="settings-panel-accessibility" class="settings-panel hidden space-y-6">
                <div class="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-card space-y-5">
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white border-b border-surface-100 dark:border-surface-800 pb-3">Accessibility & Visual Comfort</h3>
                  
                  <div class="space-y-4">
                    <div class="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                      <div>
                        <div class="text-xs font-bold text-surface-900 dark:text-white">Reduced Motion</div>
                        <p class="text-[11px] text-surface-500">Minimize animated transitions and effects across the interface</p>
                      </div>
                      <input id="pref-acc-reduced-motion" type="checkbox" class="w-4 h-4 text-turquoise-600 rounded" onchange="toggleReducedMotion(this.checked)">
                    </div>

                    <div class="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                      <div>
                        <div class="text-xs font-bold text-surface-900 dark:text-white">High Contrast Cards</div>
                        <p class="text-[11px] text-surface-500">Enhance borders and card contrasts for visual clarity</p>
                      </div>
                      <input id="pref-acc-high-contrast" type="checkbox" class="w-4 h-4 text-turquoise-600 rounded" onchange="toggleHighContrast(this.checked)">
                    </div>

                    <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 space-y-2">
                      <div class="text-xs font-bold text-surface-900 dark:text-white">Base Text Scaling</div>
                      <div class="flex items-center gap-3">
                        <button onclick="setTextScale('default')" class="px-3 py-1.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 text-xs font-semibold">Standard</button>
                        <button onclick="setTextScale('medium')" class="px-3 py-1.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 text-xs font-semibold">Medium (+10%)</button>
                        <button onclick="setTextScale('large')" class="px-3 py-1.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 text-xs font-semibold">Large (+20%)</button>
                      </div>
                    </div>
                  </div>

                  <div class="pt-3 flex justify-end">
                    <button onclick="saveAccessibilityPreferences()" class="px-5 py-2.5 rounded-xl bg-turquoise-600 hover:bg-turquoise-700 text-white font-bold text-xs shadow-sm transition-colors">
                      Save Accessibility Preferences
                    </button>
                  </div>
                </div>
              </div>

              <!-- TAB 5: PRIVACY & SECURITY -->
              <div id="settings-panel-privacy" class="settings-panel hidden space-y-6">
                <div class="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-card space-y-5">
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white border-b border-surface-100 dark:border-surface-800 pb-3">Password & School Authentication</h3>
                  <div class="space-y-3">
                    <div>
                      <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1">Current Password</label>
                      <input type="password" placeholder="••••••••••••" class="w-full px-3 py-2 rounded-xl text-xs bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 text-surface-900 dark:white">
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1">New Password</label>
                        <input type="password" placeholder="At least 8 characters" class="w-full px-3 py-2 rounded-xl text-xs bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 text-surface-900 dark:white">
                      </div>
                      <div>
                        <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1">Confirm New Password</label>
                        <input type="password" placeholder="Repeat new password" class="w-full px-3 py-2 rounded-xl text-xs bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 text-surface-900 dark:white">
                      </div>
                    </div>
                    <div class="pt-2 flex justify-end">
                      <button onclick="showToast('Password successfully updated', 'success')" class="px-4 py-2 rounded-xl bg-surface-200 dark:bg-surface-800 hover:bg-surface-300 text-surface-800 dark:text-surface-200 font-bold text-xs transition-colors">
                        Update Password
                      </button>
                    </div>
                  </div>
                </div>

                <div class="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-card space-y-3">
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">UK Educational Data Protection & GDPR</h3>
                  <p class="text-xs text-surface-500 leading-relaxed">
                    Myro is registered with the Information Commissioner's Office (ICO) and fully complies with the UK Data Protection Act 2018 and DfE statutory guidelines. Student diagnostic assessments, homework submissions, and progress records are accessible only to authorised teachers at Greenwood Secondary School.
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      `;

if (html.includes(viewRevisionTarget) && !html.includes('id="view-assignment-workspace"')) {
  html = html.replace(viewRevisionTarget, newViewsMarkup + viewRevisionTarget);
  console.log('✓ Injected view-assignment-workspace and view-settings');
}

// 8. Add Modals: #modal-homework-review, #modal-homework-success, #modal-help-support, and Toast Container
const modalTarget = `<!-- =========================================================================
       MODAL: INTERACTIVE HOMEWORK SUBMISSION MODAL`;

const newModalsMarkup = `<!-- =========================================================================
       MODAL: HOMEWORK PRE-SUBMISSION REVIEW MODAL
       Warns students if there are unanswered questions before final submission
       ========================================================================= -->
  <div id="modal-homework-review" class="fixed inset-0 bg-surface-950/70 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-popIn">
      <div class="flex items-start justify-between border-b border-surface-100 dark:border-surface-800 pb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-coral-50 dark:bg-coral-950 text-coral-600 flex items-center justify-center font-bold">
            <i data-lucide="clipboard-check" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Submit Homework Assignment</h3>
            <p id="review-modal-asg-title" class="text-[11px] text-surface-500 truncate max-w-xs">Quadratic Factorisation</p>
          </div>
        </div>
        <button onclick="closeHomeworkReviewModal()" class="p-1 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <!-- Summary Stats -->
      <div class="grid grid-cols-2 gap-3 text-center">
        <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
          <div id="review-answered-count" class="text-lg font-mono font-extrabold text-teal-600 dark:text-teal-400">0</div>
          <div class="text-[11px] text-surface-500 font-semibold">Answered</div>
        </div>
        <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
          <div id="review-unanswered-count" class="text-lg font-mono font-extrabold text-amber-600 dark:text-amber-400">0</div>
          <div class="text-[11px] text-surface-500 font-semibold">Unanswered</div>
        </div>
      </div>

      <!-- Warning if unanswered -->
      <div id="review-unanswered-warning" class="hidden p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 space-y-1">
        <div class="font-bold flex items-center gap-1.5">
          <i data-lucide="alert-triangle" class="w-4 h-4 text-amber-600"></i>
          <span>Unanswered Questions Detected</span>
        </div>
        <p id="review-warning-text" class="text-[11px] text-amber-800 dark:text-amber-300">
          You have unanswered questions. Unanswered questions will receive 0 marks. You can return to answer them.
        </p>
      </div>

      <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-surface-100 dark:border-surface-800">
        <button onclick="closeHomeworkReviewModal()" class="px-4 py-2 rounded-xl text-xs font-bold text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
          Return to Questions
        </button>
        <button id="btn-confirm-submit-homework" onclick="submitHomeworkFinal()" class="px-5 py-2 rounded-xl bg-coral-500 hover:bg-coral-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-coral-500/20 transition-all">
          <i data-lucide="send" class="w-3.5 h-3.5"></i>
          <span>Confirm & Submit</span>
        </button>
      </div>
    </div>
  </div>

  <!-- =========================================================================
       MODAL: POST-SUBMISSION CONFIRMATION RECEIPT
       Official submission confirmation with date, score, teacher and XP reward
       ========================================================================= -->
  <div id="modal-homework-success" class="fixed inset-0 bg-surface-950/70 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-popIn text-center">
      <div class="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-md">
        <i data-lucide="check-check" class="w-7 h-7"></i>
      </div>

      <div class="space-y-1">
        <h3 class="text-lg font-extrabold text-surface-900 dark:text-white">Homework Submitted Successfully!</h3>
        <p class="text-xs text-surface-500">Transmitted to teacher's gradebook and verified.</p>
      </div>

      <!-- Submission Certificate Details -->
      <div class="p-4 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 text-left space-y-2 text-xs">
        <div class="flex justify-between pb-1 border-b border-surface-200/60 dark:border-surface-800">
          <span class="text-surface-500">Assignment:</span>
          <span id="success-asg-title" class="font-bold text-surface-900 dark:text-white truncate max-w-xs">Maths Assignment</span>
        </div>
        <div class="flex justify-between pb-1 border-b border-surface-200/60 dark:border-surface-800">
          <span class="text-surface-500">Submitted To:</span>
          <span id="success-asg-teacher" class="font-bold text-surface-900 dark:text-white">Mr. Harrison</span>
        </div>
        <div class="flex justify-between pb-1 border-b border-surface-200/60 dark:border-surface-800">
          <span class="text-surface-500">Submission Timestamp:</span>
          <span id="success-asg-timestamp" class="font-mono text-surface-700 dark:text-surface-300">18 October 2026, 3:25 AM</span>
        </div>
        <div class="flex justify-between pb-1 border-b border-surface-200/60 dark:border-surface-800">
          <span class="text-surface-500">Automarked Score:</span>
          <span id="success-asg-score" class="font-mono font-bold text-emerald-600 dark:text-emerald-400">9 / 10 (90%) — Grade 9</span>
        </div>
        <div class="flex justify-between">
          <span class="text-surface-500">XP Awarded:</span>
          <span class="font-mono font-extrabold text-amber-500">+150 XP</span>
        </div>
      </div>

      <div class="flex items-center justify-center gap-3 pt-2">
        <button onclick="closeHomeworkSuccessModal('assignments')" class="px-5 py-2.5 rounded-xl bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 text-surface-800 dark:text-surface-200 font-bold text-xs transition-colors">
          Return to Assignments
        </button>
        <button onclick="closeHomeworkSuccessModal('dashboard')" class="px-5 py-2.5 rounded-xl bg-turquoise-600 hover:bg-turquoise-700 text-white font-bold text-xs shadow-sm transition-colors">
          Go to Learner Hub
        </button>
      </div>
    </div>
  </div>

  <!-- =========================================================================
       MODAL: HELP & SUPPORT MODAL
       Student FAQ, technical help and teacher contact guidance
       ========================================================================= -->
  <div id="modal-help-support" class="fixed inset-0 bg-surface-950/70 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-popIn">
      <div class="flex items-start justify-between border-b border-surface-100 dark:border-surface-800 pb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-600 flex items-center justify-center font-bold">
            <i data-lucide="help-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Myro Help & Student Support</h3>
            <p class="text-[11px] text-surface-500">Greenwood Secondary School Student Portal</p>
          </div>
        </div>
        <button onclick="closeHelpSupportModal()" class="p-1 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <div class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
          <div class="font-bold text-surface-900 dark:text-white mb-1">How does automatic saving work?</div>
          <p class="text-surface-500 leading-relaxed">
            Every time you select an answer or enter text in your assessment workspace, Myro automatically saves your work to the school server. You can safely close or refresh your browser and resume whenever you want.
          </p>
        </div>

        <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
          <div class="font-bold text-surface-900 dark:text-white mb-1">How is my homework graded?</div>
          <p class="text-surface-500 leading-relaxed">
            Multiple choice and numerical answers are instantly verified against the UK GCSE marking criteria. Extended and short-answer questions are transmitted directly to your subject teacher for grading and written feedback.
          </p>
        </div>

        <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
          <div class="font-bold text-surface-900 dark:text-white mb-1">Need teacher support?</div>
          <p class="text-surface-500 leading-relaxed">
            If you encounter difficulty with any question or specification topic, speak to your subject teacher during registration or use the Myro AI Study Copilot for instant revision walkthroughs.
          </p>
        </div>
      </div>

      <div class="flex justify-end pt-2 border-t border-surface-100 dark:border-surface-800">
        <button onclick="closeHelpSupportModal()" class="px-4 py-2 rounded-xl bg-surface-100 dark:bg-surface-800 text-xs font-bold text-surface-700 dark:text-surface-300 hover:bg-surface-200 transition-colors">
          Close Help
        </button>
      </div>
    </div>
  </div>

  <!-- Toast Notification Container -->
  <div id="toast-container" class="fixed bottom-6 right-6 z-50 space-y-2 pointer-events-none"></div>

  `;

if (html.includes(modalTarget) && !html.includes('id="modal-homework-review"')) {
  html = html.replace(modalTarget, newModalsMarkup + modalTarget);
  console.log('✓ Injected homework review, success modal, help modal and toast container');
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Phase 3 markup successfully applied to index.html! New length:', html.length);

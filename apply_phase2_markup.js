const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

console.log('Original index.html length:', html.length);

// 1. Update Title and Add questions_bank.js in <head>
html = html.replace(
  '<title>Autommyro — Next-Generation Secondary Education Platform (Years 7–12)</title>',
  '<title>Myro — Intelligent UK GCSE Learning & Revision Platform</title>\n  <script src="questions_bank.js"></script>'
);

// 2. Update Brand Name to "Myro" and Remove "PRO" Badge in Sidebar Header
const brandOriginal = `<div class="flex items-center gap-1.5">
                <span class="font-extrabold tracking-tight text-lg text-surface-900 dark:text-white">Autommyro</span>
                <span class="text-[9px] uppercase tracking-wider font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded border border-amber-200/80 dark:border-amber-900/60 font-bold">PRO</span>
              </div>`;

const brandUpdated = `<div class="flex items-center gap-1.5">
                <span class="font-extrabold tracking-tight text-lg text-surface-900 dark:text-white">Myro</span>
              </div>`;

if (html.includes(brandOriginal)) {
  html = html.replace(brandOriginal, brandUpdated);
  console.log('✓ Replaced brand logo to Myro and removed PRO badge');
} else {
  // Fallback regex if whitespace slightly differs
  html = html.replace(
    /<span class="font-extrabold tracking-tight text-lg text-surface-900 dark:text-white">Autommyro<\/span>\s*<span class="text-\[9px\] uppercase tracking-wider font-bold bg-amber-100 dark:bg-amber-950\/80 text-amber-800 dark:text-amber-300 px-1\.5 py-0\.5 rounded border border-amber-200\/80 dark:border-amber-900\/60 font-bold">PRO<\/span>/,
    '<span class="font-extrabold tracking-tight text-lg text-surface-900 dark:text-white">Myro</span>'
  );
  console.log('✓ Fallback regex replaced brand logo');
}

// 3. Remove other occurrences of "Autommyro"
html = html.replace(/The Autommyro diagnostic engine/g, 'The Myro diagnostic engine');
html = html.replace(/autommyro_mohamed_y11_v1/g, 'myro_student_v2');

// 4. Revise Sidebar Navigation Items & Remove Artificial Stats Badges
// Button 2: Subjects & Specs -> Subjects & Specifications (remove 8 Active badge)
html = html.replace(
  `<span>Subjects & Specs</span>
                </div>
                <span class="text-[10px] font-bold text-turquoise-700 dark:text-turquoise-300 bg-turquoise-50 dark:bg-turquoise-950/80 border border-turquoise-200/80 dark:border-turquoise-900/60 px-1.5 py-0.5 rounded">8 Active</span>`,
  `<span>Subjects & Specifications</span>
                </div>`
);

// Button 4: Revision Quests -> Revision Centre (remove +150 XP badge)
html = html.replace(
  `<span>Revision Quests</span>
                </div>
                <span class="text-[11px] font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/80 px-2 py-0.5 rounded-full border border-purple-200/80 dark:border-purple-900/60">+150 XP</span>`,
  `<span>Revision Centre</span>
                </div>`
);

// Button 5: My Progress (remove 74% badge)
html = html.replace(
  `<span>My Progress</span>
                </div>
                <span id="sidebar-progress-badge" class="text-[10px] font-mono font-bold text-turquoise-700 dark:text-turquoise-300 bg-turquoise-50 dark:bg-turquoise-950/80 border border-turquoise-200/80 dark:border-turquoise-900/60 px-1.5 py-0.5 rounded">74%</span>`,
  `<span>My Progress</span>
                </div>`
);

// Button 6: Leaderboards (remove Rank #3 badge)
html = html.replace(
  `<span>Leaderboards</span>
                </div>
                <span class="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/80 border border-amber-200/80 dark:border-amber-900/60 px-2 py-0.5 rounded-full">Rank #3</span>`,
  `<span>Leaderboards</span>
                </div>`
);

// Button 7: Badges (remove 11 / 18 badge)
html = html.replace(
  `<span>Badges</span>
                </div>
                <span id="sidebar-badges-pill" class="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/80 border border-purple-200/80 dark:border-purple-900/60 px-2 py-0.5 rounded-full">11 / 18</span>`,
  `<span>Badges</span>
                </div>`
);

// Button 8: AI Study Copilot (remove MYRO badge)
html = html.replace(
  `<span class="flex items-center gap-1.5">
                    AI Study Copilot
                    <span class="text-[9px] font-bold bg-iris-100 dark:bg-iris-950/80 text-iris-700 dark:text-iris-300 border border-iris-200/80 dark:border-iris-900/60 px-1.5 py-0.2 rounded-full">MYRO</span>
                  </span>`,
  `<span>Myro AI Study Copilot</span>`
);

// 5. Update Bottom Sidebar Profile Card to Support Account Switcher Trigger
const profileCardOriginal = `      <!-- Bottom User Profile Card (Updated for Mohamed Naser • Year 11) -->
      <div class="p-3 border-t border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-950/50">
        <div class="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 shadow-xs">
          <div class="flex items-center gap-2.5 cursor-pointer" onclick="navigateTo('progress')">
            <div class="relative">
              <div class="w-9 h-9 rounded-xl bg-navy-800 text-white font-extrabold text-xs flex items-center justify-center shadow-xs border border-navy-700">
                MN
              </div>
              <span class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-turquoise-500 border-2 border-white dark:border-surface-900"></span>
            </div>
            <div>
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-bold text-surface-900 dark:text-white leading-tight">Mohamed Naser</span>
                <span id="profile-lvl-badge" class="text-[9px] font-extrabold px-1 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300">LVL 14</span>
              </div>
              <p class="text-[10px] text-surface-400 font-medium">Year 11 • Greenwood</p>
            </div>
          </div>
          <button onclick="navigateTo('progress')" class="p-1.5 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 rounded-lg transition-colors" title="View Full Academic Profile">
            <i data-lucide="chevron-right" class="w-4 h-4"></i>
          </button>
        </div>
      </div>`;

const profileCardUpdated = `      <!-- Bottom User Profile Card (Dynamic with Account Switcher) -->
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

if (html.includes(profileCardOriginal)) {
  html = html.replace(profileCardOriginal, profileCardUpdated);
  console.log('✓ Updated sidebar profile card to support Account Switcher');
} else {
  console.warn('! Could not find exact sidebar profile card string, check manually');
}

// 6. Update Learner Hub Welcome Banner: soft teal name, dynamic greeting heading, dynamic year/school badges
html = html.replace(
  `<h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight" id="home-greeting-heading">
                  Good evening, <span class="text-coral-400 font-bold">Mohamed</span>
                </h1>`,
  `<h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight" id="home-greeting-heading">
                  Good evening, <span class="text-teal-300 font-extrabold" id="home-student-name">Mohamed Naser</span>
                </h1>`
);

// Update context badges in hero banner
html = html.replace(
  `<span class="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/10 text-amber-300 border border-amber-400/30 flex items-center gap-1.5 backdrop-blur-xs">
                    <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    Year 11 • Form 11B
                  </span>
                  <span class="text-xs text-slate-300 font-medium">Greenwood Secondary • GCSE Academic Pathway</span>`,
  `<span id="home-year-badge" class="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/10 text-teal-300 border border-teal-400/30 flex items-center gap-1.5 backdrop-blur-xs">
                    <span class="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                    Year 11 • Form 11B
                  </span>
                  <span id="home-school-badge" class="text-xs text-slate-300 font-medium">Greenwood Secondary • GCSE Academic Pathway</span>`
);

// 7. Remove "Simulate Level Up" arcade button from Academic Level & Rank section
const simBtnPattern = `                <button onclick="testLevelUpSimulation()" class="px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 font-bold text-xs border border-amber-200/80 dark:border-amber-900/80 flex items-center gap-1.5 transition-colors" title="Test celebratory Level-Up animation & Web Audio fanfare">
                  <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-500"></i>
                  <span>Simulate Level Up</span>
                </button>`;

if (html.includes(simBtnPattern)) {
  html = html.replace(simBtnPattern, '');
  console.log('✓ Removed Simulate Level Up arcade button from Learner Hub');
}

// 8. Update Revision Centre View Header & Controls Bar
html = html.replace(
  `<h2 class="text-base font-extrabold text-surface-900 dark:text-white">Revision Quests & Active Recall</h2>
              <p class="text-xs text-surface-500">Interactive diagnostic quizzes, wrong-answer hints, and flashcard mastery</p>`,
  `<h2 class="text-base font-extrabold text-surface-900 dark:text-white">Revision Centre</h2>
              <p class="text-xs text-surface-500">Curriculum-grounded diagnostic practice, active study timer, and verified recall</p>`
);

// Update revision quiz controls bar with subject selector, customise modal button, and live timer pill
const quizControlsOriginal = `              <!-- Quiz Controls Bar: Subject selector, question selector & XP -->
              <div class="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800">
                <div class="flex items-center gap-3">
                  <span class="text-xs font-bold text-surface-500">Subject:</span>
                  <select id="quiz-subject-select" onchange="changeQuizSubject(this.value)" class="text-xs font-bold bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 px-3 py-1.5 rounded-lg border border-surface-200 dark:border-surface-700 cursor-pointer">
                    <option value="all">All Subjects Diagnostic (5 Questions)</option>
                    <option value="maths">Mathematics (Higher GCSE)</option>
                    <option value="chemistry">Chemistry (Group 7 & Periodic Table)</option>
                    <option value="physics">Physics (Newton's Laws)</option>
                    <option value="biology">Biology (Cellular Respiration)</option>
                    <option value="english">English Literature (Macbeth)</option>
                  </select>
                </div>

                <div class="flex items-center gap-3">
                  <div class="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-lg border border-amber-200/60 dark:border-amber-900/60">
                    <img src="assets/xp_icon.png" alt="XP" class="w-3.5 h-4 object-contain inline-block flex-shrink-0">
                    <span>+20 XP per correct question</span>
                  </div>
                  <button onclick="restartQuizSession()" class="text-xs font-semibold text-surface-500 hover:text-surface-800 dark:hover:text-surface-200 flex items-center gap-1">
                    <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                    <span>Restart</span>
                  </button>
                </div>
              </div>`;

const quizControlsUpdated = `              <!-- Quiz Controls Bar: Subject selector, Customise Session Modal & Live Active Timer -->
              <div class="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800">
                <div class="flex items-center gap-3 flex-wrap">
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-bold text-surface-500">Subject:</span>
                    <select id="quiz-subject-select" onchange="changeQuizSubject(this.value)" class="text-xs font-bold bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 px-3 py-1.5 rounded-lg border border-surface-200 dark:border-surface-700 cursor-pointer">
                      <option value="all">All Subjects Diagnostic (Mixed)</option>
                      <option value="maths">Mathematics (Higher & Foundation)</option>
                      <option value="chemistry">Chemistry (GCSE AQA/Edexcel)</option>
                      <option value="physics">Physics (Newton's Laws & Energy)</option>
                      <option value="biology">Biology (Cellular & Genetics)</option>
                      <option value="english">English Literature (Macbeth & Poetry)</option>
                      <option value="compsci">Computer Science (Algorithms & Systems)</option>
                    </select>
                  </div>

                  <button onclick="openRevisionConfigModal()" class="px-3 py-1.5 rounded-lg bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 dark:hover:bg-surface-700 text-surface-800 dark:text-surface-200 font-bold text-xs flex items-center gap-1.5 transition-colors border border-surface-200 dark:border-surface-700" title="Customise Subject, Topic, Difficulty & Question Count">
                    <i data-lucide="sliders" class="w-3.5 h-3.5 text-purple-500"></i>
                    <span class="hidden sm:inline">Customise Session</span>
                  </button>
                </div>

                <div class="flex items-center gap-3">
                  <!-- Live Study Session Timer with 60s Idle Detection -->
                  <div class="flex items-center gap-1.5">
                    <div id="revision-timer-pill" class="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-900/60 font-mono text-xs font-bold" title="Live active study duration">
                      <i data-lucide="timer" class="w-3.5 h-3.5"></i>
                      <span id="revision-timer-display">00:00</span>
                    </div>
                    <span id="revision-idle-badge" class="hidden px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 animate-pulse" title="Study timer paused after 60s of inactivity">
                      Idle Paused
                    </span>
                  </div>

                  <div class="hidden md:flex items-center gap-1.5 text-xs font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-lg border border-amber-200/60 dark:border-amber-900/60">
                    <img src="assets/xp_icon.png" alt="XP" class="w-3.5 h-4 object-contain inline-block flex-shrink-0">
                    <span>+20 XP verified</span>
                  </div>

                  <button onclick="restartQuizSession()" class="text-xs font-semibold text-surface-500 hover:text-surface-800 dark:hover:text-surface-200 flex items-center gap-1" title="Reset Session">
                    <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                    <span>Restart</span>
                  </button>
                </div>
              </div>`;

if (html.includes(quizControlsOriginal)) {
  html = html.replace(quizControlsOriginal, quizControlsUpdated);
  console.log('✓ Updated revision quiz controls bar with dynamic subject select and timer');
} else {
  console.warn('! Could not find exact quiz controls string, check manually');
}

// 9. Add New Modals: #modal-revision-config and #modal-account-switcher
const newModalsMarkup = `
  <!-- =========================================================================
       MODAL: PRE-SESSION REVISION CONFIGURATION MODAL
       UK GCSE Curriculum Pre-session Customisation (Subject, Topic, Difficulty, Count)
       ========================================================================= -->
  <div id="modal-revision-config" class="fixed inset-0 bg-surface-950/75 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-popScale">
      
      <!-- Modal Header -->
      <div class="flex items-center justify-between pb-3 border-b border-surface-100 dark:border-surface-800">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 border border-purple-200/80 flex items-center justify-center font-bold">
            <i data-lucide="sliders" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-base font-extrabold text-surface-900 dark:text-white">Customise Revision Session</h3>
            <p class="text-xs text-surface-500">Tailor GCSE curriculum questions to your current study priorities</p>
          </div>
        </div>
        <button onclick="closeRevisionConfigModal()" class="p-1.5 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <!-- Config Form -->
      <div class="space-y-4 text-xs">
        
        <!-- Subject Selection -->
        <div class="space-y-1.5">
          <label class="font-bold text-surface-700 dark:text-surface-300">Target Subject:</label>
          <select id="config-subject" onchange="updateConfigTopics(this.value)" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-bold text-surface-900 dark:text-white cursor-pointer focus:ring-2 focus:ring-purple-500 outline-none">
            <option value="all">All Subjects (Mixed Diagnostic)</option>
            <option value="maths">Mathematics (Higher & Foundation)</option>
            <option value="chemistry">Chemistry (GCSE AQA/Edexcel)</option>
            <option value="physics">Physics (Newton's Laws & Energy)</option>
            <option value="biology">Biology (Cell Biology & Genetics)</option>
            <option value="english">English Literature (Shakespeare & Modern Prose)</option>
            <option value="compsci">Computer Science (Algorithms & Data)</option>
          </select>
        </div>

        <!-- Topic / Unit Selection -->
        <div class="space-y-1.5">
          <label class="font-bold text-surface-700 dark:text-surface-300">Topic / Specification Unit:</label>
          <select id="config-topic" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-medium text-surface-900 dark:text-white cursor-pointer focus:ring-2 focus:ring-purple-500 outline-none">
            <option value="all">All Specification Units (Comprehensive)</option>
          </select>
        </div>

        <!-- Two-Col: Difficulty Tier & Question Count -->
        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <label class="font-bold text-surface-700 dark:text-surface-300">Difficulty Tier:</label>
            <select id="config-difficulty" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-medium text-surface-900 dark:text-white cursor-pointer focus:ring-2 focus:ring-purple-500 outline-none">
              <option value="all">All Tiers (Mixed)</option>
              <option value="Foundation">Foundation Tier (Grades 1–5)</option>
              <option value="Intermediate">Intermediate (Grades 5–7)</option>
              <option value="Higher">Higher Tier (Grades 7–9)</option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="font-bold text-surface-700 dark:text-surface-300">Question Count:</label>
            <select id="config-count" class="w-full px-3.5 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-bold text-surface-900 dark:text-white cursor-pointer focus:ring-2 focus:ring-purple-500 outline-none">
              <option value="5">5 Questions (Quick Check)</option>
              <option value="10">10 Questions (Standard Drill)</option>
              <option value="15">15 Questions (Deep Review)</option>
              <option value="20">20 Questions (Mock Diagnostic)</option>
            </select>
          </div>
        </div>

        <!-- Revision Mode Style -->
        <div class="space-y-1.5">
          <label class="font-bold text-surface-700 dark:text-surface-300">Revision Assessment Type:</label>
          <div class="grid grid-cols-3 gap-2">
            <label class="p-2.5 rounded-xl border border-purple-500 bg-purple-50/50 dark:bg-purple-950/40 cursor-pointer flex flex-col items-center text-center space-y-1">
              <input type="radio" name="rev-type" value="diagnostic" checked class="text-purple-600 focus:ring-purple-500">
              <span class="font-bold text-[11px] text-surface-900 dark:text-white">Diagnostic</span>
              <span class="text-[9px] text-surface-400">Step-by-step hints</span>
            </label>
            <label class="p-2.5 rounded-xl border border-surface-200 dark:border-surface-700 hover:border-purple-300 cursor-pointer flex flex-col items-center text-center space-y-1">
              <input type="radio" name="rev-type" value="sprint" class="text-purple-600 focus:ring-purple-500">
              <span class="font-bold text-[11px] text-surface-900 dark:text-white">Rapid Recall</span>
              <span class="text-[9px] text-surface-400">Paced sprint</span>
            </label>
            <label class="p-2.5 rounded-xl border border-surface-200 dark:border-surface-700 hover:border-purple-300 cursor-pointer flex flex-col items-center text-center space-y-1">
              <input type="radio" name="rev-type" value="exam" class="text-purple-600 focus:ring-purple-500">
              <span class="font-bold text-[11px] text-surface-900 dark:text-white">Exam Practice</span>
              <span class="text-[9px] text-surface-400">Multi-step marks</span>
            </label>
          </div>
        </div>

      </div>

      <!-- Action Buttons -->
      <div class="pt-2 flex items-center justify-end gap-3">
        <button onclick="closeRevisionConfigModal()" class="px-4 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 font-bold text-xs hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
          Cancel
        </button>
        <button onclick="startCustomRevisionSession()" class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-purple-500/20 transition-all">
          <i data-lucide="play" class="w-3.5 h-3.5 fill-white"></i>
          <span>Launch Revision Session</span>
        </button>
      </div>

    </div>
  </div>

  <!-- =========================================================================
       MODAL: STUDENT ACCOUNT SWITCHER & TEST BASELINE CONTROLLER
       Switch between Active Scholar (Mohamed Naser) & Clean New Student (Alex Taylor)
       ========================================================================= -->
  <div id="modal-account-switcher" class="fixed inset-0 bg-surface-950/75 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-popScale">
      
      <!-- Modal Header -->
      <div class="flex items-center justify-between pb-3 border-b border-surface-100 dark:border-surface-800">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 border border-teal-200/80 flex items-center justify-center font-bold">
            <i data-lucide="users" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-base font-extrabold text-surface-900 dark:text-white">Student Account Management</h3>
            <p class="text-xs text-surface-500">Test authentic student progression from scratch or switch profiles</p>
          </div>
        </div>
        <button onclick="closeAccountSwitcherModal()" class="p-1.5 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <!-- Account Selection Cards -->
      <div class="space-y-3">
        
        <!-- Account 1: Mohamed Naser (Active Year 11 Scholar) -->
        <div id="account-card-mohamed" onclick="switchAccount('student-mohamed')" class="p-4 rounded-2xl border-2 border-teal-500 bg-teal-50/30 dark:bg-teal-950/20 cursor-pointer flex items-center justify-between gap-3 transition-all">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-xl bg-navy-800 text-white font-extrabold text-sm flex items-center justify-center shadow-xs border border-navy-700">
              MN
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-sm font-extrabold text-surface-900 dark:text-white">Mohamed Naser</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">Level 14</span>
              </div>
              <p class="text-xs text-surface-500">Year 11 • Form 11B • Greenwood Secondary</p>
              <div class="text-[11px] font-mono font-bold text-teal-600 dark:text-teal-400 mt-0.5">
                5,020 XP • Platinum Scholar I • 14-Day Streak
              </div>
            </div>
          </div>
          <span id="active-badge-mohamed" class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-500 text-white shadow-xs">
            Active
          </span>
        </div>

        <!-- Account 2: Alex Taylor (Clean New Student Level 0) -->
        <div id="account-card-new" onclick="switchAccount('student-new')" class="p-4 rounded-2xl border border-surface-200 dark:border-surface-800 hover:border-teal-400 bg-surface-50 dark:bg-surface-950 cursor-pointer flex items-center justify-between gap-3 transition-all">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-xl bg-surface-700 text-white font-extrabold text-sm flex items-center justify-center shadow-xs">
              AT
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-sm font-extrabold text-surface-900 dark:text-white">Alex Taylor</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-surface-200 text-surface-700 dark:bg-surface-800 dark:text-surface-300">Level 0 (Clean)</span>
              </div>
              <p class="text-xs text-surface-500">Year 10 • Form 10A • Greenwood Secondary</p>
              <div class="text-[11px] font-mono font-bold text-surface-400 mt-0.5">
                0 XP • Copper Scholar • 0-Day Streak • Unassessed
              </div>
            </div>
          </div>
          <span id="active-badge-new" class="hidden px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-500 text-white shadow-xs">
            Active
          </span>
        </div>

      </div>

      <!-- Quick Action: Reset Active Profile to Level 0 -->
      <div class="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 text-amber-800 dark:text-amber-200">
          <i data-lucide="refresh-cw" class="w-4 h-4 text-amber-600 flex-shrink-0"></i>
          <span>Want to test pure Level 0 progression from scratch on this device?</span>
        </div>
        <button onclick="resetCurrentProfileToZero()" class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex-shrink-0 transition-colors">
          Reset to 0 XP
        </button>
      </div>

      <!-- Form: Create Brand New Student Profile -->
      <div class="pt-2 border-t border-surface-100 dark:border-surface-800">
        <details class="group">
          <summary class="text-xs font-bold text-teal-600 dark:text-teal-400 cursor-pointer flex items-center gap-1.5 hover:underline">
            <i data-lucide="user-plus" class="w-3.5 h-3.5"></i>
            <span>+ Create Custom Student Profile</span>
          </summary>
          <div class="pt-3 space-y-3 text-xs">
            <div class="grid grid-cols-2 gap-2">
              <input type="text" id="new-student-first" placeholder="First Name (e.g. Sam)" class="px-3 py-2 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-medium text-surface-900 dark:text-white outline-none">
              <input type="text" id="new-student-last" placeholder="Last Name (e.g. Davies)" class="px-3 py-2 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-medium text-surface-900 dark:text-white outline-none">
            </div>
            <div class="grid grid-cols-2 gap-2">
              <select id="new-student-year" class="px-3 py-2 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-medium text-surface-900 dark:text-white outline-none">
                <option value="Year 7">Year 7 (KS3)</option>
                <option value="Year 8">Year 8 (KS3)</option>
                <option value="Year 9">Year 9 (KS3)</option>
                <option value="Year 10">Year 10 (GCSE)</option>
                <option value="Year 11" selected>Year 11 (GCSE)</option>
                <option value="Year 12">Year 12 (A-Level)</option>
              </select>
              <input type="text" id="new-student-school" value="Greenwood Secondary" class="px-3 py-2 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950 font-medium text-surface-900 dark:text-white outline-none">
            </div>
            <button onclick="createNewStudentProfileSubmit()" class="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition-colors">
              Create Account & Switch
            </button>
          </div>
        </details>
      </div>

    </div>
  </div>
`;

// Insert the new modals right before the main script tag
html = html.replace('  <script>\n    // Global Student & Academic State', newModalsMarkup + '\n  <script>\n    // Global Student & Academic State');
console.log('✓ Injected #modal-revision-config and #modal-account-switcher');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('Saved preliminary markup updates to index.html.');

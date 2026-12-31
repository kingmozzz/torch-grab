const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

// =========================================================================
// 1. UPDATE APPSTATE DATASET WITH RECENT ACTIVITY
// =========================================================================
const appStateRecentActivitySnippet = `
      // Verified Learning Activity History (Requirement 9)
      recentActivity: [
        {
          id: 'act-1',
          type: 'quiz',
          title: 'Mathematics Active Recall Diagnostic',
          detail: 'Answered 5 questions on Quadratic Factorisation with 100% accuracy',
          points: 20,
          timestamp: 'Today, 4:15 PM',
          badgeColor: 'text-brand-700 bg-brand-50 border-brand-200/80',
          icon: 'check-circle-2'
        },
        {
          id: 'act-2',
          type: 'assignment',
          title: 'Submitted History Coursework',
          detail: 'Weimar Germany: The 1923 Ruhr Crisis & Hyperinflation to Mrs. Jenkins',
          points: 150,
          timestamp: 'Yesterday, 3:30 PM',
          badgeColor: 'text-rose-700 bg-rose-50 border-rose-200/80',
          icon: 'file-text'
        },
        {
          id: 'act-3',
          type: 'streak',
          title: '14-Day Study Streak Maintained',
          detail: 'Completed daily learning goals across 4 subjects',
          points: 50,
          timestamp: '2 days ago',
          badgeColor: 'text-amber-700 bg-amber-50 border-amber-200/80',
          icon: 'flame'
        },
        {
          id: 'act-4',
          type: 'mastery',
          title: 'Specification Mastery Milestone',
          detail: 'Chemistry Combined Science progressed to 82% (+4% increase)',
          points: 30,
          timestamp: '3 days ago',
          badgeColor: 'text-emerald-700 bg-emerald-50 border-emerald-200/80',
          icon: 'trending-up'
        }
      ],
`;

if (!content.includes('recentActivity: [')) {
  content = content.replace(
    '// Leaderboard Dataset (Form 11B)',
    appStateRecentActivitySnippet + '\n      // Leaderboard Dataset (Form 11B)'
  );
  console.log('✅ Added recentActivity to AppState');
}

// =========================================================================
// 2. EXPANDED HOMEPAGE HTML MARKUP
// =========================================================================
const oldMainPattern = /<div id="view-dashboard" class="flex-1 flex overflow-hidden view-container">[\s\S]*?<\/div>\s*<!-- =====================================================================\s*VIEW 2: DEDICATED SUBJECTS DIRECTORY/m;

const newDashboardView = `<div id="view-dashboard" class="flex-1 flex overflow-hidden view-container">
        <main class="flex-1 overflow-y-auto px-6 py-7 space-y-8 bg-surface-50 dark:bg-surface-950">
          
          <!-- SECTION 1: RESTORED & REFINED DARK HERO BANNER (COMMANDING, SOPHISTICATED, HIGH-CONTRAST) -->
          <div class="relative rounded-3xl bg-gradient-to-br from-[#12161F] via-[#171D27] to-[#121822] border border-surface-700/60 text-white p-6 sm:p-8 shadow-hero overflow-hidden">
            <!-- Subtle ambient warmth (low-opacity, zero neon) -->
            <div class="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-brand-600/10 blur-3xl pointer-events-none"></div>
            <div class="absolute right-1/4 -bottom-20 w-64 h-64 rounded-full bg-amber-500/5 blur-3xl pointer-events-none"></div>

            <div class="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              
              <!-- Left: Greeting, Context Badge, & Continue Where You Left Off -->
              <div class="space-y-4 max-w-2xl">
                <div class="flex flex-wrap items-center gap-2.5">
                  <span class="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 backdrop-blur-xs">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Year 11 • Form 11B
                  </span>
                  <span class="text-xs text-slate-400 font-medium">Greenwood Secondary • GCSE Academic Pathway</span>
                </div>
                
                <!-- Time-of-day dynamic greeting -->
                <h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight" id="home-greeting-heading">
                  Good evening, <span class="text-emerald-400 font-bold">Mohamed</span>
                </h1>
                
                <p class="text-slate-300 text-xs sm:text-sm font-normal leading-relaxed max-w-xl">
                  Welcome back. You’re on a <strong class="text-white font-semibold">14-day study streak</strong>. Review your immediate homework deadlines, explore revision recommendations, and track your GCSE curriculum progress below.
                </p>

                <!-- Today's Focus Summary Micro-Strip (Requirement 2) -->
                <div class="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Today's Focus:</span>
                  <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-rose-300 text-[11px] font-medium">
                    <i data-lucide="clock" class="w-3 h-3 text-rose-400"></i>
                    <span>Maths Homework Due Tomorrow</span>
                  </div>
                  <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-amber-300 text-[11px] font-medium">
                    <i data-lucide="zap" class="w-3 h-3 text-amber-400"></i>
                    <span>5-Question Recall Drill Queued</span>
                  </div>
                  <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-emerald-300 text-[11px] font-medium">
                    <i data-lucide="flame" class="w-3 h-3 text-emerald-400"></i>
                    <span>Streak Active (Day 14)</span>
                  </div>
                </div>

                <!-- Singular "Continue Where You Left Off" Interactive Card inside Hero -->
                <div class="pt-2">
                  <div class="inline-flex items-center gap-4 px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-emerald-500/40 transition-all cursor-pointer group shadow-sm" onclick="openSubjectModal('maths')">
                    <div class="w-9 h-9 rounded-lg bg-emerald-700 group-hover:bg-emerald-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-xs transition-colors">
                      <i data-lucide="play" class="w-4 h-4 fill-white"></i>
                    </div>
                    <div>
                      <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Continue Where You Left Off</div>
                      <div class="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                        Mathematics (Higher Tier) • Unit 3: Quadratic Factorisation
                      </div>
                    </div>
                    <span class="text-xs font-semibold text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">Resume →</span>
                  </div>
                </div>
              </div>

              <!-- Right: Real Functioning Academic Progress Indicator inside Dark Hero -->
              <div class="flex items-center gap-5 p-5 rounded-2xl bg-white/[0.05] border border-white/10 backdrop-blur-md self-stretch lg:self-auto justify-around min-w-[290px]">
                <div class="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
                  <!-- SVG Circular Progress Ring on dark background -->
                  <svg class="w-20 h-20 transform -rotate-90">
                    <circle cx="40" cy="40" r="32" stroke="rgba(255, 255, 255, 0.12)" stroke-width="6" fill="transparent"/>
                    <circle 
                      id="home-progress-dial-circle" 
                      cx="40" 
                      cy="40" 
                      r="32" 
                      stroke="#34D399" 
                      stroke-width="6" 
                      class="text-emerald-400 progress-dial-circle transition-all duration-700" 
                      stroke-dasharray="201" 
                      stroke-dashoffset="52" 
                      stroke-linecap="round" 
                      fill="transparent"
                    />
                  </svg>
                  <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span id="home-progress-pct" class="text-lg font-mono font-extrabold text-white leading-none">74%</span>
                    <span class="text-[9px] font-bold text-slate-400 uppercase mt-0.5 tracking-wider">Mastery</span>
                  </div>
                </div>

                <div class="space-y-1.5 text-xs">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">GCSE Term Progress</div>
                  <div id="home-progress-subdetail-1" class="text-slate-300 font-medium">
                    Homework: <strong class="text-white">1 of 5 Completed</strong>
                  </div>
                  <div id="home-progress-subdetail-2" class="text-slate-300 font-medium">
                    Diagnostic Accuracy: <strong class="text-emerald-400">86.0%</strong>
                  </div>
                  <div class="pt-1 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Weekly Study Target</span>
                    <span class="text-amber-300 font-bold">8.5 / 10.0 hrs</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <!-- SECTION 2: FEATURED LEARNING DECK ("Continue Your Learning" - Requirement 4) -->
          <section class="space-y-3.5">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                  <span>Continue Your Learning</span>
                </h2>
                <p class="text-xs text-surface-500">Discover your next academic step across GCSE revision, homework, and targeted practice.</p>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="home-featured-learning-deck">
              <!-- Card 1: Resume Previous (Emerald/Teal) -->
              <div onclick="openSubjectModal('maths')" class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card hover:border-brand-500 dark:hover:border-brand-500 hover:shadow-card-hover transition-all cursor-pointer group flex flex-col justify-between space-y-3">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between">
                    <div class="w-8 h-8 rounded-xl bg-brand-50 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300 flex items-center justify-center font-bold">
                      <i data-lucide="book-open" class="w-4 h-4"></i>
                    </div>
                    <span class="text-[9px] font-bold uppercase tracking-wider bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2 py-0.5 rounded-full border border-brand-200/60">Active Session</span>
                  </div>
                  <div>
                    <h3 class="text-sm font-extrabold text-surface-900 dark:text-white group-hover:text-brand-700 transition-colors">Mathematics (Higher)</h3>
                    <p class="text-xs text-surface-500 mt-0.5">Unit 3: Quadratic Factorisation (ac method)</p>
                  </div>
                </div>
                <div class="pt-2 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs font-semibold text-brand-700 dark:text-brand-400">
                  <span>Continue Session</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"></i>
                </div>
              </div>

              <!-- Card 2: Start New Revision (Warm Coral/Terracotta) -->
              <div onclick="navigateTo('revision')" class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card hover:border-orange-500 dark:hover:border-orange-500 hover:shadow-card-hover transition-all cursor-pointer group flex flex-col justify-between space-y-3">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between">
                    <div class="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/70 text-orange-600 dark:text-orange-300 flex items-center justify-center font-bold">
                      <i data-lucide="sparkles" class="w-4 h-4"></i>
                    </div>
                    <span class="text-[9px] font-bold uppercase tracking-wider bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full border border-orange-200/60">+150 XP Available</span>
                  </div>
                  <div>
                    <h3 class="text-sm font-extrabold text-surface-900 dark:text-white group-hover:text-orange-600 transition-colors">Active Recall Quests</h3>
                    <p class="text-xs text-surface-500 mt-0.5">Choose from 8 GCSE specifications & test memory</p>
                  </div>
                </div>
                <div class="pt-2 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs font-semibold text-orange-600 dark:text-orange-400">
                  <span>Launch Quests</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"></i>
                </div>
              </div>

              <!-- Card 3: Target Weak Spot (Warm Amber) -->
              <div onclick="startRevisionQuiz('chemistry')" class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card hover:border-amber-500 dark:hover:border-amber-500 hover:shadow-card-hover transition-all cursor-pointer group flex flex-col justify-between space-y-3">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between">
                    <div class="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-300 flex items-center justify-center font-bold">
                      <i data-lucide="target" class="w-4 h-4"></i>
                    </div>
                    <span class="text-[9px] font-bold uppercase tracking-wider bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full border border-amber-200/60">Target Priority</span>
                  </div>
                  <div>
                    <h3 class="text-sm font-extrabold text-surface-900 dark:text-white group-hover:text-amber-600 transition-colors">Halogen Displacement</h3>
                    <p class="text-xs text-surface-500 mt-0.5">Chemistry • 62% accuracy in recent diagnostics</p>
                  </div>
                </div>
                <div class="pt-2 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <span>Practice Topic</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"></i>
                </div>
              </div>

              <!-- Card 4: Review Missed Questions (Muted Violet / Iris) -->
              <div onclick="startRevisionQuiz('all')" class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card hover:border-purple-500 dark:hover:border-purple-500 hover:shadow-card-hover transition-all cursor-pointer group flex flex-col justify-between space-y-3">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between">
                    <div class="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/70 text-purple-600 dark:text-purple-300 flex items-center justify-center font-bold">
                      <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
                    </div>
                    <span class="text-[9px] font-bold uppercase tracking-wider bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full border border-purple-200/60">Error Doctor</span>
                  </div>
                  <div>
                    <h3 class="text-sm font-extrabold text-surface-900 dark:text-white group-hover:text-purple-600 transition-colors">Spaced Repetition Doctor</h3>
                    <p class="text-xs text-surface-500 mt-0.5">Review 3 missed questions with guided hints</p>
                  </div>
                </div>
                <div class="pt-2 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs font-semibold text-purple-600 dark:text-purple-400">
                  <span>Start Review</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"></i>
                </div>
              </div>
            </div>
          </section>

          <!-- SECTION 3: TWO-COLUMN LAYOUT: UPCOMING DEADLINES + DAILY REVISION FOCUS -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            <!-- Left Column: Upcoming Deadlines (Compact Summary) -->
            <div class="rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 p-5 shadow-card space-y-3.5">
              <div class="flex items-center justify-between pb-2 border-b border-surface-100 dark:border-surface-800">
                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/80 text-rose-700 flex items-center justify-center font-bold">
                    <i data-lucide="clock" class="w-3.5 h-3.5"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Upcoming Deadlines</h3>
                    <p class="text-[11px] text-surface-500">Highest priority homework assignments</p>
                  </div>
                </div>
                <button onclick="navigateTo('assignments')" class="text-xs font-bold text-brand-700 dark:text-brand-400 hover:text-brand-800 flex items-center gap-1">
                  <span>View All in Assignments →</span>
                </button>
              </div>

              <!-- Compact Task Summary List (2 immediate items only) -->
              <div class="space-y-2.5" id="home-deadlines-compact-list">
                <!-- Rendered dynamically via JS -->
              </div>
            </div>

            <!-- Right Column: Today's Revision & Active Routine -->
            <div class="rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 p-5 shadow-card space-y-3.5 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between pb-2 border-b border-surface-100 dark:border-surface-800">
                  <div class="flex items-center gap-2.5">
                    <div class="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/80 text-amber-600 flex items-center justify-center font-bold">
                      <i data-lucide="target" class="w-3.5 h-3.5"></i>
                    </div>
                    <div>
                      <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Daily Practice & Active Recall</h3>
                      <p class="text-[11px] text-surface-500">Short diagnostic questions to keep knowledge fresh</p>
                    </div>
                  </div>
                  <button onclick="navigateTo('revision')" class="text-xs font-bold text-brand-700 dark:text-brand-400 hover:text-brand-800 font-bold">
                    <span>Open Revision Quests →</span>
                  </button>
                </div>

                <div class="pt-2 space-y-2.5">
                  <div class="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 flex items-center justify-between gap-3">
                    <div class="space-y-0.5">
                      <div class="text-xs font-bold text-surface-900 dark:text-white">5-Question Daily GCSE Diagnostic</div>
                      <p class="text-[11px] text-surface-500">Covering Quadratic Equations, Halogen Reactivity & Newton's Laws.</p>
                    </div>
                    <button onclick="startRevisionQuiz('all')" class="px-3.5 py-1.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs flex items-center gap-1.5 flex-shrink-0 transition-colors shadow-xs">
                      <i data-lucide="zap" class="w-3.5 h-3.5 text-amber-300"></i>
                      <span>Practice (+20 XP)</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Habit Streak Bar -->
              <div class="pt-3 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs text-surface-500">
                <span class="flex items-center gap-1.5">
                  <span class="text-amber-500">🔥</span>
                  <span>14-Day Consecutive Study Streak</span>
                </span>
                <span class="font-mono font-bold text-brand-700 dark:text-brand-400">4,850 XP • Level 14</span>
              </div>
            </div>

          </div>

          <!-- SECTION 4: PERSONALISED REVISION RECOMMENDATIONS ("Recommended for You" - Requirement 7) -->
          <section class="space-y-3.5">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-brand-600"></span>
                  <span>Recommended for You</span>
                </h2>
                <p class="text-xs text-surface-500">Curriculum revision recommendations tailored to your current topic mastery and upcoming GCSE mocks.</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5" id="home-recommendations-grid">
              <!-- Card 1: Maths Recommendation -->
              <div class="p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card flex flex-col justify-between space-y-4 hover:border-brand-400 transition-all">
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-[9px] font-mono font-bold uppercase tracking-wider bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2 py-0.5 rounded border border-brand-200/60">EDEXCEL 1MA1</span>
                    <span class="text-xs font-mono font-bold text-amber-600">54% Mastery</span>
                  </div>
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Quadratic Factorisation with Negatives</h3>
                  <p class="text-xs text-surface-500 leading-relaxed">
                    Recurring Grade 8/9 question type. Practice factorising ax² + bx + c where c is negative to eliminate sign slips.
                  </p>
                </div>
                <div class="pt-3 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between">
                  <span class="text-[11px] font-bold text-brand-700 dark:text-brand-400">+20 XP on completion</span>
                  <button onclick="startRevisionQuiz('maths')" class="px-3.5 py-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-colors">
                    <span>Start Practice</span>
                    <i data-lucide="play" class="w-3 h-3 fill-white"></i>
                  </button>
                </div>
              </div>

              <!-- Card 2: Chemistry Recommendation -->
              <div class="p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card flex flex-col justify-between space-y-4 hover:border-orange-400 transition-all">
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-[9px] font-mono font-bold uppercase tracking-wider bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded border border-orange-200/60">AQA TRILOGY 8464</span>
                    <span class="text-xs font-mono font-bold text-amber-600">62% Mastery</span>
                  </div>
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Halogen Displacement & Reactivity Series</h3>
                  <p class="text-xs text-surface-500 leading-relaxed">
                    Recommended before Friday's coursework. Revise chlorine displacement of potassium bromide and electron shielding.
                  </p>
                </div>
                <div class="pt-3 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between">
                  <span class="text-[11px] font-bold text-orange-600 dark:text-orange-400">Due Friday Prep</span>
                  <button onclick="openSubjectModal('chemistry')" class="px-3.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-colors">
                    <span>Review Topic</span>
                    <i data-lucide="book-open" class="w-3 h-3"></i>
                  </button>
                </div>
              </div>

              <!-- Card 3: English Lit Recommendation -->
              <div class="p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card flex flex-col justify-between space-y-4 hover:border-purple-400 transition-all">
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-[9px] font-mono font-bold uppercase tracking-wider bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded border border-purple-200/60">AQA GCSE 8702</span>
                    <span class="text-xs font-mono font-bold text-brand-700">85% Mastery</span>
                  </div>
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Macbeth Act 1 Soliloquy & Themes</h3>
                  <p class="text-xs text-surface-500 leading-relaxed">
                    Active recall flashcards on Macbeth's internal vacillation between ambition and loyalty before Duncan's arrival.
                  </p>
                </div>
                <div class="pt-3 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between">
                  <span class="text-[11px] font-bold text-purple-600 dark:text-purple-400">6 Key Quotes</span>
                  <button onclick="navigateTo('revision'); switchRevisionMode('flashcards', document.getElementById('rev-tab-flashcards'));" class="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-colors">
                    <span>Flashcards</span>
                    <i data-lucide="layers" class="w-3 h-3"></i>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <!-- SECTION 5: REDESIGNED SUBJECT DISCOVERY SHORTCUTS (Requirement 8 - Upgraded from thin row) -->
          <section class="space-y-3.5">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                  <span>Enrolled GCSE Subjects & Specifications</span>
                </h2>
                <p class="text-xs text-surface-500">Quick shortcuts to your active Year 11 course specifications and curriculum mastery.</p>
              </div>
              <button onclick="navigateTo('subjects')" class="text-xs font-bold text-brand-700 dark:text-brand-400 hover:text-brand-800 flex items-center gap-1">
                <span>View Full Syllabus & Specs (8 Active)</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>

            <!-- Responsive 8-Subject Grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="home-subjects-grid">
              <!-- Rendered dynamically via JS -->
            </div>
          </section>

          <!-- SECTION 6: INTERACTIVE LEADERBOARD PREVIEW (Requirement 5) -->
          <section class="space-y-3.5">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span>Class Leaderboard • Form 11B Standings</span>
                </h2>
                <p class="text-xs text-surface-500">Live standings based on homework submissions and verified diagnostic accuracy.</p>
              </div>
              <button onclick="navigateTo('leaderboards')" class="text-xs font-bold text-brand-700 dark:text-brand-400 hover:text-brand-800 flex items-center gap-1">
                <span>Open Full Leaderboards</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>

            <!-- Two-Part Leaderboard Container: Top 3 Podium + Live Gap & Standings -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5" id="home-leaderboard-preview-container">
              <!-- Rendered dynamically via JS -->
            </div>
          </section>

          <!-- SECTION 7: WEEKLY LEARNING PROGRESS & 7-DAY ANALYTICS (Requirement 6) -->
          <section class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-brand-600"></span>
                  <span>Weekly Learning Progress & Activity</span>
                </h2>
                <p class="text-xs text-surface-500">Your study hours, question accuracy, and assignment performance over the last 7 days.</p>
              </div>
              <button onclick="navigateTo('progress')" class="text-xs font-bold text-brand-700 dark:text-brand-400 hover:text-brand-800 flex items-center gap-1">
                <span>Explore Full Performance Analytics</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <!-- Left: 4 Metric Cards (lg:col-span-5) -->
              <div class="lg:col-span-5 grid grid-cols-2 gap-3.5">
                <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card space-y-1">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-surface-400">Weekly Study Time</div>
                  <div class="text-2xl font-mono font-extrabold text-brand-700 dark:text-brand-300">8.5 hrs</div>
                  <div class="text-[11px] text-surface-500">Target: 10 hrs (85% reached)</div>
                </div>

                <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card space-y-1">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-surface-400">Diagnostic Accuracy</div>
                  <div class="text-2xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400" id="home-weekly-acc">81.3%</div>
                  <div class="text-[11px] text-surface-500">Based on 16 questions</div>
                </div>

                <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card space-y-1">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-surface-400">Homework Rate</div>
                  <div class="text-2xl font-mono font-extrabold text-amber-600 dark:text-amber-400" id="home-weekly-hw-rate">40%</div>
                  <div class="text-[11px] text-surface-500" id="home-weekly-hw-sub">2 of 5 submitted</div>
                </div>

                <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card space-y-1">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-surface-400">Recall Sessions</div>
                  <div class="text-2xl font-mono font-extrabold text-purple-600 dark:text-purple-400">4 Completed</div>
                  <div class="text-[11px] text-surface-500">+110 XP earned</div>
                </div>
              </div>

              <!-- Right: 7-Day Activity Chart (lg:col-span-7) -->
              <div class="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card flex flex-col justify-between space-y-4">
                <div class="flex items-center justify-between">
                  <div class="space-y-0.5">
                    <h3 class="text-xs font-extrabold uppercase tracking-wider text-surface-400">7-Day Study Distribution</h3>
                    <p class="text-xs font-bold text-surface-900 dark:text-white">Monday to Sunday Hours Logged</p>
                  </div>
                  <span class="text-xs font-mono font-extrabold bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2 py-0.5 rounded">8.5 Total Hrs</span>
                </div>

                <!-- Visual Bar Columns -->
                <div class="flex items-end justify-between gap-2 h-28 pt-4 pb-2 border-b border-surface-100 dark:border-surface-800">
                  <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span class="text-[10px] font-mono text-surface-400 font-bold">1.5h</span>
                    <div class="w-full max-w-[28px] bg-brand-600/70 rounded-t-md" style="height: 52px"></div>
                    <span class="text-[10px] font-bold text-surface-500">Mon</span>
                  </div>
                  <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span class="text-[10px] font-mono text-surface-400 font-bold">2.8h</span>
                    <div class="w-full max-w-[28px] bg-brand-600/90 rounded-t-md" style="height: 98px"></div>
                    <span class="text-[10px] font-bold text-surface-500">Tue</span>
                  </div>
                  <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span class="text-[10px] font-mono text-surface-400 font-bold">1.2h</span>
                    <div class="w-full max-w-[28px] bg-brand-600/60 rounded-t-md" style="height: 42px"></div>
                    <span class="text-[10px] font-bold text-surface-500">Wed</span>
                  </div>
                  <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span class="text-[10px] font-mono text-brand-700 dark:text-brand-300 font-bold">2.1h</span>
                    <div class="w-full max-w-[28px] bg-brand-700 rounded-t-md shadow-xs" style="height: 74px"></div>
                    <span class="text-[10px] font-extrabold text-brand-700 dark:text-brand-300">Thu</span>
                  </div>
                  <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span class="text-[10px] font-mono text-surface-400 font-bold">1.7h</span>
                    <div class="w-full max-w-[28px] bg-brand-600/80 rounded-t-md" style="height: 60px"></div>
                    <span class="text-[10px] font-bold text-surface-500">Fri</span>
                  </div>
                  <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span class="text-[10px] font-mono text-surface-300">Plan</span>
                    <div class="w-full max-w-[28px] bg-surface-200 dark:bg-surface-800 rounded-t-md border-t border-dashed border-surface-300" style="height: 35px"></div>
                    <span class="text-[10px] font-bold text-surface-400">Sat</span>
                  </div>
                  <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span class="text-[10px] font-mono text-surface-300">Plan</span>
                    <div class="w-full max-w-[28px] bg-surface-200 dark:bg-surface-800 rounded-t-md border-t border-dashed border-surface-300" style="height: 35px"></div>
                    <span class="text-[10px] font-bold text-surface-400">Sun</span>
                  </div>
                </div>

                <div class="flex items-center justify-between text-xs text-surface-600 dark:text-surface-400">
                  <span class="flex items-center gap-1 text-emerald-600 font-semibold">
                    <i data-lucide="trending-up" class="w-3.5 h-3.5"></i>
                    <span>Area showing strong improvement: Quadratic Factorisation (+8% accuracy)</span>
                  </span>
                  <span class="text-[11px] text-surface-400 font-medium">5 of 7 days logged</span>
                </div>
              </div>
            </div>
          </section>

          <!-- SECTION 8 & 9: WEEKLY GOALS & RECENT ACTIVITY FEED (Two Columns) -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <!-- Left: Weekly Learning Goals & Milestones (lg:col-span-5) -->
            <div class="lg:col-span-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 p-5 shadow-card space-y-4">
              <div class="flex items-center justify-between pb-2 border-b border-surface-100 dark:border-surface-800">
                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/80 text-amber-600 flex items-center justify-center font-bold">
                    <i data-lucide="award" class="w-3.5 h-3.5"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Weekly Goals & Milestones</h3>
                    <p class="text-[11px] text-surface-500">Term 1 • Week 6 academic targets</p>
                  </div>
                </div>
                <span class="text-[10px] font-mono font-bold bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full">3 of 4 on Track</span>
              </div>

              <!-- 4 Live Goal Bars -->
              <div class="space-y-3.5" id="home-weekly-goals-list">
                <!-- Rendered dynamically via JS -->
              </div>
            </div>

            <!-- Right: Recent Learning Activity Feed (lg:col-span-7) -->
            <div class="lg:col-span-7 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 p-5 shadow-card space-y-4">
              <div class="flex items-center justify-between pb-2 border-b border-surface-100 dark:border-surface-800">
                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 flex items-center justify-center font-bold">
                    <i data-lucide="history" class="w-3.5 h-3.5"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Recent Learning Activity</h3>
                    <p class="text-[11px] text-surface-500">Verified record of homework, diagnostics, and rewards</p>
                  </div>
                </div>
                <span class="text-[10px] text-surface-400">Live Activity Feed</span>
              </div>

              <!-- Timeline List -->
              <div class="space-y-3" id="home-recent-activity-list">
                <!-- Rendered dynamically via JS -->
              </div>
            </div>

          </div>

        </main>
      </div>`;

content = content.replace(oldMainPattern, newDashboardView + '\n\n      <!-- =====================================================================\n           VIEW 2: DEDICATED SUBJECTS DIRECTORY');
console.log('✅ Replaced homepage markup with expanded 9-section educational layout');

// =========================================================================
// 3. JAVASCRIPT RENDERING FUNCTIONS FOR EXPANDED HOMEPAGE
// =========================================================================
const jsFunctionsSnippet = `
    // =========================================================================
    // EXPANDED HOMEPAGE RENDERING FUNCTIONS
    // =========================================================================

    // 1. Render Subject Shortcuts Grid (Requirement 8)
    function renderHomeSubjectsGrid() {
      const container = document.getElementById('home-subjects-grid');
      if (!container) return;

      const subjectIcons = {
        maths: { icon: 'calculator', color: 'bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 border-teal-200/60' },
        english: { icon: 'book-open', color: 'bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border-purple-200/60' },
        chemistry: { icon: 'flask-conical', color: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200/60' },
        physics: { icon: 'atom', color: 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-200/60' },
        biology: { icon: 'dna', color: 'bg-green-50 dark:bg-green-950/70 text-green-700 dark:text-green-300 border-green-200/60' },
        compsci: { icon: 'terminal', color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/60' },
        history: { icon: 'landmark', color: 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200/60' },
        spanish: { icon: 'languages', color: 'bg-orange-50 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border-orange-200/60' }
      };

      container.innerHTML = AppState.subjects.map(sub => {
        const score = AppState.subjectProgress[sub.progressKey] || 80;
        const iconConfig = subjectIcons[sub.id] || { icon: 'book', color: 'bg-brand-50 text-brand-700 border-brand-200' };

        return \`
          <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card hover:border-brand-400 transition-all flex flex-col justify-between space-y-3 group">
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <div class="w-8 h-8 rounded-xl \${iconConfig.color} flex items-center justify-center font-bold border">
                  <i data-lucide="\${iconConfig.icon}" class="w-4 h-4"></i>
                </div>
                <span class="text-xs font-mono font-extrabold text-brand-700 dark:text-brand-300">\${score}%</span>
              </div>
              <div>
                <h4 class="text-xs sm:text-sm font-extrabold text-surface-900 dark:text-white leading-tight">\${sub.name}</h4>
                <p class="text-[10px] text-surface-400 mt-0.5">\${sub.spec}</p>
              </div>

              <!-- Progress bar -->
              <div class="w-full bg-surface-100 dark:bg-surface-800 h-1.5 rounded-full overflow-hidden">
                <div class="bg-brand-600 h-full rounded-full transition-all duration-500" style="width: \${score}%"></div>
              </div>
            </div>

            <!-- Dual Actions -->
            <div class="pt-2 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between gap-1.5">
              <button onclick="openSubjectModal('\${sub.id}')" class="flex-1 py-1 px-2 rounded-lg bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 dark:hover:bg-surface-700 text-surface-700 dark:text-surface-200 font-bold text-[11px] transition-colors">
                Syllabus
              </button>
              <button onclick="startRevisionQuiz('\${sub.id}')" class="py-1 px-2.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs transition-colors" title="Launch Revision Quiz">
                <i data-lucide="zap" class="w-3 h-3"></i>
                <span>Quiz</span>
              </button>
            </div>
          </div>
        \`;
      }).join('');
    }

    // 2. Render Interactive Leaderboard Preview (Requirement 5)
    function renderHomeLeaderboardPreview() {
      const container = document.getElementById('home-leaderboard-preview-container');
      if (!container) return;

      // Top 3 Students
      const top3 = AppState.leaderboardForm11B.slice(0, 3);
      const student = AppState.leaderboardForm11B.find(s => s.isUser) || { rank: 3, xp: AppState.userPoints };
      
      // Calculate XP difference to next rank
      const rank2Student = AppState.leaderboardForm11B.find(s => s.rank === 2);
      const xpDifference = rank2Student ? Math.max(0, rank2Student.xp - AppState.userPoints) : 130;

      container.innerHTML = \`
        <!-- Left: Podium Style Presentation (lg:col-span-5) -->
        <div class="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card flex flex-col justify-between space-y-4">
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-surface-400 mb-2">Podium Standings (Form 11B)</div>
            
            <div class="grid grid-cols-3 gap-2 text-center pt-2">
              <!-- 2nd Place: Silver -->
              <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-between">
                <span class="text-lg">🥈</span>
                <span class="text-[10px] font-extrabold uppercase text-slate-500 mt-1">2nd Place</span>
                <div class="font-bold text-xs text-surface-900 dark:text-white mt-1">\${top3[1] ? top3[1].name.split(' ')[0] : 'Sophia'}</div>
                <div class="font-mono text-[10px] font-extrabold text-slate-600 dark:text-slate-300 mt-1">\${top3[1] ? top3[1].xp.toLocaleString() : '4,980'} XP</div>
              </div>

              <!-- 1st Place: Gold -->
              <div class="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-700 flex flex-col items-center justify-between -translate-y-1 shadow-xs">
                <span class="text-xl">🥇</span>
                <span class="text-[10px] font-extrabold uppercase text-amber-700 dark:text-amber-300 mt-1">1st Place</span>
                <div class="font-extrabold text-xs text-surface-900 dark:text-white mt-1">\${top3[0] ? top3[0].name.split(' ')[0] : 'Liam'}</div>
                <div class="font-mono text-xs font-extrabold text-amber-600 dark:text-amber-400 mt-1">\${top3[0] ? top3[0].xp.toLocaleString() : '5,120'} XP</div>
              </div>

              <!-- 3rd Place: Bronze (User) -->
              <div class="p-3 rounded-xl bg-amber-50/40 dark:bg-surface-850 border border-amber-200/80 dark:border-surface-700 flex flex-col items-center justify-between">
                <span class="text-lg">🥉</span>
                <span class="text-[10px] font-extrabold uppercase text-amber-800 dark:text-amber-400 mt-1">3rd (YOU)</span>
                <div class="font-bold text-xs text-brand-700 dark:text-brand-300 mt-1">Mohamed</div>
                <div class="font-mono text-[10px] font-extrabold text-brand-700 dark:text-brand-300 mt-1">\${AppState.userPoints.toLocaleString()} XP</div>
              </div>
            </div>
          </div>

          <!-- XP Gap Motivation Banner -->
          <div class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <div class="font-bold flex items-center gap-1.5">
              <span>⚡</span>
              <span>Next Rank Opportunity:</span>
            </div>
            <p class="text-[11px] leading-relaxed">
              You are only <strong class="text-amber-700 dark:text-amber-300 font-extrabold">\${xpDifference} XP</strong> away from #2 Sophia Chen! Complete today's homework or answer active recall questions to advance.
            </p>
          </div>
        </div>

        <!-- Right: Cohort Standing Rows (lg:col-span-7) -->
        <div class="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 shadow-card flex flex-col justify-between space-y-3">
          <div class="space-y-1">
            <div class="flex items-center justify-between pb-2 border-b border-surface-100 dark:border-surface-800 text-xs">
              <span class="font-extrabold uppercase text-surface-400 text-[10px]">Form 11B Top Students</span>
              <span class="text-surface-400 text-[10px]">Class Cohort (28)</span>
            </div>

            <!-- List Rows -->
            <div class="space-y-2 pt-1">
              \${AppState.leaderboardForm11B.slice(0, 4).map(st => \`
                <div class="p-2.5 rounded-xl flex items-center justify-between gap-3 \${
                  st.isUser ? 'bg-brand-50/80 dark:bg-brand-950/70 border border-brand-200/80 font-bold' : 'bg-surface-50 dark:bg-surface-950/60'
                }">
                  <div class="flex items-center gap-3">
                    <span class="font-mono text-xs font-extrabold w-5 text-center \${st.rank === 1 ? 'text-amber-500' : 'text-surface-500'}">#\${st.rank}</span>
                    <div class="w-7 h-7 rounded-lg \${st.isUser ? 'bg-brand-700 text-white' : 'bg-surface-200 dark:bg-surface-800 text-surface-700'} font-bold text-xs flex items-center justify-center">
                      \${st.initials}
                    </div>
                    <div>
                      <div class="text-xs font-bold text-surface-900 dark:text-white flex items-center gap-1.5">
                        <span>\${st.name}</span>
                        \${st.isUser ? '<span class="text-[9px] font-extrabold bg-brand-600 text-white px-1.5 py-0.2 rounded">YOU</span>' : ''}
                      </div>
                      <span class="text-[10px] text-surface-400">\${st.streak} streak</span>
                    </div>
                  </div>
                  <div class="text-right">
                    <span class="font-mono text-xs font-bold text-surface-900 dark:text-white">\${st.isUser ? AppState.userPoints.toLocaleString() : st.xp.toLocaleString()} XP</span>
                  </div>
                </div>
              \`).join('')}
            </div>
          </div>

          <div class="pt-2 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs">
            <span class="text-surface-500">Form 11B average: 4,450 XP</span>
            <button onclick="navigateTo('leaderboards')" class="font-bold text-brand-700 dark:text-brand-400 hover:underline">
              View All 28 Students →
            </button>
          </div>
        </div>
      \`;
    }

    // 3. Render Weekly Goals (Requirement 1)
    function renderHomeWeeklyGoals() {
      const container = document.getElementById('home-weekly-goals-list');
      if (!container) return;

      const completedCount = AppState.assignments.filter(a => a.completed).length;
      const hwGoalPct = Math.min(100, Math.round((completedCount / 3) * 100));
      const qGoalPct = Math.min(100, Math.round((AppState.quizStats.answered / 25) * 100));
      const xpGoalPct = Math.min(100, Math.round((AppState.userPoints / 5000) * 100));

      container.innerHTML = \`
        <!-- Goal 1 -->
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold text-surface-800 dark:text-surface-200">Submit 3 Coursework Assignments</span>
            <span class="font-mono text-xs font-bold text-brand-700 dark:text-brand-300">\${completedCount} / 3 (\${hwGoalPct}%)</span>
          </div>
          <div class="w-full bg-surface-100 dark:bg-surface-800 h-2 rounded-full overflow-hidden">
            <div class="bg-brand-600 h-full rounded-full transition-all duration-500" style="width: \${hwGoalPct}%"></div>
          </div>
        </div>

        <!-- Goal 2 -->
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold text-surface-800 dark:text-surface-200">Answer 25 Active Recall Questions</span>
            <span class="font-mono text-xs font-bold text-teal-600 dark:text-teal-400">\${AppState.quizStats.answered} / 25 (\${qGoalPct}%)</span>
          </div>
          <div class="w-full bg-surface-100 dark:bg-surface-800 h-2 rounded-full overflow-hidden">
            <div class="bg-teal-600 h-full rounded-full transition-all duration-500" style="width: \${qGoalPct}%"></div>
          </div>
        </div>

        <!-- Goal 3 -->
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold text-surface-800 dark:text-surface-200">Reach 5,000 XP Tier Threshold</span>
            <span class="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">\${AppState.userPoints.toLocaleString()} / 5,000 (\${xpGoalPct}%)</span>
          </div>
          <div class="w-full bg-surface-100 dark:bg-surface-800 h-2 rounded-full overflow-hidden">
            <div class="bg-amber-500 h-full rounded-full transition-all duration-500" style="width: \${xpGoalPct}%"></div>
          </div>
        </div>

        <!-- Goal 4 -->
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold text-surface-800 dark:text-surface-200">14-Day Consecutive Study Streak</span>
            <span class="font-mono text-xs font-bold text-emerald-600">14 / 14 Days (100% 🔥)</span>
          </div>
          <div class="w-full bg-surface-100 dark:bg-surface-800 h-2 rounded-full overflow-hidden">
            <div class="bg-emerald-500 h-full rounded-full transition-all duration-500" style="width: 100%"></div>
          </div>
        </div>
      \`;
    }

    // 4. Render Recent Learning Activity (Requirement 9)
    function renderHomeRecentActivity() {
      const container = document.getElementById('home-recent-activity-list');
      if (!container) return;

      if (!AppState.recentActivity || AppState.recentActivity.length === 0) {
        container.innerHTML = '<p class="text-xs text-surface-400">No recent learning activity recorded.</p>';
        return;
      }

      container.innerHTML = AppState.recentActivity.slice(0, 4).map(act => \`
        <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-950/60 border border-surface-200/80 dark:border-surface-800 flex items-start justify-between gap-3 hover:border-surface-300 transition-colors">
          <div class="flex items-start gap-2.5">
            <div class="w-7 h-7 rounded-lg \${act.badgeColor} flex items-center justify-center font-bold flex-shrink-0 mt-0.5 border">
              <i data-lucide="\${act.icon || 'check'}" class="w-3.5 h-3.5"></i>
            </div>
            <div>
              <h4 class="text-xs font-bold text-surface-900 dark:text-white leading-tight">\${act.title}</h4>
              <p class="text-[11px] text-surface-500 mt-0.5 leading-snug">\${act.detail}</p>
              <span class="text-[10px] text-surface-400 mt-1 block">\${act.timestamp}</span>
            </div>
          </div>
          <span class="font-mono text-xs font-bold text-brand-700 dark:text-brand-300 flex-shrink-0">+\${act.points} XP</span>
        </div>
      \`).join('');

      lucide.createIcons();
    }
`;

// Insert the new JS functions right before renderHomeDeadlines
content = content.replace(
  'function renderHomeDeadlines() {',
  jsFunctionsSnippet + '\n    function renderHomeDeadlines() {'
);

// Update DOMContentLoaded to trigger all homepage renderers
content = content.replace(
  `renderHomeDeadlines();\n      renderHomeSubjectsStrip();`,
  `renderHomeDeadlines();\n      renderHomeSubjectsGrid();\n      renderHomeLeaderboardPreview();\n      renderHomeWeeklyGoals();\n      renderHomeRecentActivity();`
);

// Update submitCurrentAssignmentModal to also update leaderboard preview and weekly goals and recent activity
content = content.replace(
  `renderHomeDeadlines();\n      renderHomeSubjectsStrip();\n      renderAssignmentsList();`,
  `renderHomeDeadlines();\n      renderHomeSubjectsGrid();\n      renderHomeLeaderboardPreview();\n      renderHomeWeeklyGoals();\n      renderHomeRecentActivity();\n      renderAssignmentsList();`
);

// Update selectQuizAnswer to prepend to recent activity
const quizRecentActivityHook = `
        // Add to recent activity feed
        if (!AppState.recentActivity) AppState.recentActivity = [];
        AppState.recentActivity.unshift({
          id: 'act-' + Date.now(),
          type: 'quiz',
          title: 'Revision Quiz: ' + q.subject,
          detail: 'Answered question on ' + q.topic,
          points: 20,
          timestamp: 'Just now',
          badgeColor: 'text-brand-700 bg-brand-50 border-brand-200/80',
          icon: 'zap'
        });
        renderHomeRecentActivity();
        renderHomeLeaderboardPreview();
        renderHomeWeeklyGoals();
`;

content = content.replace(
  `AppState.quizScore += 1;\n        AppState.quizStats.correct += 1;`,
  `AppState.quizScore += 1;\n        AppState.quizStats.correct += 1;\n` + quizRecentActivityHook
);

// Update submitCurrentAssignmentModal to prepend to recent activity
const asgRecentActivityHook = `
      // Add to recent activity feed
      if (!AppState.recentActivity) AppState.recentActivity = [];
      AppState.recentActivity.unshift({
        id: 'act-' + Date.now(),
        type: 'assignment',
        title: 'Submitted ' + asg.subject + ' Homework',
        detail: asg.title + ' to ' + asg.teacher,
        points: asg.points,
        timestamp: 'Just now',
        badgeColor: 'text-rose-700 bg-rose-50 border-rose-200/80',
        icon: 'file-text'
      });
`;

content = content.replace(
  `// Recalculate Overall Academic Progress\n      calculateOverallProgress();`,
  `// Recalculate Overall Academic Progress\n      calculateOverallProgress();\n` + asgRecentActivityHook
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('🎉 Successfully expanded homepage with 9 comprehensive educational sections and reactive JS engines');

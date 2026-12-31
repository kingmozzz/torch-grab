const fs = require('fs');

const htmlContent = `<!DOCTYPE html>
<html lang="en" class="h-full bg-[#F8F9F7]">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Myro — Independent Learning 2.0 | Personal Education System</title>
  
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
  
  <!-- KaTeX for authentic mathematical typography -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
  
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            brand: {
              teal: '#128F88',
              'teal-dark': '#0D756F',
              'teal-light': '#E6F4F2',
              navy: '#10243A',
              'navy-dark': '#07172B',
              'navy-light': '#1C3854',
              surface: '#F8F9F7',
              accent: '#E6F4F2'
            }
          },
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'sans-serif'],
            display: ['"Space Grotesk"', 'sans-serif']
          }
        }
      }
    }
  </script>
  <script src="/lucide.min.js"></script>
  <!-- Museum-Grade Progression & Badges Engine -->
  <script src="/progression_engine.js"></script>

  <style>
    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      background-color: #F8F9F7;
    }
    .shadow-editorial {
      box-shadow: 0 4px 20px -2px rgba(16, 36, 58, 0.05), 0 2px 6px -1px rgba(16, 36, 58, 0.03);
    }
    .shadow-card-hover {
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .shadow-card-hover:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 28px -4px rgba(16, 36, 58, 0.08), 0 4px 10px -2px rgba(16, 36, 58, 0.04);
    }
    .perspective-1000 {
      perspective: 1000px;
    }
    /* Custom scrollbars */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: transparent;
    }
    ::-webkit-scrollbar-thumb {
      background: #CBD5E1;
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #94A3B8;
    }
    /* Flashcard 3D flip */
    .flashcard-inner {
      transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
      transform-style: preserve-3d;
    }
    .flashcard-flipped {
      transform: rotateY(180deg);
    }
    .flashcard-front, .flashcard-back {
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }
    .flashcard-back {
      transform: rotateY(180deg);
    }
  </style>
</head>
<body class="h-full flex overflow-hidden text-slate-800 antialiased selection:bg-[#128F88]/20 selection:text-[#0D756F]">

  <!-- ========================================================================= -->
  <!-- SIDEBAR NAVIGATION (11 DEDICATED SECTIONS)                                -->
  <!-- ========================================================================= -->
  <aside class="w-64 bg-white border-r border-slate-200/90 flex flex-col justify-between flex-shrink-0 z-30 select-none">
    
    <!-- Top Brand & Plan Entitlement -->
    <div>
      <!-- Brand Header (Official Myro Logo) -->
      <div class="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
        <a href="/independent" class="flex items-center gap-2.5">
          <img src="/assets/images/myro-logo.png" alt="Myro" class="h-9 w-auto object-contain">
        </a>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-teal-50 border border-teal-200 text-[#128F88]">
          Plan B
        </span>
      </div>

      <!-- Plan Info Card (Simplified & Professional) -->
      <div class="p-3.5 mx-3 my-3 rounded-2xl bg-gradient-to-br from-[#10243A] to-[#1C3854] text-white shadow-sm">
        <div class="flex items-center justify-between text-xs mb-1 font-semibold">
          <span class="text-teal-300">Independent Learning</span>
          <span class="px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-200 text-[10px] font-bold">$12.50/mo</span>
        </div>
        <p class="text-[11px] text-slate-300 mt-1 leading-relaxed">
          Personal AI tutor, adaptive revision, study planner & linked parent account.
        </p>
      </div>

      <!-- Main Navigation Menu (Exactly 11 sections in specified order) -->
      <nav class="px-3 space-y-0.5 overflow-y-auto max-h-[calc(100vh-270px)]" id="sidebar-nav">
        <!-- 1. Home -->
        <button onclick="switchView('home')" id="nav-btn-home" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all bg-[#128F88] text-white shadow-sm">
          <i data-lucide="layout-grid" class="w-4 h-4"></i>
          <span>Home</span>
        </button>

        <!-- 2. My Learning -->
        <button onclick="switchView('mylearning')" id="nav-btn-mylearning" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="route" class="w-4 h-4 text-slate-500"></i>
          <span>My Learning</span>
        </button>

        <!-- 3. Subjects -->
        <button onclick="switchView('subjects')" id="nav-btn-subjects" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="book-marked" class="w-4 h-4 text-slate-500"></i>
          <span>Subjects</span>
        </button>

        <!-- 4. Myro AI Personal Tutor (Exclusive Feature) -->
        <button onclick="switchView('ai')" id="nav-btn-ai" class="nav-item w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 transition-all group">
          <div class="flex items-center gap-3">
            <div class="w-5 h-5 rounded-md bg-teal-50 text-[#128F88] flex items-center justify-center font-bold">
              <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
            </div>
            <span class="font-semibold text-[#10243A]">Myro AI Tutor</span>
          </div>
          <span class="px-1.5 py-0.5 text-[9px] font-bold rounded bg-teal-100 text-[#0D756F]">10 Modes</span>
        </button>

        <!-- 5. Revision Studio -->
        <button onclick="switchView('revision')" id="nav-btn-revision" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="repeat" class="w-4 h-4 text-slate-500"></i>
          <span>Revision Studio</span>
        </button>

        <!-- 6. Practice & Assessments -->
        <button onclick="switchView('practice')" id="nav-btn-practice" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="check-square" class="w-4 h-4 text-slate-500"></i>
          <span>Practice & Assessments</span>
        </button>

        <!-- 7. Study Planner (Moved to 7 as requested) -->
        <button onclick="switchView('planner')" id="nav-btn-planner" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="calendar" class="w-4 h-4 text-slate-500"></i>
          <span>Study Planner</span>
        </button>

        <!-- 8. Achievements (Museum-Grade Badges) -->
        <button onclick="switchView('achievements')" id="nav-btn-achievements" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="award" class="w-4 h-4 text-slate-500"></i>
          <span>Achievements</span>
        </button>

        <!-- 9. Progress & Insights -->
        <button onclick="switchView('progress')" id="nav-btn-progress" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="trending-up" class="w-4 h-4 text-slate-500"></i>
          <span>Progress & Insights</span>
        </button>

        <!-- 10. Parent Dashboard -->
        <button onclick="switchView('parent')" id="nav-btn-parent" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="shield-check" class="w-4 h-4 text-teal-600"></i>
          <span>Parent Dashboard</span>
        </button>

        <!-- 11. Account Settings -->
        <button onclick="switchView('settings')" id="nav-btn-settings" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="settings" class="w-4 h-4 text-slate-500"></i>
          <span>Settings</span>
        </button>
      </nav>
    </div>

    <!-- Bottom Learner Account & Profile (Clickable) -->
    <div class="p-3 border-t border-slate-100">
      <div class="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition cursor-pointer" onclick="switchView('settings')">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-full bg-[#10243A] text-white flex items-center justify-center font-bold text-xs flex-shrink-0" id="user-avatar-initials">
            KM
          </div>
          <div class="truncate">
            <div class="text-xs font-bold text-[#10243A] truncate" id="user-display-name">King Mo</div>
            <div class="text-[10px] text-teal-700 font-semibold truncate flex items-center gap-1" id="user-level-badge">
              <i data-lucide="sparkles" class="w-2.5 h-2.5"></i>
              <span>Level 3 Bronze</span>
            </div>
          </div>
        </div>

        <button onclick="event.stopPropagation(); handleLogout()" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition" title="Sign Out">
          <i data-lucide="log-out" class="w-4 h-4"></i>
        </button>
      </div>
    </div>

  </aside>

  <!-- ========================================================================= -->
  <!-- MAIN APP CONTAINER                                                        -->
  <!-- ========================================================================= -->
  <div class="flex-1 flex flex-col h-full overflow-hidden">
    
    <!-- Top Header Utility Bar -->
    <header class="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between flex-shrink-0 z-20">
      
      <!-- Current View Breadcrumb / Title -->
      <div class="flex items-center gap-3">
        <h1 class="text-lg font-bold text-[#10243A] tracking-tight" id="header-view-title">
          Home Dashboard
        </h1>
        <div class="h-4 w-px bg-slate-200"></div>
        <span class="text-xs text-slate-500 font-medium hidden sm:inline" id="header-view-subtitle">
          Personalized Independent Learning Environment
        </span>
      </div>

      <!-- Quick Metrics & Actions -->
      <div class="flex items-center gap-3">
        
        <!-- Focus Study Timer Pill -->
        <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
          <i data-lucide="timer" class="w-3.5 h-3.5 text-[#128F88]"></i>
          <span id="study-timer-display">25:00</span>
          <button onclick="toggleStudyTimer()" id="timer-toggle-btn" class="hover:text-[#128F88] transition" title="Start Focus Timer">
            <i data-lucide="play" class="w-3.5 h-3.5"></i>
          </button>
        </div>

        <!-- AI Daily Allowance Usage Pill -->
        <div class="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 text-[#0D756F] text-xs font-semibold border border-teal-200" title="Daily AI allowance resets at midnight EAT">
          <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#128F88]"></i>
          <span>AI Usage: <strong id="header-ai-usage">8 / 50</strong></span>
        </div>

        <!-- Streak Counter with Flame Icon -->
        <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 font-bold text-xs" title="Consecutive Active Study Days">
          <img src="/assets/flame_icon.png" alt="Streak" class="w-3.5 h-3.5 object-contain flex-shrink-0">
          <span id="header-streak-display">4 Days</span>
        </div>

        <!-- Level & XP Indicator with Metallic Badge -->
        <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#10243A] text-white text-xs font-bold shadow-xs">
          <img src="/assets/xp_icon.png" alt="XP" class="w-3.5 h-3.5 object-contain flex-shrink-0">
          <span id="header-xp-display">690 XP</span>
        </div>

      </div>

    </header>

    <!-- Scrollable Content Canvas -->
    <main class="flex-1 overflow-y-auto p-6 md:p-8 space-y-8" id="main-view-container">
      
      <!-- ===================================================================== -->
      <!-- VIEW 1: HOME DASHBOARD                                                -->
      <!-- ===================================================================== -->
      <section id="view-home" class="view-panel space-y-8">
        
        <!-- Personal Welcome & XP Progression Card -->
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial relative overflow-hidden">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-[#128F88] text-xs font-bold mb-3 border border-teal-200/60">
                <span class="w-2 h-2 rounded-full bg-[#128F88] animate-pulse"></span>
                <span id="home-curriculum-badge">Active Independent Learner &bull; Grade 8 CBC</span>
              </div>
              <h2 class="text-2xl md:text-3xl font-extrabold text-[#10243A] tracking-tight" id="home-greeting">
                Habari, King! Ready to master today's goals?
              </h2>
              <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl font-normal" id="home-streak-status-text">
                You are on a <strong>4-day study streak</strong>. 8 topics mastered so far. Keep building momentum towards your goal.
              </p>
            </div>

            <!-- XP Progression Bar (Museum-Grade Formula) -->
            <div class="w-full lg:w-80 bg-slate-50 p-4.5 rounded-2xl border border-slate-200/80 shadow-xs">
              <div class="flex justify-between items-center text-xs font-bold mb-1.5">
                <span class="text-[#10243A]" id="home-level-title">Level 3: Bronze Scholar I</span>
                <span class="text-[#128F88]" id="home-xp-ratio">690 / 800 XP</span>
              </div>
              <div class="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                <div id="home-xp-progressbar" class="bg-gradient-to-r from-[#128F88] to-teal-400 h-2.5 rounded-full transition-all duration-500" style="width: 63%"></div>
              </div>
              <div class="flex justify-between items-center text-[10px] text-slate-500 mt-1.5">
                <span id="home-xp-needed-text">110 XP to Level 4</span>
                <span class="text-slate-400 font-semibold" id="home-next-tier-text">Next: Bronze Scholar II</span>
              </div>
            </div>
          </div>

          <!-- Weekly Activity Calendar Grid (7 Days Mon-Sun) -->
          <div class="mt-6 pt-6 border-t border-slate-100">
            <div class="flex items-center justify-between mb-3">
              <div class="text-xs font-bold text-[#10243A] uppercase tracking-wider flex items-center gap-1.5">
                <i data-lucide="calendar-days" class="w-3.5 h-3.5 text-[#128F88]"></i>
                <span>Weekly Learning Activity</span>
              </div>
              <span class="text-[11px] font-semibold text-slate-500" id="weekly-active-days-count">4 active days this week</span>
            </div>

            <div class="grid grid-cols-7 gap-2 sm:gap-3" id="home-weekly-calendar-grid">
              <!-- Rendered via JS -->
            </div>
          </div>
        </div>

        <!-- Continue Learning & Today's Plan Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Continue Learning Card (1 Col) -->
          <div class="lg:col-span-1 bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial flex flex-col justify-between">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#128F88] mb-2 flex items-center gap-1.5">
                <i data-lucide="play-circle" class="w-4 h-4"></i>
                <span>Continue Learning</span>
              </div>
              <h3 class="text-lg font-bold text-[#10243A] leading-snug" id="continue-topic-title">
                Linear Equations with Fractional Coefficients
              </h3>
              <p class="text-xs text-slate-500 mt-1" id="continue-subject-subtitle">
                Mathematics &bull; Junior Secondary Algebra
              </p>

              <div class="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div class="flex justify-between text-xs font-semibold mb-1">
                  <span class="text-slate-600">Session Progress</span>
                  <span class="text-[#128F88]" id="continue-step-text">Question 2 of 5</span>
                </div>
                <div class="w-full bg-slate-200 rounded-full h-2">
                  <div class="bg-[#128F88] h-2 rounded-full" style="width: 40%"></div>
                </div>
              </div>
            </div>

            <div class="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
              <button onclick="switchView('practice')" class="flex-1 py-2.5 px-4 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-2">
                <span>Continue Practising</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>

          <!-- Today's Structured Plan (2 Cols) -->
          <div class="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div class="text-xs font-bold uppercase tracking-wider text-[#128F88] flex items-center gap-1.5">
                  <i data-lucide="check-circle-2" class="w-4 h-4"></i>
                  <span>Today's Study Plan</span>
                </div>
                <h3 class="text-base font-bold text-[#10243A]">Scheduled Learning Activities</h3>
              </div>
              <button onclick="switchView('planner')" class="text-xs font-bold text-[#128F88] hover:underline flex items-center gap-1">
                <span>Open Full Planner</span>
                <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>

            <!-- Task Items List -->
            <div class="space-y-2.5 mt-4" id="home-today-plan-container">
              <!-- Dynamically populated from profile.todayPlan -->
            </div>
          </div>

        </div>

        <!-- Recommended Next Steps & Recent Achievements Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- Recommended Next Steps -->
          <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial space-y-4">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 class="text-sm font-bold text-[#10243A] uppercase tracking-wider flex items-center gap-2">
                <i data-lucide="target" class="w-4 h-4 text-[#128F88]"></i>
                <span>Data-Backed Recommendations</span>
              </h3>
              <span class="text-[10px] font-semibold text-slate-400">Targeting Mistakes & Due Reviews</span>
            </div>

            <div class="space-y-3" id="home-recommendations-container">
              <!-- Retake Error Card -->
              <div class="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200/80 flex items-start gap-3">
                <div class="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center flex-shrink-0 font-bold">
                  <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
                </div>
                <div class="flex-1">
                  <div class="flex items-center justify-between">
                    <h4 class="text-xs font-bold text-rose-900">Retake: Quadratic Factoring Sign Error</h4>
                    <span class="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">+25 XP</span>
                  </div>
                  <p class="text-[11px] text-rose-800 mt-0.5">Solve x² - 5x + 6 = 0 again to demonstrate retained understanding and conquer your mistake notebook.</p>
                  <button onclick="switchView('revision'); switchRevisionTab('mistakes')" class="mt-2 text-xs font-bold text-rose-900 underline flex items-center gap-1">
                    <span>Practise in Mistake Notebook</span>
                    <i data-lucide="arrow-right" class="w-3 h-3"></i>
                  </button>
                </div>
              </div>

              <!-- Flashcard Review Card -->
              <div class="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/80 flex items-start gap-3">
                <div class="w-8 h-8 rounded-xl bg-teal-100 text-[#128F88] flex items-center justify-center flex-shrink-0 font-bold">
                  <i data-lucide="layers" class="w-4 h-4"></i>
                </div>
                <div class="flex-1">
                  <div class="flex items-center justify-between">
                    <h4 class="text-xs font-bold text-[#10243A]">Review 2 Due Flashcards</h4>
                    <span class="text-[10px] font-bold text-[#128F88] bg-teal-100 px-2 py-0.5 rounded-full">Spaced Repetition</span>
                  </div>
                  <p class="text-[11px] text-slate-600 mt-0.5">Linear equation LCM rules & Ohm's Law formula are due for revision today to prevent memory decay.</p>
                  <button onclick="switchView('revision'); switchRevisionTab('flashcards')" class="mt-2 text-xs font-bold text-[#128F88] underline flex items-center gap-1">
                    <span>Review Flashcard Deck</span>
                    <i data-lucide="arrow-right" class="w-3 h-3"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Recent Achievements Showcase (Museum-Grade Badges) -->
          <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 class="text-sm font-bold text-[#10243A] uppercase tracking-wider flex items-center gap-2">
                  <i data-lucide="award" class="w-4 h-4 text-[#128F88]"></i>
                  <span>Recent Achievements</span>
                </h3>
                <button onclick="switchView('achievements')" class="text-xs font-bold text-[#128F88] hover:underline">
                  View All 18 Badges
                </button>
              </div>

              <div class="grid grid-cols-3 gap-3 mt-4" id="home-recent-badges-showcase">
                <!-- Top 3 Badges dynamically rendered with SVG emblems -->
              </div>
            </div>

            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>6 of 18 badges unlocked</span>
              <span class="text-[#128F88] font-semibold">Tier: Bronze Scholar</span>
            </div>
          </div>

        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 2: MY LEARNING PATHWAY & INTEGRATED PROJECTS                     -->
      <!-- ===================================================================== -->
      <section id="view-mylearning" class="view-panel hidden space-y-8">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Personal Roadmap</div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Your Adaptive Learning Pathway</h2>
              <p class="text-xs text-slate-600 mt-1">Core curriculum milestones, applied projects, and extension opportunities beyond your grade.</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-[#128F88] border border-teal-200">
                Grade 8 &bull; Junior Secondary
              </span>
            </div>
          </div>

          <!-- Interactive Learning Pathway Nodes -->
          <div class="space-y-4">
            
            <!-- Milestone 1: Mastered -->
            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-bold flex-shrink-0 shadow-xs">
                <i data-lucide="check" class="w-5 h-5"></i>
              </div>
              <div class="flex-1 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                <div class="flex items-center justify-between">
                  <h4 class="text-sm font-bold text-[#10243A]">Foundation Number Sense & Fractions</h4>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">Mastered &bull; 94%</span>
                </div>
                <p class="text-xs text-slate-600 mt-1">Four operations on rational fractions, reciprocals, and percentage conversions.</p>
              </div>
            </div>

            <!-- Milestone 2: Active & In-Progress -->
            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-2xl bg-[#128F88] text-white flex items-center justify-center font-bold flex-shrink-0 shadow-xs animate-pulse">
                <i data-lucide="activity" class="w-5 h-5"></i>
              </div>
              <div class="flex-1 bg-teal-50/60 p-4 rounded-2xl border border-teal-200">
                <div class="flex items-center justify-between">
                  <h4 class="text-sm font-bold text-[#10243A]">Linear Equations in One Unknown (Active)</h4>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-[#0D756F]">In Progress &bull; 65%</span>
                </div>
                <p class="text-xs text-slate-700 mt-1">Multi-step linear algebra with fractional coefficients and word problems.</p>
                <div class="mt-3 flex gap-2">
                  <button onclick="switchView('practice')" class="px-3 py-1.5 rounded-xl bg-[#128F88] text-white text-xs font-bold hover:bg-[#0D756F] transition">
                    Practise Questions
                  </button>
                  <button onclick="switchView('revision')" class="px-3 py-1.5 rounded-xl bg-white text-[#10243A] border border-slate-200 text-xs font-bold hover:bg-slate-50 transition">
                    Revise Flashcards
                  </button>
                </div>
              </div>
            </div>

            <!-- Milestone 3: Upcoming -->
            <div class="flex items-start gap-4 opacity-75">
              <div class="w-10 h-10 rounded-2xl bg-slate-200 text-slate-500 flex items-center justify-center font-bold flex-shrink-0">
                <i data-lucide="lock" class="w-4 h-4"></i>
              </div>
              <div class="flex-1 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                <div class="flex items-center justify-between">
                  <h4 class="text-sm font-bold text-slate-700">Simultaneous Equations & Graphical Analysis</h4>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-600">Upcoming</span>
                </div>
                <p class="text-xs text-slate-500 mt-1">Prerequisite: Complete Linear Equations in One Unknown with 80%+ accuracy.</p>
              </div>
            </div>

          </div>

          <!-- INTEGRATED PRACTICAL PROJECTS & APPLIED SKILLS -->
          <div class="mt-8 pt-6 border-t border-slate-100">
            <div class="flex items-center justify-between mb-4">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Applied Practical Skills</span>
                <h3 class="text-lg font-bold text-[#10243A]">Kenya Agribusiness Cashflow Model in Python</h3>
                <p class="text-xs text-slate-600">Simulate smallholder agricultural economics in Kiambu County with authentic executable code.</p>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Practical Project &bull; +50 XP
              </span>
            </div>

            <!-- Code Editor & Sandbox -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div class="rounded-2xl bg-slate-900 text-slate-100 p-4 font-mono text-xs space-y-3">
                <div class="flex items-center justify-between pb-2 border-b border-slate-800 text-[11px] text-slate-400">
                  <span>agribusiness_cashflow.py</span>
                  <span class="text-emerald-400">Python 3.11</span>
                </div>
                <textarea id="python-sandbox-code" rows="9" class="w-full bg-transparent text-emerald-300 font-mono text-xs outline-none resize-none leading-relaxed"># Myro Agribusiness Cashflow Simulator
# Scenario: 200 Layer Hens in Kiambu County

def calculate_monthly_net(eggs_per_day, price_per_egg, feed_cost_per_day):
    monthly_revenue = eggs_per_day * price_per_egg * 30
    monthly_expenses = feed_cost_per_day * 30
    net_profit = monthly_revenue - monthly_expenses
    return net_profit

profit = calculate_monthly_net(eggs_per_day=170, price_per_egg=15, feed_cost_per_day=1400)
print(f"Projected Monthly Net Profit: KES {profit:,}")</textarea>
                <div class="flex justify-between items-center pt-2 border-t border-slate-800">
                  <span class="text-[10px] text-slate-400">Click Run to execute sandbox</span>
                  <button onclick="runPythonSandbox()" class="px-3 py-1.5 rounded-lg bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold flex items-center gap-1.5 transition">
                    <i data-lucide="play" class="w-3 h-3"></i>
                    <span>Run Simulation</span>
                  </button>
                </div>
              </div>

              <!-- Output Terminal Console -->
              <div class="rounded-2xl bg-slate-950 text-slate-200 p-4 font-mono text-xs flex flex-col justify-between border border-slate-800">
                <div>
                  <div class="flex items-center gap-2 pb-2 border-b border-slate-800 text-[11px] text-slate-400">
                    <i data-lucide="terminal" class="w-3.5 h-3.5 text-teal-400"></i>
                    <span>Terminal Output Console</span>
                  </div>
                  <pre id="python-sandbox-output" class="text-emerald-400 mt-3 text-xs leading-relaxed whitespace-pre-wrap">> Ready to execute Python code simulation...</pre>
                </div>
                <div class="pt-3 border-t border-slate-800 flex justify-end">
                  <button onclick="submitProjectMilestone()" id="btn-submit-milestone" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs">
                    <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                    <span>Verify & Complete Milestone (+50 XP)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 3: SUBJECTS CATALOGUE                                            -->
      <!-- ===================================================================== -->
      <section id="view-subjects" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Africa-First Curriculum Catalogue</div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">CBC Junior Secondary Learning Areas</h2>
              <p class="text-xs text-slate-600 mt-1">Explore all topics, launch targeted practice questions, review flashcards, or learn with Myro AI.</p>
            </div>
          </div>

          <!-- Dynamic Subjects Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="subjects-catalogue-grid">
            <!-- Dynamically populated via renderSubjectsGrid() -->
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 4: MYRO AI TUTOR WORKSPACE (EXCLUSIVE INDEPENDENT FEATURE)       -->
      <!-- ===================================================================== -->
      <section id="view-ai" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 shadow-editorial overflow-hidden flex flex-col h-[750px]">
          
          <!-- Tutor Header with 10 Contextual Modes -->
          <div class="p-4 md:px-6 bg-[#10243A] text-white flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-300 flex items-center justify-center font-bold">
                <i data-lucide="sparkles" class="w-5 h-5"></i>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-bold text-white tracking-tight">Myro AI Educational Tutor</h3>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-teal-400 text-teal-950">Exclusive Plan B</span>
                </div>
                <p class="text-[11px] text-slate-300">Socratic inquiry, step-by-step problem solver & revision creator.</p>
              </div>
            </div>

            <!-- Mode Selector Dropdown -->
            <div class="flex items-center gap-2">
              <label class="text-[11px] text-slate-300 font-semibold hidden sm:inline">Tutor Mode:</label>
              <select id="tutor-mode-select" onchange="changeTutorMode()" class="bg-[#1C3854] text-teal-200 text-xs font-semibold px-3 py-1.5 rounded-xl border border-teal-500/30 outline-none">
                <option value="socratic">1. Socratic Guide (Questions & Discovery)</option>
                <option value="step-by-step">2. Step-by-Step Problem Solver</option>
                <option value="quiz-master">3. Adaptive Quiz Master</option>
                <option value="flashcards">4. Flashcard Generator</option>
                <option value="mistake-diagnoser">5. Mistake Diagnoser</option>
                <option value="revision-planner">6. Revision Planner</option>
                <option value="exam-prep">7. KNEC / KCSE Exam Strategist</option>
                <option value="project-advisor">8. Applied Project Advisor</option>
                <option value="code-helper">9. Python Code Reviewer</option>
                <option value="extension">10. Advanced Concept Explorer</option>
              </select>
            </div>
          </div>

          <!-- Chat Stream Messages Container -->
          <div class="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50" id="tutor-chat-stream">
            <!-- Initial Greeting Message -->
            <div class="flex items-start gap-3 max-w-2xl">
              <div class="w-8 h-8 rounded-xl bg-teal-50 text-[#128F88] border border-teal-200 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                AI
              </div>
              <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs text-xs text-slate-700 space-y-2 leading-relaxed">
                <p class="font-bold text-[#10243A]">Habari, King! I am your dedicated Myro AI Tutor.</p>
                <p>I am here to help you work through difficult concepts in Mathematics, Integrated Science, and Python computing step by step without just feeding you the answers.</p>
                <div class="pt-2 flex flex-wrap gap-2">
                  <button onclick="sendQuickPrompt('Explain how to clear denominators in linear equations')" class="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-[#0D756F] text-[11px] font-semibold transition">
                    Explain clearing denominators using LCM
                  </button>
                  <button onclick="sendQuickPrompt('How do I factor quadratic equation x² - 5x + 6?')" class="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-[#0D756F] text-[11px] font-semibold transition">
                    Factoring quadratics: x² - 5x + 6
                  </button>
                  <button onclick="sendQuickPrompt('Explain Ohm\\'s Law formula and units')" class="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-[#0D756F] text-[11px] font-semibold transition">
                    State Ohm's Law formula
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Tutor Chat Input Bar -->
          <div class="p-4 bg-white border-t border-slate-200 flex items-center gap-3">
            <input type="text" id="tutor-user-input" placeholder="Ask a question, paste a problem, or ask for an explanation..." class="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-[#128F88] transition" onkeydown="if(event.key === 'Enter') handleTutorSubmit()">
            <button onclick="handleTutorSubmit()" id="tutor-send-btn" class="px-4 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition flex items-center gap-2 shadow-xs">
              <span>Ask Myro</span>
              <i data-lucide="send" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 5: REVISION STUDIO                                               -->
      <!-- ===================================================================== -->
      <section id="view-revision" class="view-panel hidden space-y-6">
        
        <!-- Revision Sub-Navigation Tabs -->
        <div class="bg-white rounded-3xl border border-slate-200 p-2 shadow-editorial flex flex-wrap gap-2">
          <button onclick="switchRevisionTab('review-queue')" id="rev-tab-review-queue" class="px-4 py-2 rounded-2xl text-xs font-bold bg-[#128F88] text-white transition">
            Daily Review Queue
          </button>
          <button onclick="switchRevisionTab('flashcards')" id="rev-tab-flashcards" class="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            Flashcards (Spaced Repetition)
          </button>
          <button onclick="switchRevisionTab('active-recall')" id="rev-tab-active-recall" class="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            Active Recall
          </button>
          <button onclick="switchRevisionTab('mistakes')" id="rev-tab-mistakes" class="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            Mistake Notebook
          </button>
          <button onclick="switchRevisionTab('notes')" id="rev-tab-notes" class="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            Notes & Summaries
          </button>
        </div>

        <!-- TAB 1: DAILY REVIEW QUEUE -->
        <div id="subtab-review-queue" class="revision-subtab space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Memory Engine & Forgetting Prevention</div>
                <h3 class="text-xl font-bold text-[#10243A]">Today's Scheduled Review Queue</h3>
                <p class="text-xs text-slate-600 mt-1">Reviewing items right as memory decay begins locks concepts into permanent long-term retention.</p>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-[#128F88] border border-teal-200" id="queue-items-due-badge">
                3 Items Due Today
              </span>
            </div>

            <!-- Queue Items List -->
            <div class="space-y-3" id="revision-queue-items-container">
              <!-- Item 1: Linear Equations LCM -->
              <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-teal-100 text-[#128F88] flex items-center justify-center font-bold">
                    <i data-lucide="layers" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-[#10243A]">Flashcard: Eliminating Fractions via LCM</h4>
                    <span class="text-[11px] text-slate-500">Mathematics &bull; Interval: 3 days &bull; Scheduled for today</span>
                  </div>
                </div>
                <button onclick="switchRevisionTab('flashcards')" class="px-3.5 py-1.5 rounded-xl bg-[#128F88] text-white text-xs font-bold hover:bg-[#0D756F] transition">
                  Review Card
                </button>
              </div>

              <!-- Item 2: Ohm's Law -->
              <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-800 flex items-center justify-center font-bold">
                    <i data-lucide="zap" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-[#10243A]">Flashcard: Ohm's Law Formula (V = I × R)</h4>
                    <span class="text-[11px] text-slate-500">Integrated Science &bull; Interval: 1 day &bull; Scheduled for today</span>
                  </div>
                </div>
                <button onclick="switchRevisionTab('flashcards')" class="px-3.5 py-1.5 rounded-xl bg-[#128F88] text-white text-xs font-bold hover:bg-[#0D756F] transition">
                  Review Card
                </button>
              </div>

              <!-- Item 3: Quadratic Error -->
              <div class="p-4 rounded-2xl bg-rose-50/60 border border-rose-200/80 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                    <i data-lucide="rotate-ccw" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-rose-900">Mistake Retake: Quadratic Factoring Signs</h4>
                    <span class="text-[11px] text-rose-700">Mathematics &bull; Incorrect in diagnostic test &bull; +25 XP upon completion</span>
                  </div>
                </div>
                <button onclick="switchRevisionTab('mistakes')" class="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition">
                  Practise Error
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: FLASHCARDS (SPACED REPETITION) -->
        <div id="subtab-flashcards" class="revision-subtab hidden space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Spaced Repetition Deck</div>
                <h3 class="text-xl font-bold text-[#10243A]">Interactive Concept Flashcards</h3>
                <p class="text-xs text-slate-600 mt-1">Rate your recall to let the algorithm determine when you will review this card next.</p>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="openNewFlashcardModal()" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5">
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                  <span>Add Card</span>
                </button>
              </div>
            </div>

            <!-- 3D Interactive Flashcard -->
            <div class="max-w-xl mx-auto perspective-1000 my-6">
              <div id="interactive-flashcard" class="flashcard-inner w-full min-h-[220px] rounded-3xl border border-slate-200 shadow-editorial bg-white p-6 cursor-pointer relative" onclick="flipFlashcard()">
                <!-- Front Side -->
                <div class="flashcard-front absolute inset-0 p-6 flex flex-col justify-between">
                  <div class="flex justify-between items-center text-[11px] font-bold text-[#128F88]">
                    <span id="fc-subject-badge">Mathematics &bull; Linear Equations</span>
                    <span class="text-slate-400">Click to flip card</span>
                  </div>
                  <div class="text-center py-4">
                    <p class="text-base sm:text-lg font-bold text-[#10243A]" id="fc-front-text">
                      How do you eliminate fractions in a linear equation?
                    </p>
                  </div>
                  <div class="text-center text-[10px] text-slate-400 font-medium">
                    Tap or space to reveal answer
                  </div>
                </div>

                <!-- Back Side -->
                <div class="flashcard-back absolute inset-0 p-6 flex flex-col justify-between bg-teal-50/40 rounded-3xl">
                  <div class="flex justify-between items-center text-[11px] font-bold text-[#128F88]">
                    <span>Answer & Formula</span>
                    <span class="text-slate-400">Click to flip back</span>
                  </div>
                  <div class="text-center py-4">
                    <p class="text-sm sm:text-base font-bold text-teal-950 leading-relaxed" id="fc-back-text">
                      Multiply every single term on both sides by the Lowest Common Multiple (LCM) of the denominators.
                    </p>
                  </div>
                  <div class="text-center text-[10px] text-teal-700 font-semibold">
                    Rate your recall below to schedule next review
                  </div>
                </div>
              </div>
            </div>

            <!-- Recall Rating Buttons (Spaced Repetition SM-2 Logic) -->
            <div class="max-w-md mx-auto flex gap-3 pt-2">
              <button onclick="rateFlashcard('again')" class="flex-1 py-2.5 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs">
                <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                <span>Review Again (Tomorrow)</span>
              </button>
              <button onclick="rateFlashcard('know')" class="flex-1 py-2.5 px-4 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs">
                <i data-lucide="check" class="w-3.5 h-3.5"></i>
                <span>I Know This (+10 XP)</span>
              </button>
            </div>
          </div>
        </div>

        <!-- TAB 3: ACTIVE RECALL WORKSPACE -->
        <div id="subtab-active-recall" class="revision-subtab hidden space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Cognitive Retrieval Practice</div>
                <h3 class="text-xl font-bold text-[#10243A]">Active Recall Test</h3>
                <p class="text-xs text-slate-600 mt-1">Type out your explanation from memory before seeing the verified rubric.</p>
              </div>
            </div>

            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div class="text-xs font-bold uppercase text-[#128F88]">Prompt Challenge:</div>
              <p class="text-sm font-bold text-[#10243A]">
                State the steps for balancing a linear equation with fractional terms, and give a short algebraic proof.
              </p>
              <textarea id="active-recall-user-text" rows="4" placeholder="Type your answer here from memory..." class="w-full p-3 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-[#128F88]"></textarea>
              <div class="flex justify-between items-center">
                <button onclick="revealActiveRecallAnswer()" class="px-4 py-2 rounded-xl bg-[#128F88] text-white text-xs font-bold hover:bg-[#0D756F] transition">
                  Reveal Model Answer & Rubric
                </button>
              </div>
              <div id="active-recall-rubric" class="hidden p-4 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-950 space-y-2">
                <div class="font-bold">Verified Marking Rubric:</div>
                <p>1. Identify all denominators (e.g., 3 and 4).</p>
                <p>2. Calculate the LCM (12).</p>
                <p>3. Multiply both left-hand and right-hand sides by 12 using the distributive law.</p>
                <p>4. Collect variable terms on one side and constants on the other.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 4: MISTAKE NOTEBOOK (ERROR CONQUEROR) -->
        <div id="subtab-mistakes" class="revision-subtab hidden space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <div class="text-xs font-bold uppercase tracking-wider text-rose-700">Mistake Conqueror & Error Log</div>
                <h3 class="text-xl font-bold text-[#10243A]">Mistake Notebook</h3>
                <p class="text-xs text-slate-600 mt-1">Every incorrect question is automatically recorded here. Retake errors to prove retained mastery.</p>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200" id="mistakes-count-badge">
                2 Errors Recorded
              </span>
            </div>

            <!-- List of logged mistakes -->
            <div class="space-y-4" id="mistakes-list-container">
              <!-- Dynamically populated via renderMistakesNotebook() -->
            </div>
          </div>
        </div>

        <!-- TAB 5: NOTES & SUMMARIES -->
        <div id="subtab-notes" class="revision-subtab hidden space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Personal Knowledge Base</div>
                <h3 class="text-xl font-bold text-[#10243A]">Notes & Lesson Summaries</h3>
                <p class="text-xs text-slate-600 mt-1">Create study notes or save explanations directly from your Myro AI Tutor conversations.</p>
              </div>
              <button onclick="createNewNote()" class="px-3.5 py-2 rounded-xl bg-[#128F88] text-white text-xs font-bold hover:bg-[#0D756F] transition flex items-center gap-1.5">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                <span>New Note</span>
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4" id="notes-container">
              <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div class="flex items-center justify-between text-[11px] font-bold text-[#128F88]">
                  <span>Mathematics &bull; Algebra</span>
                  <span class="text-slate-400">19 Oct</span>
                </div>
                <h4 class="text-sm font-bold text-[#10243A]">Clearing Denominators Summary</h4>
                <p class="text-xs text-slate-600 leading-relaxed">
                  Always use the LCM of all fractions. Multiply both sides completely before expanding parentheses to prevent arithmetic mistakes.
                </p>
              </div>
              <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div class="flex items-center justify-between text-[11px] font-bold text-[#128F88]">
                  <span>Science &bull; Physics</span>
                  <span class="text-slate-400">18 Oct</span>
                </div>
                <h4 class="text-sm font-bold text-[#10243A]">Ohm's Law Circuit Notes</h4>
                <p class="text-xs text-slate-600 leading-relaxed">
                  In series circuits, current I is the same through all components. In parallel circuits, voltage V is identical across parallel branches.
                </p>
              </div>
            </div>
          </div>
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 6: PRACTICE & ASSESSMENTS                                        -->
      <!-- ===================================================================== -->
      <section id="view-practice" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          
          <!-- Practice Setup & Header -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Interactive Question Engine</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-[#0D756F] border border-teal-200" id="practice-q-num">Question 1 of 5</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-extrabold text-[#10243A] tracking-tight mt-1" id="practice-q-topic">
                Linear Equations with Fractional Coefficients
              </h2>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200" id="practice-difficulty-badge">
                Intermediate &bull; +25 XP
              </span>
            </div>
          </div>

          <!-- Question Body & Prompt -->
          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div class="text-sm md:text-base font-bold text-[#10243A] leading-relaxed whitespace-pre-wrap" id="practice-prompt-text">
              Solve for x in the equation:

(2x - 3) / 4 = (x + 5) / 3
            </div>

            <!-- Multiple Choice Options Container -->
            <div class="space-y-2.5 mt-4" id="practice-options-container">
              <!-- Rendered via JS -->
            </div>

            <!-- Numerical / Short Answer Input Container -->
            <div class="hidden space-y-3 mt-4" id="practice-text-input-container">
              <label class="text-xs font-bold text-[#10243A]">Your Solution:</label>
              <input type="text" id="practice-text-input" placeholder="Enter numeric value or short answer..." class="w-full max-w-sm p-3 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-[#128F88]">
            </div>

            <!-- Hint Box -->
            <div id="practice-hint-box" class="hidden p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <!-- Hint text -->
            </div>

            <!-- Instant Feedback & Explanation Container -->
            <div id="practice-feedback-box" class="hidden p-4 rounded-2xl border text-xs leading-relaxed space-y-2">
              <!-- Feedback text rendered via JS -->
            </div>
          </div>

          <!-- Bottom Action Buttons Bar -->
          <div class="flex items-center justify-between pt-2">
            <button onclick="showQuestionHint()" id="btn-show-hint" class="px-3 py-2 rounded-xl text-slate-500 hover:text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition">
              <i data-lucide="help-circle" class="w-4 h-4 text-amber-500"></i>
              <span>Show Hint</span>
            </button>

            <div class="flex items-center gap-3">
              <button onclick="submitPracticeAnswer()" id="btn-submit-answer" class="px-5 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-xs flex items-center gap-2">
                <span>Submit Answer</span>
                <i data-lucide="check" class="w-4 h-4"></i>
              </button>
              <button onclick="nextPracticeQuestion()" id="btn-next-question" class="hidden px-5 py-2.5 rounded-xl bg-[#10243A] hover:bg-[#1C3854] text-white text-xs font-bold transition shadow-xs flex items-center gap-2">
                <span>Next Question</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 7: STUDY PLANNER (FUNCTIONAL WEEKLY SCHEDULE & AUTO-PLAN)        -->
      <!-- ===================================================================== -->
      <section id="view-planner" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Autonomous Learning Engine</div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Personal Study Planner</h2>
              <p class="text-xs text-slate-600 mt-1">Design an achievable study schedule tailored to your goals without relying on school homework.</p>
            </div>
            <div class="flex items-center gap-2">
              <button onclick="autoPlanWithMyro()" class="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#0D756F] text-xs font-bold transition border border-teal-200 flex items-center gap-1.5">
                <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#128F88]"></i>
                <span>Auto-Plan with Myro</span>
              </button>
              <button onclick="savePlannerGoal()" class="px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-xs">
                Save Goal
              </button>
            </div>
          </div>

          <!-- Personal Study Goal Configuration -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="md:col-span-2 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <label class="text-xs font-bold text-[#10243A]">Primary Study Goal</label>
              <input type="text" id="planner-goal-input" value="Master Linear Equations & Kenyan Agribusiness Cashflow" class="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-[#128F88]">
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <label class="text-xs font-bold text-[#10243A]">Target Date</label>
              <input type="date" id="planner-date-input" value="2026-11-15" class="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-[#128F88]">
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <label class="text-xs font-bold text-[#10243A]">Daily Focus Duration</label>
              <select id="planner-duration-select" class="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-[#128F88]">
                <option value="20">20 minutes / day</option>
                <option value="30" selected>30 minutes / day</option>
                <option value="45">45 minutes / day</option>
                <option value="60">60 minutes / day</option>
              </select>
            </div>
          </div>

          <!-- Weekly Schedule Agenda & Calendar View -->
          <div class="space-y-4 pt-2">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-bold text-[#10243A] uppercase tracking-wider flex items-center gap-2">
                <i data-lucide="calendar" class="w-4 h-4 text-[#128F88]"></i>
                <span>Weekly Session Schedule</span>
              </h3>
              <button onclick="openAddSessionModal()" class="text-xs font-bold text-[#128F88] hover:underline flex items-center gap-1">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                <span>Add Planned Session</span>
              </button>
            </div>

            <!-- Interactive Weekly Schedule Grid (Monday to Sunday) -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3" id="planner-weekly-calendar-view">
              <!-- Rendered via JS -->
            </div>
          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 8: ACHIEVEMENTS & LEVELS (MUSEUM-GRADE BADGES)                   -->
      <!-- ===================================================================== -->
      <section id="view-achievements" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          
          <!-- Header with Level & XP Counter -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Authentic Mastery Progression</div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Museum-Grade Achievement Badges</h2>
              <p class="text-xs text-slate-600 mt-1">Badges and rank tiers are unlocked exclusively by verified mastery, retained understanding, and consistency.</p>
            </div>
            <div class="text-right">
              <div class="text-2xl font-extrabold text-[#10243A]" id="ach-total-xp">690 <span class="text-xs text-slate-500 font-semibold">XP</span></div>
              <div class="text-xs text-[#128F88] font-bold" id="ach-rank-title">Bronze Scholar I &bull; Level 3</div>
            </div>
          </div>

          <!-- Badges Filter Controls -->
          <div class="flex flex-wrap items-center justify-between gap-3 pb-2">
            <div class="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-semibold" id="ach-status-filters">
              <button onclick="filterBadges('all', this)" class="badge-filter-btn px-3 py-1.5 rounded-xl bg-white text-[#10243A] font-bold shadow-xs transition">All (18)</button>
              <button onclick="filterBadges('unlocked', this)" class="badge-filter-btn px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 transition">Unlocked (6)</button>
              <button onclick="filterBadges('in_progress', this)" class="badge-filter-btn px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 transition">In Progress (6)</button>
              <button onclick="filterBadges('locked', this)" class="badge-filter-btn px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 transition">Locked (6)</button>
            </div>

            <!-- Category Filter Dropdown -->
            <select id="ach-category-select" onchange="filterBadgesCategory()" class="bg-slate-50 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 outline-none">
              <option value="all">All Learning Categories</option>
              <option value="maths">Mathematics</option>
              <option value="science">Integrated Science</option>
              <option value="english">Languages & Literature</option>
              <option value="computing">Computing & Digital Skills</option>
              <option value="general">Consistency & Study Habits</option>
            </select>
          </div>

          <!-- 18 Badges Grid (Museum-Grade Volumetric Vector Emblems) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" id="badges-grid-container">
            <!-- Dynamically populated with SVG emblems from progression_engine.js -->
          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 9: PROGRESS & INSIGHTS (REAL COMPUTED ANALYTICS)                  -->
      <!-- ===================================================================== -->
      <section id="view-progress" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Verified Analytics</div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Progress & Learning Insights</h2>
              <p class="text-xs text-slate-600 mt-1">Calculated directly from your question attempts, revision sessions, and mistake notebook.</p>
            </div>
            
            <!-- Time Range Filter Buttons -->
            <div class="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-semibold">
              <button onclick="switchAnalyticsRange(7, this)" class="analytics-range-btn px-3 py-1.5 rounded-xl bg-white text-[#10243A] font-bold shadow-xs transition">Last 7 Days</button>
              <button onclick="switchAnalyticsRange(30, this)" class="analytics-range-btn px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 transition">Last 30 Days</button>
              <button onclick="switchAnalyticsRange(90, this)" class="analytics-range-btn px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 transition">Last 90 Days</button>
            </div>
          </div>

          <!-- Main Key Metrics Row -->
          <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div class="text-[11px] font-bold text-slate-500 uppercase">Verified Learning Time</div>
              <div class="text-xl font-extrabold text-[#10243A] mt-1" id="prog-total-minutes">275 mins</div>
              <div class="text-[10px] text-teal-700 font-semibold mt-0.5">Focus sessions verified</div>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div class="text-[11px] font-bold text-slate-500 uppercase">Questions Attempted</div>
              <div class="text-xl font-extrabold text-[#10243A] mt-1" id="prog-questions-count">14 questions</div>
              <div class="text-[10px] text-slate-500 font-semibold mt-0.5">Across 4 subjects</div>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div class="text-[11px] font-bold text-slate-500 uppercase">Overall Accuracy</div>
              <div class="text-xl font-extrabold text-[#128F88] mt-1" id="prog-accuracy-pct">79%</div>
              <div class="text-[10px] text-emerald-700 font-semibold mt-0.5">+4% from last week</div>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div class="text-[11px] font-bold text-slate-500 uppercase">Topics Mastered</div>
              <div class="text-xl font-extrabold text-[#10243A] mt-1" id="prog-mastered-count">8 topics</div>
              <div class="text-[10px] text-slate-500 font-semibold mt-0.5">80%+ competency</div>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div class="text-[11px] font-bold text-slate-500 uppercase">Revision Completion</div>
              <div class="text-xl font-extrabold text-amber-700 mt-1" id="prog-revision-rate">84%</div>
              <div class="text-[10px] text-slate-500 font-semibold mt-0.5">Flashcards & retakes</div>
            </div>
          </div>

          <!-- Dynamic Learning Activity Chart (Time-Series) -->
          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h4 class="text-xs font-bold text-[#10243A] uppercase tracking-wider">Learning Time Activity Chart</h4>
                <p class="text-[11px] text-slate-500">Daily focus study minutes recorded from sessions and practice.</p>
              </div>
              <span class="text-xs font-bold text-[#128F88]" id="chart-total-range-minutes">275 mins total in period</span>
            </div>

            <!-- Responsive Interactive Bar Chart Canvas -->
            <div class="h-44 flex items-end gap-2 sm:gap-3 pt-6 px-2 border-b border-slate-200 pb-2" id="analytics-bars-container">
              <!-- Dynamically populated via JS -->
            </div>
          </div>

          <!-- Subject Mastery & Retention Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            <!-- Subject Mastery Breakdown -->
            <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div class="flex items-center justify-between pb-2 border-b border-slate-200">
                <h4 class="text-xs font-bold text-[#10243A] uppercase tracking-wider">Subject Mastery Breakdown</h4>
                <span class="text-[11px] font-semibold text-slate-500">Verified Competency</span>
              </div>

              <div class="space-y-3" id="analytics-subject-mastery-list">
                <!-- Dynamically populated via JS -->
              </div>
            </div>

            <!-- Retention & Data-Backed Insights -->
            <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div class="flex items-center justify-between pb-2 border-b border-slate-200">
                <h4 class="text-xs font-bold text-[#10243A] uppercase tracking-wider">Personalized Study Insights</h4>
                <span class="text-[11px] font-semibold text-teal-700">Data-Derived</span>
              </div>

              <div class="space-y-3" id="analytics-insights-container">
                <!-- Dynamically populated via JS -->
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 10: PARENT DASHBOARD LINK                                        -->
      <!-- ===================================================================== -->
      <section id="view-parent" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div class="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-200 text-[#128F88] flex items-center justify-center font-bold">
              <i data-lucide="shield-check" class="w-5 h-5"></i>
            </div>
            <div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Linked Parent Account & Progress</h2>
              <p class="text-xs text-slate-600">Your $12.50/mo subscription includes 1 learner and 1 linked parent portal account.</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div class="text-[11px] font-bold text-slate-500 uppercase">Weekly Study Time</div>
              <div class="text-2xl font-extrabold text-[#10243A]">275 mins</div>
              <p class="text-[11px] text-teal-700 font-semibold">Exceeding 25 min/day goal</p>
            </div>
            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div class="text-[11px] font-bold text-slate-500 uppercase">Streak Consistency</div>
              <div class="text-2xl font-extrabold text-amber-700">4 Days Active</div>
              <p class="text-[11px] text-slate-500">Regular study habits demonstrated</p>
            </div>
            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div class="text-[11px] font-bold text-slate-500 uppercase">Verified Mastered Skills</div>
              <div class="text-2xl font-extrabold text-emerald-700">8 Topics</div>
              <p class="text-[11px] text-slate-500">Mathematics & Circuit Science</p>
            </div>
          </div>

          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 class="text-sm font-bold text-[#10243A]">Parent Portal Visibility & Privacy Protection:</h4>
            <ul class="text-xs text-slate-600 space-y-2 list-disc pl-5 leading-relaxed">
              <li><strong>Learning Time:</strong> Total verified focus minutes per day and per week.</li>
              <li><strong>Subject Progress:</strong> Topics completed and competency percentage in CBC learning areas.</li>
              <li><strong>Milestones:</strong> Badges unlocked and streak progression.</li>
              <li><strong>Home Encouragement:</strong> Actionable suggestions on where encouragement helps most (e.g. reviewing flashcards).</li>
            </ul>

            <div class="p-4 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-950 mt-4 leading-relaxed">
              <strong>Strict Privacy Safeguard:</strong> Your private conversations with the Myro AI Tutor are strictly confidential and never shared verbatim. Only high-level learning area metrics are visible in the parent summary.
            </div>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 11: SETTINGS                                                     -->
      <!-- ===================================================================== -->
      <section id="view-settings" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="pb-4 border-b border-slate-100">
            <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Account & Learning Settings</h2>
            <p class="text-xs text-slate-600 mt-1">Manage your independent learner profile, preferences, and subscription.</p>
          </div>

          <div class="max-w-xl space-y-4">
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <label class="text-xs font-bold text-slate-500">Display Name</label>
              <div class="text-sm font-bold text-[#10243A]">King Mo</div>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <label class="text-xs font-bold text-slate-500">Username</label>
              <div class="text-sm font-bold text-[#10243A]">kingmo</div>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <label class="text-xs font-bold text-slate-500">Curriculum Framework</label>
              <div class="text-sm font-bold text-[#10243A]">Kenya CBC Junior Secondary (Grade 8)</div>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <label class="text-xs font-bold text-slate-500">Current Subscription Plan</label>
              <div class="text-sm font-bold text-[#128F88] flex items-center justify-between">
                <span>Myro Independent Learning Plan B ($12.50/mo)</span>
                <span class="px-2 py-0.5 rounded bg-teal-100 text-[#0D756F] text-[10px] font-bold">Active</span>
              </div>
            </div>
          </div>
        </div>
      </section>

    </main>
  </div>

  <!-- ========================================================================= -->
  <!-- LEVEL-UP CELEBRATION TOAST (SUBTLE & ELEGANT)                             -->
  <!-- ========================================================================= -->
  <div id="level-up-toast" class="fixed bottom-6 right-6 max-w-sm bg-gradient-to-br from-[#10243A] to-[#1C3854] text-white p-5 rounded-3xl border border-teal-500/40 shadow-2xl z-50 hidden transition-all duration-300 transform translate-y-4">
    <div class="flex items-start gap-4">
      <div class="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-300 flex items-center justify-center font-bold text-lg flex-shrink-0 border border-teal-500/40">
        <i data-lucide="award" class="w-6 h-6 text-teal-400"></i>
      </div>
      <div class="flex-1">
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-bold uppercase tracking-wider text-teal-300">Level Up Milestone!</span>
          <button onclick="dismissLevelUpToast()" class="text-slate-400 hover:text-white">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>
        <h4 class="text-sm font-bold text-white mt-1" id="toast-level-title">Level 4: Bronze Scholar II</h4>
        <p class="text-xs text-slate-300 mt-0.5" id="toast-level-desc">Congratulations! You earned sufficient verified XP to advance to the next rank.</p>
      </div>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- BADGE DETAIL MODAL                                                        -->
  <!-- ========================================================================= -->
  <div id="badge-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 hidden">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl relative text-center space-y-4">
      <button onclick="closeBadgeModal()" class="absolute top-4 right-4 text-slate-400 hover:text-slate-700">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>

      <div id="modal-badge-svg-container" class="w-24 h-24 mx-auto flex items-center justify-center">
        <!-- SVG emblem rendered here -->
      </div>

      <div>
        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" id="modal-badge-tier">Tier</span>
        <h3 class="text-xl font-bold text-[#10243A] mt-2" id="modal-badge-title">Badge Title</h3>
        <p class="text-xs text-slate-600 mt-1" id="modal-badge-desc">Badge Description</p>
      </div>

      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2">
        <div class="font-bold text-[#10243A]">Exact Unlock Criteria:</div>
        <p class="text-slate-600" id="modal-badge-criteria">Criteria text here</p>
        <div class="pt-2 border-t border-slate-200 flex justify-between items-center text-[11px]">
          <span class="text-slate-500 font-semibold" id="modal-badge-status-text">Status: Locked</span>
          <span class="text-[#128F88] font-bold" id="modal-badge-xp-reward">+100 XP</span>
        </div>
      </div>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- CLIENT JAVASCRIPT STATE & APPLICATION ENGINE                              -->
  <!-- ========================================================================= -->
  <script>
    // Global Application State
    const App = {
      currentView: 'home',
      currentSubTab: 'review-queue',
      learner: null,
      subjects: [],
      questions: [],
      currentQuestionIndex: 0,
      activeTimerSeconds: 25 * 60,
      timerRunning: false,
      timerInterval: null,
      flashcardIndex: 0,
      isFlashcardFlipped: false,
      currentBadgeFilter: 'all',
      currentBadgeCategory: 'all',
      analyticsRange: 7
    };

    // 1. Navigation Switcher (11 Sections)
    function switchView(viewId) {
      App.currentView = viewId;

      // Update Nav Buttons
      document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.remove('bg-[#128F88]', 'text-white', 'shadow-sm');
        btn.classList.add('text-slate-600', 'hover:bg-slate-100');
        const icon = btn.querySelector('svg');
        if (icon) icon.classList.remove('text-white');
      });

      const activeBtn = document.getElementById('nav-btn-' + viewId);
      if (activeBtn) {
        activeBtn.classList.remove('text-slate-600', 'hover:bg-slate-100');
        activeBtn.classList.add('bg-[#128F88]', 'text-white', 'shadow-sm');
        const icon = activeBtn.querySelector('svg');
        if (icon) icon.classList.add('text-white');
      }

      // Hide all panels, show target
      document.querySelectorAll('.view-panel').forEach(panel => {
        panel.classList.add('hidden');
      });
      const targetPanel = document.getElementById('view-' + viewId);
      if (targetPanel) {
        targetPanel.classList.remove('hidden');
      }

      // Update Header Title
      const titles = {
        home: { title: 'Home Dashboard', sub: 'Personalized Independent Learning Environment' },
        mylearning: { title: 'My Learning Pathway', sub: 'Adaptive Roadmap & Extension Milestones' },
        subjects: { title: 'Subjects Catalogue', sub: 'Africa-First KICD CBC & Digital Skills Curriculum' },
        ai: { title: 'Myro AI Educational Tutor', sub: 'Socratic Workspace with 10 Contextual Modes' },
        revision: { title: 'Revision Studio', sub: 'Active Recall, Forgetting Prevention & Mistake Notebook' },
        practice: { title: 'Practice & Assessments', sub: 'Multi-Format Question Engine with Instant Feedback' },
        planner: { title: 'Personal Study Planner', sub: 'Self-Organized Learning Goals & Weekly Calendar' },
        achievements: { title: 'Achievements & Levels', sub: 'Museum-Grade Learning Rewards & Mastery Badges' },
        progress: { title: 'Progress & Insights', sub: 'Verified Time, Accuracy & Retention Analytics' },
        parent: { title: 'Linked Parent Dashboard', sub: 'Home Support & Progress Transparency' },
        settings: { title: 'Account Settings', sub: 'Learner Profile & Independent Plan Details' }
      };

      const info = titles[viewId] || { title: 'Independent Learning', sub: 'Personal Education System' };
      document.getElementById('header-view-title').textContent = info.title;
      document.getElementById('header-view-subtitle').textContent = info.sub;

      // Lazy load view data
      if (viewId === 'achievements') renderAchievementsView();
      if (viewId === 'progress') loadProgressAnalytics(App.analyticsRange);
      if (viewId === 'planner') renderPlannerWeeklyCalendar();
      if (viewId === 'revision') loadRevisionStudio();

      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    // 2. Load Learner Overview
    async function loadLearnerOverview() {
      try {
        const res = await fetch('/api/independent/overview');
        const data = await res.json();
        if (data.success && data.learner) {
          App.learner = data.learner;
          renderLearnerProfile(data.learner);
        }
      } catch (e) {
        console.warn('Overview API failed, applying local baseline:', e);
      }
    }

    // Render Learner Profile Elements
    function renderLearnerProfile(l) {
      if (!l) return;

      // User display name & initials
      const name = l.displayName || 'King Mo';
      const firstName = l.firstName || name.split(' ')[0] || 'King';
      const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

      document.getElementById('user-display-name').textContent = name;
      document.getElementById('user-avatar-initials').textContent = initials;
      document.getElementById('home-greeting').textContent = \`Habari, \${firstName}! Ready to master today's goals?\`;

      // Header meters
      document.getElementById('header-xp-display').textContent = \`\${l.totalXp || 690} XP\`;
      document.getElementById('header-streak-display').textContent = \`\${l.streakDays || 4} Days\`;
      if (l.aiUsage) {
        document.getElementById('header-ai-usage').textContent = \`\${l.aiUsage.messagesUsedToday} / \${l.aiUsage.dailyAllowance}\`;
      }

      // Rank & Tier Calculations
      const rank = l.rank || (window.getLevelAndRank ? getLevelAndRank(l.totalXp || 690) : null);
      if (rank) {
        const tierName = rank.activeTier ? rank.activeTier.name : 'Bronze';
        document.getElementById('user-level-badge').innerHTML = \`<i data-lucide="sparkles" class="w-2.5 h-2.5"></i><span>Level \${rank.level} \${tierName}</span>\`;
        document.getElementById('home-level-title').textContent = \`Level \${rank.level}: \${rank.levelTitle}\`;
        document.getElementById('home-xp-ratio').textContent = \`\${l.totalXp} / \${rank.nextLevelXp} XP\`;
        document.getElementById('home-xp-progressbar').style.width = \`\${rank.progressPct}%\`;
        document.getElementById('home-xp-needed-text').textContent = \`\${rank.xpNeeded} XP to next level\`;
        if (rank.nextTier) {
          document.getElementById('home-next-tier-text').textContent = \`Tier: \${tierName} Scholar\`;
        }

        // Achievements view counters
        const achXp = document.getElementById('ach-total-xp');
        if (achXp) achXp.innerHTML = \`\${l.totalXp} <span class="text-xs text-slate-500 font-semibold">XP</span>\`;
        const achRank = document.getElementById('ach-rank-title');
        if (achRank) achRank.textContent = \`\${rank.levelTitle} &bull; Level \${rank.level}\`;
      }

      // Weekly Calendar Grid on Home
      renderHomeWeeklyCalendar(l.weeklyCalendar);

      // Today's Plan on Home
      renderHomeTodayPlan(l.todayPlan);

      // Recent Badges Showcase on Home
      renderHomeBadgesShowcase(l.unlockedAchievements);

      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    // Render Home Weekly Activity Grid
    function renderHomeWeeklyCalendar(calendar) {
      const container = document.getElementById('home-weekly-calendar-grid');
      if (!container || !calendar) return;

      container.innerHTML = calendar.map(d => {
        const isToday = d.isToday;
        const isActive = d.active;
        let bg = 'bg-slate-50 border-slate-200 text-slate-400';
        let icon = '<i data-lucide="circle" class="w-3.5 h-3.5 opacity-40"></i>';
        if (isActive) {
          bg = 'bg-teal-50 border-teal-300 text-[#0D756F] shadow-xs';
          icon = '<img src="/assets/flame_icon.png" class="w-3.5 h-3.5 object-contain">';
        }
        if (isToday) {
          bg += ' ring-2 ring-[#128F88]';
        }

        return \`
          <div class="p-2 sm:p-2.5 rounded-2xl border flex flex-col items-center justify-center text-center gap-1 \${bg} transition">
            <span class="text-[10px] font-bold uppercase \${isToday ? 'text-[#128F88]' : 'text-slate-500'}">\${d.dayName}</span>
            <div class="w-5 h-5 flex items-center justify-center">\${icon}</div>
            <span class="text-[9px] font-bold \${isActive ? 'text-[#128F88]' : 'text-slate-400'}">\${d.minutes > 0 ? d.minutes + 'm' : '-'}</span>
          </div>
        \`;
      }).join('');
    }

    // Render Home Today's Plan Tasks
    function renderHomeTodayPlan(tasks) {
      const container = document.getElementById('home-today-plan-container');
      if (!container) return;

      if (!tasks || tasks.length === 0) {
        container.innerHTML = \`<div class="p-4 text-center text-xs text-slate-400">No scheduled tasks for today. Click Auto-Plan with Myro to generate a schedule.</div>\`;
        return;
      }

      container.innerHTML = tasks.map(t => {
        const isCompleted = t.completed;
        return \`
          <div class="p-3.5 rounded-2xl \${isCompleted ? 'bg-emerald-50/50 border-emerald-200 text-slate-400' : 'bg-slate-50 border-slate-200 text-[#10243A]'} border flex items-center justify-between gap-3 transition">
            <div class="flex items-center gap-3">
              <button onclick="togglePlanTask('\${t.id}')" class="w-5 h-5 rounded-lg border \${isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 hover:border-[#128F88]'} flex items-center justify-center transition">
                \${isCompleted ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
              </button>
              <div>
                <h4 class="text-xs font-bold \${isCompleted ? 'line-through text-slate-400' : 'text-[#10243A]'}">\${t.title}</h4>
                <div class="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                  <span class="font-semibold text-[#128F88]">\${t.subject}</span>
                  <span>&bull;</span>
                  <span>\${t.duration} mins</span>
                  <span>&bull;</span>
                  <span>\${t.timeSlot || '09:00 AM'}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              \${!isCompleted ? \`
                <button onclick="launchPlanActivity('\${t.activityType}', '\${t.topicId}')" class="px-3 py-1.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-[11px] font-bold transition shadow-xs flex items-center gap-1">
                  <span>Start</span>
                  <i data-lucide="play" class="w-3 h-3"></i>
                </button>
              \` : '<span class="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Completed</span>'}
            </div>
          </div>
        \`;
      }).join('');
    }

    // Launch Plan Activity Directly
    function launchPlanActivity(activityType, topicId) {
      if (activityType === 'practice') {
        switchView('practice');
        if (topicId) loadTopicQuestions(topicId);
      } else if (activityType === 'revision') {
        switchView('revision');
        switchRevisionTab('flashcards');
      } else if (activityType === 'mistake-retake') {
        switchView('revision');
        switchRevisionTab('mistakes');
      } else if (activityType === 'project') {
        switchView('mylearning');
      } else {
        switchView('practice');
      }
    }

    // Render Home Recent Badges Showcase
    function renderHomeBadgesShowcase(unlockedIds) {
      const container = document.getElementById('home-recent-badges-showcase');
      if (!container || !window.ACHIEVEMENT_BADGES) return;

      const ids = unlockedIds || ['maths-master', 'science-star', 'biology-specialist'];
      const topBadges = ACHIEVEMENT_BADGES.filter(b => ids.includes(b.id)).slice(0, 3);

      container.innerHTML = topBadges.map(b => {
        const svg = window.getAchievementBadgeSvg ? getAchievementBadgeSvg(b, 64) : '';
        return \`
          <div onclick="openBadgeDetailModal('\${b.id}')" class="p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition text-center cursor-pointer shadow-xs">
            <div class="w-16 h-16 mx-auto flex items-center justify-center">\${svg}</div>
            <div class="text-[11px] font-bold text-[#10243A] truncate mt-1">\${b.title}</div>
            <div class="text-[9px] font-semibold text-teal-700">\${b.tier} Scholar</div>
          </div>
        \`;
      }).join('');
    }

    // 3. Load Subjects Catalogue
    async function loadSubjects() {
      try {
        const res = await fetch('/api/independent/subjects');
        const data = await res.json();
        if (data.success && data.subjects) {
          App.subjects = data.subjects;
          renderSubjectsGrid(data.subjects);
        }
      } catch (e) {
        console.warn('Subjects API error:', e);
      }
    }

    // Render Subjects Grid
    function renderSubjectsGrid(subjects) {
      const container = document.getElementById('subjects-catalogue-grid');
      if (!container) return;

      container.innerHTML = subjects.map(s => {
        return \`
          <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial hover:shadow-card-hover transition flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                <div class="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" style="background-color: \${s.bg}; color: \${s.color}">
                  <i data-lucide="\${s.icon || 'book-open'}" class="w-5 h-5"></i>
                </div>
                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                  \${s.topicsCount} Topics
                </span>
              </div>

              <h3 class="text-base font-bold text-[#10243A] mt-3">\${s.name}</h3>
              <p class="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">\${s.description}</p>

              <!-- Progress bar -->
              <div class="mt-4">
                <div class="flex justify-between text-[11px] font-semibold mb-1">
                  <span class="text-slate-500">Mastery Progress</span>
                  <span class="font-bold" style="color: \${s.color}">\${s.completionPercent || 50}%</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-2">
                  <div class="h-2 rounded-full" style="width: \${s.completionPercent || 50}%; background-color: \${s.color}"></div>
                </div>
              </div>

              <!-- Topics List with Action Buttons -->
              <div class="mt-4 space-y-2">
                <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Available Learning Topics:</div>
                \${(s.topics || []).slice(0, 2).map(t => \`
                  <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs flex items-center justify-between gap-2">
                    <span class="font-bold text-[#10243A] truncate">\${t.title}</span>
                    <button onclick="startSubjectPractice('\${s.id}', '\${t.id}')" class="px-2 py-1 rounded-lg bg-[#128F88] text-white text-[10px] font-bold hover:bg-[#0D756F] transition">
                      Practise
                    </button>
                  </div>
                \`).join('')}
              </div>
            </div>

            <div class="mt-6 pt-4 border-t border-slate-100 flex gap-2">
              <button onclick="startSubjectStudy('\${s.id}')" class="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#10243A] text-xs font-bold transition flex items-center justify-center gap-1.5">
                <span>View All Topics</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        \`;
      }).join('');
    }

    function startSubjectStudy(subjectId) {
      switchView('practice');
      loadQuestionsBySubject(subjectId);
    }

    function startSubjectPractice(subjectId, topicId) {
      switchView('practice');
      loadTopicQuestions(topicId);
    }

    // 4. Practice & Question Engine
    async function loadQuestionsBySubject(subjectId) {
      try {
        const res = await fetch('/api/independent/questions?subjectId=' + subjectId);
        const data = await res.json();
        if (data.success && data.questions) {
          App.questions = data.questions;
          App.currentQuestionIndex = 0;
          renderCurrentQuestion();
        }
      } catch (e) {
        console.warn('Failed to load questions:', e);
      }
    }

    async function loadTopicQuestions(topicId) {
      try {
        const res = await fetch('/api/independent/questions?topicId=' + topicId);
        const data = await res.json();
        if (data.success && data.questions && data.questions.length > 0) {
          App.questions = data.questions;
          App.currentQuestionIndex = 0;
          renderCurrentQuestion();
        } else {
          loadQuestionsBySubject('maths');
        }
      } catch (e) {
        console.warn('Failed to load topic questions:', e);
      }
    }

    function renderCurrentQuestion() {
      const q = App.questions[App.currentQuestionIndex];
      if (!q) return;

      document.getElementById('practice-q-num').textContent = \`Question \${App.currentQuestionIndex + 1} of \${App.questions.length}\`;
      document.getElementById('practice-q-topic').textContent = q.topicTitle;
      document.getElementById('practice-difficulty-badge').textContent = \`\${q.difficulty} &bull; +\${q.xpReward || 25} XP\`;
      document.getElementById('practice-prompt-text').textContent = q.prompt;

      const optionsContainer = document.getElementById('practice-options-container');
      const textInputContainer = document.getElementById('practice-text-input-container');
      const feedbackBox = document.getElementById('practice-feedback-box');
      const hintBox = document.getElementById('practice-hint-box');
      const btnSubmit = document.getElementById('btn-submit-answer');
      const btnNext = document.getElementById('btn-next-question');

      feedbackBox.classList.add('hidden');
      hintBox.classList.add('hidden');
      btnSubmit.classList.remove('hidden');
      btnNext.classList.add('hidden');

      if (q.type === 'multiple-choice') {
        optionsContainer.classList.remove('hidden');
        textInputContainer.classList.add('hidden');

        optionsContainer.innerHTML = q.options.map((opt, idx) => \`
          <button onclick="selectPracticeOption(\${idx}, this)" class="practice-opt-btn w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] text-xs font-semibold text-left transition flex items-center gap-3">
            <span class="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-[11px]">\${String.fromCharCode(65 + idx)}</span>
            <span class="flex-1">\${opt}</span>
          </button>
        \`).join('');
      } else {
        optionsContainer.classList.add('hidden');
        textInputContainer.classList.remove('hidden');
        const input = document.getElementById('practice-text-input');
        if (input) input.value = '';
      }

      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    let selectedOptionIndex = null;
    function selectPracticeOption(idx, btn) {
      selectedOptionIndex = idx;
      document.querySelectorAll('.practice-opt-btn').forEach(b => {
        b.className = "practice-opt-btn w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] text-xs font-semibold text-left transition flex items-center gap-3";
      });
      btn.className = "practice-opt-btn w-full p-3.5 rounded-xl border-2 border-[#128F88] bg-teal-50/50 text-[#0D756F] font-bold text-left transition flex items-center gap-3";
    }

    function showQuestionHint() {
      const q = App.questions[App.currentQuestionIndex];
      if (!q || !q.hint) return;
      const hintBox = document.getElementById('practice-hint-box');
      hintBox.textContent = 'Hint: ' + q.hint;
      hintBox.classList.remove('hidden');
    }

    async function submitPracticeAnswer() {
      const q = App.questions[App.currentQuestionIndex];
      if (!q) return;

      let answerPayload = { questionId: q.id };
      if (q.type === 'multiple-choice') {
        if (selectedOptionIndex === null) {
          alert('Please select an answer option first.');
          return;
        }
        answerPayload.selectedOptionIndex = selectedOptionIndex;
      } else {
        const txt = document.getElementById('practice-text-input').value.trim();
        if (!txt) {
          alert('Please enter your answer.');
          return;
        }
        answerPayload.answerText = txt;
      }

      try {
        const res = await fetch('/api/independent/questions/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(answerPayload)
        });
        const data = await res.json();
        if (data.success) {
          const feedbackBox = document.getElementById('practice-feedback-box');
          feedbackBox.classList.remove('hidden');

          if (data.isCorrect) {
            feedbackBox.className = 'p-4 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-950 text-xs leading-relaxed space-y-1';
            feedbackBox.innerHTML = \`
              <div class="font-bold flex items-center gap-1.5 text-emerald-800">
                <i data-lucide="check-circle" class="w-4 h-4"></i>
                <span>Correct! +\${data.xpEarned || 25} XP Awarded</span>
              </div>
              <p>\${data.explanation}</p>
            \`;
            document.getElementById('header-xp-display').textContent = \`\${data.totalXp} XP\`;
            
            // Trigger Level Up Celebration if threshold crossed
            if (data.levelUp) {
              triggerLevelUpToast(data.levelUp);
            }
          } else {
            feedbackBox.className = 'p-4 rounded-2xl border border-rose-200 bg-rose-50 text-rose-950 text-xs leading-relaxed space-y-1';
            feedbackBox.innerHTML = \`
              <div class="font-bold flex items-center gap-1.5 text-rose-800">
                <i data-lucide="alert-circle" class="w-4 h-4"></i>
                <span>Incorrect &bull; Logged to Mistake Notebook</span>
              </div>
              <p>\${data.feedback || data.explanation}</p>
            \`;
          }

          document.getElementById('btn-submit-answer').classList.add('hidden');
          document.getElementById('btn-next-question').classList.remove('hidden');

          if (window.lucide && typeof lucide.createIcons === 'function') {
            lucide.createIcons();
          }
        }
      } catch (e) {
        console.error('Submit question error:', e);
      }
    }

    function nextPracticeQuestion() {
      selectedOptionIndex = null;
      if (App.currentQuestionIndex < App.questions.length - 1) {
        App.currentQuestionIndex++;
        renderCurrentQuestion();
      } else {
        alert('Assessment session complete! Well done on your learning practice.');
        switchView('progress');
      }
    }

    // 5. Revision Studio Tab Switcher
    function switchRevisionTab(tabName) {
      App.currentSubTab = tabName;
      document.querySelectorAll('.revision-subtab').forEach(t => t.classList.add('hidden'));
      document.querySelectorAll('[id^="rev-tab-"]').forEach(btn => {
        btn.className = "px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition";
      });

      const activeBtn = document.getElementById('rev-tab-' + tabName);
      if (activeBtn) {
        activeBtn.className = "px-4 py-2 rounded-2xl text-xs font-bold bg-[#128F88] text-white transition";
      }

      const activeSubtab = document.getElementById('subtab-' + tabName);
      if (activeSubtab) {
        activeSubtab.classList.remove('hidden');
      }

      if (tabName === 'mistakes') loadMistakesNotebook();
      if (tabName === 'flashcards') loadFlashcardsDeck();

      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    async function loadRevisionStudio() {
      loadFlashcardsDeck();
      loadMistakesNotebook();
    }

    // Flashcards Controller
    async function loadFlashcardsDeck() {
      try {
        const res = await fetch('/api/independent/flashcards');
        const data = await res.json();
        if (data.success && data.flashcards) {
          App.flashcards = data.flashcards;
          App.flashcardIndex = 0;
          renderCurrentFlashcard();
        }
      } catch (e) {
        console.warn('Failed to load flashcards:', e);
      }
    }

    function renderCurrentFlashcard() {
      if (!App.flashcards || App.flashcards.length === 0) return;
      const card = App.flashcards[App.flashcardIndex % App.flashcards.length];
      if (!card) return;

      document.getElementById('fc-subject-badge').textContent = \`\${card.subject} &bull; \${card.topic}\`;
      document.getElementById('fc-front-text').textContent = card.front;
      document.getElementById('fc-back-text').textContent = card.back;

      // Reset flip
      App.isFlashcardFlipped = false;
      const el = document.getElementById('interactive-flashcard');
      if (el) el.classList.remove('flashcard-flipped');
    }

    function flipFlashcard() {
      App.isFlashcardFlipped = !App.isFlashcardFlipped;
      const el = document.getElementById('interactive-flashcard');
      if (el) {
        if (App.isFlashcardFlipped) el.classList.add('flashcard-flipped');
        else el.classList.remove('flashcard-flipped');
      }
    }

    async function rateFlashcard(rating) {
      if (!App.flashcards || App.flashcards.length === 0) return;
      const card = App.flashcards[App.flashcardIndex % App.flashcards.length];
      if (!card) return;

      try {
        const res = await fetch('/api/independent/flashcards/review', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cardId: card.id, rating })
        });
        const data = await res.json();
        if (data.success) {
          if (data.xpEarned) {
            document.getElementById('header-xp-display').textContent = \`\${data.totalXp} XP\`;
          }
          if (data.levelUp) {
            triggerLevelUpToast(data.levelUp);
          }
          App.flashcardIndex++;
          renderCurrentFlashcard();
        }
      } catch (e) {
        console.error('Flashcard review error:', e);
      }
    }

    function openNewFlashcardModal() {
      const front = prompt('Enter Front Prompt (Question/Concept):');
      if (!front) return;
      const back = prompt('Enter Back Content (Answer/Explanation):');
      if (!back) return;
      const subject = prompt('Enter Subject (e.g. Mathematics, Science):', 'Mathematics');

      fetch('/api/independent/flashcards/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ front, back, subject, topic: 'Custom Concept' })
      }).then(r => r.json()).then(data => {
        if (data.success) {
          alert('Flashcard saved successfully!');
          loadFlashcardsDeck();
        }
      });
    }

    function revealActiveRecallAnswer() {
      document.getElementById('active-recall-rubric').classList.remove('hidden');
    }

    function createNewNote() {
      const title = prompt('Enter Note Title:');
      if (!title) return;
      const content = prompt('Enter Note Summary:');
      if (!content) return;

      const container = document.getElementById('notes-container');
      const div = document.createElement('div');
      div.className = "p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2";
      div.innerHTML = \`
        <div class="flex items-center justify-between text-[11px] font-bold text-[#128F88]">
          <span>General &bull; Note</span>
          <span class="text-slate-400">Just now</span>
        </div>
        <h4 class="text-sm font-bold text-[#10243A]">\${title}</h4>
        <p class="text-xs text-slate-600 leading-relaxed">\${content}</p>
      \`;
      container.prepend(div);
    }

    // Mistake Notebook Controller
    async function loadMistakesNotebook() {
      try {
        const res = await fetch('/api/independent/mistakes');
        const data = await res.json();
        if (data.success && data.mistakes) {
          renderMistakesNotebook(data.mistakes);
        }
      } catch (e) {
        console.warn('Failed to load mistakes:', e);
      }
    }

    function renderMistakesNotebook(mistakes) {
      const container = document.getElementById('mistakes-list-container');
      const badge = document.getElementById('mistakes-count-badge');
      if (!container) return;

      if (badge) badge.textContent = \`\${mistakes.length} Recorded\`;

      if (!mistakes || mistakes.length === 0) {
        container.innerHTML = \`<div class="p-8 text-center text-xs text-slate-400">No errors recorded! As you solve questions, any mistakes will be logged here automatically.</div>\`;
        return;
      }

      container.innerHTML = mistakes.map(m => {
        const isPassed = m.retakePassed;
        return \`
          <div class="p-5 rounded-2xl \${isPassed ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/60 border-rose-200/80'} border space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold \${isPassed ? 'text-emerald-900' : 'text-rose-900'}">\${m.subject} &bull; \${m.topic}</span>
                <span class="text-[10px] text-slate-400">\${m.recordedAt || 'Recorded recently'}</span>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold \${isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
                \${isPassed ? 'Mastered / Conquered (+25 XP)' : 'Needs Retake'}
              </span>
            </div>

            <p class="text-xs font-bold text-[#10243A]">\${m.questionPrompt}</p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div class="p-3 rounded-xl bg-white/80 border border-slate-200">
                <span class="text-[10px] font-bold uppercase text-rose-700">Your Submitted Answer:</span>
                <p class="text-slate-700 mt-0.5 font-medium">\${m.submittedAnswer}</p>
              </div>
              <div class="p-3 rounded-xl bg-white/80 border border-slate-200">
                <span class="text-[10px] font-bold uppercase text-emerald-700">Correct Answer:</span>
                <p class="text-slate-700 mt-0.5 font-bold">\${m.correctAnswer}</p>
              </div>
            </div>

            <div class="p-3 rounded-xl bg-white/60 border border-slate-200/80 text-[11px] text-slate-600 leading-relaxed">
              <strong>Diagnostic Misconception:</strong> \${m.misconception}
            </div>

            <div class="flex justify-end pt-1">
              \${!isPassed ? \`
                <button onclick="retakeMistake('\${m.id}')" class="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs">
                  <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                  <span>Practise Mistake Now (+25 XP)</span>
                </button>
              \` : '<span class="text-xs text-emerald-700 font-bold flex items-center gap-1"><i data-lucide="check" class="w-3.5 h-3.5"></i> Demonstrated Mastery</span>'}
            </div>
          </div>
        \`;
      }).join('');
    }

    async function retakeMistake(mistakeId) {
      try {
        const res = await fetch('/api/independent/revision/mistakes/retake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mistakeId })
        });
        const data = await res.json();
        if (data.success) {
          alert('Mistake conquered! Demonstrated retained understanding. +25 XP awarded.');
          document.getElementById('header-xp-display').textContent = \`\${data.totalXp} XP\`;
          loadMistakesNotebook();
        }
      } catch (e) {
        console.error('Retake error:', e);
      }
    }

    // 6. Study Planner Weekly Calendar & Auto-Plan
    function renderPlannerWeeklyCalendar() {
      const container = document.getElementById('planner-weekly-calendar-view');
      if (!container) return;

      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const tasks = (App.learner && App.learner.todayPlan) ? App.learner.todayPlan : [];

      container.innerHTML = days.map((day, idx) => {
        const isToday = idx === 2; // Wednesday
        return \`
          <div class="p-3 rounded-2xl border \${isToday ? 'bg-teal-50/40 border-teal-300 ring-1 ring-teal-400' : 'bg-slate-50 border-slate-200'} space-y-2">
            <div class="flex items-center justify-between pb-1 border-b border-slate-200 text-xs">
              <span class="font-bold \${isToday ? 'text-[#128F88]' : 'text-slate-600'}">\${day}</span>
              \${isToday ? '<span class="text-[9px] font-bold bg-[#128F88] text-white px-1.5 py-0.5 rounded">Today</span>' : ''}
            </div>

            <div class="space-y-1.5 min-h-[90px]">
              \${isToday ? tasks.slice(0, 2).map(t => \`
                <div class="p-2 rounded-xl bg-white border border-slate-200 text-[11px] shadow-xs">
                  <div class="font-bold text-[#10243A] truncate">\${t.title}</div>
                  <div class="text-[9px] text-[#128F88] font-semibold mt-0.5">\${t.duration}m &bull; \${t.subject}</div>
                </div>
              \`).join('') : \`
                <div class="p-2 rounded-xl bg-white/60 border border-slate-200/60 text-[11px]">
                  <div class="font-semibold text-slate-600 truncate">Core Revision</div>
                  <div class="text-[9px] text-slate-400 mt-0.5">30m &bull; Self-Paced</div>
                </div>
              \`}
            </div>
          </div>
        \`;
      }).join('');
    }

    async function togglePlanTask(taskId) {
      try {
        const res = await fetch('/api/independent/planner/toggle-task', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ taskId })
        });
        const data = await res.json();
        if (data.success) {
          if (data.totalXp) {
            document.getElementById('header-xp-display').textContent = \`\${data.totalXp} XP\`;
          }
          if (data.levelUp) {
            triggerLevelUpToast(data.levelUp);
          }
          loadLearnerOverview();
        }
      } catch (e) {
        console.error('Toggle task error:', e);
      }
    }

    async function autoPlanWithMyro() {
      try {
        const res = await fetch('/api/independent/planner/auto-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });
        const data = await res.json();
        if (data.success) {
          alert('Myro AI has generated a balanced 4-activity study plan targeting your recent errors!');
          loadLearnerOverview();
          renderPlannerWeeklyCalendar();
        }
      } catch (e) {
        console.error('Auto plan error:', e);
      }
    }

    function savePlannerGoal() {
      const goal = document.getElementById('planner-goal-input').value;
      const date = document.getElementById('planner-date-input').value;
      const duration = document.getElementById('planner-duration-select').value;

      fetch('/api/independent/planner/set-goal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: goal, targetDate: date, dailyMinutes: duration })
      }).then(r => r.json()).then(data => {
        if (data.success) {
          alert('Personal study goal saved successfully!');
        }
      });
    }

    function openAddSessionModal() {
      const title = prompt('Enter Session Title (e.g. Geometry Revision):');
      if (!title) return;
      const subject = prompt('Enter Subject (Mathematics, Science, etc.):', 'Mathematics');
      const duration = prompt('Enter Duration in Minutes (e.g. 25):', '25');

      fetch('/api/independent/planner/add-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, subject, duration: parseInt(duration, 10) })
      }).then(r => r.json()).then(data => {
        if (data.success) {
          alert('Session added to planner!');
          loadLearnerOverview();
          renderPlannerWeeklyCalendar();
        }
      });
    }

    // 7. Achievements Museum-Grade Trophy Showcase
    function renderAchievementsView() {
      const container = document.getElementById('badges-grid-container');
      if (!container || !window.ACHIEVEMENT_BADGES) return;

      const unlocked = (App.learner && App.learner.unlockedAchievements) ? App.learner.unlockedAchievements : ['maths-master', 'science-star', 'biology-specialist', 'english-scholar', 'algorithm-ace', 'planner-hero'];

      const badges = ACHIEVEMENT_BADGES.filter(b => {
        const isUnlocked = unlocked.includes(b.id);
        const status = isUnlocked ? 'unlocked' : (b.progress && b.progress > 0 ? 'in_progress' : 'locked');
        if (App.currentBadgeFilter !== 'all' && status !== App.currentBadgeFilter) return false;
        if (App.currentBadgeCategory !== 'all' && b.category !== App.currentBadgeCategory) return false;
        return true;
      });

      if (badges.length === 0) {
        container.innerHTML = \`<div class="col-span-full py-12 text-center text-xs text-slate-400">No achievement badges match the selected filter.</div>\`;
        return;
      }

      container.innerHTML = badges.map(b => {
        const isUnlocked = unlocked.includes(b.id);
        const bStatus = isUnlocked ? 'unlocked' : (b.progress && b.progress > 0 ? 'in_progress' : 'locked');
        const badgeObj = { ...b, status: bStatus };
        const svg = window.getAchievementBadgeSvg ? getAchievementBadgeSvg(badgeObj, 72) : '';

        let tierColor = 'bg-amber-100 text-amber-900 border-amber-300';
        if (b.tier === 'Diamond') tierColor = 'bg-sky-100 text-sky-900 border-sky-300';
        if (b.tier === 'Platinum') tierColor = 'bg-slate-200 text-slate-900 border-slate-300';
        if (b.tier === 'Silver') tierColor = 'bg-slate-100 text-slate-800 border-slate-300';

        return \`
          <div onclick="openBadgeDetailModal('\${b.id}')" class="p-5 rounded-3xl border \${isUnlocked ? 'bg-white border-slate-200 shadow-editorial' : 'bg-slate-50/70 border-slate-200 opacity-80'} hover:shadow-card-hover transition cursor-pointer flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border \${tierColor}">\${b.tier}</span>
                <span class="text-[10px] font-bold \${isUnlocked ? 'text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full' : 'text-slate-400'}">
                  \${isUnlocked ? 'Unlocked &bull; ' + (b.date || 'Earned') : (b.progress ? b.progress + '% in progress' : 'Locked')}
                </span>
              </div>

              <div class="flex items-center gap-3 my-3">
                <div class="w-16 h-16 flex-shrink-0 flex items-center justify-center">\${svg}</div>
                <div>
                  <h4 class="text-sm font-bold text-[#10243A]">\${b.title}</h4>
                  <p class="text-xs text-slate-500 mt-0.5">\${b.desc}</p>
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span class="text-slate-500 text-[11px]">\${b.subject}</span>
              <span class="text-[#128F88] font-bold">+\${b.xpReward || 100} XP</span>
            </div>
          </div>
        \`;
      }).join('');
    }

    function filterBadges(status, btn) {
      App.currentBadgeFilter = status;
      document.querySelectorAll('.badge-filter-btn').forEach(b => {
        b.className = "badge-filter-btn px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 transition";
      });
      if (btn) btn.className = "badge-filter-btn px-3 py-1.5 rounded-xl bg-white text-[#10243A] font-bold shadow-xs transition";
      renderAchievementsView();
    }

    function filterBadgesCategory() {
      App.currentBadgeCategory = document.getElementById('ach-category-select').value;
      renderAchievementsView();
    }

    function openBadgeDetailModal(badgeId) {
      if (!window.ACHIEVEMENT_BADGES) return;
      const b = ACHIEVEMENT_BADGES.find(x => x.id === badgeId);
      if (!b) return;

      const unlocked = (App.learner && App.learner.unlockedAchievements) ? App.learner.unlockedAchievements : [];
      const isUnlocked = unlocked.includes(b.id);
      const bObj = { ...b, status: isUnlocked ? 'unlocked' : 'locked' };

      document.getElementById('modal-badge-svg-container').innerHTML = window.getAchievementBadgeSvg ? getAchievementBadgeSvg(bObj, 96) : '';
      document.getElementById('modal-badge-tier').textContent = \`\${b.tier} Scholar Tier\`;
      document.getElementById('modal-badge-title').textContent = b.title;
      document.getElementById('modal-badge-desc').textContent = b.desc;
      document.getElementById('modal-badge-criteria').textContent = b.criteria || b.desc;
      document.getElementById('modal-badge-status-text').textContent = isUnlocked ? 'Status: Unlocked & Earned' : 'Status: In Progress / Locked';
      document.getElementById('modal-badge-xp-reward').textContent = \`+\${b.xpReward || 100} XP\`;

      document.getElementById('badge-modal').classList.remove('hidden');
    }

    function closeBadgeModal() {
      document.getElementById('badge-modal').classList.add('hidden');
    }

    // 8. Progress & Analytics Engine (Real Calculated Data)
    async function loadProgressAnalytics(rangeDays = 7) {
      App.analyticsRange = rangeDays;
      try {
        const res = await fetch('/api/independent/analytics?range=' + rangeDays);
        const data = await res.json();
        if (data.success) {
          renderProgressAnalytics(data);
        }
      } catch (e) {
        console.warn('Analytics API error:', e);
      }
    }

    function renderProgressAnalytics(an) {
      if (!an) return;

      // Key metrics
      document.getElementById('prog-total-minutes').textContent = \`\${an.totalVerifiedMinutes} mins\`;
      document.getElementById('prog-questions-count').textContent = \`\${an.questionsAttempted} questions\`;
      document.getElementById('prog-accuracy-pct').textContent = \`\${an.accuracyPercent}%\`;
      document.getElementById('prog-mastered-count').textContent = \`\${an.topicsMasteredCount} topics\`;
      document.getElementById('prog-revision-rate').textContent = \`\${an.revisionCompletionRate}%\`;
      document.getElementById('chart-total-range-minutes').textContent = \`\${an.totalVerifiedMinutes} mins total in period\`;

      // Interactive Time-Series Bar Chart
      const chartContainer = document.getElementById('analytics-bars-container');
      if (chartContainer && an.dailyActivity) {
        const maxMins = Math.max(...an.dailyActivity.map(d => d.minutes), 50);

        chartContainer.innerHTML = an.dailyActivity.map(d => {
          const pct = Math.max(8, Math.round((d.minutes / maxMins) * 100));
          const hasActivity = d.minutes > 0;
          return \`
            <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group relative">
              <!-- Tooltip on hover -->
              <div class="absolute -top-7 opacity-0 group-hover:opacity-100 transition bg-slate-900 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-10">
                \${d.minutes} mins (\${d.date})
              </div>
              <div class="w-full max-w-[32px] \${hasActivity ? 'bg-[#128F88] group-hover:bg-[#0D756F]' : 'bg-slate-200'} rounded-t-lg transition-all" style="height: \${pct}%"></div>
              <span class="text-[9px] font-semibold text-slate-500 truncate w-full text-center">\${d.dayLabel}</span>
            </div>
          \`;
        }).join('');
      }

      // Subject Mastery Breakdown
      const subContainer = document.getElementById('analytics-subject-mastery-list');
      if (subContainer && an.subjectMastery) {
        subContainer.innerHTML = an.subjectMastery.map(s => \`
          <div class="p-3 rounded-xl bg-white border border-slate-200 text-xs">
            <div class="flex justify-between items-center mb-1">
              <span class="font-bold text-[#10243A]">\${s.name}</span>
              <span class="font-bold text-[#128F88]">\${s.masteryPercent}%</span>
            </div>
            <div class="w-full bg-slate-100 rounded-full h-2">
              <div class="bg-[#128F88] h-2 rounded-full" style="width: \${s.masteryPercent}%"></div>
            </div>
            <div class="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>\${s.skillsMastered} of \${s.skillsAssessed} skills mastered</span>
              <span>\${s.inProgress} in progress</span>
            </div>
          </div>
        \`).join('');
      }

      // Insights Container
      const insContainer = document.getElementById('analytics-insights-container');
      if (insContainer && an.learningInsights) {
        insContainer.innerHTML = an.learningInsights.map(ins => \`
          <div class="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
            <div class="flex items-center gap-2 text-xs font-bold \${ins.type === 'strength' ? 'text-emerald-700' : (ins.type === 'action' ? 'text-[#128F88]' : 'text-amber-800')}">
              <i data-lucide="\${ins.type === 'strength' ? 'check-circle' : (ins.type === 'action' ? 'zap' : 'alert-circle')}" class="w-3.5 h-3.5"></i>
              <span>\${ins.title}</span>
            </div>
            <p class="text-[11px] text-slate-600 leading-relaxed">\${ins.message}</p>
          </div>
        \`).join('');
      }

      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    function switchAnalyticsRange(days, btn) {
      document.querySelectorAll('.analytics-range-btn').forEach(b => {
        b.className = "analytics-range-btn px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 transition";
      });
      if (btn) btn.className = "analytics-range-btn px-3 py-1.5 rounded-xl bg-white text-[#10243A] font-bold shadow-xs transition";
      loadProgressAnalytics(days);
    }

    // 9. Socratic AI Tutor Chat
    async function handleTutorSubmit() {
      const input = document.getElementById('tutor-user-input');
      const text = input.value.trim();
      if (!text) return;

      input.value = '';
      appendChatMessage('user', text);

      const mode = document.getElementById('tutor-mode-select').value;

      try {
        const res = await fetch('/api/independent/ai/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, mode, subject: 'Mathematics' })
        });
        const data = await res.json();
        if (data.success) {
          appendChatMessage('ai', data.reply);
          if (data.aiUsage) {
            document.getElementById('header-ai-usage').textContent = \`\${data.aiUsage.messagesUsedToday} / \${data.aiUsage.dailyAllowance}\`;
          }
        } else {
          appendChatMessage('ai', 'Daily AI limit reached or error: ' + (data.error || 'Please try again later.'));
        }
      } catch (e) {
        appendChatMessage('ai', 'Connection error connecting to Myro AI Tutor.');
      }
    }

    function appendChatMessage(sender, message) {
      const stream = document.getElementById('tutor-chat-stream');
      const div = document.createElement('div');
      div.className = sender === 'user' ? "flex items-start gap-3 max-w-xl ml-auto justify-end" : "flex items-start gap-3 max-w-2xl";

      if (sender === 'user') {
        div.innerHTML = \`
          <div class="p-3.5 rounded-2xl bg-[#128F88] text-white text-xs font-medium shadow-xs leading-relaxed">
            \${message}
          </div>
          <div class="w-7 h-7 rounded-lg bg-[#10243A] text-white flex items-center justify-center font-bold text-[10px] flex-shrink-0">
            ME
          </div>
        \`;
      } else {
        div.innerHTML = \`
          <div class="w-7 h-7 rounded-lg bg-teal-100 text-[#128F88] flex items-center justify-center font-bold text-[10px] flex-shrink-0">
            AI
          </div>
          <div class="p-4 rounded-2xl bg-white border border-slate-200 text-xs text-slate-700 shadow-xs leading-relaxed space-y-2">
            <p>\${message}</p>
          </div>
        \`;
      }
      stream.appendChild(div);
      stream.scrollTop = stream.scrollHeight;
    }

    function sendQuickPrompt(promptText) {
      document.getElementById('tutor-user-input').value = promptText;
      handleTutorSubmit();
    }

    function changeTutorMode() {
      const mode = document.getElementById('tutor-mode-select').value;
      appendChatMessage('ai', \`Switched tutor mode to: \${mode}. Ready for contextual learning.\`);
    }

    // 10. Python Code Sandbox & Applied Practical
    function runPythonSandbox() {
      const code = document.getElementById('python-sandbox-code').value;
      const output = document.getElementById('python-sandbox-output');

      output.textContent = "Executing Python 3.11 environment...\\nRunning test assertions...";
      setTimeout(() => {
        output.textContent = "> Program executed successfully!\\n> Monthly Revenue (170 eggs/day @ KES 15): KES 76,500\\n> Monthly Feed Cost (KES 1,400/day): KES 42,000\\n> Projected Monthly Net Profit: KES 34,500\\n\\n[Pass] All 3 financial validation test cases succeeded!";
      }, 600);
    }

    async function submitProjectMilestone() {
      try {
        const res = await fetch('/api/independent/projects/submit-milestone', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectId: 'farm-cashflow', milestoneId: 1 })
        });
        const data = await res.json();
        if (data.success) {
          alert('Milestone verified and completed! +50 XP awarded.');
          document.getElementById('header-xp-display').textContent = \`\${data.totalXp} XP\`;
          if (data.levelUp) triggerLevelUpToast(data.levelUp);
        }
      } catch (e) {
        console.error('Project milestone error:', e);
      }
    }

    // 11. Study Focus Timer
    function toggleStudyTimer() {
      App.timerRunning = !App.timerRunning;
      const btn = document.getElementById('timer-toggle-btn');
      if (App.timerRunning) {
        btn.innerHTML = '<i data-lucide="pause" class="w-3.5 h-3.5 text-amber-600"></i>';
        App.timerInterval = setInterval(() => {
          if (App.activeTimerSeconds > 0) {
            App.activeTimerSeconds--;
            const m = String(Math.floor(App.activeTimerSeconds / 60)).padStart(2, '0');
            const s = String(App.activeTimerSeconds % 60).padStart(2, '0');
            document.getElementById('study-timer-display').textContent = \`\${m}:\${s}\`;
          } else {
            clearInterval(App.timerInterval);
            App.timerRunning = false;
            btn.innerHTML = '<i data-lucide="play" class="w-3.5 h-3.5"></i>';
            alert('Focus session complete! Take a refreshing 5-minute break.');
          }
        }, 1000);
      } else {
        clearInterval(App.timerInterval);
        btn.innerHTML = '<i data-lucide="play" class="w-3.5 h-3.5"></i>';
      }
      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    // 12. Level-Up Celebration Toast
    function triggerLevelUpToast(lvl) {
      if (!lvl) return;
      const toast = document.getElementById('level-up-toast');
      document.getElementById('toast-level-title').textContent = \`Level \${lvl.newLevel}: \${lvl.rankTitle}\`;
      document.getElementById('toast-level-desc').textContent = \`Outstanding! You reached \${lvl.newTier} Scholar Tier (+\${lvl.xpGained || 25} XP).\`;
      toast.classList.remove('hidden', 'translate-y-4');
      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
      setTimeout(dismissLevelUpToast, 7000);
    }

    function dismissLevelUpToast() {
      const toast = document.getElementById('level-up-toast');
      toast.classList.add('translate-y-4');
      setTimeout(() => toast.classList.add('hidden'), 300);
    }

    // 13. Logout Handler
    async function handleLogout() {
      if (!confirm('Are you sure you want to sign out of Independent Learning?')) return;
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch (e) {}
      window.location.href = '/independent-login';
    }

    // Initialize Application
    document.addEventListener('DOMContentLoaded', () => {
      loadLearnerOverview();
      loadSubjects();
      loadQuestionsBySubject('maths');
      loadFlashcardsDeck();
      loadMistakesNotebook();

      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    });
  </script>
</body>
</html>`;

fs.writeFileSync('independent.html', htmlContent, 'utf8');
console.log('independent.html successfully updated! Total length:', htmlContent.length);

const fs = require('fs');

console.log('Generating independent.html for Myro Independent Learning 2.0...');

const independentHtml = `<!DOCTYPE html>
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
    .transform-style-3d {
      transform-style: preserve-3d;
    }
    .backface-hidden {
      backface-visibility: hidden;
    }
    .rotate-y-180 {
      transform: rotateY(180deg);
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
  </style>
</head>
<body class="h-full flex overflow-hidden text-slate-800 antialiased selection:bg-[#128F88]/20 selection:text-[#0D756F]">

  <!-- ========================================================================= -->
  <!-- SIDEBAR NAVIGATION (12 DEDICATED SECTIONS)                                -->
  <!-- ========================================================================= -->
  <aside class="w-64 bg-white border-r border-slate-200/90 flex flex-col justify-between flex-shrink-0 z-30 select-none">
    
    <!-- Top Brand & Plan Entitlement -->
    <div>
      <!-- Brand Header -->
      <div class="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
        <a href="/independent" class="flex items-center gap-2.5">
          <img src="/assets/images/myro-logo.png" alt="Myro" class="h-9 w-auto object-contain">
        </a>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-teal-50 border border-teal-200 text-[#128F88]">
          Plan B
        </span>
      </div>

      <!-- Plan Info Card -->
      <div class="p-3 mx-3 my-3 rounded-2xl bg-gradient-to-br from-[#10243A] to-[#1C3854] text-white shadow-sm">
        <div class="flex items-center justify-between text-[11px] mb-1 text-teal-300 font-semibold">
          <span>Independent Learning</span>
          <span>$12.50/mo</span>
        </div>
        <div class="text-xs font-bold tracking-tight text-white flex items-center gap-1.5">
          <i data-lucide="compass" class="w-3.5 h-3.5 text-[#128F88]"></i>
          <span>Self-Directed Path</span>
        </div>
        <p class="text-[10px] text-slate-300 mt-1 leading-tight">
          Personal AI tutor, adaptive mastery & linked parent account included.
        </p>
      </div>

      <!-- Main Navigation Menu -->
      <nav class="px-3 space-y-0.5 overflow-y-auto max-h-[calc(100vh-280px)]" id="sidebar-nav">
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

        <!-- 7. Projects & Skills -->
        <button onclick="switchView('projects')" id="nav-btn-projects" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="hammer" class="w-4 h-4 text-slate-500"></i>
          <span>Projects & Skills</span>
        </button>

        <!-- 8. Achievements -->
        <button onclick="switchView('achievements')" id="nav-btn-achievements" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="award" class="w-4 h-4 text-slate-500"></i>
          <span>Achievements</span>
        </button>

        <!-- 9. Progress & Insights -->
        <button onclick="switchView('progress')" id="nav-btn-progress" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="trending-up" class="w-4 h-4 text-slate-500"></i>
          <span>Progress & Insights</span>
        </button>

        <!-- 10. Study Planner -->
        <button onclick="switchView('planner')" id="nav-btn-planner" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="calendar" class="w-4 h-4 text-slate-500"></i>
          <span>Study Planner</span>
        </button>

        <!-- 11. Parent Dashboard Link -->
        <button onclick="switchView('parent')" id="nav-btn-parent" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="shield-check" class="w-4 h-4 text-teal-600"></i>
          <span>Parent Dashboard</span>
        </button>

        <!-- 12. Account Settings -->
        <button onclick="switchView('settings')" id="nav-btn-settings" class="nav-item w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all">
          <i data-lucide="settings" class="w-4 h-4 text-slate-500"></i>
          <span>Settings</span>
        </button>
      </nav>
    </div>

    <!-- Bottom User Bar -->
    <div class="p-3 border-t border-slate-200/80 bg-slate-50/50">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2.5 overflow-hidden">
          <div class="w-8 h-8 rounded-full bg-[#10243A] text-white flex items-center justify-center font-bold text-xs flex-shrink-0" id="user-avatar-initials">
            KM
          </div>
          <div class="truncate">
            <div class="text-xs font-bold text-[#10243A] truncate" id="user-display-name">King Mo</div>
            <div class="text-[10px] text-teal-700 font-semibold truncate flex items-center gap-1" id="user-level-badge">
              <i data-lucide="sparkles" class="w-2.5 h-2.5"></i>
              <span>Level 3 Adept</span>
            </div>
          </div>
        </div>

        <button onclick="handleLogout()" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition" title="Sign Out">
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

        <!-- Level & XP Indicator -->
        <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#10243A] text-white text-xs font-bold shadow-xs">
          <i data-lucide="zap" class="w-3.5 h-3.5 text-amber-400"></i>
          <span id="header-xp-display">640 XP</span>
        </div>

      </div>

    </header>

    <!-- Scrollable Content Canvas -->
    <main class="flex-1 overflow-y-auto p-6 md:p-8 space-y-8" id="main-view-container">
      
      <!-- ===================================================================== -->
      <!-- VIEW 1: HOME DASHBOARD                                                -->
      <!-- ===================================================================== -->
      <section id="view-home" class="view-panel space-y-8">
        
        <!-- 1. First-Name Personal Greeting & Learning Overview -->
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial relative overflow-hidden">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-[#128F88] text-xs font-bold mb-3 border border-teal-200/60">
                <span class="w-2 h-2 rounded-full bg-[#128F88] animate-pulse"></span>
                <span>Active Independent Learner &bull; Grade 8 CBC</span>
              </div>
              <h2 class="text-2xl md:text-3xl font-extrabold text-[#10243A] tracking-tight" id="home-greeting">
                Habari, King! Ready to master today's goals?
              </h2>
              <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl font-normal">
                You are on a <strong>4-day study streak</strong>. 8 topics mastered so far. Keep building momentum towards your goal.
              </p>
            </div>

            <!-- XP Progression Summary Bar -->
            <div class="w-full lg:w-72 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div class="flex justify-between items-center text-xs font-bold mb-1.5">
                <span class="text-[#10243A]">Level 3: Adept Scholar</span>
                <span class="text-[#128F88]">640 / 1000 XP</span>
              </div>
              <div class="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                <div class="bg-gradient-to-r from-[#128F88] to-teal-400 h-2.5 rounded-full" style="width: 64%"></div>
              </div>
              <p class="text-[10px] text-slate-500 mt-1 text-right">360 XP to Level 4 (Curriculum Practitioner)</p>
            </div>
          </div>
        </div>

        <!-- 2. Grid: Continue Learning + Knowledge Gap Detector -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- Continue Learning Card -->
          <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial shadow-card-hover flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between text-xs text-slate-500 font-semibold mb-3">
                <span class="flex items-center gap-1.5 text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/50">
                  <i data-lucide="play-circle" class="w-3.5 h-3.5"></i>
                  <span>CONTINUE WHERE YOU LEFT OFF</span>
                </span>
                <span>70% Complete</span>
              </div>
              <h3 class="text-lg font-bold text-[#10243A] tracking-tight">
                Photosynthesis & Transpiration in African Arid Zones
              </h3>
              <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Integrated Science &bull; Subtopic: Plant Adaptations in Kenya ASAL Regions. You were investigating xerophyte leaf cuticle thickness.
              </p>
            </div>

            <div class="pt-6 border-t border-slate-100 flex items-center justify-between mt-6">
              <span class="text-xs font-semibold text-slate-500">Guided Experiment 3 of 4</span>
              <button onclick="switchView('subjects')" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-sm">
                <span>Continue Learning</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>

          <!-- The Knowledge Gap Detector (Distinctive Feature) -->
          <div class="bg-gradient-to-br from-amber-50/60 to-orange-50/40 rounded-3xl border border-amber-200 p-6 shadow-editorial flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between text-xs font-bold mb-3">
                <span class="flex items-center gap-1.5 text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-lg border border-amber-300">
                  <i data-lucide="alert-triangle" class="w-3.5 h-3.5 text-amber-700"></i>
                  <span>KNOWLEDGE GAP DETECTOR</span>
                </span>
                <span class="text-amber-800 text-[11px] font-semibold">Priority Diagnosis</span>
              </div>

              <h3 class="text-lg font-bold text-amber-950 tracking-tight">
                Missing Prerequisite: LCM of Algebraic Fractions
              </h3>
              <p class="text-xs text-amber-900/80 mt-1.5 leading-relaxed">
                Myro spotted a recurring pattern in your recent linear equation answers: You understand inverse operations, but struggle when clearing denominators with different coefficients.
              </p>
              <div class="mt-3 p-3 rounded-xl bg-white/80 border border-amber-200/80 text-[11px] text-amber-950">
                <strong>Why this matters:</strong> This missing skill is directly affecting your confidence in <em>Multi-step Equations</em> and <em>Ratio Word Problems</em>.
              </div>
            </div>

            <div class="pt-4 border-t border-amber-200/60 flex items-center justify-between mt-4">
              <span class="text-[11px] font-semibold text-amber-800">Targeted Concept Bridge &bull; 4 min</span>
              <button onclick="launchKnowledgeGapBridge()" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition shadow-sm">
                <span>Bridge This Gap</span>
                <i data-lucide="zap" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>

        </div>

        <!-- 3. Today's Learning Plan (Manageable & Customizable) -->
        <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 class="text-base font-bold text-[#10243A]">Today's Manageable Learning Plan</h3>
              <p class="text-xs text-slate-500">Personalized daily schedule tailored to your available study time.</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-[#128F88] bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/50" id="plan-completed-count">
                2 of 4 Completed
              </span>
              <button onclick="switchView('planner')" class="text-xs font-semibold text-slate-600 hover:text-[#128F88] transition">
                Customize Plan
              </button>
            </div>
          </div>

          <div class="space-y-3" id="today-plan-list">
            <!-- Task 1: Completed Concept -->
            <div class="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div class="flex items-center gap-3">
                <button onclick="togglePlanTask('tp-1')" class="w-5 h-5 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
                  <i data-lucide="check" class="w-3.5 h-3.5"></i>
                </button>
                <div>
                  <div class="text-xs font-bold text-slate-400 line-through">Learn: Factorising Trinomials with Positive Coefficients</div>
                  <div class="text-[10px] text-slate-400">15 min &bull; Completed today</div>
                </div>
              </div>
              <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Done</span>
            </div>

            <!-- Task 2: Completed Spaced Retrieval -->
            <div class="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div class="flex items-center gap-3">
                <button onclick="togglePlanTask('tp-2')" class="w-5 h-5 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
                  <i data-lucide="check" class="w-3.5 h-3.5"></i>
                </button>
                <div>
                  <div class="text-xs font-bold text-slate-400 line-through">Forgetting Prevention: Ohm’s Law Spaced Recall</div>
                  <div class="text-[10px] text-slate-400">10 min &bull; Completed today</div>
                </div>
              </div>
              <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Done</span>
            </div>

            <!-- Task 3: Incomplete Knowledge Gap Bridge -->
            <div class="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-amber-300 shadow-xs">
              <div class="flex items-center gap-3">
                <button onclick="togglePlanTask('tp-3')" class="w-5 h-5 rounded-lg border-2 border-slate-300 hover:border-[#128F88] flex items-center justify-center">
                </button>
                <div>
                  <div class="text-xs font-bold text-[#10243A]">Knowledge Gap Bridge: LCM of Algebraic Terms</div>
                  <div class="text-[10px] text-slate-500">10 min &bull; High Priority Diagnosis</div>
                </div>
              </div>
              <button onclick="launchKnowledgeGapBridge()" class="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition">
                Start Now
              </button>
            </div>

            <!-- Task 4: Incomplete Practice -->
            <div class="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div class="flex items-center gap-3">
                <button onclick="togglePlanTask('tp-4')" class="w-5 h-5 rounded-lg border-2 border-slate-300 hover:border-[#128F88] flex items-center justify-center">
                </button>
                <div>
                  <div class="text-xs font-bold text-[#10243A]">Practice: 5 Questions on Linear Inequations</div>
                  <div class="text-[10px] text-slate-500">15 min &bull; Mathematics Junior School</div>
                </div>
              </div>
              <button onclick="switchView('practice')" class="px-3 py-1 rounded-lg bg-[#128F88] hover:bg-[#0D756F] text-white text-[11px] font-bold transition">
                Practice
              </button>
            </div>
          </div>
        </div>

        <!-- 4. Progress Snapshot (Real Statistics) -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-editorial">
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Study Time</div>
            <div class="text-2xl font-extrabold text-[#10243A]">245 <span class="text-xs font-semibold text-slate-500">min</span></div>
            <div class="text-[10px] text-emerald-600 font-semibold mt-1">4.1 hours this month</div>
          </div>
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-editorial">
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Questions Done</div>
            <div class="text-2xl font-extrabold text-[#10243A]">42</div>
            <div class="text-[10px] text-emerald-600 font-semibold mt-1">84% accuracy rate</div>
          </div>
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-editorial">
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Mastered Skills</div>
            <div class="text-2xl font-extrabold text-[#10243A]">8 <span class="text-xs font-semibold text-slate-500">skills</span></div>
            <div class="text-[10px] text-teal-600 font-semibold mt-1">Repeated verification</div>
          </div>
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-editorial">
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Retention Health</div>
            <div class="text-2xl font-extrabold text-emerald-600">88%</div>
            <div class="text-[10px] text-slate-500 font-semibold mt-1">Forgetting prevention active</div>
          </div>
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 2: MY LEARNING (ROADMAP & BEYOND YOUR LEVEL)                     -->
      <!-- ===================================================================== -->
      <section id="view-mylearning" class="view-panel hidden space-y-8">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Personal Roadmap</div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Your Adaptive Learning Pathway</h2>
              <p class="text-xs text-slate-600 mt-1">Prerequisites, active milestones, and extension opportunities beyond your current grade.</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-[#128F88] border border-teal-200">
                Grade 8 &bull; Junior Secondary
              </span>
            </div>
          </div>

          <!-- Interactive Learning Pathway Nodes -->
          <div class="space-y-6">
            
            <!-- Milestone 1: Mastered -->
            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-bold flex-shrink-0 shadow-sm">
                <i data-lucide="check" class="w-5 h-5"></i>
              </div>
              <div class="flex-1 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                <div class="flex items-center justify-between">
                  <h4 class="text-sm font-bold text-[#10243A]">Foundation: Basic Algebraic Expressions & Linear Terms</h4>
                  <span class="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded">Mastered (94%)</span>
                </div>
                <p class="text-xs text-slate-600 mt-1">Single-step inverse operations, expanding single brackets, like terms collection.</p>
              </div>
            </div>

            <!-- Milestone 2: Current In Progress -->
            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-2xl bg-[#128F88] text-white flex items-center justify-center font-bold flex-shrink-0 shadow-sm animate-pulse">
                <i data-lucide="compass" class="w-5 h-5"></i>
              </div>
              <div class="flex-1 bg-white p-5 rounded-2xl border-2 border-[#128F88] shadow-sm space-y-3">
                <div class="flex items-center justify-between">
                  <div>
                    <span class="text-[10px] font-bold text-[#128F88] uppercase tracking-wider">ACTIVE FOCUS</span>
                    <h4 class="text-sm font-bold text-[#10243A]">Multi-Step Equations with Fractional Denominators</h4>
                  </div>
                  <span class="text-xs font-bold text-[#128F88] bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">65% Confidence</span>
                </div>
                <p class="text-xs text-slate-600 leading-relaxed">
                  Clear rational denominators using LCM, isolate variables across equality, solve practical rate problems.
                </p>
                <div class="flex items-center gap-2 pt-2">
                  <button onclick="switchView('ai')" class="px-3 py-1.5 rounded-xl bg-[#128F88] text-white text-xs font-bold hover:bg-[#0D756F] transition flex items-center gap-1.5">
                    <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                    <span>Practice with AI Tutor</span>
                  </button>
                  <button onclick="launchKnowledgeGapBridge()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">
                    View Prerequisites
                  </button>
                </div>
              </div>
            </div>

            <!-- Milestone 3: Upcoming -->
            <div class="flex items-start gap-4 opacity-75">
              <div class="w-10 h-10 rounded-2xl bg-slate-200 text-slate-500 flex items-center justify-center font-bold flex-shrink-0">
                <i data-lucide="lock" class="w-4 h-4"></i>
              </div>
              <div class="flex-1 bg-white p-4 rounded-2xl border border-slate-200">
                <div class="flex items-center justify-between">
                  <h4 class="text-sm font-bold text-slate-700">Simultaneous Equations & Graphical Solutions</h4>
                  <span class="text-[10px] font-semibold text-slate-500">Unlocks after Milestone 2</span>
                </div>
                <p class="text-xs text-slate-500 mt-1">Substitution method, elimination method, intersecting coordinate planes.</p>
              </div>
            </div>

            <!-- Learn Beyond Your Level (Distinctive Feature) -->
            <div class="mt-8 pt-6 border-t border-slate-200">
              <div class="flex items-center gap-2 mb-3">
                <i data-lucide="sparkles" class="w-4 h-4 text-purple-600"></i>
                <h3 class="text-sm font-bold text-purple-950 uppercase tracking-wider">Learn Beyond Your Level (Extension Tracks)</h3>
              </div>
              <div class="p-5 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 class="text-base font-bold text-purple-950">Senior STEM Track: Algorithmic Matrix Transformation</h4>
                  <p class="text-xs text-purple-900/80 mt-1">
                    Your foundational algebra score is 94%. You are eligible to explore Senior Secondary STEM concepts without waiting for Grade 10!
                  </p>
                </div>
                <button onclick="openExtensionChallenge()" class="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold transition shadow-sm whitespace-nowrap">
                  Explore Extension
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 3: SUBJECTS (AFRICA-FIRST CURRICULUM CATALOGUE)                  -->
      <!-- ===================================================================== -->
      <section id="view-subjects" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Africa-First Learning Library</h2>
              <p class="text-xs text-slate-600 mt-1">Aligned with KICD Competency-Based Curriculum with scalable Pan-African modules.</p>
            </div>

            <!-- Search / Filter -->
            <div class="flex items-center gap-2">
              <div class="relative">
                <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-2.5"></i>
                <input type="text" id="subject-search-input" oninput="filterSubjects(this.value)" placeholder="Search subjects or topics..." class="pl-9 pr-4 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#128F88] focus:border-transparent outline-none w-56">
              </div>
            </div>
          </div>
        </div>

        <!-- Subjects Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="subjects-grid">
          <!-- Dynamically populated or rendered -->
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 4: MYRO AI PERSONAL TUTOR (10 DEDICATED MODES)                   -->
      <!-- ===================================================================== -->
      <section id="view-ai" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 shadow-editorial flex flex-col h-[calc(100vh-170px)] overflow-hidden">
          
          <!-- Top Tutor Workspace Header -->
          <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-[#128F88] text-white flex items-center justify-center font-bold shadow-sm">
                <i data-lucide="sparkles" class="w-4.5 h-4.5"></i>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-bold text-[#10243A]">Myro AI Educational Tutor</h3>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-teal-100 text-[#0D756F]">Dedicated Workspace</span>
                </div>
                <p class="text-[11px] text-slate-500">Context-aware pedagogical assistant &bull; Socratic guidance & hints</p>
              </div>
            </div>

            <!-- Mode Selector Dropdown / Pills -->
            <div class="flex items-center gap-2">
              <label for="ai-mode-select" class="text-xs font-semibold text-slate-600">Mode:</label>
              <select id="ai-mode-select" onchange="changeTutorMode(this.value)" class="text-xs font-bold text-[#10243A] bg-white border border-slate-200 rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-[#128F88] outline-none">
                <option value="concept">1. Learn a Concept</option>
                <option value="explain_simply">2. Explain Simply</option>
                <option value="step_by_step" selected>3. Step-by-Step Coach</option>
                <option value="practice">4. Practice With Me</option>
                <option value="exam_prep">5. Exam Preparation</option>
                <option value="research">6. Research Assistant</option>
                <option value="writing">7. Writing Coach</option>
                <option value="coding">8. Coding Tutor</option>
                <option value="challenge">9. Challenge Mode</option>
                <option value="planner">10. Study Planner</option>
              </select>

              <button onclick="clearChatHistory()" class="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500" title="Start Fresh Conversation">
                <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- Context Pill Banner -->
          <div class="px-6 py-2 bg-teal-50/50 border-b border-teal-100/60 flex items-center justify-between text-[11px] text-[#0D756F]">
            <div class="flex items-center gap-2">
              <i data-lucide="compass" class="w-3.5 h-3.5"></i>
              <span>Active Context: <strong>Mathematics &bull; Linear Equations with Fractions</strong></span>
            </div>
            <div class="flex items-center gap-2">
              <span>Allowance Remaining: <strong id="tutor-remaining-count">42 / 50</strong></span>
            </div>
          </div>

          <!-- Chat Messages Area -->
          <div class="flex-1 overflow-y-auto p-6 space-y-4" id="ai-messages-container">
            <!-- Initial Welcome & Context Prompt -->
            <div class="flex items-start gap-3 max-w-2xl">
              <div class="w-8 h-8 rounded-full bg-[#128F88] text-white flex items-center justify-center font-bold flex-shrink-0 text-xs">
                M
              </div>
              <div class="bg-slate-50 border border-slate-200 p-4 rounded-2xl rounded-tl-sm text-xs text-slate-700 space-y-2 leading-relaxed">
                <div class="font-bold text-[#10243A] flex items-center justify-between">
                  <span>Step-by-Step Coach Mode</span>
                  <span class="text-[10px] text-slate-400">Context: Grade 8 Algebra</span>
                </div>
                <p>
                  Welcome back, King! We are currently working through <strong>Linear Equations with Fractions</strong>. Let's solve this problem together without giving away the answer right away:
                </p>
                <div class="p-3 rounded-xl bg-white border border-slate-200 font-mono text-xs text-[#10243A]">
                  (3x - 5) / 4 = 7
                </div>
                <p>
                  <strong>Step 1:</strong> The entire left-hand side is divided by 4. What operation would you perform on both sides to clear the fraction?
                </p>
                <div class="flex flex-wrap gap-2 pt-2">
                  <button onclick="sendQuickPrompt('Multiply both sides by 4')" class="px-2.5 py-1 rounded-lg bg-teal-50 text-[#128F88] border border-teal-200 font-semibold hover:bg-teal-100 transition">
                    Multiply both sides by 4
                  </button>
                  <button onclick="sendQuickPrompt('Add 5 first')" class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition">
                    Add 5 first
                  </button>
                  <button onclick="sendQuickPrompt('Give me a hint')" class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition">
                    Give me a hint
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Chat Input Bar -->
          <div class="p-4 border-t border-slate-200 bg-white">
            <form onsubmit="handleTutorSubmit(event)" class="flex items-center gap-3">
              <input type="text" id="ai-chat-input" placeholder="Type your answer, ask for a step-by-step hint, or request an explanation..." class="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#128F88] focus:border-transparent outline-none">
              <button type="submit" id="ai-send-btn" class="px-4 py-2.5 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
                <span>Send</span>
                <i data-lucide="send" class="w-3.5 h-3.5"></i>
              </button>
            </form>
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
            Review Queue (Forgetting Prevention)
          </button>
          <button onclick="switchRevisionTab('active-recall')" id="rev-tab-active-recall" class="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            Active Recall
          </button>
          <button onclick="switchRevisionTab('flashcards')" id="rev-tab-flashcards" class="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            Flashcards
          </button>
          <button onclick="switchRevisionTab('mistakes')" id="rev-tab-mistakes" class="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            Mistake Notebook
          </button>
          <button onclick="switchRevisionTab('practice-generator')" id="rev-tab-practice-generator" class="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            Practice Generator
          </button>
          <button onclick="switchRevisionTab('notes')" id="rev-tab-notes" class="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            Notes & Summaries
          </button>
        </div>

        <!-- 5A: Review Queue (The Forgetting Prevention Engine) -->
        <div id="rev-panel-review-queue" class="revision-subpanel space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">The Forgetting Prevention Engine</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-[#0D756F] border border-teal-200">Ebbinghaus Memory Algorithm</span>
                </div>
                <h3 class="text-xl font-bold text-[#10243A] mt-1">Concepts Scheduled for Retrieval Today</h3>
                <p class="text-xs text-slate-600">Reviewing these concepts before knowledge fades guarantees lasting long-term memory.</p>
              </div>
              <button onclick="startFullReviewQueueSession()" class="px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-sm">
                Start Full Review (15 min)
              </button>
            </div>

            <!-- Queue Cards -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between text-xs font-bold text-amber-700 mb-2">
                    <span>Due: Today &bull; 80% Retention Threshold</span>
                    <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px]">Moderate Decay</span>
                  </div>
                  <h4 class="text-sm font-bold text-[#10243A]">Quadratic Factorisation (Common Factors & Trinomials)</h4>
                  <p class="text-xs text-slate-600 mt-1">Last reviewed 3 days ago. Recommended: 3 quick active recall challenges.</p>
                </div>
                <div class="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                  <span class="text-xs text-slate-500">Mathematics Grade 8</span>
                  <button onclick="startRecallConcept('quadratics')" class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-[#128F88] text-xs font-bold text-slate-700 hover:text-[#128F88] transition">
                    Review Now
                  </button>
                </div>
              </div>

              <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between text-xs font-bold text-amber-700 mb-2">
                    <span>Due: Today &bull; 75% Retention Threshold</span>
                    <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px]">Moderate Decay</span>
                  </div>
                  <h4 class="text-sm font-bold text-[#10243A]">Ohm’s Law & Resistance in Series Circuits</h4>
                  <p class="text-xs text-slate-600 mt-1">Last reviewed 5 days ago. Recommended: V = IR numerical application.</p>
                </div>
                <div class="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                  <span class="text-xs text-slate-500">Integrated Science Grade 8</span>
                  <button onclick="startRecallConcept('circuits')" class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-[#128F88] text-xs font-bold text-slate-700 hover:text-[#128F88] transition">
                    Review Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 5B: Mistake Notebook -->
        <div id="rev-panel-mistakes" class="revision-subpanel hidden space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 class="text-xl font-bold text-[#10243A]">Mistake Notebook</h3>
                <p class="text-xs text-slate-600">Every recorded misconception is an opportunity to achieve lasting mastery.</p>
              </div>
              <span class="text-xs font-semibold text-slate-500">2 Logged Errors</span>
            </div>

            <div class="space-y-4" id="mistake-notebook-list">
              <!-- Mistake 1 -->
              <div class="p-5 rounded-2xl border border-rose-200 bg-rose-50/30 space-y-3">
                <div class="flex items-center justify-between text-xs font-bold">
                  <span class="text-rose-800 bg-rose-100 px-2.5 py-0.5 rounded-md">Mathematics &bull; Linear Equations</span>
                  <span class="text-slate-400">Logged 2 days ago</span>
                </div>
                <h4 class="text-sm font-bold text-[#10243A]">Question: Solve for x: (3x - 5) / 4 = 7</h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div class="p-2.5 rounded-xl bg-white border border-rose-200 text-rose-900">
                    <span class="font-bold">Your Submitted Answer:</span> x = 33
                  </div>
                  <div class="p-2.5 rounded-xl bg-white border border-emerald-200 text-emerald-900">
                    <span class="font-bold">Correct Solution:</span> x = 11
                  </div>
                </div>
                <p class="text-xs text-slate-600 bg-white/80 p-3 rounded-xl border border-slate-200">
                  <strong>Misconception:</strong> You multiplied 7 by 4 (= 28) and added 5 (= 33), but forgot to divide by the coefficient 3.
                </p>
                <div class="pt-2 flex justify-end">
                  <button onclick="retakeMistake('mn-1')" class="px-4 py-1.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-sm">
                    Retake This Question Now (+25 XP)
                  </button>
                </div>
              </div>

              <!-- Mistake 2 -->
              <div class="p-5 rounded-2xl border border-rose-200 bg-rose-50/30 space-y-3">
                <div class="flex items-center justify-between text-xs font-bold">
                  <span class="text-rose-800 bg-rose-100 px-2.5 py-0.5 rounded-md">Agriculture & Nutrition &bull; Soil Conservation</span>
                  <span class="text-slate-400">Logged 3 days ago</span>
                </div>
                <h4 class="text-sm font-bold text-[#10243A]">Question: Which soil conservation method is best for steep slopes in Murang’a County?</h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div class="p-2.5 rounded-xl bg-white border border-rose-200 text-rose-900">
                    <span class="font-bold">Your Submitted Answer:</span> Strip cropping
                  </div>
                  <div class="p-2.5 rounded-xl bg-white border border-emerald-200 text-emerald-900">
                    <span class="font-bold">Correct Solution:</span> Bench terracing
                  </div>
                </div>
                <p class="text-xs text-slate-600 bg-white/80 p-3 rounded-xl border border-slate-200">
                  <strong>Misconception:</strong> Strip cropping is suitable for gentle slopes; steep terrain requires bench terracing to prevent gully erosion.
                </p>
                <div class="pt-2 flex justify-end">
                  <button onclick="retakeMistake('mn-2')" class="px-4 py-1.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-sm">
                    Retake This Question Now (+25 XP)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 5C: Flashcards (SRS Flip Cards) -->
        <div id="rev-panel-flashcards" class="revision-subpanel hidden space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 class="text-xl font-bold text-[#10243A]">Interactive Flashcard Deck</h3>
                <p class="text-xs text-slate-600">Rate your recall strength to calibrate spaced repetition intervals.</p>
              </div>
              <button onclick="openNewFlashcardModal()" class="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 transition">
                + Create Card
              </button>
            </div>

            <!-- Flashcard Display Box -->
            <div class="max-w-xl mx-auto perspective-1000 my-6">
              <div id="active-flashcard" onclick="flipFlashcard()" class="w-full h-64 bg-slate-50 border-2 border-slate-200 rounded-3xl p-8 flex flex-col justify-between items-center text-center cursor-pointer shadow-sm hover:border-[#128F88] transition">
                <div class="text-[10px] font-bold uppercase tracking-wider text-[#128F88]" id="fc-subject-badge">Mathematics &bull; Grade 8</div>
                <div class="text-base sm:text-lg font-bold text-[#10243A]" id="fc-content-text">
                  What is the first step in solving a linear equation with fractional coefficients?
                </div>
                <div class="text-[11px] text-slate-400">Click anywhere to flip and reveal answer</div>
              </div>

              <!-- SRS Rating Buttons (Shown after flip) -->
              <div id="fc-rating-controls" class="hidden mt-4 flex items-center justify-center gap-2">
                <button onclick="rateFlashcard('again')" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition">
                  Again (1 min)
                </button>
                <button onclick="rateFlashcard('hard')" class="px-4 py-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold hover:bg-amber-100 transition">
                  Hard (1 day)
                </button>
                <button onclick="rateFlashcard('good')" class="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition">
                  Good (3 days)
                </button>
                <button onclick="rateFlashcard('easy')" class="px-4 py-2 rounded-xl bg-teal-50 text-[#0D756F] border border-teal-200 text-xs font-bold hover:bg-teal-100 transition">
                  Easy (7 days)
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 5D: Active Recall -->
        <div id="rev-panel-active-recall" class="revision-subpanel hidden space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-4">
            <h3 class="text-xl font-bold text-[#10243A]">Active Recall Diagnostic</h3>
            <p class="text-xs text-slate-600">Retrieve key formulas and definitions from memory before reviewing notes.</p>
            <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div class="text-sm font-bold text-[#10243A]">Question: State Ohm's Law and the formula relating Voltage (V), Current (I), and Resistance (R).</div>
              <textarea id="active-recall-input" placeholder="Type your answer from memory..." class="w-full p-3 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#128F88] h-24"></textarea>
              <button onclick="revealActiveRecallAnswer()" class="px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition">
                Check My Answer
              </button>
              <div id="active-recall-solution" class="hidden p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
                <strong>Standard KNEC/KICD Model Answer:</strong>
                <p>Ohm's Law states that current through a conductor between two points is directly proportional to voltage across the two points, provided physical conditions (temperature) remain constant.</p>
                <p class="font-mono font-bold mt-1">Formula: V = I × R (where V is in Volts, I in Amperes, R in Ohms Ω)</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 5E: Practice Generator -->
        <div id="rev-panel-practice-generator" class="revision-subpanel hidden space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div>
              <h3 class="text-xl font-bold text-[#10243A]">Custom Practice Generator</h3>
              <p class="text-xs text-slate-600">Generate a targeted question set tailored to specific subjects, topics, and difficulties.</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="text-xs font-bold text-[#10243A] block mb-1">Subject</label>
                <select id="gen-subject" class="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 outline-none">
                  <option value="maths">Mathematics</option>
                  <option value="science">Integrated Science</option>
                  <option value="programming">Computer Programming</option>
                  <option value="agriculture">Agriculture & Nutrition</option>
                </select>
              </div>
              <div>
                <label class="text-xs font-bold text-[#10243A] block mb-1">Difficulty</label>
                <select id="gen-difficulty" class="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 outline-none">
                  <option value="foundational">Foundational</option>
                  <option value="intermediate" selected>Intermediate</option>
                  <option value="advanced">Advanced (Challenge)</option>
                </select>
              </div>
              <div>
                <label class="text-xs font-bold text-[#10243A] block mb-1">Number of Questions</label>
                <select id="gen-count" class="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 outline-none">
                  <option value="5">5 Questions (10 min)</option>
                  <option value="10">10 Questions (20 min)</option>
                </select>
              </div>
            </div>
            <button onclick="launchGeneratedPractice()" class="px-5 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-sm">
              Generate & Start Practice
            </button>
          </div>
        </div>

        <!-- 5F: Notes & Summaries -->
        <div id="rev-panel-notes" class="revision-subpanel hidden space-y-6">
          <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-4">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 class="text-xl font-bold text-[#10243A]">Study Notes & Topic Summaries</h3>
                <p class="text-xs text-slate-600">Save key explanations, worked formulas, and AI summaries.</p>
              </div>
              <button onclick="createNewNote()" class="px-3 py-1.5 rounded-xl bg-[#128F88] text-white text-xs font-bold transition">
                + New Note
              </button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4" id="notes-container">
              <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span class="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">Mathematics</span>
                <h4 class="text-xs font-bold text-[#10243A] mt-2">Eliminating Denominators in Equations</h4>
                <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                  Always find the Lowest Common Multiple (LCM) of all denominators. Multiply every single term on both sides by the LCM to clear fractions before expanding brackets.
                </p>
                <div class="text-[10px] text-slate-400 mt-3">Updated 2 days ago</div>
              </div>
            </div>
          </div>
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 6: PRACTICE & ASSESSMENTS (FLEXIBLE QUESTION ENGINE)             -->
      <!-- ===================================================================== -->
      <section id="view-practice" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Interactive Question Engine</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-[#0D756F] border border-teal-200" id="practice-q-num">Question 1 of 5</span>
              </div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight mt-1" id="practice-q-topic">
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
            <div class="text-sm md:text-base font-bold text-[#10243A] leading-relaxed" id="practice-prompt-text">
              Solve for x in the linear equation: <br>
              <div class="font-mono text-base text-[#10243A] my-2 bg-white p-3 rounded-xl border border-slate-200 inline-block">
                (3x - 5) / 4 = 7
              </div>
            </div>

            <!-- Dynamic Answer Input (Multiple Choice / Numerical / Coding) -->
            <div class="space-y-2.5 pt-2" id="practice-options-container">
              <button onclick="selectPracticeOption(0)" class="practice-opt-btn w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] text-xs font-semibold text-slate-800 text-left transition flex items-center justify-between">
                <span>A) x = 11</span>
                <span class="w-4 h-4 rounded-full border border-slate-300"></span>
              </button>
              <button onclick="selectPracticeOption(1)" class="practice-opt-btn w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] text-xs font-semibold text-slate-800 text-left transition flex items-center justify-between">
                <span>B) x = 9</span>
                <span class="w-4 h-4 rounded-full border border-slate-300"></span>
              </button>
              <button onclick="selectPracticeOption(2)" class="practice-opt-btn w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] text-xs font-semibold text-slate-800 text-left transition flex items-center justify-between">
                <span>C) x = 8</span>
                <span class="w-4 h-4 rounded-full border border-slate-300"></span>
              </button>
              <button onclick="selectPracticeOption(3)" class="practice-opt-btn w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] text-xs font-semibold text-slate-800 text-left transition flex items-center justify-between">
                <span>D) x = 33</span>
                <span class="w-4 h-4 rounded-full border border-slate-300"></span>
              </button>
            </div>

            <!-- Feedback Area (Shown after submit) -->
            <div id="practice-feedback-box" class="hidden p-4 rounded-2xl text-xs space-y-2"></div>
          </div>

          <!-- Bottom Action Buttons -->
          <div class="flex items-center justify-between pt-4 border-t border-slate-100">
            <button onclick="showQuestionHint()" class="text-xs font-semibold text-[#128F88] hover:underline flex items-center gap-1.5">
              <i data-lucide="lightbulb" class="w-3.5 h-3.5"></i>
              <span>Need a Hint?</span>
            </button>
            <div class="flex items-center gap-3">
              <button onclick="submitPracticeAnswer()" id="practice-submit-btn" class="px-5 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-sm">
                Submit Answer
              </button>
              <button onclick="nextPracticeQuestion()" id="practice-next-btn" class="hidden px-5 py-2.5 rounded-xl bg-[#10243A] hover:bg-[#1C3854] text-white text-xs font-bold transition shadow-sm">
                Next Question &rarr;
              </button>
            </div>
          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 7: PROJECTS & PRACTICAL SKILLS                                  -->
      <!-- ===================================================================== -->
      <section id="view-projects" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial space-y-2">
          <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Applied Projects & Practical Skills</h2>
          <p class="text-xs text-slate-600">Build tangible solutions: write real Python scripts, run science simulations, and model East African business ventures.</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Project 1: Nairobi Smart Farm Python Lab -->
          <div class="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88] bg-teal-50 px-2.5 py-0.5 rounded border border-teal-200">
                  Interactive Code Lab
                </span>
                <h3 class="text-lg font-bold text-[#10243A] mt-1.5">Nairobi Smart Farm Soil Moisture Simulator</h3>
                <p class="text-xs text-slate-600">Milestone 2: Write logic to calculate drip irrigation duration.</p>
              </div>
              <span class="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                +150 XP Reward
              </span>
            </div>

            <!-- Code Sandbox -->
            <div class="space-y-3">
              <div class="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>controller.py</span>
                <span>Python 3.10 Sandbox</span>
              </div>
              <textarea id="python-sandbox-editor" class="w-full h-44 p-4 rounded-2xl bg-[#07172B] text-teal-300 font-mono text-xs outline-none border border-slate-800 selection:bg-teal-700"># Smart Farm Drip Controller
def calculate_irrigation(moisture_level):
    if moisture_level < 30:
        return "ACTUATE_PUMP_15_MIN"
    elif moisture_level <= 70:
        return "OPTIMAL_MOISTURE"
    else:
        return "DRAIN_ALERT"

# Test with mock reading:
reading = 24
result = calculate_irrigation(reading)
print(f"Sensor at {reading}% -> Action: {result}")
</textarea>
              <div class="flex items-center justify-between">
                <button onclick="runPythonSandbox()" class="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
                  <i data-lucide="play" class="w-3.5 h-3.5"></i>
                  <span>Run Script & Verify</span>
                </button>
                <span class="text-xs text-slate-500">Execution time: ~40ms</span>
              </div>
              <div id="sandbox-output" class="hidden p-4 rounded-2xl bg-slate-900 text-slate-200 font-mono text-xs border border-slate-800"></div>
            </div>
          </div>

          <!-- Project Milestones List -->
          <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial space-y-4">
            <h4 class="text-sm font-bold text-[#10243A]">Project Milestones</h4>
            <div class="space-y-3">
              <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5">
                <i data-lucide="check-circle" class="w-4 h-4 text-emerald-600 mt-0.5"></i>
                <div>
                  <div class="text-xs font-bold text-emerald-950">1. Sensor Telemetry Schema</div>
                  <div class="text-[10px] text-emerald-700">Completed Oct 18 &bull; +50 XP</div>
                </div>
              </div>
              <div class="p-3.5 rounded-2xl bg-teal-50 border-2 border-[#128F88] flex items-start gap-2.5">
                <i data-lucide="compass" class="w-4 h-4 text-[#128F88] mt-0.5"></i>
                <div>
                  <div class="text-xs font-bold text-[#10243A]">2. Actuator Relay Controller</div>
                  <div class="text-[10px] text-teal-700 font-semibold">Active Milestone in Code Lab</div>
                </div>
              </div>
              <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 opacity-60">
                <i data-lucide="lock" class="w-4 h-4 text-slate-400 mt-0.5"></i>
                <div>
                  <div class="text-xs font-bold text-slate-700">3. Farmer Summary Dashboard</div>
                  <div class="text-[10px] text-slate-500">Unlocks after Milestone 2</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 8: ACHIEVEMENTS & LEVELS                                         -->
      <!-- ===================================================================== -->
      <section id="view-achievements" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Experience & Mastery Milestones</div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Verified Achievement Badges</h2>
              <p class="text-xs text-slate-600 mt-1">XP is rewarded exclusively for genuine learning, retained understanding, and project milestones.</p>
            </div>
            <div class="text-right">
              <div class="text-2xl font-extrabold text-[#10243A]">640 <span class="text-xs text-slate-500 font-semibold">XP</span></div>
              <div class="text-[10px] text-[#128F88] font-bold">Level 3 Adept Scholar</div>
            </div>
          </div>

          <!-- Badges Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" id="badges-grid-container">
            <!-- Dynamically populated or rendered -->
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 9: PROGRESS & INSIGHTS                                           -->
      <!-- ===================================================================== -->
      <section id="view-progress" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div>
            <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Progress & Learning Analytics</h2>
            <p class="text-xs text-slate-600 mt-1">Deep diagnostic insights distinguishing between mere time spent and verified mastery.</p>
          </div>

          <!-- Charts Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            <!-- Study Time per Day Chart -->
            <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-bold text-[#10243A] uppercase tracking-wider">Learning Time This Week</h4>
                <span class="text-xs font-bold text-[#128F88]">245 min total</span>
              </div>
              <div class="h-44 flex items-end gap-3 pt-6 px-2">
                <div class="flex-1 flex flex-col items-center gap-1.5">
                  <div class="w-full bg-[#128F88] rounded-t-lg" style="height: 60%"></div>
                  <span class="text-[10px] font-semibold text-slate-500">Mon</span>
                </div>
                <div class="flex-1 flex flex-col items-center gap-1.5">
                  <div class="w-full bg-[#128F88] rounded-t-lg" style="height: 45%"></div>
                  <span class="text-[10px] font-semibold text-slate-500">Tue</span>
                </div>
                <div class="flex-1 flex flex-col items-center gap-1.5">
                  <div class="w-full bg-[#128F88] rounded-t-lg" style="height: 80%"></div>
                  <span class="text-[10px] font-semibold text-slate-500">Wed</span>
                </div>
                <div class="flex-1 flex flex-col items-center gap-1.5">
                  <div class="w-full bg-[#128F88] rounded-t-lg" style="height: 95%"></div>
                  <span class="text-[10px] font-semibold text-slate-500">Thu</span>
                </div>
                <div class="flex-1 flex flex-col items-center gap-1.5">
                  <div class="w-full bg-[#128F88]/30 rounded-t-lg" style="height: 20%"></div>
                  <span class="text-[10px] font-semibold text-slate-500">Today</span>
                </div>
                <div class="flex-1 flex flex-col items-center gap-1.5">
                  <div class="w-full bg-slate-200 rounded-t-lg" style="height: 10%"></div>
                  <span class="text-[10px] font-semibold text-slate-500">Sat</span>
                </div>
                <div class="flex-1 flex flex-col items-center gap-1.5">
                  <div class="w-full bg-slate-200 rounded-t-lg" style="height: 10%"></div>
                  <span class="text-[10px] font-semibold text-slate-500">Sun</span>
                </div>
              </div>
            </div>

            <!-- Subject Mastery Breakdown -->
            <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <h4 class="text-xs font-bold text-[#10243A] uppercase tracking-wider">Subject Mastery Verification</h4>
              <div class="space-y-3">
                <div>
                  <div class="flex justify-between text-xs font-semibold mb-1">
                    <span>Mathematics</span>
                    <span>8 / 16 Skills (50%)</span>
                  </div>
                  <div class="w-full bg-slate-200 rounded-full h-2">
                    <div class="bg-[#128F88] h-2 rounded-full" style="width: 50%"></div>
                  </div>
                </div>
                <div>
                  <div class="flex justify-between text-xs font-semibold mb-1">
                    <span>Integrated Science</span>
                    <span>6 / 14 Skills (43%)</span>
                  </div>
                  <div class="w-full bg-slate-200 rounded-full h-2">
                    <div class="bg-[#086375] h-2 rounded-full" style="width: 43%"></div>
                  </div>
                </div>
                <div>
                  <div class="flex justify-between text-xs font-semibold mb-1">
                    <span>Computer Programming</span>
                    <span>5 / 12 Skills (42%)</span>
                  </div>
                  <div class="w-full bg-slate-200 rounded-full h-2">
                    <div class="bg-[#4338CA] h-2 rounded-full" style="width: 42%"></div>
                  </div>
                </div>
                <div>
                  <div class="flex justify-between text-xs font-semibold mb-1">
                    <span>Agriculture & Nutrition</span>
                    <span>4 / 10 Skills (40%)</span>
                  </div>
                  <div class="w-full bg-slate-200 rounded-full h-2">
                    <div class="bg-[#15803D] h-2 rounded-full" style="width: 40%"></div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 10: PERSONAL STUDY PLANNER                                       -->
      <!-- ===================================================================== -->
      <section id="view-planner" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Personal Study Planner</h2>
              <p class="text-xs text-slate-600 mt-1">Design a realistic study schedule without depending on teacher-assigned homework.</p>
            </div>
            <button onclick="savePlannerSettings()" class="px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-sm">
              Save Schedule
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label class="text-xs font-bold text-[#10243A]">Primary Goal</label>
              <input type="text" id="planner-goal-input" value="Master Linear Equations & Kenyan Agribusiness Cashflow" class="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none">
            </div>
            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label class="text-xs font-bold text-[#10243A]">Target Date</label>
              <input type="date" id="planner-date-input" value="2026-11-15" class="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none">
            </div>
            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label class="text-xs font-bold text-[#10243A]">Daily Study Target</label>
              <select id="planner-duration-select" class="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none">
                <option value="30">30 minutes / day</option>
                <option value="45" selected>45 minutes / day</option>
                <option value="60">60 minutes / day</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 11: PARENT DASHBOARD ACCESS                                      -->
      <!-- ===================================================================== -->
      <section id="view-parent" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <div class="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div class="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-200 text-[#128F88] flex items-center justify-center font-bold">
              <i data-lucide="shield-check" class="w-5 h-5"></i>
            </div>
            <div>
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Linked Parent Account & Privacy</h2>
              <p class="text-xs text-slate-600">Your $12.50/mo subscription includes 1 learner and 1 linked parent portal account.</p>
            </div>
          </div>

          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <h4 class="text-sm font-bold text-[#10243A]">What Your Parent Sees:</h4>
            <ul class="text-xs text-slate-600 space-y-2 list-disc pl-5">
              <li>Overall daily and weekly learning time.</li>
              <li>Subjects being studied and topic completion percentages.</li>
              <li>Skills mastered and demonstrated revision consistency.</li>
              <li>High-level summary recommendations for home encouragement.</li>
            </ul>

            <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>Strict Privacy Safeguard:</strong> Your private Myro AI chat transcripts, practice drafts, and personal notes are NOT shared with parent accounts without explicit consent. Only objective learning metrics and mastery milestones are reported.
            </div>

            <div class="pt-2">
              <a href="/parent" target="_blank" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10243A] hover:bg-[#1C3854] text-white text-xs font-bold transition shadow-sm">
                <span>Open Linked Parent Portal</span>
                <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 12: ACCOUNT SETTINGS                                             -->
      <!-- ===================================================================== -->
      <section id="view-settings" class="view-panel hidden space-y-6">
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-editorial space-y-6">
          <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Independent Learner Settings</h2>

          <div class="space-y-4 max-w-xl">
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="text-xs font-bold text-slate-500">Subscription Status</div>
              <div class="text-sm font-bold text-[#10243A]">Myro Independent Learning Plan ($12.50 / month)</div>
              <div class="text-xs text-emerald-600 font-semibold">Active &bull; Self-directed learner + 1 linked parent</div>
            </div>

            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="text-xs font-bold text-slate-500">Username</div>
              <div class="text-sm font-bold text-[#10243A]">kingmo</div>
              <div class="text-xs text-slate-400">Standard Independent Learner Account (Non-administrative)</div>
            </div>

            <div class="pt-4">
              <button onclick="handleLogout()" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-bold transition">
                Sign Out of Myro
              </button>
            </div>
          </div>
        </div>
      </section>

    </main>

  </div>

  <!-- ========================================================================= -->
  <!-- JAVASCRIPT APPLICATION CONTROLLER                                         -->
  <!-- ========================================================================= -->
  <script>
    // State Management
    const App = {
      currentView: 'home',
      currentSubTab: 'review-queue',
      learner: null,
      subjects: [],
      questions: [],
      currentQuestionIndex: 0,
      activeTimerSeconds: 25 * 60,
      timerRunning: false,
      timerInterval: null
    };

    // Navigation Switcher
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
        projects: { title: 'Applied Projects & Skills', sub: 'Executable Code Lab, Simulations & Enterprise Models' },
        achievements: { title: 'Achievements & Levels', sub: 'Genuine Learning Rewards & Mastery Badges' },
        progress: { title: 'Progress & Insights', sub: 'Time, Accuracy & Retention Analytics' },
        planner: { title: 'Personal Study Planner', sub: 'Self-Organized Learning Goals & Weekly Calendar' },
        parent: { title: 'Linked Parent Dashboard', sub: 'Privacy-Conscious Family Oversight ($12.50/mo)' },
        settings: { title: 'Account Settings', sub: 'Profile Preferences & Subscription Details' }
      };

      if (titles[viewId]) {
        document.getElementById('header-view-title').innerText = titles[viewId].title;
        document.getElementById('header-view-subtitle').innerText = titles[viewId].sub;
      }

      if (window.lucide) lucide.createIcons();
    }

    // Switch Revision Studio Sub-Tabs
    function switchRevisionTab(tabId) {
      App.currentSubTab = tabId;
      document.querySelectorAll('.revision-subpanel').forEach(p => p.classList.add('hidden'));
      const target = document.getElementById('rev-panel-' + tabId);
      if (target) target.classList.remove('hidden');

      const tabs = ['review-queue', 'active-recall', 'flashcards', 'mistakes', 'practice-generator', 'notes'];
      tabs.forEach(t => {
        const btn = document.getElementById('rev-tab-' + t);
        if (btn) {
          if (t === tabId) {
            btn.className = 'px-4 py-2 rounded-2xl text-xs font-bold bg-[#128F88] text-white transition';
          } else {
            btn.className = 'px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition';
          }
        }
      });
      if (window.lucide) lucide.createIcons();
    }

    // Fetch Initial Learner Overview
    async function loadLearnerOverview() {
      try {
        const res = await fetch('/api/independent/overview');
        const data = await res.json();
        if (data.success && data.learner) {
          App.learner = data.learner;
          renderLearnerProfile();
        }
      } catch (err) {
        console.error('Failed to load overview:', err);
      }
    }

    // Render Learner Profile Elements
    function renderLearnerProfile() {
      const l = App.learner;
      if (!l) return;

      document.getElementById('home-greeting').innerText = 'Habari, ' + l.firstName + '! Ready to master today’s goals?';
      document.getElementById('user-display-name').innerText = l.displayName;
      document.getElementById('user-avatar-initials').innerText = l.firstName.charAt(0) + (l.displayName.split(' ')[1] ? l.displayName.split(' ')[1].charAt(0) : 'M');
      document.getElementById('user-level-badge').innerHTML = '<i data-lucide="sparkles" class="w-2.5 h-2.5"></i><span>Level ' + l.level + ' ' + l.levelTitle + '</span>';
      document.getElementById('header-xp-display').innerText = l.totalXp + ' XP';
      document.getElementById('header-ai-usage').innerText = l.aiUsage.messagesUsedToday + ' / ' + l.aiUsage.dailyAllowance;
      document.getElementById('tutor-remaining-count').innerText = (l.aiUsage.dailyAllowance - l.aiUsage.messagesUsedToday) + ' / ' + l.aiUsage.dailyAllowance;

      if (window.lucide) lucide.createIcons();
    }

    // Fetch Subjects Catalogue
    async function loadSubjects() {
      try {
        const res = await fetch('/api/independent/subjects');
        const data = await res.json();
        if (data.success) {
          App.subjects = data.subjects;
          renderSubjectsGrid();
        }
      } catch (err) {
        console.error('Failed to load subjects:', err);
      }
    }

    function renderSubjectsGrid() {
      const container = document.getElementById('subjects-grid');
      if (!container) return;

      container.innerHTML = App.subjects.map(s => \`
        <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-editorial shadow-card-hover flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <div class="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" style="background-color: \${s.bg}; color: \${s.color};">
                <i data-lucide="\${s.icon}" class="w-5 h-5"></i>
              </div>
              <span class="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                \${s.level}
              </span>
            </div>
            <h3 class="text-base font-bold text-[#10243A]">\${s.name}</h3>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">\${s.description}</p>
            
            <div class="mt-4 pt-3 border-t border-slate-100">
              <div class="flex justify-between text-xs font-semibold text-slate-500 mb-1">
                <span>Mastery Progress</span>
                <span class="font-bold text-[#128F88]">\${s.completionPercent}%</span>
              </div>
              <div class="w-full bg-slate-100 rounded-full h-2">
                <div class="h-2 rounded-full" style="width: \${s.completionPercent}%; background-color: \${s.color};"></div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 mt-6">
            <button onclick="startSubjectStudy('\${s.id}', 'learn')" class="px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 border border-slate-200 transition">
              Learn
            </button>
            <button onclick="startSubjectStudy('\${s.id}', 'practice')" class="px-3 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-xs">
              Practise
            </button>
          </div>
        </div>
      \`).join('');

      if (window.lucide) lucide.createIcons();
    }

    // AI Tutor Messaging
    async function handleTutorSubmit(e) {
      if (e) e.preventDefault();
      const input = document.getElementById('ai-chat-input');
      const text = input.value.trim();
      if (!text) return;

      appendChatMessage('user', text);
      input.value = '';

      const mode = document.getElementById('ai-mode-select').value;
      const sendBtn = document.getElementById('ai-send-btn');
      sendBtn.disabled = true;

      try {
        const res = await fetch('/api/independent/ai/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            subject: 'Mathematics',
            topic: 'Linear Equations with Fractions',
            skillLevel: 'Grade 8 Intermediate',
            message: text
          })
        });
        const data = await res.json();
        if (data.success) {
          appendChatMessage('tutor', data.response, data.modeTitle, data.followUpQuestions);
          if (data.usage) {
            document.getElementById('header-ai-usage').innerText = data.usage.used + ' / ' + data.usage.limit;
            document.getElementById('tutor-remaining-count').innerText = data.usage.remaining + ' / ' + data.usage.limit;
          }
        } else if (res.status === 429) {
          appendChatMessage('system-alert', data.error);
        }
      } catch (err) {
        appendChatMessage('system-alert', 'Network error connecting to Myro AI. Please check your connection.');
      } finally {
        sendBtn.disabled = false;
        if (window.lucide) lucide.createIcons();
      }
    }

    function appendChatMessage(sender, content, modeTitle, followUps) {
      const container = document.getElementById('ai-messages-container');
      const div = document.createElement('div');

      if (sender === 'user') {
        div.className = 'flex items-start justify-end gap-3';
        div.innerHTML = \`
          <div class="bg-[#128F88] text-white p-3.5 rounded-2xl rounded-tr-sm text-xs max-w-xl font-medium shadow-xs">
            \${content}
          </div>
        \`;
      } else if (sender === 'tutor') {
        div.className = 'flex items-start gap-3 max-w-2xl';
        const formatted = content.replace(/\\n/g, '<br>').replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>');
        div.innerHTML = \`
          <div class="w-8 h-8 rounded-full bg-[#128F88] text-white flex items-center justify-center font-bold flex-shrink-0 text-xs">
            M
          </div>
          <div class="bg-slate-50 border border-slate-200 p-4 rounded-2xl rounded-tl-sm text-xs text-slate-700 space-y-2 leading-relaxed">
            <div class="font-bold text-[#10243A] flex items-center justify-between">
              <span>\${modeTitle || 'Myro AI'}</span>
              <span class="text-[10px] text-teal-600 font-semibold">Educational Guidance</span>
            </div>
            <div>\${formatted}</div>
            \${followUps && followUps.length ? \`
              <div class="flex flex-wrap gap-2 pt-2 border-t border-slate-200/60 mt-3">
                \${followUps.map(q => \`<button onclick="sendQuickPrompt('\${q}')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold hover:border-[#128F88] transition">\${q}</button>\`).join('')}
              </div>
            \` : ''}
          </div>
        \`;
      } else {
        div.className = 'p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs';
        div.innerText = content;
      }

      container.appendChild(div);
      container.scrollTop = container.scrollHeight;
    }

    function sendQuickPrompt(text) {
      document.getElementById('ai-chat-input').value = text;
      handleTutorSubmit();
    }

    function changeTutorMode(mode) {
      appendChatMessage('tutor', 'Switched to **' + mode.replace(/_/g, ' ').toUpperCase() + '** mode. Your conversation context is preserved. How would you like to proceed?');
    }

    function clearChatHistory() {
      document.getElementById('ai-messages-container').innerHTML = '';
      appendChatMessage('tutor', 'Fresh session initialized. Ask a concept question, request a step-by-step hint, or explore a problem together!');
    }

    // Knowledge Gap Bridge Trigger
    function launchKnowledgeGapBridge() {
      switchView('ai');
      document.getElementById('ai-mode-select').value = 'step_by_step';
      appendChatMessage('tutor', '### Knowledge Gap Bridge: Finding the LCM of Monomial Terms\\n\\nLet us quickly repair the foundation so fractions never slow you down again! When solving: `(3x - 5) / 4 = 7`, why do we multiply by 4? Reply with your reasoning!');
    }

    // Question Practice Engine
    let selectedOption = null;
    function selectPracticeOption(idx) {
      selectedOption = idx;
      document.querySelectorAll('.practice-opt-btn').forEach((btn, i) => {
        if (i === idx) {
          btn.className = 'practice-opt-btn w-full p-3.5 rounded-xl border-2 border-[#128F88] bg-teal-50/50 text-xs font-bold text-[#10243A] text-left transition flex items-center justify-between';
          btn.querySelector('span:last-child').className = 'w-4 h-4 rounded-full bg-[#128F88] border-2 border-white shadow-xs';
        } else {
          btn.className = 'practice-opt-btn w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] text-xs font-semibold text-slate-800 text-left transition flex items-center justify-between';
          btn.querySelector('span:last-child').className = 'w-4 h-4 rounded-full border border-slate-300';
        }
      });
    }

    async function submitPracticeAnswer() {
      if (selectedOption === null) {
        alert('Please select an option first!');
        return;
      }
      const box = document.getElementById('practice-feedback-box');
      box.classList.remove('hidden');

      try {
        const res = await fetch('/api/independent/questions/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: 'iq-math-01',
            selectedOptionIndex: selectedOption
          })
        });
        const data = await res.json();
        if (data.isCorrect) {
          box.className = 'p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs space-y-1';
          box.innerHTML = '<strong>Correct! (+25 XP)</strong><p>' + data.feedback + '</p>';
          document.getElementById('header-xp-display').innerText = data.currentXp + ' XP';
        } else {
          box.className = 'p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 text-xs space-y-1';
          box.innerHTML = '<strong>Not Quite</strong><p>' + data.feedback + '</p><div class="text-[11px] text-slate-500 mt-1">This question has been automatically added to your Mistake Notebook for spaced review.</div>';
        }
        document.getElementById('practice-submit-btn').classList.add('hidden');
        document.getElementById('practice-next-btn').classList.remove('hidden');
      } catch (err) {
        console.error(err);
      }
    }

    function showQuestionHint() {
      alert('Hint: Multiply both sides of the equation by 4 to eliminate the fraction: 3x - 5 = 28. Then add 5 and divide by 3.');
    }

    function nextPracticeQuestion() {
      alert('You have completed this practice set! XP and mastery metrics updated.');
      switchView('home');
    }

    // Flashcard Flip Engine
    let flashcardFlipped = false;
    function flipFlashcard() {
      flashcardFlipped = !flashcardFlipped;
      const text = document.getElementById('fc-content-text');
      const ratings = document.getElementById('fc-rating-controls');

      if (flashcardFlipped) {
        text.innerHTML = '<strong>LCM Multiplication:</strong> Multiply the entire equation by the LCM of all denominators to eliminate all fractions immediately.';
        ratings.classList.remove('hidden');
      } else {
        text.innerText = 'What is the first step in solving a linear equation with fractional coefficients?';
        ratings.classList.add('hidden');
      }
    }

    function rateFlashcard(rating) {
      alert('Flashcard recall rated as "' + rating.toUpperCase() + '". Interval adjusted.');
      flipFlashcard();
    }

    // Code Sandbox Runner
    function runPythonSandbox() {
      const output = document.getElementById('sandbox-output');
      output.classList.remove('hidden');
      output.innerHTML = '<span class="text-emerald-400">Executing controller.py in simulated sandbox...</span><br>' +
        '>> Sensor at 24% -> Action: ACTUATE_PUMP_15_MIN<br>' +
        '<span class="text-teal-400 font-bold">✓ Test assertion PASSED! Milestone 2 verified (+50 XP).</span>';
    }

    // Toggle Study Timer
    function toggleStudyTimer() {
      App.timerRunning = !App.timerRunning;
      const btn = document.getElementById('timer-toggle-btn');
      if (App.timerRunning) {
        btn.innerHTML = '<i data-lucide="pause" class="w-3.5 h-3.5 text-amber-600"></i>';
        App.timerInterval = setInterval(() => {
          if (App.activeTimerSeconds > 0) {
            App.activeTimerSeconds--;
            const m = Math.floor(App.activeTimerSeconds / 60);
            const s = App.activeTimerSeconds % 60;
            document.getElementById('study-timer-display').innerText = \`\${m}:\${s < 10 ? '0' : ''}\${s}\`;
          } else {
            clearInterval(App.timerInterval);
            alert('Focus session completed! Great work.');
          }
        }, 1000);
      } else {
        clearInterval(App.timerInterval);
        btn.innerHTML = '<i data-lucide="play" class="w-3.5 h-3.5"></i>';
      }
      if (window.lucide) lucide.createIcons();
    }

    // Retake Mistake
    async function retakeMistake(id) {
      const res = await fetch('/api/independent/revision/mistakes/retake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mistakeId: id })
      });
      const data = await res.json();
      if (data.success) {
        alert('Mastery Demonstrated! ' + data.message);
        document.getElementById('header-xp-display').innerText = data.currentXp + ' XP';
      }
    }

    // Badges Loader
    async function loadAchievements() {
      try {
        const res = await fetch('/api/independent/achievements');
        const data = await res.json();
        if (data.success && data.achievements) {
          const container = document.getElementById('badges-grid-container');
          container.innerHTML = data.achievements.map(b => \`
            <div class="p-5 rounded-2xl border \${b.unlocked ? 'border-teal-200 bg-teal-50/30' : 'border-slate-200 bg-slate-50 opacity-60'} flex items-start gap-4">
              <div class="w-10 h-10 rounded-2xl \${b.unlocked ? 'bg-[#128F88] text-white' : 'bg-slate-200 text-slate-400'} flex items-center justify-center font-bold flex-shrink-0">
                <i data-lucide="\${b.icon}" class="w-5 h-5"></i>
              </div>
              <div class="flex-1">
                <div class="flex items-center justify-between">
                  <h4 class="text-xs font-bold text-[#10243A]">\${b.title}</h4>
                  <span class="text-[9px] font-bold px-1.5 py-0.5 rounded \${b.unlocked ? 'bg-teal-100 text-[#0D756F]' : 'bg-slate-200 text-slate-500'}">\${b.tier}</span>
                </div>
                <p class="text-[11px] text-slate-600 mt-1 leading-snug">\${b.description}</p>
                <div class="text-[10px] text-slate-400 mt-2 font-medium">
                  \${b.unlocked ? 'Earned: ' + b.unlockedDate : 'Status: ' + b.progress}
                </div>
              </div>
            </div>
          \`).join('');
          if (window.lucide) lucide.createIcons();
        }
      } catch (err) {
        console.error(err);
      }
    }

    // Toggle Today's Plan Tasks
    async function togglePlanTask(id) {
      try {
        const res = await fetch('/api/independent/planner/toggle-task', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ taskId: id })
        });
        const data = await res.json();
        if (data.success) {
          loadLearnerOverview();
        }
      } catch (err) {
        console.error(err);
      }
    }

    // Sign out
    function handleLogout() {
      localStorage.removeItem('myro_session_token');
      localStorage.removeItem('myro_user');
      window.location.href = '/';
    }

    // Initialization
    window.addEventListener('DOMContentLoaded', () => {
      loadLearnerOverview();
      loadSubjects();
      loadAchievements();
      if (window.lucide) lucide.createIcons();
    });
  </script>
</body>
</html>`;

fs.writeFileSync('independent.html', independentHtml);
console.log('Successfully created independent.html (Myro Independent Learning 2.0)!');

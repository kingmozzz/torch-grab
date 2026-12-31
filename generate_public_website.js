const fs = require('fs');
const path = require('path');

const publicHtml = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Myro — Intelligent UK GCSE & Secondary Learning Platform</title>
  <meta name="description" content="Myro brings personalised revision, curriculum-grounded practice, academic progress tracking, and intelligent study support together in one unified UK education platform.">
  
  <!-- Fonts: Plus Jakarta Sans & JetBrains Mono -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  
  <!-- Lucide Icons -->
  <script src="assets/lucide.min.js"></script>
  <script>
    if (!window.lucide) {
      window.lucide = { createIcons: function() {} };
    }
  </script>

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace'],
          },
          colors: {
            navy: {
              50: '#F0F4F8',
              100: '#D9E2EC',
              200: '#BCCCDC',
              300: '#9FB3C8',
              400: '#627D98',
              500: '#334E68',
              600: '#243B53',
              700: '#1B2C3F',
              800: '#102A43',
              900: '#0B1B2B',
              950: '#07121E',
            },
            teal: {
              50: '#F0FDFA',
              100: '#CCFBF1',
              200: '#99F6E4',
              300: '#5EEAD4',
              400: '#2DD4BF',
              500: '#14B8A6',
              600: '#0D9488',
              700: '#0F766E',
              800: '#115E59',
              900: '#134E4A',
              950: '#042F2E',
            },
            coral: {
              50: '#FFF7ED',
              100: '#FFEDD5',
              200: '#FED7AA',
              300: '#FDBA74',
              400: '#FB923C',
              500: '#F97316',
              600: '#EA580C',
              700: '#C2410C',
              800: '#9A3412',
              900: '#7C2D12',
            }
          }
        }
      }
    };
  </script>

  <style>
    /* Premium smooth font rendering & custom scrollbars */
    body {
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    ::selection {
      background-color: #0D9488;
      color: #FFFFFF;
    }
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: rgba(0, 0, 0, 0.05);
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(0, 0, 0, 0.2);
      border-radius: 9999px;
    }
    .fade-in {
      animation: fadeIn 0.3s ease-out forwards;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body class="bg-white text-slate-800 font-sans selection:bg-teal-500 selection:text-white min-h-screen flex flex-col custom-scrollbar">

  <!-- =========================================================================
       1. GLOBAL PUBLIC NAVIGATION BAR (Sticky, Refined, Accessible)
       ========================================================================= -->
  <header id="public-header" class="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all duration-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
      
      <!-- Brand Logo -->
      <a href="/" onclick="navigateToRoute('/'); return false;" class="flex items-center gap-2.5 group focus:outline-none">
        <div class="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center font-extrabold text-lg shadow-sm group-hover:bg-teal-700 transition-colors">
          M
        </div>
        <div class="flex flex-col">
          <span class="text-xl font-extrabold tracking-tight text-navy-900 leading-none group-hover:text-teal-700 transition-colors">MYRO</span>
          <span class="text-[10px] font-bold uppercase tracking-wider text-teal-600 mt-0.5">Education</span>
        </div>
      </a>

      <!-- Center Links (Desktop) -->
      <nav class="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600">
        <a href="/" onclick="navigateToRoute('/'); return false;" class="hover:text-navy-900 transition-colors nav-link" data-route="/">Home</a>
        <a href="#why-myro" onclick="scrollToSection('why-myro'); return false;" class="hover:text-navy-900 transition-colors">Why Myro</a>
        <a href="/features" onclick="navigateToRoute('/features'); return false;" class="hover:text-navy-900 transition-colors nav-link" data-route="/features">Features</a>
        <a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" class="hover:text-navy-900 transition-colors nav-link" data-route="/our-impact">Our Impact</a>
        <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="hover:text-navy-900 transition-colors nav-link" data-route="/pricing">Pricing</a>
        <a href="/about" onclick="navigateToRoute('/about'); return false;" class="hover:text-navy-900 transition-colors nav-link" data-route="/about">About Us</a>
      </nav>

      <!-- Right CTAs -->
      <div class="flex items-center gap-3">
        <!-- Teacher Login (Clearly identified as coming soon) -->
        <button onclick="openTeacherComingSoonModal()" class="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-navy-900 hover:bg-slate-100 transition-colors" title="Teacher workspace in development">
          <i data-lucide="lock" class="w-3.5 h-3.5 text-slate-400"></i>
          <span>Teacher Login</span>
        </button>

        <div class="h-5 w-px bg-slate-200 hidden md:block"></div>

        <!-- Student Login -->
        <a href="/login" onclick="navigateToRoute('/login'); return false;" class="px-4 py-2 rounded-xl text-xs font-bold text-navy-900 hover:bg-slate-100 transition-colors">
          Student Login
        </a>

        <!-- Start 14-Day Free Trial Button (Prominent) -->
        <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 shadow-sm shadow-teal-600/20 transition-all flex items-center gap-1.5">
          <span>Start 14-Day Trial</span>
          <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
        </a>

        <!-- Mobile Menu Toggle -->
        <button onclick="toggleMobileNav()" class="lg:hidden p-2 text-slate-600 hover:text-navy-900 rounded-lg hover:bg-slate-100">
          <i data-lucide="menu" id="mobile-menu-icon" class="w-5 h-5"></i>
        </button>
      </div>

    </div>

    <!-- Mobile Drawer -->
    <div id="mobile-nav-drawer" class="hidden lg:hidden border-t border-slate-200 bg-white px-4 py-5 space-y-3">
      <nav class="flex flex-col space-y-2 text-sm font-semibold text-slate-700">
        <a href="/" onclick="navigateToRoute('/'); toggleMobileNav(); return false;" class="px-3 py-2 rounded-lg hover:bg-slate-100">Home</a>
        <a href="#why-myro" onclick="scrollToSection('why-myro'); toggleMobileNav(); return false;" class="px-3 py-2 rounded-lg hover:bg-slate-100">Why Myro</a>
        <a href="/features" onclick="navigateToRoute('/features'); toggleMobileNav(); return false;" class="px-3 py-2 rounded-lg hover:bg-slate-100">Features</a>
        <a href="/our-impact" onclick="navigateToRoute('/our-impact'); toggleMobileNav(); return false;" class="px-3 py-2 rounded-lg hover:bg-slate-100">Our Impact (UK & Kenya)</a>
        <a href="/pricing" onclick="navigateToRoute('/pricing'); toggleMobileNav(); return false;" class="px-3 py-2 rounded-lg hover:bg-slate-100">Pricing (£20/month)</a>
        <a href="/about" onclick="navigateToRoute('/about'); toggleMobileNav(); return false;" class="px-3 py-2 rounded-lg hover:bg-slate-100">About Myro</a>
      </nav>
      <div class="pt-3 border-t border-slate-100 flex flex-col gap-2">
        <button onclick="openTeacherComingSoonModal(); toggleMobileNav();" class="w-full py-2.5 text-center text-xs font-semibold text-slate-600 border border-slate-200 rounded-xl">
          Teacher Login (In Development)
        </button>
        <a href="/login" onclick="navigateToRoute('/login'); toggleMobileNav(); return false;" class="w-full py-2.5 text-center text-xs font-bold text-navy-900 bg-slate-100 rounded-xl">
          Student Login
        </a>
      </div>
    </div>
  </header>

  <!-- =========================================================================
       2. DYNAMIC PUBLIC ROUTE CONTAINER
       Renders either Homepage or dedicated public sub-pages (/about, /features, /our-impact, /pricing, /trial, /login, /register)
       ========================================================================= -->
  <main id="public-main-content" class="flex-1">

    <!-- =======================================================================
         VIEW: HOMEPAGE (/)
         ======================================================================= -->
    <div id="route-home" class="public-route-view space-y-24 sm:space-y-32 pb-24">
      
      <!-- HERO SECTION -->
      <section class="relative pt-8 sm:pt-14 pb-12 overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            <!-- Left Copy -->
            <div class="lg:col-span-7 space-y-6">
              
              <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-bold tracking-wide">
                <span class="w-2 h-2 rounded-full bg-teal-500"></span>
                <span>Next-Generation Secondary Learning Platform</span>
              </div>

              <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-navy-900 leading-[1.1]">
                Learning that makes sense. <br>
                <span class="text-teal-600">Progress that matters.</span>
              </h1>

              <p class="text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-2xl">
                Myro brings revision, personalised learning, academic progress and intelligent study support together in one place. Built with UK education in mind and a vision to make better learning accessible worldwide.
              </p>

              <!-- Primary CTAs -->
              <div class="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 shadow-md shadow-teal-600/20 transition-all text-center flex items-center justify-center gap-2">
                  <span>Start Your 14-Day Trial</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </a>
                <a href="#features" onclick="scrollToSection('features'); return false;" class="px-6 py-3.5 rounded-xl text-sm font-bold text-navy-900 border border-slate-300 hover:bg-slate-50 transition-all text-center">
                  Explore Myro
                </a>
              </div>

              <!-- Trust Pillars -->
              <div class="pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold text-slate-500">
                <div class="flex items-center gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>14-day free trial</span>
                </div>
                <div class="flex items-center gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>UK GCSE & KS3</span>
                </div>
                <div class="flex items-center gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>£20/mo transparent</span>
                </div>
                <div class="flex items-center gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>No lock-in contract</span>
                </div>
              </div>

            </div>

            <!-- Right: Real Photography Hero Showcase -->
            <div class="lg:col-span-5 relative">
              <div class="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 bg-navy-900 group">
                <!-- Authentic Kenyan Educational Lab Photograph -->
                <img src="assets/kenya_classroom_lab.png" alt="Students in Kenya learning with computer workstations" class="w-full h-[400px] sm:h-[480px] object-cover object-center group-hover:scale-[1.02] transition-transform duration-700">
                
                <!-- Dark Navy Cinematic Vignette Overlay -->
                <div class="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-900/40 to-transparent pointer-events-none"></div>

                <!-- Bottom Caption & Badge -->
                <div class="absolute bottom-0 left-0 right-0 p-6 text-white space-y-2">
                  <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-bold text-teal-300">
                    <i data-lucide="globe" class="w-3.5 h-3.5"></i>
                    <span>Authentic Classroom Photography • Kenya Initiative</span>
                  </div>
                  <p class="text-sm font-bold text-white leading-snug">
                    "Build practical skills. Learn, practice, and show what you can do."
                  </p>
                  <p class="text-xs text-slate-300">
                    Students engaged in practical digital and curriculum mastery.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- SECTION: PURPOSE & INTRODUCTION ("Education should help every learner move forward.") -->
      <section id="why-myro" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div class="rounded-3xl bg-slate-50 border border-slate-200 p-8 sm:p-12 lg:p-16">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div class="lg:col-span-6 space-y-5">
              <div class="text-xs font-bold uppercase tracking-wider text-teal-700">Our Core Mission</div>
              <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900 leading-tight">
                Education should help every learner move forward.
              </h2>
              <p class="text-slate-600 leading-relaxed text-sm sm:text-base">
                Myro is developed to provide an engaging, structured, and supportive learning environment. Too many students struggle to know what to revise, how to improve, or where to begin.
              </p>
              <p class="text-slate-600 leading-relaxed text-sm sm:text-base">
                We combine traditional pedagogical structure with modern educational technology. Our workspace lets students access subject specifications, complete assigned homework with continuous auto-saving, revise difficult topics, and track verifiable progress without distracting gimmicks.
              </p>
              <div class="pt-2">
                <a href="/about" onclick="navigateToRoute('/about'); return false;" class="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800 transition-colors">
                  <span>Read our full UK origin and mission story</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </a>
              </div>
            </div>

            <!-- Right: Actual Learner Hub Preview Component -->
            <div class="lg:col-span-6">
              <div class="rounded-2xl bg-navy-900 p-6 text-white border border-slate-700 shadow-xl space-y-4">
                <div class="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                    <span class="text-xs font-bold text-slate-300">Live Learner Hub Interface</span>
                  </div>
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-teal-300">Year 11 GCSE</span>
                </div>
                
                <div>
                  <h4 class="text-lg font-extrabold text-white">Good evening, <span class="text-teal-300">Mohamed</span></h4>
                  <p class="text-xs text-slate-300 mt-0.5">14-day study streak • 5,020 XP • Platinum Scholar</p>
                </div>

                <!-- Subject Mastery Preview Bars -->
                <div class="space-y-2.5 pt-2">
                  <div class="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1">
                    <div class="flex justify-between text-xs font-semibold">
                      <span>Mathematics (Higher Tier)</span>
                      <span class="font-mono text-teal-400">88% Mastery</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-slate-700 overflow-hidden">
                      <div class="h-full bg-teal-400 rounded-full" style="width: 88%"></div>
                    </div>
                  </div>
                  <div class="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1">
                    <div class="flex justify-between text-xs font-semibold">
                      <span>Chemistry (Triple Science)</span>
                      <span class="font-mono text-teal-400">82% Mastery</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-slate-700 overflow-hidden">
                      <div class="h-full bg-teal-400 rounded-full" style="width: 82%"></div>
                    </div>
                  </div>
                </div>

                <div class="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                  <span class="text-slate-300">Next Task: Quadratic Factorisation</span>
                  <span class="text-teal-400 font-bold">Auto-Saved</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- SECTION: CORE CAPABILITIES ("Everything you need to keep learning.") -->
      <section id="features" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <div class="text-xs font-bold uppercase tracking-wider text-teal-700">Comprehensive Platform</div>
          <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">
            Everything you need to keep learning.
          </h2>
          <p class="text-slate-600 text-sm sm:text-base">
            Structured subject revision, coursework submissions, and verifiable progress metrics engineered specifically for secondary students.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          
          <!-- Panel 1: Personalised Revision -->
          <div class="p-7 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 shadow-sm transition-all space-y-3.5">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <i data-lucide="target" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-navy-900">Personalised Revision</h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Revise through structured diagnostic questions, topic-specific practice, and detailed step-by-step solutions for understanding mistakes.
            </p>
            <span class="inline-block text-[11px] font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">Curriculum-Grounded</span>
          </div>

          <!-- Panel 2: Homework & Assignments -->
          <div class="p-7 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 shadow-sm transition-all space-y-3.5">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <i data-lucide="clipboard-check" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-navy-900">Homework & Coursework</h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Complete assignments in a spacious desktop workspace with continuous auto-saving, mathematical notation, and submission receipts.
            </p>
            <span class="inline-block text-[11px] font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">Continuous Auto-Save</span>
          </div>

          <!-- Panel 3: Academic Progress -->
          <div class="p-7 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 shadow-sm transition-all space-y-3.5">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <i data-lucide="line-chart" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-navy-900">Academic Progress</h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Monitor revision activity, question accuracy, and topic understanding across subjects to target revision where it matters most.
            </p>
            <span class="inline-block text-[11px] font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">Verified Analytics</span>
          </div>

          <!-- Panel 4: AI Study Copilot -->
          <div class="p-7 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 shadow-sm transition-all space-y-3.5">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <i data-lucide="sparkles" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-navy-900">Myro AI Study Copilot</h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              An intelligent learning assistant providing Socratic explanations and exam technique hints—supporting teachers rather than replacing them.
            </p>
            <span class="inline-block text-[11px] font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">Socratic Guidance</span>
          </div>

          <!-- Panel 5: Achievements & Motivation -->
          <div class="p-7 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 shadow-sm transition-all space-y-3.5">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <i data-lucide="award" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-navy-900">Achievements & Honors</h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Earn academic distinction badges and build consistent study habits through verified curriculum revision without gaming gimmicks.
            </p>
            <span class="inline-block text-[11px] font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">Academic Ranks</span>
          </div>

          <!-- Panel 6: Structured Subject Learning -->
          <div class="p-7 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 shadow-sm transition-all space-y-3.5">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <i data-lucide="book-open" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-navy-900">Structured Curriculum</h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Content organised strictly according to UK year groups and examination boards including AQA, Edexcel, and OCR specifications.
            </p>
            <span class="inline-block text-[11px] font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">AQA • Edexcel • OCR</span>
          </div>

        </div>
      </section>

      <!-- SECTION: SUPPORTING DIFFERENT LEARNERS (Key Stages) -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="border-t border-slate-200 pt-16 space-y-12">
          
          <div class="text-center max-w-2xl mx-auto space-y-2">
            <h2 class="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">
              Supporting Every Stage of Secondary Education
            </h2>
            <p class="text-xs sm:text-sm text-slate-500">
              Clear academic pathways adapted to the specific demands of each UK key stage.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-mono font-bold text-teal-700 bg-teal-100/70 px-2 py-0.5 rounded">KEY STAGE 3</span>
                <span class="text-xs font-bold text-slate-500">Years 7–9</span>
              </div>
              <h3 class="text-base font-bold text-navy-900">Foundational Mastery</h3>
              <p class="text-xs text-slate-600 leading-relaxed">
                Building confidence in core mathematical operations, scientific inquiry, and English language analysis to establish strong study habits early.
              </p>
              <div class="text-[11px] font-semibold text-teal-700">✓ Fully Supported in Myro</div>
            </div>

            <div class="p-6 rounded-2xl bg-teal-50/50 border border-teal-200 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-mono font-bold text-teal-800 bg-teal-200/70 px-2 py-0.5 rounded">GCSE FOCUS</span>
                <span class="text-xs font-bold text-slate-700">Years 10–11</span>
              </div>
              <h3 class="text-base font-bold text-navy-900">Exam Preparation & Mocks</h3>
              <p class="text-xs text-slate-600 leading-relaxed">
                Deep revision tailored to higher and foundation tiers. Past paper question formats, mark scheme explanations, and continuous topic mastery tracking.
              </p>
              <div class="text-[11px] font-semibold text-teal-800">✓ Core Live Platform Focus</div>
            </div>

            <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-mono font-bold text-slate-600 bg-slate-200 px-2 py-0.5 rounded">SIXTH FORM & COLLEGE</span>
                <span class="text-xs font-bold text-slate-400">Years 12–13</span>
              </div>
              <h3 class="text-base font-bold text-navy-900">Advanced Qualifications</h3>
              <p class="text-xs text-slate-600 leading-relaxed">
                Future expansion into advanced subject content, independent study techniques, and pre-university preparation.
              </p>
              <div class="text-[11px] font-semibold text-slate-500">Planned Expansion</div>
            </div>

          </div>

        </div>
      </section>

      <!-- SECTION: OUR STORY & UK ORIGINS -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div class="lg:col-span-6 space-y-5">
            <div class="text-xs font-bold uppercase tracking-wider text-teal-700">Our Story</div>
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900 leading-tight">
              Built with a purpose. Designed to reach further.
            </h2>
            <p class="text-slate-600 text-sm sm:text-base leading-relaxed">
              Myro originated in the United Kingdom with a straightforward conviction: educational software should focus on real student comprehension, not just gamified entertainment or administrative tracking.
            </p>
            <p class="text-slate-600 text-sm sm:text-base leading-relaxed">
              Too many learners feel overwhelmed by revision. They know they need to study, but they lack structured guidance on where to begin and how to fix conceptual misunderstandings. Myro provides that structure—grounded in UK curriculum standards and designed to support learners wherever they are.
            </p>
            <div class="pt-2">
              <a href="/about" onclick="navigateToRoute('/about'); return false;" class="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800">
                <span>Learn more about our educational principles</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </a>
            </div>
          </div>

          <div class="lg:col-span-6">
            <div class="relative rounded-3xl overflow-hidden border border-slate-200 shadow-lg">
              <img src="assets/kenya_student_study.png" alt="Student concentrating on coursework at desk" class="w-full h-80 sm:h-96 object-cover object-center">
              <div class="p-6 bg-white border-t border-slate-100">
                <p class="text-xs font-semibold text-slate-700 leading-relaxed">
                  "Our vision begins with better learning experiences in the UK and extends towards greater educational opportunity across borders."
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- SECTION: OUR EDUCATIONAL WORK & VISION IN KENYA -->
      <section id="our-impact" class="bg-navy-950 text-white py-20 sm:py-28">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div class="max-w-3xl space-y-4">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs font-bold tracking-wide">
              <span>International Educational Initiatives</span>
            </div>
            <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              From the UK to Kenya. <br>
              <span class="text-teal-400">A vision for learning without borders.</span>
            </h2>
            <p class="text-slate-300 text-sm sm:text-base leading-relaxed">
              We connect our UK educational roots with international initiatives in Kenya. Our work aims to help students build practical digital literacy, access high-quality educational materials, and cultivate academic confidence in diverse learning environments.
            </p>
          </div>

          <!-- Authentic Photography Showcase Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            <!-- Large Landscape Photo -->
            <div class="lg:col-span-8 rounded-2xl overflow-hidden border border-slate-800 bg-navy-900 shadow-xl relative group">
              <img src="assets/kenya_classroom_lab.png" alt="Students in Kenya learning computer and academic skills" class="w-full h-72 sm:h-96 object-cover group-hover:scale-105 transition-transform duration-500">
              <div class="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-transparent pointer-events-none"></div>
              <div class="absolute bottom-4 left-4 right-4 text-xs text-slate-300">
                <strong class="text-white">Computer Lab Learning • Kenya</strong> — Supporting independent digital revision and curriculum engagement.
              </div>
            </div>

            <!-- Supporting Vertical/Square Photos -->
            <div class="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
              <div class="rounded-2xl overflow-hidden border border-slate-800 bg-navy-900 shadow-xl relative group">
                <img src="assets/student_smiling_outdoor.png" alt="Secondary school student outdoors" class="w-full h-44 lg:h-44 object-cover object-top group-hover:scale-105 transition-transform duration-500">
                <div class="p-3.5 bg-navy-900 text-[11px] text-slate-300">
                  <strong class="text-white">Secondary Education Access</strong> — Empowering learners across secondary school years.
                </div>
              </div>
              <div class="rounded-2xl overflow-hidden border border-slate-800 bg-navy-900 shadow-xl relative group">
                <img src="assets/kenya_student_study.png" alt="Student engaged in focused revision" class="w-full h-44 lg:h-44 object-cover object-center group-hover:scale-105 transition-transform duration-500">
                <div class="p-3.5 bg-navy-900 text-[11px] text-slate-300">
                  <strong class="text-white">Focused Study</strong> — Building critical problem-solving and subject knowledge.
                </div>
              </div>
            </div>

          </div>

          <div class="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-800">
            <p class="text-xs text-slate-400">
              All photography represents authentic classroom environments. No synthetic or AI-generated people are depicted.
            </p>
            <a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" class="text-xs font-bold text-teal-300 hover:text-teal-200 flex items-center gap-1">
              <span>Read more about our global vision</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </a>
          </div>

        </div>
      </section>

      <!-- SECTION: INTERACTIVE PLATFORM PREVIEW -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div class="text-xs font-bold uppercase tracking-wider text-teal-700">Platform Walkthrough</div>
          <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">
            Discover the Myro learning experience.
          </h2>
          <p class="text-slate-600 text-sm sm:text-base">
            Explore the core components designed to support everyday revision, homework, and academic progress.
          </p>
        </div>

        <!-- Interactive Tab Switcher -->
        <div class="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-8">
          
          <div class="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100" id="preview-tab-buttons">
            <button onclick="switchPreviewTab('hub')" id="tab-btn-hub" class="preview-tab-btn px-4 py-2.5 rounded-xl text-xs font-bold bg-navy-900 text-white transition-colors">
              Learner Hub
            </button>
            <button onclick="switchPreviewTab('workspace')" id="tab-btn-workspace" class="preview-tab-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
              Assessment Workspace
            </button>
            <button onclick="switchPreviewTab('revision')" id="tab-btn-revision" class="preview-tab-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
              Revision Centre
            </button>
            <button onclick="switchPreviewTab('progress')" id="tab-btn-progress" class="preview-tab-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
              Academic Progress
            </button>
            <button onclick="switchPreviewTab('copilot')" id="tab-btn-copilot" class="preview-tab-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
              AI Study Copilot
            </button>
          </div>

          <!-- Tab Content Preview Cards -->
          <div id="preview-content-area" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <!-- Injected via JavaScript -->
          </div>

        </div>
      </section>

      <!-- SECTION: 14-DAY FREE TRIAL & PRICING -->
      <section id="pricing" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="rounded-3xl bg-slate-50 border border-slate-200 p-8 sm:p-12 lg:p-16 space-y-12">
          
          <div class="text-center max-w-2xl mx-auto space-y-3">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100/70 text-teal-800 text-xs font-bold tracking-wide">
              <span>Simple, Transparent Subscription</span>
            </div>
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">
              Explore Myro free for 14 days.
            </h2>
            <p class="text-slate-600 text-sm sm:text-base">
              Discover a more organised way to learn, revise and track your progress.
            </p>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-4xl mx-auto">
            
            <!-- Pricing Card -->
            <div class="lg:col-span-6 p-8 rounded-2xl bg-white border-2 border-teal-600 shadow-xl space-y-6">
              <div class="space-y-1">
                <span class="text-xs font-mono font-bold uppercase text-teal-700 bg-teal-50 px-2.5 py-1 rounded">MYRO MONTHLY</span>
                <div class="pt-2 flex items-baseline gap-2">
                  <span class="text-4xl sm:text-5xl font-extrabold text-navy-900">£20</span>
                  <span class="text-slate-500 text-sm font-semibold">/ month</span>
                </div>
                <p class="text-xs text-teal-700 font-bold pt-1">
                  Includes full 14-day free trial on registration
                </p>
              </div>

              <div class="space-y-3 text-xs sm:text-sm text-slate-700 border-t border-slate-100 pt-5">
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>Full access to all GCSE & KS3 subjects</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>Dedicated desktop homework workspace</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>Continuous auto-saving & mathematical input</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>Real-time academic progress analytics</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>Myro AI Study Copilot guidance</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>Cancel anytime with zero cancellation fees</span>
                </div>
              </div>

              <div class="pt-2 space-y-2">
                <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="block w-full py-3.5 rounded-xl text-center text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 shadow-sm transition-all">
                  Start Your 14-Day Free Trial
                </a>
                <p class="text-[11px] text-center text-slate-400">
                  No payment collected today. Cancel anytime before day 14.
                </p>
              </div>
            </div>

            <!-- Transparency / Billing Notes -->
            <div class="lg:col-span-6 space-y-5 text-xs sm:text-sm text-slate-600">
              <h3 class="text-base font-bold text-navy-900">How the 14-Day Trial Works</h3>
              <p class="leading-relaxed">
                When you create your student account, your 14-day trial period begins immediately. You receive unrestricted access to all active learning features, practice diagnostic questions, and subject workspaces.
              </p>
              <p class="leading-relaxed">
                We believe in complete transparency. We do not charge recurring subscriptions without clear, affirmative adult authorisation, and you can cancel your subscription inside Account Settings with one click.
              </p>
              <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
                <div class="font-bold text-navy-900 text-xs">For Parents and Guardians:</div>
                <p class="text-xs text-slate-500 leading-relaxed">
                  Myro complies with the UK GDPR and Age Appropriate Design Code. Payment collection is protected via secure UK banking standards.
                </p>
              </div>
            </div>

          </div>

          <!-- FAQ ACCORDION -->
          <div class="border-t border-slate-200 pt-10 max-w-3xl mx-auto space-y-4">
            <h3 class="text-lg font-bold text-navy-900 text-center mb-6">Frequently Asked Questions</h3>
            
            <div class="space-y-3">
              <details class="group p-4 rounded-xl bg-white border border-slate-200 [&_summary::-webkit-details-marker]:hidden cursor-pointer">
                <summary class="flex items-center justify-between font-bold text-xs sm:text-sm text-navy-900">
                  <span>How long does the trial last?</span>
                  <i data-lucide="chevron-down" class="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform"></i>
                </summary>
                <p class="pt-3 text-xs text-slate-600 leading-relaxed">
                  The trial lasts exactly 14 calendar days from the moment your account is registered. Your remaining days are visibly displayed inside your Learner Hub.
                </p>
              </details>

              <details class="group p-4 rounded-xl bg-white border border-slate-200 [&_summary::-webkit-details-marker]:hidden cursor-pointer">
                <summary class="flex items-center justify-between font-bold text-xs sm:text-sm text-navy-900">
                  <span>What happens when the trial ends?</span>
                  <i data-lucide="chevron-down" class="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform"></i>
                </summary>
                <p class="pt-3 text-xs text-slate-600 leading-relaxed">
                  At the end of your 14 days, you can choose to continue on our £20 monthly plan. If you choose not to subscribe, your account will pause safely with your saved progress and XP preserved.
                </p>
              </details>

              <details class="group p-4 rounded-xl bg-white border border-slate-200 [&_summary::-webkit-details-marker]:hidden cursor-pointer">
                <summary class="flex items-center justify-between font-bold text-xs sm:text-sm text-navy-900">
                  <span>Can I cancel my subscription easily?</span>
                  <i data-lucide="chevron-down" class="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform"></i>
                </summary>
                <p class="pt-3 text-xs text-slate-600 leading-relaxed">
                  Yes, anytime. There are no contracts, minimum commitments, or cancellation fees. You can cancel with a single click inside Account Settings.
                </p>
              </details>

              <details class="group p-4 rounded-xl bg-white border border-slate-200 [&_summary::-webkit-details-marker]:hidden cursor-pointer">
                <summary class="flex items-center justify-between font-bold text-xs sm:text-sm text-navy-900">
                  <span>Which UK examination boards are supported?</span>
                  <i data-lucide="chevron-down" class="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform"></i>
                </summary>
                <p class="pt-3 text-xs text-slate-600 leading-relaxed">
                  Myro questions and syllabi are aligned with major UK exam boards including AQA, Edexcel (Pearson), and OCR across Mathematics, Chemistry, Physics, Biology, English Literature, and Computer Science.
                </p>
              </details>
            </div>
          </div>

        </div>
      </section>

    </div>

    <!-- =======================================================================
         VIEW: ABOUT MYRO (/about)
         ======================================================================= -->
    <div id="route-about" class="public-route-view hidden max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div class="space-y-4">
        <a href="/" onclick="navigateToRoute('/'); return false;" class="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Back to Home</span>
        </a>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">About Myro</h1>
        <p class="text-base text-slate-600 leading-relaxed">
          The story, pedagogical principles, and international vision behind our educational learning platform.
        </p>
      </div>

      <div class="prose prose-slate max-w-none space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
        <h2 class="text-xl font-bold text-navy-900">Who We Are</h2>
        <p>
          Myro is an independent educational technology initiative originating in the United Kingdom. We build software that helps students master secondary curriculum subjects, prepare for examinations with confidence, and develop genuine, lasting subject understanding.
        </p>

        <h2 class="text-xl font-bold text-navy-900">Why We Started</h2>
        <p>
          Throughout our experience with secondary education, one challenge repeatedly surfaced: students often want to do well, but they lack a structured system that breaks revision into manageable, diagnosable steps. Many existing platforms focus on gaming rewards or passive reading. Myro was created to put rigorous active recall, mathematical precision, and continuous auto-saved feedback at the center of the student experience.
        </p>

        <h2 class="text-xl font-bold text-navy-900">Our Educational Philosophy</h2>
        <p>
          We believe learning happens through active problem solving, immediate diagnostics, and understanding why an answer was wrong. Memorising answers without understanding the underlying concepts leads to exam anxiety; mastering the fundamentals gives students lifelong academic independence.
        </p>

        <div class="my-8 rounded-2xl overflow-hidden border border-slate-200">
          <img src="assets/kenya_classroom_lab.png" alt="Classroom learning in Kenya" class="w-full h-72 object-cover">
          <div class="p-4 bg-slate-50 text-xs text-slate-600 font-medium">
            Classroom technology initiative connecting UK educational standards with international opportunities.
          </div>
        </div>

        <h2 class="text-xl font-bold text-navy-900">Our Work in Kenya & Global Ambitions</h2>
        <p>
          While grounded in the rigorous UK GCSE and Key Stage 3 specifications, our ambitions extend internationally. Our educational work connected to Kenya focuses on expanding practical digital literacy and structured study access. We believe every student—regardless of geography—deserves access to high-quality learning tools.
        </p>
      </div>
    </div>

    <!-- =======================================================================
         VIEW: FEATURES (/features)
         ======================================================================= -->
    <div id="route-features" class="public-route-view hidden max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div class="space-y-4">
        <a href="/" onclick="navigateToRoute('/'); return false;" class="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Back to Home</span>
        </a>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">Platform Capabilities & Features</h1>
        <p class="text-base text-slate-600">
          A comprehensive overview of the learning tools engineered inside the Myro learning platform.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-slate-700">
        <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="text-lg font-bold text-navy-900 flex items-center gap-2">
            <i data-lucide="clipboard-check" class="w-5 h-5 text-teal-600"></i>
            <span>Dedicated Assessment Workspace</span>
          </h3>
          <p class="leading-relaxed">
            Students solve homework in a distraction-free desktop view with mathematical notation, dynamic question palettes, and continuous background auto-saving to prevent data loss.
          </p>
        </div>

        <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="text-lg font-bold text-navy-900 flex items-center gap-2">
            <i data-lucide="target" class="w-5 h-5 text-teal-600"></i>
            <span>Curriculum Diagnostic Quizzes</span>
          </h3>
          <p class="leading-relaxed">
            Multi-subject revision engines featuring multi-step mathematical questions, chemical equation balancing, physics formula applications, and historical sources.
          </p>
        </div>

        <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="text-lg font-bold text-navy-900 flex items-center gap-2">
            <i data-lucide="line-chart" class="w-5 h-5 text-teal-600"></i>
            <span>Verifiable Academic Mastery</span>
          </h3>
          <p class="leading-relaxed">
            Track mastery per topic and specification code. Know precisely which units require additional revision prior to mock and final examinations.
          </p>
        </div>

        <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="text-lg font-bold text-navy-900 flex items-center gap-2">
            <i data-lucide="sparkles" class="w-5 h-5 text-teal-600"></i>
            <span>Myro AI Study Copilot</span>
          </h3>
          <p class="leading-relaxed">
            Intelligent revision assistance trained to give concept hints and method walkthroughs without simply handing students unearned answers.
          </p>
        </div>
      </div>
    </div>

    <!-- =======================================================================
         VIEW: OUR IMPACT (/our-impact)
         ======================================================================= -->
    <div id="route-our-impact" class="public-route-view hidden max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div class="space-y-4">
        <a href="/" onclick="navigateToRoute('/'); return false;" class="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Back to Home</span>
        </a>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">Our Educational Impact & Global Vision</h1>
        <p class="text-base text-slate-600">
          Connecting British curriculum excellence with practical educational access in Kenya and internationally.
        </p>
      </div>

      <div class="space-y-8">
        <div class="rounded-3xl overflow-hidden border border-slate-200 shadow-lg">
          <img src="assets/kenya_classroom_lab.png" alt="Classroom lab in Kenya" class="w-full h-80 sm:h-96 object-cover">
        </div>

        <div class="prose prose-slate max-w-none text-sm sm:text-base leading-relaxed space-y-4 text-slate-700">
          <p>
            Educational equality is one of the most pressing global challenges of our time. While technology has advanced rapidly, access to structured, high-quality revision resources remains unequal.
          </p>
          <p>
            Myro's initiatives involving Kenya focus on deploying practical digital tools that help students practice actively, assess their understanding, and build skills relevant to both academic qualifications and future employment.
          </p>
          <p>
            We adhere strictly to factual transparency: we do not claim partnerships or operations that have not been established. Every photograph shown represents real learners in authentic classroom environments.
          </p>
        </div>
      </div>
    </div>

    <!-- =======================================================================
         VIEW: PRICING (/pricing)
         ======================================================================= -->
    <div id="route-pricing" class="public-route-view hidden max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div class="space-y-4 text-center">
        <a href="/" onclick="navigateToRoute('/'); return false;" class="text-xs font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Back to Home</span>
        </a>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">Transparent Educational Pricing</h1>
        <p class="text-base text-slate-600 max-w-xl mx-auto">
          One straightforward subscription. Full access to all features with a 14-day free trial.
        </p>
      </div>

      <div class="max-w-md mx-auto p-8 rounded-3xl bg-white border-2 border-teal-600 shadow-xl space-y-6">
        <div class="text-center space-y-1">
          <span class="text-xs font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded uppercase">FULL PLATFORM ACCESS</span>
          <div class="pt-3 flex items-baseline justify-center gap-2">
            <span class="text-5xl font-extrabold text-navy-900">£20</span>
            <span class="text-slate-500 font-semibold">/ month</span>
          </div>
          <p class="text-xs text-teal-700 font-bold">14-Day Free Trial Included</p>
        </div>

        <div class="space-y-3 text-xs sm:text-sm text-slate-700 border-t border-slate-100 pt-5">
          <div class="flex items-center gap-2.5">
            <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
            <span>All GCSE & KS3 subjects included</span>
          </div>
          <div class="flex items-center gap-2.5">
            <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
            <span>Continuous auto-saving homework workspace</span>
          </div>
          <div class="flex items-center gap-2.5">
            <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
            <span>Diagnostic quizzes & mark schemes</span>
          </div>
          <div class="flex items-center gap-2.5">
            <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
            <span>Myro AI Study Copilot guidance</span>
          </div>
          <div class="flex items-center gap-2.5">
            <i data-lucide="check" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
            <span>Cancel anytime online with 1-click</span>
          </div>
        </div>

        <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="block w-full py-3.5 rounded-xl text-center text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 shadow-sm transition-all">
          Start Your 14-Day Trial
        </a>
      </div>
    </div>

    <!-- =======================================================================
         VIEW: 14-DAY FREE TRIAL REGISTRATION (/trial)
         ======================================================================= -->
    <div id="route-trial" class="public-route-view hidden max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div class="space-y-2 text-center">
        <a href="/" onclick="navigateToRoute('/'); return false;" class="text-xs font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 mb-2">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Back to Home</span>
        </a>
        <h1 class="text-3xl font-extrabold text-navy-900 tracking-tight">Explore Myro free for 14 days</h1>
        <p class="text-xs sm:text-sm text-slate-600">
          Create your student account to begin your 14-day free trial immediately.
        </p>
      </div>

      <div class="p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-5">
        
        <div id="trial-alert-box" class="hidden p-3.5 rounded-xl text-xs font-semibold"></div>

        <form onsubmit="handleTrialRegistration(event)" class="space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">First Name</label>
              <input id="trial-first-name" type="text" required placeholder="e.g. Alex" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
              <input id="trial-last-name" type="text" placeholder="e.g. Taylor" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500">
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Choose a Username</label>
            <input id="trial-username" type="text" required placeholder="e.g. alextaylor" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500">
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">School or Personal Email</label>
            <input id="trial-email" type="email" required placeholder="student@greenwood.sch.uk" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500">
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <input id="trial-password" type="password" required placeholder="At least 6 characters" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500">
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Academic Year Group</label>
            <select id="trial-year" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white">
              <option value="Year 11">Year 11 (GCSE Final Revision & Mocks)</option>
              <option value="Year 10">Year 10 (GCSE Foundation & Core Units)</option>
              <option value="Year 9">Year 9 (Key Stage 3 Transition)</option>
              <option value="Year 8">Year 8 (Key Stage 3)</option>
              <option value="Year 7">Year 7 (Key Stage 3)</option>
            </select>
          </div>

          <div class="p-3.5 rounded-xl bg-teal-50 border border-teal-200/80 text-xs text-teal-900 space-y-1">
            <div class="font-bold">14-Day Free Trial Terms:</div>
            <p class="text-[11px] text-teal-800 leading-relaxed">
              Your 14-day trial starts today with full access. Standard subscription is £20/month thereafter. No immediate payment is required. You can cancel at any time in Account Settings.
            </p>
          </div>

          <button id="trial-submit-btn" type="submit" class="w-full py-3.5 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 shadow-sm transition-all flex items-center justify-center gap-2">
            <span>Start Free 14-Day Trial & Enter Platform</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </form>

        <div class="text-center pt-2 border-t border-slate-100 text-xs text-slate-500">
          Already have an account? 
          <a href="/login" onclick="navigateToRoute('/login'); return false;" class="font-bold text-teal-700 hover:underline">
            Sign in here
          </a>
        </div>
      </div>
    </div>

    <!-- =======================================================================
         VIEW: SPLIT-SCREEN STUDENT LOGIN (/login)
         ======================================================================= -->
    <div id="route-login" class="public-route-view hidden min-h-[calc(100vh-80px)] flex flex-col lg:flex-row">
      
      <!-- Left Split: Deep Navy Branding & Real Photography -->
      <div class="lg:w-1/2 bg-navy-950 text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div class="space-y-6 relative z-10">
          <a href="/" onclick="navigateToRoute('/'); return false;" class="inline-flex items-center gap-2 text-xs font-bold text-teal-400 hover:text-teal-300">
            <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
            <span>Return to Public Website</span>
          </a>
          <div>
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Welcome back to Myro.
            </h2>
            <p class="text-sm text-slate-300 mt-2">
              Sign in to continue your revision, complete homework, and monitor your progress.
            </p>
          </div>
        </div>

        <!-- Center Image Card -->
        <div class="my-8 relative z-10 rounded-2xl overflow-hidden border border-slate-800 bg-navy-900 shadow-2xl">
          <img src="assets/kenya_student_study.png" alt="Student revising coursework" class="w-full h-64 object-cover object-center">
          <div class="p-4 bg-navy-900/90 text-xs text-slate-300 space-y-1">
            <div class="font-bold text-white">Curriculum Focused Learning</div>
            <p class="text-[11px] text-slate-400">GCSE & Key Stage 3 practice aligned with UK examination standards.</p>
          </div>
        </div>

        <div class="text-xs text-slate-400 relative z-10">
          Greenwood Secondary & UK Curriculum Partner Portal
        </div>
      </div>

      <!-- Right Split: Clean Login Form -->
      <div class="lg:w-1/2 bg-white p-8 sm:p-12 lg:p-16 flex items-center justify-center">
        <div class="max-w-md w-full space-y-6">
          
          <div class="space-y-1">
            <h3 class="text-2xl font-extrabold text-navy-900 tracking-tight">Student Sign In</h3>
            <p class="text-xs text-slate-500">Enter your student username, email or owner credentials.</p>
          </div>

          <!-- Alert message box -->
          <div id="login-alert-box" class="hidden p-3.5 rounded-xl text-xs font-semibold"></div>

          <!-- Login Form -->
          <form onsubmit="handleLoginSubmit(event)" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Username or School Email</label>
              <input id="login-identifier" type="text" required placeholder="e.g. mohamed or kingmo" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500">
            </div>

            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="block text-xs font-bold text-slate-700">Password</label>
                <a href="#" onclick="showForgotPasswordHelp(); return false;" class="text-[11px] font-semibold text-teal-700 hover:underline">
                  Forgot Password?
                </a>
              </div>
              <div class="relative">
                <input id="login-password" type="password" required placeholder="••••••••••••" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10">
                <button type="button" onclick="togglePasswordVisibility('login-password')" class="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
                  <i data-lucide="eye" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

            <div class="flex items-center justify-between text-xs">
              <label class="flex items-center gap-2 text-slate-600 cursor-pointer">
                <input type="checkbox" id="login-remember" checked class="w-4 h-4 text-teal-600 rounded">
                <span>Remember me on this device</span>
              </label>
            </div>

            <button id="login-submit-btn" type="submit" class="w-full py-3.5 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 shadow-sm transition-all flex items-center justify-center gap-2">
              <span>Sign In to Learner Hub</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </form>

          <!-- Single Sign-On Options (Clearly noted requirements) -->
          <div class="space-y-3 pt-2">
            <div class="relative flex items-center justify-center">
              <div class="border-t border-slate-200 w-full"></div>
              <span class="bg-white px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider relative">or institutional sign-in</span>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <button onclick="handleOAuthNotice('Google')" class="px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition-colors">
                <svg class="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/></svg>
                <span>Google</span>
              </button>
              <button onclick="handleOAuthNotice('Microsoft')" class="px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition-colors">
                <svg class="w-4 h-4" viewBox="0 0 23 23"><path fill="#f35325" d="M1 1h10v10H1z"/><path fill="#81bc06" d="M12 1h10v10H12z"/><path fill="#05a6f0" d="M1 12h10v10H1z"/><path fill="#ffba08" d="M12 12h10v10H12z"/></svg>
                <span>Microsoft</span>
              </button>
            </div>
            <p id="oauth-status-info" class="hidden text-[11px] text-slate-500 text-center leading-relaxed p-2.5 rounded-lg bg-slate-50 border border-slate-200"></p>
          </div>

          <!-- Bottom Switch to Register -->
          <div class="text-center pt-3 border-t border-slate-100 text-xs text-slate-600">
            Don't have an account yet? 
            <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="font-bold text-teal-700 hover:underline">
              Start 14-day free trial
            </a>
          </div>

        </div>
      </div>

    </div>

  </main>

  <!-- =========================================================================
       3. GLOBAL PUBLIC FOOTER
       ========================================================================= -->
  <footer class="bg-navy-950 text-white border-t border-slate-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        
        <!-- Brand Summary -->
        <div class="lg:col-span-2 space-y-4">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-extrabold text-base">
              M
            </div>
            <span class="text-xl font-extrabold tracking-tight text-white">MYRO</span>
          </div>
          <p class="text-xs text-slate-400 leading-relaxed max-w-sm">
            Myro is a next-generation secondary learning platform bringing personalised revision, continuous homework tracking, and curriculum mastery together. Originating in the UK with a vision for global educational access.
          </p>
          <div class="text-[11px] text-teal-400 font-mono">
            UK Curriculum Standards • DfE Aligned Practice
          </div>
        </div>

        <!-- Navigation Columns -->
        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-200">Platform</h4>
          <ul class="space-y-2 text-xs text-slate-400 font-medium">
            <li><a href="/features" onclick="navigateToRoute('/features'); return false;" class="hover:text-white transition-colors">Core Features</a></li>
            <li><a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="hover:text-white transition-colors">Pricing & Plans</a></li>
            <li><a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="hover:text-white transition-colors">14-Day Free Trial</a></li>
            <li><a href="/app" class="hover:text-white transition-colors">Student Platform</a></li>
          </ul>
        </div>

        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-200">Company</h4>
          <ul class="space-y-2 text-xs text-slate-400 font-medium">
            <li><a href="/about" onclick="navigateToRoute('/about'); return false;" class="hover:text-white transition-colors">About Myro</a></li>
            <li><a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" class="hover:text-white transition-colors">Our Impact in Kenya</a></li>
            <li><a href="#why-myro" onclick="scrollToSection('why-myro'); return false;" class="hover:text-white transition-colors">Why Myro</a></li>
            <li><button onclick="openContactModal()" class="hover:text-white transition-colors text-left">Contact Team</button></li>
          </ul>
        </div>

        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-200">Legal & Privacy</h4>
          <ul class="space-y-2 text-xs text-slate-400 font-medium">
            <li><a href="#privacy" onclick="showLegalNotice('Privacy'); return false;" class="hover:text-white transition-colors">Privacy Policy</a></li>
            <li><a href="#terms" onclick="showLegalNotice('Terms'); return false;" class="hover:text-white transition-colors">Terms of Service</a></li>
            <li><a href="#gdpr" onclick="showLegalNotice('GDPR'); return false;" class="hover:text-white transition-colors">UK GDPR Compliance</a></li>
            <li><a href="#cookies" onclick="showLegalNotice('Cookies'); return false;" class="hover:text-white transition-colors">Cookie Policy</a></li>
          </ul>
        </div>

      </div>

      <div class="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>© 2026 Myro Education. All rights reserved. Designed and engineered for UK secondary students.</p>
        <div class="flex items-center gap-4">
          <span>United Kingdom</span>
          <span>•</span>
          <span>Kenya Initiatives</span>
        </div>
      </div>

    </div>
  </footer>

  <!-- =========================================================================
       4. MODALS: TEACHER COMING SOON, CONTACT, & LEGAL NOTICES
       ========================================================================= -->

  <!-- Modal: Teacher Login (Clearly identified as coming soon) -->
  <div id="modal-teacher-coming-soon" class="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4 fade-in">
      <div class="flex items-start justify-between border-b border-slate-100 pb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
            <i data-lucide="graduation-cap" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-base font-extrabold text-navy-900">Myro for Teachers</h3>
            <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">IN DEVELOPMENT</span>
          </div>
        </div>
        <button onclick="closeTeacherModal()" class="p-1 rounded-lg text-slate-400 hover:text-slate-700">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
        Our dedicated teacher workspace is currently in active development. This upcoming area will support automated homework distribution, class diagnostic insights, and curriculum planning.
      </p>

      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
        <strong class="text-navy-900">School Inquiries:</strong>
        <p>If you are a school leader or teacher interested in early pilot access, please contact our UK educational team.</p>
      </div>

      <div class="pt-2 flex justify-end gap-2">
        <button onclick="closeTeacherModal()" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors">
          Close
        </button>
        <button onclick="closeTeacherModal(); openContactModal();" class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 transition-colors">
          Register Interest
        </button>
      </div>
    </div>
  </div>

  <!-- Modal: Contact & School Inquiries -->
  <div id="modal-contact" class="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4 fade-in">
      <div class="flex items-start justify-between border-b border-slate-100 pb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
            <i data-lucide="mail" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-base font-extrabold text-navy-900">Contact Myro Education</h3>
            <p class="text-xs text-slate-500">UK Support & School Partnerships</p>
          </div>
        </div>
        <button onclick="closeContactModal()" class="p-1 rounded-lg text-slate-400 hover:text-slate-700">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="space-y-3 text-xs sm:text-sm text-slate-600">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <strong class="text-navy-900 block mb-0.5">Student & Account Support:</strong>
          <span>support@myro.internal • Greenwood Secondary Desk</span>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <strong class="text-navy-900 block mb-0.5">School Partnerships & Pilots:</strong>
          <span>partnerships@myro.internal • London & Nairobi Offices</span>
        </div>
      </div>

      <div class="pt-2 flex justify-end">
        <button onclick="closeContactModal()" class="px-5 py-2 rounded-xl text-xs font-bold text-navy-900 bg-slate-100 hover:bg-slate-200 transition-colors">
          Close
        </button>
      </div>
    </div>
  </div>

  <!-- =========================================================================
       5. JAVASCRIPT: ROUTING, AUTHENTICATION & INTERACTIVE PREVIEWS
       ========================================================================= -->
  <script>
    // Tabbed Preview Data
    const PREVIEW_DATA = {
      'hub': {
        title: 'Learner Hub Dashboard',
        desc: 'A structured, personalised workspace greeting students by name, tracking daily study streaks, and showing immediate homework deadlines and recent progress.',
        badge: 'Core Student Workspace',
        features: ['Personalised first-name greeting', 'Consecutive study streak tracker', 'One-click "Continue where you left off"', 'GCSE subject mastery bars'],
        previewHtml: \`
          <div class="rounded-2xl bg-navy-900 p-6 text-white border border-slate-700 space-y-4">
            <div class="flex items-center justify-between border-b border-slate-800 pb-2">
              <span class="text-xs font-bold text-teal-300">Learner Hub Active View</span>
              <span class="text-[10px] font-mono text-slate-400">Year 11 GCSE</span>
            </div>
            <div class="space-y-1">
              <div class="text-xl font-extrabold text-white">Good evening, <span class="text-teal-300">Mohamed</span></div>
              <p class="text-xs text-slate-300">14-Day Study Streak • Level 14 Platinum Scholar (5,020 XP)</p>
            </div>
            <div class="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
              <span class="font-bold text-white">Mathematics: Quadratic Equations</span>
              <span class="text-teal-400 font-bold">Due Tomorrow</span>
            </div>
          </div>
        \`
      },
      'workspace': {
        title: 'Dedicated Assessment Workspace',
        desc: 'Replaces narrow popup windows with a full desktop assessment layout. Variable teacher question counts (10, 8, etc.), mathematical notation, and continuous background autosave.',
        badge: 'Coursework Environment',
        features: ['Continuous auto-saving indicator', 'Full question palette jump grid (1 to N)', 'Proper mathematical formatting (x², fractions)', 'Pre-submission review modal'],
        previewHtml: \`
          <div class="rounded-2xl bg-slate-50 p-6 border border-slate-300 text-slate-800 space-y-4">
            <div class="flex items-center justify-between border-b border-slate-200 pb-2 text-xs">
              <span class="font-mono font-bold text-teal-700">MATHEMATICS (Edexcel 1MA1)</span>
              <span class="text-emerald-700 font-bold flex items-center gap-1"><i data-lucide="check-circle" class="w-3.5 h-3.5"></i> All changes saved</span>
            </div>
            <div class="space-y-2">
              <span class="text-xs font-mono font-bold text-slate-500">Question 3 of 10</span>
              <p class="text-sm font-bold text-navy-900">Factorise fully: 4x² - 49</p>
              <div class="p-2.5 rounded-lg bg-teal-50 border border-teal-300 text-xs font-semibold text-teal-900">
                (2x - 7)(2x + 7) ✓ Saved
              </div>
            </div>
          </div>
        \`
      },
      'revision': {
        title: 'Revision Centre & Flashcards',
        desc: 'Curriculum-grounded diagnostic practice with step-by-step explanations, active study timers, and verified recall checklists for GCSE subjects.',
        badge: 'Active Recall Engine',
        features: ['Diagnostic quizzes with instant feedback', 'Concept hints that guide without spoiling', 'Curriculum specification checklists', 'XP awards per verified session'],
        previewHtml: \`
          <div class="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm space-y-3">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">Diagnostic Quiz</span>
              <span class="font-mono text-slate-500">+20 XP Per Question</span>
            </div>
            <h4 class="text-sm font-bold text-navy-900">Chemistry: Halogen Displacement Reactions</h4>
            <p class="text-xs text-slate-600">Why does chlorine displace bromine from potassium bromide solution?</p>
            <div class="text-xs font-semibold text-teal-700 bg-teal-50 p-2.5 rounded-lg">
              Chlorine is more reactive as it attracts incoming electrons more strongly.
            </div>
          </div>
        \`
      },
      'progress': {
        title: 'Academic Progress & Analytics',
        desc: 'Verifiable mastery indices across enrolled subjects. Track total study minutes, sessions completed, and topic-level accuracy without inflated stats.',
        badge: 'Analytics Engine',
        features: ['Subject mastery bars (0 to 100%)', 'Completed sessions and study duration', 'Topic breakdown of strengths and weaknesses', 'Verified grade tier calculation'],
        previewHtml: \`
          <div class="rounded-2xl bg-slate-900 p-6 text-white space-y-4">
            <div class="text-xs font-bold text-slate-300 border-b border-slate-800 pb-2">Academic Mastery Summary</div>
            <div class="grid grid-cols-2 gap-3 text-center">
              <div class="p-3 rounded-xl bg-slate-800/80">
                <div class="text-xl font-mono font-bold text-teal-400">88%</div>
                <div class="text-[10px] text-slate-400">Maths Mastery</div>
              </div>
              <div class="p-3 rounded-xl bg-slate-800/80">
                <div class="text-xl font-mono font-bold text-teal-400">85%</div>
                <div class="text-[10px] text-slate-400">Biology Mastery</div>
              </div>
            </div>
          </div>
        \`
      },
      'copilot': {
        title: 'Myro AI Study Copilot',
        desc: 'An interactive study assistant specifically trained on UK secondary specifications to answer curriculum questions and guide revision technique.',
        badge: 'Educational AI',
        features: ['Socratic guidance method', 'Spec-aligned topic walkthroughs', 'Exam technique recommendations', 'Safe, teacher-aligned environment'],
        previewHtml: \`
          <div class="rounded-2xl bg-slate-50 p-6 border border-slate-200 space-y-3">
            <div class="flex items-center gap-2 text-xs font-bold text-teal-700">
              <i data-lucide="sparkles" class="w-4 h-4"></i>
              <span>Myro Copilot Prompt</span>
            </div>
            <p class="text-xs font-semibold text-navy-900">"How do I remember the difference between ionic and covalent bonding?"</p>
            <p class="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed">
              <strong>Copilot:</strong> "Think of ionic bonding as electron transfer between a metal and a non-metal, forming charged ions. Covalent bonding is electron sharing between non-metal atoms."
            </p>
          </div>
        \`
      }
    };

    function switchPreviewTab(tabKey) {
      const data = PREVIEW_DATA[tabKey] || PREVIEW_DATA['hub'];
      
      // Update buttons
      document.querySelectorAll('.preview-tab-btn').forEach(btn => {
        btn.className = "preview-tab-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors whitespace-nowrap";
      });
      const activeBtn = document.getElementById(\`tab-btn-\${tabKey}\`);
      if (activeBtn) {
        activeBtn.className = "preview-tab-btn px-4 py-2.5 rounded-xl text-xs font-bold bg-navy-900 text-white transition-colors whitespace-nowrap shadow-xs";
      }

      // Render content
      const container = document.getElementById('preview-content-area');
      if (container) {
        container.innerHTML = \`
          <div class="lg:col-span-6 space-y-4">
            <span class="text-xs font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded">\${data.badge}</span>
            <h3 class="text-2xl font-extrabold text-navy-900">\${data.title}</h3>
            <p class="text-slate-600 text-xs sm:text-sm leading-relaxed">\${data.desc}</p>
            <ul class="space-y-2 pt-2">
              \${data.features.map(f => \`
                <li class="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <i data-lucide="check-circle" class="w-4 h-4 text-teal-600 flex-shrink-0"></i>
                  <span>\${f}</span>
                </li>
              \`).join('')}
            </ul>
          </div>
          <div class="lg:col-span-6">
            \${data.previewHtml}
          </div>
        \`;
        lucide.createIcons();
      }
    }

    // =========================================================================
    // ROUTING ENGINE (/, /about, /features, /our-impact, /pricing, /trial, /login)
    // =========================================================================

    function navigateToRoute(path, updateHistory = true) {
      // Clean path
      let route = path.toLowerCase().split('?')[0].split('#')[0] || '/';
      if (route.endsWith('/') && route.length > 1) route = route.slice(0, -1);

      // Hide all route views
      document.querySelectorAll('.public-route-view').forEach(v => v.classList.add('hidden'));

      let targetViewId = 'route-home';
      if (route === '/about') targetViewId = 'route-about';
      else if (route === '/features') targetViewId = 'route-features';
      else if (route === '/our-impact') targetViewId = 'route-our-impact';
      else if (route === '/pricing') targetViewId = 'route-pricing';
      else if (route === '/trial' || route === '/register') targetViewId = 'route-trial';
      else if (route === '/login') targetViewId = 'route-login';

      const targetEl = document.getElementById(targetViewId);
      if (targetEl) {
        targetEl.classList.remove('hidden');
        targetEl.classList.add('fade-in');
      }

      // Update Nav Link Highlights
      document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('data-route') === route) {
          link.classList.add('text-teal-700', 'font-extrabold');
          link.classList.remove('text-slate-600');
        } else {
          link.classList.remove('text-teal-700', 'font-extrabold');
          link.classList.add('text-slate-600');
        }
      });

      if (updateHistory) {
        window.history.pushState({ route }, '', route);
      }

      window.scrollTo(0, 0);
      lucide.createIcons();
    }

    window.addEventListener('popstate', (e) => {
      const path = window.location.pathname || '/';
      navigateToRoute(path, false);
    });

    function scrollToSection(sectionId) {
      // If not on homepage, first navigate home
      const homeView = document.getElementById('route-home');
      if (homeView.classList.contains('hidden')) {
        navigateToRoute('/');
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      } else {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }

    function toggleMobileNav() {
      const drawer = document.getElementById('mobile-nav-drawer');
      if (drawer) drawer.classList.toggle('hidden');
    }

    // =========================================================================
    // AUTHENTICATION LOGIC (Login, Register & Session Handling)
    // =========================================================================

    async function handleLoginSubmit(e) {
      e.preventDefault();
      const identifier = document.getElementById('login-identifier')?.value?.trim();
      const password = document.getElementById('login-password')?.value;
      const btn = document.getElementById('login-submit-btn');
      const alertBox = document.getElementById('login-alert-box');

      if (!identifier || !password) return;

      btn.disabled = true;
      btn.innerHTML = '<i data-lucide="loader" class="w-4 h-4 animate-spin"></i><span>Signing in...</span>';
      lucide.createIcons();
      alertBox.classList.add('hidden');

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          alertBox.className = "p-3.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 block";
          alertBox.innerText = "Authentication successful! Redirecting to your Learner Hub...";
          
          setTimeout(() => {
            window.location.href = data.redirect || '/app';
          }, 600);
          return;
        } else {
          alertBox.className = "p-3.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 block";
          alertBox.innerText = data.error || "Invalid username or password. Please check your credentials.";
        }
      } catch (err) {
        alertBox.className = "p-3.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 block";
        alertBox.innerText = "Network error. Could not connect to authentication service.";
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>Sign In to Learner Hub</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
        lucide.createIcons();
      }
    }

    async function handleTrialRegistration(e) {
      e.preventDefault();
      const first = document.getElementById('trial-first-name')?.value?.trim();
      const last = document.getElementById('trial-last-name')?.value?.trim();
      const username = document.getElementById('trial-username')?.value?.trim();
      const email = document.getElementById('trial-email')?.value?.trim();
      const password = document.getElementById('trial-password')?.value;
      const year = document.getElementById('trial-year')?.value;

      const btn = document.getElementById('trial-submit-btn');
      const alertBox = document.getElementById('trial-alert-box');

      btn.disabled = true;
      btn.innerHTML = '<i data-lucide="loader" class="w-4 h-4 animate-spin"></i><span>Creating student account...</span>';
      lucide.createIcons();
      alertBox.classList.add('hidden');

      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstName: first,
            lastName: last,
            username,
            email,
            password,
            yearGroup: year
          })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          alertBox.className = "p-3.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 block";
          alertBox.innerText = "Registration complete! Your 14-day free trial is now active. Entering Myro...";
          setTimeout(() => {
            window.location.href = data.redirect || '/app';
          }, 800);
          return;
        } else {
          alertBox.className = "p-3.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 block";
          alertBox.innerText = data.error || "Registration failed. Please check the provided information.";
        }
      } catch (err) {
        alertBox.className = "p-3.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 block";
        alertBox.innerText = "Network error. Please try again.";
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>Start Free 14-Day Trial & Enter Platform</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
        lucide.createIcons();
      }
    }

    function togglePasswordVisibility(fieldId) {
      const el = document.getElementById(fieldId);
      if (el) {
        el.type = (el.type === 'password') ? 'text' : 'password';
      }
    }

    function handleOAuthNotice(provider) {
      const info = document.getElementById('oauth-status-info');
      if (info) {
        info.innerText = \`School Single Sign-On with \${provider} requires institutional Google Workspace or Microsoft 365 OAuth tenant integration. For direct access, please enter your registered username or email credentials above.\`;
        info.classList.remove('hidden');
      }
    }

    function showForgotPasswordHelp() {
      alert("Password Reset:\\n\\nIf you are a student, please ask your school administrator or teacher to issue a password reset. Platform administrators can reset passwords via the backend management utility.");
    }

    // Teacher & Contact Modals
    function openTeacherComingSoonModal() {
      document.getElementById('modal-teacher-coming-soon')?.classList.remove('hidden');
      lucide.createIcons();
    }
    function closeTeacherModal() {
      document.getElementById('modal-teacher-coming-soon')?.classList.add('hidden');
    }

    function openContactModal() {
      document.getElementById('modal-contact')?.classList.remove('hidden');
      lucide.createIcons();
    }
    function closeContactModal() {
      document.getElementById('modal-contact')?.classList.add('hidden');
    }

    function showLegalNotice(type) {
      alert(\`Myro Educational Platform — \${type} Notice\\n\\nMyro complies with the UK Data Protection Act 2018, UK GDPR, and DfE statutory guidelines. Student assessment data is encrypted and accessible only to verified school accounts.\`);
    }

    // Check if user is already authenticated
    async function checkExistingSession() {
      try {
        const res = await fetch('/api/auth/session');
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            // User already has an active session
            console.log('Active session detected for:', data.user.username);
          }
        }
      } catch (e) {}
    }

    // Initialization
    document.addEventListener('DOMContentLoaded', () => {
      lucide.createIcons();
      switchPreviewTab('hub');
      checkExistingSession();

      // Route based on URL pathname
      const currentPath = window.location.pathname || '/';
      if (currentPath !== '/') {
        navigateToRoute(currentPath, false);
      }
    });
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, 'index.html'), publicHtml, 'utf8');
console.log('✓ Official Myro Public Website index.html successfully generated! Length:', publicHtml.length);

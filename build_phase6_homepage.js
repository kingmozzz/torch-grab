const fs = require('fs');

const htmlContent = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Myro — Learning for Africa. Starting in Kenya.</title>
  <meta name="description" content="A better future begins with learning. Myro brings personalised learning, curriculum-based revision and intelligent study support together for learners in Kenya, with a vision to reach across Africa.">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23128F88' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-0-5H20'/></svg>">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="/lucide.min.js"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=JetBrains+Mono:wght@400;500;600&display=swap');
    
    :root {
      --color-navy: #0B2341;
      --color-navy-dark: #07172B;
      --color-teal: #128F88;
      --color-teal-dark: #0D756F;
      --color-teal-light: #F0FDFA;
      --color-offwhite: #F8F9F7;
      --color-warm-neutral: #F1EFEA;
      --color-text-dark: #182235;
      --color-text-muted: #526071;
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: var(--color-offwhite);
      color: var(--color-text-dark);
      overflow-x: hidden;
      letter-spacing: -0.011em;
    }

    .font-mono-code {
      font-family: 'JetBrains Mono', monospace;
    }

    /* Subtle Architectural Shadows */
    .shadow-editorial {
      box-shadow: 0 12px 32px -8px rgba(11, 35, 65, 0.08), 0 4px 12px -2px rgba(11, 35, 65, 0.04);
    }
    .shadow-editorial-lg {
      box-shadow: 0 24px 48px -12px rgba(11, 35, 65, 0.12), 0 8px 24px -4px rgba(11, 35, 65, 0.06);
    }
    .shadow-login-card {
      box-shadow: 0 25px 60px -15px rgba(7, 23, 43, 0.40), 0 0 1px 1px rgba(255, 255, 255, 0.35);
    }

    /* Staggered Hero Entrance Animations */
    @keyframes heroFadeUp {
      from {
        opacity: 0;
        transform: translateY(18px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @keyframes heroScaleReveal {
      from {
        opacity: 0;
        transform: scale(0.985) translateY(12px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }
    @keyframes loginCardFadeUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .hero-animate-1 { animation: heroFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .hero-animate-2 { animation: heroFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards; opacity: 0; }
    .hero-animate-3 { animation: heroFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; opacity: 0; }
    .hero-animate-photo { animation: heroScaleReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.25s forwards; opacity: 0; }
    
    .login-animate-card { animation: loginCardFadeUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards; opacity: 0; }

    /* Scroll-Triggered Reveal Animations */
    .reveal-on-scroll {
      opacity: 0;
      transform: translateY(22px);
      transition: opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
      will-change: opacity, transform;
    }
    .reveal-on-scroll.is-revealed {
      opacity: 1;
      transform: translateY(0);
    }

    /* Interactive Showcase Pane Crossfade */
    .showcase-pane {
      transition: opacity 0.35s ease, transform 0.35s ease;
    }
    .showcase-pane.hidden-pane {
      opacity: 0;
      transform: scale(0.99);
      pointer-events: none;
      position: absolute;
      inset: 0;
    }
    .showcase-pane.active-pane {
      opacity: 1;
      transform: scale(1);
      position: relative;
    }

    /* Subpage Route Display */
    .page-route { display: none; }
    .page-route.active { display: block; }

    /* Offset for sticky header anchor scrolls */
    .scroll-anchor-target {
      scroll-margin-top: 5.5rem;
    }

    /* Full-Screen Immersive Login Background */
    .login-immersive-bg {
      background-image: linear-gradient(135deg, rgba(11, 35, 65, 0.82) 0%, rgba(7, 23, 43, 0.90) 100%), url('/assets/images/classroom_computer_lab.png');
      background-size: cover;
      background-position: center 35%;
      background-repeat: no-repeat;
    }

    /* Respect Reduced Motion */
    @media (prefers-reduced-motion: reduce) {
      .hero-animate-1, .hero-animate-2, .hero-animate-3, .hero-animate-photo, 
      .login-animate-card, .reveal-on-scroll, .showcase-pane {
        animation: none !important;
        transition: none !important;
        opacity: 1 !important;
        transform: none !important;
      }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col antialiased">

  <!-- ========================================================================= -->
  <!-- 1. GLOBAL STICKY NAVBAR -->
  <!-- ========================================================================= -->
  <header class="sticky top-0 z-50 bg-[#F8F9F7]/92 backdrop-blur-md border-b border-slate-200/80 transition-all duration-300" id="main-header">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
      
      <!-- Brand Logo -->
      <a href="/" onclick="navigateToRoute('/'); return false;" class="flex items-center gap-3.5 group">
        <div class="w-10 h-10 rounded-xl bg-[#0B2341] flex items-center justify-center text-white font-extrabold text-lg shadow-sm group-hover:bg-[#128F88] transition duration-200">
          M
        </div>
        <div class="flex flex-col">
          <span class="text-xl font-extrabold tracking-tight text-[#0B2341] leading-none">MYRO</span>
          <span class="text-[10px] font-bold text-[#128F88] tracking-wider uppercase mt-1">Learning for Africa</span>
        </div>
      </a>

      <!-- Desktop Navigation Links -->
      <nav class="hidden md:flex items-center gap-8 text-[13px] font-semibold text-slate-600">
        <a href="/" onclick="navigateToRoute('/'); return false;" class="hover:text-[#0B2341] transition">Home</a>
        <a href="#story" onclick="scrollToId('story'); return false;" class="hover:text-[#0B2341] transition">Why Myro</a>
        <a href="#features" onclick="scrollToId('features'); return false;" class="hover:text-[#0B2341] transition">Learning Areas</a>
        <a href="#kenya" onclick="scrollToId('kenya'); return false;" class="hover:text-[#0B2341] transition">Our Impact</a>
        <a href="#pricing" onclick="scrollToId('pricing'); return false;" class="hover:text-[#0B2341] transition">Pricing</a>
      </nav>

      <!-- Auth & Action CTAs -->
      <div class="flex items-center gap-3">
        <!-- Teacher Login: Informational Modal Trigger -->
        <button onclick="openTeacherModal()" class="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0B2341] py-2 px-3 rounded-lg hover:bg-slate-200/50 transition">
          <i data-lucide="lock" class="w-3.5 h-3.5 text-slate-400"></i>
          Teacher Login
          <span class="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">In Dev</span>
        </button>

        <!-- Student Login Button -->
        <a href="/login" onclick="navigateToRoute('/login'); return false;" class="hidden sm:inline-flex items-center text-xs font-bold text-[#0B2341] hover:text-[#128F88] py-2.5 px-4 rounded-xl transition">
          Student Login
        </a>

        <!-- Primary Trial CTA -->
        <button onclick="openTrialRegisterModal()" class="inline-flex items-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold py-2.5 px-5 rounded-xl shadow-sm transition transform hover:-translate-y-0.5 active:translate-y-0 group">
          <span>Start 14-Day Trial</span>
          <i data-lucide="arrow-right" class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition duration-200"></i>
        </button>

        <!-- Mobile Menu Toggle -->
        <button onclick="toggleMobileNav()" class="md:hidden p-2 text-slate-700 hover:text-[#0B2341] rounded-lg focus:outline-none" aria-label="Toggle navigation menu">
          <i data-lucide="menu" id="mobile-menu-icon" class="w-6 h-6"></i>
        </button>
      </div>

    </div>

    <!-- Mobile Navigation Drawer -->
    <div id="mobile-nav-drawer" class="hidden md:hidden bg-white border-b border-slate-200 px-6 py-6 space-y-4">
      <nav class="flex flex-col space-y-3 text-sm font-semibold text-slate-700">
        <a href="/" onclick="navigateToRoute('/'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Home</a>
        <a href="#story" onclick="scrollToId('story'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Why Myro</a>
        <a href="#features" onclick="scrollToId('features'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Learning Areas</a>
        <a href="#kenya" onclick="scrollToId('kenya'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Our Impact</a>
        <a href="#pricing" onclick="scrollToId('pricing'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Pricing</a>
      </nav>
      <div class="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
        <a href="/login" onclick="navigateToRoute('/login'); toggleMobileNav(); return false;" class="w-full text-center text-xs font-bold text-[#0B2341] py-2.5 rounded-xl border border-slate-300">
          Student Login
        </a>
        <button onclick="openTeacherModal(); toggleMobileNav();" class="w-full text-center text-xs font-semibold text-slate-600 py-2">
          Teacher Portal (In Development)
        </button>
      </div>
    </div>
  </header>

  <!-- ========================================================================= -->
  <!-- 2. MAIN CONTENT WRAPPER -->
  <!-- ========================================================================= -->
  <main class="flex-1">

    <!-- ======================================================================= -->
    <!-- ROUTE: HOMEPAGE (/) -->
    <!-- ======================================================================= -->
    <div id="route-home" class="page-route active">

      <!-- ===================================================================== -->
      <!-- SECTION A: HERO EXPERIENCE WITH AUTHENTIC PHOTOGRAPHY                 -->
      <!-- ===================================================================== -->
      <section class="relative pt-12 pb-20 md:pt-16 md:pb-28 overflow-hidden bg-[#F8F9F7]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <!-- Top Positioning Pill -->
          <div class="hero-animate-1 flex items-center justify-center sm:justify-start">
            <div class="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-200/60 border border-slate-300/80 text-[#0B2341] text-xs font-semibold">
              <span class="w-2 h-2 rounded-full bg-[#128F88]"></span>
              <span>Built for Kenya. Created with Africa in mind.</span>
            </div>
          </div>

          <!-- Hero Grid Layout -->
          <div class="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            
            <div class="lg:col-span-7 hero-animate-2 text-left">
              <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#0B2341] tracking-tight leading-[1.08]">
                A better future <br class="hidden sm:inline">begins with learning.
              </h1>
              
              <p class="mt-6 text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl font-normal">
                Myro brings personalised learning, curriculum-based revision and intelligent study support together for learners in Kenya, with a vision to reach across Africa.
              </p>

              <!-- Hero CTAs -->
              <div class="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 hero-animate-3">
                <button onclick="openTrialRegisterModal()" class="inline-flex items-center justify-center gap-2.5 bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-bold py-3.5 px-7 rounded-xl shadow-editorial transition transform hover:-translate-y-0.5 active:translate-y-0 group">
                  <span>Start Your 14-Day Trial</span>
                  <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-0.5 transition duration-200"></i>
                </button>
                <a href="#story" onclick="scrollToId('story'); return false;" class="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-[#0B2341] border border-slate-300 text-sm font-semibold py-3.5 px-6 rounded-xl transition">
                  <span>Explore Myro</span>
                  <i data-lucide="chevron-down" class="w-4 h-4 text-slate-400"></i>
                </a>
              </div>

              <!-- Framework & Alignment Strip -->
              <div class="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-4 text-left">
                <div>
                  <div class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Framework</div>
                  <div class="text-xs font-bold text-[#0B2341] mt-0.5">Kenyan 2–6–3–3 CBC</div>
                </div>
                <div>
                  <div class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Curriculum</div>
                  <div class="text-xs font-bold text-[#0B2341] mt-0.5">KICD Aligned</div>
                </div>
                <div>
                  <div class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Assessment</div>
                  <div class="text-xs font-bold text-[#0B2341] mt-0.5">KNEC Rubrics (EE–BE)</div>
                </div>
              </div>
            </div>

            <!-- Master Photograph: Image A (Science Student Concentration) -->
            <div class="lg:col-span-5 hero-animate-photo">
              <div class="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-300/80 shadow-editorial-lg bg-slate-900 group">
                <img 
                  src="/assets/images/hero_student_science.png" 
                  alt="Kenyan student concentrating on practical written work in a science classroom" 
                  class="w-full h-[320px] sm:h-[420px] lg:h-[460px] object-cover object-center transition duration-500 group-hover:scale-102"
                  loading="eager"
                />
                
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B2341]/90 via-transparent to-transparent pointer-events-none"></div>

                <!-- Architectural Metadata Badges -->
                <div class="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm text-left">
                  <div class="text-[9px] font-bold uppercase tracking-wider text-slate-400">Focus & Scholarship</div>
                  <div class="text-xs font-bold text-[#0B2341]">Junior School Preparation</div>
                </div>

                <div class="absolute bottom-4 left-4 right-4 text-white text-left">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span class="text-[11px] font-bold uppercase tracking-wider text-teal-200">Active Study Session</span>
                  </div>
                  <p class="text-xs sm:text-sm text-slate-200 leading-snug font-medium">
                    Concentrated academic effort in a Kenyan science learning environment.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- SECTION B: INTRODUCTION TO MYRO (EDITORIAL STORYTELLING)               -->
      <!-- ===================================================================== -->
      <section id="story" class="scroll-anchor-target py-20 md:py-28 bg-[#F1EFEA] border-y border-slate-200/80">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            
            <!-- Left Headline & Narrative -->
            <div class="lg:col-span-5 text-left reveal-on-scroll">
              <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Educational Purpose</span>
              <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B2341] tracking-tight leading-tight mt-3">
                Learning should open doors, not create barriers.
              </h2>
              <div class="w-16 h-1 bg-[#128F88] rounded-full mt-6"></div>
              <p class="mt-6 text-base text-slate-700 leading-relaxed font-normal">
                Too often, revision is reduced to mechanical memorisation: copying answers without grasping underlying principles, cramming past questions under anxiety, and moving forward with unresolved conceptual gaps.
              </p>
            </div>

            <!-- Right Pedagogical Contrast Cards -->
            <div class="lg:col-span-7 space-y-6 text-left reveal-on-scroll">
              
              <div class="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
                <h3 class="text-lg font-bold text-[#0B2341] flex items-center gap-2.5">
                  <i data-lucide="check-circle-2" class="w-5 h-5 text-[#128F88]"></i>
                  The Myro Learning Approach
                </h3>
                <p class="text-sm sm:text-base text-slate-600 leading-relaxed mt-3">
                  We aim to help learners develop genuine understanding through structured curriculum content, active diagnostic practice, meaningful instant feedback, and accessible technology designed specifically for Kenyan learning areas.
                </p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div class="bg-white/90 p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div class="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-[#128F88] mb-3">
                    <i data-lucide="compass" class="w-4 h-4"></i>
                  </div>
                  <h4 class="text-sm font-bold text-[#0B2341]">Concept-First Clarity</h4>
                  <p class="text-xs text-slate-600 leading-relaxed mt-1.5">
                    Every practice problem unpacks the scientific, mathematical, or grammatical principles behind the correct answer.
                  </p>
                </div>

                <div class="bg-white/90 p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div class="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-[#128F88] mb-3">
                    <i data-lucide="languages" class="w-4 h-4"></i>
                  </div>
                  <h4 class="text-sm font-bold text-[#0B2341]">Natural Bilingualism</h4>
                  <p class="text-xs text-slate-600 leading-relaxed mt-1.5">
                    Fluently supports English and Kiswahili Sanifu (*ngeli za nomino, sarufi, methali*), reflecting real classroom communication.
                  </p>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- SECTION C: HOW MYRO HELPS (FEATURE-LED PANELS)                         -->
      <!-- ===================================================================== -->
      <section id="features" class="scroll-anchor-target py-20 md:py-28 bg-[#FFFFFF] border-b border-slate-200/80">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="max-w-3xl text-left reveal-on-scroll">
            <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Architected for Understanding</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-[#0B2341] tracking-tight mt-2">
              Comprehensive tools designed for real educational progress.
            </h2>
            <p class="text-base text-slate-600 mt-3 leading-relaxed">
              Every feature in Myro is tied directly to the learning areas, competencies, and assessment standards of Kenya's educational framework.
            </p>
          </div>

          <!-- Feature 1: Curriculum-Based Learning (KICD CBC Structure) -->
          <div class="mt-14 bg-[#F8F9F7] rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-editorial text-left reveal-on-scroll">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div class="lg:col-span-6 space-y-4">
                <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#128F88] bg-teal-50 px-3 py-1 rounded-lg">
                  <i data-lucide="layers" class="w-3.5 h-3.5"></i>
                  National Framework
                </div>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-[#0B2341] tracking-tight">
                  Curriculum-Based Learning: The 2–6–3–3 CBC Standard
                </h3>
                <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  Myro is structured precisely around Kenya's official Competency-Based Curriculum approved by the Kenya Institute of Curriculum Development (KICD).
                </p>
                <div class="pt-2 grid grid-cols-2 gap-3 text-xs">
                  <div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <span class="font-bold text-[#0B2341]">Junior School (Grades 7–9)</span>
                    <p class="text-slate-500 text-[11px] mt-1">Core priority with preparation for the national KJSEA candidate examination.</p>
                  </div>
                  <div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <span class="font-bold text-[#0B2341]">Senior School Pathways</span>
                    <p class="text-slate-500 text-[11px] mt-1">Specialised tracks in STEM, Social Sciences, and Arts & Sports Science.</p>
                  </div>
                </div>
              </div>
              <div class="lg:col-span-6">
                <div class="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900 group">
                  <img src="/assets/images/showcase_learning_areas.png" alt="Myro Learning Areas Directory showing KICD CBC subjects" class="w-full h-auto object-cover transition duration-300 group-hover:scale-101" />
                </div>
              </div>
            </div>
          </div>

          <!-- Feature 2: Revision Built for Understanding -->
          <div class="mt-8 bg-[#F8F9F7] rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-editorial text-left reveal-on-scroll">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div class="lg:col-span-6 order-2 lg:order-1">
                <div class="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900 group">
                  <img src="/assets/images/showcase_revision.png" alt="Myro Revision Centre showing step-by-step diagnostic question with KES commercial arithmetic" class="w-full h-auto object-cover transition duration-300 group-hover:scale-101" />
                </div>
              </div>
              <div class="lg:col-span-6 order-1 lg:order-2 space-y-4">
                <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#128F88] bg-teal-50 px-3 py-1 rounded-lg">
                  <i data-lucide="check-square" class="w-3.5 h-3.5"></i>
                  Formative Assessment
                </div>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-[#0B2341] tracking-tight">
                  Revision That Helps Students Understand
                </h3>
                <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  Practising questions should never be a mystery. When a student submits a response, Myro doesn't just score it — it reveals the step-by-step derivation, highlights misconceptions, and references the exact KICD sub-strand.
                </p>
                <div class="pt-2 flex flex-wrap gap-2 text-xs">
                  <span class="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">Exceeding Expectations (EE: 80–100%)</span>
                  <span class="px-2.5 py-1 rounded-md bg-teal-50 text-teal-800 font-bold border border-teal-200">Meeting Expectations (ME: 65–79%)</span>
                  <span class="px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 font-bold border border-amber-200">Approaching (AE: 50–64%)</span>
                  <span class="px-2.5 py-1 rounded-md bg-rose-50 text-rose-800 font-bold border border-rose-200">Below (BE: 0–49%)</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Feature 3: Academic Progress & Competency Tracking -->
          <div class="mt-8 bg-[#F8F9F7] rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-editorial text-left reveal-on-scroll">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div class="lg:col-span-6 space-y-4">
                <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#128F88] bg-teal-50 px-3 py-1 rounded-lg">
                  <i data-lucide="trending-up" class="w-3.5 h-3.5"></i>
                  Progress & Accountability
                </div>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-[#0B2341] tracking-tight">
                  Competency Tracking Across Every Strand
                </h3>
                <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  Learners and parents can see exactly where study time has been spent, which topics have achieved mastery, and which require reinforced revision before term assessments.
                </p>
                <div class="pt-2 flex items-center gap-6 text-xs text-slate-600">
                  <div class="flex items-center gap-2">
                    <i data-lucide="award" class="w-4 h-4 text-[#128F88]"></i>
                    <span>Stream & Cohort Benchmarks</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <i data-lucide="calendar" class="w-4 h-4 text-[#128F88]"></i>
                    <span>Daily Study Streaks</span>
                  </div>
                </div>
              </div>
              <div class="lg:col-span-6">
                <div class="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900 group">
                  <img src="/assets/images/showcase_learner_hub.png" alt="Myro Learner Hub showing academic progress and enrolled learning areas" class="w-full h-auto object-cover transition duration-300 group-hover:scale-101" />
                </div>
              </div>
            </div>
          </div>

          <!-- Feature 4: Bilingual AI Study Copilot -->
          <div class="mt-8 bg-[#F8F9F7] rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-editorial text-left reveal-on-scroll">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div class="lg:col-span-6 order-2 lg:order-1">
                <div class="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900 group">
                  <img src="/assets/images/showcase_copilot.png" alt="Myro AI Copilot answering in Kiswahili Sanifu about ngeli za nomino" class="w-full h-auto object-cover transition duration-300 group-hover:scale-101" />
                </div>
              </div>
              <div class="lg:col-span-6 order-1 lg:order-2 space-y-4">
                <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#128F88] bg-teal-50 px-3 py-1 rounded-lg">
                  <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                  Guided Pedagogical Support
                </div>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-[#0B2341] tracking-tight">
                  Myro AI Study Copilot: English & Kiswahili
                </h3>
                <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  An on-demand pedagogical study companion trained on Kenyan syllabus materials. It explains challenging concepts step-by-step in either English or Kiswahili Sanifu, acting as a study assistant without replacing the teacher.
                </p>
                <div class="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-600">
                  <span class="font-bold text-[#0B2341]">Pedagogical Guardrails:</span> Never delivers blunt answers to unattempted homework; prompts students with guiding questions to foster independent critical thinking.
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- SECTION D: INTERACTIVE LEARNING EXPERIENCE (SHOWCASE)                  -->
      <!-- ===================================================================== -->
      <section id="showcase" class="scroll-anchor-target py-20 md:py-28 bg-[#F8F9F7] overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="text-center max-w-3xl mx-auto reveal-on-scroll">
            <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Interactive Product Experience</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-[#0B2341] tracking-tight mt-2">
              See how Myro works.
            </h2>
            <p class="text-base text-slate-600 mt-3 leading-relaxed">
              Explore the real student learning environment designed for focus, clarity, and daily scholarship.
            </p>
          </div>

          <!-- Showcase Tab Switcher -->
          <div class="mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3 reveal-on-scroll">
            <button onclick="switchShowcaseTab('hub', this)" class="showcase-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#0B2341] text-white shadow-sm transition transform hover:-translate-y-0.5 active:translate-y-0">
              Learner Hub
            </button>
            <button onclick="switchShowcaseTab('areas', this)" class="showcase-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0B2341] hover:bg-slate-200/60 transition transform hover:-translate-y-0.5 active:translate-y-0">
              Learning Areas
            </button>
            <button onclick="switchShowcaseTab('revision', this)" class="showcase-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0B2341] hover:bg-slate-200/60 transition transform hover:-translate-y-0.5 active:translate-y-0">
              Revision Centre
            </button>
            <button onclick="switchShowcaseTab('homework', this)" class="showcase-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0B2341] hover:bg-slate-200/60 transition transform hover:-translate-y-0.5 active:translate-y-0">
              Homework Workspace
            </button>
            <button onclick="switchShowcaseTab('copilot', this)" class="showcase-tab-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0B2341] hover:bg-slate-200/60 transition transform hover:-translate-y-0.5 active:translate-y-0">
              Myro AI Copilot
            </button>
          </div>

          <!-- Device Chrome Container -->
          <div class="mt-10 max-w-5xl mx-auto bg-white rounded-2xl sm:rounded-3xl border border-slate-300 shadow-editorial-lg overflow-hidden reveal-on-scroll">
            
            <!-- Window Bar -->
            <div class="bg-slate-100/90 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-slate-300"></div>
                <div class="w-3 h-3 rounded-full bg-slate-300"></div>
                <div class="w-3 h-3 rounded-full bg-slate-300"></div>
              </div>
              <div id="showcase-url-bar" class="text-[11px] font-mono-code text-slate-500 bg-white px-4 py-1 rounded-md border border-slate-200">
                app.myro.africa/hub
              </div>
              <div class="text-[11px] font-bold text-[#128F88] flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>Active Production View</span>
              </div>
            </div>

            <!-- Showcase Panes -->
            <div class="relative bg-slate-900 min-h-[360px] sm:min-h-[480px]">
              
              <!-- Pane 1: Learner Hub -->
              <div id="pane-hub" class="showcase-pane active-pane">
                <img src="/assets/images/showcase_learner_hub.png" alt="Myro Learner Hub preview" class="w-full h-auto object-cover" />
              </div>

              <!-- Pane 2: Learning Areas -->
              <div id="pane-areas" class="showcase-pane hidden-pane">
                <img src="/assets/images/showcase_learning_areas.png" alt="Myro Learning Areas preview" class="w-full h-auto object-cover" />
              </div>

              <!-- Pane 3: Revision Centre -->
              <div id="pane-revision" class="showcase-pane hidden-pane">
                <img src="/assets/images/showcase_revision.png" alt="Myro Revision Centre preview" class="w-full h-auto object-cover" />
              </div>

              <!-- Pane 4: Homework Workspace -->
              <div id="pane-homework" class="showcase-pane hidden-pane">
                <img src="/assets/images/showcase_homework.png" alt="Myro Homework Workspace preview" class="w-full h-auto object-cover" />
              </div>

              <!-- Pane 5: Myro AI Copilot -->
              <div id="pane-copilot" class="showcase-pane hidden-pane">
                <img src="/assets/images/showcase_copilot.png" alt="Myro AI Copilot preview" class="w-full h-auto object-cover" />
              </div>

            </div>

            <!-- Showcase Bottom Context Bar -->
            <div class="p-5 sm:p-6 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
              <div>
                <h4 id="showcase-caption-title" class="text-sm font-bold text-[#0B2341]">Learner Hub: Daily Study Dashboard</h4>
                <p id="showcase-caption-desc" class="text-xs text-slate-500 mt-0.5">Quick jump to enrolled CBC subjects, personal study streak, and immediate diagnostic challenges.</p>
              </div>
              <button onclick="openTrialRegisterModal()" class="text-xs font-bold text-[#128F88] hover:text-[#0D756F] flex items-center gap-1.5 whitespace-nowrap group">
                <span>Try this interface for 14 days free</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition duration-200"></i>
              </button>
            </div>

          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- SECTION E: OUR JOURNEY IN KENYA (PHOTOGRAPHY MOSAIC)                   -->
      <!-- ===================================================================== -->
      <section id="kenya" class="scroll-anchor-target py-20 md:py-28 bg-[#FFFFFF] border-y border-slate-200/80 overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="max-w-3xl text-left reveal-on-scroll">
            <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Authentic Learning Environments</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-[#0B2341] tracking-tight mt-2">
              Real learning. Real possibilities.
            </h2>
            <p class="text-base text-slate-600 mt-3 leading-relaxed">
              Inside classrooms where curiosity meets rigorous academic preparation, practical science investigation, digital fluency, and community stewardship.
            </p>
          </div>

          <!-- Editorial Photography Grid (Images C, B, D) -->
          <div class="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch reveal-on-scroll">
            
            <!-- Dominant Photograph (Image C: Science Lab Practical) -->
            <div class="lg:col-span-7 flex flex-col">
              <div class="relative h-[280px] sm:h-[380px] lg:h-[460px] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 shadow-editorial bg-slate-900 group">
                <img 
                  src="/assets/images/science_classroom_practical.png" 
                  alt="Kenyan students completing practical written and laboratory activities in a science classroom" 
                  class="w-full h-full object-cover object-center transition duration-500 group-hover:scale-102"
                  loading="lazy"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B2341]/85 via-transparent to-transparent pointer-events-none"></div>
                <div class="absolute bottom-5 left-5 right-5 text-white text-left">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-teal-300 bg-teal-900/60 px-2 py-0.5 rounded">Practical Science</span>
                  <h3 class="text-base sm:text-lg font-bold text-white mt-1.5">Laboratory Investigation & Empirical Thinking</h3>
                  <p class="text-xs text-slate-200 mt-1 max-w-xl">
                    Students engaging directly with test tubes, chemical mixtures, and observation protocols to build foundational scientific literacy.
                  </p>
                </div>
              </div>
            </div>

            <!-- Supporting Photographic Stack (Images B & D) -->
            <div class="lg:col-span-5 flex flex-col gap-6 sm:gap-8">
              
              <!-- Upper Supporting: Image B (Computer Lab) -->
              <div class="relative h-[200px] sm:h-[216px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900 group text-left">
                <img 
                  src="/assets/images/classroom_computer_lab.png" 
                  alt="Students working at computers in an educational computing laboratory" 
                  class="w-full h-full object-cover object-center transition duration-500 group-hover:scale-102"
                  loading="lazy"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B2341]/85 via-transparent to-transparent pointer-events-none"></div>
                <div class="absolute bottom-3.5 left-4 right-4 text-white">
                  <span class="text-[9px] font-bold uppercase tracking-wider text-teal-300">Digital Fluency</span>
                  <div class="text-xs sm:text-sm font-bold text-white">Modern Computing & Problem Solving</div>
                </div>
              </div>

              <!-- Lower Supporting: Image D (Community & Agriculture) -->
              <div class="relative h-[200px] sm:h-[216px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900 group text-left">
                <img 
                  src="/assets/images/community_learning_agriculture.jpg" 
                  alt="Students, teachers and community members outdoors holding tree seedlings" 
                  class="w-full h-full object-cover object-top transition duration-500 group-hover:scale-102"
                  loading="lazy"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B2341]/85 via-transparent to-transparent pointer-events-none"></div>
                <div class="absolute bottom-3.5 left-4 right-4 text-white">
                  <span class="text-[9px] font-bold uppercase tracking-wider text-teal-300">Community & Environmental Stewardship</span>
                  <div class="text-xs sm:text-sm font-bold text-white">Practical Agriculture & Tree Planting</div>
                </div>
              </div>

            </div>

          </div>

          <!-- Editorial Photography Caption -->
          <div class="mt-6 text-left">
            <p class="text-xs text-slate-500 italic max-w-4xl">
              Authentic Kenyan learning environments captured across secondary science laboratories, computing facilities, and community outdoor agricultural activities. Photographs reflect the real dedication of learners, teachers, and communities.
            </p>
          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- SECTION F: LOOKING ACROSS AFRICA (CONTINENTAL ROADMAP)                 -->
      <!-- ===================================================================== -->
      <section id="pan-africa" class="scroll-anchor-target py-20 md:py-28 bg-[#0B2341] text-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            <div class="lg:col-span-6 space-y-6 text-left reveal-on-scroll">
              <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">National Grounding & Continental Scale</span>
              <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
                Our journey begins in Kenya.
              </h2>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                Kenya’s visionary 2–6–3–3 Competency-Based Curriculum (CBC) prioritises genuine understanding, practical inquiry, and applied skills over passive memorisation.
              </p>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                By grounding Myro thoroughly in Kenya's educational landscape first, we are creating a proven foundation that can be accurately adapted to neighbouring African national curricula in future phases.
              </p>

              <!-- Editorial Statement -->
              <div class="p-4 rounded-xl bg-slate-800/80 border border-slate-700 text-xs sm:text-sm text-teal-300 font-semibold">
                Starting with Kenya. Building for what comes next.
              </div>
            </div>

            <!-- Pan-African Architecture Manifest -->
            <div class="lg:col-span-6 reveal-on-scroll">
              <div class="bg-slate-800/60 rounded-3xl border border-slate-700 p-6 sm:p-8 space-y-4 text-left">
                <h3 class="text-sm font-bold uppercase tracking-wider text-slate-400">Continental Framework Roadmap</h3>
                
                <!-- Kenya Active Card -->
                <div class="p-4 rounded-2xl bg-[#128F88]/15 border border-[#128F88]/40 flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-xl bg-[#128F88] flex items-center justify-center font-bold text-white text-xs">KE</span>
                    <div>
                      <div class="text-sm font-bold text-white">Kenya (Active Launch)</div>
                      <div class="text-[11px] text-teal-200">2–6–3–3 CBC Framework • KICD & KNEC</div>
                    </div>
                  </div>
                  <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">Live Now</span>
                </div>

                <!-- Future Expansion Frameworks (Honest & Accurate) -->
                <div class="space-y-2 pt-2">
                  <div class="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-300">Uganda (UG) • NCDC Lower Secondary CBC</span>
                    <span class="text-[10px] text-slate-500 font-mono-code">Architecture Ready</span>
                  </div>
                  <div class="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-300">Tanzania (TZ) • NECTA Competency Standard</span>
                    <span class="text-[10px] text-slate-500 font-mono-code">Architecture Ready</span>
                  </div>
                  <div class="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-300">Rwanda (RW) • REB Competency-Based Curriculum</span>
                    <span class="text-[10px] text-slate-500 font-mono-code">Architecture Ready</span>
                  </div>
                  <div class="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-300">Ghana (GH) • NaCCA Standards-Based Curriculum</span>
                    <span class="text-[10px] text-slate-500 font-mono-code">Architecture Ready</span>
                  </div>
                  <div class="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-300">Nigeria (NG) & South Africa (ZA)</span>
                    <span class="text-[10px] text-slate-500 font-mono-code">Research Phase</span>
                  </div>
                </div>

                <p class="text-[11px] text-slate-400 italic pt-2">
                  *Every national expansion will strictly adopt each country’s authentic educational standards, not an imported curriculum.
                </p>

              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- SECTION G: TRIAL INVITATION & PRICING                                  -->
      <!-- ===================================================================== -->
      <section id="pricing" class="scroll-anchor-target py-20 md:py-28 bg-[#F1EFEA] border-y border-slate-200/80">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-14 shadow-editorial-lg text-center reveal-on-scroll">
            
            <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#128F88] bg-teal-50 px-3.5 py-1.5 rounded-full mb-4">
              <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
              No Card Required Upfront
            </div>

            <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B2341] tracking-tight">
              Your next chapter in learning starts here.
            </h2>
            
            <p class="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Explore Myro’s learning tools and discover a more organised way to study with full access to all curriculum areas.
            </p>

            <!-- Pricing Details Callout -->
            <div class="mt-8 p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 max-w-xl mx-auto text-left">
              <div class="flex items-baseline justify-between border-b border-slate-200 pb-4">
                <div>
                  <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Standard Plan</div>
                  <div class="text-lg font-extrabold text-[#0B2341]">Full Curriculum Access</div>
                </div>
                <div class="text-right">
                  <span class="text-3xl font-extrabold text-[#0B2341]">KES 2,500</span>
                  <span class="text-xs text-slate-500 font-semibold"> / month</span>
                </div>
              </div>

              <div class="mt-4 space-y-2.5 text-xs sm:text-sm text-slate-700">
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] shrink-0"></i>
                  <span><strong>14 days completely free</strong> with instant access upon registration</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] shrink-0"></i>
                  <span>All 8 Grade 7–9 Junior School learning areas & examination prep</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] shrink-0"></i>
                  <span>Bilingual Myro AI Study Copilot (English & Kiswahili Sanifu)</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] shrink-0"></i>
                  <span>No credit card required to start • Cancel anytime with zero penalty</span>
                </div>
              </div>
            </div>

            <!-- Primary Action Button -->
            <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onclick="openTrialRegisterModal()" class="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#128F88] hover:bg-[#0D756F] text-white text-base font-bold py-4 px-8 rounded-xl shadow-editorial transition transform hover:-translate-y-0.5 active:translate-y-0 group">
                <span>Start Your 14-Day Trial</span>
                <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-0.5 transition duration-200"></i>
              </button>
            </div>

            <p class="mt-4 text-xs text-slate-400">
              Subscription billing commences only after the full 14-day trial period if you choose to continue.
            </p>

          </div>

        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- SECTION H: FREQUENTLY ASKED QUESTIONS (ACCORDION)                      -->
      <!-- ===================================================================== -->
      <section class="py-20 md:py-28 bg-[#F8F9F7]">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="text-left mb-12 reveal-on-scroll">
            <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Got Questions?</span>
            <h2 class="text-3xl font-extrabold text-[#0B2341] tracking-tight mt-2">
              Frequently Asked Questions
            </h2>
            <p class="text-sm text-slate-600 mt-2">
              Clear answers for students, parents, and school leaders exploring Myro.
            </p>
          </div>

          <div class="space-y-4 text-left reveal-on-scroll">
            
            <!-- FAQ 1 -->
            <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <button onclick="toggleFaq(1)" class="w-full p-5 sm:p-6 text-left flex items-center justify-between font-bold text-sm sm:text-base text-[#0B2341]">
                <span>Is Myro aligned with the official KICD CBC syllabus?</span>
                <i data-lucide="chevron-down" id="faq-icon-1" class="w-4 h-4 text-slate-400 transition-transform duration-200"></i>
              </button>
              <div id="faq-content-1" class="hidden px-5 sm:px-6 pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                Yes. Every strand, sub-strand, and learning outcome on Myro is strictly mapped against the official curriculum guidelines published by the Kenya Institute of Curriculum Development (KICD) and assessed according to KNEC competency descriptors.
              </div>
            </div>

            <!-- FAQ 2 -->
            <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <button onclick="toggleFaq(2)" class="w-full p-5 sm:p-6 text-left flex items-center justify-between font-bold text-sm sm:text-base text-[#0B2341]">
                <span>What happens during the 14-day free trial?</span>
                <i data-lucide="chevron-down" id="faq-icon-2" class="w-4 h-4 text-slate-400 transition-transform duration-200"></i>
              </button>
              <div id="faq-content-2" class="hidden px-5 sm:px-6 pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                You receive unrestricted access to all Junior School learning areas, the interactive revision question bank, daily diagnostic assessments, and the Myro AI Study Copilot. No payment information is taken during registration.
              </div>
            </div>

            <!-- FAQ 3 -->
            <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <button onclick="toggleFaq(3)" class="w-full p-5 sm:p-6 text-left flex items-center justify-between font-bold text-sm sm:text-base text-[#0B2341]">
                <span>Can students use Myro on smartphones or tablets?</span>
                <i data-lucide="chevron-down" id="faq-icon-3" class="w-4 h-4 text-slate-400 transition-transform duration-200"></i>
              </button>
              <div id="faq-content-3" class="hidden px-5 sm:px-6 pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                Yes. The entire platform is engineered to be fully responsive, lightweight, and bandwidth-efficient so learners can revise smoothly on any mobile browser, tablet, or desktop computer.
              </div>
            </div>

            <!-- FAQ 4 -->
            <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <button onclick="toggleFaq(4)" class="w-full p-5 sm:p-6 text-left flex items-center justify-between font-bold text-sm sm:text-base text-[#0B2341]">
                <span>How does the AI Study Copilot support Kiswahili Sanifu?</span>
                <i data-lucide="chevron-down" id="faq-icon-4" class="w-4 h-4 text-slate-400 transition-transform duration-200"></i>
              </button>
              <div id="faq-content-4" class="hidden px-5 sm:px-6 pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                The Myro AI assistant understands and generates authentic Kiswahili Sanifu, assisting students with grammar (*ngeli za nomino, vitenzi, vihusishi*), comprehension, and proverbs (*methali*), just as effectively as with English subjects.
              </div>
            </div>

            <!-- FAQ 5 -->
            <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <button onclick="toggleFaq(5)" class="w-full p-5 sm:p-6 text-left flex items-center justify-between font-bold text-sm sm:text-base text-[#0B2341]">
                <span>How can schools and teachers register their interest?</span>
                <i data-lucide="chevron-down" id="faq-icon-5" class="w-4 h-4 text-slate-400 transition-transform duration-200"></i>
              </button>
              <div id="faq-content-5" class="hidden px-5 sm:px-6 pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                School administrators and teachers can click the "Teacher Login" button in the navigation to access our early pilot waitlist. Our educational team will reach out directly to arrange pilot institutional onboarding.
              </div>
            </div>

          </div>

        </div>
      </section>

    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE: DEDICATED SUBPAGES (/about, /features, /our-impact, /pricing)    -->
    <!-- ======================================================================= -->
    <div id="route-subpage" class="page-route py-16 md:py-24 bg-[#F8F9F7]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        
        <button onclick="navigateToRoute('/'); return false;" class="inline-flex items-center gap-2 text-xs font-bold text-[#128F88] hover:text-[#0D756F] mb-8">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          <span>Back to Homepage</span>
        </button>

        <div id="subpage-content">
          <!-- Dynamically populated by navigateToRoute -->
        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE: PREMIUM IMMERSIVE STUDENT LOGIN (/login)                        -->
    <!-- ======================================================================= -->
    <div id="route-login" class="page-route min-h-[calc(100vh-80px)] login-immersive-bg relative flex items-center justify-center p-4 sm:p-6 md:p-10">
      
      <!-- Atmospheric Backdrop Blur Overlay -->
      <div class="absolute inset-0 bg-[#0B2341]/65 backdrop-blur-[2px] pointer-events-none"></div>

      <!-- Centered Premium Login Card -->
      <div class="relative z-10 w-full max-w-[440px] bg-white/98 backdrop-blur-md rounded-3xl border border-white/60 shadow-login-card p-8 sm:p-10 text-left login-animate-card">
        
        <!-- Brand Header inside Card -->
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-[#0B2341] flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
            M
          </div>
          <div class="flex flex-col">
            <span class="text-xl font-extrabold tracking-tight text-[#0B2341] leading-none">MYRO</span>
            <span class="text-[10px] font-bold text-[#128F88] tracking-wider uppercase mt-1">Learning for Africa</span>
          </div>
        </div>

        <!-- Greeting & Subtitle -->
        <div class="mt-6">
          <h2 class="text-2xl font-extrabold text-[#0B2341] tracking-tight">Welcome back to Myro.</h2>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">Sign in to continue your learning.</p>
        </div>

        <!-- Functional Authentication Form -->
        <form onsubmit="handleLoginSubmit(event)" class="mt-7 space-y-4">
          
          <div id="login-error-alert" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800"></div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5" for="login-username">Username or Email</label>
            <input 
              id="login-username" 
              type="text" 
              required 
              autocomplete="username"
              placeholder="Enter your username or email" 
              class="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:border-[#128F88] focus:ring-2 focus:ring-[#128F88]/20 transition" 
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-600" for="login-password">Password</label>
              <button type="button" onclick="openForgotPasswordModal()" class="text-xs font-semibold text-[#128F88] hover:text-[#0D756F] transition">
                Forgot Password?
              </button>
            </div>
            <div class="relative">
              <input 
                id="login-password" 
                type="password" 
                required 
                autocomplete="current-password"
                placeholder="Enter your password" 
                class="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:border-[#128F88] focus:ring-2 focus:ring-[#128F88]/20 transition" 
              />
              <button type="button" onclick="togglePasswordVisibility('login-password')" class="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600" aria-label="Toggle password visibility">
                <i data-lucide="eye" id="login-eye-icon" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <div class="pt-2">
            <button 
              type="submit" 
              id="login-submit-btn" 
              class="w-full bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-bold py-3.5 rounded-xl shadow-editorial transition transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 group"
            >
              <span>Sign In to Learner Hub</span>
              <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-0.5 transition duration-200"></i>
            </button>
          </div>
        </form>

        <!-- New Student Registration Callout -->
        <div class="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
          Don't have an account? 
          <button onclick="openTrialRegisterModal()" class="font-bold text-[#128F88] hover:underline ml-1">
            Start 14-day free trial
          </button>
        </div>

      </div>

    </div>

  </main>

  <!-- ========================================================================= -->
  <!-- 3. GLOBAL FOOTER (SECTION I)                                              -->
  <!-- ========================================================================= -->
  <footer class="bg-[#07172B] text-slate-400 text-xs border-t border-slate-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-10">
        
        <div class="md:col-span-5 space-y-3 text-left">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-[#128F88] flex items-center justify-center font-extrabold text-white text-sm">M</div>
            <span class="text-base font-extrabold text-white tracking-tight">MYRO</span>
          </div>
          <p class="text-slate-400 leading-relaxed max-w-sm">
            Curriculum-based learning, structured revision and intelligent educational support designed for students in Kenya and across Africa.
          </p>
          <div class="text-[11px] text-slate-500 font-mono-code pt-2">
            Launch Market: Kenya (KE) • Currency: KES • Africa/Nairobi (UTC+3)
          </div>
        </div>

        <div class="md:col-span-7 grid grid-cols-3 gap-6 text-left">
          <div class="space-y-2.5">
            <div class="font-bold text-white uppercase tracking-wider text-[11px]">Platform</div>
            <div><a href="/" onclick="navigateToRoute('/'); return false;" class="hover:text-white transition">Home</a></div>
            <div><a href="#features" onclick="scrollToId('features'); return false;" class="hover:text-white transition">Learning Areas</a></div>
            <div><a href="#pricing" onclick="scrollToId('pricing'); return false;" class="hover:text-white transition">Pricing & Trial</a></div>
            <div><a href="/login" onclick="navigateToRoute('/login'); return false;" class="hover:text-white transition">Student Login</a></div>
          </div>
          <div class="space-y-2.5">
            <div class="font-bold text-white uppercase tracking-wider text-[11px]">Curriculum</div>
            <div><span class="text-slate-300">Junior School (Grades 7–9)</span></div>
            <div><span class="text-slate-300">KJSEA Candidate Prep</span></div>
            <div><span class="text-slate-300">Upper Primary (KPSEA)</span></div>
            <div><span class="text-slate-300">Senior School STEM</span></div>
          </div>
          <div class="space-y-2.5">
            <div class="font-bold text-white uppercase tracking-wider text-[11px]">Educators</div>
            <div><button onclick="openTeacherModal()" class="hover:text-white transition text-left">Teacher Portal</button></div>
            <div><button onclick="openTeacherModal()" class="hover:text-white transition text-left">School Pilots</button></div>
            <div><a href="#pan-africa" onclick="scrollToId('pan-africa'); return false;" class="hover:text-white transition">Pan-African Roadmap</a></div>
          </div>
        </div>

      </div>

      <div class="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
        <div>
          &copy; 2026 Myro Education Technologies. Built for Kenya. Created with Africa in mind.
        </div>
        <div class="flex items-center gap-6">
          <a href="#" class="hover:text-slate-300">Privacy Policy</a>
          <a href="#" class="hover:text-slate-300">Terms of Service</a>
          <a href="#" class="hover:text-slate-300">KICD Alignment Notice</a>
        </div>
      </div>
    </div>
  </footer>

  <!-- ========================================================================= -->
  <!-- 4. MODALS (STUDENT REGISTRATION, TEACHER IN-DEV, FORGOT PASSWORD)         -->
  <!-- ========================================================================= -->

  <!-- Modal: Student Registration (14-Day Free Trial) -->
  <div id="trial-register-modal" class="hidden fixed inset-0 z-50 bg-[#0B2341]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 sm:p-8 shadow-editorial-lg text-left max-h-[90vh] overflow-y-auto">
      
      <div class="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88]">14-Day Free Trial</span>
          <h3 class="text-xl font-extrabold text-[#0B2341]">Register Student Account</h3>
        </div>
        <button onclick="closeTrialRegisterModal()" class="p-2 text-slate-400 hover:text-slate-600 rounded-lg" aria-label="Close modal">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleTrialRegister(event)" class="mt-6 space-y-4">
        <div id="trial-error-alert" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800"></div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-first-name">First Name *</label>
            <input id="trial-first-name" type="text" required placeholder="e.g. Zawadi" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-last-name">Last Name *</label>
            <input id="trial-last-name" type="text" required placeholder="e.g. Achieng" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-username">Choose Username *</label>
          <input id="trial-username" type="text" required placeholder="e.g. zawadi_study" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-password">Password (min 6 characters) *</label>
          <input id="trial-password" type="password" required minlength="6" placeholder="Create a secure password" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-grade">Curriculum Grade *</label>
            <select id="trial-grade" onchange="handleGradeChange(this.value)" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88] bg-white">
              <option value="Grade 8" selected>Grade 8 (Junior School)</option>
              <option value="Grade 7">Grade 7 (Junior School)</option>
              <option value="Grade 9">Grade 9 (KJSEA Candidate)</option>
              <option value="Grade 6">Grade 6 (KPSEA Candidate)</option>
              <option value="Grade 10">Grade 10 (Senior School)</option>
              <option value="Grade 11">Grade 11 (Senior School)</option>
              <option value="Grade 12">Grade 12 (Senior School)</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-school">School Name</label>
            <input id="trial-school" type="text" placeholder="e.g. Nairobi Academy" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
          </div>
        </div>

        <!-- Senior School Pathway Dropdown (Appears if Grade 10-12 selected) -->
        <div id="trial-pathway-container" class="hidden">
          <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-pathway">Senior School Pathway</label>
          <select id="trial-pathway" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88] bg-white">
            <option value="stem" selected>STEM Pathway (Pure Sciences, Tech, Maths)</option>
            <option value="social-sciences">Social Sciences Pathway (Humanities, Business)</option>
            <option value="arts-sports">Arts & Sports Science Pathway</option>
          </select>
        </div>

        <div class="pt-3">
          <button type="submit" id="trial-submit-btn" class="w-full bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold py-3.5 rounded-xl shadow-editorial transition">
            Create Student Account & Begin 14-Day Free Trial
          </button>
        </div>

        <div class="text-[11px] text-slate-500 text-center">
          Transparent terms: KES 2,500/month after 14 days • Cancel anytime • Zero card required
        </div>
      </form>

    </div>
  </div>

  <!-- Modal: Teacher Portal In-Development -->
  <div id="teacher-modal" class="hidden fixed inset-0 z-50 bg-[#0B2341]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 sm:p-8 shadow-editorial-lg text-left">
      <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
        <i data-lucide="construction" class="w-5 h-5"></i>
      </div>
      <h3 class="text-xl font-extrabold text-[#0B2341]">Teacher & School Portal</h3>
      <p class="text-xs text-slate-600 mt-2 leading-relaxed">
        The Myro institutional and teacher grading dashboard is currently in active development for our pilot school partners across Kenya.
      </p>
      
      <div class="my-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
        <div class="font-bold text-[#0B2341]">Upcoming Educator Capabilities:</div>
        <div>• Class & stream assignment creation aligned with KICD strands</div>
        <div>• KNEC 4-level rubric grading for open-ended questions</div>
        <div>• Whole-class competency analytics & KPSEA/KJSEA diagnostics</div>
      </div>

      <div class="space-y-3">
        <label class="block text-xs font-bold text-slate-700" for="teacher-waitlist-email">Register for School Pilot Waitlist:</label>
        <div class="flex gap-2">
          <input id="teacher-waitlist-email" type="email" placeholder="teacher@school.ac.ke" class="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
          <button onclick="handleTeacherWaitlist()" class="bg-[#0B2341] hover:bg-[#128F88] text-white text-xs font-bold px-4 py-2 rounded-xl transition">
            Join Waitlist
          </button>
        </div>
        <div id="teacher-waitlist-feedback" class="hidden text-xs text-emerald-700 font-semibold">
          Thank you! We have recorded your interest and will contact your institution.
        </div>
      </div>

      <div class="mt-6 pt-4 border-t border-slate-100 flex justify-end">
        <button onclick="closeTeacherModal()" class="text-xs font-bold text-slate-600 hover:text-slate-900 px-4 py-2">
          Close
        </button>
      </div>
    </div>
  </div>

  <!-- Modal: Forgot Password / Account Recovery -->
  <div id="forgot-password-modal" class="hidden fixed inset-0 z-50 bg-[#0B2341]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 sm:p-8 shadow-editorial-lg text-left">
      <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
        <i data-lucide="key-round" class="w-5 h-5"></i>
      </div>
      <h3 class="text-xl font-extrabold text-[#0B2341]">Reset Your Password</h3>
      <p class="text-xs text-slate-600 mt-2 leading-relaxed">
        Enter your student username or school email address. We will verify your account and provide reset instructions.
      </p>

      <form onsubmit="handleForgotPasswordSubmit(event)" class="mt-5 space-y-4">
        <div id="forgot-password-feedback" class="hidden p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800"></div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1" for="forgot-username">Username or School Email</label>
          <input id="forgot-username" type="text" required placeholder="e.g. mohamed or student@school.ac.ke" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
        </div>

        <div class="pt-2 flex items-center justify-end gap-2">
          <button type="button" onclick="closeForgotPasswordModal()" class="text-xs font-bold text-slate-600 hover:text-slate-900 px-4 py-2.5">
            Cancel
          </button>
          <button type="submit" id="forgot-submit-btn" class="bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold px-5 py-2.5 rounded-xl transition">
            Send Reset Instructions
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- 5. CLIENT-SIDE CONTROLLERS, ROUTING & MOTION SCRIPTS                       -->
  <!-- ========================================================================= -->
  <script>
    // Initialize Lucide Icons & Scroll Observers
    document.addEventListener('DOMContentLoaded', () => {
      if (window.lucide) {
        window.lucide.createIcons();
      }
      
      // Check current URL path on load
      const currentPath = window.location.pathname;
      navigateToRoute(currentPath, false);

      // Setup sticky header scroll elevation
      window.addEventListener('scroll', () => {
        const header = document.getElementById('main-header');
        if (window.scrollY > 20) {
          header.classList.add('shadow-editorial', 'bg-white/95');
          header.classList.remove('bg-[#F8F9F7]/92');
        } else {
          header.classList.remove('shadow-editorial', 'bg-white/95');
          header.classList.add('bg-[#F8F9F7]/92');
        }
      });

      // Setup Scroll Reveal Observer
      setupScrollReveals();
    });

    // Professional Scroll Reveal Observer
    function setupScrollReveals() {
      if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('is-revealed'));
        return;
      }

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      });

      document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));
    }

    // Smooth Scroll Helper with Header Offset
    function scrollToId(id) {
      if (window.location.pathname !== '/') {
        navigateToRoute('/', true);
        setTimeout(() => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }

    // Client-side Navigation Router
    function navigateToRoute(path, updateHistory = true) {
      if (updateHistory) {
        window.history.pushState({}, '', path);
      }

      // Hide all routes
      document.querySelectorAll('.page-route').forEach(el => el.classList.remove('active'));

      if (path === '/login') {
        document.getElementById('route-login').classList.add('active');
        window.scrollTo(0, 0);
        // Focus username field for fast usability
        setTimeout(() => {
          document.getElementById('login-username')?.focus();
        }, 300);
      } else if (path === '/about' || path === '/features' || path === '/our-impact' || path === '/pricing') {
        document.getElementById('route-subpage').classList.add('active');
        renderSubpage(path);
        window.scrollTo(0, 0);
      } else {
        document.getElementById('route-home').classList.add('active');
        setupScrollReveals();
      }

      if (window.lucide) window.lucide.createIcons();
    }

    window.addEventListener('popstate', () => {
      navigateToRoute(window.location.pathname, false);
    });

    // Subpage Template Renderer
    function renderSubpage(path) {
      const container = document.getElementById('subpage-content');
      if (path === '/about') {
        container.innerHTML = \`
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Why Myro</span>
          <h1 class="text-3xl sm:text-4xl font-extrabold text-[#0B2341] tracking-tight mt-2">Built for Understanding, Not Just Exams.</h1>
          <div class="mt-6 space-y-4 text-slate-700 leading-relaxed text-sm sm:text-base">
            <p>Myro was founded on a simple principle: education in Africa deserves tools designed with the same care, precision, and pedagogical depth as the finest educational platforms in the world.</p>
            <p>Our journey begins in Kenya, where the 2–6–3–3 Competency-Based Curriculum represents one of the most progressive educational evolutions on the continent. By moving away from rote memorisation toward practical mastery, Kenya is preparing young people for a changing world.</p>
            <p>Myro supports this vision with curriculum-accurate questions, instant explanatory feedback, and a bilingual study assistant that speaks both English and Kiswahili Sanifu naturally.</p>
          </div>
          <div class="mt-8 pt-6 border-t border-slate-200">
            <button onclick="openTrialRegisterModal()" class="bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold py-3 px-6 rounded-xl">Start 14-Day Free Trial</button>
          </div>
        \`;
      } else if (path === '/features') {
        container.innerHTML = \`
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Learning Areas</span>
          <h1 class="text-3xl sm:text-4xl font-extrabold text-[#0B2341] tracking-tight mt-2">Comprehensive KICD Curriculum Coverage</h1>
          <div class="mt-6 space-y-4 text-slate-700 leading-relaxed text-sm sm:text-base">
            <p>Myro provides dedicated modules across all core Junior School learning areas:</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div class="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <div class="font-bold text-[#0B2341]">Mathematics</div>
                <div class="text-xs text-slate-500 mt-1">Linear equations, algebraic expressions, KES commercial arithmetic, geometry.</div>
              </div>
              <div class="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <div class="font-bold text-[#0B2341]">Integrated Science</div>
                <div class="text-xs text-slate-500 mt-1">Cell biology, microscopy, mixture separation, energy transfer, laboratory safety.</div>
              </div>
              <div class="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <div class="font-bold text-[#0B2341]">Pre-Technical Studies</div>
                <div class="text-xs text-slate-500 mt-1">Workshop safety, precision measurement tools, materials science, basic circuitry.</div>
              </div>
              <div class="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <div class="font-bold text-[#0B2341]">Agriculture & Nutrition</div>
                <div class="text-xs text-slate-500 mt-1">Soil conservation, terrace construction, animal husbandry, crop management.</div>
              </div>
              <div class="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <div class="font-bold text-[#0B2341]">Kiswahili Sanifu</div>
                <div class="text-xs text-slate-500 mt-1">Ngeli za nomino, sarufi, methali, ushairi na insha.</div>
              </div>
              <div class="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <div class="font-bold text-[#0B2341]">Social Studies & CRE</div>
                <div class="text-xs text-slate-500 mt-1">Governance, 2010 Constitution, African historical heritage, ethics.</div>
              </div>
            </div>
          </div>
        \`;
      } else if (path === '/our-impact') {
        container.innerHTML = \`
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Our Impact</span>
          <h1 class="text-3xl sm:text-4xl font-extrabold text-[#0B2341] tracking-tight mt-2">Empowering Learners & Schools Across Kenya</h1>
          <div class="mt-6 space-y-4 text-slate-700 leading-relaxed text-sm sm:text-base">
            <p>Our commitment extends beyond software: we believe every student in Kenya deserves access to high-calibre educational assistance, regardless of location.</p>
            <p>Through our pilot partnerships with schools and educators, we are demonstrating that concept-first revision leads to measurable improvements in candidate preparation for KPSEA (Grade 6) and KJSEA (Grade 9).</p>
          </div>
        \`;
      } else if (path === '/pricing') {
        container.innerHTML = \`
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Transparent Pricing</span>
          <h1 class="text-3xl sm:text-4xl font-extrabold text-[#0B2341] tracking-tight mt-2">Simple, Predictable Subscription</h1>
          <div class="mt-6 p-8 bg-white rounded-2xl border border-slate-200 shadow-editorial space-y-4">
            <div class="flex items-baseline justify-between border-b pb-4">
              <span class="text-xl font-bold text-[#0B2341]">Full Curriculum Access</span>
              <span class="text-2xl font-extrabold text-[#0B2341]">KES 2,500 <span class="text-xs text-slate-500 font-normal">/ month</span></span>
            </div>
            <p class="text-sm text-slate-600">Start with our unrestricted 14-day free trial. If you love learning with Myro, continue for KES 2,500 per month with no commitments.</p>
            <button onclick="openTrialRegisterModal()" class="bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold py-3.5 px-6 rounded-xl">Start 14-Day Free Trial</button>
          </div>
        \`;
      }
      if (window.lucide) window.lucide.createIcons();
    }

    // Interactive Showcase Controller
    const showcaseData = {
      hub: {
        url: 'app.myro.africa/hub',
        title: 'Learner Hub: Daily Study Dashboard',
        desc: 'Quick jump to enrolled CBC subjects, personal study streak, and immediate diagnostic challenges.'
      },
      areas: {
        url: 'app.myro.africa/learning-areas',
        title: 'Learning Areas: Complete KICD CBC Directory',
        desc: 'Mathematics, Integrated Science, Pre-Technical Studies, Agriculture, Kiswahili Sanifu, and Social Studies.'
      },
      revision: {
        url: 'app.myro.africa/revision',
        title: 'Revision Centre: Concept-First Diagnostic Questions',
        desc: 'Questions with step-by-step mathematical and scientific reasoning mapped to KNEC rubrics.'
      },
      homework: {
        url: 'app.myro.africa/homework',
        title: 'Homework Workspace: Comprehensive Practice',
        desc: 'Instant verification for numerical & MCQ answers, with teacher transmission for open-ended rubric review.'
      },
      copilot: {
        url: 'app.myro.africa/copilot',
        title: 'Myro AI Study Copilot: English & Kiswahili Sanifu',
        desc: 'Pedagogical explanations in natural Kiswahili and English without giving away unattempted answers.'
      }
    };

    function switchShowcaseTab(tabKey, btn) {
      // Update tab buttons
      document.querySelectorAll('.showcase-tab-btn').forEach(b => {
        b.classList.remove('bg-[#0B2341]', 'text-white', 'shadow-sm');
        b.classList.add('text-slate-600', 'font-semibold');
      });
      btn.classList.add('bg-[#0B2341]', 'text-white', 'shadow-sm');
      btn.classList.remove('text-slate-600', 'font-semibold');

      // Update panes with crossfade
      document.querySelectorAll('.showcase-pane').forEach(p => {
        p.classList.remove('active-pane');
        p.classList.add('hidden-pane');
      });
      const activePane = document.getElementById('pane-' + tabKey);
      if (activePane) {
        activePane.classList.remove('hidden-pane');
        activePane.classList.add('active-pane');
      }

      // Update URL bar and captions
      const info = showcaseData[tabKey] || showcaseData.hub;
      document.getElementById('showcase-url-bar').innerText = info.url;
      document.getElementById('showcase-caption-title').innerText = info.title;
      document.getElementById('showcase-caption-desc').innerText = info.desc;
    }

    // FAQ Accordion Toggle
    function toggleFaq(id) {
      const content = document.getElementById('faq-content-' + id);
      const icon = document.getElementById('faq-icon-' + id);
      if (content.classList.contains('hidden')) {
        content.classList.remove('hidden');
        if (icon) icon.classList.add('rotate-180');
      } else {
        content.classList.add('hidden');
        if (icon) icon.classList.remove('rotate-180');
      }
    }

    // Mobile Navigation Drawer Toggle
    function toggleMobileNav() {
      const drawer = document.getElementById('mobile-nav-drawer');
      drawer.classList.toggle('hidden');
    }

    // Modal Controllers
    function openTrialRegisterModal() {
      document.getElementById('trial-register-modal').classList.remove('hidden');
    }
    function closeTrialRegisterModal() {
      document.getElementById('trial-register-modal').classList.add('hidden');
    }

    function openTeacherModal() {
      document.getElementById('teacher-modal').classList.remove('hidden');
    }
    function closeTeacherModal() {
      document.getElementById('teacher-modal').classList.add('hidden');
    }

    function handleTeacherWaitlist() {
      const email = document.getElementById('teacher-waitlist-email').value.trim();
      if (!email) return;
      document.getElementById('teacher-waitlist-feedback').classList.remove('hidden');
      document.getElementById('teacher-waitlist-email').value = '';
    }

    function openForgotPasswordModal() {
      document.getElementById('forgot-password-modal').classList.remove('hidden');
      document.getElementById('forgot-password-feedback').classList.add('hidden');
    }
    function closeForgotPasswordModal() {
      document.getElementById('forgot-password-modal').classList.add('hidden');
    }
    function handleForgotPasswordSubmit(e) {
      e.preventDefault();
      const feedback = document.getElementById('forgot-password-feedback');
      const submitBtn = document.getElementById('forgot-submit-btn');
      submitBtn.disabled = true;
      submitBtn.innerText = 'Verifying...';
      setTimeout(() => {
        feedback.innerText = 'Account recovery instructions have been dispatched to your school-registered contact details.';
        feedback.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerText = 'Sent';
      }, 600);
    }

    function togglePasswordVisibility(id) {
      const input = document.getElementById(id);
      if (input.type === 'password') {
        input.type = 'text';
      } else {
        input.type = 'password';
      }
    }

    function handleGradeChange(grade) {
      const pathwayContainer = document.getElementById('trial-pathway-container');
      if (grade === 'Grade 10' || grade === 'Grade 11' || grade === 'Grade 12') {
        pathwayContainer.classList.remove('hidden');
      } else {
        pathwayContainer.classList.add('hidden');
      }
    }

    // Student Login Submission
    async function handleLoginSubmit(event) {
      event.preventDefault();
      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;
      const errorAlert = document.getElementById('login-error-alert');
      const submitBtn = document.getElementById('login-submit-btn');

      errorAlert.classList.add('hidden');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Verifying credentials...</span>';

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Invalid username or password. Please check your credentials.');
        }

        // Store session and redirect directly to Student Platform
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        window.location.href = '/app.html';
      } catch (err) {
        errorAlert.innerText = err.message;
        errorAlert.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Sign In to Learner Hub</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
        if (window.lucide) window.lucide.createIcons();
      }
    }

    // Student 14-Day Free Trial Registration
    async function handleTrialRegister(event) {
      event.preventDefault();
      const firstName = document.getElementById('trial-first-name').value.trim();
      const lastName = document.getElementById('trial-last-name').value.trim();
      const username = document.getElementById('trial-username').value.trim();
      const password = document.getElementById('trial-password').value;
      const grade = document.getElementById('trial-grade').value;
      const school = document.getElementById('trial-school').value.trim() || 'Nairobi Academy';
      const pathway = document.getElementById('trial-pathway')?.value || null;

      const errorAlert = document.getElementById('trial-error-alert');
      const submitBtn = document.getElementById('trial-submit-btn');

      errorAlert.classList.add('hidden');
      submitBtn.disabled = true;
      submitBtn.innerText = 'Creating Account & Starting Trial...';

      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username,
            password,
            firstName,
            lastName,
            grade,
            school,
            pathway
          })
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Registration failed');
        }

        // Auto-login into session and navigate to student dashboard
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        window.location.href = '/app.html';
      } catch (err) {
        errorAlert.innerText = err.message;
        errorAlert.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerText = 'Create Student Account & Begin 14-Day Free Trial';
      }
    }
  </script>

</body>
</html>
`;

fs.writeFileSync('index.html', htmlContent, 'utf8');
console.log('Successfully wrote Phase 6 transformed index.html! Size: ' + htmlContent.length + ' bytes');

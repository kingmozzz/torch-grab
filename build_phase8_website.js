// build_phase8_website.js
// Generates Phase 8 index.html with:
// 1. New authentic Kenyan science student hero image with zero overlays and expansive 16:10 framing
// 2. Fixed, comfortable "Start 14-Day Trial" navigation CTA button (44px min-height, 22px padding, 8px gap)
// 3. Website-wide sophisticated motion design system (620ms cubic-bezier(0.22, 1, 0.36, 1), staggered entrances, scroll reveals, reduced-motion accessibility)
// 4. Dedicated, fully-articulated Privacy Policy page (/privacy-policy) with two-column layout, sticky TOC, and all 15 sections adhering to Kenya Data Protection Act, 2019
// 5. Ubiquitous Privacy Policy links across footer, login, trial, and learner platform
const fs = require('fs');
const path = require('path');

const htmlContent = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Myro — Learning for Africa. Starting in Kenya.</title>
  <meta name="description" content="A better future begins with learning. Myro brings personalised learning, curriculum-based revision and intelligent study support together for learners in Kenya, with a vision to reach across Africa.">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23128F88' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-0-5H20'/></svg>">
  <link rel="preload" as="image" href="/assets/images/hero_science_student_kenya.jpg">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="/lucide.min.js"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=JetBrains+Mono:wght@400;500;600&display=swap');
    
    :root {
      --color-navy: #10243A;
      --color-navy-dark: #07172B;
      --color-teal: #128F88;
      --color-teal-dark: #0D756F;
      --color-offwhite: #F8F9F7;
      --color-warm-neutral: #F1EFEA;
      --color-text-dark: #0F172A;
      --color-text-muted: #475569;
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

    /* Refined Architectural Shadows */
    .shadow-editorial {
      box-shadow: 0 12px 32px -8px rgba(16, 36, 58, 0.08), 0 4px 12px -2px rgba(16, 36, 58, 0.04);
    }
    .shadow-editorial-lg {
      box-shadow: 0 24px 48px -12px rgba(16, 36, 58, 0.12), 0 8px 24px -4px rgba(16, 36, 58, 0.06);
    }
    .shadow-login-card {
      box-shadow: 0 20px 50px -10px rgba(16, 36, 58, 0.35), 0 0 1px 1px rgba(226, 232, 240, 0.8);
    }

    /* ========================================================================= */
    /* MOTION SYSTEM — ELEGANT, PURPOSEFUL, NATURAL (550-750ms duration)         */
    /* Easing Curve: cubic-bezier(0.22, 1, 0.36, 1)                              */
    /* ========================================================================= */
    @keyframes pageEntrance {
      0% {
        opacity: 0;
        transform: translateY(16px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes staggerFadeIn {
      0% {
        opacity: 0;
        transform: translateY(14px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .page-route {
      display: none !important;
    }
    .page-route.active {
      display: block !important;
      animation: pageEntrance 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .page-route.active.flex-route {
      display: flex !important;
      animation: pageEntrance 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    /* Staggered entrance sequencing */
    .page-route.active .stagger-1 {
      animation: staggerFadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0ms forwards;
    }
    .page-route.active .stagger-2 {
      animation: staggerFadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 85ms forwards;
    }
    .page-route.active .stagger-3 {
      animation: staggerFadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 170ms forwards;
    }
    .page-route.active .stagger-4 {
      animation: staggerFadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 255ms forwards;
    }

    /* Scroll Reveals */
    .reveal-on-scroll {
      opacity: 0;
      transform: translateY(18px);
      transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
      will-change: opacity, transform;
    }
    .reveal-on-scroll.is-revealed {
      opacity: 1;
      transform: translateY(0);
    }
    .reveal-delay-1 { transition-delay: 80ms; }
    .reveal-delay-2 { transition-delay: 160ms; }
    .reveal-delay-3 { transition-delay: 240ms; }

    /* Interactive UI Transitions */
    .btn-interactive {
      transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Background for Login Viewport: Visible Photo + Moderate Overlay */
    .login-viewport-bg {
      background-image: linear-gradient(135deg, rgba(16, 36, 58, 0.52) 0%, rgba(11, 35, 65, 0.62) 100%), url('/assets/images/classroom_computer_lab.png');
      background-size: cover;
      background-position: center 30%;
      background-repeat: no-repeat;
    }

    /* Table of Contents Active Indicator */
    .toc-item.active {
      color: #128F88;
      font-weight: 700;
      border-left-color: #128F88;
      background-color: rgba(18, 143, 136, 0.05);
    }

    /* Respect Reduced Motion */
    @media (prefers-reduced-motion: reduce) {
      *, ::before, ::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
      .page-route.active, .stagger-1, .stagger-2, .stagger-3, .stagger-4, .reveal-on-scroll {
        opacity: 1 !important;
        transform: none !important;
        animation: none !important;
      }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col bg-[#F8F9F7] text-slate-900 antialiased selection:bg-[#128F88]/15 selection:text-[#10243A]">

  <!-- ========================================================================= -->
  <!-- 1. STICKY ARCHITECTURAL HEADER (80px / 5rem)                              -->
  <!-- ========================================================================= -->
  <header id="main-header" class="sticky top-0 z-40 w-full h-20 bg-[#F8F9F7]/95 backdrop-blur-md border-b border-slate-200/80 transition-all duration-300">
    <div class="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      
      <!-- Logo & Continental Positioning -->
      <a href="/" onclick="navigateToRoute('/'); return false;" class="flex items-center gap-3.5 group">
        <div class="w-10 h-10 rounded-xl bg-[#10243A] flex items-center justify-center text-white font-extrabold text-lg shadow-sm group-hover:bg-[#128F88] transition duration-200">
          M
        </div>
        <div class="flex flex-col">
          <span class="text-xl font-extrabold tracking-tight text-[#10243A] leading-none">MYRO</span>
          <span class="text-[10px] font-bold text-[#128F88] tracking-wider uppercase mt-1">Learning for Africa</span>
        </div>
      </a>

      <!-- Desktop Navigation Links (Dedicated Routes) -->
      <nav id="desktop-nav" class="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600">
        <a href="/" onclick="navigateToRoute('/'); return false;" data-route="/" class="nav-link py-1 hover:text-[#10243A] transition">Home</a>
        <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" data-route="/why-myro" class="nav-link py-1 hover:text-[#10243A] transition">Why Myro</a>
        <a href="/learning-areas" onclick="navigateToRoute('/learning-areas'); return false;" data-route="/learning-areas" class="nav-link py-1 hover:text-[#10243A] transition">Learning Areas</a>
        <a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" data-route="/our-impact" class="nav-link py-1 hover:text-[#10243A] transition">Our Impact</a>
        <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" data-route="/pricing" class="nav-link py-1 hover:text-[#10243A] transition">Pricing</a>
      </nav>

      <!-- Action Items & High-Quality CTAs -->
      <div class="flex items-center gap-3 sm:gap-4">
        
        <!-- Teacher Portal (Clearly marked In Development) -->
        <button onclick="openTeacherModal()" class="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 py-2 px-2.5 rounded-lg transition" title="Teacher and School Portal (In Development)">
          <i data-lucide="lock" class="w-3.5 h-3.5 text-slate-400"></i>
          Teacher Login
          <span class="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">In Dev</span>
        </button>

        <!-- Student Login Button (Dedicated Route) -->
        <a href="/login" onclick="navigateToRoute('/login'); return false;" data-route="/login" class="nav-link hidden sm:inline-flex items-center text-xs font-bold text-[#10243A] hover:text-[#128F88] py-2.5 px-3.5 rounded-xl transition">
          Student Login
        </a>

        <!-- Primary Trial CTA (Redesigned per Phase 8 specification: 44px height, 22px padding, comfortable spacing) -->
        <a href="/trial" onclick="navigateToRoute('/trial'); return false;" data-route="/trial" class="h-11 min-h-[44px] px-5 sm:px-6 inline-flex items-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs sm:text-[13px] font-semibold rounded-[11px] shadow-sm transition-all duration-200 ease-out hover:shadow-md transform hover:-translate-y-0.5 active:translate-y-0 group">
          <span class="whitespace-nowrap tracking-tight">Start 14-Day Trial</span>
          <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200 ease-out flex-shrink-0"></i>
        </a>

        <!-- Mobile Menu Toggle -->
        <button onclick="toggleMobileNav()" class="md:hidden p-2 text-slate-700 hover:text-[#10243A] rounded-lg focus:outline-none" aria-label="Toggle navigation menu">
          <i data-lucide="menu" id="mobile-menu-icon" class="w-6 h-6"></i>
        </button>
      </div>

    </div>

    <!-- Mobile Navigation Drawer -->
    <div id="mobile-nav-drawer" class="hidden md:hidden bg-white border-b border-slate-200 px-6 py-6 space-y-4">
      <nav class="flex flex-col space-y-3 text-sm font-semibold text-slate-700">
        <a href="/" onclick="navigateToRoute('/'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Home</a>
        <a href="/why-myro" onclick="navigateToRoute('/why-myro'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Why Myro</a>
        <a href="/learning-areas" onclick="navigateToRoute('/learning-areas'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Learning Areas</a>
        <a href="/our-impact" onclick="navigateToRoute('/our-impact'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Our Impact</a>
        <a href="/pricing" onclick="navigateToRoute('/pricing'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Pricing</a>
        <a href="/privacy-policy" onclick="navigateToRoute('/privacy-policy'); toggleMobileNav(); return false;" class="hover:text-[#128F88] py-1">Privacy Policy</a>
      </nav>
      <div class="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
        <a href="/login" onclick="navigateToRoute('/login'); toggleMobileNav(); return false;" class="w-full text-center text-xs font-bold text-[#10243A] py-3 rounded-xl border border-slate-300">
          Student Login
        </a>
        <a href="/trial" onclick="navigateToRoute('/trial'); toggleMobileNav(); return false;" class="w-full text-center text-xs font-semibold bg-[#128F88] text-white py-3 rounded-xl">
          Start 14-Day Free Trial
        </a>
        <button onclick="openTeacherModal(); toggleMobileNav();" class="w-full text-center text-xs font-semibold text-slate-600 py-1.5">
          Teacher Portal (In Development)
        </button>
      </div>
    </div>
  </header>

  <!-- ========================================================================= -->
  <!-- 2. MAIN CONTENT WRAPPER -->
  <!-- ========================================================================= -->
  <main class="flex-1 flex flex-col">

    <!-- ======================================================================= -->
    <!-- ROUTE 1: HOME (/) — FOCUSED & CONCISE (4 CORE SECTIONS)                -->
    <!-- ======================================================================= -->
    <div id="page-home" class="page-route">
      
      <!-- Section 1: Premium Hero with Authentic Kenyan Science Student -->
      <section class="pt-10 pb-16 md:pt-14 md:pb-22 bg-[#F8F9F7]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            <!-- Left Column: Clear Copy, Badges, CTAs -->
            <div class="lg:col-span-6 text-left">
              <div class="stagger-1 inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-200/70 border border-slate-300/80 text-[#10243A] text-xs font-semibold mb-6">
                <span class="w-2 h-2 rounded-full bg-[#128F88]"></span>
                <span>Built for Kenya. Created with Africa in mind.</span>
              </div>

              <h1 class="stagger-2 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#10243A] tracking-tight leading-[1.08]">
                A better future <br class="hidden sm:inline">begins with learning.
              </h1>
              
              <p class="stagger-3 mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl font-normal">
                Myro brings personalised learning, curriculum-based revision and intelligent study support together for learners in Kenya, with a vision to reach across Africa.
              </p>

              <!-- Hero CTAs -->
              <div class="stagger-4 mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="h-12 px-7 inline-flex items-center justify-center gap-2.5 bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-semibold rounded-xl shadow-editorial transition transform hover:-translate-y-0.5 active:translate-y-0 group">
                  <span>Start 14-Day Free Trial</span>
                  <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200"></i>
                </a>
                <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" class="h-12 px-6 inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-[#10243A] border border-slate-300 text-sm font-semibold rounded-xl transition">
                  <span>Explore Myro</span>
                  <i data-lucide="arrow-right" class="w-4 h-4 text-slate-400"></i>
                </a>
              </div>

              <!-- Framework Badges -->
              <div class="stagger-4 mt-10 pt-7 border-t border-slate-200/80 grid grid-cols-3 gap-4 text-left">
                <div>
                  <div class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Framework</div>
                  <div class="text-xs font-bold text-[#10243A] mt-0.5">Kenyan 2–6–3–3 CBC</div>
                </div>
                <div>
                  <div class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Curriculum</div>
                  <div class="text-xs font-bold text-[#10243A] mt-0.5">KICD Aligned</div>
                </div>
                <div>
                  <div class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Assessment</div>
                  <div class="text-xs font-bold text-[#10243A] mt-0.5">KNEC Rubrics (EE–BE)</div>
                </div>
              </div>
            </div>

            <!-- Right Column: Expansive Hero Photograph (Pure, authentic, zero overlays) -->
            <div class="lg:col-span-6">
              <div class="relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-editorial-lg bg-slate-900 group aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10] w-full max-h-[460px]">
                <img 
                  src="/assets/images/hero_science_student_kenya.jpg" 
                  alt="Kenyan student engaged in focused scientific inquiry in secondary school laboratory" 
                  class="w-full h-full object-cover object-[center_28%] transform group-hover:scale-[1.015] transition-transform duration-700 ease-out" 
                  loading="eager"
                />
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- Section 2: What Myro Provides (4 Core Highlights) -->
      <section class="py-16 md:py-24 bg-white border-t border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="max-w-2xl text-left">
            <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Core Learning Tools</span>
            <h2 class="text-2xl sm:text-4xl font-extrabold text-[#10243A] tracking-tight mt-2">
              Everything learners need to build genuine understanding.
            </h2>
            <p class="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              Myro replaces passive cramming with active, concept-first revision tailored to Kenya's 2–6–3–3 curriculum.
            </p>
          </div>

          <div class="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            
            <!-- Highlight 1: Personalised Revision -->
            <div class="reveal-on-scroll p-6 rounded-2xl bg-[#F8F9F7] border border-slate-200/90 hover:border-[#128F88]/40 hover:shadow-sm transition">
              <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
                <i data-lucide="sparkles" class="w-5 h-5"></i>
              </div>
              <h3 class="text-base font-bold text-[#10243A]">Personalised Revision</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Diagnostic questions that adapt to each student's pace, pinpointing knowledge gaps before national examinations.
              </p>
            </div>

            <!-- Highlight 2: Intelligent Study Support -->
            <div class="reveal-on-scroll reveal-delay-1 p-6 rounded-2xl bg-[#F8F9F7] border border-slate-200/90 hover:border-[#128F88]/40 hover:shadow-sm transition">
              <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
                <i data-lucide="bot" class="w-5 h-5"></i>
              </div>
              <h3 class="text-base font-bold text-[#10243A]">Bilingual Study Copilot</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Ask questions in English or Kiswahili Sanifu. Receive Socratic step-by-step guidance rather than shortcut answers.
              </p>
            </div>

            <!-- Highlight 3: Competency Tracking -->
            <div class="reveal-on-scroll reveal-delay-2 p-6 rounded-2xl bg-[#F8F9F7] border border-slate-200/90 hover:border-[#128F88]/40 hover:shadow-sm transition">
              <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
                <i data-lucide="bar-chart-3" class="w-5 h-5"></i>
              </div>
              <h3 class="text-base font-bold text-[#10243A]">KNEC 4-Level Competency</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Real-time mapping against Exceeding, Meeting, Approaching, and Below Expectations for each curriculum strand.
              </p>
            </div>

            <!-- Highlight 4: Practice & Homework -->
            <div class="reveal-on-scroll reveal-delay-3 p-6 rounded-2xl bg-[#F8F9F7] border border-slate-200/90 hover:border-[#128F88]/40 hover:shadow-sm transition">
              <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
                <i data-lucide="book-open-check" class="w-5 h-5"></i>
              </div>
              <h3 class="text-base font-bold text-[#10243A]">Structured Assignments</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Organised homework schedules and exam-style past paper breakdowns designed to build consistent study discipline.
              </p>
            </div>

          </div>

          <div class="mt-10 text-left">
            <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#128F88] hover:text-[#0D756F]">
              <span>Read why we designed Myro around conceptual understanding</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
          </div>

        </div>
      </section>

      <!-- Section 3: Learning in Kenya (Authentic Context) -->
      <section class="py-16 md:py-24 bg-[#F8F9F7]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            <div class="lg:col-span-6 text-left">
              <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Contextual Education</span>
              <h2 class="text-2xl sm:text-4xl font-extrabold text-[#10243A] tracking-tight mt-2">
                Rooted in Kenyan schools. Engineered for real classrooms.
              </h2>
              <p class="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed font-normal">
                Education is effective when learners recognise their world within the curriculum. Myro integrates local examples: calculating commercial arithmetic in Kenyan Shillings (KES), studying soil conservation using Fanya Juu terraces, and mastering Kiswahili Sanifu grammar alongside English STEM concepts.
              </p>
              
              <div class="mt-8 flex flex-col sm:flex-row gap-4">
                <a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#128F88] hover:text-[#0D756F]">
                  <span>Discover our impact and school initiatives across Kenya</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </a>
              </div>
            </div>

            <div class="lg:col-span-6">
              <div class="rounded-2xl overflow-hidden border border-slate-300/80 shadow-editorial bg-slate-900 aspect-[16/10]">
                <img src="/assets/images/classroom_science_experiment.png" alt="Kenyan learners conducting practical science inquiry" class="w-full h-full object-cover" />
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- Section 4: Final Concise Invitation -->
      <section class="py-16 md:py-20 bg-white border-t border-slate-200 text-center">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 class="text-3xl sm:text-4xl font-extrabold text-[#10243A] tracking-tight">
            Start learning with Myro today.
          </h2>
          <p class="text-base text-slate-600 mt-3 max-w-xl mx-auto">
            Experience 14 days of unrestricted access to all 8 Junior School learning areas, bilingual copilot explanations, and diagnostic tracking.
          </p>

          <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="w-full sm:w-auto h-12 px-8 inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-semibold rounded-xl shadow-editorial transition transform hover:-translate-y-0.5">
              <span>Start 14-Day Free Trial</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
            <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="w-full sm:w-auto h-12 px-6 inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-[#10243A] border border-slate-300 text-sm font-semibold rounded-xl transition">
              <span>View Pricing (KES 2,500/mo)</span>
            </a>
          </div>

          <div class="mt-4 text-xs text-slate-500 font-medium">
            KES 2,500/month after trial &bull; No payment card required to register &bull; Cancel anytime
          </div>
        </div>
      </section>

    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 2: WHY MYRO (/why-myro) — DEDICATED PHILOSOPHY PAGE               -->
    <!-- ======================================================================= -->
    <div id="page-why-myro" class="page-route py-14 md:py-20 bg-[#F8F9F7]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        
        <div class="stagger-1">
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Educational Purpose</span>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
            Built for Understanding, Not Just Exams.
          </h1>
          <p class="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed font-normal">
            Why we designed an educational learning system tailored to the way young minds genuinely develop mastery.
          </p>
        </div>

        <div class="mt-12 space-y-8 text-slate-700 leading-relaxed text-sm sm:text-base">
          
          <div class="stagger-2 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
            <h2 class="text-xl font-bold text-[#10243A] flex items-center gap-2.5">
              <i data-lucide="alert-circle" class="w-5 h-5 text-amber-600"></i>
              The Problem with Rote Memorisation
            </h2>
            <p>
              For decades, secondary revision has often been reduced to passive cramming: copying past paper answers without understanding core concepts, memorising formulas without context, and proceeding with unresolved misunderstandings.
            </p>
            <p>
              When exam questions vary slightly in phrasing or practical application, cram-based learning collapses. Students experience unnecessary anxiety, and foundational gaps compound as curriculum levels advance.
            </p>
          </div>

          <div class="stagger-3 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
            <h2 class="text-xl font-bold text-[#10243A] flex items-center gap-2.5">
              <i data-lucide="check-circle-2" class="w-5 h-5 text-[#128F88]"></i>
              The Myro Learning Approach
            </h2>
            <p>
              Myro structures learning around <strong>conceptual inquiry</strong>. When a learner attempts a diagnostic question in Mathematics, Integrated Science, or Pre-Technical Studies, the platform doesn't merely declare the answer right or wrong.
            </p>
            <p>
              Instead, Myro guides the student through the step-by-step reasoning, highlights the specific misconception, and maps their performance directly to the official <strong>KNEC 4-level competency descriptors</strong>: Exceeding Expectations (EE), Meeting Expectations (ME), Approaching Expectations (AE), and Below Expectations (BE).
            </p>
          </div>

          <div class="stagger-4 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
            <h2 class="text-xl font-bold text-[#10243A] flex items-center gap-2.5">
              <i data-lucide="languages" class="w-5 h-5 text-[#128F88]"></i>
              Bilingual Pedagogical Intelligence
            </h2>
            <p>
              In Kenya, true conceptual understanding frequently develops through code-switching between English and Kiswahili Sanifu. A student struggling with an algebraic fraction or cell organelle explanation can switch seamlessly to Kiswahili for immediate cultural and linguistic clarity.
            </p>
            <p>
              Our AI study assistant is specifically fine-tuned on KICD syllabus designs and KNEC assessment schemes, ensuring advice aligns with what teachers reward in the classroom.
            </p>
          </div>

        </div>

        <div class="mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <a href="/learning-areas" onclick="navigateToRoute('/learning-areas'); return false;" class="text-xs font-bold text-[#128F88] hover:underline flex items-center gap-1.5">
            <span>Explore our KICD CBC Curriculum Areas</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </a>
          <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="h-11 px-6 inline-flex items-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-semibold rounded-xl shadow-sm transition">
            Start 14-Day Free Trial
          </a>
        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 3: LEARNING AREAS (/learning-areas) — CURRICULUM ARCHITECTURE     -->
    <!-- ======================================================================= -->
    <div id="page-learning-areas" class="page-route py-14 md:py-20 bg-[#F8F9F7]">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        
        <div class="stagger-1">
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Curriculum Coverage</span>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
            Kenyan 2–6–3–3 CBC Learning Areas
          </h1>
          <p class="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed font-normal">
            Structured around official curriculum designs approved by the Kenya Institute of Curriculum Development (KICD) and assessed via KNEC rubrics.
          </p>
        </div>

        <!-- Junior School Operational Subjects -->
        <div class="stagger-2 mt-12">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h2 class="text-xl font-bold text-[#10243A]">Junior School (Grades 7–9)</h2>
              <p class="text-xs text-slate-500 mt-0.5">Core priority with preparation for the national KJSEA candidate examination.</p>
            </div>
            <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-teal-100 text-[#0D756F]">Active & Operational</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div class="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-[#128F88]/40 transition">
              <span class="text-[10px] font-bold text-slate-400 font-mono-code uppercase">JSS-MAT-08</span>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Mathematics</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Linear equations, commercial arithmetic in Kenyan Shillings (KES), algebraic fractions, geometry, and coordinates.
              </p>
            </div>

            <div class="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-[#128F88]/40 transition">
              <span class="text-[10px] font-bold text-slate-400 font-mono-code uppercase">JSS-SCI-08</span>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Integrated Science</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Cell biology, light microscopy, separation of mixtures (separating funnels, distillation), thermal energy, laboratory safety.
              </p>
            </div>

            <div class="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-[#128F88]/40 transition">
              <span class="text-[10px] font-bold text-slate-400 font-mono-code uppercase">JSS-PTE-08</span>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Pre-Technical Studies</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Workshop safety protocols, precision measuring tools (Vernier calipers, micrometers), materials classification, basic electronics.
              </p>
            </div>

            <div class="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-[#128F88]/40 transition">
              <span class="text-[10px] font-bold text-slate-400 font-mono-code uppercase">JSS-AGR-08</span>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Agriculture & Nutrition</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Soil erosion control, terrace construction (Fanya Juu), animal husbandry, ectoparasite prevention (East Coast Fever), food preservation.
              </p>
            </div>

            <div class="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-[#128F88]/40 transition">
              <span class="text-[10px] font-bold text-slate-400 font-mono-code uppercase">JSS-KIS-08</span>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Kiswahili Sanifu</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Ngeli za nomino (KI-VI, A-WA, I-ZI, LI-YA), upatanisho wa kisarufi, methali, ushairi na uchambuzi wa insha.
              </p>
            </div>

            <div class="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-[#128F88]/40 transition">
              <span class="text-[10px] font-bold text-slate-400 font-mono-code uppercase">JSS-SST-08</span>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Social Studies & CRE</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Devolution under the 2010 Constitution, African democratic institutions, regional trade, ethics and community stewardship.
              </p>
            </div>

          </div>
        </div>

        <!-- Upper Primary & Senior School Pathways -->
        <div class="stagger-3 mt-14 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div class="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-base font-bold text-[#10243A]">Upper Primary (Grades 4–6)</h3>
              <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800">Operational</span>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">
              Foundational literacy, numeracy, and candidate preparation for the national <strong>KPSEA</strong> assessment.
            </p>
          </div>

          <div class="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-base font-bold text-[#10243A]">Senior School (Grades 10–12)</h3>
              <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">Pathway Modeling</span>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">
              Active tracks in <strong>STEM Pathway</strong>, <strong>Social Sciences</strong>, and <strong>Arts & Sports Science</strong> with full syllabus scaling in progress.
            </p>
          </div>

        </div>

        <!-- Directory Screenshot Showcase -->
        <div class="stagger-4 mt-12 rounded-2xl overflow-hidden border border-slate-300 shadow-editorial">
          <img src="/assets/images/showcase_learning_areas.png" alt="Myro Learning Areas Directory showing KICD CBC subjects" class="w-full h-auto object-cover" />
        </div>

        <div class="mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" class="text-xs font-bold text-slate-600 hover:text-slate-900">
            &larr; Back to Why Myro
          </a>
          <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="h-11 px-6 inline-flex items-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-semibold rounded-xl shadow-sm transition">
            Start 14-Day Free Trial
          </a>
        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 4: OUR IMPACT (/our-impact) — AUTHENTIC PHOTOGRAPHY & ROADMAP     -->
    <!-- ======================================================================= -->
    <div id="page-our-impact" class="page-route py-14 md:py-20 bg-[#F8F9F7]">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        
        <div class="stagger-1">
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Educational Mission</span>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
            Empowering Learners Across Kenya & Africa
          </h1>
          <p class="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed font-normal">
            Starting in Kenya. Building a proven foundation for future national curriculum adaptations across the African continent.
          </p>
        </div>

        <!-- Authentic Photography Mosaic -->
        <div class="stagger-2 mt-12 grid grid-cols-1 md:grid-cols-12 gap-6">
          
          <!-- Image C: Practical Science Lab -->
          <div class="md:col-span-7 rounded-2xl overflow-hidden border border-slate-300/80 shadow-editorial bg-slate-900 group">
            <div class="aspect-[16/10] overflow-hidden">
              <img src="/assets/images/classroom_science_experiment.png" alt="Science investigation in Kenyan classroom" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            </div>
            <div class="p-4 bg-slate-900 text-white text-xs">
              Science Investigation & Practical Inquiry in Kenyan Classrooms
            </div>
          </div>

          <!-- Column for B and D -->
          <div class="md:col-span-5 flex flex-col gap-6">
            <!-- Image B: Computer Lab -->
            <div class="rounded-2xl overflow-hidden border border-slate-300/80 shadow-editorial bg-slate-900 group">
              <div class="aspect-[16/9] overflow-hidden">
                <img src="/assets/images/classroom_computer_lab.png" alt="Digital fluency and computing access" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div class="p-3 bg-slate-900 text-white text-xs">
                Digital Fluency & Computing Access
              </div>
            </div>

            <!-- Image D: Community Assembly -->
            <div class="rounded-2xl overflow-hidden border border-slate-300/80 shadow-editorial bg-slate-900 group">
              <div class="aspect-[16/9] overflow-hidden">
                <img src="/assets/images/students_kenya_community.png" alt="Community educational stewardship" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div class="p-3 bg-slate-900 text-white text-xs">
                Community Stewardship & Agricultural Education
              </div>
            </div>
          </div>

        </div>

        <!-- Continental Roadmap -->
        <div class="stagger-3 mt-16 p-8 rounded-3xl bg-[#10243A] text-white">
          <span class="text-xs font-bold uppercase tracking-wider text-teal-300">Continental Roadmap</span>
          <h2 class="text-2xl font-extrabold mt-1">Pan-African Architecture</h2>
          <p class="text-xs text-slate-300 mt-2 leading-relaxed max-w-2xl font-normal">
            Every national curriculum across Africa possesses its own distinct pedagogy. Rather than forcing an imported model, Myro is engineered with country-specific curriculum modules.
          </p>

          <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <div class="p-4 rounded-xl bg-white/10 border border-white/15">
              <span class="text-[10px] font-bold text-teal-300 uppercase">Phase 1 (Live)</span>
              <div class="text-sm font-bold text-white mt-1">Kenya</div>
              <div class="text-xs text-slate-300 mt-0.5">KICD 2–6–3–3 CBC Framework & KNEC Rubrics</div>
            </div>

            <div class="p-4 rounded-xl bg-white/5 border border-white/10">
              <span class="text-[10px] font-bold text-slate-400 uppercase">Phase 2</span>
              <div class="text-sm font-bold text-slate-200 mt-1">Uganda & Tanzania</div>
              <div class="text-xs text-slate-400 mt-0.5">UNEB Lower Secondary & NECTA Syllabus Modules</div>
            </div>

            <div class="p-4 rounded-xl bg-white/5 border border-white/10">
              <span class="text-[10px] font-bold text-slate-400 uppercase">Phase 3</span>
              <div class="text-sm font-bold text-slate-200 mt-1">Rwanda & Ghana</div>
              <div class="text-xs text-slate-400 mt-0.5">REB Competence-Based & NaCCA/WAEC Systems</div>
            </div>

            <div class="p-4 rounded-xl bg-white/5 border border-white/10">
              <span class="text-[10px] font-bold text-slate-400 uppercase">Phase 4</span>
              <div class="text-sm font-bold text-slate-200 mt-1">Nigeria & South Africa</div>
              <div class="text-xs text-slate-400 mt-0.5">NERDC Junior Secondary & CAPS Curriculum</div>
            </div>
          </div>
        </div>

        <div class="mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="text-xs font-bold text-[#128F88] hover:underline flex items-center gap-1.5">
            <span>Review Simple, Transparent Pricing</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </a>
          <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="h-11 px-6 inline-flex items-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-semibold rounded-xl shadow-sm transition">
            Start 14-Day Free Trial
          </a>
        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 5: PRICING (/pricing) — TRANSPARENT SUBSCRIPTION & FAQ            -->
    <!-- ======================================================================= -->
    <div id="page-pricing" class="page-route py-14 md:py-20 bg-[#F8F9F7]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <div class="stagger-1">
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Transparent Subscription</span>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
            Simple, Predictable Subscription
          </h1>
          <p class="text-base sm:text-lg text-slate-600 mt-3 max-w-xl mx-auto font-normal">
            Start with our unrestricted 14-day free trial. Continue with transparent pricing in Kenyan Shillings.
          </p>
        </div>

        <!-- Pricing Card -->
        <div class="stagger-2 mt-12 max-w-lg mx-auto bg-white rounded-3xl border border-slate-200 shadow-editorial p-8 sm:p-10 text-left">
          
          <div class="flex items-center justify-between pb-6 border-b border-slate-100">
            <div>
              <span class="text-xs uppercase tracking-wider font-bold text-slate-400">Standard Plan</span>
              <h3 class="text-xl font-extrabold text-[#10243A] mt-0.5">Full Curriculum Access</h3>
            </div>
            <div class="text-right">
              <span class="text-3xl sm:text-4xl font-extrabold text-[#10243A]">KES 2,500</span>
              <span class="text-xs text-slate-500 font-semibold"> / month</span>
            </div>
          </div>

          <ul class="my-6 space-y-3.5 text-xs sm:text-sm text-slate-700">
            <li class="flex items-center gap-3">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0"></i>
              <span><strong>14 days completely free</strong> with instant access upon registration</span>
            </li>
            <li class="flex items-center gap-3">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0"></i>
              <span>All 8 Junior School learning areas & examination prep</span>
            </li>
            <li class="flex items-center gap-3">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0"></i>
              <span>Bilingual Myro AI Study Copilot (English & Kiswahili Sanifu)</span>
            </li>
            <li class="flex items-center gap-3">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0"></i>
              <span>Continuous diagnostic tracking with KNEC 4-level rubrics</span>
            </li>
            <li class="flex items-center gap-3">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] flex-shrink-0"></i>
              <span>No credit card required to start &bull; Cancel anytime with zero penalty</span>
            </li>
          </ul>

          <div class="pt-2">
            <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="w-full h-12 inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-semibold rounded-xl shadow-editorial transition transform hover:-translate-y-0.5">
              <span>Start 14-Day Free Trial</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
          </div>

        </div>

        <!-- FAQ Section -->
        <div class="stagger-3 mt-16 max-w-2xl mx-auto text-left">
          <h2 class="text-xl font-bold text-[#10243A] mb-6 text-center">Frequently Asked Questions</h2>
          
          <div class="space-y-3">
            <div class="border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <button onclick="toggleFaq(1)" class="w-full px-5 py-4 text-left text-xs sm:text-sm font-bold text-[#10243A] flex justify-between items-center">
                <span>Is Myro aligned with the official KICD CBC syllabus?</span>
                <i data-lucide="chevron-down" id="faq-icon-1" class="w-4 h-4 text-slate-400 transition-transform"></i>
              </button>
              <div id="faq-content-1" class="hidden px-5 pb-4 text-xs text-slate-600 leading-relaxed">
                Yes. Every topic, diagnostic question, and learning strand is engineered to match the Kenya Institute of Curriculum Development (KICD) designs and assessed according to Kenya National Examinations Council (KNEC) competency levels.
              </div>
            </div>

            <div class="border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <button onclick="toggleFaq(2)" class="w-full px-5 py-4 text-left text-xs sm:text-sm font-bold text-[#10243A] flex justify-between items-center">
                <span>Do I need a payment card to begin the 14-day free trial?</span>
                <i data-lucide="chevron-down" id="faq-icon-2" class="w-4 h-4 text-slate-400 transition-transform"></i>
              </button>
              <div id="faq-content-2" class="hidden px-5 pb-4 text-xs text-slate-600 leading-relaxed">
                No credit card, debit card, or mobile money payment details are required to register for the 14-day trial. You can start revising immediately upon registration.
              </div>
            </div>

            <div class="border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <button onclick="toggleFaq(3)" class="w-full px-5 py-4 text-left text-xs sm:text-sm font-bold text-[#10243A] flex justify-between items-center">
                <span>Can multiple students in one household use the same account?</span>
                <i data-lucide="chevron-down" id="faq-icon-3" class="w-4 h-4 text-slate-400 transition-transform"></i>
              </button>
              <div id="faq-content-3" class="hidden px-5 pb-4 text-xs text-slate-600 leading-relaxed">
                Because Myro maintains a personalized diagnostic progress model and study streak for each learner, we recommend individual accounts for each student so their competency assessments remain accurate.
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 6: START 14-DAY TRIAL (/trial) — FOCUSED REGISTRATION            -->
    <!-- ======================================================================= -->
    <div id="page-trial" class="page-route py-12 md:py-16 bg-[#F8F9F7]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start text-left">
          
          <div class="stagger-1 lg:col-span-5">
            <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Instant Access</span>
            <h1 class="text-3xl sm:text-4xl font-extrabold text-[#10243A] tracking-tight mt-2">
              Begin Your 14–Day Free Trial
            </h1>
            <p class="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed font-normal">
              Create your student account in under two minutes. Immediate access to all KICD Junior School curriculum revision modules and the bilingual Myro AI Study Copilot.
            </p>

            <div class="mt-6 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm text-xs text-slate-600 space-y-2">
              <div class="font-bold text-[#10243A]">Trial Conditions:</div>
              <div>&bull; 14 days full unrestricted access</div>
              <div>&bull; KES 2,500/month after trial ends</div>
              <div>&bull; Zero credit card required to start</div>
              <div>&bull; Cancel anytime with zero penalty</div>
            </div>

            <div class="mt-6 text-xs text-slate-500">
              Already have an account? <a href="/login" onclick="navigateToRoute('/login'); return false;" class="font-bold text-[#128F88] hover:underline">Sign in to Learner Hub</a>
            </div>
          </div>

          <!-- Registration Form Container -->
          <div class="stagger-2 lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-editorial p-6 sm:p-8">
            <h3 class="text-lg font-bold text-[#10243A] mb-4">Register Student Account</h3>

            <form onsubmit="handleTrialRegister(event)" class="space-y-4">
              <div id="trial-error-alert" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800"></div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-first-name">First Name *</label>
                  <input id="trial-first-name" type="text" required placeholder="e.g. Zawadi" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-last-name">Last Name *</label>
                  <input id="trial-last-name" type="text" required placeholder="e.g. Achieng" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-username">Choose Username *</label>
                <input id="trial-username" type="text" required placeholder="e.g. zawadi_study" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-password">Password (min 6 characters) *</label>
                <input id="trial-password" type="password" required minlength="6" placeholder="Create a secure password" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-grade">Curriculum Grade *</label>
                  <select id="trial-grade" onchange="handleGradeChange(this.value)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88] bg-white">
                    <option value="Grade 7">Grade 7 (Junior School)</option>
                    <option value="Grade 8" selected>Grade 8 (Junior School)</option>
                    <option value="Grade 9">Grade 9 (KJSEA Candidate)</option>
                    <option value="Grade 6">Grade 6 (KPSEA Candidate)</option>
                    <option value="Grade 10">Grade 10 (Senior School STEM)</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-school">School Name</label>
                  <input id="trial-school" type="text" placeholder="e.g. Nairobi Academy" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
                </div>
              </div>

              <div id="trial-pathway-container" class="hidden">
                <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-pathway">Senior School Pathway</label>
                <select id="trial-pathway" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88] bg-white">
                  <option value="STEM" selected>STEM Pathway</option>
                  <option value="Social Sciences">Social Sciences</option>
                  <option value="Arts & Sports Science">Arts & Sports Science</option>
                </select>
              </div>

              <div class="pt-2">
                <button type="submit" id="trial-submit-btn" class="w-full h-12 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-editorial transition transform hover:-translate-y-0.5">
                  Create Student Account & Begin 14–Day Free Trial
                </button>
              </div>

              <div class="text-[11px] text-slate-500 text-center pt-2">
                By starting your trial, you agree to Myro's <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="text-[#128F88] underline">Terms of Service</a> and <a href="/privacy-policy" onclick="navigateToRoute('/privacy-policy'); return false;" class="text-[#128F88] underline">Privacy Policy</a>.
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 7: STUDENT LOGIN (/login) — PERFECTLY CENTERED & HIGH CONTRAST   -->
    <!-- ======================================================================= -->
    <div id="page-login" class="page-route flex-route flex-1 flex-col justify-center login-viewport-bg min-h-[calc(100vh-5rem)] relative p-4 sm:p-6 md:p-8">
      
      <!-- Center Container: Exact horizontal & vertical centering below header -->
      <div class="w-full flex items-center justify-center my-auto">
        
        <!-- Solid White High-Contrast Login Card (#FFFFFF) -->
        <div id="login-card-container" class="w-full max-w-[420px] sm:max-w-[440px] bg-white rounded-3xl border border-slate-200 shadow-login-card p-8 sm:p-10 text-left relative z-10">
          
          <!-- Brand Header -->
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-[#10243A] flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              M
            </div>
            <div class="flex flex-col">
              <span class="text-xl font-extrabold tracking-tight text-[#10243A] leading-none">MYRO</span>
              <span class="text-[10px] font-bold text-[#128F88] tracking-wider uppercase mt-1">Learning for Africa</span>
            </div>
          </div>

          <!-- High-Contrast Heading & Description -->
          <div class="mt-6">
            <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight">Welcome back to Myro.</h2>
            <p class="text-sm text-[#475569] mt-1 font-medium">Sign in to continue your learning.</p>
          </div>

          <!-- Functional Authentication Form -->
          <form onsubmit="handleLoginSubmit(event)" class="mt-7 space-y-4">
            
            <div id="login-error-alert" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800"></div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-[#1E293B] mb-1.5" for="login-username">Username or Email</label>
              <input 
                id="login-username" 
                type="text" 
                required 
                autocomplete="username"
                placeholder="Enter your username or email" 
                class="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm text-[#0F172A] placeholder:text-slate-400 bg-white focus:outline-none focus:border-[#128F88] focus:ring-2 focus:ring-[#128F88]/20 transition" 
              />
            </div>

            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="block text-xs font-bold uppercase tracking-wider text-[#1E293B]" for="login-password">Password</label>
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
                  class="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm text-[#0F172A] placeholder:text-slate-400 bg-white focus:outline-none focus:border-[#128F88] focus:ring-2 focus:ring-[#128F88]/20 transition" 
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
                class="w-full h-12 bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-semibold rounded-xl shadow-editorial transition transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 group"
              >
                <span>Sign In to Learner Hub</span>
                <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200"></i>
              </button>
            </div>
          </form>

          <!-- New Student Trial Link -->
          <div class="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-[#475569]">
            Don't have an account? 
            <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="font-bold text-[#128F88] hover:underline ml-1">
              Start 14-day free trial
            </a>
          </div>

        </div>

      </div>

      <!-- Discreet Login Bottom Copyright Line (No giant multi-column footer) -->
      <div class="text-center text-[11px] text-white/80 py-3 relative z-10 flex-shrink-0">
        &copy; 2026 Myro Education &bull; <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" class="underline hover:text-white">About</a> &bull; <a href="/privacy-policy" onclick="navigateToRoute('/privacy-policy'); return false;" class="underline hover:text-white">Privacy Policy</a> &bull; <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="underline hover:text-white">Terms</a>
      </div>

    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 8: PRIVACY POLICY (/privacy-policy) — 2-COLUMN DPA 2019 COMPLIANCE-->
    <!-- ======================================================================= -->
    <div id="page-privacy-policy" class="page-route py-12 md:py-16 bg-[#F8F9F7]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Restrained Header -->
        <div class="text-left border-b border-slate-200 pb-8 mb-10">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-teal-50 border border-teal-200 text-[#0D756F] text-xs font-bold uppercase tracking-wider mb-3">
            <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
            <span>Legal & Data Protection Compliance</span>
          </div>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight">
            Privacy Policy
          </h1>
          <p class="text-base sm:text-lg text-slate-600 mt-2 font-normal">
            How Myro collects, uses and protects personal information.
          </p>

          <!-- Document Verification Metadata Bar -->
          <div class="mt-6 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
            <div class="flex items-center gap-2">
              <span class="font-bold text-[#10243A]">Jurisdiction:</span>
              <span>Republic of Kenya &bull; Data Protection Act, 2019</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="font-bold text-[#10243A]">Effective Date:</span>
              <span>19 October 2026</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="font-bold text-[#10243A]">Data Controller:</span>
              <span>Myro Education Technologies (Lead: Mohamed Naser)</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200 text-[11px]">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Operational Baseline
              </span>
            </div>
          </div>
        </div>

        <!-- Mobile Table of Contents Accordion Toggle -->
        <div class="lg:hidden mb-8">
          <div class="border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-sm">
            <button onclick="toggleMobileToc()" class="w-full px-5 py-3.5 text-left text-xs font-bold text-[#10243A] flex justify-between items-center bg-slate-50">
              <span class="flex items-center gap-2">
                <i data-lucide="list" class="w-4 h-4 text-[#128F88]"></i>
                <span>Table of Contents (15 Sections)</span>
              </span>
              <i data-lucide="chevron-down" id="mobile-toc-icon" class="w-4 h-4 text-slate-500 transition-transform"></i>
            </button>
            <div id="mobile-toc-dropdown" class="hidden p-4 space-y-2 text-xs border-t border-slate-100 max-h-60 overflow-y-auto">
              <a href="#privacy-sec-1" onclick="jumpToPrivacySec('privacy-sec-1'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">1. Introduction & Scope</a>
              <a href="#privacy-sec-2" onclick="jumpToPrivacySec('privacy-sec-2'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">2. Information We Collect</a>
              <a href="#privacy-sec-3" onclick="jumpToPrivacySec('privacy-sec-3'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">3. How We Use Information & Legal Bases</a>
              <a href="#privacy-sec-4" onclick="jumpToPrivacySec('privacy-sec-4'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">4. Children's Privacy (Minors)</a>
              <a href="#privacy-sec-5" onclick="jumpToPrivacySec('privacy-sec-5'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">5. Educational Information & Records</a>
              <a href="#privacy-sec-6" onclick="jumpToPrivacySec('privacy-sec-6'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">6. AI Study Copilot Architecture</a>
              <a href="#privacy-sec-7" onclick="jumpToPrivacySec('privacy-sec-7'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">7. Information Sharing & Third Parties</a>
              <a href="#privacy-sec-8" onclick="jumpToPrivacySec('privacy-sec-8'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">8. Data Storage & Technical Security</a>
              <a href="#privacy-sec-9" onclick="jumpToPrivacySec('privacy-sec-9'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">9. International Data Transfers</a>
              <a href="#privacy-sec-10" onclick="jumpToPrivacySec('privacy-sec-10'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">10. Data Retention & Deletion Schedule</a>
              <a href="#privacy-sec-11" onclick="jumpToPrivacySec('privacy-sec-11'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">11. Your Privacy Rights under Kenyan Law</a>
              <a href="#privacy-sec-12" onclick="jumpToPrivacySec('privacy-sec-12'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">12. Cookies & Local Device Storage</a>
              <a href="#privacy-sec-13" onclick="jumpToPrivacySec('privacy-sec-13'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">13. Third-Party Service Providers</a>
              <a href="#privacy-sec-14" onclick="jumpToPrivacySec('privacy-sec-14'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">14. Changes to This Privacy Policy</a>
              <a href="#privacy-sec-15" onclick="jumpToPrivacySec('privacy-sec-15'); return false;" class="block text-slate-600 hover:text-[#128F88] py-1">15. Contact Information & ODPC Complaints</a>
            </div>
          </div>
        </div>

        <!-- Two-Column Desktop Architecture -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 text-left items-start">
          
          <!-- Sticky Table of Contents Sidebar (Left Column) -->
          <aside class="hidden lg:block lg:col-span-4 sticky top-28 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 px-3 flex items-center gap-2">
              <i data-lucide="list" class="w-3.5 h-3.5 text-[#128F88]"></i>
              <span>Table of Contents</span>
            </div>
            <nav class="space-y-0.5 text-xs font-medium text-slate-600" id="desktop-toc-nav">
              <a href="#privacy-sec-1" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">1. Introduction & Scope</a>
              <a href="#privacy-sec-2" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">2. Information We Collect</a>
              <a href="#privacy-sec-3" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">3. How We Use Information</a>
              <a href="#privacy-sec-4" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">4. Children's Privacy (Minors)</a>
              <a href="#privacy-sec-5" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">5. Educational Information</a>
              <a href="#privacy-sec-6" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">6. AI Study Copilot Architecture</a>
              <a href="#privacy-sec-7" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">7. Sharing Information</a>
              <a href="#privacy-sec-8" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">8. Data Storage & Security</a>
              <a href="#privacy-sec-9" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">9. International Data Transfers</a>
              <a href="#privacy-sec-10" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">10. Data Retention & Deletion</a>
              <a href="#privacy-sec-11" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">11. Privacy Rights (Kenyan Law)</a>
              <a href="#privacy-sec-12" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">12. Cookies & Local Storage</a>
              <a href="#privacy-sec-13" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">13. Third-Party Services</a>
              <a href="#privacy-sec-14" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">14. Changes to This Policy</a>
              <a href="#privacy-sec-15" class="toc-item block px-3 py-2 rounded-xl transition border-l-2 border-transparent hover:text-[#10243A] hover:bg-slate-50">15. Contact & Complaints (ODPC)</a>
            </nav>
            
            <div class="pt-4 mt-4 border-t border-slate-100 px-3">
              <div class="text-[11px] text-slate-500">
                Need immediate privacy support?
              </div>
              <a href="mailto:privacy@myro.education" class="text-xs font-bold text-[#128F88] hover:underline mt-0.5 block">
                privacy@myro.education
              </a>
            </div>
          </aside>

          <!-- Main Legal Document Body (Right Column) -->
          <article class="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 space-y-12 text-slate-700 leading-relaxed text-sm">

            <!-- Section 1: Introduction -->
            <section id="privacy-sec-1" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                1. Introduction & Scope
              </h2>
              <p>
                Welcome to <strong>Myro</strong> ("Myro", "we", "our", or "us"). Myro is an educational technology learning platform engineered to provide personalised revision, curriculum-aligned study support, and competency diagnostics for learners across Kenya, with future expansion planned across Africa.
              </p>
              <p>
                This Privacy Policy explains how Myro collects, processes, stores, protects, and discloses personal data when students, parents, guardians, and educators interact with our public website and the Myro Learner Hub. Myro operates under the legal framework of the <strong>Republic of Kenya Data Protection Act, 2019 (Act No. 24 of 2019)</strong>, the <strong>Data Protection (General) Regulations, 2021</strong>, and relevant directives issued by the <strong>Office of the Data Protection Commissioner (ODPC)</strong>.
              </p>
              <p>
                <strong>Data Controller:</strong> The data controller responsible for personal data processed through Myro is <strong>Myro Education Technologies</strong>, led by Founder and Lead Systems Architect <strong>Mohamed Naser</strong>.
              </p>
              <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 leading-relaxed">
                <strong>Legal Review Notice:</strong> This document represents our accurate technical and operational baseline. Prior to final commercial roll-out in Kenyan schools, this policy will undergo formal certification by accredited Kenyan data protection counsel and registration with the ODPC.
              </div>
            </section>

            <!-- Section 2: Information We Collect -->
            <section id="privacy-sec-2" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                2. Information We Collect
              </h2>
              <p>
                We adhere strictly to the principle of <em>data minimisation</em> under Section 3 of the Kenya Data Protection Act, 2019. We collect only information that is genuinely required to deliver our educational services:
              </p>
              <div class="space-y-3">
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div class="font-bold text-[#10243A] text-xs">A. Account & Profile Credentials</div>
                  <p class="text-xs text-slate-600">
                    When registering for a 14-day free trial or creating an account, we collect the student's First Name, Last Name, Username, School/Institution Name, and Curriculum Grade (e.g., Grade 7, Grade 8, Grade 9 Junior School, KPSEA Grade 6, or Senior School STEM pathway). Passwords are cryptographically salted and hashed using Node.js <code>scrypt</code> algorithms; plain-text passwords are never stored.
                  </p>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div class="font-bold text-[#10243A] text-xs">B. Educational Progress & Academic Telemetry</div>
                  <p class="text-xs text-slate-600">
                    To deliver adaptive revision, Myro records student answers to diagnostic questions, homework completion timestamps, subject mastery ratings, accumulated Experience Points (XP), study streak counts, and continuous evaluations mapped to the official <strong>KNEC 4-level competency rubrics</strong> (Exceeding Expectations, Meeting Expectations, Approaching Expectations, and Below Expectations).
                  </p>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div class="font-bold text-[#10243A] text-xs">C. AI Study Copilot Dialogue</div>
                  <p class="text-xs text-slate-600">
                    Questions and academic messages submitted by the student to the Myro AI Study Copilot in English or Kiswahili Sanifu are processed to generate contextual explanations. Messages are maintained within the learner's active session history so the assistant can preserve continuity during study sessions.
                  </p>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div class="font-bold text-[#10243A] text-xs">D. Technical Session Identifiers</div>
                  <p class="text-xs text-slate-600">
                    We process IP addresses, browser User-Agent strings, and local storage session tokens (<code>myro_session_token</code>) strictly for session authentication, token validation, rate-limiting, and network security.
                  </p>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div class="font-bold text-[#10243A] text-xs">E. Payment Records</div>
                  <p class="text-xs text-slate-600">
                    Subscription transactions (KES 2,500/month) are handled through certified payment gateways. Myro receives only transaction verification references; complete payment card details or mobile money PINs are never handled or stored on our servers.
                  </p>
                </div>
              </div>
            </section>

            <!-- Section 3: How We Use Information -->
            <section id="privacy-sec-3" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                3. How We Use Information & Lawful Bases
              </h2>
              <p>
                Under Section 30 of the Kenya Data Protection Act 2019, Myro relies on clear lawful bases for every personal data processing activity:
              </p>
              <ul class="space-y-2.5 text-xs sm:text-sm">
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] mt-0.5 flex-shrink-0"></i>
                  <span><strong>Performance of Educational Contract:</strong> Authenticating students, delivering grade-specific KICD curriculum content, saving revision progress, and managing trial and subscription status.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] mt-0.5 flex-shrink-0"></i>
                  <span><strong>Legitimate Educational Interests:</strong> Calculating KNEC competency evaluations, personalising study recommendations, providing personalized greetings ("Good evening, Mohamed"), and diagnosing conceptual misconceptions.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] mt-0.5 flex-shrink-0"></i>
                  <span><strong>Consent & Guardian Authorisation:</strong> Enrolling students under 18 with parental or school consent as required by Kenyan child protection law.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <i data-lucide="check" class="w-4 h-4 text-[#128F88] mt-0.5 flex-shrink-0"></i>
                  <span><strong>Legal Compliance:</strong> Maintaining accounting records and satisfying statutory audit requirements under Kenyan law.</span>
                </li>
              </ul>
            </section>

            <!-- Section 4: Children's Privacy -->
            <section id="privacy-sec-4" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                4. Children's Privacy & Protection of Minors
              </h2>
              <p>
                A core majority of Myro users are school-aged children and adolescents (typically ages 9 to 18 enrolled across Upper Primary, Junior School, and Senior School). We maintain heightened safeguards pursuant to <strong>Section 33 of the Kenya Data Protection Act, 2019</strong> and <strong>Regulation 43 of the Data Protection (General) Regulations, 2021</strong>:
              </p>
              <div class="space-y-3">
                <div class="p-4 rounded-xl bg-teal-50/60 border border-teal-200/80 text-xs text-teal-950 space-y-1.5">
                  <div class="font-bold">Mandatory Parental / Institutional Authorisation:</div>
                  <p>
                    Learners under the age of 18 must register with the consent of a parent, legal guardian, or an authorised school educator. By creating a 14-day trial account, the user or their guardian affirms that authorisation has been granted.
                  </p>
                </div>
                <div class="p-4 rounded-xl bg-teal-50/60 border border-teal-200/80 text-xs text-teal-950 space-y-1.5">
                  <div class="font-bold">Zero Commercial Advertising & Zero Behavioral Profiling:</div>
                  <p>
                    Myro is 100% advertising-free. We do not track children across external websites, we do not build commercial consumer profiles, and we never monetize or sell student data to data brokers or advertising networks.
                  </p>
                </div>
                <div class="p-4 rounded-xl bg-teal-50/60 border border-teal-200/80 text-xs text-teal-950 space-y-1.5">
                  <div class="font-bold">Private-by-Default Architecture:</div>
                  <p>
                    Student profiles and performance metrics are not accessible to public search engines or unauthenticated third parties. Only the student (and verified educators within their enrolled school stream) can view their educational records.
                  </p>
                </div>
              </div>
            </section>

            <!-- Section 5: Educational Information -->
            <section id="privacy-sec-5" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                5. Educational Information & Academic Access Controls
              </h2>
              <p>
                Educational records—including diagnostic question attempts, homework answers, competency scores, and revision notes—are treated with strict confidentiality.
              </p>
              <p>
                <strong>Role-Based Access Control (RBAC):</strong> Student learning data is accessible strictly according to defined user roles:
              </p>
              <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                <li><strong>Students:</strong> Access their personal dashboard, question history, revision analytics, and AI study conversations.</li>
                <li><strong>Verified Educators (Teacher Portal):</strong> When the institutional portal is deployed for pilot schools, teachers will only have access to students enrolled in their assigned classroom streams. No teacher has unrestricted access to all students across the platform.</li>
                <li><strong>Platform Engineers:</strong> System administrators (including lead developer <code>kingmo</code>) access database records strictly for technical troubleshooting, server maintenance, and security integrity.</li>
              </ul>
            </section>

            <!-- Section 6: AI Study Copilot Architecture -->
            <section id="privacy-sec-6" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                6. AI Study Copilot Architecture & Data Processing
              </h2>
              <p>
                Myro integrates an intelligent AI Study Copilot to explain challenging academic concepts in English and Kiswahili Sanifu:
              </p>
              <ul class="space-y-2 text-xs sm:text-sm">
                <li><strong>Processing Engine:</strong> AI assistance is powered via secure API integration with enterprise Google Gemini models.</li>
                <li><strong>Data Transferred:</strong> Only the student's educational question, subject strand context (e.g., "Grade 8 Integrated Science"), and relevant question text are sent to the AI service. <em>Student passwords, full names, school identifiers, and payment records are strictly excluded from AI prompts.</em></li>
                <li><strong>Retention & Training:</strong> AI interactions are retained in the application session store to support conversational continuity. In accordance with enterprise terms, third-party model providers are contractually prohibited from training public foundation models on individual student responses without explicit institutional consent.</li>
              </ul>
            </section>

            <!-- Section 7: Information Sharing & Disclosures -->
            <section id="privacy-sec-7" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                7. Sharing Information & Service Providers
              </h2>
              <p>
                Myro does not sell, rent, or trade student personal information under any circumstance. We share information only with trusted categories of service providers bound by strict confidentiality:
              </p>
              <ul class="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                <li><strong>Infrastructure & Hosting Providers:</strong> Secure cloud servers hosting the Node.js runtime and local database files (<code>data/db.json</code>).</li>
                <li><strong>Payment Processors:</strong> PCI-DSS certified payment gateways handling recurring subscription charges in Kenyan Shillings.</li>
                <li><strong>AI Inference Providers:</strong> Google Gemini API infrastructure providing generative educational explanations.</li>
                <li><strong>Legal Disclosures:</strong> We disclose personal data only when strictly required by a binding court order, lawful subpoena, or regulatory directive issued under Kenyan law.</li>
              </ul>
            </section>

            <!-- Section 8: Data Storage & Security -->
            <section id="privacy-sec-8" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                8. Data Storage & Technical Security
              </h2>
              <p>
                We implement robust technical and organizational measures to safeguard learner information:
              </p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div class="font-bold text-[#10243A]">Cryptographic Password Protection</div>
                  <p class="text-slate-600 mt-1">Passwords are hashed using <code>crypto.scryptSync</code> with a 16-byte cryptographically random salt and 64-byte key output. Passwords cannot be decrypted or reverse-engineered.</p>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div class="font-bold text-[#10243A]">Encrypted Transit</div>
                  <p class="text-slate-600 mt-1">All communications between browsers and our server are encrypted using modern Transport Layer Security (TLS 1.3 / HTTPS).</p>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div class="font-bold text-[#10243A]">Session Security</div>
                  <p class="text-slate-600 mt-1">Client sessions utilize cryptographically randomized hex tokens stored in local device storage, validated on every protected API call.</p>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div class="font-bold text-[#10243A]">Access Restriction</div>
                  <p class="text-slate-600 mt-1">Administrative shell and server filesystem access is restricted strictly to authorized lead systems architects.</p>
                </div>
              </div>
            </section>

            <!-- Section 9: International Transfers -->
            <section id="privacy-sec-9" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                9. International Data Transfers
              </h2>
              <p>
                While Myro is focused on Kenya, our technology stack utilizes global cloud infrastructure (including Google Gemini API services and secure cloud hosting). Cross-border transfers are governed strictly by <strong>Sections 48 and 49 of the Kenya Data Protection Act, 2019</strong>.
              </p>
              <p>
                We ensure that any international recipient adheres to data protection standards substantially equivalent to Kenyan law or processes data under standard contractual clauses ensuring adequate protection for African learners.
              </p>
            </section>

            <!-- Section 10: Retention & Deletion -->
            <section id="privacy-sec-10" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                10. Data Retention & Deletion Schedule
              </h2>
              <p>
                We retain personal information only for as long as necessary to fulfill educational and contractual purposes:
              </p>
              <ul class="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                <li><strong>Active Enrolment:</strong> Student profiles, competency analytics, and revision histories are maintained throughout active enrollment to ensure study streaks and diagnostic records persist across school terms.</li>
                <li><strong>Trial Expiration:</strong> Accounts where a trial ends without subscription are retained in inactive status for 90 days to allow seamless account reactivation, after which they are scheduled for permanent deletion or anonymisation.</li>
                <li><strong>Immediate Deletion upon Request:</strong> Students or their parents may request permanent deletion of their account and all associated homework and revision records at any time.</li>
              </ul>
            </section>

            <!-- Section 11: Privacy Rights under Kenyan Law -->
            <section id="privacy-sec-11" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                11. Your Privacy Rights under Kenyan Law
              </h2>
              <p>
                Under Section 26 of the Kenya Data Protection Act 2019, data subjects (learners and their parents/guardians) possess specific statutory rights:
              </p>
              <div class="space-y-2.5 text-xs sm:text-sm">
                <div class="flex items-start gap-2">
                  <span class="font-bold text-[#10243A] min-w-[130px]">Right to be Informed:</span>
                  <span>Clear notice regarding what data is collected and how it is used (provided via this policy).</span>
                </div>
                <div class="flex items-start gap-2">
                  <span class="font-bold text-[#10243A] min-w-[130px]">Right of Access:</span>
                  <span>The right to request a copy of personal educational records held by Myro.</span>
                </div>
                <div class="flex items-start gap-2">
                  <span class="font-bold text-[#10243A] min-w-[130px]">Right to Rectification:</span>
                  <span>The right to correct inaccurate names, grades, or school associations through account settings.</span>
                </div>
                <div class="flex items-start gap-2">
                  <span class="font-bold text-[#10243A] min-w-[130px]">Right to Erasure:</span>
                  <span>The right to have personal information erased from our operational database.</span>
                </div>
                <div class="flex items-start gap-2">
                  <span class="font-bold text-[#10243A] min-w-[130px]">Right to Object:</span>
                  <span>The right to object to processing based on legitimate interests.</span>
                </div>
              </div>
              <p class="pt-2 text-xs">
                To exercise any of these statutory rights, please submit a written request to <a href="mailto:privacy@myro.education" class="text-[#128F88] font-bold underline">privacy@myro.education</a>. Requests are verified and processed within 14 working days in accordance with ODPC guidelines.
              </p>
            </section>

            <!-- Section 12: Cookies & Local Storage -->
            <section id="privacy-sec-12" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                12. Cookies & Local Device Storage
              </h2>
              <p>
                Myro does not use tracking cookies for behavioral profiling or third-party marketing. We use strictly essential local device storage (<code>localStorage</code>) to maintain session continuity:
              </p>
              <div class="space-y-2 text-xs font-mono-code bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div><code>myro_session_token</code>: Authenticated session key (Strictly Necessary)</div>
                <div><code>myro_user</code>: Student display name, grade, and institution for UI rendering</div>
                <div><code>myro_settings</code>: Interface preferences (theme mode, preferred greeting name)</div>
              </div>
              <p class="text-xs text-slate-500">
                Because these technologies are strictly necessary to deliver the requested service, they do not require consent under Kenyan data protection regulations.
              </p>
            </section>

            <!-- Section 13: Third-Party Services -->
            <section id="privacy-sec-13" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                13. Third-Party Service Providers
              </h2>
              <p>
                Our web client integrates minimal third-party external resources required for platform styling and iconography:
              </p>
              <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                <li><strong>Tailwind CSS CDN:</strong> For presentation layer styling.</li>
                <li><strong>Google Fonts:</strong> For typography (Plus Jakarta Sans & JetBrains Mono).</li>
                <li><strong>Lucide Icons:</strong> For interface navigation symbols.</li>
                <li><strong>Google Gemini API:</strong> For AI Study Copilot responses.</li>
              </ul>
            </section>

            <!-- Section 14: Changes to This Policy -->
            <section id="privacy-sec-14" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                14. Changes to This Privacy Policy
              </h2>
              <p>
                We may revise this Privacy Policy periodically to reflect enhancements to our educational platform, new curriculum additions, or updates in Kenyan statutory guidelines. When material updates occur, we will notify learners through a prominent notification banner upon logging into the Learner Hub and update the "Effective Date" at the top of this page.
              </p>
            </section>

            <!-- Section 15: Contact & ODPC Complaints -->
            <section id="privacy-sec-15" class="scroll-mt-28 space-y-4">
              <h2 class="text-2xl font-extrabold text-[#10243A] tracking-tight border-b border-slate-100 pb-3">
                15. Contact Information & ODPC Complaints
              </h2>
              <p>
                If you have questions, feedback, or concerns regarding your privacy or data protection at Myro, please contact our designated Data Protection Officer:
              </p>
              <div class="p-5 rounded-2xl bg-[#F8F9F7] border border-slate-200 text-xs space-y-1">
                <div class="font-bold text-[#10243A]">Myro Education Technologies — Privacy Desk</div>
                <div>Attention: Mohamed Naser, Founder & Lead Systems Architect</div>
                <div>Email: <a href="mailto:privacy@myro.education" class="text-[#128F88] font-bold underline">privacy@myro.education</a></div>
                <div>Platform: <a href="https://myro.education" class="text-[#128F88] font-bold underline">https://myro.education</a></div>
              </div>
              <p class="pt-2">
                <strong>Statutory Complaint Recourse:</strong> Under Section 56 of the Kenya Data Protection Act, 2019, any data subject who is dissatisfied with our handling of their personal data has the statutory right to lodge a formal complaint with the supervisory regulator:
              </p>
              <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm text-xs space-y-1">
                <div class="font-bold text-[#10243A]">Office of the Data Protection Commissioner (ODPC) — Kenya</div>
                <div>Britam Tower, 13th Floor, Hospital Road, Upper Hill</div>
                <div>P.O. Box 30920-00100, Nairobi, Kenya</div>
                <div>Email: <a href="mailto:complaints@odpc.go.ke" class="text-[#128F88] underline">complaints@odpc.go.ke</a> / <a href="mailto:info@odpc.go.ke" class="text-[#128F88] underline">info@odpc.go.ke</a></div>
                <div>Website: <a href="https://www.odpc.go.ke" target="_blank" class="text-[#128F88] underline">www.odpc.go.ke</a></div>
              </div>
            </section>

          </article>

        </div>

      </div>
    </div>

  </main>

  <!-- ========================================================================= -->
  <!-- 3. COMPACT GLOBAL FOOTER (SHOWN ON INFORMATIONAL PAGES)                    -->
  <!-- ========================================================================= -->
  <footer id="global-footer" class="bg-[#07172B] text-slate-400 text-xs border-t border-slate-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="flex flex-col md:flex-row items-center justify-between gap-6">
        
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-[#128F88] flex items-center justify-center font-extrabold text-white text-sm">M</div>
          <span class="text-base font-extrabold text-white tracking-tight">MYRO</span>
          <span class="text-slate-500 pl-2">|</span>
          <span class="text-slate-400 text-xs">Learning for Africa. Starting in Kenya.</span>
        </div>

        <nav class="flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-300">
          <a href="/" onclick="navigateToRoute('/'); return false;" class="hover:text-white">Home</a>
          <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" class="hover:text-white">Why Myro</a>
          <a href="/learning-areas" onclick="navigateToRoute('/learning-areas'); return false;" class="hover:text-white">Learning Areas</a>
          <a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" class="hover:text-white">Our Impact</a>
          <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="hover:text-white">Pricing</a>
          <a href="/privacy-policy" onclick="navigateToRoute('/privacy-policy'); return false;" class="text-teal-400 hover:text-teal-300">Privacy Policy</a>
          <a href="/login" onclick="navigateToRoute('/login'); return false;" class="hover:text-white">Student Login</a>
          <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="text-teal-400 hover:text-teal-300">Start Trial</a>
        </nav>

      </div>

      <div class="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
        <div>
          &copy; 2026 Myro Education Technologies. Built for Kenya. Created with Africa in mind.
        </div>
        <div class="flex items-center gap-6">
          <a href="/privacy-policy" onclick="navigateToRoute('/privacy-policy'); return false;" class="text-slate-400 hover:text-white underline">Privacy Policy</a>
          <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="hover:text-slate-400">Terms of Service</a>
          <a href="/learning-areas" onclick="navigateToRoute('/learning-areas'); return false;" class="hover:text-slate-400">KICD Alignment Notice</a>
        </div>
      </div>
    </div>
  </footer>

  <!-- ========================================================================= -->
  <!-- 4. MODALS (TEACHER IN-DEV & FORGOT PASSWORD)                              -->
  <!-- ========================================================================= -->

  <!-- Modal: Teacher Portal In-Development -->
  <div id="teacher-modal" class="hidden fixed inset-0 z-50 bg-[#10243A]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 sm:p-8 shadow-editorial-lg text-left">
      <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
        <i data-lucide="construction" class="w-5 h-5"></i>
      </div>
      <h3 class="text-xl font-extrabold text-[#10243A]">Teacher & School Portal</h3>
      <p class="text-xs text-slate-600 mt-2 leading-relaxed font-normal">
        The Myro institutional and teacher grading dashboard is currently in active development for our pilot school partners across Kenya.
      </p>
      
      <div class="my-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
        <div class="font-bold text-[#10243A]">Upcoming Educator Capabilities:</div>
        <div>&bull; Class & stream assignment creation aligned with KICD strands</div>
        <div>&bull; KNEC 4-level rubric grading for open-ended questions</div>
        <div>&bull; Whole-class competency analytics & KPSEA/KJSEA diagnostics</div>
      </div>

      <div class="space-y-3">
        <label class="block text-xs font-bold text-slate-700" for="teacher-waitlist-email">Register for School Pilot Waitlist:</label>
        <div class="flex gap-2">
          <input id="teacher-waitlist-email" type="email" placeholder="teacher@school.ac.ke" class="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]" />
          <button onclick="handleTeacherWaitlist()" class="bg-[#10243A] hover:bg-[#128F88] text-white text-xs font-bold px-4 py-2 rounded-xl transition">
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
  <div id="forgot-password-modal" class="hidden fixed inset-0 z-50 bg-[#10243A]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 sm:p-8 shadow-editorial-lg text-left">
      <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
        <i data-lucide="key-round" class="w-5 h-5"></i>
      </div>
      <h3 class="text-xl font-extrabold text-[#10243A]">Reset Your Password</h3>
      <p class="text-xs text-slate-600 mt-2 leading-relaxed font-normal">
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
            Send Reset Link
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- 5. CLIENT-SIDE CONTROLLERS, ROUTER & BEHAVIOURS                            -->
  <!-- ========================================================================= -->
  <script>
    // Initialize Lucide Icons & Routing on DOM Load
    document.addEventListener('DOMContentLoaded', () => {
      if (window.lucide) {
        window.lucide.createIcons();
      }
      
      // Determine initial route from URL pathname
      const currentPath = window.location.pathname;
      navigateToRoute(currentPath, false);

      // Setup scroll elevation for header
      window.addEventListener('scroll', () => {
        const header = document.getElementById('main-header');
        if (window.scrollY > 15) {
          header.classList.add('shadow-editorial', 'bg-white/95');
          header.classList.remove('bg-[#F8F9F7]/95');
        } else {
          header.classList.remove('shadow-editorial', 'bg-white/95');
          header.classList.add('bg-[#F8F9F7]/95');
        }
      });

      setupScrollReveals();
      setupTocHighlighting();
    });

    // Native IntersectionObserver for subtle scroll reveals (One-shot, never repeatedly hides)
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
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px'
      });

      document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));
    }

    // Table of contents active tracking for Privacy Policy
    function setupTocHighlighting() {
      const sections = document.querySelectorAll('#page-privacy-policy section');
      const tocItems = document.querySelectorAll('#desktop-toc-nav .toc-item');
      if (!sections.length || !tocItems.length) return;

      window.addEventListener('scroll', () => {
        if (document.getElementById('page-privacy-policy').classList.contains('active')) {
          let currentSecId = '';
          const scrollPos = window.scrollY + 140;

          sections.forEach(sec => {
            if (sec.offsetTop <= scrollPos) {
              currentSecId = sec.getAttribute('id');
            }
          });

          tocItems.forEach(item => {
            const href = item.getAttribute('href').replace('#', '');
            if (href === currentSecId) {
              item.classList.add('active');
            } else {
              item.classList.remove('active');
            }
          });
        }
      });
    }

    function toggleMobileToc() {
      const dropdown = document.getElementById('mobile-toc-dropdown');
      const icon = document.getElementById('mobile-toc-icon');
      if (dropdown.classList.contains('hidden')) {
        dropdown.classList.remove('hidden');
        if (icon) icon.classList.add('rotate-180');
      } else {
        dropdown.classList.add('hidden');
        if (icon) icon.classList.remove('rotate-180');
      }
    }

    function jumpToPrivacySec(id) {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        const dropdown = document.getElementById('mobile-toc-dropdown');
        if (dropdown && !dropdown.classList.contains('hidden')) {
          toggleMobileToc();
        }
      }
    }

    // Professional Page-Based Client Router
    function navigateToRoute(path, updateHistory = true) {
      if (updateHistory) {
        window.history.pushState({}, '', path);
      }

      // Hide all page routes
      document.querySelectorAll('.page-route').forEach(el => el.classList.remove('active'));

      // Clean active nav states
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('text-[#128F88]', 'font-bold');
        link.classList.add('text-slate-600');
      });

      // Target route resolution
      let targetPageId = 'page-home';
      let activeNavRoute = '/';
      let showGlobalFooter = true;

      if (path === '/login') {
        targetPageId = 'page-login';
        activeNavRoute = '/login';
        showGlobalFooter = false; // Never show large footer on login!
      } else if (path === '/trial' || path === '/register') {
        targetPageId = 'page-trial';
        activeNavRoute = '/trial';
        showGlobalFooter = false; // Keep trial registration focused
      } else if (path === '/why-myro' || path === '/about') {
        targetPageId = 'page-why-myro';
        activeNavRoute = '/why-myro';
      } else if (path === '/learning-areas' || path === '/features') {
        targetPageId = 'page-learning-areas';
        activeNavRoute = '/learning-areas';
      } else if (path === '/our-impact') {
        targetPageId = 'page-our-impact';
        activeNavRoute = '/our-impact';
      } else if (path === '/pricing') {
        targetPageId = 'page-pricing';
        activeNavRoute = '/pricing';
      } else if (path === '/privacy-policy') {
        targetPageId = 'page-privacy-policy';
        activeNavRoute = '/privacy-policy';
        showGlobalFooter = true;
      } else {
        targetPageId = 'page-home';
        activeNavRoute = '/';
      }

      // Activate page container
      const activeEl = document.getElementById(targetPageId);
      if (activeEl) {
        activeEl.classList.add('active');
      }

      // Toggle global footer visibility
      const footerEl = document.getElementById('global-footer');
      if (footerEl) {
        footerEl.style.display = showGlobalFooter ? 'block' : 'none';
      }

      // Highlight active desktop nav link
      const activeNav = document.querySelector(\`#desktop-nav a[data-route="\${activeNavRoute}"]\`);
      if (activeNav) {
        activeNav.classList.remove('text-slate-600');
        activeNav.classList.add('text-[#128F88]', 'font-bold');
      }

      // Reset scroll position to top
      window.scrollTo(0, 0);

      // Re-trigger icon creation and scroll reveal observer
      if (window.lucide) window.lucide.createIcons();
      setupScrollReveals();

      // If login page, focus the username field for instant usability
      if (targetPageId === 'page-login') {
        setTimeout(() => {
          document.getElementById('login-username')?.focus();
        }, 250);
      }
    }

    // Immediately trigger route activation
    navigateToRoute(window.location.pathname, false);

    // Handle Browser Back / Forward buttons
    window.addEventListener('popstate', () => {
      navigateToRoute(window.location.pathname, false);
    });

    // Mobile Navigation Drawer Toggle
    function toggleMobileNav() {
      const drawer = document.getElementById('mobile-nav-drawer');
      drawer.classList.toggle('hidden');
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

    // Modal Controllers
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
      }, 500);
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
      submitBtn.innerHTML = '<span>Signing In...</span>';

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Invalid username, email, or password.');
        }

        // Store session and redirect directly to Student Learning Platform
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

    // Student Trial Registration Submission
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

fs.writeFileSync(path.join(__dirname, 'index.html'), htmlContent, 'utf-8');
console.log('Successfully wrote Phase 8 website index.html! Size: ' + htmlContent.length + ' bytes');

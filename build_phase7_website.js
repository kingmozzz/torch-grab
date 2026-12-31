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

    /* Subtle Entrance & Scroll Reveal Animations */
    @keyframes pageFadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .page-route {
      display: none !important;
    }
    .page-route.active {
      display: block !important;
      animation: pageFadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .page-route.active.flex-route {
      display: flex !important;
    }

    .reveal-on-scroll {
      opacity: 0;
      transform: translateY(18px);
      transition: opacity 0.55s cubic-bezier(0.16, 1, 0.3, 1), transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
      will-change: opacity, transform;
    }
    .reveal-on-scroll.is-revealed {
      opacity: 1;
      transform: translateY(0);
    }

    /* Interactive Showcase Crossfades */
    .showcase-pane {
      transition: opacity 0.3s ease, transform 0.3s ease;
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

    /* Background for Login Viewport: Visible Photo + Moderate Overlay */
    .login-viewport-bg {
      background-image: linear-gradient(135deg, rgba(16, 36, 58, 0.52) 0%, rgba(11, 35, 65, 0.62) 100%), url('/assets/images/classroom_computer_lab.png');
      background-size: cover;
      background-position: center 30%;
      background-repeat: no-repeat;
    }

    /* Respect Reduced Motion */
    @media (prefers-reduced-motion: reduce) {
      .page-route, .reveal-on-scroll, .showcase-pane {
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
  <header class="sticky top-0 z-50 bg-[#F8F9F7]/95 backdrop-blur-md border-b border-slate-200/80 transition-all duration-300 h-20 flex-shrink-0" id="main-header">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
      
      <!-- Brand Logo -->
      <a href="/" onclick="navigateToRoute('/'); return false;" class="flex items-center gap-3.5 group">
        <div class="w-10 h-10 rounded-xl bg-[#10243A] flex items-center justify-center text-white font-extrabold text-lg shadow-sm group-hover:bg-[#128F88] transition duration-200">
          M
        </div>
        <div class="flex flex-col">
          <span class="text-xl font-extrabold tracking-tight text-[#10243A] leading-none">MYRO</span>
          <span class="text-[10px] font-bold text-[#128F88] tracking-wider uppercase mt-1">Learning for Africa</span>
        </div>
      </a>

      <!-- Desktop Navigation Links (Proper Page Routes) -->
      <nav class="hidden md:flex items-center gap-7 text-[13px] font-semibold text-slate-600" id="desktop-nav">
        <a href="/" onclick="navigateToRoute('/'); return false;" data-route="/" class="nav-link py-1 hover:text-[#10243A] transition">Home</a>
        <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" data-route="/why-myro" class="nav-link py-1 hover:text-[#10243A] transition">Why Myro</a>
        <a href="/learning-areas" onclick="navigateToRoute('/learning-areas'); return false;" data-route="/learning-areas" class="nav-link py-1 hover:text-[#10243A] transition">Learning Areas</a>
        <a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" data-route="/our-impact" class="nav-link py-1 hover:text-[#10243A] transition">Our Impact</a>
        <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" data-route="/pricing" class="nav-link py-1 hover:text-[#10243A] transition">Pricing</a>
      </nav>

      <!-- Auth & Action CTAs -->
      <div class="flex items-center gap-3">
        <!-- Teacher Login: Informational Modal Trigger -->
        <button onclick="openTeacherModal()" class="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#10243A] py-2 px-3 rounded-lg hover:bg-slate-200/50 transition">
          <i data-lucide="lock" class="w-3.5 h-3.5 text-slate-400"></i>
          Teacher Login
          <span class="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">In Dev</span>
        </button>

        <!-- Student Login Button (Dedicated Route) -->
        <a href="/login" onclick="navigateToRoute('/login'); return false;" data-route="/login" class="nav-link hidden sm:inline-flex items-center text-xs font-bold text-[#10243A] hover:text-[#128F88] py-2.5 px-3.5 rounded-xl transition">
          Student Login
        </a>

        <!-- Primary Trial CTA (Dedicated Route) -->
        <a href="/trial" onclick="navigateToRoute('/trial'); return false;" data-route="/trial" class="inline-flex items-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold py-2.5 px-4.5 rounded-xl shadow-sm transition transform hover:-translate-y-0.5 active:translate-y-0 group">
          <span>Start 14-Day Trial</span>
          <i data-lucide="arrow-right" class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition duration-200"></i>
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
      </nav>
      <div class="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
        <a href="/login" onclick="navigateToRoute('/login'); toggleMobileNav(); return false;" class="w-full text-center text-xs font-bold text-[#10243A] py-2.5 rounded-xl border border-slate-300">
          Student Login
        </a>
        <a href="/trial" onclick="navigateToRoute('/trial'); toggleMobileNav(); return false;" class="w-full text-center text-xs font-bold bg-[#128F88] text-white py-2.5 rounded-xl">
          Start 14-Day Trial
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
      
      <!-- Section 1: Premium Hero -->
      <section class="pt-12 pb-16 md:pt-16 md:pb-24 bg-[#F8F9F7]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="flex items-center justify-center sm:justify-start">
            <div class="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-200/60 border border-slate-300/80 text-[#10243A] text-xs font-semibold">
              <span class="w-2 h-2 rounded-full bg-[#128F88]"></span>
              <span>Built for Kenya. Created with Africa in mind.</span>
            </div>
          </div>

          <div class="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            
            <div class="lg:col-span-7 text-left">
              <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#10243A] tracking-tight leading-[1.08]">
                A better future <br class="hidden sm:inline">begins with learning.
              </h1>
              
              <p class="mt-6 text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl font-normal">
                Myro brings personalised learning, curriculum-based revision and intelligent study support together for learners in Kenya, with a vision to reach across Africa.
              </p>

              <!-- Hero CTAs -->
              <div class="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="inline-flex items-center justify-center gap-2.5 bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-bold py-3.5 px-7 rounded-xl shadow-editorial transition transform hover:-translate-y-0.5 active:translate-y-0 group">
                  <span>Start 14-Day Trial</span>
                  <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-0.5 transition duration-200"></i>
                </a>
                <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" class="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-[#10243A] border border-slate-300 text-sm font-semibold py-3.5 px-6 rounded-xl transition">
                  <span>Explore Myro</span>
                  <i data-lucide="arrow-right" class="w-4 h-4 text-slate-400"></i>
                </a>
              </div>

              <!-- Framework Badges -->
              <div class="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-4 text-left">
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

            <!-- Master Photograph: Image A (Science Student Concentration) -->
            <div class="lg:col-span-5">
              <div class="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-300/80 shadow-editorial-lg bg-slate-900 group">
                <img 
                  src="/assets/images/hero_student_science.png" 
                  alt="Kenyan student concentrating on practical written work in a science classroom" 
                  class="w-full h-[320px] sm:h-[420px] lg:h-[460px] object-cover object-center transition duration-500 group-hover:scale-102"
                  loading="eager"
                />
                
                <div class="absolute inset-0 bg-gradient-to-t from-[#10243A]/90 via-transparent to-transparent pointer-events-none"></div>

                <div class="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm text-left">
                  <div class="text-[9px] font-bold uppercase tracking-wider text-slate-400">Focus & Scholarship</div>
                  <div class="text-xs font-bold text-[#10243A]">Junior School Preparation</div>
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

      <!-- Section 2: What Myro Provides -->
      <section class="py-16 md:py-24 bg-[#FFFFFF] border-y border-slate-200/80">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="max-w-3xl text-left">
            <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Core Learning Tools</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-[#10243A] tracking-tight mt-2">
              Everything learners need to build genuine understanding.
            </h2>
            <p class="text-base text-slate-600 mt-3 leading-relaxed">
              Myro replaces passive cramming with active, concept-first revision tailored to Kenya's 2–6–3–3 curriculum.
            </p>
          </div>

          <!-- 4 Core Feature Cards -->
          <div class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            
            <div class="p-6 rounded-2xl bg-[#F8F9F7] border border-slate-200 flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
                  <i data-lucide="layers" class="w-5 h-5"></i>
                </div>
                <h3 class="text-base font-bold text-[#10243A]">KICD Curriculum Strands</h3>
                <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                  Covering all core Junior School subjects (Grades 7–9) and candidate prep for KPSEA & KJSEA.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-200/60 text-[11px] font-semibold text-teal-700">
                Mathematics, Science, Pre-Tech & more
              </div>
            </div>

            <div class="p-6 rounded-2xl bg-[#F8F9F7] border border-slate-200 flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
                  <i data-lucide="check-square" class="w-5 h-5"></i>
                </div>
                <h3 class="text-base font-bold text-[#10243A]">Diagnostic Step-by-Step Revision</h3>
                <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                  Every problem reveals the underlying scientific or mathematical principles behind the answer.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-200/60 text-[11px] font-semibold text-teal-700">
                KNEC 4-Level Rubrics (EE, ME, AE, BE)
              </div>
            </div>

            <div class="p-6 rounded-2xl bg-[#F8F9F7] border border-slate-200 flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
                  <i data-lucide="sparkles" class="w-5 h-5"></i>
                </div>
                <h3 class="text-base font-bold text-[#10243A]">Bilingual AI Study Copilot</h3>
                <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                  Pedagogical support in English and natural Kiswahili Sanifu (*ngeli za nomino, methali, sarufi*).
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-200/60 text-[11px] font-semibold text-teal-700">
                Patient guidance without giving away answers
              </div>
            </div>

            <div class="p-6 rounded-2xl bg-[#F8F9F7] border border-slate-200 flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center mb-4">
                  <i data-lucide="trending-up" class="w-5 h-5"></i>
                </div>
                <h3 class="text-base font-bold text-[#10243A]">Competency Tracking</h3>
                <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                  Track topic mastery, revision streaks, and benchmark performance across enrolled learning areas.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-200/60 text-[11px] font-semibold text-teal-700">
                Daily streaks & honors milestones
              </div>
            </div>

          </div>

          <div class="mt-10 text-left">
            <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#128F88] hover:text-[#0D756F]">
              <span>Learn more about our educational approach on Why Myro</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
          </div>

        </div>
      </section>

      <!-- Section 3: Learning in Kenya -->
      <section class="py-16 md:py-24 bg-[#F8F9F7]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div class="lg:col-span-6 text-left space-y-4">
              <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">National Foundation</span>
              <h2 class="text-3xl sm:text-4xl font-extrabold text-[#10243A] tracking-tight">
                Grounded in Kenya. Built for African Potential.
              </h2>
              <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                Kenya’s Competency-Based Curriculum represents one of the most forward-thinking educational transitions on the African continent. Myro is built to support students, teachers, and schools with tools calibrated directly to this vision.
              </p>
              <div class="pt-2">
                <a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#128F88] hover:text-[#0D756F]">
                  <span>Read about our mission and community on Our Impact</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </a>
              </div>
            </div>

            <div class="lg:col-span-6">
              <div class="rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-300 shadow-editorial bg-slate-900 group">
                <img 
                  src="/assets/images/science_classroom_practical.png" 
                  alt="Kenyan students participating in practical science investigation" 
                  class="w-full h-[280px] sm:h-[340px] object-cover object-center transition duration-500 group-hover:scale-102"
                  loading="lazy"
                />
                <div class="p-4 bg-slate-900/90 text-white text-left text-xs flex items-center justify-between">
                  <span>Authentic Secondary Science Learning Environment</span>
                  <span class="text-teal-300 font-semibold text-[11px]">KICD Practical Standard</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- Section 4: Compact Final Invitation -->
      <section class="py-16 md:py-20 bg-[#F1EFEA] border-t border-slate-200/80">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <h2 class="text-3xl sm:text-4xl font-extrabold text-[#10243A] tracking-tight">
            Your next chapter in learning starts here.
          </h2>
          <p class="text-sm sm:text-base text-slate-600 mt-3 max-w-xl mx-auto">
            Experience 14 days of unrestricted access to all Grade 7–9 learning areas, question bank, and Myro AI Copilot.
          </p>

          <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-bold py-3.5 px-8 rounded-xl shadow-editorial transition transform hover:-translate-y-0.5">
              <span>Start 14-Day Free Trial</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
            <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-[#10243A] border border-slate-300 text-sm font-semibold py-3.5 px-6 rounded-xl transition">
              <span>View Subscription Pricing</span>
            </a>
          </div>

          <div class="mt-4 text-xs text-slate-500 font-medium">
            KES 2,500/month after trial • No payment card required to register • Cancel anytime
          </div>

        </div>
      </section>

    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 2: WHY MYRO (/why-myro)                                          -->
    <!-- ======================================================================= -->
    <div id="page-why-myro" class="page-route py-16 md:py-24 bg-[#F8F9F7]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        
        <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Educational Purpose</span>
        <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
          Built for Understanding, Not Just Exams.
        </h1>
        <p class="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed">
          Why we designed an educational learning system tailored to the way young minds genuinely develop mastery.
        </p>

        <div class="mt-12 space-y-10 text-slate-700 leading-relaxed text-sm sm:text-base">
          
          <div class="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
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

          <div class="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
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

          <div class="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
            <h2 class="text-xl font-bold text-[#10243A] flex items-center gap-2.5">
              <i data-lucide="sparkles" class="w-5 h-5 text-[#128F88]"></i>
              Bilingual Pedagogical Intelligence
            </h2>
            <p>
              In Kenyan classrooms, natural discourse flows between English and Kiswahili Sanifu. Myro’s AI Study Copilot is trained to converse naturally in both languages, assisting learners with intricate grammar rules (*ngeli za nomino, upatanisho wa kisarufi*), comprehension, and cultural proverbs (*methali*).
            </p>
            <p>
              Crucially, the Copilot has pedagogical guardrails: it acts as a patient mentor, asking guiding questions rather than delivering unearned answers to homework assignments.
            </p>
          </div>

        </div>

        <div class="mt-12 pt-8 border-t border-slate-200 flex items-center justify-between">
          <a href="/learning-areas" onclick="navigateToRoute('/learning-areas'); return false;" class="text-xs font-bold text-[#128F88] hover:underline flex items-center gap-1.5">
            <span>Explore Supported Learning Areas</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </a>
          <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold py-3 px-6 rounded-xl shadow-sm transition">
            Start 14-Day Free Trial
          </a>
        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 3: LEARNING AREAS (/learning-areas)                              -->
    <!-- ======================================================================= -->
    <div id="page-learning-areas" class="page-route py-16 md:py-24 bg-[#F8F9F7]">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        
        <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Curriculum Coverage</span>
        <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
          Kenyan 2–6–3–3 CBC Learning Areas
        </h1>
        <p class="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed max-w-3xl">
          Structured around official curriculum designs approved by the Kenya Institute of Curriculum Development (KICD) and assessed via KNEC rubrics.
        </p>

        <!-- Junior School Operational Focus -->
        <div class="mt-12">
          <div class="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h2 class="text-xl font-bold text-[#10243A]">Junior School (Grades 7–9)</h2>
              <p class="text-xs text-slate-500 mt-0.5">Core priority with preparation for the national KJSEA candidate examination.</p>
            </div>
            <span class="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              Active & Operational
            </span>
          </div>

          <div class="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            
            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div class="text-xs font-bold text-[#128F88] uppercase">JSS-MAT-08</div>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Mathematics</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Linear equations, commercial arithmetic in Kenyan Shillings (KES), algebraic fractions, geometry, and coordinates.
              </p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div class="text-xs font-bold text-[#128F88] uppercase">JSS-SCI-08</div>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Integrated Science</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Cell biology, light microscopy, separation of mixtures (separating funnels, distillation), thermal energy, laboratory safety.
              </p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div class="text-xs font-bold text-[#128F88] uppercase">JSS-PTE-08</div>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Pre-Technical Studies</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Workshop safety protocols, precision measuring tools (Vernier calipers, micrometers), materials classification, basic electronics.
              </p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div class="text-xs font-bold text-[#128F88] uppercase">JSS-AGR-08</div>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Agriculture & Nutrition</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Soil erosion control, terrace construction (Fanya Juu), animal husbandry, ectoparasite prevention (East Coast Fever), food preservation.
              </p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div class="text-xs font-bold text-[#128F88] uppercase">JSS-KIS-08</div>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Kiswahili Sanifu</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Ngeli za nomino (KI-VI, A-WA, I-ZI, LI-YA), upatanisho wa kisarufi, methali, ushairi na uchambuzi wa insha.
              </p>
            </div>

            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div class="text-xs font-bold text-[#128F88] uppercase">JSS-SST-08</div>
              <h3 class="text-base font-bold text-[#10243A] mt-1">Social Studies & CRE</h3>
              <p class="text-xs text-slate-600 mt-2 leading-relaxed">
                Devolution under the 2010 Constitution, African democratic institutions, regional trade, ethics and community stewardship.
              </p>
            </div>

          </div>
        </div>

        <!-- Upper Primary & Senior School Pathways -->
        <div class="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8">
          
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
        <div class="mt-12 rounded-2xl overflow-hidden border border-slate-300 shadow-editorial">
          <img src="/assets/images/showcase_learning_areas.png" alt="Myro Learning Areas Directory showing KICD CBC subjects" class="w-full h-auto object-cover" />
        </div>

        <div class="mt-12 pt-8 border-t border-slate-200 flex items-center justify-between">
          <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" class="text-xs font-bold text-slate-600 hover:text-slate-900">
            ← Why Myro
          </a>
          <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold py-3 px-6 rounded-xl shadow-sm transition">
            Start 14-Day Free Trial
          </a>
        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 4: OUR IMPACT (/our-impact)                                      -->
    <!-- ======================================================================= -->
    <div id="page-our-impact" class="page-route py-16 md:py-24 bg-[#F8F9F7]">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        
        <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Educational Mission</span>
        <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
          Empowering Learners Across Kenya & Africa
        </h1>
        <p class="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed max-w-3xl">
          Starting in Kenya. Building a proven foundation for future national curriculum adaptations across the African continent.
        </p>

        <!-- Genuine Photographic Mosaic -->
        <div class="mt-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          <div class="md:col-span-7 rounded-2xl overflow-hidden border border-slate-300 shadow-editorial bg-slate-900">
            <img src="/assets/images/science_classroom_practical.png" alt="Practical science learning in Kenya" class="w-full h-64 md:h-80 object-cover" />
            <div class="p-3.5 bg-slate-900/90 text-xs text-slate-200">
              Science Investigation & Practical Inquiry in Kenyan Classrooms
            </div>
          </div>

          <div class="md:col-span-5 flex flex-col gap-6">
            <div class="rounded-2xl overflow-hidden border border-slate-300 shadow-sm bg-slate-900">
              <img src="/assets/images/classroom_computer_lab.png" alt="Computer lab learning" class="w-full h-36 object-cover" />
              <div class="p-2.5 bg-slate-900/90 text-[11px] text-slate-300">
                Digital Fluency & Computing Access
              </div>
            </div>
            <div class="rounded-2xl overflow-hidden border border-slate-300 shadow-sm bg-slate-900">
              <img src="/assets/images/community_learning_agriculture.jpg" alt="Community environmental stewardship" class="w-full h-36 object-cover object-top" />
              <div class="p-2.5 bg-slate-900/90 text-[11px] text-slate-300">
                Community Stewardship & Agricultural Education
              </div>
            </div>
          </div>

        </div>

        <!-- Pan-African Architecture Manifesto -->
        <div class="mt-14 p-8 rounded-3xl bg-[#10243A] text-white">
          <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Continental Roadmap</span>
          <h2 class="text-2xl font-bold mt-2">Pan-African Architecture</h2>
          <p class="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
            Every national curriculum across Africa possesses its own distinct pedagogy. Rather than forcing an imported model, Myro is engineered with country-specific curriculum modules.
          </p>

          <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-slate-800/80 border border-teal-500/40">
              <div class="font-bold text-white flex items-center justify-between">
                <span>Kenya (KE)</span>
                <span class="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">Active Launch</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-1">2–6–3–3 CBC Framework (KICD & KNEC)</div>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700">
              <div class="font-bold text-white flex items-center justify-between">
                <span>Uganda (UG)</span>
                <span class="text-[9px] text-slate-400 font-mono-code">Architecture Ready</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-1">NCDC Lower Secondary CBC</div>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700">
              <div class="font-bold text-white flex items-center justify-between">
                <span>Tanzania (TZ)</span>
                <span class="text-[9px] text-slate-400 font-mono-code">Architecture Ready</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-1">NECTA Competency Framework</div>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700">
              <div class="font-bold text-white flex items-center justify-between">
                <span>Rwanda (RW)</span>
                <span class="text-[9px] text-slate-400 font-mono-code">Architecture Ready</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-1">REB Competency-Based Curriculum</div>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700">
              <div class="font-bold text-white flex items-center justify-between">
                <span>Ghana (GH)</span>
                <span class="text-[9px] text-slate-400 font-mono-code">Architecture Ready</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-1">NaCCA Standards-Based Curriculum</div>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700">
              <div class="font-bold text-white flex items-center justify-between">
                <span>Nigeria & South Africa</span>
                <span class="text-[9px] text-slate-400 font-mono-code">Research Phase</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-1">NERDC UBE & CAPS / DBE</div>
            </div>
          </div>
        </div>

        <div class="mt-12 pt-8 border-t border-slate-200 flex items-center justify-between">
          <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="text-xs font-bold text-[#128F88] hover:underline flex items-center gap-1.5">
            <span>View Subscription Pricing</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </a>
          <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold py-3 px-6 rounded-xl shadow-sm transition">
            Start 14-Day Free Trial
          </a>
        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 5: PRICING (/pricing)                                            -->
    <!-- ======================================================================= -->
    <div id="page-pricing" class="page-route py-16 md:py-24 bg-[#F8F9F7]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Transparent Subscription</span>
        <h1 class="text-3xl sm:text-5xl font-extrabold text-[#10243A] tracking-tight mt-2">
          Simple, Predictable Subscription
        </h1>
        <p class="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed max-w-2xl mx-auto">
          Start with our unrestricted 14-day free trial. Continue with transparent pricing in Kenyan Shillings.
        </p>

        <!-- Pricing Card -->
        <div class="mt-12 bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-editorial text-left max-w-xl mx-auto">
          <div class="flex items-baseline justify-between border-b border-slate-200 pb-5">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Standard Plan</div>
              <div class="text-xl font-extrabold text-[#10243A]">Full Curriculum Access</div>
            </div>
            <div class="text-right">
              <span class="text-3xl sm:text-4xl font-extrabold text-[#10243A]">KES 2,500</span>
              <span class="text-xs text-slate-500 font-semibold"> / month</span>
            </div>
          </div>

          <div class="mt-6 space-y-3 text-xs sm:text-sm text-slate-700">
            <div class="flex items-center gap-2.5">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] shrink-0"></i>
              <span><strong>14 days completely free</strong> with instant access upon registration</span>
            </div>
            <div class="flex items-center gap-2.5">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] shrink-0"></i>
              <span>All 8 Junior School learning areas & examination prep</span>
            </div>
            <div class="flex items-center gap-2.5">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] shrink-0"></i>
              <span>Bilingual Myro AI Study Copilot (English & Kiswahili Sanifu)</span>
            </div>
            <div class="flex items-center gap-2.5">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] shrink-0"></i>
              <span>Continuous diagnostic tracking with KNEC 4-level rubrics</span>
            </div>
            <div class="flex items-center gap-2.5">
              <i data-lucide="check" class="w-4 h-4 text-[#128F88] shrink-0"></i>
              <span>No credit card required to start • Cancel anytime with zero penalty</span>
            </div>
          </div>

          <div class="mt-8 pt-4 border-t border-slate-100">
            <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="w-full inline-flex items-center justify-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-bold py-3.5 px-6 rounded-xl shadow-editorial transition transform hover:-translate-y-0.5">
              <span>Start 14-Day Free Trial</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
          </div>
        </div>

        <!-- FAQ Accordion on Pricing Page -->
        <div class="mt-16 text-left max-w-3xl mx-auto">
          <h2 class="text-2xl font-extrabold text-[#10243A] mb-6">Frequently Asked Questions</h2>
          <div class="space-y-4">
            
            <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <button onclick="toggleFaq(1)" class="w-full p-5 text-left flex items-center justify-between font-bold text-sm text-[#10243A]">
                <span>Is Myro aligned with the official KICD CBC syllabus?</span>
                <i data-lucide="chevron-down" id="faq-icon-1" class="w-4 h-4 text-slate-400 transition-transform duration-200"></i>
              </button>
              <div id="faq-content-1" class="hidden px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                Yes. Every strand, sub-strand, and learning outcome is strictly mapped against the official curriculum guidelines published by the Kenya Institute of Curriculum Development (KICD) and assessed according to KNEC competency descriptors.
              </div>
            </div>

            <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <button onclick="toggleFaq(2)" class="w-full p-5 text-left flex items-center justify-between font-bold text-sm text-[#10243A]">
                <span>What happens during the 14-day free trial?</span>
                <i data-lucide="chevron-down" id="faq-icon-2" class="w-4 h-4 text-slate-400 transition-transform duration-200"></i>
              </button>
              <div id="faq-content-2" class="hidden px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                You receive unrestricted access to all Junior School learning areas, the interactive revision question bank, daily diagnostic assessments, and the Myro AI Study Copilot. No payment card is required during registration.
              </div>
            </div>

            <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <button onclick="toggleFaq(3)" class="w-full p-5 text-left flex items-center justify-between font-bold text-sm text-[#10243A]">
                <span>Can students use Myro on smartphones or tablets?</span>
                <i data-lucide="chevron-down" id="faq-icon-3" class="w-4 h-4 text-slate-400 transition-transform duration-200"></i>
              </button>
              <div id="faq-content-3" class="hidden px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                Yes. The entire platform is engineered to be fully responsive, lightweight, and bandwidth-efficient so learners can revise smoothly on any mobile browser, tablet, or desktop computer.
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>

    <!-- ======================================================================= -->
    <!-- ROUTE 6: START 14-DAY TRIAL (/trial)                                   -->
    <!-- ======================================================================= -->
    <div id="page-trial" class="page-route py-12 md:py-20 bg-[#F8F9F7]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          <div class="lg:col-span-5 space-y-4">
            <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Instant Access</span>
            <h1 class="text-3xl sm:text-4xl font-extrabold text-[#10243A] tracking-tight">
              Begin Your 14-Day Free Trial
            </h1>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Create your student account in under two minutes. Immediate access to all KICD Junior School curriculum revision modules and the bilingual Myro AI Study Copilot.
            </p>

            <div class="p-5 rounded-2xl bg-white border border-slate-200 space-y-2.5 text-xs text-slate-700">
              <div class="font-bold text-[#10243A]">Trial Conditions:</div>
              <div>• 14 days full unrestricted access</div>
              <div>• KES 2,500/month after trial ends</div>
              <div>• Zero credit card required to start</div>
              <div>• Cancel anytime with zero penalty</div>
            </div>

            <div class="text-[11px] text-slate-500">
              Already have an account? 
              <a href="/login" onclick="navigateToRoute('/login'); return false;" class="font-bold text-[#128F88] hover:underline">
                Sign in to Learner Hub
              </a>
            </div>
          </div>

          <!-- Registration Form Container -->
          <div class="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-editorial">
            <h2 class="text-lg font-bold text-[#10243A] mb-4">Register Student Account</h2>
            
            <form onsubmit="handleTrialRegister(event)" class="space-y-4">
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

              <div id="trial-pathway-container" class="hidden">
                <label class="block text-xs font-bold text-slate-700 mb-1" for="trial-pathway">Senior School Pathway</label>
                <select id="trial-pathway" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88] bg-white">
                  <option value="stem" selected>STEM Pathway (Pure Sciences, Tech, Maths)</option>
                  <option value="social-sciences">Social Sciences Pathway (Humanities, Business)</option>
                  <option value="arts-sports">Arts & Sports Science Pathway</option>
                </select>
              </div>

              <div class="pt-2">
                <button type="submit" id="trial-submit-btn" class="w-full bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold py-3.5 rounded-xl shadow-editorial transition">
                  Create Student Account & Begin 14-Day Free Trial
                </button>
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
                class="w-full bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-bold py-3.5 rounded-xl shadow-editorial transition transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 group"
              >
                <span>Sign In to Learner Hub</span>
                <i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-0.5 transition duration-200"></i>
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
        &copy; 2026 Myro Education • <a href="/why-myro" onclick="navigateToRoute('/why-myro'); return false;" class="underline hover:text-white">About</a> • <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="underline hover:text-white">Terms</a>
      </div>

    </div>

  </main>

  <!-- ========================================================================= -->
  <!-- 3. COMPACT GLOBAL FOOTER (SHOWN ONLY ON INFORMATIONAL PAGES)              -->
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
          <a href="/login" onclick="navigateToRoute('/login'); return false;" class="hover:text-white">Student Login</a>
          <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="text-teal-400 hover:text-teal-300">Start Trial</a>
        </nav>

      </div>

      <div class="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
        <div>
          &copy; 2026 Myro Education Technologies. Built for Kenya. Created with Africa in mind.
        </div>
        <div class="flex items-center gap-6">
          <a href="#" class="hover:text-slate-400">Privacy Policy</a>
          <a href="#" class="hover:text-slate-400">Terms of Service</a>
          <a href="#" class="hover:text-slate-400">KICD Alignment Notice</a>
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
      <p class="text-xs text-slate-600 mt-2 leading-relaxed">
        The Myro institutional and teacher grading dashboard is currently in active development for our pilot school partners across Kenya.
      </p>
      
      <div class="my-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
        <div class="font-bold text-[#10243A]">Upcoming Educator Capabilities:</div>
        <div>• Class & stream assignment creation aligned with KICD strands</div>
        <div>• KNEC 4-level rubric grading for open-ended questions</div>
        <div>• Whole-class competency analytics & KPSEA/KJSEA diagnostics</div>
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
    });

    // Native IntersectionObserver for subtle scroll reveals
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

fs.writeFileSync('index.html', htmlContent, 'utf8');
console.log('Successfully wrote Phase 7 page-based index.html! Size: ' + htmlContent.length + ' bytes');

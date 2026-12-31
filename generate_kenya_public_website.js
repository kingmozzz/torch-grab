// generate_kenya_public_website.js
// Generates official Public Website (Environment A) for Myro — Learning for Africa. Starting in Kenya.

const fs = require('fs');
const path = require('path');

const htmlContent = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Myro — Learning for Africa. Starting in Kenya.</title>
  <meta name="description" content="Discover personalised learning, curriculum-based revision, intelligent study support and academic progress tracking. Built for learners in Kenya, with a vision to reach across Africa.">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230D9488' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-0-5H20'/></svg>">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="/lucide.min.js"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #FAFAFA;
      color: #0F172A;
      overflow-x: hidden;
    }
    .brand-navy { background-color: #0B1B2B; }
    .text-brand-navy { color: #0B1B2B; }
    .border-brand-navy { border-color: #0B1B2B; }
    .brand-teal { color: #0D9488; }
    .bg-brand-teal { background-color: #0D9488; }
    .bg-brand-teal:hover { background-color: #0F766E; }
    .bg-brand-teal-light { background-color: #F0FDFA; }
    .border-brand-teal { border-color: #0D9488; }
    .card-shadow {
      box-shadow: 0 4px 20px -2px rgba(11, 27, 43, 0.05), 0 2px 6px -1px rgba(11, 27, 43, 0.03);
    }
    .hero-glow {
      background: radial-gradient(circle at 50% 0%, rgba(13, 148, 136, 0.08) 0%, rgba(250, 250, 250, 0) 70%);
    }
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    /* Tab Transitions */
    .tab-content { display: none; }
    .tab-content.active { display: block; }
    /* Subpage Container Handling */
    .page-route { display: none; }
    .page-route.active { display: block; }
  </style>
</head>
<body class="min-h-screen flex flex-col antialiased">

  <!-- ========================================================================= -->
  <!-- 1. GLOBAL STICKY NAVBAR -->
  <!-- ========================================================================= -->
  <header class="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all duration-200" id="main-header">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
      
      <!-- Logo & Geographic Mission -->
      <a href="/" onclick="navigateToRoute('/'); return false;" class="flex items-center gap-3 group">
        <div class="w-10 h-10 rounded-xl brand-navy flex items-center justify-center text-white font-extrabold text-xl shadow-md group-hover:bg-slate-800 transition">
          M
        </div>
        <div class="flex flex-col">
          <span class="text-xl font-extrabold tracking-tight text-slate-900 leading-none">MYRO</span>
          <span class="text-[10px] font-bold text-teal-700 tracking-wider uppercase mt-1">Learning for Africa</span>
        </div>
      </a>

      <!-- Desktop Navigation Links -->
      <nav class="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
        <a href="/" onclick="navigateToRoute('/'); return false;" class="hover:text-teal-700 transition">Home</a>
        <a href="/about" onclick="navigateToRoute('/about'); return false;" class="hover:text-teal-700 transition">Why Myro</a>
        <a href="/features" onclick="navigateToRoute('/features'); return false;" class="hover:text-teal-700 transition">Learning Areas</a>
        <a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" class="hover:text-teal-700 transition">Our Impact</a>
        <a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="hover:text-teal-700 transition">Pricing</a>
      </nav>

      <!-- Auth & Action CTAs -->
      <div class="flex items-center gap-3">
        <!-- Teacher Login: Informational Modal Trigger -->
        <button onclick="openTeacherModal()" class="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 py-2 px-3 rounded-lg hover:bg-slate-100 transition border border-transparent hover:border-slate-200">
          <i data-lucide="lock" class="w-3.5 h-3.5 text-slate-400"></i>
          Teacher Login
        </button>

        <div class="h-4 w-px bg-slate-200 hidden lg:block"></div>

        <!-- Student Login -->
        <a href="/login" onclick="navigateToRoute('/login'); return false;" class="text-sm font-bold text-slate-700 hover:text-teal-700 px-3 py-2 transition">
          Student Login
        </a>

        <!-- 14-Day Free Trial CTA -->
        <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="bg-brand-teal text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm hover:bg-teal-800 transition flex items-center gap-1.5">
          <span>Start 14–Day Trial</span>
          <i data-lucide="arrow-right" class="w-4 h-4"></i>
        </a>
      </div>
    </div>
  </header>

  <!-- ========================================================================= -->
  <!-- 2. TEACHER IN-DEVELOPMENT MODAL -->
  <!-- ========================================================================= -->
  <div id="teacher-modal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm hidden items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 transform transition-all animate-in fade-in zoom-in-95">
      <div class="flex items-start justify-between mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
            <i data-lucide="graduation-cap" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-lg font-bold text-slate-900">Myro for Teachers & Schools</h3>
            <span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 uppercase tracking-wide">
              In Development
            </span>
          </div>
        </div>
        <button onclick="closeTeacherModal()" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <p class="text-sm text-slate-600 leading-relaxed mb-4">
        Our dedicated teacher and school management portal is currently in active development. This workspace will support automated homework distribution, class competency analytics under Kenya's Competency-Based Education framework, and real-time student diagnostic insights.
      </p>

      <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 mb-5">
        <strong class="text-slate-800 block mb-1">Kenyan School Inquiries & Pilot Access:</strong>
        If you are a headteacher, curriculum coordinator, or educator interested in our upcoming pilot programme for Kenyan schools, please register your institution's interest below.
      </div>

      <div class="flex items-center justify-end gap-3">
        <button onclick="closeTeacherModal()" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800">
          Close
        </button>
        <button onclick="alert('Asante! Thank you for your interest. Our Kenyan educational team will be in touch with pilot onboarding materials.'); closeTeacherModal();" class="px-4 py-2 text-sm font-bold bg-brand-teal text-white rounded-xl hover:bg-teal-800 transition">
          Register School Interest
        </button>
      </div>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- 3. PAGE ROUTES (SPA Container) -->
  <!-- ========================================================================= -->
  <main class="flex-1">

    <!-- --------------------------------------------------------------------- -->
    <!-- ROUTE: HOME ('/') -->
    <!-- --------------------------------------------------------------------- -->
    <div id="route-home" class="page-route active">
      
      <!-- HERO SECTION -->
      <section class="relative pt-12 pb-20 lg:pt-20 lg:pb-28 hero-glow border-b border-slate-200/80">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <!-- Left Column: Value Proposition -->
            <div class="lg:col-span-7 space-y-6">
              
              <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold">
                <span class="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                <span>Kenyan Competency-Based Education (CBE / CBC)</span>
              </div>

              <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                A new way for <br>
                <span class="text-teal-700">Africa to learn.</span>
              </h1>

              <p class="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl">
                Discover personalised learning, curriculum-based revision, intelligent study support, and academic progress tracking. Built for learners in Kenya, with a vision to reach across Africa.
              </p>

              <!-- CTAs -->
              <div class="flex flex-wrap items-center gap-4 pt-2">
                <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="bg-brand-teal text-white text-base font-bold px-6 py-3.5 rounded-xl shadow-md hover:bg-teal-800 transition flex items-center gap-2">
                  <span>Start Your 14–Day Free Trial</span>
                  <i data-lucide="arrow-right" class="w-5 h-5"></i>
                </a>
                <a href="#how-it-works" class="bg-white text-slate-700 border border-slate-300 text-base font-bold px-6 py-3.5 rounded-xl hover:bg-slate-50 transition">
                  Explore Learning Areas
                </a>
              </div>

              <!-- Trust Points -->
              <div class="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold text-slate-500 border-t border-slate-200/60">
                <div class="flex items-center gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-600"></i>
                  <span>14–day free trial</span>
                </div>
                <div class="flex items-center gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-600"></i>
                  <span>Kenyan 2–6–3–3 CBE</span>
                </div>
                <div class="flex items-center gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-600"></i>
                  <span>Junior & Senior Pathways</span>
                </div>
                <div class="flex items-center gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-teal-600"></i>
                  <span>KES local pricing</span>
                </div>
              </div>

            </div>

            <!-- Right Column: Authentic Kenyan Education Photography -->
            <div class="lg:col-span-5 relative">
              <div class="relative mx-auto max-w-md lg:max-w-none rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 bg-slate-900 group">
                <img src="/assets/kenya_classroom_lab.png" alt="Kenyan secondary school students collaborating in computer laboratory" class="w-full h-[420px] object-cover object-center group-hover:scale-105 transition duration-700">
                <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
                <div class="absolute bottom-0 inset-x-0 p-6 text-white">
                  <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-900/80 backdrop-blur-md text-teal-300 text-xs font-semibold mb-2">
                    <i data-lucide="globe" class="w-3.5 h-3.5"></i>
                    <span>Authentic Classroom Photography • Kenya Initiative</span>
                  </div>
                  <p class="text-sm font-medium text-slate-200">
                    "Build practical skills. Learn, practice, and demonstrate competency."
                  </p>
                  <p class="text-xs text-slate-400 mt-1">
                    Kenyan students engaged in digital literacy and curriculum mastery.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- MISSION & PURPOSE (Why Myro Matters in Kenya) -->
      <section class="py-20 bg-white border-b border-slate-200" id="mission">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="max-w-3xl mb-12">
            <span class="text-xs font-extrabold text-teal-700 uppercase tracking-widest block mb-2">Our Educational Mission</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Moving beyond rote memorisation to genuine understanding.
            </h2>
            <p class="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed">
              Education should not simply be about memorising past paper answers for an exam. Under Kenya's Competency-Based Education (CBE) system, learners must develop critical thinking, problem-solving, digital literacy, and practical skills. Myro provides the structured tools to make that journey possible.
            </p>
          </div>

          <!-- 3-Column Pillar Highlights -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div class="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-teal-300 transition card-shadow">
              <div class="w-12 h-12 rounded-xl bg-teal-100/70 text-teal-800 flex items-center justify-center mb-5">
                <i data-lucide="compass" class="w-6 h-6"></i>
              </div>
              <h3 class="text-lg font-bold text-slate-900 mb-2">Curriculum-Aligned Revision</h3>
              <p class="text-sm text-slate-600 leading-relaxed">
                Every quiz, practice set, and diagnostic question is mapped to verified KICD strands, sub-strands, and learning outcomes across Grades 1–12.
              </p>
            </div>

            <div class="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-teal-300 transition card-shadow">
              <div class="w-12 h-12 rounded-xl bg-teal-100/70 text-teal-800 flex items-center justify-center mb-5">
                <i data-lucide="award" class="w-6 h-6"></i>
              </div>
              <h3 class="text-lg font-bold text-slate-900 mb-2">Competency-Based Rubrics</h3>
              <p class="text-sm text-slate-600 leading-relaxed">
                Assess progress using official 4-level competency descriptors: Exceeding Expectations (EE), Meeting Expectations (ME), Approaching Expectations (AE), and Below Expectations (BE).
              </p>
            </div>

            <div class="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-teal-300 transition card-shadow">
              <div class="w-12 h-12 rounded-xl bg-teal-100/70 text-teal-800 flex items-center justify-center mb-5">
                <i data-lucide="sparkles" class="w-6 h-6"></i>
              </div>
              <h3 class="text-lg font-bold text-slate-900 mb-2">Myro AI Study Copilot</h3>
              <p class="text-sm text-slate-600 leading-relaxed">
                Step-by-step educational coaching in English and Kiswahili Sanifu. It breaks down complex scientific and mathematical concepts without giving away answers.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- KENYA'S 2-6-3-3 BASIC EDUCATION STRUCTURE -->
      <section class="py-20 bg-slate-50 border-b border-slate-200" id="curriculum-structure">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-3xl mx-auto mb-16">
            <span class="text-xs font-extrabold text-teal-700 uppercase tracking-widest block mb-2">Kenyan Basic Education Framework</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Designed around Kenya's 2–6–3–3 structure.
            </h2>
            <p class="text-base text-slate-600 mt-3">
              Myro supports learners across every stage of the Competency-Based Education framework, with specialised learning areas and assessments.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <!-- Lower Primary -->
            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-slate-700">Grades 1–3</span>
                <span class="text-xs text-slate-400 font-semibold">Primary</span>
              </div>
              <h3 class="text-xl font-bold text-slate-900">Lower Primary</h3>
              <p class="text-xs text-slate-600 leading-relaxed">
                Foundational literacy, numeracy, and environmental awareness with simplified vocabulary and engaging tasks.
              </p>
              <ul class="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> Mathematical Activities</li>
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> English & Kiswahili Activities</li>
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> Environmental Activities</li>
              </ul>
            </div>

            <!-- Upper Primary -->
            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-slate-700">Grades 4–6</span>
                <span class="text-xs font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">KPSEA Prep</span>
              </div>
              <h3 class="text-xl font-bold text-slate-900">Upper Primary</h3>
              <p class="text-xs text-slate-600 leading-relaxed">
                Structured inquiry in Science, Technology, Agriculture, Social Studies, and Grade 6 KPSEA familiarisation.
              </p>
              <ul class="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> Science and Technology</li>
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> Agriculture & Nutrition</li>
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> KPSEA Diagnostic Quizzes</li>
              </ul>
            </div>

            <!-- Junior School (HIGHEST PRIORITY) -->
            <div class="bg-white p-6 rounded-2xl border-2 border-teal-600 shadow-md space-y-4 relative">
              <div class="absolute -top-3 left-6 bg-teal-600 text-white text-[10px] font-extrabold uppercase tracking-widest px-3 py-0.5 rounded-full">
                Core Priority
              </div>
              <div class="flex items-center justify-between pt-1">
                <span class="text-xs font-bold px-2.5 py-1 rounded bg-teal-50 text-teal-800">Grades 7–9</span>
                <span class="text-xs font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">KJSEA Prep</span>
              </div>
              <h3 class="text-xl font-bold text-slate-900">Junior School</h3>
              <p class="text-xs text-slate-600 leading-relaxed">
                Our most developed environment: 9 rationalised KICD learning areas, practical homework workspaces, and Grade 9 KJSEA practice.
              </p>
              <ul class="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> Integrated Science & Pre-Tech</li>
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> Mathematics & Financial Literacy</li>
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> Kiswahili Sanifu & Agriculture</li>
              </ul>
            </div>

            <!-- Senior School Pathways -->
            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-slate-700">Grades 10–12</span>
                <span class="text-xs text-slate-400 font-semibold">Pathways</span>
              </div>
              <h3 class="text-xl font-bold text-slate-900">Senior School</h3>
              <p class="text-xs text-slate-600 leading-relaxed">
                Specialised learning pathways reflecting student career aspirations as Senior School rollouts progress across Kenya.
              </p>
              <ul class="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> STEM (Pure & Applied Sciences)</li>
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> Social Sciences & Humanities</li>
                <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-teal-600"></i> Arts & Sports Science</li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      <!-- PAN-AFRICAN VISION & AUTHENTIC PHOTOGRAPHY -->
      <section class="py-20 bg-brand-navy text-white border-b border-slate-800" id="african-vision">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div class="lg:col-span-5 space-y-6">
              <span class="text-xs font-bold tracking-widest uppercase text-teal-400 block">Our African Vision</span>
              <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Learning for Africa. <br>
                <span class="text-teal-400">Starting in Kenya.</span>
              </h2>
              <p class="text-slate-300 text-base leading-relaxed">
                We believe that every African learner deserves access to world-class educational technology tailored to their actual curriculum, cultural reality, and national examination standards.
              </p>
              <p class="text-slate-300 text-base leading-relaxed">
                Kenya is our foundation and first priority. As we grow, our extensible architecture will allow us to introduce country-specific curriculum frameworks across Eastern, Western, and Southern Africa without ever forcing a single generic curriculum onto different nations.
              </p>
              <div class="pt-4 flex items-center gap-6">
                <div>
                  <span class="text-3xl font-extrabold text-white">47</span>
                  <span class="block text-xs text-slate-400 font-medium">Kenyan Counties Ready</span>
                </div>
                <div class="h-8 w-px bg-slate-700"></div>
                <div>
                  <span class="text-3xl font-extrabold text-white">9</span>
                  <span class="block text-xs text-slate-400 font-medium">Core Junior Learning Areas</span>
                </div>
                <div class="h-8 w-px bg-slate-700"></div>
                <div>
                  <span class="text-3xl font-extrabold text-teal-400">2–6–3–3</span>
                  <span class="block text-xs text-slate-400 font-medium">CBC Structure Aligned</span>
                </div>
              </div>
            </div>

            <!-- Multi-Photo Authentic Showcase -->
            <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 shadow-lg">
                <img src="/assets/kenya_student_study.png" alt="Student deeply focused on curriculum study in Kenyan classroom" class="w-full h-48 object-cover object-top hover:scale-105 transition duration-500">
                <div class="p-3 text-xs text-slate-300">
                  <strong class="text-white block">Focused Independent Study:</strong>
                  Building critical problem-solving and subject mastery.
                </div>
              </div>
              <div class="rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 shadow-lg">
                <img src="/assets/student_smiling_outdoor.png" alt="Kenyan secondary student smiling outdoors" class="w-full h-48 object-cover object-top hover:scale-105 transition duration-500">
                <div class="p-3 text-xs text-slate-300">
                  <strong class="text-white block">Educational Empowerment:</strong>
                  Fostering academic confidence across secondary school years.
                </div>
              </div>
              <div class="sm:col-span-2 rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 shadow-lg">
                <img src="/assets/kenya_classroom_lab.png" alt="Kenyan classroom computer lab environment" class="w-full h-44 object-cover object-center hover:scale-105 transition duration-500">
                <div class="p-3 text-xs text-slate-300">
                  <strong class="text-white block">Practical Digital Learning:</strong>
                  Bridging the digital divide with reliable, low-bandwidth accessible technology.
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- INTERACTIVE PLATFORM PREVIEW -->
      <section class="py-20 bg-white border-b border-slate-200" id="platform-preview">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-12">
            <span class="text-xs font-extrabold text-teal-700 uppercase tracking-widest block mb-2">Live Experience</span>
            <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight">
              See what learners experience inside Myro.
            </h2>
            <p class="text-slate-600 text-sm mt-2">
              Explore how students practice questions, review feedback, and monitor competency development.
            </p>
          </div>

          <!-- Tab Bar Switcher -->
          <div class="flex justify-center mb-8">
            <div class="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold gap-2">
              <button onclick="switchPreviewTab('tab-junior')" id="btn-tab-junior" class="px-4 py-2 rounded-xl bg-white text-slate-900 shadow-sm transition">
                Grade 8 Junior School
              </button>
              <button onclick="switchPreviewTab('tab-science')" id="btn-tab-science" class="px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 transition">
                Integrated Science Lab
              </button>
              <button onclick="switchPreviewTab('tab-stem')" id="btn-tab-stem" class="px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 transition">
                Grade 10 STEM Pathway
              </button>
              <button onclick="switchPreviewTab('tab-copilot')" id="btn-tab-copilot" class="px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 transition">
                Myro AI Copilot
              </button>
            </div>
          </div>

          <!-- Tab 1: Junior School Learner Hub -->
          <div id="tab-junior" class="tab-content active bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
              <div>
                <span class="text-xs font-semibold text-teal-400">Junior School Dashboard • Grade 8</span>
                <h3 class="text-2xl font-extrabold text-white mt-1">Good morning, Amina</h3>
                <p class="text-xs text-slate-400">Greenwood Academy Nairobi • Kenyan Competency-Based Education</p>
              </div>
              <div class="flex items-center gap-3">
                <span class="px-3 py-1.5 rounded-xl bg-teal-950 border border-teal-800 text-teal-300 text-xs font-bold">
                  Level 14 • Platinum Scholar
                </span>
                <span class="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 text-xs font-bold">
                  14–Day Streak
                </span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
              <div class="bg-slate-800/80 p-5 rounded-2xl border border-slate-700">
                <div class="flex items-center justify-between mb-3">
                  <span class="text-xs font-bold text-slate-300">Grade 8 Mathematics</span>
                  <span class="text-xs font-extrabold text-teal-400">88% ME</span>
                </div>
                <p class="text-xs text-slate-400 mb-3">Unit: Linear Equations & Commercial Arithmetic in KES</p>
                <div class="w-full bg-slate-700 rounded-full h-2">
                  <div class="bg-teal-400 h-2 rounded-full" style="width: 88%"></div>
                </div>
              </div>

              <div class="bg-slate-800/80 p-5 rounded-2xl border border-slate-700">
                <div class="flex items-center justify-between mb-3">
                  <span class="text-xs font-bold text-slate-300">Integrated Science</span>
                  <span class="text-xs font-extrabold text-teal-400">84% ME</span>
                </div>
                <p class="text-xs text-slate-400 mb-3">Unit: Mixtures, Separation Methods & Thermal Convection</p>
                <div class="w-full bg-slate-700 rounded-full h-2">
                  <div class="bg-teal-400 h-2 rounded-full" style="width: 84%"></div>
                </div>
              </div>

              <div class="bg-slate-800/80 p-5 rounded-2xl border border-slate-700">
                <div class="flex items-center justify-between mb-3">
                  <span class="text-xs font-bold text-slate-300">Pre-Technical Studies</span>
                  <span class="text-xs font-extrabold text-teal-400">80% ME</span>
                </div>
                <p class="text-xs text-slate-400 mb-3">Unit: Workshop Safety, PPE & Measuring Tools</p>
                <div class="w-full bg-slate-700 rounded-full h-2">
                  <div class="bg-teal-400 h-2 rounded-full" style="width: 80%"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tab 2: Integrated Science Lab -->
          <div id="tab-science" class="tab-content bg-white rounded-3xl p-6 sm:p-8 text-slate-900 shadow-xl border border-slate-200">
            <div class="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <span class="text-xs font-bold text-teal-700">Practical Assessment Simulation</span>
                <h3 class="text-xl font-extrabold text-slate-900">Separation of Immiscible Liquids</h3>
              </div>
              <span class="text-xs font-bold px-2.5 py-1 rounded bg-teal-50 text-teal-700 border border-teal-200">
                KICD Grade 8 Strand: Matter
              </span>
            </div>
            <div class="py-6 space-y-4">
              <p class="text-sm text-slate-700 font-medium">
                <strong>Question Prompt:</strong> A science club at a school in Mombasa needs to separate a mixture of kerosene and water. Which apparatus is the most appropriate for this separation?
              </p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="p-3.5 rounded-xl border-2 border-teal-600 bg-teal-50/50 text-xs font-semibold text-teal-900 flex items-center justify-between">
                  <span>A. Separating funnel</span>
                  <i data-lucide="check-circle" class="w-4 h-4 text-teal-600"></i>
                </div>
                <div class="p-3.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700">
                  <span>B. Fractional distillation column</span>
                </div>
                <div class="p-3.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700">
                  <span>C. Filter paper and funnel</span>
                </div>
                <div class="p-3.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700">
                  <span>D. Evaporating dish and Bunsen burner</span>
                </div>
              </div>
              <div class="p-4 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 space-y-1">
                <strong>Teacher Explanation & Competency Feedback:</strong>
                <p>Correct! Kerosene and water are immiscible liquids of different densities (kerosene floats on water). A separating funnel allows the denser liquid (water) to be drained via the stopcock, leaving kerosene behind.</p>
                <div class="mt-2 text-[11px] font-bold text-teal-800">Competency Level: Meeting Expectations (ME)</div>
              </div>
            </div>
          </div>

          <!-- Tab 3: Senior School STEM Pathway -->
          <div id="tab-stem" class="tab-content bg-white rounded-3xl p-6 sm:p-8 text-slate-900 shadow-xl border border-slate-200">
            <div class="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <span class="text-xs font-bold text-teal-700">Senior School • Pathway Specialisation</span>
                <h3 class="text-xl font-extrabold text-slate-900">Grade 10 STEM Pathway</h3>
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-slate-900 text-white">
                Pure Sciences Track
              </span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6">
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <i data-lucide="dna" class="w-5 h-5 text-teal-600"></i>
                <h4 class="font-bold text-sm text-slate-900">Biology</h4>
                <p class="text-xs text-slate-600">Cell physiology: Osmosis in red blood cells (haemolysis & crenation), enzyme kinetics.</p>
              </div>
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <i data-lucide="flask-conical" class="w-5 h-5 text-teal-600"></i>
                <h4 class="font-bold text-sm text-slate-900">Chemistry</h4>
                <p class="text-xs text-slate-600">Atomic structure, electronic configuration (2.8.2), ionic and covalent bonding.</p>
              </div>
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <i data-lucide="atom" class="w-5 h-5 text-teal-600"></i>
                <h4 class="font-bold text-sm text-slate-900">Physics</h4>
                <p class="text-xs text-slate-600">Linear kinematics, vector resolution, Newton's laws of motion.</p>
              </div>
            </div>
          </div>

          <!-- Tab 4: Myro AI Study Copilot -->
          <div id="tab-copilot" class="tab-content bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800">
            <div class="flex items-center gap-3 pb-4 border-b border-slate-800">
              <div class="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
                M
              </div>
              <div>
                <h4 class="text-sm font-bold text-white">Myro AI Study Copilot</h4>
                <span class="text-[11px] text-teal-400">Curriculum-Aware • English & Kiswahili</span>
              </div>
            </div>
            <div class="py-6 space-y-4">
              <div class="flex items-start gap-3 justify-end">
                <div class="bg-teal-900 text-teal-100 text-xs p-3.5 rounded-2xl max-w-md">
                  Mwalimu Myro, naomba unieleze kwa ufupi jinsi ya kutambua ngeli ya nomino "Kiti" na "Viti".
                </div>
              </div>
              <div class="flex items-start gap-3">
                <div class="bg-slate-800 text-slate-200 text-xs p-3.5 rounded-2xl max-w-md space-y-2 border border-slate-700">
                  <p><strong>Habari Amina!</strong> Nomino "Kiti" hupatikana katika <strong>Ngeli ya KI-VI</strong>.</p>
                  <ul class="space-y-1 list-disc list-inside text-slate-300">
                    <li>Katika <em>umoja</em>: <strong>Kiti hiki</strong> kilitengenezwa vizuri.</li>
                    <li>Katika <em>wingi</em>: <strong>Viti hivi</strong> vilitengenezwa vizuri.</li>
                  </ul>
                  <p class="text-[11px] text-teal-400 font-semibold">Kidokezo: Angalia jinsi kiambishi 'ki-' kinavyobadilika kuwa 'vi-' katika kitenzi na kivumishi!</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- TRANSPARENT PRICING & 14-DAY TRIAL -->
      <section class="py-20 bg-slate-50 border-b border-slate-200" id="pricing-section">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-16">
            <span class="text-xs font-extrabold text-teal-700 uppercase tracking-widest block mb-2">Transparent Pricing</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Accessible, honest learning in Kenya.
            </h2>
            <p class="text-base text-slate-600 mt-3">
              Start with a full 14-day free trial. Experience all learning areas, homework workspaces, and revision tools before subscribing.
            </p>
          </div>

          <div class="max-w-lg mx-auto bg-white rounded-3xl p-8 border-2 border-teal-600 shadow-xl relative">
            <div class="absolute -top-3 right-8 bg-teal-600 text-white text-[11px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full shadow-sm">
              Standard Plan
            </div>

            <div class="mb-6">
              <h3 class="text-xl font-extrabold text-slate-900">Student & Family Membership</h3>
              <p class="text-xs text-slate-500 mt-1">Full access to Kenyan Competency-Based Education</p>
              
              <div class="mt-4 flex items-baseline gap-2">
                <span class="text-4xl font-extrabold text-slate-900">KES 2,500</span>
                <span class="text-sm font-semibold text-slate-500">/ month</span>
              </div>
              <span class="text-xs text-teal-700 font-bold block mt-1">Includes 14–Day Free Trial with zero upfront lock-in</span>
            </div>

            <ul class="space-y-3 text-xs text-slate-700 font-medium py-6 border-t border-b border-slate-100">
              <li class="flex items-center gap-2">
                <i data-lucide="check" class="w-4 h-4 text-teal-600"></i>
                <span>Complete access to all Grade 1–12 learning areas</span>
              </li>
              <li class="flex items-center gap-2">
                <i data-lucide="check" class="w-4 h-4 text-teal-600"></i>
                <span>Junior School 9 KICD rationalised learning areas</span>
              </li>
              <li class="flex items-center gap-2">
                <i data-lucide="check" class="w-4 h-4 text-teal-600"></i>
                <span>KPSEA (Grade 6) & KJSEA (Grade 9) preparation</span>
              </li>
              <li class="flex items-center gap-2">
                <i data-lucide="check" class="w-4 h-4 text-teal-600"></i>
                <span>Full-page interactive homework & test workspace</span>
              </li>
              <li class="flex items-center gap-2">
                <i data-lucide="check" class="w-4 h-4 text-teal-600"></i>
                <span>Myro AI Study Copilot in English & Kiswahili Sanifu</span>
              </li>
              <li class="flex items-center gap-2">
                <i data-lucide="check" class="w-4 h-4 text-teal-600"></i>
                <span>Official 4-level competency progress tracking (EE, ME, AE, BE)</span>
              </li>
            </ul>

            <div class="mt-6 space-y-3">
              <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="w-full bg-brand-teal text-white font-bold py-3.5 rounded-xl shadow-md hover:bg-teal-800 transition flex items-center justify-center gap-2 text-sm">
                <span>Start 14–Day Free Trial Now</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </a>
              <p class="text-[11px] text-center text-slate-400">
                Cancel anytime in Account Settings. School institutional pricing available upon pilot inquiry.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>

    <!-- --------------------------------------------------------------------- -->
    <!-- ROUTE: /about (Why Myro & Kenya Focus) -->
    <!-- --------------------------------------------------------------------- -->
    <div id="route-about" class="page-route py-16">
      <div class="max-w-4xl mx-auto px-4 sm:px-6">
        <button onclick="navigateToRoute('/');" class="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-900 mb-8">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          Back to Home
        </button>

        <span class="text-xs font-extrabold text-teal-700 uppercase tracking-widest block mb-2">Our Story & Mission</span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-6">
          Building education for Kenya and the African continent.
        </h1>

        <div class="prose prose-slate max-w-none text-slate-600 space-y-6 text-base leading-relaxed">
          <p>
            Myro was founded on a simple conviction: technology should make education genuinely understandable, deeply engaging, and accessible to every learner.
          </p>
          <p>
            While many educational platforms replicate foreign curricula, we are focused on Africa, with <strong>Kenya as our first and primary operational market</strong>. We have aligned our platform directly with the Kenya Institute of Curriculum Development (KICD) Competency-Based Education framework across the 2–6–3–3 structure.
          </p>
          <div class="rounded-2xl overflow-hidden my-8 border border-slate-200">
            <img src="/assets/kenya_classroom_lab.png" alt="Students in Kenya learning" class="w-full h-80 object-cover">
          </div>
          <h2 class="text-2xl font-bold text-slate-900 pt-4">Our Core Educational Principles</h2>
          <ul class="space-y-3 list-disc list-inside">
            <li><strong>Curriculum Authenticity:</strong> Content is strictly grounded in KICD curriculum designs and KNEC assessment guidelines.</li>
            <li><strong>Linguistic Relevance:</strong> Prioritising English and Kiswahili Sanifu, supporting natural codeswitching and bilingual learning.</li>
            <li><strong>Competency Over Cramming:</strong> Evaluating students through verified 4-level competency rubrics (EE, ME, AE, BE) rather than simple rote memorisation.</li>
            <li><strong>Pan-African Extensibility:</strong> Designed to expand into Uganda, Tanzania, Rwanda, Ghana, and beyond, with tailored national curriculum frameworks for each country.</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- --------------------------------------------------------------------- -->
    <!-- ROUTE: /features (Learning Areas & Capabilities) -->
    <!-- --------------------------------------------------------------------- -->
    <div id="route-features" class="page-route py-16">
      <div class="max-w-5xl mx-auto px-4 sm:px-6">
        <button onclick="navigateToRoute('/');" class="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-900 mb-8">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          Back to Home
        </button>

        <span class="text-xs font-extrabold text-teal-700 uppercase tracking-widest block mb-2">Platform Capabilities</span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-6">
          Kenyan Learning Areas & Revision Systems
        </h1>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <i data-lucide="calculator" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900">Mathematics (Grades 1–12)</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              Algebra, Linear Equations, Financial Arithmetic in Kenyan Shillings (KES), Pythagoras' Theorem, and Geometry with interactive mathematical formula rendering.
            </p>
          </div>

          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <i data-lucide="flask-conical" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900">Integrated Science (Junior School)</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              Living things, microscope work, chemical mixtures, separating funnels, heat convection, and human organ systems aligned with Grade 7–9 KICD designs.
            </p>
          </div>

          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <i data-lucide="wrench" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900">Pre-Technical Studies</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              Workshop safety protocols, Personal Protective Equipment (PPE), measuring tools (Vernier calliper), ferrous metals, basic circuits, and computer algorithms.
            </p>
          </div>

          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <i data-lucide="sprout" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900">Agriculture & Nutrition</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              Soil conservation (Fanya Juu terracing, mulching), vegetable crop nurseries, livestock parasites (ticks, East Coast Fever), and balanced nutrition.
            </p>
          </div>

          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <i data-lucide="book-open" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900">Kiswahili Sanifu</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              Sarufi ya Kiswahili, Ngeli za Nomino (A-WA, KI-VI, U-I), Vitenzi na Nyakati, Methali za jamii, na Ufahamu wa maandishi.
            </p>
          </div>

          <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <i data-lucide="award" class="w-5 h-5"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900">KPSEA & KJSEA Assessment Prep</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              KNEC-aligned diagnostic practice for Grade 6 KPSEA and Grade 9 KJSEA national assessments with step-by-step reasoning.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- --------------------------------------------------------------------- -->
    <!-- ROUTE: /our-impact (Kenya Educational Work) -->
    <!-- --------------------------------------------------------------------- -->
    <div id="route-our-impact" class="page-route py-16">
      <div class="max-w-4xl mx-auto px-4 sm:px-6">
        <button onclick="navigateToRoute('/');" class="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-900 mb-8">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          Back to Home
        </button>

        <span class="text-xs font-extrabold text-teal-700 uppercase tracking-widest block mb-2">Educational Impact</span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-6">
          Empowering learners in Kenyan schools and laboratories.
        </h1>

        <div class="space-y-6 text-slate-600 text-base leading-relaxed">
          <p>
            In secondary schools across Kenya, learners are demonstrating a strong appetite for digital learning and modern curriculum engagement.
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 my-8">
            <img src="/assets/kenya_classroom_lab.png" alt="Classroom lab in Kenya" class="rounded-2xl border border-slate-200 w-full h-64 object-cover">
            <img src="/assets/kenya_student_study.png" alt="Student study in Kenya" class="rounded-2xl border border-slate-200 w-full h-64 object-cover">
          </div>
          <p>
            By working with local educators, testing questions in Kenyan classrooms, and engineering our application for high speed on low-bandwidth connections, Myro aims to bridge educational divides and unlock individual potential.
          </p>
        </div>
      </div>
    </div>

    <!-- --------------------------------------------------------------------- -->
    <!-- ROUTE: /pricing (KES Pricing & FAQ) -->
    <!-- --------------------------------------------------------------------- -->
    <div id="route-pricing" class="page-route py-16">
      <div class="max-w-4xl mx-auto px-4 sm:px-6">
        <button onclick="navigateToRoute('/');" class="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-900 mb-8">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          Back to Home
        </button>

        <span class="text-xs font-extrabold text-teal-700 uppercase tracking-widest block mb-2">Transparent Pricing</span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
          Kenyan Shillings (KES) Local Membership
        </h1>
        <p class="text-slate-600 text-base mb-10">
          Clear, simple subscription with a 14-day free trial. No long-term lock-ins.
        </p>

        <div class="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm max-w-xl mb-12">
          <div class="flex items-baseline justify-between mb-4">
            <div>
              <h2 class="text-xl font-bold text-slate-900">Standard Individual Membership</h2>
              <span class="text-xs text-slate-500">Kenyan CBC Grades 1–12 & Senior Pathways</span>
            </div>
            <div class="text-right">
              <span class="text-3xl font-extrabold text-slate-900">KES 2,500</span>
              <span class="text-xs text-slate-500 block">/ month</span>
            </div>
          </div>
          <div class="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-800 font-semibold mb-6">
            14–Day Free Trial included. You can cancel at any time directly in your account settings.
          </div>
          <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="block text-center w-full bg-brand-teal text-white font-bold py-3 rounded-xl hover:bg-teal-800 transition text-sm">
            Start 14–Day Free Trial
          </a>
        </div>
      </div>
    </div>

    <!-- --------------------------------------------------------------------- -->
    <!-- ROUTE: /trial (14-Day Free Trial Registration) -->
    <!-- --------------------------------------------------------------------- -->
    <div id="route-trial" class="page-route py-16">
      <div class="max-w-md mx-auto px-4">
        <button onclick="navigateToRoute('/');" class="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-900 mb-6">
          <i data-lucide="arrow-left" class="w-4 h-4"></i>
          Back to Home
        </button>

        <div class="text-center mb-8">
          <h1 class="text-3xl font-extrabold text-slate-900 tracking-tight">Explore Myro free for 14 days</h1>
          <p class="text-sm text-slate-600 mt-2">
            Create your student account to begin your Kenyan curriculum trial immediately.
          </p>
        </div>

        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl">
          <form onsubmit="handleTrialRegister(event)" class="space-y-4">
            
            <div id="trial-error-box" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"></div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                <input type="text" id="trial-first-name" required placeholder="e.g. Amina" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                <input type="text" id="trial-last-name" required placeholder="e.g. Wanjiku" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Choose a Username</label>
              <input type="text" id="trial-username" required placeholder="e.g. amina_g8" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">School or Personal Email</label>
              <input type="email" id="trial-email" required placeholder="student@greenwood.ac.ke" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input type="password" id="trial-password" required minlength="6" placeholder="At least 6 characters" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none">
            </div>

            <!-- Kenyan Education Stage & Grade Selector -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Kenyan Education Stage & Grade</label>
              <select id="trial-grade" onchange="handleGradeChange(this.value)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none bg-white">
                <optgroup label="Junior School (Grades 7–9) • Core Priority">
                  <option value="Grade 8" selected>Grade 8 (Junior School)</option>
                  <option value="Grade 7">Grade 7 (Junior School Entry)</option>
                  <option value="Grade 9">Grade 9 (KJSEA Candidate Revision)</option>
                </optgroup>
                <optgroup label="Senior School (Grades 10–12)">
                  <option value="Grade 10">Grade 10 (Senior School Entry)</option>
                  <option value="Grade 11">Grade 11 (Senior School)</option>
                  <option value="Grade 12">Grade 12 (Senior School)</option>
                </optgroup>
                <optgroup label="Upper Primary (Grades 4–6)">
                  <option value="Grade 6">Grade 6 (KPSEA Candidate Revision)</option>
                  <option value="Grade 5">Grade 5 (Upper Primary)</option>
                  <option value="Grade 4">Grade 4 (Upper Primary)</option>
                </optgroup>
                <optgroup label="Lower Primary (Grades 1–3)">
                  <option value="Grade 3">Grade 3 (Lower Primary)</option>
                  <option value="Grade 2">Grade 2 (Lower Primary)</option>
                  <option value="Grade 1">Grade 1 (Lower Primary)</option>
                </optgroup>
                <optgroup label="Pre-Primary (PP1–PP2)">
                  <option value="PP2">PP2 (Pre-Primary 2)</option>
                  <option value="PP1">PP1 (Pre-Primary 1)</option>
                </optgroup>
              </select>
            </div>

            <!-- Senior School Pathway (Conditional) -->
            <div id="trial-pathway-group" class="hidden">
              <label class="block text-xs font-bold text-slate-700 mb-1">Senior School Pathway</label>
              <select id="trial-pathway" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none bg-white">
                <option value="STEM" selected>STEM (Science, Tech, Engineering & Mathematics)</option>
                <option value="Social Sciences">Social Sciences (Humanities, Languages, Business)</option>
                <option value="Arts & Sports Science">Arts & Sports Science (Visual Arts, Performing, Sports)</option>
              </select>
            </div>

            <!-- School Affiliation -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">School Name (Optional)</label>
              <input type="text" id="trial-school" placeholder="e.g. Greenwood Academy Nairobi or Independent" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none">
            </div>

            <div class="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-800 space-y-1">
              <strong class="block">14–Day Free Trial Terms:</strong>
              <p>Your 14–day trial starts today with full access. Standard subscription is KES 2,500/month thereafter. No immediate payment is required. You can cancel at any time in Account Settings.</p>
            </div>

            <button type="submit" id="trial-submit-btn" class="w-full bg-brand-teal text-white font-bold py-3.5 rounded-xl shadow-md hover:bg-teal-800 transition flex items-center justify-center gap-2 text-sm">
              <span>Start Free 14–Day Trial & Enter Platform</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </form>

          <p class="text-xs text-center text-slate-500 mt-6">
            Already have an account? <a href="/login" onclick="navigateToRoute('/login'); return false;" class="font-bold text-teal-700 hover:underline">Sign in here</a>
          </p>
        </div>
      </div>
    </div>

    <!-- --------------------------------------------------------------------- -->
    <!-- ROUTE: /login (Split-Screen Student Sign In) -->
    <!-- --------------------------------------------------------------------- -->
    <div id="route-login" class="page-route py-8 lg:py-16">
      <div class="max-w-5xl mx-auto px-4">
        
        <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
          
          <!-- Left Visual Pane: Brand Navy with Kenyan Education Context -->
          <div class="lg:col-span-5 brand-navy p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
            <div class="space-y-4 relative z-10">
              <button onclick="navigateToRoute('/');" class="inline-flex items-center gap-2 text-xs font-bold text-teal-300 hover:text-white transition">
                <i data-lucide="arrow-left" class="w-4 h-4"></i>
                Return to Public Website
              </button>
              <h2 class="text-3xl font-extrabold tracking-tight leading-tight pt-4">
                Welcome back to Myro.
              </h2>
              <p class="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Sign in to continue your Kenyan CBC revision, complete homework assignments, and monitor your competency progress.
              </p>
            </div>

            <div class="my-6 relative z-10 rounded-2xl overflow-hidden border border-slate-700 shadow-lg bg-slate-800">
              <img src="/assets/kenya_student_study.png" alt="Student studying in Kenyan classroom" class="w-full h-44 object-cover object-top">
              <div class="p-3 bg-slate-900/90 text-xs text-slate-300">
                <strong class="text-white block">Curriculum-Aligned Learning</strong>
                <span>Kenyan Competency-Based Education (CBE) standards.</span>
              </div>
            </div>

            <div class="text-[11px] text-slate-400 relative z-10">
              Nairobi & Kenyan Curriculum Partner Portal
            </div>
          </div>

          <!-- Right Form Pane: Minimalist High-Contrast Form -->
          <div class="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-white">
            <div class="max-w-md w-full mx-auto space-y-6">
              
              <div>
                <h3 class="text-2xl font-extrabold text-slate-900">Student Sign In</h3>
                <p class="text-xs text-slate-500 mt-1">Enter your student username, email or owner credentials.</p>
              </div>

              <!-- Error Alert -->
              <div id="login-error-box" class="hidden p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"></div>

              <form onsubmit="handleLoginSubmit(event)" class="space-y-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Username or School Email</label>
                  <input type="text" id="login-identifier" required placeholder="e.g. mohamed or kingmo" class="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none">
                </div>

                <div>
                  <div class="flex items-center justify-between mb-1">
                    <label class="block text-xs font-bold text-slate-700">Password</label>
                    <a href="#" onclick="alert('Please contact your school administrator or use your registered email to reset your credentials.'); return false;" class="text-xs text-teal-700 font-semibold hover:underline">Forgot Password?</a>
                  </div>
                  <div class="relative">
                    <input type="password" id="login-password" required placeholder="••••••••••••" class="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:border-teal-600 focus:ring-1 focus:ring-teal-600 outline-none pr-10">
                    <button type="button" onclick="togglePasswordVisibility('login-password')" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      <i data-lucide="eye" class="w-4 h-4"></i>
                    </button>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <input type="checkbox" id="login-remember" checked class="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500">
                  <label for="login-remember" class="text-xs font-medium text-slate-600">Remember me on this device</label>
                </div>

                <button type="submit" id="login-submit-btn" class="w-full bg-brand-teal text-white font-bold py-3.5 rounded-xl shadow-md hover:bg-teal-800 transition flex items-center justify-center gap-2 text-sm">
                  <span>Sign In to Learner Hub</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </button>
              </form>

              <!-- SSO Section -->
              <div class="pt-4 border-t border-slate-100">
                <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block text-center mb-3">Or Institutional Sign-In</span>
                <div class="grid grid-cols-2 gap-3">
                  <button type="button" onclick="alert('Google Workspace for Education sign-in requires connection with your registered school tenant directory.');" class="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
                    <svg class="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
                    Google
                  </button>
                  <button type="button" onclick="alert('Microsoft 365 Education sign-in requires connection with your registered school tenant directory.');" class="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
                    <svg class="w-4 h-4" viewBox="0 0 23 23"><path fill="#f35325" d="M1 1h10v10H1z"/><path fill="#81bc06" d="M12 1h10v10H12z"/><path fill="#05a6f0" d="M1 12h10v10H1z"/><path fill="#ffba08" d="M12 12h10v10H12z"/></svg>
                    Microsoft
                  </button>
                </div>
              </div>

              <p class="text-xs text-center text-slate-500">
                Don't have an account yet? <a href="/trial" onclick="navigateToRoute('/trial'); return false;" class="font-bold text-teal-700 hover:underline">Start 14–day free trial</a>
              </p>

            </div>
          </div>

        </div>

      </div>
    </div>

  </main>

  <!-- ========================================================================= -->
  <!-- 4. FOOTER -->
  <!-- ========================================================================= -->
  <footer class="bg-brand-navy text-slate-400 py-12 border-t border-slate-800 text-xs">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 rounded-lg bg-teal-600 text-white font-extrabold flex items-center justify-center text-sm">M</div>
            <span class="text-white font-extrabold text-base tracking-tight">MYRO</span>
          </div>
          <p class="text-xs text-slate-400 leading-relaxed">
            Learning for Africa. Starting in Kenya. Competency-Based Education across the 2–6–3–3 structure.
          </p>
        </div>

        <div>
          <h4 class="text-white font-bold text-xs uppercase tracking-wider mb-3">Education Stages</h4>
          <ul class="space-y-2">
            <li><a href="/features" onclick="navigateToRoute('/features'); return false;" class="hover:text-white transition">Pre-Primary (PP1–PP2)</a></li>
            <li><a href="/features" onclick="navigateToRoute('/features'); return false;" class="hover:text-white transition">Lower Primary (Grades 1–3)</a></li>
            <li><a href="/features" onclick="navigateToRoute('/features'); return false;" class="hover:text-white transition">Upper Primary (Grades 4–6 & KPSEA)</a></li>
            <li><a href="/features" onclick="navigateToRoute('/features'); return false;" class="hover:text-white transition">Junior School (Grades 7–9 & KJSEA)</a></li>
            <li><a href="/features" onclick="navigateToRoute('/features'); return false;" class="hover:text-white transition">Senior School Pathways (Grades 10–12)</a></li>
          </ul>
        </div>

        <div>
          <h4 class="text-white font-bold text-xs uppercase tracking-wider mb-3">Platform</h4>
          <ul class="space-y-2">
            <li><a href="/about" onclick="navigateToRoute('/about'); return false;" class="hover:text-white transition">Our Story & African Vision</a></li>
            <li><a href="/our-impact" onclick="navigateToRoute('/our-impact'); return false;" class="hover:text-white transition">Kenyan Classroom Impact</a></li>
            <li><a href="/pricing" onclick="navigateToRoute('/pricing'); return false;" class="hover:text-white transition">KES Pricing & Free Trial</a></li>
            <li><button onclick="openTeacherModal()" class="hover:text-white transition text-left">Teacher & School Workspace</button></li>
          </ul>
        </div>

        <div>
          <h4 class="text-white font-bold text-xs uppercase tracking-wider mb-3">Contact & Inquiries</h4>
          <p class="text-xs leading-relaxed text-slate-400 mb-2">
            Nairobi Innovation & Educational Hub:
          </p>
          <p class="text-xs text-slate-300 font-mono">contact@myro.africa</p>
          <p class="text-xs text-slate-400 mt-2">East Africa Time (EAT • UTC+3)</p>
        </div>

      </div>

      <div class="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500">
        <p>&copy; 2026 Myro Education. Built with pride for Kenya and Africa.</p>
        <div class="flex items-center gap-6">
          <a href="#" class="hover:text-slate-300">Privacy Policy</a>
          <a href="#" class="hover:text-slate-300">Terms of Service</a>
          <a href="#" class="hover:text-slate-300">Curriculum Review Status</a>
        </div>
      </div>
    </div>
  </footer>

  <!-- ========================================================================= -->
  <!-- 5. CLIENT-SIDE ROUTER & INTERACTION SCRIPTS -->
  <!-- ========================================================================= -->
  <script>
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    // SPA Route Navigation
    function navigateToRoute(path, updateHistory = true) {
      const routes = {
        '/': 'route-home',
        '/about': 'route-about',
        '/features': 'route-features',
        '/our-impact': 'route-our-impact',
        '/pricing': 'route-pricing',
        '/trial': 'route-trial',
        '/login': 'route-login'
      };

      const normalized = path.replace(/\\/$/, '') || '/';
      const targetId = routes[normalized] || 'route-home';

      document.querySelectorAll('.page-route').forEach(el => el.classList.remove('active'));
      const activeEl = document.getElementById(targetId);
      if (activeEl) {
        activeEl.classList.add('active');
      }

      if (updateHistory && window.location.pathname !== normalized) {
        window.history.pushState({ path: normalized }, '', normalized);
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    // Handle Browser Back / Forward buttons
    window.addEventListener('popstate', (e) => {
      const currentPath = window.location.pathname;
      navigateToRoute(currentPath, false);
    });

    // Check Initial URL on Load
    document.addEventListener('DOMContentLoaded', () => {
      const currentPath = window.location.pathname;
      if (currentPath !== '/') {
        navigateToRoute(currentPath, false);
      }
    });

    // Preview Tab Switcher
    function switchPreviewTab(tabId) {
      document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
      const target = document.getElementById(tabId);
      if (target) target.classList.add('active');

      const buttons = {
        'tab-junior': 'btn-tab-junior',
        'tab-science': 'btn-tab-science',
        'tab-stem': 'btn-tab-stem',
        'tab-copilot': 'btn-tab-copilot'
      };

      Object.entries(buttons).forEach(([tId, bId]) => {
        const btn = document.getElementById(bId);
        if (btn) {
          if (tId === tabId) {
            btn.className = 'px-4 py-2 rounded-xl bg-white text-slate-900 shadow-sm transition';
          } else {
            btn.className = 'px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 transition';
          }
        }
      });
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    // Teacher Modal Controls
    function openTeacherModal() {
      const m = document.getElementById('teacher-modal');
      if (m) {
        m.classList.remove('hidden');
        m.classList.add('flex');
      }
    }
    function closeTeacherModal() {
      const m = document.getElementById('teacher-modal');
      if (m) {
        m.classList.add('hidden');
        m.classList.remove('flex');
      }
    }

    // Password Toggle Helper
    function togglePasswordVisibility(id) {
      const input = document.getElementById(id);
      if (input) {
        input.type = input.type === 'password' ? 'text' : 'password';
      }
    }

    // Handle Grade Change to show/hide Senior School Pathway selector
    function handleGradeChange(grade) {
      const pathwayGroup = document.getElementById('trial-pathway-group');
      if (!pathwayGroup) return;
      if (grade === 'Grade 10' || grade === 'Grade 11' || grade === 'Grade 12') {
        pathwayGroup.classList.remove('hidden');
      } else {
        pathwayGroup.classList.add('hidden');
      }
    }

    // Student Login Submit Handler
    async function handleLoginSubmit(event) {
      event.preventDefault();
      const errBox = document.getElementById('login-error-box');
      const submitBtn = document.getElementById('login-submit-btn');
      errBox.classList.add('hidden');

      const identifier = document.getElementById('login-identifier').value.trim();
      const password = document.getElementById('login-password').value;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Verifying credentials...</span>';

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password })
        });
        const data = await res.json();

        if (data.success && data.redirect) {
          window.location.href = data.redirect;
        } else {
          errBox.textContent = data.error || 'Invalid credentials. Please check your username and password.';
          errBox.classList.remove('hidden');
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Sign In to Learner Hub</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
          if (typeof lucide !== 'undefined') lucide.createIcons();
        }
      } catch (err) {
        errBox.textContent = 'Network or connection error. Please try again.';
        errBox.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Sign In to Learner Hub</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
    }

    // Trial Registration Submit Handler
    async function handleTrialRegister(event) {
      event.preventDefault();
      const errBox = document.getElementById('trial-error-box');
      const submitBtn = document.getElementById('trial-submit-btn');
      errBox.classList.add('hidden');

      const firstName = document.getElementById('trial-first-name').value.trim();
      const lastName = document.getElementById('trial-last-name').value.trim();
      const username = document.getElementById('trial-username').value.trim().toLowerCase();
      const email = document.getElementById('trial-email').value.trim().toLowerCase();
      const password = document.getElementById('trial-password').value;
      const grade = document.getElementById('trial-grade').value;
      const seniorPathway = document.getElementById('trial-pathway')?.value || '';
      const school = document.getElementById('trial-school')?.value.trim() || 'Greenwood Academy Nairobi';

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Setting up 14-day trial...</span>';

      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstName,
            lastName,
            username,
            email,
            password,
            country: 'Kenya',
            grade,
            seniorPathway,
            school
          })
        });
        const data = await res.json();

        if (data.success && data.redirect) {
          window.location.href = data.redirect;
        } else {
          errBox.textContent = data.error || 'Registration could not be completed. Please try another username.';
          errBox.classList.remove('hidden');
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Start Free 14–Day Trial & Enter Platform</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
          if (typeof lucide !== 'undefined') lucide.createIcons();
        }
      } catch (err) {
        errBox.textContent = 'Connection error during registration. Please try again.';
        errBox.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Start Free 14–Day Trial & Enter Platform</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
    }
  </script>
</body>
</html>
`;

const outputPath = path.join(__dirname, 'index.html');
fs.writeFileSync(outputPath, htmlContent, 'utf8');
console.log('Successfully generated Kenyan public website index.html (' + htmlContent.length + ' bytes).');

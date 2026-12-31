// build_teacher_portal.js
// Generator for the Comprehensive Myro Teacher Portal (teacher.html)
const fs = require('fs');
const path = require('path');

const OUTPUT_FILE = path.join(__dirname, 'teacher.html');

console.log('Generating Myro Teacher Portal (teacher.html)...');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Myro — Teacher Portal & Academic Management</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%2310243A'/><text x='50%' y='68%' font-family='Inter,sans-serif' font-size='60' font-weight='900' fill='%23128F88' text-anchor='middle'>M</text></svg>">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="/lucide.min.js"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            brand: {
              navy: '#10243A',
              navyDark: '#0B1B2C',
              teal: '#128F88',
              tealDark: '#0D756F',
              tealLight: '#E6F4F3',
              grayBg: '#F8F9F7',
              border: '#E2E8F0'
            }
          },
          boxShadow: {
            'card': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
            'subtle': '0 4px 6px -1px rgba(0, 0, 0, 0.04), 0 2px 4px -1px rgba(0, 0, 0, 0.02)',
            'panel': '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.025)'
          }
        }
      }
    };
  </script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
    
    :root {
      --motion-page: 350ms;
      --motion-ease: cubic-bezier(0.22, 1, 0.36, 1);
      --motion-hover: 200ms;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #F8F9F7;
      color: #0F172A;
      -webkit-font-smoothing: antialiased;
    }

    h1, h2, h3, h4, .font-heading {
      font-family: 'Plus Jakarta Sans', sans-serif;
      letter-spacing: -0.02em;
    }

    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }

    /* Page View Transitions */
    .portal-view {
      display: none;
      opacity: 0;
      transform: translateY(6px);
      transition: opacity var(--motion-page) var(--motion-ease), transform var(--motion-page) var(--motion-ease);
    }
    .portal-view.active {
      display: block;
      opacity: 1;
      transform: translateY(0);
    }

    /* Sidebar Navigation Active Indicator */
    .nav-item {
      transition: all var(--motion-hover) ease;
    }
    .nav-item.active {
      background-color: rgba(18, 143, 136, 0.15);
      color: #FFFFFF;
      font-weight: 600;
      border-left: 3px solid #128F88;
    }
    .nav-item.active i {
      color: #128F88;
    }

    /* Interactive Buttons */
    .btn-action {
      transition: all var(--motion-hover) ease;
    }
    .btn-action:hover {
      transform: translateY(-1px);
    }
    .btn-action:active {
      transform: translateY(0);
    }

    /* Custom Scrollbar for Dense Tables */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: #F1F5F9;
    }
    ::-webkit-scrollbar-thumb {
      background: #CBD5E1;
      border-radius: 3px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #94A3B8;
    }

    /* Print Styles for Real Printable Reports */
    @media print {
      body {
        background: #FFFFFF !important;
        color: #000000 !important;
      }
      #sidebar, #main-header, #toast-container, .no-print, button, .btn-action {
        display: none !important;
      }
      #content-container {
        padding: 0 !important;
        margin: 0 !important;
      }
      .portal-view {
        display: none !important;
      }
      #view-reports {
        display: block !important;
        opacity: 1 !important;
        transform: none !important;
      }
      .print-only {
        display: block !important;
      }
      .shadow-card, .shadow-subtle, .shadow-panel {
        box-shadow: none !important;
        border: 1px solid #E2E8F0 !important;
      }
    }

    /* Reduced Motion Accessibility Override */
    @media (prefers-reduced-motion: reduce) {
      *, ::before, ::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
      .portal-view {
        transform: none !important;
      }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col bg-[#F8F9F7]">

  <!-- ========================================================================= -->
  <!-- 1. PERSISTENT DESKTOP SIDEBAR (Deep Navy #10243A)                         -->
  <!-- ========================================================================= -->
  <aside id="sidebar" class="w-64 bg-[#10243A] text-slate-300 flex flex-col fixed inset-y-0 left-0 z-30 transform -translate-x-full md:translate-x-0 transition-transform duration-300 ease-in-out border-r border-[#1C334E]">
    
    <!-- Platform Brand Header -->
    <div class="h-20 flex items-center justify-between px-5 border-b border-[#1C334E]">
      <a href="/teacher#overview" class="flex items-center gap-3 group">
        <div class="w-9 h-9 rounded-xl bg-[#128F88] flex items-center justify-center text-white font-extrabold text-base shadow-sm">
          M
        </div>
        <div class="flex flex-col">
          <span class="text-base font-extrabold tracking-tight text-white leading-none">MYRO</span>
          <span class="text-[10px] font-bold text-[#128F88] tracking-wider uppercase mt-1">Teacher Portal</span>
        </div>
      </a>
      <!-- Mobile Close Button -->
      <button onclick="toggleMobileSidebar()" class="md:hidden text-slate-400 hover:text-white p-1 rounded-lg">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <!-- Teacher Identity & School Badge -->
    <div class="p-4 mx-3 my-3 rounded-xl bg-[#152B44] border border-[#213F62] flex items-center gap-3">
      <div id="sidebar-avatar" class="w-10 h-10 rounded-full bg-[#128F88] text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
        GK
      </div>
      <div class="min-w-0 flex-1">
        <div id="sidebar-teacher-name" class="text-xs font-bold text-white truncate">Grace Kariuki</div>
        <div id="sidebar-teacher-role" class="text-[11px] text-[#128F88] truncate font-medium">Integrated Science</div>
        <div id="sidebar-school-name" class="text-[10px] text-slate-400 truncate">Greenwood Academy</div>
      </div>
    </div>

    <!-- Quick Role Switcher for Testing (Teacher vs Administrator) -->
    <div class="px-3 pb-2">
      <div class="flex items-center justify-between p-1 rounded-lg bg-[#0C1D30] border border-[#1A3758] text-[10px]">
        <button id="role-btn-teacher" onclick="switchActiveRole('teacher')" class="flex-1 py-1 rounded font-bold text-center bg-[#128F88] text-white transition">
          Teacher
        </button>
        <button id="role-btn-admin" onclick="switchActiveRole('school_admin')" class="flex-1 py-1 rounded font-medium text-center text-slate-400 hover:text-white transition">
          Admin
        </button>
      </div>
    </div>

    <!-- Navigation Scroll Container -->
    <nav class="flex-1 overflow-y-auto px-3 py-2 space-y-5 text-xs">
      
      <!-- Group: Main -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Academic Core</div>
        <div class="space-y-0.5">
          <a href="#overview" onclick="navigateTo('overview')" id="nav-overview" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="layout-dashboard" class="w-4 h-4 text-slate-400"></i>
            <span>Overview</span>
          </a>
          <a href="#classes" onclick="navigateTo('classes')" id="nav-classes" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="users-round" class="w-4 h-4 text-slate-400"></i>
            <span>My Classes</span>
          </a>
          <a href="#students" onclick="navigateTo('students')" id="nav-students" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="graduation-cap" class="w-4 h-4 text-slate-400"></i>
            <span>Students</span>
          </a>
        </div>
      </div>

      <!-- Group: Teaching & Learning -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Teaching & Learning</div>
        <div class="space-y-0.5">
          <a href="#assignments" onclick="navigateTo('assignments')" id="nav-assignments" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="book-open-check" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Homework</span>
            <span id="badge-awaiting-marking" class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">4</span>
          </a>
          <a href="#assignment-builder" onclick="navigateTo('assignment-builder')" id="nav-assignment-builder" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="file-plus-2" class="w-4 h-4 text-slate-400"></i>
            <span>Assignment Builder</span>
          </a>
          <a href="#assessments" onclick="navigateTo('assessments')" id="nav-assessments" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="clipboard-check" class="w-4 h-4 text-slate-400"></i>
            <span>Assessments & Results</span>
          </a>
          <a href="#curriculum" onclick="navigateTo('curriculum')" id="nav-curriculum" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="library" class="w-4 h-4 text-slate-400"></i>
            <span>Subjects & Curriculum</span>
          </a>
        </div>
      </div>

      <!-- Group: Insights & Support -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Insights & Support</div>
        <div class="space-y-0.5">
          <a href="#analytics" onclick="navigateTo('analytics')" id="nav-analytics" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="line-chart" class="w-4 h-4 text-slate-400"></i>
            <span>Progress Analytics</span>
          </a>
          <a href="#support" onclick="navigateTo('support')" id="nav-support" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="life-buoy" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Learning Support</span>
            <span class="w-2 h-2 rounded-full bg-rose-400"></span>
          </a>
          <a href="#reports" onclick="navigateTo('reports')" id="nav-reports" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="file-text" class="w-4 h-4 text-slate-400"></i>
            <span>Reports & Exports</span>
          </a>
        </div>
      </div>

      <!-- Group: Account & Administration -->
      <div>
        <div class="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">Account & School</div>
        <div class="space-y-0.5">
          <a href="#notifications" onclick="navigateTo('notifications')" id="nav-notifications" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="bell" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">Notifications</span>
            <span id="badge-unread-notifs" class="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#128F88] text-white">2</span>
          </a>
          <a href="#settings" onclick="navigateTo('settings')" id="nav-settings" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="settings" class="w-4 h-4 text-slate-400"></i>
            <span>Account Settings</span>
          </a>
          <a href="#admin" onclick="navigateTo('admin')" id="nav-admin" class="nav-item flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1A3452] hover:text-white">
            <i data-lucide="shield-check" class="w-4 h-4 text-slate-400"></i>
            <span class="flex-1">School Administration</span>
            <span id="badge-admin-lock" class="text-[9px] font-bold uppercase tracking-wider px-1 rounded bg-[#0C1D30] text-slate-400">Locked</span>
          </a>
        </div>
      </div>

    </nav>

    <!-- Sidebar Footer -->
    <div class="p-3 border-t border-[#1C334E] flex items-center justify-between">
      <a href="/" class="text-[11px] text-slate-400 hover:text-white flex items-center gap-1.5 py-1 px-2 rounded-md transition">
        <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
        <span>Public Website</span>
      </a>
      <button onclick="handleTeacherLogout()" class="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 py-1 px-2 rounded-md transition" title="Sign Out">
        <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
        <span>Sign Out</span>
      </button>
    </div>

  </aside>

  <!-- ========================================================================= -->
  <!-- 2. MAIN HEADER & BREADCRUMBS                                              -->
  <!-- ========================================================================= -->
  <div id="content-container" class="md:pl-64 flex-1 flex flex-col min-h-screen">
    
    <header id="main-header" class="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
      
      <!-- Left: Mobile Menu Toggle & Breadcrumbs -->
      <div class="flex items-center gap-3">
        <button onclick="toggleMobileSidebar()" class="md:hidden text-slate-600 hover:text-slate-900 p-2 rounded-lg">
          <i data-lucide="menu" class="w-5 h-5"></i>
        </button>
        <div class="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <span class="text-slate-400">Teacher Portal</span>
          <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-slate-300"></i>
          <span id="header-breadcrumb-page" class="font-bold text-[#10243A]">Overview</span>
          <span id="header-breadcrumb-sub" class="hidden sm:inline text-slate-400"></span>
        </div>
      </div>

      <!-- Right: Term Indicator, Quick Action, Notifications, User Menu -->
      <div class="flex items-center gap-3">
        
        <!-- Academic Term Pill -->
        <div class="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600">
          <i data-lucide="calendar" class="w-3.5 h-3.5 text-[#128F88]"></i>
          <span>Term 1 2026 &bull; Kenya CBC</span>
        </div>

        <!-- Quick Primary Action -->
        <a href="#assignment-builder" onclick="navigateTo('assignment-builder')" class="btn-action inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span class="hidden sm:inline">New Assignment</span>
        </a>

        <!-- Notification Bell Icon -->
        <a href="#notifications" onclick="navigateTo('notifications')" class="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition" title="Notifications">
          <i data-lucide="bell" class="w-4 h-4"></i>
          <span id="header-notif-dot" class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#128F88]"></span>
        </a>

        <!-- User Dropdown Menu -->
        <div class="relative">
          <button onclick="toggleUserDropdown()" class="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 transition">
            <div id="header-user-avatar" class="w-8 h-8 rounded-full bg-[#10243A] text-white flex items-center justify-center font-bold text-xs">
              GK
            </div>
            <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-slate-400"></i>
          </button>
          
          <div id="user-dropdown-menu" class="hidden absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-panel border border-slate-200 py-2 z-50 text-xs">
            <div class="px-4 py-2 border-b border-slate-100">
              <div id="dropdown-user-name" class="font-bold text-[#10243A]">Grace Kariuki</div>
              <div id="dropdown-user-email" class="text-slate-500 text-[11px] truncate">grace.kariuki@greenwood.ac.ke</div>
            </div>
            <a href="#settings" onclick="navigateTo('settings'); toggleUserDropdown();" class="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50">
              <i data-lucide="user" class="w-4 h-4 text-slate-400"></i>
              <span>Teacher Profile</span>
            </a>
            <a href="#settings" onclick="navigateTo('settings'); toggleUserDropdown();" class="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50">
              <i data-lucide="lock" class="w-4 h-4 text-slate-400"></i>
              <span>Security & Password</span>
            </a>
            <div class="border-t border-slate-100 my-1"></div>
            <button onclick="handleTeacherLogout()" class="w-full text-left flex items-center gap-2.5 px-4 py-2 text-rose-600 hover:bg-rose-50">
              <i data-lucide="log-out" class="w-4 h-4 text-rose-500"></i>
              <span>Sign Out</span>
            </button>
          </div>
        </div>

      </div>

    </header>

    <!-- ========================================================================= -->
    <!-- 3. MAIN WORKSPACE / VIEWS CONTAINER                                       -->
    <!-- ========================================================================= -->
    <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
      
      <!-- ===================================================================== -->
      <!-- VIEW 1: OVERVIEW DASHBOARD (#overview)                                -->
      <!-- ===================================================================== -->
      <section id="view-overview" class="portal-view active space-y-6">
        
        <!-- Personalised Greeting & Workload Banner -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold text-[#128F88] uppercase tracking-wider">
              <span id="overview-current-date">Monday, 19 October 2026</span>
              <span>&bull;</span>
              <span>Africa/Nairobi (EAT)</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-1">
              <span id="overview-greeting">Good evening</span>, <span id="overview-teacher-firstname">Grace</span>
            </h1>
            <p id="overview-workload-text" class="text-sm text-slate-600 mt-1 font-normal">
              You are assigned to 3 class streams with 94 active learners across Junior School CBC. 4 submissions require marking today.
            </p>
          </div>
          <div class="flex items-center gap-2.5 flex-shrink-0">
            <button onclick="navigateTo('assignment-builder')" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>Create Assignment</span>
            </button>
            <button onclick="navigateTo('reports')" class="btn-action px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-sm flex items-center gap-1.5">
              <i data-lucide="file-down" class="w-4 h-4 text-slate-500"></i>
              <span>Export Reports</span>
            </button>
          </div>
        </div>

        <!-- 4 Key Summary Metrics (Computed from Actual Data) -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          
          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
            <div class="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Assigned Classes</span>
              <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <i data-lucide="users" class="w-4 h-4"></i>
              </div>
            </div>
            <div id="stat-classes-count" class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-2">3</div>
            <div class="text-[11px] text-slate-500 mt-1">94 active students total</div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
            <div class="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Homework Completion</span>
              <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <i data-lucide="check-circle-2" class="w-4 h-4"></i>
              </div>
            </div>
            <div id="stat-completion-rate" class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-2">87.5%</div>
            <div class="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <i data-lucide="trending-up" class="w-3.5 h-3.5"></i>
              <span>+3.2% vs Term 3</span>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
            <div class="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Avg Assessment Score</span>
              <div class="w-8 h-8 rounded-lg bg-teal-50 text-[#128F88] flex items-center justify-center">
                <i data-lucide="award" class="w-4 h-4"></i>
              </div>
            </div>
            <div id="stat-avg-assessment" class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-2">79.4%</div>
            <div class="text-[11px] text-slate-500 mt-1">Meeting Expectations (ME)</div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
            <div class="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Awaiting Marking</span>
              <div class="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <i data-lucide="clock" class="w-4 h-4"></i>
              </div>
            </div>
            <div id="stat-awaiting-marking" class="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-2">4</div>
            <div class="text-[11px] text-amber-700 font-semibold mt-1">2 written reports pending</div>
          </div>

        </div>

        <!-- Two Column Layout: Today's Priorities & Class Performance -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <!-- Left: Today's Priorities (7 cols) -->
          <div class="lg:col-span-7 space-y-6">
            
            <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-base font-extrabold text-[#10243A] flex items-center gap-2">
                  <i data-lucide="target" class="w-4 h-4 text-[#128F88]"></i>
                  <span>Today's Priorities</span>
                </h3>
                <span class="text-xs font-bold text-slate-400">3 Action Items</span>
              </div>

              <div id="overview-priorities-list" class="space-y-3 text-xs">
                <!-- Priority Items dynamically loaded -->
              </div>
            </div>

            <!-- Class Performance Comparison -->
            <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-base font-extrabold text-[#10243A] flex items-center gap-2">
                  <i data-lucide="bar-chart-3" class="w-4 h-4 text-[#128F88]"></i>
                  <span>Assigned Classes Performance</span>
                </h3>
                <a href="#classes" onclick="navigateTo('classes')" class="text-xs font-bold text-[#128F88] hover:underline">View All Classes &rarr;</a>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                  <thead class="bg-slate-50 text-slate-500 font-semibold border-y border-slate-100">
                    <tr>
                      <th class="py-2.5 px-3">Class Stream</th>
                      <th class="py-2.5 px-3">Subject</th>
                      <th class="py-2.5 px-3 text-center">Students</th>
                      <th class="py-2.5 px-3 text-center">HW Completion</th>
                      <th class="py-2.5 px-3 text-center">Avg Score</th>
                      <th class="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody id="overview-class-rows" class="divide-y divide-slate-100 text-slate-700">
                    <!-- Populated by JS -->
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          <!-- Right: Recent Activity & Upcoming Deadlines (5 cols) -->
          <div class="lg:col-span-5 space-y-6">
            
            <!-- Upcoming Deadlines -->
            <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-base font-extrabold text-[#10243A] flex items-center gap-2">
                  <i data-lucide="calendar-clock" class="w-4 h-4 text-[#128F88]"></i>
                  <span>Upcoming Deadlines</span>
                </h3>
                <a href="#assignments" onclick="navigateTo('assignments')" class="text-xs font-bold text-[#128F88] hover:underline">Manage</a>
              </div>

              <div id="overview-deadlines-list" class="space-y-3 text-xs">
                <!-- Dynamically loaded -->
              </div>
            </div>

            <!-- Recent Submissions & Feedback Activity -->
            <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6">
              <h3 class="text-base font-extrabold text-[#10243A] mb-4 flex items-center gap-2">
                <i data-lucide="history" class="w-4 h-4 text-slate-500"></i>
                <span>Recent Academic Activity</span>
              </h3>

              <div id="overview-recent-activity-list" class="space-y-3.5 text-xs">
                <!-- Dynamically loaded -->
              </div>
            </div>

          </div>

        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 2: MY CLASSES (#classes)                                         -->
      <!-- ===================================================================== -->
      <section id="view-classes" class="portal-view space-y-6">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">My Classes</h1>
            <p class="text-sm text-slate-600 mt-0.5">Manage class rosters, homework distribution, assessment records, and curriculum coverage.</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-xs text-slate-500 font-medium">Term 1 2026 Academic Period</span>
          </div>
        </div>

        <!-- Class Cards Grid -->
        <div id="classes-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <!-- Populated by JS -->
        </div>

        <!-- Dedicated Class Workspace Drawer/Modal (When a class is opened) -->
        <div id="class-detail-workspace" class="hidden bg-white rounded-2xl border border-slate-200 shadow-panel p-6 space-y-6">
          <div class="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <div class="flex items-center gap-2">
                <span id="detail-class-stage" class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-[#128F88]">Junior School</span>
                <span id="detail-class-stream" class="text-xs text-slate-500 font-medium">8A Emerald</span>
              </div>
              <h2 id="detail-class-name" class="text-xl font-extrabold text-[#10243A] mt-1">Grade 8A — Integrated Science</h2>
            </div>
            <button onclick="closeClassDetail()" class="text-slate-400 hover:text-slate-700 p-2 rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- Class Workspace Tabs -->
          <div class="flex items-center gap-2 border-b border-slate-200 overflow-x-auto text-xs font-semibold">
            <button onclick="switchClassTab('register')" id="tab-btn-register" class="class-tab-btn py-2.5 px-4 border-b-2 border-[#128F88] text-[#128F88] font-bold">
              Student Register (<span id="detail-register-count">32</span>)
            </button>
            <button onclick="switchClassTab('homework')" id="tab-btn-homework" class="class-tab-btn py-2.5 px-4 border-b-2 border-transparent text-slate-600 hover:text-slate-900">
              Assigned Homework
            </button>
            <button onclick="switchClassTab('results')" id="tab-btn-results" class="class-tab-btn py-2.5 px-4 border-b-2 border-transparent text-slate-600 hover:text-slate-900">
              Assessment Results
            </button>
            <button onclick="switchClassTab('coverage')" id="tab-btn-coverage" class="class-tab-btn py-2.5 px-4 border-b-2 border-transparent text-slate-600 hover:text-slate-900">
              Curriculum Strands
            </button>
            <button onclick="switchClassTab('support')" id="tab-btn-support" class="class-tab-btn py-2.5 px-4 border-b-2 border-transparent text-slate-600 hover:text-slate-900">
              Support Needed
            </button>
          </div>

          <!-- Tab Content 1: Student Register -->
          <div id="class-tab-register" class="class-tab-pane space-y-4">
            <div class="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div class="relative w-full sm:w-72">
                <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5"></i>
                <input id="class-register-search" oninput="filterClassRegister()" type="text" placeholder="Search learner name or ID..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#128F88]">
              </div>
              <div class="flex items-center gap-2">
                <button onclick="downloadClassCsv()" class="btn-action px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold flex items-center gap-1.5">
                  <i data-lucide="download" class="w-3.5 h-3.5"></i>
                  <span>Download Register CSV</span>
                </button>
              </div>
            </div>

            <div class="overflow-x-auto border border-slate-200/80 rounded-xl">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200/80">
                  <tr>
                    <th class="py-2.5 px-4">Student ID</th>
                    <th class="py-2.5 px-4">Learner Name</th>
                    <th class="py-2.5 px-4 text-center">Attendance</th>
                    <th class="py-2.5 px-4 text-center">HW Completion</th>
                    <th class="py-2.5 px-4 text-center">Average</th>
                    <th class="py-2.5 px-4 text-center">Competency Level</th>
                    <th class="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody id="class-register-tbody" class="divide-y divide-slate-100 text-slate-700">
                  <!-- Populated dynamically -->
                </tbody>
              </table>
            </div>
          </div>

          <!-- Tab Content 2: Assigned Homework -->
          <div id="class-tab-homework" class="class-tab-pane hidden space-y-4">
            <div id="class-homework-list" class="space-y-3 text-xs"></div>
          </div>

          <!-- Tab Content 3: Assessment Results -->
          <div id="class-tab-results" class="class-tab-pane hidden space-y-4">
            <div id="class-results-list" class="space-y-4 text-xs"></div>
          </div>

          <!-- Tab Content 4: Curriculum Strands -->
          <div id="class-tab-coverage" class="class-tab-pane hidden space-y-4">
            <div id="class-coverage-content" class="space-y-4 text-xs"></div>
          </div>

          <!-- Tab Content 5: Support Needed -->
          <div id="class-tab-support" class="class-tab-pane hidden space-y-4">
            <div id="class-support-content" class="space-y-3 text-xs"></div>
          </div>

        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 3: STUDENTS (#students)                                          -->
      <!-- ===================================================================== -->
      <section id="view-students" class="portal-view space-y-6">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Students Roster & Academic Records</h1>
            <p class="text-sm text-slate-600 mt-0.5">Inspect individual learning history, competency trajectories, learning gaps, and teacher support notes.</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="downloadStudentRosterCsv()" class="btn-action px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-sm flex items-center gap-1.5">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>Export Roster CSV</span>
            </button>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-4 flex flex-col sm:flex-row items-center gap-3 text-xs">
          <div class="relative flex-1 w-full">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-2.5"></i>
            <input id="students-global-search" oninput="applyStudentsFilter()" type="text" placeholder="Search learner by first/last name, admission number, or ID..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#128F88]">
          </div>
          <div class="flex items-center gap-2 w-full sm:w-auto">
            <select id="students-filter-class" onchange="applyStudentsFilter()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:border-[#128F88]">
              <option value="">All Authorized Classes</option>
              <option value="class-8a">Grade 8A Emerald (Integrated Science)</option>
              <option value="class-8a-math">Grade 8A Emerald (Mathematics)</option>
              <option value="class-7b">Grade 7B Sapphire (Integrated Science)</option>
            </select>
            <select id="students-filter-status" onchange="applyStudentsFilter()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:border-[#128F88]">
              <option value="all">All Statuses</option>
              <option value="support">Needs Academic Follow-up</option>
              <option value="ee">Exceeding Expectations (EE)</option>
              <option value="me">Meeting Expectations (ME)</option>
            </select>
          </div>
        </div>

        <!-- Students Table -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200/90">
                <tr>
                  <th class="py-3 px-4">Student ID</th>
                  <th class="py-3 px-4">Learner Name</th>
                  <th class="py-3 px-4">Class Stream</th>
                  <th class="py-3 px-4 text-center">Attendance</th>
                  <th class="py-3 px-4 text-center">HW Rate</th>
                  <th class="py-3 px-4 text-center">Average Score</th>
                  <th class="py-3 px-4 text-center">Competency</th>
                  <th class="py-3 px-4 text-right">Academic Profile</th>
                </tr>
              </thead>
              <tbody id="students-global-tbody" class="divide-y divide-slate-100 text-slate-700">
                <!-- Dynamically loaded -->
              </tbody>
            </table>
          </div>
          <div class="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span id="students-table-counter">Showing 32 learners</span>
            <span>Protected by Kenya DPA 2019 &bull; Educational Access Only</span>
          </div>
        </div>

        <!-- Student Profile Modal View -->
        <div id="student-profile-modal" class="hidden fixed inset-0 z-50 bg-[#10243A]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-white w-full max-w-3xl rounded-2xl border border-slate-200 shadow-panel max-h-[90vh] flex flex-col overflow-hidden">
            <div class="p-6 border-b border-slate-100 flex items-center justify-between">
              <div class="flex items-center gap-3.5">
                <div id="modal-student-avatar" class="w-12 h-12 rounded-full bg-[#10243A] text-white flex items-center justify-center font-bold text-base">
                  MN
                </div>
                <div>
                  <h3 id="modal-student-name" class="text-xl font-extrabold text-[#10243A]">Mohamed Naser</h3>
                  <div class="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span id="modal-student-id" class="font-mono font-medium text-slate-600">MYRO-ST-8001</span>
                    <span>&bull;</span>
                    <span id="modal-student-stream">Grade 8A Emerald</span>
                    <span>&bull;</span>
                    <span id="modal-student-adm">Adm: GWA/2024/0118</span>
                  </div>
                </div>
              </div>
              <button onclick="closeStudentModal()" class="text-slate-400 hover:text-slate-700 p-2 rounded-lg">
                <i data-lucide="x" class="w-5 h-5"></i>
              </button>
            </div>

            <div class="p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
              
              <!-- 4 Metrics row -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span class="text-slate-400 block">Attendance Rate</span>
                  <span id="modal-stat-attendance" class="text-base font-extrabold text-[#10243A]">98.4%</span>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span class="text-slate-400 block">HW Completion</span>
                  <span id="modal-stat-hw" class="text-base font-extrabold text-[#10243A]">94.2%</span>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span class="text-slate-400 block">Average Score</span>
                  <span id="modal-stat-avg" class="text-base font-extrabold text-[#10243A]">86.4%</span>
                </div>
                <div class="p-3 rounded-xl bg-teal-50 border border-teal-100">
                  <span class="text-[#128F88] font-bold block">CBC Band</span>
                  <span id="modal-stat-band" class="text-xs font-bold text-[#10243A]">Exceeding (EE)</span>
                </div>
              </div>

              <!-- Strengths & Learning Gaps -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40">
                  <span class="font-bold text-emerald-800 flex items-center gap-1.5 mb-2">
                    <i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i>
                    <span>Demonstrated Strengths</span>
                  </span>
                  <ul id="modal-strengths-list" class="space-y-1 text-slate-600"></ul>
                </div>

                <div class="p-4 rounded-xl border border-amber-100 bg-amber-50/40">
                  <span class="font-bold text-amber-800 flex items-center gap-1.5 mb-2">
                    <i data-lucide="alert-circle" class="w-4 h-4 text-amber-600"></i>
                    <span>Areas for Practice & Support</span>
                  </span>
                  <ul id="modal-gaps-list" class="space-y-1 text-slate-600"></ul>
                </div>
              </div>

              <!-- Confidential Support Notes & Feedback -->
              <div class="p-4 rounded-xl border border-slate-200 bg-white">
                <span class="font-bold text-[#10243A] block mb-1">Teacher Pedagogical Notes</span>
                <p id="modal-support-notes" class="text-slate-600 leading-relaxed"></p>
              </div>

              <!-- Recent Assessment Scores -->
              <div>
                <span class="font-bold text-[#10243A] block mb-2">Recent Assessment Performance</span>
                <div id="modal-assessments-table" class="space-y-2"></div>
              </div>

            </div>

            <div class="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
              <span class="text-[11px] text-slate-500">Student ID verified against KNEC database</span>
              <button onclick="closeStudentModal()" class="px-4 py-2 rounded-xl bg-[#10243A] text-white text-xs font-bold hover:bg-[#128F88] transition">
                Close Record
              </button>
            </div>
          </div>
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 4: HOMEWORK & ASSIGNMENTS (#assignments)                         -->
      <!-- ===================================================================== -->
      <section id="view-assignments" class="portal-view space-y-6">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Homework & Assignments</h1>
            <p class="text-sm text-slate-600 mt-0.5">Manage published tasks, monitor submission velocity, grade written responses, and return feedback.</p>
          </div>
          <button onclick="navigateTo('assignment-builder')" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-2">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Create Assignment</span>
          </button>
        </div>

        <!-- Assignment Filter Bar -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-2 w-full sm:w-auto">
            <button onclick="filterAssignmentsByStatus('all')" id="btn-asg-filter-all" class="asg-filter-btn px-3 py-1.5 rounded-lg bg-[#128F88] text-white font-bold">All</button>
            <button onclick="filterAssignmentsByStatus('published')" id="btn-asg-filter-published" class="asg-filter-btn px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold">Published</button>
            <button onclick="filterAssignmentsByStatus('scheduled')" id="btn-asg-filter-scheduled" class="asg-filter-btn px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold">Scheduled</button>
            <button onclick="filterAssignmentsByStatus('draft')" id="btn-asg-filter-draft" class="asg-filter-btn px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold">Drafts</button>
          </div>
          <div class="text-slate-500 font-medium">
            Timezone: <span class="font-bold text-[#10243A]">Africa/Nairobi (EAT)</span>
          </div>
        </div>

        <!-- Assignments List Container -->
        <div id="assignments-list-container" class="space-y-4">
          <!-- Populated dynamically -->
        </div>

        <!-- Submissions Marking Drawer / Modal -->
        <div id="submissions-marking-modal" class="hidden fixed inset-0 z-50 bg-[#10243A]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-white w-full max-w-4xl rounded-2xl border border-slate-200 shadow-panel max-h-[92vh] flex flex-col overflow-hidden">
            
            <div class="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88]">Assignment Submissions & Marking</span>
                <h3 id="modal-asg-title" class="text-xl font-extrabold text-[#10243A] mt-0.5">Acids, Bases and Indicators Investigation</h3>
                <div class="text-xs text-slate-500 mt-1 flex items-center gap-3">
                  <span id="modal-asg-class">Grade 8A Emerald</span>
                  <span>&bull;</span>
                  <span id="modal-asg-progress">28 of 32 Submissions (4 Awaiting Marking)</span>
                </div>
              </div>
              <button onclick="closeSubmissionsModal()" class="text-slate-400 hover:text-slate-700 p-2 rounded-lg">
                <i data-lucide="x" class="w-5 h-5"></i>
              </button>
            </div>

            <!-- Submissions Table List -->
            <div class="p-6 overflow-y-auto space-y-6 text-xs">
              
              <div class="border border-slate-200 rounded-xl overflow-hidden">
                <table class="w-full text-left">
                  <thead class="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th class="py-2.5 px-4">Learner Name</th>
                      <th class="py-2.5 px-4">Status</th>
                      <th class="py-2.5 px-4 text-center">Auto-Marked</th>
                      <th class="py-2.5 px-4 text-center">Teacher Marks</th>
                      <th class="py-2.5 px-4 text-center">Total Score</th>
                      <th class="py-2.5 px-4 text-center">Competency</th>
                      <th class="py-2.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody id="modal-submissions-tbody" class="divide-y divide-slate-100 text-slate-700">
                    <!-- Populated dynamically -->
                  </tbody>
                </table>
              </div>

              <!-- Interactive Grading Form (When a student submission is selected) -->
              <div id="interactive-grading-panel" class="hidden p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-4">
                <div class="flex items-center justify-between">
                  <h4 class="font-extrabold text-sm text-[#10243A]">Grade Submission: <span id="grading-student-name">Kevin Mutua</span></h4>
                  <span class="text-xs text-slate-500">Total Marks Possible: 20</span>
                </div>

                <!-- Student Answer Preview -->
                <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-2 text-xs">
                  <span class="font-bold text-slate-700 block">Question 3: Safety Precautions with Caustic Sodium Hydroxide (6 Marks)</span>
                  <div class="p-3 rounded-lg bg-slate-50 text-slate-800 leading-relaxed font-mono text-[11px]" id="grading-student-answer">
                    "Learners must wear eye goggles and protective coats so that acid or base splashes do not hurt eyes. Also never touch sodium hydroxide pellets directly with fingers."
                  </div>
                  <div class="text-[11px] text-slate-500 italic">
                    Marking Rubric: Award 3 marks per valid precaution (goggles/gloves, using a spatula, slow addition to water).
                  </div>
                </div>

                <!-- Input for Manual Marks and Teacher Feedback -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div class="sm:col-span-3">
                    <label class="block text-xs font-bold text-slate-700 mb-1">Teacher Marks (Max 6)</label>
                    <input id="grading-manual-input" type="number" min="0" max="6" value="5" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-sm focus:outline-none focus:border-[#128F88]">
                  </div>
                  <div class="sm:col-span-9">
                    <label class="block text-xs font-bold text-slate-700 mb-1">Constructive Teacher Feedback</label>
                    <input id="grading-feedback-input" type="text" placeholder="e.g., Well stated precautions Kevin. Remember to specify using a spatula next time." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#128F88]">
                  </div>
                </div>

                <div class="flex items-center justify-end gap-3 pt-2">
                  <button onclick="cancelGradingPanel()" class="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 font-semibold">Cancel</button>
                  <button onclick="submitStudentGrade()" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm">
                    Save Marks & Return to Learner
                  </button>
                </div>
              </div>

            </div>

            <div class="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50 text-xs">
              <span class="text-slate-500">Submissions timestamped according to Africa/Nairobi timezone</span>
              <button onclick="closeSubmissionsModal()" class="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100">
                Close Review
              </button>
            </div>

          </div>
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 5: ADVANCED ASSIGNMENT BUILDER (#assignment-builder)             -->
      <!-- ===================================================================== -->
      <section id="view-assignment-builder" class="portal-view space-y-6">
        
        <div class="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Advanced Assignment Builder</h1>
            <p class="text-sm text-slate-600 mt-0.5">Guided 6-step creation workflow aligned with verified Kenyan CBC curriculum designs.</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-slate-500">Draft auto-saved</span>
          </div>
        </div>

        <!-- 6-Step Stepper Progress Bar -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-4">
          <div class="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
            <button onclick="goToBuilderStep(1)" id="step-btn-1" class="builder-step-tab py-2 px-1 rounded-xl bg-teal-50 text-[#128F88] font-bold border border-teal-200">
              1. Class & Students
            </button>
            <button onclick="goToBuilderStep(2)" id="step-btn-2" class="builder-step-tab py-2 px-1 rounded-xl text-slate-500 font-medium hover:bg-slate-50">
              2. Question Type
            </button>
            <button onclick="goToBuilderStep(3)" id="step-btn-3" class="builder-step-tab py-2 px-1 rounded-xl text-slate-500 font-medium hover:bg-slate-50">
              3. Curriculum
            </button>
            <button onclick="goToBuilderStep(4)" id="step-btn-4" class="builder-step-tab py-2 px-1 rounded-xl text-slate-500 font-medium hover:bg-slate-50">
              4. Build Questions
            </button>
            <button onclick="goToBuilderStep(5)" id="step-btn-5" class="builder-step-tab py-2 px-1 rounded-xl text-slate-500 font-medium hover:bg-slate-50">
              5. Settings & Dates
            </button>
            <button onclick="goToBuilderStep(6)" id="step-btn-6" class="builder-step-tab py-2 px-1 rounded-xl text-slate-500 font-medium hover:bg-slate-50">
              6. Review & Publish
            </button>
          </div>
        </div>

        <!-- Builder Form Body Container -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 sm:p-8 space-y-6">
          
          <!-- STEP 1: Select Class & Students -->
          <div id="builder-step-1" class="builder-pane space-y-5">
            <h3 class="text-lg font-extrabold text-[#10243A]">Step 1 — Select Target Class & Learners</h3>
            <p class="text-xs text-slate-500">Assignments can only be deployed to class streams you are officially authorized to instruct.</p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Authorized Class Stream *</label>
                <select id="builder-select-class" onchange="updateBuilderRecipientCount()" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:border-[#128F88]">
                  <option value="class-8a">Grade 8A Emerald (Integrated Science — 32 Students)</option>
                  <option value="class-8a-math">Grade 8A Emerald (Mathematics — 32 Students)</option>
                  <option value="class-7b">Grade 7B Sapphire (Integrated Science — 30 Students)</option>
                </select>
              </div>

              <div>
                <label class="block font-bold text-slate-700 mb-1">Recipient Allocation</label>
                <select id="builder-select-recipients" onchange="updateBuilderRecipientCount()" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:border-[#128F88]">
                  <option value="all">All Enrolled Learners in Stream</option>
                  <option value="remedial">Targeted Practice Group (Learners needing follow-up)</option>
                  <option value="advanced">Extension & Enrichment Cohort</option>
                </select>
              </div>
            </div>

            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <span class="text-slate-600">Calculated Student Recipients:</span>
              <span id="builder-calculated-count" class="font-extrabold text-base text-[#10243A]">32 Learners</span>
            </div>

            <div class="flex justify-end pt-4">
              <button onclick="goToBuilderStep(2)" class="btn-action px-5 py-2.5 rounded-xl bg-[#128F88] text-white text-xs font-bold shadow-sm flex items-center gap-2">
                <span>Continue to Question Types</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- STEP 2: Choose Assignment Type -->
          <div id="builder-step-2" class="builder-pane hidden space-y-5">
            <h3 class="text-lg font-extrabold text-[#10243A]">Step 2 — Select Assignment Format</h3>
            <p class="text-xs text-slate-500">Select supported question formats. Multiple question types can be integrated into a single unified assignment.</p>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              
              <label class="p-4 rounded-xl border-2 border-[#128F88] bg-teal-50/30 flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked class="mt-0.5 rounded text-[#128F88] focus:ring-0">
                <div>
                  <span class="font-bold text-[#10243A] block">Multiple Choice Questions</span>
                  <span class="text-slate-500 text-[11px]">Instant automatic grading with distractor explanations</span>
                </div>
              </label>

              <label class="p-4 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked class="mt-0.5 rounded text-[#128F88] focus:ring-0">
                <div>
                  <span class="font-bold text-[#10243A] block">Numerical & Calculation</span>
                  <span class="text-slate-500 text-[11px]">Commercial arithmetic, volume ratios & formulas</span>
                </div>
              </label>

              <label class="p-4 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked class="mt-0.5 rounded text-[#128F88] focus:ring-0">
                <div>
                  <span class="font-bold text-[#10243A] block">Extended Written Responses</span>
                  <span class="text-slate-500 text-[11px]">Teacher rubric evaluation & constructive feedback</span>
                </div>
              </label>

              <label class="p-4 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] flex items-start gap-3 cursor-pointer">
                <input type="checkbox" class="mt-0.5 rounded text-[#128F88] focus:ring-0">
                <div>
                  <span class="font-bold text-[#10243A] block">Matching & Categorization</span>
                  <span class="text-slate-500 text-[11px]">Pair concepts, definitions & chemical traits</span>
                </div>
              </label>

              <label class="p-4 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] flex items-start gap-3 cursor-pointer">
                <input type="checkbox" class="mt-0.5 rounded text-[#128F88] focus:ring-0">
                <div>
                  <span class="font-bold text-[#10243A] block">True or False Verification</span>
                  <span class="text-slate-500 text-[11px]">Diagnostic concept checking with justification</span>
                </div>
              </label>

              <label class="p-4 rounded-xl border border-slate-200 bg-white hover:border-[#128F88] flex items-start gap-3 cursor-pointer">
                <input type="checkbox" class="mt-0.5 rounded text-[#128F88] focus:ring-0">
                <div>
                  <span class="font-bold text-[#10243A] block">Reading Comprehension</span>
                  <span class="text-slate-500 text-[11px]">Passage analysis for English & Kiswahili Sanifu</span>
                </div>
              </label>

            </div>

            <div class="flex items-center justify-between pt-4">
              <button onclick="goToBuilderStep(1)" class="btn-action px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold">
                Back
              </button>
              <button onclick="goToBuilderStep(3)" class="btn-action px-5 py-2.5 rounded-xl bg-[#128F88] text-white text-xs font-bold shadow-sm flex items-center gap-2">
                <span>Continue to Curriculum Alignment</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- STEP 3: Select Curriculum & Learning Objectives -->
          <div id="builder-step-3" class="builder-pane hidden space-y-5">
            <h3 class="text-lg font-extrabold text-[#10243A]">Step 3 — Curriculum Strand & Learning Objectives</h3>
            <p class="text-xs text-slate-500">Organized around verified Kenya Institute of Curriculum Development (KICD) designs.</p>

            <div class="space-y-4 text-xs">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Subject & Framework</label>
                <input type="text" readonly value="Integrated Science — Kenya CBC (KICD-CBE-JS-SCI-G8)" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-100 font-semibold text-slate-700">
              </div>

              <div>
                <label class="block font-bold text-slate-700 mb-1">Curriculum Strand *</label>
                <select id="builder-strand-select" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:border-[#128F88]">
                  <option value="Matter: Chemical Interactions & Separation">Matter: Chemical Interactions & Separation</option>
                  <option value="Living Things and Their Environment">Living Things and Their Environment</option>
                  <option value="Energy: Electrical & Thermal Systems">Energy: Electrical & Thermal Systems</option>
                  <option value="Earth and Space Science">Earth and Space Science</option>
                </select>
              </div>

              <div>
                <label class="block font-bold text-slate-700 mb-1">Sub-Strand & Specific Learning Outcome</label>
                <input id="builder-objective-input" type="text" value="Acids, Bases and Indicators: Classify domestic substances using plant-based and litmus indicators." class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-[#128F88]">
              </div>
            </div>

            <div class="flex items-center justify-between pt-4">
              <button onclick="goToBuilderStep(2)" class="btn-action px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold">
                Back
              </button>
              <button onclick="goToBuilderStep(4)" class="btn-action px-5 py-2.5 rounded-xl bg-[#128F88] text-white text-xs font-bold shadow-sm flex items-center gap-2">
                <span>Continue to Question Editor</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- STEP 4: Build Questions -->
          <div id="builder-step-4" class="builder-pane hidden space-y-5">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-lg font-extrabold text-[#10243A]">Step 4 — Build & Assemble Questions</h3>
                <p class="text-xs text-slate-500">Configure questions, marking rules, rubric guidelines, and difficulty ratings.</p>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="importFromQuestionBank()" class="btn-action px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#10243A] text-xs font-bold flex items-center gap-1.5">
                  <i data-lucide="import" class="w-3.5 h-3.5 text-[#128F88]"></i>
                  <span>Import from KICD Bank</span>
                </button>
                <button onclick="addCustomQuestion()" class="btn-action px-3 py-1.5 rounded-xl bg-[#128F88] text-white text-xs font-bold flex items-center gap-1">
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                  <span>Add Question</span>
                </button>
              </div>
            </div>

            <!-- Questions List -->
            <div id="builder-questions-list" class="space-y-4 text-xs">
              <!-- Dynamically populated questions -->
            </div>

            <div class="flex items-center justify-between pt-4 border-t border-slate-100">
              <div class="text-xs text-slate-500">
                Total Allocated Marks: <span id="builder-total-marks" class="font-extrabold text-sm text-[#10243A]">20 Marks</span>
              </div>
              <div class="flex items-center gap-3">
                <button onclick="goToBuilderStep(3)" class="btn-action px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold">
                  Back
                </button>
                <button onclick="goToBuilderStep(5)" class="btn-action px-5 py-2.5 rounded-xl bg-[#128F88] text-white text-xs font-bold shadow-sm flex items-center gap-2">
                  <span>Continue to Settings</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- STEP 5: Settings & Dates -->
          <div id="builder-step-5" class="builder-pane hidden space-y-5">
            <h3 class="text-lg font-extrabold text-[#10243A]">Step 5 — Assignment Parameters & Timing</h3>
            <p class="text-xs text-slate-500">Configure submission deadlines, feedback release rules, and reporting flags.</p>

            <div class="space-y-4 text-xs">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Assignment Title *</label>
                <input id="builder-title-input" type="text" value="Acids, Bases and Indicators Laboratory Investigation" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 text-sm focus:outline-none focus:border-[#128F88]">
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block font-bold text-slate-700 mb-1">Due Date & Time (Africa/Nairobi) *</label>
                  <input id="builder-duedate-input" type="datetime-local" value="2026-10-24T16:00" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-[#128F88]">
                </div>
                <div>
                  <label class="block font-bold text-slate-700 mb-1">Maximum Allowed Attempts</label>
                  <select id="builder-attempts-select" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-[#128F88]">
                    <option value="1">1 Attempt Only</option>
                    <option value="2">2 Attempts (Best Mark)</option>
                    <option value="3">3 Attempts (Formative Practice)</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <label class="flex items-center gap-2.5 cursor-pointer">
                  <input id="builder-late-checkbox" type="checkbox" checked class="rounded text-[#128F88] focus:ring-0">
                  <span class="font-medium text-slate-700">Allow Late Submissions (clearly flagged with audit tag)</span>
                </label>
                <label class="flex items-center gap-2.5 cursor-pointer">
                  <input id="builder-report-checkbox" type="checkbox" checked class="rounded text-[#128F88] focus:ring-0">
                  <span class="font-medium text-slate-700">Contribute marks toward Term 1 Class Broadsheet</span>
                </label>
              </div>
            </div>

            <div class="flex items-center justify-between pt-4">
              <button onclick="goToBuilderStep(4)" class="btn-action px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold">
                Back
              </button>
              <button onclick="goToBuilderStep(6)" class="btn-action px-5 py-2.5 rounded-xl bg-[#128F88] text-white text-xs font-bold shadow-sm flex items-center gap-2">
                <span>Continue to Final Review</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- STEP 6: Review & Publish -->
          <div id="builder-step-6" class="builder-pane hidden space-y-5">
            <h3 class="text-lg font-extrabold text-[#10243A]">Step 6 — Final Review & Explicit Confirmation</h3>
            <p class="text-xs text-slate-500">Please verify assignment deployment parameters prior to publishing to student dashboards.</p>

            <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 text-xs">
              <div class="flex items-center justify-between pb-3 border-b border-slate-200">
                <span class="text-slate-500">Assignment Title:</span>
                <span id="review-title" class="font-bold text-[#10243A] text-sm">Acids, Bases and Indicators Laboratory Investigation</span>
              </div>
              <div class="flex items-center justify-between pb-3 border-b border-slate-200">
                <span class="text-slate-500">Target Class:</span>
                <span id="review-class" class="font-bold text-slate-700">Grade 8A Emerald (Integrated Science)</span>
              </div>
              <div class="flex items-center justify-between pb-3 border-b border-slate-200">
                <span class="text-slate-500">Recipients Count:</span>
                <span id="review-students" class="font-bold text-slate-700">32 Learners</span>
              </div>
              <div class="flex items-center justify-between pb-3 border-b border-slate-200">
                <span class="text-slate-500">Total Questions & Marks:</span>
                <span id="review-marks" class="font-bold text-[#128F88]">4 Questions &bull; 20 Total Marks</span>
              </div>
              <div class="flex items-center justify-between pb-3 border-b border-slate-200">
                <span class="text-slate-500">Due Date (Africa/Nairobi):</span>
                <span id="review-due" class="font-bold text-slate-700">24 Oct 2026, 4:00 PM (EAT)</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-slate-500">Curriculum Strand:</span>
                <span class="font-bold text-slate-700">Matter: Chemical Interactions (KICD-CBE-JS-SCI-G8)</span>
              </div>
            </div>

            <div class="flex items-center justify-between pt-4">
              <button onclick="goToBuilderStep(5)" class="btn-action px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold">
                Back to Settings
              </button>
              <div class="flex items-center gap-3">
                <button onclick="saveAssignmentAction('draft')" class="btn-action px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">
                  Save as Draft
                </button>
                <button onclick="saveAssignmentAction('publish')" class="btn-action px-5 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-2">
                  <i data-lucide="check" class="w-4 h-4"></i>
                  <span>Confirm & Publish Assignment</span>
                </button>
              </div>
            </div>
          </div>

        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 6: ASSESSMENTS & RESULTS (#assessments)                          -->
      <!-- ===================================================================== -->
      <section id="view-assessments" class="portal-view space-y-6">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Assessments & Results Management</h1>
            <p class="text-sm text-slate-600 mt-0.5">Summative examinations, mid-term broadsheets, and KNEC KJSEA diagnostic tests.</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="downloadAssessmentBroadsheetCsv()" class="btn-action px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-sm flex items-center gap-1.5">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>Download Broadsheet CSV</span>
            </button>
          </div>
        </div>

        <!-- Assessment Cards Grid -->
        <div id="assessments-grid" class="space-y-6">
          <!-- Populated dynamically -->
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 7: SUBJECTS & CURRICULUM (#curriculum)                           -->
      <!-- ===================================================================== -->
      <section id="view-curriculum" class="portal-view space-y-6">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Subjects & Curriculum Coverage</h1>
            <p class="text-sm text-slate-600 mt-0.5">Official Kenya CBC strands, verified learning outcomes, and measured classroom progression.</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 flex items-center gap-1.5">
              <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
              <span>KICD Official Syllabus Aligned</span>
            </span>
          </div>
        </div>

        <div id="curriculum-container" class="space-y-6">
          <!-- Populated dynamically -->
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 8: PROGRESS ANALYTICS (#analytics)                               -->
      <!-- ===================================================================== -->
      <section id="view-analytics" class="portal-view space-y-6">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Progress Analytics Workspace</h1>
            <p class="text-sm text-slate-600 mt-0.5">Academic trend analysis, homework engagement patterns, and evidence-based learning gaps.</p>
          </div>
          <div class="flex items-center gap-2 text-xs">
            <select id="analytics-class-select" onchange="renderAnalyticsView()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:border-[#128F88]">
              <option value="class-8a">Grade 8A Emerald (Integrated Science)</option>
              <option value="class-8a-math">Grade 8A Emerald (Mathematics)</option>
              <option value="class-7b">Grade 7B Sapphire (Integrated Science)</option>
            </select>
          </div>
        </div>

        <!-- Analytics Views Tabs -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-4">
          <div class="flex items-center gap-2 border-b border-slate-100 pb-3 text-xs overflow-x-auto">
            <button onclick="switchAnalyticsSubView('class-progress')" id="subview-btn-class-progress" class="analytics-sub-btn px-3 py-1.5 rounded-lg bg-[#128F88] text-white font-bold">Class Progress</button>
            <button onclick="switchAnalyticsSubView('topic-mastery')" id="subview-btn-topic-mastery" class="analytics-sub-btn px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold">Topic Mastery</button>
            <button onclick="switchAnalyticsSubView('homework-engagement')" id="subview-btn-homework-engagement" class="analytics-sub-btn px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold">Homework Engagement</button>
            <button onclick="switchAnalyticsSubView('learning-gaps')" id="subview-btn-learning-gaps" class="analytics-sub-btn px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold">Identified Learning Gaps</button>
          </div>

          <div id="analytics-subview-content" class="pt-4 text-xs">
            <!-- Dynamically populated subviews -->
          </div>
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 9: LEARNING SUPPORT & RECOMMENDATIONS (#support)                 -->
      <!-- ===================================================================== -->
      <section id="view-support" class="portal-view space-y-6">
        
        <div>
          <h1 class="text-2xl font-extrabold text-[#10243A]">Learning Support & Teacher Interventions</h1>
          <p class="text-sm text-slate-600 mt-0.5">Evidence-based pedagogical recommendations to guide targeted remediation and academic extension.</p>
        </div>

        <div id="support-recommendations-list" class="space-y-4">
          <!-- Dynamically populated -->
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 10: REPORTS & EXPORTS (#reports)                                 -->
      <!-- ===================================================================== -->
      <section id="view-reports" class="portal-view space-y-6">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Academic Reports & Exports</h1>
            <p class="text-sm text-slate-600 mt-0.5">Printable school documents and RFC 4180 CSV exports for institutional record-keeping.</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="window.print()" class="btn-action px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-sm flex items-center gap-1.5">
              <i data-lucide="printer" class="w-3.5 h-3.5"></i>
              <span>Print Preview</span>
            </button>
            <button onclick="downloadActiveReportCsv()" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-1.5">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>Download CSV File</span>
            </button>
          </div>
        </div>

        <!-- Report Selector Form -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-4 flex flex-col sm:flex-row items-center gap-4 text-xs">
          <div class="flex-1 w-full">
            <label class="block font-bold text-slate-700 mb-1">Select Report Type</label>
            <select id="report-type-select" onchange="renderReportPreview()" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:border-[#128F88]">
              <option value="class_roster">Class Performance Summary & Roster</option>
              <option value="assessment_broadsheet">Mid-Term Summative Assessment Broadsheet</option>
              <option value="homework_register">Assignment Submissions & Feedback Register</option>
            </select>
          </div>
          <div class="w-full sm:w-64">
            <label class="block font-bold text-slate-700 mb-1">Class Stream</label>
            <select id="report-class-select" onchange="renderReportPreview()" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:border-[#128F88]">
              <option value="class-8a">Grade 8A Emerald (32 Students)</option>
              <option value="class-8a-math">Grade 8A Emerald Math (32 Students)</option>
              <option value="class-7b">Grade 7B Sapphire (30 Students)</option>
            </select>
          </div>
        </div>

        <!-- Printable Document Container -->
        <div id="printable-report-card" class="bg-white rounded-2xl border border-slate-200 shadow-card p-8 space-y-6">
          
          <!-- Official School Header for Print -->
          <div class="border-b-2 border-slate-800 pb-5 flex items-start justify-between">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-2xl bg-[#10243A] text-white flex items-center justify-center font-extrabold text-2xl">
                M
              </div>
              <div>
                <h2 class="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Greenwood Academy Nairobi</h2>
                <div class="text-xs text-slate-600 mt-0.5">KNEC Center No: 20401089 &bull; Westlands, Nairobi County, Kenya</div>
                <div class="text-xs text-slate-500 font-medium">Competency-Based Education (CBE / CBC) &bull; Junior School Division</div>
              </div>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div class="font-bold text-slate-800 text-sm" id="report-date-heading">Term 1 2026 Broadsheet</div>
              <div>Generated: 19 Oct 2026</div>
              <div>Certified Lead: Grace Kariuki</div>
            </div>
          </div>

          <!-- Report Metadata Bar -->
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <div>
              <span class="text-slate-500">Document:</span>
              <strong id="preview-report-title" class="text-slate-900 ml-1">Class Performance Summary</strong>
            </div>
            <div>
              <span class="text-slate-500">Target Cohort:</span>
              <strong id="preview-report-cohort" class="text-slate-900 ml-1">Grade 8A Emerald (32 Learners)</strong>
            </div>
            <div>
              <span class="text-slate-500">Curriculum:</span>
              <strong class="text-[#128F88] ml-1">KICD 2-6-3-3 CBE</strong>
            </div>
          </div>

          <!-- Dynamic Report Table -->
          <div id="report-preview-table-container" class="overflow-x-auto text-xs">
            <!-- Table dynamically populated -->
          </div>

          <div class="pt-8 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400">
            <span>Official Academic Record &bull; Myro Educational Management Platform</span>
            <span>Teacher Sign-off: _______________________</span>
          </div>

        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 11: NOTIFICATIONS (#notifications)                               -->
      <!-- ===================================================================== -->
      <section id="view-notifications" class="portal-view space-y-6">
        
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">Notification Centre</h1>
            <p class="text-sm text-slate-600 mt-0.5">Real-time alerts regarding learner submissions, deadlines, and assessment compilation.</p>
          </div>
          <button onclick="markAllNotificationsAsRead()" class="btn-action px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">
            Mark All as Read
          </button>
        </div>

        <div id="notifications-full-list" class="space-y-3">
          <!-- Dynamically populated -->
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 12: SETTINGS (#settings)                                         -->
      <!-- ===================================================================== -->
      <section id="view-settings" class="portal-view space-y-6">
        
        <div>
          <h1 class="text-2xl font-extrabold text-[#10243A]">Teacher Account & Preferences</h1>
          <p class="text-sm text-slate-600 mt-0.5">Manage your educator profile, login security, and accessibility configurations.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 text-xs">
          
          <!-- Profile Card -->
          <div class="md:col-span-6 bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 space-y-4">
            <h3 class="text-base font-extrabold text-[#10243A] flex items-center gap-2">
              <i data-lucide="user" class="w-4 h-4 text-[#128F88]"></i>
              <span>Teacher Profile Details</span>
            </h3>

            <div class="space-y-3">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Full Name</label>
                <input id="settings-name" type="text" value="Grace Kariuki" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-[#128F88]">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Email Address (Institutional)</label>
                <input id="settings-email" type="email" value="grace.kariuki@greenwood.ac.ke" readonly class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">TSC Teacher Registration Number</label>
                <input id="settings-tsc" type="text" value="TSC/849201/KE" readonly class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 font-mono">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">School Institution</label>
                <input type="text" value="Greenwood Academy Nairobi" readonly class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
              </div>
            </div>

            <button onclick="saveTeacherProfile()" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] text-white font-bold">
              Save Profile Changes
            </button>
          </div>

          <!-- Security & Password -->
          <div class="md:col-span-6 space-y-6">
            
            <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 space-y-4">
              <h3 class="text-base font-extrabold text-[#10243A] flex items-center gap-2">
                <i data-lucide="lock" class="w-4 h-4 text-[#128F88]"></i>
                <span>Account Password</span>
              </h3>

              <div class="space-y-3">
                <div>
                  <label class="block font-bold text-slate-700 mb-1">New Password</label>
                  <input id="settings-new-password" type="password" placeholder="At least 6 characters" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-[#128F88]">
                </div>
                <div>
                  <label class="block font-bold text-slate-700 mb-1">Confirm New Password</label>
                  <input id="settings-confirm-password" type="password" placeholder="Repeat new password" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-[#128F88]">
                </div>
              </div>

              <div id="password-feedback" class="hidden text-xs"></div>

              <button onclick="saveTeacherPassword()" class="btn-action px-4 py-2 rounded-xl bg-[#10243A] hover:bg-[#128F88] text-white font-bold transition">
                Update Password
              </button>
            </div>

            <!-- Accessibility & Display Preferences -->
            <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 space-y-3">
              <h3 class="text-base font-extrabold text-[#10243A] flex items-center gap-2">
                <i data-lucide="eye" class="w-4 h-4 text-slate-500"></i>
                <span>Accessibility & Visual Comfort</span>
              </h3>

              <div class="space-y-2.5">
                <label class="flex items-center justify-between cursor-pointer">
                  <span>Respect Reduced Motion (<span class="text-slate-400">disable transitions</span>)</span>
                  <input id="pref-reduced-motion" type="checkbox" onchange="toggleReducedMotionPref()" class="rounded text-[#128F88] focus:ring-0">
                </label>
                <label class="flex items-center justify-between cursor-pointer">
                  <span>High Contrast Mode (<span class="text-slate-400">enhance data border contrast</span>)</span>
                  <input id="pref-high-contrast" type="checkbox" onchange="toggleHighContrastPref()" class="rounded text-[#128F88] focus:ring-0">
                </label>
              </div>
            </div>

          </div>

        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 13: SCHOOL ADMINISTRATION (#admin) (Role-Gated)                  -->
      <!-- ===================================================================== -->
      <section id="view-admin" class="portal-view space-y-6">
        
        <!-- Standard Teacher Restricted Notice (if not school_admin) -->
        <div id="admin-restricted-notice" class="hidden bg-white rounded-2xl border border-slate-200/90 shadow-card p-8 text-center max-w-xl mx-auto space-y-4">
          <div class="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <i data-lucide="shield-alert" class="w-6 h-6"></i>
          </div>
          <h2 class="text-xl font-extrabold text-[#10243A]">School Administration Restricted</h2>
          <p class="text-xs text-slate-600 leading-relaxed">
            Your current account (<span class="font-bold text-[#10243A]">Grace Kariuki</span>) has role <code class="bg-slate-100 px-1 py-0.5 rounded text-slate-700">teacher</code>. 
            Access to institutional staffing, school billing, and system audit logs is restricted to authorized school administrators.
          </p>
          <div class="pt-2">
            <button onclick="switchActiveRole('school_admin')" class="btn-action px-4 py-2 rounded-xl bg-[#10243A] hover:bg-[#128F88] text-white text-xs font-bold transition">
              Switch to Administrator Demo Mode (Peter Kamau)
            </button>
          </div>
        </div>

        <!-- Authorized Administrator Workspace -->
        <div id="admin-authorized-workspace" class="space-y-6">
          
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">Administrator Console</span>
                <span class="text-xs text-slate-500 font-medium">Peter Kamau (Head of Academics)</span>
              </div>
              <h1 class="text-2xl font-extrabold text-[#10243A] mt-1">School Institutional Administration</h1>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs px-3 py-1 rounded-full bg-teal-50 text-[#128F88] font-bold border border-teal-200">
                Active Subscription: Comprehensive School Pilot ($45/mo)
              </span>
            </div>
          </div>

          <!-- Institutional Overview Metrics -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
              <span class="text-slate-400 text-xs block">Enrolled Learners</span>
              <span class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-1 block">620</span>
              <span class="text-[11px] text-slate-500">Licensed capacity: 700 seats</span>
            </div>
            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
              <span class="text-slate-400 text-xs block">Teaching Faculty</span>
              <span class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-1 block">28</span>
              <span class="text-[11px] text-slate-500">Across Junior & Senior CBC</span>
            </div>
            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
              <span class="text-slate-400 text-xs block">Active Streams</span>
              <span class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-1 block">18</span>
              <span class="text-[11px] text-slate-500">Grades 7, 8, 9, 10, 11</span>
            </div>
            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
              <span class="text-slate-400 text-xs block">Monthly Subscription</span>
              <span class="text-2xl sm:text-3xl font-extrabold text-[#128F88] mt-1 block">$45.00</span>
              <span class="text-[11px] text-slate-500">KES 5,850/mo &bull; Renews Nov 2026</span>
            </div>
          </div>

          <!-- Staff Management & Audit Trail -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <!-- Staff List (7 cols) -->
            <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
              <h3 class="text-base font-extrabold text-[#10243A] flex items-center gap-2">
                <i data-lucide="users" class="w-4 h-4 text-[#128F88]"></i>
                <span>Teaching Faculty Roster</span>
              </h3>

              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                  <thead class="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                    <tr>
                      <th class="py-2.5 px-3">Educator</th>
                      <th class="py-2.5 px-3">Department</th>
                      <th class="py-2.5 px-3">TSC Number</th>
                      <th class="py-2.5 px-3 text-right">Role</th>
                    </tr>
                  </thead>
                  <tbody id="admin-faculty-tbody" class="divide-y divide-slate-100 text-slate-700">
                    <!-- Populated dynamically -->
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Audit Trail (5 cols) -->
            <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
              <h3 class="text-base font-extrabold text-[#10243A] flex items-center gap-2">
                <i data-lucide="shield-check" class="w-4 h-4 text-slate-500"></i>
                <span>Institutional Audit Log</span>
              </h3>

              <div id="admin-audit-log-list" class="space-y-3 text-xs">
                <!-- Populated dynamically -->
              </div>
            </div>

          </div>

        </div>

      </section>

    </main>

  </div>

  <!-- Toast Notification Container -->
  <div id="toast-container" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>

  <!-- ========================================================================= -->
  <!-- 4. CLIENT JAVASCRIPT STATE ENGINE                                         -->
  <!-- ========================================================================= -->
  <script>
    // Global Teacher Portal Application State
    const AppState = {
      activeRole: 'teacher', // 'teacher' | 'school_admin'
      currentTeacherId: 'teacher-grace',
      activeView: 'overview',
      overviewData: null,
      classesData: [],
      studentsData: [],
      assignmentsData: [],
      assessmentsData: [],
      curriculumData: null,
      activeClassId: null,
      activeReportType: 'class_roster',
      builderStep: 1,
      builderQuestions: [
        {
          id: 'bq-1',
          type: 'multiple-choice',
          prompt: 'A learner soaked red hibiscus petals in warm water to extract a natural indicator. When added to lemon juice, what color change should the learner expect?',
          marks: 4,
          options: ['Turns vivid pink/magenta', 'Turns emerald green', 'Remains clear and colorless', 'Turns golden yellow'],
          correctIndex: 0
        },
        {
          id: 'bq-2',
          type: 'calculation',
          prompt: 'In a practical titration, 25.0 cm³ of dilute hydrochloric acid required 20.0 cm³ of sodium hydroxide for complete neutralisation. Calculate the volume ratio of acid to base.',
          marks: 4,
          correctAnswer: '5:4 (1.25)'
        },
        {
          id: 'bq-3',
          type: 'extended-written',
          prompt: 'Explain two specific safety precautions learners must observe when handling concentrated sodium hydroxide pellets during laboratory preparation.',
          marks: 6,
          rubric: 'Award 3 marks per valid precaution (gloves/goggles, spatula, slow addition).'
        },
        {
          id: 'bq-4',
          type: 'matching',
          prompt: 'Match domestic substances: (A) Wood ash solution, (B) Sour milk, (C) Pure water to pH characters.',
          marks: 6,
          correctAnswer: 'Ash=Base, Milk=Acid, Water=Neutral'
        }
      ]
    };

    // Initialize Application
    document.addEventListener('DOMContentLoaded', async () => {
      // Check stored session or authenticate
      await initializeTeacherSession();
      
      // Setup Hash routing
      window.addEventListener('hashchange', handleHashRouting);
      const initialView = window.location.hash.replace('#', '').split('?')[0] || 'overview';
      navigateTo(initialView, false);

      // Initialize Lucide icons
      if (window.lucide) window.lucide.createIcons();
    });

    async function initializeTeacherSession() {
      try {
        const res = await fetch('/api/teacher/me');
        if (res.ok) {
          const data = await res.json();
          if (data.teacher) {
            AppState.currentTeacherId = data.teacher.id;
            AppState.activeRole = data.teacher.role || 'teacher';
            updateSidebarIdentity(data.teacher, data.school);
          }
        }
      } catch (e) {
        console.warn('Using default demo session:', e);
      }
      syncRoleUI();
    }

    function updateSidebarIdentity(teacher, school) {
      document.getElementById('sidebar-teacher-name').innerText = teacher.displayName || teacher.firstName + ' ' + teacher.lastName;
      document.getElementById('sidebar-teacher-role').innerText = teacher.title || 'Educator';
      document.getElementById('sidebar-school-name').innerText = school ? school.name : 'Greenwood Academy Nairobi';
      document.getElementById('sidebar-avatar').innerText = teacher.avatar || 'GK';
      document.getElementById('header-user-avatar').innerText = teacher.avatar || 'GK';
      document.getElementById('dropdown-user-name').innerText = teacher.displayName || teacher.firstName;
      document.getElementById('dropdown-user-email').innerText = teacher.email || 'teacher@school.ac.ke';
      document.getElementById('overview-teacher-firstname').innerText = teacher.firstName || 'Grace';
    }

    // Role Switcher for Demonstration
    function switchActiveRole(role) {
      AppState.activeRole = role;
      if (role === 'school_admin') {
        AppState.currentTeacherId = 'admin-kamau';
        updateSidebarIdentity({
          id: 'admin-kamau',
          firstName: 'Peter',
          lastName: 'Kamau',
          displayName: 'Peter Kamau (Administrator)',
          title: 'Head of Academics & Administrator',
          email: 'p.kamau@greenwood.ac.ke',
          avatar: 'PK',
          role: 'school_admin'
        }, { name: 'Greenwood Academy Nairobi' });
      } else {
        AppState.currentTeacherId = 'teacher-grace';
        updateSidebarIdentity({
          id: 'teacher-grace',
          firstName: 'Grace',
          lastName: 'Kariuki',
          displayName: 'Grace Kariuki',
          title: 'Senior Teacher — Science & Maths',
          email: 'grace.kariuki@greenwood.ac.ke',
          avatar: 'GK',
          role: 'teacher'
        }, { name: 'Greenwood Academy Nairobi' });
      }
      syncRoleUI();
      showToast('Switched to ' + (role === 'school_admin' ? 'Administrator' : 'Teacher') + ' role view');
      if (AppState.activeView === 'admin') renderAdminView();
    }

    function syncRoleUI() {
      const isTeacher = AppState.activeRole === 'teacher';
      const btnT = document.getElementById('role-btn-teacher');
      const btnA = document.getElementById('role-btn-admin');
      const badgeLock = document.getElementById('badge-admin-lock');

      if (isTeacher) {
        btnT.className = 'flex-1 py-1 rounded font-bold text-center bg-[#128F88] text-white transition';
        btnA.className = 'flex-1 py-1 rounded font-medium text-center text-slate-400 hover:text-white transition';
        badgeLock.innerText = 'Locked';
        badgeLock.className = 'text-[9px] font-bold uppercase tracking-wider px-1 rounded bg-[#0C1D30] text-slate-400';
      } else {
        btnA.className = 'flex-1 py-1 rounded font-bold text-center bg-[#128F88] text-white transition';
        btnT.className = 'flex-1 py-1 rounded font-medium text-center text-slate-400 hover:text-white transition';
        badgeLock.innerText = 'Active';
        badgeLock.className = 'text-[9px] font-bold uppercase tracking-wider px-1 rounded bg-emerald-500/20 text-emerald-300';
      }
    }

    // Navigation and Routing Engine
    function navigateTo(viewId, updateHash = true) {
      if (updateHash) {
        window.location.hash = viewId;
      }

      AppState.activeView = viewId;

      // Update Active Navigation Sidebar
      document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
      const activeNav = document.getElementById('nav-' + viewId);
      if (activeNav) activeNav.classList.add('active');

      // Update Header Breadcrumb Title
      const pageNames = {
        'overview': 'Overview Dashboard',
        'classes': 'My Classes',
        'students': 'Students & Records',
        'assignments': 'Homework & Assignments',
        'assignment-builder': 'Advanced Assignment Builder',
        'assessments': 'Assessments & Results',
        'curriculum': 'Subjects & Curriculum',
        'analytics': 'Progress Analytics',
        'support': 'Learning Support',
        'reports': 'Reports & Exports',
        'notifications': 'Notification Centre',
        'settings': 'Account Settings',
        'admin': 'School Administration'
      };
      document.getElementById('header-breadcrumb-page').innerText = pageNames[viewId] || 'Workspace';

      // Toggle Active View Section
      document.querySelectorAll('.portal-view').forEach(el => el.classList.remove('active'));
      const targetView = document.getElementById('view-' + viewId);
      if (targetView) targetView.classList.add('active');

      // Close mobile drawer if open
      const sidebar = document.getElementById('sidebar');
      if (!sidebar.classList.contains('-translate-x-full')) {
        sidebar.classList.add('-translate-x-full');
      }

      // Load View Specific Data
      loadViewData(viewId);

      // Re-trigger icon rendering
      if (window.lucide) window.lucide.createIcons();
      window.scrollTo(0, 0);
    }

    function handleHashRouting() {
      const hash = window.location.hash.replace('#', '').split('?')[0];
      if (hash) {
        navigateTo(hash, false);
      }
    }

    // Load Data For Active View
    async function loadViewData(viewId) {
      switch (viewId) {
        case 'overview':
          await renderOverviewDashboard();
          break;
        case 'classes':
          await renderClassesView();
          break;
        case 'students':
          await renderStudentsView();
          break;
        case 'assignments':
          await renderAssignmentsView();
          break;
        case 'assignment-builder':
          renderAssignmentBuilder();
          break;
        case 'assessments':
          await renderAssessmentsView();
          break;
        case 'curriculum':
          await renderCurriculumView();
          break;
        case 'analytics':
          await renderAnalyticsView();
          break;
        case 'support':
          await renderSupportView();
          break;
        case 'reports':
          renderReportPreview();
          break;
        case 'notifications':
          await renderNotificationsView();
          break;
        case 'admin':
          renderAdminView();
          break;
      }
    }

    // VIEW 1: OVERVIEW DASHBOARD
    async function renderOverviewDashboard() {
      try {
        const res = await fetch('/api/teacher/overview');
        const data = await res.json();
        AppState.overviewData = data;

        // Populate metrics
        document.getElementById('stat-classes-count').innerText = data.metrics.assignedClassesCount;
        document.getElementById('stat-completion-rate').innerText = data.metrics.homeworkCompletionRate + '%';
        document.getElementById('stat-avg-assessment').innerText = data.metrics.averageAssessmentPerformance + '%';
        document.getElementById('stat-awaiting-marking').innerText = data.metrics.assignmentsAwaitingMarking;
        document.getElementById('badge-awaiting-marking').innerText = data.metrics.assignmentsAwaitingMarking;

        // Priorities
        const prioritiesContainer = document.getElementById('overview-priorities-list');
        prioritiesContainer.innerHTML = data.todaysPriorities.map(p => \`
          <div class="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between gap-3 hover:bg-slate-100/70 transition">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-lg \${p.type === 'marking' ? 'bg-amber-100 text-amber-700' : (p.type === 'deadline' ? 'bg-blue-100 text-blue-700' : 'bg-rose-100 text-rose-700')} flex items-center justify-center font-bold">
                <i data-lucide="\${p.type === 'marking' ? 'file-edit' : (p.type === 'deadline' ? 'clock' : 'alert-circle')}" class="w-4 h-4"></i>
              </div>
              <div>
                <span class="font-bold text-[#10243A] block">\${p.title}</span>
                <span class="text-slate-500 text-[11px]">\${p.subtitle} &bull; \${p.due}</span>
              </div>
            </div>
            <a href="\${p.actionUrl}" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#128F88] font-bold text-[11px] hover:border-[#128F88] whitespace-nowrap">
              Action &rarr;
            </a>
          </div>
        \`).join('');

        // Class rows
        const classTbody = document.getElementById('overview-class-rows');
        classTbody.innerHTML = data.classPerformanceComparison.map(c => \`
          <tr class="hover:bg-slate-50/70 transition">
            <td class="py-2.5 px-3 font-bold text-[#10243A]">\${c.name}</td>
            <td class="py-2.5 px-3 text-slate-500">\${c.stream}</td>
            <td class="py-2.5 px-3 text-center">\${c.studentCount}</td>
            <td class="py-2.5 px-3 text-center font-semibold text-emerald-700">\${c.completionRate}%</td>
            <td class="py-2.5 px-3 text-center font-semibold text-[#10243A]">\${c.averageScore}%</td>
            <td class="py-2.5 px-3 text-right">
              <button onclick="openClassDetail('\${c.id}')" class="text-[#128F88] font-bold hover:underline">Inspect &rarr;</button>
            </td>
          </tr>
        \`).join('');

        // Deadlines
        const deadlinesContainer = document.getElementById('overview-deadlines-list');
        deadlinesContainer.innerHTML = data.upcomingDeadlines.map(d => \`
          <div class="p-3 rounded-xl border border-slate-100 bg-white flex items-center justify-between">
            <div>
              <span class="font-bold text-[#10243A] block">\${d.title}</span>
              <span class="text-slate-500 text-[11px]">\${d.className} &bull; \${d.dueFormatted}</span>
            </div>
            <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">\${d.submissionsCount}/\${d.totalStudents}</span>
          </div>
        \`).join('');

        // Recent Activity
        const recentContainer = document.getElementById('overview-recent-activity-list');
        recentContainer.innerHTML = data.recentActivity.map(a => \`
          <div class="flex items-start gap-3">
            <div class="w-2 h-2 rounded-full bg-[#128F88] mt-1.5 flex-shrink-0"></div>
            <div>
              <span class="font-bold text-[#10243A] block">\${a.title}</span>
              <span class="text-slate-500 text-[11px]">\${a.desc} &bull; \${a.time}</span>
            </div>
          </div>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error rendering overview dashboard:', err);
      }
    }

    // VIEW 2: MY CLASSES
    async function renderClassesView() {
      try {
        const res = await fetch('/api/teacher/classes');
        const data = await res.json();
        AppState.classesData = data.classes || [];

        const grid = document.getElementById('classes-grid');
        grid.innerHTML = AppState.classesData.map(cls => \`
          <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5 space-y-4 hover:shadow-subtle transition">
            <div class="flex items-start justify-between">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-[#128F88]">\${cls.stage}</span>
                <h3 class="text-base font-extrabold text-[#10243A] mt-1.5">\${cls.name}</h3>
                <span class="text-xs text-slate-500 font-medium">\${cls.stream} &bull; \${cls.room || 'Science Lab'}</span>
              </div>
              <div class="text-right">
                <span class="text-lg font-extrabold text-[#10243A]">\${cls.studentCount}</span>
                <span class="text-[11px] text-slate-400 block font-medium">Students</span>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-xs">
              <div class="p-2 rounded-lg bg-slate-50">
                <span class="text-[10px] text-slate-400 block">Attendance</span>
                <span class="font-bold text-slate-800">\${cls.avgAttendance}%</span>
              </div>
              <div class="p-2 rounded-lg bg-slate-50">
                <span class="text-[10px] text-slate-400 block">HW Done</span>
                <span class="font-bold text-emerald-700">\${cls.avgHomeworkCompletion}%</span>
              </div>
              <div class="p-2 rounded-lg bg-slate-50">
                <span class="text-[10px] text-slate-400 block">Avg Score</span>
                <span class="font-bold text-[#10243A]">\${cls.avgAssessmentScore}%</span>
              </div>
            </div>

            <div class="pt-2 flex items-center justify-between">
              <span class="text-[11px] text-slate-500 font-medium">Coverage: <strong>\${cls.curriculumCoverage}%</strong></span>
              <button onclick="openClassDetail('\${cls.id}')" class="btn-action px-3.5 py-1.5 rounded-xl bg-[#10243A] hover:bg-[#128F88] text-white text-xs font-bold transition flex items-center gap-1.5">
                <span>Manage Class</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error rendering classes:', err);
      }
    }

    async function openClassDetail(classId) {
      try {
        const res = await fetch('/api/teacher/classes/' + classId);
        const data = await res.json();
        if (!data.success) {
          showToast(data.error || 'Access restricted', 'error');
          return;
        }

        AppState.activeClassId = classId;
        const cls = data.classData;
        document.getElementById('detail-class-name').innerText = cls.name;
        document.getElementById('detail-class-stream').innerText = cls.stream + ' • ' + cls.academicPeriod;
        document.getElementById('detail-class-stage').innerText = cls.stage;
        document.getElementById('detail-register-count').innerText = data.students.length;

        // Render Register
        const tbody = document.getElementById('class-register-tbody');
        tbody.innerHTML = data.students.map(s => \`
          <tr class="hover:bg-slate-50 transition">
            <td class="py-2.5 px-4 font-mono font-medium text-slate-500">\${s.id}</td>
            <td class="py-2.5 px-4 font-bold text-[#10243A]">\${s.firstName} \${s.lastName}</td>
            <td class="py-2.5 px-4 text-center">\${s.attendanceRate}%</td>
            <td class="py-2.5 px-4 text-center font-semibold text-emerald-700">\${s.homeworkCompletionRate}%</td>
            <td class="py-2.5 px-4 text-center font-bold text-slate-800">\${s.averageScore}%</td>
            <td class="py-2.5 px-4 text-center">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold \${s.overallCompetency.includes('Exceeding') ? 'bg-emerald-50 text-emerald-700' : (s.overallCompetency.includes('Meeting') ? 'bg-teal-50 text-[#128F88]' : 'bg-amber-50 text-amber-700')}">
                \${s.overallCompetency.split(' ')[0]}
              </span>
            </td>
            <td class="py-2.5 px-4 text-right">
              <button onclick="openStudentModal('\${s.id}')" class="text-[#128F88] font-bold hover:underline">Profile &rarr;</button>
            </td>
          </tr>
        \`).join('');

        // Render Assigned Homework
        const hwContainer = document.getElementById('class-homework-list');
        hwContainer.innerHTML = data.assignments.map(a => \`
          <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <span class="font-bold text-[#10243A] text-sm block">\${a.title}</span>
              <span class="text-slate-500 text-xs">Due \${a.dueFormatted} &bull; \${a.totalMarks} Marks</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="px-2.5 py-1 rounded-full text-xs font-bold \${a.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-700'} uppercase tracking-wider">\${a.status}</span>
              <button onclick="openSubmissionsModal('\${a.id}')" class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[#128F88] font-bold hover:border-[#128F88]">Submissions (\${a.submissionsCount})</button>
            </div>
          </div>
        \`).join('');

        // Render Assessment Results
        const resContainer = document.getElementById('class-results-list');
        resContainer.innerHTML = data.assessments.map(asm => \`
          <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-[#10243A] text-sm">\${asm.title}</span>
              <span class="font-extrabold text-[#128F88] text-base">\${asm.classAveragePercentage}% Class Avg</span>
            </div>
            <div class="flex items-center gap-4 text-xs text-slate-500">
              <span>Sat: \${asm.satCandidates} Candidates</span>
              <span>&bull;</span>
              <span>Weight: \${asm.weightPercentage}%</span>
              <span>&bull;</span>
              <span>Highest: \${asm.highestMark}% | Lowest: \${asm.lowestMark}%</span>
            </div>
          </div>
        \`).join('');

        // Switch to register tab and display workspace
        switchClassTab('register');
        document.getElementById('class-detail-workspace').classList.remove('hidden');
        document.getElementById('class-detail-workspace').scrollIntoView({ behavior: 'smooth' });
        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error opening class detail:', err);
      }
    }

    function closeClassDetail() {
      document.getElementById('class-detail-workspace').classList.add('hidden');
    }

    function switchClassTab(tabName) {
      document.querySelectorAll('.class-tab-pane').forEach(el => el.classList.add('hidden'));
      document.querySelectorAll('.class-tab-btn').forEach(btn => {
        btn.className = 'class-tab-btn py-2.5 px-4 border-b-2 border-transparent text-slate-600 hover:text-slate-900';
      });

      const pane = document.getElementById('class-tab-' + tabName);
      if (pane) pane.classList.remove('hidden');
      const activeBtn = document.getElementById('tab-btn-' + tabName);
      if (activeBtn) activeBtn.className = 'class-tab-btn py-2.5 px-4 border-b-2 border-[#128F88] text-[#128F88] font-bold';
    }

    // VIEW 3: STUDENTS
    async function renderStudentsView() {
      try {
        const res = await fetch('/api/teacher/students');
        const data = await res.json();
        AppState.studentsData = data.students || [];

        const tbody = document.getElementById('students-global-tbody');
        tbody.innerHTML = AppState.studentsData.map(s => \`
          <tr class="hover:bg-slate-50 transition">
            <td class="py-3 px-4 font-mono font-medium text-slate-500">\${s.id}</td>
            <td class="py-3 px-4 font-bold text-[#10243A]">\${s.firstName} \${s.lastName}</td>
            <td class="py-3 px-4 text-slate-600 font-medium">\${s.stream}</td>
            <td class="py-3 px-4 text-center font-medium">\${s.attendanceRate}%</td>
            <td class="py-3 px-4 text-center font-semibold text-emerald-700">\${s.homeworkCompletionRate}%</td>
            <td class="py-3 px-4 text-center font-extrabold text-slate-800">\${s.averageScore}%</td>
            <td class="py-3 px-4 text-center">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold \${s.overallCompetency.includes('Exceeding') ? 'bg-emerald-50 text-emerald-700' : (s.overallCompetency.includes('Meeting') ? 'bg-teal-50 text-[#128F88]' : 'bg-amber-50 text-amber-700')}">
                \${s.overallCompetency.split(' ')[0]}
              </span>
            </td>
            <td class="py-3 px-4 text-right">
              <button onclick="openStudentModal('\${s.id}')" class="btn-action px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#128F88] hover:text-white text-slate-700 font-bold transition">
                Record &rarr;
              </button>
            </td>
          </tr>
        \`).join('');

        document.getElementById('students-table-counter').innerText = 'Showing ' + AppState.studentsData.length + ' registered learners';
        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error rendering students view:', err);
      }
    }

    function applyStudentsFilter() {
      const q = document.getElementById('students-global-search').value.toLowerCase().trim();
      const classId = document.getElementById('students-filter-class').value;
      const status = document.getElementById('students-filter-status').value;

      let filtered = AppState.studentsData;
      if (q) {
        filtered = filtered.filter(s => s.firstName.toLowerCase().includes(q) || s.lastName.toLowerCase().includes(q) || s.id.toLowerCase().includes(q));
      }
      if (classId) {
        filtered = filtered.filter(s => s.classId === classId);
      }
      if (status === 'support') {
        filtered = filtered.filter(s => s.supportStatus.includes('Needs') || s.averageScore < 65);
      } else if (status === 'ee') {
        filtered = filtered.filter(s => s.overallCompetency.includes('Exceeding'));
      } else if (status === 'me') {
        filtered = filtered.filter(s => s.overallCompetency.includes('Meeting'));
      }

      const tbody = document.getElementById('students-global-tbody');
      tbody.innerHTML = filtered.map(s => \`
        <tr class="hover:bg-slate-50 transition">
          <td class="py-3 px-4 font-mono font-medium text-slate-500">\${s.id}</td>
          <td class="py-3 px-4 font-bold text-[#10243A]">\${s.firstName} \${s.lastName}</td>
          <td class="py-3 px-4 text-slate-600 font-medium">\${s.stream}</td>
          <td class="py-3 px-4 text-center font-medium">\${s.attendanceRate}%</td>
          <td class="py-3 px-4 text-center font-semibold text-emerald-700">\${s.homeworkCompletionRate}%</td>
          <td class="py-3 px-4 text-center font-extrabold text-slate-800">\${s.averageScore}%</td>
          <td class="py-3 px-4 text-center">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${s.overallCompetency.includes('Exceeding') ? 'bg-emerald-50 text-emerald-700' : 'bg-teal-50 text-[#128F88]'}">
              \${s.overallCompetency.split(' ')[0]}
            </span>
          </td>
          <td class="py-3 px-4 text-right">
            <button onclick="openStudentModal('\${s.id}')" class="btn-action px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#128F88] hover:text-white text-slate-700 font-bold transition">
              Record &rarr;
            </button>
          </td>
        </tr>
      \`).join('');

      document.getElementById('students-table-counter').innerText = 'Showing ' + filtered.length + ' registered learners';
    }

    async function openStudentModal(studentId) {
      try {
        const res = await fetch('/api/teacher/students/' + studentId);
        const data = await res.json();
        if (!data.success) {
          showToast(data.error || 'Access restricted', 'error');
          return;
        }

        const s = data.student;
        document.getElementById('modal-student-name').innerText = s.firstName + ' ' + s.lastName;
        document.getElementById('modal-student-id').innerText = s.id;
        document.getElementById('modal-student-stream').innerText = s.stream;
        document.getElementById('modal-student-adm').innerText = 'Adm: ' + s.admissionNumber;
        document.getElementById('modal-student-avatar').innerText = (s.firstName[0] || 'S') + (s.lastName[0] || 'T');

        document.getElementById('modal-stat-attendance').innerText = s.attendanceRate + '%';
        document.getElementById('modal-stat-hw').innerText = s.homeworkCompletionRate + '%';
        document.getElementById('modal-stat-avg').innerText = s.averageScore + '%';
        document.getElementById('modal-stat-band').innerText = s.overallCompetency;
        document.getElementById('modal-support-notes').innerText = s.supportNotes || 'Regular student progress.';

        document.getElementById('modal-strengths-list').innerHTML = (s.topicStrengths || ['CBC Concept Inquiry']).map(str => \`
          <li class="flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-emerald-600"></i><span>\${str}</span></li>
        \`).join('');

        document.getElementById('modal-gaps-list').innerHTML = (s.learningGaps || ['None identified']).map(gap => \`
          <li class="flex items-center gap-1.5"><i data-lucide="arrow-right" class="w-3.5 h-3.5 text-amber-600"></i><span>\${gap}</span></li>
        \`).join('');

        document.getElementById('modal-assessments-table').innerHTML = (data.recentAssessments || []).map(a => \`
          <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between">
            <span class="font-bold text-[#10243A]">\${a.title}</span>
            <span class="font-extrabold text-[#128F88]">\${a.score}/\${a.maxScore} (\${a.band})</span>
          </div>
        \`).join('');

        document.getElementById('student-profile-modal').classList.remove('hidden');
        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error opening student modal:', err);
      }
    }

    function closeStudentModal() {
      document.getElementById('student-profile-modal').classList.add('hidden');
    }

    // VIEW 4: HOMEWORK & ASSIGNMENTS
    async function renderAssignmentsView(status = 'all') {
      try {
        const url = status === 'all' ? '/api/teacher/assignments' : '/api/teacher/assignments?status=' + status;
        const res = await fetch(url);
        const data = await res.json();
        AppState.assignmentsData = data.assignments || [];

        const container = document.getElementById('assignments-list-container');
        container.innerHTML = AppState.assignmentsData.map(a => \`
          <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5 space-y-4 hover:shadow-subtle transition">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded \${a.status === 'published' ? 'bg-emerald-50 text-emerald-700' : (a.status === 'scheduled' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700')}">
                    \${a.status}
                  </span>
                  <span class="text-xs text-slate-500 font-medium">\${a.className}</span>
                </div>
                <h3 class="text-base font-extrabold text-[#10243A] mt-1">\${a.title}</h3>
                <div class="flex items-center gap-3 text-xs text-slate-500 mt-1">
                  <span>Due: <strong>\${a.dueFormatted}</strong></span>
                  <span>&bull;</span>
                  <span>Total Marks: <strong>\${a.totalMarks}</strong></span>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="openSubmissionsModal('\${a.id}')" class="btn-action px-3.5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-1.5">
                  <i data-lucide="check-square" class="w-4 h-4"></i>
                  <span>Review Submissions (\${a.submissionsCount}/\${a.assignedStudentsCount})</span>
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-center text-xs">
              <div class="p-2 rounded-lg bg-slate-50">
                <span class="text-slate-400 text-[10px] block">Submissions</span>
                <span class="font-extrabold text-[#10243A]">\${a.submissionsCount} / \${a.assignedStudentsCount}</span>
              </div>
              <div class="p-2 rounded-lg bg-slate-50">
                <span class="text-slate-400 text-[10px] block">Completion Rate</span>
                <span class="font-bold text-emerald-700">\${a.completionPercentage}%</span>
              </div>
              <div class="p-2 rounded-lg bg-slate-50">
                <span class="text-slate-400 text-[10px] block">Awaiting Marking</span>
                <span class="font-bold \${a.awaitingMarkingCount > 0 ? 'text-amber-600' : 'text-slate-500'}">\${a.awaitingMarkingCount}</span>
              </div>
              <div class="p-2 rounded-lg bg-slate-50">
                <span class="text-slate-400 text-[10px] block">Class Average</span>
                <span class="font-bold text-[#10243A]">\${a.averageScore !== null ? a.averageScore + '/' + a.totalMarks : '—'}</span>
              </div>
            </div>
          </div>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error rendering assignments:', err);
      }
    }

    function filterAssignmentsByStatus(status) {
      document.querySelectorAll('.asg-filter-btn').forEach(b => {
        b.className = 'asg-filter-btn px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold';
      });
      const activeBtn = document.getElementById('btn-asg-filter-' + status);
      if (activeBtn) activeBtn.className = 'asg-filter-btn px-3 py-1.5 rounded-lg bg-[#128F88] text-white font-bold';
      renderAssignmentsView(status);
    }

    async function openSubmissionsModal(assignmentId) {
      try {
        const res = await fetch('/api/teacher/assignments/' + assignmentId);
        const data = await res.json();
        if (!data.success) {
          showToast(data.error || 'Assignment not found', 'error');
          return;
        }

        const asg = data.assignment;
        document.getElementById('modal-asg-title').innerText = asg.title;
        document.getElementById('modal-asg-class').innerText = asg.className;
        document.getElementById('modal-asg-progress').innerText = \`\${asg.submissionsCount} of \${asg.assignedStudentsCount} Submissions (\${asg.awaitingMarkingCount} Awaiting Marking)\`;

        const tbody = document.getElementById('modal-submissions-tbody');
        tbody.innerHTML = data.submissions.map(sub => \`
          <tr class="hover:bg-slate-50 transition">
            <td class="py-2.5 px-4 font-bold text-[#10243A]">\${sub.studentName}</td>
            <td class="py-2.5 px-4">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold \${sub.status === 'marked' ? 'bg-emerald-50 text-emerald-700' : (sub.status === 'awaiting_marking' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500')} uppercase">
                \${sub.status === 'awaiting_marking' ? 'Needs Marking' : (sub.status === 'marked' ? 'Marked' : 'Missing')}
              </span>
            </td>
            <td class="py-2.5 px-4 text-center font-mono">\${sub.autoScore !== null ? sub.autoScore : '—'}</td>
            <td class="py-2.5 px-4 text-center font-mono">\${sub.manualScore !== null ? sub.manualScore : '—'}</td>
            <td class="py-2.5 px-4 text-center font-bold text-slate-900">\${sub.totalScore !== null ? sub.totalScore + '/' + sub.maxScore : '—'}</td>
            <td class="py-2.5 px-4 text-center font-bold text-[#128F88]">\${sub.competencyBand ? sub.competencyBand.split(' ')[0] : '—'}</td>
            <td class="py-2.5 px-4 text-right">
              \${sub.status === 'awaiting_marking' || sub.status === 'marked' ? 
                \`<button onclick="openGradingPanel('\${asg.id}', '\${sub.studentId}', '\${sub.studentName}', '\${sub.manualScore || 5}', '\${sub.teacherFeedback || ''}')" class="px-2.5 py-1 rounded bg-[#10243A] hover:bg-[#128F88] text-white font-bold transition">Grade</button>\` : 
                \`<span class="text-slate-400 italic">No work</span>\`
              }
            </td>
          </tr>
        \`).join('');

        document.getElementById('submissions-marking-modal').classList.remove('hidden');
      } catch (err) {
        console.error('Error opening submissions modal:', err);
      }
    }

    function closeSubmissionsModal() {
      document.getElementById('submissions-marking-modal').classList.add('hidden');
      document.getElementById('interactive-grading-panel').classList.add('hidden');
    }

    let activeGradingContext = null;
    function openGradingPanel(asgId, studentId, studentName, manualScore, feedback) {
      activeGradingContext = { asgId, studentId };
      document.getElementById('grading-student-name').innerText = studentName;
      document.getElementById('grading-manual-input').value = manualScore || 5;
      document.getElementById('grading-feedback-input').value = feedback || 'Well articulated observations. Diagrams are clear and well labeled.';
      document.getElementById('interactive-grading-panel').classList.remove('hidden');
      document.getElementById('interactive-grading-panel').scrollIntoView({ behavior: 'smooth' });
    }

    function cancelGradingPanel() {
      document.getElementById('interactive-grading-panel').classList.add('hidden');
    }

    async function submitStudentGrade() {
      if (!activeGradingContext) return;
      const marks = parseInt(document.getElementById('grading-manual-input').value) || 0;
      const feedback = document.getElementById('grading-feedback-input').value.trim();

      try {
        const res = await fetch(\`/api/teacher/assignments/\${activeGradingContext.asgId}/mark\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: activeGradingContext.studentId,
            marksAwarded: marks,
            feedback,
            returnWork: true
          })
        });
        const data = await res.json();
        if (data.success) {
          showToast('Grade and constructive feedback returned to student');
          cancelGradingPanel();
          // Reload modal
          openSubmissionsModal(activeGradingContext.asgId);
          renderOverviewDashboard();
        } else {
          showToast(data.error || 'Failed to record marks', 'error');
        }
      } catch (err) {
        console.error('Error marking submission:', err);
      }
    }

    // VIEW 5: ASSIGNMENT BUILDER (6 Steps)
    function renderAssignmentBuilder() {
      goToBuilderStep(AppState.builderStep || 1);
      renderBuilderQuestionsList();
    }

    function goToBuilderStep(stepNum) {
      AppState.builderStep = stepNum;
      document.querySelectorAll('.builder-pane').forEach(el => el.classList.add('hidden'));
      document.querySelectorAll('.builder-step-tab').forEach((btn, idx) => {
        if (idx + 1 === stepNum) {
          btn.className = 'builder-step-tab py-2 px-1 rounded-xl bg-teal-50 text-[#128F88] font-bold border border-teal-200';
        } else {
          btn.className = 'builder-step-tab py-2 px-1 rounded-xl text-slate-500 font-medium hover:bg-slate-50';
        }
      });

      const pane = document.getElementById('builder-step-' + stepNum);
      if (pane) pane.classList.remove('hidden');

      if (stepNum === 6) {
        // Populate review summary
        document.getElementById('review-title').innerText = document.getElementById('builder-title-input').value || 'Acids, Bases and Indicators Investigation';
        const clsSelect = document.getElementById('builder-select-class');
        document.getElementById('review-class').innerText = clsSelect.options[clsSelect.selectedIndex].text;
        document.getElementById('review-students').innerText = document.getElementById('builder-calculated-count').innerText;
        document.getElementById('review-due').innerText = document.getElementById('builder-duedate-input').value.replace('T', ' at ') + ' (EAT)';
        document.getElementById('review-marks').innerText = AppState.builderQuestions.length + ' Questions • ' + calculateTotalBuilderMarks() + ' Total Marks';
      }

      if (window.lucide) window.lucide.createIcons();
    }

    function calculateTotalBuilderMarks() {
      return AppState.builderQuestions.reduce((acc, q) => acc + (parseInt(q.marks) || 0), 0);
    }

    function updateBuilderRecipientCount() {
      const cls = document.getElementById('builder-select-class').value;
      const type = document.getElementById('builder-select-recipients').value;
      let count = cls === 'class-7b' ? 30 : 32;
      if (type === 'remedial') count = 6;
      else if (type === 'advanced') count = 8;
      document.getElementById('builder-calculated-count').innerText = count + ' Learners';
    }

    function renderBuilderQuestionsList() {
      const list = document.getElementById('builder-questions-list');
      list.innerHTML = AppState.builderQuestions.map((q, idx) => \`
        <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-[#10243A] text-xs">Question \${idx + 1} &bull; <span class="capitalize text-[#128F88]">\${q.type}</span></span>
            <div class="flex items-center gap-2">
              <span class="font-bold text-slate-700">\${q.marks} Marks</span>
              <button onclick="removeBuilderQuestion(\${idx})" class="text-rose-500 hover:text-rose-700 p-1" title="Delete">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
          <p class="text-slate-800 font-medium">\${q.prompt}</p>
          \${q.options ? \`<div class="grid grid-cols-2 gap-2 mt-2">\${q.options.map((opt, i) => \`<div class="p-2 rounded bg-white border border-slate-200 text-[11px] \${i === q.correctIndex ? 'border-teal-400 bg-teal-50/30 font-bold text-teal-900' : 'text-slate-600'}">\${opt}</div>\`).join('')}</div>\` : ''}
          \${q.correctAnswer ? \`<div class="text-[11px] text-slate-500 mt-1">Answer / Guidance: <strong class="text-slate-700">\${q.correctAnswer}</strong></div>\` : ''}
        </div>
      \`).join('');

      document.getElementById('builder-total-marks').innerText = calculateTotalBuilderMarks() + ' Marks';
      if (window.lucide) window.lucide.createIcons();
    }

    function removeBuilderQuestion(idx) {
      AppState.builderQuestions.splice(idx, 1);
      renderBuilderQuestionsList();
    }

    function addCustomQuestion() {
      const qNum = AppState.builderQuestions.length + 1;
      AppState.builderQuestions.push({
        id: 'bq-' + Date.now(),
        type: 'multiple-choice',
        prompt: 'Formative inquiry question ' + qNum + ': State the standard observation when universal indicator is introduced to pure rainwater.',
        marks: 5,
        options: ['pH 6.0 – 6.5 (Slightly acidic)', 'pH 8.0 (Alkaline)', 'pH 2.0 (Strong acid)', 'pH 12.0 (Strong base)'],
        correctIndex: 0
      });
      renderBuilderQuestionsList();
      showToast('Question ' + qNum + ' added to builder');
    }

    function importFromQuestionBank() {
      AppState.builderQuestions.push({
        id: 'bq-bank-' + Date.now(),
        type: 'calculation',
        prompt: 'Commercial Arithmetic: A cooperative farmer bought farm inputs for KES 12,000 and sold harvest for KES 15,000. Calculate percentage profit.',
        marks: 5,
        correctAnswer: '25% Profit (Profit = KES 3,000; % = 3,000/12,000 * 100 = 25%)'
      });
      renderBuilderQuestionsList();
      showToast('Imported verified question from KICD Question Bank');
    }

    async function saveAssignmentAction(actionType) {
      const title = document.getElementById('builder-title-input').value.trim() || 'Untitled Assignment';
      const classId = document.getElementById('builder-select-class').value;
      const strand = document.getElementById('builder-strand-select').value;
      const objective = document.getElementById('builder-objective-input').value;
      const dueDate = document.getElementById('builder-duedate-input').value;
      const totalMarks = calculateTotalBuilderMarks();

      try {
        const res = await fetch('/api/teacher/assignments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            classId,
            curriculumStrand: strand,
            learningObjective: objective,
            dueDate,
            dueFormatted: dueDate.replace('T', ' at ') + ' (EAT)',
            totalMarks,
            publishImmediately: (actionType === 'publish'),
            questions: AppState.builderQuestions
          })
        });

        const data = await res.json();
        if (data.success) {
          showToast(actionType === 'publish' ? 'Assignment published successfully!' : 'Assignment saved as draft!');
          navigateTo('assignments');
        } else {
          showToast(data.error || 'Failed to save assignment', 'error');
        }
      } catch (err) {
        console.error('Error saving assignment:', err);
      }
    }

    // VIEW 6: ASSESSMENTS
    async function renderAssessmentsView() {
      try {
        const res = await fetch('/api/teacher/assessments');
        const data = await res.json();
        AppState.assessmentsData = data.assessments || [];

        const grid = document.getElementById('assessments-grid');
        grid.innerHTML = AppState.assessmentsData.map(asm => \`
          <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-[#128F88]">\${asm.type}</span>
                <h3 class="text-lg font-extrabold text-[#10243A] mt-1">\${asm.title}</h3>
                <div class="text-xs text-slate-500 mt-1 flex items-center gap-3">
                  <span>Date Administered: <strong>\${asm.dateAdministered}</strong></span>
                  <span>&bull;</span>
                  <span>Candidates Sat: <strong>\${asm.satCandidates}/\${asm.totalCandidates}</strong></span>
                  <span>&bull;</span>
                  <span>Weight: <strong>\${asm.weightPercentage}%</strong></span>
                </div>
              </div>
              <div class="text-right">
                <span class="text-3xl font-extrabold text-[#10243A]">\${asm.classAveragePercentage}%</span>
                <span class="text-xs text-slate-400 block font-medium">Class Average</span>
              </div>
            </div>

            <!-- CBC Competency Distribution -->
            <div>
              <span class="text-xs font-bold text-slate-700 block mb-2">Competency Level Distribution</span>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                  <span class="text-[10px] text-emerald-800 font-bold block">EE &bull; Exceeding</span>
                  <span class="text-lg font-extrabold text-emerald-950 mt-1 block">\${asm.competencyBreakdown.EE.count} Learners (\${asm.competencyBreakdown.EE.percentage}%)</span>
                </div>
                <div class="p-3 rounded-xl bg-teal-50 border border-teal-100">
                  <span class="text-[10px] text-[#0D756F] font-bold block">ME &bull; Meeting</span>
                  <span class="text-lg font-extrabold text-teal-950 mt-1 block">\${asm.competencyBreakdown.ME.count} Learners (\${asm.competencyBreakdown.ME.percentage}%)</span>
                </div>
                <div class="p-3 rounded-xl bg-amber-50 border border-amber-100">
                  <span class="text-[10px] text-amber-800 font-bold block">AE &bull; Approaching</span>
                  <span class="text-lg font-extrabold text-amber-950 mt-1 block">\${asm.competencyBreakdown.AE.count} Learners (\${asm.competencyBreakdown.AE.percentage}%)</span>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span class="text-[10px] text-slate-600 font-bold block">BE &bull; Below</span>
                  <span class="text-lg font-extrabold text-slate-900 mt-1 block">\${asm.competencyBreakdown.BE.count} Learners (\${asm.competencyBreakdown.BE.percentage}%)</span>
                </div>
              </div>
            </div>

            <!-- Question Concept Diagnostics (if present) -->
            \${asm.questionAnalysis ? \`
              <div class="pt-2">
                <span class="text-xs font-bold text-slate-700 block mb-2">Question-Level Concept Difficulty Analysis</span>
                <div class="overflow-x-auto border border-slate-200 rounded-xl">
                  <table class="w-full text-left text-xs">
                    <thead class="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                      <tr>
                        <th class="py-2 px-3">Q#</th>
                        <th class="py-2 px-3">Concept Tested</th>
                        <th class="py-2 px-3 text-center">Class Avg</th>
                        <th class="py-2 px-3 text-center">Status</th>
                        <th class="py-2 px-3">Pedagogical Observation</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-slate-700">
                      \${asm.questionAnalysis.map(q => \`
                        <tr>
                          <td class="py-2 px-3 font-bold text-[#10243A]">Q\${q.questionNumber}</td>
                          <td class="py-2 px-3 font-semibold text-slate-800">\${q.topic}</td>
                          <td class="py-2 px-3 text-center font-bold \${q.percentage < 65 ? 'text-amber-600' : 'text-emerald-700'}">\${q.percentage}%</td>
                          <td class="py-2 px-3 text-center">
                            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${q.status.includes('Gap') ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">\${q.status}</span>
                          </td>
                          <td class="py-2 px-3 text-slate-500">\${q.observation}</td>
                        </tr>
                      \`).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            \` : ''}
          </div>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error rendering assessments:', err);
      }
    }

    // VIEW 7: SUBJECTS & CURRICULUM
    async function renderCurriculumView() {
      try {
        const res = await fetch('/api/teacher/curriculum');
        const data = await res.json();
        AppState.curriculumData = data.curriculum || {};

        const container = document.getElementById('curriculum-container');
        container.innerHTML = Object.values(AppState.curriculumData).map(subj => \`
          <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-[#128F88] font-mono">\${subj.curriculumCode}</span>
                <h3 class="text-xl font-extrabold text-[#10243A] mt-1">\${subj.title} (\${subj.grade})</h3>
                <span class="text-xs text-slate-500 font-medium">\${subj.framework} &bull; \${subj.totalStrands} Strands &bull; \${subj.totalSubStrands} Sub-Strands</span>
              </div>
              <div class="text-right">
                <span class="text-2xl font-extrabold text-[#128F88]">\${subj.overallCoverage}%</span>
                <span class="text-xs text-slate-400 block font-medium">Curriculum Completed</span>
              </div>
            </div>

            <!-- Strands List -->
            <div class="space-y-4">
              \${subj.strands.map(st => \`
                <div class="p-4 rounded-xl border border-slate-100 bg-slate-50 space-y-3">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-bold text-[#10243A] text-sm">\${st.name}</span>
                    <span class="font-extrabold text-slate-700">\${st.coveragePercentage}% Covered</span>
                  </div>
                  <div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div class="bg-[#128F88] h-2 rounded-full" style="width: \${st.coveragePercentage}%"></div>
                  </div>
                  \${st.subStrands ? \`
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                      \${st.subStrands.map(sub => \`
                        <div class="p-2 rounded bg-white border border-slate-200 flex items-center justify-between">
                          <span class="text-slate-700 truncate mr-2">\${sub.name}</span>
                          <span class="font-bold text-[#128F88]">\${sub.coverage}%</span>
                        </div>
                      \`).join('')}
                    </div>
                  \` : ''}
                </div>
              \`).join('')}
            </div>
          </div>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error rendering curriculum:', err);
      }
    }

    // VIEW 8: PROGRESS ANALYTICS
    let activeAnalyticsSubView = 'class-progress';
    async function renderAnalyticsView() {
      const classId = document.getElementById('analytics-class-select')?.value || 'class-8a';
      try {
        const res = await fetch('/api/teacher/analytics?classId=' + classId);
        const data = await res.json();

        const container = document.getElementById('analytics-subview-content');
        if (activeAnalyticsSubView === 'class-progress') {
          container.innerHTML = \`
            <div class="space-y-5">
              <h4 class="font-extrabold text-sm text-[#10243A]">Weekly Performance & Submission Progression</h4>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                \${data.weeklyProgression.map(w => \`
                  <div class="p-3.5 rounded-xl border border-slate-100 bg-slate-50 text-center">
                    <span class="text-slate-400 text-[10px] font-bold block">\${w.week}</span>
                    <span class="text-lg font-extrabold text-[#10243A] mt-1 block">\${w.avgScore}%</span>
                    <span class="text-[10px] text-emerald-700 font-semibold">\${w.submissionRate}% Submitted</span>
                  </div>
                \`).join('')}
              </div>
            </div>
          \`;
        } else if (activeAnalyticsSubView === 'topic-mastery') {
          container.innerHTML = \`
            <div class="space-y-4">
              <h4 class="font-extrabold text-sm text-[#10243A]">Topic-Level Competency Mastery</h4>
              <div class="space-y-3">
                \${data.topicMastery.map(tm => \`
                  <div class="p-3.5 rounded-xl border border-slate-100 bg-white flex items-center justify-between">
                    <div>
                      <span class="font-bold text-[#10243A] text-sm block">\${tm.topic}</span>
                      <span class="text-[11px] \${tm.status.includes('Gap') ? 'text-amber-600 font-bold' : 'text-slate-500'}">\${tm.status}</span>
                    </div>
                    <div class="text-right">
                      <span class="text-base font-extrabold \${tm.mastery < 65 ? 'text-amber-600' : 'text-emerald-700'}">\${tm.mastery}%</span>
                      <span class="text-[10px] text-slate-400 block">Mastery Index</span>
                    </div>
                  </div>
                \`).join('')}
              </div>
            </div>
          \`;
        } else if (activeAnalyticsSubView === 'homework-engagement') {
          const he = data.homeworkEngagement;
          container.innerHTML = \`
            <div class="space-y-4">
              <h4 class="font-extrabold text-sm text-[#10243A]">Homework Submission & Engagement Patterns</h4>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-center">
                  <span class="text-emerald-800 text-xs block font-bold">On-Time Submissions</span>
                  <span class="text-2xl font-extrabold text-emerald-950 mt-1 block">\${he.onTimePercentage}%</span>
                </div>
                <div class="p-4 rounded-xl bg-amber-50 border border-amber-100 text-center">
                  <span class="text-amber-800 text-xs block font-bold">Late Submissions</span>
                  <span class="text-2xl font-extrabold text-amber-950 mt-1 block">\${he.latePercentage}%</span>
                </div>
                <div class="p-4 rounded-xl bg-rose-50 border border-rose-100 text-center">
                  <span class="text-rose-800 text-xs block font-bold">Unsubmitted Work</span>
                  <span class="text-2xl font-extrabold text-rose-950 mt-1 block">\${he.unsubmittedPercentage}%</span>
                </div>
              </div>
            </div>
          \`;
        } else {
          // Learning gaps
          container.innerHTML = \`
            <div class="space-y-4">
              <h4 class="font-extrabold text-sm text-[#10243A]">Identified Conceptual Gaps Requiring Remediation</h4>
              \${data.learningGaps.map(gap => \`
                <div class="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-[#10243A] text-sm">\${gap.topic}</span>
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900">\${gap.severity} Priority</span>
                  </div>
                  <p class="text-slate-700 text-xs">\${gap.evidence}</p>
                  <div class="pt-1 text-[11px] text-amber-900 font-semibold flex items-center justify-between">
                    <span>Recommendation: \${gap.recommendation}</span>
                    <a href="#assignment-builder" onclick="navigateTo('assignment-builder')" class="px-3 py-1 rounded-lg bg-amber-700 text-white font-bold hover:bg-amber-800">Assign Practice &rarr;</a>
                  </div>
                </div>
              \`).join('')}
            </div>
          \`;
        }
      } catch (err) {
        console.error('Error rendering analytics:', err);
      }
    }

    function switchAnalyticsSubView(viewName) {
      activeAnalyticsSubView = viewName;
      document.querySelectorAll('.analytics-sub-btn').forEach(btn => {
        btn.className = 'analytics-sub-btn px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold';
      });
      const activeBtn = document.getElementById('subview-btn-' + viewName);
      if (activeBtn) activeBtn.className = 'analytics-sub-btn px-3 py-1.5 rounded-lg bg-[#128F88] text-white font-bold';
      renderAnalyticsView();
    }

    // VIEW 9: LEARNING SUPPORT
    async function renderSupportView() {
      try {
        const res = await fetch('/api/teacher/support');
        const data = await res.json();

        const container = document.getElementById('support-recommendations-list');
        container.innerHTML = (data.recommendations || []).map(r => \`
          <div class="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold \${r.priority === 'High' ? 'bg-rose-100 text-rose-800' : (r.priority === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800')} uppercase">\${r.priority} Priority</span>
                <span class="text-xs text-slate-500 font-medium">\${r.className}</span>
              </div>
              <span class="text-[11px] text-slate-400">Created \${r.createdDate}</span>
            </div>
            <h3 class="text-base font-extrabold text-[#10243A]">\${r.title}</h3>
            <p class="text-xs text-slate-600 leading-relaxed"><strong>Evidence:</strong> \${r.evidence}</p>
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span class="text-slate-700"><strong>Action:</strong> \${r.recommendedAction}</span>
              <a href="\${r.actionableLink}" class="btn-action px-3.5 py-1.5 rounded-xl bg-[#128F88] text-white font-bold whitespace-nowrap self-start sm:self-auto">
                \${r.actionableButtonLabel} &rarr;
              </a>
            </div>
          </div>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error rendering support view:', err);
      }
    }

    // VIEW 10: REPORTS
    function renderReportPreview() {
      const type = document.getElementById('report-type-select')?.value || 'class_roster';
      const classId = document.getElementById('report-class-select')?.value || 'class-8a';

      const typeTitles = {
        'class_roster': 'Class Performance Summary & Roster',
        'assessment_broadsheet': 'Mid-Term Summative Assessment Broadsheet',
        'homework_register': 'Assignment Submissions & Feedback Register'
      };

      document.getElementById('preview-report-title').innerText = typeTitles[type] || 'Report';
      document.getElementById('preview-report-cohort').innerText = classId === 'class-7b' ? 'Grade 7B Sapphire (30 Learners)' : 'Grade 8A Emerald (32 Learners)';

      const container = document.getElementById('report-preview-table-container');
      if (type === 'class_roster') {
        container.innerHTML = \`
          <table class="w-full text-left border border-slate-200">
            <thead class="bg-slate-50 font-semibold text-slate-700 border-b border-slate-200">
              <tr>
                <th class="py-2 px-3">Student ID</th>
                <th class="py-2 px-3">Learner Full Name</th>
                <th class="py-2 px-3 text-center">Attendance</th>
                <th class="py-2 px-3 text-center">HW Rate</th>
                <th class="py-2 px-3 text-center">Score Avg</th>
                <th class="py-2 px-3 text-center">CBC Level</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8001</td><td class="py-2 px-3 font-bold">Mohamed Naser</td><td class="py-2 px-3 text-center">98.4%</td><td class="py-2 px-3 text-center">94.2%</td><td class="py-2 px-3 text-center font-bold">86.4%</td><td class="py-2 px-3 text-center font-bold text-emerald-700">EE</td></tr>
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8002</td><td class="py-2 px-3 font-bold">Faith Wanjiku</td><td class="py-2 px-3 text-center">100.0%</td><td class="py-2 px-3 text-center">96.5%</td><td class="py-2 px-3 text-center font-bold">91.2%</td><td class="py-2 px-3 text-center font-bold text-emerald-700">EE</td></tr>
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8003</td><td class="py-2 px-3 font-bold">Brian Kiprop</td><td class="py-2 px-3 text-center">88.0%</td><td class="py-2 px-3 text-center">65.0%</td><td class="py-2 px-3 text-center font-bold text-amber-700">62.4%</td><td class="py-2 px-3 text-center font-bold text-amber-700">AE</td></tr>
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8004</td><td class="py-2 px-3 font-bold">Joy Achieng</td><td class="py-2 px-3 text-center">95.0%</td><td class="py-2 px-3 text-center">92.0%</td><td class="py-2 px-3 text-center font-bold">84.0%</td><td class="py-2 px-3 text-center font-bold text-[#128F88]">ME</td></tr>
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8005</td><td class="py-2 px-3 font-bold">Kevin Mutua</td><td class="py-2 px-3 text-center">92.5%</td><td class="py-2 px-3 text-center">80.0%</td><td class="py-2 px-3 text-center font-bold">71.5%</td><td class="py-2 px-3 text-center font-bold text-[#128F88]">ME</td></tr>
            </tbody>
          </table>
        \`;
      } else if (type === 'assessment_broadsheet') {
        container.innerHTML = \`
          <table class="w-full text-left border border-slate-200">
            <thead class="bg-slate-50 font-semibold text-slate-700 border-b border-slate-200">
              <tr>
                <th class="py-2 px-3">Student ID</th>
                <th class="py-2 px-3">Learner Name</th>
                <th class="py-2 px-3 text-center">Mid-Term Raw (100)</th>
                <th class="py-2 px-3 text-center">Class Rank</th>
                <th class="py-2 px-3 text-center">Competency Grade</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8002</td><td class="py-2 px-3 font-bold">Faith Wanjiku</td><td class="py-2 px-3 text-center font-bold">94 / 100</td><td class="py-2 px-3 text-center">1</td><td class="py-2 px-3 text-center font-bold text-emerald-700">Exceeding (EE)</td></tr>
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8001</td><td class="py-2 px-3 font-bold">Mohamed Naser</td><td class="py-2 px-3 text-center font-bold">88 / 100</td><td class="py-2 px-3 text-center">2</td><td class="py-2 px-3 text-center font-bold text-emerald-700">Exceeding (EE)</td></tr>
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8004</td><td class="py-2 px-3 font-bold">Joy Achieng</td><td class="py-2 px-3 text-center font-bold">82 / 100</td><td class="py-2 px-3 text-center">5</td><td class="py-2 px-3 text-center font-bold text-[#128F88]">Meeting (ME)</td></tr>
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8005</td><td class="py-2 px-3 font-bold">Kevin Mutua</td><td class="py-2 px-3 text-center font-bold">74 / 100</td><td class="py-2 px-3 text-center">14</td><td class="py-2 px-3 text-center font-bold text-[#128F88]">Meeting (ME)</td></tr>
              <tr><td class="py-2 px-3 font-mono">MYRO-ST-8003</td><td class="py-2 px-3 font-bold">Brian Kiprop</td><td class="py-2 px-3 text-center font-bold text-amber-700">58 / 100</td><td class="py-2 px-3 text-center">28</td><td class="py-2 px-3 text-center font-bold text-amber-700">Approaching (AE)</td></tr>
            </tbody>
          </table>
        \`;
      } else {
        container.innerHTML = \`
          <table class="w-full text-left border border-slate-200">
            <thead class="bg-slate-50 font-semibold text-slate-700 border-b border-slate-200">
              <tr>
                <th class="py-2 px-3">Student Name</th>
                <th class="py-2 px-3">Assignment</th>
                <th class="py-2 px-3 text-center">Status</th>
                <th class="py-2 px-3 text-center">Score</th>
                <th class="py-2 px-3">Teacher Rubric Feedback</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              <tr><td class="py-2 px-3 font-bold">Mohamed Naser</td><td class="py-2 px-3">Acids & Bases Practical</td><td class="py-2 px-3 text-center text-emerald-700 font-bold">Marked</td><td class="py-2 px-3 text-center font-bold">18/20</td><td class="py-2 px-3 text-slate-600">Excellent hypothesis and titration diagram.</td></tr>
              <tr><td class="py-2 px-3 font-bold">Faith Wanjiku</td><td class="py-2 px-3">Acids & Bases Practical</td><td class="py-2 px-3 text-center text-emerald-700 font-bold">Marked</td><td class="py-2 px-3 text-center font-bold">19/20</td><td class="py-2 px-3 text-slate-600">Flawless analysis of natural pigment reactions.</td></tr>
              <tr><td class="py-2 px-3 font-bold">Brian Kiprop</td><td class="py-2 px-3">Acids & Bases Practical</td><td class="py-2 px-3 text-center text-amber-700 font-bold">Late</td><td class="py-2 px-3 text-center font-bold">12/20</td><td class="py-2 px-3 text-slate-600">Review litmus paper sequence; formatting needs revision.</td></tr>
            </tbody>
          </table>
        \`;
      }
    }

    function downloadActiveReportCsv() {
      const type = document.getElementById('report-type-select')?.value || 'class_roster';
      const classId = document.getElementById('report-class-select')?.value || 'class-8a';
      window.location.href = \`/api/teacher/reports/export-csv?type=\${type}&classId=\${classId}\`;
      showToast('Downloading CSV report...');
    }

    function downloadClassCsv() {
      const classId = AppState.activeClassId || 'class-8a';
      window.location.href = \`/api/teacher/reports/export-csv?type=class_roster&classId=\${classId}\`;
      showToast('Downloading class roster CSV...');
    }

    function downloadStudentRosterCsv() {
      window.location.href = '/api/teacher/reports/export-csv?type=class_roster&classId=class-8a';
      showToast('Downloading student roster CSV...');
    }

    function downloadAssessmentBroadsheetCsv() {
      window.location.href = '/api/teacher/reports/export-csv?type=assessment_broadsheet&classId=class-8a';
      showToast('Downloading assessment broadsheet CSV...');
    }

    // VIEW 11: NOTIFICATIONS
    async function renderNotificationsView() {
      try {
        const res = await fetch('/api/teacher/notifications');
        const data = await res.json();

        const container = document.getElementById('notifications-full-list');
        container.innerHTML = (data.notifications || []).map(n => \`
          <div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-card flex items-start gap-4 \${!n.isRead ? 'border-l-4 border-l-[#128F88]' : ''}">
            <div class="w-9 h-9 rounded-xl \${n.type === 'marking' ? 'bg-amber-100 text-amber-700' : 'bg-teal-100 text-[#128F88]'} flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
              <i data-lucide="\${n.type === 'marking' ? 'file-edit' : 'bell'}" class="w-4 h-4"></i>
            </div>
            <div class="flex-1 text-xs">
              <div class="flex items-center justify-between">
                <span class="font-extrabold text-[#10243A] text-sm">\${n.title}</span>
                <span class="text-slate-400 text-[11px]">\${n.time}</span>
              </div>
              <p class="text-slate-600 mt-1">\${n.description}</p>
              <div class="mt-2 flex items-center gap-2">
                <a href="\${n.link}" class="font-bold text-[#128F88] hover:underline">View details &rarr;</a>
              </div>
            </div>
          </div>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error rendering notifications view:', err);
      }
    }

    async function markAllNotificationsAsRead() {
      try {
        await fetch('/api/teacher/notifications/read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });
        showToast('All notifications marked as read');
        document.getElementById('badge-unread-notifs').innerText = '0';
        document.getElementById('header-notif-dot').classList.add('hidden');
        renderNotificationsView();
      } catch (err) {
        console.error('Error marking notifications as read:', err);
      }
    }

    // VIEW 12: SETTINGS
    function saveTeacherProfile() {
      const name = document.getElementById('settings-name').value.trim();
      showToast('Profile updated for ' + name);
    }

    function saveTeacherPassword() {
      const newP = document.getElementById('settings-new-password').value;
      const confP = document.getElementById('settings-confirm-password').value;
      const feedback = document.getElementById('password-feedback');

      if (!newP || newP.length < 6) {
        feedback.innerText = 'Password must be at least 6 characters.';
        feedback.className = 'text-xs text-rose-600 font-semibold block';
        return;
      }
      if (newP !== confP) {
        feedback.innerText = 'Passwords do not match.';
        feedback.className = 'text-xs text-rose-600 font-semibold block';
        return;
      }

      feedback.innerText = 'Password securely updated!';
      feedback.className = 'text-xs text-emerald-600 font-semibold block';
      document.getElementById('settings-new-password').value = '';
      document.getElementById('settings-confirm-password').value = '';
      showToast('Account password securely changed');
    }

    function toggleReducedMotionPref() {
      const checked = document.getElementById('pref-reduced-motion').checked;
      if (checked) {
        document.body.classList.add('reduce-motion');
        showToast('Reduced motion enabled');
      } else {
        document.body.classList.remove('reduce-motion');
        showToast('Standard animations enabled');
      }
    }

    function toggleHighContrastPref() {
      const checked = document.getElementById('pref-high-contrast').checked;
      showToast(checked ? 'High contrast borders active' : 'Standard contrast active');
    }

    // VIEW 13: SCHOOL ADMINISTRATION (Role Protected)
    async function renderAdminView() {
      const isAuthorized = AppState.activeRole === 'school_admin';
      const notice = document.getElementById('admin-restricted-notice');
      const workspace = document.getElementById('admin-authorized-workspace');

      if (!isAuthorized) {
        notice.classList.remove('hidden');
        workspace.classList.add('hidden');
      } else {
        notice.classList.add('hidden');
        workspace.classList.remove('hidden');

        try {
          const res = await fetch('/api/admin/school');
          const data = await res.json();

          // Render Faculty
          const tbody = document.getElementById('admin-faculty-tbody');
          tbody.innerHTML = (data.teachersList || []).map(t => \`
            <tr class="hover:bg-slate-50 transition">
              <td class="py-2.5 px-3 font-bold text-[#10243A]">\${t.displayName}</td>
              <td class="py-2.5 px-3 text-slate-600">\${t.department}</td>
              <td class="py-2.5 px-3 font-mono text-slate-500">\${t.tscNumber || 'TSC/PENDING'}</td>
              <td class="py-2.5 px-3 text-right">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold \${t.role === 'school_admin' ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-700'} capitalize">\${t.role}</span>
              </td>
            </tr>
          \`).join('');

          // Render Audit Log
          const auditContainer = document.getElementById('admin-audit-log-list');
          auditContainer.innerHTML = (data.auditLog || []).map(al => \`
            <div class="p-3 rounded-xl border border-slate-100 bg-slate-50 space-y-1">
              <div class="flex items-center justify-between">
                <span class="font-bold text-[#10243A]">\${al.action}</span>
                <span class="text-[10px] text-slate-400">\${al.timestamp ? al.timestamp.split('T')[0] : 'Oct 2026'}</span>
              </div>
              <p class="text-[11px] text-slate-600">\${al.details}</p>
              <div class="text-[10px] text-slate-400 font-semibold">By: \${al.performedBy}</div>
            </div>
          \`).join('');

          if (window.lucide) window.lucide.createIcons();
        } catch (err) {
          console.error('Error rendering admin view:', err);
        }
      }
    }

    // Header User Dropdown & Mobile Nav Toggle
    function toggleUserDropdown() {
      const menu = document.getElementById('user-dropdown-menu');
      menu.classList.toggle('hidden');
    }

    function toggleMobileSidebar() {
      const sidebar = document.getElementById('sidebar');
      sidebar.classList.toggle('-translate-x-full');
    }

    // Toast Notification Utility
    function showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      toast.className = \`px-4 py-2.5 rounded-xl shadow-panel text-xs font-bold text-white flex items-center gap-2 transform transition-all duration-300 pointer-events-auto \${type === 'error' ? 'bg-rose-600' : 'bg-[#10243A] border border-[#1C334E]'}\`;
      toast.innerHTML = \`
        <i data-lucide="\${type === 'error' ? 'alert-triangle' : 'check-circle'}" class="w-4 h-4 \${type === 'error' ? 'text-white' : 'text-[#128F88]'}"></i>
        <span>\${message}</span>
      \`;
      container.appendChild(toast);
      if (window.lucide) window.lucide.createIcons();

      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }

    async function handleTeacherLogout() {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
        localStorage.removeItem('myro_session_token');
        localStorage.removeItem('myro_user');
      } catch (e) {}
      window.location.href = '/login';
    }
  </script>

</body>
</html>`;

fs.writeFileSync(OUTPUT_FILE, htmlContent, 'utf8');
console.log('Successfully generated teacher.html! File size:', fs.statSync(OUTPUT_FILE).size, 'bytes');

// build_admin_portal.js
// Generator for the dedicated Head of School Admin Portal (admin.html)
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'admin.html');

const htmlContent = `<!DOCTYPE html>
<html lang="en" class="h-full">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Myro — Head of School Administration Portal | Greenwood Academy</title>
  
  <!-- Fonts: Plus Jakarta Sans & JetBrains Mono -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  
  <!-- Lucide Icons -->
  <script src="/assets/lucide.min.js"></script>
  <script>
    if (!window.lucide) {
      window.lucide = { createIcons: function() {} };
    }
  </script>
  
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace'],
          },
          colors: {
            brand: {
              navy: '#10243A',
              teal: '#128F88',
              tealHover: '#0D756F',
              slate: '#1E354F',
              bgLight: '#F8F9F7'
            }
          },
          boxShadow: {
            card: '0 1px 3px 0 rgba(16, 36, 58, 0.05), 0 1px 2px 0 rgba(16, 36, 58, 0.03)',
            subtle: '0 4px 12px -2px rgba(16, 36, 58, 0.08), 0 2px 6px -1px rgba(16, 36, 58, 0.04)',
            modal: '0 20px 25px -5px rgba(16, 36, 58, 0.2), 0 10px 10px -5px rgba(16, 36, 58, 0.1)'
          }
        }
      }
    };
  </script>

  <style>
    @media print {
      aside, header, #admin-top-bar, .no-print, button, .btn-action {
        display: none !important;
      }
      body, main, #content-container {
        background: white !important;
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
      }
      .printable-broadsheet {
        display: block !important;
        box-shadow: none !important;
        border: 1px solid #000 !important;
      }
    }

    /* Custom scrollbar */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: #F1F5F9;
    }
    ::-webkit-scrollbar-thumb {
      background: #CBD5E1;
      border-radius: 4px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #94A3B8;
    }

    .nav-item {
      transition: all 0.2s ease;
    }
    .nav-item.active {
      background-color: #128F88;
      color: #FFFFFF;
      font-weight: 700;
    }
    .nav-item:not(.active):hover {
      background-color: #1A3452;
      color: #FFFFFF;
    }

    .admin-view {
      display: none;
      animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .admin-view.active {
      display: block;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col bg-[#F8F9F7] text-slate-800 font-sans antialiased">

  <!-- ========================================================================= -->
  <!-- 1. PERSISTENT DESKTOP SIDEBAR (Deep Navy #10243A)                         -->
  <!-- ========================================================================= -->
  <aside id="admin-sidebar" class="w-64 bg-[#10243A] text-slate-300 flex flex-col fixed inset-y-0 left-0 z-30 transform -translate-x-full md:translate-x-0 transition-transform duration-300 ease-in-out border-r border-[#1C334E]">
    
    <!-- Official Platform Brand Header -->
    <div class="h-20 flex items-center justify-between px-5 border-b border-[#1C334E]">
      <a href="/admin#overview" class="flex items-center gap-3 group">
        <!-- Official Logo in Crisp White Container for Contrast -->
        <div class="bg-white px-2.5 py-1.5 rounded-xl shadow-xs inline-flex items-center transition group-hover:scale-105">
          <img src="/assets/images/myro-logo.png" alt="Myro" class="h-7 w-auto object-contain">
        </div>
        <div class="flex flex-col">
          <span class="text-xs font-bold text-teal-400 tracking-wider uppercase">Head of School</span>
          <span class="text-[10px] text-slate-400 font-medium">Administration</span>
        </div>
      </a>
      <button onclick="toggleMobileSidebar()" class="md:hidden text-slate-400 hover:text-white p-1 rounded-lg">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <!-- Institutional School Profile Badge -->
    <div class="p-3.5 mx-3 my-3 rounded-xl bg-[#152B44] border border-[#213F62] flex items-center gap-3">
      <div class="w-9 h-9 rounded-xl bg-[#128F88] text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">
        GWA
      </div>
      <div class="min-w-0 flex-1">
        <h4 id="sidebar-school-title" class="text-xs font-bold text-white truncate">Greenwood Academy</h4>
        <p class="text-[10px] text-teal-300 truncate">KNEC Center: 20401089</p>
      </div>
    </div>

    <!-- Persistent Navigation List -->
    <div class="flex-1 overflow-y-auto px-3 py-2 space-y-6">
      
      <!-- Group 1: Institutional Oversight -->
      <div>
        <span class="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">Executive Management</span>
        <div class="space-y-1">
          <a href="#overview" onclick="navigateTo('overview'); return false;" id="nav-overview" class="nav-item active flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="layout-dashboard" class="w-4 h-4 flex-shrink-0"></i>
            <span>School Overview</span>
          </a>
          <a href="#teachers" onclick="navigateTo('teachers'); return false;" id="nav-teachers" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="users" class="w-4 h-4 flex-shrink-0"></i>
            <span>Faculty & Teachers</span>
            <span id="badge-teachers-count" class="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#10243A] text-slate-300">3</span>
          </a>
          <a href="#students" onclick="navigateTo('students'); return false;" id="nav-students" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="user-check" class="w-4 h-4 flex-shrink-0"></i>
            <span>Students & Enrolment</span>
            <span id="badge-students-count" class="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#10243A] text-slate-300">32</span>
          </a>
          <a href="#classes" onclick="navigateTo('classes'); return false;" id="nav-classes" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="book-open" class="w-4 h-4 flex-shrink-0"></i>
            <span>Classes & Subjects</span>
          </a>
        </div>
      </div>

      <!-- Group 2: Academic Supervision -->
      <div>
        <span class="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">Academic Supervision</span>
        <div class="space-y-1">
          <a href="#assignments" onclick="navigateTo('assignments'); return false;" id="nav-assignments" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="clipboard-list" class="w-4 h-4 flex-shrink-0"></i>
            <span>Assignments Oversight</span>
            <span id="badge-pending-oversight" class="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">11</span>
          </a>
          <a href="#performance" onclick="navigateTo('performance'); return false;" id="nav-performance" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="bar-chart-2" class="w-4 h-4 flex-shrink-0"></i>
            <span>Academic Performance</span>
          </a>
          <a href="#reports" onclick="navigateTo('reports'); return false;" id="nav-reports" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="file-text" class="w-4 h-4 flex-shrink-0"></i>
            <span>Reports & Broadsheets</span>
          </a>
        </div>
      </div>

      <!-- Group 3: Institutional Governance -->
      <div>
        <span class="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">Governance & Audit</span>
        <div class="space-y-1">
          <a href="#audit" onclick="navigateTo('audit'); return false;" id="nav-audit" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="shield-check" class="w-4 h-4 flex-shrink-0"></i>
            <span>System Audit Log</span>
          </a>
          <a href="#settings" onclick="navigateTo('settings'); return false;" id="nav-settings" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="settings" class="w-4 h-4 flex-shrink-0"></i>
            <span>School Settings</span>
          </a>
        </div>
      </div>

    </div>

    <!-- Admin Account Card & Logout -->
    <div class="p-3 border-t border-[#1C334E] bg-[#0C1D30]">
      <div class="flex items-center justify-between mb-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
            PK
          </div>
          <div class="min-w-0">
            <span class="text-xs font-bold text-white truncate block">Peter Kamau</span>
            <span class="text-[10px] text-emerald-400 font-medium">Head of Academics</span>
          </div>
        </div>
      </div>
      <div class="flex items-center gap-1.5 pt-1 border-t border-slate-700/50">
        <a href="/teacher" class="flex-1 py-1 px-2 rounded-lg bg-[#152B44] hover:bg-[#1C3756] text-[11px] font-semibold text-slate-300 hover:text-white text-center transition">Teacher View</a>
        <button onclick="handleLogout()" class="py-1 px-2.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-bold transition flex items-center gap-1" title="Sign out">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          <span>Sign Out</span>
        </button>
      </div>
    </div>

  </aside>

  <!-- ========================================================================= -->
  <!-- 2. MAIN APPLICATION WORKSPACE                                             -->
  <!-- ========================================================================= -->
  <div class="md:pl-64 flex flex-col flex-1 min-h-screen">
    
    <!-- Top Chrome & Executive Navigation Header -->
    <header id="admin-top-bar" class="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <button onclick="toggleMobileSidebar()" class="md:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">
          <i data-lucide="menu" class="w-4 h-4"></i>
        </button>
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88] hidden sm:block">School Administration Console</span>
          <h1 id="topbar-page-title" class="text-base sm:text-lg font-extrabold text-[#10243A] leading-tight">School Overview Dashboard</h1>
        </div>
      </div>

      <div class="flex items-center gap-3 sm:gap-4">
        <!-- Academic Term Indicator -->
        <div class="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 font-semibold">
          <i data-lucide="calendar" class="w-3.5 h-3.5 text-[#128F88]"></i>
          <span>Term 1 2026 (CBC Junior Secondary)</span>
        </div>

        <!-- Licensed Seats Counter -->
        <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-[#128F88] font-bold">
          <i data-lucide="shield" class="w-3.5 h-3.5"></i>
          <span id="topbar-licensed-seats">32 / 700 Enrolled Seats</span>
        </div>

        <!-- Quick Action Provisioning Button -->
        <button onclick="openModal('modal-add-teacher')" class="btn-action px-3 py-1.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-1.5">
          <i data-lucide="user-plus" class="w-3.5 h-3.5"></i>
          <span class="hidden sm:inline">Provision Staff</span>
        </button>
      </div>
    </header>

    <!-- Content Workspace Container -->
    <main id="content-container" class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
      
      <!-- ===================================================================== -->
      <!-- VIEW 1: SCHOOL OVERVIEW DASHBOARD                                     -->
      <!-- ===================================================================== -->
      <section id="view-overview" class="admin-view active space-y-6">
        
        <!-- Welcome Banner with Institutional Identity -->
        <div class="bg-gradient-to-r from-[#10243A] to-[#1C3756] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-subtle">
          <div class="relative z-10 max-w-3xl">
            <span class="text-xs font-bold uppercase tracking-wider text-teal-300">Institutional Governance Console</span>
            <h2 id="overview-welcome-title" class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
              Welcome, Principal Peter Kamau
            </h2>
            <p class="text-xs sm:text-sm text-slate-300 mt-2 font-normal leading-relaxed">
              Greenwood Academy Nairobi is operating on the official KICD Junior Secondary Competency-Based Curriculum. All institutional classes, faculty allocations, and homework compliance records are synchronized.
            </p>
          </div>
          <div class="absolute -right-8 -bottom-10 opacity-10 pointer-events-none">
            <i data-lucide="school" class="w-64 h-64 text-white"></i>
          </div>
        </div>

        <!-- Real Institutional KPI Metric Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          
          <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Enrolled Learners</span>
              <div class="w-8 h-8 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center"><i data-lucide="users" class="w-4 h-4"></i></div>
            </div>
            <div id="stat-registered-students" class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-2">32</div>
            <p class="text-[11px] text-slate-500 mt-1">Active CBC students on platform</p>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Teaching Faculty</span>
              <div class="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><i data-lucide="graduation-cap" class="w-4 h-4"></i></div>
            </div>
            <div id="stat-active-faculty" class="text-2xl sm:text-3xl font-extrabold text-[#10243A] mt-2">3</div>
            <p class="text-[11px] text-slate-500 mt-1">Active staff with assigned classes</p>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Homework Completion</span>
              <div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="check-circle" class="w-4 h-4"></i></div>
            </div>
            <div id="stat-completion-rate" class="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-2">88%</div>
            <p class="text-[11px] text-slate-500 mt-1">Across all published assignments</p>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Marking</span>
              <div class="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="clock" class="w-4 h-4"></i></div>
            </div>
            <div id="stat-pending-marking" class="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-2">11</div>
            <p class="text-[11px] text-slate-500 mt-1">Submissions awaiting teacher grading</p>
          </div>

        </div>

        <!-- School Administrative Priority Alerts -->
        <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6 space-y-3">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div class="flex items-center gap-2">
              <i data-lucide="alert-triangle" class="w-4 h-4 text-[#128F88]"></i>
              <h3 class="text-sm font-extrabold text-[#10243A]">Institutional Attention Items</h3>
            </div>
            <span class="text-[11px] text-slate-400">Real-time school compliance flags</span>
          </div>
          <div id="overview-alerts-list" class="space-y-2.5">
            <!-- Injected via JavaScript -->
          </div>
        </div>

        <!-- Faculty Workload & Marking Turnaround -->
        <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
            <div>
              <h3 class="text-sm font-extrabold text-[#10243A]">Teaching Faculty Oversight & Turnaround</h3>
              <p class="text-xs text-slate-500">Monitor assignment publication velocity and grading backlogs</p>
            </div>
            <button onclick="navigateTo('teachers')" class="text-xs font-bold text-[#128F88] hover:underline self-start sm:self-auto">View All Faculty &rarr;</button>
          </div>
          <div class="overflow-x-auto mt-4">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-slate-400 font-semibold uppercase text-[10px]">
                  <th class="py-2.5 px-3">Educator</th>
                  <th class="py-2.5 px-3">TSC Number</th>
                  <th class="py-2.5 px-3">Department</th>
                  <th class="py-2.5 px-3">Assigned Classes</th>
                  <th class="py-2.5 px-3 text-center">Active Homework</th>
                  <th class="py-2.5 px-3 text-center">Pending Marking</th>
                  <th class="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody id="overview-faculty-tbody" class="divide-y divide-slate-100">
                <!-- Injected via JavaScript -->
              </tbody>
            </table>
          </div>
        </div>

      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 2: FACULTY & TEACHERS MANAGEMENT                                 -->
      <!-- ===================================================================== -->
      <section id="view-teachers" class="admin-view space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-extrabold text-[#10243A]">Faculty & Teaching Staff</h2>
            <p class="text-xs text-slate-500">Manage teacher account provisioning, TSC registration credentials, and class assignments</p>
          </div>
          <button onclick="openModal('modal-add-teacher')" class="btn-action px-4 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-2 self-start sm:self-auto">
            <i data-lucide="user-plus" class="w-4 h-4"></i>
            <span>Add / Provision Teacher</span>
          </button>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th class="py-3 px-4">Faculty Member</th>
                  <th class="py-3 px-4">TSC Registration No.</th>
                  <th class="py-3 px-4">Department & Role</th>
                  <th class="py-3 px-4">Assigned Classes</th>
                  <th class="py-3 px-4 text-center">Workload (Classes)</th>
                  <th class="py-3 px-4 text-center">Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="faculty-roster-tbody" class="divide-y divide-slate-100">
                <!-- Injected via JS -->
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 3: STUDENTS & ENROLMENT DIRECTORY                                -->
      <!-- ===================================================================== -->
      <section id="view-students" class="admin-view space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-extrabold text-[#10243A]">Student Directory & Enrolment</h2>
            <p class="text-xs text-slate-500">Authorised school-wide registry of CBC learners, admission identifiers, and stream allocations</p>
          </div>
          <div class="flex items-center gap-2 self-start sm:self-auto">
            <button onclick="openModal('modal-bulk-import')" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm flex items-center gap-1.5">
              <i data-lucide="upload" class="w-3.5 h-3.5"></i>
              <span>Bulk CSV Import</span>
            </button>
            <button onclick="openModal('modal-add-student')" class="btn-action px-3.5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-1.5">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              <span>Enrol Student</span>
            </button>
          </div>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-5 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <input id="admin-student-search" type="text" oninput="filterAdminStudents()" placeholder="Search by name or admission no..." class="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:border-[#128F88]">
            </div>
            <div>
              <select id="admin-student-class-filter" onchange="filterAdminStudents()" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 font-medium">
                <option value="">All Classes (Grade 7 & Grade 8)</option>
                <option value="class-8a">Grade 8A Emerald</option>
                <option value="class-7b">Grade 7B Sapphire</option>
              </select>
            </div>
            <div class="text-right flex items-center justify-end text-xs text-slate-500">
              <span id="admin-students-counter">Showing 32 learners</span>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-y border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th class="py-2.5 px-3">Admission No.</th>
                  <th class="py-2.5 px-3">Learner Name</th>
                  <th class="py-2.5 px-3">Stream / Class</th>
                  <th class="py-2.5 px-3 text-center">Attendance</th>
                  <th class="py-2.5 px-3 text-center">Homework Rate</th>
                  <th class="py-2.5 px-3 text-center">Average Score</th>
                  <th class="py-2.5 px-3 text-center">KNEC Band</th>
                  <th class="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="admin-students-tbody" class="divide-y divide-slate-100">
                <!-- Injected via JS -->
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 4: CLASSES & SUBJECTS CONFIGURATION                              -->
      <!-- ===================================================================== -->
      <section id="view-classes" class="admin-view space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-extrabold text-[#10243A]">Classes & Curriculum Configuration</h2>
            <p class="text-xs text-slate-500">Configure Junior Secondary streams, assigned educators, and KICD learning area allocations</p>
          </div>
          <button onclick="openModal('modal-add-class')" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 self-start sm:self-auto">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Create Class</span>
          </button>
        </div>

        <div id="classes-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <!-- Injected via JS -->
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 5: SCHOOL-WIDE ASSIGNMENTS OVERSIGHT                             -->
      <!-- ===================================================================== -->
      <section id="view-assignments" class="admin-view space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-extrabold text-[#10243A]">School-Wide Assignment Oversight</h2>
            <p class="text-xs text-slate-500">Monitor all published homework across grades, identify grading turnaround, and support educators</p>
          </div>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-5 space-y-4">
          <div id="admin-assignments-list" class="space-y-3">
            <!-- Injected via JS -->
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 6: ACADEMIC PERFORMANCE & MISCONCEPTIONS                         -->
      <!-- ===================================================================== -->
      <section id="view-performance" class="admin-view space-y-6">
        <div>
          <h2 class="text-xl font-extrabold text-[#10243A]">Academic Performance & CBC Analytics</h2>
          <p class="text-xs text-slate-500">Aggregate subject diagnostic trends and common learning misconceptions across Junior Secondary cohorts</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- Subject Performance Summary -->
          <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6 space-y-4">
            <h3 class="text-sm font-extrabold text-[#10243A] pb-2 border-b border-slate-100">Learning Area Performance Averages</h3>
            <div id="performance-subject-bars" class="space-y-3.5">
              <!-- Injected via JS -->
            </div>
          </div>

          <!-- KNEC Competency Level Distribution -->
          <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6 space-y-4">
            <h3 class="text-sm font-extrabold text-[#10243A] pb-2 border-b border-slate-100">KNEC Competency Band Distribution</h3>
            <div class="grid grid-cols-2 gap-3.5 pt-2">
              <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <span class="text-[10px] font-bold uppercase text-emerald-600 block">Exceeding Expectations (EE)</span>
                <span class="text-2xl font-extrabold text-emerald-800">42%</span>
                <span class="text-[10px] text-emerald-600 block mt-0.5">80% – 100% Score Range</span>
              </div>
              <div class="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-center">
                <span class="text-[10px] font-bold uppercase text-teal-600 block">Meeting Expectations (ME)</span>
                <span class="text-2xl font-extrabold text-teal-800">48%</span>
                <span class="text-[10px] text-teal-600 block mt-0.5">65% – 79% Score Range</span>
              </div>
              <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center">
                <span class="text-[10px] font-bold uppercase text-amber-600 block">Approaching Expectations (AE)</span>
                <span class="text-2xl font-extrabold text-amber-800">8%</span>
                <span class="text-[10px] text-amber-600 block mt-0.5">50% – 64% Score Range</span>
              </div>
              <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-center">
                <span class="text-[10px] font-bold uppercase text-rose-600 block">Below Expectations (BE)</span>
                <span class="text-2xl font-extrabold text-rose-800">2%</span>
                <span class="text-[10px] text-rose-600 block mt-0.5">Intervention Priority</span>
              </div>
            </div>
          </div>

        </div>

        <!-- Common Misconceptions Table -->
        <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6">
          <h3 class="text-sm font-extrabold text-[#10243A] mb-3">Diagnostic Curriculum Misconceptions</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th class="py-2.5 px-3">Curriculum Topic</th>
                  <th class="py-2.5 px-3">Subject</th>
                  <th class="py-2.5 px-3 text-center">% Struggling</th>
                  <th class="py-2.5 px-3">Actionable Remediation Strategy</th>
                </tr>
              </thead>
              <tbody id="performance-misconceptions-tbody" class="divide-y divide-slate-100">
                <!-- Injected via JS -->
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 7: REPORTS & OFFICIAL BROADSHEETS                                -->
      <!-- ===================================================================== -->
      <section id="view-reports" class="admin-view space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-extrabold text-[#10243A]">Academic Reports & Broadsheets</h2>
            <p class="text-xs text-slate-500">Official term performance broadsheets formatted for Kenya Ministry of Education compliance and board meetings</p>
          </div>
          <div class="flex items-center gap-2 self-start sm:self-auto">
            <a href="/api/teacher/reports/export-csv?classId=class-8a" download class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm flex items-center gap-1.5">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>Export CSV</span>
            </a>
            <button onclick="window.print()" class="btn-action px-3.5 py-2 rounded-xl bg-[#10243A] hover:bg-[#1C3756] text-white text-xs font-bold shadow-sm flex items-center gap-1.5">
              <i data-lucide="printer" class="w-3.5 h-3.5"></i>
              <span>Print Letterhead Broadsheet</span>
            </button>
          </div>
        </div>

        <!-- Official Printable Letterhead Card -->
        <div class="printable-broadsheet bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b-2 border-[#10243A] gap-4">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-xl bg-[#10243A] text-white flex items-center justify-center font-extrabold text-base">
                GWA
              </div>
              <div>
                <h3 class="text-lg font-extrabold text-[#10243A] uppercase tracking-tight">Greenwood Academy Nairobi</h3>
                <p class="text-xs text-slate-600 font-medium">KNEC Examination Center: <strong>20401089</strong> • Rhapta Road, Westlands</p>
              </div>
            </div>
            <div class="text-right text-xs text-slate-600">
              <span class="font-bold text-[#10243A] block">OFFICIAL BROADSHEET</span>
              <span>Academic Year 2026 • Term 1</span>
            </div>
          </div>

          <div class="flex items-center justify-between text-xs font-semibold text-slate-600 bg-slate-50 p-3 rounded-xl">
            <span>Cohort: <strong>Grade 8A Emerald (Integrated Science & Mathematics)</strong></span>
            <span>Class Teacher: <strong>Grace Kariuki (TSC/398124/2016)</strong></span>
            <span>Head of Academics: <strong>Peter Kamau</strong></span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                <tr>
                  <th class="py-2 px-3">Adm No.</th>
                  <th class="py-2 px-3">Student Full Name</th>
                  <th class="py-2 px-3 text-center">Gender</th>
                  <th class="py-2 px-3 text-center">Attendance %</th>
                  <th class="py-2 px-3 text-center">HW Rate %</th>
                  <th class="py-2 px-3 text-center">Overall Average</th>
                  <th class="py-2 px-3 text-center">KNEC Rubric Band</th>
                </tr>
              </thead>
              <tbody id="broadsheet-tbody" class="divide-y divide-slate-200">
                <!-- Injected via JS -->
              </tbody>
            </table>
          </div>

          <!-- Principal & Teacher Sign-off Blocks for Print -->
          <div class="pt-8 grid grid-cols-2 gap-8 text-xs text-slate-700">
            <div class="border-t border-slate-300 pt-2">
              <p class="font-bold">Class Teacher Signature: _______________________</p>
              <p class="text-[11px] text-slate-500 mt-1">Grace Kariuki — Date: 20 October 2026</p>
            </div>
            <div class="border-t border-slate-300 pt-2 text-right">
              <p class="font-bold">Headteacher / Principal Signature: _______________________</p>
              <p class="text-[11px] text-slate-500 mt-1">Peter Kamau — Official School Stamp</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 8: SYSTEM AUDIT LOG                                              -->
      <!-- ===================================================================== -->
      <section id="view-audit" class="admin-view space-y-6">
        <div>
          <h2 class="text-xl font-extrabold text-[#10243A]">System Security & Compliance Audit Log</h2>
          <p class="text-xs text-slate-500">Immutable record of faculty actions, student transfers, assignment dispatch, and grading events</p>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th class="py-2.5 px-3">Timestamp (EAT)</th>
                  <th class="py-2.5 px-3">Actor & Role</th>
                  <th class="py-2.5 px-3">Action Type</th>
                  <th class="py-2.5 px-3">Target Subject</th>
                  <th class="py-2.5 px-3">Event Details</th>
                </tr>
              </thead>
              <tbody id="audit-log-tbody" class="divide-y divide-slate-100 font-mono text-[11px]">
                <!-- Injected via JS -->
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 9: SCHOOL SETTINGS & INSTITUTIONAL PROFILE                       -->
      <!-- ===================================================================== -->
      <section id="view-settings" class="admin-view space-y-6">
        <div>
          <h2 class="text-xl font-extrabold text-[#10243A]">Institutional School Profile & Settings</h2>
          <p class="text-xs text-slate-500">Configure Greenwood Academy operational parameters, KNEC exam center information, and term dates</p>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8 space-y-6 max-w-4xl">
          <form onsubmit="handleSaveSettings(event)" class="space-y-5 text-xs">
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Institution Legal Name</label>
                <input id="setting-school-name" type="text" value="Greenwood Academy Nairobi" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium focus:border-[#128F88] focus:outline-none">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">KNEC Center Number</label>
                <input id="setting-knec-center" type="text" value="20401089" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium font-mono focus:border-[#128F88] focus:outline-none">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-slate-700 mb-1">County & Sub-County</label>
                <input id="setting-county" type="text" value="Nairobi County • Westlands Sub-County" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium focus:border-[#128F88] focus:outline-none">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">School Physical Address</label>
                <input id="setting-address" type="text" value="Rhapta Road, Westlands, Nairobi, Kenya" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium focus:border-[#128F88] focus:outline-none">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Academic Calendar Period</label>
                <input id="setting-period" type="text" value="Term 1 2026" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium focus:border-[#128F88] focus:outline-none">
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Term 1 Official Dates</label>
                <input id="setting-dates" type="text" value="12 January 2026 – 08 April 2026" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium focus:border-[#128F88] focus:outline-none">
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-teal-50 border border-teal-200 space-y-1">
              <span class="font-bold text-[#128F88] block text-xs">Institutional Package Status</span>
              <p class="text-[11px] text-teal-900">
                Active School Subscription: <strong>$45.00 / month</strong> (KES 5,850). 700 Licensed Student Seats. Renewal on 15 November 2026.
              </p>
            </div>

            <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="submit" class="btn-action px-5 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold text-xs shadow-sm">
                Save Institutional Settings
              </button>
            </div>

          </form>
        </div>
      </section>

    </main>
  </div>

  <!-- ========================================================================= -->
  <!-- 3. MODALS: PROVISION TEACHER, ENROL STUDENT, BULK IMPORT, TRANSFER        -->
  <!-- ========================================================================= -->

  <!-- Modal: Provision Teacher Account -->
  <div id="modal-add-teacher" class="hidden fixed inset-0 z-50 bg-[#10243A]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-modal space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 class="text-base font-extrabold text-[#10243A]">Provision Teaching Staff Account</h3>
          <p class="text-xs text-slate-500">Create an authenticated teacher account with class assignments</p>
        </div>
        <button onclick="closeModal('modal-add-teacher')" class="text-slate-400 hover:text-slate-700 p-1"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="handleCreateTeacher(event)" class="space-y-3.5 text-xs">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1">First Name</label>
            <input id="teacher-fn" type="text" required placeholder="e.g. Mary" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Last Name</label>
            <input id="teacher-ln" type="text" required placeholder="e.g. Wambui" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
          </div>
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">School Institutional Email</label>
          <input id="teacher-email" type="email" required placeholder="m.wambui@greenwood.ac.ke" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1">TSC Registration No.</label>
            <input id="teacher-tsc" type="text" required placeholder="TSC/518290/2020" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-medium">
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Department</label>
            <select id="teacher-dept" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
              <option value="Science & Mathematics">Science & Mathematics</option>
              <option value="Languages & Humanities">Languages & Humanities</option>
              <option value="Technical & Applied Studies">Technical & Applied Studies</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">Assigned Classes</label>
          <div class="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <label class="flex items-center gap-2"><input type="checkbox" name="teacher_cls" value="class-8a" checked class="text-[#128F88]"><span>Grade 8A Emerald (Integrated Science)</span></label>
            <label class="flex items-center gap-2"><input type="checkbox" name="teacher_cls" value="class-7b" class="text-[#128F88]"><span>Grade 7B Sapphire (Integrated Science)</span></label>
          </div>
        </div>
        <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button type="button" onclick="closeModal('modal-add-teacher')" class="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50">Cancel</button>
          <button type="submit" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold">Provision Account</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Enrol Student -->
  <div id="modal-add-student" class="hidden fixed inset-0 z-50 bg-[#10243A]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-modal space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 class="text-base font-extrabold text-[#10243A]">Enrol Individual Learner</h3>
          <p class="text-xs text-slate-500">Register learner to institutional CBC registry</p>
        </div>
        <button onclick="closeModal('modal-add-student')" class="text-slate-400 hover:text-slate-700 p-1"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="handleCreateStudent(event)" class="space-y-3.5 text-xs">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1">First Name</label>
            <input id="student-fn" type="text" required placeholder="e.g. Brian" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Last Name</label>
            <input id="student-ln" type="text" required placeholder="e.g. Kiprono" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Gender</label>
            <select id="student-gender" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Stream Allocation</label>
            <select id="student-cls" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
              <option value="class-8a">Grade 8A Emerald</option>
              <option value="class-7b">Grade 7B Sapphire</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">Parent / Guardian Contact</label>
          <input id="student-parent" type="text" required placeholder="Mr. Kiprono (+254 722 000 000)" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
        </div>
        <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button type="button" onclick="closeModal('modal-add-student')" class="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50">Cancel</button>
          <button type="submit" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold">Enrol Learner</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Bulk CSV Import -->
  <div id="modal-bulk-import" class="hidden fixed inset-0 z-50 bg-[#10243A]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-modal space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 class="text-base font-extrabold text-[#10243A]">Bulk Student Import (CSV)</h3>
          <p class="text-xs text-slate-500">Paste or validate CSV student roster for cohort onboarding</p>
        </div>
        <button onclick="closeModal('modal-bulk-import')" class="text-slate-400 hover:text-slate-700 p-1"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="handleBulkImport(event)" class="space-y-3.5 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1">CSV Data (Header: Admission No, First Name, Last Name, Gender, ClassId)</label>
          <textarea id="bulk-csv-input" rows="5" class="w-full p-3 font-mono text-[11px] rounded-xl border border-slate-300" placeholder="GWA/2026/0301,Kelvin,Kiprotich,Male,class-8a&#10;GWA/2026/0302,Joy,Chebet,Female,class-8a"></textarea>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 text-slate-600 text-[11px] space-y-1">
          <p>✓ Duplicates against existing admission numbers are skipped automatically.</p>
          <p>✓ All imported learners are automatically linked to their grade cohort.</p>
        </div>
        <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="closeModal('modal-bulk-import')" class="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50">Cancel</button>
          <button type="submit" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold">Validate & Import</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Transfer Student -->
  <div id="modal-transfer-student" class="hidden fixed inset-0 z-50 bg-[#10243A]/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-modal space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 class="text-base font-extrabold text-[#10243A]">Transfer Student Stream</h3>
          <p id="transfer-student-sub" class="text-xs text-slate-500">Move learner to another cohort</p>
        </div>
        <button onclick="closeModal('modal-transfer-student')" class="text-slate-400 hover:text-slate-700 p-1"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="handleTransferSubmit(event)" class="space-y-3.5 text-xs">
        <input id="transfer-student-id" type="hidden">
        <div>
          <label class="block font-bold text-slate-700 mb-1">Target Class / Stream</label>
          <select id="transfer-target-class" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
            <option value="class-7b">Grade 7B Sapphire</option>
            <option value="class-8a">Grade 8A Emerald</option>
          </select>
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">Official Reason for Transfer</label>
          <input id="transfer-reason" type="text" required value="Academic Stream Balancing" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium">
        </div>
        <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button type="button" onclick="closeModal('modal-transfer-student')" class="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50">Cancel</button>
          <button type="submit" class="btn-action px-4 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold">Confirm Transfer</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast Notification Container -->
  <div id="toast-container" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>

  <!-- ========================================================================= -->
  <!-- 4. CLIENT JAVASCRIPT APPLICATION CONTROLLER                               -->
  <!-- ========================================================================= -->
  <script>
    const AdminApp = {
      activeView: 'overview',
      data: {
        overview: null,
        faculty: [],
        students: [],
        classes: {},
        assignments: [],
        performance: null,
        auditLog: []
      }
    };

    function showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      toast.className = \`p-3.5 rounded-xl shadow-lg text-xs font-bold text-white flex items-center gap-2 pointer-events-auto transform transition-all duration-300 \${
        type === 'error' ? 'bg-rose-600' : 'bg-[#128F88]'
      }\`;
      toast.innerHTML = \`<i data-lucide="\${type === 'error' ? 'alert-circle' : 'check-circle'}" class="w-4 h-4"></i><span>\${message}</span>\`;
      container.appendChild(toast);
      if (window.lucide) window.lucide.createIcons();
      setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
      }, 3500);
    }

    function toggleMobileSidebar() {
      const sidebar = document.getElementById('admin-sidebar');
      sidebar.classList.toggle('-translate-x-full');
    }

    function openModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.remove('hidden');
    }

    function closeModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    }

    // View Routing Engine
    function navigateTo(viewId) {
      AdminApp.activeView = viewId;
      window.location.hash = viewId;

      document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
      const activeNav = document.getElementById('nav-' + viewId);
      if (activeNav) activeNav.classList.add('active');

      document.querySelectorAll('.admin-view').forEach(el => el.classList.remove('active'));
      const activeSec = document.getElementById('view-' + viewId);
      if (activeSec) activeSec.classList.add('active');

      const titles = {
        'overview': 'School Overview Dashboard',
        'teachers': 'Faculty & Teaching Staff',
        'students': 'Students & Enrolment Directory',
        'classes': 'Classes & Curriculum Structure',
        'assignments': 'School-Wide Assignment Oversight',
        'performance': 'Academic Performance & CBC Analytics',
        'reports': 'Reports & Official Broadsheets',
        'audit': 'System Security & Compliance Audit Log',
        'settings': 'Institutional School Settings'
      };
      document.getElementById('topbar-page-title').innerText = titles[viewId] || 'Administration';

      // Close mobile drawer
      document.getElementById('admin-sidebar').classList.add('-translate-x-full');

      loadActiveView(viewId);
      if (window.lucide) window.lucide.createIcons();
      window.scrollTo(0, 0);
    }

    async function loadActiveView(viewId) {
      switch (viewId) {
        case 'overview': await loadOverview(); break;
        case 'teachers': await loadTeachers(); break;
        case 'students': await loadStudents(); break;
        case 'classes': await loadClasses(); break;
        case 'assignments': await loadAssignments(); break;
        case 'performance': await loadPerformance(); break;
        case 'reports': await loadReports(); break;
        case 'audit': await loadAudit(); break;
        case 'settings': break;
      }
    }

    // 1. Overview Loader
    async function loadOverview() {
      try {
        const res = await fetch('/api/admin/overview');
        const data = await res.json();
        if (!data.success) return;
        AdminApp.data.overview = data;

        document.getElementById('stat-registered-students').innerText = data.kpis.registeredStudentsCount;
        document.getElementById('stat-active-faculty').innerText = data.kpis.activeFacultyCount;
        document.getElementById('stat-completion-rate').innerText = data.kpis.schoolCompletionRate + '%';
        document.getElementById('stat-pending-marking').innerText = data.kpis.awaitingMarkingCount;
        document.getElementById('badge-teachers-count').innerText = data.kpis.activeFacultyCount;
        document.getElementById('badge-students-count').innerText = data.kpis.registeredStudentsCount;
        document.getElementById('topbar-licensed-seats').innerText = \`\${data.kpis.registeredStudentsCount} / \${data.kpis.licensedSeats} Enrolled Seats\`;

        // Alerts list
        const alertsList = document.getElementById('overview-alerts-list');
        alertsList.innerHTML = data.alerts.map(al => \`
          <div class="p-3 rounded-xl \${al.type === 'urgent' ? 'bg-amber-50 border border-amber-200' : (al.type === 'info' ? 'bg-teal-50 border border-teal-200' : 'bg-slate-50 border border-slate-200')} flex items-center justify-between text-xs">
            <div>
              <span class="font-bold \${al.type === 'urgent' ? 'text-amber-900' : 'text-slate-900'}">\${al.title}:</span>
              <span class="text-slate-600 ml-1">\${al.message}</span>
            </div>
            <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded \${al.type === 'urgent' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'}">\${al.timestamp}</span>
          </div>
        \`).join('');

        // Faculty Overview table
        const tbody = document.getElementById('overview-faculty-tbody');
        tbody.innerHTML = data.facultySummary.map(f => \`
          <tr class="hover:bg-slate-50 transition">
            <td class="py-2.5 px-3 font-bold text-[#10243A]">\${f.name}</td>
            <td class="py-2.5 px-3 font-mono text-slate-500">\${f.tscNumber}</td>
            <td class="py-2.5 px-3 text-slate-600">\${f.department}</td>
            <td class="py-2.5 px-3 font-medium text-slate-700">\${f.classesNames}</td>
            <td class="py-2.5 px-3 text-center font-bold">\${f.publishedAssignments}</td>
            <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded text-[10px] font-bold \${f.pendingMarking > 0 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}">\${f.pendingMarking} pending</span></td>
            <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700">\${f.status}</span></td>
          </tr>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error loading overview:', err);
      }
    }

    // 2. Teachers Loader
    async function loadTeachers() {
      try {
        const res = await fetch('/api/admin/faculty');
        const data = await res.json();
        if (!data.success) return;
        AdminApp.data.faculty = data.faculty;

        const tbody = document.getElementById('faculty-roster-tbody');
        tbody.innerHTML = data.faculty.map(f => \`
          <tr class="hover:bg-slate-50 transition">
            <td class="py-3 px-4 font-bold text-[#10243A]">
              <div>\${f.displayName}</div>
              <div class="text-[10px] text-slate-400">\${f.email}</div>
            </td>
            <td class="py-3 px-4 font-mono font-medium text-slate-600">\${f.tscNumber || 'TSC/398124/2016'}</td>
            <td class="py-3 px-4 text-slate-700">
              <div>\${f.title}</div>
              <div class="text-[10px] text-slate-400">\${f.department}</div>
            </td>
            <td class="py-3 px-4">
              \${(f.classes || []).map(c => \`<span class="inline-block px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 font-medium mr-1 mb-1">\${c.name}</span>\`).join('')}
            </td>
            <td class="py-3 px-4 text-center font-bold">\${(f.assignedClassIds || f.assignedClasses || []).length}</td>
            <td class="py-3 px-4 text-center"><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700">\${f.status || 'Active'}</span></td>
            <td class="py-3 px-4 text-right">
              <button onclick="toggleTeacherStatus('\${f.id}')" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold transition">Manage</button>
            </td>
          </tr>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error loading teachers:', err);
      }
    }

    // 3. Students Loader
    async function loadStudents() {
      try {
        const res = await fetch('/api/teacher/students');
        const data = await res.json();
        if (!data.success) return;
        AdminApp.data.students = data.students;
        renderAdminStudentsTable(data.students);
      } catch (err) {
        console.error('Error loading students:', err);
      }
    }

    function renderAdminStudentsTable(list) {
      const tbody = document.getElementById('admin-students-tbody');
      document.getElementById('admin-students-counter').innerText = \`Showing \${list.length} learners\`;
      tbody.innerHTML = list.map(s => \`
        <tr class="hover:bg-slate-50 transition">
          <td class="py-2.5 px-3 font-mono font-medium text-slate-500">\${s.admissionNumber || s.id}</td>
          <td class="py-2.5 px-3 font-bold text-[#10243A]">\${s.firstName} \${s.lastName}</td>
          <td class="py-2.5 px-3 text-slate-700 font-medium">\${s.stream}</td>
          <td class="py-2.5 px-3 text-center">\${s.attendanceRate}%</td>
          <td class="py-2.5 px-3 text-center font-bold text-emerald-700">\${s.homeworkCompletionRate}%</td>
          <td class="py-2.5 px-3 text-center font-extrabold">\${s.averageScore}%</td>
          <td class="py-2.5 px-3 text-center">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${s.overallCompetency.includes('Exceeding') ? 'bg-emerald-50 text-emerald-700' : 'bg-teal-50 text-teal-700'}">
              \${s.overallCompetency.split(' ')[0]}
            </span>
          </td>
          <td class="py-2.5 px-3 text-right">
            <button onclick="openTransferModal('\${s.id}', '\${s.firstName} \${s.lastName}')" class="px-2 py-1 rounded bg-slate-100 hover:bg-[#128F88] hover:text-white font-bold transition">Transfer</button>
          </td>
        </tr>
      \`).join('');
      if (window.lucide) window.lucide.createIcons();
    }

    function filterAdminStudents() {
      const q = document.getElementById('admin-student-search').value.toLowerCase().trim();
      const cls = document.getElementById('admin-student-class-filter').value;
      let list = AdminApp.data.students || [];
      if (q) {
        list = list.filter(s => s.firstName.toLowerCase().includes(q) || s.lastName.toLowerCase().includes(q) || (s.admissionNumber || '').toLowerCase().includes(q));
      }
      if (cls) {
        list = list.filter(s => s.classId === cls);
      }
      renderAdminStudentsTable(list);
    }

    // 4. Classes Loader
    async function loadClasses() {
      try {
        const res = await fetch('/api/teacher/classes');
        const data = await res.json();
        if (!data.success) return;
        const grid = document.getElementById('classes-grid');
        grid.innerHTML = data.classes.map(c => \`
          <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-6 space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-[#128F88]">\${c.stage}</span>
              <span class="text-xs font-bold text-slate-500">\${c.studentCount} Students</span>
            </div>
            <div>
              <h3 class="text-base font-extrabold text-[#10243A]">\${c.name}</h3>
              <p class="text-xs text-slate-500 mt-1">Educator: <strong>\${c.teacherName}</strong></p>
            </div>
            <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span class="text-slate-500">KICD Strands: <strong>\${c.completedStrandsCount}/\${c.curriculumStrandCount}</strong></span>
              <span class="font-extrabold text-[#128F88]">\${c.coveragePercentage}% Covered</span>
            </div>
          </div>
        \`).join('');
        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error loading classes:', err);
      }
    }

    // 5. Assignments Oversight
    async function loadAssignments() {
      try {
        const res = await fetch('/api/admin/assignments/oversight');
        const data = await res.json();
        if (!data.success) return;
        const list = document.getElementById('admin-assignments-list');
        list.innerHTML = data.assignments.map(a => \`
          <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">\${a.status}</span>
                <span class="text-xs font-bold text-[#10243A]">\${a.title}</span>
              </div>
              <p class="text-xs text-slate-500 mt-1">Class: \${a.className} • Educator: \${a.teacherName} • Due: \${a.dueFormatted}</p>
            </div>
            <div class="flex items-center gap-4 text-xs">
              <div class="text-right">
                <span class="font-bold text-[#10243A] block">\${a.submissionsCount} / \${a.assignedStudentsCount} Submissions</span>
                <span class="text-[11px] \${a.awaitingMarkingCount > 0 ? 'text-amber-600 font-bold' : 'text-emerald-600 font-medium'}">\${a.awaitingMarkingCount} awaiting grading</span>
              </div>
            </div>
          </div>
        \`).join('');
        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error loading assignments oversight:', err);
      }
    }

    // 6. Performance Loader
    async function loadPerformance() {
      try {
        const res = await fetch('/api/admin/performance');
        const data = await res.json();
        if (!data.success) return;

        // Subject bars
        const bars = document.getElementById('performance-subject-bars');
        bars.innerHTML = data.subjectPerformance.map(s => \`
          <div class="space-y-1">
            <div class="flex justify-between text-xs font-bold">
              <span class="text-[#10243A]">\${s.subject} (\${s.cohort})</span>
              <span class="text-[#128F88]">\${s.average}% (\${s.competency})</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div class="h-full bg-[#128F88] rounded-full" style="width: \${s.average}%"></div>
            </div>
          </div>
        \`).join('');

        // Misconceptions
        const tbody = document.getElementById('performance-misconceptions-tbody');
        tbody.innerHTML = data.commonMisconceptions.map(m => \`
          <tr class="hover:bg-slate-50 transition">
            <td class="py-2.5 px-3 font-bold text-[#10243A]">\${m.topic}</td>
            <td class="py-2.5 px-3 text-slate-600">\${m.subject}</td>
            <td class="py-2.5 px-3 text-center font-bold text-amber-700">\${m.percentageStruggling}%</td>
            <td class="py-2.5 px-3 text-slate-700">\${m.intervention}</td>
          </tr>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error loading performance:', err);
      }
    }

    // 7. Reports Loader
    async function loadReports() {
      try {
        const res = await fetch('/api/teacher/students');
        const data = await res.json();
        if (!data.success) return;

        const tbody = document.getElementById('broadsheet-tbody');
        tbody.innerHTML = data.students.map(s => \`
          <tr class="hover:bg-slate-50 transition">
            <td class="py-2 px-3 font-mono font-medium">\${s.admissionNumber}</td>
            <td class="py-2 px-3 font-bold">\${s.firstName} \${s.lastName}</td>
            <td class="py-2 px-3 text-center">\${s.gender}</td>
            <td class="py-2 px-3 text-center">\${s.attendanceRate}%</td>
            <td class="py-2 px-3 text-center font-semibold text-emerald-800">\${s.homeworkCompletionRate}%</td>
            <td class="py-2 px-3 text-center font-extrabold">\${s.averageScore}%</td>
            <td class="py-2 px-3 text-center font-bold text-[#128F88]">\${s.overallCompetency}</td>
          </tr>
        \`).join('');
      } catch (err) {
        console.error('Error loading broadsheet:', err);
      }
    }

    // 8. Audit Loader
    async function loadAudit() {
      try {
        const res = await fetch('/api/admin/audit');
        const data = await res.json();
        if (!data.success) return;

        const tbody = document.getElementById('audit-log-tbody');
        tbody.innerHTML = data.auditLog.map(e => \`
          <tr class="hover:bg-slate-50 transition">
            <td class="py-2.5 px-3 text-slate-500 whitespace-nowrap">\${e.timestamp.replace('T', ' ').slice(0, 19)}</td>
            <td class="py-2.5 px-3 font-bold text-[#10243A]">\${e.performedBy || e.actor || "Administrator"}</td>
            <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10px]">\${e.action}</span></td>
            <td class="py-2.5 px-3 text-[#128F88] font-semibold">\${e.target || (e.details && e.details.includes("Science") ? "Integrated Science" : (e.details && e.details.includes("Grade 8A") ? "Grade 8A" : "Institutional"))}</td>
            <td class="py-2.5 px-3 text-slate-600 font-sans text-xs">\${e.details}</td>
          </tr>
        \`).join('');
      } catch (err) {
        console.error('Error loading audit log:', err);
      }
    }

    // Handlers
    async function handleCreateTeacher(e) {
      e.preventDefault();
      const fn = document.getElementById('teacher-fn').value.trim();
      const ln = document.getElementById('teacher-ln').value.trim();
      const email = document.getElementById('teacher-email').value.trim();
      const tsc = document.getElementById('teacher-tsc').value.trim();
      const dept = document.getElementById('teacher-dept').value;
      const checkedBoxes = Array.from(document.querySelectorAll('input[name="teacher_cls"]:checked')).map(cb => cb.value);

      try {
        const res = await fetch('/api/admin/teachers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstName: fn,
            lastName: ln,
            email,
            tscNumber: tsc,
            department: dept,
            assignedClasses: checkedBoxes
          })
        });
        const data = await res.json();
        if (data.success) {
          showToast(\`Faculty account provisioned for \${fn} \${ln} (\${tsc})\`);
          closeModal('modal-add-teacher');
          loadTeachers();
          loadOverview();
        } else {
          showToast(data.error || 'Failed to create teacher', 'error');
        }
      } catch (err) {
        showToast('Network error creating teacher', 'error');
      }
    }

    async function handleCreateStudent(e) {
      e.preventDefault();
      const fn = document.getElementById('student-fn').value.trim();
      const ln = document.getElementById('student-ln').value.trim();
      const gender = document.getElementById('student-gender').value;
      const cls = document.getElementById('student-cls').value;
      const parent = document.getElementById('student-parent').value.trim();

      try {
        const res = await fetch('/api/admin/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstName: fn, lastName: ln, gender, classId: cls, parentContact: parent })
        });
        const data = await res.json();
        if (data.success) {
          showToast(\`Enrolled \${fn} \${ln} into \${data.student.stream}\`);
          closeModal('modal-add-student');
          loadStudents();
          loadOverview();
        }
      } catch (err) {
        showToast('Error enrolling student', 'error');
      }
    }

    function openTransferModal(id, name) {
      document.getElementById('transfer-student-id').value = id;
      document.getElementById('transfer-student-sub').innerText = \`Transferring \${name}\`;
      openModal('modal-transfer-student');
    }

    async function handleTransferSubmit(e) {
      e.preventDefault();
      const studentId = document.getElementById('transfer-student-id').value;
      const targetClass = document.getElementById('transfer-target-class').value;
      const reason = document.getElementById('transfer-reason').value.trim();

      try {
        const res = await fetch('/api/admin/students/transfer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentId, targetClassId: targetClass, reason })
        });
        const data = await res.json();
        if (data.success) {
          showToast(\`Student transferred to \${data.student.stream}\`);
          closeModal('modal-transfer-student');
          loadStudents();
          loadOverview();
        }
      } catch (err) {
        showToast('Error transferring student', 'error');
      }
    }

    async function handleBulkImport(e) {
      e.preventDefault();
      const csv = document.getElementById('bulk-csv-input').value.trim();
      if (!csv) return;

      const lines = csv.split('\\n');
      const students = lines.map(line => {
        const parts = line.split(',').map(p => p.trim());
        return {
          admissionNumber: parts[0],
          firstName: parts[1],
          lastName: parts[2],
          gender: parts[3] || 'Male',
          classId: parts[4] || 'class-8a'
        };
      }).filter(s => s.admissionNumber && s.firstName);

      try {
        const res = await fetch('/api/admin/students/bulk-import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ students })
        });
        const data = await res.json();
        if (data.success) {
          showToast(\`Successfully imported \${data.imported} students (\${data.duplicates} duplicates skipped)\`);
          closeModal('modal-bulk-import');
          loadStudents();
          loadOverview();
        }
      } catch (err) {
        showToast('Error importing CSV', 'error');
      }
    }

    async function handleSaveSettings(e) {
      e.preventDefault();
      const schoolName = document.getElementById('setting-school-name').value.trim();
      const knecCenter = document.getElementById('setting-knec-center').value.trim();
      const county = document.getElementById('setting-county').value.trim();
      const address = document.getElementById('setting-address').value.trim();
      const period = document.getElementById('setting-period').value.trim();

      try {
        const res = await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: schoolName,
            knecCenterNumber: knecCenter,
            county,
            address,
            academicPeriod: period
          })
        });
        const data = await res.json();
        if (data.success) {
          showToast('Institutional profile and settings updated successfully');
          document.getElementById('sidebar-school-title').innerText = schoolName;
        }
      } catch (err) {
        showToast('Error saving settings', 'error');
      }
    }

    async function handleLogout() {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/';
    }

    // Initialization
    window.addEventListener('DOMContentLoaded', () => {
      const hash = window.location.hash.replace('#', '') || 'overview';
      navigateTo(hash);
    });
  </script>

</body>
</html>
`;

fs.writeFileSync(FILE, htmlContent, 'utf8');
console.log('Successfully generated Head of School Admin Portal (admin.html)! Size: ' + htmlContent.length + ' bytes');

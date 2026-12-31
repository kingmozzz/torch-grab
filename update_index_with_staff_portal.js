// Script to update index.html with the Official Myro Logo and Staff Portal Selector
const fs = require('fs');
const path = require('path');

const indexFile = path.join(__dirname, 'index.html');
let html = fs.readFileSync(indexFile, 'utf8');

// 1. Update Header Logo
const oldHeaderLogo = `      <!-- Logo & Continental Positioning -->
      <a href="/" onclick="navigateToRoute('/'); return false;" class="flex items-center gap-3.5 group">
        <div class="w-10 h-10 rounded-xl bg-[#10243A] flex items-center justify-center text-white font-extrabold text-lg shadow-sm group-hover:bg-[#128F88] transition duration-200">
          M
        </div>
        <div class="flex flex-col">
          <span class="text-xl font-extrabold tracking-tight text-[#10243A] leading-none">MYRO</span>
          <span class="text-[10px] font-bold text-[#128F88] tracking-wider uppercase mt-1">Learning for Africa</span>
        </div>
      </a>`;

const newHeaderLogo = `      <!-- Logo & Continental Positioning (Official Myro Logo) -->
      <a href="/" onclick="navigateToRoute('/'); return false;" class="flex items-center gap-3 group" title="Myro — Learning for Africa">
        <img src="/assets/images/myro-logo.png" alt="Myro — Learning for Africa" class="h-10 w-auto object-contain">
      </a>`;

if (html.includes(oldHeaderLogo)) {
  html = html.replace(oldHeaderLogo, newHeaderLogo);
  console.log('✓ Updated header brand with official Myro logo');
} else {
  console.log('ℹ Old header logo pattern not found, checking alternative...');
}

// 2. Update Header Navigation: Replace "Teacher Portal" with "Staff Portals" button
const oldNavTeacherBtn = `        <!-- Teacher Portal Navigation Link -->
        <a href="/teacher" class="hidden lg:inline-flex items-center gap-1.5 text-xs font-bold text-[#10243A] hover:text-[#128F88] py-2 px-3 rounded-xl border border-slate-200/90 bg-white hover:border-[#128F88] shadow-sm transition" title="Teacher & Academic Management Portal">
          <i data-lucide="graduation-cap" class="w-3.5 h-3.5 text-[#128F88]"></i>
          <span>Teacher Portal</span>
        </a>`;

const newNavStaffBtn = `        <!-- Staff Portals Selector (Teacher & Head of School Admin) -->
        <button onclick="openStaffPortalModal()" class="hidden lg:inline-flex items-center gap-2 text-xs font-bold text-[#10243A] hover:text-[#128F88] py-2 px-3.5 rounded-xl border border-slate-200/90 bg-white hover:border-[#128F88] shadow-sm transition" title="Classroom Teacher & Head of School Portals">
          <i data-lucide="shield" class="w-3.5 h-3.5 text-[#128F88]"></i>
          <span>Staff Portals</span>
          <i data-lucide="chevron-down" class="w-3 h-3 text-slate-400"></i>
        </button>`;

if (html.includes(oldNavTeacherBtn)) {
  html = html.replace(oldNavTeacherBtn, newNavStaffBtn);
  console.log('✓ Updated desktop nav with Staff Portals button');
}

// 3. Update Mobile Drawer: Replace Teacher link with Staff Portals button
const oldMobileTeacher = `        <a href="/teacher" class="w-full text-center text-xs font-bold text-[#10243A] py-2.5 px-3 rounded-xl border border-slate-200 bg-white flex items-center justify-center gap-2 shadow-sm">
          <i data-lucide="graduation-cap" class="w-4 h-4 text-[#128F88]"></i>
          <span>Teacher Portal</span>
        </a>`;

const newMobileStaff = `        <button onclick="toggleMobileNav(); openStaffPortalModal();" class="w-full text-center text-xs font-bold text-[#10243A] py-3 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center gap-2 shadow-sm transition">
          <i data-lucide="shield" class="w-4 h-4 text-[#128F88]"></i>
          <span>Staff Portals (Teacher & Admin)</span>
        </button>`;

if (html.includes(oldMobileTeacher)) {
  html = html.replace(oldMobileTeacher, newMobileStaff);
  console.log('✓ Updated mobile drawer with Staff Portals button');
}

// 4. Update Student Login Card Logo & Quick-Fills
const oldLoginBrand = `          <!-- Brand Header -->
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-[#10243A] flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              M
            </div>
            <div class="flex flex-col">
              <span class="text-xl font-extrabold tracking-tight text-[#10243A] leading-none">MYRO</span>
              <span class="text-[10px] font-bold text-[#128F88] tracking-wider uppercase mt-1">Learning for Africa</span>
            </div>
          </div>`;

const newLoginBrand = `          <!-- Brand Header (Official Myro Logo) -->
          <div class="flex items-center justify-between">
            <img src="/assets/images/myro-logo.png" alt="Myro — Learning for Africa" class="h-10 w-auto object-contain">
            <span class="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              Sign In
            </span>
          </div>`;

if (html.includes(oldLoginBrand)) {
  html = html.replace(oldLoginBrand, newLoginBrand);
  console.log('✓ Updated login card with official Myro logo');
}

// 5. Update Footer Logo
const oldFooterBrand = `        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-[#128F88] flex items-center justify-center font-extrabold text-white text-sm">M</div>
          <span class="text-base font-extrabold text-white tracking-tight">MYRO</span>
          <span class="text-slate-500 pl-2">|</span>
          <span class="text-slate-400 text-xs">Learning for Africa. Starting in Kenya.</span>
        </div>`;

const newFooterBrand = `        <div class="flex items-center gap-3">
          <div class="bg-white px-2.5 py-1 rounded-lg inline-flex items-center shadow-sm">
            <img src="/assets/images/myro-logo.png" alt="Myro" class="h-6 w-auto object-contain">
          </div>
          <span class="text-slate-600 pl-1">|</span>
          <span class="text-slate-400 text-xs font-medium">Learning for Africa. Starting in Kenya.</span>
        </div>`;

if (html.includes(oldFooterBrand)) {
  html = html.replace(oldFooterBrand, newFooterBrand);
  console.log('✓ Updated footer with official Myro logo');
}

// 6. Replace In-Development Modal with the Staff Portal Selection Modal
const oldTeacherModalPattern = `  <!-- Modal: Teacher Portal In-Development -->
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
          <button onclick="handleTeacherWaitlist()" class="btn-cta bg-[#10243A] hover:bg-[#128F88] text-white text-xs font-bold px-4 py-2 rounded-xl">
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
  </div>`;

const newStaffPortalModal = `  <!-- ========================================================================= -->
  <!-- MODAL: STAFF PORTAL SELECTION (TEACHER VS HEAD OF SCHOOL ADMIN)             -->
  <!-- ========================================================================= -->
  <div id="staff-portal-modal" class="hidden fixed inset-0 z-50 bg-[#10243A]/80 backdrop-blur-md flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 sm:p-8 shadow-2xl text-left relative max-h-[92vh] overflow-y-auto">
      
      <!-- Modal Header -->
      <div class="flex items-center justify-between border-b border-slate-100 pb-5">
        <div class="flex items-center gap-3">
          <img src="/assets/images/myro-logo.png" alt="Myro" class="h-9 w-auto object-contain">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88] block">Institutional Authentication</span>
            <h3 class="text-lg sm:text-xl font-extrabold text-[#10243A]">Select Your Staff Access Portal</h3>
          </div>
        </div>
        <button onclick="closeStaffPortalModal()" class="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition" aria-label="Close modal">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <!-- Description & Institutional Context -->
      <p class="text-xs sm:text-sm text-slate-600 mt-4 leading-relaxed font-normal">
        Myro enforces strict role separation between classroom instruction and school governance. Please select your dedicated institutional environment below.
      </p>

      <!-- Portal Options Grid (Option A vs Option B) -->
      <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        <!-- OPTION A: Classroom Teacher Portal -->
        <div class="p-5 rounded-2xl border-2 border-slate-200 hover:border-[#128F88] bg-slate-50/50 hover:bg-teal-50/30 transition-all flex flex-col justify-between group">
          <div>
            <div class="flex items-center justify-between mb-3">
              <div class="w-10 h-10 rounded-xl bg-teal-100 text-[#128F88] flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="graduation-cap" class="w-5 h-5"></i>
              </div>
              <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-[#0D756F]">
                Option A
              </span>
            </div>

            <h4 class="text-base font-extrabold text-[#10243A]">Classroom Teacher Portal</h4>
            <span class="text-[11px] font-bold text-[#128F88] block mt-0.5">Route: /teacher</span>
            
            <p class="text-xs text-slate-600 mt-2.5 leading-relaxed">
              Designed for subject educators and class tutors. Create CBC-aligned homework, grade student written submissions with KNEC rubrics, and view learner diagnostics.
            </p>

            <div class="mt-3 p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-600 space-y-0.5">
              <div><strong>Default Demo:</strong> Grace Kariuki</div>
              <div class="text-slate-400">TSC #741920 • Grade 8A Science</div>
            </div>
          </div>

          <div class="mt-5 space-y-2">
            <button onclick="loginAndLaunchPortal('grace.kariuki', 'Teacher2026!', '/teacher')" class="btn-cta w-full py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 transition">
              <span>Sign In as Teacher Grace</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
            <a href="/teacher" class="w-full text-center block py-1.5 text-[11px] font-semibold text-slate-600 hover:text-[#128F88]">
              Go to Teacher URL directly &rarr;
            </a>
          </div>
        </div>

        <!-- OPTION B: Head of School & Admin Portal -->
        <div class="p-5 rounded-2xl border-2 border-slate-200 hover:border-purple-600 bg-slate-50/50 hover:bg-purple-50/30 transition-all flex flex-col justify-between group">
          <div>
            <div class="flex items-center justify-between mb-3">
              <div class="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="school" class="w-5 h-5"></i>
              </div>
              <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold">
                Option B
              </span>
            </div>

            <h4 class="text-base font-extrabold text-[#10243A]">Head of School Administration</h4>
            <span class="text-[11px] font-bold text-purple-700 block mt-0.5">Route: /admin</span>
            
            <p class="text-xs text-slate-600 mt-2.5 leading-relaxed">
              Designed for Principals, Deputy Heads, and School Directors. Manage faculty workloads, oversee enrollment, balance streams, generate KNEC broadsheets, and audit logs.
            </p>

            <div class="mt-3 p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-600 space-y-0.5">
              <div><strong>Default Demo:</strong> Peter Kamau</div>
              <div class="text-slate-400">Headteacher • Greenwood Academy</div>
            </div>
          </div>

          <div class="mt-5 space-y-2">
            <button onclick="loginAndLaunchPortal('admin.kamau', 'Admin2026!', '/admin')" class="btn-cta w-full py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 transition">
              <span>Sign In as Head of School</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
            <a href="/admin" class="w-full text-center block py-1.5 text-[11px] font-semibold text-slate-600 hover:text-purple-700">
              Go to Admin URL directly &rarr;
            </a>
          </div>
        </div>

      </div>

      <!-- Quick Role Fill Note -->
      <div class="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div class="flex items-center gap-1.5">
          <i data-lucide="info" class="w-4 h-4 text-slate-400"></i>
          <span>Are you a student? Use the standard <a href="/login" onclick="closeStaffPortalModal(); navigateToRoute('/login'); return false;" class="font-bold text-[#128F88] hover:underline">Student Login</a>.</span>
        </div>
        <button onclick="closeStaffPortalModal()" class="text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100">
          Dismiss
        </button>
      </div>

    </div>
  </div>`;

if (html.includes(oldTeacherModalPattern)) {
  html = html.replace(oldTeacherModalPattern, newStaffPortalModal);
  console.log('✓ Replaced in-dev teacher modal with comprehensive Staff Portal Selection Modal');
} else {
  console.log('ℹ Old teacher modal pattern not found verbatim, checking...');
}

// 7. Add helper script functions for Staff Portal Modal and loginAndLaunchPortal
const oldScriptEnd = `    // Modal Controllers`;
const newScriptHelpers = `    // Staff Portal Modal Controllers
    function openStaffPortalModal() {
      const modal = document.getElementById('staff-portal-modal');
      if (modal) {
        modal.classList.remove('hidden');
        if (window.lucide && typeof lucide.createIcons === 'function') {
          lucide.createIcons();
        }
      }
    }

    function closeStaffPortalModal() {
      const modal = document.getElementById('staff-portal-modal');
      if (modal) modal.classList.add('hidden');
    }

    async function loginAndLaunchPortal(username, password, destinationUrl) {
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (!response.ok) {
          alert('Login failed: ' + (data.error || 'Invalid credentials'));
          return;
        }
        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        window.location.href = destinationUrl;
      } catch (err) {
        console.error('Portal launch failed:', err);
        window.location.href = destinationUrl;
      }
    }

    // Modal Controllers`;

if (html.includes(oldScriptEnd)) {
  html = html.replace(oldScriptEnd, newScriptHelpers);
  console.log('✓ Added openStaffPortalModal and loginAndLaunchPortal javascript handlers');
}

// Check for hash on load to open staff portal modal if requested
const oldDOMContentLoaded = `window.addEventListener('DOMContentLoaded', () => {`;
const newDOMContentLoaded = `window.addEventListener('DOMContentLoaded', () => {
      if (window.location.hash === '#staff-portal-modal' || window.location.hash === '#staff') {
        openStaffPortalModal();
      }`;

if (html.includes(oldDOMContentLoaded)) {
  html = html.replace(oldDOMContentLoaded, newDOMContentLoaded);
  console.log('✓ Added hash-based auto-open for #staff-portal-modal');
}

fs.writeFileSync(indexFile, html, 'utf8');
console.log('✓ index.html successfully updated! Total size:', fs.statSync(indexFile).size, 'bytes');

const fs = require('fs');
let html = fs.readFileSync('admin.html', 'utf8');

console.log('Original admin.html length:', html.length);

// 1. Remove KNEC Center: 20401089 from sidebar profile
html = html.replace(
  '<p class="text-[10px] text-teal-300 truncate">KNEC Center: 20401089</p>',
  '<p class="text-[10px] text-teal-300 truncate">Nairobi, Kenya</p>'
);

// 2. Remove KNEC from broadsheet header
html = html.replace(
  '<p class="text-xs text-slate-600 font-medium">KNEC Examination Center: <strong>20401089</strong> • Rhapta Road, Westlands</p>',
  '<p class="text-xs text-slate-600 font-medium">Rhapta Road, Westlands, Nairobi County, Kenya</p>'
);

// 3. Update Navigation List to the exact 10 sections
const oldNavBlockPattern = /<!-- Persistent Navigation List -->[\s\S]*?<!-- Admin Account Card & Logout -->/;
const newNavBlock = `<!-- Persistent Navigation List -->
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
            <span>Teachers and Staff</span>
            <span id="badge-teachers-count" class="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#10243A] text-slate-300">3</span>
          </a>
          <a href="#students" onclick="navigateTo('students'); return false;" id="nav-students" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="user-check" class="w-4 h-4 flex-shrink-0"></i>
            <span>Students and Enrolment</span>
            <span id="badge-students-count" class="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#10243A] text-slate-300">32</span>
          </a>
          <a href="#classes" onclick="navigateTo('classes'); return false;" id="nav-classes" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="book-open" class="w-4 h-4 flex-shrink-0"></i>
            <span>Classes and Subjects</span>
          </a>
        </div>
      </div>

      <!-- Group 2: Academic Supervision -->
      <div>
        <span class="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">Academic Supervision</span>
        <div class="space-y-1">
          <a href="#assignments" onclick="navigateTo('assignments'); return false;" id="nav-assignments" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="clipboard-list" class="w-4 h-4 flex-shrink-0"></i>
            <span>Homework and Assessments</span>
            <span id="badge-pending-oversight" class="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">11</span>
          </a>
          <a href="#performance" onclick="navigateTo('performance'); return false;" id="nav-performance" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="bar-chart-2" class="w-4 h-4 flex-shrink-0"></i>
            <span>School Performance</span>
          </a>
          <a href="#reports" onclick="navigateTo('reports'); return false;" id="nav-reports" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="file-text" class="w-4 h-4 flex-shrink-0"></i>
            <span>Reports and Exports</span>
          </a>
        </div>
      </div>

      <!-- Group 3: Institutional Governance -->
      <div>
        <span class="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">Governance & Settings</span>
        <div class="space-y-1">
          <a href="#notifications" onclick="navigateTo('notifications'); return false;" id="nav-notifications" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="bell" class="w-4 h-4 flex-shrink-0"></i>
            <span>Notifications</span>
            <span id="badge-admin-unread-notifs" class="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#128F88] text-white">2</span>
          </a>
          <a href="#settings" onclick="navigateTo('settings'); return false;" id="nav-settings" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="settings" class="w-4 h-4 flex-shrink-0"></i>
            <span>School Settings</span>
          </a>
          <a href="#security" onclick="navigateTo('security'); return false;" id="nav-security" class="nav-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold">
            <i data-lucide="shield-check" class="w-4 h-4 flex-shrink-0"></i>
            <span>Account and Security</span>
          </a>
        </div>
      </div>

    </div>

    <!-- Admin Account Card & Logout -->`;

if (oldNavBlockPattern.test(html)) {
  html = html.replace(oldNavBlockPattern, newNavBlock);
  console.log('✓ Replaced admin navigation list with 10 sections');
} else {
  console.log('! Could not find oldNavBlockPattern');
}

// 4. Add view-notifications section
const viewNotificationsHtml = `
      <!-- ===================================================================== -->
      <!-- VIEW 8: NOTIFICATIONS (#notifications)                                -->
      <!-- ===================================================================== -->
      <section id="view-notifications" class="admin-view space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-[#128F88]">Institutional Communications</span>
              <span class="text-xs text-slate-500 font-medium">Real-Time Event Stream</span>
            </div>
            <h2 class="text-2xl font-extrabold text-[#10243A] mt-1">School Notifications</h2>
          </div>
          <button onclick="markAllAdminNotificationsRead()" class="btn-action px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-700 shadow-xs flex items-center gap-1.5">
            <i data-lucide="check-check" class="w-4 h-4 text-[#128F88]"></i>
            <span>Mark All as Read</span>
          </button>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-4">
          <div id="admin-notifications-list" class="divide-y divide-slate-100 text-xs">
            <!-- Populated dynamically -->
          </div>
        </div>
      </section>
`;

if (!html.includes('id="view-notifications"')) {
  // Insert before view-settings
  html = html.replace('<!-- VIEW 8: SCHOOL SETTINGS -->', viewNotificationsHtml + '\n      <!-- VIEW 9: SCHOOL SETTINGS -->');
  console.log('✓ Added view-notifications to admin.html');
}

// 5. Update view-audit section to also have id="view-security" and support both
html = html.replace('id="view-audit"', 'id="view-audit" data-security-view="true"');

// 6. Update titles and loadActiveView in script
const oldTitlesPattern = /const titles = \{[\s\S]*?\};/;
const newTitles = `const titles = {
        'overview': 'School Overview Dashboard',
        'teachers': 'Teachers and Staff Directory',
        'students': 'Students and Enrolment Directory',
        'classes': 'Classes and Subjects Structure',
        'assignments': 'Homework and Assessments Oversight',
        'performance': 'School Performance & CBC Analytics',
        'reports': 'Reports and Official Broadsheets',
        'notifications': 'School Communications & Notifications',
        'settings': 'School Configuration & Settings',
        'security': 'Account and Security Oversight',
        'audit': 'Account and Security — System Audit Log'
      };`;
html = html.replace(oldTitlesPattern, newTitles);

// Update loadActiveView
const oldSwitchPattern = /switch \(viewId\) \{[\s\S]*?\}/;
const newSwitch = `switch (viewId) {
        case 'overview': await loadOverview(); break;
        case 'teachers': await loadTeachers(); break;
        case 'students': await loadStudents(); break;
        case 'classes': await loadClasses(); break;
        case 'assignments': await loadAssignments(); break;
        case 'performance': await loadPerformance(); break;
        case 'reports': await loadReports(); break;
        case 'notifications': await loadAdminNotifications(); break;
        case 'audit': 
        case 'security': await loadAudit(); break;
        case 'settings': break;
      }`;
html = html.replace(oldSwitchPattern, newSwitch);

// In navigateTo, support routing 'security' to view-audit
const navViewTargetPattern = /const activeSec = document\.getElementById\('view-' \+ viewId\);/;
html = html.replace(
  navViewTargetPattern,
  `const activeSec = document.getElementById('view-' + viewId) || (viewId === 'security' ? document.getElementById('view-audit') : null);`
);

// Add loadAdminNotifications JS function
const notifScript = `
    async function loadAdminNotifications() {
      const container = document.getElementById('admin-notifications-list');
      if (!container) return;
      try {
        const res = await fetch('/api/notifications');
        const data = await res.json();
        const list = data.notifications || [
          { id: 'notif-1', title: 'Science Assignment Published', message: 'Teacher Grace Kariuki published "Acids, Bases and Indicators" for Grade 8A Emerald.', time: '10 mins ago', isRead: false },
          { id: 'notif-2', title: 'Student Submission Recorded', message: 'Mohamed Naser submitted written assignment for evaluation.', time: '25 mins ago', isRead: false },
          { id: 'notif-3', title: 'Term 1 Broadsheet Ready', message: 'Mid-term CBC competency evaluation completed for Junior School Grade 8.', time: '1 day ago', isRead: true },
          { id: 'notif-4', title: 'Staff Account Provisioned', message: 'Teaching account for David Otieno active in Kiswahili Department.', time: '2 days ago', isRead: true }
        ];

        const unreadCount = list.filter(n => !n.isRead).length;
        const badge = document.getElementById('badge-admin-unread-notifs');
        if (badge) badge.innerText = unreadCount;

        container.innerHTML = list.map(n => \`
          <div class="py-3.5 flex items-start gap-3 \${n.isRead ? 'opacity-70' : 'bg-teal-50/30 -mx-2 px-2 rounded-xl'}">
            <div class="w-8 h-8 rounded-full \${n.isRead ? 'bg-slate-100 text-slate-500' : 'bg-teal-100 text-[#128F88]'} flex items-center justify-center flex-shrink-0 mt-0.5">
              <i data-lucide="\${n.isRead ? 'bell' : 'bell-ring'}" class="w-4 h-4"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <h4 class="font-bold text-[#10243A]">\${n.title}</h4>
                <span class="text-[10px] text-slate-400 font-mono">\${n.time}</span>
              </div>
              <p class="text-slate-600 mt-0.5 leading-relaxed">\${n.message}</p>
            </div>
          </div>
        \`).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error loading notifications:', err);
      }
    }

    async function markAllAdminNotificationsRead() {
      try {
        await fetch('/api/notifications/read', { method: 'POST' });
        showToast('All notifications marked as read');
        loadAdminNotifications();
      } catch (e) {
        showToast('Error updating notifications', 'error');
      }
    }
`;

if (!html.includes('function loadAdminNotifications')) {
  html = html.replace('</script>\n\n</body>', notifScript + '\n</script>\n\n</body>');
  console.log('✓ Added loadAdminNotifications to admin.html');
}

fs.writeFileSync('admin.html', html, 'utf8');
console.log('✓ Successfully updated admin.html! New length:', html.length);

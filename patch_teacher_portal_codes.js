const fs = require('fs');

let html = fs.readFileSync('teacher.html', 'utf8');

// 1. Locate #view-classes header to inject the Joining Codes card
const targetHeader = `<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">My Classes</h1>
            <p class="text-sm text-slate-600 mt-0.5">Manage class rosters, homework distribution, assessment records, and curriculum coverage.</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-xs text-slate-500 font-medium">Term 1 2026 Academic Period</span>
          </div>
        </div>`;

const joiningCodesCard = `<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#10243A]">My Classes</h1>
            <p class="text-sm text-slate-600 mt-0.5">Manage class rosters, homework distribution, assessment records, and curriculum coverage.</p>
          </div>
          <div class="flex items-center gap-3">
            <button onclick="openCreateInviteModal()" class="btn-action px-3.5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition">
              <i data-lucide="key" class="w-3.5 h-3.5"></i>
              <span>Generate Class Joining Code</span>
            </button>
            <span class="text-xs text-slate-500 font-medium hidden sm:inline">Term 1 2026</span>
          </div>
        </div>

        <!-- =================================================================== -->
        <!-- CLASS JOINING CODES (Official Student Enrolment Codes)              -->
        <!-- =================================================================== -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-panel p-5 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">School-Issued Joining Codes</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">Server Verified</span>
              </div>
              <p class="text-xs text-slate-500 mt-0.5">Distribute these official codes to your students. Only students with a valid code can connect to your classes.</p>
            </div>
            <button onclick="loadTeacherJoiningCodes()" class="text-xs text-slate-500 hover:text-[#128F88] flex items-center gap-1 font-semibold self-start sm:self-auto">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Refresh Codes</span>
            </button>
          </div>

          <!-- Codes Table -->
          <div class="overflow-x-auto border border-slate-200/80 rounded-xl">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200/80">
                <tr>
                  <th class="py-2.5 px-4">Joining Code</th>
                  <th class="py-2.5 px-4">Class Stream</th>
                  <th class="py-2.5 px-4">Subject</th>
                  <th class="py-2.5 px-4 text-center">Enrolled / Cap</th>
                  <th class="py-2.5 px-4">Expires</th>
                  <th class="py-2.5 px-4 text-center">Status</th>
                  <th class="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="teacher-joining-codes-tbody" class="divide-y divide-slate-100 text-slate-700">
                <tr><td colspan="7" class="py-4 text-center text-slate-400">Loading authorized joining codes...</td></tr>
              </tbody>
            </table>
          </div>
        </div>`;

if (html.includes(targetHeader)) {
  html = html.replace(targetHeader, joiningCodesCard);
  console.log('✓ Added Joining Codes Card to #view-classes in teacher.html');
} else {
  console.log('! targetHeader not found in teacher.html');
}

// 2. Add Create Joining Code Modal before </body>
const createInviteModal = `
  <!-- CREATE JOINING CODE MODAL -->
  <div id="modal-create-invite" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 hidden">
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-left space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center font-bold">
            <i data-lucide="key" class="w-4 h-4"></i>
          </div>
          <h3 class="text-base font-extrabold text-[#10243A]">Generate Class Joining Code</h3>
        </div>
        <button onclick="closeCreateInviteModal()" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleCreateInviteCode(event)" class="space-y-3.5 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1" for="modal-invite-class">Select Class Stream *</label>
          <select id="modal-invite-class" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-[#128F88]">
            <option value="class-8a">Grade 8A Emerald — Integrated Science</option>
            <option value="class-8b">Grade 8B Topaz — Kiswahili & Fasihi</option>
            <option value="class-7b">Grade 7B Sapphire — Integrated Science</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1" for="modal-invite-days">Validity Period *</label>
            <select id="modal-invite-days" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-[#128F88]">
              <option value="7">7 Days</option>
              <option value="14">14 Days</option>
              <option value="30" selected>30 Days</option>
              <option value="90">Full Term (90 Days)</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1" for="modal-invite-max">Max Enrolments</label>
            <input id="modal-invite-max" type="number" min="1" max="100" value="40" class="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-[#128F88]" />
          </div>
        </div>

        <div class="p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 leading-relaxed text-[11px]">
          <span class="font-bold">Automatic Prefixing:</span> Codes follow the institutional standard <span class="font-mono font-bold">GWA-[STREAM]-[YEAR]</span>.
        </div>

        <div class="pt-2 flex items-center justify-end gap-2.5">
          <button type="button" onclick="closeCreateInviteModal()" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold">
            Cancel
          </button>
          <button type="submit" id="btn-submit-create-invite" class="px-5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold transition flex items-center gap-1.5">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Issue Code</span>
          </button>
        </div>
      </form>
    </div>
  </div>
`;

if (!html.includes('id="modal-create-invite"')) {
  html = html.replace('</body>', createInviteModal + '\n</body>');
  console.log('✓ Injected modal-create-invite into teacher.html');
}

// 3. Add script controller functions into teacher.html
const inviteScriptBlock = `
    // =========================================================================
    // CLASS JOINING CODES CONTROLLER (TEACHER PORTAL)
    // =========================================================================
    var teacherJoiningCodes = [];

    async function loadTeacherJoiningCodes() {
      var tbody = document.getElementById('teacher-joining-codes-tbody');
      if (!tbody) return;

      try {
        var res = await fetch('/api/teacher/invitations');
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load codes');

        teacherJoiningCodes = data.invitations || [];
        renderTeacherJoiningCodes();
      } catch (e) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-4 text-center text-rose-500">Error loading joining codes: ' + e.message + '</td></tr>';
      }
    }

    function renderTeacherJoiningCodes() {
      var tbody = document.getElementById('teacher-joining-codes-tbody');
      if (!tbody) return;

      if (teacherJoiningCodes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-slate-400">No active joining codes issued. Click "Generate Class Joining Code" to create one.</td></tr>';
        return;
      }

      tbody.innerHTML = teacherJoiningCodes.map(function(inv) {
        var isExpired = inv.expiresAt && new Date(inv.expiresAt) < new Date();
        var statusBadge = inv.active && !isExpired
          ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Active</span>'
          : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">' + (isExpired ? 'Expired' : 'Revoked') + '</span>';

        return '<tr class="hover:bg-slate-50 transition">' +
          '<td class="py-3 px-4 font-mono font-extrabold text-[#10243A] text-sm tracking-wider flex items-center gap-2">' +
            '<span>' + inv.code + '</span>' +
            '<button onclick="copyCodeToClipboard(\\'' + inv.code + '\\')" title="Copy to clipboard" class="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-[#128F88]">' +
              '<i data-lucide="copy" class="w-3.5 h-3.5"></i>' +
            '</button>' +
          '</td>' +
          '<td class="py-3 px-4 font-bold text-slate-800">' + (inv.className || inv.stream || 'Class Stream') + '</td>' +
          '<td class="py-3 px-4 text-slate-600">' + (inv.subject || 'All Subjects') + '</td>' +
          '<td class="py-3 px-4 text-center font-semibold text-slate-700">' + (inv.usesCount || 0) + ' / ' + (inv.maxUses || 40) + '</td>' +
          '<td class="py-3 px-4 text-slate-500 text-[11px]">' + (inv.expiresAt ? new Date(inv.expiresAt).toLocaleDateString() : 'End of Term') + '</td>' +
          '<td class="py-3 px-4 text-center">' + statusBadge + '</td>' +
          '<td class="py-3 px-4 text-right">' +
            (inv.active && !isExpired
              ? '<button onclick="revokeTeacherCode(\\'' + inv.code + '\\')" class="px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 font-bold text-[11px] border border-rose-200 transition">Revoke</button>'
              : '<span class="text-slate-400 text-[11px]">—</span>') +
          '</td>' +
        '</tr>';
      }).join('');

      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
    }

    function openCreateInviteModal() {
      var modal = document.getElementById('modal-create-invite');
      if (modal) {
        modal.classList.remove('hidden');
        if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
      }
    }

    function closeCreateInviteModal() {
      var modal = document.getElementById('modal-create-invite');
      if (modal) modal.classList.add('hidden');
    }

    async function handleCreateInviteCode(e) {
      e.preventDefault();
      var classId = document.getElementById('modal-invite-class').value;
      var days = parseInt(document.getElementById('modal-invite-days').value, 10);
      var maxUses = parseInt(document.getElementById('modal-invite-max').value, 10);
      var btn = document.getElementById('btn-submit-create-invite');

      btn.disabled = true;
      btn.innerText = 'Issuing...';

      try {
        var res = await fetch('/api/teacher/invitations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ classId: classId, expiryDays: days, maxUses: maxUses })
        });
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create code');

        closeCreateInviteModal();
        btn.disabled = false;
        btn.innerHTML = '<i data-lucide="plus" class="w-4 h-4"></i><span>Issue Code</span>';
        if (typeof showToast === 'function') {
          showToast('✓ Generated code: ' + data.invitation.code, 'success');
        }
        await loadTeacherJoiningCodes();
      } catch (err) {
        btn.disabled = false;
        btn.innerHTML = '<i data-lucide="plus" class="w-4 h-4"></i><span>Issue Code</span>';
        alert(err.message);
      }
    }

    async function revokeTeacherCode(code) {
      if (!confirm('Are you sure you want to revoke code ' + code + '? New students will not be able to use it.')) return;
      try {
        var res = await fetch('/api/teacher/invitations/revoke', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code })
        });
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to revoke');
        if (typeof showToast === 'function') showToast('Code ' + code + ' revoked.', 'success');
        await loadTeacherJoiningCodes();
      } catch (err) {
        alert(err.message);
      }
    }

    function copyCodeToClipboard(code) {
      navigator.clipboard.writeText(code).then(function() {
        if (typeof showToast === 'function') showToast('✓ Code ' + code + ' copied to clipboard!', 'success');
        else alert('Code ' + code + ' copied to clipboard!');
      }).catch(function() {
        prompt('Copy this code:', code);
      });
    }

    window.loadTeacherJoiningCodes = loadTeacherJoiningCodes;
    window.openCreateInviteModal = openCreateInviteModal;
    window.closeCreateInviteModal = closeCreateInviteModal;
    window.handleCreateInviteCode = handleCreateInviteCode;
    window.revokeTeacherCode = revokeTeacherCode;
    window.copyCodeToClipboard = copyCodeToClipboard;

    // Load codes on start
    setTimeout(loadTeacherJoiningCodes, 500);
`;

const oldScriptEnd = '</script>';
html = html.replace(oldScriptEnd, inviteScriptBlock + '\n' + oldScriptEnd);

fs.writeFileSync('teacher.html', html, 'utf8');
console.log('Finished updating teacher.html with Joining Codes management');

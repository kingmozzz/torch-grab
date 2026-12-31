const fs = require('fs');

let html = fs.readFileSync('admin.html', 'utf8');

// 1. Target line in view-students after table
const targetAnchor = `        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 4: CLASSES & SUBJECTS CONFIGURATION                              -->`;

const institutionalCodesCard = `        </div>

        <!-- =================================================================== -->
        <!-- INSTITUTIONAL JOINING CODES (School-Wide Enrolment Access Keys)     -->
        <!-- =================================================================== -->
        <div class="bg-white rounded-3xl border border-slate-200 shadow-card p-5 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-[#128F88]">Institutional Enrolment Control</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">School Admin Authority</span>
              </div>
              <h3 class="text-base font-extrabold text-[#10243A] mt-0.5">Active Class Joining Codes</h3>
              <p class="text-xs text-slate-500 mt-0.5">Manage and audit all school-issued joining codes across streams and faculty members.</p>
            </div>
            <div class="flex items-center gap-2 self-start sm:self-auto">
              <button onclick="loadAdminJoiningCodes()" class="text-xs text-slate-500 hover:text-[#128F88] font-semibold flex items-center gap-1">
                <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
                <span>Refresh</span>
              </button>
              <button onclick="openModal('modal-admin-create-invite')" class="btn-action px-3.5 py-1.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition">
                <i data-lucide="key" class="w-3.5 h-3.5"></i>
                <span>Issue Institutional Code</span>
              </button>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-y border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th class="py-2.5 px-3">Joining Code</th>
                  <th class="py-2.5 px-3">Class Stream</th>
                  <th class="py-2.5 px-3">Assigned Faculty</th>
                  <th class="py-2.5 px-3 text-center">Enrolled / Cap</th>
                  <th class="py-2.5 px-3">Expiry Date</th>
                  <th class="py-2.5 px-3 text-center">Status</th>
                  <th class="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="admin-joining-codes-tbody" class="divide-y divide-slate-100">
                <tr><td colspan="7" class="py-4 text-center text-slate-400">Loading institutional joining codes...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ===================================================================== -->
      <!-- VIEW 4: CLASSES & SUBJECTS CONFIGURATION                              -->`;

if (html.includes(targetAnchor)) {
  html = html.replace(targetAnchor, institutionalCodesCard);
  console.log('✓ Added Institutional Joining Codes card to admin.html');
} else {
  console.log('! targetAnchor not found in admin.html');
}

// 2. Add Modal for Admin Create Joining Code before </body>
const adminInviteModal = `
  <!-- MODAL: ADMIN ISSUE JOINING CODE -->
  <div id="modal-admin-create-invite" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 hidden">
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-left space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center font-bold">
            <i data-lucide="key" class="w-4 h-4"></i>
          </div>
          <h3 class="text-base font-extrabold text-[#10243A]">Issue Institutional Joining Code</h3>
        </div>
        <button onclick="closeModal('modal-admin-create-invite')" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleAdminCreateInvite(event)" class="space-y-3.5 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1" for="admin-modal-invite-class">Select Class Stream *</label>
          <select id="admin-modal-invite-class" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-[#128F88]">
            <option value="class-8a">Grade 8A Emerald — Integrated Science (Grace Kariuki)</option>
            <option value="class-8b">Grade 8B Topaz — Kiswahili & Fasihi (Grace Kariuki)</option>
            <option value="class-7b">Grade 7B Sapphire — Integrated Science (David Otieno)</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1" for="admin-modal-invite-days">Validity Period *</label>
            <select id="admin-modal-invite-days" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-[#128F88]">
              <option value="7">7 Days</option>
              <option value="14">14 Days</option>
              <option value="30" selected>30 Days</option>
              <option value="90">Full Term (90 Days)</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1" for="admin-modal-invite-max">Max Enrolments</label>
            <input id="admin-modal-invite-max" type="number" min="1" max="200" value="45" class="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-[#128F88]" />
          </div>
        </div>

        <div class="p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 leading-relaxed text-[11px]">
          <span class="font-bold">Administrative Override:</span> The Head of School can issue or revoke codes for any stream in Greenwood Academy.
        </div>

        <div class="pt-2 flex items-center justify-end gap-2.5">
          <button type="button" onclick="closeModal('modal-admin-create-invite')" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold">
            Cancel
          </button>
          <button type="submit" id="btn-admin-submit-invite" class="px-5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold transition flex items-center gap-1.5">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Issue Code</span>
          </button>
        </div>
      </form>
    </div>
  </div>
`;

if (!html.includes('id="modal-admin-create-invite"')) {
  html = html.replace('</body>', adminInviteModal + '\n</body>');
  console.log('✓ Injected modal-admin-create-invite into admin.html');
}

// 3. Add script controller functions into admin.html
const adminScriptBlock = `
    // =========================================================================
    // INSTITUTIONAL JOINING CODES CONTROLLER (ADMIN PORTAL)
    // =========================================================================
    var adminJoiningCodes = [];

    async function loadAdminJoiningCodes() {
      var tbody = document.getElementById('admin-joining-codes-tbody');
      if (!tbody) return;

      try {
        var res = await fetch('/api/admin/invitations');
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load codes');

        adminJoiningCodes = data.invitations || [];
        renderAdminJoiningCodes();
      } catch (e) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-4 text-center text-rose-500">Error loading institutional codes: ' + e.message + '</td></tr>';
      }
    }

    function renderAdminJoiningCodes() {
      var tbody = document.getElementById('admin-joining-codes-tbody');
      if (!tbody) return;

      if (adminJoiningCodes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-slate-400">No active institutional joining codes found.</td></tr>';
        return;
      }

      tbody.innerHTML = adminJoiningCodes.map(function(inv) {
        var isExpired = inv.expiresAt && new Date(inv.expiresAt) < new Date();
        var statusBadge = inv.active && !isExpired
          ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Active</span>'
          : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">' + (isExpired ? 'Expired' : 'Revoked') + '</span>';

        return '<tr class="hover:bg-slate-50 transition">' +
          '<td class="py-2.5 px-3 font-mono font-extrabold text-[#10243A] text-xs tracking-wider flex items-center gap-1.5">' +
            '<span>' + inv.code + '</span>' +
            '<button onclick="copyAdminCode(\\'' + inv.code + '\\')" title="Copy code" class="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-[#128F88]">' +
              '<i data-lucide="copy" class="w-3.5 h-3.5"></i>' +
            '</button>' +
          '</td>' +
          '<td class="py-2.5 px-3 font-bold text-slate-800">' + (inv.className || inv.stream || 'Class Stream') + '</td>' +
          '<td class="py-2.5 px-3 text-slate-600">' + (inv.teacherName || 'Faculty Member') + '</td>' +
          '<td class="py-2.5 px-3 text-center font-semibold text-slate-700">' + (inv.usesCount || 0) + ' / ' + (inv.maxUses || 40) + '</td>' +
          '<td class="py-2.5 px-3 text-slate-500 text-[11px]">' + (inv.expiresAt ? new Date(inv.expiresAt).toLocaleDateString() : 'End of Term') + '</td>' +
          '<td class="py-2.5 px-3 text-center">' + statusBadge + '</td>' +
          '<td class="py-2.5 px-3 text-right">' +
            (inv.active && !isExpired
              ? '<button onclick="revokeAdminCode(\\'' + inv.code + '\\')" class="px-2 py-0.5 rounded-lg text-rose-600 hover:bg-rose-50 font-bold text-[11px] border border-rose-200 transition">Revoke</button>'
              : '<span class="text-slate-400 text-[11px]">—</span>') +
          '</td>' +
        '</tr>';
      }).join('');

      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
    }

    async function handleAdminCreateInvite(e) {
      e.preventDefault();
      var classId = document.getElementById('admin-modal-invite-class').value;
      var days = parseInt(document.getElementById('admin-modal-invite-days').value, 10);
      var maxUses = parseInt(document.getElementById('admin-modal-invite-max').value, 10);
      var btn = document.getElementById('btn-admin-submit-invite');

      btn.disabled = true;
      btn.innerText = 'Issuing...';

      try {
        var res = await fetch('/api/admin/invitations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ classId: classId, expiryDays: days, maxUses: maxUses })
        });
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create code');

        closeModal('modal-admin-create-invite');
        btn.disabled = false;
        btn.innerHTML = '<i data-lucide="plus" class="w-4 h-4"></i><span>Issue Code</span>';
        if (typeof showToast === 'function') {
          showToast('✓ Issued institutional code: ' + data.invitation.code, 'success');
        }
        await loadAdminJoiningCodes();
      } catch (err) {
        btn.disabled = false;
        btn.innerHTML = '<i data-lucide="plus" class="w-4 h-4"></i><span>Issue Code</span>';
        alert(err.message);
      }
    }

    async function revokeAdminCode(code) {
      if (!confirm('Revoke institutional code ' + code + '? Enrolment for this code will be immediately blocked.')) return;
      try {
        var res = await fetch('/api/admin/invitations/revoke', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code })
        });
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to revoke');
        if (typeof showToast === 'function') showToast('Code ' + code + ' revoked.', 'success');
        await loadAdminJoiningCodes();
      } catch (err) {
        alert(err.message);
      }
    }

    function copyAdminCode(code) {
      navigator.clipboard.writeText(code).then(function() {
        if (typeof showToast === 'function') showToast('✓ Code ' + code + ' copied to clipboard!', 'success');
        else alert('Code ' + code + ' copied to clipboard!');
      }).catch(function() {
        prompt('Copy code:', code);
      });
    }

    window.loadAdminJoiningCodes = loadAdminJoiningCodes;
    window.handleAdminCreateInvite = handleAdminCreateInvite;
    window.revokeAdminCode = revokeAdminCode;
    window.copyAdminCode = copyAdminCode;

    // Load admin codes on start
    setTimeout(loadAdminJoiningCodes, 600);
`;

const oldAdminScriptEnd = '</script>';
html = html.replace(oldAdminScriptEnd, adminScriptBlock + '\n' + oldAdminScriptEnd);

fs.writeFileSync('admin.html', html, 'utf8');
console.log('Finished updating admin.html with Institutional Joining Codes management');

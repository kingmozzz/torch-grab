const fs = require('fs');

let html = fs.readFileSync('parent.html', 'utf8');

// 1. Add "Connect Learner" button to header
const headerTarget = `        <button onclick="handleLogout()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          <span>Sign Out</span>
        </button>`;

const newHeader = `        <button onclick="openRedeemModal()" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition shadow-sm">
          <i data-lucide="link" class="w-3.5 h-3.5"></i>
          <span>Connect Learner</span>
        </button>

        <button onclick="handleLogout()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          <span>Sign Out</span>
        </button>`;

html = html.replace(headerTarget, newHeader);

// 2. Add Unlink button to student badge card
const badgeCardTarget = `          <div>
            <div class="text-sm font-extrabold text-[#10243A]" id="student-card-name">Student Account</div>
            <div class="text-xs text-slate-500 font-medium" id="student-card-grade">CBC Junior School</div>
            <div class="text-[11px] font-bold text-[#128F88] mt-0.5" id="student-card-country">Kenya Curriculum (KICD)</div>
          </div>
        </div>`;

const newBadgeCard = `          <div class="flex-1 min-w-0">
            <div class="text-sm font-extrabold text-[#10243A] truncate" id="student-card-name">Student Account</div>
            <div class="text-xs text-slate-500 font-medium" id="student-card-grade">CBC Junior School</div>
            <div class="text-[11px] font-bold text-[#128F88] mt-0.5" id="student-card-country">Kenya Curriculum (KICD)</div>
          </div>
          <button onclick="handleRevokeParentLink()" title="Revoke parent link" class="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition border border-transparent hover:border-rose-200">
            <i data-lucide="unlink" class="w-4 h-4"></i>
          </button>
        </div>`;

html = html.replace(badgeCardTarget, newBadgeCard);

// 3. Add Modal Markup before </body>
const modalMarkup = `
  <!-- CONNECT LEARNER WITH CODE MODAL -->
  <div id="modal-redeem-code" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 hidden">
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-left space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center font-bold">
            <i data-lucide="key" class="w-4 h-4"></i>
          </div>
          <h3 class="text-base font-extrabold text-[#10243A]">Connect Learner Account</h3>
        </div>
        <button onclick="closeRedeemModal()" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="handleRedeemCode(event)" class="space-y-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1" for="redeem-code-input">Enter 14-Character Parent Linking Code *</label>
          <input id="redeem-code-input" type="text" required placeholder="e.g. PAR-KING-E39A" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono font-bold tracking-wider uppercase text-slate-900 text-sm focus:outline-none focus:border-[#128F88]" />
        </div>

        <div id="redeem-verification-box" class="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-[11px] leading-relaxed">
          <div class="font-bold flex items-center gap-1.5">
            <i data-lucide="shield-check" class="w-4 h-4 text-[#128F88]"></i>
            <span>Privacy-Preserving Verification</span>
          </div>
          <div class="mt-1 text-slate-600">
            Ask your child to open <span class="font-bold font-mono">Independent Learning &rarr; Linked Parent Account</span> to generate this code.
          </div>
        </div>

        <div class="pt-2 flex items-center justify-end gap-2.5">
          <button type="button" onclick="closeRedeemModal()" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold">
            Cancel
          </button>
          <button type="submit" id="btn-submit-redeem" class="px-5 py-2 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-bold transition flex items-center gap-1.5">
            <i data-lucide="link" class="w-4 h-4"></i>
            <span>Connect & View Progress</span>
          </button>
        </div>
      </form>
    </div>
  </div>
`;

html = html.replace('</body>', modalMarkup + '\n</body>');

// 4. Add JavaScript functions for modal & link operations
const newJs = `
    function openRedeemModal() {
      const m = document.getElementById('modal-redeem-code');
      if (m) {
        m.classList.remove('hidden');
        if (window.lucide) window.lucide.createIcons();
      }
    }

    function closeRedeemModal() {
      const m = document.getElementById('modal-redeem-code');
      if (m) m.classList.add('hidden');
    }

    async function handleRedeemCode(e) {
      e.preventDefault();
      const code = document.getElementById('redeem-code-input').value.trim().toUpperCase();
      const btn = document.getElementById('btn-submit-redeem');

      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="inline-block animate-spin mr-1">&#9696;</span> Connecting...';
      }

      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': 'Bearer ' + token } : {})
        };
        const res = await fetch('/api/parent/link/redeem', {
          method: 'POST',
          headers,
          body: JSON.stringify({ code })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to redeem linking code');

        alert(data.message || 'Successfully linked to student!');
        closeRedeemModal();
        e.target.reset();
        await loadParentDashboard();
      } catch (err) {
        alert('Linking Error: ' + err.message);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i data-lucide="link" class="w-4 h-4"></i><span>Connect & View Progress</span>';
          if (window.lucide) window.lucide.createIcons();
        }
      }
    }

    async function handleRevokeParentLink() {
      if (!confirm('Are you sure you want to disconnect from this learner? You will no longer receive their progress updates.')) {
        return;
      }

      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': 'Bearer ' + token } : {})
        };
        const res = await fetch('/api/parent/link/revoke', {
          method: 'POST',
          headers,
          body: JSON.stringify({})
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to revoke link');

        alert('Link disconnected.');
        await loadParentDashboard();
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
`;

const scriptEnd = html.lastIndexOf('</script>');
html = html.substring(0, scriptEnd) + newJs + '\n' + html.substring(scriptEnd);

fs.writeFileSync('parent.html', html, 'utf8');
console.log('parent.html successfully updated with connect and revoke functionality!');

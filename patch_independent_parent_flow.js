const fs = require('fs');

let html = fs.readFileSync('independent.html', 'utf8');

// Find current #view-parent
const vpStart = html.indexOf('<div id="view-parent"');
const vpEnd = html.indexOf('<!-- =================================================================== -->\n        <!-- VIEW 11: SETTINGS', vpStart);

if (vpStart === -1 || vpEnd === -1) {
  console.error('Could not locate view-parent bounds!');
  process.exit(1);
}

const newViewParent = `<div id="view-parent" class="view-container hidden h-full overflow-y-auto px-6 py-6 space-y-6">
          <div class="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 class="text-xl font-extrabold text-surface-900 dark:text-white">Linked Parent Account</h2>
              <p class="text-xs text-surface-500">Privacy-preserving educational summary for parents and home mentors.</p>
            </div>
            <div id="parent-status-pill-container">
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                Checking status...
              </span>
            </div>
          </div>

          <!-- Dynamic Linking Status Card -->
          <div id="parent-linking-action-card" class="rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 p-5 sm:p-6 shadow-card">
            <!-- Rendered by JS -->
          </div>

          <!-- Summary Digest -->
          <div class="rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 p-5 sm:p-6 shadow-card space-y-4">
            <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Weekly Summary Digest Shared with Parent</h3>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                <span class="text-[10px] font-bold uppercase text-surface-400">Total Learning Time</span>
                <div class="text-lg font-extrabold text-teal-600 font-mono mt-0.5" id="parent-stat-time">3.25 Hours</div>
                <span class="text-[10px] text-surface-500">Verified study sessions</span>
              </div>
              <div class="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                <span class="text-[10px] font-bold uppercase text-surface-400">Active Consistency</span>
                <div class="text-lg font-extrabold text-amber-600 font-mono mt-0.5" id="parent-stat-streak">5 Consecutive Days</div>
                <span class="text-[10px] text-surface-500">Habit goal met</span>
              </div>
              <div class="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                <span class="text-[10px] font-bold uppercase text-surface-400">Skills Mastered</span>
                <div class="text-lg font-extrabold text-purple-600 font-mono mt-0.5" id="parent-stat-skills">8 Competencies</div>
                <span class="text-[10px] text-surface-500">Mathematics & Science</span>
              </div>
            </div>
          </div>

          <!-- Home Discussion Prompts -->
          <div class="rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 p-5 sm:p-6 shadow-card space-y-3">
            <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Support at Home & Questions to Ask</h3>
            <div class="space-y-2.5 text-xs text-surface-600 dark:text-surface-300">
              <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-100 dark:border-surface-800 flex items-start gap-2.5">
                <i data-lucide="help-circle" class="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5"></i>
                <p><strong>Ask about linear equations:</strong> "Could you show me how you eliminate denominators when solving an equation with fractions?"</p>
              </div>
              <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-100 dark:border-surface-800 flex items-start gap-2.5">
                <i data-lucide="help-circle" class="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5"></i>
                <p><strong>Ask about science circuits:</strong> "How does Ohm's Law explain why a light bulb dims when more resistance is added?"</p>
              </div>
            </div>
          </div>
        </div>

        `;

html = html.substring(0, vpStart) + newViewParent + html.substring(vpEnd);

// Now update navigateTo to call loadParentLinkingStatus
const navToHook = `      if (viewId === 'parent') {
        loadParentLinkingStatus();
      }

      // Re-initialize Lucide Icons`;

html = html.replace('// Re-initialize Lucide Icons', navToHook);

// Add JS functions before </script>
const parentJsFunctions = `
    // =========================================================================
    // PARENT LINKING & PRIVACY-PRESERVING ACCESS
    // =========================================================================
    async function loadParentLinkingStatus() {
      const pill = document.getElementById('parent-status-pill-container');
      const card = document.getElementById('parent-linking-action-card');
      if (!card) return;

      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/independent/parent/status', { headers });
        const data = await res.json();

        if (data.linked && data.parent) {
          if (pill) {
            pill.innerHTML = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Account Linked & Active</span>';
          }
          card.innerHTML = \`
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="flex items-center gap-3.5">
                <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg border border-emerald-200">
                  <i data-lucide="shield-check" class="w-6 h-6"></i>
                </div>
                <div>
                  <div class="text-sm font-extrabold text-surface-900 dark:text-white">Connected to Parent: \${data.parent.displayName || data.parent.username}</div>
                  <div class="text-xs text-surface-500 font-mono mt-0.5">\${data.parent.email || 'Registered Parent'} &bull; Linked \${data.parent.linkedAt ? new Date(data.parent.linkedAt).toLocaleDateString() : 'Recently'}</div>
                  <div class="text-[11px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
                    <i data-lucide="lock" class="w-3 h-3"></i>
                    <span>Privacy Safe: Learner chats, notes, and password credentials remain 100% private.</span>
                  </div>
                </div>
              </div>
              <button onclick="handleRevokeParentLink()" class="px-3.5 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto">
                <i data-lucide="unlink" class="w-3.5 h-3.5"></i>
                <span>Revoke Access</span>
              </button>
            </div>
          \`;
        } else if (data.activeInvitation) {
          const inv = data.activeInvitation;
          if (pill) {
            pill.innerHTML = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">Linking Code Issued</span>';
          }
          card.innerHTML = \`
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                  <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold border border-amber-200">
                    <i data-lucide="key" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Active Parent Linking Code</h3>
                    <p class="text-xs text-surface-500">Share this code with your parent to connect their account.</p>
                  </div>
                </div>
                <button onclick="handleGenerateParentCode()" class="text-xs font-bold text-teal-600 hover:underline">
                  Regenerate
                </button>
              </div>

              <div class="p-4 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <span class="text-xl sm:text-2xl font-black font-mono tracking-wider text-[#128F88]">\${inv.code}</span>
                  <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">Active</span>
                </div>
                <button onclick="navigator.clipboard.writeText('\${inv.code}'); alert('Code copied: \${inv.code}');" class="px-3 py-1.5 rounded-lg bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto">
                  <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                  <span>Copy Code</span>
                </button>
              </div>

              <div class="text-[11px] text-surface-500 leading-relaxed">
                <strong>How it works:</strong> Your parent can log in at <a href="/parent" target="_blank" class="text-teal-600 underline font-semibold">/parent</a> and enter this 14-character code. This link allows them to view verified study minutes, practice accuracy, and curriculum badges without accessing your private AI chats. Valid for 7 days.
              </div>
            </div>
          \`;
        } else {
          if (pill) {
            pill.innerHTML = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">Not Linked</span>';
          }
          card.innerHTML = \`
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="flex items-start gap-3.5">
                <div class="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-lg border border-teal-200 flex-shrink-0">
                  <i data-lucide="users" class="w-6 h-6"></i>
                </div>
                <div class="space-y-1">
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Connect Your Parent or Home Mentor</h3>
                  <p class="text-xs text-surface-500 leading-relaxed">
                    Generate a secure one-time code to link your parent's account. They will be able to see your study consistency, hours revised, and subject mastery on their dedicated Parent Portal (<span class="font-mono font-semibold">/parent</span>).
                  </p>
                  <p class="text-[11px] text-emerald-600 font-medium">
                    &bull; Your private conversations with Myro AI Tutor are never visible to parents.
                  </p>
                </div>
              </div>
              <button onclick="handleGenerateParentCode()" id="btn-generate-parent-code" class="px-4 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm transition flex items-center gap-2 flex-shrink-0 self-start sm:self-auto">
                <i data-lucide="key" class="w-4 h-4"></i>
                <span>Generate Linking Code</span>
              </button>
            </div>
          \`;
        }

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Error loading parent link status:', err);
      }
    }

    async function handleGenerateParentCode() {
      const btn = document.getElementById('btn-generate-parent-code');
      if (btn) btn.disabled = true;

      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/independent/parent/invite', {
          method: 'POST',
          headers
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to generate code');

        await loadParentLinkingStatus();
      } catch (err) {
        alert('Error: ' + err.message);
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function handleRevokeParentLink() {
      if (!confirm('Are you sure you want to revoke your parent account connection? They will no longer be able to view your study progress summary.')) {
        return;
      }

      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/parent/link/revoke', {
          method: 'POST',
          headers,
          body: JSON.stringify({})
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to revoke link');

        await loadParentLinkingStatus();
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
`;

const scriptEnd = html.lastIndexOf('</script>');
html = html.substring(0, scriptEnd) + parentJsFunctions + '\n' + html.substring(scriptEnd);

fs.writeFileSync('independent.html', html, 'utf8');
console.log('independent.html parent linking flow successfully patched!');

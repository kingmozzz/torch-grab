const fs = require('fs');

let html = fs.readFileSync('app.html', 'utf8');

// 1. Fix initUserFromServer to be async
const oldInit = `function initUserFromServer() {
      try {
        const res = await fetch('/api/user');`;

const newInit = `async function initUserFromServer() {
      try {
        const res = await fetch('/api/user');`;

if (html.includes(oldInit)) {
  html = html.replace(oldInit, newInit);
  console.log('✓ Made initUserFromServer async');
} else {
  console.log('! oldInit not found');
}

// 2. Update applyProfileToAppState to preserve accountType, connectedToSchool, and real 0 XP
const oldApply = `      AppState.userPoints = profile.totalXp || 0;
      AppState.userLevel = profile.level || 0;
      AppState.streakDays = profile.streakDays || 0;`;

const newApply = `      AppState.student.accountType = profile.accountType || (profile.school && profile.school.includes('Independent') ? 'independent' : 'school');
      AppState.student.connectedToSchool = profile.connectedToSchool || (profile.school && !profile.school.includes('Independent'));
      AppState.userPoints = (profile.totalXp !== undefined) ? profile.totalXp : 0;
      AppState.userLevel = (profile.level !== undefined) ? profile.level : 1;
      AppState.streakDays = (profile.streakDays !== undefined) ? profile.streakDays : 0;`;

if (html.includes(oldApply)) {
  html = html.replace(oldApply, newApply);
  console.log('✓ Updated applyProfileToAppState for independent/school and 0 XP');
} else {
  console.log('! oldApply not found');
}

// 3. Update renderAssignmentsList for independent learners
const oldListStart = `function renderAssignmentsList(filterKey = AppState.activeAssignmentFilter) {
      const container = document.getElementById('assignments-list-container');
      if (!container) return;

      let list = AppState.assignments || [];`;

const newListStart = `function renderAssignmentsList(filterKey = AppState.activeAssignmentFilter) {
      const container = document.getElementById('assignments-list-container');
      if (!container) return;

      // Independent Learner empty state with Join School with Code
      if (AppState.student && (AppState.student.accountType === 'independent' || (!AppState.student.connectedToSchool && AppState.student.school && AppState.student.school.includes('Independent')))) {
        container.innerHTML = \`
          <div class="p-8 text-center rounded-3xl bg-white dark:bg-surface-900 border border-slate-200 dark:border-surface-800 shadow-editorial space-y-4 max-w-lg mx-auto my-6">
            <div class="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-[#128F88] flex items-center justify-center mx-auto shadow-sm">
              <i data-lucide="graduation-cap" class="w-7 h-7"></i>
            </div>
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-[#128F88] px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800">Independent Learner Mode</span>
              <h3 class="text-lg font-extrabold text-surface-900 dark:text-white mt-2">Classroom Homework Requires School Connection</h3>
              <p class="text-xs text-surface-500 dark:text-surface-400 mt-1.5 leading-relaxed font-normal">
                You are currently studying independently. You have full access to CBC revision modules, subject quizzes, and AI study copilot. To receive classroom assignments and teacher grading, connect your account using a school joining code.
              </p>
            </div>
            <div class="pt-2">
              <button onclick="openJoinSchoolModal()" class="btn-cta px-5 py-2.5 inline-flex items-center gap-2 bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold rounded-xl shadow-sm transition">
                <i data-lucide="key" class="w-4 h-4"></i>
                <span>Join School with Code</span>
              </button>
            </div>
          </div>
        \`;
        if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
        return;
      }

      let list = AppState.assignments || [];`;

if (html.includes(oldListStart)) {
  html = html.replace(oldListStart, newListStart);
  console.log('✓ Injected independent learner handling in renderAssignmentsList');
} else {
  console.log('! oldListStart not found');
}

// 4. Append Join School Modal and controller before </body>
const joinSchoolModalHtml = `
  <!-- ======================================================================= -->
  <!-- JOIN SCHOOL WITH OFFICIAL CODE MODAL (STUDENT LEARNER HUB)              -->
  <!-- ======================================================================= -->
  <div id="modal-join-school" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 hidden">
    <div class="bg-white dark:bg-surface-900 rounded-3xl border border-slate-200 dark:border-surface-800 shadow-2xl max-w-md w-full p-6 text-left space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-surface-800">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-teal-50 text-[#128F88] flex items-center justify-center font-bold">
            <i data-lucide="graduation-cap" class="w-4 h-4"></i>
          </div>
          <h3 class="text-base font-extrabold text-surface-900 dark:text-white">Connect to Your School</h3>
        </div>
        <button onclick="closeJoinSchoolModal()" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-300 leading-relaxed font-normal">
        <span class="font-bold">Official Joining Code:</span> Enter the code issued by your classroom teacher (e.g. <span class="font-mono font-bold text-surface-900 dark:text-white">GWA-8A-2026</span>) to connect to your class stream and receive homework.
      </div>

      <div class="space-y-3">
        <div>
          <label class="block text-xs font-bold text-surface-700 dark:text-surface-300 mb-1" for="modal-school-code-input">Joining Code *</label>
          <div class="flex gap-2">
            <input id="modal-school-code-input" type="text" placeholder="e.g. GWA-8A-2026" class="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-surface-700 dark:bg-surface-800 text-xs font-mono uppercase tracking-wider focus:outline-none focus:border-[#128F88]" />
            <button type="button" onclick="verifyModalJoiningCode()" id="btn-modal-verify" class="px-4 py-2.5 rounded-xl bg-[#10243A] hover:bg-[#128F88] text-white text-xs font-bold transition">
              Verify
            </button>
          </div>
          <div id="modal-code-feedback" class="mt-1 text-xs hidden"></div>
        </div>

        <!-- Verified Preview Card -->
        <div id="modal-verified-card" class="hidden p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs space-y-1">
          <div class="font-extrabold text-[#10243A] dark:text-teal-300" id="modal-card-school">Greenwood Academy Nairobi</div>
          <div class="text-slate-600 dark:text-surface-300" id="modal-card-class">Grade 8A Emerald (Integrated Science)</div>
          <div class="text-[11px] text-[#128F88] font-bold" id="modal-card-teacher">Grace Kariuki</div>
        </div>
      </div>

      <div class="pt-2 flex items-center justify-end gap-2.5">
        <button type="button" onclick="closeJoinSchoolModal()" class="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-surface-700 hover:bg-slate-50 dark:hover:bg-surface-800 text-xs font-semibold text-slate-700 dark:text-surface-300">
          Cancel
        </button>
        <button type="button" id="btn-modal-connect" onclick="redeemModalJoiningCode()" disabled class="px-5 py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5">
          <i data-lucide="check" class="w-4 h-4"></i>
          <span>Confirm & Connect</span>
        </button>
      </div>
    </div>
  </div>

  <script>
    var modalVerifiedData = null;

    function openJoinSchoolModal() {
      var modal = document.getElementById('modal-join-school');
      if (modal) {
        modal.classList.remove('hidden');
        if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
      }
    }

    function closeJoinSchoolModal() {
      var modal = document.getElementById('modal-join-school');
      if (modal) modal.classList.add('hidden');
    }

    async function verifyModalJoiningCode() {
      var input = document.getElementById('modal-school-code-input');
      var code = (input ? input.value : '').trim().toUpperCase();
      var feedback = document.getElementById('modal-code-feedback');
      var card = document.getElementById('modal-verified-card');
      var btnConnect = document.getElementById('btn-modal-connect');
      var btnVerify = document.getElementById('btn-modal-verify');

      if (!code) {
        if (feedback) { feedback.className = 'mt-1 text-xs text-rose-600 font-bold'; feedback.innerText = 'Please enter a code.'; feedback.classList.remove('hidden'); }
        return;
      }

      if (btnVerify) { btnVerify.disabled = true; btnVerify.innerText = 'Checking...'; }

      try {
        var res = await fetch('/api/invitations/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code })
        });
        var data = await res.json();
        if (btnVerify) { btnVerify.disabled = false; btnVerify.innerText = 'Verify'; }

        if (!data.valid) {
          modalVerifiedData = null;
          if (card) card.classList.add('hidden');
          if (btnConnect) btnConnect.disabled = true;
          if (feedback) { feedback.className = 'mt-1 text-xs text-rose-600 font-bold'; feedback.innerText = '✗ ' + (data.error || 'Invalid code'); feedback.classList.remove('hidden'); }
          return;
        }

        modalVerifiedData = data;
        if (feedback) { feedback.className = 'mt-1 text-xs text-emerald-600 font-bold'; feedback.innerText = '✓ Verified School Code'; feedback.classList.remove('hidden'); }
        document.getElementById('modal-card-school').innerText = data.schoolName || 'Greenwood Academy';
        document.getElementById('modal-card-class').innerText = (data.className || 'Grade 8A') + ' — ' + (data.subject || 'CBC');
        document.getElementById('modal-card-teacher').innerText = 'Teacher: ' + (data.teacherName || 'Grace Kariuki');
        if (card) card.classList.remove('hidden');
        if (btnConnect) btnConnect.disabled = false;
        if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
      } catch (e) {
        if (btnVerify) { btnVerify.disabled = false; btnVerify.innerText = 'Verify'; }
      }
    }

    async function redeemModalJoiningCode() {
      var input = document.getElementById('modal-school-code-input');
      var code = (input ? input.value : '').trim().toUpperCase();
      var btnConnect = document.getElementById('btn-modal-connect');
      if (!code || !modalVerifiedData) return;

      btnConnect.disabled = true;
      btnConnect.innerText = 'Connecting...';

      try {
        var res = await fetch('/api/invitations/redeem', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code })
        });
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Connection failed');

        closeJoinSchoolModal();
        if (typeof showToast === 'function') {
          showToast('✓ Successfully connected to ' + (data.school?.name || 'Greenwood Academy') + '!', 'success');
        }
        // Reload user from server
        await initUserFromServer();
        renderAssignmentsList();
      } catch (err) {
        btnConnect.disabled = false;
        btnConnect.innerText = 'Confirm & Connect';
        alert(err.message);
      }
    }

    window.openJoinSchoolModal = openJoinSchoolModal;
    window.closeJoinSchoolModal = closeJoinSchoolModal;
    window.verifyModalJoiningCode = verifyModalJoiningCode;
    window.redeemModalJoiningCode = redeemModalJoiningCode;
  </script>
`;

if (!html.includes('id="modal-join-school"')) {
  html = html.replace('</body>', joinSchoolModalHtml + '\n</body>');
  console.log('✓ Added Join School Modal into app.html');
} else {
  console.log('! modal-join-school already in app.html');
}

fs.writeFileSync('app.html', html, 'utf8');
console.log('Finished updating app.html');

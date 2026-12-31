const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Locate the old handleTrialRegister function in index.html
const oldScriptStart = html.indexOf('function handleTrialRegister(event)');
const oldScriptEnd = html.indexOf('function openSchoolQuoteModal(tierName)');

if (oldScriptStart === -1 || oldScriptEnd === -1) {
  console.error('Could not locate oldScriptStart or oldScriptEnd');
  process.exit(1);
}

const newWizardScripts = `// =======================================================================
    // 3-STEP STUDENT REGISTRATION WIZARD ENGINE
    // =======================================================================
    var wizardState = {
      step: 1,
      learningMode: 'school', // 'school' or 'independent'
      independentPlan: 'independent_learning', // 'student' or 'independent_learning'
      verifiedCodeData: null,
      isUsernameAvailable: false,
      usernameCheckTimeout: null
    };

    function goToWizardStep(targetStep) {
      wizardState.step = targetStep;
      
      // Hide all wizard step panels
      document.querySelectorAll('.wizard-step').forEach(function(el) { el.classList.add('hidden'); });

      // Update step indicators
      var stepBar1 = document.getElementById('step-bar-1');
      var stepBar2 = document.getElementById('step-bar-2');
      var badge2 = document.getElementById('step-badge-2');
      var badge3 = document.getElementById('step-badge-3');
      var label1 = document.getElementById('step-label-1');
      var label2 = document.getElementById('step-label-2');
      var label3 = document.getElementById('step-label-3');

      if (targetStep === 1) {
        var s1 = document.getElementById('wizard-step-1');
        if (s1) s1.classList.remove('hidden');
        if (label1) label1.className = 'text-[#128F88] flex items-center gap-1.5 font-bold';
        if (label2) label2.className = 'text-slate-400 flex items-center gap-1.5 font-normal';
        if (label3) label3.className = 'text-slate-400 flex items-center gap-1.5 font-normal';
        if (badge2) badge2.className = 'w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]';
        if (badge3) badge3.className = 'w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]';
        if (stepBar1) stepBar1.className = 'flex-1 h-0.5 mx-3 bg-slate-200';
        if (stepBar2) stepBar2.className = 'flex-1 h-0.5 mx-3 bg-slate-200';
      } else if (targetStep === 2) {
        var s2 = document.getElementById('wizard-step-2');
        if (s2) s2.classList.remove('hidden');
        if (label1) label1.className = 'text-emerald-600 flex items-center gap-1.5 font-semibold';
        if (label2) label2.className = 'text-[#128F88] flex items-center gap-1.5 font-bold';
        if (label3) label3.className = 'text-slate-400 flex items-center gap-1.5 font-normal';
        if (badge2) badge2.className = 'w-5 h-5 rounded-full bg-[#128F88] text-white flex items-center justify-center text-[10px] font-bold';
        if (badge3) badge3.className = 'w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]';
        if (stepBar1) stepBar1.className = 'flex-1 h-0.5 mx-3 bg-[#128F88]';
        if (stepBar2) stepBar2.className = 'flex-1 h-0.5 mx-3 bg-slate-200';
      } else if (targetStep === 3) {
        if (wizardState.learningMode === 'school') {
          var s3a = document.getElementById('wizard-step-3a');
          if (s3a) s3a.classList.remove('hidden');
        } else {
          var s3b = document.getElementById('wizard-step-3b');
          if (s3b) s3b.classList.remove('hidden');
        }
        if (label1) label1.className = 'text-emerald-600 flex items-center gap-1.5 font-semibold';
        if (label2) label2.className = 'text-emerald-600 flex items-center gap-1.5 font-semibold';
        if (label3) label3.className = 'text-[#128F88] flex items-center gap-1.5 font-bold';
        if (badge2) badge2.className = 'w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold';
        if (badge3) badge3.className = 'w-5 h-5 rounded-full bg-[#128F88] text-white flex items-center justify-center text-[10px] font-bold';
        if (stepBar1) stepBar1.className = 'flex-1 h-0.5 mx-3 bg-emerald-600';
        if (stepBar2) stepBar2.className = 'flex-1 h-0.5 mx-3 bg-[#128F88]';
      }

      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    function handleUsernameInput(val) {
      clearTimeout(wizardState.usernameCheckTimeout);
      var feedback = document.getElementById('username-feedback');
      var spinner = document.getElementById('username-spinner');
      var status = document.getElementById('username-status');

      var clean = (val || '').trim();
      if (clean.length < 3) {
        if (feedback) { feedback.classList.remove('hidden'); feedback.className = 'mt-1 text-[11px] text-amber-600 font-medium'; feedback.innerText = 'Username must be at least 3 characters.'; }
        if (status) status.innerText = 'Minimum 3 chars';
        wizardState.isUsernameAvailable = false;
        return;
      }

      if (spinner) spinner.classList.remove('hidden');

      wizardState.usernameCheckTimeout = setTimeout(async function() {
        try {
          var res = await fetch('/api/auth/check-username?username=' + encodeURIComponent(clean));
          var data = await res.json();
          if (spinner) spinner.classList.add('hidden');
          if (data.available) {
            wizardState.isUsernameAvailable = true;
            if (feedback) { feedback.classList.remove('hidden'); feedback.className = 'mt-1 text-[11px] text-emerald-600 font-bold'; feedback.innerText = '✓ Username is available!'; }
            if (status) { status.innerText = 'Available'; status.className = 'text-[11px] font-bold text-emerald-600'; }
          } else {
            wizardState.isUsernameAvailable = false;
            if (feedback) { feedback.classList.remove('hidden'); feedback.className = 'mt-1 text-[11px] text-rose-600 font-bold'; feedback.innerText = '✗ ' + (data.message || 'Username already taken.'); }
            if (status) { status.innerText = 'Taken'; status.className = 'text-[11px] font-bold text-rose-600'; }
          }
        } catch (e) {
          if (spinner) spinner.classList.add('hidden');
        }
      }, 300);
    }

    function validateStep1AndProceed() {
      var firstName = document.getElementById('reg-first-name') ? document.getElementById('reg-first-name').value.trim() : '';
      var lastName = document.getElementById('reg-last-name') ? document.getElementById('reg-last-name').value.trim() : '';
      var username = document.getElementById('reg-username') ? document.getElementById('reg-username').value.trim() : '';
      var email = document.getElementById('reg-email') ? document.getElementById('reg-email').value.trim() : '';
      var password = document.getElementById('reg-password') ? document.getElementById('reg-password').value : '';
      var terms = document.getElementById('reg-terms') ? document.getElementById('reg-terms').checked : false;

      var alertEl = document.getElementById('wizard-error-alert');
      if (alertEl) alertEl.classList.add('hidden');

      if (!firstName || !lastName) {
        showWizardError('Please enter both your first and last name.');
        return;
      }
      if (!username || username.length < 3) {
        showWizardError('Please enter a valid username (min 3 characters).');
        return;
      }
      if (!email || !email.includes('@')) {
        showWizardError('Please enter a valid student or guardian email address.');
        return;
      }
      if (!password || password.length < 6) {
        showWizardError('Password must be at least 6 characters.');
        return;
      }
      if (!terms) {
        showWizardError('Please agree to the Terms of Service and Privacy Policy to proceed.');
        return;
      }

      goToWizardStep(2);
    }

    function showWizardError(msg) {
      var alertEl = document.getElementById('wizard-error-alert');
      if (alertEl) {
        alertEl.innerText = msg;
        alertEl.classList.remove('hidden');
        alertEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    function selectLearningMode(mode) {
      wizardState.learningMode = mode;
      goToWizardStep(3);
    }

    async function verifyJoiningCode() {
      var codeInput = document.getElementById('reg-school-code');
      var code = (codeInput ? codeInput.value : '').trim().toUpperCase();
      var feedback = document.getElementById('code-feedback');
      var card = document.getElementById('verified-school-card');
      var submitBtn = document.getElementById('btn-submit-school');
      var verifyBtn = document.getElementById('btn-verify-code');

      if (!code) {
        if (feedback) { feedback.className = 'mt-1.5 text-xs text-rose-600 font-bold'; feedback.innerText = 'Please enter a school joining code.'; feedback.classList.remove('hidden'); }
        return;
      }

      if (verifyBtn) { verifyBtn.disabled = true; verifyBtn.innerText = 'Verifying...'; }

      try {
        var res = await fetch('/api/invitations/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code })
        });
        var data = await res.json();

        if (verifyBtn) { verifyBtn.disabled = false; verifyBtn.innerText = 'Verify Code'; }

        if (!data.valid) {
          wizardState.verifiedCodeData = null;
          if (card) card.classList.add('hidden');
          if (submitBtn) submitBtn.disabled = true;
          if (feedback) { feedback.className = 'mt-1.5 text-xs text-rose-600 font-bold'; feedback.innerText = '✗ ' + (data.error || 'Invalid or expired joining code.'); feedback.classList.remove('hidden'); }
          return;
        }

        // Success
        wizardState.verifiedCodeData = data;
        if (feedback) { feedback.className = 'mt-1.5 text-xs text-emerald-600 font-bold'; feedback.innerText = '✓ Code verified successfully!'; feedback.classList.remove('hidden'); }

        // Populate verified card
        var scName = document.getElementById('card-school-name');
        if (scName) scName.innerText = data.schoolName || 'Greenwood Academy Nairobi';
        var clName = document.getElementById('card-class-name');
        if (clName) clName.innerText = (data.className || 'Grade 8A Emerald') + ' (' + (data.academicYear || '2026') + ')';
        var tcName = document.getElementById('card-teacher-name');
        if (tcName) tcName.innerText = (data.teacherName || 'Grace Kariuki') + ' (' + (data.subject || 'All Subjects') + ')';

        if (card) card.classList.remove('hidden');
        if (submitBtn) submitBtn.disabled = false;
        if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
      } catch (err) {
        if (verifyBtn) { verifyBtn.disabled = false; verifyBtn.innerText = 'Verify Code'; }
        if (feedback) { feedback.className = 'mt-1.5 text-xs text-rose-600 font-bold'; feedback.innerText = 'Error connecting to verification server.'; feedback.classList.remove('hidden'); }
      }
    }

    function selectIndependentPlan(plan) {
      wizardState.independentPlan = plan;
      var cardStudent = document.getElementById('card-plan-student');
      var cardIndep = document.getElementById('card-plan-independent');
      var checkStudent = document.getElementById('plan-check-student');
      var actionStudent = document.getElementById('plan-action-student');
      var checkIndep = document.getElementById('plan-check-independent');
      var actionIndep = document.getElementById('plan-action-independent');
      var parentSection = document.getElementById('parent-details-section');

      if (plan === 'student') {
        if (cardStudent) cardStudent.className = 'p-4 rounded-2xl border-2 border-[#128F88] bg-teal-50/30 cursor-pointer transition flex flex-col justify-between';
        if (cardIndep) cardIndep.className = 'p-4 rounded-2xl border-2 border-slate-200 hover:border-[#128F88] cursor-pointer transition flex flex-col justify-between relative';
        if (checkStudent) checkStudent.classList.remove('hidden');
        if (actionStudent) actionStudent.classList.add('hidden');
        if (checkIndep) checkIndep.classList.add('hidden');
        if (actionIndep) actionIndep.classList.remove('hidden');
        if (parentSection) parentSection.classList.add('hidden');
      } else {
        // Independent with parent
        if (cardStudent) cardStudent.className = 'p-4 rounded-2xl border-2 border-slate-200 hover:border-[#128F88] cursor-pointer transition flex flex-col justify-between';
        if (cardIndep) cardIndep.className = 'p-4 rounded-2xl border-2 border-[#128F88] bg-teal-50/30 cursor-pointer transition flex flex-col justify-between relative';
        if (checkStudent) checkStudent.classList.add('hidden');
        if (actionStudent) actionStudent.classList.remove('hidden');
        if (checkIndep) checkIndep.classList.remove('hidden');
        if (actionIndep) actionIndep.classList.add('hidden');
        if (parentSection) parentSection.classList.remove('hidden');
      }
      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
    }

    async function completeRegistrationWithSchool() {
      var submitBtn = document.getElementById('btn-submit-school');
      var alertEl = document.getElementById('wizard-error-alert');
      if (alertEl) alertEl.classList.add('hidden');

      var code = (document.getElementById('reg-school-code') ? document.getElementById('reg-school-code').value : '').trim().toUpperCase();
      if (!code || !wizardState.verifiedCodeData) {
        showWizardError('Please verify your school joining code first.');
        return;
      }

      var payload = {
        firstName: document.getElementById('reg-first-name') ? document.getElementById('reg-first-name').value.trim() : '',
        lastName: document.getElementById('reg-last-name') ? document.getElementById('reg-last-name').value.trim() : '',
        username: document.getElementById('reg-username') ? document.getElementById('reg-username').value.trim() : '',
        email: document.getElementById('reg-email') ? document.getElementById('reg-email').value.trim() : '',
        password: document.getElementById('reg-password') ? document.getElementById('reg-password').value : '',
        grade: document.getElementById('reg-grade') ? document.getElementById('reg-grade').value : 'Grade 8',
        country: document.getElementById('reg-country') ? document.getElementById('reg-country').value : 'Kenya',
        learningOption: 'school',
        invitationCode: code,
        termsAccepted: true
      };

      submitBtn.disabled = true;
      submitBtn.innerText = 'Creating Account & Enrolling in Class...';

      try {
        var res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Registration failed');

        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        window.location.href = '/app.html';
      } catch (err) {
        showWizardError(err.message);
        submitBtn.disabled = false;
        submitBtn.innerText = 'Confirm & Complete Registration';
      }
    }

    async function completeRegistrationIndependent() {
      var submitBtn = document.getElementById('btn-submit-indep');
      var alertEl = document.getElementById('wizard-error-alert');
      if (alertEl) alertEl.classList.add('hidden');

      var isWithParent = (wizardState.independentPlan === 'independent_learning');
      var parentName = document.getElementById('reg-parent-name') ? document.getElementById('reg-parent-name').value.trim() : '';
      var parentEmail = document.getElementById('reg-parent-email') ? document.getElementById('reg-parent-email').value.trim() : '';
      var parentPassword = document.getElementById('reg-parent-password') ? document.getElementById('reg-parent-password').value : '';

      if (isWithParent) {
        if (!parentName) {
          showWizardError('Please enter your parent/guardian full name.');
          return;
        }
        if (!parentEmail || !parentEmail.includes('@')) {
          showWizardError('Please enter a valid parent email address.');
          return;
        }
        if (!parentPassword || parentPassword.length < 6) {
          showWizardError('Parent password must be at least 6 characters.');
          return;
        }
      }

      var payload = {
        firstName: document.getElementById('reg-first-name') ? document.getElementById('reg-first-name').value.trim() : '',
        lastName: document.getElementById('reg-last-name') ? document.getElementById('reg-last-name').value.trim() : '',
        username: document.getElementById('reg-username') ? document.getElementById('reg-username').value.trim() : '',
        email: document.getElementById('reg-email') ? document.getElementById('reg-email').value.trim() : '',
        password: document.getElementById('reg-password') ? document.getElementById('reg-password').value : '',
        grade: document.getElementById('reg-grade') ? document.getElementById('reg-grade').value : 'Grade 8',
        country: document.getElementById('reg-country') ? document.getElementById('reg-country').value : 'Kenya',
        learningOption: 'independent',
        plan: wizardState.independentPlan,
        parentName: isWithParent ? parentName : null,
        parentEmail: isWithParent ? parentEmail : null,
        parentPassword: isWithParent ? parentPassword : null,
        termsAccepted: true
      };

      submitBtn.disabled = true;
      submitBtn.innerText = 'Creating Account & Starting 14-Day Free Trial...';

      try {
        var res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Registration failed');

        localStorage.setItem('myro_session_token', data.token);
        localStorage.setItem('myro_user', JSON.stringify(data.user));
        window.location.href = '/app.html';
      } catch (err) {
        showWizardError(err.message);
        submitBtn.disabled = false;
        submitBtn.innerText = 'Complete Registration & Start 14-Day Free Trial';
      }
    }

    function startRegistrationFlow(preselectedPlan) {
      navigateToRoute('/trial');
      goToWizardStep(1);
      if (preselectedPlan === 'student') {
        wizardState.learningMode = 'independent';
        selectIndependentPlan('student');
      } else if (preselectedPlan === 'independent' || preselectedPlan === 'independent_learning') {
        wizardState.learningMode = 'independent';
        selectIndependentPlan('independent_learning');
      }
    }

    window.goToWizardStep = goToWizardStep;
    window.handleUsernameInput = handleUsernameInput;
    window.validateStep1AndProceed = validateStep1AndProceed;
    window.selectLearningMode = selectLearningMode;
    window.verifyJoiningCode = verifyJoiningCode;
    window.selectIndependentPlan = selectIndependentPlan;
    window.completeRegistrationWithSchool = completeRegistrationWithSchool;
    window.completeRegistrationIndependent = completeRegistrationIndependent;
    window.startRegistrationFlow = startRegistrationFlow;

    `;

html = html.substring(0, oldScriptStart) + newWizardScripts + html.substring(oldScriptEnd);

fs.writeFileSync('index.html', html, 'utf8');
console.log('✓ Successfully injected wizard scripts and replaced old pricing switcher');

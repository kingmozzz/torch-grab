const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'app.html');
let html = fs.readFileSync(appPath, 'utf8');

// 1. Add Trial pill and Public Website globe button in header
const headerTarget = `<!-- Notification Bell with Live Unread Badge & Interactive Panel -->`;
const trialAndGlobeMarkup = `<!-- 14-Day Free Trial Indicator -->
          <div id="app-trial-badge" class="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-900/60" title="Active 14-Day Free Trial">
            <span class="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
            <span id="app-trial-days-text">14-Day Free Trial (14 days remaining)</span>
          </div>

          <!-- Public Website Shortcut -->
          <a href="/" class="p-1.5 sm:p-2 text-surface-500 hover:text-surface-800 dark:hover:text-surface-200 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors" title="Go to Myro Public Website">
            <i data-lucide="globe" class="w-4.5 h-4.5"></i>
          </a>

          `;

if (!html.includes('id="app-trial-badge"') && html.includes(headerTarget)) {
  html = html.replace(headerTarget, trialAndGlobeMarkup + headerTarget);
  console.log('✓ Added trial indicator and public website button to app.html header');
}

// 2. Update logoutStudent to redirect to /login
const oldLogoutStudent = `    async function logoutStudent() {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch (e) {}

      showToast('Logging out... Switching to demo profile', 'info');
      setTimeout(() => {
        switchStudentAccount('student-new');
      }, 700);
    }`;

const newLogoutStudent = `    async function logoutStudent() {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch (e) {}

      showToast('Signing out...', 'info');
      setTimeout(() => {
        window.location.href = '/login';
      }, 500);
    }`;

if (html.includes(oldLogoutStudent)) {
  html = html.replace(oldLogoutStudent, newLogoutStudent);
  console.log('✓ Updated logoutStudent in app.html to redirect to /login');
}

// 3. In applyProfileToAppState, update trial info display
const oldProfileSync = `      // Update greetings & metrics
      updateGreeting();`;

const newProfileSync = `      // Update Trial display
      if (profile.trial || AppState.trial) {
        const tr = profile.trial || AppState.trial;
        const trialText = document.getElementById('app-trial-days-text');
        if (trialText && tr.daysRemaining !== undefined) {
          trialText.innerText = \`14-Day Free Trial (\${tr.daysRemaining} days remaining)\`;
        }
      }

      // Update greetings & metrics
      updateGreeting();`;

if (html.includes(oldProfileSync) && !html.includes('app-trial-days-text')) {
  html = html.replace(oldProfileSync, newProfileSync);
  console.log('✓ Added trial status sync in app.html');
}

fs.writeFileSync(appPath, html, 'utf8');
console.log('✓ app.html successfully updated! Length:', html.length);

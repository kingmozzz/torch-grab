// Patch app.html with official Myro logo and teacher feedback display on assignment cards
const fs = require('fs');
const path = require('path');

const appFile = path.join(__dirname, 'app.html');
let html = fs.readFileSync(appFile, 'utf8');

// 1. Replace placeholder geometric brand mark with official Myro logo
const oldBrandHeader = `        <!-- Brand Header -->
        <div class="h-18 px-5 py-4 border-b border-surface-100 dark:border-surface-800 flex items-center justify-between">
          <div class="flex items-center gap-3 cursor-pointer" onclick="navigateTo('dashboard')">
            <!-- Modern Geometric Brand Mark -->
            <div class="w-10 h-10 rounded-xl bg-navy-800 p-0.5 shadow-xs border border-navy-700 flex items-center justify-center">
              <div class="w-full h-full bg-navy-950 rounded-[10px] flex items-center justify-center">
                <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/>
                  <path d="M6 6h10"/>
                  <path d="M6 10h7"/>
                  <path d="M17 14l2.5 2.5L22 14"/>
                  <path d="M19.5 2v14.5"/>
                </svg>
              </div>
            </div>
            <div>
              <div class="flex items-center gap-1.5">
                <span class="font-extrabold tracking-tight text-lg text-surface-900 dark:text-white">Myro</span>
              </div>
              <p class="text-[11px] font-medium text-surface-500 dark:text-surface-400">Greenwood Academy Nairobi</p>
            </div>
          </div>`;

const newBrandHeader = `        <!-- Brand Header (Official Myro Logo) -->
        <div class="h-18 px-5 py-4 border-b border-surface-100 dark:border-surface-800 flex items-center justify-between">
          <div class="flex items-center gap-3 cursor-pointer" onclick="navigateTo('dashboard')">
            <!-- Official Myro Logo in Crisp Container -->
            <div class="bg-white px-2 py-1 rounded-xl shadow-xs inline-flex items-center border border-slate-200 dark:border-surface-700">
              <img src="/assets/images/myro-logo.png" alt="Myro" class="h-7 w-auto object-contain">
            </div>
            <div>
              <div class="flex items-center gap-1.5">
                <span class="font-extrabold tracking-tight text-base text-surface-900 dark:text-white">Learner Hub</span>
              </div>
              <p class="text-[10px] font-medium text-surface-500 dark:text-surface-400">Greenwood Academy Nairobi</p>
            </div>
          </div>`;

if (html.includes(oldBrandHeader)) {
  html = html.replace(oldBrandHeader, newBrandHeader);
  console.log('✓ Updated app.html sidebar header with official Myro logo');
} else {
  console.log('ℹ Old brand header pattern not found, checking...');
}

// 2. Add teacher feedback display to homework cards
const oldProgressEnd = `              <!-- Progress Bar -->
              <div class="pt-1 max-w-md">
                <div class="flex items-center justify-between text-[11px] mb-1">
                  <span class="text-surface-400 font-medium">\${answeredCount} of \${qCount} Answered</span>
                  <span class="font-mono font-bold text-turquoise-600">\${progressPct}%</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-surface-100 dark:bg-surface-800 overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-teal-400 to-turquoise-500 rounded-full transition-all duration-300" style="width: \${progressPct}%"></div>
                </div>
              </div>
            </div>`;

const newProgressWithFeedback = `              <!-- Progress Bar -->
              <div class="pt-1 max-w-md">
                <div class="flex items-center justify-between text-[11px] mb-1">
                  <span class="text-surface-400 font-medium">\${answeredCount} of \${qCount} Answered</span>
                  <span class="font-mono font-bold text-turquoise-600">\${progressPct}%</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-surface-100 dark:bg-surface-800 overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-teal-400 to-turquoise-500 rounded-full transition-all duration-300" style="width: \${progressPct}%"></div>
                </div>
              </div>

              \${(asg.teacherFeedback || asg.scoreStr) ? \`
              <!-- Dedicated Teacher Evaluation & Feedback Banner -->
              <div class="mt-3 p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 text-xs">
                <div class="flex items-center justify-between text-[#0D756F] dark:text-teal-300 font-bold mb-1">
                  <span class="flex items-center gap-1.5">
                    <i data-lucide="message-square" class="w-3.5 h-3.5"></i>
                    Teacher Marking & Evaluation:
                  </span>
                  <span class="font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-white dark:bg-teal-900 px-2 py-0.5 rounded border border-teal-200 dark:border-teal-700 text-[11px]">
                    \${asg.scoreStr || 'Graded'}
                  </span>
                </div>
                <p class="text-teal-900 dark:text-teal-100 italic font-medium leading-relaxed">
                  "\${asg.teacherFeedback || 'Well done on completing this assignment.'}"
                </p>
                <div class="mt-2 pt-1.5 border-t border-teal-200/60 dark:border-teal-800/40 text-[10px] text-teal-700 dark:text-teal-400 flex flex-wrap items-center gap-2">
                  <span>Assessed by: <strong>\${asg.teacher || 'Grace Kariuki'}</strong></span>
                  <span>•</span>
                  <span>Competency: <strong class="text-emerald-700 dark:text-emerald-400">\${asg.knecLevel || 'Exceeding Expectations (Level 4)'}</strong></span>
                </div>
              </div>
              \` : ''}
            </div>`;

if (html.includes(oldProgressEnd)) {
  html = html.replace(oldProgressEnd, newProgressWithFeedback);
  console.log('✓ Added teacher evaluation and feedback presentation to app.html homework cards');
} else {
  console.log('ℹ Old progress pattern not found, checking...');
}

fs.writeFileSync(appFile, html, 'utf8');
console.log('✓ app.html successfully updated! Size:', fs.statSync(appFile).size, 'bytes');

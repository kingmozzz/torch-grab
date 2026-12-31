const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

// 1. UPDATE TAILWIND CONFIG
const oldTailwindConfig = `          colors: {
            brand: {
              50: '#EEF2FF',
              100: '#E0E7FF',
              200: '#C7D2FE',
              300: '#A5B4FC',
              400: '#818CF8',
              500: '#6366F1', // Royal Indigo
              600: '#4F46E5',
              700: '#4338CA',
              800: '#3730A3',
              900: '#312E81',
              950: '#1E1B4B',
            },
            surface: {
              50: '#F8FAFC',
              100: '#F1F5F9',
              200: '#E2E8F0',
              300: '#CBD5E1',
              400: '#94A3B8',
              500: '#64748B',
              600: '#475569',
              700: '#334155',
              800: '#1E293B',
              900: '#0F172A',
              950: '#090D16',
            },
            accent: {
              cyan: '#06B6D4',
              emerald: '#10B981',
              amber: '#F59E0B',
              rose: '#F43F5E',
              purple: '#8B5CF6',
              violet: '#7C3AED',
            }
          },
          boxShadow: {
            'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
            'card': '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px 0 rgba(15, 23, 42, 0.04)',
            'card-hover': '0 10px 20px -5px rgba(15, 23, 42, 0.08), 0 4px 6px -2px rgba(15, 23, 42, 0.03)',
            'glow-indigo': '0 0 16px -2px rgba(99, 102, 241, 0.25)',
          }`;

const newTailwindConfig = `          colors: {
            brand: {
              50: '#F2F9F6',
              100: '#E1F2EB',
              200: '#C3E5D7',
              300: '#94D0BC',
              400: '#5CB49A',
              500: '#2E987B',
              600: '#167960', // British Forest Pine / Academic Emerald
              700: '#11614D', // Primary action buttons / core brand
              800: '#0E4D3E',
              900: '#0B3E32',
              950: '#05231C',
            },
            surface: {
              50: '#F8F9FA',
              100: '#F1F3F5',
              200: '#E5E7EB',
              300: '#D1D5DB',
              400: '#9CA3AF',
              500: '#6B7280',
              600: '#4B5563',
              700: '#374151',
              800: '#1F242D',
              900: '#131720', // Rich charcoal graphite
              950: '#0C0F15',
            },
            accent: {
              emerald: '#10B981',
              amber: '#D97706',
              gold: '#F59E0B',
              rose: '#BE123C', // Deep burgundy / crimson
              slate: '#475569',
              teal: '#0F766E',
            }
          },
          boxShadow: {
            'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
            'card': '0 1px 3px 0 rgba(19, 23, 32, 0.05), 0 1px 2px -1px rgba(19, 23, 32, 0.04)',
            'card-hover': '0 8px 16px -4px rgba(19, 23, 32, 0.08), 0 2px 4px -2px rgba(19, 23, 32, 0.03)',
            'hero': '0 16px 36px -8px rgba(12, 15, 21, 0.45)',
          }`;

if (content.includes(oldTailwindConfig)) {
  content = content.replace(oldTailwindConfig, newTailwindConfig);
  console.log('✅ Updated tailwind colors configuration');
} else {
  console.warn('⚠️ Could not find old tailwind config block');
}

// 2. LOGO AND PRO BADGE IN HEADER
content = content.replace(
  `bg-gradient-to-tr from-brand-700 via-brand-600 to-accent-cyan p-0.5 shadow-sm`,
  `bg-brand-700 p-0.5 shadow-xs border border-brand-800`
);
content = content.replace(
  `bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 px-1.5 py-0.5 rounded border border-brand-200 dark:border-brand-800">PRO<`,
  `bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded border border-amber-200/80 dark:border-amber-900/60 font-bold">PRO<`
);

// 3. SIDEBAR MYRO BUTTON & PROFILE AVATAR
content = content.replace(
  `bg-accent-cyan/10 text-accent-cyan flex items-center justify-center transition-colors`,
  `bg-brand-50 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300 border border-brand-200/50 flex items-center justify-center transition-colors`
);
content = content.replace(
  `bg-accent-cyan/15 text-accent-cyan px-1.5 py-0.2 rounded-full">MYRO<`,
  `bg-brand-100/70 text-brand-800 dark:bg-brand-900/60 dark:text-brand-300 px-1.5 py-0.2 rounded-full font-bold">MYRO<`
);
content = content.replace(
  `bg-gradient-to-br from-brand-600 to-accent-purple text-white font-bold text-xs flex items-center justify-center shadow-xs">\n                MN\n              </div>`,
  `bg-brand-700 text-white font-extrabold text-xs flex items-center justify-center shadow-xs border border-brand-800">\n                MN\n              </div>`
);

// 4. HEADER XP & HOUSE SHIELD & START REVISION BUTTON
content = content.replace(
  `bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-300`,
  `bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 font-bold`
);
content = content.replace(
  `bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-300 cursor-pointer`,
  `bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-800 dark:text-rose-300 font-bold cursor-pointer`
);
content = content.replace(
  `text-purple-500`,
  `text-rose-600`
);
content = content.replace(
  `text-purple-400`,
  `text-rose-700`
);
content = content.replace(
  `bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-700 hover:to-brand-800 shadow-sm shadow-brand-500/20 transition-all`,
  `bg-brand-700 hover:bg-brand-800 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs transition-colors`
);

// 5. RESTORE & REFINE THE DARK HERO SECTION ON THE HOMEPAGE
const oldHeroBlock = `          <!-- 1. Welcoming Hero Banner: Dynamic Time Greeting + Singular Next Step + REAL Functioning Progress Dial -->
          <div class="relative rounded-2xl bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 p-6 sm:p-7 shadow-card overflow-hidden">
            <!-- Subtle architectural glow accent -->
            <div class="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-brand-500/5 dark:bg-brand-500/10 blur-3xl pointer-events-none"></div>

            <div class="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              
              <!-- Left: Clean Greeting & Primary Academic Next Step -->
              <div class="space-y-3 max-w-2xl">
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200/60 dark:border-brand-900/40">
                    Year 11 • Form 11B
                  </span>
                  <span class="text-xs text-surface-400">Greenwood Secondary • GCSE Examination Focus</span>
                </div>
                
                <!-- Time-of-day dynamic greeting -->
                <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-surface-900 dark:text-white" id="home-greeting-heading">
                  Good morning, <span class="bg-gradient-to-r from-brand-600 to-accent-cyan dark:from-brand-300 dark:to-accent-cyan bg-clip-text text-transparent">Mohamed</span>
                </h1>
                
                <p class="text-surface-600 dark:text-surface-400 text-xs sm:text-sm font-normal leading-relaxed">
                  Welcome back. You’re on a <strong>14-day study streak</strong>. Review your immediate homework deadlines and continue your GCSE curriculum revision below.
                </p>

                <!-- Singular "Continue where you left off" Card -->
                <div class="pt-1">
                  <div class="inline-flex items-center gap-4 p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 hover:border-brand-500 dark:hover:border-brand-500 transition-all cursor-pointer group" onclick="openSubjectModal('maths')">
                    <div class="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-xs">
                      <i data-lucide="play" class="w-4 h-4 fill-white"></i>
                    </div>
                    <div>
                      <div class="text-[10px] font-bold uppercase tracking-wider text-surface-400">Continue Where You Left Off</div>
                      <div class="text-xs sm:text-sm font-bold text-surface-900 dark:text-white group-hover:text-brand-600 transition-colors">
                        Mathematics (Higher Tier) • Unit 3: Quadratic Factorisation
                      </div>
                    </div>
                    <span class="text-xs font-semibold text-brand-600 dark:text-brand-400 group-hover:translate-x-0.5 transition-transform">Resume →</span>
                  </div>
                </div>
              </div>

              <!-- Right: Real Functioning Academic Progress Indicator (Calculated from activity) -->
              <div class="flex items-center gap-5 p-4 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 self-stretch sm:self-auto justify-around">
                <div class="relative w-20 h-20 flex items-center justify-center">
                  <!-- SVG Circular Progress Ring -->
                  <svg class="w-20 h-20 transform -rotate-90">
                    <circle cx="40" cy="40" r="32" stroke="currentColor" stroke-width="6" class="text-surface-200 dark:text-surface-800" fill="transparent"/>
                    <circle 
                      id="home-progress-dial-circle" 
                      cx="40" 
                      cy="40" 
                      r="32" 
                      stroke="currentColor" 
                      stroke-width="6" 
                      class="text-brand-600 dark:text-brand-400 progress-dial-circle" 
                      stroke-dasharray="201" 
                      stroke-dashoffset="52" 
                      stroke-linecap="round" 
                      fill="transparent"
                    />
                  </svg>
                  <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span id="home-progress-pct" class="text-lg font-mono font-extrabold text-surface-900 dark:text-white leading-none">74%</span>
                    <span class="text-[9px] font-bold text-surface-400 uppercase mt-0.5">Mastery</span>
                  </div>
                </div>

                <div class="space-y-1 text-xs">
                  <div class="text-[11px] font-bold uppercase tracking-wider text-surface-400">GCSE Term Progress</div>
                  <div id="home-progress-subdetail-1" class="text-surface-700 dark:text-surface-300 font-medium">
                    Homework: <strong class="text-surface-900 dark:text-white">1 of 5 Completed</strong>
                  </div>
                  <div id="home-progress-subdetail-2" class="text-surface-700 dark:text-surface-300 font-medium">
                    Diagnostic Accuracy: <strong class="text-accent-emerald">86.0%</strong>
                  </div>
                  <span class="text-[10px] text-surface-400 block pt-0.5">Calculated from verified activity</span>
                </div>
              </div>

            </div>
          </div>`;

const newHeroBlock = `          <!-- 1. RESTORED & REFINED DARK HERO BANNER (COMMANDING, SOPHISTICATED, HIGH-CONTRAST) -->
          <div class="relative rounded-2xl bg-gradient-to-br from-[#12161F] via-[#171D27] to-[#121822] border border-surface-700/60 text-white p-6 sm:p-7 shadow-hero overflow-hidden">
            <!-- Subtle ambient warmth (low-opacity, zero neon) -->
            <div class="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-brand-600/10 blur-3xl pointer-events-none"></div>
            <div class="absolute right-1/4 -bottom-20 w-64 h-64 rounded-full bg-amber-500/5 blur-3xl pointer-events-none"></div>

            <div class="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              
              <!-- Left: Greeting, Context Badge, & Continue Where You Left Off -->
              <div class="space-y-3.5 max-w-2xl">
                <div class="flex items-center gap-2.5">
                  <span class="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 backdrop-blur-xs">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Year 11 • Form 11B
                  </span>
                  <span class="text-xs text-slate-400 font-medium">Greenwood Secondary • GCSE Academic Pathway</span>
                </div>
                
                <!-- Time-of-day dynamic greeting -->
                <h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight" id="home-greeting-heading">
                  Good evening, <span class="text-emerald-400 font-bold">Mohamed</span>
                </h1>
                
                <p class="text-slate-300 text-xs sm:text-sm font-normal leading-relaxed max-w-xl">
                  Welcome back. You’re on a <strong class="text-white font-semibold">14-day study streak</strong>. Review your immediate homework deadlines and continue your GCSE curriculum revision below.
                </p>

                <!-- Singular "Continue Where You Left Off" Interactive Card inside Hero -->
                <div class="pt-1.5">
                  <div class="inline-flex items-center gap-4 px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-emerald-500/40 transition-all cursor-pointer group shadow-sm" onclick="openSubjectModal('maths')">
                    <div class="w-8 h-8 rounded-lg bg-emerald-700 group-hover:bg-emerald-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-xs transition-colors">
                      <i data-lucide="play" class="w-4 h-4 fill-white"></i>
                    </div>
                    <div>
                      <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Continue Where You Left Off</div>
                      <div class="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                        Mathematics (Higher Tier) • Unit 3: Quadratic Factorisation
                      </div>
                    </div>
                    <span class="text-xs font-semibold text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">Resume →</span>
                  </div>
                </div>
              </div>

              <!-- Right: Real Functioning Academic Progress Indicator inside Dark Hero -->
              <div class="flex items-center gap-5 p-5 rounded-2xl bg-white/[0.05] border border-white/10 backdrop-blur-md self-stretch lg:self-auto justify-around min-w-[280px]">
                <div class="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
                  <!-- SVG Circular Progress Ring on dark background -->
                  <svg class="w-20 h-20 transform -rotate-90">
                    <circle cx="40" cy="40" r="32" stroke="rgba(255, 255, 255, 0.12)" stroke-width="6" fill="transparent"/>
                    <circle 
                      id="home-progress-dial-circle" 
                      cx="40" 
                      cy="40" 
                      r="32" 
                      stroke="#34D399" 
                      stroke-width="6" 
                      class="text-emerald-400 progress-dial-circle transition-all duration-700" 
                      stroke-dasharray="201" 
                      stroke-dashoffset="52" 
                      stroke-linecap="round" 
                      fill="transparent"
                    />
                  </svg>
                  <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span id="home-progress-pct" class="text-lg font-mono font-extrabold text-white leading-none">74%</span>
                    <span class="text-[9px] font-bold text-slate-400 uppercase mt-0.5 tracking-wider">Mastery</span>
                  </div>
                </div>

                <div class="space-y-1.5 text-xs">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">GCSE Term Progress</div>
                  <div id="home-progress-subdetail-1" class="text-slate-300 font-medium">
                    Homework: <strong class="text-white">1 of 5 Completed</strong>
                  </div>
                  <div id="home-progress-subdetail-2" class="text-slate-300 font-medium">
                    Diagnostic Accuracy: <strong class="text-emerald-400">86.0%</strong>
                  </div>
                  <span class="text-[10px] text-slate-400 block pt-1 border-t border-white/10">Calculated from verified activity</span>
                </div>
              </div>

            </div>
          </div>`;

if (content.includes(oldHeroBlock)) {
  content = content.replace(oldHeroBlock, newHeroBlock);
  console.log('✅ Replaced plain white hero with refined Dark Hero section');
} else {
  console.warn('⚠️ Could not match oldHeroBlock');
}

// 6. HOMEPAGE TWO-COLUMN & QUICK JUMP STYLING
content = content.replace(
  `text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">\n                  <span>View All in Assignments →</span>`,
  `text-brand-700 dark:text-brand-400 hover:text-brand-800 font-bold flex items-center gap-1">\n                  <span>View All in Assignments →</span>`
);
content = content.replace(
  `text-brand-600 dark:text-brand-400 hover:underline">\n                    <span>Open Revision Quests →</span>`,
  `text-brand-700 dark:text-brand-400 hover:text-brand-800 font-bold">\n                    <span>Open Revision Quests →</span>`
);
content = content.replace(
  `bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center gap-1.5 flex-shrink-0 transition-colors`,
  `bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs flex items-center gap-1.5 flex-shrink-0 transition-colors shadow-xs`
);
content = content.replace(
  `font-mono font-bold text-brand-600 dark:text-brand-400">4,850 XP Level 14<`,
  `font-mono font-bold text-brand-700 dark:text-brand-400">4,850 XP • Level 14<`
);

// 7. JAVASCRIPT GREETING FUNCTION REFINEMENT
content = content.replace(
  `heading.innerHTML = \`\${timeGreeting}, <span class="bg-gradient-to-r from-brand-600 to-accent-cyan dark:from-brand-300 dark:to-accent-cyan bg-clip-text text-transparent">\${AppState.student.name.split(' ')[0]}</span>\`;`,
  `heading.innerHTML = \`\${timeGreeting}, <span class="text-emerald-400 font-bold">\${AppState.student.name.split(' ')[0]}</span>\`;`
);

// 8. RENDER HOME DEADLINES BUTTONS AND BADGES
content = content.replace(
  `task.subjectKey === 'maths' ? 'bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300' :
                task.subjectKey === 'chemistry' ? 'bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-200' :
                'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200'`,
  `task.subjectKey === 'maths' ? 'bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 border border-surface-200/80 font-semibold' :
                task.subjectKey === 'chemistry' ? 'bg-brand-50 dark:bg-brand-950/70 text-brand-800 dark:text-brand-300 border border-brand-200/60 font-semibold' :
                'bg-rose-50 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200/60 font-semibold'`
);
content = content.replace(
  `px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs flex-shrink-0 transition-colors`,
  `px-3.5 py-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs flex items-center gap-1 shadow-xs flex-shrink-0 transition-colors`
);

// 9. PROGRESS VIEW AND SUBJECT SPEC METRICS
content = content.replace(
  `bg-gradient-to-r from-brand-600 to-accent-cyan h-full rounded-full transition-all duration-500`,
  `bg-brand-600 h-full rounded-full transition-all duration-500`
);
content = content.replace(
  `text-2xl font-mono font-extrabold text-accent-cyan">8.5 hrs<`,
  `text-2xl font-mono font-extrabold text-brand-700 dark:text-brand-300">8.5 hrs<`
);
content = content.replace(
  `text-[10px] font-mono text-accent-cyan font-bold">2.1h<`,
  `text-[10px] font-mono text-brand-700 dark:text-brand-300 font-bold">2.1h<`
);
content = content.replace(
  `w-full bg-accent-cyan rounded-t-lg shadow-sm`,
  `w-full bg-brand-600 rounded-t-lg shadow-xs`
);
content = content.replace(
  `text-[11px] font-bold text-accent-cyan">Thu<`,
  `text-[11px] font-bold text-brand-700 dark:text-brand-300">Thu<`
);
content = content.replace(
  `barColor = 'bg-accent-cyan';\n          textColor = 'text-accent-cyan';`,
  `barColor = 'bg-brand-600';\n          textColor = 'text-brand-700 dark:text-brand-300';`
);

// 10. LEADERBOARDS AVATAR & MYRO COPILOT
content = content.replace(
  `st.isUser ? 'bg-gradient-to-br from-brand-600 to-accent-purple text-white'`,
  `st.isUser ? 'bg-brand-700 text-white font-extrabold'`
);
content = content.replace(
  `bg-gradient-to-tr from-brand-600 via-brand-700 to-accent-cyan text-white flex items-center justify-center shadow-xs`,
  `bg-brand-700 text-white flex items-center justify-center shadow-xs border border-brand-800`
);
content = content.replace(
  `text-accent-cyan font-bold text-xs`,
  `text-brand-700 dark:text-brand-400 font-bold text-xs`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('🎉 Successfully applied refined color palette and dark hero section to index.html');

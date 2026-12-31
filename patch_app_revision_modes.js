const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'app.html');
let content = fs.readFileSync(targetFile, 'utf8');

// 1. Update Revision Mode Switcher in app.html
const oldSwitcher = `          <!-- Revision Mode Switcher -->
          <div class="flex items-center gap-1.5 bg-surface-100 dark:bg-surface-800 p-1 rounded-xl text-xs font-semibold">
            <button onclick="switchRevisionMode('quiz', this)" id="rev-tab-quiz" class="rev-mode-btn px-3.5 py-1 rounded-lg bg-white dark:bg-surface-900 text-surface-900 dark:text-white shadow-xs flex items-center gap-1.5">
              <i data-lucide="zap" class="w-3.5 h-3.5 text-amber-500"></i>
              <span>Diagnostic Quiz</span>
            </button>
            <button onclick="switchRevisionMode('flashcards', this)" id="rev-tab-flashcards" class="rev-mode-btn px-3.5 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white flex items-center gap-1.5">
              <i data-lucide="layers" class="w-3.5 h-3.5"></i>
              <span>Flashcards (6)</span>
            </button>
            <button onclick="switchRevisionMode('weak-topics', this)" id="rev-tab-weak" class="rev-mode-btn px-3.5 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white flex items-center gap-1.5">
              <i data-lucide="activity" class="w-3.5 h-3.5"></i>
              <span>Weak Topics Drill</span>
            </button>
          </div>`;

const newSwitcher = `          <!-- Revision Mode Switcher (6 Complete CBC Learning Modes) -->
          <div class="flex items-center gap-1 bg-surface-100 dark:bg-surface-800 p-1 rounded-xl text-xs font-semibold overflow-x-auto max-w-full">
            <button onclick="switchRevisionMode('daily', this)" id="rev-tab-daily" class="rev-mode-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white flex items-center gap-1.5">
              <i data-lucide="calendar" class="w-3.5 h-3.5 text-purple-500"></i>
              <span>Daily Review</span>
            </button>
            <button onclick="switchRevisionMode('quiz', this)" id="rev-tab-quiz" class="rev-mode-btn px-3 py-1 rounded-lg bg-purple-600 text-white shadow-xs flex items-center gap-1.5">
              <i data-lucide="zap" class="w-3.5 h-3.5 text-amber-400"></i>
              <span>Topic Practice</span>
            </button>
            <button onclick="switchRevisionMode('flashcards', this)" id="rev-tab-flashcards" class="rev-mode-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white flex items-center gap-1.5">
              <i data-lucide="layers" class="w-3.5 h-3.5 text-teal-500"></i>
              <span>Flashcards (6)</span>
            </button>
            <button onclick="switchRevisionMode('active-recall', this)" id="rev-tab-active-recall" class="rev-mode-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white flex items-center gap-1.5">
              <i data-lucide="brain" class="w-3.5 h-3.5 text-indigo-500"></i>
              <span>Active Recall</span>
            </button>
            <button onclick="switchRevisionMode('weak-topics', this)" id="rev-tab-weak" class="rev-mode-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white flex items-center gap-1.5">
              <i data-lucide="alert-circle" class="w-3.5 h-3.5 text-rose-500"></i>
              <span>Mistake Review</span>
            </button>
            <button onclick="switchRevisionMode('exam', this)" id="rev-tab-exam" class="rev-mode-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white flex items-center gap-1.5">
              <i data-lucide="file-text" class="w-3.5 h-3.5 text-emerald-500"></i>
              <span>Exam Practice</span>
            </button>
          </div>`;

content = content.replace(oldSwitcher, newSwitcher);

// 2. Add Daily Review, Active Recall, and Exam Practice mode containers in app.html
const modeContainersToAdd = `
            <!-- MODE 4: DAILY REVIEW QUEUE -->
            <div id="revision-mode-daily" class="hidden space-y-4">
              <div class="p-5 rounded-2xl bg-gradient-to-br from-purple-500/10 via-teal-500/10 to-transparent border border-purple-200 dark:border-purple-900 space-y-2">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-purple-600 animate-pulse"></span>
                    <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">Daily Spaced Retention Queue</h3>
                  </div>
                  <span class="text-xs font-mono font-bold text-purple-700 bg-purple-100 dark:bg-purple-950 px-2.5 py-0.5 rounded-full">3 Items Due Today</span>
                </div>
                <p class="text-xs text-surface-500">Leitner spaced repetition schedules concepts right before neural decay occurs for long-term mastery.</p>
              </div>

              <div class="space-y-3">
                <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 flex items-center justify-between">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      <span class="text-[10px] font-mono font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded">MATHEMATICS</span>
                      <h4 class="text-xs font-bold text-surface-900 dark:text-white">Linear Equations with Fractional Coefficients</h4>
                    </div>
                    <p class="text-[11px] text-surface-400">Card in Leitner Box 2 • Scheduled retention recall</p>
                  </div>
                  <button onclick="switchRevisionMode('flashcards', document.getElementById('rev-tab-flashcards'))" class="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition">
                    Review Card
                  </button>
                </div>

                <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 flex items-center justify-between">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      <span class="text-[10px] font-mono font-bold bg-teal-50 text-teal-700 px-2 py-0.5 rounded">INTEGRATED SCIENCE</span>
                      <h4 class="text-xs font-bold text-surface-900 dark:text-white">Ohm's Law Circuit Calculations (V = I × R)</h4>
                    </div>
                    <p class="text-[11px] text-surface-400">Card in Leitner Box 1 • Review today (+10 XP)</p>
                  </div>
                  <button onclick="switchRevisionMode('flashcards', document.getElementById('rev-tab-flashcards'))" class="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition">
                    Review Card
                  </button>
                </div>
              </div>
            </div>

            <!-- MODE 5: ACTIVE RECALL RETRIEVAL -->
            <div id="revision-mode-active-recall" class="hidden space-y-4">
              <div class="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 space-y-4 shadow-card">
                <div class="flex items-center justify-between pb-3 border-b border-surface-100 dark:border-surface-800">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-purple-600 bg-purple-50 dark:bg-purple-950 px-2.5 py-1 rounded-full">Active Memory Retrieval Drill</span>
                  <span class="text-xs font-mono font-bold text-amber-600">+15 XP Drill</span>
                </div>
                <h3 class="text-sm sm:text-base font-extrabold text-surface-900 dark:text-white leading-relaxed">
                  State Ohm's Law and explain the relationship between current, voltage, and electrical resistance in a closed circuit.
                </h3>
                <textarea id="app-ar-input" rows="3" placeholder="Type your recalled explanation from memory before checking the answer key..." class="w-full p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 text-xs focus:outline-none"></textarea>
                <div class="flex items-center justify-between pt-2">
                  <button onclick="revealAppActiveRecall()" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition">
                    Check Rubric & Model Answer
                  </button>
                  <div id="app-ar-feedback" class="hidden text-xs text-surface-700 dark:text-surface-300 font-medium max-w-md p-3 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
                    <strong>Model Answer:</strong> Current (I) is directly proportional to voltage (V) and inversely proportional to resistance (R): V = I × R.
                  </div>
                </div>
              </div>
            </div>

            <!-- MODE 6: EXAM PRACTICE SIMULATOR -->
            <div id="revision-mode-exam" class="hidden space-y-4">
              <div class="p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 space-y-3">
                <div class="flex items-center justify-between">
                  <h3 class="text-sm font-extrabold text-surface-900 dark:text-white">KICD Grade 8 Assessment Papers</h3>
                  <span class="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">KNEC Aligned</span>
                </div>
                <p class="text-xs text-surface-500">Timed assessments matching national examination specifications with official mark schemes.</p>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <div class="p-4 rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950 space-y-2">
                    <span class="text-[10px] font-bold uppercase text-purple-700">Mathematics Paper 1</span>
                    <h4 class="text-xs font-bold text-surface-900 dark:text-white">Linear Relations, Quadratics & Commercial Arithmetic</h4>
                    <button onclick="startRevisionQuiz('maths')" class="w-full mt-2 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition">
                      Start Mock Exam (25m)
                    </button>
                  </div>
                  <div class="p-4 rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950 space-y-2">
                    <span class="text-[10px] font-bold uppercase text-teal-700">Integrated Science Paper 1</span>
                    <h4 class="text-xs font-bold text-surface-900 dark:text-white">Circuit Electricity, Chemical Acids & Cell Biology</h4>
                    <button onclick="startRevisionQuiz('integrated-science')" class="w-full mt-2 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition">
                      Start Mock Exam (20m)
                    </button>
                  </div>
                </div>
              </div>
            </div>
`;

if (!content.includes('revision-mode-daily')) {
  content = content.replace(
    '<!-- MODE 3: TARGETED WEAK TOPICS DRILL -->',
    modeContainersToAdd + '\n            <!-- MODE 3: TARGETED WEAK TOPICS DRILL -->'
  );
}

// 3. Update switchRevisionMode function in app.html
const oldSwitchFn = `    function switchRevisionMode(mode, btn) {
      AppState.activeRevisionMode = mode;
      
      document.getElementById('revision-mode-quiz').classList.toggle('hidden', mode !== 'quiz');
      document.getElementById('revision-mode-flashcards').classList.toggle('hidden', mode !== 'flashcards');
      document.getElementById('revision-mode-weak').classList.toggle('hidden', mode !== 'weak-topics');

      document.querySelectorAll('.rev-mode-btn').forEach(b => {
        b.className = "rev-mode-btn px-3.5 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white flex items-center gap-1.5";
      });
      btn.className = "rev-mode-btn px-3.5 py-1 rounded-lg bg-purple-600 text-white shadow-xs flex items-center gap-1.5";
      
      lucide.createIcons();
    }`;

const newSwitchFn = `    function switchRevisionMode(mode, btn) {
      AppState.activeRevisionMode = mode;
      
      const quizEl = document.getElementById('revision-mode-quiz');
      const fcEl = document.getElementById('revision-mode-flashcards');
      const weakEl = document.getElementById('revision-mode-weak');
      const dailyEl = document.getElementById('revision-mode-daily');
      const arEl = document.getElementById('revision-mode-active-recall');
      const examEl = document.getElementById('revision-mode-exam');

      if (quizEl) quizEl.classList.toggle('hidden', mode !== 'quiz');
      if (fcEl) fcEl.classList.toggle('hidden', mode !== 'flashcards');
      if (weakEl) weakEl.classList.toggle('hidden', mode !== 'weak-topics' && mode !== 'mistakes');
      if (dailyEl) dailyEl.classList.toggle('hidden', mode !== 'daily');
      if (arEl) arEl.classList.toggle('hidden', mode !== 'active-recall');
      if (examEl) examEl.classList.toggle('hidden', mode !== 'exam');

      document.querySelectorAll('.rev-mode-btn').forEach(b => {
        b.className = "rev-mode-btn px-3 py-1 rounded-lg text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white flex items-center gap-1.5";
      });
      if (btn) {
        btn.className = "rev-mode-btn px-3 py-1 rounded-lg bg-purple-600 text-white shadow-xs flex items-center gap-1.5";
      }
      
      if (mode === 'flashcards') {
        renderFlashcard();
      }

      if (window.lucide) lucide.createIcons();
    }

    function revealAppActiveRecall() {
      const fb = document.getElementById('app-ar-feedback');
      if (fb) fb.classList.remove('hidden');
    }`;

content = content.replace(oldSwitchFn, newSwitchFn);

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully updated app.html with all 6 revision modes!');

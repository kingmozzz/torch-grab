const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'independent.html');
let content = fs.readFileSync(targetFile, 'utf8');

// 1. Replace renderPlannerWeekly and add deletePlannerTask
const oldPlannerCode = `    // 15. Study Planner Controller
    function renderPlannerWeekly(profile) {
      const grid = document.getElementById('planner-weekly-grid');
      const taskList = document.getElementById('planner-tasks-list');
      
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      grid.innerHTML = days.map((d, i) => \`
        <div class="p-3 rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950 text-center space-y-2">
          <div class="text-xs font-bold uppercase \${i < 5 ? 'text-teal-600' : 'text-surface-400'}">\${d}</div>
          <div class="p-2 rounded-lg bg-white dark:bg-surface-900 border border-surface-100 dark:border-surface-800 text-[11px] font-medium">
            \${i === 0 ? 'Maths Review' : (i === 1 ? 'Circuits Lab' : (i === 2 ? 'Agribusiness Lab' : (i === 3 ? 'Active Recall' : (i === 4 ? 'Diagnostic' : 'Free Study'))))}
          </div>
          <span class="text-[10px] font-mono text-surface-400">\${i < 5 ? '35m planned' : 'Rest'}</span>
        </div>
      \`).join('');

      const tasks = [
        { id: 'task-1', title: 'Mathematics: Linear Equations LCM elimination', duration: 30, completed: true },
        { id: 'task-2', title: 'Science: Calculate V = I × R across parallel loops', duration: 35, completed: false },
        { id: 'task-3', title: 'Agriculture: Soil conservation & terracing practical', duration: 40, completed: false }
      ];

      taskList.innerHTML = tasks.map(t => \`
        <div class="p-3 rounded-xl border border-surface-200 dark:border-surface-800 flex items-center justify-between transition hover:border-teal-200">
          <div class="flex items-center gap-3">
            <input type="checkbox" \${t.completed ? 'checked' : ''} onchange="togglePlannerTask('\${t.id}')" class="w-4 h-4 text-teal-600 rounded" />
            <div>
              <span class="text-xs font-bold \${t.completed ? 'line-through text-surface-400' : 'text-surface-900 dark:text-white'}">\${t.title}</span>
              <span class="text-[10px] text-surface-400 block">\${t.duration} mins target</span>
            </div>
          </div>
          <button onclick="navigateTo('practice')" class="px-3 py-1 rounded-lg bg-surface-100 hover:bg-teal-50 text-teal-700 text-xs font-bold transition">
            Start &rarr;
          </button>
        </div>
      \`).join('');
    }`;

const newPlannerCode = `    // 15. Study Planner Controller (Genuine User Tasks & No Hardcoded Fallbacks)
    function renderPlannerWeekly(profile) {
      const grid = document.getElementById('planner-weekly-grid');
      const taskList = document.getElementById('planner-tasks-list');
      
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      if (grid) {
        grid.innerHTML = days.map((d, i) => \`
          <div class="p-3 rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950 text-center space-y-2">
            <div class="text-xs font-bold uppercase \${i < 5 ? 'text-teal-600' : 'text-surface-400'}">\${d}</div>
            <div class="p-2 rounded-lg bg-white dark:bg-surface-900 border border-surface-100 dark:border-surface-800 text-[11px] font-medium">
              \${i === 0 ? 'Mathematics' : (i === 1 ? 'Sciences' : (i === 2 ? 'Agriculture' : (i === 3 ? 'Recall Drill' : (i === 4 ? 'Exam Prep' : 'Self Review'))))}
            </div>
            <span class="text-[10px] font-mono text-surface-400">\${i < 5 ? '30m target' : 'Rest / Review'}</span>
          </div>
        \`).join('');
      }

      const tasks = profile.todayPlan || [];
      if (!taskList) return;

      if (tasks.length === 0) {
        taskList.innerHTML = \`
          <div class="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 text-center space-y-2">
            <div class="w-10 h-10 mx-auto rounded-full bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              <i data-lucide="calendar" class="w-5 h-5"></i>
            </div>
            <h4 class="text-sm font-bold text-surface-900 dark:text-white">No Study Sessions Scheduled</h4>
            <p class="text-xs text-surface-500">Your timetable is clear. Click "Add Study Task" above or "Auto-Plan with Myro" to build a personalized study session.</p>
          </div>
        \`;
        if (window.lucide) window.lucide.createIcons();
        return;
      }

      taskList.innerHTML = tasks.map(t => \`
        <div class="p-3.5 rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 flex items-center justify-between transition hover:border-teal-300">
          <div class="flex items-center gap-3 min-w-0">
            <input type="checkbox" \${t.completed ? 'checked' : ''} onchange="togglePlannerTask('\${t.id}')" class="w-4 h-4 text-teal-600 rounded cursor-pointer" />
            <div class="min-w-0">
              <span class="text-xs font-bold \${t.completed ? 'line-through text-surface-400' : 'text-surface-900 dark:text-white'} block truncate">\${t.title}</span>
              <div class="flex items-center gap-2 text-[10px] text-surface-400 mt-0.5">
                <span class="font-bold text-teal-700">\${t.subject || 'Core CBC'}</span>
                <span>•</span>
                <span>\${t.duration || 25} mins target</span>
                \${t.timeSlot ? \`<span>•</span><span>\${t.timeSlot}</span>\` : ''}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="startPlannerSession('\${t.activityType || 'practice'}', '\${t.topicId || 'math-linear-eq'}')" class="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-bold transition flex items-center gap-1">
              <span>Start</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="deletePlannerTask('\${t.id}')" class="p-1.5 rounded-lg hover:bg-rose-50 text-surface-400 hover:text-rose-600 transition" title="Delete Task">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      \`).join('');

      if (window.lucide) window.lucide.createIcons();
    }

    function startPlannerSession(activityType, topicId) {
      if (activityType === 'flashcards' || activityType === 'revision') {
        switchRevisionTab('flashcards');
      } else if (activityType === 'active-recall') {
        switchRevisionTab('active-recall');
      } else if (activityType === 'exam') {
        switchRevisionTab('exam');
      } else {
        switchRevisionTab('practice');
      }
      navigateTo('revision');
    }

    async function deletePlannerTask(taskId) {
      try {
        const res = await fetch('/api/independent/planner/delete-task', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ taskId })
        });
        const data = await res.json();
        if (data.success) {
          triggerLevelUpToast('Task Removed', 'Timetable Updated');
          refreshOverview();
        }
      } catch (err) {
        console.error(err);
      }
    }`;

content = content.replace(oldPlannerCode, newPlannerCode);

// 2. Replace renderAnalyticsView to eliminate fake fallback values (890, Bronze Scholar, 195, 87.5%, 8, 5)
const oldAnalyticsCode = `    // 16. Analytics Controller (Genuine Calculated Metrics)
    function renderAnalyticsView(analytics) {
      const kpis = analytics.kpis || {};
      const kpiContainer = document.getElementById('analytics-kpi-grid');
      kpiContainer.innerHTML = \`
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Total XP</span>
          <div class="text-sm font-extrabold text-amber-600 font-mono mt-0.5">\${kpis.totalXp || 890} XP</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Global Rank</span>
          <div class="text-sm font-extrabold text-teal-600 mt-0.5 truncate">\${kpis.rankName || 'Bronze Scholar'}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Study Time</span>
          <div class="text-sm font-extrabold text-surface-900 dark:text-white font-mono mt-0.5">\${kpis.totalMinutes || 195} mins</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Diagnostic Accuracy</span>
          <div class="text-sm font-extrabold text-emerald-600 font-mono mt-0.5">\${kpis.accuracyPercent || '87.5%'}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Topics Mastered</span>
          <div class="text-sm font-extrabold text-surface-900 dark:text-white font-mono mt-0.5">\${kpis.topicsMastered || 8}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Habit Consistency</span>
          <div class="text-sm font-extrabold text-amber-600 font-mono mt-0.5">\${kpis.streakDays || 5} Days</div>
        </div>
      \`;`;

const newAnalyticsCode = `    // 16. Analytics Controller (Genuine Calculated Metrics from Verified Activity)
    function renderAnalyticsView(analytics) {
      const kpis = analytics.kpis || {};
      const kpiContainer = document.getElementById('analytics-kpi-grid');
      const totalXp = (kpis.totalXp !== undefined && kpis.totalXp !== null) ? kpis.totalXp : (AppState.profile?.totalXp || 0);
      const rankName = kpis.rankName || AppState.profile?.rankName || (window.progressionEngine ? window.progressionEngine.getLevelAndRank(totalXp).levelTitle : 'Copper Scholar I');
      const totalMinutes = (kpis.totalMinutes !== undefined && kpis.totalMinutes !== null) ? kpis.totalMinutes : (AppState.profile?.studyTimeMinutes || 0);
      const accuracyPercent = (kpis.accuracyPercent !== undefined && kpis.accuracyPercent !== null) ? (typeof kpis.accuracyPercent === 'number' ? kpis.accuracyPercent + '%' : kpis.accuracyPercent) : '0%';
      const topicsMastered = (kpis.topicsMastered !== undefined && kpis.topicsMastered !== null) ? kpis.topicsMastered : (AppState.profile?.topicsMasteredCount || 0);
      const streakDays = (kpis.streakDays !== undefined && kpis.streakDays !== null) ? kpis.streakDays : (AppState.profile?.streakDays || 0);

      kpiContainer.innerHTML = \`
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Total XP</span>
          <div class="text-sm font-extrabold text-amber-600 font-mono mt-0.5">\${totalXp} XP</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Academic Rank</span>
          <div class="text-sm font-extrabold text-teal-600 mt-0.5 truncate">\${rankName}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Study Time</span>
          <div class="text-sm font-extrabold text-surface-900 dark:text-white font-mono mt-0.5">\${totalMinutes} mins</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Diagnostic Accuracy</span>
          <div class="text-sm font-extrabold text-emerald-600 font-mono mt-0.5">\${accuracyPercent}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Topics Mastered</span>
          <div class="text-sm font-extrabold text-surface-900 dark:text-white font-mono mt-0.5">\${topicsMastered}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
          <span class="text-[10px] font-bold uppercase text-surface-400">Habit Consistency</span>
          <div class="text-sm font-extrabold text-amber-600 font-mono mt-0.5">\${streakDays} Days</div>
        </div>
      \`;`;

content = content.replace(oldAnalyticsCode, newAnalyticsCode);

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully updated planner and analytics controllers in independent.html!');

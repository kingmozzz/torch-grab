const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

console.log('Current index.html length before JS overhaul:', html.length);

// 1. Update updateGreeting function to use soft teal name and dynamic time-of-day
const oldUpdateGreeting = `    function updateGreeting() {
      const heading = document.getElementById('home-greeting-heading');
      if (!heading) return;

      const hour = new Date().getHours();
      let timeGreeting = 'Good morning';
      if (hour >= 12 && hour < 18) {
        timeGreeting = 'Good afternoon';
      } else if (hour >= 18 || hour < 5) {
        timeGreeting = 'Good evening';
      }

      heading.innerHTML = \`\${timeGreeting}, <span class="text-coral-400 font-bold">\${AppState.student.name.split(' ')[0]}</span>\`;
    }`;

const newUpdateGreeting = `    function updateGreeting() {
      const heading = document.getElementById('home-greeting-heading');
      if (!heading) return;

      const hour = new Date().getHours();
      let timeGreeting = 'Good morning';
      if (hour >= 12 && hour < 18) {
        timeGreeting = 'Good afternoon';
      } else if (hour >= 18 || hour < 5) {
        timeGreeting = 'Good evening';
      }

      const studentName = AppState.student.displayName || AppState.student.name;
      heading.innerHTML = \`\${timeGreeting}, <span class="text-teal-300 font-extrabold" id="home-student-name">\${studentName}</span>\`;
      
      const streakSub = document.getElementById('home-greeting-sub');
      if (streakSub) {
        streakSub.innerHTML = \`Welcome back. You’re on a <strong class="text-amber-300 font-semibold">\${AppState.streakDays}-day study streak</strong>. Review your immediate homework deadlines and continue your GCSE curriculum revision below.\`;
      }
      
      const yearBadge = document.getElementById('home-year-badge');
      if (yearBadge) {
        yearBadge.innerHTML = \`<span class="w-1.5 h-1.5 rounded-full bg-teal-400"></span> \${AppState.student.year || 'Year 11'} • \${AppState.student.form || 'Form 11B'}\`;
      }

      const schoolBadge = document.getElementById('home-school-badge');
      if (schoolBadge) {
        schoolBadge.innerText = \`\${AppState.student.school || 'Greenwood Secondary'} • GCSE Academic Pathway\`;
      }
    }`;

html = html.replace(oldUpdateGreeting, newUpdateGreeting);
console.log('✓ Updated updateGreeting function');

// 2. Update calculateOverallProgress and updateProgressDisplay for clean baseline accuracy
const oldCalcSection = `    function calculateOverallProgress() {
      // 1. Subject Syllabus Average (60% weight)
      const subKeys = Object.keys(AppState.subjectProgress);
      const subSum = subKeys.reduce((acc, k) => acc + AppState.subjectProgress[k], 0);
      const subAvg = subSum / subKeys.length;

      // 2. Homework Completion Rate (25% weight)
      const totalAsg = AppState.assignments.length;
      const completedAsg = AppState.assignments.filter(a => a.completed).length;
      const hwRate = totalAsg > 0 ? (completedAsg / totalAsg) * 100 : 0;

      // 3. Revision Diagnostic Accuracy (15% weight)
      const quizAccuracy = AppState.quizStats.answered > 0
        ? (AppState.quizStats.correct / AppState.quizStats.answered) * 100
        : 86; // baseline

      // Calculated overall percentage
      const calculated = Math.round((0.60 * subAvg) + (0.25 * hwRate) + (0.15 * quizAccuracy));
      AppState.overallProgress = Math.min(100, Math.max(0, calculated));

      // Update UI components
      updateProgressDisplay(completedAsg, totalAsg, quizAccuracy);
      saveUserState();
      return AppState.overallProgress;
    }

    function updateProgressDisplay(completedAsg, totalAsg, quizAccuracy) {
      const pct = AppState.overallProgress;

      // Update Homepage Dial
      const pctEl = document.getElementById('home-progress-pct');
      if (pctEl) pctEl.innerText = \`\${pct}%\`;

      const dialCircle = document.getElementById('home-progress-dial-circle');
      if (dialCircle) {
        // Circumference for r=32 is ~201
        const offset = 201 - (201 * (pct / 100));
        dialCircle.style.strokeDashoffset = offset;
      }

      // Update Homepage Subdetails
      const subdetail1 = document.getElementById('home-progress-subdetail-1');
      if (subdetail1) {
        subdetail1.innerHTML = \`Homework: <strong class="text-surface-900 dark:text-white">\${completedAsg} of \${totalAsg} Completed</strong>\`;
      }
      const subdetail2 = document.getElementById('home-progress-subdetail-2');
      if (subdetail2) {
        subdetail2.innerHTML = \`Diagnostic Accuracy: <strong class="text-accent-emerald">\${Math.round(quizAccuracy)}%</strong>\`;
      }

      // Update Sidebar Progress Badge
      const sbProgress = document.getElementById('sidebar-progress-badge');
      if (sbProgress) sbProgress.innerText = \`\${pct}%\`;

      // Update Analytics Page KPIs if present
      const statAcc = document.getElementById('progress-stat-accuracy');
      if (statAcc) statAcc.innerText = \`\${Math.round(quizAccuracy)}%\`;
      const statAccDet = document.getElementById('progress-stat-accuracy-detail');
      if (statAccDet) statAccDet.innerText = \`Based on \${AppState.quizStats.answered} verified quiz attempts\`;

      const statHw = document.getElementById('progress-stat-homework');
      if (statHw) statHw.innerText = \`\${Math.round((completedAsg / totalAsg) * 100)}%\`;
      const statHwDet = document.getElementById('progress-stat-homework-detail');
      if (statHwDet) statHwDet.innerText = \`\${completedAsg} of \${totalAsg} assignments submitted\`;

      // Update Sidebar Assignments Badge
      const pendingDue = AppState.assignments.filter(a => a.status === 'due-soon' && !a.completed).length;
      const sidebarBadge = document.getElementById('sidebar-assignments-badge');
      if (sidebarBadge) {
        sidebarBadge.innerText = \`\${pendingDue} Due\`;
      }
    }`;

const newCalcSection = `    function calculateOverallProgress() {
      // 1. Subject Syllabus Average (60% weight)
      const subKeys = Object.keys(AppState.subjectProgress || {});
      let subAvg = 0;
      if (subKeys.length > 0) {
        const subSum = subKeys.reduce((acc, k) => acc + (AppState.subjectProgress[k] || 0), 0);
        subAvg = subSum / subKeys.length;
      }

      // 2. Homework Completion Rate (25% weight)
      const totalAsg = AppState.assignments ? AppState.assignments.length : 0;
      const completedAsg = AppState.assignments ? AppState.assignments.filter(a => a.completed).length : 0;
      const hwRate = totalAsg > 0 ? (completedAsg / totalAsg) * 100 : 0;

      // 3. Revision Diagnostic Accuracy (15% weight)
      const quizAnswered = AppState.quizStats ? AppState.quizStats.answered : 0;
      const quizAccuracy = quizAnswered > 0
        ? (AppState.quizStats.correct / quizAnswered) * 100
        : 0;

      // Calculated overall percentage
      let calculated = 0;
      if (subKeys.length > 0 || completedAsg > 0 || quizAnswered > 0) {
        calculated = Math.round((0.60 * subAvg) + (0.25 * hwRate) + (0.15 * quizAccuracy));
      }
      AppState.overallProgress = Math.min(100, Math.max(0, calculated));

      // Update UI components
      updateProgressDisplay(completedAsg, totalAsg, quizAccuracy);
      saveUserState();
      return AppState.overallProgress;
    }

    function updateProgressDisplay(completedAsg, totalAsg, quizAccuracy) {
      const pct = AppState.overallProgress;

      // Update Homepage Dial
      const pctEl = document.getElementById('home-progress-pct');
      if (pctEl) {
        pctEl.innerText = (AppState.userLevel === 0 && completedAsg === 0 && (!AppState.quizStats || AppState.quizStats.answered === 0))
          ? '0%'
          : \`\${pct}%\`;
      }

      const dialCircle = document.getElementById('home-progress-dial-circle');
      if (dialCircle) {
        const offset = 201 - (201 * (pct / 100));
        dialCircle.style.strokeDashoffset = offset;
      }

      // Update Homepage Subdetails
      const subdetail1 = document.getElementById('home-progress-subdetail-1');
      if (subdetail1) {
        subdetail1.innerHTML = \`Homework: <strong class="text-surface-900 dark:text-white">\${completedAsg} of \${totalAsg} Completed</strong>\`;
      }
      const subdetail2 = document.getElementById('home-progress-subdetail-2');
      if (subdetail2) {
        if (AppState.quizStats && AppState.quizStats.answered > 0) {
          subdetail2.innerHTML = \`Diagnostic Accuracy: <strong class="text-accent-emerald">\${Math.round(quizAccuracy)}%</strong>\`;
        } else {
          subdetail2.innerHTML = \`Diagnostic Accuracy: <strong class="text-surface-400">Not yet assessed</strong>\`;
        }
      }

      // Update Sidebar Progress Badge
      const sbProgress = document.getElementById('sidebar-progress-badge');
      if (sbProgress) sbProgress.innerText = \`\${pct}%\`;

      // Update Analytics Page KPIs if present
      const statAcc = document.getElementById('progress-stat-accuracy');
      if (statAcc) {
        statAcc.innerText = (AppState.quizStats && AppState.quizStats.answered > 0) ? \`\${Math.round(quizAccuracy)}%\` : '0%';
      }
      const statAccDet = document.getElementById('progress-stat-accuracy-detail');
      if (statAccDet) {
        statAccDet.innerText = \`Based on \${AppState.quizStats ? AppState.quizStats.answered : 0} verified quiz attempts\`;
      }

      const statHw = document.getElementById('progress-stat-homework');
      if (statHw) statHw.innerText = \`\${Math.round((completedAsg / totalAsg) * 100)}%\`;
      const statHwDet = document.getElementById('progress-stat-homework-detail');
      if (statHwDet) statHwDet.innerText = \`\${completedAsg} of \${totalAsg} assignments submitted\`;

      // Update Study time display in analytics
      const studyHours = ((AppState.studyTimeMinutes || 0) / 60).toFixed(1);
      const statStudy = document.getElementById('progress-stat-studytime');
      if (statStudy) statStudy.innerText = \`\${studyHours} hrs\`;

      // Update Sidebar Assignments Badge (only if pending tasks > 0)
      const pendingDue = AppState.assignments.filter(a => a.status === 'due-soon' && !a.completed).length;
      const sidebarBadge = document.getElementById('sidebar-assignments-badge');
      if (sidebarBadge) {
        sidebarBadge.innerText = \`\${pendingDue} Due\`;
        if (pendingDue === 0) {
          sidebarBadge.classList.add('hidden');
        } else {
          sidebarBadge.classList.remove('hidden');
        }
      }
    }`;

html = html.replace(oldCalcSection, newCalcSection);
console.log('✓ Updated calculateOverallProgress and updateProgressDisplay');

// 3. Update renderProgressSubjectBars for unassessed new students
const oldProgressSubjectBars = `    function renderProgressSubjectBars() {
      const container = document.getElementById('progress-subject-bars-container');
      if (!container) return;

      const meterColors = {
        maths: 'bg-turquoise-500',
        english: 'bg-purple-600',
        chemistry: 'bg-emerald-500',
        physics: 'bg-sky-500',
        biology: 'bg-green-500',
        compsci: 'bg-slate-600',
        history: 'bg-amber-500',
        spanish: 'bg-coral-500'
      };

      container.innerHTML = AppState.subjects.map(sub => {
        const score = AppState.subjectProgress[sub.progressKey] || 80;
        let rating = 'Proficient';
        let textColor = 'text-surface-700 dark:text-surface-300';
        const barColor = meterColors[sub.id] || 'bg-turquoise-500';

        if (score >= 90) {
          rating = 'Distinction';
          textColor = 'text-turquoise-600 dark:text-turquoise-400';
        } else if (score >= 85) {
          rating = 'Advanced';
          textColor = 'text-purple-600 dark:text-purple-400';
        } else if (score >= 80) {
          rating = 'Strong';
          textColor = 'text-coral-600 dark:text-coral-400';
        } else if (score < 75) {
          rating = 'Needs Attention';
          textColor = 'text-amber-600 dark:text-amber-400';
        }

        return \`
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-surface-900 dark:text-white">\${sub.name}</span>
              <div class="flex items-center gap-2">
                <span class="text-[11px] font-semibold \${textColor}">\${rating}</span>
                <span class="font-mono font-bold text-surface-700 dark:text-surface-300">\${score}%</span>
              </div>
            </div>
            <div class="w-full bg-surface-100 dark:bg-surface-800 h-2.5 rounded-full overflow-hidden p-0.5">
              <div class="\${barColor} h-full rounded-full transition-all duration-700" style="width: \${score}%"></div>
            </div>
          </div>
        \`;
      }).join('');
    }`;

const newProgressSubjectBars = `    function renderProgressSubjectBars() {
      const container = document.getElementById('progress-subject-bars-container');
      if (!container) return;

      const meterColors = {
        maths: 'bg-turquoise-500',
        english: 'bg-purple-600',
        chemistry: 'bg-emerald-500',
        physics: 'bg-sky-500',
        biology: 'bg-green-500',
        compsci: 'bg-slate-600',
        history: 'bg-amber-500',
        spanish: 'bg-coral-500'
      };

      container.innerHTML = AppState.subjects.map(sub => {
        const isAssessed = AppState.subjectProgress && AppState.subjectProgress[sub.progressKey] !== undefined;
        const score = isAssessed ? AppState.subjectProgress[sub.progressKey] : 0;
        let rating = 'Proficient';
        let textColor = 'text-surface-700 dark:text-surface-300';
        const barColor = meterColors[sub.id] || 'bg-turquoise-500';

        if (!isAssessed || (AppState.userLevel === 0 && (!AppState.completedSessions || AppState.completedSessions === 0))) {
          rating = 'Not Yet Assessed';
          textColor = 'text-surface-400 dark:text-surface-500';
        } else if (score >= 90) {
          rating = 'Distinction';
          textColor = 'text-turquoise-600 dark:text-turquoise-400';
        } else if (score >= 85) {
          rating = 'Advanced';
          textColor = 'text-purple-600 dark:text-purple-400';
        } else if (score >= 80) {
          rating = 'Strong';
          textColor = 'text-coral-600 dark:text-coral-400';
        } else if (score < 75) {
          rating = 'Needs Attention';
          textColor = 'text-amber-600 dark:text-amber-400';
        }

        return \`
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-surface-900 dark:text-white">\${sub.name}</span>
              <div class="flex items-center gap-2">
                <span class="text-[11px] font-semibold \${textColor}">\${rating}</span>
                <span class="font-mono font-bold text-surface-700 dark:text-surface-300">\${isAssessed ? score + '%' : 'Diagnostic Required'}</span>
              </div>
            </div>
            <div class="w-full bg-surface-100 dark:bg-surface-800 h-2.5 rounded-full overflow-hidden p-0.5">
              <div class="\${barColor} h-full rounded-full transition-all duration-700" style="width: \${isAssessed ? score : 0}%"></div>
            </div>
          </div>
        \`;
      }).join('');
    }`;

html = html.replace(oldProgressSubjectBars, newProgressSubjectBars);
console.log('✓ Updated renderProgressSubjectBars');

// 4. Overhaul Revision Engine (Timer, Idle detection, Dynamic Questions, Numerical & MCQ, Summary) & Account Switcher
const oldRevisionStart = `    function startRevisionQuiz(subjectId) {
      navigateTo('revision');
      const select = document.getElementById('quiz-subject-select');
      if (select && subjectId) {
        select.value = subjectId;
      }
      switchRevisionMode('quiz', document.getElementById('rev-tab-quiz'));
      restartQuizSession();
    }

    function changeQuizSubject(val) {
      restartQuizSession();
    }

    function restartQuizSession() {
      AppState.quizIndex = 0;
      AppState.quizScore = 0;
      AppState.quizSelectedOption = null;
      AppState.quizAnswerChecked = false;
      renderQuizQuestion();
    }`;

// Find the entire quiz block up to `// Flashcards Controller`
const flashcardMarker = '    // Flashcards Controller\n    function renderFlashcard() {';

const idxStart = html.indexOf(oldRevisionStart);
const idxEnd = html.indexOf(flashcardMarker);

if (idxStart !== -1 && idxEnd !== -1) {
  const newRevisionEngineCode = `    // =========================================================================
    // REVISION ENGINE: TIMER, 60S IDLE DETECTION, ISOLATED QUESTIONS & NUMERICAL/MCQ
    // =========================================================================
    const RevisionSession = {
      activeSubject: 'all',
      activeTopic: 'all',
      activeDifficulty: 'all',
      activeCount: 5,
      activeType: 'diagnostic',
      activeSeconds: 0,
      timerInterval: null,
      lastUserActivity: Date.now(),
      isIdle: false,
      answersRecord: [],
      hasActivityListeners: false
    };

    const RevisionTimer = {
      initListeners() {
        if (RevisionSession.hasActivityListeners) return;
        ['mousemove', 'keydown', 'touchstart', 'scroll', 'click'].forEach(evt => {
          window.addEventListener(evt, () => {
            RevisionSession.lastUserActivity = Date.now();
            if (RevisionSession.isIdle) {
              RevisionSession.isIdle = false;
              const idleBadge = document.getElementById('revision-idle-badge');
              if (idleBadge) idleBadge.classList.add('hidden');
            }
          }, { passive: true });
        });
        RevisionSession.hasActivityListeners = true;
      },

      start() {
        this.stop();
        this.initListeners();
        RevisionSession.activeSeconds = 0;
        RevisionSession.lastUserActivity = Date.now();
        RevisionSession.isIdle = false;
        
        const timerDisplay = document.getElementById('revision-timer-display');
        const idleBadge = document.getElementById('revision-idle-badge');
        if (timerDisplay) timerDisplay.innerText = '00:00';
        if (idleBadge) idleBadge.classList.add('hidden');

        RevisionSession.timerInterval = setInterval(() => {
          const now = Date.now();
          if (now - RevisionSession.lastUserActivity > 60000) {
            RevisionSession.isIdle = true;
            if (idleBadge) idleBadge.classList.remove('hidden');
          } else {
            RevisionSession.activeSeconds += 1;
            const m = String(Math.floor(RevisionSession.activeSeconds / 60)).padStart(2, '0');
            const s = String(RevisionSession.activeSeconds % 60).padStart(2, '0');
            if (timerDisplay) timerDisplay.innerText = \`\${m}:\${s}\`;
          }
        }, 1000);
      },

      stop() {
        if (RevisionSession.timerInterval) {
          clearInterval(RevisionSession.timerInterval);
          RevisionSession.timerInterval = null;
        }
      },

      formatDuration(totalSecs) {
        const mins = Math.floor(totalSecs / 60);
        const secs = totalSecs % 60;
        if (mins === 0) return \`\${secs}s\`;
        return \`\${mins}m \${secs}s\`;
      }
    };

    // Pre-session Customisation Modal Handlers
    function openRevisionConfigModal() {
      const modal = document.getElementById('modal-revision-config');
      if (!modal) return;
      const curSub = document.getElementById('quiz-subject-select')?.value || 'all';
      const configSub = document.getElementById('config-subject');
      if (configSub) configSub.value = curSub;
      updateConfigTopics(curSub);
      modal.classList.remove('hidden');
      lucide.createIcons();
    }

    function closeRevisionConfigModal() {
      const modal = document.getElementById('modal-revision-config');
      if (modal) modal.classList.add('hidden');
    }

    function updateConfigTopics(subjectKey) {
      const topicSelect = document.getElementById('config-topic');
      if (!topicSelect) return;
      if (!subjectKey || subjectKey === 'all') {
        topicSelect.innerHTML = '<option value="all">All Specification Units (Comprehensive)</option>';
        return;
      }
      const qBank = (typeof QUESTION_BANK !== 'undefined') ? QUESTION_BANK : (AppState.quizQuestions || []);
      const filtered = qBank.filter(q => q.subjectKey === subjectKey.toLowerCase());
      const uniqueTopics = [...new Set(filtered.map(q => q.topic))];
      let html = '<option value="all">All Specification Units</option>';
      uniqueTopics.forEach(t => {
        html += \`<option value="\${t}">\${t}</option>\`;
      });
      topicSelect.innerHTML = html;
    }

    function startCustomRevisionSession() {
      const sub = document.getElementById('config-subject')?.value || 'all';
      const top = document.getElementById('config-topic')?.value || 'all';
      const diff = document.getElementById('config-difficulty')?.value || 'all';
      const cnt = parseInt(document.getElementById('config-count')?.value || '5', 10);
      const revType = document.querySelector('input[name="rev-type"]:checked')?.value || 'diagnostic';

      closeRevisionConfigModal();
      
      const select = document.getElementById('quiz-subject-select');
      if (select) select.value = sub;

      loadRevisionQuestions(sub, top, diff, cnt, revType);
    }

    // Dynamic Isolated Question Loader (Guarantees zero question leakage)
    async function loadRevisionQuestions(subjectKey, topic = 'all', difficulty = 'all', count = 5, revType = 'diagnostic') {
      RevisionSession.activeSubject = subjectKey;
      RevisionSession.activeTopic = topic;
      RevisionSession.activeDifficulty = difficulty;
      RevisionSession.activeCount = count;
      RevisionSession.activeType = revType;
      RevisionSession.answersRecord = [];

      let questions = [];

      // Try server REST API first
      try {
        const url = \`/api/revision/questions?subject=\${subjectKey || 'all'}&topic=\${topic || 'all'}&difficulty=\${difficulty || 'all'}&count=\${count || 5}\`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (data.questions && data.questions.length > 0) {
            questions = data.questions;
          }
        }
      } catch (e) {
        console.warn('API fetch questions fallback to local QUESTION_BANK:', e);
      }

      // Offline or fallback to QUESTION_BANK
      if (questions.length === 0 && typeof QUESTION_BANK !== 'undefined') {
        let filtered = QUESTION_BANK;
        if (subjectKey && subjectKey !== 'all') {
          filtered = filtered.filter(q => q.subjectKey === subjectKey.toLowerCase());
        }
        if (topic && topic !== 'all') {
          filtered = filtered.filter(q => q.topic.toLowerCase().includes(topic.toLowerCase()));
        }
        if (difficulty && difficulty !== 'all') {
          filtered = filtered.filter(q => q.difficulty.toLowerCase() === difficulty.toLowerCase());
        }
        if (filtered.length === 0 && subjectKey !== 'all') {
          filtered = QUESTION_BANK.filter(q => q.subjectKey === subjectKey.toLowerCase());
        }
        questions = filtered.slice(0, count);
      }

      if (questions.length === 0) {
        questions = AppState.quizQuestions || [];
      }

      AppState.quizQuestions = questions;
      AppState.quizIndex = 0;
      AppState.quizScore = 0;
      AppState.quizSelectedOption = null;
      AppState.quizAnswerChecked = false;

      // Start live study timer
      RevisionTimer.start();
      renderQuizQuestion();
    }

    function startRevisionQuiz(subjectId) {
      navigateTo('revision');
      const select = document.getElementById('quiz-subject-select');
      if (select && subjectId) {
        select.value = subjectId;
      }
      switchRevisionMode('quiz', document.getElementById('rev-tab-quiz'));
      loadRevisionQuestions(subjectId || 'all', 'all', 'all', 5);
    }

    function changeQuizSubject(val) {
      loadRevisionQuestions(val, 'all', 'all', 5);
    }

    function restartQuizSession() {
      const curSub = document.getElementById('quiz-subject-select')?.value || RevisionSession.activeSubject || 'all';
      loadRevisionQuestions(curSub, RevisionSession.activeTopic, RevisionSession.activeDifficulty, RevisionSession.activeCount);
    }

    function renderQuizQuestion() {
      const container = document.getElementById('quiz-stage-container');
      if (!container) return;

      const totalQ = AppState.quizQuestions.length;

      // COMPLETION SUMMARY SCREEN
      if (AppState.quizIndex >= totalQ) {
        RevisionTimer.stop();
        renderSessionCompletion(container);
        return;
      }

      const q = AppState.quizQuestions[AppState.quizIndex];
      const isNumerical = (q.type === 'numerical');

      // Subject Badge Styling
      const subColors = {
        maths: 'bg-turquoise-100 text-turquoise-800 dark:bg-turquoise-950 dark:text-turquoise-300',
        chemistry: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        physics: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
        biology: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
        english: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
        compsci: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
      };
      const badgeStyle = subColors[q.subjectKey] || 'bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300';

      container.innerHTML = \`
        <div class="space-y-4">
          <!-- Question Top Meta -->
          <div class="flex items-center justify-between pb-3 border-b border-surface-100 dark:border-surface-800 flex-wrap gap-2">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase \${badgeStyle}">
                \${q.subject}
              </span>
              <span class="text-xs font-semibold text-surface-600 dark:text-surface-300">\${q.topic}</span>
              \${q.examBoard ? \`<span class="hidden sm:inline text-[10px] font-bold text-surface-400 bg-surface-100 dark:bg-surface-800 px-2 py-0.5 rounded">\${q.examBoard}</span>\` : ''}
              \${q.difficulty ? \`<span class="hidden sm:inline text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200/60">\${q.difficulty}</span>\` : ''}
            </div>
            <span class="text-xs font-mono font-bold text-surface-400">Question \${AppState.quizIndex + 1} of \${totalQ}</span>
          </div>

          <!-- Question Prompt -->
          <h3 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white leading-relaxed">
            \${q.prompt}
          </h3>

          <!-- Question Body: Numerical vs MCQ -->
          \${isNumerical ? \`
            <div class="p-4 rounded-2xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950 space-y-3">
              <label class="block text-xs font-bold text-surface-700 dark:text-surface-300">
                Enter your numerical solution \${q.units ? \`(in \${q.units})\` : ''}:
              </label>
              <div class="flex items-center gap-2 max-w-sm">
                <input 
                  type="text" 
                  id="quiz-numerical-input" 
                  placeholder="e.g. 6" 
                  class="w-full px-4 py-2.5 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-sm font-mono font-extrabold text-surface-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none" 
                  onkeydown="if(event.key==='Enter') submitNumericalAnswer()"
                  autocomplete="off"
                >
                \${q.units ? \`<span class="text-xs font-bold font-mono text-surface-500 px-2">\${q.units}</span>\` : ''}
              </div>
              <button onclick="submitNumericalAnswer()" id="btn-submit-numerical" class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm">
                <span>Submit Answer</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          \` : \`
            <div class="space-y-2 pt-1" id="quiz-options-list">
              \${q.options.map((opt, idx) => \`
                <div 
                  onclick="selectQuizAnswer(\${idx})" 
                  id="quiz-opt-\${idx}" 
                  class="p-3.5 rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-950 hover:border-purple-500 hover:bg-purple-50/20 dark:hover:border-purple-500 cursor-pointer text-xs font-semibold text-surface-800 dark:text-surface-200 transition-all flex items-center justify-between group"
                >
                  <span>\${opt}</span>
                  <span class="w-5 h-5 rounded-full border border-surface-300 dark:border-surface-700 flex items-center justify-center text-[10px] group-hover:border-purple-500 text-surface-400">
                    \${String.fromCharCode(65 + idx)}
                  </span>
                </div>
              \`).join('')}
            </div>
          \`}

          <!-- Dynamic Feedback Container -->
          <div id="quiz-feedback-box" class="hidden pt-2 space-y-3"></div>
        </div>
      \`;

      lucide.createIcons();
    }

    function selectQuizAnswer(selectedIndex) {
      if (AppState.quizAnswerChecked) return;
      AppState.quizSelectedOption = selectedIndex;
      AppState.quizAnswerChecked = true;

      const q = AppState.quizQuestions[AppState.quizIndex];
      const isCorrect = (selectedIndex === q.correctIndex);
      const feedbackBox = document.getElementById('quiz-feedback-box');
      if (!feedbackBox) return;

      const selectedOptEl = document.getElementById(\`quiz-opt-\${selectedIndex}\`);

      // Record question result
      if (!AppState.quizStats) AppState.quizStats = { answered: 0, correct: 0, incorrect: 0, accuracy: 0 };
      AppState.quizStats.answered += 1;

      RevisionSession.answersRecord.push({
        questionId: q.id,
        prompt: q.prompt,
        topic: q.topic,
        subject: q.subject,
        subjectKey: q.subjectKey,
        isCorrect,
        userAnswer: q.options ? q.options[selectedIndex] : '',
        correctAnswer: q.options ? q.options[q.correctIndex] : ''
      });

      if (isCorrect) {
        AppState.quizScore += 1;
        AppState.quizStats.correct += 1;

        if (selectedOptEl) {
          selectedOptEl.className = "p-3.5 rounded-xl border-2 border-accent-emerald bg-emerald-50/80 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-100 font-bold text-xs flex items-center justify-between ring-2 ring-emerald-400/40 shadow-xs";
          selectedOptEl.querySelector('span:last-child').innerHTML = "✓";
          selectedOptEl.querySelector('span:last-child').className = "w-5 h-5 rounded-full bg-accent-emerald text-white flex items-center justify-center text-[10px] animate-popScale";
          MotionEngine.spawnFloatingBadge(selectedOptEl, '+20 XP', 'text-amber-500 font-extrabold font-mono text-xs');
        }

        const oldPoints = AppState.userPoints;
        AppState.userPoints += 20;
        updatePointsDisplays();
        const globalXp = document.getElementById('global-xp-display');
        if (globalXp) MotionEngine.animateCount(globalXp, oldPoints, AppState.userPoints, 800, ' XP');

        feedbackBox.innerHTML = \`
          <div class="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-900 text-xs space-y-2 animate-fadeSlideUp">
            <div class="flex items-center gap-1.5 font-bold text-accent-emerald text-sm">
              <i data-lucide="check-circle" class="w-4 h-4"></i>
              <span>Correct! (+20 XP)</span>
            </div>
            <p class="text-surface-700 dark:text-surface-300 leading-relaxed">\${q.explanation || q.correctExplanation}</p>
            <div class="pt-2 flex justify-end">
              <button onclick="nextQuizQuestion()" class="px-4 py-2 rounded-xl bg-accent-emerald hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors">
                <span>Next Question</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        \`;
      } else {
        AppState.quizStats.incorrect += 1;

        if (selectedOptEl) {
          selectedOptEl.className = "p-3.5 rounded-xl border-2 border-accent-rose bg-rose-50/80 dark:bg-rose-950/60 text-rose-900 dark:text-rose-100 font-bold text-xs flex items-center justify-between animate-shake";
          selectedOptEl.querySelector('span:last-child').innerHTML = "✗";
          selectedOptEl.querySelector('span:last-child').className = "w-5 h-5 rounded-full bg-accent-rose text-white flex items-center justify-center text-[10px]";
        }

        const wrongReason = (q.wrongExplanations && q.wrongExplanations[selectedIndex]) 
          ? q.wrongExplanations[selectedIndex] 
          : "This answer does not satisfy the governing formula or rule.";

        feedbackBox.innerHTML = \`
          <div class="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-900 text-xs space-y-3 animate-fadeSlideUp">
            <div class="space-y-1">
              <div class="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400 text-sm">
                <i data-lucide="alert-circle" class="w-4 h-4"></i>
                <span>Incorrect Answer — Misconception Analysis</span>
              </div>
              <p class="text-surface-700 dark:text-surface-300 leading-relaxed">\${wrongReason}</p>
            </div>

            <!-- Helpful Concept Hint -->
            <div class="p-3 rounded-lg bg-white/70 dark:bg-surface-900 border border-amber-300/60 dark:border-amber-800 space-y-1">
              <span class="font-extrabold text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <i data-lucide="lightbulb" class="w-3.5 h-3.5"></i>
                <span>Helpful Concept Hint</span>
              </span>
              <p class="text-surface-600 dark:text-surface-300 leading-relaxed text-[11px]">\${q.hint}</p>
            </div>

            <!-- Action Buttons: Try Again OR Skip -->
            <div class="pt-2 flex items-center justify-between gap-3">
              <button onclick="retryQuizQuestion()" class="px-4 py-2 rounded-xl bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-700 hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-800 dark:text-surface-200 font-bold text-xs flex items-center gap-1.5 transition-colors">
                <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                <span>Try Again</span>
              </button>

              <button onclick="nextQuizQuestion()" class="px-4 py-2 rounded-xl bg-surface-200 hover:bg-surface-300 dark:bg-surface-800 dark:hover:bg-surface-700 text-surface-800 dark:text-surface-200 font-bold text-xs flex items-center gap-1.5 transition-colors">
                <span>Skip to Next Question</span>
                <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        \`;
      }

      calculateOverallProgress();
      feedbackBox.classList.remove('hidden');
      lucide.createIcons();
    }

    // Numerical Question Submission & Validation
    function submitNumericalAnswer() {
      if (AppState.quizAnswerChecked) return;
      const inputEl = document.getElementById('quiz-numerical-input');
      if (!inputEl) return;

      const rawVal = inputEl.value.trim();
      if (!rawVal) {
        inputEl.focus();
        return;
      }

      AppState.quizAnswerChecked = true;
      const q = AppState.quizQuestions[AppState.quizIndex];
      const feedbackBox = document.getElementById('quiz-feedback-box');
      if (!feedbackBox) return;

      // Validate numeric value
      const userNum = parseFloat(rawVal.replace(/[^0-9.-]/g, ''));
      const targetNum = parseFloat(q.correctAnswer);
      const tol = q.tolerance || 0.1;
      
      const isCorrect = (!isNaN(userNum) && !isNaN(targetNum))
        ? (Math.abs(userNum - targetNum) <= tol)
        : (rawVal.toLowerCase() === q.correctAnswer.toLowerCase());

      if (!AppState.quizStats) AppState.quizStats = { answered: 0, correct: 0, incorrect: 0, accuracy: 0 };
      AppState.quizStats.answered += 1;

      RevisionSession.answersRecord.push({
        questionId: q.id,
        prompt: q.prompt,
        topic: q.topic,
        subject: q.subject,
        subjectKey: q.subjectKey,
        isCorrect,
        userAnswer: rawVal,
        correctAnswer: q.correctAnswer + (q.units ? ' ' + q.units : '')
      });

      const btnSubmit = document.getElementById('btn-submit-numerical');
      if (btnSubmit) btnSubmit.classList.add('hidden');

      if (isCorrect) {
        AppState.quizScore += 1;
        AppState.quizStats.correct += 1;

        inputEl.className = "w-full px-4 py-2.5 rounded-xl border-2 border-accent-emerald bg-emerald-50 dark:bg-emerald-950/60 text-sm font-mono font-extrabold text-emerald-900 dark:text-emerald-100 outline-none";
        MotionEngine.spawnFloatingBadge(inputEl, '+20 XP', 'text-amber-500 font-extrabold font-mono text-xs');

        const oldPoints = AppState.userPoints;
        AppState.userPoints += 20;
        updatePointsDisplays();

        feedbackBox.innerHTML = \`
          <div class="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-900 text-xs space-y-2 animate-fadeSlideUp">
            <div class="flex items-center gap-1.5 font-bold text-accent-emerald text-sm">
              <i data-lucide="check-circle" class="w-4 h-4"></i>
              <span>Correct Answer! (+20 XP)</span>
            </div>
            <p class="text-surface-700 dark:text-surface-300 leading-relaxed">\${q.explanation}</p>
            <div class="pt-2 flex justify-end">
              <button onclick="nextQuizQuestion()" class="px-4 py-2 rounded-xl bg-accent-emerald hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors">
                <span>Next Question</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        \`;
      } else {
        AppState.quizStats.incorrect += 1;
        inputEl.className = "w-full px-4 py-2.5 rounded-xl border-2 border-accent-rose bg-rose-50 dark:bg-rose-950/60 text-sm font-mono font-extrabold text-rose-900 dark:text-rose-100 outline-none animate-shake";

        feedbackBox.innerHTML = \`
          <div class="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-900 text-xs space-y-3 animate-fadeSlideUp">
            <div class="space-y-1">
              <div class="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400 text-sm">
                <i data-lucide="alert-circle" class="w-4 h-4"></i>
                <span>Incorrect Answer: Expected \${q.correctAnswer} \${q.units || ''}</span>
              </div>
              <p class="text-surface-700 dark:text-surface-300 leading-relaxed text-[11px]">\${q.hint}</p>
            </div>

            <div class="pt-2 flex items-center justify-between gap-3">
              <button onclick="retryQuizQuestion()" class="px-4 py-2 rounded-xl bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-700 hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-800 dark:text-surface-200 font-bold text-xs flex items-center gap-1.5 transition-colors">
                <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                <span>Try Again</span>
              </button>

              <button onclick="nextQuizQuestion()" class="px-4 py-2 rounded-xl bg-surface-200 hover:bg-surface-300 dark:bg-surface-800 dark:hover:bg-surface-700 text-surface-800 dark:text-surface-200 font-bold text-xs flex items-center gap-1.5 transition-colors">
                <span>Skip to Next Question</span>
                <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        \`;
      }

      calculateOverallProgress();
      feedbackBox.classList.remove('hidden');
      lucide.createIcons();
    }

    function retryQuizQuestion() {
      AppState.quizAnswerChecked = false;
      AppState.quizSelectedOption = null;
      renderQuizQuestion();
    }

    function nextQuizQuestion() {
      AppState.quizIndex += 1;
      AppState.quizAnswerChecked = false;
      AppState.quizSelectedOption = null;
      renderQuizQuestion();
    }

    // Detailed Session Completion Summary (Submits to Server & Updates Progress)
    async function renderSessionCompletion(container) {
      const totalQ = AppState.quizQuestions.length;
      const score = AppState.quizScore;
      const accuracy = totalQ > 0 ? Math.round((score / totalQ) * 100) : 0;
      const earnedXP = score * 20;
      const durationSecs = RevisionSession.activeSeconds;
      const durationStr = RevisionTimer.formatDuration(durationSecs);

      // Accumulate study time persistently
      const durationMins = Math.max(1, Math.round(durationSecs / 60));
      AppState.studyTimeMinutes = (AppState.studyTimeMinutes || 0) + durationMins;
      AppState.completedSessions = (AppState.completedSessions || 0) + 1;

      // Extract weak topics for targeted diagnostic feedback
      const incorrectRecords = RevisionSession.answersRecord.filter(a => !a.isCorrect);
      const weakTopics = [...new Set(incorrectRecords.map(a => \`\${a.subject}: \${a.topic}\`))];

      // Submit session to server backend
      try {
        await fetch('/api/revision/submit-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subjectKey: RevisionSession.activeSubject,
            topic: RevisionSession.activeTopic,
            difficulty: RevisionSession.activeDifficulty,
            totalQuestions: totalQ,
            correctCount: score,
            durationSeconds: durationSecs,
            answers: RevisionSession.answersRecord
          })
        });
      } catch (e) {
        console.warn('Could not post session to server:', e);
      }

      calculateOverallProgress();
      saveUserState();

      container.innerHTML = \`
        <div class="space-y-6 animate-fadeIn py-2">
          
          <!-- Celebratory Header Card -->
          <div class="p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 via-teal-500/10 to-amber-500/10 border border-purple-500/20 text-center space-y-3">
            <div class="w-16 h-16 mx-auto rounded-2xl bg-accent-emerald/20 text-accent-emerald flex items-center justify-center shadow-xs">
              <i data-lucide="award" class="w-8 h-8"></i>
            </div>
            <h3 class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white">Revision Session Completed!</h3>
            <p class="text-xs text-surface-600 dark:text-surface-300 max-w-md mx-auto">
              Authentic UK GCSE Curriculum revision recorded. Active time, accuracy, and XP have been verified and added to your scholarship record.
            </p>

            <!-- 4 Metrics KPI Bar -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-xl mx-auto text-center">
              <div class="p-3 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800">
                <span class="text-[10px] font-bold uppercase text-surface-400 block">Score</span>
                <span class="text-lg font-mono font-extrabold text-surface-900 dark:text-white">\${score} / \${totalQ}</span>
              </div>
              <div class="p-3 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800">
                <span class="text-[10px] font-bold uppercase text-surface-400 block">Accuracy</span>
                <span class="text-lg font-mono font-extrabold \${accuracy >= 80 ? 'text-accent-emerald' : 'text-amber-500'}">\${accuracy}%</span>
              </div>
              <div class="p-3 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800">
                <span class="text-[10px] font-bold uppercase text-surface-400 block">Active Time</span>
                <span class="text-lg font-mono font-extrabold text-purple-600 dark:text-purple-400">\${durationStr}</span>
              </div>
              <div class="p-3 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800">
                <span class="text-[10px] font-bold uppercase text-surface-400 block">Verified XP</span>
                <span class="text-lg font-mono font-extrabold text-amber-500">+\${earnedXP} XP</span>
              </div>
            </div>
          </div>

          <!-- Question-by-Question Breakdown -->
          <div class="space-y-3">
            <h4 class="text-xs font-extrabold uppercase tracking-wider text-surface-400 flex items-center gap-1.5">
              <i data-lucide="list-checks" class="w-4 h-4 text-purple-500"></i>
              <span>Question Breakdown & Diagnostics</span>
            </h4>
            <div class="space-y-2">
              \${RevisionSession.answersRecord.map((ans, idx) => \`
                <div class="p-3 rounded-xl border \${ans.isCorrect ? 'border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/20' : 'border-rose-200/80 dark:border-rose-900/60 bg-rose-50/30 dark:bg-rose-950/20'} flex items-center justify-between text-xs gap-3">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-5 h-5 rounded-full \${ans.isCorrect ? 'bg-accent-emerald' : 'bg-accent-rose'} text-white flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                      \${ans.isCorrect ? '✓' : '✗'}
                    </span>
                    <span class="font-medium text-surface-800 dark:text-surface-200 truncate">\${ans.prompt}</span>
                  </div>
                  <span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded \${ans.isCorrect ? 'bg-emerald-100 text-accent-emerald dark:bg-emerald-950' : 'bg-rose-100 text-accent-rose dark:bg-rose-950'} flex-shrink-0">
                    \${ans.isCorrect ? '+20 XP' : '0 XP'}
                  </span>
                </div>
              \`).join('')}
            </div>
          </div>

          <!-- Recommended Weak Topics Alert -->
          \${weakTopics.length > 0 ? \`
            <div class="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-xs space-y-1.5">
              <div class="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300">
                <i data-lucide="target" class="w-4 h-4 text-amber-500"></i>
                <span>Recommended Diagnostic Focus Areas:</span>
              </div>
              <ul class="list-disc list-inside space-y-0.5 text-surface-600 dark:text-surface-400 text-[11px]">
                \${weakTopics.map(t => \`<li><strong>\${t}</strong> — Recommended for follow-up flashcard and practice questions</li>\`).join('')}
              </ul>
            </div>
          \` : \`
            <div class="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-xs space-y-1 text-emerald-800 dark:text-emerald-200">
              <div class="flex items-center gap-1.5 font-bold">
                <i data-lucide="check-circle" class="w-4 h-4"></i>
                <span>Mastery Achieved!</span>
              </div>
              <p class="text-[11px]">Outstanding performance! You answered every question correctly in this session.</p>
            </div>
          \`}

          <!-- Bottom Action Buttons -->
          <div class="pt-2 flex items-center justify-center gap-3 flex-wrap">
            <button onclick="restartQuizSession()" class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors">
              <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
              <span>Practice Again</span>
            </button>
            <button onclick="openRevisionConfigModal()" class="px-5 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-800 dark:text-surface-200 font-bold text-xs flex items-center gap-1.5 transition-colors">
              <i data-lucide="sliders" class="w-4 h-4 text-purple-500"></i>
              <span>Change Subject / Topic</span>
            </button>
            <button onclick="navigateTo('dashboard')" class="px-5 py-2.5 rounded-xl bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 text-surface-800 dark:text-surface-200 font-bold text-xs transition-colors">
              Return to Learner Hub
            </button>
          </div>

        </div>
      \`;

      lucide.createIcons();
    }

    // =========================================================================
    // STUDENT ACCOUNT SWITCHER & BASELINE MANAGEMENT
    // =========================================================================
    function openAccountSwitcherModal() {
      const modal = document.getElementById('modal-account-switcher');
      if (!modal) return;
      
      const isMohamed = (AppState.student.name.includes('Mohamed'));
      const badgeMo = document.getElementById('active-badge-mohamed');
      const badgeNew = document.getElementById('active-badge-new');
      const cardMo = document.getElementById('account-card-mohamed');
      const cardNew = document.getElementById('account-card-new');

      if (badgeMo) badgeMo.classList.toggle('hidden', !isMohamed);
      if (badgeNew) badgeNew.classList.toggle('hidden', isMohamed);

      if (cardMo) {
        cardMo.className = isMohamed 
          ? "p-4 rounded-2xl border-2 border-teal-500 bg-teal-50/30 dark:bg-teal-950/20 cursor-pointer flex items-center justify-between gap-3 transition-all"
          : "p-4 rounded-2xl border border-surface-200 dark:border-surface-800 hover:border-teal-400 bg-surface-50 dark:bg-surface-950 cursor-pointer flex items-center justify-between gap-3 transition-all";
      }
      if (cardNew) {
        cardNew.className = !isMohamed 
          ? "p-4 rounded-2xl border-2 border-teal-500 bg-teal-50/30 dark:bg-teal-950/20 cursor-pointer flex items-center justify-between gap-3 transition-all"
          : "p-4 rounded-2xl border border-surface-200 dark:border-surface-800 hover:border-teal-400 bg-surface-50 dark:bg-surface-950 cursor-pointer flex items-center justify-between gap-3 transition-all";
      }

      modal.classList.remove('hidden');
      lucide.createIcons();
    }

    function closeAccountSwitcherModal() {
      const modal = document.getElementById('modal-account-switcher');
      if (modal) modal.classList.add('hidden');
    }

    async function switchAccount(studentId) {
      try {
        const res = await fetch('/api/user/switch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentId })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            applyProfileToAppState(data.profile);
            closeAccountSwitcherModal();
            return;
          }
        }
      } catch (e) {
        console.warn('Switch account API failed, applying locally:', e);
      }

      // Local Fallback switch
      if (studentId === 'student-new') {
        applyProfileToAppState({
          id: 'student-new',
          displayName: 'Alex Taylor',
          yearGroup: 'Year 10',
          form: 'Form 10A',
          school: 'Greenwood Secondary',
          level: 0,
          rankTier: 'Copper',
          rankName: 'Copper Scholar (Foundation)',
          totalXp: 0,
          streakDays: 0,
          studyTimeMinutes: 0,
          completedSessions: 0,
          subjectMastery: {},
          unlockedAchievements: []
        });
      } else {
        applyProfileToAppState({
          id: 'student-mohamed',
          displayName: 'Mohamed Naser',
          yearGroup: 'Year 11',
          form: 'Form 11B',
          school: 'Greenwood Secondary',
          level: 14,
          rankTier: 'Platinum',
          rankName: 'Platinum Scholar I',
          totalXp: 5020,
          streakDays: 14,
          studyTimeMinutes: 420,
          completedSessions: 18,
          subjectMastery: { maths: 88, chemistry: 82, physics: 79, biology: 85, english: 76, cs: 90 },
          unlockedAchievements: [
            'maths-master', 'science-star', 'biology-specialist', 'english-scholar', 
            'algorithm-ace', 'history-scholar', 'geography-explorer', 'consistent-learner', 
            'perfect-score', 'eagle-eye', 'homework-hero'
          ]
        });
      }
      closeAccountSwitcherModal();
    }

    async function resetCurrentProfileToZero() {
      if (!confirm('Are you sure you want to reset this profile to a pure Level 0 baseline (0 XP, 0 streak, unassessed)?')) return;
      try {
        const res = await fetch('/api/user/reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentId: AppState.activeStudentId || 'student-mohamed' })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            applyProfileToAppState(data.profile);
            closeAccountSwitcherModal();
            return;
          }
        }
      } catch (e) {
        console.warn('Reset profile API failed, resetting locally:', e);
      }

      applyProfileToAppState({
        id: AppState.activeStudentId || 'student-mohamed',
        displayName: AppState.student.displayName || AppState.student.name,
        yearGroup: AppState.student.year || 'Year 11',
        form: AppState.student.form || 'Form 11B',
        school: AppState.student.school || 'Greenwood Secondary',
        level: 0,
        rankTier: 'Copper',
        rankName: 'Copper Scholar (Foundation)',
        totalXp: 0,
        streakDays: 0,
        studyTimeMinutes: 0,
        completedSessions: 0,
        subjectMastery: {},
        unlockedAchievements: []
      });
      closeAccountSwitcherModal();
    }

    async function createNewStudentProfileSubmit() {
      const first = document.getElementById('new-student-first')?.value?.trim() || 'New';
      const last = document.getElementById('new-student-last')?.value?.trim() || 'Student';
      const year = document.getElementById('new-student-year')?.value || 'Year 11';
      const school = document.getElementById('new-student-school')?.value?.trim() || 'Greenwood Secondary';

      try {
        const res = await fetch('/api/user/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstName: first, lastName: last, yearGroup: year, school })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            applyProfileToAppState(data.profile);
            closeAccountSwitcherModal();
            return;
          }
        }
      } catch (e) {
        console.warn('Create profile API failed, creating locally:', e);
      }

      applyProfileToAppState({
        id: 'student-' + Date.now(),
        displayName: \`\${first} \${last}\`,
        yearGroup: year,
        form: \`Form \${year.replace('Year ', '')}A\`,
        school,
        level: 0,
        rankTier: 'Copper',
        rankName: 'Copper Scholar (Foundation)',
        totalXp: 0,
        streakDays: 0,
        studyTimeMinutes: 0,
        completedSessions: 0,
        subjectMastery: {},
        unlockedAchievements: []
      });
      closeAccountSwitcherModal();
    }

    function applyProfileToAppState(profile) {
      AppState.activeStudentId = profile.id;
      AppState.student = {
        name: profile.displayName,
        displayName: profile.displayName,
        initials: profile.displayName.split(' ').map(n => n[0]).join(''),
        year: profile.yearGroup,
        form: profile.form,
        school: profile.school
      };
      AppState.userPoints = profile.totalXp || 0;
      AppState.userLevel = profile.level || 0;
      AppState.streakDays = profile.streakDays || 0;
      AppState.studyTimeMinutes = profile.studyTimeMinutes || 0;
      AppState.completedSessions = profile.completedSessions || 0;
      AppState.subjectProgress = profile.subjectMastery || {};

      // Sync achievements unlocking state
      if (typeof ACHIEVEMENT_BADGES !== 'undefined') {
        const unlockedSet = new Set(profile.unlockedAchievements || []);
        ACHIEVEMENT_BADGES.forEach(b => {
          if (unlockedSet.has(b.id)) {
            b.status = 'unlocked';
            b.progress = 100;
          } else {
            b.status = 'locked';
            b.progress = 0;
          }
        });
      }

      // Update sidebar avatar & info
      const avatarEl = document.getElementById('sidebar-user-avatar');
      if (avatarEl) avatarEl.innerText = AppState.student.initials;
      const nameEl = document.getElementById('sidebar-user-name');
      if (nameEl) nameEl.innerText = profile.displayName;
      const subEl = document.getElementById('sidebar-user-sub');
      if (subEl) subEl.innerText = \`\${profile.yearGroup} • \${profile.school.split(' ')[0]}\`;

      // Update greetings & metrics
      updateGreeting();
      updatePointsDisplays();
      calculateOverallProgress();
      renderHomeDeadlines();
      renderHomeSubjectsStrip();
      renderSubjectsDirectory();
      renderAssignmentsList();
      renderProgressSubjectBars();
      renderSubjectBadges('all');
      renderLeaderboard('form11b');

      lucide.createIcons();
    }

    // Server User Profile Initializer
    async function initUserFromServer() {
      try {
        const res = await fetch('/api/user');
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            applyProfileToAppState(data.profile);
          }
        }
      } catch (err) {
        console.log('Server not reachable, using embedded default:', err);
      }
    }
\n`;

  html = html.substring(0, idxStart) + newRevisionEngineCode + html.substring(idxEnd);
  console.log('✓ Successfully replaced revision engine, timer, and added account switcher logic');
} else {
  console.error('! Failed to locate revision start or flashcard marker', { idxStart, idxEnd });
}

// 5. Connect initUserFromServer() in DOMContentLoaded
html = html.replace(
  `    document.addEventListener('DOMContentLoaded', () => {
      loadUserState();`,
  `    document.addEventListener('DOMContentLoaded', () => {
      loadUserState();
      initUserFromServer();`
);

fs.writeFileSync(indexPath, html, 'utf8');
console.log('Saved Phase 2 JS enhancements to index.html.');

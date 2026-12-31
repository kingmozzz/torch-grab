// =============================================================================
// TORCH GRAB — 5-TIER GRADES 1–5 DEVELOPMENTAL EXPERIENCE ENGINE
// Renders genuinely distinct, age-appropriate experiences for Grades 1–5 across
// BOTH Student (/app) and Independent Learner (/independent) portals:
//   1. My Learning       — Personal learning home, continue learning & Today's Fun Goals
//   2. My Adventures     — Interactive Activity & Mission Quest Hub (real SQLite stars)
//   3. Explore Worlds    — Visual Kenyan Discovery Atlas with clickable topic chips
//   4. Play & Practice   — 4 crystal-clear modes (Learn New / Practise / Challenge / Cards)
//   5. Today's Goals     — Replaces adult timetable in Independent Learner (G1–5)
//   6. My Stars & Badges — Authoritative single-truth stars & grade-scaled badges
// Strictly preserves Grades 6–10 Scholar experience & Student vs Independent isolation.
// =============================================================================

(function (global) {
  'use strict';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getGradeNum(grade) {
    const m = String(grade || '').match(/\b(12|11|10|[1-9])\b/);
    return m ? Number(m[1]) : 8;
  }

  // ---------------------------------------------------------------------------
  // ORIGINAL INLINE SVG ILLUSTRATIONS (Kenyan context, shapes, animals, objects)
  // ---------------------------------------------------------------------------
  function getRichIllustrationSvg(kind, size) {
    const s = size || 52;
    const k = String(kind || 'star').toLowerCase().trim();
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getIllustrationSvg === 'function') {
      return global.MyroIllustrations.getIllustrationSvg(k, s);
    }

    if (k === 'lion') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="33" r="22" fill="#D97706"/><circle cx="32" cy="33" r="16" fill="#FBBF24"/><circle cx="20" cy="19" r="5" fill="#F59E0B"/><circle cx="44" cy="19" r="5" fill="#F59E0B"/><circle cx="26" cy="31" r="2.6" fill="#1E293B"/><circle cx="38" cy="31" r="2.6" fill="#1E293B"/><path d="M29 37L32 40L35 37H29Z" fill="#92400E"/><path d="M27 42C29.5 44.5 34.5 44.5 37 42" stroke="#78350F" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    }
    if (k === 'giraffe') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><rect x="27" y="25" width="10" height="29" rx="5" fill="#FBBF24"/><ellipse cx="32" cy="21" rx="11" ry="9" fill="#FCD34D"/><circle cx="27" cy="11" r="2.5" fill="#92400E"/><path d="M27 13V17" stroke="#92400E" stroke-width="2.4"/><circle cx="37" cy="11" r="2.5" fill="#92400E"/><path d="M37 13V17" stroke="#92400E" stroke-width="2.4"/><circle cx="28" cy="20" r="2" fill="#1E293B"/><circle cx="36" cy="20" r="2" fill="#1E293B"/><circle cx="31" cy="34" r="3" fill="#B45309"/><circle cx="34" cy="44" r="2.8" fill="#B45309"/></svg>`;
    }
    if (k === 'elephant') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><ellipse cx="16" cy="30" rx="9" ry="13" fill="#94A3B8"/><ellipse cx="48" cy="30" rx="9" ry="13" fill="#94A3B8"/><circle cx="32" cy="30" r="16" fill="#CBD5E1"/><path d="M30 37C30 47 36 53 41 51" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/><circle cx="26" cy="28" r="2.4" fill="#0F172A"/><circle cx="38" cy="28" r="2.4" fill="#0F172A"/><path d="M25 38L23 44" stroke="#FFFBEB" stroke-width="3" stroke-linecap="round"/><path d="M39 38L41 44" stroke="#FFFBEB" stroke-width="3" stroke-linecap="round"/></svg>`;
    }
    if (k === 'bird') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><ellipse cx="32" cy="36" rx="16" ry="12" fill="#38BDF8"/><circle cx="43" cy="25" r="9" fill="#0EA5E9"/><path d="M51 24L59 27L51 30V24Z" fill="#F59E0B"/><circle cx="45" cy="24" r="2" fill="#0F172A"/><path d="M20 35C24 27 33 27 36 35C31 38 25 38 20 35Z" fill="#0284C7"/><path d="M16 37L9 32L11 41L16 37Z" fill="#0284C7"/></svg>`;
    }
    if (k === 'fish') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><ellipse cx="35" cy="32" rx="18" ry="12" fill="#14B8A6"/><path d="M18 32L7 21V43L18 32Z" fill="#0D9488"/><circle cx="44" cy="29" r="2.5" fill="#0F172A"/><path d="M30 22C34 27 34 37 30 42" stroke="#CCFBF1" stroke-width="2.5" stroke-linecap="round"/></svg>`;
    }
    if (k === 'goat') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><ellipse cx="32" cy="36" rx="16" ry="15" fill="#F1F5F9" stroke="#94A3B8" stroke-width="2"/><path d="M22 23C19 16 21 12 24 11" stroke="#78350F" stroke-width="3.2" stroke-linecap="round"/><path d="M42 23C45 16 43 12 40 11" stroke="#78350F" stroke-width="3.2" stroke-linecap="round"/><circle cx="26" cy="33" r="2.2" fill="#0F172A"/><circle cx="38" cy="33" r="2.2" fill="#0F172A"/><ellipse cx="32" cy="42" rx="5" ry="3.5" fill="#FDA4AF"/></svg>`;
    }
    if (k === 'circle') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#14B8A6" stroke="#0F766E" stroke-width="3.5"/><circle cx="24" cy="24" r="5" fill="#99F6E4" opacity="0.6"/></svg>`;
    }
    if (k === 'triangle') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><path d="M32 10L55 52H9L32 10Z" fill="#F59E0B" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
    }
    if (k === 'square') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><rect x="12" y="12" width="40" height="40" rx="5" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3.5"/></svg>`;
    }
    if (k === 'rectangle') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><rect x="7" y="18" width="50" height="28" rx="5" fill="#8B5CF6" stroke="#6D28D9" stroke-width="3.5"/></svg>`;
    }
    if (k === 'sun') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="14" fill="#FACC15" stroke="#D97706" stroke-width="2.5"/><path d="M32 7V13M32 51V57M7 32H13M51 32H57M14.3 14.3L18.5 18.5M45.5 45.5L49.7 49.7M49.7 14.3L45.5 18.5M18.5 45.5L14.3 49.7" stroke="#F59E0B" stroke-width="3.2" stroke-linecap="round"/></svg>`;
    }
    if (k === 'rain' || k === 'water') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><path d="M32 10C32 10 15 29 15 41C15 50.4 22.6 57 32 57C41.4 57 49 50.4 49 41C49 29 32 10 32 10Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.8"/><path d="M24 41C24 46 27 49 31 50" stroke="#E0F2FE" stroke-width="2.8" stroke-linecap="round"/></svg>`;
    }
    if (k === 'house') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><path d="M10 30L32 11L54 30H10Z" fill="#EF4444" stroke="#B91C1C" stroke-width="2.4" stroke-linejoin="round"/><rect x="16" y="30" width="32" height="24" rx="2" fill="#FEF3C7" stroke="#D97706" stroke-width="2.4"/><rect x="27" y="39" width="10" height="15" rx="1.5" fill="#92400E"/></svg>`;
    }
    if (k === 'flower') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="18" r="8" fill="#F43F5E"/><circle cx="44" cy="28" r="8" fill="#FB7185"/><circle cx="39" cy="42" r="8" fill="#F43F5E"/><circle cx="25" cy="42" r="8" fill="#FB7185"/><circle cx="20" cy="28" r="8" fill="#F43F5E"/><circle cx="32" cy="31" r="8" fill="#FACC15"/></svg>`;
    }
    if (k === 'orange') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="35" r="19" fill="#FB923C" stroke="#EA580C" stroke-width="2.5"/><path d="M32 16C34 11 39 9 43 11C41 16 36 17 32 16Z" fill="#22C55E"/><circle cx="25" cy="29" r="3" fill="#FED7AA" opacity="0.8"/></svg>`;
    }
    if (k === 'compass' || k === 'map') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="24" fill="#CCFBF1" stroke="#0D9488" stroke-width="3"/><polygon points="32,12 39,32 32,37 25,32" fill="#EF4444"/><polygon points="32,52 25,32 32,27 39,32" fill="#0F766E"/><circle cx="32" cy="32" r="4" fill="#FFFFFF"/></svg>`;
    }
    if (k === 'trophy') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><path d="M20 14H44V28C44 35 38.5 40 32 40C25.5 40 20 35 20 28V14Z" fill="#FBBF24" stroke="#B45309" stroke-width="2.6"/><path d="M20 18H13C13 25 16 29 20 30" stroke="#D97706" stroke-width="3" stroke-linecap="round"/><path d="M44 18H51C51 25 48 29 44 30" stroke="#D97706" stroke-width="3" stroke-linecap="round"/><rect x="28" y="40" width="8" height="9" fill="#D97706"/><rect x="21" y="49" width="22" height="6" rx="3" fill="#92400E"/></svg>`;
    }
    if (k.startsWith('letter-')) {
      const ch = k.replace('letter-', '').toUpperCase().slice(0, 2);
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><rect x="6" y="6" width="52" height="52" rx="16" fill="#0D9488" stroke="#115E59" stroke-width="3"/><text x="32" y="42" text-anchor="middle" font-size="28" font-weight="900" fill="#FFFFFF" font-family="sans-serif">${esc(ch)}</text></svg>`;
    }
    if (k.startsWith('num-')) {
      const num = k.replace('num-', '').slice(0, 3);
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none"><rect x="6" y="6" width="52" height="52" rx="16" fill="#F59E0B" stroke="#B45309" stroke-width="3"/><text x="32" y="42" text-anchor="middle" font-size="26" font-weight="900" fill="#FFFFFF" font-family="sans-serif">${esc(num)}</text></svg>`;
    }

    if (global.MyroChildrenUI && typeof global.MyroChildrenUI.getItemIllustrationSvg === 'function') {
      return global.MyroChildrenUI.getItemIllustrationSvg(k, s);
    }
    return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><path d="M24 5L29.5 16.8L42.5 18.4L32.9 27.3L35.4 40.2L24 33.8L12.6 40.2L15.1 27.3L5.5 18.4L18.5 16.8L24 5Z" fill="#FBBF24" stroke="#D97706" stroke-width="2.5"/></svg>`;
  }

  function getWorldCardPalette(subId, subName) {
    const key = String(subId || subName || '').toLowerCase();
    if (key.includes('math')) return { bg: 'from-teal-50 to-emerald-50 dark:from-teal-950/50 dark:to-emerald-950/40', border: 'border-teal-300 dark:border-teal-700', accent: '#0D9488', badge: 'bg-teal-600 text-white', bar: 'bg-teal-500', icon: 'mango', tagline: 'Count mangoes, spot shapes, coins & solve fun number puzzles!' };
    if (key.includes('english')) return { bg: 'from-violet-50 to-purple-50 dark:from-violet-950/50 dark:to-purple-950/40', border: 'border-purple-300 dark:border-purple-700', accent: '#7C3AED', badge: 'bg-purple-600 text-white', bar: 'bg-purple-500', icon: 'book', tagline: 'Discover letters, build new words, and read exciting Kenyan stories!' };
    if (key.includes('kiswahili')) return { bg: 'from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/40', border: 'border-amber-300 dark:border-amber-700', accent: '#D97706', badge: 'bg-amber-600 text-white', bar: 'bg-amber-500', icon: 'sun', tagline: 'Jifunze salamu, maneno, hadithi na misemo ya Kiswahili!' };
    if (key.includes('env') || key.includes('science')) return { bg: 'from-emerald-50 to-green-50 dark:from-emerald-950/50 dark:to-green-950/40', border: 'border-emerald-300 dark:border-emerald-700', accent: '#059669', badge: 'bg-emerald-600 text-white', bar: 'bg-emerald-500', icon: 'lion', tagline: 'Explore Kenyan animals, plants, water, weather & how nature works!' };
    if (key.includes('agri')) return { bg: 'from-lime-50 to-emerald-50 dark:from-lime-950/50 dark:to-emerald-950/40', border: 'border-lime-300 dark:border-lime-700', accent: '#65A30D', badge: 'bg-lime-600 text-white', bar: 'bg-lime-500', icon: 'leaf', tagline: 'Grow healthy food, care for Kenyan soil & animals, and eat well!' };
    if (key.includes('social')) return { bg: 'from-orange-50 to-amber-50 dark:from-orange-950/50 dark:to-amber-950/40', border: 'border-orange-300 dark:border-orange-700', accent: '#EA580C', badge: 'bg-orange-600 text-white', bar: 'bg-orange-500', icon: 'house', tagline: 'Travel across Kenya’s counties, rivers, communities & heritage!' };
    if (key.includes('creative')) return { bg: 'from-pink-50 to-rose-50 dark:from-pink-950/50 dark:to-rose-950/40', border: 'border-pink-300 dark:border-pink-700', accent: '#DB2777', badge: 'bg-pink-600 text-white', bar: 'bg-pink-500', icon: 'flower', tagline: 'Draw patterns, sing Kenyan rhythms, craft art & stay active!' };
    if (key.includes('relig')) return { bg: 'from-sky-50 to-blue-50 dark:from-sky-950/50 dark:to-blue-950/40', border: 'border-sky-300 dark:border-sky-700', accent: '#0284C7', badge: 'bg-sky-600 text-white', bar: 'bg-sky-500', icon: 'star', tagline: 'Learn about kindness, sharing, honesty & caring for others!' };
    return { bg: 'from-teal-50 to-sky-50 dark:from-teal-950/50 dark:to-sky-950/40', border: 'border-teal-300 dark:border-teal-700', accent: '#128F88', badge: 'bg-teal-600 text-white', bar: 'bg-teal-500', icon: 'star', tagline: 'Explore fun lessons and discover something new today!' };
  }

  function subjectEmblem(sub, size) {
    if (global.MyroChildrenUI && typeof global.MyroChildrenUI.getSubjectEmblemSvg === 'function') {
      return global.MyroChildrenUI.getSubjectEmblemSvg(sub.id, sub.name, size || 48);
    }
    return getRichIllustrationSvg('star', size || 48);
  }

  function companionArt(name, size, gradeNum) {
    const sz = Number(size) || 72;
    const g = Math.max(1, Math.min(5, Number(gradeNum || document.body?.dataset?.gradeNumber || 1)));
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getMonsterAvatarSvg === 'function') {
      const mId = global.MyroIllustrations.getSelectedMonsterId();
      return `<div data-myro-monster-avatar="1" data-monster-size="${sz}" data-monster-mood="happy" data-monster-grade="${g}" class="inline-flex items-center justify-center myro-float-gentle">${global.MyroIllustrations.getMonsterAvatarSvg(mId, { size: sz, mood: 'happy', gradeNum: g })}</div>`;
    }
    if (global.MyroChildrenUI && typeof global.MyroChildrenUI.getCompanionSvg === 'function') {
      return global.MyroChildrenUI.getCompanionSvg(name, sz);
    }
    return '';
  }

  function animatedStarHtml(size) {
    if (global.MyroAnimations && typeof global.MyroAnimations.renderAnimatedStar === 'function') {
      return global.MyroAnimations.renderAnimatedStar(size || 32);
    }
    return getRichIllustrationSvg('star', size || 32);
  }

  function monsterPickerPillHtml(gradeNum, isDark) {
    if (!global.MyroIllustrations || typeof global.MyroIllustrations.openMonsterAvatarPicker !== 'function') return '';
    const mon = global.MyroIllustrations.getMonsterMeta();
    const cls = isDark
      ? 'bg-white/15 hover:bg-white/25 border-white/30 text-white'
      : 'bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 border-purple-300 dark:border-purple-700 text-purple-900 dark:text-purple-200';
    return `
      <button type="button" id="btn-pick-monster-g${gradeNum}" data-open-monster-picker="1"
        onclick="MyroIllustrations.openMonsterAvatarPicker(${gradeNum})"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-extrabold transition ${cls}"
        title="Choose your Torch Grab Monster Avatar">
        <span>✦</span>
        <span>Avatar: <strong data-myro-monster-name="1">${esc(mon.name)}</strong></span>
      </button>
    `;
  }

  function getGreetingPrefix() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }

  // Build portal-safe onclick handlers so Student and Independent stay cleanly separated
  function getPortalActions(portal) {
    if (portal === 'independent') {
      return {
        openSubject: (id) => `openSubjectDetail('${esc(id)}')`,
        quickPlayWorld: (id) => `launchPrimaryWorldNextLesson('${esc(id)}')`,
        playLesson: (subId, lessonId, modId) => `launchPrimaryAdventureLesson('${esc(subId)}','${esc(lessonId || '')}','${esc(modId || '')}')`,
        launchQuiz: (id) => `launchIndependentSubjectQuiz('${esc(id)}')`,
        goSubjects: `navigateTo('learningareas')`,
        goAdventures: `navigateTo('mylearning')`,
        goRevision: `navigateTo('revision')`,
        goFlashcards: `navigateTo('revision'); if (typeof switchRevisionTab==='function') switchRevisionTab('flashcards');`,
        goPractice: `navigateTo('revision'); if (typeof switchRevisionTab==='function') switchRevisionTab('practice');`,
        goDailyGame: `navigateTo('revision'); if (typeof switchRevisionTab==='function') switchRevisionTab('daily');`,
        goActiveRecall: `navigateTo('revision'); if (typeof switchRevisionTab==='function') switchRevisionTab('active-recall');`,
        goMistakes: `navigateTo('revision'); if (typeof switchRevisionTab==='function') switchRevisionTab('mistakes');`,
        goProgress: `navigateTo('progress')`,
        goBadges: `navigateTo('achievements')`,
        goPlanner: `navigateTo('planner')`,
        goAI: `navigateTo('ai')`,
        goHomework: null
      };
    }
    return {
      openSubject: (id) => `openDedicatedSubjectPage('${esc(id)}')`,
      quickPlayWorld: (id) => `launchPrimaryWorldNextLesson('${esc(id)}')`,
      playLesson: (subId, lessonId, modId) => `openInteractiveLesson('${esc(subId)}','${esc(lessonId || '')}','${esc(modId || '')}')`,
      launchQuiz: (id) => `startRevisionQuiz('${esc(id)}')`,
      goSubjects: `navigateTo('subjects')`,
      goAdventures: `navigateTo('adventures')`,
      goRevision: `navigateTo('revision')`,
      goFlashcards: `navigateTo('revision'); if (typeof switchRevisionMode==='function') switchRevisionMode('flashcards', document.getElementById('rev-tab-flashcards'));`,
      goPractice: `navigateTo('revision'); if (typeof switchRevisionMode==='function') switchRevisionMode('quiz', document.getElementById('rev-tab-quiz'));`,
      goDailyGame: `navigateTo('revision'); if (typeof switchRevisionMode==='function') switchRevisionMode('daily', document.getElementById('rev-tab-daily'));`,
      goActiveRecall: `navigateTo('revision'); if (typeof switchRevisionMode==='function') switchRevisionMode('active-recall', document.getElementById('rev-tab-active-recall'));`,
      goMistakes: `navigateTo('revision'); if (typeof switchRevisionMode==='function') switchRevisionMode('weak-topics', document.getElementById('rev-tab-weak'));`,
      goProgress: `navigateTo('progress')`,
      goBadges: `navigateTo('badges')`,
      goPlanner: null,
      goAI: null,
      goHomework: `navigateTo('assignments')`
    };
  }

  // Helper: Build compact Today's Fun Goals cards (replaces adult timetables everywhere!)
  function renderTodayFunGoalsHtml(gradeNum, act, recommendedSub, dailyGoalsData, opts) {
    const isConnectedSchoolStudent = Boolean(opts && opts.isConnectedSchoolStudent);
    const pendingHwCount = Number((opts && opts.pendingHwCount) || 0);
    const rawGoals = (dailyGoalsData && Array.isArray(dailyGoalsData.goals) && dailyGoalsData.goals.length)
      ? dailyGoalsData.goals
      : [
          {
            id: 'goal-learn-new',
            step: 1,
            kind: 'learn',
            title: gradeNum <= 2 ? "Let's Learn Something New" : (gradeNum === 3 ? 'Start a New Adventure' : 'Complete 1 New Lesson'),
            subtitle: recommendedSub ? `${recommendedSub.name}: ${recommendedSub.activeTask || 'Interactive adventure'}` : 'Open a learning world and finish one activity!',
            actionLabel: gradeNum <= 2 ? "Let's Play →" : 'Start Lesson →',
            done: false,
            rewardHint: '+3 ★'
          },
          {
            id: 'goal-practise',
            step: 2,
            kind: 'practise',
            title: gradeNum <= 2 ? 'Time to Practise' : (gradeNum === 3 ? 'Practise What I Learned' : 'Review Studied Topics'),
            subtitle: 'Answer fun questions from topics you have studied!',
            actionLabel: gradeNum <= 2 ? 'Practise →' : 'Practise Now →',
            done: false,
            rewardHint: 'Up to +3 ★'
          },
          {
            id: 'goal-challenge',
            step: 3,
            kind: 'challenge',
            title: gradeNum <= 2 ? 'Flip Picture Cards' : (gradeNum === 3 ? 'Try a Fun Challenge' : 'Test What You Know'),
            subtitle: gradeNum <= 2 ? 'Tap colourful Kenyan picture cards to remember words & numbers!' : 'Flip flashcards or take a quick 5-question challenge.',
            actionLabel: gradeNum <= 2 ? 'Open Cards →' : 'Try Challenge →',
            done: false,
            rewardHint: '+10 XP/card'
          }
        ];

    // Phase 5 Workload Balancing: School-connected Students get Teacher Homework focus + 1 guided extra practice (2 balanced steps),
    // while Independent Learners retain their full 3-step self-directed study programme!
    const goals = isConnectedSchoolStudent
      ? [
          {
            step: 1,
            kind: 'homework',
            title: pendingHwCount > 0 ? `Teacher Homework (${pendingHwCount} Waiting)` : 'Check Class Work & Feedback',
            subtitle: pendingHwCount > 0 ? 'Complete the activity set by your teacher first!' : 'You are up to date with your teacher’s classwork.',
            actionLabel: pendingHwCount > 0 ? 'Open Homework →' : 'View Classwork →',
            done: pendingHwCount === 0,
            rewardHint: 'Teacher Guided'
          },
          rawGoals[0] ? { ...rawGoals[0], step: 2, title: `Short Extra Practice: ${rawGoals[0].title}` } : {
            step: 2,
            kind: 'practise',
            title: 'Short Guided Extra Practice',
            subtitle: 'A light 5-question warm-up to strengthen today’s class topic.',
            actionLabel: 'Practise →',
            done: false,
            rewardHint: '+15 XP'
          }
        ]
      : rawGoals;

    const doneCount = goals.filter(g => g.done).length;
    const goalAction = (g) => {
      if (g.kind === 'homework') return act.goHomework || "navigateTo('assignments')";
      if (g.kind === 'learn') {
        if (g.target && g.target.subjectId && g.target.lessonId) {
          return act.playLesson(g.target.subjectId, g.target.lessonId, g.target.moduleId || '');
        }
        return act.quickPlayWorld(recommendedSub ? recommendedSub.id : `g${gradeNum}-maths`);
      }
      if (g.kind === 'practise') return act.goPractice;
      return gradeNum <= 2 ? act.goFlashcards : act.goDailyGame;
    };

    const colors = [
      'border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/30',
      'border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/30',
      'border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/30'
    ];
    const icons = ['mango', 'sun', 'star'];

    return `
      <div class="rounded-3xl bg-white dark:bg-surface-900 border-2 border-surface-200 dark:border-surface-800 p-5 shadow-card space-y-4" data-primary-daily-goals="1">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="${gradeNum <= 2 ? 'text-lg font-black' : 'text-base font-extrabold'} text-surface-900 dark:text-white">
              ${isConnectedSchoolStudent ? "Today's School-Guided Plan" : (gradeNum <= 2 ? "Today's 3 Fun Steps" : (gradeNum === 3 ? "Today's Learning Goals" : "Today's Achievable Goals"))}
            </h2>
            <p class="text-xs text-surface-500">${isConnectedSchoolStudent ? 'Balanced around your teacher’s classwork plus light extra practice.' : (gradeNum <= 2 ? 'No rush — pick any step below when you are ready!' : 'Finish at your own pace — every finished step updates your real progress.')}</p>
          </div>
          <span class="px-3 py-1 rounded-full ${doneCount === goals.length ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300'} border text-xs font-black">
            ${doneCount} of ${goals.length} Done Today ★
          </span>
        </div>
        <div class="grid grid-cols-1 ${isConnectedSchoolStudent ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-3.5">
          ${goals.map((g, i) => `
            <div class="p-4 rounded-2xl border-2 ${g.done ? 'border-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/30' : colors[i % 3]} flex flex-col justify-between gap-3 transition">
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider ${g.done ? 'text-emerald-700 dark:text-emerald-300' : 'text-surface-600 dark:text-surface-300'}">
                    ${g.done ? '✓ Finished!' : `Step ${g.step}`}
                  </span>
                  <span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white/90 dark:bg-surface-900 text-amber-700 dark:text-amber-300 border border-amber-200">${esc(g.rewardHint || '+3 ★')}</span>
                </div>
                <div class="flex items-start gap-2.5">
                  ${getRichIllustrationSvg(icons[i % 3], 34)}
                  <div class="min-w-0">
                    <div class="text-sm font-black text-surface-900 dark:text-white leading-snug">${esc(g.title)}</div>
                    <p class="text-xs text-surface-600 dark:text-surface-300 mt-0.5 line-clamp-2">${esc(g.subtitle)}</p>
                  </div>
                </div>
              </div>
              <button type="button" onclick="${goalAction(g)}" class="w-full min-h-[42px] py-2 px-3 rounded-xl ${g.done ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-[#128F88] hover:bg-[#0D756F]'} text-white text-xs font-black shadow-2xs transition">
                ${g.done ? 'Play Again ★' : esc(g.actionLabel || 'Start →')}
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ---------------------------------------------------------------------------
  // 1. "MY LEARNING" — PERSONAL HOME DASHBOARD (5 DISTINCT GRADES 1–5)
  // Shows ONLY what THIS child is learning, Continue Learning, Today's Fun Goals,
  // and quick portals into My Adventures, Explore Worlds, and Play & Practice.
  // ---------------------------------------------------------------------------
  function renderPrimaryDashboard(mountId, ctx) {
    const host = document.getElementById(mountId);
    if (!host) return false;

    const gradeNum = getGradeNum(ctx?.grade);
    if (gradeNum > 5 || gradeNum < 1) {
      host.classList.add('hidden');
      host.innerHTML = '';
      return false;
    }

    const portal = ctx.portal || 'student';
    const act = getPortalActions(portal);
    const firstName = esc(ctx.firstName || 'Explorer');
    const subjects = Array.isArray(ctx.subjects) ? ctx.subjects : [];
    const totalXp = Number(ctx.totalXp || 0);
    const level = Math.max(1, Number(ctx.level || 1));
    // SINGLE AUTHORITATIVE SOURCE OF TRUTH — NEVER derive stars from Math.floor(xp / 20)!
    const starsEarned = Number(ctx.starsEarned || 0);
    const completedLessons = Number(ctx.completedLessons ?? subjects.reduce((a, s) => a + Number(s.completedLessonsCount || 0), 0));
    const totalLessons = Math.max(1, subjects.reduce((a, s) => a + Number(s.totalLessons || 4), 0));
    const badgesCount = Number(ctx.badgesCount || 0);
    const homework = Array.isArray(ctx.homework) ? ctx.homework : [];
    const pendingHw = homework.filter(h => h.status !== 'completed' && h.status !== 'submitted' && h.status !== 'marked');
    const startedSubjects = subjects.filter(s => Number(s.completedLessonsCount || 0) > 0);
    const recommendedSub = startedSubjects.find(s => Number(s.completedLessonsCount || 0) < Number(s.totalLessons || 4))
      || subjects[0]
      || { id: `g${gradeNum}-maths`, name: gradeNum <= 3 ? 'Mathematical Activities' : 'Mathematics', activeTask: 'Counting & Numbers' };
    const greeting = getGreetingPrefix();
    const isConnectedSchoolStudent = portal === 'student' && Boolean(ctx.connectedToSchool);
    const dailyGoalsHtml = renderTodayFunGoalsHtml(gradeNum, act, recommendedSub, ctx.dailyGoals || null, {
      isConnectedSchoolStudent,
      pendingHwCount: pendingHw.length
    });
    // Persistent Sound button intentionally omitted from dashboards (Phase 10); sound preferences live in Settings while SFX stay active
    const sfxPillHtml = '';
    const monsterPillLight = monsterPickerPillHtml(gradeNum, false);
    const monsterPillDark = monsterPickerPillHtml(gradeNum, true);
    const monName = (global.MyroIllustrations && typeof global.MyroIllustrations.getMonsterMeta === 'function')
      ? global.MyroIllustrations.getMonsterMeta().name
      : 'Bubu';
    const gradeTheme = (global.MyroAnimations && typeof global.MyroAnimations.getGradeTheme === 'function')
      ? global.MyroAnimations.getGradeTheme(gradeNum)
      : null;
    try { if (global.MyroSoundFX && typeof global.MyroSoundFX.syncFromServer === 'function') global.MyroSoundFX.syncFromServer(); } catch (_e) {}
    try {
      if (global.MyroIllustrations) {
        if (typeof global.MyroIllustrations.applyMonsterAvatarToDOM === 'function') setTimeout(() => global.MyroIllustrations.applyMonsterAvatarToDOM(), 30);
        if (typeof global.MyroIllustrations.syncMonsterAvatarFromServer === 'function') global.MyroIllustrations.syncMonsterAvatarFromServer();
      }
    } catch (_e) {}

    host.classList.remove('hidden');

    // =========================================================================
    // GRADE 1 — PLAYFUL DISCOVERY (Ultra-simple, Torch Grab Monster Hero, Direct Play)
    // =========================================================================
    if (gradeNum === 1) {
      host.innerHTML = `
        <div class="max-w-5xl mx-auto space-y-6 myro-stage-enter" data-primary-dashboard="grade-1">
          <!-- Warm Visual Welcome Hero with Original Torch Grab Monster Mascot -->
          <div class="rounded-3xl ${gradeTheme ? gradeTheme.heroClass : 'bg-gradient-to-br from-amber-100 via-teal-50 to-rose-50 border-2 border-amber-300'} p-5 sm:p-7 shadow-card relative overflow-hidden">
            <div class="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-400 to-teal-400 rounded-full mb-4 opacity-80"></div>
            <div class="flex flex-col lg:flex-row items-center justify-between gap-5">
              <div class="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4 min-w-0">
                <button type="button" onclick="MyroIllustrations.openMonsterAvatarPicker(1)" title="Tap to pick your Torch Grab Monster Avatar!"
                  class="p-2 rounded-full bg-white dark:bg-surface-900 shadow-md border-4 border-amber-300 hover:border-teal-400 hover:scale-105 transition flex-shrink-0 cursor-pointer">
                  ${companionArt('Bubu', 88, 1)}
                </button>
                <div class="space-y-1.5 min-w-0">
                  <div class="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    <span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 border border-amber-500 text-amber-950 text-xs font-black tracking-wide shadow-2xs">★ Grade 1 • Playful Discovery</span>
                    ${sfxPillHtml}
                    ${monsterPillLight}
                  </div>
                  <h1 class="text-2xl sm:text-3xl lg:text-4xl font-black text-surface-900 dark:text-white tracking-tight">
                    Hi ${firstName}! Let's Play!
                  </h1>
                  <p class="text-sm sm:text-base font-semibold text-surface-600 dark:text-surface-300">
                    ${completedLessons > 0 ? `You have finished ${completedLessons} fun adventure${completedLessons === 1 ? '' : 's'}! Ready for the next one with ` : 'Tap the big green button below to start your very first adventure with '}<strong data-myro-monster-name="1">${esc(monName)}</strong>!
                  </p>
                </div>
              </div>
              <button type="button" onclick="${act.goProgress}" class="myro-card-lift flex flex-col items-center gap-1.5 px-6 py-3.5 rounded-3xl bg-white dark:bg-surface-900 border-2 border-amber-300 hover:border-amber-400 shadow-sm min-w-[152px] flex-shrink-0">
                <div class="flex items-center gap-2">
                  ${animatedStarHtml(36)}
                  <span class="text-3xl font-black text-amber-600 dark:text-amber-400 font-mono" data-authoritative-stars="1">${starsEarned}</span>
                </div>
                <span class="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">My Stars</span>
              </button>
            </div>
          </div>

          <!-- CONTINUE LEARNING / START MY NEXT ADVENTURE (Direct 1-Tap Launch!) -->
          <div class="rounded-3xl bg-white dark:bg-surface-900 border-2 border-teal-300 dark:border-teal-700 p-5 sm:p-6 shadow-card flex flex-col lg:flex-row items-center justify-between gap-4">
            <div class="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row min-w-0">
              <div class="p-3 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 flex-shrink-0">
                ${subjectEmblem(recommendedSub, 60)}
              </div>
              <div class="min-w-0">
                <span class="inline-block px-3 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 text-xs font-black uppercase tracking-wider">${completedLessons > 0 ? 'Continue Where I Left Off' : 'Start Here'}</span>
                <h2 class="text-xl sm:text-2xl font-black text-surface-900 dark:text-white mt-1">${esc(recommendedSub.name)}</h2>
                <p class="text-sm font-semibold text-surface-500 dark:text-surface-400">${esc(recommendedSub.activeTask || `Count mangoes, spot shapes & play with ${monName}!`)}</p>
              </div>
            </div>
            <button type="button" onclick="${act.quickPlayWorld(recommendedSub.id)}" class="w-full sm:w-auto min-h-[56px] px-8 py-4 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white text-lg font-black shadow-md hover:scale-[1.02] active:scale-[0.98] transition flex items-center justify-center gap-2.5 flex-shrink-0">
              <span>${completedLessons > 0 ? 'Keep Playing' : "Let's Play"}</span>
              <span class="text-xl">→</span>
            </button>
          </div>

          <!-- TODAY'S 3 FUN STEPS (Zero Adult Timetables!) -->
          ${dailyGoalsHtml}

          <!-- THREE DISTINCT PLACES TO GO (Not a copy of Explore Worlds!) -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button type="button" onclick="${act.goAdventures}" class="p-5 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border-2 border-amber-300 dark:border-amber-800 hover:scale-[1.01] transition shadow-card flex flex-col justify-between gap-3 text-left min-h-[144px]">
              ${getRichIllustrationSvg('mango', 48)}
              <div>
                <div class="text-lg font-black text-surface-900 dark:text-white">My Adventures</div>
                <div class="text-xs font-semibold text-surface-600 dark:text-surface-300 mt-0.5">Play counting, sorting &amp; matching quests!</div>
              </div>
            </button>
            <button type="button" onclick="${act.goSubjects}" class="p-5 rounded-3xl bg-gradient-to-br from-teal-50 to-sky-50 dark:from-teal-950/40 dark:to-sky-950/30 border-2 border-teal-300 dark:border-teal-800 hover:scale-[1.01] transition shadow-card flex flex-col justify-between gap-3 text-left min-h-[144px]">
              ${getRichIllustrationSvg('compass', 48)}
              <div>
                <div class="text-lg font-black text-surface-900 dark:text-white">Explore Worlds</div>
                <div class="text-xs font-semibold text-surface-600 dark:text-surface-300 mt-0.5">Discover all ${subjects.length} colourful Grade 1 worlds!</div>
              </div>
            </button>
            <button type="button" onclick="${act.goRevision}" class="p-5 rounded-3xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/40 dark:to-pink-950/30 border-2 border-purple-300 dark:border-purple-800 hover:scale-[1.01] transition shadow-card flex flex-col justify-between gap-3 text-left min-h-[144px]">
              ${getRichIllustrationSvg('letter-a', 48)}
              <div>
                <div class="text-lg font-black text-surface-900 dark:text-white">Play &amp; Practice</div>
                <div class="text-xs font-semibold text-surface-600 dark:text-surface-300 mt-0.5">Picture Cards, Fun Challenges &amp; Practise Again!</div>
              </div>
            </button>
          </div>

          <!-- WHAT I AM LEARNING RIGHT NOW (Compact Progress Strip) -->
          <div class="rounded-3xl bg-white dark:bg-surface-900 border-2 border-surface-200 dark:border-surface-800 p-5 shadow-card space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-black text-surface-900 dark:text-white">My Progress So Far (${completedLessons} of ${totalLessons} Finished)</h3>
              <button type="button" onclick="${act.goBadges}" class="text-xs font-extrabold text-purple-700 dark:text-purple-300 hover:underline">My Badges (${badgesCount}) →</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              ${subjects.map(sub => {
                const done = Number(sub.completedLessonsCount || 0);
                const tot = Math.max(1, Number(sub.totalLessons || 4));
                return `
                  <button type="button" onclick="${act.quickPlayWorld(sub.id)}" class="p-3 rounded-2xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 hover:border-teal-400 flex items-center justify-between gap-2.5 text-left transition">
                    <div class="flex items-center gap-2.5 min-w-0">
                      ${subjectEmblem(sub, 34)}
                      <div class="min-w-0">
                        <div class="text-xs font-black text-surface-900 dark:text-white truncate">${esc(sub.name)}</div>
                        <div class="text-[11px] font-bold text-surface-500">${done > 0 ? `${done} of ${tot} finished ★` : 'Ready to play'}</div>
                      </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-xl bg-teal-600 text-white text-[11px] font-black flex-shrink-0">Play</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          ${portal === 'student' ? `
            <button type="button" onclick="${act.goHomework}" class="w-full p-5 rounded-3xl bg-white dark:bg-surface-900 border-2 border-amber-300 dark:border-amber-800 hover:border-amber-500 transition shadow-card flex items-center justify-between gap-4 text-left">
              <div class="flex items-center gap-4">
                ${getRichIllustrationSvg('pencil', 48)}
                <div>
                  <div class="text-lg font-black text-surface-900 dark:text-white">My Homework from Teacher</div>
                  <div class="text-sm font-semibold text-surface-500">${pendingHw.length > 0 ? `${pendingHw.length} fun task${pendingHw.length === 1 ? '' : 's'} waiting for you!` : 'All done! No homework waiting right now.'}</div>
                </div>
              </div>
              <span class="px-4 py-2 rounded-2xl ${pendingHw.length > 0 ? 'bg-coral-500 text-white' : 'bg-emerald-100 text-emerald-800'} text-sm font-black">${pendingHw.length > 0 ? `${pendingHw.length} To Do` : 'All Done ★'}</span>
            </button>
          ` : ''}
        </div>
      `;
      if (global.lucide) global.lucide.createIcons();
      return true;
    }

    // =========================================================================
    // GRADE 2 — GROWING CONFIDENCE (Kobe hero, Direct Play + Goals)
    // =========================================================================
    if (gradeNum === 2) {
      host.innerHTML = `
        <div class="max-w-6xl mx-auto space-y-6 myro-pop-in" data-primary-dashboard="grade-2">
          <div class="rounded-3xl bg-gradient-to-r from-sky-50 via-teal-50 to-emerald-50 dark:from-sky-950/60 dark:via-surface-900 dark:to-emerald-950/50 border-2 border-sky-200 dark:border-sky-800 p-6 shadow-card flex flex-col lg:flex-row items-center justify-between gap-5">
            <div class="flex items-center gap-4">
              <div class="p-1.5 rounded-full bg-white dark:bg-surface-900 border-2 border-sky-300 shadow-sm flex-shrink-0">
                ${companionArt('Kobe', 72)}
              </div>
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="px-3 py-0.5 rounded-full bg-gradient-to-r from-sky-500 to-teal-500 text-white text-[11px] font-black uppercase tracking-wider shadow-2xs">Grade 2 • Growing Confidence</span>
                  ${sfxPillHtml}
                  ${monsterPillLight}
                  <span class="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black" data-authoritative-stars="1">★ ${starsEarned} Stars</span>
                </div>
                <h1 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white mt-1.5">${greeting}, ${firstName}!</h1>
                <p class="text-sm font-semibold text-surface-600 dark:text-surface-300 mt-0.5">Kobe has reading stories, Kenyan coin games, and fun challenges ready for you.</p>
              </div>
            </div>
            <div class="flex items-center gap-3 w-full lg:w-auto justify-center">
              <button type="button" onclick="${act.goProgress}" class="px-4 py-3 rounded-2xl bg-white dark:bg-surface-900 border border-sky-200 dark:border-sky-800 text-center min-w-[112px] hover:border-sky-400 transition">
                <div class="text-xl font-black text-sky-600 font-mono">${completedLessons}/${totalLessons}</div>
                <div class="text-[11px] font-bold text-surface-500">Steps Built</div>
              </button>
              <button type="button" onclick="${act.goBadges}" class="px-4 py-3 rounded-2xl bg-white dark:bg-surface-900 border border-amber-200 dark:border-amber-800 text-center min-w-[112px] hover:border-amber-400 transition">
                <div class="text-xl font-black text-amber-600 font-mono">${badgesCount}</div>
                <div class="text-[11px] font-bold text-surface-500">Badges Won</div>
              </button>
            </div>
          </div>

          <!-- Continue Learning + My Adventures Shortcut -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-5 rounded-3xl bg-white dark:bg-surface-900 border-2 border-teal-200 dark:border-teal-800 shadow-card flex flex-col justify-between gap-4">
              <div class="flex items-start gap-3.5">
                ${subjectEmblem(recommendedSub, 52)}
                <div>
                  <span class="text-[11px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">Continue Learning</span>
                  <h2 class="text-lg font-black text-surface-900 dark:text-white mt-0.5">${esc(recommendedSub.name)}</h2>
                  <p class="text-xs sm:text-sm text-surface-600 dark:text-surface-300 mt-1">${esc(recommendedSub.activeTask || 'Jump right into your next interactive step.')}</p>
                </div>
              </div>
              <button type="button" onclick="${act.quickPlayWorld(recommendedSub.id)}" class="w-full min-h-[46px] py-3 px-5 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-black shadow-sm transition">
                ${completedLessons > 0 ? 'Continue Building →' : "Let's Start Building →"}
              </button>
            </div>

            <div class="p-5 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border-2 border-amber-200 dark:border-amber-800 shadow-card flex flex-col justify-between gap-4">
              <div class="flex items-start gap-3.5">
                ${getRichIllustrationSvg('giraffe', 52)}
                <div>
                  <span class="text-[11px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">Fun Quests &amp; Practice</span>
                  <h2 class="text-lg font-black text-surface-900 dark:text-white mt-0.5">Choose Your Next Activity</h2>
                  <p class="text-xs sm:text-sm text-surface-600 dark:text-surface-300 mt-1">Play interactive quests in My Adventures or explore all 6 Learning Worlds.</p>
                </div>
              </div>
              <div class="flex items-center gap-2.5">
                <button type="button" onclick="${act.goAdventures}" class="flex-1 min-h-[44px] py-2.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-black shadow-sm transition">My Adventures</button>
                <button type="button" onclick="${act.goSubjects}" class="min-h-[44px] py-2.5 px-4 rounded-2xl bg-white dark:bg-surface-900 border-2 border-amber-300 text-amber-900 dark:text-amber-200 text-sm font-black transition">Explore Worlds</button>
              </div>
            </div>
          </div>

          ${dailyGoalsHtml}

          <!-- Compact Grade 2 Current Progress List -->
          <div class="rounded-3xl bg-white dark:bg-surface-900 border-2 border-sky-100 dark:border-sky-900/60 p-5 shadow-card space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-black text-surface-900 dark:text-white">What I Am Learning (Grade 2)</h2>
              <button type="button" onclick="${act.goSubjects}" class="text-xs font-extrabold text-teal-700 dark:text-teal-300 hover:underline">Explore All Worlds →</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              ${subjects.map(sub => {
                const pal = getWorldCardPalette(sub.id, sub.name);
                const done = Number(sub.completedLessonsCount || 0);
                const tot = Math.max(1, Number(sub.totalLessons || 4));
                const dots = Math.min(5, tot);
                const filled = Math.min(dots, Math.round((done / tot) * dots));
                return `
                  <div class="p-4 rounded-2xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 flex flex-col justify-between gap-2.5">
                    <div class="flex items-center gap-2.5">
                      ${subjectEmblem(sub, 38)}
                      <div class="min-w-0">
                        <div class="text-sm font-black text-surface-900 dark:text-white truncate">${esc(sub.name)}</div>
                        <div class="text-[11px] font-bold text-surface-500">${done} of ${tot} steps done</div>
                      </div>
                    </div>
                    <div class="flex items-center gap-1">${Array.from({ length: dots }, (_, i) => `<span class="h-2 flex-1 rounded-full ${i < filled ? pal.bar : 'bg-surface-200 dark:bg-surface-800'}"></span>`).join('')}</div>
                    <button type="button" onclick="${act.quickPlayWorld(sub.id)}" class="w-full py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold transition">${done > 0 ? 'Keep Building →' : 'Start Now →'}</button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          ${portal === 'student' ? `
            <div class="p-5 rounded-3xl bg-white dark:bg-surface-900 border-2 border-coral-200 dark:border-coral-900/60 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="flex items-center gap-3.5">
                ${getRichIllustrationSvg('pencil', 46)}
                <div>
                  <div class="text-base font-black text-surface-900 dark:text-white">My Homework (${pendingHw.length} to do)</div>
                  <div class="text-xs text-surface-500">${pendingHw.length > 0 ? 'Fun building and reading tasks from your teacher.' : 'Great work! No pending homework right now.'}</div>
                </div>
              </div>
              <button type="button" onclick="${act.goHomework}" class="px-5 py-2.5 rounded-2xl bg-coral-500 hover:bg-coral-600 text-white text-xs font-black transition">Open My Homework →</button>
            </div>
          ` : ''}
        </div>
      `;
      if (global.lucide) global.lucide.createIcons();
      return true;
    }

    // =========================================================================
    // GRADE 3 — BUILDING UNDERSTANDING (Zuri hero, Stepping-Stone Journey + Goals)
    // =========================================================================
    if (gradeNum === 3) {
      const journeyPct = Math.round((completedLessons / totalLessons) * 100);
      host.innerHTML = `
        <div class="max-w-6xl mx-auto space-y-6 myro-pop-in" data-primary-dashboard="grade-3">
          <div class="rounded-3xl bg-gradient-to-r from-indigo-50 via-purple-50 to-teal-50 dark:from-indigo-950/60 dark:via-surface-900 dark:to-teal-950/50 border-2 border-indigo-200 dark:border-indigo-800 p-6 shadow-card space-y-4">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div class="flex items-center gap-4">
                ${companionArt('Zuri', 64)}
                <div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-3 py-0.5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[11px] font-black uppercase tracking-wider shadow-2xs">Grade 3 • Building Understanding</span>
                    ${sfxPillHtml}
                    ${monsterPillLight}
                    <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black" data-authoritative-stars="1">★ ${starsEarned} Stars &bull; ${totalXp} XP</span>
                  </div>
                  <h1 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white mt-1.5">${greeting}, ${firstName}!</h1>
                  <p class="text-xs sm:text-sm text-surface-600 dark:text-surface-300">Solve puzzles, read Kenyan stories, explain your thinking, and track your Grade 3 goals.</p>
                </div>
              </div>
              <div class="flex items-center gap-2 flex-wrap">
                <button type="button" onclick="${act.goAdventures}" class="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-xs transition">My Adventures →</button>
                <button type="button" onclick="${act.goRevision}" class="px-4 py-2.5 rounded-2xl bg-white dark:bg-surface-900 border border-indigo-200 text-indigo-800 dark:text-indigo-200 text-xs font-extrabold transition">Play &amp; Practice</button>
              </div>
            </div>
            <div class="p-3.5 rounded-2xl bg-white/80 dark:bg-surface-900/80 border border-indigo-100 dark:border-indigo-900">
              <div class="flex items-center justify-between text-xs font-bold mb-1.5">
                <span class="text-surface-700 dark:text-surface-200">My Grade 3 Learning Journey</span>
                <span class="font-mono text-indigo-700 dark:text-indigo-300">${completedLessons} of ${totalLessons} lessons finished</span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-surface-200 dark:bg-surface-800 overflow-hidden">
                <div class="h-full rounded-full bg-gradient-to-r from-teal-500 via-indigo-500 to-purple-500 transition-all duration-500" style="width:${Math.max(4, journeyPct)}%"></div>
              </div>
              <div class="flex items-center justify-between text-[11px] text-surface-500 mt-1.5">
                <span>Level ${level} Discovery Explorer &bull; ${badgesCount} Badges Earned</span>
                <button type="button" onclick="${act.goProgress}" class="font-bold text-indigo-700 dark:text-indigo-300 hover:underline">See My Stars &amp; Goals →</button>
              </div>
            </div>
          </div>

          ${dailyGoalsHtml}

          <!-- Current Learning Progress + Homework -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div class="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-card space-y-3">
              <div class="flex items-center justify-between">
                <h2 class="text-base font-extrabold text-surface-900 dark:text-white">What I Am Learning</h2>
                <button type="button" onclick="${act.goSubjects}" class="text-xs font-bold text-teal-700 dark:text-teal-300 hover:underline">Explore All Worlds →</button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${subjects.map(sub => {
                  const pal = getWorldCardPalette(sub.id, sub.name);
                  const done = Number(sub.completedLessonsCount || 0);
                  const tot = Math.max(1, Number(sub.totalLessons || 4));
                  const pct = Math.round((done / tot) * 100);
                  return `
                    <div class="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 flex flex-col justify-between gap-2.5">
                      <div class="flex items-center gap-2.5">
                        ${subjectEmblem(sub, 36)}
                        <div class="min-w-0 flex-1">
                          <div class="text-xs font-extrabold text-surface-900 dark:text-white truncate">${esc(sub.name)}</div>
                          <div class="text-[11px] text-surface-500">${done}/${tot} lessons &bull; ${pct}%</div>
                        </div>
                      </div>
                      <div class="w-full h-1.5 rounded-full bg-surface-200 dark:bg-surface-800 overflow-hidden"><div class="h-full rounded-full ${pal.bar}" style="width:${pct}%"></div></div>
                      <div class="flex items-center gap-1.5">
                        <button type="button" onclick="${act.quickPlayWorld(sub.id)}" class="flex-1 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition">${done > 0 ? 'Continue' : 'Start'}</button>
                        <button type="button" onclick="${act.openSubject(sub.id)}" class="py-1.5 px-2.5 rounded-lg bg-white dark:bg-surface-900 border border-surface-200 text-surface-700 dark:text-surface-200 text-xs font-bold transition">Topics</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="space-y-4">
              <div class="p-5 rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-950/40 dark:to-emerald-950/30 border border-teal-200 dark:border-teal-800 shadow-card space-y-3">
                <div class="text-[11px] font-black uppercase tracking-wider text-teal-800 dark:text-teal-300">Recommended Next</div>
                <div class="text-base font-black text-surface-900 dark:text-white">${esc(recommendedSub.name)}</div>
                <p class="text-xs text-surface-600 dark:text-surface-300">${esc(recommendedSub.activeTask || 'Continue your next Grade 3 adventure.')}</p>
                <button type="button" onclick="${act.quickPlayWorld(recommendedSub.id)}" class="w-full py-2.5 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-extrabold transition">Continue Adventure →</button>
              </div>
              ${portal === 'student' ? `
                <div class="p-5 rounded-2xl bg-white dark:bg-surface-900 border border-coral-200 dark:border-coral-900/60 shadow-card space-y-2.5">
                  <div class="text-[11px] font-black uppercase tracking-wider text-coral-600">My Homework</div>
                  <div class="text-base font-black text-surface-900 dark:text-white">${pendingHw.length} Task${pendingHw.length === 1 ? '' : 's'} Waiting</div>
                  <p class="text-xs text-surface-500">${pendingHw.length > 0 ? 'Open your teacher homework tasks below.' : 'You are all caught up right now!'}</p>
                  <button type="button" onclick="${act.goHomework}" class="w-full py-2.5 rounded-xl bg-coral-500 hover:bg-coral-600 text-white text-xs font-extrabold transition">Open My Homework →</button>
                </div>
              ` : `
                <div class="p-5 rounded-2xl bg-white dark:bg-surface-900 border border-purple-200 dark:border-purple-800 shadow-card space-y-2.5">
                  <div class="text-[11px] font-black uppercase tracking-wider text-purple-700">Picture &amp; Word Cards</div>
                  <div class="text-base font-black text-surface-900 dark:text-white">24 Grade 3 Cards</div>
                  <p class="text-xs text-surface-500">Flip illustrated cards across all 6 Grade 3 worlds.</p>
                  <button type="button" onclick="${act.goFlashcards}" class="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold transition">Flip Picture Cards →</button>
                </div>
              `}
            </div>
          </div>
        </div>
      `;
      if (global.lucide) global.lucide.createIcons();
      return true;
    }

    // =========================================================================
    // GRADE 4 — DEVELOPING INDEPENDENCE (Clean modern Upper Primary, 8 Subjects)
    // =========================================================================
    if (gradeNum === 4) {
      const journeyPct = Math.round((completedLessons / totalLessons) * 100);
      host.innerHTML = `
        <div class="max-w-6xl mx-auto space-y-6 myro-pop-in" data-primary-dashboard="grade-4">
          <div class="rounded-3xl bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-600 text-white p-6 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div class="space-y-1.5">
              <div class="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-extrabold uppercase tracking-wider">
                <span>Grade 4 • Upper Primary</span>
                ${sfxPillHtml}
                ${monsterPillDark}
                <span>•</span>
                <span>Developing Independence</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-black tracking-tight">${greeting}, ${firstName}!</h1>
              <p class="text-xs sm:text-sm text-teal-50/90 max-w-xl">Track your progress across all 8 Grade 4 subjects, complete interactive adventures, and practise what you have learned.</p>
              <div class="flex flex-wrap items-center gap-2 pt-2">
                <button type="button" onclick="${act.quickPlayWorld(recommendedSub.id)}" class="px-4 py-2 rounded-xl bg-white text-teal-800 hover:bg-teal-50 text-xs font-extrabold shadow-xs transition">Continue: ${esc(recommendedSub.name)} →</button>
                <button type="button" onclick="${act.goAdventures}" class="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-extrabold transition">My Adventures</button>
                <button type="button" onclick="${act.goRevision}" class="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-extrabold transition">Play &amp; Practice</button>
              </div>
            </div>
            <div class="grid grid-cols-3 gap-2.5 flex-shrink-0">
              <div class="p-3.5 rounded-2xl bg-white/10 border border-white/20 text-center">
                <div class="text-xl font-black font-mono text-amber-300" data-authoritative-stars="1">★ ${starsEarned}</div>
                <div class="text-[10px] font-bold uppercase text-teal-100 mt-0.5">Stars</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-white/10 border border-white/20 text-center">
                <div class="text-xl font-black font-mono">${completedLessons}/${totalLessons}</div>
                <div class="text-[10px] font-bold uppercase text-teal-100 mt-0.5">Lessons</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-white/10 border border-white/20 text-center">
                <div class="text-xl font-black font-mono">${badgesCount}</div>
                <div class="text-[10px] font-bold uppercase text-teal-100 mt-0.5">Badges</div>
              </div>
            </div>
          </div>

          ${dailyGoalsHtml}

          <div class="rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 p-5 shadow-card space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-extrabold text-surface-900 dark:text-white">My Grade 4 Subjects (${journeyPct}% Complete)</h2>
                <p class="text-xs text-surface-500">Pick up where you left off or explore new topics in Explore Subjects.</p>
              </div>
              <div class="flex items-center gap-2">
                ${portal === 'student' ? `<button type="button" onclick="${act.goHomework}" class="px-3 py-1.5 rounded-xl bg-coral-50 text-coral-700 border border-coral-200 text-xs font-bold">My Homework (${pendingHw.length})</button>` : ''}
                <button type="button" onclick="${act.goSubjects}" class="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold">Explore All Subjects →</button>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              ${subjects.map(sub => {
                const pal = getWorldCardPalette(sub.id, sub.name);
                const done = Number(sub.completedLessonsCount || 0);
                const tot = Math.max(1, Number(sub.totalLessons || 4));
                const pct = Math.round((done / tot) * 100);
                return `
                  <div class="p-4 rounded-2xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 hover:border-teal-400 flex flex-col justify-between gap-3 transition">
                    <div class="space-y-2">
                      <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                          ${subjectEmblem(sub, 34)}
                          <h3 class="text-xs sm:text-sm font-extrabold text-surface-900 dark:text-white truncate">${esc(sub.name)}</h3>
                        </div>
                        <span class="text-[11px] font-mono font-bold text-teal-700 dark:text-teal-300">${pct}%</span>
                      </div>
                      <div class="w-full h-1.5 rounded-full bg-surface-200 dark:bg-surface-800 overflow-hidden"><div class="h-full rounded-full ${pal.bar}" style="width:${pct}%"></div></div>
                      <div class="text-[11px] text-surface-500">${done} of ${tot} lessons done</div>
                    </div>
                    <div class="flex items-center gap-1.5">
                      <button type="button" onclick="${act.quickPlayWorld(sub.id)}" class="flex-1 py-1.5 rounded-lg bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition">${done > 0 ? 'Continue' : 'Start'}</button>
                      <button type="button" onclick="${act.openSubject(sub.id)}" class="py-1.5 px-2.5 rounded-lg bg-white dark:bg-surface-900 border border-surface-200 text-surface-700 dark:text-surface-200 text-xs font-bold transition">Topics</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
      if (global.lucide) global.lucide.createIcons();
      return true;
    }

    // =========================================================================
    // GRADE 5 — PREPARING FOR GREATER LEARNING (Mature Upper Primary Hub)
    // =========================================================================
    const g5Pct = Math.round((completedLessons / totalLessons) * 100);
    host.innerHTML = `
      <div class="max-w-6xl mx-auto space-y-6 myro-stage-enter" data-primary-dashboard="grade-5">
        <div class="rounded-2xl bg-gradient-to-r from-[#0F2F4A] via-[#105368] to-[#128F88] text-white p-6 shadow-card border-2 border-teal-500/40 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div class="flex items-start gap-4 max-w-2xl">
            <button type="button" onclick="MyroIllustrations.openMonsterAvatarPicker(5)" title="Change your Torch Grab Monster Avatar"
              class="hidden sm:flex p-1.5 rounded-full bg-white/15 hover:bg-white/25 border-2 border-amber-300/80 transition hover:scale-105 flex-shrink-0 cursor-pointer mt-0.5">
              ${companionArt('Bubu', 70, 5)}
            </button>
            <div class="space-y-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/50 text-amber-200 text-[11px] font-extrabold uppercase tracking-wider">Grade 5 • Upper Primary</span>
                ${sfxPillHtml}
                ${monsterPillDark}
                <span class="text-xs text-teal-100/80 font-medium">Independent Problem-Solving &amp; Readiness</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-black tracking-tight">${greeting}, ${firstName}</h1>
              <p class="text-xs sm:text-sm text-slate-200">Solve multi-step problems, complete subject missions, and build confidence across all 8 Grade 5 learning areas.</p>
              <div class="flex flex-wrap items-center gap-2 pt-1.5">
                <button type="button" onclick="${act.quickPlayWorld(recommendedSub.id)}" class="px-4 py-2 rounded-xl bg-[#14B8A6] hover:bg-[#0D9488] text-[#042F2E] font-extrabold text-xs shadow-sm transition">Continue: ${esc(recommendedSub.name)} →</button>
                <button type="button" onclick="${act.goAdventures}" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition">My Missions</button>
                <button type="button" onclick="${act.goRevision}" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition">Play &amp; Practice</button>
                ${portal === 'student' ? `<button type="button" onclick="${act.goHomework}" class="px-4 py-2 rounded-xl bg-coral-500/90 hover:bg-coral-500 text-white font-bold text-xs transition">My Homework (${pendingHw.length})</button>` : ''}
              </div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5 bg-white/10 border border-white/15 rounded-2xl p-4 min-w-[260px]">
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider text-teal-200">Lessons Finished</div>
              <div class="text-lg font-black font-mono mt-0.5">${completedLessons}/${totalLessons} <span class="text-xs font-normal text-teal-100">(${g5Pct}%)</span></div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider text-amber-200">Stars &amp; XP</div>
              <div class="text-lg font-black font-mono text-amber-300 mt-0.5" data-authoritative-stars="1">★ ${starsEarned} &bull; ${totalXp} XP</div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-200">Badges Earned</div>
              <div class="text-sm font-extrabold text-emerald-200 mt-0.5">${badgesCount} Earned</div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider text-sky-200">Level</div>
              <div class="text-sm font-extrabold text-white mt-0.5">Level ${level}</div>
            </div>
          </div>
        </div>

        ${dailyGoalsHtml}

        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-extrabold text-surface-900 dark:text-white">My Grade 5 Subjects (${subjects.length} Active Learning Areas)</h2>
            <button type="button" onclick="${act.goSubjects}" class="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline">Explore All Learning Areas →</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            ${subjects.map(sub => {
              const pal = getWorldCardPalette(sub.id, sub.name);
              const done = Number(sub.completedLessonsCount || 0);
              const tot = Math.max(1, Number(sub.totalLessons || 4));
              const pct = Math.round((done / tot) * 100);
              return `
                <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 hover:border-teal-400 shadow-card flex flex-col justify-between gap-3 transition">
                  <div class="space-y-2">
                    <div class="flex items-start justify-between gap-2">
                      <div class="flex items-center gap-2.5 min-w-0">
                        ${subjectEmblem(sub, 34)}
                        <h3 class="text-sm font-extrabold text-surface-900 dark:text-white leading-snug truncate">${esc(sub.name)}</h3>
                      </div>
                      <span class="text-[11px] font-mono font-bold text-surface-600 dark:text-surface-300">${pct}%</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-surface-100 dark:bg-surface-800 overflow-hidden"><div class="h-full rounded-full ${pal.bar}" style="width:${pct}%"></div></div>
                    <div class="flex items-center justify-between text-[11px] text-surface-500">
                      <span>${done}/${tot} Lessons</span>
                      <span>★ ${done * 3} Stars</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 pt-1 border-t border-surface-100 dark:border-surface-800">
                    <button type="button" onclick="${act.openSubject(sub.id)}" class="flex-1 py-1.5 px-2.5 rounded-lg bg-[#128F88] hover:bg-[#0D756F] text-white text-xs font-bold transition">Study</button>
                    <button type="button" onclick="${act.launchQuiz(sub.id)}" class="py-1.5 px-2.5 rounded-lg bg-surface-100 hover:bg-purple-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200 text-xs font-bold transition">Practise</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
    if (global.lucide) global.lucide.createIcons();
    return true;
  }

  // ---------------------------------------------------------------------------
  // 2. "MY ADVENTURES" — INTERACTIVE ACTIVITY & MISSION QUEST HUB (G1–G5)
  // Completely distinct from My Learning & Explore Worlds!
  // ---------------------------------------------------------------------------
  let _adventureFilter = 'all';
  let _lastAdventureCtx = null;

  function setAdventureFilter(cat) {
    _adventureFilter = cat || 'all';
    if (_lastAdventureCtx) {
      renderPrimaryAdventuresView(_lastAdventureCtx.containerId, _lastAdventureCtx.ctx);
    }
  }

  function renderPrimaryAdventuresView(containerId, ctx) {
    const container = document.getElementById(containerId);
    if (!container) return false;
    const gradeNum = getGradeNum(ctx?.grade);
    if (gradeNum > 5 || gradeNum < 1) return false;

    _lastAdventureCtx = { containerId, ctx };
    const portal = ctx.portal || 'student';
    const act = getPortalActions(portal);
    const adventures = Array.isArray(ctx.adventures) ? ctx.adventures : [];
    const completedCount = adventures.filter(a => a.completed).length;
    const adventureStars = adventures.reduce((acc, a) => acc + (a.completed ? 3 : 0), 0);
    const maxAdventureStars = adventures.length * 3;
    const nextAdv = adventures.find(a => !a.completed) || adventures[0] || null;

    const filterGroup = (a) => {
      const s = String(a.subjectName || a.subjectId || '').toLowerCase();
      if (s.includes('math')) return 'maths';
      if (s.includes('english') || s.includes('kiswahili')) return 'languages';
      if (s.includes('env') || s.includes('science') || s.includes('agri')) return 'nature';
      return 'world';
    };

    const filtered = _adventureFilter === 'all' ? adventures : adventures.filter(a => filterGroup(a) === _adventureFilter);
    const titleWord = gradeNum <= 4 ? 'My Adventures' : 'My Subject Missions';
    const subCopy = gradeNum <= 2
      ? 'Pick a fun adventure below to count, match, sort, build words, and collect 3 golden stars!'
      : (gradeNum === 3
        ? 'Complete interactive stories, puzzles, and Kenyan discovery quests to earn 3 stars each!'
        : `Take on hands-on Grade ${gradeNum} subject missions, problem-solving labs, and challenges.`);

    const filters = [
      { id: 'all', label: gradeNum <= 3 ? `All Adventures (${adventures.length})` : `All Missions (${adventures.length})` },
      { id: 'maths', label: gradeNum <= 3 ? 'Numbers & Shapes' : 'Mathematics' },
      { id: 'languages', label: 'English & Kiswahili' },
      { id: 'nature', label: gradeNum <= 3 ? 'Nature & Animals' : 'Science & Agriculture' },
      { id: 'world', label: gradeNum <= 3 ? 'Art, Songs & Kindness' : 'Social, Creative & Values' }
    ];

    container.innerHTML = `
      <div class="max-w-6xl mx-auto space-y-6 myro-pop-in" data-primary-view="adventures" data-grade="${gradeNum}">
        <!-- Adventures Mission Hero Banner -->
        <div class="rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 dark:from-amber-950/50 dark:via-surface-900 dark:to-rose-950/30 border-2 border-amber-300 dark:border-amber-800 p-6 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div class="flex items-center gap-4">
            <div class="p-2.5 rounded-2xl bg-white dark:bg-surface-900 border-2 border-amber-300 shadow-sm flex-shrink-0">
              ${getRichIllustrationSvg(gradeNum <= 2 ? 'mango' : (gradeNum === 3 ? 'lion' : 'compass'), 58)}
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-3 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-black uppercase tracking-wider">Grade ${gradeNum} • Interactive Quests</span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white mt-1">${titleWord}</h2>
              <p class="text-xs sm:text-sm font-semibold text-surface-600 dark:text-surface-300 mt-0.5 max-w-xl">${subCopy}</p>
            </div>
          </div>
          <div class="flex items-center gap-3 flex-wrap">
            <div class="px-4 py-3 rounded-2xl bg-white dark:bg-surface-900 border-2 border-amber-300 text-center min-w-[124px]">
              <div class="text-xl font-black text-amber-600 font-mono">★ ${adventureStars}/${maxAdventureStars}</div>
              <div class="text-[11px] font-bold text-surface-500">Adventure Stars</div>
            </div>
            ${nextAdv ? `
              <button type="button" onclick="${act.playLesson(nextAdv.subjectId, nextAdv.lessonId, nextAdv.moduleId)}" class="min-h-[52px] px-5 py-3 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white text-sm font-black shadow-md transition">
                ${completedCount > 0 ? 'Next Adventure →' : 'Play First Adventure →'}
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Friendly Category Filter Pills -->
        <div class="flex items-center gap-2 flex-wrap">
          ${filters.map(f => `
            <button type="button" onclick="MyroPrimaryUX.setAdventureFilter('${f.id}')"
              class="px-3.5 py-2 rounded-2xl text-xs font-extrabold border transition ${_adventureFilter === f.id ? 'bg-[#128F88] text-white border-[#128F88] shadow-xs' : 'bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-200 border-surface-200 dark:border-surface-800 hover:border-teal-400'}">
              ${esc(f.label)}
            </button>
          `).join('')}
        </div>

        <!-- Interactive Adventure Quest Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${filtered.map(adv => {
            const pal = getWorldCardPalette(adv.subjectId, adv.subjectName);
            const starDisplay = adv.completed ? '★★★' : '☆☆☆';
            return `
              <div class="p-5 rounded-3xl bg-white dark:bg-surface-900 border-2 ${adv.completed ? 'border-emerald-300 dark:border-emerald-700' : pal.border} shadow-card flex flex-col justify-between gap-4 transition hover:-translate-y-0.5" data-adventure-id="${esc(adv.lessonId)}">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-black ${pal.badge}">${esc(adv.activityTypeLabel || 'Quest')}</span>
                    <span class="px-2.5 py-1 rounded-full text-xs font-black ${adv.completed ? 'bg-emerald-50 text-emerald-700 border border-emerald-300' : 'bg-amber-50 text-amber-700 border border-amber-200'}">
                      ${starDisplay} ${adv.completed ? '3/3' : '0/3'}
                    </span>
                  </div>
                  <div class="text-[11px] font-extrabold uppercase tracking-wider text-surface-500">${esc(adv.subjectName)}</div>
                  <h3 class="${gradeNum <= 2 ? 'text-lg font-black' : 'text-base font-extrabold'} text-surface-900 dark:text-white leading-snug">${esc(adv.activityTitle || adv.title)}</h3>
                  <p class="text-xs text-surface-600 dark:text-surface-300 line-clamp-2">${esc(adv.storyIntro || adv.title)}</p>
                </div>
                <div class="flex items-center gap-2 pt-2 border-t border-surface-100 dark:border-surface-800">
                  <button type="button" onclick="${act.playLesson(adv.subjectId, adv.lessonId, adv.moduleId)}" class="flex-1 min-h-[44px] py-2.5 px-4 rounded-2xl ${adv.completed ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-[#128F88] hover:bg-[#0D756F]'} text-white text-xs sm:text-sm font-black shadow-2xs transition">
                    ${adv.completed ? 'Play Again ★' : (gradeNum <= 2 ? "Play Adventure →" : (gradeNum <= 4 ? 'Start Adventure →' : 'Start Mission →'))}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    if (global.lucide) global.lucide.createIcons();
    return true;
  }

  // ---------------------------------------------------------------------------
  // 3. "EXPLORE WORLDS" — VISUAL DISCOVERY ATLAS & TOPIC BROWSER (G1–G5)
  // Distinct from My Learning (personal progress) & My Adventures (quests):
  // Lets children browse all learning worlds, preview discoveries inside each,
  // and jump directly into a world's next activity ("Play Now" -> direct start!).
  // ---------------------------------------------------------------------------
  function renderPrimaryExploreWorlds(containerId, ctx) {
    const container = document.getElementById(containerId);
    if (!container) return false;
    const gradeNum = getGradeNum(ctx?.grade);
    if (gradeNum > 5 || gradeNum < 1) return false;

    const portal = ctx.portal || 'student';
    const act = getPortalActions(portal);
    const subjects = Array.isArray(ctx.subjects) ? ctx.subjects : [];

    // Extract topic discovery chips from sub.modules -> lessons
    const extractTopics = (sub) => {
      const list = [];
      (sub.modules || []).forEach(mod => {
        (mod.lessons || []).forEach(ls => {
          list.push({ id: ls.id, modId: mod.id, title: ls.title, completed: Boolean(ls.completed) });
        });
      });
      return list;
    };

    container.className = gradeNum <= 3
      ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4';

    container.innerHTML = subjects.map(sub => {
      const pal = getWorldCardPalette(sub.id, sub.name);
      const topics = extractTopics(sub);
      const done = Number(sub.completedLessonsCount || topics.filter(t => t.completed).length || 0);
      const tot = Math.max(1, Number(sub.totalLessons || topics.length || 4));
      const newTopicsCount = Math.max(0, tot - done);
      const primaryClick = gradeNum <= 2 ? act.quickPlayWorld(sub.id) : act.openSubject(sub.id);

      if (gradeNum <= 2) {
        // GRADE 1–2: Colourful Visual World Cards + Direct 1-Tap "Let's Play!" + Clickable Topic Chips!
        return `
          <div class="subject-dir-card p-6 rounded-3xl bg-gradient-to-br ${pal.bg} border-2 ${pal.border} shadow-card flex flex-col justify-between gap-4 transition hover:scale-[1.01]" data-subject-id="${esc(sub.id)}" data-explore-world="1">
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5">
                  ${subjectEmblem(sub, 58)}
                  ${getRichIllustrationSvg(pal.icon, 40)}
                </div>
                <span class="px-3 py-1 rounded-full bg-white dark:bg-surface-900 border-2 border-amber-300 text-amber-800 dark:text-amber-300 text-xs font-black">
                  ${newTopicsCount > 0 ? `${newTopicsCount} to Discover` : 'All Discovered ★'}
                </span>
              </div>
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-xl font-black text-surface-900 dark:text-white leading-snug">${esc(sub.name)}</h3>
              </div>
              <p class="text-sm font-semibold text-surface-600 dark:text-surface-300">${esc(pal.tagline)}</p>
              ${topics.length > 0 ? `
                <div class="space-y-1.5 pt-1">
                  <div class="text-[11px] font-black uppercase tracking-wider text-surface-500">What You Can Discover:</div>
                  <div class="flex flex-wrap gap-1.5">
                    ${topics.slice(0, 4).map(tp => `
                      <button type="button" onclick="${act.playLesson(sub.id, tp.id, tp.modId)}"
                        class="px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition ${tp.completed ? 'bg-emerald-100 border-emerald-300 text-emerald-800' : 'bg-white/90 dark:bg-surface-900 border-surface-200 dark:border-surface-700 text-surface-800 dark:text-surface-200 hover:border-teal-500'}">
                        ${tp.completed ? '★ ' : '✦ '}${esc(tp.title)}
                      </button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
            <div class="flex items-center gap-2 pt-2">
              <button type="button" onclick="${primaryClick}" class="btn-start-learning flex-1 min-h-[50px] py-3 px-4 rounded-2xl bg-[#128F88] hover:bg-[#0D756F] text-white font-black text-sm shadow-sm transition">
                ${done > 0 ? "Let's Keep Playing →" : "Let's Play →"}
              </button>
              <button type="button" onclick="${act.openSubject(sub.id)}" class="min-h-[50px] py-3 px-3.5 rounded-2xl bg-white/90 dark:bg-surface-900 border-2 border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-200 font-extrabold text-xs transition" title="Enter learning world">
                Enter World
              </button>
            </div>
          </div>
        `;
      }

      // GRADE 3–5: Structured Visual Discovery Atlas Cards with clickable topic previews
      return `
        <div class="subject-dir-card p-5 rounded-2xl bg-white dark:bg-surface-900 border-2 ${pal.border} shadow-card flex flex-col justify-between gap-4 transition hover:-translate-y-0.5" data-subject-id="${esc(sub.id)}" data-explore-world="1">
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                ${subjectEmblem(sub, gradeNum === 3 ? 46 : 38)}
                <div class="min-w-0">
                  <h3 class="text-sm sm:text-base font-black text-surface-900 dark:text-white leading-snug break-words">${esc(sub.name)}</h3>
                  <span class="text-[11px] font-bold text-surface-500">${newTopicsCount} new topic${newTopicsCount === 1 ? '' : 's'} to discover</span>
                </div>
              </div>
              <span class="px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-black flex-shrink-0">★ ${done * 3}</span>
            </div>
            <p class="text-xs text-surface-600 dark:text-surface-300 leading-relaxed">${esc(pal.tagline)}</p>
            ${topics.length > 0 ? `
              <div class="space-y-1.5">
                <div class="text-[10px] font-extrabold uppercase tracking-wider text-surface-400">Discover Topics Inside:</div>
                <div class="flex flex-wrap gap-1.5">
                  ${topics.slice(0, 3).map(tp => `
                    <button type="button" onclick="${act.playLesson(sub.id, tp.id, tp.modId)}"
                      class="px-2 py-1 rounded-lg text-[11px] font-bold border text-left transition ${tp.completed ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-surface-50 dark:bg-surface-950 border-surface-200 dark:border-surface-800 text-surface-700 dark:text-surface-200 hover:border-teal-500'}">
                      ${tp.completed ? '✓ ' : '• '}${esc(tp.title)}
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
          <div class="flex items-center gap-2 pt-2 border-t border-surface-100 dark:border-surface-800">
            <button type="button" onclick="${act.quickPlayWorld(sub.id)}" class="btn-start-learning flex-1 min-h-[42px] py-2 px-3 rounded-xl bg-[#128F88] hover:bg-[#0D756F] text-white font-extrabold text-xs transition">${done > 0 ? 'Next Lesson →' : 'Start Learning →'}</button>
            <button type="button" onclick="${act.openSubject(sub.id)}" class="min-h-[42px] py-2 px-3 rounded-xl bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 text-surface-700 dark:text-surface-200 font-bold text-xs transition">Explore All</button>
          </div>
        </div>
      `;
    }).join('');
    if (global.lucide) global.lucide.createIcons();
    return true;
  }

  // ---------------------------------------------------------------------------
  // 4. "PLAY & PRACTICE" — 4 UNMISTAKABLE MODE LAUNCHER CARDS (G1–G5)
  // Learn Something New | Practise Again | Try a Challenge | Picture Cards / Recall
  // ---------------------------------------------------------------------------
  function renderPrimaryPlayAndPracticeHub(mountId, ctx) {
    const mount = document.getElementById(mountId);
    if (!mount) return false;
    const gradeNum = getGradeNum(ctx?.grade);
    if (gradeNum > 5 || gradeNum < 1) {
      mount.classList.add('hidden');
      mount.innerHTML = '';
      return false;
    }

    const portal = ctx.portal || 'student';
    const act = getPortalActions(portal);
    const subjects = Array.isArray(ctx.subjects) ? ctx.subjects : [];
    const nextSub = subjects.find(s => Number(s.completedLessonsCount || 0) < Number(s.totalLessons || 4)) || subjects[0] || { id: `g${gradeNum}-maths`, name: 'Mathematics' };

    const cards = [
      {
        id: 'mode-learn-new',
        title: 'Learn Something New',
        desc: gradeNum <= 2 ? `Jump into fresh ${nextSub.name} picture questions one at a time!` : `Explore unseen ${nextSub.name} concepts step by step.`,
        btn: gradeNum <= 2 ? "Let's Learn →" : 'Start Learning →',
        icon: 'mango',
        cls: 'from-teal-50 to-emerald-50 dark:from-teal-950/50 dark:to-emerald-950/30 border-teal-300 dark:border-teal-700',
        btnCls: 'bg-teal-600 hover:bg-teal-700',
        onclick: `MyroPrimaryPlayer.startActivity({ subjectId: '${esc(nextSub.id)}', category: 'learn-new', activityKey: 'learn-new-set' })`
      },
      {
        id: 'mode-practise-again',
        title: 'Practise What I Know',
        desc: gradeNum <= 2 ? 'Practise fun questions from things you already learned!' : 'Reinforce studied topics with clear, helpful explanations.',
        btn: 'Practise Now →',
        icon: 'sun',
        cls: 'from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/30 border-amber-300 dark:border-amber-700',
        btnCls: 'bg-amber-500 hover:bg-amber-600',
        onclick: `MyroPrimaryPlayer.startActivity({ subjectId: '${esc(nextSub.id)}', category: 'practise', activityKey: 'practise-set' })`
      },
      {
        id: 'mode-try-challenge',
        title: 'Try a New Challenge',
        desc: gradeNum <= 2 ? 'Answer exciting star puzzle questions one at a time!' : `Tackle a stepped Grade ${gradeNum} star challenge.`,
        btn: 'Start Challenge →',
        icon: 'trophy',
        cls: 'from-purple-50 to-indigo-50 dark:from-purple-950/50 dark:to-indigo-950/30 border-purple-300 dark:border-purple-700',
        btnCls: 'bg-purple-600 hover:bg-purple-700',
        onclick: `MyroPrimaryPlayer.startActivity({ subjectId: '${esc(nextSub.id)}', category: 'challenge', activityKey: 'challenge-set' })`
      },
      {
        id: 'mode-remember',
        title: 'Remember What I Learned',
        desc: gradeNum <= 2 ? 'Try tricky questions again with friendly clues!' : 'Spaced review of past mistakes and earlier concepts.',
        btn: 'Review Now →',
        icon: 'star',
        cls: 'from-sky-50 to-cyan-50 dark:from-sky-950/50 dark:to-cyan-950/30 border-sky-300 dark:border-sky-700',
        btnCls: 'bg-sky-600 hover:bg-sky-700',
        onclick: `MyroPrimaryPlayer.startActivity({ subjectId: '${esc(nextSub.id)}', category: 'remember', activityKey: 'remember-set' })`
      },
      {
        id: 'mode-discover',
        title: 'Discover Something Different',
        desc: 'Jump straight into a fresh Kenyan learning world you have not explored yet!',
        btn: 'Surprise World →',
        icon: 'compass',
        cls: 'from-emerald-50 to-lime-50 dark:from-emerald-950/50 dark:to-lime-950/30 border-emerald-300 dark:border-emerald-700',
        btnCls: 'bg-emerald-600 hover:bg-emerald-700',
        onclick: `MyroPrimaryPlayer.startActivity({ category: 'discover', activityKey: 'discover-set' })`
      },
      {
        id: 'mode-picture-cards',
        title: gradeNum <= 2 ? 'Picture & Word Cards' : (gradeNum === 3 ? 'Flip Picture Cards' : 'Flashcards (24 Cards)'),
        desc: gradeNum <= 2 ? 'Tap colourful Kenyan cards to flip and see the answer!' : `Flip 24 Grade ${gradeNum} flashcards across every subject.`,
        btn: 'Open Cards →',
        icon: 'letter-a',
        cls: 'from-rose-50 to-pink-50 dark:from-rose-950/50 dark:to-pink-950/30 border-rose-300 dark:border-rose-700',
        btnCls: 'bg-rose-600 hover:bg-rose-700',
        onclick: act.goFlashcards
      }
    ];

    mount.classList.remove('hidden');
    mount.innerHTML = `
      <div class="space-y-3 mb-5 myro-pop-in" data-primary-play-practice-hub="grade-${gradeNum}">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="${gradeNum <= 2 ? 'text-lg font-black' : 'text-sm font-extrabold'} text-surface-900 dark:text-white">
              ${gradeNum <= 2 ? 'What Would You Like To Do?' : 'Choose How You Want To Learn & Practise'}
            </h3>
            <p class="text-xs text-surface-500">${gradeNum <= 2 ? 'Every button opens ONE fun question at a time — no clutter!' : 'Six distinct learning modes backed by your personal progress history.'}</p>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${cards.map(c => `
            <div class="p-4 rounded-2xl bg-gradient-to-br ${c.cls} border-2 shadow-xs flex flex-col justify-between gap-3">
              <div class="space-y-2">
                ${getRichIllustrationSvg(c.icon, 42)}
                <div class="text-sm sm:text-base font-black text-surface-900 dark:text-white leading-snug">${esc(c.title)}</div>
                <p class="text-xs text-surface-600 dark:text-surface-300">${esc(c.desc)}</p>
              </div>
              <button type="button" data-practice-mode="${c.id}" onclick="${c.onclick}" class="w-full min-h-[42px] py-2 px-3 rounded-xl ${c.btnCls} text-white text-xs font-black shadow-2xs transition">
                ${esc(c.btn)}
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    return true;
  }

  // ---------------------------------------------------------------------------
  // 5. "TODAY'S FUN GOALS" — REPLACES ADULT TIMETABLE IN INDEPENDENT PORTAL (G1–G5)
  // ---------------------------------------------------------------------------
  function renderPrimaryDailyGoalsView(containerId, ctx) {
    const container = document.getElementById(containerId);
    if (!container) return false;
    const gradeNum = getGradeNum(ctx?.grade);
    if (gradeNum > 5 || gradeNum < 1) return false;

    const portal = ctx.portal || 'independent';
    const act = getPortalActions(portal);
    const subjects = Array.isArray(ctx.subjects) ? ctx.subjects : [];
    const recommendedSub = subjects.find(s => Number(s.completedLessonsCount || 0) < Number(s.totalLessons || 4)) || subjects[0];
    const starsEarned = Number(ctx.starsEarned || 0);

    container.innerHTML = `
      <div class="max-w-5xl mx-auto space-y-6 myro-pop-in" data-primary-view="daily-goals">
        <div class="rounded-3xl bg-gradient-to-r from-teal-50 via-emerald-50 to-amber-50 dark:from-teal-950/60 dark:via-surface-900 dark:to-amber-950/40 border-2 border-teal-200 dark:border-teal-800 p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            ${getRichIllustrationSvg('sun', 54)}
            <div>
              <span class="px-3 py-0.5 rounded-full bg-teal-600 text-white text-[11px] font-black uppercase tracking-wider">Grade ${gradeNum} • Friendly Daily Goals</span>
              <h2 class="text-2xl font-black text-surface-900 dark:text-white mt-1">${gradeNum <= 3 ? "Today's Fun Goals" : 'My Daily Learning Goals'}</h2>
              <p class="text-xs sm:text-sm font-semibold text-surface-600 dark:text-surface-300 mt-0.5">Simple, achievable steps for today — learn at your own pace with zero stress!</p>
            </div>
          </div>
          <div class="px-4 py-3 rounded-2xl bg-white dark:bg-surface-900 border-2 border-amber-300 text-center">
            <div class="text-xl font-black text-amber-600 font-mono">★ ${starsEarned}</div>
            <div class="text-[11px] font-bold text-surface-500">My Stars</div>
          </div>
        </div>
        ${renderTodayFunGoalsHtml(gradeNum, act, recommendedSub, ctx.dailyGoals || null)}
      </div>
    `;
    return true;
  }

  // ---------------------------------------------------------------------------
  // 6. "MY STARS & PROGRESS" — CHILD-FRIENDLY PROGRESS VIEW (G1–G5)
  // Replaces adult 7/30/90-day analytics & Verified Study Time charts!
  // ---------------------------------------------------------------------------
  function renderPrimaryProgressView(containerId, ctx) {
    const container = document.getElementById(containerId);
    if (!container) return false;
    const gradeNum = getGradeNum(ctx?.grade);
    if (gradeNum > 5 || gradeNum < 1) return false;

    const portal = ctx.portal || 'student';
    const act = getPortalActions(portal);
    const subjects = Array.isArray(ctx.subjects) ? ctx.subjects : [];
    const starsEarned = Number(ctx.starsEarned || 0);
    const starsAvailable = Math.max(starsEarned, Number(ctx.starsAvailable || 72));
    const bd = ctx.starsBreakdown || { fromLessons: 0, fromChallenges: 0, fromHomework: 0, fromBadges: 0 };
    const totalXp = Number(ctx.totalXp || 0);
    const level = Math.max(1, Number(ctx.level || 1));
    const streakDays = Number(ctx.streakDays || 0);
    const completedLessons = Number(ctx.completedLessons ?? subjects.reduce((a, s) => a + Number(s.completedLessonsCount || 0), 0));
    const totalLessons = Math.max(1, subjects.reduce((a, s) => a + Number(s.totalLessons || 4), 0));
    const badgesUnlocked = Number(ctx.badgesUnlocked || 0);
    const badgesTotal = Number(ctx.badgesTotal || 18);

    container.innerHTML = `
      <div class="max-w-5xl mx-auto space-y-6 myro-pop-in" data-primary-view="progress">
        <!-- Big Visual Stars Jar Hero -->
        <div class="rounded-3xl bg-gradient-to-br from-amber-50 via-yellow-50 to-teal-50 dark:from-amber-950/50 dark:via-surface-900 dark:to-teal-950/40 border-2 border-amber-300 dark:border-amber-800 p-6 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-3xl bg-white dark:bg-surface-900 border-2 border-amber-300 shadow-sm flex-shrink-0">
              ${getRichIllustrationSvg('trophy', 64)}
            </div>
            <div>
              <span class="px-3 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-black uppercase tracking-wider">Grade ${gradeNum} • Real Learning Progress</span>
              <h2 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white mt-1">${gradeNum <= 3 ? 'My Stars & What I Have Learned' : 'My Progress & Achievements'}</h2>
              <p class="text-xs sm:text-sm font-semibold text-surface-600 dark:text-surface-300 mt-0.5">Every single star and badge below comes from real lessons and challenges you finished!</p>
            </div>
          </div>
          <div class="flex items-center gap-3 flex-wrap">
            <div class="px-5 py-3.5 rounded-2xl bg-white dark:bg-surface-900 border-2 border-amber-300 text-center min-w-[130px]">
              <div class="text-2xl font-black text-amber-600 font-mono" data-authoritative-stars="1">★ ${starsEarned}</div>
              <div class="text-[11px] font-bold text-surface-500">of ${starsAvailable} Stars</div>
            </div>
            <div class="px-5 py-3.5 rounded-2xl bg-white dark:bg-surface-900 border-2 border-teal-200 text-center min-w-[120px]">
              <div class="text-2xl font-black text-teal-600 font-mono">${totalXp}</div>
              <div class="text-[11px] font-bold text-surface-500">XP • Level ${level}</div>
            </div>
          </div>
        </div>

        <!-- How I Earned My Stars (100% Transparent Breakdown) -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs text-center space-y-1">
            <div class="text-xs font-extrabold text-surface-500">From Lessons</div>
            <div class="text-2xl font-black text-teal-600 font-mono">★ ${Number(bd.fromLessons || 0)}</div>
            <div class="text-[11px] text-surface-500">${completedLessons} of ${totalLessons} finished</div>
          </div>
          <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs text-center space-y-1">
            <div class="text-xs font-extrabold text-surface-500">From Challenges</div>
            <div class="text-2xl font-black text-purple-600 font-mono">★ ${Number(bd.fromChallenges || 0)}</div>
            <div class="text-[11px] text-surface-500">Play &amp; Practice games</div>
          </div>
          <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs text-center space-y-1">
            <div class="text-xs font-extrabold text-surface-500">From Badges</div>
            <div class="text-2xl font-black text-amber-600 font-mono">★ ${Number(bd.fromBadges || 0)}</div>
            <div class="text-[11px] text-surface-500">${badgesUnlocked} of ${badgesTotal} badges</div>
          </div>
          <div class="p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs text-center space-y-1">
            <div class="text-xs font-extrabold text-surface-500">${portal === 'student' ? 'Homework & Streak' : 'Learning Streak'}</div>
            <div class="text-2xl font-black text-coral-600 font-mono">${portal === 'student' ? `★ ${Number(bd.fromHomework || 0)}` : `${streakDays}d`}</div>
            <div class="text-[11px] text-surface-500">${streakDays} day${streakDays === 1 ? '' : 's'} active</div>
          </div>
        </div>

        <!-- Subject-by-Subject Things I've Learned -->
        <div class="rounded-3xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 p-5 sm:p-6 shadow-card space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-black text-surface-900 dark:text-white">${gradeNum <= 3 ? "Things I've Learned in Each World" : "How I'm Doing in Each Subject"}</h3>
            <button type="button" onclick="${act.goBadges}" class="text-xs font-extrabold text-purple-700 dark:text-purple-300 hover:underline">See My Badges →</button>
          </div>
          <div class="space-y-3">
            ${subjects.map(sub => {
              const pal = getWorldCardPalette(sub.id, sub.name);
              const primarySessionsMap = (bd && bd.bySubject) || {};
              const primaryStarsMap = (bd && bd.starsBySubject) || {};
              const subKeyLower = String(sub.id || '').toLowerCase();
              const subNameLower = String(sub.name || '').toLowerCase();
              let extraAdvDone = Number(primarySessionsMap[subKeyLower] || 0);
              let extraAdvStars = Number(primaryStarsMap[subKeyLower] || 0);
              if (!extraAdvDone) {
                for (const [k, cnt] of Object.entries(primarySessionsMap)) {
                  const kl = k.toLowerCase();
                  if ((subNameLower.includes('math') && kl.includes('math'))
                    || (subNameLower.includes('english') && kl.includes('english'))
                    || (subNameLower.includes('kiswahili') && kl.includes('kiswahili'))
                    || ((subNameLower.includes('env') || subNameLower.includes('science')) && (kl.includes('env') || kl.includes('science')))
                    || (subNameLower.includes('agri') && kl.includes('agri'))
                    || (subNameLower.includes('social') && kl.includes('social'))
                    || (subNameLower.includes('creative') && kl.includes('creative'))
                    || (subNameLower.includes('relig') && kl.includes('relig'))) {
                    extraAdvDone += Number(cnt || 0);
                    extraAdvStars += Number(primaryStarsMap[k] || 0);
                  }
                }
              }
              const done = Number(sub.completedLessonsCount || 0) + extraAdvDone;
              const tot = Math.max(done, Math.max(1, Number(sub.totalLessons || 4)));
              const worldStars = (Number(sub.completedLessonsCount || 0) * 3) + extraAdvStars;
              const pct = Math.min(100, Math.round((done / tot) * 100));
              return `
                <div class="p-3.5 rounded-2xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="flex items-center gap-3 min-w-0 flex-1">
                    ${subjectEmblem(sub, 38)}
                    <div class="min-w-0 flex-1 space-y-1">
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-sm font-extrabold text-surface-900 dark:text-white truncate">${esc(sub.name)}</span>
                        <span class="text-xs font-black text-amber-700 dark:text-amber-300">★ ${worldStars} &bull; ${done}/${tot}</span>
                      </div>
                      <div class="w-full h-2.5 rounded-full bg-surface-200 dark:bg-surface-800 overflow-hidden">
                        <div class="h-full rounded-full ${pal.bar} transition-all duration-500" style="width:${pct}%"></div>
                      </div>
                    </div>
                  </div>
                  <button type="button" onclick="${act.quickPlayWorld(sub.id)}" class="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold flex-shrink-0 transition">
                    ${done > 0 ? 'Keep Going →' : 'Start →'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
    return true;
  }

  // ---------------------------------------------------------------------------
  // 7. CHILD-FRIENDLY SUBJECT DETAIL & BADGES VIEW ADAPTERS (ZERO ADULT JARGON!)
  // ---------------------------------------------------------------------------
  function adaptSubjectDetailForPrimary(grade, subObj) {
    const gNum = getGradeNum(grade);
    const detailView = document.getElementById('view-subject-detail');
    if (!detailView) return;

    const specEl = document.getElementById('detail-subject-spec');
    const teacherEl = document.getElementById('detail-subject-teacher');
    const quizBtn = document.getElementById('detail-subject-quiz-btn');
    const tabStrands = document.getElementById('btn-tab-sub-strands');
    const tabNotes = document.getElementById('btn-tab-sub-notes');
    const tabExamples = document.getElementById('btn-tab-sub-examples');
    const tabMistakes = document.getElementById('btn-tab-sub-mistakes');
    const progLabel = document.getElementById('detail-subject-progress-label');

    if (gNum > 5) {
      // Preserve Scholar wording untouched
      if (tabStrands) tabStrands.textContent = 'Curriculum Strands & Outcomes';
      if (tabNotes) tabNotes.textContent = 'Lesson Notes & Concepts';
      if (tabExamples) tabExamples.textContent = 'Worked Examples';
      if (tabMistakes) tabMistakes.textContent = 'Common Mistakes & Examiner Tips';
      return;
    }

    const done = Number(subObj?.completedLessonsCount || 0);
    const tot = Math.max(1, Number(subObj?.totalLessons || 4));
    if (specEl) specEl.textContent = `GRADE ${gNum}`;
    if (teacherEl) {
      const perf = subObj?.assessmentPerformancePct;
      teacherEl.textContent = gNum <= 3
        ? `Things I've Learned: ${done} of ${tot} adventures${perf !== null && perf !== undefined ? ` • How I Did: ${perf}%` : ''}`
        : `What I've Learned: ${done} of ${tot} lessons${perf !== null && perf !== undefined ? ` • Practice Score: ${perf}%` : ''}`;
    }
    if (progLabel) {
      progLabel.textContent = gNum <= 3 ? `${done} of ${tot} Adventures Finished ★` : `${done} of ${tot} Lessons Completed`;
    }
    if (quizBtn) {
      const sp = quizBtn.querySelector('span');
      if (sp) sp.textContent = gNum <= 2 ? 'Fun Challenge ★' : (gNum === 3 ? 'Try a Puzzle' : 'Practice Challenge');
    }
    if (tabStrands) tabStrands.textContent = gNum <= 2 ? 'My Adventures' : (gNum === 3 ? 'Topics & Adventures' : 'Lessons & Topics');
    if (tabNotes) tabNotes.textContent = gNum <= 2 ? 'What We Learn' : 'Study Notes';
    if (tabExamples) tabExamples.textContent = gNum <= 2 ? 'Fun Examples' : 'Step-by-Step Examples';
    if (tabMistakes) tabMistakes.textContent = gNum <= 2 ? 'Helpful Tips' : 'Helpful Tips & Tricks';
  }

  function adaptBadgesViewForPrimary(grade, badgesData, portal) {
    const gNum = getGradeNum(grade);
    const total = Array.isArray(badgesData) ? badgesData.length : 18;

    if (portal === 'student') {
      const totalEl = document.getElementById('stat-unlocked-total');
      if (totalEl) totalEl.textContent = `/ ${total} Badges`;
      const subjSelect = document.getElementById('badges-subject-select');
      if (subjSelect && gNum <= 5) {
        subjSelect.innerHTML = gNum <= 3
          ? `<option value="all">All Learning Worlds</option><option value="maths">Mathematical Activities</option><option value="english">English</option><option value="languages">Kiswahili</option><option value="science">Environmental Activities</option><option value="creative">Creative Activities</option><option value="religious">Religious Education</option><option value="general">Stars &amp; Challenges</option>`
          : `<option value="all">All Grade ${gNum} Subjects</option><option value="maths">Mathematics</option><option value="english">English</option><option value="languages">Kiswahili</option><option value="science">Science &amp; Technology</option><option value="practical">Agriculture &amp; Nutrition</option><option value="humanities">Social Studies</option><option value="creative">Creative Arts</option><option value="religious">Religious Education</option><option value="general">Challenges &amp; Milestones</option>`;
      }
      const nextTitle = document.getElementById('stat-next-title');
      if (nextTitle && gNum <= 5 && /KPSEA/i.test(nextTitle.textContent || '')) {
        nextTitle.textContent = gNum <= 3 ? 'First Adventure Star' : 'First Milestone';
      }
    } else if (portal === 'independent') {
      const view = document.getElementById('view-achievements');
      if (view && gNum <= 5) {
        const h2 = view.querySelector('h2');
        const p = h2 ? h2.nextElementSibling : null;
        if (h2) h2.textContent = gNum <= 3 ? 'My Stars & Badges' : `Grade ${gNum} Badges & Achievements`;
        if (p) p.textContent = gNum <= 3
          ? `Collect ${total} fun Kenyan learning badges as you finish adventures and challenges!`
          : `Earn ${total} Grade ${gNum} badges through real lessons, practice sessions, and high scores.`;
        const bfAll = document.getElementById('bf-all');
        if (bfAll) bfAll.textContent = `All (${total})`;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // GRADE-SPECIFIC VISUAL FLASHCARD RENDERER (Grades 1–5)
  // ---------------------------------------------------------------------------
  function renderVisualFlashcardFace(card, side, grade) {
    const gNum = getGradeNum(grade);
    const visualKind = card?.visualKind || card?.visualKey || null;
    const visualCount = Number(card?.visualCount || 0);

    let artHtml = '';
    if (gNum <= 3 && visualKind) {
      if (visualCount > 0 && visualCount <= 10) {
        const iconSize = gNum === 1 ? 46 : 38;
        artHtml = `<div class="flex flex-wrap items-center justify-center gap-2 p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">${Array.from({ length: visualCount }, () => getRichIllustrationSvg(visualKind, iconSize)).join('')}</div>`;
      } else {
        artHtml = `<div class="flex items-center justify-center py-1">${getRichIllustrationSvg(visualKind, gNum === 1 ? 82 : 64)}</div>`;
      }
    }

    if (side === 'front') {
      if (gNum === 1) {
        return `
          <div class="flex flex-col items-center justify-center text-center gap-3 py-2">
            <div class="flex items-center gap-2">
              <span class="px-3 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 text-xs font-black uppercase tracking-wider">${esc(card.subject || 'Grade 1')}</span>
            </div>
            ${artHtml}
            <h3 class="text-xl sm:text-2xl font-black text-surface-900 dark:text-white leading-snug max-w-md">${esc(card.front || card.question || '')}</h3>
            <span class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">Tap card to flip!</span>
          </div>
        `;
      }
      if (gNum === 2) {
        return `
          <div class="flex flex-col items-center justify-center text-center gap-3 py-2">
            <div class="flex items-center gap-2">
              <span class="px-3 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200 text-[11px] font-extrabold uppercase tracking-wider">${esc(card.subject || 'Grade 2')} • Picture &amp; Word Card</span>
            </div>
            ${artHtml}
            <h3 class="text-lg sm:text-xl font-black text-surface-900 dark:text-white leading-snug max-w-lg">${esc(card.front || card.question || '')}</h3>
            ${card.hint ? `<p class="text-xs font-semibold text-surface-500">Clue: ${esc(card.hint)}</p>` : ''}
          </div>
        `;
      }
      if (gNum === 3) {
        return `
          <div class="flex flex-col items-center justify-center text-center gap-3 py-2">
            <div class="flex items-center gap-2">
              <span class="px-3 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 text-[11px] font-extrabold uppercase tracking-wider">${esc(card.subject || 'Grade 3')}${card.topic ? ' • ' + esc(card.topic) : ''}</span>
            </div>
            ${artHtml}
            <h3 class="text-lg font-extrabold text-surface-900 dark:text-white leading-relaxed max-w-lg">${esc(card.front || card.question || '')}</h3>
          </div>
        `;
      }
      return `
        <div class="space-y-3 py-2">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 text-[11px] font-bold uppercase tracking-wider">${esc(card.subject || 'Grade ' + gNum)}</span>
            ${card.topic ? `<span class="text-[11px] font-semibold text-surface-500">${esc(card.topic)}</span>` : ''}
          </div>
          <h3 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white leading-relaxed pt-2">${esc(card.front || card.question || '')}</h3>
          ${card.hint ? `<p class="text-xs text-surface-500 pt-1"><strong>Think about:</strong> ${esc(card.hint)}</p>` : ''}
        </div>
      `;
    }

    // BACK FACE
    if (gNum === 1) {
      return `
        <div class="flex flex-col items-center justify-center text-center gap-3 py-2">
          <div class="flex items-center gap-2">
            <span class="px-3 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-black uppercase tracking-wider">★ Answer</span>
          </div>
          ${artHtml}
          <div class="text-2xl sm:text-3xl font-black text-emerald-800 dark:text-emerald-200">${esc(card.back || card.answer || '')}</div>
          ${card.example ? `<p class="text-sm font-bold text-teal-800 dark:text-teal-200">${esc(card.example)}</p>` : ''}
        </div>
      `;
    }
    return `
      <div class="flex flex-col items-center justify-center text-center gap-3 py-2">
        <div class="flex items-center gap-2">
          <span class="px-3 py-0.5 rounded-full bg-teal-600 text-white text-[11px] font-extrabold uppercase tracking-wider">${gNum <= 3 ? 'Answer &amp; Why' : 'Answer &amp; Explanation'}</span>
        </div>
        <div class="${gNum <= 2 ? 'text-xl font-black' : 'text-base sm:text-lg font-extrabold'} text-surface-900 dark:text-white leading-relaxed max-w-lg">${esc(card.back || card.answer || '')}</div>
        ${card.example ? `<div class="px-4 py-2 rounded-xl bg-white/80 dark:bg-surface-900/80 border border-teal-200 dark:border-teal-800 text-xs sm:text-sm font-semibold text-teal-900 dark:text-teal-200">${esc(card.example)}</div>` : ''}
      </div>
    `;
  }

  // ---------------------------------------------------------------------------
  // VISUAL COMPARISON / OBJECT SCENE RENDERER FOR GRADE 1–3 QUIZZES & REVISION
  // ---------------------------------------------------------------------------
  function renderVisualQuestionScene(q, grade) {
    if (!q) return '';
    const gNum = getGradeNum(grade);
    const vc = q.visualCue;
    if (vc && typeof vc === 'object') {
      if (vc.type === 'compare-groups') {
        const leftCount = Math.min(20, Number(vc.leftCount || 5));
        const rightCount = Math.min(20, Number(vc.rightCount || 3));
        const kind = vc.item || 'mango';
        const iconSz = Math.max(leftCount, rightCount) > 10 ? 22 : 30;
        return `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-teal-50/70 to-sky-50 dark:from-amber-950/30 dark:to-teal-950/30 border-2 border-teal-200 dark:border-teal-800 myro-pop-in">
            <div class="p-3.5 rounded-2xl bg-white dark:bg-surface-900 border-2 border-teal-300 dark:border-teal-700 text-center space-y-2">
              <div class="text-xs font-black uppercase tracking-wider text-teal-800 dark:text-teal-200">${esc(vc.leftLabel || 'Basket A')} (${leftCount})</div>
              <div class="flex flex-wrap items-center justify-center gap-1 min-h-[56px]">
                ${Array.from({ length: leftCount }, () => getRichIllustrationSvg(kind, iconSz)).join('')}
              </div>
            </div>
            <div class="p-3.5 rounded-2xl bg-white dark:bg-surface-900 border-2 border-amber-300 dark:border-amber-700 text-center space-y-2">
              <div class="text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-200">${esc(vc.rightLabel || 'Basket B')} (${rightCount})</div>
              <div class="flex flex-wrap items-center justify-center gap-1 min-h-[56px]">
                ${Array.from({ length: rightCount }, () => getRichIllustrationSvg(kind, iconSz)).join('')}
              </div>
            </div>
          </div>
        `;
      }
      if (vc.type === 'count-objects') {
        const cnt = Math.min(20, Number(vc.count || 5));
        const kind = vc.item || 'apple';
        return `
          <div class="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border-2 border-emerald-200 dark:border-emerald-800 text-center space-y-2 myro-pop-in">
            ${vc.caption ? `<div class="text-xs font-extrabold text-emerald-800 dark:text-emerald-200">${esc(vc.caption)}</div>` : ''}
            <div class="flex flex-wrap items-center justify-center gap-2">
              ${Array.from({ length: cnt }, () => getRichIllustrationSvg(kind, cnt > 10 ? 30 : 40)).join('')}
            </div>
          </div>
        `;
      }
      if (vc.type === 'pattern-row' && Array.isArray(vc.items)) {
        return `
          <div class="p-4 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border-2 border-purple-200 dark:border-purple-800 flex flex-wrap items-center justify-center gap-2.5 myro-pop-in">
            ${vc.items.map(it => it === '?' ? `<div class="w-12 h-12 rounded-2xl border-2 border-dashed border-purple-500 bg-white dark:bg-surface-900 flex items-center justify-center text-xl font-black text-purple-600">?</div>` : `<div class="p-1.5 rounded-xl bg-white dark:bg-surface-900 border border-purple-200">${getRichIllustrationSvg(it, 38)}</div>`).join('')}
          </div>
        `;
      }
      if (vc.type === 'single-picture' && vc.item) {
        return `
          <div class="p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border-2 border-sky-200 dark:border-sky-800 flex flex-col items-center justify-center gap-2 myro-pop-in">
            ${getRichIllustrationSvg(vc.item, 72)}
            ${vc.caption ? `<div class="text-xs font-extrabold text-sky-900 dark:text-sky-200">${esc(vc.caption)}</div>` : ''}
          </div>
        `;
      }
    }

    if (gNum <= 2) {
      const prompt = String(q.prompt || '');
      const cmp = prompt.match(/\b(\d{1,2})\b[^0-9]{1,35}\b(bigger|greater|larger|more|smaller|less|fewer)\b[^0-9]{1,25}\b(\d{1,2})\b/i);
      if (cmp) {
        const a = Math.min(20, Number(cmp[1]));
        const b = Math.min(20, Number(cmp[3]));
        if (a > 0 && b > 0) {
          return renderVisualQuestionScene({
            visualCue: { type: 'compare-groups', leftCount: a, rightCount: b, leftLabel: `Group A (${a})`, rightLabel: `Group B (${b})`, item: 'mango' }
          }, grade);
        }
      }
      const lower = prompt.toLowerCase();
      if (lower.includes('triangle')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'triangle', caption: 'Look closely at the shape' } }, grade);
      if (lower.includes('circle')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'circle', caption: 'Look closely at the shape' } }, grade);
      if (lower.includes('square')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'square', caption: 'Look closely at the shape' } }, grade);
      if (lower.includes('rectangle')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'rectangle', caption: 'Look closely at the shape' } }, grade);
      if (lower.includes('sun')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'sun' } }, grade);
      if (lower.includes('rain') || lower.includes('water')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'rain' } }, grade);
      if (lower.includes('lion')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'lion' } }, grade);
      if (lower.includes('elephant')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'elephant' } }, grade);
      if (lower.includes('giraffe')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'giraffe' } }, grade);
      if (lower.includes('bird')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'bird' } }, grade);
      if (lower.includes('fish')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'fish' } }, grade);
      if (lower.includes('goat')) return renderVisualQuestionScene({ visualCue: { type: 'single-picture', item: 'goat' } }, grade);
    }

    if (global.MyroChildrenUI && typeof global.MyroChildrenUI.buildQuizVisualCueHtml === 'function') {
      return global.MyroChildrenUI.buildQuizVisualCueHtml(q, { gradeNumber: gNum });
    }
    return '';
  }

  // ---------------------------------------------------------------------------
  // GRADE-ADAPTED REVISION CENTRE HEADER & TABS (Grades 1–5)
  // ---------------------------------------------------------------------------
  function adaptRevisionCentreForGrade(grade, portal) {
    const gNum = getGradeNum(grade);
    const revView = document.getElementById('view-revision');
    if (!revView) return;

    const h2 = revView.querySelector('h2');
    const subP = h2 ? h2.nextElementSibling : null;

    if (gNum > 5) {
      if (h2) h2.textContent = 'Revision Centre';
      revView.querySelectorAll('.rev-mode-btn, #revision-subtabs button').forEach(b => b.classList.remove('hidden'));
      return;
    }

    if (portal === 'student') {
      const tabDaily = document.getElementById('rev-tab-daily');
      const tabQuiz = document.getElementById('rev-tab-quiz');
      const tabFc = document.getElementById('rev-tab-flashcards');
      const tabAr = document.getElementById('rev-tab-active-recall');
      const tabWeak = document.getElementById('rev-tab-weak');
      const tabExam = document.getElementById('rev-tab-exam');

      const setTab = (el, label, visible) => {
        if (!el) return;
        const sp = el.querySelector('span');
        if (sp && label) sp.textContent = label;
        el.classList.toggle('hidden', !visible);
      };

      if (gNum <= 2) {
        if (h2) h2.textContent = `Play & Practice (Grade ${gNum})`;
        if (subP) subP.textContent = gNum === 1 ? 'Learn something new, practise again, try a fun challenge, or tap Picture Cards!' : 'Play learning games, practise what you learned, and flip Picture & Word Cards!';
        setTab(tabDaily, 'Try a Challenge', true);
        setTab(tabQuiz, 'Practise Again', true);
        setTab(tabFc, gNum === 1 ? 'Picture Cards' : 'Picture & Word Cards', true);
        setTab(tabAr, 'Active Recall', false);
        setTab(tabWeak, 'Fix Tricky Ones', true);
        setTab(tabExam, 'Exam Practice', false);
      } else if (gNum === 3) {
        if (h2) h2.textContent = 'Play & Practice (Grade 3)';
        if (subP) subP.textContent = 'Learn new adventures, practise studied topics, try challenges, and flip Picture & Word Cards!';
        setTab(tabDaily, 'Try a Challenge', true);
        setTab(tabQuiz, 'Practise Again', true);
        setTab(tabFc, 'Picture & Word Cards', true);
        setTab(tabAr, 'Test What I Know', true);
        setTab(tabWeak, 'Review Mistakes', true);
        setTab(tabExam, 'Exam Practice', false);
      } else if (gNum === 4) {
        if (h2) h2.textContent = 'Play & Practice (Grade 4)';
        if (subP) subP.textContent = 'Practise studied topics, test what you know, flip 24 flashcards, and review mistakes.';
        setTab(tabDaily, 'Test What I Know', true);
        setTab(tabQuiz, 'Topic Practice', true);
        setTab(tabFc, 'Flashcards', true);
        setTab(tabAr, 'Quick Recall', true);
        setTab(tabWeak, 'Mistake Review', true);
        setTab(tabExam, 'Exam Practice', false);
      } else {
        if (h2) h2.textContent = 'Play & Practice (Grade 5)';
        if (subP) subP.textContent = 'Structured Grade 5 practice, 24 flashcards, quick recall, mistake review, and timed challenges.';
        setTab(tabDaily, 'Daily Challenge', true);
        setTab(tabQuiz, 'Topic Practice', true);
        setTab(tabFc, 'Flashcards', true);
        setTab(tabAr, 'Quick Recall', true);
        setTab(tabWeak, 'Mistake Review', true);
        setTab(tabExam, 'Timed Practice', true);
      }
    } else if (portal === 'independent') {
      const rDaily = document.getElementById('rtab-daily');
      const rPractice = document.getElementById('rtab-practice');
      const rFc = document.getElementById('rtab-flashcards');
      const rAr = document.getElementById('rtab-active-recall');
      const rMistakes = document.getElementById('rtab-mistakes');
      const rExam = document.getElementById('rtab-exam');

      const setBtn = (el, label, visible) => {
        if (!el) return;
        if (label) el.textContent = label;
        el.classList.toggle('hidden', !visible);
      };

      if (gNum <= 2) {
        if (h2) h2.textContent = `Play & Practice (Grade ${gNum})`;
        if (subP) subP.textContent = 'Learn something new, practise again, try a challenge, or flip Picture Cards!';
        setBtn(rDaily, 'Try a Challenge', true);
        setBtn(rPractice, 'Practise Again', true);
        setBtn(rFc, gNum === 1 ? 'Picture Cards' : 'Picture & Word Cards', true);
        setBtn(rAr, 'Active Recall', false);
        setBtn(rMistakes, 'Fix Tricky Ones', true);
        setBtn(rExam, 'Exam Practice', false);
      } else if (gNum === 3) {
        if (h2) h2.textContent = 'Play & Practice (Grade 3)';
        if (subP) subP.textContent = 'Practise studied topics, try challenges, and flip Picture & Word Cards!';
        setBtn(rDaily, 'Try a Challenge', true);
        setBtn(rPractice, 'Practise Again', true);
        setBtn(rFc, 'Picture & Word Cards', true);
        setBtn(rAr, 'Test What I Know', true);
        setBtn(rMistakes, 'Review Mistakes', true);
        setBtn(rExam, 'Exam Practice', false);
      } else if (gNum === 4) {
        if (h2) h2.textContent = 'Play & Practice (Grade 4)';
        if (subP) subP.textContent = 'Practise studied topics, test what you know, flip 24 flashcards, and review mistakes.';
        setBtn(rDaily, 'Test What I Know', true);
        setBtn(rPractice, 'Topic Practice', true);
        setBtn(rFc, 'Flashcards', true);
        setBtn(rAr, 'Quick Recall', true);
        setBtn(rMistakes, 'Mistake Review', true);
        setBtn(rExam, 'Exam Practice', false);
      } else {
        if (h2) h2.textContent = 'Play & Practice (Grade 5)';
        if (subP) subP.textContent = 'Grade 5 practice, 24 flashcards, quick recall, mistake review, and timed challenges.';
        setBtn(rDaily, 'Daily Challenge', true);
        setBtn(rPractice, 'Topic Practice', true);
        setBtn(rFc, 'Flashcards', true);
        setBtn(rAr, 'Quick Recall', true);
        setBtn(rMistakes, 'Mistake Review', true);
        setBtn(rExam, 'Timed Practice', true);
      }
    }
  }

  global.MyroPrimaryUX = {
    getGradeNum,
    getRichIllustrationSvg,
    getWorldCardPalette,
    renderPrimaryDashboard,
    renderPrimaryAdventuresView,
    setAdventureFilter,
    renderPrimaryExploreWorlds,
    renderPrimaryLearningAreas: renderPrimaryExploreWorlds,
    renderPrimaryPlayAndPracticeHub,
    renderPrimaryDailyGoalsView,
    renderPrimaryProgressView,
    adaptSubjectDetailForPrimary,
    adaptBadgesViewForPrimary,
    renderVisualFlashcardFace,
    renderVisualQuestionScene,
    adaptRevisionCentreForGrade
  };
})(typeof window !== 'undefined' ? window : globalThis);

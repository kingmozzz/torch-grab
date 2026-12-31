// =============================================================================
// TORCH GRAB — INTERACTIVE CHILDREN'S LEARNING & ADVENTURE UI
// Shared across Student Portal (/app) & Independent Learner Portal (/independent)
// Powers:
//   - Grade-Adaptive Language & Visual Mode (Grades 1–2 Explorer, 3–5 Adventurer, 6–10 Scholar)
//   - Crisp Inline SVG Characters & Educational Illustrations (Zero external asset breakage)
//   - 8 Real Interactive Activity Formats (Mouse + Drag-and-Drop + Touch Tap-to-Place):
//     visual-counter, drag-drop-sort, picture-match, word-builder,
//     number-sequence, order-steps, story-quest, fraction-lab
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

  function getGradeNumber(grade) {
    const m = String(grade || '').match(/\b(12|11|10|[1-9])\b/);
    return m ? Number(m[1]) : 8;
  }

  function buildClientExperienceProfile(grade, serverProfile) {
    if (serverProfile && serverProfile.developmentalTier && serverProfile.gradeVariant) return serverProfile;
    const gNum = getGradeNumber(grade);
    if (gNum === 1) {
      return {
        grade: 'Grade 1',
        gradeNumber: 1,
        developmentalTier: 1,
        stage: 'Lower Primary',
        ageBand: 'early',
        experienceMode: 'explorer',
        gradeVariant: 'grade-1',
        isYoungLearner: true,
        useCompanionMascot: true,
        themeTitle: 'Discover & Play',
        companionName: 'Mia',
        companionRole: 'Discovery Buddy',
        nav: {
          hub: 'My Learning',
          learningPath: 'My Adventures',
          adventures: 'My Adventures',
          subjects: 'Explore Worlds',
          assignments: 'My Homework',
          quizzes: 'Fun Games',
          revision: 'Play & Practice',
          progress: 'My Stars',
          leaderboards: 'Class Friends',
          badges: 'My Badges & Stars'
        },
        cta: {
          startLearning: 'Start Playing',
          continueLearning: 'Keep Playing',
          startRevision: 'Play & Practice',
          startChallenge: "Let's Play!",
          homeworkEmpty: 'All done! No homework right now.',
          homeworkHeader: 'My Homework',
          homeworkSubtitle: 'Fun picture tasks from your teacher!',
          homeworkPendingLabel: 'Homework to Play',
          homeworkNewLabel: 'New Task',
          homeworkDoneLabel: 'All Done ★',
          homeworkStartBtn: "Let's Play",
          quizHeader: 'Fun Learning Games',
          quizSubtitle: 'Count, match shapes, spot letters and earn golden stars!'
        }
      };
    }
    if (gNum === 2) {
      return {
        grade: 'Grade 2',
        gradeNumber: 2,
        developmentalTier: 2,
        stage: 'Lower Primary',
        ageBand: 'early',
        experienceMode: 'explorer',
        gradeVariant: 'grade-2',
        isYoungLearner: true,
        useCompanionMascot: true,
        themeTitle: 'Explore & Build',
        companionName: 'Kobe',
        companionRole: 'Builder Guide',
        nav: {
          hub: 'My Learning',
          learningPath: 'My Adventures',
          adventures: 'My Adventures',
          subjects: 'Explore Worlds',
          assignments: 'My Homework',
          quizzes: 'Fun Challenges',
          revision: 'Play & Practice',
          progress: 'My Stars',
          leaderboards: 'Class Friends',
          badges: 'My Badges'
        },
        cta: {
          startLearning: 'Explore & Build',
          continueLearning: 'Continue Building',
          startRevision: 'Play & Practice',
          startChallenge: 'Try Challenge',
          homeworkEmpty: 'Great work! No pending homework right now.',
          homeworkHeader: 'My Homework',
          homeworkSubtitle: 'Interactive building, matching and reading tasks from your teacher.',
          homeworkPendingLabel: 'Homework to Do',
          homeworkNewLabel: 'New Homework',
          homeworkDoneLabel: 'Finished ★',
          homeworkStartBtn: 'Start Task',
          quizHeader: 'Builder Challenges',
          quizSubtitle: 'Match words, build numbers, read short stories and collect stars!'
        }
      };
    }
    if (gNum === 3) {
      return {
        grade: 'Grade 3',
        gradeNumber: 3,
        developmentalTier: 3,
        stage: 'Lower Primary',
        ageBand: 'middle',
        experienceMode: 'adventurer',
        gradeVariant: 'grade-3',
        isYoungLearner: true,
        useCompanionMascot: true,
        themeTitle: 'Play, Discover & Think',
        companionName: 'Zuri',
        companionRole: 'Discovery Guide',
        nav: {
          hub: 'My Learning',
          learningPath: 'My Adventures',
          adventures: 'My Adventures',
          subjects: 'Explore Worlds',
          assignments: 'My Homework',
          quizzes: 'Topic Challenges',
          revision: 'Play & Practice',
          progress: 'My Stars & Goals',
          leaderboards: 'Class Friends',
          badges: 'My Badges'
        },
        cta: {
          startLearning: 'Start Discovery',
          continueLearning: 'Continue Learning',
          startRevision: 'Start Daily Review',
          startChallenge: 'Solve Challenge',
          homeworkEmpty: 'You are up to date! No pending homework right now.',
          homeworkHeader: 'My Homework',
          homeworkSubtitle: 'Complete puzzles, reading tasks and subject practice set by your teacher.',
          homeworkPendingLabel: 'Homework To Complete',
          homeworkNewLabel: 'New Homework',
          homeworkDoneLabel: 'Completed',
          homeworkStartBtn: 'Open Homework',
          quizHeader: 'Discovery Challenges',
          quizSubtitle: 'Solve puzzles, short reading adventures and multi-step maths challenges.'
        }
      };
    }
    if (gNum === 4) {
      return {
        grade: 'Grade 4',
        gradeNumber: 4,
        developmentalTier: 4,
        stage: 'Upper Primary',
        ageBand: 'upper-primary',
        experienceMode: 'adventurer',
        gradeVariant: 'grade-4',
        isYoungLearner: true,
        useCompanionMascot: false,
        themeTitle: 'Challenge & Create',
        companionName: 'Amani',
        companionRole: null,
        nav: {
          hub: 'My Learning',
          learningPath: 'My Adventures',
          adventures: 'My Adventures',
          subjects: 'Explore Subjects',
          assignments: 'My Homework',
          quizzes: 'Subject Quizzes',
          revision: 'Play & Practice',
          progress: 'My Progress',
          leaderboards: 'Class Standings',
          badges: 'My Achievements'
        },
        cta: {
          startLearning: 'Start Lesson',
          continueLearning: 'Continue Lesson',
          startRevision: 'Start Revision',
          startChallenge: 'Start Quiz',
          homeworkEmpty: 'No pending homework right now. Explore a subject topic or Daily Review.',
          homeworkHeader: 'My Homework',
          homeworkSubtitle: 'Structured Upper Primary assignments and practical tasks from your teacher.',
          homeworkPendingLabel: 'Homework Due',
          homeworkNewLabel: 'Assigned',
          homeworkDoneLabel: 'Completed',
          homeworkStartBtn: 'Start Homework',
          quizHeader: 'Upper Primary Challenges',
          quizSubtitle: 'Practise applied maths, comprehension, science investigations and CBC topics.'
        }
      };
    }
    if (gNum === 5) {
      return {
        grade: 'Grade 5',
        gradeNumber: 5,
        developmentalTier: 5,
        stage: 'Upper Primary',
        ageBand: 'upper-primary-senior',
        experienceMode: 'adventurer',
        gradeVariant: 'grade-5',
        isYoungLearner: true,
        useCompanionMascot: false,
        themeTitle: 'Think & Achieve',
        companionName: 'Baraka',
        companionRole: null,
        nav: {
          hub: 'My Learning',
          learningPath: 'My Missions',
          adventures: 'My Missions',
          subjects: 'Explore Learning Areas',
          assignments: 'My Homework',
          quizzes: 'Subject Practice',
          revision: 'Play & Practice',
          progress: 'My Progress',
          leaderboards: 'Class Standings',
          badges: 'Achievements'
        },
        cta: {
          startLearning: 'Begin Lesson',
          continueLearning: 'Continue Study',
          startRevision: 'Open Revision Centre',
          startChallenge: 'Start Practice',
          homeworkEmpty: 'All assigned homework is complete. Use Revision Centre to practise independently.',
          homeworkHeader: 'My Homework',
          homeworkSubtitle: 'Structured multi-step assignments, written tasks and teacher feedback.',
          homeworkPendingLabel: 'Pending Homework',
          homeworkNewLabel: 'Assigned',
          homeworkDoneLabel: 'Submitted / Marked',
          homeworkStartBtn: 'Open Homework',
          quizHeader: 'Subject Practice & Assessments',
          quizSubtitle: 'Multi-step problem-solving, comprehension and KICD Grade 5 assessments.'
        }
      };
    }
    return {
      grade: `Grade ${gNum}`,
      gradeNumber: gNum,
      developmentalTier: 6,
      stage: gNum === 6 ? 'Upper Primary' : (gNum <= 9 ? 'Junior School' : 'Senior School'),
      ageBand: 'mature',
      experienceMode: 'scholar',
      gradeVariant: 'scholar',
      isYoungLearner: false,
      useCompanionMascot: false,
      themeTitle: 'Structured CBC Mastery',
      companionName: null,
      companionRole: null,
      nav: {
        hub: 'Learner Hub',
        learningPath: 'My Learning',
        subjects: 'Learning Areas',
        assignments: 'Assignments',
        quizzes: 'Quizzes',
        revision: 'Revision Centre',
        progress: 'My Progress',
        leaderboards: 'Leaderboards',
        badges: 'Badges'
      },
      cta: {
        startLearning: 'Start Learning',
        continueLearning: 'Continue Learning',
        startRevision: 'Start Revision (+20 XP)',
        startChallenge: 'Launch Quiz',
        homeworkEmpty: 'No pending assignments.',
        homeworkHeader: 'Assignments & Homework Tasks',
        homeworkSubtitle: 'Teacher assigned coursework • Complete tasks to earn XP and grade mastery',
        homeworkPendingLabel: 'To Do',
        homeworkNewLabel: 'Assigned',
        homeworkDoneLabel: 'Completed',
        homeworkStartBtn: 'Open Assignment',
        quizHeader: 'Quizzes & Timed Assessments',
        quizSubtitle: 'Server-Enforced CBE Tests & Timed Challenges'
      }
    };
  }

  // ---------------------------------------------------------------------------
  // CRISP INLINE SVG ILLUSTRATIONS (Characters + Interactive Items)
  // ---------------------------------------------------------------------------
  function getCompanionSvg(name, size) {
    const s = size || 58;
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getCompanionSvg === 'function') {
      const nameToGrade = { Mia: 1, Kobe: 2, Zuri: 3, Amani: 4, Baraka: 5 };
      const domGrade = (typeof document !== 'undefined' && document.body && document.body.dataset && Number(document.body.dataset.gradeNumber)) || null;
      const g = (domGrade >= 1 && domGrade <= 5) ? domGrade : (nameToGrade[name] || 1);
      return global.MyroIllustrations.getCompanionSvg(g, 'happy', s);
    }
    const palettes = {
      Mia: { bg: '#CCFBF1', ring: '#14B8A6', shirt: '#0D9488', hair: '#1E293B', skin: '#8D5524', accent: '#F59E0B' },
      Kobe: { bg: '#DBEAFE', ring: '#3B82F6', shirt: '#2563EB', hair: '#0F172A', skin: '#7C4A21', accent: '#10B981' },
      Zuri: { bg: '#EDE9FE', ring: '#8B5CF6', shirt: '#7C3AED', hair: '#1E1B4B', skin: '#8D5524', accent: '#F43F5E' },
      Amani: { bg: '#CFFAFE', ring: '#06B6D4', shirt: '#0891B2', hair: '#1E293B', skin: '#6F401C', accent: '#F59E0B' },
      Baraka: { bg: '#D1FAE5', ring: '#10B981', shirt: '#059669', hair: '#0F172A', skin: '#7C4A21', accent: '#3B82F6' }
    };
    const p = palettes[name] || palettes.Mia;
    return `
      <svg width="${s}" height="${s}" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" class="flex-shrink-0 drop-shadow-sm">
        <circle cx="40" cy="40" r="37" fill="${p.bg}" stroke="${p.ring}" stroke-width="3"/>
        <path d="M16 70C19 56 29 51 40 51C51 51 61 56 64 70" fill="${p.shirt}"/>
        <circle cx="40" cy="34" r="17" fill="${p.skin}"/>
        <path d="M23 31C23 20 31 15 40 15C49 15 57 20 57 31C53 25 47 23 40 23C33 23 27 25 23 31Z" fill="${p.hair}"/>
        <circle cx="34" cy="34" r="2.3" fill="#0F172A"/>
        <circle cx="46" cy="34" r="2.3" fill="#0F172A"/>
        <circle cx="34.8" cy="33.2" r="0.8" fill="#FFFFFF"/>
        <circle cx="46.8" cy="33.2" r="0.8" fill="#FFFFFF"/>
        <path d="M34 41C36.2 43.8 43.8 43.8 46 41" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="62" cy="18" r="7" fill="${p.accent}"/>
        <path d="M62 13.5L63.3 16.5L66.5 16.8L64.1 18.9L64.8 22L62 20.3L59.2 22L59.9 18.9L57.5 16.8L60.7 16.5L62 13.5Z" fill="#FFFFFF"/>
      </svg>
    `;
  }

  function ensureChildrenStyles() {
    if (typeof document === 'undefined' || document.getElementById('myro-children-ux-styles')) return;
    const style = document.createElement('style');
    style.id = 'myro-children-ux-styles';
    style.textContent = `
      @keyframes myroPopIn { 0% { opacity: 0; transform: scale(0.96) translateY(4px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
      .myro-pop-in { animation: myroPopIn 0.22s ease-out both; }
      body[data-grade-variant="grade-1"] .nav-btn { padding-top: 0.72rem; padding-bottom: 0.72rem; font-size: 0.92rem; font-weight: 700; border-radius: 1rem; }
      body[data-grade-variant="grade-2"] .nav-btn { padding-top: 0.65rem; padding-bottom: 0.65rem; font-size: 0.875rem; font-weight: 700; border-radius: 0.95rem; }
      body[data-grade-variant="grade-1"] .subject-dir-card { border-width: 2px; border-radius: 1.5rem; }
      body[data-grade-variant="grade-2"] .subject-dir-card { border-width: 2px; border-radius: 1.35rem; }
      body[data-grade-variant="grade-3"] .subject-dir-card { border-radius: 1.15rem; }
      button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, [tabindex]:focus-visible {
        outline: 3px solid #0D9488 !important;
        outline-offset: 2px !important;
      }
    `;
    document.head.appendChild(style);
  }

  function getItemIllustrationSvg(itemKind, size) {
    const s = size || 44;
    if (global.MyroIllustrations && typeof global.MyroIllustrations.getIllustrationSvg === 'function') {
      return global.MyroIllustrations.getIllustrationSvg(itemKind, s);
    }
    if (itemKind === 'apple') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><path d="M24 12C24 8 27 5 31 5" stroke="#15803D" stroke-width="3" stroke-linecap="round"/><ellipse cx="29" cy="9" rx="5" ry="2.8" transform="rotate(-22 29 9)" fill="#22C55E"/><path d="M24 14C17 11 10 17 11 26C12 35 18 42 24 40C30 42 36 35 37 26C38 17 31 11 24 14Z" fill="#EF4444"/><ellipse cx="18" cy="22" rx="2.5" ry="4.5" transform="rotate(-20 18 22)" fill="#FCA5A5" opacity="0.7"/></svg>`;
    }
    if (itemKind === 'mango') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><path d="M26 9C27 6 30 5 33 6" stroke="#15803D" stroke-width="3" stroke-linecap="round"/><path d="M25 11C16 12 11 21 13 30C15 39 24 42 31 38C38 33 37 19 32 13C30 11 27 11 25 11Z" fill="#F59E0B"/><path d="M26 12C31 14 35 20 34 27C32 21 28 16 23 14" fill="#F97316" opacity="0.75"/><ellipse cx="19" cy="22" rx="2.4" ry="4.5" transform="rotate(18 19 22)" fill="#FEF08A" opacity="0.75"/></svg>`;
    }
    if (itemKind === 'banana') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><path d="M12 34C18 39 32 36 37 22C39 17 38 12 36 10C34 15 31 24 22 28C17 30 13 31 12 34Z" fill="#FACC15" stroke="#CA8A04" stroke-width="2" stroke-linejoin="round"/><path d="M35 10L38 8" stroke="#713F12" stroke-width="3" stroke-linecap="round"/></svg>`;
    }
    if (itemKind === 'coin') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="19" fill="#F59E0B" stroke="#B45309" stroke-width="3"/><circle cx="24" cy="24" r="14" fill="#FCD34D" stroke="#D97706" stroke-width="1.5"/><text x="24" y="28" text-anchor="middle" font-size="11" font-weight="900" fill="#78350F" font-family="sans-serif">5/=</text></svg>`;
    }
    if (itemKind === 'book') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect x="10" y="9" width="28" height="31" rx="4" fill="#3B82F6" stroke="#1D4ED8" stroke-width="2.5"/><rect x="15" y="14" width="18" height="5" rx="2" fill="#DBEAFE"/><rect x="15" y="22" width="14" height="3" rx="1.5" fill="#93C5FD"/><path d="M14 9V40" stroke="#1E40AF" stroke-width="2.5"/></svg>`;
    }
    if (itemKind === 'pencil') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><path d="M11 37L15 26L31 10L38 17L22 33L11 37Z" fill="#FBBF24" stroke="#B45309" stroke-width="2.2" stroke-linejoin="round"/><path d="M29 12L36 19" stroke="#F43F5E" stroke-width="4" stroke-linecap="round"/><path d="M11 37L14 31L17 34L11 37Z" fill="#1E293B"/></svg>`;
    }
    if (itemKind === 'leaf') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><path d="M11 37C11 20 22 10 38 10C38 26 28 37 11 37Z" fill="#22C55E" stroke="#15803D" stroke-width="2.2"/><path d="M11 37L31 17" stroke="#14532D" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    }
    // default: golden star
    return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><path d="M24 5L29.5 16.8L42.5 18.4L32.9 27.3L35.4 40.2L24 33.8L12.6 40.2L15.1 27.3L5.5 18.4L18.5 16.8L24 5Z" fill="#FBBF24" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  }

  function getSubjectEmblemSvg(subjectId, subjectName, size) {
    const s = size || 40;
    const key = String(subjectId || subjectName || '').toLowerCase();
    if (key.includes('math')) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="14" fill="#CCFBF1"/><text x="14" y="22" font-size="14" font-weight="900" fill="#0F766E" font-family="sans-serif">+</text><text x="27" y="22" font-size="14" font-weight="900" fill="#0D9488" font-family="sans-serif">×</text><text x="14" y="37" font-size="14" font-weight="900" fill="#14B8A6" font-family="sans-serif">−</text><text x="27" y="37" font-size="13" font-weight="900" fill="#0F766E" font-family="sans-serif">=</text></svg>`;
    }
    if (key.includes('english')) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="14" fill="#F3E8FF"/><text x="24" y="30" text-anchor="middle" font-size="16" font-weight="900" fill="#7E22CE" font-family="sans-serif">Abc</text></svg>`;
    }
    if (key.includes('kiswahili')) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="14" fill="#FEF3C7"/><path d="M12 16H36V29C36 31.2 34.2 33 32 33H21L14 38V33H16C13.8 33 12 31.2 12 29V16Z" fill="#D97706"/><text x="24" y="27" text-anchor="middle" font-size="10" font-weight="900" fill="#FFFFFF" font-family="sans-serif">SWA</text></svg>`;
    }
    if (key.includes('env') || key.includes('science')) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="14" fill="#D1FAE5"/><path d="M14 35C14 21 23 13 35 13C35 25 27 35 14 35Z" fill="#10B981"/><path d="M14 35L29 20" stroke="#065F46" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    }
    if (key.includes('agri')) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="14" fill="#ECFCCB"/><path d="M24 36V19M24 25C18 25 14 20 14 15C20 15 24 19 24 25ZM24 22C30 22 34 17 34 12C28 12 24 16 24 22Z" fill="#65A30D" stroke="#3F6212" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    }
    if (key.includes('social')) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="14" fill="#FFEDD5"/><circle cx="24" cy="24" r="12" fill="#F97316"/><path d="M24 12L27 24L24 36L21 24L24 12Z" fill="#FFF7ED"/></svg>`;
    }
    if (key.includes('creative')) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="14" fill="#FCE7F3"/><circle cx="19" cy="20" r="4" fill="#EF4444"/><circle cx="29" cy="19" r="4" fill="#3B82F6"/><circle cx="20" cy="30" r="4" fill="#F59E0B"/><circle cx="30" cy="29" r="4" fill="#10B981"/></svg>`;
    }
    if (key.includes('relig')) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="14" fill="#E0F2FE"/><path d="M24 35C24 35 12 27.5 12 19.5C12 15.8 14.9 13 18.4 13C20.7 13 22.8 14.2 24 16.2C25.2 14.2 27.3 13 29.6 13C33.1 13 36 15.8 36 19.5C36 27.5 24 35 24 35Z" fill="#0284C7"/></svg>`;
    }
    return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="14" fill="#E0E7FF"/><path d="M24 12L27.5 20.5L36.5 21.5L29.6 27.5L31.7 36.5L24 31.8L16.3 36.5L18.4 27.5L11.5 21.5L20.5 20.5L24 12Z" fill="#4F46E5"/></svg>`;
  }

  function buildQuizVisualCueHtml(q, exp) {
    if (!q || !exp || exp.gradeNumber > 2) return '';
    const prompt = String(q.prompt || '');
    const lower = prompt.toLowerCase();
    // Detect countable picture hints for Grades 1-2 arithmetic / counting prompts (never leaks answer!)
    let kind = 'star';
    if (lower.includes('apple')) kind = 'apple';
    else if (lower.includes('mango')) kind = 'mango';
    else if (lower.includes('banana')) kind = 'banana';
    else if (lower.includes('coin') || lower.includes('kes') || lower.includes('shilling')) kind = 'coin';
    else if (lower.includes('book')) kind = 'book';
    else if (lower.includes('pencil')) kind = 'pencil';
    else if (lower.includes('leaf') || lower.includes('plant') || lower.includes('tree')) kind = 'leaf';
    else if (lower.includes('star')) kind = 'star';
    else return '';

    const addMatch = prompt.match(/\b([1-9])\s*\+\s*([1-9])\b/) || prompt.match(/\b([1-9])\b[^0-9]{1,35}\b(?:and|gets|more|finds|plus)\b[^0-9]{1,25}\b([1-9])\b/i);
    if (addMatch) {
      const a = Number(addMatch[1]);
      const b = Number(addMatch[2]);
      if (a >= 1 && a <= 8 && b >= 1 && b <= 8) {
        return `
          <div class="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 via-teal-50/70 to-sky-50 border-2 border-teal-200/80 flex flex-wrap items-center justify-center gap-3 myro-pop-in">
            <div class="flex items-center gap-1 p-2 rounded-xl bg-white border border-teal-200 shadow-2xs">
              ${Array.from({ length: a }, () => getItemIllustrationSvg(kind, 30)).join('')}
            </div>
            <span class="w-8 h-8 rounded-full bg-teal-600 text-white font-black text-base flex items-center justify-center shadow-xs">+</span>
            <div class="flex items-center gap-1 p-2 rounded-xl bg-white border border-amber-200 shadow-2xs">
              ${Array.from({ length: b }, () => getItemIllustrationSvg(kind, 30)).join('')}
            </div>
            <span class="text-xs font-extrabold text-teal-800 bg-white px-2.5 py-1 rounded-full border border-teal-200">= ?</span>
          </div>
        `;
      }
    }
    const subMatch = prompt.match(/\b([2-9]|10)\s*[-−]\s*([1-9])\b/);
    if (subMatch) {
      const a = Number(subMatch[1]);
      const b = Number(subMatch[2]);
      if (a > b && a <= 10) {
        return `
          <div class="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-rose-50/60 border-2 border-amber-200/80 flex flex-wrap items-center justify-center gap-2 myro-pop-in">
            <span class="text-xs font-extrabold text-amber-900 mr-1">Count & Take Away ${b}:</span>
            <div class="flex flex-wrap items-center gap-1 p-2 rounded-xl bg-white border border-amber-200">
              ${Array.from({ length: a }, (_, idx) => `<span class="${idx >= a - b ? 'opacity-35 line-through' : ''}">${getItemIllustrationSvg(kind, 28)}</span>`).join('')}
            </div>
          </div>
        `;
      }
    }
    return '';
  }

  // ---------------------------------------------------------------------------
  // GRADE-ADAPTIVE LANGUAGE & VISUAL SYSTEM (STUDENT + INDEPENDENT PORTALS)
  // ---------------------------------------------------------------------------
  function applyGradeExperience(profile, opts) {
    ensureChildrenStyles();
    const exp = buildClientExperienceProfile(profile?.grade || profile?.year, profile);
    const portal = (opts && opts.portal) || 'student';
    document.body.dataset.gradeMode = exp.experienceMode;
    document.body.dataset.gradeNumber = String(exp.gradeNumber);
    document.body.dataset.gradeVariant = exp.gradeVariant || (exp.gradeNumber <= 5 ? `grade-${exp.gradeNumber}` : 'scholar');

    // Automatically adapt Revision Centre tabs & titles cleanly for Grades 1–5
    if (global.MyroPrimaryUX && typeof global.MyroPrimaryUX.adaptRevisionCentreForGrade === 'function') {
      global.MyroPrimaryUX.adaptRevisionCentreForGrade(exp.grade, portal);
    }

    // Helper to update nav button text while preserving its icon
    const setNavLabel = (selector, text) => {
      const btn = document.querySelector(selector);
      if (!btn || !text) return;
      const span = btn.querySelector('span.nav-label-text') || btn.querySelector('span:not(.ml-auto):not(.w-2)');
      if (span) span.textContent = text;
    };

    if (portal === 'student') {
      setNavLabel('#nav-dashboard', exp.nav.hub);
      setNavLabel('#nav-adventures', exp.nav.adventures || 'My Adventures');
      setNavLabel('#nav-subjects', exp.nav.subjects);
      setNavLabel('#nav-assignments', exp.nav.assignments);
      setNavLabel('#nav-quizzes', exp.nav.quizzes);
      setNavLabel('#nav-revision', exp.nav.revision);
      setNavLabel('#nav-progress', exp.nav.progress);
      setNavLabel('#nav-leaderboards', exp.nav.leaderboards);
      setNavLabel('#nav-badges', exp.nav.badges);

      // Show dedicated My Adventures nav button ONLY for Grades 1–5 (preserve Grades 6–10 sidebar unchanged!)
      const advNavBtn = document.getElementById('nav-adventures');
      if (advNavBtn) {
        advNavBtn.classList.toggle('hidden', !exp.isYoungLearner);
      }

      // Hide unnecessary quiz audio toggle for Grades 1–5 (preserve existing audio control for Grades 6–10)
      const qSoundBtn = document.getElementById('quiz-sound-toggle-btn');
      if (qSoundBtn) {
        qSoundBtn.classList.toggle('hidden', exp.isYoungLearner);
      }

      // Update top Start Revision CTA label & header context accurately for all Grades 1-10
      const revCta = document.getElementById('btn-top-start-revision-label');
      if (revCta) revCta.textContent = exp.cta.startRevision;

      const topTitle = document.getElementById('top-header-title');
      const topSub = document.getElementById('top-header-subtitle');
      if (topTitle && (!topTitle.textContent || ['Learner Hub', 'My Learning', 'Learning Hub'].includes(topTitle.textContent.trim()))) {
        topTitle.textContent = exp.nav.hub;
      }
      if (topSub && (!topSub.textContent || topSub.textContent.includes('Learner Hub') || topSub.textContent.includes('My Learning') || topSub.textContent.includes('Learning Hub'))) {
        topSub.textContent = exp.gradeNumber <= 3
          ? `${exp.grade} • ${exp.themeTitle}`
          : `${exp.nav.hub} • ${exp.stage} (${exp.grade})`;
      }

      const lessonChip = document.getElementById('hub-chip-lesson-label');
      if (lessonChip) lessonChip.textContent = exp.gradeNumber <= 2 ? 'Play an Adventure' : (exp.gradeNumber <= 5 ? 'Interactive Activity' : 'Interactive Lessons');
      const quizChip = document.getElementById('hub-chip-quiz-label');
      if (quizChip) quizChip.textContent = exp.gradeNumber <= 2 ? 'Fun Challenge' : (exp.gradeNumber <= 5 ? 'Daily Challenge' : 'Daily CBC Diagnostic');

      // Adapt Explore Worlds / Subjects view header & hide adult filter pills for Grades 1–5
      const subView = document.getElementById('view-subjects');
      if (subView) {
        const h2 = subView.querySelector('header h2');
        const p = subView.querySelector('header p');
        if (h2) {
          h2.textContent = exp.gradeNumber <= 3
            ? `${exp.nav.subjects} (${exp.grade})`
            : (exp.gradeNumber <= 5 ? `${exp.nav.subjects} (${exp.grade})` : 'Learning Areas & CBC Curriculum');
        }
        if (p) {
          p.textContent = exp.gradeNumber <= 2
            ? `Pick any colourful world to explore and start playing right away!`
            : (exp.gradeNumber === 3
              ? `Discover exciting Kenyan topics, stories, puzzles, and adventures!`
              : (exp.gradeNumber <= 5
                ? `Discover all 8 ${exp.grade} subjects and jump into any topic you want to learn.`
                : `${exp.grade} • ${exp.stage} • KICD Competency-Based Curriculum`));
        }
        const subFilterBar = document.getElementById('subjects-filter-bar');
        if (subFilterBar) subFilterBar.classList.toggle('hidden', exp.isYoungLearner);
      }

      // Adapt Homework / Assignments view headings & friendly tabs cleanly for Grades 1–5
      const asgView = document.getElementById('view-assignments');
      if (asgView) {
        const h2 = asgView.querySelector('header h2');
        const p = asgView.querySelector('header p');
        if (h2) h2.textContent = exp.cta.homeworkHeader;
        if (p) p.textContent = exp.cta.homeworkSubtitle;
        if (exp.isYoungLearner) {
          const overdueTab = document.getElementById('asg-tab-overdue');
          if (overdueTab && overdueTab.childNodes[0]?.nodeType === 3) overdueTab.childNodes[0].textContent = 'Needs Finishing (';
          const subTab = document.getElementById('asg-tab-submitted');
          if (subTab && subTab.childNodes[0]?.nodeType === 3) subTab.childNodes[0].textContent = 'Handed In (';
          const doneTab = document.getElementById('asg-tab-completed');
          if (doneTab && doneTab.childNodes[0]?.nodeType === 3) doneTab.childNodes[0].textContent = 'Finished ★ (';
        }
      }

      // Adapt Progress & Badges headers cleanly for Grades 1–5
      const progView = document.getElementById('view-progress');
      if (progView) {
        const h2 = progView.querySelector('header h2');
        const p = progView.querySelector('header p');
        if (h2) h2.textContent = exp.gradeNumber <= 3 ? 'My Stars & Learning Journey' : (exp.gradeNumber <= 5 ? 'My Progress & Goals' : 'Academic Progress & Mastery');
        if (p && exp.isYoungLearner) p.textContent = `${exp.grade} • Every star comes from real lessons, challenges, and badges you finish!`;
        const cohortWrap = document.getElementById('progress-cohort-wrap');
        if (cohortWrap) cohortWrap.classList.toggle('hidden', exp.isYoungLearner);
      }
      // Adapt Lesson Player back buttons cleanly for Grades 1–5 (replace "Learning Areas / Back to Strands" for young learners)
      const lpWorldsLbl = document.getElementById('lp-back-worlds-label');
      if (lpWorldsLbl) lpWorldsLbl.textContent = exp.gradeNumber <= 3 ? 'Explore Worlds' : (exp.gradeNumber <= 5 ? 'Explore Subjects' : 'Learning Areas');
      const lpStrandLbl = document.getElementById('lp-back-strand-label');
      if (lpStrandLbl) lpStrandLbl.textContent = exp.gradeNumber <= 3 ? 'All Topics' : (exp.gradeNumber <= 5 ? 'Back to Topics' : 'Back to Strands');

      // Adapt Mobile Bottom Navigation Bar cleanly for Grades 1–5
      if (exp.isYoungLearner) {
        const mHub = document.getElementById('mob-nav-hub');
        const mSec = document.getElementById('mob-nav-second');
        const mThd = document.getElementById('mob-nav-third');
        const mFth = document.getElementById('mob-nav-fourth');
        if (mHub?.querySelector('span')) mHub.querySelector('span').textContent = 'Home';
        if (mSec) {
          mSec.setAttribute('onclick', "navigateTo('adventures')");
          if (mSec.querySelector('span')) mSec.querySelector('span').textContent = exp.gradeNumber <= 4 ? 'Quests' : 'Missions';
        }
        if (mThd) {
          mThd.setAttribute('onclick', "navigateTo('subjects')");
          if (mThd.querySelector('span')) mThd.querySelector('span').textContent = exp.gradeNumber <= 3 ? 'Worlds' : 'Subjects';
        }
        if (mFth) {
          mFth.setAttribute('onclick', "navigateTo('revision')");
          if (mFth.querySelector('span')) mFth.querySelector('span').textContent = 'Play';
        }
      }
      const badgeView = document.getElementById('view-badges');
      if (badgeView) {
        const h1 = badgeView.querySelector('h1');
        const h1p = h1 ? h1.nextElementSibling : null;
        if (h1 && exp.isYoungLearner) h1.textContent = exp.gradeNumber <= 3 ? 'My Stars & Badges' : 'My Learning Badges';
        if (h1p && exp.isYoungLearner) h1p.textContent = exp.gradeNumber <= 3 ? 'Finish fun adventures and challenges to earn shiny stars and real badges!' : `Earn ${exp.grade} badges by completing lessons, challenges, and practice sessions.`;
      }

      // Adapt Student Homework view headings cleanly
      const asgH = document.getElementById('asg-view-heading');
      const asgSub = document.getElementById('asg-view-subtitle');
      if (asgH) asgH.textContent = exp.isYoungLearner ? 'My Homework' : (exp.cta.homeworkHeader || 'Assignments & Homework Tasks');
      if (asgSub) asgSub.textContent = exp.cta.homeworkSubtitle || 'Teacher assigned coursework • Complete tasks to earn XP and grade mastery';

      // Adapt Quizzes / Fun Challenges view headings cleanly for Grades 1–5
      const qzView = document.getElementById('view-quizzes');
      if (qzView) {
        const h2 = qzView.querySelector('header h2');
        const p = qzView.querySelector('header p');
        if (h2) h2.textContent = exp.cta.quizHeader;
        if (p) p.textContent = exp.cta.quizSubtitle;
      }

      // Replace adult "Authentic Learning — Step-by-step diagnostic feedback... CBE mastery" sidebar card for ALL Grades 1–5!
      const authNote = document.getElementById('sidebar-authentic-note') || [...document.querySelectorAll('aside div')].find(d => d.textContent && d.textContent.includes('Authentic Learning') && d.textContent.includes('CBE mastery') && d.children.length <= 3);
      if (authNote) {
        if (exp.isYoungLearner) {
          authNote.innerHTML = exp.gradeNumber <= 3
            ? `<div class="flex items-center gap-2 font-extrabold text-teal-800 dark:text-teal-200 mb-1"><span>★</span><span>${esc((global.MyroIllustrations && typeof global.MyroIllustrations.getMonsterMeta === 'function' && global.MyroIllustrations.getMonsterMeta().name) || exp.companionName || 'Your Guide')}'s Tip</span></div><p class="text-surface-600 dark:text-surface-300 text-[11px] leading-relaxed font-semibold">Take your time, tap pictures, and earn shiny stars for every adventure you finish!</p>`
            : `<div class="flex items-center gap-2 font-extrabold text-teal-800 dark:text-teal-200 mb-1"><span>★</span><span>${esc(exp.grade)} Learner</span></div><p class="text-surface-600 dark:text-surface-300 text-[11px] leading-relaxed font-medium">Complete lessons, try practice challenges, and track every star and badge you earn.</p>`;
          authNote.classList.remove('hidden');
        }
      }

      // Toggle dedicated Grade 1–5 dashboard vs preserved Grades 6–10 Scholar dashboard
      const scholarWrap = document.getElementById('student-scholar-dashboard-sections');
      const primaryRoot = document.getElementById('student-primary-grade-dashboard');
      if (scholarWrap && primaryRoot) {
        if (exp.isYoungLearner) {
          scholarWrap.classList.add('hidden');
          primaryRoot.classList.remove('hidden');
        } else {
          scholarWrap.classList.remove('hidden');
          primaryRoot.classList.add('hidden');
          primaryRoot.innerHTML = '';
        }
      }

      // Keep legacy companion banner hidden when dedicated primary dashboard is active
      const advBanner = document.getElementById('young-learner-adventure-banner');
      if (advBanner) {
        advBanner.classList.add('hidden');
        advBanner.innerHTML = '';
      }
    } else if (portal === 'independent') {
      // Independent Learner adaptation (NEVER duplicates My Learning / My Adventures / Explore Worlds and NEVER adds school homework!)
      setNavLabel('#nav-btn-home', exp.isYoungLearner ? exp.nav.hub : 'Home');
      setNavLabel('#nav-btn-mylearning', exp.isYoungLearner ? (exp.nav.adventures || 'My Adventures') : 'My Learning');
      setNavLabel('#nav-btn-learningareas', exp.nav.subjects);
      setNavLabel('#nav-btn-revision', exp.nav.revision);
      setNavLabel('#nav-btn-progress', exp.nav.progress);
      setNavLabel('#nav-btn-achievements', exp.nav.badges);

      const aiNav = document.getElementById('nav-btn-ai');
      if (aiNav) {
        setNavLabel('#nav-btn-ai', exp.gradeNumber <= 2 ? 'Ask Helper' : (exp.gradeNumber <= 4 ? 'Learning Helper' : 'Torch Grab AI Tutor'));
      }
      const planNav = document.getElementById('nav-btn-planner');
      if (planNav) {
        setNavLabel('#nav-btn-planner', exp.gradeNumber <= 3 ? "Today's Goals" : (exp.gradeNumber <= 5 ? 'Daily Goals' : 'Study Planner'));
      }

      // Replace "Quick Revise (+20 XP)" topbar button label & header subtitle for Grades 1–5!
      const qrBtn = document.getElementById('btn-indep-quick-revise') || [...document.querySelectorAll('header button')].find(b => /Quick Revise/i.test(b.textContent || ''));
      if (qrBtn && exp.isYoungLearner) {
        const sp = qrBtn.querySelector('span');
        if (sp) sp.textContent = exp.gradeNumber <= 2 ? 'Play & Practice' : (exp.gradeNumber === 3 ? 'Fun Challenge' : 'Practice & Review');
      }
      if (exp.isYoungLearner) {
        const indTitle = document.getElementById('top-header-title');
        const indSub = document.getElementById('top-header-subtitle');
        if (indTitle && /Home Dashboard/i.test(indTitle.textContent || '')) {
          indTitle.textContent = exp.nav.hub || 'My Learning';
        }
        if (indSub && /Socratic AI Tutoring|Personal Education/i.test(indSub.textContent || '')) {
          indSub.textContent = exp.gradeNumber <= 3
            ? `${exp.grade} • ${exp.themeTitle}`
            : `${exp.nav.hub} • ${exp.stage} (${exp.grade})`;
        }
      }

      // Hide adult Learning Areas filter pills (Business, Sciences, Agriculture) for Grades 1–5
      const laPills = document.getElementById('learning-areas-filter-pills');
      if (laPills) laPills.classList.toggle('hidden', exp.isYoungLearner);
      const laView = document.getElementById('view-learningareas');
      if (laView && exp.isYoungLearner) {
        const h2 = laView.querySelector('h2');
        const p = h2 ? h2.nextElementSibling : null;
        if (h2) h2.textContent = `${exp.nav.subjects} (${exp.grade})`;
        if (p) p.textContent = exp.gradeNumber <= 2 ? 'Tap any colourful world to explore and start playing right away!' : `Discover exciting ${exp.grade} topics and jump straight into learning!`;
      }

      // Toggle dedicated Grade 1–5 Independent dashboard vs preserved Grades 6–10 Scholar dashboard
      const indepScholarWrap = document.getElementById('indep-scholar-dashboard-sections');
      const indepPrimaryRoot = document.getElementById('indep-primary-grade-dashboard');
      if (indepScholarWrap && indepPrimaryRoot) {
        if (exp.isYoungLearner) {
          indepScholarWrap.classList.add('hidden');
          indepPrimaryRoot.classList.remove('hidden');
        } else {
          indepScholarWrap.classList.remove('hidden');
          indepPrimaryRoot.classList.add('hidden');
          indepPrimaryRoot.innerHTML = '';
        }
      }

      const advBanner = document.getElementById('indep-young-learner-banner');
      if (advBanner) {
        advBanner.classList.add('hidden');
        advBanner.innerHTML = '';
      }
    }

    return exp;
  }

  // ---------------------------------------------------------------------------
  // INTERACTIVE ACTIVITY STATE ENGINE (ALL 8 REAL WORKING FORMATS)
  // ---------------------------------------------------------------------------
  const ActivityEngine = {
    lesson: null,
    activity: null,
    state: {},
    solved: false,
    feedback: null, // { ok: boolean, message: string }
    hintVisible: false,
    onSolvedCallback: null,
    mountId: null,

    init(lesson, mountId, onSolvedCallback) {
      this.lesson = lesson;
      this.activity = lesson?.interactiveActivity || null;
      this.mountId = mountId;
      this.onSolvedCallback = onSolvedCallback || null;
      this.solved = false;
      this.feedback = null;
      this.hintVisible = false;
      this.state = this._buildInitialState(this.activity);
      this.render();
    },

    _buildInitialState(act) {
      if (!act) return {};
      switch (act.type) {
        case 'visual-counter':
          return { collected: [] }; // indices of tapped items
        case 'drag-drop-sort':
          return {
            selectedItemId: null,
            placements: {} // itemId -> bucketId
          };
        case 'picture-match': {
          const rightShuffled = [...(act.pairs || [])].map((p, idx) => ({ text: p.right, origIdx: idx }));
          // deterministic reverse/rotate shuffle so left[i] !== right[i]
          if (rightShuffled.length > 1) {
            const first = rightShuffled.shift();
            rightShuffled.push(first);
          }
          return {
            selectedLeft: null,
            rightOptions: rightShuffled,
            matches: {} // leftIdx -> rightText
          };
        }
        case 'word-builder':
          return {
            usedIndices: [] // indices into act.tiles
          };
        case 'number-sequence': {
          const blanks = [];
          (act.sequence || []).forEach((v, i) => { if (v === null) blanks.push(i); });
          return {
            blanks,
            filled: {}, // seqIdx -> chosen string
            activeBlankSeqIdx: blanks[0] ?? null
          };
        }
        case 'order-steps': {
          const orig = [...(act.correctOrder || [])];
          // deterministic scrambled initial order guaranteed != correctOrder
          const scrambled = orig.length >= 2 ? [...orig.slice(1), orig[0]] : orig;
          return { order: scrambled };
        }
        case 'story-quest':
          return { selectedOpt: null };
        case 'fraction-lab':
          return { shaded: [] }; // array of part indices
        default:
          return {};
      }
    },

    toggleHint() {
      this.hintVisible = !this.hintVisible;
      this.render();
    },

    // --- Actions for each of the 8 formats ---
    toggleCounterItem(idx) {
      if (this.solved) return;
      const arr = this.state.collected || [];
      const pos = arr.indexOf(idx);
      if (pos >= 0) arr.splice(pos, 1);
      else arr.push(idx);
      this.feedback = null;
      this.render();
    },

    selectSortItem(itemId) {
      if (this.solved) return;
      this.state.selectedItemId = (this.state.selectedItemId === itemId) ? null : itemId;
      this.render();
    },

    placeSortItem(bucketId, draggedItemId) {
      if (this.solved) return;
      const id = draggedItemId || this.state.selectedItemId;
      if (!id) return;
      this.state.placements[id] = bucketId;
      this.state.selectedItemId = null;
      this.feedback = null;
      this.render();
    },

    unplaceSortItem(itemId) {
      if (this.solved) return;
      delete this.state.placements[itemId];
      this.feedback = null;
      this.render();
    },

    selectMatchLeft(leftIdx) {
      if (this.solved) return;
      this.state.selectedLeft = leftIdx;
      this.render();
    },

    selectMatchRight(rightText) {
      if (this.solved) return;
      if (this.state.selectedLeft === null) return;
      // Clear any previous assignment using this rightText
      Object.keys(this.state.matches).forEach(k => {
        if (this.state.matches[k] === rightText) delete this.state.matches[k];
      });
      this.state.matches[this.state.selectedLeft] = rightText;
      this.state.selectedLeft = null;
      this.feedback = null;
      this.render();
    },

    tapWordTile(tileIdx) {
      if (this.solved) return;
      if (!this.state.usedIndices.includes(tileIdx)) {
        this.state.usedIndices.push(tileIdx);
        this.feedback = null;
        this.render();
      }
    },

    removeWordSlot(slotPos) {
      if (this.solved) return;
      this.state.usedIndices.splice(slotPos, 1);
      this.feedback = null;
      this.render();
    },

    clearWordBuilder() {
      if (this.solved) return;
      this.state.usedIndices = [];
      this.feedback = null;
      this.render();
    },

    selectSeqBlank(seqIdx) {
      if (this.solved) return;
      this.state.activeBlankSeqIdx = seqIdx;
      this.render();
    },

    pickSeqChoice(val) {
      if (this.solved) return;
      let targetIdx = this.state.activeBlankSeqIdx;
      if (targetIdx === null || targetIdx === undefined) {
        targetIdx = this.state.blanks.find(i => !this.state.filled[i]) ?? this.state.blanks[0];
      }
      if (targetIdx !== undefined && targetIdx !== null) {
        this.state.filled[targetIdx] = val;
        const nextEmpty = this.state.blanks.find(i => !this.state.filled[i]);
        this.state.activeBlankSeqIdx = nextEmpty !== undefined ? nextEmpty : targetIdx;
        this.feedback = null;
        this.render();
      }
    },

    moveOrderStep(idx, delta) {
      if (this.solved) return;
      const arr = this.state.order;
      const next = idx + delta;
      if (next < 0 || next >= arr.length) return;
      [arr[idx], arr[next]] = [arr[next], arr[idx]];
      this.feedback = null;
      this.render();
    },

    selectStoryOption(opt) {
      if (this.solved) return;
      this.state.selectedOpt = opt;
      this.feedback = null;
      this.render();
    },

    toggleFractionPart(partIdx) {
      if (this.solved) return;
      const arr = this.state.shaded;
      const p = arr.indexOf(partIdx);
      if (p >= 0) arr.splice(p, 1);
      else arr.push(partIdx);
      this.feedback = null;
      this.render();
    },

    // --- Real Validation Across All 8 Interactive Activity Types ---
    checkAnswer() {
      const act = this.activity;
      if (!act) return;
      const compName = this.lesson?.adventureMeta?.companionName || 'Your Guide';
      let ok = false;
      let msg = '';

      if (act.type === 'visual-counter') {
        const count = (this.state.collected || []).length;
        ok = count === Number(act.targetCount);
        if (ok) {
          msg = `Great Job! You collected exactly ${count} ${act.itemLabel}${count === 1 ? '' : 's'}!`;
        } else if (count < act.targetCount) {
          msg = `Almost there! You have ${count} right now — tap ${act.targetCount - count} more to reach ${act.targetCount}!`;
        } else {
          msg = `Oops, you have ${count} — that is ${count - act.targetCount} too many! Tap inside the basket to take ${count - act.targetCount} back out.`;
        }
      } else if (act.type === 'drag-drop-sort') {
        const items = act.items || [];
        const placedCount = Object.keys(this.state.placements || {}).length;
        if (placedCount < items.length) {
          ok = false;
          msg = `Place all ${items.length} cards into the baskets first (${placedCount}/${items.length} placed)!`;
        } else {
          const wrongItems = items.filter(it => this.state.placements[it.id] !== it.bucket);
          ok = wrongItems.length === 0;
          msg = ok
            ? `Awesome Sorting! Every single card is in the exact right basket!`
            : `Close! ${items.length - wrongItems.length} of ${items.length} are right. Check "${wrongItems[0].label}" and try moving it to another basket!`;
        }
      } else if (act.type === 'picture-match') {
        const pairs = act.pairs || [];
        const matchedCount = Object.keys(this.state.matches || {}).length;
        if (matchedCount < pairs.length) {
          ok = false;
          msg = `Match all ${pairs.length} pairs before checking (${matchedCount}/${pairs.length} matched)!`;
        } else {
          const wrong = pairs.filter((p, idx) => this.state.matches[idx] !== p.right);
          ok = wrong.length === 0;
          msg = ok
            ? `Brilliant Matching! All ${pairs.length} pairs match perfectly!`
            : `Good try! Check the match for "${wrong[0].left}" and try again!`;
        }
      } else if (act.type === 'word-builder') {
        const built = (this.state.usedIndices || []).map(i => act.tiles[i]).join(act.mode === 'sentence' ? ' ' : '');
        ok = built.trim().toLowerCase() === String(act.targetWord || '').trim().toLowerCase();
        msg = ok
          ? `Super Spelling! You built "${act.targetWord}"!`
          : `You built "${built || '(empty)'}" — tap tiles to rearrange or check the clue and try again!`;
      } else if (act.type === 'number-sequence') {
        const blanks = this.state.blanks || [];
        const allFilled = blanks.every(idx => Boolean(this.state.filled[idx]));
        if (!allFilled) {
          ok = false;
          msg = 'Fill every missing stepping stone before checking!';
        } else {
          ok = blanks.every((seqIdx, bIdx) => String(this.state.filled[seqIdx]).trim() === String(act.answers[bIdx]).trim());
          msg = ok
            ? `Awesome Pattern Detective! You completed the whole number trail!`
            : `Not quite yet — check the jump between neighbour stones and try again!`;
        }
      } else if (act.type === 'order-steps') {
        const cur = this.state.order || [];
        const exp = act.correctOrder || [];
        ok = cur.length === exp.length && cur.every((v, i) => v === exp[i]);
        msg = ok
          ? `Spot On! Every step is in the exact right order!`
          : `Almost! Use the Up and Down buttons to check which step comes first and try again.`;
      } else if (act.type === 'story-quest') {
        if (!this.state.selectedOpt) {
          ok = false;
          msg = 'Tap one of the answers below the story first!';
        } else {
          ok = String(this.state.selectedOpt).trim() === String(act.correctAnswer).trim();
          msg = ok
            ? `Great Reading! ${compName} loves how carefully you found the clue in the story!`
            : `Good try! Look back at the story clue and pick another answer!`;
        }
      } else if (act.type === 'fraction-lab') {
        const cnt = (this.state.shaded || []).length;
        ok = cnt === Number(act.targetShaded);
        msg = ok
          ? `Fantastic Fractions! You shaded exactly ${act.fractionLabel}!`
          : `You shaded ${cnt}/${act.totalParts}. We want ${act.fractionLabel} — tap tiles until ${act.targetShaded} parts are shaded!`;
      }

      this.solved = ok;
      this.feedback = { ok, message: msg };
      this.render();
      if (ok && typeof this.onSolvedCallback === 'function') {
        this.onSolvedCallback();
      }
    },

    // --- Interactive HTML Renderer ---
    render() {
      const host = document.getElementById(this.mountId);
      const act = this.activity;
      if (!host || !act) return;

      let bodyHtml = '';

      if (act.type === 'visual-counter') {
        const total = Number(act.totalAvailable || 9);
        const col = this.state.collected || [];
        const onTree = [];
        for (let i = 0; i < total; i++) {
          if (!col.includes(i)) onTree.push(i);
        }
        bodyHtml = `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border-2 border-emerald-200 dark:border-emerald-800 space-y-3">
              <div class="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Tap Items to Pick Them</div>
              <div class="flex flex-wrap gap-2.5 min-h-[110px] items-center justify-center">
                ${onTree.map(idx => `
                  <button type="button" data-counter-pick="${idx}" onclick="MyroChildrenUI.ActivityEngine.toggleCounterItem(${idx})" class="p-2 rounded-2xl bg-white dark:bg-surface-900 border-2 border-emerald-200 hover:border-teal-500 hover:scale-110 active:scale-95 transition shadow-xs cursor-pointer" title="Tap to pick">
                    ${getItemIllustrationSvg(act.itemEmoji, 46)}
                  </button>
                `).join('') || '<span class="text-xs text-surface-400 font-semibold">All items picked!</span>'}
              </div>
            </div>
            <div class="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-800 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">Basket (Tap to Return)</span>
                <span id="child-counter-total" class="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-black">Count: ${col.length}</span>
              </div>
              <div class="flex flex-wrap gap-2 min-h-[110px] items-center justify-center p-2 rounded-xl bg-white/70 dark:bg-surface-900/60 border border-dashed border-amber-300">
                ${col.map(idx => `
                  <button type="button" data-counter-basket="${idx}" onclick="MyroChildrenUI.ActivityEngine.toggleCounterItem(${idx})" class="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-300 hover:scale-105 transition cursor-pointer" title="Tap to put back">
                    ${getItemIllustrationSvg(act.itemEmoji, 40)}
                  </button>
                `).join('') || '<span class="text-xs text-amber-700/70 font-semibold">Basket is empty — tap items on the left!</span>'}
              </div>
            </div>
          </div>
        `;
      } else if (act.type === 'drag-drop-sort') {
        const items = act.items || [];
        const placements = this.state.placements || {};
        const unplaced = items.filter(it => !placements[it.id]);
        bodyHtml = `
          <div class="space-y-4">
            <div class="p-4 rounded-2xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 space-y-2.5">
              <div class="text-[11px] font-bold uppercase tracking-wider text-surface-500">Drag a card into a basket (or tap a card, then tap a basket)</div>
              <div class="flex flex-wrap gap-2.5 min-h-[48px]">
                ${unplaced.map(it => {
                  const sel = this.state.selectedItemId === it.id;
                  return `
                    <button type="button" draggable="true"
                      ondragstart="event.dataTransfer.setData('text/plain','${esc(it.id)}'); MyroChildrenUI.ActivityEngine.selectSortItem('${esc(it.id)}');"
                      onclick="MyroChildrenUI.ActivityEngine.selectSortItem('${esc(it.id)}')"
                      data-sort-item="${esc(it.id)}"
                      class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition cursor-grab active:cursor-grabbing ${sel ? 'bg-teal-600 text-white border-teal-700 ring-2 ring-teal-300 scale-105' : 'bg-white dark:bg-surface-900 text-surface-800 dark:text-white border-surface-300 dark:border-surface-700 hover:border-teal-400'}">
                      ${esc(it.label)}
                    </button>
                  `;
                }).join('') || '<span class="text-xs font-bold text-emerald-700 dark:text-emerald-300">All cards sorted! Press Check below!</span>'}
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-${Math.min(3, (act.buckets || []).length)} gap-3">
              ${(act.buckets || []).map(b => {
                const placedHere = items.filter(it => placements[it.id] === b.id);
                return `
                  <div data-sort-bucket="${esc(b.id)}"
                    ondragover="event.preventDefault()"
                    ondrop="event.preventDefault(); MyroChildrenUI.ActivityEngine.placeSortItem('${esc(b.id)}', event.dataTransfer.getData('text/plain'));"
                    onclick="MyroChildrenUI.ActivityEngine.placeSortItem('${esc(b.id)}')"
                    class="p-4 rounded-2xl border-2 border-dashed ${this.state.selectedItemId ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/30 cursor-pointer' : 'border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900'} min-h-[120px] space-y-2.5 transition">
                    <div class="text-xs font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">${esc(b.label)}</div>
                    <div class="flex flex-wrap gap-2">
                      ${placedHere.map(it => `
                        <button type="button" onclick="event.stopPropagation(); MyroChildrenUI.ActivityEngine.unplaceSortItem('${esc(it.id)}')" class="px-3 py-1.5 rounded-xl bg-teal-100 dark:bg-teal-900/70 text-teal-900 dark:text-teal-100 text-xs font-bold border border-teal-300 hover:bg-rose-100 hover:text-rose-800 transition" title="Tap to move out">
                          ${esc(it.label)} ×
                        </button>
                      `).join('') || '<span class="text-[11px] text-surface-400">Drop or tap cards here</span>'}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else if (act.type === 'picture-match') {
        const pairs = act.pairs || [];
        const colors = ['bg-teal-600 text-white', 'bg-sky-600 text-white', 'bg-purple-600 text-white', 'bg-amber-600 text-white'];
        bodyHtml = `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-2.5">
              <div class="text-[11px] font-bold uppercase tracking-wider text-surface-500">1. Tap a Card Here</div>
              ${pairs.map((p, idx) => {
                const isSel = this.state.selectedLeft === idx;
                const matchedVal = this.state.matches[idx];
                const badgeCls = colors[idx % colors.length];
                return `
                  <button type="button" data-match-left="${idx}" onclick="MyroChildrenUI.ActivityEngine.selectMatchLeft(${idx})"
                    class="w-full text-left p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition ${isSel ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 ring-2 ring-teal-300' : (matchedVal ? 'border-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/20' : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 hover:border-teal-400')}">
                    <span class="flex items-center gap-2">
                      <span class="w-6 h-6 rounded-lg ${badgeCls} text-[11px] font-black flex items-center justify-center flex-shrink-0">${idx + 1}</span>
                      <span>${esc(p.left)}</span>
                    </span>
                    ${matchedVal ? '<span class="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">Matched ✓</span>' : ''}
                  </button>
                `;
              }).join('')}
            </div>
            <div class="space-y-2.5">
              <div class="text-[11px] font-bold uppercase tracking-wider text-surface-500">2. Tap Its Partner Here</div>
              ${(this.state.rightOptions || []).map((opt, rIdx) => {
                const linkedLeft = Object.keys(this.state.matches).find(k => this.state.matches[k] === opt.text);
                const badgeNum = linkedLeft !== undefined ? Number(linkedLeft) + 1 : null;
                const badgeCls = badgeNum ? colors[(badgeNum - 1) % colors.length] : '';
                return `
                  <button type="button" data-match-right="${rIdx}" onclick="MyroChildrenUI.ActivityEngine.selectMatchRight('${esc(opt.text)}')"
                    class="w-full text-left p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition ${this.state.selectedLeft !== null ? 'border-teal-400 bg-teal-50/30 hover:bg-teal-50 cursor-pointer' : (badgeNum ? 'border-emerald-300 bg-emerald-50/40' : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900')}">
                    <span>${esc(opt.text)}</span>
                    ${badgeNum ? `<span class="w-6 h-6 rounded-lg ${badgeCls} text-[11px] font-black flex items-center justify-center flex-shrink-0">${badgeNum}</span>` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else if (act.type === 'word-builder') {
        const tiles = act.tiles || [];
        const used = this.state.usedIndices || [];
        bodyHtml = `
          <div class="space-y-4">
            <div class="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-xs sm:text-sm text-sky-900 dark:text-sky-200 font-semibold">
              <strong>Clue:</strong> ${esc(act.clue || '')}
            </div>
            <div class="p-4 rounded-2xl bg-surface-50 dark:bg-surface-950 border-2 border-dashed border-teal-300 dark:border-teal-800 min-h-[68px] flex flex-wrap items-center justify-center gap-2">
              ${used.map((tileIdx, slotPos) => `
                <button type="button" onclick="MyroChildrenUI.ActivityEngine.removeWordSlot(${slotPos})"
                  class="px-4 py-2.5 rounded-xl bg-teal-600 text-white font-black text-sm sm:text-base shadow-sm hover:bg-rose-600 transition" title="Tap to remove">
                  ${esc(tiles[tileIdx])}
                </button>
              `).join('') || '<span class="text-xs text-surface-400 font-semibold">Tap the tiles below in order to build your answer!</span>'}
            </div>
            <div class="flex flex-wrap items-center justify-center gap-2.5">
              ${tiles.map((ch, idx) => {
                const isUsed = used.includes(idx);
                return `
                  <button type="button" data-word-tile="${idx}" ${isUsed ? 'disabled' : ''} onclick="MyroChildrenUI.ActivityEngine.tapWordTile(${idx})"
                    class="px-4 py-2.5 rounded-xl border-2 text-sm sm:text-base font-black transition ${isUsed ? 'opacity-25 bg-surface-100 border-surface-200 cursor-not-allowed' : 'bg-white dark:bg-surface-900 border-amber-300 dark:border-amber-700 text-surface-900 dark:text-white hover:border-teal-500 hover:-translate-y-0.5 shadow-xs'}">
                    ${esc(ch)}
                  </button>
                `;
              }).join('')}
              <button type="button" onclick="MyroChildrenUI.ActivityEngine.clearWordBuilder()" class="px-3 py-2 rounded-xl border border-surface-300 text-xs font-bold text-surface-500 hover:text-surface-800">Clear</button>
            </div>
          </div>
        `;
      } else if (act.type === 'number-sequence') {
        const seq = act.sequence || [];
        bodyHtml = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3 p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
              ${seq.map((val, idx) => {
                if (val !== null) {
                  return `<div class="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white dark:bg-surface-900 border-2 border-sky-300 flex items-center justify-center font-black text-base sm:text-lg text-surface-900 dark:text-white shadow-xs">${esc(val)}</div>`;
                }
                const filledVal = this.state.filled[idx];
                const isActive = this.state.activeBlankSeqIdx === idx;
                return `
                  <button type="button" data-seq-blank="${idx}" onclick="MyroChildrenUI.ActivityEngine.selectSeqBlank(${idx})"
                    class="w-14 h-12 sm:w-16 sm:h-14 rounded-2xl border-2 border-dashed flex items-center justify-center font-black text-base sm:text-lg transition ${isActive ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-300 text-teal-800' : (filledVal ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-amber-400 bg-amber-50 text-amber-700')}">
                    ${filledVal ? esc(filledVal) : '?'}
                  </button>
                `;
              }).join('<span class="text-sky-400 font-black">→</span>')}
            </div>
            <div class="flex flex-wrap items-center justify-center gap-2.5">
              <span class="text-xs font-bold text-surface-500 mr-1">Pick a number stone:</span>
              ${(act.choices || []).map(ch => `
                <button type="button" data-seq-choice="${esc(ch)}" onclick="MyroChildrenUI.ActivityEngine.pickSeqChoice('${esc(ch)}')"
                  class="px-4 py-2 rounded-xl bg-white dark:bg-surface-900 border-2 border-teal-300 hover:bg-teal-600 hover:text-white text-sm font-black text-teal-800 dark:text-teal-200 transition shadow-xs">
                  ${esc(ch)}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      } else if (act.type === 'order-steps') {
        const order = this.state.order || [];
        bodyHtml = `
          <div class="space-y-2.5">
            ${order.map((stepText, idx) => `
              <div class="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950 border-2 border-surface-200 dark:border-surface-800 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-7 h-7 rounded-xl bg-teal-600 text-white text-xs font-black flex items-center justify-center flex-shrink-0">${idx + 1}</span>
                  <span class="text-xs sm:text-sm font-bold text-surface-900 dark:text-white">${esc(stepText)}</span>
                </div>
                <div class="flex items-center gap-1.5 flex-shrink-0">
                  <button type="button" data-order-up="${idx}" ${idx === 0 ? 'disabled' : ''} onclick="MyroChildrenUI.ActivityEngine.moveOrderStep(${idx}, -1)" class="px-2.5 py-1.5 rounded-lg bg-white dark:bg-surface-800 border border-surface-300 text-xs font-bold hover:border-teal-500 disabled:opacity-30">↑ Up</button>
                  <button type="button" data-order-down="${idx}" ${idx === order.length - 1 ? 'disabled' : ''} onclick="MyroChildrenUI.ActivityEngine.moveOrderStep(${idx}, 1)" class="px-2.5 py-1.5 rounded-lg bg-white dark:bg-surface-800 border border-surface-300 text-xs font-bold hover:border-teal-500 disabled:opacity-30">↓ Down</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (act.type === 'story-quest') {
        bodyHtml = `
          <div class="space-y-4">
            <div class="p-5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border-2 border-amber-200 dark:border-amber-900/60 space-y-2.5">
              <div class="text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">Story Time: ${esc(act.storyTitle || '')}</div>
              ${(act.storyParagraphs || []).map(p => `<p class="text-sm sm:text-base text-surface-800 dark:text-surface-200 leading-relaxed font-medium">${esc(p)}</p>`).join('')}
            </div>
            <div class="space-y-2">
              <div class="text-sm font-extrabold text-surface-900 dark:text-white">${esc(act.question || '')}</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${(act.options || []).map((opt, idx) => {
                  const sel = this.state.selectedOpt === opt;
                  return `
                    <button type="button" data-story-opt="${idx}" onclick="MyroChildrenUI.ActivityEngine.selectStoryOption('${esc(opt)}')"
                      class="p-3.5 rounded-xl border-2 text-left text-xs sm:text-sm font-bold transition ${sel ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-900 dark:text-teal-100 ring-2 ring-teal-300' : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 hover:border-teal-400'}">
                      ${esc(opt)}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        `;
      } else if (act.type === 'fraction-lab') {
        const parts = Number(act.totalParts || 4);
        const shaded = this.state.shaded || [];
        bodyHtml = `
          <div class="space-y-4 text-center">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-50 dark:bg-purple-950/50 border border-purple-200 text-xs font-extrabold text-purple-800 dark:text-purple-200">
              <span>Shaded so far: <strong class="font-mono text-sm">${shaded.length} / ${parts}</strong></span>
              <span>•</span>
              <span>Target: <strong class="font-mono text-sm">${esc(act.fractionLabel || '')}</strong></span>
            </div>
            <div class="grid gap-2 max-w-xl mx-auto p-3 rounded-2xl bg-surface-100 dark:bg-surface-800 border-2 border-surface-300 dark:border-surface-700" style="grid-template-columns: repeat(${parts}, minmax(0, 1fr));">
              ${Array.from({ length: parts }, (_, i) => {
                const isShaded = shaded.includes(i);
                return `
                  <button type="button" data-fraction-part="${i}" onclick="MyroChildrenUI.ActivityEngine.toggleFractionPart(${i})"
                    class="h-20 sm:h-24 rounded-xl border-2 font-black text-xs transition ${isShaded ? 'bg-teal-500 border-teal-700 text-white shadow-inner scale-[0.98]' : 'bg-white dark:bg-surface-900 border-surface-300 dark:border-surface-700 text-surface-400 hover:border-teal-400'}">
                    ${isShaded ? '1/' + parts : 'Tap'}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      const currentGradeNum = Number(document.body.dataset.gradeNumber || 8);

      host.innerHTML = `
        <div class="space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0 flex-1">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider">${currentGradeNum <= 3 ? 'Fun Activity' : 'Interactive Activity'}</span>
              <h4 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white mt-1">${esc(act.title || 'Interactive Challenge')}</h4>
              <p class="text-xs sm:text-sm text-surface-600 dark:text-surface-300 mt-0.5">${esc(act.instruction || '')}</p>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              ${act.hint ? `
                <button type="button" onclick="MyroChildrenUI.ActivityEngine.toggleHint()" class="px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50/70 text-teal-800 text-xs font-bold hover:bg-teal-100 transition">
                  ${this.hintVisible ? 'Hide Hint' : 'Need a Hint?'}
                </button>
              ` : ''}
            </div>
          </div>
          ${this.hintVisible && act.hint ? `
            <div class="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs font-semibold text-teal-900 dark:text-teal-200">
              <strong>Hint:</strong> ${esc(act.hint)}
            </div>
          ` : ''}
          ${bodyHtml}
          <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button type="button" id="child-activity-check-btn" onclick="MyroChildrenUI.ActivityEngine.checkAnswer()" ${this.solved ? 'disabled' : ''}
              class="min-h-[44px] px-5 py-2.5 rounded-xl ${this.solved ? 'bg-emerald-600 text-white' : 'bg-[#128F88] hover:bg-[#0D756F] text-white'} text-xs sm:text-sm font-extrabold shadow-sm transition">
              ${this.solved ? '★ Activity Complete!' : 'Check My Answer'}
            </button>
            ${this.feedback ? `
              <div id="child-activity-feedback" role="status" aria-live="polite" class="flex-1 min-w-[220px] p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 myro-pop-in ${this.feedback.ok ? 'bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200' : 'bg-amber-50 border-amber-400 text-amber-950 dark:bg-amber-950/50 dark:text-amber-200'}">
                <div class="flex items-start gap-2 min-w-0">
                  <span class="text-base flex-shrink-0" aria-hidden="true">${this.feedback.ok ? '★' : '💡'}</span>
                  <div>
                    <div class="text-[10px] font-black uppercase tracking-wider opacity-80">${this.feedback.ok ? 'Correct — Great Job!' : 'Almost There — Try Again!'}</div>
                    <div>${esc(this.feedback.message)}</div>
                  </div>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }
  };

  global.MyroChildrenUI = {
    getGradeNumber,
    buildClientExperienceProfile,
    getCompanionSvg,
    getItemIllustrationSvg,
    getSubjectEmblemSvg,
    buildQuizVisualCueHtml,
    applyGradeExperience,
    ActivityEngine
  };
})(typeof window !== 'undefined' ? window : globalThis);

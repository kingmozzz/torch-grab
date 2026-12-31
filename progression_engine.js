// =============================================================================
// Torch Grab INDEPENDENT LEARNING 2.0 — PROGRESSION ENGINE
// Museum-Grade Badges, Metallic Shields, Multi-Tier Levels & XP Integrity
// =============================================================================

(function () {
const RANK_TIERS = [
      {
        id: 'copper',
        name: 'Copper',
        title: 'Copper Scholar',
        minXp: 0,
        maxXp: 999,
        minLevel: 1,
        maxLevel: 3,
        colorHex: '#C87A3E',
        badgeBg: 'bg-amber-900/10 dark:bg-amber-950/40 border border-amber-700/30 text-amber-800 dark:text-amber-300',
        activeRing: 'ring-amber-700/50',
        accentColor: '#C87A3E',
        description: 'Foundation Kenyan CBC entry (Grades 1–12). Establishing consistent learning discipline.',
        perks: [
          'Full KICD Learning Area Curriculum Access',
          'Foundation Active Recall Diagnostic Quizzes',
          'Baseline Term Progress & Homework Analytics'
        ],
        levelThresholds: [
          { level: 1, xp: 0, title: 'Copper Scholar I (Foundation Entry)' },
          { level: 2, xp: 250, title: 'Copper Scholar II' },
          { level: 3, xp: 600, title: 'Copper Scholar III' }
        ]
      },
      {
        id: 'bronze',
        name: 'Bronze',
        title: 'Bronze Scholar',
        minXp: 1000,
        maxXp: 2799,
        minLevel: 4,
        maxLevel: 6,
        colorHex: '#CD7F32',
        badgeBg: 'bg-amber-600/10 dark:bg-amber-900/40 border border-amber-600/30 text-amber-900 dark:text-amber-200',
        activeRing: 'ring-amber-600/50',
        accentColor: '#CD7F32',
        description: 'Consistent revision habits formed across Core STEM and Humanities topics.',
        perks: [
          'Interactive Topic Flashcards Deck Access',
          'Diagnostic Step-by-Step Concept Hints',
          'Tier I Streak Shield Protection'
        ],
        levelThresholds: [
          { level: 4, xp: 1000, title: 'Bronze Scholar I' },
          { level: 5, xp: 1500, title: 'Bronze Scholar II' },
          { level: 6, xp: 2100, title: 'Bronze Scholar III' }
        ]
      },
      {
        id: 'silver',
        name: 'Silver',
        title: 'Silver Scholar',
        minXp: 2800,
        maxXp: 5499,
        minLevel: 7,
        maxLevel: 9,
        colorHex: '#94A3B8',
        badgeBg: 'bg-slate-500/10 dark:bg-slate-800/60 border border-slate-400/40 text-slate-800 dark:text-slate-200',
        activeRing: 'ring-slate-400/50',
        accentColor: '#94A3B8',
        description: 'Proficient grasp of Junior School CBC core competencies across core learning areas.',
        perks: [
          'Exam Technique Diagnostic Drills',
          'KNEC Competency Rubrics (EE, ME, AE, BE)',
          'Cohort Benchmark & Weak-Topics Drill Filter'
        ],
        levelThresholds: [
          { level: 7, xp: 2800, title: 'Silver Scholar I' },
          { level: 8, xp: 3600, title: 'Silver Scholar II' },
          { level: 9, xp: 4500, title: 'Silver Scholar III' }
        ]
      },
      {
        id: 'gold',
        name: 'Gold',
        title: 'Gold Scholar',
        minXp: 5500,
        maxXp: 9099,
        minLevel: 10,
        maxLevel: 12,
        colorHex: '#E9A73B',
        badgeBg: 'bg-amber-500/10 dark:bg-amber-950/60 border border-amber-500/40 text-amber-700 dark:text-amber-300',
        activeRing: 'ring-amber-500/50',
        accentColor: '#E9A73B',
        description: 'Advanced mastery in Kenyan CBC curriculum with consistent high-accuracy assessments.',
        perks: [
          'Honors Distinction Recognition',
          'Subject Distinction Badges on Profile'
        ],
        levelThresholds: [
          { level: 10, xp: 5500, title: 'Gold Scholar I' },
          { level: 11, xp: 6600, title: 'Gold Scholar II' },
          { level: 12, xp: 7800, title: 'Gold Scholar III' }
        ]
      },
      {
        id: 'platinum',
        name: 'Platinum',
        title: 'Platinum Scholar',
        minXp: 9100,
        maxXp: 13599,
        minLevel: 13,
        maxLevel: 15,
        colorHex: '#279E9A',
        badgeBg: 'bg-turquoise-500/10 dark:bg-turquoise-950/60 border border-turquoise-500/40 text-turquoise-700 dark:text-turquoise-300',
        activeRing: 'ring-turquoise-400',
        accentColor: '#279E9A',
        description: 'Elite secondary scholarship demonstrating mastery across national curriculum strands.',
        perks: [
          'KJSEA / KPSEA Assessment Predictor Engine',
          'Priority Revision Recommendations'
        ],
        levelThresholds: [
          { level: 13, xp: 9100, title: 'Platinum Scholar I' },
          { level: 14, xp: 10500, title: 'Platinum Scholar II' },
          { level: 15, xp: 12000, title: 'Platinum Scholar III' }
        ]
      },
      {
        id: 'diamond',
        name: 'Diamond',
        title: 'Diamond Scholar',
        minXp: 13600,
        maxXp: 18999,
        minLevel: 16,
        maxLevel: 18,
        colorHex: '#6495C8',
        badgeBg: 'bg-sky-500/10 dark:bg-sky-950/60 border border-sky-500/40 text-sky-700 dark:text-sky-300',
        activeRing: 'ring-sky-400',
        accentColor: '#6495C8',
        description: 'Exceptional intellectual rigour across challenging synoptic assessments.',
        perks: [
          'Custom Scholar Diamond Avatar Frame',
          'KICD National Curriculum Laurels'
        ],
        levelThresholds: [
          { level: 16, xp: 13600, title: 'Diamond Scholar I' },
          { level: 17, xp: 15300, title: 'Diamond Scholar II' },
          { level: 18, xp: 17100, title: 'Diamond Scholar III' }
        ]
      },
      {
        id: 'master',
        name: 'Master',
        title: 'Master Scholar',
        minXp: 19000,
        maxXp: 25999,
        minLevel: 19,
        maxLevel: 21,
        colorHex: '#7058B8',
        badgeBg: 'bg-purple-500/10 dark:bg-purple-950/60 border border-purple-500/40 text-purple-700 dark:text-purple-300',
        activeRing: 'ring-purple-400',
        accentColor: '#7058B8',
        description: 'Mastery across STEM and Humanities disciplines. Exemplary secondary scholarship.',
        perks: [
          'Verified CBC Distinction Recognition',
          'Master Scholar Academic Profile'
        ],
        levelThresholds: [
          { level: 19, xp: 19000, title: 'Master Scholar I' },
          { level: 20, xp: 21000, title: 'Master Scholar II' },
          { level: 21, xp: 23200, title: 'Master Scholar III' }
        ]
      },
      {
        id: 'paragon',
        name: 'Paragon',
        title: 'Paragon Scholar (Laureate)',
        minXp: 26000,
        maxXp: 999999,
        minLevel: 22,
        maxLevel: 30,
        colorHex: '#D97706',
        badgeBg: 'bg-amber-600/10 dark:bg-amber-950/70 border border-amber-500/50 text-amber-600 dark:text-amber-200',
        activeRing: 'ring-amber-400',
        accentColor: '#D97706',
        description: 'Supreme academic achievement across the Kenyan CBC curriculum.',
        perks: [
          'Laureate Roll of Honour',
          'National Scholar Trophy & Permanent Seal'
        ],
        levelThresholds: [
          { level: 22, xp: 26000, title: 'Paragon Laureate I' },
          { level: 23, xp: 29000, title: 'Paragon Laureate II' },
          { level: 24, xp: 32500, title: 'Paragon Laureate III' },
          { level: 25, xp: 36500, title: 'Paragon Laureate IV' }
        ]
      }
    ];

function getLevelAndRank(xp) {
      const safeXp = Math.max(0, Number(xp || 0));
      let activeTier = RANK_TIERS[0];
      let nextTier = RANK_TIERS[1];
      let currentLevel = 1;
      let currentLevelObj = activeTier.levelThresholds[0];
      let nextLevelObj = activeTier.levelThresholds[1] || { level: 2, xp: 250, title: 'Copper Scholar II' };

      // Flatten all level thresholds (strictly ascending cumulative XP)
      const allLevels = [];
      RANK_TIERS.forEach(t => {
        t.levelThresholds.forEach(lt => {
          allLevels.push({ ...lt, tier: t });
        });
      });

      for (let i = 0; i < allLevels.length; i++) {
        if (safeXp >= allLevels[i].xp) {
          currentLevel = allLevels[i].level;
          currentLevelObj = allLevels[i];
          activeTier = allLevels[i].tier;
          nextLevelObj = allLevels[i + 1] || {
            level: currentLevel + 1,
            xp: allLevels[i].xp + 4000,
            title: 'Paragon Laureate (Transcendent)'
          };
        } else {
          break;
        }
      }

      const tierIdx = RANK_TIERS.findIndex(t => t.id === activeTier.id);
      nextTier = RANK_TIERS[tierIdx + 1] || null;

      const currentLevelXp = currentLevelObj.xp;
      const nextLevelXp = nextLevelObj.xp;
      const levelSpan = Math.max(1, nextLevelXp - currentLevelXp);
      const xpInLevel = Math.max(0, safeXp - currentLevelXp);
      const progressPct = Math.min(100, Math.round((xpInLevel / levelSpan) * 100));
      const xpNeeded = Math.max(0, nextLevelXp - safeXp);
      const xpToNextTier = nextTier ? Math.max(0, nextTier.minXp - safeXp) : 0;

      return {
        xp,
        level: currentLevel,
        levelTitle: currentLevelObj.title,
        title: currentLevelObj.title,
        rankName: currentLevelObj.title,
        tier: activeTier.name,
        rankTier: activeTier.name,
        currentLevelXp,
        nextLevelXp,
        progressPct,
        xpNeeded,
        activeTier,
        nextTier,
        xpToNextTier
      };
    }

    // Render the Learner Hub Level, XP and Rank Progression Section

const ACHIEVEMENT_BADGES = [
      {
        id: 'maths-master',
        title: 'Mathematics Master',
        desc: 'Score 90%+ in Linear Equations & Commercial Math',
        subject: 'Mathematics',
        category: 'maths',
        tier: 'Gold',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0%',
        xpReward: 100,
        iconType: 'compass',
        criteria: 'Score 90%+ in Grade 8 Linear Equations and Commercial Arithmetic Diagnostic.'
      },
      {
        id: 'science-star',
        title: 'Integrated Science Luminary',
        desc: 'Master cell biology and mixture separation',
        subject: 'Integrated Science',
        category: 'science',
        tier: 'Gold',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0%',
        xpReward: 100,
        iconType: 'flask',
        criteria: 'Master Grade 8 Integrated Science strands: microscope cell identification, separating funnels, and heat transfer convection.'
      },
      {
        id: 'pretech-innovator',
        title: 'Pre-Technical Innovator',
        desc: 'Master workshop safety and precision tools',
        subject: 'Pre-Technical Studies',
        category: 'technical',
        tier: 'Bronze',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 5 topics',
        xpReward: 50,
        iconType: 'chip',
        criteria: 'Attain mastery in Vernier calliper precision readings, PPE workshop compliance, and Ohm\'s Law circuit calculations.'
      },
      {
        id: 'agribusiness-ace',
        title: 'Agribusiness & Soil Steward',
        desc: 'Master soil conservation & livestock parasite control',
        subject: 'Agriculture & Nutrition',
        category: 'practical',
        tier: 'Silver',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0%',
        xpReward: 75,
        iconType: 'leaf',
        criteria: 'Achieve 90%+ in soil terracing (Fanya Juu), vegetable nursery care, and livestock tick control methods.'
      },
      {
        id: 'english-scholar',
        title: 'English Eloquence',
        desc: 'Excel in reading comprehension & functional writing',
        subject: 'English',
        category: 'english',
        tier: 'Gold',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0%',
        xpReward: 100,
        iconType: 'quill',
        criteria: 'Master Grade 8 reading comprehension, formal letter formatting, active/passive voice, and oral narrative analysis.'
      },
      {
        id: 'kiswahili-bingwa',
        title: 'Kiswahili Bingwa',
        desc: 'Weka umahiri katika Ngeli za Nomino na Methali',
        subject: 'Kiswahili Sanifu',
        category: 'languages',
        tier: 'Gold',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0%',
        xpReward: 100,
        iconType: 'dialogue',
        criteria: 'Pata ufaulu wa juu katika upatanisho wa kisarufi (ngeli za nomino A-WA, KI-VI), nyakati na maana za methali za jamii.'
      },
      {
        id: 'constitutional-scholar',
        title: 'Constitutional Scholar',
        desc: 'Master Katiba ya Kenya 2010 & Devolution',
        subject: 'Social Studies',
        category: 'humanities',
        tier: 'Gold',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0%',
        xpReward: 100,
        iconType: 'column',
        criteria: 'Evaluate constitutional powers of the 3 arms of government, Chapter 4 Bill of Rights, and roles of the 47 county governments.'
      },
      {
        id: 'east-africa-geographer',
        title: 'East African Geographer',
        desc: 'Master physical landscapes & EAC integration',
        subject: 'Social Studies',
        category: 'humanities',
        tier: 'Silver',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0%',
        xpReward: 75,
        iconType: 'compass_rose',
        criteria: 'Demonstrate accurate mapping of Eastern African rift valley landforms, climate zones, and trade corridors across EAC partner states.'
      },
      {
        id: 'kjsea-readiness',
        title: 'KJSEA Distinction Candidate',
        desc: 'Attain Level 4 in Junior School national exam trial',
        subject: 'KJSEA Preparation',
        category: 'assessment',
        tier: 'Bronze',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 4 modules',
        xpReward: 50,
        iconType: 'crown',
        criteria: 'Score \'Exceeding Expectations\' on comprehensive timed Junior School summative assessment trial papers.'
      },
      {
        id: 'kpsea-foundation',
        title: 'KPSEA Foundation Star',
        desc: 'Complete upper primary bridge assessments',
        subject: 'KPSEA Preparation',
        category: 'assessment',
        tier: 'Bronze',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 20 tasks',
        xpReward: 50,
        iconType: 'reticle',
        criteria: 'Successfully bridge Upper Primary foundational numeracy and environmental competencies to Junior School standards.'
      },
      {
        id: 'consistent-learner',
        title: 'Consistent Learner',
        desc: 'Maintain a 14-day study streak',
        subject: 'General',
        category: 'general',
        tier: 'Platinum',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 14 days',
        xpReward: 150,
        iconType: 'streak',
        criteria: 'Maintain an active 14-day consecutive revision streak across all subjects.'
      },
      {
        id: 'perfect-score',
        title: 'Perfect Score',
        desc: 'Score 100% on diagnostic assessment',
        subject: 'General',
        category: 'general',
        tier: 'Diamond',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0%',
        xpReward: 200,
        iconType: 'bullseye',
        criteria: 'Answer every question with 100% accuracy on a timed CBC assessment checkpoint.'
      },
      {
        id: 'eagle-eye',
        title: 'Eagle Eye',
        desc: 'Solve 25 questions without hints',
        subject: 'General',
        category: 'general',
        tier: 'Silver',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 25 solved',
        xpReward: 75,
        iconType: 'reticle',
        criteria: 'Complete 25 consecutive diagnostic questions with zero teacher hint lookups.'
      },
      {
        id: 'planner-hero',
        title: 'Study Planner Hero',
        desc: 'Complete 10 scheduled study sessions',
        subject: 'General',
        category: 'general',
        tier: 'Gold',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 10 sessions',
        xpReward: 100,
        iconType: 'scroll',
        criteria: 'Complete 10 consecutive self-scheduled study sessions in your personal planner.'
      },
      {
        id: 'centennial-scholar',
        title: 'Centennial Scholar',
        desc: 'Solve 100 practice questions',
        subject: 'General',
        category: 'general',
        tier: 'Platinum',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 100 solved',
        xpReward: 150,
        iconType: 'centennial',
        criteria: 'Complete 100 authentic KICD/KNEC competency questions across all enrolled learning areas.'
      },
      {
        id: 'revision-champion',
        title: 'Revision Champion',
        desc: 'Complete 25 revision sessions',
        subject: 'General',
        category: 'general',
        tier: 'Diamond',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 25 sessions',
        xpReward: 200,
        iconType: 'crown',
        criteria: 'Complete 25 verified active recall revision sessions in Torch Grab.'
      },
      {
        id: 'level-20-legend',
        title: 'Level 20 Legend',
        desc: 'Reach Level 20 in Learner Hub',
        subject: 'General',
        category: 'general',
        tier: 'Diamond',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 20 levels',
        xpReward: 250,
        iconType: 'coronet',
        criteria: 'Attain 10,000+ total academic XP and reach elite Level 20 status.'
      },
      {
        id: 'grandmaster',
        title: 'Grandmaster',
        desc: 'Unlock 15 achievement badges',
        subject: 'General',
        category: 'general',
        tier: 'Diamond',
        status: 'locked',
        date: 'Locked',
        progress: 0,
        progressLabel: '0 of 15 badges',
        xpReward: 300,
        iconType: 'gryphon',
        criteria: 'Unlock 15 total achievement badges across subject mastery and study milestones.'
      }
    ];

    // Enrich badges with clean categoryGroup for filtering
    ACHIEVEMENT_BADGES.forEach(b => {
      b.unlocked = false;
      if (['consistent-learner', 'planner-hero', 'level-20-legend'].includes(b.id)) {
        b.categoryGroup = 'consistency';
      } else if (['revision-champion', 'kjsea-readiness', 'kpsea-foundation'].includes(b.id)) {
        b.categoryGroup = 'retention';
      } else if (['perfect-score', 'eagle-eye', 'centennial-scholar', 'grandmaster'].includes(b.id)) {
        b.categoryGroup = 'problem-solving';
      } else {
        b.categoryGroup = 'mastery';
      }
    });

function getAchievementBadgeSvg(b, size = 96, prefix = 'ach_') {
      const s = size;
      const uid = prefix + b.id.replace(/[^a-zA-Z0-9]/g, '_');
      const isLocked = b.status === 'locked';
      const isInProgress = b.status === 'in_progress';

      // High-Detail Volumetric Vector Symbol Renderer
      function renderSymbol(type, colorTone = 'gold') {
        switch (type) {
          case 'compass': // Mathematics
            return `
              <g filter="url(#drop_${uid})">
                <path d="M32 64 C40 68 60 68 68 64" stroke="#FDE68A" stroke-width="2.5" stroke-linecap="round" fill="none"/>
                <path d="M35 62 L35 66 M42 63 L42 67 M50 63.5 L50 68.5 M58 63 L58 67 M65 62 L65 66" stroke="#F59E0B" stroke-width="1.2"/>
                <path d="M50 25 L34 72 L32 75 L35 72 L49 28 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1"/>
                <path d="M50 25 L66 72 L68 75 L65 72 L51 28 Z" fill="#F59E0B" stroke="#78350F" stroke-width="1"/>
                <path d="M63 65 L67 74 L69 73 L65 64 Z" fill="#FFFFFF" opacity="0.9"/>
                <path d="M40 50 C44 42 56 42 60 50 C63 56 57 62 50 60" stroke="#FEF08A" stroke-width="1.4" stroke-dasharray="2.5 1.5" fill="none" opacity="0.85"/>
                <circle cx="50" cy="25" r="7" fill="url(#core_gold_${uid})" stroke="#FDE68A" stroke-width="1.6"/>
                <circle cx="50" cy="25" r="3.2" fill="#FFFFFF"/>
                <path d="M46 25 H54 M50 21 V29" stroke="#78350F" stroke-width="1"/>
              </g>
            `;

          case 'flask': // Chemistry
            return `
              <g filter="url(#drop_${uid})">
                <ellipse cx="50" cy="50" rx="26" ry="10" stroke="#5EEAD4" stroke-width="1.2" stroke-dasharray="4 2" fill="none" opacity="0.5" transform="rotate(-25 50 50)"/>
                <ellipse cx="50" cy="50" rx="26" ry="10" stroke="#5EEAD4" stroke-width="1.2" stroke-dasharray="4 2" fill="none" opacity="0.5" transform="rotate(25 50 50)"/>
                <path d="M44 24 H56 V36 L72 65 C74 69 71 74 66 74 H34 C29 74 26 69 28 65 L44 36 Z" fill="#042F2E" stroke="#5EEAD4" stroke-width="2.8"/>
                <path d="M31 66 L42 46 C45 48 55 48 58 46 L69 66 C70 68 68 72 65 72 H35 C32 72 30 68 31 66 Z" fill="url(#fluid_grad_${uid})"/>
                <circle cx="44" cy="62" r="3" fill="#A7F3D0" opacity="0.9"/>
                <circle cx="56" cy="58" r="2.2" fill="#CCFBF1" opacity="0.8"/>
                <circle cx="48" cy="52" r="1.8" fill="#FFFFFF" opacity="0.95"/>
                <circle cx="38" cy="60" r="1.5" fill="#5EEAD4" opacity="0.7"/>
                <path d="M42 24 H58" stroke="#CCFBF1" stroke-width="3" stroke-linecap="round"/>
                <path d="M33 66 L44 46" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
              </g>
            `;

          case 'atom': // Physics
            return `
              <g filter="url(#drop_${uid})">
                <path d="M28 73 C34 68 40 78 46 73 C52 68 58 78 64 73 C70 68 74 74 76 73" stroke="#BAE6FD" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.75"/>
                <ellipse cx="50" cy="48" rx="28" ry="11" stroke="#38BDF8" stroke-width="2.2" fill="none" opacity="0.85"/>
                <ellipse cx="50" cy="48" rx="28" ry="11" stroke="#38BDF8" stroke-width="2.2" fill="none" opacity="0.85" transform="rotate(60 50 48)"/>
                <ellipse cx="50" cy="48" rx="28" ry="11" stroke="#38BDF8" stroke-width="2.2" fill="none" opacity="0.85" transform="rotate(-60 50 48)"/>
                <circle cx="76" cy="48" r="2.8" fill="#FFFFFF" stroke="#0284C7" stroke-width="1"/>
                <circle cx="37" cy="27" r="2.8" fill="#FFFFFF" stroke="#0284C7" stroke-width="1"/>
                <circle cx="37" cy="69" r="2.8" fill="#FFFFFF" stroke="#0284C7" stroke-width="1"/>
                <circle cx="50" cy="48" r="7.5" fill="url(#nucl_grad_${uid})" stroke="#E0F2FE" stroke-width="1.8"/>
                <circle cx="48" cy="46" r="2.5" fill="#FFFFFF"/>
              </g>
            `;

          case 'dna': // Biology
            return `
              <g filter="url(#drop_${uid})">
                <path d="M28 50 C26 40 32 34 36 36 C34 44 32 48 28 50 Z" fill="#10B981" stroke="#A7F3D0" stroke-width="1"/>
                <path d="M72 50 C74 40 68 34 64 36 C66 44 68 48 72 50 Z" fill="#10B981" stroke="#A7F3D0" stroke-width="1"/>
                <line x1="39" y1="32" x2="61" y2="32" stroke="#6EE7B7" stroke-width="2.2" stroke-linecap="round"/>
                <line x1="42" y1="41" x2="58" y2="41" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
                <line x1="43" y1="50" x2="57" y2="50" stroke="#6EE7B7" stroke-width="2.2" stroke-linecap="round"/>
                <line x1="42" y1="59" x2="58" y2="59" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
                <line x1="39" y1="68" x2="61" y2="68" stroke="#6EE7B7" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M38 24 C58 35 58 45 38 56 C58 67 58 76 38 76" stroke="#34D399" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M62 24 C42 35 42 45 62 56 C42 67 42 76 62 76" stroke="#A7F3D0" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <circle cx="38" cy="24" r="2.8" fill="#FFFFFF"/>
                <circle cx="62" cy="24" r="2.8" fill="#FFFFFF"/>
                <circle cx="50" cy="50" r="3.2" fill="#E0F2FE"/>
                <circle cx="38" cy="76" r="2.8" fill="#FFFFFF"/>
                <circle cx="62" cy="76" r="2.8" fill="#FFFFFF"/>
              </g>
            `;

          case 'quill': // English Literature
            return `
              <g filter="url(#drop_${uid})">
                <path d="M30 68 C38 65 48 66 50 69 C52 66 62 65 70 68 V76 C62 73 52 74 50 77 C48 74 38 73 30 76 Z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
                <path d="M50 69 V77" stroke="#B45309" stroke-width="1.5"/>
                <path d="M34 71 H46 M34 73.5 H43 M54 71 H66 M57 73.5 H66" stroke="#92400E" stroke-width="1" stroke-linecap="round"/>
                <path d="M66 22 C56 26 48 38 42 56 L40 68 L44 65 C48 54 58 42 70 30 C72 26 70 20 66 22 Z" fill="#F43F5E" stroke="#FECDD3" stroke-width="2"/>
                <path d="M40 68 L37 72 L42 69 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1"/>
                <path d="M67 22 C57 32 50 46 41 68" stroke="#FFE4E6" stroke-width="1.6" stroke-linecap="round"/>
                <circle cx="36" cy="73.5" r="1.5" fill="#F59E0B"/>
              </g>
            `;

          case 'leaf': // Agriculture & Environmental Sciences
            return `
              <g filter="url(#drop_${uid})">
                <path d="M50 20 C65 20 78 33 78 50 C78 68 62 76 50 80 C38 76 22 68 22 50 C22 33 35 20 50 20 Z" fill="#047857" stroke="#A7F3D0" stroke-width="2.5"/>
                <path d="M50 24 V76" stroke="#6EE7B7" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M50 36 C58 32 66 34 70 38" stroke="#34D399" stroke-width="2" stroke-linecap="round" fill="none"/>
                <path d="M50 48 C42 44 34 46 30 50" stroke="#34D399" stroke-width="2" stroke-linecap="round" fill="none"/>
                <path d="M50 56 C58 52 64 54 68 58" stroke="#34D399" stroke-width="2" stroke-linecap="round" fill="none"/>
                <path d="M50 64 C44 61 36 63 32 66" stroke="#34D399" stroke-width="2" stroke-linecap="round" fill="none"/>
                <circle cx="50" cy="24" r="2.5" fill="#FDE68A"/>
              </g>
            `;

          case 'chip': // Computer Science
            return `
              <g filter="url(#drop_${uid})">
                <path d="M50 20 V28 M50 72 V80 M20 50 H28 M72 50 H80 M35 20 V28 M65 20 V28 M35 72 V80 M65 72 V80 M20 35 H28 M20 65 H28 M72 35 H80 M72 65 H80" stroke="#C084FC" stroke-width="2.2" stroke-linecap="round"/>
                <rect x="28" y="28" width="44" height="44" rx="8" fill="#1E1B4B" stroke="#A855F7" stroke-width="3"/>
                <rect x="36" y="36" width="28" height="28" rx="4" fill="#4C1D95" stroke="#E9D5FF" stroke-width="1.6"/>
                <polygon points="50,40 58,50 50,60 42,50" fill="#FDE68A" stroke="#F59E0B" stroke-width="1.4"/>
                <circle cx="50" cy="50" r="2.5" fill="#FFFFFF"/>
                <circle cx="38" cy="38" r="1.5" fill="#E9D5FF"/>
                <circle cx="62" cy="38" r="1.5" fill="#E9D5FF"/>
                <circle cx="38" cy="62" r="1.5" fill="#E9D5FF"/>
                <circle cx="62" cy="62" r="1.5" fill="#E9D5FF"/>
              </g>
            `;

          case 'column': // History
            return `
              <g filter="url(#drop_${uid})">
                <polygon points="50,22 28,32 72,32" fill="#FDE68A" stroke="#B45309" stroke-width="2"/>
                <circle cx="50" cy="28" r="2.5" fill="#B45309"/>
                <rect x="26" y="32" width="48" height="4.5" rx="1" fill="#FEF08A" stroke="#B45309" stroke-width="1.4"/>
                <path d="M31 36.5 V65 M34 36.5 V65" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M42 36.5 V65 M45 36.5 V65" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M55 36.5 V65 M58 36.5 V65" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M66 36.5 V65 M69 36.5 V65" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round"/>
                <rect x="27" y="65" width="46" height="3" fill="#FEF08A" stroke="#B45309" stroke-width="1.2"/>
                <rect x="25" y="68" width="50" height="3" fill="#FDE68A" stroke="#92400E" stroke-width="1.2"/>
                <rect x="23" y="71" width="54" height="4" rx="1" fill="#F59E0B" stroke="#78350F" stroke-width="1.4"/>
              </g>
            `;

          case 'dialogue': // Kiswahili Sanifu / CBC Languages
            return `
              <g filter="url(#drop_${uid})">
                <circle cx="50" cy="48" r="22" fill="#881337" stroke="#FDA4AF" stroke-width="2"/>
                <ellipse cx="50" cy="48" rx="12" ry="22" stroke="#FECDD3" stroke-width="1.2" fill="none" opacity="0.6"/>
                <line x1="28" y1="48" x2="72" y2="48" stroke="#FECDD3" stroke-width="1.2" opacity="0.6"/>
                <path d="M32 38 H54 C57 38 60 41 60 44 V50 C60 53 57 56 54 56 H42 L35 62 V56 H32 C29 56 26 53 26 50 V44 C26 41 29 38 32 38 Z" fill="#E11D48" stroke="#FFE4E6" stroke-width="1.8"/>
                <path d="M33 45 H53 M33 49 H47" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M46 54 H68 C71 54 74 57 74 60 V65 C74 68 71 71 68 71 H64 L59 76 V71 H46 C43 71 40 68 40 65 V60 C40 57 43 54 46 54 Z" fill="#BE123C" stroke="#FDE047" stroke-width="1.6"/>
                <path d="M47 61 H67 M47 65 H60" stroke="#FEF08A" stroke-width="1.6" stroke-linecap="round"/>
              </g>
            `;

          case 'compass_rose': // Geography
            return `
              <g filter="url(#drop_${uid})">
                <circle cx="50" cy="50" r="25" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="2.5 2.5" fill="none"/>
                <circle cx="50" cy="50" r="18" stroke="#CBD5E1" stroke-width="1" fill="none" opacity="0.5"/>
                <polygon points="50,20 54,46 50,50" fill="#FFFFFF"/>
                <polygon points="50,20 46,46 50,50" fill="#64748B"/>
                <polygon points="50,80 46,54 50,50" fill="#FFFFFF"/>
                <polygon points="50,80 54,54 50,50" fill="#64748B"/>
                <polygon points="80,50 54,54 50,50" fill="#FFFFFF"/>
                <polygon points="80,50 54,46 50,50" fill="#64748B"/>
                <polygon points="20,50 46,46 50,50" fill="#FFFFFF"/>
                <polygon points="20,50 46,54 50,50" fill="#64748B"/>
                <polygon points="71,29 50,50 54,46" fill="#CBD5E1"/>
                <polygon points="71,71 50,50 54,54" fill="#94A3B8"/>
                <polygon points="29,71 50,50 46,54" fill="#CBD5E1"/>
                <polygon points="29,29 50,50 46,46" fill="#94A3B8"/>
                <circle cx="50" cy="50" r="4.5" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1.5"/>
              </g>
            `;

          case 'fleur': // French
            return `
              <g filter="url(#drop_${uid})">
                <path d="M50 20 C46 32 42 42 42 54 C46 52 54 52 58 54 C58 42 54 32 50 20 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1.8"/>
                <path d="M50 22 V52" stroke="#FFFFFF" stroke-width="1.4" opacity="0.8"/>
                <path d="M42 50 C36 44 26 42 24 50 C22 58 34 60 40 56 C38 60 38 66 40 70 C42 66 42 58 42 50 Z" fill="#F59E0B" stroke="#92400E" stroke-width="1.6"/>
                <path d="M58 50 C64 44 74 42 76 50 C78 58 66 60 60 56 C62 60 62 66 60 70 C58 66 58 58 58 50 Z" fill="#F59E0B" stroke="#92400E" stroke-width="1.6"/>
                <path d="M44 64 C47 72 50 78 50 78 C50 78 53 72 56 64 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1.6"/>
                <rect x="36" y="54" width="28" height="6" rx="2" fill="#FEF08A" stroke="#78350F" stroke-width="1.6"/>
                <circle cx="50" cy="57" r="1.8" fill="#B45309"/>
              </g>
            `;

          case 'streak': // Consistent Learner / Streaks
            return `
              <g filter="url(#drop_${uid})">
                <path d="M28 54 C26 44 32 38 36 40 C34 48 32 52 28 54 Z" fill="#F97316" stroke="#FFEDD5" stroke-width="1"/>
                <path d="M72 54 C74 44 68 38 64 40 C66 48 68 52 72 54 Z" fill="#F97316" stroke="#FFEDD5" stroke-width="1"/>
                <path d="M46 56 L44 76 H56 L54 56 Z" fill="url(#core_gold_${uid})" stroke="#B45309" stroke-width="1.8"/>
                <rect x="42" y="53" width="16" height="5" rx="1.5" fill="#FEF08A" stroke="#78350F" stroke-width="1.4"/>
                <path d="M50 18 C40 28 34 38 34 48 C34 56 41 60 50 60 C59 60 66 56 66 48 C66 38 60 28 50 18 Z" fill="url(#flame_outer_${uid})" stroke="#FFEDD5" stroke-width="1.8"/>
                <path d="M50 30 C45 36 42 42 42 49 C42 54 45 56 50 56 C55 56 58 54 58 49 C58 42 55 36 50 30 Z" fill="#FEF08A"/>
                <circle cx="50" cy="48" r="4" fill="#FFFFFF"/>
              </g>
            `;

          case 'bullseye': // Perfect Score
            return `
              <g filter="url(#drop_${uid})">
                <circle cx="50" cy="50" r="26" stroke="#38BDF8" stroke-width="2.6" fill="none"/>
                <circle cx="50" cy="50" r="18" stroke="#BAE6FD" stroke-width="2.2" fill="none"/>
                <circle cx="50" cy="50" r="10" stroke="#0284C7" stroke-width="2" fill="#0C4A6E"/>
                <circle cx="50" cy="50" r="4.5" fill="#FFFFFF"/>
                <line x1="50" y1="18" x2="50" y2="28" stroke="#7DD3FC" stroke-width="2.5" stroke-linecap="round"/>
                <line x1="50" y1="72" x2="50" y2="82" stroke="#7DD3FC" stroke-width="2.5" stroke-linecap="round"/>
                <line x1="18" y1="50" x2="28" y2="50" stroke="#7DD3FC" stroke-width="2.5" stroke-linecap="round"/>
                <line x1="72" y1="50" x2="82" y2="50" stroke="#7DD3FC" stroke-width="2.5" stroke-linecap="round"/>
                <polygon points="50,14 52,18 50,22 48,18" fill="#FFFFFF"/>
                <polygon points="50,78 52,82 50,86 48,82" fill="#FFFFFF"/>
                <polygon points="14,50 18,52 22,50 18,48" fill="#FFFFFF"/>
                <polygon points="78,50 82,52 86,50 82,48" fill="#FFFFFF"/>
              </g>
            `;

          case 'reticle': // Eagle Eye
            return `
              <g filter="url(#drop_${uid})">
                <circle cx="50" cy="50" r="26" stroke="#CBD5E1" stroke-width="2.4" fill="none"/>
                <circle cx="50" cy="50" r="22" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>
                <polygon points="50,20 52,24 50,28 48,24" fill="#FFFFFF"/>
                <polygon points="50,72 52,76 50,80 48,76" fill="#FFFFFF"/>
                <polygon points="20,50 24,52 28,50 24,48" fill="#FFFFFF"/>
                <polygon points="72,50 76,52 80,50 76,48" fill="#FFFFFF"/>
                <circle cx="50" cy="50" r="10" stroke="#38BDF8" stroke-width="2" fill="none"/>
                <circle cx="50" cy="50" r="3" fill="#38BDF8"/>
                <line x1="28" y1="50" x2="44" y2="50" stroke="#E2E8F0" stroke-width="2"/>
                <line x1="56" y1="50" x2="72" y2="50" stroke="#E2E8F0" stroke-width="2"/>
                <line x1="50" y1="28" x2="50" y2="44" stroke="#E2E8F0" stroke-width="2"/>
                <line x1="50" y1="56" x2="50" y2="72" stroke="#E2E8F0" stroke-width="2"/>
              </g>
            `;

          case 'scroll': // Homework Hero
            return `
              <g filter="url(#drop_${uid})">
                <path d="M26 40 C26 36 34 32 50 32 C66 32 74 36 74 40 L70 64 C70 68 62 72 46 72 C30 72 22 68 22 64 Z" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
                <rect x="44" y="34" width="12" height="36" fill="#DC2626" stroke="#991B1B" stroke-width="1.2"/>
                <polygon points="45,70 41,84 48,80 50,84 48,70" fill="#EF4444" stroke="#991B1B" stroke-width="1"/>
                <polygon points="55,70 59,84 52,80 50,84 52,70" fill="#B91C1C" stroke="#7F1D1D" stroke-width="1"/>
                <circle cx="50" cy="52" r="8.5" fill="#B91C1C" stroke="#FEF08A" stroke-width="1.8"/>
                <path d="M47 52 L49 54 L53 50" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </g>
            `;

          case 'centennial': // Centennial Scholar (100)
            return `
              <g filter="url(#drop_${uid})">
                <line x1="50" y1="20" x2="50" y2="26" stroke="#E2E8F0" stroke-width="2" stroke-linecap="round"/>
                <line x1="50" y1="74" x2="50" y2="80" stroke="#E2E8F0" stroke-width="2" stroke-linecap="round"/>
                <line x1="20" y1="50" x2="26" y2="50" stroke="#E2E8F0" stroke-width="2" stroke-linecap="round"/>
                <line x1="74" y1="50" x2="80" y2="50" stroke="#E2E8F0" stroke-width="2" stroke-linecap="round"/>
                <path d="M30 64 C26 56 26 44 32 36" stroke="#94A3B8" stroke-width="2" fill="none" stroke-linecap="round"/>
                <path d="M70 64 C74 56 74 44 68 36" stroke="#94A3B8" stroke-width="2" fill="none" stroke-linecap="round"/>
                <path d="M64 34 C58 26 42 26 36 34 C28 44 28 56 36 66 C42 74 58 74 64 66 L58 60 C54 65 44 65 40 60 C35 54 35 46 40 40 C44 35 54 35 58 40 Z" fill="#FFFFFF" stroke="#64748B" stroke-width="2.4"/>
                <rect x="40" y="47" width="20" height="7" rx="2" fill="#1E293B" stroke="#94A3B8" stroke-width="1"/>
                <text x="50" y="52.5" font-family="monospace" font-size="5" font-weight="900" fill="#38BDF8" text-anchor="middle">100</text>
              </g>
            `;

          case 'crown': // Revision Champion
            return `
              <g filter="url(#drop_${uid})">
                <line x1="30" y1="74" x2="70" y2="34" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
                <line x1="70" y1="74" x2="30" y2="34" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
                <circle cx="28" cy="32" r="4" fill="#F59E0B"/>
                <circle cx="72" cy="32" r="4" fill="#F59E0B"/>
                <path d="M30 52 C34 40 44 34 50 34 C56 34 66 40 70 52 C64 56 58 56 50 56 C42 56 36 56 30 52 Z" fill="#FDE68A" stroke="#B45309" stroke-width="2"/>
                <circle cx="38" cy="48" r="2.2" fill="#38BDF8" stroke="#0284C7" stroke-width="1"/>
                <circle cx="50" cy="46" r="3" fill="#EF4444" stroke="#991B1B" stroke-width="1"/>
                <circle cx="62" cy="48" r="2.2" fill="#38BDF8" stroke="#0284C7" stroke-width="1"/>
              </g>
            `;

          case 'coronet': // Level 20 Legend
            return `
              <g filter="url(#drop_${uid})">
                <rect x="26" y="62" width="48" height="8" rx="2" fill="#1E293B" stroke="#FDE68A" stroke-width="1.8"/>
                <circle cx="32" cy="66" r="1.5" fill="#FFFFFF"/>
                <circle cx="41" cy="66" r="1.5" fill="#FFFFFF"/>
                <circle cx="50" cy="66" r="1.5" fill="#FFFFFF"/>
                <circle cx="59" cy="66" r="1.5" fill="#FFFFFF"/>
                <circle cx="68" cy="66" r="1.5" fill="#FFFFFF"/>
                <polygon points="28,62 30,42 36,56 44,36 50,54 56,36 64,56 70,42 72,62" fill="url(#core_gold_${uid})" stroke="#B45309" stroke-width="2"/>
                <circle cx="30" cy="42" r="2.5" fill="#FFFFFF" stroke="#D97706" stroke-width="1"/>
                <circle cx="44" cy="36" r="2.8" fill="#FFFFFF" stroke="#D97706" stroke-width="1"/>
                <circle cx="56" cy="36" r="2.8" fill="#FFFFFF" stroke="#D97706" stroke-width="1"/>
                <circle cx="70" cy="42" r="2.5" fill="#FFFFFF" stroke="#D97706" stroke-width="1"/>
                <polygon points="50,22 52,26 55,25 53,28 56,30 52,31 50,35 48,31 44,30 47,28 45,25 48,26" fill="#FDE68A" stroke="#78350F" stroke-width="1"/>
                <polygon points="50,48 54,54 50,60 46,54" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1.2"/>
              </g>
            `;

          case 'gryphon': // Grandmaster
            return `
              <g filter="url(#drop_${uid})">
                <polygon points="50,18 52,23 57,20 54,25 59,27 54,30 57,34 52,32 50,37 48,32 43,34 46,30 41,27 46,25 43,20 48,23" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1"/>
                <path d="M50 44 C44 32 30 28 22 36 C24 46 32 56 46 62 Z" fill="#0284C7" stroke="#7DD3FC" stroke-width="2"/>
                <path d="M50 44 C56 32 70 28 78 36 C76 46 68 56 54 62 Z" fill="#0284C7" stroke="#7DD3FC" stroke-width="2"/>
                <path d="M26 38 C32 46 40 52 46 56" stroke="#BAE6FD" stroke-width="1.5" fill="none"/>
                <path d="M74 38 C68 46 60 52 54 56" stroke="#BAE6FD" stroke-width="1.5" fill="none"/>
                <path d="M46 38 C46 32 50 30 53 32 L58 35 L53 38 L54 44 C50 46 46 44 46 38 Z" fill="#E0F2FE" stroke="#0369A1" stroke-width="1.4"/>
                <polygon points="50,56 60,64 50,78 40,64" fill="#0C4A6E" stroke="#38BDF8" stroke-width="1.8"/>
                <circle cx="50" cy="65" r="3" fill="#FFFFFF"/>
              </g>
            `;

          case 'star': // First Adventure Star / Primary Star Milestone
            return `
              <g filter="url(#drop_${uid})">
                <polygon points="50,19 58.6,37.8 79,40.4 64,54.4 67.8,74.8 50,64.8 32.2,74.8 36,54.4 21,40.4 41.4,37.8" fill="#FDE047" stroke="#B45309" stroke-width="2.6" stroke-linejoin="round"/>
                <polygon points="50,28 55.2,39.8 68,41.4 58.6,50.2 61,62.8 50,56.6 39,62.8 41.4,50.2 32,41.4 44.8,39.8" fill="#FEF9C3" opacity="0.7"/>
                <circle cx="50" cy="49" r="4" fill="#FFFFFF" opacity="0.85"/>
              </g>
            `;

          case 'sparkles': // Creative Star / Creative Talent
            return `
              <g filter="url(#drop_${uid})">
                <path d="M50 20 L55.5 41.5 L77 47 L55.5 52.5 L50 74 L44.5 52.5 L23 47 L44.5 41.5 Z" fill="#F472B6" stroke="#BE185D" stroke-width="2.2" stroke-linejoin="round"/>
                <path d="M50 30 L53 44 L67 47 L53 50 L50 64 L47 50 L33 47 L47 44 Z" fill="#FDE68A"/>
                <path d="M72 23 L74 29 L80 31 L74 33 L72 39 L70 33 L64 31 L70 29 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="1"/>
                <path d="M28 58 L29.8 63 L35 64.8 L29.8 66.6 L28 72 L26.2 66.6 L21 64.8 L26.2 63 Z" fill="#34D399" stroke="#047857" stroke-width="1"/>
              </g>
            `;

          case 'heart': // Kind Heart Star / Values Champion
            return `
              <g filter="url(#drop_${uid})">
                <path d="M50 74 C47 71 24 56 24 40 C24 30 31.5 23 40 23 C45 23 48.5 25.8 50 29.5 C51.5 25.8 55 23 60 23 C68.5 23 76 30 76 40 C76 56 53 71 50 74 Z" fill="#FB7185" stroke="#BE123C" stroke-width="2.6" stroke-linejoin="round"/>
                <path d="M35 35 C35 31.5 38 29 41.5 29" stroke="#FFE4E6" stroke-width="2.6" stroke-linecap="round"/>
                <polygon points="50,40 52.2,45 57.5,45.6 53.5,49.2 54.6,54.4 50,51.8 45.4,54.4 46.5,49.2 42.5,45.6 47.8,45" fill="#FEF08A"/>
              </g>
            `;

          default:
            return `<polygon points="50,20 58,38 78,40.5 63.5,54 67,74 50,64.5 33,74 36.5,54 22,40.5 42,38" fill="#FDE047" stroke="#B45309" stroke-width="2.4" stroke-linejoin="round"/>`;
        }
      }

      // 1. LOCKED BADGE: Stealth Matte Titanium / Tungsten Chassis with Padlock
      if (isLocked) {
        return `
          <svg width="${s}" height="${s}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="lrim_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#64748B"/>
                <stop offset="35%" stop-color="#334155"/>
                <stop offset="70%" stop-color="#1E293B"/>
                <stop offset="100%" stop-color="#0F172A"/>
              </linearGradient>
              <filter id="drop_${uid}" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.6"/>
              </filter>
            </defs>
            <polygon points="50,6 84,18 92,50 84,82 50,94 16,82 8,50 16,18" fill="#0B1120" stroke="url(#lrim_${uid})" stroke-width="3.6" filter="url(#drop_${uid})"/>
            <polygon points="50,12 80,22 86,50 80,78 50,88 20,78 14,50 20,22" fill="#1E293B" stroke="#475569" stroke-width="1.4"/>
            <circle cx="50" cy="10" r="1.8" fill="#64748B"/>
            <circle cx="82" cy="20" r="1.8" fill="#64748B"/>
            <circle cx="88" cy="50" r="1.8" fill="#64748B"/>
            <circle cx="82" cy="80" r="1.8" fill="#64748B"/>
            <circle cx="50" cy="90" r="1.8" fill="#64748B"/>
            <circle cx="18" cy="80" r="1.8" fill="#64748B"/>
            <circle cx="12" cy="50" r="1.8" fill="#64748B"/>
            <circle cx="18" cy="20" r="1.8" fill="#64748B"/>
            <circle cx="50" cy="50" r="28" fill="#0F172A" stroke="#334155" stroke-width="1.5"/>
            <g opacity="0.22" filter="grayscale(100%)">
              ${renderSymbol(b.iconType, 'locked')}
            </g>
            <g transform="translate(34, 34)" filter="url(#drop_${uid})">
              <path d="M10 18 V10 C10 4.5 22 4.5 22 10 V18" stroke="#E2E8F0" stroke-width="3.6" stroke-linecap="round" fill="none"/>
              <rect x="5" y="16" width="22" height="18" rx="4" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
              <rect x="7" y="18" width="18" height="14" rx="2" fill="#0F172A"/>
              <circle cx="16" cy="23" r="2.5" fill="#94A3B8"/>
              <path d="M16 25 V28" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
              <circle cx="23" cy="20" r="1" fill="#F59E0B"/>
            </g>
          </svg>
        `;
      }

      // 2. UNLOCKED / IN PROGRESS: METALLIC FINISHES ACCORDING TO TIER
      const commonDefs = `
        <filter id="drop_${uid}" x="-12%" y="-12%" width="124%" height="124%">
          <feDropShadow dx="0" dy="3.5" stdDeviation="3.5" flood-color="#000000" flood-opacity="0.45"/>
        </filter>
        <linearGradient id="prog_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#818CF8"/>
        </linearGradient>
        <linearGradient id="fluid_grad_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2DD4BF"/>
          <stop offset="100%" stop-color="#0F766E"/>
        </linearGradient>
        <radialGradient id="nucl_grad_${uid}" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="40%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#0284C7"/>
        </radialGradient>
        <radialGradient id="core_gold_${uid}" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="45%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#B45309"/>
        </radialGradient>
        <linearGradient id="flame_outer_${uid}" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#DC2626"/>
          <stop offset="50%" stop-color="#EA580C"/>
          <stop offset="100%" stop-color="#FDE047"/>
        </linearGradient>
      `;

      const progressRing = isInProgress ? `
        <circle cx="50" cy="50" r="45" stroke="#0F172A" stroke-width="4.5" fill="none" opacity="0.65"/>
        <circle cx="50" cy="50" r="45" stroke="url(#prog_${uid})" stroke-width="4.5" stroke-linecap="round" fill="none" stroke-dasharray="283" stroke-dashoffset="${283 * (1 - b.progress/100)}" transform="rotate(-90 50 50)"/>
        <g transform="translate(37, 85)">
          <rect x="0" y="0" width="26" height="11" rx="5.5" fill="#0F172A" stroke="#38BDF8" stroke-width="1.2"/>
          <text x="13" y="8" font-family="monospace" font-size="6.5" font-weight="900" fill="#38BDF8" text-anchor="middle">${b.progress}%</text>
        </g>
      ` : '';

      switch (b.tier) {
        case 'Diamond':
          return `
            <svg width="${s}" height="${s}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                ${commonDefs}
                <linearGradient id="diam_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FFFFFF"/>
                  <stop offset="25%" stop-color="#E0F2FE"/>
                  <stop offset="50%" stop-color="#38BDF8"/>
                  <stop offset="80%" stop-color="#0284C7"/>
                  <stop offset="100%" stop-color="#0C4A6E"/>
                </linearGradient>
                <radialGradient id="diam_core_${uid}" cx="50%" cy="35%" r="65%">
                  <stop offset="0%" stop-color="#0C4A6E"/>
                  <stop offset="70%" stop-color="#082F49"/>
                  <stop offset="100%" stop-color="#031E30"/>
                </radialGradient>
              </defs>
              <polygon points="50,4 82,16 96,50 82,84 50,96 18,84 4,50 18,16" fill="url(#diam_core_${uid})" stroke="url(#diam_${uid})" stroke-width="3.8" filter="url(#drop_${uid})"/>
              <polygon points="50,10 76,20 88,50 76,80 50,90 24,80 12,50 24,20" fill="#0C4A6E" stroke="#38BDF8" stroke-width="1.2" opacity="0.75"/>
              <line x1="50" y1="4" x2="50" y2="20" stroke="#FFFFFF" stroke-width="1.2" opacity="0.8"/>
              <line x1="96" y1="50" x2="76" y2="50" stroke="#FFFFFF" stroke-width="1.2" opacity="0.8"/>
              <line x1="50" y1="96" x2="50" y2="80" stroke="#FFFFFF" stroke-width="1.2" opacity="0.8"/>
              <line x1="4" y1="50" x2="24" y2="50" stroke="#FFFFFF" stroke-width="1.2" opacity="0.8"/>
              <circle cx="50" cy="50" r="29" fill="url(#diam_core_${uid})" stroke="#38BDF8" stroke-width="1.6"/>
              <path d="M26 24 C38 14 62 14 74 24" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
              <polygon points="50,2 52,5 50,8 48,5" fill="#FFFFFF"/>
              <polygon points="98,50 95,52 92,50 95,48" fill="#FFFFFF"/>
              <polygon points="50,98 52,95 50,92 48,95" fill="#FFFFFF"/>
              <polygon points="2,50 5,52 8,50 5,48" fill="#FFFFFF"/>
              ${renderSymbol(b.iconType, 'diamond')}
              ${progressRing}
            </svg>
          `;

        case 'Platinum':
          return `
            <svg width="${s}" height="${s}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                ${commonDefs}
                <linearGradient id="plat_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FFFFFF"/>
                  <stop offset="25%" stop-color="#F1F5F9"/>
                  <stop offset="55%" stop-color="#CBD5E1"/>
                  <stop offset="85%" stop-color="#64748B"/>
                  <stop offset="100%" stop-color="#334155"/>
                </linearGradient>
                <radialGradient id="plat_core_${uid}" cx="50%" cy="35%" r="65%">
                  <stop offset="0%" stop-color="#334155"/>
                  <stop offset="65%" stop-color="#1E293B"/>
                  <stop offset="100%" stop-color="#0F172A"/>
                </radialGradient>
              </defs>
              <polygon points="50,4 58,16 72,10 76,24 90,28 86,42 98,50 86,58 90,72 76,76 72,90 58,84 50,96 42,84 28,90 24,76 10,72 14,58 2,50 14,42 10,28 24,24 28,10 42,16" fill="url(#plat_core_${uid})" stroke="url(#plat_${uid})" stroke-width="3.2" filter="url(#drop_${uid})"/>
              <circle cx="50" cy="50" r="32" fill="url(#plat_core_${uid})" stroke="#E2E8F0" stroke-width="2"/>
              <circle cx="50" cy="50" r="28" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="3 2" fill="none"/>
              <circle cx="50" cy="50" r="25" fill="#0F172A" stroke="#64748B" stroke-width="1.2"/>
              <path d="M28 26 C40 18 60 18 72 26" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>
              ${renderSymbol(b.iconType, 'platinum')}
              ${progressRing}
            </svg>
          `;

        case 'Gold':
          return `
            <svg width="${s}" height="${s}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                ${commonDefs}
                <linearGradient id="gold_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FFFBEB"/>
                  <stop offset="25%" stop-color="#FEF08A"/>
                  <stop offset="50%" stop-color="#F59E0B"/>
                  <stop offset="75%" stop-color="#D97706"/>
                  <stop offset="90%" stop-color="#B45309"/>
                  <stop offset="100%" stop-color="#78350F"/>
                </linearGradient>
                <radialGradient id="gold_core_${uid}" cx="50%" cy="30%" r="70%">
                  <stop offset="0%" stop-color="#261204"/>
                  <stop offset="60%" stop-color="#180A02"/>
                  <stop offset="100%" stop-color="#0C0401"/>
                </radialGradient>
              </defs>
              <g filter="url(#drop_${uid})">
                <path d="M22 68 C16 60 14 44 22 30" stroke="#D97706" stroke-width="2" fill="none"/>
                <path d="M18 36 C14 34 14 28 20 28 C22 34 20 36 18 36 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1"/>
                <path d="M15 48 C11 46 11 40 17 40 C19 46 17 48 15 48 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1"/>
                <path d="M17 60 C13 58 13 52 19 52 C21 58 19 60 17 60 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1"/>
                <path d="M78 68 C84 60 86 44 78 30" stroke="#D97706" stroke-width="2" fill="none"/>
                <path d="M82 36 C86 34 86 28 80 28 C78 34 80 36 82 36 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1"/>
                <path d="M85 48 C89 46 89 40 83 40 C81 46 83 48 85 48 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1"/>
                <path d="M83 60 C87 58 87 52 81 52 C79 58 81 60 83 60 Z" fill="#FDE68A" stroke="#B45309" stroke-width="1"/>
                <polygon points="50,78 44,88 50,85 56,88" fill="#F59E0B" stroke="#92400E" stroke-width="1.2"/>
              </g>
              <circle cx="50" cy="50" r="36" fill="url(#gold_core_${uid})" stroke="url(#gold_${uid})" stroke-width="4.2" filter="url(#drop_${uid})"/>
              <circle cx="50" cy="50" r="31" stroke="#FEF08A" stroke-width="1.4" stroke-dasharray="3 3.1" fill="none"/>
              <circle cx="50" cy="50" r="28" fill="#1C0E05" stroke="#B45309" stroke-width="1.4"/>
              <path d="M26 32 C38 20 62 20 74 32" stroke="#FEF08A" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
              ${renderSymbol(b.iconType, 'gold')}
              ${progressRing}
            </svg>
          `;

        case 'Silver':
          return `
            <svg width="${s}" height="${s}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                ${commonDefs}
                <linearGradient id="silv_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FFFFFF"/>
                  <stop offset="30%" stop-color="#E2E8F0"/>
                  <stop offset="65%" stop-color="#94A3B8"/>
                  <stop offset="85%" stop-color="#475569"/>
                  <stop offset="100%" stop-color="#1E293B"/>
                </linearGradient>
                <radialGradient id="silv_core_${uid}" cx="50%" cy="30%" r="70%">
                  <stop offset="0%" stop-color="#1E293B"/>
                  <stop offset="70%" stop-color="#0F172A"/>
                  <stop offset="100%" stop-color="#020617"/>
                </radialGradient>
              </defs>
              <path d="M50 6 L88 20 V56 C88 78 70 94 50 100 C30 94 12 78 12 56 V20 Z" fill="url(#silv_core_${uid})" stroke="url(#silv_${uid})" stroke-width="3.8" filter="url(#drop_${uid})"/>
              <path d="M50 12 L82 24 V54 C82 72 66 86 50 92 C34 86 18 72 18 54 V24 Z" fill="#1E293B" stroke="#CBD5E1" stroke-width="1.4"/>
              <circle cx="50" cy="12" r="1.8" fill="#FFFFFF"/>
              <circle cx="82" cy="24" r="1.8" fill="#FFFFFF"/>
              <circle cx="82" cy="54" r="1.8" fill="#FFFFFF"/>
              <circle cx="50" cy="92" r="1.8" fill="#FFFFFF"/>
              <circle cx="18" cy="54" r="1.8" fill="#FFFFFF"/>
              <circle cx="18" cy="24" r="1.8" fill="#FFFFFF"/>
              <circle cx="50" cy="48" r="26" fill="#0F172A" stroke="#64748B" stroke-width="1.4"/>
              <path d="M26 26 L50 14 L74 26" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>
              ${renderSymbol(b.iconType, 'silver')}
              ${progressRing}
            </svg>
          `;

        case 'Bronze':
        default:
          return `
            <svg width="${s}" height="${s}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                ${commonDefs}
                <linearGradient id="bronz_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FFEDD5"/>
                  <stop offset="25%" stop-color="#FED7AA"/>
                  <stop offset="50%" stop-color="#FB923C"/>
                  <stop offset="75%" stop-color="#EA580C"/>
                  <stop offset="90%" stop-color="#9A3412"/>
                  <stop offset="100%" stop-color="#431407"/>
                </linearGradient>
                <radialGradient id="bronz_core_${uid}" cx="50%" cy="30%" r="70%">
                  <stop offset="0%" stop-color="#321408"/>
                  <stop offset="65%" stop-color="#1F0A03"/>
                  <stop offset="100%" stop-color="#0F0501"/>
                </radialGradient>
              </defs>
              <circle cx="50" cy="50" r="37" fill="url(#bronz_core_${uid})" stroke="url(#bronz_${uid})" stroke-width="4.2" filter="url(#drop_${uid})"/>
              <circle cx="50" cy="50" r="32" stroke="#FB923C" stroke-width="1.5" stroke-dasharray="3 2.5" fill="none"/>
              <circle cx="50" cy="50" r="29" fill="#1C0902" stroke="#9A3412" stroke-width="1.4"/>
              <path d="M26 32 C38 22 62 22 74 32" stroke="#FFEDD5" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>
              ${renderSymbol(b.iconType, 'bronze')}
              ${progressRing}
            </svg>
          `;
      }
    }

// Anti-Exploit XP Awarding Function with Single-Claim Protection
function awardLearnerXp(profile, amount, activityId, reason = '') {
  if (!profile) return { awarded: false, error: 'No profile' };
  if (!profile.claimedActivities) profile.claimedActivities = [];
  if (!profile.unlockedAchievements) profile.unlockedAchievements = [];

  // Single-Claim Protection Check
  if (activityId && profile.claimedActivities.includes(activityId)) {
    const currentRank = getLevelAndRank(profile.totalXp || 0);
    return {
      awarded: false,
      duplicate: true,
      message: 'Activity reward already claimed previously.',
      totalXp: profile.totalXp,
      level: currentRank.level,
      levelTitle: currentRank.levelTitle,
      rank: currentRank
    };
  }

  const oldXp = profile.totalXp || 0;
  const oldRank = getLevelAndRank(oldXp);
  const newXp = oldXp + amount;
  profile.totalXp = newXp;

  if (activityId) {
    profile.claimedActivities.push(activityId);
  }

  const newRank = getLevelAndRank(newXp);
  profile.level = newRank.level;
  profile.levelTitle = newRank.levelTitle;
  profile.xpToNextLevel = newRank.nextLevelXp;

  let levelUp = null;
  if (newRank.level > oldRank.level) {
    levelUp = {
      oldLevel: oldRank.level,
      newLevel: newRank.level,
      newTier: newRank.activeTier.name,
      rankTitle: newRank.levelTitle,
      xpGained: amount
    };
  }

  // Check Newly Unlocked Achievements
  const newlyUnlocked = [];
  ACHIEVEMENT_BADGES.forEach(badge => {
    if (!profile.unlockedAchievements.includes(badge.id)) {
      let isUnlocked = false;
      if (badge.id === 'consistent-learner' && (profile.streakDays || 0) >= 14) isUnlocked = true;
      if (badge.id === 'centennial-scholar' && (profile.questionAttempts?.length || 0) >= 100) isUnlocked = true;
      if (badge.id === 'level-20-legend' && newRank.level >= 20) isUnlocked = true;
      if (badge.id === 'planner-hero' && (profile.completedPlannerSessions || 0) >= 10) isUnlocked = true;
      if (badge.id === 'maths-master' && (profile.subjectMastery?.maths || 0) >= 90) isUnlocked = true;
      if (badge.id === 'algorithm-ace' && (profile.completedProjects || 0) >= 3) isUnlocked = true;
      if (badge.id === 'revision-champion' && (profile.studySessions?.length || 0) >= 25) isUnlocked = true;
      
      if (isUnlocked) {
        profile.unlockedAchievements.push(badge.id);
        newlyUnlocked.push(badge);
      }
    }
  });

  return {
    awarded: true,
    xpEarned: amount,
    oldXp,
    totalXp: newXp,
    level: newRank.level,
    levelTitle: newRank.levelTitle,
    rank: newRank,
    levelUp,
    newlyUnlocked
  };
}

// Qualifying Learning Activity Recorder (Timezone-Aware: Africa/Nairobi)
function recordQualifyingActivity(profile, activityType, durationMinutes = 20) {
  if (!profile) return;
  let today = new Date().toISOString().split('T')[0];
  let yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  try {
    today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi' }).format(new Date());
    yesterday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi' }).format(new Date(Date.now() - 86400000));
  } catch (e) {}
  
  if (!profile.studyHistory) profile.studyHistory = [];
  if (!profile.studySessions) profile.studySessions = [];

  // Update total verified minutes
  profile.totalLearningMinutes = (profile.totalLearningMinutes || 0) + durationMinutes;
  profile.studyTimeMinutes = profile.totalLearningMinutes;

  // Log session
  profile.studySessions.unshift({
    id: 'sess-' + Date.now(),
    date: today,
    type: activityType,
    durationMinutes,
    timestamp: new Date().toISOString()
  });

  // Calculate streak based on daily qualifying activities in Kenyan timezone
  const existingToday = profile.studyHistory.find(h => h.date === today);
  if (!existingToday) {
    profile.studyHistory.unshift({ date: today, minutes: durationMinutes, count: 1 });
    const studiedYesterday = profile.studyHistory.some(h => h.date === yesterday);
    if (studiedYesterday) {
      profile.streakDays = (profile.streakDays || 0) + 1;
    } else if (!profile.streakDays || profile.streakDays === 0) {
      profile.streakDays = 1;
    }
  } else {
    existingToday.minutes += durationMinutes;
    existingToday.count += 1;
  }
}

// Module export for Node.js server and browser window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    RANK_TIERS,
    getLevelAndRank,
    ACHIEVEMENT_BADGES,
    getAchievementBadgeSvg,
    awardLearnerXp,
    recordQualifyingActivity
  };
}
if (typeof window !== 'undefined') {
  window.RANK_TIERS = RANK_TIERS;
  window.getLevelAndRank = getLevelAndRank;
  window.ACHIEVEMENT_BADGES = ACHIEVEMENT_BADGES;
  window.getAchievementBadgeSvg = getAchievementBadgeSvg;
  window.awardLearnerXp = awardLearnerXp;
  window.recordQualifyingActivity = recordQualifyingActivity;
  window.progressionEngine = {
    RANK_TIERS,
    getLevelAndRank,
    ACHIEVEMENT_BADGES,
    getAchievementBadgeSvg,
    getRankTierBadgeSvg: function(tierName, size, prefix) {
      const b = ACHIEVEMENT_BADGES.find(x => x.tier && x.tier.toLowerCase() === (tierName || '').toLowerCase()) || ACHIEVEMENT_BADGES[0];
      return getAchievementBadgeSvg(b, size, prefix);
    },
    awardLearnerXp,
    recordQualifyingActivity
  };
}
})();

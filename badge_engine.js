/**
 * Myro Educational Platform — Authoritative Backend Badge, Stars & Achievement Engine
 *
 * Single source of truth for:
 *  - Grade-appropriate Achievement Badges across:
 *      * Lower Primary (Grades 1–3): 12 playful, child-friendly Kenyan CBC badges
 *      * Upper Primary (Grades 4–5): 14 structured Upper Primary KICD badges
 *      * Junior & Senior School (Grades 6–10): 18 preserved Scholar badges
 *  - Authoritative Star calculation (`computeAuthoritativeStars`) shared identically across
 *    Student, Independent Learner, and Parent Progress Centre portals.
 *
 * Backed by SQLite WAL (`student_earned_badges` + `student_lesson_progress`) and atomic
 * XP idempotency (`xp_idempotency_ledger`) so:
 *  - Every star and badge is derived strictly from verified learning activity (0 on new accounts)
 *  - Subject badges require genuine performance in that grade's actual enrolled learning areas
 *  - Badges and their XP rewards can NEVER be awarded more than once
 */

'use strict';

const assessmentDb = require('./assessment_db');
const dailyActivityService = require('./daily_activity_service');
const progressionEngine = require('./progression_engine');
const timeService = require('./time_service');

let _badgeSchemaReady = false;

function ensureBadgeSchema() {
  if (_badgeSchemaReady) return;
  const db = assessmentDb.getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS student_earned_badges (
      student_id TEXT NOT NULL,
      badge_id TEXT NOT NULL,
      xp_reward INTEGER NOT NULL DEFAULT 0,
      unlocked_at TEXT NOT NULL,
      unlocked_at_ms INTEGER NOT NULL,
      evidence_json TEXT,
      PRIMARY KEY (student_id, badge_id)
    );

    CREATE INDEX IF NOT EXISTS idx_seb_student
      ON student_earned_badges(student_id, unlocked_at_ms DESC);
  `);
  _badgeSchemaReady = true;
}

function getGradeNumber(grade) {
  const m = String(grade || '').match(/\b(12|11|10|[1-9])\b/);
  return m ? Number(m[1]) : 8;
}

// =============================================================================
// 1. LOWER PRIMARY BADGES (Grades 1–3) — 20 Long-Term 5-Level Kenyan CBC Badges
//    Levels: Beginner -> Developing -> Advanced -> Expert -> Long-Term Milestone
// =============================================================================
function getLowerPrimaryBadges(gradeNum) {
  const isG1 = gradeNum === 1;
  const isG12 = gradeNum <= 2;
  const gElig = isG1 ? [1] : [2, 3];
  return [
    // --- BEGINNER (2 badges: gentle introduction to earning rewards) ---
    {
      id: 'lp-first-star',
      title: isG1 ? 'First Steps' : 'First Discovery Star',
      desc: isG1 ? 'Finish your very first learning adventure from start to finish!' : 'Complete your first full learning adventure!',
      subject: 'My Learning', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Beginner', tier: 'Bronze', xpReward: 25, bonusStars: 2,
      iconType: 'star', shape: 'ribbon-medal', palette: 'amber', artworkKey: 'star',
      criteria: 'Finish 1 complete learning adventure from start to finish.'
    },
    {
      id: 'lp-world-explorer',
      title: 'Curious Explorer',
      desc: 'Finish adventures in 3 different learning worlds!',
      subject: 'All Learning Worlds', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Beginner', tier: 'Bronze', xpReward: 35, bonusStars: 2,
      iconType: 'compass_rose', shape: 'hexagon', palette: 'sky', artworkKey: 'compass',
      criteria: 'Complete lessons or adventures in at least 3 different learning worlds.'
    },
    // --- DEVELOPING (6 badges: sustained multi-session effort) ---
    {
      id: 'lp-shape-detective',
      title: isG1 ? 'Counting & Shape Detective' : 'Number Problem Detective',
      desc: isG12 ? 'Answer 15 Maths questions right across your adventures!' : 'Answer 20 Mathematical Activities questions right!',
      subject: 'Mathematical Activities', subjectEligibility: 'maths', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'maths', achievementLevel: 'Developing', tier: 'Silver', xpReward: 40, bonusStars: 2,
      iconType: 'compass', shape: 'shield', palette: 'sky', artworkKey: 'triangle',
      criteria: isG12 ? 'Answer 15 Maths questions correctly.' : 'Answer 20 Maths questions correctly.'
    },
    {
      id: 'lp-word-collector',
      title: 'Word Collector',
      desc: isG12 ? 'Answer 15 English letter and word questions right!' : 'Answer 20 English reading and grammar questions right!',
      subject: 'English Language Activities', subjectEligibility: 'english', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'english', achievementLevel: 'Developing', tier: 'Silver', xpReward: 40, bonusStars: 2,
      iconType: 'quill', shape: 'scalloped-seal', palette: 'indigo', artworkKey: 'pencil',
      criteria: isG12 ? 'Answer at least 15 English questions correctly.' : 'Answer at least 20 English questions correctly.'
    },
    {
      id: 'lp-kiswahili-explorer',
      title: 'Kiswahili Explorer',
      desc: 'Maliza masomo 4 ya Kiswahili kwa bidii!',
      subject: 'Kiswahili Language Activities', subjectEligibility: 'languages', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'languages', achievementLevel: 'Developing', tier: 'Silver', xpReward: 40, bonusStars: 2,
      iconType: 'dialogue', shape: 'scalloped-seal', palette: 'teal', artworkKey: 'sun',
      criteria: 'Complete 4 Kiswahili Language Activities adventures.'
    },
    {
      id: 'lp-animal-explorer',
      title: isG1 ? 'Animal & Nature Explorer' : 'Environment Detective',
      desc: 'Finish 4 Environmental & Nature adventures!',
      subject: 'Environmental Activities', subjectEligibility: 'science', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'science', achievementLevel: 'Developing', tier: 'Silver', xpReward: 40, bonusStars: 2,
      iconType: 'leaf', shape: 'shield', palette: 'emerald', artworkKey: 'lion',
      criteria: 'Complete 4 Environmental Activities adventures.'
    },
    {
      id: 'lp-creative-star',
      title: 'Creative Spark',
      desc: 'Finish 4 Creative Activities art, rhythm & song adventures',
      subject: 'Creative Activities', subjectEligibility: 'creative', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'creative', achievementLevel: 'Developing', tier: 'Silver', xpReward: 40, bonusStars: 2,
      iconType: 'sparkles', shape: 'star-crest', palette: 'coral', artworkKey: 'drum',
      criteria: 'Complete 4 Creative Activities lessons.'
    },
    {
      id: 'lp-kind-helper',
      title: 'Kind Heart Star',
      desc: 'Finish 4 Religious Education kindness & values lessons',
      subject: 'Religious Education', subjectEligibility: 'religious', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'religious', achievementLevel: 'Developing', tier: 'Silver', xpReward: 40, bonusStars: 2,
      iconType: 'heart', shape: 'scalloped-seal', palette: 'amber', artworkKey: 'sparkles',
      criteria: 'Complete 4 Religious Education lessons.'
    },
    // --- ADVANCED (5 badges: substantial multi-week progress) ---
    {
      id: 'lp-mango-counter',
      title: isG12 ? 'Mango Market Champion' : 'Number Trailblazer',
      desc: isG12 ? 'Complete 8 Maths counting & number adventures' : 'Complete 8 Mathematical Activities adventures',
      subject: 'Mathematical Activities', subjectEligibility: 'maths', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'maths', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 65, bonusStars: 2,
      iconType: 'compass', shape: 'hexagon', palette: 'orange', artworkKey: 'mango',
      criteria: 'Complete 8 Mathematical Activities lessons or adventures.'
    },
    {
      id: 'lp-reading-star',
      title: 'Reading Star',
      desc: isG12 ? 'Complete 8 English letter & story adventures' : 'Complete 8 English Language adventures',
      subject: 'English Language Activities', subjectEligibility: 'english', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'english', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 65, bonusStars: 2,
      iconType: 'quill', shape: 'star-crest', palette: 'purple', artworkKey: 'book',
      criteria: 'Complete 8 English Language Activities lessons.'
    },
    {
      id: 'lp-kiswahili-nyota',
      title: 'Kiswahili Nyota',
      desc: 'Kamilisha masomo 8 ya Kiswahili!',
      subject: 'Kiswahili Language Activities', subjectEligibility: 'languages', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'languages', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 65, bonusStars: 2,
      iconType: 'dialogue', shape: 'ribbon-medal', palette: 'teal', artworkKey: 'sun',
      criteria: 'Complete 8 Kiswahili Language Activities lessons.'
    },
    {
      id: 'lp-little-scientist',
      title: isG12 ? 'Green Guardian' : 'Little Scientist',
      desc: 'Complete 8 Environmental & Nature adventures',
      subject: 'Environmental Activities', subjectEligibility: 'science', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'science', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 65, bonusStars: 2,
      iconType: 'leaf', shape: 'hexagon', palette: 'emerald', artworkKey: 'flower',
      criteria: 'Complete 8 Environmental Activities lessons.'
    },
    {
      id: 'lp-practice-pal',
      title: 'Steady Weekly Learner',
      desc: 'Build a 7-day learning streak or finish 10 practice challenges!',
      subject: 'Play & Practice', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 70, bonusStars: 2,
      iconType: 'streak', shape: 'ribbon-medal', palette: 'orange', artworkKey: 'star',
      criteria: 'Reach a 7-day consistent learning streak or complete 10 practice challenges.'
    },
    // --- EXPERT (4 badges: high accuracy & broad subject mastery) ---
    {
      id: 'lp-number-star',
      title: isG12 ? 'Addition & Number Master' : 'Mathematics Precision Star',
      desc: 'Answer 40 Maths questions with 85% or higher accuracy',
      subject: 'Mathematical Activities', subjectEligibility: 'maths', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'maths', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 95, bonusStars: 2,
      iconType: 'bullseye', shape: 'star-crest', palette: 'amber', artworkKey: 'coin',
      criteria: 'Answer at least 40 Maths questions with 85% or higher accuracy.'
    },
    {
      id: 'lp-story-explorer',
      title: 'Story & Reading Master',
      desc: 'Answer 40 English questions with 85% or higher accuracy!',
      subject: 'English Language Activities', subjectEligibility: 'english', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'english', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 95, bonusStars: 2,
      iconType: 'quill', shape: 'ribbon-medal', palette: 'purple', artworkKey: 'book',
      criteria: 'Answer at least 40 English questions with 85% or higher accuracy.'
    },
    {
      id: 'lp-golden-score',
      title: 'Accuracy Ace',
      desc: 'Score 100% on 5 separate fun learning challenges!',
      subject: 'Play & Practice', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 100, bonusStars: 2,
      iconType: 'crown', shape: 'star-crest', palette: 'amber', artworkKey: 'trophy',
      criteria: 'Achieve 100% accuracy in 5 distinct qualifying challenges (5+ questions each).'
    },
    {
      id: 'lp-curious-explorer',
      title: 'All-Round Knowledge Collector',
      desc: 'Complete 25 learning adventures across 5 or more worlds',
      subject: 'All Learning Worlds', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 110, bonusStars: 2,
      iconType: 'compass_rose', shape: 'shield', palette: 'teal', artworkKey: 'book',
      criteria: 'Complete 25 total lessons spanning at least 5 different learning worlds.'
    },
    // --- LONG-TERM MILESTONES (3 badges: months-long consistent growth) ---
    {
      id: 'lp-monthly-habit',
      title: 'Monthly Star Habit',
      desc: 'Maintain a 21-day learning habit or finish 40 adventures!',
      subject: 'My Learning', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Long-Term Milestone', tier: 'Diamond', xpReward: 150, bonusStars: 2,
      iconType: 'streak', shape: 'hexagon', palette: 'amber', artworkKey: 'sun',
      criteria: 'Build a 21-day learning habit or complete 40 verified adventures across the term.'
    },
    {
      id: 'lp-century-thinker',
      title: '150 Bright Answers',
      desc: 'Answer 150 learning questions right over your journey!',
      subject: 'All Learning Worlds', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Long-Term Milestone', tier: 'Diamond', xpReward: 160, bonusStars: 2,
      iconType: 'bullseye', shape: 'shield', palette: 'sky', artworkKey: 'star',
      criteria: 'Answer 150 verified questions correctly across your grade learning worlds.'
    },
    {
      id: 'lp-learning-champion',
      title: 'Primary Learning Legend',
      desc: 'Collect 12 other badges through steady real learning!',
      subject: 'All Learning Worlds', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Long-Term Milestone', tier: 'Diamond', xpReward: 200, bonusStars: 2,
      iconType: 'coronet', shape: 'ribbon-medal', palette: 'purple', artworkKey: 'trophy',
      criteria: 'Unlock 12 other learning badges over time.'
    }
  ];
}

// =============================================================================
// 2. UPPER PRIMARY BADGES (Grades 4–5) — 20 Long-Term 5-Level Kenyan CBC Badges
// =============================================================================
const UPPER_PRIMARY_BADGE_CATALOGUE = [
  // --- BEGINNER (2) ---
  {
    id: 'up-first-milestone',
    title: 'First Milestone',
    desc: 'Complete your very first Upper Primary adventure or lesson',
    subject: 'My Learning', subjectEligibility: 'all', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'general', achievementLevel: 'Beginner', tier: 'Bronze', xpReward: 25, bonusStars: 2,
    iconType: 'star', shape: 'ribbon-medal', palette: 'amber', artworkKey: 'star',
    criteria: 'Finish 1 structured lesson or adventure in any learning area.'
  },
  {
    id: 'up-world-navigator',
    title: 'Topic Explorer',
    desc: 'Complete lessons across 3 or more Grade 4–5 learning areas',
    subject: 'All Learning Areas', subjectEligibility: 'all', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'general', achievementLevel: 'Beginner', tier: 'Bronze', xpReward: 40, bonusStars: 2,
    iconType: 'compass_rose', shape: 'hexagon', palette: 'teal', artworkKey: 'compass',
    criteria: 'Complete at least 1 lesson in 3 different subjects.'
  },
  // --- DEVELOPING (6) ---
  {
    id: 'up-word-builder',
    title: 'Vocabulary Builder',
    desc: 'Answer 20 English reading and grammar questions correctly',
    subject: 'English', subjectEligibility: 'english', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'english', achievementLevel: 'Developing', tier: 'Silver', xpReward: 45, bonusStars: 2,
    iconType: 'quill', shape: 'scalloped-seal', palette: 'indigo', artworkKey: 'pencil',
    criteria: 'Answer at least 20 English questions correctly.'
  },
  {
    id: 'up-green-guardian',
    title: 'Green Guardian',
    desc: 'Answer 20 Science or Agriculture questions correctly',
    subject: 'Science & Agriculture', subjectEligibility: 'science', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'science', achievementLevel: 'Developing', tier: 'Silver', xpReward: 45, bonusStars: 2,
    iconType: 'leaf', shape: 'hexagon', palette: 'emerald', artworkKey: 'flower',
    criteria: 'Answer at least 20 Science or Agriculture questions correctly.'
  },
  {
    id: 'up-maths-solver',
    title: 'Maths Problem Solver',
    desc: 'Complete 6 Upper Primary Mathematics lessons or adventures',
    subject: 'Mathematics', subjectEligibility: 'maths', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'maths', achievementLevel: 'Developing', tier: 'Silver', xpReward: 55, bonusStars: 2,
    iconType: 'compass', shape: 'hexagon', palette: 'orange', artworkKey: 'coin',
    criteria: 'Complete 6 Upper Primary Mathematics lessons.'
  },
  {
    id: 'up-reading-champion',
    title: 'Reading & Writing Champion',
    desc: 'Complete 6 English reading, grammar & comprehension lessons',
    subject: 'English', subjectEligibility: 'english', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'english', achievementLevel: 'Developing', tier: 'Silver', xpReward: 55, bonusStars: 2,
    iconType: 'quill', shape: 'ribbon-medal', palette: 'purple', artworkKey: 'book',
    criteria: 'Complete 6 English curriculum lessons.'
  },
  {
    id: 'up-kiswahili-bingwa',
    title: 'Kiswahili Bingwa',
    desc: 'Kamilisha masomo 6 ya Kiswahili',
    subject: 'Kiswahili', subjectEligibility: 'languages', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'languages', achievementLevel: 'Developing', tier: 'Silver', xpReward: 55, bonusStars: 2,
    iconType: 'dialogue', shape: 'scalloped-seal', palette: 'teal', artworkKey: 'sun',
    criteria: 'Complete 6 Kiswahili curriculum lessons.'
  },
  {
    id: 'up-creative-talent',
    title: 'Creative Talent',
    desc: 'Complete 4 Creative Arts lessons',
    subject: 'Creative Arts', subjectEligibility: 'creative', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'creative', achievementLevel: 'Developing', tier: 'Silver', xpReward: 45, bonusStars: 2,
    iconType: 'sparkles', shape: 'star-crest', palette: 'coral', artworkKey: 'drum',
    criteria: 'Complete 4 Creative Arts lessons.'
  },
  // --- ADVANCED (5) ---
  {
    id: 'up-young-scientist',
    title: 'Young Scientist',
    desc: 'Complete 10 Science and Technology lessons',
    subject: 'Science and Technology', subjectEligibility: 'science', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'science', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 75, bonusStars: 2,
    iconType: 'flask', shape: 'shield', palette: 'sky', artworkKey: 'water-drop',
    criteria: 'Complete 10 Science and Technology lessons.'
  },
  {
    id: 'up-agri-explorer',
    title: 'Agriculture & Nutrition Explorer',
    desc: 'Complete 8 Agriculture and Nutrition lessons',
    subject: 'Agriculture and Nutrition', subjectEligibility: 'practical', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'practical', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 70, bonusStars: 2,
    iconType: 'leaf', shape: 'shield', palette: 'emerald', artworkKey: 'maize',
    criteria: 'Complete 8 Agriculture and Nutrition lessons.'
  },
  {
    id: 'up-kenya-explorer',
    title: 'Kenya Explorer',
    desc: 'Complete 8 Social Studies lessons about Kenya & East Africa',
    subject: 'Social Studies', subjectEligibility: 'humanities', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'humanities', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 70, bonusStars: 2,
    iconType: 'compass_rose', shape: 'hexagon', palette: 'sky', artworkKey: 'mountain',
    criteria: 'Complete 8 Social Studies lessons.'
  },
  {
    id: 'up-values-champion',
    title: 'Values Champion',
    desc: 'Complete 6 Religious Education lessons',
    subject: 'Religious Education', subjectEligibility: 'religious', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'religious', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 65, bonusStars: 2,
    iconType: 'heart', shape: 'scalloped-seal', palette: 'amber', artworkKey: 'sparkles',
    criteria: 'Complete 6 Religious Education lessons.'
  },
  {
    id: 'up-practice-achiever',
    title: 'Consistent Practice Achiever',
    desc: 'Build a 7-day learning streak or complete 12 practice sessions',
    subject: 'Play & Practice', subjectEligibility: 'all', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'general', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 75, bonusStars: 2,
    iconType: 'streak', shape: 'ribbon-medal', palette: 'orange', artworkKey: 'star',
    criteria: 'Reach a 7-day streak or complete 12 verified practice sessions.'
  },
  // --- EXPERT (4) ---
  {
    id: 'up-sharp-calculator',
    title: 'Sharp Calculator',
    desc: 'Score 85%+ across 50 Mathematics practice questions',
    subject: 'Mathematics', subjectEligibility: 'maths', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'maths', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 100, bonusStars: 2,
    iconType: 'bullseye', shape: 'star-crest', palette: 'amber', artworkKey: 'triangle',
    criteria: 'Answer at least 50 Mathematics questions with 85% or higher accuracy.'
  },
  {
    id: 'up-full-marks',
    title: 'Full Marks Master',
    desc: 'Score 100% on 5 separate practice challenges (5+ questions)',
    subject: 'Play & Practice', subjectEligibility: 'all', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'general', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 110, bonusStars: 2,
    iconType: 'crown', shape: 'star-crest', palette: 'amber', artworkKey: 'trophy',
    criteria: 'Achieve 100% on 5 separate qualifying practice challenges.'
  },
  {
    id: 'up-dedicated-learner',
    title: 'Dedicated Upper Primary Scholar',
    desc: 'Complete 30 lessons across your Grade 4–5 learning areas',
    subject: 'All Learning Areas', subjectEligibility: 'all', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'general', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 120, bonusStars: 2,
    iconType: 'scroll', shape: 'shield', palette: 'indigo', artworkKey: 'book',
    criteria: 'Complete 30 verified curriculum lessons across your learning areas.'
  },
  {
    id: 'up-progress-star',
    title: 'Rising Level 8 Star',
    desc: 'Reach Level 8 through sustained real learning XP',
    subject: 'My Progress', subjectEligibility: 'all', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'general', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 100, bonusStars: 2,
    iconType: 'star', shape: 'star-crest', palette: 'teal', artworkKey: 'star',
    criteria: 'Reach Level 8 using verified learning XP.'
  },
  // --- LONG-TERM MILESTONES (3) ---
  {
    id: 'up-monthly-scholar',
    title: 'Monthly Habit Scholar',
    desc: 'Maintain a 21-day study habit or complete 50 verified lessons',
    subject: 'My Learning', subjectEligibility: 'all', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'general', achievementLevel: 'Long-Term Milestone', tier: 'Diamond', xpReward: 160, bonusStars: 2,
    iconType: 'streak', shape: 'hexagon', palette: 'amber', artworkKey: 'sun',
    criteria: 'Sustain a 21-day study habit or complete 50 verified lessons.'
  },
  {
    id: 'up-bicentennial-thinker',
    title: '200 Verified Solutions',
    desc: 'Answer 200 Upper Primary questions correctly over the term',
    subject: 'All Learning Areas', subjectEligibility: 'all', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'general', achievementLevel: 'Long-Term Milestone', tier: 'Diamond', xpReward: 175, bonusStars: 2,
    iconType: 'bullseye', shape: 'shield', palette: 'sky', artworkKey: 'star',
    criteria: 'Answer 200 verified curriculum questions correctly.'
  },
  {
    id: 'up-primary-champion',
    title: 'Primary Learning Champion',
    desc: 'Unlock 12 other Upper Primary badges over your learning journey',
    subject: 'All Learning Areas', subjectEligibility: 'all', gradeEligibility: [4, 5], repeatable: false, earnOnce: true,
    category: 'general', achievementLevel: 'Long-Term Milestone', tier: 'Diamond', xpReward: 220, bonusStars: 2,
    iconType: 'coronet', shape: 'ribbon-medal', palette: 'purple', artworkKey: 'trophy',
    criteria: 'Unlock 12 other Upper Primary badges through sustained learning.'
  }
];

// =============================================================================
// 2B. SENIOR SCHOOL BADGES (Grades 11–12) — 16 Academic Pathway & Capstone Badges
// =============================================================================
function getSeniorSchoolBadges(gradeNum) {
  const isG12 = gradeNum === 12;
  const gElig = [gradeNum];
  return [
    {
      id: 'sn-pathway-launch',
      title: isG12 ? 'Grade 12 Capstone Launch' : 'Senior Pathway Launch',
      desc: isG12 ? 'Complete your first Grade 12 advanced curriculum lesson' : 'Complete your first Grade 11 Senior School lesson',
      subject: 'Senior School Core', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Beginner', tier: 'Bronze', xpReward: 40, bonusStars: 2,
      iconType: 'star', criteria: 'Complete 1 verified Senior School lesson.'
    },
    {
      id: 'sn-cross-disciplinary',
      title: 'Cross-Disciplinary Scholar',
      desc: 'Complete verified learning across 3 Senior School subjects',
      subject: 'Senior Pathways', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Beginner', tier: 'Bronze', xpReward: 50, bonusStars: 2,
      iconType: 'compass_rose', criteria: 'Complete lessons in at least 3 distinct Senior School subjects.'
    },
    {
      id: 'sn-core-literacy',
      title: 'Senior Rhetoric & Kiswahili',
      desc: 'Answer 20 Senior English or Kiswahili questions accurately',
      subject: 'English & Kiswahili', subjectEligibility: 'english', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'english', achievementLevel: 'Developing', tier: 'Silver', xpReward: 65, bonusStars: 2,
      iconType: 'quill', criteria: 'Answer 20 Senior School English or Kiswahili questions correctly.'
    },
    {
      id: 'sn-quant-analyst',
      title: 'Quantitative Analyst',
      desc: 'Answer 25 Senior Core or Advanced Mathematics questions correctly',
      subject: 'Mathematics', subjectEligibility: 'maths', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'maths', achievementLevel: 'Developing', tier: 'Silver', xpReward: 70, bonusStars: 2,
      iconType: 'compass', criteria: 'Answer 25 Grade 11–12 Mathematics questions correctly.'
    },
    {
      id: 'sn-lab-investigator',
      title: 'STEM Laboratory Investigator',
      desc: 'Complete 6 Biology, Chemistry, or Physics Senior School lessons',
      subject: 'STEM Sciences', subjectEligibility: 'science', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'science', achievementLevel: 'Developing', tier: 'Silver', xpReward: 70, bonusStars: 2,
      iconType: 'flask', criteria: 'Complete 6 verified STEM science lessons.'
    },
    {
      id: 'sn-civic-thinker',
      title: 'Civic & Social Sciences Thinker',
      desc: 'Complete 6 History, Geography, Business, or CSL lessons',
      subject: 'Social Sciences & CSL', subjectEligibility: 'humanities', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'humanities', achievementLevel: 'Developing', tier: 'Silver', xpReward: 70, bonusStars: 2,
      iconType: 'scroll', criteria: 'Complete 6 verified Social Sciences or Community Service Learning lessons.'
    },
    {
      id: 'sn-calculus-strategist',
      title: isG12 ? 'Calculus & Modelling Strategist' : 'Senior Mathematics Strategist',
      desc: 'Complete 10 Senior Mathematics lessons with strong working',
      subject: 'Mathematics', subjectEligibility: 'maths', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'maths', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 95, bonusStars: 2,
      iconType: 'bullseye', criteria: 'Complete 10 verified Grade 11–12 Mathematics lessons.'
    },
    {
      id: 'sn-stem-synthesizer',
      title: 'STEM Precision Synthesizer',
      desc: 'Score 80%+ across 40 Science & Computer Studies questions',
      subject: 'STEM Pathway', subjectEligibility: 'science', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'science', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 100, bonusStars: 2,
      iconType: 'chip', criteria: 'Answer 40+ STEM Science/ICT questions with at least 80% accuracy.'
    },
    {
      id: 'sn-humanities-critic',
      title: 'Humanities & Critical Analyst',
      desc: 'Score 80%+ across 30 Social Sciences or Literature questions',
      subject: 'Social Sciences Pathway', subjectEligibility: 'humanities', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'humanities', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 95, bonusStars: 2,
      iconType: 'dialogue', criteria: 'Answer 30+ Humanities/Literature questions with at least 80% accuracy.'
    },
    {
      id: 'sn-exam-discipline',
      title: 'Senior Revision Discipline',
      desc: 'Complete 15 timed revision sessions or sustain a 10-day streak',
      subject: 'Exam Readiness', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Advanced', tier: 'Gold', xpReward: 100, bonusStars: 2,
      iconType: 'streak', criteria: 'Complete 15 verified revision sessions or build a 10-day study streak.'
    },
    {
      id: 'sn-distinction-streak',
      title: 'Distinction Honours',
      desc: 'Achieve 90%+ on 6 Senior School quizzes or assessments',
      subject: 'Assessments', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 140, bonusStars: 2,
      iconType: 'crown', criteria: 'Score 90% or higher on 6 verified assessments or quizzes.'
    },
    {
      id: 'sn-homework-exemplar',
      title: 'Coursework Exemplar',
      desc: 'Submit 15 teacher assignments on time',
      subject: 'Coursework', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 130, bonusStars: 2,
      iconType: 'scroll', criteria: 'Submit 15 teacher-assigned Senior School tasks on or before deadline.'
    },
    {
      id: 'sn-senior-specialist',
      title: isG12 ? 'University & TVET Ready Specialist' : 'Grade 11 Pathway Specialist',
      desc: 'Complete 35 verified Senior School lessons across your pathway',
      subject: 'Senior Pathways', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Expert', tier: 'Platinum', xpReward: 150, bonusStars: 2,
      iconType: 'coronet', criteria: 'Complete 35 verified Grade 11–12 curriculum lessons.'
    },
    {
      id: 'sn-30-day-habit',
      title: '30-Day Senior Habit',
      desc: 'Sustain a 30-day study habit or complete 60 verified lessons',
      subject: 'Consistency', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Long-Term Milestone', tier: 'Diamond', xpReward: 200, bonusStars: 2,
      iconType: 'streak', criteria: 'Maintain a 30-day study streak or complete 60 verified Senior School lessons.'
    },
    {
      id: 'sn-300-verified',
      title: '300 Senior Problems Mastered',
      desc: 'Complete 300 verified Senior School questions across your subjects',
      subject: 'Senior School Core', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Long-Term Milestone', tier: 'Diamond', xpReward: 220, bonusStars: 2,
      iconType: 'centennial', criteria: 'Answer 300 verified Grade 11–12 questions.'
    },
    {
      id: 'sn-senior-laureate',
      title: isG12 ? 'Grade 12 Senior Laureate' : 'Grade 11 Senior Laureate',
      desc: 'Earn 10 other Senior School pathway & mastery achievements',
      subject: 'Senior Honours', subjectEligibility: 'all', gradeEligibility: gElig, repeatable: false, earnOnce: true,
      category: 'general', achievementLevel: 'Long-Term Milestone', tier: 'Diamond', xpReward: 300, bonusStars: 2,
      iconType: 'gryphon', criteria: 'Unlock at least 10 other Senior School achievement badges.'
    }
  ];
}

// =============================================================================
// 3. SCHOLAR BADGES (Grades 6–10) — Preserved 18 Badges (Zero Regression)
// =============================================================================
const BADGE_CATALOGUE = [
  {
    id: 'maths-master',
    title: 'Mathematics Master',
    desc: 'Achieve 90%+ accuracy across 10 qualifying Mathematics questions',
    subject: 'Mathematics',
    category: 'maths',
    tier: 'Gold',
    xpReward: 100,
    iconType: 'compass',
    criteria: 'Complete at least 10 qualifying Mathematics questions/assessments with an average accuracy of 90% or higher.'
  },
  {
    id: 'science-star',
    title: 'Integrated Science Luminary',
    desc: 'Complete 15 Integrated Science lessons',
    subject: 'Integrated Science',
    category: 'science',
    tier: 'Gold',
    xpReward: 100,
    iconType: 'flask',
    criteria: 'Complete 15 structured Integrated Science / Biology / Chemistry / Physics lessons.'
  },
  {
    id: 'pretech-innovator',
    title: 'Pre-Technical Innovator',
    desc: 'Complete 5 Pre-Technical Studies lessons',
    subject: 'Pre-Technical Studies',
    category: 'technical',
    tier: 'Bronze',
    xpReward: 50,
    iconType: 'chip',
    criteria: 'Complete 5 structured Pre-Technical Studies lessons aligned to Kenyan CBC.'
  },
  {
    id: 'agribusiness-ace',
    title: 'Agribusiness & Soil Steward',
    desc: 'Complete 5 Agriculture & Nutrition lessons',
    subject: 'Agriculture & Nutrition',
    category: 'practical',
    tier: 'Silver',
    xpReward: 75,
    iconType: 'leaf',
    criteria: 'Complete 5 structured Agriculture & Nutrition curriculum lessons.'
  },
  {
    id: 'english-scholar',
    title: 'English Eloquence',
    desc: 'Complete 8 English lessons with strong mastery',
    subject: 'English',
    category: 'english',
    tier: 'Gold',
    xpReward: 100,
    iconType: 'quill',
    criteria: 'Complete 8 structured English curriculum lessons.'
  },
  {
    id: 'kiswahili-bingwa',
    title: 'Kiswahili Bingwa',
    desc: 'Complete 8 Kiswahili Sanifu lessons',
    subject: 'Kiswahili Sanifu',
    category: 'languages',
    tier: 'Gold',
    xpReward: 100,
    iconType: 'dialogue',
    criteria: 'Kamilisha masomo 8 ya Kiswahili Sanifu (Ngeli za Nomino, Sarufi na Methali).'
  },
  {
    id: 'constitutional-scholar',
    title: 'Constitutional Scholar',
    desc: 'Achieve 85%+ across 10 Social Studies questions',
    subject: 'Social Studies',
    category: 'humanities',
    tier: 'Gold',
    xpReward: 100,
    iconType: 'column',
    criteria: 'Complete at least 10 qualifying Social Studies / Citizenship questions with 85%+ accuracy.'
  },
  {
    id: 'east-africa-geographer',
    title: 'East African Geographer',
    desc: 'Complete 5 Social Studies or Geography lessons',
    subject: 'Social Studies',
    category: 'humanities',
    tier: 'Silver',
    xpReward: 75,
    iconType: 'compass_rose',
    criteria: 'Complete 5 structured Social Studies or Geography lessons.'
  },
  {
    id: 'kjsea-readiness',
    title: 'KJSEA Distinction Candidate',
    desc: 'Score 90%+ across 5 qualifying assessments',
    subject: 'Assessment Mastery',
    category: 'assessment',
    tier: 'Gold',
    xpReward: 100,
    iconType: 'crown',
    criteria: 'Achieve 90% or higher on at least 5 qualifying quizzes or revision assessments.'
  },
  {
    id: 'kpsea-foundation',
    title: 'First Steps Scholar',
    desc: 'Complete 5 structured curriculum lessons',
    subject: 'General Learning',
    category: 'assessment',
    tier: 'Bronze',
    xpReward: 50,
    iconType: 'reticle',
    criteria: 'Complete your first 5 structured curriculum lessons across any enrolled learning area.'
  },
  {
    id: 'consistent-learner',
    title: 'Consistent Learner',
    desc: 'Complete 20 structured curriculum lessons',
    subject: 'General',
    category: 'general',
    tier: 'Platinum',
    xpReward: 150,
    iconType: 'streak',
    criteria: 'Complete 20 verified curriculum lessons across your enrolled CBC subjects.'
  },
  {
    id: 'perfect-score',
    title: 'Perfect Score',
    desc: 'Score 100% on a qualifying assessment (5+ questions)',
    subject: 'General',
    category: 'general',
    tier: 'Diamond',
    xpReward: 200,
    iconType: 'bullseye',
    criteria: 'Answer every question with 100% accuracy in a qualifying quiz or revision session of at least 5 questions.'
  },
  {
    id: 'eagle-eye',
    title: 'Eagle Eye',
    desc: 'Answer 25 qualifying questions correctly',
    subject: 'General',
    category: 'general',
    tier: 'Silver',
    xpReward: 75,
    iconType: 'reticle',
    criteria: 'Answer 25 verified practice or assessment questions correctly.'
  },
  {
    id: 'homework-hero',
    title: 'Homework Hero',
    desc: 'Submit 10 teacher assignments on time',
    subject: 'General',
    category: 'general',
    tier: 'Gold',
    xpReward: 100,
    iconType: 'scroll',
    criteria: 'Submit 10 teacher-assigned homework tasks on or before their due date.'
  },
  {
    id: 'centennial-scholar',
    title: 'Centennial Scholar',
    desc: 'Complete 100 qualifying practice questions',
    subject: 'General',
    category: 'general',
    tier: 'Platinum',
    xpReward: 150,
    iconType: 'centennial',
    criteria: 'Answer 100 verified KICD/KNEC practice or assessment questions across all subjects.'
  },
  {
    id: 'revision-champion',
    title: 'Revision Champion',
    desc: 'Complete 20 revision sessions',
    subject: 'General',
    category: 'general',
    tier: 'Diamond',
    xpReward: 200,
    iconType: 'crown',
    criteria: 'Complete 20 verified active recall revision sessions on Myro.'
  },
  {
    id: 'level-20-legend',
    title: 'Level 20 Legend',
    desc: 'Reach Level 20 (21,000 XP) through verified learning',
    subject: 'General',
    category: 'general',
    tier: 'Diamond',
    xpReward: 250,
    iconType: 'coronet',
    criteria: 'Earn 21,000 cumulative verified XP to reach Level 20 status.'
  },
  {
    id: 'grandmaster',
    title: 'Grandmaster',
    desc: 'Unlock 15 achievement badges',
    subject: 'General',
    category: 'general',
    tier: 'Diamond',
    xpReward: 300,
    iconType: 'gryphon',
    criteria: 'Unlock at least 15 other achievement badges through genuine subject mastery and study milestones.'
  }
];

function inferAchievementLevel(def) {
  if (def.achievementLevel) return def.achievementLevel;
  const t = String(def.tier || '').toLowerCase();
  if (t === 'bronze') return 'Beginner';
  if (t === 'silver') return 'Developing';
  if (t === 'gold') return 'Advanced';
  if (t === 'platinum') return 'Expert';
  return 'Long-Term Milestone';
}

function getCatalogueForGrade(grade) {
  const gNum = getGradeNumber(grade);
  if (gNum >= 1 && gNum <= 3) return { tierGroup: 'lower_primary', gradeNum: gNum, catalogue: getLowerPrimaryBadges(gNum), metaId: 'lp-learning-champion' };
  if (gNum >= 4 && gNum <= 5) return { tierGroup: 'upper_primary', gradeNum: gNum, catalogue: UPPER_PRIMARY_BADGE_CATALOGUE, metaId: 'up-primary-champion' };
  if (gNum >= 11 && gNum <= 12) return { tierGroup: 'senior_school', gradeNum: gNum, catalogue: getSeniorSchoolBadges(gNum), metaId: 'sn-senior-laureate' };
  const scholarCatalogue = BADGE_CATALOGUE.map(b => ({
    ...b,
    gradeEligibility: b.gradeEligibility || [6, 7, 8, 9, 10],
    achievementLevel: inferAchievementLevel(b),
    repeatable: false,
    earnOnce: true
  }));
  return { tierGroup: 'scholar', gradeNum: gNum, catalogue: scholarCatalogue, metaId: 'grandmaster' };
}

function canonicalSubjectGroup(raw) {
  const k = dailyActivityService.canonicalSubjectKey(raw || '');
  const s = String(raw || '').toLowerCase();
  if (k === 'maths' || s.includes('math')) return 'maths';
  if (k === 'integrated-science' || s.includes('science') || s.includes('env') || s.includes('bio') || s.includes('chem') || s.includes('phys')) return 'science';
  if (k === 'pre-technical' || s.includes('pre-tech') || s.includes('tech') || s.includes('computer')) return 'technical';
  if (k === 'agriculture' || s.includes('agri') || s.includes('nutri')) return 'practical';
  if (k === 'english' || s.includes('english')) return 'english';
  if (k === 'kiswahili' || s.includes('kiswahili')) return 'languages';
  if (k === 'social-studies' || s.includes('social') || s.includes('geog') || s.includes('history') || s.includes('citizen')) return 'humanities';
  if (k === 'creative-arts' || s.includes('creative') || s.includes('art') || s.includes('music')) return 'creative';
  if (k === 'religious-education' || s.includes('relig') || /\b(cre|ire|hre)\b/.test(s)) return 'religious';
  return k || 'general';
}

function collectStudentTelemetry(studentProfileId, studentProfile = {}, tdb = null) {
  const sIdLower = String(studentProfileId || '').trim().toLowerCase();

  // 1. Real completed lessons from SQLite student_lesson_progress + Primary multi-question sessions
  const sqlLessons = assessmentDb.getStudentLessonProgress(studentProfileId) || [];
  const lessonsByGroup = {};
  const uniqueLessons = new Set();
  for (const row of sqlLessons) {
    const lid = String(row.lesson_id || row.lessonId || '').toLowerCase();
    if (!lid || uniqueLessons.has(lid)) continue;
    uniqueLessons.add(lid);
    const grp = canonicalSubjectGroup(row.subject_key || row.subjectId || '');
    lessonsByGroup[grp] = (lessonsByGroup[grp] || 0) + 1;
  }
  const sqlLessonsOnlyCount = uniqueLessons.size;

  // Merge Primary Central Engine telemetry (Grades 1–5 1-question sessions & question history)
  let primaryTelemetry = {
    completedSessionsCount: 0,
    completedSessionsBySubject: {},
    sessionStarsTotal: 0,
    hasHighScoreSession: false,
    totalQuestionsAnswered: 0,
    totalQuestionsCorrect: 0,
    questionsBySubject: {}
  };
  try {
    const ple = require('./primary_learning_engine');
    primaryTelemetry = ple.getStudentPrimaryTelemetry(studentProfileId);
  } catch (_e) {}

  for (const [subKey, cnt] of Object.entries(primaryTelemetry.completedSessionsBySubject || {})) {
    const grp = canonicalSubjectGroup(subKey);
    lessonsByGroup[grp] = (lessonsByGroup[grp] || 0) + Number(cnt || 0);
  }
  const totalLessonsCompleted = sqlLessonsOnlyCount + Number(primaryTelemetry.completedSessionsCount || 0);

  // 2. Real question attempts (profile.questionAttempts + primary_student_q_history)
  const attempts = Array.isArray(studentProfile.questionAttempts) ? studentProfile.questionAttempts : [];
  const attemptsByGroup = {};
  let totalCorrectAnswers = 0;
  for (const a of attempts) {
    const grp = canonicalSubjectGroup(a.subject || a.subjectId || '');
    if (!attemptsByGroup[grp]) attemptsByGroup[grp] = { total: 0, correct: 0 };
    attemptsByGroup[grp].total += 1;
    if (a.isCorrect) {
      attemptsByGroup[grp].correct += 1;
      totalCorrectAnswers += 1;
    }
  }
  for (const [subKey, qStat] of Object.entries(primaryTelemetry.questionsBySubject || {})) {
    const grp = canonicalSubjectGroup(subKey);
    if (!attemptsByGroup[grp]) attemptsByGroup[grp] = { total: 0, correct: 0 };
    attemptsByGroup[grp].total += Number(qStat.total || 0);
    attemptsByGroup[grp].correct += Number(qStat.correct || 0);
  }
  const totalQuestionsAnswered = Math.max(attempts.length + Number(primaryTelemetry.totalQuestionsAnswered || 0), Number(studentProfile.totalQuestionsAnswered || 0));
  totalCorrectAnswers = Math.max(totalCorrectAnswers + Number(primaryTelemetry.totalQuestionsCorrect || 0), Number(studentProfile.totalCorrectAnswers || 0));

  // 3. Revision sessions & qualifying high-score assessments
  const sessions = Array.isArray(studentProfile.studySessions) ? studentProfile.studySessions : [];
  const revisionSessionsCount = Math.max(
    sessions.length + Number(primaryTelemetry.completedSessionsCount || 0),
    Number(studentProfile.revisionActivitiesCompleted || 0),
    Number(studentProfile.completedSessions || 0)
  );
  let highScoreAssessments90 = Number(primaryTelemetry.perfectSessionsCount || (primaryTelemetry.hasHighScoreSession ? 1 : 0));
  let perfectFiveQCount = Number(primaryTelemetry.perfectSessionsCount || (primaryTelemetry.hasHighScoreSession ? 1 : 0));
  let hasPerfectFiveQ = perfectFiveQCount >= 1;
  let challengeStars = Number(primaryTelemetry.sessionStarsTotal || 0);
  for (const s of sessions) {
    const pct = (s.percentage !== undefined && s.percentage !== null && !isNaN(Number(s.percentage))) ? Number(s.percentage) : null;
    const qCnt = Number(s.totalQuestions || s.questionCount || s.totalMarks || 0);
    if (pct !== null && pct >= 90) highScoreAssessments90 += 1;
    if (pct === 100 && qCnt >= 5) { hasPerfectFiveQ = true; perfectFiveQCount += 1; }
    if (pct !== null) {
      if (pct >= 80) challengeStars += 3;
      else if (pct >= 50) challengeStars += 2;
      else if (qCnt > 0 || pct > 0) challengeStars += 1;
    }
  }

  // 4. On-time homework submissions from teacher_db
  let onTimeHomeworks = 0;
  let totalSubmittedHomeworks = 0;
  if (tdb && tdb.assignments && tdb.submissions) {
    const candidateIds = new Set([studentProfileId, studentProfile.id, studentProfile.username].filter(Boolean));
    for (const [aid, subMap] of Object.entries(tdb.submissions)) {
      const asg = tdb.assignments[aid];
      if (!asg || !subMap) continue;
      const sub = Object.entries(subMap).find(([sid, sObj]) =>
        candidateIds.has(sid) || (sObj && (candidateIds.has(sObj.studentId) || candidateIds.has(sObj.studentProfileId)))
      )?.[1];
      if (!sub || !sub.submittedAt) continue;
      totalSubmittedHomeworks += 1;
      const dueMs = asg.dueTimestamp ? Number(asg.dueTimestamp) : (asg.dueDate ? Date.parse(asg.dueDate) : null);
      const subMs = Date.parse(sub.submittedAt);
      if (!dueMs || !Number.isFinite(dueMs) || (Number.isFinite(subMs) && subMs <= dueMs)) {
        onTimeHomeworks += 1;
      }
      const scoreVal = sub.totalScore ?? sub.score ?? sub.marksAwarded ?? null;
      const totalM = Number(asg.totalMarks || 0);
      if (scoreVal !== null && totalM > 0) {
        const pct = Math.round((Number(scoreVal) / totalM) * 100);
        if (pct >= 90) highScoreAssessments90 += 1;
        if (pct === 100 && Array.isArray(asg.questions) && asg.questions.length >= 5) hasPerfectFiveQ = true;
      }
    }
  }

  // 5. Authoritative XP & Level
  const sqliteXp = assessmentDb.getStudentLedgerXpTotal(sIdLower);
  const totalXp = Math.max(Number(studentProfile.totalXp || 0), sqliteXp);
  const rankInfo = progressionEngine.getLevelAndRank(totalXp);

  return {
    totalLessonsCompleted,
    sqlLessonsOnlyCount,
    primarySessionsCompleted: Number(primaryTelemetry.completedSessionsCount || 0),
    completedPrimaryBySubject: primaryTelemetry.completedSessionsBySubject || {},
    primaryStarsBySubject: primaryTelemetry.sessionStarsBySubject || {},
    lessonsByGroup,
    attemptsByGroup,
    totalQuestionsAnswered,
    totalCorrectAnswers,
    revisionSessionsCount,
    highScoreAssessments90,
    hasPerfectFiveQ,
    perfectFiveQCount,
    streakDays: Number(studentProfile.streakDays || 0),
    challengeStars,
    onTimeHomeworks,
    totalSubmittedHomeworks,
    totalXp,
    level: rankInfo.level
  };
}

/**
 * SINGLE AUTHORITATIVE SOURCE OF TRUTH FOR STARS ACROSS THE ENTIRE PLATFORM.
 *  - +3 Stars per genuinely completed curriculum lesson (SQLite student_lesson_progress)
 *  - +1 to +3 Stars per verified challenge / primary activity session (>=80%: 3, >=50%: 2, effort: 1)
 *  - +2 Stars per submitted homework
 *  - +2 Stars per unlocked badge
 * Brand-new accounts always start at strictly 0 Stars. Zero double-counting!
 */
function computeAuthoritativeStars(telemetry, unlockedBadgesCount = 0, gradeNum = 1) {
  const fromLessons = Number(telemetry.sqlLessonsOnlyCount ?? telemetry.totalLessonsCompleted ?? 0) * 3;
  const fromChallenges = Number(telemetry.challengeStars || 0);
  const fromHomework = Number(telemetry.totalSubmittedHomeworks || 0) * 2;
  const fromBadges = Number(unlockedBadgesCount || 0) * 2;
  const starsEarned = fromLessons + fromChallenges + fromHomework + fromBadges;

  // Realistic grade-scaled star milestone pool (based on grade lessons * 3 + badges * 2)
  const gradeLessonBaseline = gradeNum === 1 ? 26 : (gradeNum <= 3 ? 24 : (gradeNum <= 5 ? 32 : 40));
  const gradeBadgeBaseline = 18;
  const starsAvailable = Math.max(starsEarned, (gradeLessonBaseline * 3) + (gradeBadgeBaseline * 2));

  return {
    starsEarned,
    starsAvailable,
    breakdown: {
      fromLessons,
      fromChallenges,
      fromHomework,
      fromBadges,
      bySubject: telemetry.completedPrimaryBySubject || {},
      starsBySubject: telemetry.primaryStarsBySubject || {}
    }
  };
}

function evaluateBadgeCondition(badgeId, telemetry, nonMetaUnlockedCount = 0, gradeNum = 8) {
  const streak = Number(telemetry.streakDays || 0);
  const perfectCount = Number(telemetry.perfectFiveQCount || (telemetry.hasPerfectFiveQ ? 1 : 0));
  switch (badgeId) {
    // --- LOWER PRIMARY (Grades 1–3) — Long-Term 5-Level Progression ---
    case 'lp-first-star': {
      const c = telemetry.totalLessonsCompleted || 0;
      return { met: c >= 1, current: c, target: 1, progress: c >= 1 ? 100 : 0, progressLabel: c >= 1 ? 'Done!' : '0 of 1 adventure finished' };
    }
    case 'lp-world-explorer': {
      const distinctWorlds = Object.values(telemetry.lessonsByGroup || {}).filter(v => Number(v) > 0).length;
      return { met: distinctWorlds >= 3, current: distinctWorlds, target: 3, progress: Math.min(100, Math.round((distinctWorlds / 3) * 100)), progressLabel: `${distinctWorlds} of 3 learning worlds explored` };
    }
    case 'lp-shape-detective': {
      const target = gradeNum <= 2 ? 15 : 20;
      const m = telemetry.attemptsByGroup.maths || { total: 0, correct: 0 };
      return { met: m.correct >= target, current: m.correct, target, progress: Math.min(100, Math.round((m.correct / target) * 100)), progressLabel: `${m.correct} of ${target} Maths answers right` };
    }
    case 'lp-word-collector': {
      const target = gradeNum <= 2 ? 15 : 20;
      const e = telemetry.attemptsByGroup.english || { total: 0, correct: 0 };
      return { met: e.correct >= target, current: e.correct, target, progress: Math.min(100, Math.round((e.correct / target) * 100)), progressLabel: `${e.correct} of ${target} English answers right` };
    }
    case 'lp-kiswahili-explorer': {
      const c = telemetry.lessonsByGroup.languages || 0;
      return { met: c >= 4, current: c, target: 4, progress: Math.min(100, Math.round((c / 4) * 100)), progressLabel: `${c} of 4 Kiswahili adventures` };
    }
    case 'lp-animal-explorer': {
      const c = telemetry.lessonsByGroup.science || 0;
      return { met: c >= 4, current: c, target: 4, progress: Math.min(100, Math.round((c / 4) * 100)), progressLabel: `${c} of 4 Nature adventures` };
    }
    case 'lp-creative-star': {
      const c = telemetry.lessonsByGroup.creative || 0;
      return { met: c >= 4, current: c, target: 4, progress: Math.min(100, Math.round((c / 4) * 100)), progressLabel: `${c} of 4 Creative adventures` };
    }
    case 'lp-kind-helper': {
      const c = telemetry.lessonsByGroup.religious || 0;
      return { met: c >= 4, current: c, target: 4, progress: Math.min(100, Math.round((c / 4) * 100)), progressLabel: `${c} of 4 Kindness lessons` };
    }
    case 'lp-mango-counter': {
      const c = telemetry.lessonsByGroup.maths || 0;
      return { met: c >= 8, current: c, target: 8, progress: Math.min(100, Math.round((c / 8) * 100)), progressLabel: `${c} of 8 Maths adventures` };
    }
    case 'lp-reading-star': {
      const c = telemetry.lessonsByGroup.english || 0;
      return { met: c >= 8, current: c, target: 8, progress: Math.min(100, Math.round((c / 8) * 100)), progressLabel: `${c} of 8 English adventures` };
    }
    case 'lp-kiswahili-nyota': {
      const c = telemetry.lessonsByGroup.languages || 0;
      return { met: c >= 8, current: c, target: 8, progress: Math.min(100, Math.round((c / 8) * 100)), progressLabel: `${c} of 8 Kiswahili adventures` };
    }
    case 'lp-little-scientist': {
      const c = telemetry.lessonsByGroup.science || 0;
      return { met: c >= 8, current: c, target: 8, progress: Math.min(100, Math.round((c / 8) * 100)), progressLabel: `${c} of 8 Nature adventures` };
    }
    case 'lp-practice-pal': {
      const c = telemetry.revisionSessionsCount || 0;
      const met = streak >= 7 || c >= 10;
      const pct = met ? 100 : Math.max(Math.round((streak / 7) * 100), Math.round((c / 10) * 100));
      return { met, current: Math.max(streak, c), target: 10, progress: Math.min(100, pct), progressLabel: `${streak}/7-day streak or ${c}/10 practice challenges` };
    }
    case 'lp-number-star': {
      const target = 40;
      const m = telemetry.attemptsByGroup.maths || { total: 0, correct: 0 };
      const acc = m.total > 0 ? Math.round((m.correct / m.total) * 100) : 0;
      const met = m.total >= target && acc >= 85;
      const pct = met ? 100 : (m.total === 0 ? 0 : Math.min(95, Math.round((Math.min(m.total, target) / target) * (Math.min(acc, 85) / 85) * 100)));
      return { met, current: m.total, target, progress: pct, progressLabel: m.total > 0 ? `${m.total}/${target} Maths Qs (${acc}% avg)` : `0 of ${target} Maths questions` };
    }
    case 'lp-story-explorer': {
      const target = 40;
      const e = telemetry.attemptsByGroup.english || { total: 0, correct: 0 };
      const acc = e.total > 0 ? Math.round((e.correct / e.total) * 100) : 0;
      const met = e.total >= target && acc >= 85;
      const pct = met ? 100 : (e.total === 0 ? 0 : Math.min(95, Math.round((Math.min(e.total, target) / target) * (Math.min(acc, 85) / 85) * 100)));
      return { met, current: e.total, target, progress: pct, progressLabel: e.total > 0 ? `${e.total}/${target} English Qs (${acc}% avg)` : `0 of ${target} English questions` };
    }
    case 'lp-golden-score': {
      const met = perfectCount >= 5;
      return { met, current: perfectCount, target: 5, progress: Math.min(100, Math.round((perfectCount / 5) * 100)), progressLabel: `${perfectCount} of 5 perfect 100% rounds` };
    }
    case 'lp-curious-explorer': {
      const c = telemetry.totalLessonsCompleted || 0;
      const distinctWorlds = Object.values(telemetry.lessonsByGroup || {}).filter(v => Number(v) > 0).length;
      const met = c >= 25 && distinctWorlds >= 5;
      const pct = met ? 100 : Math.min(95, Math.round(((Math.min(c, 25) / 25) * 0.7 + (Math.min(distinctWorlds, 5) / 5) * 0.3) * 100));
      return { met, current: c, target: 25, progress: pct, progressLabel: `${c}/25 adventures across ${distinctWorlds}/5 worlds` };
    }
    case 'lp-monthly-habit': {
      const c = telemetry.totalLessonsCompleted || 0;
      const met = streak >= 21 || c >= 40;
      const pct = met ? 100 : Math.max(Math.round((streak / 21) * 100), Math.round((c / 40) * 100));
      return { met, current: c, target: 40, progress: Math.min(100, pct), progressLabel: `${streak}/21-day habit or ${c}/40 adventures` };
    }
    case 'lp-century-thinker': {
      const c = telemetry.totalCorrectAnswers || 0;
      return { met: c >= 150, current: c, target: 150, progress: Math.min(100, Math.round((c / 150) * 100)), progressLabel: `${c} of 150 bright answers` };
    }
    case 'lp-learning-champion': {
      const met = nonMetaUnlockedCount >= 12;
      return { met, current: nonMetaUnlockedCount, target: 12, progress: Math.min(100, Math.round((nonMetaUnlockedCount / 12) * 100)), progressLabel: `${nonMetaUnlockedCount} of 12 badges earned` };
    }

    // --- UPPER PRIMARY (Grades 4–5) — Long-Term 5-Level Progression ---
    case 'up-first-milestone': {
      const c = telemetry.totalLessonsCompleted || 0;
      return { met: c >= 1, current: c, target: 1, progress: c >= 1 ? 100 : 0, progressLabel: c >= 1 ? 'Completed' : '0 of 1 lesson completed' };
    }
    case 'up-world-navigator': {
      const distinctSubjects = Object.values(telemetry.lessonsByGroup || {}).filter(v => Number(v) > 0).length;
      return { met: distinctSubjects >= 3, current: distinctSubjects, target: 3, progress: Math.min(100, Math.round((distinctSubjects / 3) * 100)), progressLabel: `${distinctSubjects} of 3 subjects explored` };
    }
    case 'up-word-builder': {
      const e = telemetry.attemptsByGroup.english || { total: 0, correct: 0 };
      return { met: e.correct >= 20, current: e.correct, target: 20, progress: Math.min(100, Math.round((e.correct / 20) * 100)), progressLabel: `${e.correct} of 20 English answers right` };
    }
    case 'up-green-guardian': {
      const s = (telemetry.attemptsByGroup.science?.correct || 0) + (telemetry.attemptsByGroup.practical?.correct || 0);
      return { met: s >= 20, current: s, target: 20, progress: Math.min(100, Math.round((s / 20) * 100)), progressLabel: `${s} of 20 Science/Agri answers right` };
    }
    case 'up-maths-solver': {
      const c = telemetry.lessonsByGroup.maths || 0;
      return { met: c >= 6, current: c, target: 6, progress: Math.min(100, Math.round((c / 6) * 100)), progressLabel: `${c} of 6 Mathematics lessons` };
    }
    case 'up-reading-champion': {
      const c = telemetry.lessonsByGroup.english || 0;
      return { met: c >= 6, current: c, target: 6, progress: Math.min(100, Math.round((c / 6) * 100)), progressLabel: `${c} of 6 English lessons` };
    }
    case 'up-kiswahili-bingwa': {
      const c = telemetry.lessonsByGroup.languages || 0;
      return { met: c >= 6, current: c, target: 6, progress: Math.min(100, Math.round((c / 6) * 100)), progressLabel: `${c} of 6 Kiswahili lessons` };
    }
    case 'up-creative-talent': {
      const c = telemetry.lessonsByGroup.creative || 0;
      return { met: c >= 4, current: c, target: 4, progress: Math.min(100, Math.round((c / 4) * 100)), progressLabel: `${c} of 4 Creative Arts lessons` };
    }
    case 'up-young-scientist': {
      const c = telemetry.lessonsByGroup.science || 0;
      return { met: c >= 10, current: c, target: 10, progress: Math.min(100, Math.round((c / 10) * 100)), progressLabel: `${c} of 10 Science lessons` };
    }
    case 'up-agri-explorer': {
      const c = telemetry.lessonsByGroup.practical || 0;
      return { met: c >= 8, current: c, target: 8, progress: Math.min(100, Math.round((c / 8) * 100)), progressLabel: `${c} of 8 Agriculture lessons` };
    }
    case 'up-kenya-explorer': {
      const c = telemetry.lessonsByGroup.humanities || 0;
      return { met: c >= 8, current: c, target: 8, progress: Math.min(100, Math.round((c / 8) * 100)), progressLabel: `${c} of 8 Social Studies lessons` };
    }
    case 'up-values-champion': {
      const c = telemetry.lessonsByGroup.religious || 0;
      return { met: c >= 6, current: c, target: 6, progress: Math.min(100, Math.round((c / 6) * 100)), progressLabel: `${c} of 6 Religious Ed lessons` };
    }
    case 'up-practice-achiever': {
      const c = telemetry.revisionSessionsCount || 0;
      const met = streak >= 7 || c >= 12;
      const pct = met ? 100 : Math.max(Math.round((streak / 7) * 100), Math.round((c / 12) * 100));
      return { met, current: Math.max(streak, c), target: 12, progress: Math.min(100, pct), progressLabel: `${streak}/7-day streak or ${c}/12 practice sessions` };
    }
    case 'up-sharp-calculator': {
      const m = telemetry.attemptsByGroup.maths || { total: 0, correct: 0 };
      const acc = m.total > 0 ? Math.round((m.correct / m.total) * 100) : 0;
      const met = m.total >= 50 && acc >= 85;
      const pct = met ? 100 : (m.total === 0 ? 0 : Math.min(95, Math.round((Math.min(m.total, 50) / 50) * (Math.min(acc, 85) / 85) * 100)));
      return { met, current: m.total, target: 50, progress: pct, progressLabel: m.total > 0 ? `${m.total}/50 Maths Qs (${acc}%)` : '0 of 50 Maths questions' };
    }
    case 'up-full-marks': {
      const met = perfectCount >= 5;
      return { met, current: perfectCount, target: 5, progress: Math.min(100, Math.round((perfectCount / 5) * 100)), progressLabel: `${perfectCount} of 5 perfect 100% challenges` };
    }
    case 'up-dedicated-learner': {
      const c = telemetry.totalLessonsCompleted || 0;
      return { met: c >= 30, current: c, target: 30, progress: Math.min(100, Math.round((c / 30) * 100)), progressLabel: `${c} of 30 lessons completed` };
    }
    case 'up-progress-star': {
      const lvl = Number(telemetry.level || 1);
      return { met: lvl >= 8, current: lvl, target: 8, progress: Math.min(100, Math.round((lvl / 8) * 100)), progressLabel: `Level ${lvl} of 8` };
    }
    case 'up-monthly-scholar': {
      const c = telemetry.totalLessonsCompleted || 0;
      const met = streak >= 21 || c >= 50;
      const pct = met ? 100 : Math.max(Math.round((streak / 21) * 100), Math.round((c / 50) * 100));
      return { met, current: c, target: 50, progress: Math.min(100, pct), progressLabel: `${streak}/21-day habit or ${c}/50 lessons` };
    }
    case 'up-bicentennial-thinker': {
      const c = telemetry.totalCorrectAnswers || 0;
      return { met: c >= 200, current: c, target: 200, progress: Math.min(100, Math.round((c / 200) * 100)), progressLabel: `${c} of 200 verified answers` };
    }
    case 'up-primary-champion': {
      const met = nonMetaUnlockedCount >= 12;
      return { met, current: nonMetaUnlockedCount, target: 12, progress: Math.min(100, Math.round((nonMetaUnlockedCount / 12) * 100)), progressLabel: `${nonMetaUnlockedCount} of 12 badges unlocked` };
    }

    // --- SENIOR SCHOOL (Grades 11–12) — Pathway & Capstone Mastery ---
    case 'sn-pathway-launch': {
      const c = telemetry.totalLessonsCompleted || 0;
      return { met: c >= 1, current: c, target: 1, progress: c >= 1 ? 100 : 0, progressLabel: c >= 1 ? 'Completed' : '0 of 1 Senior School lesson' };
    }
    case 'sn-cross-disciplinary': {
      const distinct = Object.values(telemetry.lessonsByGroup || {}).filter(v => Number(v) > 0).length;
      return { met: distinct >= 3, current: distinct, target: 3, progress: Math.min(100, Math.round((distinct / 3) * 100)), progressLabel: `${distinct} of 3 Senior School subjects` };
    }
    case 'sn-core-literacy': {
      const c = (telemetry.attemptsByGroup.english?.correct || 0) + (telemetry.attemptsByGroup.languages?.correct || 0);
      return { met: c >= 20, current: c, target: 20, progress: Math.min(100, Math.round((c / 20) * 100)), progressLabel: `${c} of 20 English/Kiswahili Qs` };
    }
    case 'sn-quant-analyst': {
      const c = telemetry.attemptsByGroup.maths?.correct || 0;
      return { met: c >= 25, current: c, target: 25, progress: Math.min(100, Math.round((c / 25) * 100)), progressLabel: `${c} of 25 Senior Maths Qs` };
    }
    case 'sn-lab-investigator': {
      const c = telemetry.lessonsByGroup.science || 0;
      return { met: c >= 6, current: c, target: 6, progress: Math.min(100, Math.round((c / 6) * 100)), progressLabel: `${c} of 6 STEM science lessons` };
    }
    case 'sn-civic-thinker': {
      const c = (telemetry.lessonsByGroup.humanities || 0) + (telemetry.lessonsByGroup.general || 0);
      return { met: c >= 6, current: c, target: 6, progress: Math.min(100, Math.round((c / 6) * 100)), progressLabel: `${c} of 6 Social Sciences / CSL lessons` };
    }
    case 'sn-calculus-strategist': {
      const c = telemetry.lessonsByGroup.maths || 0;
      return { met: c >= 10, current: c, target: 10, progress: Math.min(100, Math.round((c / 10) * 100)), progressLabel: `${c} of 10 Senior Maths lessons` };
    }
    case 'sn-stem-synthesizer': {
      const tot = (telemetry.attemptsByGroup.science?.total || 0) + (telemetry.attemptsByGroup.technical?.total || 0);
      const cor = (telemetry.attemptsByGroup.science?.correct || 0) + (telemetry.attemptsByGroup.technical?.correct || 0);
      const acc = tot > 0 ? Math.round((cor / tot) * 100) : 0;
      const met = tot >= 40 && acc >= 80;
      return { met, current: tot, target: 40, progress: met ? 100 : Math.min(95, Math.round((Math.min(tot, 40) / 40) * (Math.min(acc, 80) / 80) * 100)), progressLabel: `${tot}/40 STEM Qs (${acc}%)` };
    }
    case 'sn-humanities-critic': {
      const tot = (telemetry.attemptsByGroup.humanities?.total || 0) + (telemetry.attemptsByGroup.english?.total || 0);
      const cor = (telemetry.attemptsByGroup.humanities?.correct || 0) + (telemetry.attemptsByGroup.english?.correct || 0);
      const acc = tot > 0 ? Math.round((cor / tot) * 100) : 0;
      const met = tot >= 30 && acc >= 80;
      return { met, current: tot, target: 30, progress: met ? 100 : Math.min(95, Math.round((Math.min(tot, 30) / 30) * (Math.min(acc, 80) / 80) * 100)), progressLabel: `${tot}/30 Humanities/Lit Qs (${acc}%)` };
    }
    case 'sn-exam-discipline': {
      const c = telemetry.revisionSessionsCount || 0;
      const met = streak >= 10 || c >= 15;
      const pct = met ? 100 : Math.max(Math.round((streak / 10) * 100), Math.round((c / 15) * 100));
      return { met, current: Math.max(streak, c), target: 15, progress: Math.min(100, pct), progressLabel: `${streak}/10-day streak or ${c}/15 revision sessions` };
    }
    case 'sn-distinction-streak': {
      const c = telemetry.highScoreAssessments90 || 0;
      return { met: c >= 6, current: c, target: 6, progress: Math.min(100, Math.round((c / 6) * 100)), progressLabel: `${c} of 6 assessments at 90%+` };
    }
    case 'sn-homework-exemplar': {
      const c = telemetry.onTimeHomeworks || 0;
      return { met: c >= 15, current: c, target: 15, progress: Math.min(100, Math.round((c / 15) * 100)), progressLabel: `${c} of 15 on-time assignments` };
    }
    case 'sn-senior-specialist': {
      const c = telemetry.totalLessonsCompleted || 0;
      return { met: c >= 35, current: c, target: 35, progress: Math.min(100, Math.round((c / 35) * 100)), progressLabel: `${c} of 35 Senior lessons` };
    }
    case 'sn-30-day-habit': {
      const c = telemetry.totalLessonsCompleted || 0;
      const met = streak >= 30 || c >= 60;
      const pct = met ? 100 : Math.max(Math.round((streak / 30) * 100), Math.round((c / 60) * 100));
      return { met, current: c, target: 60, progress: Math.min(100, pct), progressLabel: `${streak}/30-day habit or ${c}/60 lessons` };
    }
    case 'sn-300-verified': {
      const c = telemetry.totalQuestionsAnswered || 0;
      return { met: c >= 300, current: c, target: 300, progress: Math.min(100, Math.round((c / 300) * 100)), progressLabel: `${c} of 300 Senior questions` };
    }
    case 'sn-senior-laureate': {
      const met = nonMetaUnlockedCount >= 10;
      return { met, current: nonMetaUnlockedCount, target: 10, progress: Math.min(100, Math.round((nonMetaUnlockedCount / 10) * 100)), progressLabel: `${nonMetaUnlockedCount} of 10 Senior badges unlocked` };
    }

    // --- SCHOLAR (Grades 6–10 — Preserved Unchanged) ---
    case 'maths-master': {
      const m = telemetry.attemptsByGroup.maths || { total: 0, correct: 0 };
      const acc = m.total > 0 ? Math.round((m.correct / m.total) * 100) : 0;
      const met = m.total >= 10 && acc >= 90;
      const pct = met ? 100 : (m.total === 0 ? 0 : Math.min(95, Math.round((Math.min(m.total, 10) / 10) * (acc / 90) * 100)));
      return { met, current: m.total, target: 10, progress: pct, progressLabel: m.total > 0 ? `${m.total}/10 Qs • ${acc}% avg (need 90%+)` : '0 of 10 Maths questions' };
    }
    case 'science-star': {
      const c = telemetry.lessonsByGroup.science || 0;
      return { met: c >= 15, current: c, target: 15, progress: Math.min(100, Math.round((c / 15) * 100)), progressLabel: `${c} of 15 Science lessons` };
    }
    case 'pretech-innovator': {
      const c = telemetry.lessonsByGroup.technical || 0;
      return { met: c >= 5, current: c, target: 5, progress: Math.min(100, Math.round((c / 5) * 100)), progressLabel: `${c} of 5 Pre-Tech lessons` };
    }
    case 'agribusiness-ace': {
      const c = telemetry.lessonsByGroup.practical || 0;
      return { met: c >= 5, current: c, target: 5, progress: Math.min(100, Math.round((c / 5) * 100)), progressLabel: `${c} of 5 Agriculture lessons` };
    }
    case 'english-scholar': {
      const c = telemetry.lessonsByGroup.english || 0;
      return { met: c >= 8, current: c, target: 8, progress: Math.min(100, Math.round((c / 8) * 100)), progressLabel: `${c} of 8 English lessons` };
    }
    case 'kiswahili-bingwa': {
      const c = telemetry.lessonsByGroup.languages || 0;
      return { met: c >= 8, current: c, target: 8, progress: Math.min(100, Math.round((c / 8) * 100)), progressLabel: `${c} of 8 Kiswahili lessons` };
    }
    case 'constitutional-scholar': {
      const h = telemetry.attemptsByGroup.humanities || { total: 0, correct: 0 };
      const acc = h.total > 0 ? Math.round((h.correct / h.total) * 100) : 0;
      const met = h.total >= 10 && acc >= 85;
      const pct = met ? 100 : (h.total === 0 ? 0 : Math.min(95, Math.round((Math.min(h.total, 10) / 10) * (acc / 85) * 100)));
      return { met, current: h.total, target: 10, progress: pct, progressLabel: h.total > 0 ? `${h.total}/10 Qs • ${acc}% avg (need 85%+)` : '0 of 10 Social Studies questions' };
    }
    case 'east-africa-geographer': {
      const c = telemetry.lessonsByGroup.humanities || 0;
      return { met: c >= 5, current: c, target: 5, progress: Math.min(100, Math.round((c / 5) * 100)), progressLabel: `${c} of 5 Social Studies lessons` };
    }
    case 'kjsea-readiness': {
      const c = telemetry.highScoreAssessments90 || 0;
      return { met: c >= 5, current: c, target: 5, progress: Math.min(100, Math.round((c / 5) * 100)), progressLabel: `${c} of 5 assessments at 90%+` };
    }
    case 'kpsea-foundation': {
      const c = telemetry.totalLessonsCompleted || 0;
      return { met: c >= 5, current: c, target: 5, progress: Math.min(100, Math.round((c / 5) * 100)), progressLabel: `${c} of 5 lessons completed` };
    }
    case 'consistent-learner': {
      const c = telemetry.totalLessonsCompleted || 0;
      return { met: c >= 20, current: c, target: 20, progress: Math.min(100, Math.round((c / 20) * 100)), progressLabel: `${c} of 20 lessons completed` };
    }
    case 'perfect-score': {
      const met = Boolean(telemetry.hasPerfectFiveQ);
      return { met, current: met ? 1 : 0, target: 1, progress: met ? 100 : 0, progressLabel: met ? '100% Achieved' : '0 of 1 perfect 5Q quiz' };
    }
    case 'eagle-eye': {
      const c = telemetry.totalCorrectAnswers || 0;
      return { met: c >= 25, current: c, target: 25, progress: Math.min(100, Math.round((c / 25) * 100)), progressLabel: `${c} of 25 correct answers` };
    }
    case 'homework-hero': {
      const c = telemetry.onTimeHomeworks || 0;
      return { met: c >= 10, current: c, target: 10, progress: Math.min(100, Math.round((c / 10) * 100)), progressLabel: `${c} of 10 on-time assignments` };
    }
    case 'centennial-scholar': {
      const c = telemetry.totalQuestionsAnswered || 0;
      return { met: c >= 100, current: c, target: 100, progress: Math.min(100, Math.round((c / 100) * 100)), progressLabel: `${c} of 100 questions answered` };
    }
    case 'revision-champion': {
      const c = telemetry.revisionSessionsCount || 0;
      return { met: c >= 20, current: c, target: 20, progress: Math.min(100, Math.round((c / 20) * 100)), progressLabel: `${c} of 20 revision sessions` };
    }
    case 'level-20-legend': {
      const lvl = telemetry.level || 1;
      const met = lvl >= 20;
      const pct = met ? 100 : (telemetry.totalXp > 0 ? Math.min(99, Math.round((telemetry.totalXp / 21000) * 100)) : 0);
      return { met, current: lvl, target: 20, progress: pct, progressLabel: `Level ${lvl} of 20 (${telemetry.totalXp} / 21,000 XP)` };
    }
    case 'grandmaster': {
      const met = nonMetaUnlockedCount >= 15;
      return { met, current: nonMetaUnlockedCount, target: 15, progress: Math.min(100, Math.round((nonMetaUnlockedCount / 15) * 100)), progressLabel: `${nonMetaUnlockedCount} of 15 badges unlocked` };
    }
    default:
      return { met: false, current: 0, target: 1, progress: 0, progressLabel: '0%' };
  }
}

function getPersistedEarnedMap(studentProfileId) {
  ensureBadgeSchema();
  const sId = String(studentProfileId || '').trim().toLowerCase();
  const rows = assessmentDb.getDb().prepare(`
    SELECT badge_id, xp_reward, unlocked_at, unlocked_at_ms
    FROM student_earned_badges
    WHERE student_id = ?
    ORDER BY unlocked_at_ms DESC
  `).all(sId);
  const map = new Map();
  for (const r of rows) map.set(r.badge_id, r);
  return map;
}

/**
 * Evaluates all grade-appropriate badges & authoritative stars from real database records,
 * atomically persists newly earned badges + one-time XP rewards, and returns unified state.
 */
function evaluateAndSyncBadges(studentProfileId, studentProfile = {}, { tdb = null, timeZone = timeService.DEFAULT_TIMEZONE, awardXp = true, readOnly = false, grade = null } = {}) {
  ensureBadgeSchema();
  const resolvedGrade = grade || studentProfile?.grade || studentProfile?.yearGroup || studentProfile?.year || 'Grade 8';
  const { tierGroup, gradeNum, catalogue, metaId } = getCatalogueForGrade(resolvedGrade);
  const sId = String(studentProfileId || '').trim().toLowerCase();
  if (!sId) {
    return {
      badges: [],
      badgeTierGroup: tierGroup,
      stars: { starsEarned: 0, starsAvailable: 0, breakdown: { fromLessons: 0, fromChallenges: 0, fromHomework: 0, fromBadges: 0 } },
      summary: { total: catalogue.length, unlocked: 0, inProgress: 0, locked: catalogue.length, pct: 0, latestUnlocked: null, nextUp: null },
      newlyUnlocked: [],
      totalNewBadgeXp: 0
    };
  }

  const telemetry = collectStudentTelemetry(studentProfileId, studentProfile, tdb);
  const earnedMap = getPersistedEarnedMap(sId);
  const newlyUnlocked = [];
  let totalNewBadgeXp = 0;

  // Pass 1: Evaluate all non-meta badges
  const nonMetaDefs = catalogue.filter(b => b.id !== metaId);
  const evalResults = new Map();
  let nonMetaUnlockedCount = 0;

  for (const def of nonMetaDefs) {
    const ev = evaluateBadgeCondition(def.id, telemetry, 0, gradeNum);
    const alreadyEarned = earnedMap.has(def.id);
    if (alreadyEarned || ev.met) {
      nonMetaUnlockedCount += 1;
      if (!alreadyEarned && ev.met && !readOnly) {
        const awarded = persistBadgeAwardAtomic(sId, def, ev, awardXp);
        if (awarded.inserted) {
          earnedMap.set(def.id, awarded.row);
          newlyUnlocked.push({ ...def, unlockedAt: awarded.row.unlocked_at, xpCredited: awarded.xpCredited });
          totalNewBadgeXp += awarded.xpCredited;
        }
      } else if (!alreadyEarned && ev.met && readOnly) {
        earnedMap.set(def.id, { badge_id: def.id, xp_reward: Number(def.xpReward || 0), unlocked_at: new Date().toISOString(), unlocked_at_ms: Date.now() });
      }
    }
    evalResults.set(def.id, ev);
  }

  // Pass 2: Evaluate meta-badge (Learning Champion / Primary Champion / Grandmaster)
  const metaDef = catalogue.find(b => b.id === metaId);
  if (metaDef) {
    const metaEv = evaluateBadgeCondition(metaDef.id, telemetry, nonMetaUnlockedCount, gradeNum);
    const alreadyEarned = earnedMap.has(metaDef.id);
    if (!alreadyEarned && metaEv.met && !readOnly) {
      const awarded = persistBadgeAwardAtomic(sId, metaDef, metaEv, awardXp);
      if (awarded.inserted) {
        earnedMap.set(metaDef.id, awarded.row);
        newlyUnlocked.push({ ...metaDef, unlockedAt: awarded.row.unlocked_at, xpCredited: awarded.xpCredited });
        totalNewBadgeXp += awarded.xpCredited;
      }
    } else if (!alreadyEarned && metaEv.met && readOnly) {
      earnedMap.set(metaDef.id, { badge_id: metaDef.id, xp_reward: Number(metaDef.xpReward || 0), unlocked_at: new Date().toISOString(), unlocked_at_ms: Date.now() });
    }
    evalResults.set(metaDef.id, metaEv);
  }

  // Sync profile XP & level if new badge XP was credited
  if (totalNewBadgeXp > 0 && studentProfile) {
    const authoritativeXp = Math.max(Number(studentProfile.totalXp || 0) + totalNewBadgeXp, assessmentDb.getStudentLedgerXpTotal(sId));
    studentProfile.totalXp = authoritativeXp;
    studentProfile.xp = authoritativeXp;
    const rankNow = progressionEngine.getLevelAndRank(authoritativeXp);
    studentProfile.level = rankNow.level;
    studentProfile.rankTier = rankNow.rankTier;
    studentProfile.rankName = rankNow.levelTitle;
  }

  // Build authoritative grade-appropriate display array
  const badges = catalogue.map(def => {
    const ev = evalResults.get(def.id) || { met: false, current: 0, target: 1, progress: 0, progressLabel: '0%' };
    const earnedRow = earnedMap.get(def.id) || null;
    const isUnlocked = Boolean(earnedRow);
    const isInProgress = !isUnlocked && ev.progress > 0;
    const status = isUnlocked ? 'unlocked' : (isInProgress ? 'in_progress' : 'locked');
    const unlockedAt = earnedRow ? earnedRow.unlocked_at : null;
    const dateLabel = unlockedAt ? timeService.formatLocalDateTime(unlockedAt, timeZone) : (isInProgress ? `${ev.progress}%` : 'Locked');

    return {
      ...def,
      name: def.title,
      description: def.desc,
      unlockConditions: def.criteria,
      achievementLevel: inferAchievementLevel(def),
      studentId: sId,
      status,
      unlocked: isUnlocked,
      progress: isUnlocked ? 100 : ev.progress,
      current: ev.current,
      target: ev.target,
      progressLabel: isUnlocked ? (gradeNum <= 3 ? 'Earned ★' : 'Completed') : ev.progressLabel,
      unlockedAt,
      awardedAt: unlockedAt,
      date: dateLabel
    };
  });

  const unlockedList = badges.filter(b => b.status === 'unlocked');
  const inProgressList = badges.filter(b => b.status === 'in_progress').sort((a, b) => b.progress - a.progress);
  const lockedList = badges.filter(b => b.status === 'locked');

  const stars = computeAuthoritativeStars(telemetry, unlockedList.length, gradeNum);

  if (studentProfile) {
    studentProfile.starsEarned = stars.starsEarned;
    studentProfile.starsAvailable = stars.starsAvailable;
    studentProfile.unlockedAchievements = unlockedList.map(b => ({
      id: b.id,
      title: b.title,
      description: b.desc,
      tier: b.tier,
      xpReward: b.xpReward,
      unlockedAt: b.unlockedAt
    }));
  }

  const latestUnlocked = [...unlockedList].sort((a, b) => Date.parse(b.unlockedAt || 0) - Date.parse(a.unlockedAt || 0))[0] || null;
  const preferredFirstId = gradeNum <= 3 ? 'lp-first-star' : (gradeNum <= 5 ? 'up-first-milestone' : (gradeNum >= 11 ? 'sn-pathway-launch' : 'kpsea-foundation'));
  const nextUp = inProgressList[0] || lockedList.find(b => b.id === preferredFirstId) || lockedList[0] || null;

  return {
    badges,
    badgeTierGroup: tierGroup,
    stars,
    newlyUnlocked,
    totalNewBadgeXp,
    summary: {
      total: badges.length,
      unlocked: unlockedList.length,
      inProgress: inProgressList.length,
      locked: lockedList.length,
      pct: badges.length > 0 ? Math.round((unlockedList.length / badges.length) * 100) : 0,
      latestUnlocked: latestUnlocked ? { id: latestUnlocked.id, title: latestUnlocked.title, tier: latestUnlocked.tier, date: latestUnlocked.date, unlockedAt: latestUnlocked.unlockedAt } : null,
      nextUp: nextUp ? { id: nextUp.id, title: nextUp.title, progress: nextUp.progress, progressLabel: nextUp.progressLabel, xpReward: nextUp.xpReward } : null
    }
  };
}

function persistBadgeAwardAtomic(studentIdLower, def, evidence, awardXp = true) {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const sqlDb = assessmentDb.getDb();

  const res = sqlDb.prepare(`
    INSERT OR IGNORE INTO student_earned_badges (
      student_id, badge_id, xp_reward, unlocked_at, unlocked_at_ms, evidence_json
    ) VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    studentIdLower,
    def.id,
    Number(def.xpReward || 0),
    nowIso,
    nowMs,
    JSON.stringify({ current: evidence.current, target: evidence.target, label: evidence.progressLabel })
  );

  if (res.changes === 0) {
    const existing = sqlDb.prepare(`SELECT badge_id, xp_reward, unlocked_at, unlocked_at_ms FROM student_earned_badges WHERE student_id = ? AND badge_id = ?`).get(studentIdLower, def.id);
    return { inserted: false, xpCredited: 0, row: existing };
  }

  let xpCredited = 0;
  if (awardXp && def.xpReward > 0) {
    try {
      const xpRes = assessmentDb.recordXpAtomic({
        studentId: studentIdLower,
        referenceId: `badge_reward:${def.id}`,
        activityType: 'badge_unlocked',
        amount: Number(def.xpReward),
        description: `Badge Unlocked: ${def.title}`
      });
      if (xpRes && xpRes.awarded && xpRes.xpEarned > 0) {
        xpCredited = Number(xpRes.xpEarned);
      }
    } catch (_e) {}
  }

  return {
    inserted: true,
    xpCredited,
    row: { badge_id: def.id, xp_reward: Number(def.xpReward || 0), unlocked_at: nowIso, unlocked_at_ms: nowMs }
  };
}

function clearStudentBadgesForTesting(studentProfileId) {
  ensureBadgeSchema();
  const sId = String(studentProfileId || '').trim().toLowerCase();
  if (!sId) return;
  try {
    assessmentDb.getDb().prepare(`DELETE FROM student_earned_badges WHERE student_id = ?`).run(sId);
  } catch (_e) {}
}

module.exports = {
  BADGE_CATALOGUE,
  UPPER_PRIMARY_BADGE_CATALOGUE,
  getLowerPrimaryBadges,
  getCatalogueForGrade,
  collectStudentTelemetry,
  computeAuthoritativeStars,
  ensureBadgeSchema,
  evaluateAndSyncBadges,
  clearStudentBadgesForTesting
};

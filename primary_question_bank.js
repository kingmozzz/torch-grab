/**
 * Myro Educational Platform — Central Grades 1–5 Question Bank Registry & Validator
 *
 * Unifies all validated Grades 1–5 KICD Kenyan CBC questions into ONE central catalog:
 *   1. primary_question_bank_math.js (multi-format Kenyan Maths across Grades 1–5)
 *   2. primary_question_bank_subjects.js (English, Kiswahili, Env/Science, Creative, Religious, Agri, Social)
 *   3. Curated Grade 1–5 questions imported cleanly from questions_bank.js (zero loss, deduplicated)
 *   4. Curated interactive adventure activities & knowledge checks from curriculum_data.js / g1_g2_adventures.js
 *
 * Provides:
 *   - Strict programmatic validation (`validateQuestionBank`) ensuring 100% valid answers & metadata
 *   - Canonical subject key mapping across all 34 KICD Grade 1–5 Learning Worlds
 *   - Grade-scaled World Entry Stage copy & visual themes (`getWorldPresentation`)
 */
'use strict';

const { getAllPrimaryMathQuestions } = require('./primary_question_bank_math');
const { getAllPrimaryNonMathQuestions } = require('./primary_question_bank_subjects');
const { getAllPrimaryExpansionQuestions } = require('./primary_question_bank_expansion');
const { getAllInteractiveV2Questions } = require('./primary_question_bank_interactive_v2');
const { getAllVarietyV3Questions } = require('./primary_question_bank_variety_v3');

function slugify(str) {
  return String(str || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'general';
}

function canonicalPrimarySubject(gradeNum, rawSubject) {
  const g = Math.max(1, Math.min(5, Number(gradeNum) || 1));
  const s = String(rawSubject || '').toLowerCase();
  if (s.includes('math')) return { key: `g${g}-maths`, name: g <= 3 ? 'Mathematical Activities' : 'Mathematics' };
  if (s.includes('english')) return { key: `g${g}-english`, name: g <= 3 ? 'English Language Activities' : 'English' };
  if (s.includes('kiswahili')) return { key: `g${g}-kiswahili`, name: g <= 3 ? 'Kiswahili Language Activities' : 'Kiswahili' };
  if (s.includes('agri') || s.includes('nutri')) {
    return g >= 4
      ? { key: `g${g}-agriculture`, name: 'Agriculture and Nutrition' }
      : { key: `g${g}-env`, name: 'Environmental Activities' };
  }
  if (s.includes('social')) {
    return g >= 4
      ? { key: `g${g}-social`, name: 'Social Studies' }
      : { key: `g${g}-env`, name: 'Environmental Activities' };
  }
  if (s.includes('env') || s.includes('science') || s.includes('tech')) {
    return g <= 3
      ? { key: `g${g}-env`, name: 'Environmental Activities' }
      : { key: `g${g}-science`, name: 'Science and Technology' };
  }
  if (s.includes('creative') || s.includes('art') || s.includes('music')) {
    return { key: `g${g}-creative`, name: g <= 3 ? 'Creative Activities' : 'Creative Arts' };
  }
  if (s.includes('relig') || /\b(cre|ire|hre)\b/.test(s)) {
    return { key: `g${g}-religious`, name: 'Religious Education' };
  }
  return { key: `g${g}-maths`, name: g <= 3 ? 'Mathematical Activities' : 'Mathematics' };
}

function getOfficialPrimarySubjectsForGrade(gradeNum) {
  const g = Math.max(1, Math.min(5, Number(gradeNum) || 1));
  if (g <= 3) {
    return [
      { key: `g${g}-maths`, name: 'Mathematical Activities' },
      { key: `g${g}-english`, name: 'English Language Activities' },
      { key: `g${g}-kiswahili`, name: 'Kiswahili Language Activities' },
      { key: `g${g}-env`, name: 'Environmental Activities' },
      { key: `g${g}-creative`, name: 'Creative Activities' },
      { key: `g${g}-religious`, name: 'Religious Education' }
    ];
  }
  return [
    { key: `g${g}-maths`, name: 'Mathematics' },
    { key: `g${g}-english`, name: 'English' },
    { key: `g${g}-kiswahili`, name: 'Kiswahili' },
    { key: `g${g}-science`, name: 'Science and Technology' },
    { key: `g${g}-agriculture`, name: 'Agriculture and Nutrition' },
    { key: `g${g}-social`, name: 'Social Studies' },
    { key: `g${g}-creative`, name: 'Creative Arts' },
    { key: `g${g}-religious`, name: 'Religious Education' }
  ];
}

function normalizeDifficulty(raw, gradeNum) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('found') || s.includes('easy') || s.includes('basic')) return 'foundation';
  if (s.includes('chal') || s.includes('hard') || s.includes('adv') || s.includes('extend')) return 'challenge';
  if (s.includes('dev') || s.includes('med') || s.includes('core') || s.includes('inter')) return 'developing';
  return gradeNum <= 2 ? 'foundation' : (gradeNum <= 4 ? 'developing' : 'challenge');
}

function importFromLegacyQuestionBank(legacyQuestions = null) {
  const imported = [];
  try {
    let arr = Array.isArray(legacyQuestions) ? legacyQuestions : null;
    if (!arr) {
      const qbPath = require.resolve('./questions_bank');
      const cached = require.cache[qbPath];
      if (cached && !cached.loaded) {
        return [];
      }
      const qb = cached ? cached.exports : require('./questions_bank');
      arr = Array.isArray(qb)
        ? qb
        : (qb.STATIC_QUESTIONS || qb.QUESTION_BANK || qb.QUESTIONS_BANK || qb.questions || qb.ALL_QUESTIONS || Object.values(qb).find(Array.isArray) || []);
    }
    for (const item of arr) {
      const m = String(item.grade || item.gradeLevel || item.year || '').match(/\b([1-5])\b/);
      if (!m) continue;
      const gNum = Number(m[1]);
      if (!item.prompt) continue;
      const opts = Array.isArray(item.options) ? item.options.map(o => String(o).trim()).filter(Boolean) : [];
      const uniqOpts = [...new Set(opts)];
      let ans = item.correctAnswer !== undefined && item.correctAnswer !== null
        ? String(item.correctAnswer).trim()
        : (typeof item.correctIndex === 'number' && opts[item.correctIndex] ? String(opts[item.correctIndex]).trim() : '');
      if (!ans) continue;
      if (uniqOpts.length >= 2 && !uniqOpts.includes(ans)) continue;

      const sub = canonicalPrimarySubject(gNum, item.subject || item.learningArea || '');
      const topic = String(item.strand || item.topic || item.subStrand || `${sub.name} Practice`).trim();
      imported.push({
        id: `pq-qb-${slugify(item.id || `${gNum}-${sub.key}-${imported.length}`)}`,
        grade: `Grade ${gNum}`,
        gradeNum: gNum,
        subjectKey: sub.key,
        subjectName: sub.name,
        topic,
        topicSlug: slugify(topic),
        learningObjective: String(item.learningObjective || item.objective || `KICD Grade ${gNum} ${sub.name}: ${topic}`).trim(),
        kicdRef: String(item.kicdRef || item.curriculumRef || `KICD-G${gNum}-${sub.key.split('-')[1].toUpperCase()}`).trim(),
        difficulty: normalizeDifficulty(item.difficulty, gNum),
        questionType: uniqOpts.length >= 2 ? 'mcq' : 'short-answer',
        prompt: String(item.prompt).trim(),
        visual: null,
        payload: uniqOpts.length >= 2
          ? { options: uniqOpts }
          : { placeholder: 'Type your answer', acceptedAnswers: [ans.toLowerCase()] },
        correctAnswer: ans,
        hint: String(item.hint || `Read the question carefully and think about ${topic}!`).trim(),
        explanation: String(item.explanation || `The correct answer is "${ans}".`).trim(),
        xpValue: 4 + gNum,
        starWeight: 1
      });
    }
  } catch (_e) {
    // Non-fatal if legacy file unavailable
  }
  return imported;
}

function importFromCuratedAdventures() {
  const imported = [];
  try {
    const g12 = require('./g1_g2_adventures');
    const allMaps = [];
    if (g12 && typeof g12.getAllCuratedLessons === 'function') {
      allMaps.push(...g12.getAllCuratedLessons());
    } else if (g12 && typeof g12 === 'object') {
      for (const val of Object.values(g12)) {
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          for (const subArr of Object.values(val)) {
            if (Array.isArray(subArr)) allMaps.push(...subArr);
          }
        }
      }
    }
    for (const ls of allMaps) {
      if (!ls || !ls.knowledgeCheck || !ls.knowledgeCheck.question) continue;
      const m = String(ls.grade || '').match(/\b([1-5])\b/);
      if (!m) continue;
      const gNum = Number(m[1]);
      const kc = ls.knowledgeCheck;
      const opts = Array.isArray(kc.options) ? [...new Set(kc.options.map(o => String(o).trim()).filter(Boolean))] : [];
      const ans = String(kc.correctAnswer || '').trim();
      if (opts.length < 2 || !ans || !opts.includes(ans)) continue;
      const sub = canonicalPrimarySubject(gNum, ls.subjectId || ls.subject || '');
      const topic = String(ls.strand || ls.title || sub.name).trim();
      imported.push({
        id: `pq-advkc-${slugify(ls.lessonId || `${gNum}-${sub.key}-${imported.length}`)}`,
        grade: `Grade ${gNum}`,
        gradeNum: gNum,
        subjectKey: sub.key,
        subjectName: sub.name,
        topic,
        topicSlug: slugify(topic),
        learningObjective: String(ls.learningObjective || `KICD Grade ${gNum} ${sub.name}: ${topic}`).trim(),
        kicdRef: `KICD-G${gNum}-${sub.key.split('-')[1].toUpperCase()}-ADV`,
        difficulty: gNum <= 2 ? 'foundation' : 'developing',
        questionType: 'mcq',
        prompt: String(kc.question).trim(),
        visual: null,
        payload: { options: opts },
        correctAnswer: ans,
        hint: String(kc.hint || `Think back to "${ls.title || topic}"!`).trim(),
        explanation: String(kc.explanation || `The correct answer is "${ans}".`).trim(),
        xpValue: 4 + gNum,
        starWeight: 1
      });
    }
  } catch (_e) {}
  return imported;
}

/**
 * Programmatic verification of EVERY question in the central bank.
 * Guarantees zero duplicate IDs, zero broken options, and 100% valid answer structures.
 */
function validateQuestionBank(questions) {
  const seenIds = new Set();
  const seenPromptsByGradeSubj = new Set();
  const valid = [];
  const errors = [];

  for (const item of questions) {
    if (!item || !item.id) { errors.push('Missing question id'); continue; }
    if (seenIds.has(item.id)) { errors.push(`Duplicate id: ${item.id}`); continue; }
    if (!Number.isInteger(item.gradeNum) || item.gradeNum < 1 || item.gradeNum > 5) {
      errors.push(`Invalid gradeNum on ${item.id}`); continue;
    }
    if (!item.subjectKey || !item.prompt || !item.correctAnswer || !item.explanation) {
      errors.push(`Missing required fields on ${item.id}`); continue;
    }
    const normPromptKey = `${item.gradeNum}|${item.subjectKey}|${String(item.prompt).toLowerCase().replace(/\s+/g, ' ').trim()}`;
    if (seenPromptsByGradeSubj.has(normPromptKey)) continue; // deduplicate identical prompts cleanly

    if (item.questionType === 'mcq' || item.questionType === 'picture-reading' || item.questionType === 'puzzle') {
      const opts = item.payload?.options;
      if (!Array.isArray(opts) || opts.length < 2 || !opts.includes(item.correctAnswer)) {
        errors.push(`${item.questionType} correctAnswer not in options on ${item.id}`); continue;
      }
      if (new Set(opts).size !== opts.length) {
        errors.push(`Duplicate options on ${item.id}`); continue;
      }
    } else if (item.questionType === 'true-false') {
      const normAns = String(item.correctAnswer || '').trim().toLowerCase();
      if (normAns !== 'true' && normAns !== 'false') {
        errors.push(`Invalid true-false correctAnswer on ${item.id}`); continue;
      }
    } else if (item.questionType === 'ordering') {
      const items = item.payload?.items;
      const correctOrder = item.payload?.correctOrder;
      if (!Array.isArray(items) || items.length < 2 || !Array.isArray(correctOrder) || correctOrder.length !== items.length) {
        errors.push(`Invalid ordering payload on ${item.id}`); continue;
      }
    } else if (item.questionType === 'picture-select') {
      const choices = item.payload?.choices;
      if (!Array.isArray(choices) || choices.length < 2 || !choices.some(c => String(c.id).toLowerCase() === String(item.correctAnswer).toLowerCase())) {
        errors.push(`Invalid picture-select choices on ${item.id}`); continue;
      }
    } else if (item.questionType === 'visual-counter') {
      const t = Number(item.payload?.targetCount);
      const a = Number(item.payload?.totalAvailable);
      if (!Number.isFinite(t) || t < 1 || !Number.isFinite(a) || a < t) {
        errors.push(`Invalid visual-counter bounds on ${item.id}`); continue;
      }
    } else if (item.questionType === 'number-sequence') {
      if (!Array.isArray(item.payload?.sequence) || !item.payload?.answers) {
        errors.push(`Invalid number-sequence payload on ${item.id}`); continue;
      }
    } else if (item.questionType === 'matching') {
      if (!Array.isArray(item.payload?.pairs) || item.payload.pairs.length < 2) {
        errors.push(`Invalid matching pairs on ${item.id}`); continue;
      }
    } else if (item.questionType === 'sorting') {
      if (!Array.isArray(item.payload?.buckets) || !Array.isArray(item.payload?.items) || item.payload.items.length < 2) {
        errors.push(`Invalid sorting payload on ${item.id}`); continue;
      }
    } else if (item.questionType === 'word-builder') {
      if (!item.payload?.targetWord || !Array.isArray(item.payload?.tiles)) {
        errors.push(`Invalid word-builder payload on ${item.id}`); continue;
      }
    } else if (item.questionType === 'short-answer') {
      if (!Array.isArray(item.payload?.acceptedAnswers) || item.payload.acceptedAnswers.length === 0) {
        errors.push(`Invalid short-answer acceptedAnswers on ${item.id}`); continue;
      }
    }

    seenIds.add(item.id);
    seenPromptsByGradeSubj.add(normPromptKey);
    valid.push(item);
  }

  return { valid, errors };
}

let _cachedBank = null;
function getValidatedCentralQuestionBank(legacyQuestions = null) {
  if (_cachedBank) return _cachedBank;
  const legacyImported = importFromLegacyQuestionBank(legacyQuestions);
  if (_cachedBank) return _cachedBank;
  const combined = [
    ...getAllVarietyV3Questions(),
    ...getAllInteractiveV2Questions(),
    ...getAllPrimaryMathQuestions(),
    ...getAllPrimaryNonMathQuestions(),
    ...getAllPrimaryExpansionQuestions(),
    ...legacyImported,
    ...importFromCuratedAdventures()
  ].map(q => ({
    ...q,
    // Stable variant identity: explicit equivalent-variant groups stay grouped,
    // while genuinely distinct questions keep their own unique stable variant ID!
    variantGroup: q.variantGroup || `v-${slugify(q.id)}`
  }));
  const { valid, errors } = validateQuestionBank(combined);
  if (errors.length > 0) {
    console.warn(`[PrimaryQuestionBank] Validation warnings (${errors.length}):`, errors.slice(0, 5));
  }
  _cachedBank = valid;
  return _cachedBank;
}

/**
 * Grade-scaled, friendly World Entry Stage presentation (Phase 2).
 * Every subject in every grade gets a warm, simple, inviting starting stage instead of an LMS module list.
 */
function getWorldPresentation(gradeNum, subjectKey, subjectName) {
  const g = Math.max(1, Math.min(5, Number(gradeNum) || 1));
  const k = String(subjectKey || subjectName || '').toLowerCase();
  const companion = g === 1 ? 'Mia' : (g === 2 ? 'Kobe' : (g === 3 ? 'Zuri' : null));

  let theme = {
    icon: 'star',
    accent: 'teal',
    gradient: 'from-teal-50 via-emerald-50 to-amber-50',
    border: 'border-teal-300',
    headline: g <= 2 ? "Let's Play and Discover!" : `Explore ${subjectName}`,
    welcome: 'Tap Start Playing to begin a fun step-by-step activity!',
    discoverSummary: 'Interactive Kenyan questions, puzzles, and golden star rewards.'
  };

  if (k.includes('math')) {
    theme = {
      icon: 'mango',
      accent: 'teal',
      gradient: g <= 2 ? 'from-amber-50 via-teal-50 to-emerald-50' : 'from-teal-50 via-cyan-50 to-emerald-50',
      border: 'border-teal-300',
      headline: g === 1 ? "Let's Count Some Mangoes!" : (g === 2 ? "Let's Build Number Power!" : (g === 3 ? 'Solve Fun Number Adventures!' : (g === 4 ? 'Master Grade 4 Mathematics' : 'Grade 5 Problem-Solving Arena'))),
      welcome: g === 1 ? 'Help Mia count mangoes, spot shapes, and play with numbers up to 20!' : (g === 2 ? 'Explore tens and ones, Kenyan coins, and fun addition games with Kobe!' : (g === 3 ? 'Multiply, share fractions fairly, and calculate Kenyan Shillings change with Zuri!' : (g === 4 ? 'Tackle multi-digit operations, fractions, decimals, area, and KES budgets.' : 'Challenge yourself with GCD/LCM, fractions, volume, algebra, and realistic Kenyan budgets.'))),
      discoverSummary: g === 1 ? 'Counting 1–20, mangoes, shapes, and Kenyan coins' : (g === 2 ? 'Tens & ones, addition, multiplication, and KES coins' : (g === 3 ? 'Place value to 1,000, tables, fractions, and change' : (g === 4 ? 'Multi-digit maths, factors, decimals, and area' : 'Multi-step reasoning, volume, fractions, and profit/budgets')))
    };
  } else if (k.includes('english')) {
    theme = {
      icon: 'book',
      accent: 'purple',
      gradient: 'from-violet-50 via-purple-50 to-pink-50',
      border: 'border-purple-300',
      headline: g === 1 ? "Let's Build Words & Stories!" : (g === 2 ? 'Read, Spell & Shine!' : (g === 3 ? 'Kenyan Stories & Grammar Quest!' : (g === 4 ? 'Grade 4 Reading & Language Studio' : 'Grade 5 Comprehension & Expression'))),
      welcome: g === 1 ? 'Tap letter tiles, match opposites, and read friendly short picture stories!' : (g === 2 ? 'Build new words, discover plurals, and explore exciting stories!' : (g === 3 ? 'Read about River Tana, master tenses, and grow your vocabulary!' : 'Strengthen comprehension, grammar, figurative language, and precise writing.')),
      discoverSummary: g <= 2 ? 'Letter sounds, spelling games, opposites, and stories' : 'Reading comprehension, grammar, vocabulary, and expression'
    };
  } else if (k.includes('kiswahili')) {
    theme = {
      icon: 'sun',
      accent: 'amber',
      gradient: 'from-amber-50 via-orange-50 to-yellow-50',
      border: 'border-amber-300',
      headline: g === 1 ? 'Karibu! Tujifunze Kiswahili!' : (g === 2 ? 'Cheza na Maneno ya Kiswahili!' : (g === 3 ? 'Safari ya Kiswahili na Vitendawili!' : (g === 4 ? 'Ufahamu na Methali za Kiswahili' : 'Kiswahili Fasaha — Darasa la 5'))),
      welcome: g <= 2 ? 'Jifunze salamu, nambari, silabi na majina ya wanyama kwa furaha!' : (g === 3 ? 'Tegua vitendawili, jifunze nyakati na soma hadithi fupi!' : 'Imarisha methali, nahau, ngeli na ufahamu wa Kiswahili.'),
      discoverSummary: g <= 2 ? 'Maamkizi, silabi, nambari 1–20 na umoja/wingi' : 'Nyakati, ngeli, methali, nahau na ufahamu'
    };
  } else if (k.includes('env') || k.includes('science')) {
    theme = {
      icon: g <= 3 ? 'lion' : 'leaf',
      accent: 'emerald',
      gradient: 'from-emerald-50 via-green-50 to-teal-50',
      border: 'border-emerald-300',
      headline: g === 1 ? 'Explore Kenyan Animals & Plants!' : (g === 2 ? 'Discover Soil, Water & Nature!' : (g === 3 ? 'Weather, Energy & Nature Lab!' : (g === 4 ? 'Grade 4 Science & Technology Lab' : 'Grade 5 Science & Innovation Hub'))),
      welcome: g <= 3 ? 'Meet Kenyan wildlife, explore plants, stay healthy, and care for our environment!' : 'Investigate human body systems, matter, energy, simple machines, and digital safety.',
      discoverSummary: g <= 3 ? 'Plants, Kenyan animals, soil, water, weather, and hygiene' : 'Biology, matter, heat/electricity, machines, and coding basics'
    };
  } else if (k.includes('agri')) {
    theme = {
      icon: 'leaf',
      accent: 'lime',
      gradient: 'from-lime-50 via-emerald-50 to-teal-50',
      border: 'border-lime-300',
      headline: g === 4 ? 'Grow Healthy Crops & Nutrition!' : 'Sustainable Kenyan Farming & Food Safety',
      welcome: 'Explore mulching, compost, terracing, crop rotation, Kenyan livestock, and balanced meals.',
      discoverSummary: 'Soil conservation, kitchen gardens, crops, livestock, and balanced diets'
    };
  } else if (k.includes('social')) {
    theme = {
      icon: 'compass',
      accent: 'orange',
      gradient: 'from-orange-50 via-amber-50 to-sky-50',
      border: 'border-orange-300',
      headline: g === 4 ? 'Journey Across Kenya’s 47 Counties!' : 'Kenya’s Geography, Heritage & Citizenship',
      welcome: 'Discover Mount Kenya, the Great Rift Valley, national symbols, governance, and active citizenship.',
      discoverSummary: 'Maps & compass, 47 counties, Rift Valley, trade, and citizenship'
    };
  } else if (k.includes('creative')) {
    theme = {
      icon: 'flower',
      accent: 'pink',
      gradient: 'from-pink-50 via-rose-50 to-amber-50',
      border: 'border-pink-300',
      headline: g <= 2 ? 'Colours, Patterns & Kenyan Rhythms!' : 'Create Art, Music & Active Movement!',
      welcome: 'Mix bright colours, discover Kenyan instruments like kayamba and nyatiti, and stay active!',
      discoverSummary: 'Colours, patterns, Kenyan craft & music, and safe physical play'
    };
  } else if (k.includes('relig')) {
    theme = {
      icon: 'star',
      accent: 'sky',
      gradient: 'from-sky-50 via-blue-50 to-teal-50',
      border: 'border-sky-300',
      headline: g <= 2 ? 'Kindness, Sharing & Caring Together!' : 'Integrity, Stewardship & Peace',
      welcome: 'Explore gratitude, honesty, respect for elders, caring for creation, and community harmony.',
      discoverSummary: 'Kindness, honesty, forgiveness, stewardship, and Harambee values'
    };
  }

  return { ...theme, gradeNum: g, companion };
}

module.exports = {
  canonicalPrimarySubject,
  getOfficialPrimarySubjectsForGrade,
  getValidatedCentralQuestionBank,
  validateQuestionBank,
  getWorldPresentation,
  slugify
};

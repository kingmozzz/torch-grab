// =============================================================================
// MYRO EDUCATION PLATFORM — KICD / CBC UNIFIED QUIZ ORCHESTRATOR & VERIFIER
// Enforces Strict Grade Isolation (PP1–Grade 12 & Senior Pathways),
// Multi-Format Question Generation, Option Shuffling & Answer-Key Verification
// =============================================================================

'use strict';

const AssessmentEngine = require('./assessment_engine.js');
const CurriculumData = require('./curriculum_data.js');
const { PRIMARY_CURATED_QUESTIONS, PRIMARY_PROCEDURAL_GENERATORS } = require('./kicd_primary_bank.js');
const { PRIMARY_EXPANDED_CURATED, PRIMARY_EXPANDED_GENERATORS } = require('./kicd_primary_expanded_bank.js');
const { SECONDARY_CURATED_QUESTIONS, SECONDARY_PROCEDURAL_GENERATORS } = require('./kicd_secondary_bank.js');
const { ENRICHMENT_QUESTIONS } = require('./kicd_subject_enrichment.js');
const { GRADE_11_QUESTIONS } = require('./kicd_grade11_bank.js');
const { GRADE_12_QUESTIONS } = require('./kicd_grade12_bank.js');
const { G6_G10_EXPANSION_QUESTIONS } = require('./kicd_g6_g10_expansion_bank.js');
const primaryQuestionBank = (() => { try { return require('./primary_question_bank.js'); } catch (_e) { return null; } })();

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Normalize grade to canonical label ('Grade 1'..'Grade 12', 'PP1', 'PP2')
function normalizeGradeLabel(grade) {
  if (!grade) return 'Grade 8';
  if (CurriculumData && typeof CurriculumData.normalizeGrade === 'function') {
    return CurriculumData.normalizeGrade(grade);
  }
  const s = String(grade).trim();
  const m = s.match(/(\d+)/);
  if (m) return `Grade ${m[1]}`;
  if (/pp1/i.test(s)) return 'PP1';
  if (/pp2/i.test(s)) return 'PP2';
  return s;
}

function normalizePathway(pathway) {
  const p = String(pathway || '').toLowerCase();
  if (!p) return null;
  if (p.includes('social')) return 'Social Sciences';
  if (p.includes('art') || p.includes('sport')) return 'Arts & Sports Science';
  if (p.includes('stem')) return 'STEM';
  return null;
}

function normalizeQuestionType(rawType) {
  const t = String(rawType || 'multiple-choice').trim().toLowerCase().replace(/_/g, '-');
  if (t === 'mcq') return 'multiple-choice';
  if (t === 'tf' || t === 'boolean') return 'true-false';
  if (t === 'single-word') return 'short-answer';
  return t;
}

function normalizeDifficulty(diff) {
  const d = String(diff || '').trim().toLowerCase();
  if (!d || d === 'all' || d === 'mixed') return 'mixed';
  if (d === 'easy' || d === 'foundation' || d === 'basic') return 'Foundation';
  if (d === 'medium' || d === 'standard' || d === 'moderate') return 'Standard';
  if (d === 'hard' || d === 'challenge' || d === 'advanced') return 'Challenge';
  return diff;
}

function canonicalSubjectKey(subj) {
  const s = String(subj || '').trim().toLowerCase();
  if (!s || s === 'all' || s === 'mixed' || s === 'core cbc' || s === 'core cbc curriculum') return 'all';
  if (s.includes('advanced math')) return 'advanced-mathematics';
  if (s.includes('math')) return 'mathematics';
  if (s.includes('english') || s === 'language activities') return 'english';
  if (s.includes('kiswahili')) return 'kiswahili';
  if (s.includes('integrated science')) return 'integrated-science';
  if ((s.includes('science') && s.includes('tech')) || /^(g4|g5|up)-science$/.test(s)) return 'science-technology';
  if (s.includes('environment') || /^(g1|g2|g3|lp|pp)-env$/.test(s)) return 'environmental';
  if (s.includes('pre-tech') || s.includes('pretech') || s.includes('engineering')) return 'pre-technical';
  if (s.includes('agric')) return 'agriculture';
  if (s.includes('social')) return 'social-studies';
  if (s.includes('creative') || s.includes('fine art')) return s.includes('fine art') ? 'fine-art' : 'creative-arts';
  if (s.includes('sports science') || s.includes('physical ed')) return 'sports-science';
  if (s.includes('performing') || s.includes('music')) return 'performing-arts';
  if (s.includes('relig') || s.includes('cre') || s.includes('ire') || s.includes('hre')) return 'religious';
  if (s.includes('kpsea')) return 'kpsea';
  if (s.includes('kjsea')) return 'kjsea';
  if (s.includes('bio')) return 'biology';
  if (s.includes('chem')) return 'chemistry';
  if (s.includes('phys')) return 'physics';
  if (s.includes('computer') || s.includes('ict')) return 'computer-studies';
  if (s.includes('hist')) return 'history';
  if (s.includes('geog')) return 'geography';
  if (s.includes('busin')) return 'business';
  if (s.includes('econ') || s.includes('entrepr')) return 'economics';
  if (s.includes('community service') || s === 'csl' || s.includes('g10-csl') || s.includes('g11-csl') || s.includes('g12-csl')) return 'community-service-learning';
  return s.replace(/[^a-z0-9]+/g, '-');
}

function subjectsMatchForGrade(targetSubject, questionSubject, grade) {
  const reqKey = canonicalSubjectKey(targetSubject);
  if (reqKey === 'all') return true;
  const qKey = canonicalSubjectKey(questionSubject);
  if (reqKey === qKey) return true;
  // Senior School: allow Mathematics <-> Advanced Mathematics if needed
  const isSenior = grade === 'Grade 10' || grade === 'Grade 11' || grade === 'Grade 12';
  if (isSenior && ((reqKey === 'mathematics' && qKey === 'advanced-mathematics') || (reqKey === 'advanced-mathematics' && qKey === 'mathematics'))) {
    return true;
  }
  return false;
}

// -----------------------------------------------------------------------------
// SUPPLEMENTAL VERIFIED CONCEPT MATRICES PER GRADE & NON-QUANTITATIVE SUBJECTS
// Guarantees broad, non-repetitive coverage when teacher requests 10–15 items.
// -----------------------------------------------------------------------------
const CONCEPT_MATRIX = [
  // Grade 1 extras across English, Kiswahili, Environmental, Creative, CRE
  { grade: 'Grade 1', subject: 'English Language Activities', strand: 'Plurals & Nouns', type: 'multiple-choice', difficulty: 'Foundation', prompt: 'Choose the plural for one "cup".', options: ['cups', 'cupes', 'cuppies', 'cup'], ans: 0, exp: 'We add -s to "cup" to make the plural "cups".' },
  { grade: 'Grade 1', subject: 'English Language Activities', strand: 'Articles a/an', type: 'fill-in-blank', difficulty: 'Foundation', prompt: 'Put "a" or "an" in the blank: "Amina has ______ apple in her lunchbox."', ansText: 'an', accepted: ['an'], exp: 'Use "an" before vowel sounds like "apple".' },
  { grade: 'Grade 1', subject: 'English Language Activities', strand: 'Verbs', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Choose the right word: "The boys ______ playing football."', options: ['are', 'is', 'am', 'was'], ans: 0, exp: 'With plural subjects like "The boys", we use "are".' },
  { grade: 'Grade 1', subject: 'English Language Activities', strand: 'Everyday Vocabulary', type: 'short-answer', difficulty: 'Foundation', prompt: 'Write the opposite of the word "hot".', ansText: 'cold', accepted: ['cold', 'cool'], exp: 'Something not hot is "cold".' },
  { grade: 'Grade 1', subject: 'Kiswahili Language Activities', strand: 'Nambari 1–20', type: 'multiple-choice', difficulty: 'Foundation', prompt: 'Nambari 10 huitwaje kwa Kiswahili?', options: ['Kumi', 'Tisa', 'Nane', 'Kumi na moja'], ans: 0, exp: '10 kwa Kiswahili ni "kumi".' },
  { grade: 'Grade 1', subject: 'Kiswahili Language Activities', strand: 'Vitu vya Darasani', type: 'multiple-choice', difficulty: 'Foundation', prompt: 'Tunatumia nini kuandika ubaoni darasani?', options: ['Chaki', 'Kijiko', 'Sufuria', 'Kiatu'], ans: 0, exp: 'Mwalimu hutumia chaki kuandika ubaoni.' },
  { grade: 'Grade 1', subject: 'Environmental Activities', strand: 'Hygiene', type: 'multiple-choice', difficulty: 'Foundation', visualCue: { type: 'single-picture', item: 'water', caption: 'Healthy habits keep us strong!' }, prompt: 'Which daily habit helps keep our teeth clean and healthy?', options: ['Brushing our teeth every day', 'Never washing our hands', 'Eating sweets before sleep without brushing', 'Drinking muddy water'], ans: 0, exp: 'Brushing our teeth every day removes food particles and keeps teeth clean and strong.' },
  { grade: 'Grade 1', subject: 'Environmental Activities', strand: 'Wild vs Domestic Animals', type: 'multiple-choice', difficulty: 'Foundation', prompt: 'Which of these animals is kept at home (domestic animal)?', options: ['Goat', 'Elephant', 'Lion', 'Hyena'], ans: 0, exp: 'Goats are domesticated livestock raised at home for milk and meat.' },

  // Grade 2 extras
  { grade: 'Grade 2', subject: 'English Language Activities', strand: 'Irregular Past Tense', type: 'fill-in-blank', difficulty: 'Standard', prompt: 'Write the past tense of "go": "Last Sunday, my family ______ to church."', ansText: 'went', accepted: ['went'], exp: 'The past tense of the irregular verb "go" is "went".' },
  { grade: 'Grade 2', subject: 'English Language Activities', strand: 'Punctuation', type: 'multiple-choice', difficulty: 'Foundation', prompt: 'Which punctuation mark belongs at the end of a question: "Where is my ruler__"', options: ['? (question mark)', '. (full stop)', ', (comma)', '! (exclamation mark)'], ans: 0, exp: 'Questions end with a question mark (?).' },
  { grade: 'Grade 2', subject: 'Kiswahili Language Activities', strand: 'Vitenzi vya Kila Siku', type: 'multiple-choice', difficulty: 'Foundation', prompt: 'Kamilisha sentensi: "Mama ______ chai jikoni sasa hivi."', options: ['anapika', 'alipika', 'atapika', 'amepika'], ans: 0, exp: 'Neno "sasa hivi" linaonyesha wakati uliopo (-na-), hivyo tunasema "anapika".' },
  { grade: 'Grade 2', subject: 'Environmental Activities', strand: 'Road Safety', type: 'multiple-choice', difficulty: 'Foundation', prompt: 'Which traffic light colour tells pedestrians and drivers to STOP?', options: ['Red', 'Green', 'Blue', 'White'], ans: 0, exp: 'Red traffic light means STOP.' },

  // Grade 3 extras
  { grade: 'Grade 3', subject: 'English Language Activities', strand: 'Pronouns', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Replace the underlined name with a pronoun: "Otieno rides his bicycle carefully."', options: ['He', 'She', 'It', 'They'], ans: 0, exp: '"He" replaces one male person\'s name ("Otieno").' },
  { grade: 'Grade 3', subject: 'English Language Activities', strand: 'Comprehension', questionFormat: 'comprehension', difficulty: 'Standard', prompt: 'Read the notice:\n"Library Notice: Borrowed storybooks must be returned every Friday before 3:00 p.m. Keep books dry inside your bag."\nWhen must borrowed storybooks be returned?', options: ['Every Friday before 3:00 p.m.', 'Every Monday morning', 'At the end of the year', 'Only when torn'], ans: 0, exp: 'The notice states books are due every Friday before 3:00 p.m.' },
  { grade: 'Grade 3', subject: 'Environmental Activities', strand: 'Sources of Light', type: 'multi-select', difficulty: 'Standard', prompt: 'Select TWO natural sources of light (not made by humans).', options: ['The Sun', 'Stars', 'Electric torch', 'Paraffin candle'], indices: [0, 1], exp: 'The Sun and stars shine naturally; torches and candles are artificial sources.' },

  // Grade 4 extras across English, Kiswahili, Science, Social Studies, Agriculture
  { grade: 'Grade 4', subject: 'English', strand: 'Prepositions & Tense', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Choose the right word: "Grade 4 pupils are proud ______ their clean school garden."', options: ['of', 'at', 'with', 'under'], ans: 0, exp: 'The adjective "proud" pairs correctly with the preposition "of".' },
  { grade: 'Grade 4', subject: 'English', strand: 'Direct Speech & Punctuation', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Which sentence is punctuated correctly?', options: ['"Please pass the ruler," said Njeri.', '"please pass the ruler," said njeri.', 'Please pass the ruler said Njeri?', '"Please pass the ruler" said, Njeri.'], ans: 0, exp: 'Spoken words go inside quotation marks starting with a capital letter, followed by a comma before the speaker tag.' },
  { grade: 'Grade 4', subject: 'Kiswahili', strand: 'Wakati Uliopo na Ujao', type: 'fill-in-blank', difficulty: 'Standard', prompt: 'Badilisha katika wakati ujao (-ta-): "Mwanafunzi anasoma" -> "Mwanafunzi ______soma."', ansText: 'ata', accepted: ['ata', 'atasoma'], exp: 'Kiambishi cha wakati ujao kwa nafsi ya tatu umoja ni "a-ta-" (atasoma).' },
  { grade: 'Grade 4', subject: 'Science & Technology', strand: 'Breathing & Health', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Which gas in the air do human beings breathe in for respiration?', options: ['Oxygen', 'Carbon dioxide', 'Argon', 'Neon'], ans: 0, exp: 'Animals and humans inhale oxygen to release energy from digested food.' },
  { grade: 'Grade 4', subject: 'Science & Technology', strand: 'Floating and Sinking', type: 'true-false', difficulty: 'Foundation', prompt: 'A dry wooden cork floats on clean water because wood is less dense than water.', options: ['True', 'False'], ans: 0, exp: 'Objects less dense than water float on the surface.' },
  { grade: 'Grade 4', subject: 'Social Studies', strand: 'Economic Activities', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Which economic activity mainly employs families living in Kericho and Nandi Highlands due to cool wet weather and volcanic soils?', options: ['Tea farming', 'Deep-sea marine fishing', 'Salt mining from ocean brine', 'Date palm desert farming'], ans: 0, exp: 'Cool highland temperatures, well-distributed rainfall, and acidic volcanic soils favour tea growing in Kericho and Nandi.' },
  { grade: 'Grade 4', subject: 'Agriculture & Nutrition', strand: 'Kitchen Garden & Tools', type: 'multiple-choice', difficulty: 'Foundation', prompt: 'Which farm tool is used for scooping loose soil and making shallow planting holes?', options: ['Garden trowel', 'Panga', 'Wheelbarrow', 'Watering can'], ans: 0, exp: 'A garden trowel is a small hand tool designed for digging planting holes and transplanting seedlings.' },

  // Grade 5 extras
  { grade: 'Grade 5', subject: 'English', strand: 'Similes & Metaphors', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Complete the simile: "After drinking cold stream water, the tired hikers felt as fresh as a ______."', options: ['daisy', 'stone', 'bicycle', 'shadow'], ans: 0, exp: '"As fresh as a daisy" is a common English simile meaning lively and refreshed.' },
  { grade: 'Grade 5', subject: 'Science & Technology', strand: 'Sound Energy', type: 'true-false', difficulty: 'Standard', prompt: 'Sound travels faster through solid steel railway rails than through open air.', options: ['True', 'False'], ans: 0, exp: 'Closely packed particles in solids transmit sound vibrations much faster than gases.' },
  { grade: 'Grade 5', subject: 'Social Studies', strand: 'Kenya Physical Features', type: 'short-answer', difficulty: 'Standard', prompt: 'Name Kenya\'s highest snow-capped volcanic mountain located in central Kenya.', ansText: 'Mount Kenya', accepted: ['mount kenya', 'mt kenya', 'mt. kenya'], exp: 'Mount Kenya (5,199 m) is the highest mountain in Kenya and second highest in Africa.' },

  // Grade 6 extras
  { grade: 'Grade 6', subject: 'English', strand: 'Reported Speech (KPSEA)', type: 'multiple-choice', difficulty: 'Challenge', prompt: 'Convert to reported speech: Teacher said, "Open your atlases to page twelve."', options: [
    'The teacher instructed the learners to open their atlases to page twelve.',
    'The teacher asked whether learners liked atlases.',
    'The teacher said she had lost her atlas.',
    'The teacher warns learners never to open atlases.'
  ], ans: 0, exp: 'Imperative commands shift to "told / instructed ... to + base verb" in reported speech.' },
  { grade: 'Grade 6', subject: 'Social Studies', strand: 'Constitution & Arms of Government', type: 'matching', difficulty: 'Standard', prompt: 'Match each Arm of Kenya\'s Government to its main constitutional duty:', pairs: [
    { key: 'Parliament (Legislature)', val: 'Makes national laws and oversees public revenue' },
    { key: 'The Executive', val: 'Implements laws and runs ministries & public administration' },
    { key: 'The Judiciary', val: 'Interprets laws and settles legal disputes in courts' }
  ], exp: 'Kenya\'s Constitution divides power across Legislature, Executive, and Judiciary.' },

  // Grade 7 extras
  { grade: 'Grade 7', subject: 'Mathematics', strand: 'Fractions & Decimals', type: 'numerical', difficulty: 'Standard', prompt: 'Convert the fraction 3/8 into an exact decimal.', ansText: '0.375', accepted: ['0.375', '.375'], tol: 0.002, exp: '3 ÷ 8 = 0.375.' },
  { grade: 'Grade 7', subject: 'Social Studies', strand: 'Early African Trade', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Which monsoon winds enabled historical dhows to sail smoothly between the East African coast and Arabia/India?', options: ['North-East and South-West Monsoon winds', 'Antarctic Polar Easterlies', 'Hurricane Atlantic Trade Gales', 'Jet Stream Westerlies'], ans: 0, exp: 'Predictable seasonal North-East and South-West Monsoon winds powered Indian Ocean dhow trade.' },
  { grade: 'Grade 7', subject: 'Agriculture & Nutrition', strand: 'Soil Tilth & Seedbeds', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Why do tiny seeds like sukuma wiki (kale) and carrots require a fine seedbed tilth?', options: [
    'Tiny seeds need close contact with moist fine soil particles to germinate and emerge easily',
    'Fine soil prevents water from ever sinking underground',
    'Fine tilth turns clay soil directly into rocks',
    'Tiny seeds cannot grow unless buried 2 metres deep'
  ], ans: 0, exp: 'Large soil clods leave air pockets around tiny seeds and block weak emerging shoots.' },

  // Grade 9 extras
  { grade: 'Grade 9', subject: 'Integrated Science', strand: 'Hydrocarbons & Carbon Chemistry Intro', type: 'multiple-choice', difficulty: 'Standard', prompt: 'What is the general formula of the Alkane homologous series (saturated hydrocarbons like methane and ethane)?', options: ['CnH2n+2', 'CnH2n', 'CnH2n-2', 'CnHn'], ans: 0, exp: 'Alkanes follow CnH2n+2 (e.g. n=1 -> CH4, n=2 -> C2H6).' },
  { grade: 'Grade 9', subject: 'Social Studies', strand: 'Global Cooperation (UN & AU)', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Which city in Kenya hosts the global headquarters of the United Nations Environment Programme (UNEP) and UN-Habitat?', options: ['Nairobi', 'Mombasa', 'Kisumu', 'Eldoret'], ans: 0, exp: 'Nairobi (Gigiri) is the only city in the Global South hosting a UN headquarters: UNEP and UN-Habitat.' },
  { grade: 'Grade 9', subject: 'Pre-Technical Studies', strand: 'Entrepreneurship & Financial Records', type: 'short-answer', difficulty: 'Standard', prompt: 'What is the name of the financial statement showing a business\'s revenues minus expenses over a period to find Net Profit or Loss?', ansText: 'Income statement', accepted: ['income statement', 'profit and loss account', 'statement of profit and loss', 'profit & loss statement'], exp: 'An Income Statement (Trading, Profit & Loss Account) calculates net profit over a period.' },

  // Grade 10–12 extras ensuring deep Subject coverage across STEM / Social Sciences / Arts
  { grade: 'Grade 10', subject: 'Biology', strand: 'Enzymes & Biochemical Catalysts', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Why does heating human amylase above 65 °C permanently stop starch breakdown?', options: [
    'High thermal kinetic energy disrupts hydrogen bonds, irreversibly denaturing the enzyme\'s active site shape',
    'Amylase turns into solid starch crystals',
    'The iodine indicator boils away the enzyme genome',
    'Lower kinetic energy freezes substrate collision'
  ], ans: 0, exp: 'Enzymes are globular proteins; extreme heat breaks weak stabilizing bonds, distorting the active site permanently.' },
  { grade: 'Grade 10', subject: 'Geography', strand: 'Statistical Mapwork & GIS', type: 'short-answer', difficulty: 'Standard', prompt: 'What do the initials GIS stand for in modern geographical spatial analysis?', ansText: 'Geographic Information System', accepted: ['geographic information system', 'geographical information system', 'geographic information systems'], exp: 'GIS captures, stores, analyzes, and displays geographically referenced spatial layers.' },
  { grade: 'Grade 10', subject: 'Business Studies', strand: 'Financial Institutions & CBK', type: 'multiple-choice', difficulty: 'Standard', prompt: 'Which Kenyan institution acts as the "banker of last resort" to commercial banks and manages national currency issuance?', options: ['Central Bank of Kenya (CBK)', 'Kenya Revenue Authority (KRA)', 'Capital Markets Authority (CMA)', 'Kenya Bureau of Standards (KEBS)'], ans: 0, exp: 'The Central Bank of Kenya regulates money supply, issues Kenyan Shillings, and supervises commercial banks.' },
  { grade: 'Grade 10', subject: 'Fine Art and Design', strand: 'Perspective Drawing', type: 'fill-in-blank', difficulty: 'Standard', prompt: 'In one-point linear perspective, parallel receding edges appear to meet at a single point on the horizon line called the ______ point.', ansText: 'vanishing', accepted: ['vanishing', 'vanishing point'], exp: 'Orthogonal lines converge at the vanishing point on the eye-level horizon line.' },
  { grade: 'Grade 10', subject: 'Sports Science & Physical Education', strand: 'Energy Systems (Aerobic vs Anaerobic)', type: 'multiple-choice', difficulty: 'Challenge', prompt: 'During an all-out 100 m sprint lasting ~10 seconds, which rapid anaerobic energy pathway dominates ATP supply in skeletal muscles?', options: ['ATP-PC (Phosphocreatine) alactic system', 'Slow mitochondrial fatty-acid beta-oxidation', 'Glycogen gluconeogenesis in the liver alone', 'Photosynthetic phosphorylation'], ans: 0, exp: 'Immediate high-power sprints rely on stored ATP and phosphocreatine (ATP-PC) without requiring oxygen.' },
  { grade: 'Grade 11', subject: 'Advanced Mathematics', strand: 'Quadratic Discriminants', type: 'multiple-choice', difficulty: 'Standard', prompt: 'For a quadratic equation ax² + bx + c = 0 to have TWO distinct real roots, its discriminant Δ = b² - 4ac must satisfy:', options: ['b² - 4ac > 0', 'b² - 4ac = 0', 'b² - 4ac < 0', 'a + b + c = 0'], ans: 0, exp: 'A strictly positive discriminant yields two real, distinct solutions via the quadratic formula.' },
  { grade: 'Grade 11', subject: 'Chemistry', strand: 'Thermochemistry & Hess\'s Law', type: 'true-false', difficulty: 'Standard', prompt: 'By Hess\'s Law, the total enthalpy change (ΔH) of a chemical reaction depends only on the initial and final states, independent of the intermediate route taken.', options: ['True', 'False'], ans: 0, exp: 'Enthalpy is a state function, so ΔH is path-independent (conservation of energy).' },
  { grade: 'Grade 11', subject: 'Computer Studies & ICT', strand: 'Relational Database 3NF', type: 'multiple-choice', difficulty: 'Challenge', prompt: 'What condition defines a database table being in Third Normal Form (3NF)?', options: [
    'It is in 2NF and has no transitive dependencies (every non-key column depends ONLY on the primary key)',
    'All data across the entire school is stored inside one single spreadsheet sheet',
    'Tables are forbidden from using foreign keys',
    'Every attribute stores comma-separated arrays'
  ], ans: 0, exp: '3NF eliminates transitive dependencies so non-key fields do not depend on other non-key fields.' },
  { grade: 'Grade 11', subject: 'Performing Arts & Music', strand: 'Harmony & Intervals', type: 'multiple-choice', difficulty: 'Standard', prompt: 'In a C Major scale (C-D-E-F-G-A-B-C), which notes form a Major Triad chord on the tonic (I)?', options: ['C – E – G', 'C – D – F', 'D – F# – A', 'E – G – B'], ans: 0, exp: 'A tonic major triad combines the 1st (C), major 3rd (E), and perfect 5th (G) degrees.' },
  { grade: 'Grade 12', subject: 'Advanced Mathematics', strand: 'Logarithmic Differentiation & e^x', type: 'multiple-choice', difficulty: 'Challenge', prompt: 'What is the derivative d/dx of the exponential function f(x) = e^(3x)?', options: ['3e^(3x)', 'e^(3x)', '3xe^(2x)', '(1/3)e^(3x)'], ans: 0, exp: 'By the chain rule, d/dx[e^(kx)] = k·e^(kx) = 3e^(3x).' },
  { grade: 'Grade 12', subject: 'Biology', strand: 'Hardy-Weinberg Equilibrium', type: 'numerical', difficulty: 'Challenge', prompt: 'In a large randomly mating antelope population in Hardy-Weinberg equilibrium, recessive genotype frequency q² = 0.04 (4%). What is the frequency p of the dominant allele? (Give answer as a decimal e.g. 0.8)', ansText: '0.8', accepted: ['0.8', '0.80', '80%'], tol: 0.01, exp: 'q = √0.04 = 0.2. Since p + q = 1, p = 1 - 0.2 = 0.8.' },
  { grade: 'Grade 12', subject: 'Physics', strand: 'Photoelectric Effect', type: 'multiple-choice', difficulty: 'Challenge', prompt: 'In the photoelectric effect, increasing the frequency (above threshold f0) of incident monochromatic light causes which effect on emitted photoelectrons?', options: [
    'Increases the maximum kinetic energy of emitted photoelectrons (KEmax = hf - φ)',
    'Reduces photon energy to zero',
    'Prevents emission regardless of metal work function',
    'Changes proton mass inside the metal lattice'
  ], ans: 0, exp: 'Einstein\'s photoelectric equation KEmax = hf - φ shows maximum kinetic energy scales linearly with frequency f.' },
  { grade: 'Grade 12', subject: 'Business Studies', strand: 'Financial Ratio Analysis', type: 'numerical', difficulty: 'Challenge', prompt: 'A Mombasa logistics firm reports Current Assets of KES 900,000 and Current Liabilities of KES 450,000. Calculate its Current Ratio.', ansText: '2', accepted: ['2', '2.0', '2:1', '2.0:1'], tol: 0.05, exp: 'Current Ratio = Current Assets / Current Liabilities = 900,000 / 450,000 = 2.0.' },
  { grade: 'Grade 12', subject: 'Sports Science & Physical Education', strand: 'Biomechanical Impulse & Rehabilitation', type: 'multiple-choice', difficulty: 'Challenge', prompt: 'Why do high-jump landing mats and running shoes use compressible foam rather than concrete?', options: [
    'Increasing the collision stopping time Δt reduces peak impact force for the same impulse F·Δt = Δp',
    'Foam increases gravitational acceleration during descent',
    'Foam eliminates angular momentum completely',
    'Harder floors absorb more kinetic energy safely'
  ], ans: 0, exp: 'Because Impulse = F × Δt = change in momentum, lengthening Δt directly reduces peak impact force F on joints.' },
  { grade: 'Grade 12', subject: 'Performing Arts & Music', strand: 'Ethnomusicology & Polyphony', type: 'short-answer', difficulty: 'Standard', prompt: 'What musical term describes the traditional Kenyan singing style where a soloist leads a phrase and the chorus answers repeatedly?', ansText: 'Call and response', accepted: ['call and response', 'call-and-response', 'antiphony', 'wimbo wa kipokezano'], exp: 'Call-and-response (antiphony) is a defining structural feature across traditional Kenyan folk and choral music.' }
];

function hydrateConceptMatrix() {
  return [...CONCEPT_MATRIX, ...ENRICHMENT_QUESTIONS].map((c, idx) => {
    const base = {
      id: `ke-mat-${canonicalSubjectKey(c.subject)}-${c.grade.replace(/\s+/g, '').toLowerCase()}-${idx + 1}`,
      grade: c.grade,
      subject: c.subject,
      strand: c.strand,
      type: c.type,
      difficulty: c.difficulty || 'Standard',
      maxMarks: c.type === 'true-false' ? 1 : (c.type === 'ordering' || c.type === 'written' ? 4 : (c.type === 'matching' ? 3 : 2)),
      prompt: c.prompt,
      explanation: c.exp
    };
    if (c.questionFormat) base.questionFormat = c.questionFormat;
    if (c.options) base.options = c.options;
    if (c.ans !== undefined) {
      base.correctIndex = c.ans;
      if (c.options) base.correctAnswer = c.options[c.ans];
    }
    if (c.ansText !== undefined) base.correctAnswer = c.ansText;
    if (c.accepted) base.acceptedAnswers = c.accepted;
    if (c.indices) base.correctIndices = c.indices;
    if (c.pairs) base.pairs = c.pairs;
    if (c.correctOrder) base.correctOrder = c.correctOrder;
    if (c.tol !== undefined) base.tolerance = c.tol;
    if (c.visualCue) base.visualCue = c.visualCue;
    if (c.passage) base.passage = c.passage;
    if (c.activityType) base.activityType = c.activityType;
    return base;
  });
}

// -----------------------------------------------------------------------------
// CLEAN SANITIZER & OPTION SHUFFLER (Prevents Answer Always Being Option A!)
// -----------------------------------------------------------------------------
function sanitizeAndVerifyQuestion(rawQ, shuffleOptions = true) {
  if (!rawQ) return null;
  const q = JSON.parse(JSON.stringify(rawQ));
  q.type = normalizeQuestionType(q.type);
  q.difficulty = normalizeDifficulty(q.difficulty) === 'mixed' ? 'Standard' : normalizeDifficulty(q.difficulty);
  q.grade = normalizeGradeLabel(q.grade);

  // Normalize true-false options & keys consistently
  if (q.type === 'true-false') {
    q.options = ['True', 'False'];
    let isTrue = true;
    if (typeof q.correctAnswer === 'boolean') isTrue = q.correctAnswer;
    else if (q.correctAnswer !== undefined && q.correctAnswer !== null) {
      const low = String(q.correctAnswer).trim().toLowerCase();
      isTrue = (low === 'true' || low === 't' || low === '0' || low === 'yes');
    } else if (typeof q.correctIndex === 'number') {
      isTrue = q.correctIndex === 0;
    }
    q.correctIndex = isTrue ? 0 : 1;
    q.correctAnswer = isTrue ? 'True' : 'False';
    q.acceptedAnswers = isTrue ? ['True', 'true', 'T'] : ['False', 'false', 'F'];
  }

  // Ensure standard multiple-choice options are clean & optionally shuffled
  if (q.type === 'multiple-choice' || q.type === 'scenario-based' || q.type === 'comprehension') {
    if (Array.isArray(q.options) && q.options.length >= 2) {
      let idx = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
      if (q.correctAnswer && q.options[idx] !== q.correctAnswer) {
        const found = q.options.findIndex(o => String(o).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase());
        if (found !== -1) idx = found;
      }
      if (idx < 0 || idx >= q.options.length) idx = 0;

      // Avoid shuffling if options explicitly say "All of the above" / "None of the above"
      const hasMetaOpt = q.options.some(o => /\b(all of the above|none of the above|both a and b)\b/i.test(String(o)));
      if (shuffleOptions && !hasMetaOpt) {
        const tagged = q.options.map((text, origIdx) => ({ text, isCorrect: origIdx === idx }));
        const shuffled = shuffleArray(tagged);
        q.options = shuffled.map(t => t.text);
        q.correctIndex = shuffled.findIndex(t => t.isCorrect);
      } else {
        q.correctIndex = idx;
      }
      q.correctAnswer = q.options[q.correctIndex];
      if (q.type !== 'multiple-choice') q.questionFormat = q.type;
    }
  }

  // Normalize multi-select & shuffle options cleanly while tracking correctIndices
  if (q.type === 'multi-select' && Array.isArray(q.options) && Array.isArray(q.correctIndices)) {
    const correctSet = new Set(q.correctIndices);
    if (shuffleOptions) {
      const tagged = q.options.map((text, origIdx) => ({ text, isCorrect: correctSet.has(origIdx) }));
      const shuffled = shuffleArray(tagged);
      q.options = shuffled.map(t => t.text);
      q.correctIndices = shuffled.reduce((acc, t, newIdx) => {
        if (t.isCorrect) acc.push(newIdx);
        return acc;
      }, []);
    }
    q.correctAnswers = q.correctIndices.map(i => q.options[i]);
  }

  // Normalize default marks cleanly
  if (q.maxMarks === undefined || q.maxMarks === null || Number.isNaN(Number(q.maxMarks))) {
    q.maxMarks = q.type === 'true-false' ? 1 : (q.type === 'ordering' || q.type === 'written' ? 4 : (q.type === 'matching' ? 3 : 2));
  } else {
    q.maxMarks = Number(q.maxMarks);
  }
  q.marks = q.maxMarks;

  if (!q.explanation || String(q.explanation).trim().length < 5) {
    q.explanation = q.correctAnswer ? `The expected curriculum answer is: ${q.correctAnswer}.` : 'Review the underlying KICD CBC learning outcome.';
  }

  // Standardized KICD / CBC Curriculum Traceability Metadata (Phase 2.1)
  q.sourceReference = q.sourceReference || `KICD ${q.grade} ${q.subject || 'CBC'} Curriculum Design`;
  q.validationStatus = q.validationStatus || 'kicd_framework_aligned_internal_qa';
  q.cognitiveLevel = q.cognitiveLevel || (q.difficulty === 'Challenge' ? 'Application / Analysis' : (q.difficulty === 'Foundation' ? 'Knowledge' : 'Comprehension / Application'));
  q.termBand = q.termBand || 'All Terms';
  q.curriculumTraceability = {
    grade: q.grade,
    subject: q.subject || 'Core CBC',
    strand: q.strand || q.topic || 'Core Strand',
    subStrand: q.subStrand || null,
    learningObjective: q.learningObjective || '',
    sourceReference: q.sourceReference,
    validationStatus: q.validationStatus,
    cognitiveLevel: q.cognitiveLevel,
    termBand: q.termBand
  };

  const valid = AssessmentEngine.validateQuestionStructure(q);
  if (!valid.isValid) return null;
  return q;
}

// -----------------------------------------------------------------------------
// MASTER BANK BUILDER & STRICT GRADE-ISOLATED GENERATOR
// -----------------------------------------------------------------------------
function buildUnifiedStaticPool(legacyStatic = []) {
  const seenIds = new Set();
  const seenPrompts = new Set();
  const unified = [];
  const primaryCentralNormalized = (primaryQuestionBank && typeof primaryQuestionBank.getValidatedCentralQuestionBank === 'function')
    ? primaryQuestionBank.getValidatedCentralQuestionBank(legacyStatic).map(pq => {
        const mapped = {
          id: pq.id,
          grade: pq.grade || `Grade ${pq.gradeNum || 1}`,
          subject: pq.subjectName || pq.subjectKey || 'Mathematics',
          subjectKey: pq.subjectKey,
          strand: pq.topic || 'Core Strand',
          topic: pq.topic || 'Core Strand',
          learningObjective: pq.learningObjective || pq.kicdRef || '',
          difficulty: pq.difficulty === 'challenge' ? 'Challenge' : (pq.difficulty === 'foundation' ? 'Foundation' : 'Standard'),
          type: pq.questionType || 'multiple-choice',
          prompt: pq.prompt,
          payload: pq.payload,
          visual: pq.visual,
          correctAnswer: pq.correctAnswer,
          hint: pq.hint || '',
          explanation: pq.explanation || '',
          maxMarks: pq.questionType === 'true-false' ? 1 : 2
        };
        if (pq.payload && Array.isArray(pq.payload.options)) {
          mapped.options = pq.payload.options.map(o => typeof o === 'string' ? o : (o.label || o.text || String(o)));
          const cIdx = mapped.options.findIndex(o => String(o).trim().toLowerCase() === String(pq.correctAnswer || '').trim().toLowerCase());
          if (cIdx >= 0) mapped.correctIndex = cIdx;
        }
        if (pq.payload && Array.isArray(pq.payload.pairs)) {
          mapped.pairs = pq.payload.pairs.map(p => ({ key: p.key || p.left || p.item, val: p.val || p.right || p.match }));
        }
        if (pq.payload && Array.isArray(pq.payload.items) && pq.questionType === 'ordering') {
          mapped.correctOrder = pq.payload.correctOrder || pq.payload.items;
        }
        return mapped;
      })
    : [];

  const rawAll = [
    ...G6_G10_EXPANSION_QUESTIONS,
    ...GRADE_11_QUESTIONS,
    ...GRADE_12_QUESTIONS,
    ...primaryCentralNormalized,
    ...PRIMARY_CURATED_QUESTIONS,
    ...PRIMARY_EXPANDED_CURATED,
    ...SECONDARY_CURATED_QUESTIONS,
    ...hydrateConceptMatrix(),
    ...(Array.isArray(legacyStatic) ? legacyStatic : [])
  ];

  for (const raw of rawAll) {
    const clean = sanitizeAndVerifyQuestion(raw, false);
    if (!clean) continue;
    const pKey = `${clean.grade}::${String(clean.prompt).trim().toLowerCase()}`;
    if (seenIds.has(clean.id) || seenPrompts.has(pKey)) continue;
    seenIds.add(clean.id);
    seenPrompts.add(pKey);
    unified.push(clean);
  }
  return unified;
}

function getAllGenerators() {
  return [
    ...PRIMARY_PROCEDURAL_GENERATORS,
    ...PRIMARY_EXPANDED_GENERATORS,
    ...SECONDARY_PROCEDURAL_GENERATORS
  ];
}

function getPathwaySubjectsForSenior(pathway) {
  const normP = normalizePathway(pathway);
  if (!normP) return null;
  if (normP === 'STEM') {
    return ['advanced-mathematics', 'mathematics', 'biology', 'chemistry', 'physics', 'computer-studies', 'pre-technical', 'english', 'kiswahili'];
  }
  if (normP === 'Social Sciences') {
    return ['history', 'geography', 'business', 'economics', 'english', 'kiswahili', 'mathematics'];
  }
  if (normP === 'Arts & Sports Science') {
    return ['fine-art', 'sports-science', 'performing-arts', 'creative-arts', 'english', 'kiswahili', 'mathematics'];
  }
  return null;
}

function generateKicdQuizQuestions(options = {}, legacyStatic = [], legacyGenerators = []) {
  const grade = normalizeGradeLabel(options.grade || 'Grade 8');
  const pathway = options.pathway || null;
  const reqSubject = options.subject || options.learningArea || 'All';
  const reqSubKey = canonicalSubjectKey(reqSubject);
  const reqDifficulty = normalizeDifficulty(options.difficulty || 'mixed');
  const reqStrand = options.strand && options.strand !== 'All' && !options.strand.startsWith('All ') ? String(options.strand).trim().toLowerCase() : null;
  const count = Math.max(1, Math.min(40, parseInt(options.count || options.questionCount || 5, 10) || 5));

  const excludeIds = new Set(Array.isArray(options.excludeIds) ? options.excludeIds.map(String) : []);
  const excludePrompts = new Set(Array.isArray(options.excludePrompts) ? options.excludePrompts.map(p => String(p).trim().toLowerCase()) : []);

  let requestedTypes = [];
  if (Array.isArray(options.questionTypes) && options.questionTypes.length > 0) {
    requestedTypes = options.questionTypes.map(normalizeQuestionType);
  } else if (Array.isArray(options.formats) && options.formats.length > 0) {
    requestedTypes = options.formats.map(normalizeQuestionType);
  }
  const hasTypeFilter = requestedTypes.length > 0 && !requestedTypes.includes('all') && !requestedTypes.includes('mixed');

  const isSenior = grade === 'Grade 10' || grade === 'Grade 11' || grade === 'Grade 12';
  const pathwayAllowedKeys = isSenior ? getPathwaySubjectsForSenior(pathway) : null;

  const pool = buildUnifiedStaticPool(legacyStatic);

  // STRICT GRADE FILTERING: NEVER pull a question from a different grade!
  const gradeStaticPool = pool.filter(q => q.grade === grade);

  // Filter static matches for grade + subject/pathway
  const matchesSubjectAndPathway = (q) => {
    if (reqSubKey !== 'all') {
      return subjectsMatchForGrade(reqSubject, q.subject, grade);
    }
    if (pathwayAllowedKeys) {
      return pathwayAllowedKeys.includes(canonicalSubjectKey(q.subject));
    }
    return true;
  };

  let matchingStatic = gradeStaticPool.filter(q => {
    if (!matchesSubjectAndPathway(q)) return false;
    if (excludeIds.has(q.id) || excludePrompts.has(String(q.prompt).trim().toLowerCase())) return false;
    return true;
  });

  // Procedural candidates ONLY for THIS EXACT GRADE + subject/pathway
  const allProc = [
    ...getAllGenerators(),
    ...(Array.isArray(legacyGenerators) ? legacyGenerators.map(g => ({ grade: normalizeGradeLabel(g.grade || 'Grade 8'), subject: g.subject, fn: g.fn })) : [])
  ].filter(g => {
    if (g.grade !== grade) return false;
    if (reqSubKey !== 'all') return subjectsMatchForGrade(reqSubject, g.subject, grade);
    if (pathwayAllowedKeys) return pathwayAllowedKeys.includes(canonicalSubjectKey(g.subject));
    return true;
  });

  // Produce a fresh batch of verified parametric items from matching generators
  const procCandidates = [];
  const procPromptSet = new Set();
  if (allProc.length > 0) {
    const attempts = Math.max(count * 4, 24);
    for (let i = 0; i < attempts; i++) {
      const g = allProc[i % allProc.length];
      try {
        const raw = g.fn(i, reqSubKey !== 'all' ? reqSubject : g.subject);
        const clean = sanitizeAndVerifyQuestion(raw, true);
        if (!clean || clean.grade !== grade) continue;
        if (reqSubKey !== 'all' && !subjectsMatchForGrade(reqSubject, clean.subject, grade)) continue;
        const pNorm = String(clean.prompt).trim().toLowerCase();
        if (excludePrompts.has(pNorm) || procPromptSet.has(pNorm)) continue;
        procPromptSet.add(pNorm);
        procCandidates.push(clean);
      } catch (e) {
        // Skip generator error safely
      }
    }
  }

  // Combine static (with options shuffled freshly) + procedural candidates
  const sanitizedStatic = shuffleArray(matchingStatic).map(q => sanitizeAndVerifyQuestion(q, true)).filter(Boolean);
  const isLowerPrimary = (grade === 'Grade 1' || grade === 'Grade 2' || grade === 'Grade 3');
  const orderedStatic = isLowerPrimary
    ? [...sanitizedStatic.filter(q => Boolean(q.visualCue)), ...sanitizedStatic.filter(q => !q.visualCue)]
    : sanitizedStatic;
  const combined = [
    ...orderedStatic,
    ...shuffleArray(procCandidates)
  ];

  // Scoring function to rank candidates by strand, difficulty, and format fit without ever changing grade!
  const explicitWrittenRequested = requestedTypes.includes('written') || options.includeWritten === true;
  const typeMatch = (q) => {
    if (!hasTypeFilter) {
      return explicitWrittenRequested ? true : (q.type !== 'written' && q.requiresManualReview !== true);
    }
    if (requestedTypes.includes(q.type)) return true;
    if (q.questionFormat && requestedTypes.includes(q.questionFormat)) return true;
    return false;
  };

  // Tiered selection:
  // Tier 1: Matches grade + subject + strand + difficulty + format
  // Tier 2: Matches grade + subject + format (+ difficulty OR strand)
  // Tier 3: Matches grade + subject + format
  // Tier 4: Matches grade + subject (any format, e.g. if teacher requested 'numerical' only on History)
  // Tier 5 (ONLY if teacher requested specific subject with too few items AND same grade has related subject or repeats disallowed):
  //   If reqSubKey !== 'all' and still short, prefer same-grade core comprehension/pathway items ONLY if allowed, or re-run procedural with fresh seeds first!
  const selected = [];
  const usedPrompts = new Set(excludePrompts);
  const usedIds = new Set(excludeIds);

  const tryPickFromList = (list, requireTypeVariety = true) => {
    // Rotate across types if diverse formats requested so a mixed quiz gets real variety!
    const typeBuckets = {};
    for (const item of list) {
      if (usedIds.has(item.id)) continue;
      const pNorm = String(item.prompt).trim().toLowerCase();
      if (usedPrompts.has(pNorm)) continue;
      const k = item.type;
      if (!typeBuckets[k]) typeBuckets[k] = [];
      typeBuckets[k].push(item);
    }
    const keys = Object.keys(typeBuckets);
    if (!requireTypeVariety || keys.length <= 1) {
      for (const item of list) {
        if (selected.length >= count) break;
        const pNorm = String(item.prompt).trim().toLowerCase();
        if (usedIds.has(item.id) || usedPrompts.has(pNorm)) continue;
        usedIds.add(item.id);
        usedPrompts.add(pNorm);
        selected.push(item);
      }
      return;
    }
    let idx = 0;
    let madeProgress = true;
    while (selected.length < count && madeProgress) {
      madeProgress = false;
      for (let kIdx = 0; kIdx < keys.length && selected.length < count; kIdx++) {
        const b = typeBuckets[keys[(idx + kIdx) % keys.length]];
        while (b.length > 0) {
          const cand = b.shift();
          const pNorm = String(cand.prompt).trim().toLowerCase();
          if (!usedIds.has(cand.id) && !usedPrompts.has(pNorm)) {
            usedIds.add(cand.id);
            usedPrompts.add(pNorm);
            selected.push(cand);
            madeProgress = true;
            break;
          }
        }
      }
      idx++;
    }
  };

  const tier1 = combined.filter(q =>
    (!reqStrand || (q.strand && q.strand.toLowerCase().includes(reqStrand))) &&
    (reqDifficulty === 'mixed' || q.difficulty === reqDifficulty) &&
    typeMatch(q)
  );
  tryPickFromList(tier1, true);

  if (selected.length < count) {
    const tier2 = combined.filter(q => typeMatch(q) && (reqDifficulty === 'mixed' || q.difficulty === reqDifficulty));
    tryPickFromList(tier2, true);
  }
  if (selected.length < count) {
    const tier3 = combined.filter(q => typeMatch(q));
    tryPickFromList(tier3, true);
  }
  if (selected.length < count) {
    tryPickFromList(combined, true);
  }

  // Last-resort same-grade pool ONLY if requested subject didn't have enough distinct items (and if reqSubKey === 'all', already searched all). Never ever pull from another grade!
  if (selected.length < count && gradeStaticPool.length > 0 && reqSubKey === 'all') {
    const sameGradeExtra = shuffleArray(gradeStaticPool).map(q => sanitizeAndVerifyQuestion(q, true)).filter(Boolean);
    tryPickFromList(sameGradeExtra, true);
  }

  return selected.slice(0, count);
}

function getKicdCurriculumOptions(grade = 'Grade 8', subject = 'All', pathway = 'STEM', legacyStatic = []) {
  const normGrade = normalizeGradeLabel(grade);
  const normPathway = normalizePathway(pathway) || 'STEM';
  const areas = CurriculumData && typeof CurriculumData.getLearningAreasForGrade === 'function'
    ? (CurriculumData.getLearningAreasForGrade(normGrade, normPathway) || [])
    : [];
  const areaNames = areas.map(a => a.name);
  const isSenior = normGrade === 'Grade 10' || normGrade === 'Grade 11' || normGrade === 'Grade 12';
  const pathwayAllowed = isSenior ? getPathwaySubjectsForSenior(normPathway) : null;
  const pool = buildUnifiedStaticPool(legacyStatic).filter(q => q.grade === normGrade && (!pathwayAllowed || pathwayAllowed.includes(canonicalSubjectKey(q.subject))));
  const bankSubjects = [...new Set(pool.map(q => q.subject))];
  const allSubjects = [...new Set([...areaNames, ...bankSubjects])];

  const subjFiltered = subject && canonicalSubjectKey(subject) !== 'all'
    ? pool.filter(q => subjectsMatchForGrade(subject, q.subject, normGrade))
    : pool;
  const strandsFromArea = areas
    .filter(a => canonicalSubjectKey(subject) === 'all' || subjectsMatchForGrade(subject, a.name, normGrade))
    .flatMap(a => (a.strands || []).map(s => s.title || s.name).filter(Boolean));
  const strandsFromBank = subjFiltered.map(q => q.strand).filter(Boolean);
  const strands = ['All Strands', ...new Set([...strandsFromBank, ...strandsFromArea])];

  const procCount = getAllGenerators().filter(g => g.grade === normGrade && (canonicalSubjectKey(subject) === 'all' || subjectsMatchForGrade(subject, g.subject, normGrade))).length;
  const baseFormats = ['multiple-choice', 'true-false', 'short-answer', 'fill-in-blank', 'numerical', 'multi-select', 'matching', 'ordering', 'written'];

  return {
    grade: normGrade,
    pathway: normPathway,
    subjects: allSubjects,
    strands,
    difficulties: ['Mixed', 'Foundation', 'Standard', 'Challenge'],
    formats: baseFormats,
    availableQuestionCount: subjFiltered.length + procCount * 10
  };
}

module.exports = {
  normalizeGradeLabel,
  normalizePathway,
  normalizeQuestionType,
  normalizeDifficulty,
  canonicalSubjectKey,
  subjectsMatchForGrade,
  sanitizeAndVerifyQuestion,
  buildUnifiedStaticPool,
  generateKicdQuizQuestions,
  getKicdCurriculumOptions
};

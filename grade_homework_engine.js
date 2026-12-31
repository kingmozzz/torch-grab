// =============================================================================
// TORCH GRAB — GRADE-AWARE TEACHER HOMEWORK ENGINE (GRADES 1–12)
// Shared across Node.js backend & Browser (Teacher Portal + Student My Homework)
//
// Controls for each grade (Grades 1–5, Grades 6–9 Junior/Upper Primary, Grades 10–12 Senior School):
//   - Age-appropriate homework activity types (never showing irrelevant types!)
//   - Real KICD-aligned suggested questions with visual scenes for Grades 1–3
//   - Child-friendly / structured / Senior pathway default instructions
//   - Teacher Student-Preview rendering matching the exact learner grade view
// =============================================================================

(function (global) {
  'use strict';

  function getGradeNum(grade) {
    const m = String(grade || '').match(/\b(12|11|10|[1-9])\b/);
    return m ? Number(m[1]) : 8;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Authoritative Grade-Specific Homework Activity Type Catalogs
  const GRADE_HOMEWORK_CONFIG = {
    1: {
      grade: 'Grade 1',
      stage: 'Lower Primary',
      modeTitle: 'Grade 1 Visual Discovery Homework',
      modeBadge: 'Visual Picture Tasks • Minimal Reading',
      guidance: 'Keep tasks short (2–4 visual activities) with simple 1-sentence instructions children can understand from the pictures.',
      defaultInstructions: 'Look at each picture carefully and tap the right answer. Ask an adult if you need help reading a word!',
      recommendedQuestionCount: 3,
      defaultMaxAttempts: 3,
      activityTypes: [
        { id: 'visual-count', label: 'Interactive Counting Basket', desc: 'Drag or tap illustrated mangoes, apples or stars into a basket (auto-marked)', engineType: 'visual-counter', defaultSelected: true },
        { id: 'picture-pick', label: 'Picture-Based Multiple Choice', desc: 'Compare visual groups or choose the right picture answer (auto-marked)', engineType: 'multiple-choice', defaultSelected: true },
        { id: 'visual-sort', label: 'Drag-and-Drop Sorting', desc: 'Drag illustrated objects (e.g. Heavy vs Light) into baskets (auto-marked)', engineType: 'sorting', defaultSelected: true },
        { id: 'letter-find', label: 'Picture & Phonics Selection', desc: 'Tap the illustrated picture matching a letter sound or word (auto-marked)', engineType: 'picture-select', defaultSelected: false },
        { id: 'visual-pattern', label: 'Number Sequence Drag-Tiles', desc: 'Move missing number tiles into the counting trail (auto-marked)', engineType: 'number-sequence', defaultSelected: false },
        { id: 'shape-match', label: 'Visual Drag-and-Drop Matching', desc: 'Drag everyday illustrated objects onto matching shapes (auto-marked)', engineType: 'matching', defaultSelected: false }
      ]
    },
    2: {
      grade: 'Grade 2',
      stage: 'Lower Primary',
      modeTitle: 'Grade 2 Interactive Builder Homework',
      modeBadge: 'Matching, Word-Building & Guided Tasks',
      guidance: 'Combine picture-and-word matching, basic calculations, simple reading sentences and short sequencing tasks.',
      defaultInstructions: 'Read each short question carefully, look at the pictures, and choose or type your best answer.',
      recommendedQuestionCount: 4,
      defaultMaxAttempts: 3,
      activityTypes: [
        { id: 'sequencing', label: 'Number Sequence Drag-Tiles', desc: 'Drag missing skip-counting numbers into the sequence (auto-marked)', engineType: 'number-sequence', defaultSelected: true },
        { id: 'count-calc', label: 'Counting & Basic Calculations', desc: 'Addition, subtraction within 100 & Kenyan shilling coins (auto-marked)', engineType: 'multiple-choice', defaultSelected: true },
        { id: 'simple-reading', label: 'Simple Reading Story', desc: 'Read a short 3-sentence Kenyan story and answer (auto-marked)', engineType: 'comprehension', defaultSelected: true },
        { id: 'visual-sort-g2', label: 'Drag-and-Drop Sorting', desc: 'Sort even/odd numbers or domestic/wild Kenyan animals into baskets (auto-marked)', engineType: 'sorting', defaultSelected: true },
        { id: 'picture-word-match', label: 'Visual Picture & Word Matching', desc: 'Drag illustrated Kenyan coins, animals or Kiswahili words to partners (auto-marked)', engineType: 'matching', defaultSelected: false },
        { id: 'word-build', label: 'Interactive Word Builder', desc: 'Arrange letter tiles to spell familiar Kenyan words (auto-marked)', engineType: 'word-builder', defaultSelected: false }
      ]
    },
    3: {
      grade: 'Grade 3',
      stage: 'Lower Primary',
      modeTitle: 'Grade 3 Discovery & Problem-Solving Homework',
      modeBadge: 'Puzzles, Short Comprehension & Written Work',
      guidance: 'Bridge visual activities into independent problem-solving with puzzles, short comprehension and brief written answers.',
      defaultInstructions: 'Read every puzzle and passage carefully. Show clear thinking and check each answer before handing in.',
      recommendedQuestionCount: 4,
      defaultMaxAttempts: 2,
      activityTypes: [
        { id: 'interactive-math', label: 'Interactive Mathematics', desc: 'Multiplication groups, fractions & multi-step sums (auto-marked)', engineType: 'multiple-choice', defaultSelected: true },
        { id: 'reading-comp', label: 'Short Reading Comprehension', desc: 'Short Kenyan reading adventure with comprehension check (auto-marked)', engineType: 'comprehension', defaultSelected: true },
        { id: 'puzzle-logic', label: 'Pattern & Logic Puzzles', desc: 'Number patterns, ordering and logical sequencing (auto-marked)', engineType: 'ordering', defaultSelected: true },
        { id: 'classification', label: 'Classification & Grouping', desc: 'Classify states of matter, plants, animals or word types (auto-marked)', engineType: 'matching', defaultSelected: false },
        { id: 'short-written', label: 'Short Written Response', desc: '1–2 sentence learner explanation (teacher-marked with feedback)', engineType: 'written', defaultSelected: false },
        { id: 'multi-step-guided', label: 'Multi-Step Subject Practice', desc: 'Guided 2-step calculation or vocabulary fill-in (auto-marked)', engineType: 'fill-in-blank', defaultSelected: false }
      ]
    },
    4: {
      grade: 'Grade 4',
      stage: 'Upper Primary',
      modeTitle: 'Grade 4 Upper Primary Structured Homework',
      modeBadge: 'Applied Tasks, Comprehension & Explanations',
      guidance: 'Set structured Upper Primary tasks combining applied maths, reading comprehension, practical scenarios and short written explanations.',
      defaultInstructions: 'Complete all Upper Primary questions carefully. Explain your reasoning clearly in written tasks before submitting.',
      recommendedQuestionCount: 5,
      defaultMaxAttempts: 2,
      activityTypes: [
        { id: 'structured-q', label: 'Structured Curriculum Questions', desc: 'KICD Upper Primary concept & skill checks (auto-marked)', engineType: 'multiple-choice', defaultSelected: true },
        { id: 'applied-math', label: 'Applied Mathematics', desc: 'Perimeter, fractions, time & KES calculations (auto-marked)', engineType: 'numerical', defaultSelected: true },
        { id: 'reading-comp-g4', label: 'Reading Comprehension', desc: 'Upper Primary passage with structured questions (auto-marked)', engineType: 'comprehension', defaultSelected: true },
        { id: 'written-explain', label: 'Short Written Explanation', desc: 'Explain a scientific, social or grammatical reason (teacher-marked)', engineType: 'written', defaultSelected: false },
        { id: 'practical-scenario', label: 'Practical Kenyan Scenario', desc: 'Apply knowledge to farm, market or home situations (auto-marked)', engineType: 'multiple-choice', defaultSelected: false },
        { id: 'subject-task', label: 'Concept Matching & Classification', desc: 'Match digestive organs, compass points or food groups (auto-marked)', engineType: 'matching', defaultSelected: false }
      ]
    },
    5: {
      grade: 'Grade 5',
      stage: 'Upper Primary',
      modeTitle: 'Grade 5 Independent Academic Homework',
      modeBadge: 'Multi-Step Problems, Written Analysis & Research',
      guidance: 'Design developed Upper Primary assignments featuring multi-step problems, longer comprehension, structured written responses and observation/research tasks.',
      defaultInstructions: 'Read all instructions, passages and scenarios carefully. Show clear multi-step working and write complete sentences for teacher-marked responses.',
      recommendedQuestionCount: 5,
      defaultMaxAttempts: 2,
      activityTypes: [
        { id: 'multi-step-problem', label: 'Multi-Step Problem Solving', desc: 'LCM, decimals, volume, percentages & applied arithmetic (auto-marked)', engineType: 'numerical', defaultSelected: true },
        { id: 'extended-comp', label: 'Longer Reading Comprehension', desc: 'Multi-paragraph Kenyan passage with inference check (auto-marked)', engineType: 'comprehension', defaultSelected: true },
        { id: 'written-response', label: 'Structured Written Response', desc: 'Paragraph explanation evaluated with teacher rubric (teacher-marked)', engineType: 'written', defaultSelected: true },
        { id: 'structured-exercise', label: 'Structured Subject Exercise', desc: 'Multi-select, matching & fill-in-blank KICD drills (auto-marked)', engineType: 'multiple-select', defaultSelected: false },
        { id: 'practical-application', label: 'Practical Application Scenario', desc: 'Real-world Kenyan agriculture, science & civic problem (auto-marked)', engineType: 'multiple-choice', defaultSelected: false },
        { id: 'research-observation', label: 'Observation / Mini-Research Task', desc: 'Home or community observation report (teacher-marked)', engineType: 'written', defaultSelected: false }
      ]
    }
  };

  const SCHOLAR_CONFIG = {
    grade: 'Grades 6–12',
    stage: 'Upper Primary / Junior / Senior School',
    modeTitle: 'Structured CBE Assignment Builder',
    modeBadge: 'Multi-Format Objective & Extended Inquiry',
    guidance: 'Combine auto-graded objective items with extended written inquiry tasks aligned to KICD strands.',
    defaultInstructions: 'Read every question carefully, show working where applicable, and review all answers before final submission.',
    recommendedQuestionCount: 4,
    defaultMaxAttempts: 1,
    activityTypes: [
      { id: 'multiple-choice', label: 'Multiple Choice Questions', desc: 'Instant automatic grading with distractor explanations', engineType: 'multiple-choice', defaultSelected: true },
      { id: 'multi-select', label: 'Multiple Select (Checkboxes)', desc: 'Select all correct options with partial marking support', engineType: 'multi-select', defaultSelected: false },
      { id: 'true-false', label: 'True or False Verification', desc: 'Diagnostic concept checking with justification', engineType: 'true-false', defaultSelected: false },
      { id: 'fill-in-blank', label: 'Fill in the Blank / Vocabulary', desc: 'Precision terminology and concept recall (auto-marked)', engineType: 'fill-in-blank', defaultSelected: false },
      { id: 'short-answer', label: 'Short Answer', desc: 'Concise factual or definition responses', engineType: 'short-answer', defaultSelected: false },
      { id: 'numerical', label: 'Number Entry & Mathematical Working', desc: 'Commercial arithmetic, volume ratios & formulas', engineType: 'numerical', defaultSelected: true },
      { id: 'matching', label: 'Matching Pairs', desc: 'Pair concepts, definitions & scientific traits', engineType: 'matching', defaultSelected: false },
      { id: 'ordering', label: 'Ordering & Sequencing', desc: 'Arrange historical events, lab procedures or steps in order', engineType: 'ordering', defaultSelected: false },
      { id: 'categorisation', label: 'Categorisation / Drag & Drop', desc: 'Sort items into accurate scientific or civic categories', engineType: 'sorting', defaultSelected: false },
      { id: 'label-diagram', label: 'Label-the-Diagram', desc: 'Match anatomical, circuit or geographic labels to parts', engineType: 'label-diagram', defaultSelected: false },
      { id: 'comprehension', label: 'Reading Comprehension / Passage-Based', desc: 'Passage analysis for English & Kiswahili Sanifu', engineType: 'comprehension', defaultSelected: false },
      { id: 'written', label: 'Longer Written Answer (Teacher-Marked)', desc: 'Teacher rubric evaluation & constructive feedback', engineType: 'written', defaultSelected: true },
      { id: 'practical-submission', label: 'Practical / Creative Task Submission', desc: 'Project or lab observation write-up (teacher-marked)', engineType: 'practical-submission', defaultSelected: false }
    ]
  };

  const SENIOR_SCHOOL_CONFIG = {
    grade: 'Grades 10–12',
    stage: 'Senior School (STEM / Social Sciences / Arts & Sports)',
    modeTitle: 'Senior School Pathway Assessment Builder (Grades 10–12)',
    modeBadge: 'KICD Senior School • Exam-Style & Extended Analytical Tasks',
    guidance: 'Combine higher-order objective questions, mathematical working, passage/data analysis, and rubric-marked extended written or practical submissions.',
    defaultInstructions: 'Read every prompt, passage, and data table carefully. Show clear analytical working for quantitative items and structured arguments for written responses.',
    recommendedQuestionCount: 6,
    defaultMaxAttempts: 1,
    activityTypes: [
      { id: 'multiple-choice', label: 'Higher-Order Multiple Choice', desc: 'Application and synthesis items (auto-marked)', engineType: 'multiple-choice', defaultSelected: true },
      { id: 'multi-select', label: 'Multiple Select Analysis', desc: 'Identify all valid scientific, legal or mathematical statements (auto-marked)', engineType: 'multi-select', defaultSelected: false },
      { id: 'true-false', label: 'True / False Diagnostic', desc: 'Evaluate theorem or principle statements (auto-marked)', engineType: 'true-false', defaultSelected: false },
      { id: 'numerical', label: 'Number Entry & Quantitative Working', desc: 'Calculus, stoichiometry, physics & accounting calculations (auto-marked)', engineType: 'numerical', defaultSelected: true },
      { id: 'mathematical-working', label: 'Extended Mathematical Working (Manual/Rubric)', desc: 'Step-by-step derivation or proof marked by teacher rubric', engineType: 'mathematical-working', defaultSelected: false },
      { id: 'fill-in-blank', label: 'Technical Vocabulary & Fill-in-Blank', desc: 'Exact scientific, literary or economic terminology (auto-marked)', engineType: 'fill-in-blank', defaultSelected: false },
      { id: 'short-answer', label: 'Structured Short Answer', desc: 'Focused 1–3 sentence analytical responses', engineType: 'short-answer', defaultSelected: false },
      { id: 'matching', label: 'Concept & Formula Matching', desc: 'Pair reactions, laws, literary devices or economic indicators (auto-marked)', engineType: 'matching', defaultSelected: false },
      { id: 'ordering', label: 'Process & Proof Sequencing', desc: 'Order biochemical pathways, algorithms or historical causes (auto-marked)', engineType: 'ordering', defaultSelected: false },
      { id: 'categorisation', label: 'Classification & Categorisation', desc: 'Sort compounds, biomes, market structures or genres (auto-marked)', engineType: 'sorting', defaultSelected: false },
      { id: 'label-diagram', label: 'Label-the-Diagram', desc: 'Identify structures in Senior Biology, Physics, Geography or Engineering', engineType: 'label-diagram', defaultSelected: false },
      { id: 'comprehension', label: 'Passage & Case-Study Analysis', desc: 'Critical analysis of literary, historical or scientific passages', engineType: 'comprehension', defaultSelected: true },
      { id: 'written', label: 'Extended Written Essay / Evaluation (Teacher-Marked)', desc: 'Longer written response with teacher rubric & partial marks', engineType: 'written', defaultSelected: true },
      { id: 'practical-submission', label: 'Practical / CSL Project Submission (Teacher-Marked)', desc: 'Lab report, field study, artwork or Community Service Learning report', engineType: 'practical-submission', defaultSelected: false }
    ]
  };

  function getHomeworkConfigForGrade(grade) {
    const gNum = getGradeNum(grade);
    if (gNum >= 1 && gNum <= 5) {
      return GRADE_HOMEWORK_CONFIG[gNum];
    }
    if (gNum >= 10 && gNum <= 12) {
      return { ...SENIOR_SCHOOL_CONFIG, grade: `Grade ${gNum}` };
    }
    return { ...SCHOLAR_CONFIG, grade: `Grade ${gNum}` };
  }

  function subjectBucket(subjectName) {
    const s = String(subjectName || '').toLowerCase();
    if (s.includes('math')) return 'maths';
    if (s.includes('english')) return 'english';
    if (s.includes('kiswahili')) return 'kiswahili';
    if (s.includes('env') || s.includes('science')) return 'science';
    if (s.includes('agri')) return 'agriculture';
    if (s.includes('social')) return 'social';
    if (s.includes('creative')) return 'creative';
    if (s.includes('relig') || s.includes('cre') || s.includes('ire')) return 'religious';
    return 'maths';
  }

  // ---------------------------------------------------------------------------
  // CURATED GRADE-SPECIFIC SUGGESTED HOMEWORK QUESTIONS (Grades 1–5)
  // Always editable by teacher — NEVER auto-published without teacher review!
  // ---------------------------------------------------------------------------
  function buildTemplateQuestion(grade, subjectName, activityTypeId, seqNum) {
    const gNum = getGradeNum(grade);
    const bucket = subjectBucket(subjectName);
    const id = `hw-g${gNum}-${activityTypeId}-${Date.now()}-${seqNum || 1}`;

    // ==================== GRADE 1 TEMPLATES ====================
    if (gNum === 1) {
      if (activityTypeId === 'visual-sort') {
        return {
          id, activityType: 'visual-sort', type: 'sorting', marks: 4,
          prompt: 'Help sort the objects! Drag each illustrated object into the Heavy or Light basket.',
          payload: {
            buckets: [
              { id: 'heavy', label: 'Heavy', visualKind: 'basket-heavy', subtitle: 'Hard to lift' },
              { id: 'light', label: 'Light', visualKind: 'basket-light', subtitle: 'Easy to lift' }
            ],
            items: [
              { id: 'stone', label: 'Big Stone', bucket: 'heavy', visualKind: 'stone' },
              { id: 'feather', label: 'Bird Feather', bucket: 'light', visualKind: 'feather' },
              { id: 'waterjug', label: 'Full Water Container', bucket: 'heavy', visualKind: 'water-jug' },
              { id: 'leaf', label: 'Green Leaf', bucket: 'light', visualKind: 'leaf' }
            ]
          },
          correctAnswer: 'Big Stone (heavy), Bird Feather (light), Full Water Container (heavy), Green Leaf (light)',
          hint: 'Which objects feel heavy in your hands and which feel light?'
        };
      }
      if (activityTypeId === 'visual-count') {
        return {
          id, activityType: 'visual-count', type: 'visual-counter', marks: 2,
          prompt: bucket === 'kiswahili'
            ? 'Weka maembe 5 kwenye kikapu!'
            : 'Help Mia collect 5 ripe mangoes into the market basket!',
          payload: { itemKind: 'mango', itemLabel: 'mango', itemPlural: 'mangoes', targetCount: 5, totalAvailable: 9 },
          correctAnswer: '5',
          hint: 'Drag or tap 5 mangoes into the basket and count 1, 2, 3, 4, 5!'
        };
      }
      if (activityTypeId === 'shape-match') {
        return {
          id, activityType: 'shape-match', type: 'matching', marks: 3,
          prompt: 'Find the matching shapes! Drag each illustrated object onto its matching shape.',
          pairs: [
            { key: 'Bicycle Wheel', val: 'Circle', leftVisual: 'bicycle-wheel', rightVisual: 'circle' },
            { key: 'Classroom Door', val: 'Rectangle', leftVisual: 'door', rightVisual: 'rectangle' },
            { key: 'Samosa', val: 'Triangle', leftVisual: 'samosa', rightVisual: 'triangle' }
          ],
          correctAnswer: 'Bicycle Wheel -> Circle; Classroom Door -> Rectangle; Samosa -> Triangle',
          hint: 'Look at the outline of each everyday Kenyan object!'
        };
      }
      if (activityTypeId === 'letter-find') {
        return {
          id, activityType: 'letter-find', type: 'picture-select', marks: 2,
          prompt: 'Tap the illustrated picture whose name starts with the letter M (Mango)!',
          payload: {
            choices: [
              { id: 'mango', label: 'Mango', visualKind: 'mango' },
              { id: 'book', label: 'Book', visualKind: 'book' },
              { id: 'sun', label: 'Sun', visualKind: 'sun' }
            ]
          },
          correctAnswer: 'mango',
          hint: 'Say "M-m-mango" slowly!'
        };
      }
      if (activityTypeId === 'visual-pattern') {
        return {
          id, activityType: 'visual-pattern', type: 'number-sequence', marks: 2,
          prompt: 'Drag the missing number into the ? box to finish the counting trail!',
          payload: { sequence: [1, 2, null, 4, 5], answers: { 2: '3' }, choices: ['3', '6', '8', '9'] },
          correctAnswer: '1, 2, 3, 4, 5',
          hint: 'Count aloud: one, two, ___, four, five!'
        };
      }
      // default picture-pick
      return {
        id, activityType: 'picture-pick', type: 'multiple-choice', marks: 2,
        prompt: 'Look at the two baskets of apples! Which basket has MORE apples?',
        visualCue: { type: 'compare-groups', item: 'apple', leftCount: 7, rightCount: 4, leftLabel: 'Basket A', rightLabel: 'Basket B' },
        options: ['Basket A (7 apples)', 'Basket B (4 apples)'],
        correctIndex: 0, correctAnswer: 'Basket A (7 apples)'
      };
    }

    // ==================== GRADE 2 TEMPLATES ====================
    if (gNum === 2) {
      if (activityTypeId === 'visual-sort-g2') {
        return {
          id, activityType: 'visual-sort-g2', type: 'sorting', marks: 4,
          prompt: bucket === 'science'
            ? 'Drag each Kenyan animal into Farm Animals or Wild Animals!'
            : 'Drag each number into Even Numbers or Odd Numbers!',
          payload: bucket === 'science'
            ? {
                buckets: [
                  { id: 'farm', label: 'Farm Animals', visualKind: 'house', subtitle: 'Kept at home' },
                  { id: 'wild', label: 'Wild Animals', visualKind: 'tree', subtitle: 'Live in parks' }
                ],
                items: [
                  { id: 'goat', label: 'Dairy Goat', bucket: 'farm', visualKind: 'goat' },
                  { id: 'lion', label: 'Savanna Lion', bucket: 'wild', visualKind: 'lion' },
                  { id: 'giraffe', label: 'Tall Giraffe', bucket: 'wild', visualKind: 'giraffe' },
                  { id: 'cow', label: 'Milk Cow', bucket: 'farm', visualKind: 'cow' }
                ]
              }
            : {
                buckets: [
                  { id: 'even', label: 'Even Numbers', visualKind: 'basket-general', subtitle: 'Pairs evenly' },
                  { id: 'odd', label: 'Odd Numbers', visualKind: 'basket-woven', subtitle: '1 left over' }
                ],
                items: [
                  { id: 'n12', label: '12', bucket: 'even', visualKind: 'star' },
                  { id: 'n15', label: '15', bucket: 'odd', visualKind: 'mango' },
                  { id: 'n24', label: '24', bucket: 'even', visualKind: 'coin' },
                  { id: 'n31', label: '31', bucket: 'odd', visualKind: 'apple' }
                ]
              },
          correctAnswer: bucket === 'science'
            ? 'Dairy Goat (farm), Savanna Lion (wild), Tall Giraffe (wild), Milk Cow (farm)'
            : '12 (even), 15 (odd), 24 (even), 31 (odd)'
        };
      }
      if (activityTypeId === 'picture-word-match') {
        return {
          id, activityType: 'picture-word-match', type: 'matching', marks: 3,
          prompt: bucket === 'kiswahili'
            ? 'Oanisha kila neno la Kiswahili na picha yake:'
            : 'Drag each Kenyan coin group to its matching total in shillings:',
          pairs: bucket === 'kiswahili'
            ? [
                { key: 'Jua', val: 'Sun', leftVisual: 'sun', rightVisual: 'sun' },
                { key: 'Ndizi', val: 'Banana', leftVisual: 'banana', rightVisual: 'banana' },
                { key: 'Twiga', val: 'Giraffe', leftVisual: 'giraffe', rightVisual: 'giraffe' }
              ]
            : [
                { key: 'Two KSh 5 coins', val: 'KSh 10', leftVisual: 'coin', rightVisual: 'star' },
                { key: 'Two KSh 10 coins', val: 'KSh 20', leftVisual: 'coin', rightVisual: 'mango' },
                { key: 'Five KSh 10 coins', val: 'KSh 50', leftVisual: 'coin', rightVisual: 'basket-woven' }
              ],
          correctAnswer: bucket === 'kiswahili'
            ? 'Jua -> Sun; Ndizi -> Banana; Twiga -> Giraffe'
            : 'Two KSh 5 coins -> KSh 10; Two KSh 10 coins -> KSh 20; Five KSh 10 coins -> KSh 50'
        };
      }
      if (activityTypeId === 'word-build') {
        return {
          id, activityType: 'word-build', type: 'word-builder', marks: 2,
          prompt: 'Drag or tap the letter tiles to spell this sweet Kenyan fruit: MANGO!',
          visual: { kind: 'mango' },
          payload: { targetWord: 'MANGO', tiles: ['G', 'M', 'O', 'A', 'N'] },
          correctAnswer: 'MANGO'
        };
      }
      if (activityTypeId === 'simple-reading') {
        return {
          id, activityType: 'simple-reading', type: 'comprehension', marks: 2,
          passage: 'On Saturday morning, Amina went to the market in Kisumu with her mother. They bought 5 ripe bananas and 4 sweet mangoes for the family.',
          prompt: 'Where did Amina and her mother go on Saturday morning?',
          visualCue: { type: 'single-picture', item: 'mango', caption: 'Read the short story' },
          options: ['To the market in Kisumu', 'To the river', 'To a cinema', 'To the mountains'],
          correctIndex: 0, correctAnswer: 'To the market in Kisumu'
        };
      }
      if (activityTypeId === 'sequencing') {
        return {
          id, activityType: 'sequencing', type: 'number-sequence', marks: 3,
          prompt: 'Drag the missing numbers into the boxes to skip-count by 5s!',
          payload: { sequence: [5, 10, null, 20, null], answers: { 2: '15', 4: '25' }, choices: ['12', '15', '22', '25'] },
          correctAnswer: '5, 10, 15, 20, 25'
        };
      }
      // count-calc or picture-task
      return {
        id, activityType: activityTypeId || 'count-calc', type: 'multiple-choice', marks: 2,
        prompt: 'Kobe has 4 five-shilling coins. Count by 5s — how much money does Kobe have?',
        visualCue: { type: 'count-objects', item: 'coin', count: 4, caption: '4 coins of 5 shillings each' },
        options: ['KES 20', 'KES 10', 'KES 15', 'KES 25'],
        correctIndex: 0, correctAnswer: 'KES 20'
      };
    }

    // ==================== GRADE 3 TEMPLATES ====================
    if (gNum === 3) {
      if (activityTypeId === 'reading-comp') {
        return {
          id, activityType: 'reading-comp', type: 'comprehension', marks: 3,
          passage: 'Zuri planted bean seeds in two tins for her Grade 3 Environmental investigation. She watered Tin A every two days and placed it near a sunny window. She kept Tin B in a dark cupboard without water. After one week, Tin A grew tall green shoots while Tin B did not sprout.',
          prompt: 'Why did the bean seeds in Tin A grow healthy green shoots?',
          options: ['They received both water and sunlight', 'They were kept in a dark cupboard', 'They had no soil at all', 'They were painted green'],
          correctIndex: 0, correctAnswer: 'They received both water and sunlight'
        };
      }
      if (activityTypeId === 'puzzle-logic') {
        return {
          id, activityType: 'puzzle-logic', type: 'ordering', marks: 3,
          prompt: 'Order these water-saving and plant-care steps from first to last:',
          correctOrder: ['Dig a small hole in fertile loam soil', 'Place the seedling gently into the hole', 'Cover the roots firmly with soil', 'Water the seedling with a watering can'],
          correctAnswer: 'Dig -> Place -> Cover -> Water'
        };
      }
      if (activityTypeId === 'classification') {
        return {
          id, activityType: 'classification', type: 'sorting', marks: 4,
          prompt: bucket === 'maths'
            ? 'Drag each number into Multiples of 5 or Multiples of 3!'
            : 'Drag each everyday material into Solid or Liquid!',
          payload: bucket === 'maths'
            ? {
                buckets: [
                  { id: 'm5', label: 'Multiples of 5', visualKind: 'basket-woven', subtitle: 'End in 0 or 5' },
                  { id: 'm3', label: 'Multiples of 3', visualKind: 'basket-general', subtitle: '3, 6, 9, 12...' }
                ],
                items: [
                  { id: 'n10', label: '10', bucket: 'm5', visualKind: 'coin' },
                  { id: 'n9', label: '9', bucket: 'm3', visualKind: 'triangle' },
                  { id: 'n25', label: '25', bucket: 'm5', visualKind: 'star' },
                  { id: 'n12', label: '12', bucket: 'm3', visualKind: 'clock' }
                ]
              }
            : {
                buckets: [
                  { id: 'solid', label: 'Solid', visualKind: 'stone', subtitle: 'Keeps its own shape' },
                  { id: 'liquid', label: 'Liquid', visualKind: 'water-drop', subtitle: 'Flows & pours' }
                ],
                items: [
                  { id: 'stone', label: 'River Stone', bucket: 'solid', visualKind: 'stone' },
                  { id: 'water', label: 'Clean Water', bucket: 'liquid', visualKind: 'water-drop' },
                  { id: 'milk', label: 'Fresh Milk', bucket: 'liquid', visualKind: 'milk' },
                  { id: 'book', label: 'Story Book', bucket: 'solid', visualKind: 'book' }
                ]
              },
          correctAnswer: bucket === 'maths'
            ? '10 (m5), 9 (m3), 25 (m5), 12 (m3)'
            : 'River Stone (solid), Clean Water (liquid), Fresh Milk (liquid), Story Book (solid)'
        };
      }
      if (activityTypeId === 'short-written') {
        return {
          id, activityType: 'short-written', type: 'written', marks: 4,
          prompt: 'In 1 or 2 clear sentences, explain one way you can help save clean water at home or at school.',
          correctAnswer: 'Closing taps tightly after washing hands, fixing dripping taps, or reusing clean rinse water for plants.',
          rubric: 'Award 2 marks for a practical water-saving action and 2 marks for clear, complete Grade 3 sentence writing.'
        };
      }
      if (activityTypeId === 'multi-step-guided') {
        return {
          id, activityType: 'multi-step-guided', type: 'fill-in-blank', marks: 3,
          prompt: 'A farmer packs 6 baskets with 4 avocados in each basket. There are [blank] avocados altogether.',
          correctAnswer: '24', acceptableAnswers: ['24', 'twenty-four', 'twenty four']
        };
      }
      return {
        id, activityType: 'interactive-math', type: 'multiple-choice', marks: 3,
        prompt: 'A shopkeeper arranges 5 rows of exercise books with 6 books in each row. How many exercise books are there in total?',
        options: ['30 exercise books', '11 exercise books', '25 exercise books', '35 exercise books'],
        correctIndex: 0, correctAnswer: '30 exercise books'
      };
    }

    // ==================== GRADE 4 TEMPLATES ====================
    if (gNum === 4) {
      if (activityTypeId === 'applied-math') {
        return {
          id, activityType: 'applied-math', type: 'numerical', marks: 4,
          prompt: 'A rectangular school kitchen garden in Nakuru measures 12 m long and 7 m wide. Calculate the total perimeter of the garden (in metres).',
          correctAnswer: '38', tolerance: 0.1, unit: 'm'
        };
      }
      if (activityTypeId === 'reading-comp-g4') {
        return {
          id, activityType: 'reading-comp-g4', type: 'comprehension', marks: 3,
          passage: 'Kenya is home to diverse landforms including highlands, plains, rivers and the Great Rift Valley. Farmers in fertile highland counties such as Nyeri and Kericho grow tea and dairy crops because the region receives reliable rainfall and cool temperatures throughout the year.',
          prompt: 'According to the passage, which TWO conditions support tea farming in Kenyan highlands?',
          options: ['Reliable rainfall and cool temperatures', 'Very dry desert winds and sand', 'Heavy ocean tides', 'Snowstorms all year'],
          correctIndex: 0, correctAnswer: 'Reliable rainfall and cool temperatures'
        };
      }
      if (activityTypeId === 'written-explain') {
        return {
          id, activityType: 'written-explain', type: 'written', marks: 5,
          prompt: 'Explain why a balanced Kenyan meal such as ugali, beans, and sukuma wiki is important for a growing Grade 4 learner. Mention all three food groups.',
          correctAnswer: 'Ugali provides energy (carbohydrates), beans build and repair the body (proteins), and sukuma wiki protects against disease (vitamins & minerals).',
          rubric: 'Award 3 marks for naming all three food groups accurately and 2 marks for explaining their role in healthy growth.'
        };
      }
      if (activityTypeId === 'subject-task') {
        return {
          id, activityType: 'subject-task', type: 'sorting', marks: 4,
          prompt: 'Drag each Kenyan food into Energy-Giving (Carbohydrates) or Protective Foods (Vitamins)!',
          payload: {
            buckets: [
              { id: 'energy', label: 'Energy-Giving', visualKind: 'maize', subtitle: 'Carbohydrates' },
              { id: 'protect', label: 'Protective Foods', visualKind: 'mango', subtitle: 'Vitamins & minerals' }
            ],
            items: [
              { id: 'maize', label: 'Ugali / Maize', bucket: 'energy', visualKind: 'maize' },
              { id: 'mango', label: 'Ripe Mango', bucket: 'protect', visualKind: 'mango' },
              { id: 'bread', label: 'Chapati / Bread', bucket: 'energy', visualKind: 'bread' },
              { id: 'sukuma', label: 'Sukuma Wiki', bucket: 'protect', visualKind: 'sukuma' }
            ]
          },
          correctAnswer: 'Ugali / Maize (energy), Ripe Mango (protect), Chapati / Bread (energy), Sukuma Wiki (protect)'
        };
      }
      return {
        id, activityType: activityTypeId || 'structured-q', type: 'multiple-choice', marks: 3,
        prompt: 'Wanjiku faces East to watch the sunrise over Mount Kenya. If she makes a quarter turn clockwise, which compass direction will she face?',
        options: ['South', 'North', 'West', 'North-East'],
        correctIndex: 0, correctAnswer: 'South'
      };
    }

    // ==================== GRADE 5 TEMPLATES ====================
    if (gNum === 5) {
      if (activityTypeId === 'multi-step-problem') {
        return {
          id, activityType: 'multi-step-problem', type: 'numerical', marks: 5,
          prompt: 'Multi-Step Problem: A Grade 5 class buys 4 boxes of chalk at KES 180 per box and 3 packets of manila paper at KES 120 per packet. What is the total amount spent in KES?',
          correctAnswer: '1080', tolerance: 0.5, unit: 'KES'
        };
      }
      if (activityTypeId === 'extended-comp') {
        return {
          id, activityType: 'extended-comp', type: 'comprehension', marks: 4,
          passage: 'During the dry season in Machakos County, pupils at Kivani Primary School noticed that their vegetable seedlings wilted quickly under the afternoon sun. Working with their Agriculture and Nutrition teacher, they collected dry grass and maize stalks to lay a neat 5 cm mulch layer around each sukuma wiki plant, leaving a small space around the stem.\n\nWithin two weeks, the soil beneath the mulch stayed noticeably moist even on hot afternoons, fewer weeds grew between the rows, and the seedlings developed strong dark-green leaves.',
          prompt: 'Based on the passage, what were TWO direct results observed by the Grade 5 pupils after mulching the vegetable bed?',
          options: ['The soil retained moisture longer and fewer weeds grew', 'The sun stopped shining and weeds grew taller', 'The stems dried up immediately', 'Rainfall doubled overnight'],
          correctIndex: 0, correctAnswer: 'The soil retained moisture longer and fewer weeds grew'
        };
      }
      if (activityTypeId === 'written-response' || activityTypeId === 'research-observation') {
        return {
          id, activityType: activityTypeId, type: 'written', marks: 6,
          prompt: activityTypeId === 'research-observation'
            ? 'Mini-Observation Task: Observe the weather in your area for one day (morning, midday and afternoon). Record what you observed (sunshine, clouds, wind or rain) and explain which weather instruments a meteorological station would use to measure rainfall and wind speed.'
            : 'Structured Written Response: Describe the four main stages of the Water Cycle (evaporation, condensation, precipitation, and collection) in order and explain how solar heat drives the cycle.',
          correctAnswer: activityTypeId === 'research-observation'
            ? 'Clear morning/midday/afternoon weather observations plus Rain Gauge (rainfall in mm) and Anemometer (wind speed).'
            : 'Sun heats surface water -> evaporation into vapour -> cooling & condensation into clouds -> precipitation as rain -> collection in rivers/lakes.',
          rubric: 'Award 3 marks for accurate scientific terminology/observations and 3 marks for clear structured explanation in full sentences.'
        };
      }
      if (activityTypeId === 'structured-exercise') {
        return {
          id, activityType: 'structured-exercise', type: 'multiple-select', marks: 4,
          prompt: 'Select ALL statements that are TRUE about fractions, decimals, and multiples in Grade 5 Mathematics:',
          options: ['3/4 is equivalent to 0.75', 'The Lowest Common Multiple (LCM) of 6 and 8 is 24', '1/2 is smaller than 1/4', '0.5 equals 50%'],
          correctIndices: [0, 1, 3],
          correctAnswers: ['3/4 is equivalent to 0.75', 'The Lowest Common Multiple (LCM) of 6 and 8 is 24', '0.5 equals 50%']
        };
      }
      return {
        id, activityType: 'practical-application', type: 'multiple-choice', marks: 3,
        prompt: 'A Grade 5 team wants to measure the exact amount of rainfall received at their school weather station over 24 hours. Which instrument should they place in an open grassy space?',
        options: ['Rain gauge', 'Wind vane', 'Anemometer', 'Thermometer'],
        correctIndex: 0, correctAnswer: 'Rain gauge'
      };
    }

    // Grades 6–10 scholar fallback (preserves existing behaviour)
    return {
      id, activityType: activityTypeId || 'multiple-choice', type: activityTypeId === 'written' ? 'written' : 'multiple-choice', marks: 5,
      prompt: `Grade ${gNum} ${subjectName || 'CBC'} Question ${seqNum || 1}: Apply the selected KICD strand concepts to answer clearly.`,
      options: activityTypeId === 'written' ? undefined : ['Option A (Correct)', 'Option B', 'Option C', 'Option D'],
      correctIndex: activityTypeId === 'written' ? undefined : 0,
      correctAnswer: activityTypeId === 'written' ? 'Evaluated against the teacher marking rubric.' : 'Option A (Correct)',
      rubric: activityTypeId === 'written' ? 'Award marks for accurate scientific/curriculum reasoning and clear terminology.' : undefined
    };
  }

  function buildSuggestedHomeworkSet(grade, subjectName, selectedActivityTypes) {
    const cfg = getHomeworkConfigForGrade(grade);
    const chosen = (Array.isArray(selectedActivityTypes) && selectedActivityTypes.length > 0)
      ? selectedActivityTypes
      : cfg.activityTypes.filter(t => t.defaultSelected).map(t => t.id);
    const list = chosen.length > 0 ? chosen : [cfg.activityTypes[0].id];
    return list.map((actId, idx) => buildTemplateQuestion(grade, subjectName, actId, idx + 1));
  }

  // ---------------------------------------------------------------------------
  // LIVE STUDENT PREVIEW RENDERER (Used inside Teacher Builder Step 4 / Step 6!)
  // Shows teachers EXACTLY how Grade 1 vs Grade 5 learners will see the homework!
  // ---------------------------------------------------------------------------
  function renderStudentHomeworkPreviewHtml({ grade, title, subject, instructions, questions, dueDate }) {
    const gNum = getGradeNum(grade);
    const qs = Array.isArray(questions) ? questions : [];
    const headerGrad = gNum === 1
      ? 'from-amber-50 via-teal-50 to-emerald-50 border-2 border-teal-300 text-slate-900'
      : (gNum === 2
        ? 'from-sky-50 via-teal-50 to-emerald-50 border-2 border-sky-300 text-slate-900'
        : (gNum === 3
          ? 'from-indigo-50 via-purple-50 to-teal-50 border-2 border-indigo-200 text-slate-900'
          : (gNum === 4
            ? 'from-[#0F3D56] to-[#128F88] text-white'
            : 'from-[#10243A] to-[#0D5C63] text-white')));

    const renderVis = (q) => {
      if (global.MyroPrimaryUX && typeof global.MyroPrimaryUX.renderVisualQuestionScene === 'function') {
        return global.MyroPrimaryUX.renderVisualQuestionScene(q, `Grade ${gNum}`);
      }
      if (q.visualCue) {
        return `<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">Visual Picture Scene: ${esc(q.visualCue.caption || q.visualCue.type)}</div>`;
      }
      return '';
    };

    return `
      <div class="space-y-4">
        <div class="p-5 rounded-2xl bg-gradient-to-r ${headerGrad} space-y-1.5">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${gNum <= 3 ? 'bg-teal-600 text-white' : 'bg-white/15 text-teal-100 border border-white/25'}">
              Student View • ${gNum <= 5 ? 'My Homework' : 'Assignment'} (${esc(grade || 'Grade ' + gNum)})
            </span>
            <span class="text-xs font-bold opacity-80">${esc(subject || 'CBC')} • ${qs.length} ${gNum <= 2 ? 'Fun Tasks' : 'Questions'}</span>
          </div>
          <h4 class="${gNum === 1 ? 'text-2xl font-black' : 'text-lg font-extrabold'}">${esc(title || 'My Homework')}</h4>
          <p class="${gNum === 1 ? 'text-sm font-semibold' : 'text-xs'} opacity-90">${esc(instructions || getHomeworkConfigForGrade(grade).defaultInstructions)}</p>
        </div>

        <div class="space-y-3">
          ${qs.length === 0 ? '<div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">Add or load suggested questions to preview them here.</div>' : qs.map((q, i) => `
            <div class="p-4 sm:p-5 rounded-2xl bg-white border ${gNum <= 2 ? 'border-2 border-teal-200' : 'border-slate-200'} space-y-3">
              <div class="flex items-center justify-between text-xs">
                <span class="font-extrabold text-teal-700">${gNum <= 2 ? `Task ${i + 1} ★` : `Question ${i + 1}`}</span>
                <span class="text-[11px] font-bold text-slate-500">${q.type === 'written' ? 'Teacher-Marked' : 'Auto-Marked'} • ${Number(q.marks || 2)} Marks</span>
              </div>
              ${q.passage ? `<div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">${esc(q.passage)}</div>` : ''}
              ${renderVis(q)}
              <div class="${gNum === 1 ? 'text-base sm:text-lg font-black' : 'text-sm font-bold'} text-slate-900">${esc(q.prompt)}</div>
              ${Array.isArray(q.options) ? `
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${q.options.map((opt, oi) => `<div class="p-3 rounded-xl border ${gNum <= 2 ? 'border-2 border-teal-200 text-sm font-bold' : 'border-slate-200 text-xs font-semibold'} bg-slate-50 text-slate-800">${String.fromCharCode(65 + oi)}. ${esc(opt)}</div>`).join('')}
                </div>
              ` : ''}
              ${q.type === 'written' ? `<div class="p-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">Student writes their response here...</div>` : ''}
              ${(q.type === 'numerical' || q.type === 'fill-in-blank') ? `<div class="p-3 rounded-xl border border-slate-300 bg-slate-50 text-xs text-slate-400 max-w-xs">Student enters answer ${q.unit ? '(' + esc(q.unit) + ')' : ''}...</div>` : ''}
              ${q.pairs ? `<div class="grid grid-cols-2 gap-2 text-xs">${Object.entries(q.pairs).map(([k, v]) => `<div class="p-2 rounded-lg bg-teal-50 border border-teal-200 font-bold text-teal-900">${esc(k)}</div><div class="p-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">${esc(v)}</div>`).join('')}</div>` : ''}
              ${Array.isArray(q.correctOrder) ? `<div class="space-y-1.5 text-xs">${q.correctOrder.map((st, si) => `<div class="p-2 rounded-lg bg-slate-50 border border-slate-200 font-semibold">${si + 1}. ${esc(st)}</div>`).join('')}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  const api = {
    getGradeNum,
    GRADE_HOMEWORK_CONFIG,
    getHomeworkConfigForGrade,
    buildTemplateQuestion,
    buildSuggestedHomeworkSet,
    renderStudentHomeworkPreviewHtml
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MyroGradeHomework = api;
})(typeof window !== 'undefined' ? window : globalThis);

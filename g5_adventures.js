'use strict';

// =============================================================================
// MYRO EDUCATION PLATFORM — BESPOKE KICD GRADE 5 INTERACTIVE ADVENTURES
// 32 / 32 Individualised, Topic-Accurate Upper-Primary Adventurer Modules
// Guide: Baraka (Grade 5 — Think & Achieve)
// =============================================================================

const G5_ADVENTURES = [
  // ===========================================================================
  // GRADE 5 — MATHEMATICS (6 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 5',
    exactTitle: 'Factors, Multiples, GCD & LCM',
    storyIntro: 'Baraka is organising two school clubs — Maths meets every 4 days and Science meets every 6 days! Finding LCM and GCD solves real scheduling puzzles in seconds.',
    explanation: 'Factors divide a number cleanly with zero remainder (factors of 12: 1, 2, 3, 4, 6, 12). Multiples are skip-count products (multiples of 4: 4, 8, 12, 16). GCD is the Greatest Common Divisor; LCM is the Least Common Multiple (for 4 and 6, LCM = 12)!',
    keyConcepts: [
      'GCD (Greatest Common Divisor): biggest number dividing both cleanly (GCD of 12 & 18 = 6).',
      'LCM (Least Common Multiple): smallest shared multiple (LCM of 4 & 6 = 12).'
    ],
    workedExample: {
      scenario: 'Find the LCM of 4 and 6.',
      steps: ['Multiples of 4: 4, 8, 12, 16...', 'Multiples of 6: 6, 12, 18...', 'First shared multiple = 12!'],
      solution: 'LCM(4, 6) = 12.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Baraka\'s GCD & LCM Codebreaker!',
      instruction: 'Match each Grade 5 number puzzle on the left with its exact answer on the right!',
      pairs: [
        { left: 'LCM of 4 and 6', right: '12' },
        { left: 'GCD of 12 and 18', right: '6' },
        { left: 'All factors of 10', right: '1, 2, 5, 10' },
        { left: 'First 4 multiples of 7', right: '7, 14, 21, 28' }
      ],
      hint: 'Factors fit INSIDE the number; multiples GROW bigger by skip counting!'
    },
    knowledgeCheck: {
      question: 'Two school bells ring together at 8:00 a.m. One rings every 6 minutes and the other every 8 minutes. After how many minutes will they next ring together?',
      options: ['24 minutes', '14 minutes', '48 minutes', '2 minutes'],
      correctAnswer: '24 minutes',
      hint: 'Find the LCM of 6 and 8: multiples of 6 (6, 12, 18, 24) and 8 (8, 16, 24)!',
      explanation: 'The LCM of 6 and 8 is 24, so both bells ring together again after 24 minutes.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Multi-Digit Multiplication & Long Division',
    storyIntro: 'Baraka\'s school harvested 384 mangoes and packed them equally into 12 crates! Mastering 2-digit multiplication and long division powers real problem solving.',
    explanation: 'Multiply 2-digit numbers by splitting into Tens and Ones (e.g., 24 × 15 = 24×10 + 24×5 = 240 + 120 = 360). In long division, divide step by step: Divide -> Multiply -> Subtract -> Bring Down!',
    keyConcepts: [
      'Long Division steps: Divide -> Multiply -> Subtract -> Bring down.',
      'Always check division by multiplying Quotient × Divisor = Dividend!'
    ],
    workedExample: {
      scenario: 'Calculate 384 ÷ 12.',
      steps: ['12 goes into 38 three times (3 × 12 = 36), remainder 2.', 'Bring down 4 -> 24.', '12 goes into 24 two times -> 32!'],
      solution: '32 mangoes per crate.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Baraka\'s Multiply & Divide Master Match!',
      instruction: 'Match each multi-digit problem on the left to its verified exact answer on the right!',
      pairs: [
        { left: '24 × 15', right: '360' },
        { left: '384 ÷ 12', right: '32' },
        { left: '125 × 8', right: '1,000' },
        { left: '450 ÷ 15', right: '30' }
      ],
      hint: 'Check division answers by multiplying back (e.g. 32 × 12 = 384)!'
    },
    knowledgeCheck: {
      question: 'A textbook pack contains 25 books. How many books are in 16 identical packs?',
      options: ['400 books', '350 books', '41 books', '250 books'],
      correctAnswer: '400 books',
      hint: '25 × 4 = 100, and 16 = 4 × 4 -> 100 × 4!',
      explanation: 'Break 16 into 10 + 6: (25 × 10) + (25 × 6) = 250 + 150 = 400 books.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Converting Fractions & Decimals',
    storyIntro: 'In athletics, Baraka ran 0.5 km (half a kilometre!) and drank 0.75 L (three-quarters of a litre!) of water. Fractions and decimals are two ways to write the exact same value!',
    explanation: 'Tenths (1/10 = 0.1) sit in the first place after the decimal point, and hundredths (1/100 = 0.01) sit in the second place. Benchmark pairs to know by heart: 1/2 = 0.5, 1/4 = 0.25, 3/4 = 0.75, 1/5 = 0.2.',
    keyConcepts: [
      '1/10 = 0.1; 3/10 = 0.3; 1/4 = 25/100 = 0.25.',
      '1/2 = 5/10 = 0.5; 3/4 = 75/100 = 0.75.'
    ],
    workedExample: {
      scenario: 'Convert 3/5 into a decimal.',
      steps: ['Multiply top and bottom by 2 to make tenths: 3/5 = 6/10.', '6/10 written as a decimal is 0.6!'],
      solution: '0.6.'
    },
    interactiveActivity: {
      type: 'fraction-lab',
      title: 'Baraka\'s Decimal-Fraction Bar (0.6 = 6/10)',
      instruction: 'Shade the tenth-blocks to represent the decimal 0.6 (six tenths)!',
      totalParts: 10,
      targetShaded: 6,
      fractionLabel: '6/10 (= 0.6)',
      hint: 'Each block is 1/10 (0.1) — shade 6 blocks to make 0.6!'
    },
    knowledgeCheck: {
      question: 'Which decimal is equivalent to 3/4?',
      options: ['0.75', '0.34', '0.25', '0.5'],
      correctAnswer: '0.75',
      hint: '3/4 = 75/100!',
      explanation: 'Multiply numerator and denominator by 25: 3/4 = 75/100, which writes as 0.75.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Adding & Subtracting Decimals in Money Budgets',
    storyIntro: 'Baraka is budgeting in Kenyan Shillings for a school science fair project — manila paper (KES 250.50), glue (KES 175.25), and felt pens (KES 325.00)! Lining up the decimal points vertically keeps every shilling and cent accurate.',
    explanation: 'To add or subtract Kenyan Shilling amounts with cents (decimals), ALWAYS line up the decimal points straight underneath each other, pad trailing zeros if needed (e.g. KES 450.5 -> KES 450.50), then add or subtract column by column!',
    keyConcepts: [
      'Golden rule: Decimal points line up vertically so shillings add to shillings and cents add to cents.',
      'Pad empty decimal places with zero: KES 500.00 − KES 235.50 = KES 264.50.'
    ],
    workedExample: {
      scenario: 'Find KES 250.50 + KES 175.25.',
      steps: ['Hundredths (cents): 0 + 5 = 5; Tenths: 5 + 2 = 7 (0.75).', 'Shillings: 250 + 175 = 425.', 'Combine vertically at the decimal point -> KES 425.75!'],
      solution: 'KES 425.75.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Kenyan Shilling Budget Calculator',
      instruction: 'Match each decimal Kenyan Shilling calculation on the left to its exact total on the right!',
      pairs: [
        { left: 'KES 250.50 + KES 175.25', right: 'KES 425.75' },
        { left: 'KES 1000.00 − KES 340.50', right: 'KES 659.50' },
        { left: 'KES 425.25 + KES 325.75', right: 'KES 751.00' },
        { left: 'KES 500.00 − KES 185.50', right: 'KES 314.50' }
      ],
      hint: 'Line up the decimal points and double-check the cents column (two decimal places) first!'
    },
    knowledgeCheck: {
      question: 'Wanjiku buys a storybook for KES 345.50 and a ruler for KES 154.50. How much does she spend altogether?',
      options: ['KES 500.00', 'KES 490.00', 'KES 510.50', 'KES 400.00'],
      correctAnswer: 'KES 500.00',
      hint: '0.50 + 0.50 = 1.00 shilling, then add 345 + 154 + 1!',
      explanation: 'Add cents first (0.50 + 0.50 = KES 1.00), then shillings (345 + 154 + 1 = 500), giving KES 500.00 altogether.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Area & Perimeter of Rectangles & Triangles',
    storyIntro: 'Baraka\'s class is planting grass inside a rectangular flower bed (9 m × 4 m) and painting a triangular mural! Perimeter measures the outer edge; AREA measures the flat surface inside.',
    explanation: 'Area of a rectangle = Length × Width (measured in square units like m² or cm²). Area of a right-angled triangle is HALF of its rectangle: Area = 1/2 × base × height!',
    keyConcepts: [
      'Rectangle Area = L × W; Perimeter = 2 × (L + W).',
      'Triangle Area = 1/2 × base × height.'
    ],
    workedExample: {
      scenario: 'Find the area of a triangle with base 10 cm and height 6 cm.',
      steps: ['Multiply base × height: 10 × 6 = 60.', 'Take half: 60 ÷ 2 = 30 cm²!'],
      solution: '30 cm².'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Area vs. Perimeter Geometry Lab!',
      instruction: 'Match each shape measurement problem on the left with its exact answer on the right!',
      pairs: [
        { left: 'Area of rectangle: L = 9 m, W = 4 m', right: '36 m²' },
        { left: 'Perimeter of rectangle: L = 9 m, W = 4 m', right: '26 m' },
        { left: 'Area of triangle: base = 10 cm, height = 6 cm', right: '30 cm²' },
        { left: 'Area of square: side = 7 cm', right: '49 cm²' }
      ],
      hint: 'Area uses square units (cm², m²); Rectangle = L × W; Triangle = (base × height) ÷ 2!'
    },
    knowledgeCheck: {
      question: 'What is the AREA of a triangle with base 8 m and perpendicular height 5 m?',
      options: ['20 m²', '40 m²', '13 m²', '26 m²'],
      correctAnswer: '20 m²',
      hint: 'Use Area = 1/2 × base × height = (8 × 5) ÷ 2!',
      explanation: 'A triangle is half of a rectangle with the same base and height, so Area = 1/2 × base × height = 1/2 × 8 × 5 = 20 m².'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Angles & 24-Hour Clock Journeys',
    storyIntro: 'The SGR train leaves Nairobi at 14:30 (2:30 p.m.)! And look at the open classroom door — it turns through Acute, Right (90°), Obtuse, and Straight (180°) angles!',
    explanation: 'Angles measure turn in degrees (°): Acute (< 90°), Right (= 90°), Obtuse (between 90° and 180°), Straight (= 180°). In 24-hour time, add 12 to p.m. hours (1:00 p.m. = 13:00; 2:30 p.m. = 14:30).',
    keyConcepts: [
      'Acute < 90°; Right = 90°; Obtuse = 91°–179°; Straight = 180°.',
      'To convert p.m. to 24-hour time, add 12 hours (e.g. 6:15 p.m. -> 18:15).'
    ],
    workedExample: {
      scenario: 'Write 4:45 p.m. in 24-hour clock format.',
      steps: ['Add 12 to the hour: 4 + 12 = 16.', 'Keep minutes the same: 16:45!'],
      solution: '16:45.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Baraka\'s Angle Detective Sorter!',
      instruction: 'Sort each angle measurement into Acute (< 90°), Right (= 90°), or Obtuse (91°–179°)!',
      buckets: [
        { id: 'acute', label: 'Acute (< 90°)' },
        { id: 'right', label: 'Right (= 90°)' },
        { id: 'obtuse', label: 'Obtuse (91°–179°)' }
      ],
      items: [
        { id: 'a35', label: '35° angle', bucket: 'acute' },
        { id: 'a70', label: '70° angle', bucket: 'acute' },
        { id: 'r90', label: '90° square corner', bucket: 'right' },
        { id: 'r90b', label: 'Clock hands at 3:00 (90°)', bucket: 'right' },
        { id: 'o120', label: '120° angle', bucket: 'obtuse' },
        { id: 'o155', label: '155° angle', bucket: 'obtuse' }
      ],
      hint: 'Smaller than a square corner (90°) = Acute; exact corner = Right; wider than 90° = Obtuse!'
    },
    knowledgeCheck: {
      question: 'A bus leaves Kisumu at 13:15 and arrives in Nakuru at 16:45. How long did the journey take?',
      options: ['3 hours 30 minutes', '2 hours 30 minutes', '4 hours 15 minutes', '3 hours 45 minutes'],
      correctAnswer: '3 hours 30 minutes',
      hint: 'From 13:15 to 16:15 is 3 hours, plus 30 minutes from :15 to :45!',
      explanation: '16:45 − 13:15 = 3 hours 30 minutes.'
    }
  },

  // ===========================================================================
  // GRADE 5 — ENGLISH (5 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 5',
    exactTitle: 'Context Clues & Main Idea Summaries',
    storyIntro: 'When Baraka meets an unfamiliar word in a science article, he doesn\'t panic — he checks surrounding Context Clues to crack its meaning like a pro!',
    explanation: 'Context clues are hint words in the same or neighbouring sentences that reveal an unfamiliar word\'s meaning. A Main Idea summary captures the central point of a passage in one clear sentence.',
    keyConcepts: [
      'Look for definition clues, synonyms, or contrasts near the new word.',
      'Main Idea = what the whole passage is mostly about (not one tiny detail).'
    ],
    workedExample: {
      scenario: 'Sentence: "Because the region was arid, receiving almost no rain all year, only hardy cacti grew there." What does "arid" mean?',
      steps: ['The clue "receiving almost no rain all year" defines arid -> very dry!'],
      solution: 'Arid means very dry.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Reading Lab: Protecting Kenya\'s Mangrove Forests',
      instruction: 'Read Baraka\'s coastal report and use context clues to uncover the meaning of "vital"!',
      story: 'Along Kenya\'s Lamu and Kilifi coastlines, mangrove trees play a vital — essential and irreplaceable — role in protecting coastal villages. Their tangled underwater roots shield shorelines from powerful ocean waves and create safe nurseries where young fish and crabs grow before swimming out to sea.',
      question: 'Using the context clues in the first sentence, what does "vital" mean?',
      options: ['Extremely important and essential', 'Completely useless', 'Very tiny and invisible', 'Loud and noisy'],
      correctAnswer: 'Extremely important and essential',
      hint: 'Notice the exact words tucked between the dashes right after "vital"!'
    },
    knowledgeCheck: {
      question: 'What is the MAIN IDEA of the Mangrove Forests passage above?',
      options: ['Mangrove forests protect Kenya\'s coastline and shelter young marine life', 'Crabs live only in Lamu town', 'Ocean waves never reach Kilifi', 'Mangroves grow on Mount Kenya'],
      correctAnswer: 'Mangrove forests protect Kenya\'s coastline and shelter young marine life',
      hint: 'Choose the sentence that summarizes BOTH sentences together!',
      explanation: 'The whole passage focuses on how mangroves protect shorelines and shelter young sea creatures.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Synonyms, Antonyms & Idioms',
    storyIntro: 'Language has secret colourful shortcuts called IDIOMS — if Baraka says "the maths puzzle was a piece of cake", he means it was super easy, not dessert!',
    explanation: 'Synonyms are words with similar meanings (brave / courageous). Antonyms have opposite meanings (ancient / modern). Idioms are expressive phrases whose meaning is figurative rather than literal.',
    keyConcepts: [
      'Synonyms: huge = enormous; joyful = delighted; brave = courageous.',
      'Idioms: "piece of cake" = very easy; "hit the books" = study hard; "once in a blue moon" = very rarely.'
    ],
    workedExample: {
      scenario: 'What does the idiom "hit the books" mean before exams?',
      steps: ['It does NOT mean punching textbooks — it means study seriously!'],
      solution: 'To study hard.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Baraka\'s Synonyms & Idioms Decoder!',
      instruction: 'Match each word or idiom on the left with its true meaning on the right!',
      pairs: [
        { left: 'Synonym for "courageous"', right: 'Brave' },
        { left: 'Antonym for "ancient"', right: 'Modern' },
        { left: 'Idiom: "A piece of cake"', right: 'Very easy to do' },
        { left: 'Idiom: "Once in a blue moon"', right: 'Happens very rarely' }
      ],
      hint: 'Remember: Synonym = same, Antonym = opposite, Idiom = figurative meaning!'
    },
    knowledgeCheck: {
      question: 'Choose the best SYNONYM for the word "enormous" in: "An enormous baobab tree stood by the road."',
      options: ['Huge', 'Tiny', 'Fragile', 'Narrow'],
      correctAnswer: 'Huge',
      hint: 'A synonym has nearly the SAME meaning!',
      explanation: 'Enormous and huge both mean very large.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Irregular Past & Future Verb Tenses',
    storyIntro: 'Not every English verb takes "-ed" in the past — we say "went" (not goed!) and "wrote" (not writed!). And for tomorrow, "will" launches us into the Future Tense!',
    explanation: 'Irregular verbs change spelling in the past tense (go -> went, write -> wrote, swim -> swam, teach -> taught, bring -> brought). Future tense uses "will / shall + base verb" ("Baraka will present his project tomorrow").',
    keyConcepts: [
      'Common irregular past forms: go -> went, catch -> caught, teach -> taught, write -> wrote, break -> broke.',
      'Future tense: will + base verb (will travel, will build).'
    ],
    workedExample: {
      scenario: 'Change to past tense: "Ms. Wambui teaches Grade 5 science."',
      steps: ['The irregular past tense of teach is "taught"!'],
      solution: 'Ms. Wambui taught Grade 5 science.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Irregular Verb Transformer!',
      instruction: 'Match each base verb on the left with its correct irregular past tense on the right!',
      pairs: [
        { left: 'Teach', right: 'Taught' },
        { left: 'Write', right: 'Wrote' },
        { left: 'Catch', right: 'Caught' },
        { left: 'Bring', right: 'Brought' }
      ],
      hint: 'Say each sentence aloud with "Yesterday I ___..." to hear the natural form!'
    },
    knowledgeCheck: {
      question: 'Complete in the future tense: "Next Tuesday, our Grade 5 team ___ a solar oven model."',
      options: ['will build', 'built', 'building', 'builded'],
      correctAnswer: 'will build',
      hint: '"Next Tuesday" is in the future — use "will + base verb"!',
      explanation: 'Future tense uses "will + base verb": will build.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Direct Speech, Clauses & Punctuation',
    storyIntro: 'Bring dialogue to life! Direct speech wraps a speaker\'s exact words inside quotation marks ("...") so readers hear characters talking right off the page.',
    explanation: 'In direct speech, put speech marks ("...") around the exact spoken words, start the spoken sentence with a Capital Letter, and place the comma, question mark, or full stop INSIDE the closing speech marks: Baraka said, "Let us test our experiment!"',
    keyConcepts: [
      'Use a comma before opening speech marks: Faith asked, "Where is the compass?"',
      'Always capitalise the first word inside spoken direct speech.'
    ],
    workedExample: {
      scenario: 'Punctuate: baraka asked can we visit the museum',
      steps: ['Capitalise Baraka + add comma + wrap exact question in speech marks with "?":', 'Baraka asked, "Can we visit the museum?"'],
      solution: 'Baraka asked, "Can we visit the museum?"'
    },
    interactiveActivity: {
      type: 'word-builder',
      mode: 'sentence',
      title: 'Baraka\'s Direct Speech Studio!',
      instruction: 'Arrange the tiles to construct a correctly punctuated direct-speech sentence!',
      targetWord: 'Baraka said, "Science is exciting!"',
      tiles: ['"Science', 'Baraka', 'exciting!"', 'said,', 'is'],
      hint: 'Put the speaker first (Baraka said,), then open quotes ("Science) and close with (exciting!")!'
    },
    knowledgeCheck: {
      question: 'Which sentence punctuates DIRECT SPEECH correctly?',
      options: ['Teacher Njeri asked, "Have you finished your diagram?"', 'Teacher Njeri asked "have you finished your diagram"?', '"Teacher Njeri asked," Have you finished your diagram?', 'Teacher Njeri asked, Have you finished your diagram?'],
      correctAnswer: 'Teacher Njeri asked, "Have you finished your diagram?"',
      hint: 'Check the comma before quotes, capital "H", and question mark inside closing quotes!',
      explanation: 'Proper direct speech uses a reporting comma, opening quotes, capital first letter, and closing punctuation inside the speech marks.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Writing Narrative & Descriptive Stories',
    storyIntro: 'Every unforgettable story takes readers on a journey: a vivid Setting & Characters, an exciting Rising Problem, a thrilling Climax, and a satisfying Resolution!',
    explanation: 'Narrative writing tells an engaging story with a clear plot arc (Beginning -> Problem -> Climax -> Resolution) enriched with sensory details (what characters see, hear, smell, and feel).',
    keyConcepts: [
      'Show, don\'t just tell! Instead of "It was hot", write "Heat shimmered above the dusty red track."',
      'Every strong narrative has: Beginning, Rising Action/Problem, Climax, and Resolution.'
    ],
    workedExample: {
      scenario: 'Which sentence uses richer descriptive imagery?',
      steps: ['"Golden sunlight sparkled across the ripples of Lake Naivasha" paints a vivid picture compared to "The lake looked nice."'],
      solution: '"Golden sunlight sparkled across the ripples of Lake Naivasha."'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Build Baraka\'s Story Plot Arc!',
      instruction: 'Arrange the four stages of a thrilling narrative story in proper sequence!',
      correctOrder: [
        '1. Beginning: Introduce characters and a vivid Kenyan setting',
        '2. Rising Action: A sudden challenge or mystery appears',
        '3. Climax: The most exciting turning point where characters act bravely',
        '4. Resolution: The problem is solved and characters reflect on what they learned'
      ],
      hint: 'Introduce the world first, build the problem, hit the thrilling climax, then resolve cleanly!'
    },
    knowledgeCheck: {
      question: 'What is the "Climax" of a narrative story?',
      options: ['The most exciting turning point of the story', 'The title at the top of the page', 'The list of page numbers', 'The name of the author'],
      correctAnswer: 'The most exciting turning point of the story',
      hint: 'Think of the peak of a mountain where tension reaches its highest point!',
      explanation: 'The climax is the peak turning point where the main challenge is faced directly.'
    }
  },

  // ===========================================================================
  // GRADE 5 — KISWAHILI (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 5',
    exactTitle: 'Nyakati (-li-, -na-, -ta-)',
    storyIntro: 'Baraka anasafiri kwa mashine ya wakati ya Kiswahili! Kiambishi "-li-" kinaonyesha wakati uliopita, "-na-" wakati uliopo, na "-ta-" wakati ujao!',
    explanation: 'Katika vitenzi vya Kiswahili, kiambishi cha wakati hukaa kati ya kiambishi cha nafsi na mzizi wa kitenzi: a-li-soma (jana / uliopita), a-na-soma (sasa / uliopo), a-ta-soma (kesho / ujao).',
    keyConcepts: [
      '-li- = Wakati Uliopita (Jana alisoma).',
      '-na- = Wakati Uliopo (Sasa anasoma).',
      '-ta- = Wakati Ujao (Kesho atasoma).'
    ],
    workedExample: {
      scenario: 'Badilisha "Baraka anacheza mpira" kwenda wakati ujao.',
      steps: ['Badilisha "-na-" kuwa "-ta-".', 'Baraka atacheza mpira!'],
      solution: 'Baraka atacheza mpira.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Mashine ya Wakati ya Baraka (-li-, -na-, -ta-)!',
      instruction: 'Panga kila kitenzi katika Wakati Uliopita (-li-), Uliopo (-na-), au Ujao (-ta-)!',
      buckets: [
        { id: 'past', label: 'Uliopita (-li-)' },
        { id: 'pres', label: 'Uliopo (-na-)' },
        { id: 'fut', label: 'Ujao (-ta-)' }
      ],
      items: [
        { id: 'p1', label: 'walipanda (jana)', bucket: 'past' },
        { id: 'p2', label: 'aliandika (juzi)', bucket: 'past' },
        { id: 'n1', label: 'wanapanda (sasa)', bucket: 'pres' },
        { id: 'n2', label: 'anaandika (hivi sasa)', bucket: 'pres' },
        { id: 'f1', label: 'watapanda (kesho)', bucket: 'fut' },
        { id: 'f2', label: 'ataandika (wiki ijayo)', bucket: 'fut' }
      ],
      hint: 'Tazama kiambishi cha kati: -li- (zamani), -na- (sasa), -ta- (kesho)!'
    },
    knowledgeCheck: {
      question: 'Kitenzi "tutatembelea" kipo katika wakati gani?',
      options: ['Wakati ujao (-ta-)', 'Wakati uliopita (-li-)', 'Wakati uliopo (-na-)', 'Wakati timilifu (-me-)'],
      correctAnswer: 'Wakati ujao (-ta-)',
      hint: 'Angalia silabi ya pili: tu-TA-tembelea!',
      explanation: 'Kiambishi "-ta-" kinaonyesha tukio litakalofanyika katika wakati ujao.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Ngeli ya KI-VI na Upatanisho wa Kisarufi',
    storyIntro: 'Kiatu changu kimepotea -> Viatu vyangu vimepotea! Ngeli ya KI-VI inajumuisha pia nomino zinazoanza na "ch-" (umoja) na "vy-" (wingi) kama chakula -> vyakula!',
    explanation: 'Nomino za ngeli ya KI-VI huanza na ki-/ch- katika umoja na vi-/vy- katika wingi. Vivumishi na vitenzi hupatana kikamilifu: "Chakula kitamu kimeiva" -> "Vyakula vitamu vimeiva".',
    keyConcepts: [
      'ki-/ch- (umoja): kiti kizuri, chakula kitamu, choo kisafi.',
      'vi-/vy- (wingi): viti vizuri, vyakula vitamu, vyoo visafi.'
    ],
    workedExample: {
      scenario: 'Andika wingi wa: "Chombo changu kimejaa maji."',
      steps: ['Chombo -> Vyombo; changu -> vyangu; kimejaa -> vimejaa!'],
      solution: 'Vyombo vyangu vimejaa maji.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Upatanisho wa Ngeli ya KI-VI!',
      instruction: 'Oanisha sentensi ya umoja upande wa kushoto na wingi wake sahihi upande wa kulia!',
      pairs: [
        { left: 'Chakula kitamu kimeiva', right: 'Vyakula vitamu vimeiva' },
        { left: 'Kiatu changu ni kipya', right: 'Viatu vyangu ni vipya' },
        { left: 'Chumba hiki ni kisafi', right: 'Vyumba hivi ni visafi' },
        { left: 'Kitabu chako kimepatikana', right: 'Vitabu vyako vimepatikana' }
      ],
      hint: 'Badilisha ki-/ch- kuwa vi-/vy- kwenye nomino, kivumishi na kitenzi!'
    },
    knowledgeCheck: {
      question: 'Chagua sentensi yenye upatanisho sahihi wa ngeli ya KI-VI katika wingi:',
      options: ['Vyombo vyetu vimeoshwa vizuri.', 'Vyombo zetu zimeoshwa vizuri.', 'Chombo vyetu vimeoshwa vizuri.', 'Vyombo letu limeoshwa vizuri.'],
      correctAnswer: 'Vyombo vyetu vimeoshwa vizuri.',
      hint: 'Wingi wa KI-VI hutumia vy- na vi- katika maneno yote!',
      explanation: 'Vyombo -> vyetu -> vimeoshwa ni upatanisho kamili wa ngeli ya KI-VI.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Ufahamu wa Kifungu na Msamiati',
    storyIntro: 'Soma kifungu cha Baraka kuhusu nishati safi ya jua (Sola) nchini Kenya, kisha ujibu swali la ufahamu na msamiati!',
    explanation: 'Katika Darasa la 5, ufahamu huhitaji kuelewa hoja kuu, uhusiano wa chanzo na matokeo, na maana ya msamiati wa kisayansi na kijamii kama "nishati mbadala" (renewable energy).',
    keyConcepts: [
      'Nishati ya jua (sola) ni safi, haichafui hewa, na haikwishi.',
      'Tambua msamiati mpya kwa kusoma sentensi nzima inayouzunguka.'
    ],
    workedExample: {
      scenario: 'Kwa nini nishati ya jua huitwa "nishati safi"?',
      steps: ['Haitoi moshi wala kuchafua mazingira!'],
      solution: 'Kwa sababu haitoi moshi unaochafua hewa.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Ufahamu: Nguvu za Jua Shuleni Kwetu',
      instruction: 'Soma kifungu cha Baraka kisha ujibu swali la msamiati na ufahamu!',
      story: 'Shule ya Msingi ya Mwangaza ilifunga paneli za nishati ya jua juu ya paa la maktaba. Tangu wakati huo, wanafunzi husoma tarakilishi zao hata umeme wa kawaida unapokatika, na bili ya umeme imepungua kwa zaidi ya nusu. Mwalimu wa Sayansi alisema nishati ya jua ni rafiki wa mazingira kwa sababu haitoi moshi wowote.',
      question: 'Kwa nini Mwalimu wa Sayansi alisema nishati ya jua ni "rafiki wa mazingira"?',
      options: ['Kwa sababu haitoi moshi unaochafua hewa', 'Kwa sababu inatumia makaa mengi', 'Kwa sababu hufanya maktaba iwe na giza', 'Kwa sababu huongeza bili ya umeme'],
      correctAnswer: 'Kwa sababu haitoi moshi unaochafua hewa',
      hint: 'Angalia sentensi ya mwisho ya kifungu!'
    },
    knowledgeCheck: {
      question: 'Neno "tarakilishi" katika kifungu lina maana gani?',
      options: ['Kompyuta (Computer)', 'Baiskeli', 'Kalamu ya risasi', 'Sanduku la mbao'],
      correctAnswer: 'Kompyuta (Computer)',
      hint: 'Kifaa cha kidijitali kinachotumika maktabani na darasani kwa umeme!',
      explanation: '"Tarakilishi" ni neno sanifu la Kiswahili lenye maana ya kompyuta.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Insha za Simulizi na Methali',
    storyIntro: 'Simulizi yenye kuvutia humfanya msomaji ahisi kana kwamba alikuwepo kwenye tukio! Baraka anatumia tamathali, mtiririko bora na methali kama "Asiyefunzwa na mamaye hufunzwa na ulimwengu".',
    explanation: 'Insha ya simulizi husimulia kisa halisi au cha kubuni kwa kutumia wakati uliopita (-li-), lugha ya kuvutia, tashbihi (kama simba), na methali inayoshikilia maadili ya kisa.',
    keyConcepts: [
      'Tumia wakati uliopita (-li-) kwa uthabiti unapohadithia kisa kilichopita.',
      'Tashbihi (mfano: "aliogelea kama samaki") na methali huongeza ladha ya insha!'
    ],
    workedExample: {
      scenario: 'Kamilisha tashbihi: "Kiprop alikimbia kasi kama ___"',
      steps: ['Mnyama anayekimbia kasi sana porini ni duma (cheetah) au swala!'],
      solution: 'Kasi kama duma / umeme.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Mapambo ya Lugha katika Insha (Methali & Tashbihi)!',
      instruction: 'Oanisha kila methali au tashbihi na maana yake bora kwa insha ya Darasa la 5!',
      pairs: [
        { left: 'Kasi kama umeme', right: 'Haraka sana (Tashbihi)' },
        { left: 'Mcheza kwao hutuzwa', right: 'Anayejituma huheshimiwa na kupata tuzo' },
        { left: 'Mvumilivu hula mbivu', right: 'Subira na uvumilivu huleta mafanikio mema' },
        { left: 'Kidole kimoja hakivunji chawa', right: 'Ushirikiano ni muhimu kufanikisha kazi kubwa' }
      ],
      hint: 'Tafuta maana ya kimaadili nyuma ya kila methali!'
    },
    knowledgeCheck: {
      question: 'Methali "Kidole kimoja hakivunji chawa" inafaa zaidi kwa insha inayohusu mada gani?',
      options: ['Umuhimu wa ushirikiano na kufanya kazi pamoja', 'Kukaa peke yako bila marafiki', 'Kusahau vifaa vya shule', 'Kuogopa maswali'],
      correctAnswer: 'Umuhimu wa ushirikiano na kufanya kazi pamoja',
      hint: 'Vidole vingi vikishirikiana huweza kazi ambayo kidole kimoja hakiwezi!',
      explanation: 'Methali hii inasisitiza nguvu ya ushirikiano katika jamii.'
    }
  },

  // ===========================================================================
  // GRADE 5 — SCIENCE AND TECHNOLOGY (5 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 5',
    exactTitle: 'Photosynthesis & Green Leaves',
    storyIntro: 'Every green leaf on Earth is a solar-powered food factory! Join Baraka to see how plants combine Sunlight, Water, and Carbon Dioxide using Chlorophyll to make food and Oxygen!',
    explanation: 'Photosynthesis is the process by which green plants make their own food (glucose/starch) inside leaves. They need three inputs: Sunlight (trapped by green chlorophyll), Water (from roots), and Carbon Dioxide (from air) — and release vital Oxygen!',
    keyConcepts: [
      'Inputs: Sunlight + Water + Carbon Dioxide (with Chlorophyll).',
      'Outputs: Plant Food (Glucose/Starch) + Oxygen gas!'
    ],
    workedExample: {
      scenario: 'What gives leaves their green colour and absorbs sunlight energy?',
      steps: ['The green pigment inside plant leaves is called Chlorophyll!'],
      solution: 'Chlorophyll.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Baraka\'s Photosynthesis Factory Sorter!',
      instruction: 'Sort each item into "What the Leaf Takes IN" or "What the Leaf Produces OUT"!',
      buckets: [
        { id: 'in', label: 'Taken IN by Plant' },
        { id: 'out', label: 'Produced OUT by Plant' }
      ],
      items: [
        { id: 'sun', label: 'Sunlight Energy', bucket: 'in' },
        { id: 'h2o', label: 'Water from Roots', bucket: 'in' },
        { id: 'co2', label: 'Carbon Dioxide Gas', bucket: 'in' },
        { id: 'o2', label: 'Fresh Oxygen Gas', bucket: 'out' },
        { id: 'food', label: 'Plant Food (Glucose / Starch)', bucket: 'out' }
      ],
      hint: 'Plants take in sunlight, water, and carbon dioxide to produce food and oxygen!'
    },
    knowledgeCheck: {
      question: 'Which gas do green plants RELEASE into the atmosphere during photosynthesis?',
      options: ['Oxygen', 'Smoke', 'Nitrogen only', 'Cooking gas'],
      correctAnswer: 'Oxygen',
      hint: 'It is the exact life-giving gas humans and animals breathe in!',
      explanation: 'Green plants release oxygen during photosynthesis, keeping Earth\'s air breathable.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Human Breathing System',
    storyIntro: 'Take a deep breath in with Baraka! Air enters your nose, gets warmed and filtered, glides down your windpipe (trachea), and fills your spongy lungs with oxygen.',
    explanation: 'The human breathing (respiratory) system moves oxygen into the blood and removes carbon dioxide. Air flows: Nose (warms & traps dust with tiny hairs/mucus) -> Trachea (windpipe) -> Bronchi -> Lungs (tiny air sacs exchange gases), powered by the Diaphragm muscle below.',
    keyConcepts: [
      'Path of air inhaled: Nose -> Trachea (Windpipe) -> Bronchi -> Lungs.',
      'Diaphragm flattens/moves down when inhaling and domes up when exhaling.'
    ],
    workedExample: {
      scenario: 'Why is breathing through the nose healthier than breathing through the mouth?',
      steps: ['Nose hairs and mucus filter dust and warm the air before it reaches the lungs!'],
      solution: 'The nose filters dust, warms, and moistens incoming air.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Trace a Breath of Fresh Air!',
      instruction: 'Put the four parts of the breathing pathway in exact order as you breathe IN!',
      correctOrder: [
        '1. Nose (filters dust and warms incoming air)',
        '2. Trachea / Windpipe (carries air down the throat)',
        '3. Bronchi (two branches leading into left and right lungs)',
        '4. Lungs (pass oxygen into the bloodstream)'
      ],
      hint: 'Air enters the Nose first, goes down the Trachea, splits into Bronchi, and fills the Lungs!'
    },
    knowledgeCheck: {
      question: 'Which dome-shaped sheet of muscle below the lungs moves up and down to help you breathe?',
      options: ['Diaphragm', 'Oesophagus', 'Stomach', 'Femur'],
      correctAnswer: 'Diaphragm',
      hint: 'It sits right beneath your ribcage and acts like a pump for your lungs!',
      explanation: 'The diaphragm contracts downward when you inhale and relaxes upward when you exhale.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'States of Matter & The Water Cycle',
    storyIntro: 'Join Baraka\'s Weather Expedition! Put the four stages of the Water Cycle in their natural scientific order.',
    explanation: 'The sun heats water in lakes and oceans causing evaporation (liquid to vapour). Rising vapour cools into clouds (condensation), falls back as rain (precipitation), and collects in rivers and lakes (collection).',
    keyConcepts: [
      'Evaporation: liquid heated to invisible water vapour.',
      'Condensation: cooling vapour forms cloud droplets; Precipitation: rain/hail falls back down.'
    ],
    workedExample: {
      scenario: 'Which stage turns water vapour back into tiny cloud droplets high in the cool sky?',
      steps: ['Warm vapour rises into cold upper air and cools into liquid droplets -> Condensation!'],
      solution: 'Condensation.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Build the Water Cycle Sequence!',
      instruction: 'Order the four stages of the water cycle starting from sunlight heating Lake Victoria.',
      correctOrder: [
        'Evaporation (Sun heats water)',
        'Condensation (Clouds form)',
        'Precipitation (Rain falls)',
        'Collection (Rivers & lakes fill)'
      ],
      hint: 'Sun heats water first (Evaporation), then clouds form (Condensation), then rain falls (Precipitation), then rivers fill (Collection)!'
    },
    knowledgeCheck: {
      question: 'What provides the heat energy that drives Evaporation in the Water Cycle?',
      options: ['The Sun', 'The Moon', 'Tree leaves', 'Cold rocks'],
      correctAnswer: 'The Sun',
      hint: 'What warms lakes, rivers, and wet laundry hanging outside?',
      explanation: 'Heat energy from the Sun warms surface water so it evaporates into water vapour.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Heat Conductors & Insulators',
    storyIntro: 'Why is a cooking sufuria made of shiny aluminium metal while its handle is wrapped in wood or thick plastic? Baraka\'s Heat Lab reveals Conductors vs. Insulators!',
    explanation: 'Good Heat Conductors (metals like aluminium, copper, iron) let heat travel quickly through them for fast cooking. Poor Conductors / Insulators (wood, plastic, rubber, wool) slow down heat transfer so handles stay safe to touch!',
    keyConcepts: [
      'Conductors (heat flows fast): aluminium, copper, steel, iron.',
      'Insulators (block heat flow): wood, plastic, rubber, woollen sweaters.'
    ],
    workedExample: {
      scenario: 'Why do cooks stir hot ugali with a wooden mwiko instead of a solid metal rod?',
      steps: ['Wood is a heat insulator, so heat from the pot does not burn the cook\'s hand!'],
      solution: 'Wood is a poor conductor (insulator) of heat.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Baraka\'s Heat Conductor vs. Insulator Lab!',
      instruction: 'Sort each everyday material into Good Heat Conductors or Heat Insulators!',
      buckets: [
        { id: 'cond', label: 'Heat Conductors (Metals)' },
        { id: 'ins', label: 'Heat Insulators (Safe Handles)' }
      ],
      items: [
        { id: 'alu', label: 'Aluminium Sufuria', bucket: 'cond' },
        { id: 'cop', label: 'Copper Wire', bucket: 'cond' },
        { id: 'iron', label: 'Iron Nail', bucket: 'cond' },
        { id: 'wood', label: 'Wooden Mwiko Spoon', bucket: 'ins' },
        { id: 'plas', label: 'Plastic Kettle Handle', bucket: 'ins' },
        { id: 'wool', label: 'Thick Wool Blanket', bucket: 'ins' }
      ],
      hint: 'Metals conduct heat rapidly; wood, plastic, and wool trap/block heat!'
    },
    knowledgeCheck: {
      question: 'Why are thermos flasks lined with insulating layers and a vacuum gap?',
      options: ['To keep hot tea hot and cold water cold by stopping heat flow', 'To let heat escape in one minute', 'To conduct electricity into tea', 'To make the flask heavier'],
      correctAnswer: 'To keep hot tea hot and cold water cold by stopping heat flow',
      hint: 'Insulation prevents heat from escaping out or entering in!',
      explanation: 'Insulators and vacuum walls dramatically slow down heat loss or gain.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Simple Machines & Computational Logic',
    storyIntro: 'Lifting a heavy sack with a pulley or pushing a wheelbarrow up a ramp makes hard work feel effortless! Simple machines multiply effort — and in coding, IF-THEN logic makes smart decisions.',
    explanation: 'Simple machines (levers, pulleys, inclined planes/ramps, wheels & axles) make work easier by changing force direction or reducing effort. In computational thinking, IF-THEN rules let programs decide what action to take based on a condition.',
    keyConcepts: [
      'Lever (seesaw, crowbar, wheelbarrow), Pulley (flagpole rope), Inclined Plane (wheelchair ramp).',
      'IF-THEN logic: IF soil is dry -> THEN turn on drip irrigation!'
    ],
    workedExample: {
      scenario: 'Which simple machine raises the Kenyan flag smoothly to the top of the school flagpole?',
      steps: ['A grooved wheel with a rope running over it at the top -> a Pulley!'],
      solution: 'A pulley.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Simple Machines & Smart Logic Match!',
      instruction: 'Match each everyday tool on the left with the simple machine or logic rule it uses on the right!',
      pairs: [
        { left: 'School Flagpole Rope & Grooved Wheel', right: 'Pulley' },
        { left: 'Wheelchair Access Ramp', right: 'Inclined Plane' },
        { left: 'Crowbar or Playground Seesaw', right: 'Lever' },
        { left: 'IF rain sensor = WET, THEN close roof', right: 'Conditional Logic (IF-THEN)' }
      ],
      hint: 'Rope + grooved wheel = Pulley; sloped path = Inclined Plane; bar on pivot = Lever!'
    },
    knowledgeCheck: {
      question: 'How does an inclined plane (ramp) make loading a heavy drum onto a lorry easier?',
      options: ['It lets you push with less force over a longer gentle slope', 'It deletes the weight of the drum completely', 'It turns the drum into a liquid', 'It pulls the lorry backwards'],
      correctAnswer: 'It lets you push with less force over a longer gentle slope',
      hint: 'Pushing up a smooth ramp needs far less effort than lifting straight vertically!',
      explanation: 'An inclined plane reduces the required pushing force by spreading the lift over a gentler distance.'
    }
  },

  // ===========================================================================
  // GRADE 5 — AGRICULTURE AND NUTRITION (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 5',
    exactTitle: 'Mulching & Soil Erosion Control',
    storyIntro: 'Heavy highland rains can wash precious dark topsoil right off a sloping farm! Baraka shows how dry grass mulching, cover crops, and terraces keep fertile soil locked safely in place.',
    explanation: 'Soil erosion is the washing or blowing away of fertile topsoil by rain or wind. Farmers control erosion by mulching (covering bare soil with dry grass to break raindrop impact and hold moisture), building terraces on steep slopes, and planting cover crops like sweet potatoes.',
    keyConcepts: [
      'Mulching keeps soil moist, suppresses weeds, and later rots into organic manure!',
      'Terraces slow down fast rainwater rushing down steep hillsides.'
    ],
    workedExample: {
      scenario: 'Why should farmers on a steep hillside plough ACROSS the slope (contour farming) instead of straight up and down?',
      steps: ['Ploughing across the slope builds ridges that slow rainwater so soil is not washed downhill!'],
      solution: 'Ridges across the slope trap rainwater and stop gully erosion.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Baraka\'s Soil Protection Toolkit!',
      instruction: 'Match each farming practice on the left with how it protects fertile soil on the right!',
      pairs: [
        { left: 'Dry Grass Mulching', right: 'Shields soil from hot sun and raindrops while keeping moisture' },
        { left: 'Hillside Terracing', right: 'Steps cut into steep slopes to slow rushing rainwater' },
        { left: 'Cover Crops (Sweet Potatoes)', right: 'Spreading leaves & roots hold topsoil tightly together' },
        { left: 'Windbreak Trees', right: 'Rows of trees blocking strong winds from blowing dry soil away' }
      ],
      hint: 'Connect mulching, terraces, spreading cover crops, and windbreaks to their exact roles!'
    },
    knowledgeCheck: {
      question: 'Which extra benefit does dry organic mulch give a garden besides stopping soil erosion?',
      options: ['It reduces water evaporation and slowly decays into rich humus', 'It turns soil into metal', 'It blocks plant roots from drinking rain', 'It increases weeds rapidly'],
      correctAnswer: 'It reduces water evaporation and slowly decays into rich humus',
      hint: 'Mulch acts like a cool protective blanket over the soil!',
      explanation: 'Organic mulch conserves soil moisture, cools roots, suppresses weeds, and decomposes into fertile humus.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Water Conservation in Farming',
    storyIntro: 'In Kenya\'s drier counties, smart farmers grow lush tomatoes using HALF the water by delivering slow drops straight to the plant roots with Drip Irrigation!',
    explanation: 'Drip irrigation uses tiny holes along pipes or recycled plastic bottles buried near stems to drip water directly onto plant roots with minimal evaporation. Sunken seedbeds and shading nets also save precious farm water.',
    keyConcepts: [
      'Drip irrigation delivers water drop-by-drop right to the roots — minimal waste!',
      'Water crops early morning or late evening when the sun is cool so less water evaporates.'
    ],
    workedExample: {
      scenario: 'When is the BEST time of day to water vegetable beds so water does not evaporate quickly?',
      steps: ['Midday sun evaporates water rapidly -> Early morning or late afternoon is best!'],
      solution: 'Early morning or late afternoon.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Smart Farm Water Conservation Sorter!',
      instruction: 'Sort each farming method into "Conserves Farm Water" or "Loses Water Fast"!',
      buckets: [
        { id: 'save', label: 'Conserves Farm Water' },
        { id: 'lose', label: 'Loses Water Fast' }
      ],
      items: [
        { id: 'drip', label: 'Bottle or Pipe Drip Irrigation', bucket: 'save' },
        { id: 'sunk', label: 'Sunken Seedbeds with Mulch', bucket: 'save' },
        { id: 'morn', label: 'Watering Early in the Morning', bucket: 'save' },
        { id: 'noon', label: 'Spraying Overhead at Hot Midday', bucket: 'lose' },
        { id: 'bare', label: 'Leaving Dry Soil Bare and Cracked', bucket: 'lose' }
      ],
      hint: 'Direct root delivery, mulching, and cool-hour watering save huge amounts of water!'
    },
    knowledgeCheck: {
      question: 'Why is DRIP IRRIGATION more water-efficient than flooding an entire garden bed?',
      options: ['It sends water slowly directly to the plant roots with very little evaporation', 'It sprays water high into hot dry wind', 'It uses salty seawater', 'It washes topsoil away'],
      correctAnswer: 'It sends water slowly directly to the plant roots with very little evaporation',
      hint: 'Only the roots drink water — watering bare paths wastes drops!',
      explanation: 'Drip irrigation targets plant roots directly, reducing evaporation and runoff dramatically.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Sun-Drying & Preserving Local Foods',
    storyIntro: 'When mangoes, omena fish, and cowpea leaves (kunde) are abundant after harvest, Kenyan families preserve them safely by clean sun-drying so nothing goes to waste!',
    explanation: 'Food spoils mainly because moisture allows bacteria and moulds to grow. Sun-drying removes moisture naturally on clean raised racks, while refrigeration, smoking, and airtight storage extend shelf life without waste.',
    keyConcepts: [
      'Removing moisture (sun-drying) stops spoilage germs from multiplying.',
      'Always dry food on clean raised meshes covered from dust and flies — never directly on dirty ground!'
    ],
    workedExample: {
      scenario: 'Why do families dry sliced mangoes or traditional greens on raised clean racks?',
      steps: ['Air circulates cleanly while keeping dust, chickens, and insects off the food!'],
      solution: 'To dry food hygienically away from ground dirt and pests.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Baraka\'s Hygienic Sun-Drying Guide!',
      instruction: 'Order the four clean steps for sun-drying local vegetables (like kunde or managu)!',
      correctOrder: [
        '1. Wash fresh leaves thoroughly in clean running water',
        '2. Blanch briefly and drain excess water cleanly',
        '3. Spread evenly on a clean raised drying rack under sunshine',
        '4. Pack completely dry leaves into clean airtight containers'
      ],
      hint: 'Wash first, blanch/drain, dry on a clean raised rack, then pack airtight!'
    },
    knowledgeCheck: {
      question: 'How does sun-drying preserve foods like omena, maize, and traditional vegetables?',
      options: ['By removing moisture that germs and mould need to grow', 'By adding extra dirty water', 'By freezing them into ice cubes', 'By painting them'],
      correctAnswer: 'By removing moisture that germs and mould need to grow',
      hint: 'Microbes need water to survive and spoil food!',
      explanation: 'Drying removes moisture so bacteria and moulds cannot grow, keeping food safe for months.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Planning Balanced Family Meals',
    storyIntro: 'Chef Baraka is planning a wholesome, affordable dinner for his whole family — balancing nutrition, locally available foods, and different family members\' needs!',
    explanation: 'Good meal planning includes Carbohydrates (energy), Proteins (growth/repair), Vitamins & Minerals (protection), plus clean water — while using affordable seasonal Kenyan foods like githeri, greens, fruits, and milk.',
    keyConcepts: [
      'Growing children and active workers need plenty of energy and body-building foods.',
      'Seasonal local Kenyan produce is fresher, more nutritious, and budget-friendly!'
    ],
    workedExample: {
      scenario: 'How can a family make a simple plate of githeri (maize + beans) into a complete balanced meal?',
      steps: ['Maize = Energy; Beans = Body-Building -> Add sautéed sukuma wiki & ripe pawpaw for Protective vitamins!'],
      solution: 'Add cooked dark leafy greens and fresh fruit.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Chef Baraka\'s Meal Upgrade Matcher!',
      instruction: 'Match each incomplete meal on the left with the missing Kenyan food group that completes it on the right!',
      pairs: [
        { left: 'Ugali + Fried Sukuma Wiki (missing protein)', right: 'Add stewed beans or grilled tilapia' },
        { left: 'Boiled Eggs + Grilled Chicken (missing energy & veg)', right: 'Add chapati and fresh kachumbari' },
        { left: 'Githeri — Maize & Beans (missing protective vitamins)', right: 'Add steamed spinach and ripe mango' },
        { left: 'Plain Rice + Boiled Potatoes (missing protein & veg)', right: 'Add green grams (ndengu) and carrots' }
      ],
      hint: 'Check which of the 3 groups (Energy, Body-Building, Protective) is missing from each plate!'
    },
    knowledgeCheck: {
      question: 'Why is choosing seasonal local foods smart when planning family meals?',
      options: ['They are fresher, richer in nutrients and more affordable', 'They contain zero vitamins', 'They take five days to cook', 'They cannot be washed'],
      correctAnswer: 'They are fresher, richer in nutrients and more affordable',
      hint: 'In-season Kenyan harvest produce is abundant, fresh, and cost-effective!',
      explanation: 'Local in-season produce delivers peak freshness and nutrition at a family-friendly cost.'
    }
  },

  // ===========================================================================
  // GRADE 5 — SOCIAL STUDIES (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 5',
    exactTitle: 'Mount Kenya, Lake Victoria & The Rift Valley',
    storyIntro: 'Fly across Kenya with Baraka! Discover Africa\'s second-highest peak (Mount Kenya), Africa\'s largest freshwater lake (Lake Victoria), and the dramatic Great Rift Valley!',
    explanation: 'Kenya\'s major geographic landmarks shape its climate and economy: Mount Kenya (5,199 m, central Kenya, major water tower), Lake Victoria (largest lake in Africa, shared by Kenya, Uganda & Tanzania), the Great Rift Valley (home to Lakes Nakuru, Naivasha, Turkana & geothermal power at Olkaria), and River Tana (Kenya\'s longest river).',
    keyConcepts: [
      'Mount Kenya (5,199 m) = highest mountain in Kenya (second in Africa after Kilimanjaro).',
      'Lake Victoria = Africa\'s largest freshwater lake; River Tana = Kenya\'s longest river.'
    ],
    workedExample: {
      scenario: 'Which major Kenyan valley contains Lakes Turkana, Baringo, Nakuru, and Naivasha?',
      steps: ['That famous chain of lakes runs straight along the Great Rift Valley!'],
      solution: 'The Great Rift Valley.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Kenya\'s Iconic Landmarks Explorer!',
      instruction: 'Match each famous Kenyan landmark on the left with its key geographical fact on the right!',
      pairs: [
        { left: 'Mount Kenya (5,199 m)', right: 'Highest mountain in Kenya & key highland water tower' },
        { left: 'Lake Victoria', right: 'Africa\'s largest freshwater lake & rich fishery' },
        { left: 'Great Rift Valley', right: 'Dramatic valley with flamingo lakes & Olkaria geothermal power' },
        { left: 'River Tana', right: 'Kenya\'s longest river powering major hydroelectric dams' }
      ],
      hint: 'Connect mountain, giant freshwater lake, volcanic valley, and longest river!'
    },
    knowledgeCheck: {
      question: 'Which river is the LONGEST river in Kenya and generates major hydroelectric power?',
      options: ['River Tana', 'River Mara', 'River Yala', 'River Ewaso Nyiro'],
      correctAnswer: 'River Tana',
      hint: 'Flows from Mount Kenya highlands all the way to the Indian Ocean!',
      explanation: 'River Tana is Kenya\'s longest river and powers the Seven Forks hydroelectric dams.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Weather Instruments & Measuring Rain',
    storyIntro: 'Welcome to Baraka\'s School Weather Station! Meteorologists measure exact rainfall, temperature, wind speed, and wind direction using special instruments.',
    explanation: 'Every weather element has a dedicated instrument: Rain Gauge measures rainfall (in millimetres, mm), Thermometer measures air temperature (in °C), Wind Vane shows wind direction, and Anemometer measures wind speed!',
    keyConcepts: [
      'Rain Gauge -> rainfall (mm); Thermometer -> temperature (°C).',
      'Wind Vane -> wind direction; Anemometer -> wind speed.'
    ],
    workedExample: {
      scenario: 'Why is a rain gauge placed in an open field away from tall trees and buildings?',
      steps: ['Trees and roofs block or drip extra water and spoil the accurate rainfall measurement!'],
      solution: 'So trees and roofs do not block or add dripping water to the reading.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Baraka\'s Weather Station Instrument Match!',
      instruction: 'Match each weather instrument on the left with exactly what it measures on the right!',
      pairs: [
        { left: 'Rain Gauge', right: 'Measures amount of rainfall (mm)' },
        { left: 'Thermometer', right: 'Measures air temperature (°C)' },
        { left: 'Wind Vane', right: 'Shows wind direction (N, E, S, W)' },
        { left: 'Anemometer', right: 'Measures wind speed (spinning cups)' }
      ],
      hint: 'Rain Gauge = rain; Thermo = heat; Vane = direction arrow; Anemometer = spinning speed cups!'
    },
    knowledgeCheck: {
      question: 'Which weather instrument measures how HOT or COLD the air is?',
      options: ['Thermometer', 'Rain gauge', 'Wind vane', 'Anemometer'],
      correctAnswer: 'Thermometer',
      hint: '"Thermo-" comes from the word for heat!',
      explanation: 'A thermometer measures air temperature in degrees Celsius (°C).'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Language Groups in Kenya (Bantu, Nilotes, Cushites)',
    storyIntro: 'Kenya\'s cultural tapestry is woven from three major African language families — Bantu, Nilotic, and Cushitic communities — plus Asian, Arab, and European heritage communities living together in unity!',
    explanation: 'Kenya\'s indigenous communities belong to three main language groups: Bantu (e.g. Kikuyu, Luhya, Kamba, Kisii, Meru, Mijikenda), Nilotes (e.g. Luo, Kalenjin, Maasai, Turkana, Samburu), and Cushites (e.g. Somali, Borana, Rendille, Gabra).',
    keyConcepts: [
      'Bantu: largest language group in Kenya (Central, Western, Eastern & Coastal regions).',
      'Nilotes: River-Lake (Luo), Highland (Kalenjin), and Plain Nilotes (Maasai, Turkana).',
      'Cushites: mainly Northern & North-Eastern Kenya (Somali, Borana, Rendille).'
    ],
    workedExample: {
      scenario: 'Which language group do the Maasai and Luo belong to?',
      steps: ['Both are Nilotic communities (Plain Nilotes and River-Lake Nilotes)!'],
      solution: 'Nilotes.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Kenya\'s Three Major Language Groups!',
      instruction: 'Sort each Kenyan community into Bantu, Nilotes, or Cushites!',
      buckets: [
        { id: 'bantu', label: 'Bantu' },
        { id: 'nilote', label: 'Nilotes' },
        { id: 'cushite', label: 'Cushites' }
      ],
      items: [
        { id: 'kik', label: 'Agikuyu & Abaluhya', bucket: 'bantu' },
        { id: 'kam', label: 'Akamba & Mijikenda', bucket: 'bantu' },
        { id: 'luo', label: 'Luo & Kalenjin', bucket: 'nilote' },
        { id: 'maa', label: 'Maasai & Turkana', bucket: 'nilote' },
        { id: 'som', label: 'Somali & Borana', bucket: 'cushite' },
        { id: 'ren', label: 'Rendille & Gabra', bucket: 'cushite' }
      ],
      hint: 'Bantu (Central/West/Coast), Nilotes (Rift/Lake), Cushites (Northern Kenya)!'
    },
    knowledgeCheck: {
      question: 'Which statement best reflects Kenya\'s national motto regarding our many diverse communities?',
      options: ['Diversity is our strength when we live in unity, peace and mutual respect', 'Only one community matters', 'Different communities should never cooperate', 'Languages should never be appreciated'],
      correctAnswer: 'Diversity is our strength when we live in unity, peace and mutual respect',
      hint: 'Harambee — pulling together in unity!',
      explanation: 'Kenya thrives when all communities celebrate cultural diversity in peace, respect, and national unity.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'National Symbols & Kenya\'s 2010 Constitution',
    storyIntro: 'When Kenyans sing "Ee Mungu Nguvu Yetu" and raise the flag, we celebrate our unity! Kenya\'s 2010 Constitution is our supreme law protecting every citizen\'s rights and establishing 3 arms of government.',
    explanation: 'Kenya\'s National Symbols include the National Flag, National Anthem, Coat of Arms (showing Harambee, two lions, shield & spears), and Public Seal. The 2010 Constitution divides government into three balanced arms: Legislature (Parliament makes laws), Executive (implements laws), and Judiciary (courts interpret laws fairly).',
    keyConcepts: [
      'National Motto on the Coat of Arms: HARAMBEE ("Let us all pull together").',
      '3 Arms of Government: Legislature (makes laws), Executive (carries out laws), Judiciary (courts).'
    ],
    workedExample: {
      scenario: 'Which arm of Kenya\'s government interprets laws and settles disputes in court?',
      steps: ['Judges and courts belong to the Judiciary!'],
      solution: 'The Judiciary.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Kenya\'s Constitution & Symbols Explorer!',
      instruction: 'Match each national institution or symbol on the left with its exact role on the right!',
      pairs: [
        { left: 'Legislature (Parliament)', right: 'Debates and makes national laws' },
        { left: 'Executive (President & Cabinet)', right: 'Implements laws and runs public services' },
        { left: 'Judiciary (Courts & Judges)', right: 'Interprets laws and administers justice fairly' },
        { left: 'Coat of Arms Motto: Harambee', right: 'Means "Let us all pull together" in unity' }
      ],
      hint: 'Legislature = makes laws; Executive = executes/runs services; Judiciary = judges & courts!'
    },
    knowledgeCheck: {
      question: 'What is the meaning of Kenya\'s national motto "Harambee" inscribed on the Coat of Arms?',
      options: ['Let us all pull together', 'Work alone always', 'Never share ideas', 'Stop building communities'],
      correctAnswer: 'Let us all pull together',
      hint: 'It celebrates unity, teamwork, and mutual community effort!',
      explanation: '"Harambee" means pulling together in unity to build the nation.'
    }
  },

  // ===========================================================================
  // GRADE 5 — CREATIVE ARTS (2 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 5',
    exactTitle: 'Seed Mosaic & Textured Collage',
    storyIntro: 'Baraka is designing a dazzling Kenyan savannah mosaic using natural dry beans, yellow maize kernels, green grams, and lentils arranged tightly side by side!',
    explanation: 'A Mosaic arranges small uniform pieces (seeds, pebbles, tiles, or cut squares) close together with tiny neat spaces (interstices) to form an image, whereas a Collage layers varied overlapping textures and materials.',
    keyConcepts: [
      'Mosaic = small pieces placed side by side (no heavy overlapping) with tiny even gaps.',
      'Sort dry seeds by colour (red beans, yellow maize, green ndengu, white rice) before gluing!'
    ],
    workedExample: {
      scenario: 'How is a mosaic different from a layered collage?',
      steps: ['Mosaic pieces sit neatly side by side without overlapping; collage often overlaps varied fabrics and papers!'],
      solution: 'Mosaics place small pieces side by side with tiny neat gaps.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Craft Baraka\'s Natural Seed Mosaic!',
      instruction: 'Put the four art steps for designing a crisp Grade 5 seed mosaic in order!',
      correctOrder: [
        '1. Sketch a bold simple outline (like Mount Kenya or a giraffe) on stiff cardboard',
        '2. Sort dry beans, maize and green grams into colour trays',
        '3. Apply glue one small section at a time and place seeds side by side',
        '4. Let dry flat completely so every seed stays locked firmly in place'
      ],
      hint: 'Sketch first, sort seed colours, glue section by section, then dry completely flat!'
    },
    knowledgeCheck: {
      question: 'Why should you spread glue on ONLY one small section at a time when making a seed mosaic?',
      options: ['So the glue stays tacky and does not dry out before you place the seeds', 'So the seeds float away', 'So the cardboard bends in half', 'So you hide your pencil sketch'],
      correctAnswer: 'So the glue stays tacky and does not dry out before you place the seeds',
      hint: 'If you glue the entire board at once, half of it dries before your fingers get there!',
      explanation: 'Working in small sections keeps glue fresh so every seed sticks cleanly.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Instrument Families & Rhythmic Melody',
    storyIntro: 'From booming drums to soaring flutes and plucked strings, every musical instrument around Kenya and the world belongs to an Instrument Family based on how it vibrates to produce sound!',
    explanation: 'Instruments group into families by how sound vibrates: Percussion (hit or shaken — drums, kayamba, marimba), Wind / Aerophones (blown air — chivoti, recorder, trumpet), and Strings / Chordophones (plucked or bowed strings — nyatiti, orutu, guitar).',
    keyConcepts: [
      'Sound is produced by vibration!',
      'Strings vibrate cords; Wind vibrates air columns; Percussion vibrates stretched skins or solid bodies.'
    ],
    workedExample: {
      scenario: 'Which instrument family does a recorder (descant flute) belong to?',
      steps: ['You blow air into a recorder to vibrate the air column -> Wind family!'],
      solution: 'Wind instrument (Aerophone).'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Baraka\'s Musical Instrument Family Sorter!',
      instruction: 'Sort each instrument into Strings, Wind, or Percussion!',
      buckets: [
        { id: 'str', label: 'Strings (Pluck / Bow)' },
        { id: 'wind', label: 'Wind (Blow Air)' },
        { id: 'perc', label: 'Percussion (Hit / Shake)' }
      ],
      items: [
        { id: 'nya', label: 'Nyatiti Lyre', bucket: 'str' },
        { id: 'oru', label: 'Orutu Fiddle', bucket: 'str' },
        { id: 'chi', label: 'Chivoti Bamboo Flute', bucket: 'wind' },
        { id: 'rec', label: 'Descant Recorder', bucket: 'wind' },
        { id: 'isu', label: 'Isukuti Drum', bucket: 'perc' },
        { id: 'kay', label: 'Kayamba Reed Shaker', bucket: 'perc' }
      ],
      hint: 'Ask how each instrument makes sound: pluck/bow = Strings, blow = Wind, hit/shake = Percussion!'
    },
    knowledgeCheck: {
      question: 'What physical action creates sound inside ALL musical instruments?',
      options: ['Vibration', 'Freezing', 'Melting', 'Shadows'],
      correctAnswer: 'Vibration',
      hint: 'Watch a plucked guitar or nyatiti string move rapidly back and forth!',
      explanation: 'All musical sound is created by rapid vibrations travelling through air to our ears.'
    }
  },

  // ===========================================================================
  // GRADE 5 — RELIGIOUS EDUCATION (2 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 5',
    exactTitle: 'Honest Leadership & Service',
    storyIntro: 'When Baraka was elected Grade 5 Class Prefect, he didn\'t boss anyone around — he listened fairly, helped younger pupils, and led by honest example!',
    explanation: 'True servant leadership uses authority to serve others fairly, listen humbly, reject favouritism or dishonesty, and set an uplifting example at school and in the nation.',
    keyConcepts: [
      'A good leader serves others rather than seeking unfair advantage.',
      'Fairness, humility, and honesty earn genuine respect.'
    ],
    workedExample: {
      scenario: 'As class library monitor, your best friend asks you to hide their overdue fine. What does honest leadership require?',
      steps: ['Fair leaders apply the same rules kindly and honestly to everyone!'],
      solution: 'Apply the library rules fairly and kindly to all classmates equally.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Qualities of an Honest Servant Leader!',
      instruction: 'Sort each leadership action into "Honest Servant Leadership" or "Unfair / Poor Leadership"!',
      buckets: [
        { id: 'good', label: 'Honest Servant Leadership' },
        { id: 'poor', label: 'Unfair / Poor Leadership' }
      ],
      items: [
        { id: 'fair', label: 'Treating every classmate fairly without favouritism', bucket: 'good' },
        { id: 'listen', label: 'Listening calmly to everyone\'s ideas', bucket: 'good' },
        { id: 'ex', label: 'Arriving early and leading by good example', bucket: 'good' },
        { id: 'bribe', label: 'Giving special favours to friends who break rules', bucket: 'poor' },
        { id: 'boss', label: 'Shouting at younger pupils and refusing to help', bucket: 'poor' }
      ],
      hint: 'Servant leaders are fair, humble, honest, and lead by positive example!'
    },
    knowledgeCheck: {
      question: 'Which trait best defines "Servant Leadership" in school and community life?',
      options: ['Using your role honestly to help and uplift everyone fairly', 'Ignoring rules yourself while punishing others', 'Only helping your closest friends', 'Refusing to listen to feedback'],
      correctAnswer: 'Using your role honestly to help and uplift everyone fairly',
      hint: 'Think of leadership as service to the community!',
      explanation: 'Servant leaders lead with honesty, fairness, humility, and care for everyone.'
    }
  },
  {
    grade: 'Grade 5',
    exactTitle: 'Caring for Creation & Environment',
    storyIntro: 'We borrow Earth\'s forests, rivers, and wildlife from future generations! Baraka leads his Grade 5 Environmental Stewardship Club in protecting rivers, planting indigenous trees, and reducing waste.',
    explanation: 'Environmental stewardship is our moral duty to protect creation — conserving water and energy, reducing/reusing/recycling waste (the 3 Rs), protecting wildlife, and planting indigenous trees.',
    keyConcepts: [
      'The 3 Rs of Stewardship: Reduce waste, Reuse containers, Recycle materials.',
      'Protecting rivers and forests keeps communities healthy across Africa.'
    ],
    workedExample: {
      scenario: 'Give one practical example of REUSING at home or school.',
      steps: ['Turning an empty plastic jerrycan into a veranda drip-irrigation container gives it a second useful life!'],
      solution: 'Reusing clean containers for gardening or storage instead of throwing them away.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Baraka\'s 3 Rs Environmental Stewardship Match!',
      instruction: 'Match each stewardship principle on the left with its real-life example on the right!',
      pairs: [
        { left: 'Reduce', right: 'Carrying a reusable cloth bag instead of single-use wrappers' },
        { left: 'Reuse', right: 'Turning clean plastic bottles into veranda plant pots' },
        { left: 'Recycle', right: 'Sorting glass, metal and paper into collection bins to make new items' },
        { left: 'Reforestation', right: 'Planting indigenous tree seedlings along riverbanks' }
      ],
      hint: 'Reduce = use less; Reuse = use again; Recycle = process into new material!'
    },
    knowledgeCheck: {
      question: 'What are the "3 Rs" of caring responsibly for our environment?',
      options: ['Reduce, Reuse and Recycle', 'Run, Rest and Read', 'Rain, Rocks and Rivers', 'Red, Rose and Ruby'],
      correctAnswer: 'Reduce, Reuse and Recycle',
      hint: 'Three R-words that dramatically cut down waste and pollution!',
      explanation: 'Reduce, Reuse, and Recycle help protect land, rivers, and wildlife for generations.'
    }
  }
];

module.exports = { G5_ADVENTURES };

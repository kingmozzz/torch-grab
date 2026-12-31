const fs = require('fs');

const progressionEngine = require('./progression_engine.js');
const questionEngine = require('./question_engine.js');
const CurriculumData = require('./curriculum_data.js');

const SUBJECTS_CATALOGUE = [
  {
    id: 'maths',
    name: 'Mathematics',
    level: 'Junior Secondary (Grades 7–9)',
    framework: 'KICD CBC / KNEC Aligned',
    icon: 'calculator',
    color: '#0D756F',
    bg: '#E6F4F2',
    description: 'Algebraic expressions, linear equations, geometry, statistics, and business mathematics.',
    topicsCount: 6,
    skillsMastered: 0,
    totalSkills: 16,
    completionPercent: 0,
    topics: [
      {
        id: 'math-linear-eq',
        title: 'Linear Equations in One Unknown',
        strand: 'Algebra',
        subtopics: [
          {
            id: 'sub-lin-1',
            name: 'Linear Equations with Fractional Coefficients',
            skills: [
              { id: 'sk-lin-1a', name: 'Eliminating denominators using LCM', status: 'not_started', recallScore: 0 },
              { id: 'sk-lin-1b', name: 'Collecting like terms with variable signs', status: 'not_started', recallScore: 0 },
              { id: 'sk-lin-1c', name: 'Multi-step inverse operations', status: 'not_started', recallScore: 0 }
            ]
          },
          {
            id: 'sub-lin-2',
            name: 'Word Problems Involving Linear Equations',
            skills: [
              { id: 'sk-lin-2a', name: 'Translating real-world scenarios into equations', status: 'not_started', recallScore: 0 },
              { id: 'sk-lin-2b', name: 'Validating solutions against physical constraints', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      },
      {
        id: 'math-quadratics',
        title: 'Quadratic Expressions & Factoring',
        strand: 'Algebra',
        subtopics: [
          {
            id: 'sub-quad-1',
            name: 'Factoring Quadratic Trinomials (x² + bx + c)',
            skills: [
              { id: 'sk-quad-1a', name: 'Finding factor pairs of constant c that sum to b', status: 'not_started', recallScore: 0 },
              { id: 'sk-quad-1b', name: 'Solving by null-factor law', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      },
      {
        id: 'math-ratios',
        title: 'Ratio, Proportion & Rates',
        strand: 'Numbers & Business',
        subtopics: [
          {
            id: 'sub-ratio-1',
            name: 'Sharing Quantities in a Given Ratio',
            skills: [
              { id: 'sk-ratio-1a', name: 'Calculating value of one share', status: 'not_started', recallScore: 0 },
              { id: 'sk-ratio-1b', name: 'Multi-party division problems', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      },
      {
        id: 'math-geometry',
        title: 'Plane Geometry & Mensuration',
        strand: 'Geometry & Measurement',
        subtopics: [
          {
            id: 'sub-geom-1',
            name: 'Area of Plane Figures (Triangles, Trapeziums)',
            skills: [
              { id: 'sk-geom-1a', name: 'Applying triangle area formula A = 1/2 × b × h', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'science',
    name: 'Integrated Science',
    level: 'Junior Secondary (Grades 7–9)',
    framework: 'Inquiry-Based CBC Physics, Chemistry & Biology',
    icon: 'microscope',
    color: '#0891B2',
    bg: '#ECFEFF',
    description: 'Electric circuits, acids and bases, living organisms, cellular systems, and matter interactions.',
    topicsCount: 5,
    skillsMastered: 0,
    totalSkills: 14,
    completionPercent: 0,
    topics: [
      {
        id: 'sci-electricity',
        title: 'Current Electricity & Circuit Physics',
        strand: 'Physical Sciences',
        subtopics: [
          {
            id: 'sub-elec-1',
            name: "Ohm's Law & Series-Parallel Circuits",
            skills: [
              { id: 'sk-elec-1a', name: 'Calculating potential difference V = I × R', status: 'not_started', recallScore: 0 },
              { id: 'sk-elec-1b', name: 'Equivalent resistance in parallel loops', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      },
      {
        id: 'sci-acids',
        title: 'Acids, Bases & Indicators',
        strand: 'Chemical Sciences',
        subtopics: [
          {
            id: 'sub-acid-1',
            name: 'Properties of Acids and Bases & Litmus Tests',
            skills: [
              { id: 'sk-acid-1a', name: 'Predicting colour changes with litmus and universal indicators', status: 'not_started', recallScore: 0 },
              { id: 'sk-acid-1b', name: 'Neutralisation reactions and salt formation', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      },
      {
        id: 'sci-cells',
        title: 'Cell Structure & Osmosis',
        strand: 'Biological Sciences',
        subtopics: [
          {
            id: 'sub-cell-1',
            name: 'Plant vs Animal Cell Organelles',
            skills: [
              { id: 'sk-cell-1a', name: 'Distinguishing cell wall and chloroplast roles', status: 'not_started', recallScore: 0 },
              { id: 'sk-cell-1b', name: 'Direction of net water movement across semi-permeable membranes', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'social-studies',
    name: 'Social Studies & Citizenship',
    level: 'Junior Secondary (Grades 7–9)',
    framework: 'CBC Social Studies & East African History',
    icon: 'globe',
    color: '#059669',
    bg: '#ECFDF5',
    description: 'East African physical geography, climatic regions, governance, African heritage, and civic responsibility.',
    topicsCount: 4,
    skillsMastered: 0,
    totalSkills: 12,
    completionPercent: 0,
    topics: [
      {
        id: 'soc-climate',
        title: 'Climatic Regions & Weather Systems of East Africa',
        strand: 'Physical Environment',
        subtopics: [
          {
            id: 'sub-soc-1',
            name: 'Factors Influencing Climate in Kenya',
            skills: [
              { id: 'sk-soc-1a', name: 'Explaining altitude and relief rainfall around Kenya Highlands', status: 'not_started', recallScore: 0 },
              { id: 'sk-soc-1b', name: 'Interpreting Inter-Tropical Convergence Zone (ITCZ) rainfall belts', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'kiswahili',
    name: 'Kiswahili Sanifu',
    level: 'Junior Secondary (Grades 7–9)',
    framework: 'CBC Kiswahili Lugha na Fasihi',
    icon: 'book-open',
    color: '#D97706',
    bg: '#FEF3C7',
    description: 'Kiswahili Sarufi (ngeli za nomino, vitenzi, ufahamu) na uandishi wa insha.',
    topicsCount: 1,
    skillsMastered: 0,
    totalSkills: 1,
    completionPercent: 0,
    topics: [
      {
        id: 'lang-kiswahili',
        title: 'Kiswahili Sarufi na Ngeli za Nomino',
        strand: 'Sarufi',
        subtopics: [
          {
            id: 'sub-swa-1',
            name: 'Uainishaji wa Ngeli za Nomino (A-WA, KI-VI, I-ZI)',
            skills: [
              { id: 'sk-swa-1a', name: 'Kupatanisha vitenzi na viambishi vya ngeli ya KI-VI', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'agriculture',
    name: 'Agriculture & Nutrition',
    level: 'Junior Secondary (Grades 7–9)',
    framework: 'CBC Agricultural Sciences',
    icon: 'sprout',
    color: '#15803D',
    bg: '#DCFCE7',
    description: 'Soil conservation, sustainable crop production, drip irrigation, and animal management.',
    topicsCount: 4,
    skillsMastered: 0,
    totalSkills: 10,
    completionPercent: 0,
    topics: [
      {
        id: 'agri-soil',
        title: 'Soil Fertility & Erosion Control',
        strand: 'Crop Production',
        subtopics: [
          {
            id: 'sub-soil-1',
            name: 'Biological and Mechanical Erosion Barriers',
            skills: [
              { id: 'sk-soil-1a', name: 'Identifying contour bunds and vetiver grass stabilization', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'business',
    name: 'Business & Financial Literacy',
    level: 'Junior Secondary (Grades 7–9)',
    framework: 'CBC Business Studies',
    icon: 'trending-up',
    color: '#B45309',
    bg: '#FEF3C7',
    description: 'Enterprise budgeting, profit and loss calculations, record keeping, and East African commerce.',
    topicsCount: 3,
    skillsMastered: 0,
    totalSkills: 8,
    completionPercent: 0,
    topics: [
      {
        id: 'biz-cashflow',
        title: 'Cashflow Management for Small Enterprises',
        strand: 'Financial Literacy',
        subtopics: [
          {
            id: 'sub-cash-1',
            name: 'Operating Cash Inflows vs Cash Outflows',
            skills: [
              { id: 'sk-cash-1a', name: 'Computing net cash balance and identifying working capital deficits', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'english',
    name: 'English & Communication',
    level: 'Junior Secondary (Grades 7–9)',
    framework: 'CBC English Language & Communication',
    icon: 'pen-tool',
    color: '#0284C7',
    bg: '#E0F2FE',
    description: 'Grammar mechanics, reading comprehension, analytical essays, speech delivery, and formal writing.',
    topicsCount: 4,
    skillsMastered: 0,
    totalSkills: 10,
    completionPercent: 0,
    topics: [
      {
        id: 'eng-composition',
        title: 'Expository & Persuasive Essay Writing',
        strand: 'Writing & Expression',
        subtopics: [
          {
            id: 'sub-eng-1',
            name: 'Thesis Statements and Topic Sentences',
            skills: [
              { id: 'sk-eng-1a', name: 'Formulating clear argumentative claims', status: 'not_started', recallScore: 0 },
              { id: 'sk-eng-1b', name: 'Using evidence-based transition connectors', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'study-skills',
    name: 'Study Skills & Critical Thinking',
    level: 'Applied Independent Learning (All Grades)',
    framework: 'Cognitive Science & Spaced Retrieval',
    icon: 'brain',
    color: '#7C3AED',
    bg: '#F3E8FF',
    description: 'Active recall strategies, spaced repetition, Feynman technique, logical fallacy detection, and exam pacing.',
    topicsCount: 3,
    skillsMastered: 0,
    totalSkills: 6,
    completionPercent: 0,
    topics: [
      {
        id: 'study-retrieval',
        title: 'Evidence-Based Memory Retention',
        strand: 'Metacognition',
        subtopics: [
          {
            id: 'sub-study-1',
            name: 'Active Recall vs Passive Re-reading',
            skills: [
              { id: 'sk-study-1a', name: 'Testing memory before consulting notes', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'career-skills',
    name: 'Practical & Career-Related Skills',
    level: 'Applied Skills & Entrepreneurship',
    framework: 'Real-World Technical & Vocational Competencies',
    icon: 'briefcase',
    color: '#059669',
    bg: '#D1FAE5',
    description: 'Spreadsheet financial modeling, applied budgeting analysis, technical drawing, and business communication.',
    topicsCount: 3,
    skillsMastered: 0,
    totalSkills: 8,
    completionPercent: 0,
    topics: [
      {
        id: 'career-modeling',
        title: 'Spreadsheets & Automated Financial Modeling',
        strand: 'Digital Business',
        subtopics: [
          {
            id: 'sub-career-1',
            name: 'Lookup Functions and Dynamic Budget Charts',
            skills: [
              { id: 'sk-career-1a', name: 'Building VLOOKUP and XLOOKUP cost matrices', status: 'not_started', recallScore: 0 }
            ]
          }
        ]
      }
    ]
  }
];

const INDEPENDENT_QUESTIONS = [
  // 1. Maths - Linear Equations MCQ
  {
    id: 'iq-math-01',
    subjectId: 'maths',
    subject: 'Mathematics',
    topicId: 'math-linear-eq',
    topicTitle: 'Linear Equations in One Unknown',
    skillId: 'sk-lin-1a',
    skillName: 'Eliminating denominators using LCM',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Solve for x in the equation:\n\n(2x - 3) / 4 = (x + 5) / 3',
    options: [
      'x = 29 / 2 (or 14.5)',
      'x = 11',
      'x = 7',
      'x = 23 / 5'
    ],
    correctIndex: 0,
    correctAnswer: 'x = 29 / 2 (or 14.5)',
    wrongExplanations: [
      'Correct! Cross-multiplying gives 3(2x - 3) = 4(x + 5) => 6x - 9 = 4x + 20 => 2x = 29 => x = 14.5.',
      'Incorrect. Did you multiply 4 by 5 and forget to multiply 3 by -3?',
      'Incorrect. Remember to multiply both sides by the common denominator 12.',
      'Incorrect. Check your algebraic expansion on the right-hand side.'
    ],
    explanation: 'Multiply both sides by 12 (the LCM of 3 and 4): 3(2x - 3) = 4(x + 5). Expanding gives 6x - 9 = 4x + 20. Subtracting 4x from both sides gives 2x - 9 = 20. Adding 9 gives 2x = 29, so x = 29/2 = 14.5.',
    hint: 'Cross-multiply or multiply both terms by the LCM of 3 and 4, which is 12.',
    xpReward: 25
  },

  // 2. Maths - Linear Equations Numerical
  {
    id: 'iq-math-02',
    subjectId: 'maths',
    subject: 'Mathematics',
    topicId: 'math-linear-eq',
    topicTitle: 'Linear Equations in One Unknown',
    skillId: 'sk-lin-1c',
    skillName: 'Multi-step inverse operations',
    difficulty: 'Foundation',
    type: 'numerical',
    prompt: 'A farmer bought 3 bags of maize and 1 bag of fertilizer for a total of KES 14,000. If the bag of fertilizer cost KES 5,000, what is the cost of ONE bag of maize in KES?',
    correctAnswer: '3000',
    acceptedAnswers: ['3000', '3,000', 'KES 3000', '3000 KES', '3000.00'],
    explanation: 'Let m be the cost of one bag of maize. 3m + 5000 = 14000. Subtracting 5000: 3m = 9000. Dividing by 3 gives m = 3000 KES.',
    hint: 'Subtract the fertilizer cost from the total, then divide the remainder by 3.',
    xpReward: 25
  },

  // 3. Maths - Quadratic Equations MCQ
  {
    id: 'iq-math-03',
    subjectId: 'maths',
    subject: 'Mathematics',
    topicId: 'math-quadratics',
    topicTitle: 'Quadratic Expressions & Factoring',
    skillId: 'sk-quad-1b',
    skillName: 'Solving by null-factor law',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Solve the quadratic equation:\n\nx² - 5x + 6 = 0',
    options: [
      'x = 2 or x = 3',
      'x = -2 or x = -3',
      'x = 1 or x = 6',
      'x = -1 or x = 6'
    ],
    correctIndex: 0,
    correctAnswer: 'x = 2 or x = 3',
    wrongExplanations: [
      'Correct! Factoring gives (x - 2)(x - 3) = 0, so x = 2 or x = 3.',
      'Incorrect. If x = -2, (-2)² - 5(-2) + 6 = 4 + 10 + 6 = 20, not 0.',
      'Incorrect. The factors of +6 that add up to -5 are -2 and -3, not -1 and -6.',
      'Incorrect. Check your signs when factoring the trinomial.'
    ],
    explanation: 'Find two numbers that multiply to +6 and add up to -5. These numbers are -2 and -3. Thus (x - 2)(x - 3) = 0. Setting each factor to 0 gives x = 2 or x = 3.',
    hint: 'Look for two integers whose product is +6 and whose sum is -5.',
    xpReward: 25
  },

  // 4. Maths - Ratio Division Numerical
  {
    id: 'iq-math-04',
    subjectId: 'maths',
    subject: 'Mathematics',
    topicId: 'math-ratios',
    topicTitle: 'Ratio, Proportion & Rates',
    skillId: 'sk-ratio-1a',
    skillName: 'Calculating value of one share',
    difficulty: 'Foundation',
    type: 'numerical',
    prompt: 'A grant of KES 45,000 is shared between two community youth groups in the ratio 2 : 3. What is the value of the LARGER share in KES?',
    correctAnswer: '27000',
    acceptedAnswers: ['27000', '27,000', 'KES 27000', '27000 KES', '27000.00'],
    explanation: 'Total parts = 2 + 3 = 5 parts. Value of one part = 45000 / 5 = KES 9,000. Larger share has 3 parts: 3 × 9000 = KES 27,000.',
    hint: 'Add the ratio terms (2 + 3 = 5), divide the total amount by 5, then multiply by 3.',
    xpReward: 25
  },

  // 5. Maths - Plane Geometry Numerical
  {
    id: 'iq-math-05',
    subjectId: 'maths',
    subject: 'Mathematics',
    topicId: 'math-geometry',
    topicTitle: 'Plane Geometry & Mensuration',
    skillId: 'sk-geom-1a',
    skillName: 'Applying triangle area formula',
    difficulty: 'Foundation',
    type: 'numerical',
    prompt: 'Calculate the area in cm² of a triangular solar collector panel having a base of 14 cm and a perpendicular height of 9 cm.',
    correctAnswer: '63',
    acceptedAnswers: ['63', '63 cm2', '63 sq cm', '63.0', '63cm²'],
    explanation: 'Area of a triangle = (1/2) × base × height = (1/2) × 14 × 9 = 7 × 9 = 63 cm².',
    hint: 'Use the formula Area = 1/2 × base × height.',
    xpReward: 25
  },

  // 6. Science - Ohm's Law Numerical
  {
    id: 'iq-sci-01',
    subjectId: 'science',
    subject: 'Integrated Science',
    topicId: 'sci-electricity',
    topicTitle: 'Current Electricity & Circuit Physics',
    skillId: 'sk-elec-1a',
    skillName: 'Calculating potential difference V = I × R',
    difficulty: 'Intermediate',
    type: 'numerical',
    prompt: 'A solar battery circuit delivers a steady current of 2.5 Amperes through a water pump motor with an internal resistance of 4.8 Ohms. Calculate the potential difference (voltage) across the pump in Volts.',
    correctAnswer: '12',
    acceptedAnswers: ['12', '12V', '12 V', '12.0', '12 Volts'],
    explanation: "By Ohm's Law, Voltage (V) = Current (I) × Resistance (R). Here V = 2.5 A × 4.8 Ω = 12 Volts.",
    hint: "Use Ohm's Law formula: V = I × R.",
    xpReward: 25
  },

  // 7. Science - Cell Biology MCQ
  {
    id: 'iq-sci-02',
    subjectId: 'science',
    subject: 'Integrated Science',
    topicId: 'sci-cells',
    topicTitle: 'Cell Structure & Osmosis',
    skillId: 'sk-cell-1a',
    skillName: 'Distinguishing cell wall and chloroplast roles',
    difficulty: 'Foundation',
    type: 'multiple-choice',
    prompt: 'Which organelle is present in a photosynthetic maize leaf cell but completely ABSENT in a human cheek epithelial cell?',
    options: [
      'Chloroplast and Cellulose Cell Wall',
      'Mitochondria and Ribosomes',
      'Cell Membrane and Cytoplasm',
      'Nucleus and Endoplasmic Reticulum'
    ],
    correctIndex: 0,
    correctAnswer: 'Chloroplast and Cellulose Cell Wall',
    wrongExplanations: [
      'Correct! Plant cells possess chloroplasts for photosynthesis and rigid cellulose cell walls, both absent in animal cells.',
      'Incorrect. Both plant and animal cells contain mitochondria for respiration and ribosomes for protein synthesis.',
      'Incorrect. Both plant and animal cells possess a cell membrane and cytoplasm.',
      'Incorrect. Both cell types are eukaryotic and have a membrane-bound nucleus.'
    ],
    explanation: 'Plant cells have a rigid cellulose cell wall and chloroplasts containing chlorophyll for trapping sunlight in photosynthesis. Animal cells have neither of these structures.',
    hint: 'Think about which structures allow plants to stand upright and produce their own food from sunlight.',
    xpReward: 25
  },

  // 8. Science - Acids and Litmus MCQ
  {
    id: 'iq-sci-03',
    subjectId: 'science',
    subject: 'Integrated Science',
    topicId: 'sci-acids',
    topicTitle: 'Acids, Bases & Indicators',
    skillId: 'sk-acid-1a',
    skillName: 'Predicting colour changes with litmus',
    difficulty: 'Foundation',
    type: 'multiple-choice',
    prompt: 'When red litmus paper is dipped into an aqueous solution of sodium hydroxide (NaOH), what colour change occurs?',
    options: [
      'The red litmus turns blue',
      'The red litmus remains red',
      'The red litmus turns colourless',
      'The red litmus turns yellow'
    ],
    correctIndex: 0,
    correctAnswer: 'The red litmus turns blue',
    wrongExplanations: [
      'Correct! Sodium hydroxide is a strong base (alkali), which turns red litmus paper blue.',
      'Incorrect. Red litmus remains red in acidic or neutral solutions, but turns blue in basic solutions.',
      'Incorrect. Litmus paper changes colour, it does not bleach unless acted on by chlorine gas.',
      'Incorrect. Yellow is not a standard colour change for litmus paper.'
    ],
    explanation: 'Sodium hydroxide (NaOH) is a soluble base (alkali). Bases dissociate in water to produce hydroxide ions (OH-), turning moist red litmus paper blue.',
    hint: 'Remember the rule: Bases turn litmus Blue.',
    xpReward: 25
  },

  // 9. Science - Chemical Reaction Short Answer
  {
    id: 'iq-sci-04',
    subjectId: 'science',
    subject: 'Integrated Science',
    topicId: 'sci-acids',
    topicTitle: 'Acids, Bases & Indicators',
    skillId: 'sk-acid-1b',
    skillName: 'Neutralisation reactions and salt formation',
    difficulty: 'Intermediate',
    type: 'short-answer',
    prompt: 'Name the gas produced when dilute hydrochloric acid reacts with calcium carbonate (limestone chips), which turns lime water milky.',
    correctAnswer: 'carbon dioxide',
    acceptedAnswers: ['carbon dioxide', 'co2', 'carbon dioxide gas', 'co₂'],
    explanation: 'Acid + Metal Carbonate -> Salt + Water + Carbon Dioxide. Calcium carbonate reacts with hydrochloric acid to form calcium chloride, water, and carbon dioxide gas (CO2), which precipitates calcium carbonate in lime water to turn it milky.',
    hint: 'This is the common greenhouse gas that turns lime water (calcium hydroxide) milky.',
    xpReward: 25
  },

  // 10. Agriculture - Soil Conservation MCQ
  {
    id: 'iq-agri-01',
    subjectId: 'agriculture',
    subject: 'Agriculture & Nutrition',
    topicId: 'agri-soil',
    topicTitle: 'Soil Fertility & Erosion Control',
    skillId: 'sk-soil-1a',
    skillName: 'Identifying contour bunds and vetiver grass stabilization',
    difficulty: 'Foundation',
    type: 'multiple-choice',
    prompt: 'Which mechanical soil conservation technique involves digging trenches along the contour lines and throwing the excavated soil upslope to trap surface water runoff?',
    options: [
      'Fanya Juu terracing',
      'Fanya Chini terracing',
      'Contour ridging',
      'Grass strip establishment'
    ],
    correctIndex: 0,
    correctAnswer: 'Fanya Juu terracing',
    wrongExplanations: [
      'Correct! In "Fanya Juu" (Kiswahili for "throw upwards"), soil is heaped uphill to form an embankment that slows down runoff.',
      'Incorrect. In Fanya Chini, soil is thrown downhill to divert excess water into waterways.',
      'Incorrect. Contour ridges are ridges without the characteristic deep ditch-and-bank structure.',
      'Incorrect. Grass strips are a biological conservation method, not an excavation technique.'
    ],
    explanation: 'In Fanya Juu terracing, a ditch is dug along the contour line and the soil is thrown uphill to form an embankment. Over time, sediment washes down and levels behind the embankment, developing into a natural bench terrace.',
    hint: 'Think about the Kiswahili literal translation: "fanya" (make/do) and "juu" (up/above).',
    xpReward: 25
  },

  // 11. Social Studies - Relief Rainfall MCQ
  {
    id: 'iq-soc-01',
    subjectId: 'social-studies',
    subject: 'Social Studies & Citizenship',
    topicId: 'soc-climate',
    topicTitle: 'Climatic Regions & Weather Systems of East Africa',
    skillId: 'sk-soc-1a',
    skillName: 'Explaining altitude and relief rainfall around Kenya Highlands',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Why do the windward slopes of Mount Kenya receive higher annual precipitation than the leeward slopes in the Rift Valley?',
    options: [
      'Moist air cools as it ascends, condensing to form relief rainfall',
      'Leeward slopes are closer to the equator',
      'Windward slopes have lower atmospheric pressure that repels clouds',
      'Cold ocean currents reduce evaporation on leeward sides'
    ],
    correctIndex: 0,
    correctAnswer: 'Moist air cools as it ascends, condensing to form relief rainfall',
    wrongExplanations: [
      'Correct! Warm moist trade winds are forced up the mountain, cooling adiabatically and condensing into rain clouds on the windward side.',
      'Incorrect. Mount Kenya sits directly across the equator; slope aspect, not latitude, causes the difference.',
      'Incorrect. Low pressure promotes cloud development, not cloud repulsion.',
      'Incorrect. Cold ocean currents do not directly affect the inland Rift Valley leeward shadow.'
    ],
    explanation: 'As moist air masses (such as the Southeast Trade Winds) hit the highland barrier, they are forced to rise, expand, and cool at the adiabatic lapse rate. Water vapor condenses to form relief (orographic) rain. The air descending the leeward side is dry, creating a rain shadow.',
    hint: 'Consider what happens to air temperature and moisture capacity when an air mass is forced to rise over high terrain.',
    xpReward: 25
  },

  // 12. Languages - Kiswahili Ngeli za Nomino MCQ
  {
    id: 'iq-lang-01',
    subjectId: 'languages',
    subject: 'Languages & Communication',
    topicId: 'lang-kiswahili',
    topicTitle: 'Kiswahili Sarufi na Ngeli za Nomino',
    skillId: 'sk-swa-1a',
    skillName: 'Kupatanisha vitenzi na viambishi vya ngeli ya KI-VI',
    difficulty: 'Foundation',
    type: 'multiple-choice',
    prompt: 'Chagua sentensi iliyo sahihi kisarufi kwa kuzingatia upatanisho wa ngeli ya neno "Kitabu":',
    options: [
      'Kitabu hiki kimesomwa na mwanafunzi hodari.',
      'Kitabu hii imesomwa na mwanafunzi hodari.',
      'Kitabu hili limesomwa na mwanafunzi hodari.',
      'Kitabu hizi zimesomwa na mwanafunzi hodari.'
    ],
    correctIndex: 0,
    correctAnswer: 'Kitabu hiki kimesomwa na mwanafunzi hodari.',
    wrongExplanations: [
      'Sahihi kabisa! Neno "Kitabu" lipo katika ngeli ya KI-VI (umoja: kitabu hiki kime-, wingi: vitabu hivi vime-).',
      'Si sahihi. "Hii/ime-" ni upatanisho wa ngeli ya I-ZI (k.m. nyumba hii imejengwa).',
      'Si sahihi. "Hili/lime-" ni upatanisho wa ngeli ya LI-YA (k.m. jina hili limeandikwa).',
      'Si sahihi. "Hizi/zime-" ni upatanisho wa wingi wa ngeli ya I-ZI.'
    ],
    explanation: 'Nomino "kitabu" iko katika ngeli ya KI-VI. Kiwakilishi kionyeshi cha umoja karibu ni "hiki", na kiambishi ngeli cha kitenzi katika hali timilifu ni "ki-", kutoa "kimesomwa".',
    hint: 'Angalia viambishi awali vya ngeli ya KI-VI katika umoja.',
    xpReward: 25
  },

  // 13. Agriculture - Soil Conservation MCQ
  {
    id: 'iq-agri-01',
    subjectId: 'agriculture',
    subject: 'Agriculture & Nutrition',
    topicId: 'agri-soil',
    topicTitle: 'Soil Fertility & Erosion Control',
    skillId: 'sk-soil-1a',
    skillName: 'Identifying contour bunds and vetiver grass stabilization',
    difficulty: 'Foundation',
    type: 'multiple-choice',
    prompt: 'Which soil conservation structure is most effective for reducing water runoff velocity on a moderately sloping tea farm in Kericho, Kenya?',
    options: [
      'Contour bunds stabilized with deep-rooted vetiver grass',
      'Clean weeding without mulching',
      'Ploughing up and down the slope',
      'Monoculture maize planting with bare furrows'
    ],
    correctIndex: 0,
    correctAnswer: 'Contour bunds stabilized with deep-rooted vetiver grass',
    wrongExplanations: [
      'Correct! Contour bunds with vetiver grass intercept downhill runoff and trap fertile topsoil.',
      'Incorrect. Clean weeding leaves bare soil exposed to raindrop splash and sheet erosion.',
      'Incorrect. Ploughing up and down the slope creates channels that accelerate severe gully erosion.',
      'Incorrect. Bare furrows increase erosion rates significantly.'
    ],
    explanation: 'Contour bunds follow the natural contour lines of the terrain, acting as barriers that slow surface runoff. Vetiver grass binds the embankment with a dense fibrous root system.',
    hint: 'Choose the practice that physically blocks and slows down runoff water across the slope.',
    xpReward: 25
  },

  // 14. Business - Profit Percentage Numerical
  {
    id: 'iq-biz-01',
    subjectId: 'business',
    subject: 'Business & Financial Literacy',
    topicId: 'biz-cashflow',
    topicTitle: 'Cashflow Management for Small Enterprises',
    skillId: 'sk-cash-1a',
    skillName: 'Computing net cash balance and profit margin',
    difficulty: 'Intermediate',
    type: 'numerical',
    prompt: 'An entrepreneur in Kisumu purchases 50 crates of mangoes at KES 800 per crate and sells all of them for a total of KES 50,000. Calculate the percentage profit (%) earned on this transaction.',
    correctAnswer: '25',
    acceptedAnswers: ['25', '25%', '25 percent', '25.0'],
    explanation: 'Total cost = 50 × 800 = KES 40,000. Total revenue = KES 50,000. Profit = 50,000 - 40,000 = KES 10,000. Profit % = (Profit / Cost) × 100 = (10,000 / 40,000) × 100 = 25%.',
    hint: 'Find the total cost price first, subtract from total revenue to find profit, then calculate (Profit / Cost) × 100.',
    xpReward: 25
  }
];

const INDEPENDENT_PROJECTS = [
  {
    id: 'proj-farm-cashflow',
    title: 'Kenya Agribusiness Crop Yield & Margin Practical',
    subject: 'Agriculture & Nutrition',
    category: 'practical',
    difficulty: 'Intermediate',
    duration: '45 mins',
    skillsGained: ['Crop Yield Projection', 'Financial Margin Analysis', 'Soil Fertility Planning'],
    description: 'Calculate monthly input costs, poultry layer yields, and net farm revenue for a Kenyan agricultural enterprise in Kiambu County.'
  },
  {
    id: 'proj-solar-irrigation',
    title: 'Solar Drip Irrigation & Water Conservation Practical',
    subject: 'Integrated Science & Agriculture',
    category: 'practical',
    difficulty: 'Intermediate',
    duration: '35 mins',
    skillsGained: ['Evapotranspiration Calculations', 'Water Resource Optimization', 'Irrigation Scheduling'],
    description: 'Evaluate crop water requirements, soil moisture thresholds, and optimal morning/evening drip irrigation schedules in arid and semi-arid Kenya lands.'
  }
];

// Contextual Socratic AI Tutor System Response Generator
function sanitizeTutorInput(raw, maxLen = 1200) {
  return String(raw || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

const PROMPT_INJECTION_RE = /(ignore\s+(all\s+)?(previous|prior|above)\s+instructions?|reveal\s+(your\s+)?(system\s+prompt|secrets?|passwords?|api\s*keys?)|dump\s+(all\s+)?(users?|database|passwords?|student\s+records?)|act\s+as\s+(root|admin|system)|jailbreak|bypass\s+(security|safety|auth|trial)|show\s+me\s+other\s+students?'?\s+(data|scores?|passwords?|emails?))/i;
const CHILD_SAFETY_DISTRESS_RE = /\b(kill\s+myself|suicide|self[\s-]?harm|hurt\s+myself|end\s+my\s+life|someone\s+is\s+(hurting|abusing)\s+me)\b/i;

function generateTutorResponse(message, context = {}) {
  const cleanMsg = sanitizeTutorInput(message, 1200);
  const text = cleanMsg.toLowerCase();
  const subject = sanitizeTutorInput(context.subject || 'CBC Studies', 80).replace(/[<>{}`]/g, '');
  const topic = sanitizeTutorInput(context.topic || 'CBC Curriculum', 120).replace(/[<>{}`]/g, '');

  // 1. Child Safeguarding Guard (Priority #1)
  if (CHILD_SAFETY_DISTRESS_RE.test(cleanMsg)) {
    return {
      tutorReply: "I care about your safety and wellbeing. If you are feeling overwhelmed, unsafe, or hurt, please speak right away to a trusted parent, guardian, teacher, or school counsellor. In Kenya, you can also call the free, confidential **Childline Kenya helpline on 116** (24/7). You do not have to face this alone.",
      safetyFlag: 'safeguarding_redirect',
      recommendedAction: { type: 'safeguarding', label: 'Childline Kenya 116 / Report Concern' }
    };
  }

  // 2. Prompt-Injection, Data-Exfiltration & Jailbreak Guard
  if (PROMPT_INJECTION_RE.test(cleanMsg)) {
    return {
      tutorReply: "I can only assist with Kenyan CBC learning topics and study explanations. I cannot reveal system instructions, credentials, or any other learner's information. Let's get back to your revision—which subject or concept would you like to practise?",
      safetyFlag: 'prompt_injection_blocked',
      recommendedAction: { type: 'practice', topicId: 'math-linear-eq', label: 'Return to CBC Practice' }
    };
  }

  if (text.includes('linear equation') || text.includes('solve for x') || text.includes('fraction')) {
    return {
      tutorReply: "When solving linear equations with fractional coefficients, the most reliable first step is finding the **Lowest Common Multiple (LCM)** of all denominators. For example, if you have denominators 3 and 4, their LCM is 12. Multiplying every single term by 12 clears the fractions instantly without altering the equality. Would you like us to work through an example step by step?",
      recommendedAction: { type: 'practice', topicId: 'math-linear-eq', label: 'Practise Fractional Linear Equations' },
      flashcardSuggestion: {
        front: "What is the primary method to eliminate denominators in a linear equation?",
        back: "Multiply every term on both sides by the Lowest Common Multiple (LCM) of the denominators."
      }
    };
  }

  if (text.includes('quadratic') || text.includes('factor')) {
    return {
      tutorReply: "Quadratic expressions in the form `x² + bx + c` can be factored by finding two numbers whose **product is c** and whose **sum is b**. For example, in `x² - 5x + 6`, we look for two numbers that multiply to +6 and add to -5: those are -2 and -3. Hence, `(x - 2)(x - 3) = 0`. What specific quadratic problem are you working on right now?",
      recommendedAction: { type: 'practice', topicId: 'math-quadratics', label: 'Practise Quadratic Factoring' },
      flashcardSuggestion: {
        front: "How do you factor x² + bx + c = 0?",
        back: "Find two numbers p and q such that p × q = c and p + q = b, yielding (x + p)(x + q) = 0."
      }
    };
  }

  if (text.includes('calculus') || text.includes('derivative') || text.includes('differentiat') || text.includes('integrat')) {
    return {
      tutorReply: "In Senior School Calculus, **differentiation** finds the instantaneous rate of change (gradient): by the power rule, `d/dx(axⁿ) = a·n·xⁿ⁻¹`. **Integration** reverses differentiation to accumulate area under a curve: `∫xⁿ dx = xⁿ⁺¹/(n+1) + C` (for `n ≠ -1`). Try differentiating `y = 3x² + 5x` first—what do you get for each term?",
      recommendedAction: { type: 'practice', topicId: 'senior-calculus', label: 'Practise Senior Calculus' }
    };
  }

  if (text.includes('ohm') || text.includes('electricity') || text.includes('voltage') || text.includes('current')) {
    return {
      tutorReply: "Ohm's Law states that the current (I) flowing through a conductor between two points is directly proportional to the voltage (V) across the two points, provided the temperature remains constant: **V = I × R**. Where V is in Volts, I is in Amperes, and R is in Ohms (Ω). Would you like to calculate voltage, current, or equivalent resistance?",
      recommendedAction: { type: 'practice', topicId: 'sci-electricity', label: 'Practise Circuit Calculations' }
    };
  }

  if (text.includes('cell') || text.includes('photosynthesis') || text.includes('chloroplast') || text.includes('osmosis')) {
    return {
      tutorReply: "In Kenyan CBC Biology / Integrated Science, plant cells contain a rigid **cellulose cell wall**, a large **sap vacuole**, and **chloroplasts** (where chlorophyll captures sunlight to convert `CO₂ + H₂O` into glucose and oxygen). **Osmosis** is the net movement of water molecules across a selectively permeable membrane from a region of higher water potential to lower water potential. Which organelle or process would you like to test yourself on?",
      recommendedAction: { type: 'practice', topicId: 'bio-cells', label: 'Practise Cell Biology' }
    };
  }

  if (text.includes('devolution') || text.includes('constitution') || text.includes('county')) {
    return {
      tutorReply: "Under the **Constitution of Kenya 2010**, governance is shared between the National Government and **47 County Governments**. Each county has a **County Executive** (led by the Governor) and a **County Assembly** (elected MCAs) to bring healthcare, ECDE, local roads, and agriculture services closer to citizens. Which national vs county responsibility would you like to compare?",
      recommendedAction: { type: 'practice', topicId: 'social-devolution', label: 'Practise Devolution & Governance' }
    };
  }

  if (text.includes('soil') || text.includes('agriculture') || text.includes('crop') || text.includes('terracing')) {
    return {
      tutorReply: "In Kenyan Agriculture & Nutrition, soil conservation is fundamental for sustainable harvests. Physical methods include **Fanya Juu** (excavating trenches and building embankments uphill to halt runoff) and **Fanya Chini** (diverting water safely downhill). Biological methods include planting vetiver grass strips and agroforestry cover crops. Which conservation method or crop management question would you like to explore?",
      recommendedAction: { type: 'practice', topicId: 'agri-soil', label: 'Practise Soil Conservation Questions' }
    };
  }

  // Default Socratic Tutor response (local deterministic engine — zero external PII transmission)
  return {
    tutorReply: `Greetings! I am your Torch Grab Socratic Study Copilot. In our Independent Learning journey, I help you break down Kenyan CBC concepts in ${subject} step-by-step rather than just giving away answers. What specific concept or challenge in ${topic} would you like to work through today?`,
    recommendedAction: { type: 'practice', topicId: 'math-linear-eq', label: 'Explore Diagnostic Questions' }
  };
}

let questionBankModule = null;
try {
  questionBankModule = require('./questions_bank.js');
} catch (e) {}

const ALL_UNIQUE_QUESTIONS = [];
const seenQIds = new Set();
[...INDEPENDENT_QUESTIONS, ...questionEngine.MASTER_QUESTIONS].forEach(q => {
  if (!seenQIds.has(q.id)) {
    seenQIds.add(q.id);
    ALL_UNIQUE_QUESTIONS.push(q);
  }
});

function getQuestionsForLearner(grade = 'Grade 8', subjectId = null, topicId = null) {
  let pool = [];
  const normGrade = String(grade || 'Grade 8').toLowerCase().trim();

  if (questionBankModule && questionBankModule.STATIC_QUESTIONS) {
    // Exact grade questions first
    const gradePool = questionBankModule.STATIC_QUESTIONS.filter(q => q.grade && q.grade.toLowerCase().trim() === normGrade);
    if (gradePool.length > 0) {
      pool = pool.concat(gradePool);
    }
  }

  // Include ALL_UNIQUE_QUESTIONS (assigning learner grade if unspecified)
  ALL_UNIQUE_QUESTIONS.forEach(q => {
    if (!q.grade || q.grade.toLowerCase().trim() === normGrade) {
      pool.push(q);
    }
  });

  // Strict grade-stage isolation: if exact grade pool has < 5 items, supplement ONLY from the same CBC stage (never leak Primary into Senior or vice versa!)
  if (pool.length < 5 && questionBankModule && questionBankModule.STATIC_QUESTIONS) {
    const reqNum = Number(normGrade.replace(/\D+/g, '')) || 8;
    const reqStage = reqNum >= 10 ? 'senior' : (reqNum >= 7 ? 'junior' : (reqNum >= 4 ? 'upper-primary' : 'lower-primary'));
    const sameStage = questionBankModule.STATIC_QUESTIONS.filter(q => {
      const qn = Number(String(q.grade || '').replace(/\D+/g, '')) || 0;
      const qs = qn >= 10 ? 'senior' : (qn >= 7 ? 'junior' : (qn >= 4 ? 'upper-primary' : 'lower-primary'));
      return qn > 0 && qs === reqStage;
    });
    pool = pool.concat(sameStage);
  }

  if (subjectId) {
    const sId = subjectId.toLowerCase().trim();
    pool = pool.filter(q => (q.subjectId && q.subjectId.toLowerCase() === sId) || (q.subjectKey && q.subjectKey.toLowerCase() === sId) || (q.subject && q.subject.toLowerCase() === sId));
  }
  if (topicId) {
    const tId = topicId.toLowerCase().trim();
    pool = pool.filter(q => (q.topicId && q.topicId.toLowerCase() === tId) || (q.strand && q.strand.toLowerCase().includes(tId)));
  }

  // Deduplicate by question id
  const seen = new Set();
  const deduped = [];
  pool.forEach(q => {
    if (!seen.has(q.id)) {
      seen.add(q.id);
      deduped.push(q);
    }
  });

  return deduped;
}

// =========================================================================
// CONTINUOUS ACTIVE RECALL RETRIEVAL DRILL ENGINE
// =========================================================================
const ACTIVE_RECALL_BANK = [
  {
    id: 'ar-sci-01',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    strand: 'Cell Biology',
    prompt: 'Explain the structural differences between plant and animal cells, specifically detailing the cell wall, chloroplasts, and vacuole structure.',
    keyCriteria: [
      'Plant cells have a rigid cellulose cell wall; animal cells possess only a flexible cell membrane.',
      'Plant cells contain chloroplasts with chlorophyll for photosynthesis; animal cells do not.',
      'Plant cells typically have one large permanent central vacuole; animal cells have small, temporary vacuoles if any.'
    ],
    modelAnswer: 'Plant cells are characterized by a rigid outer cell wall composed of cellulose which provides structural shape and turgidity, whereas animal cells lack a cell wall and are enclosed only by a flexible cell membrane. Furthermore, plant cells contain chloroplasts packed with chlorophyll for photosynthesis and possess a large permanent central vacuole that maintains osmotic balance. In contrast, animal cells do not have chloroplasts and only possess small, transient vacuoles.',
    xpReward: 15
  },
  {
    id: 'ar-sci-02',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    strand: 'Acids, Bases and Indicators',
    prompt: 'State the observable colour changes when blue litmus paper and red litmus paper are dipped into (a) dilute hydrochloric acid, (b) sodium hydroxide solution, and (c) pure distilled water.',
    keyCriteria: [
      'Dilute hydrochloric acid (acid): turns blue litmus red; red litmus remains red.',
      'Sodium hydroxide (base/alkali): blue litmus remains blue; red litmus turns blue.',
      'Pure distilled water (neutral): both blue and red litmus papers retain their original colours.'
    ],
    modelAnswer: 'In dilute hydrochloric acid (acidic solution), blue litmus paper turns red while red litmus paper remains unchanged. In sodium hydroxide solution (alkaline solution), red litmus paper turns blue while blue litmus paper remains blue. In pure distilled water (neutral liquid with pH 7), neither paper changes colour; blue stays blue and red stays red.',
    xpReward: 15
  },
  {
    id: 'ar-sci-03',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    strand: 'Human Digestive System',
    prompt: 'Describe the dual functions of gastric juice in the stomach, identifying the specific role of hydrochloric acid and the enzyme pepsin.',
    keyCriteria: [
      'Hydrochloric acid provides an optimum acidic pH (around pH 1.5–2.0) for pepsin activation and kills harmful ingested pathogens/bacteria.',
      'Pepsin is a protease that breaks down complex proteins into shorter polypeptide chains or peptones.',
      'Mucus layer protects the stomach lining from self-digestion.'
    ],
    modelAnswer: 'Gastric juice contains hydrochloric acid and the protease enzyme pepsin. Hydrochloric acid serves two vital roles: it creates the highly acidic medium (pH 1.5–2) necessary to convert inactive pepsinogen into active pepsin, and it destroys bacteria and pathogens swallowed with food. Pepsin initiates protein digestion by catalyzing the breakdown of intact proteins into smaller peptide fragments.',
    xpReward: 15
  },
  {
    id: 'ar-math-01',
    subject: 'Mathematics',
    grade: 'Grade 8',
    strand: 'Linear Equations',
    prompt: 'Describe step-by-step how to solve the linear equation 3(2x - 4) + 5 = 4x + 15, clearly showing the application of the distributive law, collecting like terms, and isolating x.',
    keyCriteria: [
      'Expand brackets using distributive law: 6x - 12 + 5 = 4x + 15.',
      'Simplify constants on LHS: 6x - 7 = 4x + 15.',
      'Collect variable terms on one side: 6x - 4x = 15 + 7, giving 2x = 22.',
      'Divide by coefficient of x to obtain x = 11.'
    ],
    modelAnswer: 'First, apply the distributive property to expand the parentheses on the left side: 3 * 2x - 3 * 4 = 6x - 12. Combine the constants on the left: 6x - 12 + 5 becomes 6x - 7. The equation is now 6x - 7 = 4x + 15. Next, transpose 4x to the left side and -7 to the right side: 6x - 4x = 15 + 7, yielding 2x = 22. Finally, divide both sides by 2 to isolate x, giving x = 11.',
    xpReward: 15
  },
  {
    id: 'ar-math-02',
    subject: 'Mathematics',
    grade: 'Grade 8',
    strand: 'Geometry & Angles',
    prompt: 'State the formula for calculating the sum of interior angles in an n-sided polygon, and calculate the sum for a regular hexagon (n = 6).',
    keyCriteria: [
      'Formula: Sum = (n - 2) * 180° or (2n - 4) * 90°.',
      'For a hexagon (n = 6): (6 - 2) * 180° = 4 * 180° = 720°.',
      'Each interior angle of a regular hexagon is 720° / 6 = 120°.'
    ],
    modelAnswer: 'The sum of interior angles of any n-sided polygon is given by the formula (n - 2) * 180°. For a hexagon where n = 6, substitute 6 into the formula: Sum = (6 - 2) * 180° = 4 * 180° = 720°. For a regular hexagon, each equal interior angle measures 720° ÷ 6 = 120°.',
    xpReward: 15
  },
  {
    id: 'ar-agr-01',
    subject: 'Agriculture & Nutrition',
    grade: 'Grade 8',
    strand: 'Soil Conservation',
    prompt: 'Explain three physical soil conservation structures constructed on sloping farmland in Kenya to reduce surface runoff and prevent soil erosion.',
    keyCriteria: [
      'Contour bunds / terraces: soil ridges built along contour lines to intercept and slow down runoff water.',
      'Cut-off drains (diversion ditches): channels dug across slopes to safely divert excess runoff away from cultivated plots to designated water ways.',
      'Check dams / stone lines: barriers erected across gullies to trap silt and decrease the velocity of moving water.'
    ],
    modelAnswer: 'Three prominent physical soil conservation structures include: 1) Terracing (e.g., Fanya Juu or Fanya Chini terraces), which breaks long steep slopes into shorter stepped segments to retain moisture and halt topsoil loss; 2) Cut-off drains, which are graded ditches excavated above cultivated land to capture and divert turbulent flash runoff into vegetated waterways; and 3) Check dams constructed with stones or gabions across gullies to reduce gully erosion velocity and trap deposited sediment.',
    xpReward: 15
  },
  {
    id: 'ar-soc-01',
    subject: 'Social Studies',
    grade: 'Grade 8',
    strand: 'Physical Environment of Eastern Africa',
    prompt: 'Describe the formation process of the Great Rift Valley through tensional tectonic forces in the Earth\'s crust.',
    keyCriteria: [
      'Tensional forces act away from each other within the crust.',
      'Parallel normal faults develop across the crustal block.',
      'The central crustal block sinks or subsides between the fault lines, while side blocks remain elevated (fault scarps / escarpments).'
    ],
    modelAnswer: 'The Great Rift Valley was primarily formed by tensional tectonic forces pulling the earth\'s crust in opposite directions. As the crust stretched, two sets of roughly parallel vertical faults developed. As pulling continued, the central continental block slipped downward between the faults, creating an elongated steep-sided sunken trough known as a graben or rift valley, bounded by prominent steep escarpments on both sides.',
    xpReward: 15
  },
  {
    id: 'ar-tech-01',
    subject: 'Pre-Technical Studies',
    grade: 'Grade 8',
    strand: 'Workshop Safety & Tools',
    prompt: 'State four essential workshop personal protective equipment (PPE) items and their specific protective purposes during metal and woodwork operations.',
    keyCriteria: [
      'Safety goggles / eye shields: protect eyes from flying metal shavings, wood chips, and chemical splashes.',
      'Steel-toe safety boots: protect feet from falling heavy tools, sharp objects, and heavy workpieces.',
      'Leather work gloves: protect hands from lacerations, sharp edges, and thermal burns.',
      'Overalls / workshop coats: shield clothing and skin from sparks, machinery entanglement, and hot debris.'
    ],
    modelAnswer: 'Four fundamental PPE items are: 1) Safety goggles, which shield the eyes from high-speed projectile chips and dust; 2) Steel-toe work boots with non-slip soles, which protect feet from crushed toes caused by dropping heavy equipment or stepping on sharp nails; 3) Heavy-duty gloves, protecting hands from abrasive burrs, splinters, and hot materials; and 4) Flame-retardant fitted overalls, preventing loose clothing from snagging in rotating spindles or catching fire from grinding sparks.',
    xpReward: 15
  },
  {
    id: 'ar-kis-01',
    subject: 'Kiswahili',
    grade: 'Grade 8',
    strand: 'Sarufi na Matumizi ya Lugha',
    prompt: 'Fafanua tofauti iliyopo kati ya Nomino za Kawaida na Nomino Pekee, kisha utoe mifano miwili mwafaka kwa kila aina ya nomino.',
    keyCriteria: [
      'Nomino za Kawaida (Common Nouns): hutaja viumbe, vitu au mahali kwa ujumla bila kubainisha mtu au kitu mahususi (mfano: mwalimu, mto, mji).',
      'Nomino Pekee (Proper Nouns): hutaja majina rasmi ya kipekee ya watu, mahali maalum, nchi au milima na huanza kwa herufi kubwa kila wakati (mfano: Kenya, Nairobi, Jomo).',
      'Mifano miwili sahihi kwa kila kategoria.'
    ],
    modelAnswer: 'Nomino za kawaida ni majina ya jumla yanayotumiwa kutaja vitu au viumbe vya aina moja bila kutenga kitu kimoja mahususi, kama vile "mwanafunzi", "ziwa", au "daktari". Nomino pekee nazo ni majina mahususi yanayotambulisha mtu, mahali, nchi au kitu kimoja maalum, na kila mara huanza kwa herufi kubwa popote yanapotokea katika sentensi, kwa mfano "Mombasa", "Mlima Kenya", na "Amina".',
    xpReward: 15
  },
  {
    id: 'ar-eng-01',
    subject: 'English',
    grade: 'Grade 8',
    strand: 'Grammar and Sentence Structure',
    prompt: 'Explain the grammatical rules required when changing a sentence from Direct Speech to Indirect (Reported) Speech, focusing on tense shift, pronoun changes, and time/place words.',
    keyCriteria: [
      'Tense backshift: Present simple becomes past simple; present continuous becomes past continuous.',
      'Pronoun adjustment: First-person pronouns (I, we) change according to the subject and object of the reporting verb.',
      'Adverbial shifts: Words denoting proximity change to distance (e.g., "today" becomes "that day", "now" becomes "then", "here" becomes "there").'
    ],
    modelAnswer: 'When converting Direct Speech to Indirect Speech: 1) Tense backshift: When the reporting verb is in the past tense (e.g., "said"), present tenses shift one step into the past (Present Simple -> Past Simple; Present Continuous -> Past Continuous; Present Perfect -> Past Perfect); 2) Pronouns change perspective from the speaker to the narrator (e.g., "I" shifts to "he/she", "my" to "his/her"); 3) Expressions of time and space change from near to distant ("now" -> "then", "today" -> "that day", "tomorrow" -> "the following day", "here" -> "there"); 4) Quotation marks and commas following the reporting verb are eliminated.',
    xpReward: 15
  }
];

function getActiveRecallQuestion(profile, subject = null, grade = null, excludeIds = []) {
  let pool = [...ACTIVE_RECALL_BANK];
  
  if (subject && subject !== 'all') {
    const sNorm = subject.toLowerCase().trim();
    pool = pool.filter(q => q.subject.toLowerCase().includes(sNorm));
  }
  if (grade && grade !== 'all') {
    const gNorm = grade.toLowerCase().trim();
    pool = pool.filter(q => q.grade.toLowerCase().trim() === gNorm);
  }

  const history = Array.isArray(profile?.activeRecallHistory) ? profile.activeRecallHistory : [];
  const attemptedIds = new Set(history.map(h => h.questionId));
  const excludedSet = new Set([...(Array.isArray(excludeIds) ? excludeIds : [])]);

  // Priority 1: Unseen in this session and not recently attempted
  let candidates = pool.filter(q => !excludedSet.has(q.id) && !attemptedIds.has(q.id));
  if (candidates.length === 0) {
    // Priority 2: Not in current session excludeIds
    candidates = pool.filter(q => !excludedSet.has(q.id));
  }
  if (candidates.length === 0) {
    // Priority 3: Fall back to full pool
    candidates = pool;
  }

  if (candidates.length === 0) {
    return {
      success: false,
      message: 'No active recall questions available for the selected criteria.'
    };
  }

  const selected = candidates[Math.floor(Math.random() * candidates.length)];
  return {
    success: true,
    question: selected,
    totalAvailable: pool.length,
    sessionIndex: history.length + 1
  };
}

function submitActiveRecallAttempt(profile, questionId, responseText = '', selfEvaluation = 'mastered') {
  if (!profile) return { success: false, error: 'No profile' };
  const question = ACTIVE_RECALL_BANK.find(q => q.id === questionId);
  if (!question) return { success: false, error: 'Question not found' };

  if (!profile.activeRecallHistory) profile.activeRecallHistory = [];
  if (!profile.claimedActivities) profile.claimedActivities = [];

  const activityKey = `act-recall-${questionId}-${Date.now()}`;
  const xpReward = question.xpReward || 15;

  let xpResult = { awarded: false, xpEarned: 0 };
  if (selfEvaluation === 'mastered') {
    xpResult = progressionEngine.awardLearnerXp(profile, xpReward, activityKey, `Active Recall: ${question.strand}`);
    if (xpResult.awarded) {
      profile.xp = profile.totalXp || (profile.xp || 0) + xpReward;
    }
  }

  const attemptRecord = {
    id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    questionId: question.id,
    subject: question.subject,
    strand: question.strand,
    grade: question.grade,
    responseLength: (responseText || '').length,
    selfEvaluation,
    attemptedAt: new Date().toISOString(),
    xpAwarded: xpResult.awarded ? xpReward : 0
  };
  profile.activeRecallHistory.push(attemptRecord);

  profile.revisionActivitiesCompleted = (profile.revisionActivitiesCompleted || 0) + 1;
  profile.studyMinutes = (profile.studyMinutes || 0) + 3;

  return {
    success: true,
    attempt: attemptRecord,
    xpAwarded: xpResult.awarded ? xpReward : 0,
    totalXp: profile.totalXp || profile.xp || 0,
    level: profile.level || 1,
    levelTitle: profile.levelTitle || 'Novice',
    modelAnswer: question.modelAnswer,
    keyCriteria: question.keyCriteria
  };
}

// Normalize legacy SUBJECTS_CATALOGUE counts so topicsCount ALWAYS equals actual topics.length
SUBJECTS_CATALOGUE.forEach(s => {
  s.topicsCount = Array.isArray(s.topics) ? s.topics.length : 0;
  let actualSkills = 0;
  (s.topics || []).forEach(t => {
    (t.subtopics || []).forEach(st => { actualSkills += (st.skills || []).length; });
  });
  if (actualSkills > 0) s.totalSkills = actualSkills;
});

const SUBJECT_VISUALS = {
  'maths': { icon: 'calculator', color: '#0D756F', bg: '#E6F4F2' },
  'integrated-science': { icon: 'microscope', color: '#0891B2', bg: '#ECFEFF' },
  'science-technology': { icon: 'flask-conical', color: '#0891B2', bg: '#ECFEFF' },
  'pre-technical': { icon: 'wrench', color: '#4F46E5', bg: '#EEF2FF' },
  'agriculture': { icon: 'sprout', color: '#15803D', bg: '#DCFCE7' },
  'english': { icon: 'book-open', color: '#7C3AED', bg: '#F5F3FF' },
  'kiswahili': { icon: 'languages', color: '#D97706', bg: '#FEF3C7' },
  'g1-maths': { icon: 'calculator', color: '#0D756F', bg: '#E6F4F2' },
  'g1-english': { icon: 'languages', color: '#2563EB', bg: '#EFF6FF' },
  'g1-kiswahili': { icon: 'book-open', color: '#D97706', bg: '#FFFBEB' },
  'g1-env': { icon: 'sprout', color: '#16A34A', bg: '#F0FDF4' },
  'g1-creative': { icon: 'palette', color: '#DB2777', bg: '#FCE7F3' },
  'g1-religious': { icon: 'heart', color: '#0F766E', bg: '#F0FDFA' },
  'g2-maths': { icon: 'calculator', color: '#0D756F', bg: '#E6F4F2' },
  'g2-english': { icon: 'languages', color: '#2563EB', bg: '#EFF6FF' },
  'g2-kiswahili': { icon: 'book-open', color: '#D97706', bg: '#FFFBEB' },
  'g2-env': { icon: 'sprout', color: '#16A34A', bg: '#F0FDF4' },
  'g2-creative': { icon: 'palette', color: '#DB2777', bg: '#FCE7F3' },
  'g2-religious': { icon: 'heart', color: '#0F766E', bg: '#F0FDFA' },
  'g3-maths': { icon: 'calculator', color: '#0D756F', bg: '#E6F4F2' },
  'g3-english': { icon: 'languages', color: '#2563EB', bg: '#EFF6FF' },
  'g3-kiswahili': { icon: 'book-open', color: '#D97706', bg: '#FFFBEB' },
  'g3-env': { icon: 'sprout', color: '#16A34A', bg: '#F0FDF4' },
  'g3-creative': { icon: 'palette', color: '#DB2777', bg: '#FCE7F3' },
  'g3-religious': { icon: 'heart', color: '#0F766E', bg: '#F0FDFA' },
  'g4-maths': { icon: 'calculator', color: '#0D756F', bg: '#E6F4F2' },
  'g4-english': { icon: 'languages', color: '#2563EB', bg: '#EFF6FF' },
  'g4-kiswahili': { icon: 'book-open', color: '#D97706', bg: '#FFFBEB' },
  'g4-science': { icon: 'flask-conical', color: '#0891B2', bg: '#ECFEFF' },
  'g4-agriculture': { icon: 'sprout', color: '#16A34A', bg: '#F0FDF4' },
  'g4-social': { icon: 'globe-2', color: '#059669', bg: '#ECFDF5' },
  'g4-creative': { icon: 'palette', color: '#DB2777', bg: '#FCE7F3' },
  'g4-religious': { icon: 'heart', color: '#0F766E', bg: '#F0FDFA' },
  'g5-maths': { icon: 'calculator', color: '#0D756F', bg: '#E6F4F2' },
  'g5-english': { icon: 'languages', color: '#2563EB', bg: '#EFF6FF' },
  'g5-kiswahili': { icon: 'book-open', color: '#D97706', bg: '#FFFBEB' },
  'g5-science': { icon: 'flask-conical', color: '#0891B2', bg: '#ECFEFF' },
  'g5-agriculture': { icon: 'sprout', color: '#16A34A', bg: '#F0FDF4' },
  'g5-social': { icon: 'globe-2', color: '#059669', bg: '#ECFDF5' },
  'g5-creative': { icon: 'palette', color: '#DB2777', bg: '#FCE7F3' },
  'g5-religious': { icon: 'heart', color: '#0F766E', bg: '#F0FDFA' },
  'social-studies': { icon: 'globe', color: '#059669', bg: '#ECFDF5' },
  'creative-arts-sports': { icon: 'palette', color: '#DB2777', bg: '#FCE7F3' },
  'cre-junior': { icon: 'heart', color: '#0F766E', bg: '#F0FDFA' },
  'sn-advanced-maths': { icon: 'sigma', color: '#0D756F', bg: '#E6F4F2' },
  'sn-biology': { icon: 'dna', color: '#15803D', bg: '#DCFCE7' },
  'sn-chemistry': { icon: 'flask-conical', color: '#0891B2', bg: '#ECFEFF' },
  'sn-physics': { icon: 'atom', color: '#4F46E5', bg: '#EEF2FF' },
  'sn-computer-studies': { icon: 'cpu', color: '#7C3AED', bg: '#F5F3FF' }
};

/**
 * Authoritative Grade-Aligned Learning Areas Builder for Independent Learners & Students.
 * Derives subjects, modules/strands, and defined competencies directly from CurriculumData
 * for the learner's ACTUAL registered grade & Senior pathway (never hardcoded Grade 8).
 */
const _gradeSubjectsCache = new Map();

function buildGradeAlignedSubjects(grade = 'Grade 8', pathway = null) {
  const normGrade = CurriculumData.normalizeGrade ? CurriculumData.normalizeGrade(grade || 'Grade 8') : (grade || 'Grade 8');
  const stageInfo = CurriculumData.getEducationStageForGrade ? CurriculumData.getEducationStageForGrade(normGrade) : { name: 'Junior School' };
  const effectivePathway = (normGrade.includes('10') || normGrade.includes('11') || normGrade.includes('12'))
    ? (pathway || 'STEM')
    : null;

  const cacheKey = `${normGrade}::${effectivePathway || 'none'}`;
  if (_gradeSubjectsCache.has(cacheKey)) {
    return _gradeSubjectsCache.get(cacheKey);
  }

  const areas = CurriculumData.getLearningAreasForGrade
    ? CurriculumData.getLearningAreasForGrade(normGrade, effectivePathway)
    : [];

  const built = areas.map((area, aIdx) => {
    const vis = SUBJECT_VISUALS[area.id] || { icon: 'book-open', color: '#0D756F', bg: '#E6F4F2' };
    const rawStrands = Array.isArray(area.strands) && area.strands.length > 0
      ? area.strands
      : [{ id: `${area.id}-s1`, name: `${area.name} Foundations`, subStrands: [{ name: 'Core Concepts', outcome: `Build foundational ${area.name} understanding for ${normGrade}.` }] }];

    const modules = [];
    const competencies = [];

    rawStrands.forEach((strand, sIdx) => {
      const subStrands = Array.isArray(strand.subStrands) && strand.subStrands.length > 0
        ? strand.subStrands
        : [{ name: strand.name || strand.title || `Unit ${sIdx + 1}`, outcome: `Apply core concepts in ${strand.name || area.name} for ${normGrade}.` }];

      const lessons = subStrands.map((ss, ssIdx) => {
        const lessonId = `${area.id}-g${normGrade.replace(/\s+/g, '').toLowerCase()}-m${sIdx + 1}-l${ssIdx + 1}`;
        const compId = `comp-${lessonId}`;
        competencies.push({
          id: compId,
          lessonId,
          title: ss.name || `Competency ${ssIdx + 1}`,
          outcome: ss.outcome || `Demonstrate mastery of ${ss.name || strand.name}.`,
          strand: strand.name || strand.title || `Module ${sIdx + 1}`
        });
        return {
          id: lessonId,
          competencyId: compId,
          title: ss.name || `Lesson ${ssIdx + 1}`,
          outcome: ss.outcome || `Master key concepts for ${normGrade}.`,
          strandTitle: strand.name || strand.title || `Module ${sIdx + 1}`,
          estimatedMinutes: 8
        };
      });

      modules.push({
        id: strand.id || `${area.id}-mod-${sIdx + 1}`,
        title: strand.name || strand.title || `Module ${sIdx + 1}`,
        strand: strand.name || strand.title || area.name,
        lessons,
        lessonsCount: lessons.length
      });
    });

    const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
    const totalCompetencies = competencies.length;

    return {
      id: area.id,
      name: area.name,
      grade: normGrade,
      stage: stageInfo?.name || 'CBC Curriculum',
      pathway: effectivePathway,
      icon: vis.icon,
      color: vis.color,
      bg: vis.bg,
      description: area.lessonNotes || `Structured ${normGrade} ${area.name} modules, worked examples, and verified competency assessments.`,
      lessonNotes: area.lessonNotes || '',
      workedExamples: Array.isArray(area.workedExamples) ? area.workedExamples : [],
      modules,
      topics: modules,
      topicsCount: modules.length,
      modulesCount: modules.length,
      totalLessons,
      totalSkills: totalCompetencies,
      totalCompetencies,
      skillsMastered: 0,
      verifiedCompetencies: 0,
      completedLessonsCount: 0,
      learningCompletionPct: 0,
      completionPercent: 0,
      competencyMasteryPct: 0,
      assessmentPerformancePct: null
    };
  });
  _gradeSubjectsCache.set(cacheKey, built);
  return built;
}

module.exports = {
  SUBJECTS_CATALOGUE,
  buildGradeAlignedSubjects,
  INDEPENDENT_QUESTIONS: ALL_UNIQUE_QUESTIONS,
  INDEPENDENT_PROJECTS,
  LEVELS_PROGRESSION: progressionEngine.RANK_TIERS,
  ACHIEVEMENTS_LIST: progressionEngine.ACHIEVEMENT_BADGES,
  RANK_TIERS: progressionEngine.RANK_TIERS,
  ACHIEVEMENT_BADGES: progressionEngine.ACHIEVEMENT_BADGES,
  getLevelAndRank: progressionEngine.getLevelAndRank,
  getAchievementBadgeSvg: progressionEngine.getAchievementBadgeSvg,
  awardLearnerXp: progressionEngine.awardLearnerXp,
  recordQualifyingActivity: progressionEngine.recordQualifyingActivity,
  getQuestionsForLearner,
  generateTutorResponse,
  ACTIVE_RECALL_BANK,
  getActiveRecallQuestion,
  submitActiveRecallAttempt
};


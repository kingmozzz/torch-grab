// =============================================================================
// MYRO EDUCATION PLATFORM — KENYAN CBC GRADES 6–10 MULTI-FORMAT EXPANSION BANK
// Aligned to KICD Rationalized Upper Primary (G6), Junior School (G7–9),
// and Senior School Entry (G10 Core + STEM / Social Sciences / Arts & Sports).
// Supports varied formats: multiple-choice, numerical, short-answer,
// fill-in-blank, true-false, multi-select, matching, ordering, written (rubric).
// Every item carries explicit provenance & validation status metadata.
// =============================================================================
'use strict';

const G6_G10_EXPANSION_QUESTIONS = [
  // ==================== GRADE 6 (UPPER PRIMARY — KPSEA READINESS) ====================
  {
    id: 'g6-exp-mat-01', grade: 'Grade 6', subject: 'Mathematics', subjectKey: 'up-math',
    strand: 'Numbers: Fractions & Decimals', subStrand: 'Operations on Mixed Numbers',
    learningObjective: 'Add and subtract mixed fractions in real-life Kenyan contexts.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 6 Mathematics Curriculum Design — Numbers',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'A farmer in Nyeri harvested 2 1/2 bags of potatoes on Monday and 3 3/4 bags on Tuesday. How many bags did the farmer harvest in total?',
    options: ['6 1/4 bags', '5 3/4 bags', '6 1/2 bags', '5 1/4 bags'],
    correctIndex: 0, correctAnswer: '6 1/4 bags',
    explanation: 'Convert to quarters: 2 2/4 + 3 3/4 = 5 5/4 = 6 1/4 bags.'
  },
  {
    id: 'g6-exp-mat-02', grade: 'Grade 6', subject: 'Mathematics', subjectKey: 'up-math',
    strand: 'Numbers: Whole Numbers & Divisibility', subStrand: 'LCM and GCD',
    learningObjective: 'Determine the Least Common Multiple (LCM) of two or three numbers.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 6 Mathematics Curriculum Design — Numbers',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Two school bells ring at intervals of 12 minutes and 18 minutes. If they ring together at 8:00 a.m., after how many minutes will they next ring together?',
    correctAnswer: '36', acceptedAnswers: ['36', '36 minutes', '36 mins'], tolerance: 0.01,
    explanation: 'Multiples of 12: 12, 24, 36. Multiples of 18: 18, 36. Therefore LCM(12, 18) = 36 minutes.'
  },
  {
    id: 'g6-exp-mat-03', grade: 'Grade 6', subject: 'Mathematics', subjectKey: 'up-math',
    strand: 'Measurement: Area & Perimeter', subStrand: 'Area of Triangles',
    learningObjective: 'Calculate the area of a triangle using base and perpendicular height.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 6 Mathematics Curriculum Design — Measurement',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A triangular school flowerbed has a base of 14 m and a perpendicular height of 9 m. Calculate its area in square metres (m²).',
    correctAnswer: '63', acceptedAnswers: ['63', '63 m2', '63 m²'], tolerance: 0.01,
    explanation: 'Area of a triangle = 1/2 × base × height = 1/2 × 14 × 9 = 7 × 9 = 63 m².'
  },
  {
    id: 'g6-exp-mat-04', grade: 'Grade 6', subject: 'Mathematics', subjectKey: 'up-math',
    strand: 'Numbers: Percentages & Money', subStrand: 'Discounts and Budgets',
    learningObjective: 'Compute percentage discounts in everyday shopping scenarios.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 6 Mathematics Curriculum Design — Money',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Challenge', type: 'multiple-choice', marks: 2,
    prompt: 'A mathematics textbook costs KSh 800. During a bookshop sale, a 15% discount is offered. How much will a parent pay for the book?',
    options: ['KSh 680', 'KSh 785', 'KSh 650', 'KSh 720'],
    correctIndex: 0, correctAnswer: 'KSh 680',
    explanation: 'Discount = (15/100) × 800 = KSh 120. Sale price = 800 - 120 = KSh 680.'
  },
  {
    id: 'g6-exp-mat-05', grade: 'Grade 6', subject: 'Mathematics', subjectKey: 'up-math',
    strand: 'Algebra', subStrand: 'Simple Equations',
    learningObjective: 'Form and solve simple linear equations in one unknown.',
    termBand: 'Term 3', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 6 Mathematics Curriculum Design — Algebra',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'fill-in-blank', marks: 2,
    prompt: 'If 4p + 7 = 31, the value of p is ____.',
    correctAnswer: '6', acceptedAnswers: ['6', 'p = 6', 'p=6'],
    explanation: 'Subtract 7 from both sides: 4p = 24. Divide by 4: p = 6.'
  },
  {
    id: 'g6-exp-mat-06', grade: 'Grade 6', subject: 'Mathematics', subjectKey: 'up-math',
    strand: 'Geometry', subStrand: 'Angles on a Straight Line',
    learningObjective: 'Apply angle properties of straight lines and triangles.',
    termBand: 'Term 3', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 6 Mathematics Curriculum Design — Geometry',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Two angles of a triangle measure 55° and 75°. Find the size of the third angle in degrees.',
    correctAnswer: '50', acceptedAnswers: ['50', '50°', '50 degrees'], tolerance: 0.01,
    explanation: 'Angles in a triangle sum to 180°. Third angle = 180° - (55° + 75°) = 180° - 130° = 50°.'
  },
  {
    id: 'g6-exp-mat-07', grade: 'Grade 6', subject: 'Mathematics', subjectKey: 'up-math',
    strand: 'Numbers: Place Value & Rounding', subStrand: 'Ordering Decimals',
    learningObjective: 'Order decimal numbers from smallest to largest.',
    termBand: 'Term 1', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 6 Mathematics Curriculum Design — Decimals',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'ordering', marks: 4,
    prompt: 'Arrange these decimal measurements in ascending order (from smallest to largest):',
    items: ['0.75', '0.09', '0.5', '0.405'],
    correctOrder: ['0.09', '0.405', '0.5', '0.75'],
    explanation: 'Compare tenths then hundredths: 0.09 < 0.405 < 0.500 < 0.750.'
  },
  {
    id: 'g6-exp-sci-01', grade: 'Grade 6', subject: 'Science & Technology', subjectKey: 'up-science',
    strand: 'Living Things & Their Environment', subStrand: 'Human Circulatory System',
    learningObjective: 'Identify the main components and functions of the human circulatory system.',
    termBand: 'Term 1', cognitiveLevel: 'Knowledge',
    sourceReference: 'KICD Grade 6 Science and Technology Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'matching', marks: 3,
    prompt: 'Match each blood component to its primary function in the human body:',
    pairs: [
      { key: 'Red blood cells', val: 'Transport oxygen from the lungs to body cells' },
      { key: 'White blood cells', val: 'Defend the body against disease-causing germs' },
      { key: 'Platelets', val: 'Help blood to clot and stop bleeding from cuts' }
    ],
    explanation: 'Red blood cells carry oxygen via haemoglobin, white blood cells fight infection, and platelets initiate clotting.'
  },
  {
    id: 'g6-exp-sci-02', grade: 'Grade 6', subject: 'Science & Technology', subjectKey: 'up-science',
    strand: 'Matter', subStrand: 'Composition of Air',
    learningObjective: 'Identify gases in the atmosphere and their approximate proportions.',
    termBand: 'Term 2', cognitiveLevel: 'Knowledge',
    sourceReference: 'KICD Grade 6 Science and Technology Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Foundation', type: 'fill-in-blank', marks: 2,
    prompt: 'The gas that makes up approximately 78% of the Earth’s atmosphere is ____.',
    correctAnswer: 'Nitrogen', acceptedAnswers: ['Nitrogen', 'nitrogen', 'N2'],
    explanation: 'Dry air consists of roughly 78% nitrogen, 21% oxygen, and 1% argon, carbon dioxide, and trace gases.'
  },
  {
    id: 'g6-exp-kis-01', grade: 'Grade 6', subject: 'Kiswahili', subjectKey: 'up-kiswahili',
    strand: 'Sarufi: Ngeli za Nomino', subStrand: 'Ngeli ya A-WA na KI-VI',
    learningObjective: 'Kutumia ngeli sahihi katika sentensi za Kiswahili.',
    termBand: 'Term 1', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 6 Kiswahili Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Chagua wingi sahihi wa sentensi: "Kitabu kizuri kimesomwa na mwanafunzi."',
    options: [
      'Vitabu vizuri vimesomwa na wanafunzi.',
      'Mavitabu mazuri yamesomwa na wanafunzi.',
      'Vitabu mizuri vimesomwa na mwanafunzi.',
      'Kitabu vizuri zimesomwa na wanafunzi.'
    ],
    correctIndex: 0, correctAnswer: 'Vitabu vizuri vimesomwa na wanafunzi.',
    explanation: 'Nomino "kitabu" iko katika ngeli ya KI-VI (wingi: vitabu vizuri vimesomwa), na "mwanafunzi" ni A-WA (wingi: wanafunzi).'
  },
  {
    id: 'g6-exp-soc-01', grade: 'Grade 6', subject: 'Social Studies', subjectKey: 'up-social',
    strand: 'Natural & Historic Built Environments', subStrand: 'Eastern Africa Countries',
    learningObjective: 'Identify landlocked and coastal countries of Eastern Africa.',
    termBand: 'Term 2', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 6 Social Studies Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multi-select', marks: 3,
    prompt: 'Select ALL countries in Eastern Africa that are landlocked (do not border the Indian Ocean or Red Sea):',
    options: ['Uganda', 'Tanzania', 'Rwanda', 'Kenya', 'South Sudan'],
    correctIndices: [0, 2, 4],
    explanation: 'Uganda, Rwanda, and South Sudan are landlocked; Kenya and Tanzania have Indian Ocean coastlines.'
  },

  // ==================== GRADE 7 (JUNIOR SCHOOL ENTRY) ====================
  {
    id: 'g7-exp-mat-01', grade: 'Grade 7', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Numbers: Integers', subStrand: 'Operations on Integers',
    learningObjective: 'Perform combined operations on positive and negative integers using BODMAS.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 7 Mathematics Curriculum Design — Numbers',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Evaluate: (-6) × 4 + 18 ÷ (-3)',
    correctAnswer: '-30', acceptedAnswers: ['-30'], tolerance: 0.01,
    explanation: 'Apply BODMAS: (-6 × 4) = -24 and 18 ÷ (-3) = -6. Then -24 + (-6) = -30.'
  },
  {
    id: 'g7-exp-mat-02', grade: 'Grade 7', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Algebra', subStrand: 'Simplifying Algebraic Expressions',
    learningObjective: 'Expand brackets and collect like terms in linear algebraic expressions.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 7 Mathematics Curriculum Design — Algebra',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Simplify the expression: 3(2x - 4) + 5x + 7',
    options: ['11x - 5', '11x - 19', '6x - 5', '11x + 3'],
    correctIndex: 0, correctAnswer: '11x - 5',
    explanation: 'Expand: 6x - 12 + 5x + 7. Collect like terms: (6x + 5x) + (-12 + 7) = 11x - 5.'
  },
  {
    id: 'g7-exp-mat-03', grade: 'Grade 7', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Measurements: Circles', subStrand: 'Circumference of a Circle',
    learningObjective: 'Calculate the circumference of a circle using π = 22/7.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 7 Mathematics Curriculum Design — Measurements',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A circular bicycle wheel has a diameter of 56 cm. Using π = 22/7, calculate its circumference in centimetres.',
    correctAnswer: '176', acceptedAnswers: ['176', '176 cm', '176cm'], tolerance: 0.01,
    explanation: 'Circumference = π × d = (22/7) × 56 = 22 × 8 = 176 cm.'
  },
  {
    id: 'g7-exp-mat-04', grade: 'Grade 7', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Data Handling', subStrand: 'Mean, Median and Mode',
    learningObjective: 'Compute measures of central tendency from ungrouped data.',
    termBand: 'Term 3', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 7 Mathematics Curriculum Design — Data Handling',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A learner scored 64, 72, 80, 68, and 76 in five Mathematics tests. Calculate the mean score.',
    correctAnswer: '72', acceptedAnswers: ['72', '72%'], tolerance: 0.01,
    explanation: 'Sum = 64 + 72 + 80 + 68 + 76 = 360. Mean = 360 ÷ 5 = 72.'
  },
  {
    id: 'g7-exp-mat-05', grade: 'Grade 7', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Algebra: Linear Inequalities', subStrand: 'Solving Simple Inequalities',
    learningObjective: 'Solve one-step and two-step linear inequalities in one unknown.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 7 Mathematics Curriculum Design — Algebra',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Challenge', type: 'multiple-choice', marks: 2,
    prompt: 'Solve the inequality: 5y - 3 > 17',
    options: ['y > 4', 'y < 4', 'y > 2.8', 'y ≥ 5'],
    correctIndex: 0, correctAnswer: 'y > 4',
    explanation: 'Add 3 to both sides: 5y > 20. Divide by 5: y > 4.'
  },
  {
    id: 'g7-exp-sci-01', grade: 'Grade 7', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Mixtures, Elements & Compounds', subStrand: 'Separation of Mixtures',
    learningObjective: 'Select appropriate separation techniques based on physical properties.',
    termBand: 'Term 1', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 7 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'matching', marks: 3,
    prompt: 'Match each mixture with the most suitable laboratory separation method:',
    pairs: [
      { key: 'Iron filings and sand', val: 'Use of a magnet' },
      { key: 'Salt dissolved in water (recovering pure water)', val: 'Simple distillation' },
      { key: 'Coloured dyes in black ink', val: 'Paper chromatography' }
    ],
    explanation: 'Iron is magnetic, distillation condenses pure solvent vapour, and chromatography separates pigments by solubility.'
  },
  {
    id: 'g7-exp-sci-02', grade: 'Grade 7', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Mixtures, Elements & Compounds', subStrand: 'Acids, Bases and Indicators',
    learningObjective: 'Predict litmus indicator colour changes in acidic and basic solutions.',
    termBand: 'Term 2', cognitiveLevel: 'Knowledge',
    sourceReference: 'KICD Grade 7 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Foundation', type: 'true-false', marks: 1,
    prompt: 'True or False: Lemon juice turns blue litmus paper red because it contains citric acid.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Acids (such as citric acid in lemon juice) turn blue litmus paper red.'
  },
  {
    id: 'g7-exp-sci-03', grade: 'Grade 7', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Scientific Investigation', subStrand: 'SI Units & Laboratory Apparatus',
    learningObjective: 'Identify standard SI base units used in scientific measurement.',
    termBand: 'Term 1', cognitiveLevel: 'Knowledge',
    sourceReference: 'KICD Grade 7 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Foundation', type: 'short-answer', marks: 2,
    prompt: 'What is the SI base unit used to measure thermodynamic temperature in science?',
    correctAnswer: 'Kelvin', acceptedAnswers: ['Kelvin', 'kelvin', 'K'],
    explanation: 'The SI base unit for temperature is the Kelvin (K), though degrees Celsius (°C) is used for everyday measurements.'
  },
  {
    id: 'g7-exp-kis-01', grade: 'Grade 7', subject: 'Kiswahili Sanifu', subjectKey: 'js-kiswahili',
    strand: 'Fasihi Simulizi', subStrand: 'Tanzu za Fasihi Simulizi',
    learningObjective: 'Kutofautisha tanzu kuu za fasihi simulizi na sifa zake.',
    termBand: 'Term 2', cognitiveLevel: 'Knowledge',
    sourceReference: 'KICD Grade 7 Kiswahili Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Ni ipi kati ya hizi ni sifa kuu ya hadithi za ngano (hekaya/hurafa) katika fasihi simulizi?',
    options: [
      'Huwa na mafunzo ya kimaadili na mara nyingi hutumia wahusika wanyama wanaozungumza',
      'Huandikwa tu katika magazeti ya kisasa ya kila siku',
      'Haina mtambaji wala hadhira inayosikiliza',
      'Hutumia takwimu za kisayansi pekee bila ubunifu'
    ],
    correctIndex: 0, correctAnswer: 'Huwa na mafunzo ya kimaadili na mara nyingi hutumia wahusika wanyama wanaozungumza',
    explanation: 'Ngano katika fasihi simulizi hurithishwa kwa mdomo ili kuburudisha na kufunza maadili ya jamii.'
  },
  {
    id: 'g7-exp-pre-01', grade: 'Grade 7', subject: 'Pre-Technical Studies', subjectKey: 'js-pretech',
    strand: 'Foundations of Pre-Technical Studies', subStrand: 'Workshop Safety & Drawing',
    learningObjective: 'Identify essential personal protective equipment (PPE) for workshop hazards.',
    termBand: 'Term 1', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 7 Pre-Technical Studies Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multi-select', marks: 3,
    prompt: 'Select ALL items that qualify as Personal Protective Equipment (PPE) in a school technical workshop:',
    options: ['Safety goggles', 'Closed leather safety boots', 'Loose dangling jewellery', 'Dust mask / respirator'],
    correctIndices: [0, 1, 3],
    explanation: 'Safety goggles, closed boots, and dust masks protect learners; loose jewellery is a snagging hazard.'
  },

  // ==================== GRADE 8 (JUNIOR SCHOOL INTERMEDIATE) ====================
  {
    id: 'g8-exp-mat-01', grade: 'Grade 8', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Algebra: Linear Graphs', subStrand: 'Gradient and y-Intercept',
    learningObjective: 'Identify gradient (m) and y-intercept (c) from y = mx + c.',
    termBand: 'Term 1', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 8 Mathematics Curriculum Design — Algebra',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'A straight line has the equation 2y = 6x - 10. What are its gradient (m) and y-intercept (c)?',
    options: ['m = 3, c = -5', 'm = 6, c = -10', 'm = 3, c = 5', 'm = -3, c = -5'],
    correctIndex: 0, correctAnswer: 'm = 3, c = -5',
    explanation: 'Divide every term by 2 to get y = 3x - 5, so gradient m = 3 and y-intercept c = -5.'
  },
  {
    id: 'g8-exp-mat-02', grade: 'Grade 8', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Numbers: Ratios & Proportions', subStrand: 'Compound Ratio Sharing',
    learningObjective: 'Share quantities proportionally using given ratios.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 8 Mathematics Curriculum Design — Numbers',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Amani, Baraka, and Chebet shared KSh 4,500 in the ratio 2 : 3 : 4 respectively. How much money in KSh did Chebet receive?',
    correctAnswer: '2000', acceptedAnswers: ['2000', '2,000', 'KSh 2000', 'KSh 2,000'], tolerance: 0.01,
    explanation: 'Total ratio parts = 2 + 3 + 4 = 9. Chebet’s share = (4/9) × 4,500 = 4 × 500 = KSh 2,000.'
  },
  {
    id: 'g8-exp-mat-03', grade: 'Grade 8', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Geometry: Pythagoras Theorem', subStrand: 'Application in Right Triangles',
    learningObjective: 'Solve real-life distance problems using Pythagoras theorem.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 8 Mathematics Curriculum Design — Geometry',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A 13 m ladder leans against a vertical wall with its foot placed 5 m from the base of the wall. How high up the wall (in metres) does the ladder reach?',
    correctAnswer: '12', acceptedAnswers: ['12', '12 m', '12m'], tolerance: 0.01,
    explanation: 'h² = 13² - 5² = 169 - 25 = 144, so h = √144 = 12 m.'
  },
  {
    id: 'g8-exp-mat-04', grade: 'Grade 8', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Measurements: Surface Area', subStrand: 'Closed Cylinder Surface Area',
    learningObjective: 'Calculate total surface area of a closed cylinder using π = 22/7.',
    termBand: 'Term 2', cognitiveLevel: 'Challenge',
    sourceReference: 'KICD Grade 8 Mathematics Curriculum Design — Measurements',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Challenge', type: 'numerical', marks: 3,
    prompt: 'Calculate the total surface area (in cm²) of a closed cylindrical tin of radius 7 cm and height 10 cm (take π = 22/7).',
    correctAnswer: '748', acceptedAnswers: ['748', '748 cm2', '748 cm²'], tolerance: 0.01,
    explanation: 'TSA = 2πr² + 2πrh = 2(22/7)(49) + 2(22/7)(7)(10) = 308 + 440 = 748 cm².'
  },
  {
    id: 'g8-exp-mat-05', grade: 'Grade 8', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Commercial Arithmetic', subStrand: 'Commission and Hire Purchase',
    learningObjective: 'Calculate sales commission and total earnings accurately.',
    termBand: 'Term 3', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 8 Mathematics Curriculum Design — Commercial Arithmetic',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'A salesperson in Kisumu earns a basic monthly salary of KSh 25,000 plus a 5% commission on sales above KSh 100,000. If she sells goods worth KSh 300,000 in a month, what is her total earnings?',
    options: ['KSh 35,000', 'KSh 40,000', 'KSh 30,000', 'KSh 45,000'],
    correctIndex: 0, correctAnswer: 'KSh 35,000',
    explanation: 'Sales above KSh 100,000 = 300,000 - 100,000 = KSh 200,000. Commission = 5% of 200,000 = KSh 10,000. Total = 25,000 + 10,000 = KSh 35,000.'
  },
  {
    id: 'g8-exp-mat-06', grade: 'Grade 8', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Numbers: Squares & Square Roots', subStrand: 'Standard Form & Indices',
    learningObjective: 'Express large numbers in standard form (scientific notation).',
    termBand: 'Term 1', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 8 Mathematics Curriculum Design — Numbers',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'fill-in-blank', marks: 2,
    prompt: 'Written in standard form, 48,000 = 4.8 × 10^____.',
    correctAnswer: '4', acceptedAnswers: ['4'],
    explanation: 'Moving the decimal point 4 places to the left transforms 48,000 into 4.8 × 10⁴.'
  },
  {
    id: 'g8-exp-mat-07', grade: 'Grade 8', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Algebra: Simultaneous Word Problems', subStrand: 'Structured Problem Solving',
    learningObjective: 'Formulate and solve real-life algebraic equations showing clear working.',
    termBand: 'Term 3', cognitiveLevel: 'Synthesis',
    sourceReference: 'KICD Grade 8 Mathematics Curriculum Design — Algebra',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Challenge', type: 'written', marks: 4, requiresManualReview: true,
    prompt: 'A rectangular vegetable garden in Kiambu is 4 metres longer than its width. If the total perimeter of the garden is 48 metres, show step-by-step algebraic working to find (a) its width and length, and (b) its area in m².',
    modelAnswer: 'Let width = w, length = w + 4. Perimeter: 2(w + w + 4) = 48 => 4w + 8 = 48 => 4w = 40 => w = 10 m, length = 14 m. Area = 10 × 14 = 140 m².',
    rubric: '1 mark for setting equation 2(2w+4)=48, 1 mark for w=10 m, 1 mark for length=14 m, 1 mark for Area=140 m².',
    explanation: 'Express both dimensions using one variable, equate 2(L + W) to 48, solve for W, then compute Area = L × W.'
  },
  {
    id: 'g8-exp-sci-01', grade: 'Grade 8', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Matter: Elements & Compounds', subStrand: 'Chemical Symbols and Word Equations',
    learningObjective: 'Match common chemical elements with their IUPAC chemical symbols.',
    termBand: 'Term 1', cognitiveLevel: 'Knowledge',
    sourceReference: 'KICD Grade 8 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'matching', marks: 3,
    prompt: 'Match each chemical element to its official symbol:',
    pairs: [
      { key: 'Sodium', val: 'Na' },
      { key: 'Potassium', val: 'K' },
      { key: 'Iron', val: 'Fe' }
    ],
    explanation: 'Symbols derive from Latin names: Natrium (Na), Kalium (K), and Ferrum (Fe).'
  },
  {
    id: 'g8-exp-sci-02', grade: 'Grade 8', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Force & Energy', subStrand: 'Pressure in Solids and Liquids',
    learningObjective: 'Calculate pressure using P = F / A and explain everyday applications.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 8 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A rectangular brick weighs 36 N and rests on a face of area 0.04 m². Calculate the pressure exerted by the brick on the table in Pascals (Pa).',
    correctAnswer: '900', acceptedAnswers: ['900', '900 Pa', '900 N/m2'], tolerance: 0.1,
    explanation: 'Pressure P = Force / Area = 36 / 0.04 = 900 Pa (N/m²).'
  },
  {
    id: 'g8-exp-sci-03', grade: 'Grade 8', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Living Things', subStrand: 'Human Excretory System',
    learningObjective: 'Identify primary excretory organs and their waste products.',
    termBand: 'Term 2', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 8 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Which human organ filters urea, excess water, and mineral salts from the blood to form urine?',
    options: ['Kidney', 'Liver', 'Pancreas', 'Small intestine'],
    correctIndex: 0, correctAnswer: 'Kidney',
    explanation: 'Nephrons inside the kidneys filter urea, excess water, and salts from blood plasma to produce urine.'
  },
  {
    id: 'g8-exp-sci-04', grade: 'Grade 8', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Matter: Fire Safety', subStrand: 'Fire Triangle',
    learningObjective: 'Identify the three components of the fire triangle.',
    termBand: 'Term 1', cognitiveLevel: 'Knowledge',
    sourceReference: 'KICD Grade 8 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Foundation', type: 'multi-select', marks: 3,
    prompt: 'Select ALL THREE elements required in the Fire Triangle for combustion to occur:',
    options: ['Heat', 'Fuel', 'Oxygen', 'Carbon dioxide'],
    correctIndices: [0, 1, 2],
    explanation: 'Combustion requires Heat, Fuel, and Oxygen; removing any one extinguishes the fire (CO₂ displaces oxygen).'
  },
  {
    id: 'g8-exp-kis-01', grade: 'Grade 8', subject: 'Kiswahili Sanifu', subjectKey: 'js-kiswahili',
    strand: 'Sarufi: Aina za Maneno', subStrand: 'Vihusishi na Viunganishi',
    learningObjective: 'Kutambua matumizi sahihi ya viunganishi katika sentensi ambatano.',
    termBand: 'Term 2', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 8 Kiswahili Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'fill-in-blank', marks: 2,
    prompt: 'Kamilisha sentensi kwa kiunganishi mwafaka cha kinyume: "Alijitahidi sana katika mazoezi ____ hakushinda mbio hizo." (lakini / kwa sababu)',
    correctAnswer: 'lakini', acceptedAnswers: ['lakini', 'ingawa', 'ila'],
    explanation: 'Kiunganishi "lakini" huunganisha mawazo mawili yanayokinzana.'
  },

  // ==================== GRADE 9 (JUNIOR SCHOOL — KJSEA READINESS) ====================
  {
    id: 'g9-exp-mat-01', grade: 'Grade 9', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Algebra: Simultaneous Equations', subStrand: 'Elimination & Substitution Methods',
    learningObjective: 'Solve simultaneous linear equations in two unknowns.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 9 Mathematics Curriculum Design — Algebra',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 3,
    prompt: 'Solve the simultaneous equations: 2x + y = 11 and x - y = 4.',
    options: ['x = 5, y = 1', 'x = 4, y = 3', 'x = 6, y = -1', 'x = 5, y = 2'],
    correctIndex: 0, correctAnswer: 'x = 5, y = 1',
    explanation: 'Add both equations: 3x = 15 => x = 5. Substitute into x - y = 4: 5 - y = 4 => y = 1.'
  },
  {
    id: 'g9-exp-mat-02', grade: 'Grade 9', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Algebra: Quadratic Expressions', subStrand: 'Factorisation & Roots',
    learningObjective: 'Factorise monic quadratic expressions of the form x² + bx + c.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 9 Mathematics Curriculum Design — Algebra',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Factorise completely: x² - 7x + 12',
    options: ['(x - 3)(x - 4)', '(x + 3)(x + 4)', '(x - 2)(x - 6)', '(x - 3)(x + 4)'],
    correctIndex: 0, correctAnswer: '(x - 3)(x - 4)',
    explanation: 'Two numbers whose sum is -7 and product is +12 are -3 and -4: (x - 3)(x - 4).'
  },
  {
    id: 'g9-exp-mat-03', grade: 'Grade 9', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Geometry: Trigonometry I', subStrand: 'Trigonometric Ratios in Right Triangles',
    learningObjective: 'Apply sine, cosine, and tangent ratios in right-angled triangles.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 9 Mathematics Curriculum Design — Trigonometry',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'In a right-angled triangle, the side opposite angle θ is 6 cm and the hypotenuse is 10 cm. What is the exact value of sin(θ)?',
    options: ['0.6', '0.8', '0.75', '1.67'],
    correctIndex: 0, correctAnswer: '0.6',
    explanation: 'sin(θ) = Opposite / Hypotenuse = 6 / 10 = 0.6.'
  },
  {
    id: 'g9-exp-mat-04', grade: 'Grade 9', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Matrices', subStrand: 'Matrix Addition and Determinant',
    learningObjective: 'Compute the determinant of a 2×2 matrix.',
    termBand: 'Term 3', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 9 Mathematics Curriculum Design — Matrices',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Challenge', type: 'numerical', marks: 2,
    prompt: 'Find the determinant of the 2×2 matrix [[5, 2], [3, 4]].',
    correctAnswer: '14', acceptedAnswers: ['14'], tolerance: 0.01,
    explanation: 'det = (5 × 4) - (2 × 3) = 20 - 6 = 14.'
  },
  {
    id: 'g9-exp-mat-05', grade: 'Grade 9', subject: 'Mathematics', subjectKey: 'js-math',
    strand: 'Probability', subStrand: 'Experimental & Theoretical Probability',
    learningObjective: 'Compute theoretical probability of single events.',
    termBand: 'Term 3', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 9 Mathematics Curriculum Design — Probability',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'short-answer', marks: 2,
    prompt: 'A bag contains 3 red balls, 5 blue balls, and 2 green balls. If one ball is drawn at random, what is the probability of picking a blue ball as a simplified fraction?',
    correctAnswer: '1/2', acceptedAnswers: ['1/2', '0.5', '5/10', '50%'],
    explanation: 'Total balls = 3 + 5 + 2 = 10. P(blue) = 5/10 = 1/2.'
  },
  {
    id: 'g9-exp-sci-01', grade: 'Grade 9', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Force & Energy: Electricity', subStrand: "Ohm's Law",
    learningObjective: "Calculate current, voltage, or resistance using V = I × R.",
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 9 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A potential difference of 12 V is applied across a resistor of 4 Ω. Using Ohm’s Law (V = IR), calculate the current flowing through the resistor in Amperes (A).',
    correctAnswer: '3', acceptedAnswers: ['3', '3 A', '3A'], tolerance: 0.01,
    explanation: 'I = V / R = 12 V / 4 Ω = 3 A.'
  },
  {
    id: 'g9-exp-sci-02', grade: 'Grade 9', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Matter: Atomic Structure', subStrand: 'Periodic Table & Sub-atomic Particles',
    learningObjective: 'Determine atomic number, mass number, and electron configuration of the first 20 elements.',
    termBand: 'Term 1', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 9 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Magnesium has an atomic number of 12. What is its correct electron arrangement (configuration)?',
    options: ['2.8.2', '2.6.4', '2.8.1', '2.8.8.2'],
    correctIndex: 0, correctAnswer: '2.8.2',
    explanation: 'Shell 1 holds 2 electrons, Shell 2 holds 8 electrons, and the remaining 2 occupy Shell 3 -> 2.8.2.'
  },
  {
    id: 'g9-exp-sci-03', grade: 'Grade 9', subject: 'Integrated Science', subjectKey: 'js-science',
    strand: 'Living Things: Ecology', subStrand: 'Food Chains and Energy Flow',
    learningObjective: 'Sequence trophic levels from producer to tertiary consumer.',
    termBand: 'Term 3', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 9 Integrated Science Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'ordering', marks: 4,
    prompt: 'Arrange this Kenyan savannah food chain in order of energy flow (from producer to apex predator):',
    items: ['Lion', 'Grass', 'Zebra', 'Vulture (decomposer/scavenger)'],
    correctOrder: ['Grass', 'Zebra', 'Lion', 'Vulture (decomposer/scavenger)'],
    explanation: 'Energy flows from Grass (producer) -> Zebra (primary consumer) -> Lion (secondary/apex consumer) -> Vulture (scavenger).'
  },
  {
    id: 'g9-exp-kis-01', grade: 'Grade 9', subject: 'Kiswahili Sanifu', subjectKey: 'js-kiswahili',
    strand: 'Sarufi: Kauli za Vitenzi', subStrand: 'Kauli ya Kutendwa na Kutendea',
    learningObjective: 'Kubadilisha sentensi kutoka kauli ya kutenda hadi kauli ya kutendwa.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 9 Kiswahili Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Andika sentensi hii katika kauli ya kutendwa: "Mwalimu alipongeza mwanafunzi."',
    options: [
      'Mwanafunzi alipongezwa na mwalimu.',
      'Mwalimu alipongezeka na mwanafunzi.',
      'Mwanafunzi alipongezea mwalimu.',
      'Mwalimu alipongezana na mwanafunzi.'
    ],
    correctIndex: 0, correctAnswer: 'Mwanafunzi alipongezwa na mwalimu.',
    explanation: 'Katika kauli ya kutendwa, yambwa ("mwanafunzi") huwa kiima na kitenzi hupata kiambishi -w- ("alipongezwa").'
  },

  // ==================== GRADE 10 (SENIOR SCHOOL ENTRY — CORE + PATHWAYS) ====================
  {
    id: 'g10-exp-mat-01', grade: 'Grade 10', pathway: 'STEM', subject: 'Advanced Mathematics', subjectKey: 'sn-advanced-maths',
    strand: 'Algebra: Surds & Logarithms', subStrand: 'Rationalising Denominators',
    learningObjective: 'Simplify surds and rationalise monomial and binomial denominators.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 10 Senior School Mathematics Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Simplify 6 / √3 by rationalising the denominator.',
    options: ['2√3', '3√2', '6√3', '√18 / 3'],
    correctIndex: 0, correctAnswer: '2√3',
    explanation: '(6 / √3) × (√3 / √3) = 6√3 / 3 = 2√3.'
  },
  {
    id: 'g10-exp-mat-02', grade: 'Grade 10', pathway: 'STEM', subject: 'Advanced Mathematics', subjectKey: 'sn-advanced-maths',
    strand: 'Calculus Foundations', subStrand: 'Gradient of a Polynomial Curve',
    learningObjective: 'Apply the power rule to find the gradient of quadratic functions.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 10 Senior School Mathematics Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Given y = 3x² - 4x + 5, find the gradient dy/dx of the curve at the point where x = 2.',
    correctAnswer: '8', acceptedAnswers: ['8'], tolerance: 0.01,
    explanation: 'dy/dx = 6x - 4. At x = 2, dy/dx = 6(2) - 4 = 8.'
  },
  {
    id: 'g10-exp-chem-01', grade: 'Grade 10', pathway: 'STEM', subject: 'Chemistry', subjectKey: 'sn-chemistry',
    strand: 'The Mole Concept', subStrand: 'Molar Mass & Moles Calculation',
    learningObjective: 'Calculate number of moles from mass and relative formula mass.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 10 Senior School Chemistry Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Calculate the number of moles in 20 g of Sodium Hydroxide (NaOH). (Relative atomic masses: Na = 23, O = 16, H = 1).',
    correctAnswer: '0.5', acceptedAnswers: ['0.5', '0.5 mol', '0.5 moles', '1/2'], tolerance: 0.01,
    explanation: 'Molar mass of NaOH = 23 + 16 + 1 = 40 g/mol. Moles = 20 / 40 = 0.5 moles.'
  },
  {
    id: 'g10-exp-chem-02', grade: 'Grade 10', pathway: 'STEM', subject: 'Chemistry', subjectKey: 'sn-chemistry',
    strand: 'Chemical Bonding', subStrand: 'Ionic vs Covalent Bonding',
    learningObjective: 'Distinguish properties of ionic and simple molecular covalent compounds.',
    termBand: 'Term 2', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 10 Senior School Chemistry Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'true-false', marks: 1,
    prompt: 'True or False: Solid sodium chloride (NaCl) conducts electricity readily because its ions are free to move in the solid crystal lattice.',
    options: ['True', 'False'], correctIndex: 1, correctAnswer: 'False',
    explanation: 'In solid NaCl, ions are held in fixed lattice positions. It only conducts electricity when molten or dissolved in water.'
  },
  {
    id: 'g10-exp-phy-01', grade: 'Grade 10', pathway: 'STEM', subject: 'Physics', subjectKey: 'sn-physics',
    strand: 'Mechanics: Linear Motion', subStrand: 'Equations of Uniform Acceleration',
    learningObjective: 'Calculate displacement and velocity using equations of uniformly accelerated motion.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 10 Senior School Physics Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A matatu starts from rest (u = 0 m/s) and accelerates uniformly at 2.5 m/s² for 8 seconds. Calculate its final velocity in m/s.',
    correctAnswer: '20', acceptedAnswers: ['20', '20 m/s', '20m/s'], tolerance: 0.01,
    explanation: 'v = u + at = 0 + (2.5 × 8) = 20 m/s.'
  },
  {
    id: 'g10-exp-phy-02', grade: 'Grade 10', pathway: 'STEM', subject: 'Physics', subjectKey: 'sn-physics',
    strand: 'Mechanics: Newton’s Laws', subStrand: 'Momentum & Impulse',
    learningObjective: 'Apply Newton’s Second Law (F = ma) in quantitative mechanics problems.',
    termBand: 'Term 2', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 10 Senior School Physics Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A resultant force of 60 N acts on a trolley of mass 15 kg. Calculate the acceleration produced in m/s².',
    correctAnswer: '4', acceptedAnswers: ['4', '4 m/s2', '4 m/s²'], tolerance: 0.01,
    explanation: 'By Newton’s Second Law, a = F / m = 60 / 15 = 4 m/s².'
  },
  {
    id: 'g10-exp-ict-01', grade: 'Grade 10', pathway: 'STEM', subject: 'Computer Studies & ICT', subjectKey: 'sn-computer',
    strand: 'Data Representation', subStrand: 'Binary to Decimal Conversion',
    learningObjective: 'Convert unsigned binary integers into base-10 decimal equivalents.',
    termBand: 'Term 1', cognitiveLevel: 'Application',
    sourceReference: 'KICD Grade 10 Senior School Computer Studies Curriculum Design',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Convert the 8-bit binary number 00101101₂ to its decimal (base-10) equivalent.',
    correctAnswer: '45', acceptedAnswers: ['45'], tolerance: 0.01,
    explanation: '00101101₂ = 32 + 8 + 4 + 1 = 45₁₀.'
  },
  {
    id: 'g10-exp-eng-01', grade: 'Grade 10', pathway: 'Core', subject: 'English (Senior Core — Grade 10)', subjectKey: 'g10-english',
    strand: 'Critical Reading & Comprehension', subStrand: 'Tone, Inference & Summary Writing',
    learningObjective: 'Distinguish objective reporting from persuasive bias in non-fiction passages.',
    termBand: 'Term 1', cognitiveLevel: 'Analysis',
    sourceReference: 'KICD Grade 10 Senior School Compulsory Core English',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Which feature best indicates that a newspaper article is an objective news report rather than an opinion column?',
    options: [
      'Balanced attribution to multiple verifiable sources without emotive adjectives',
      'Frequent use of first-person appeals and exclamation marks',
      'Rhetorical questions urging readers to reject one viewpoint',
      'Relying solely on anonymous social media rumours'
    ],
    correctIndex: 0, correctAnswer: 'Balanced attribution to multiple verifiable sources without emotive adjectives',
    explanation: 'Objective reporting presents verifiable facts and multiple viewpoints in neutral language.'
  },
  {
    id: 'g10-exp-kis-01', grade: 'Grade 10', pathway: 'Core', subject: 'Kiswahili (Senior Core — Grade 10)', subjectKey: 'g10-kiswahili',
    strand: 'Fasihi Andishi na Isimujamii', subStrand: 'Sajili ya Mahakamani na Bungeni',
    learningObjective: 'Kutambua sifa za sajili rasmi katika miktadha ya kisheria na kiutawala.',
    termBand: 'Term 2', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Grade 10 Senior School Compulsory Core Kiswahili',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Ni sifa ipi hubainisha sajili ya mahakamani katika Kiswahili?',
    options: [
      'Matumizi ya istilahi za kisheria kama "mshtakiwa", "ushahidi", na "hukumu" kwa lugha rasmi',
      'Matumizi ya lugha ya mitaani (Sheng) na mzaha mwingi',
      'Kutotumia vifungu vya sheria au ushahidi wowote',
      'Kuandika mashairi ya kimapenzi badala ya kumbukumbu'
    ],
    correctIndex: 0, correctAnswer: 'Matumizi ya istilahi za kisheria kama "mshtakiwa", "ushahidi", na "hukumu" kwa lugha rasmi',
    explanation: 'Sajili ya mahakamani hutumia lugha rasmi, istilahi maalum za kisheria, na rejeleo la vifungu vya katiba na sheria.'
  },
  {
    id: 'g10-exp-csl-01', grade: 'Grade 10', pathway: 'Core', subject: 'Community Service Learning (Grade 10)', subjectKey: 'g10-csl',
    strand: 'Civic Engagement & Project Cycle', subStrand: 'Needs Assessment & Action Planning',
    learningObjective: 'Sequence the stages of a KICD Community Service Learning (CSL) project.',
    termBand: 'Term 1', cognitiveLevel: 'Comprehension',
    sourceReference: 'KICD Senior School Community Service Learning (CSL) Framework',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Standard', type: 'ordering', marks: 4,
    prompt: 'Arrange the four core stages of a Kenyan Senior School Community Service Learning (CSL) project in logical order:',
    items: [
      'Project implementation with community partners',
      'Community needs identification and research',
      'Reflection, impact evaluation, and reporting',
      'Action planning, budgeting, and ethical approval'
    ],
    correctOrder: [
      'Community needs identification and research',
      'Action planning, budgeting, and ethical approval',
      'Project implementation with community partners',
      'Reflection, impact evaluation, and reporting'
    ],
    explanation: 'A valid KICD CSL project begins with Needs Identification -> Planning -> Implementation -> Reflection & Evaluation.'
  },
  {
    id: 'g10-exp-csl-02', grade: 'Grade 10', pathway: 'Core', subject: 'Community Service Learning (Grade 10)', subjectKey: 'g10-csl',
    strand: 'Environmental Stewardship', subStrand: 'Action Proposal Writing',
    learningObjective: 'Draft a structured community intervention proposal addressing a local Kenyan need.',
    termBand: 'Term 3', cognitiveLevel: 'Synthesis',
    sourceReference: 'KICD Senior School Community Service Learning (CSL) Framework',
    validationStatus: 'kicd_framework_aligned_internal_qa',
    difficulty: 'Challenge', type: 'written', marks: 4, requiresManualReview: true,
    prompt: 'Design a short Community Service Learning (CSL) action plan to reduce plastic waste around your local market or school compound. Clearly state: (1) the problem statement, (2) two measurable objectives, (3) community stakeholders involved, and (4) how impact will be evaluated.',
    modelAnswer: 'Problem: Unmanaged single-use plastics clogging drains. Objectives: Place 6 labelled sorting bins and achieve 80% weekly sorting compliance in 4 weeks. Stakeholders: School eco-club, county environment officer, market committee. Evaluation: Weekly weight audit of recycled plastic and drain inspection log.',
    rubric: '1 mark per component: clear local problem, 2 measurable objectives, realistic stakeholders, concrete evaluation metric.',
    explanation: 'Effective CSL proposals align measurable actions with community ownership and verifiable evidence of impact.'
  }
];

module.exports = { G6_G10_EXPANSION_QUESTIONS };

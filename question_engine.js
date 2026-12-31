// =============================================================================
// MYRO QUESTION & QUIZ ENGINE 2.0 (KICD CBC / KNEC ALIGNED)
// Supports: MCQ, Numerical, Short Answer, Worked Solutions, Gap Fill, Science Data,
// Dynamic Parametric Calculations, Progressive Hints, 2-Attempt Mechanics & Shuffling
// =============================================================================

const fs = require('fs');

// Master Curated Question Bank
const MASTER_QUESTIONS = [
  // --- MATHEMATICS (Algebra, Commercial Arithmetic, Geometry, Quadratics) ---
  {
    id: 'ke-math-01',
    subjectId: 'maths',
    subject: 'Mathematics',
    grade: 'Grade 8',
    strand: 'Algebra',
    topicId: 'math-linear-eq',
    topicTitle: 'Linear Equations in One Unknown',
    skillId: 'sk-lin-1a',
    skillName: 'Eliminating denominators using LCM',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Solve for x in the equation:\n\n\\frac{2x - 3}{4} = \\frac{x + 5}{3}',
    options: [
      'x = \\frac{29}{2} \\text{ (or } 14.5 \\text{)}',
      'x = 11',
      'x = 7',
      'x = \\frac{23}{5}'
    ],
    correctIndex: 0,
    correctAnswer: 'x = 29/2 (or 14.5)',
    wrongExplanations: [
      'Correct! Cross-multiplying gives 3(2x - 3) = 4(x + 5) => 6x - 9 = 4x + 20 => 2x = 29 => x = 14.5.',
      'Incorrect. Did you multiply 4 by 5 and forget to multiply 3 by -3?',
      'Incorrect. Remember to multiply both sides by the common denominator 12.',
      'Incorrect. Check your algebraic expansion on the right-hand side.'
    ],
    hint1: 'Find the Lowest Common Multiple (LCM) of denominators 4 and 3, which is 12.',
    hint2: 'Multiply both sides by 12: 3(2x - 3) = 4(x + 5). Expand and collect like terms.',
    explanation: 'Multiply both sides by 12: 3(2x - 3) = 4(x + 5). Expanding gives 6x - 9 = 4x + 20. Subtract 4x from both sides: 2x - 9 = 20. Add 9 to both sides: 2x = 29, therefore x = 29/2 = 14.5.',
    xpReward: 25
  },
  {
    id: 'ke-math-02',
    subjectId: 'maths',
    subject: 'Mathematics',
    grade: 'Grade 8',
    strand: 'Numbers & Business',
    topicId: 'math-commercial',
    topicTitle: 'Commercial Arithmetic & Financial Literacy',
    skillId: 'sk-com-1a',
    skillName: 'Calculating percentage profit on cost price',
    difficulty: 'Foundation',
    type: 'numerical',
    prompt: 'A trader in Nakuru bought a bag of maize for KES 3,200 and later sold it at KES 4,000. Calculate the percentage profit made by the trader.',
    correctAnswer: '25',
    unit: '%',
    acceptedAnswers: ['25', '25%', '25 percent'],
    hint1: 'Profit = Selling Price - Cost Price. Calculate the profit first.',
    hint2: 'Percentage Profit = (Profit / Cost Price) × 100%. Ensure you divide by KES 3,200, not KES 4,000.',
    explanation: 'Profit = KES 4,000 - KES 3,200 = KES 800. Percentage Profit = (800 / 3,200) × 100% = (1/4) × 100% = 25%.',
    xpReward: 20
  },
  {
    id: 'ke-math-03',
    subjectId: 'maths',
    subject: 'Mathematics',
    grade: 'Grade 8',
    strand: 'Algebra',
    topicId: 'math-quadratics',
    topicTitle: 'Quadratic Expressions & Factoring',
    skillId: 'sk-quad-1b',
    skillName: 'Solving quadratic equations by factoring',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Solve the quadratic equation:\n\nx^2 - 5x + 6 = 0',
    options: [
      'x = 2 \\text{ or } x = 3',
      'x = -2 \\text{ or } x = -3',
      'x = 1 \\text{ or } x = 6',
      'x = -1 \\text{ or } x = -6'
    ],
    correctIndex: 0,
    correctAnswer: 'x = 2 or x = 3',
    hint1: 'Find two factors of +6 that add up to the middle coefficient -5.',
    hint2: 'The factor pair is (-2) and (-3). Factor into (x - 2)(x - 3) = 0 and apply the null-factor law.',
    explanation: 'Factoring the trinomial gives (x - 2)(x - 3) = 0. By the null-factor law, either x - 2 = 0 => x = 2, or x - 3 = 0 => x = 3.',
    xpReward: 25
  },
  {
    id: 'ke-math-04',
    subjectId: 'maths',
    subject: 'Mathematics',
    grade: 'Grade 8',
    strand: 'Measurement & Geometry',
    topicId: 'math-mensuration',
    topicTitle: 'Surface Area & Volume of Cylinders',
    skillId: 'sk-cyl-1a',
    skillName: 'Calculating cylinder volume in real-world contexts',
    difficulty: 'Advanced',
    type: 'numerical',
    prompt: 'A cylindrical water tank in Eldoret has a radius of 1.4 m and a height of 3 m. Using \\pi = \\frac{22}{7}, calculate the capacity of the tank in cubic metres (m³).',
    correctAnswer: '18.48',
    unit: 'm³',
    acceptedAnswers: ['18.48', '18.48 m3', '18.48m³'],
    hint1: 'The volume formula for a cylinder is V = π × r² × h.',
    hint2: 'r = 1.4 m, so r² = 1.96 m². Multiply (22/7) × 1.96 × 3.',
    explanation: 'V = π × r² × h = (22/7) × (1.4)² × 3 = (22/7) × 1.96 × 3 = 22 × 0.28 × 3 = 18.48 m³.',
    xpReward: 30
  },
  {
    id: 'ke-math-05',
    subjectId: 'maths',
    subject: 'Mathematics',
    grade: 'Grade 8',
    strand: 'Numbers',
    topicId: 'math-ratios',
    topicTitle: 'Ratio & Proportion',
    skillId: 'sk-rat-1a',
    skillName: 'Dividing quantities in a given ratio',
    difficulty: 'Foundation',
    type: 'short-answer',
    prompt: 'Two agricultural partners share a profit of KES 72,000 in the ratio 5 : 3. What is the share of the partner who receives the larger portion in KES?',
    correctAnswer: '45000',
    unit: 'KES',
    acceptedAnswers: ['45000', '45,000', 'KES 45000', 'KES 45,000'],
    hint1: 'Total ratio parts = 5 + 3 = 8 parts. Find the value of one part.',
    hint2: '1 part = KES 72,000 / 8 = KES 9,000. Larger portion is 5 parts.',
    explanation: 'Total parts = 5 + 3 = 8. One part = KES 72,000 / 8 = KES 9,000. Larger share = 5 × KES 9,000 = KES 45,000.',
    xpReward: 20
  },

  // --- INTEGRATED SCIENCE (Circuits, Cells, Acids & Bases, Energy) ---
  {
    id: 'ke-sci-01',
    subjectId: 'science',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    strand: 'Physical Sciences',
    topicId: 'sci-electricity',
    topicTitle: 'Electric Circuits & Ohm\'s Law',
    skillId: 'sk-ohm-1a',
    skillName: 'Calculating current using Ohm\'s Law',
    difficulty: 'Foundation',
    type: 'numerical',
    prompt: 'In a science laboratory circuit, an electric lamp with a resistance of 15 \\Omega is connected to a 6 V battery. Calculate the electric current flowing through the lamp in Amperes (A).',
    correctAnswer: '0.4',
    unit: 'A',
    acceptedAnswers: ['0.4', '0.4A', '0.4 A', '0.40'],
    hint1: 'Recall Ohm\'s Law: V = I × R, where V is voltage, I is current, and R is resistance.',
    hint2: 'Rearrange for current: I = V / R. Divide 6 V by 15 Ω.',
    explanation: 'Using Ohm\'s Law: I = V / R = 6 / 15 = 2 / 5 = 0.4 A.',
    xpReward: 20
  },
  {
    id: 'ke-sci-02',
    subjectId: 'science',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    strand: 'Life Sciences',
    topicId: 'sci-cells',
    topicTitle: 'Cell Biology & Organelles',
    skillId: 'sk-cel-1a',
    skillName: 'Distinguishing plant and animal cell structures',
    difficulty: 'Foundation',
    type: 'multiple-choice',
    prompt: 'Which of the following cellular organelles is present in plant cells for photosynthesis but is absent in animal cells?',
    options: [
      'Chloroplast',
      'Mitochondria',
      'Cell membrane',
      'Nucleus'
    ],
    correctIndex: 0,
    correctAnswer: 'Chloroplast',
    wrongExplanations: [
      'Correct! Chloroplasts contain chlorophyll to trap sunlight for photosynthesis.',
      'Incorrect. Both plant and animal cells possess mitochondria for cellular respiration.',
      'Incorrect. Both plant and animal cells have a cell membrane.',
      'Incorrect. Both plant and animal cells have a nucleus containing genetic DNA.'
    ],
    hint1: 'Think about the organelle containing the green pigment chlorophyll.',
    hint2: 'Animal cells cannot photosynthesize and therefore lack this specific structure.',
    explanation: 'Chloroplasts contain chlorophyll, which captures light energy for photosynthesis. Animal cells do not photosynthesize and lack chloroplasts and cellulose cell walls.',
    xpReward: 20
  },
  {
    id: 'ke-sci-03',
    subjectId: 'science',
    subject: 'Integrated Science',
    grade: 'Grade 8',
    strand: 'Chemical Sciences',
    topicId: 'sci-acids',
    topicTitle: 'Acids, Bases & Indicators',
    skillId: 'sk-aci-1a',
    skillName: 'Interpreting pH scale and indicator color changes',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'A soil sample from a tea plantation in Kericho turns red litmus paper blue and has a pH of 8.5. How is this soil classified?',
    options: [
      'Alkaline (Basic)',
      'Acidic',
      'Neutral',
      'Strongly Acidic'
    ],
    correctIndex: 0,
    correctAnswer: 'Alkaline (Basic)',
    wrongExplanations: [
      'Correct! A pH greater than 7 and turning red litmus blue indicates an alkaline (basic) substance.',
      'Incorrect. Acidic substances turn blue litmus red and have pH < 7.',
      'Incorrect. Neutral substances have pH = 7 and do not change litmus paper.',
      'Incorrect. A pH of 8.5 is basic, not acidic.'
    ],
    hint1: 'On the pH scale: pH < 7 is acidic, pH = 7 is neutral, and pH > 7 is alkaline.',
    hint2: 'Substances that turn red litmus paper blue are bases/alkalis.',
    explanation: 'A pH value of 8.5 is above 7.0, and the ability to turn red litmus blue is a definitive characteristic of basic/alkaline substances.',
    xpReward: 20
  },

  // --- AGRICULTURE & NUTRITION (Soil Conservation, Animal Nutrition, Crop Pests) ---
  {
    id: 'ke-agri-01',
    subjectId: 'agriculture',
    subject: 'Agriculture & Nutrition',
    grade: 'Grade 8',
    strand: 'Soil Conservation',
    topicId: 'agri-soil',
    topicTitle: 'Soil Conservation & Water Harvesting',
    skillId: 'sk-agr-1a',
    skillName: 'Selecting appropriate soil erosion control techniques',
    difficulty: 'Foundation',
    type: 'multiple-choice',
    prompt: 'On a steep agricultural hillside in Murang\'a County, which soil conservation structure is most effective for reducing water runoff velocity and retaining topsoil?',
    options: [
      'Terracing with fanya juu / fanya chini banks',
      'Clean weeding without mulching',
      'Over-grazing pasture slopes',
      'Downslope tillage furrows'
    ],
    correctIndex: 0,
    correctAnswer: 'Terracing with fanya juu / fanya chini banks',
    hint1: 'Consider structures specifically engineered to break slope length and trap surface runoff.',
    hint2: 'Fanya juu terraces involve throwing soil uphill to create ridges that stop erosion on steep slopes.',
    explanation: 'Terracing (including fanya juu and fanya chini) reduces the slope gradient, traps runoff water, and prevents fertile topsoil from being washed downhill.',
    xpReward: 20
  },
  {
    id: 'ke-agri-02',
    subjectId: 'agriculture',
    subject: 'Agriculture & Nutrition',
    grade: 'Grade 8',
    strand: 'Crop Production',
    topicId: 'agri-crops',
    topicTitle: 'Organic Farming & Crop Protection',
    skillId: 'sk-agr-2a',
    skillName: 'Applying natural pest management methods',
    difficulty: 'Intermediate',
    type: 'short-answer',
    prompt: 'What term describes the agricultural practice of alternating different crop families across successive seasons to break pest and disease cycles and preserve soil nutrients?',
    correctAnswer: 'crop rotation',
    acceptedAnswers: ['crop rotation', 'crop-rotation', 'crop rotation system'],
    hint1: 'This practice prevents pests specific to one family (e.g. solanaceae) from multiplying continuously.',
    hint2: 'Two words starting with C and R.',
    explanation: 'Crop rotation disrupts the life cycles of insect pests and soil-borne pathogens while replenishing soil nitrogen when legumes are rotated with cereals.',
    xpReward: 20
  },

  // --- SOCIAL STUDIES & CITIZENSHIP (Governance, East African Community) ---
  {
    id: 'ke-soc-01',
    subjectId: 'social-studies',
    subject: 'Social Studies & Citizenship',
    grade: 'Grade 8',
    strand: 'Citizenship & Governance',
    topicId: 'soc-governance',
    topicTitle: 'The Constitution of Kenya 2010 & Devolution',
    skillId: 'sk-soc-1a',
    skillName: 'Understanding the structure of devolved government',
    difficulty: 'Foundation',
    type: 'multiple-choice',
    prompt: 'Under the Constitution of Kenya 2010, into how many devolved County Governments is Kenya partitioned?',
    options: [
      '47 Counties',
      '40 Counties',
      '8 Provinces',
      '290 Constituencies'
    ],
    correctIndex: 0,
    correctAnswer: '47 Counties',
    hint1: 'The 2010 Constitution replaced the former 8 provinces with county governments.',
    hint2: 'The number corresponds to the 47 legally gazetted districts specified in the First Schedule.',
    explanation: 'The Constitution of Kenya (2010), First Schedule, establishes exactly 47 county governments, each led by an elected Governor and County Assembly.',
    xpReward: 20
  },

  // --- PRACTICAL & CAREER-RELATED SKILLS ---
  {
    id: 'ke-car-01',
    subjectId: 'career-skills',
    subject: 'Practical & Career-Related Skills',
    grade: 'Grade 8',
    strand: 'Financial Modeling',
    topicId: 'career-modeling',
    topicTitle: 'Spreadsheet Formulas & Budget Analysis',
    skillId: 'sk-car-1a',
    skillName: 'Constructing spreadsheet formula syntax',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'In Microsoft Excel or Google Sheets, which formula correctly calculates the sum of cells in column B from row 2 through row 15?',
    options: [
      '=SUM(B2:B15)',
      '=ADD(B2..B15)',
      '=TOTAL(B2-B15)',
      '=SUM(B2, B15)'
    ],
    correctIndex: 0,
    correctAnswer: '=SUM(B2:B15)',
    hint1: 'Spreadsheet formulas always start with an equals sign (=) and use a colon (:) for continuous cell ranges.',
    hint2: '=SUM(B2, B15) would only add two individual cells, not the full range.',
    explanation: '=SUM(B2:B15) adds all numbers from cell B2 continuously down to B15. The colon operator designates a contiguous rectangular cell block.',
    xpReward: 20
  }
];

// Parametric Numerical Question Generators
// Generates fresh numerical values, recalculates answers, hints, and explanations on each call
function generateParametricQuestion(topicId = 'math-linear-eq') {
  if (topicId === 'math-linear-eq') {
    // Generate equation: a * x + b = c
    const a = Math.floor(Math.random() * 5) + 2; // 2 to 6
    const x = Math.floor(Math.random() * 10) + 1; // 1 to 10
    const b = Math.floor(Math.random() * 15) + 1; // 1 to 15
    const c = a * x + b;

    return {
      id: 'gen-math-lin-' + Date.now(),
      subjectId: 'maths',
      subject: 'Mathematics',
      topicId: 'math-linear-eq',
      topicTitle: 'Linear Equations in One Unknown',
      type: 'numerical',
      prompt: `Solve for x in the equation:\n\n${a}x + ${b} = ${c}`,
      correctAnswer: String(x),
      acceptedAnswers: [String(x), `x = ${x}`, `x=${x}`],
      hint1: `Subtract ${b} from both sides of the equation.`,
      hint2: `After subtracting ${b}, divide both sides by ${a}.`,
      explanation: `Step 1: Subtract ${b} from both sides: ${a}x = ${c} - ${b} = ${c - b}.\nStep 2: Divide by ${a}: x = ${c - b} / ${a} = ${x}.`,
      xpReward: 25,
      isParametric: true
    };
  }

  if (topicId === 'sci-electricity') {
    // Ohm's law: V = I * R
    const i = Math.floor(Math.random() * 4) + 1; // 1 to 4 A
    const r = (Math.floor(Math.random() * 8) + 2) * 5; // 10 to 45 ohms
    const v = i * r;

    return {
      id: 'gen-sci-ohm-' + Date.now(),
      subjectId: 'science',
      subject: 'Integrated Science',
      topicId: 'sci-electricity',
      topicTitle: 'Electric Circuits & Ohm\'s Law',
      type: 'numerical',
      prompt: `A circuit has a resistance of ${r} \\Omega and is connected to a ${v} V DC power source. Calculate the electric current (I) in Amperes (A).`,
      correctAnswer: String(i),
      unit: 'A',
      acceptedAnswers: [String(i), `${i}A`, `${i} A`],
      hint1: 'Recall Ohm\'s Law: V = I × R.',
      hint2: `Divide voltage (${v} V) by resistance (${r} Ω).`,
      explanation: `Using Ohm's Law: I = V / R = ${v} / ${r} = ${i} A.`,
      xpReward: 25,
      isParametric: true
    };
  }

  if (topicId === 'math-commercial') {
    // Percentage profit
    const cost = (Math.floor(Math.random() * 8) + 2) * 500; // 1000 to 4500
    const profitPct = [10, 20, 25, 50][Math.floor(Math.random() * 4)];
    const profit = Math.round(cost * (profitPct / 100));
    const sp = cost + profit;

    return {
      id: 'gen-math-com-' + Date.now(),
      subjectId: 'maths',
      subject: 'Mathematics',
      topicId: 'math-commercial',
      topicTitle: 'Commercial Arithmetic & Financial Literacy',
      type: 'numerical',
      prompt: `A small business entrepreneur bought farm goods for KES ${cost.toLocaleString()} and sold them for KES ${sp.toLocaleString()}. Calculate the percentage profit.`,
      correctAnswer: String(profitPct),
      unit: '%',
      acceptedAnswers: [String(profitPct), `${profitPct}%`, `${profitPct} percent`],
      hint1: `Profit = KES ${sp.toLocaleString()} - KES ${cost.toLocaleString()} = KES ${profit.toLocaleString()}.`,
      hint2: `Percentage profit = (Profit / Cost Price) × 100% = (${profit} / ${cost}) × 100%.`,
      explanation: `Profit = KES ${sp.toLocaleString()} - KES ${cost.toLocaleString()} = KES ${profit.toLocaleString()}.\nPercentage Profit = (${profit} / ${cost}) × 100% = ${profitPct}%.`,
      xpReward: 25,
      isParametric: true
    };
  }

  return MASTER_QUESTIONS[0];
}

// Option Shuffler that preserves correctIndex and correctAnswer mapping
function shuffleOptions(question) {
  if (question.type !== 'multiple-choice' || !question.options) {
    return { ...question };
  }

  const correctOptionText = question.options[question.correctIndex];
  const indexedOptions = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
    wrongExplanation: question.wrongExplanations ? question.wrongExplanations[idx] : ''
  }));

  // Fisher-Yates shuffle
  for (let i = indexedOptions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexedOptions[i], indexedOptions[j]] = [indexedOptions[j], indexedOptions[i]];
  }

  const newCorrectIndex = indexedOptions.findIndex(o => o.isCorrect);

  return {
    ...question,
    options: indexedOptions.map(o => o.text),
    correctIndex: newCorrectIndex,
    correctAnswer: correctOptionText,
    wrongExplanations: indexedOptions.map(o => o.wrongExplanation)
  };
}

// Module export for Node.js server and client scripts
module.exports = {
  MASTER_QUESTIONS,
  generateParametricQuestion,
  shuffleOptions
};

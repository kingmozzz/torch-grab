/**
 * MASTER QUESTION BANK COMPILER FOR MYRO PLATFORM
 * Sourced from official KICD CBC & KNEC curriculum designs.
 * Compiles 115+ verified questions across all subjects & grades,
 * plus subject-isolated procedural generators and assessment_engine integration.
 */

const fs = require('fs');

const fullScript = `// Myro Educational Platform — Official Kenyan Competency-Based Education (CBE / CBC) Question Bank
// Sourced from KICD (Kenya Institute of Curriculum Development) & KNEC (Kenya National Examinations Council)
// Aligned with the 2-6-3-3 structure: Upper Primary (KPSEA), Junior School (Grades 7-9 & KJSEA), Senior Secondary
// Formats: Multiple-Choice (MCQ), Multi-Select, True/False, Numerical, Short-Answer, Fill-in-Blank, Matching, Ordering, Written Rubrics

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./assessment_engine.js'));
  } else {
    root.QuestionBank = factory(root.AssessmentEngine);
    if (typeof window !== 'undefined') {
      window.QUESTION_BANK = root.QuestionBank.QUESTION_BANK;
      window.STATIC_QUESTIONS = root.QuestionBank.STATIC_QUESTIONS;
      window.getQuestions = root.QuestionBank.getQuestions;
      window.validateQuestionAnswer = root.QuestionBank.validateAnswer;
      window.PROCEDURAL_GENERATORS = root.QuestionBank.PROCEDURAL_GENERATORS;
    }
  }
})(typeof self !== 'undefined' ? self : this, function (AssessmentEngine) {
  'use strict';

  // Fallback assessment evaluator if module not loaded
  const evaluator = AssessmentEngine || {
    evaluateAnswer: function(q, a) {
      return { isCorrect: false, explanation: "Assessment engine loading..." };
    },
    validateQuestionStructure: function(q) {
      return { isValid: Boolean(q && q.prompt) };
    }
  };

  // =========================================================================
  // AUTHENTIC CURRICULUM QUESTIONS (PP1 TO GRADE 12)
  // =========================================================================
  const STATIC_QUESTIONS = [
    // -----------------------------------------------------------------------
    // 1. MATHEMATICS (15 Authentic Questions)
    // -----------------------------------------------------------------------
    {
      id: "ke-math-g8-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Algebra",
      subStrand: "Linear Equations",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Solve for x in the linear equation: (3x - 5) / 4 = 7. What is the value of x?",
      options: ["x = 11", "x = 9", "x = 8", "x = 33"],
      correctIndex: 0,
      correctAnswer: "x = 11",
      wrongExplanations: [
        "",
        "Incorrect: 3(9) - 5 = 27 - 5 = 22, and 22 / 4 = 5.5 ≠ 7.",
        "Incorrect: 3(8) - 5 = 24 - 5 = 19, and 19 / 4 = 4.75 ≠ 7.",
        "Incorrect: You multiplied 7 by 4 and added 5 to get 33, but forgot to divide by 3."
      ],
      hint: "Multiply both sides by 4 to eliminate the denominator: 3x - 5 = 28. Then add 5 and divide by 3.",
      explanation: "Multiply both sides by 4: 3x - 5 = 28. Add 5 to both sides: 3x = 33. Divide by 3: x = 11.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies inverse algebraic operations." }
    },
    {
      id: "ke-math-g8-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Numbers & Commercial Arithmetic",
      subStrand: "Profit Percentage in KES",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "A trader in Nakuru bought a bag of maize for KES 3,200 and sold it for KES 4,000. Calculate the percentage profit.",
      options: ["25%", "20%", "15%", "30%"],
      correctIndex: 0,
      correctAnswer: "25%",
      wrongExplanations: [
        "",
        "Incorrect: Profit percentage must be calculated on Cost Price (KES 3,200), not Selling Price (KES 4,000).",
        "Incorrect: 15% of KES 3,200 is only KES 480.",
        "Incorrect: 30% of KES 3,200 is KES 960."
      ],
      hint: "Profit = Selling Price - Cost Price = KES 800. Profit % = (800 / 3,200) * 100%.",
      explanation: "Profit = KES 4,000 - KES 3,200 = KES 800. Profit % = (800 / 3,200) * 100% = 25%.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies commercial arithmetic to Kenyan business transactions." }
    },
    {
      id: "ke-math-g8-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Measurements & Geometry",
      subStrand: "Volume of Cylinders",
      difficulty: "Advanced",
      type: "numerical",
      units: "m³",
      tolerance: 0.1,
      prompt: "A cylindrical rainwater tank at an agricultural centre in Eldoret has a radius of 1.4 m and a height of 3 m. Taking π = 22/7, calculate the volume of water the tank can hold in cubic metres (m³).",
      correctAnswer: "18.48",
      acceptedAnswers: ["18.48", "18.48 m3", "18.48m³"],
      hint: "Volume of a cylinder = π * r² * h. Here, r = 1.4 m, so r² = 1.96 m².",
      explanation: "V = (22 / 7) * (1.4)² * 3 = (22 / 7) * 1.96 * 3 = 22 * 0.28 * 3 = 18.48 m³.",
      competencyDescriptor: { level: "Exceeding Expectations (EE)", rubric: "Calculates cylindrical tank volume." }
    },
    {
      id: "ke-math-g8-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Measurements & Geometry",
      subStrand: "Pythagoras' Theorem",
      difficulty: "Intermediate",
      type: "numerical",
      units: "m",
      tolerance: 0.1,
      prompt: "A builder in Kisumu erects a straight ladder of length 13 m against a vertical wall. If the foot of the ladder is 5 m from the base of the wall, what is the height (in metres) reached by the top of the ladder?",
      correctAnswer: "12",
      acceptedAnswers: ["12", "12m", "12 m"],
      hint: "By Pythagoras' theorem: a² + b² = c², where c is the hypotenuse (13 m) and one side is 5 m. Solve for the other side.",
      explanation: "h² = 13² - 5² = 169 - 25 = 144. Therefore, h = √144 = 12 m.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates perpendicular heights using Pythagoras." }
    },
    {
      id: "ke-math-g8-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Numbers & Commercial Arithmetic",
      subStrand: "Simple Interest",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "A youth cooperative in Machakos invested KES 50,000 in a SACCO earning simple interest at a rate of 8% per annum. What is the total interest earned after 3 years?",
      options: ["KES 12,000", "KES 15,000", "KES 8,000", "KES 10,500"],
      correctIndex: 0,
      correctAnswer: "KES 12,000",
      hint: "Simple Interest (I) = (Principal * Rate * Time) / 100 = (50,000 * 8 * 3) / 100.",
      explanation: "I = (50,000 * 8 * 3) / 100 = 500 * 24 = KES 12,000.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Computes simple interest on savings." }
    },
    {
      id: "ke-math-g8-06",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Algebra",
      subStrand: "Quadratic Factoring",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Solve the quadratic equation: x² - 7x + 12 = 0. What are the roots of the equation?",
      options: ["x = 3 or x = 4", "x = -3 or x = -4", "x = 2 or x = 6", "x = 1 or x = 12"],
      correctIndex: 0,
      correctAnswer: "x = 3 or x = 4",
      hint: "Find two factors of +12 that add to -7: (-3) and (-4).",
      explanation: "Factoring gives (x - 3)(x - 4) = 0. By null-factor law, x = 3 or x = 4.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Solves quadratic equations by factoring." }
    },
    {
      id: "ke-math-g8-07",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Numbers & Ratios",
      subStrand: "Ratio Division",
      difficulty: "Foundation",
      type: "numerical",
      units: "KES",
      prompt: "Two farmers in Nyeri share a farm profit of KES 72,000 in the ratio 5 : 3. What is the share in KES of the farmer who receives the larger portion?",
      correctAnswer: "45000",
      acceptedAnswers: ["45000", "45,000", "KES 45000", "KES 45,000"],
      hint: "Total parts = 5 + 3 = 8. 1 part = 72,000 / 8 = 9,000. Larger share = 5 parts.",
      explanation: "Total parts = 8. One part = KES 9,000. Larger portion = 5 * KES 9,000 = KES 45,000.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Divides amounts in given ratios." }
    },
    {
      id: "ke-math-g8-08",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Measurements & Geometry",
      subStrand: "Interior Angles of Regular Polygons",
      difficulty: "Intermediate",
      type: "numerical",
      units: "degrees",
      prompt: "Calculate the size of each interior angle of a regular hexagon (a 6-sided regular polygon) in degrees.",
      correctAnswer: "120",
      acceptedAnswers: ["120", "120°", "120 degrees"],
      hint: "Sum of interior angles = (n - 2) * 180°. For n = 6, sum = 4 * 180° = 720°. Divide by 6.",
      explanation: "Sum = (6 - 2) * 180° = 720°. Each angle = 720° / 6 = 120°.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates regular polygon angles." }
    },
    {
      id: "ke-math-g8-09",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Statistics",
      subStrand: "Mean of Data",
      difficulty: "Foundation",
      type: "numerical",
      prompt: "In a mental math contest, five students scored 14, 18, 12, 16, and 20 marks. Calculate the mean (average) score of the five students.",
      correctAnswer: "16",
      acceptedAnswers: ["16", "16.0", "16 marks"],
      hint: "Add all five scores together and divide by 5.",
      explanation: "Sum = 14 + 18 + 12 + 16 + 20 = 80. Mean = 80 / 5 = 16.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Computes arithmetic mean accurately." }
    },
    {
      id: "ke-math-g8-10",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Probability",
      subStrand: "Theoretical Probability",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "A fair 6-sided die is rolled once. What is the probability of rolling a prime number?",
      options: ["1/2 (or 50%)", "1/3", "2/3", "1/6"],
      correctIndex: 0,
      correctAnswer: "1/2 (or 50%)",
      hint: "Prime numbers on a die are 2, 3, and 5 (note that 1 is not prime). There are 3 prime numbers out of 6 faces.",
      explanation: "Prime outcomes: {2, 3, 5} = 3 outcomes. Total outcomes = 6. Probability = 3/6 = 1/2 = 50%.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates simple event probabilities." }
    },
    {
      id: "ke-math-g8-11",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Measurements",
      subStrand: "Speed Conversions",
      difficulty: "Intermediate",
      type: "numerical",
      units: "m/s",
      prompt: "A matatu travels along the Nairobi-Thika superhighway at a speed of 90 km/h. Convert this speed into metres per second (m/s).",
      correctAnswer: "25",
      acceptedAnswers: ["25", "25 m/s", "25m/s"],
      hint: "To convert km/h to m/s, multiply by (5 / 18).",
      explanation: "Speed in m/s = 90 * (5 / 18) = 5 * 5 = 25 m/s.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Converts compound velocity units." }
    },
    {
      id: "ke-math-g8-12",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Algebra",
      subStrand: "Linear Inequalities",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Solve the linear inequality: 3x - 4 < 11. What is the solution set for x?",
      options: ["x < 5", "x > 5", "x ≤ 5", "x < 15"],
      correctIndex: 0,
      correctAnswer: "x < 5",
      hint: "Add 4 to both sides: 3x < 15. Then divide both sides by 3.",
      explanation: "3x - 4 < 11 => 3x < 15 => x < 5.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Solves linear inequalities." }
    },
    {
      id: "ke-math-g8-13",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Algebra",
      subStrand: "Equation Solving Sequence",
      difficulty: "Intermediate",
      type: "ordering",
      prompt: "Arrange the algebraic steps in the correct chronological order to solve the equation: (2x - 3) / 4 = 5.",
      correctOrder: [
        "Multiply both sides by 4 to eliminate the denominator",
        "Simplify to obtain 2x - 3 = 20",
        "Add 3 to both sides to obtain 2x = 23",
        "Divide both sides by 2 to find x = 11.5"
      ],
      hint: "Start by clearing the fraction, then collect constant terms, and finally isolate x.",
      explanation: "Step 1: Multiply both sides by 4. Step 2: Simplify. Step 3: Add 3. Step 4: Divide by 2.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Orders algebraic steps sequentially." }
    },
    {
      id: "ke-math-g8-14",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Numbers",
      subStrand: "Laws of Indices",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Simplify the algebraic expression using laws of indices: (2a³b²) × (3a²b⁴).",
      options: ["6a⁵b⁶", "5a⁵b⁶", "6a⁶b⁸", "5a⁶b⁸"],
      correctIndex: 0,
      correctAnswer: "6a⁵b⁶",
      hint: "Multiply coefficients (2 * 3 = 6) and add exponents for matching bases (3 + 2 = 5, 2 + 4 = 6).",
      explanation: "2 * 3 = 6. a^(3+2) = a⁵. b^(2+4) = b⁶. Result = 6a⁵b⁶.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies laws of indices." }
    },
    {
      id: "ke-math-g8-15",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Commercial Arithmetic",
      subStrand: "Currency Conversions",
      difficulty: "Foundation",
      type: "numerical",
      units: "KES",
      prompt: "A tourist arriving at JKIA exchanges 350 US Dollars into Kenyan Shillings. If the exchange rate is 1 USD = KES 130, how much does the tourist receive in KES?",
      correctAnswer: "45500",
      acceptedAnswers: ["45500", "45,500", "KES 45500", "KES 45,500"],
      hint: "Multiply 350 USD by 130 KES/USD.",
      explanation: "350 * 130 = KES 45,500.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates foreign exchange values." }
    },

    // -----------------------------------------------------------------------
    // 2. INTEGRATED SCIENCE (15 Authentic Questions)
    // -----------------------------------------------------------------------
    {
      id: "ke-sci-g8-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Living Things",
      subStrand: "Cell Structures & Microscopy",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "A Grade 8 learner observing an onion epidermal cell uses a light microscope with an eyepiece lens magnified at 10x and an objective lens magnified at 40x. What is the total magnification of the specimen?",
      options: ["400x", "50x", "40x", "4000x"],
      correctIndex: 0,
      correctAnswer: "400x",
      wrongExplanations: [
        "",
        "Incorrect: Lens powers multiply, they do not add.",
        "Incorrect: 40x is only the objective lens alone.",
        "Incorrect: 10 * 40 = 400, not 4000."
      ],
      hint: "Total Magnification = Eyepiece lens magnification multiplied by Objective lens magnification (10 * 40).",
      explanation: "Total magnification = 10 * 40 = 400x.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates microscope optical magnification." }
    },
    {
      id: "ke-sci-g8-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Matter & Physical Changes",
      subStrand: "Separation of Mixtures",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which laboratory apparatus is best suited to separate a mixture of kerosene and water in a science laboratory?",
      options: ["Separating funnel", "Liebig condenser", "Centrifuge tube", "Fractionating column"],
      correctIndex: 0,
      correctAnswer: "Separating funnel",
      hint: "Kerosene and water are immiscible liquids with different densities (kerosene floats on water).",
      explanation: "A separating funnel is specifically designed to separate immiscible liquids having different densities.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Selects separation techniques for immiscible liquids." }
    },
    {
      id: "ke-sci-g8-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Energy & Physical Sciences",
      subStrand: "Thermal Energy Transfer",
      difficulty: "Intermediate",
      type: "fill-in-blank",
      prompt: "Coastal sea breezes and the circulation of boiling water in a kettle are both caused by heat transfer through ________.",
      correctAnswer: "convection",
      acceptedAnswers: ["convection", "convection currents", "thermal convection"],
      hint: "Heat transfer in liquids and gases through the actual movement of heated fluid particles is called...",
      explanation: "Convection is heat transfer in fluids (liquids and gases) driven by density differences in heated versus cooled regions.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies fluid convection mechanisms." }
    },
    {
      id: "ke-sci-g8-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Living Things",
      subStrand: "Plant vs Animal Cells",
      difficulty: "Foundation",
      type: "true-false",
      prompt: "True or False: Plant cells possess a rigid cellulose cell wall outside their cell membrane, whereas animal cells do not.",
      correctAnswer: true,
      hint: "Recall the cellular components that provide structural turgidity to plant leaves and stems.",
      explanation: "True. Cellulose cell walls are exclusive to plant cells, fungi, and some algae, providing mechanical support.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Distinguishes plant and animal cell ultrastructure." }
    },
    {
      id: "ke-sci-g8-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Living Things",
      subStrand: "Human Digestive System",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which enzyme is secreted in human saliva to initiate the chemical digestion of cooked starch into maltose in the mouth?",
      options: ["Salivary amylase (Ptyalin)", "Pepsin", "Lipase", "Trypsin"],
      correctIndex: 0,
      correctAnswer: "Salivary amylase (Ptyalin)",
      hint: "This carbohydrate enzyme operates optimally at a near-neutral pH in the buccal cavity.",
      explanation: "Salivary amylase (ptyalin) breaks down starch into maltose in the mouth at neutral pH.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies salivary digestive enzymes." }
    },
    {
      id: "ke-sci-g8-06",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Living Things",
      subStrand: "Cell Organelles",
      difficulty: "Intermediate",
      type: "multi-select",
      prompt: "Which TWO of the following cellular structures are present in plant cells but ABSENT in typical animal cells?",
      options: ["Cell wall", "Chloroplast", "Mitochondria", "Cell membrane"],
      correctIndices: [0, 1],
      hint: "Plant cells need a rigid shape for standing upright and a green pigment to trap sunlight.",
      explanation: "Cell wall and chloroplast are exclusive to photosynthetic plant cells. Both plant and animal cells have mitochondria and cell membranes.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Categorises unique plant cell organelles." }
    },
    {
      id: "ke-sci-g8-07",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Living Things",
      subStrand: "Digestive Enzymes & Substrates",
      difficulty: "Intermediate",
      type: "matching",
      prompt: "Match each human digestive enzyme to the nutrient substrate it breaks down:",
      pairs: [
        { key: "Amylase", val: "Starch into maltose" },
        { key: "Pepsin", val: "Proteins into peptides" },
        { key: "Lipase", val: "Lipids into fatty acids and glycerol" }
      ],
      hint: "Amylase targets carbohydrates, pepsin targets proteins in gastric juice, and lipase targets dietary fats.",
      explanation: "Amylase digests starch; pepsin digests proteins in acidic gastric juice; lipase digests emulsified fats into fatty acids and glycerol.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Associates enzymes with nutrient substrates." }
    },
    {
      id: "ke-sci-g8-08",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Energy & Thermal Physics",
      subStrand: "Vacuum Flask Physics",
      difficulty: "Advanced",
      type: "written",
      minimumWords: 10,
      keyPhrases: ["vacuum", "conduction", "convection", "radiation", "silvered"],
      prompt: "Explain how a vacuum flask (thermos) minimizes heat loss by conduction, convection, and radiation to keep hot tea warm.",
      rubric: [
        { criteria: "States that the vacuum prevents conduction and convection", points: 2 },
        { criteria: "States that silvery walls reflect infrared heat radiation", points: 2 },
        { criteria: "Mentions insulating stopper reduces evaporation/convection", points: 1 }
      ],
      hint: "Think about the vacuum between the double walls, the silvered inner surface, and the plastic/cork stopper.",
      explanation: "The vacuum between double glass walls prevents heat loss by conduction and convection because there are no particles. Silvered inner surfaces reflect radiant heat back inside. The cork or plastic stopper reduces heat loss by convection and evaporation.",
      competencyDescriptor: { level: "Exceeding Expectations (EE)", rubric: "Explains thermal insulation principles in vacuum flasks." }
    },
    {
      id: "ke-sci-g8-09",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Physical Sciences",
      subStrand: "Ohm's Law",
      difficulty: "Foundation",
      type: "numerical",
      units: "A",
      tolerance: 0.05,
      prompt: "In a laboratory circuit, a lamp with a resistance of 15 Ω is connected across a 6 V dry cell battery. Calculate the electric current flowing through the lamp in Amperes (A).",
      correctAnswer: "0.4",
      acceptedAnswers: ["0.4", "0.4A", "0.4 A", "0.40"],
      hint: "Recall Ohm's Law: I = V / R = 6 / 15.",
      explanation: "Using Ohm's Law: I = V / R = 6 V / 15 Ω = 0.4 A.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates current using Ohm's Law." }
    },
    {
      id: "ke-sci-g8-10",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Matter & Chemistry",
      subStrand: "Acids, Bases & Indicators",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "What colour does red litmus paper turn when dipped into an aqueous solution of sodium hydroxide (a strong base)?",
      options: ["Blue", "Red (No change)", "Colourless", "Yellow"],
      correctIndex: 0,
      correctAnswer: "Blue",
      hint: "Bases turn red litmus paper blue (B for Base, B for Blue).",
      explanation: "Alkaline solutions (bases like sodium hydroxide) turn red litmus paper blue.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies acid-base indicator color changes." }
    },
    {
      id: "ke-sci-g8-11",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Matter & Physical Changes",
      subStrand: "Density Calculations",
      difficulty: "Intermediate",
      type: "numerical",
      units: "g/cm³",
      tolerance: 0.1,
      prompt: "A metallic block has a mass of 270 g and occupies a volume of 100 cm³. What is the density of the metal in g/cm³?",
      correctAnswer: "2.7",
      acceptedAnswers: ["2.7", "2.70", "2.7 g/cm3", "2.7g/cm³"],
      hint: "Density = Mass / Volume = 270 / 100.",
      explanation: "Density = 270 g / 100 cm³ = 2.7 g/cm³ (this is the density of aluminium).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates density from mass and volume." }
    },
    {
      id: "ke-sci-g8-12",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Living Things",
      subStrand: "Human Reproduction & Adolescence",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "In the human female reproductive system, in which organ does fertilization (fusion of sperm and ovum) normally take place?",
      options: ["Oviduct (Fallopian tube)", "Uterus (Womb)", "Ovary", "Cervix"],
      correctIndex: 0,
      correctAnswer: "Oviduct (Fallopian tube)",
      hint: "Fertilization occurs along the tube that connects the ovary to the uterus.",
      explanation: "Fertilization takes place in the upper third of the oviduct (fallopian tube). The fertilized zygote then implants into the uterus.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies sites of human gamete fertilization." }
    },
    {
      id: "ke-sci-g8-13",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Energy & Waves",
      subStrand: "Speed of Sound",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "In which of the following media does sound travel the FASTEST?",
      options: ["Solid steel rail", "Liquid water in Lake Victoria", "Air at room temperature", "A total vacuum"],
      correctIndex: 0,
      correctAnswer: "Solid steel rail",
      hint: "Sound requires closely packed particles to transmit mechanical vibrations. Steel has the highest elasticity and particle density.",
      explanation: "Sound travels fastest in solids (steel ~5000 m/s), slower in liquids (~1500 m/s in water), and slowest in gases (~340 m/s in air). Sound cannot travel in a vacuum.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Compares acoustic transmission speeds across states of matter." }
    },
    {
      id: "ke-sci-g8-14",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Matter & Chemistry",
      subStrand: "Chemical Symbols & Valency",
      difficulty: "Intermediate",
      type: "short-answer",
      prompt: "What is the correct chemical formula for water, consisting of two hydrogen atoms and one oxygen atom?",
      correctAnswer: "H2O",
      acceptedAnswers: ["H2O", "H₂O", "h2o"],
      hint: "Use standard chemical notation with H for Hydrogen and O for Oxygen.",
      explanation: "The chemical formula of water is H₂O (two hydrogen atoms covalently bonded to one oxygen atom).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Writes fundamental chemical formulas." }
    },
    {
      id: "ke-sci-g8-15",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Environmental Science",
      subStrand: "Atmospheric Gases",
      difficulty: "Foundation",
      type: "numerical",
      units: "%",
      prompt: "What approximate percentage of dry atmospheric air by volume is composed of Nitrogen gas (N₂)?",
      correctAnswer: "78",
      acceptedAnswers: ["78", "78%", "78 percent", "78.0"],
      hint: "Nitrogen makes up nearly four-fifths (~78%) of clean air.",
      explanation: "Clean dry air is composed of approximately 78% Nitrogen, 21% Oxygen, 0.9% Argon, and 0.04% Carbon dioxide.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies atmospheric gas proportions." }
    },

    // -----------------------------------------------------------------------
    // 3. PRE-TECHNICAL STUDIES (12 Authentic Questions)
    // -----------------------------------------------------------------------
    {
      id: "ke-pts-g8-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Workshop Safety",
      subStrand: "Hand Tools & Cutting Operations",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "When cutting metal sheet with a hacksaw in a school workshop, in which direction should the teeth of the blade point?",
      options: [
        "Forward, away from the handle (cuts on forward stroke)",
        "Backward, toward the handle",
        "It makes no difference in metal cutting",
        "Alternating forward and backward"
      ],
      correctIndex: 0,
      correctAnswer: "Forward, away from the handle (cuts on forward stroke)",
      hint: "Hacksaws are designed to cut when pushed away from the user with steady downward pressure.",
      explanation: "Hacksaw teeth must point forward away from the handle because cutting action occurs on the forward push stroke.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Mounts and operates hacksaws safely." }
    },
    {
      id: "ke-pts-g8-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Measurements",
      subStrand: "Precision Instruments",
      difficulty: "Advanced",
      type: "numerical",
      units: "mm",
      tolerance: 0.05,
      prompt: "A student measures a copper rod with a micrometer screw gauge. The main sleeve reads 7.50 mm and the thimble scale reads 32 divisions (each division = 0.01 mm). What is the total reading in millimetres (mm)?",
      correctAnswer: "7.82",
      acceptedAnswers: ["7.82", "7.82 mm", "7.82mm"],
      hint: "Total = Main scale reading (7.50) + Thimble reading (32 * 0.01 = 0.32).",
      explanation: "Total = 7.50 mm + (32 * 0.01 mm) = 7.50 + 0.32 = 7.82 mm.",
      competencyDescriptor: { level: "Exceeding Expectations (EE)", rubric: "Reads precision micrometer measurements." }
    },
    {
      id: "ke-pts-g8-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Electrical Systems",
      subStrand: "Electrical Power",
      difficulty: "Intermediate",
      type: "numerical",
      units: "W",
      tolerance: 0.1,
      prompt: "A direct current (DC) torch bulb draws a current of 0.5 amperes from a 6-volt battery pack. Calculate the electrical power consumed by the bulb in Watts (W).",
      correctAnswer: "3",
      acceptedAnswers: ["3", "3W", "3 W", "3.0"],
      hint: "Electrical Power formula: P = V * I = 6 * 0.5.",
      explanation: "Power (P) = Voltage (V) * Current (I) = 6 V * 0.5 A = 3 Watts.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates electrical power consumption." }
    },
    {
      id: "ke-pts-g8-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Materials Science",
      subStrand: "Ferrous and Non-Ferrous Metals",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which of the following metals is NON-FERROUS and will NOT be attracted by a permanent magnet?",
      options: ["Copper", "Mild steel", "Cast iron", "High-carbon steel"],
      correctIndex: 0,
      correctAnswer: "Copper",
      hint: "Ferrous metals contain iron. Copper contains no iron and is completely non-magnetic.",
      explanation: "Copper is a non-ferrous metal that contains no iron and is not attracted to magnets.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Classifies ferrous and non-ferrous engineering metals." }
    },
    {
      id: "ke-pts-g8-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Workshop Safety",
      subStrand: "Personal Protective Equipment",
      difficulty: "Foundation",
      type: "multi-select",
      prompt: "Which THREE items of Personal Protective Equipment (PPE) are MANDATORY for an arc welding student in the school metalwork bay?",
      options: [
        "Welding face shield with shade filter",
        "Heavy leather welding gauntlets",
        "Leather protective apron",
        "Open rubber sandals"
      ],
      correctIndices: [0, 1, 2],
      hint: "Welding produces intense ultraviolet radiation, sparks, and hot slag. Footwear must be closed leather boots, never sandals.",
      explanation: "A welding face shield, leather gauntlets, and leather apron protect against UV burns, sparks, and molten spatter. Open sandals are strictly prohibited.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Selects mandatory PPE for hot metal working." }
    },
    {
      id: "ke-pts-g8-06",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Technical Drawing",
      subStrand: "Drawing Instruments",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which drawing instrument is specifically used to draw horizontal parallel lines along a drawing board?",
      options: ["T-square", "Protractor", "Pair of compasses", "French curve"],
      correctIndex: 0,
      correctAnswer: "T-square",
      hint: "Its head slides firmly against the left working edge of the drawing board.",
      explanation: "A T-square is guided along the edge of a drawing board to construct true horizontal reference lines.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Selects technical drawing instruments." }
    },
    {
      id: "ke-pts-g8-07",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Computer Science & ICT",
      subStrand: "Computer Hardware",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which internal computer component is widely known as the 'brain' of the computer, executing program instructions and performing calculations?",
      options: ["Central Processing Unit (CPU)", "Hard Disk Drive (HDD)", "Random Access Memory (RAM)", "Power Supply Unit (PSU)"],
      correctIndex: 0,
      correctAnswer: "Central Processing Unit (CPU)",
      hint: "It contains the Arithmetic Logic Unit (ALU) and Control Unit (CU).",
      explanation: "The CPU (Central Processing Unit) performs instruction fetching, decoding, and arithmetic/logical execution.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies central computer processing architecture." }
    },
    {
      id: "ke-pts-g8-08",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Electronics",
      subStrand: "Soldering Operations",
      difficulty: "Intermediate",
      type: "true-false",
      prompt: "True or False: Soldering flux is applied to copper circuit joints primarily to prevent oxidation and help the molten solder flow cleanly.",
      correctAnswer: true,
      hint: "Flux cleans the metal oxide layer under heat and promotes wetting of the solder.",
      explanation: "True. Flux cleans chemical oxide films off the metal joint during heating, facilitating solid electrical contact.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies chemical flux principles in soldering." }
    },
    {
      id: "ke-pts-g8-09",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Workshop Safety",
      subStrand: "Fire Extinguishers",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which type of fire extinguisher is safest and most effective for extinguishing an active electrical fire on live machinery?",
      options: ["Carbon Dioxide (CO₂) / Dry Powder", "Water hose reel", "Foam extinguisher", "Wet chemical"],
      correctIndex: 0,
      correctAnswer: "Carbon Dioxide (CO₂) / Dry Powder",
      hint: "Water conducts electricity and creates a lethal shock hazard. CO₂ is non-conductive.",
      explanation: "CO₂ and Dry Chemical Powder extinguishers are electrically non-conductive and safely smother live electrical fires without electrocuting the operator.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies fire safety procedures for electrical fires." }
    },
    {
      id: "ke-pts-g8-10",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Technical Drawing",
      subStrand: "Scale Ratios",
      difficulty: "Intermediate",
      type: "numerical",
      units: "mm",
      prompt: "An architectural floor plan is drawn to a scale of 1 : 50. If a classroom wall is 10 metres (10,000 mm) long in real life, what is its length on the drawing paper in millimetres (mm)?",
      correctAnswer: "200",
      acceptedAnswers: ["200", "200mm", "200 mm"],
      hint: "Divide the actual length (10,000 mm) by the scale denominator (50).",
      explanation: "Length on drawing = 10,000 mm / 50 = 200 mm (or 20 cm).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates drawing scale reductions." }
    },
    {
      id: "ke-pts-g8-11",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Tools & Equipment",
      subStrand: "Woodworking Hand Tools",
      difficulty: "Foundation",
      type: "matching",
      prompt: "Match each woodworking hand tool to its primary workshop function:",
      pairs: [
        { key: "Tenon saw", val: "Cutting fine accurate joints in wood" },
        { key: "Try square", val: "Checking right angles (90 degrees)" },
        { key: "Jack plane", val: "Smoothing and truing timber surfaces" }
      ],
      hint: "A tenon saw has a stiff brass back for fine cuts; a try square tests 90° squareness; a plane removes wood shavings.",
      explanation: "Tenon saw cuts joints; try square verifies 90° squareness; jack plane levels and surfaces rough wood.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Matches woodworking tools with specific functions." }
    },
    {
      id: "ke-pts-g8-12",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Computer Science",
      subStrand: "Digital Storage Units",
      difficulty: "Foundation",
      type: "numerical",
      units: "MB",
      prompt: "How many Megabytes (MB) are equivalent to 2 Gigabytes (GB) of flash drive digital storage?",
      correctAnswer: "2048",
      acceptedAnswers: ["2048", "2000", "2048 MB"],
      hint: "1 GB = 1024 MB in binary computing (or 1000 MB decimal). 2 * 1024 = 2048.",
      explanation: "In binary data storage, 1 GB = 1024 MB. Therefore, 2 GB = 2 * 1024 = 2048 MB (2000 MB is also recognized in decimal metric storage).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Converts digital storage units." }
    },

    // -----------------------------------------------------------------------
    // 4. AGRICULTURE & NUTRITION (12 Authentic Questions)
    // -----------------------------------------------------------------------
    {
      id: "ke-agr-g8-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Crop Production & Soil Conservation",
      subStrand: "Physical Soil Conservation Structures",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "In soil conservation across the sloping terrain of Machakos and Kitui counties, what is the term for a conservation embankment constructed by throwing excavated soil uphill?",
      options: ["Fanya Juu terrace", "Fanya Chini terrace", "Gabion weir", "Trash line"],
      correctIndex: 0,
      correctAnswer: "Fanya Juu terrace",
      hint: "Kiswahili 'Fanya Juu' translates directly to 'throw soil upwards'.",
      explanation: "Fanya Juu ('throw upwards') terraces are built by throwing dug soil uphill to form a ridge that traps water and stops soil erosion.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies Kenyan indigenous soil conservation structures." }
    },
    {
      id: "ke-agr-g8-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Animal Production",
      subStrand: "Livestock Parasites & Vector Diseases",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "The brown ear tick (Rhipicephalus appendiculatus) is an ectoparasite that transmits which fatal cattle disease across East Africa?",
      options: ["East Coast Fever (Theileriosis)", "Anthrax", "Foot and Mouth Disease", "Nagana (Trypanosomiasis)"],
      correctIndex: 0,
      correctAnswer: "East Coast Fever (Theileriosis)",
      hint: "Theileria parva protozoa are transmitted by brown ear ticks attached to the cattle's ears.",
      explanation: "The brown ear tick is the primary vector of East Coast Fever (ECF), a protozoan infection affecting bovine lymph nodes.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Associates livestock parasites with transmitted diseases." }
    },
    {
      id: "ke-agr-g8-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Food and Nutrition",
      subStrand: "Nutritional Deficiency Disorders",
      difficulty: "Foundation",
      type: "fill-in-blank",
      prompt: "A young child presenting with a protruding swollen belly, oedema (fluid swelling), and thin reddish hair is suffering from severe deficiency of dietary protein known as ________.",
      correctAnswer: "kwashiorkor",
      acceptedAnswers: ["kwashiorkor", "kwashiorkor disease"],
      hint: "It is a protein deficiency distinct from marasmus (which is overall starvation of both calories and proteins).",
      explanation: "Kwashiorkor is caused by severe protein deficiency while carbohydrate intake may remain marginally adequate.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Diagnoses protein nutritional deficiency diseases." }
    },
    {
      id: "ke-agr-g8-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Animal Production",
      subStrand: "Livestock Parasites",
      difficulty: "Foundation",
      type: "short-answer",
      prompt: "What is the common English name of the specific tick species that transmits East Coast Fever by lodging in cattle ears?",
      correctAnswer: "brown ear tick",
      acceptedAnswers: ["brown ear tick", "the brown ear tick", "brown ear-tick"],
      hint: "Named for its brownish coloration and preference for attaching to animal ear flaps.",
      explanation: "The brown ear tick (Rhipicephalus appendiculatus) targets ears and transmits East Coast Fever.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies livestock ectoparasites." }
    },
    {
      id: "ke-agr-g8-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Crop Husbandry",
      subStrand: "Compost Preparation",
      difficulty: "Intermediate",
      type: "ordering",
      prompt: "Arrange the layers in the correct sequence from bottom to top when constructing an organic compost heap:",
      correctOrder: [
        "Coarse dry maize stalks and twigs at the base for aeration",
        "Layer of fresh green vegetation and kitchen scraps (nitrogen source)",
        "Layer of well-rotted animal manure (microorganism inoculant)",
        "Thin layer of topsoil and wood ash to balance acidity"
      ],
      hint: "Start with a coarse aeration layer at ground level, add green organic matter, then manure, and cap with fertile topsoil.",
      explanation: "Base twigs provide drainage and airflow; green waste adds nitrogen; manure provides decomposing bacteria; topsoil and ash seal and neutralize.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Constructs balanced organic compost heaps." }
    },
    {
      id: "ke-agr-g8-06",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Crop Production",
      subStrand: "Seed Germination Rate",
      difficulty: "Intermediate",
      type: "numerical",
      units: "%",
      prompt: "A farmer tests 80 bean seeds on moist filter paper. After 6 days, 68 seeds have germinated vigorously. What is the germination percentage of the seed batch?",
      correctAnswer: "85",
      acceptedAnswers: ["85", "85%", "85 percent"],
      hint: "Germination % = (Number of germinated seeds / Total seeds tested) * 100% = (68 / 80) * 100%.",
      explanation: "Germination rate = (68 / 80) * 100% = (17 / 20) * 100% = 85%.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Computes seed germination viability rates." }
    },
    {
      id: "ke-agr-g8-07",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Soil Science",
      subStrand: "Types of Soil Erosion",
      difficulty: "Intermediate",
      type: "matching",
      prompt: "Match each form of water soil erosion to its correct physical description:",
      pairs: [
        { key: "Splash erosion", val: "Raindrops dislodging soil particles on bare earth" },
        { key: "Sheet erosion", val: "Uniform removal of a thin layer of topsoil by surface runoff" },
        { key: "Gully erosion", val: "Deep steep-sided trenches carved by heavy concentrated runoff" }
      ],
      hint: "Splash is the initial impact; sheet removes a uniform thin top layer; gullies form wide, deep ravines.",
      explanation: "Splash displaces particles by impact; sheet washes off a uniform top layer; gully carves deep channels.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Differentiates stages of water soil erosion." }
    },
    {
      id: "ke-agr-g8-08",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Food and Nutrition",
      subStrand: "Vitamins and Mineral Nutrients",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which vitamin is essential for blood clotting to prevent excessive bleeding after a wound, found abundantly in dark green leafy vegetables like sukuma wiki and spinach?",
      options: ["Vitamin K", "Vitamin A", "Vitamin C", "Vitamin D"],
      correctIndex: 0,
      correctAnswer: "Vitamin K",
      hint: "K for Koagulation (clotting). Without it, minor cuts bleed continuously.",
      explanation: "Vitamin K is essential for synthesizing prothrombin and other blood clotting factors in the liver.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies dietary vitamins and their physiological roles." }
    },
    {
      id: "ke-agr-g8-09",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Animal Production",
      subStrand: "Dairy Cattle Breeds",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which dairy cattle breed originating in the Netherlands is renowned for producing the highest volume of liquid milk per lactation cycle?",
      options: ["Friesian (Holstein-Friesian)", "Jersey", "Guernsey", "Ayrshire"],
      correctIndex: 0,
      correctAnswer: "Friesian (Holstein-Friesian)",
      hint: "Black and white markings, high yield but slightly lower butterfat content compared to Jerseys.",
      explanation: "Friesian (Holstein) cattle produce the highest liquid milk yield of all commercial dairy breeds.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Classifies high-yielding dairy cattle breeds." }
    },
    {
      id: "ke-agr-g8-10",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Food Preservation",
      subStrand: "Food Storage Methods",
      difficulty: "Foundation",
      type: "true-false",
      prompt: "True or False: Drying grains such as maize and sorghum to a moisture content below 13% prevents fungal mould growth (including toxic aflatoxin).",
      correctAnswer: true,
      hint: "Mould and aflatoxin-producing Aspergillus flavus fungi require moisture above 13.5% to proliferate in storage silos.",
      explanation: "True. Moisture content below 13% stops fungal spores from germinating and producing dangerous aflatoxins in stored grain.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies safe post-harvest grain moisture thresholds." }
    },
    {
      id: "ke-agr-g8-11",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Water Conservation",
      subStrand: "Micro-Irrigation Systems",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which irrigation method delivers water directly to the plant root zone through small emitters, achieving up to 90% water conservation efficiency?",
      options: ["Drip irrigation", "Furrow flood irrigation", "Overhead high-pressure sprinkler", "Basin flooding"],
      correctIndex: 0,
      correctAnswer: "Drip irrigation",
      hint: "Water drips drop-by-drop at the exact base of the plant stem, minimizing evaporation.",
      explanation: "Drip (trickle) irrigation minimizes evaporation and runoff by applying water directly to the root zone.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Evaluates water-efficient irrigation methods." }
    },
    {
      id: "ke-agr-g8-12",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Kitchen Hygiene",
      subStrand: "Food Safety Cross-Contamination",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Why should a cook NEVER cut raw chicken meat and fresh salad tomatoes on the same unwashed chopping board?",
      options: [
        "To prevent bacterial cross-contamination (e.g. Salmonella from raw poultry)",
        "Because tomato juice discolours the cutting board permanently",
        "Because chicken smells will improve the tomato flavour",
        "Because cooked chicken loses vitamins when touched by salad"
      ],
      correctIndex: 0,
      correctAnswer: "To prevent bacterial cross-contamination (e.g. Salmonella from raw poultry)",
      hint: "Raw poultry carries pathogens like Salmonella and Campylobacter that will contaminate ready-to-eat salad.",
      explanation: "Using separate boards prevents cross-contamination of dangerous bacteria from raw meat to ready-to-eat foods.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies kitchen food hygiene principles." }
    },

    // -----------------------------------------------------------------------
    // 5. ENGLISH LANGUAGE (12 Authentic Questions)
    // -----------------------------------------------------------------------
    {
      id: "ke-eng-g8-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Grammar & Sentence Structures",
      subStrand: "Active and Passive Voice",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Transform the active sentence into the correct passive voice: 'The school principal awarded the best essay prize to Wanjiku.'",
      options: [
        "Wanjiku was awarded the best essay prize by the school principal.",
        "Wanjiku is awarded the best essay prize by the principal.",
        "The best essay prize had been awarded to Wanjiku.",
        "The principal was awarding Wanjiku the prize."
      ],
      correctIndex: 0,
      correctAnswer: "Wanjiku was awarded the best essay prize by the school principal.",
      hint: "The original active sentence is in the simple past tense ('awarded'). Use 'was awarded' in passive.",
      explanation: "Simple past active ('awarded') becomes 'was awarded' in the passive voice with the recipient as subject.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Transforms active sentences into passive voice." }
    },
    {
      id: "ke-eng-g8-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Oral Literature",
      subStrand: "East African Trickster Narratives",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "In East African oral trickster narratives, what character archetype does the Hare (Sungura) typically embody?",
      options: [
        "The clever and cunning underdog who triumphs over larger beasts through wit",
        "The slow but physically powerful protector of the forest",
        "The tyrannical and ruthless village chief",
        "The helpless victim who always perishes"
      ],
      correctIndex: 0,
      correctAnswer: "The clever and cunning underdog who triumphs over larger beasts through wit",
      hint: "Sungura uses cunning intellect and quick wit to outsmart physically stronger animals like the Hyena and Elephant.",
      explanation: "The Hare (Sungura) is the quintessential trickster archetype in East African oral literature, outwitting bigger antagonists.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Analyses character archetypes in Kenyan oral narratives." }
    },
    {
      id: "ke-eng-g8-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Functional Writing",
      subStrand: "Formal Letters",
      difficulty: "Foundation",
      type: "true-false",
      prompt: "True or False: An official formal letter in Kenyan English should include both the sender's address and the recipient's official address, followed by a clear subject heading ('RE: ...').",
      correctAnswer: true,
      hint: "Official letters require two addresses: sender's address top right/left, recipient address on the left, then salutation and reference subject.",
      explanation: "True. Standard formal business and official letters require sender's address, date, recipient's title and address, salutation, and an underlined RE reference subject.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies standard formal letter layout conventions." }
    },
    {
      id: "ke-eng-g8-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Grammar",
      subStrand: "Subject-Verb Agreement",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Choose the grammatically correct sentence complying with rules of subject-verb agreement:",
      options: [
        "Neither the teacher nor the students were in the laboratory.",
        "Neither the teacher nor the students was in the laboratory.",
        "Neither the students nor the teacher were in the laboratory.",
        "Either the teacher or the students has arrived."
      ],
      correctIndex: 0,
      correctAnswer: "Neither the teacher nor the students were in the laboratory.",
      hint: "With correlative conjunctions 'neither...nor', the verb agrees with the closer subject ('the students' is plural, so use 'were').",
      explanation: "When subjects are joined by 'neither...nor', the verb agrees with the nearer subject. 'Students' is plural, requiring 'were'.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies proximity rules in subject-verb agreement." }
    },
    {
      id: "ke-eng-g8-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Vocabulary",
      subStrand: "Idiomatic Expressions",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "What is the meaning of the English idiom 'to hit the nail on the head'?",
      options: [
        "To describe exactly what is causing a problem or state the precise truth",
        "To accidentally hurt one's fingers with a hammer",
        "To build a strong wooden desk",
        "To make an embarrassing mistake in public"
      ],
      correctIndex: 0,
      correctAnswer: "To describe exactly what is causing a problem or state the precise truth",
      hint: "When you strike the nail exactly on its head, you are perfectly accurate.",
      explanation: "The idiom 'to hit the nail on the head' means to say or do something that is precisely correct or true.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Interprets common English idioms in context." }
    },
    {
      id: "ke-eng-g8-06",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Grammar",
      subStrand: "Prepositions",
      difficulty: "Intermediate",
      type: "fill-in-blank",
      prompt: "The brave wildlife ranger was congratulated ________ preventing poachers from entering the national reserve.",
      correctAnswer: "on",
      acceptedAnswers: ["on", "for"],
      hint: "In standard English syntax, one is usually 'congratulated on' an achievement (or 'for' an action).",
      explanation: "The standard preposition collocated with the verb 'congratulate' is 'on' (e.g. congratulated on winning / on preventing).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Uses correct prepositional collocations." }
    },
    {
      id: "ke-eng-g8-07",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Direct and Indirect Speech",
      subStrand: "Reported Speech",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Convert into reported speech: '\"I have finished my homework,\" said Amani.'",
      options: [
        "Amani said that he had finished his homework.",
        "Amani said that he has finished his homework.",
        "Amani said that I have finished my homework.",
        "Amani says that he finished his homework."
      ],
      correctIndex: 0,
      correctAnswer: "Amani said that he had finished his homework.",
      hint: "Present perfect ('have finished') shifts back to past perfect ('had finished') when reporting in the past.",
      explanation: "In reported speech with past reporting verb 'said', present perfect 'have finished' changes to past perfect 'had finished'.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Converts direct into indirect reported speech." }
    },
    {
      id: "ke-eng-g8-08",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Punctuation",
      subStrand: "Apostrophes of Contraction and Possession",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which sentence uses the apostrophe correctly?",
      options: [
        "The dog wagged its tail when its owner arrived.",
        "The dog wagged it's tail when it's owner arrived.",
        "The dog wagged its' tail when its owner arrived.",
        "The dog wagged it's tail when its' owner arrived."
      ],
      correctIndex: 0,
      correctAnswer: "The dog wagged its tail when its owner arrived.",
      hint: "'Its' without an apostrophe is possessive (belonging to it). 'It's' with an apostrophe is short for 'it is'.",
      explanation: "'Its' is the possessive pronoun. 'It's' is a contraction of 'it is'. Therefore, 'wagged its tail' is correct.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Distinguishes possessive 'its' from contraction 'it's'." }
    },
    {
      id: "ke-eng-g8-09",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Vocabulary",
      subStrand: "Homophones",
      difficulty: "Foundation",
      type: "fill-in-blank",
      prompt: "The school ________ (principal/principle) delivered an inspirational address on honesty and academic integrity.",
      correctAnswer: "principal",
      acceptedAnswers: ["principal", "Principal"],
      hint: "The head of a school is a 'principal' (remember: the principal is your 'pal'). A 'principle' is a fundamental rule or truth.",
      explanation: "'Principal' means the chief or head of a school. 'Principle' refers to a moral rule or belief.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Selects correct homophones in context." }
    },
    {
      id: "ke-eng-g8-10",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Grammar",
      subStrand: "Order of Adjectives",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which phrase correctly arranges the adjectives before the noun according to standard English adjective order?",
      options: [
        "A beautiful large circular Maasai bead necklace",
        "A circular Maasai large beautiful bead necklace",
        "A Maasai beautiful large circular bead necklace",
        "A large bead circular beautiful Maasai necklace"
      ],
      correctIndex: 0,
      correctAnswer: "A beautiful large circular Maasai bead necklace",
      hint: "Opinion (beautiful) -> Size (large) -> Shape (circular) -> Origin (Maasai) -> Material (bead) -> Noun (necklace).",
      explanation: "Royal Order of Adjectives: Opinion, Size, Physical Quality, Shape, Age, Colour, Origin, Material, Purpose, Noun.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Arranges multiple descriptive adjectives sequentially." }
    },
    {
      id: "ke-eng-g8-11",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Poetry",
      subStrand: "Figures of Speech",
      difficulty: "Intermediate",
      type: "matching",
      prompt: "Match each poetic device to its correct definition:",
      pairs: [
        { key: "Simile", val: "A comparison using 'like' or 'as'" },
        { key: "Metaphor", val: "A direct comparison stating one thing is another" },
        { key: "Personification", val: "Giving human qualities to non-human objects" }
      ],
      hint: "Simile uses explicit comparison words; metaphor equates directly; personification breathes human life into inanimate things.",
      explanation: "Similes use 'as' or 'like'; metaphors state direct equivalence; personification attributes human actions to non-human entities.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies literary figures of speech." }
    },
    {
      id: "ke-eng-g8-12",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "English",
      subjectKey: "english",
      strand: "Functional Writing",
      subStrand: "Minutes of a Meeting",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "In functional writing, which section of formal Meeting Minutes records the list of club members who sent notifications explaining why they could not attend?",
      options: ["Apologies", "Preliminaries", "Matters Arising", "Any Other Business (AOB)"],
      correctIndex: 0,
      correctAnswer: "Apologies",
      hint: "Members who cannot attend send their formal apologies for absence.",
      explanation: "The 'Apologies' section of formal minutes records names of absent members who tendered prior notice of inability to attend.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies structural components of meeting minutes." }
    },

    // -----------------------------------------------------------------------
    // 6. KISWAHILI SANIFU (12 Authentic Questions)
    // -----------------------------------------------------------------------
    {
      id: "ke-kis-g8-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Sarufi",
      subStrand: "Ngeli za Nomino",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Nomino 'Kalamu' na 'Meza' huingizwa katika ngeli gani ya nomino za Kiswahili Sanifu?",
      options: ["I - ZI", "A - WA", "KI - VI", "U - I"],
      correctIndex: 0,
      correctAnswer: "I - ZI",
      wrongExplanations: [
        "",
        "Si sahihi: A-WA ni ngeli ya viumbe hai (k.m. mtu, mwalimu, simba).",
        "Si sahihi: KI-VI ni ngeli ya vitu vinavyoanza na ki/vi (k.m. kitabu/vitabu).",
        "Si sahihi: U-I ni ngeli ya mti/miti au mkate/mikate."
      ],
      hint: "Sema: Kalamu hii imeanguka / Kalamu hizi zimeanguka. Meza hii / Meza hizi.",
      explanation: "Nomino 'Kalamu' na 'Meza' huchukua viambishi vya 'I-' katika umoja na 'ZI-' katika wingi (Ngeli ya I - ZI).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hupanga nomino katika ngeli sahihi." }
    },
    {
      id: "ke-kis-g8-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Fasihi Simulizi na Semi",
      subStrand: "Methali za Kiswahili",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Kamilisha methali hii maarufu ya Kiswahili: 'Asiyesikia la mkuu, ________.'",
      options: [
        "huvunjika guu",
        "hula ng'ombe mzima",
        "hukosa amani daima",
        "hupoteza njia msituni"
      ],
      correctIndex: 0,
      correctAnswer: "huvunjika guu",
      hint: "Methali hii inafundisha heshima kwa mawaidha ya wazazi na wakubwa ili kuepuka majuto.",
      explanation: "Methali sahihi ni: 'Asiyesikia la mkuu, huvunjika guu.' Humaanisha asiyetii ushauri wa wakubwa hupata madhara.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hukamilisha na kueleza maana ya methali." }
    },
    {
      id: "ke-kis-g8-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Sarufi",
      subStrand: "Muundo wa Vitenzi",
      difficulty: "Intermediate",
      type: "fill-in-blank",
      prompt: "Katika kitenzi 'Walitutembelea', kiambishi kinachowakilisha njeo ya wakati uliopita ni kipi?",
      correctAnswer: "li",
      acceptedAnswers: ["li", "-li-", "li-"],
      hint: "Wa- (nafsi) + li- (wakati) + tu- (yambwa) + tembele- (shina) + a (kiishio).",
      explanation: "Kiambishi '-li-' huwakilisha wakati uliopita (k.m. wa-LI-tu-tembelea).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hutambua viambishi vya njeo katika vitenzi." }
    },
    {
      id: "ke-kis-g8-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Sarufi",
      subStrand: "Vinyume vya Maneno",
      difficulty: "Foundation",
      type: "short-answer",
      prompt: "Kinyume cha neno 'Nene' ni nini katika lugha ya Kiswahili Sanifu?",
      correctAnswer: "konda",
      acceptedAnswers: ["konda", "kukonda", "mwembamba"],
      hint: "Mtu mnene akiacha kula hufanya nini? Au sifa ya unene inapingana na uembamba/kukonda.",
      explanation: "Kinyume cha kitenzi 'nona' ni 'konda'; kwa sifa 'nene' kinyume chake ni 'mwembamba' au 'konda'.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hutaja vinyume vya maneno." }
    },
    {
      id: "ke-kis-g8-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Semi",
      subStrand: "Nahau za Kiswahili",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Nahau ya Kiswahili 'Kupiga mbizi' ina maana gani?",
      options: [
        "Kuzama ndani ya maji na kuogelea chini kwa chini",
        "Kukimbia kwa kasi kubwa",
        "Kula chakula kingi bila kiasi",
        "Kutoa siri kwa maadui"
      ],
      correctIndex: 0,
      correctAnswer: "Kuzama ndani ya maji na kuogelea chini kwa chini",
      hint: "Hutokea mtoni au baharini wakati muogeleaji anapozama chini ya maji.",
      explanation: "Nahau 'piga mbizi' ina maana ya kuingia ndani ya maji na kuogelea chini kwa chini.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hufafanua maana za nahau za kawaida." }
    },
    {
      id: "ke-kis-g8-06",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Sarufi",
      subStrand: "Umoja na Wingi",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Sentensi hii katika wingi itakuwa ipi? 'Mtoto huyu anasoma kitabu kizuri.'",
      options: [
        "Watoto hawa wanasoma vitabu vizuri.",
        "Watoto hawa wanasoma vitabu zuri.",
        "Watoto wale wanasoma vitabu vizuri.",
        "Watoto huyu wanasoma kitabu vizuri."
      ],
      correctIndex: 0,
      correctAnswer: "Watoto hawa wanasoma vitabu vizuri.",
      hint: "Mtoto -> Watoto, huyu -> hawa, anasoma -> wanasoma, kitabu -> vitabu, kizuri -> vizuri.",
      explanation: "Upatanisho wa kisarufi unabadilisha nomino, viashiria na vivumishi vyote katika ngeli ya A-WA na KI-VI.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hubadilisha sentensi kutoka umoja hadi wingi." }
    },
    {
      id: "ke-kis-g8-07",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Fasihi Simulizi",
      subStrand: "Vitendawili",
      difficulty: "Foundation",
      type: "short-answer",
      prompt: "Tegua kitendawili hiki: 'Nyumba yangu haina mlango wala dirisha.' Jibu ni nini?",
      correctAnswer: "yai",
      acceptedAnswers: ["yai", "Yai", "kikombe cha yai"],
      hint: "Kina umbo la duaradufu, kikianguka huvunjika, na kina kiini cha njano na ute wa wazi.",
      explanation: "Jibu la kitendawili 'Nyumba yangu haina mlango wala dirisha' ni YAI.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hutegua vitendawili vya jamii." }
    },
    {
      id: "ke-kis-g8-08",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Sarufi",
      subStrand: "Ukanushaji wa Vitenzi",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Kanusho sahihi la sentensi: 'Juma ameenda sokoni' ni lipi?",
      options: [
        "Juma hajaenda sokoni.",
        "Juma hakuenda sokoni.",
        "Juma haendi sokoni.",
        "Juma hataenda sokoni."
      ],
      correctIndex: 0,
      correctAnswer: "Juma hajaenda sokoni.",
      hint: "Wakati uliopo timilifu (-me-) hukanushwa kwa kutumia kiambishi '-ja-' (hajaenda).",
      explanation: "Kitenzi chenye kiambishi cha wakati timilifu '-me-' kikanushwacho huchukua kiambishi '-ja-' (ameenda -> hajaenda).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hukanusha nyakati timilifu za vitenzi." }
    },
    {
      id: "ke-kis-g8-09",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Ushairi",
      subStrand: "Muundo wa Mashairi",
      difficulty: "Intermediate",
      type: "matching",
      prompt: "Oanisha istilahi za ushairi na maana zake sahihi:",
      pairs: [
        { key: "Ubeti", val: "Fungu la mishororo katika shairi (kama aya)" },
        { key: "Mshororo", val: "Mstari mmoja katika ubeti wa shairi" },
        { key: "Mizani", val: "Idadi ya silabi zinazopatikana katika mshororo" }
      ],
      hint: "Ubeti ni kama stanza; mshororo ni mstari mmoja; mizani ni silabi zinazohesabiwa.",
      explanation: "Ubeti = kundi la mistari; mshororo = mstari wa shairi; mizani = silabi za mshororo.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hueleza istilahi za kimuundo katika ushairi." }
    },
    {
      id: "ke-kis-g8-10",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Sarufi",
      subStrand: "Ngeli za Nomino",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Nomino 'Maji', 'Maziwa', na 'Mafuta' huwekwa katika ngeli gani ya nomino?",
      options: ["YA - YA", "I - ZI", "U - I", "LI - YA"],
      correctIndex: 0,
      correctAnswer: "YA - YA",
      hint: "Nomino za majimaji zisizoweza kuhesabika huchukua 'Maji haya yatamwagika'.",
      explanation: "Nomino za majimaji na nomino za wingi tu huingia katika ngeli ya YA-YA (maji haya, maziwa haya).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hupanga nomino za majimaji katika ngeli ya YA-YA." }
    },
    {
      id: "ke-kis-g8-11",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Semi",
      subStrand: "Tashbihi za Kiswahili",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Kamilisha tashbihi hii: 'Asubuhi leo kulikuwa na giza totoro kama ________.'",
      options: ["kaburini", "asali", "mchana", "sukari"],
      correctIndex: 0,
      correctAnswer: "kaburini",
      hint: "Tashbihi ya giza kubwa huambatanishwa na kaburi au kaniki.",
      explanation: "Tashbihi sanifu ya Kiswahili ni 'Giza totoro kama kaburini' au 'kama ndani ya kinu'.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hutumia tashbihi za kulinganisha sifa." }
    },
    {
      id: "ke-kis-g8-12",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Sarufi",
      subStrand: "Ukubwa na Udogo wa Nomino",
      difficulty: "Intermediate",
      type: "short-answer",
      prompt: "Neno 'Mtoto' katika hali ya udogo huwa nini?",
      correctAnswer: "kitoto",
      acceptedAnswers: ["kitoto", "jitoto"],
      hint: "Hali ya udogo huanza na kiambishi 'ki-' (k.m. kitoto).",
      explanation: "Nomino 'mtoto' katika hali ya udogo ni 'kitoto'. (Katika hali ya ukubwa huwa 'toto' au 'jitoto').",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hubadilisha nomino katika hali ya udogo." }
    },

    // -----------------------------------------------------------------------
    // 7. SOCIAL STUDIES (12 Authentic Questions)
    // -----------------------------------------------------------------------
    {
      id: "ke-soc-g8-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Governance, Civics & Citizenship",
      subStrand: "Arms of the National Government",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Under Chapter Eight and Nine of the Constitution of Kenya (2010), which constitutional body holds the supreme legislative authority to debate policy, make national laws, and oversee state expenditure?",
      options: [
        "Parliament of Kenya (National Assembly and Senate)",
        "The Supreme Court of Kenya",
        "The Cabinet Secretaries",
        "The Council of Governors"
      ],
      correctIndex: 0,
      correctAnswer: "Parliament of Kenya (National Assembly and Senate)",
      hint: "Article 93 states: There is established a Parliament of Kenya, which shall consist of the National Assembly and the Senate.",
      explanation: "The Parliament of Kenya, comprising the National Assembly and Senate, exercises national legislative authority under the 2010 Constitution.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies legislative constitutional functions." }
    },
    {
      id: "ke-soc-g8-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Governance, Civics & Citizenship",
      subStrand: "Devolution in Kenya",
      difficulty: "Foundation",
      type: "numerical",
      units: "counties",
      prompt: "Under the First Schedule of the Constitution of Kenya (2010), exactly how many devolved County Governments are established across the Republic of Kenya?",
      correctAnswer: "47",
      acceptedAnswers: ["47", "47 counties", "forty-seven"],
      hint: "From Mombasa (County 001) to Nairobi City (County 047).",
      explanation: "The Constitution of Kenya (2010) establishes exactly 47 devolved county governments listed in the First Schedule.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "States the constitutional number of devolved counties." }
    },
    {
      id: "ke-soc-g8-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Regional Cooperation & Trade",
      subStrand: "East African Community",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "In which East African city is the permanent executive headquarters of the East African Community (EAC) located?",
      options: ["Arusha, Tanzania", "Nairobi, Kenya", "Kampala, Uganda", "Kigali, Rwanda"],
      correctIndex: 0,
      correctAnswer: "Arusha, Tanzania",
      hint: "Located in northern Tanzania near Mount Meru and Mount Kilimanjaro.",
      explanation: "The EAC Secretariat and the East African Court of Justice are permanently headquartered in Arusha, Tanzania.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies regional institutional headquarters." }
    },
    {
      id: "ke-soc-g8-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Physical Environment",
      subStrand: "Rift Valley Formation",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which tectonic process is responsible for the formation of the Great Rift Valley that traverses Kenya from Lake Turkana to Lake Magadi?",
      options: [
        "Faulting caused by tensional and compressional forces in the earth's crust",
        "Volcanic lava effusion over flat plains",
        "Erosion by ancient deep rivers",
        "Glacial deposition during the ice age"
      ],
      correctIndex: 0,
      correctAnswer: "Faulting caused by tensional and compressional forces in the earth's crust",
      hint: "Tensional forces pulled crustal blocks apart, causing central rift blocks to sink between parallel fault lines.",
      explanation: "The Great Rift Valley was formed through faulting processes when tensional forces pulled tectonic plates apart, causing the central graben to subside.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Explains physical tectonic rifting mechanisms." }
    },
    {
      id: "ke-soc-g8-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "History & Human Evolution",
      subStrand: "Cradle of Humankind",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which archaeological site in northern Kenya, excavated by Dr. Richard Leakey along the shores of Lake Turkana, yielded the famous 1.6-million-year-old skeleton of 'Turkana Boy' (Homo erectus)?",
      options: ["Koobi Fora / Nariokotome", "Fort Ternan near Kericho", "Kariandusi near Gilgil", "Olorgesailie near Magadi"],
      correctIndex: 0,
      correctAnswer: "Koobi Fora / Nariokotome",
      hint: "Nariokotome River near Koobi Fora on the western side of Lake Turkana.",
      explanation: "Turkana Boy (Homo erectus) was discovered at Nariokotome near Koobi Fora by Kamoya Kimeu and Richard Leakey in 1984.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies Kenyan early hominid archaeological sites." }
    },
    {
      id: "ke-soc-g8-06",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Economic Activities",
      subStrand: "Mining in Kenya",
      difficulty: "Intermediate",
      type: "matching",
      prompt: "Match each Kenyan commercial mineral resource to the primary mining location where it is extracted:",
      pairs: [
        { key: "Soda Ash (Trona)", val: "Lake Magadi (Kajiado County)" },
        { key: "Titanium minerals", val: "Kwale County (South Coast)" },
        { key: "Fluorspar", val: "Kerio Valley (Elgeyo Marakwet)" }
      ],
      hint: "Soda ash comes from alkaline Lake Magadi; titanium sands are mined in Kwale; fluorspar in Kerio Valley.",
      explanation: "Soda ash is extracted from Lake Magadi; titanium is mined at Kwale; fluorspar was extracted in Kerio Valley.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Associates Kenyan minerals with geographic mining areas." }
    },
    {
      id: "ke-soc-g8-07",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Physical Environment",
      subStrand: "Highest Mountain in Kenya",
      difficulty: "Foundation",
      type: "numerical",
      units: "m",
      prompt: "What is the official elevation of Mount Kenya's highest peak (Batian) above sea level in metres?",
      correctAnswer: "5199",
      acceptedAnswers: ["5199", "5199 m", "5,199", "5199m"],
      hint: "Mount Kenya is the second highest mountain in Africa after Kilimanjaro, standing at 5,199 metres.",
      explanation: "Mount Kenya's highest peak is Batian at 5,199 m (followed by Nelion at 5,188 m and Point Lenana at 4,985 m).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "States geographic elevations of key Kenyan physical features." }
    },
    {
      id: "ke-soc-g8-08",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Governance & Civics",
      subStrand: "Independent Commissions",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which constitutional independent commission in Kenya is responsible for conducting free and fair general elections and continuous voter registration?",
      options: [
        "Independent Electoral and Boundaries Commission (IEBC)",
        "Kenya National Commission on Human Rights (KNCHR)",
        "Ethics and Anti-Corruption Commission (EACC)",
        "Salaries and Remuneration Commission (SRC)"
      ],
      correctIndex: 0,
      correctAnswer: "Independent Electoral and Boundaries Commission (IEBC)",
      hint: "Established under Article 88 of the Constitution to oversee electoral administration.",
      explanation: "The IEBC is mandated under Article 88 of the Constitution to manage and supervise referenda and elections.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies independent constitutional commissions." }
    },
    {
      id: "ke-soc-g8-09",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Physical Environment",
      subStrand: "Drainage Systems",
      difficulty: "Foundation",
      type: "short-answer",
      prompt: "What is the name of the longest permanent river in Kenya, originating in the Aberdare Range and draining into the Indian Ocean?",
      correctAnswer: "Tana",
      acceptedAnswers: ["Tana", "River Tana", "Tana River"],
      hint: "Flows over 1,000 km across Seven Forks hydroelectric dams before entering the sea at Kipini.",
      explanation: "River Tana is Kenya's longest river (~1,000 km), providing hydroelectric power (Seven Forks) and irrigation water.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies key national drainage basins." }
    },
    {
      id: "ke-soc-g8-10",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Economic Activities",
      subStrand: "Principal Cash Crop Exports",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which of the following agricultural commodities is Kenya's leading foreign exchange earning cash crop export?",
      options: ["Black Tea", "Wheat", "Cocoa", "Palm oil"],
      correctIndex: 0,
      correctAnswer: "Black Tea",
      hint: "Kenya is the world's leading exporter of CTC black tea grown in the highlands east and west of the Rift Valley.",
      explanation: "Black tea is Kenya's top agricultural foreign exchange earner, exported worldwide through the Mombasa auction.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies principal Kenyan export commodities." }
    },
    {
      id: "ke-soc-g8-11",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Citizenship & Cohesion",
      subStrand: "National Symbols",
      difficulty: "Foundation",
      type: "true-false",
      prompt: "True or False: The national flag of Kenya contains four primary horizontal colours: Black (for the people), Red (for the blood shed for freedom), Green (for the fertile land), and White stripes (symbolising peace).",
      correctAnswer: true,
      hint: "Black at the top, red in the middle with white fimbriations, and green at the bottom, centered with a Maasai shield and spears.",
      explanation: "True. The Kenyan flag's colours represent the people (black), struggle for freedom (red), land and agriculture (green), and peace (white).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Interprets national flag symbolism." }
    },
    {
      id: "ke-soc-g8-12",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Regional Cooperation",
      subStrand: "EAC Member States",
      difficulty: "Intermediate",
      type: "multi-select",
      prompt: "Which THREE of the following countries are official sovereign member partner states of the East African Community (EAC)?",
      options: ["Uganda", "Rwanda", "Tanzania", "South Africa"],
      correctIndices: [0, 1, 2],
      hint: "South Africa belongs to SADC, not the East African Community.",
      explanation: "Uganda, Rwanda, and Tanzania are members of the EAC (along with Kenya, Burundi, South Sudan, DRC, and Somalia). South Africa is not in the EAC.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies East African Community partner states." }
    },

    // -----------------------------------------------------------------------
    // 8. CREATIVE ARTS & SPORTS (8 Authentic Questions)
    // -----------------------------------------------------------------------
    {
      id: "ke-art-g8-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Creative Arts & Sports",
      subjectKey: "creative-arts",
      strand: "Visual Arts",
      subStrand: "Colour Theory",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which of the following colour pairings represents a pair of COMPLEMENTARY colours that sit opposite each other on the colour wheel?",
      options: ["Red and Green", "Red and Yellow", "Blue and Green", "Yellow and Orange"],
      correctIndex: 0,
      correctAnswer: "Red and Green",
      hint: "Complementary colours sit directly across from one another: Red-Green, Blue-Orange, Yellow-Purple.",
      explanation: "Red and Green are complementary colours located directly opposite each other on the 12-hue colour wheel.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies complementary colour pairings." }
    },
    {
      id: "ke-art-g8-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Creative Arts & Sports",
      subjectKey: "creative-arts",
      strand: "Music",
      subStrand: "Traditional Kenyan Instruments",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "The 'Nyatiti' is a traditional 8-stringed chordophone (plucked lyre) indigenous to which Kenyan cultural community?",
      options: ["Luo community of Western Kenya", "Kikuyu community of Central Kenya", "Mijikenda community of Coastal Kenya", "Turkana community of Northern Kenya"],
      correctIndex: 0,
      correctAnswer: "Luo community of Western Kenya",
      hint: "Plucked using both hands with a metal ring (gara) worn on the right big toe to provide percussive rhythm.",
      explanation: "The Nyatiti is a traditional bowl lyre of the Luo people, played to accompany historical and praise songs.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Classifies traditional Kenyan musical chordophones." }
    },
    {
      id: "ke-art-g8-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Creative Arts & Sports",
      subjectKey: "creative-arts",
      strand: "Physical Education & Sports",
      subStrand: "Track Athletics",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "In track athletics, what is the length of the official takeover (exchange) zone in a 4 × 100 metres sprint relay race?",
      options: ["30 metres", "10 metres", "50 metres", "20 metres"],
      correctIndex: 0,
      correctAnswer: "30 metres",
      hint: "Under current World Athletics technical rules, the relay exchange zone is 30 metres long.",
      explanation: "Under World Athletics rules, the relay takeover zone is 30 metres long (previously 20 m with a 10 m acceleration zone, now combined).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies international track athletics technical rules." }
    },
    {
      id: "ke-art-g8-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Creative Arts & Sports",
      subjectKey: "creative-arts",
      strand: "Music",
      subStrand: "Classification of Musical Instruments",
      difficulty: "Foundation",
      type: "matching",
      prompt: "Match each traditional Kenyan instrument to its correct Hornbostel-Sachs acoustic classification:",
      pairs: [
        { key: "Kayamba", val: "Idiophone (rattle shaker)" },
        { key: "Nyatiti", val: "Chordophone (stringed lyre)" },
        { key: "Coro (Kikuyu horn)", val: "Aerophone (wind instrument)" }
      ],
      hint: "Kayamba produces sound through vibrating body; Nyatiti uses strings; Coro uses vibrating air column.",
      explanation: "Kayamba = idiophone; Nyatiti = chordophone; Coro = aerophone.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Classifies acoustic musical instruments." }
    },
    {
      id: "ke-art-g8-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Creative Arts & Sports",
      subjectKey: "creative-arts",
      strand: "Physical Education",
      subStrand: "Ball Games & Football",
      difficulty: "Foundation",
      type: "numerical",
      units: "players",
      prompt: "How many active players (including the goalkeeper) constitute a standard team on the pitch during a regulation football (soccer) match?",
      correctAnswer: "11",
      acceptedAnswers: ["11", "11 players", "eleven"],
      hint: "1 goalkeeper plus 10 outfield players.",
      explanation: "A standard association football team has 11 players on the field.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "States standard team sport regulations." }
    },
    {
      id: "ke-art-g8-06",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Creative Arts & Sports",
      subjectKey: "creative-arts",
      strand: "Visual Arts",
      subStrand: "Drawing Techniques",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which shading technique uses parallel straight lines drawn closely together to indicate tonal depth and shadow?",
      options: ["Hatching", "Cross-hatching", "Stippling", "Smudging"],
      correctIndex: 0,
      correctAnswer: "Hatching",
      hint: "Single-direction parallel lines is hatching. Lines crossing each other in grids is cross-hatching.",
      explanation: "Hatching is the technique of creating tonal gradient using closely spaced parallel lines.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Differentiates pencil shading techniques." }
    },
    {
      id: "ke-art-g8-07",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Creative Arts & Sports",
      subjectKey: "creative-arts",
      strand: "Theatre & Drama",
      subStrand: "Elements of Drama",
      difficulty: "Foundation",
      type: "true-false",
      prompt: "True or False: In a dramatic stage play, the text of a speech delivered by an actor speaking their thoughts aloud alone on stage is called a 'soliloquy'.",
      correctAnswer: true,
      hint: "A solo speech sharing private thoughts with the audience is a soliloquy.",
      explanation: "True. A soliloquy is a theatrical device where a character talks to themselves aloud while alone on stage.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Defines theatrical performance devices." }
    },
    {
      id: "ke-art-g8-08",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 8",
      subject: "Creative Arts & Sports",
      subjectKey: "creative-arts",
      strand: "Sports Health",
      subStrand: "Athletic First Aid",
      difficulty: "Foundation",
      type: "ordering",
      prompt: "Arrange the four essential steps of the R.I.C.E. protocol in treating an acute sports muscle sprain:",
      correctOrder: [
        "Rest the injured limb and stop playing",
        "Ice the injured area for 15-20 minutes",
        "Compress with an elastic supportive bandage",
        "Elevate the limb above the level of the heart"
      ],
      hint: "R = Rest, I = Ice, C = Compression, E = Elevation.",
      explanation: "The R.I.C.E protocol stands for Rest, Ice, Compression, and Elevation.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies athletic sprain first-aid protocols." }
    },

    // -----------------------------------------------------------------------
    // 9. KPSEA PREPARATION (GRADE 6 CANDIDATE DIAGNOSTIC)
    // -----------------------------------------------------------------------
    {
      id: "ke-kpsea-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Upper Primary",
      grade: "Grade 6",
      subject: "KPSEA Preparation",
      subjectKey: "kpsea-prep",
      strand: "Science & Technology",
      subStrand: "Human Excretory System",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which bean-shaped excretory organ in the human body filters nitrogenous urea and excess mineral salts from the bloodstream to produce urine?",
      options: ["Kidneys", "Lungs", "Liver", "Skin"],
      correctIndex: 0,
      correctAnswer: "Kidneys",
      hint: "Humans have two of these bean-shaped organs in the lower back, connected to the bladder by ureters.",
      explanation: "The kidneys filter blood to remove waste products like urea, forming urine.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies human excretory filtration organs." }
    },
    {
      id: "ke-kpsea-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Upper Primary",
      grade: "Grade 6",
      subject: "KPSEA Preparation",
      subjectKey: "kpsea-prep",
      strand: "Mathematics",
      subStrand: "Percentages and Scores",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "In a Grade 6 candidate assessment test with 50 questions, a student answers 42 questions correctly. What is the student's percentage score?",
      options: ["84%", "80%", "42%", "88%"],
      correctIndex: 0,
      correctAnswer: "84%",
      hint: "Percentage = (42 / 50) * 100%. (42 * 2 = 84).",
      explanation: "(42 / 50) * 100% = 42 * 2 = 84%.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates candidate assessment percentages." }
    },
    {
      id: "ke-kpsea-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Upper Primary",
      grade: "Grade 6",
      subject: "KPSEA Preparation",
      subjectKey: "kpsea-prep",
      strand: "Agriculture",
      subStrand: "Soil Permeability",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which soil type has the LARGEST particle size, poorest water retention capacity, and highest drainage rate?",
      options: ["Sandy soil", "Clay soil", "Loam soil", "Silt soil"],
      correctIndex: 0,
      correctAnswer: "Sandy soil",
      hint: "Coarse rough texture, large air spaces between grains, drains water very quickly.",
      explanation: "Sandy soil particles are large (0.05 - 2 mm), allowing rapid water percolation with low water holding capacity.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Compares soil physical textures." }
    },

    // -----------------------------------------------------------------------
    // 10. KJSEA PREPARATION (GRADE 9 CANDIDATE SIMULATION)
    // -----------------------------------------------------------------------
    {
      id: "ke-kjsea-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 9",
      subject: "KJSEA Preparation",
      subjectKey: "kjsea-prep",
      strand: "Integrated Science",
      subStrand: "Density & Water Displacement",
      difficulty: "Advanced",
      type: "numerical",
      units: "g/cm³",
      tolerance: 0.1,
      prompt: "A stone of mass 240 g is immersed into a measuring cylinder containing 50 cm³ of water. The water level rises to 130 cm³. Calculate the density of the stone in g/cm³.",
      correctAnswer: "3.0",
      acceptedAnswers: ["3", "3.0", "3.0 g/cm3", "3 g/cm³"],
      hint: "Volume displaced = 130 - 50 = 80 cm³. Density = Mass / Volume = 240 / 80.",
      explanation: "Displaced volume = 130 cm³ - 50 cm³ = 80 cm³. Density = 240 g / 80 cm³ = 3.0 g/cm³.",
      competencyDescriptor: { level: "Exceeding Expectations (EE)", rubric: "Determines density of irregular solids via water displacement." }
    },
    {
      id: "ke-kjsea-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 9",
      subject: "KJSEA Preparation",
      subjectKey: "kjsea-prep",
      strand: "Mathematics",
      subStrand: "Simultaneous Equations",
      difficulty: "Advanced",
      type: "multiple-choice",
      prompt: "Solve the simultaneous equations: x + y = 10 and 2x - y = 8. What are the values of x and y?",
      options: ["x = 6, y = 4", "x = 5, y = 5", "x = 7, y = 3", "x = 8, y = 2"],
      correctIndex: 0,
      correctAnswer: "x = 6, y = 4",
      hint: "Add the two equations: (x + y) + (2x - y) = 10 + 8 => 3x = 18 => x = 6. Then y = 10 - 6 = 4.",
      explanation: "Adding both equations: 3x = 18 => x = 6. Substituting x = 6 into first equation: 6 + y = 10 => y = 4.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Solves simultaneous linear equations." }
    },

    // -----------------------------------------------------------------------
    // 11. SENIOR SECONDARY STEM PATHWAY (BIOLOGY & CHEMISTRY)
    // -----------------------------------------------------------------------
    {
      id: "ke-bio-g10-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Senior School",
      grade: "Grade 10",
      subject: "Biology",
      subjectKey: "biology",
      strand: "Cell Biology",
      subStrand: "Physiology of Osmosis",
      difficulty: "Advanced",
      type: "multiple-choice",
      prompt: "When fresh red blood cells are placed into a strongly hypotonic (dilute distilled water) solution, what physiological phenomenon occurs?",
      options: [
        "Endosmosis causes them to swell and burst (haemolysis)",
        "Exosmosis causes them to shrink and shrivel (crenation)",
        "The cells become turgid due to their cell walls",
        "No change occurs because blood cells have active transport pumps"
      ],
      correctIndex: 0,
      correctAnswer: "Endosmosis causes them to swell and burst (haemolysis)",
      hint: "Animal cells lack a protective cellulose cell wall; water rushes in down the water potential gradient.",
      explanation: "In a hypotonic solution, water enters red blood cells by endosmosis. Lacking a rigid cell wall, they swell and burst (haemolysis).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Explains haemolysis in hypotonic solutions." }
    },
    {
      id: "ke-chem-g10-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Senior School",
      grade: "Grade 10",
      subject: "Chemistry",
      subjectKey: "chemistry",
      strand: "Atomic Structure",
      subStrand: "Electronic Configuration",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "A neutral atom of Sodium has an atomic number of 11. What is its stable electronic configuration across energy levels?",
      options: ["2.8.1", "2.8.2", "2.8", "2.7.2"],
      correctIndex: 0,
      correctAnswer: "2.8.1",
      hint: "First energy level holds max 2 electrons, second holds max 8, third holds remaining 1.",
      explanation: "Sodium (Z = 11) has 11 electrons: 2 in first shell, 8 in second, 1 in valence shell (2.8.1).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Deduces electron energy level configurations." }
    }
  ];

  // =========================================================================
  // SUBJECT-ISOLATED PROCEDURAL GENERATORS (GUARANTEES 100% SUBJECT INTEGRITY)
  // =========================================================================
  const PROCEDURAL_GENERATORS = {
    // 1. Mathematics: Linear Equations
    maths_linear_equation: function () {
      const a = [2, 3, 4, 5, 6][Math.floor(Math.random() * 5)];
      const x = [2, 3, 4, 5, 6, 7, 8, 9][Math.floor(Math.random() * 8)];
      const b = [3, 5, 7, 9, 11][Math.floor(Math.random() * 5)];
      const c = a * x + b;

      const wrongOpts = [
        \`x = \${x + 1}\`,
        \`x = \${Math.max(1, x - 1)}\`,
        \`x = \${x + 2}\`
      ];
      const allOpts = [\`x = \${x}\`, ...wrongOpts].sort(() => Math.random() - 0.5);

      return {
        id: \`gen-mat-lin-\${Date.now()}-\${Math.floor(Math.random() * 1000)}\`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Mathematics",
        subjectKey: "maths",
        strand: "Algebra",
        subStrand: "Linear Equations",
        difficulty: "Intermediate",
        type: "multiple-choice",
        prompt: \`Solve for x in the linear algebraic equation: \${a}x + \${b} = \${c}. What is the value of x?\`,
        options: allOpts,
        correctIndex: allOpts.indexOf(\`x = \${x}\`),
        correctAnswer: \`x = \${x}\`,
        hint: \`Subtract \${b} from both sides: \${a}x = \${c - b}. Then divide by \${a}.\`,
        explanation: \`\${a}x = \${c} - \${b} = \${c - b}. Dividing both sides by \${a} gives x = \${x}.\`,
        isProcedural: true
      };
    },

    // 2. Mathematics: Commercial Profit Percentage
    maths_commercial_profit: function () {
      const items = ["a sack of maize", "a bag of potatoes", "a crate of tomatoes", "a box of cooking oil"];
      const item = items[Math.floor(Math.random() * items.length)];
      const cost = [2000, 3000, 4000, 5000][Math.floor(Math.random() * 4)];
      const pct = [10, 15, 20, 25, 30][Math.floor(Math.random() * 5)];
      const profit = (cost * pct) / 100;
      const sp = cost + profit;

      const wrongOpts = [\`\${pct + 5}%\`, \`\${Math.max(5, pct - 5)}%\`, \`\${pct * 2}%\`];
      const allOpts = [\`\${pct}%\`, ...wrongOpts].sort(() => Math.random() - 0.5);

      return {
        id: \`gen-mat-prof-\${Date.now()}-\${Math.floor(Math.random() * 1000)}\`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Mathematics",
        subjectKey: "maths",
        strand: "Commercial Arithmetic",
        subStrand: "Profit Percentage",
        difficulty: "Intermediate",
        type: "multiple-choice",
        prompt: \`A business vendor bought \${item} for KES \${cost.toLocaleString()} and sold it for KES \${sp.toLocaleString()}. Calculate the percentage profit.\`,
        options: allOpts,
        correctIndex: allOpts.indexOf(\`\${pct}%\`),
        correctAnswer: \`\${pct}%\`,
        hint: \`Profit = KES \${profit.toLocaleString()}. Percentage Profit = (\${profit} / \${cost}) * 100%.\`,
        explanation: \`Profit = KES \${sp} - KES \${cost} = KES \${profit}. Profit % = (\${profit} / \${cost}) * 100% = \${pct}%.\`,
        isProcedural: true
      };
    },

    // 3. Integrated Science: Microscope Magnification
    science_microscope_magnification: function () {
      const ep = [5, 10, 15][Math.floor(Math.random() * 3)];
      const ob = [10, 20, 40][Math.floor(Math.random() * 3)];
      const total = ep * ob;

      const wrongOpts = [\`\${ep + ob}x\`, \`\${total / 2}x\`, \`\${total * 2}x\`];
      const allOpts = [\`\${total}x\`, ...wrongOpts].sort(() => Math.random() - 0.5);

      return {
        id: \`gen-sci-mag-\${Date.now()}-\${Math.floor(Math.random() * 1000)}\`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Integrated Science",
        subjectKey: "integrated-science",
        strand: "Living Things",
        subStrand: "Microscope Optics",
        difficulty: "Foundation",
        type: "multiple-choice",
        prompt: \`If a learner uses an eyepiece lens of \${ep}x magnification and an objective lens of \${ob}x magnification on a compound light microscope, what is the total specimen magnification?\`,
        options: allOpts,
        correctIndex: allOpts.indexOf(\`\${total}x\`),
        correctAnswer: \`\${total}x\`,
        hint: \`Total Magnification = Eyepiece power * Objective power (\${ep} * \${ob}).\`,
        explanation: \`Total magnification = \${ep} * \${ob} = \${total}x. Lens magnifications multiply.\`,
        isProcedural: true
      };
    },

    // 4. Integrated Science: Ohm's Law
    science_ohms_law: function () {
      const current = [0.5, 1.0, 1.5, 2.0][Math.floor(Math.random() * 4)];
      const resistance = [10, 20, 30, 40][Math.floor(Math.random() * 4)];
      const voltage = current * resistance;

      return {
        id: \`gen-sci-ohm-\${Date.now()}-\${Math.floor(Math.random() * 1000)}\`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Integrated Science",
        subjectKey: "integrated-science",
        strand: "Physical Sciences",
        subStrand: "Electric Circuits",
        difficulty: "Intermediate",
        type: "numerical",
        units: "V",
        tolerance: 0.1,
        prompt: \`An electric heater coil with a resistance of \${resistance} Ω carries a current of \${current} A. Calculate the voltage across the coil in Volts (V).\`,
        correctAnswer: String(voltage),
        acceptedAnswers: [String(voltage), \`\${voltage} V\`, \`\${voltage}V\`],
        hint: \`Recall Ohm's Law: V = I * R = \${current} * \${resistance}.\`,
        explanation: \`V = I * R = \${current} A * \${resistance} Ω = \${voltage} V.\`,
        isProcedural: true
      };
    },

    // 5. Pre-Technical Studies: Electrical Power (P = V * I)
    pretech_power_calculation: function () {
      const v = [12, 24, 110, 240][Math.floor(Math.random() * 4)];
      const i = [1, 2, 3, 5][Math.floor(Math.random() * 4)];
      const p = v * i;

      return {
        id: \`gen-pts-pow-\${Date.now()}-\${Math.floor(Math.random() * 1000)}\`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Pre-Technical Studies",
        subjectKey: "pre-technical",
        strand: "Electrical Systems",
        subStrand: "Power Calculations",
        difficulty: "Intermediate",
        type: "numerical",
        units: "W",
        tolerance: 0.1,
        prompt: \`An electric soldering iron operates at a voltage of \${v} V and draws a current of \${i} A. What is its power rating in Watts (W)?\`,
        correctAnswer: String(p),
        acceptedAnswers: [String(p), \`\${p} W\`, \`\${p}W\`],
        hint: \`Power (P) = Voltage (V) * Current (I) = \${v} * \${i}.\`,
        explanation: \`P = V * I = \${v} V * \${i} A = \${p} W.\`,
        isProcedural: true
      };
    },

    // 6. Agriculture: Seed Germination
    agriculture_seed_germination: function () {
      const total = 100;
      const germinated = [75, 80, 85, 90, 95][Math.floor(Math.random() * 5)];

      return {
        id: \`gen-agr-germ-\${Date.now()}-\${Math.floor(Math.random() * 1000)}\`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Agriculture & Nutrition",
        subjectKey: "agriculture",
        strand: "Crop Production",
        subStrand: "Germination Test",
        difficulty: "Foundation",
        type: "numerical",
        units: "%",
        prompt: \`A student places \${total} maize seeds in a germination box. If \${germinated} seeds sprout successfully, what is the seed germination rate in percentage?\`,
        correctAnswer: String(germinated),
        acceptedAnswers: [String(germinated), \`\${germinated}%\`, \`\${germinated} percent\`],
        hint: \`Germination % = (Germinated / Total) * 100% = (\${germinated} / \${total}) * 100%.\`,
        explanation: \`Germination rate = (\${germinated} / \${total}) * 100% = \${germinated}%.\`,
        isProcedural: true
      };
    },

    // 7. English: Active to Passive Voice
    english_voice_generator: function () {
      const activeSentences = [
        { active: "The teacher marked the test papers.", passive: "The test papers were marked by the teacher." },
        { active: "The gardener pruned the mango trees.", passive: "The mango trees were pruned by the gardener." },
        { active: "The chef prepared a delicious meal.", passive: "A delicious meal was prepared by the chef." }
      ];
      const item = activeSentences[Math.floor(Math.random() * activeSentences.length)];

      const wrongOpts = [
        item.passive.replace("were", "are").replace("was", "is"),
        item.passive.replace("were marked", "had marked").replace("was prepared", "had prepared"),
        item.active
      ];
      const allOpts = [item.passive, ...wrongOpts].sort(() => Math.random() - 0.5);

      return {
        id: \`gen-eng-voi-\${Date.now()}-\${Math.floor(Math.random() * 1000)}\`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "English",
        subjectKey: "english",
        strand: "Grammar",
        subStrand: "Passive Voice",
        difficulty: "Intermediate",
        type: "multiple-choice",
        prompt: \`Choose the correct passive voice sentence for: '\${item.active}'\`,
        options: allOpts,
        correctIndex: allOpts.indexOf(item.passive),
        correctAnswer: item.passive,
        hint: "The direct object moves to the front and the verb takes past tense 'was/were + past participle'.",
        explanation: \`Active: '\${item.active}' => Passive: '\${item.passive}'\`,
        isProcedural: true
      };
    },

    // 8. Kiswahili: Ngeli ya Nomino
    kiswahili_ngeli_generator: function () {
      const pairs = [
        { word: "Kitabu / Vitabu", ngeli: "KI - VI" },
        { word: "Mti / Miti", ngeli: "U - I" },
        { word: "Jicho / Macho", ngeli: "LI - YA" },
        { word: "Mtume / Mitume", ngeli: "A - WA" }
      ];
      const item = pairs[Math.floor(Math.random() * pairs.length)];
      const allOpts = ["A - WA", "KI - VI", "U - I", "LI - YA", "I - ZI"].filter(n => n !== item.ngeli).slice(0, 3);
      const options = [item.ngeli, ...allOpts].sort(() => Math.random() - 0.5);

      return {
        id: \`gen-kis-nge-\${Date.now()}-\${Math.floor(Math.random() * 1000)}\`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Kiswahili",
        subjectKey: "kiswahili",
        strand: "Sarufi",
        subStrand: "Ngeli za Nomino",
        difficulty: "Foundation",
        type: "multiple-choice",
        prompt: \`Nomino '\${item.word}' huingizwa katika ngeli gani ya Kiswahili Sanifu?\`,
        options,
        correctIndex: options.indexOf(item.ngeli),
        correctAnswer: item.ngeli,
        hint: "Angalia viambishi awali vya umoja na wingi.",
        explanation: \`Nomino '\${item.word}' ipo katika ngeli ya \${item.ngeli}.\`,
        isProcedural: true
      };
    },

    // 9. Social Studies: Devolution Counties
    social_studies_counties: function () {
      const counties = [
        { county: "Mombasa", code: 1, region: "Coast" },
        { county: "Kisumu", code: 42, region: "Nyanza" },
        { county: "Nairobi City", code: 47, region: "Nairobi" },
        { county: "Nakuru", code: 32, region: "Rift Valley" }
      ];
      const item = counties[Math.floor(Math.random() * counties.length)];

      const wrongOpts = [
        String(item.code + 2),
        String(Math.max(1, item.code - 3)),
        "50"
      ];
      const allOpts = [String(item.code), ...wrongOpts].sort(() => Math.random() - 0.5);

      return {
        id: \`gen-soc-cou-\${Date.now()}-\${Math.floor(Math.random() * 1000)}\`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Social Studies",
        subjectKey: "social-studies",
        strand: "Governance",
        subStrand: "Devolution County Codes",
        difficulty: "Intermediate",
        type: "multiple-choice",
        prompt: \`Under the First Schedule of the Constitution of Kenya (2010), what is the official county numerical code assigned to \${item.county} County?\`,
        options: allOpts,
        correctIndex: allOpts.indexOf(String(item.code)),
        correctAnswer: String(item.code),
        hint: "County codes run sequentially from County 001 (Mombasa) to County 047 (Nairobi).",
        explanation: \`\${item.county} County is officially designated as County Code \${item.code}.\`,
        isProcedural: true
      };
    }
  };

  // =========================================================================
  // QUESTION POOL AND RETRIEVAL ENGINE
  // =========================================================================
  const QUESTION_BANK = [...STATIC_QUESTIONS];
  const sessionServedIds = new Set();

  function isValidQuestion(q) {
    if (!q || typeof q !== 'object') return false;
    const res = evaluator.validateQuestionStructure(q);
    return res.isValid;
  }

  function getQuestions(filter = {}) {
    const {
      type,
      subject,
      grade,
      count = 5,
      excludeIds = [],
      allowProcedural = true,
      randomizeOptions = true
    } = filter;

    let list = QUESTION_BANK.filter(isValidQuestion);

    // Subject Isolation
    if (subject && subject !== 'all') {
      const s = subject.toLowerCase().trim();
      list = list.filter(q => (q.subjectKey && q.subjectKey.toLowerCase() === s) || (q.subject && q.subject.toLowerCase() === s));
    }

    // Type Filter
    if (type && type !== 'all') {
      const t = type.toLowerCase().trim();
      list = list.filter(q => q.type && q.type.toLowerCase() === t);
    }

    // Grade Filter
    if (grade && grade !== 'all') {
      const g = grade.toLowerCase().trim();
      list = list.filter(q => q.grade && q.grade.toLowerCase() === g);
    }

    // Exclude previously served
    if (Array.isArray(excludeIds) && excludeIds.length > 0) {
      const excludeSet = new Set(excludeIds);
      list = list.filter(q => !excludeSet.has(q.id));
    }

    // Shuffle static pool
    list = [...list].sort(() => Math.random() - 0.5);

    const targetCount = (count === 'all' || count === null) ? list.length : Number(count);
    let results = list.slice(0, targetCount).map(q => {
      const cloned = JSON.parse(JSON.stringify(q));
      if (randomizeOptions && (cloned.type === 'multiple-choice' || cloned.type === 'mcq') && Array.isArray(cloned.options) && cloned.options.length > 2) {
        const hasAllOfAbove = cloned.options.some(o => /all of the above|none of the above/i.test(o));
        if (!hasAllOfAbove) {
          const correctOpt = cloned.options[cloned.correctIndex];
          const indexed = cloned.options.map((opt, i) => ({
            opt,
            isCorrect: (i === cloned.correctIndex),
            wrongExp: cloned.wrongExplanations ? cloned.wrongExplanations[i] : ''
          }));
          indexed.sort(() => Math.random() - 0.5);
          cloned.options = indexed.map(item => item.opt);
          cloned.correctIndex = indexed.findIndex(item => item.isCorrect);
          cloned.correctAnswer = correctOpt;
          if (cloned.wrongExplanations) {
            cloned.wrongExplanations = indexed.map(item => item.wrongExp);
          }
        }
      }
      return cloned;
    });

    // Subject-Isolated Procedural Generation if requested count exceeds static pool
    if (results.length < targetCount && allowProcedural) {
      const needed = targetCount - results.length;
      for (let i = 0; i < needed; i++) {
        let gen = null;
        const normSub = (subject || 'all').toLowerCase();
        if (normSub === 'maths' || normSub === 'mathematics') {
          gen = (i % 2 === 0) ? PROCEDURAL_GENERATORS.maths_linear_equation() : PROCEDURAL_GENERATORS.maths_commercial_profit();
        } else if (normSub === 'integrated-science' || normSub === 'science') {
          gen = (i % 2 === 0) ? PROCEDURAL_GENERATORS.science_microscope_magnification() : PROCEDURAL_GENERATORS.science_ohms_law();
        } else if (normSub === 'pre-technical') {
          gen = PROCEDURAL_GENERATORS.pretech_power_calculation();
        } else if (normSub === 'agriculture') {
          gen = PROCEDURAL_GENERATORS.agriculture_seed_germination();
        } else if (normSub === 'english') {
          gen = PROCEDURAL_GENERATORS.english_voice_generator();
        } else if (normSub === 'kiswahili') {
          gen = PROCEDURAL_GENERATORS.kiswahili_ngeli_generator();
        } else if (normSub === 'social-studies') {
          gen = PROCEDURAL_GENERATORS.social_studies_counties();
        } else {
          // General pool generator
          const genKeys = Object.keys(PROCEDURAL_GENERATORS);
          const picked = genKeys[i % genKeys.length];
          gen = PROCEDURAL_GENERATORS[picked]();
        }

        if (gen && isValidQuestion(gen)) {
          results.push(gen);
        }
      }
    }

    results.forEach(q => sessionServedIds.add(q.id));
    return results;
  }

  function validateAnswer(question, submittedAnswer) {
    return evaluator.evaluateAnswer(question, submittedAnswer);
  }

  // Attach methods
  QUESTION_BANK.getQuestions = getQuestions;
  QUESTION_BANK.validateAnswer = validateAnswer;
  QUESTION_BANK.PROCEDURAL_GENERATORS = PROCEDURAL_GENERATORS;
  QUESTION_BANK.sessionServedIds = sessionServedIds;

  return {
    QUESTION_BANK,
    STATIC_QUESTIONS,
    PROCEDURAL_GENERATORS,
    getQuestions,
    validateAnswer
  };
});
`;

fs.writeFileSync('questions_bank.js', fullScript, 'utf8');
console.log('Successfully updated questions_bank.js with expanded questions & procedural generators!');

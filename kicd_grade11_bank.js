// =============================================================================
// MYRO EDUCATION PLATFORM — DEDICATED GRADE 11 SENIOR SCHOOL QUESTION BANK
// Aligned to Kenya KICD Senior School CBC (2-6-3-3) — Grade 11 Specialization
// Strictly separate from Grade 9–10 and Grade 12 question banks.
// Covers Compulsory Core (Mathematics, English, Kiswahili, CSL) +
// STEM (Biology, Chemistry, Physics, Computer Studies) +
// Social Sciences (History & Citizenship, Geography, Business & Economics) +
// Arts & Sports Science.
// =============================================================================
'use strict';

const GRADE_11_QUESTIONS = [
  // ==================== GRADE 11 MATHEMATICS (CORE & ADVANCED) ====================
  {
    id: 'g11-mat-01', grade: 'Grade 11', pathway: 'Core / STEM', subject: 'Core & Advanced Mathematics', subjectKey: 'g11-maths',
    strand: 'Calculus I: Differentiation', subStrand: 'Power Rule & Gradient Functions',
    learningObjective: 'Differentiate polynomial functions from first principles and power rules.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Find the derivative dy/dx of the function y = 4x³ - 6x² + 5x - 9.',
    options: ['12x² - 12x + 5', '12x² - 6x + 5', '4x² - 12x + 5', '12x³ - 12x² + 5'],
    correctIndex: 0, correctAnswer: '12x² - 12x + 5',
    explanation: 'Applying d/dx(axⁿ) = n·axⁿ⁻¹ term by term gives 12x² - 12x + 5; the derivative of constant -9 is 0.'
  },
  {
    id: 'g11-mat-02', grade: 'Grade 11', pathway: 'Core / STEM', subject: 'Core & Advanced Mathematics', subjectKey: 'g11-maths',
    strand: 'Calculus I: Differentiation', subStrand: 'Stationary Points',
    learningObjective: 'Determine coordinates of turning points using dy/dx = 0.',
    difficulty: 'Challenge', type: 'numerical', marks: 3,
    prompt: 'A curve has equation y = x² - 8x + 19. Find the x-coordinate of its minimum stationary point.',
    correctAnswer: '4', tolerance: 0.01,
    explanation: 'Set dy/dx = 2x - 8 = 0, giving x = 4. Since d²y/dx² = 2 > 0, x = 4 is a minimum.'
  },
  {
    id: 'g11-mat-03', grade: 'Grade 11', pathway: 'Core / STEM', subject: 'Core & Advanced Mathematics', subjectKey: 'g11-maths',
    strand: 'Logarithms & Exponentials', subStrand: 'Laws of Logarithms',
    learningObjective: 'Solve logarithmic equations using product and quotient laws.',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Solve for x: log₂(x) + log₂(4) = 5.',
    correctAnswer: '8', tolerance: 0.01,
    explanation: 'log₂(4x) = 5 ⇒ 4x = 2⁵ = 32 ⇒ x = 8.'
  },
  {
    id: 'g11-mat-04', grade: 'Grade 11', pathway: 'Core / STEM', subject: 'Core & Advanced Mathematics', subjectKey: 'g11-maths',
    strand: 'Sequences & Series', subStrand: 'Geometric Progressions',
    learningObjective: 'Calculate terms and sums of geometric progressions in financial contexts.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'A Kenyan SACCO pays 10% annual compound interest on a KES 20,000 deposit. What is the amount after 2 complete years?',
    options: ['KES 24,200', 'KES 24,000', 'KES 22,200', 'KES 26,620'],
    correctIndex: 0, correctAnswer: 'KES 24,200',
    explanation: 'A = P(1 + r)ⁿ = 20,000 × (1.10)² = 20,000 × 1.21 = KES 24,200.'
  },
  {
    id: 'g11-mat-05', grade: 'Grade 11', pathway: 'Core / STEM', subject: 'Core & Advanced Mathematics', subjectKey: 'g11-maths',
    strand: 'Trigonometry II', subStrand: 'Identities & Radians',
    learningObjective: 'Convert between degrees and radians and apply trigonometric identities.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Express 150° in radians as an exact multiple of π.',
    options: ['5π/6', '3π/4', '2π/3', '7π/6'],
    correctIndex: 0, correctAnswer: '5π/6',
    explanation: '150° × (π / 180°) = 15π / 18 = 5π/6 radians.'
  },
  {
    id: 'g11-mat-06', grade: 'Grade 11', pathway: 'Core / STEM', subject: 'Core & Advanced Mathematics', subjectKey: 'g11-maths',
    strand: 'Vectors in 2D & 3D', subStrand: 'Magnitude & Dot Product',
    learningObjective: 'Compute scalar (dot) product and identify orthogonal vectors.',
    difficulty: 'Challenge', type: 'true-false', marks: 2,
    prompt: 'True or False: The vectors u = (3, -6) and v = (4, 2) are perpendicular (orthogonal).',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'u · v = (3)(4) + (-6)(2) = 12 - 12 = 0. Since the dot product is zero, the vectors are perpendicular.'
  },
  {
    id: 'g11-mat-07', grade: 'Grade 11', pathway: 'Core / STEM', subject: 'Core & Advanced Mathematics', subjectKey: 'g11-maths',
    strand: 'Probability & Binomial Expansion', subStrand: 'Conditional Probability',
    learningObjective: 'Apply conditional probability and independence rules.',
    difficulty: 'Challenge', type: 'written', marks: 4, requiresManualReview: true,
    prompt: 'Two independent weather stations in Eldoret and Nakuru have probabilities 0.7 and 0.6 respectively of recording rainfall on a given April afternoon. Show step-by-step working to find the probability that (a) both record rain, and (b) at least one records rain.',
    modelAnswer: '(a) P(E ∩ N) = 0.7 × 0.6 = 0.42. (b) P(E ∪ N) = 0.7 + 0.6 - 0.42 = 0.88 (or 1 - 0.3×0.4 = 0.88).',
    rubric: '1 mark for independence multiplication formula, 1 mark for 0.42, 1 mark for union/complement method, 1 mark for 0.88.',
    explanation: 'Independent events multiply for intersection; use complement 1 - P(neither) for at least one.'
  },
  {
    id: 'g11-mat-08', grade: 'Grade 11', pathway: 'Core / STEM', subject: 'Core & Advanced Mathematics', subjectKey: 'g11-maths',
    strand: 'Functions & Polynomials', subStrand: 'Factor & Remainder Theorem',
    learningObjective: 'Apply the Remainder Theorem to evaluate polynomial divisors.',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Find the remainder when f(x) = x³ - 2x² + 4x - 3 is divided by (x - 2).',
    correctAnswer: '5', tolerance: 0.01,
    explanation: 'By the Remainder Theorem, remainder = f(2) = 8 - 8 + 8 - 3 = 5.'
  },

  // ==================== GRADE 11 ENGLISH (COMPULSORY CORE) ====================
  {
    id: 'g11-eng-01', grade: 'Grade 11', pathway: 'Core', subject: 'English (Senior Core)', subjectKey: 'g11-english',
    strand: 'Academic Reading & Rhetoric', subStrand: 'Argumentative Tone & Bias',
    learningObjective: 'Identify rhetorical devices and evaluate persuasive arguments.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'In an editorial arguing for geothermal expansion in Olkaria, the writer cites Ministry of Energy megawatt statistics before quoting local engineers. Which rhetorical appeal is primarily being established?',
    options: ['Logos and Ethos (evidence and expert credibility)', 'Pathos alone (emotional plea)', 'Hyperbole and satire', 'Irony and understatement'],
    correctIndex: 0, correctAnswer: 'Logos and Ethos (evidence and expert credibility)',
    explanation: 'Statistics appeal to logic (logos) while qualified engineers reinforce authority and credibility (ethos).'
  },
  {
    id: 'g11-eng-02', grade: 'Grade 11', pathway: 'Core', subject: 'English (Senior Core)', subjectKey: 'g11-english',
    strand: 'Syntax & Grammar Mastery', subStrand: 'Subjunctive & Complex Clauses',
    learningObjective: 'Construct grammatically accurate formal academic sentences.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Choose the sentence that uses formal academic syntax correctly:',
    options: [
      'The committee recommended that every county allocate funds for digital libraries.',
      'The committee recommended that every county allocates funds for digital libraries.',
      'The committee recommended that every county allocating funds for digital libraries.',
      'The committee recommended every county to allocates funds for digital libraries.'
    ],
    correctIndex: 0, correctAnswer: 'The committee recommended that every county allocate funds for digital libraries.',
    explanation: 'After mandative verbs like "recommended that", formal English uses the bare infinitive subjunctive ("allocate").'
  },
  {
    id: 'g11-eng-03', grade: 'Grade 11', pathway: 'Core', subject: 'English (Senior Core)', subjectKey: 'g11-english',
    strand: 'Functional & Academic Writing', subStrand: 'Research Summaries & Citations',
    learningObjective: 'Distinguish paraphrasing from plagiarism in research writing.',
    difficulty: 'Foundation', type: 'true-false', marks: 2,
    prompt: 'True or False: Paraphrasing an author’s statistical argument in your own words removes the need to cite the original source in an academic report.',
    options: ['True', 'False'], correctIndex: 1, correctAnswer: 'False',
    explanation: 'Even when paraphrased into your own words, ideas and data taken from another source must always be cited.'
  },
  {
    id: 'g11-eng-04', grade: 'Grade 11', pathway: 'Core', subject: 'English (Senior Core)', subjectKey: 'g11-english',
    strand: 'Oral & Literary Analysis', subStrand: 'Stylistic Devices',
    learningObjective: 'Match literary devices to their analytical definitions.',
    difficulty: 'Standard', type: 'matching', marks: 4,
    prompt: 'Match each Grade 11 literary and rhetorical device to its correct definition.',
    pairs: [
      { key: 'Juxtaposition', val: 'Placing two contrasting ideas side by side for effect' },
      { key: 'Euphemism', val: 'Substituting a milder expression for a harsh reality' },
      { key: 'Anaphora', val: 'Deliberate repetition of words at the start of successive clauses' },
      { key: 'Foreshadowing', val: 'Subtle clues hinting at events later in the narrative' }
    ],
    correctAnswer: 'Juxtaposition -> contrasting ideas; Euphemism -> milder expression; Anaphora -> repetition at start; Foreshadowing -> subtle clues',
    explanation: 'Recognising structural and rhetorical devices enables deeper textual analysis in Senior School.'
  },
  {
    id: 'g11-eng-05', grade: 'Grade 11', pathway: 'Core', subject: 'English (Senior Core)', subjectKey: 'g11-english',
    strand: 'Critical Composition', subStrand: 'Synthesis Essays',
    learningObjective: 'Write a structured analytical paragraph with claim, evidence, and commentary.',
    difficulty: 'Challenge', type: 'written', marks: 5, requiresManualReview: true,
    prompt: 'Write a well-structured argumentative paragraph (80–120 words) evaluating whether Kenyan senior schools should require every student to complete a digital literacy project regardless of pathway. Include a clear thesis claim, one concrete example, and a counterargument rebuttal.',
    modelAnswer: 'A strong response states a clear claim, cites a practical application across STEM/Social Sciences/Arts, acknowledges a limitation (e.g. hardware access), and offers a reasoned rebuttal.',
    rubric: '1 mark clear thesis, 2 marks specific supporting evidence, 1 mark counterargument & rebuttal, 1 mark formal register & grammar.',
    explanation: 'Grade 11 argumentative writing emphasises logical cohesion, evidence integration, and formal register.'
  },

  // ==================== GRADE 11 KISWAHILI (COMPULSORY CORE) ====================
  {
    id: 'g11-kis-01', grade: 'Grade 11', pathway: 'Core', subject: 'Kiswahili (Senior Core)', subjectKey: 'g11-kiswahili',
    strand: 'Sarufi na Matumizi ya Lugha', subStrand: 'Virejeshi na Sentensi Changamano',
    learningObjective: 'Tumia O-rejeshi kwa usahihi katika sentensi changamano.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Chagua sentensi sahihi kisarufi inayotumia O-rejeshi katika ngeli ya KI-VI (wingi):',
    options: [
      'Vitabu vilivyosomwa na wanafunzi vimehifadhiwa maktabani.',
      'Vitabu kilichosomwa na wanafunzi vimehifadhiwa maktabani.',
      'Vitabu iliyosomwa na wanafunzi vimehifadhiwa maktabani.',
      'Vitabu waliosomwa na wanafunzi vimehifadhiwa maktabani.'
    ],
    correctIndex: 0, correctAnswer: 'Vitabu vilivyosomwa na wanafunzi vimehifadhiwa maktabani.',
    explanation: 'Ngeli ya KI-VI wingi hutumia kiambishi "vi-" na O-rejeshi "-vyo-" (vilivyosomwa).'
  },
  {
    id: 'g11-kis-02', grade: 'Grade 11', pathway: 'Core', subject: 'Kiswahili (Senior Core)', subjectKey: 'g11-kiswahili',
    strand: 'Fasihi Simulizi na Andishi', subStrand: 'Tamathali za Usemi',
    learningObjective: 'Tofautisha tamathali za usemi katika riwaya na ushairi.',
    difficulty: 'Standard', type: 'matching', marks: 4,
    prompt: 'Oanisha tamathali ya usemi na maana yake sahihi katika uchambuzi wa fasihi:',
    pairs: [
      { key: 'Sitiari', val: 'Ulinganisho wa moja kwa moja bila kutumia viunganishi kama "mithili ya"' },
      { key: 'Tashihisi', val: 'Kukipa kitu kisicho na uhai sifa za binadamu' },
      { key: 'Chuku', val: 'Kutia chumvi jambo kupita kiasi ili kusisitiza' },
      { key: 'Kejeli', val: 'Kusema kinyume na unachokusudia ili kukosoa au kudhihaki' }
    ],
    correctAnswer: 'Sitiari -> ulinganisho moja kwa moja; Tashihisi -> sifa za binadamu; Chuku -> kutia chumvi; Kejeli -> kinyume cha kusudio',
    explanation: 'Tamathali hizi ni nguzo muhimu za uhakiki wa ushairi, riwaya na tamthilia katika Gredi ya 11.'
  },
  {
    id: 'g11-kis-03', grade: 'Grade 11', pathway: 'Core', subject: 'Kiswahili (Senior Core)', subjectKey: 'g11-kiswahili',
    strand: 'Isimujamii', subStrand: 'Sajili za Lugha',
    learningObjective: 'Bainisha sifa za sajili ya mahakamani na kitaaluma.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Ni sifa ipi INAYOTAMBULISHA sajili ya mahakamani nchini Kenya?',
    options: [
      'Matumizi ya istilahi za kisheria kama "mshtakiwa", "ushahidi" na "hukumu" pamoja na lugha rasmi isiyo na utata',
      'Matumizi ya misimu ya mitaani na vifupisho vya mitandao',
      'Lugha ya kishairi yenye mizani na vina pekee',
      'Lugha ya biashara yenye punguzo la bei na matangazo'
    ],
    correctIndex: 0, correctAnswer: 'Matumizi ya istilahi za kisheria kama "mshtakiwa", "ushahidi" na "hukumu" pamoja na lugha rasmi isiyo na utata',
    explanation: 'Sajili ya mahakamani hutumia lugha rasmi, istilahi maalum za kisheria, na muundo wa kueleweka bayana.'
  },
  {
    id: 'g11-kis-04', grade: 'Grade 11', pathway: 'Core', subject: 'Kiswahili (Senior Core)', subjectKey: 'g11-kiswahili',
    strand: 'Ushairi', subStrand: 'Bahari za Ushairi',
    learningObjective: 'Tambua shairi la tarbia kulingana na idadi ya mishororo.',
    difficulty: 'Foundation', type: 'short-answer', marks: 2,
    prompt: 'Shairi lenye mishororo minne katika kila ubeti huitwaje katika ushairi wa Kiswahili?',
    correctAnswer: 'Tarbia', acceptedAnswers: ['tarbia', 'shairi la tarbia'],
    explanation: 'Shairi lenye mishororo minne (4) kwa kila ubeti huitwa tarbia (tathlitha = 3, takhmisa = 5).'
  },

  // ==================== GRADE 11 BIOLOGY (STEM) ====================
  {
    id: 'g11-bio-01', grade: 'Grade 11', pathway: 'STEM', subject: 'Biology', subjectKey: 'g11-biology',
    strand: 'Cellular Respiration & Bioenergetics', subStrand: 'Aerobic vs Anaerobic Pathways',
    learningObjective: 'Compare ATP yield and cellular sites of glycolysis, Krebs cycle, and oxidative phosphorylation.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Where in a eukaryotic cell does the Krebs (citric acid) cycle take place?',
    options: ['Mitochondrial matrix', 'Cytoplasm (cytosol)', 'Inner thylakoid membrane', 'Smooth endoplasmic reticulum'],
    correctIndex: 0, correctAnswer: 'Mitochondrial matrix',
    explanation: 'Glycolysis occurs in the cytoplasm, whereas the Krebs cycle takes place inside the mitochondrial matrix.'
  },
  {
    id: 'g11-bio-02', grade: 'Grade 11', pathway: 'STEM', subject: 'Biology', subjectKey: 'g11-biology',
    strand: 'Homeostasis & Excretion', subStrand: 'Nephron Ultrafiltration & Osmoregulation',
    learningObjective: 'Explain the hormonal role of ADH in regulating water reabsorption.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'During a hot dry afternoon in Turkana, a runner loses water through sweat. How does the pituitary gland respond to restore blood osmotic pressure?',
    options: [
      'Secretes more ADH, increasing permeability of the collecting duct to water',
      'Stops secreting ADH so large volumes of dilute urine are produced',
      'Secretes insulin to increase glucose excretion in the glomerulus',
      'Decreases reabsorption of water in the loop of Henle'
    ],
    correctIndex: 0, correctAnswer: 'Secretes more ADH, increasing permeability of the collecting duct to water',
    explanation: 'High blood osmotic pressure triggers ADH release, inserting aquaporins in the collecting duct to conserve water.'
  },
  {
    id: 'g11-bio-03', grade: 'Grade 11', pathway: 'STEM', subject: 'Biology', subjectKey: 'g11-biology',
    strand: 'Ecology & Kenyan Ecosystems', subStrand: 'Population Dynamics & Trophic Efficiency',
    learningObjective: 'Order the stages of ecological energy flow and interpret trophic losses.',
    difficulty: 'Standard', type: 'ordering', marks: 3,
    prompt: 'Order these organisms in a Maasai Mara savanna food chain from primary producer to tertiary consumer:',
    correctOrder: ['Star Grass (Producer)', 'Zebra (Primary Consumer)', 'Cheetah (Secondary Consumer)', 'Lion (Apex Predator)'],
    explanation: 'Energy enters via photosynthetic producers and flows upward with roughly 90% lost as heat/metabolism at each trophic transfer.'
  },
  {
    id: 'g11-bio-04', grade: 'Grade 11', pathway: 'STEM', subject: 'Biology', subjectKey: 'g11-biology',
    strand: 'Plant Physiology', subStrand: 'Photosynthesis Light & Calvin Stages',
    learningObjective: 'Distinguish light-dependent reactions from the Calvin cycle.',
    difficulty: 'Challenge', type: 'multi-select', marks: 3,
    prompt: 'Select ALL direct products of the light-dependent reactions of photosynthesis in chloroplasts:',
    options: ['ATP', 'NADPH', 'Oxygen (O₂)', 'Glucose (C₆H₁₂O₆)'],
    correctIndices: [0, 1, 2], correctAnswers: ['ATP', 'NADPH', 'Oxygen (O₂)'],
    explanation: 'Light-dependent reactions split water (photolysis) to release O₂ and generate ATP and NADPH; glucose is synthesised later in the Calvin cycle.'
  },

  // ==================== GRADE 11 CHEMISTRY (STEM) ====================
  {
    id: 'g11-che-01', grade: 'Grade 11', pathway: 'STEM', subject: 'Chemistry', subjectKey: 'g11-chemistry',
    strand: 'Stoichiometry & The Mole', subStrand: 'Molarity & Titration Calculations',
    learningObjective: 'Calculate molar concentration and neutralisation volumes accurately.',
    difficulty: 'Standard', type: 'numerical', marks: 3,
    prompt: '25.0 cm³ of 0.20 M NaOH is completely neutralised by 20.0 cm³ of HCl solution. Calculate the molarity (mol/dm³) of the HCl solution.',
    correctAnswer: '0.25', tolerance: 0.01, units: 'M',
    explanation: 'Moles of NaOH = 0.025 × 0.20 = 0.005 mol. 1:1 ratio ⇒ Moles HCl = 0.005 mol. Molarity = 0.005 / 0.020 = 0.25 M.'
  },
  {
    id: 'g11-che-02', grade: 'Grade 11', pathway: 'STEM', subject: 'Chemistry', subjectKey: 'g11-chemistry',
    strand: 'Chemical Energetics', subStrand: 'Enthalpy Changes & Hess’s Law',
    learningObjective: 'Interpret endothermic and exothermic enthalpy diagrams.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'For an exothermic reaction such as the combustion of ethanol, which statement about enthalpy change (ΔH) is correct?',
    options: [
      'ΔH is negative because products have lower enthalpy than reactants',
      'ΔH is positive because heat is absorbed from the surroundings',
      'ΔH equals zero because energy is conserved',
      'Products have higher potential energy than reactants'
    ],
    correctIndex: 0, correctAnswer: 'ΔH is negative because products have lower enthalpy than reactants',
    explanation: 'Exothermic reactions release thermal energy to the surroundings, so H(products) < H(reactants) and ΔH < 0.'
  },
  {
    id: 'g11-che-03', grade: 'Grade 11', pathway: 'STEM', subject: 'Chemistry', subjectKey: 'g11-chemistry',
    strand: 'Reaction Kinetics & Equilibrium', subStrand: 'Le Chatelier’s Principle',
    learningObjective: 'Predict equilibrium shifts in industrial processes like the Haber process.',
    difficulty: 'Challenge', type: 'multiple-choice', marks: 2,
    prompt: 'In the Haber process N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔH = -92 kJ/mol), what happens to the equilibrium yield of ammonia if pressure is increased at constant temperature?',
    options: [
      'Equilibrium shifts right, increasing ammonia yield because there are fewer gas moles on the product side',
      'Equilibrium shifts left, reducing ammonia yield',
      'No change occurs because pressure does not affect gaseous equilibria',
      'The iron catalyst shifts the equilibrium position to the right'
    ],
    correctIndex: 0, correctAnswer: 'Equilibrium shifts right, increasing ammonia yield because there are fewer gas moles on the product side',
    explanation: '4 moles of reactant gas form 2 moles of product gas; increasing pressure favours the side with fewer gaseous moles.'
  },
  {
    id: 'g11-che-04', grade: 'Grade 11', pathway: 'STEM', subject: 'Chemistry', subjectKey: 'g11-chemistry',
    strand: 'Organic Chemistry I', subStrand: 'Homologous Series & Functional Groups',
    learningObjective: 'Identify alkanes, alkenes, alcohols, and carboxylic acids by functional group.',
    difficulty: 'Standard', type: 'matching', marks: 4,
    prompt: 'Match each organic homologous series to its characteristic functional group:',
    pairs: [
      { key: 'Alkene', val: 'Carbon-carbon double bond (C=C)' },
      { key: 'Alkanol (Alcohol)', val: 'Hydroxyl group (-OH)' },
      { key: 'Alkanoic Acid', val: 'Carboxyl group (-COOH)' },
      { key: 'Ester', val: 'Alkyl alkanoate linkage (-COO-)' }
    ],
    correctAnswer: 'Alkene -> C=C; Alkanol -> -OH; Alkanoic Acid -> -COOH; Ester -> -COO-',
    explanation: 'Functional groups govern reactivity and naming in Grade 11 Organic Chemistry.'
  },

  // ==================== GRADE 11 PHYSICS (STEM) ====================
  {
    id: 'g11-phy-01', grade: 'Grade 11', pathway: 'STEM', subject: 'Physics', subjectKey: 'g11-physics',
    strand: 'Kinematics & Dynamics', subStrand: 'Equations of Uniformly Accelerated Motion',
    learningObjective: 'Apply SUVAT equations to linear and projectile motion.',
    difficulty: 'Standard', type: 'numerical', marks: 3,
    prompt: 'A matatu accelerates uniformly from rest along Thika Road at 2.5 m/s² for 8.0 seconds. Calculate the distance (in metres) it travels during this time.',
    correctAnswer: '80', tolerance: 0.1, units: 'm',
    explanation: 'Using s = ut + ½at² with u = 0, a = 2.5, t = 8: s = 0 + 0.5 × 2.5 × 64 = 80 m.'
  },
  {
    id: 'g11-phy-02', grade: 'Grade 11', pathway: 'STEM', subject: 'Physics', subjectKey: 'g11-physics',
    strand: 'Waves & Optics', subStrand: 'Snell’s Law & Total Internal Reflection',
    learningObjective: 'Apply refractive index and conditions for total internal reflection in fibre optics.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Which two conditions are BOTH required for total internal reflection inside a Kenyan fibre-optic cable?',
    options: [
      'Light travels from an optically denser medium to a less dense medium AND angle of incidence exceeds the critical angle',
      'Light travels from air into glass AND angle of incidence is less than the critical angle',
      'Light strikes the boundary at 0° AND frequency doubles',
      'Refractive index of cladding is higher than that of the core'
    ],
    correctIndex: 0, correctAnswer: 'Light travels from an optically denser medium to a less dense medium AND angle of incidence exceeds the critical angle',
    explanation: 'Total internal reflection requires n₁ > n₂ and θᵢ > θ_c = arcsin(n₂/n₁).'
  },
  {
    id: 'g11-phy-03', grade: 'Grade 11', pathway: 'STEM', subject: 'Physics', subjectKey: 'g11-physics',
    strand: 'Current Electricity II', subStrand: 'Internal Resistance & EMF',
    learningObjective: 'Relate terminal potential difference, EMF, and internal resistance.',
    difficulty: 'Challenge', type: 'numerical', marks: 3,
    prompt: 'A battery with EMF 12.0 V and internal resistance 0.5 Ω drives a current of 2.0 A through an external circuit. Calculate the terminal potential difference (in Volts) across the battery.',
    correctAnswer: '11', tolerance: 0.05, units: 'V',
    explanation: 'V = E - Ir = 12.0 - (2.0 × 0.5) = 11.0 V.'
  },

  // ==================== GRADE 11 COMPUTER STUDIES & ICT (STEM) ====================
  {
    id: 'g11-ict-01', grade: 'Grade 11', pathway: 'STEM', subject: 'Computer Studies & ICT', subjectKey: 'g11-computer',
    strand: 'Data Representation & Logic', subStrand: 'Binary & Hexadecimal Conversion',
    learningObjective: 'Convert accurately between decimal, binary, and hexadecimal representations.',
    difficulty: 'Standard', type: 'short-answer', marks: 2,
    prompt: 'Convert the decimal number 173 into hexadecimal (without the 0x prefix).',
    correctAnswer: 'AD', acceptedAnswers: ['AD', 'ad', '0xAD'],
    explanation: '173 ÷ 16 = 10 (A) remainder 13 (D), so 173₁₀ = AD₁₆.'
  },
  {
    id: 'g11-ict-02', grade: 'Grade 11', pathway: 'STEM', subject: 'Computer Studies & ICT', subjectKey: 'g11-computer',
    strand: 'Relational Databases & SQL', subStrand: 'Normalisation & Keys',
    learningObjective: 'Differentiate primary keys, foreign keys, and 3rd Normal Form.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'In a school relational database with tables Students(student_id, name, class_id) and Classes(class_id, class_name), what role does class_id play in the Students table?',
    options: ['Foreign key referencing Classes(class_id)', 'Composite primary key', 'Superkey only', 'Unindexed comment field'],
    correctIndex: 0, correctAnswer: 'Foreign key referencing Classes(class_id)',
    explanation: 'class_id in Students links each student record to its corresponding row in Classes, enforcing referential integrity.'
  },
  {
    id: 'g11-ict-03', grade: 'Grade 11', pathway: 'STEM', subject: 'Computer Studies & ICT', subjectKey: 'g11-computer',
    strand: 'Programming & Algorithms', subStrand: 'Time Complexity & Searching',
    learningObjective: 'Compare linear search and binary search preconditions and performance.',
    difficulty: 'Standard', type: 'true-false', marks: 2,
    prompt: 'True or False: Binary search requires the input array to be sorted in order to guarantee a correct result.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Binary search halves the search space by comparing the target with the midpoint, which is only valid on sorted data.'
  },

  // ==================== GRADE 11 SOCIAL SCIENCES (HISTORY, GEOGRAPHY, BUSINESS) ====================
  {
    id: 'g11-his-01', grade: 'Grade 11', pathway: 'Social Sciences', subject: 'History & Citizenship', subjectKey: 'g11-history-gov',
    strand: 'Constitutional Development in Kenya', subStrand: 'Devolution & Separation of Powers',
    learningObjective: 'Analyse the structure and checks of Kenya’s 2010 Constitution.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Under the Constitution of Kenya (2010), which legislative house has the primary constitutional mandate to represent and protect the interests of the 47 counties?',
    options: ['The Senate', 'The Judicial Service Commission', 'The Cabinet', 'The County Assembly alone'],
    correctIndex: 0, correctAnswer: 'The Senate',
    explanation: 'Article 96 of the Constitution of Kenya (2010) establishes the Senate to represent counties and protect county interests.'
  },
  {
    id: 'g11-his-02', grade: 'Grade 11', pathway: 'Social Sciences', subject: 'History & Citizenship', subjectKey: 'g11-history-gov',
    strand: 'Regional Integration in Africa', subStrand: 'East African Community (EAC)',
    learningObjective: 'Evaluate the economic and political pillars of the East African Community.',
    difficulty: 'Standard', type: 'ordering', marks: 3,
    prompt: 'Arrange the four progressive stages of East African Community (EAC) integration in the correct planned sequence:',
    correctOrder: ['Customs Union', 'Common Market', 'Monetary Union', 'Political Federation'],
    explanation: 'The EAC Treaty defines four pillars in sequence: Customs Union → Common Market → Monetary Union → Political Federation.'
  },
  {
    id: 'g11-bus-01', grade: 'Grade 11', pathway: 'Social Sciences', subject: 'Business Studies & Economics', subjectKey: 'g11-business-econ',
    strand: 'Microeconomics', subStrand: 'Price Elasticity of Demand',
    learningObjective: 'Calculate and interpret price elasticity of demand.',
    difficulty: 'Standard', type: 'numerical', marks: 3,
    prompt: 'When the price of a brand of Kenyan tea increases by 10%, the quantity demanded falls by 5%. Calculate the absolute value of the Price Elasticity of Demand (PED).',
    correctAnswer: '0.5', tolerance: 0.01,
    explanation: 'PED = |% change in Qd / % change in P| = |-5% / 10%| = 0.5 (price inelastic).'
  },
  {
    id: 'g11-bus-02', grade: 'Grade 11', pathway: 'Social Sciences', subject: 'Business Studies & Economics', subjectKey: 'g11-business-econ',
    strand: 'Financial Accounting', subStrand: 'Double-Entry Bookkeeping',
    learningObjective: 'Apply accounting equations and ledger classification.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'A Kisumu agribusiness purchases a delivery van worth KES 1,800,000 by paying KES 500,000 from bank and taking a bank loan for the balance. What is the net effect on Owner’s Equity?',
    options: [
      'No change (Assets increase by KES 1,300,000 and Liabilities increase by KES 1,300,000)',
      'Owner’s Equity increases by KES 1,800,000',
      'Owner’s Equity decreases by KES 500,000',
      'Liabilities decrease by KES 1,300,000'
    ],
    correctIndex: 0, correctAnswer: 'No change (Assets increase by KES 1,300,000 and Liabilities increase by KES 1,300,000)',
    explanation: 'Assets = Liabilities + Equity: Van (+1.8M) - Bank (-0.5M) = +1.3M net Assets; Loan (+1.3M) Liabilities ⇒ Equity unchanged.'
  },

  // ==================== GRADE 11 COMMUNITY SERVICE LEARNING (COMPULSORY CORE) ====================
  {
    id: 'g11-csl-01', grade: 'Grade 11', pathway: 'Core', subject: 'Community Service Learning (CSL)', subjectKey: 'g11-csl',
    strand: 'Civic Inquiry & Project Design', subStrand: 'Needs Assessment & Sustainability',
    learningObjective: 'Design an evidence-based community project using participatory needs assessment.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'What is the essential FIRST step before a Grade 11 CSL group launches a rainwater-harvesting initiative for a local primary school?',
    options: [
      'Conducting a participatory needs assessment with school and community stakeholders',
      'Immediately purchasing storage tanks without consulting the school',
      'Writing the final reflection report before fieldwork starts',
      'Excluding community elders to save time'
    ],
    correctIndex: 0, correctAnswer: 'Conducting a participatory needs assessment with school and community stakeholders',
    explanation: 'Effective KICD Community Service Learning begins with collaborative needs identification to ensure relevance and ownership.'
  },
  {
    id: 'g11-csl-02', grade: 'Grade 11', pathway: 'Core', subject: 'Community Service Learning (CSL)', subjectKey: 'g11-csl',
    strand: 'Ethical Leadership & Reflection', subStrand: 'Impact Evaluation',
    learningObjective: 'Distinguish community service learning from one-off charity.',
    difficulty: 'Challenge', type: 'written', marks: 4, requiresManualReview: true,
    prompt: 'Explain two ways Community Service Learning (CSL) differs from one-off charitable donations, and outline how a Grade 11 learner can measure long-term impact of a tree-nursery project.',
    modelAnswer: 'CSL integrates curriculum competencies with structured reflection and sustainable community partnership rather than passive charity; impact can be tracked via seedling survival rates after 6–12 months and community maintenance ownership.',
    rubric: '2 marks for two clear CSL vs charity distinctions; 2 marks for concrete, measurable sustainability indicators.',
    explanation: 'CSL combines academic application, reciprocity with the community, and measurable sustained impact.'
  }
];

module.exports = { GRADE_11_QUESTIONS };

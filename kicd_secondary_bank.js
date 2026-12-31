// =============================================================================
// MYRO EDUCATION PLATFORM — KICD / CBC JUNIOR & SENIOR SCHOOL QUIZ BANK
// Covers: Junior School (Grades 7–9 & KJSEA), Senior School (Grades 10–12)
// Pathways: STEM | Social Sciences | Arts & Sports Science + Core Subjects
// =============================================================================

'use strict';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeUniqueDistractors(correctStr, candidates) {
  const seen = new Set([String(correctStr).trim()]);
  const out = [];
  for (const c of candidates) {
    const s = String(c).trim();
    if (s && !seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
    if (out.length === 3) break;
  }
  return out;
}

const TOWNS = ['Nakuru', 'Kisumu', 'Eldoret', 'Nyeri', 'Thika', 'Machakos', 'Mombasa', 'Kericho', 'Kitale', 'Embu'];
const ELEMENTS_G8 = [
  { sym: 'Li', name: 'Lithium', Z: 3, A: 7 },
  { sym: 'Be', name: 'Beryllium', Z: 4, A: 9 },
  { sym: 'C', name: 'Carbon', Z: 6, A: 12 },
  { sym: 'N', name: 'Nitrogen', Z: 7, A: 14 },
  { sym: 'O', name: 'Oxygen', Z: 8, A: 16 },
  { sym: 'F', name: 'Fluorine', Z: 9, A: 19 },
  { sym: 'Ne', name: 'Neon', Z: 10, A: 20 },
  { sym: 'Na', name: 'Sodium', Z: 11, A: 23 },
  { sym: 'Mg', name: 'Magnesium', Z: 12, A: 24 },
  { sym: 'Al', name: 'Aluminium', Z: 13, A: 27 },
  { sym: 'Si', name: 'Silicon', Z: 14, A: 28 },
  { sym: 'P', name: 'Phosphorus', Z: 15, A: 31 },
  { sym: 'S', name: 'Sulphur', Z: 16, A: 32 },
  { sym: 'Cl', name: 'Chlorine', Z: 17, A: 35 },
  { sym: 'K', name: 'Potassium', Z: 19, A: 39 },
  { sym: 'Ca', name: 'Calcium', Z: 20, A: 40 }
];

// -----------------------------------------------------------------------------
// CURATED JUNIOR SCHOOL ENRICHMENT (GRADES 7–9 & KJSEA) + SENIOR SCHOOL (10–12)
// -----------------------------------------------------------------------------
const SECONDARY_CURATED_QUESTIONS = [
  // ======================== GRADE 7 ========================
  {
    id: 'ke-g7-eng-comp-01', grade: 'Grade 7', subject: 'English', strand: 'Reading Comprehension & Inference',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the passage and answer the question:\n"Along the tidal creeks of Lamu County, women\'s conservation groups have replanted over fifteen hectares of mangrove seedlings. Mangroves act as natural nurseries for young reef fish while buffering coastal villages against storm tides."\n\nWhich TWO benefits of mangroves are directly highlighted in the passage? Choose the best summary:',
    options: [
      'Sheltering young marine fish and protecting coastal villages from storm tides',
      'Supplying freshwater irrigation for maize farms and blocking all ocean currents',
      'Preventing rainfall along the coast and eliminating sandy beaches',
      'Replacing fishing boats with concrete walls along the ocean'
    ],
    correctIndex: 0,
    explanation: 'The passage states mangroves serve as "natural nurseries for young reef fish while buffering coastal villages against storm tides."'
  },
  {
    id: 'ke-g7-eng-gram-02', grade: 'Grade 7', subject: 'English', strand: 'Subject-Verb Agreement',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Choose the grammatically correct verb: "Neither the class prefect nor the science captains ______ late for the morning laboratory practical."',
    options: ['were', 'was', 'is being', 'has been'], correctIndex: 0,
    explanation: 'With "neither... nor...", the verb agrees with the nearer noun ("captains" is plural, so use plural "were").'
  },
  {
    id: 'ke-g7-eng-03', grade: 'Grade 7', subject: 'English', strand: 'Prefixes & Word Formation',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Add a suitable prefix to form the opposite of "honest": "The umpire disqualified the player for ______ conduct."',
    correctAnswer: 'dishonest', acceptedAnswers: ['dishonest'],
    explanation: 'The prefix "dis-" reverses the meaning of "honest" to "dishonest".'
  },
  {
    id: 'ke-g7-kis-01', grade: 'Grade 7', subject: 'Kiswahili', strand: 'Fasihi Simulizi (Methali na Hadithi)',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Ni tanzu ipi ya fasihi simulizi inayotumia picha ya maneno na maana iliyofichika kumtaka msikilizaji afikirie jibu?',
    options: ['Kitendawili', 'Hotuba rasmi', 'Shajara', 'Barua ya kirafiki'], correctIndex: 0,
    explanation: 'Kitendawili ni fani ya fasihi simulizi ambapo msimulizi hutega fumbo lenye sitiari na mteguaji hulifumbua.'
  },
  {
    id: 'ke-g7-kis-02', grade: 'Grade 7', subject: 'Kiswahili', strand: 'Ngeli za Nomino',
    type: 'short-answer', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Andika wingi wa sentensi: "Kitabu kizuri kimepotea."',
    correctAnswer: 'Vitabu vizuri vimepotea.', acceptedAnswers: ['vitabu vizuri vimepotea', 'vitabu vizuri vimepotea.'],
    explanation: '"Kitabu" kiko katika ngeli ya KI-VI; katika wingi huchukua kiambishi "vi-" (Vitabu vizuri vimepotea).'
  },
  {
    id: 'ke-g7-sci-lab-01', grade: 'Grade 7', subject: 'Integrated Science', strand: 'Laboratory Safety & Apparatus',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Select the TWO correct safety practices to observe when heating a liquid in a test tube using a Bunsen burner.',
    options: [
      'Hold the test tube with a test-tube holder tilted away from yourself and classmates',
      'Wear safety goggles throughout heating',
      'Seal the top of the test tube tightly with a rubber stopper while heating',
      'Peer directly down into the open mouth of the heated tube'
    ],
    correctIndices: [0, 1],
    explanation: 'Tilting away prevents boiling liquid spurting onto faces, and goggles protect eyes. Tightly sealing a heated tube causes pressure explosion.'
  },
  {
    id: 'ke-g7-sci-acid-02', grade: 'Grade 7', subject: 'Integrated Science', strand: 'Acids, Bases & Indicators',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each household substance to its acidic or basic classification and litmus paper effect:',
    pairs: [
      { key: 'Lemon juice (citric acid)', val: 'Turns blue litmus paper red' },
      { key: 'Wood ash solution (alkaline)', val: 'Turns red litmus paper blue' },
      { key: 'Pure distilled water (neutral pH 7)', val: 'Causes no colour change on red or blue litmus' }
    ],
    explanation: 'Acids turn blue litmus red, bases/alkalis turn red litmus blue, and neutral substances do not change either.'
  },
  {
    id: 'ke-g7-pre-01', grade: 'Grade 7', subject: 'Pre-Technical Studies', strand: 'Technical Drawing & Measuring Tools',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In technical drawing, thin faint lines drawn first to help lay out geometry before darkening final outlines are called ______ lines.',
    correctAnswer: 'construction', acceptedAnswers: ['construction', 'construction lines'],
    explanation: 'Construction lines are drawn lightly with an H/2H pencil to guide dimensions and shapes before dark outlines (HB).'
  },
  {
    id: 'ke-g7-cre-01', grade: 'Grade 7', subject: 'Christian Religious Education', strand: 'Creation & Stewardship',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'According to the Biblical accounts in Genesis, what primary responsibility did God entrust to human beings over the earth?',
    options: ['Caring for, cultivating, and responsibly protecting creation (stewardship)', 'Destroying forests for unlimited profit', 'Neglecting domestic animals', 'Exploiting water sources without conservation'], correctIndex: 0,
    explanation: 'Christian stewardship means responsibly caring for and preserving God\'s creation.'
  },
  {
    id: 'ke-g7-cas-01', grade: 'Grade 7', subject: 'Creative Arts and Sports', strand: 'Athletics & Rhythm',
    type: 'ordering', difficulty: 'Standard', maxMarks: 4,
    prompt: 'Arrange the official 100 m sprint crouch-start commands and actions in the exact sequence used at an athletics meet:',
    correctOrder: ['Take your marks (crouch on blocks behind the starting line)', 'Set (raise hips slightly and lean weight forward)', 'Gun / whistle sound (drive hard out of the blocks)', 'Maintain drive phase and upright sprinting form to the finish tape'],
    explanation: 'Athletics sprints follow the exact progression: "On your marks", "Set", starter\'s signal, then acceleration.'
  },

  // ======================== GRADE 8 (NEW READING COMP & RICH SCENARIOS) ========================
  {
    id: 'ke-g8-eng-comp-01', grade: 'Grade 8', subject: 'English', strand: 'Reading Comprehension & Critical Thinking',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the passage:\n"Kenya\'s geothermal plants along the Rift Valley now supply nearly half of the country\'s grid electricity, dramatically lowering carbon emissions compared to diesel generators. However, energy planners emphasize that pairing geothermal baseload with off-grid solar mini-grids ensures remote pastoralist schools also gain reliable digital access."\n\nWhy do planners recommend combining geothermal power with off-grid solar mini-grids?',
    options: [
      'Because remote communities far from main transmission lines can be reached reliably by local solar mini-grids',
      'Because geothermal steam stops completely whenever the Sun shines',
      'Because solar mini-grids emit more carbon dioxide than diesel',
      'Because schools only operate at midnight'
    ],
    correctIndex: 0,
    explanation: 'Geothermal supplies steady baseload to the national grid, while local solar mini-grids extend reliable clean electricity to remote areas.'
  },
  {
    id: 'ke-g8-cre-01', grade: 'Grade 8', subject: 'Christian Religious Education', strand: 'Sin, Redemption & Christian Values',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which fruit of the Holy Spirit listed in Galatians 5:22 enables a student to forgive a classmate who has wronged them?',
    options: ['Peace, kindness, and patience', 'Jealousy and rivalry', 'Selfish ambition', 'Revenge'], correctIndex: 0,
    explanation: 'Galatians 5:22 identifies love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control.'
  },
  {
    id: 'ke-g8-sci-written-01', grade: 'Grade 8', subject: 'Integrated Science', strand: 'Heat Transfer & Practical Reasoning',
    type: 'written', difficulty: 'Challenge', maxMarks: 4, requiresManualReview: true,
    prompt: 'Explain in 2–4 sentences why cooking sufurias used on Kenyan jikos are usually made from aluminium or stainless steel while their handles are wrapped in wood or thick plastic.',
    modelAnswer: 'Aluminium and stainless steel are good thermal conductors that transfer heat rapidly from the jiko to the food. Wood and thick plastic are thermal insulators (poor conductors of heat), keeping the handles cool enough to hold safely without burning the hands.',
    rubric: [
      { criteria: 'Identifies metal base as a good conductor of heat', points: 2 },
      { criteria: 'Identifies wood/plastic handle as a poor conductor (thermal insulator) for safety', points: 2 }
    ],
    explanation: 'Metals transfer heat quickly by conduction to cook food evenly, whereas insulators such as wood or Bakelite block heat conduction to protect the user.'
  },

  // ======================== GRADE 9 & KJSEA ========================
  {
    id: 'ke-g9-eng-comp-01', grade: 'Grade 9', subject: 'English', strand: 'KJSEA Comprehension & Literary Analysis',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the passage:\n"At Konza Technopolis, young Kenyan software engineers are testing low-bandwidth offline learning tablets tailored for rural schools. Rather than replacing teachers, the software gives educators immediate item-level diagnostics so they can intervene quickly when multiple learners struggle with the same mathematical concept."\n\nWhat is the main argument made by the author in this passage?',
    options: [
      'Diagnostic educational technology works best when it empowers teachers to address learners\' specific conceptual gaps',
      'Tablets should completely replace classroom teachers across Kenya',
      'Educational software requires uninterrupted high-speed fibre in every village to be useful',
      'Mathematics is the only subject suited to digital tablets'
    ],
    correctIndex: 0,
    explanation: 'The passage underscores that technology "rather than replacing teachers" helps educators spot concept gaps via diagnostics.'
  },
  {
    id: 'ke-g9-eng-02', grade: 'Grade 9', subject: 'English', strand: 'Clauses & Conditional Sentences',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Identify the correct Type 3 conditional sentence:',
    options: [
      'If the county had repaired the feeder road earlier, farmers would have transported the tomatoes before they spoiled.',
      'If the county repaired the road earlier, farmers will transport tomatoes.',
      'If the county repairs the road earlier, farmers would have transported tomatoes.',
      'Had the county repaired the road, farmers transport tomatoes yesterday.'
    ],
    correctIndex: 0,
    explanation: 'Type 3 conditionals describe past hypothetical situations using "If + past perfect (had repaired), ... would have + past participle (would have transported)."'
  },
  {
    id: 'ke-g9-kis-01', grade: 'Grade 9', subject: 'Kiswahili', strand: 'Uchambuzi wa Tamthilia na Tamathali za Usemi',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Katika sentensi "Mwanasiasa huyo ni mbweha aliyevaa ngozi ya kondoo," ni tamathali gani ya usemi iliyotumika?',
    options: ['Sitiari', 'Tashibiha', 'Tanakali ya sauti', 'Chuku'], correctIndex: 0,
    explanation: 'Kulinganisha mtu na mbweha moja kwa moja bila maneno ya ulinganishi kama "kama" au "mithili ya" ni sitiari.'
  },
  {
    id: 'ke-g9-kis-02', grade: 'Grade 9', subject: 'Kiswahili', strand: 'Mnyambuliko wa Vitenzi',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Badilisha kitenzi "soma" katika kauli ya kutendesha (kuwa chanzo cha mwingine kusoma): Mwalimu ali______ wanafunzi.',
    correctAnswer: 'somesha', acceptedAnswers: ['somesha', 'wasomesha'],
    explanation: 'Kauli ya kutendesha ya kitenzi "soma" ni "somesha" (alisomesha / aliwasomesha).'
  },
  {
    id: 'ke-g9-sci-bond-01', grade: 'Grade 9', subject: 'Integrated Science', strand: 'Chemical Bonding & Structure',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each chemical bond type to its correct particle-level mechanism:',
    pairs: [
      { key: 'Ionic bond (e.g. NaCl)', val: 'Electrostatic attraction between ions formed by electron transfer' },
      { key: 'Covalent bond (e.g. H2O, CH4)', val: 'Sharing of valence electron pairs between non-metal atoms' },
      { key: 'Metallic bond (e.g. Copper)', val: 'Positive metal cations immersed in a sea of delocalized electrons' }
    ],
    explanation: 'Ionic bonds transfer electrons, covalent bonds share electron pairs, and metallic bonds involve delocalized valence electrons.'
  },
  {
    id: 'ke-g9-sci-eco-02', grade: 'Grade 9', subject: 'Integrated Science', strand: 'Ecology & Energy Pyramids',
    type: 'numerical', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In a savanna food chain (Savanna grass -> Impala -> Lion), savanna grass stores 25,000 kJ of chemical energy. Using Lindeman\'s 10% trophic transfer rule, how many kJ of energy reach the tertiary level (Lion)?',
    correctAnswer: '250', acceptedAnswers: ['250', '250 kJ'], tolerance: 0.1,
    explanation: 'Grass (25,000 kJ) -> 10% to Impala (2,500 kJ) -> 10% to Lion (250 kJ).'
  },
  {
    id: 'ke-g9-sci-gen-03', grade: 'Grade 9', subject: 'Integrated Science', strand: 'Genetics & Heredity Intro',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'In pea plants, tall stem (T) is completely dominant over dwarf stem (t). When two heterozygous tall plants (Tt × Tt) are crossed, what percentage of the offspring are expected to have dwarf stems (tt)?',
    options: ['25%', '50%', '75%', '0%'], correctIndex: 0,
    explanation: 'A Tt × Tt Punnett square gives genotypes TT, Tt, Tt, tt — 1 out of 4 (25%) is homozygous recessive (tt).'
  },
  {
    id: 'ke-g9-cre-01', grade: 'Grade 9', subject: 'Christian Religious Education', strand: 'Christian Ethics & Social Justice',
    type: 'true-false', difficulty: 'Standard', maxMarks: 1,
    prompt: 'Christian ethics uphold workplace fairness, anti-corruption, and protection of vulnerable workers under God\'s justice.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Biblical prophetic teachings (such as Amos and Micah) emphasize justice, honesty, and caring for the poor and vulnerable.'
  },
  {
    id: 'ke-g9-cas-01', grade: 'Grade 9', subject: 'Creative Arts and Sports', strand: 'KJSEA Composition & Sports Strategy',
    type: 'short-answer', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In volleyball, what is the maximum number of touches a team is permitted before returning the ball across the net (excluding a block)?',
    correctAnswer: '3', acceptedAnswers: ['3', 'three'],
    explanation: 'A volleyball team has up to three hits (commonly pass, set, spike) to return the ball over the net.'
  },
  {
    id: 'ke-g9-kjsea-02', grade: 'Grade 9', subject: 'KJSEA Preparation', strand: 'Integrated STEM & Citizenship Scenario',
    questionFormat: 'scenario-based', difficulty: 'Challenge', maxMarks: 2, type: 'multiple-choice',
    prompt: 'A Grade 9 robotics club designs an automatic borehole water-level alert that triggers a buzzer when water rises above 4.5 m. Which two components serve as the input sensor and output actuator?',
    options: [
      'Ultrasonic/float water-level sensor (input) and piezoelectric buzzer (output)',
      'Piezoelectric buzzer (input) and cardboard box (output)',
      'Solar panel (output) and bicycle tyre (input)',
      'Copper fuse (input) and bucket (output)'
    ],
    correctIndex: 0,
    explanation: 'Sensors detect physical changes (water height) as inputs, while actuators such as buzzers convert electrical signals into physical output.'
  },

  // ======================== GRADE 10 (SENIOR SCHOOL PATHWAYS) ========================
  // --- STEM Pathway ---
  {
    id: 'ke-g10-advmath-01', grade: 'Grade 10', subject: 'Advanced Mathematics', strand: 'Logarithms & Surds',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Evaluate exact value: log_2(32) + log_10(1000) - log_5(25)',
    options: ['6', '8', '5', '10'], correctIndex: 0,
    explanation: '2^5 = 32 so log_2(32) = 5; 10^3 = 1000 so log_10(1000) = 3; 5^2 = 25 so log_5(25) = 2. Total = 5 + 3 - 2 = 6.'
  },
  {
    id: 'ke-g10-bio-01', grade: 'Grade 10', subject: 'Biology', strand: 'Cell Division (Mitosis vs Meiosis)',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which TWO statements accurately distinguish meiosis from mitosis in eukaryotes?',
    options: [
      'Meiosis produces four genetically varied haploid gametes (n) rather than two identical diploid cells (2n)',
      'Crossing over (chiasmata formation) occurs during Prophase I of meiosis',
      'Mitosis halves the chromosome number during body growth',
      'Meiosis occurs only in unicellular bacteria'
    ],
    correctIndices: [0, 1],
    explanation: 'Meiosis undergoes two divisions with Prophase I crossing over to yield 4 varied haploid gametes, whereas mitosis maintains 2n chromosome count.'
  },
  {
    id: 'ke-g10-chem-01', grade: 'Grade 10', subject: 'Chemistry', strand: 'Gas Laws & Stoichiometry',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Boyle\'s Law states that for a fixed mass of ideal gas at constant temperature, pressure (P) and volume (V) satisfy which relationship?',
    options: ['P1·V1 = P2·V2 (inversely proportional)', 'P / V = constant (directly proportional)', 'V1 / T1 = P2 / T2', 'P + V = constant'], correctIndex: 0,
    explanation: 'At constant temperature, compressing a gas halves its volume and doubles its pressure: P·V = constant.'
  },
  {
    id: 'ke-g10-phy-01', grade: 'Grade 10', subject: 'Physics', strand: 'Optics: Snell\'s Law',
    type: 'numerical', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'A ray of light passes from air into glass of refractive index n = 1.50. If sin(i) = 0.60, what is sin(r) inside the glass? (Snell\'s Law: n = sin(i) / sin(r))',
    correctAnswer: '0.4', acceptedAnswers: ['0.4', '0.40', '2/5'], tolerance: 0.01,
    explanation: 'sin(r) = sin(i) / n = 0.60 / 1.50 = 0.40.'
  },
  {
    id: 'ke-g10-ict-01', grade: 'Grade 10', subject: 'Computer Studies & ICT', strand: 'Database Systems & Logic Gates',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each logic gate to its two-input Boolean output rule (Inputs A and B):',
    pairs: [
      { key: 'AND gate', val: 'Outputs 1 ONLY when both A = 1 and B = 1' },
      { key: 'OR gate', val: 'Outputs 1 when A = 1, B = 1, or both' },
      { key: 'XOR gate', val: 'Outputs 1 ONLY when A and B have opposite values (A != B)' }
    ],
    explanation: 'AND requires both inputs true; OR requires at least one true; XOR (exclusive OR) requires inputs to differ.'
  },
  // --- Social Sciences Pathway (Grade 10) ---
  {
    id: 'ke-g10-his-01', grade: 'Grade 10', subject: 'History and Citizenship', strand: 'Constitutional Evolution of Kenya',
    type: 'ordering', difficulty: 'Standard', maxMarks: 4,
    prompt: 'Arrange these milestones in Kenya\'s constitutional history chronologically from earliest to most recent:',
    correctOrder: [
      'Lancaster House Conferences negotiating independence framework (1960–1962)',
      'Kenya attains internal self-rule (Madaraka, June 1963) & Independence (Dec 1963)',
      'Repeal of Section 2A restoring multi-party democracy (December 1991)',
      'Promulgation of the Devolved Constitution of Kenya (August 2010)'
    ],
    explanation: 'Lancaster conferences (1960–62) preceded 1963 independence, multi-party repeal in 1991, and the 2010 Constitution.'
  },
  {
    id: 'ke-g10-geo-01', grade: 'Grade 10', subject: 'Geography', strand: 'Plate Tectonics & East African Rift',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'What type of plate boundary is actively stretching apart the Eastern and Western branches of the East African Rift Valley?',
    options: ['Divergent (constructive) continental rift zone', 'Deep oceanic subduction trench', 'Stationary transform strike-slip boundary', 'Isostatic glacial rebound zone'], correctIndex: 0,
    explanation: 'Along the East African Rift, the Somali and Nubian tectonic plates are pulling apart (divergent tension faulting and volcanism).'
  },
  {
    id: 'ke-g10-bus-01', grade: 'Grade 10', subject: 'Business Studies', strand: 'Double-Entry Bookkeeping & Ledgers',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Under the fundamental accounting equation, if a Nakuru agro-vet business holds Assets of KES 850,000 and Liabilities of KES 320,000, what is the Owner\'s Capital (Equity)?',
    options: ['KES 530,000', 'KES 1,170,000', 'KES 320,000', 'KES 425,000'], correctIndex: 0,
    explanation: 'Assets = Capital + Liabilities -> Capital = Assets - Liabilities = 850,000 - 320,000 = KES 530,000.'
  },
  {
    id: 'ke-g10-eco-01', grade: 'Grade 10', subject: 'Economics & Entrepreneurship', strand: 'Scarcity & Opportunity Cost',
    questionFormat: 'scenario-based', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'A county youth enterprise has KES 50,000 and must choose between buying a dairy pasteurizer (ranked first) or a solar water pump (next best foregone alternative). In economics, the foregone solar water pump represents:',
    options: ['Opportunity cost', 'Fixed depreciation', 'Hyperinflation', 'Marginal taxation'], correctIndex: 0,
    explanation: 'Opportunity cost is the value of the next best alternative foregone when scarce resources are committed to one option.'
  },
  // --- Arts & Sports Science Pathway (Grade 10) ---
  {
    id: 'ke-g10-art-01', grade: 'Grade 10', subject: 'Fine Art and Design', strand: 'Colour Theory & Composition',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each colour harmony concept to its artist\'s definition:',
    pairs: [
      { key: 'Complementary colours', val: 'Pairs directly opposite on the colour wheel (e.g., red and green)' },
      { key: 'Analogous colours', val: 'Three hues sitting side by side on the colour wheel (e.g., yellow-green, green, blue-green)' },
      { key: 'Monochromatic scheme', val: 'Tints, tones, and shades derived from a single base hue' }
    ],
    explanation: 'Opposite hues contrast strongly (complementary), adjacent hues blend harmoniously (analogous), and tints/shades of one hue form monochromatic art.'
  },
  {
    id: 'ke-g10-spt-01', grade: 'Grade 10', subject: 'Sports Science & Physical Education', strand: 'Biomechanical Levers in Athletics',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'When performing a biceps curl with a dumbbell, the elbow joint acts as the fulcrum between the biceps insertion (effort) and weight in the hand (load). What class of lever is this?',
    options: ['Third-class lever', 'First-class lever', 'Second-class lever', 'Fourth-class lever'], correctIndex: 0,
    explanation: 'In a third-class lever, the effort lies between the fulcrum (elbow) and the load (hand), giving great speed and range of motion.'
  },
  {
    id: 'ke-g10-mus-01', grade: 'Grade 10', subject: 'Performing Arts & Music', strand: 'Kenyan Traditional Idiophones & Rhythms',
    type: 'short-answer', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Name the famous traditional Luhya festival ensemble dance driven by paired conical drums and rhythmic vigorous shoulder choreography.',
    correctAnswer: 'Isukuti', acceptedAnswers: ['isukuti', 'Isukuti', 'isukuti dance'],
    explanation: 'Isukuti is the UNESCO-recognized traditional celebratory dance and drumming heritage of the Isukha and Idakho Luhya communities.'
  },

  // ======================== GRADE 11 (SENIOR SCHOOL PROGRESSION) ========================
  // --- STEM Pathway (Grade 11) ---
  {
    id: 'ke-g11-bio-01', grade: 'Grade 11', subject: 'Biology', strand: 'Nephron Osmoregulation & Action Potentials',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'When blood solute concentration rises (low water potential) due to dehydration during a cross-country race, how does Antidiuretic Hormone (ADH) restore homeostasis?',
    options: [
      'Increases permeability of the kidney collecting ducts to water, producing smaller volumes of concentrated urine',
      'Blocks all glomerular filtration in Bowman\'s capsule',
      'Decreases water reabsorption so large volumes of dilute urine are excreted',
      'Stimulates insulin release from pancreatic beta cells'
    ],
    correctIndex: 0,
    explanation: 'Released from the posterior pituitary, ADH inserts aquaporins into collecting duct membranes to conserve body water.'
  },
  {
    id: 'ke-g11-chem-01', grade: 'Grade 11', subject: 'Chemistry', strand: 'Chemical Equilibrium (Le Chatelier)',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'In the Haber process N2(g) + 3H2(g) <=> 2NH3(g) (Delta H = -92 kJ/mol), what happens when total system pressure is increased at constant temperature?',
    options: [
      'Equilibrium shifts right toward NH3 because fewer gas moles (2 vs 4) occupy the products side',
      'Equilibrium shifts left toward reactants',
      'Ammonia decomposes completely into N2 and H2',
      'Pressure has no effect when gas moles differ'
    ],
    correctIndex: 0,
    explanation: 'By Le Chatelier\'s Principle, higher pressure favours the side with fewer moles of gas (4 moles reactants -> 2 moles NH3).'
  },
  {
    id: 'ke-g11-phy-01', grade: 'Grade 11', subject: 'Physics', strand: 'Kirchhoff\'s Laws & Electromagnetic Waves',
    type: 'true-false', difficulty: 'Standard', maxMarks: 1,
    prompt: 'Kirchhoff\'s First Law (Junction Rule) is a direct consequence of the conservation of electric charge.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Total current entering any circuit junction must equal total current leaving because electric charge cannot vanish or accumulate at a node.'
  },
  {
    id: 'ke-g11-ict-01', grade: 'Grade 11', subject: 'Computer Studies & ICT', strand: 'Data Structures & Normalization',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which linear data structure strictly enforces LIFO (Last-In, First-Out) ordering, used internally by function call frames?',
    options: ['Stack', 'FIFO Queue', 'Hash Table', 'B-Tree Index'], correctIndex: 0,
    explanation: 'A stack pushes and pops elements at the top end only (Last-In, First-Out), powering call stacks and undo histories.'
  },
  // --- Social Sciences Pathway (Grade 11) ---
  {
    id: 'ke-g11-his-01', grade: 'Grade 11', subject: 'History and Citizenship', strand: 'Pan-Africanism & Regional Integration',
    type: 'short-answer', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In what year was the Organisation of African Unity (OAU) founded in Addis Ababa before evolving into the African Union in 2002?',
    correctAnswer: '1963', acceptedAnswers: ['1963'],
    explanation: 'Thirty-two independent African states signed the OAU Charter in Addis Ababa on 25 May 1963.'
  },
  {
    id: 'ke-g11-geo-01', grade: 'Grade 11', subject: 'Geography', strand: 'Fluvial Geomorphology & Urbanization',
    type: 'ordering', difficulty: 'Standard', maxMarks: 4,
    prompt: 'Order the formation of an ox-bow lake along a mature Kenyan river floodplain such as the lower Tana River:',
    correctOrder: [
      'Lateral erosion deepens outer river bends and deposition builds inner point bars into pronounced meanders',
      'Neck of land between two approaching meander loops narrows progressively',
      'During high flood discharge, the river cuts straight across the meander neck',
      'Alluvial silt seals off the abandoned bend, leaving a crescent ox-bow lake'
    ],
    explanation: 'Ox-bow lakes form via lateral meander growth, neck narrowing, flood cut-off, and silt deposition.'
  },
  {
    id: 'ke-g11-bus-01', grade: 'Grade 11', subject: 'Business Studies', strand: 'International Trade & Balance of Payments',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'When a country\'s value of visible exports exceeds its visible imports over a financial year, the nation enjoys a favourable balance of ______.',
    correctAnswer: 'trade', acceptedAnswers: ['trade', 'visible trade', 'balance of trade'],
    explanation: 'Balance of trade measures net merchandise exports minus imports; a positive gap is a trade surplus.'
  },
  {
    id: 'ke-g11-eco-01', grade: 'Grade 11', subject: 'Economics & Entrepreneurship', strand: 'Market Structures',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Which market structure features many sellers offering slightly differentiated products (such as tea brands or neighbourhood salons) with relatively easy entry and exit?',
    options: ['Monopolistic competition', 'Pure monopoly', 'Natural monopsony', 'Oligopoly with insurmountable barriers'], correctIndex: 0,
    explanation: 'Monopolistic competition combines many firms, product differentiation, and low barriers to entry.'
  },
  // --- Arts & Sports Science (Grade 11) ---
  {
    id: 'ke-g11-spt-01', grade: 'Grade 11', subject: 'Sports Science & Physical Education', strand: 'Periodization of Training',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In an elite Kenyan marathoner\'s annual training plan, what is the full seasonal cycle (spanning 6 to 12 months) called?',
    options: ['Macrocycle', 'Microcycle', 'Single aerobic interval', 'Warm-down protocol'], correctIndex: 0,
    explanation: 'A macrocycle is the long-term annual plan broken into mesocycles (blocks of weeks) and microcycles (weekly plans).'
  },

  // ======================== GRADE 12 (SENIOR SCHOOL EXIT / PRE-UNIVERSITY) ========================
  // --- STEM Pathway (Grade 12) ---
  {
    id: 'ke-g12-bio-01', grade: 'Grade 12', subject: 'Biology', strand: 'Molecular Genetics (PCR) & Population Hardy-Weinberg',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Why is Taq polymerase (isolated from thermophilic bacteria Thermus aquaticus) essential in Polymerase Chain Reaction (PCR) DNA amplification?',
    options: [
      'It remains stable and active at ~95 °C DNA denaturation temperatures without denaturing',
      'It permanently destroys double-stranded DNA helices',
      'It converts DNA into lipids at room temperature',
      'It functions only in photosynthetic plant chloroplasts'
    ],
    correctIndex: 0,
    explanation: 'Unlike human DNA polymerase, Taq polymerase withstands repeated 95 °C thermal cycling needed to separate DNA strands during PCR.'
  },
  {
    id: 'ke-g12-chem-01', grade: 'Grade 12', subject: 'Chemistry', strand: 'Organic Esterification & Acid-Base Buffers',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'When ethanoic acid (CH3COOH) reacts with ethanol (C2H5OH) under reflux with concentrated H2SO4 catalyst, which sweet-smelling ester is formed?',
    options: ['Ethyl ethanoate', 'Methyl methanoate', 'Propyl ethanoate', 'Diethyl ether'], correctIndex: 0,
    explanation: 'The alcohol ethanol supplies the "ethyl" alkyl group and ethanoic acid supplies the "ethanoate" carboxylate group: ethyl ethanoate + water.'
  },
  {
    id: 'ke-g12-phy-01', grade: 'Grade 12', subject: 'Physics', strand: 'Electromagnetic Induction (Lenz\'s Law)',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Lenz\'s Law for induced electromotive force is an application of which fundamental physical conservation principle?',
    options: ['Conservation of energy', 'Conservation of baryon mass only', 'Ideal gas pressure law', 'Pascal\'s hydrostatic transmission'], correctIndex: 0,
    explanation: 'Because an induced current opposes the magnetic flux change causing it, mechanical work must be done against magnetic opposition, conserving energy.'
  },
  {
    id: 'ke-g12-ict-01', grade: 'Grade 12', subject: 'Computer Studies & ICT', strand: 'Asymptotic Complexity & Cybersecurity',
    type: 'short-answer', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'What is the tightest worst-case Big-O time complexity of Merge Sort on an array of n elements? (Write in form e.g. O(n^2) or O(n log n))',
    correctAnswer: 'O(n log n)', acceptedAnswers: ['O(n log n)', 'O(nlogn)', 'n log n'],
    explanation: 'Merge Sort repeatedly halves the array (log n levels) and merges n items linearly per level, guaranteeing O(n log n) in best, average, and worst cases.'
  },
  // --- Social Sciences Pathway (Grade 12) ---
  {
    id: 'ke-g12-his-01', grade: 'Grade 12', subject: 'History and Citizenship', strand: 'Public Finance Management (Constitution Chapter 12)',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Under Kenya\'s 2010 Constitution (Article 216), which independent commission makes recommendations on equitable sharing of national revenue between the National Government and the 47 Counties?',
    options: [
      'Commission on Revenue Allocation (CRA)',
      'Salaries and Remuneration Commission (SRC)',
      'Judicial Service Commission (JSC)',
      'Public Service Commission (PSC)'
    ],
    correctIndex: 0,
    explanation: 'Article 216 establishes the Commission on Revenue Allocation (CRA) to recommend equitable vertical and horizontal revenue sharing formulas.'
  },
  {
    id: 'ke-g12-eco-01', grade: 'Grade 12', subject: 'Economics & Entrepreneurship', strand: 'Macroeconomic Policy & Inflation',
    type: 'multi-select', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Which TWO monetary policy actions would the Central Bank of Kenya (CBK) normally take to curb high demand-pull inflation?',
    options: [
      'Raising the Central Bank Rate (CBR) to make commercial credit costlier',
      'Selling government Treasury bills/bonds via Open Market Operations to absorb excess liquidity',
      'Cutting commercial banks\' Cash Reserve Ratio to zero',
      'Printing unlimited unbacked currency notes'
    ],
    correctIndices: [0, 1],
    explanation: 'Contractionary monetary policy tightens credit and absorbs excess money supply via higher interest rates and bond sales.'
  },
  {
    id: 'ke-g12-geo-01', grade: 'Grade 12', subject: 'Geography', strand: 'Environmental Impact Assessment (EIA)',
    type: 'written', difficulty: 'Challenge', maxMarks: 4, requiresManualReview: true,
    prompt: 'Briefly outline two reasons why Kenya\'s Environmental Management and Co-ordination Act (EMCA) requires an Environmental Impact Assessment (EIA) before licensing a large highway or dam project.',
    modelAnswer: 'An EIA identifies potential ecological damage (such as wetland loss, soil erosion, or wildlife corridor disruption) prior to construction and establishes mitigation measures alongside mandatory public community participation.',
    rubric: [
      { criteria: 'Identifies advance assessment of ecological/social risks', points: 2 },
      { criteria: 'Mentions mitigation planning or public/community consultation', points: 2 }
    ],
    explanation: 'Statutory EIAs ensure sustainable development by preventing irreversible environmental degradation and securing community input.'
  },
  {
    id: 'ke-g12-art-01', grade: 'Grade 12', subject: 'Fine Art and Design', strand: 'Intellectual Property & Curatorial Practice',
    type: 'true-false', difficulty: 'Standard', maxMarks: 1,
    prompt: 'In Kenyan creative industries, original visual artwork, musical scores, and architectural plans enjoy automatic copyright protection upon creation without needing physical registration first (though KECOBO registration aids proof).',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Under Kenya\'s Copyright Act, copyright subsists automatically once an original creative work is fixed in tangible form.'
  },

  // --- SENIOR CORE SUBJECTS (GRADES 10–12 ENGLISH, KISWAHILI, MATHEMATICS) ---
  {
    id: 'ke-g10-eng-comp-01', grade: 'Grade 10', subject: 'English', strand: 'Senior Analytical Comprehension & Register',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the editorial excerpt:\n"While urban expansion across Kiambu and Machakos drives commercial growth, unregulated paving of peri-urban wetlands weakens natural flood-sponge capacity. Sustainable town zoning must treat riparian buffers as critical municipal infrastructure rather than leftover space."\n\nWhat is the author\'s attitude toward current wetland paving?',
    options: [
      'Critically concerned that ignoring riparian buffers increases urban flood risk',
      'Indifferent because rivers always dry up near cities',
      'Enthusiastic about replacing all rivers with paved highways',
      'Skeptical that zoning laws apply inside cities'
    ],
    correctIndex: 0,
    explanation: 'Words like "unregulated", "weakens", and "critical infrastructure rather than leftover space" express sharp concern for protecting riparian zones.'
  },
  {
    id: 'ke-g11-eng-01', grade: 'Grade 11', subject: 'English', strand: 'Rhetoric, Tone & Synthesis',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Identify the literary device used when a Kenyan climate essay declares: "Our dry riverbeds whispered a warning that our concrete cities refused to hear."',
    options: ['Personification', 'Onomatopoeia', 'Euphemism', 'Oxymoron'], correctIndex: 0,
    explanation: 'Giving inanimate entities ("riverbeds" whispering, "cities" refusing to hear) human capacities is personification.'
  },
  {
    id: 'ke-g12-eng-01', grade: 'Grade 12', subject: 'English', strand: 'Advanced Academic Syntax & Essay Cohesion',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Select the sentence that avoids a dangling modifier and expresses causality unambiguously:',
    options: [
      'Having analyzed the longitudinal soil data, the agronomists revised the county fertilizer schedule.',
      'Having analyzed the longitudinal soil data, the fertilizer schedule was revised immediately.',
      'Analyzing the soil data rapidly, the drought worsened across the valley.',
      'After testing every borehole, clean water began flowing without anyone present.'
    ],
    correctIndex: 0,
    explanation: '"Having analyzed the longitudinal soil data" modifies the human subject immediately following the comma ("the agronomists").'
  },
  {
    id: 'ke-g10-kis-01', grade: 'Grade 10', subject: 'Kiswahili', strand: 'Isimujamii na Sajili',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Katika isimujamii, ni sifa ipi muhimu inayotambulisha sajili ya mahakamani (lugha ya kisheria)?',
    options: [
      'Matumizi ya istilahi rasmi za kisheria kama "mshtakiwa", "ushahidi", na "kifungu cha katiba"',
      'Matumizi makubwa ya misimu ya mitaani na vichekesho',
      'Sentensi fupi zisizo na vitenzi',
      'Uimbaji wa nyimbo za bembelezi katikati ya hukumu'
    ],
    correctIndex: 0,
    explanation: 'Sajili ya mahakamani hutumia lugha sanifu yenye heshima, mantiki ya ushahidi, na istilahi maalum za sheria.'
  },
  {
    id: 'ke-g11-kis-01', grade: 'Grade 11', subject: 'Kiswahili', strand: 'Uhakiki wa Ushairi wa Kisasa',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Shairi lisilofuata kanuni za idadi ya mizani na vina vya mwisho huitwa:',
    options: ['Shairi huru', 'Shairi la tarbia', 'Utenzi wa arudhi', 'Ngomezi'], correctIndex: 0,
    explanation: 'Shairi huru (masivina) hutilia mkazo ujumbe, picha na mapigo ya ndani badala ya kufungwa na urari wa vina na mizani.'
  },
  {
    id: 'ke-g12-kis-01', grade: 'Grade 12', subject: 'Kiswahili', strand: 'Uandishi wa Taarifa Rasmi (Insha ya Kiutafiti)',
    type: 'short-answer', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Katika uandishi wa ripoti au kumbukumbu za mkutano, kipengele kinachoorodhesha mada zitakazojadiliwa kabla ya mkutano kuanza huitwa nini?',
    correctAnswer: 'Ajenda', acceptedAnswers: ['ajenda', 'Ajenda'],
    explanation: '"Ajenda" ni orodha ya mada zilizopangwa kujadiliwa katika mkutano rasmi.'
  }
];

// -----------------------------------------------------------------------------
// GRADE-SPECIFIC PARAMETRIC SECONDARY GENERATORS (GRADES 7 – 12)
// -----------------------------------------------------------------------------
function genGrade7Math(index) {
  const mode = index % 4;
  if (mode === 0) {
    // 2-step linear equation ax + b = c (x positive integer)
    const a = randInt(2, 6), x = randInt(3, 12), b = randInt(-11, 15) || 4;
    const c = a * x + b;
    const signB = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    return {
      id: `gen-g7-math-eq-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 7', subject: 'Mathematics',
      strand: 'Algebra: Linear Equations', type: index % 2 === 0 ? 'numerical' : 'multiple-choice',
      difficulty: 'Standard', maxMarks: 2,
      prompt: `Solve for x in the linear equation: ${a}x ${signB} = ${c}`,
      options: [String(x), ...makeUniqueDistractors(String(x), [x + 2, Math.max(1, x - 2), x + a])],
      correctIndex: 0, correctAnswer: String(x), acceptedAnswers: [String(x), `x=${x}`, `x = ${x}`],
      explanation: `Subtract/add ${Math.abs(b)} to get ${a}x = ${a * x}, then divide by ${a} to obtain x = ${x}.`
    };
  }
  if (mode === 1) {
    // Directed integers
    const a = -randInt(6, 20), b = randInt(4, 15), c = -randInt(2, 12);
    const ans = a + b - c;
    return {
      id: `gen-g7-math-int-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 7', subject: 'Mathematics',
      strand: 'Integers & Number Line', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `Evaluate the directed integer expression: (${a}) + (${b}) - (${c})`,
      correctAnswer: String(ans), acceptedAnswers: [String(ans)],
      explanation: `Subtracting negative ${c} equals adding +${Math.abs(c)}: (${a}) + ${b} + ${Math.abs(c)} = ${ans}.`
    };
  }
  if (mode === 2) {
    // Percentage discount
    const mp = pick([1000, 1200, 1500, 2000, 2400, 3000]);
    const discPct = pick([10, 15, 20, 25]);
    const pay = Math.round(mp * (100 - discPct) / 100);
    return {
      id: `gen-g7-math-disc-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 7', subject: 'Mathematics',
      strand: 'Commercial Arithmetic: Discounts', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `A textbook marked at KES ${mp.toLocaleString()} is sold at a ${discPct}% discount in a ${pick(TOWNS)} bookshop. How much does a customer pay?`,
      options: [`KES ${pay.toLocaleString()}`, `KES ${(mp - discPct).toLocaleString()}`, `KES ${(mp - Math.round(mp * discPct / 100) + 100).toLocaleString()}`, `KES ${(mp + Math.round(mp * discPct / 100)).toLocaleString()}`],
      correctIndex: 0, correctAnswer: `KES ${pay.toLocaleString()}`,
      explanation: `Discount = ${discPct}% × ${mp} = KES ${Math.round(mp * discPct / 100)}. Sale price = ${mp} - ${Math.round(mp * discPct / 100)} = KES ${pay.toLocaleString()}.`
    };
  }
  // Supplementary angles on straight line
  const ang1 = randInt(35, 130);
  const ans = 180 - ang1;
  return {
    id: `gen-g7-math-ang-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 7', subject: 'Mathematics',
    strand: 'Geometric Angles', type: 'numerical', difficulty: 'Foundation', maxMarks: 2,
    prompt: `Two angles lie side by side on a straight line. If one angle measures ${ang1}°, what is the size of the supplementary angle in degrees?`,
    correctAnswer: String(ans), acceptedAnswers: [String(ans), `${ans}°`],
    explanation: `Angles on a straight line sum to 180°. Therefore 180° - ${ang1}° = ${ans}°.`
  };
}

function genGrade8Math(index) {
  const mode = index % 4;
  if (mode === 0) {
    // Pythagoras triple scaled
    const base = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
    const k = randInt(1, 4);
    const a = base[0] * k, b = base[1] * k, c = base[2] * k;
    return {
      id: `gen-g8-math-pyth-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 8', subject: 'Mathematics',
      strand: 'Pythagoras Theorem', type: index % 2 === 0 ? 'numerical' : 'multiple-choice',
      difficulty: 'Standard', maxMarks: 2,
      prompt: `A straight ladder of length ${c} m leans against a vertical classroom wall in ${pick(TOWNS)} with its base ${a} m from the foot of the wall. How high up the wall does the ladder reach (in metres)?`,
      options: [`${b} m`, ...makeUniqueDistractors(`${b} m`, [`${c - a} m`, `${b + k} m`, `${a + b} m`])],
      correctIndex: 0, correctAnswer: String(b), acceptedAnswers: [String(b), `${b}m`, `${b} m`],
      explanation: `Using a² + b² = c²: b = √(${c}² - ${a}²) = √(${c * c - a * a}) = ${b} m.`
    };
  }
  if (mode === 1) {
    // Simultaneous equations built from exact integer solution (x, y)
    const x = randInt(2, 7), y = randInt(1, 6);
    const a1 = randInt(1, 3), b1 = randInt(1, 3);
    const a2 = randInt(2, 4), b2 = -1;
    const c1 = a1 * x + b1 * y;
    const c2 = a2 * x + b2 * y;
    return {
      id: `gen-g8-math-sim-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 8', subject: 'Mathematics',
      strand: 'Simultaneous Linear Equations', type: 'numerical', difficulty: 'Challenge', maxMarks: 3,
      prompt: `Solve the simultaneous equations and give ONLY the value of x:\n${a1}x + ${b1}y = ${c1}\n${a2}x - y = ${c2}`,
      correctAnswer: String(x), acceptedAnswers: [String(x), `x=${x}`, `x = ${x}`],
      explanation: `From the second equation y = ${a2}x - ${c2}. Substituting into the first equation yields (${a1} + ${b1 * a2})x = ${c1 + b1 * c2}, so x = ${x} (and y = ${y}).`
    };
  }
  if (mode === 2) {
    // Linear gradient through two points
    const x1 = randInt(1, 4), y1 = randInt(1, 5);
    const m = randInt(-3, 5) || 2;
    const dx = randInt(2, 4);
    const x2 = x1 + dx, y2 = y1 + m * dx;
    return {
      id: `gen-g8-math-grad-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 8', subject: 'Mathematics',
      strand: 'Linear Graphs & Gradients', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `Find the gradient (slope m) of the straight line passing through points A(${x1}, ${y1}) and B(${x2}, ${y2}).`,
      correctAnswer: String(m), acceptedAnswers: [String(m), `m=${m}`, `m = ${m}`],
      explanation: `m = (y2 - y1) / (x2 - x1) = (${y2} - ${y1}) / (${x2} - ${x1}) = ${y2 - y1} / ${dx} = ${m}.`
    };
  }
  // Cylinder volume using pi = 22/7 and radius 7k
  const k = pick([1, 2]);
  const r = 7 * k;
  const h = randInt(5, 14);
  const vol = Math.round((22 / 7) * r * r * h);
  return {
    id: `gen-g8-math-cyl-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 8', subject: 'Mathematics',
    strand: 'Volume of Cylinders', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
    prompt: `Taking π = 22/7, calculate the volume (in cm³) of a cylindrical water tank model of radius ${r} cm and height ${h} cm.`,
    correctAnswer: String(vol), acceptedAnswers: [String(vol), `${vol} cm3`, `${vol} cm³`], tolerance: 0.5,
    explanation: `V = π r² h = (22/7) × ${r}² × ${h} = ${vol} cm³.`
  };
}

function genGrade8Science(index) {
  const mode = index % 2;
  if (mode === 0) {
    const el = pick(ELEMENTS_G8);
    const neutrons = el.A - el.Z;
    return {
      id: `gen-g8-sci-atom-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 8', subject: 'Integrated Science',
      strand: 'Atomic Structure & Periodic Table', type: index % 2 === 0 ? 'multiple-choice' : 'numerical',
      difficulty: 'Standard', maxMarks: 2,
      prompt: `An atom of ${el.name} (${el.sym}) has atomic number Z = ${el.Z} and mass number A = ${el.A}. How many neutrons are inside its nucleus?`,
      options: [`${neutrons} neutrons`, `${el.Z} neutrons`, `${el.A} neutrons`, `${el.A + el.Z} neutrons`],
      correctIndex: 0, correctAnswer: String(neutrons), acceptedAnswers: [String(neutrons), `${neutrons} neutrons`],
      explanation: `Number of neutrons = Mass number (A) - Atomic number (Z) = ${el.A} - ${el.Z} = ${neutrons}.`
    };
  }
  // Ohm's law V = I * R
  const current = pick([0.5, 1.5, 2, 2.5, 3, 4]);
  const res = randInt(4, 15);
  const volt = Number((current * res).toFixed(1));
  return {
    id: `gen-g8-sci-ohm-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 8', subject: 'Integrated Science',
    strand: 'Electricity: Ohm\'s Law', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
    prompt: `A current of ${current} A flows through a heating element of resistance ${res} Ω. Calculate the potential difference (voltage) across it in Volts using V = I·R.`,
    correctAnswer: String(volt), acceptedAnswers: [String(volt), `${volt}V`, `${volt} V`], tolerance: 0.05,
    explanation: `V = I × R = ${current} A × ${res} Ω = ${volt} V.`
  };
}

function genGrade9Math(index) {
  const mode = index % 4;
  const subj = index % 3 === 2 ? 'KJSEA Preparation' : 'Mathematics';
  if (mode === 0) {
    // Quadratic x^2 + bx + c = (x + r1)(x + r2)
    const r1 = randInt(1, 6), r2 = randInt(2, 7);
    const b = r1 + r2, c = r1 * r2;
    const ans = `(x + ${r1})(x + ${r2})`;
    const opts = [
      ans,
      `(x + ${r1 + 1})(x + ${Math.max(1, r2 - 1)})`,
      `(x - ${r1})(x - ${r2})`,
      `(x + 1)(x + ${c})`
    ];
    return {
      id: `gen-g9-math-quad-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 9', subject: subj,
      strand: 'Quadratic Factorization (KJSEA)', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `Factorize the quadratic expression completely: x² + ${b}x + ${c}`,
      options: makeUniqueDistractors('__NONE__', opts), correctIndex: 0, correctAnswer: ans,
      acceptedAnswers: [ans, `(x + ${r2})(x + ${r1})`],
      explanation: `Find two numbers adding to ${b} and multiplying to ${c}: ${r1} and ${r2}. Hence (x + ${r1})(x + ${r2}).`
    };
  }
  if (mode === 1) {
    // Compound interest for 2 years
    const P = pick([10000, 15000, 20000, 25000, 40000]);
    const r = pick([5, 10, 20]);
    const A = Math.round(P * Math.pow(1 + r / 100, 2));
    return {
      id: `gen-g9-math-ci-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 9', subject: subj,
      strand: 'Compound Interest', type: 'numerical', difficulty: 'Challenge', maxMarks: 3,
      prompt: `A cooperative society invests KES ${P.toLocaleString()} at ${r}% per annum compound interest for 2 years. Calculate the total accumulated amount in KES at the end of 2 years.`,
      correctAnswer: String(A), acceptedAnswers: [String(A), A.toLocaleString(), `KES ${A}`, `KES ${A.toLocaleString()}`],
      explanation: `A = P(1 + r/100)^n = ${P} × (1 + ${r / 100})² = KES ${A.toLocaleString()}.`
    };
  }
  if (mode === 2) {
    // Right-triangle trigonometry sin/cos/tan ratio
    const [opp, adj, hyp] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
    const k = randInt(1, 3);
    const O = opp * k, A = adj * k, H = hyp * k;
    const gRatio = gcdOfTwo(O, H);
    const num = O / gRatio, den = H / gRatio;
    return {
      id: `gen-g9-math-trig-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 9', subject: subj,
      strand: 'Trigonometry: SOH-CAH-TOA', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `In a right-angled triangle, the side opposite angle θ is ${O} cm, the adjacent side is ${A} cm, and the hypotenuse is ${H} cm. What is sin(θ) as a simplified fraction?`,
      options: [`${num}/${den}`, `${A / gcdOfTwo(A, H)}/${H / gcdOfTwo(A, H)}`, `${O / gcdOfTwo(O, A)}/${A / gcdOfTwo(O, A)}`, `${den}/${num}`],
      correctIndex: 0, correctAnswer: `${num}/${den}`,
      explanation: `sin(θ) = Opposite / Hypotenuse = ${O} / ${H} = ${num}/${den}.`
    };
  }
  // Probability simple bag draw
  const red = randInt(3, 6), blue = randInt(2, 5), green = randInt(1, 4);
  const total = red + blue + green;
  const g = gcdOfTwo(red, total);
  const frac = `${red / g}/${total / g}`;
  return {
    id: `gen-g9-math-prob-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 9', subject: subj,
    strand: 'Probability', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: `A bag contains ${red} red pens, ${blue} blue pens, and ${green} green pens. One pen is picked blindly at random. What is the probability that it is red?`,
    options: [frac, `${blue / gcdOfTwo(blue, total)}/${total / gcdOfTwo(blue, total)}`, `${green}/${total}`, `${red}/${blue + green}`],
    correctIndex: 0, correctAnswer: frac,
    explanation: `Total pens = ${red} + ${blue} + ${green} = ${total}. P(Red) = ${red}/${total} = ${frac}.`
  };
}

function gcdOfTwo(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { const t = b; b = a % b; a = t; }
  return a || 1;
}

function genGrade10STEM(index, targetSubject = '') {
  const sLow = String(targetSubject || '').toLowerCase();
  let mode = index % 4;
  if (sLow.includes('math')) mode = 0;
  else if (sLow.includes('phys')) mode = 1;
  else if (sLow.includes('chem')) mode = 2;
  else if (sLow.includes('comp') || sLow.includes('ict')) mode = 3;
  const mathSubj = sLow === 'mathematics' ? 'Mathematics' : 'Advanced Mathematics';
  if (mode === 0) {
    // Advanced Math / Mathematics: Function evaluation or 2x2 determinant
    const subMode = index % 2;
    if (subMode === 1) {
      const a = randInt(2, 5), b = randInt(-6, 6) || 3, c = randInt(1, 9), x = randInt(2, 5);
      const val = a * x * x + b * x + c;
      const bStr = b >= 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
      return {
        id: `gen-g10-advmath-fn-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 10', subject: mathSubj,
        strand: 'Quadratic Functions', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
        prompt: `Given f(x) = ${a}x² ${bStr} + ${c}, calculate f(${x}).`,
        correctAnswer: String(val), acceptedAnswers: [String(val)],
        explanation: `Substitute x = ${x}: f(${x}) = ${a}(${x}²) + (${b})(${x}) + ${c} = ${a * x * x} + (${b * x}) + ${c} = ${val}.`
      };
    }
    const a = randInt(2, 5), b = randInt(1, 4), c = randInt(1, 3), d = randInt(2, 6);
    const det = a * d - b * c;
    return {
      id: `gen-g10-advmath-det-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 10', subject: mathSubj,
      strand: 'Matrices & Determinants', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `Calculate the determinant of the 2×2 matrix [[${a}, ${b}], [${c}, ${d}]].`,
      correctAnswer: String(det), acceptedAnswers: [String(det)],
      explanation: `For [[a, b], [c, d]], det = (a·d) - (b·c) = (${a}×${d}) - (${b}×${c}) = ${a * d} - ${b * c} = ${det}.`
    };
  }
  if (mode === 1) {
    // Physics: Kinematics v = u + at
    const u = randInt(4, 15), a = randInt(2, 6), t = randInt(3, 8);
    const v = u + a * t;
    return {
      id: `gen-g10-phy-kin-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 10', subject: 'Physics',
      strand: 'Linear Kinematics', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `A vehicle moving along Thika Road at an initial velocity of ${u} m/s accelerates uniformly at ${a} m/s² for ${t} seconds. Calculate its final velocity in m/s.`,
      correctAnswer: String(v), acceptedAnswers: [String(v), `${v} m/s`],
      explanation: `Using v = u + at: v = ${u} + (${a} × ${t}) = ${u + a * t} m/s.`
    };
  }
  if (mode === 2) {
    // Chemistry: Moles n = m / Mr (exact division)
    const cmp = pick([
      { name: 'CaCO3', mr: 100 },
      { name: 'NaOH', mr: 40 },
      { name: 'CO2', mr: 44 },
      { name: 'H2SO4', mr: 98 },
      { name: 'H2O', mr: 18 }
    ]);
    const mult = pick([0.5, 1.5, 2, 2.5, 3]);
    const mass = Number((cmp.mr * mult).toFixed(1));
    return {
      id: `gen-g10-chem-mol-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 10', subject: 'Chemistry',
      strand: 'The Mole Concept', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `Calculate the number of moles present in ${mass} g of ${cmp.name} (Molar mass Mr = ${cmp.mr} g/mol).`,
      correctAnswer: String(mult), acceptedAnswers: [String(mult), `${mult} mol`, `${mult} moles`], tolerance: 0.01,
      explanation: `Moles (n) = mass / Mr = ${mass} / ${cmp.mr} = ${mult} mol.`
    };
  }
  // Computer Studies: Binary to Decimal conversion
  const dec = randInt(11, 61);
  const bin = dec.toString(2).padStart(6, '0');
  const opts = [String(dec), ...makeUniqueDistractors(String(dec), [dec + 2, dec - 2, dec + 4])];
  return {
    id: `gen-g10-ict-bin-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 10', subject: 'Computer Studies & ICT',
    strand: 'Number Systems & Data Representation', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: `Convert the unsigned binary number ${bin}₂ into its base-10 (decimal) equivalent.`,
    options: opts, correctIndex: 0, correctAnswer: String(dec), acceptedAnswers: [String(dec)],
    explanation: `Sum powers of 2 where bit = 1 in ${bin}: gives ${dec}₁₀.`
  };
}

function genGrade10SocialBusiness(index, targetSubject = '') {
  const sLow = String(targetSubject || '').toLowerCase();
  const mode = sLow.includes('econ') ? 1 : (sLow.includes('bus') ? 0 : index % 2);
  if (mode === 0) {
    const fc = pick([20000, 30000, 45000, 60000]);
    const vc = pick([150, 200, 250, 300]);
    const contrib = pick([50, 100, 150, 200]);
    const price = vc + contrib;
    const bep = fc / contrib;
    return {
      id: `gen-g10-bus-bep-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 10', subject: 'Business Studies',
      strand: 'Costing & Break-Even Analysis', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `A small footwear workshop in Nakuru has fixed monthly costs of KES ${fc.toLocaleString()}, variable cost per pair of KES ${vc}, and sells each pair for KES ${price}. How many pairs must it sell per month to break even?`,
      correctAnswer: String(bep), acceptedAnswers: [String(bep), `${bep} pairs`, `${bep} units`],
      explanation: `Contribution per pair = ${price} - ${vc} = KES ${contrib}. Break-even units = Fixed Costs / Contribution = ${fc} / ${contrib} = ${bep} pairs.`
    };
  }
  const pctQ = pick([-12, -16, -20, -24]);
  const pctP = pick([4, 8, 10]);
  const absPed = Number(Math.abs(pctQ / pctP).toFixed(2));
  return {
    id: `gen-g10-eco-ped-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 10', subject: 'Economics & Entrepreneurship',
    strand: 'Elasticity of Demand', type: 'numerical', difficulty: 'Challenge', maxMarks: 2,
    prompt: `When the price of cooking oil increases by ${pctP}%, quantity demanded falls by ${Math.abs(pctQ)}%. Calculate the absolute value (magnitude) of Price Elasticity of Demand (|PED|).`,
    correctAnswer: String(absPed), acceptedAnswers: [String(absPed)], tolerance: 0.05,
    explanation: `|PED| = |% change in Qd / % change in Price| = |${pctQ}% / ${pctP}%| = ${absPed}.`
  };
}

function genGrade11STEM(index, targetSubject = '') {
  const sLow = String(targetSubject || '').toLowerCase();
  let mode = index % 3;
  if (sLow.includes('phys')) mode = 1;
  else if (sLow === 'mathematics') mode = 2;
  else if (sLow.includes('adv')) mode = index % 2 === 0 ? 0 : 2;
  const mathSubj = sLow === 'mathematics' ? 'Mathematics' : 'Advanced Mathematics';
  if (mode === 0) {
    // Arithmetic progression nth term
    const a = randInt(3, 14), d = randInt(2, 7), n = randInt(8, 15);
    const tn = a + (n - 1) * d;
    return {
      id: `gen-g11-advmath-ap-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 11', subject: mathSubj,
      strand: 'Sequences & Series (AP / GP)', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `Find the ${n}th term of the Arithmetic Progression: ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, ...`,
      correctAnswer: String(tn), acceptedAnswers: [String(tn)],
      explanation: `a = ${a}, d = ${d}. T_${n} = a + (n - 1)d = ${a} + (${n - 1} × ${d}) = ${tn}.`
    };
  }
  if (mode === 1) {
    // Physics: Centripetal force F = mv^2 / r
    const m = randInt(2, 5), v = pick([4, 6, 8, 10]), r = pick([2, 4, 5]);
    const force = Number(((m * v * v) / r).toFixed(1));
    return {
      id: `gen-g11-phy-cent-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 11', subject: 'Physics',
      strand: 'Circular Motion & Waves', type: 'numerical', difficulty: 'Challenge', maxMarks: 2,
      prompt: `A ${m} kg object swings in a horizontal circle of radius ${r} m at constant speed ${v} m/s. Calculate the centripetal force (N) using F = mv²/r.`,
      correctAnswer: String(force), acceptedAnswers: [String(force), `${force} N`], tolerance: 0.05,
      explanation: `F = (${m} × ${v}²) / ${r} = (${m * v * v}) / ${r} = ${force} N.`
    };
  }
  // Derivative slope of quadratic f(x) = ax^2 + bx + c at x0
  const a = randInt(2, 4), b = randInt(1, 5), c = randInt(1, 9), x0 = randInt(1, 4);
  const slope = 2 * a * x0 + b;
  return {
    id: `gen-g11-advmath-diff-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 11', subject: 'Mathematics',
    strand: 'Differential Calculus Intro', type: 'numerical', difficulty: 'Challenge', maxMarks: 2,
    prompt: `Find the gradient (dy/dx) of the curve y = ${a}x² + ${b}x + ${c} at the point where x = ${x0}.`,
    correctAnswer: String(slope), acceptedAnswers: [String(slope)],
    explanation: `dy/dx = ${2 * a}x + ${b}. At x = ${x0}, dy/dx = ${2 * a}(${x0}) + ${b} = ${slope}.`
  };
}

function genGrade12STEM(index, targetSubject = '') {
  const sLow = String(targetSubject || '').toLowerCase();
  let mode = index % 4;
  if (sLow.includes('adv')) mode = 0;
  else if (sLow.includes('phys')) mode = 1;
  else if (sLow.includes('chem')) mode = 2;
  else if (sLow === 'mathematics') mode = index % 2 === 0 ? 3 : 0;
  const mathSubj = sLow === 'mathematics' ? 'Mathematics' : 'Advanced Mathematics';
  if (mode === 0) {
    // Definite integral int_0^b (2kx + c) dx = k*b^2 + c*b (guaranteed integer!)
    const k = randInt(1, 4), c = randInt(1, 5), b = randInt(2, 5);
    const val = k * b * b + c * b;
    return {
      id: `gen-g12-advmath-int-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 12', subject: mathSubj,
      strand: 'Integral Calculus', type: 'numerical', difficulty: 'Challenge', maxMarks: 3,
      prompt: `Evaluate the definite integral ∫(${2 * k}x + ${c}) dx from x = 0 to x = ${b}.`,
      correctAnswer: String(val), acceptedAnswers: [String(val)],
      explanation: `Antiderivative is ${k}x² + ${c}x. Evaluating from 0 to ${b} gives ${k}(${b}²) + ${c}(${b}) - 0 = ${val}.`
    };
  }
  if (mode === 1) {
    // Half life N = N0 * (1/2)^k
    const halfLife = pick([4, 6, 8, 12]);
    const k = randInt(2, 4);
    const totalTime = halfLife * k;
    const n0 = pick([160, 320, 480, 640]);
    const remaining = n0 / Math.pow(2, k);
    return {
      id: `gen-g12-phy-half-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 12', subject: 'Physics',
      strand: 'Nuclear Physics & Radioactivity', type: 'numerical', difficulty: 'Challenge', maxMarks: 2,
      prompt: `A radioactive isotope sample has an initial mass of ${n0} g and a half-life of ${halfLife} hours. How many grams of the undecayed isotope remain after ${totalTime} hours?`,
      correctAnswer: String(remaining), acceptedAnswers: [String(remaining), `${remaining} g`], tolerance: 0.05,
      explanation: `Number of half-lives = ${totalTime} / ${halfLife} = ${k}. Remaining mass = ${n0} × (1/2)^${k} = ${remaining} g.`
    };
  }
  if (mode === 2) {
    // Chemistry: Strong acid pH from [H+] = 10^-p
    const p = randInt(1, 5);
    return {
      id: `gen-g12-chem-ph-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 12', subject: 'Chemistry',
      strand: 'Acids, Bases & pH Equilibria', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `A dilute strong acid solution has a hydrogen ion concentration [H⁺] = 1.0 × 10^(-${p}) mol/dm³ at 25 °C. Calculate its pH.`,
      correctAnswer: String(p), acceptedAnswers: [String(p), `pH ${p}`, `${p}.0`], tolerance: 0.01,
      explanation: `pH = -log10([H⁺]) = -log10(10^(-${p})) = ${p}.`
    };
  }
  // Grade 12 Math permutations/combinations nCr
  const pairs = [[5, 2, 10], [6, 2, 15], [6, 3, 20], [7, 2, 21], [8, 2, 28], [5, 3, 10]];
  const [n, r, ans] = pick(pairs);
  return {
    id: `gen-g12-math-comb-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 12', subject: 'Mathematics',
    strand: 'Permutations & Combinations', type: 'numerical', difficulty: 'Challenge', maxMarks: 2,
    prompt: `A school robotics committee of ${r} learners must be selected from ${n} eligible finalists. In how many different combinations (${n}C${r}) can the committee be chosen?`,
    correctAnswer: String(ans), acceptedAnswers: [String(ans)],
    explanation: `${n}C${r} = ${n}! / (${r}! × ${n - r}!) = ${ans} ways.`
  };
}

const SECONDARY_PROCEDURAL_GENERATORS = [
  { grade: 'Grade 7', subject: 'Mathematics', fn: genGrade7Math },
  { grade: 'Grade 8', subject: 'Mathematics', fn: genGrade8Math },
  { grade: 'Grade 8', subject: 'Integrated Science', fn: genGrade8Science },
  { grade: 'Grade 9', subject: 'Mathematics', fn: genGrade9Math },
  { grade: 'Grade 9', subject: 'KJSEA Preparation', fn: genGrade9Math },
  { grade: 'Grade 10', subject: 'Advanced Mathematics', fn: genGrade10STEM },
  { grade: 'Grade 10', subject: 'Mathematics', fn: genGrade10STEM },
  { grade: 'Grade 10', subject: 'Physics', fn: genGrade10STEM },
  { grade: 'Grade 10', subject: 'Chemistry', fn: genGrade10STEM },
  { grade: 'Grade 10', subject: 'Computer Studies & ICT', fn: genGrade10STEM },
  { grade: 'Grade 10', subject: 'Business Studies', fn: genGrade10SocialBusiness },
  { grade: 'Grade 10', subject: 'Economics & Entrepreneurship', fn: genGrade10SocialBusiness },
  { grade: 'Grade 11', subject: 'Advanced Mathematics', fn: genGrade11STEM },
  { grade: 'Grade 11', subject: 'Mathematics', fn: genGrade11STEM },
  { grade: 'Grade 11', subject: 'Physics', fn: genGrade11STEM },
  { grade: 'Grade 12', subject: 'Advanced Mathematics', fn: genGrade12STEM },
  { grade: 'Grade 12', subject: 'Mathematics', fn: genGrade12STEM },
  { grade: 'Grade 12', subject: 'Physics', fn: genGrade12STEM },
  { grade: 'Grade 12', subject: 'Chemistry', fn: genGrade12STEM }
];

module.exports = {
  SECONDARY_CURATED_QUESTIONS,
  SECONDARY_PROCEDURAL_GENERATORS
};

const fs = require('fs');
const path = require('path');

const qbPath = path.join(__dirname, 'questions_bank.js');
let content = fs.readFileSync(qbPath, 'utf8');

const newQuestions = [
  // =========================================================================
  // GRADE 9 (KJSEA CANDIDATE PREPARATION) - 15 QUESTIONS
  // =========================================================================
  {
    id: "ke-math-g9-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Mathematics",
    subjectKey: "maths",
    strand: "Algebra",
    subStrand: "Simultaneous Linear Equations",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "Solve the simultaneous equations:\n2x + y = 7\nx - y = 2\n\nWhat are the values of x and y?",
    options: [
      "x = 3, y = 1",
      "x = 2, y = 3",
      "x = 4, y = -1",
      "x = 1, y = 5"
    ],
    correctIndex: 0,
    correctAnswer: "x = 3, y = 1",
    wrongExplanations: [
      "",
      "Incorrect: 2(2) + 3 = 7, but 2 - 3 = -1 ≠ 2.",
      "Incorrect: 2(4) + (-1) = 7, but 4 - (-1) = 5 ≠ 2.",
      "Incorrect: 2(1) + 5 = 7, but 1 - 5 = -4 ≠ 2."
    ],
    hint: "Add the two equations together: (2x + y) + (x - y) = 7 + 2 => 3x = 9.",
    explanation: "Adding both equations eliminates y: (2x + x) + (y - y) = 7 + 2 => 3x = 9 => x = 3. Substituting x = 3 into x - y = 2 gives 3 - y = 2 => y = 1.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Solves simultaneous linear equations by elimination." }
  },
  {
    id: "ke-math-g9-02",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Mathematics",
    subjectKey: "maths",
    strand: "Algebra",
    subStrand: "Quadratic Expressions",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "Factorise completely the quadratic trinomial: x² + 7x + 12.",
    options: [
      "(x + 3)(x + 4)",
      "(x + 2)(x + 6)",
      "(x + 1)(x + 12)",
      "(x - 3)(x - 4)"
    ],
    correctIndex: 0,
    correctAnswer: "(x + 3)(x + 4)",
    wrongExplanations: [
      "",
      "Incorrect: (x + 2)(x + 6) expands to x² + 8x + 12, not 7x.",
      "Incorrect: (x + 1)(x + 12) expands to x² + 13x + 12.",
      "Incorrect: (x - 3)(x - 4) expands to x² - 7x + 12 with negative middle term."
    ],
    hint: "Find two factors of 12 that add up to 7: 3 and 4.",
    explanation: "We seek two numbers whose product is 12 and sum is 7. The factors 3 and 4 satisfy 3 × 4 = 12 and 3 + 4 = 7. Thus x² + 7x + 12 = (x + 3)(x + 4).",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Factorises quadratic trinomials with unit leading coefficient." }
  },
  {
    id: "ke-math-g9-03",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Mathematics",
    subjectKey: "maths",
    strand: "Geometry & Measurement",
    subStrand: "Trigonometry",
    difficulty: "Advanced",
    type: "multiple-choice",
    prompt: "In a right-angled triangle ABC with angle B = 90°, the side opposite angle A is 6 cm and the side adjacent to angle A is 8 cm. What is the value of tan(A)?",
    options: [
      "0.75 (or 3/4)",
      "1.33 (or 4/3)",
      "0.60 (or 3/5)",
      "0.80 (or 4/5)"
    ],
    correctIndex: 0,
    correctAnswer: "0.75 (or 3/4)",
    wrongExplanations: [
      "",
      "Incorrect: 4/3 is adjacent / opposite (cotangent), not tangent.",
      "Incorrect: 3/5 is opposite / hypotenuse (sine).",
      "Incorrect: 4/5 is adjacent / hypotenuse (cosine)."
    ],
    hint: "Recall the mnemonic TOA: tan(θ) = opposite / adjacent.",
    explanation: "tan(A) = opposite / adjacent = 6 / 8 = 3 / 4 = 0.75.",
    competencyDescriptor: { level: "Exceeding Expectations (EE)", rubric: "Applies basic trigonometric ratios in right-angled triangles." }
  },
  {
    id: "ke-math-g9-04",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Mathematics",
    subjectKey: "maths",
    strand: "Numbers & Business",
    subStrand: "Commercial Arithmetic",
    difficulty: "Intermediate",
    type: "numerical",
    prompt: "A micro-finance group in Kisumu deposited KES 20,000 in a savings account earning compound interest at 10% per annum. What is the total amount in KES in the account at the end of 2 years?",
    correctAnswer: "24200",
    acceptedAnswers: ["24200", "24,200", "KES 24200", "24200 KES", "24200.00"],
    hint: "Use formula A = P(1 + r/100)^n. Year 1 amount = 20,000 × 1.10 = 22,000. Then multiply Year 1 by 1.10.",
    explanation: "Year 1 interest = 10% of 20,000 = 2,000, bringing balance to 22,000. Year 2 interest = 10% of 22,000 = 2,200. Total amount = 22,000 + 2,200 = KES 24,200.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates compound interest on financial investments." }
  },
  {
    id: "ke-sci-g9-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Integrated Science",
    subjectKey: "integrated-science",
    strand: "Chemical Sciences",
    subStrand: "Atomic Structure & Chemical Bonding",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "Which statement accurately describes how non-metal atoms bond covalently in a water molecule (H₂O)?",
    options: [
      "Oxygen shares pairs of electrons with two Hydrogen atoms to achieve a stable octet",
      "Oxygen transfers an electron completely to each Hydrogen atom",
      "Hydrogen atoms form metallic lattices with Oxygen",
      "Oxygen loses two protons to Hydrogen nuclei"
    ],
    correctIndex: 0,
    correctAnswer: "Oxygen shares pairs of electrons with two Hydrogen atoms to achieve a stable octet",
    wrongExplanations: [
      "",
      "Incorrect: Complete transfer of electrons occurs in ionic bonding, not covalent bonding between non-metals.",
      "Incorrect: Metallic bonding occurs exclusively among metal atoms.",
      "Incorrect: Chemical reactions involve valence electrons, never transfer of protons from the nucleus."
    ],
    hint: "Covalent bonds involve electron SHARING between non-metallic elements.",
    explanation: "Non-metal atoms share valence electrons to attain stable outer electron shells. In H₂O, one Oxygen atom shares one electron pair with each of two Hydrogen atoms, giving Oxygen 8 valence electrons and each Hydrogen 2.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Explains electron configuration and covalent bonding mechanisms." }
  },
  {
    id: "ke-sci-g9-02",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Integrated Science",
    subjectKey: "integrated-science",
    strand: "Physical Sciences",
    subStrand: "Light & Optics",
    difficulty: "Foundation",
    type: "multiple-choice",
    prompt: "According to the Law of Reflection, when a beam of light strikes a plane mirror with an angle of incidence of 35°, what is the angle of reflection?",
    options: [
      "35°",
      "55°",
      "70°",
      "90°"
    ],
    correctIndex: 0,
    correctAnswer: "35°",
    wrongExplanations: [
      "",
      "Incorrect: 55° is the glancing angle with the mirror surface (90° - 35°), not the angle of reflection.",
      "Incorrect: 70° is the total angle between incident and reflected rays.",
      "Incorrect: 90° is the angle of the normal perpendicular to the mirror."
    ],
    hint: "The First Law of Reflection states: The angle of incidence is strictly equal to the angle of reflection (i = r).",
    explanation: "By the law of reflection, the angle of reflection measured between the reflected ray and the normal is exactly equal to the angle of incidence: r = i = 35°.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies laws of reflection on plane optical surfaces." }
  },
  {
    id: "ke-sci-g9-03",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Integrated Science",
    subjectKey: "integrated-science",
    strand: "Biological Sciences",
    subStrand: "Human Reproduction & Genetics",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "What is the biological term for the observable physical characteristics of an organism resulting from the interaction of its genetic code with the environment?",
    options: [
      "Phenotype",
      "Genotype",
      "Allele",
      "Chromosome"
    ],
    correctIndex: 0,
    correctAnswer: "Phenotype",
    wrongExplanations: [
      "",
      "Incorrect: Genotype refers to the internal genetic constitution (the specific allele pairs).",
      "Incorrect: An allele is an alternative form of a specific gene.",
      "Incorrect: A chromosome is the thread-like structure of nucleic acids carrying genes."
    ],
    hint: "Pheno- comes from the Greek for 'showing' or 'appearing' (physical traits).",
    explanation: "The phenotype is the composite of an organism's observable characteristics or traits (e.g. eye colour, height, seed shape), whereas genotype is the underlying genetic makeup.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Distinguishes between phenotypic traits and genotypic inheritance." }
  },
  {
    id: "ke-soc-g9-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Social Studies",
    subjectKey: "social-studies",
    strand: "Governance & Democracy",
    subStrand: "Devolution & County Governments",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "Under Chapter 11 of the Constitution of Kenya (2010), what is the primary constitutional mandate of a County Assembly?",
    options: [
      "To enact county legislation, approve county budgets, and exercise oversight over county executive organs",
      "To command the Kenya Defence Forces within the county borders",
      "To collect international customs import tariffs",
      "To appoint Supreme Court judges"
    ],
    correctIndex: 0,
    correctAnswer: "To enact county legislation, approve county budgets, and exercise oversight over county executive organs",
    wrongExplanations: [
      "",
      "Incorrect: National defence is an exclusive function of the National Government under the Commander-in-Chief.",
      "Incorrect: International trade and customs tariffs are reserved exclusively for the National Government (KRA).",
      "Incorrect: Judicial Service Commission and the President handle superior court appointments."
    ],
    hint: "The County Assembly is the legislative and oversight branch of each of the 47 county governments.",
    explanation: "Article 185 of the Kenyan Constitution establishes that legislative authority of a county is vested in and exercised by its County Assembly, which passes local county laws, approves the County Integrated Development Plan (CIDP), and oversees the County Executive Committee.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Explains functions of devolved county governance structures." }
  },
  {
    id: "ke-soc-g9-02",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Social Studies",
    subjectKey: "social-studies",
    strand: "Regional & Continental Integration",
    subStrand: "East African Community & African Union",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "Which pillar of East African Community (EAC) regional integration guarantees the free movement of goods, labour, services, and capital across member partner states?",
    options: [
      "The EAC Common Market Protocol",
      "The East African Monetary Union",
      "The Political Federation Treaty",
      "The Intergovernmental Authority on Development (IGAD)"
    ],
    correctIndex: 0,
    correctAnswer: "The EAC Common Market Protocol",
    wrongExplanations: [
      "",
      "Incorrect: The Monetary Union aims for a single regional currency, not the four freedoms of movement.",
      "Incorrect: The Political Federation is the ultimate envisaged final stage of EAC integration.",
      "Incorrect: IGAD is a separate regional development organization for the Horn of Africa."
    ],
    hint: "The Common Market is the second milestone in EAC integration, entered into force in July 2010.",
    explanation: "The EAC Common Market Protocol established four key economic freedoms: free movement of goods, free movement of persons, free movement of workers, and the right of establishment and residence.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Evaluates economic integration milestones of the East African Community." }
  },
  {
    id: "ke-agri-g9-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Agriculture & Nutrition",
    subjectKey: "agriculture",
    strand: "Agribusiness & Farm Economics",
    subStrand: "Enterprise Budgeting & Profitability",
    difficulty: "Intermediate",
    type: "numerical",
    prompt: "A poultry farmer in Kiambu harvested 500 crates of eggs and sold each crate at KES 350. The total variable costs (feed, vaccines) were KES 110,000 and fixed overheads were KES 25,000. Calculate the net farm profit in KES from this enterprise.",
    correctAnswer: "40000",
    acceptedAnswers: ["40000", "40,000", "KES 40000", "40000 KES", "40000.00"],
    hint: "Total Revenue = 500 × 350 = KES 175,000. Total Costs = 110,000 + 25,000 = KES 135,000. Subtract Costs from Revenue.",
    explanation: "Total Gross Revenue = 500 crates × KES 350 = KES 175,000. Total Production Costs = Variable Costs (110,000) + Fixed Costs (25,000) = KES 135,000. Net Profit = 175,000 - 135,000 = KES 40,000.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Constructs enterprise budgets and evaluates net agricultural returns." }
  },
  {
    id: "ke-agri-g9-02",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Agriculture & Nutrition",
    subjectKey: "agriculture",
    strand: "Crop Production & Environmental Conservation",
    subStrand: "Gully Reclamation & Water Harvesting",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "Which structural barrier is constructed across a steep, active erosion gully using wire mesh filled with stones to slow runoff and trap sediment?",
    options: [
      "Gabion check-dam",
      "Trash line",
      "Grass strip",
      "Cover crop"
    ],
    correctIndex: 0,
    correctAnswer: "Gabion check-dam",
    wrongExplanations: [
      "",
      "Incorrect: Trash lines are biological barriers formed by piling crop residues along contours in gently sloping fields.",
      "Incorrect: Grass strips are vegetated bands, insufficient alone for arresting violent gully floor torrents.",
      "Incorrect: Cover crops prevent sheet erosion on topsoil, not deep gully formation."
    ],
    hint: "Gabions are heavy wire-mesh cages filled with stones or ballast placed across gully channels.",
    explanation: "Gabion check-dams consist of heavy-duty galvanized wire boxes filled with rocks placed across gullies. They dissipate the kinetic energy of gully torrents and retain eroded topsoil until vegetation can establish.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Selects mechanical and biological structures for gully stabilization." }
  },
  {
    id: "ke-swa-g9-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Kiswahili",
    subjectKey: "kiswahili",
    strand: "Fasihi Simulizi na Ushairi",
    subStrand: "Mbinu za Lugha",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "Soma sentensi ifuatayo: 'Mwanariadha yule ni upepo uwanjani.' Mbinu gani ya kifasihi imetumika katika sentensi hii?",
    options: [
      "Istiari (Metaphor)",
      "Tashbihi (Simile)",
      "Tashhisi (Personification)",
      "Mjalizo (Hyperbole)"
    ],
    correctIndex: 0,
    correctAnswer: "Istiari (Metaphor)",
    wrongExplanations: [
      "",
      "Incorrect: Tashbihi hutumia maneno ya mfanano kama 'kama', 'mfano wa', au 'mithili ya'.",
      "Incorrect: Tashhisi huvisaidia vitu visivyo na uhai sifa za binadamu.",
      "Incorrect: Mjalizo (chuku) hutia chumvi mno kuliko kawaida, lakini hapa ni ulinganisho wa moja kwa moja."
    ],
    hint: "Istiari inalinganisha kitu kimoja na kingine moja kwa moja bila kutumia maneno kama 'kama'.",
    explanation: "Istiari ni tamathali ya usemi inayolinganisha vitu viwili moja kwa moja bila kiunganishi cha mfanano. Sentensi inasema yeye 'ni upepo' moja kwa moja badala ya 'kama upepo'.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Anatambua na kubainisha tamathali za usemi katika kazi za kifasihi." }
  },
  {
    id: "ke-swa-g9-02",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Kiswahili",
    subjectKey: "kiswahili",
    strand: "Sarufi na Matumizi ya Lugha",
    subStrand: "Uchambuzi wa Sentensi",
    difficulty: "Advanced",
    type: "multiple-choice",
    prompt: "Sentensi ifuatayo imeundwa kwa mtindo gani wa kisintaksia: 'Ingawa mvua ilinyesha kwa wingi, wakulima hawakusita kupanda mbegu shambani'?",
    options: [
      "Sentensi changamano (yenye kishazi tegemezi na kishazi kikuu)",
      "Sentensi sahili (yenye kishazi kikuu kimoja tu)",
      "Sentensi ambatano (iliyounganishwa kwa viunganishi vya uratibu)",
      "Sentensi vunjifu"
    ],
    correctIndex: 0,
    correctAnswer: "Sentensi changamano (yenye kishazi tegemezi na kishazi kikuu)",
    wrongExplanations: [
      "",
      "Incorrect: Sentensi sahili ina kitenzi kimoja kikuu na wazo moja kamili bila utegemezi.",
      "Incorrect: Sentensi ambatano huunganisha sentensi mbili sahili kwa kiunganishi kama 'na', 'lakini'.",
      "Incorrect: Sentensi vunjifu haina kielezi cha maana au haijakamilika."
    ],
    hint: "Sentensi changamano huwa na kishazi tegemezi kilichoanzishwa na 'ingawa' na kishazi kikuu kinachojitegemea.",
    explanation: "Sentensi changamano huwa na angalau kishazi kimoja huru/kikuu na kishazi kimoja tegemezi kilichoanzishwa na neno la masharti au utegemezi kama 'ingawa', 'ijapokuwa', au kirejeshi.",
    competencyDescriptor: { level: "Exceeding Expectations (EE)", rubric: "Anachambua miundo mbalimbali ya sentensi changamano na ambatano." }
  },
  {
    id: "ke-eng-g9-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "English",
    subjectKey: "english",
    strand: "Grammar & Syntax",
    subStrand: "Active and Passive Voice",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "Transform the following active sentence into the passive voice: 'The Kenya National Examinations Council administered the candidate assessment.'",
    options: [
      "The candidate assessment was administered by the Kenya National Examinations Council.",
      "The candidate assessment had been administering by the Kenya National Examinations Council.",
      "The candidate assessment is administered by the Kenya National Examinations Council.",
      "The Kenya National Examinations Council was administered by the candidate assessment."
    ],
    correctIndex: 0,
    correctAnswer: "The candidate assessment was administered by the Kenya National Examinations Council.",
    wrongExplanations: [
      "",
      "Incorrect: Incorrect auxiliary verb form and progressive aspect.",
      "Incorrect: The original sentence is in the simple past ('administered'), so the passive requires 'was administered', not 'is'.",
      "Incorrect: This reverses the agent and patient, creating nonsensical syntax."
    ],
    hint: "Simple past active (V2) becomes 'was/were + past participle (V3)' in the passive voice.",
    explanation: "In changing simple past active to passive voice, the object ('the candidate assessment') becomes subject, followed by 'was' + past participle ('administered') + 'by' + the original subject/agent.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Converts between active and passive sentence constructions accurately." }
  },
  {
    id: "ke-pre-g9-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 9",
    subject: "Pre-Technical Studies",
    subjectKey: "pre-technical",
    strand: "Electrical Fundamentals",
    subStrand: "Electrical Power & Cost Calculation",
    difficulty: "Advanced",
    type: "numerical",
    prompt: "An electric induction cooktop with a power rating of 2,000 Watts (2.0 kW) is used continuously for 3 hours every day. If electricity costs KES 25 per kilowatt-hour (kWh), calculate the total cost in KES of operating the cooktop for 30 days.",
    correctAnswer: "4500",
    acceptedAnswers: ["4500", "4,500", "KES 4500", "4500 KES", "4500.00"],
    hint: "Energy used per day = 2.0 kW × 3 h = 6.0 kWh. Energy for 30 days = 6.0 × 30 = 180 kWh. Multiply by KES 25.",
    explanation: "Daily energy = 2 kW × 3 h = 6 kWh. Total monthly energy = 6 kWh × 30 days = 180 kWh. Total monthly energy cost = 180 kWh × KES 25/kWh = KES 4,500.",
    competencyDescriptor: { level: "Exceeding Expectations (EE)", rubric: "Calculates commercial and domestic electrical power consumption costs." }
  }
];

// Append new questions to STATIC_QUESTIONS array if not already present
let addedCount = 0;
const marker = 'const STATIC_QUESTIONS = [';
const insertPos = content.indexOf(marker);

if (insertPos !== -1) {
  // Check which questions are missing
  const missing = newQuestions.filter(q => !content.includes(q.id));
  if (missing.length > 0) {
    const formatted = missing.map(q => '    ' + JSON.stringify(q, null, 2).replace(/\n/g, '\n    ')).join(',\n') + ',\n';
    const splitIndex = insertPos + marker.length;
    content = content.slice(0, splitIndex) + '\n' + formatted + content.slice(splitIndex);
    fs.writeFileSync(qbPath, content, 'utf8');
    console.log(`Added ${missing.length} new grade-specific questions to questions_bank.js!`);
  } else {
    console.log('All questions already present.');
  }
} else {
  console.error('Could not find STATIC_QUESTIONS in questions_bank.js');
}

// =============================================================================
// MYRO EDUCATION PLATFORM — DEDICATED GRADE 12 SENIOR SCHOOL EXIT QUESTION BANK
// Aligned to Kenya KICD Senior School CBC (2-6-3-3) — Grade 12 Capstone &
// University / TVET Readiness.
// Strictly separate from Grade 9–10 and Grade 11 question banks — zero reuse.
// =============================================================================
'use strict';

const GRADE_12_QUESTIONS = [
  // ==================== GRADE 12 MATHEMATICS (ADVANCED EXIT) ====================
  {
    id: 'g12-mat-01', grade: 'Grade 12', pathway: 'Core / STEM', subject: 'Advanced & Core Mathematics', subjectKey: 'g12-maths',
    strand: 'Calculus II: Integration', subStrand: 'Definite Integrals & Area Under Curves',
    learningObjective: 'Evaluate definite integrals to compute exact areas bounded by curves.',
    difficulty: 'Standard', type: 'numerical', marks: 3,
    prompt: 'Evaluate the definite integral ∫₀³ (3x² + 2x) dx.',
    correctAnswer: '36', tolerance: 0.01,
    explanation: 'Antiderivative is [x³ + x²]₀³ = (27 + 9) - 0 = 36.'
  },
  {
    id: 'g12-mat-02', grade: 'Grade 12', pathway: 'Core / STEM', subject: 'Advanced & Core Mathematics', subjectKey: 'g12-maths',
    strand: 'Linear Algebra & Matrices', subStrand: '2×2 Inverse & Determinant',
    learningObjective: 'Compute determinants and identify singular vs non-singular matrices.',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A 2×2 matrix M = [[5, 3], [4, k]] is singular (has no inverse). Find the value of k.',
    correctAnswer: '2.4', tolerance: 0.01,
    explanation: 'A matrix is singular when det(M) = 0 ⇒ 5k - 12 = 0 ⇒ k = 12/5 = 2.4.'
  },
  {
    id: 'g12-mat-03', grade: 'Grade 12', pathway: 'Core / STEM', subject: 'Advanced & Core Mathematics', subjectKey: 'g12-maths',
    strand: 'Differential Equations', subStrand: 'Separable First-Order ODEs',
    learningObjective: 'Solve separable differential equations modeling growth and decay.',
    difficulty: 'Challenge', type: 'multiple-choice', marks: 3,
    prompt: 'The rate of growth of a bacterial culture satisfies dP/dt = 0.2P with initial population P(0) = 500. Which equation gives P(t)?',
    options: ['P(t) = 500e^(0.2t)', 'P(t) = 500 + 0.2t', 'P(t) = 500(0.2)^t', 'P(t) = 100e^(5t)'],
    correctIndex: 0, correctAnswer: 'P(t) = 500e^(0.2t)',
    explanation: 'Separating variables: ∫(1/P)dP = ∫0.2 dt ⇒ ln|P| = 0.2t + C ⇒ P(t) = P₀e^(0.2t) = 500e^(0.2t).'
  },
  {
    id: 'g12-mat-04', grade: 'Grade 12', pathway: 'Core / STEM', subject: 'Advanced & Core Mathematics', subjectKey: 'g12-maths',
    strand: 'Linear Programming', subStrand: 'Feasible Region Optimisation',
    learningObjective: 'Optimise objective functions subject to linear resource constraints.',
    difficulty: 'Challenge', type: 'numerical', marks: 3,
    prompt: 'A Mombasa furniture workshop makes chairs (x) and tables (y) with profit P = 400x + 900y KES. Given corner vertices of the feasible region (0,0), (10,0), (6,5), and (0,8), find the maximum profit in KES.',
    correctAnswer: '7200', tolerance: 0.01, units: 'KES',
    explanation: 'Evaluating vertices: (0,0)→0; (10,0)→4,000; (6,5)→2,400+4,500=6,900; (0,8)→7,200. Maximum profit is KES 7,200.'
  },
  {
    id: 'g12-mat-05', grade: 'Grade 12', pathway: 'Core / STEM', subject: 'Advanced & Core Mathematics', subjectKey: 'g12-maths',
    strand: 'Inferential Statistics', subStrand: 'Normal Distribution & Z-Scores',
    learningObjective: 'Standardise normal random variables using z-scores.',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Exam scores follow a normal distribution with mean μ = 68 and standard deviation σ = 8. Calculate the z-score for a student who scores 84.',
    correctAnswer: '2', tolerance: 0.01,
    explanation: 'z = (X - μ) / σ = (84 - 68) / 8 = 16 / 8 = 2.0.'
  },
  {
    id: 'g12-mat-06', grade: 'Grade 12', pathway: 'Core / STEM', subject: 'Advanced & Core Mathematics', subjectKey: 'g12-maths',
    strand: 'Calculus II: Integration', subStrand: 'Kinematics from Acceleration',
    learningObjective: 'Integrate acceleration and velocity functions to determine displacement.',
    difficulty: 'Challenge', type: 'written', marks: 5, requiresManualReview: true,
    prompt: 'A particle moves along a straight line with acceleration a(t) = 6t - 4 m/s². Given that its initial velocity at t = 0 is 3 m/s and initial displacement is 0 m, derive expressions for (a) velocity v(t) and (b) displacement s(t), then find s(2).',
    modelAnswer: 'v(t) = ∫(6t - 4)dt = 3t² - 4t + 3. s(t) = ∫(3t² - 4t + 3)dt = t³ - 2t² + 3t. At t=2: s(2) = 8 - 8 + 6 = 6 m.',
    rubric: '2 marks correct v(t) with initial condition, 2 marks correct s(t), 1 mark accurate s(2) = 6 m.',
    explanation: 'Integrating acceleration yields velocity; integrating velocity yields displacement using initial boundary conditions.'
  },

  // ==================== GRADE 12 ENGLISH & LITERATURE (EXIT CORE) ====================
  {
    id: 'g12-eng-01', grade: 'Grade 12', pathway: 'Core', subject: 'English & Critical Analysis', subjectKey: 'g12-english',
    strand: 'Critical Discourse Analysis', subStrand: 'Logical Fallacies in Public Policy',
    learningObjective: 'Identify and critique logical fallacies in persuasive texts.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'A speaker argues: "We should ignore the economist’s county budget report because she grew up in a different town." Which logical fallacy is committed?',
    options: ['Ad hominem (attacking the person rather than the argument)', 'Straw man fallacy', 'Circular reasoning (begging the question)', 'Post hoc ergo propter hoc'],
    correctIndex: 0, correctAnswer: 'Ad hominem (attacking the person rather than the argument)',
    explanation: 'Dismissing an argument by attacking the author’s personal background rather than the evidence is an ad hominem fallacy.'
  },
  {
    id: 'g12-eng-02', grade: 'Grade 12', pathway: 'Core', subject: 'English & Critical Analysis', subjectKey: 'g12-english',
    strand: 'Post-Colonial East African Literature', subStrand: 'Narrative Voice & Thematic Synthesis',
    learningObjective: 'Analyse how narrative perspective shapes postcolonial themes.',
    difficulty: 'Challenge', type: 'matching', marks: 4,
    prompt: 'Match each Grade 12 literary critical concept to its analytical role:',
    pairs: [
      { key: 'Unreliable Narrator', val: 'A storyteller whose bias or limited insight forces readers to question the account' },
      { key: 'Allegory', val: 'An extended narrative where characters and events symbolize broader political or moral truths' },
      { key: 'Catharsis', val: 'Emotional purification or release experienced by an audience in tragedy' },
      { key: 'Intertextuality', val: 'Meaning shaped through deliberate reference to or dialogue with earlier texts' }
    ],
    correctAnswer: 'Unreliable Narrator -> bias/limited insight; Allegory -> symbolic extended narrative; Catharsis -> emotional release; Intertextuality -> dialogue with earlier texts',
    explanation: 'Grade 12 literary criticism requires precise application of narratological and thematic frameworks.'
  },
  {
    id: 'g12-eng-03', grade: 'Grade 12', pathway: 'Core', subject: 'English & Critical Analysis', subjectKey: 'g12-english',
    strand: 'Capstone Academic Synthesis', subStrand: 'Policy Brief & Evaluation',
    learningObjective: 'Synthesise multiple perspectives into a cohesive university-readiness essay.',
    difficulty: 'Challenge', type: 'written', marks: 6, requiresManualReview: true,
    prompt: 'In 120–160 words, draft an executive policy recommendation to a Kenyan County Education Board proposing one scalable strategy to bridge STEM laboratory gaps in rural senior schools. Address feasibility, equity, and measurable outcomes.',
    modelAnswer: 'Strong responses propose a concrete model (e.g. mobile/shared sub-county STEM labs or virtual-plus-micro-kit hybrids), evaluate cost and rural access equity, and specify clear KPIs.',
    rubric: '2 marks feasibility & specificity, 2 marks equity analysis, 1 mark measurable KPIs, 1 mark executive style & precision.',
    explanation: 'Grade 12 writing prepares learners for university academic writing and professional policy communication.'
  },

  // ==================== GRADE 12 KISWAHILI KIPEVU & FASIHI (EXIT CORE) ====================
  {
    id: 'g12-kis-01', grade: 'Grade 12', pathway: 'Core', subject: 'Kiswahili Kipevu na Fasihi', subjectKey: 'g12-kiswahili',
    strand: 'Uhakiki wa Fasihi Andishi', subStrand: 'Nadharia za Uhakiki',
    learningObjective: 'Linganisha nadharia za uhalisia, ufeministi na umaksi katika uhakiki wa riwaya.',
    difficulty: 'Challenge', type: 'multiple-choice', marks: 2,
    prompt: 'Mhakiki anayechunguza jinsi mgawanyo wa mali na matabaka ya kiuchumi unavyoathiri hatima ya wahusika katika riwaya ya Kiswahili anatumia nadharia ipi?',
    options: ['Nadharia ya Umaksi (Marxism)', 'Nadharia ya Urasimi', 'Nadharia ya Uhalisia Mazingaombwe', 'Nadharia ya Saikolojia pekee'],
    correctIndex: 0, correctAnswer: 'Nadharia ya Umaksi (Marxism)',
    explanation: 'Uhakiki wa Kimaksi huchanganua migogoro ya matabaka, umiliki wa rasilimali na unyonyaji wa kiuchumi katika kazi ya fasihi.'
  },
  {
    id: 'g12-kis-02', grade: 'Grade 12', pathway: 'Core', subject: 'Kiswahili Kipevu na Fasihi', subjectKey: 'g12-kiswahili',
    strand: 'Mofolojia na Sintaksia', subStrand: 'Uchanganuzi wa Sentensi',
    learningObjective: 'Changanua vishazi huru na vishazi tegemezi katika sentensi changamano.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Katika sentensi "Mwanafunzi aliyefanya utafiti kwa makini alipongezwa na mwalimu mkuu", kishazi tegemezi ni kipi?',
    options: [
      'aliyefanya utafiti kwa makini',
      'Mwanafunzi alipongezwa na mwalimu mkuu',
      'na mwalimu mkuu',
      'utafiti kwa makini'
    ],
    correctIndex: 0, correctAnswer: 'aliyefanya utafiti kwa makini',
    explanation: 'Kishazi tegemezi hakiwezi kujisimamia peke yake kama sentensi kamili na mara nyingi hutambulika kwa O-rejeshi ("aliye-").'
  },
  {
    id: 'g12-kis-03', grade: 'Grade 12', pathway: 'Core', subject: 'Kiswahili Kipevu na Fasihi', subjectKey: 'g12-kiswahili',
    strand: 'Tafsiri na Ukalimani', subStrand: 'Misingi ya Tafsiri Sahihi',
    learningObjective: 'Tathmini changamoto za tafsiri ya kiisimu na kiutamaduni.',
    difficulty: 'Standard', type: 'true-false', marks: 2,
    prompt: 'Kweli au Si Kweli: Tafsiri ya neno kwa neno daima hutoa maana sahihi zaidi kwa methali na nahau za Kiswahili.',
    options: ['True', 'False'], correctIndex: 1, correctAnswer: 'False',
    explanation: 'Methali na nahau hubeba maana za kiutamaduni; zinahitaji tafsiri ya kimaana/kimuktadha badala ya neno kwa neno.'
  },

  // ==================== GRADE 12 BIOLOGY (STEM EXIT) ====================
  {
    id: 'g12-bio-01', grade: 'Grade 12', pathway: 'STEM', subject: 'Biology (Advanced)', subjectKey: 'g12-biology',
    strand: 'Molecular Genetics & Biotechnology', subStrand: 'Transcription & Translation',
    learningObjective: 'Transcribe DNA template strands into mRNA codons accurately.',
    difficulty: 'Standard', type: 'short-answer', marks: 2,
    prompt: 'A segment of a DNA template strand has the base sequence 3\'-TAC-GGA-CTT-5\'. Write the complementary mRNA codon sequence (5\' to 3\', hyphenated).',
    correctAnswer: 'AUG-CCU-GAA', acceptedAnswers: ['AUG-CCU-GAA', 'AUGCCUGAA', '5\'-AUG-CCU-GAA-3\''],
    explanation: 'In RNA transcription, A pairs with U, T with A, C with G, and G with C: TAC→AUG, GGA→CCU, CTT→GAA.'
  },
  {
    id: 'g12-bio-02', grade: 'Grade 12', pathway: 'STEM', subject: 'Biology (Advanced)', subjectKey: 'g12-biology',
    strand: 'Molecular Genetics & Biotechnology', subStrand: 'PCR & Recombinant DNA',
    learningObjective: 'Sequence the thermal cycling steps of Polymerase Chain Reaction (PCR).',
    difficulty: 'Standard', type: 'ordering', marks: 3,
    prompt: 'Order the three repeating steps of one Polymerase Chain Reaction (PCR) cycle:',
    correctOrder: ['Denaturation (~94–95°C separates DNA strands)', 'Annealing (~50–65°C binds primers)', 'Extension (~72°C Taq polymerase synthesises new strands)'],
    explanation: 'Each PCR cycle denatures double-stranded DNA, anneals specific primers, and extends complementary strands using thermostable Taq polymerase.'
  },
  {
    id: 'g12-bio-03', grade: 'Grade 12', pathway: 'STEM', subject: 'Biology (Advanced)', subjectKey: 'g12-biology',
    strand: 'Evolution & Population Genetics', subStrand: 'Hardy-Weinberg Equilibrium',
    learningObjective: 'Apply Hardy-Weinberg equations (p + q = 1, p² + 2pq + q² = 1) to allele frequencies.',
    difficulty: 'Challenge', type: 'numerical', marks: 3,
    prompt: 'In a large population in Hardy-Weinberg equilibrium, 16% of individuals show a recessive trait (q² = 0.16). Calculate the percentage (%) of heterozygous carriers (2pq × 100).',
    correctAnswer: '48', tolerance: 0.1, units: '%',
    explanation: 'q = √0.16 = 0.4, so p = 1 - 0.4 = 0.6. Heterozygotes 2pq = 2(0.6)(0.4) = 0.48 = 48%.'
  },

  // ==================== GRADE 12 CHEMISTRY (STEM EXIT) ====================
  {
    id: 'g12-che-01', grade: 'Grade 12', pathway: 'STEM', subject: 'Chemistry (Advanced)', subjectKey: 'g12-chemistry',
    strand: 'Electrochemistry', subStrand: 'Standard Electrode Potentials',
    learningObjective: 'Calculate standard cell EMF (E°cell) and predict reaction spontaneity.',
    difficulty: 'Standard', type: 'numerical', marks: 3,
    prompt: 'Given E°(Cu²⁺/Cu) = +0.34 V and E°(Zn²⁺/Zn) = -0.76 V, calculate the standard cell EMF (E°cell in Volts) of a spontaneous Daniell cell.',
    correctAnswer: '1.10', tolerance: 0.01, units: 'V',
    explanation: 'E°cell = E°(cathode/reduced) - E°(anode/oxidised) = +0.34 - (-0.76) = +1.10 V.'
  },
  {
    id: 'g12-che-02', grade: 'Grade 12', pathway: 'STEM', subject: 'Chemistry (Advanced)', subjectKey: 'g12-chemistry',
    strand: 'Organic Synthesis & Spectroscopy', subStrand: 'Esterification & Reflux',
    learningObjective: 'Predict organic products and catalysts in condensation reactions.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Heating ethanoic acid with propan-1-ol under reflux in the presence of concentrated H₂SO₄ produces which organic ester?',
    options: ['Propyl ethanoate', 'Ethyl propanoate', 'Propanoic anhydride', 'Propanal'],
    correctIndex: 0, correctAnswer: 'Propyl ethanoate',
    explanation: 'The alcohol (propan-1-ol) provides the alkyl prefix ("propyl") and the carboxylic acid (ethanoic acid) provides the "-oate" suffix ("ethanoate").'
  },
  {
    id: 'g12-che-03', grade: 'Grade 12', pathway: 'STEM', subject: 'Chemistry (Advanced)', subjectKey: 'g12-chemistry',
    strand: 'Acids, Bases & Buffer Solutions', subStrand: 'pH & Strong Acid Ionisation',
    learningObjective: 'Calculate pH from hydrogen ion concentration using -log₁₀[H⁺].',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'Calculate the pH of a 0.0010 M hydrochloric acid (HCl) solution at 25°C.',
    correctAnswer: '3', tolerance: 0.01,
    explanation: 'HCl is a strong monoprotic acid, so [H⁺] = 1.0 × 10⁻³ M ⇒ pH = -log₁₀(10⁻³) = 3.0.'
  },

  // ==================== GRADE 12 PHYSICS (STEM EXIT) ====================
  {
    id: 'g12-phy-01', grade: 'Grade 12', pathway: 'STEM', subject: 'Physics (Advanced)', subjectKey: 'g12-physics',
    strand: 'Nuclear & Quantum Physics', subStrand: 'Radioactive Half-Life',
    learningObjective: 'Solve exponential radioactive decay problems using half-life.',
    difficulty: 'Standard', type: 'numerical', marks: 3,
    prompt: 'A medical radioisotope used at Kenyatta National Hospital has a half-life of 6 hours. If an initial sample has activity 640 MBq, what is its activity (in MBq) after 24 hours?',
    correctAnswer: '40', tolerance: 0.1, units: 'MBq',
    explanation: 'Number of half-lives n = 24 / 6 = 4. Remaining activity = 640 × (1/2)⁴ = 640 / 16 = 40 MBq.'
  },
  {
    id: 'g12-phy-02', grade: 'Grade 12', pathway: 'STEM', subject: 'Physics (Advanced)', subjectKey: 'g12-physics',
    strand: 'Electromagnetic Induction', subStrand: 'Transformers & Power Transmission',
    learningObjective: 'Apply ideal transformer voltage/turns ratios in Kenya’s national power grid.',
    difficulty: 'Standard', type: 'numerical', marks: 3,
    prompt: 'A step-up transformer at Gitaru Hydro Station has 500 primary turns and 10,000 secondary turns. If the primary RMS voltage is 11 kV, find the secondary RMS voltage in kV.',
    correctAnswer: '220', tolerance: 0.5, units: 'kV',
    explanation: 'Vs / Vp = Ns / Np ⇒ Vs = 11 × (10,000 / 500) = 11 × 20 = 220 kV.'
  },
  {
    id: 'g12-phy-03', grade: 'Grade 12', pathway: 'STEM', subject: 'Physics (Advanced)', subjectKey: 'g12-physics',
    strand: 'Quantum Mechanics', subStrand: 'Photoelectric Effect',
    learningObjective: 'Apply Einstein’s photoelectric equation E = hf - φ.',
    difficulty: 'Challenge', type: 'multiple-choice', marks: 2,
    prompt: 'In a photoelectric experiment, incident light has frequency below the threshold frequency f₀ of a metal surface. What happens if the light intensity is tripled?',
    options: [
      'No photoelectrons are emitted because each individual photon still lacks energy to overcome the work function',
      'Photoelectrons are emitted after a short delay',
      'Maximum kinetic energy of photoelectrons triples',
      'Threshold frequency drops by a factor of three'
    ],
    correctIndex: 0, correctAnswer: 'No photoelectrons are emitted because each individual photon still lacks energy to overcome the work function',
    explanation: 'Photoelectric emission is a one-photon-one-electron interaction; if hf < φ, increasing intensity only adds more low-energy photons.'
  },

  // ==================== GRADE 12 COMPUTER STUDIES & SYSTEMS (STEM EXIT) ====================
  {
    id: 'g12-ict-01', grade: 'Grade 12', pathway: 'STEM', subject: 'Computer Science & Systems', subjectKey: 'g12-computer',
    strand: 'Cybersecurity & Cryptography', subStrand: 'Asymmetric Encryption & Digital Signatures',
    learningObjective: 'Distinguish symmetric encryption, public-key encryption, and cryptographic hashing.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Why should user passwords in a modern web platform be stored as salted cryptographic hashes (e.g., PBKDF2 / Argon2 / scrypt) rather than encrypted with a reversible key?',
    options: [
      'Salted one-way hashes cannot be decrypted back into plaintext passwords even if the database is leaked, and unique salts defeat rainbow tables',
      'Hashing compresses passwords to 1 byte so queries run faster',
      'Symmetric encryption does not work on text strings',
      'Salted hashes allow admins to email forgotten passwords back to users'
    ],
    correctIndex: 0, correctAnswer: 'Salted one-way hashes cannot be decrypted back into plaintext passwords even if the database is leaked, and unique salts defeat rainbow tables',
    explanation: 'One-way password hashing with per-user salts protects credentials against database compromise and precomputed rainbow-table attacks.'
  },
  {
    id: 'g12-ict-02', grade: 'Grade 12', pathway: 'STEM', subject: 'Computer Science & Systems', subjectKey: 'g12-computer',
    strand: 'Data Structures & Algorithms', subStrand: 'Big-O Analysis',
    learningObjective: 'Match classic algorithms and operations to their average time complexity.',
    difficulty: 'Challenge', type: 'matching', marks: 4,
    prompt: 'Match each computer science algorithm or data structure operation to its average Big-O time complexity:',
    pairs: [
      { key: 'Hash Table Lookup', val: 'O(1)' },
      { key: 'Binary Search on Sorted Array', val: 'O(log n)' },
      { key: 'Merge Sort', val: 'O(n log n)' },
      { key: 'Bubble Sort', val: 'O(n²)' }
    ],
    correctAnswer: 'Hash Table Lookup -> O(1); Binary Search -> O(log n); Merge Sort -> O(n log n); Bubble Sort -> O(n²)',
    explanation: 'Understanding asymptotic complexity guides scalable software engineering decisions.'
  },

  // ==================== GRADE 12 SOCIAL SCIENCES (HISTORY, MACROECONOMICS) ====================
  {
    id: 'g12-his-01', grade: 'Grade 12', pathway: 'Social Sciences', subject: 'History, Governance & Diplomacy', subjectKey: 'g12-history-gov',
    strand: 'International Relations & Diplomacy', subStrand: 'African Union & Multilateralism',
    learningObjective: 'Analyse Kenya’s diplomatic role in the African Union, UN, and regional peacebuilding.',
    difficulty: 'Standard', type: 'multiple-choice', marks: 2,
    prompt: 'Nairobi hosts the global headquarters of which two major United Nations programmes?',
    options: [
      'UNEP (UN Environment Programme) and UN-Habitat',
      'UNESCO and UNICEF',
      'WHO and WTO',
      'IMF and International Court of Justice'
    ],
    correctIndex: 0, correctAnswer: 'UNEP (UN Environment Programme) and UN-Habitat',
    explanation: 'UNON in Gigiri, Nairobi is the global headquarters of both UNEP and UN-Habitat—the only UN HQ city in the Global South.'
  },
  {
    id: 'g12-bus-01', grade: 'Grade 12', pathway: 'Social Sciences', subject: 'Economics & Strategic Management', subjectKey: 'g12-business-econ',
    strand: 'Macroeconomics & Monetary Policy', subStrand: 'Central Bank of Kenya Instruments',
    learningObjective: 'Evaluate how Central Bank interest rate policy curbs demand-pull inflation.',
    difficulty: 'Challenge', type: 'multiple-choice', marks: 2,
    prompt: 'If the Central Bank of Kenya raises the Central Bank Rate (CBR) to combat high inflation, what is the intended primary transmission effect?',
    options: [
      'Commercial borrowing becomes more expensive, slowing credit growth and cooling aggregate demand',
      'Government tax rates automatically fall to zero',
      'Commercial banks are forced to print unlimited currency notes',
      'Household savings interest drops to encourage immediate spending'
    ],
    correctIndex: 0, correctAnswer: 'Commercial borrowing becomes more expensive, slowing credit growth and cooling aggregate demand',
    explanation: 'Contractionary monetary policy raises borrowing costs and incentivises saving, moderating inflationary demand pressure.'
  },
  {
    id: 'g12-bus-02', grade: 'Grade 12', pathway: 'Social Sciences', subject: 'Economics & Strategic Management', subjectKey: 'g12-business-econ',
    strand: 'Corporate Financial Ratios', subStrand: 'Liquidity & Current Ratio',
    learningObjective: 'Calculate and interpret the current ratio for business solvency.',
    difficulty: 'Standard', type: 'numerical', marks: 2,
    prompt: 'A Nakuru agro-processing firm reports Current Assets of KES 4,500,000 and Current Liabilities of KES 1,800,000. Calculate its Current Ratio (as a decimal to 1 d.p.).',
    correctAnswer: '2.5', tolerance: 0.05,
    explanation: 'Current Ratio = Current Assets / Current Liabilities = 4,500,000 / 1,800,000 = 2.5 : 1.'
  },

  // ==================== GRADE 12 COMMUNITY SERVICE LEARNING CAPSTONE ====================
  {
    id: 'g12-csl-01', grade: 'Grade 12', pathway: 'Core', subject: 'Community Service Learning Capstone', subjectKey: 'g12-csl',
    strand: 'Capstone Governance & Exit Portfolio', subStrand: 'Monitoring, Evaluation & Handover',
    learningObjective: 'Design an exit handover and impact audit for a senior-school community project.',
    difficulty: 'Challenge', type: 'written', marks: 5, requiresManualReview: true,
    prompt: 'As a Grade 12 CSL project lead preparing to graduate, outline a concise 3-part sustainability handover plan so your school’s digital literacy mentorship programme continues effectively after your cohort exits.',
    modelAnswer: 'A strong handover plan covers (1) training incoming Grade 10–11 student leaders, (2) documenting curriculum/operational SOPs with a faculty patron, and (3) establishing transparent quarterly review metrics with the host community.',
    rubric: '2 marks leadership continuity, 2 marks documentation & governance, 1 mark measurable monitoring plan.',
    explanation: 'Grade 12 CSL emphasises institutional continuity, ethical leadership handover, and verified community outcomes.'
  }
];

module.exports = { GRADE_12_QUESTIONS };

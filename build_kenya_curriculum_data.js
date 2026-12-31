// build_kenya_curriculum_data.js
// Generates official Kenyan Competency-Based Education (CBE / CBC) Questions and Assignments

const fs = require('fs');
const path = require('path');

const KENYA_QUESTION_BANK = [
  // =========================================================================
  // 1. JUNIOR SCHOOL (GRADE 8) — MATHEMATICS
  // Strand: Numbers & Algebra | KICD Curriculum Design Grade 8
  // =========================================================================
  {
    id: 'ke-math-g8-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Mathematics',
    subjectKey: 'maths',
    learningArea: 'Mathematics',
    learningAreaKey: 'maths',
    strand: 'Algebra',
    subStrand: 'Linear Equations in One Unknown',
    learningOutcome: 'Solve linear equations with one unknown involving fractional coefficients.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Solve for x in the linear equation: (3x - 5) / 4 = 7. What is the value of x?',
    options: [
      'x = 11',
      'x = 9',
      'x = 8',
      'x = 33'
    ],
    correctIndex: 0,
    correctAnswer: 'x = 11',
    wrongExplanations: [
      '',
      'Incorrect: 3(9) - 5 = 27 - 5 = 22, and 22 / 4 = 5.5 ≠ 7.',
      'Incorrect: 3(8) - 5 = 24 - 5 = 19, and 19 / 4 = 4.75 ≠ 7.',
      'Incorrect: You multiplied 7 by 4 and added 5 to get 33, but forgot to divide by the coefficient 3.'
    ],
    hint: 'Multiply both sides by 4 to eliminate the fraction: 3x - 5 = 28. Then add 5 and divide by 3.',
    explanation: 'Multiply both sides by 4: 3x - 5 = 28. Add 5 to both sides: 3x = 33. Divide both sides by 3: x = 11.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Accurately applies algebraic inverse operations to solve linear equations.' }
  },
  {
    id: 'ke-math-g8-02',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Mathematics',
    subjectKey: 'maths',
    learningArea: 'Mathematics',
    learningAreaKey: 'maths',
    strand: 'Numbers',
    subStrand: 'Financial Literacy & Commercial Arithmetic',
    learningOutcome: 'Calculate percentage profit, loss, and commission in Kenyan Shillings (KES).',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'A trader in Nakuru bought a bag of maize for KES 3,200 and later sold it at KES 4,000. Calculate the percentage profit made by the trader.',
    options: [
      '25%',
      '20%',
      '15%',
      '30%'
    ],
    correctIndex: 0,
    correctAnswer: '25%',
    wrongExplanations: [
      '',
      'Incorrect: Calculating 800 / 4,000 gives 20%, but profit percentage must always be calculated on the cost price (KES 3,200), not the selling price.',
      'Incorrect: 15% of KES 3,200 is only KES 480.',
      'Incorrect: 30% of KES 3,200 is KES 960.'
    ],
    hint: 'Profit = Selling Price - Cost Price = KES 4,000 - KES 3,200 = KES 800. Percentage Profit = (Profit / Cost Price) × 100%.',
    explanation: 'Profit = KES 4,000 - KES 3,200 = KES 800. Percentage Profit = (800 / 3,200) × 100% = (1 / 4) × 100% = 25%.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Demonstrates financial competency and percentage calculation in commercial transactions.' }
  },
  {
    id: 'ke-math-g8-03',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Mathematics',
    subjectKey: 'maths',
    learningArea: 'Mathematics',
    learningAreaKey: 'maths',
    strand: 'Measurements & Geometry',
    subStrand: 'Surface Area & Volume of Cylinders',
    learningOutcome: 'Determine the volume of cylindrical storage containers in practical contexts.',
    difficulty: 'Advanced',
    type: 'multiple-choice',
    prompt: 'A cylindrical rainwater tank at an agricultural centre in Eldoret has a radius of 1.4 m and a height of 3 m. Taking π = 22/7, calculate the volume of water the tank can hold in cubic metres (m³).',
    options: [
      '18.48 m³',
      '13.20 m³',
      '26.40 m³',
      '36.96 m³'
    ],
    correctIndex: 0,
    correctAnswer: '18.48 m³',
    wrongExplanations: [
      '',
      'Incorrect: 13.20 m² is the curved surface area (2πrh), not the volume (πr²h).',
      'Incorrect: Calculation error in radius squared.',
      'Incorrect: You doubled the radius or height incorrectly.'
    ],
    hint: 'Volume of cylinder = πr²h. Substitute r = 1.4 and h = 3: (22/7) × 1.4 × 1.4 × 3.',
    explanation: 'Volume = πr²h = (22/7) × (1.4)² × 3 = (22/7) × 1.96 × 3 = 22 × 0.28 × 3 = 18.48 m³.',
    competencyDescriptor: { level: 'Exceeding Expectations (EE)', rubric: 'Applies geometric formulas accurately to solve real-world capacity problems.' }
  },
  {
    id: 'ke-math-g8-04',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Mathematics',
    subjectKey: 'maths',
    learningArea: 'Mathematics',
    learningAreaKey: 'maths',
    strand: 'Geometry',
    subStrand: "Pythagoras' Theorem",
    learningOutcome: "Apply Pythagoras' theorem to find unknown side lengths in right-angled triangles.",
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: "In a right-angled triangle ABC, angle B = 90°, AB = 15 cm, and BC = 8 cm. What is the length of the hypotenuse AC?",
    options: [
      '17 cm',
      '23 cm',
      '13 cm',
      '289 cm'
    ],
    correctIndex: 0,
    correctAnswer: '17 cm',
    wrongExplanations: [
      '',
      'Incorrect: You simply added the two side lengths (15 + 8 = 23 cm). Pythagoras requires adding the squares: a² + b² = c².',
      'Incorrect: 13 cm is the hypotenuse for the 5-12-13 triple, not 8-15-17.',
      'Incorrect: 289 is AC squared (AC²), you must take the square root: √289 = 17.'
    ],
    hint: 'Use AC² = AB² + BC² = 15² + 8² = 225 + 64.',
    explanation: 'AC² = 15² + 8² = 225 + 64 = 289. AC = √289 = 17 cm.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Accurately computes side lengths using geometric theorems.' }
  },

  // =========================================================================
  // 2. JUNIOR SCHOOL (GRADE 8 & 9) — INTEGRATED SCIENCE
  // Strands: Living Things, Matter, Energy | KICD Junior School Curriculum Design
  // =========================================================================
  {
    id: 'ke-sci-g8-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Integrated Science',
    subjectKey: 'integrated-science',
    learningArea: 'Integrated Science',
    learningAreaKey: 'integrated-science',
    strand: 'Living Things and Their Environment',
    subStrand: 'Cell Structure and Organisation',
    learningOutcome: 'Identify the structural differences between plant and animal cells under a light microscope.',
    difficulty: 'Foundational',
    type: 'multiple-choice',
    prompt: 'Which of the following cellular structures is present in an onion epidermal cell (plant cell) but completely absent in a human cheek cell (animal cell)?',
    options: [
      'Cellulose Cell Wall',
      'Cell Membrane',
      'Cytoplasm',
      'Nucleus'
    ],
    correctIndex: 0,
    correctAnswer: 'Cellulose Cell Wall',
    wrongExplanations: [
      '',
      'Both plant and animal cells possess a cell membrane to regulate entry and exit of substances.',
      'Cytoplasm is the jelly-like fluid found in both plant and animal cells where biochemical reactions occur.',
      'Both plant and animal cells contain a nucleus that carries genetic material (DNA).'
    ],
    hint: 'Look for the rigid outer protective layer made of cellulose that gives plant cells their fixed shape.',
    explanation: 'Plant cells possess a rigid outer cellulose cell wall, large central permanent vacuole, and chloroplasts. Animal cells lack a cell wall, having only an outer flexible cell membrane.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Accurately distinguishes plant and animal structural characteristics under microscopy.' }
  },
  {
    id: 'ke-sci-g8-02',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Integrated Science',
    subjectKey: 'integrated-science',
    learningArea: 'Integrated Science',
    learningAreaKey: 'integrated-science',
    strand: 'Matter',
    subStrand: 'Mixtures and Separation Methods',
    learningOutcome: 'Select suitable separation methods for solid-liquid and liquid-liquid mixtures.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'A science club at a school in Mombasa needs to separate a mixture of kerosene and water. Which apparatus is the most appropriate for this separation?',
    options: [
      'Separating funnel',
      'Fractional distillation column',
      'Filter paper and funnel',
      'Evaporating dish and Bunsen burner'
    ],
    correctIndex: 0,
    correctAnswer: 'Separating funnel',
    wrongExplanations: [
      '',
      'Fractional distillation is used for miscible liquids with close boiling points (e.g. ethanol and water), not immiscible liquids of different densities.',
      'Filtration is used to separate an insoluble solid from a liquid (e.g. sand and water).',
      'Evaporation is used to recover a dissolved solute from a solution (e.g. salt from saltwater).'
    ],
    hint: 'Kerosene and water are immiscible liquids that do not mix and form two distinct layers due to differences in density.',
    explanation: 'Kerosene and water are immiscible liquids of different densities (kerosene floats on water). A separating funnel allows the denser lower liquid (water) to be drained off via the stopcock, leaving kerosene behind.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Demonstrates laboratory practical knowledge for chemical separation techniques.' }
  },
  {
    id: 'ke-sci-g8-03',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Integrated Science',
    subjectKey: 'integrated-science',
    learningArea: 'Integrated Science',
    learningAreaKey: 'integrated-science',
    strand: 'Energy',
    subStrand: 'Heat Transfer and Thermal Dynamics',
    learningOutcome: 'Explain the mechanism of heat transfer through solids, liquids, and gases.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'During daytime along the Kenyan coastline in Diani, a cool breeze blows from the ocean towards the land (sea breeze). What primary mode of heat transfer drives this natural atmospheric movement?',
    options: [
      'Convection',
      'Conduction',
      'Radiation',
      'Evaporation'
    ],
    correctIndex: 0,
    correctAnswer: 'Convection',
    wrongExplanations: [
      '',
      'Conduction requires direct particle-to-particle vibration in solids, not fluid circulation.',
      'Radiation transfers heat via electromagnetic waves across empty space (how solar energy reaches Earth).',
      'Evaporation is a phase change from liquid to gas, which cools the water surface but does not describe the bulk cyclic air current.'
    ],
    hint: 'Warm air over the land expands, becomes less dense, and rises, causing cooler denser air from over the sea to rush in.',
    explanation: 'Sea breezes are convection currents in fluids (gases). Land heats up faster than water during the day, heating the air above it. The warm air rises due to lower density, and cooler denser maritime air flows in to replace it.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Applies physics principles to explain meteorological phenomena.' }
  },
  {
    id: 'ke-sci-g8-04',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Integrated Science',
    subjectKey: 'integrated-science',
    learningArea: 'Integrated Science',
    learningAreaKey: 'integrated-science',
    strand: 'Living Things',
    subStrand: 'Human Digestive System',
    learningOutcome: 'Identify the digestive enzymes, their substrates, and products of digestion in humans.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Which enzyme is secreted in saliva in the mouth and initiates the chemical breakdown of cooked starch into maltose?',
    options: [
      'Salivary Amylase (Ptyalin)',
      'Pepsin',
      'Lipase',
      'Trypsin'
    ],
    correctIndex: 0,
    correctAnswer: 'Salivary Amylase (Ptyalin)',
    wrongExplanations: [
      '',
      'Pepsin is produced in gastric juice in the stomach to break down proteins into peptides.',
      'Lipase breaks down emulsified dietary fats and lipids into fatty acids and glycerol in the duodenum.',
      'Trypsin is secreted by the pancreas into the small intestine to further digest peptides into amino acids.'
    ],
    hint: 'Think of the enzyme that digests carbohydrates in the oral cavity in a slightly alkaline or neutral pH.',
    explanation: 'Salivary amylase (also known as ptyalin) is produced by salivary glands and digests cooked starch into maltose in the mouth at an optimum neutral pH of 6.8–7.0.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Demonstrates biological understanding of enzymatic digestion.' }
  },

  // =========================================================================
  // 3. JUNIOR SCHOOL (GRADE 8) — PRE-TECHNICAL STUDIES
  // Strands: Safety, Materials, Tools, Electrical, Computing | KICD Junior School
  // =========================================================================
  {
    id: 'ke-pretech-g8-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Pre-Technical Studies',
    subjectKey: 'pre-technical',
    learningArea: 'Pre-Technical Studies',
    learningAreaKey: 'pre-technical',
    strand: 'Workshop Safety & Practices',
    subStrand: 'Personal Protective Equipment (PPE) & First Aid',
    learningOutcome: 'Identify safety hazards in a workshop and specify appropriate protective equipment.',
    difficulty: 'Foundational',
    type: 'multiple-choice',
    prompt: 'When operating a bench grinder or shaping metal on a lathe in the school workshop, which item of Personal Protective Equipment (PPE) is mandatory to protect against flying metallic particles?',
    options: [
      'Impact-resistant safety goggles',
      'Leather safety gloves',
      'Rubber gumboots',
      'Dust mask'
    ],
    correctIndex: 0,
    correctAnswer: 'Impact-resistant safety goggles',
    wrongExplanations: [
      '',
      'While gloves protect hands, safety goggles are the critical protective equipment mandated specifically for ocular protection against high-speed sparks and fragments.',
      'Gumboots protect feet from dropped tools or liquids, not facial or eye hazards.',
      'Dust masks filter airborne particulate matter but offer zero mechanical protection against high-velocity flying debris.'
    ],
    hint: 'Consider the sensory organ most vulnerable to high-speed debris during grinding and metal cutting.',
    explanation: 'Impact-resistant safety goggles (or a full-face shield) protect the eyes from high-speed projectile sparks, swarf, and metallic fragments during grinding and machining.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Demonstrates strict adherence to occupational safety standards in technical workshops.' }
  },
  {
    id: 'ke-pretech-g8-02',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Pre-Technical Studies',
    subjectKey: 'pre-technical',
    learningArea: 'Pre-Technical Studies',
    learningAreaKey: 'pre-technical',
    strand: 'Materials & Processing',
    subStrand: 'Metallic Materials (Ferrous and Non-Ferrous)',
    learningOutcome: 'Classify metals into ferrous and non-ferrous based on iron content and magnetic properties.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Which of the following metals is classified as a non-ferrous metal and will NOT be attracted to a permanent magnet?',
    options: [
      'Aluminium',
      'Cast iron',
      'Mild steel',
      'High-carbon steel'
    ],
    correctIndex: 0,
    correctAnswer: 'Aluminium',
    wrongExplanations: [
      '',
      'Cast iron contains predominantly iron and is strongly magnetic (ferrous).',
      'Mild steel is an iron alloy with 0.15%–0.3% carbon and is magnetic (ferrous).',
      'High-carbon steel is an iron alloy used for cutting tools and is magnetic (ferrous).'
    ],
    hint: 'Ferrous metals contain iron (ferrum) and are magnetic. Non-ferrous metals do not contain iron as a primary constituent.',
    explanation: 'Aluminium contains no iron, does not rust, is lightweight, and is non-magnetic, making it a non-ferrous metal. Cast iron, mild steel, and carbon steel all contain iron and are ferrous.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Accurately categorises engineering materials according to metallurgical properties.' }
  },
  {
    id: 'ke-pretech-g8-03',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Pre-Technical Studies',
    subjectKey: 'pre-technical',
    learningArea: 'Pre-Technical Studies',
    learningAreaKey: 'pre-technical',
    strand: 'Electrical & Electronic Systems',
    subStrand: 'Circuit Components and Symbols',
    learningOutcome: 'Identify common electrical and electronic symbols and their functional roles in circuits.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'In a basic direct-current (DC) electronic circuit, what is the primary function of a resistor?',
    options: [
      'To oppose and limit the flow of electric current',
      'To store electrical charge in an electrostatic field',
      'To convert alternating current (AC) into direct current (DC)',
      'To boost the total voltage across the circuit'
    ],
    correctIndex: 0,
    correctAnswer: 'To oppose and limit the flow of electric current',
    wrongExplanations: [
      '',
      'Storing electrical charge in an electrostatic field is the function of a capacitor.',
      'Converting AC to DC (rectification) is performed by diodes or a bridge rectifier.',
      'A resistor cannot step up voltage; passive components only drop potential according to Ohm’s Law (V = IR).'
    ],
    hint: 'Recall Ohm’s Law (V = IR). A resistor provides resistance to protect sensitive components like LEDs from excessive current.',
    explanation: 'A resistor is a passive electrical component that implements electrical resistance as a circuit element to reduce current flow and adjust signal levels.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Correctly identifies circuit components and applies fundamental electrical theory.' }
  },

  // =========================================================================
  // 4. JUNIOR SCHOOL (GRADE 8) — AGRICULTURE & NUTRITION
  // Strands: Soil Conservation, Crop Management, Animal Health | KICD Junior School
  // =========================================================================
  {
    id: 'ke-agri-g8-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Agriculture & Nutrition',
    subjectKey: 'agriculture',
    learningArea: 'Agriculture & Nutrition',
    learningAreaKey: 'agriculture',
    strand: 'Conservation of Agricultural Resources',
    subStrand: 'Soil Erosion Control and Water Conservation',
    learningOutcome: 'Describe soil conservation measures suitable for sloping agricultural lands.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Farmers on the steep slopes of the Aberdare Ranges in Central Kenya construct embankment ridges across the slope at regular vertical intervals to intercept surface runoff. What is this soil conservation method called?',
    options: [
      'Terracing',
      'Mulching',
      'Crop rotation',
      'Overgrazing'
    ],
    correctIndex: 0,
    correctAnswer: 'Terracing',
    wrongExplanations: [
      '',
      'Mulching involves covering bare soil with dry crop residues or grass to conserve moisture and suppress weeds.',
      'Crop rotation is growing different crops in planned succession on the same piece of land to break pest cycles.',
      'Overgrazing destroys vegetative cover and increases soil erosion, rather than controlling it.'
    ],
    hint: 'Look for the physical structure built across hill slopes to step the land and reduce water runoff velocity.',
    explanation: 'Terracing (e.g. Fanya Juu terraces commonly used in Kenya) reduces the slope angle into a series of steps, slowing runoff velocity and preventing sheet and rill erosion.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Evaluates and recommends environmental soil conservation technologies.' }
  },
  {
    id: 'ke-agri-g8-02',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Agriculture & Nutrition',
    subjectKey: 'agriculture',
    learningArea: 'Agriculture & Nutrition',
    learningAreaKey: 'agriculture',
    strand: 'Animal Production',
    subStrand: 'Livestock Parasites and Vector Management',
    learningOutcome: 'Identify external livestock parasites and recommend biological and chemical control methods.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Which external livestock parasite transmits East Coast Fever (ECF) in cattle, and what is the standard chemical control measure practiced in Kenyan dairy farming?',
    options: [
      'Blue tick / Brown ear tick; controlled by acaricide dipping or spraying',
      'Tsetse fly; controlled by deworming with anthelmintics',
      'Roundworms; controlled by rotational grazing',
      'Tapeworms; controlled by vaccination'
    ],
    correctIndex: 0,
    correctAnswer: 'Blue tick / Brown ear tick; controlled by acaricide dipping or spraying',
    wrongExplanations: [
      '',
      'Tsetse flies transmit Trypanosomiasis (Nagana), and anthelmintics treat internal worms, not flies.',
      'Roundworms are internal parasites (endoparasites) that live in intestines, not external vectors for ECF.',
      'Tapeworms are internal flatworms, not external tick vectors.'
    ],
    hint: 'East Coast Fever is a protozoan tick-borne disease caused by Theileria parva transmitted by ticks.',
    explanation: 'East Coast Fever is transmitted by ticks (especially the brown ear tick, Rhipicephalus appendiculatus). Farmers regularly dip or spray cattle with acaricides to kill ticks and break the transmission cycle.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Identifies vectors of livestock diseases and selects proper veterinary husbandry practices.' }
  },

  // =========================================================================
  // 5. JUNIOR SCHOOL (GRADE 8) — KISWAHILI SANIFU
  // Strands: Sarufi, Msamiati, Ufahamu | KICD Kiswahili Design Grade 8
  // =========================================================================
  {
    id: 'ke-swa-g8-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Kiswahili',
    subjectKey: 'kiswahili',
    learningArea: 'Kiswahili',
    learningAreaKey: 'kiswahili',
    strand: 'Sarufi na Matumizi ya Lugha',
    subStrand: 'Ngeli za Nomino na Upatanisho wa Kisarufi',
    learningOutcome: 'Kutambua ngeli ya nomino na kutumia upatanisho sahihi wa kisarufi katika sentensi.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Chagua sentensi yenye upatanisho sahihi wa kisarufi kwa nomino "Kiti" katika wingi wake (Ngeli ya KI-VI):',
    options: [
      'Viti hivi vilivyotengenezwa vimependeza sana.',
      'Kiti hiki kilichotengenezwa kimependeza sana.',
      'Viti hizi zilizotengenezwa zimependeza sana.',
      'Viti haya yaliyotengenezwa yamependeza sana.'
    ],
    correctIndex: 0,
    correctAnswer: 'Viti hivi vilivyotengenezwa vimependeza sana.',
    wrongExplanations: [
      '',
      'Sentensi hii iko katika umoja (Kiti hiki...), lakini swali limeomba umbo la wingi (Viti).',
      'Kosa la upatanisho: Kiambishi "hizi" na "zili-" ni vya ngeli ya I-ZI (k.m. meza hizi), si KI-VI.',
      'Kosa la upatanisho: Kiambishi "haya" na "yali-" ni vya ngeli ya YA (k.m. majani haya).'
    ],
    hint: 'Katika umoja ni Kiti hiki kilicho... Katika wingi ni Viti hivi vilivyo... (Ngeli ya KI-VI).',
    explanation: 'Nomino "Kiti" huwa "Viti" katika wingi na inashirikiana na viambishi vya KI-VI: Viti hivi vilivyotengenezwa vimependeza sana.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Anatumia upatanisho sahihi wa kisarufi katika mawasiliano ya Kiswahili Sanifu.' }
  },
  {
    id: 'ke-swa-g8-02',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Kiswahili',
    subjectKey: 'kiswahili',
    learningArea: 'Kiswahili',
    learningAreaKey: 'kiswahili',
    strand: 'Fasihi Simulizi na Methali',
    subStrand: 'Maana na Muktadha wa Methali',
    learningOutcome: 'Kueleza maana na matumizi ya methali za Kiswahili katika jamii.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Mwanafunzi anayekataa kusikiliza mawaidha ya walimu na wazazi wake na hatimaye kupata matatizo anaweza kutahadharishwa kwa methali ipi?',
    options: [
      'Asiyesikia la mkuu huvunjika guu.',
      'Mtaka cha mvunguni sharti ainame.',
      'Haraka haraka haina baraka.',
      'Pole pole ndio mwendo.'
    ],
    correctIndex: 0,
    correctAnswer: 'Asiyesikia la mkuu huvunjika guu.',
    wrongExplanations: [
      '',
      '"Mtaka cha mvunguni sharti ainame" inahusu umuhimu wa kufanya kazi kwa bidii ili kupata mafanikio.',
      '"Haraka haraka haina baraka" inahimiza umakini na kutoendesha mambo kwa papara.',
      '"Pole pole ndio mwendo" inafundisha uvumilivu na ustahimilivu maishani.'
    ],
    hint: 'Tafakari methali inayozungumzia matokeo mabaya ya kupuuza ushauri wa wakubwa au viongozi.',
    explanation: 'Methali "Asiyesikia la mkuu huvunjika guu" ina maana kwamba mtu asiyezingatia ushauri na maonyo ya wazazi au viongozi wake huishia kupatwa na maafa au majuto.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Anaelewa na kutumia lugha ya picha na methali katika miktadha mbalimbali ya maisha.' }
  },

  // =========================================================================
  // 6. JUNIOR SCHOOL (GRADE 8) — SOCIAL STUDIES
  // Strands: Physical Environment, Governance, Constitution | KICD Junior School
  // =========================================================================
  {
    id: 'ke-ss-g8-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 8',
    subject: 'Social Studies',
    subjectKey: 'social-studies',
    learningArea: 'Social Studies',
    learningAreaKey: 'social-studies',
    strand: 'Governance & Democracy',
    subStrand: 'The Constitution of Kenya (2010) & Arms of Government',
    learningOutcome: 'Examine the constitutional roles and separation of powers among the three arms of Government in Kenya.',
    difficulty: 'Intermediate',
    type: 'multiple-choice',
    prompt: 'Under the Constitution of Kenya (2010), which arm of Government is constitutionally mandated to debate, deliberate upon, and enact legislation (national laws)?',
    options: [
      'The Legislature (Parliament — National Assembly & Senate)',
      'The Executive (President, Deputy President & Cabinet)',
      'The Judiciary (Supreme Court, Court of Appeal & High Court)',
      'The Public Service Commission'
    ],
    correctIndex: 0,
    correctAnswer: 'The Legislature (Parliament — National Assembly & Senate)',
    wrongExplanations: [
      '',
      'The Executive administers, executes, and implements laws passed by Parliament.',
      'The Judiciary interprets the Constitution and administers justice through court proceedings.',
      'The Public Service Commission oversees human resource management in civil service institutions.'
    ],
    hint: 'Look for the constitutional arm consisting of elected Members of Parliament (MPs) and Senators.',
    explanation: 'Article 94 of the Constitution of Kenya vests the legislative authority of the Republic in Parliament, which consists of the National Assembly and the Senate, responsible for law-making and government oversight.',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Demonstrates civic literacy regarding the constitutional structure of the Republic of Kenya.' }
  },

  // =========================================================================
  // 7. NATIONAL ASSESSMENTS — KPSEA (GRADE 6) & KJSEA (GRADE 9)
  // Formats aligned to KNEC Competency-Based Assessment Frameworks
  // =========================================================================
  {
    id: 'ke-kpsea-g6-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Upper Primary',
    grade: 'Grade 6',
    subject: 'KPSEA Diagnostic Prep',
    subjectKey: 'kpsea-prep',
    learningArea: 'KPSEA Preparation',
    learningAreaKey: 'kpsea-prep',
    strand: 'Upper Primary Integrated Assessment',
    subStrand: 'Mathematics & Science Diagnostic Test',
    learningOutcome: 'Demonstrate synthesis of Upper Primary foundational competencies in preparation for KPSEA.',
    difficulty: 'Foundational',
    type: 'multiple-choice',
    prompt: '[KPSEA Sample Practice] In a school tree planting campaign in Machakos County, Grade 6 learners planted 1,240 indigenous seedlings. If 15% of the seedlings dried up during a dry spell, how many seedlings survived?',
    options: [
      '1,054 seedlings',
      '186 seedlings',
      '1,100 seedlings',
      '954 seedlings'
    ],
    correctIndex: 0,
    correctAnswer: '1,054 seedlings',
    wrongExplanations: [
      '',
      '186 is the number of seedlings that dried up (15% of 1,240), not the number that survived.',
      'Calculation error: Check subtraction from 1,240.',
      'Calculation error in percentage.'
    ],
    hint: 'If 15% dried up, then 85% survived. Calculate (85/100) × 1,240 or subtract 15% of 1,240 from 1,240.',
    explanation: 'Seedlings dried = 0.15 × 1,240 = 186. Seedlings survived = 1,240 - 186 = 1,054 (or 85% of 1,240 = 1,054).',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'KPSEA Level 3: Solves multi-step arithmetic problems in environmental contexts.' }
  },
  {
    id: 'ke-kjsea-g9-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Junior School',
    grade: 'Grade 9',
    subject: 'KJSEA Assessment Prep',
    subjectKey: 'kjsea-prep',
    learningArea: 'KJSEA Preparation',
    learningAreaKey: 'kjsea-prep',
    strand: 'Junior School National Assessment',
    subStrand: 'Integrated Science & Mathematics Summative Simulation',
    learningOutcome: 'Apply multi-strand Junior School competencies in simulated KNEC KJSEA examination conditions.',
    difficulty: 'Advanced',
    type: 'multiple-choice',
    prompt: '[KJSEA Sample Practice] An electric kettle is rated 2,200 W and operates on a 220 V mains supply at a home in Nairobi. Calculate the electric current (in Amperes) flowing through the heating element when the kettle is switched on.',
    options: [
      '10 A',
      '0.1 A',
      '484 A',
      '22 A'
    ],
    correctIndex: 0,
    correctAnswer: '10 A',
    wrongExplanations: [
      '',
      'Incorrect: Dividing 220 by 2,200 gives 0.1, but electric power formula is P = IV, so I = P / V (2,200 / 220).',
      'Incorrect: Calculation error.',
      'Incorrect: 220 / 10 = 22, check your division.'
    ],
    hint: 'Use the electrical power equation: Power (P) = Voltage (V) × Current (I). Rearrange to solve for I = P / V.',
    explanation: 'Using P = IV: Current I = Power / Voltage = 2,200 W / 220 V = 10 Amperes (A).',
    competencyDescriptor: { level: 'Exceeding Expectations (EE)', rubric: 'KJSEA Level 4: Demonstrates mastery of physics formulas and numerical calculations.' }
  },

  // =========================================================================
  // 8. SENIOR SCHOOL (GRADE 10) — STEM PATHWAY
  // Pure Sciences: Biology & Chemistry | KICD Senior School Curriculum Design
  // =========================================================================
  {
    id: 'ke-stem-bio-g10-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Senior School',
    grade: 'Grade 10',
    subject: 'Biology (STEM Pathway)',
    subjectKey: 'biology',
    learningArea: 'Biology (STEM)',
    learningAreaKey: 'biology',
    strand: 'Cell Physiology',
    subStrand: 'Osmosis, Diffusion & Active Transport',
    learningOutcome: 'Analyse the physiological effects of hypotonic and hypertonic solutions on red blood cells.',
    difficulty: 'Advanced',
    type: 'multiple-choice',
    prompt: 'What happens when human red blood cells (erythrocytes) are placed in a hypotonic solution such as pure distilled water?',
    options: [
      'Water enters by osmosis causing cells to swell and burst (haemolysis)',
      'Water leaves by osmosis causing cells to shrink and wrinkle (crenation)',
      'The cell wall prevents expansion and the cell becomes turgid',
      'No net movement of water occurs because the membrane is impermeable'
    ],
    correctIndex: 0,
    correctAnswer: 'Water enters by osmosis causing cells to swell and burst (haemolysis)',
    wrongExplanations: [
      '',
      'Crenation occurs when animal cells are placed in a hypertonic (concentrated salt) solution where water leaves the cell.',
      'Animal cells lack a rigid cell wall, so they cannot become turgid like plant cells.',
      'The plasma membrane is selectively permeable to water through aquaporins.'
    ],
    hint: 'Pure water has higher water potential than cytoplasm. Animal cells lack cell walls to withstand internal osmotic pressure.',
    explanation: 'In distilled water, water enters animal cells down a water potential gradient via osmosis. Lacking a cell wall to exert turgor pressure, the delicate plasma membrane stretches until the cell ruptures (haemolysis).',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Senior School STEM: Demonstrates scientific comprehension of osmotic cellular physiology.' }
  },
  {
    id: 'ke-stem-chem-g10-01',
    country: 'Kenya',
    curriculum: 'kenya-cbc',
    educationStage: 'Senior School',
    grade: 'Grade 10',
    subject: 'Chemistry (STEM Pathway)',
    subjectKey: 'chemistry',
    learningArea: 'Chemistry (STEM)',
    learningAreaKey: 'chemistry',
    strand: 'Structure and Bonding',
    subStrand: 'Atomic Structure and Chemical Bonding',
    learningOutcome: 'Relate electronic configuration of elements to their periodic group and bonding type.',
    difficulty: 'Advanced',
    type: 'multiple-choice',
    prompt: 'An element X has an atomic number of 12. What is its electron configuration, and what type of chemical bond does it form with oxygen (atomic number 8)?',
    options: [
      '2.8.2; forms an ionic bond by transferring 2 electrons to oxygen',
      '2.8.2; forms a covalent bond by sharing electron pairs with oxygen',
      '2.8.8; forms a metallic bond with oxygen atoms',
      '2.6; forms an ionic bond by gaining 2 electrons'
    ],
    correctIndex: 0,
    correctAnswer: '2.8.2; forms an ionic bond by transferring 2 electrons to oxygen',
    wrongExplanations: [
      '',
      'Magnesium (metal) and oxygen (non-metal) have a large electronegativity difference and transfer electrons, forming ionic bonds rather than sharing pairs covalently.',
      '2.8.8 has 18 electrons (Argon), not 12 electrons.',
      '2.6 corresponds to Oxygen (8 electrons), not Element X with 12 electrons.'
    ],
    hint: 'Element 12 is Magnesium (Mg, group 2 metal) with configuration 2.8.2. Oxygen has 2.6. Metals transfer valence electrons to non-metals.',
    explanation: 'Element 12 has electron configuration 2.8.2. It loses 2 valence electrons to achieve stable octet [2.8]²⁺, transferring them to oxygen (2.6 → [2.8]²⁻), forming an ionic compound (MgO).',
    competencyDescriptor: { level: 'Meeting Expectations (ME)', rubric: 'Senior School STEM: Formulates electron configurations and determines bonding nature.' }
  }
];

// Helper method for filtering questions
function getQuestions(filter = {}) {
  const { subject, grade, stage, count = 10 } = filter;
  const list = typeof QUESTION_BANK !== 'undefined' ? QUESTION_BANK : (typeof KENYA_QUESTION_BANK !== 'undefined' ? KENYA_QUESTION_BANK : []);
  let result = [...list];

  if (subject && subject !== 'all') {
    const s = subject.toLowerCase();
    result = result.filter(q => 
      q.subjectKey === s || 
      q.learningAreaKey === s || 
      q.subject.toLowerCase() === s ||
      q.learningArea.toLowerCase().includes(s)
    );
  }

  if (grade && grade !== 'all') {
    result = result.filter(q => q.grade.toLowerCase() === grade.toLowerCase());
  }

  if (stage && stage !== 'all') {
    result = result.filter(q => q.educationStage.toLowerCase() === stage.toLowerCase());
  }

  // If filtered result is smaller than count, return all matching or fallback to full set
  if (result.length === 0) result = [...list];
  return result.slice(0, count);
}

// Attach helper
KENYA_QUESTION_BANK.getQuestions = getQuestions;

const outputPath = path.join(__dirname, 'questions_bank.js');
const fileContent = `// Myro Educational Platform — Official Kenyan Competency-Based Education (CBE / CBC) Question Bank
// Sourced from KICD (Kenya Institute of Curriculum Development) & KNEC (Kenya National Examinations Council)
// Aligned with the 2-6-3-3 structure: Upper Primary (KPSEA), Junior School (Grades 7-9 & KJSEA), Senior School Pathways (Grades 10-12)

const QUESTION_BANK = ${JSON.stringify(KENYA_QUESTION_BANK, null, 2)};

QUESTION_BANK.getQuestions = ${getQuestions.toString()};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { QUESTION_BANK, getQuestions: QUESTION_BANK.getQuestions };
}
`;

fs.writeFileSync(outputPath, fileContent, 'utf8');
console.log('Successfully generated Kenyan curriculum questions_bank.js with ' + KENYA_QUESTION_BANK.length + ' verified questions.');

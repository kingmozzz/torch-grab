// =============================================================================
// MYRO EDUCATIONAL PLATFORM — AUTHORITATIVE KENYAN CBC / CBE CURRICULUM SPEC
// Curriculum: Competency-Based Education (CBE / CBC) — 2-6-3-3 System
// Stages: Pre-Primary (PP1-PP2), Lower Primary (Grades 1-3), Upper Primary (Grades 4-6),
//         Junior School (Grades 7-9), Senior School (Grades 10-12) & National Assessments (KPSEA / KJSEA)
// Regulated by: Kenya Institute of Curriculum Development (KICD) & KNEC
// =============================================================================

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CurriculumData = factory();
    if (typeof window !== 'undefined') {
      window.KENYAN_CURRICULUM = root.CurriculumData;
    }
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // 1. OFFICIAL CURRICULUM SPECIFICATION & PERFORMANCE BANDS
  const CURRICULUM_SPEC = {
    system: "2-6-3-3 Competency-Based Education (CBE / CBC)",
    country: "Kenya",
    governingBodies: [
      "KICD (Kenya Institute of Curriculum Development)",
      "KNEC (Kenya National Examinations Council)"
    ],
    defaultGrade: "Grade 8",
    defaultStage: "Junior School",
    assessmentFramework: {
      formative: "School-Based Assessments (SBA) — 60% cumulative weight across Grades 7, 8 & 9",
      summative: "Kenya Junior School Education Assessment (KJSEA) — 40% national candidate exam administered by KNEC at end of Grade 9",
      primarySummative: "Kenya Primary School Education Assessment (KPSEA) administered at end of Grade 6",
      performanceLevels: [
        { code: "EE", name: "Exceeding Expectations", range: "80% – 100%", description: "Learner demonstrates exceptional mastery, critical thinking, and independently applies competencies in unfamiliar situations." },
        { code: "ME", name: "Meeting Expectations", range: "65% – 79%", description: "Learner accurately and consistently demonstrates the expected learning outcomes with minimal assistance." },
        { code: "AE", name: "Approaching Expectations", range: "50% – 64%", description: "Learner demonstrates basic understanding but requires intermittent support and structured scaffolding." },
        { code: "BE", name: "Below Expectations", range: "0% – 49%", description: "Learner demonstrates difficulty grasping fundamental concepts and requires targeted remediation." }
      ]
    }
  };

  // 2. EDUCATION STAGES & GRADE DEFINITIONS (Authoritative Supported: Kenyan CBC Grades 1–12)
  const SUPPORTED_TEACHER_GRADES = [
    'Grade 1',
    'Grade 2',
    'Grade 3',
    'Grade 4',
    'Grade 5',
    'Grade 6',
    'Grade 7',
    'Grade 8',
    'Grade 9',
    'Grade 10',
    'Grade 11',
    'Grade 12'
  ];

  function isTeacherGradeSupported(grade) {
    if (!grade) return false;
    const norm = normalizeGrade(grade);
    return SUPPORTED_TEACHER_GRADES.includes(norm);
  }

  const EDUCATION_STAGES = {
    'pre-primary': {
      id: 'pre-primary',
      name: 'Pre-Primary Education',
      grades: ['PP1', 'PP2'],
      description: 'Activity-based foundational literacy, numeracy, environmental, and creative exploration.'
    },
    'lower-primary': {
      id: 'lower-primary',
      name: 'Lower Primary',
      grades: ['Grade 1', 'Grade 2', 'Grade 3'],
      description: 'Foundational literacy, numeracy, comprehension, and practical creative activities.'
    },
    'upper-primary': {
      id: 'upper-primary',
      name: 'Upper Primary',
      grades: ['Grade 4', 'Grade 5', 'Grade 6'],
      nationalAssessment: 'KPSEA',
      description: 'Core literacy, science and technology, social studies, agriculture, and KPSEA diagnostic readiness.'
    },
    'junior-school': {
      id: 'junior-school',
      name: 'Junior School',
      grades: ['Grade 7', 'Grade 8', 'Grade 9'],
      nationalAssessment: 'KJSEA',
      description: 'Broad-based exploration across STEM, humanities, languages, and pre-technical studies.'
    },
    'senior-school': {
      id: 'senior-school',
      name: 'Senior School',
      grades: ['Grade 10', 'Grade 11', 'Grade 12'],
      pathways: ['STEM', 'Social Sciences', 'Arts & Sports Science'],
      description: 'Specialised learning pathways preparing learners for university, TVET, or direct careers.'
    }
  };

  // 3. MASTER LEARNING AREAS DATABASE ACROSS ALL EDUCATION LEVELS
  // Structured as: Level -> Grade -> Subject -> Strands -> Sub-strands -> Outcomes & Lessons
  const LEARNING_AREAS_DB = [
    // -------------------------------------------------------------------------
    // A. PRE-PRIMARY (PP1 & PP2)
    // -------------------------------------------------------------------------
    {
      id: "pp-language",
      code: "PP-LAN",
      name: "Language Activities",
      stage: "pre-primary",
      grades: ["PP1", "PP2"],
      category: "languages",
      icon: "languages",
      spec: "KICD Pre-Primary Curriculum Design",
      strands: [
        {
          id: "pp-lan-listening",
          title: "Strand 1: Listening and Speaking",
          subStrands: [
            { name: "Active Listening to Simple Stories", outcome: "Listen attentively to short oral narratives and respond with simple words." },
            { name: "Naming Familiar Objects and People", outcome: "Name common household and classroom objects accurately in English and Kiswahili." }
          ]
        },
        {
          id: "pp-lan-pre-reading",
          title: "Strand 2: Pre-Reading and Phonics",
          subStrands: [
            { name: "Letter Sound Association", outcome: "Recognise initial letter sounds of common words (e.g., /s/, /a/, /t/, /p/)." },
            { name: "Left-to-Right Orientation", outcome: "Demonstrate directional eye movement when tracking simple picture books." }
          ]
        }
      ],
      lessonNotes: "Activity-based early literacy focusing on oral storytelling, picture rhymes, and phonological awareness.",
      workedExamples: [
        { problem: "What sound does the word 'Sun' start with?", solution: "The word 'Sun' starts with the /s/ sound." }
      ]
    },
    {
      id: "pp-math",
      code: "PP-MAT",
      name: "Mathematical Activities",
      stage: "pre-primary",
      grades: ["PP1", "PP2"],
      category: "stem",
      icon: "calculator",
      spec: "KICD Pre-Primary Curriculum Design",
      strands: [
        {
          id: "pp-mat-sorting",
          title: "Strand 1: Classification & Sorting",
          subStrands: [
            { name: "Sorting by Colour and Size", outcome: "Group bottle tops and beads by primary colours and size." },
            { name: "Pairing and Matching", outcome: "Match identical objects and pictures." }
          ]
        },
        {
          id: "pp-mat-numbers",
          title: "Strand 2: Number Concepts (1-20)",
          subStrands: [
            { name: "Counting Concrete Objects", outcome: "Count concrete objects up to 10 accurately." },
            { name: "Number Symbol Recognition", outcome: "Identify written numerals 1 to 10." }
          ]
        }
      ],
      lessonNotes: "Concrete hands-on counting with locally available counters such as beads, bottle tops, and small stones.",
      workedExamples: [
        { problem: "Count 3 bottle tops on the table.", solution: "Touch each top one by one: 1, 2, 3." }
      ]
    },
    {
      id: "pp-env",
      code: "PP-ENV",
      name: "Environmental Activities",
      stage: "pre-primary",
      grades: ["PP1", "PP2"],
      category: "practical",
      icon: "sprout",
      spec: "KICD Pre-Primary Curriculum Design",
      strands: [
        {
          id: "pp-env-self",
          title: "Strand 1: Myself and Family",
          subStrands: [
            { name: "Personal Hygiene & Handwashing", outcome: "Demonstrate proper handwashing steps with clean water and soap." },
            { name: "Identifying Family Members", outcome: "Name immediate family members and their roles at home." }
          ]
        },
        {
          id: "pp-env-weather",
          title: "Strand 2: Our Weather and Surroundings",
          subStrands: [
            { name: "Observing Sunny and Rainy Days", outcome: "Identify sunny, rainy, windy, and cloudy weather conditions." }
          ]
        }
      ]
    },
    {
      id: "pp-creative",
      code: "PP-CRE",
      name: "Creative Activities",
      stage: "pre-primary",
      grades: ["PP1", "PP2"],
      category: "arts",
      icon: "palette",
      spec: "KICD Pre-Primary Curriculum Design",
      strands: [
        {
          id: "pp-cre-drawing",
          title: "Strand 1: Colouring and Modelling",
          subStrands: [
            { name: "Scribbling, Colouring & Dough Play", outcome: "Use crayons to colour within simple shapes and mould clay dough." }
          ]
        },
        {
          id: "pp-cre-music",
          title: "Strand 2: Music, Rhythm and Movement",
          subStrands: [
            { name: "Action Songs and Rhythmic Clapping", outcome: "Sing simple traditional nursery rhymes and clap to rhythm." }
          ]
        }
      ]
    },
    {
      id: "pp-religious",
      code: "PP-REL",
      name: "Religious Education Activities",
      stage: "pre-primary",
      grades: ["PP1", "PP2"],
      category: "humanities",
      icon: "heart",
      spec: "KICD Pre-Primary Religious Studies (CRE/IRE/HRE)",
      strands: [
        {
          id: "pp-rel-creation",
          title: "Strand 1: Creation and Gratitude",
          subStrands: [
            { name: "God/Allah the Creator", outcome: "Express appreciation for plants, animals, and life." },
            { name: "Kindness and Sharing", outcome: "Demonstrate sharing play materials with peers." }
          ]
        }
      ]
    },

    // -------------------------------------------------------------------------
    // B1. GRADE 1 — LOWER PRIMARY (KICD RATIONALISED: DISCOVER & EXPLORE)
    // -------------------------------------------------------------------------
    {
      id: "g1-maths",
      code: "G1-MAT",
      name: "Mathematical Activities",
      stage: "lower-primary",
      grades: ["Grade 1"],
      category: "stem",
      icon: "calculator",
      spec: "KICD Rationalised Lower Primary — Grade 1 Mathematical Activities",
      strands: [
        {
          id: "g1-mat-counting",
          title: "Adventure 1: Counting & Numbers 1–20",
          subStrands: [
            { name: "Counting Objects from 1 to 10", outcome: "Count real objects accurately from 1 to 10 and match quantities to numerals." },
            { name: "Recognising Numbers 11 to 20", outcome: "Identify, read, and sequence numbers from 11 to 20." }
          ]
        },
        {
          id: "g1-mat-ops",
          title: "Adventure 2: Putting Together & Taking Away",
          subStrands: [
            { name: "Simple Addition Within 10", outcome: "Add two small groups of objects to find totals up to 10." },
            { name: "Simple Subtraction Within 10", outcome: "Take away objects from a group of up to 10 and count how many remain." }
          ]
        },
        {
          id: "g1-mat-shapes",
          title: "Adventure 3: Shapes, Colours & Sorting",
          subStrands: [
            { name: "Recognising Circles, Squares & Triangles", outcome: "Identify basic 2D shapes in everyday classroom and home objects." },
            { name: "Sorting & Comparing Big and Small", outcome: "Sort objects by size, colour, and simple repeating patterns." }
          ]
        },
        {
          id: "g1-mat-measurement",
          title: "Adventure 4: Measurement, Coins & Time of Day",
          subStrands: [
            { name: "Measuring Length & Comparing Heavy or Light", outcome: "Compare length (longer/shorter) and mass (heavier/lighter) of everyday objects." },
            { name: "Kenyan Coins (1/=, 5/=, 10/=) & Times of Day", outcome: "Recognise Kenyan 1/=, 5/= and 10/= coins and identify morning, afternoon, and night." }
          ]
        }
      ],
      lessonNotes: "Playful visual counting, simple addition and subtraction within 10, and recognising shapes around us.",
      workedExamples: [
        { problem: "Mia has 3 apples and finds 2 more apples. How many apples does Mia have now?", solution: "Count on from 3: 4, 5. Mia has 5 apples!" }
      ]
    },
    {
      id: "g1-english",
      code: "G1-ENG",
      name: "English Language Activities",
      stage: "lower-primary",
      grades: ["Grade 1"],
      category: "languages",
      icon: "languages",
      spec: "KICD Rationalised Lower Primary — Grade 1 English Language Activities",
      strands: [
        {
          id: "g1-eng-phonics",
          title: "Adventure 1: Letters, Sounds & Everyday Words",
          subStrands: [
            { name: "Letter Sounds & Beginning Phonics", outcome: "Match initial letter sounds to everyday objects and picture words." },
            { name: "Naming Words & Plurals (-s)", outcome: "Name familiar objects and form simple plurals such as book -> books." },
            { name: "Opposites & Sight Words", outcome: "Recognise simple opposites such as big/small and hot/cold." }
          ]
        },
        {
          id: "g1-eng-stories",
          title: "Adventure 2: Short Stories & Simple Sentences",
          subStrands: [
            { name: "Reading Short Picture Stories", outcome: "Read a short illustrated story and answer simple who, what, and colour questions." },
            { name: "Capital Letters, a/an & Action Words", outcome: "Start sentences with a capital letter and use a or an accurately." }
          ]
        }
      ],
      lessonNotes: "Early reading adventures with letter sounds, everyday vocabulary, picture stories, and simple sentences.",
      workedExamples: [
        { problem: "Which word finishes this sentence: 'Halima ate ___ orange.' (a / an)", solution: "Use 'an' before vowel sounds like 'orange': Halima ate an orange." }
      ]
    },
    {
      id: "g1-kiswahili",
      code: "G1-KIS",
      name: "Kiswahili Language Activities",
      stage: "lower-primary",
      grades: ["Grade 1"],
      category: "languages",
      icon: "book-open",
      spec: "KICD Rationalised Lower Primary — Grade 1 Kiswahili",
      strands: [
        {
          id: "g1-kis-maamkizi",
          title: "Sura 1: Maamkizi na Kusikiliza",
          subStrands: [
            { name: "Maamkizi: Hujambo na Sijambo", outcome: "Kutumia maamkizi ya heshima kama Hujambo, Sijambo na Habari za asubuhi." },
            { name: "Kuhesabu Nambari 1–20", outcome: "Kuhesabu na kutaja nambari moja hadi ishirini kwa Kiswahili." }
          ]
        },
        {
          id: "g1-kis-maneno",
          title: "Sura 2: Silabi, Maneno na Wanyama",
          subStrands: [
            { name: "Silabi na Maneno Rahisi (ba, be, bi, bo, bu)", outcome: "Kuunganisha silabi ili kuunda maneno rahisi ya Kiswahili." },
            { name: "Wanyama wa Nyumbani na Umoja/Wingi", outcome: "Kutambua wanyama wa kufugwa nyumbani na wingi rahisi (mti -> miti)." }
          ]
        }
      ],
      lessonNotes: "Kujifunza maamkizi, silabi, nambari 1–20 na majina ya wanyama wa nyumbani kwa njia ya michezo."
    },
    {
      id: "g1-env",
      code: "G1-ENV",
      name: "Environmental Activities",
      stage: "lower-primary",
      grades: ["Grade 1"],
      category: "practical",
      icon: "sprout",
      spec: "KICD Rationalised Lower Primary — Grade 1 Environmental Activities",
      strands: [
        {
          id: "g1-env-nature",
          title: "Discovery 1: Plants & Animals Around Us",
          subStrands: [
            { name: "Parts of a Plant (Root, Stem, Leaf)", outcome: "Identify roots, stem, leaves, and flowers on familiar plants." },
            { name: "Domestic Animals & What They Give Us", outcome: "Match familiar farm animals like cows, hens, and bees to milk, eggs, and honey." }
          ]
        },
        {
          id: "g1-env-hygiene",
          title: "Discovery 2: Weather, Hygiene & Home Safety",
          subStrands: [
            { name: "Weather & Clothes We Wear", outcome: "Match sunny, rainy, and cold weather to appropriate clothing." },
            { name: "Clean Hands & Staying Safe at Home", outcome: "Explain handwashing with soap and identify sharp objects to avoid." }
          ]
        }
      ],
      lessonNotes: "Hands-on discovery of plants, animals, weather, personal hygiene, and safety at home."
    },
    {
      id: "g1-creative",
      code: "G1-CRE",
      name: "Creative Activities",
      stage: "lower-primary",
      grades: ["Grade 1"],
      category: "arts",
      icon: "palette",
      spec: "KICD Rationalised Lower Primary — Grade 1 Creative Activities",
      strands: [
        {
          id: "g1-cre-art",
          title: "Studio 1: Colours, Shapes & Rhythm",
          subStrands: [
            { name: "Primary Colours (Red, Blue & Yellow)", outcome: "Identify red, blue, and yellow as the three primary colours." },
            { name: "Simple Pattern Making", outcome: "Create and continue colourful repeating shape patterns." },
            { name: "Action Songs & Clapping Rhythm", outcome: "Follow steady beats and rhythmic clapping in simple songs." }
          ]
        }
      ],
      lessonNotes: "Exploring colours, simple shapes, pattern drawing, and rhythmic singing games."
    },
    {
      id: "g1-religious",
      code: "G1-REL",
      name: "Religious Education (CRE / IRE / HRE)",
      stage: "lower-primary",
      grades: ["Grade 1"],
      category: "humanities",
      icon: "heart",
      spec: "KICD Rationalised Lower Primary — Grade 1 Religious Education",
      strands: [
        {
          id: "g1-rel-care",
          title: "Values 1: Creation, Kindness & Respect",
          subStrands: [
            { name: "Being Thankful for Creation", outcome: "Appreciate plants, animals, family, and nature with gratitude." },
            { name: "Kindness, Sharing & Respect at Home", outcome: "Demonstrate sharing, obedience, and helping parents and elders." }
          ]
        }
      ],
      lessonNotes: "Building foundational values of gratitude, kindness, sharing, and respect."
    },

    // -------------------------------------------------------------------------
    // B2. GRADE 2 — LOWER PRIMARY (KICD RATIONALISED: EXPLORE & BUILD)
    // -------------------------------------------------------------------------
    {
      id: "g2-maths",
      code: "G2-MAT",
      name: "Mathematical Activities",
      stage: "lower-primary",
      grades: ["Grade 2"],
      category: "stem",
      icon: "calculator",
      spec: "KICD Rationalised Lower Primary — Grade 2 Mathematical Activities",
      strands: [
        {
          id: "g2-mat-numbers",
          title: "Adventure 1: Numbers & Place Value to 100",
          subStrands: [
            { name: "Tens and Ones up to 100", outcome: "Break 2-digit numbers up to 100 into tens and ones." },
            { name: "Number Patterns & Skip Counting (2s, 5s, 10s)", outcome: "Find missing numbers in skip-counting patterns of 2, 5, and 10." }
          ]
        },
        {
          id: "g2-mat-ops",
          title: "Adventure 2: Addition & Subtraction Puzzles",
          subStrands: [
            { name: "Adding Two-Digit Numbers Within 100", outcome: "Add 2-digit numbers accurately in everyday shopping and counting stories." },
            { name: "Subtracting Within 100", outcome: "Subtract numbers up to 100 and check answers by counting up." }
          ]
        },
        {
          id: "g2-mat-measure",
          title: "Adventure 3: Kenyan Coins, Length & Time",
          subStrands: [
            { name: "Kenyan Coins (KES 1, 5, 10 & 20)", outcome: "Identify Kenyan coins and add coin values to buy simple items." },
            { name: "Telling Time: O'Clock & Half Past", outcome: "Read whole hours and half hours on an analogue clock." }
          ]
        }
      ],
      lessonNotes: "Place value with tens and ones, 2-digit addition and subtraction, number patterns, coins, and telling time."
    },
    {
      id: "g2-english",
      code: "G2-ENG",
      name: "English Language Activities",
      stage: "lower-primary",
      grades: ["Grade 2"],
      category: "languages",
      icon: "languages",
      spec: "KICD Rationalised Lower Primary — Grade 2 English Language Activities",
      strands: [
        {
          id: "g2-eng-grammar",
          title: "Adventure 1: Word Building & Grammar",
          subStrands: [
            { name: "Prepositions of Place (in, on, under, beside)", outcome: "Use position words accurately to describe where objects are." },
            { name: "Past & Present Action Words (-ed / -ing)", outcome: "Use simple past tense verbs like walked and played accurately." },
            { name: "Building Complete Sentences", outcome: "Arrange words in order with capital letters and full stops." }
          ]
        },
        {
          id: "g2-eng-reading",
          title: "Adventure 2: Reading Short Stories",
          subStrands: [
            { name: "Short Story Reading & Why Questions", outcome: "Read short everyday Kenyan stories and answer why and how questions." },
            { name: "Describing Words & Vocabulary Matching", outcome: "Match describing adjectives to pictures and familiar nouns." }
          ]
        }
      ],
      lessonNotes: "Strengthening reading comprehension, simple tenses, position words, and sentence building."
    },
    {
      id: "g2-kiswahili",
      code: "G2-KIS",
      name: "Kiswahili Language Activities",
      stage: "lower-primary",
      grades: ["Grade 2"],
      category: "languages",
      icon: "book-open",
      spec: "KICD Rationalised Lower Primary — Grade 2 Kiswahili",
      strands: [
        {
          id: "g2-kis-siku",
          title: "Sura 1: Maamkizi ya Heshima na Siku za Wiki",
          subStrands: [
            { name: "Shikamoo na Marahaba", outcome: "Kutumia na kujibu maamkizi ya heshima kwa wazazi na wazee." },
            { name: "Kupanga Siku za Wiki", outcome: "Kutaja na kupanga siku saba za juma kwa mpangilio sahihi." }
          ]
        },
        {
          id: "g2-kis-hadithi",
          title: "Sura 2: Umoja, Wingi na Hadithi Fupi",
          subStrands: [
            { name: "Umoja na Wingi wa Vitu Darasani", outcome: "Kubadilisha nomino rahisi kutoka umoja hadi wingi (kitabu -> vitabu)." },
            { name: "Kusoma Hadithi Fupi na Kujibu Maswali", outcome: "Kusoma kifungu kifupi na kujibu maswali ya ufahamu." }
          ]
        }
      ],
      lessonNotes: "Maamkizi ya heshima, siku za wiki, umoja na wingi, na ufahamu wa hadithi fupi."
    },
    {
      id: "g2-env",
      code: "G2-ENV",
      name: "Environmental Activities",
      stage: "lower-primary",
      grades: ["Grade 2"],
      category: "practical",
      icon: "sprout",
      spec: "KICD Rationalised Lower Primary — Grade 2 Environmental Activities",
      strands: [
        {
          id: "g2-env-water-soil",
          title: "Discovery 1: Safe Water & Soil Types",
          subStrands: [
            { name: "Making Water Safe to Drink", outcome: "Explain how boiling and covering water keeps drinking water germ-free." },
            { name: "Types of Soil: Clay, Loam & Sand", outcome: "Match clay, loam, and sandy soils to modelling, farming, and building." }
          ]
        },
        {
          id: "g2-env-care",
          title: "Discovery 2: Caring for Living Things",
          subStrands: [
            { name: "Caring for Plants & School Gardens", outcome: "Describe how watering, sunlight, and weeding help young crops grow." },
            { name: "Sorting Waste & Clean Compounds", outcome: "Separate organic compost waste from plastics and paper litter." }
          ]
        }
      ],
      lessonNotes: "Discovering safe drinking water, Kenyan soil types, caring for plants, and waste sorting."
    },
    {
      id: "g2-creative",
      code: "G2-CRE",
      name: "Creative Activities",
      stage: "lower-primary",
      grades: ["Grade 2"],
      category: "arts",
      icon: "palette",
      spec: "KICD Rationalised Lower Primary — Grade 2 Creative Activities",
      strands: [
        {
          id: "g2-cre-crafts",
          title: "Studio 1: Colours, Folding & Singing Games",
          subStrands: [
            { name: "Colours of the Kenyan Flag", outcome: "Identify black, red, green, and white on Kenya's national flag." },
            { name: "Paper Folding & Pattern Crafts", outcome: "Fold simple geometric paper shapes and repeating colour borders." },
            { name: "Cooperative Singing Games", outcome: "Participate in rhythmic movement and playground songs." }
          ]
        }
      ],
      lessonNotes: "Creative expression through national colours, paper folding crafts, and singing games."
    },
    {
      id: "g2-religious",
      code: "G2-REL",
      name: "Religious Education (CRE / IRE / HRE)",
      stage: "lower-primary",
      grades: ["Grade 2"],
      category: "humanities",
      icon: "heart",
      spec: "KICD Rationalised Lower Primary — Grade 2 Religious Education",
      strands: [
        {
          id: "g2-rel-honesty",
          title: "Values 1: Honesty & Helping Others",
          subStrands: [
            { name: "Telling the Truth Always", outcome: "Explain why honesty builds trust at home and in school." },
            { name: "Gratitude & Helping Friends", outcome: "Practice saying thank you and helping classmates kindly." }
          ]
        }
      ],
      lessonNotes: "Practising honesty, gratitude, and caring teamwork in everyday life."
    },

    // -------------------------------------------------------------------------
    // B3. GRADE 3 — LOWER PRIMARY (KICD RATIONALISED: PLAY & DISCOVER)
    // -------------------------------------------------------------------------
    {
      id: "g3-maths",
      code: "G3-MAT",
      name: "Mathematical Activities",
      stage: "lower-primary",
      grades: ["Grade 3"],
      category: "stem",
      icon: "calculator",
      spec: "KICD Rationalised Lower Primary — Grade 3 Mathematical Activities",
      strands: [
        {
          id: "g3-mat-place",
          title: "Adventure 1: Place Value to 1,000 & Patterns",
          subStrands: [
            { name: "Hundreds, Tens & Ones to 1,000", outcome: "Identify place value of digits in 3-digit numbers up to 1,000." },
            { name: "Number Puzzles & Growing Patterns", outcome: "Identify rules and fill missing terms in arithmetic sequences." }
          ]
        },
        {
          id: "g3-mat-multdiv",
          title: "Adventure 2: Multiplication & Equal Sharing",
          subStrands: [
            { name: "Multiplication as Equal Groups (2x to 10x)", outcome: "Use repeated addition and equal groups to solve multiplication facts." },
            { name: "Division as Equal Sharing", outcome: "Share objects equally into groups to solve simple division problems." }
          ]
        },
        {
          id: "g3-mat-frac-money",
          title: "Adventure 3: Fractions & Kenyan Money",
          subStrands: [
            { name: "Understanding Halves, Quarters & Eighths", outcome: "Identify visual halves (1/2) and quarters (1/4) of shapes and groups." },
            { name: "Kenyan Notes, Shopping & Change", outcome: "Calculate total cost and change using KES 50, 100, and 200 notes." }
          ]
        }
      ],
      lessonNotes: "Place value up to 1,000, multiplication and division foundations, visual fractions, and Kenyan money."
    },
    {
      id: "g3-english",
      code: "G3-ENG",
      name: "English Language Activities",
      stage: "lower-primary",
      grades: ["Grade 3"],
      category: "languages",
      icon: "languages",
      spec: "KICD Rationalised Lower Primary — Grade 3 English Language Activities",
      strands: [
        {
          id: "g3-eng-comp",
          title: "Adventure 1: Story Clues & Comprehension",
          subStrands: [
            { name: "Reading Passages & Finding Details", outcome: "Read short factual and story passages and extract key numbers and details." },
            { name: "Vocabulary & Spelling Challenges", outcome: "Build and spell Grade 3 everyday and environment vocabulary accurately." }
          ]
        },
        {
          id: "g3-eng-sentence",
          title: "Adventure 2: Conjunctions & Comparisons",
          subStrands: [
            { name: "Joining Sentences (because, and, but)", outcome: "Connect related ideas clearly using appropriate conjunctions." },
            { name: "Comparing Adjectives (-er and -est)", outcome: "Form comparative and superlative adjectives such as tall, taller, tallest." },
            { name: "Constructing Clear Short Paragraphs", outcome: "Sequence 3–4 connected sentences cleanly with proper punctuation." }
          ]
        }
      ],
      lessonNotes: "Developing independent comprehension, conjunctions, comparative adjectives, and sentence construction."
    },
    {
      id: "g3-kiswahili",
      code: "G3-KIS",
      name: "Kiswahili Language Activities",
      stage: "lower-primary",
      grades: ["Grade 3"],
      category: "languages",
      icon: "book-open",
      spec: "KICD Rationalised Lower Primary — Grade 3 Kiswahili",
      strands: [
        {
          id: "g3-kis-lugha",
          title: "Sura 1: Methali Nyepesi na Vinyume",
          subStrands: [
            { name: "Methali Nyepesi (Haraka haraka haina baraka)", outcome: "Kukamilisha na kueleza mafunzo ya methali fupi za Kiswahili." },
            { name: "Vinyume vya Maneno ya Kila Siku", outcome: "Kutambua vinyume kama kulia/kushoto, kubwa/dogo, na juu/chini." }
          ]
        },
        {
          id: "g3-kis-ufahamu",
          title: "Sura 2: Sentensi na Ufahamu",
          subStrands: [
            { name: "Kujenga Sentensi Sahihi", outcome: "Kupanga maneno ili kuunda sentensi kamili zenye kiima na kiarifu." },
            { name: "Kusoma na Kuelewa Hadithi", outcome: "Kujibu maswali ya ufahamu kutokana na hadithi fupi ya Kiswahili." }
          ]
        }
      ],
      lessonNotes: "Methali fupi, vinyume, ujenzi wa sentensi na ufahamu wa Gredi ya 3."
    },
    {
      id: "g3-env",
      code: "G3-ENV",
      name: "Environmental Activities",
      stage: "lower-primary",
      grades: ["Grade 3"],
      category: "practical",
      icon: "sprout",
      spec: "KICD Rationalised Lower Primary — Grade 3 Environmental Activities",
      strands: [
        {
          id: "g3-env-matter",
          title: "Discovery 1: States of Matter & Classification",
          subStrands: [
            { name: "Solids, Liquids & Gases Around Us", outcome: "Classify everyday materials as solids, liquids, or gases." },
            { name: "Useful Plants, Trees & Conservation", outcome: "Explain how planting trees protects soil and provides shade and fruits." }
          ]
        },
        {
          id: "g3-env-safety",
          title: "Discovery 2: Road Safety & Weather Care",
          subStrands: [
            { name: "Road Safety & Pedestrian Rules", outcome: "Identify safe road-crossing habits and walking facing oncoming traffic." },
            { name: "Saving Water at Home and School", outcome: "Demonstrate practical ways to store and conserve clean water." }
          ]
        }
      ],
      lessonNotes: "Scientific classification of matter, tree conservation, water saving, and everyday road safety."
    },
    {
      id: "g3-creative",
      code: "G3-CRE",
      name: "Creative Activities",
      stage: "lower-primary",
      grades: ["Grade 3"],
      category: "arts",
      icon: "palette",
      spec: "KICD Rationalised Lower Primary — Grade 3 Creative Activities",
      strands: [
        {
          id: "g3-cre-design",
          title: "Studio 1: Weaving, Rhythm & Culture",
          subStrands: [
            { name: "Paper Weaving & Natural Collage", outcome: "Weave colourful strips and arrange natural materials into patterns." },
            { name: "Rhythm, Tempo & Traditional Melodies", outcome: "Distinguish fast and slow beats in Kenyan folk songs." },
            { name: "Secondary Colours from Mixing", outcome: "Discover how mixing primary colours creates orange, green, and purple." }
          ]
        }
      ],
      lessonNotes: "Colour mixing, weaving patterns, collage, and musical rhythm."
    },
    {
      id: "g3-religious",
      code: "G3-REL",
      name: "Religious Education (CRE / IRE / HRE)",
      stage: "lower-primary",
      grades: ["Grade 3"],
      category: "humanities",
      icon: "heart",
      spec: "KICD Rationalised Lower Primary — Grade 3 Religious Education",
      strands: [
        {
          id: "g3-rel-community",
          title: "Values 1: Forgiveness & Community Care",
          subStrands: [
            { name: "Forgiveness & Making Peace", outcome: "Explain why apologizing and forgiving builds strong friendships." },
            { name: "Responsibility in School & Community", outcome: "Take care of shared classroom books, desks, and school trees." }
          ]
        }
      ],
      lessonNotes: "Practising forgiveness, empathy, and shared community responsibility."
    },

    // -------------------------------------------------------------------------
    // C1. GRADE 4 — UPPER PRIMARY (KICD RATIONALISED 8 AREAS: CHALLENGE & CREATE)
    // -------------------------------------------------------------------------
    {
      id: "g4-maths",
      code: "G4-MAT",
      name: "Mathematics",
      stage: "upper-primary",
      grades: ["Grade 4"],
      category: "stem",
      icon: "calculator",
      spec: "KICD Rationalised Upper Primary — Grade 4 Mathematics",
      strands: [
        {
          id: "g4-mat-numbers",
          title: "Quest 1: Whole Numbers & Multi-Digit Operations",
          subStrands: [
            { name: "Place Value & Rounding up to 10,000", outcome: "Read, write, compare, and round 4-digit numbers up to 10,000." },
            { name: "Multi-Digit Multiplication Challenges", outcome: "Multiply 2-digit and 3-digit numbers using place-value steps." },
            { name: "Division with Equal Groups & Remainders", outcome: "Divide 2-digit and 3-digit numbers accurately and interpret remainders." }
          ]
        },
        {
          id: "g4-mat-fractions",
          title: "Quest 2: Fractions & Measurement",
          subStrands: [
            { name: "Equivalent & Adding Like Fractions", outcome: "Compare visual fractions and add/subtract fractions with identical denominators." },
            { name: "Perimeter of Squares & Rectangles", outcome: "Measure and compute the total distance around rectangles and squares in cm and m." },
            { name: "Mass (kg & g) and Telling Time", outcome: "Convert kilograms to grams and calculate elapsed time in minutes and hours." }
          ]
        }
      ],
      lessonNotes: "Multi-digit multiplication and division, fractions, perimeter, mass conversions, and time problem solving."
    },
    {
      id: "g4-english",
      code: "G4-ENG",
      name: "English",
      stage: "upper-primary",
      grades: ["Grade 4"],
      category: "languages",
      icon: "languages",
      spec: "KICD Rationalised Upper Primary — Grade 4 English",
      strands: [
        {
          id: "g4-eng-reading",
          title: "Quest 1: Comprehension & Vocabulary",
          subStrands: [
            { name: "Reading Passages & Inference Clues", outcome: "Answer comprehension and simple inference questions from informative Kenyan texts." },
            { name: "Collective Nouns & Word Families", outcome: "Use accurate collective nouns such as a herd of cattle and a swarm of bees." }
          ]
        },
        {
          id: "g4-eng-grammar",
          title: "Quest 2: Grammar & Guided Writing",
          subStrands: [
            { name: "Adverbs of Manner & Time (-ly)", outcome: "Form and use adverbs such as carefully and quickly in sentences." },
            { name: "Present Continuous & Past Tense Accuracy", outcome: "Choose accurate verb forms matching time markers in context." },
            { name: "Guided Paragraph Writing", outcome: "Organise ideas with a clear opening sentence and supporting details." }
          ]
        }
      ],
      lessonNotes: "Comprehension inference, adverbs, collective nouns, verb tenses, and structured paragraph writing."
    },
    {
      id: "g4-kiswahili",
      code: "G4-KIS",
      name: "Kiswahili",
      stage: "upper-primary",
      grades: ["Grade 4"],
      category: "languages",
      icon: "book-open",
      spec: "KICD Rationalised Upper Primary — Grade 4 Kiswahili",
      strands: [
        {
          id: "g4-kis-sarufi",
          title: "Sura 1: Sarufi na Ngeli (LI-YA, A-WA)",
          subStrands: [
            { name: "Ngeli ya LI-YA (embe -> maembe)", outcome: "Kutambua na kutumia nomino za ngeli ya LI-YA katika umoja na wingi." },
            { name: "Ngeli ya A-WA na Upatanisho", outcome: "Kupatanisha vitenzi na viumbe hai katika ngeli ya A-WA." }
          ]
        },
        {
          id: "g4-kis-ufahamu",
          title: "Sura 2: Ufahamu, Methali na Insha",
          subStrands: [
            { name: "Kusoma Kifungu na Kujibu Maswali", outcome: "Kudondoa hoja muhimu kutoka katika kifungu cha ufahamu." },
            { name: "Methali za Maadili na Insha Fupi", outcome: "Kueleza maana ya methali na kuandika aya zenye mtiririko mwema." }
          ]
        }
      ],
      lessonNotes: "Ngeli za LI-YA na A-WA, ufahamu, methali na uandishi wa insha fupi."
    },
    {
      id: "g4-science",
      code: "G4-SCI",
      name: "Science and Technology",
      stage: "upper-primary",
      grades: ["Grade 4"],
      category: "stem",
      icon: "flask-conical",
      spec: "KICD Rationalised Upper Primary — Grade 4 Science & Technology",
      strands: [
        {
          id: "g4-sci-living",
          title: "Lab 1: Living Things & Human Body",
          subStrands: [
            { name: "Human Digestive System Pathway", outcome: "Trace food through the mouth, oesophagus, stomach, and small intestine." },
            { name: "Vertebrates, Invertebrates & Plant Groups", outcome: "Classify familiar animals and flowering vs non-flowering plants." }
          ]
        },
        {
          id: "g4-sci-tech",
          title: "Lab 2: Matter, Light & Digital Coding",
          subStrands: [
            { name: "Floating, Sinking & Properties of Matter", outcome: "Predict and test why objects float or sink in water." },
            { name: "Sources of Light & Shadows", outcome: "Distinguish natural and artificial light sources and transparent vs opaque objects." },
            { name: "Digital Devices & Step-by-Step Coding", outcome: "Sequence logical movement instructions to guide a character to a goal." }
          ]
        }
      ],
      lessonNotes: "Guided science investigations into digestion, classification, matter, light, and beginner coding logic."
    },
    {
      id: "g4-agriculture",
      code: "G4-AGR",
      name: "Agriculture and Nutrition",
      stage: "upper-primary",
      grades: ["Grade 4"],
      category: "practical",
      icon: "sprout",
      spec: "KICD Rationalised Upper Primary — Grade 4 Agriculture & Nutrition",
      strands: [
        {
          id: "g4-agr-farming",
          title: "Farm Lab 1: Soil, Compost & Gardening",
          subStrands: [
            { name: "Making Organic Compost Manure", outcome: "Identify organic materials that decompose into fertile compost manure." },
            { name: "Container & Kitchen Gardening", outcome: "Plan and care for vegetable seedlings in sacks or recycled containers." }
          ]
        },
        {
          id: "g4-agr-food",
          title: "Farm Lab 2: Balanced Diet & Healthy Eating",
          subStrands: [
            { name: "Three Food Groups for Growing Bodies", outcome: "Sort Kenyan foods into energy-giving, body-building, and protective foods." },
            { name: "Safe Food Washing & Storage", outcome: "Explain hygienic steps for washing fruits and covering cooked food." }
          ]
        }
      ],
      lessonNotes: "Practical Kenyan agriculture, compost making, container gardens, and the three food groups."
    },
    {
      id: "g4-social",
      code: "G4-SOC",
      name: "Social Studies",
      stage: "upper-primary",
      grades: ["Grade 4"],
      category: "humanities",
      icon: "globe-2",
      spec: "KICD Rationalised Upper Primary — Grade 4 Social Studies",
      strands: [
        {
          id: "g4-soc-county",
          title: "Explorer 1: Compass Directions & Our County",
          subStrands: [
            { name: "Eight Compass Directions", outcome: "Use N, S, E, W and intermediate points (NE, NW, SE, SW) to locate places." },
            { name: "Physical Features & Resources in Our County", outcome: "Identify rivers, hills, forests, and economic activities in Kenyan counties." }
          ]
        },
        {
          id: "g4-soc-civic",
          title: "Explorer 2: People, Culture & Citizenship",
          subStrands: [
            { name: "Interdependence Among Communities", outcome: "Explain how farmers, artisans, and traders rely on one another." },
            { name: "Children's Rights & Good Citizenship", outcome: "Describe core rights of children and responsibilities at home and school." }
          ]
        }
      ],
      lessonNotes: "Compass navigation, county geography, community interdependence, and responsible citizenship."
    },
    {
      id: "g4-creative",
      code: "G4-ART",
      name: "Creative Arts",
      stage: "upper-primary",
      grades: ["Grade 4"],
      category: "arts",
      icon: "palette",
      spec: "KICD Rationalised Upper Primary — Grade 4 Creative Arts",
      strands: [
        {
          id: "g4-art-craft",
          title: "Studio 1: Clay Modelling & Kenyan Music",
          subStrands: [
            { name: "Pinch & Coil Clay Modelling", outcome: "Describe how pinch and coil methods shape durable clay pottery." },
            { name: "Kenyan Traditional Instruments (Nyatiti & Kayamba)", outcome: "Identify string, wind, and percussion instruments from Kenyan communities." }
          ]
        }
      ],
      lessonNotes: "Clay modelling techniques, shading, and traditional Kenyan musical instruments."
    },
    {
      id: "g4-religious",
      code: "G4-REL",
      name: "Religious Education (CRE / IRE / HRE)",
      stage: "upper-primary",
      grades: ["Grade 4"],
      category: "humanities",
      icon: "heart",
      spec: "KICD Rationalised Upper Primary — Grade 4 Religious Education",
      strands: [
        {
          id: "g4-rel-values",
          title: "Values 1: Integrity & Peace",
          subStrands: [
            { name: "Integrity & Truthfulness", outcome: "Demonstrate honesty when entrusted with duties at home and school." },
            { name: "Peaceful Living & Caring for Others", outcome: "Practice peaceful conflict resolution and kindness toward neighbours." }
          ]
        }
      ],
      lessonNotes: "Developing personal integrity, stewardship, and peaceful coexistence."
    },

    // -------------------------------------------------------------------------
    // C2. GRADE 5 — UPPER PRIMARY (KICD RATIONALISED 8 AREAS: THINK & ACHIEVE)
    // -------------------------------------------------------------------------
    {
      id: "g5-maths",
      code: "G5-MAT",
      name: "Mathematics",
      stage: "upper-primary",
      grades: ["Grade 5"],
      category: "stem",
      icon: "calculator",
      spec: "KICD Rationalised Upper Primary — Grade 5 Mathematics",
      strands: [
        {
          id: "g5-mat-num",
          title: "Mission 1: Factors, Multiples & Operations",
          subStrands: [
            { name: "Factors, Multiples, GCD & LCM", outcome: "Compute factors, multiples, Greatest Common Divisor, and Least Common Multiple." },
            { name: "Multi-Digit Multiplication & Long Division", outcome: "Solve 3-digit by 2-digit multiplication and long division problems accurately." }
          ]
        },
        {
          id: "g5-mat-frac-dec",
          title: "Mission 2: Fractions, Decimals & Budgets",
          subStrands: [
            { name: "Converting Fractions & Decimals", outcome: "Convert common fractions (1/2, 1/4, 3/4, tenths) to decimals and compare values." },
            { name: "Adding & Subtracting Decimals in Money Budgets", outcome: "Solve Kenyan Shilling budgeting and change problems using decimals." }
          ]
        },
        {
          id: "g5-mat-geom",
          title: "Mission 3: Area, Angles & 24-Hour Time",
          subStrands: [
            { name: "Area & Perimeter of Rectangles & Triangles", outcome: "Compute area in cm²/m² and perimeter of rectangles and squares." },
            { name: "Angles & 24-Hour Clock Journeys", outcome: "Identify acute, right, and obtuse angles and calculate travel durations." }
          ]
        }
      ],
      lessonNotes: "Independent multi-step problem solving with GCD/LCM, fractions and decimals, area, angles, and 24-hour time."
    },
    {
      id: "g5-english",
      code: "G5-ENG",
      name: "English",
      stage: "upper-primary",
      grades: ["Grade 5"],
      category: "languages",
      icon: "languages",
      spec: "KICD Rationalised Upper Primary — Grade 5 English",
      strands: [
        {
          id: "g5-eng-comp",
          title: "Mission 1: Comprehension, Context & Summary",
          subStrands: [
            { name: "Context Clues & Main Idea Summaries", outcome: "Infer word meanings from context and summarise a story's main idea." },
            { name: "Synonyms, Antonyms & Idioms", outcome: "Select precise vocabulary to strengthen comprehension and writing." }
          ]
        },
        {
          id: "g5-eng-write",
          title: "Mission 2: Tenses, Punctuation & Composition",
          subStrands: [
            { name: "Irregular Past & Future Verb Tenses", outcome: "Use irregular past verbs (broke, spoke, drove, wrote) accurately." },
            { name: "Direct Speech, Clauses & Punctuation", outcome: "Punctuate direct speech and compound sentences correctly." },
            { name: "Writing Narrative & Descriptive Stories", outcome: "Plan and write engaging multi-paragraph stories with vivid detail." }
          ]
        }
      ],
      lessonNotes: "Reading inference, summarisation, irregular tenses, direct speech, and structured story writing."
    },
    {
      id: "g5-kiswahili",
      code: "G5-KIS",
      name: "Kiswahili",
      stage: "upper-primary",
      grades: ["Grade 5"],
      category: "languages",
      icon: "book-open",
      spec: "KICD Rationalised Upper Primary — Grade 5 Kiswahili",
      strands: [
        {
          id: "g5-kis-sarufi",
          title: "Sura 1: Nyakati za Vitenzi na Ngeli (KI-VI)",
          subStrands: [
            { name: "Nyakati (-li-, -na-, -ta-)", outcome: "Kutumia viambishi vya wakati uliopita, uliopo, na ujao kwa usahihi." },
            { name: "Ngeli ya KI-VI na Upatanisho wa Kisarufi", outcome: "Kubadilisha na kupatanisha sentensi katika ngeli ya KI-VI (kiti -> viti)." }
          ]
        },
        {
          id: "g5-kis-insha",
          title: "Sura 2: Ufahamu, Methali na Insha",
          subStrands: [
            { name: "Ufahamu wa Kifungu na Msamiati", outcome: "Kusoma na kuchambua maana ya maneno katika muktadha wa hadithi." },
            { name: "Insha za Simulizi na Methali", outcome: "Kupanga insha yenye mwanzo, kati na mwisho kwa kutumia methali." }
          ]
        }
      ],
      lessonNotes: "Nyakati za vitenzi, ngeli ya KI-VI, ufahamu wa kina na insha za simulizi."
    },
    {
      id: "g5-science",
      code: "G5-SCI",
      name: "Science and Technology",
      stage: "upper-primary",
      grades: ["Grade 5"],
      category: "stem",
      icon: "flask-conical",
      spec: "KICD Rationalised Upper Primary — Grade 5 Science & Technology",
      strands: [
        {
          id: "g5-sci-bio",
          title: "Investigation 1: Plants & Human Breathing",
          subStrands: [
            { name: "Photosynthesis & Green Leaves", outcome: "Explain how sunlight, water, carbon dioxide, and chlorophyll make plant food." },
            { name: "Human Breathing System", outcome: "Trace air through the nose, trachea, bronchi, and lungs." }
          ]
        },
        {
          id: "g5-sci-phys",
          title: "Investigation 2: Water Cycle, Heat & Machines",
          subStrands: [
            { name: "States of Matter & The Water Cycle", outcome: "Order and explain evaporation, condensation, precipitation, and collection." },
            { name: "Heat Conductors & Insulators", outcome: "Classify materials that conduct heat well versus insulators used for safety." },
            { name: "Simple Machines & Computational Logic", outcome: "Identify levers and pulleys and debug simple step sequences." }
          ]
        }
      ],
      lessonNotes: "Science investigations covering photosynthesis, breathing, the water cycle, heat, and simple machines."
    },
    {
      id: "g5-agriculture",
      code: "G5-AGR",
      name: "Agriculture and Nutrition",
      stage: "upper-primary",
      grades: ["Grade 5"],
      category: "practical",
      icon: "sprout",
      spec: "KICD Rationalised Upper Primary — Grade 5 Agriculture & Nutrition",
      strands: [
        {
          id: "g5-agr-conserve",
          title: "Investigation 1: Soil & Water Conservation",
          subStrands: [
            { name: "Mulching & Soil Erosion Control", outcome: "Explain how mulching, cover crops, and terraces prevent soil erosion." },
            { name: "Water Conservation in Farming", outcome: "Compare drip irrigation and sunken seedbeds for dry regions." }
          ]
        },
        {
          id: "g5-agr-preserve",
          title: "Investigation 2: Food Preservation & Nutrition",
          subStrands: [
            { name: "Sun-Drying & Preserving Local Foods", outcome: "Explain how drying and salting keep vegetables and grains safe longer." },
            { name: "Planning Balanced Family Meals", outcome: "Combine local energy, protein, and vitamin-rich foods into balanced meals." }
          ]
        }
      ],
      lessonNotes: "Soil erosion control, water-smart gardening, food preservation, and balanced nutrition."
    },
    {
      id: "g5-social",
      code: "G5-SOC",
      name: "Social Studies",
      stage: "upper-primary",
      grades: ["Grade 5"],
      category: "humanities",
      icon: "globe-2",
      spec: "KICD Rationalised Upper Primary — Grade 5 Social Studies",
      strands: [
        {
          id: "g5-soc-geo",
          title: "Explorer 1: Kenya's Geography & Weather",
          subStrands: [
            { name: "Mount Kenya, Lake Victoria & The Rift Valley", outcome: "Locate Kenya's major mountains, lakes, rivers, and Rift Valley features." },
            { name: "Weather Instruments & Measuring Rain", outcome: "Match rain gauge, thermometer, wind vane, and anemometer to what they measure." }
          ]
        },
        {
          id: "g5-soc-nation",
          title: "Explorer 2: Communities & National Identity",
          subStrands: [
            { name: "Language Groups in Kenya (Bantu, Nilotes, Cushites)", outcome: "Identify major Kenyan communities and traditional livelihoods." },
            { name: "National Symbols & Kenya's 2010 Constitution", outcome: "Explain the meaning of Kenya's flag colours, Coat of Arms, and unity." }
          ]
        }
      ],
      lessonNotes: "Physical features of Kenya, weather instruments, communities, national symbols, and governance."
    },
    {
      id: "g5-creative",
      code: "G5-ART",
      name: "Creative Arts",
      stage: "upper-primary",
      grades: ["Grade 5"],
      category: "arts",
      icon: "palette",
      spec: "KICD Rationalised Upper Primary — Grade 5 Creative Arts",
      strands: [
        {
          id: "g5-art-express",
          title: "Studio 1: Mosaic, Collage & Performance",
          subStrands: [
            { name: "Seed Mosaic & Textured Collage", outcome: "Compose balanced mosaic designs using local seeds and natural textures." },
            { name: "Instrument Families & Rhythmic Melody", outcome: "Classify percussion, wind, and string instruments in Kenyan music." }
          ]
        }
      ],
      lessonNotes: "Visual mosaic composition, design balance, and traditional Kenyan musical classification."
    },
    {
      id: "g5-religious",
      code: "G5-REL",
      name: "Religious Education (CRE / IRE / HRE)",
      stage: "upper-primary",
      grades: ["Grade 5"],
      category: "humanities",
      icon: "heart",
      spec: "KICD Rationalised Upper Primary — Grade 5 Religious Education",
      strands: [
        {
          id: "g5-rel-lead",
          title: "Values 1: Responsible Leadership & Stewardship",
          subStrands: [
            { name: "Honest Leadership & Service", outcome: "Identify qualities of fair, humble, and trustworthy leaders." },
            { name: "Caring for Creation & Environment", outcome: "Demonstrate stewardship through tree planting and clean water care." }
          ]
        }
      ],
      lessonNotes: "Responsible leadership, ethical choices, and environmental stewardship."
    },

    // -------------------------------------------------------------------------
    // C3. GRADE 6 — UPPER PRIMARY / KPSEA (EXISTING APPROVED CURRICULUM PRESERVED)
    // -------------------------------------------------------------------------
    {
      id: "up-maths",
      code: "UP-MAT",
      name: "Mathematics",
      stage: "upper-primary",
      grades: ["Grade 6"],
      category: "stem",
      icon: "calculator",
      spec: "KICD Upper Primary Mathematics Design",
      strands: [
        {
          id: "up-mat-operations",
          title: "Strand 1: Whole Numbers & Operations",
          subStrands: [
            { name: "Long Division and Multi-Digit Multiplication", outcome: "Multiply 3-digit by 2-digit numbers and perform long division." },
            { name: "Fractions and Decimals", outcome: "Add, subtract, and convert common fractions to decimal numbers." },
            { name: "Factors, Multiples, GCD & LCM", outcome: "Determine Greatest Common Divisor and Least Common Multiple." }
          ]
        },
        {
          id: "up-mat-geometry",
          title: "Strand 2: Geometry & Measurements",
          subStrands: [
            { name: "Perimeter and Area of Rectangles & Triangles", outcome: "Calculate perimeter and area using standard units (cm², m²)." },
            { name: "Mass in Kilograms and Grams", outcome: "Convert kg to g and solve practical mass calculations." },
            { name: "Time, Speed & Distance", outcome: "Read 24-hour clocks and calculate travel times between Kenyan towns." }
          ]
        }
      ],
      lessonNotes: "Foundational arithmetic transitioning into algebraic concepts and KPSEA examination diagnostic readiness.",
      workedExamples: [
        { problem: "Find the LCM of 12 and 18.", solution: "Multiples of 12: 12, 24, 36. Multiples of 18: 18, 36. LCM = 36." }
      ]
    },
    {
      id: "up-english",
      code: "UP-ENG",
      name: "English",
      stage: "upper-primary",
      grades: ["Grade 6"],
      category: "languages",
      icon: "languages",
      spec: "KICD Upper Primary English Design",
      strands: [
        {
          id: "up-eng-reading",
          title: "Strand 1: Reading Comprehension and Summary",
          subStrands: [
            { name: "Context Clues and Inferences", outcome: "Infer meanings of unfamiliar vocabulary from context." },
            { name: "Identifying Main Ideas and Supporting Details", outcome: "Write a short 3-sentence summary of a story." }
          ]
        },
        {
          id: "up-eng-grammar",
          title: "Strand 2: Grammar & Composition",
          subStrands: [
            { name: "Tenses: Past, Present Continuous, Future", outcome: "Use irregular past tense verbs correctly (e.g., broke, spoke, drove)." },
            { name: "Narrative and Descriptive Compositions", outcome: "Write a coherent 150-word narrative on an unforgettable event." }
          ]
        }
      ]
    },
    {
      id: "up-kiswahili",
      code: "UP-KIS",
      name: "Kiswahili",
      stage: "upper-primary",
      grades: ["Grade 6"],
      category: "languages",
      icon: "book-open",
      spec: "KICD Upper Primary Kiswahili Design",
      strands: [
        {
          id: "up-kis-sarufi",
          title: "Strand 1: Sarufi na Ngeli za Nomino",
          subStrands: [
            { name: "Ngeli za A-WA na KI-VI", outcome: "Kupatanisha vitenzi na majina katika ngeli ya A-WA na KI-VI." },
            { name: "Nyakati na Hali za Vitenzi", outcome: "Kutumia wakati uliopita (-li-), uliopo (-na-), na ujao (-ta-)." }
          ]
        },
        {
          id: "up-kis-insha",
          title: "Strand 2: Uandishi wa Insha na Methali",
          subStrands: [
            { name: "Insha za Simulizi", outcome: "Kuandika insha yenye kuanza, kati na mwisho kwa hati nadhifu." },
            { name: "Matumizi ya Methali na Misemo", outcome: "Kueleza maana ya methali: 'Haraka haraka haina baraka'." }
          ]
        }
      ]
    },
    {
      id: "up-science",
      code: "UP-SCI",
      name: "Science and Technology",
      stage: "upper-primary",
      grades: ["Grade 6"],
      category: "stem",
      icon: "flask-conical",
      spec: "KICD Upper Primary Science & Tech Design",
      strands: [
        {
          id: "up-sci-living",
          title: "Strand 1: Living Things – Digestion & Plants",
          subStrands: [
            { name: "Human Digestive System and Functions", outcome: "Trace food from mouth, stomach, small intestine to colon." },
            { name: "Photosynthesis and Leaf Adaptations", outcome: "Explain how chlorophyll and sunlight produce plant starch." }
          ]
        },
        {
          id: "up-sci-tech",
          title: "Strand 2: Matter, Energy and Digital Devices",
          subStrands: [
            { name: "States of Matter & Water Cycle", outcome: "Describe evaporation, condensation, precipitation, and run-off." },
            { name: "Basic Coding & Computational Thinking", outcome: "Sequence steps and commands to navigate a digital character." }
          ]
        }
      ]
    },
    {
      id: "up-agriculture",
      code: "UP-AGR",
      name: "Agriculture and Nutrition",
      stage: "upper-primary",
      grades: ["Grade 6"],
      category: "practical",
      icon: "sprout",
      spec: "KICD Upper Primary Agriculture & Nutrition Design",
      strands: [
        {
          id: "up-agr-soil",
          title: "Strand 1: Soil Conservation and Gardening",
          subStrands: [
            { name: "Organic Compost and Kitchen Gardening", outcome: "Construct a sack garden or vertical vegetable bed." },
            { name: "Soil Erosion Control (Mulching & Trenches)", outcome: "Explain how mulching prevents splash erosion and retains moisture." }
          ]
        },
        {
          id: "up-agr-nutrition",
          title: "Strand 2: Food Preservation & Balanced Diet",
          subStrands: [
            { name: "3 Food Groups for Growth and Immunity", outcome: "Categorise local foods into energy-giving, body-building, and protective." },
            { name: "Drying and Salting Food Preservation", outcome: "Demonstrate sun-drying of indigenous vegetables (managu, kunde)." }
          ]
        }
      ]
    },
    {
      id: "up-social",
      code: "UP-SOC",
      name: "Social Studies",
      stage: "upper-primary",
      grades: ["Grade 6"],
      category: "humanities",
      icon: "globe-2",
      spec: "KICD Upper Primary Social Studies Design",
      strands: [
        {
          id: "up-soc-kenya",
          title: "Strand 1: Physical Features & Climate of Kenya",
          subStrands: [
            { name: "Major Mountains, Lakes and Rift Valley", outcome: "Locate Mount Kenya, Lake Victoria, and the Great Rift Valley on a map." },
            { name: "Weather Instruments and Rain Gauges", outcome: "Read and record daily rainfall using a standard rain gauge." }
          ]
        },
        {
          id: "up-soc-citizenship",
          title: "Strand 2: People, Culture and Good Governance",
          subStrands: [
            { name: "Linguistic Groups in Kenya (Bantu, Nilotes, Cushites)", outcome: "Identify Kenyan communities and their traditional economic activities." },
            { name: "National Symbols & The 2010 Constitution", outcome: "Explain meaning of colors on the Kenyan flag and national anthem." }
          ]
        }
      ]
    },
    {
      id: "up-creative-arts",
      code: "UP-ART",
      name: "Creative Activities",
      stage: "upper-primary",
      grades: ["Grade 6"],
      category: "arts",
      icon: "palette",
      spec: "KICD Upper Primary Creative Arts Design",
      strands: [
        {
          id: "up-art-visual",
          title: "Strand 1: Visual Art & Craft",
          subStrands: [
            { name: "Clay Modelling and Pottery", outcome: "Mould clay pots using pinch and coil techniques." },
            { name: "Collage and Mosaic with Local Seeds", outcome: "Create textured artwork using dry maize, beans, and sand." }
          ]
        },
        {
          id: "up-art-music",
          title: "Strand 2: Indigenous Musical Instruments",
          subStrands: [
            { name: "Kenyan Traditional Instruments (Nyatiti, Kayamba)", outcome: "Classify membranophones, idiophones, chordophones, and aerophones." }
          ]
        }
      ]
    },
    {
      id: "up-religious",
      code: "UP-REL",
      name: "Religious Education (CRE / IRE / HRE)",
      stage: "upper-primary",
      grades: ["Grade 6"],
      category: "humanities",
      icon: "heart",
      spec: "KICD Upper Primary Religious Studies",
      strands: [
        {
          id: "up-rel-integrity",
          title: "Strand 1: Community Service and Integrity",
          subStrands: [
            { name: "Living in Harmony and Peaceful Coexistence", outcome: "Demonstrate conflict resolution among peers in school." },
            { name: "Stewardship of the Environment", outcome: "Participate in tree planting and clean water conservation." }
          ]
        }
      ]
    },

    // -------------------------------------------------------------------------
    // D. JUNIOR SCHOOL (GRADES 7–9)
    // -------------------------------------------------------------------------
    {
      id: "maths",
      code: "JSS-MAT-08",
      name: "Mathematics",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "stem",
      icon: "calculator",
      spec: "KICD Junior School Curriculum Design — Grades 7-9",
      themeColor: "turquoise",
      strands: [
        {
          id: "numbers-commercial",
          title: "Strand 1: Numbers & Commercial Arithmetic in KES",
          status: "Mastered",
          progress: 100,
          subStrands: [
            { name: "Profit and Loss percentage on Cost Price", outcome: "Calculate percentage profit and loss in real-world Kenyan Shilling market transactions." },
            { name: "Commission and Discount Calculations", outcome: "Determine sales commission and cash discounts for agricultural commodities." },
            { name: "Simple Interest and Savings in Banking", outcome: "Apply I = PRT / 100 to compute interest earned on cooperative savings." }
          ]
        },
        {
          id: "algebra-linear",
          title: "Strand 2: Linear Equations with Fractional Coefficients",
          status: "Mastered",
          progress: 100,
          subStrands: [
            { name: "Solving Linear Equations in One Unknown", outcome: "Formulate and solve algebraic equations involving fractional terms and brackets." },
            { name: "Linear Inequalities and Number Line Representation", outcome: "Solve inequalities and graph solutions on the real number line." }
          ]
        },
        {
          id: "geometry-pythagoras",
          title: "Strand 3: Pythagoras' Theorem & Coordinate Geometry",
          status: "In Progress",
          progress: 88,
          subStrands: [
            { name: "Pythagorean Theorem Applications", outcome: "Calculate hypotenuse and unknown sides of right-angled triangles in construction contexts." },
            { name: "Cartesian Plane and Gradient of a Line", outcome: "Plot coordinates and determine gradients of linear graphs." }
          ]
        },
        {
          id: "measurement-cylinders",
          title: "Strand 4: Surface Area & Volume of Cylinders",
          status: "Queued",
          progress: 0,
          subStrands: [
            { name: "Curved and Total Surface Area of Cylinders", outcome: "Calculate outer surface area of rainwater collection tanks taking pi = 22/7." },
            { name: "Volume and Capacity in Litres", outcome: "Convert cubic metres to litres (1 m³ = 1,000 L) for water reservoirs." }
          ]
        },
        {
          id: "statistics-data",
          title: "Strand 5: Data Handling, Statistics & Mean/Median",
          status: "Queued",
          progress: 0,
          subStrands: [
            { name: "Measures of Central Tendency", outcome: "Determine mean, median, and mode from discrete frequency tables." },
            { name: "Pie Charts and Bar Graphs", outcome: "Interpret statistical charts depicting crop yields and rainfall data across Kenyan counties." }
          ]
        }
      ],
      lessonNotes: "Linear algebraic equations, commercial financial literacy in KES, 3D cylinder mensuration, and data handling.",
      workedExamples: [
        { problem: "Solve (3x - 5) / 4 = 7", solution: "Multiply by 4: 3x - 5 = 28. Add 5: 3x = 33. Divide by 3: x = 11." },
        { problem: "A trader buys a goat for KES 4,000 and sells for KES 5,000. Profit %?", solution: "Profit = 5,000 - 4,000 = 1,000. % = (1,000 / 4,000) * 100% = 25%." }
      ]
    },
    {
      id: "integrated-science",
      code: "JSS-SCI-08",
      name: "Integrated Science",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "stem",
      icon: "flask-conical",
      spec: "KICD Junior School Curriculum Design — Grades 7-9",
      themeColor: "teal",
      strands: [
        {
          id: "living-things-cells",
          title: "Strand 1: Living Things – Cell Structures & Microscopy",
          status: "Mastered",
          progress: 100,
          subStrands: [
            { name: "Compound Light Microscope Parts & Usage", outcome: "Identify eyepiece, objective lens, stage, and calculate total magnification." },
            { name: "Plant vs Animal Cells under the Microscope", outcome: "Distinguish cell wall, chloroplasts, and large vacuole in onion epidermal cells vs cheek epithelial cells." }
          ]
        },
        {
          id: "matter-mixtures",
          title: "Strand 2: Matter – Immiscible Liquids & Separation Techniques",
          status: "Mastered",
          progress: 95,
          subStrands: [
            { name: "Separating Funnel for Immiscible Liquids", outcome: "Separate kerosene/water mixtures using density differences and tap controls." },
            { name: "Simple and Fractional Distillation", outcome: "Explain boiling point separation for miscible solutions like ethanol and water." }
          ]
        },
        {
          id: "energy-heat",
          title: "Strand 3: Energy – Heat Transfer & Convection Currents",
          status: "In Progress",
          progress: 84,
          subStrands: [
            { name: "Conduction, Convection, and Radiation", outcome: "Investigate thermal expansion in solids and liquids and explain coastal sea breezes." },
            { name: "Vacuum Flask Thermal Insulation", outcome: "Analyze how silvered walls, vacuum gap, and cork stopper prevent thermal loss." }
          ]
        },
        {
          id: "human-systems",
          title: "Strand 4: Human Digestive & Respiratory Systems",
          status: "Queued",
          progress: 0,
          subStrands: [
            { name: "Enzyme Action in the Alimentary Canal", outcome: "Explain chemical digestion of starch by salivary amylase and proteins by pepsin." },
            { name: "Gas Exchange in Human Alveoli", outcome: "Describe diffusion of oxygen and carbon dioxide across moist capillary membranes." }
          ]
        }
      ],
      lessonNotes: "Living things cellular biology, physical and chemical separation methods, thermal physics, and human physiology.",
      workedExamples: [
        { problem: "Calculate total magnification if eyepiece is 10x and objective is 40x.", solution: "Total Magnification = 10 * 40 = 400x." }
      ]
    },
    {
      id: "pre-technical",
      code: "JSS-PTS-08",
      name: "Pre-Technical Studies",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "technical",
      icon: "wrench",
      spec: "KICD Junior School Curriculum Design — Grades 7-9",
      themeColor: "indigo",
      strands: [
        {
          id: "workshop-safety",
          title: "Strand 1: Safety & PPE in the Technical Workshop",
          status: "Mastered",
          progress: 100,
          subStrands: [
            { name: "Personal Protective Equipment (PPE) Standards", outcome: "Identify goggles, steel-toe boots, ear defenders, and safety overalls." },
            { name: "Fire Safety Classes (A, B, C) and Extinguishers", outcome: "Select appropriate dry powder or CO2 extinguisher for electrical workshop fires." }
          ]
        },
        {
          id: "tools-precision",
          title: "Strand 2: Precision Measuring & Hand Tools",
          status: "Mastered",
          progress: 90,
          subStrands: [
            { name: "Vernier Calliper and Micrometer Screw Gauge", outcome: "Read internal, external, and depth measurements to 0.01 cm precision." },
            { name: "Bench Vices, Hacksaws, and Wood Chisel Care", outcome: "Demonstrate accurate cutting, clamping, and burr removal." }
          ]
        },
        {
          id: "electrical-circuits",
          title: "Strand 3: Electrical Systems & Ohm's Law",
          status: "In Progress",
          progress: 75,
          subStrands: [
            { name: "Ohm's Law: Voltage, Current and Resistance", outcome: "Apply V = I * R to calculate resistance in series and parallel circuits." },
            { name: "Domestic Wiring, Fuses and Earth Pin Safety", outcome: "Explain why standard three-pin plugs use earth wires and 13A ceramic fuses." }
          ]
        },
        {
          id: "materials-metal-wood",
          title: "Strand 4: Materials Processing – Metals and Timber",
          status: "Queued",
          progress: 0,
          subStrands: [
            { name: "Ferrous vs Non-Ferrous Metals and Corrosion", outcome: "Distinguish mild steel from aluminium and explain galvanization." }
          ]
        }
      ],
      lessonNotes: "Workshop PPE safety protocols, metric micrometer reading, Ohm's law calculations, and engineering materials.",
      workedExamples: [
        { problem: "A lamp has a resistance of 12 Ohms and carries 2 Amperes. What is the voltage across it?", solution: "V = I * R = 2 A * 12 Ohms = 24 Volts." }
      ]
    },
    {
      id: "agriculture",
      code: "JSS-AGR-08",
      name: "Agriculture & Nutrition",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "practical",
      icon: "sprout",
      spec: "KICD Junior School Curriculum Design — Grades 7-9",
      themeColor: "emerald",
      strands: [
        {
          id: "soil-conservation",
          title: "Strand 1: Soil Conservation & Water Harvesting",
          status: "Mastered",
          progress: 100,
          subStrands: [
            { name: "Fanya Juu and Fanya Chini Terracing", outcome: "Describe excavation of contour bunds to arrest run-off on steep slopes." },
            { name: "Mulching and Grassed Waterways", outcome: "Explain moisture retention and topsoil preservation techniques." }
          ]
        },
        {
          id: "crop-vegetables",
          title: "Strand 2: Vegetable Crop Production & Nursery Care",
          status: "Mastered",
          progress: 92,
          subStrands: [
            { name: "Seedbed Preparation and Pricking Out", outcome: "Demonstrate hardening off and transplanting tomato seedlings." },
            { name: "Organic Pest Management and Companionship", outcome: "Control aphids using neem leaf extracts and marigold intercropping." }
          ]
        },
        {
          id: "animal-parasites",
          title: "Strand 3: Livestock Parasites & Disease Management",
          status: "In Progress",
          progress: 70,
          subStrands: [
            { name: "Tick-Borne Diseases: East Coast Fever (ECF)", outcome: "Identify brown ear ticks and describe acaricide dip management." }
          ]
        }
      ],
      lessonNotes: "Slope conservation terracing, organic nursery management, livestock disease control, and nutritional meal planning.",
      workedExamples: [
        { problem: "What tick transmits East Coast Fever in cattle?", solution: "The brown ear tick (Rhipicephalus appendiculatus)." }
      ]
    },
    {
      id: "english",
      code: "JSS-ENG-08",
      name: "English",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "languages",
      icon: "languages",
      spec: "KICD Junior School Curriculum Design — Grades 7-9",
      themeColor: "purple",
      strands: [
        {
          id: "reading-comprehension",
          title: "Strand 1: Reading Comprehension & Narrative Analysis",
          status: "Mastered",
          progress: 100,
          subStrands: [
            { name: "Contextual Vocabulary & Inference", outcome: "Infer nuanced character intentions and themes from African literature." },
            { name: "Summary and Précis Writing Techniques", outcome: "Condense a 300-word expository article into a 60-word concise paragraph." }
          ]
        },
        {
          id: "grammar-syntax",
          title: "Strand 2: Grammar, Voice & Parts of Speech",
          status: "Mastered",
          progress: 94,
          subStrands: [
            { name: "Active and Passive Voice Transformation", outcome: "Transform active sentences into passive voice without altering tense." },
            { name: "Subject-Verb Agreement and Collective Nouns", outcome: "Select correct verb agreements for compound and collective subjects." }
          ]
        },
        {
          id: "functional-writing",
          title: "Strand 3: Functional & Creative Writing Formats",
          status: "In Progress",
          progress: 80,
          subStrands: [
            { name: "Formal Letter Formatting & Registers", outcome: "Draft official letters with sender and recipient addresses, subject line, and formal closure." }
          ]
        }
      ],
      lessonNotes: "Literary critical reading, active/passive voice syntax, formal official letter formatting, and oral African poetry.",
      workedExamples: [
        { problem: "Change to passive voice: 'The teacher praised the student.'", solution: "'The student was praised by the teacher.'" }
      ]
    },
    {
      id: "kiswahili",
      code: "JSS-KIS-08",
      name: "Kiswahili Sanifu",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "languages",
      icon: "book-open",
      spec: "KICD Junior School Curriculum Design — Grades 7-9",
      themeColor: "amber",
      strands: [
        {
          id: "sarufi-ngeli",
          title: "Strand 1: Sarufi – Mfumo wa Ngeli za Kiswahili",
          status: "Mastered",
          progress: 100,
          subStrands: [
            { name: "Ngeli ya U-I na U-YA katika Umoja na Wingi", outcome: "Kutunga sentensi sahihi katika ngeli ya U-I: 'Mti huu umeanguka / Miti hii imeanguka'." },
            { name: "Viwakilishi, Vivumishi na Vielezi vya Mahali", outcome: "Kutambua viwakilishi vya nafsi na vielezi vya namna katika sentensi." }
          ]
        },
        {
          id: "fasihi-methali",
          title: "Strand 2: Fasihi Simulizi na Methali za Kiswahili",
          status: "Mastered",
          progress: 90,
          subStrands: [
            { name: "Tanzu za Fasihi Simulizi (Ngano, Nyimbo, Vitendawili)", outcome: "Kueleza sifa bainifu za ngano za wanyama na vitendawili." },
            { name: "Maana na Muktadha wa Methali", outcome: "Kutumia methali 'Asiyesikia la mkuu huvunjika guu' katika insha ya maadili." }
          ]
        },
        {
          id: "insha-ufahamu",
          title: "Strand 3: Ufahamu na Uandishi wa Insha za Kiada",
          status: "In Progress",
          progress: 85,
          subStrands: [
            { name: "Kusoma na Kujibu Maswali ya Kifungu cha Ufahamu", outcome: "Kujibu maswali ya wazi na maswali ya kudokeza kulingana na muktadha." }
          ]
        }
      ],
      lessonNotes: "Mfumo wa ngeli za Kiswahili, sarufi ya vitenzi na viambishi, tanzu za fasihi simulizi, na insha za kiada.",
      workedExamples: [
        { problem: "Andika katika wingi: 'Mti mrefu umeanguka.'", solution: "'Miti mirefu imeanguka.'" }
      ]
    },
    {
      id: "social-studies",
      code: "JSS-SST-08",
      name: "Social Studies & Citizenship",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "humanities",
      icon: "globe-2",
      spec: "KICD Junior School Curriculum Design — Grades 7-9",
      themeColor: "orange",
      strands: [
        {
          id: "physical-environment",
          title: "Strand 1: Physical Environment & Map Work of Eastern Africa",
          status: "Mastered",
          progress: 100,
          subStrands: [
            { name: "Contour Lines and Relief Features on Topographical Maps", outcome: "Interpret gentle slopes, steep escarpments, and valleys from contour spacing." },
            { name: "Drainage Basins and Rift Valley Lakes in Kenya", outcome: "Analyze formation of fault lakes (Lake Nakuru, Naivasha) and crater lakes." }
          ]
        },
        {
          id: "governance-constitution",
          title: "Strand 2: Governance, Devolution & 2010 Constitution",
          status: "Mastered",
          progress: 88,
          subStrands: [
            { name: "Three Arms of Government: Executive, Legislature, Judiciary", outcome: "Explain the doctrine of separation of powers and judicial independence." },
            { name: "County Government Roles and Devolved Functions", outcome: "Outline county health, agriculture, and local infrastructure responsibilities." }
          ]
        },
        {
          id: "peace-citizenship",
          title: "Strand 3: Regional Integration & East African Community (EAC)",
          status: "In Progress",
          progress: 72,
          subStrands: [
            { name: "EAC Member States and Economic Pillars", outcome: "Describe free movement of goods, common market, and customs union." }
          ]
        }
      ],
      lessonNotes: "Topographical map contour reading, 2010 Kenyan Constitution, devolution structure, and regional EAC integration.",
      workedExamples: [
        { problem: "What do closely spaced contour lines on a map indicate?", solution: "A steep slope or escarpment." }
      ]
    },
    {
      id: "creative-arts-sports",
      code: "JSS-CAS-08",
      name: "Creative Arts and Sports",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "arts",
      icon: "trophy",
      spec: "KICD Junior School Curriculum Design — Grades 7-9",
      themeColor: "rose",
      strands: [
        {
          id: "visual-arts",
          title: "Strand 1: Visual Arts & Applied Design",
          subStrands: [
            { name: "Perspective Drawing and Colour Harmony", outcome: "Construct one-point perspective cityscape drawings with realistic vanishing points." },
            { name: "Kenyan Beaded Ornamentation and Leatherwork", outcome: "Create traditional Maa bead patterns for necklaces and wristbands." }
          ]
        },
        {
          id: "performing-arts",
          title: "Strand 2: Performing Arts (Music, Dance & Drama)",
          subStrands: [
            { name: "Sol-Fa Notation and Folk Song Performance", outcome: "Read and perform four-measure diatonic melodies in G Major." },
            { name: "Kenyan Cultural Dances and Costumes", outcome: "Demonstrate regional polyrhythms and traditional footwork." }
          ]
        },
        {
          id: "physical-education",
          title: "Strand 3: Sports, Athletics & First Aid",
          subStrands: [
            { name: "Track Events: Sprint Starts and Baton Exchanges", outcome: "Execute visual and non-visual baton passing in 4x100m relays." },
            { name: "Sports First Aid: R.I.C.E. Protocol", outcome: "Apply Rest, Ice, Compression, Elevation for soft tissue sprains." }
          ]
        }
      ]
    },
    {
      id: "cre-junior",
      code: "JSS-CRE-08",
      name: "Christian Religious Education",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "humanities",
      icon: "heart",
      spec: "KICD Junior School CRE Design",
      strands: [
        {
          id: "cre-creation-covenant",
          title: "Strand 1: Creation and the Biblical Covenants",
          subStrands: [
            { name: "Biblical Account of Creation and Human Dignity", outcome: "Discuss Genesis teachings on human equality and stewardship of nature." },
            { name: "The Abrahamic and Sinai Covenants", outcome: "Explain faith, obedience, and the Ten Commandments in daily life." }
          ]
        }
      ]
    },
    {
      id: "ire-junior",
      code: "JSS-IRE-08",
      name: "Islamic Religious Education",
      stage: "junior-school",
      grades: ["Grade 7", "Grade 8", "Grade 9"],
      category: "humanities",
      icon: "heart",
      spec: "KICD Junior School IRE Design",
      strands: [
        {
          id: "ire-quran-hadith",
          title: "Strand 1: Qur'an and Hadith Studies",
          subStrands: [
            { name: "Selected Surahs and Recitation Rules (Tajweed)", outcome: "Recite and explain moral lessons from Surah Al-Hujurat." },
            { name: "Pillars of Islam and Moral Character (Akhlaq)", outcome: "Demonstrate honesty and charity (Zakat) in community life." }
          ]
        }
      ]
    },

    // -------------------------------------------------------------------------
    // E. SENIOR SCHOOL (GRADES 10–12) — PATHWAYS & SPECIALISATIONS
    // -------------------------------------------------------------------------
    // 0. GRADE 10 COMPULSORY CORE SUBJECTS (KICD 2-6-3-3 SENIOR SCHOOL)
    {
      id: "g10-english",
      code: "SSS-ENG-10",
      name: "English (Senior Core — Grade 10)",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: null,
      category: "english",
      icon: "book-open",
      spec: "KICD Grade 10 Compulsory Core Language",
      strands: [
        {
          id: "g10-eng-comp",
          title: "Strand 1: Critical Reading & Academic Comprehension",
          subStrands: [
            { name: "Objective Reporting, Tone & Inference", outcome: "Evaluate non-fiction texts for objectivity, bias, and implicit meaning." },
            { name: "Summary & Note-Making Skills", outcome: "Condense complex passages into concise structured summaries." }
          ]
        },
        {
          id: "g10-eng-gram",
          title: "Strand 2: Functional Writing & Advanced Grammar",
          subStrands: [
            { name: "Formal Proposals, Minutes & Reports", outcome: "Draft well-structured institutional correspondence and proposals." },
            { name: "Clause Synthesis & Cohesion", outcome: "Use complex subordinate clauses and cohesive transitions accurately." }
          ]
        }
      ]
    },
    {
      id: "g10-kiswahili",
      code: "SSS-KIS-10",
      name: "Kiswahili (Senior Core — Grade 10)",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: null,
      category: "kiswahili",
      icon: "languages",
      spec: "KICD Grade 10 Compulsory Core Language",
      strands: [
        {
          id: "g10-kis-isimu",
          title: "Strand 1: Isimujamii na Sajili Rasmi",
          subStrands: [
            { name: "Sajili ya Mahakamani, Bungeni na Habari", outcome: "Kutambua na kutumia sajili rasmi kulingana na muktadha wa kijamii." }
          ]
        },
        {
          id: "g10-kis-fasihi",
          title: "Strand 2: Uhakiki wa Fasihi Andishi na Insha",
          subStrands: [
            { name: "Mbinu za Lugha na Maudhui", outcome: "Kuchambua wahusika, dhamira na tamathali za usemi katika riwaya na tamthilia." }
          ]
        }
      ]
    },
    {
      id: "g10-csl",
      code: "SSS-CSL-10",
      name: "Community Service Learning (Grade 10)",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: null,
      category: "citizenship",
      icon: "users",
      spec: "KICD Grade 10 Compulsory Community Service Learning",
      strands: [
        {
          id: "g10-csl-cycle",
          title: "Strand 1: Civic Engagement & CSL Project Cycle",
          subStrands: [
            { name: "Community Needs Assessment & Action Planning", outcome: "Identify authentic community needs and plan measurable ethical interventions." },
            { name: "Environmental Stewardship & Impact Reflection", outcome: "Implement collaborative community projects and evaluate measurable impact." }
          ]
        }
      ]
    },
    // 1. STEM PATHWAY (Pure Sciences, Applied Sciences, Technical Studies, Math)
    {
      id: "sn-advanced-maths",
      code: "SSS-MTC-10",
      name: "Advanced Mathematics",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "STEM",
      category: "stem",
      icon: "calculator",
      spec: "KICD Senior School STEM Pathway",
      strands: [
        {
          id: "sn-math-calculus",
          title: "Strand 1: Differentiation and Integration",
          subStrands: [
            { name: "First Principles and Derivative Power Rule", outcome: "Differentiate polynomial functions f(x) = ax^n and locate turning points." },
            { name: "Definite and Indefinite Integrals", outcome: "Compute definite integrals to determine area under parabolic curves." }
          ]
        },
        {
          id: "sn-math-vectors",
          title: "Strand 2: 3D Vectors and Matrices",
          subStrands: [
            { name: "Vector Dot Product and Orthogonality", outcome: "Determine angles between 3D vectors using dot product formula." }
          ]
        }
      ]
    },
    {
      id: "sn-biology",
      code: "SSS-BIO-10",
      name: "Biology",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "STEM",
      category: "stem",
      icon: "dna",
      spec: "KICD Senior School STEM Pathway — Pure Sciences",
      strands: [
        {
          id: "sn-bio-genetics",
          title: "Strand 1: Molecular Genetics & Inheritance",
          subStrands: [
            { name: "DNA Replication & Protein Synthesis", outcome: "Model transcription, translation, and triplet codon pairing." },
            { name: "Monohybrid Crosses and Punnett Squares", outcome: "Predict F1 and F2 phenotypic ratios according to Mendelian laws." }
          ]
        },
        {
          id: "sn-bio-physiology",
          title: "Strand 2: Circulation, Excretion & Homeostasis",
          subStrands: [
            { name: "Nephron Ultrafiltration and Osmoregulation", outcome: "Explain role of ADH in distal convoluted tubule water reabsorption." }
          ]
        }
      ]
    },
    {
      id: "sn-chemistry",
      code: "SSS-CHM-10",
      name: "Chemistry",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "STEM",
      category: "stem",
      icon: "flask-conical",
      spec: "KICD Senior School STEM Pathway — Pure Sciences",
      strands: [
        {
          id: "sn-chm-bonding",
          title: "Strand 1: Atomic Structure & Chemical Bonding",
          subStrands: [
            { name: "Electronegativity, Ionic and Covalent Lattices", outcome: "Predict melting points and electrical conductivity from bond structures." },
            { name: "Periodic Trends Across Period 3", outcome: "Explain trends in atomic radius, first ionization energy, and electronegativity." }
          ]
        },
        {
          id: "sn-chm-organic",
          title: "Strand 2: Organic Chemistry – Hydrocarbons & Alcohols",
          subStrands: [
            { name: "Alkanes, Alkenes and Fractional Distillation of Petroleum", outcome: "Write balanced substitution and addition reaction equations." }
          ]
        }
      ]
    },
    {
      id: "sn-physics",
      code: "SSS-PHY-10",
      name: "Physics",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "STEM",
      category: "stem",
      icon: "atom",
      spec: "KICD Senior School STEM Pathway — Pure Sciences",
      strands: [
        {
          id: "sn-phy-mechanics",
          title: "Strand 1: Classical Mechanics & Newton's Laws",
          subStrands: [
            { name: "Linear Momentum and Conservation Principle", outcome: "Solve elastic and inelastic collision problems using m1*u1 + m2*u2 = m1*v1 + m2*v2." },
            { name: "Projectile Motion and Kinematics", outcome: "Resolve initial velocity into horizontal and vertical components." }
          ]
        },
        {
          id: "sn-phy-electromagnetism",
          title: "Strand 2: Waves, Optics & Electromagnetic Induction",
          subStrands: [
            { name: "Faraday's and Lenz's Laws of Induction", outcome: "Explain induction of EMF in AC generators and transformers." }
          ]
        }
      ]
    },
    {
      id: "sn-computer-studies",
      code: "SSS-CSC-10",
      name: "Computer Studies & ICT",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "STEM",
      category: "technical",
      icon: "cpu",
      spec: "KICD Senior School STEM Pathway — Applied Sciences",
      strands: [
        {
          id: "sn-csc-algorithms",
          title: "Strand 1: Algorithms, Data Structures & Python",
          subStrands: [
            { name: "Control Structures, Lists and Functions", outcome: "Design and implement modular algorithms with sorting and searching." },
            { name: "Relational Database Design (SQL & Normalization)", outcome: "Construct entity-relationship models and execute SQL SELECT queries." }
          ]
        }
      ]
    },

    // 2. SOCIAL SCIENCES / HUMANITIES & BUSINESS PATHWAY
    {
      id: "sn-history",
      code: "SSS-HST-10",
      name: "History and Citizenship",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "Social Sciences",
      category: "humanities",
      icon: "landmark",
      spec: "KICD Senior School Social Sciences Pathway",
      strands: [
        {
          id: "sn-hst-struggle",
          title: "Strand 1: The Struggle for African Independence",
          subStrands: [
            { name: "The Mau Mau Movement and Constitutional Conferences", outcome: "Analyze factors leading to the Lancaster House Conferences and 1963 independence." },
            { name: "Pan-Africanism and the African Union (AU)", outcome: "Evaluate contributions of Kwame Nkrumah, Jomo Kenyatta, and Julius Nyerere." }
          ]
        }
      ]
    },
    {
      id: "sn-geography",
      code: "SSS-GEO-10",
      name: "Geography",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "Social Sciences",
      category: "humanities",
      icon: "globe-2",
      spec: "KICD Senior School Social Sciences Pathway",
      strands: [
        {
          id: "sn-geo-geomorphology",
          title: "Strand 1: Plate Tectonics, Folding & Faulting",
          subStrands: [
            { name: "Formation of the Great African Rift Valley", outcome: "Explain tension, compression, and anticlinal rift valley formation theories." },
            { name: "Agricultural and Hydrological Impact of the Rift Valley", outcome: "Assess economic significance of volcanic soils, geothermal energy, and soda ash." }
          ]
        }
      ]
    },
    {
      id: "sn-business",
      code: "SSS-BST-10",
      name: "Business Studies",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "Social Sciences",
      category: "business",
      icon: "briefcase",
      spec: "KICD Senior School Social Sciences Pathway",
      strands: [
        {
          id: "sn-bst-accounting",
          title: "Strand 1: Financial Statements & Capital Markets",
          subStrands: [
            { name: "Trial Balance, Balance Sheets & Cash Flow", outcome: "Construct double-entry ledgers and extract final trading accounts." },
            { name: "Nairobi Securities Exchange (NSE) Operations", outcome: "Explain equity share trading, dividends, and government treasury bonds." }
          ]
        }
      ]
    },
    {
      id: "sn-economics",
      code: "SSS-ECN-10",
      name: "Economics & Entrepreneurship",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "Social Sciences",
      category: "business",
      icon: "trending-up",
      spec: "KICD Senior School Social Sciences Pathway",
      strands: [
        {
          id: "sn-ecn-markets",
          title: "Strand 1: Price Theory & Market Equilibrium",
          subStrands: [
            { name: "Demand and Supply Elasticity in East Africa", outcome: "Calculate price elasticity of demand and evaluate agricultural price stabilization." }
          ]
        }
      ]
    },

    // 3. ARTS & SPORTS SCIENCE PATHWAY
    {
      id: "sn-fine-art",
      code: "SSS-ART-10",
      name: "Fine Art and Design",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "Arts & Sports Science",
      category: "arts",
      icon: "palette",
      spec: "KICD Senior School Arts Pathway",
      strands: [
        {
          id: "sn-art-studio",
          title: "Strand 1: Studio Practice & Oil Painting",
          subStrands: [
            { name: "Chiaroscuro, Tonal Shading and Composition", outcome: "Execute realistic still-life oil studies with directional lighting." }
          ]
        }
      ]
    },
    {
      id: "sn-sports-science",
      code: "SSS-SPT-10",
      name: "Sports Science & Physical Education",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "Arts & Sports Science",
      category: "sports",
      icon: "trophy",
      spec: "KICD Senior School Sports Science Pathway",
      strands: [
        {
          id: "sn-spt-biomechanics",
          title: "Strand 1: Human Biomechanics & High-Altitude Training",
          subStrands: [
            { name: "VO2 Max and Cardiovascular Adaptations", outcome: "Explain physiological adaptations of Kenyan distance runners in Iten (Eldoret)." }
          ]
        }
      ]
    },
    {
      id: "sn-performing-arts",
      code: "SSS-MUS-10",
      name: "Performing Arts & Music",
      stage: "senior-school",
      grades: ["Grade 10"],
      pathway: "Arts & Sports Science",
      category: "arts",
      icon: "music",
      spec: "KICD Senior School Arts Pathway",
      strands: [
        {
          id: "sn-mus-theory",
          title: "Strand 1: Indigenous African Music & Western Harmony",
          subStrands: [
            { name: "Traditional Kenyan Instruments & Polyphony", outcome: "Analyze Nyatiti, Orutu, and Isukuti polyrhythms and harmonic structures." }
          ]
        }
      ]
    },
    // -------------------------------------------------------------------------
    // F. GRADE 11 SENIOR SCHOOL — SPECIALISATION (KICD 2-6-3-3 CORE + PATHWAYS)
    // -------------------------------------------------------------------------
    {
      id: "g11-maths",
      code: "SSS-MTC-11",
      name: "Core & Advanced Mathematics (Grade 11)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: null,
      category: "maths",
      icon: "calculator",
      spec: "KICD Grade 11 Senior School Compulsory Core / STEM",
      strands: [
        {
          id: "g11-mat-diff",
          title: "Strand 1: Calculus I — Differentiation & Stationary Points",
          subStrands: [
            { name: "First Principles & Power Rule Differentiation", outcome: "Differentiate polynomial functions and compute gradient functions accurately." },
            { name: "Stationary Points & Curve Optimisation", outcome: "Locate local maxima/minima and solve real-world optimisation problems." }
          ]
        },
        {
          id: "g11-mat-logs",
          title: "Strand 2: Logarithms, Series & Commercial Finance",
          subStrands: [
            { name: "Laws of Logarithms & Exponential Equations", outcome: "Solve logarithmic equations and compound growth problems in KES contexts." },
            { name: "Geometric Progressions & Financial Maths", outcome: "Compute compound interest, depreciation, and geometric series sums." }
          ]
        },
        {
          id: "g11-mat-vec",
          title: "Strand 3: Trigonometry II, 2D/3D Vectors & Probability",
          subStrands: [
            { name: "Radian Measure & Trigonometric Identities", outcome: "Convert between degrees and radians and prove identities." },
            { name: "Dot Product & Conditional Probability", outcome: "Test vector orthogonality and compute conditional/independent probabilities." }
          ]
        }
      ]
    },
    {
      id: "g11-english",
      code: "SSS-ENG-11",
      name: "English (Senior Core — Grade 11)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: null,
      category: "english",
      icon: "book-open",
      spec: "KICD Grade 11 Compulsory Core Language",
      strands: [
        {
          id: "g11-eng-rhet",
          title: "Strand 1: Academic Reading & Rhetorical Analysis",
          subStrands: [
            { name: "Ethos, Logos & Pathos in Kenyan Media", outcome: "Evaluate persuasive arguments, evidence quality, and author bias." },
            { name: "Complex Syntax & Formal Register", outcome: "Construct accurate subjunctive and multi-clause academic sentences." }
          ]
        },
        {
          id: "g11-eng-comp",
          title: "Strand 2: Research Writing & Stylistic Criticism",
          subStrands: [
            { name: "Ethical Paraphrasing & Source Citation", outcome: "Synthesise research evidence without plagiarism." },
            { name: "Stylistic Devices & Synthesis Essays", outcome: "Analyse juxtaposition, anaphora, and write counterargument-supported essays." }
          ]
        }
      ]
    },
    {
      id: "g11-kiswahili",
      code: "SSS-KIS-11",
      name: "Kiswahili (Senior Core — Grade 11)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: null,
      category: "languages",
      icon: "message-circle",
      spec: "KICD Gredi ya 11 — Lugha ya Lazima",
      strands: [
        {
          id: "g11-kis-sarufi",
          title: "Mada 1: Sarufi Changamano na Isimujamii",
          subStrands: [
            { name: "Matumizi ya O-Rejeshi na Ngeli", outcome: "Tumia O-rejeshi kwa usahihi katika sentensi changamano." },
            { name: "Sajili ya Mahakamani na Kitaaluma", outcome: "Bainisha sifa za sajili rasmi za lugha nchini Kenya." }
          ]
        },
        {
          id: "g11-kis-fasihi",
          title: "Mada 2: Fasihi Andishi na Ushairi",
          subStrands: [
            { name: "Tamathali za Usemi katika Riwaya", outcome: "Chambua sitiari, tashihisi, chuku na kejeli katika kazi za fasihi." },
            { name: "Bahari za Ushairi wa Kiswahili", outcome: "Tambua tarbia, tathlitha, na arudhi za ushairi." }
          ]
        }
      ]
    },
    {
      id: "g11-csl",
      code: "SSS-CSL-11",
      name: "Community Service Learning (Grade 11)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: null,
      category: "general",
      icon: "users",
      spec: "KICD Grade 11 Compulsory Core CSL",
      strands: [
        {
          id: "g11-csl-design",
          title: "Strand 1: Participatory Needs Assessment & Project Design",
          subStrands: [
            { name: "Stakeholder Needs Mapping", outcome: "Design an evidence-based community project with local stakeholders." },
            { name: "Impact Measurement & Civic Reflection", outcome: "Differentiate sustainable CSL from one-off charity and track outcomes." }
          ]
        }
      ]
    },
    {
      id: "g11-biology",
      code: "SSS-BIO-11",
      name: "Biology (Grade 11 STEM)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: "STEM",
      category: "science",
      icon: "dna",
      spec: "KICD Grade 11 STEM — Pure Sciences",
      strands: [
        {
          id: "g11-bio-ener",
          title: "Strand 1: Bioenergetics — Respiration & Photosynthesis",
          subStrands: [
            { name: "Glycolysis, Krebs Cycle & ATP Yield", outcome: "Compare aerobic mitochondrial pathways and anaerobic fermentation." },
            { name: "Light-Dependent Reactions & Calvin Cycle", outcome: "Trace photolysis, ATP/NADPH formation, and carbon fixation." }
          ]
        },
        {
          id: "g11-bio-homeo",
          title: "Strand 2: Homeostasis, Osmoregulation & Kenyan Ecology",
          subStrands: [
            { name: "Nephron Ultrafiltration & ADH Feedback", outcome: "Explain hormonal osmoregulation under heat and dehydration stress." },
            { name: "Savanna Trophic Efficiency & Food Webs", outcome: "Analyse energy transfer across Kenyan grassland ecosystems." }
          ]
        }
      ]
    },
    {
      id: "g11-chemistry",
      code: "SSS-CHM-11",
      name: "Chemistry (Grade 11 STEM)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: "STEM",
      category: "science",
      icon: "flask-conical",
      spec: "KICD Grade 11 STEM — Pure Sciences",
      strands: [
        {
          id: "g11-che-quant",
          title: "Strand 1: Volumetric Analysis, Energetics & Equilibrium",
          subStrands: [
            { name: "Molarity & Acid-Base Titrations", outcome: "Perform volumetric calculations from titration data." },
            { name: "Enthalpy Diagrams, Hess’s Law & Le Chatelier", outcome: "Predict enthalpy changes and industrial equilibrium shifts (Haber process)." }
          ]
        },
        {
          id: "g11-che-org1",
          title: "Strand 2: Organic Chemistry I — Homologous Series",
          subStrands: [
            { name: "Alkanes, Alkenes, Alkanols & Alkanoic Acids", outcome: "Identify functional groups, isomers, and combustion/addition reactions." }
          ]
        }
      ]
    },
    {
      id: "g11-physics",
      code: "SSS-PHY-11",
      name: "Physics (Grade 11 STEM)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: "STEM",
      category: "science",
      icon: "zap",
      spec: "KICD Grade 11 STEM — Pure Sciences",
      strands: [
        {
          id: "g11-phy-mech",
          title: "Strand 1: Kinematics, Waves & Fibre Optics",
          subStrands: [
            { name: "Uniformly Accelerated Motion (SUVAT)", outcome: "Solve kinematic motion and projectile problems quantitatively." },
            { name: "Snell’s Law & Total Internal Reflection", outcome: "Apply critical angle principles to optical fibres and prisms." }
          ]
        },
        {
          id: "g11-phy-elec",
          title: "Strand 2: Current Electricity II — EMF & Internal Resistance",
          subStrands: [
            { name: "Terminal Potential Difference & Cell Circuits", outcome: "Compute terminal voltage V = E - Ir across real electrical cells." }
          ]
        }
      ]
    },
    {
      id: "g11-computer",
      code: "SSS-ICT-11",
      name: "Computer Studies & ICT (Grade 11 STEM)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: "STEM",
      category: "technical",
      icon: "cpu",
      spec: "KICD Grade 11 STEM — Applied & Technical",
      strands: [
        {
          id: "g11-ict-data",
          title: "Strand 1: Data Representation, Relational SQL & Algorithms",
          subStrands: [
            { name: "Binary & Hexadecimal Number Systems", outcome: "Convert accurately between base 2, base 10, and base 16." },
            { name: "Relational Databases, Foreign Keys & 3NF", outcome: "Design normalised relational tables with referential integrity." },
            { name: "Searching Algorithms & Preconditions", outcome: "Contrast linear search and binary search complexity." }
          ]
        }
      ]
    },
    {
      id: "g11-history-gov",
      code: "SSS-HIS-11",
      name: "History & Citizenship (Grade 11)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: "Social Sciences",
      category: "humanities",
      icon: "landmark",
      spec: "KICD Grade 11 Social Sciences Pathway",
      strands: [
        {
          id: "g11-his-const",
          title: "Strand 1: Kenya’s 2010 Constitution & East African Integration",
          subStrands: [
            { name: "Devolution, Senate & Separation of Powers", outcome: "Analyse checks and balances between national and county governments." },
            { name: "East African Community (EAC) Integration Pillars", outcome: "Trace Customs Union, Common Market, Monetary Union, and Federation." }
          ]
        }
      ]
    },
    {
      id: "g11-business-econ",
      code: "SSS-BUS-11",
      name: "Business Studies & Economics (Grade 11)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: "Social Sciences",
      category: "humanities",
      icon: "briefcase",
      spec: "KICD Grade 11 Social Sciences Pathway",
      strands: [
        {
          id: "g11-bus-micro",
          title: "Strand 1: Microeconomics & Financial Accounting",
          subStrands: [
            { name: "Price Elasticity of Demand & Market Equilibrium", outcome: "Calculate and interpret PED for Kenyan agricultural commodities." },
            { name: "Double-Entry Accounting & Balance Sheet Equations", outcome: "Record capital, asset, and liability transactions accurately." }
          ]
        }
      ]
    },
    {
      id: "g11-arts-sports",
      code: "SSS-ASP-11",
      name: "Arts & Sports Science (Grade 11)",
      stage: "senior-school",
      grades: ["Grade 11"],
      pathway: "Arts & Sports Science",
      category: "creative",
      icon: "trophy",
      spec: "KICD Grade 11 Arts & Sports Science Pathway",
      strands: [
        {
          id: "g11-asp-perf",
          title: "Strand 1: Music Harmony, Visual Composition & Sports Physiology",
          subStrands: [
            { name: "Harmonic Intervals & Kenyan Choral Arrangement", outcome: "Construct major/minor triads and arrange Kenyan vocal ensembles." },
            { name: "Aerobic Capacity & Training Periodisation", outcome: "Design evidence-based athletic conditioning schedules." }
          ]
        }
      ]
    },
    // -------------------------------------------------------------------------
    // G. GRADE 12 SENIOR SCHOOL — ADVANCED EXIT & UNIVERSITY/TVET READINESS
    // -------------------------------------------------------------------------
    {
      id: "g12-maths",
      code: "SSS-MTC-12",
      name: "Advanced & Core Mathematics (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: null,
      category: "maths",
      icon: "calculator",
      spec: "KICD Grade 12 Senior School Exit Core / STEM",
      strands: [
        {
          id: "g12-mat-calc2",
          title: "Strand 1: Calculus II — Integration & Differential Equations",
          subStrands: [
            { name: "Definite Integrals & Kinematics Area Modelling", outcome: "Evaluate definite integrals and integrate acceleration/velocity functions." },
            { name: "First-Order Separable Differential Equations", outcome: "Model exponential growth and decay systems using ODEs." }
          ]
        },
        {
          id: "g12-mat-lin",
          title: "Strand 2: Matrices, Linear Programming & Inferential Statistics",
          subStrands: [
            { name: "2×2 Determinants, Singular Matrices & Transformations", outcome: "Compute matrix determinants, inverses, and solve linear systems." },
            { name: "Linear Programming Optimisation & Normal Z-Scores", outcome: "Maximise profit over feasible regions and standardise normal distributions." }
          ]
        }
      ]
    },
    {
      id: "g12-english",
      code: "SSS-ENG-12",
      name: "English & Critical Analysis (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: null,
      category: "english",
      icon: "book-open",
      spec: "KICD Grade 12 Compulsory Core Exit",
      strands: [
        {
          id: "g12-eng-crit",
          title: "Strand 1: Critical Discourse, Post-Colonial Literature & Policy Synthesis",
          subStrands: [
            { name: "Logical Fallacies in Public Policy Discourse", outcome: "Identify ad hominem, straw man, and circular reasoning fallacies." },
            { name: "Narratology & East African Literary Theory", outcome: "Evaluate unreliable narration, allegory, catharsis, and intertextuality." },
            { name: "Executive Policy Briefs & University Writing", outcome: "Draft concise, evidence-grounded policy recommendations." }
          ]
        }
      ]
    },
    {
      id: "g12-kiswahili",
      code: "SSS-KIS-12",
      name: "Kiswahili Kipevu na Fasihi (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: null,
      category: "languages",
      icon: "message-circle",
      spec: "KICD Gredi ya 12 — Lugha na Uhakiki wa Juu",
      strands: [
        {
          id: "g12-kis-uhakiki",
          title: "Mada 1: Nadharia za Uhakiki, Sintaksia na Tafsiri",
          subStrands: [
            { name: "Nadharia za Uhakiki (Umaksi, Uhalisia, Ufeministi)", outcome: "Tumia nadharia za uhakiki kuchambua riwaya na tamthilia." },
            { name: "Vishazi Huru na Tegemezi & Misingi ya Tafsiri", outcome: "Changanua sentensi changamano na tafsiri methali kimuktadha." }
          ]
        }
      ]
    },
    {
      id: "g12-csl",
      code: "SSS-CSL-12",
      name: "Community Service Learning Capstone (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: null,
      category: "general",
      icon: "users",
      spec: "KICD Grade 12 Compulsory CSL Capstone",
      strands: [
        {
          id: "g12-csl-cap",
          title: "Strand 1: Sustainability Handover & Impact Audit",
          subStrands: [
            { name: "Leadership Transition & Governance SOPs", outcome: "Design an institutional handover and monitoring plan for community projects." }
          ]
        }
      ]
    },
    {
      id: "g12-biology",
      code: "SSS-BIO-12",
      name: "Biology — Genetics & Biotechnology (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: "STEM",
      category: "science",
      icon: "dna",
      spec: "KICD Grade 12 STEM Exit",
      strands: [
        {
          id: "g12-bio-mol",
          title: "Strand 1: Molecular Genetics, PCR & Population Evolution",
          subStrands: [
            { name: "DNA Transcription, mRNA Codons & PCR Cycling", outcome: "Transcribe DNA templates accurately and explain denaturation/annealing/extension." },
            { name: "Hardy-Weinberg Population Genetics", outcome: "Compute allele and heterozygote carrier frequencies in equilibrium populations." }
          ]
        }
      ]
    },
    {
      id: "g12-chemistry",
      code: "SSS-CHM-12",
      name: "Chemistry — Electrochemistry & Synthesis (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: "STEM",
      category: "science",
      icon: "flask-conical",
      spec: "KICD Grade 12 STEM Exit",
      strands: [
        {
          id: "g12-che-elec",
          title: "Strand 1: Electrochemistry, Organic Synthesis & pH Equilibria",
          subStrands: [
            { name: "Standard Electrode Potentials (E°cell)", outcome: "Calculate cell EMF and predict redox spontaneity." },
            { name: "Esterification Reflux & Acid-Base pH Calculations", outcome: "Predict organic ester products and compute strong-acid pH values." }
          ]
        }
      ]
    },
    {
      id: "g12-physics",
      code: "SSS-PHY-12",
      name: "Physics — Nuclear, Quantum & Grid Power (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: "STEM",
      category: "science",
      icon: "zap",
      spec: "KICD Grade 12 STEM Exit",
      strands: [
        {
          id: "g12-phy-mod",
          title: "Strand 1: Nuclear Decay, Photoelectric Effect & High-Voltage Grid",
          subStrands: [
            { name: "Radioactive Half-Life & Medical Isotopes", outcome: "Calculate remaining activity after multiple half-life intervals." },
            { name: "Electromagnetic Induction, Transformers & Quantum Photons", outcome: "Apply transformer turns ratios and Einstein’s photoelectric equation." }
          ]
        }
      ]
    },
    {
      id: "g12-computer",
      code: "SSS-ICT-12",
      name: "Computer Science & Systems (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: "STEM",
      category: "technical",
      icon: "cpu",
      spec: "KICD Grade 12 STEM Exit",
      strands: [
        {
          id: "g12-ict-sec",
          title: "Strand 1: Cybersecurity, Cryptography & Big-O Algorithms",
          subStrands: [
            { name: "Salted Password Hashing & Public-Key Cryptography", outcome: "Evaluate secure authentication storage and digital signature schemes." },
            { name: "Asymptotic Time Complexity (Big-O)", outcome: "Classify O(1), O(log n), O(n log n), and O(n²) algorithms." }
          ]
        }
      ]
    },
    {
      id: "g12-history-gov",
      code: "SSS-HIS-12",
      name: "History, Governance & Diplomacy (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: "Social Sciences",
      category: "humanities",
      icon: "landmark",
      spec: "KICD Grade 12 Social Sciences Exit",
      strands: [
        {
          id: "g12-his-dip",
          title: "Strand 1: International Relations, AU & UN Multilateralism",
          subStrands: [
            { name: "Kenya’s Diplomatic Role (UNON, UNEP, UN-Habitat, AU)", outcome: "Assess Nairobi’s multilateral leadership and regional peacebuilding." }
          ]
        }
      ]
    },
    {
      id: "g12-business-econ",
      code: "SSS-BUS-12",
      name: "Economics & Strategic Management (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: "Social Sciences",
      category: "humanities",
      icon: "briefcase",
      spec: "KICD Grade 12 Social Sciences Exit",
      strands: [
        {
          id: "g12-bus-macro",
          title: "Strand 1: Monetary Policy & Corporate Financial Ratios",
          subStrands: [
            { name: "Central Bank of Kenya (CBR) & Inflation Control", outcome: "Evaluate contractionary monetary policy transmission." },
            { name: "Liquidity & Solvency Financial Ratio Analysis", outcome: "Compute and interpret current ratios for Kenyan enterprises." }
          ]
        }
      ]
    },
    {
      id: "g12-arts-sports",
      code: "SSS-ASP-12",
      name: "Arts & Sports Science Capstone (Grade 12)",
      stage: "senior-school",
      grades: ["Grade 12"],
      pathway: "Arts & Sports Science",
      category: "creative",
      icon: "trophy",
      spec: "KICD Grade 12 Arts & Sports Science Exit",
      strands: [
        {
          id: "g12-asp-cap",
          title: "Strand 1: Biomechanical Impulse & Ethnomusicology",
          subStrands: [
            { name: "Impulse-Momentum Injury Prevention & Rehabilitation", outcome: "Apply F·Δt = Δp to athletic footwear and landing design." },
            { name: "Kenyan Call-and-Response Polyphony & Portfolio", outcome: "Analyse and perform traditional Kenyan choral structures." }
          ]
        }
      ]
    }
  ];

  // 4. NATIONAL EXAMINATION PREPARATION MODULES (EXPLICITLY SEPARATED FROM SUBJECT CATALOGUE)
  const EXAMINATION_PREP_MODULES = [
    {
      id: "kpsea-prep",
      code: "KNEC-KPSEA-06",
      name: "KPSEA Examination Preparation & Diagnostics",
      stage: "upper-primary",
      grade: "Grade 6",
      governingBody: "Kenya National Examinations Council (KNEC)",
      description: "Summative national candidate assessments at the end of Primary School (Grade 6). Standardised multiple-choice and structural papers.",
      papers: [
        { paperId: "kpsea-math", title: "KPSEA Mathematics Paper", durationMinutes: 80, questionsCount: 50 },
        { paperId: "kpsea-eng", title: "KPSEA English Language & Composition", durationMinutes: 100, questionsCount: 50 },
        { paperId: "kpsea-kis", title: "KPSEA Kiswahili Lugha na Insha", durationMinutes: 100, questionsCount: 50 },
        { paperId: "kpsea-sci", title: "KPSEA Integrated Science & Technology", durationMinutes: 90, questionsCount: 50 },
        { paperId: "kpsea-cre", title: "KPSEA Creative Arts & Social Studies", durationMinutes: 90, questionsCount: 50 }
      ],
      rubric: "KNEC Competency Evaluation: Exceeding Expectations (80-100), Meeting (65-79), Approaching (50-64), Below (0-49)"
    },
    {
      id: "kjsea-prep",
      code: "KNEC-KJSEA-09",
      name: "KJSEA Examination Practice & Diagnostic Simulator",
      stage: "junior-school",
      grade: "Grade 9",
      governingBody: "Kenya National Examinations Council (KNEC)",
      description: "Official 40% summative national candidate assessment administered by KNEC at the end of Grade 9 Junior School. Prepares students for Senior School pathway selection.",
      papers: [
        { paperId: "kjsea-math", title: "KJSEA Core Mathematics Paper", durationMinutes: 120, questionsCount: 40 },
        { paperId: "kjsea-sci", title: "KJSEA Integrated Science & Lab Skills", durationMinutes: 120, questionsCount: 40 },
        { paperId: "kjsea-pretech", title: "KJSEA Pre-Technical & Engineering Foundations", durationMinutes: 120, questionsCount: 40 },
        { paperId: "kjsea-eng", title: "KJSEA English Comprehension & Literary Analysis", durationMinutes: 120, questionsCount: 40 },
        { paperId: "kjsea-kis", title: "KJSEA Kiswahili Sanifu na Fasihi", durationMinutes: 120, questionsCount: 40 },
        { paperId: "kjsea-soc", title: "KJSEA Social Studies & Citizenship", durationMinutes: 90, questionsCount: 35 },
        { paperId: "kjsea-agr", title: "KJSEA Agriculture & Nutrition Practical", durationMinutes: 90, questionsCount: 35 }
      ],
      rubric: "KNEC Standardised Rubric (EE, ME, AE, BE) directly fed into Ministry of Education Senior School placement."
    },
    {
      id: "senior-g11-pathway-prep",
      code: "KICD-SSS-11",
      name: "Grade 11 Senior Pathway Diagnostic Mastery",
      stage: "senior-school",
      grade: "Grade 11",
      governingBody: "KICD / KNEC Senior School Assessment Framework",
      description: "Structured Grade 11 pathway specialization assessments covering Calculus I, Stoichiometry, Bioenergetics, Kinematics, Constitutional Governance, and Academic Rhetoric.",
      papers: [
        { paperId: "g11-math-p1", title: "Grade 11 Core & Advanced Mathematics (Differentiation & Series)", durationMinutes: 120, questionsCount: 25 },
        { paperId: "g11-stem-p1", title: "Grade 11 Pure Sciences Synthesis (Bio / Chem / Physics)", durationMinutes: 120, questionsCount: 30 },
        { paperId: "g11-core-lang", title: "Grade 11 English Rhetoric & Kiswahili Sarufi", durationMinutes: 100, questionsCount: 25 }
      ],
      rubric: "Senior School Pathway Competency Rubric (EE 80–100%, ME 65–79%, AE 50–64%, BE 0–49%)"
    },
    {
      id: "senior-g12-exit-prep",
      code: "KICD-SSS-12",
      name: "Grade 12 Senior Exit & University / TVET Readiness",
      stage: "senior-school",
      grade: "Grade 12",
      governingBody: "KICD / KNEC Senior School Exit Framework",
      description: "Advanced Grade 12 summative capstone preparation covering Integration & ODEs, Molecular Genetics, Electrochemistry, Quantum & Nuclear Physics, Macroeconomics, and Literary Criticism.",
      papers: [
        { paperId: "g12-math-exit", title: "Grade 12 Calculus II, Matrices & Linear Programming", durationMinutes: 150, questionsCount: 30 },
        { paperId: "g12-stem-exit", title: "Grade 12 Advanced STEM Exit Paper", durationMinutes: 150, questionsCount: 35 },
        { paperId: "g12-soc-exit", title: "Grade 12 Diplomacy, Macroeconomics & Critical Discourse", durationMinutes: 120, questionsCount: 30 }
      ],
      rubric: "Senior School Exit Readiness Rubric supporting University and TVET career placement."
    }
  ];

  // 5. ACHIEVEMENT BADGES SPECIFICATION (WITH STRICT TESTABLE UNLOCK CRITERIA)
  const ACHIEVEMENT_BADGES = [
    {
      id: "first-step",
      title: "First Steps in CBC",
      desc: "Complete your first lesson activity or quiz",
      subject: "General",
      category: "general",
      tier: "Copper",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 25,
      iconType: "compass",
      criteria: "Complete at least 1 verified lesson or quiz activity with recorded submission."
    },
    {
      id: "maths-master",
      title: "Mathematics Master",
      desc: "Attain 90%+ in Linear Equations & Commercial Arithmetic",
      subject: "Mathematics",
      category: "maths",
      tier: "Gold",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 100,
      iconType: "compass",
      criteria: "Demonstrate 90%+ accuracy in solving linear equations and commercial arithmetic in Kenyan Shillings (KES)."
    },
    {
      id: "science-star",
      title: "Integrated Science Luminary",
      desc: "Master cell structures and mixture separation",
      subject: "Integrated Science",
      category: "science",
      tier: "Gold",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 100,
      iconType: "flask",
      criteria: "Master Grade 8 Integrated Science strands: microscope cell identification, separating funnels, and heat transfer."
    },
    {
      id: "pretech-innovator",
      title: "Pre-Technical Innovator",
      desc: "Master workshop safety and precision measurement tools",
      subject: "Pre-Technical Studies",
      category: "technical",
      tier: "Bronze",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 50,
      iconType: "chip",
      criteria: "Attain mastery in Vernier calliper precision readings (0.01 cm), PPE workshop compliance, and Ohm's Law circuits."
    },
    {
      id: "agribusiness-ace",
      title: "Agribusiness & Soil Steward",
      desc: "Master soil conservation & livestock parasite control",
      subject: "Agriculture & Nutrition",
      category: "practical",
      tier: "Silver",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 75,
      iconType: "leaf",
      criteria: "Achieve 95%+ in soil terracing (Fanya Juu), vegetable nursery care, and East Coast Fever tick control."
    },
    {
      id: "english-scholar",
      title: "English Eloquence",
      desc: "Excel in reading comprehension & functional writing",
      subject: "English",
      category: "english",
      tier: "Gold",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 100,
      iconType: "quill",
      criteria: "Master Grade 8 reading comprehension, formal letter formatting, and active/passive voice syntax."
    },
    {
      id: "kiswahili-bingwa",
      title: "Bingwa wa Kiswahili",
      desc: "Umahiri wa Ngeli za Kiswahili na Fasihi Simulizi",
      subject: "Kiswahili",
      category: "languages",
      tier: "Gold",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 100,
      iconType: "scroll",
      criteria: "Kufikia alama ya 90%+ katika sarufi ya ngeli (U-I, A-WA) na tanzu za fasihi simulizi."
    },
    {
      id: "constitution-scholar",
      title: "2010 Constitution Scholar",
      desc: "Master Kenyan devolution and the three arms of government",
      subject: "Social Studies",
      category: "humanities",
      tier: "Silver",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 75,
      iconType: "landmark",
      criteria: "Achieve distinction in Kenyan devolution, county government roles, and separation of powers."
    },
    {
      id: "streak-champion-7",
      title: "7-Day Revision Streak",
      desc: "Study consistently for 7 consecutive days",
      subject: "General",
      category: "general",
      tier: "Bronze",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 50,
      iconType: "flame",
      criteria: "Maintain an active verified study streak of at least 7 consecutive days."
    },
    {
      id: "centennial-scholar",
      title: "Centennial Question Master",
      desc: "Attempt 100 validated curriculum questions",
      subject: "General",
      category: "general",
      tier: "Gold",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 150,
      iconType: "award",
      criteria: "Complete 100 unique verified question attempts across any enrolled learning areas."
    },
    {
      id: "mistake-destroyer",
      title: "Mistake Conqueror",
      desc: "Resolve 10 logged mistakes from your notebook",
      subject: "General",
      category: "general",
      tier: "Silver",
      status: "locked",
      date: null,
      progress: 0,
      xpReward: 75,
      iconType: "check_badge",
      criteria: "Revisit and successfully answer 10 past incorrect answers from your personal Mistake Notebook."
    }
  ];

  // 6. ACCURATE CURRICULUM SELECTION & FILTERING ENGINE
  function normalizeGrade(grade) {
    if (!grade) return "Grade 8";
    const str = String(grade).trim();
    if (str.toLowerCase().startsWith("pp")) {
      return str.toUpperCase();
    }
    const num = parseInt(str.replace(/\D/g, ''), 10);
    if (!isNaN(num)) {
      return `Grade ${num}`;
    }
    return "Grade 8";
  }

  function getEducationStageForGrade(grade) {
    const norm = normalizeGrade(grade);
    if (norm === "PP1" || norm === "PP2") return "pre-primary";
    const num = parseInt(norm.replace(/\D/g, ''), 10);
    if (num >= 1 && num <= 3) return "lower-primary";
    if (num >= 4 && num <= 6) return "upper-primary";
    if (num >= 7 && num <= 9) return "junior-school";
    if (num >= 10 && num <= 12) return "senior-school";
    return "junior-school";
  }

  // Returns all applicable learning areas for a specific grade & pathway
  // Filters out senior school subjects not in the student's selected pathway!
  function getLearningAreasForGrade(grade = "Grade 8", pathway = "STEM", selectedSubjectIds = null) {
    const normGrade = normalizeGrade(grade);
    const stage = getEducationStageForGrade(normGrade);

    let areas = LEARNING_AREAS_DB.filter(a => {
      // Must match education stage
      if (a.stage !== stage) return false;
      // Must support this specific grade
      if (a.grades && !a.grades.includes(normGrade)) return false;
      // For Senior School (Grades 10-12), filter by pathway if provided
      if (stage === "senior-school" && pathway) {
        const normP = String(pathway).toLowerCase().trim();
        if (a.pathway) {
          const aP = a.pathway.toLowerCase().trim();
          const matches = aP === normP || normP.includes(aP) || aP.includes(normP) ||
            (normP.includes('stem') && aP.includes('stem')) ||
            (normP.includes('social') && aP.includes('social')) ||
            (normP.includes('art') && aP.includes('art')) ||
            (normP.includes('sport') && aP.includes('sport'));
          if (!matches) {
            return false;
          }
        }
      }
      return true;
    });

    // If student has explicit enrolled subject IDs, prioritize those
    if (selectedSubjectIds && Array.isArray(selectedSubjectIds) && selectedSubjectIds.length > 0) {
      const idSet = new Set(selectedSubjectIds.map(s => String(s).toLowerCase().trim()));
      const selected = areas.filter(a => idSet.has(a.id.toLowerCase()) || idSet.has(a.code.toLowerCase()));
      if (selected.length > 0) {
        return selected;
      }
    }

    // For Junior School without specific religious elective, default to standard 9 core areas (with CRE)
    if (stage === "junior-school" && (!selectedSubjectIds || selectedSubjectIds.length === 0)) {
      areas = areas.filter(a => a.id !== 'ire-junior' && a.id !== 'jss-ire');
    }

    return areas;
  }

  function getLearningAreaById(id) {
    if (!id) return null;
    const lower = String(id).toLowerCase().trim();
    return LEARNING_AREAS_DB.find(a =>
      a.id.toLowerCase() === lower ||
      a.code.toLowerCase() === lower ||
      a.name.toLowerCase() === lower
    ) || null;
  }

  function getExamPrepModulesForGrade(grade = "Grade 8") {
    const normGrade = normalizeGrade(grade);
    const stage = getEducationStageForGrade(normGrade);
    return EXAMINATION_PREP_MODULES.filter(m => m.grade === normGrade || m.stage === stage);
  }

  function getAllExamPrepModules() {
    return EXAMINATION_PREP_MODULES;
  }

  function getCurriculumSummary(grade = "Grade 8", pathway = "STEM") {
    const normGrade = normalizeGrade(grade);
    const stage = getEducationStageForGrade(normGrade);
    const areas = getLearningAreasForGrade(normGrade, pathway);
    const examPrep = getExamPrepModulesForGrade(normGrade);

    return {
      system: CURRICULUM_SPEC.system,
      country: CURRICULUM_SPEC.country,
      grade: normGrade,
      stage: EDUCATION_STAGES[stage] ? EDUCATION_STAGES[stage].name : stage,
      pathway: stage === "senior-school" ? pathway : null,
      totalApplicableSubjects: areas.length,
      applicableSubjectNames: areas.map(a => a.name),
      examPreparationAvailable: examPrep.length > 0,
      examModules: examPrep.map(e => e.name),
      governingBodies: CURRICULUM_SPEC.governingBodies
    };
  }

  // Pre-configured Grade 8 core learning areas for backward compatibility
  const LEARNING_AREAS = getLearningAreasForGrade("Grade 8");

  // =========================================================================
  // GRADE-SPECIFIC MASTER FLASHCARD DECKS
  // =========================================================================
  const GRADE_FLASHCARDS_DB = {
    'Grade 9': [
      {
        id: 'fc-g9-01',
        grade: 'Grade 9',
        subject: 'Mathematics',
        topic: 'Simultaneous Linear Equations',
        front: 'How do you solve a system of simultaneous equations using the elimination method?',
        back: 'Multiply one or both equations to align coefficients of one variable, then add or subtract equations to eliminate that variable and solve for the other.',
        example: '2x + y = 7 and x - y = 2 => Adding gives 3x = 9 => x = 3, y = 1.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g9-02',
        grade: 'Grade 9',
        subject: 'Integrated Science',
        topic: 'Chemical Bonding',
        front: 'What is the defining characteristic of covalent bonding between non-metal atoms?',
        back: 'Sharing pairs of valence electrons to achieve stable noble gas electron configurations (octet rule).',
        example: 'In water (H₂O), each Hydrogen atom shares an electron pair with Oxygen.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g9-03',
        grade: 'Grade 9',
        subject: 'Social Studies',
        topic: 'Devolved Government in Kenya',
        front: 'What are the two levels of government established under Chapter 11 of the Constitution of Kenya (2010)?',
        back: 'The National Government and 47 County Governments, which are distinct and interdependent, conducting mutual consultations.',
        example: 'Article 6(2) of the Kenyan Constitution defines this cooperative devolution structure.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g9-04',
        grade: 'Grade 9',
        subject: 'Agriculture & Nutrition',
        topic: 'Agribusiness Enterprise Budgeting',
        front: 'How is Net Farm Profit calculated on an agricultural enterprise budget?',
        back: 'Net Profit = Total Enterprise Revenue (Yield × Market Price) - Total Costs (Variable Production Costs + Fixed Overheads).',
        example: 'A farmer producing 100 bags of maize at KES 4,000 with KES 250,000 total costs nets KES 150,000 profit.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g9-05',
        grade: 'Grade 9',
        subject: 'Languages',
        topic: 'Kiswahili Fasihi na Mbinu za Lugha',
        front: 'Ni nini maana ya "istiari" (metaphor) katika tanzu za fasihi na ushairi?',
        back: 'Ni mbinu ya lugha inayolinganisha vitu viwili moja kwa moja bila kutumia maneno ya mfanano kama "kama" au "mithili ya".',
        example: '"Juma ni simba uwanjani" (kumaanisha ana nguvu na uhodari mkubwa bila kutumia neno "kama").',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      }
    ],
    'Grade 8': [
      {
        id: 'fc-g8-01',
        grade: 'Grade 8',
        subject: 'Mathematics',
        topic: 'Linear Equations',
        front: 'How do you eliminate fractions in a linear equation?',
        back: 'Multiply every single term on both sides by the Lowest Common Multiple (LCM) of the denominators.',
        example: '(x/2) + (x/3) = 5 => Multiply by 6: 3x + 2x = 30 => 5x = 30 => x = 6.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g8-02',
        grade: 'Grade 8',
        subject: 'Integrated Science',
        topic: 'Electricity',
        front: "State Ohm's Law mathematical relationship.",
        back: 'Voltage (V) = Current (I) × Resistance (R). Current is directly proportional to voltage across conductors at constant temperature.',
        example: 'A circuit with 2 Amperes through a 6 Ohm resistor has a potential difference of 12 Volts.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g8-03',
        grade: 'Grade 8',
        subject: 'Integrated Science',
        topic: 'Cell Biology',
        front: 'Name two organelles found exclusively in plant cells.',
        back: '1. Cellulose cell wall (provides rigid structural support)\n2. Chloroplasts containing chlorophyll (carries out photosynthesis).',
        example: 'Animal cells have neither cell walls nor chloroplasts.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g8-04',
        grade: 'Grade 8',
        subject: 'Agriculture & Nutrition',
        topic: 'Soil Conservation',
        front: 'What is the key difference between Fanya Juu and Fanya Chini terracing?',
        back: 'In Fanya Juu, excavated soil is thrown uphill to form an embankment that traps runoff; in Fanya Chini, soil is thrown downhill to safely divert excess water.',
        example: 'Fanya Juu is widely used in semi-arid Machakos to harvest rainwater for crops.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g8-05',
        grade: 'Grade 8',
        subject: 'Languages',
        topic: 'Kiswahili Sarufi',
        front: 'Neno "Kitabu" lipo katika ngeli gani ya Kiswahili?',
        back: 'Ngeli ya KI-VI (umoja: kitabu hiki kimesomwa, wingi: vitabu hivi vimesomwa).',
        example: 'Viambishi: ki- kwa umoja, vi- kwa wingi (k.m. kiti/viti, chumba/vyumba).',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      }
    ],
    'Grade 7': [
      {
        id: 'fc-g7-01',
        grade: 'Grade 7',
        subject: 'Mathematics',
        topic: 'Integers & Arithmetic',
        front: 'What is the rule when multiplying or dividing two negative numbers?',
        back: 'The product or quotient of two negative numbers is always POSITIVE: (-) × (-) = (+).',
        example: '(-4) × (-6) = +24; (-20) / (-5) = +4.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g7-02',
        grade: 'Grade 7',
        subject: 'Integrated Science',
        topic: 'Mixtures & Separation',
        front: 'Which laboratory method is used to separate an insoluble solid from a liquid suspension?',
        back: 'Filtration (using filter paper in a funnel) or Decantation (carefully pouring off supernatant liquid).',
        example: 'Separating sand from muddy water in a beaker using filter paper.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g7-03',
        grade: 'Grade 7',
        subject: 'Social Studies',
        topic: 'Weather Instruments',
        front: 'Which weather instrument is used to measure atmospheric pressure?',
        back: 'A Barometer (measured in millibars or millimeters of mercury / mmHg).',
        example: 'Mercury barometer or aneroid barometer in a standard meteorological station.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g7-04',
        grade: 'Grade 7',
        subject: 'Pre-Technical Studies',
        topic: 'Workshop Safety & Hand Tools',
        front: 'What is the primary function of a try-square in woodworking and metalwork?',
        back: 'Checking the squareness of edges at exactly 90 degrees and scribing perpendicular reference lines.',
        example: 'Ensuring timber cuts are perfectly square before joining frames.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g7-05',
        grade: 'Grade 7',
        subject: 'Languages',
        topic: 'Kiswahili Ngeli za Nomino',
        front: 'Ngeli ya A-WA inajumuisha nomino za viumbe vya aina gani?',
        back: 'Inajumuisha nomino za viumbe hai wote (binadamu, ndege, wanyama, na wadudu).',
        example: 'Mtoto huyu anacheza / Watoto hawa wanacheza; Ndege huyu anaruka / Ndege hawa wanaruka.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      }
    ],
    'Grade 6': [
      {
        id: 'fc-g6-01',
        grade: 'Grade 6',
        subject: 'Mathematics',
        topic: 'Fractions & Percentages',
        front: 'How do you convert the common fraction 3/4 into a percentage?',
        back: 'Multiply the fraction by 100%: (3 / 4) × 100% = 75%.',
        example: '3 divided by 4 is 0.75; 0.75 × 100 = 75%.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g6-02',
        grade: 'Grade 6',
        subject: 'Science & Technology',
        topic: 'Human Digestive System',
        front: 'Where in the human digestive system does digestion of starches begin?',
        back: 'In the mouth (buccal cavity), where the enzyme salivary amylase breaks down starch into maltose.',
        example: 'Chewing plain bread produces a sweet taste as starch turns into maltose.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g6-03',
        grade: 'Grade 6',
        subject: 'Social Studies',
        topic: 'National Symbols of Kenya',
        front: 'What do the four colours on the National Flag of Kenya represent?',
        back: 'Black: The people of Kenya; Red: Blood shed during independence struggle; Green: The rich agricultural land; White: Peace and unity.',
        example: 'The two white fimbriations symbolize eternal peace across communities.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g6-04',
        grade: 'Grade 6',
        subject: 'Agriculture',
        topic: 'Soil Mulching',
        front: 'What are two major benefits of applying organic mulch around growing crops?',
        back: '1. Conserves soil moisture by reducing evaporation;\n2. Suppresses weed growth and enriches soil humus upon decomposing.',
        example: 'Using dry maize stalks or grass clippings around tomato beds.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g6-05',
        grade: 'Grade 6',
        subject: 'Languages',
        topic: 'Kiswahili Vitate',
        front: 'Ni nini tofauti ya maana kati ya maneno vitate "pua" na "bua"?',
        back: '"Pua" ni kiungo cha mwili cha kunusia; "bua" ni shina au bua la mmea kama mhindi au muwa.',
        example: 'Alipiga chafya kupitia puani; Mkulima alikusanya mabua ya mahindi.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      }
    ],
    'Grade 10': [
      {
        id: 'fc-g10-01',
        grade: 'Grade 10',
        subject: 'Mathematics',
        topic: 'Quadratic Functions',
        front: 'What is the Quadratic Formula used to find roots of ax² + bx + c = 0?',
        back: 'x = (-b ± √(b² - 4ac)) / (2a), where (b² - 4ac) is the discriminant.',
        example: 'If discriminant > 0, there are two distinct real roots; if = 0, one repeated root; if < 0, complex roots.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g10-02',
        grade: 'Grade 10',
        subject: 'Physics',
        topic: "Newton's Second Law",
        front: "State Newton's Second Law of Motion in mathematical form.",
        back: 'Resultant Force (F) = mass (m) × acceleration (a) [F = ma]. Force equals the time rate of change of momentum.',
        example: 'A 1,200 kg car accelerating at 3 m/s² requires an engine net force of 3,600 Newtons.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g10-03',
        grade: 'Grade 10',
        subject: 'Chemistry',
        topic: 'The Mole Concept',
        front: "What is Avogadro's constant and what does it define?",
        back: '6.022 × 10²³ particles per mole. One mole of any substance contains exactly this number of elementary entities.',
        example: '1 mole of Carbon-12 has a mass of exactly 12 grams and contains 6.022 × 10²³ carbon atoms.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g10-04',
        grade: 'Grade 10',
        subject: 'Biology',
        topic: 'Cellular Respiration',
        front: 'What is the net ATP yield comparison between aerobic respiration and anaerobic fermentation per glucose molecule?',
        back: 'Aerobic respiration yields approximately 36 to 38 ATP molecules; anaerobic glycolysis yields only 2 ATP molecules.',
        example: 'Aerobic respiration occurs in mitochondria using oxygen as terminal electron acceptor.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      },
      {
        id: 'fc-g10-05',
        grade: 'Grade 10',
        subject: 'Computer Studies',
        topic: 'Algorithms & Computational Complexity',
        front: 'What is the key difference between Linear Search and Binary Search algorithms?',
        back: 'Linear Search checks elements sequentially in O(n) time; Binary Search repeatedly divides a SORTED dataset in half in O(log n) time.',
        example: 'Searching 1,000,000 sorted records takes up to 1,000,000 steps with Linear Search, but at most 20 steps with Binary Search.',
        intervalDays: 1,
        repetitions: 0,
        easeFactor: 2.5
      }
    ],
    'Grade 11': [
      { id: 'fc-g11-01', grade: 'Grade 11', subject: 'Core & Advanced Mathematics', topic: 'Differentiation', front: 'How do you locate stationary points of y = f(x) and classify a local minimum?', back: 'Solve f\'(x) = 0 to find stationary x-values; if f\'\'(x) > 0 at that point, it is a local minimum.', example: 'For y = x² - 8x + 19, dy/dx = 2x - 8 = 0 ⇒ x = 4; d²y/dx² = 2 > 0 (minimum).', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g11-02', grade: 'Grade 11', subject: 'Core & Advanced Mathematics', topic: 'Vectors', front: 'What dot product condition proves two non-zero vectors u and v are perpendicular?', back: 'u · v = u₁v₁ + u₂v₂ = 0 (since cos 90° = 0).', example: '(3, -6) · (4, 2) = 12 - 12 = 0 ⇒ orthogonal.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g11-03', grade: 'Grade 11', subject: 'Biology', topic: 'Osmoregulation', front: 'How does ADH (antidiuretic hormone) conserve water in the human kidney?', back: 'ADH increases water permeability of the distal convoluted tubule and collecting duct, producing smaller volumes of concentrated urine.', example: 'Triggered during dehydration on a hot afternoon in Turkana.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g11-04', grade: 'Grade 11', subject: 'Chemistry', topic: 'Le Chatelier’s Principle', front: 'How does increasing pressure affect N₂(g) + 3H₂(g) ⇌ 2NH₃(g)?', back: 'Equilibrium shifts right toward NH₃ because 4 moles of gas decrease to 2 moles of gas.', example: 'Industrial Haber plants operate around 200 atm to boost ammonia yield.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g11-05', grade: 'Grade 11', subject: 'Physics', topic: 'Internal Resistance', front: 'Write the equation relating battery EMF (E), terminal voltage (V), current (I), and internal resistance (r).', back: 'V = E - Ir (terminal potential difference drops as current increases).', example: '12 V cell with r = 0.5 Ω at 2 A delivers V = 12 - 1 = 11 V.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g11-06', grade: 'Grade 11', subject: 'Computer Studies & ICT', topic: 'Database 3NF', front: 'What defines Third Normal Form (3NF) in relational database design?', back: 'The table is in 2NF and has zero transitive dependencies: every non-key attribute depends solely on the primary key.', example: 'Store class_name in Classes rather than repeating it inside Students.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g11-07', grade: 'Grade 11', subject: 'History & Citizenship', topic: 'EAC Integration', front: 'List the four sequential pillars of East African Community (EAC) integration.', back: '1. Customs Union → 2. Common Market → 3. Monetary Union → 4. Political Federation.', example: 'Established under the EAC Treaty.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g11-08', grade: 'Grade 11', subject: 'Business Studies & Economics', topic: 'Price Elasticity', front: 'How do you calculate Price Elasticity of Demand (PED)?', back: 'PED = |% change in Quantity Demanded ÷ % change in Price|. PED < 1 is inelastic; PED > 1 is elastic.', example: '-5% quantity ÷ +10% price ⇒ PED = 0.5 (inelastic).', intervalDays: 1, repetitions: 0, easeFactor: 2.5 }
    ],
    'Grade 12': [
      { id: 'fc-g12-01', grade: 'Grade 12', subject: 'Advanced & Core Mathematics', topic: 'Definite Integration', front: 'State the Fundamental Theorem of Calculus for evaluating ∫ₐᵇ f(x) dx.', back: 'If F\'(x) = f(x), then ∫ₐᵇ f(x) dx = F(b) - F(a).', example: '∫₀³ (3x² + 2x) dx = [x³ + x²]₀³ = 27 + 9 = 36.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g12-02', grade: 'Grade 12', subject: 'Advanced & Core Mathematics', topic: 'Singular Matrices', front: 'When is a 2×2 matrix M = [[a, b], [c, d]] singular (non-invertible)?', back: 'When its determinant det(M) = ad - bc = 0.', example: '[[5, 3], [4, 2.4]] has det = 12 - 12 = 0 ⇒ singular.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g12-03', grade: 'Grade 12', subject: 'Biology (Advanced)', topic: 'Hardy-Weinberg Equilibrium', front: 'What do p², 2pq, and q² represent in the Hardy-Weinberg equation p² + 2pq + q² = 1?', back: 'p² = homozygous dominant, 2pq = heterozygous carriers, q² = homozygous recessive genotype frequencies.', example: 'If q² = 0.16, q = 0.4, p = 0.6, so carriers 2pq = 0.48 (48%).', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g12-04', grade: 'Grade 12', subject: 'Chemistry (Advanced)', topic: 'Electrochemistry', front: 'How is standard cell EMF (E°cell) calculated from half-cell reduction potentials?', back: 'E°cell = E°(cathode / reduced) - E°(anode / oxidised). Positive E°cell indicates a spontaneous galvanic cell.', example: 'Daniell cell: +0.34 - (-0.76) = +1.10 V.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g12-05', grade: 'Grade 12', subject: 'Physics (Advanced)', topic: 'Photoelectric Effect', front: 'State Einstein’s photoelectric equation and what happens if frequency f < threshold f₀.', back: 'KE_max = hf - φ. If f < f₀, zero photoelectrons are emitted regardless of light intensity.', example: 'Proves light energy is quantised in discrete photons E = hf.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g12-06', grade: 'Grade 12', subject: 'Computer Science & Systems', topic: 'Password Security', front: 'Why are passwords stored as salted one-way cryptographic hashes instead of reversible encryption?', back: 'Salted hashes cannot be decrypted even if the database is breached, and unique per-user salts prevent rainbow-table lookups.', example: 'PBKDF2, scrypt, and Argon2 are standard password KDFs.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g12-07', grade: 'Grade 12', subject: 'Economics & Strategic Management', topic: 'Monetary Policy', front: 'How does raising the Central Bank Rate (CBR) help control inflation in Kenya?', back: 'Higher borrowing rates slow commercial credit expansion and cool aggregate demand, easing upward price pressure.', example: 'Set by the Monetary Policy Committee of the Central Bank of Kenya.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
      { id: 'fc-g12-08', grade: 'Grade 12', subject: 'Kiswahili Kipevu na Fasihi', topic: 'Nadharia za Uhakiki', front: 'Nadharia ya Umaksi huchambua nini katika riwaya ya Kiswahili?', back: 'Huchambua migogoro ya matabaka ya kiuchumi, umiliki wa rasilimali, na athari za unyonyaji kwa wahusika.', example: 'Hutumiwa kulinganisha matabaka ya matajiri na wafanyakazi katika fasihi.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 }
    ]
  };

  const _lessonContentMod = (typeof require === 'function' && typeof module === 'object' && module.exports)
    ? (() => { try { return require('./curriculum_lesson_content'); } catch (_e) { return null; } })()
    : null;

  function getGradeFlashcards(grade = 'Grade 8') {
    const norm = normalizeGrade(grade);
    const ACTIVE_GRADES = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
    if (!ACTIVE_GRADES.includes(norm)) {
      return [];
    }
    const base = Array.isArray(GRADE_FLASHCARDS_DB[norm]) ? GRADE_FLASHCARDS_DB[norm] : [];
    const extra = (_lessonContentMod && Array.isArray(_lessonContentMod.SUPPLEMENTAL_GRADE_FLASHCARDS?.[norm]))
      ? _lessonContentMod.SUPPLEMENTAL_GRADE_FLASHCARDS[norm]
      : [];
    const seen = new Set();
    const merged = [];
    for (const fc of [...base, ...extra]) {
      if (!fc || seen.has(fc.id)) continue;
      seen.add(fc.id);
      merged.push(fc);
    }
    const today = new Date().toISOString().split('T')[0];
    return JSON.parse(JSON.stringify(merged)).map(fc => {
      fc.nextReviewDate = today;
      fc.repetitions = 0;
      return fc;
    });
  }

  function getStructuredLessonsForSubject(grade = 'Grade 8', subjectIdOrName = '', pathway = null) {
    const norm = normalizeGrade(grade);
    const ACTIVE_GRADES = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
    if (!ACTIVE_GRADES.includes(norm)) {
      return { success: false, unsupportedGrade: true, grade: norm, lessons: [], error: `Unsupported grade "${norm}". Myro supports Grades 1 to 12.` };
    }
    const areas = (['Grade 10', 'Grade 11', 'Grade 12'].includes(norm) && !pathway)
      ? (() => {
          const m = new Map();
          for (const pw of [null, 'STEM', 'Social Sciences', 'Arts & Sports Science']) {
            for (const la of getLearningAreasForGrade(norm, pw) || []) {
              if (la && !m.has(la.id)) m.set(la.id, la);
            }
          }
          return Array.from(m.values());
        })()
      : (getLearningAreasForGrade(norm, pathway) || []);

    const q = String(subjectIdOrName || '').trim().toLowerCase();
    const matchedAreas = q
      ? areas.filter(a => String(a.id || '').toLowerCase() === q || String(a.name || '').toLowerCase().includes(q))
      : areas;

    const lessons = [];
    for (const area of matchedAreas) {
      for (const strand of (area.strands || [])) {
        const subs = strand.subStrands || strand.lessons || [];
        subs.forEach((sub, idx) => {
          if (_lessonContentMod && typeof _lessonContentMod.buildStructuredLesson === 'function') {
            lessons.push(_lessonContentMod.buildStructuredLesson(norm, area, strand, sub, idx));
          } else {
            const subName = typeof sub === 'string' ? sub : (sub?.name || sub?.title || `Lesson ${idx + 1}`);
            lessons.push({
              lessonId: `${norm}-${area.id}-${strand.id || idx}-${idx}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
              title: subName,
              grade: norm,
              subjectId: area.id,
              subjectName: area.name,
              strandTitle: strand.title,
              learningObjectives: [sub?.outcome || `Master ${subName}`]
            });
          }
        });
      }
    }
    return { success: true, grade: norm, count: lessons.length, lessons };
  }

  /**
   * Authoritative Curriculum Coverage Report (Phase 4)
   * Measures actual verified subjects, strands, sub-strands, learning outcomes & static bank counts per Grade 1–12.
   */
  function generateCurriculumCoverageReport() {
    let cfg = null;
    let qb = null;
    try { if (typeof require === 'function') cfg = require('./kenyan_curriculum_config.js'); } catch (_) {}
    try { if (typeof require === 'function') qb = require('./kicd_quiz_bank.js'); } catch (_) {}
    const pool = (qb && typeof qb.buildUnifiedStaticPool === 'function') ? qb.buildUnifiedStaticPool() : [];
    const poolByGrade = {};
    for (const q of pool) {
      const g = normalizeGrade(q.grade);
      poolByGrade[g] = (poolByGrade[g] || 0) + 1;
    }

    const gradeRows = [];
    for (let g = 1; g <= 12; g++) {
      const gradeLabel = `Grade ${g}`;
      const isSenior = g >= 10;
      const areas = isSenior
        ? (() => {
            const m = new Map();
            for (const pw of ['STEM', 'Social Sciences', 'Arts & Sports Science']) {
              for (const a of (getLearningAreasForGrade(gradeLabel, pw) || [])) {
                if (a && !m.has(a.id)) m.set(a.id, a);
              }
            }
            return Array.from(m.values());
          })()
        : (getLearningAreasForGrade(gradeLabel) || []);

      let strandCount = 0;
      let subStrandCount = 0;
      let outcomeCount = 0;
      const subjectNames = [];
      for (const a of areas) {
        subjectNames.push(a.name);
        for (const st of (a.strands || [])) {
          strandCount++;
          const subs = st.subStrands || st.lessons || [];
          subStrandCount += subs.length;
          for (const sub of subs) {
            if (sub && (sub.outcome || sub.learningObjective)) outcomeCount++;
          }
        }
      }
      const meta = cfg ? cfg.getGradeMeta(gradeLabel) : null;
      gradeRows.push({
        gradeId: `grade_${g}`,
        grade: gradeLabel,
        educationLevel: meta ? meta.educationLevel : (g <= 3 ? 'Lower Primary' : g <= 6 ? 'Upper Primary' : g <= 9 ? 'Junior School' : 'Senior School'),
        requiresPathway: isSenior,
        verifiedSubjectsInEngine: areas.length,
        subjects: subjectNames,
        strandsCount: strandCount,
        subStrandsCount: subStrandCount,
        learningOutcomesCount: outcomeCount,
        staticBankQuestionsCount: poolByGrade[gradeLabel] || 0,
        coverageStatus: (areas.length > 0 && subStrandCount > 0 && (poolByGrade[gradeLabel] || 0) >= 25)
          ? 'active_core_verified_needs_specialist_review'
          : 'partial_expanding'
      });
    }

    const seniorCatalog = cfg ? cfg.SENIOR_SUBJECT_CATALOG : [];
    return {
      generatedAt: new Date().toISOString(),
      configVersion: cfg ? cfg.CONFIG_VERSION : 'KICD-CBE-2026.2',
      officialSources: cfg ? cfg.OFFICIAL_SOURCES : [],
      totalGradesSupported: gradeRows.length,
      totalStaticBankQuestions: pool.length,
      seniorSchoolCatalog: {
        pathwaysCount: cfg ? cfg.SENIOR_PATHWAYS.length : 3,
        tracksCount: cfg ? cfg.SENIOR_PATHWAYS.reduce((s, p) => s + p.tracks.length, 0) : 10,
        totalCatalogSubjects: seniorCatalog.length,
        curatedLessonsAndBankCount: seniorCatalog.filter(s => s.contentStatus === 'curated_lessons_and_bank').length,
        catalogRegisteredExpandingCount: seniorCatalog.filter(s => s.contentStatus !== 'curated_lessons_and_bank').length,
        approvedCombinationsCount: cfg ? cfg.APPROVED_SUBJECT_COMBINATIONS.length : 0
      },
      grades: gradeRows
    };
  }

  return {
    CURRICULUM_SPEC,
    EDUCATION_STAGES,
    LEARNING_AREAS_DB,
    LEARNING_AREAS,
    EXAMINATION_PREP_MODULES,
    ACHIEVEMENT_BADGES,
    GRADE_FLASHCARDS_DB,
    SUPPORTED_TEACHER_GRADES,
    isTeacherGradeSupported,
    getGradeFlashcards,
    getStructuredLessonsForSubject,
    generateCurriculumCoverageReport,
    normalizeGrade,
    getEducationStageForGrade,
    getLearningAreasForGrade,
    getLearningAreaById,
    getExamPrepModulesForGrade,
    getAllExamPrepModules,
    getCurriculumSummary
  };
});

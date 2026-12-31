// Myro Educational Platform — Official Kenyan Competency-Based Education (CBE / CBC) Question Bank
// Sourced from KICD (Kenya Institute of Curriculum Development) & KNEC (Kenya National Examinations Council)
// Aligned with the 2-6-3-3 structure: Upper Primary (KPSEA), Junior School (Grades 7-9 & KJSEA), Senior Secondary
// Formats: Multiple-Choice (MCQ), Multi-Select, True/False, Numerical, Short-Answer, Fill-in-Blank, Matching, Ordering, Written Rubrics

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const bank = factory(require('./assessment_engine.js'));
    try {
      const kicdBank = require('./kicd_quiz_bank.js');
      const legacyStatic = Array.isArray(bank.STATIC_QUESTIONS) ? [...bank.STATIC_QUESTIONS] : [];
      const legacyGenerators = Array.isArray(bank.PROCEDURAL_GENERATORS) ? bank.PROCEDURAL_GENERATORS : [];
      const unifiedStatic = kicdBank.buildUnifiedStaticPool(legacyStatic);

      // Update exported bank collections in-place cleanly without breaking references
      bank.STATIC_QUESTIONS.length = 0;
      for (const q of unifiedStatic) bank.STATIC_QUESTIONS.push(q);
      if (Array.isArray(bank.QUESTION_BANK) && bank.QUESTION_BANK !== bank.STATIC_QUESTIONS) {
        bank.QUESTION_BANK.length = 0;
        for (const q of unifiedStatic) bank.QUESTION_BANK.push(q);
      }

      bank.getQuestions = function getKicdFilteredQuestions(filter = {}) {
        const gNorm = filter.grade ? kicdBank.normalizeGradeLabel(filter.grade) : null;
        const sKey = filter.subject ? kicdBank.canonicalSubjectKey(filter.subject) : 'all';
        const tNorm = filter.type ? kicdBank.normalizeQuestionType(filter.type) : null;
        return unifiedStatic.filter(q => {
          if (gNorm && q.grade !== gNorm) return false;
          if (sKey !== 'all' && !kicdBank.subjectsMatchForGrade(filter.subject, q.subject, q.grade)) return false;
          if (tNorm && q.type !== tNorm && q.questionFormat !== tNorm) return false;
          if (filter.strand && q.strand && !q.strand.toLowerCase().includes(String(filter.strand).toLowerCase())) return false;
          return true;
        });
      };

      bank.generateRandomQuizQuestions = function generateKicdQuizQuestionsWrapper(options = {}) {
        const requestedCount = parseInt(options.count || options.questionCount || 5, 10) || 5;
        const result = kicdBank.generateKicdQuizQuestions(options, legacyStatic, legacyGenerators);
        const list = Array.isArray(result) ? result : (Array.isArray(result?.questions) ? result.questions : []);
        if (list.length === 0) {
          return {
            success: false,
            error: `Insufficient questions in question bank for ${options.grade || 'selected grade'} (${options.subject || 'All'}). 0 matching questions found.`,
            count: 0,
            availableCount: 0,
            grade: options.grade || 'Grade 8',
            subject: options.subject || 'All',
            questions: []
          };
        }
        return {
          success: true,
          count: list.length,
          availableCount: list.length,
          requestedCount,
          warning: list.length < requestedCount
            ? `Returned ${list.length} unique matching questions (fewer than ${requestedCount} requested).`
            : null,
          grade: options.grade || 'Grade 8',
          subject: options.subject || 'All',
          questions: list
        };
      };

      bank.getCurriculumOptions = function getKicdCurriculumOptionsWrapper(grade = 'Grade 8', subject = 'All', pathway = 'STEM') {
        return kicdBank.getKicdCurriculumOptions(grade, subject, pathway, legacyStatic);
      };
    } catch (e) {
      console.warn('KICD Quiz Bank integration fallback:', e.message);
    }
    module.exports = bank;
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
    {
      "id": "ke-math-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Numbers & Operations",
      "subStrand": "Integers & Signs",
      "difficulty": "Foundation",
      "type": "numerical",
      "prompt": "Evaluate the arithmetic integer expression: (-18) + (+7) - (-12).",
      "correctAnswer": "1",
      "acceptedAnswers": [
        "1",
        "+1",
        "1.0"
      ],
      "hint": "Remember that subtracting a negative number is equivalent to adding a positive: -(-12) = +12.",
      "explanation": "(-18) + 7 = -11. Then -11 - (-12) = -11 + 12 = 1.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Applies rules of signs when computing with integers."
      }
    },
    {
      "id": "ke-math-g7-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Algebra",
      "subStrand": "Simplifying Algebraic Expressions",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Simplify the algebraic expression by collecting like terms: 5x + 3y - 2x + 4y.",
      "options": [
        "3x + 7y",
        "7x + 7y",
        "3x - y",
        "10xy"
      ],
      "correctIndex": 0,
      "correctAnswer": "3x + 7y",
      "wrongExplanations": [
        "",
        "Incorrect: You added 5x and 2x instead of subtracting 2x.",
        "Incorrect: 3y + 4y = 7y, not -y.",
        "Incorrect: Terms with different variables (x and y) cannot be combined into a single term."
      ],
      "hint": "Group terms containing x together: (5x - 2x), and terms containing y together: (3y + 4y).",
      "explanation": "(5x - 2x) + (3y + 4y) = 3x + 7y.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Simplifies algebraic expressions by combining like terms."
      }
    },
    {
      "id": "ke-sci-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Inquiry & Safety",
      "subStrand": "Laboratory Safety & Equipment",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which piece of laboratory glassware is specifically designed for accurately measuring a fixed single volume of liquid (such as exactly 25.0 cm³) during titrations?",
      "options": [
        "Volumetric Pipette",
        "Beaker",
        "Conical Flask",
        "Test Tube"
      ],
      "correctIndex": 0,
      "correctAnswer": "Volumetric Pipette",
      "wrongExplanations": [
        "",
        "Incorrect: Beakers are designed for mixing and rough volume approximations, not accurate measurement.",
        "Incorrect: Conical flasks hold titration reactions, their volume markings are only approximate.",
        "Incorrect: Test tubes are for small qualitative test reactions."
      ],
      "hint": "A pipette has a single calibration line etched around its narrow neck for delivering exact volumes.",
      "explanation": "A volumetric pipette is calibrated to deliver an exact specified volume of liquid (e.g. 25.0 cm³ ± 0.05 cm³) with high analytical precision.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Identifies and selects appropriate laboratory apparatus."
      }
    },
    {
      "id": "ke-sci-g7-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Chemical Sciences",
      "subStrand": "Separation of Mixtures",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Which method is best suited for separating a mixture of common table salt and sand?",
      "options": [
        "Add water to dissolve the salt, filter out the insoluble sand, then evaporate the water to recover salt crystals",
        "Sublimation by heating the mixture directly",
        "Using a strong magnet",
        "Chromatography with ethanol"
      ],
      "correctIndex": 0,
      "correctAnswer": "Add water to dissolve the salt, filter out the insoluble sand, then evaporate the water to recover salt crystals",
      "wrongExplanations": [
        "",
        "Incorrect: Neither salt nor sand sublimes upon heating.",
        "Incorrect: Neither salt nor sand possesses magnetic properties.",
        "Incorrect: Chromatography separates dissolved dyes or pigments, not solid sand from salt."
      ],
      "hint": "Salt is soluble in water while sand is completely insoluble.",
      "explanation": "Dissolving takes advantage of the difference in solubility. The sand is retained on the filter paper as residue, while the salt solution (filtrate) is heated until water evaporates, leaving solid salt crystals.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Designs separation procedures based on physical properties."
      }
    },
    {
      "id": "ke-soc-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "Physical Environment",
      "subStrand": "Weather & Climate Elements",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which meteorological instrument is used to determine the exact DIRECTION from which the wind is blowing?",
      "options": [
        "Wind Vane",
        "Anemometer",
        "Hygrometer",
        "Barometer"
      ],
      "correctIndex": 0,
      "correctAnswer": "Wind Vane",
      "wrongExplanations": [
        "",
        "Incorrect: An anemometer measures wind SPEED in knots or km/h, not direction.",
        "Incorrect: A hygrometer measures relative humidity in the atmosphere.",
        "Incorrect: A barometer measures atmospheric air pressure."
      ],
      "hint": "A wind vane has an arrow or tail that rotates freely on an axis and points into the oncoming wind.",
      "explanation": "A wind vane indicates wind direction. Winds are named after the direction from which they blow (e.g., an easterly wind blows FROM the east TOWARDS the west).",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Identifies weather observation instruments and their uses."
      }
    },
    {
      "id": "ke-agri-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Crop Production",
      "subStrand": "Nursery Management",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Why are tiny horticultural seeds (such as tomatoes and cabbages) first raised in a nursery bed before transplanting to the main field?",
      "options": [
        "To provide specialized care, moisture control, and protection against pests and harsh weather during early delicate growth",
        "To prevent the seeds from germinating too quickly",
        "Because horticultural seeds cannot grow in ordinary outdoor soil",
        "To eliminate the need for any subsequent field irrigation"
      ],
      "correctIndex": 0,
      "correctAnswer": "To provide specialized care, moisture control, and protection against pests and harsh weather during early delicate growth",
      "wrongExplanations": [
        "",
        "Incorrect: Rapid, uniform germination is desired and supported in a nursery.",
        "Incorrect: Seedlings will eventually grow in main field soil.",
        "Incorrect: Transplanted crops still require regular watering in the field."
      ],
      "hint": "Small seeds produce delicate seedlings that need shading, uniform watering, and protection from heavy downpours.",
      "explanation": "Raising delicate seeds in nurseries allows intense management in a compact space (shading, mulching, watering with fine-rose cans, pest control), ensuring healthy root system development before field transplanting.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Explains nursery management practices for small-seeded crops."
      }
    },
    {
      "id": "ke-swa-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Kiswahili",
      "subjectKey": "kiswahili",
      "strand": "Sarufi",
      "subStrand": "Ngeli za Nomino",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Chagua sentensi iliyowekwa katika umoja na upatanisho sahihi wa ngeli ya A-WA:",
      "options": [
        "Mwanafunzi mwenye bidii amefaulu mtihani",
        "Mwanafunzi lenye bidii limefaulu mtihani",
        "Wanafunzi wenye bidii wamefaulu mtihani",
        "Mwanafunzi kile chenye bidii kimefaulu mtihani"
      ],
      "correctIndex": 0,
      "correctAnswer": "Mwanafunzi mwenye bidii amefaulu mtihani",
      "wrongExplanations": [
        "",
        "Incorrect: 'lenye' na 'limefaulu' ni upatanisho wa ngeli ya LI-YA.",
        "Incorrect: Sentensi hii iko katika wingi, swali limeomba sentensi iliyo katika umoja.",
        "Incorrect: 'kile' na 'kimefaulu' ni viambishi vya ngeli ya KI-VI."
      ],
      "hint": "Kiambishi cha ngeli ya A-WA katika umoja ni 'm-/mw-' na kitenzi 'a-'.",
      "explanation": "Nomino 'mwanafunzi' ni kiumbe hai katika ngeli ya A-WA. Katika umoja, kivumishi kinachukua kiambishi 'mw-' (mwenye) na kitenzi kinachukua 'a-' (amefaulu).",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Anatumia upatanisho wa kisarufi wa ngeli ya A-WA ipasavyo."
      }
    },

    {
      "id": "ke-math-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Algebra",
      "subStrand": "Simultaneous Linear Equations",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Solve the simultaneous equations:\n2x + y = 7\nx - y = 2\n\nWhat are the values of x and y?",
      "options": [
        "x = 3, y = 1",
        "x = 2, y = 3",
        "x = 4, y = -1",
        "x = 1, y = 5"
      ],
      "correctIndex": 0,
      "correctAnswer": "x = 3, y = 1",
      "wrongExplanations": [
        "",
        "Incorrect: 2(2) + 3 = 7, but 2 - 3 = -1 ≠ 2.",
        "Incorrect: 2(4) + (-1) = 7, but 4 - (-1) = 5 ≠ 2.",
        "Incorrect: 2(1) + 5 = 7, but 1 - 5 = -4 ≠ 2."
      ],
      "hint": "Add the two equations together: (2x + y) + (x - y) = 7 + 2 => 3x = 9.",
      "explanation": "Adding both equations eliminates y: (2x + x) + (y - y) = 7 + 2 => 3x = 9 => x = 3. Substituting x = 3 into x - y = 2 gives 3 - y = 2 => y = 1.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Solves simultaneous linear equations by elimination."
      }
    },
    {
      "id": "ke-math-g9-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Algebra",
      "subStrand": "Quadratic Expressions",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Factorise completely the quadratic trinomial: x² + 7x + 12.",
      "options": [
        "(x + 3)(x + 4)",
        "(x + 2)(x + 6)",
        "(x + 1)(x + 12)",
        "(x - 3)(x - 4)"
      ],
      "correctIndex": 0,
      "correctAnswer": "(x + 3)(x + 4)",
      "wrongExplanations": [
        "",
        "Incorrect: (x + 2)(x + 6) expands to x² + 8x + 12, not 7x.",
        "Incorrect: (x + 1)(x + 12) expands to x² + 13x + 12.",
        "Incorrect: (x - 3)(x - 4) expands to x² - 7x + 12 with negative middle term."
      ],
      "hint": "Find two factors of 12 that add up to 7: 3 and 4.",
      "explanation": "We seek two numbers whose product is 12 and sum is 7. The factors 3 and 4 satisfy 3 × 4 = 12 and 3 + 4 = 7. Thus x² + 7x + 12 = (x + 3)(x + 4).",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Factorises quadratic trinomials with unit leading coefficient."
      }
    },
    {
      "id": "ke-math-g9-03",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Geometry & Measurement",
      "subStrand": "Trigonometry",
      "difficulty": "Advanced",
      "type": "multiple-choice",
      "prompt": "In a right-angled triangle ABC with angle B = 90°, the side opposite angle A is 6 cm and the side adjacent to angle A is 8 cm. What is the value of tan(A)?",
      "options": [
        "0.75 (or 3/4)",
        "1.33 (or 4/3)",
        "0.60 (or 3/5)",
        "0.80 (or 4/5)"
      ],
      "correctIndex": 0,
      "correctAnswer": "0.75 (or 3/4)",
      "wrongExplanations": [
        "",
        "Incorrect: 4/3 is adjacent / opposite (cotangent), not tangent.",
        "Incorrect: 3/5 is opposite / hypotenuse (sine).",
        "Incorrect: 4/5 is adjacent / hypotenuse (cosine)."
      ],
      "hint": "Recall the mnemonic TOA: tan(θ) = opposite / adjacent.",
      "explanation": "tan(A) = opposite / adjacent = 6 / 8 = 3 / 4 = 0.75.",
      "competencyDescriptor": {
        "level": "Exceeding Expectations (EE)",
        "rubric": "Applies basic trigonometric ratios in right-angled triangles."
      }
    },
    {
      "id": "ke-math-g9-04",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Numbers & Business",
      "subStrand": "Commercial Arithmetic",
      "difficulty": "Intermediate",
      "type": "numerical",
      "prompt": "A micro-finance group in Kisumu deposited KES 20,000 in a savings account earning compound interest at 10% per annum. What is the total amount in KES in the account at the end of 2 years?",
      "correctAnswer": "24200",
      "acceptedAnswers": [
        "24200",
        "24,200",
        "KES 24200",
        "24200 KES",
        "24200.00"
      ],
      "hint": "Use formula A = P(1 + r/100)^n. Year 1 amount = 20,000 × 1.10 = 22,000. Then multiply Year 1 by 1.10.",
      "explanation": "Year 1 interest = 10% of 20,000 = 2,000, bringing balance to 22,000. Year 2 interest = 10% of 22,000 = 2,200. Total amount = 22,000 + 2,200 = KES 24,200.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Calculates compound interest on financial investments."
      }
    },
    {
      "id": "ke-sci-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Chemical Sciences",
      "subStrand": "Atomic Structure & Chemical Bonding",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Which statement accurately describes how non-metal atoms bond covalently in a water molecule (H₂O)?",
      "options": [
        "Oxygen shares pairs of electrons with two Hydrogen atoms to achieve a stable octet",
        "Oxygen transfers an electron completely to each Hydrogen atom",
        "Hydrogen atoms form metallic lattices with Oxygen",
        "Oxygen loses two protons to Hydrogen nuclei"
      ],
      "correctIndex": 0,
      "correctAnswer": "Oxygen shares pairs of electrons with two Hydrogen atoms to achieve a stable octet",
      "wrongExplanations": [
        "",
        "Incorrect: Complete transfer of electrons occurs in ionic bonding, not covalent bonding between non-metals.",
        "Incorrect: Metallic bonding occurs exclusively among metal atoms.",
        "Incorrect: Chemical reactions involve valence electrons, never transfer of protons from the nucleus."
      ],
      "hint": "Covalent bonds involve electron SHARING between non-metallic elements.",
      "explanation": "Non-metal atoms share valence electrons to attain stable outer electron shells. In H₂O, one Oxygen atom shares one electron pair with each of two Hydrogen atoms, giving Oxygen 8 valence electrons and each Hydrogen 2.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Explains electron configuration and covalent bonding mechanisms."
      }
    },
    {
      "id": "ke-sci-g9-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Physical Sciences",
      "subStrand": "Light & Optics",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "According to the Law of Reflection, when a beam of light strikes a plane mirror with an angle of incidence of 35°, what is the angle of reflection?",
      "options": [
        "35°",
        "55°",
        "70°",
        "90°"
      ],
      "correctIndex": 0,
      "correctAnswer": "35°",
      "wrongExplanations": [
        "",
        "Incorrect: 55° is the glancing angle with the mirror surface (90° - 35°), not the angle of reflection.",
        "Incorrect: 70° is the total angle between incident and reflected rays.",
        "Incorrect: 90° is the angle of the normal perpendicular to the mirror."
      ],
      "hint": "The First Law of Reflection states: The angle of incidence is strictly equal to the angle of reflection (i = r).",
      "explanation": "By the law of reflection, the angle of reflection measured between the reflected ray and the normal is exactly equal to the angle of incidence: r = i = 35°.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Applies laws of reflection on plane optical surfaces."
      }
    },
    {
      "id": "ke-sci-g9-03",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Biological Sciences",
      "subStrand": "Human Reproduction & Genetics",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "What is the biological term for the observable physical characteristics of an organism resulting from the interaction of its genetic code with the environment?",
      "options": [
        "Phenotype",
        "Genotype",
        "Allele",
        "Chromosome"
      ],
      "correctIndex": 0,
      "correctAnswer": "Phenotype",
      "wrongExplanations": [
        "",
        "Incorrect: Genotype refers to the internal genetic constitution (the specific allele pairs).",
        "Incorrect: An allele is an alternative form of a specific gene.",
        "Incorrect: A chromosome is the thread-like structure of nucleic acids carrying genes."
      ],
      "hint": "Pheno- comes from the Greek for 'showing' or 'appearing' (physical traits).",
      "explanation": "The phenotype is the composite of an organism's observable characteristics or traits (e.g. eye colour, height, seed shape), whereas genotype is the underlying genetic makeup.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Distinguishes between phenotypic traits and genotypic inheritance."
      }
    },
    {
      "id": "ke-soc-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "Governance & Democracy",
      "subStrand": "Devolution & County Governments",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Under Chapter 11 of the Constitution of Kenya (2010), what is the primary constitutional mandate of a County Assembly?",
      "options": [
        "To enact county legislation, approve county budgets, and exercise oversight over county executive organs",
        "To command the Kenya Defence Forces within the county borders",
        "To collect international customs import tariffs",
        "To appoint Supreme Court judges"
      ],
      "correctIndex": 0,
      "correctAnswer": "To enact county legislation, approve county budgets, and exercise oversight over county executive organs",
      "wrongExplanations": [
        "",
        "Incorrect: National defence is an exclusive function of the National Government under the Commander-in-Chief.",
        "Incorrect: International trade and customs tariffs are reserved exclusively for the National Government (KRA).",
        "Incorrect: Judicial Service Commission and the President handle superior court appointments."
      ],
      "hint": "The County Assembly is the legislative and oversight branch of each of the 47 county governments.",
      "explanation": "Article 185 of the Kenyan Constitution establishes that legislative authority of a county is vested in and exercised by its County Assembly, which passes local county laws, approves the County Integrated Development Plan (CIDP), and oversees the County Executive Committee.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Explains functions of devolved county governance structures."
      }
    },
    {
      "id": "ke-soc-g9-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "Regional & Continental Integration",
      "subStrand": "East African Community & African Union",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Which pillar of East African Community (EAC) regional integration guarantees the free movement of goods, labour, services, and capital across member partner states?",
      "options": [
        "The EAC Common Market Protocol",
        "The East African Monetary Union",
        "The Political Federation Treaty",
        "The Intergovernmental Authority on Development (IGAD)"
      ],
      "correctIndex": 0,
      "correctAnswer": "The EAC Common Market Protocol",
      "wrongExplanations": [
        "",
        "Incorrect: The Monetary Union aims for a single regional currency, not the four freedoms of movement.",
        "Incorrect: The Political Federation is the ultimate envisaged final stage of EAC integration.",
        "Incorrect: IGAD is a separate regional development organization for the Horn of Africa."
      ],
      "hint": "The Common Market is the second milestone in EAC integration, entered into force in July 2010.",
      "explanation": "The EAC Common Market Protocol established four key economic freedoms: free movement of goods, free movement of persons, free movement of workers, and the right of establishment and residence.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Evaluates economic integration milestones of the East African Community."
      }
    },
    {
      "id": "ke-agri-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Agribusiness & Farm Economics",
      "subStrand": "Enterprise Budgeting & Profitability",
      "difficulty": "Intermediate",
      "type": "numerical",
      "prompt": "A poultry farmer in Kiambu harvested 500 crates of eggs and sold each crate at KES 350. The total variable costs (feed, vaccines) were KES 110,000 and fixed overheads were KES 25,000. Calculate the net farm profit in KES from this enterprise.",
      "correctAnswer": "40000",
      "acceptedAnswers": [
        "40000",
        "40,000",
        "KES 40000",
        "40000 KES",
        "40000.00"
      ],
      "hint": "Total Revenue = 500 × 350 = KES 175,000. Total Costs = 110,000 + 25,000 = KES 135,000. Subtract Costs from Revenue.",
      "explanation": "Total Gross Revenue = 500 crates × KES 350 = KES 175,000. Total Production Costs = Variable Costs (110,000) + Fixed Costs (25,000) = KES 135,000. Net Profit = 175,000 - 135,000 = KES 40,000.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Constructs enterprise budgets and evaluates net agricultural returns."
      }
    },
    {
      "id": "ke-agri-g9-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Crop Production & Environmental Conservation",
      "subStrand": "Gully Reclamation & Water Harvesting",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Which structural barrier is constructed across a steep, active erosion gully using wire mesh filled with stones to slow runoff and trap sediment?",
      "options": [
        "Gabion check-dam",
        "Trash line",
        "Grass strip",
        "Cover crop"
      ],
      "correctIndex": 0,
      "correctAnswer": "Gabion check-dam",
      "wrongExplanations": [
        "",
        "Incorrect: Trash lines are biological barriers formed by piling crop residues along contours in gently sloping fields.",
        "Incorrect: Grass strips are vegetated bands, insufficient alone for arresting violent gully floor torrents.",
        "Incorrect: Cover crops prevent sheet erosion on topsoil, not deep gully formation."
      ],
      "hint": "Gabions are heavy wire-mesh cages filled with stones or ballast placed across gully channels.",
      "explanation": "Gabion check-dams consist of heavy-duty galvanized wire boxes filled with rocks placed across gullies. They dissipate the kinetic energy of gully torrents and retain eroded topsoil until vegetation can establish.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Selects mechanical and biological structures for gully stabilization."
      }
    },
    {
      "id": "ke-swa-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Kiswahili",
      "subjectKey": "kiswahili",
      "strand": "Fasihi Simulizi na Ushairi",
      "subStrand": "Mbinu za Lugha",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Soma sentensi ifuatayo: 'Mwanariadha yule ni upepo uwanjani.' Mbinu gani ya kifasihi imetumika katika sentensi hii?",
      "options": [
        "Istiari (Metaphor)",
        "Tashbihi (Simile)",
        "Tashhisi (Personification)",
        "Mjalizo (Hyperbole)"
      ],
      "correctIndex": 0,
      "correctAnswer": "Istiari (Metaphor)",
      "wrongExplanations": [
        "",
        "Incorrect: Tashbihi hutumia maneno ya mfanano kama 'kama', 'mfano wa', au 'mithili ya'.",
        "Incorrect: Tashhisi huvisaidia vitu visivyo na uhai sifa za binadamu.",
        "Incorrect: Mjalizo (chuku) hutia chumvi mno kuliko kawaida, lakini hapa ni ulinganisho wa moja kwa moja."
      ],
      "hint": "Istiari inalinganisha kitu kimoja na kingine moja kwa moja bila kutumia maneno kama 'kama'.",
      "explanation": "Istiari ni tamathali ya usemi inayolinganisha vitu viwili moja kwa moja bila kiunganishi cha mfanano. Sentensi inasema yeye 'ni upepo' moja kwa moja badala ya 'kama upepo'.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Anatambua na kubainisha tamathali za usemi katika kazi za kifasihi."
      }
    },
    {
      "id": "ke-swa-g9-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Kiswahili",
      "subjectKey": "kiswahili",
      "strand": "Sarufi na Matumizi ya Lugha",
      "subStrand": "Uchambuzi wa Sentensi",
      "difficulty": "Advanced",
      "type": "multiple-choice",
      "prompt": "Sentensi ifuatayo imeundwa kwa mtindo gani wa kisintaksia: 'Ingawa mvua ilinyesha kwa wingi, wakulima hawakusita kupanda mbegu shambani'?",
      "options": [
        "Sentensi changamano (yenye kishazi tegemezi na kishazi kikuu)",
        "Sentensi sahili (yenye kishazi kikuu kimoja tu)",
        "Sentensi ambatano (iliyounganishwa kwa viunganishi vya uratibu)",
        "Sentensi vunjifu"
      ],
      "correctIndex": 0,
      "correctAnswer": "Sentensi changamano (yenye kishazi tegemezi na kishazi kikuu)",
      "wrongExplanations": [
        "",
        "Incorrect: Sentensi sahili ina kitenzi kimoja kikuu na wazo moja kamili bila utegemezi.",
        "Incorrect: Sentensi ambatano huunganisha sentensi mbili sahili kwa kiunganishi kama 'na', 'lakini'.",
        "Incorrect: Sentensi vunjifu haina kielezi cha maana au haijakamilika."
      ],
      "hint": "Sentensi changamano huwa na kishazi tegemezi kilichoanzishwa na 'ingawa' na kishazi kikuu kinachojitegemea.",
      "explanation": "Sentensi changamano huwa na angalau kishazi kimoja huru/kikuu na kishazi kimoja tegemezi kilichoanzishwa na neno la masharti au utegemezi kama 'ingawa', 'ijapokuwa', au kirejeshi.",
      "competencyDescriptor": {
        "level": "Exceeding Expectations (EE)",
        "rubric": "Anachambua miundo mbalimbali ya sentensi changamano na ambatano."
      }
    },
    {
      "id": "ke-eng-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "English",
      "subjectKey": "english",
      "strand": "Grammar & Syntax",
      "subStrand": "Active and Passive Voice",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Transform the following active sentence into the passive voice: 'The Kenya National Examinations Council administered the candidate assessment.'",
      "options": [
        "The candidate assessment was administered by the Kenya National Examinations Council.",
        "The candidate assessment had been administering by the Kenya National Examinations Council.",
        "The candidate assessment is administered by the Kenya National Examinations Council.",
        "The Kenya National Examinations Council was administered by the candidate assessment."
      ],
      "correctIndex": 0,
      "correctAnswer": "The candidate assessment was administered by the Kenya National Examinations Council.",
      "wrongExplanations": [
        "",
        "Incorrect: Incorrect auxiliary verb form and progressive aspect.",
        "Incorrect: The original sentence is in the simple past ('administered'), so the passive requires 'was administered', not 'is'.",
        "Incorrect: This reverses the agent and patient, creating nonsensical syntax."
      ],
      "hint": "Simple past active (V2) becomes 'was/were + past participle (V3)' in the passive voice.",
      "explanation": "In changing simple past active to passive voice, the object ('the candidate assessment') becomes subject, followed by 'was' + past participle ('administered') + 'by' + the original subject/agent.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Converts between active and passive sentence constructions accurately."
      }
    },
    {
      "id": "ke-pre-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Pre-Technical Studies",
      "subjectKey": "pre-technical",
      "strand": "Electrical Fundamentals",
      "subStrand": "Electrical Power & Cost Calculation",
      "difficulty": "Advanced",
      "type": "numerical",
      "prompt": "An electric induction cooktop with a power rating of 2,000 Watts (2.0 kW) is used continuously for 3 hours every day. If electricity costs KES 25 per kilowatt-hour (kWh), calculate the total cost in KES of operating the cooktop for 30 days.",
      "correctAnswer": "4500",
      "acceptedAnswers": [
        "4500",
        "4,500",
        "KES 4500",
        "4500 KES",
        "4500.00"
      ],
      "hint": "Energy used per day = 2.0 kW × 3 h = 6.0 kWh. Energy for 30 days = 6.0 × 30 = 180 kWh. Multiply by KES 25.",
      "explanation": "Daily energy = 2 kW × 3 h = 6 kWh. Total monthly energy = 6 kWh × 30 days = 180 kWh. Total monthly energy cost = 180 kWh × KES 25/kWh = KES 4,500.",
      "competencyDescriptor": {
        "level": "Exceeding Expectations (EE)",
        "rubric": "Calculates commercial and domestic electrical power consumption costs."
      }
    },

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
      prompt: "Convert into reported speech: 'I have finished my homework,' said Amani.",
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
    },
    // --- ADDITIONAL VERIFIED CBC QUESTIONS: GRADE 7, 9 & 10 ---
    {
      id: "ke-math-g7-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Numbers & Operations",
      subStrand: "Fractions & Decimals",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Convert the mixed fraction 3 3/4 into its exact decimal equivalent:",
      options: ["3.75", "3.34", "3.25", "3.43"],
      correctIndex: 0,
      correctAnswer: "3.75",
      hint: "Remember that 3/4 is equal to 3 divided by 4 = 0.75.",
      explanation: "3 3/4 = 3 + 3/4 = 3 + 0.75 = 3.75.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Converts fractions to decimals accurately." }
    },
    {
      id: "ke-math-g7-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Geometry",
      subStrand: "Angles in a Triangle",
      difficulty: "Foundation",
      type: "numerical",
      prompt: "Two interior angles of a scalene triangle measure 65° and 45°. Calculate the degree measure of the third interior angle.",
      correctAnswer: "70",
      acceptedAnswers: ["70", "70°", "70.0"],
      tolerance: 0.1,
      hint: "The sum of interior angles in any Euclidean planar triangle is exactly 180°.",
      explanation: "Sum of angles in a triangle = 180°. Third angle = 180° - (65° + 45°) = 180° - 110° = 70°.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies angle properties of triangles to solve for unknown angles." }
    },
    {
      id: "ke-math-g7-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Measurements",
      subStrand: "Rates and Ratios",
      difficulty: "Foundation",
      type: "true-false",
      prompt: "True or False: If a vehicle travels 120 kilometres in 2 hours at a constant velocity, its average speed is 60 km/h.",
      correctAnswer: "True",
      acceptedAnswers: ["True", "true", "T"],
      hint: "Speed = Distance ÷ Time.",
      explanation: "Speed = Distance / Time = 120 km / 2 h = 60 km/h. The statement is True.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Computes speed rates using distance and time." }
    },
    {
      id: "ke-sci-g7-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Matter & Chemistry",
      subStrand: "Separation of Mixtures",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which separation technique is most suitable for separating and identifying different colored soluble pigments in black ink?",
      options: ["Paper Chromatography", "Fractional Distillation", "Simple Filtration", "Sublimation"],
      correctIndex: 0,
      correctAnswer: "Paper Chromatography",
      hint: "The technique relies on pigments having different rates of migration across an absorbent stationary phase in a solvent.",
      explanation: "Paper chromatography separates pigments based on their varying solubility in a mobile solvent and absorption on chromatographic paper.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Selects appropriate separation techniques for soluble pigment mixtures." }
    },
    {
      id: "ke-sci-g7-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Living Systems",
      subStrand: "Human Respiration",
      difficulty: "Foundation",
      type: "short-answer",
      prompt: "Name the tough, flexible structural tissue forming C-shaped rings that keeps the human windpipe (trachea) from collapsing during breathing:",
      correctAnswer: "Cartilage",
      acceptedAnswers: ["cartilage", "Cartilage", "cartilaginous rings"],
      hint: "It is the same flexible skeletal tissue found in your outer ear pinna and nose tip.",
      explanation: "The human trachea is reinforced with C-shaped rings of hyaline cartilage to maintain an open airway during pressure variations of ventilation.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies structural features of the human respiratory system." }
    },
    {
      id: "ke-sci-g7-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Energy & Physics",
      subStrand: "Electric Circuits",
      difficulty: "Foundation",
      type: "matching",
      prompt: "Match each electrical circuit component to its primary function:",
      pairs: [
        { key: "Battery / Cell", val: "Provides electrical potential difference (voltage)" },
        { key: "Switch", val: "Opens or closes the electrical circuit path" },
        { key: "Ammeter", val: "Measures current flow in amperes" }
      ],
      hint: "The cell is the energy source; switch interrupts current; ammeter gauges charge flow rate.",
      explanation: "A cell provides electromotive force; a switch controls current continuity; an ammeter quantifies current in amperes.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Matches basic circuit components with their functions." }
    },
    {
      id: "ke-soc-g7-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Natural Environment",
      subStrand: "Physical Features of Eastern Africa",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "What is the highest mountain peak in Kenya and the second highest in Africa?",
      options: ["Mount Kenya", "Mount Kilimanjaro", "Mount Elgon", "Aberdare Ranges"],
      correctIndex: 0,
      correctAnswer: "Mount Kenya",
      hint: "Its highest point is Batian peak standing at 5,199 metres above sea level.",
      explanation: "Mount Kenya (5,199 m) is Kenya's highest mountain and Africa's second highest after Tanzania's Mount Kilimanjaro (5,895 m).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies major physical features and relief patterns in Eastern Africa." }
    },
    {
      id: "ke-pretech-g7-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Technical Tools",
      subStrand: "Precision Measurement",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Which precision measuring tool is used in metalwork and engineering workshops to measure both internal and external diameters to a precision of 0.01 cm (0.1 mm)?",
      options: ["Vernier Calliper", "Metre Rule", "Steel Measuring Tape", "Carpenter Square"],
      correctIndex: 0,
      correctAnswer: "Vernier Calliper",
      hint: "It has a main scale and a sliding vernier scale with jaws for inside and outside dimensions.",
      explanation: "A standard vernier calliper measures internal diameter, external diameter, and depth with typical accuracy to 0.1 mm or 0.01 cm.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Selects precision measuring tools in pre-technical design." }
    },
    {
      id: "ke-agri-g7-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Crop Production",
      subStrand: "Compost Manure Preparation",
      difficulty: "Foundation",
      type: "ordering",
      prompt: "Arrange the sequential steps for constructing a standard aerobic compost heap in the correct order:",
      correctOrder: [
        "Lay a coarse bottom layer of maize stalks or twigs for aeration",
        "Add a layer of dry organic matter such as leaves or straw",
        "Add a layer of green vegetable waste or kitchen scraps for nitrogen",
        "Add a thin layer of topsoil and farmyard manure containing decomposer microbes",
        "Water the heap moderately and repeat layers until 1.5 metres high"
      ],
      hint: "Coarse twigs come first at the base to ensure drainage and airflow.",
      explanation: "Aerobic compost preparation begins with coarse twigs for bottom airflow, followed by carbonaceous brown matter, nitrogenous green scraps, soil inoculant, and moistening.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Sequences steps in compost manure preparation." }
    },
    {
      id: "ke-eng-g7-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "English",
      subjectKey: "english",
      strand: "Grammar in Use",
      subStrand: "Adverbs of Frequency",
      difficulty: "Foundation",
      type: "fill-in-blank",
      prompt: "Fill in the blank with the appropriate adverb: 'Amina is very punctual. She is ______ late for morning school assembly.' (Options: always, never, often)",
      correctAnswer: "never",
      acceptedAnswers: ["never", "Never"],
      hint: "If someone is always on time, what is their frequency of being late?",
      explanation: "Because Amina is punctual, the correct frequency adverb is 'never' (she is never late).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies adverbs of frequency correctly in communicative contexts." }
    },
    {
      id: "ke-swa-g7-01-b",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 7",
      subject: "Kiswahili",
      subjectKey: "kiswahili",
      strand: "Sarufi na Matumizi ya Lugha",
      subStrand: "Ngeli za Nomino",
      difficulty: "Foundation",
      type: "multiple-choice",
      prompt: "Nomino 'Mti' (umoja) na 'Miti' (wingi) zinawekwa katika ngeli gani ya Kiswahili Sanifu?",
      options: ["U-I", "A-WA", "KI-VI", "LI-YA"],
      correctIndex: 0,
      correctAnswer: "U-I",
      hint: "Sentensi: Mti huu umeanguka / Miti hii imeanguka.",
      explanation: "Nomino 'mti / miti' huchukua viambishi vya ngeli ya U-I (Mti ule / miti ile).",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Hupanga nomino katika ngeli sahihi za Kiswahili." }
    },
    {
      id: "ke-math-g9-03-b",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 9",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Geometry & Measurement",
      subStrand: "Coordinate Geometry: Gradient",
      difficulty: "Intermediate",
      type: "numerical",
      prompt: "Calculate the gradient (slope) of a straight line passing through points A(2, 3) and B(6, 11).",
      correctAnswer: "2",
      acceptedAnswers: ["2", "2.0", "+2"],
      tolerance: 0.1,
      hint: "Gradient m = (y2 - y1) / (x2 - x1).",
      explanation: "Gradient m = (11 - 3) / (6 - 2) = 8 / 4 = 2.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Calculates slope of straight lines in Cartesian coordinates." }
    },
    {
      id: "ke-math-g9-04-b",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 9",
      subject: "Mathematics",
      subjectKey: "maths",
      strand: "Trigonometry",
      subStrand: "Trigonometric Ratios",
      difficulty: "Intermediate",
      type: "numerical",
      prompt: "In a right-angled triangle ABC with angle B = 90° and angle A = 30°, what is the exact decimal value of sin(30°)?",
      correctAnswer: "0.5",
      acceptedAnswers: ["0.5", "1/2", "0.50"],
      tolerance: 0.05,
      hint: "Sine ratio is Opposite ÷ Hypotenuse. For 30°, the opposite side is exactly half the hypotenuse.",
      explanation: "sin(30°) = 1/2 = 0.5 exactly.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Computes standard trigonometric ratios in right-angled triangles." }
    },
    {
      id: "ke-sci-g9-04",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 9",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Matter & Chemistry",
      subStrand: "Periodic Table: Alkali Metals",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Why are Group 1 alkali metals (such as Lithium, Sodium, Potassium) stored under paraffin oil in laboratory stockrooms?",
      options: [
        "To prevent vigorous reaction with moisture and atmospheric oxygen",
        "To stop them from evaporating at room temperature",
        "To keep them from melting in tropical conditions",
        "To improve their electrical conductivity"
      ],
      correctIndex: 0,
      correctAnswer: "To prevent vigorous reaction with moisture and atmospheric oxygen",
      hint: "Alkali metals rapidly corrode in air and react exothermically with water to liberate hydrogen gas.",
      explanation: "Group 1 metals have a single valence electron and react readily with moisture and oxygen in air. Storing under oil isolates them from water vapor.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Explains chemical reactivity and safe handling of reactive Group 1 elements." }
    },
    {
      id: "ke-sci-g9-05",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 9",
      subject: "Integrated Science",
      subjectKey: "integrated-science",
      strand: "Physics & Inquiry",
      subStrand: "Pressure in Fluids: Pascal's Principle",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which scientific principle states that pressure applied to an enclosed incompressible fluid is transmitted undiminished in all directions throughout the liquid?",
      options: ["Pascal's Principle", "Archimedes' Principle", "Bernoulli's Principle", "Boyle's Law"],
      correctIndex: 0,
      correctAnswer: "Pascal's Principle",
      hint: "This principle underlies the operation of hydraulic car jacks, hydraulic brakes, and syringe lifts.",
      explanation: "Pascal's Principle states that pressure applied to a confined static fluid is transmitted equally in all directions, enabling force multiplication in hydraulic systems.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies fluid pressure principles to hydraulic machinery." }
    },
    {
      id: "ke-soc-g9-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 9",
      subject: "Social Studies",
      subjectKey: "social-studies",
      strand: "Regional Cooperation",
      subStrand: "East African Community (EAC)",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Where is the official permanent headquarters of the East African Community (EAC) Secretariat located?",
      options: ["Arusha, Tanzania", "Nairobi, Kenya", "Kampala, Uganda", "Kigali, Rwanda"],
      correctIndex: 0,
      correctAnswer: "Arusha, Tanzania",
      hint: "The secretariat and East African Legislative Assembly are based in this northern Tanzanian diplomatic hub.",
      explanation: "The official headquarters of the East African Community is established in Arusha, United Republic of Tanzania.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies institutions and secretariats of regional economic bodies." }
    },
    {
      id: "ke-agri-g9-02-b",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 9",
      subject: "Agriculture & Nutrition",
      subjectKey: "agriculture",
      strand: "Animal Production",
      subStrand: "Poultry Disease Management",
      difficulty: "Intermediate",
      type: "multiple-choice",
      prompt: "Which viral disease of poultry causes torticollis (twisted neck), respiratory distress, green watery diarrhoea, and high mortality, and is prevented through scheduled vaccination?",
      options: ["Newcastle Disease", "Coccidiosis", "Fowl Typhoid", "Marek's Disease"],
      correctIndex: 0,
      correctAnswer: "Newcastle Disease",
      hint: "It is an avian paramyxovirus disease commonly controlled by eye-drop and drinking water vaccines in chicken flocks.",
      explanation: "Newcastle Disease is a severe viral infection characterized by respiratory and nervous signs (twisted neck) and high flock mortality.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies livestock diseases and preventative vaccination schedules." }
    },
    {
      id: "ke-pretech-g9-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Junior School",
      grade: "Grade 9",
      subject: "Pre-Technical Studies",
      subjectKey: "pre-technical",
      strand: "Applied Electronics",
      subStrand: "Semiconductor Diodes",
      difficulty: "Intermediate",
      type: "true-false",
      prompt: "True or False: A p-n junction semiconductor diode allows electric current to flow easily in only one forward direction while blocking reverse current.",
      correctAnswer: "True",
      acceptedAnswers: ["True", "true", "T"],
      hint: "Consider how diodes function in AC-to-DC rectifier circuits.",
      explanation: "A diode conducts in forward bias when the anode is positive relative to the cathode, and blocks current in reverse bias.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Explains one-way current rectification in semiconductor diodes." }
    },
    {
      id: "ke-bio-g10-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Senior School",
      grade: "Grade 10",
      subject: "Biology",
      subjectKey: "biology",
      strand: "Physiology",
      subStrand: "Mammalian Double Circulation",
      difficulty: "Advanced",
      type: "ordering",
      prompt: "Trace the sequential pathway of deoxygenated blood as it returns from systemic tissues through the heart to the lungs:",
      correctOrder: [
        "Vena Cava delivers deoxygenated blood to the Right Atrium",
        "Tricuspid valve opens and blood enters the Right Ventricle",
        "Right Ventricle contracts, pumping blood past the pulmonary semilunar valve",
        "Pulmonary Artery carries blood to the lungs for alveolar gas exchange",
        "Pulmonary Veins return oxygenated blood to the Left Atrium"
      ],
      hint: "Deoxygenated blood always enters the right side of the mammalian heart first.",
      explanation: "Deoxygenated blood enters the Right Atrium via the Vena Cava -> Right Ventricle -> Pulmonary Artery -> Lungs -> Pulmonary Veins -> Left Atrium.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Traces the cardiac cycle and pulmonary circulatory pathway." }
    },
    {
      id: "ke-chem-g10-02",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Senior School",
      grade: "Grade 10",
      subject: "Chemistry",
      subjectKey: "chemistry",
      strand: "Stoichiometry",
      subStrand: "Formula Mass & Mole Concept",
      difficulty: "Advanced",
      type: "numerical",
      prompt: "Calculate the relative formula mass (molar mass in g/mol) of Calcium Carbonate (CaCO₃). [Atomic masses: Ca = 40, C = 12, O = 16]",
      correctAnswer: "100",
      acceptedAnswers: ["100", "100.0", "100 g/mol"],
      tolerance: 0.1,
      hint: "Add atomic masses: Ca (40) + C (12) + 3 × O (3 × 16).",
      explanation: "CaCO₃ molar mass = 40 + 12 + (3 × 16) = 40 + 12 + 48 = 100 g/mol.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Computes relative formula mass for chemical compounds." }
    },
    {
      id: "ke-chem-g10-03",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Senior School",
      grade: "Grade 10",
      subject: "Chemistry",
      subjectKey: "chemistry",
      strand: "Chemical Bonding",
      subStrand: "Ionic Bonding",
      difficulty: "Advanced",
      type: "true-false",
      prompt: "True or False: In the formation of Sodium Chloride (NaCl), Sodium transfers one valence electron to Chlorine, resulting in Na⁺ and Cl⁻ ions held together by strong electrostatic attraction.",
      correctAnswer: "True",
      acceptedAnswers: ["True", "true", "T"],
      hint: "Sodium is an electropositive metal; Chlorine is an electronegative halogen.",
      explanation: "Sodium loses 1 electron (Na -> Na⁺ + e⁻) and Chlorine gains 1 electron (Cl + e⁻ -> Cl⁻). The opposite ions form an ionic crystal lattice.",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Explains electron transfer and ionic bond formation." }
    },
    {
      id: "ke-phys-g10-01",
      country: "Kenya",
      curriculum: "kenya-cbc",
      educationStage: "Senior School",
      grade: "Grade 10",
      subject: "Physics",
      subjectKey: "physics",
      strand: "Mechanics & Dynamics",
      subStrand: "Newton's Second Law of Motion",
      difficulty: "Advanced",
      type: "numerical",
      prompt: "A net horizontal force of 24 Newtons acts on an object of mass 6 kg resting on a frictionless surface. Calculate the acceleration produced in m/s².",
      correctAnswer: "4",
      acceptedAnswers: ["4", "4.0", "4 m/s²"],
      tolerance: 0.1,
      hint: "Use Newton's Second Law: Force = Mass × Acceleration (F = ma) => a = F / m.",
      explanation: "Acceleration a = F / m = 24 N / 6 kg = 4 m/s².",
      competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies Newton's Second Law of Motion to compute acceleration." }
    },
    {
      "id": "ke-cbc-exp-math-g7-03",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Numbers & Operations",
      "subStrand": "Fractions, Decimals & Percentages",
      "difficulty": "Foundation",
      "type": "numerical",
      "prompt": "Convert the fraction 7/25 into a percentage.",
      "correctAnswer": "28",
      "acceptedAnswers": [
        "28",
        "28%",
        "28.0"
      ],
      "hint": "To convert a fraction to a percentage, multiply by 100: (7 / 25) × 100.",
      "explanation": "(7 / 25) × 100 = 7 × 4 = 28%.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Converts common fractions to percentages accurately."
      }
    },
    {
      "id": "ke-cbc-exp-math-g7-04",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Geometry",
      "subStrand": "Angles on a Straight Line",
      "difficulty": "Intermediate",
      "type": "numerical",
      "prompt": "Two adjacent angles on a straight line are (3x + 10)° and (2x + 20)°. Calculate the numerical value of x in degrees.",
      "correctAnswer": "30",
      "acceptedAnswers": [
        "30",
        "30°",
        "30.0"
      ],
      "hint": "Angles on a straight line add up to 180°: (3x + 10) + (2x + 20) = 180.",
      "explanation": "Sum of angles on a straight line is 180°: 3x + 10 + 2x + 20 = 180 => 5x + 30 = 180 => 5x = 150 => x = 30.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Formulates and solves linear equations using geometric angle properties."
      }
    },
    {
      "id": "ke-cbc-exp-sci-g7-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Mixtures, Elements & Compounds",
      "subStrand": "Separation of Mixtures",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which separation method is best suited for separating a mixture of two miscible liquids with different boiling points, such as ethanol (boiling point 78°C) and water (boiling point 100°C)?",
      "options": [
        "Fractional Distillation",
        "Simple Filtration",
        "Evaporation to Dryness",
        "Using a Separating Funnel"
      ],
      "correctIndex": 0,
      "correctAnswer": "Fractional Distillation",
      "wrongExplanations": [
        "",
        "Filtration only separates insoluble solids from liquids.",
        "Evaporation would vaporise both liquids without collecting the ethanol separately.",
        "Separating funnels only separate immiscible liquids (like oil and water)."
      ],
      "hint": "Fractional distillation uses a fractionating column to separate liquids based on differences in their boiling points.",
      "explanation": "Fractional distillation separates miscible liquids that have distinct boiling points. The liquid with the lower boiling point (ethanol, 78°C) boils and vaporises first, rises through the fractionating column, and condenses into a receiving flask.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Selects appropriate separation techniques based on physical properties of mixtures."
      }
    },
    {
      "id": "ke-cbc-exp-sci-g7-03",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Living Things",
      "subStrand": "Classification of Animals",
      "difficulty": "Foundation",
      "type": "matching",
      "prompt": "Match each vertebrate class with its primary distinguishing diagnostic characteristic.",
      "pairs": [
        {
          "key": "Mammalia (Mammals)",
          "item": "Mammalia (Mammals)",
          "val": "Possess mammary glands and hair/fur",
          "match": "Possess mammary glands and hair/fur"
        },
        {
          "key": "Aves (Birds)",
          "item": "Aves (Birds)",
          "val": "Body covered with feathers and lay hard-shelled eggs",
          "match": "Body covered with feathers and lay hard-shelled eggs"
        },
        {
          "key": "Amphibia (Amphibians)",
          "item": "Amphibia (Amphibians)",
          "val": "Moist glandular skin and dual life cycle (water & land)",
          "match": "Moist glandular skin and dual life cycle (water & land)"
        },
        {
          "key": "Reptilia (Reptiles)",
          "item": "Reptilia (Reptiles)",
          "val": "Dry scaly skin and lay leathery eggs",
          "match": "Dry scaly skin and lay leathery eggs"
        }
      ],
      "correctAnswer": "Matching Complete",
      "hint": "Identify the unique anatomical feature specific to each vertebrate class.",
      "explanation": "Mammals possess mammary glands and hair; birds are defined by feathers and forelimbs modified into wings; amphibians have moist permeable skin and undergo metamorphosis; reptiles have dry keratinised scales.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Classifies vertebrate organisms based on key morphological traits."
      }
    },
    {
      "id": "ke-cbc-exp-tech-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Pre-Technical Studies",
      "subjectKey": "pre-technical",
      "strand": "Safety in the Work Environment",
      "subStrand": "Personal Protective Equipment (PPE)",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which item of Personal Protective Equipment (PPE) is mandatory when operating a pedestal grinding machine or cutting metal in a school workshop?",
      "options": [
        "Safety Goggles or Eye Face Shield",
        "Cotton Dust Mittens",
        "Rubber Slippers",
        "Loose Woollen Scarf"
      ],
      "correctIndex": 0,
      "correctAnswer": "Safety Goggles or Eye Face Shield",
      "wrongExplanations": [
        "",
        "Gloves should generally not be worn near rotating machinery as they can snag.",
        "Open footwear is hazardous and strictly prohibited in technical workshops.",
        "Loose clothing poses severe entanglement risks around moving shafts."
      ],
      "hint": "Grinding generates high-speed sparks and airborne flying particles that can cause permanent eye injury.",
      "explanation": "Safety goggles or impact-resistant face shields protect the technician's eyes against flying abrasive sparks, metal burrs, and shattered fragments.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Identifies and applies workshop safety regulations and PPE."
      }
    },
    {
      "id": "ke-cbc-exp-agri-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Crop Production",
      "subStrand": "Kitchen Gardening & Nursery Beds",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "What is the recommended time of day for transplanting delicate vegetable seedlings (such as kales/sukuma wiki or tomatoes) from a nursery bed into the main garden?",
      "options": [
        "Late afternoon or evening (after 4:30 PM)",
        "Midday under full bright sunlight (12:00 PM)",
        "Early morning before sunrise (4:00 AM)",
        "Any time when the soil is completely dry"
      ],
      "correctIndex": 0,
      "correctAnswer": "Late afternoon or evening (after 4:30 PM)",
      "wrongExplanations": [
        "",
        "Midday sunlight causes extreme transpiration shock and wilting.",
        "Transplanting in total darkness hinders proper spacing and root placement.",
        "Soil must be moist before and immediately after transplanting."
      ],
      "hint": "Transplanting when temperatures are cool reduces transpiration stress and gives seedlings overnight to recover.",
      "explanation": "Transplanting during the cool late afternoon minimises water loss through transpiration, preventing severe transplanting shock and allowing roots to re-establish moisture uptake overnight.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Applies correct horticultural nursery and transplanting practices."
      }
    },
    {
      "id": "ke-cbc-exp-kisw-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Kiswahili",
      "subjectKey": "kiswahili",
      "strand": "Sarufi na Matumizi ya Lugha",
      "subStrand": "Ngeli za Nomino",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Nomino 'kitabu' na wingi wake 'vitabu' zimo katika ngeli gani ya Kiswahili?",
      "options": [
        "Ngeli ya KI - VI",
        "Ngeli ya A - WA",
        "Ngeli ya LI - YA",
        "Ngeli ya I - ZI"
      ],
      "correctIndex": 0,
      "correctAnswer": "Ngeli ya KI - VI",
      "wrongExplanations": [
        "",
        "Ngeli ya A-WA inahusu viumbe wenye uhai (k.m. mtu, mwanafunzi, simba).",
        "Ngeli ya LI-YA inahusu majina kama tunda - matunda, jani - majani.",
        "Ngeli ya I-ZI inahusu majina kama nyumba, kalamu, meza."
      ],
      "hint": "Tazama kiambishi awali cha umoja (ki-) na wingi (vi-): ki-tabu, vi-tabu.",
      "explanation": "Nomino 'kitabu' katika umoja na 'vitabu' katika wingi huchukua viambishi vya ngeli ya KI-VI (k.m. Kitabu hiki kimesomwa / Vitabu hivi vimesomwa).",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Anatambua na kutumia ngeli za nomino kwa usahihi katika sentensi."
      }
    },
    {
      "id": "ke-cbc-exp-soc-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "People and Population",
      "subStrand": "Physical Environment of Eastern Africa",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which natural physical feature was formed as a result of tensional forces in the Earth's crust pulling tectonic plates apart in Eastern Africa?",
      "options": [
        "The Great Rift Valley",
        "Mount Kenya",
        "The Nyika Plateau",
        "The Yatta Plateau"
      ],
      "correctIndex": 0,
      "correctAnswer": "The Great Rift Valley",
      "wrongExplanations": [
        "",
        "Mount Kenya is a volcanic mountain formed by volcanic eruption, not faulting.",
        "Plateaus are formed by uplifting or lava flows.",
        "The Yatta Plateau is the longest lava flow plateau in the world, formed by volcanicity."
      ],
      "hint": "Faulting caused by tensional forces leads to the dropping of central land blocks between normal faults.",
      "explanation": "The Great Rift Valley was formed through faulting when tensional forces pulled adjacent continental crust apart, causing the central graben block to subside between parallel faults.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Explains the geological formation of physical features in Eastern Africa."
      }
    },
    {
      "id": "ke-cbc-exp-math-g8-05",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Algebra",
      "subStrand": "Simultaneous Linear Equations",
      "difficulty": "Intermediate",
      "type": "numerical",
      "prompt": "Solve the system of simultaneous equations for x:\n2x + y = 14\nx - y = 1",
      "correctAnswer": "5",
      "acceptedAnswers": [
        "5",
        "5.0",
        "x=5",
        "x = 5"
      ],
      "hint": "Add the two equations together to eliminate the variable y: (2x + y) + (x - y) = 14 + 1.",
      "explanation": "Adding both equations: 2x + y + x - y = 14 + 1 => 3x = 15 => x = 5. (Substituting x=5 into eq 2 gives y = 4).",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Solves simultaneous linear equations using elimination and substitution methods."
      }
    },
    {
      "id": "ke-cbc-exp-math-g8-06",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Measurement",
      "subStrand": "Pythagoras Theorem",
      "difficulty": "Intermediate",
      "type": "numerical",
      "prompt": "A right-angled triangle has two perpendicular legs measuring 9 cm and 12 cm. Calculate the exact length of the hypotenuse in centimetres.",
      "correctAnswer": "15",
      "acceptedAnswers": [
        "15",
        "15 cm",
        "15.0"
      ],
      "hint": "Apply Pythagoras Theorem: c² = a² + b² => c = √(9² + 12²).",
      "explanation": "c² = 9² + 12² = 81 + 144 = 225. c = √225 = 15 cm.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Applies Pythagoras theorem to determine lengths of sides in right-angled triangles."
      }
    },
    {
      "id": "ke-cbc-exp-sci-g8-06",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Physics & Energy",
      "subStrand": "Ohm's Law & Electric Circuits",
      "difficulty": "Intermediate",
      "type": "numerical",
      "prompt": "A heating coil connected to a 240 V mains electrical supply draws an electric current of 12 Amperes. Calculate the electrical resistance of the heating coil in Ohms (Ω).",
      "correctAnswer": "20",
      "acceptedAnswers": [
        "20",
        "20 ohms",
        "20Ω",
        "20.0"
      ],
      "hint": "Use Ohm's Law: Voltage (V) = Current (I) × Resistance (R) => R = V / I.",
      "explanation": "Resistance R = V / I = 240 V / 12 A = 20 Ω.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Applies Ohm's Law to calculate resistance, voltage, and current in circuits."
      }
    },
    {
      "id": "ke-cbc-exp-sci-g8-07",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Acids, Bases & Salts",
      "subStrand": "pH Scale & Neutralisation",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "A sample of unpolluted borehole water is tested with universal indicator paper and turns green, indicating a pH of exactly 7.0. How is this substance chemically classified?",
      "options": [
        "Neutral substance",
        "Strong acid",
        "Weak alkali",
        "Concentrated base"
      ],
      "correctIndex": 0,
      "correctAnswer": "Neutral substance",
      "wrongExplanations": [
        "",
        "Acids have pH values less than 7 (pH 1–6).",
        "Weak alkalis have pH values between 8 and 10.",
        "Concentrated bases have pH values of 12–14."
      ],
      "hint": "On the pH scale: pH < 7 is acidic, pH = 7 is neutral, and pH > 7 is basic/alkaline.",
      "explanation": "A pH value of 7 represents an exact balance of hydrogen ions (H+) and hydroxide ions (OH-), which is the definition of a neutral chemical solution.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Interprets pH scale values and classifies substances into acidic, basic, or neutral."
      }
    },
    {
      "id": "ke-cbc-exp-tech-g8-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Pre-Technical Studies",
      "subjectKey": "pre-technical",
      "strand": "Materials & Fabrication",
      "subStrand": "Ferrous vs Non-Ferrous Metals",
      "difficulty": "Foundation",
      "type": "true-false",
      "prompt": "Aluminium and copper are classified as ferrous metals because they can be easily attracted by a standard permanent magnet.",
      "correctAnswer": "False",
      "hint": "Ferrous metals contain iron as their primary constituent and are magnetic; non-ferrous metals do not contain iron.",
      "explanation": "False. Ferrous metals contain iron (Ferrum) and are typically magnetic (e.g., mild steel, cast iron). Aluminium and copper do not contain iron and are non-ferrous, non-magnetic metals.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Distinguishes between ferrous and non-ferrous materials based on magnetic and chemical properties."
      }
    },
    {
      "id": "ke-cbc-exp-agri-g8-03",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Human Nutrition",
      "subStrand": "Nutritional Deficiency Disorders",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Which nutritional deficiency disorder is primarily caused by an acute deficit of high-quality dietary proteins in children, presenting with oedema (swollen belly), thinning hair, and skin lesions?",
      "options": [
        "Kwashiorkor",
        "Marasmus",
        "Scurvy",
        "Rickets"
      ],
      "correctIndex": 0,
      "correctAnswer": "Kwashiorkor",
      "wrongExplanations": [
        "",
        "Marasmus is caused by total calorie (energy) starvation, presenting with extreme emaciation without oedema.",
        "Scurvy is caused by Vitamin C deficiency.",
        "Rickets is caused by Vitamin D and calcium deficiency."
      ],
      "hint": "This condition is characterised by fluid retention (oedema), moon face, and swollen abdomen due to protein deficiency.",
      "explanation": "Kwashiorkor results from severe protein deficiency despite adequate or high carbohydrate intake, leading to hypoalbuminemia and fluid accumulation (oedema), especially in the abdomen and limbs.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Identifies nutritional deficiency diseases, their dietary causes, and corrective meals."
      }
    },
    {
      "id": "ke-cbc-exp-kisw-g8-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Kiswahili",
      "subjectKey": "kiswahili",
      "strand": "Fasihi Simulizi na Semi",
      "subStrand": "Methali za Kiswahili",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Kamilisha methali ifuatayo ya Kiswahili inayosisitiza umuhimu wa ushirikiano na umoja: 'Umoja ni nguvu, _________.'",
      "options": [
        "utengano ni udhaifu",
        "mchumia juani hulia kivulini",
        "habari ya asubuhi",
        "mwenda pole hajikwai"
      ],
      "correctIndex": 0,
      "correctAnswer": "utengano ni udhaifu",
      "wrongExplanations": [
        "",
        "Hii ni methali tofauti inayohimiza bidii kazini.",
        "Hii ni salamu, si nusu ya pili ya methali.",
        "Hii ni methali inayohusu uvumilivu na uangalifu maishani."
      ],
      "hint": "Methali inalinganisha nguvu inayotokana na umoja na unyonge unaosababishwa na migawanyiko.",
      "explanation": "Methali sahihi na kamili ni 'Umoja ni nguvu, utengano ni udhaifu', inayofundisha kwamba watu wakishirikiana huwa imara lakini wakigawanyika hushindwa.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Anakamilisha na kueleza maana ya methali za kimapokeo."
      }
    },
    {
      "id": "ke-cbc-exp-soc-g8-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "Democracy and Human Rights",
      "subStrand": "The Constitution of Kenya 2010 (Bill of Rights)",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Under Chapter Four (The Bill of Rights) of the Constitution of Kenya 2010, Article 53 guarantees every child specific fundamental rights. Which of the following is an explicit right of the child?",
      "options": [
        "Right to free and compulsory basic education",
        "Right to purchase real estate property before age 18",
        "Right to obtain a national driving license at age 14",
        "Right to work full-time night shifts in manufacturing industries"
      ],
      "correctIndex": 0,
      "correctAnswer": "Right to free and compulsory basic education",
      "wrongExplanations": [
        "",
        "Minors do not hold commercial legal capacity to contract for real estate independently.",
        "Driving licenses in Kenya require the age of majority (18 years).",
        "Children are strictly protected from economic exploitation and hazardous labour under Article 53(1)(d)."
      ],
      "hint": "Article 53(1)(b) establishes the state's obligation regarding children's foundational schooling.",
      "explanation": "Article 53(1)(b) of the Constitution of Kenya provides that every child has the right to free and compulsory basic education, nutritional care, shelter, and healthcare.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Explains the constitutional provisions protecting children and fundamental human rights."
      }
    },
    {
      "id": "ke-cbc-exp-math-g9-03",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Algebra",
      "subStrand": "Quadratic Equations by Factorisation",
      "difficulty": "Advanced",
      "type": "multiple-choice",
      "prompt": "Find the roots of the quadratic equation: x² - 7x + 12 = 0.",
      "options": [
        "x = 3 or x = 4",
        "x = -3 or x = -4",
        "x = 2 or x = 6",
        "x = -2 or x = -6"
      ],
      "correctIndex": 0,
      "correctAnswer": "x = 3 or x = 4",
      "wrongExplanations": [
        "",
        "(-3) + (-4) = -7, but (-3)(-4) = +12. However, factoring gives (x - 3)(x - 4) = 0 => x = +3, +4.",
        "2 and 6 sum to 8, not 7.",
        "-2 and -6 sum to -8."
      ],
      "hint": "Find two numbers whose product is +12 and sum is -7: (-3) and (-4).",
      "explanation": "Factor the quadratic: (x - 3)(x - 4) = 0. Setting each factor to zero: x - 3 = 0 => x = 3; x - 4 = 0 => x = 4.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Solves quadratic equations accurately using factorisation."
      }
    },
    {
      "id": "ke-cbc-exp-math-g9-04",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Statistics & Probability",
      "subStrand": "Probability of Mutually Exclusive Events",
      "difficulty": "Intermediate",
      "type": "numerical",
      "prompt": "A fair standard six-sided die is rolled once. What is the probability of rolling a number greater than 4? (Express your answer as a simplified fraction a/b or decimal).",
      "correctAnswer": "1/3",
      "acceptedAnswers": [
        "1/3",
        "0.33",
        "0.333",
        "2/6"
      ],
      "hint": "The outcomes greater than 4 are {5, 6}, which is 2 outcomes out of 6 possible.",
      "explanation": "Possible outcomes = {1, 2, 3, 4, 5, 6} (total 6). Favourable outcomes greater than 4 = {5, 6} (2 outcomes). Probability = 2/6 = 1/3.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Computes single-event probabilities using sample space ratios."
      }
    },
    {
      "id": "ke-cbc-exp-sci-g9-04",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Matter & Chemical Reactions",
      "subStrand": "Electrolysis & Ionic Conduction",
      "difficulty": "Advanced",
      "type": "multiple-choice",
      "prompt": "During the electrolysis of acidified water (dilute sulfuric acid) using inert platinum electrodes, what gas is evolved at the cathode (negative electrode) and in what volume ratio relative to oxygen?",
      "options": [
        "Hydrogen gas, at a 2:1 volume ratio compared to oxygen",
        "Oxygen gas, at a 2:1 volume ratio compared to hydrogen",
        "Chlorine gas, at a 1:1 volume ratio compared to hydrogen",
        "Carbon dioxide gas, at a 4:1 volume ratio"
      ],
      "correctIndex": 0,
      "correctAnswer": "Hydrogen gas, at a 2:1 volume ratio compared to oxygen",
      "wrongExplanations": [
        "",
        "Oxygen is evolved at the anode (+), not cathode, and has half the volume of hydrogen.",
        "No chloride ions are present in acidified water.",
        "No carbon compounds are involved in water electrolysis."
      ],
      "hint": "Water molecules have the formula H₂O: two hydrogen atoms to one oxygen atom. Positively charged H+ ions migrate to the negative cathode.",
      "explanation": "At the cathode (negative electrode), H+ ions gain electrons (reduction): 2H+ + 2e- -> H₂(g). At the anode (positive electrode), OH- ions lose electrons producing O₂(g). The overall balanced equation 2H₂O -> 2H₂ + O₂ produces twice the volume of hydrogen at the cathode as oxygen at the anode.",
      "competencyDescriptor": {
        "level": "Exceeding Expectations (EE)",
        "rubric": "Analyses electrolysis products at electrodes using ionic equations and volumetric ratios."
      }
    },
    {
      "id": "ke-cbc-exp-tech-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Pre-Technical Studies",
      "subjectKey": "pre-technical",
      "strand": "Energy & Power Systems",
      "subStrand": "Renewable Energy Technology",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Which semiconductor electronic component in a solar photovoltaic installation directly converts photons from sunlight into direct current (DC) electricity?",
      "options": [
        "Silicon Photovoltaic Solar Cell",
        "Step-Down Transformer",
        "AC Induction Motor",
        "Lead-Acid Battery Inverter"
      ],
      "correctIndex": 0,
      "correctAnswer": "Silicon Photovoltaic Solar Cell",
      "wrongExplanations": [
        "",
        "Transformers operate only on alternating current (AC) to step voltage up or down.",
        "Induction motors convert electrical power into mechanical rotation.",
        "Inverters convert DC to AC; they do not generate electricity from sunlight."
      ],
      "hint": "The photovoltaic effect occurs when light photons knock electrons loose in p-n junction silicon wafers.",
      "explanation": "Silicon photovoltaic cells exploit the photovoltaic effect: incoming sunlight photons excite electrons in the semiconductor material, producing an electric current that flows through an external circuit as direct current (DC).",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Explains renewable solar power components and energy conversion principles."
      }
    },
    {
      "id": "ke-cbc-exp-agri-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Livestock Production",
      "subStrand": "Dairy Cattle Breeds in Kenya",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Which exotic dairy cattle breed widely reared in high-potential agricultural highlands of Kenya is renowned for producing the highest volume of milk per lactation cycle, despite having a lower butterfat content?",
      "options": [
        "Friesian (Holstein-Friesian)",
        "Jersey",
        "Guernsey",
        "Ayrshire"
      ],
      "correctIndex": 0,
      "correctAnswer": "Friesian (Holstein-Friesian)",
      "wrongExplanations": [
        "",
        "Jersey cattle produce milk with the highest butterfat percentage (around 5.3%), but in lower total volume.",
        "Guernsey produces moderate yields of golden-yellow milk rich in beta-carotene.",
        "Ayrshire is a hardy dual-purpose dairy breed with moderate volume and 4% butterfat."
      ],
      "hint": "This black-and-white breed originated in the Netherlands and is the highest milk-producing dairy cow in the world.",
      "explanation": "Friesian (Holstein) cattle are characterised by their distinctive black-and-white coats and are famed for supreme milk output (often exceeding 6,000–9,000 litres per lactation), though their milk contains lower butterfat (approx. 3.2–3.5%) compared to Jerseys or Guernseys.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Differentiates dairy cattle breeds according to physical traits, milk volume, and butterfat composition."
      }
    },
    {
      "id": "ke-cbc-exp-kisw-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Kiswahili",
      "subjectKey": "kiswahili",
      "strand": "Ushairi",
      "subStrand": "Vipengele vya Ushairi (Vina na Mizani)",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Katika shairi la kimapokeo la Kiswahili, silabi zinazohesabiwa katika kila mshororo wa ubeti huitwaje?",
      "options": [
        "Mizani",
        "Vina",
        "Utoaji",
        "Kibwagizo"
      ],
      "correctIndex": 0,
      "correctAnswer": "Mizani",
      "wrongExplanations": [
        "",
        "Vina ni silabi zinazolingana zinazojirudia katikati au mwishoni mwa mishororo.",
        "Utoaji si neno la kiushairi la kupima silabi.",
        "Kibwagizo (kimalizio/mkarara) ni mshororo wa mwisho katika kila ubeti unaorudiwarudiwa."
      ],
      "hint": "Neno hili linamaanisha kipimo cha idadi ya silabi katika ubeti wa shairi.",
      "explanation": "Mizani ni idadi ya silabi zinazopatikana katika kila mshororo wa shairi la kimapokeo (k.m., shairi la mishororo ya mizani 16 yenye migawanyiko ya 8-8).",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Anachambua vipengele vya kimuundo vya mashairi ya arudhi na guni."
      }
    },
    {
      "id": "ke-cbc-exp-soc-g9-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "Governance & Citizenship",
      "subStrand": "Devolved Government in Kenya",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Under the Constitution of Kenya 2010, which institution performs the legislative and oversight functions within each of the 47 County Governments?",
      "options": [
        "County Assembly",
        "County Executive Committee",
        "National Assembly",
        "Senate"
      ],
      "correctIndex": 0,
      "correctAnswer": "County Assembly",
      "wrongExplanations": [
        "",
        "The County Executive Committee is the executive branch of county government headed by the Governor.",
        "The National Assembly represents the people at the national parliament level.",
        "The Senate represents the interests of counties at the national parliament level."
      ],
      "hint": "Members of the County Assembly (MCAs) debate and pass local county by-laws in this legislative body.",
      "explanation": "The County Assembly is the legislative arm of county governance in Kenya, composed of elected and nominated MCAs who enact county legislation, approve county development plans and budgets, and oversee the County Executive.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Delineates the structures, powers, and oversight functions of devolved county governance."
      }
    }
  ,
    {
      "id": "ke-math-g8-algebra-05",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Algebra",
      "subStrand": "Quadratic Expressions",
      "difficulty": "Intermediate",
      "type": "multiple_choice",
      "prompt": "Factorise the algebraic quadratic expression completely: x² + 7x + 12.",
      "options": [
        "(x + 3)(x + 4)",
        "(x + 2)(x + 6)",
        "(x + 1)(x + 12)",
        "(x - 3)(x - 4)"
      ],
      "correctIndex": 0,
      "correctAnswer": "(x + 3)(x + 4)",
      "acceptedAnswers": [
        "(x + 3)(x + 4)",
        "(x + 4)(x + 3)",
        "A",
        "0"
      ],
      "marks": 4,
      "hint": "Find two numbers whose product is 12 and whose sum is 7.",
      "explanation": "To factorise x² + 7x + 12, identify two factors of 12 that add up to 7. Since 3 × 4 = 12 and 3 + 4 = 7, the expression factors into (x + 3)(x + 4).",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Accurately factorises quadratic trinomials with unit leading coefficient."
      }
    },
    {
      "id": "ke-math-g8-geom-04",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Measurement & Geometry",
      "subStrand": "Surface Area of Solids",
      "difficulty": "Intermediate",
      "type": "numerical",
      "prompt": "Calculate the total surface area of a closed solid cylinder with radius 7 cm and height 10 cm. Take π = 22/7. (State the numerical value in cm²).",
      "correctAnswer": "748",
      "acceptedAnswers": [
        "748",
        "748 cm²",
        "748cm2"
      ],
      "unit": "cm²",
      "tolerance": 0.5,
      "marks": 5,
      "hint": "Total surface area of a closed cylinder = 2πr² + 2πrh = 2πr(r + h).",
      "explanation": "Using Total Surface Area = 2πr(r + h): 2 × (22/7) × 7 × (7 + 10) = 44 × 17 = 748 cm².",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Applies geometric formulae to calculate total surface areas of composite curved solids."
      }
    },
    {
      "id": "ke-sci-g8-physics-06",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Physics & Energy",
      "subStrand": "Electric Currents & Resistance",
      "difficulty": "Foundation",
      "type": "numerical",
      "prompt": "An electric immersion heater is connected to a 240 V mains power supply. If the current flowing through its heating element is 8 A, what is the resistance of the element in ohms (Ω)?",
      "correctAnswer": "30",
      "acceptedAnswers": [
        "30",
        "30 ohms",
        "30Ω",
        "30.0"
      ],
      "unit": "Ω",
      "tolerance": 0.1,
      "marks": 4,
      "hint": "Apply Ohm's Law formula: R = V / I.",
      "explanation": "According to Ohm's Law, Resistance R = Potential Difference V divided by Current I. R = 240 V / 8 A = 30 Ω.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Solves numerical problems involving voltage, current, and electrical resistance."
      }
    },
    {
      "id": "ke-sci-g8-chem-04",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Matter & Substances",
      "subStrand": "Atomic Structure & Periodic Table",
      "difficulty": "Intermediate",
      "type": "multiple_choice",
      "prompt": "An atom of Sodium has an atomic number of 11 and a mass number of 23. What is the number of neutrons contained in its nucleus?",
      "options": [
        "12 neutrons",
        "11 neutrons",
        "23 neutrons",
        "34 neutrons"
      ],
      "correctIndex": 0,
      "correctAnswer": "12 neutrons",
      "acceptedAnswers": [
        "12 neutrons",
        "12",
        "A",
        "0"
      ],
      "marks": 3,
      "hint": "Number of neutrons = Mass Number (A) - Atomic Number (Z).",
      "explanation": "The mass number A (23) represents protons + neutrons. The atomic number Z (11) is the number of protons. Neutrons = 23 - 11 = 12.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Deduces subatomic particle compositions from atomic and mass numbers."
      }
    },
    {
      "id": "ke-agri-g8-crops-05",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Crop Production",
      "subStrand": "Soil & Water Conservation",
      "difficulty": "Intermediate",
      "type": "multiple_choice",
      "prompt": "Which of the following is the PRIMARY advantage of mulching in vegetable production under Kenyan arid and semi-arid conditions?",
      "options": [
        "Conserving soil moisture and suppressing weed growth",
        "Increasing the rate of soil evaporation during dry seasons",
        "Preventing plant roots from absorbing dissolved mineral salts",
        "Accelerating soil erosion by surface runoff"
      ],
      "correctIndex": 0,
      "correctAnswer": "Conserving soil moisture and suppressing weed growth",
      "acceptedAnswers": [
        "Conserving soil moisture and suppressing weed growth",
        "A",
        "0"
      ],
      "marks": 3,
      "hint": "Mulch creates an organic insulating layer over the topsoil.",
      "explanation": "Mulching shades the soil surface, drastically cutting evaporation losses, moderating soil temperatures, reducing weed germination, and protecting topsoil against rain droplet impact.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Explains agronomic conservation practices for water conservation and crop resilience."
      }
    },
    {
      "id": "ke-pretech-g8-materials-04",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Pre-Technical Studies",
      "subjectKey": "pre-technical",
      "strand": "Materials & Fabrication",
      "subStrand": "Metals & Alloys",
      "difficulty": "Foundation",
      "type": "true_false",
      "prompt": "Aluminium is classified as a non-ferrous metal because it does not contain iron as its principal constituent and is naturally non-magnetic.",
      "correctAnswer": "true",
      "acceptedAnswers": [
        "true",
        "True",
        "T"
      ],
      "marks": 2,
      "hint": "Ferrous metals contain iron (ferrum) and are generally magnetic; non-ferrous metals do not.",
      "explanation": "Aluminium contains no iron, does not rust like steel, and does not attract magnets, placing it firmly in the non-ferrous metal category.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Distinguishes between ferrous and non-ferrous metals based on magnetic and composition traits."
      }
    },
    {
      "id": "ke-soc-g8-civics-05",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "Governance & Citizenship",
      "subStrand": "National Values & Integration",
      "difficulty": "Intermediate",
      "type": "multiple_choice",
      "prompt": "Under the Constitution of Kenya 2010, which independent constitutional commission is mandated to facilitate and promote national cohesion, peaceful coexistence, and eliminate ethnic discrimination?",
      "options": [
        "National Cohesion and Integration Commission (NCIC)",
        "Independent Electoral and Boundaries Commission (IEBC)",
        "Teachers Service Commission (TSC)",
        "Ethics and Anti-Corruption Commission (EACC)"
      ],
      "correctIndex": 0,
      "correctAnswer": "National Cohesion and Integration Commission (NCIC)",
      "acceptedAnswers": [
        "National Cohesion and Integration Commission (NCIC)",
        "NCIC",
        "A",
        "0"
      ],
      "marks": 3,
      "hint": "This commission addresses hate speech and encourages inter-ethnic harmony.",
      "explanation": "The NCIC was established to champion peaceful coexistence among all Kenyan communities and investigate discrimination or hate speech based on ethnicity or religion.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Demonstrates awareness of constitutional bodies that safeguard social cohesion and diversity."
      }
    },
    {
      "id": "ke-kisw-g8-sarufi-05",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Kiswahili",
      "subjectKey": "kiswahili",
      "strand": "Sarufi na Matumizi ya Lugha",
      "subStrand": "Ngeli za Nomino",
      "difficulty": "Intermediate",
      "type": "multiple_choice",
      "prompt": "Bainisha ngeli sahihi ya nomino 'Mti' na wingi wake 'Miti' katika lugha ya Kiswahili Sanifu:",
      "options": [
        "Ngeli ya U - I",
        "Ngeli ya A - WA",
        "Ngeli ya KI - VI",
        "Ngeli ya LI - YA"
      ],
      "correctIndex": 0,
      "correctAnswer": "Ngeli ya U - I",
      "acceptedAnswers": [
        "Ngeli ya U - I",
        "U-I",
        "A",
        "0"
      ],
      "marks": 3,
      "hint": "Sentensi ya mfano: Mti ulianguka, miti ilianguka.",
      "explanation": "Nomino za mimea na baadhi ya vitu visivyo na uhai kama 'mti/miti', 'mto/mito', 'mkono/mikono' huchukua viambishi vya upatanisho wa kisarufi 'u-' katika umoja na 'i-' katika wingi, hivyo hupangwa katika Ngeli ya U-I.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Hupanga nomino katika ngeli sahihi na kudhihirisha upatanisho wa kisarufi."
      }
    }
,
    {
      "id": "ke-cbc-exp2-math-g7-01",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Numbers & Operations",
      "subStrand": "Fractions & Decimals",
      "difficulty": "Foundation",
      "type": "numerical",
      "prompt": "Convert the recurring decimal 0.333... into a simplified fraction form a/b where a and b are coprime integers. What is the denominator b?",
      "correctAnswer": "3",
      "acceptedAnswers": [
        "3",
        "three"
      ],
      "marks": 2,
      "hint": "Let x = 0.333... then 10x = 3.333... Subtract to solve for x.",
      "explanation": "Let x = 0.333... Multiplying by 10 gives 10x = 3.333... Subtracting x yields 9x = 3, so x = 3/9 = 1/3. The simplified denominator b is 3.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Converts recurring decimals to standard fractional notation."
      }
    },
    {
      "id": "ke-cbc-exp2-math-g8-02",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Algebra",
      "subStrand": "Linear Equations",
      "difficulty": "Intermediate",
      "type": "numerical",
      "prompt": "Solve for x in the linear algebraic equation: 5(2x - 3) = 3(x + 9). What is the exact value of x?",
      "correctAnswer": "6",
      "acceptedAnswers": [
        "6",
        "x=6",
        "x = 6"
      ],
      "marks": 3,
      "hint": "Expand both brackets first: 10x - 15 = 3x + 27.",
      "explanation": "Expanding brackets gives 10x - 15 = 3x + 27. Subtract 3x from both sides: 7x - 15 = 27. Add 15: 7x = 42. Divide by 7: x = 6.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Solves multi-step linear equations in one unknown."
      }
    },
    {
      "id": "ke-cbc-exp2-math-g9-03",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Geometry & Measurements",
      "subStrand": "Pythagoras' Theorem",
      "difficulty": "Intermediate",
      "type": "numerical",
      "units": "cm",
      "prompt": "In a right-angled triangle ABC right-angled at B, hypotenuse AC is 25 cm and leg AB is 24 cm. Calculate the length of leg BC in centimetres.",
      "correctAnswer": "7",
      "acceptedAnswers": [
        "7",
        "7 cm",
        "7cm"
      ],
      "marks": 3,
      "hint": "Apply a^2 + b^2 = c^2, so BC^2 = 25^2 - 24^2.",
      "explanation": "By Pythagoras' theorem: BC^2 = AC^2 - AB^2 = 25^2 - 24^2 = 625 - 576 = 49. Taking the square root gives BC = 7 cm.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Applies the Pythagorean theorem to calculate unknown sides in right-angled triangles."
      }
    },
    {
      "id": "ke-cbc-exp2-math-g10-04",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Senior Secondary",
      "grade": "Grade 10",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Algebra",
      "subStrand": "Quadratic Equations",
      "difficulty": "Intermediate",
      "type": "multiple-choice",
      "prompt": "Determine the roots of the quadratic equation x^2 - 7x + 12 = 0 by factorisation.",
      "options": [
        "x = 3 and x = 4",
        "x = -3 and x = -4",
        "x = 2 and x = 6",
        "x = -2 and x = -6"
      ],
      "correctIndex": 0,
      "correctAnswer": "x = 3 and x = 4",
      "marks": 3,
      "hint": "Find two integers whose product is +12 and sum is -7.",
      "explanation": "The numbers are -3 and -4 since (-3)*(-4) = 12 and (-3) + (-4) = -7. Thus (x - 3)(x - 4) = 0, giving roots x = 3 and x = 4.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Factorises quadratic expressions to determine exact roots."
      }
    },
    {
      "id": "ke-cbc-exp2-sci-g7-05",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Matter & Energy",
      "subStrand": "Separation of Mixtures",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which laboratory separation technique is most suitable for recovering pure drinking water from saline ocean water?",
      "options": [
        "Simple Distillation",
        "Fractional Distillation",
        "Paper Chromatography",
        "Decantation"
      ],
      "correctIndex": 0,
      "correctAnswer": "Simple Distillation",
      "marks": 2,
      "hint": "Water evaporates and is then condensed back into pure liquid, leaving the non-volatile salts behind.",
      "explanation": "Simple distillation separates a pure liquid solvent from a non-volatile dissolved solute by heating to evaporate the water and passing steam through a Liebig condenser.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Identifies appropriate separation methods based on physical properties of mixtures."
      }
    },
    {
      "id": "ke-cbc-exp2-sci-g8-06",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Living Things",
      "subStrand": "Excretion in Humans",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which structural unit in the human urinary system is responsible for the ultrafiltration of blood plasma to generate glomerular filtrate?",
      "options": [
        "Nephron (Glomerulus & Bowman's Capsule)",
        "Hepatic lobule",
        "Pulmonary alveolus",
        "Pancreatic islet"
      ],
      "correctIndex": 0,
      "correctAnswer": "Nephron (Glomerulus & Bowman's Capsule)",
      "marks": 2,
      "hint": "This microscopic functional unit is located in the kidney cortex and medulla.",
      "explanation": "The nephron is the functional microscopic unit of the kidney. In Bowman's capsule, high hydrostatic blood pressure filters small molecules out of the glomerulus.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Describes the structure and function of the human excretory system."
      }
    },
    {
      "id": "ke-cbc-exp2-sci-g9-07",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Forces & Energy",
      "subStrand": "Electric Circuits",
      "difficulty": "Intermediate",
      "type": "true-false",
      "prompt": "In a series electric circuit, disconnecting or blowing one bulb causes all the other bulbs in that circuit branch to turn off.",
      "options": [
        "True",
        "False"
      ],
      "correctIndex": 0,
      "correctAnswer": "True",
      "marks": 2,
      "hint": "Series circuits have only one continuous pathway for electric current.",
      "explanation": "True. In a series circuit, there is only a single path for electrical current flow. A break at any point stops current through all components.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Analyzes circuit behavior in series and parallel electrical connections."
      }
    },
    {
      "id": "ke-cbc-exp2-sci-g10-08",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Senior Secondary",
      "grade": "Grade 10",
      "subject": "Biology",
      "subjectKey": "science",
      "strand": "Living Systems",
      "subStrand": "Cell Biology & Photosynthesis",
      "difficulty": "Foundation",
      "type": "short-answer",
      "prompt": "Name the green photosynthetic pigment located in chloroplast thylakoids that absorbs light energy during the light-dependent stage of photosynthesis.",
      "correctAnswer": "Chlorophyll",
      "acceptedAnswers": [
        "chlorophyll",
        "chlorophyl",
        "chlorophyll a",
        "chlorophyll b"
      ],
      "marks": 2,
      "hint": "It absorbs red and blue light while reflecting green light.",
      "explanation": "Chlorophyll is the primary photoreceptive pigment in plant chloroplasts responsible for absorbing solar photons to drive photolysis and ATP generation.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Identifies biochemical components involved in photosynthesis."
      }
    },
    {
      "id": "ke-cbc-exp2-soc-g7-09",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "Environment & Physical Geography",
      "subStrand": "East African Landforms",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which major geographical landform extending through Kenya was formed primarily by tectonic tensional forces pulling Earth's crust apart?",
      "options": [
        "The Great Rift Valley",
        "Mount Kenya Volcanic Cone",
        "The Nyika Plateau",
        "Lake Victoria Basin"
      ],
      "correctIndex": 0,
      "correctAnswer": "The Great Rift Valley",
      "marks": 2,
      "hint": "Faulting caused the land between parallel fault lines to subside.",
      "explanation": "The Great Rift Valley formed through tectonic rifting where tensional forces pulled tectonic plates apart, resulting in parallel normal faults and block subsidence.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Explains the tectonic processes that shaped East Africa's physical environment."
      }
    },
    {
      "id": "ke-cbc-exp2-soc-g8-10",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "Governance & Citizenship",
      "subStrand": "Arms of Government",
      "difficulty": "Intermediate",
      "type": "matching",
      "prompt": "Match each arm of the Government of Kenya with its constitutional mandate under the 2010 Constitution.",
      "pairs": [
        {
          "key": "Parliament (Legislature)",
          "item": "Parliament (Legislature)",
          "val": "Debating bills, enacting national laws, and approving national budgets",
          "match": "Debating bills, enacting national laws, and approving national budgets"
        },
        {
          "key": "National Executive",
          "item": "National Executive",
          "val": "Enforcing laws, administering public policy, and national security",
          "match": "Enforcing laws, administering public policy, and national security"
        },
        {
          "key": "Judiciary",
          "item": "Judiciary",
          "val": "Interpreting the constitution and administering impartial justice",
          "match": "Interpreting the constitution and administering impartial justice"
        }
      ],
      "correctAnswer": "Matching Complete",
      "marks": 3,
      "hint": "Review the separation of powers established in Chapters 8, 9, and 10 of the Constitution of Kenya.",
      "explanation": "Parliament makes laws, the Executive implements them, and the Judiciary interprets laws and resolves disputes under the doctrine of separation of powers.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Differentiates between the roles of the three arms of the national government."
      }
    },
    {
      "id": "ke-cbc-exp2-soc-g9-11",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Social Studies",
      "subjectKey": "social-studies",
      "strand": "Citizenship & Human Rights",
      "subStrand": "Rights of the Child",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "According to Article 53 of the Constitution of Kenya 2010, every child has the constitutional right to free and compulsory:",
      "options": [
        "Basic education",
        "Higher university education",
        "Foreign language immersion",
        "Vocational certification"
      ],
      "correctIndex": 0,
      "correctAnswer": "Basic education",
      "marks": 2,
      "hint": "Article 53(1)(b) specifically protects every Kenyan child's right to foundation learning.",
      "explanation": "Article 53(1)(b) of the Constitution of Kenya stipulates that every child has the right to free and compulsory basic education.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Identifies constitutional rights and protections afforded to children in Kenya."
      }
    },
    {
      "id": "ke-cbc-exp2-agri-g7-12",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Crop Production & Soil Conservation",
      "subStrand": "Soil Conservation Measures",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which physical soil conservation structure involves throwing excavated soil uphill along the contour line to create a terrace embankment?",
      "options": [
        "Fanya Juu Terraces",
        "Fanya Chini Terraces",
        "Broad-bed Furrows",
        "Strip Cropping"
      ],
      "correctIndex": 0,
      "correctAnswer": "Fanya Juu Terraces",
      "marks": 2,
      "hint": "'Fanya Juu' is a Swahili term meaning 'throw it upwards'.",
      "explanation": "In Fanya Juu terracing, soil is excavated and placed on the upper side of the trench, forming a ridge that slows down and traps runoff water on steep slopes.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Identifies physical structures used to prevent soil erosion on sloped agricultural land."
      }
    },
    {
      "id": "ke-cbc-exp2-agri-g8-13",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Animal Production",
      "subStrand": "Poultry Management",
      "difficulty": "Intermediate",
      "type": "numerical",
      "units": "°C",
      "prompt": "What is the optimal artificial incubation temperature in whole degrees Celsius maintained for hatching fertile domestic chicken eggs?",
      "correctAnswer": "38",
      "acceptedAnswers": [
        "38",
        "37.5",
        "37.8",
        "37",
        "38°C",
        "38 C"
      ],
      "marks": 2,
      "hint": "The standard incubation temperature ranges around 37.5 to 38 degrees Celsius (approx 100°F).",
      "explanation": "The optimal incubation temperature for domestic fowl eggs is approximately 37.5°C to 38°C (around 100°F). Sustained temperatures outside this range result in poor embryonic development.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Applies correct environmental controls for artificial poultry incubation."
      }
    },
    {
      "id": "ke-cbc-exp2-agri-g9-14",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Agriculture & Nutrition",
      "subjectKey": "agriculture",
      "strand": "Food Preservation & Processing",
      "subStrand": "Vegetable Preservation",
      "difficulty": "Foundation",
      "type": "true-false",
      "prompt": "Blanching green vegetables in boiling water or steam prior to freezing or drying inactivates naturally occurring enzymes that cause flavor loss and texture degradation.",
      "options": [
        "True",
        "False"
      ],
      "correctIndex": 0,
      "correctAnswer": "True",
      "marks": 2,
      "hint": "Heat denatures oxidative enzymes like catalase and peroxidase.",
      "explanation": "True. Blanching heats vegetables briefly to denature enzymes that would otherwise cause undesirable changes in flavor, color, and nutrient content during storage.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Explains the scientific basis of food preservation techniques."
      }
    },
    {
      "id": "ke-cbc-exp2-pretech-g7-15",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 7",
      "subject": "Pre-Technical Studies",
      "subjectKey": "pre-technical",
      "strand": "Safety in the Workshop",
      "subStrand": "Personal Protective Equipment",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which item of Personal Protective Equipment (PPE) is mandatory to protect a craftsperson's eyes when operating woodworking machinery or chipping metal?",
      "options": [
        "Impact-resistant Safety Goggles",
        "Acoustic Ear Defenders",
        "Thermal Welding Gauntlets",
        "Steel-toe Safety Boots"
      ],
      "correctIndex": 0,
      "correctAnswer": "Impact-resistant Safety Goggles",
      "marks": 2,
      "hint": "Eye protection prevents corneal abrasions from flying swarf, chips, and dust.",
      "explanation": "Safety goggles provide sealed eye protection preventing high-velocity wood splinters, metal chips, and particulate debris from entering the eyes.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Selects and uses appropriate PPE in technical workshop environments."
      }
    },
    {
      "id": "ke-cbc-exp2-pretech-g8-16",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Pre-Technical Studies",
      "subjectKey": "pre-technical",
      "strand": "Materials & Processing",
      "subStrand": "Ferrous & Non-Ferrous Metals",
      "difficulty": "Foundation",
      "type": "multiple-choice",
      "prompt": "Which of the following engineering metals is categorized as a ferrous metal due to containing iron as its primary constituent?",
      "options": [
        "Mild Steel",
        "Commercial Aluminum",
        "Cast Brass",
        "Electrolytic Copper"
      ],
      "correctIndex": 0,
      "correctAnswer": "Mild Steel",
      "marks": 2,
      "hint": "Ferrous metals contain iron and are typically magnetic.",
      "explanation": "Mild steel is an alloy of iron and carbon (less than 0.25% carbon), making it a ferrous metal. Copper, aluminum, and brass do not contain iron as their base metal.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Classifies workshop materials into ferrous and non-ferrous categories."
      }
    },
    {
      "id": "ke-cbc-exp2-pretech-g9-17",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 9",
      "subject": "Pre-Technical Studies",
      "subjectKey": "pre-technical",
      "strand": "Technical Drawing",
      "subStrand": "Orthographic Projection",
      "difficulty": "Intermediate",
      "type": "ordering",
      "prompt": "Order the sequence of practical steps when setting up and executing a multi-view orthographic drawing.",
      "correctOrder": [
        "Affix drawing sheet squarely to the drawing board using masking tape",
        "Draw border margin lines and complete standard title block details",
        "Construct front elevation using light construction lines",
        "Project horizontal and vertical lines to lay out plan and end elevations",
        "Darken all finished visible outlines and insert standard dimension lines"
      ],
      "correctAnswer": [
        "Affix drawing sheet squarely to the drawing board using masking tape",
        "Draw border margin lines and complete standard title block details",
        "Construct front elevation using light construction lines",
        "Project horizontal and vertical lines to lay out plan and end elevations",
        "Darken all finished visible outlines and insert standard dimension lines"
      ],
      "marks": 4,
      "hint": "Always begin with paper mounting and margins before constructing elevations.",
      "explanation": "Correct drafting procedure starts with secure paper alignment, margin and title block construction, followed by projection line layouts, and finishes with outline darkening and dimensioning.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Executes standardized technical drawing workflows in correct sequence."
      }
    },
    {
      "id": "ke-cbc-exp2-pretech-g10-18",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Senior Secondary",
      "grade": "Grade 10",
      "subject": "Pre-Technical Studies",
      "subjectKey": "pre-technical",
      "strand": "Electrical & Electronic Systems",
      "subStrand": "Ohm's Law",
      "difficulty": "Intermediate",
      "type": "numerical",
      "units": "A",
      "prompt": "According to Ohm's Law (V = I * R), what current in Amperes flows through an electrical heating element of resistance 20 Ohms when connected to a 120 V direct-current source?",
      "correctAnswer": "6",
      "acceptedAnswers": [
        "6",
        "6 A",
        "6A",
        "6 Amperes"
      ],
      "marks": 3,
      "hint": "Rearrange Ohm's law to solve for current: I = V / R.",
      "explanation": "Current I = V / R = 120 V / 20 Ω = 6 Amperes.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Calculates electrical circuit parameters using Ohm's Law."
      }
    },
    {
      "id": "ke-cbc-exp2-math-g8-19",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Mathematics",
      "subjectKey": "maths",
      "strand": "Data Handling & Probability",
      "subStrand": "Measures of Central Tendency",
      "difficulty": "Foundation",
      "type": "numerical",
      "prompt": "Find the arithmetic mean of the following mathematics test scores: 12, 15, 15, 18, 20, 22, and 24.",
      "correctAnswer": "18",
      "acceptedAnswers": [
        "18",
        "18.0"
      ],
      "marks": 2,
      "hint": "Sum all 7 numbers and divide by the count of 7.",
      "explanation": "Sum = 12 + 15 + 15 + 18 + 20 + 22 + 24 = 126. Mean = 126 / 7 = 18.",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Calculates arithmetic mean for ungrouped numerical data."
      }
    },
    {
      "id": "ke-cbc-exp2-sci-g8-20",
      "country": "Kenya",
      "curriculum": "kenya-cbc",
      "educationStage": "Junior School",
      "grade": "Grade 8",
      "subject": "Integrated Science",
      "subjectKey": "integrated-science",
      "strand": "Forces & Energy",
      "subStrand": "Reflection of Light",
      "difficulty": "Foundation",
      "type": "fill-in-blank",
      "prompt": "The primary law of reflection states that the angle of incidence is always equal to the angle of ________.",
      "correctAnswer": "reflection",
      "acceptedAnswers": [
        "reflection",
        "reflectance"
      ],
      "marks": 2,
      "hint": "When light bounces off a smooth mirror surface, angle i = angle r.",
      "explanation": "The law of reflection states that the angle of incidence equals the angle of reflection (measured relative to the normal).",
      "competencyDescriptor": {
        "level": "Meeting Expectations (ME)",
        "rubric": "Applies the laws of reflection to explain the behavior of optical rays."
      }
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
        `x = ${x + 1}`,
        `x = ${Math.max(1, x - 1)}`,
        `x = ${x + 2}`
      ];
      const allOpts = [`x = ${x}`, ...wrongOpts].sort(() => Math.random() - 0.5);

      return {
        id: `gen-mat-lin-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Mathematics",
        subjectKey: "maths",
        strand: "Algebra",
        subStrand: "Linear Equations",
        difficulty: "Intermediate",
        type: "multiple-choice",
        prompt: `Solve for x in the linear algebraic equation: ${a}x + ${b} = ${c}. What is the value of x?`,
        options: allOpts,
        correctIndex: allOpts.indexOf(`x = ${x}`),
        correctAnswer: `x = ${x}`,
        hint: `Subtract ${b} from both sides: ${a}x = ${c - b}. Then divide by ${a}.`,
        explanation: `${a}x = ${c} - ${b} = ${c - b}. Dividing both sides by ${a} gives x = ${x}.`,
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

      const wrongOpts = [`${pct + 5}%`, `${Math.max(5, pct - 5)}%`, `${pct * 2}%`];
      const allOpts = [`${pct}%`, ...wrongOpts].sort(() => Math.random() - 0.5);

      return {
        id: `gen-mat-prof-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Mathematics",
        subjectKey: "maths",
        strand: "Commercial Arithmetic",
        subStrand: "Profit Percentage",
        difficulty: "Intermediate",
        type: "multiple-choice",
        prompt: `A business vendor bought ${item} for KES ${cost.toLocaleString()} and sold it for KES ${sp.toLocaleString()}. Calculate the percentage profit.`,
        options: allOpts,
        correctIndex: allOpts.indexOf(`${pct}%`),
        correctAnswer: `${pct}%`,
        hint: `Profit = KES ${profit.toLocaleString()}. Percentage Profit = (${profit} / ${cost}) * 100%.`,
        explanation: `Profit = KES ${sp} - KES ${cost} = KES ${profit}. Profit % = (${profit} / ${cost}) * 100% = ${pct}%.`,
        isProcedural: true
      };
    },

    // 3. Integrated Science: Microscope Magnification
    science_microscope_magnification: function () {
      const ep = [5, 10, 15][Math.floor(Math.random() * 3)];
      const ob = [10, 20, 40][Math.floor(Math.random() * 3)];
      const total = ep * ob;

      const wrongOpts = [`${ep + ob}x`, `${total / 2}x`, `${total * 2}x`];
      const allOpts = [`${total}x`, ...wrongOpts].sort(() => Math.random() - 0.5);

      return {
        id: `gen-sci-mag-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Integrated Science",
        subjectKey: "integrated-science",
        strand: "Living Things",
        subStrand: "Microscope Optics",
        difficulty: "Foundation",
        type: "multiple-choice",
        prompt: `If a learner uses an eyepiece lens of ${ep}x magnification and an objective lens of ${ob}x magnification on a compound light microscope, what is the total specimen magnification?`,
        options: allOpts,
        correctIndex: allOpts.indexOf(`${total}x`),
        correctAnswer: `${total}x`,
        hint: `Total Magnification = Eyepiece power * Objective power (${ep} * ${ob}).`,
        explanation: `Total magnification = ${ep} * ${ob} = ${total}x. Lens magnifications multiply.`,
        isProcedural: true
      };
    },

    // 4. Integrated Science: Ohm's Law
    science_ohms_law: function () {
      const current = [0.5, 1.0, 1.5, 2.0][Math.floor(Math.random() * 4)];
      const resistance = [10, 20, 30, 40][Math.floor(Math.random() * 4)];
      const voltage = current * resistance;

      return {
        id: `gen-sci-ohm-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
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
        prompt: `An electric heater coil with a resistance of ${resistance} Ω carries a current of ${current} A. Calculate the voltage across the coil in Volts (V).`,
        correctAnswer: String(voltage),
        acceptedAnswers: [String(voltage), `${voltage} V`, `${voltage}V`],
        hint: `Recall Ohm's Law: V = I * R = ${current} * ${resistance}.`,
        explanation: `V = I * R = ${current} A * ${resistance} Ω = ${voltage} V.`,
        isProcedural: true
      };
    },

    // 5. Pre-Technical Studies: Electrical Power (P = V * I)
    pretech_power_calculation: function () {
      const v = [12, 24, 110, 240][Math.floor(Math.random() * 4)];
      const i = [1, 2, 3, 5][Math.floor(Math.random() * 4)];
      const p = v * i;

      return {
        id: `gen-pts-pow-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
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
        prompt: `An electric soldering iron operates at a voltage of ${v} V and draws a current of ${i} A. What is its power rating in Watts (W)?`,
        correctAnswer: String(p),
        acceptedAnswers: [String(p), `${p} W`, `${p}W`],
        hint: `Power (P) = Voltage (V) * Current (I) = ${v} * ${i}.`,
        explanation: `P = V * I = ${v} V * ${i} A = ${p} W.`,
        isProcedural: true
      };
    },

    // 6. Agriculture: Seed Germination
    agriculture_seed_germination: function () {
      const total = 100;
      const germinated = [75, 80, 85, 90, 95][Math.floor(Math.random() * 5)];

      return {
        id: `gen-agr-germ-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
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
        prompt: `A student places ${total} maize seeds in a germination box. If ${germinated} seeds sprout successfully, what is the seed germination rate in percentage?`,
        correctAnswer: String(germinated),
        acceptedAnswers: [String(germinated), `${germinated}%`, `${germinated} percent`],
        hint: `Germination % = (Germinated / Total) * 100% = (${germinated} / ${total}) * 100%.`,
        explanation: `Germination rate = (${germinated} / ${total}) * 100% = ${germinated}%.`,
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
        id: `gen-eng-voi-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "English",
        subjectKey: "english",
        strand: "Grammar",
        subStrand: "Passive Voice",
        difficulty: "Intermediate",
        type: "multiple-choice",
        prompt: `Choose the correct passive voice sentence for: '${item.active}'`,
        options: allOpts,
        correctIndex: allOpts.indexOf(item.passive),
        correctAnswer: item.passive,
        hint: "The direct object moves to the front and the verb takes past tense 'was/were + past participle'.",
        explanation: `Active: '${item.active}' => Passive: '${item.passive}'`,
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
        id: `gen-kis-nge-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Kiswahili",
        subjectKey: "kiswahili",
        strand: "Sarufi",
        subStrand: "Ngeli za Nomino",
        difficulty: "Foundation",
        type: "multiple-choice",
        prompt: `Nomino '${item.word}' huingizwa katika ngeli gani ya Kiswahili Sanifu?`,
        options,
        correctIndex: options.indexOf(item.ngeli),
        correctAnswer: item.ngeli,
        hint: "Angalia viambishi awali vya umoja na wingi.",
        explanation: `Nomino '${item.word}' ipo katika ngeli ya ${item.ngeli}.`,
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
        id: `gen-soc-cou-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        country: "Kenya",
        curriculum: "kenya-cbc",
        grade: "Grade 8",
        subject: "Social Studies",
        subjectKey: "social-studies",
        strand: "Governance",
        subStrand: "Devolution County Codes",
        difficulty: "Intermediate",
        type: "multiple-choice",
        prompt: `Under the First Schedule of the Constitution of Kenya (2010), what is the official county numerical code assigned to ${item.county} County?`,
        options: allOpts,
        correctIndex: allOpts.indexOf(String(item.code)),
        correctAnswer: String(item.code),
        hint: "County codes run sequentially from County 001 (Mombasa) to County 047 (Nairobi).",
        explanation: `${item.county} County is officially designated as County Code ${item.code}.`,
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

      if ((cloned.type === 'ordering' || cloned.type === 'sequencing') && !cloned.items && Array.isArray(cloned.correctOrder)) {
        let scrambled = [...cloned.correctOrder];
        for (let i = scrambled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
        }
        cloned.items = scrambled;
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

  /**
   * Dedicated Randomised Quiz Question Generator
   * Strictly enforces Grade & Subject isolation, Strand targeting, Option shuffling with
   * correct-answer preservation, and explicit error reporting if the verified pool is insufficient.
   */
  function generateRandomQuizQuestions(options = {}) {
    const {
      grade = 'Grade 8',
      subject = 'Integrated Science',
      strand = 'all',
      subStrand = 'all',
      difficulty = 'all',
      questionCount = 5,
      questionTypes = 'all',
      randomizeOptions = true,
      studentId = null,
      excludeIds = []
    } = options;

    const normGrade = (grade || '').trim().toLowerCase();
    const normSub = (subject || '').trim().toLowerCase();
    const requested = Math.max(1, Number(questionCount) || 5);

    // 1. Strict Grade & Subject Isolation
    let pool = QUESTION_BANK.filter(q => {
      if (!isValidQuestion(q)) return false;
      // Grade check
      if (normGrade && normGrade !== 'all') {
        const qGrade = (q.grade || '').toLowerCase().trim();
        if (qGrade !== normGrade) return false;
      }
      // Subject check
      if (normSub && normSub !== 'all') {
        const qSub = (q.subject || '').toLowerCase().trim();
        const qKey = (q.subjectKey || '').toLowerCase().trim();
        const isMatch = (qSub === normSub || qKey === normSub ||
          (normSub === 'maths' && qSub === 'mathematics') ||
          (normSub === 'mathematics' && (qKey === 'maths' || qSub === 'mathematics')) ||
          (normSub === 'science' && (qKey === 'integrated-science' || qSub === 'integrated science')) ||
          (normSub === 'integrated science' && (qKey === 'integrated-science' || qSub === 'integrated science')) ||
          (normSub === 'pre-technical' && qKey === 'pre-technical') ||
          (normSub === 'agriculture' && (qKey === 'agriculture' || qSub.includes('agriculture'))) ||
          (normSub === 'social studies' && (qKey === 'social-studies' || qSub.includes('social'))) ||
          (normSub === 'kiswahili' && qKey === 'kiswahili') ||
          (normSub === 'english' && qKey === 'english') ||
          (normSub === 'biology' && (qKey === 'biology' || qSub === 'biology')) ||
          (normSub === 'chemistry' && (qKey === 'chemistry' || qSub === 'chemistry')) ||
          (normSub === 'physics' && (qKey === 'physics' || qSub === 'physics')));
        if (!isMatch) return false;
      }
      return true;
    });

    // 2. Strand / Sub-Strand Filter
    if (strand && strand !== 'all') {
      const strandTarget = strand.toLowerCase().trim();
      const strandFiltered = pool.filter(q => {
        const s = (q.strand || '').toLowerCase().trim();
        return s.includes(strandTarget) || strandTarget.includes(s);
      });
      if (strandFiltered.length > 0) {
        pool = strandFiltered;
      } else {
        return {
          success: false,
          error: `Insufficient questions in question bank for ${grade} ${subject} under strand "${strand}". Found 0 matching questions in this specific strand. Please select another strand or choose "All Strands".`,
          availableCount: 0,
          questions: []
        };
      }
    }

    // 3. Difficulty Filter
    if (difficulty && difficulty !== 'all') {
      const diffTarget = difficulty.toLowerCase().trim();
      const diffFiltered = pool.filter(q => (q.difficulty || '').toLowerCase().trim() === diffTarget);
      if (diffFiltered.length >= requested) {
        pool = diffFiltered;
      } else if (diffFiltered.length > 0) {
        // Prioritize requested difficulty first, then fallback to other difficulties within the same subject & grade
        const otherDiff = pool.filter(q => (q.difficulty || '').toLowerCase().trim() !== diffTarget);
        pool = [...diffFiltered, ...otherDiff];
      }
    }

    // 4. Question Types Filter
    if (questionTypes && questionTypes !== 'all') {
      const typesList = Array.isArray(questionTypes) ? questionTypes : [questionTypes];
      const typeSet = new Set(typesList.map(t => t.toLowerCase().trim()));
      const typeFiltered = pool.filter(q => {
        const qType = (q.type || '').toLowerCase().trim();
        return typeSet.has(qType) || (typeSet.has('multiple-choice') && (qType === 'mcq' || qType === 'multiple_choice'));
      });
      if (typeFiltered.length > 0) {
        pool = typeFiltered;
      }
    }

    // 5. Exclude already used IDs
    if (Array.isArray(excludeIds) && excludeIds.length > 0) {
      const exSet = new Set(excludeIds);
      pool = pool.filter(q => !exSet.has(q.id));
    }

    // 6. Insufficient Questions Check (Zero Synthetic Questions Policy)
    if (pool.length === 0) {
      return {
        success: false,
        error: `No verified questions found in question bank matching Grade: ${grade}, Subject: ${subject}. Please choose another subject or grade.`,
        availableCount: 0,
        questions: []
      };
    }

    const warning = (pool.length < requested)
      ? `Provided all ${pool.length} available question(s) for ${grade} ${subject} (requested ${requested}).`
      : null;

    // 7. Fisher-Yates uniform shuffle (Guarantees genuine random distribution & 0 duplicates)
    let shuffled = [...pool];
    if (studentId) {
      let seed = 0;
      for (let i = 0; i < studentId.length; i++) {
        seed = (seed * 31 + studentId.charCodeAt(i)) >>> 0;
      }
      const seededRng = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return (seed >>> 0) / 4294967296;
      };
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(seededRng() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
    } else {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
    }

    const selectedCount = Math.min(requested, shuffled.length);
    const selected = shuffled.slice(0, selectedCount);

    // 8. Randomize Options for Multiple Choice Questions (Preserving Correct Answer Mapping)
    const processedQuestions = selected.map((q, idx) => {
      const cloned = JSON.parse(JSON.stringify(q));
      cloned.itemNumber = idx + 1;
      cloned.marks = Number(cloned.marks || cloned.maxMarks) || 2;
      cloned.curriculumStrand = cloned.strand || cloned.curriculumStrand;
      cloned.curriculumSubStrand = cloned.subStrand || cloned.curriculumSubStrand;

      if (randomizeOptions && (cloned.type === 'multiple-choice' || cloned.type === 'mcq') && Array.isArray(cloned.options) && cloned.options.length > 2) {
        const hasAllOfAbove = cloned.options.some(o => /all of the above|none of the above/i.test(o));
        if (!hasAllOfAbove) {
          const originalCorrect = (cloned.correctIndex !== undefined && cloned.options[cloned.correctIndex])
            ? cloned.options[cloned.correctIndex]
            : cloned.correctAnswer;

          const indexed = cloned.options.map((opt, i) => ({
            opt,
            isCorrect: (i === cloned.correctIndex || opt === originalCorrect),
            wrongExp: cloned.wrongExplanations ? cloned.wrongExplanations[i] : ''
          }));

          for (let i = indexed.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
          }

          cloned.options = indexed.map(item => item.opt);
          cloned.correctIndex = indexed.findIndex(item => item.isCorrect);
          cloned.correctAnswer = originalCorrect;
          if (cloned.wrongExplanations) {
            cloned.wrongExplanations = indexed.map(item => item.wrongExp);
          }
        }
      }

      if ((cloned.type === 'ordering' || cloned.type === 'sequencing') && !cloned.items && Array.isArray(cloned.correctOrder)) {
        let scrambled = [...cloned.correctOrder];
        for (let i = scrambled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
        }
        cloned.items = scrambled;
      }

      return cloned;
    });

    return {
      success: true,
      count: processedQuestions.length,
      availableCount: pool.length,
      warning: warning || null,
      grade,
      subject,
      questions: processedQuestions
    };
  }

  function getCurriculumOptions(grade = 'Grade 8', subject = null) {
    const normGrade = (grade || '').trim().toLowerCase();
    const normSub = subject ? (subject || '').trim().toLowerCase() : null;

    const filtered = QUESTION_BANK.filter(item => {
      if (!item.grade) return false;
      if (normGrade && normGrade !== 'all' && item.grade.toLowerCase().trim() !== normGrade) return false;
      if (normSub && normSub !== 'all') {
        const qSub = (item.subject || '').toLowerCase().trim();
        const qKey = (item.subjectKey || '').toLowerCase().trim();
        const match = qSub === normSub || qKey === normSub ||
          (normSub === 'maths' && qSub === 'mathematics') ||
          (normSub === 'mathematics' && (qKey === 'maths' || qSub === 'mathematics')) ||
          (normSub === 'science' && (qKey === 'integrated-science' || qSub === 'integrated science')) ||
          (normSub === 'integrated science' && (qKey === 'integrated-science' || qSub === 'integrated science')) ||
          (normSub === 'pre-technical' && qKey === 'pre-technical') ||
          (normSub === 'agriculture' && (qKey === 'agriculture' || qSub.includes('agriculture'))) ||
          (normSub === 'social studies' && (qKey === 'social-studies' || qSub.includes('social'))) ||
          (normSub === 'kiswahili' && qKey === 'kiswahili') ||
          (normSub === 'english' && qKey === 'english');
        if (!match) return false;
      }
      return true;
    });

    const subSet = new Set();
    const strandSet = new Set();
    const subStrandSet = new Set();

    filtered.forEach(item => {
      if (item.subject) subSet.add(item.subject);
      if (item.strand) strandSet.add(item.strand);
      if (item.subStrand) subStrandSet.add(item.subStrand);
    });

    return {
      grade,
      subject,
      subjects: Array.from(subSet),
      strands: Array.from(strandSet),
      subStrands: Array.from(subStrandSet),
      count: filtered.length
    };
  }

  // Attach methods
  QUESTION_BANK.getQuestions = getQuestions;
  QUESTION_BANK.generateRandomQuizQuestions = generateRandomQuizQuestions;
  QUESTION_BANK.validateAnswer = validateAnswer;
  QUESTION_BANK.getCurriculumOptions = getCurriculumOptions;
  QUESTION_BANK.PROCEDURAL_GENERATORS = PROCEDURAL_GENERATORS;
  QUESTION_BANK.sessionServedIds = sessionServedIds;

  return {
    QUESTION_BANK,
    STATIC_QUESTIONS,
    PROCEDURAL_GENERATORS,
    getQuestions,
    generateRandomQuizQuestions,
    validateAnswer,
    getCurriculumOptions
  };
});

// =============================================================================
// MYRO EDUCATION PLATFORM — INTELLIGENT QUESTION GENERATION & ANTI-REPETITION ENGINE
// CBC KICD (PP1–Grade 12), Multi-Format, Mathematical Verification & Persistent History
// =============================================================================

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const kicdQuizBank = require('./kicd_quiz_bank.js');
const CurriculumData = require('./curriculum_data.js');
const assessmentDb = require('./assessment_db.js');
const monitoringService = require('./monitoring_service.js');

// Helper: Build 4 guaranteed-unique multiple-choice options including exact correct answer
function buildUniqueOptions(correct, candidates = [], fallbackFn = null, rng = Math.random) {
  const correctStr = String(correct).trim();
  const seen = new Set([correctStr.toLowerCase()]);
  const opts = [correctStr];
  for (const c of candidates) {
    if (opts.length >= 4) break;
    const cs = String(c).trim();
    if (!cs) continue;
    if (!seen.has(cs.toLowerCase())) {
      seen.add(cs.toLowerCase());
      opts.push(cs);
    }
  }
  let guard = 0;
  while (opts.length < 4 && guard < 25) {
    guard += 1;
    const fb = typeof fallbackFn === 'function' ? String(fallbackFn(guard)).trim() : `${correctStr} (${guard})`;
    if (fb && !seen.has(fb.toLowerCase())) {
      seen.add(fb.toLowerCase());
      opts.push(fb);
    }
  }
  return shuffleArray(opts, rng);
}

// Helper: Secure Random Integer in [min, max]
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper: Seeded pseudo-random generator for reproducible individualised student variants
function createSeededRandom(seedStr) {
  let h = 0x811c9dc5;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return function() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

// Helper: Shuffle array
function shuffleArray(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Helper: Clean string for normalization
function normStr(str) {
  return String(str || '').trim().toLowerCase();
}

// Canonical subject keys
function getCanonicalSubject(subject) {
  return kicdQuizBank.canonicalSubjectKey(subject);
}

// =============================================================================
// 1. QUESTION TEMPLATE REGISTRY & PARAMETRIC VARIATION GENERATORS
// =============================================================================

const TEMPLATE_REGISTRY = [
  // ---------------------------------------------------------------------------
  // MATHEMATICS (Grade 7 - 9: Junior Secondary)
  // ---------------------------------------------------------------------------
  {
    templateId: 'tmpl-g8-math-linear-eq',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 8',
    strand: 'Linear Equations in One Unknown',
    learningObjective: 'Formulate and solve one-step and two-step linear equations in one unknown',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      // Equation: a * x + b = c  =>  x = (c - b) / a
      const a = Math.floor(rng() * 7) + 2; // 2..8
      const x = Math.floor(rng() * 11) + 2; // 2..12
      const b = Math.floor(rng() * 19) + 1; // 1..19
      const c = a * x + b;
      
      const prompt = `Solve for x in the linear equation: ${a}x + ${b} = ${c}`;
      const correct = String(x);
      
      // Plausible distractors:
      // 1: x + 1
      // 2: (c + b) / a (forgot to subtract b)
      // 3: x - 1
      const distractors = new Set();
      distractors.add(String(x + 1));
      distractors.add(String(Math.max(1, Math.round((c + b) / a))));
      distractors.add(String(Math.max(1, x - 1)));
      if (distractors.has(correct)) distractors.delete(correct);
      
      let optArr = Array.from(distractors).slice(0, 3);
      while (optArr.length < 3) {
        const fake = String(x + optArr.length + 2);
        if (!optArr.includes(fake) && fake !== correct) optArr.push(fake);
      }
      optArr.push(correct);
      optArr = shuffleArray(optArr, rng);

      return {
        templateId: 'tmpl-g8-math-linear-eq',
        variationId: `var-a${a}-b${b}-c${c}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `Subtract ${b} from both sides: ${a}x = ${c - b}. Then divide by ${a}: x = ${c - b} / ${a} = ${x}.`,
        markingCriteria: '1 mark for subtracting constant, 1 mark for isolating x.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },
  {
    templateId: 'tmpl-g8-math-commercial-profit',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 8',
    strand: 'Commercial Arithmetic',
    learningObjective: 'Calculate percentage profit and loss on trading transactions',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      // Cost price CP, Selling price SP = CP * (1 + p/100)
      const cp = (Math.floor(rng() * 10) + 2) * 500; // 1000..6000
      const p = (Math.floor(rng() * 5) + 1) * 5; // 5%, 10%, 15%, 20%, 25%
      const profit = (cp * p) / 100;
      const sp = cp + profit;

      const prompt = `A shopkeeper in Nairobi bought a sack of maize for KSh ${cp.toLocaleString()} and sold it for KSh ${sp.toLocaleString()}. Calculate the percentage profit made.`;
      const correct = `${p}%`;

      const optArr = buildUniqueOptions(
        correct,
        [
          `${p + 5}%`,
          `${Math.max(2, p - 5)}%`,
          `${Math.round((profit / sp) * 100)}%`,
          `${p + 10}%`
        ],
        (k) => `${p + k * 7}%`,
        rng
      );

      return {
        templateId: 'tmpl-g8-math-commercial-profit',
        variationId: `var-cp${cp}-p${p}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `Profit = Selling Price - Buying Price = KSh ${sp} - KSh ${cp} = KSh ${profit}. Percentage profit = (Profit / Cost Price) * 100 = (${profit} / ${cp}) * 100 = ${p}%.`,
        markingCriteria: '1 mark for finding profit amount, 1 mark for percentage calculation.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },
  {
    templateId: 'tmpl-g8-math-cylinder-volume',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 8',
    strand: 'Geometry & Mensuration',
    learningObjective: 'Calculate the volume of a cylinder using pi = 22/7',
    difficulty: 'Challenge',
    format: 'numerical',
    generate(rng = Math.random) {
      // r in multiples of 7, h in 2..15
      const rMultiplier = Math.floor(rng() * 2) + 1; // 1 or 2
      const r = rMultiplier * 7; // 7 or 14 cm
      const h = Math.floor(rng() * 10) + 5; // 5..14 cm
      // V = (22/7) * r * r * h
      const volume = (22 / 7) * r * r * h;

      const prompt = `A cylindrical water storage container has a base radius of ${r} cm and a height of ${h} cm. Using π = 22/7, calculate the volume of the container in cm³.`;
      const correct = String(Math.round(volume));

      return {
        templateId: 'tmpl-g8-math-cylinder-volume',
        variationId: `var-r${r}-h${h}`,
        prompt,
        correctAnswer: correct,
        acceptedAnswers: [correct, `${correct} cm³`, `${correct}cm3`, `${correct} cm3`],
        explanation: `Volume = π * r² * h = (22/7) * ${r} * ${r} * ${h} = ${volume} cm³.`,
        markingCriteria: '1 mark for formula substitution, 1 mark for correct numerical computation.',
        maxMarks: 2,
        format: 'numerical',
        type: 'numerical'
      };
    }
  },
  {
    templateId: 'tmpl-g8-math-pythagoras',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 8',
    strand: 'Pythagorean Theorem',
    learningObjective: 'Apply the Pythagorean theorem to find the hypotenuse of a right-angled triangle',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const baseTriples = [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
        [9, 40, 41],
        [12, 35, 37],
        [20, 21, 29]
      ];
      const base = baseTriples[Math.floor(rng() * baseTriples.length)];
      const k = Math.floor(rng() * 4) + 1; // 1..4 multiplier
      const a = base[0] * k;
      const b = base[1] * k;
      const c = base[2] * k;
      const unit = rng() > 0.5 ? 'cm' : 'm';
      const findHypotenuse = rng() > 0.4;

      if (findHypotenuse) {
        const prompt = `In a right-angled triangle, the two perpendicular sides measure ${a} ${unit} and ${b} ${unit}. What is the length of the hypotenuse?`;
        const correct = `${c} ${unit}`;
        const optArr = shuffleArray([
          `${c} ${unit}`,
          `${a + b} ${unit}`,
          `${c + 2 * k} ${unit}`,
          `${Math.round(Math.sqrt(Math.abs(b * b - a * a))) || (c - 3)} ${unit}`
        ], rng);

        return {
          templateId: 'tmpl-g8-math-pythagoras',
          variationId: `var-trip-${a}-${b}-${c}-${unit}-hyp`,
          prompt,
          options: optArr,
          correctAnswer: correct,
          correctOptionIndex: optArr.indexOf(correct),
          explanation: `By Pythagoras theorem: c² = a² + b² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}. Therefore, c = √${c * c} = ${c} ${unit}.`,
          markingCriteria: '1 mark for Pythagorean identity, 1 mark for correct hypotenuse length with units.',
          maxMarks: 2,
          format: 'multiple-choice',
          type: 'multiple-choice'
        };
      } else {
        const prompt = `A right-angled triangle has a hypotenuse of ${c} ${unit} and one perpendicular side of ${a} ${unit}. Calculate the length of the other perpendicular side.`;
        const correct = `${b} ${unit}`;
        const optArr = shuffleArray([
          `${b} ${unit}`,
          `${c - a} ${unit}`,
          `${b + 2 * k} ${unit}`,
          `${Math.round(Math.sqrt(c * c + a * a))} ${unit}`
        ], rng);

        return {
          templateId: 'tmpl-g8-math-pythagoras',
          variationId: `var-trip-${a}-${b}-${c}-${unit}-leg`,
          prompt,
          options: optArr,
          correctAnswer: correct,
          correctOptionIndex: optArr.indexOf(correct),
          explanation: `By Pythagoras theorem: b² = c² - a² = ${c}² - ${a}² = ${c * c} - ${a * a} = ${b * b}. Therefore, b = √${b * b} = ${b} ${unit}.`,
          markingCriteria: '1 mark for Pythagorean rearrangement, 1 mark for correct perpendicular side length with units.',
          maxMarks: 2,
          format: 'multiple-choice',
          type: 'multiple-choice'
        };
      }
    }
  },
  {
    templateId: 'tmpl-g8-math-simple-interest',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 8',
    strand: 'Commercial Arithmetic',
    learningObjective: 'Calculate simple interest using I = (P * R * T) / 100',
    difficulty: 'Standard',
    format: 'numerical',
    generate(rng = Math.random) {
      const principals = [10000, 15000, 20000, 25000, 40000, 50000, 60000, 80000];
      const rates = [5, 8, 10, 12, 15];
      const years = [2, 3, 4, 5];
      const P = principals[Math.floor(rng() * principals.length)];
      const R = rates[Math.floor(rng() * rates.length)];
      const T = years[Math.floor(rng() * years.length)];
      const I = (P * R * T) / 100;
      const prompt = `A businesswoman deposited KSh ${P.toLocaleString()} into a SACCO earning simple interest at a rate of ${R}% per annum. Calculate the total simple interest earned after ${T} years.`;
      const correct = String(I);
      return {
        templateId: 'tmpl-g8-math-simple-interest',
        variationId: `var-p${P}-r${R}-t${T}`,
        prompt,
        correctAnswer: correct,
        acceptedAnswers: [correct, `KSh ${I}`, `KSh ${I.toLocaleString()}`, `${I} shillings`],
        explanation: `Simple Interest = (P * R * T) / 100 = (${P} * ${R} * ${T}) / 100 = KSh ${I.toLocaleString()}.`,
        markingCriteria: '1 mark for stating I = PRT/100, 1 mark for correct numerical evaluation.',
        maxMarks: 2,
        format: 'numerical',
        type: 'numerical'
      };
    }
  },
  {
    templateId: 'tmpl-g8-math-ratio-sharing',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 8',
    strand: 'Numbers & Proportionality',
    learningObjective: 'Solve sharing problems using ratios and proportional reasoning',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const names = [
        ['Zawadi', 'Baraka'],
        ['Makena', 'Amani'],
        ['Wanjiku', 'Otieno'],
        ['Fatuma', 'Kipchoge']
      ];
      const pair = names[Math.floor(rng() * names.length)];
      const r1 = Math.floor(rng() * 4) + 2; // 2..5
      const r2 = Math.floor(rng() * 4) + 3; // 3..6
      const totalParts = r1 + r2;
      const unitVal = (Math.floor(rng() * 8) + 3) * 50; // 150..500
      const totalAmount = totalParts * unitVal;
      const share1 = r1 * unitVal;
      const share2 = r2 * unitVal;

      const askFirst = rng() > 0.5;
      const targetName = askFirst ? pair[0] : pair[1];
      const correctShare = askFirst ? share1 : share2;

      const prompt = `${pair[0]} and ${pair[1]} shared KSh ${totalAmount.toLocaleString()} in the ratio ${r1} : ${r2}. How much money did ${targetName} receive?`;
      const correct = `KSh ${correctShare.toLocaleString()}`;
      const optArr = shuffleArray([
        `KSh ${correctShare.toLocaleString()}`,
        `KSh ${(askFirst ? share2 : share1).toLocaleString()}`,
        `KSh ${(correctShare + unitVal).toLocaleString()}`,
        `KSh ${(correctShare - unitVal).toLocaleString()}`
      ], rng);

      return {
        templateId: 'tmpl-g8-math-ratio-sharing',
        variationId: `var-r${r1}-${r2}-tot${totalAmount}-${askFirst ? '1' : '2'}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `Total ratio parts = ${r1} + ${r2} = ${totalParts}. Value of 1 part = KSh ${totalAmount.toLocaleString()} / ${totalParts} = KSh ${unitVal}. ${targetName}'s share = ${askFirst ? r1 : r2} * KSh ${unitVal} = KSh ${correctShare.toLocaleString()}.`,
        markingCriteria: '1 mark for finding sum of ratio parts, 1 mark for calculating correct individual share.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },
  {
    templateId: 'tmpl-g8-math-surface-area-cuboid',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 8',
    strand: 'Measurement & Geometry',
    learningObjective: 'Calculate the total surface area of a closed rectangular cuboid',
    difficulty: 'Standard',
    format: 'numerical',
    generate(rng = Math.random) {
      const l = Math.floor(rng() * 6) + 4; // 4..9
      const w = Math.floor(rng() * 4) + 2; // 2..5
      const h = Math.floor(rng() * 5) + 3; // 3..7
      const sa = 2 * (l * w + l * h + w * h);
      const prompt = `A closed rectangular wooden crate has a length of ${l} m, width of ${w} m, and height of ${h} m. Calculate the total surface area of the crate in m².`;
      const correct = String(sa);
      return {
        templateId: 'tmpl-g8-math-surface-area-cuboid',
        variationId: `var-l${l}-w${w}-h${h}`,
        prompt,
        correctAnswer: correct,
        acceptedAnswers: [correct, `${correct} m²`, `${correct} sq m`, `${correct} m2`],
        explanation: `Total Surface Area = 2 * (lw + lh + wh) = 2 * (${l}*${w} + ${l}*${h} + ${w}*${h}) = 2 * (${l * w} + ${l * h} + ${w * h}) = 2 * ${l * w + l * h + w * h} = ${sa} m².`,
        markingCriteria: '1 mark for correct formula 2(lw + lh + wh), 1 mark for correct numerical computation with units.',
        maxMarks: 2,
        format: 'numerical',
        type: 'numerical'
      };
    }
  },
  {
    templateId: 'tmpl-g8-math-speed-distance-time',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 8',
    strand: 'Algebra & Real-Life Measurement',
    learningObjective: 'Apply speed, distance, and time relationships to solve travel problems',
    difficulty: 'Foundation',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const speeds = [60, 70, 75, 80, 90, 100];
      const hours = [2, 3, 4, 5, 2.5, 3.5];
      const speed = speeds[Math.floor(rng() * speeds.length)];
      const time = hours[Math.floor(rng() * hours.length)];
      const dist = Math.round(speed * time);
      const prompt = `A public service bus travels from Nairobi to Nakuru at an average speed of ${speed} km/h for ${time} hours. What is the total distance covered?`;
      const correct = `${dist} km`;
      const optArr = shuffleArray([
        `${dist} km`,
        `${Math.round(speed / time)} km`,
        `${dist + 25} km`,
        `${dist - 20} km`
      ], rng);
      return {
        templateId: 'tmpl-g8-math-speed-distance-time',
        variationId: `var-s${speed}-t${time}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `Distance = Speed * Time = ${speed} km/h * ${time} hours = ${dist} km.`,
        markingCriteria: '1 mark for stating Distance = Speed * Time, 1 mark for correct evaluation.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },

  // ---------------------------------------------------------------------------
  // INTEGRATED SCIENCE (Grade 7 - 9: Junior Secondary)
  // ---------------------------------------------------------------------------
  {
    templateId: 'tmpl-g8-sci-ohms-law',
    subject: 'Integrated Science',
    canonicalSubject: 'integrated-science',
    grade: 'Grade 8',
    strand: 'Electricity & Circuit Physics',
    learningObjective: 'Apply Ohm’s law V = I * R to calculate electrical parameters',
    difficulty: 'Standard',
    format: 'numerical',
    generate(rng = Math.random) {
      // V = I * R
      const current = Math.floor(rng() * 5) + 2; // 2..6 A
      const resistance = (Math.floor(rng() * 8) + 2) * 5; // 10..45 Ohms
      const voltage = current * resistance;

      const prompt = `An electric immersion heater has a resistance of ${resistance} Ω and draws a current of ${current} A when connected to a power supply. Calculate the potential difference (voltage) across the heater in Volts.`;
      const correct = String(voltage);

      return {
        templateId: 'tmpl-g8-sci-ohms-law',
        variationId: `var-i${current}-r${resistance}`,
        prompt,
        correctAnswer: correct,
        acceptedAnswers: [correct, `${correct} V`, `${correct}V`, `${correct} volts`],
        explanation: `According to Ohm’s Law, V = I * R. Substituting the values: V = ${current} A * ${resistance} Ω = ${voltage} V.`,
        markingCriteria: '1 mark for stating Ohm’s Law formula, 1 mark for correct calculation with units.',
        maxMarks: 2,
        format: 'numerical',
        type: 'numerical'
      };
    }
  },
  {
    templateId: 'tmpl-g8-sci-cell-organelles',
    subject: 'Integrated Science',
    canonicalSubject: 'integrated-science',
    grade: 'Grade 8',
    strand: 'Living Things & Cell Biology',
    learningObjective: 'Identify plant cell organelles and describe their specialized functions',
    difficulty: 'Foundation',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const organelles = [
        {
          name: 'Chloroplast',
          func: 'capturing light energy to drive photosynthesis',
          distractors: ['cellular respiration to release ATP', 'synthesizing and packaging digestive enzymes', 'maintaining cell turgidity by storing sap']
        },
        {
          name: 'Mitochondria',
          func: 'generating cellular energy (ATP) through aerobic respiration',
          distractors: ['carrying out photosynthesis to produce glucose', 'acting as a selectively permeable barrier', 'storing genetic DNA inside chromosomes']
        },
        {
          name: 'Cell Wall',
          func: 'providing structural support, mechanical strength, and shape (composed of cellulose)',
          distractors: ['controlling the selective passage of substances in and out', 'synthesizing ribosomal proteins', 'digesting waste materials with enzymes']
        },
        {
          name: 'Vacuole',
          func: 'storing cell sap and maintaining turgor pressure against the cell wall',
          distractors: ['synthesizing nucleic acids', 'replicating chromosomes during mitosis', 'transporting oxygen across the membrane']
        }
      ];

      const item = organelles[Math.floor(rng() * organelles.length)];
      const prompt = `Which of the following best describes the primary function of the ${item.name} in a plant cell?`;
      const correct = item.func;

      const optArr = shuffleArray([item.func, ...item.distractors], rng);

      return {
        templateId: 'tmpl-g8-sci-cell-organelles',
        variationId: `var-org-${normStr(item.name)}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `In plant cells, the ${item.name} is specifically responsible for ${item.func}.`,
        markingCriteria: '2 marks for selecting the precise physiological function.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },
  {
    templateId: 'tmpl-g8-sci-acids-bases',
    subject: 'Integrated Science',
    canonicalSubject: 'integrated-science',
    grade: 'Grade 8',
    strand: 'Matter & Chemical Reactions',
    learningObjective: 'Interpret the pH scale and behavior of acid-base indicators',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const scenarios = [
        {
          substance: 'Lemon juice (citric acid)',
          phRange: 'pH 2.0 to 3.0',
          litmus: 'turns blue litmus paper red',
          distractors: ['turns red litmus paper blue', 'remains completely neutral at pH 7.0', 'has a pH greater than 10.0']
        },
        {
          substance: 'Sodium hydroxide solution (baking soda / caustic base)',
          phRange: 'pH 11.0 to 13.0',
          litmus: 'turns red litmus paper blue',
          distractors: ['turns blue litmus paper red', 'has a strongly acidic pH of 1.5', 'neutralizes water to pH 0']
        },
        {
          substance: 'Pure distilled water',
          phRange: 'neutral pH of exactly 7.0',
          litmus: 'causes no color change on either red or blue litmus paper',
          distractors: ['turns blue litmus paper red', 'turns red litmus paper blue', 'has a strongly basic pH of 14']
        }
      ];

      const sc = scenarios[Math.floor(rng() * scenarios.length)];
      const prompt = `When testing a sample of ${sc.substance} in the science laboratory, which indicator reaction correctly identifies its chemical nature?`;
      const correct = `${sc.litmus} (${sc.phRange})`;

      const optArr = shuffleArray([
        correct,
        `${sc.distractors[0]} (pH 7.0)`,
        `${sc.distractors[1]}`,
        `${sc.distractors[2]}`
      ], rng);

      return {
        templateId: 'tmpl-g8-sci-acids-bases',
        variationId: `var-chem-${normStr(sc.substance.split(' ')[0])}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `${sc.substance} is characterized by ${sc.phRange} and therefore ${sc.litmus}.`,
        markingCriteria: '2 marks for identifying indicator reaction and pH range.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },

  // ---------------------------------------------------------------------------
  // ENGLISH (Grade 7 - 9: Junior Secondary)
  // ---------------------------------------------------------------------------
  {
    templateId: 'tmpl-g8-eng-active-passive',
    subject: 'English',
    canonicalSubject: 'english',
    grade: 'Grade 8',
    strand: 'Grammar & Sentence Structures',
    learningObjective: 'Transform sentences accurately between active and passive voice',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const sentences = [
        {
          active: 'The dedicated students planted fifty indigenous trees in the school arboretum.',
          passive: 'Fifty indigenous trees were planted in the school arboretum by the dedicated students.',
          distractors: [
            'Fifty indigenous trees are planted in the school arboretum by the dedicated students.',
            'Fifty indigenous trees have been planted in the school arboretum by the dedicated students.',
            'Fifty indigenous trees were being planted in the school arboretum by the dedicated students.'
          ]
        },
        {
          active: 'The chief examiner announced the national debate championship winners yesterday.',
          passive: 'The national debate championship winners were announced by the chief examiner yesterday.',
          distractors: [
            'The national debate championship winners are announced by the chief examiner yesterday.',
            'The national debate championship winners have announced the chief examiner yesterday.',
            'The national debate championship winners had been announced by the chief examiner yesterday.'
          ]
        },
        {
          active: 'Mwalimu Otieno taught the complex algebraic equations clearly.',
          passive: 'The complex algebraic equations were taught clearly by Mwalimu Otieno.',
          distractors: [
            'The complex algebraic equations are taught clearly by Mwalimu Otieno.',
            'The complex algebraic equations was taught clearly by Mwalimu Otieno.',
            'The complex algebraic equations will be taught clearly by Mwalimu Otieno.'
          ]
        }
      ];

      const item = sentences[Math.floor(rng() * sentences.length)];
      const prompt = `Choose the grammatically correct passive voice conversion of the active sentence:\n"${item.active}"`;
      const correct = item.passive;

      const optArr = shuffleArray([item.passive, ...item.distractors], rng);

      return {
        templateId: 'tmpl-g8-eng-active-passive',
        variationId: `var-eng-${Math.floor(rng() * 1000)}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `In simple past tense, passive voice is formed using "were/was + past participle" (e.g., "were planted", "were announced").`,
        markingCriteria: '2 marks for correct auxiliary verb agreement and past participle form.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },

  // ---------------------------------------------------------------------------
  // KISWAHILI (Grade 7 - 9: Junior Secondary)
  // ---------------------------------------------------------------------------
  {
    templateId: 'tmpl-g8-kis-ngeli',
    subject: 'Kiswahili',
    canonicalSubject: 'kiswahili',
    grade: 'Grade 8',
    strand: 'Sarufi na Matumizi ya Lugha',
    learningObjective: 'Kutambua ngeli za nomino na viambishi vya upatanisho wa kisarufi',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const items = [
        {
          nomino: 'Mti / Miti',
          sentensi: '___ huu umezaa matunda mengi (U-I)',
          ngeli: 'U - I',
          distractors: ['A - WA', 'KI - VI', 'LI - YA']
        },
        {
          nomino: 'Kitabu / Vitabu',
          sentensi: '___ kile kimesomwa vizuri sana (KI-VI)',
          ngeli: 'KI - VI',
          distractors: ['U - I', 'LI - YA', 'I - ZI']
        },
        {
          nomino: 'Jicho / Macho',
          sentensi: '___ lake linaona vizuri (LI-YA)',
          ngeli: 'LI - YA',
          distractors: ['U - YA', 'YA - YA', 'U - I']
        },
        {
          nomino: 'Mbuzi / Mbuzi',
          sentensi: '___ wangu wanakula majani (A-WA)',
          ngeli: 'A - WA',
          distractors: ['I - ZI', 'U - I', 'KI - VI']
        }
      ];

      const pick = items[Math.floor(rng() * items.length)];
      const prompt = `Nomino "${pick.nomino}" huainishwa katika ngeli gani ya Kiswahili?`;
      const correct = pick.ngeli;

      const optArr = shuffleArray([pick.ngeli, ...pick.distractors], rng);

      return {
        templateId: 'tmpl-g8-kis-ngeli',
        variationId: `var-kis-${normStr(pick.nomino.split(' ')[0])}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `Nomino "${pick.nomino}" hufuata ngeli ya ${pick.ngeli} kulingana na viambishi vya upatanisho wa kisarufi.`,
        markingCriteria: 'Alama 2 kwa kutambua ngeli sahihi.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },

  // ---------------------------------------------------------------------------
  // SOCIAL STUDIES (Grade 7 - 9: Junior Secondary)
  // ---------------------------------------------------------------------------
  {
    templateId: 'tmpl-g8-soc-devolution',
    subject: 'Social Studies',
    canonicalSubject: 'social-studies',
    grade: 'Grade 8',
    strand: 'Governance, Democracy & Constitution of Kenya',
    learningObjective: 'Examine the structures and functions of Devolution under the 2010 Constitution of Kenya',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const items = [
        {
          question: 'Under Chapter Eleven of the Constitution of Kenya (2010), how many devolved County Governments are established?',
          correct: '47 Counties',
          distractors: ['8 Provinces', '42 Districts', '50 Regions']
        },
        {
          question: 'Which of the following functions is primarily devolved to County Governments under the Fourth Schedule of the Kenyan Constitution?',
          correct: 'County health facilities and pharmacies, pre-primary education (ECDE), and local transport',
          distractors: [
            'National defense, foreign affairs, and national intelligence',
            'Monetary policy, currency issuance, and international trade treaties',
            'Supreme Court judicial rulings and national security councils'
          ]
        },
        {
          question: 'The legislative authority of a County Government in Kenya is vested in and exercised by the:',
          correct: 'County Assembly',
          distractors: ['National Assembly', 'Senate of Kenya', 'County Executive Committee']
        }
      ];

      const item = items[Math.floor(rng() * items.length)];
      const prompt = item.question;
      const correct = item.correct;
      const optArr = shuffleArray([item.correct, ...item.distractors], rng);

      return {
        templateId: 'tmpl-g8-soc-devolution',
        variationId: `var-soc-dev-${Math.floor(rng() * 1000)}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `According to the Constitution of Kenya (2010), devolved government structures empower local communities across the 47 counties.`,
        markingCriteria: '2 marks for accurate constitutional civic knowledge.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },

  // ---------------------------------------------------------------------------
  // AGRICULTURE & NUTRITION (Grade 7 - 9: Junior Secondary)
  // ---------------------------------------------------------------------------
  {
    templateId: 'tmpl-g8-agri-soil-conservation',
    subject: 'Agriculture',
    canonicalSubject: 'agriculture',
    grade: 'Grade 8',
    strand: 'Soil Conservation & Water Management',
    learningObjective: 'Identify and apply soil conservation measures to mitigate soil erosion on sloped farms',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const items = [
        {
          situation: 'steep hillside farm prone to severe surface runoff during torrential rains in Murang’a County',
          method: 'Terracing (bench or fanya juu terraces) combined with grass strips',
          distractors: ['Overgrazing with goat herds', 'Deep straight ploughing down the slope', 'Burning crop residues after harvest']
        },
        {
          situation: 'dry flat farmland in Machakos County suffering from rapid soil moisture loss and wind erosion',
          method: 'Mulching with organic matter and constructing windbreaks/shelterbelts',
          distractors: ['Clearing all tree vegetation', 'Leaving soil bare between seasons', 'Frequent harrowing during windy dry spells']
        },
        {
          situation: 'moderate agricultural slope cultivated with maize and beans in Kakamega County',
          method: 'Contour plowing across the slope and strip cropping',
          distractors: ['Ploughing along the slope gradient', 'Monocropping without rotation', 'Continuous burning of crop stalks']
        }
      ];

      const pick = items[Math.floor(rng() * items.length)];
      const prompt = `A farmer is managing a ${pick.situation}. Which soil and water conservation technique is most effective to safeguard topsoil fertility?`;
      const correct = pick.method;

      const optArr = shuffleArray([pick.method, ...pick.distractors], rng);

      return {
        templateId: 'tmpl-g8-agri-soil-conservation',
        variationId: `var-agri-${Math.floor(rng() * 1000)}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `For ${pick.situation}, the optimal method is ${pick.method} because it slows runoff and binds soil particles.`,
        markingCriteria: '2 marks for selecting the ecologically correct conservation method.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },

  // ---------------------------------------------------------------------------
  // PRE-TECHNICAL STUDIES (Grade 7 - 9: Junior Secondary)
  // ---------------------------------------------------------------------------
  {
    templateId: 'tmpl-g8-pretech-workshop-safety',
    subject: 'Pre-Technical Studies',
    canonicalSubject: 'pre-technical',
    grade: 'Grade 8',
    strand: 'Safety in the Workshop Environment',
    learningObjective: 'Apply workshop safety regulations and recognize appropriate protective gear',
    difficulty: 'Foundation',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const safetyItems = [
        {
          task: 'operating an electric grinding machine or wood lathe producing flying sparks and chips',
          gear: 'Industrial safety goggles / face shield and sturdy leather boots',
          distractors: ['Loose neckties and flowing scarves', 'Cotton wool earplugs only without eye protection', 'Open-toe rubber sandals and bare hands']
        },
        {
          task: 'handling hot metallic workpieces freshly heated in the forge',
          gear: 'Heavy insulated leather tongs and heat-resistant welder’s gloves',
          distractors: ['Thin latex medical gloves', 'Bare hands dipped in cold water', 'Synthetic plastic kitchen gloves']
        },
        {
          task: 'sawing timber planks with a hand ripsaw on a woodworking bench',
          gear: 'Securing the workpiece firmly in a woodworking bench vise before cutting',
          distractors: ['Holding the timber with the foot while sawing', 'Balancing the timber on an unstable chair', 'Cutting towards one’s chest']
        }
      ];

      const pick = safetyItems[Math.floor(rng() * safetyItems.length)];
      const prompt = `When ${pick.task} in a technical workshop, what is the mandatory safety precaution to prevent workplace injuries?`;
      const correct = pick.gear;

      const optArr = shuffleArray([pick.gear, ...pick.distractors], rng);

      return {
        templateId: 'tmpl-g8-pretech-workshop-safety',
        variationId: `var-pt-${Math.floor(rng() * 1000)}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `Workshop occupational safety guidelines mandate ${pick.gear} during ${pick.task}.`,
        markingCriteria: '2 marks for identifying workplace safety protocols.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },

  // ---------------------------------------------------------------------------
  // CREATIVE ARTS & SPORTS (Grade 7 - 9: Junior Secondary)
  // ---------------------------------------------------------------------------
  {
    templateId: 'tmpl-g8-arts-instruments',
    subject: 'Creative Arts',
    canonicalSubject: 'creative-arts',
    grade: 'Grade 8',
    strand: 'Kenyan Indigenous Musical Instruments & Notation',
    learningObjective: 'Classify Kenyan traditional musical instruments into chordophones, idiophones, aerophones, and membranophones',
    difficulty: 'Standard',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const instruments = [
        {
          name: 'Nyatiti (traditional eight-stringed lyre of the Luo community)',
          class: 'Chordophone (stringed instrument)',
          distractors: ['Aerophone (wind instrument)', 'Membranophone (skin drum)', 'Idiophone (self-sounding percussion)']
        },
        {
          name: 'Coro / Abu (traditional animal horn / gourd horn of Kikuyu and Luo communities)',
          class: 'Aerophone (wind instrument)',
          distractors: ['Chordophone (stringed instrument)', 'Idiophone (self-sounding percussion)', 'Membranophone (drum)']
        },
        {
          name: 'Kayamba (reed shaker filled with seeds used across Coastal and Western Kenya)',
          class: 'Idiophone (self-sounding rattle)',
          distractors: ['Chordophone (stringed instrument)', 'Aerophone (wind instrument)', 'Membranophone (skin drum)']
        },
        {
          name: 'Isukuti (cylindrical drum carved from indigenous wood with animal skin heads)',
          class: 'Membranophone (membrane skin drum)',
          distractors: ['Chordophone (stringed instrument)', 'Aerophone (wind instrument)', 'Electrophone (electronic instrument)']
        }
      ];

      const pick = instruments[Math.floor(rng() * instruments.length)];
      const prompt = `How is the indigenous Kenyan musical instrument "${pick.name}" classified according to the Hornbostel-Sachs musicological system?`;
      const correct = pick.class;

      const optArr = shuffleArray([pick.class, ...pick.distractors], rng);

      return {
        templateId: 'tmpl-g8-arts-instruments',
        variationId: `var-art-${normStr(pick.name.split(' ')[0])}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `"${pick.name}" is classified as a ${pick.class} based on how sound is acoustically produced.`,
        markingCriteria: '2 marks for correct classification of Kenyan musical heritage.',
        maxMarks: 2,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },
  // ---------------------------------------------------------------------------
  // MULTI-GRADE KICD CBC TEMPLATES: UPPER PRIMARY (Grade 4 - 6) & SENIOR SCHOOL (Grade 10 - 12)
  // ---------------------------------------------------------------------------
  {
    templateId: 'tmpl-up-math-rect-area',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 6',
    grades: ['Grade 4', 'Grade 5', 'Grade 6'],
    strand: 'Measurement: Area of Rectangles',
    learningObjective: 'Calculate the area of rectangular plots using Area = Length x Width',
    difficulty: 'Foundation',
    format: 'numerical',
    generate(rng = Math.random) {
      const l = Math.floor(rng() * 18) + 6; // 6..23
      const w = Math.floor(rng() * 12) + 3; // 3..14
      const area = l * w;
      const prompt = `A school rectangular vegetable garden has a length of ${l} m and a width of ${w} m. Calculate the area of the garden in m².`;
      const correct = String(area);
      return {
        templateId: 'tmpl-up-math-rect-area',
        variationId: `var-l${l}-w${w}`,
        prompt,
        correctAnswer: correct,
        acceptedAnswers: [correct, `${correct} m²`, `${correct} m2`, `${correct} sq m`],
        explanation: `Area of a rectangle = Length x Width = ${l} m x ${w} m = ${area} m².`,
        markingCriteria: '1 mark for formula, 1 mark for correct area with units.',
        maxMarks: 2,
        format: 'numerical',
        type: 'numerical'
      };
    }
  },
  {
    templateId: 'tmpl-up-math-arithmetic',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 4',
    grades: ['Grade 4', 'Grade 5', 'Grade 6'],
    strand: 'Numbers: Operations on Whole Numbers',
    learningObjective: 'Perform multi-digit addition and multiplication operations accurately',
    difficulty: 'Foundation',
    format: 'multiple-choice',
    generate(rng = Math.random) {
      const a = Math.floor(rng() * 35) + 12; // 12..46
      const b = Math.floor(rng() * 8) + 3;   // 3..10
      const prod = a * b;
      const prompt = `Calculate: ${a} * ${b}`;
      const correct = String(prod);
      const optArr = buildUniqueOptions(correct, [String(prod + a), String(prod - b), String(a + b), String(prod + 10)], k => String(prod + k * 7), rng);
      return {
        templateId: 'tmpl-up-math-arithmetic',
        variationId: `var-mul-${a}-${b}`,
        prompt,
        options: optArr,
        correctAnswer: correct,
        correctOptionIndex: optArr.indexOf(correct),
        explanation: `Multiplying ${a} by ${b} gives ${prod}.`,
        markingCriteria: '1 mark for accurate multiplication.',
        maxMarks: 1,
        format: 'multiple-choice',
        type: 'multiple-choice'
      };
    }
  },
  {
    templateId: 'tmpl-sn-sci-density',
    subject: 'Integrated Science',
    canonicalSubject: 'integrated-science',
    grade: 'Grade 10',
    grades: ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
    strand: 'Matter, Mass & Density',
    learningObjective: 'Apply the density relationship Density = Mass / Volume to identify materials',
    difficulty: 'Standard',
    format: 'numerical',
    generate(rng = Math.random) {
      const densities = [2, 3, 4, 5, 6, 8, 9];
      const d = densities[Math.floor(rng() * densities.length)];
      const v = (Math.floor(rng() * 15) + 4) * 5; // 20..90 cm3
      const m = d * v;
      const prompt = `A solid metal block has a mass of ${m} g and a volume of ${v} cm³. Calculate the density of the metal in g/cm³.`;
      const correct = String(d);
      return {
        templateId: 'tmpl-sn-sci-density',
        variationId: `var-m${m}-v${v}`,
        prompt,
        correctAnswer: correct,
        acceptedAnswers: [correct, `${correct} g/cm³`, `${correct} g/cm3`],
        explanation: `Density = Mass / Volume = ${m} g / ${v} cm³ = ${d} g/cm³.`,
        markingCriteria: '1 mark for stating Density = Mass / Volume, 1 mark for correct numerical value.',
        maxMarks: 2,
        format: 'numerical',
        type: 'numerical'
      };
    }
  },
  {
    templateId: 'tmpl-sn-math-linear-advanced',
    subject: 'Mathematics',
    canonicalSubject: 'mathematics',
    grade: 'Grade 10',
    grades: ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
    strand: 'Algebra: Linear Equations with Negative Constants',
    learningObjective: 'Solve two-step linear equations involving subtraction and integer coefficients',
    difficulty: 'Challenge',
    format: 'numerical',
    generate(rng = Math.random) {
      const a = Math.floor(rng() * 8) + 3; // 3..10
      const x = Math.floor(rng() * 14) + 3; // 3..16
      const b = Math.floor(rng() * 25) + 4; // 4..28
      const c = a * x - b;
      const prompt = `Determine the exact value of x when ${a}x - ${b} = ${c}.`;
      const correct = String(x);
      return {
        templateId: 'tmpl-sn-math-linear-advanced',
        variationId: `var-adv-a${a}-b${b}-c${c}`,
        prompt,
        correctAnswer: correct,
        acceptedAnswers: [correct, `x = ${correct}`],
        explanation: `Add ${b} to both sides: ${a}x = ${c + b}. Divide by ${a}: x = ${x}.`,
        markingCriteria: '1 mark for transposing constant, 1 mark for isolating x.',
        maxMarks: 2,
        format: 'numerical',
        type: 'numerical'
      };
    }
  }
];

// Expand Junior Secondary templates (Grade 8) to support Grade 7 & Grade 9 CBC continuity
TEMPLATE_REGISTRY.forEach(t => {
  if (!Array.isArray(t.grades)) {
    if (t.grade === 'Grade 8') {
      t.grades = ['Grade 7', 'Grade 8', 'Grade 9'];
    } else {
      t.grades = [t.grade];
    }
  }
});

// =============================================================================
// 2. QUALITY CONTROL & SEMANTIC DUPLICATE DETECTION (DELEGATED TO QUALITY ENGINE)
// =============================================================================

const questionQualityEngine = require('./question_quality_engine.js');

function validateQuestion(q) {
  return questionQualityEngine.validateQuestion(q);
}

// =============================================================================
// 3. PERSISTENT STUDENT QUESTION EXPOSURE & COMPLETION HISTORY (SQLITE WAL)
// =============================================================================

function getStudentExposureHistory(studentId, subjectFilter = null) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const reqCan = subjectFilter && subjectFilter !== 'all' ? getCanonicalSubject(subjectFilter) : null;
  const sigSets = assessmentDb.getStudentHistorySignatureSets(sId, reqCan);

  return {
    studentId: sId,
    completedQuestionIds: sigSets.completedQuestionIds,
    encounteredTemplateIds: sigSets.encounteredTemplateIds,
    promptHashes: sigSets.promptHashes,
    mathSignatures: sigSets.mathSignatures,
    detailedRecords: sigSets.recentRecords,
    totalCompleted: sigSets.totalRecords
  };
}

function buildHistoryEntry(question, attemptMeta = {}) {
  const qId = String(question.id || question.questionId || ('q-' + Date.now()));
  const promptStr = String(question.prompt || '');
  const promptNorm = questionQualityEngine.normPrompt(promptStr);
  const promptHash = questionQualityEngine.sha256Short(promptNorm || qId);
  const mathSignature = question.mathSignature || questionQualityEngine.extractMathSignature(promptStr, question);
  const semTokens = questionQualityEngine.extractSemanticTokens(promptStr);
  const subj = question.subject || attemptMeta.subject || 'General';
  const grade = question.grade || attemptMeta.grade || 'Grade 8';
  const nowMs = Date.now();

  return {
    questionId: qId,
    templateId: question.templateId || null,
    variationId: question.variationId || null,
    subject: subj,
    canonicalSubject: getCanonicalSubject(subj),
    grade,
    strand: question.strand || attemptMeta.strand || null,
    learningObjective: question.learningObjective || attemptMeta.learningObjective || null,
    prompt: promptStr,
    promptNorm,
    promptHash,
    mathSignature,
    semanticTokens: semTokens.join('|'),
    assessmentId: attemptMeta.assessmentId || null,
    isCorrect: attemptMeta.isCorrect !== undefined ? Boolean(attemptMeta.isCorrect) : null,
    submittedAnswer: attemptMeta.submittedAnswer !== undefined ? attemptMeta.submittedAnswer : null,
    attemptId: attemptMeta.attemptId || `att-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    completedAt: new Date(nowMs).toISOString(),
    completedAtMs: nowMs
  };
}

/**
 * Persistently records that a student has been presented with / completed a question
 * in transactional SQLite WAL (sub-millisecond, zero JSON contention).
 */
function recordQuestionExposure(studentId, question, attemptMeta = {}) {
  const entry = buildHistoryEntry(question, attemptMeta);
  assessmentDb.recordQuestionExposuresBatch(studentId, [entry]);
  return entry;
}

/**
 * Batch-records multiple question exposures in a single ACID SQLite transaction.
 */
function recordQuestionExposuresBatch(studentId, questions = [], attemptMeta = {}) {
  if (!Array.isArray(questions) || questions.length === 0) return { inserted: 0 };
  const baseMs = Date.now();
  const entries = questions.map((q, idx) => buildHistoryEntry(q, {
    ...attemptMeta,
    isCorrect: q.isCorrect !== undefined ? q.isCorrect : attemptMeta.isCorrect,
    submittedAnswer: q.submittedAnswer !== undefined ? q.submittedAnswer : attemptMeta.submittedAnswer,
    attemptId: q.attemptId || (attemptMeta.attemptId ? `${attemptMeta.attemptId}-${idx}` : `att-${baseMs}-${idx}`)
  }));
  return assessmentDb.recordQuestionExposuresBatch(studentId, entries);
}

// =============================================================================
// 4. INTELLIGENT ANTI-REPETITION QUESTION SELECTION ENGINE
// =============================================================================

function getEligibleQuestionsForStudent(studentId, {
  subject = 'Mathematics',
  grade = 'Grade 8',
  count = 5,
  difficulty = 'mixed',
  strand = null,
  mode = 'daily', // 'daily', 'revision', 'teacher'
  excludeIds = [],
  excludePrompts = [],
  excludeMathSignatures = [],
  seed = null
} = {}) {
  const normGrade = kicdQuizBank.normalizeGradeLabel(grade || 'Grade 8');
  const SUPPORTED_ACTIVE_GRADES = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
  if (!SUPPORTED_ACTIVE_GRADES.includes(normGrade)) {
    return {
      studentId,
      subject,
      grade: normGrade,
      count: 0,
      requestedCount: Math.max(1, Math.min(30, parseInt(count || 5, 10))),
      questions: [],
      poolExhausted: false,
      poolEmpty: true,
      unsupportedGrade: true,
      message: `Myro currently supports Kenyan CBC Grades 1 to 12. "${normGrade}" is not available.`
    };
  }
  const reqSubKey = getCanonicalSubject(subject);
  const targetCount = Math.max(1, Math.min(30, parseInt(count || 5, 10)));
  const rng = seed ? createSeededRandom(String(seed)) : Math.random;

  // Retrieve indexed student history from SQLite WAL
  const history = getStudentExposureHistory(studentId, subject);
  const forbiddenQuestionIds = new Set([
    ...history.completedQuestionIds,
    ...(Array.isArray(excludeIds) ? excludeIds.map(String) : [])
  ]);
  const seenTemplates = history.encounteredTemplateIds;

  const selectedQuestions = [];
  const usedPromptHashes = new Set(mode !== 'revision' ? history.promptHashes : []);
  const usedMathSignatures = new Set([
    ...(mode !== 'revision' ? history.mathSignatures : []),
    ...(Array.isArray(excludeMathSignatures) ? excludeMathSignatures.filter(Boolean) : [])
  ]);
  const usedPromptNorms = new Set();
  const usedTemplateIds = new Set();
  const recentSemanticPool = mode !== 'revision' ? [...history.detailedRecords] : [];

  if (Array.isArray(excludePrompts)) {
    excludePrompts.forEach(p => {
      if (p) {
        const pn = questionQualityEngine.normPrompt(p);
        usedPromptNorms.add(pn);
        usedPromptHashes.add(questionQualityEngine.sha256Short(pn));
        const ms = questionQualityEngine.extractMathSignature(p);
        if (ms) usedMathSignatures.add(ms);
      }
    });
  }

  function tryAddQuestion(cand, allowSameTemplate = false) {
    if (!cand || selectedQuestions.length >= targetCount) return false;
    const vRes = validateQuestion(cand);
    if (!vRes.valid) return false;

    const qId = String(cand.id);
    if (forbiddenQuestionIds.has(qId)) return false;

    const pNorm = questionQualityEngine.normPrompt(cand.prompt);
    const pHash = questionQualityEngine.sha256Short(pNorm);
    if (usedPromptNorms.has(pNorm) || usedPromptHashes.has(pHash)) {
      monitoringService.logDuplicateDetected('Exact prompt duplicate filtered', { subject: cand.subject }, studentId);
      return false;
    }

    const mathSig = cand.mathSignature || questionQualityEngine.extractMathSignature(cand.prompt, cand);
    if (mathSig && usedMathSignatures.has(mathSig)) {
      monitoringService.logDuplicateDetected('Structural/mathematical duplicate filtered', { mathSig, subject: cand.subject }, studentId);
      return false;
    }

    if (!allowSameTemplate && cand.templateId && usedTemplateIds.has(cand.templateId)) return false;

    const candTokens = questionQualityEngine.extractSemanticTokens(cand.prompt);
    const candProbe = {
      id: qId,
      prompt: cand.prompt,
      mathSignature: mathSig,
      semanticTokens: candTokens,
      correctAnswer: cand.correctAnswer,
      learningObjective: cand.learningObjective,
      templateId: cand.templateId
    };

    for (const sel of selectedQuestions) {
      const rel = questionQualityEngine.classifyQuestionRelationship(candProbe, sel);
      if (rel.isDuplicate) return false;
    }

    if (mode !== 'revision') {
      const checkLimit = Math.min(100, recentSemanticPool.length);
      for (let i = 0; i < checkLimit; i++) {
        const histItem = recentSemanticPool[i];
        const rel = questionQualityEngine.classifyQuestionRelationship(candProbe, {
          id: histItem.questionId,
          prompt: histItem.promptNorm || '',
          mathSignature: histItem.mathSignature,
          semanticTokens: histItem.semanticTokens,
          learningObjective: histItem.learningObjective,
          templateId: histItem.templateId
        });
        if (rel.isDuplicate) {
          monitoringService.logDuplicateDetected('Semantic duplicate filtered', { classification: rel.classification, similarity: rel.similarity }, studentId);
          return false;
        }
      }
    }

    cand.mathSignature = mathSig;
    cand.semanticTokens = candTokens;
    selectedQuestions.push(cand);
    forbiddenQuestionIds.add(qId);
    usedPromptNorms.add(pNorm);
    usedPromptHashes.add(pHash);
    if (mathSig) usedMathSignatures.add(mathSig);
    if (cand.templateId) usedTemplateIds.add(cand.templateId);
    return true;
  }

  // STEP 1: MATCHING TEMPLATES FROM MULTI-GRADE TEMPLATE REGISTRY
  const matchingTemplates = TEMPLATE_REGISTRY.filter(t => {
    const gradeMatch = t.grade === normGrade || (Array.isArray(t.grades) && t.grades.includes(normGrade));
    if (!gradeMatch) return false;
    if (reqSubKey !== 'all' && t.canonicalSubject !== reqSubKey) return false;
    if (strand && !normStr(t.strand).includes(normStr(strand))) return false;
    return true;
  });

  const unseenTemplates = matchingTemplates.filter(t => !seenTemplates.has(t.templateId));
  const seenTemplateList = matchingTemplates.filter(t => seenTemplates.has(t.templateId));
  const orderedTemplates = [...shuffleArray(unseenTemplates, rng), ...shuffleArray(seenTemplateList, rng)];

  for (const tmpl of orderedTemplates) {
    if (selectedQuestions.length >= targetCount) break;
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        const raw = tmpl.generate(rng);
        const qId = `iq-${tmpl.canonicalSubject}-${tmpl.templateId.replace('tmpl-', '')}-${raw.variationId}-${attempt}`;
        const cand = {
          ...raw,
          id: qId,
          grade: normGrade,
          subject: tmpl.subject,
          canonicalSubject: tmpl.canonicalSubject,
          strand: tmpl.strand,
          difficulty: raw.difficulty || tmpl.difficulty || 'Standard',
          learningObjective: tmpl.learningObjective,
          generationDate: new Date().toISOString()
        };
        if (tryAddQuestion(cand, false)) break;
      } catch (e) {}
    }
  }

  // STEP 2: KICD QUIZ BANK CANDIDATES (Procedural & Curated)
  if (selectedQuestions.length < targetCount) {
    const needed = targetCount - selectedQuestions.length;
    try {
      const bankQuestions = kicdQuizBank.generateKicdQuizQuestions({
        subject,
        grade: normGrade,
        count: needed * 4,
        difficulty,
        strand,
        excludeIds: Array.from(forbiddenQuestionIds),
        excludePrompts: Array.from(usedPromptNorms)
      });

      if (Array.isArray(bankQuestions)) {
        for (const bq of bankQuestions) {
          if (selectedQuestions.length >= targetCount) break;
          const cand = {
            ...bq,
            id: bq.id || `bq-${Date.now()}-${Math.floor(rng() * 10000)}`,
            grade: normGrade,
            canonicalSubject: getCanonicalSubject(bq.subject || subject),
            learningObjective: bq.learningObjective || (bq.strand ? `CBC Competency: ${bq.strand}` : 'Core Learning Objective'),
            generationDate: new Date().toISOString()
          };
          tryAddQuestion(cand, true);
        }
      }
    } catch (e) {
      monitoringService.logQuestionGenFailure('Supplemental KICD bank fetch failed: ' + e.message, { subject, grade: normGrade }, studentId);
    }
  }

  // STEP 2B: ADDITIONAL FRESH PARAMETRIC VARIATIONS FROM MATCHING TEMPLATES
  if (selectedQuestions.length < targetCount && orderedTemplates.length > 0) {
    for (let round = 0; round < 4 && selectedQuestions.length < targetCount; round++) {
      for (const tmpl of orderedTemplates) {
        if (selectedQuestions.length >= targetCount) break;
        for (let attempt = 0; attempt < 6; attempt++) {
          try {
            const raw = tmpl.generate(rng);
            const qId = `iq-${tmpl.canonicalSubject}-${tmpl.templateId.replace('tmpl-', '')}-${raw.variationId}-r${round}-${attempt}`;
            const cand = {
              ...raw,
              id: qId,
              grade: normGrade,
              subject: tmpl.subject,
              canonicalSubject: tmpl.canonicalSubject,
              strand: tmpl.strand,
              difficulty: raw.difficulty || tmpl.difficulty || 'Standard',
              learningObjective: tmpl.learningObjective,
              generationDate: new Date().toISOString()
            };
            if (tryAddQuestion(cand, true)) break;
          } catch (e) {}
        }
      }
    }
  }

  // STEP 3: HONEST REVISION FALLBACK ONLY IF POOL IS TRULY EXHAUSTED
  if (selectedQuestions.length < targetCount && history.totalCompleted > 0 && selectedQuestions.length === 0) {
    const sortedHistory = [...history.detailedRecords].sort((a, b) => (a.completedAtMs || 0) - (b.completedAtMs || 0));
    for (const histItem of sortedHistory) {
      if (selectedQuestions.length >= targetCount) break;
      const tmpl = TEMPLATE_REGISTRY.find(t => t.templateId === histItem.templateId);
      if (tmpl) {
        const raw = tmpl.generate(rng);
        const revCand = {
          ...raw,
          id: `rev-${tmpl.templateId}-${Date.now()}-${Math.floor(rng() * 1000)}`,
          grade: normGrade,
          subject: tmpl.subject,
          canonicalSubject: tmpl.canonicalSubject,
          strand: tmpl.strand,
          learningObjective: tmpl.learningObjective,
          isRevision: true,
          revisionReason: 'Mastery consolidation & spaced recall (pool exhausted)',
          generationDate: new Date().toISOString()
        };
        const pNorm = questionQualityEngine.normPrompt(revCand.prompt);
        if (!usedPromptNorms.has(pNorm) && validateQuestion(revCand).valid) {
          selectedQuestions.push(revCand);
          usedPromptNorms.add(pNorm);
        }
      }
    }
  }

  return {
    studentId,
    subject,
    grade: normGrade,
    count: selectedQuestions.length,
    requestedCount: targetCount,
    questions: selectedQuestions,
    poolExhausted: selectedQuestions.some(q => q.isRevision),
    poolEmpty: selectedQuestions.length === 0,
    message: selectedQuestions.length === 0
      ? `No verified ${normGrade} ${subject} questions matched this filter yet.`
      : null
  };
}

// =============================================================================
// 5. FAIR BLUEPRINT-LOCKED INDIVIDUALISED QUESTION SETS FOR TEACHER ASSIGNMENTS
// =============================================================================

function generateIndividualizedStudentQuiz(assessment, studentId, options = {}) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const asmId = String(assessment.id || 'asm-gen');
  const seed = options.seed || `${asmId}:${sId}`;
  const rng = createSeededRandom(seed);

  const subject = assessment.subject || 'Mathematics';
  const normGrade = kicdQuizBank.normalizeGradeLabel(assessment.grade || 'Grade 8');
  const reqSubKey = getCanonicalSubject(subject);
  const baseQuestions = Array.isArray(assessment.questions) && assessment.questions.length > 0
    ? assessment.questions
    : null;

  if (baseQuestions && baseQuestions.length > 0) {
    const usedMathSigs = new Set(options.excludeMathSignatures || []);
    const usedPromptNorms = new Set((options.excludePrompts || []).map(p => questionQualityEngine.normPrompt(p)));
    const studentQuestions = [];
    const blueprintMapping = [];

    for (let slotIdx = 0; slotIdx < baseQuestions.length; slotIdx++) {
      const slot = baseQuestions[slotIdx];
      const slotMarks = Number(slot.maxMarks || slot.marks || 2);
      const slotDifficulty = slot.difficulty || assessment.difficulty || 'Standard';
      const slotFormat = slot.format || slot.type || 'multiple-choice';
      const slotStrand = slot.strand || assessment.strand || null;
      const slotObjective = slot.learningObjective || `CBC Competency: ${slotStrand || subject}`;

      let tmpl = slot.templateId ? TEMPLATE_REGISTRY.find(t => t.templateId === slot.templateId) : null;
      if (!tmpl && slotStrand) {
        tmpl = TEMPLATE_REGISTRY.find(t =>
          t.canonicalSubject === reqSubKey &&
          normStr(t.strand) === normStr(slotStrand) &&
          (t.format === slotFormat)
        ) || TEMPLATE_REGISTRY.find(t => t.canonicalSubject === reqSubKey && normStr(t.strand) === normStr(slotStrand));
      }
      if (!tmpl) {
        const subjectTemplates = TEMPLATE_REGISTRY.filter(t => t.canonicalSubject === reqSubKey);
        if (subjectTemplates.length > 0) {
          tmpl = subjectTemplates[slotIdx % subjectTemplates.length];
        }
      }

      let materialized = null;
      if (tmpl) {
        for (let attempt = 0; attempt < 15; attempt++) {
          try {
            const raw = tmpl.generate(rng);
            const pNorm = questionQualityEngine.normPrompt(raw.prompt);
            const mSig = questionQualityEngine.extractMathSignature(raw.prompt, raw);
            const cand = {
              ...raw,
              id: `ind-${asmId}-s${slotIdx}-${sId.slice(-6)}-${raw.variationId}-${attempt}`,
              grade: normGrade,
              subject: slot.subject || tmpl.subject || subject,
              canonicalSubject: reqSubKey,
              strand: slotStrand || tmpl.strand,
              learningObjective: slotObjective || tmpl.learningObjective,
              difficulty: slotDifficulty,
              maxMarks: slotMarks,
              marks: slotMarks,
              mathSignature: mSig,
              blueprintSlot: {
                sourceSlotIndex: slotIdx,
                sourceQuestionId: slot.id || `slot-${slotIdx}`,
                learningObjective: slotObjective,
                strand: slotStrand || tmpl.strand,
                difficulty: slotDifficulty,
                format: raw.format || slotFormat,
                maxMarks: slotMarks
              },
              generationDate: new Date().toISOString()
            };

            if (!usedPromptNorms.has(pNorm) && (!mSig || !usedMathSigs.has(mSig)) && validateQuestion(cand).valid) {
              materialized = cand;
              usedPromptNorms.add(pNorm);
              if (mSig) usedMathSigs.add(mSig);
              break;
            }
          } catch (_) {}
        }
      }

      if (!materialized) {
        materialized = {
          ...slot,
          id: slot.id || `slot-${slotIdx}`,
          grade: normGrade,
          maxMarks: slotMarks,
          marks: slotMarks,
          difficulty: slotDifficulty,
          learningObjective: slotObjective,
          blueprintSlot: {
            sourceSlotIndex: slotIdx,
            sourceQuestionId: slot.id || `slot-${slotIdx}`,
            learningObjective: slotObjective,
            strand: slotStrand,
            difficulty: slotDifficulty,
            format: slotFormat,
            maxMarks: slotMarks
          }
        };
      }

      studentQuestions.push(materialized);
      blueprintMapping.push(materialized.blueprintSlot);
    }

    const totalMarks = studentQuestions.reduce((acc, q) => acc + Number(q.maxMarks || q.marks || 1), 0);
    const difficultyDistribution = {};
    const formatDistribution = {};
    studentQuestions.forEach(q => {
      const d = q.difficulty || 'Standard';
      const f = q.format || q.type || 'multiple-choice';
      difficultyDistribution[d] = (difficultyDistribution[d] || 0) + 1;
      formatDistribution[f] = (formatDistribution[f] || 0) + 1;
    });

    return {
      assessmentId: asmId,
      studentId: sId,
      grade: normGrade,
      subject,
      questionsCount: studentQuestions.length,
      totalMarks,
      questions: studentQuestions,
      individualized: true,
      blueprintLocked: true,
      blueprintMapping,
      fairnessSummary: {
        totalQuestions: studentQuestions.length,
        totalMarks,
        difficultyDistribution,
        formatDistribution,
        objectivesCovered: blueprintMapping.map(b => b.learningObjective)
      },
      generatedAt: new Date().toISOString()
    };
  }

  // Lock deterministic slot templates from assessmentId so ALL students share the EXACT SAME
  // template blueprint, difficulty distribution, and total marks, while getting distinct numbers!
  const count = assessment.questionsCount || 5;
  const strand = assessment.strand || assessment.topic || null;
  const difficulty = assessment.difficulty || 'Standard';

  const matchingTemplates = TEMPLATE_REGISTRY.filter(t => {
    const gradeMatch = t.grade === normGrade || (Array.isArray(t.grades) && t.grades.includes(normGrade));
    if (!gradeMatch) return false;
    if (reqSubKey !== 'all' && t.canonicalSubject !== reqSubKey) return false;
    if (strand && !normStr(t.strand).includes(normStr(strand))) return false;
    return true;
  });

  if (matchingTemplates.length >= count) {
    const asmRng = createSeededRandom(`blueprint:${asmId}`);
    const blueprintTemplates = shuffleArray(matchingTemplates, asmRng).slice(0, count);
    const syntheticSlots = blueprintTemplates.map((t, idx) => ({
      id: `bp-${asmId}-${idx}`,
      templateId: t.templateId,
      subject: t.subject,
      strand: t.strand,
      learningObjective: t.learningObjective,
      difficulty: t.difficulty,
      format: t.format,
      maxMarks: 2
    }));
    return generateIndividualizedStudentQuiz({ ...assessment, questions: syntheticSlots }, studentId, options);
  }

  const res = getEligibleQuestionsForStudent(sId, {
    subject,
    grade: normGrade,
    count,
    strand,
    difficulty,
    mode: 'teacher',
    seed,
    excludeIds: options.excludeIds || [],
    excludePrompts: options.excludePrompts || []
  });

  const totalMarks = res.questions.reduce((acc, q) => acc + Number(q.maxMarks || q.marks || 2), 0);
  return {
    assessmentId: asmId,
    studentId: sId,
    grade: normGrade,
    subject,
    questionsCount: res.questions.length,
    totalMarks,
    questions: res.questions,
    individualized: true,
    blueprintLocked: false,
    generatedAt: new Date().toISOString()
  };
}

module.exports = {
  TEMPLATE_REGISTRY,
  randInt,
  createSeededRandom,
  shuffleArray,
  buildUniqueOptions,
  validateQuestion,
  getCanonicalSubject,
  getStudentExposureHistory,
  recordQuestionExposure,
  recordQuestionExposuresBatch,
  getEligibleQuestionsForStudent,
  generateIndividualizedStudentQuiz,
  // Re-export quality & security helpers
  extractMathSignature: questionQualityEngine.extractMathSignature,
  computeSemanticSimilarity: questionQualityEngine.computeSemanticSimilarity,
  classifyQuestionRelationship: questionQualityEngine.classifyQuestionRelationship,
  sanitizeQuestionForStudent: questionQualityEngine.sanitizeQuestionForStudent,
  sanitizeQuestionsForStudent: questionQualityEngine.sanitizeQuestionsForStudent,
  gradeStudentAnswer: questionQualityEngine.gradeStudentAnswer
};


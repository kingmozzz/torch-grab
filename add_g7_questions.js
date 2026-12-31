const fs = require('fs');
const path = require('path');

const qbPath = path.join(__dirname, 'questions_bank.js');
let content = fs.readFileSync(qbPath, 'utf8');

const g7Questions = [
  {
    id: "ke-math-g7-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 7",
    subject: "Mathematics",
    subjectKey: "maths",
    strand: "Numbers & Operations",
    subStrand: "Integers & Signs",
    difficulty: "Foundation",
    type: "numerical",
    prompt: "Evaluate the arithmetic integer expression: (-18) + (+7) - (-12).",
    correctAnswer: "1",
    acceptedAnswers: ["1", "+1", "1.0"],
    hint: "Remember that subtracting a negative number is equivalent to adding a positive: -(-12) = +12.",
    explanation: "(-18) + 7 = -11. Then -11 - (-12) = -11 + 12 = 1.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Applies rules of signs when computing with integers." }
  },
  {
    id: "ke-math-g7-02",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 7",
    subject: "Mathematics",
    subjectKey: "maths",
    strand: "Algebra",
    subStrand: "Simplifying Algebraic Expressions",
    difficulty: "Foundation",
    type: "multiple-choice",
    prompt: "Simplify the algebraic expression by collecting like terms: 5x + 3y - 2x + 4y.",
    options: [
      "3x + 7y",
      "7x + 7y",
      "3x - y",
      "10xy"
    ],
    correctIndex: 0,
    correctAnswer: "3x + 7y",
    wrongExplanations: [
      "",
      "Incorrect: You added 5x and 2x instead of subtracting 2x.",
      "Incorrect: 3y + 4y = 7y, not -y.",
      "Incorrect: Terms with different variables (x and y) cannot be combined into a single term."
    ],
    hint: "Group terms containing x together: (5x - 2x), and terms containing y together: (3y + 4y).",
    explanation: "(5x - 2x) + (3y + 4y) = 3x + 7y.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Simplifies algebraic expressions by combining like terms." }
  },
  {
    id: "ke-sci-g7-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 7",
    subject: "Integrated Science",
    subjectKey: "integrated-science",
    strand: "Inquiry & Safety",
    subStrand: "Laboratory Safety & Equipment",
    difficulty: "Foundation",
    type: "multiple-choice",
    prompt: "Which piece of laboratory glassware is specifically designed for accurately measuring a fixed single volume of liquid (such as exactly 25.0 cm³) during titrations?",
    options: [
      "Volumetric Pipette",
      "Beaker",
      "Conical Flask",
      "Test Tube"
    ],
    correctIndex: 0,
    correctAnswer: "Volumetric Pipette",
    wrongExplanations: [
      "",
      "Incorrect: Beakers are designed for mixing and rough volume approximations, not accurate measurement.",
      "Incorrect: Conical flasks hold titration reactions, their volume markings are only approximate.",
      "Incorrect: Test tubes are for small qualitative test reactions."
    ],
    hint: "A pipette has a single calibration line etched around its narrow neck for delivering exact volumes.",
    explanation: "A volumetric pipette is calibrated to deliver an exact specified volume of liquid (e.g. 25.0 cm³ ± 0.05 cm³) with high analytical precision.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies and selects appropriate laboratory apparatus." }
  },
  {
    id: "ke-sci-g7-02",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 7",
    subject: "Integrated Science",
    subjectKey: "integrated-science",
    strand: "Chemical Sciences",
    subStrand: "Separation of Mixtures",
    difficulty: "Intermediate",
    type: "multiple-choice",
    prompt: "Which method is best suited for separating a mixture of common table salt and sand?",
    options: [
      "Add water to dissolve the salt, filter out the insoluble sand, then evaporate the water to recover salt crystals",
      "Sublimation by heating the mixture directly",
      "Using a strong magnet",
      "Chromatography with ethanol"
    ],
    correctIndex: 0,
    correctAnswer: "Add water to dissolve the salt, filter out the insoluble sand, then evaporate the water to recover salt crystals",
    wrongExplanations: [
      "",
      "Incorrect: Neither salt nor sand sublimes upon heating.",
      "Incorrect: Neither salt nor sand possesses magnetic properties.",
      "Incorrect: Chromatography separates dissolved dyes or pigments, not solid sand from salt."
    ],
    hint: "Salt is soluble in water while sand is completely insoluble.",
    explanation: "Dissolving takes advantage of the difference in solubility. The sand is retained on the filter paper as residue, while the salt solution (filtrate) is heated until water evaporates, leaving solid salt crystals.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Designs separation procedures based on physical properties." }
  },
  {
    id: "ke-soc-g7-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 7",
    subject: "Social Studies",
    subjectKey: "social-studies",
    strand: "Physical Environment",
    subStrand: "Weather & Climate Elements",
    difficulty: "Foundation",
    type: "multiple-choice",
    prompt: "Which meteorological instrument is used to determine the exact DIRECTION from which the wind is blowing?",
    options: [
      "Wind Vane",
      "Anemometer",
      "Hygrometer",
      "Barometer"
    ],
    correctIndex: 0,
    correctAnswer: "Wind Vane",
    wrongExplanations: [
      "",
      "Incorrect: An anemometer measures wind SPEED in knots or km/h, not direction.",
      "Incorrect: A hygrometer measures relative humidity in the atmosphere.",
      "Incorrect: A barometer measures atmospheric air pressure."
    ],
    hint: "A wind vane has an arrow or tail that rotates freely on an axis and points into the oncoming wind.",
    explanation: "A wind vane indicates wind direction. Winds are named after the direction from which they blow (e.g., an easterly wind blows FROM the east TOWARDS the west).",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Identifies weather observation instruments and their uses." }
  },
  {
    id: "ke-agri-g7-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 7",
    subject: "Agriculture & Nutrition",
    subjectKey: "agriculture",
    strand: "Crop Production",
    subStrand: "Nursery Management",
    difficulty: "Foundation",
    type: "multiple-choice",
    prompt: "Why are tiny horticultural seeds (such as tomatoes and cabbages) first raised in a nursery bed before transplanting to the main field?",
    options: [
      "To provide specialized care, moisture control, and protection against pests and harsh weather during early delicate growth",
      "To prevent the seeds from germinating too quickly",
      "Because horticultural seeds cannot grow in ordinary outdoor soil",
      "To eliminate the need for any subsequent field irrigation"
    ],
    correctIndex: 0,
    correctAnswer: "To provide specialized care, moisture control, and protection against pests and harsh weather during early delicate growth",
    wrongExplanations: [
      "",
      "Incorrect: Rapid, uniform germination is desired and supported in a nursery.",
      "Incorrect: Seedlings will eventually grow in main field soil.",
      "Incorrect: Transplanted crops still require regular watering in the field."
    ],
    hint: "Small seeds produce delicate seedlings that need shading, uniform watering, and protection from heavy downpours.",
    explanation: "Raising delicate seeds in nurseries allows intense management in a compact space (shading, mulching, watering with fine-rose cans, pest control), ensuring healthy root system development before field transplanting.",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Explains nursery management practices for small-seeded crops." }
  },
  {
    id: "ke-swa-g7-01",
    country: "Kenya",
    curriculum: "kenya-cbc",
    educationStage: "Junior School",
    grade: "Grade 7",
    subject: "Kiswahili",
    subjectKey: "kiswahili",
    strand: "Sarufi",
    subStrand: "Ngeli za Nomino",
    difficulty: "Foundation",
    type: "multiple-choice",
    prompt: "Chagua sentensi iliyowekwa katika umoja na upatanisho sahihi wa ngeli ya A-WA:",
    options: [
      "Mwanafunzi mwenye bidii amefaulu mtihani",
      "Mwanafunzi lenye bidii limefaulu mtihani",
      "Wanafunzi wenye bidii wamefaulu mtihani",
      "Mwanafunzi kile chenye bidii kimefaulu mtihani"
    ],
    correctIndex: 0,
    correctAnswer: "Mwanafunzi mwenye bidii amefaulu mtihani",
    wrongExplanations: [
      "",
      "Incorrect: 'lenye' na 'limefaulu' ni upatanisho wa ngeli ya LI-YA.",
      "Incorrect: Sentensi hii iko katika wingi, swali limeomba sentensi iliyo katika umoja.",
      "Incorrect: 'kile' na 'kimefaulu' ni viambishi vya ngeli ya KI-VI."
    ],
    hint: "Kiambishi cha ngeli ya A-WA katika umoja ni 'm-/mw-' na kitenzi 'a-'.",
    explanation: "Nomino 'mwanafunzi' ni kiumbe hai katika ngeli ya A-WA. Katika umoja, kivumishi kinachukua kiambishi 'mw-' (mwenye) na kitenzi kinachukua 'a-' (amefaulu).",
    competencyDescriptor: { level: "Meeting Expectations (ME)", rubric: "Anatumia upatanisho wa kisarufi wa ngeli ya A-WA ipasavyo." }
  }
];

const marker = 'const STATIC_QUESTIONS = [';
const insertPos = content.indexOf(marker);

if (insertPos !== -1) {
  const missing = g7Questions.filter(q => !content.includes(q.id));
  if (missing.length > 0) {
    const formatted = missing.map(q => '    ' + JSON.stringify(q, null, 2).replace(/\n/g, '\n    ')).join(',\n') + ',\n';
    const splitIndex = insertPos + marker.length;
    content = content.slice(0, splitIndex) + '\n' + formatted + content.slice(splitIndex);
    fs.writeFileSync(qbPath, content, 'utf8');
    console.log(`Added ${missing.length} Grade 7 questions to questions_bank.js!`);
  }
}

// =============================================================================
// MYRO EDUCATION PLATFORM — EXPANDED KICD GRADES 1–5 MULTI-FORMAT QUESTION BANK
// & PARAMETRIC PROCEDURAL GENERATORS
// Ensures >= 6–15 verified, varied, age-appropriate questions for EVERY SINGLE
// Grade 1, Grade 2, Grade 3, Grade 4, and Grade 5 Kenyan CBC Learning Area.
// Zero cross-grade leakage; supports MCQ, True/False, Fill-in-Blank, Short Answer,
// Multi-Select, Matching, Ordering, and Illustrated Story Comprehension.
// =============================================================================

'use strict';

function randInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}
function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}
function uniqueNumericChoices(correctVal, deltas, minVal = 0) {
  const seen = new Set([String(correctVal)]);
  const out = [String(correctVal)];
  for (const d of deltas) {
    const v = correctVal + d;
    if (v >= minVal && !seen.has(String(v))) {
      seen.add(String(v));
      out.push(String(v));
    }
    if (out.length === 4) break;
  }
  let step = 1;
  while (out.length < 4) {
    const v = correctVal + step++;
    if (v >= minVal && !seen.has(String(v))) {
      seen.add(String(v));
      out.push(String(v));
    }
  }
  return out;
}

const KE_NAMES = ['Mia', 'Kobe', 'Zuri', 'Amani', 'Baraka', 'Wanjiku', 'Kamau', 'Otieno', 'Fatuma', 'Chebet', 'Mutua', 'Njeri'];
const KE_FRUITS = ['apples', 'mangoes', 'bananas', 'oranges', 'guavas', 'passion fruits'];
const KE_ITEMS = ['pencils', 'storybooks', 'beads', 'crayons', 'notebooks', 'marbles'];

// =============================================================================
// 1. EXPANDED CURATED MULTI-FORMAT QUESTIONS (GRADES 1–5 — ALL 34 SUBJECTS)
// =============================================================================
const PRIMARY_EXPANDED_CURATED = [
  // ===================== GRADE 1 (ALL 6 SUBJECTS) =====================
  // Mathematical Activities
  {
    id: 'ke-g1x-mat-01', grade: 'Grade 1', subject: 'Mathematical Activities', strand: 'Counting & Numbers 1–20',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Mia has 6 mangoes and adds 2 more mangoes. How many mangoes are there altogether?',
    visualCue: { type: 'count-objects', item: 'mango', count: 8, caption: 'Count all the mangoes together!' },
    options: ['8', '4', '7', '9'], correctIndex: 0,
    explanation: 'Start at 6 and count on 2 more: 7, 8 mangoes altogether!'
  },
  {
    id: 'ke-g1x-mat-02', grade: 'Grade 1', subject: 'Mathematical Activities', strand: 'Shapes & Colours',
    type: 'matching', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Match each everyday object to its shape:',
    pairs: [
      { key: 'Bicycle wheel', val: 'Circle' },
      { key: 'Samosa', val: 'Triangle' },
      { key: 'Square floor tile', val: 'Square' }
    ],
    explanation: 'A wheel is a round circle, a samosa has 3 sides like a triangle, and a floor tile has 4 equal sides like a square.'
  },
  {
    id: 'ke-g1x-mat-03', grade: 'Grade 1', subject: 'Mathematical Activities', strand: 'Counting & Numbers 1–20',
    type: 'ordering', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Put these numbers in order from SMALLEST to BIGGEST:',
    correctOrder: ['7', '11', '14', '19'],
    explanation: 'Counting upward from smallest to biggest gives 7, 11, 14, then 19.'
  },
  {
    id: 'ke-g1x-mat-04', grade: 'Grade 1', subject: 'Mathematical Activities', strand: 'Simple Subtraction Within 10',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Nine birds sat on a branch and 3 flew away. There are ______ birds left.',
    correctAnswer: '6', acceptedAnswers: ['6', 'six'],
    explanation: 'Count backwards 3 steps from 9: 8, 7, 6 birds are left.'
  },
  {
    id: 'ke-g1x-mat-05', grade: 'Grade 1', subject: 'Mathematical Activities', strand: 'Sorting & Comparing',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Look at the two mango baskets! Which basket has MORE mangoes?',
    visualCue: { type: 'compare-groups', item: 'mango', leftCount: 15, rightCount: 9, leftLabel: 'Basket A', rightLabel: 'Basket B' },
    options: ['Basket A (15 mangoes)', 'Basket B (9 mangoes)'], correctIndex: 0,
    explanation: 'Basket A has 15 mangoes and Basket B has 9 mangoes. 15 is more than 9, so Basket A has MORE!'
  },

  // English Language Activities (Grade 1)
  {
    id: 'ke-g1x-eng-01', grade: 'Grade 1', subject: 'English Language Activities', strand: 'Phonics & Letter Sounds',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Mia is looking for a word that begins with the /m/ sound like "Mango". Which word is it?',
    options: ['Milk', 'Sun', 'Pen', 'Hat'], correctIndex: 0,
    explanation: '"Milk" starts with the letter M (/m/), just like "Mango".'
  },
  {
    id: 'ke-g1x-eng-02', grade: 'Grade 1', subject: 'English Language Activities', strand: 'Opposites & Vocabulary',
    type: 'matching', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Match each word to its opposite:',
    pairs: [
      { key: 'Big', val: 'Small' },
      { key: 'Hot', val: 'Cold' },
      { key: 'Happy', val: 'Sad' }
    ],
    explanation: 'Big/Small, Hot/Cold, and Happy/Sad are opposite word pairs.'
  },
  {
    id: 'ke-g1x-eng-03', grade: 'Grade 1', subject: 'English Language Activities', strand: 'Simple Sentences',
    type: 'ordering', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Put the words in the right order to make a clear sentence:',
    correctOrder: ['The', 'red', 'ball', 'bounced.'],
    explanation: 'Start with the capital word "The": "The red ball bounced."'
  },

  // Kiswahili Language Activities (Grade 1)
  {
    id: 'ke-g1x-kis-01', grade: 'Grade 1', subject: 'Kiswahili Language Activities', strand: 'Nambari 1–20',
    type: 'ordering', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Panga nambari hizi za Kiswahili kuanzia ndogo hadi kubwa:',
    correctOrder: ['Moja', 'Mbili', 'Tatu', 'Nne'],
    explanation: 'Kuhesabu kwa Kiswahili: moja (1), mbili (2), tatu (3), nne (4).'
  },
  {
    id: 'ke-g1x-kis-02', grade: 'Grade 1', subject: 'Kiswahili Language Activities', strand: 'Silabi na Maneno',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Unganisha silabi "ma" + "ma" kuunda neno: ______.',
    correctAnswer: 'mama', acceptedAnswers: ['mama', 'Mama'],
    explanation: 'Silabi "ma" na "ma" zikiunganishwa huunda neno "mama".'
  },
  {
    id: 'ke-g1x-kis-03', grade: 'Grade 1', subject: 'Kiswahili Language Activities', strand: 'Wanyama wa Nyumbani',
    type: 'matching', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Oanisha jina la Kiswahili na maana yake:',
    pairs: [
      { key: 'Kuku', val: 'Hen' },
      { key: 'Mbuzi', val: 'Goat' },
      { key: 'Paka', val: 'Cat' }
    ],
    explanation: 'Kuku ni hen, mbuzi ni goat, na paka ni cat.'
  },

  // Environmental Activities (Grade 1)
  {
    id: 'ke-g1x-env-01', grade: 'Grade 1', subject: 'Environmental Activities', strand: 'Hygiene & Clean Hands',
    type: 'ordering', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Put these handwashing steps in the right order from first to last:',
    correctOrder: ['Wet hands with clean water', 'Rub soap all over your hands', 'Rinse off soap with clean water', 'Dry hands with a clean towel'],
    explanation: 'Proper handwashing removes germs: wet, rub with soap, rinse thoroughly, then dry.'
  },
  {
    id: 'ke-g1x-env-02', grade: 'Grade 1', subject: 'Environmental Activities', strand: 'Weather & Clothes',
    type: 'matching', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Match each kind of weather to the best item to use:',
    pairs: [
      { key: 'Rainy day', val: 'Umbrella and gumboots' },
      { key: 'Cold morning', val: 'Warm woollen sweater' },
      { key: 'Hot sunny day', val: 'Light cotton shirt and sun hat' }
    ],
    explanation: 'We wear warm clothes when cold, carry an umbrella when raining, and wear light clothes when sunny.'
  },

  // Creative Activities (Grade 1)
  {
    id: 'ke-g1x-cre-01', grade: 'Grade 1', subject: 'Creative Activities', strand: 'Primary Colours',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Mia wants to paint the sunny sky using a primary colour. Which of these is a primary colour?',
    options: ['Blue', 'Brown', 'Grey', 'Pink'], correctIndex: 0,
    explanation: 'Red, Blue, and Yellow are the three primary colours!'
  },
  {
    id: 'ke-g1x-cre-02', grade: 'Grade 1', subject: 'Creative Activities', strand: 'Pattern Making',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Look at Mia\'s shape pattern below. Which shape comes next?',
    visualCue: { type: 'pattern-row', items: ['circle', 'square', 'circle', 'square', 'circle', '?'] },
    options: ['Square', 'Triangle', 'Star', 'Circle'], correctIndex: 0,
    explanation: 'The pattern repeats Circle then Square, so Square comes right after Circle.'
  },
  {
    id: 'ke-g1x-cre-03', grade: 'Grade 1', subject: 'Creative Activities', strand: 'Action Songs & Rhythm',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which action helps us keep a steady beat while singing a cheerful class song?',
    visualCue: { type: 'single-picture', item: 'star', caption: 'Keep the beat!' },
    options: ['Clapping hands steadily', 'Hiding under a desk', 'Sleeping quietly', 'Running outside'], correctIndex: 0,
    explanation: 'Clapping steadily helps our ears and hands feel the beat of a song.'
  },
  {
    id: 'ke-g1x-cre-04', grade: 'Grade 1', subject: 'Creative Activities', strand: 'Primary Colours',
    type: 'matching', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Match each familiar object to its natural colour:',
    pairs: [
      { key: 'Ripe banana', val: 'Yellow' },
      { key: 'Fresh grass leaf', val: 'Green' },
      { key: 'Ripe tomato', val: 'Red' }
    ],
    explanation: 'Ripe bananas are yellow, fresh leaves are green, and ripe tomatoes are red.'
  },
  {
    id: 'ke-g1x-cre-05', grade: 'Grade 1', subject: 'Creative Activities', strand: 'Drawing & Tools',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which tool is safest and best for Grade 1 children to colour inside shapes?',
    options: ['Wax crayons', 'Sharp wire', 'Hot iron', 'Heavy hammer'], correctIndex: 0,
    explanation: 'Wax crayons are safe, colourful, and easy for young hands to hold.'
  },

  // Religious Education (Grade 1)
  {
    id: 'ke-g1x-rel-01', grade: 'Grade 1', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Creation & Gratitude',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'When a friend shares their coloured pencils with you, what polite words should you say?',
    options: ['Thank you', 'Go away', 'Give me more', 'Nothing'], correctIndex: 0,
    explanation: 'Saying "Thank you" shows gratitude and kindness.'
  },
  {
    id: 'ke-g1x-rel-02', grade: 'Grade 1', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Kindness & Sharing',
    type: 'multi-select', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Choose TWO good habits that show kindness at school.',
    options: ['Sharing lunch with a friend in need', 'Helping pick up dropped books', 'Pushing classmates in line', 'Hiding someone\'s pencil'], correctIndices: [0, 1],
    explanation: 'Sharing willingly and helping classmates both show kindness and respect.'
  },
  {
    id: 'ke-g1x-rel-03', grade: 'Grade 1', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Creation',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'How can Grade 1 children care for plants and animals in creation?',
    options: ['Watering young plants and giving pets clean water', 'Breaking branches off small trees', 'Throwing stones at birds', 'Leaving rubbish on the grass'], correctIndex: 0,
    explanation: 'Caring for plants and animals shows gratitude and stewardship of creation.'
  },
  {
    id: 'ke-g1x-rel-04', grade: 'Grade 1', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Respect at Home',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'When we accidentally bump into someone, we politely say "I am ______".',
    correctAnswer: 'sorry', acceptedAnswers: ['sorry'],
    explanation: 'Saying "sorry" shows respect and helps keep peace with others.'
  },

  // ===================== GRADE 2 (ALL 6 SUBJECTS) =====================
  // Mathematical Activities (Grade 2)
  {
    id: 'ke-g2x-mat-01', grade: 'Grade 2', subject: 'Mathematical Activities', strand: 'Place Value to 100',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'num-64', caption: 'Split 64 into Tens and Ones!' },
    prompt: 'Kobe wrote the number 64 on the board. How many TENS are in 64?',
    options: ['6 tens', '4 tens', '64 tens', '10 tens'], correctIndex: 0,
    explanation: 'In 64, the digit 6 is in the tens place (6 tens = 60) and 4 is in the ones place.'
  },
  {
    id: 'ke-g2x-mat-02', grade: 'Grade 2', subject: 'Mathematical Activities', strand: 'Number Patterns',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    visualCue: { type: 'count-objects', item: 'coin', count: 5, caption: 'Skip-count by 5s!' },
    prompt: 'Skip-count by 5s to find the missing stone: 15, 20, 25, ______, 35.',
    correctAnswer: '30', acceptedAnswers: ['30'],
    explanation: 'Adding 5 to 25 gives 30!'
  },
  {
    id: 'ke-g2x-mat-03', grade: 'Grade 2', subject: 'Mathematical Activities', strand: 'Kenyan Coins & Money',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    visualCue: { type: 'count-objects', item: 'coin', count: 3, caption: 'Kenyan Shilling Coins' },
    prompt: 'Match each group of Kenyan coins to its total value:',
    pairs: [
      { key: 'Two KES 10 coins', val: 'KES 20' },
      { key: 'Three KES 5 coins', val: 'KES 15' },
      { key: 'One KES 20 coin + One KES 10 coin', val: 'KES 30' }
    ],
    explanation: '10+10 = KES 20; 5+5+5 = KES 15; 20+10 = KES 30.'
  },
  {
    id: 'ke-g2x-mat-04', grade: 'Grade 2', subject: 'Mathematical Activities', strand: 'Telling Time',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'circle', caption: 'Round Classroom Clock' },
    prompt: 'On a round clock, the long minute hand points to 12 and the short hour hand points to 8. What time is it?',
    options: ["8 o'clock", "12 o'clock", "Half past 8", "Half past 12"], correctIndex: 0,
    explanation: 'When the minute hand points to 12, it is an exact hour — 8 o\'clock!'
  },
  {
    id: 'ke-g2x-mat-05', grade: 'Grade 2', subject: 'Mathematical Activities', strand: 'Place Value to 100',
    type: 'ordering', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Arrange these numbers from SMALLEST to LARGEST:',
    correctOrder: ['29', '42', '58', '81'],
    explanation: 'Compare the tens digits (2 < 4 < 5 < 8): 29, 42, 58, 81.'
  },

  // English Language Activities (Grade 2)
  {
    id: 'ke-g2x-eng-01', grade: 'Grade 2', subject: 'English Language Activities', strand: 'Building Complete Sentences',
    type: 'ordering', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Put these word cards in order to make a proper sentence:',
    correctOrder: ['Kobe', 'planted', 'three', 'trees.'],
    explanation: 'A clear sentence starts with the subject "Kobe", then the action "planted three trees."'
  },
  {
    id: 'ke-g2x-eng-02', grade: 'Grade 2', subject: 'English Language Activities', strand: 'Describing Words',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'giraffe', caption: 'Look at the tall Kenyan giraffe!' },
    prompt: 'Which word is a describing word (adjective) in this sentence: "The tall giraffe ate green leaves."?',
    options: ['tall', 'giraffe', 'ate', 'the'], correctIndex: 0,
    explanation: '"Tall" describes what the giraffe looks like, so it is an adjective.'
  },
  {
    id: 'ke-g2x-eng-03', grade: 'Grade 2', subject: 'English Language Activities', strand: 'Plurals (-es)',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'One box, two ______.',
    correctAnswer: 'boxes', acceptedAnswers: ['boxes'],
    explanation: 'Words ending in -x, -s, -sh, or -ch add -es to form the plural: box -> boxes.'
  },

  // Kiswahili Language Activities (Grade 2)
  {
    id: 'ke-g2x-kis-01', grade: 'Grade 2', subject: 'Kiswahili Language Activities', strand: 'Umoja na Wingi',
    type: 'matching', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Oanisha umoja na wingi sahihi:',
    pairs: [
      { key: 'Kitabu', val: 'Vitabu' },
      { key: 'Kiti', val: 'Viti' },
      { key: 'Kikombe', val: 'Vikombe' }
    ],
    explanation: 'Katika ngeli ya KI-VI, ki- katika umoja hubadilika kuwa vi- katika wingi.'
  },
  {
    id: 'ke-g2x-kis-02', grade: 'Grade 2', subject: 'Kiswahili Language Activities', strand: 'Hadithi Fupi',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Soma sentensi: "Amani alipanda mbegu ya maharagwe shambani siku ya Jumamosi." Amani alipanda mbegu gani?',
    options: ['Maharagwe', 'Mahindi', 'Mchele', 'Viazi'], correctIndex: 0,
    explanation: 'Sentensi inasema wazi kuwa Amani alipanda "mbegu ya maharagwe".'
  },
  {
    id: 'ke-g2x-kis-03', grade: 'Grade 2', subject: 'Kiswahili Language Activities', strand: 'Siku za Wiki',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Wiki moja ina siku ngapi?',
    options: ['Saba (7)', 'Tano (5)', 'Kumi (10)', 'Nne (4)'], correctIndex: 0,
    explanation: 'Wiki moja ina siku saba: Jumatatu hadi Jumapili.'
  },

  // Environmental Activities (Grade 2)
  {
    id: 'ke-g2x-env-01', grade: 'Grade 2', subject: 'Environmental Activities', strand: 'Caring for Plants',
    type: 'multi-select', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Choose TWO things a young bean plant needs every week to grow strong and green.',
    options: ['Sunlight', 'Clean water', 'Plastic bags', 'Paint'], correctIndices: [0, 1],
    explanation: 'Plants need sunlight, water, air, and good soil to grow healthy.'
  },
  {
    id: 'ke-g2x-env-02', grade: 'Grade 2', subject: 'Environmental Activities', strand: 'Clean Environment',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Where should banana peels and dry vegetable leaves be placed to make natural garden manure?',
    options: ['In a compost pit', 'In the drinking water tank', 'On the classroom floor', 'Inside a storm drain'], correctIndex: 0,
    explanation: 'Organic food peels rot safely inside a compost pit and turn into rich manure.'
  },
  {
    id: 'ke-g2x-env-03', grade: 'Grade 2', subject: 'Environmental Activities', strand: 'Safe Drinking Water',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Storing boiled drinking water in a clean, covered container helps keep germs out.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'A clean lid stops dust, flies, and germs from entering safe drinking water.'
  },

  // Creative Activities (Grade 2)
  {
    id: 'ke-g2x-cre-01', grade: 'Grade 2', subject: 'Creative Activities', strand: 'Kenyan Flag',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'What does the GREEN colour on the Kenyan National Flag stand for?',
    options: ['Rich land and agriculture', 'Snow on clouds', 'The ocean waves', 'Night sky'], correctIndex: 0,
    explanation: 'Green represents Kenya\'s fertile land, forests, and farming wealth.'
  },
  {
    id: 'ke-g2x-cre-02', grade: 'Grade 2', subject: 'Creative Activities', strand: 'Paper Folding',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Folding a square sheet of paper neatly in half makes two equal rectangles or triangles.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Folding edge-to-edge forms two rectangles; folding corner-to-corner forms two triangles.'
  },
  {
    id: 'ke-g2x-cre-03', grade: 'Grade 2', subject: 'Creative Activities', strand: 'Singing Games',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Why do children sing and clap together during playground singing games?',
    options: ['To build teamwork, rhythm, and joyful movement', 'To argue loudly', 'To sit still without moving', 'To hide from friends'], correctIndex: 0,
    explanation: 'Traditional singing games build rhythm, coordination, and cooperative friendship.'
  },
  {
    id: 'ke-g2x-cre-04', grade: 'Grade 2', subject: 'Creative Activities', strand: 'Kenyan Flag',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each Kenyan flag colour to what it represents:',
    pairs: [
      { key: 'Green', val: 'Fertile land and nature' },
      { key: 'White', val: 'Peace and unity' },
      { key: 'Black', val: 'The people of Kenya' }
    ],
    explanation: 'Black represents the people, green the land, white peace, and red the struggle for freedom.'
  },

  // Religious Education (Grade 2)
  {
    id: 'ke-g2x-rel-01', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Honesty',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'You find a classmate\'s lost sharpener on the floor. What is the honest thing to do?',
    options: ['Give it back to your classmate or hand it to the teacher', 'Hide it in your pocket', 'Throw it outside', 'Pretend it is yours'], correctIndex: 0,
    explanation: 'Returning lost property honestly builds trust and shows strong moral character.'
  },
  {
    id: 'ke-g2x-rel-02', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Helping Others',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Helping an elderly neighbour carry a light basket shows kindness and respect.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Serving and respecting elders is an important value taught in Grade 2 Religious Education.'
  },
  {
    id: 'ke-g2x-rel-03', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Gratitude',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which action shows gratitude at home?',
    options: ['Thanking your family for a meal and clearing your plate', 'Complaining loudly about food', 'Leaving dirty cups everywhere', 'Refusing to greet elders'], correctIndex: 0,
    explanation: 'Saying thank you and helping tidy up shows appreciation for those who care for us.'
  },
  {
    id: 'ke-g2x-rel-04', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Honesty',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Always telling the ______ helps people trust you.',
    correctAnswer: 'truth', acceptedAnswers: ['truth'],
    explanation: 'Speaking the truth consistently builds honesty and trust.'
  },
  {
    id: 'ke-g2x-rel-05', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Teamwork',
    type: 'multi-select', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Select TWO ways to be a kind friend in Grade 2.',
    options: ['Taking turns fairly in games', 'Encouraging a friend who makes a mistake', 'Laughing when someone trips', 'Leaving someone out on purpose'], correctIndices: [0, 1],
    explanation: 'Fair turn-taking and kind encouragement show love and friendship.'
  },

  // ===================== GRADE 3 (ALL 6 SUBJECTS) =====================
  // Mathematical Activities (Grade 3)
  {
    id: 'ke-g3x-mat-01', grade: 'Grade 3', subject: 'Mathematical Activities', strand: 'Place Value to 1,000',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'num-748', caption: 'Hundreds • Tens • Ones' },
    prompt: 'In the number 748, what is the place value of the digit 7?',
    options: ['Hundreds (700)', 'Tens (70)', 'Ones (7)', 'Thousands (7,000)'], correctIndex: 0,
    explanation: 'In 748, 7 is in the hundreds place, representing 700.'
  },
  {
    id: 'ke-g3x-mat-02', grade: 'Grade 3', subject: 'Mathematical Activities', strand: 'Multiplication & Division',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    visualCue: { type: 'count-objects', item: 'mango', count: 6, caption: 'Equal Multiplication Groups' },
    prompt: 'Match each multiplication or sharing fact to its exact answer:',
    pairs: [
      { key: '6 × 5', val: '30' },
      { key: '24 ÷ 4', val: '6' },
      { key: '7 × 3', val: '21' }
    ],
    explanation: '6 groups of 5 = 30; 24 shared into 4 equal groups = 6; 7 groups of 3 = 21.'
  },
  {
    id: 'ke-g3x-mat-03', grade: 'Grade 3', subject: 'Mathematical Activities', strand: 'Fractions',
    type: 'ordering', difficulty: 'Standard', maxMarks: 3,
    visualCue: { type: 'single-picture', item: 'circle', caption: 'Comparing Fractions of a Whole' },
    prompt: 'Order these fractions from SMALLEST to LARGEST:',
    correctOrder: ['1/4', '1/2', '3/4', '1 whole'],
    explanation: 'One quarter (1/4) < half (1/2) < three quarters (3/4) < 1 whole.'
  },
  {
    id: 'ke-g3x-mat-04', grade: 'Grade 3', subject: 'Mathematical Activities', strand: 'Kenyan Money & Change',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    visualCue: { type: 'count-objects', item: 'coin', count: 4, caption: 'Calculate Kenyan Shilling Change' },
    prompt: 'Zuri bought a storybook for KES 65 and paid with a KES 100 note. Her change was KES ______.',
    correctAnswer: '35', acceptedAnswers: ['35', 'KES 35'],
    explanation: '100 − 65 = KES 35 change.'
  },
  {
    id: 'ke-g3x-mat-05', grade: 'Grade 3', subject: 'Mathematical Activities', strand: 'Division as Equal Sharing',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'A teacher shares 36 pencils equally among 6 pupils. How many pencils does each pupil receive?',
    options: ['6 pencils', '5 pencils', '7 pencils', '30 pencils'], correctIndex: 0,
    explanation: '36 ÷ 6 = 6 pencils per pupil because 6 × 6 = 36.'
  },

  // English Language Activities (Grade 3)
  {
    id: 'ke-g3x-eng-01', grade: 'Grade 3', subject: 'English Language Activities', strand: 'Sentence Construction',
    type: 'ordering', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Arrange the parts into a clear sentence using "because":',
    correctOrder: ['Zuri opened her umbrella', 'because', 'heavy rain started falling.'],
    explanation: '"Zuri opened her umbrella because heavy rain started falling."'
  },
  {
    id: 'ke-g3x-eng-02', grade: 'Grade 3', subject: 'English Language Activities', strand: 'Vocabulary & Spelling',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each adjective to its comparative (-er) form:',
    pairs: [
      { key: 'Fast', val: 'Faster' },
      { key: 'Bright', val: 'Brighter' },
      { key: 'Clean', val: 'Cleaner' }
    ],
    explanation: 'Add -er to short adjectives when comparing two objects.'
  },

  // Kiswahili Language Activities (Grade 3)
  {
    id: 'ke-g3x-kis-01', grade: 'Grade 3', subject: 'Kiswahili Language Activities', strand: 'Vinyume',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Oanisha kila neno na kinyume chake sahihi:',
    pairs: [
      { key: 'Kulia', val: 'Kushoto' },
      { key: 'Juu', val: 'Chini' },
      { key: 'Mrefu', val: 'Mfupi' }
    ],
    explanation: 'Kulia/kushoto, juu/chini, na mrefu/mfupi ni vinyume vya Kiswahili.'
  },
  {
    id: 'ke-g3x-kis-02', grade: 'Grade 3', subject: 'Kiswahili Language Activities', strand: 'Methali Nyepesi',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Kamilisha methali hii: "Umoja ni nguvu, utengano ni ______."',
    options: ['udhaifu', 'furaha', 'mchezo', 'safari'], correctIndex: 0,
    explanation: 'Methali "Umoja ni nguvu, utengano ni udhaifu" inatufundisha thamani ya kushirikiana.'
  },
  {
    id: 'ke-g3x-kis-03', grade: 'Grade 3', subject: 'Kiswahili Language Activities', strand: 'Kujenga Sentensi',
    type: 'ordering', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Panga maneno haya kuunda sentensi kamili ya Kiswahili:',
    correctOrder: ['Wanafunzi', 'wanasoma', 'vitabu', 'darasani.'],
    explanation: 'Mpangilio sahihi ni: "Wanafunzi wanasoma vitabu darasani."'
  },

  // Environmental Activities (Grade 3)
  {
    id: 'ke-g3x-env-01', grade: 'Grade 3', subject: 'Environmental Activities', strand: 'Water Conservation',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Select TWO smart ways to save clean water at home and school.',
    options: ['Turn off taps tightly after washing hands', 'Harvest rainwater from roofs into clean tanks', 'Leave hoses running overnight', 'Wash cars with drinking water daily'], correctIndices: [0, 1],
    explanation: 'Closing taps firmly and collecting rainwater conserve precious water.'
  },
  {
    id: 'ke-g3x-env-02', grade: 'Grade 3', subject: 'Environmental Activities', strand: 'Trees & Conservation',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Why is planting indigenous trees around a school compound helpful?',
    options: ['Trees give shade, hold soil together, and freshen the air', 'Trees stop rain from falling', 'Trees dry up all rivers', 'Trees make classrooms darker permanently'], correctIndex: 0,
    explanation: 'Tree roots prevent soil erosion while leaves provide cool shade and clean oxygen.'
  },
  {
    id: 'ke-g3x-env-03', grade: 'Grade 3', subject: 'Environmental Activities', strand: 'Road Safety',
    type: 'ordering', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Put these safe road-crossing steps in the right order:',
    correctOrder: ['Stop safely at the edge of the road', 'Look right, look left, and look right again', 'Listen carefully for approaching vehicles', 'Cross briskly only when the road is completely clear'],
    explanation: 'Always Stop, Look both ways, Listen, and Cross safely when clear.'
  },

  // Creative Activities (Grade 3)
  {
    id: 'ke-g3x-cre-01', grade: 'Grade 3', subject: 'Creative Activities', strand: 'Secondary Colours',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each pair of primary colours to the secondary colour they make when mixed:',
    pairs: [
      { key: 'Blue + Yellow', val: 'Green' },
      { key: 'Red + Yellow', val: 'Orange' },
      { key: 'Red + Blue', val: 'Purple' }
    ],
    explanation: 'Mixing two primary colours creates secondary colours: green, orange, and purple.'
  },
  {
    id: 'ke-g3x-cre-02', grade: 'Grade 3', subject: 'Creative Activities', strand: 'Pattern Weaving',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'In simple paper weaving, how do you pass a horizontal paper strip across vertical strips?',
    options: ['Alternating over one strip, then under the next strip', 'Only gluing on top without weaving', 'Crumpling the strips into a ball', 'Cutting all vertical strips off'], correctIndex: 0,
    explanation: 'Over-and-under interlacing locks paper strips together into a neat woven mat.'
  },
  {
    id: 'ke-g3x-cre-03', grade: 'Grade 3', subject: 'Creative Activities', strand: 'Musical Tempo',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In music, what does the word "tempo" describe?',
    options: ['How fast or slow the music is performed', 'The colour of the drum', 'How heavy the singer is', 'The height of the stage'], correctIndex: 0,
    explanation: 'Tempo refers to the speed of the beat in a song or dance.'
  },
  {
    id: 'ke-g3x-cre-04', grade: 'Grade 3', subject: 'Creative Activities', strand: 'Collage',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Dry leaves, paper cutouts, and safe natural seeds can be arranged creatively to make a collage picture.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Collage combines varied textured materials onto a flat surface to form artwork.'
  },
  {
    id: 'ke-g3x-cre-05', grade: 'Grade 3', subject: 'Creative Activities', strand: 'Secondary Colours',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Mixing red paint and yellow paint creates the secondary colour ______.',
    correctAnswer: 'orange', acceptedAnswers: ['orange'],
    explanation: 'Red + Yellow produces bright orange.'
  },

  // Religious Education (Grade 3)
  {
    id: 'ke-g3x-rel-01', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Forgiveness',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'When a classmate accidentally breaks your ruler and sincerely apologizes, what is the best response?',
    options: ['Forgive them calmly and solve the problem peacefully', 'Shout at them all day', 'Break their pencil in revenge', 'Refuse to speak to anyone in class'], correctIndex: 0,
    explanation: 'Forgiveness ends conflict and keeps friendships strong and peaceful.'
  },
  {
    id: 'ke-g3x-rel-02', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Community Care',
    type: 'multi-select', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Select TWO ways Grade 3 pupils show responsibility in their school community.',
    options: ['Keeping library books neat and returning them on time', 'Picking up litter and putting it in bins', 'Writing graffiti on classroom walls', 'Wasting tap water'], correctIndices: [0, 1],
    explanation: 'Caring for shared resources and keeping spaces clean shows community responsibility.'
  },
  {
    id: 'ke-g3x-rel-03', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Honesty & Respect',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Listening patiently while another classmate is speaking shows respect.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Attentive listening shows we value every person in our community.'
  },
  {
    id: 'ke-g3x-rel-04', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Responsibility',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Why should we care for trees and clean rivers in our neighbourhood?',
    options: ['Because nature sustains people, animals, and future generations', 'Because trees do not need water', 'Only during school exams', 'So we never have to recycle'], correctIndex: 0,
    explanation: 'Stewardship means protecting nature responsibly for everyone.'
  },
  {
    id: 'ke-g3x-rel-05', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Forgiveness',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Choosing to forgive instead of fighting brings ______ to our classroom.',
    correctAnswer: 'peace', acceptedAnswers: ['peace', 'harmony'],
    explanation: 'Forgiveness restores peace and harmony.'
  },

  // ===================== GRADE 4 (ALL 8 SUBJECTS) =====================
  // Mathematics (Grade 4)
  {
    id: 'ke-g4x-mat-01', grade: 'Grade 4', subject: 'Mathematics', strand: 'Place Value to 10,000',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'What is the total value of the digit 6 in the number 4,629?',
    options: ['600', '60', '6,000', '6'], correctIndex: 0,
    explanation: 'In 4,629, the digit 6 stands in the hundreds column, so its value is 600.'
  },
  {
    id: 'ke-g4x-mat-02', grade: 'Grade 4', subject: 'Mathematics', strand: 'Fractions',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Calculate the sum of like fractions: 2/9 + 5/9 = ______.',
    correctAnswer: '7/9', acceptedAnswers: ['7/9'],
    explanation: 'Keep the shared denominator 9 and add numerators: 2 + 5 = 7, giving 7/9.'
  },
  {
    id: 'ke-g4x-mat-03', grade: 'Grade 4', subject: 'Mathematics', strand: 'Perimeter & Measurement',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'A rectangular vegetable garden measures 9 m long and 4 m wide. What is its perimeter?',
    options: ['26 m', '36 m', '13 m', '22 m'], correctIndex: 0,
    explanation: 'Perimeter = 2 × (length + width) = 2 × (9 + 4) = 2 × 13 = 26 m.'
  },
  {
    id: 'ke-g4x-mat-04', grade: 'Grade 4', subject: 'Mathematics', strand: 'Mass Conversions',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each mass in kilograms to its equal mass in grams (1 kg = 1,000 g):',
    pairs: [
      { key: '2 kg', val: '2,000 g' },
      { key: '1/2 kg', val: '500 g' },
      { key: '3.5 kg', val: '3,500 g' }
    ],
    explanation: 'Multiply kilograms by 1,000 to convert into grams.'
  },
  {
    id: 'ke-g4x-mat-05', grade: 'Grade 4', subject: 'Mathematics', strand: 'Division with Remainders',
    type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: 'Amani packs 29 oranges into bags holding 4 oranges each. How many full bags can she fill and how many oranges remain?',
    options: ['7 full bags, remainder 1', '6 full bags, remainder 5', '8 full bags, remainder 0', '7 full bags, remainder 2'], correctIndex: 0,
    explanation: '7 × 4 = 28, and 29 − 28 = 1 orange left over.'
  },

  // English (Grade 4)
  {
    id: 'ke-g4x-eng-01', grade: 'Grade 4', subject: 'English', strand: 'Collective Nouns',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each collective noun to the right group:',
    pairs: [
      { key: 'A herd of', val: 'cattle' },
      { key: 'A swarm of', val: 'bees' },
      { key: 'A flock of', val: 'birds' }
    ],
    explanation: 'Standard collective nouns: a herd of cattle, a swarm of bees, and a flock of birds.'
  },
  {
    id: 'ke-g4x-eng-02', grade: 'Grade 4', subject: 'English', strand: 'Adverbs',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Choose the correct adverb to complete the sentence: "The choir sang ______ at the county festival."',
    options: ['sweetly', 'sweet', 'sweetness', 'sweets'], correctIndex: 0,
    explanation: '"Sweetly" is an adverb of manner describing how the choir sang.'
  },

  // Kiswahili (Grade 4)
  {
    id: 'ke-g4x-kis-01', grade: 'Grade 4', subject: 'Kiswahili', strand: 'Ngeli ya A-WA',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Chagua sentensi yenye upatanisho sahihi katika ngeli ya A-WA:',
    options: ['Mtoto mzuri anasoma kitabu.', 'Mtoto kizuri kinasoma kitabu.', 'Mtoto lizuri linasoma kitabu.', 'Mtoto mazuri yanasoma kitabu.'], correctIndex: 0,
    explanation: 'Katika ngeli ya A-WA (viumbe hai), kiambishi cha umoja ni a- / m-: "Mtoto mzuri anasoma".'
  },
  {
    id: 'ke-g4x-kis-02', grade: 'Grade 4', subject: 'Kiswahili', strand: 'Ngeli ya LI-YA',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Oanisha umoja na wingi katika ngeli ya LI-YA:',
    pairs: [
      { key: 'Embe', val: 'Maembe' },
      { key: 'Jino', val: 'Meno' },
      { key: 'Tunda', val: 'Matunda' }
    ],
    explanation: 'Embe -> maembe, jino -> meno, na tunda -> matunda ziko katika ngeli ya LI-YA.'
  },
  {
    id: 'ke-g4x-kis-03', grade: 'Grade 4', subject: 'Kiswahili', strand: 'Methali',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Jaza neno linalokosekana katika methali: "Haba na haba hujaza ______."',
    correctAnswer: 'kibaba', acceptedAnswers: ['kibaba'],
    explanation: 'Methali "Haba na haba hujaza kibaba" inafundisha thamani ya bidii na uvumilivu wa hatua ndogo ndogo.'
  },

  // Science & Technology (Grade 4)
  {
    id: 'ke-g4x-sci-01', grade: 'Grade 4', subject: 'Science & Technology', strand: 'Light & Materials',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each material to how light behaves when it hits it:',
    pairs: [
      { key: 'Clear glass window', val: 'Transparent (light passes clearly)' },
      { key: 'Frosted bathroom glass', val: 'Translucent (some light passes)' },
      { key: 'Wooden door', val: 'Opaque (blocks light and casts a shadow)' }
    ],
    explanation: 'Transparent objects let clear light through, translucent scatter light, and opaque objects block light.'
  },
  {
    id: 'ke-g4x-sci-02', grade: 'Grade 4', subject: 'Science & Technology', strand: 'Basic Coding',
    type: 'ordering', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Order these coding steps so a virtual rover waters a dry plant:',
    correctOrder: ['Start Rover', 'Move Forward to the Plant', 'Pour 1 Cup of Water', 'Stop Rover'],
    explanation: 'Algorithms must execute commands in exact logical sequence.'
  },

  // Agriculture & Nutrition (Grade 4)
  {
    id: 'ke-g4x-agr-01', grade: 'Grade 4', subject: 'Agriculture & Nutrition', strand: 'Balanced Diet',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each Kenyan food to its primary food group:',
    pairs: [
      { key: 'Ugali & rice', val: 'Energy-giving (Carbohydrates)' },
      { key: 'Beans & tilapia fish', val: 'Body-building (Proteins)' },
      { key: 'Sukuma wiki & mangoes', val: 'Protective (Vitamins & Minerals)' }
    ],
    explanation: 'Combining all three food groups builds a healthy balanced meal.'
  },
  {
    id: 'ke-g4x-agr-02', grade: 'Grade 4', subject: 'Agriculture & Nutrition', strand: 'Compost & Gardening',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Choose TWO suitable organic materials for making compost manure.',
    options: ['Kitchen vegetable peelings', 'Dry fallen tree leaves', 'Broken glass bottles', 'Plastic bottle caps'], correctIndices: [0, 1],
    explanation: 'Only biodegradable organic plant/food matter breaks down safely into compost manure.'
  },
  {
    id: 'ke-g4x-agr-03', grade: 'Grade 4', subject: 'Agriculture & Nutrition', strand: 'Kitchen Gardening',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Why are sack gardens helpful for families living in towns with small spaces?',
    options: ['They grow leafy vegetables vertically using very little land and water', 'They never need sunlight', 'They grow crops without soil', 'They only hold rocks'], correctIndex: 0,
    explanation: 'Vertical sack gardens let urban households grow nutritious vegetables in tiny courtyards.'
  },

  // Social Studies (Grade 4)
  {
    id: 'ke-g4x-soc-01', grade: 'Grade 4', subject: 'Social Studies', strand: 'Compass Directions',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'If you face North on a compass, which direction is directly to your RIGHT?',
    options: ['East', 'West', 'South', 'North-West'], correctIndex: 0,
    explanation: 'Clockwise around the compass: North -> East -> South -> West.'
  },
  {
    id: 'ke-g4x-soc-02', grade: 'Grade 4', subject: 'Social Studies', strand: 'Compass Directions',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each direction clue to its compass point:',
    pairs: [
      { key: 'Where the sun rises each morning', val: 'East' },
      { key: 'Where the sun sets each evening', val: 'West' },
      { key: 'Halfway between North and East', val: 'North-East (NE)' }
    ],
    explanation: 'The sun rises in the East, sets in the West, and NE lies between North and East.'
  },
  {
    id: 'ke-g4x-soc-03', grade: 'Grade 4', subject: 'Social Studies', strand: 'Citizenship & Rights',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Select TWO basic rights of every child in Kenya.',
    options: ['Right to free basic education', 'Right to healthcare and safety', 'Right to drive heavy trucks at age 9', 'Right to destroy public roads'], correctIndices: [0, 1],
    explanation: 'Every child has the right to education, health, nutrition, and protection.'
  },

  // Creative Arts (Grade 4)
  {
    id: 'ke-g4x-cre-01', grade: 'Grade 4', subject: 'Creative Arts', strand: 'Kenyan Musical Instruments',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each traditional Kenyan instrument to how it produces sound:',
    pairs: [
      { key: 'Nyatiti (Luo lyre)', val: 'Plucking stretched strings' },
      { key: 'Kayamba', val: 'Shaking seeds inside a reed raft' },
      { key: 'Isukuti drum', val: 'Beating a stretched skin membrane' }
    ],
    explanation: 'Nyatiti is a string instrument, kayamba is an idiophone shaker, and isukuti is a drum.'
  },
  {
    id: 'ke-g4x-cre-02', grade: 'Grade 4', subject: 'Creative Arts', strand: 'Clay Modelling',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In the coil method of pottery, how does an artist build the walls of a clay pot?',
    options: ['By rolling clay into long ropes (coils) and stacking/smoothing them upwards', 'By cutting metal plates', 'By folding dry newspaper', 'By painting plastic buckets'], correctIndex: 0,
    explanation: 'The coil technique stacks rolled ropes of moist clay and blends the joins smoothly.'
  },
  {
    id: 'ke-g4x-cre-03', grade: 'Grade 4', subject: 'Creative Arts', strand: 'Drawing & Shading',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Smudge shading with a pencil adds light and shadow to make drawn fruits look round and three-dimensional.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Tonal shading shows light and dark sides, giving drawings realistic depth.'
  },
  {
    id: 'ke-g4x-cre-04', grade: 'Grade 4', subject: 'Creative Arts', strand: 'Clay Modelling',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Kneading wet clay to remove trapped air bubbles before drying is called ______.',
    correctAnswer: 'wedging', acceptedAnswers: ['wedging', 'kneading'],
    explanation: 'Wedging removes air pockets so clay pots do not crack when drying or firing.'
  },

  // Religious Education (Grade 4)
  {
    id: 'ke-g4x-rel-01', grade: 'Grade 4', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Integrity',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Amani notices the shopkeeper accidentally gave back KES 50 too much change. What shows true integrity?',
    options: ['Politely returning the extra KES 50 immediately', 'Running away quickly with the extra money', 'Spending it on sweets', 'Pretending not to notice'], correctIndex: 0,
    explanation: 'Integrity means choosing honesty even when you could easily get away with being dishonest.'
  },
  {
    id: 'ke-g4x-rel-02', grade: 'Grade 4', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Peaceful Living',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Select TWO positive ways to resolve a disagreement between classmates.',
    options: ['Listening calmly to both sides', 'Finding a fair compromise with respect', 'Spreading unkind rumours', 'Shouting louder than everyone'], correctIndices: [0, 1],
    explanation: 'Peaceful dialogue and fairness resolve conflicts constructively.'
  },
  {
    id: 'ke-g4x-rel-03', grade: 'Grade 4', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Stewardship',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Turning off classroom lights when sunlight is bright helps conserve energy responsibly.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Good stewardship includes avoiding waste of water, food, and electricity.'
  },
  {
    id: 'ke-g4x-rel-04', grade: 'Grade 4', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Integrity',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Doing what is honest and right even when nobody is watching is called ______.',
    correctAnswer: 'integrity', acceptedAnswers: ['integrity', 'honesty'],
    explanation: 'Integrity is steady honesty in both public and private actions.'
  },

  // ===================== GRADE 5 (ALL 8 SUBJECTS) =====================
  // Mathematics (Grade 5)
  {
    id: 'ke-g5x-mat-01', grade: 'Grade 5', subject: 'Mathematics', strand: 'Factors, Multiples & LCM',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Two bells at Baraka\'s school ring every 6 minutes and every 8 minutes. If they ring together now, after how many minutes will they next ring together (LCM of 6 and 8)?',
    options: ['24 minutes', '14 minutes', '48 minutes', '12 minutes'], correctIndex: 0,
    explanation: 'Multiples of 6: 6, 12, 18, 24. Multiples of 8: 8, 16, 24. The Least Common Multiple is 24.'
  },
  {
    id: 'ke-g5x-mat-02', grade: 'Grade 5', subject: 'Mathematics', strand: 'Fractions & Decimals',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each fraction to its exact decimal value:',
    pairs: [
      { key: '1/2', val: '0.5' },
      { key: '1/4', val: '0.25' },
      { key: '3/4', val: '0.75' }
    ],
    explanation: '1/2 = 5/10 = 0.5; 1/4 = 25/100 = 0.25; 3/4 = 75/100 = 0.75.'
  },
  {
    id: 'ke-g5x-mat-03', grade: 'Grade 5', subject: 'Mathematics', strand: 'Area & Geometry',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'A rectangular classroom chart is 12 cm long and 7 cm wide. What is its area?',
    options: ['84 cm²', '38 cm²', '19 cm²', '74 cm²'], correctIndex: 0,
    explanation: 'Area of a rectangle = length × width = 12 × 7 = 84 cm².'
  },
  {
    id: 'ke-g5x-mat-04', grade: 'Grade 5', subject: 'Mathematics', strand: 'Angles',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each angle type to its size:',
    pairs: [
      { key: 'Acute angle', val: 'Less than 90°' },
      { key: 'Right angle', val: 'Exactly 90°' },
      { key: 'Obtuse angle', val: 'Between 90° and 180°' }
    ],
    explanation: 'Acute < 90°, Right = 90°, Obtuse > 90° and < 180°.'
  },
  {
    id: 'ke-g5x-mat-05', grade: 'Grade 5', subject: 'Mathematics', strand: '24-Hour Time',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'A bus leaves Nairobi at 08:30 and arrives in Nakuru at 11:15. Write 2:30 p.m. in 24-hour clock format (e.g. 14:30): ______.',
    correctAnswer: '14:30', acceptedAnswers: ['14:30', '1430', '14:30 hrs'],
    explanation: 'Add 12 hours to afternoon p.m. times: 2 + 12 = 14, so 2:30 p.m. = 14:30.'
  },

  // English (Grade 5)
  {
    id: 'ke-g5x-eng-01', grade: 'Grade 5', subject: 'English', strand: 'Irregular Past Tenses',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each base verb to its correct irregular past tense form:',
    pairs: [
      { key: 'Write', val: 'Wrote' },
      { key: 'Speak', val: 'Spoke' },
      { key: 'Drive', val: 'Drove' }
    ],
    explanation: 'Irregular verbs change spelling in past tense: write->wrote, speak->spoke, drive->drove.'
  },
  {
    id: 'ke-g5x-eng-02', grade: 'Grade 5', subject: 'English', strand: 'Context Clues',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Read the sentence: "After walking ten kilometres in the scorching midday sun, the hikers were parched and rushed to drink cool water." What does "parched" mean here?',
    options: ['Extremely thirsty', 'Very sleepy', 'Freezing cold', 'Loudly laughing'], correctIndex: 0,
    explanation: 'The clues "scorching midday sun" and "rushed to drink cool water" reveal that "parched" means very thirsty.'
  },
  {
    id: 'ke-g5x-eng-03', grade: 'Grade 5', subject: 'English', strand: 'Punctuation & Speech',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which sentence punctuates direct speech correctly?',
    options: ['"Let us plant ten seedlings today," said Baraka.', 'Let us plant ten seedlings today, said Baraka.', '"Let us plant ten seedlings today, said Baraka."', '"Let us plant ten seedlings today" said Baraka'], correctIndex: 0,
    explanation: 'Spoken words go inside quotation marks, with a comma inside the closing marks before "said Baraka."'
  },

  // Kiswahili (Grade 5)
  {
    id: 'ke-g5x-kis-01', grade: 'Grade 5', subject: 'Kiswahili', strand: 'Nyakati za Vitenzi',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Oanisha kila kitenzi na wakati wake:',
    pairs: [
      { key: 'Alisoma', val: 'Wakati uliopita (-li-)' },
      { key: 'Anasoma', val: 'Wakati uliopo (-na-)' },
      { key: 'Atasoma', val: 'Wakati ujao (-ta-)' }
    ],
    explanation: '-li- ni uliopita, -na- ni uliopo, na -ta- ni ujao.'
  },
  {
    id: 'ke-g5x-kis-02', grade: 'Grade 5', subject: 'Kiswahili', strand: 'Ngeli ya KI-VI',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Badilisha katika wingi: "Kisu kikali kimeanguka" -> "______ vikali vimeanguka."',
    correctAnswer: 'Visu', acceptedAnswers: ['Visu', 'visu'],
    explanation: 'Katika ngeli ya KI-VI, wingi wa "kisu" ni "visu".'
  },
  {
    id: 'ke-g5x-kis-03', grade: 'Grade 5', subject: 'Kiswahili', strand: 'Methali',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Methali "Mtaka cha mvunguni sharti ainame" ina maana gani?',
    options: ['Mafanikio yanahitaji bidii na kujituma', 'Lala muda mrefu ili ufanikiwe', 'Usishirikiane na wengine', 'Acha kazi mapema'], correctIndex: 0,
    explanation: 'Methali hii inahimiza bidii na uvumilivu ili kufikia malengo.'
  },

  // Science & Technology (Grade 5)
  {
    id: 'ke-g5x-sci-01', grade: 'Grade 5', subject: 'Science & Technology', strand: 'The Water Cycle',
    type: 'ordering', difficulty: 'Standard', maxMarks: 4,
    prompt: 'Arrange the four stages of the Water Cycle in order starting with sunlight heating water:',
    correctOrder: ['Evaporation', 'Condensation', 'Precipitation', 'Collection'],
    explanation: 'Water evaporates into vapour, condenses into clouds, falls as precipitation, and collects in rivers/lakes.'
  },
  {
    id: 'ke-g5x-sci-02', grade: 'Grade 5', subject: 'Science & Technology', strand: 'Photosynthesis',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Select THREE essential ingredients green plants need for photosynthesis.',
    options: ['Sunlight', 'Water', 'Carbon dioxide', 'Plastic'], correctIndices: [0, 1, 2],
    explanation: 'Chlorophyll in green leaves uses sunlight, water, and carbon dioxide to manufacture plant food.'
  },
  {
    id: 'ke-g5x-sci-03', grade: 'Grade 5', subject: 'Science & Technology', strand: 'Heat Energy',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Why are metal sufurias fitted with wooden or hard-plastic handles?',
    options: ['Wood and plastic are heat insulators that protect our hands from burns', 'Wood melts easily on fire', 'Plastic conducts heat faster than aluminium', 'Metal handles do not exist'], correctIndex: 0,
    explanation: 'Metals conduct heat quickly to cook food, while insulating handles keep hands safe.'
  },

  // Agriculture & Nutrition (Grade 5)
  {
    id: 'ke-g5x-agr-01', grade: 'Grade 5', subject: 'Agriculture & Nutrition', strand: 'Soil Erosion & Mulching',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Select TWO benefits of spreading dry grass mulch around vegetable plants.',
    options: ['Keeps soil moist by reducing evaporation', 'Reduces splash soil erosion and slows weeds', 'Dries out the roots quickly', 'Attracts plastic waste'], correctIndices: [0, 1],
    explanation: 'Organic mulch protects topsoil from heavy raindrops, conserves moisture, and suppresses weeds.'
  },
  {
    id: 'ke-g5x-agr-02', grade: 'Grade 5', subject: 'Agriculture & Nutrition', strand: 'Food Preservation',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'How does sun-drying help preserve indigenous Kenyan vegetables like managu and kunde?',
    options: ['It removes moisture so decay-causing germs cannot multiply easily', 'It adds extra water to the leaves', 'It freezes the vegetables solid', 'It turns leaves into plastic'], correctIndex: 0,
    explanation: 'Microorganisms need moisture to spoil food; sun-drying removes water so dried foods last much longer.'
  },
  {
    id: 'ke-g5x-agr-03', grade: 'Grade 5', subject: 'Agriculture & Nutrition', strand: 'Water Conservation',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which irrigation method saves the most water by delivering drops directly to each plant\'s roots?',
    options: ['Drip irrigation', 'Flooding the whole road', 'Spraying the roof', 'Leaving sprinklers on during storms'], correctIndex: 0,
    explanation: 'Drip irrigation minimizes evaporation and runoff by watering right at the root zone.'
  },
  {
    id: 'ke-g5x-agr-04', grade: 'Grade 5', subject: 'Agriculture & Nutrition', strand: 'Food Preservation',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Salting and drying fish from Lake Victoria helps preserve it safely without refrigeration.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Salt draws out moisture and slows down bacterial spoilage.'
  },

  // Social Studies (Grade 5)
  {
    id: 'ke-g5x-soc-01', grade: 'Grade 5', subject: 'Social Studies', strand: 'Weather Instruments',
    type: 'matching', difficulty: 'Standard', maxMarks: 4,
    prompt: 'Match each weather instrument to what it measures:',
    pairs: [
      { key: 'Rain gauge', val: 'Amount of rainfall (mm)' },
      { key: 'Thermometer', val: 'Air temperature (°C)' },
      { key: 'Wind vane', val: 'Wind direction' },
      { key: 'Anemometer', val: 'Wind speed' }
    ],
    explanation: 'Weather stations use all four standard instruments to track daily weather.'
  },
  {
    id: 'ke-g5x-soc-02', grade: 'Grade 5', subject: 'Social Studies', strand: 'Physical Features of Kenya',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which is the highest mountain in Kenya?',
    options: ['Mount Kenya', 'Mount Elgon', 'Mount Longonot', 'Chyulu Hills'], correctIndex: 0,
    explanation: 'Mount Kenya (5,199 m at Batian peak) is Kenya\'s highest mountain and Africa\'s second highest.'
  },
  {
    id: 'ke-g5x-soc-03', grade: 'Grade 5', subject: 'Social Studies', strand: 'Physical Features of Kenya',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which freshwater lake in Western Kenya is the largest lake in Africa?',
    options: ['Lake Victoria', 'Lake Magadi', 'Lake Bogoria', 'Lake Elementaita'], correctIndex: 0,
    explanation: 'Lake Victoria is Africa\'s largest lake and supports major fishing and transport.'
  },
  {
    id: 'ke-g5x-soc-04', grade: 'Grade 5', subject: 'Social Studies', strand: 'Communities of Kenya',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Select the THREE major language groups of Kenya.',
    options: ['Bantu', 'Nilotes', 'Cushites', 'Vikings'], correctIndices: [0, 1, 2],
    explanation: 'Kenya\'s indigenous communities belong mainly to the Bantu, Nilotic, and Cushitic language groups.'
  },

  // Creative Arts (Grade 5)
  {
    id: 'ke-g5x-cre-01', grade: 'Grade 5', subject: 'Creative Arts', strand: 'Mosaic & Collage',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'What is the main difference between a seed mosaic and a mixed-media collage?',
    options: ['Mosaic uses small uniform pieces placed closely side-by-side; collage overlaps varied materials', 'Mosaic uses only watercolours', 'Collage cannot use paper', 'Mosaic has no adhesive'], correctIndex: 0,
    explanation: 'Mosaic fits tiny pieces (seeds, tiles, tesserae) tightly side-by-side with narrow spaces (interstices).'
  },
  {
    id: 'ke-g5x-cre-02', grade: 'Grade 5', subject: 'Creative Arts', strand: 'Instrument Families',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each Kenyan musical instrument family to how it is played:',
    pairs: [
      { key: 'Wind instrument (Chivoti flute)', val: 'Blowing air across an opening' },
      { key: 'String instrument (Nyatiti)', val: 'Plucking stretched strings' },
      { key: 'Percussion (Isukuti drum)', val: 'Striking or shaking' }
    ],
    explanation: 'Wind instruments vibrate air columns, strings vibrate taut cords, and percussion is struck or shaken.'
  },
  {
    id: 'ke-g5x-cre-03', grade: 'Grade 5', subject: 'Creative Arts', strand: 'Design Principles',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Using contrasting light and dark colours makes the main subject of a mosaic stand out clearly.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Visual contrast creates crisp definition between foreground shapes and background.'
  },
  {
    id: 'ke-g5x-cre-04', grade: 'Grade 5', subject: 'Creative Arts', strand: 'Mosaic',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'The tiny uniform gaps left between pieces in a mosaic artwork are called ______.',
    correctAnswer: 'interstices', acceptedAnswers: ['interstices', 'spaces', 'gaps'],
    explanation: 'Narrow, even interstices highlight the mosaic texture cleanly.'
  },
  {
    id: 'ke-g5x-cre-05', grade: 'Grade 5', subject: 'Creative Arts', strand: 'Rhythm & Melody',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In music, what is the "melody" of a song?',
    options: ['The tune made by a sequence of musical pitches you sing', 'Only the loudness of clapping', 'The size of the choir uniforms', 'The time of day'], correctIndex: 0,
    explanation: 'Melody is the memorable tune created by high and low musical notes in sequence.'
  },

  // Religious Education (Grade 5)
  {
    id: 'ke-g5x-rel-01', grade: 'Grade 5', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Leadership',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Choose TWO qualities of a fair and responsible school prefect or class leader.',
    options: ['Treating every classmate fairly and honestly', 'Setting a good example in punctuality and service', 'Taking bribes to ignore rules', 'Bullying younger pupils'], correctIndices: [0, 1],
    explanation: 'Good leadership is built on fairness, humility, honesty, and service.'
  },
  {
    id: 'ke-g5x-rel-02', grade: 'Grade 5', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Environmental Care',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which activity best shows responsible stewardship of the environment at school?',
    options: ['Joining the tree-planting club and protecting school water taps', 'Burning plastic wrappers behind class', 'Picking flowers from the garden for fun', 'Leaving rubbish on the playing field'], correctIndex: 0,
    explanation: 'Planting trees and protecting clean water directly care for our shared environment.'
  },
  {
    id: 'ke-g5x-rel-03', grade: 'Grade 5', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Honesty & Ethics',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Admitting a mistake honestly and working to fix it shows courage and maturity.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Accountability and honesty earn respect and help us grow.'
  },
  {
    id: 'ke-g5x-rel-04', grade: 'Grade 5', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Community Service',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'How can Grade 5 learners serve neighbours in their local community safely?',
    options: ['Participating in a supervised school clean-up or sharing storybooks', 'Walking alone on busy highways at night', 'Ignoring people who need directions', 'Wasting food at home'], correctIndex: 0,
    explanation: 'Supervised community service teaches compassion and active citizenship.'
  },
  {
    id: 'ke-g5x-rel-05', grade: 'Grade 5', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Leadership',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'A humble leader listens carefully and leads by good ______.',
    correctAnswer: 'example', acceptedAnswers: ['example'],
    explanation: 'Leading by positive example inspires others to do the right thing.'
  },

  // ===================== AUDIT-ENRICHED SPARSE POOLS (CREATIVE & RELIGIOUS ED G1–G5) =====================
  {
    id: 'ke-g1x-cre-05', grade: 'Grade 1', subject: 'Creative Activities', strand: 'Colours & Shapes',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'flower', caption: 'Look at the bright colours!' },
    prompt: 'If Mia wants to paint a bright yellow sun and a green leaf, which safe art tool should she use with water paints?',
    options: ['A clean paintbrush', 'A sharp kitchen knife', 'A muddy stone', 'A hot iron'], correctIndex: 0,
    explanation: 'A clean paintbrush helps Grade 1 learners apply water paints safely and neatly.'
  },
  {
    id: 'ke-g1x-rel-05', grade: 'Grade 1', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Respect & Gratitude',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'house', caption: 'Helping at home' },
    prompt: 'Which action shows respect and kindness when your grandmother visits your home?',
    options: ['Greeting her politely and offering her a seat', 'Running away without greeting her', 'Shouting loudly while she speaks', 'Hiding her walking stick'], correctIndex: 0,
    explanation: 'Greeting elders respectfully and welcoming them shows love and good character.'
  },
  {
    id: 'ke-g2x-cre-05', grade: 'Grade 2', subject: 'Creative Activities', strand: 'Kenyan Singing Games',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'star', caption: 'Rhythm & Movement' },
    prompt: 'Why do learners stretch gently and check for open space before starting a jumping singing game?',
    options: ['To keep everyone safe and avoid bumping into classmates', 'To make the song end faster', 'To stay completely still', 'To drop books on the floor'], correctIndex: 0,
    explanation: 'Checking for safe space and warming up protects learners during active creative movement.'
  },
  {
    id: 'ke-g2x-rel-05', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Honesty & Trust',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'book', caption: 'Honest Choices' },
    prompt: 'Kobe accidentally tore a page in a borrowed classroom storybook. What is the honest thing to do?',
    options: ['Tell the teacher truthfully and ask how to repair it neatly', 'Hide the torn book behind a shelf', 'Blame another pupil in class', 'Throw the book in the bin'], correctIndex: 0,
    explanation: 'Speaking truthfully and taking responsibility builds trust with teachers and classmates.'
  },
  {
    id: 'ke-g3x-cre-05', grade: 'Grade 3', subject: 'Creative Activities', strand: 'Weaving & Pattern Craft',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'square', caption: 'Over-Under Weaving Pattern' },
    prompt: 'When weaving a paper mat in Grade 3 Creative Activities, what happens if you pull strips through in an alternating "over, under, over, under" pattern?',
    options: ['The strips lock firmly together to form a strong woven mat', 'All the strips fall apart immediately', 'The paper turns into liquid', 'No pattern can be seen'], correctIndex: 0,
    explanation: 'Alternating over-and-under strips creates friction that holds woven mats and Kenyan kiondo baskets tightly together.'
  },
  {
    id: 'ke-g3x-rel-05', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Forgiveness & Harmony',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    visualCue: { type: 'single-picture', item: 'sun', caption: 'Peaceful Classrooms' },
    prompt: 'Two classmates disagree over whose turn it is to lead a group reading activity. What is the most peaceful solution?',
    options: ['Take turns fairly or agree on a shared role for each learner', 'Shout until the other person cries', 'Refuse to participate in class forever', 'Tear up the reading sheet'], correctIndex: 0,
    explanation: 'Taking turns fairly and listening calmly resolves conflicts peacefully.'
  },
  {
    id: 'ke-g4x-cre-05', grade: 'Grade 4', subject: 'Creative Arts', strand: 'Tonal Value & Clay Modelling',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Why should an artist score (scratch) and moisten clay edges with slip before joining two clay coils together?',
    options: ['So the coils bond firmly and do not crack apart as the pot dries', 'To make the clay melt into water', 'To change the clay colour to bright blue', 'To make the pot heavier than stone'], correctIndex: 0,
    explanation: 'Scoring and adding liquid clay slip interlocks the clay surfaces so joints stay strong during drying.'
  },
  {
    id: 'ke-g4x-cre-06', grade: 'Grade 4', subject: 'Creative Arts', strand: 'Kenyan Traditional Music',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each traditional Kenyan instrument to how it produces sound:',
    pairs: [
      { key: 'Nyatiti (Luo lyre)', val: 'Plucking stretched strings' },
      { key: 'Kayamba (coastal shaker)', val: 'Shaking seeds inside a reed raft' },
      { key: 'Isukuti (Luhya drum)', val: 'Striking a stretched skin membrane' }
    ],
    explanation: 'Kenyan instruments belong to string (chordophone), percussion shaker (idiophone), and drum (membranophone) families.'
  },
  {
    id: 'ke-g4x-rel-05', grade: 'Grade 4', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Integrity & Citizenship',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'A Grade 4 learner finds KES 100 lying on the classroom floor when nobody else is in the room. Which choice demonstrates true integrity?',
    options: ['Handing the money to the class teacher so it can be returned to its owner', 'Keeping it silently because nobody saw', 'Spending it at the canteen immediately', 'Leaving it under a desk'], correctIndex: 0,
    explanation: 'Integrity means choosing honesty and fairness even when nobody is watching.'
  },
  {
    id: 'ke-g5x-cre-05', grade: 'Grade 5', subject: 'Creative Arts', strand: 'Mosaic & Collage Design',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Why does a Grade 5 artist sketch clear outlines and choose contrasting seed colours (such as dark beans beside golden maize) before gluing a mosaic?',
    options: ['Strong colour contrast makes the subject shape clear and visually balanced from a distance', 'Gluing seeds randomly without a sketch creates sharper edges', 'Using only one identical colour highlights every outline clearly', 'Sketches stop glue from drying'], correctIndex: 0,
    explanation: 'Planning outlines and contrasting hues creates clear figure-ground separation and harmony in mosaic art.'
  },
  {
    id: 'ke-g5x-cre-06', grade: 'Grade 5', subject: 'Creative Arts', strand: 'Choral Performance',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'During a Kenyan school music festival, the choir conductor lowers both hands gently to signal "piano" (soft dynamics). How should the singers respond?',
    options: ['Sing softly and smoothly while keeping the exact same steady tempo', 'Stop singing completely', 'Shout louder and clap faster', 'Speed up to double tempo'], correctIndex: 0,
    explanation: 'Dynamics control volume (soft vs loud) independently of tempo (speed).'
  },
  {
    id: 'ke-g5x-rel-06', grade: 'Grade 5', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Stewardship & Service',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'How does conserving water and planting indigenous trees on a school compound reflect responsible stewardship?',
    options: ['It protects soil, water sources, and shared creation for current and future generations', 'It prevents rainwater from soaking into the ground', 'It removes shade from the playground', 'It wastes school resources'], correctIndex: 0,
    explanation: 'Responsible stewardship cares faithfully for natural resources and benefits the whole community.'
  }
];

// =============================================================================
// 2. VARIED PARAMETRIC PROCEDURAL GENERATORS (GRADES 1–5)
// Prevents repetition across sessions with mathematically verified fresh items!
// =============================================================================
const PRIMARY_EXPANDED_GENERATORS = [
  // Grade 1: Illustrated Fruit-Basket Addition & Subtraction Story Generator
  {
    id: 'gen-g1-story-add-sub',
    grade: 'Grade 1',
    subject: 'Mathematical Activities',
    strand: 'Simple Addition & Subtraction Within 15',
    generate(rng = Math.random) {
      const name = pick(KE_NAMES, rng);
      const fruit = pick(KE_FRUITS, rng);
      const isAdd = rng() > 0.45;
      if (isAdd) {
        const a = randInt(2, 8, rng);
        const b = randInt(1, 6, rng);
        const ans = a + b;
        const opts = uniqueNumericChoices(ans, [-2, -1, 1, 2], 1);
        return {
          id: `g1-add-${a}-${b}-${fruit.slice(0, 3)}`,
          templateId: 'gen-g1-story-add-sub',
          grade: 'Grade 1',
          subject: 'Mathematical Activities',
          strand: 'Simple Addition Within 15',
          type: 'multiple-choice',
          difficulty: 'Foundation',
          maxMarks: 2,
          prompt: `${name} picked ${a} ${fruit} in the morning and ${b} more ${fruit} after lunch. How many ${fruit} does ${name} have altogether?`,
          options: opts,
          correctIndex: 0,
          correctAnswer: String(ans),
          explanation: `Count on ${b} steps from ${a}: ${a} + ${b} = ${ans} ${fruit}!`
        };
      }
      const total = randInt(6, 12, rng);
      const given = randInt(1, total - 2, rng);
      const left = total - given;
      const opts = uniqueNumericChoices(left, [-2, -1, 1, 2], 0);
      return {
        id: `g1-sub-${total}-${given}-${fruit.slice(0, 3)}`,
        templateId: 'gen-g1-story-add-sub',
        grade: 'Grade 1',
        subject: 'Mathematical Activities',
        strand: 'Simple Subtraction Within 15',
        type: 'multiple-choice',
        difficulty: 'Foundation',
        maxMarks: 2,
        prompt: `${name} had ${total} ${fruit} in a basket and shared ${given} ${fruit} with friends. How many ${fruit} are left?`,
        options: opts,
        correctIndex: 0,
        correctAnswer: String(left),
        explanation: `Start at ${total} and count back ${given}: ${total} − ${given} = ${left} ${fruit} left.`
      };
    }
  },
  // Grade 1: Missing Number Sequence (1–20)
  {
    id: 'gen-g1-sequence',
    grade: 'Grade 1',
    subject: 'Mathematical Activities',
    strand: 'Counting & Numbers 1–20',
    generate(rng = Math.random) {
      const start = randInt(2, 15, rng);
      const ans = start + 2;
      const opts = uniqueNumericChoices(ans, [-1, 1, 2, -2], 1);
      return {
        id: `g1-seq-${start}`,
        templateId: 'gen-g1-sequence',
        grade: 'Grade 1',
        subject: 'Mathematical Activities',
        strand: 'Counting & Numbers 1–20',
        type: 'multiple-choice',
        difficulty: 'Foundation',
        maxMarks: 2,
        prompt: `Help Mia fill the missing stepping stone: ${start}, ${start + 1}, ______, ${start + 3}, ${start + 4}.`,
        options: opts,
        correctIndex: 0,
        correctAnswer: String(ans),
        explanation: `Counting forward by 1: ${start}, ${start + 1}, ${ans}, ${start + 3}, ${start + 4}.`
      };
    }
  },
  // Grade 2: Skip Counting & Kenyan Coin Shopping Generator
  {
    id: 'gen-g2-skip-and-coins',
    grade: 'Grade 2',
    subject: 'Mathematical Activities',
    strand: 'Number Patterns & Kenyan Coins',
    generate(rng = Math.random) {
      if (rng() > 0.5) {
        const step = pick([2, 5, 10], rng);
        const start = step * randInt(1, 5, rng);
        const ans = start + 3 * step;
        const opts = uniqueNumericChoices(ans, [-step, step, 2, -2], 1);
        return {
          id: `g2-skip-${step}-${start}`,
          templateId: 'gen-g2-skip-and-coins',
          grade: 'Grade 2',
          subject: 'Mathematical Activities',
          strand: 'Number Patterns & Skip Counting',
          type: 'multiple-choice',
          difficulty: 'Foundation',
          maxMarks: 2,
          prompt: `Kobe is skip-counting by ${step}s: ${start}, ${start + step}, ${start + 2 * step}, ______, ${start + 4 * step}. What is the missing number?`,
          options: opts,
          correctIndex: 0,
          correctAnswer: String(ans),
          explanation: `Add ${step} to ${start + 2 * step}: ${start + 2 * step} + ${step} = ${ans}.`
        };
      }
      const name = pick(KE_NAMES, rng);
      const tens = randInt(1, 4, rng);
      const fives = randInt(1, 3, rng);
      const total = tens * 10 + fives * 5;
      const opts = uniqueNumericChoices(total, [-5, 5, 10, -10], 5).map(v => `KES ${v}`);
      return {
        id: `g2-coins-${tens}x10-${fives}x5`,
        templateId: 'gen-g2-skip-and-coins',
        grade: 'Grade 2',
        subject: 'Mathematical Activities',
        strand: 'Kenyan Coins & Money',
        type: 'multiple-choice',
        difficulty: 'Standard',
        maxMarks: 2,
        prompt: `${name} has ${tens} coin(s) of KES 10 and ${fives} coin(s) of KES 5. How much money does ${name} have altogether?`,
        options: opts,
        correctIndex: 0,
        correctAnswer: `KES ${total}`,
        explanation: `${tens} × 10 = ${tens * 10}, plus ${fives} × 5 = ${fives * 5}. Total = KES ${total}.`
      };
    }
  },
  // Grade 2: 2-Digit Story Addition & Subtraction Within 100
  {
    id: 'gen-g2-twodigit-story',
    grade: 'Grade 2',
    subject: 'Mathematical Activities',
    strand: 'Addition & Subtraction Within 100',
    generate(rng = Math.random) {
      const name = pick(KE_NAMES, rng);
      const item = pick(KE_ITEMS, rng);
      const a = randInt(14, 52, rng);
      const b = randInt(11, 38, rng);
      const ans = a + b;
      const opts = uniqueNumericChoices(ans, [-10, 10, -1, 2], 1);
      return {
        id: `g2-add2d-${a}-${b}`,
        templateId: 'gen-g2-twodigit-story',
        grade: 'Grade 2',
        subject: 'Mathematical Activities',
        strand: 'Addition & Subtraction Within 100',
        type: 'multiple-choice',
        difficulty: 'Standard',
        maxMarks: 2,
        prompt: `Class 2A had ${a} ${item} and the teacher brought ${b} more ${item}. How many ${item} does Class 2A have now?`,
        options: opts,
        correctIndex: 0,
        correctAnswer: String(ans),
        explanation: `Add ones and tens: ${a} + ${b} = ${ans} ${item}.`
      };
    }
  },
  // Grade 3: Equal-Groups Multiplication & Equal-Sharing Division Generator
  {
    id: 'gen-g3-mult-div-groups',
    grade: 'Grade 3',
    subject: 'Mathematical Activities',
    strand: 'Multiplication & Equal Sharing',
    generate(rng = Math.random) {
      const name = pick(KE_NAMES, rng);
      const fruit = pick(KE_FRUITS, rng);
      const groups = randInt(3, 9, rng);
      const perGroup = randInt(2, 8, rng);
      const product = groups * perGroup;
      if (rng() > 0.45) {
        const opts = uniqueNumericChoices(product, [-perGroup, perGroup, -1, 2], 1);
        return {
          id: `g3-mul-${groups}x${perGroup}`,
          templateId: 'gen-g3-mult-div-groups',
          grade: 'Grade 3',
          subject: 'Mathematical Activities',
          strand: 'Multiplication as Equal Groups',
          type: 'multiple-choice',
          difficulty: 'Standard',
          maxMarks: 2,
          prompt: `${name} packed ${groups} baskets with ${perGroup} ${fruit} in each basket. How many ${fruit} did ${name} pack altogether?`,
          options: opts,
          correctIndex: 0,
          correctAnswer: String(product),
          explanation: `${groups} equal groups of ${perGroup} = ${groups} × ${perGroup} = ${product} ${fruit}.`
        };
      }
      const opts = uniqueNumericChoices(perGroup, [-1, 1, 2, -2], 1);
      return {
        id: `g3-div-${product}d${groups}`,
        templateId: 'gen-g3-mult-div-groups',
        grade: 'Grade 3',
        subject: 'Mathematical Activities',
        strand: 'Division as Equal Sharing',
        type: 'multiple-choice',
        difficulty: 'Standard',
        maxMarks: 2,
        prompt: `${name} shared ${product} ${fruit} equally among ${groups} friends. How many ${fruit} did each friend receive?`,
        options: opts,
        correctIndex: 0,
        correctAnswer: String(perGroup),
        explanation: `${product} ÷ ${groups} = ${perGroup} ${fruit} each, because ${groups} × ${perGroup} = ${product}.`
      };
    }
  },
  // Grade 4: Rectangle Perimeter & Like-Fraction Addition Generator
  {
    id: 'gen-g4-perim-frac',
    grade: 'Grade 4',
    subject: 'Mathematics',
    strand: 'Perimeter & Fractions',
    generate(rng = Math.random) {
      if (rng() > 0.5) {
        const l = randInt(6, 18, rng);
        const w = randInt(3, l - 1, rng);
        const perim = 2 * (l + w);
        const opts = uniqueNumericChoices(perim, [-(l + w), l * w - perim, 2, -2], 4).map(v => `${v} cm`);
        return {
          id: `g4-perim-${l}x${w}`,
          templateId: 'gen-g4-perim-frac',
          grade: 'Grade 4',
          subject: 'Mathematics',
          strand: 'Perimeter of Rectangles',
          type: 'multiple-choice',
          difficulty: 'Standard',
          maxMarks: 2,
          prompt: `A rectangular school signboard measures ${l} cm long and ${w} cm wide. Calculate its perimeter.`,
          options: opts,
          correctIndex: 0,
          correctAnswer: `${perim} cm`,
          explanation: `Perimeter = 2 × (length + width) = 2 × (${l} + ${w}) = 2 × ${l + w} = ${perim} cm.`
        };
      }
      const denom = pick([5, 6, 7, 8, 9, 10], rng);
      const a = randInt(1, Math.floor(denom / 2), rng);
      const b = randInt(1, denom - a - 1, rng);
      const sum = a + b;
      const ans = `${sum}/${denom}`;
      const distractors = [`${sum}/${denom * 2}`, `${Math.max(1, sum - 1)}/${denom}`, `${Math.min(denom, sum + 1)}/${denom}`];
      const opts = [ans, ...distractors.filter(d => d !== ans)];
      while (opts.length < 4) opts.push(`${a}/${denom}`);
      return {
        id: `g4-frac-${a}-${b}-d${denom}`,
        templateId: 'gen-g4-perim-frac',
        grade: 'Grade 4',
        subject: 'Mathematics',
        strand: 'Adding Like Fractions',
        type: 'multiple-choice',
        difficulty: 'Standard',
        maxMarks: 2,
        prompt: `What is ${a}/${denom} + ${b}/${denom}?`,
        options: opts.slice(0, 4),
        correctIndex: 0,
        correctAnswer: ans,
        explanation: `Keep the common denominator ${denom} and add the numerators: (${a} + ${b})/${denom} = ${ans}.`
      };
    }
  },
  // Grade 5: Rectangle Area & Decimal Money Budget Generator
  {
    id: 'gen-g5-area-budget',
    grade: 'Grade 5',
    subject: 'Mathematics',
    strand: 'Area & Money Budgets',
    generate(rng = Math.random) {
      if (rng() > 0.5) {
        const l = randInt(8, 22, rng);
        const w = randInt(4, 14, rng);
        const area = l * w;
        const opts = uniqueNumericChoices(area, [2 * (l + w) - area, w, -w, 10], 4).map(v => `${v} m²`);
        return {
          id: `g5-area-${l}x${w}`,
          templateId: 'gen-g5-area-budget',
          grade: 'Grade 5',
          subject: 'Mathematics',
          strand: 'Area of Rectangles',
          type: 'multiple-choice',
          difficulty: 'Standard',
          maxMarks: 2,
          prompt: `A rectangular demonstration farm plot in Meru is ${l} m long and ${w} m wide. Calculate the area of the plot.`,
          options: opts,
          correctIndex: 0,
          correctAnswer: `${area} m²`,
          explanation: `Area = length × width = ${l} × ${w} = ${area} m².`
        };
      }
      const name = pick(KE_NAMES, rng);
      const p1 = randInt(45, 160, rng) + 0.5;
      const p2 = randInt(30, 120, rng) + 0.25;
      const total = Number((p1 + p2).toFixed(2));
      const budget = 500;
      const change = Number((budget - total).toFixed(2));
      const opts = [
        `KES ${change.toFixed(2)}`,
        `KES ${(change + 10).toFixed(2)}`,
        `KES ${Math.max(1, change - 10).toFixed(2)}`,
        `KES ${total.toFixed(2)}`
      ];
      return {
        id: `g5-budget-${Math.round(p1 * 10)}-${Math.round(p2 * 10)}`,
        templateId: 'gen-g5-area-budget',
        grade: 'Grade 5',
        subject: 'Mathematics',
        strand: 'Money Budgets & Decimals',
        type: 'multiple-choice',
        difficulty: 'Challenge',
        maxMarks: 2,
        prompt: `${name} paid with a KES 500 note after buying a geometry set for KES ${p1.toFixed(2)} and an exercise book for KES ${p2.toFixed(2)}. How much change did ${name} receive?`,
        options: opts,
        correctIndex: 0,
        correctAnswer: `KES ${change.toFixed(2)}`,
        explanation: `Total spent = ${p1.toFixed(2)} + ${p2.toFixed(2)} = KES ${total.toFixed(2)}. Change = 500.00 − ${total.toFixed(2)} = KES ${change.toFixed(2)}.`
      };
    }
  }
];

module.exports = {
  PRIMARY_EXPANDED_CURATED,
  PRIMARY_EXPANDED_GENERATORS
};

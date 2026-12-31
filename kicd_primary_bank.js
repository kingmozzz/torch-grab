// =============================================================================
// MYRO EDUCATION PLATFORM — KICD / CBC PRE-PRIMARY & PRIMARY QUIZ BANK
// Covers: PP1, PP2, Lower Primary (Grades 1–3), Upper Primary (Grades 4–6 & KPSEA)
// Strict Grade Isolation, Parametric Math Generators & Reading Comprehension
// =============================================================================

'use strict';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function makeUniqueNumericDistractors(correctVal, deltas, minVal = 0) {
  const seen = new Set([String(correctVal)]);
  const out = [];
  for (const d of deltas) {
    const candidate = correctVal + d;
    if (candidate >= minVal && !seen.has(String(candidate))) {
      seen.add(String(candidate));
      out.push(String(candidate));
    }
    if (out.length === 3) break;
  }
  let step = 1;
  while (out.length < 3) {
    const c = correctVal + step;
    if (c >= minVal && !seen.has(String(c))) {
      seen.add(String(c));
      out.push(String(c));
    }
    step++;
  }
  return out;
}

const NAMES = ['Amina', 'Kamau', 'Wanjiku', 'Otieno', 'Fatuma', 'Kiprop', 'Njeri', 'Baraka', 'Zawadi', 'Mwende', 'Mutua', 'Chebet'];
const TOWNS = ['Nyeri', 'Kisumu', 'Nakuru', 'Eldoret', 'Mombasa', 'Machakos', 'Kakamega', 'Meru', 'Kilifi', 'Thika'];

// -----------------------------------------------------------------------------
// CURATED GRADE-SPECIFIC PRIMARY QUESTIONS (PP1 – GRADE 6)
// -----------------------------------------------------------------------------
const PRIMARY_CURATED_QUESTIONS = [
  // ======================== PP1 ========================
  {
    id: 'ke-pp1-lan-01', grade: 'PP1', subject: 'Language Activities', strand: 'Pre-Reading & Phonics',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which word starts with the /s/ sound like in "Sun"?',
    options: ['Soap', 'Ball', 'Cup', 'Dog'], correctIndex: 0,
    explanation: '"Soap" begins with the letter S, which makes the /s/ sound, just like "Sun".'
  },
  {
    id: 'ke-pp1-lan-02', grade: 'PP1', subject: 'Language Activities', strand: 'Listening and Speaking',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'When we greet our teacher in the morning, we say "Good morning".',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Saying "Good morning" is a polite greeting used in the morning hours.'
  },
  {
    id: 'ke-pp1-mat-01', grade: 'PP1', subject: 'Mathematical Activities', strand: 'Classification & Sorting',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which object has the same round shape as a bicycle wheel?',
    options: ['A football', 'A ruler', 'An exercise book', 'A door'], correctIndex: 0,
    explanation: 'A football is round like a circle, similar to a bicycle wheel.'
  },
  {
    id: 'ke-pp1-env-01', grade: 'PP1', subject: 'Environmental Activities', strand: 'Myself and Family',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'What should we use together with clean water to wash our hands before eating?',
    options: ['Soap', 'Sand', 'Chalk', 'Paper'], correctIndex: 0,
    explanation: 'Clean water and soap remove germs from our hands before we eat.'
  },
  {
    id: 'ke-pp1-cre-01', grade: 'PP1', subject: 'Creative Activities', strand: 'Colour Recognition',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'A ripe yellow banana has the colour ______.',
    correctAnswer: 'yellow', acceptedAnswers: ['yellow'],
    explanation: 'A ripe banana is yellow, one of the primary colours learned in PP1 Creative Activities.'
  },
  {
    id: 'ke-pp1-rel-01', grade: 'PP1', subject: 'Religious Education Activities', strand: 'Creation',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Sharing toys kindly with our friends shows love and care.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Religious Education teaches us to be kind and share willingly with others.'
  },

  // ======================== PP2 ========================
  {
    id: 'ke-pp2-lan-01', grade: 'PP2', subject: 'Language Activities', strand: 'Letter Sound Association',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which vowel completes the word "b _ g" to name something you carry books in?',
    options: ['a (bag)', 'e (beg)', 'o (bog)', 'u (bug)'], correctIndex: 0,
    explanation: 'Adding the vowel "a" forms "bag", which we use to carry school books.'
  },
  {
    id: 'ke-pp2-mat-01', grade: 'PP2', subject: 'Mathematical Activities', strand: 'Number Concepts',
    type: 'numerical', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Count the stars: ★ ★ ★ ★ ★ ★ ★. How many stars are there altogether?',
    correctAnswer: '7', acceptedAnswers: ['7', 'seven'],
    explanation: 'Counting one by one from left to right gives 7 stars.'
  },
  {
    id: 'ke-pp2-env-01', grade: 'PP2', subject: 'Environmental Activities', strand: 'Weather and Surroundings',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which item do we carry to protect ourselves when it is raining?',
    options: ['An umbrella', 'Sunglasses', 'A kite', 'Flip-flops'], correctIndex: 0,
    explanation: 'An umbrella shields us from getting wet during rainy weather.'
  },
  {
    id: 'ke-pp2-cre-01', grade: 'PP2', subject: 'Creative Activities', strand: 'Picture Making',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which tool is best for colouring inside shapes on paper?',
    options: ['Crayons', 'A spoon', 'A stone', 'Scissors'], correctIndex: 0,
    explanation: 'Crayons are safe and made for colouring pictures cleanly on paper.'
  },
  {
    id: 'ke-pp2-rel-01', grade: 'PP2', subject: 'Religious Education Activities', strand: 'Gratitude & Respect',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'When someone gives us a gift, we politely say "Thank ______".',
    correctAnswer: 'you', acceptedAnswers: ['you'],
    explanation: '"Thank you" shows gratitude and good manners.'
  },

  // ======================== GRADE 1 ========================
  {
    id: 'ke-g1-eng-01', grade: 'Grade 1', subject: 'English Language Activities', strand: 'Phonics & Word Building',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Choose the correct plural for one "book".',
    options: ['books', 'bookes', 'bookies', 'book'], correctIndex: 0,
    explanation: 'For regular nouns like "book", we add -s at the end to form the plural: "books".'
  },
  {
    id: 'ke-g1-eng-02', grade: 'Grade 1', subject: 'English Language Activities', strand: 'Grammar Basics',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Complete the sentence with a or an: "Halima ate ______ orange at break time."',
    correctAnswer: 'an', acceptedAnswers: ['an'],
    explanation: 'Use "an" before words that begin with a vowel sound (a, e, i, o, u), such as "orange".'
  },
  {
    id: 'ke-g1-eng-03', grade: 'Grade 1', subject: 'English Language Activities', strand: 'Reading Comprehension',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the short story and answer the question:\n"Kamau has a small brown puppy named Simba. Every morning before school, Kamau gives Simba clean water in a blue bowl."\n\nWhat colour is Simba\'s water bowl?',
    options: ['Blue', 'Brown', 'Red', 'White'], correctIndex: 0,
    explanation: 'The story states clearly: "Kamau gives Simba clean water in a blue bowl."'
  },
  {
    id: 'ke-g1-eng-04', grade: 'Grade 1', subject: 'English Language Activities', strand: 'Sight Words & Opposites',
    type: 'short-answer', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Write the opposite of the word "big".',
    correctAnswer: 'small', acceptedAnswers: ['small', 'little', 'tiny'],
    explanation: 'The opposite (antonym) of "big" is "small".'
  },
  {
    id: 'ke-g1-eng-05', grade: 'Grade 1', subject: 'English Language Activities', strand: 'Naming Objects',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Look at this picture! Which word starts with the letter A?',
    visualCue: { type: 'single-picture', item: 'apple', caption: 'Find the A word!' },
    options: ['Apple', 'Ball', 'Sun', 'Cup'], correctIndex: 0,
    explanation: 'Apple begins with the letter A (A is for Apple)!'
  },
  {
    id: 'ke-g1-kis-01', grade: 'Grade 1', subject: 'Kiswahili Language Activities', strand: 'Maamkizi',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Mwalimu akikuambia "Hujambo!", utamjibu nini?',
    options: ['Sijambo', 'Marahaba', 'Asante', 'Kwaheri'], correctIndex: 0,
    explanation: 'Jibu sahihi la salamu "Hujambo" ni "Sijambo". ("Marahaba" ni jibu la "Shikamoo".)'
  },
  {
    id: 'ke-g1-kis-02', grade: 'Grade 1', subject: 'Kiswahili Language Activities', strand: 'Nambari 1–20',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Nambari 5 huitwaje kwa Kiswahili?',
    options: ['Tano', 'Tatu', 'Saba', 'Nane'], correctIndex: 0,
    explanation: 'Katika kuhesabu: moja (1), mbili (2), tatu (3), nne (4), tano (5).'
  },
  {
    id: 'ke-g1-kis-03', grade: 'Grade 1', subject: 'Kiswahili Language Activities', strand: 'Umoja na Wingi',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Umoja ni "mti mmoja". Wingi ni "______ mingi".',
    correctAnswer: 'miti', acceptedAnswers: ['miti'],
    explanation: 'Nomino "mti" iko katika ngeli ya M-MI, hivyo wingi wake ni "miti".'
  },
  {
    id: 'ke-g1-kis-04', grade: 'Grade 1', subject: 'Kiswahili Language Activities', strand: 'Wanyama wa Nyumbani',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Chagua wanyama WAWILI ambao hufugwa nyumbani.',
    options: ['Ng\'ombe', 'Kuku', 'Simba', 'Twiga'], correctIndices: [0, 1],
    explanation: 'Ng\'ombe na kuku ni wanyama wa kufugwa nyumbani; simba na twiga ni wanyama wa porini.'
  },
  {
    id: 'ke-g1-env-01', grade: 'Grade 1', subject: 'Environmental Activities', strand: 'Plants & Animals',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which part of a plant grows under the soil and takes in water?',
    options: ['Roots', 'Leaves', 'Flowers', 'Fruits'], correctIndex: 0,
    explanation: 'Roots grow underground to hold the plant firmly and absorb water from the soil.'
  },
  {
    id: 'ke-g1-env-02', grade: 'Grade 1', subject: 'Environmental Activities', strand: 'Weather & Clothing',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which clothes keep us warm on a cold morning in Limuru?',
    options: ['A woollen sweater and socks', 'A sleeveless vest', 'Swimwear', 'Paper hat'], correctIndex: 0,
    explanation: 'Thick woollen sweaters and socks trap body heat and keep us warm when it is cold.'
  },
  {
    id: 'ke-g1-env-03', grade: 'Grade 1', subject: 'Environmental Activities', strand: 'Safety at Home',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which TWO items are sharp objects that children should NOT play with at home?',
    options: ['Razor blade', 'Kitchen knife', 'Soft pillow', 'Rubber ball'], correctIndices: [0, 1],
    explanation: 'Razor blades and kitchen knives can cause cuts and must only be handled carefully by adults.'
  },
  {
    id: 'ke-g1-env-04', grade: 'Grade 1', subject: 'Environmental Activities', strand: 'Living and Non-Living Things',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each animal to the useful food or product it gives us:',
    pairs: [
      { key: 'Cow', val: 'Fresh milk' },
      { key: 'Hen', val: 'Eggs' },
      { key: 'Bee', val: 'Honey' }
    ],
    explanation: 'Dairy cows produce milk, hens lay eggs, and bees make honey.'
  },
  {
    id: 'ke-g1-cre-01', grade: 'Grade 1', subject: 'Creative Activities', strand: 'Primary Colours & Shapes',
    type: 'multi-select', difficulty: 'Foundation', maxMarks: 3,
    prompt: 'Select the THREE primary colours.',
    options: ['Red', 'Blue', 'Yellow', 'Green'], correctIndices: [0, 1, 2],
    explanation: 'Red, blue, and yellow are the three primary colours; green is a secondary colour made by mixing blue and yellow.'
  },
  {
    id: 'ke-g1-rel-01', grade: 'Grade 1', subject: 'Religious Education', strand: 'Respect for Parents & Elders',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'How can you show love and respect to your parents at home?',
    visualCue: { type: 'single-picture', item: 'house', caption: 'Helping at home' },
    options: ['Helping tidy up and listening politely', 'Shouting loudly', 'Leaving toys on the floor', 'Ignoring when called'], correctIndex: 0,
    explanation: 'Helping our parents and listening politely shows love, kindness, and respect.'
  },

  // ======================== GRADE 2 ========================
  {
    id: 'ke-g2-eng-01', grade: 'Grade 2', subject: 'English Language Activities', strand: 'Tenses',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Choose the correct past tense verb: "Yesterday, Wanjiku ______ to the market with her aunt."',
    options: ['walked', 'walks', 'walking', 'will walk'], correctIndex: 0,
    explanation: '"Yesterday" shows the action already happened in the past, so we use the past tense "walked".'
  },
  {
    id: 'ke-g2-eng-02', grade: 'Grade 2', subject: 'English Language Activities', strand: 'Reading Comprehension',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the passage:\n"On Saturday, Baraka helped his father weed the sukuma wiki garden. Afterward, they watered the young plants because the afternoon sun was bright and hot. By evening, the leaves looked fresh and green."\n\nWhy did Baraka and his father water the plants?',
    options: ['Because the afternoon sun was bright and hot', 'Because it was raining heavily', 'Because the plants were already dry and dead', 'Because school was closed'], correctIndex: 0,
    explanation: 'The passage says they watered the plants "because the afternoon sun was bright and hot."'
  },
  {
    id: 'ke-g2-eng-03', grade: 'Grade 2', subject: 'English Language Activities', strand: 'Prepositions of Place',
    type: 'fill-in-blank', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'The cat is sleeping safely ______ the wooden table. (under / inside / between)',
    correctAnswer: 'under', acceptedAnswers: ['under', 'beneath', 'below'],
    explanation: 'Cats often rest on the floor beneath a table, so "under" correctly describes the position.'
  },
  {
    id: 'ke-g2-kis-01', grade: 'Grade 2', subject: 'Kiswahili Language Activities', strand: 'Siku za Wiki',
    type: 'ordering', difficulty: 'Standard', maxMarks: 4,
    prompt: 'Panga siku hizi nne za wiki kuanzia mapema zaidi hadi mwisho:',
    correctOrder: ['Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi'],
    explanation: 'Mpangilio wa siku za kwanza za juma ni Jumatatu, Jumanne, Jumatano, kisha Alhamisi.'
  },
  {
    id: 'ke-g2-kis-02', grade: 'Grade 2', subject: 'Kiswahili Language Activities', strand: 'Maamkizi ya Heshima',
    type: 'short-answer', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Babu akisalimiwa "Shikamoo!", yeye hujibu nini?',
    correctAnswer: 'Marahaba', acceptedAnswers: ['marahaba', 'Marahaba'],
    explanation: 'Salamu ya heshima "Shikamoo" hujibiwa kwa neno "Marahaba".'
  },
  {
    id: 'ke-g2-env-01', grade: 'Grade 2', subject: 'Environmental Activities', strand: 'Safe Drinking Water',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which method makes river water safe to drink by killing tiny germs?',
    options: ['Boiling the water and letting it cool', 'Stirring it with a stick', 'Keeping it in the dark', 'Pouring it onto soil'], correctIndex: 0,
    explanation: 'Boiling water kills harmful germs and bacteria, making it safe to drink once cooled.'
  },
  {
    id: 'ke-g2-env-02', grade: 'Grade 2', subject: 'Environmental Activities', strand: 'Soil Types',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each type of soil to its best use:',
    pairs: [
      { key: 'Clay soil', val: 'Making pots and modelling figures' },
      { key: 'Loam soil', val: 'Growing healthy maize and vegetables' },
      { key: 'Sandy soil', val: 'Mixing with cement for building' }
    ],
    explanation: 'Clay is sticky for modelling, loam is fertile for crops, and coarse sand is used in construction.'
  },
  {
    id: 'ke-g2-cre-01', grade: 'Grade 2', subject: 'Creative Activities', strand: 'Kenyan National Symbols',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which TWO colours appear on the Kenyan National Flag?',
    options: ['Green', 'Black', 'Purple', 'Pink'], correctIndices: [0, 1],
    explanation: 'The Kenyan flag has four colours: black, red, green, and white (it has no purple or pink).'
  },

  // ======================== GRADE 3 ========================
  {
    id: 'ke-g3-eng-01', grade: 'Grade 3', subject: 'English Language Activities', strand: 'Conjunctions',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Join the sentence correctly: "Chebet carried a raincoat ______ the clouds looked dark and heavy."',
    options: ['because', 'but', 'or', 'unless'], correctIndex: 0,
    explanation: '"Because" gives the reason why Chebet carried a raincoat.'
  },
  {
    id: 'ke-g3-eng-02', grade: 'Grade 3', subject: 'English Language Activities', strand: 'Reading Comprehension',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the passage:\n"In Grade 3 North, pupils planted twenty indigenous tree seedlings around the school fence during the April rains. Each pair of friends watered their tree twice a week. After one term, nineteen seedlings had grown strong green leaves."\n\nHow many seedlings grew strong green leaves after one term?',
    options: ['19', '20', '2', '10'], correctIndex: 0,
    explanation: 'The passage states: "After one term, nineteen seedlings had grown strong green leaves."'
  },
  {
    id: 'ke-g3-eng-03', grade: 'Grade 3', subject: 'English Language Activities', strand: 'Adjectives Comparison',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Mount Kenya is tall, but Mount Kilimanjaro is the ______ mountain in Africa.',
    correctAnswer: 'tallest', acceptedAnswers: ['tallest'],
    explanation: 'When comparing three or more things, we use the superlative adjective "-est" ("tallest").'
  },
  {
    id: 'ke-g3-kis-01', grade: 'Grade 3', subject: 'Kiswahili Language Activities', strand: 'Methali Nyepesi',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Kamilisha methali hii: "Haraka haraka ______."',
    options: ['haina baraka', 'huleta mali', 'ni njema sana', 'hujenga nyumba'], correctIndex: 0,
    explanation: 'Methali "Haraka haraka haina baraka" hutufundisha umuhimu wa kufanya kazi kwa makini badala ya pupa.'
  },
  {
    id: 'ke-g3-kis-02', grade: 'Grade 3', subject: 'Kiswahili Language Activities', strand: 'Vinyume',
    type: 'short-answer', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Andika kinyume cha neno "kulia" (katika uelekeo/upande).',
    correctAnswer: 'kushoto', acceptedAnswers: ['kushoto'],
    explanation: 'Upande wa kulia una kinyume chake ambacho ni kushoto.'
  },
  {
    id: 'ke-g3-env-01', grade: 'Grade 3', subject: 'Environmental Activities', strand: 'States of Matter',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each substance to its state of matter at room temperature:',
    pairs: [
      { key: 'Cooking oil', val: 'Liquid' },
      { key: 'Wooden desk', val: 'Solid' },
      { key: 'Oxygen in the air', val: 'Gas' }
    ],
    explanation: 'Wood keeps a fixed shape (solid), oil flows to fill a container (liquid), and oxygen spreads out freely (gas).'
  },
  {
    id: 'ke-g3-env-02', grade: 'Grade 3', subject: 'Environmental Activities', strand: 'Road Safety',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Pedestrians should walk facing oncoming traffic when walking beside a road without a pavement.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Walking facing oncoming traffic allows pedestrians to see approaching vehicles clearly and stay safe.'
  },

  // ======================== GRADE 4 ========================
  {
    id: 'ke-g4-eng-01', grade: 'Grade 4', subject: 'English', strand: 'Comprehension & Inference',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the passage:\n"Solar lanterns have transformed evening study for families in rural Turkana County. Previously, smoky kerosene lamps irritated learners\' eyes and cost money every day for fuel. Today, rechargeable solar lamps collect sunlight during the day and provide clean, bright light for homework at night."\n\nAccording to the passage, what is ONE advantage of solar lanterns over kerosene lamps?',
    options: [
      'They provide clean light without irritating smoke or daily fuel costs',
      'They only work during rainy cloudy weeks',
      'They burn faster using paraffin',
      'They require electrical grid poles inside every hut'
    ],
    correctIndex: 0,
    explanation: 'The passage contrasts smoky kerosene lamps (which cost money daily for fuel) with clean solar light powered by daytime sunlight.'
  },
  {
    id: 'ke-g4-eng-02', grade: 'Grade 4', subject: 'English', strand: 'Adverbs',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Fill in the adverb formed from "careful": "Mutua crossed the busy street ______ after looking left and right."',
    correctAnswer: 'carefully', acceptedAnswers: ['carefully'],
    explanation: 'Adding -ly to the adjective "careful" gives the adverb of manner "carefully", telling us how Mutua crossed.'
  },
  {
    id: 'ke-g4-eng-03', grade: 'Grade 4', subject: 'English', strand: 'Collective Nouns',
    type: 'short-answer', difficulty: 'Standard', maxMarks: 2,
    prompt: 'What collective noun completes this phrase: "a ______ of cattle" grazing in Kajiado?',
    correctAnswer: 'herd', acceptedAnswers: ['herd', 'a herd'],
    explanation: 'A group of cattle, elephants, or goats is called a herd.'
  },
  {
    id: 'ke-g4-kis-01', grade: 'Grade 4', subject: 'Kiswahili', strand: 'Ufahamu',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Soma kifungu kifuatacho kisha ujibu swali:\n"Shule ya Msingi ya Mwangaza ilianzisha mradi wa upandaji miti ili kupata kivuli na matunda. Kila mwanafunzi wa Gredi ya 4 alipewa mche mmoja wa mwembe wa kutunza. Walitumia maji yaliyohifadhiwa kutokana na mvua kumwagilia miche yao."\n\nWanafunzi wa Gredi ya 4 walipewa miche ya aina gani?',
    options: ['Miembe', 'Michungwa', 'Mipapai', 'Mipera'], correctIndex: 0,
    explanation: 'Kifungu kinasema wazi kuwa kila mwanafunzi alipewa "mche mmoja wa mwembe".'
  },
  {
    id: 'ke-g4-kis-02', grade: 'Grade 4', subject: 'Kiswahili', strand: 'Sarufi: Ngeli za LI-YA',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Neno "embe" katika wingi ni lipi?',
    options: ['Maembe', 'Miembe', 'Viembe', 'Maembeji'], correctIndex: 0,
    explanation: '"Embe" (tunda) liko katika ngeli ya LI-YA, hivyo wingi wake ni "maembe". ("Miembe" ni wingi wa miti yenyewe.)'
  },
  {
    id: 'ke-g4-sci-01', grade: 'Grade 4', subject: 'Science & Technology', strand: 'Human Digestive System',
    type: 'ordering', difficulty: 'Standard', maxMarks: 4,
    prompt: 'Arrange the human digestive organs in the order food passes through them from first to last:',
    correctOrder: ['Mouth', 'Oesophagus (gullet)', 'Stomach', 'Small intestine'],
    explanation: 'Chewed food travels from the mouth down the oesophagus into the stomach, then moves into the small intestine for nutrient absorption.'
  },
  {
    id: 'ke-g4-sci-02', grade: 'Grade 4', subject: 'Science & Technology', strand: 'Materials & Light',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each material category to its correct optical behaviour:',
    pairs: [
      { key: 'Transparent (clear glass)', val: 'Allows almost all light to pass clearly through' },
      { key: 'Translucent (frosted glass)', val: 'Allows only some scattered light to pass through' },
      { key: 'Opaque (wooden plank)', val: 'Blocks all light and casts a dark shadow' }
    ],
    explanation: 'Light passes clearly through transparent materials, partially through translucent materials, and is completely blocked by opaque materials.'
  },
  {
    id: 'ke-g4-sci-03', grade: 'Grade 4', subject: 'Science & Technology', strand: 'Digital Devices',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which TWO devices are used to INPUT information into a computer or tablet?',
    options: ['Keyboard', 'Touchscreen / Mouse', 'Printer', 'Speaker'], correctIndices: [0, 1],
    explanation: 'Keyboards and mice/touchscreens send user input into a computer; printers and speakers are output devices.'
  },
  {
    id: 'ke-g4-agr-01', grade: 'Grade 4', subject: 'Agriculture & Nutrition', strand: 'Balanced Diet',
    type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'Which food group mainly builds body muscles and repairs worn-out tissues in children?',
    options: ['Proteins (beans, eggs, fish, milk)', 'Carbohydrates (ugali, rice)', 'Fats and oils', 'Water alone'], correctIndex: 0,
    explanation: 'Proteins are body-building foods needed for growth and tissue repair.'
  },
  {
    id: 'ke-g4-agr-02', grade: 'Grade 4', subject: 'Agriculture & Nutrition', strand: 'Soil Conservation',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Placing dry grass or leaves on the soil surface around seedlings to keep moisture in is called ______.',
    correctAnswer: 'mulching', acceptedAnswers: ['mulching', 'mulch'],
    explanation: 'Mulching covers topsoil with dry plant material, reducing water evaporation and suppressing weeds.'
  },
  {
    id: 'ke-g4-soc-01', grade: 'Grade 4', subject: 'Social Studies', strand: 'County Government',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Who is the elected political leader in charge of heading the County Executive in each of Kenya\'s 47 counties?',
    options: ['The County Governor', 'The Cabinet Secretary', 'The Speaker of Senate', 'The Chief Justice'], correctIndex: 0,
    explanation: 'Under the 2010 Constitution of Kenya, an elected Governor heads each county government.'
  },
  {
    id: 'ke-g4-soc-02', grade: 'Grade 4', subject: 'Social Studies', strand: 'Compass Directions',
    type: 'short-answer', difficulty: 'Foundation', maxMarks: 2,
    prompt: 'If you face the rising Sun in the morning (East), which compass direction is directly behind your back?',
    correctAnswer: 'West', acceptedAnswers: ['west', 'West', 'W'],
    explanation: 'The Sun rises in the East, so facing East places West directly behind you.'
  },
  {
    id: 'ke-g4-cre-01', grade: 'Grade 4', subject: 'Creative Activities', strand: 'Music Note Values',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'How many beats does a standard crotchet note last in 4/4 time?',
    options: ['1 beat', '2 beats', '4 beats', 'Half a beat'], correctIndex: 0,
    explanation: 'A crotchet equals 1 count (beat), a minim equals 2 counts, and a semibreve equals 4 counts.'
  },
  {
    id: 'ke-g4-rel-01', grade: 'Grade 4', subject: 'Religious Education (CRE / IRE / HRE)', strand: 'Moral Values',
    type: 'true-false', difficulty: 'Foundation', maxMarks: 1,
    prompt: 'Returning lost property that you find in the school compound demonstrates honesty and integrity.',
    options: ['True', 'False'], correctIndex: 0, correctAnswer: 'True',
    explanation: 'Integrity means doing the right and honest thing even when nobody is watching.'
  },

  // ======================== GRADE 5 ========================
  {
    id: 'ke-g5-eng-01', grade: 'Grade 5', subject: 'English', strand: 'Comprehension & Inference',
    questionFormat: 'comprehension', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the passage:\n"Community youth groups along Lake Victoria have begun harvesting invasive water hyacinth and turning the dried fibres into eco-friendly baskets and paper notebooks. Instead of blocking fishing boats, the weed now creates reliable income while helping restore fish breeding bays."\n\nWhat creative solution did the youth groups apply?',
    options: [
      'Weaving dried hyacinth fibres into baskets and notebooks for income',
      'Dumping chemical waste into the lake to kill fish',
      'Stopping all fishing permanently around Kisumu',
      'Planting extra water hyacinth inside school gardens'
    ],
    correctIndex: 0,
    explanation: 'They turned an environmental problem (water hyacinth blocking boats) into useful products (baskets and notebooks).'
  },
  {
    id: 'ke-g5-eng-02', grade: 'Grade 5', subject: 'English', strand: 'Relative Pronouns',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Choose the correct pronoun: "The farmer ______ won the county maize prize teaches agroforestry to neighbours."',
    options: ['who', 'which', 'whom', 'whose'], correctIndex: 0,
    explanation: 'We use "who" as the subject relative pronoun referring to a person ("the farmer").'
  },
  {
    id: 'ke-g5-kis-01', grade: 'Grade 5', subject: 'Kiswahili', strand: 'Methali na Nahau',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Nahau "kupiga moyo konde" ina maana gani?',
    options: ['Kujipa ujasiri au uvumilivu wakati wa shida', 'Kupiga kifua kwa hasira', 'Kukata tamaa mapema', 'Kukimbia mbio sana'], correctIndex: 0,
    explanation: '"Kupiga moyo konde" ni kujikaza na kuwa na subira au ujasiri ili kushinda changamoto.'
  },
  {
    id: 'ke-g5-kis-02', grade: 'Grade 5', subject: 'Kiswahili', strand: 'Sarufi: Vivumishi',
    type: 'fill-in-blank', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Kamilisha kwa kivumishi kifaacho: "Vitabu ______ vimewekwa kabatini." (vyao / zao / wao)',
    correctAnswer: 'vyao', acceptedAnswers: ['vyao'],
    explanation: '"Vitabu" viko katika ngeli ya KI-VI, kwa hivyo kivumishi kimilikishi ni "vyao".'
  },
  {
    id: 'ke-g5-sci-01', grade: 'Grade 5', subject: 'Science & Technology', strand: 'Respiratory System',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In which tiny air sacs inside the human lungs does oxygen pass into the blood?',
    options: ['Alveoli', 'Trachea', 'Oesophagus', 'Nostrils'], correctIndex: 0,
    explanation: 'Alveoli are tiny thin-walled air sacs surrounded by capillaries where gaseous exchange happens.'
  },
  {
    id: 'ke-g5-sci-02', grade: 'Grade 5', subject: 'Science & Technology', strand: 'Mixtures & Separation',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each mixture to the most suitable method of separation:',
    pairs: [
      { key: 'Iron filings and maize flour', val: 'Using a magnet' },
      { key: 'Sand and water', val: 'Filtration using filter paper' },
      { key: 'Husk (chaff) and beans', val: 'Winnowing in a light breeze' }
    ],
    explanation: 'Magnets attract magnetic iron, filter paper traps insoluble sand, and wind carries away light chaff.'
  },
  {
    id: 'ke-g5-agr-01', grade: 'Grade 5', subject: 'Agriculture & Nutrition', strand: 'Nursery Bed Care',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which TWO practices are carried out to care for vegetable seedlings inside a nursery bed before transplanting?',
    options: ['Erecting light shade against scorching sun', 'Watering gently with a watering can', 'Spray-painting the leaves', 'Leaving weeds to grow taller than seedlings'],
    correctIndices: [0, 1],
    explanation: 'Nursery seedlings require light shade and gentle watering to prevent scorching and uprooting.'
  },
  {
    id: 'ke-g5-soc-01', grade: 'Grade 5', subject: 'Social Studies', strand: 'Pre-Colonial Migration',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which major linguistic group migrated into Kenya mainly from the Congo Basin and settled in farming regions?',
    options: ['Bantu communities', 'River-Lake Nilotes', 'Highland Nilotes', 'Eastern Cushites'], correctIndex: 0,
    explanation: 'Bantu-speaking groups dispersed from the Congo/Cameroon basin region bringing iron-working and crop farming.'
  },

  // ======================== GRADE 6 & KPSEA ========================
  {
    id: 'ke-g6-eng-01', grade: 'Grade 6', subject: 'English', strand: 'KPSEA Grammar & Question Tags',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Supply the correct question tag: "Grade 6 learners planted forty trees yesterday, ______?"',
    options: ['didn\'t they', 'did they', 'weren\'t they', 'haven\'t they'], correctIndex: 0,
    explanation: 'A positive statement in the simple past tense ("planted") takes a negative past-tense question tag ("didn\'t they").'
  },
  {
    id: 'ke-g6-eng-02', grade: 'Grade 6', subject: 'English', strand: 'KPSEA Reading Comprehension',
    questionFormat: 'comprehension', difficulty: 'Challenge', maxMarks: 2, type: 'multiple-choice',
    prompt: 'Read the passage:\n"At Olkaria in Nakuru County, engineers tap superheated steam trapped deep underground in volcanic rock to spin massive turbines. This geothermal energy generates clean electricity day and night regardless of droughts, powering homes and factories across Kenya."\n\nWhy is geothermal energy considered reliable even during droughts?',
    options: [
      'It depends on underground volcanic heat rather than river rainfall',
      'It collects solar rays only on hot sunny afternoons',
      'It burns imported coal inside rivers',
      'It relies entirely on seasonal ocean tides'
    ],
    correctIndex: 0,
    explanation: 'Geothermal power comes from continuous underground volcanic heat/steam, unlike hydroelectric dams which drop during droughts.'
  },
  {
    id: 'ke-g6-kis-01', grade: 'Grade 6', subject: 'Kiswahili', strand: 'Ukanushaji wa Nyakati',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Kanusha sentensi hii ipasavyo: "Mwanafunzi alisoma kitabu jana."',
    options: ['Mwanafunzi hakusoma kitabu jana.', 'Mwanafunzi hasomi kitabu jana.', 'Mwanafunzi hatasoma kitabu jana.', 'Mwanafunzi amesoma kitabu jana.'], correctIndex: 0,
    explanation: 'Wakati uliopita (-li-) hukanushwa kwa kutumia kiambishi cha ukanusho -ku- pamoja na "ha-" (hakusoma).'
  },
  {
    id: 'ke-g6-sci-01', grade: 'Grade 6', subject: 'Science & Technology', strand: 'Circulatory System',
    type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which blood vessels carry blood AWAY from the heart under high pressure?',
    options: ['Arteries', 'Veins', 'Capillaries alone', 'Bronchioles'], correctIndex: 0,
    explanation: 'Arteries have thick elastic muscular walls to withstand high pressure as they carry blood away from the heart.'
  },
  {
    id: 'ke-g6-sci-02', grade: 'Grade 6', subject: 'Science & Technology', strand: 'Blood Components',
    type: 'matching', difficulty: 'Standard', maxMarks: 3,
    prompt: 'Match each component of human blood to its main role:',
    pairs: [
      { key: 'Red blood cells', val: 'Transport oxygen using haemoglobin' },
      { key: 'White blood cells', val: 'Fight disease-causing germs' },
      { key: 'Platelets', val: 'Help blood clot to stop bleeding from cuts' }
    ],
    explanation: 'Red blood cells carry oxygen, white blood cells defend against pathogens, and platelets assist clotting.'
  },
  {
    id: 'ke-g6-agr-01', grade: 'Grade 6', subject: 'Agriculture & Nutrition', strand: 'Erosion Control & Food Preservation',
    type: 'multi-select', difficulty: 'Standard', maxMarks: 2,
    prompt: 'Which TWO methods preserve perishable fish in coastal and lakeside Kenyan communities without electricity?',
    options: ['Sun-drying', 'Smoking', 'Boiling in plain water overnight', 'Mixing with wet mud'], correctIndices: [0, 1],
    explanation: 'Sun-drying and smoking remove moisture from fish, stopping bacteria from spoiling the food.'
  },
  {
    id: 'ke-g6-soc-01', grade: 'Grade 6', subject: 'Social Studies', strand: 'Kenya & East African Community',
    type: 'short-answer', difficulty: 'Standard', maxMarks: 2,
    prompt: 'In which Tanzanian city is the headquarters (Secretariat) of the East African Community (EAC) located?',
    correctAnswer: 'Arusha', acceptedAnswers: ['arusha', 'Arusha'],
    explanation: 'The East African Community Secretariat has its headquarters in Arusha, Tanzania.'
  },
  {
    id: 'ke-g6-kpsea-01', grade: 'Grade 6', subject: 'KPSEA Preparation', strand: 'Integrated Science & Environment',
    questionFormat: 'scenario-based', difficulty: 'Standard', maxMarks: 2, type: 'multiple-choice',
    prompt: 'A Grade 6 class builds steep garden beds on a sloped hillside in Murang\'a and notices rainwater washing deep channels down the slope. Which structure should they build across the slope to trap soil and slow water flow?',
    options: ['Terraces or contour bunds (Fanya Juu)', 'Vertical downhill trenches', 'Polished concrete ramps', 'Removing all grass cover'], correctIndex: 0,
    explanation: 'Terraces and contour bunds follow the slope contour horizontally, slowing surface runoff and trapping fertile topsoil.'
  }
];

// -----------------------------------------------------------------------------
// GRADE-ISOLATED PARAMETRIC GENERATORS (GRADES 1 – 6)
// Every answer & distractor is computed & verified mathematically from params.
// -----------------------------------------------------------------------------
function genGrade1Math(index) {
  const mode = index % 5;
  const name = pick(NAMES);
  if (mode === 0) {
    // 2-digit + 1-digit / 2-digit within 50 without regrouping
    const t1 = randInt(1, 3), u1 = randInt(1, 4);
    const t2 = randInt(0, 1), u2 = randInt(1, 9 - u1);
    const a = t1 * 10 + u1, b = t2 * 10 + u2;
    const ans = a + b;
    const opts = [String(ans), ...makeUniqueNumericDistractors(ans, [-2, 1, 10, -10, 3], 1)];
    return {
      id: `gen-g1-math-add-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 1', subject: 'Mathematical Activities',
      strand: 'Numbers: Addition Within 50', type: index % 2 === 0 ? 'multiple-choice' : 'numerical',
      difficulty: 'Foundation', maxMarks: 2,
      prompt: `${name} has ${a} exercise books in a bag and receives ${b} more books from the teacher. How many books does ${name} have altogether?`,
      options: opts, correctIndex: 0, correctAnswer: String(ans), acceptedAnswers: [String(ans)],
      explanation: `Count on by adding ones (${u1} + ${u2} = ${u1 + u2}) and tens (${t1 * 10} + ${t2 * 10} = ${(t1 + t2) * 10}): ${a} + ${b} = ${ans}.`
    };
  }
  if (mode === 1) {
    // Subtraction within 20
    const a = randInt(11, 20), b = randInt(3, a - 2);
    const ans = a - b;
    const opts = [String(ans), ...makeUniqueNumericDistractors(ans, [1, -1, 2, -2], 0)];
    return {
      id: `gen-g1-math-sub-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 1', subject: 'Mathematical Activities',
      strand: 'Numbers: Subtraction Within 20', type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
      prompt: `There were ${a} ripe mangoes in a basket. ${name} shared ${b} mangoes with friends. How many mangoes are left?`,
      options: opts, correctIndex: 0, correctAnswer: String(ans),
      explanation: `Take away ${b} from ${a}: ${a} - ${b} = ${ans} mangoes remaining.`
    };
  }
  if (mode === 2) {
    // Kenyan coin totals
    const coins = [1, 5, 10, 20];
    const c1 = pick([5, 10, 20]), c2 = pick([1, 5, 10]);
    const ans = c1 + c2;
    return {
      id: `gen-g1-math-coins-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 1', subject: 'Mathematical Activities',
      strand: 'Measurement: Kenyan Coins', type: 'numerical', difficulty: 'Foundation', maxMarks: 2,
      prompt: `${name} has a KES ${c1} coin and a KES ${c2} coin in a coin purse. How many Kenyan shillings does ${name} have in total?`,
      correctAnswer: String(ans), acceptedAnswers: [String(ans), `KES ${ans}`, `${ans} shillings`],
      explanation: `Add the two coin values together: ${c1} + ${c2} = KES ${ans}.`
    };
  }
  if (mode === 3) {
    // Skip counting by 2s or 5s
    const step = pick([2, 5, 10]);
    const start = step * randInt(1, 3);
    const seq = [start, start + step, start + 2 * step, start + 3 * step];
    const ans = start + 4 * step;
    const opts = [String(ans), ...makeUniqueNumericDistractors(ans, [step, -1, 2, -step], 1)];
    return {
      id: `gen-g1-math-pat-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 1', subject: 'Mathematical Activities',
      strand: 'Patterns & Skip Counting', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `Fill in the next number in the counting pattern: ${seq.join(', ')}, ______`,
      options: opts, correctIndex: 0, correctAnswer: String(ans),
      explanation: `Each number goes up by ${step}. So ${seq[3]} + ${step} = ${ans}.`
    };
  }
  // Place value tens & ones
  const tens = randInt(2, 8), ones = randInt(1, 9);
  const num = tens * 10 + ones;
  return {
    id: `gen-g1-math-pv-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 1', subject: 'Mathematical Activities',
    strand: 'Place Value (Tens & Ones)', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: `How many tens are in the number ${num}?`,
    options: [String(tens), String(ones), String(num), String(tens + 1)], correctIndex: 0, correctAnswer: String(tens),
    explanation: `${num} equals ${tens} tens and ${ones} ones.`
  };
}

function genGrade2Math(index) {
  const mode = index % 4;
  const name = pick(NAMES);
  if (mode === 0) {
    // Multiplication as repeated addition (2, 5, 10)
    const groups = randInt(3, 8);
    const perGroup = pick([2, 5, 10]);
    const ans = groups * perGroup;
    const opts = [String(ans), ...makeUniqueNumericDistractors(ans, [perGroup, -perGroup, 1, 2], 1)];
    return {
      id: `gen-g2-math-mul-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 2', subject: 'Mathematical Activities',
      strand: 'Multiplication Tables (2, 5, 10)', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `There are ${groups} desks in a classroom and each desk has ${perGroup} pencils. How many pencils are there altogether?`,
      options: opts, correctIndex: 0, correctAnswer: String(ans),
      explanation: `${groups} groups of ${perGroup} means ${groups} × ${perGroup} = ${ans} pencils.`
    };
  }
  if (mode === 1) {
    // 2-digit regrouping subtraction / shopping change from KES 100
    const itemCost = randInt(25, 78);
    const ans = 100 - itemCost;
    return {
      id: `gen-g2-math-chg-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 2', subject: 'Mathematical Activities',
      strand: 'Money & Subtraction Within 100', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `${name} buys a ruler and rubber costing KES ${itemCost} and pays with a KES 100 note. How much change in KES should ${name} receive?`,
      correctAnswer: String(ans), acceptedAnswers: [String(ans), `KES ${ans}`],
      explanation: `Subtract the cost from KES 100: 100 - ${itemCost} = KES ${ans}.`
    };
  }
  if (mode === 2) {
    // Half of an even number
    const half = randInt(3, 12);
    const whole = half * 2;
    const opts = [String(half), ...makeUniqueNumericDistractors(half, [1, -1, 2, whole - half + 2], 1)];
    return {
      id: `gen-g2-math-frac-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 2', subject: 'Mathematical Activities',
      strand: 'Fractions: Halves', type: 'multiple-choice', difficulty: 'Foundation', maxMarks: 2,
      prompt: `There are ${whole} oranges in a tray. What is half (1/2) of ${whole} oranges?`,
      options: opts, correctIndex: 0, correctAnswer: String(half),
      explanation: `Sharing ${whole} oranges equally into 2 groups gives ${whole} ÷ 2 = ${half} oranges.`
    };
  }
  // 2-digit addition with regrouping
  const a = randInt(26, 48), b = randInt(15, 45);
  const ans = a + b;
  const opts = [String(ans), ...makeUniqueNumericDistractors(ans, [-10, 10, -2, 2], 1)];
  return {
    id: `gen-g2-math-add-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 2', subject: 'Mathematical Activities',
    strand: 'Addition With Regrouping', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
    prompt: `Add ${a} + ${b}:`,
    options: opts, correctIndex: 0, correctAnswer: String(ans),
    explanation: `Add ones first, carry 1 ten if >= 10, then add tens: ${a} + ${b} = ${ans}.`
  };
}

function genGrade3Math(index) {
  const mode = index % 4;
  const name = pick(NAMES);
  if (mode === 0) {
    // Exact division / multiplication facts (tables 3,4,6,7,8,9)
    const factor = pick([3, 4, 6, 7, 8, 9]);
    const each = randInt(4, 9);
    const total = factor * each;
    const opts = [String(each), ...makeUniqueNumericDistractors(each, [1, -1, 2, factor], 1)];
    return {
      id: `gen-g3-math-div-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 3', subject: 'Mathematical Activities',
      strand: 'Division & Multiplication Facts', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `A teacher shares ${total} storybooks equally among ${factor} reading groups. How many books does each group get?`,
      options: opts, correctIndex: 0, correctAnswer: String(each),
      explanation: `Divide the total books by the number of groups: ${total} ÷ ${factor} = ${each} books per group.`
    };
  }
  if (mode === 1) {
    // Perimeter of a rectangle
    const l = randInt(8, 18), w = randInt(4, l - 2);
    const p = 2 * (l + w);
    return {
      id: `gen-g3-math-perim-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 3', subject: 'Mathematical Activities',
      strand: 'Measurement: Perimeter', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `A rectangular noticeboard measures ${l} cm long and ${w} cm wide. Calculate the distance all the way around its edge (perimeter) in cm.`,
      correctAnswer: String(p), acceptedAnswers: [String(p), `${p} cm`, `${p}cm`],
      explanation: `Add all four sides: ${l} + ${w} + ${l} + ${w} = ${p} cm.`
    };
  }
  if (mode === 2) {
    // 3-digit addition within 1,000
    const a = randInt(145, 480), b = randInt(125, 490);
    const ans = a + b;
    const opts = [String(ans), ...makeUniqueNumericDistractors(ans, [-100, 100, -10, 10], 100)];
    return {
      id: `gen-g3-math-3d-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 3', subject: 'Mathematical Activities',
      strand: '3-Digit Operations', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `A school library had ${a} English books and bought ${b} new Kiswahili books. How many books are in the library altogether?`,
      options: opts, correctIndex: 0, correctAnswer: String(ans),
      explanation: `${a} + ${b} = ${ans} books.`
    };
  }
  // Money two-item bill & change from KES 500
  const p1 = randInt(80, 190), p2 = randInt(60, 140);
  const change = 500 - (p1 + p2);
  const opts = [`KES ${change}`, ...makeUniqueNumericDistractors(change, [10, -10, 50], 10).map(v => `KES ${v}`)];
  return {
    id: `gen-g3-math-bill-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 3', subject: 'Mathematical Activities',
    strand: 'Kenyan Currency & Word Problems', type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: `${name} bought bread for KES ${p1} and milk for KES ${p2}. If ${name} paid with a KES 500 note, how much change remained?`,
    options: opts, correctIndex: 0, correctAnswer: `KES ${change}`,
    explanation: `Total spent = ${p1} + ${p2} = KES ${p1 + p2}. Change = 500 - ${p1 + p2} = KES ${change}.`
  };
}

function genGrade4Math(index) {
  const mode = index % 4;
  const town = pick(TOWNS);
  if (mode === 0) {
    // Area vs Perimeter of rectangle
    const l = randInt(9, 20), w = randInt(4, l - 2);
    const area = l * w;
    const opts = [`${area} m²`, `${2 * (l + w)} m²`, `${area + l} m²`, `${area - w} m²`];
    return {
      id: `gen-g4-math-area-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 4', subject: 'Mathematics',
      strand: 'Area of Rectangles', type: index % 2 === 0 ? 'multiple-choice' : 'numerical',
      difficulty: 'Standard', maxMarks: 2,
      prompt: `A rectangular kitchen garden at a school in ${town} measures ${l} m long by ${w} m wide. Calculate its area in square metres (m²).`,
      options: opts, correctIndex: 0, correctAnswer: String(area), acceptedAnswers: [String(area), `${area} m2`, `${area} m²`],
      explanation: `Area of a rectangle = length × width = ${l} m × ${w} m = ${area} m².`
    };
  }
  if (mode === 1) {
    // Mixed number to improper fraction or decimal tenths
    const a = randInt(1, 5), b = randInt(1, 9), c = randInt(1, 4), d = randInt(1, 9 - b > 0 ? 9 - b : 8);
    const val = Number(((a + b / 10) + (c + d / 10)).toFixed(1));
    const n1 = (a + b / 10).toFixed(1), n2 = (c + d / 10).toFixed(1);
    return {
      id: `gen-g4-math-dec-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 4', subject: 'Mathematics',
      strand: 'Decimals (Tenths)', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `Add the decimal numbers carefully: ${n1} + ${n2}`,
      correctAnswer: String(val), acceptedAnswers: [String(val), val.toFixed(1)], tolerance: 0.01,
      explanation: `Align the decimal points: ${n1} + ${n2} = ${val.toFixed(1)}.`
    };
  }
  if (mode === 2) {
    // Hours + minutes conversion
    const hrs = randInt(2, 5), mins = pick([15, 20, 30, 45]);
    const total = hrs * 60 + mins;
    const opts = [`${total} minutes`, ...makeUniqueNumericDistractors(total, [60, -60, 10], 30).map(v => `${v} minutes`)];
    return {
      id: `gen-g4-math-time-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 4', subject: 'Mathematics',
      strand: 'Measurement: Time Conversion', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `A school bus journey takes ${hrs} hours and ${mins} minutes. Express this duration completely in minutes.`,
      options: opts, correctIndex: 0, correctAnswer: `${total} minutes`,
      explanation: `1 hour = 60 minutes. So (${hrs} × 60) + ${mins} = ${hrs * 60} + ${mins} = ${total} minutes.`
    };
  }
  // Multiples & factors
  const n = pick([12, 18, 24, 30, 36]);
  const nonFactor = pick([5, 7, 11, 13].filter(x => n % x !== 0));
  const factors = [];
  for (let i = 2; i < n; i++) if (n % i === 0) factors.push(i);
  const pickedFactors = factors.slice(0, 3);
  return {
    id: `gen-g4-math-fac-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 4', subject: 'Mathematics',
    strand: 'Factors & Multiples', type: 'multiple-choice', difficulty: 'Challenge', maxMarks: 2,
    prompt: `Which of the following numbers is NOT a factor of ${n}?`,
    options: [String(nonFactor), ...pickedFactors.map(String)], correctIndex: 0, correctAnswer: String(nonFactor),
    explanation: `${pickedFactors.join(', ')} all divide ${n} evenly with zero remainder, whereas ${n} ÷ ${nonFactor} leaves a remainder.`
  };
}

function genGrade5Math(index) {
  const mode = index % 4;
  const name = pick(NAMES);
  if (mode === 0) {
    // LCM / GCD word problem
    const pairs = [[6, 8], [8, 12], [9, 12], [12, 18], [15, 20], [10, 15], [14, 21]];
    const [a, b] = pick(pairs);
    const ans = lcm(a, b);
    const g = gcd(a, b);
    const opts = [String(ans), String(g), String(a * b), String(ans * 2)].filter((v, i, s) => s.indexOf(v) === i);
    while (opts.length < 4) opts.push(String(ans + opts.length * 4));
    return {
      id: `gen-g5-math-lcm-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 5', subject: 'Mathematics',
      strand: 'LCM & Divisibility', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `Two school bells ring at intervals of ${a} minutes and ${b} minutes. If they ring together at 8:00 a.m., after how many minutes will they next ring together (LCM)?`,
      options: opts.slice(0, 4), correctIndex: 0, correctAnswer: String(ans),
      explanation: `Find the Lowest Common Multiple (LCM) of ${a} and ${b}. Their LCM is ${ans} minutes.`
    };
  }
  if (mode === 1) {
    // Cuboid volume
    const l = randInt(5, 12), w = randInt(3, 8), h = randInt(2, 6);
    const vol = l * w * h;
    return {
      id: `gen-g5-math-vol-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 5', subject: 'Mathematics',
      strand: 'Volume of Cuboids', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
      prompt: `Calculate the volume (in cm³) of a rectangular chalk box measuring ${l} cm long, ${w} cm wide, and ${h} cm high.`,
      correctAnswer: String(vol), acceptedAnswers: [String(vol), `${vol} cm3`, `${vol} cm³`],
      explanation: `Volume = length × width × height = ${l} × ${w} × ${h} = ${vol} cm³.`
    };
  }
  if (mode === 2) {
    // Percentages of quantity
    const pct = pick([10, 20, 25, 50, 75]);
    const whole = pick([40, 80, 120, 200, 400, 800]);
    const ans = (pct * whole) / 100;
    const opts = [String(ans), ...makeUniqueNumericDistractors(ans, [10, -5, Math.round(ans / 2) || 4], 1)];
    return {
      id: `gen-g5-math-pct-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 5', subject: 'Mathematics',
      strand: 'Percentages', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `${name} scored ${pct}% in a ${whole}-mark county Mathematics practice paper. How many marks did ${name} score?`,
      options: opts, correctIndex: 0, correctAnswer: String(ans),
      explanation: `${pct}% of ${whole} = (${pct} / 100) × ${whole} = ${ans} marks.`
    };
  }
  // Speed = distance / time
  const speed = randInt(45, 90);
  const hours = randInt(2, 5);
  const dist = speed * hours;
  return {
    id: `gen-g5-math-spd-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 5', subject: 'Mathematics',
    strand: 'Speed, Distance & Time', type: 'numerical', difficulty: 'Challenge', maxMarks: 2,
    prompt: `A delivery lorry travels ${dist} km evenly in ${hours} hours between towns. What is its average speed in km/h?`,
    correctAnswer: String(speed), acceptedAnswers: [String(speed), `${speed} km/h`],
    explanation: `Average speed = Distance ÷ Time = ${dist} ÷ ${hours} = ${speed} km/h.`
  };
}

function genGrade6Math(index) {
  const mode = index % 4;
  const town = pick(TOWNS);
  const subjectChoice = index % 3 === 2 ? 'KPSEA Preparation' : 'Mathematics';
  if (mode === 0) {
    // Ratio sharing
    const r1 = randInt(2, 5), r2 = randInt(2, 5);
    const partSize = pick([200, 500, 1000, 1500]);
    const total = (r1 + r2) * partSize;
    const share1 = r1 * partSize;
    const share2 = r2 * partSize;
    const opts = [`KES ${share1.toLocaleString()}`, `KES ${share2.toLocaleString()}`, `KES ${Math.round(total / 2).toLocaleString()}`, `KES ${(share1 + partSize).toLocaleString()}`];
    if (r1 === r2) opts[1] = `KES ${(share1 + 500).toLocaleString()}`;
    return {
      id: `gen-g6-math-rat-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 6', subject: subjectChoice,
      strand: 'Ratios & Proportional Sharing (KPSEA)', type: index % 2 === 0 ? 'multiple-choice' : 'numerical',
      difficulty: 'Standard', maxMarks: 2,
      prompt: `Two cooperatives in ${town} share KES ${total.toLocaleString()} from maize sales in the ratio ${r1} : ${r2}. How much does the FIRST cooperative receive?`,
      options: opts, correctIndex: 0, correctAnswer: String(share1), acceptedAnswers: [String(share1), share1.toLocaleString(), `KES ${share1}`, `KES ${share1.toLocaleString()}`],
      explanation: `Total ratio parts = ${r1} + ${r2} = ${r1 + r2}. One part = ${total} ÷ ${r1 + r2} = KES ${partSize}. First share = ${r1} × ${partSize} = KES ${share1.toLocaleString()}.`
    };
  }
  if (mode === 1) {
    // Percentage profit
    const bp = pick([400, 500, 800, 1000, 1200, 2000]);
    const pct = pick([10, 15, 20, 25, 30]);
    const sp = bp + Math.round((bp * pct) / 100);
    return {
      id: `gen-g6-math-prof-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 6', subject: subjectChoice,
      strand: 'Commercial Arithmetic: Profit %', type: 'numerical', difficulty: 'Challenge', maxMarks: 2,
      prompt: `A trader bought a sack of beans for KES ${bp} and sold it for KES ${sp}. Calculate the percentage profit made.`,
      correctAnswer: String(pct), acceptedAnswers: [String(pct), `${pct}%`],
      explanation: `Profit = ${sp} - ${bp} = KES ${sp - bp}. Profit % = (${sp - bp} ÷ ${bp}) × 100 = ${pct}%.`
    };
  }
  if (mode === 2) {
    // Area of triangle
    const b = randInt(4, 15) * 2;
    const h = randInt(5, 16);
    const area = Math.round(0.5 * b * h);
    const opts = [`${area} cm²`, `${b * h} cm²`, `${area + b} cm²`, `${b + h} cm²`];
    return {
      id: `gen-g6-math-tri-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 6', subject: subjectChoice,
      strand: 'Geometry: Area of Triangles', type: 'multiple-choice', difficulty: 'Standard', maxMarks: 2,
      prompt: `Find the area of a right-angled triangular flower bed with base ${b} cm and height ${h} cm.`,
      options: opts, correctIndex: 0, correctAnswer: `${area} cm²`,
      explanation: `Area of triangle = 1/2 × base × height = 1/2 × ${b} × ${h} = ${area} cm².`
    };
  }
  // Mean (exact integer guaranteed)
  const baseMean = randInt(60, 82);
  const d1 = randInt(2, 8), d2 = randInt(3, 10);
  const scores = [baseMean - d1, baseMean + d1, baseMean - d2, baseMean + d2, baseMean];
  return {
    id: `gen-g6-math-mean-${Date.now()}-${randInt(100,999)}`, grade: 'Grade 6', subject: subjectChoice,
    strand: 'Data Handling: Mean', type: 'numerical', difficulty: 'Standard', maxMarks: 2,
    prompt: `Five learners in a study club scored the following marks in a test: ${scores.join(', ')}. Calculate their mean score.`,
    correctAnswer: String(baseMean), acceptedAnswers: [String(baseMean)],
    explanation: `Add all 5 scores (${scores.reduce((s, x) => s + x, 0)}) and divide by 5 = ${baseMean}.`
  };
}

const PRIMARY_PROCEDURAL_GENERATORS = [
  { grade: 'Grade 1', subject: 'Mathematical Activities', fn: genGrade1Math },
  { grade: 'Grade 2', subject: 'Mathematical Activities', fn: genGrade2Math },
  { grade: 'Grade 3', subject: 'Mathematical Activities', fn: genGrade3Math },
  { grade: 'Grade 4', subject: 'Mathematics', fn: genGrade4Math },
  { grade: 'Grade 5', subject: 'Mathematics', fn: genGrade5Math },
  { grade: 'Grade 6', subject: 'Mathematics', fn: genGrade6Math },
  { grade: 'Grade 6', subject: 'KPSEA Preparation', fn: genGrade6Math }
];

module.exports = {
  PRIMARY_CURATED_QUESTIONS,
  PRIMARY_PROCEDURAL_GENERATORS
};

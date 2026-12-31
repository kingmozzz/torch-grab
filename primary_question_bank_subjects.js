/**
 * Myro Educational Platform — Central Kenyan CBC Primary Non-Maths Question Bank (Grades 1–5)
 *
 * Covers ALL official KICD Learning Areas across Grades 1–5:
 * - English Language Activities / English (G1–G5)
 * - Kiswahili Language Activities / Kiswahili (G1–G5)
 * - Environmental Activities (G1–G3) & Science and Technology (G4–G5)
 * - Creative Activities (G1–G3) & Creative Arts (G4–G5)
 * - Religious Education (G1–G5)
 * - Agriculture and Nutrition (G4–G5)
 * - Social Studies (G4–G5)
 */
'use strict';

function q(gradeNum, subjectKey, subjectName, idSuffix, topic, topicSlug, kicdRef, difficulty, questionType, prompt, payload, correctAnswer, hint, explanation, visual = null) {
  return {
    id: `pq-g${gradeNum}-${subjectKey.replace(/^g\d-/, '')}-${idSuffix}`,
    grade: `Grade ${gradeNum}`,
    gradeNum,
    subjectKey,
    subjectName,
    topic,
    topicSlug,
    learningObjective: `KICD Grade ${gradeNum} ${subjectName}: ${topic}`,
    kicdRef,
    difficulty,
    questionType,
    prompt,
    visual,
    payload,
    correctAnswer,
    hint,
    explanation,
    xpValue: 4 + gradeNum,
    starWeight: 1
  };
}

function buildEnglishQuestions() {
  const list = [];

  // --- GRADE 1 ENGLISH (Word Builder, Matching, Sorting, Phonics, Stories) ---
  const g1Words = [
    ['CAT', ['C', 'T', 'A', 'M'], 'A furry pet that says meow!'],
    ['SUN', ['N', 'S', 'U', 'P'], 'It shines brightly in the daytime sky!'],
    ['DOG', ['G', 'D', 'O', 'B'], 'A friendly animal that guards the home!'],
    ['HEN', ['E', 'H', 'N', 'T'], 'A farm bird that lays eggs!'],
    ['CUP', ['P', 'C', 'U', 'S'], 'We drink warm tea or milk from it!'],
    ['BUS', ['S', 'B', 'U', 'R'], 'A big vehicle that takes learners to school!'],
    ['PEN', ['N', 'P', 'E', 'D'], 'We use it to write neatly in our book!'],
    ['MAT', ['T', 'M', 'A', 'K'], 'We sit on this woven floor cover!']
  ];
  g1Words.forEach(([word, tiles, clue], i) => {
    list.push(q(1, 'g1-english', 'English Language Activities', `wb-${i + 1}`, 'Letter Sounds & Word Building', 'phonics-words', 'KICD-G1-ENG-1.1', i < 4 ? 'foundation' : 'developing', 'word-builder',
      `Build the word: ${clue}`, { targetWord: word, tiles }, word,
      `Sound out the first letter of "${word[0]}..." and tap the letters in order!`,
      `Great spelling! ${word.split('').join(' - ')} spells ${word}!`, { kind: 'book', count: 1, layout: 'single' }));
  });

  const g1EngMcq = [
    ['Which letter sound starts the word MANGO?', ['M', 'S', 'T'], 'M', 'Say "Mmm-mango" slowly!', '"Mango" starts with the /m/ sound — letter M!'],
    ['Which letter sound starts the word BANANA?', ['B', 'K', 'P'], 'B', 'Listen to the start of "B-banana"!', '"Banana" begins with letter B!'],
    ['Which letter sound starts the word ZEBRA?', ['Z', 'L', 'R'], 'Z', 'Zzz-zebra starts with the last letter of the alphabet!', '"Zebra" begins with letter Z!'],
    ['One mango, two ________.', ['mangos', 'mangoes', 'mango'], 'mangoes', 'When there is more than one mango, we add -es!', 'The plural of mango is mangoes!'],
    ['One book, three ________.', ['book', 'books', 'bookes'], 'books', 'Add -s to show more than one book!', 'One book, three books!'],
    ['What is the opposite of BIG?', ['Tall', 'Small', 'Fast'], 'Small', 'An elephant is big; a tiny ant is...', 'Small is the opposite of big!'],
    ['What is the opposite of HOT?', ['Cold', 'Warm', 'Bright'], 'Cold', 'Ice water feels the opposite of hot tea!', 'Cold is the opposite of hot!'],
    ['Read: "Amina has a red bag. She walks to school." What colour is Amina’s bag?', ['Blue', 'Red', 'Green'], 'Red', 'Look closely at the first sentence!', 'The story says: "Amina has a red bag."'],
    ['Read: "Kobe feeds his brown goat every morning." Which animal does Kobe feed?', ['A goat', 'A lion', 'A duck'], 'A goat', 'Re-read the animal name in the sentence!', 'Kobe feeds his brown goat every morning!'],
    ['Which word names a PERSON?', ['Teacher', 'Chair', 'Mango'], 'Teacher', 'Think about who helps you learn in class!', 'A teacher is a person; a chair and a mango are things!'],
    ['Choose the polite word when someone helps you:', ['Thank you', 'Go away', 'Move'], 'Thank you', 'We say this warm phrase to show gratitude!', 'Saying "Thank you" shows kindness and good manners!'],
    ['Which word rhymes with CAT?', ['Hat', 'Dog', 'Sun'], 'Hat', 'Listen to the ending sound "-at"!', 'Cat and hat both end with the "-at" sound!']
  ];
  g1EngMcq.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(1, 'g1-english', 'English Language Activities', `mcq-${i + 1}`, i < 5 ? 'Letter Sounds & Word Building' : 'Naming Words, Opposites & Short Stories', i < 5 ? 'phonics-words' : 'stories-opposites', 'KICD-G1-ENG-1.2', i < 6 ? 'foundation' : 'developing', 'mcq',
      prompt, { options }, ans, hint, exp, { kind: 'book', count: 1, layout: 'single' }));
  });

  list.push(
    q(1, 'g1-english', 'English Language Activities', 'match-opp', 'Naming Words, Opposites & Short Stories', 'stories-opposites', 'KICD-G1-ENG-1.3', 'foundation', 'matching',
      'Match each word to its opposite!', { pairs: [{ left: 'Day', right: 'Night' }, { left: 'Happy', right: 'Sad' }, { left: 'Up', right: 'Down' }] },
      JSON.stringify({ 0: 'Night', 1: 'Sad', 2: 'Down' }), 'Think about the sun (day) and the stars (night)!', 'Day/Night, Happy/Sad, and Up/Down are opposite pairs!'),
    q(1, 'g1-english', 'English Language Activities', 'sort-an', 'Naming Words, Opposites & Short Stories', 'stories-opposites', 'KICD-G1-ENG-1.4', 'developing', 'sorting',
      'Sort each word into Animals or Classroom Things!', {
        buckets: [{ id: 'animal', label: 'Animals' }, { id: 'class', label: 'Classroom Things' }],
        items: [{ id: 'goat', label: 'Goat', bucket: 'animal' }, { id: 'pencil', label: 'Pencil', bucket: 'class' }, { id: 'cow', label: 'Cow', bucket: 'animal' }, { id: 'desk', label: 'Desk', bucket: 'class' }]
      }, JSON.stringify({ goat: 'animal', pencil: 'class', cow: 'animal', desk: 'class' }),
      'Which ones are living animals and which ones do we use at school?', 'Goat and cow are animals; pencil and desk are classroom things!')
  );

  // --- GRADE 2 ENGLISH ---
  const g2Words = [
    ['MANGO', ['O', 'M', 'G', 'A', 'N'], 'A sweet yellow Kenyan fruit!'],
    ['ZEBRA', ['A', 'Z', 'B', 'E', 'R'], 'A striped wild animal in Nairobi National Park!'],
    ['WATER', ['R', 'W', 'T', 'A', 'E'], 'We drink it every day to stay healthy!'],
    ['PLANT', ['T', 'P', 'A', 'L', 'N'], 'It grows roots, a stem, and green leaves!']
  ];
  g2Words.forEach(([word, tiles, clue], i) => {
    list.push(q(2, 'g2-english', 'English Language Activities', `wb-${i + 1}`, 'Phonics Blends & Spelling', 'phonics-spelling', 'KICD-G2-ENG-1.1', 'foundation', 'word-builder',
      `Spell this 5-letter word: ${clue}`, { targetWord: word, tiles }, word,
      `Say the word slowly and listen to each letter sound starting with "${word[0]}"!`,
      `Awesome spelling! ${word} is spelled ${word.split('').join('-')}.`));
  });

  const g2Eng = [
    ['Choose the correct plural: One box, two ________.', ['boxs', 'boxes', 'boxies', 'box'], 'boxes', 'Words ending in -x take -es in the plural!', 'Box becomes boxes (add -es).'],
    ['Choose the correct plural: One baby, many ________.', ['babys', 'babies', 'babyes', 'babi'], 'babies', 'Change the -y to -ies!', 'Baby becomes babies.'],
    ['Fill in the past tense: Yesterday, Juma ________ to the market with his mother.', ['walk', 'walked', 'walking', 'walks'], 'walked', '"Yesterday" means it already happened — add -ed!', 'Walked is the past tense of walk.'],
    ['Fill in the pronoun: "Wanjiku loves reading. ________ reads every evening."', ['He', 'She', 'It', 'They'], 'She', 'Wanjiku is one girl, so which pronoun fits?', '"She" refers to Wanjiku.'],
    ['Which sentence has the correct capital letter and full stop?', ['nairobi is in kenya', 'Nairobi is in Kenya.', 'nairobi is in Kenya', 'Nairobi is in kenya'], 'Nairobi is in Kenya.', 'Names of cities and countries always begin with capital letters!', 'Sentences start with a capital letter, proper nouns are capitalised, and statements end with a full stop.'],
    ['Read: "On Saturday, Baraka and his sister planted five avocado trees near the fence." When did they plant the trees?', ['On Monday', 'On Friday', 'On Saturday', 'On Sunday'], 'On Saturday', 'Check the first two words of the sentence!', 'The passage states they planted them on Saturday.'],
    ['Which word is an ACTION word (verb)?', ['Run', 'Mango', 'Yellow', 'Chair'], 'Run', 'Which word shows something you can DO?', '"Run" is an action word (verb).'],
    ['Which word describes a noun (adjective)?', ['Sweet', 'Jump', 'Table', 'Quickly'], 'Sweet', 'Think: "a _____ orange"!', '"Sweet" describes how the orange tastes, so it is an adjective.'],
    ['Choose the right word: "There ________ four giraffes near the acacia tree."', ['is', 'are', 'am', 'was'], 'are', 'Four giraffes is MORE than one!', 'We use "are" with plural nouns like four giraffes.'],
    ['What is a word that means the SAME as "happy"?', ['Glad', 'Angry', 'Tired', 'Small'], 'Glad', 'Which word also means feeling joyful?', '"Glad" and "happy" have similar meanings.'],
    ['Choose the correct word: "Please put your books ________ the desk."', ['on', 'eat', 'tall', 'run'], 'on', 'Which small word shows position?', '"On" shows where the books are placed.'],
    ['Which sound begins the word "CHAIR"?', ['ch', 'sh', 'th', 'br'], 'ch', 'Listen to the first two letters working together in "ch-air"!', '"Chair" begins with the digraph "ch".']
  ];
  g2Eng.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(2, 'g2-english', 'English Language Activities', `mcq-${i + 1}`, i < 6 ? 'Grammar, Plurals & Tenses' : 'Reading Stories & Vocabulary', i < 6 ? 'grammar-tenses' : 'reading-vocab', 'KICD-G2-ENG-2.1', i < 6 ? 'foundation' : 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });

  list.push(
    q(2, 'g2-english', 'English Language Activities', 'match-1', 'Reading Stories & Vocabulary', 'reading-vocab', 'KICD-G2-ENG-2.2', 'developing', 'matching',
      'Match each animal to its young one!', { pairs: [{ left: 'Cow', right: 'Calf' }, { left: 'Goat', right: 'Kid' }, { left: 'Hen', right: 'Chick' }] },
      JSON.stringify({ 0: 'Calf', 1: 'Kid', 2: 'Chick' }), 'Think about the baby animals we see on Kenyan farms!', 'A baby cow is a calf, a baby goat is a kid, and a baby hen is a chick!'),
    q(2, 'g2-english', 'English Language Activities', 'sort-1', 'Grammar, Plurals & Tenses', 'grammar-tenses', 'KICD-G2-ENG-2.3', 'developing', 'sorting',
      'Sort each word into Naming Words (Nouns) or Action Words (Verbs)!', {
        buckets: [{ id: 'noun', label: 'Naming Words (Nouns)' }, { id: 'verb', label: 'Action Words (Verbs)' }],
        items: [{ id: 'jump', label: 'Jump', bucket: 'verb' }, { id: 'basket', label: 'Basket', bucket: 'noun' }, { id: 'sing', label: 'Sing', bucket: 'verb' }, { id: 'school', label: 'School', bucket: 'noun' }]
      }, JSON.stringify({ jump: 'verb', basket: 'noun', sing: 'verb', school: 'noun' }),
      'Can you DO it? Then it is an action word (verb)!', 'Jump and sing are verbs; basket and school are nouns!')
  );

  // --- GRADE 3 ENGLISH ---
  const g3Eng = [
    ['Choose the correct past tense: "Last week, our class ________ the Nairobi Animal Orphanage."', ['visit', 'visited', 'visiting', 'visits'], 'visited', '"Last week" tells us to use past tense.', 'Visited is the past tense of visit.'],
    ['Choose the correct punctuation mark: "Where did you buy those fresh pineapples__"', ['.', '?', '!', ','], '?', 'This sentence is asking a question!', 'Questions always end with a question mark (?).'],
    ['Which sentence uses the joining word "because" correctly?', ['I carried an umbrella because it was raining.', 'Because raining umbrella I carried.', 'I carried because an umbrella raining.', 'Umbrella because I carried rain.'], 'I carried an umbrella because it was raining.', '"Because" gives the reason why something happened.', 'Carrying an umbrella happened for the reason that it was raining.'],
    ['Identify the ADJECTIVE in: "The tall giraffe ate green leaves."', ['ate', 'giraffe', 'tall', 'leaves'], 'tall', 'Which word describes the giraffe?', '"Tall" (and "green") are adjectives describing nouns.'],
    ['What is the plural of "child"?', ['childs', 'children', 'childes', 'childrens'], 'children', '"Child" has an irregular plural!', 'One child, many children.'],
    ['What is the plural of "leaf"?', ['leafs', 'leaves', 'leafes', 'leavs'], 'leaves', 'Change -f to -ves!', 'Leaf becomes leaves.'],
    ['Read: "River Tana is the longest river in Kenya. Many farmers use its water to irrigate crops like rice and bananas." How do farmers use River Tana?', ['To grow crops through irrigation', 'To ski on ice', 'To build aeroplanes', 'To dig gold'], 'To grow crops through irrigation', 'Look at the second sentence in the passage.', 'Farmers use water from River Tana to irrigate crops such as rice and bananas.'],
    ['Choose the antonym (opposite) of "polite":', ['Kind', 'Rude', 'Quiet', 'Neat'], 'Rude', 'What is the opposite of having good manners?', '"Rude" is the opposite of "polite".'],
    ['Choose the synonym (similar meaning) of "huge":', ['Tiny', 'Enormous', 'Short', 'Soft'], 'Enormous', 'Which word also means very, very big?', '"Enormous" means very big, just like "huge".'],
    ['Fill in the blank: "Tomorrow, we ________ plant trees at school."', ['will', 'was', 'were', 'did'], 'will', '"Tomorrow" is in the future!', 'We use "will" for future actions.'],
    ['Which word is spelled CORRECTLY?', ['Frend', 'Friend', 'Freind', 'Frind'], 'Friend', 'Remember: "i" before "e" in fr-i-end!', 'The correct spelling is "friend".'],
    ['Read: "Zuri finished her homework early, so she had time to draw Mount Kenya." Why did Zuri have time to draw?', ['She finished her homework early', 'She forgot her books', 'It was midnight', 'School was closed'], 'She finished her homework early', 'Read the first part of the sentence!', 'Finishing her homework early gave Zuri time to draw.']
  ];
  g3Eng.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(3, 'g3-english', 'English Language Activities', `mcq-${i + 1}`, i < 6 ? 'Grammar, Punctuation & Plurals' : 'Comprehension & Vocabulary', i < 6 ? 'grammar-punctuation' : 'comprehension-vocab', 'KICD-G3-ENG-2.1', i < 5 ? 'foundation' : 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(3, 'g3-english', 'English Language Activities', 'sa-1', 'Grammar, Punctuation & Plurals', 'grammar-punctuation', 'KICD-G3-ENG-2.2', 'developing', 'short-answer',
      'Type the plural of the word "mango".', { placeholder: 'Type plural word', acceptedAnswers: ['mangoes'] }, 'mangoes',
      'Words ending in -o like mango often add -es!', 'One mango, many mangoes.'),
    q(3, 'g3-english', 'English Language Activities', 'sa-2', 'Grammar, Punctuation & Plurals', 'grammar-punctuation', 'KICD-G3-ENG-2.2', 'developing', 'short-answer',
      'Type the past tense of the verb "go" (Yesterday I _____ to Kisumu).', { placeholder: 'Type past tense', acceptedAnswers: ['went'] }, 'went',
      'It is an irregular verb starting with "w"!', 'The past tense of "go" is "went".'),
    q(3, 'g3-english', 'English Language Activities', 'match-1', 'Comprehension & Vocabulary', 'comprehension-vocab', 'KICD-G3-ENG-2.3', 'developing', 'matching',
      'Match each word to its synonym (similar meaning)!', { pairs: [{ left: 'Fast', right: 'Quick' }, { left: 'Brave', right: 'Courageous' }, { left: 'Begin', right: 'Start' }] },
      JSON.stringify({ 0: 'Quick', 1: 'Courageous', 2: 'Start' }), 'Think of which two words could replace each other in a sentence.', 'Fast/Quick, Brave/Courageous, and Begin/Start are synonym pairs!'),
    q(3, 'g3-english', 'English Language Activities', 'sort-1', 'Grammar, Punctuation & Plurals', 'grammar-punctuation', 'KICD-G3-ENG-2.4', 'challenge', 'sorting',
      'Sort each word into Verbs (Actions) or Adjectives (Describing words)!', {
        buckets: [{ id: 'verb', label: 'Verbs (Actions)' }, { id: 'adj', label: 'Adjectives (Describing)' }],
        items: [{ id: 'bright', label: 'Bright', bucket: 'adj' }, { id: 'harvest', label: 'Harvest', bucket: 'verb' }, { id: 'gentle', label: 'Gentle', bucket: 'adj' }, { id: 'climb', label: 'Climb', bucket: 'verb' }]
      }, JSON.stringify({ bright: 'adj', harvest: 'verb', gentle: 'adj', climb: 'verb' }),
      'Adjectives describe how something looks or feels; verbs show an action.', 'Harvest and climb are verbs; bright and gentle are adjectives.')
  );

  // --- GRADE 4 ENGLISH ---
  const g4Eng = [
    ['Choose the best conjunction: "We wanted to play football, ________ heavy rain started falling."', ['and', 'but', 'or', 'so'], 'but', 'The second part contrasts with the first part!', '"But" joins two contrasting ideas.'],
    ['Identify the ADVERB in: "The athlete from Eldoret ran swiftly across the finish line."', ['athlete', 'Eldoret', 'swiftly', 'finish'], 'swiftly', 'An adverb tells HOW the verb happened — many end in -ly!', '"Swiftly" describes how the athlete ran.'],
    ['Which sentence uses an apostrophe for possession correctly?', ['The pupils book is neat.', "The pupil's book is neat.", "The pupils's book is neat.", "The pupil book's is neat."], "The pupil's book is neat.", 'One pupil owns the book -> add ’s!', "Use pupil's to show the book belongs to one pupil."],
    ['Read: "Lake Naivasha is a freshwater lake in Kenya’s Rift Valley. Hippos rest in its cool waters while fish eagles hunt from tall acacia trees." Why is Lake Naivasha important to wildlife?', ['It provides freshwater habitat and food for animals like hippos and birds', 'It is made of salt water', 'It has no trees around it', 'It is a desert'], 'It provides freshwater habitat and food for animals like hippos and birds', 'Look closely at what both sentences say about the lake and animals.', 'The passage explains that hippos rest in its freshwater and fish eagles hunt from nearby acacia trees.'],
    ['Choose the correct comparative form: "Mount Kenya is ________ than Mount Longonot."', ['high', 'higher', 'highest', 'more high'], 'higher', 'Comparing TWO mountains uses the -er form!', 'Higher compares two heights: Mount Kenya vs Mount Longonot.'],
    ['Choose the correct superlative: "That was the ________ story in the whole library."', ['exciting', 'more exciting', 'most exciting', 'excitingest'], 'most exciting', 'For a long adjective comparing 3 or more items, use "most"!', '"Most exciting" is the superlative form.'],
    ['Which word is a PREPOSITION in: "The kitten hid under the wooden bench."', ['kitten', 'hid', 'under', 'wooden'], 'under', 'Which word shows the position of the kitten?', '"Under" is a preposition showing place.'],
    ['What does the word "conserve" mean in: "We must conserve water during the dry season."?', ['Waste carelessly', 'Protect and use carefully without wasting', 'Boil every drop', 'Pour away'], 'Protect and use carefully without wasting', 'Think about what you should do when water is scarce!', 'To conserve means to save and use resources responsibly.'],
    ['Choose the correct verb agreement: "Neither Amina nor her brothers ________ late for assembly."', ['is', 'are', 'was', 'be'], 'are', 'With "neither... nor...", the verb agrees with the nearer subject ("brothers" = plural)!', '"Brothers" is plural, so "are" is correct.'],
    ['Select the correctly punctuated direct speech:', ['Mama said, "Wash your hands before eating."', 'Mama said "Wash your hands before eating"', 'Mama said, Wash your hands before eating.', '"Mama said," Wash your hands before eating.'], 'Mama said, "Wash your hands before eating."', 'Spoken words go inside quotation marks after a comma!', 'Direct speech uses a comma before opening quotation marks and a full stop inside.'],
    ['What is the prefix in the word "unhappy" and what does it mean?', ['un- meaning "not"', '-py meaning "very"', 'ha- meaning "always"', 'un- meaning "again"'], 'un- meaning "not"', 'How does adding "un-" change "happy"?', 'The prefix "un-" means "not", so unhappy means not happy.'],
    ['Which sentence is in the PAST CONTINUOUS tense?', ['They were planting maize when it rained.', 'They plant maize every April.', 'They will plant maize tomorrow.', 'They planted maize yesterday.'], 'They were planting maize when it rained.', 'Look for "was/were + verb-ing"!', '"Were planting" shows an ongoing action in the past.']
  ];
  g4Eng.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(4, 'g4-english', 'English', `mcq-${i + 1}`, i < 6 ? 'Grammar, Conjunctions & Comprehension' : 'Vocabulary, Prefixes & Sentence Structure', i < 6 ? 'grammar-comprehension' : 'vocab-structure', 'KICD-G4-ENG-2.1', i < 5 ? 'developing' : 'challenge', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(4, 'g4-english', 'English', 'sa-1', 'Vocabulary, Prefixes & Sentence Structure', 'vocab-structure', 'KICD-G4-ENG-2.2', 'developing', 'short-answer',
      'Add the prefix "re-" to "write" to form a word meaning "write again".', { placeholder: 'Type the word', acceptedAnswers: ['rewrite'] }, 'rewrite',
      'Join "re" + "write" with no space!', '"Rewrite" means to write again.'),
    q(4, 'g4-english', 'English', 'match-1', 'Vocabulary, Prefixes & Sentence Structure', 'vocab-structure', 'KICD-G4-ENG-2.3', 'developing', 'matching',
      'Match each prefix to its meaning!', { pairs: [{ left: 'un- (unkind)', right: 'Not' }, { left: 're- (rebuild)', right: 'Again' }, { left: 'pre- (preview)', right: 'Before' }] },
      JSON.stringify({ 0: 'Not', 1: 'Again', 2: 'Before' }), 'Think about what "rebuild" and "preview" mean!', 'un- means not, re- means again, and pre- means before.'),
    q(4, 'g4-english', 'English', 'sort-1', 'Grammar, Conjunctions & Comprehension', 'grammar-comprehension', 'KICD-G4-ENG-2.4', 'challenge', 'sorting',
      'Sort each word into Adverbs or Prepositions!', {
        buckets: [{ id: 'adv', label: 'Adverbs (How/When)' }, { id: 'prep', label: 'Prepositions (Place/Relation)' }],
        items: [{ id: 'carefully', label: 'Carefully', bucket: 'adv' }, { id: 'between', label: 'Between', bucket: 'prep' }, { id: 'quietly', label: 'Quietly', bucket: 'adv' }, { id: 'beneath', label: 'Beneath', bucket: 'prep' }]
      }, JSON.stringify({ carefully: 'adv', between: 'prep', quietly: 'adv', beneath: 'prep' }),
      'Words ending in -ly describing how an action happens are adverbs.', 'Carefully and quietly are adverbs; between and beneath are prepositions.')
  );

  // --- GRADE 5 ENGLISH ---
  const g5Eng = [
    ['Read: "Solar panels installed on rural school roofs in Turkana turn bright sunshine into clean electricity, helping learners read even after sunset." What is the MAIN idea of this passage?', ['Solar energy brings clean, reliable power to rural Kenyan schools', 'Turkana has too much rain', 'Learners should never read after sunset', 'Roofs are only for storing panels'], 'Solar energy brings clean, reliable power to rural Kenyan schools', 'Ask: what single sentence summarises the whole paragraph?', 'The passage centres on how solar panels convert sunlight into clean electricity for rural schools.'],
    ['Convert to PASSIVE voice: "The Grade 5 prefects cleaned the library."', ['The library was cleaned by the Grade 5 prefects.', 'The library cleans the Grade 5 prefects.', 'The Grade 5 prefects are cleaning the library.', 'The library is clean yesterday.'], 'The library was cleaned by the Grade 5 prefects.', 'Make the object ("The library") the new subject and keep the past tense!', 'Past simple passive uses "was + past participle" -> "was cleaned".'],
    ['Choose the correct relative pronoun: "The farmer ________ grew those organic mangoes won a county award."', ['which', 'who', 'whose', 'where'], 'who', 'We are referring to a PERSON (the farmer)!', '"Who" is used for people.'],
    ['Which sentence uses a SIMILE?', ['The runner was as fast as a cheetah.', 'The wind whispered secrets.', 'The classroom is a beehive.', 'Rain fell on the iron roof.'], 'The runner was as fast as a cheetah.', 'A simile compares two things using "as... as" or "like"!', '"As fast as a cheetah" is a simile.'],
    ['Which sentence uses PERSONIFICATION?', ['The dry leaves danced across the compound.', 'She is as brave as a lion.', 'He bought three mangoes.', 'Mount Kenya is very tall.'], 'The dry leaves danced across the compound.', 'Personification gives human actions to non-human things!', 'Leaves cannot literally dance — giving them a human action is personification.'],
    ['Choose the correct homophone: "We walked down the path to ________ the head teacher."', ['meat', 'meet', 'mete', 'mitt'], 'meet', 'Which spelling means to greet or see someone?', '"Meet" means to encounter; "meat" is food.'],
    ['Identify the collective noun: "A ________ of elephants walked peacefully across Amboseli."', ['flock', 'herd', 'swarm', 'pride'], 'herd', 'Lions are a pride, birds are a flock, and elephants are a...', 'A group of elephants is called a herd.'],
    ['Choose the correct preposition: "Esther is very good ________ solving multi-step word problems."', ['in', 'at', 'on', 'with'], 'at', 'The standard English collocation is "good ___ doing something"!', 'We say "good at" a skill or activity.'],
    ['Which word is an ANTONYM of "abundant" (plentiful)?', ['Scarce', 'Plenty', 'Rich', 'Generous'], 'Scarce', 'What means there is very little available?', '"Scarce" is the opposite of "abundant".'],
    ['Choose the sentence with ZERO grammatical errors:', ['Each of the pupils has a clean exercise book.', 'Each of the pupils have a clean exercise book.', 'Each of the pupil have clean books.', 'Each pupils has a clean exercise books.'], 'Each of the pupils has a clean exercise book.', '"Each" is ALWAYS singular -> use "has"!', '"Each of the pupils" takes the singular verb "has".'],
    ['Read: "Mombasa Port handles ships carrying tea, coffee, and machinery between Kenya and countries across the Indian Ocean." Which statement is TRUE according to the passage?', ['Mombasa Port connects Kenya to international sea trade', 'Mombasa Port is located on Lake Victoria', 'Only tea passes through Mombasa Port', 'Ships cannot reach Mombasa'], 'Mombasa Port connects Kenya to international sea trade', 'Check the ocean name and items listed in the sentence.', 'The passage states ships carry goods between Kenya and countries across the Indian Ocean.'],
    ['Choose the correct question tag: "You finished the science experiment, ________?"', ["didn't you", "don't you", 'did you', "weren't you"], "didn't you", 'Positive past statement ("finished") takes a negative past tag!', '"You finished..., didn\'t you?" is grammatically accurate.']
  ];
  g5Eng.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(5, 'g5-english', 'English', `mcq-${i + 1}`, i < 6 ? 'Comprehension, Figurative Language & Voice' : 'Advanced Grammar & Vocabulary', i < 6 ? 'comprehension-figurative' : 'advanced-grammar', 'KICD-G5-ENG-2.1', 'challenge', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(5, 'g5-english', 'English', 'sa-1', 'Advanced Grammar & Vocabulary', 'advanced-grammar', 'KICD-G5-ENG-2.2', 'challenge', 'short-answer',
      'Type the collective noun for a group of lions (e.g., "A _____ of lions").', { placeholder: 'One word', acceptedAnswers: ['pride'] }, 'pride',
      'It is the same word as feeling proud!', 'A group of lions is called a pride.'),
    q(5, 'g5-english', 'English', 'match-1', 'Comprehension, Figurative Language & Voice', 'comprehension-figurative', 'KICD-G5-ENG-2.3', 'challenge', 'matching',
      'Match each collective noun to its animal group!', { pairs: [{ left: 'Pride', right: 'Lions' }, { left: 'Flock', right: 'Birds / Sheep' }, { left: 'Swarm', right: 'Bees' }, { left: 'Herd', right: 'Elephants / Cattle' }] },
      JSON.stringify({ 0: 'Lions', 1: 'Birds / Sheep', 2: 'Bees', 3: 'Elephants / Cattle' }), 'Think of Kenya’s wildlife reserves!', 'Pride of lions, flock of birds, swarm of bees, herd of elephants.')
  );

  return list;
}

function buildKiswahiliQuestions() {
  const list = [];

  // --- GRADE 1 KISWAHILI ---
  const g1KisWords = [
    ['MAMA', ['A', 'M', 'M', 'A'], 'Mzazi wa kike nyumbani!'],
    ['BABA', ['B', 'A', 'A', 'B'], 'Mzazi wa kiume nyumbani!'],
    ['KUKU', ['U', 'K', 'K', 'U'], 'Ndege wa nyumbani anayetaga mayai!'],
    ['PAKA', ['A', 'P', 'A', 'K'], 'Mnyama wa nyumbani anayekamata panya!'],
    ['MAJI', ['I', 'M', 'J', 'A'], 'Tunakunywa na kuoga kwa kitu hiki!'],
    ['SOKO', ['O', 'S', 'O', 'K'], 'Mahali tunaponunua matunda na mboga!']
  ];
  g1KisWords.forEach(([word, tiles, clue], i) => {
    list.push(q(1, 'g1-kiswahili', 'Kiswahili Language Activities', `wb-${i + 1}`, 'Silabi na Maneno Rahisi', 'silabi-maneno', 'KICD-G1-KIS-1.2', 'foundation', 'word-builder',
      `Unda neno la Kiswahili: ${clue}`, { targetWord: word, tiles }, word,
      `Anza na herufi "${word[0]}" kisha unganisha silabi!`,
      `Hongera! Neno sahihi ni ${word}.`));
  });

  const g1Kis = [
    ['Mtu akikuambia "Hujambo?", unajibu vipi?', ['Sijambo', 'Kwaheri', 'Asante'], 'Sijambo', 'Maamkizi ya "Hujambo" hujibiwa kwa neno linaloanza na "Si-"!', 'Jibu sahihi la "Hujambo?" ni "Sijambo!".'],
    ['Mtoto akimwamkia mzee "Shikamoo!", mzee hujibu vipi?', ['Marahaba', 'Habari', 'Lala salama'], 'Marahaba', 'Mzee hujibu kwa neno la heshima "Ma-..."!', 'Jibu la "Shikamoo" ni "Marahaba".'],
    ['Nambari 5 kwa Kiswahili inaitwaje?', ['Tatu', 'Tano', 'Saba'], 'Tano', 'Hesabu: moja, mbili, tatu, nne, ...', '5 kwa Kiswahili ni "tano"!'],
    ['Nambari 10 kwa Kiswahili inaitwaje?', ['Nane', 'Tisa', 'Kumi'], 'Kumi', 'Vidole vyote vya mikono miwili ni...', '10 kwa Kiswahili ni "kumi"!'],
    ['Neno "embe" kwa wingi ni lipi?', ['Maembe', 'Viembe', 'Waembe'], 'Maembe', 'Embe moja, mingi ni ma-...', 'Embe moja, maembe mengi!'],
    ['Mnyama gani hutupatia maziwa nyumbani?', ['Ng’ombe', 'Simba', 'Chura'], 'Ng’ombe', 'Mnyama huyu hufugwa shambani!', 'Ng’ombe hutupatia maziwa safi.'],
    ['Asubuhi tunapoamka tunamwamkiaje mzazi?', ['Habari za asubuhi', 'Lala salama', 'Usiku mwema'], 'Habari za asubuhi', 'Taja wakati wa mwanzo wa siku!', 'Asubuhi tunasema "Habari za asubuhi!".'],
    ['Kitu gani tunatumia kusoma darasani?', ['Kitabu', 'Jembe', 'Sufuria'], 'Kitabu', 'Kina kurasa na maneno!', 'Tunasoma kitabu darasani.'],
    ['Neno "mtoto" kwa wingi ni lipi?', ['Watoto', 'Mitoto', 'Vitoto'], 'Watoto', 'Mtu mmoja -> watu; mtoto mmoja -> ...', 'Wingi wa mtoto ni watoto!'],
    ['Tunda gani lina rangi ya njano likiwa limeiva?', ['Ndizi', 'Mawe', 'Kalamu'], 'Ndizi', 'Tunda tamu tunalomenya!', 'Ndizi iliyoiva ina rangi ya njano!']
  ];
  g1Kis.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(1, 'g1-kiswahili', 'Kiswahili Language Activities', `mcq-${i + 1}`, i < 4 ? 'Maamkizi na Nambari 1–20' : 'Wanyama, Umoja na Wingi', i < 4 ? 'maamkizi-nambari' : 'wanyama-wingi', 'KICD-G1-KIS-1.1', 'foundation', 'mcq',
      prompt, { options }, ans, hint, exp));
  });

  list.push(
    q(1, 'g1-kiswahili', 'Kiswahili Language Activities', 'match-1', 'Maamkizi na Nambari 1–20', 'maamkizi-nambari', 'KICD-G1-KIS-1.3', 'foundation', 'matching',
      'Oanisha kila neno la Kiswahili na maana yake!', { pairs: [{ left: 'Jua', right: 'Sun' }, { left: 'Mti', right: 'Tree' }, { left: 'Kitabu', right: 'Book' }] },
      JSON.stringify({ 0: 'Sun', 1: 'Tree', 2: 'Book' }), 'Fikiria jua angani na mti shambani!', 'Jua = Sun, Mti = Tree, Kitabu = Book!')
  );

  // --- GRADE 2 KISWAHILI ---
  const g2Kis = [
    ['Siku ipi huja mara baada ya Jumatatu?', ['Jumapili', 'Jumanne', 'Alhamisi', 'Ijumaa'], 'Jumanne', 'Sema siku za wiki: Jumatatu, ...', 'Jumanne huja baada ya Jumatatu.'],
    ['Wingi wa neno "kitabu" ni upi?', ['Mitabu', 'Vitabu', 'Matabu', 'Watabu'], 'Vitabu', 'Maneno ya KI- hubadilika kuwa VI-!', 'Kitabu kimoja, vitabu vingi.'],
    ['Wingi wa neno "mti" ni upi?', ['Wati', 'Miti', 'Viti', 'Mati'], 'Miti', 'Mti mmoja, mingi ni mi-...', 'Wingi wa mti ni miti.'],
    ['Kinyume cha neno "kubwa" ni kipi?', ['Ndefu', 'Ndogo', 'Nzuri', 'Safi'], 'Ndogo', 'Tembo ni mkubwa; sisimizi ni...', 'Kinyume cha kubwa ni ndogo.'],
    ['Kamilisha sentensi: "Mwalimu ________ wanafunzi darasani."', ['anafundisha', 'analala', 'anapika', 'anaogelea'], 'anafundisha', 'Mwalimu hufanya kazi gani darasani?', 'Mwalimu anafundisha wanafunzi darasani.'],
    ['Nambari 20 kwa Kiswahili ni ipi?', ['Kumi', 'Ishirini', 'Thelathini', 'Arobaini'], 'Ishirini', 'Kumi na kumi ni...', '20 kwa Kiswahili ni ishirini.'],
    ['Ni kiungo kipi cha mwili tunatumia kusikia?', ['Macho', 'Masikio', 'Pua', 'Miguu'], 'Masikio', 'Sauti huingia kupitia...', 'Tunatumia masikio kusikia.'],
    ['Ni nani anayepika chakula kitamu au kututunza nyumbani pamoja na familia?', ['Mzazi', 'Simba', 'Kiti', 'Gari'], 'Mzazi', 'Chagua neno linalotaja mtu!', 'Mzazi hutunza familia nyumbani.'],
    ['Wingi wa "kijiko" ni upi?', ['Mijiko', 'Vijiko', 'Majiko', 'Wajiko'], 'Vijiko', 'KI- -> VI-!', 'Kijiko kimoja, vijiko vingi.'],
    ['Mwezi wa kwanza wa mwaka ni upi?', ['Desemba', 'Januari', 'Juni', 'Agosti'], 'Januari', 'Mwaka huanza na mwezi gani?', 'Januari ni mwezi wa kwanza wa mwaka.']
  ];
  g2Kis.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(2, 'g2-kiswahili', 'Kiswahili Language Activities', `mcq-${i + 1}`, i < 5 ? 'Umoja, Wingi na Sentensi Fupi' : 'Siku, Miezi na Misamiati', i < 5 ? 'umoja-wingi' : 'siku-misamiati', 'KICD-G2-KIS-1.1', 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(2, 'g2-kiswahili', 'Kiswahili Language Activities', 'match-1', 'Umoja, Wingi na Sentensi Fupi', 'umoja-wingi', 'KICD-G2-KIS-1.2', 'developing', 'matching',
      'Oanisha umoja na wingi wake!', { pairs: [{ left: 'Kiti', right: 'Viti' }, { left: 'Mtoto', right: 'Watoto' }, { left: 'Embe', right: 'Maembe' }] },
      JSON.stringify({ 0: 'Viti', 1: 'Watoto', 2: 'Maembe' }), 'Kiti -> Viti, Mtoto -> Watoto, Embe -> Maembe!', 'Kila jozi ina umoja upande wa kushoto na wingi kulia.'),
    q(2, 'g2-kiswahili', 'Kiswahili Language Activities', 'wb-1', 'Siku, Miezi na Misamiati', 'siku-misamiati', 'KICD-G2-KIS-1.3', 'foundation', 'word-builder',
      'Unda neno la Kiswahili linalomaanisha SCHOOL:', { targetWord: 'SHULE', tiles: ['E', 'S', 'U', 'H', 'L'] }, 'SHULE',
      'Anza na silabi "SHU-"!', 'SHULE maana yake ni school!')
  );

  // --- GRADE 3 KISWAHILI ---
  const g3Kis = [
    ['Sentensi "Juma alisoma kitabu jana" iko katika wakati upi?', ['Wakati uliopita (-li-)', 'Wakati uliopo (-na-)', 'Wakati ujao (-ta-)', 'Wakati wa mazoea'], 'Wakati uliopita (-li-)', 'Angalia kiambishi "-li-" na neno "jana"!', 'Kiambishi "-li-" huonyesha wakati uliopita.'],
    ['Badilisha sentensi iwe katika wakati ujao: "Amina anapika ugali."', ['Amina alipika ugali.', 'Amina atapika ugali.', 'Amina hapiki ugali.', 'Amina amepika ugali.'], 'Amina atapika ugali.', 'Wakati ujao hutumia kiambishi "-ta-"!', '"Atapika" ni wakati ujao.'],
    ['Tegua kitendawili: "Nyumba yangu haina mlango."', ['Yai', 'Gari', 'Mti', 'Meza'], 'Yai', 'Kitu cheupe kinachotagwa na kuku — kimefungwa pande zote!', 'Jibu la kitendawili hiki ni YAI!'],
    ['Chagua neno la ngeli ya KI-VI:', ['Kitanda', 'Mkulima', 'Nyumba', 'Maji'], 'Kitanda', 'Angalia neno linaloanza na KI- (wingi: vitanda)!', 'Kitanda / vitanda liko katika ngeli ya KI-VI.'],
    ['Chagua kiwakilishi sahihi: "________ tunapenda mazingira safi."', ['Mimi', 'Sisi', 'Yeye', 'Wewe'], 'Sisi', 'Angalia "tu-" kwenye "tunapenda"!', '"Sisi" huambatana na "tu-" (Sisi tunapenda).'],
    ['Kinyume cha neno "usiku" ni kipi?', ['Mchana', 'Baridi', 'Giza', 'Joto'], 'Mchana', 'Jua linapowaka ni wakati upi?', 'Kinyume cha usiku ni mchana.'],
    ['Soma: "Kijiji cha Kwale kilipanda miti mingi ili kuzuia mmomonyoko wa udongo." Kwa nini walipanda miti?', ['Kuzuia mmomonyoko wa udongo', 'Kukata kuni zote', 'Kujenga bahari', 'Kuleta ukame'], 'Kuzuia mmomonyoko wa udongo', 'Soma sehemu ya pili ya sentensi!', 'Walipanda miti ili kuzuia mmomonyoko wa udongo.'],
    ['Wingi wa "mwanafunzi mzuri" ni upi?', ['Wanafunzi wazuri', 'Mianafunzi mizuri', 'Vianafunzi vizuri', 'Wanafunzi mzuri'], 'Wanafunzi wazuri', 'Badilisha nomino NA kivumishi kuwa wingi!', 'Mwanafunzi mzuri -> Wanafunzi wazuri.'],
    ['Neno lipi lina maana sawa na "rafiki"?', ['Sahibu', 'Adui', 'Mgeni', 'Mwizi'], 'Sahibu', 'Chagua neno la urafiki!', 'Sahibu ni kisawe cha rafiki.'],
    ['Chagua alama sahihi ya uakifishaji: "Je, umemaliza kazi yako__"', ['?', '.', ',', '!'], '?', 'Neno "Je," huonyesha swali!', 'Maswali humalizika kwa alama ya kiulizi (?).']
  ];
  g3Kis.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(3, 'g3-kiswahili', 'Kiswahili Language Activities', `mcq-${i + 1}`, i < 5 ? 'Nyakati, Ngeli na Vitendawili' : 'Ufahamu na Msamiati', i < 5 ? 'nyakati-ngeli' : 'ufahamu-msamiati', 'KICD-G3-KIS-2.1', 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(3, 'g3-kiswahili', 'Kiswahili Language Activities', 'match-1', 'Nyakati, Ngeli na Vitendawili', 'nyakati-ngeli', 'KICD-G3-KIS-2.2', 'developing', 'matching',
      'Oanisha kila kiambishi na wakati wake!', { pairs: [{ left: '-li- (alisoma)', right: 'Wakati uliopita' }, { left: '-na- (anasoma)', right: 'Wakati uliopo' }, { left: '-ta- (atasoma)', right: 'Wakati ujao' }] },
      JSON.stringify({ 0: 'Wakati uliopita', 1: 'Wakati uliopo', 2: 'Wakati ujao' }), 'li = jana, na = sasa, ta = kesho!', '-li- ni uliopita, -na- ni uliopo, -ta- ni ujao!'),
    q(3, 'g3-kiswahili', 'Kiswahili Language Activities', 'sa-1', 'Ufahamu na Msamiati', 'ufahamu-msamiati', 'KICD-G3-KIS-2.3', 'developing', 'short-answer',
      'Andika wingi wa neno "mti" (Herufi ndogo).', { placeholder: 'Andika jibu', acceptedAnswers: ['miti'] }, 'miti',
      'Mti mmoja, mingi ni...', 'Wingi wa mti ni miti.')
  );

  // --- GRADE 4 KISWAHILI ---
  const g4Kis = [
    ['Kamilisha methali: "Haraka haraka haina ________."', ['baraka', 'mboga', 'shule', 'maji'], 'baraka', 'Methali maarufu inayotuonya tusifanye mambo kwa pupa!', '"Haraka haraka haina baraka" hutufunza kuwa makini.'],
    ['Kamilisha methali: "Asiyesikia la mkuu huvunjika ________."', ['guu', 'kalamu', 'nyumba', 'meza'], 'guu', 'Neno fupi linalomaanisha mguu mkubwa!', 'Methali kamili: "Asiyesikia la mkuu huvunjika guu."'],
    ['Kanusha sentensi hii: "Mtoto anacheza uwanjani."', ['Mtoto hachezi uwanjani.', 'Mtoto alicheza uwanjani.', 'Mtoto atacheza uwanjani.', 'Watoto wanacheza uwanjani.'], 'Mtoto hachezi uwanjani.', 'Ukanushaji wa wakati uliopo hutumia "ha-" na mwisho "-i"!', 'Anacheza -> hachezi.'],
    ['Neno "polepole" katika "Kobe anatembea polepole" ni aina gani ya neno?', ['Kielezi', 'Nomino', 'Kivumishi', 'Kiunganishi'], 'Kielezi', 'Linatuambia JINSI kobe anavyotembea!', 'Kielezi hueleza jinsi tendo linavyofanyika.'],
    ['Chagua kivumishi katika sentensi: "Mkulima hodari alipata mavuno mengi."', ['hodari', 'alipata', 'Mkulima', 'alipanda'], 'hodari', 'Neno linalosifu mkulima ni lipi?', '"Hodari" (na "mengi") ni vivumishi.'],
    ['Soma: "Katika soko la Kongowea mjini Mombasa, wakulima huuza maembe, nazi na machungwa mapya." Soko la Kongowea liko mji gani?', ['Mombasa', 'Kisumu', 'Eldoret', 'Garissa'], 'Mombasa', 'Angalia jina la mji katika sentensi!', 'Soko la Kongowea liko mjini Mombasa.'],
    ['Wingi wa "shamba kubwa" (ngeli ya LI-YA) ni upi?', ['Mashamba makubwa', 'Vishamba vikubwa', 'Mishamba mikubwa', 'Washamba wakubwa'], 'Mashamba makubwa', 'Shamba moja -> mashamba...', 'Shamba kubwa -> Mashamba makubwa.'],
    ['Chagua kihusishi sahihi: "Kitabu kiko ________ ya meza."', ['juu', 'kula', 'nzuri', 'sana'], 'juu', 'Kihusishi huonyesha mahali kitu kilipo!', '"Juu ya meza" huonyesha mahali.'],
    ['Ni nini maana ya nahau "kupiga moyo konde"?', ['Kujipa ujasiri', 'Kulia sana', 'Kukimbia mbio', 'Kulala mapema'], 'Kujipa ujasiri', 'Mtu anapokuwa na kazi ngumu hujipa nguvu na...', 'Kupiga moyo konde maana yake ni kujipa ujasiri na subira.'],
    ['Chagua neno la adabu badala ya kusema mtu "amekula sana":', ['Ameshiba', 'Amelala', 'Amekimbia', 'Ameenda'], 'Ameshiba', 'Tunatumia neno gani la heshima?', '"Ameshiba" ni lugha ya adabu na heshima.']
  ];
  g4Kis.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(4, 'g4-kiswahili', 'Kiswahili', `mcq-${i + 1}`, i < 5 ? 'Methali, Ukanushaji na Aina za Maneno' : 'Ufahamu, Ngeli na Nahau', i < 5 ? 'methali-ukanushaji' : 'ufahamu-ngeli', 'KICD-G4-KIS-2.1', 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(4, 'g4-kiswahili', 'Kiswahili', 'match-1', 'Methali, Ukanushaji na Aina za Maneno', 'methali-ukanushaji', 'KICD-G4-KIS-2.2', 'challenge', 'matching',
      'Oanisha mwanzo wa methali na mwisho wake!', { pairs: [{ left: 'Haba na haba', right: 'hujaza kibaba' }, { left: 'Umoja ni nguvu', right: 'utengano ni udhaifu' }, { left: 'Mtoto umleavyo', right: 'ndivyo akuavyo' }] },
      JSON.stringify({ 0: 'hujaza kibaba', 1: 'utengano ni udhaifu', 2: 'ndivyo akuavyo' }), 'Fikiria methali za ushirikiano na malezi!', 'Methali hizi hufundisha subira, umoja, na malezi bora.'),
    q(4, 'g4-kiswahili', 'Kiswahili', 'sa-1', 'Ufahamu, Ngeli na Nahau', 'ufahamu-ngeli', 'KICD-G4-KIS-2.3', 'developing', 'short-answer',
      'Andika wingi wa neno "tunda" (ngeli ya LI-YA).', { placeholder: 'Andika jibu', acceptedAnswers: ['matunda'] }, 'matunda',
      'Tunda moja, mengi ni ma-...', 'Wingi wa tunda ni matunda.')
  );

  // --- GRADE 5 KISWAHILI ---
  const g5Kis = [
    ['Kamilisha methali: "Mchumia juani hulia ________."', ['kivulini', 'baharini', 'msituni', 'mlimani'], 'kivulini', 'Anayefanya bidii wakati mgumu hufurahia matunda akiwa...', 'Mchumia juani hulia kivulini — bidii huleta mafanikio.'],
    ['Badilisha sentensi iwe katika wingi: "Ufunguo wangu umepotea."', ['Funguo zangu zimepotea.', 'Mafunguo yangu yamepotea.', 'Vifunguo vyangu vimepotea.', 'Wafunguo wangu wamepotea.'], 'Funguo zangu zimepotea.', 'Ngeli ya U-ZI: ufunguo -> funguo!', 'Ufunguo wangu umepotea -> Funguo zangu zimepotea.'],
    ['Ni nini maana ya nahau "kula kalenda"?', ['Kufungwa gerezani', 'Kusoma kitabu', 'Kusherehekea mwaka mpya', 'Kupanda miti'], 'Kufungwa gerezani', 'Nahau hii inahusiana na kuhesabu siku ukiwa kifungoni.', 'Kula kalenda maana yake ni kutumikia kifungo gerezani.'],
    ['Kanusha sentensi hii: "Wanafunzi watasafiri kesho."', ['Wanafunzi hawatasafiri kesho.', 'Wanafunzi hawakusafiri kesho.', 'Wanafunzi hawasafiri kesho.', 'Mwanafunzi hatasafiri kesho.'], 'Wanafunzi hawatasafiri kesho.', 'Ukanushaji wa wakati ujao huweka "ha-" kabla ya "-ta-"!', 'Watasafiri -> hawatasafiri.'],
    ['Chagua kiunganishi sahihi: "Alisoma kwa bidii ________ apite mtihani wake."', ['ili', 'lakini', 'ingawa', 'au'], 'ili', 'Kiunganishi cha kusudi au lengo!', '"Ili" huonyesha kusudi la kusoma kwa bidii.'],
    ['Soma: "Uhifadhi wa misitu kama Msitu wa Kakamega husaidia kuvuta mvua na kulinda viumbe hai adimu." Kulingana na kifungu, Msitu wa Kakamega una umuhimu gani?', ['Huvuta mvua na kulinda viumbe hai', 'Huzalisha chumvi', 'Una barafu pekee', 'Hauna wanyama'], 'Huvuta mvua na kulinda viumbe hai', 'Soma kwa makini faida mbili zilizotajwa!', 'Msitu wa Kakamega husaidia kuvuta mvua na kuhifadhi viumbe hai.'],
    ['Neno "mkulima" limeundwa kutokana na kitenzi kipi?', ['lima', 'lala', 'soma', 'imba'], 'lima', 'Mkulima hufanya kazi gani shambani?', 'Nomino "mkulima" inatokana na kitenzi "lima".'],
    ['Chagua sentensi yenye matumizi sahihi ya ngeli ya I-ZI:', ['Nyumba hii ni kubwa.', 'Nyumba hiki ni kikubwa.', 'Nyumba huyu ni mkubwa.', 'Nyumba hili ni kubwa.'], 'Nyumba hii ni kubwa.', 'Nyumba (umoja) hutumia "hii"!', 'Ngeli ya I-ZI hutumia "hii" (umoja) na "hizi" (wingi).'],
    ['Kisawe cha neno "shule" ni kipi?', ['Skuli / Chuo cha msingi', 'Hospitali', 'Soko', 'Kiwanda'], 'Skuli / Chuo cha msingi', 'Neno jingine linalomaanisha mahali pa kusomea!', 'Skuli ni kisawe cha shule.'],
    ['Chagua kiwakilishi cha nafsi ya tatu wingi:', ['Wao', 'Sisi', 'Nyinyi', 'Yeye'], 'Wao', 'Nafsi ya tatu wingi ni watu wengi tunaowazungumzia!', '"Wao" ni nafsi ya tatu wingi.']
  ];
  g5Kis.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(5, 'g5-kiswahili', 'Kiswahili', `mcq-${i + 1}`, i < 5 ? 'Methali, Nahau na Ukanushaji' : 'Ngeli, Ufahamu na Sarufi', i < 5 ? 'methali-nahau' : 'ngeli-ufahamu', 'KICD-G5-KIS-2.1', 'challenge', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(5, 'g5-kiswahili', 'Kiswahili', 'match-1', 'Ngeli, Ufahamu na Sarufi', 'ngeli-ufahamu', 'KICD-G5-KIS-2.2', 'challenge', 'matching',
      'Oanisha kila nomino na ngeli yake!', { pairs: [{ left: 'Mwalimu / Walimu', right: 'Ngeli ya A-WA' }, { left: 'Kikombe / Vikombe', right: 'Ngeli ya KI-VI' }, { left: 'Jani / Majani', right: 'Ngeli ya LI-YA' }, { left: 'Nyumba / Nyumba', right: 'Ngeli ya I-ZI' }] },
      JSON.stringify({ 0: 'Ngeli ya A-WA', 1: 'Ngeli ya KI-VI', 2: 'Ngeli ya LI-YA', 3: 'Ngeli ya I-ZI' }), 'Angalia viambishi vya umoja na wingi!', 'A-WA (viumbe), KI-VI (vitu vya ki-), LI-YA (ma-), I-ZI (nyumba).'),
    q(5, 'g5-kiswahili', 'Kiswahili', 'sa-1', 'Methali, Nahau na Ukanushaji', 'methali-nahau', 'KICD-G5-KIS-2.3', 'challenge', 'short-answer',
      'Kamilisha methali kwa neno moja: "Samaki mkunje angali ________."', { placeholder: 'Neno moja', acceptedAnswers: ['mbichi'] }, 'mbichi',
      'Kinyume cha samaki mkavu!', 'Samaki mkunje angali mbichi — malezi bora huanza mapema.')
  );

  return list;
}

function buildEnvScienceQuestions() {
  const list = [];

  // --- GRADE 1 ENVIRONMENTAL ACTIVITIES ---
  const g1Env = [
    ['Which part of a plant grows UNDER the soil and drinks up water?', ['Roots', 'Flowers', 'Leaves'], 'Roots', 'Look beneath the ground where the plant holds tight!', 'Roots hold the plant in the soil and absorb water!'],
    ['Which part of a plant makes food using sunlight and is usually green?', ['Leaves', 'Roots', 'Stones'], 'Leaves', 'They grow on branches and love sunshine!', 'Green leaves use sunlight to make food for the plant!'],
    ['Which domestic animal gives us fresh milk?', ['Cow', 'Lion', 'Eagle'], 'Cow', 'Farmers keep this gentle animal at home!', 'Cows (and goats) give us nutritious milk!'],
    ['Which farm bird gives us eggs for breakfast?', ['Hen', 'Zebra', 'Frog'], 'Hen', 'It clucks in the compound!', 'Hens lay eggs that help us grow strong!'],
    ['When should we wash our hands with soap and clean water?', ['Before eating and after using the toilet', 'Never', 'Only on Sundays'], 'Before eating and after using the toilet', 'Washing away germs keeps our tummy safe!', 'Washing hands with soap before eating and after the toilet stops germs!'],
    ['What should you wear when it is raining heavily outside?', ['Raincoat and gumboots', 'Swimsuit', 'No shoes'], 'Raincoat and gumboots', 'What keeps your body dry in the rain?', 'A raincoat and gumboots protect us from getting wet and cold!'],
    ['Which one is a SOURCE of clean water?', ['Rain and clean rivers', 'Dry dust', 'Plastic bags'], 'Rain and clean rivers', 'Where does water come from in nature?', 'Rain, springs, wells, and clean rivers are natural water sources!'],
    ['Why do we brush our teeth every day?', ['To keep them clean and stop tooth decay', 'To make them turn black', 'So we cannot eat'], 'To keep them clean and stop tooth decay', 'Think about keeping your smile healthy!', 'Brushing twice a day removes food bits and keeps teeth strong!'],
    ['Which wild animal has a very long neck to reach acacia leaves?', ['Giraffe', 'Rabbit', 'Goat'], 'Giraffe', 'It is the tallest animal in Kenya’s parks!', 'A giraffe uses its long neck to eat high tree leaves!'],
    ['Where should we put banana peels and litter at school?', ['Inside the rubbish bin', 'On the classroom floor', 'Inside a river'], 'Inside the rubbish bin', 'How do we keep our compound clean and tidy?', 'Putting rubbish in the bin keeps our school clean and safe!']
  ];
  g1Env.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(1, 'g1-env', 'Environmental Activities', `mcq-${i + 1}`, i < 5 ? 'Plants, Animals & Healthy Habits' : 'Weather, Water & Clean Surroundings', i < 5 ? 'plants-animals' : 'weather-water', 'KICD-G1-ENV-1.1', 'foundation', 'mcq',
      prompt, { options }, ans, hint, exp, { kind: i < 2 ? 'leaf' : (i === 8 ? 'giraffe' : 'lion'), count: 1, layout: 'single' }));
  });
  list.push(
    q(1, 'g1-env', 'Environmental Activities', 'sort-1', 'Plants, Animals & Healthy Habits', 'plants-animals', 'KICD-G1-ENV-1.2', 'foundation', 'sorting',
      'Sort each animal into Domestic (Home/Farm) or Wild (Forest/Park)!', {
        buckets: [{ id: 'dom', label: 'Domestic (Farm)' }, { id: 'wild', label: 'Wild (Park)' }],
        items: [{ id: 'goat', label: 'Goat', bucket: 'dom' }, { id: 'lion', label: 'Lion', bucket: 'wild' }, { id: 'hen', label: 'Hen', bucket: 'dom' }, { id: 'giraffe', label: 'Giraffe', bucket: 'wild' }]
      }, JSON.stringify({ goat: 'dom', lion: 'wild', hen: 'dom', giraffe: 'wild' }),
      'Which animals live safely with families on a farm?', 'Goat and hen are domestic farm animals; lion and giraffe are wild animals!'),
    q(1, 'g1-env', 'Environmental Activities', 'sort-2', 'Weather, Water & Clean Surroundings', 'weather-water', 'KICD-G1-ENV-1.3', 'developing', 'sorting',
      'Sort each item into Living Things or Non-Living Things!', {
        buckets: [{ id: 'live', label: 'Living Things' }, { id: 'non', label: 'Non-Living Things' }],
        items: [{ id: 'tree', label: 'Mango Tree', bucket: 'live' }, { id: 'stone', label: 'Stone', bucket: 'non' }, { id: 'bird', label: 'Bird', bucket: 'live' }, { id: 'chair', label: 'Wooden Chair', bucket: 'non' }]
      }, JSON.stringify({ tree: 'live', stone: 'non', bird: 'live', chair: 'non' }),
      'Living things grow, need food/water, and breathe!', 'A mango tree and a bird are living; a stone and a chair are non-living.')
  );

  // --- GRADE 2 ENVIRONMENTAL ACTIVITIES ---
  const g2Env = [
    ['Which type of soil is BEST for growing crops like maize and sukuma wiki?', ['Loam soil', 'Pure sand', 'Broken glass', 'Dry gravel'], 'Loam soil', 'It holds just enough water and has rich humus!', 'Loam soil is rich in nutrients and holds water well for crops.'],
    ['Which soil becomes sticky when wet and is great for modelling pots?', ['Clay soil', 'Sand soil', 'Ash', 'Pebbles'], 'Clay soil', 'Potters use this smooth, sticky soil!', 'Clay soil has tiny particles that stick together when wet.'],
    ['Why should we boil or treat drinking water from a river?', ['To kill harmful germs', 'To make it muddy', 'To add salt', 'To waste firewood'], 'To kill harmful germs', 'Heat makes water safe for our stomachs!', 'Boiling water kills invisible germs that cause waterborne illnesses.'],
    ['Which food helps build strong body muscles (proteins)?', ['Beans and eggs', 'Soda', 'Sweets', 'Salt'], 'Beans and eggs', 'Think of Kenyan githeri (maize and _____)!', 'Beans, eggs, milk, and fish are rich body-building proteins.'],
    ['When the sun shines behind you, what appears on the ground in front of you?', ['Your shadow', 'Snow', 'Rain', 'A rainbow'], 'Your shadow', 'Your body blocks the sunlight!', 'A shadow forms whenever an opaque object blocks light.'],
    ['How can we save water at home and school?', ['Turn off taps tightly after use', 'Leave taps running all day', 'Pour clean water away', 'Break pipes'], 'Turn off taps tightly after use', 'Prevent every wasted drop!', 'Closing taps tightly conserves precious water.'],
    ['Which weather condition helps farmers dry harvested maize grains?', ['Sunny and windy', 'Heavy thunderstorm', 'Thick fog', 'Hailstorm'], 'Sunny and windy', 'Warm sunshine removes moisture!', 'Sunny and breezy weather dries maize safely before storage.'],
    ['What do green plants need in order to grow well?', ['Water, sunlight, air, and soil', 'Plastic bags', 'Only darkness', 'Smoke'], 'Water, sunlight, air, and soil', 'Think of what happens when you water a potted seedling in sunlight!', 'Plants need water, sunlight, air, and nutrients from soil.'],
    ['Which sense organ helps us smell fresh mangoes?', ['Nose', 'Ears', 'Knees', 'Elbows'], 'Nose', 'Take a gentle sniff!', 'Our nose is the sense organ for smelling.'],
    ['Why should we NOT play near open electric sockets or fires?', ['They can cause dangerous burns or shocks', 'They are too quiet', 'They make toys clean', 'They cool the room'], 'They can cause dangerous burns or shocks', 'Think about staying safe at home!', 'Electricity and open fires are dangerous hazards for children.']
  ];
  g2Env.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(2, 'g2-env', 'Environmental Activities', `mcq-${i + 1}`, i < 5 ? 'Soil, Water & Healthy Foods' : 'Light, Plants & Safety', i < 5 ? 'soil-water-food' : 'light-safety', 'KICD-G2-ENV-1.1', 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(2, 'g2-env', 'Environmental Activities', 'match-1', 'Soil, Water & Healthy Foods', 'soil-water-food', 'KICD-G2-ENV-1.2', 'developing', 'matching',
      'Match each soil type to its main feature!', { pairs: [{ left: 'Clay soil', right: 'Sticky when wet; makes pots' }, { left: 'Sand soil', right: 'Rough grains; drains water fast' }, { left: 'Loam soil', right: 'Rich humus; best for farming' }] },
      JSON.stringify({ 0: 'Sticky when wet; makes pots', 1: 'Rough grains; drains water fast', 2: 'Rich humus; best for farming' }), 'Remember how beach sand feels vs sticky mud!', 'Clay makes pots, sand drains fast, and loam is best for farming.')
  );

  // --- GRADE 3 ENVIRONMENTAL ACTIVITIES ---
  const g3Env = [
    ['Which instrument measures the AMOUNT of rainfall?', ['Rain gauge', 'Thermometer', 'Clock', 'Ruler'], 'Rain gauge', 'It collects falling rain in millimetres!', 'A rain gauge measures rainfall.'],
    ['Which instrument shows the DIRECTION the wind is blowing from?', ['Wind vane', 'Weighing scale', 'Compass only', 'Mirror'], 'Wind vane', 'It spins on a pole to point into the wind!', 'A wind vane shows wind direction.'],
    ['What is soil erosion?', ['The washing or blowing away of fertile topsoil', 'Planting new flowers', 'Harvesting ripe beans', 'Adding compost'], 'The washing or blowing away of fertile topsoil', 'Think about what heavy rain does to bare hillsides!', 'Soil erosion happens when water or wind carries away fertile topsoil.'],
    ['How does planting trees and grass help protect soil?', ['Their roots hold the soil firmly in place', 'They wash soil away', 'They stop rain forever', 'They turn soil into metal'], 'Their roots hold the soil firmly in place', 'Think about what roots do underground!', 'Plant roots bind soil particles together, preventing erosion.'],
    ['Which of the following is a RENEWABLE source of clean energy in Kenya?', ['Sunlight (Solar energy)', 'Burning plastic', 'Exhaust smoke', 'Charcoal ash'], 'Sunlight (Solar energy)', 'The sun shines again every day without running out!', 'Solar, wind, and geothermal are renewable clean energy sources in Kenya.'],
    ['Which food group gives our bodies energy to run and play?', ['Carbohydrates (ugali, rice, potatoes)', 'Water only', 'Salt only', 'Pepper'], 'Carbohydrates (ugali, rice, potatoes)', 'Staple foods like ugali and chapati fuel our muscles!', 'Carbohydrates are energy-giving foods.'],
    ['Why do we sort rubbish into compostable waste and recyclable waste?', ['To turn plant waste into manure and reuse plastics/paper safely', 'To make larger dumpsites', 'To pollute rivers', 'To waste time'], 'To turn plant waste into manure and reuse plastics/paper safely', 'Banana peels can enrich the school shamba!', 'Sorting waste reduces pollution and turns food scraps into rich compost.'],
    ['What should you do FIRST if a classmate gets a small clean cut on the playground?', ['Wash gently with clean water and tell a teacher', 'Rub mud on it', 'Hide it all day', 'Ignore bleeding'], 'Wash gently with clean water and tell a teacher', 'Keeping a wound clean stops infection!', 'Clean the cut with safe water and inform an adult for proper first aid.'],
    ['Which animal is a mammal that feeds its young with milk?', ['Goat', 'Tilapia fish', 'Crocodile', 'Hen'], 'Goat', 'Mammals have fur/hair and feed babies milk!', 'Goats are mammals.'],
    ['In which state of matter does water flow and take the shape of its container?', ['Liquid', 'Solid (Ice)', 'Gas (Steam)', 'Rock'], 'Liquid', 'Think of pouring drinking water into a cup!', 'Liquid water flows and takes the shape of whatever holds it.']
  ];
  g3Env.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(3, 'g3-env', 'Environmental Activities', `mcq-${i + 1}`, i < 5 ? 'Weather, Soil & Clean Energy' : 'Nutrition, Matter & Safety', i < 5 ? 'weather-soil-energy' : 'nutrition-matter', 'KICD-G3-ENV-2.1', 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(3, 'g3-env', 'Environmental Activities', 'sort-1', 'Nutrition, Matter & Safety', 'nutrition-matter', 'KICD-G3-ENV-2.2', 'developing', 'sorting',
      'Sort each material into Solids or Liquids!', {
        buckets: [{ id: 'solid', label: 'Solids (Fixed Shape)' }, { id: 'liquid', label: 'Liquids (Flows)' }],
        items: [{ id: 'milk', label: 'Fresh Milk', bucket: 'liquid' }, { id: 'brick', label: 'Brick', bucket: 'solid' }, { id: 'juice', label: 'Mango Juice', bucket: 'liquid' }, { id: 'pencil', label: 'Pencil', bucket: 'solid' }]
      }, JSON.stringify({ milk: 'liquid', brick: 'solid', juice: 'liquid', pencil: 'solid' }),
      'Can you pour it into a glass? Then it is a liquid!', 'Milk and mango juice are liquids; brick and pencil are solids.')
  );

  // --- GRADE 4 SCIENCE AND TECHNOLOGY ---
  const g4Sci = [
    ['Which group of animals has a BACKBONE (vertebrates)?', ['Mammals, birds, fish, reptiles, amphibians', 'Insects and snails', 'Worms and spiders', 'Bacteria only'], 'Mammals, birds, fish, reptiles, amphibians', 'Think of a cow, an eagle, and a tilapia — they all have spines!', 'Vertebrates are animals with an internal backbone.'],
    ['Where does digestion of food BEGIN in the human body?', ['In the mouth', 'In the lungs', 'In the heart', 'In the toes'], 'In the mouth', 'Teeth chew food and saliva starts breaking down starch right away!', 'Digestion starts in the mouth through chewing and saliva.'],
    ['Which organ absorbs most digested nutrients into the bloodstream?', ['Small intestine', 'Windpipe', 'Ear drum', 'Skull'], 'Small intestine', 'It is a long coiled tube after the stomach!', 'The small intestine absorbs digested nutrients into the blood.'],
    ['What happens to liquid water when it is heated to 100°C?', ['It boils and turns into water vapour (gas)', 'It freezes into ice', 'It turns into sand', 'It disappears forever'], 'It boils and turns into water vapour (gas)', 'Think of steam rising from a boiling sufuria!', 'At 100°C, water boils and changes from liquid to gas (evaporation/boiling).'],
    ['Which method BEST separates sand mixed with water?', ['Filtration (using a filter/cloth)', 'Using a magnet', 'Winnowing', 'Freezing'], 'Filtration (using a filter/cloth)', 'Sand is insoluble — it stays behind on the filter while water passes through!', 'Filtration separates insoluble solids like sand from liquids.'],
    ['Which force pulls a ripe mango DOWNWARD toward the ground when it falls from a tree?', ['Gravity', 'Magnetism', 'Sound', 'Light'], 'Gravity', 'The Earth pulls everything toward its centre!', 'Gravity is the force that pulls objects toward Earth.'],
    ['Which part of a computer lets you type letters and numbers?', ['Keyboard', 'Monitor', 'Speaker', 'Printer'], 'Keyboard', 'You press its keys with your fingers!', 'A keyboard is an input device for entering text and numbers.'],
    ['What is a safe online habit for a Grade 4 learner?', ['Never share your password or home address with strangers online', 'Post your password publicly', 'Click every unknown pop-up link', 'Meet strangers from chatrooms'], 'Never share your password or home address with strangers online', 'Protect your private information just like in real life!', 'Keeping personal details and passwords private ensures digital safety.'],
    ['Which type of tooth is sharp and used for tearing food?', ['Canine', 'Molar', 'Gums', 'Tongue'], 'Canine', 'Lions have very long pointed ones!', 'Canines are pointed teeth designed for tearing food.'],
    ['Which statement describes a FLOWERING plant?', ['A plant that produces flowers and seeds, such as a bean or mango tree', 'A moss growing on damp rocks', 'A mushroom', 'A plastic flower'], 'A plant that produces flowers and seeds, such as a bean or mango tree', 'Bean plants and maize both form flowers before seeds!', 'Flowering plants reproduce using flowers that form fruits and seeds.']
  ];
  g4Sci.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(4, 'g4-science', 'Science and Technology', `mcq-${i + 1}`, i < 5 ? 'Living Things & Human Digestion' : 'Matter, Force & Digital Devices', i < 5 ? 'living-digestion' : 'matter-digital', 'KICD-G4-SCI-2.1', 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(4, 'g4-science', 'Science and Technology', 'sort-1', 'Living Things & Human Digestion', 'living-digestion', 'KICD-G4-SCI-2.2', 'developing', 'sorting',
      'Sort each animal into Vertebrates (Backbone) or Invertebrates (No Backbone)!', {
        buckets: [{ id: 'vert', label: 'Vertebrates (Backbone)' }, { id: 'inv', label: 'Invertebrates (No Backbone)' }],
        items: [{ id: 'tilapia', label: 'Tilapia Fish', bucket: 'vert' }, { id: 'butterfly', label: 'Butterfly', bucket: 'inv' }, { id: 'eagle', label: 'Eagle', bucket: 'vert' }, { id: 'snail', label: 'Garden Snail', bucket: 'inv' }]
      }, JSON.stringify({ tilapia: 'vert', butterfly: 'inv', eagle: 'vert', snail: 'inv' }),
      'Fish and birds have skeletons with spines; insects and snails do not!', 'Tilapia and eagle are vertebrates; butterfly and snail are invertebrates.'),
    q(4, 'g4-science', 'Science and Technology', 'match-1', 'Matter, Force & Digital Devices', 'matter-digital', 'KICD-G4-SCI-2.3', 'developing', 'matching',
      'Match each computer part to its job!', { pairs: [{ left: 'Monitor', right: 'Displays pictures and text' }, { left: 'Keyboard', right: 'Inputs typed letters' }, { left: 'Mouse', right: 'Points and clicks on screen' }] },
      JSON.stringify({ 0: 'Displays pictures and text', 1: 'Inputs typed letters', 2: 'Points and clicks on screen' }), 'Which part is the screen, and which do you type on?', 'Monitor displays output; keyboard and mouse are input devices.')
  );

  // --- GRADE 5 SCIENCE AND TECHNOLOGY ---
  const g5Sci = [
    ['Which organ pumps blood throughout the entire human body?', ['Heart', 'Stomach', 'Kidney', 'Liver'], 'Heart', 'Feel it beating in your chest!', 'The heart is a muscular pump that circulates blood carrying oxygen and nutrients.'],
    ['Which gas do humans BREATHE IN from the air to keep cells alive?', ['Oxygen', 'Carbon dioxide', 'Helium', 'Argon'], 'Oxygen', 'Green plants release this vital gas during daytime!', 'We breathe in oxygen and breathe out carbon dioxide.'],
    ['How does heat travel through a metal spoon left in hot porridge?', ['Conduction', 'Evaporation', 'Freezing', 'Sound waves'], 'Conduction', 'Heat moves from particle to particle through a solid metal!', 'Conduction transfers heat through solids, especially metals.'],
    ['Which simple machine is a wheelbarrow an example of?', ['A lever (with wheel and axle)', 'A battery', 'A magnet', 'A thermometer'], 'A lever (with wheel and axle)', 'Look at the wheel (fulcrum), load in the tray, and handles where you lift!', 'A wheelbarrow combines a second-class lever with a wheel and axle to make lifting easier.'],
    ['Which material is a GOOD conductor of electricity?', ['Copper wire', 'Dry rubber', 'Plastic ruler', 'Dry wood'], 'Copper wire', 'Electrical cables inside homes use this reddish metal!', 'Copper is a metal that conducts electricity efficiently; rubber and plastic are insulators.'],
    ['How do fungi like yeast help bakers make mandazi or bread rise?', ['Yeast produces carbon dioxide bubbles that make dough fluffy', 'Yeast freezes the flour', 'Yeast turns dough into metal', 'Yeast removes all air'], 'Yeast produces carbon dioxide bubbles that make dough fluffy', 'Think of the tiny air holes inside fresh bread!', 'Yeast ferments sugar, releasing carbon dioxide gas that lifts the dough.'],
    ['What causes a rainbow to appear when sunlight shines through raindrops?', ['Water droplets split white sunlight into seven colours (dispersion)', 'Paint falls from clouds', 'Clouds reflect moonlight', 'Wind pushes colours from trees'], 'Water droplets split white sunlight into seven colours (dispersion)', 'White light is actually made of all rainbow colours mixed together!', 'Raindrops refract and disperse white sunlight into the visible spectrum.'],
    ['In a simple coding sequence (algorithm), why does the ORDER of steps matter?', ['Computers follow instructions strictly in sequence, so the wrong order produces wrong results', 'Order never matters in coding', 'Computers guess what you meant', 'Code runs backwards only'], 'Computers follow instructions strictly in sequence, so the wrong order produces wrong results', 'Just like making tea — you must boil water before steeping tea leaves!', 'Algorithms depend on accurate step-by-step sequence.'],
    ['Which mixture can be separated using a MAGNET?', ['Iron filings mixed with sand', 'Sugar dissolved in tea', 'Milk mixed with water', 'Salt mixed with flour'], 'Iron filings mixed with sand', 'Magnets attract magnetic metals like iron!', 'A magnet pulls out iron filings while leaving non-magnetic sand behind.'],
    ['Which blood vessels carry oxygen-rich blood AWAY from the heart?', ['Arteries', 'Windpipes', 'Nerves', 'Tendons'], 'Arteries', 'Remember "A" for Away from the heart!', 'Arteries carry blood away from the heart; veins return blood to the heart.']
  ];
  g5Sci.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(5, 'g5-science', 'Science and Technology', `mcq-${i + 1}`, i < 5 ? 'Human Body, Heat & Simple Machines' : 'Electricity, Light & Coding Basics', i < 5 ? 'body-machines' : 'electricity-coding', 'KICD-G5-SCI-2.1', 'challenge', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(5, 'g5-science', 'Science and Technology', 'sort-1', 'Electricity, Light & Coding Basics', 'electricity-coding', 'KICD-G5-SCI-2.2', 'challenge', 'sorting',
      'Sort each material into Conductors (Lets heat/electricity pass) or Insulators (Blocks it)!', {
        buckets: [{ id: 'cond', label: 'Conductors' }, { id: 'ins', label: 'Insulators' }],
        items: [{ id: 'copper', label: 'Copper Wire', bucket: 'cond' }, { id: 'rubber', label: 'Rubber Gloves', bucket: 'ins' }, { id: 'iron', label: 'Iron Nail', bucket: 'cond' }, { id: 'plastic', label: 'Plastic Handle', bucket: 'ins' }]
      }, JSON.stringify({ copper: 'cond', rubber: 'ins', iron: 'cond', plastic: 'ins' }),
      'Metals conduct heat and electricity; rubber and plastic keep our hands safe!', 'Copper and iron are conductors; rubber and plastic are insulators.'),
    q(5, 'g5-science', 'Science and Technology', 'sa-1', 'Human Body, Heat & Simple Machines', 'body-machines', 'KICD-G5-SCI-2.3', 'challenge', 'short-answer',
      'Name the muscular organ in your chest that pumps blood around your body (one word).', { placeholder: 'One word', acceptedAnswers: ['heart', 'the heart'] }, 'heart',
      'It beats faster when you run!', 'The heart pumps blood throughout the circulatory system.')
  );

  return list;
}

function buildCreativeReligiousAgriSocialQuestions() {
  const list = [];

  // --- CREATIVE ACTIVITIES (G1–G3) & CREATIVE ARTS (G4–G5) ---
  const creativeByGrade = {
    1: [
      ['Which three colours are the PRIMARY colours?', ['Red, Blue, Yellow', 'Green, Brown, Grey', 'Black, White, Silver'], 'Red, Blue, Yellow', 'You cannot mix other colours to make these three!', 'Red, blue, and yellow are the three primary colours!'],
      ['What colour do you get when you mix YELLOW and BLUE paint?', ['Green', 'Red', 'Black'], 'Green', 'Think of the colour of grass and leaves!', 'Mixing yellow and blue makes green!'],
      ['What colour do you get when you mix RED and YELLOW paint?', ['Orange', 'Blue', 'Purple'], 'Orange', 'Think of a bright ripe fruit!', 'Red + yellow makes orange!'],
      ['Which activity helps our legs grow strong during outdoor play?', ['Jumping and running safely', 'Sitting still all day', 'Throwing stones'], 'Jumping and running safely', 'Moving our bodies playfully builds fitness!', 'Safe running and jumping make our legs and heart strong!'],
      ['What makes a pattern like: Red, Blue, Red, Blue, Red, ___?', ['Blue', 'Yellow', 'Green'], 'Blue', 'Look at the two colours taking turns!', 'Red and Blue alternate, so Blue comes next!'],
      ['Which traditional Kenyan shaker is made from reeds and seeds to keep rhythm?', ['Kayamba', 'Spoon', 'Ruler'], 'Kayamba', 'You shake it side to side while singing!', 'A kayamba is a traditional Kenyan percussion shaker!'],
      ['What should we do BEFORE running a race on the field?', ['Gentle warm-up stretches', 'Eat five full meals', 'Close our eyes'], 'Gentle warm-up stretches', 'Warming up prepares your muscles safely!', 'Gentle warm-ups keep muscles flexible and prevent injury!'],
      ['When singing together in class, what helps everyone stay together?', ['Clapping to a steady beat', 'Shouting randomly', 'Turning away'], 'Clapping to a steady beat', 'Listen to the rhythm together!', 'A steady beat helps the whole choir sing in harmony!']
    ],
    2: [
      ['What colour do you get when you mix RED and BLUE paint?', ['Purple', 'Green', 'Yellow', 'Orange'], 'Purple', 'Think of ripe passion fruit skin!', 'Red + blue makes purple (a secondary colour).'],
      ['Which material is commonly woven to make a traditional Kenyan kiondo basket?', ['Sisal fibres', 'Glass bottles', 'Iron nails', 'Wet mud'], 'Sisal fibres', 'Strong plant threads are twisted and woven together!', 'Kenyan kiondo baskets are traditionally woven from sisal fibres.'],
      ['Which traditional Kenyan instrument has strings plucked with fingers (from Western Kenya)?', ['Nyatiti', 'Whistle', 'Drumstick', 'Bell'], 'Nyatiti', 'It is an 8-stringed lyre played in Luo music!', 'The nyatiti is a traditional Kenyan stringed instrument.'],
      ['Why do artists draw rough light pencil lines before colouring?', ['So they can adjust shapes neatly before painting', 'To tear the paper', 'To hide the drawing', 'To waste pencils'], 'So they can adjust shapes neatly before painting', 'Light sketches are easy to improve!', 'Sketching lightly lets artists plan proportions cleanly.'],
      ['What is a melody in a song?', ['The tune that we sing', 'The chairs in the hall', 'The paper cover', 'A silent pause only'], 'The tune that we sing', 'Think of humming the Kenyan National Anthem!', 'Melody is the musical tune made of high and low notes.'],
      ['Which exercise improves balance?', ['Standing steadily on one foot like a flamingo', 'Pushing classmates', 'Running indoors', 'Tripping'], 'Standing steadily on one foot like a flamingo', 'Balance means holding your body steady without falling!', 'One-foot balance poses strengthen core stability.'],
      ['What is collage art?', ['Sticking cut paper, leaves, or fabric onto a surface to make a picture', 'Pouring water on books', 'Only writing numbers', 'Breaking crayons'], 'Sticking cut paper, leaves, or fabric onto a surface to make a picture', 'You glue different textures together!', 'Collage creates artwork by arranging and gluing varied materials.'],
      ['What should you do after painting with watercolours?', ['Wash your brushes cleanly and store them neatly', 'Leave paint on the desk', 'Throw brushes away', 'Drink the paint water'], 'Wash your brushes cleanly and store them neatly', 'Caring for art tools keeps them ready for next time!', 'Cleaning brushes preserves bristles and keeps the classroom tidy.']
    ],
    3: [
      ['Which group contains ONLY secondary colours?', ['Green, Orange, Purple', 'Red, Blue, Yellow', 'Black, White, Red', 'Blue, Green, Yellow'], 'Green, Orange, Purple', 'Secondary colours are created by mixing two primary colours!', 'Green (Y+B), Orange (R+Y), and Purple (R+B) are secondary colours.'],
      ['What is the traditional Luhya drum played during celebrations called?', ['Isukuti', 'Piano', 'Guitar', 'Flute'], 'Isukuti', 'It is famous for energetic drumming and dance in Western Kenya!', 'Isukuti is a traditional Kenyan drum and dance heritage.'],
      ['In drawing, what is "shading"?', ['Adding light and dark tones to make objects look 3D', 'Cutting the paper in half', 'Drawing only blank circles', 'Erasing everything'], 'Adding light and dark tones to make objects look 3D', 'Shading shows where sunlight hits and where shadows fall!', 'Shading creates depth and realistic form.'],
      ['Why is cooling down with slow walking and stretching important after sports?', ['It helps the heart rate return gently to normal and prevents muscle soreness', 'It makes you trip', 'It stops breathing', 'It wastes water'], 'It helps the heart rate return gently to normal and prevents muscle soreness', 'Just like warming up, cooling down takes care of your body!', 'Cool-down stretches relax muscles after vigorous activity.'],
      ['What does "tempo" mean in music?', ['The speed of the beat (fast or slow)', 'The colour of a drum', 'The price of a song', 'The size of a stage'], 'The speed of the beat (fast or slow)', 'A lullaby has a slow tempo; a celebratory dance has a fast tempo!', 'Tempo is how fast or slow music is played.'],
      ['Which craft uses clay rolled into long ropes stacked to build a pot?', ['Coil method', 'Paper folding', 'Weaving', 'Printing'], 'Coil method', 'Rolling clay like long snakes and coiling them up!', 'The coil method shapes pottery by stacking rolled coils of clay.'],
      ['What is teamwork in a ball game like football or netball?', ['Passing, encouraging teammates, and playing fairly by the rules', 'Keeping the ball alone always', 'Shouting at teammates', 'Breaking rules'], 'Passing, encouraging teammates, and playing fairly by the rules', 'Good sports players respect everyone on the field!', 'Fair play and cooperation define great teamwork.'],
      ['Which printmaking technique uses a cut potato or leaf dipped in paint?', ['Block / Relief printing', 'Singing', 'Sculpting metal', 'Swimming'], 'Block / Relief printing', 'Pressing a painted shape onto paper repeats the pattern!', 'Leaf and potato stamping is a classic primary block-printing craft.']
    ],
    4: [
      ['What is a "tint" of a colour in painting?', ['A colour mixed with WHITE to make it lighter', 'A colour mixed with black', 'A dried paintbrush', 'Unmixed primary paint'], 'A colour mixed with WHITE to make it lighter', 'Adding white to red makes pink — a lighter tint!', 'Mixing white into a hue produces a lighter tint; adding black creates a shade.'],
      ['What is a "shade" of a colour?', ['A colour mixed with BLACK to make it darker', 'A colour mixed with white', 'A bright yellow outline', 'Clear water'], 'A colour mixed with BLACK to make it darker', 'Think of shadow making a colour deeper!', 'Adding black creates darker shades for depth.'],
      ['How many beats are in a bar of 4/4 time?', ['4 beats', '2 beats', '3 beats', '6 beats'], '4 beats', 'Look at the top number of the time signature 4/4!', 'The top number shows 4 crotchet beats per bar.'],
      ['What is the traditional Maasai beadwork famous for expressing?', ['Kenyan cultural identity, colour symbolism, and craftsmanship', 'Computer code', 'Metal welding', 'Ice skating'], 'Kenyan cultural identity, colour symbolism, and craftsmanship', 'Each colour carries rich cultural meaning!', 'Maasai beadwork is celebrated worldwide for geometric artistry and symbolism.'],
      ['Which athletic event involves passing a baton cleanly inside a changeover zone?', ['Relay race', 'Long jump', 'Shot put', 'High jump'], 'Relay race', 'Four runners share one baton around the track!', 'Relay races test both speed and accurate baton handovers.'],
      ['What is "still-life drawing"?', ['Drawing non-moving objects arranged together, like fruits and a gourd', 'Drawing only moving cars', 'Writing a poem', 'Playing a drum'], 'Drawing non-moving objects arranged together, like fruits and a gourd', '"Still" means objects that stay in one place while you observe them!', 'Still-life drawing trains careful observation of light, shape, and proportion.'],
      ['What does "dynamics" refer to in music performance?', ['How loud or soft the music is played (e.g., forte vs piano)', 'The number of chairs on stage', 'The height of singers', 'The weather outside'], 'How loud or soft the music is played (e.g., forte vs piano)', 'Soft singing for calm parts, strong singing for joyful choruses!', 'Dynamics express musical volume and emotion.'],
      ['Why is hydration (drinking clean water) essential during physical education?', ['It replaces water lost through sweat and keeps the body cool', 'It makes runners heavier', 'It stops muscles from moving', 'It replaces sleep'], 'It replaces water lost through sweat and keeps the body cool', 'Active bodies sweat to cool down!', 'Drinking clean water prevents dehydration during exercise.']
    ],
    5: [
      ['In visual art, what is "perspective" used to show?', ['Distance and depth — objects further away appear smaller', 'Only bright colours', 'Flat stickers', 'Heavy frames'], 'Distance and depth — objects further away appear smaller', 'Look down a straight Kenyan road: trees far away look smaller!', 'Perspective creates realistic three-dimensional depth on flat paper.'],
      ['Which Kenyan instrument is a wind instrument (aerophone) blown to create sound?', ['Chivoti (bamboo flute)', 'Nyatiti', 'Isukuti drum', 'Kayamba'], 'Chivoti (bamboo flute)', 'Air vibrates inside a hollow bamboo tube!', 'The chivoti from Kenya’s coast is a traditional bamboo flute (aerophone).'],
      ['What are "complementary colours" on the colour wheel?', ['Colours directly opposite each other (e.g., Blue & Orange) that create strong contrast', 'Two identical colours', 'Only grey and brown', 'Colours hidden in the dark'], 'Colours directly opposite each other (e.g., Blue & Orange) that create strong contrast', 'Opposite pairs make posters stand out clearly!', 'Complementary pairs (Red/Green, Blue/Orange, Yellow/Purple) create bold visual contrast.'],
      ['In music notation, how many beats does a minim (half note) last in 4/4 time?', ['2 beats', '1 beat', '4 beats', 'Half a beat'], '2 beats', 'A crotchet is 1 beat; a minim is twice as long!', 'A minim lasts 2 full beats in 4/4 time.'],
      ['What is a "motif" in Kenyan textile and basketry design?', ['A repeated decorative shape or symbol forming a pattern', 'A torn piece of cloth', 'A bucket of water', 'A glue bottle'], 'A repeated decorative shape or symbol forming a pattern', 'Look at repeating triangles or diamonds on a kiondo or leso!', 'A motif is the core recurring design unit in pattern art.'],
      ['Why do Kenyan long-distance runners build aerobic endurance through steady pacing?', ['Steady pacing conserves energy so they can finish strong without exhausting early', 'Sprinting the first 50 m wins a marathon', 'Skipping rest helps', 'Never drinking water'], 'Steady pacing conserves energy so they can finish strong without exhausting early', 'Think about pacing a 1,500 m race wisely!', 'Aerobic pacing balances oxygen supply and stamina.'],
      ['In drama and storytelling, what is "voice projection"?', ['Speaking clearly and loudly enough for the whole audience to hear without shouting', 'Whispering to the floor', 'Reading silently', 'Turning your back'], 'Speaking clearly and loudly enough for the whole audience to hear without shouting', 'Good performers make sure even the back row hears every word!', 'Clear projection and articulation bring stories to life on stage.'],
      ['Which recycling art project turns clean plastic bottles into something useful?', ['Crafting vertical hanging planters or pencil holders', 'Burning plastic in open air', 'Dumping bottles in streams', 'Burying bottles'], 'Crafting vertical hanging planters or pencil holders', 'Upcycling protects Kenya’s environment creatively!', 'Creative upcycling transforms waste into practical art objects.']
    ]
  };
  // Grade-specific matching activities (each grade has its own wording, content and difficulty — no shared template)
  const creativeMatchByGrade = {
    1: { topic: 'Art, Colours & Kenyan Craft', slug: 'art-craft',
      prompt: 'Match each colour mix to the new colour it makes!',
      pairs: [{ left: 'Red + Yellow', right: 'Orange' }, { left: 'Blue + Yellow', right: 'Green' }, { left: 'Red + Blue', right: 'Purple' }],
      hint: 'Mix two primary colours in your mind!', exp: 'Red+Yellow=Orange, Blue+Yellow=Green, Red+Blue=Purple!' },
    2: { topic: 'Music, Rhythm & Active Play', slug: 'music-play',
      prompt: 'Match each Kenyan instrument to the way it is played.',
      pairs: [{ left: 'Isukuti drum', right: 'Beaten with sticks or hands' }, { left: 'Chivoti flute', right: 'Blown with air' }, { left: 'Nyatiti', right: 'Plucked with fingers' }],
      hint: 'Think about what your hands or mouth do to make the sound!', exp: 'Drums are beaten, flutes are blown, and the nyatiti’s strings are plucked.' },
    3: { topic: 'Art, Colours & Kenyan Craft', slug: 'art-craft',
      prompt: 'Match each art word to what it means.',
      pairs: [{ left: 'Pattern', right: 'A design that repeats' }, { left: 'Portrait', right: 'A picture of a person' }, { left: 'Landscape', right: 'A picture of land and scenery' }, { left: 'Sculpture', right: 'An object shaped in 3D, like clay' }],
      hint: 'Look at the first part of each word for a clue!', exp: 'Patterns repeat, portraits show people, landscapes show scenery, and sculptures are 3D.' },
    4: { topic: 'Music, Rhythm & Active Play', slug: 'music-play',
      prompt: 'Which description belongs to each music term? Match them.',
      pairs: [{ left: 'Rhythm', right: 'The pattern of long and short sounds' }, { left: 'Melody', right: 'A tune made from a line of notes' }, { left: 'Tempo', right: 'How fast or slow the music is' }, { left: 'Harmony', right: 'Different notes sounding together' }],
      hint: 'Clap along to a song you know to feel each one!', exp: 'Rhythm is the beat pattern, melody is the tune, tempo is speed, harmony is notes together.' },
    5: { topic: 'Art, Colours & Kenyan Craft', slug: 'art-craft',
      prompt: 'Use the colour wheel to match each colour idea with its correct description.',
      pairs: [{ left: 'Primary colours', right: 'Red, blue and yellow' }, { left: 'Secondary colours', right: 'Made by mixing two primary colours' }, { left: 'Complementary colours', right: 'Opposite each other on the colour wheel' }, { left: 'Warm colours', right: 'Reds, oranges and yellows' }],
      hint: 'Picture a colour wheel and where each group sits!', exp: 'Primary colours cannot be mixed from others; secondary colours come from mixing two primaries; complements sit opposite; warm colours feel like sun and fire.' }
  };
  for (let g = 1; g <= 5; g++) {
    const sk = `g${g}-creative`;
    const sn = g <= 3 ? 'Creative Activities' : 'Creative Arts';
    creativeByGrade[g].forEach(([prompt, options, ans, hint, exp], i) => {
      list.push(q(g, sk, sn, `mcq-${i + 1}`, i < 4 ? 'Art, Colours & Kenyan Craft' : 'Music, Rhythm & Active Play', i < 4 ? 'art-craft' : 'music-play', `KICD-G${g}-CRE-1.1`, g <= 2 ? 'foundation' : (g <= 4 ? 'developing' : 'challenge'), 'mcq',
        prompt, { options }, ans, hint, exp, g <= 2 ? { kind: 'flower', count: 1, layout: 'single' } : null));
    });
    const cm = creativeMatchByGrade[g];
    list.push(q(g, sk, sn, 'match-1', cm.topic, cm.slug, `KICD-G${g}-CRE-1.2`, 'developing', 'matching',
      cm.prompt, { pairs: cm.pairs },
      JSON.stringify(Object.fromEntries(cm.pairs.map((p, pi) => [pi, p.right]))), cm.hint, cm.exp));
  }

  // --- RELIGIOUS EDUCATION (G1–G5: Respectful CBC Moral Values & Faith Foundations) ---
  const relByGrade = {
    1: [
      ['What is a kind way to treat a new classmate on their first day?', ['Welcome them and share your play game', 'Ignore them', 'Laugh at them'], 'Welcome them and share your play game', 'How would you want to feel on your first day?', 'Welcoming others shows kindness and love!'],
      ['When we receive food or help, what attitude should we show?', ['Thankfulness and gratitude', 'Anger', 'Wasting food'], 'Thankfulness and gratitude', 'Saying "Thank you" warms everyone’s heart!', 'Being thankful honours God, parents, and helpers!'],
      ['How do we show respect to parents, grandparents, and teachers?', ['Listening carefully and speaking politely', 'Shouting back', 'Refusing to help'], 'Listening carefully and speaking politely', 'Respect begins with kind words and obedience!', 'Polite speech and listening show deep respect for elders.'],
      ['If you find a classmate’s lost pencil on the floor, what is the HONEST thing to do?', ['Return it to your classmate or teacher', 'Hide it in your bag', 'Break it'], 'Return it to your classmate or teacher', 'Honesty means doing what is right even when nobody is watching!', 'Returning lost items builds trust and honesty.'],
      ['How can a Grade 1 child care for creation (plants and animals)?', ['Watering plants and being gentle with animals', 'Pulling up flowers', 'Throwing stones at birds'], 'Watering plants and being gentle with animals', 'Creation is a gift we protect with gentle hands!', 'Caring for plants and animals shows stewardship of creation.'],
      ['Why is sharing with someone who has none important?', ['It spreads joy and shows we care about our neighbour', 'It makes people sad', 'It causes fights'], 'It spreads joy and shows we care about our neighbour', 'Sharing brings communities together!', 'Generosity and sharing strengthen friendship and community.'],
      ['What should you say if you accidentally bump into someone?', ['"I am sorry, are you okay?"', 'Run away fast', 'Blame them'], '"I am sorry, are you okay?"', 'Saying sorry heals feelings quickly!', 'Apologising sincerely shows maturity and care.'],
      ['Who should we love and treat fairly?', ['Everyone in our family, school, and community', 'Only ourselves', 'Nobody'], 'Everyone in our family, school, and community', 'Kindness is meant for every neighbour!', 'Treating everyone fairly builds a peaceful world.']
    ],
    2: [
      ['What does "honesty" mean in daily life?', ['Telling the truth and keeping promises', 'Making up excuses', 'Taking things without asking', 'Cheating in games'], 'Telling the truth and keeping promises', 'Honest people can always be trusted!', 'Honesty builds trust at home and school.'],
      ['How can you help at home after school?', ['Tidying your books and helping with simple chores', 'Leaving mess everywhere', 'Refusing to listen', 'Hiding'], 'Tidying your books and helping with simple chores', 'Small helpful actions make your whole family smile!', 'Helping with chores shows responsibility and love for family.'],
      ['What does forgiveness mean when a friend says they are truly sorry?', ['Letting go of anger and making peace again', 'Holding a grudge forever', 'Hurting them back', 'Never speaking again'], 'Letting go of anger and making peace again', 'Forgiveness brings peace back to friendships!', 'Forgiving others helps heal relationships and promotes peace.'],
      ['Why do faith traditions encourage caring for the elderly and sick?', ['Because every person deserves compassion, dignity, and support', 'Only to get prizes', 'So we can boast', 'Because it is easy'], 'Because every person deserves compassion, dignity, and support', 'Think about how comforting a visit or helping hand feels!', 'Compassion toward vulnerable neighbours is a core Kenyan and moral value.'],
      ['Which action shows good stewardship of water and trees?', ['Using water carefully and planting trees', 'Cutting young trees for fun', 'Polluting streams', 'Leaving litter'], 'Using water carefully and planting trees', 'Protecting nature honours creation!', 'Caring for our environment preserves gifts for everyone.'],
      ['When two friends disagree during a game, what is the peaceful way to solve it?', ['Talk calmly, listen to both sides, and agree fairly', 'Push each other', 'Shout insults', 'Ruin the game'], 'Talk calmly, listen to both sides, and agree fairly', 'Peacemakers listen with patience!', 'Calm dialogue solves conflicts fairly.'],
      ['What does "gratitude" teach us?', ['To appreciate blessings and thank those who care for us', 'To complain all day', 'To envy others', 'To waste resources'], 'To appreciate blessings and thank those who care for us', 'Count the good things in your life!', 'Gratitude nurtures joy and humility.'],
      ['Why is keeping promises important?', ['People learn they can rely on your word', 'Promises do not matter', 'So you can break them', 'To confuse friends'], 'People learn they can rely on your word', 'Trust grows when actions match words!', 'Integrity means doing what you promised to do.']
    ],
    3: [
      ['What is "responsibility" for a Grade 3 learner?', ['Completing your tasks faithfully and taking care of your belongings', 'Blaming others for mistakes', 'Forgetting homework on purpose', 'Breaking school desks'], 'Completing your tasks faithfully and taking care of your belongings', 'Responsible learners own their actions!', 'Responsibility builds independence and trust.'],
      ['What does "empathy" mean?', ['Understanding how another person feels and responding with kindness', 'Ignoring someone who is crying', 'Laughing at mistakes', 'Thinking only of yourself'], 'Understanding how another person feels and responding with kindness', 'Imagine stepping into your friend’s shoes!', 'Empathy helps us support classmates with genuine care.'],
      ['Why should we respect people from different communities and faiths in Kenya?', ['Peace and unity grow when every person’s dignity and beliefs are respected', 'Everyone must be identical', 'Differences cause hate', 'Respect is optional'], 'Peace and unity grow when every person’s dignity and beliefs are respected', 'Kenya is a diverse nation strengthened by harmony!', 'Mutual respect sustains national cohesion and peace.'],
      ['What is the right response when you make an honest mistake?', ['Admit it truthfully, apologise, and make it right', 'Lie and blame a friend', 'Hide the evidence', 'Walk away'], 'Admit it truthfully, apologise, and make it right', 'Courage and honesty go hand in hand!', 'Owning up to mistakes shows true integrity.'],
      ['How does service to the community (like a school clean-up) benefit everyone?', ['It creates a healthier, cleaner environment and builds unity', 'It wastes Saturday', 'Only one person benefits', 'It causes clutter'], 'It creates a healthier, cleaner environment and builds unity', 'Harambee — pulling together helps all of us!', 'Community service turns values into helpful action.'],
      ['Why is patience a valuable character trait?', ['It helps us stay calm while waiting, learning difficult skills, or helping others', 'It makes people give up', 'It causes anger', 'It stops progress'], 'It helps us stay calm while waiting, learning difficult skills, or helping others', 'Trees take time to grow — so do great skills!', 'Patience builds resilience and self-control.'],
      ['What does "humility" look like when you win an award or score high?', ['Being grateful and encouraging others without boasting', 'Mocking classmates who struggled', 'Refusing to help anyone', 'Bragging loudly'], 'Being grateful and encouraging others without boasting', 'True champions lift others up!', 'Humility combines confidence with respect for others.'],
      ['Why should we protect animals and avoid cruelty?', ['Animals are living creatures that feel pain and deserve compassionate care', 'Animals feel nothing', 'Cruelty is entertaining', 'Only pets matter'], 'Animals are living creatures that feel pain and deserve compassionate care', 'Gentle stewardship protects all living creatures!', 'Kindness toward animals reflects compassionate character.']
    ],
    4: [
      ['What does "integrity" mean?', ['Consistently choosing honesty and strong moral principles even when nobody sees you', 'Following rules only when a teacher looks', 'Winning by cheating', 'Hiding the truth'], 'Consistently choosing honesty and strong moral principles even when nobody sees you', 'Character is what you do when no one is watching!', 'Integrity aligns private actions with honest values.'],
      ['How can a Grade 4 learner promote peace and prevent bullying at school?', ['Stand up kindly for peers, include others, and report bullying to a teacher', 'Join in teasing', 'Film fights', 'Stay silent always'], 'Stand up kindly for peers, include others, and report bullying to a teacher', 'Peacemakers protect the dignity of every classmate!', 'Inclusion and reporting unsafe behaviour keep schools safe.'],
      ['Why is environmental stewardship considered a moral duty across faiths?', ['Earth’s resources are entrusted to us to care for and pass on cleanly to future generations', 'Resources never run out', 'Pollution helps rivers', 'Nature does not matter'], 'Earth’s resources are entrusted to us to care for and pass on cleanly to future generations', 'Think about planting trees for children tomorrow!', 'Stewardship protects creation and sustains human life.'],
      ['What does self-control help a young person do?', ['Manage anger, resist negative peer pressure, and make wise choices', 'React angrily right away', 'Copy bad habits', 'Give up easily'], 'Manage anger, resist negative peer pressure, and make wise choices', 'Pausing before reacting protects friendships!', 'Self-control empowers wise, peaceful decisions.'],
      ['How does generosity differ from showing off?', ['True generosity gives quietly to meet a real need rather than seeking applause', 'Generosity demands praise', 'Generosity only gives broken items', 'They are identical'], 'True generosity gives quietly to meet a real need rather than seeking applause', 'Look at the motive behind giving!', 'Sincere generosity focuses on helping others.'],
      ['Why is respecting public and school property important?', ['Shared classrooms, books, and parks serve the entire community', 'Public items belong to no one so damage is fine', 'Replacements are free', 'Only home matters'], 'Shared classrooms, books, and parks serve the entire community', 'Caring for shared spaces shows civic responsibility!', 'Respecting shared resources benefits every learner.'],
      ['What does fairness (justice) require when sharing group work?', ['Everyone contributes honestly and receives fair recognition', 'One person does all the work while others play', 'Only favourites get credit', 'Ignoring quieter teammates'], 'Everyone contributes honestly and receives fair recognition', 'Fairness means equal respect and shared effort!', 'Justice in daily life starts with fair teamwork.'],
      ['How do healthy friendships help us grow?', ['True friends encourage good character, honesty, and hard work', 'True friends pressure you to break rules', 'True friends mock your dreams', 'True friends spread rumours'], 'True friends encourage good character, honesty, and hard work', 'Choose companions who bring out your best!', 'Positive friendships build confidence and integrity.']
    ],
    5: [
      ['How should a responsible leader in Grade 5 serve their classmates?', ['By setting a humble example, listening fairly, and helping others succeed', 'By bossing peers around unfairly', 'By breaking rules themselves', 'By favouring only close friends'], 'By setting a humble example, listening fairly, and helping others succeed', 'Servant leadership puts the group’s well-being first!', 'True leadership is rooted in service, fairness, and integrity.'],
      ['When facing peer pressure to do something dishonest, what is the wisest response?', ['Stand firmly by your values, say no politely, and seek support from trusted adults', 'Go along to fit in', 'Keep secrets that hurt others', 'Blame others later'], 'Stand firmly by your values, say no politely, and seek support from trusted adults', 'Moral courage means choosing right over popularity!', 'Assertive refusal protects your character and safety.'],
      ['Why is interfaith and cultural tolerance vital in Kenya?', ['It enables citizens of all backgrounds to live, learn, and build the nation in harmony', 'It forces everyone to think alike', 'It divides neighbours', 'It ignores kindness'], 'It enables citizens of all backgrounds to live, learn, and build the nation in harmony', 'Kenya’s National Anthem prays for peace, love, and unity!', 'Respecting diversity strengthens community peace.'],
      ['What does wise stewardship of time and talents mean?', ['Using your abilities diligently to learn, serve others, and improve your community', 'Wasting every afternoon', 'Hiding your talents out of laziness', 'Using gifts to harm others'], 'Using your abilities diligently to learn, serve others, and improve your community', 'Every learner has unique strengths worth developing!', 'Diligence turns God-given and learned abilities into service.'],
      ['How does reconciliation differ from simply ignoring a conflict?', ['Reconciliation involves honest dialogue, apology, forgiveness, and rebuilding trust', 'Ignoring fixes hurt feelings', 'Reconciliation means pretending nothing happened', 'Reconciliation spreads gossip'], 'Reconciliation involves honest dialogue, apology, forgiveness, and rebuilding trust', 'Healing a friendship requires truth and kindness!', 'Reconciliation restores genuine peace between people.'],
      ['Why is truthfulness in academic work (avoiding copying) important?', ['Honest effort builds real knowledge and trustworthy character', 'Copying teaches everything', 'Marks matter more than learning', 'Nobody notices'], 'Honest effort builds real knowledge and trustworthy character', 'Cheating only cheats yourself out of real understanding!', 'Academic honesty prepares you for lifelong integrity.'],
      ['How can young citizens care for people living with disabilities or hardship?', ['Treat them with full respect, offer practical inclusion, and never discriminate', 'Exclude them from games', 'Stare or tease', 'Ignore their ideas'], 'Treat them with full respect, offer practical inclusion, and never discriminate', 'Inclusion affirms the equal dignity of every human being!', 'Compassion and inclusion build a just society.'],
      ['What lesson does the Kenyan value of "Harambee" share with moral education?', ['Pulling together in unity and mutual care accomplishes great good for all', 'Working strictly alone always', 'Competing harshly', 'Refusing to help neighbours'], 'Pulling together in unity and mutual care accomplishes great good for all', '"Harambee" means "all pull together"!', 'Solidarity and cooperation uplift entire communities.']
    ]
  };
  // Grade-specific sorting activities (own wording, buckets and scenarios per grade — no shared template)
  const relSortByGrade = {
    1: { prompt: 'Sort each action into Helpful Values or Unhelpful Actions!', goodLabel: 'Kind & Honest', badLabel: 'Unhelpful',
      items: [['share', 'Sharing with a friend', 'good'], ['tease', 'Teasing someone', 'bad'], ['truth', 'Telling the truth', 'good'], ['litter', 'Dropping litter', 'bad']],
      hint: 'Which actions make our school kinder and happier?', exp: 'Sharing and telling the truth build a kind, trustworthy community!' },
    2: { prompt: 'Which actions bring peace and which cause trouble? Sort them!', goodLabel: 'Brings Peace', badLabel: 'Causes Trouble',
      items: [['sorry', 'Saying sorry and meaning it', 'good'], ['queue', 'Pushing in the queue', 'bad'], ['help', 'Helping a classmate who fell', 'good'], ['names', 'Calling someone names', 'bad']],
      hint: 'Think about how each action makes the other person feel.', exp: 'Apologising and helping bring peace; pushing and name-calling cause hurt and trouble.' },
    3: { prompt: 'Sort each choice into Responsible or Not Responsible.', goodLabel: 'Responsible', badLabel: 'Not Responsible',
      items: [['homework', 'Finishing homework on time', 'good'], ['tap', 'Leaving the tap running', 'bad'], ['tidy', 'Keeping your desk and books tidy', 'good'], ['blame', 'Blaming a friend for your mistake', 'bad']],
      hint: 'A responsible person looks after their duties and things.', exp: 'Doing your tasks and caring for belongings is responsible; wasting water and blaming others is not.' },
    4: { prompt: 'Which behaviours show integrity and which do not? Sort them.', goodLabel: 'Shows Integrity', badLabel: 'Lacks Integrity',
      items: [['change', 'Returning extra change a shopkeeper gave by mistake', 'good'], ['copy', 'Copying a friend’s answers in a test', 'bad'], ['admit', 'Admitting you broke a window', 'good'], ['credit', 'Taking credit for a teammate’s work', 'bad']],
      hint: 'Integrity means doing what is right even when no one is watching.', exp: 'Being honest when it costs you something shows integrity; copying and taking credit do not.' },
    5: { prompt: 'Sort each response to a conflict into Builds Peace or Harms Peace.', goodLabel: 'Builds Peace', badLabel: 'Harms Peace',
      items: [['listen', 'Listening to both sides before deciding', 'good'], ['gossip', 'Spreading gossip about the disagreement', 'bad'], ['apology', 'Offering a sincere apology', 'good'], ['revenge', 'Planning revenge', 'bad']],
      hint: 'Which responses help people rebuild trust?', exp: 'Listening and apologising lead to reconciliation; gossip and revenge deepen conflict.' }
  };
  for (let g = 1; g <= 5; g++) {
    const sk = `g${g}-religious`;
    relByGrade[g].forEach(([prompt, options, ans, hint, exp], i) => {
      list.push(q(g, sk, 'Religious Education', `mcq-${i + 1}`, i < 4 ? 'Kindness, Honesty & Respect' : 'Stewardship, Peace & Service', i < 4 ? 'values-respect' : 'peace-service', `KICD-G${g}-REL-1.1`, g <= 2 ? 'foundation' : (g <= 4 ? 'developing' : 'challenge'), 'mcq',
        prompt, { options }, ans, hint, exp));
    });
    const rs = relSortByGrade[g];
    list.push(q(g, sk, 'Religious Education', 'sort-1', 'Kindness, Honesty & Respect', 'values-respect', `KICD-G${g}-REL-1.2`, g <= 2 ? 'foundation' : 'developing', 'sorting',
      rs.prompt, {
        buckets: [{ id: 'good', label: rs.goodLabel }, { id: 'bad', label: rs.badLabel }],
        items: rs.items.map(([id, label, bucket]) => ({ id, label, bucket }))
      }, JSON.stringify(Object.fromEntries(rs.items.map(([id, , bucket]) => [id, bucket]))),
      rs.hint, rs.exp));
  }

  // --- AGRICULTURE AND NUTRITION (GRADES 4 & 5) ---
  const agriG4 = [
    ['What is "mulching" in a Kenyan vegetable garden?', ['Covering soil around plants with dry grass or leaves to keep moisture in and block weeds', 'Pulling up all crops', 'Burning topsoil', 'Flooding the field'], 'Covering soil around plants with dry grass or leaves to keep moisture in and block weeds', 'Think of a blanket protecting the soil from hot sun!', 'Mulching conserves soil moisture, suppresses weeds, and adds organic matter.'],
    ['Why do farmers make COMPOST MANURE from kitchen peels and dry leaves?', ['It enriches soil naturally with plant nutrients at low cost', 'It dries out soil', 'It kills earthworms', 'It replaces sunlight'], 'It enriches soil naturally with plant nutrients at low cost', 'Decomposed plant waste turns into dark, fertile humus!', 'Compost improves soil fertility and water retention organically.'],
    ['Which three food groups make up a BALANCED DIET?', ['Carbohydrates (energy), Proteins (body-building), and Vitamins/Minerals (protective)', 'Only sweets and soda', 'Only ugali every day', 'Only cooking oil'], 'Carbohydrates (energy), Proteins (body-building), and Vitamins/Minerals (protective)', 'Think of a plate with ugali, beans, and sukuma wiki!', 'A balanced meal includes energy, body-building, and protective foods.'],
    ['Which domestic animal gives us BOTH milk and meat while thriving in drier Kenyan counties?', ['Goat', 'Fish', 'Honeybee', 'Cat'], 'Goat', 'Hardy browsers kept widely across Kenya!', 'Goats provide milk, meat, and skins, and adapt well to varied climates.'],
    ['What is a "kitchen garden" (vertical or sack garden)?', ['A small garden near home growing fresh vegetables like sukuma wiki and spinach', 'A garden inside an oven', 'A forest of timber trees', 'A gravel road'], 'A small garden near home growing fresh vegetables like sukuma wiki and spinach', 'Even families with small spaces can grow vegetables in sacks or tins!', 'Kitchen gardens give families fresh, nutritious vegetables year-round.'],
    ['Why should vegetables like sukuma wiki be washed BEFORE cutting and cooked briefly?', ['Washing whole removes dirt and brief cooking preserves vitamins', 'Long boiling makes more vitamins', 'Cutting before washing adds vitamins', 'Dirt adds flavour'], 'Washing whole removes dirt and brief cooking preserves vitamins', 'Water-soluble vitamins wash away if soaked after chopping!', 'Washing before chopping and avoiding overcooking keeps nutrients intact.'],
    ['Which Kenyan crop is a major beverage cash crop grown in cool highland counties like Kericho and Nyeri?', ['Tea', 'Cactus', 'Seaweed', 'Coconut'], 'Tea', 'Green hillside estates in Kericho and Limuru are famous for it!', 'Kenya is one of the world’s leading producers of highland tea.'],
    ['Why should we keep poultry houses clean, dry, and well-ventilated?', ['To prevent diseases and keep chickens healthy and productive', 'So foxes can enter', 'To make chickens cold', 'To attract pests'], 'To prevent diseases and keep chickens healthy and productive', 'Clean housing prevents parasites and infections!', 'Good hygiene keeps farm animals healthy.'],
    ['Which vitamin-rich food protects our eyes and boosts immunity?', ['Carrots, mangoes, and dark green vegetables', 'Table salt', 'White sugar', 'Soda'], 'Carrots, mangoes, and dark green vegetables', 'Bright orange and leafy green foods are packed with Vitamin A & C!', 'Fruits and leafy vegetables are protective foods rich in vitamins.'],
    ['What is drip irrigation?', ['Delivering small drops of water directly to plant roots using pipes or bottles', 'Flooding the whole road', 'Spraying the roof', 'Waiting only for floods'], 'Delivering small drops of water directly to plant roots using pipes or bottles', 'It saves water by watering ONLY the roots!', 'Drip irrigation minimizes evaporation and conserves water in dry regions.']
  ];
  agriG4.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(4, 'g4-agriculture', 'Agriculture and Nutrition', `mcq-${i + 1}`, i < 5 ? 'Soil Care, Compost & Kitchen Gardens' : 'Balanced Diet, Crops & Livestock', i < 5 ? 'soil-gardens' : 'diet-livestock', 'KICD-G4-AGR-1.1', 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(4, 'g4-agriculture', 'Agriculture and Nutrition', 'sort-1', 'Balanced Diet, Crops & Livestock', 'diet-livestock', 'KICD-G4-AGR-1.2', 'developing', 'sorting',
      'Sort each Kenyan food into Energy Foods (Carbs) or Protective Foods (Vitamins)!', {
        buckets: [{ id: 'energy', label: 'Energy (Carbohydrates)' }, { id: 'prot', label: 'Protective (Vitamins)' }],
        items: [{ id: 'ugali', label: 'Ugali (Maize)', bucket: 'energy' }, { id: 'sukuma', label: 'Sukuma Wiki', bucket: 'prot' }, { id: 'sweetpot', label: 'Sweet Potatoes', bucket: 'energy' }, { id: 'mango', label: 'Ripe Mango', bucket: 'prot' }]
      }, JSON.stringify({ ugali: 'energy', sukuma: 'prot', sweetpot: 'energy', mango: 'prot' }),
      'Grains and tubers give energy; fruits and greens protect against illness!', 'Ugali and sweet potatoes give energy; sukuma wiki and mangoes provide protective vitamins.'),
    q(4, 'g4-agriculture', 'Agriculture and Nutrition', 'match-1', 'Soil Care, Compost & Kitchen Gardens', 'soil-gardens', 'KICD-G4-AGR-1.3', 'developing', 'matching',
      'Match each farming practice to its main benefit!', { pairs: [{ left: 'Mulching', right: 'Holds soil moisture' }, { left: 'Composting', right: 'Adds organic nutrients' }, { left: 'Weeding', right: 'Stops weeds stealing water' }] },
      JSON.stringify({ 0: 'Holds soil moisture', 1: 'Adds organic nutrients', 2: 'Stops weeds stealing water' }), 'Think about how each task helps crops thrive!', 'Mulching keeps moisture, compost feeds soil, weeding removes competition.')
  );

  const agriG5 = [
    ['How do TERRACES on sloped Kenyan hillsides prevent soil erosion?', ['Step-like ridges slow down rainwater runoff so soil stays in place', 'They speed up floods', 'They remove all crops', 'They replace soil with rocks'], 'Step-like ridges slow down rainwater runoff so soil stays in place', 'Think of steps cut across a steep hill in Machakos or Murang’a!', 'Terracing reduces water speed down slopes and traps fertile soil.'],
    ['What is "crop rotation" (e.g., planting beans after maize)?', ['Growing different crop families in turns so soil nutrients stay balanced and pests drop', 'Spinning plants in circles', 'Growing only maize forever', 'Leaving weeds to take over'], 'Growing different crop families in turns so soil nutrients stay balanced and pests drop', 'Legumes like beans naturally restore nitrogen to soil!', 'Crop rotation maintains soil fertility and interrupts pest cycles.'],
    ['Why are LEGUMES (beans, green grams, cowpeas) special for soil health?', ['Their root nodules fix nitrogen from the air into the soil', 'They remove all water', 'They harden clay', 'They grow without soil'], 'Their root nodules fix nitrogen from the air into the soil', 'Beneficial bacteria on bean roots fertilise the soil!', 'Legumes naturally replenish soil nitrogen.'],
    ['Which method preserves surplus fruits or green vegetables safely without a fridge?', ['Solar drying cleanly in a covered drier', 'Leaving them in muddy water', 'Piling them wet in a dark sack', 'Throwing them out'], 'Solar drying cleanly in a covered drier', 'Removing moisture stops mould and bacteria from growing!', 'Solar drying preserves food cleanly for dry seasons.'],
    ['What is agroforestry?', ['Growing useful trees together with crops or livestock on the same farm', 'Clearing all trees from Kenya', 'Farming underwater', 'Growing only grass'], 'Growing useful trees together with crops or livestock on the same farm', 'Think of shade trees or fruit trees bordering a maize shamba!', 'Agroforestry provides shade, windbreaks, fruit, and soil conservation.'],
    ['Why should raw meat and ready-to-eat salads NEVER be cut on the same unwashed board?', ['To prevent cross-contamination by harmful bacteria', 'To sharpen the knife', 'To save water', 'To mix colours'], 'To prevent cross-contamination by harmful bacteria', 'Raw meat can carry germs that cooking kills — salads are eaten raw!', 'Separating boards prevents foodborne illness.'],
    ['Which nutrient is essential for building strong bones and teeth in growing children?', ['Calcium (found in milk, omena, and leafy greens)', 'Cooking smoke', 'Pure sugar', 'Food colouring'], 'Calcium (found in milk, omena, and leafy greens)', 'Milk and small fish (omena) are packed with this mineral!', 'Calcium builds healthy bones and teeth.'],
    ['How does rainwater harvesting from roofs help Kenyan schools and farms?', ['It stores clean rain in tanks for drinking, handwashing, and dry-season gardening', 'It causes roof rust only', 'It wastes gutters', 'It stops rain'], 'It stores clean rain in tanks for drinking, handwashing, and dry-season gardening', 'Gutters guide roof rain into storage tanks!', 'Rainwater harvesting builds drought resilience.'],
    ['Which pest control practice is safest for bees and soil health?', ['Integrated pest management (crop rotation, handpicking, natural repellents) before harsh chemicals', 'Spraying double poison every day', 'Burning the whole field', 'Killing bees'], 'Integrated pest management (crop rotation, handpicking, natural repellents) before harsh chemicals', 'Bees pollinate our crops — we must protect them!', 'Natural and integrated pest control protects pollinators and food safety.'],
    ['Why is reading expiry dates on packaged food important?', ['Expired food may spoil and cause food poisoning', 'Dates are just decorations', 'Older food is always sweeter', 'Packages never expire'], 'Expired food may spoil and cause food poisoning', 'Always check "Best Before" or "Use By" before eating!', 'Checking expiry dates ensures food safety.']
  ];
  agriG5.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(5, 'g5-agriculture', 'Agriculture and Nutrition', `mcq-${i + 1}`, i < 5 ? 'Soil Conservation & Sustainable Farming' : 'Food Hygiene, Preservation & Nutrition', i < 5 ? 'conservation-farming' : 'food-nutrition', 'KICD-G5-AGR-2.1', 'challenge', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(5, 'g5-agriculture', 'Agriculture and Nutrition', 'sa-1', 'Soil Conservation & Sustainable Farming', 'conservation-farming', 'KICD-G5-AGR-2.2', 'challenge', 'short-answer',
      'What farming method cuts step-like ridges across hillsides to stop soil erosion? (One word: t_______)', { placeholder: 'One word', acceptedAnswers: ['terracing', 'terraces'] }, 'terracing',
      'Starts with "terrac..."!', 'Terracing slows down rainwater on steep slopes to conserve soil.')
  );

  // --- SOCIAL STUDIES (GRADES 4 & 5) ---
  const socG4 = [
    ['What are the FOUR main cardinal points of a compass?', ['North, South, East, West', 'Up, Down, Left, Right', 'Morning, Noon, Evening, Night', 'Sun, Moon, Stars, Wind'], 'North, South, East, West', 'Remember: Never Eat Soggy Weetabix -> N, E, S, W!', 'The four cardinal points are North, South, East, and West.'],
    ['Which direction does the sun appear to rise from every morning in Kenya?', ['East', 'West', 'North', 'South'], 'East', 'Think of the Indian Ocean coast to the east!', 'The sun rises in the East and sets in the West.'],
    ['How many counties make up the Republic of Kenya?', ['47 counties', '12 counties', '25 counties', '100 counties'], '47 counties', 'Kenya’s 2010 Constitution established 47 devolved counties!', 'Kenya has 47 counties, each headed by a Governor.'],
    ['What is the highest mountain in Kenya?', ['Mount Kenya', 'Mount Longonot', 'Ngong Hills', 'Menengai Crater'], 'Mount Kenya', 'Our country is named after this snow-capped peak!', 'Mount Kenya (5,199 m) is Kenya’s highest mountain and second highest in Africa.'],
    ['Which colour on the Kenyan National Flag represents our fertile land and natural wealth?', ['Green', 'Black', 'Red', 'White'], 'Green', 'Think of lush tea hills, forests, and farms!', 'Green symbolises Kenya’s rich land and natural resources (Black = people, Red = struggle for freedom, White = peace).'],
    ['Which ocean borders Kenya along the coast (Mombasa, Kilifi, Kwale, Lamu)?', ['Indian Ocean', 'Atlantic Ocean', 'Arctic Ocean', 'Pacific Ocean'], 'Indian Ocean', 'Ships sail from Mombasa Port into this warm ocean!', 'The Indian Ocean lies along Kenya’s south-eastern coast.'],
    ['What is the largest freshwater lake in Africa, bordering Kisumu, Homa Bay, and Migori?', ['Lake Victoria', 'Lake Turkana', 'Lake Magadi', 'Lake Nakuru'], 'Lake Victoria', 'Fishing boats launch onto it from Kisumu!', 'Lake Victoria is Africa’s largest lake by surface area.'],
    ['Who is the elected head of a County Government in Kenya?', ['County Governor', 'Class Prefect', 'Chief Justice', 'Ambassador'], 'County Governor', 'Each of Kenya’s 47 counties elects this leader!', 'A Governor leads the county executive government.'],
    ['Which is a fundamental RIGHT of every child in Kenya?', ['The right to education, safety, and healthcare', 'The right to skip rules forever', 'The right to work in mines', 'The right to harm others'], 'The right to education, safety, and healthcare', 'Every child deserves learning, protection, and care!', 'Kenya’s Constitution and Children Act protect children’s rights to education, health, and safety.'],
    ['What is the capital city of Kenya?', ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru'], 'Nairobi', 'Known as the Green City in the Sun!', 'Nairobi is Kenya’s capital and largest city.']
  ];
  socG4.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(4, 'g4-social', 'Social Studies', `mcq-${i + 1}`, i < 5 ? 'Compass, Counties & Kenyan Physical Features' : 'National Symbols, Governance & Child Rights', i < 5 ? 'maps-features' : 'symbols-rights', 'KICD-G4-SOC-1.1', 'developing', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(4, 'g4-social', 'Social Studies', 'match-1', 'National Symbols, Governance & Child Rights', 'symbols-rights', 'KICD-G4-SOC-1.2', 'developing', 'matching',
      'Match each colour of the Kenyan flag to what it represents!', { pairs: [{ left: 'Black', right: 'The people of Kenya' }, { left: 'Green', right: 'Fertile land & natural wealth' }, { left: 'White', right: 'Peace and unity' }, { left: 'Red', right: 'Blood shed for independence' }] },
      JSON.stringify({ 0: 'The people of Kenya', 1: 'Fertile land & natural wealth', 2: 'Peace and unity', 3: 'Blood shed for independence' }), 'Think of Kenya’s pride and history!', 'Every colour on the Kenyan flag tells our nation’s story!')
  );

  const socG5 = [
    ['Which great geographical valley runs north-to-south through Kenya with lakes like Turkana, Baringo, Nakuru, and Naivasha?', ['The Great Rift Valley', 'The Sahara Basin', 'The Nile Delta', 'The Congo Basin'], 'The Great Rift Valley', 'Look down from the viewpoint along the Nairobi–Nakuru highway!', 'The Great Rift Valley is one of East Africa’s most striking physical features.'],
    ['Which is the longest river in Kenya, flowing from the central highlands to the Indian Ocean?', ['River Tana', 'River Mara', 'River Nzoia', 'River Ewaso Nyiro'], 'River Tana', 'It supplies major hydroelectric dams (Seven Forks) and irrigation!', 'River Tana (about 1,000 km) is Kenya’s longest river.'],
    ['Which neighbouring country lies directly to the WEST of Kenya?', ['Uganda', 'Somalia', 'Ethiopia', 'Indian Ocean'], 'Uganda', 'Cross the border at Busia or Malaba to enter it!', 'Uganda borders Kenya to the west (Tanzania to the south, Ethiopia & South Sudan to the north, Somalia to the east).'],
    ['Which economic activity is the backbone of Kenya’s economy, employing millions of families?', ['Agriculture (tea, horticulture, maize, dairy)', 'Snow skiing', 'Shipbuilding only', 'Whaling'], 'Agriculture (tea, horticulture, maize, dairy)', 'Kenya exports world-famous tea, coffee, and cut flowers!', 'Agriculture is Kenya’s leading economic sector alongside tourism and services.'],
    ['Why is tourism (e.g., Maasai Mara, Amboseli, Tsavo, Diani) important to Kenya?', ['It creates jobs, earns foreign exchange, and supports wildlife conservation', 'It removes wildlife', 'It stops schools', 'It replaces farming'], 'It creates jobs, earns foreign exchange, and supports wildlife conservation', 'Think about park rangers, guides, hotels, and craft makers!', 'Sustainable tourism boosts livelihoods and funds conservation.'],
    ['What are the THREE arms of the National Government of Kenya?', ['Executive, Legislature (Parliament), and Judiciary', 'Teachers, Doctors, Farmers', 'Counties, Towns, Villages', 'Roads, Railways, Ports'], 'Executive, Legislature (Parliament), and Judiciary', 'One implements laws, one makes laws, and one interprets laws!', 'Separation of powers divides government into Executive, Legislature, and Judiciary.'],
    ['Which Kenyan port city is home to Fort Jesus, a UNESCO World Heritage Site?', ['Mombasa', 'Nakuru', 'Eldoret', 'Nyeri'], 'Mombasa', 'Built along Kenya’s coast in the 1590s!', 'Fort Jesus stands overlooking the old harbour in Mombasa.'],
    ['What is the role of the Independent Electoral and Boundaries Commission (IEBC) in Kenya?', ['Conducting free, fair, and transparent elections', 'Building schools', 'Treating patients', 'Predicting weather'], 'Conducting free, fair, and transparent elections', 'Look at the word "Electoral" in its name!', 'IEBC oversees voter registration and national/county elections.'],
    ['How do good Kenyan citizens contribute to national development?', ['Obeying laws, caring for the environment, paying fair taxes, and respecting others', 'Destroying road signs', 'Ignoring community needs', 'Spreading rumours'], 'Obeying laws, caring for the environment, paying fair taxes, and respecting others', 'Responsible citizenship strengthens every county!', 'Active, law-abiding citizens build a prosperous Kenya.'],
    ['Which famous Kenyan environmentalist won the Nobel Peace Prize in 2004 for founding the Green Belt Movement?', ['Prof. Wangari Maathai', 'Jomo Kenyatta', 'Eliud Kipchoge', 'Dedan Kimathi'], 'Prof. Wangari Maathai', 'She championed planting millions of trees across Kenya!', 'Prof. Wangari Maathai was the first African woman to win the Nobel Peace Prize.']
  ];
  socG5.forEach(([prompt, options, ans, hint, exp], i) => {
    list.push(q(5, 'g5-social', 'Social Studies', `mcq-${i + 1}`, i < 5 ? 'Kenya’s Geography, Borders & Economy' : 'Governance, Heritage & Active Citizenship', i < 5 ? 'geography-economy' : 'governance-citizenship', 'KICD-G5-SOC-2.1', 'challenge', 'mcq',
      prompt, { options }, ans, hint, exp));
  });
  list.push(
    q(5, 'g5-social', 'Social Studies', 'match-1', 'Kenya’s Geography, Borders & Economy', 'geography-economy', 'KICD-G5-SOC-2.2', 'challenge', 'matching',
      'Match each Kenyan landmark to its location or feature!', { pairs: [{ left: 'Mount Kenya', right: 'Highest peak in Kenya' }, { left: 'Maasai Mara', right: 'Famous wildebeest migration reserve' }, { left: 'River Tana', right: 'Longest river in Kenya' }, { left: 'Fort Jesus', right: 'Historic site in Mombasa' }] },
      JSON.stringify({ 0: 'Highest peak in Kenya', 1: 'Famous wildebeest migration reserve', 2: 'Longest river in Kenya', 3: 'Historic site in Mombasa' }), 'Connect each Kenyan treasure to what makes it special!', 'Mount Kenya, Maasai Mara, River Tana, and Fort Jesus are iconic Kenyan landmarks.'),
    q(5, 'g5-social', 'Social Studies', 'sa-1', 'Governance, Heritage & Active Citizenship', 'governance-citizenship', 'KICD-G5-SOC-2.3', 'challenge', 'short-answer',
      'How many counties does Kenya have? (Type the number)', { placeholder: 'Enter number', acceptedAnswers: ['47'] }, '47',
      'It is between 45 and 50!', 'Kenya has 47 counties under the 2010 Constitution.')
  );

  return list;
}

function getAllPrimaryNonMathQuestions() {
  return [
    ...buildEnglishQuestions(),
    ...buildKiswahiliQuestions(),
    ...buildEnvScienceQuestions(),
    ...buildCreativeReligiousAgriSocialQuestions()
  ];
}

module.exports = { getAllPrimaryNonMathQuestions };

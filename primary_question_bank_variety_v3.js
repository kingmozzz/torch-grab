/**
 * Myro Educational Platform — Grades 1–5 Rich Question Variety Bank (V3)
 *
 * Restores deep interaction variety across ALL Grades 1–5 and ALL KICD learning areas:
 *   - `visual-counter` (Count illustrated mangoes, apples, bananas, pencils, coins)
 *   - `picture-select` (Tap the matching shape, animal, food, letter sound, Kiswahili word)
 *   - `true-false` (Age-appropriate illustrated True or False statements)
 *   - `ordering` (Arrange numbers, life cycles, stories & daily steps in order)
 *   - `picture-reading` (Illustrated Kenyan mini-stories with comprehension questions)
 *   - `puzzle` (Visual pattern rows, comparison & logic puzzles)
 *   - `number-sequence` (Fill in the missing number across Grades 1–5)
 *   - `word-builder` (English & Kiswahili letter-tile spelling)
 *   - Illustrated `mcq` (Count-objects, group-add, take-away, compare-groups)
 *
 * Every question is KICD-aligned, age-scaled by grade, uses verified SVG visual kinds
 * from primary_illustrations.js, and has a stable unique ID & variantGroup.
 */
'use strict';

function slugify(str) {
  return String(str || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'general';
}

function qItem(id, gradeNum, subjectKey, subjectName, topic, objective, difficulty, questionType, prompt, payload, correctAnswer, hint, explanation, extra = {}) {
  return {
    id,
    grade: `Grade ${gradeNum}`,
    gradeNum,
    subjectKey,
    subjectName,
    topic,
    topicSlug: slugify(topic),
    learningObjective: objective,
    kicdRef: extra.kicdRef || `KICD-G${gradeNum}-${subjectKey.split('-')[1].toUpperCase()}-V3`,
    difficulty,
    questionType,
    variantGroup: extra.variantGroup || `v3-${id}`,
    prompt,
    visual: extra.visual || null,
    payload: payload || {},
    correctAnswer: String(correctAnswer),
    hint,
    explanation,
    xpValue: extra.xpValue || (5 + gradeNum),
    starWeight: 1
  };
}

function getAllVarietyV3Questions() {
  return [
    // =========================================================================
    // GRADE 1 — LARGE ILLUSTRATIONS, MINIMAL READING, PLAYFUL VARIETY
    // =========================================================================

    // Grade 1 Mathematical Activities
    qItem('v3-g1-math-tap-cnt-1', 1, 'g1-maths', 'Mathematical Activities', 'Numbers and Counting',
      'Count up to 10 concrete illustrated objects accurately', 'foundation', 'mcq',
      'How many ripe mangoes can you count in the picture?',
      { options: ['4', '5', '6', '7'] }, '5',
      'Point to each mango and count slowly: 1, 2, 3, 4, 5!',
      'There are 5 bright mangoes shown in the picture.',
      { visual: { type: 'count-objects', item: 'mango', count: 5, caption: 'Count the mangoes' } }),

    qItem('v3-g1-math-tap-cnt-2', 1, 'g1-maths', 'Mathematical Activities', 'Numbers and Counting',
      'Count up to 10 concrete illustrated objects accurately', 'foundation', 'mcq',
      'Count the red apples carefully. How many apples are there?',
      { options: ['6', '7', '8', '9'] }, '7',
      'Count each apple one by one from left to right.',
      'There are 7 red apples in total.',
      { visual: { type: 'count-objects', item: 'apple', count: 7, caption: 'Count the apples' } }),

    qItem('v3-g1-math-add-vis-1', 1, 'g1-maths', 'Mathematical Activities', 'Addition',
      'Add two single-digit numbers using visual objects', 'foundation', 'mcq',
      'Add the two groups of bananas together! How many bananas in all?',
      { options: ['5', '6', '7', '8'] }, '7',
      'Count the 4 bananas on the left, then count on 3 more: 5, 6, 7!',
      '4 bananas + 3 bananas = 7 bananas.',
      { visual: { kind: 'banana', layout: 'group-add', leftCount: 4, rightCount: 3, op: '+' } }),

    qItem('v3-g1-math-sub-vis-1', 1, 'g1-maths', 'Mathematical Activities', 'Subtraction',
      'Subtract single-digit numbers using visual take-away', 'foundation', 'mcq',
      'Mia had 6 oranges and shared 2 with her friend. How many oranges are left?',
      { options: ['3', '4', '5', '6'] }, '4',
      'Count only the oranges that do NOT have a cross on them.',
      '6 take away 2 leaves 4 oranges.',
      { visual: { kind: 'orange', layout: 'take-away', totalCount: 6, takeAway: 2 } }),

    qItem('v3-g1-math-pic-shape-1', 1, 'g1-maths', 'Mathematical Activities', 'Shapes and Patterns',
      'Identify circular objects in the environment', 'foundation', 'picture-select',
      'Tap the object that is shaped like a CIRCLE!',
      { choices: [
        { id: 'bicycle-wheel', label: 'Bicycle Wheel', visualKind: 'bicycle-wheel' },
        { id: 'door', label: 'Classroom Door', visualKind: 'door' },
        { id: 'samosa', label: 'Samosa', visualKind: 'samosa' }
      ] }, 'bicycle-wheel',
      'A circle is completely round with no corners!',
      'A bicycle wheel is round like a circle.'
    ),

    qItem('v3-g1-math-pic-shape-2', 1, 'g1-maths', 'Mathematical Activities', 'Shapes and Patterns',
      'Identify triangular shapes in everyday Kenyan items', 'foundation', 'picture-select',
      'Tap the picture shaped like a TRIANGLE (3 sides)!',
      { choices: [
        { id: 'clock', label: 'Round Clock', visualKind: 'clock' },
        { id: 'samosa', label: 'Samosa', visualKind: 'samosa' },
        { id: 'book', label: 'Story Book', visualKind: 'book' }
      ] }, 'samosa',
      'Count the corners: a triangle has 3 corners and 3 straight sides!',
      'A samosa has 3 sides and 3 corners — it is a triangle!'
    ),

    qItem('v3-g1-math-tf-1', 1, 'g1-maths', 'Mathematical Activities', 'Numbers and Counting',
      'Compare two small quantities using more/less', 'foundation', 'true-false',
      'Basket A has MORE apples than Basket B. Is this True or False?',
      { statement: 'Basket A has MORE apples than Basket B.' }, 'True',
      'Count Basket A (6 apples) and Basket B (3 apples). Which is bigger?',
      'True! 6 apples is more than 3 apples.',
      { visual: { type: 'compare-groups', item: 'apple', leftCount: 6, rightCount: 3, leftLabel: 'Basket A', rightLabel: 'Basket B' } }),

    qItem('v3-g1-math-tf-2', 1, 'g1-maths', 'Mathematical Activities', 'Shapes and Patterns',
      'Recognise properties of basic 2D shapes', 'foundation', 'true-false',
      'A triangle has 4 corners. Is this True or False?',
      { statement: 'A triangle has 4 corners.' }, 'False',
      'Count the sharp corners on the triangle picture!',
      'False! A triangle has 3 corners and 3 sides.',
      { visual: { type: 'single-picture', item: 'triangle', caption: 'Count the corners' } }),

    qItem('v3-g1-math-puz-1', 1, 'g1-maths', 'Mathematical Activities', 'Shapes and Patterns',
      'Complete a repeating ABAB visual pattern', 'foundation', 'puzzle',
      'Look at the fruit pattern! Which fruit comes next in the ? box?',
      { options: ['Mango', 'Apple', 'Banana'] }, 'Mango',
      'Say the pattern out loud: Mango, Apple, Mango, Apple, ...',
      'The pattern repeats Mango, Apple — so Mango comes next!',
      { visual: { type: 'pattern-row', items: ['mango', 'apple', 'mango', 'apple', '?'] } }),

    qItem('v3-g1-math-ord-1', 1, 'g1-maths', 'Mathematical Activities', 'Numbers and Counting',
      'Arrange numbers 1 to 10 in ascending order', 'foundation', 'ordering',
      'Arrange these numbers from SMALLEST to BIGGEST!',
      { items: ['7', '2', '5', '9'], correctOrder: ['2', '5', '7', '9'] }, '2, 5, 7, 9',
      'Start with the smallest number (2) at the top and build up to 9!',
      'From smallest to biggest: 2, 5, 7, 9.'
    ),

    qItem('v3-g1-math-cnt-pencil', 1, 'g1-maths', 'Mathematical Activities', 'Numbers and Counting',
      'Count objects into a set up to 10', 'foundation', 'visual-counter',
      'Pack 4 pencils into the basket for school!',
      { itemKind: 'pencil', itemLabel: 'pencil', itemPlural: 'pencils', targetCount: 4, totalAvailable: 8 }, '4',
      'Tap or drag pencils one by one: 1, 2, 3, 4!',
      'Great counting! 4 pencils are ready for class.'
    ),

    qItem('v3-g1-math-seq-missing', 1, 'g1-maths', 'Mathematical Activities', 'Numbers and Counting',
      'Fill in a missing number in a sequence within 10', 'foundation', 'number-sequence',
      'Fill in the missing number on the number path: 3, 4, __, 6!',
      { sequence: [3, 4, null, 6], answers: { 2: '5' }, choices: ['2', '5', '7', '8'] }, '3, 4, 5, 6',
      'Count aloud: three, four, ___, six!',
      '5 comes right between 4 and 6.'
    ),

    // Grade 1 English Language Activities
    qItem('v3-g1-eng-read-1', 1, 'g1-english', 'English Language Activities', 'Picture Reading',
      'Understand a short illustrated sentence', 'foundation', 'picture-reading',
      'What does Amina have in her yellow basket?',
      { passage: 'Amina walks to the sunny market. She has three sweet mangoes in her basket.', options: ['Three sweet mangoes', 'Two blue umbrellas', 'Four big stones'] },
      'Three sweet mangoes',
      'Read the second sentence carefully and look at the picture!',
      'The story says Amina has three sweet mangoes in her basket.',
      { visual: { type: 'count-objects', item: 'mango', count: 3, caption: "Amina's Basket" } }),

    qItem('v3-g1-eng-tf-1', 1, 'g1-english', 'English Language Activities', 'Phonics and Words',
      'Match initial letter sounds to everyday words', 'foundation', 'true-false',
      'The word "APPLE" begins with the letter A. True or False?',
      { statement: '"APPLE" starts with the letter A.' }, 'True',
      'Say "A-a-apple" slowly!',
      'True! Apple starts with the letter A.',
      { visual: { type: 'single-picture', item: 'apple', caption: 'Apple' } }),

    qItem('v3-g1-eng-pic-1', 1, 'g1-english', 'English Language Activities', 'Everyday Vocabulary',
      'Match spoken/written everyday words to pictures', 'foundation', 'picture-select',
      'Tap the picture of a UMBRELLA!',
      { choices: [
        { id: 'umbrella', label: 'Umbrella', visualKind: 'umbrella' },
        { id: 'drum', label: 'Drum', visualKind: 'drum' },
        { id: 'school-bag', label: 'School Bag', visualKind: 'school-bag' }
      ] }, 'umbrella',
      'We carry an umbrella when it rains!',
      'Well done! That is an umbrella.'
    ),

    qItem('v3-g1-eng-ord-1', 1, 'g1-english', 'English Language Activities', 'Story Sequencing',
      'Order simple morning routine events', 'foundation', 'ordering',
      'Put your morning steps in the right order from FIRST to LAST!',
      { items: ['Walk to school', 'Wake up in the morning', 'Brush your teeth'], correctOrder: ['Wake up in the morning', 'Brush your teeth', 'Walk to school'] },
      'Wake up in the morning, Brush your teeth, Walk to school',
      'What do you do first when the sun rises?',
      'First wake up, next brush your teeth, then walk to school!'
    ),

    // Grade 1 Kiswahili Language Activities
    qItem('v3-g1-kis-pic-1', 1, 'g1-kiswahili', 'Kiswahili Language Activities', 'Msamiati wa Nyumbani',
      'Tambua picha zinazolingana na maneno ya Kiswahili', 'foundation', 'picture-select',
      'Gusa picha ya NDIZI!',
      { choices: [
        { id: 'banana', label: 'Ndizi', visualKind: 'banana' },
        { id: 'sun', label: 'Jua', visualKind: 'sun' },
        { id: 'book', label: 'Kitabu', visualKind: 'book' }
      ] }, 'banana',
      'Ndizi ni tunda tamu la rangi ya manjano!',
      'Vizuri sana! Ndizi ni banana.'
    ),

    qItem('v3-g1-kis-tf-1', 1, 'g1-kiswahili', 'Kiswahili Language Activities', 'Maamkizi na Msamiati',
      'Tumia maamkizi sahihi ya Kiswahili', 'foundation', 'true-false',
      'Mtu akisema "Shikamoo", tunajibu "Marahaba". Kweli (True) au Si Kweli (False)?',
      { statement: 'Jibu la "Shikamoo" ni "Marahaba".' }, 'True',
      'Fikiria jinsi tunavyowaamkia wakubwa kwa heshima!',
      'Kweli! Jibu sahihi la "Shikamoo" ni "Marahaba".',
      { visual: { type: 'single-picture', item: 'sun', caption: 'Maamkizi ya Heshima' } }),

    qItem('v3-g1-kis-cnt-1', 1, 'g1-kiswahili', 'Kiswahili Language Activities', 'Kuhesabu kwa Kiswahili',
      'Hesabu vitu 1 hadi 10 kwa Kiswahili', 'foundation', 'mcq',
      'Kuna maembe mangapi kwenye picha hii?',
      { options: ['Matatu (3)', 'Manne (4)', 'Matano (5)'] }, 'Manne (4)',
      'Hesabu pamoja: moja, mbili, tatu, nne!',
      'Kuna maembe manne (4) kwenye picha.',
      { visual: { type: 'count-objects', item: 'mango', count: 4, caption: 'Hesabu maembe' } }),

    qItem('v3-g1-kis-wb-1', 1, 'g1-kiswahili', 'Kiswahili Language Activities', 'Kuunda Maneno',
      'Unda maneno rahisi ya silabi mbili', 'foundation', 'word-builder',
      'Panga herufi kuunda neno la Kiswahili "JUA" (Sun)!',
      { targetWord: 'JUA', tiles: ['A', 'J', 'U'] }, 'JUA',
      'Anza na herufi J, kisha U, kisha A!',
      'Hongera! J-U-A ni JUA.',
      { visual: { type: 'single-picture', item: 'sun' } }),

    // Grade 1 Environmental Activities
    qItem('v3-g1-env-pic-1', 1, 'g1-env', 'Environmental Activities', 'Animals Around Us',
      'Identify wild Kenyan animals', 'foundation', 'picture-select',
      'Tap the tall animal with a very long neck (Giraffe / Twiga)!',
      { choices: [
        { id: 'giraffe', label: 'Giraffe', visualKind: 'giraffe' },
        { id: 'fish', label: 'Fish', visualKind: 'fish' },
        { id: 'goat', label: 'Goat', visualKind: 'goat' }
      ] }, 'giraffe',
      'Which animal can reach the tallest tree leaves?',
      'A giraffe has a long neck to eat leaves high up in acacia trees!'
    ),

    qItem('v3-g1-env-tf-1', 1, 'g1-env', 'Environmental Activities', 'Living and Non-Living Things',
      'Distinguish living plants from non-living stones', 'foundation', 'true-false',
      'A green plant needs water and sunlight to grow. True or False?',
      { statement: 'A green plant needs water and sunlight to grow.' }, 'True',
      'Think about what happens when we water flowers in the garden!',
      'True! Plants are living things that need water and sunlight.',
      { visual: { type: 'single-picture', item: 'flower', caption: 'Living Plant' } }),

    qItem('v3-g1-env-read-1', 1, 'g1-env', 'Environmental Activities', 'Weather and Sky',
      'Recognise rainy weather clothing and tools', 'foundation', 'picture-reading',
      'What should Otieno carry when dark rain clouds fill the sky?',
      { passage: 'Dark grey clouds gather in the sky over Kisumu. Cool raindrops begin to fall on the roof.', options: ['An umbrella', 'A dry feather', 'A wooden drum'] },
      'An umbrella',
      'What keeps you dry when rain falls from the clouds?',
      'An umbrella keeps Otieno dry in the rain!',
      { visual: { type: 'single-picture', item: 'rain', caption: 'Rainy Weather' } }),

    // Grade 1 Creative & Religious
    qItem('v3-g1-cre-pic-1', 1, 'g1-creative', 'Creative Activities', 'Musical Instruments',
      'Identify traditional Kenyan percussion instruments', 'foundation', 'picture-select',
      'Tap the musical instrument we play by beating with our hands!',
      { choices: [
        { id: 'drum', label: 'Drum (Ngoma)', visualKind: 'drum' },
        { id: 'football', label: 'Football', visualKind: 'football' },
        { id: 'umbrella', label: 'Umbrella', visualKind: 'umbrella' }
      ] }, 'drum',
      'Think of the rhythmic sound "boom-boom" at a celebration!',
      'A drum (ngoma) is a percussion instrument played with hands or sticks.'
    ),

    qItem('v3-g1-cre-puz-1', 1, 'g1-creative', 'Creative Activities', 'Art Patterns',
      'Continue a simple colour and shape art pattern', 'foundation', 'puzzle',
      'Finish the beading pattern! Which shape comes next?',
      { options: ['Circle', 'Triangle', 'Square'] }, 'Triangle',
      'Read the shapes: Triangle, Circle, Triangle, Circle, ...',
      'The pattern alternates Triangle and Circle, so Triangle comes next!',
      { visual: { type: 'pattern-row', items: ['triangle', 'circle', 'triangle', 'circle', '?'] } }),

    qItem('v3-g1-rel-tf-1', 1, 'g1-religious', 'Religious Education', 'Kindness and Sharing',
      'Demonstrate kindness and sharing with classmates', 'foundation', 'true-false',
      'Sharing your extra pencil with a classmate who forgot theirs shows kindness. True or False?',
      { statement: 'Sharing with a classmate shows kindness.' }, 'True',
      'How does it feel when a friend helps you?',
      'True! Helping and sharing brings joy and friendship.',
      { visual: { type: 'single-picture', item: 'pencil', caption: 'Sharing Kindly' } }),

    qItem('v3-g1-rel-read-1', 1, 'g1-religious', 'Religious Education', 'Gratitude and Care',
      'Show care for nature and family', 'foundation', 'picture-reading',
      'How did Wanjiku show care for the school garden?',
      { passage: 'Every morning before class, Wanjiku brings a jug of clean water to water the young tree seedlings.', options: ['By watering the young trees', 'By pulling out the leaves', 'By hiding the watering jug'] },
      'By watering the young trees',
      'Look at what Wanjiku does every morning!',
      'Wanjiku cared for creation by watering the young tree seedlings.',
      { visual: { type: 'single-picture', item: 'tree', caption: 'Caring for Trees' } }),

    // =========================================================================
    // GRADE 2 — COUNTING ON, SEQUENCES, VOCABULARY, STORIES & VISUAL VARIETY
    // =========================================================================

    // Grade 2 Mathematical Activities
    qItem('v3-g2-math-cnt-1', 2, 'g2-maths', 'Mathematical Activities', 'Numbers up to 100',
      'Count groups of objects accurately up to 12', 'foundation', 'visual-counter',
      'Put 8 Kenyan coins into the savings basket!',
      { itemKind: 'coin', itemLabel: 'coin', itemPlural: 'coins', targetCount: 8, totalAvailable: 10 }, '8',
      'Count carefully as you drop each coin until the counter shows 8!',
      'Well done! 8 coins counted into the basket.'
    ),

    qItem('v3-g2-math-seq-1', 2, 'g2-maths', 'Mathematical Activities', 'Skip Counting',
      'Skip count in twos and tens', 'foundation', 'number-sequence',
      'Fill in the missing number when skip-counting by 10s: 10, 20, __, 40, 50!',
      { sequence: [10, 20, null, 40, 50], answers: { 2: '30' }, choices: ['25', '30', '35', '60'] }, '10, 20, 30, 40, 50',
      'Add 10 to 20: 20 + 10 = ?',
      'Skip counting by 10 gives 10, 20, 30, 40, 50.'
    ),

    qItem('v3-g2-math-ord-1', 2, 'g2-maths', 'Mathematical Activities', 'Ordering Numbers',
      'Order 2-digit numbers from smallest to largest', 'developing', 'ordering',
      'Arrange these numbers from SMALLEST to LARGEST!',
      { items: ['48', '19', '63', '25'], correctOrder: ['19', '25', '48', '63'] }, '19, 25, 48, 63',
      'Look at the tens digit first: 1 ten, 2 tens, 4 tens, 6 tens!',
      'Comparing tens gives 19, 25, 48, 63.'
    ),

    qItem('v3-g2-math-tf-1', 2, 'g2-maths', 'Mathematical Activities', 'Addition and Subtraction',
      'Verify basic addition and subtraction facts within 50', 'foundation', 'true-false',
      '14 + 6 equals 20. Is this True or False?',
      { statement: '14 + 6 = 20' }, 'True',
      'Start at 14 and count on 6 more: 15, 16, 17, 18, 19, 20!',
      'True! 4 + 6 = 10, so 14 + 6 = 20.',
      { visual: { type: 'single-picture', item: 'star', caption: '14 + 6 = ?' } }),

    qItem('v3-g2-math-puz-1', 2, 'g2-maths', 'Mathematical Activities', 'Patterns and Puzzles',
      'Solve a repeating AABB visual pattern', 'developing', 'puzzle',
      'Spot the pattern rule! What belongs in the ? spot?',
      { options: ['Banana', 'Star', 'Orange'] }, 'Banana',
      'Look in pairs: Star, Star, Banana, Banana, Star, Star, ...',
      'The pattern repeats two Stars then two Bananas, so Banana comes next!',
      { visual: { type: 'pattern-row', items: ['star', 'star', 'banana', 'banana', 'star', 'star', '?'] } }),

    qItem('v3-g2-math-pic-1', 2, 'g2-maths', 'Mathematical Activities', 'Shapes and Measurement',
      'Identify rectangular everyday objects', 'foundation', 'picture-select',
      'Tap the object that has a RECTANGLE shape (two long sides and two short sides)!',
      { choices: [
        { id: 'door', label: 'Door', visualKind: 'door' },
        { id: 'orange', label: 'Orange', visualKind: 'orange' },
        { id: 'samosa', label: 'Samosa', visualKind: 'samosa' }
      ] }, 'door',
      'A rectangle has 4 straight sides and 4 square corners!',
      'A classroom door is shaped like a rectangle.'
    ),

    // Grade 2 English
    qItem('v3-g2-eng-read-1', 2, 'g2-english', 'English Language Activities', 'Reading Comprehension',
      'Answer literal questions from a short 3-sentence Kenyan story', 'foundation', 'picture-reading',
      'Where did Juma and his sister buy fresh sukuma wiki?',
      { passage: 'On Saturday morning, Juma walked with his sister to Wakulima Market. They bought fresh green sukuma wiki and sweet bananas. On the way home, they carried the woven basket together.', options: ['At Wakulima Market', 'Inside the library', 'On top of a hill'] },
      'At Wakulima Market',
      'Check the first sentence of the story for the place name!',
      'They walked to Wakulima Market on Saturday morning.',
      { visual: { type: 'single-picture', item: 'sukuma', caption: 'Fresh Market Greens' } }),

    qItem('v3-g2-eng-tf-1', 2, 'g2-english', 'English Language Activities', 'Grammar and Plurals',
      'Recognise regular plural nouns', 'foundation', 'true-false',
      'The plural of "book" (more than one) is "books". True or False?',
      { statement: 'More than one book is called "books".' }, 'True',
      'When we have two or three of a book, we add -s!',
      'True! One book, two books.',
      { visual: { type: 'single-picture', item: 'book', caption: 'Book -> Books' } }),

    qItem('v3-g2-eng-wb-1', 2, 'g2-english', 'English Language Activities', 'Spelling and Vocabulary',
      'Spell familiar 4-letter Grade 2 words', 'developing', 'word-builder',
      'Arrange the tiles to spell the word MILK!',
      { targetWord: 'MILK', tiles: ['L', 'M', 'K', 'I'] }, 'MILK',
      'Sound out each letter: M - I - L - K!',
      'Great spelling! M-I-L-K spells MILK.',
      { visual: { type: 'single-picture', item: 'milk' } }),

    // Grade 2 Kiswahili (boosts pool > 20!)
    qItem('v3-g2-kis-pic-1', 2, 'g2-kiswahili', 'Kiswahili Language Activities', 'Wanyama wa Kenya',
      'Oanisha majina ya wanyama wa porini na picha', 'foundation', 'picture-select',
      'Chagua picha ya SIMBA!',
      { choices: [
        { id: 'lion', label: 'Simba', visualKind: 'lion' },
        { id: 'cow', label: 'Ng\'ombe', visualKind: 'cow' },
        { id: 'elephant', label: 'Tembo', visualKind: 'elephant' }
      ] }, 'lion',
      'Simba ni mfalme wa pori mwenye manyoya shingoni!',
      'Safi sana! Simba ni lion.'
    ),

    qItem('v3-g2-kis-read-1', 2, 'g2-kiswahili', 'Kiswahili Language Activities', 'Ufahamu Mfupi',
      'Soma kifungu kifupi na kujibu swali', 'developing', 'picture-reading',
      'Fatuma anakunywa nini kila asubuhi?',
      { passage: 'Fatuma anaamka mapema kila asubuhi. Anakunywa kikombe cha maziwa safi na kula mkate kabla ya kwenda shuleni.', options: ['Maziwa safi', 'Maji ya bahari', 'Chai ya pilipili'] },
      'Maziwa safi',
      'Soma sentensi ya pili kwa makini!',
      'Fatuma anakunywa kikombe cha maziwa safi kila asubuhi.',
      { visual: { type: 'single-picture', item: 'milk', caption: 'Maziwa Safi' } }),

    qItem('v3-g2-kis-tf-1', 2, 'g2-kiswahili', 'Kiswahili Language Activities', 'Umoja na Wingi',
      'Tambua umoja na wingi wa nomino rahisi', 'developing', 'true-false',
      'Wingi wa neno "mti" ni "miti". Kweli (True) au Si Kweli (False)?',
      { statement: 'Umoja: mti — Wingi: miti.' }, 'True',
      'Mti mmoja, ___ mingi!',
      'Kweli! Mti mmoja, miti mingi.',
      { visual: { type: 'single-picture', item: 'tree', caption: 'Mti -> Miti' } }),

    qItem('v3-g2-kis-wb-1', 2, 'g2-kiswahili', 'Kiswahili Language Activities', 'Kuunda Maneno',
      'Unda maneno rahisi ya silabi mbili za Kiswahili', 'foundation', 'word-builder',
      'Panga herufi kuunda neno "MAMA"!',
      { targetWord: 'MAMA', tiles: ['A', 'M', 'A', 'M'] }, 'MAMA',
      'Silabi mbili zinazofanana: MA - MA!',
      'Hongera! M-A-M-A ni MAMA.',
      { visual: { type: 'single-picture', item: 'house' } }),

    qItem('v3-g2-kis-ord-1', 2, 'g2-kiswahili', 'Kiswahili Language Activities', 'Siku za Wiki',
      'Panga siku za wiki kwa mpangilio sahihi', 'foundation', 'ordering',
      'Panga siku hizi tatu za wiki kwa mpangilio sahihi!',
      { items: ['Jumatano', 'Jumatatu', 'Jumanne'], correctOrder: ['Jumatatu', 'Jumanne', 'Jumatano'] },
      'Jumatatu, Jumanne, Jumatano',
      'Anza na siku ya kwanza ya shule (Jumatatu)!',
      'Mpangilio sahihi ni: Jumatatu, Jumanne, Jumatano.'
    ),

    // Grade 2 Environmental, Creative & Religious
    qItem('v3-g2-env-ord-1', 2, 'g2-env', 'Environmental Activities', 'Plant Growth',
      'Sequence stages of growing a bean plant', 'developing', 'ordering',
      'Put the steps of growing a bean plant in the right order!',
      { items: ['A green plant grows flowers', 'Plant the seed in soil', 'Water the seed so it sprouts'], correctOrder: ['Plant the seed in soil', 'Water the seed so it sprouts', 'A green plant grows flowers'] },
      'Plant the seed in soil, Water the seed so it sprouts, A green plant grows flowers',
      'What must you put in the soil first before anything can sprout?',
      'First plant the seed, then water it to sprout, and finally it grows flowers!'
    ),

    qItem('v3-g2-env-pic-1', 2, 'g2-env', 'Environmental Activities', 'Healthy Kenyan Foods',
      'Identify nutritious everyday foods', 'foundation', 'picture-select',
      'Tap the healthy green vegetable commonly grown in Kenyan gardens!',
      { choices: [
        { id: 'sukuma', label: 'Sukuma Wiki', visualKind: 'sukuma' },
        { id: 'stone', label: 'River Stone', visualKind: 'stone' },
        { id: 'brick', label: 'Clay Brick', visualKind: 'brick' }
      ] }, 'sukuma',
      'Which one is a leafy green food we cook and eat?',
      'Sukuma wiki is a nutritious leafy green vegetable!'
    ),

    qItem('v3-g2-cre-tf-1', 2, 'g2-creative', 'Creative Activities', 'Colours and Art',
      'Identify primary and natural colours', 'foundation', 'true-false',
      'Mixing blue paint and yellow paint makes green. True or False?',
      { statement: 'Blue + Yellow = Green' }, 'True',
      'Think of mixing sky-blue and sun-yellow paint on your brush!',
      'True! Blue and yellow mix together to make green.',
      { visual: { type: 'single-picture', item: 'leaf', caption: 'Mixing Colours' } }),

    qItem('v3-g2-rel-read-1', 2, 'g2-religious', 'Religious Education', 'Honesty and Responsibility',
      'Identify honest behaviour in daily school life', 'foundation', 'picture-reading',
      'What is the honest thing for Kamau to do?',
      { passage: 'Kamau found a shiny 20-shilling coin under a desk after break time. He knew it did not belong to him.', options: ['Give the coin to the teacher to find its owner', 'Hide the coin in his shoe', 'Throw the coin outside'] },
      'Give the coin to the teacher to find its owner',
      'Honest learners return lost items to their rightful owner!',
      'Giving the lost coin to the teacher helps return it to the classmate who dropped it.',
      { visual: { type: 'single-picture', item: 'coin', caption: 'Honesty Counts' } }),

    // =========================================================================
    // GRADE 3 — MULTI-STEP MATHS, READING, GRAMMAR, LOGIC & KISWAHILI VARIETY
    // =========================================================================

    // Grade 3 Mathematical Activities
    qItem('v3-g3-math-seq-1', 3, 'g3-maths', 'Mathematical Activities', 'Multiplication Patterns',
      'Complete multiplication skip-counting sequences', 'developing', 'number-sequence',
      'Complete the 4 times-table pattern: 4, 8, 12, __, 20!',
      { sequence: [4, 8, 12, null, 20], answers: { 3: '16' }, choices: ['14', '15', '16', '18'] }, '4, 8, 12, 16, 20',
      'Add 4 to 12: 12 + 4 = ?',
      '4 × 4 = 16, so the pattern is 4, 8, 12, 16, 20.'
    ),

    qItem('v3-g3-math-ord-1', 3, 'g3-maths', 'Mathematical Activities', 'Place Value up to 1,000',
      'Order 3-digit numbers in ascending order', 'developing', 'ordering',
      'Arrange these 3-digit numbers from SMALLEST to LARGEST!',
      { items: ['415', '198', '702', '389'], correctOrder: ['198', '389', '415', '702'] }, '198, 389, 415, 702',
      'Compare the hundreds digit first: 1 hundred, 3 hundreds, 4 hundreds, 7 hundreds!',
      'From smallest to largest: 198, 389, 415, 702.'
    ),

    qItem('v3-g3-math-tf-1', 3, 'g3-maths', 'Mathematical Activities', 'Fractions',
      'Compare unit fractions conceptually', 'developing', 'true-false',
      'Half (1/2) of an orange is larger than a quarter (1/4) of the same orange. True or False?',
      { statement: '1/2 of an orange is larger than 1/4 of the same orange.' }, 'True',
      'If you share an orange with 2 friends (halves) vs 4 friends (quarters), which piece is bigger?',
      'True! Fewer equal parts means each piece is bigger, so 1/2 > 1/4.',
      { visual: { type: 'single-picture', item: 'orange', caption: 'Comparing 1/2 and 1/4' } }),

    qItem('v3-g3-math-puz-1', 3, 'g3-maths', 'Mathematical Activities', 'Multi-Step Problem Solving',
      'Solve a two-step market arithmetic puzzle', 'challenge', 'puzzle',
      'A fruit seller has 3 baskets with 5 mangoes in each basket. She sells 4 mangoes. How many mangoes remain?',
      { options: ['11 mangoes', '12 mangoes', '15 mangoes', '19 mangoes'] }, '11 mangoes',
      'Step 1: Find 3 × 5 = 15 mangoes. Step 2: Subtract the 4 sold!',
      '3 × 5 = 15 mangoes; 15 − 4 = 11 mangoes left.',
      { visual: { type: 'count-objects', item: 'mango', count: 5, caption: '5 mangoes per basket (× 3 baskets)' } }),

    qItem('v3-g3-math-pic-1', 3, 'g3-maths', 'Mathematical Activities', 'Time and Measurement',
      'Identify tools used for measuring time', 'foundation', 'picture-select',
      'Tap the instrument we use to tell the exact hour and minute of the day!',
      { choices: [
        { id: 'clock', label: 'Wall Clock', visualKind: 'clock' },
        { id: 'compass', label: 'Compass', visualKind: 'compass' },
        { id: 'bulb', label: 'Light Bulb', visualKind: 'bulb' }
      ] }, 'clock',
      'Look at the round face with numbers 1 to 12!',
      'A clock measures time in hours and minutes.'
    ),

    // Grade 3 English
    qItem('v3-g3-eng-read-1', 3, 'g3-english', 'English Language Activities', 'Reading Comprehension',
      'Infer character motivation from a Grade 3 passage', 'developing', 'picture-reading',
      'Why did Chebet build a small watering can from a recycled bottle?',
      { passage: 'During the dry season in Eldoret, Chebet noticed the school kale seedlings drooping in the warm sun. She poked tiny holes in a clean plastic bottle cap so she could sprinkle water gently without washing away the soil.', options: ['To water the drooping seedlings gently', 'To collect rain for a swimming pool', 'To store dry maize seeds'] },
      'To water the drooping seedlings gently',
      'Read the second sentence carefully: why did she poke tiny holes in the cap?',
      'Chebet made a gentle sprinkler so she could water the drooping kale seedlings safely.',
      { visual: { type: 'single-picture', item: 'water-drop', caption: 'Caring for Seedlings' } }),

    qItem('v3-g3-eng-tf-1', 3, 'g3-english', 'English Language Activities', 'Parts of Speech',
      'Identify verbs as action words', 'foundation', 'true-false',
      'In the sentence "The children jumped happily," the word "jumped" is a verb (action word). True or False?',
      { statement: '"jumped" is a verb (action word).' }, 'True',
      'Ask yourself: what action did the children do?',
      'True! "Jumped" tells us the action, so it is a verb.',
      { visual: { type: 'single-picture', item: 'football', caption: 'Action Words' } }),

    qItem('v3-g3-eng-wb-1', 3, 'g3-english', 'English Language Activities', 'Spelling Patterns',
      'Spell Grade 3 nature vocabulary accurately', 'developing', 'word-builder',
      'Arrange the tiles to spell the word WATER!',
      { targetWord: 'WATER', tiles: ['T', 'W', 'R', 'A', 'E'] }, 'WATER',
      'Start with W-A, then T-E-R!',
      'Excellent! W-A-T-E-R spells WATER.',
      { visual: { type: 'single-picture', item: 'water-drop' } }),

    // Grade 3 Kiswahili (boosts pool > 20!)
    qItem('v3-g3-kis-read-1', 3, 'g3-kiswahili', 'Kiswahili Language Activities', 'Ufahamu na Maadili',
      'Elewa ujumbe mkuu katika hadithi fupi ya Kiswahili', 'developing', 'picture-reading',
      'Kwa nini wanafunzi wa Darasa la Tatu walipanda miti shuleni?',
      { passage: 'Siku ya Ijumaa, wanafunzi wa Darasa la Tatu walipanda miche ishirini ya miti kuzunguka uwanja wa shule. Mwalimu wao alisema miti itatoa kivuli kizuri na hewa safi.', options: ['Ili kupata kivuli na hewa safi', 'Ili kufunga milango ya darasa', 'Ili kuzuia mvua kunyesha'] },
      'Ili kupata kivuli na hewa safi',
      'Angalia kile ambacho mwalimu alisema katika sentensi ya pili!',
      'Miti hutoa kivuli kizuri na hewa safi kwa mazingira.',
      { visual: { type: 'single-picture', item: 'tree', caption: 'Kupanda Miti' } }),

    qItem('v3-g3-kis-pic-1', 3, 'g3-kiswahili', 'Kiswahili Language Activities', 'Vifaa vya Shule',
      'Tambua vifaa vya kujifunzia kwa Kiswahili', 'foundation', 'picture-select',
      'Gusa picha ya MKOBO / MKOBA WA SHULE (School Bag)!',
      { choices: [
        { id: 'school-bag', label: 'Mkoba wa Shule', visualKind: 'school-bag' },
        { id: 'umbrella', label: 'Mwavuli', visualKind: 'umbrella' },
        { id: 'water-jug', label: 'Mtungi wa Maji', visualKind: 'water-jug' }
      ] }, 'school-bag',
      'Tunabeba vitabu na kalamu ndani ya nini tunapokwenda shuleni?',
      'Mkoba wa shule hutumiwa kubeba vitabu na daftari.'
    ),

    qItem('v3-g3-kis-tf-1', 3, 'g3-kiswahili', 'Kiswahili Language Activities', 'Vinyume vya Maneno',
      'Tambua vinyume vya maneno ya kawaida', 'developing', 'true-false',
      'Kinyume cha "usiku" ni "mchana". Kweli (True) au Si Kweli (False)?',
      { statement: 'Kinyume cha "usiku" ni "mchana".' }, 'True',
      'Usiku kuna mwezi; wakati jua linawaka tunaita nini?',
      'Kweli! Usiku ni kinyume cha mchana.',
      { visual: { type: 'single-picture', item: 'moon', caption: 'Usiku na Mchana' } }),

    qItem('v3-g3-kis-wb-1', 3, 'g3-kiswahili', 'Kiswahili Language Activities', 'Msamiati wa Mazingira',
      'Unda maneno ya mazingira kwa kutumia herufi', 'developing', 'word-builder',
      'Unda neno la Kiswahili "MAJI" (Water)!',
      { targetWord: 'MAJI', tiles: ['J', 'M', 'I', 'A'] }, 'MAJI',
      'Silabi mbili: MA + JI!',
      'Hongera! M-A-J-I ni MAJI.',
      { visual: { type: 'single-picture', item: 'water-drop' } }),

    qItem('v3-g3-kis-ord-1', 3, 'g3-kiswahili', 'Kiswahili Language Activities', 'Mpangilio wa Sentensi',
      'Panga hatua za usafi wa mikono kwa mpangilio sahihi', 'developing', 'ordering',
      'Panga hatua hizi za kunawa mikono kwa mpangilio sahihi!',
      { items: ['Kausha mikono kwa taulo safi', 'Lowesha mikono kwa maji safi', 'Sugua mikono kwa sabuni'], correctOrder: ['Lowesha mikono kwa maji safi', 'Sugua mikono kwa sabuni', 'Kausha mikono kwa taulo safi'] },
      'Lowesha mikono kwa maji safi, Sugua mikono kwa sabuni, Kausha mikono kwa taulo safi',
      'Tunaanza kwa kutumia maji, kisha sabuni, na mwisho kukausha!',
      'Hatua sahihi: lowesha kwa maji, sugua kwa sabuni, kisha kausha.'
    ),

    // Grade 3 Environmental, Creative & Religious
    qItem('v3-g3-env-ord-1', 3, 'g3-env', 'Environmental Activities', 'Water Cycle Basics',
      'Order the basic stages of the water cycle', 'developing', 'ordering',
      'Put the water cycle steps in the right order!',
      { items: ['Rain falls to the ground', 'The sun warms water into vapour', 'Water vapour cools to form clouds'], correctOrder: ['The sun warms water into vapour', 'Water vapour cools to form clouds', 'Rain falls to the ground'] },
      'The sun warms water into vapour, Water vapour cools to form clouds, Rain falls to the ground',
      'The sun heats water first, then clouds form, then rain falls!',
      'Sun warms water → clouds form → rain falls back to Earth.'
    ),

    qItem('v3-g3-env-tf-1', 3, 'g3-env', 'Environmental Activities', 'Clean Water and Hygiene',
      'Identify safe water treatment methods', 'developing', 'true-false',
      'Boiling drinking water helps kill harmful germs. True or False?',
      { statement: 'Boiling drinking water kills harmful germs.' }, 'True',
      'High heat kills invisible germs that can cause stomach illness!',
      'True! Boiling water makes it safer to drink.',
      { visual: { type: 'single-picture', item: 'water-jug', caption: 'Safe Drinking Water' } }),

    qItem('v3-g3-cre-pic-1', 3, 'g3-creative', 'Creative Activities', 'Crafts and Weaving',
      'Identify traditional Kenyan woven crafts', 'foundation', 'picture-select',
      'Tap the traditional woven basket (Kiondo) made by weaving natural fibres!',
      { choices: [
        { id: 'basket-woven', label: 'Woven Basket', visualKind: 'basket-woven' },
        { id: 'clock', label: 'Clock', visualKind: 'clock' },
        { id: 'bulb', label: 'Bulb', visualKind: 'bulb' }
      ] }, 'basket-woven',
      'Look closely for the criss-cross woven pattern!',
      'Woven baskets (kiondo) are a treasured Kenyan craft.'
    ),

    qItem('v3-g3-rel-tf-1', 3, 'g3-religious', 'Religious Education', 'Forgiveness and Peace',
      'Practise forgiveness and peaceful conflict resolution', 'foundation', 'true-false',
      'Saying "I am sorry" after accidentally bumping a classmate helps keep peace. True or False?',
      { statement: 'Apologising sincerely helps keep peace.' }, 'True',
      'Think about how kind words calm down misunderstandings!',
      'True! Honest apologies build respect and peaceful friendships.',
      { visual: { type: 'single-picture', item: 'sparkles', caption: 'Peacemaking' } }),

    // =========================================================================
    // GRADE 4 — UPPER PRIMARY: SCIENCE, AGRI, SOCIAL STUDIES, MATHS & LANGUAGE
    // =========================================================================

    // Grade 4 Mathematics
    qItem('v3-g4-math-seq-1', 4, 'g4-maths', 'Mathematics', 'Number Patterns and Multiples',
      'Identify missing terms in Grade 4 arithmetic sequences', 'developing', 'number-sequence',
      'Find the missing multiple of 7: 7, 14, 21, __, 35, 42!',
      { sequence: [7, 14, 21, null, 35, 42], answers: { 3: '28' }, choices: ['26', '27', '28', '30'] }, '7, 14, 21, 28, 35, 42',
      'Add 7 to 21: 21 + 7 = ?',
      '7 × 4 = 28, completing the sequence of multiples of 7.'
    ),

    qItem('v3-g4-math-ord-1', 4, 'g4-maths', 'Mathematics', 'Fractions and Decimals',
      'Order fractions with the same denominator from smallest to greatest', 'developing', 'ordering',
      'Arrange these fractions from SMALLEST to LARGEST!',
      { items: ['5/8', '1/8', '7/8', '3/8'], correctOrder: ['1/8', '3/8', '5/8', '7/8'] }, '1/8, 3/8, 5/8, 7/8',
      'When denominators are all 8, simply compare the top numbers (numerators)!',
      'Since 1 < 3 < 5 < 7, the order is 1/8, 3/8, 5/8, 7/8.'
    ),

    qItem('v3-g4-math-tf-1', 4, 'g4-maths', 'Mathematics', 'Perimeter and Area',
      'Compute perimeter of a square accurately', 'developing', 'true-false',
      'A square garden with each side measuring 6 metres has a perimeter of 24 metres. True or False?',
      { statement: 'A square with side 6 m has perimeter 24 m.' }, 'True',
      'Add all 4 equal sides: 6 + 6 + 6 + 6!',
      'True! Perimeter of a square = 4 × side = 4 × 6 m = 24 m.',
      { visual: { type: 'single-picture', item: 'square', caption: 'Each side = 6 m' } }),

    qItem('v3-g4-math-puz-1', 4, 'g4-maths', 'Mathematics', 'Kenyan Money and Change',
      'Solve a multi-step Kenyan Shillings shopping problem', 'challenge', 'puzzle',
      'Mutua buys 3 exercise books at KES 45 each. He pays with a KES 200 note. How much change should he receive?',
      { options: ['KES 55', 'KES 65', 'KES 75', 'KES 135'] }, 'KES 65',
      'First multiply 3 × 45 = 135. Then subtract 135 from 200!',
      '3 × KES 45 = KES 135; KES 200 − KES 135 = KES 65 change.',
      { visual: { type: 'single-picture', item: 'coin', caption: 'Shopping Change Puzzle' } }),

    // Grade 4 English
    qItem('v3-g4-eng-read-1', 4, 'g4-english', 'English', 'Reading Comprehension',
      'Identify key ideas in an informational Kenyan text', 'developing', 'picture-reading',
      'Why is Lake Nakuru famous among visitors and scientists?',
      { passage: 'Lake Nakuru lies in Kenya\'s Great Rift Valley. Its alkaline waters support microscopic algae that attract thousands of pink flamingos and other waterbirds. Conservation rangers work daily to keep the lake\'s shoreline clean and protect black and white rhinos in the surrounding park.', options: ['Its algae-rich waters attract flamingos and its park protects rhinos', 'It is the deepest ocean port in Kenya', 'It freezes into solid ice every July'] },
      'Its algae-rich waters attract flamingos and its park protects rhinos',
      'Check what the second and third sentences say about the lake and park!',
      'Lake Nakuru is renowned for its algae-feeding flamingos and protected rhino sanctuary.',
      { visual: { type: 'single-picture', item: 'mountain', caption: 'Great Rift Valley' } }),

    qItem('v3-g4-eng-tf-1', 4, 'g4-english', 'English', 'Grammar and Conjunctions',
      'Use coordinating conjunctions accurately', 'developing', 'true-false',
      'In "We carried umbrellas because dark clouds appeared," the word "because" shows the reason. True or False?',
      { statement: '"because" introduces a reason.' }, 'True',
      'Does "because dark clouds appeared" answer WHY they carried umbrellas?',
      'True! "Because" is a conjunction that connects an action to its reason.',
      { visual: { type: 'single-picture', item: 'cloud', caption: 'Conjunctions' } }),

    // Grade 4 Kiswahili (boosts pool > 20!)
    qItem('v3-g4-kis-read-1', 4, 'g4-kiswahili', 'Kiswahili', 'Ufahamu wa Darasa la Nne',
      'Changanua habari fupi ya mazingira kwa Kiswahili', 'developing', 'picture-reading',
      'Je, maji ya mvua yanayokusanywa kwenye matangi yanasaidiaje shule?',
      { passage: 'Shule ya Msingi ya Mwangaza ilijenga mabomba ya kukusanya maji ya mvua kutoka paa la madarasa. Wakati wa kiangazi, wanafunzi hutumia maji hayo kumwagilia mboga za shuleni na kusafisha madarasa.', options: ['Kumwagilia mboga na kusafisha madarasa wakati wa kiangazi', 'Kutengeneza karatasi za daftari', 'Kuwasha taa za umeme'] },
      'Kumwagilia mboga na kusafisha madarasa wakati wa kiangazi',
      'Soma sentensi ya pili kwa umakini!',
      'Maji ya mvua yaliyohifadhiwa husaidia kumwagilia bustani na kudumisha usafi.',
      { visual: { type: 'single-picture', item: 'rain', caption: 'Uvunaji wa Maji ya Mvua' } }),

    qItem('v3-g4-kis-tf-1', 4, 'g4-kiswahili', 'Kiswahili', 'Nyakati za Vitenzi',
      'Tambua wakati uliopita (-li-) katika vitenzi', 'developing', 'true-false',
      'Sentensi "Asha alisoma kitabu jana" iko katika wakati uliopita. Kweli (True) au Si Kweli (False)?',
      { statement: '"Asha alisoma kitabu jana" ni wakati uliopita.' }, 'True',
      'Angalia kiambishi "-li-" katika neno "alisoma" na neno "jana"!',
      'Kweli! Kiambishi "-li-" huonyesha wakati uliopita.',
      { visual: { type: 'single-picture', item: 'book', caption: 'Nyakati za Vitenzi' } }),

    qItem('v3-g4-kis-pic-1', 4, 'g4-kiswahili', 'Kiswahili', 'Msamiati wa Kilimo',
      'Tambua mazao muhimu ya chakula nchini Kenya', 'foundation', 'picture-select',
      'Chagua picha ya MAHINDI (Maize)!',
      { choices: [
        { id: 'maize', label: 'Mahindi', visualKind: 'maize' },
        { id: 'bread', label: 'Mkate', visualKind: 'bread' },
        { id: 'fish', label: 'Samaki', visualKind: 'fish' }
      ] }, 'maize',
      'Unga wa ugali hutokana na zao lipi kati ya haya?',
      'Mahindi ni zao kuu la nafaka nchini Kenya.'
    ),

    qItem('v3-g4-kis-ord-1', 4, 'g4-kiswahili', 'Kiswahili', 'Mpangilio wa Matukio',
      'Panga hatua za kilimo cha mahindi kwa mpangilio sahihi', 'developing', 'ordering',
      'Panga hatua za kuandaa shamba la mahindi kwa mpangilio sahihi!',
      { items: ['Vuna mahindi yaliyokomaa', 'Lima shamba na kuandaa udongo', 'Panda mbegu wakati wa mvua'], correctOrder: ['Lima shamba na kuandaa udongo', 'Panda mbegu wakati wa mvua', 'Vuna mahindi yaliyokomaa'] },
      'Lima shamba na kuandaa udongo, Panda mbegu wakati wa mvua, Vuna mahindi yaliyokomaa',
      'Mkulima huanza kwa kulima, kisha kupanda, na mwisho kuvuna!',
      'Hatua sahihi za kilimo: kulima → kupanda → kuvuna.'
    ),

    // Grade 4 Science & Technology
    qItem('v3-g4-sci-ord-1', 4, 'g4-science', 'Science and Technology', 'Human Digestive System',
      'Order the organs food passes through during digestion', 'developing', 'ordering',
      'Put the parts of the digestive system in the order food travels!',
      { items: ['Small intestine', 'Mouth', 'Stomach', 'Gullet (Oesophagus)'], correctOrder: ['Mouth', 'Gullet (Oesophagus)', 'Stomach', 'Small intestine'] },
      'Mouth, Gullet (Oesophagus), Stomach, Small intestine',
      'Where does chewing begin, and which tube carries food down to the stomach?',
      'Food travels from the Mouth → Gullet → Stomach → Small intestine.'
    ),

    qItem('v3-g4-sci-tf-1', 4, 'g4-science', 'Science and Technology', 'States of Matter',
      'Identify properties of solids, liquids and gases', 'developing', 'true-false',
      'Liquids like clean water take the shape of the container they are poured into. True or False?',
      { statement: 'Liquids take the shape of their container.' }, 'True',
      'Think about pouring water from a jug into a round cup!',
      'True! Liquids have a definite volume but take the shape of their container.',
      { visual: { type: 'single-picture', item: 'water-jug', caption: 'States of Matter' } }),

    qItem('v3-g4-sci-pic-1', 4, 'g4-science', 'Science and Technology', 'Energy and Light',
      'Identify artificial vs natural light sources', 'foundation', 'picture-select',
      'Tap the NATURAL source of heat and light that keeps plants growing on Earth!',
      { choices: [
        { id: 'sun', label: 'The Sun', visualKind: 'sun' },
        { id: 'bulb', label: 'Electric Bulb', visualKind: 'bulb' },
        { id: 'clock', label: 'Wall Clock', visualKind: 'clock' }
      ] }, 'sun',
      'Which source of light is NOT made by humans?',
      'The Sun is Earth\'s primary natural source of light and heat energy.'
    ),

    // Grade 4 Agriculture & Nutrition
    qItem('v3-g4-agr-tf-1', 4, 'g4-agriculture', 'Agriculture and Nutrition', 'Soil Conservation',
      'Explain how mulching protects garden soil', 'developing', 'true-false',
      'Placing dry grass mulch around crop seedlings helps keep moisture in the soil. True or False?',
      { statement: 'Mulching helps keep moisture in the soil.' }, 'True',
      'Dry grass shades the soil from strong sun so water evaporates slowly!',
      'True! Mulching conserves soil water and suppresses weeds.',
      { visual: { type: 'single-picture', item: 'maize', caption: 'Soil Conservation' } }),

    qItem('v3-g4-agr-pic-1', 4, 'g4-agriculture', 'Agriculture and Nutrition', 'Balanced Diet',
      'Identify body-building protein foods', 'foundation', 'picture-select',
      'Tap the food rich in PROTEIN that helps build strong muscles!',
      { choices: [
        { id: 'fish', label: 'Tilapia Fish', visualKind: 'fish' },
        { id: 'stone', label: 'Pebble', visualKind: 'stone' },
        { id: 'paper', label: 'Paper', visualKind: 'paper' }
      ] }, 'fish',
      'Think of lake foods like tilapia or omena from Lake Victoria!',
      'Fish is an excellent source of body-building protein.'
    ),

    // Grade 4 Social Studies
    qItem('v3-g4-soc-pic-1', 4, 'g4-social', 'Social Studies', 'Compass Direction and Maps',
      'Identify tools used to find cardinal compass directions', 'foundation', 'picture-select',
      'Tap the instrument explorers and map-readers use to find North, South, East and West!',
      { choices: [
        { id: 'compass', label: 'Magnetic Compass', visualKind: 'compass' },
        { id: 'drum', label: 'Drum', visualKind: 'drum' },
        { id: 'feather', label: 'Feather', visualKind: 'feather' }
      ] }, 'compass',
      'It has a magnetic needle that always points North!',
      'A compass helps us read directions accurately on maps and outdoors.'
    ),

    qItem('v3-g4-soc-tf-1', 4, 'g4-social', 'Social Studies', 'Physical Features of Kenya',
      'Know Kenya\'s highest mountain', 'developing', 'true-false',
      'Mount Kenya is the highest mountain in Kenya. True or False?',
      { statement: 'Mount Kenya is the highest mountain in Kenya.' }, 'True',
      'It stands in central Kenya with snow-capped peaks near the Equator!',
      'True! Mount Kenya (5,199 m) is Kenya\'s highest mountain and Africa\'s second highest.',
      { visual: { type: 'single-picture', item: 'mountain', caption: 'Mount Kenya' } }),

    // Grade 4 Creative & Religious
    qItem('v3-g4-cre-tf-1', 4, 'g4-creative', 'Creative Arts', 'Rhythm and Tempo',
      'Understand rhythm in Kenyan folk songs', 'foundation', 'true-false',
      'Clapping a steady beat helps a choir stay together in rhythm. True or False?',
      { statement: 'A steady beat helps singers stay in rhythm.' }, 'True',
      'Think of singing with a drum keeping steady time!',
      'True! Keeping a steady pulse keeps singers and drummers synchronised.',
      { visual: { type: 'single-picture', item: 'drum', caption: 'Steady Rhythm' } }),

    qItem('v3-g4-rel-read-1', 4, 'g4-religious', 'Religious Education', 'Stewardship and Service',
      'Apply stewardship to community water conservation', 'developing', 'picture-reading',
      'What value did the Grade 4 Environmental Club practise?',
      { passage: 'After noticing a leaking school tap wasting buckets of water every afternoon, the Grade 4 club reported it to the caretaker and placed a bucket underneath until it was repaired.', options: ['Responsible stewardship of shared resources', 'Ignoring school property', 'Wasting clean drinking water'] },
      'Responsible stewardship of shared resources',
      'Think about how they protected a vital resource for everyone!',
      'Fixing and catching leaking water demonstrates responsible stewardship.',
      { visual: { type: 'single-picture', item: 'water-drop', caption: 'Stewardship' } }),

    // =========================================================================
    // GRADE 5 — UPPER PRIMARY MASTERY: MULTI-STEP REASONING, ANALYSIS & VARIETY
    // =========================================================================

    // Grade 5 Mathematics
    qItem('v3-g5-math-seq-1', 5, 'g5-maths', 'Mathematics', 'Square Numbers and Sequences',
      'Identify square number patterns up to 100', 'challenge', 'number-sequence',
      'Complete the pattern of square numbers: 1, 4, 9, 16, __, 36!',
      { sequence: [1, 4, 9, 16, null, 36], answers: { 4: '25' }, choices: ['20', '24', '25', '30'] }, '1, 4, 9, 16, 25, 36',
      'Look closely: 1×1=1, 2×2=4, 3×3=9, 4×4=16, 5×5=?',
      '5 × 5 = 25! The sequence shows perfect squares.'
    ),

    qItem('v3-g5-math-ord-1', 5, 'g5-maths', 'Mathematics', 'Decimals and Place Value',
      'Order decimal numbers to hundredths from smallest to greatest', 'developing', 'ordering',
      'Arrange these decimal numbers from SMALLEST to LARGEST!',
      { items: ['2.45', '2.09', '2.8', '2.31'], correctOrder: ['2.09', '2.31', '2.45', '2.8'] }, '2.09, 2.31, 2.45, 2.8',
      'Compare the tenths digit first: 0 tenths, 3 tenths, 4 tenths, 8 tenths (2.8 = 2.80)!',
      'Comparing tenths gives 2.09 < 2.31 < 2.45 < 2.80.'
    ),

    qItem('v3-g5-math-tf-1', 5, 'g5-maths', 'Mathematics', 'Factors and Multiples',
      'Verify Least Common Multiple (LCM) calculations', 'developing', 'true-false',
      'The Least Common Multiple (LCM) of 6 and 8 is 24. True or False?',
      { statement: 'LCM(6, 8) = 24' }, 'True',
      'List multiples of 6 (6, 12, 18, 24) and 8 (8, 16, 24). What is the first match?',
      'True! 24 is the smallest positive number divisible by both 6 and 8.',
      { visual: { type: 'single-picture', item: 'trophy', caption: 'LCM Reasoning' } }),

    qItem('v3-g5-math-puz-1', 5, 'g5-maths', 'Mathematics', 'Volume and Cuboids',
      'Compute volume of a rectangular tank in cubic metres', 'challenge', 'puzzle',
      'A rectangular school water tank is 4 m long, 3 m wide and 2 m high. What is its full volume?',
      { options: ['9 cubic metres', '14 cubic metres', '24 cubic metres', '28 cubic metres'] }, '24 cubic metres',
      'Volume of a cuboid = Length × Width × Height (4 × 3 × 2)!',
      '4 m × 3 m × 2 m = 24 cubic metres.',
      { visual: { type: 'single-picture', item: 'water-jug', caption: '4 m × 3 m × 2 m' } }),

    // Grade 5 English
    qItem('v3-g5-eng-read-1', 5, 'g5-english', 'English', 'Comprehension and Inference',
      'Make reasoned inferences from an Upper Primary passage', 'developing', 'picture-reading',
      'What main benefit of solar energy does the passage highlight for rural clinics?',
      { passage: 'In many sunlit counties across northern Kenya, community health clinics have installed rooftop solar panels. Even when storms interrupt power lines miles away, the solar batteries keep vaccine refrigerators running reliably day and night.', options: ['Reliable backup power that keeps vaccine refrigerators running', 'Replacing doctors with solar panels', 'Cooling down rainwater in rivers'] },
      'Reliable backup power that keeps vaccine refrigerators running',
      'Look at the final sentence to see what solar batteries keep running!',
      'Solar panels with battery storage keep essential medical refrigerators powered reliably.',
      { visual: { type: 'single-picture', item: 'sun', caption: 'Solar Energy in Kenya' } }),

    qItem('v3-g5-eng-tf-1', 5, 'g5-english', 'English', 'Sentence Structure and Similes',
      'Identify similes using "as...as" or "like"', 'developing', 'true-false',
      'The phrase "as fast as a cheetah" is an example of a simile. True or False?',
      { statement: '"as fast as a cheetah" is a simile.' }, 'True',
      'Does it compare two things using the word "as" or "like"?',
      'True! Similes compare two things directly using "like" or "as".',
      { visual: { type: 'single-picture', item: 'sparkles', caption: 'Figurative Language' } }),

    // Grade 5 Kiswahili (boosts pool > 20!)
    qItem('v3-g5-kis-read-1', 5, 'g5-kiswahili', 'Kiswahili', 'Ufahamu wa Darasa la Tano',
      'Tambua maadili na sababu katika habari ya Kiswahili', 'developing', 'picture-reading',
      'Kwa nini chama cha mazingira kiliamua kutumia mifuko ya nguo sokoni?',
      { passage: 'Wanafunzi wa Darasa la Tano mjini Mombasa walifanya kampeni ya kuweka fuo za bahari safi. Walihimiza familia kutumia vikapu vya kiondo na mifuko ya nguo badala ya plastiki ili kulinda samaki na kasa wa baharini.', options: ['Ili kulinda samaki na viumbe wa baharini dhidi ya uchafuzi wa plastiki', 'Ili kufanya mifuko iwe mizito zaidi', 'Ili kuzuia wavuvi kuvua samaki'] },
      'Ili kulinda samaki na viumbe wa baharini dhidi ya uchafuzi wa plastiki',
      'Soma sentensi ya mwisho ili kuona sababu ya kuepuka plastiki!',
      'Kutumia vikapu na mifuko inayoweza kutumika tena hulinda viumbe wa baharini.',
      { visual: { type: 'single-picture', item: 'fish', caption: 'Utunzaji wa Bahari' } }),

    qItem('v3-g5-kis-tf-1', 5, 'g5-kiswahili', 'Kiswahili', 'Methali za Kiswahili',
      'Elewa maana ya methali mashuhuri za Kiswahili', 'developing', 'true-false',
      'Methali "Umoja ni nguvu, utengano ni udhaifu" inafundisha umuhimu wa kushirikiana. Kweli (True) au Si Kweli (False)?',
      { statement: '"Umoja ni nguvu" inahimiza ushirikiano.' }, 'True',
      'Neno "umoja" linamaanisha kufanya kazi pamoja!',
      'Kweli! Methali hii hufundisha kuwa ushirikiano huleta mafanikio.',
      { visual: { type: 'single-picture', item: 'trophy', caption: 'Methali za Kiswahili' } }),

    qItem('v3-g5-kis-pic-1', 5, 'g5-kiswahili', 'Kiswahili', 'Msamiati wa Jiografia',
      'Tambua vipengele vya kijiografia kwa Kiswahili', 'foundation', 'picture-select',
      'Chagua picha ya MLIMA (Mountain)!',
      { choices: [
        { id: 'mountain', label: 'Mlima', visualKind: 'mountain' },
        { id: 'house', label: 'Nyumba', visualKind: 'house' },
        { id: 'butterfly', label: 'Kipepeo', visualKind: 'butterfly' }
      ] }, 'mountain',
      'Mlima Kenya ni mfano maarufu wa kipengele hiki!',
      'Mlima ni sehemu ya ardhi iliyoinuka sana.'
    ),

    qItem('v3-g5-kis-ord-1', 5, 'g5-kiswahili', 'Kiswahili', 'Utungaji wa Insha',
      'Panga sehemu kuu za insha kwa mpangilio sahihi', 'developing', 'ordering',
      'Panga sehemu kuu za insha kwa mpangilio sahihi!',
      { items: ['Hitimisho (Conclusion)', 'Kichwa cha insha (Title)', 'Mwili wa insha (Body)', 'Utangulizi (Introduction)'], correctOrder: ['Kichwa cha insha (Title)', 'Utangulizi (Introduction)', 'Mwili wa insha (Body)', 'Hitimisho (Conclusion)'] },
      'Kichwa cha insha (Title), Utangulizi (Introduction), Mwili wa insha (Body), Hitimisho (Conclusion)',
      'Insha huanza na kichwa, kisha utangulizi, mwili na kumalizika na hitimisho!',
      'Mpangilio bora wa insha: Kichwa → Utangulizi → Mwili → Hitimisho.'
    ),

    // Grade 5 Science & Technology
    qItem('v3-g5-sci-ord-1', 5, 'g5-science', 'Science and Technology', 'Insect Life Cycles',
      'Order the four stages of complete metamorphosis in a butterfly', 'developing', 'ordering',
      'Arrange the 4 stages of a butterfly\'s life cycle in the correct order!',
      { items: ['Adult butterfly', 'Egg', 'Pupa (Chrysalis)', 'Larva (Caterpillar)'], correctOrder: ['Egg', 'Larva (Caterpillar)', 'Pupa (Chrysalis)', 'Adult butterfly'] },
      'Egg, Larva (Caterpillar), Pupa (Chrysalis), Adult butterfly',
      'Start with the tiny egg laid on a leaf, then the hungry caterpillar!',
      'Complete metamorphosis follows: Egg → Larva → Pupa → Adult butterfly.'
    ),

    qItem('v3-g5-sci-tf-1', 5, 'g5-science', 'Science and Technology', 'Breathing System',
      'Identify the main organs of human respiration', 'developing', 'true-false',
      'The lungs are the main organs where oxygen enters the bloodstream when we breathe in. True or False?',
      { statement: 'The lungs take in oxygen for the bloodstream.' }, 'True',
      'Feel your chest expand when you take a deep breath!',
      'True! Air travels down the windpipe into the lungs where oxygen enters the blood.',
      { visual: { type: 'single-picture', item: 'leaf', caption: 'Oxygen & Breathing' } }),

    qItem('v3-g5-sci-puz-1', 5, 'g5-science', 'Science and Technology', 'Simple Electric Circuits',
      'Diagnose why a simple bulb circuit does not light up', 'challenge', 'puzzle',
      'A Grade 5 learner connects a battery, wires and a working bulb, but the switch is OPEN. What happens to the bulb?',
      { options: ['It stays off because the circuit path is broken', 'It shines twice as brightly', 'It turns into a magnet'] }, 'It stays off because the circuit path is broken',
      'Electric current needs a complete closed loop to flow!',
      'An open switch creates a gap in the circuit so electricity cannot flow to the bulb.',
      { visual: { type: 'single-picture', item: 'bulb', caption: 'Open vs Closed Circuit' } }),

    // Grade 5 Agriculture & Nutrition
    qItem('v3-g5-agr-ord-1', 5, 'g5-agriculture', 'Agriculture and Nutrition', 'Compost Manure Preparation',
      'Sequence key steps in making organic compost manure', 'developing', 'ordering',
      'Order the steps for making rich farm compost manure!',
      { items: ['Apply ready dark compost to crops', 'Layer dry grass, kitchen peelings and animal manure', 'Turn and keep the compost heap slightly moist'], correctOrder: ['Layer dry grass, kitchen peelings and animal manure', 'Turn and keep the compost heap slightly moist', 'Apply ready dark compost to crops'] },
      'Layer dry grass, kitchen peelings and animal manure, Turn and keep the compost heap slightly moist, Apply ready dark compost to crops',
      'First build the organic layers, then turn/moisten while it decomposes, then apply!',
      'Organic materials decompose when layered, kept moist and turned, producing rich compost.'
    ),

    qItem('v3-g5-agr-tf-1', 5, 'g5-agriculture', 'Agriculture and Nutrition', 'Water Conservation in Farming',
      'Evaluate drip irrigation efficiency', 'developing', 'true-false',
      'Drip irrigation saves water by delivering small drops directly near plant roots. True or False?',
      { statement: 'Drip irrigation saves water by targeting plant roots.' }, 'True',
      'Compare spraying water into the hot air versus dripping it right at the roots!',
      'True! Drip irrigation reduces evaporation and runoff, conserving water in dry regions.',
      { visual: { type: 'single-picture', item: 'water-drop', caption: 'Drip Irrigation' } }),

    // Grade 5 Social Studies
    qItem('v3-g5-soc-tf-1', 5, 'g5-social', 'Social Studies', 'Governance and Citizenship',
      'Understand Kenya\'s county and national government structure', 'developing', 'true-false',
      'Kenya has 47 devolved counties that help bring public services closer to citizens. True or False?',
      { statement: 'Kenya has 47 counties.' }, 'True',
      'Think of the 2010 Constitution of Kenya and county governments!',
      'True! Kenya is organised into 47 counties.',
      { visual: { type: 'single-picture', item: 'compass', caption: 'Kenya\'s 47 Counties' } }),

    qItem('v3-g5-soc-read-1', 5, 'g5-social', 'Social Studies', 'Transport and Trade in Kenya',
      'Explain how modern transport supports trade', 'developing', 'picture-reading',
      'How does the Standard Gauge Railway (SGR) help Kenyan businesses?',
      { passage: 'The Standard Gauge Railway links the coastal port of Mombasa with Nairobi and Naivasha. Cargo trains carry containers of tea, coffee, building materials and farm equipment faster and more safely than crowded highways.', options: ['By transporting cargo and passengers faster and more safely', 'By replacing all coastal fishing boats', 'By growing tea along the railway tracks'] },
      'By transporting cargo and passengers faster and more safely',
      'Look at the second sentence explaining what cargo trains do!',
      'Modern rail transport reduces travel time and strengthens trade between ports and inland regions.',
      { visual: { type: 'single-picture', item: 'compass', caption: 'Kenya Transport Network' } }),

    // Grade 5 Creative Arts & Religious Education
    qItem('v3-g5-cre-pic-1', 5, 'g5-creative', 'Creative Arts', 'Visual Design and Geometry',
      'Identify symmetrical geometric motifs used in Kenyan art', 'foundation', 'picture-select',
      'Tap the DIAMOND (rhombus) motif commonly woven into Kenyan beadwork and kanga borders!',
      { choices: [
        { id: 'diamond', label: 'Diamond Motif', visualKind: 'diamond' },
        { id: 'oval', label: 'Oval', visualKind: 'oval' },
        { id: 'cloud', label: 'Cloud', visualKind: 'cloud' }
      ] }, 'diamond',
      'Look for the four-sided pointed jewel shape!',
      'Diamond motifs are popular symmetrical patterns in Kenyan beadwork and textiles.'
    ),

    qItem('v3-g5-rel-tf-1', 5, 'g5-religious', 'Religious Education', 'Integrity and Leadership',
      'Recognise integrity in student leadership', 'developing', 'true-false',
      'A good prefect treats every classmate fairly and listens respectfully to all sides before deciding. True or False?',
      { statement: 'Fairness and listening respectfully show good leadership.' }, 'True',
      'How do trustworthy leaders handle disagreements?',
      'True! Integrity, fairness and active listening are hallmarks of responsible leadership.',
      { visual: { type: 'single-picture', item: 'trophy', caption: 'Integrity in Leadership' } })
  ];
}

module.exports = { getAllVarietyV3Questions };

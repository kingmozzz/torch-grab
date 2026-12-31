// =============================================================================
// MYRO EDUCATION PLATFORM — CHILDREN'S INTERACTIVE LEARNING & ADVENTURE ENGINE
// Covers Kenyan CBC Grades 1, 2, 3 (Lower Primary) & Grades 4, 5 (Upper Primary)
// Provides genuine, curriculum-verified interactive activities across 8 formats:
//   1. visual-counter   (Tap-to-collect visual counting & arithmetic scenes)
//   2. drag-drop-sort   (Real drag-and-drop + touch tap-to-place category sorting)
//   3. picture-match    (Interactive pair matching with illustrated cards)
//   4. word-builder     (Letter-tile / syllable / sentence-tile construction)
//   5. number-sequence  (Stepping-stone number pattern puzzles)
//   6. order-steps      (Interactive step/sequence ordering challenges)
//   7. story-quest      (Illustrated Kenyan short stories + comprehension)
//   8. fraction-lab     (Interactive visual fraction shading & geometry grids)
// =============================================================================

'use strict';

const { G1_G2_ADVENTURES } = require('./g1_g2_adventures.js');
const { G3_G4_ADVENTURES } = require('./g3_g4_adventures.js');
const { G5_ADVENTURES } = require('./g5_adventures.js');

const ALL_BESPOKE_ADVENTURES = [
  ...G1_G2_ADVENTURES,
  ...G3_G4_ADVENTURES,
  ...G5_ADVENTURES
];

const EXACT_BESPOKE_MAP = new Map();
for (const adv of ALL_BESPOKE_ADVENTURES) {
  if (adv && adv.grade && adv.exactTitle) {
    EXACT_BESPOKE_MAP.set(`${String(adv.grade).trim()}|${String(adv.exactTitle).trim().toLowerCase()}`, adv);
  }
}

const COMPANIONS = {
  'Grade 1': { name: 'Mia', role: 'Discovery Buddy', accent: '#128F88', badgeBg: '#E6F7F5', worldPrefix: "Mia's Discovery World" },
  'Grade 2': { name: 'Kobe', role: 'Builder Guide', accent: '#2563EB', badgeBg: '#EFF6FF', worldPrefix: "Kobe's Explorer Camp" },
  'Grade 3': { name: 'Zuri', role: 'Adventure Scout', accent: '#7C3AED', badgeBg: '#F5F3FF', worldPrefix: "Zuri's Safari Quest" },
  'Grade 4': { name: 'Amani', role: 'Science & Tech Explorer', accent: '#0891B2', badgeBg: '#ECFEFF', worldPrefix: "Amani's Discovery Lab" },
  'Grade 5': { name: 'Baraka', role: 'Master Explorer', accent: '#0D756F', badgeBg: '#ECFDF5', worldPrefix: "Baraka's Challenge Hub" }
};

// Curated rich interactive lessons keyed by distinctive keywords in sub-strand title + grade
const CURATED_INTERACTIVE_LESSONS = [
  // ===================== GRADE 1 =====================
  {
    grade: 'Grade 1',
    match: ['counting objects from 1 to 10'],
    storyIntro: 'Mia is visiting her grandmother\'s orchard in Nyeri! Can you help Mia pick exactly 5 ripe apples into her basket?',
    explanation: 'When we count objects, we touch or tap each one just once and say the numbers in order: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10. The last number we say tells us how many there are!',
    keyConcepts: [
      'Count one item at a time — never skip or count the same apple twice.',
      'The last number you say is the total number in your basket.'
    ],
    workedExample: {
      scenario: 'Mia sees 3 mangoes on a small branch.',
      steps: [
        'Tap the first mango and say "1".',
        'Tap the second mango and say "2".',
        'Tap the third mango and say "3". There are 3 mangoes!'
      ],
      solution: '3 mangoes in total.'
    },
    interactiveActivity: {
      type: 'visual-counter',
      title: "Help Mia Collect 5 Apples!",
      instruction: 'Tap the apples on the tree to put exactly 5 apples into Mia\'s basket.',
      itemEmoji: 'apple',
      itemLabel: 'apple',
      totalAvailable: 9,
      targetCount: 5,
      hint: 'Count slowly as each apple drops into the basket: 1, 2, 3, 4, 5 — then stop and press Check!'
    },
    knowledgeCheck: {
      question: 'Mia puts 4 red apples and 0 green apples in her basket. How many apples are in her basket?',
      options: ['4 apples', '2 apples', '6 apples', '1 apple'],
      correctAnswer: '4 apples',
      hint: 'Count 1, 2, 3, 4 — adding zero does not change the count!',
      explanation: 'There are 4 apples in Mia\'s basket because adding 0 keeps the total at 4.'
    }
  },
  {
    grade: 'Grade 1',
    match: ['recognising numbers 11 to 20'],
    storyIntro: 'Look up at the evening sky over Nairobi! Help Mia follow the missing stepping-stone numbers from 11 to 20.',
    explanation: 'Numbers from 11 to 20 each have one full group of 10 plus extra ones. For example, 14 is 10 and 4 more!',
    keyConcepts: [
      'Numbers go in exact order: 11, 12, 13, 14, 15, 16, 17, 18, 19, 20.',
      '10 + 5 makes 15; 10 + 8 makes 18.'
    ],
    workedExample: {
      scenario: 'Which number comes right after 14?',
      steps: [
        'Count forward from 11: 11, 12, 13, 14...',
        'The very next number is 15!'
      ],
      solution: '15 comes right after 14.'
    },
    interactiveActivity: {
      type: 'number-sequence',
      title: 'Star Stepping Stones (11–20)',
      instruction: 'Fill in the two missing numbers to light up Mia\'s star bridge!',
      sequence: ['11', '12', null, '14', '15', null, '17'],
      answers: ['13', '16'],
      choices: ['13', '16', '18', '10'],
      hint: 'Count softly from 11: eleven, twelve, ___, fourteen, fifteen, ___, seventeen!'
    },
    knowledgeCheck: {
      question: 'Which number comes right before 19?',
      options: ['18', '20', '16', '12'],
      correctAnswer: '18',
      hint: 'Count backwards by 1 from 19.',
      explanation: '18 comes right before 19 (17, 18, 19, 20).'
    }
  },
  {
    grade: 'Grade 1',
    match: ['simple addition within 10'],
    storyIntro: 'Mia has 3 sweet mangoes and her friend gives her 4 more! Let\'s put them together to find the total.',
    explanation: 'Addition means putting two groups together to find how many there are altogether. We use the plus sign (+).',
    keyConcepts: [
      'Start with the bigger number and count on!',
      '3 + 4 means 3 mangoes joined with 4 more mangoes = 7 mangoes.'
    ],
    workedExample: {
      scenario: 'Mia has 4 bananas and finds 2 more bananas.',
      steps: [
        'Start at 4 bananas.',
        'Count 2 steps up: 5, 6.',
        'Altogether Mia has 6 bananas!'
      ],
      solution: '4 + 2 = 6 bananas.'
    },
    interactiveActivity: {
      type: 'visual-counter',
      title: 'Mango Basket Addition (3 + 4)',
      instruction: 'Mia starts with 3 mangoes and gets 4 more. Collect the total number of mangoes (3 + 4) into the basket!',
      itemEmoji: 'mango',
      itemLabel: 'mango',
      totalAvailable: 10,
      targetCount: 7,
      hint: 'Start at 3, then count 4 more: 4, 5, 6, 7!'
    },
    knowledgeCheck: {
      question: 'Kamau has 5 pencils and his sister gives him 3 more pencils. How many pencils does Kamau have now?',
      options: ['8 pencils', '2 pencils', '7 pencils', '9 pencils'],
      correctAnswer: '8 pencils',
      hint: 'Start at 5 and count up 3 times: 6, 7, 8.',
      explanation: '5 + 3 = 8 pencils altogether.'
    }
  },
  {
    grade: 'Grade 1',
    match: ['simple subtraction within 10'],
    storyIntro: 'Nine colourful birds are sitting on an acacia tree. Four birds fly away! How many birds are left?',
    explanation: 'Subtraction means taking away from a group to see how many are left. We use the minus sign (−).',
    keyConcepts: [
      'Start with the whole group and count backwards as items leave.',
      '9 − 4 = 5 birds still resting on the tree.'
    ],
    workedExample: {
      scenario: 'You have 7 oranges and eat 2 of them.',
      steps: [
        'Start with 7 oranges.',
        'Count back 2: 6, 5.',
        'There are 5 oranges left!'
      ],
      solution: '7 − 2 = 5 oranges.'
    },
    interactiveActivity: {
      type: 'visual-counter',
      title: 'How Many Stars Are Left? (9 − 4)',
      instruction: 'Mia had 9 stars and gave 4 stars to her brother. Tap to place the remaining stars (9 − 4) in her jar!',
      itemEmoji: 'star',
      itemLabel: 'star',
      totalAvailable: 9,
      targetCount: 5,
      hint: 'Count back 4 from 9: 8, 7, 6, 5. Put 5 stars in the jar!'
    },
    knowledgeCheck: {
      question: 'There were 8 ripe guavas on a plate. Amina ate 3 guavas. How many guavas are left?',
      options: ['5 guavas', '11 guavas', '4 guavas', '6 guavas'],
      correctAnswer: '5 guavas',
      hint: 'Start at 8 and count backwards 3 steps: 7, 6, 5.',
      explanation: '8 − 3 = 5 guavas remain on the plate.'
    }
  },
  {
    grade: 'Grade 1',
    match: ['recognising circles', 'shapes, colours'],
    storyIntro: 'Shapes are hiding everywhere in Mia\'s classroom! Can you match each real object to its shape?',
    explanation: 'A circle is completely round with no corners. A triangle has 3 straight sides and 3 corners. A square has 4 equal sides and 4 corners.',
    keyConcepts: [
      'Circle: round like a bicycle wheel or football.',
      'Triangle: 3 sides like a samosa.',
      'Square: 4 equal sides like a floor tile.'
    ],
    workedExample: {
      scenario: 'What shape is a crispy Kenyan samosa?',
      steps: [
        'Count its straight edges: 1, 2, 3 edges.',
        'Count its corners: 1, 2, 3 corners.',
        'A 3-sided shape is a triangle!'
      ],
      solution: 'A samosa has a triangle shape.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Match Each Object to Its Shape!',
      instruction: 'Tap an object on the left, then tap its matching shape on the right.',
      pairs: [
        { left: 'Bicycle Wheel', right: 'Circle (round, 0 corners)' },
        { left: 'Crispy Samosa', right: 'Triangle (3 sides)' },
        { left: 'Square Window Tile', right: 'Square (4 equal sides)' },
        { left: 'Classroom Door', right: 'Rectangle (2 long, 2 short sides)' }
      ],
      hint: 'Count the corners! A wheel has no corners, while a samosa has 3.'
    },
    knowledgeCheck: {
      question: 'How many straight sides does a triangle have?',
      options: ['3 sides', '4 sides', '0 sides', '5 sides'],
      correctAnswer: '3 sides',
      hint: 'Think of a samosa or a tricycle (tri = three).',
      explanation: 'Every triangle has exactly 3 straight sides and 3 corners.'
    }
  },
  {
    grade: 'Grade 1',
    match: ['sorting & comparing big and small'],
    storyIntro: 'Help Mia sort the nature treasure box into Big Things and Small Things!',
    explanation: 'Sorting means putting objects that share the same size, colour, or type into neat groups.',
    keyConcepts: [
      'We can sort things by size (big vs small), colour, or shape.',
      'Comparing helps us notice how objects are alike or different.'
    ],
    workedExample: {
      scenario: 'Which is bigger: an elephant or a butterfly?',
      steps: ['Picture both animals side by side.', 'An elephant is very big; a butterfly is tiny and small.'],
      solution: 'The elephant goes in the Big group and the butterfly goes in the Small group.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Sort Big & Small Treasures!',
      instruction: 'Drag (or tap) each item into the Big Things or Small Things basket.',
      buckets: [
        { id: 'big', label: 'Big Things' },
        { id: 'small', label: 'Small Things' }
      ],
      items: [
        { id: 'i1', label: 'School Bus', bucket: 'big' },
        { id: 'i2', label: 'Elephant', bucket: 'big' },
        { id: 'i3', label: 'Button', bucket: 'small' },
        { id: 'i4', label: 'Ant', bucket: 'small' }
      ],
      hint: 'Think: could it fit in your hand? If yes, it belongs in Small Things!'
    },
    knowledgeCheck: {
      question: 'Which of these animals is the SMALLEST?',
      options: ['Ladybird beetle', 'Goat', 'Giraffe', 'Cow'],
      correctAnswer: 'Ladybird beetle',
      hint: 'Which one is tiny enough to sit on a single leaf?',
      explanation: 'A ladybird beetle is tiny compared to a goat, cow, or giraffe.'
    }
  },
  {
    grade: 'Grade 1',
    match: ['letter sounds & beginning phonics'],
    storyIntro: 'Mia\'s Alphabet Bird dropped the letters of a favourite word! Tap the letter tiles to build the word.',
    explanation: 'Every letter makes a special sound (like /s/ for Sun, /b/ for Ball, /c/ for Cat). Putting sounds together builds words!',
    keyConcepts: [
      'Say the first sound slowly: S-s-sun starts with S.',
      'Blending letter sounds lets us read and spell words.'
    ],
    workedExample: {
      scenario: 'Build the word for the bright yellow star in the daytime sky.',
      steps: ['Hear the sounds: /s/ - /u/ - /n/.', 'Put the letters S, U, N in order -> SUN!'],
      solution: 'S-U-N spells SUN.'
    },
    interactiveActivity: {
      type: 'word-builder',
      title: 'Build the Word: APPLE',
      instruction: 'Tap the letter tiles in the right order to spell the sweet red fruit Mia loves: A _ _ _ _',
      targetWord: 'APPLE',
      clue: 'A sweet crunchy fruit that starts with the letter A.',
      tiles: ['P', 'A', 'E', 'L', 'P'],
      hint: 'Start with A, then two P\'s, then L, then E!'
    },
    knowledgeCheck: {
      question: 'Which word starts with the /b/ sound like "Ball"?',
      options: ['Book', 'Sun', 'Cat', 'Fish'],
      correctAnswer: 'Book',
      hint: 'Say each word out loud and listen to the very first sound.',
      explanation: '"Book" starts with the letter B (/b/), just like "Ball".'
    }
  },
  {
    grade: 'Grade 1',
    match: ['reading short picture stories'],
    storyIntro: 'Time for Story Tree! Read the short story about Kamau and his puppy Simba, then help Mia answer the question.',
    explanation: 'When we read a short story carefully, the clues inside the sentences tell us who is in the story, what they do, and where they are.',
    keyConcepts: [
      'Read each sentence slowly and picture the scene in your mind.',
      'Look back at the story to check colours, names, and actions.'
    ],
    workedExample: {
      scenario: 'Story clue: "Amina wears a yellow hat." What colour is her hat?',
      steps: ['Find the word "hat" in the sentence.', 'The word right before it says "yellow".'],
      solution: 'Her hat is yellow.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: "Kamau's Puppy Simba",
      storyTitle: 'Simba\'s Morning Drink',
      storyParagraphs: [
        'Kamau has a small brown puppy named Simba.',
        'Every morning before walking to school, Kamau pours clean water for Simba into a bright blue bowl.',
        'Simba wags his fluffy tail happily and drinks all the water!'
      ],
      question: 'What colour is Simba\'s water bowl?',
      options: ['Blue', 'Red', 'Green', 'Yellow'],
      correctAnswer: 'Blue',
      hint: 'Look at the second sentence in the story!'
    },
    knowledgeCheck: {
      question: 'In the story, when does Kamau give Simba clean water?',
      options: ['Every morning before school', 'Late at night', 'Only on Sundays', 'During lunch at school'],
      correctAnswer: 'Every morning before school',
      hint: 'Re-read the beginning of sentence two.',
      explanation: 'The story says: "Every morning before walking to school, Kamau pours clean water for Simba."'
    }
  },
  {
    grade: 'Grade 1',
    match: ['parts of a plant'],
    storyIntro: 'Let\'s explore Mia\'s school garden! Match each part of a growing bean plant to its job.',
    explanation: 'Plants are living things made of special parts: roots grow underground to drink water, the stem holds the plant up, leaves make food in sunlight, and flowers grow seeds and fruits.',
    keyConcepts: [
      'Roots anchor the plant in soil and absorb water.',
      'Green leaves use sunlight to make food for the plant.'
    ],
    workedExample: {
      scenario: 'Which part of a plant hides under the soil?',
      steps: ['Roots grow downward into the soil to drink water and hold the plant upright.'],
      solution: 'The roots grow under the soil.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Match Each Plant Part to Its Job!',
      instruction: 'Connect every plant part on the left to what it does on the right.',
      pairs: [
        { left: 'Roots', right: 'Grow under soil and drink water' },
        { left: 'Stem', right: 'Holds the plant up tall' },
        { left: 'Green Leaves', right: 'Catch sunlight to make food' },
        { left: 'Flower', right: 'Makes seeds and fruits' }
      ],
      hint: 'Roots are underground like straws, and green leaves catch sunshine!'
    },
    knowledgeCheck: {
      question: 'Which part of a plant absorbs water from the soil?',
      options: ['Roots', 'Flowers', 'Petals', 'Fruits'],
      correctAnswer: 'Roots',
      hint: 'Think about the part growing underneath the ground.',
      explanation: 'Roots grow underground to take in water and hold the plant firmly in the soil.'
    }
  },
  {
    grade: 'Grade 1',
    match: ['clean hands & staying safe'],
    storyIntro: 'Safety Patrol! Help Mia sort safe everyday toys from sharp things only adults should touch.',
    explanation: 'Washing hands with clean water and soap removes germs before eating. At home, children stay safe by never playing with sharp tools like knives or razor blades.',
    keyConcepts: [
      'Always wash hands with clean water and soap before eating and after using the toilet.',
      'Sharp objects such as knives and razor blades are for adults only.'
    ],
    workedExample: {
      scenario: 'Is a rubber football safe to play with?',
      steps: ['A rubber ball is soft and round — safe for play!', 'A kitchen knife has a sharp edge — NOT a toy.'],
      solution: 'Play with soft toys; leave sharp items to adults.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Home Safety Sorter',
      instruction: 'Sort each item into Safe to Play With or Sharp / Adults Only.',
      buckets: [
        { id: 'safe', label: 'Safe to Play With' },
        { id: 'unsafe', label: 'Sharp / Adults Only' }
      ],
      items: [
        { id: 's1', label: 'Rubber Ball', bucket: 'safe' },
        { id: 's2', label: 'Soft Teddy Bear', bucket: 'safe' },
        { id: 's3', label: 'Kitchen Knife', bucket: 'unsafe' },
        { id: 's4', label: 'Razor Blade', bucket: 'unsafe' }
      ],
      hint: 'Anything with a cutting edge belongs in Sharp / Adults Only!'
    },
    knowledgeCheck: {
      question: 'What should we use with clean water to wash away germs before eating?',
      options: ['Soap', 'Dry sand', 'Chalk', 'Paper'],
      correctAnswer: 'Soap',
      hint: 'It makes bubbles and cleans germs off your hands.',
      explanation: 'Clean water and soap wash away invisible germs before we eat.'
    }
  },
  {
    grade: 'Grade 1',
    match: ['maamkizi', 'silabi', 'kuhesabu nambari', 'wanyama wa nyumbani'],
    storyIntro: 'Karibu darasani na Mia! Leo tutacheza mchezo wa maneno ya Kiswahili.',
    explanation: 'Katika Kiswahili, tunatumia salamu nzuri kama "Hujambo!" na kujibu "Sijambo!". Pia tunajifunza wanyama wa nyumbani (ng\'ombe, kuku, mbuzi) na kuhesabu 1–20.',
    keyConcepts: [
      'Hujambo -> Sijambo; Habari za asubuhi -> Nzuri sana.',
      'Ng\'ombe na kuku hufugwa nyumbani; simba na twiga huishi porini.'
    ],
    workedExample: {
      scenario: 'Mwalimu akisema "Hujambo!", unajibu nini?',
      steps: ['Salamu ya "Hujambo" hujibiwa kwa heshima: "Sijambo!"'],
      solution: 'Sijambo!'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Oanisha Maneno ya Kiswahili!',
      instruction: 'Unganisha kila neno upande wa kushoto na maana au jibu lake sahihi.',
      pairs: [
        { left: 'Hujambo!', right: 'Sijambo!' },
        { left: 'Tano (5)', right: 'Nambari 5' },
        { left: 'Ng\'ombe', right: 'Mnyama wa nyumbani' },
        { left: 'Miti', right: 'Wingi wa mti' }
      ],
      hint: 'Kumbuka: moja (1), mbili (2), tatu (3), nne (4), tano (5)!'
    },
    knowledgeCheck: {
      question: 'Mwalimu akikuambia "Hujambo!", utamjibu nini?',
      options: ['Sijambo', 'Kwaheri', 'Tano', 'Miti'],
      correctAnswer: 'Sijambo',
      hint: 'Ni jibu la salamu ya Hujambo.',
      explanation: 'Jibu sahihi la salamu "Hujambo" ni "Sijambo".'
    }
  },

  // ===================== GRADE 2 =====================
  {
    grade: 'Grade 2',
    match: ['number patterns & skip counting'],
    storyIntro: 'Kobe is crossing stepping stones across a stream! Skip-count by 5s to fill the missing stones.',
    explanation: 'Skip counting means jumping forward by the same amount each time — like counting by 2s (2, 4, 6, 8) or 5s (5, 10, 15, 20, 25).',
    keyConcepts: [
      'Look at the jump between two neighbour numbers to discover the pattern rule.',
      'Skip counting by 5s always ends in 5 or 0!'
    ],
    workedExample: {
      scenario: 'Find the missing number: 2, 4, 6, ___, 10.',
      steps: ['Each jump adds +2.', '6 + 2 = 8. Check: 8 + 2 = 10!'],
      solution: 'The missing number is 8.'
    },
    interactiveActivity: {
      type: 'number-sequence',
      title: "Kobe's Skip-Counting Bridge (+5)",
      instruction: 'Find the two missing stones in this skip-counting by 5s pattern!',
      sequence: ['5', '10', null, '20', '25', null, '35'],
      answers: ['15', '30'],
      choices: ['15', '30', '18', '28'],
      hint: 'Add 5 to 10 for the first blank, and add 5 to 25 for the second blank!'
    },
    knowledgeCheck: {
      question: 'Which number comes next in this pattern: 10, 20, 30, 40, ___?',
      options: ['50', '45', '42', '60'],
      correctAnswer: '50',
      hint: 'The pattern adds 10 each step.',
      explanation: 'Counting by 10s: 10, 20, 30, 40, 50.'
    }
  },
  {
    grade: 'Grade 2',
    match: ['kenyan coins'],
    storyIntro: 'Kobe is at the school canteen! Help him pick coins that add up to buy a juicy mango.',
    explanation: 'Kenya uses coins of KES 1, KES 5, KES 10, and KES 20. Adding coin values helps us pay accurately when shopping.',
    keyConcepts: [
      'Two KES 10 coins make KES 20.',
      'Four KES 5 coins also make KES 20!'
    ],
    workedExample: {
      scenario: 'Kobe has one KES 10 coin and one KES 5 coin. How much money does he have?',
      steps: ['Add the coin values: 10 + 5 = 15.'],
      solution: 'KES 15.'
    },
    interactiveActivity: {
      type: 'visual-counter',
      title: 'Count 6 Five-Shilling Coins (KES 30)',
      instruction: 'Each coin is worth KES 5. Tap to collect 6 coins to make KES 30 for a fresh notebook!',
      itemEmoji: 'coin',
      itemLabel: 'KES 5 coin',
      totalAvailable: 9,
      targetCount: 6,
      hint: 'Skip-count by 5s as you tap: 5, 10, 15, 20, 25, 30 — that is 6 coins!'
    },
    knowledgeCheck: {
      question: 'Wanjiku has one KES 20 coin and one KES 10 coin. How much money does she have altogether?',
      options: ['KES 30', 'KES 10', 'KES 25', 'KES 40'],
      correctAnswer: 'KES 30',
      hint: 'Add 20 + 10.',
      explanation: 'KES 20 + KES 10 = KES 30.'
    }
  },
  {
    grade: 'Grade 2',
    match: ['building complete sentences'],
    storyIntro: 'The wind blew Kobe\'s sentence cards out of order! Tap the word tiles in order to build a complete sentence.',
    explanation: 'A complete sentence makes clear sense, begins with a capital letter, and finishes with a full stop (.) or question mark (?).',
    keyConcepts: [
      'Start with the word that has a capital letter.',
      'Check who is doing the action and what they did!'
    ],
    workedExample: {
      scenario: 'Put in order: [home.] [The] [ran] [dog]',
      steps: ['Start with capital "The".', 'Who? "The dog". Action? "ran home."'],
      solution: 'The dog ran home.'
    },
    interactiveActivity: {
      type: 'word-builder',
      title: 'Sentence Builder Challenge',
      instruction: 'Tap the word cards in the right order to build a complete sentence!',
      mode: 'sentence',
      targetWord: 'The boy reads a book.',
      clue: 'Start with the capital word "The" and end with "book."',
      tiles: ['reads', 'The', 'book.', 'boy', 'a'],
      hint: 'Who? "The boy" — does what? "reads a book."'
    },
    knowledgeCheck: {
      question: 'Which sentence is written correctly with a capital letter and full stop?',
      options: ['Baraka watered the green plants.', 'baraka watered the green plants', 'Baraka watered the green plants', 'watered Baraka plants the.'],
      correctAnswer: 'Baraka watered the green plants.',
      hint: 'Check both the first letter and the mark at the very end.',
      explanation: 'A correct statement starts with a capital letter ("Baraka") and ends with a full stop (.).'
    }
  },
  {
    grade: 'Grade 2',
    match: ['kupanga siku za wiki'],
    storyIntro: 'Kobe anapanga ratiba yake ya shule! Panga siku za kwanza nne za wiki kwa mpangilio sahihi.',
    explanation: 'Wiki moja ina siku saba: Jumatatu, Jumanne, Jumatano, Alhamisi, Ijumaa, Jumamosi na Jumapili.',
    keyConcepts: [
      'Jumatatu ndiyo siku ya kwanza ya shule kila wiki.',
      'Baada ya Jumatatu huja Jumanne, kisha Jumatano, kisha Alhamisi.'
    ],
    workedExample: {
      scenario: 'Siku gani huja mara baada ya Jumanne?',
      steps: ['Hesabu: Jumatatu, Jumanne, Jumatano!'],
      solution: 'Jumatano.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Panga Siku za Wiki!',
      instruction: 'Panga siku hizi nne kutoka ya kwanza hadi ya nne kwa kubonyeza mishale.',
      correctOrder: ['Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi'],
      hint: 'Anza na Jumatatu, kisha Jumanne!'
    },
    knowledgeCheck: {
      question: 'Siku gani huja baada ya Jumatano?',
      options: ['Alhamisi', 'Jumatatu', 'Jumanne', 'Jumapili'],
      correctAnswer: 'Alhamisi',
      hint: 'Taja kwa mpangilio: Jumatatu, Jumanne, Jumatano, ...',
      explanation: 'Baada ya Jumatano huja Alhamisi.'
    }
  },
  {
    grade: 'Grade 2',
    match: ['types of soil'],
    storyIntro: 'Kobe is exploring three buckets of Kenyan soil! Match each soil type to what people use it for.',
    explanation: 'Kenya has three main soil types: clay soil is smooth and sticky for making pots; loam soil is dark and rich for growing crops; sandy soil is coarse and mixes with cement for building.',
    keyConcepts: [
      'Clay soil holds lots of water and moulds easily into pots.',
      'Loam soil is best for growing healthy maize and sukuma wiki.'
    ],
    workedExample: {
      scenario: 'Which soil should a farmer pick for growing vegetables?',
      steps: ['Vegetables need rich nutrients and balanced drainage -> Loam soil!'],
      solution: 'Loam soil.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Match Each Soil to Its Best Use!',
      instruction: 'Match clay, loam, and sandy soil to the job each does best.',
      pairs: [
        { left: 'Clay Soil', right: 'Making clay pots and models' },
        { left: 'Loam Soil', right: 'Growing healthy maize and vegetables' },
        { left: 'Sandy Soil', right: 'Mixing with cement for building' }
      ],
      hint: 'Sticky clay shapes pots; fertile loam grows crops!'
    },
    knowledgeCheck: {
      question: 'Which soil type is BEST for growing healthy maize and sukuma wiki?',
      options: ['Loam soil', 'Dry gravel', 'Pure sand', 'Crushed rocks'],
      correctAnswer: 'Loam soil',
      hint: 'Think of dark, fertile garden soil.',
      explanation: 'Loam soil contains humus and drains well, making it ideal for farming.'
    }
  },

  // ===================== GRADE 3 =====================
  {
    grade: 'Grade 3',
    match: ['multiplication as equal groups'],
    storyIntro: 'Zuri is packing oranges into crates! Each crate holds 4 oranges. Discover how multiplication counts equal groups fast!',
    explanation: 'Multiplication is quick repeated addition of equal groups. For example, 3 groups of 4 oranges is written 3 × 4 = 4 + 4 + 4 = 12.',
    keyConcepts: [
      '3 × 4 means 3 equal groups with 4 items in each group.',
      'Multiplication is commutative: 3 × 4 gives the same answer as 4 × 3 (12).'
    ],
    workedExample: {
      scenario: 'There are 5 desks with 3 books on each desk. How many books in total?',
      steps: ['5 equal groups of 3 = 3 + 3 + 3 + 3 + 3.', '5 × 3 = 15 books.'],
      solution: '15 books.'
    },
    interactiveActivity: {
      type: 'number-sequence',
      title: "Zuri's 4-Times Table Safari",
      instruction: 'Complete the missing multiples of 4 along the trail!',
      sequence: ['4', '8', null, '16', '20', null, '28'],
      answers: ['12', '24'],
      choices: ['12', '24', '14', '22'],
      hint: '3 × 4 = 12, and 6 × 4 = 24!'
    },
    knowledgeCheck: {
      question: 'A farmer packs 6 baskets with 4 mangoes in each basket. How many mangoes are there altogether?',
      options: ['24 mangoes', '10 mangoes', '20 mangoes', '28 mangoes'],
      correctAnswer: '24 mangoes',
      hint: 'Multiply 6 × 4 (or add 4 six times).',
      explanation: '6 equal groups of 4 mangoes gives 6 × 4 = 24 mangoes.'
    }
  },
  {
    grade: 'Grade 3',
    match: ['understanding halves, quarters'],
    storyIntro: 'Zuri baked a fresh chapati to share equally with her friends! Tap the slices to shade exactly 3/4 of the shape.',
    explanation: 'A fraction names equal parts of one whole. The bottom number (denominator) tells how many equal slices the whole has; the top number (numerator) tells how many slices are shaded.',
    keyConcepts: [
      '1/2 means 1 out of 2 equal halves.',
      '3/4 means 3 out of 4 equal quarters.'
    ],
    workedExample: {
      scenario: 'A bar has 4 equal parts and 1 part is shaded. What fraction is shaded?',
      steps: ['Total equal parts = 4 (bottom). Shaded parts = 1 (top).'],
      solution: '1/4 (one quarter).'
    },
    interactiveActivity: {
      type: 'fraction-lab',
      title: 'Fraction Builder: Shade 3/4!',
      instruction: 'Tap the equal blocks below so that exactly 3 out of 4 parts (3/4) are shaded.',
      totalParts: 4,
      targetShaded: 3,
      fractionLabel: '3/4',
      hint: 'The top number is 3, so tap 3 of the 4 equal tiles!'
    },
    knowledgeCheck: {
      question: 'A cake is cut into 4 equal slices and Otieno eats 1 slice. What fraction of the cake did he eat?',
      options: ['1/4', '1/2', '3/4', '4/1'],
      correctAnswer: '1/4',
      hint: '1 slice out of 4 equal slices.',
      explanation: '1 out of 4 equal parts is written as the fraction 1/4 (one quarter).'
    }
  },
  {
    grade: 'Grade 3',
    match: ['solids, liquids & gases'],
    storyIntro: 'Welcome to Zuri\'s Science Discovery Lab! Sort everyday materials into Solids, Liquids, and Gases.',
    explanation: 'Matter exists in three states: Solids keep a fixed shape (wooden desk, stone), Liquids flow and take the shape of their container (water, cooking oil), and Gases spread out freely to fill space (oxygen, air).',
    keyConcepts: [
      'Solids: definite shape and volume.',
      'Liquids: flow easily and pour into containers.',
      'Gases: invisible or light and expand everywhere.'
    ],
    workedExample: {
      scenario: 'Is cooking oil a solid, liquid, or gas?',
      steps: ['Cooking oil pours smoothly and takes the shape of its bottle -> Liquid!'],
      solution: 'Liquid.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'States of Matter Sorter',
      instruction: 'Drag (or tap) each everyday item into Solid, Liquid, or Gas!',
      buckets: [
        { id: 'solid', label: 'Solid' },
        { id: 'liquid', label: 'Liquid' },
        { id: 'gas', label: 'Gas' }
      ],
      items: [
        { id: 'm1', label: 'Wooden Desk', bucket: 'solid' },
        { id: 'm2', label: 'Stone', bucket: 'solid' },
        { id: 'm3', label: 'Cooking Oil', bucket: 'liquid' },
        { id: 'm4', label: 'Clean Water', bucket: 'liquid' },
        { id: 'm5', label: 'Oxygen in Air', bucket: 'gas' },
        { id: 'm6', label: 'Water Vapour', bucket: 'gas' }
      ],
      hint: 'Can you pour it? Liquid! Does it stay hard in one shape? Solid! Does it float in the air? Gas!'
    },
    knowledgeCheck: {
      question: 'Which state of matter flows easily and takes the shape of the cup you pour it into?',
      options: ['Liquid', 'Solid', 'Gas', 'Rock'],
      correctAnswer: 'Liquid',
      hint: 'Think of milk, juice, or clean water.',
      explanation: 'Liquids have no fixed shape of their own and flow to take the shape of their container.'
    }
  },
  {
    grade: 'Grade 3',
    match: ['reading passages & finding details'],
    storyIntro: 'Join Zuri in Grade 3 North! Read the tree-planting story carefully and uncover the key facts.',
    explanation: 'Good readers scan the passage for exact numbers, names, and reasons to answer comprehension questions accurately.',
    keyConcepts: [
      'Underline or remember important numbers and dates while reading.',
      'Check your answer directly against a sentence in the story.'
    ],
    workedExample: {
      scenario: 'Find how many trees survived after one term in the story.',
      steps: ['Read the final sentence carefully for the surviving number.'],
      solution: 'Nineteen (19) seedlings grew strong green leaves.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Tree-Planting Day in Grade 3 North',
      storyTitle: 'Growing Green Shade',
      storyParagraphs: [
        'During the April rains, pupils in Grade 3 North planted twenty indigenous tree seedlings around their school fence.',
        'Each pair of friends took turns watering their seedling twice every week and protected it with dry grass mulch.',
        'After one full term, nineteen seedlings had grown strong, healthy green leaves!'
      ],
      question: 'How many tree seedlings grew strong green leaves after one term?',
      options: ['19 seedlings', '20 seedlings', '2 seedlings', '12 seedlings'],
      correctAnswer: '19 seedlings',
      hint: 'Check the very last sentence of the story!'
    },
    knowledgeCheck: {
      question: 'How often did each pair of friends water their seedling?',
      options: ['Twice every week', 'Once a year', 'Every hour', 'Never'],
      correctAnswer: 'Twice every week',
      hint: 'Look at the middle paragraph.',
      explanation: 'The story states: "Each pair of friends took turns watering their seedling twice every week."'
    }
  },

  // ===================== GRADE 4 =====================
  {
    grade: 'Grade 4',
    match: ['human digestive system pathway'],
    storyIntro: 'Step inside Amani\'s Human Body Lab! Arrange the organs in the exact order food travels through the digestive system.',
    explanation: 'Digestion breaks food into tiny nutrients the body can absorb. Food starts in the mouth (chewing), travels down the oesophagus (gullet), churns with digestive juices in the stomach, and nutrients are absorbed in the small intestine.',
    keyConcepts: [
      'Mouth: teeth chew food and saliva begins breaking down starch.',
      'Oesophagus: muscular tube pushing food down to the stomach.',
      'Small intestine: main site where digested nutrients enter the bloodstream.'
    ],
    workedExample: {
      scenario: 'Where does chewed food go immediately after leaving the mouth?',
      steps: ['When you swallow, food moves down the oesophagus (gullet) toward the stomach.'],
      solution: 'The oesophagus (gullet).'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Order the Digestive Pathway!',
      instruction: 'Put the four digestive organs in order from where food enters first to where nutrients are absorbed.',
      correctOrder: ['Mouth', 'Oesophagus (gullet)', 'Stomach', 'Small intestine'],
      hint: 'Food begins in the Mouth, slides down the Oesophagus, enters the Stomach, then reaches the Small intestine!'
    },
    knowledgeCheck: {
      question: 'In which organ are most digested food nutrients absorbed into the blood?',
      options: ['Small intestine', 'Oesophagus', 'Teeth', 'Windpipe'],
      correctAnswer: 'Small intestine',
      hint: 'It comes right after the stomach in the digestive journey.',
      explanation: 'The small intestine finishes digestion and absorbs nutrients through its lining into the bloodstream.'
    }
  },
  {
    grade: 'Grade 4',
    match: ['equivalent & adding like fractions'],
    storyIntro: 'Amani is measuring ingredients in the Science Kitchen! Shade 5/8 of the fraction bar to show 2/8 + 3/8.',
    explanation: 'When fractions share the same denominator (bottom number), keep that denominator and add only the numerators (top numbers): 2/8 + 3/8 = 5/8.',
    keyConcepts: [
      'Only add the top numbers when the denominators are the same.',
      'Never add the bottom numbers together!'
    ],
    workedExample: {
      scenario: 'Add: 2/6 + 3/6',
      steps: ['Denominators match (both are 6).', 'Add numerators: 2 + 3 = 5.', 'Result: 5/6.'],
      solution: '5/6.'
    },
    interactiveActivity: {
      type: 'fraction-lab',
      title: 'Add Fractions Visually: 2/8 + 3/8',
      instruction: 'Shade the total fraction for 2/8 + 3/8 on the 8-part bar below!',
      totalParts: 8,
      targetShaded: 5,
      fractionLabel: '5/8',
      hint: '2 eighths plus 3 eighths makes 5 eighths — shade 5 blocks!'
    },
    knowledgeCheck: {
      question: 'What is 3/7 + 2/7?',
      options: ['5/7', '5/14', '1/7', '6/7'],
      correctAnswer: '5/7',
      hint: 'Keep the denominator 7 and add 3 + 2.',
      explanation: 'When denominators match, add the numerators: (3 + 2)/7 = 5/7.'
    }
  },
  {
    grade: 'Grade 4',
    match: ['three food groups'],
    storyIntro: 'Welcome to Amani\'s Nutrition Kitchen! Sort familiar Kenyan foods into Energy-Giving, Body-Building, and Protective groups.',
    explanation: 'A balanced diet includes all three food groups: Carbohydrates (ugali, rice, chapati) give energy; Proteins (beans, eggs, fish) build and repair muscles; Vitamins & minerals (sukuma wiki, mangoes, oranges) protect us from illness.',
    keyConcepts: [
      'Energy-giving foods: maize/ugali, potatoes, rice, cassava.',
      'Body-building foods: beans, fish, milk, eggs, ndengu.',
      'Protective foods: sukuma wiki, spinach, mangoes, pawpaw.'
    ],
    workedExample: {
      scenario: 'Which food group does boiled beans belong to?',
      steps: ['Beans are rich in plant protein that helps children grow strong -> Body-Building!'],
      solution: 'Body-building foods (proteins).'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Balanced Meal Sorter',
      instruction: 'Sort each Kenyan food into Energy-Giving, Body-Building, or Protective!',
      buckets: [
        { id: 'energy', label: 'Energy-Giving' },
        { id: 'body', label: 'Body-Building' },
        { id: 'protect', label: 'Protective' }
      ],
      items: [
        { id: 'f1', label: 'Ugali & Rice', bucket: 'energy' },
        { id: 'f2', label: 'Sweet Potatoes', bucket: 'energy' },
        { id: 'f3', label: 'Beans & Eggs', bucket: 'body' },
        { id: 'f4', label: 'Tilapia Fish', bucket: 'body' },
        { id: 'f5', label: 'Sukuma Wiki', bucket: 'protect' },
        { id: 'f6', label: 'Ripe Mangoes', bucket: 'protect' }
      ],
      hint: 'Starchy staples give energy, beans/fish build bodies, and fruits/greens protect!'
    },
    knowledgeCheck: {
      question: 'Which combination makes a complete balanced meal containing all three food groups?',
      options: ['Ugali, fried beans, and sukuma wiki', 'Ugali, rice, and bread', 'Chips, soda, and biscuits', 'Only boiled potatoes'],
      correctAnswer: 'Ugali, fried beans, and sukuma wiki',
      hint: 'Check that the meal has energy (starch) + body-building (protein) + protective (vegetables/fruit).',
      explanation: 'Ugali gives energy, beans provide protein for growth, and sukuma wiki gives protective vitamins.'
    }
  },
  {
    grade: 'Grade 4',
    match: ['digital devices & step-by-step coding'],
    storyIntro: 'Program Amani\'s Safari Robot! Put the step-by-step coding instructions in the right sequence to collect the solar battery.',
    explanation: 'Coding means giving clear, step-by-step instructions (an algorithm) in the right order so a computer or robot finishes a task without bugs.',
    keyConcepts: [
      'Order matters: turning before moving sends a robot in a different direction!',
      'Testing and fixing mistakes in steps is called debugging.'
    ],
    workedExample: {
      scenario: 'A robot needs to start, move forward, pick up a seed, and stop.',
      steps: ['Sequence: 1. Start -> 2. Move Forward -> 3. Pick Up Seed -> 4. Stop.'],
      solution: 'Each step must follow logically from the step before.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Code the Solar Robot Sequence!',
      instruction: 'Order the 4 coding blocks from Start to Finish so the robot switches on the solar lamp.',
      correctOrder: ['Start Robot', 'Move Forward 2 Steps', 'Pick Up Solar Lamp', 'Switch Lamp ON'],
      hint: 'Always begin with Start Robot, move to the lamp, pick it up, then switch it ON!'
    },
    knowledgeCheck: {
      question: 'What do we call a clear, ordered list of steps a computer follows to solve a problem?',
      options: ['An algorithm', 'A keyboard', 'A battery', 'A screen saver'],
      correctAnswer: 'An algorithm',
      hint: 'It is the special computing word for step-by-step instructions.',
      explanation: 'An algorithm is a precise, ordered sequence of steps that completes a task.'
    }
  },

  // ===================== GRADE 5 =====================
  {
    grade: 'Grade 5',
    match: ['states of matter & the water cycle'],
    storyIntro: 'Join Baraka\'s Weather Expedition! Put the four stages of the Water Cycle in their natural scientific order.',
    explanation: 'The sun heats water in lakes and oceans causing evaporation (liquid to vapour). Rising vapour cools into clouds (condensation), falls back as rain (precipitation), and collects in rivers and lakes (collection).',
    keyConcepts: [
      'Evaporation: sun heats water into invisible water vapour.',
      'Condensation: cooling vapour forms droplets inside clouds.',
      'Precipitation: heavy droplets fall as rain or hail.'
    ],
    workedExample: {
      scenario: 'Which stage turns water vapour back into tiny cloud droplets high in the cool sky?',
      steps: ['Cooling vapour turning into liquid droplets is condensation.'],
      solution: 'Condensation.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Build the Water Cycle Sequence!',
      instruction: 'Order the four stages of the water cycle starting from sunlight heating Lake Victoria.',
      correctOrder: ['Evaporation (Sun heats water)', 'Condensation (Clouds form)', 'Precipitation (Rain falls)', 'Collection (Rivers & lakes fill)'],
      hint: 'Start with Evaporation from the warm lake, then Clouds, Rain, and Collection!'
    },
    knowledgeCheck: {
      question: 'Which process happens when the sun warms water in Lake Victoria and turns it into water vapour?',
      options: ['Evaporation', 'Condensation', 'Freezing', 'Filtration'],
      correctAnswer: 'Evaporation',
      hint: 'Liquid water escaping upward as vapour.',
      explanation: 'Evaporation occurs when heat energy turns liquid water into water vapour rising into the atmosphere.'
    }
  },
  {
    grade: 'Grade 5',
    match: ['weather instruments'],
    storyIntro: 'Baraka is running a County Weather Station! Match each scientific instrument to the weather element it measures.',
    explanation: 'Meteorologists use accurate instruments to forecast weather: a rain gauge measures rainfall in millimetres, a thermometer measures temperature (°C), a wind vane shows wind direction, and an anemometer measures wind speed.',
    keyConcepts: [
      'Rain gauge -> amount of rainfall (mm).',
      'Thermometer -> air temperature (°C).',
      'Wind vane -> wind direction; Anemometer -> wind speed.'
    ],
    workedExample: {
      scenario: 'A farmer wants to know how many millimetres of rain fell overnight.',
      steps: ['Check the open cylinder calibrated in mm -> Rain gauge!'],
      solution: 'Rain gauge.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'County Weather Station Matcher',
      instruction: 'Match every weather instrument on the left to what it measures on the right.',
      pairs: [
        { left: 'Rain Gauge', right: 'Measures rainfall in millimetres' },
        { left: 'Thermometer', right: 'Measures air temperature (°C)' },
        { left: 'Wind Vane', right: 'Shows wind direction' },
        { left: 'Anemometer', right: 'Measures wind speed' }
      ],
      hint: 'Rain gauge has "rain" in its name; thermo means heat (temperature)!'
    },
    knowledgeCheck: {
      question: 'Which weather instrument measures how fast the wind is blowing?',
      options: ['Anemometer', 'Rain gauge', 'Thermometer', 'Ruler'],
      correctAnswer: 'Anemometer',
      hint: 'It has spinning cups that turn faster in strong wind.',
      explanation: 'An anemometer uses rotating cups to measure wind speed, whereas a wind vane shows direction.'
    }
  },
  {
    grade: 'Grade 5',
    match: ['converting fractions & decimals'],
    storyIntro: 'Baraka is solving decimal puzzles at the Nakuru Athletics Track! Match fractions to their exact decimal values.',
    explanation: 'Fractions and decimals are two ways of writing the same part of a whole. For example, 1/2 = 0.5, 1/4 = 0.25, 3/4 = 0.75, and 1/10 = 0.1.',
    keyConcepts: [
      'Divide the numerator by the denominator to convert any fraction into a decimal.',
      '0.5 = 5/10 = 1/2; 0.25 = 25/100 = 1/4.'
    ],
    workedExample: {
      scenario: 'Convert 3/4 to a decimal.',
      steps: ['Multiply top and bottom by 25: (3×25)/(4×25) = 75/100.', '75 hundredths = 0.75.'],
      solution: '3/4 = 0.75.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Fraction-to-Decimal Decoder!',
      instruction: 'Match each fraction on the left to its exact decimal partner on the right.',
      pairs: [
        { left: '1/2', right: '0.5' },
        { left: '1/4', right: '0.25' },
        { left: '3/4', right: '0.75' },
        { left: '3/10', right: '0.3' }
      ],
      hint: 'Think of 100 cents: half of 100 is 50 (0.50), a quarter is 25 (0.25)!'
    },
    knowledgeCheck: {
      question: 'What is 3/4 written as a decimal?',
      options: ['0.75', '0.34', '0.25', '3.4'],
      correctAnswer: '0.75',
      hint: 'Three quarters of 100 hundredths = 75 hundredths.',
      explanation: '3/4 = 75/100 = 0.75.'
    }
  },
  {
    grade: 'Grade 5',
    match: ['heat conductors & insulators'],
    storyIntro: 'Baraka is testing cooking pots in the Energy Lab! Sort materials into Heat Conductors and Heat Insulators.',
    explanation: 'Conductors (like aluminium, copper, and iron) let heat travel quickly — great for cooking pots. Insulators (like wood, plastic, and cloth) block heat — great for pot handles so we don\'t burn our hands!',
    keyConcepts: [
      'Metals such as copper, steel, and aluminium are strong heat conductors.',
      'Wood, rubber, and plastic are heat insulators that keep handles cool.'
    ],
    workedExample: {
      scenario: 'Why does a metal sufuria often have wooden or plastic handles?',
      steps: ['Metal conducts stove heat to cook food fast; wood/plastic insulates our hands from burns.'],
      solution: 'Wood and plastic are heat insulators.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Heat Conductors vs Insulators Lab',
      instruction: 'Sort each material into Heat Conductor or Heat Insulator!',
      buckets: [
        { id: 'conductor', label: 'Heat Conductor' },
        { id: 'insulator', label: 'Heat Insulator' }
      ],
      items: [
        { id: 'h1', label: 'Aluminium Sufuria', bucket: 'conductor' },
        { id: 'h2', label: 'Copper Wire', bucket: 'conductor' },
        { id: 'h3', label: 'Iron Nail', bucket: 'conductor' },
        { id: 'h4', label: 'Wooden Spoon', bucket: 'insulator' },
        { id: 'h5', label: 'Plastic Pot Handle', bucket: 'insulator' },
        { id: 'h6', label: 'Woollen Cloth', bucket: 'insulator' }
      ],
      hint: 'Metals conduct heat quickly; wood, plastic, and cloth block heat!'
    },
    knowledgeCheck: {
      question: 'Why are wooden spoons often used to stir hot ugali?',
      options: ['Wood is a poor conductor (insulator) of heat so it stays cool to hold', 'Wood melts faster than iron', 'Wood heats up faster than copper', 'Wood conducts electricity'],
      correctAnswer: 'Wood is a poor conductor (insulator) of heat so it stays cool to hold',
      hint: 'Think about why your hand does not burn when holding a wooden mwiko.',
      explanation: 'Wood is a heat insulator, preventing heat from travelling quickly from the hot pot to your hand.'
    }
  }
];

/**
 * Generates an intelligent, curriculum-grounded interactive activity for any Grade 1–5
 * sub-strand that isn't explicitly overridden in CURATED_INTERACTIVE_LESSONS, guaranteeing
 * variety across subjects and grades (never dull repetitive text-only screens!).
 */
function buildDynamicChildActivity(grade, area, strand, subName, outcome, index) {
  const gNum = Number(String(grade || '').replace(/\D+/g, '')) || 1;
  const subLower = `${area.id} ${area.name} ${subName}`.toLowerCase();
  const companion = COMPANIONS[grade] || COMPANIONS['Grade 1'];

  // Maths -> rotate between visual-counter, number-sequence, fraction-lab, picture-match
  if (subLower.includes('math')) {
    if (subLower.includes('fraction') || subLower.includes('decimal') || subLower.includes('area')) {
      const parts = gNum <= 3 ? 4 : 6;
      const target = gNum <= 3 ? 2 : 4;
      return {
        type: 'fraction-lab',
        title: `${companion.name}'s Visual Fraction Explorer`,
        instruction: `Tap the equal tiles to shade exactly ${target}/${parts} of the whole model!`,
        totalParts: parts,
        targetShaded: target,
        fractionLabel: `${target}/${parts}`,
        hint: `Count carefully and shade ${target} out of the ${parts} equal parts.`
      };
    }
    if (subLower.includes('pattern') || subLower.includes('factor') || subLower.includes('lcm') || subLower.includes('place') || subLower.includes('multi')) {
      const step = gNum === 1 ? 1 : (gNum === 2 ? 2 : (gNum === 3 ? 5 : (gNum === 4 ? 10 : 12)));
      const start = gNum <= 2 ? step * 2 : step * 3;
      return {
        type: 'number-sequence',
        title: `${companion.name}'s Number Trail (+${step})`,
        instruction: `Discover the rule (+${step}) and fill in the two missing numbers!`,
        sequence: [String(start), String(start + step), null, String(start + 3 * step), null, String(start + 5 * step)],
        answers: [String(start + 2 * step), String(start + 4 * step)],
        choices: [String(start + 2 * step), String(start + 4 * step), String(start + 2 * step + 1), String(start + 4 * step - 1)],
        hint: `Add ${step} to the previous stone each time!`
      };
    }
    const target = Math.min(9, 3 + gNum + (index % 3));
    return {
      type: 'visual-counter',
      title: `${companion.name}'s Counting Challenge`,
      instruction: `Tap to collect exactly ${target} items into ${companion.name}'s basket to practise ${subName}!`,
      itemEmoji: gNum <= 2 ? 'apple' : 'star',
      itemLabel: gNum <= 2 ? 'apple' : 'star',
      totalAvailable: Math.max(target + 3, 9),
      targetCount: target,
      hint: `Count out loud from 1 up to ${target}, then press Check!`
    };
  }

  // English / Kiswahili -> word-builder or story-quest or picture-match
  if (subLower.includes('english') || subLower.includes('kiswahili')) {
    const isKis = subLower.includes('kiswahili');
    if (index % 2 === 0) {
      if (isKis) {
        const word = gNum === 1 ? 'SHULE' : (gNum === 2 ? 'KITABU' : (gNum === 3 ? 'METHALI' : (gNum === 4 ? 'MAEMBE' : 'INSHA')));
        const tiles = word.split('').reverse();
        return {
          type: 'word-builder',
          title: `Unda Neno la Kiswahili: ${subName}`,
          instruction: `Bonyeza herufi kwa mpangilio sahihi kuunda neno "${word}"!`,
          targetWord: word,
          clue: `Neno muhimu katika somo la ${subName} (${grade}).`,
          tiles,
          hint: `Anza na herufi "${word[0]}" na umalizie na "${word[word.length - 1]}".`
        };
      }
      const wordBank = {
        1: { w: 'BOOK', c: 'Something we read stories from at school.' },
        2: { w: 'PLANT', c: 'A green living thing growing in soil.' },
        3: { w: 'RIVER', c: 'Flowing fresh water found in Kenya.' },
        4: { w: 'SOLAR', c: 'Clean energy from the sun.' },
        5: { w: 'STORY', c: 'A narrative with beginning, middle, and ending.' }
      };
      const chosen = wordBank[gNum] || wordBank[3];
      const tiles = chosen.w.split('').sort();
      return {
        type: 'word-builder',
        title: `${companion.name}'s Word Builder`,
        instruction: `Tap the letter tiles in order to spell this ${grade} vocabulary word!`,
        targetWord: chosen.w,
        clue: chosen.c,
        tiles,
        hint: `The word starts with "${chosen.w[0]}" and has ${chosen.w.length} letters.`
      };
    }
    return {
      type: 'story-quest',
      title: isKis ? `Hadithi Fupi ya ${grade}` : `${companion.name}'s Story Corner`,
      storyTitle: subName,
      storyParagraphs: isKis
        ? [
            `Wanafunzi wa ${grade} walisoma kwa bidii kuhusu ${subName}.`,
            `Mwalimu aliwaongoza kutimiza lengo hili: ${outcome}`,
            `Kila mwanafunzi alifurahi alipofaulu kutumia ujuzi huu nyumbani na shuleni.`
          ]
        : [
            `Today in ${grade}, ${companion.name} explored "${subName}" with classmates.`,
            `Their main goal was clear: ${outcome}`,
            `By practising step by step and checking their answers carefully, everyone mastered the skill!`
          ],
      question: isKis
        ? `Lengo kuu la somo la "${subName}" lilikuwa lipi?`
        : `What was ${companion.name}'s main learning goal in "${subName}"?`,
      options: [
        outcome,
        isKis ? 'Kukimbia bila kusoma maelezo' : 'Guessing answers without reading carefully',
        isKis ? 'Kusahau mada ya somo' : 'Skipping practice completely'
      ],
      correctAnswer: outcome,
      hint: isKis ? 'Soma sentensi ya pili katika hadithi!' : 'Re-read the second sentence of the story!'
    };
  }

  // Science / Environmental / Agriculture / Social / Creative / Religious -> drag-drop-sort or picture-match or order-steps
  if (subLower.includes('env') || subLower.includes('sci') || subLower.includes('agri')) {
    return {
      type: 'drag-drop-sort',
      title: `${companion.name}'s Discovery Sorter`,
      instruction: `Sort these items into Living Things and Non-Living Things while exploring ${subName}!`,
      buckets: [
        { id: 'living', label: 'Living Things' },
        { id: 'nonliving', label: 'Non-Living Things' }
      ],
      items: [
        { id: 'l1', label: 'Mango Tree', bucket: 'living' },
        { id: 'l2', label: 'Dairy Cow', bucket: 'living' },
        { id: 'l3', label: 'Stone', bucket: 'nonliving' },
        { id: 'l4', label: 'Plastic Cup', bucket: 'nonliving' }
      ],
      hint: 'Living things grow, breathe, and need food or water!'
    };
  }

  if (subLower.includes('social') || subLower.includes('creative') || subLower.includes('relig')) {
    return {
      type: 'picture-match',
      title: `${companion.name}'s Match & Discover`,
      instruction: `Match each key idea in ${subName} to its meaning!`,
      pairs: [
        { left: 'Kenya Flag — Green', right: 'Rich agricultural land & nature' },
        { left: 'Kenya Flag — White', right: 'Peace and unity among people' },
        { left: 'Kindness & Honesty', right: 'Builds trust at home and school' }
      ],
      hint: 'Think about the colours of Kenya and positive values we practise every day!'
    };
  }

  return {
    type: 'order-steps',
    title: `${companion.name}'s Learning Steps`,
    instruction: `Put these 3 learning habits in the best order for mastering ${subName}!`,
    correctOrder: ['Read the learning goal carefully', 'Try the interactive practice step by step', 'Check your answer and celebrate progress'],
    hint: 'Always read the goal first, practise next, and check at the end!'
  };
}

/**
 * Builds a complete, joyful, KICD-aligned interactive lesson for Grades 1–5.
 */
function buildYoungLearnerLesson(grade, area, strand, subStrand, index = 0) {
  const normGrade = String(grade || 'Grade 1').trim();
  const gNum = Number(normGrade.replace(/\D+/g, '')) || 1;
  const subName = typeof subStrand === 'string' ? subStrand : (subStrand?.name || subStrand?.title || `Activity ${index + 1}`);
  const outcome = (typeof subStrand === 'object' && (subStrand?.outcome || subStrand?.learningOutcome))
    ? String(subStrand.outcome || subStrand.learningOutcome).trim()
    : `Explore and practise ${subName} in ${normGrade} ${area.name}.`;
  const strandTitle = strand?.title || strand?.name || 'Learning Adventure';
  const companion = COMPANIONS[normGrade] || COMPANIONS['Grade 1'];

  const exactKey = `${normGrade}|${subName.trim().toLowerCase()}`;
  const hay = `${subName} ${strandTitle}`.toLowerCase();
  const curated = EXACT_BESPOKE_MAP.get(exactKey) || CURATED_INTERACTIVE_LESSONS.find(item =>
    item.grade === normGrade && item.match.some(m => hay.includes(m))
  ) || null;

  const lessonId = `${normGrade}-${area.id}-${strand?.id || 's'}-${subName}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 72);
  const interactiveActivity = curated
    ? curated.interactiveActivity
    : buildDynamicChildActivity(normGrade, area, strand, subName, outcome, index);

  const ageEncouragement = gNum <= 2
    ? `Great job, Explorer! ${companion.name} is proud of you!`
    : `Awesome work! You completed ${companion.name}'s ${subName} challenge!`;

  return {
    lessonId,
    title: subName,
    grade: normGrade,
    gradeNumber: gNum,
    isYoungLearner: true,
    experienceMode: gNum <= 2 ? 'explorer' : 'adventurer',
    educationStage: gNum <= 3 ? 'lower-primary' : 'upper-primary',
    subjectId: area.id,
    subjectName: area.name,
    strandTitle,
    curriculumReference: area.spec || `KICD Rationalised CBC — ${normGrade}`,
    estimatedMinutes: gNum <= 2 ? 6 : 10,
    adventureMeta: {
      companionName: companion.name,
      companionRole: companion.role,
      worldTitle: `${companion.worldPrefix}: ${area.name}`,
      accentColor: companion.accent,
      badgeBg: companion.badgeBg,
      starsPossible: 3,
      celebrationMessage: ageEncouragement,
      isCurated: Boolean(curated),
      curated: Boolean(curated)
    },
    storyIntro: curated?.storyIntro || `${companion.name} invites you on a fun ${normGrade} ${area.name} adventure! Let's discover "${subName}" together.`,
    learningObjectives: [
      outcome,
      gNum <= 2
        ? `Play the interactive "${subName}" activity and earn 3 Stars!`
        : `Complete the hands-on "${subName}" challenge and explain the key idea.`
    ],
    keyConcepts: curated?.keyConcepts || [
      `Main Idea: ${subName} (${strandTitle}).`,
      `What You Will Master: ${outcome}`
    ],
    explanation: curated?.explanation || `In ${normGrade} ${area.name}, "${subName}" helps you build a real skill: ${outcome} Let's explore an easy example first, then jump into ${companion.name}'s interactive activity!`,
    workedExample: curated?.workedExample || {
      scenario: `${companion.name}'s Quick Example — ${subName}`,
      steps: [
        `Look closely at the key idea: ${subName}.`,
        `Remember your goal: ${outcome}`,
        `Now test it yourself in the interactive activity next!`
      ],
      solution: outcome
    },
    interactiveActivity,
    practiceActivity: {
      prompt: interactiveActivity.instruction,
      guidance: interactiveActivity.hint || `Take your time and check each step carefully!`
    },
    knowledgeCheck: curated?.knowledgeCheck || {
      question: `What is the main thing we learn in "${subName}"?`,
      options: [
        outcome,
        'Skipping every activity without trying',
        'Guessing random answers quickly',
        'Closing the book before reading'
      ],
      correctAnswer: outcome,
      hint: `Look back at ${companion.name}'s key idea above!`,
      explanation: `Spot on! In ${normGrade} ${area.name}, "${subName}" teaches you to: ${outcome}`
    },
    summaryRecap: `${ageEncouragement} You practised: ${outcome}`,
    isCuratedDeepLesson: Boolean(curated)
  };
}

// Verified KICD Flashcard Decks for Grades 1–5 (120 Cards: 24 per grade across EVERY KICD Learning Area)
const GRADE_1_TO_5_FLASHCARDS = {
  'Grade 1': [
    // Mathematical Activities (4)
    { id: 'fc-g1-01', grade: 'Grade 1', subject: 'Mathematical Activities', topic: 'Counting Objects 1–10', visualKind: 'apple', visualCount: 5, front: 'Count the apples!', back: '5 Apples!', example: 'Point and count: 1, 2, 3, 4, 5', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-02', grade: 'Grade 1', subject: 'Mathematical Activities', topic: 'Shapes Around Us', visualKind: 'triangle', front: 'What shape has 3 straight sides?', back: 'Triangle!', example: 'A Kenyan samosa is shaped like a triangle.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-03', grade: 'Grade 1', subject: 'Mathematical Activities', topic: 'Simple Addition', visualKind: 'mango', visualCount: 7, front: '4 mangoes + 3 mangoes = ?', back: '7 Mangoes!', example: 'Start at 4 and count on 3: 5, 6, 7.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-04', grade: 'Grade 1', subject: 'Mathematical Activities', topic: 'Numbers 11–20', visualKind: 'star', visualCount: 8, front: 'Which number comes right after 14?', back: '15 (Fifteen)', example: '13, 14, 15, 16...', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // English Language Activities (4)
    { id: 'fc-g1-05', grade: 'Grade 1', subject: 'English Language Activities', topic: 'Letter Sounds', visualKind: 'banana', front: 'Which letter starts "Banana"?', back: 'B — B is for Banana!', example: 'B b • Banana, Ball, Book', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-06', grade: 'Grade 1', subject: 'English Language Activities', topic: 'Opposites', visualKind: 'sun', front: 'What is the opposite of "HOT"?', back: 'Cold!', example: 'Hot tea vs cold drinking water.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-07', grade: 'Grade 1', subject: 'English Language Activities', topic: 'Naming Words & Plurals', visualKind: 'book', front: 'One book, two ____?', back: 'Books! (Add -s for more than one)', example: '1 cup → 2 cups; 1 book → 2 books', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-08', grade: 'Grade 1', subject: 'English Language Activities', topic: 'Using A and An', visualKind: 'apple', front: 'Do we say "a apple" or "an apple"?', back: 'an apple!', example: 'Use "an" before vowel sounds: a, e, i, o, u.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Kiswahili Language Activities (4)
    { id: 'fc-g1-09', grade: 'Grade 1', subject: 'Kiswahili Language Activities', topic: 'Maamkizi', visualKind: 'sun', front: '"Hujambo!" — Tunajibu nini?', back: 'Sijambo!', example: 'Hujambo rafiki? → Sijambo!', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-10', grade: 'Grade 1', subject: 'Kiswahili Language Activities', topic: 'Nambari 1–10', visualKind: 'star', visualCount: 5, front: 'Nambari 5 huitwaje kwa Kiswahili?', back: 'Tano!', example: 'Moja, mbili, tatu, nne, tano (5).', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-11', grade: 'Grade 1', subject: 'Kiswahili Language Activities', topic: 'Wanyama wa Nyumbani', visualKind: 'bird', front: 'Kuku anatupa nini nyumbani?', back: 'Mayai! (Eggs)', example: 'Kuku ni mnyama wa nyumbani.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-12', grade: 'Grade 1', subject: 'Kiswahili Language Activities', topic: 'Silabi Rahisi', visualKind: 'book', front: 'Silabi "ma" + "ma" huunda neno gani?', back: 'Mama!', example: 'ba + ba = Baba; ma + ma = Mama', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Environmental Activities (4)
    { id: 'fc-g1-13', grade: 'Grade 1', subject: 'Environmental Activities', topic: 'Wild Animals in Kenya', visualKind: 'lion', front: 'Name this wild animal!', back: 'Lion (Simba)', example: 'Lions live in Kenyan national parks.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-14', grade: 'Grade 1', subject: 'Environmental Activities', topic: 'Personal Hygiene', visualKind: 'water', front: 'When should we wash our hands with soap and clean water?', back: 'Before eating and after using the toilet!', example: 'Clean hands keep germs away.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-15', grade: 'Grade 1', subject: 'Environmental Activities', topic: 'Weather Around Us', visualKind: 'rain', front: 'What do we carry outside on a rainy day?', back: 'An umbrella or raincoat!', example: 'Rain helps our crops and plants grow.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-16', grade: 'Grade 1', subject: 'Environmental Activities', topic: 'Parts of a Plant', visualKind: 'leaf', front: 'Which part of a plant grows under the soil to drink water?', back: 'The Roots!', example: 'Roots hold the plant and drink water from soil.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Creative Activities (4)
    { id: 'fc-g1-17', grade: 'Grade 1', subject: 'Creative Activities', topic: 'Primary Colours', visualKind: 'flower', front: 'Name the 3 Primary Colours!', back: 'Red, Blue, and Yellow!', example: 'Primary colours mix to make new colours.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-18', grade: 'Grade 1', subject: 'Creative Activities', topic: 'Rhythm & Action Songs', visualKind: 'star', front: 'How can our hands keep a steady beat in a class song?', back: 'By clapping gently in time with the music!', example: 'Clap-clap, tap-tap along with the melody.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-19', grade: 'Grade 1', subject: 'Creative Activities', topic: 'Safe Drawing & Collage', visualKind: 'circle', front: 'Which shape looks like a round bicycle wheel when drawing?', back: 'A Circle!', example: 'Wheels, coins, and the bright sun look circular.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-20', grade: 'Grade 1', subject: 'Creative Activities', topic: 'Pattern Making', visualKind: 'square', front: 'Circle, Square, Circle, Square — what comes next?', back: 'Circle!', example: 'Patterns repeat in a neat predictable order.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Religious Education (4)
    { id: 'fc-g1-21', grade: 'Grade 1', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Gratitude & Politeness', visualKind: 'house', front: 'What polite words do we say when someone helps us?', back: 'Thank you! (Asante!)', example: 'Saying thank you shows love and respect.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-22', grade: 'Grade 1', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Caring for Creation', visualKind: 'leaf', front: 'How can a Grade 1 child care for plants and pets?', back: 'Watering plants and giving pets clean water and gentle care.', example: 'Being kind to living things protects creation.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-23', grade: 'Grade 1', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Respecting Parents & Elders', visualKind: 'house', front: 'How do we show respect to our parents and teachers?', back: 'Greeting them politely and listening carefully!', example: 'Polite greetings bring joy at home and school.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g1-24', grade: 'Grade 1', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Sharing with Friends', visualKind: 'apple', visualCount: 2, front: 'What should you do when a classmate forgets their pencil?', back: 'Share kindly if you have an extra pencil!', example: 'Sharing builds happy friendships.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 }
  ],
  'Grade 2': [
    // Mathematical Activities (4)
    { id: 'fc-g2-01', grade: 'Grade 2', subject: 'Mathematical Activities', topic: 'Place Value (Tens & Ones)', visualKind: 'num-47', front: 'How many Tens and Ones are in 47?', hint: 'Split 47 into 40 and 7.', back: '4 Tens and 7 Ones', example: '40 + 7 = 47', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-02', grade: 'Grade 2', subject: 'Mathematical Activities', topic: 'Kenyan Coins', visualKind: 'coin', visualCount: 4, front: 'Count 4 coins of 5 shillings. How much money?', hint: 'Skip-count by 5s: 5, 10, 15...', back: '20 Shillings (KES 20)', example: '5 + 5 + 5 + 5 = KES 20', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-03', grade: 'Grade 2', subject: 'Mathematical Activities', topic: 'Skip Counting by 5s & 10s', visualKind: 'star', visualCount: 5, front: 'Continue the skip-counting pattern: 10, 20, 30, ___?', hint: 'Add 10 each jump.', back: '40!', example: '10, 20, 30, 40, 50...', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-04', grade: 'Grade 2', subject: 'Mathematical Activities', topic: 'Telling Time (O\'clock & Half Past)', visualKind: 'circle', front: 'When the minute hand points straight up to 12 and the hour hand points to 8, what time is it?', back: '8 o\'clock (8:00)!', example: 'Minute hand at 12 = o\'clock; at 6 = half past.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // English Language Activities (4)
    { id: 'fc-g2-05', grade: 'Grade 2', subject: 'English Language Activities', topic: 'Past Tense Words', visualKind: 'book', front: 'Yesterday, Wanjiku ___ (walk) to school.', hint: 'Add -ed for something that happened yesterday.', back: 'walked', example: 'walk → walked; play → played', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-06', grade: 'Grade 2', subject: 'English Language Activities', topic: 'Picture & Word Match', visualKind: 'giraffe', front: 'Which tall Kenyan animal eats leaves from high trees?', hint: 'Starts with G (Twiga in Kiswahili).', back: 'Giraffe (Twiga)', example: 'Giraffes use long necks to reach acacia leaves.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-07', grade: 'Grade 2', subject: 'English Language Activities', topic: 'Sentence Punctuation', visualKind: 'book', front: 'Which mark goes at the end of: "Where is my ruler__"', hint: 'It is asking something!', back: 'Question mark (?)', example: 'Statements end with (.); questions end with (?).', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-08', grade: 'Grade 2', subject: 'English Language Activities', topic: 'Joining Words (and / but)', visualKind: 'apple', front: 'Choose "and" or "but": "Kobe likes mangoes ___ bananas."', back: 'and', example: 'Use "and" to add similar ideas; "but" to contrast.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Kiswahili Language Activities (4)
    { id: 'fc-g2-09', grade: 'Grade 2', subject: 'Kiswahili Language Activities', topic: 'Maamkizi ya Heshima', visualKind: 'house', front: 'Ukisalimia mzee "Shikamoo!", hujibu nini?', hint: 'Jibu la heshima kwa watoto.', back: 'Marahaba!', example: 'Shikamoo babu! → Marahaba!', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-10', grade: 'Grade 2', subject: 'Kiswahili Language Activities', topic: 'Siku za Wiki', visualKind: 'sun', front: 'Siku ya kwanza ya shule baada ya Jumapili ni ipi?', back: 'Jumatatu! (Monday)', example: 'Jumapili, Jumatatu, Jumanne, Jumatano...', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-11', grade: 'Grade 2', subject: 'Kiswahili Language Activities', topic: 'Umoja na Wingi', visualKind: 'book', front: 'Wingi wa neno "kitabu" ni upi?', hint: 'Ki- hubadilika kuwa vi-.', back: 'Vitabu!', example: 'Kitabu kimoja → Vitabu viwili.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-12', grade: 'Grade 2', subject: 'Kiswahili Language Activities', topic: 'Vitenzi vya Kila Siku', visualKind: 'house', front: 'Kamilisha: "Mama ___ (pika) chai sasa hivi."', back: 'anapika', example: 'Kiambishi "-na-" huonyesha wakati uliopo.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Environmental Activities (4)
    { id: 'fc-g2-13', grade: 'Grade 2', subject: 'Environmental Activities', topic: 'Soil & Plants', visualKind: 'leaf', front: 'Which soil is sticky and best for making clay pots?', hint: 'Not sandy soil and not loam soil.', back: 'Clay soil!', example: 'Clay → pots; Loam → growing crops; Sand → building', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-14', grade: 'Grade 2', subject: 'Environmental Activities', topic: 'Safe Drinking Water', visualKind: 'water', front: 'Why should we boil river or well water before drinking it?', back: 'Boiling kills tiny germs that can make us sick!', example: 'Store boiled water in a clean, covered jug.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-15', grade: 'Grade 2', subject: 'Environmental Activities', topic: 'Road Safety', visualKind: 'circle', front: 'Which traffic light colour tells everyone to STOP safely?', back: 'Red!', example: 'Red = Stop, Amber = Get ready, Green = Go safely.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-16', grade: 'Grade 2', subject: 'Environmental Activities', topic: 'Caring for Plants', visualKind: 'flower', front: 'What 3 things do healthy bean seedlings need to grow?', back: 'Sunlight, clean water, and fertile soil!', example: 'Loam soil holds just the right amount of water.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Creative Activities (4)
    { id: 'fc-g2-17', grade: 'Grade 2', subject: 'Creative Activities', topic: 'Kenyan National Flag', visualKind: 'star', front: 'What are the 4 colours on the Kenyan National Flag?', hint: 'Count them: 4 bold colours.', back: 'Black, Red, Green, and White', example: 'White stripes stand for peace and unity.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-18', grade: 'Grade 2', subject: 'Creative Activities', topic: 'Mixing Colours', visualKind: 'flower', front: 'What colour do you get when you mix Red and Yellow paint?', back: 'Orange!', example: 'Red + Yellow = Orange; Blue + Yellow = Green.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-19', grade: 'Grade 2', subject: 'Creative Activities', topic: 'Paper Folding Craft', visualKind: 'square', front: 'When you fold a square piece of paper diagonally corner-to-corner, what shape appears?', back: 'A Triangle!', example: 'Folding neatly along corners builds crisp paper crafts.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-20', grade: 'Grade 2', subject: 'Creative Activities', topic: 'Cooperative Singing Games', visualKind: 'bird', front: 'What makes a group singing game fun and fair for all pupils?', back: 'Taking turns, listening carefully, and including every classmate!', example: 'Teamwork makes rhythm games joyful.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Religious Education (4)
    { id: 'fc-g2-21', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Honesty', visualKind: 'bird', front: 'Why is telling the truth important?', hint: 'Think about how friends and parents feel.', back: 'Honesty builds trust with family, teachers, and friends.', example: 'Always speak truthfully even when you make a mistake.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-22', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Helping at Home', visualKind: 'house', front: 'Name two small chores a Grade 2 learner can do to help family members.', back: 'Tidying books/toys and helping wipe the table after meals.', example: 'Helping cheerfully shows gratitude and love.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-23', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Being a Good Neighbour', visualKind: 'star', front: 'How can you be kind to a new pupil who just joined your class?', back: 'Welcome them warmly, invite them to play, and show them around!', example: 'Kindness helps everyone feel safe and valued.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g2-24', grade: 'Grade 2', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Caring for Shared Property', visualKind: 'book', front: 'Why should we take good care of classroom desks and library books?', back: 'So other learners can also use and enjoy them cleanly!', example: 'Responsibility protects shared school resources.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 }
  ],
  'Grade 3': [
    // Mathematical Activities (4)
    { id: 'fc-g3-01', grade: 'Grade 3', subject: 'Mathematical Activities', topic: 'Multiplication Groups', visualKind: 'mango', visualCount: 6, front: 'What does 6 × 4 mean, and what is the answer?', hint: 'Think of 6 equal groups of 4.', back: '6 equal groups of 4 = 24', example: '4 + 4 + 4 + 4 + 4 + 4 = 24', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-02', grade: 'Grade 3', subject: 'Mathematical Activities', topic: 'Understanding Fractions', visualKind: 'circle', front: 'If a chapati is cut into 4 equal pieces and you eat 1 piece, what fraction did you eat?', hint: '1 out of 4 equal parts.', back: 'One quarter (1/4)', example: '1/4 + 1/4 + 1/4 + 1/4 = 1 whole chapati.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-03', grade: 'Grade 3', subject: 'Mathematical Activities', topic: 'Place Value to 1,000', visualKind: 'num-47', front: 'What is the value of the digit 3 in the number 385?', hint: 'Check whether 3 is in Hundreds, Tens, or Ones.', back: '3 Hundreds = 300', example: '385 = 300 + 80 + 5', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-04', grade: 'Grade 3', subject: 'Mathematical Activities', topic: 'Division & Equal Sharing', visualKind: 'coin', visualCount: 4, front: 'Share 32 oranges equally among 4 baskets. How many oranges go in each basket?', back: '8 oranges (32 ÷ 4 = 8)', example: 'Check by multiplying: 8 × 4 = 32.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // English Language Activities (4)
    { id: 'fc-g3-05', grade: 'Grade 3', subject: 'English Language Activities', topic: 'Comparing Adjectives', visualKind: 'giraffe', front: 'Complete the comparison: tall, taller, ___ (for 3 mountains).', hint: 'Add -est when comparing 3 or more things.', back: 'tallest', example: 'Mount Kenya is one of the tallest mountains in Africa.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-06', grade: 'Grade 3', subject: 'English Language Activities', topic: 'Personal Pronouns', visualKind: 'book', front: 'Replace the underlined noun with a pronoun: "Otieno rides his bicycle carefully."', back: 'He ("He rides his bicycle carefully.")', example: 'Pronouns (he, she, it, they) avoid repeating nouns.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-07', grade: 'Grade 3', subject: 'English Language Activities', topic: 'Conjunctions (because / so)', visualKind: 'rain', front: 'Fill in "because" or "so": "We carried umbrellas ___ dark rain clouds appeared."', back: 'because', example: '"Because" introduces the reason something happened.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-08', grade: 'Grade 3', subject: 'English Language Activities', topic: 'Reading Clues', visualKind: 'book', front: 'What should you do when you meet an unfamiliar word in a story?', back: 'Read the surrounding sentences for context clues!', example: 'Surrounding details often reveal the word\'s meaning.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Kiswahili Language Activities (4)
    { id: 'fc-g3-09', grade: 'Grade 3', subject: 'Kiswahili Language Activities', topic: 'Methali Nyepesi', visualKind: 'sun', front: 'Kamilisha methali: "Haraka haraka ___."', hint: 'Inafundisha kufanya kazi kwa makini.', back: 'haina baraka', example: 'Fanya kazi yako kwa uangalifu bila pupa.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-10', grade: 'Grade 3', subject: 'Kiswahili Language Activities', topic: 'Vinyume (Opposites)', visualKind: 'house', front: 'Kinyume cha neno "kufungua" (open) ni kipi?', back: 'Kufunga! (close)', example: 'Mrefu ↔ Mfupi; Kubwa ↔ Ndogo; Kufungua ↔ Kufunga.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-11', grade: 'Grade 3', subject: 'Kiswahili Language Activities', topic: 'Methali za Ushirikiano', visualKind: 'star', front: 'Kamilisha methali: "Umoja ni nguvu, utengano ni ___."', back: 'udhaifu!', example: 'Tukishirikiana darasani tunafanikiwa pamoja.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-12', grade: 'Grade 3', subject: 'Kiswahili Language Activities', topic: 'Sentensi Sahihi', visualKind: 'book', front: 'Ni kiambishi gani huonyesha wakati uliopita (jana)?', back: '-li- (mfano: Juma alisoma kitabu jana).', example: 'Alisoma (jana) → Anasoma (leo) → Atasoma (kesho).', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Environmental Activities (4)
    { id: 'fc-g3-13', grade: 'Grade 3', subject: 'Environmental Activities', topic: 'States of Matter', visualKind: 'water', front: 'Name the three states of matter with one everyday example each.', hint: 'Desk, drinking water, and the air we breathe.', back: 'Solid (desk), Liquid (water), Gas (air)', example: 'Solids keep shape; liquids pour; gases spread out.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-14', grade: 'Grade 3', subject: 'Environmental Activities', topic: 'Saving Clean Water', visualKind: 'rain', front: 'Give two ways we can keep drinking water safe and conserve it at home.', hint: 'Think about boiling and closing taps.', back: 'Boil/filter drinking water, cover storage containers, and close taps tightly after use.', example: 'Collecting rainwater also helps water school gardens.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-15', grade: 'Grade 3', subject: 'Environmental Activities', topic: 'Safe Road Crossing', visualKind: 'circle', front: 'What are the 3 safety steps before crossing a busy road at a zebra crossing?', back: 'Stop at the kerb, Look right, left, and right again, Listen, then cross when clear!', example: 'Never run suddenly across a road.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-16', grade: 'Grade 3', subject: 'Environmental Activities', topic: 'Soil & Weather Care', visualKind: 'leaf', front: 'How does planting trees and grass help soil during heavy Kenyan rains?', back: 'Plant roots hold soil firmly in place and stop rain from washing topsoil away!', example: 'Trees also give shade and clean air.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Creative Activities (4)
    { id: 'fc-g3-17', grade: 'Grade 3', subject: 'Creative Activities', topic: 'Secondary Colours', visualKind: 'flower', front: 'Which secondary colour do you make by mixing Blue and Yellow?', hint: 'Think of grass and leaves!', back: 'Green!', example: 'Blue + Yellow = Green; Red + Blue = Purple.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-18', grade: 'Grade 3', subject: 'Creative Activities', topic: 'Weaving Patterns', visualKind: 'square', front: 'In plain basket or paper mat weaving, what is the alternating movement?', back: 'Over one strip, under the next strip, repeating neatly!', example: 'Kenyan kiondo baskets use strong woven fibres.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-19', grade: 'Grade 3', subject: 'Creative Activities', topic: 'Kenyan Folk Songs', visualKind: 'star', front: 'Why do Kenyan communities sing traditional folk songs during celebrations and harvests?', back: 'To share joy, celebrate culture, teach values, and bring people together!', example: 'Folk songs often combine clapping, drums, and call-and-response.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-20', grade: 'Grade 3', subject: 'Creative Activities', topic: 'Recycled Art', visualKind: 'leaf', front: 'Name two safe recyclable items you can reuse to build a toy shaker or collage.', back: 'Clean plastic bottles with dry seeds/pebbles, and cardboard strips!', example: 'Reusing materials keeps the school compound clean.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Religious Education (4)
    { id: 'fc-g3-21', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Forgiveness & Peace', visualKind: 'star', front: 'Why should we forgive a friend who apologises sincerely?', back: 'Forgiveness restores peace, ends quarrels, and strengthens friendships.', example: 'Saying "I am sorry" and forgiving brings harmony.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-22', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Community Care', visualKind: 'house', front: 'Give one practical way Grade 3 learners can care for elderly or sick neighbours.', back: 'Greeting them respectfully, fetching clean water, or helping carry light shopping.', example: 'Serving neighbours builds a compassionate community.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-23', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Honesty in Schoolwork', visualKind: 'book', front: 'Why is doing your own homework honestly better than copying a classmate\'s work?', back: 'Doing your own work helps your brain truly learn and shows your teacher how to help you!', example: 'Honest effort builds real confidence.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g3-24', grade: 'Grade 3', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Gratitude & Prayer', visualKind: 'sun', front: 'What does being thankful each day teach us about our families and resources?', back: 'It reminds us to appreciate food, education, peace, and the people who support us.', example: 'Thankful hearts avoid wastefulness.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 }
  ],
  'Grade 4': [
    // Mathematics (3)
    { id: 'fc-g4-01', grade: 'Grade 4', subject: 'Mathematics', topic: 'Perimeter of Shapes', front: 'How do you find the perimeter of a rectangle with length 8 cm and width 5 cm?', hint: 'Add all four outer sides together.', back: '26 cm — Add all 4 sides: 8 + 5 + 8 + 5 = 26 cm (or 2 × (8 + 5)).', example: 'Perimeter = total distance around a shape.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-02', grade: 'Grade 4', subject: 'Mathematics', topic: 'Equivalent Fractions', front: 'Find two fractions equivalent to 1/2 and explain how you made them.', hint: 'Multiply numerator and denominator by the same whole number.', back: '2/4, 3/6, 4/8, or 5/10 — multiplying top & bottom by the same number keeps the value equal.', example: '1/2 = (1×3)/(2×3) = 3/6.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-03', grade: 'Grade 4', subject: 'Mathematics', topic: 'Rounding & Place Value to 10,000', front: 'Round 4,682 to the nearest hundred and explain why.', hint: 'Look at the tens digit (8).', back: '4,700 — The tens digit is 8 (5 or more), so round the hundreds digit up from 6 to 7.', example: '4,682 is closer to 4,700 than to 4,600.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // English (3)
    { id: 'fc-g4-04', grade: 'Grade 4', subject: 'English', topic: 'Adverbs & Collective Nouns', front: 'Change "careful" into an adverb and give the collective noun for cattle.', hint: 'Many adverbs of manner end in -ly.', back: 'Adverb: "carefully". Collective noun: "a herd of cattle".', example: 'Mutua crossed the road carefully.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-05', grade: 'Grade 4', subject: 'English', topic: 'Direct Speech & Quotation Marks', front: 'Where do quotation marks belong in: Amina said, I love planting trees.', back: 'Amina said, "I love planting trees."', example: 'Quotation marks enclose the exact spoken words.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-06', grade: 'Grade 4', subject: 'English', topic: 'Paragraph Structure', front: 'What is the role of the Topic Sentence in a Grade 4 paragraph?', back: 'It introduces the main idea of the paragraph so every supporting sentence stays focused.', example: 'Follow with 2–3 supporting details and a concluding sentence.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Kiswahili (3)
    { id: 'fc-g4-07', grade: 'Grade 4', subject: 'Kiswahili', topic: 'Ngeli ya LI-YA', front: 'Wingi wa neno "embe" (tunda) ni upi katika ngeli ya LI-YA?', back: '"Maembe" (ngeli ya LI-YA). "Miembe" ni wingi wa miti ya miembe.', example: 'Embe moja tamu → Maembe matatu matamu.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-08', grade: 'Grade 4', subject: 'Kiswahili', topic: 'Ngeli ya A-WA', front: 'Badilisha kwenda wingi: "Mwanafunzi mwerevu anasoma."', back: '"Wanafunzi werevu wanasoma." (Ngeli ya A-WA kwa viumbe hai).', example: 'Mtoto mdogo → Watoto wadogo.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-09', grade: 'Grade 4', subject: 'Kiswahili', topic: 'Methali za Bidii', front: 'Eleza maana ya methali: "Mtaka cha mvunguni sharti ainame."', back: 'Ili kupata mafanikio mema maishani, lazima ufanye bidii na uvumilivu.', example: 'Mwanafunzi anayesoma kwa bidii hufaulu masomoni.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Science and Technology (3)
    { id: 'fc-g4-10', grade: 'Grade 4', subject: 'Science and Technology', topic: 'Human Digestive System', front: 'List the 4 main digestive organs food passes through in order.', hint: 'Starts in the mouth and moves downwards.', back: 'Mouth → Oesophagus (gullet) → Stomach → Small intestine.', example: 'Digested nutrients enter the bloodstream in the small intestine.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-11', grade: 'Grade 4', subject: 'Science and Technology', topic: 'Transparent, Translucent & Opaque', front: 'Differentiate transparent, translucent, and opaque materials with one example each.', back: 'Transparent lets all light through (clear glass); Translucent lets some light through (frosted glass/oiled paper); Opaque blocks all light (wood/stone).', example: 'Opaque objects form crisp shadows when placed in sunlight.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-12', grade: 'Grade 4', subject: 'Science and Technology', topic: 'Digital Citizenship & Coding', front: 'What is a sequence of clear step-by-step instructions given to a computer called?', back: 'An Algorithm (or Program)!', example: 'Clear ordered steps prevent errors in visual coding.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Agriculture and Nutrition (3)
    { id: 'fc-g4-13', grade: 'Grade 4', subject: 'Agriculture and Nutrition', topic: 'Balanced Diet Food Groups', front: 'What are the three main food groups needed for a balanced Kenyan meal?', back: '1. Energy-giving (carbohydrates), 2. Body-building (proteins), 3. Protective (vitamins & minerals).', example: 'Ugali (energy) + Beans (protein) + Sukuma Wiki (protective).', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-14', grade: 'Grade 4', subject: 'Agriculture and Nutrition', topic: 'Compost Manure', front: 'Which organic farm materials can be layered to make rich compost manure?', back: 'Dry grass/maize stalks, green kitchen peelings, animal manure, wood ash, and a sprinkle of water/soil.', example: 'Compost naturally improves soil fertility without polluting rivers.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-15', grade: 'Grade 4', subject: 'Agriculture and Nutrition', topic: 'Container Gardening', front: 'Why should recycled sacks or tins used for container gardening have small holes at the bottom?', back: 'Drainage holes let excess water escape so plant roots do not rot!', example: 'Urban Kenyan families grow sukuma wiki & spinach in vertical sacks.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Social Studies (3)
    { id: 'fc-g4-16', grade: 'Grade 4', subject: 'Social Studies', topic: 'Compass Directions', front: 'Name the four cardinal points and four intercardinal points of a compass.', back: 'Cardinal: North, South, East, West. Intercardinal: NE, NW, SE, SW.', example: 'The sun rises in the East and sets in the West.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-17', grade: 'Grade 4', subject: 'Social Studies', topic: 'Our Kenyan Counties', front: 'How many counties make up the Republic of Kenya, and who heads a County Government?', back: '47 Counties, each headed by an elected County Governor.', example: 'Examples: Nairobi, Mombasa, Kisumu, Nakuru, Nyeri, Garissa.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-18', grade: 'Grade 4', subject: 'Social Studies', topic: 'Children\'s Rights & Duties', front: 'Name two basic rights of every child in Kenya and one responsibility that goes with them.', back: 'Rights: Education and healthcare/shelter. Responsibility: Studying diligently and respecting elders & school property.', example: 'Rights and responsibilities work hand in hand.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Creative Arts (3)
    { id: 'fc-g4-19', grade: 'Grade 4', subject: 'Creative Arts', topic: 'Kenyan Musical Instruments', front: 'Which family of musical instruments does the Luo nyatiti belong to?', back: 'String instrument (Chordophone) — sound is produced by plucking strings.', example: 'Kayamba is a percussion shaker; bung\'o is a wind instrument.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-20', grade: 'Grade 4', subject: 'Creative Arts', topic: 'Clay Modelling Techniques', front: 'Name two traditional clay modelling techniques used to shape pots.', back: 'Pinch technique (shaping a ball with thumbs) and Coil technique (stacking rolled clay coils).', example: 'Score and blend seams smoothly so pots do not crack when drying.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-21', grade: 'Grade 4', subject: 'Creative Arts', topic: 'Tonal Value & Shading', front: 'How do artists make a drawn ball or pot look 3-dimensional using a pencil?', back: 'By applying darker shading on the shadow side and lighter shading where light hits (tonal gradation)!', example: 'Smudging and cross-hatching create realistic depth.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Religious Education (3)
    { id: 'fc-g4-22', grade: 'Grade 4', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Integrity & Responsibility', front: 'What does showing integrity mean in daily school life?', back: 'Doing the right, honest thing even when nobody is watching.', example: 'Returning a lost pencil case or admitting a mistake honestly.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-23', grade: 'Grade 4', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Peacemaking & Unity', front: 'How can a Grade 4 pupil resolve a disagreement on the playground peacefully?', back: 'Stay calm, listen to the other person\'s view, apologise where wrong, and agree on fair rules.', example: 'Peaceful dialogue prevents bullying and builds unity.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g4-24', grade: 'Grade 4', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Respect for Diversity', front: 'Why is respecting classmates from different Kenyan communities and faiths important?', back: 'Every person has dignity; respecting diversity strengthens peace and national unity (Harambee).', example: 'We learn rich traditions from one another.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 }
  ],
  'Grade 5': [
    // Mathematics (3)
    { id: 'fc-g5-01', grade: 'Grade 5', subject: 'Mathematics', topic: 'LCM & Fractions to Decimals', front: 'Find the LCM of 6 and 8, and convert 3/4 to a decimal.', hint: 'List multiples of 6 and 8; multiply 3/4 by 25/25.', back: 'LCM(6, 8) = 24. As a decimal, 3/4 = 75/100 = 0.75.', example: 'Multiples of 6: 6, 12, 18, 24; Multiples of 8: 8, 16, 24.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-02', grade: 'Grade 5', subject: 'Mathematics', topic: 'Area of Triangles & Rectangles', front: 'What is the formula for the area of a right-angled triangle, and what is the area if base = 8 m and height = 5 m?', back: 'Area = 1/2 × base × height = 1/2 × 8 × 5 = 20 m².', example: 'A triangle is exactly half of its enclosing rectangle.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-03', grade: 'Grade 5', subject: 'Mathematics', topic: '24-Hour Clock & Time Intervals', front: 'Convert 3:45 PM into 24-hour clock time and explain the rule.', back: '15:45 hrs — for PM times from 1:00 PM to 11:59 PM, add 12 to the hour.', example: 'SGR train timetables in Kenya use the 24-hour clock.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // English (3)
    { id: 'fc-g5-04', grade: 'Grade 5', subject: 'English', topic: 'Irregular Past Tense Verbs', front: 'Give the simple past tense forms of "write", "speak", and "drive", and use one in a sentence.', back: 'wrote, spoke, and drove.', example: 'Amina wrote a detailed report about Lake Nakuru National Park.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-05', grade: 'Grade 5', subject: 'English', topic: 'Active vs Summarising Ideas', front: 'What makes a strong 2-sentence summary of a multi-paragraph passage?', back: 'Capturing only the main ideas in your own words without copying minor examples word-for-word.', example: 'Identify WHO, WHAT happened, and WHY it mattered.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-06', grade: 'Grade 5', subject: 'English', topic: 'Future Tense & Modal Verbs', front: 'How do we form the simple future tense, and what does "should" express in a sentence?', back: 'Simple future: will + base verb ("will plant"). "Should" gives polite advice or duty.', example: 'We will plant 50 seedlings tomorrow; everyone should bring a watering can.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Kiswahili (3)
    { id: 'fc-g5-07', grade: 'Grade 5', subject: 'Kiswahili', topic: 'Nyakati za Vitenzi', front: 'Taja viambishi vya wakati uliopita, uliopo, na ujao katika Kiswahili na utoe mfano.', back: 'Uliopita: -li- (alisoma); Uliopo: -na- (anasoma); Ujao: -ta- (atasoma).', example: 'Nilikula (jana), ninakula (sasa), nitakula (kesho).', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-08', grade: 'Grade 5', subject: 'Kiswahili', topic: 'Ngeli ya KI-VI', front: 'Andika wingi wa sentensi: "Kiti hiki kizuri kimevunjika."', back: '"Viti hivi vizuri vimevunjika." (Ngeli ya KI-VI).', example: 'Kikombe kidogo → Vikombe vidogo.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-09', grade: 'Grade 5', subject: 'Kiswahili', topic: 'Insha ya Masimulizi', front: 'Taja sehemu tatu kuu za insha bora ya Kiswahili.', back: '1. Utangulizi (Introduction), 2. Mwili (Body paragraphs), 3. Hitimisho (Conclusion).', example: 'Tumia methali na tamathali za usemi kupamba insha yako.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Science and Technology (3)
    { id: 'fc-g5-10', grade: 'Grade 5', subject: 'Science and Technology', topic: 'The Water Cycle', front: 'Explain the 4 main stages of the Water Cycle in order.', back: '1. Evaporation (sun heats water into vapour) → 2. Condensation (clouds form) → 3. Precipitation (rain falls) → 4. Collection (rivers & lakes).', example: 'Solar heat drives evaporation from Lake Victoria and the Indian Ocean.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-11', grade: 'Grade 5', subject: 'Science and Technology', topic: 'Human Breathing System', front: 'Trace the path of inhaled air from the nose to the lungs and name the gas our body absorbs.', back: 'Nose → Trachea (windpipe) → Bronchi → Lungs (air sacs), where Oxygen enters the blood.', example: 'We breathe out Carbon Dioxide as waste gas.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-12', grade: 'Grade 5', subject: 'Science and Technology', topic: 'Heat Transfer & Simple Machines', front: 'Name the 3 ways heat travels and give one example of a lever used at home or school.', back: 'Heat travels by Conduction (solids), Convection (liquids/gases), and Radiation (through space). Levers: wheelbarrow, seesaw, or bottle opener.', example: 'A metal spoon warming in hot tea demonstrates conduction.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Agriculture and Nutrition (3)
    { id: 'fc-g5-13', grade: 'Grade 5', subject: 'Agriculture and Nutrition', topic: 'Soil Moisture & Mulching', front: 'Explain three benefits of organic mulching in a school vegetable garden.', back: '1. Conserves soil moisture by reducing evaporation; 2. Prevents splash soil erosion; 3. Suppresses weeds and adds humus as it decays.', example: 'Dry grass or maize stalks spread cleanly around sukuma wiki rows.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-14', grade: 'Grade 5', subject: 'Agriculture and Nutrition', topic: 'Food Preservation Methods', front: 'Give three safe methods Kenyan households use to preserve perishable foods and explain why they work.', back: 'Sun-drying (removes moisture), Refrigeration/Freezing (slows bacteria), and Boiling/Pasteurising milk (kills microbes).', example: 'Sun-drying omena and maize prevents mould during storage.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-15', grade: 'Grade 5', subject: 'Agriculture and Nutrition', topic: 'Controlling Soil Erosion', front: 'How do terracing and contour ploughing protect farmland on Kenyan highland slopes?', back: 'They slow down fast-flowing rainwater down slopes so water sinks in instead of washing fertile topsoil away.', example: 'Common in hilly counties like Murang\'a, Kiambu, and Kisii.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Social Studies (3)
    { id: 'fc-g5-16', grade: 'Grade 5', subject: 'Social Studies', topic: 'Weather Instruments & Features', front: 'Which weather instrument measures rainfall, which measures wind speed, and what is Kenya\'s highest mountain?', back: 'Rain gauge measures rainfall (mm); Anemometer measures wind speed; Mount Kenya (5,199 m) is Kenya\'s highest mountain.', example: 'Weather stations record daily data to guide farmers and pilots.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-17', grade: 'Grade 5', subject: 'Social Studies', topic: 'Three Arms of Kenya\'s Government', front: 'Name the three arms of the National Government under the 2010 Constitution of Kenya and each one\'s main duty.', back: '1. Legislature (Parliament makes laws); 2. Executive (implements laws & runs ministries); 3. Judiciary (courts interpret laws & deliver justice).', example: 'Separation of powers ensures accountability and fairness.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-18', grade: 'Grade 5', subject: 'Social Studies', topic: 'Kenya\'s Major Rivers & Lakes', front: 'Name Kenya\'s longest river and Africa\'s largest freshwater lake shared by Kenya.', back: 'River Tana (Kenya\'s longest river, generates Seven Forks hydro-power) and Lake Victoria (largest lake in Africa).', example: 'Rift Valley lakes include Nakuru, Naivasha, Baringo, and Turkana.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Creative Arts (3)
    { id: 'fc-g5-19', grade: 'Grade 5', subject: 'Creative Arts', topic: 'Mosaic Composition', front: 'What makes a natural seed mosaic visually balanced and neat in Grade 5 Creative Arts?', back: 'Arranging coloured natural seeds (maize, beans, millet) closely along sketched outlines with minimal gaps and strong colour contrast.', example: 'Contrast between dark beans and golden maize highlights key shapes.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-20', grade: 'Grade 5', subject: 'Creative Arts', topic: 'Mosaic vs Collage', front: 'What is the key difference between a Mosaic and a Collage artwork?', back: 'Mosaic uses uniform small pieces (seeds, tiles, paper squares) arranged with tiny even spaces (interstices); Collage overlaps mixed textures (fabric, photos, leaves).', example: 'Both require sketching a clear focal design first.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-21', grade: 'Grade 5', subject: 'Creative Arts', topic: 'Elements of Musical Performance', front: 'Explain what Tempo and Dynamics mean when performing a choral or folk piece.', back: 'Tempo is the speed of the music (fast or slow); Dynamics is the volume (loud or soft) used for expression.', example: 'Clear tempo and dynamics bring Kenyan choral festivals to life.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    // Religious Education (3)
    { id: 'fc-g5-22', grade: 'Grade 5', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Environmental Stewardship', front: 'Give two practical ways Upper Primary learners can practise responsible stewardship of creation.', back: 'Planting and watering tree seedlings, conserving water at taps, and organising clean-ups to protect shared habitats.', example: 'Stewardship protects Kenya\'s forests, rivers, and wildlife for future generations.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-23', grade: 'Grade 5', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Servant Leadership', front: 'What distinguishes an honest Servant Leader from a selfish leader at school?', back: 'A servant leader listens fairly, obeys the same rules as others, and uses authority to help everyone succeed.', example: 'Class prefects lead best by setting a humble, honest example.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 },
    { id: 'fc-g5-24', grade: 'Grade 5', subject: 'Religious Education (CRE / IRE / HRE)', topic: 'Using Talents to Serve Others', front: 'How can learners use personal talents (singing, drawing, athletics, maths) responsibly?', back: 'By developing them through discipline and using them to encourage, teach, and uplift classmates and the community.', example: 'Peer tutoring in maths or singing in a school choir shares gifts with others.', intervalDays: 1, repetitions: 0, easeFactor: 2.5 }
  ]
};

module.exports = {
  COMPANIONS,
  CURATED_INTERACTIVE_LESSONS,
  GRADE_1_TO_5_FLASHCARDS,
  buildYoungLearnerLesson
};

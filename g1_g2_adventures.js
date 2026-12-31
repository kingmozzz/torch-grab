'use strict';

// =============================================================================
// MYRO EDUCATION PLATFORM — BESPOKE KICD GRADE 1 & GRADE 2 INTERACTIVE ADVENTURES
// 48 / 48 Individualised, Topic-Accurate Explorer Adventures (24 Grade 1 + 24 Grade 2)
// Guides: Mia (Grade 1 — Discover & Explore) & Kobe (Grade 2 — Explore & Build)
// =============================================================================

const G1_G2_ADVENTURES = [
  // ===========================================================================
  // GRADE 1 — MATHEMATICAL ACTIVITIES (6 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 1',
    exactTitle: 'Counting Objects from 1 to 10',
    storyIntro: 'Mia is visiting her grandmother\'s shamba in Murang\'a! Fresh red apples are ready on the branch. Let\'s count them one by one into Mia\'s woven basket.',
    explanation: 'When we count objects, we point to each item once and say the numbers in order: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10. The last number we say tells us how many there are altogether!',
    keyConcepts: [
      'Touch or tap one object for every number you say out loud.',
      'Count in exact order: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.',
      'The last number you say is the total inside your basket.'
    ],
    workedExample: {
      scenario: 'Mia sees 3 ripe mangoes on a low branch.',
      steps: ['Tap the first mango and say "1".', 'Tap the second mango and say "2".', 'Tap the third mango and say "3". There are 3 mangoes altogether!'],
      solution: '3 mangoes in total.'
    },
    interactiveActivity: {
      type: 'visual-counter',
      title: 'Help Mia Collect 5 Apples!',
      instruction: 'Tap the apples on the tree to put exactly 5 apples into Mia\'s basket.',
      itemEmoji: 'apple',
      itemLabel: 'apple',
      totalAvailable: 9,
      targetCount: 5,
      hint: 'Count slowly as each apple jumps into the basket: 1, 2, 3, 4, 5 — then stop and press Check!'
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
    exactTitle: 'Recognising Numbers 11 to 20',
    storyIntro: 'Look at the glowing star stones across Mia\'s night garden! Some numbers between 11 and 20 faded away. Let\'s light them up in order!',
    explanation: 'Numbers from 11 to 20 are made of one full ten plus extra ones. For example, 13 is 10 and 3 more, and 16 is 10 and 6 more.',
    keyConcepts: [
      'Numbers from 11 to 20 go in order: 11, 12, 13, 14, 15, 16, 17, 18, 19, 20.',
      'Ten plus 4 makes 14; ten plus 7 makes 17.'
    ],
    workedExample: {
      scenario: 'Which number comes right after 14?',
      steps: ['Count forward from 11: 11, 12, 13, 14...', 'The very next stepping stone is 15!'],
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
    exactTitle: 'Simple Addition Within 10',
    storyIntro: 'Mia picks 3 sweet mangoes and her cousin brings 4 more! Let\'s put both groups together to count how many mangoes they have altogether.',
    explanation: 'Addition (+) means joining two groups together to find the bigger total. You can start at the first number and count on!',
    keyConcepts: [
      'The plus sign (+) tells us to put groups together.',
      'To add 3 + 4, start at 3 and count 4 more: 4, 5, 6, 7!'
    ],
    workedExample: {
      scenario: 'Mia has 4 bananas and finds 2 more.',
      steps: ['Start at 4 bananas.', 'Count 2 steps forward: 5, 6.', 'Altogether Mia has 6 bananas!'],
      solution: '4 + 2 = 6 bananas.'
    },
    interactiveActivity: {
      type: 'visual-counter',
      title: 'Mango Basket Addition (3 + 4)',
      instruction: 'Mia starts with 3 mangoes and gets 4 more. Tap to collect the total (3 + 4) mangoes into the basket!',
      itemEmoji: 'mango',
      itemLabel: 'mango',
      totalAvailable: 10,
      targetCount: 7,
      hint: 'Count 3 mangoes first, then count 4 more: 4, 5, 6, 7!'
    },
    knowledgeCheck: {
      question: 'What is 5 + 3?',
      options: ['8', '7', '9', '6'],
      correctAnswer: '8',
      hint: 'Start at 5 and count on 3 steps: 6, 7, 8.',
      explanation: 'Start at 5 and count on 3 steps (6, 7, 8), so 5 + 3 = 8.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Simple Subtraction Within 10',
    storyIntro: 'Mia collected 9 golden stars and shared 4 stars with her little brother! Let\'s see how many stars remain with Mia.',
    explanation: 'Subtraction (−) means taking away from a group to find how many are left. You can count backwards from the starting number.',
    keyConcepts: [
      'The minus sign (−) means take away.',
      'Taking away always leaves a smaller (or equal) number.'
    ],
    workedExample: {
      scenario: 'You have 6 oranges and eat 2 oranges.',
      steps: ['Start at 6.', 'Count backwards 2 steps: 5, 4.', 'There are 4 oranges left!'],
      solution: '6 − 2 = 4 oranges left.'
    },
    interactiveActivity: {
      type: 'visual-counter',
      title: 'How Many Stars Are Left? (9 − 4)',
      instruction: 'Mia had 9 stars and gave 4 stars away. Tap to place the remaining (9 − 4) stars in her basket!',
      itemEmoji: 'star',
      itemLabel: 'star',
      totalAvailable: 9,
      targetCount: 5,
      hint: 'Start at 9 and count back 4 steps: 8, 7, 6, 5!'
    },
    knowledgeCheck: {
      question: 'Amina has 8 pencils and lends 3 to her classmate. How many pencils does she have left?',
      options: ['5 pencils', '11 pencils', '6 pencils', '4 pencils'],
      correctAnswer: '5 pencils',
      hint: 'Count backwards 3 from 8: 7, 6, 5.',
      explanation: 'Start at 8 pencils and count back 3 (7, 6, 5), leaving 5 pencils.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Recognising Circles, Squares & Triangles',
    storyIntro: 'Mia is on a shape treasure hunt around her home and classroom! Look closely at everyday objects — every one hides a 2D shape.',
    explanation: 'A circle is round with no corners. A square has 4 equal straight sides and 4 corners. A triangle has 3 straight sides and 3 corners. A rectangle has 2 long sides and 2 short sides.',
    keyConcepts: [
      'Circle: round like a wheel or chapati (0 corners).',
      'Triangle: 3 sides and 3 corners like a samosa.',
      'Square: 4 equal sides like a floor tile.'
    ],
    workedExample: {
      scenario: 'What shape is a crispy triangular samosa?',
      steps: ['Count its straight edges: 1, 2, 3 sides.', 'A shape with 3 sides is a triangle!'],
      solution: 'A samosa has a triangle shape.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Match Each Object to Its Shape!',
      instruction: 'Tap an everyday object on the left, then tap its matching shape on the right.',
      pairs: [
        { left: 'Bicycle Wheel', right: 'Circle (round, 0 corners)' },
        { left: 'Samosa', right: 'Triangle (3 straight sides)' },
        { left: 'Chessboard Square Tile', right: 'Square (4 equal sides)' },
        { left: 'Classroom Door', right: 'Rectangle (2 long, 2 short sides)' }
      ],
      hint: 'Count the sides: round = Circle, 3 sides = Triangle, 4 equal sides = Square, tall door = Rectangle.'
    },
    knowledgeCheck: {
      question: 'How many straight sides does a triangle have?',
      options: ['3 sides', '4 sides', '0 sides', '5 sides'],
      correctAnswer: '3 sides',
      hint: 'Think of a samosa or a tricycle (tri = three!).',
      explanation: 'Every triangle has exactly 3 straight sides and 3 corners.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Sorting & Comparing Big and Small',
    storyIntro: 'Mia is packing her safari backpack! Help her compare big things and small things so everything goes into the right basket.',
    explanation: 'We compare objects by looking at their size: big (large) or small (tiny), tall or short, heavy or light. Sorting puts similar sizes together!',
    keyConcepts: [
      'Big objects take up much more space (like an elephant or school bus).',
      'Small objects fit easily in your hand (like a button or ant).'
    ],
    workedExample: {
      scenario: 'Compare a mango tree and a tiny seed.',
      steps: ['The mango tree is very tall and wide -> Big.', 'The tiny seed fits on your finger -> Small.'],
      solution: 'Mango tree = Big; seed = Small.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Big vs. Small Safari Sorter',
      instruction: 'Sort each item into the Big Things basket or the Small Things basket!',
      buckets: [
        { id: 'big', label: 'Big Things' },
        { id: 'small', label: 'Small Things' }
      ],
      items: [
        { id: 'ele', label: 'African Elephant', bucket: 'big' },
        { id: 'bus', label: 'School Bus', bucket: 'big' },
        { id: 'ant', label: 'Tiny Red Ant', bucket: 'small' },
        { id: 'btn', label: 'Shirt Button', bucket: 'small' },
        { id: 'tree', label: 'Baobab Tree', bucket: 'big' },
        { id: 'seed', label: 'Bean Seed', bucket: 'small' }
      ],
      hint: 'Ask yourself: could it fit in your pocket? If yes, it belongs in Small Things!'
    },
    knowledgeCheck: {
      question: 'Which of these animals is the SMALLEST?',
      options: ['Ant', 'Goat', 'Giraffe', 'Elephant'],
      correctAnswer: 'Ant',
      hint: 'Which one is tiny enough to walk on a single leaf?',
      explanation: 'An ant is tiny compared to a goat, giraffe, or elephant.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Measuring Length & Comparing Heavy or Light',
    storyIntro: 'Mia is helping her grandmother at the shamba! Help Mia compare which stick is longer and which basket feels heavier or lighter.',
    explanation: 'We measure length to see what is longer or shorter, and we measure mass to feel what is heavier or lighter. A full bucket of water is heavier than an empty plastic cup!',
    keyConcepts: [
      'Longer vs. Shorter: A broomstick is longer than a pencil.',
      'Heavier vs. Lighter: A big watermelon or stone is heavier than a feather or dry leaf.'
    ],
    workedExample: {
      scenario: 'Mia holds a feather in one hand and a mango in the other hand. Which one is heavier?',
      steps: ['A feather floats gently in the air — it is very light.', 'A ripe mango pulls your hand down more — it is heavier.'],
      solution: 'The mango is heavier than the feather!'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Heavy or Light Basket Sorter',
      instruction: 'Put each object into the Heavy basket or the Light basket!',
      buckets: [
        { id: 'heavy', label: 'Heavy Things' },
        { id: 'light', label: 'Light Things' }
      ],
      items: [
        { id: 'stone', label: 'Big Garden Stone', bucket: 'heavy' },
        { id: 'feather', label: 'Bird Feather', bucket: 'light' },
        { id: 'bucket', label: 'Full Water Bucket', bucket: 'heavy' },
        { id: 'leaf', label: 'Dry Leaf', bucket: 'light' },
        { id: 'melon', label: 'Whole Watermelon', bucket: 'heavy' },
        { id: 'cotton', label: 'Cotton Ball', bucket: 'light' }
      ],
      hint: 'Think: would it be super easy to blow away in the wind? If yes, it is Light!'
    },
    knowledgeCheck: {
      question: 'Which item is LONGER than a classroom pencil?',
      options: ['A wooden school desk', 'A bean seed', 'A shirt button', 'An eraser'],
      correctAnswer: 'A wooden school desk',
      hint: 'Picture putting a pencil next to a whole desk, a seed, a button, and an eraser.',
      explanation: 'A wooden school desk stretches much further from end to end than a pencil, while a seed, button, and eraser are all shorter.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Kenyan Coins (1/=, 5/=, 10/=) & Times of Day',
    storyIntro: 'Mia visits Mama Mboga in the morning with shiny Kenyan coins! Let us spot 1/=, 5/= and 10/= coins and match morning, afternoon, and night.',
    explanation: 'In Kenya we use Kenyan Shilling coins like KES 1, KES 5, and KES 10 to buy small items. Each day also moves from morning (sunrise), to afternoon (bright sun), to night (moon and stars)!',
    keyConcepts: [
      'A KES 10 coin buys more than a KES 5 coin or a KES 1 coin.',
      'Morning is when we wake up and go to school; night is when we sleep under the stars.'
    ],
    workedExample: {
      scenario: 'A sweet costs KES 5 and a pencil costs KES 10. Which coin pays for the pencil?',
      steps: ['Look at the number written on each Kenyan coin: 1, 5, or 10.', 'Match 10 shillings to the KES 10 coin!'],
      solution: 'Use the KES 10 coin to pay for the pencil.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Match Coins & Times of Day',
      instruction: 'Tap a clue on the left, then tap the matching Kenyan coin or time of day on the right!',
      pairs: [
        { id: 'p1', left: 'The sun rises and we wake up for school', right: 'Morning' },
        { id: 'p2', left: 'The moon and stars shine while we sleep', right: 'Night' },
        { id: 'p3', left: 'Five Kenyan Shillings coin', right: 'KES 5 Coin (5/=)' },
        { id: 'p4', left: 'Ten Kenyan Shillings coin', right: 'KES 10 Coin (10/=)' }
      ],
      hint: 'Look for sunrise for Morning, stars for Night, and the numbers 5 and 10 for the coins!'
    },
    knowledgeCheck: {
      question: 'Which Kenyan coin has the BIGGEST value?',
      options: ['KES 10 coin', 'KES 5 coin', 'KES 1 coin', 'They are all the same'],
      correctAnswer: 'KES 10 coin',
      hint: 'Compare the numbers 1, 5, and 10 — which number is largest?',
      explanation: 'Since 10 is greater than 5 and 1, a KES 10 coin has the largest value and equals two KES 5 coins.'
    }
  },

  // ===========================================================================
  // GRADE 1 — ENGLISH LANGUAGE ACTIVITIES (5 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 1',
    exactTitle: 'Letter Sounds & Beginning Phonics',
    storyIntro: 'Mia loves sounding out words at the fruit stall! Every letter makes a special sound — let\'s blend the letter sounds to build words!',
    explanation: 'Letters make sounds called phonics. Putting beginning, middle, and ending sounds together lets us read and spell words like a-p-p-l-e (APPLE) and c-a-t (CAT).',
    keyConcepts: [
      'Say each letter sound slowly: /a/ - /p/ - /p/ - /l/ - /e/.',
      'Blend the sounds smoothly to hear the whole word!'
    ],
    workedExample: {
      scenario: 'Which letter sound begins the word "SUN"?',
      steps: ['Say "ssss-un" slowly.', 'The very first sound is /s/, written with the letter S!'],
      solution: 'S begins the word SUN.'
    },
    interactiveActivity: {
      type: 'word-builder',
      title: 'Build the Word: APPLE',
      instruction: 'Tap the letter tiles in the right order to spell the sweet red fruit Mia loves!',
      targetWord: 'APPLE',
      tiles: ['P', 'L', 'A', 'E', 'P'],
      hint: 'Start with A, then two Ps, then L, then E: A-P-P-L-E.'
    },
    knowledgeCheck: {
      question: 'Which word starts with the same sound as "Ball"?',
      options: ['Book', 'Cat', 'Dog', 'Sun'],
      correctAnswer: 'Book',
      hint: 'Listen to the first /b/ sound in Ball.',
      explanation: 'Both Ball and Book begin with the /b/ sound (letter B).'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Naming Words & Plurals (-s)',
    storyIntro: 'At Mia\'s school desk there is ONE book — then her friends put down THREE books! Adding "-s" turns one naming word into more than one.',
    explanation: 'A naming word (noun) names a person, animal, place, or thing. To show more than one (plural), we usually add "-s" at the end: 1 cat -> 2 cats, 1 cup -> 4 cups.',
    keyConcepts: [
      'Singular means ONE (book, mango, cup, pencil).',
      'Plural means MORE THAN ONE — add "-s" (books, cups, pencils).'
    ],
    workedExample: {
      scenario: 'Change "one pencil" to "three ___".',
      steps: ['Start with the naming word: pencil.', 'Add -s to show more than one: pencils!'],
      solution: 'Three pencils.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'One and Many Match-Up!',
      instruction: 'Match each ONE naming word on the left to its MORE THAN ONE word on the right.',
      pairs: [
        { left: 'One book', right: 'Three books' },
        { left: 'One cup', right: 'Four cups' },
        { left: 'One cat', right: 'Two cats' },
        { left: 'One tree', right: 'Five trees' }
      ],
      hint: 'Look for the same naming word with an "-s" added at the end!'
    },
    knowledgeCheck: {
      question: 'Mia has one bag, and her brother has two ____.',
      options: ['bags', 'bag', 'baging', 'baged'],
      correctAnswer: 'bags',
      hint: 'Add "-s" because there is more than one bag.',
      explanation: 'More than one bag is written as "bags".'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Opposites & Sight Words',
    storyIntro: 'Mia and her puppy are playing the Opposites Game! When Mia says UP, her puppy jumps DOWN. Can you match every opposite pair?',
    explanation: 'Opposites are words with completely different meanings, such as hot and cold, big and small, happy and sad, day and night.',
    keyConcepts: [
      'Hot is the opposite of cold.',
      'Day is the opposite of night; open is the opposite of closed.'
    ],
    workedExample: {
      scenario: 'What is the opposite of "Tall"?',
      steps: ['Think of something NOT tall.', 'The opposite of tall is short!'],
      solution: 'Short is the opposite of tall.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Mia\'s Opposites Match Game!',
      instruction: 'Tap a word on the left, then tap its exact opposite on the right.',
      pairs: [
        { left: 'Hot', right: 'Cold' },
        { left: 'Day', right: 'Night' },
        { left: 'Happy', right: 'Sad' },
        { left: 'Fast', right: 'Slow' }
      ],
      hint: 'Tea is hot, ice is cold; the sun shines in the day, stars shine at night!'
    },
    knowledgeCheck: {
      question: 'What is the opposite of "OPEN"?',
      options: ['Closed', 'Wide', 'Tall', 'Sweet'],
      correctAnswer: 'Closed',
      hint: 'When you shut the classroom door, it is no longer open — it is...?',
      explanation: 'Closed is the exact opposite of open.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Reading Short Picture Stories',
    storyIntro: 'Storytime with Mia! Read the short story about Kamau and his playful puppy Simba carefully to discover the clue inside.',
    explanation: 'Good readers look closely at WHO is in the story, WHERE they are, and WHAT happens. Every answer is hiding right inside the story!',
    keyConcepts: [
      'Ask: Who is the story about? What did they do?',
      'Re-read the sentence if you are unsure — the clue is always there!'
    ],
    workedExample: {
      scenario: 'Story: "Zara picked a sweet red berry." Question: What colour was the berry?',
      steps: ['Look back at the word right before "berry".', 'It says "sweet red berry"!'],
      solution: 'The berry was red.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Story Quest: Kamau\'s Puppy Simba',
      instruction: 'Read the short story carefully, then tap the correct answer below!',
      story: 'Kamau has a small brown puppy named Simba. Every morning before school, Kamau fills Simba\'s blue bowl with clean fresh water. Simba wags his tail happily and barks "Woof!"',
      question: 'What colour is Simba\'s water bowl?',
      options: ['Blue', 'Brown', 'Red', 'Yellow'],
      correctAnswer: 'Blue',
      hint: 'Look at the second sentence: "fills Simba\'s ___ bowl with clean fresh water."'
    },
    knowledgeCheck: {
      question: 'In the story above, what does Kamau give Simba every morning?',
      options: ['Clean fresh water', 'A yellow hat', 'A bicycle', 'A storybook'],
      correctAnswer: 'Clean fresh water',
      hint: 'Check what Kamau pours into Simba\'s blue bowl.',
      explanation: 'The story tells us Kamau fills Simba\'s blue bowl with clean fresh water.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Capital Letters, a/an & Action Words',
    storyIntro: 'Every sentence begins with a tall Capital Letter, and action words show what we DO — like jump, run, read, and smile!',
    explanation: 'Use "an" before vowel sounds (a, e, i, o, u — like an apple, an egg) and "a" before other sounds (a book, a dog). Always start names and sentences with a capital letter.',
    keyConcepts: [
      'Use "an" before a, e, i, o, u (an orange, an umbrella).',
      'Action words (verbs) tell what someone is doing: run, clap, read, jump.'
    ],
    workedExample: {
      scenario: 'Choose "a" or "an": Mia eats ___ orange.',
      steps: ['"Orange" starts with the vowel sound "o".', 'So we say "an orange"!'],
      solution: 'an orange.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'A vs. AN Sorting Basket!',
      instruction: 'Sort each word into the "Use A" basket or the "Use AN" (vowel sound) basket!',
      buckets: [
        { id: 'a', label: 'Use "a" (Consonant)' },
        { id: 'an', label: 'Use "an" (a, e, i, o, u)' }
      ],
      items: [
        { id: 'app', label: 'apple', bucket: 'an' },
        { id: 'egg', label: 'egg', bucket: 'an' },
        { id: 'umb', label: 'umbrella', bucket: 'an' },
        { id: 'bk', label: 'book', bucket: 'a' },
        { id: 'cat', label: 'cat', bucket: 'a' },
        { id: 'pen', label: 'pencil', bucket: 'a' }
      ],
      hint: 'Words beginning with a, e, i, o, or u take "an"!'
    },
    knowledgeCheck: {
      question: 'Which word is an ACTION word (something you can do)?',
      options: ['Jump', 'Table', 'Apple', 'Blue'],
      correctAnswer: 'Jump',
      hint: 'Which word can you act out with your body right now?',
      explanation: 'Jump is an action word (verb) because it tells us what someone does.'
    }
  },

  // ===========================================================================
  // GRADE 1 — KISWAHILI LANGUAGE ACTIVITIES (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 1',
    exactTitle: 'Maamkizi: Hujambo na Sijambo',
    storyIntro: 'Karibu darasani! Mia anawasalimia rafiki zake na mwalimu kwa heshima. Tujifunze maamkizi mazuri ya Kiswahili!',
    explanation: 'Tunapokutana na rafiki tunasema "Hujambo?" naye hujibu "Sijambo!". Tunapowasalimia wazee au walimu tunasema "Shikamoo!" nao hujibu "Marahaba!".',
    keyConcepts: [
      'Hujambo? -> Sijambo! (Greeting one friend).',
      'Hamjambo? -> Hatujambo! (Greeting many friends).',
      'Shikamoo! -> Marahaba! (Respectful greeting to elders).'
    ],
    workedExample: {
      scenario: 'Rafiki yako anakuuliza "Hujambo?" Utajibu nini?',
      steps: ['Hujambo ni salamu kwa mtu mmoja.', 'Jibu sahihi ni "Sijambo!"'],
      solution: 'Sijambo!'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Oanisha Maamkizi na Majibu!',
      instruction: 'Gusa salamu upande wa kushoto, kisha gusa jibu lake sahihi upande wa kulia.',
      pairs: [
        { left: 'Hujambo?', right: 'Sijambo!' },
        { left: 'Hamjambo?', right: 'Hatujambo!' },
        { left: 'Shikamoo!', right: 'Marahaba!' },
        { left: 'Habari za asubuhi?', right: 'Nzuri sana!' }
      ],
      hint: 'Hujambo huenda na Sijambo, na Shikamoo huenda na Marahaba!'
    },
    knowledgeCheck: {
      question: 'Mwalimu akiwauliza wanafunzi wote "Hamjambo?", watajibu nini?',
      options: ['Hatujambo!', 'Sijambo!', 'Asante!', 'Kwaheri!'],
      correctAnswer: 'Hatujambo!',
      hint: 'Wanafunzi ni wengi — tumia jibu la wingi.',
      explanation: 'Watu wengi wakiamkiwa "Hamjambo?" hujibu "Hatujambo!".'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Kuhesabu Nambari 1–20',
    storyIntro: 'Mia anahesabu maembe kwa Kiswahili: moja, mbili, tatu, nne, tano! Hebu tupange nambari za Kiswahili pamoja.',
    explanation: 'Nambari za msingi za Kiswahili ni: 1 moja, 2 mbili, 3 tatu, 4 nne, 5 tano, 6 sita, 7 saba, 8 nane, 9 tisa, 10 kumi.',
    keyConcepts: [
      '1 = moja, 2 = mbili, 3 = tatu, 4 = nne, 5 = tano.',
      '10 = kumi, 11 = kumi na moja, 20 = ishirini.'
    ],
    workedExample: {
      scenario: 'Nambari gani inafuata baada ya "tano" (5)?',
      steps: ['Hesabu: moja, mbili, tatu, nne, tano...', 'Inayofuata ni sita (6)!'],
      solution: 'Sita (6).'
    },
    interactiveActivity: {
      type: 'number-sequence',
      title: 'Njia ya Nambari za Kiswahili (1–7)',
      instruction: 'Jaza nambari mbili zilizokosekana kwa Kiswahili!',
      sequence: ['moja', 'mbili', null, 'nne', 'tano', null, 'saba'],
      answers: ['tatu', 'sita'],
      choices: ['tatu', 'sita', 'kumi', 'nane'],
      hint: 'Hesabu polepole: moja, mbili, ___, nne, tano, ___, saba!'
    },
    knowledgeCheck: {
      question: 'Nambari 10 kwa Kiswahili huitwa nini?',
      options: ['Kumi', 'Tano', 'Ishirini', 'Saba'],
      correctAnswer: 'Kumi',
      hint: 'Una vidole kumi mikononi mwako!',
      explanation: '10 kwa Kiswahili ni "kumi" (na 20 ni "ishirini").'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Silabi na Maneno Rahisi (ba, be, bi, bo, bu)',
    storyIntro: 'Tucheze mchezo wa silabi na Mia! Ukishikanisha silabi mbili rahisi kama ba + ba, unapata neno kamili: BABA!',
    explanation: 'Konsonanti "b" ikijiunga na irabu (a, e, i, o, u) huunda silabi: ba, be, bi, bo, bu. Silabi huunda maneno kama baba, mama, bibi, na bata.',
    keyConcepts: [
      'Irabu tano za Kiswahili ni: a, e, i, o, u.',
      'ba + ba = baba; bi + bi = bibi; ba + ta = bata.'
    ],
    workedExample: {
      scenario: 'Unganisha silabi "ma" na "ma".',
      steps: ['Tamka: ma ... ma.', 'Neno linaloundwa ni MAMA!'],
      solution: 'MAMA.'
    },
    interactiveActivity: {
      type: 'word-builder',
      title: 'Jenga Neno la Kiswahili: BATA',
      instruction: 'Gusa herufi kwa mpangilio sahihi kuunda jina la ndege anayeogelea majini (BATA)!',
      targetWord: 'BATA',
      tiles: ['T', 'A', 'B', 'A'],
      hint: 'Anza na silabi BA, kisha malizia na silabi TA: B-A-T-A!'
    },
    knowledgeCheck: {
      question: 'Silabi "bi" na "bi" zikiunganishwa huunda neno gani?',
      options: ['Bibi', 'Baba', 'Bata', 'Boma'],
      correctAnswer: 'Bibi',
      hint: 'Tamka bi + bi kwa haraka!',
      explanation: 'bi + bi huunda neno "Bibi" (nyanya).'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Wanyama wa Nyumbani na Umoja/Wingi',
    storyIntro: 'Katika boma la babu kuna ng\'ombe, mbuzi, kuku na paka! Hebu tuwatambue wanyama wa nyumbani na wingi wao.',
    explanation: 'Wanyama wa nyumbani hufugwa na binadamu kwa chakula, ulinzi au urafiki (kama kuku, ng\'ombe, mbwa, paka). Majina mengine kama mtoto -> watoto hubadilika katika wingi.',
    keyConcepts: [
      'Wanyama wa nyumbani: ng\'ombe, mbuzi, kuku, paka, mbwa.',
      'Wanyama wa porini: simba, tembo, twiga, chui.'
    ],
    workedExample: {
      scenario: 'Je, simba ni mnyama wa nyumbani au wa porini?',
      steps: ['Simba huishi mbugani kama Maasai Mara.', 'Kwa hivyo simba ni mnyama wa porini!'],
      solution: 'Mnyama wa porini.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Wanyama wa Nyumbani vs. Porini',
      instruction: 'Panga kila mnyama katika kikapu cha Nyumbani au Porini!',
      buckets: [
        { id: 'nyumbani', label: 'Wanyama wa Nyumbani' },
        { id: 'porini', label: 'Wanyama wa Porini' }
      ],
      items: [
        { id: 'kuku', label: 'Kuku (Hen)', bucket: 'nyumbani' },
        { id: 'ngombe', label: 'Ng\'ombe (Cow)', bucket: 'nyumbani' },
        { id: 'paka', label: 'Paka (Cat)', bucket: 'nyumbani' },
        { id: 'simba', label: 'Simba (Lion)', bucket: 'porini' },
        { id: 'tembo', label: 'Tembo (Elephant)', bucket: 'porini' },
        { id: 'twiga', label: 'Twiga (Giraffe)', bucket: 'porini' }
      ],
      hint: 'Wanyama tunaofuga bomani huenda Nyumbani; wa mbugani huenda Porini!'
    },
    knowledgeCheck: {
      question: 'Mnyama yupi kati ya hawa hufugwa nyumbani na hutupa mayai?',
      options: ['Kuku', 'Simba', 'Twiga', 'Kiboko'],
      correctAnswer: 'Kuku',
      hint: 'Ni ndege wa nyumbani anayetaga mayai!',
      explanation: 'Kuku hufugwa nyumbani na hutupatia mayai na nyama.'
    }
  },

  // ===========================================================================
  // GRADE 1 — ENVIRONMENTAL ACTIVITIES (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 1',
    exactTitle: 'Parts of a Plant (Root, Stem, Leaf)',
    storyIntro: 'Mia planted a bean seed in a sunny cup! Now it has tiny roots below, a green stem, leaves, and a bright flower. Each part has an important job!',
    explanation: 'Roots hold the plant in soil and drink water. The stem carries water upward like a straw. Green leaves use sunlight to make food, and flowers help make new seeds.',
    keyConcepts: [
      'Roots grow underground and absorb water.',
      'The stem holds the plant tall and carries water to the leaves.',
      'Green leaves make food for the plant using sunlight.'
    ],
    workedExample: {
      scenario: 'Which part of a plant drinks water from the soil?',
      steps: ['Look under the soil.', 'Roots soak up water and hold the plant steady!'],
      solution: 'The roots.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Match Each Plant Part to Its Job!',
      instruction: 'Connect every plant part on the left to what it does on the right.',
      pairs: [
        { left: 'Roots', right: 'Drink water from the soil' },
        { left: 'Stem', right: 'Holds the plant up and carries water' },
        { left: 'Green Leaves', right: 'Make food using sunlight' },
        { left: 'Flower', right: 'Makes seeds for new plants' }
      ],
      hint: 'Roots are in the soil drinking water; leaves catch sunshine to make food!'
    },
    knowledgeCheck: {
      question: 'Which part of a plant uses sunlight to make food?',
      options: ['Leaves', 'Roots', 'Soil', 'Stones'],
      correctAnswer: 'Leaves',
      hint: 'Think of the flat green parts that face the sun.',
      explanation: 'Green leaves absorb sunlight to make food for the whole plant.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Domestic Animals & What They Give Us',
    storyIntro: 'Mia visits Uncle Kamau\'s farm early in the morning! Cows give fresh milk, hens lay eggs, sheep give warm wool, and dogs guard the home.',
    explanation: 'Domestic animals are helpful animals we care for at home and on farms. We feed them, give them clean water and shelter, and they help our families every day.',
    keyConcepts: [
      'Cows and goats give us milk for strong bones.',
      'Hens give us eggs; sheep give us wool; dogs guard the compound.'
    ],
    workedExample: {
      scenario: 'Which farm animal gives us fresh milk for breakfast?',
      steps: ['Think of the animal milked on Kenyan farms.', 'A dairy cow gives us fresh milk!'],
      solution: 'A cow (or goat).'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Farm Animal Helpers Match!',
      instruction: 'Match each domestic animal on the left with what it gives or does for us on the right!',
      pairs: [
        { left: 'Dairy Cow', right: 'Gives us fresh milk' },
        { left: 'Hen', right: 'Lays eggs for breakfast' },
        { left: 'Sheep', right: 'Gives soft wool for sweaters' },
        { left: 'Guard Dog', right: 'Protects the family home' }
      ],
      hint: 'Think about breakfast (milk & eggs) and warm clothes (wool)!'
    },
    knowledgeCheck: {
      question: 'How should we care for domestic animals at home?',
      options: ['Give them food, clean water and shelter', 'Throw stones at them', 'Leave them without water', 'Keep them in the hot sun all day'],
      correctAnswer: 'Give them food, clean water and shelter',
      hint: 'Animals are living things that need kindness and care just like us.',
      explanation: 'Domestic animals stay healthy and happy when given food, clean water, and safe shelter.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Weather & Clothes We Wear',
    storyIntro: 'Look outside Mia\'s window! Yesterday was bright and sunny, and today dark rain clouds arrived. Help Mia pick the right clothes for each kind of weather!',
    explanation: 'Weather changes from day to day: sunny, rainy, windy, or cold. Wearing light cotton clothes keeps us cool on sunny days, while a raincoat, gumboots, and sweater keep us warm and dry when it rains.',
    keyConcepts: [
      'Sunny weather: light T-shirt, shorts, sun hat.',
      'Rainy / Cold weather: raincoat, umbrella, gumboots, warm sweater.'
    ],
    workedExample: {
      scenario: 'It is pouring rain on the way to school. What should you carry?',
      steps: ['Rain makes clothes wet.', 'Carry an umbrella and wear a raincoat or gumboots!'],
      solution: 'An umbrella and raincoat.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Mia\'s Weather Wardrobe Sorter!',
      instruction: 'Sort each clothing item into Sunny Day Wear or Rainy & Cold Day Wear!',
      buckets: [
        { id: 'sunny', label: 'Sunny & Hot Day' },
        { id: 'rainy', label: 'Rainy & Cold Day' }
      ],
      items: [
        { id: 'hat', label: 'Sun Hat', bucket: 'sunny' },
        { id: 'tshirt', label: 'Light Cotton T-Shirt', bucket: 'sunny' },
        { id: 'sandals', label: 'Open Sandals', bucket: 'sunny' },
        { id: 'coat', label: 'Waterproof Raincoat', bucket: 'rainy' },
        { id: 'boots', label: 'Gumboots', bucket: 'rainy' },
        { id: 'sweater', label: 'Wool Sweater', bucket: 'rainy' }
      ],
      hint: 'What keeps you cool in sunshine vs. dry and cosy in rain?'
    },
    knowledgeCheck: {
      question: 'Which item helps keep your feet dry when walking in rain puddles?',
      options: ['Gumboots', 'Sun hat', 'Sunglasses', 'Light vest'],
      correctAnswer: 'Gumboots',
      hint: 'Waterproof rubber boots protect your feet from puddles!',
      explanation: 'Gumboots keep feet dry and clean on rainy, muddy days.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Clean Hands & Staying Safe at Home',
    storyIntro: 'Mia just came back from playing outside and wants a mango! First, wash hands with clean water and soap — and always stay clear of sharp or hot objects at home.',
    explanation: 'Washing hands with soap removes invisible germs before eating and after using the toilet. At home, toys and picture books are safe to play with, while knives, matchboxes, and hot kettles are for adults only.',
    keyConcepts: [
      'Wash hands with soap and running water before eating and after the toilet.',
      'Never touch sharp knives, medicine bottles, or hot stoves without an adult.'
    ],
    workedExample: {
      scenario: 'You see a sharp kitchen knife on the table. What should you do?',
      steps: ['Sharp knives can cut fingers badly.', 'Leave it alone and tell a parent or adult.'],
      solution: 'Do not touch it — ask an adult to put it away safely.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Home Safety Sorter',
      instruction: 'Sort each item into Safe to Play With or Sharp / Adults Only!',
      buckets: [
        { id: 'safe', label: 'Safe to Play With' },
        { id: 'unsafe', label: 'Sharp / Adults Only' }
      ],
      items: [
        { id: 'ball', label: 'Soft Football', bucket: 'safe' },
        { id: 'book', label: 'Storybook', bucket: 'safe' },
        { id: 'blocks', label: 'Wooden Blocks', bucket: 'safe' },
        { id: 'knife', label: 'Sharp Kitchen Knife', bucket: 'unsafe' },
        { id: 'matches', label: 'Matchbox', bucket: 'unsafe' },
        { id: 'kettle', label: 'Boiling Hot Kettle', bucket: 'unsafe' }
      ],
      hint: 'Anything sharp, burning hot, or able to start a fire is for adults only!'
    },
    knowledgeCheck: {
      question: 'What should you ALWAYS use together when washing your hands before eating?',
      options: ['Clean water and soap', 'Dry dust only', 'Cold water for 1 second only', 'Nothing at all'],
      correctAnswer: 'Clean water and soap',
      hint: 'Soap lifts tiny invisible germs right off your skin!',
      explanation: 'Washing with clean running water and soap removes germs and keeps us healthy.'
    }
  },

  // ===========================================================================
  // GRADE 1 — CREATIVE ACTIVITIES (3 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 1',
    exactTitle: 'Primary Colours (Red, Blue & Yellow)',
    storyIntro: 'Mia opened her paint box! There are three special magic colours called Primary Colours — Red, Blue, and Yellow — that we can spot all around nature!',
    explanation: 'Red, Blue, and Yellow are the three Primary Colours. Artists cannot mix other colours to make them, yet mixing primary colours creates brand-new colours like green, orange, and purple!',
    keyConcepts: [
      'The 3 Primary Colours are Red, Blue, and Yellow.',
      'Look around: red tomato, yellow sun, blue sky!'
    ],
    workedExample: {
      scenario: 'Is Green a primary colour?',
      steps: ['The 3 primary colours are Red, Blue, and Yellow.', 'Green is made by mixing Blue + Yellow, so Green is NOT a primary colour!'],
      solution: 'No — Red, Blue, and Yellow are the primary colours.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Mia\'s Primary Colour Hunt!',
      instruction: 'Match each bright object on the left with its primary colour on the right!',
      pairs: [
        { left: 'Ripe Tomato', right: 'Red (Primary Colour)' },
        { left: 'Bright Morning Sun', right: 'Yellow (Primary Colour)' },
        { left: 'Clear Afternoon Sky', right: 'Blue (Primary Colour)' },
        { left: 'Mixing Blue + Yellow', right: 'Makes Green (Not Primary)' }
      ],
      hint: 'Tomato = Red, Sun = Yellow, Sky = Blue!'
    },
    knowledgeCheck: {
      question: 'Which list shows ALL THREE primary colours?',
      options: ['Red, Blue and Yellow', 'Green, Brown and Black', 'Pink, Grey and White', 'Purple, Orange and Green'],
      correctAnswer: 'Red, Blue and Yellow',
      hint: 'Remember the three bright paint colours you start with!',
      explanation: 'Red, Blue, and Yellow are the three primary colours.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Simple Pattern Making',
    storyIntro: 'Mia is stringing a Maasai-inspired bead bracelet! Red, Blue, Red, Blue... Patterns repeat in a steady rule so you can always guess what comes next!',
    explanation: 'A pattern repeats shapes, colours, or objects in the same order over and over — like ABAB (Circle, Star, Circle, Star).',
    keyConcepts: [
      'Find the repeating rule first (e.g. Red, Yellow, Red, Yellow).',
      'Once you know the rule, you can predict the missing pieces!'
    ],
    workedExample: {
      scenario: 'Pattern: Star, Circle, Star, Circle, Star, ___',
      steps: ['The rule alternates Star then Circle.', 'After Star comes Circle!'],
      solution: 'Circle.'
    },
    interactiveActivity: {
      type: 'number-sequence',
      title: 'Complete Mia\'s Bead Pattern!',
      instruction: 'Fill in the two missing beads to keep the colour pattern repeating!',
      sequence: ['Red', 'Yellow', 'Red', null, 'Red', 'Yellow', null],
      answers: ['Yellow', 'Red'],
      choices: ['Yellow', 'Red', 'Green', 'Blue'],
      hint: 'Say the colours out loud: Red, Yellow, Red, ___, Red, Yellow, ___!'
    },
    knowledgeCheck: {
      question: 'In the pattern "Clap, Snap, Clap, Snap, Clap, ___", what comes next?',
      options: ['Snap', 'Clap', 'Jump', 'Spin'],
      correctAnswer: 'Snap',
      hint: 'Clap is always followed by Snap!',
      explanation: 'Because the pattern repeats Clap -> Snap, Snap comes right after Clap.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Action Songs & Clapping Rhythm',
    storyIntro: 'Music time! Mia loves singing Kenyan action songs while clapping a steady beat: CLAP-CLAP-TAP! Let\'s order the steps to perform a joyful classroom song.',
    explanation: 'Rhythm is the steady beat we clap, tap, or march to in a song. Action songs use hand claps, foot taps, and movement to keep everyone singing together happily.',
    keyConcepts: [
      'A steady beat keeps everyone clapping at the same speed.',
      'Action songs combine voice, hands, and body movement.'
    ],
    workedExample: {
      scenario: 'How do singers stay together during a clapping song?',
      steps: ['Everyone listens carefully to the steady beat.', 'They clap and move together on the beat!'],
      solution: 'By following the steady rhythm beat together.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Perform Mia\'s Classroom Action Song!',
      instruction: 'Put the four steps of performing an action song in the right order from start to finish!',
      correctOrder: [
        '1. Stand nicely and listen to the starting beat',
        '2. Sing the opening words clearly with a smile',
        '3. Clap hands and march in time with the rhythm',
        '4. Take a happy bow with your classmates at the end'
      ],
      hint: 'Start by standing and listening to the beat, and finish with a happy bow!'
    },
    knowledgeCheck: {
      question: 'What is the steady beat you clap along to in a song called?',
      options: ['Rhythm', 'Shadow', 'Pencil', 'Soil'],
      correctAnswer: 'Rhythm',
      hint: 'Think of the musical word for steady clapping beats!',
      explanation: 'Rhythm is the steady pattern of beats we clap, tap, or march to in music.'
    }
  },

  // ===========================================================================
  // GRADE 1 — RELIGIOUS EDUCATION (2 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 1',
    exactTitle: 'Being Thankful for Creation',
    storyIntro: 'Mia walks outside in the cool morning air and sees sunshine, tall trees, singing birds, and fresh rain. Saying "Thank you" shows gratitude for our wonderful world!',
    explanation: 'We are surrounded by wonderful gifts in creation — our families, trees, animals, sunshine, and clean water. We show thankfulness by caring for nature and saying thank you every day.',
    keyConcepts: [
      'Creation includes living things (plants, animals, people) and natural gifts (sun, rain, rivers).',
      'We care for creation by watering plants, keeping places clean, and being kind to animals.'
    ],
    workedExample: {
      scenario: 'How can Mia show thankfulness for the school garden?',
      steps: ['Throwing litter harms the garden.', 'Watering young seedlings and keeping the garden clean shows care and gratitude!'],
      solution: 'Water the plants and keep the garden clean.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Caring for Our Wonderful World',
      instruction: 'Sort each action into "Caring for Creation" or "Harms Nature"!',
      buckets: [
        { id: 'care', label: 'Caring for Creation' },
        { id: 'harm', label: 'Harms Nature' }
      ],
      items: [
        { id: 'plant', label: 'Planting a young tree', bucket: 'care' },
        { id: 'bin', label: 'Putting wrappers in a bin', bucket: 'care' },
        { id: 'water', label: 'Giving a thirsty puppy water', bucket: 'care' },
        { id: 'litter', label: 'Throwing plastic in a river', bucket: 'harm' },
        { id: 'break', label: 'Breaking tree branches for fun', bucket: 'harm' }
      ],
      hint: 'Actions that protect plants, animals, and water belong in Caring for Creation!'
    },
    knowledgeCheck: {
      question: 'Which of these is a good way to show gratitude for creation?',
      options: ['Planting trees and keeping our compound clean', 'Wasting clean drinking water', 'Dropping litter on the grass', 'Scaring little birds'],
      correctAnswer: 'Planting trees and keeping our compound clean',
      hint: 'Taking care of our world shows we are thankful for it!',
      explanation: 'Planting trees and keeping our environment clean protects creation.'
    }
  },
  {
    grade: 'Grade 1',
    exactTitle: 'Kindness, Sharing & Respect at Home',
    storyIntro: 'Read Mia\'s short story about sharing crayons with a new classmate! Kind words and helping hands make home and school joyful for everyone.',
    explanation: 'Showing kindness, sharing what we have, saying "Please" and "Thank you", and respecting parents and elders builds love and peace in our families.',
    keyConcepts: [
      'Polite words: Please, Thank you, Excuse me, Sorry.',
      'Helping at home (tidying toys, sharing with siblings) shows love and respect.'
    ],
    workedExample: {
      scenario: 'Your friend forgot their sharpener at home. What is the kind thing to do?',
      steps: ['Laughing hurts feelings.', 'Sharing your sharpener politely makes your friend smile!'],
      solution: 'Share your sharpener kindly.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Story Quest: The Shared Crayons',
      instruction: 'Read the short story and choose the kindest response!',
      story: 'Juma is a new pupil in Grade 1. During drawing time, Juma looked sad because he left his crayons at home. Mia smiled, moved her box between their desks, and said, "Let us share my crayons!"',
      question: 'What wonderful value did Mia show to Juma?',
      options: ['Kindness and sharing', 'Selfishness', 'Anger', 'Impatience'],
      correctAnswer: 'Kindness and sharing',
      hint: 'Mia shared her crayons so Juma would not feel left out!',
      explanation: 'Sharing with a classmate in need is a beautiful example of kindness.'
    },
    knowledgeCheck: {
      question: 'Which polite words should you say when someone gives you help?',
      options: ['Thank you', 'Go away', 'Give me more', 'Never mind'],
      correctAnswer: 'Thank you',
      hint: 'Two magic words that show gratitude!',
      explanation: 'Saying "Thank you" shows respect and gratitude.'
    }
  },

  // ===========================================================================
  // GRADE 2 — MATHEMATICAL ACTIVITIES (6 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 2',
    exactTitle: 'Tens and Ones up to 100',
    storyIntro: 'Kobe is bundling sticks into groups of 10! Every bundle of ten makes counting big numbers up to 100 super fast and easy.',
    explanation: 'Every two-digit number has a TENS digit on the left and a ONES digit on the right. For example, 47 means 4 Tens (40) and 7 Ones (7).',
    keyConcepts: [
      '10 ones make 1 full Ten.',
      'In 63, the 6 means 60 (6 Tens) and the 3 means 3 Ones.'
    ],
    workedExample: {
      scenario: 'Break 58 into Tens and Ones.',
      steps: ['Left digit is 5 -> 5 Tens = 50.', 'Right digit is 8 -> 8 Ones = 8.', '50 + 8 = 58!'],
      solution: '5 Tens and 8 Ones.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Kobe\'s Place-Value Match!',
      instruction: 'Match each two-digit number on the left with its Tens and Ones on the right!',
      pairs: [
        { left: '34', right: '3 Tens and 4 Ones (30 + 4)' },
        { left: '52', right: '5 Tens and 2 Ones (50 + 2)' },
        { left: '70', right: '7 Tens and 0 Ones (70 + 0)' },
        { left: '89', right: '8 Tens and 9 Ones (80 + 9)' }
      ],
      hint: 'The first digit tells you the Tens; the second digit tells you the Ones!'
    },
    knowledgeCheck: {
      question: 'How many Tens and Ones are in the number 64?',
      options: ['6 Tens and 4 Ones', '4 Tens and 6 Ones', '64 Tens and 0 Ones', '6 Tens and 0 Ones'],
      correctAnswer: '6 Tens and 4 Ones',
      hint: 'Look at the left digit (Tens) and right digit (Ones) in 64.',
      explanation: '64 = 60 + 4, which is 6 Tens and 4 Ones.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Number Patterns & Skip Counting (2s, 5s, 10s)',
    storyIntro: 'Kobe\'s frog jumps 5 lily pads at a time: 5, 10, 15, 20! Skip counting lets you zoom through numbers like a rocket.',
    explanation: 'Skip counting means adding the same jump every step — like +2 (2, 4, 6, 8), +5 (5, 10, 15, 20), or +10 (10, 20, 30, 40).',
    keyConcepts: [
      'Skip counting by 2s lands on even numbers: 2, 4, 6, 8, 10.',
      'Skip counting by 5s always ends in 5 or 0: 5, 10, 15, 20, 25, 30!'
    ],
    workedExample: {
      scenario: 'Count by 10s: 20, 30, 40, ___',
      steps: ['Each jump adds 10.', '40 + 10 = 50!'],
      solution: '50.'
    },
    interactiveActivity: {
      type: 'number-sequence',
      title: 'Kobe\'s Skip-Count Lily Pads (By 5s)',
      instruction: 'Jump by 5s to fill the two missing numbers on Kobe\'s frog trail!',
      sequence: ['5', '10', null, '20', '25', null, '35'],
      answers: ['15', '30'],
      choices: ['15', '30', '28', '12'],
      hint: 'Add 5 to each number: 10 + 5 = 15, and 25 + 5 = 30!'
    },
    knowledgeCheck: {
      question: 'When skip counting by 2s, which number comes next: 12, 14, 16, ___?',
      options: ['18', '17', '20', '19'],
      correctAnswer: '18',
      hint: 'Add 2 to 16!',
      explanation: 'The pattern increases by 2 each step (skip-counting in 2s), so 16 + 2 = 18.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Adding Two-Digit Numbers Within 100',
    storyIntro: 'Kobe\'s class planted 23 tree seedlings on Monday and 14 more on Tuesday! Add the Ones first, then the Tens, to find the grand total.',
    explanation: 'To add two-digit numbers cleanly, add the Ones column first, then add the Tens column. Example: 23 + 14 -> Ones: 3 + 4 = 7; Tens: 20 + 10 = 30 -> 37!',
    keyConcepts: [
      'Line up Tens under Tens and Ones under Ones.',
      'Add Ones first, then add Tens.'
    ],
    workedExample: {
      scenario: 'Find 32 + 25.',
      steps: ['Add Ones: 2 + 5 = 7.', 'Add Tens: 30 + 20 = 50.', 'Combine: 50 + 7 = 57!'],
      solution: '32 + 25 = 57.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Two-Digit Addition Builder!',
      instruction: 'Match each addition sum on the left with its correct answer on the right!',
      pairs: [
        { left: '23 + 14', right: '37' },
        { left: '41 + 25', right: '66' },
        { left: '30 + 48', right: '78' },
        { left: '52 + 36', right: '88' }
      ],
      hint: 'Add the Ones digits first, then the Tens digits!'
    },
    knowledgeCheck: {
      question: 'What is 43 + 24?',
      options: ['67', '65', '76', '57'],
      correctAnswer: '67',
      hint: 'Ones: 3 + 4 = 7; Tens: 4 + 2 = 6.',
      explanation: 'Add Ones first (3 + 4 = 7), then add Tens (40 + 20 = 60), giving 60 + 7 = 67.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Subtracting Within 100',
    storyIntro: 'Kobe had 58 marbles in his tin and gave 23 marbles to his friends! Subtract Ones from Ones and Tens from Tens to find how many remain.',
    explanation: 'When subtracting two-digit numbers without regrouping, subtract the Ones first and then the Tens. Example: 58 − 23 -> Ones: 8 − 3 = 5; Tens: 50 − 20 = 30 -> 35!',
    keyConcepts: [
      'Always start with the larger number on top.',
      'Subtract Ones first, then subtract Tens.'
    ],
    workedExample: {
      scenario: 'Calculate 76 − 32.',
      steps: ['Ones: 6 − 2 = 4.', 'Tens: 70 − 30 = 40.', 'Combine: 44!'],
      solution: '76 − 32 = 44.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Kobe\'s Subtraction Match!',
      instruction: 'Match each subtraction challenge on the left to its exact answer on the right!',
      pairs: [
        { left: '58 − 23', right: '35' },
        { left: '87 − 45', right: '42' },
        { left: '69 − 14', right: '55' },
        { left: '95 − 30', right: '65' }
      ],
      hint: 'Take away the Ones first, then take away the Tens!'
    },
    knowledgeCheck: {
      question: 'A farmer harvested 68 cabbages and sold 25 at the market. How many cabbages are left?',
      options: ['43 cabbages', '93 cabbages', '45 cabbages', '33 cabbages'],
      correctAnswer: '43 cabbages',
      hint: 'Ones: 8 − 5 = 3; Tens: 6 − 2 = 4.',
      explanation: 'Subtract the ones first (8 − 5 = 3) and then the tens (60 − 20 = 40), so 68 − 25 = 43 cabbages left.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Kenyan Coins (KES 1, 5, 10 & 20)',
    storyIntro: 'Kobe is helping at the school tuck shop! A notebook costs KES 25, and Kobe has shiny 5-shilling coins. Let\'s count coins by 5s to pay the exact price!',
    explanation: 'Kenyan coins come in KES 1, KES 5, KES 10, and KES 20. Counting by 5s makes it easy to find the value of several KES 5 coins: 5, 10, 15, 20, 25!',
    keyConcepts: [
      'Two KES 5 coins equal one KES 10 coin.',
      'Five KES 5 coins equal KES 25 (5 + 5 + 5 + 5 + 5).'
    ],
    workedExample: {
      scenario: 'How much are three KES 5 coins worth?',
      steps: ['Skip count by 5s three times: 5, 10, 15.'],
      solution: 'KES 15.'
    },
    interactiveActivity: {
      type: 'visual-counter',
      title: 'Pay Exactly KES 25 Using 5/= Coins!',
      instruction: 'Each coin is worth KES 5. Tap enough 5/= coins into Kobe\'s basket to make exactly KES 25!',
      itemEmoji: 'coin',
      itemLabel: '5-shilling coin',
      totalAvailable: 8,
      targetCount: 5,
      hint: 'Skip count by 5s as you tap each coin: 5, 10, 15, 20, 25 — that is 5 coins!'
    },
    knowledgeCheck: {
      question: 'Kobe has one KES 20 coin and one KES 10 coin. How much money does he have in total?',
      options: ['KES 30', 'KES 25', 'KES 10', 'KES 40'],
      correctAnswer: 'KES 30',
      hint: 'Add 20 + 10!',
      explanation: 'Adding a KES 20 coin and a KES 10 coin combines 2 tens and 1 ten, giving KES 20 + KES 10 = KES 30.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Telling Time: O\'Clock & Half Past',
    storyIntro: 'Ring! Ring! The school bell rings at 8 o\'clock and breaktime starts at half past 10. Help Kobe read the short hour hand and long minute hand!',
    explanation: 'On a clock face, the SHORT hand shows the hour and the LONG hand shows the minutes. When the long hand points straight up to 12, it is "o\'clock". When it points straight down to 6, it is "half past".',
    keyConcepts: [
      'Long hand on 12 -> O\'Clock (e.g. 7:00 = 7 o\'clock).',
      'Long hand on 6 -> Half Past (e.g. 10:30 = half past 10).'
    ],
    workedExample: {
      scenario: 'Short hand is on 3 and long hand is on 12. What time is it?',
      steps: ['Long hand on 12 means o\'clock.', 'Short hand on 3 means 3 o\'clock (3:00)!'],
      solution: '3 o\'clock (3:00).'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Kobe\'s School Day Clock Match!',
      instruction: 'Match each clock hand clue on the left with the right time on the right!',
      pairs: [
        { left: 'Short hand on 7, long hand on 12', right: '7 o\'clock (7:00)' },
        { left: 'Short hand past 10, long hand on 6', right: 'Half past 10 (10:30)' },
        { left: 'Short hand on 1, long hand on 12', right: '1 o\'clock (1:00)' },
        { left: 'Short hand past 4, long hand on 6', right: 'Half past 4 (4:30)' }
      ],
      hint: 'Long hand on 12 = o\'clock (:00); long hand on 6 = half past (:30)!'
    },
    knowledgeCheck: {
      question: 'Where does the LONG minute hand point at "Half past 8" (8:30)?',
      options: ['At 6', 'At 12', 'At 3', 'At 9'],
      correctAnswer: 'At 6',
      hint: 'Halfway around the clock from 12 is straight down at the bottom!',
      explanation: 'At half past any hour, the long minute hand points straight down to 6.'
    }
  },

  // ===========================================================================
  // GRADE 2 — ENGLISH LANGUAGE ACTIVITIES (5 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 2',
    exactTitle: 'Prepositions of Place (in, on, under, beside)',
    storyIntro: 'Oh no — Kobe\'s football rolled away! Position words like IN, ON, UNDER, and BESIDE tell us exactly where objects are hiding.',
    explanation: 'Prepositions of place show the exact position of an object: "on" the table, "under" the chair, "in" the bag, "beside" the tree.',
    keyConcepts: [
      'IN = inside something (pencils in a tin).',
      'ON = resting on top (a book on a desk).',
      'UNDER = beneath (shoes under the bed); BESIDE = right next to.'
    ],
    workedExample: {
      scenario: 'The cat is sleeping ___ the warm mat (on top of it).',
      steps: ['The cat is resting on top of the mat.', 'Use the preposition "on"!'],
      solution: 'The cat is sleeping ON the warm mat.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Where Is Kobe\'s Ball? Position Match!',
      instruction: 'Match each sentence clue on the left with the exact position word on the right!',
      pairs: [
        { left: 'Pencils tucked inside the school bag', right: 'IN the bag' },
        { left: 'A cup resting on top of the table', right: 'ON the table' },
        { left: 'Shoes tucked beneath the wooden chair', right: 'UNDER the chair' },
        { left: 'Kobe standing right next to his friend', right: 'BESIDE his friend' }
      ],
      hint: 'Inside = IN, on top = ON, beneath = UNDER, next to = BESIDE!'
    },
    knowledgeCheck: {
      question: 'Choose the right word: "The bird built its nest ___ the tall tree branch."',
      options: ['on', 'under', 'into', 'down'],
      correctAnswer: 'on',
      hint: 'A nest rests right on top of a branch!',
      explanation: 'A bird builds its nest ON a branch.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Past & Present Action Words (-ed / -ing)',
    storyIntro: 'Yesterday Kobe PLAYED football, and right now he is READING a storybook! Word endings "-ed" and "-ing" tell us WHEN an action happens.',
    explanation: 'Add "-ing" to show an action happening RIGHT NOW (jumping, playing, reading). Add "-ed" to many verbs to show it ALREADY HAPPENED in the past (jumped, played, walked).',
    keyConcepts: [
      'Happening NOW -> add -ing (is walking, is kicking).',
      'Happened YESTERDAY -> add -ed (walked, kicked, cleaned).'
    ],
    workedExample: {
      scenario: 'Change "walk" to show it happened yesterday.',
      steps: ['Yesterday is in the past.', 'Add "-ed": walked!'],
      solution: 'Yesterday I walked to school.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Now (-ing) vs. Yesterday (-ed) Sorter!',
      instruction: 'Sort each action word into Happening Now (-ing) or Already Happened (-ed)!',
      buckets: [
        { id: 'now', label: 'Happening Now (-ing)' },
        { id: 'past', label: 'Happened Yesterday (-ed)' }
      ],
      items: [
        { id: 'play1', label: 'playing', bucket: 'now' },
        { id: 'jump1', label: 'jumping', bucket: 'now' },
        { id: 'clean1', label: 'cleaning', bucket: 'now' },
        { id: 'play2', label: 'played', bucket: 'past' },
        { id: 'jump2', label: 'jumped', bucket: 'past' },
        { id: 'walk2', label: 'walked', bucket: 'past' }
      ],
      hint: 'Look at the last letters of every word: -ing = Now, -ed = Yesterday!'
    },
    knowledgeCheck: {
      question: 'Complete the sentence: "Yesterday, Faith ___ her grandmother\'s garden."',
      options: ['watered', 'watering', 'waters', 'water'],
      correctAnswer: 'watered',
      hint: 'The word "Yesterday" tells us to use the -ed past ending!',
      explanation: 'Because it happened yesterday, we use the past tense "watered".'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Building Complete Sentences',
    storyIntro: 'Kobe\'s word cards got mixed up in the wind! Put them back in order to build a sparkling complete sentence with a capital letter and full stop.',
    explanation: 'A complete sentence expresses a full thought. It starts with a Capital Letter, names WHO or WHAT it is about, tells the ACTION, and ends with a full stop (.) or question mark (?).',
    keyConcepts: [
      'Start every sentence with a Capital Letter.',
      'End a telling sentence with a full stop (.).'
    ],
    workedExample: {
      scenario: 'Unscramble: "runs / fast / The / dog."',
      steps: ['Find the Capital Letter first: "The".', 'Put WHO + ACTION: "The dog runs fast."'],
      solution: 'The dog runs fast.'
    },
    interactiveActivity: {
      type: 'word-builder',
      mode: 'sentence',
      title: 'Kobe\'s Sentence Builder!',
      instruction: 'Tap the word tiles in order to build a complete sentence about Kobe!',
      targetWord: 'Kobe reads his book.',
      tiles: ['his', 'Kobe', 'book.', 'reads'],
      hint: 'Start with the name that has a Capital Letter (Kobe) and end with the word that has the full stop (book.)!'
    },
    knowledgeCheck: {
      question: 'Which sentence is written correctly?',
      options: ['The little bird sings loudly.', 'the little bird sings loudly', 'Sings loudly bird the.', 'Loudly the sings bird'],
      correctAnswer: 'The little bird sings loudly.',
      hint: 'Check for a capital letter at the start, clear word order, and a full stop at the end!',
      explanation: '"The little bird sings loudly." has a capital letter, makes complete sense, and ends with a full stop.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Short Story Reading & Why Questions',
    storyIntro: 'Read Kobe\'s adventure at the rainy-day bus stop! Answering "WHY" questions helps us understand the reason things happen in a story.',
    explanation: 'A "Why" question asks for the REASON something happened. Look for clue words like "because" or "so" inside the passage!',
    keyConcepts: [
      '"Why" asks for a reason.',
      'Words like "because" point straight to the answer!'
    ],
    workedExample: {
      scenario: 'Story: "Moraa put on her sweater because the morning wind was cold." Why did Moraa wear her sweater?',
      steps: ['Find the word "because".', 'Read right after it: "the morning wind was cold"!'],
      solution: 'Because the morning wind was cold.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Story Quest: The Rainy Walk Home',
      instruction: 'Read the story carefully and answer the WHY question!',
      story: 'Dark grey clouds rolled over Nakuru just as school ended. Kobe opened his big green umbrella because raindrops started falling heavily on the road. He shared his umbrella with his sister Naliaka so both of them stayed warm and dry.',
      question: 'Why did Kobe open his green umbrella?',
      options: ['Because raindrops started falling heavily', 'Because he wanted to go swimming', 'Because it was nighttime', 'Because he lost his shoes'],
      correctAnswer: 'Because raindrops started falling heavily',
      hint: 'Look right after the word "because" in the second sentence!'
    },
    knowledgeCheck: {
      question: 'Why did Kobe share his umbrella with Naliaka?',
      options: ['So both of them could stay warm and dry', 'Because the umbrella was broken', 'Because she was carrying apples', 'Because school was closed'],
      correctAnswer: 'So both of them could stay warm and dry',
      hint: 'Read the last sentence of the story!',
      explanation: 'Kobe shared his umbrella so both he and Naliaka stayed warm and dry.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Describing Words & Vocabulary Matching',
    storyIntro: 'Describing words (adjectives) paint colourful pictures in our minds — like a SWEET mango, a TALL giraffe, or a SOFT pillow!',
    explanation: 'Describing words (adjectives) tell us more about a naming word — its colour, size, taste, or feel (sweet, tall, crunchy, soft, bright).',
    keyConcepts: [
      'Adjectives describe nouns: red flower, tall tree, cold water.',
      'Choosing rich describing words makes stories exciting to read!'
    ],
    workedExample: {
      scenario: 'Find the describing word in: "Kobe ate a sweet pineapple."',
      steps: ['What word tells us how the pineapple tasted?', '"Sweet" describes the pineapple!'],
      solution: 'sweet.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Match Each Object to Its Best Describing Word!',
      instruction: 'Connect every object on the left to the describing word that fits it best on the right.',
      pairs: [
        { left: 'Giraffe', right: 'Tall' },
        { left: 'Ripe Mango', right: 'Sweet' },
        { left: 'Cotton Pillow', right: 'Soft' },
        { left: 'Ice Cube', right: 'Cold' }
      ],
      hint: 'How does each one look, taste, or feel?'
    },
    knowledgeCheck: {
      question: 'Which word is the DESCRIBING word in "The clever monkey climbed the tree"?',
      options: ['clever', 'monkey', 'climbed', 'tree'],
      correctAnswer: 'clever',
      hint: 'Which word tells us what the monkey is like?',
      explanation: '"Clever" describes the monkey, so it is the describing word (adjective).'
    }
  },

  // ===========================================================================
  // GRADE 2 — KISWAHILI LANGUAGE ACTIVITIES (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 2',
    exactTitle: 'Shikamoo na Marahaba',
    storyIntro: 'Kobe anaheshimu wazee wake! Kila asubuhi anapomwona bibi, babu au mwalimu, husema "Shikamoo!" kwa tabasamu kubwa.',
    explanation: 'Katika utamaduni wa Kiswahili, watoto huwasalimia wazazi, walimu na wazee kwa kusema "Shikamoo!", nao hujibu "Marahaba!". Pia tunatumia maneno ya adabu kama "Tafadhali", "Asante", na "Samahani".',
    keyConcepts: [
      'Shikamoo -> Marahaba (heshima kwa wakubwa).',
      'Asante (shukrani), Samahani (kuomba radhi), Tafadhali (kuomba kwa adabu).'
    ],
    workedExample: {
      scenario: 'Umemkanyaga rafiki yako bila kukusudia. Utasema nini?',
      steps: ['Tunapokosea tunaomba msamaha kwa adabu.', 'Sema "Samahani!"'],
      solution: 'Samahani!'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Maneno ya Adabu na Heshima!',
      instruction: 'Oanisha hali upande wa kushoto na neno la adabu sahihi upande wa kulia!',
      pairs: [
        { left: 'Unapomsalimia bibi au mwalimu', right: 'Shikamoo!' },
        { left: 'Unapopewa zawadi au msaada', right: 'Asante sana!' },
        { left: 'Unapoomba kitu kwa upole', right: 'Tafadhali' },
        { left: 'Unapokosea bila kukusudia', right: 'Samahani!' }
      ],
      hint: 'Kumbuka maneno mazuri manne ya heshima: Shikamoo, Asante, Tafadhali, Samahani!'
    },
    knowledgeCheck: {
      question: 'Babu akisema "Marahaba mwanangu!", mtoto alikuwa amemwamkiaje?',
      options: ['Shikamoo babu!', 'Kwaheri babu!', 'Hujambo babu!', 'Asante babu!'],
      correctAnswer: 'Shikamoo babu!',
      hint: 'Marahaba ni jibu la salamu gani ya heshima?',
      explanation: 'Jibu la "Shikamoo" ni "Marahaba".'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Kupanga Siku za Wiki',
    storyIntro: 'Wiki moja ina siku saba! Kobe anapanga ratiba yake ya shule na mapumziko kwa Kiswahili kuanzia Jumatatu hadi Jumapili.',
    explanation: 'Siku saba za wiki kwa Kiswahili ni: Jumatatu, Jumanne, Jumatano, Alhamisi, Ijumaa, Jumamosi na Jumapili.',
    keyConcepts: [
      'Siku za shule: Jumatatu, Jumanne, Jumatano, Alhamisi, Ijumaa.',
      'Siku za wikendi: Jumamosi na Jumapili.'
    ],
    workedExample: {
      scenario: 'Siku gani inafuata baada ya Jumatano?',
      steps: ['Hesabu siku: Jumatatu, Jumanne, Jumatano...', 'Inayofuata ni Alhamisi!'],
      solution: 'Alhamisi.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Panga Siku za Shule kwa Mpangilio!',
      instruction: 'Tumia vitufe vya Juu na Chini kupanga siku nne za kwanza za shule kuanzia Jumatatu!',
      correctOrder: ['Jumatatu (Monday)', 'Jumanne (Tuesday)', 'Jumatano (Wednesday)', 'Alhamisi (Thursday)'],
      hint: 'Tatu (3) = Jumatatu, Nne (4) = Jumanne, Tano (5) = Jumatano, kisha Alhamisi!'
    },
    knowledgeCheck: {
      question: 'Wiki moja ina siku ngapi?',
      options: ['Siku 7', 'Siku 5', 'Siku 10', 'Siku 4'],
      correctAnswer: 'Siku 7',
      hint: 'Hesabu Jumatatu hadi Jumapili!',
      explanation: 'Wiki moja ina siku saba (7).'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Umoja na Wingi wa Vitu Darasani',
    storyIntro: 'Kobe ana kitabu kimoja mezani, lakini darasa zima lina VITABU vingi! Angalia jinsi "ki-" hubadilika kuwa "vi-" katika wingi.',
    explanation: 'Vitu vingi darasani huanza na "ki-" katika umoja na kubadilika kuwa "vi-" katika wingi: kitabu -> vitabu, kiti -> viti, kifutio -> vifutio, kikombe -> vikombe.',
    keyConcepts: [
      'KI- (kimoja / umoja) -> VI- (vingi / wingi).',
      'Kiti kimoja -> viti vingi; kitabu kimoja -> vitabu vingi.'
    ],
    workedExample: {
      scenario: 'Wingi wa "kiti" ni nini?',
      steps: ['Badilisha "ki-" mwanzoni kuwa "vi-".', 'kiti -> viti!'],
      solution: 'Viti.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Umoja na Wingi Darasani (KI-VI)!',
      instruction: 'Oanisha kitu kimoja (umoja) na vitu vingi (wingi)!',
      pairs: [
        { left: 'Kitabu (1 book)', right: 'Vitabu (books)' },
        { left: 'Kiti (1 chair)', right: 'Viti (chairs)' },
        { left: 'Kifutio (1 rubber)', right: 'Vifutio (rubbers)' },
        { left: 'Kikapu (1 basket)', right: 'Vikapu (baskets)' }
      ],
      hint: 'Badilisha "ki-" ya mwanzo kuwa "vi-"!'
    },
    knowledgeCheck: {
      question: 'Wingi wa "kikombe kimoja" ni nini?',
      options: ['Vikombe vingi', 'Makombe mengi', 'Mikombe mingi', 'Kikombe nyingi'],
      correctAnswer: 'Vikombe vingi',
      hint: 'Ki- hubadilika kuwa Vi-!',
      explanation: 'Umoja: kikombe -> Wingi: vikombe.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Kusoma Hadithi Fupi na Kujibu Maswali',
    storyIntro: 'Soma hadithi fupi ya Amina na shamba la shule kwa makini, kisha umsaidie Kobe kutafuta jibu sahihi!',
    explanation: 'Unaposoma hadithi fupi ya Kiswahili, zingatia majina ya wahusika, mahali tukio lilipotokea na kilichofanyika.',
    keyConcepts: [
      'Soma sentensi zote polepole ili uelewe ujumbe.',
      'Majibu ya maswali yanapatikana moja kwa moja ndani ya hadithi.'
    ],
    workedExample: {
      scenario: 'Hadithi: "Juma alipanda mti wa mwembe." Juma alipanda mti gani?',
      steps: ['Tazama maneno ya mwisho: "mti wa mwembe".'],
      solution: 'Mti wa mwembe.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Hadithi Fupi: Bustani ya Amina',
      instruction: 'Soma hadithi kwa makini kisha chagua jibu sahihi!',
      story: 'Kila siku ya Jumamosi, Amina humsaidia mama yake katika bustani ya mboga. Wao hupanda sukuma wiki, karoti na nyanya. Amina hupenda kumwagilia mimea maji safi asubuhi.',
      question: 'Amina humsaidia mama yake bustanini siku gani?',
      options: ['Jumamosi', 'Jumatatu', 'Ijumaa', 'Jumatano'],
      correctAnswer: 'Jumamosi',
      hint: 'Angalia sentensi ya kwanza kabisa: "Kila siku ya ___..."'
    },
    knowledgeCheck: {
      question: 'Amina hupenda kufanya nini asubuhi bustanini?',
      options: ['Kumwagilia mimea maji safi', 'Kukata miti', 'Kulala darasani', 'Kuangalia televisheni'],
      correctAnswer: 'Kumwagilia mimea maji safi',
      hint: 'Soma sentensi ya mwisho ya hadithi!',
      explanation: 'Hadithi inasema Amina hupenda kumwagilia mimea maji safi asubuhi.'
    }
  },

  // ===========================================================================
  // GRADE 2 — ENVIRONMENTAL ACTIVITIES (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 2',
    exactTitle: 'Making Water Safe to Drink',
    storyIntro: 'River water can look clear yet still carry tiny invisible germs! Help Kobe put the steps for making drinking water safe in the exact right order.',
    explanation: 'To make water safe to drink, we first filter out dirt using a clean cloth, then BOIL the water to kill germs, let it cool, and store it in a clean covered container.',
    keyConcepts: [
      'Filtering removes mud and leaves, but does NOT kill invisible germs.',
      'Boiling kills germs so water becomes safe to drink!',
      'Always keep clean drinking water covered.'
    ],
    workedExample: {
      scenario: 'Why must we cover clean drinking water after cooling?',
      steps: ['Open pots let dust and flies fall in.', 'A tight lid keeps the water clean and safe!'],
      solution: 'To keep out dust, insects, and germs.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Kobe\'s Clean Water Steps!',
      instruction: 'Put the four steps for making river water safe to drink in the right order!',
      correctOrder: [
        '1. Filter muddy water through a clean cloth',
        '2. Boil the water in a clean sufuria to kill germs',
        '3. Let the boiled water cool down safely',
        '4. Store in a clean container with a tight lid'
      ],
      hint: 'Filter dirt out first, boil to kill germs next, cool it, and store with a lid!'
    },
    knowledgeCheck: {
      question: 'What is the best simple way at home to kill invisible germs in drinking water?',
      options: ['Boiling the water well', 'Stirring it with a spoon', 'Leaving it in an open bucket', 'Adding sand to it'],
      correctAnswer: 'Boiling the water well',
      hint: 'High heat destroys tiny invisible germs!',
      explanation: 'Boiling water kills harmful germs and makes it safe for drinking.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Types of Soil: Clay, Loam & Sand',
    storyIntro: 'Kobe collected three jars of soil from around Kenya — smooth sticky clay, dark rich loam, and rough gritty sand! Let\'s match each soil to its special superpower.',
    explanation: 'There are three main types of soil: Clay (very fine, sticky when wet, great for modelling pots), Sand (rough grains, lets water drain fast), and Loam (dark, rich with humus — best for growing crops!).',
    keyConcepts: [
      'Loam soil is best for farming because it holds just the right water and nutrients.',
      'Clay soil makes strong ribbons and pottery; Sand soil feels gritty.'
    ],
    workedExample: {
      scenario: 'Which soil should a Grade 2 class choose for their vegetable garden?',
      steps: ['Vegetables need nutrients and balanced moisture.', 'Loam soil is rich and fertile — best for farming!'],
      solution: 'Loam soil.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Soil Explorer Match-Up!',
      instruction: 'Match each soil type on the left with its key property on the right!',
      pairs: [
        { left: 'Loam Soil', right: 'Dark & rich — best for growing crops' },
        { left: 'Clay Soil', right: 'Sticky when wet — great for pottery' },
        { left: 'Sand Soil', right: 'Rough grains — drains water very fast' }
      ],
      hint: 'Loam = crops, Clay = sticky pottery, Sand = rough & fast-draining!'
    },
    knowledgeCheck: {
      question: 'Which type of soil is best for modelling clay animals and pots?',
      options: ['Clay soil', 'Dry sand soil', 'Gravel stones', 'Sawdust'],
      correctAnswer: 'Clay soil',
      hint: 'Think of the sticky, smooth soil that holds its shape!',
      explanation: 'Clay soil has very fine sticky particles that mould easily into shapes and pots.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Caring for Plants & School Gardens',
    storyIntro: 'Kobe\'s Grade 2 garden has baby sukuma wiki seedlings! Plants need sunlight, water, soil, and gentle weeding to grow tall and strong.',
    explanation: 'Healthy plants need four things: sunlight, water, air, and good soil. We care for school gardens by watering gently, removing weeds that steal water, and protecting seedlings.',
    keyConcepts: [
      'Water young seedlings early in the morning or late afternoon.',
      'Weeding removes unwanted plants so crops get more water and sunlight.'
    ],
    workedExample: {
      scenario: 'Why do farmers pull out weeds from a garden?',
      steps: ['Weeds compete with crops for water, space, and sunlight.', 'Removing weeds helps our vegetables grow big and healthy!'],
      solution: 'So crops have enough water, nutrients, and sunlight.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Grow a Healthy Bean Plant!',
      instruction: 'Order the four steps of planting and caring for a bean seed from first to last!',
      correctOrder: [
        '1. Prepare soft loam soil in the garden bed',
        '2. Plant the bean seed gently and cover with soil',
        '3. Water the soil and place in warm sunlight',
        '4. Remove weeds as the green seedling grows tall'
      ],
      hint: 'Prepare the soil first, plant the seed next, water it, and weed as it grows!'
    },
    knowledgeCheck: {
      question: 'Which of these do green plants NEED in order to grow healthy?',
      options: ['Sunlight, water, air and soil', 'Plastic wrappers and dark cupboards', 'Hot boiling water', 'Salt and stones only'],
      correctAnswer: 'Sunlight, water, air and soil',
      hint: 'Think of what plants get outdoors in a sunny garden!',
      explanation: 'Green plants need sunlight, water, air, and good soil to thrive.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Sorting Waste & Clean Compounds',
    storyIntro: 'Kobe\'s Eco-Club is cleaning up the school compound! Banana peels can become rich compost, while plastic bottles should be recycled — never littered!',
    explanation: 'Organic waste (like fruit peels and dry leaves) rots naturally into compost for plants. Non-biodegradable waste (like plastic bottles and metal tins) does not rot, so we sort it for recycling or reuse.',
    keyConcepts: [
      'Organic / Compostable waste: banana peels, dry leaves, vegetable scraps.',
      'Recyclable / Non-rotting waste: plastic bottles, metal cans, glass jars.'
    ],
    workedExample: {
      scenario: 'Which bin should a dry banana peel go into?',
      steps: ['Banana peels come from plants and rot naturally into soil.', 'Put them in the Compost / Organic bin!'],
      solution: 'Compost / Organic bin.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Kobe\'s Eco-Club Waste Sorter!',
      instruction: 'Sort each item into Compost (Rots Naturally) or Recycle / Reuse Bin!',
      buckets: [
        { id: 'compost', label: 'Compost (Plant Waste)' },
        { id: 'recycle', label: 'Recycle / Reuse Bin' }
      ],
      items: [
        { id: 'peel', label: 'Banana Peel', bucket: 'compost' },
        { id: 'leaves', label: 'Dry Garden Leaves', bucket: 'compost' },
        { id: 'mango', label: 'Mango Skin', bucket: 'compost' },
        { id: 'bottle', label: 'Plastic Water Bottle', bucket: 'recycle' },
        { id: 'tin', label: 'Empty Metal Tin', bucket: 'recycle' },
        { id: 'cap', label: 'Plastic Bottle Cap', bucket: 'recycle' }
      ],
      hint: 'Fruit peels and leaves rot into compost; plastic and metal go to Recycle!'
    },
    knowledgeCheck: {
      question: 'Why should we NEVER burn or drop plastic wrappers in the school compound?',
      options: ['Plastics pollute the air and soil and harm animals', 'Plastics turn into water instantly', 'Plastics help flowers grow faster', 'Plastics disappear in one hour'],
      correctAnswer: 'Plastics pollute the air and soil and harm animals',
      hint: 'Plastic does not rot naturally and produces toxic smoke when burned.',
      explanation: 'Sorting plastics into recycling bins keeps our air, soil, and animals safe.'
    }
  },

  // ===========================================================================
  // GRADE 2 — CREATIVE ACTIVITIES (3 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 2',
    exactTitle: 'Colours of the Kenyan Flag',
    storyIntro: 'Look proudly at Kenya\'s national flag waving at school assembly! Every colour on our flag — Black, Red, Green, and White — tells an important story.',
    explanation: 'On the Kenyan flag: Black stands for the people of Kenya, Red stands for the struggle for freedom, Green stands for our rich land and agriculture, and White stands for peace and unity!',
    keyConcepts: [
      'Black = People of Kenya; Red = Freedom struggle.',
      'Green = Rich land & nature; White = Peace and unity.'
    ],
    workedExample: {
      scenario: 'What does the GREEN stripe on the Kenyan flag represent?',
      steps: ['Think of green farms, forests, and hills across Kenya!'],
      solution: 'Kenya\'s fertile land and natural wealth.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Kenyan Flag Colours & Meaning!',
      instruction: 'Match every colour of the Kenyan flag on the left with what it stands for on the right!',
      pairs: [
        { left: 'Black', right: 'The people of Kenya' },
        { left: 'Red', right: 'Courage in the struggle for freedom' },
        { left: 'Green', right: 'Rich land, forests and farms' },
        { left: 'White', right: 'Peace and unity' }
      ],
      hint: 'Green = land & trees; White = peace; Black = the people!'
    },
    knowledgeCheck: {
      question: 'What do the thin WHITE stripes on the Kenyan flag stand for?',
      options: ['Peace and unity', 'Oceans and fish', 'Night sky', 'Snow only'],
      correctAnswer: 'Peace and unity',
      hint: 'White is the universal symbol of peace!',
      explanation: 'The white fimbriations on Kenya\'s flag represent peace and unity.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Paper Folding & Pattern Crafts',
    storyIntro: 'Kobe is folding a bright paper boat for creative arts! Following fold steps carefully turns a flat square sheet into an amazing 3D craft.',
    explanation: 'Paper folding (origami) uses neat creases along straight lines and corners. Pressing each fold flat makes paper boats, hats, and fans strong and neat.',
    keyConcepts: [
      'Match corners carefully before creasing the paper.',
      'Recycled paper makes wonderful eco-friendly art crafts!'
    ],
    workedExample: {
      scenario: 'What shape do you get if you fold a square sheet diagonally corner to corner?',
      steps: ['Corner to opposite corner cuts the square into 3 straight edges.', 'You get a neat triangle!'],
      solution: 'A triangle.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Fold Kobe\'s Paper Fan!',
      instruction: 'Put the four craft steps for making a decorative paper fan in the right order!',
      correctOrder: [
        '1. Decorate a flat sheet of paper with colourful patterns',
        '2. Fold a narrow strip forward, then flip and fold back',
        '3. Repeat back-and-forth folds to the very end of the sheet',
        '4. Pinch the bottom tight and spread the top into a fan'
      ],
      hint: 'Decorate the flat paper first, fold back and forth, then pinch the bottom!'
    },
    knowledgeCheck: {
      question: 'Why do we press creases firmly with our fingers during paper folding?',
      options: ['So the craft holds its neat shape cleanly', 'To tear the paper into pieces', 'To make the paper wet', 'To erase the colours'],
      correctAnswer: 'So the craft holds its neat shape cleanly',
      hint: 'Sharp creases keep paper boats and fans looking neat!',
      explanation: 'Firm creases keep folds crisp and help the paper craft hold its shape.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Cooperative Singing Games',
    storyIntro: 'Playtime! Kobe and his classmates form a big circle for Kenyan singing games like "Nyama Nyama Nyama!" Taking turns and playing fairly makes every game fun.',
    explanation: 'Cooperative singing games combine music, quick listening, teamwork, and taking turns. Nobody is left out and everyone cheers for their friends!',
    keyConcepts: [
      'Listen carefully to the song leader\'s call and respond together.',
      'Fair play means waiting your turn and cheering for classmates.'
    ],
    workedExample: {
      scenario: 'In "Nyama Nyama Nyama!", the leader shouts "Mbuzi!" (edible meat). What do players do?',
      steps: ['Mbuzi (goat) is edible meat.', 'Everyone jumps up and shouts "Nyama!"'],
      solution: 'Jump and respond "Nyama!"'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Good Team Player in Singing Games!',
      instruction: 'Sort each behaviour into "Great Teamwork" or "Spoils the Game"!',
      buckets: [
        { id: 'team', label: 'Great Teamwork' },
        { id: 'spoil', label: 'Spoils the Game' }
      ],
      items: [
        { id: 'turns', label: 'Waiting politely for your turn', bucket: 'team' },
        { id: 'cheer', label: 'Clapping when a friend wins', bucket: 'team' },
        { id: 'include', label: 'Inviting a quiet classmate to join', bucket: 'team' },
        { id: 'push', label: 'Pushing others out of the circle', bucket: 'spoil' },
        { id: 'shout', label: 'Refusing to follow the rules', bucket: 'spoil' }
      ],
      hint: 'Kindness, listening, and fair turns make singing games joyful for all!'
    },
    knowledgeCheck: {
      question: 'What makes a cooperative singing game enjoyable for the whole class?',
      options: ['Listening, taking turns and including everyone', 'Only one child playing', 'Ignoring the song rules', 'Laughing at mistakes'],
      correctAnswer: 'Listening, taking turns and including everyone',
      hint: 'Cooperative means working and playing happily together!',
      explanation: 'Taking turns, listening, and including every friend makes singing games fun and fair.'
    }
  },

  // ===========================================================================
  // GRADE 2 — RELIGIOUS EDUCATION (2 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 2',
    exactTitle: 'Telling the Truth Always',
    storyIntro: 'Kobe accidentally knocked over a classroom flower pot while reaching for his book. Read what happened when he chose honesty!',
    explanation: 'Honesty means telling the truth even when you feel nervous about a mistake. Parents, teachers, and friends trust honest children because their word can be depended on.',
    keyConcepts: [
      'Admitting a mistake truthfully shows real courage.',
      'Lying breaks trust, while truth builds strong friendships.'
    ],
    workedExample: {
      scenario: 'You accidentally tore a page in a borrowed book. What should you do?',
      steps: ['Hiding it is dishonest.', 'Tell the owner truthfully, say sorry, and help tape the page neatly!'],
      solution: 'Tell the truth, apologise, and help fix it.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Story Quest: The Broken Clay Pot',
      instruction: 'Read Kobe\'s story and pick the honest choice!',
      story: 'While tidying the shelf, Kobe bumped a small clay flower pot and it cracked. Nobody else was in the room. Kobe took a deep breath, walked straight to Teacher Grace, and told her truthfully what happened.',
      question: 'How did Teacher Grace most likely feel about Kobe telling the truth?',
      options: ['Proud of his honesty and courage', 'Angry that he told the truth', 'Sad that he did not blame a friend', 'Confused because he spoke kindly'],
      correctAnswer: 'Proud of his honesty and courage',
      hint: 'Teachers deeply value learners who admit mistakes truthfully!'
    },
    knowledgeCheck: {
      question: 'Why is telling the truth important at home and school?',
      options: ['It builds trust and shows courage', 'It helps hide mistakes', 'It makes friends argue', 'It wastes time'],
      correctAnswer: 'It builds trust and shows courage',
      hint: 'When you speak the truth, everyone knows they can trust you!',
      explanation: 'Honesty earns trust and shows strong character.'
    }
  },
  {
    grade: 'Grade 2',
    exactTitle: 'Gratitude & Helping Friends',
    storyIntro: 'Helping hands lighten the load! When Kobe saw his classmate drop a stack of exercise books, he rushed over to help pick them up.',
    explanation: 'Gratitude means noticing and thanking others for good things. Helping friends, elders, and family members spreads joy across our community.',
    keyConcepts: [
      'A grateful heart says "Thank you" for food, family, teachers, and friends.',
      'Small helpful acts (carrying books, tidying up, sharing) make a big difference!'
    ],
    workedExample: {
      scenario: 'Your classmate drops their pencil case in the corridor. What should you do?',
      steps: ['Stop and help gather the pencils with a smile!'],
      solution: 'Help pick up the pencils kindly.'
    },
    interactiveActivity: {
      type: 'word-builder',
      mode: 'sentence',
      title: 'Build a Kindness Promise!',
      instruction: 'Tap the word tiles in order to build Kobe\'s kindness motto!',
      targetWord: 'I help my friends gladly.',
      tiles: ['friends', 'I', 'gladly.', 'help', 'my'],
      hint: 'Start with "I", then "help", then "my friends gladly."!'
    },
    knowledgeCheck: {
      question: 'Which action best shows gratitude and care for your family at home?',
      options: ['Thanking them and helping tidy your room', 'Leaving toys scattered everywhere', 'Complaining every evening', 'Ignoring elders when they call'],
      correctAnswer: 'Thanking them and helping tidy your room',
      hint: 'Gratitude shows through both kind words and helpful actions!',
      explanation: 'Saying thank you and helping with chores shows genuine gratitude and love.'
    }
  }
];

module.exports = { G1_G2_ADVENTURES };

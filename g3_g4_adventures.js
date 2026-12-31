'use strict';

// =============================================================================
// MYRO EDUCATION PLATFORM — BESPOKE KICD GRADE 3 & GRADE 4 INTERACTIVE ADVENTURES
// 56 / 56 Individualised, Topic-Accurate Adventurer Modules (24 Grade 3 + 32 Grade 4)
// Guides: Zuri (Grade 3 — Play & Discover) & Amani (Grade 4 — Challenge & Create)
// =============================================================================

const G3_G4_ADVENTURES = [
  // ===========================================================================
  // GRADE 3 — MATHEMATICAL ACTIVITIES (6 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 3',
    exactTitle: 'Hundreds, Tens & Ones to 1,000',
    storyIntro: 'Zuri is counting trees planted across her school ward — 472 seedlings so far! Place value breaks three-digit numbers into Hundreds, Tens, and Ones.',
    explanation: 'In a three-digit number, the leftmost digit shows Hundreds (100s), the middle digit shows Tens (10s), and the rightmost digit shows Ones (1s). So 472 = 400 + 70 + 2.',
    keyConcepts: [
      '10 Tens make 1 Hundred (100); 10 Hundreds make 1 Thousand (1,000).',
      'Expanded form shows each digit\'s true value: 635 = 600 + 30 + 5.'
    ],
    workedExample: {
      scenario: 'What is the place value and total value of 7 in 748?',
      steps: ['7 is in the Hundreds place.', 'Its total value is 7 × 100 = 700!'],
      solution: 'Hundreds place; total value 700.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Zuri\'s 3-Digit Place Value Decoder!',
      instruction: 'Match each three-digit number on the left with its expanded form on the right!',
      pairs: [
        { left: '472', right: '400 + 70 + 2' },
        { left: '605', right: '600 + 0 + 5' },
        { left: '839', right: '800 + 30 + 9' },
        { left: '950', right: '900 + 50 + 0' }
      ],
      hint: 'Watch for zeroes! 605 has 0 Tens, and 950 has 0 Ones.'
    },
    knowledgeCheck: {
      question: 'What is the total value of the digit 8 in 384?',
      options: ['80', '800', '8', '84'],
      correctAnswer: '80',
      hint: 'The 8 sits in the middle (Tens) column!',
      explanation: 'In 384, 8 is in the Tens place, so its total value is 8 × 10 = 80.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Number Puzzles & Growing Patterns',
    storyIntro: 'Zuri discovered a secret number trail carved on stone steps: 100, 125, 150, ___, 200! Find the constant jump rule to unlock the puzzle.',
    explanation: 'A growing number pattern increases by the same rule each step (for example +25 or +4), while a shrinking pattern decreases by a steady rule.',
    keyConcepts: [
      'Subtract two neighbouring numbers to discover the hidden jump rule.',
      'Check your rule across the whole sequence to be 100% sure!'
    ],
    workedExample: {
      scenario: 'Find the rule and next number: 12, 16, 20, 24, ___',
      steps: ['16 − 12 = 4, and 20 − 16 = 4, so the rule is +4.', '24 + 4 = 28!'],
      solution: 'Rule: +4; next number is 28.'
    },
    interactiveActivity: {
      type: 'number-sequence',
      title: 'Zuri\'s +25 Treasure Trail!',
      instruction: 'Find the +25 jump rule and fill both missing stones in the growing pattern!',
      sequence: ['100', '125', null, '175', '200', null, '250'],
      answers: ['150', '225'],
      choices: ['150', '225', '160', '215'],
      hint: 'Add 25 each step: 125 + 25 = 150, and 200 + 25 = 225!'
    },
    knowledgeCheck: {
      question: 'What is the next number in the pattern: 15, 21, 27, 33, ___?',
      options: ['39', '38', '40', '36'],
      correctAnswer: '39',
      hint: 'Find the jump: 21 − 15 = 6. Now add 6 to 33!',
      explanation: 'The rule is +6 each step, so 33 + 6 = 39.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Multiplication as Equal Groups (2x to 10x)',
    storyIntro: 'Zuri arranged 4 trays with 6 juicy oranges on every tray! Multiplication (×) is a super-fast way to add equal groups.',
    explanation: 'Multiplication means adding equal groups: 4 × 6 means 4 groups of 6 (6 + 6 + 6 + 6 = 24). Changing the order gives the same product: 4 × 6 = 6 × 4 = 24!',
    keyConcepts: [
      'a × b means "a equal groups of b".',
      'Order property: 3 × 7 = 7 × 3 = 21.'
    ],
    workedExample: {
      scenario: 'A crate holds 5 rows of 8 juice bottles. How many bottles altogether?',
      steps: ['Write as multiplication: 5 × 8.', 'Skip count by 5s eight times: 5, 10, 15, 20, 25, 30, 35, 40!'],
      solution: '40 bottles.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Zuri\'s Equal-Groups Multiplication Match!',
      instruction: 'Match each equal-groups story on the left to its exact product on the right!',
      pairs: [
        { left: '4 trays of 6 oranges (4 × 6)', right: '24 oranges' },
        { left: '7 bags of 5 beans (7 × 5)', right: '35 beans' },
        { left: '8 packs of 4 pencils (8 × 4)', right: '32 pencils' },
        { left: '9 rows of 10 chairs (9 × 10)', right: '90 chairs' }
      ],
      hint: 'Use skip counting or repeated addition to double-check every group!'
    },
    knowledgeCheck: {
      question: 'There are 6 classrooms and each has 7 storybooks on display. How many storybooks in total?',
      options: ['42 storybooks', '13 storybooks', '36 storybooks', '48 storybooks'],
      correctAnswer: '42 storybooks',
      hint: 'Compute 6 × 7!',
      explanation: 'Six equal shelves of 7 storybooks means 7 added 6 times: 6 × 7 = 42 storybooks.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Division as Equal Sharing',
    storyIntro: 'Zuri has 24 ripe bananas to share equally among 4 friends after football! Division (÷) splits a total into equal fair shares.',
    explanation: 'Division is the opposite of multiplication. Sharing 24 items equally among 4 people asks: "4 times what equals 24?" Since 4 × 6 = 24, each person gets 6!',
    keyConcepts: [
      'Division (÷) shares a total equally with zero unfairness.',
      'Check any division answer using multiplication: 24 ÷ 4 = 6 because 6 × 4 = 24.'
    ],
    workedExample: {
      scenario: 'Share 30 exercise books equally among 5 pupils.',
      steps: ['Ask: 5 × ? = 30.', '5 × 6 = 30, so each pupil receives 6 books!'],
      solution: '30 ÷ 5 = 6 books each.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Fair Share Division Challenge!',
      instruction: 'Match each sharing problem on the left to the fair share per group on the right!',
      pairs: [
        { left: '24 bananas shared among 4 friends', right: '6 bananas each' },
        { left: '35 crayons packed into 5 equal boxes', right: '7 crayons per box' },
        { left: '40 chairs arranged in 8 equal rows', right: '5 chairs per row' },
        { left: '27 mangoes shared among 3 baskets', right: '9 mangoes per basket' }
      ],
      hint: 'Check each match by multiplying backwards (e.g. 6 × 4 = 24)!'
    },
    knowledgeCheck: {
      question: 'A teacher shares 36 pencils equally among 6 pupils. How many pencils does each pupil get?',
      options: ['6 pencils', '30 pencils', '7 pencils', '5 pencils'],
      correctAnswer: '6 pencils',
      hint: 'Think: 6 × ? = 36!',
      explanation: 'Sharing 36 pencils equally among 6 pupils gives 36 ÷ 6 = 6 pencils each (check: 6 × 6 = 36).'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Understanding Halves, Quarters & Eighths',
    storyIntro: 'Zuri sliced a warm chapati into equal pieces to share with her family! Fractions describe equal parts of one whole.',
    explanation: 'A fraction has a top number (numerator = parts shaded/taken) and a bottom number (denominator = total equal parts). 1/2 is 1 of 2 equal parts; 3/4 is 3 of 4 equal parts; 1/8 is 1 of 8 equal parts.',
    keyConcepts: [
      'All parts of a fraction MUST be the exact same size.',
      'In 3/4, 4 is the total equal pieces and 3 is the shaded pieces.'
    ],
    workedExample: {
      scenario: 'A chocolate bar has 4 equal squares and Zuri eats 1 square. What fraction did she eat?',
      steps: ['Total equal parts = 4 (bottom).', 'Parts eaten = 1 (top).', 'Fraction = 1/4 (one quarter)!'],
      solution: '1/4 (one quarter).'
    },
    interactiveActivity: {
      type: 'fraction-lab',
      title: 'Zuri\'s Chapati Fraction Lab (3/4)',
      instruction: 'Tap the equal fraction tiles to shade exactly three-quarters (3/4) of the bar!',
      totalParts: 4,
      targetShaded: 3,
      fractionLabel: '3/4',
      hint: 'The bar has 4 equal parts — shade 3 of them to show 3/4!'
    },
    knowledgeCheck: {
      question: 'A melon is cut into 8 equal slices and Juma eats 3 slices. What fraction of the melon did he eat?',
      options: ['3/8', '8/3', '3/5', '1/8'],
      correctAnswer: '3/8',
      hint: 'Parts eaten goes on top (3), total equal slices goes on the bottom (8)!',
      explanation: '3 out of 8 equal slices is written as 3/8.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Kenyan Notes, Shopping & Change',
    storyIntro: 'Welcome to Zuri\'s Market Shop! Buying a storybook for KES 135 with a KES 200 note means working out the exact change accurately.',
    explanation: 'Kenyan banknotes come in KES 50, 100, 200, 500, and 1,000. To calculate change when shopping, subtract the total cost of items from the money paid: Change = Amount Paid − Total Cost.',
    keyConcepts: [
      'First add up the prices of all items bought.',
      'Then subtract Total Cost from Cash Paid to find exact change!'
    ],
    workedExample: {
      scenario: 'Zuri buys a pencil (KES 20) and a ruler (KES 35) and pays with KES 100. What is her change?',
      steps: ['Total cost = 20 + 35 = KES 55.', 'Change = 100 − 55 = KES 45!'],
      solution: 'KES 45 change.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Zuri\'s Market Change Calculator!',
      instruction: 'Match each shopping receipt on the left with the exact change owed on the right!',
      pairs: [
        { left: 'Cost KES 65 • Paid with KES 100 note', right: 'KES 35 change' },
        { left: 'Cost KES 140 • Paid with KES 200 note', right: 'KES 60 change' },
        { left: 'Cost KES 320 • Paid with KES 500 note', right: 'KES 180 change' },
        { left: 'Cost KES 45 • Paid with KES 50 note', right: 'KES 5 change' }
      ],
      hint: 'Count up from the cost to the note paid (e.g. 65 + 35 = 100)!'
    },
    knowledgeCheck: {
      question: 'Brian buys two exercise books at KES 40 each and pays with a KES 100 note. How much change should he get?',
      options: ['KES 20', 'KES 60', 'KES 80', 'KES 10'],
      correctAnswer: 'KES 20',
      hint: 'Two books cost 40 + 40 = KES 80. Now subtract 80 from 100!',
      explanation: 'Total cost = KES 80; Change = 100 − 80 = KES 20.'
    }
  },

  // ===========================================================================
  // GRADE 3 — ENGLISH LANGUAGE ACTIVITIES (5 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 3',
    exactTitle: 'Reading Passages & Finding Details',
    storyIntro: 'Join Zuri on a school excursion to Lake Nakuru! Careful readers scan passages for exact facts — who, what, where, and when.',
    explanation: 'Finding key details in a reading passage means locating exact supporting facts right in the text instead of guessing.',
    keyConcepts: [
      'Read the question first, then scan the passage for keywords.',
      'Always verify your answer against a sentence in the passage.'
    ],
    workedExample: {
      scenario: 'Text: "Grade 3 departed at 7:30 a.m. in two yellow buses." When did they depart?',
      steps: ['Scan for the time word after "departed".', 'It says 7:30 a.m.!'],
      solution: '7:30 a.m.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Reading Quest: Flamingos of Lake Nakuru',
      instruction: 'Read Zuri\'s trip diary carefully and find the exact detail asked below!',
      story: 'On Friday morning, Grade 3 visited Lake Nakuru National Park with Teacher Omondi. Through their binoculars, the learners spotted hundreds of pink flamingos wading along the shallow shoreline feeding on tiny green algae. Everyone sketched the birds in their science notebooks before lunch.',
      question: 'What were the pink flamingos feeding on along the shallow shoreline?',
      options: ['Tiny green algae', 'Maize seeds', 'Fresh apples', 'Dry grass'],
      correctAnswer: 'Tiny green algae',
      hint: 'Check the middle sentence right after the words "feeding on"!'
    },
    knowledgeCheck: {
      question: 'According to the passage, what did the learners do before lunch?',
      options: ['Sketched the birds in their science notebooks', 'Swam in the lake', 'Built wooden boats', 'Wrote a spelling test'],
      correctAnswer: 'Sketched the birds in their science notebooks',
      hint: 'Look at the final sentence of Zuri\'s diary!',
      explanation: 'The last sentence states they sketched the birds in their science notebooks before lunch.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Vocabulary & Spelling Challenges',
    storyIntro: 'Zuri is preparing for the Grade 3 Spelling Bee! Breaking longer words into clear syllables makes tricky English spelling easy.',
    explanation: 'Chunking words into syllables (like HAR-VEST, EN-VI-RON-MENT, WEA-THER) helps you hear every letter pattern and spell accurately.',
    keyConcepts: [
      'Say tricky words slowly syllable by syllable.',
      'Watch silent letters and vowel teams like "ea" in WEATHER and "ie" in FRIEND.'
    ],
    workedExample: {
      scenario: 'Spell the word for collecting ripe crops from the farm.',
      steps: ['Break into 2 syllables: HAR + VEST.', 'Put together: HARVEST!'],
      solution: 'HARVEST.'
    },
    interactiveActivity: {
      type: 'word-builder',
      title: 'Grade 3 Spelling Bee: HARVEST',
      instruction: 'Tap the scrambled letter tiles in exact order to spell the farming word meaning gathering ripe crops!',
      targetWord: 'HARVEST',
      tiles: ['V', 'R', 'H', 'S', 'A', 'T', 'E'],
      hint: 'Two neat chunks: HAR + VEST (H-A-R-V-E-S-T)!'
    },
    knowledgeCheck: {
      question: 'Which word is spelled CORRECTLY?',
      options: ['Friend', 'Frend', 'Freind', 'Frind'],
      correctAnswer: 'Friend',
      hint: 'Remember the classic rhyme: "I before E" — F-R-I-E-N-D!',
      explanation: '"Friend" is spelled F-R-I-E-N-D.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Joining Sentences (because, and, but)',
    storyIntro: 'Short choppy sentences become smooth and powerful when Zuri links them with joining words (conjunctions): AND, BUT, and BECAUSE!',
    explanation: 'Conjunctions join two ideas cleanly: "and" adds a similar idea, "but" shows contrast/difference, and "because" explains a reason.',
    keyConcepts: [
      'AND = adds together (I like Maths AND Science).',
      'BUT = shows contrast (It was cloudy, BUT we played outside).',
      'BECAUSE = gives a reason (She carried an umbrella BECAUSE it was raining).'
    ],
    workedExample: {
      scenario: 'Join: "Zuri studied hard. She passed the quiz."',
      steps: ['The second sentence happens for a reason -> use "and" or flip with "because": "Zuri passed the quiz because she studied hard."'],
      solution: 'Zuri passed the quiz because she studied hard.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Conjunction Connector Lab!',
      instruction: 'Match each sentence on the left with the exact joining word that completes it on the right!',
      pairs: [
        { left: 'We planted beans ___ watered them daily.', right: 'and (adds two actions)' },
        { left: 'The hill was steep, ___ we reached the top!', right: 'but (shows contrast)' },
        { left: 'He wore a sweater ___ the morning was chilly.', right: 'because (gives a reason)' }
      ],
      hint: 'Reason = because; contrast = but; adding two actions = and!'
    },
    knowledgeCheck: {
      question: 'Choose the best joining word: "Amina wanted to play outside, ___ heavy rain started falling."',
      options: ['but', 'because', 'or', 'so'],
      correctAnswer: 'but',
      hint: 'The rain went against what Amina wanted — that is a contrast!',
      explanation: '"But" connects two contrasting ideas.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Comparing Adjectives (-er and -est)',
    storyIntro: 'At the school athletics day, Zuri ran FAST, Kevin ran FASTER, and Mercy was the FASTEST! Adjectives change endings when we compare two or more things.',
    explanation: 'Add "-er" (comparative) when comparing TWO things (taller than, faster than). Add "-est" (superlative) when comparing THREE or MORE things (the tallest, the fastest).',
    keyConcepts: [
      'Comparing 2 -> add -er + "than" (Mount Kenya is taller than Mount Longonot).',
      'Comparing 3 or more -> "the" + -est (Mount Kilimanjaro is the tallest in Africa).'
    ],
    workedExample: {
      scenario: 'Compare three ropes using "long".',
      steps: ['1st rope: long.', 'Comparing 2: longer.', 'Comparing all 3: the longest!'],
      solution: 'The blue rope is the longest.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Comparing Two (-er) vs. Comparing 3+ (-est)!',
      instruction: 'Sort each adjective into "Compares Two (-er)" or "Compares Three or More (-est)"!',
      buckets: [
        { id: 'er', label: 'Compares Two (-er)' },
        { id: 'est', label: 'Compares 3 or More (-est)' }
      ],
      items: [
        { id: 'taller', label: 'taller', bucket: 'er' },
        { id: 'faster', label: 'faster', bucket: 'er' },
        { id: 'brighter', label: 'brighter', bucket: 'er' },
        { id: 'tallest', label: 'tallest', bucket: 'est' },
        { id: 'fastest', label: 'fastest', bucket: 'est' },
        { id: 'smallest', label: 'smallest', bucket: 'est' }
      ],
      hint: '-er compares two things; -est picks the #1 out of three or more!'
    },
    knowledgeCheck: {
      question: 'Complete: "Among all five rivers in our map, the Nile is the ____."',
      options: ['longest', 'longer', 'long', 'longing'],
      correctAnswer: 'longest',
      hint: 'We are comparing FIVE rivers (more than two) and see the word "the"!',
      explanation: 'Comparing three or more things takes the superlative "-est": longest.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Constructing Clear Short Paragraphs',
    storyIntro: 'A great paragraph works like a well-packed lunchbox: a clear opening Topic Sentence, tasty supporting detail sentences in the middle, and a neat closing sentence!',
    explanation: 'Every clear paragraph has three parts in order: (1) Topic Sentence introducing the main idea, (2) 2–3 Detail Sentences giving facts or examples, and (3) a Closing Sentence wrapping up the thought.',
    keyConcepts: [
      'Stay on ONE main topic inside one paragraph.',
      'Put sentences in logical beginning -> middle -> ending order.'
    ],
    workedExample: {
      scenario: 'Which sentence works best as a Topic Sentence about tree planting?',
      steps: ['Look for the sentence that introduces the overall main idea: "Planting trees makes our school cooler and greener."'],
      solution: '"Planting trees makes our school cooler and greener."'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Build Zuri\'s Clean Paragraph!',
      instruction: 'Arrange the four sentences from Opening Topic Sentence to Closing Sentence!',
      correctOrder: [
        '1. Our Grade 3 school garden is my favourite place on campus.',
        '2. Every morning, we water the bright green spinach and tomato plants.',
        '3. On Fridays, we pull out weeds and add rich compost to the soil.',
        '4. Working together in the garden teaches us patience and teamwork.'
      ],
      hint: 'Start with the big Topic Sentence introducing the garden, put the daily details in the middle, and end with the lesson learned!'
    },
    knowledgeCheck: {
      question: 'What is the job of a Topic Sentence at the start of a paragraph?',
      options: ['To introduce the main idea of the paragraph', 'To end the entire story', 'To list random unrelated words', 'To replace all full stops'],
      correctAnswer: 'To introduce the main idea of the paragraph',
      hint: 'It tells the reader right away what the paragraph will be about!',
      explanation: 'A topic sentence introduces the main idea that the supporting sentences explain.'
    }
  },

  // ===========================================================================
  // GRADE 3 — KISWAHILI LANGUAGE ACTIVITIES (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 3',
    exactTitle: 'Methali Nyepesi (Haraka haraka haina baraka)',
    storyIntro: 'Babu alimwambia Zuri methali yenye hekima: "Haraka haraka haina baraka!" Methali ni misemo mifupi yenye mafunzo mazito ya maisha.',
    explanation: 'Methali za Kiswahili hufundisha maadili kama subira, bidii, na ushirikiano. Kila methali ina sehemu mbili: mwanzo na mkamilisho.',
    keyConcepts: [
      'Haraka haraka -> haina baraka (fanya kazi kwa utulivu na umakini).',
      'Umoja ni nguvu -> utengano ni udhaifu (kushirikiana huleta ushindi).'
    ],
    workedExample: {
      scenario: 'Kamilisha methali: "Haba na haba ___"',
      steps: ['Kidogo kidogo kikikusanywa hujaa!', 'Haba na haba hujaza kibaba!'],
      solution: 'Hujaza kibaba.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Kamilisha Methali za Zuri!',
      instruction: 'Oanisha mwanzo wa methali upande wa kushoto na mkamilisho wake sahihi upande wa kulia!',
      pairs: [
        { left: 'Haraka haraka...', right: '...haina baraka.' },
        { left: 'Haba na haba...', right: '...hujaza kibaba.' },
        { left: 'Umoja ni nguvu...', right: '...utengano ni udhaifu.' },
        { left: 'Asiyesikia la mkuu...', right: '...huvunjika guu.' }
      ],
      hint: 'Soma methali kwa sauti ili kusikia mizani na vina vyake!'
    },
    knowledgeCheck: {
      question: 'Methali "Haraka haraka haina baraka" inatufundisha nini?',
      options: ['Tufanye mambo kwa utulivu na umakini bila papara', 'Tukimbie haraka darasani', 'Tusifanye kazi za nyumbani', 'Tulale mchana kutwa'],
      correctAnswer: 'Tufanye mambo kwa utulivu na umakini bila papara',
      hint: 'Kufanya kazi kwa pupa mara nyingi husababisha makosa!',
      explanation: 'Methali hii inatuhimiza kuwa makini na watulivu tunapofanya kazi.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Vinyume vya Maneno ya Kila Siku',
    storyIntro: 'Tucheze mchezo wa Vinyume na Zuri! Kinyume cha "kubwa" ni "ndogo", na kinyume cha "cheka" ni "lia".',
    explanation: 'Vinyume ni maneno yenye maana zinazopingana kabisa, kama: mrefu/mfupi, usiku/mchana, safi/chafu, ingia/toka.',
    keyConcepts: [
      'Mrefu <-> Mfupi; Safi <-> Chafu.',
      'Ingia <-> Toka; Furaha <-> Huzuni.'
    ],
    workedExample: {
      scenario: 'Kinyume cha "safi" ni nini?',
      steps: ['Kitu kisicho safi ni chafu!'],
      solution: 'Chafu.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Mchezo wa Vinyume vya Kiswahili!',
      instruction: 'Oanisha kila neno na kinyume chake sahihi!',
      pairs: [
        { left: 'Mrefu (Tall)', right: 'Mfupi (Short)' },
        { left: 'Mchana (Daytime)', right: 'Usiku (Nighttime)' },
        { left: 'Ingia (Enter)', right: 'Toka (Exit)' },
        { left: 'Safi (Clean)', right: 'Chafu (Dirty)' }
      ],
      hint: 'Tafuta neno lenye maana iliyo kinyume kabisa!'
    },
    knowledgeCheck: {
      question: 'Kinyume cha neno "furaha" ni nini?',
      options: ['Huzuni', 'Tabasamu', 'Kicheko', 'Amani'],
      correctAnswer: 'Huzuni',
      hint: 'Mtu asiye na furaha huhisi nini?',
      explanation: 'Kinyume cha furaha ni huzuni.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Kujenga Sentensi Sahihi',
    storyIntro: 'Maneno ya Kiswahili hupangwa kwa upatanisho sahihi wa sarufi! Msaidie Zuri kupanga maneno haya kujenga sentensi safi.',
    explanation: 'Sentensi sahihi ya Kiswahili ina mtenda (nomino), kitendo (kitenzi) chenye upatanisho sahihi, na kitu (yambwa), kisha hukamilika kwa nukta (.).',
    keyConcepts: [
      'Anza sentensi kwa herufi kubwa na malizia kwa nukta (.).',
      'Zingatia upatanisho: "Mtoto anasoma kitabu." (umoja) / "Watoto wanasoma vitabu." (wingi).'
    ],
    workedExample: {
      scenario: 'Panga maneno: "kitabu. / anasoma / Zuri"',
      steps: ['Mtenda kwanza: Zuri.', 'Kitendo: anasoma.', 'Kitu: kitabu.'],
      solution: 'Zuri anasoma kitabu.'
    },
    interactiveActivity: {
      type: 'word-builder',
      mode: 'sentence',
      title: 'Jenga Sentensi Safi ya Kiswahili!',
      instruction: 'Gusa maneno kwa mpangilio sahihi kuunda sentensi kamili!',
      targetWord: 'Watoto wanapanda miti shuleni.',
      tiles: ['miti', 'Watoto', 'shuleni.', 'wanapanda'],
      hint: 'Anza na "Watoto" (herufi kubwa) na malizia na "shuleni." (yenye nukta)!'
    },
    knowledgeCheck: {
      question: 'Sentensi ipi ina upatanisho sahihi wa kisarufi?',
      options: ['Wanafunzi wanasoma darasani.', 'Wanafunzi anasoma darasani.', 'Mwanafunzi wanasoma darasani.', 'Kitabu wanasoma darasani.'],
      correctAnswer: 'Wanafunzi wanasoma darasani.',
      hint: '"Wanafunzi" ni wingi, kwa hivyo kitenzi huchukua "wa-"!',
      explanation: 'Wingi wa ngeli ya A-WA hutumia "wa-": Wanafunzi wanasoma darasani.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Kusoma na Kuelewa Hadithi',
    storyIntro: 'Soma kisa cha Safari ya Treni ya SGR kwenda Mombasa pamoja na Zuri, kisha ujibu maswali ya ufahamu!',
    explanation: 'Ufahamu wa hadithi hupima uwezo wako wa kusoma kwa makini, kutambua ujumbe mkuu, na kueleza maana ya maneno mapya kutokana na muktadha.',
    keyConcepts: [
      'Soma kifungu mara mbili ukihitaji uhakika.',
      'Angalia majina ya miji, wanyama, na matukio muhimu.'
    ],
    workedExample: {
      scenario: 'Kifungu: "Treni ilipita karibu na Mbuga ya Tsavo." Treni ilipita karibu na mbuga gani?',
      steps: ['Tafuta neno "Mbuga ya..." ndani ya sentensi.'],
      solution: 'Mbuga ya Tsavo.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Ufahamu: Safari ya Treni ya Madaraka Express',
      instruction: 'Soma kifungu cha Zuri kwa makini kisha chagua jibu sahihi!',
      story: 'Likizo iliyopita, Zuri na familia yake walisafiri kutoka Nairobi hadi Mombasa kwa treni ya Madaraka Express. Walipopita karibu na Mbuga ya Taifa ya Tsavo, Zuri aliona kundi kubwa la tembo wenye rangi nyekundu ya udongo wakinywa maji. Alifurahi sana na kuandika kumbukumbu hiyo katika daftari lake.',
      question: 'Zuri aliona wanyama gani karibu na Mbuga ya Taifa ya Tsavo?',
      options: ['Kundi kubwa la tembo', 'Paka na mbwa', 'Samaki wa baharini', 'Ndege wa nyumbani'],
      correctAnswer: 'Kundi kubwa la tembo',
      hint: 'Soma sentensi ya pili: "Zuri aliona kundi kubwa la..."!'
    },
    knowledgeCheck: {
      question: 'Familia ya Zuri ilisafiri kutoka Nairobi kwenda mji gani?',
      options: ['Mombasa', 'Kisumu', 'Eldoret', 'Meru'],
      correctAnswer: 'Mombasa',
      hint: 'Tazama sentensi ya kwanza ya kifungu!',
      explanation: 'Walisafiri kutoka Nairobi hadi Mombasa kwa treni ya Madaraka Express.'
    }
  },

  // ===========================================================================
  // GRADE 3 — ENVIRONMENTAL ACTIVITIES (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 3',
    exactTitle: 'Solids, Liquids & Gases Around Us',
    storyIntro: 'Zuri is running a science discovery lab! Everything around us — wooden desks, clean water, and invisible air — is matter in one of three states: Solid, Liquid, or Gas.',
    explanation: 'Solids keep their own fixed shape (wood, stone). Liquids flow and take the shape of their container (water, cooking oil). Gases spread out to fill all available space (oxygen in air, water vapour).',
    keyConcepts: [
      'Solid: fixed shape and fixed volume.',
      'Liquid: flows easily and takes container shape.',
      'Gas: spreads freely through the air.'
    ],
    workedExample: {
      scenario: 'Is cooking oil a solid, liquid, or gas?',
      steps: ['Cooking oil pours smoothly and takes the shape of the bottle.', 'Therefore cooking oil is a Liquid!'],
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
        { id: 'desk', label: 'Wooden Desk', bucket: 'solid' },
        { id: 'stone', label: 'Stone', bucket: 'solid' },
        { id: 'oil', label: 'Cooking Oil', bucket: 'liquid' },
        { id: 'water', label: 'Clean Water', bucket: 'liquid' },
        { id: 'oxygen', label: 'Oxygen in Air', bucket: 'gas' },
        { id: 'vapour', label: 'Water Vapour', bucket: 'gas' }
      ],
      hint: 'Hard fixed shape = Solid; pours & flows = Liquid; invisible floating air/steam = Gas!'
    },
    knowledgeCheck: {
      question: 'Which state of matter flows freely and takes the shape of whatever cup or bottle you pour it into?',
      options: ['Liquid', 'Solid', 'Rock', 'Wood'],
      correctAnswer: 'Liquid',
      hint: 'Think of milk, juice, or clean water!',
      explanation: 'Liquids flow easily and take the shape of their container.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Useful Plants, Trees & Conservation',
    storyIntro: 'Kenya is famous for its green forests and Nobel winner Prof. Wangari Maathai\'s tree-planting movement! Plants give us food, oxygen, shade, medicine, and protect our soil.',
    explanation: 'Trees and plants produce oxygen for us to breathe, hold soil firmly against rain erosion, provide fruit and vegetables, and give shade. Planting trees (afforestation) protects our planet!',
    keyConcepts: [
      'Food plants: maize, beans, mangoes, bananas, sukuma wiki.',
      'Trees hold soil roots together, bring cool shade, and clean the air.'
    ],
    workedExample: {
      scenario: 'What happens if people cut down all trees on a hillside without planting new ones?',
      steps: ['Without tree roots holding the soil, heavy rain washes topsoil away!'],
      solution: 'Soil erosion occurs and the land loses fertility.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Useful Kenyan Plants & Their Gifts!',
      instruction: 'Match each useful plant on the left with how it helps families and nature on the right!',
      pairs: [
        { left: 'Mango & Avocado Trees', right: 'Provide nutritious fruit and cool shade' },
        { left: 'Maize & Bean Crops', right: 'Provide staple energy and protein foods' },
        { left: 'Aloe Vera Plant', right: 'Traditional soothing plant used in skincare' },
        { left: 'Indigenous Forest Trees', right: 'Hold soil firmly and produce fresh oxygen' }
      ],
      hint: 'Connect fruits, staple foods, soothing aloe, and forest conservation!'
    },
    knowledgeCheck: {
      question: 'What is the best action to take whenever a mature tree is harvested for timber?',
      options: ['Plant new tree seedlings to replace it', 'Leave the hillside bare forever', 'Burn all remaining shrubs', 'Throw rubbish over the stump'],
      correctAnswer: 'Plant new tree seedlings to replace it',
      hint: 'Replanting trees keeps Kenya\'s forests thriving for the future!',
      explanation: 'Replanting seedlings (reforestation) protects our air, water catchment areas, and soil.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Road Safety & Pedestrian Rules',
    storyIntro: 'Before crossing a busy road to school, Zuri ALWAYS stops at the zebra crossing and checks Right, Left, then Right again! Smart road habits keep every child safe.',
    explanation: 'Pedestrians walk on the safe footpath facing oncoming traffic where there is no pavement, use zebra crossings or footbridges, obey traffic lights (Red = Stop, Green = Go), and never play near moving vehicles.',
    keyConcepts: [
      'Stop at the kerb -> Look Right, Look Left, Look Right again -> Walk briskly (never run!).',
      'Red traffic light = Vehicles STOP; Green = Vehicles GO.'
    ],
    workedExample: {
      scenario: 'You see a zebra crossing ahead and a car is still moving fast toward you. What do you do?',
      steps: ['Never step out in front of a moving car.', 'Wait patiently on the pavement until all vehicles come to a complete stop!'],
      solution: 'Wait safely on the kerb until vehicles stop completely.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Zuri\'s Safe Road-Crossing Checklist!',
      instruction: 'Put the four safe pedestrian road-crossing steps in the exact right order!',
      correctOrder: [
        '1. Find a safe zebra crossing or footbridge',
        '2. Stop at the edge of the pavement away from traffic',
        '3. Look Right, Look Left, and Look Right again until clear',
        '4. Walk straight across steadily while still watching for vehicles'
      ],
      hint: 'Choose a safe spot first, stop at the edge, look both ways, then walk steadily across!'
    },
    knowledgeCheck: {
      question: 'Where is the SAFEST place to cross a busy highway near a town?',
      options: ['At a zebra crossing or pedestrian footbridge', 'Between two parked buses', 'Right on a sharp blind bend', 'While running diagonally across traffic'],
      correctAnswer: 'At a zebra crossing or pedestrian footbridge',
      hint: 'Drivers expect pedestrians and must give way at marked crossings and footbridges!',
      explanation: 'Zebra crossings and footbridges keep pedestrians clearly visible and safe.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Saving Water at Home and School',
    storyIntro: 'Every drop of clean water is precious across Kenya! Zuri spotted a dripping school tap and turned it off tightly — let\'s sort smart water-saving habits from wasteful ones!',
    explanation: 'Clean freshwater is limited, especially in dry seasons. We conserve water by turning taps off while brushing teeth, fixing leaking pipes, harvesting rainwater in tanks, and reusing rinse water for garden plants.',
    keyConcepts: [
      'Use a cup when brushing teeth instead of leaving the tap running.',
      'Harvest clean rainwater from roofs into storage tanks.'
    ],
    workedExample: {
      scenario: 'Your kitchen tap is dripping slowly all night. What should your family do?',
      steps: ['A slow drip wastes dozens of litres every week.', 'Turn it off tightly or ask an adult to repair the washer!'],
      solution: 'Turn off tightly and repair any leak immediately.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Zuri\'s Water Conservation Sorter!',
      instruction: 'Sort each daily habit into "Saves Water" or "Wastes Water"!',
      buckets: [
        { id: 'save', label: 'Saves Water' },
        { id: 'waste', label: 'Wastes Water' }
      ],
      items: [
        { id: 'cup', label: 'Using a cup while brushing teeth', bucket: 'save' },
        { id: 'rain', label: 'Collecting rainwater in roof tanks', bucket: 'save' },
        { id: 'leak', label: 'Reporting and fixing a dripping tap', bucket: 'save' },
        { id: 'run', label: 'Leaving the tap running while soaping hands', bucket: 'waste' },
        { id: 'hose', label: 'Playing with an open garden hosepipe', bucket: 'waste' },
        { id: 'over', label: 'Letting buckets overflow on the ground', bucket: 'waste' }
      ],
      hint: 'Ask: does this habit protect every clean drop or let water run away unused?'
    },
    knowledgeCheck: {
      question: 'Which habit saves the MOST water when brushing your teeth every morning?',
      options: ['Filling a single cup and turning the tap off', 'Leaving the tap running full speed', 'Brushing under a garden sprinkler', 'Washing your toothbrush for ten minutes'],
      correctAnswer: 'Filling a single cup and turning the tap off',
      hint: 'Turning the tap off while brushing saves litres of water every single day!',
      explanation: 'Using a cup and shutting off the tap prevents litres of clean water from going down the drain.'
    }
  },

  // ===========================================================================
  // GRADE 3 — CREATIVE ACTIVITIES (3 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 3',
    exactTitle: 'Paper Weaving & Natural Collage',
    storyIntro: 'Zuri is weaving colourful paper strips over-and-under like a traditional Kenyan kiondo basket! Weaving creates strong, patterned art.',
    explanation: 'Weaving interlaces horizontal strips (weft) over and under vertical strips (warp) in an alternating pattern. Collage glues natural materials like dry leaves, seeds, and coloured paper onto a backing to make textured pictures.',
    keyConcepts: [
      'Weaving pattern: Row 1 = Over, Under, Over; Row 2 = Under, Over, Under!',
      'Natural collage uses safe eco-materials: fallen leaves, dry twigs, bean seeds.'
    ],
    workedExample: {
      scenario: 'Why do weavers alternate over-under on each new row?',
      steps: ['Alternating locks every strip tightly in place so the mat does not fall apart!'],
      solution: 'To lock the strips firmly together into a strong pattern.'
    },
    interactiveActivity: {
      type: 'number-sequence',
      title: 'Zuri\'s Over-Under Weaving Pattern!',
      instruction: 'Complete the missing steps in Zuri\'s alternating paper-weaving row!',
      sequence: ['Over', 'Under', 'Over', null, 'Over', 'Under', null],
      answers: ['Under', 'Over'],
      choices: ['Under', 'Over', 'Fold', 'Cut'],
      hint: 'Every "Over" is followed by "Under", and every "Under" is followed by "Over"!'
    },
    knowledgeCheck: {
      question: 'What is a "collage" in Creative Arts?',
      options: ['Artwork made by pasting cut papers, leaves or seeds onto a surface', 'A type of loud drum', 'A running race', 'A metal saucepan'],
      correctAnswer: 'Artwork made by pasting cut papers, leaves or seeds onto a surface',
      hint: 'Think of gluing textured materials together to create a picture!',
      explanation: 'A collage combines glued paper, fabric, or natural items onto a surface to form a textured picture.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Rhythm, Tempo & Traditional Melodies',
    storyIntro: 'Listen to the lively Kenyan folk drums! Some melodies move at a lively FAST tempo for celebration dances, while lullabies move at a calm SLOW tempo.',
    explanation: 'Tempo is the SPEED of music (fast, moderate, or slow). Melody is the tune you sing or hum, and rhythm is the steady beat underneath.',
    keyConcepts: [
      'Tempo = how fast or slow a song moves.',
      'Lullabies use a slow, soft tempo; festival dances use a lively, fast tempo.'
    ],
    workedExample: {
      scenario: 'Would a baby\'s bedtime lullaby use a fast drumbeat or a slow gentle tempo?',
      steps: ['Lullabies help babies feel calm and sleepy -> Slow, gentle tempo!'],
      solution: 'Slow, gentle tempo.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Zuri\'s Music Elements Match!',
      instruction: 'Match each musical term on the left with its meaning on the right!',
      pairs: [
        { left: 'Tempo', right: 'How fast or slow the music moves' },
        { left: 'Melody', right: 'The memorable tune you sing or hum' },
        { left: 'Rhythm', right: 'The pattern of steady beats you clap to' },
        { left: 'Lullaby', right: 'A calm, slow song sung to soothe a baby' }
      ],
      hint: 'Tempo = speed; Melody = tune; Rhythm = beat!'
    },
    knowledgeCheck: {
      question: 'Which musical word describes the SPEED (fast or slow) of a song?',
      options: ['Tempo', 'Colour', 'Texture', 'Shade'],
      correctAnswer: 'Tempo',
      hint: 'Think of the word that tells musicians how fast to play!',
      explanation: 'Tempo measures the speed of a piece of music.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Secondary Colours from Mixing',
    storyIntro: 'Time for colour magic! Zuri mixes two primary paints together — watch Red + Yellow turn into glowing Orange, and Blue + Yellow turn into fresh Green!',
    explanation: 'Mixing equal amounts of two Primary Colours creates the three Secondary Colours: Red + Yellow = Orange, Blue + Yellow = Green, and Red + Blue = Purple (Violet)!',
    keyConcepts: [
      'Red + Yellow = Orange.',
      'Blue + Yellow = Green.',
      'Red + Blue = Purple (Violet).'
    ],
    workedExample: {
      scenario: 'Zuri wants to paint green grass, but she only has Red, Blue, and Yellow paints. What should she mix?',
      steps: ['Mix Blue and Yellow together smoothly -> Green!'],
      solution: 'Mix Blue + Yellow to get Green.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Zuri\'s Paint Mixing Lab!',
      instruction: 'Match each pair of Primary Colours on the left to the Secondary Colour they create on the right!',
      pairs: [
        { left: 'Blue + Yellow', right: 'Green' },
        { left: 'Red + Yellow', right: 'Orange' },
        { left: 'Red + Blue', right: 'Purple (Violet)' }
      ],
      hint: 'Sun (Yellow) + Sky (Blue) makes Grass (Green)! Fire (Red + Yellow) makes Orange!'
    },
    knowledgeCheck: {
      question: 'Which Secondary Colour do you create when you mix Red paint and Blue paint?',
      options: ['Purple (Violet)', 'Green', 'Yellow', 'Orange'],
      correctAnswer: 'Purple (Violet)',
      hint: 'Red + Yellow = Orange; Blue + Yellow = Green; so Red + Blue = ...?',
      explanation: 'Mixing Red and Blue produces Purple (Violet).'
    }
  },

  // ===========================================================================
  // GRADE 3 — RELIGIOUS EDUCATION (2 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 3',
    exactTitle: 'Forgiveness & Making Peace',
    storyIntro: 'During breaktime, Samuel accidentally tripped Zuri while chasing a ball. Read how an honest apology and forgiveness kept their friendship stronger than ever!',
    explanation: 'Forgiveness means letting go of anger when someone says sorry sincerely. Making peace through calm words and kindness keeps families, classrooms, and communities united.',
    keyConcepts: [
      'Apologising sincerely ("I am truly sorry") helps heal hurt feelings.',
      'Forgiving brings peace to both your heart and your friendship.'
    ],
    workedExample: {
      scenario: 'Your friend bumped your art drawing by accident and said sorry right away. What is the peacemaker\'s choice?',
      steps: ['Accept the apology calmly, forgive them, and work together to tidy up!'],
      solution: 'Forgive them kindly and restore peace.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Story Quest: Peacemakers on the Pitch',
      instruction: 'Read the playground story and choose the response that builds peace!',
      story: 'During a Grade 3 football match, Samuel tripped Zuri by mistake while running for the ball. Samuel immediately stopped playing, helped Zuri stand up, and said, "I am really sorry, Zuri! Are you okay?" Zuri brushed off her knees, smiled, and said, "Thank you for saying sorry — I forgive you, let\'s keep playing!"',
      question: 'How did Zuri and Samuel turn an accident into a peaceful moment?',
      options: ['Samuel apologised sincerely and Zuri forgave him kindly', 'They shouted at each other all afternoon', 'They stopped talking for a whole week', 'They threw the ball over the fence'],
      correctAnswer: 'Samuel apologised sincerely and Zuri forgave him kindly',
      hint: 'Look at both actions: a sincere apology plus warm forgiveness!'
    },
    knowledgeCheck: {
      question: 'What happens in a classroom when learners practise forgiveness and peaceful dialogue?',
      options: ['Everyone feels safe, respected and united', 'Arguments grow louder every day', 'Friendships break apart', 'Nobody helps one another'],
      correctAnswer: 'Everyone feels safe, respected and united',
      hint: 'Peace and forgiveness build strong, happy classrooms!',
      explanation: 'Practising forgiveness and calm communication creates a respectful, united community.'
    }
  },
  {
    grade: 'Grade 3',
    exactTitle: 'Responsibility in School & Community',
    storyIntro: 'Every Grade 3 pupil is a leader in their own small way! Completing homework on time, keeping desks tidy, and caring for school property show true responsibility.',
    explanation: 'Responsibility means doing your duties reliably without needing constant reminders — at home, in class, and in our neighbourhood.',
    keyConcepts: [
      'School responsibility: caring for books, keeping desks clean, arriving on time.',
      'Community responsibility: protecting shared parks, taps, and helping neighbours.'
    ],
    workedExample: {
      scenario: 'You are the last person leaving the classroom and notice the lights and tap are still on. What does a responsible learner do?',
      steps: ['Switch off the lights and close the tap neatly before walking out!'],
      solution: 'Switch off the lights and turn off the tap.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Responsible Citizen Sorter!',
      instruction: 'Sort each habit into "Responsible Action" or "Irresponsible Action"!',
      buckets: [
        { id: 'resp', label: 'Responsible Action' },
        { id: 'irresp', label: 'Irresponsible Action' }
      ],
      items: [
        { id: 'hw', label: 'Completing homework neatly on time', bucket: 'resp' },
        { id: 'books', label: 'Returning library books in good condition', bucket: 'resp' },
        { id: 'clean', label: 'Picking up litter in the school yard', bucket: 'resp' },
        { id: 'scrib', label: 'Drawing on classroom desks', bucket: 'irresp' },
        { id: 'blame', label: 'Blaming classmates for your own mess', bucket: 'irresp' }
      ],
      hint: 'Taking ownership of your duties and caring for shared spaces shows responsibility!'
    },
    knowledgeCheck: {
      question: 'Which pupil is showing genuine responsibility at school?',
      options: ['Amina checks her timetable and packs her own books every evening', 'Tom hides broken school equipment', 'Ben leaves his litter under another desk', 'Sam never returns borrowed library books'],
      correctAnswer: 'Amina checks her timetable and packs her own books every evening',
      hint: 'Responsible learners take ownership of their own preparation and duties!',
      explanation: 'Preparing your own school supplies responsibly shows maturity and reliability.'
    }
  },

  // ===========================================================================
  // GRADE 4 — MATHEMATICS (6 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 4',
    exactTitle: 'Place Value & Rounding up to 10,000',
    storyIntro: 'Amani is counting visitors at Nairobi National Park — 4,682 guests this week! Let\'s master four-digit place value and rounding to the nearest 10 and 100.',
    explanation: 'A four-digit number has Thousands, Hundreds, Tens, and Ones (e.g. 4,682 = 4,000 + 600 + 80 + 2). When rounding, look at the digit to the right: 5 or more rounds UP, 4 or less rounds DOWN!',
    keyConcepts: [
      'Rule of 5: if the next digit is 5, 6, 7, 8, or 9 -> round UP; if 0–4 -> round DOWN.',
      '4,682 rounded to the nearest 100 is 4,700 (because the Tens digit 8 ≥ 5).'
    ],
    workedExample: {
      scenario: 'Round 2,340 to the nearest 100.',
      steps: ['Look at the Tens digit: 4.', 'Since 4 < 5, round down -> 2,300!'],
      solution: '2,300.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Amani\'s Rounding to the Nearest 100 Lab!',
      instruction: 'Match each 4-digit number on the left to its correct value rounded to the nearest 100!',
      pairs: [
        { left: '4,682 (nearest 100)', right: '4,700' },
        { left: '2,340 (nearest 100)', right: '2,300' },
        { left: '7,850 (nearest 100)', right: '7,900' },
        { left: '9,129 (nearest 100)', right: '9,100' }
      ],
      hint: 'Check the Tens digit! 50 or above rounds UP to the next hundred; below 50 rounds DOWN!'
    },
    knowledgeCheck: {
      question: 'What is 5,468 rounded to the nearest 100?',
      options: ['5,500', '5,400', '5,000', '5,470'],
      correctAnswer: '5,500',
      hint: 'Look at the Tens digit (6). Since 6 ≥ 5, round the Hundreds digit up from 4 to 5!',
      explanation: 'Because 68 is closer to 100 than 0, 5,468 rounds up to 5,500.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Multi-Digit Multiplication Challenges',
    storyIntro: 'Amani\'s school ordered 6 boxes with 24 storybooks in each box! Splitting a number into Tens and Ones (20 + 4) makes multiplying big numbers fast and clean.',
    explanation: 'To multiply 24 × 6, split 24 into 20 + 4: multiply 20 × 6 = 120, multiply 4 × 6 = 24, then add 120 + 24 = 144!',
    keyConcepts: [
      'Partitioning trick: 35 × 4 = (30 × 4) + (5 × 4) = 120 + 20 = 140.',
      'Multiply Ones first, carry Tens cleanly when using column multiplication.'
    ],
    workedExample: {
      scenario: 'Multiply 34 × 3.',
      steps: ['30 × 3 = 90.', '4 × 3 = 12.', '90 + 12 = 102!'],
      solution: '102.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Amani\'s Partition & Multiply Match!',
      instruction: 'Match each multi-digit multiplication problem on the left to its exact product on the right!',
      pairs: [
        { left: '24 × 6', right: '144' },
        { left: '35 × 4', right: '140' },
        { left: '18 × 5', right: '90' },
        { left: '42 × 3', right: '126' }
      ],
      hint: 'Split each 2-digit number into Tens + Ones, multiply both parts, and add!'
    },
    knowledgeCheck: {
      question: 'A farmer packs 25 avocados in each of 5 crates. How many avocados in total?',
      options: ['125 avocados', '105 avocados', '30 avocados', '150 avocados'],
      correctAnswer: '125 avocados',
      hint: 'Split 25 into 20 + 5: (20 × 5) + (5 × 5)!',
      explanation: '25 × 5 = 100 + 25 = 125 avocados.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Division with Equal Groups & Remainders',
    storyIntro: 'Amani has 26 mangoes to pack into bags of 4! Six full bags take 24 mangoes — and 2 extra mangoes are left over as the REMAINDER!',
    explanation: 'When a total does not divide evenly, the leftover amount is called the remainder (r). Example: 26 ÷ 4 = 6 remainder 2 (since 6 × 4 = 24, and 26 − 24 = 2). The remainder is ALWAYS smaller than the divisor!',
    keyConcepts: [
      'Find the largest multiple of the divisor that fits inside the total.',
      'Remainder = Total − (Quotient × Divisor), and remainder < divisor.'
    ],
    workedExample: {
      scenario: 'Find 19 ÷ 5.',
      steps: ['3 × 5 = 15 (fits inside 19; 4 × 5 = 20 is too big).', '19 − 15 = 4 left over.', 'Answer: 3 r 4!'],
      solution: '3 remainder 4.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Division & Remainders Lab!',
      instruction: 'Match each division problem on the left with its exact quotient and remainder on the right!',
      pairs: [
        { left: '26 ÷ 4', right: '6 remainder 2' },
        { left: '19 ÷ 5', right: '3 remainder 4' },
        { left: '29 ÷ 3', right: '9 remainder 2' },
        { left: '38 ÷ 6', right: '6 remainder 2' }
      ],
      hint: 'Multiply quotient × divisor and add the remainder to check if you get back the original number!'
    },
    knowledgeCheck: {
      question: 'What is 23 ÷ 4?',
      options: ['5 remainder 3', '6 remainder 1', '4 remainder 7', '5 remainder 2'],
      correctAnswer: '5 remainder 3',
      hint: '4 × 5 = 20, and 23 − 20 = 3!',
      explanation: '23 ÷ 4 = 5 with 3 left over (5 remainder 3).'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Equivalent & Adding Like Fractions',
    storyIntro: 'Amani ate 2/8 of a pizza and her sister ate 3/8! When fractions have the same bottom number (denominator), adding them is super clear — and 4/8 equals 1/2!',
    explanation: 'Equivalent fractions represent the same amount (1/2 = 2/4 = 4/8). When adding like fractions (same denominator), add ONLY the numerators and keep the denominator the same: 2/8 + 3/8 = 5/8.',
    keyConcepts: [
      'Equivalent fractions: multiply or divide top & bottom by the same number (1/2 = 2/4 = 3/6).',
      'Adding like fractions: 2/7 + 3/7 = 5/7 (never add the denominators!).'
    ],
    workedExample: {
      scenario: 'Add 2/6 + 1/6 and simplify.',
      steps: ['Add numerators: 2 + 1 = 3.', 'Keep denominator 6 -> 3/6.', '3/6 is equivalent to 1/2!'],
      solution: '3/6 = 1/2.'
    },
    interactiveActivity: {
      type: 'fraction-lab',
      title: 'Amani\'s Equivalent Fraction Bar (4/8 = 1/2)',
      instruction: 'Shade enough eighth-pieces to show a fraction equivalent to 1/2 (4/8)!',
      totalParts: 8,
      targetShaded: 4,
      fractionLabel: '4/8 (= 1/2)',
      hint: 'Half of 8 equal parts is 4 parts -> shade 4 tiles!'
    },
    knowledgeCheck: {
      question: 'What is 2/9 + 5/9?',
      options: ['7/9', '7/18', '3/9', '10/9'],
      correctAnswer: '7/9',
      hint: 'Add the top numbers (2 + 5) and keep the bottom number (9) unchanged!',
      explanation: '2/9 + 5/9 = (2 + 5)/9 = 7/9.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Perimeter of Squares & Rectangles',
    storyIntro: 'Amani is building a wooden fence all the way around her rectangular rabbit pen (length 8 m, width 5 m)! The total distance around the outside edge is called the PERIMETER.',
    explanation: 'Perimeter is the total distance around the outside of a 2D shape. For a square of side s: P = 4 × s. For a rectangle of length L and width W: P = L + W + L + W = 2 × (L + W).',
    keyConcepts: [
      'Square perimeter = 4 × side length.',
      'Rectangle perimeter = 2 × (Length + Width).'
    ],
    workedExample: {
      scenario: 'Find the perimeter of a rectangular garden 10 m long and 4 m wide.',
      steps: ['Add all 4 sides: 10 + 4 + 10 + 4.', '= 28 m!'],
      solution: '28 m.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Amani\'s Fence Perimeter Calculator!',
      instruction: 'Match each shape on the left with its exact perimeter on the right!',
      pairs: [
        { left: 'Square with side 6 cm', right: '24 cm' },
        { left: 'Rectangle: length 8 m, width 5 m', right: '26 m' },
        { left: 'Rectangle: length 10 m, width 4 m', right: '28 m' },
        { left: 'Square with side 9 m', right: '36 m' }
      ],
      hint: 'Remember to add ALL FOUR sides around the outside!'
    },
    knowledgeCheck: {
      question: 'A square school plot has each side measuring 12 m. What is its perimeter?',
      options: ['48 m', '24 m', '144 m', '36 m'],
      correctAnswer: '48 m',
      hint: 'A square has 4 equal sides: 12 + 12 + 12 + 12!',
      explanation: 'Perimeter = 4 × 12 m = 48 m.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Mass (kg & g) and Telling Time',
    storyIntro: 'At the market, Amani weighs a 2 kg sack of maize flour (2,000 grams!) and checks her watch — 15 minutes past 3 is "quarter past 3"!',
    explanation: '1 kilogram (kg) equals 1,000 grams (g), so 1/2 kg = 500 g and 1/4 kg = 250 g. On a clock, 1 hour = 60 minutes, quarter past = :15, half past = :30, and quarter to = :45.',
    keyConcepts: [
      '1 kg = 1,000 g; 1/2 kg = 500 g; 1/4 kg = 250 g.',
      '1 hour = 60 minutes; quarter hour = 15 minutes.'
    ],
    workedExample: {
      scenario: 'How many grams are in 3 kg of sugar?',
      steps: ['1 kg = 1,000 g.', '3 × 1,000 g = 3,000 g!'],
      solution: '3,000 g.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Mass & Time Conversion Match!',
      instruction: 'Match each measurement on the left with its exact equivalent on the right!',
      pairs: [
        { left: '1 kilogram (1 kg)', right: '1,000 grams (1,000 g)' },
        { left: 'Half a kilogram (1/2 kg)', right: '500 grams (500 g)' },
        { left: 'Quarter past 4', right: '4:15' },
        { left: 'Quarter to 7', right: '6:45' }
      ],
      hint: '1 kg = 1,000 g; quarter past = :15; quarter to 7 means 15 minutes before 7 (6:45)!'
    },
    knowledgeCheck: {
      question: 'A packet of rice weighs 2 kg and 500 g. What is its total mass in grams?',
      options: ['2,500 g', '250 g', '2,050 g', '700 g'],
      correctAnswer: '2,500 g',
      hint: '2 kg = 2,000 g; now add 500 g!',
      explanation: 'Since 1 kg equals 1,000 g, 2 kg is 2,000 g. Adding 500 g gives 2,000 g + 500 g = 2,500 g.'
    }
  },

  // ===========================================================================
  // GRADE 4 — ENGLISH (5 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 4',
    exactTitle: 'Reading Passages & Inference Clues',
    storyIntro: 'Be a Reading Detective with Amani! Sometimes authors don\'t state everything directly — instead they drop clever clues so you can INFER what is happening!',
    explanation: 'Making an inference means combining clues in the story with what you already know to figure out an unstated idea (for example, wet boots + dark clouds + raincoat -> it was raining!).',
    keyConcepts: [
      'Clues from the text + Your own knowledge = Smart Inference!',
      'Always back up your inference with evidence from the passage.'
    ],
    workedExample: {
      scenario: 'Text: "Wanjiru shivered, rubbed her palms together, and zipped her thick fleece jacket." What can you infer about the weather?',
      steps: ['Shivering and wearing a thick jacket are clues of cold air!'],
      solution: 'It is very cold.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Inference Detective: The Dusty Football Boots',
      instruction: 'Read Amani\'s mystery paragraph and use the clues to infer the right conclusion!',
      story: 'When Kipchoge stepped through the doorway, his jersey was soaked with sweat, red murram dust covered his socks, and he held a shiny gold medal around his neck while grinning from ear to ear. "You won first place in the cross-country race!" cheered his mother.',
      question: 'Which clue best shows Kipchoge had just finished an outdoor running race?',
      options: ['Sweat-soaked jersey, red dust on socks, and a gold medal', 'He was carrying a wet umbrella', 'He was wearing school pyjamas', 'He was holding a cooking pot'],
      correctAnswer: 'Sweat-soaked jersey, red dust on socks, and a gold medal',
      hint: 'Combine all three physical clues the author described!'
    },
    knowledgeCheck: {
      question: 'If a story says "The classroom fell silent and every learner stared down at their test paper", what can you infer is happening?',
      options: ['An examination or quiz is taking place', 'A noisy birthday party has started', 'Lunch break just began', 'The school bus arrived'],
      correctAnswer: 'An examination or quiz is taking place',
      hint: 'Silent room + staring at test papers = ?',
      explanation: 'Silence and focused attention on test papers strongly indicate a quiz or exam.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Collective Nouns & Word Families',
    storyIntro: 'In Maasai Mara, Amani saw a PRIDE of lions, a HERD of elephants, and a FLOCK of birds! Collective nouns name a whole group with one special word.',
    explanation: 'A collective noun names a group of people, animals, or things treated as one unit: a pride of lions, a herd of cattle, a flock of birds, a swarm of bees, a bouquet of flowers, a team of players.',
    keyConcepts: [
      'Animals: pride of lions, herd of cows/elephants, flock of birds, swarm of bees.',
      'People & Things: team of players, choir of singers, bunch of keys.'
    ],
    workedExample: {
      scenario: 'What is the collective noun for a group of bees?',
      steps: ['Bees fly together in a busy swarm -> a swarm of bees!'],
      solution: 'A swarm of bees.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Maasai Mara Collective Nouns Match!',
      instruction: 'Match each collective noun on the left with the group it names on the right!',
      pairs: [
        { left: 'A pride of...', right: 'Lions' },
        { left: 'A herd of...', right: 'Elephants' },
        { left: 'A swarm of...', right: 'Bees' },
        { left: 'A choir of...', right: 'Singers' }
      ],
      hint: 'Think of Kenyan wildlife and school music groups!'
    },
    knowledgeCheck: {
      question: 'Choose the correct collective noun: "We watched a ___ of sheep grazing near Naivasha."',
      options: ['flock', 'pride', 'swarm', 'bouquet'],
      correctAnswer: 'flock',
      hint: 'Both birds and sheep move together in a...?',
      explanation: 'A group of sheep (or birds) is called a flock.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Adverbs of Manner & Time (-ly)',
    storyIntro: 'Amani ran QUICKLY, spoke POLITELY, and arrived EARLY! Adverbs describe verbs — telling us HOW (manner) or WHEN (time) an action happens.',
    explanation: 'Adverbs of manner tell HOW an action is done and often end in "-ly" (carefully, bravely, softly). Adverbs of time tell WHEN it happened (yesterday, soon, early, tomorrow).',
    keyConcepts: [
      'Adverbs of Manner (HOW?): neatly, quickly, quietly, bravely.',
      'Adverbs of Time (WHEN?): today, yesterday, early, soon.'
    ],
    workedExample: {
      scenario: 'Turn the adjective "careful" into an adverb of manner.',
      steps: ['Add "-ly" -> carefully ("Amani poured the water carefully").'],
      solution: 'carefully.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Manner (HOW?) vs. Time (WHEN?) Adverb Sorter!',
      instruction: 'Sort each adverb into Adverbs of Manner (HOW) or Adverbs of Time (WHEN)!',
      buckets: [
        { id: 'manner', label: 'Manner (HOW?)' },
        { id: 'time', label: 'Time (WHEN?)' }
      ],
      items: [
        { id: 'neat', label: 'neatly', bucket: 'manner' },
        { id: 'brave', label: 'bravely', bucket: 'manner' },
        { id: 'soft', label: 'softly', bucket: 'manner' },
        { id: 'yest', label: 'yesterday', bucket: 'time' },
        { id: 'early', label: 'early', bucket: 'time' },
        { id: 'tom', label: 'tomorrow', bucket: 'time' }
      ],
      hint: 'Words telling HOW someone did something (-ly) = Manner; words telling WHEN = Time!'
    },
    knowledgeCheck: {
      question: 'Identify the adverb of manner in: "The nurse treated the injured child gently."',
      options: ['gently', 'nurse', 'injured', 'child'],
      correctAnswer: 'gently',
      hint: 'Ask: HOW did the nurse treat the child?',
      explanation: '"Gently" tells us HOW the action was performed, making it an adverb of manner.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Present Continuous & Past Tense Accuracy',
    storyIntro: 'Right now Amani IS WRITING her science report, and yesterday she WENT to the library! Matching verb tense to time clues makes your English crystal clear.',
    explanation: 'Use Present Continuous (am/is/are + -ing) for actions happening RIGHT NOW ("She is reading"). Use Simple Past for finished actions in the past ("She went", "They played").',
    keyConcepts: [
      'Right now / currently -> am / is / are + verb-ing.',
      'Yesterday / last week -> simple past (walked, wrote, went, ate).'
    ],
    workedExample: {
      scenario: 'Complete: "Right now, the Grade 4 pupils ___ (plant) seedlings."',
      steps: ['"Right now" = Present Continuous; "pupils" = plural -> "are planting"!'],
      solution: 'are planting.'
    },
    interactiveActivity: {
      type: 'word-builder',
      mode: 'sentence',
      title: 'Amani\'s Tense Builder!',
      instruction: 'Arrange the words in exact order to build a Present Continuous sentence!',
      targetWord: 'The learners are planting trees now.',
      tiles: ['trees', 'The', 'now.', 'are', 'learners', 'planting'],
      hint: 'Start with "The learners", then "are planting", then "trees now."!'
    },
    knowledgeCheck: {
      question: 'Choose the correct past tense verb: "Last Saturday, our class ___ the Nairobi Railway Museum."',
      options: ['visited', 'is visiting', 'visiting', 'visits'],
      correctAnswer: 'visited',
      hint: '"Last Saturday" is a finished time in the past!',
      explanation: 'Simple past tense "visited" matches the past time clue "Last Saturday".'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Guided Paragraph Writing',
    storyIntro: 'Amani is writing a composition for the school magazine! Great compositions plan their ideas first, write clear linked paragraphs, and proofread spelling and punctuation.',
    explanation: 'Effective guided writing follows 4 stages: (1) Brainstorm ideas, (2) Write a clear Topic Sentence + vivid details, (3) Connect sentences with transition words (First, Next, Finally), and (4) Edit spelling & punctuation.',
    keyConcepts: [
      'Transition words (First, Then, Next, Finally) guide readers smoothly.',
      'Always proofread capital letters, commas, full stops, and verb tenses!'
    ],
    workedExample: {
      scenario: 'Which transition word introduces the final event of a story?',
      steps: ['"First" starts, "Next" continues, "Finally" concludes!'],
      solution: 'Finally.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Amani\'s Guided Writing Process!',
      instruction: 'Put the four stages of writing an outstanding Grade 4 paragraph in order!',
      correctOrder: [
        '1. Plan your main idea and 3 supporting details',
        '2. Draft a clear opening Topic Sentence',
        '3. Write vivid middle sentences using First, Next and Finally',
        '4. Proofread spelling, capital letters and punctuation'
      ],
      hint: 'Plan first, write the topic sentence, add vivid details, and proofread last!'
    },
    knowledgeCheck: {
      question: 'Why should writers ALWAYS proofread their paragraph before submitting?',
      options: ['To spot and correct spelling, grammar and punctuation errors', 'To erase the whole story', 'To remove all full stops', 'To make sentences shorter than two words'],
      correctAnswer: 'To spot and correct spelling, grammar and punctuation errors',
      hint: 'Proofreading polishes a good draft into an excellent final piece!',
      explanation: 'Proofreading catches spelling, tense, and punctuation slips before sharing your work.'
    }
  },

  // ===========================================================================
  // GRADE 4 — KISWAHILI (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 4',
    exactTitle: 'Ngeli ya LI-YA (embe -> maembe)',
    storyIntro: 'Amani yuko sokoni akinunua embe moja tamu — na maembe matano kwa familia! Nomino za ngeli ya LI-YA huchukua kiambishi "li-" katika umoja na "ya-" katika wingi.',
    explanation: 'Katika ngeli ya LI-YA, wingi mara nyingi huanza na "ma-" (embe -> maembe, jani -> majani, gari -> magari, tunda -> matunda), na vitenzi hutumia "li-" (umoja) na "ya-" (wingi): "Embe limeiva" -> "Maembe yameiva".',
    keyConcepts: [
      'Umoja (LI): Embe limeiva. Gari linakwenda. Tunda ni tamu.',
      'Wingi (YA): Maembe yameiva. Magari yanakwenda. Matunda ni matamu.'
    ],
    workedExample: {
      scenario: 'Badilisha kwenda wingi: "Jani limeanguka."',
      steps: ['Jani -> Majani.', 'limeanguka -> yameanguka!'],
      solution: 'Majani yameanguka.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Ngeli ya LI-YA: Umoja na Wingi!',
      instruction: 'Oanisha sentensi ya umoja (LI-) na wingi wake sahihi (YA-)!',
      pairs: [
        { left: 'Embe limeiva', right: 'Maembe yameiva' },
        { left: 'Jani limeanguka', right: 'Majani yameanguka' },
        { left: 'Gari linakwenda', right: 'Magari yanakwenda' },
        { left: 'Tunda limeliwa', right: 'Matunda yameliwa' }
      ],
      hint: 'Katika wingi, "li-" hubadilika kuwa "ya-" na nomino huchukua "ma-"!'
    },
    knowledgeCheck: {
      question: 'Chagua wingi sahihi wa: "Shamba letu lina mahindi mengi."',
      options: ['Mashamba yetu yana mahindi mengi.', 'Mashamba letu lina mahindi mengi.', 'Shamba yetu zina mahindi mengi.', 'Vishamba vyetu vina mahindi mengi.'],
      correctAnswer: 'Mashamba yetu yana mahindi mengi.',
      hint: 'Shamba -> Mashamba, letu -> yetu, lina -> yana!',
      explanation: 'Katika ngeli ya LI-YA, wingi ni "Mashamba yetu yana mahindi mengi."'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Ngeli ya A-WA na Upatanisho',
    storyIntro: 'Ngeli ya A-WA inahusu viumbe vyote vyenye uhai — watu, wanyama, ndege na samaki! Angalia jinsi umoja hutumia "a-" na wingi "wa-".',
    explanation: 'Nomino za viumbe hai (mtoto, mwalimu, simba, ndege, samaki) huingia katika ngeli ya A-WA. Umoja hutumia "a-" ("Simba anakimbia") na wingi hutumia "wa-" ("Simba wanakimbia").',
    keyConcepts: [
      'Hata kama nomino haibadiliki (kama "simba" au "ndege"), kitenzi hubadilika: anakimbia -> wanakimbia!',
      'Mwalimu anafundisha -> Walimu wanafundisha.'
    ],
    workedExample: {
      scenario: 'Andika wingi wa: "Ndege anaruka angani."',
      steps: ['Ndege (wingi) hubaki "Ndege".', 'anaruka -> wanaruka!'],
      solution: 'Ndege wanaruka angani.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Amani: Ngeli ya A-WA (Umoja vs. Wingi)',
      instruction: 'Panga kila sentensi katika kikapu cha Umoja (a-) au Wingi (wa-)!',
      buckets: [
        { id: 'umoja', label: 'Umoja (a-)' },
        { id: 'wingi', label: 'Wingi (wa-)' }
      ],
      items: [
        { id: 'u1', label: 'Mwalimu anafundisha', bucket: 'umoja' },
        { id: 'u2', label: 'Ng\'ombe anakula nyasi', bucket: 'umoja' },
        { id: 'u3', label: 'Samaki anaogelea', bucket: 'umoja' },
        { id: 'w1', label: 'Walimu wanafundisha', bucket: 'wingi' },
        { id: 'w2', label: 'Ng\'ombe wanakula nyasi', bucket: 'wingi' },
        { id: 'w3', label: 'Ndege wanaruka angani', bucket: 'wingi' }
      ],
      hint: 'Angalia kiambishi cha kitenzi: "a-" = mmoja (Umoja), "wa-" = wengi (Wingi)!'
    },
    knowledgeCheck: {
      question: 'Sentensi ipi ina upatanisho sahihi wa ngeli ya A-WA?',
      options: ['Twiga mrefu anakula majani.', 'Twiga mrefu inakula majani.', 'Twiga mrefu linakula majani.', 'Twiga mrefu kinakula majani.'],
      correctAnswer: 'Twiga mrefu anakula majani.',
      hint: 'Twiga ni mnyama hai — hutumia ngeli ya A-WA ("anakula")!',
      explanation: 'Wanyama wote hutumia upatanisho wa A-WA: "Twiga mrefu anakula majani."'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Kusoma Kifungu na Kujibu Maswali',
    storyIntro: 'Soma kifungu cha Amani kuhusu umuhimu wa upanzi wa miti nchini Kenya, kisha ujibu maswali ya ufahamu kwa usahihi!',
    explanation: 'Katika ufahamu wa Darasa la 4, tambua wazo kuu la kifungu, sababu za matukio, na maana ya msamiati mpya kama "mmomonyoko wa udongo" na "mazingira".',
    keyConcepts: [
      'Mazingira = vitu vyote vinavyotuzunguka (hewa, maji, miti, ardhi).',
      'Soma swali kwa makini kabla ya kuchagua jibu.'
    ],
    workedExample: {
      scenario: 'Neno "mazingira" lina maana gani?',
      steps: ['Mazingira ni hali na vitu vyote vinavyotuzunguka kama miti, mito na hewa.'],
      solution: 'Vitu vyote vinavyotuzunguka.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Ufahamu: Siku ya Upanzi wa Miti Shuleni',
      instruction: 'Soma kifungu kwa makini kisha chagua jibu sahihi!',
      story: 'Kila muhula wa pili, wanafunzi wa Darasa la Nne huadhimisha Siku ya Mazingira kwa kupanda miche mia mbili ya miti ya kiasili kuzunguka uwanja wa shule. Mwalimu Mkuu aliwaeleza kuwa mizizi ya miti hushikilia udongo imara ili mvua isisababishe mmomonyoko, na majani hutoa hewa safi ya oksijeni.',
      question: 'Kwa mujibu wa kifungu, mizizi ya miti husaidia vipi ardhi?',
      options: ['Hushikilia udongo imara kuzuia mmomonyoko', 'Huchoma nyasi zote', 'Hufanya mvua iache kunyesha', 'Hubadilisha udongo kuwa plastiki'],
      correctAnswer: 'Hushikilia udongo imara kuzuia mmomonyoko',
      hint: 'Tazama sentensi ya pili: "mizizi ya miti hushikilia..."!'
    },
    knowledgeCheck: {
      question: 'Wanafunzi wa Darasa la Nne walipanda miche mingapi ya miti?',
      options: ['Miche 200', 'Miche 20', 'Miche 50', 'Miche 10'],
      correctAnswer: 'Miche 200',
      hint: '"Mia mbili" ni nambari gani?',
      explanation: 'Katika Kiswahili, "mia" ni 100 na "mbili" ni 2, kwa hivyo "mia mbili" ni 200.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Methali za Maadili na Insha Fupi',
    storyIntro: 'Kuandika insha nzuri ya Kiswahili huanza na kichwa bora, aya zenye mtiririko, na methali yenye maadili kama "Mtaka cha mvunguni sharti ainame"!',
    explanation: 'Methali za bidii na maadili hupamba insha na kuonyesha ufasaha wa lugha. Insha fupi ina sehemu tatu: Utangulizi, Mwili (aya zenye maelezo), na Hitimisho.',
    keyConcepts: [
      'Mtaka cha mvunguni sharti ainame -> Mafanikio yanahitaji bidii.',
      'Muundo wa insha: Kichwa -> Utangulizi -> Mwili -> Hitimisho.'
    ],
    workedExample: {
      scenario: 'Methali "Bidii hulipa" inafaa insha ya mada gani?',
      steps: ['Inafaa insha kuhusu kufanya kazi kwa bidii na kufaulu masomoni!'],
      solution: 'Insha kuhusu mafanikio kupitia bidii.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Panga Muundo wa Insha Bora ya Kiswahili!',
      instruction: 'Panga hatua nne za kuandika insha fupi ya Kiswahili kuanzia mwanzo hadi mwisho!',
      correctOrder: [
        '1. Andika kichwa cha insha kwa herufi kubwa katikati',
        '2. Andika aya ya utangulizi inayotambulisha mada',
        '3. Eleza matukio na hoja katika aya za mwili ukitumia methali',
        '4. Malizia kwa hitimisho fupi lenye funzo na kagua tahajia'
      ],
      hint: 'Kichwa kwanza, kisha utangulizi, mwili wa insha, na hitimisho mwishoni!'
    },
    knowledgeCheck: {
      question: 'Methali "Mtaka cha mvunguni sharti ainame" inahimiza sifa gani?',
      options: ['Kufanya bidii ili kupata mafanikio', 'Uvivu na kusubiri bila kufanya kazi', 'Kutoroka shule', 'Kugombana na marafiki'],
      correctAnswer: 'Kufanya bidii ili kupata mafanikio',
      hint: 'Ili uchukue kitu chini ya kitanda (mvunguni), lazima ujishughulishe na kuinama!',
      explanation: 'Methali hii inafundisha kuwa mafanikio huja kwa kujituma na bidii.'
    }
  },

  // ===========================================================================
  // GRADE 4 — SCIENCE AND TECHNOLOGY (5 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 4',
    exactTitle: 'Human Digestive System Pathway',
    storyIntro: 'Follow a bite of chapati and beans on its amazing journey through the human body with Amani! Every organ has a specialised job.',
    explanation: 'Digestion breaks food into tiny nutrients the body absorbs. Food enters the Mouth (chewing + saliva), travels down the Oesophagus (gullet), churns with acid in the Stomach, absorbs nutrients in the Small Intestine, absorbs water in the Large Intestine, and undigested waste exits via the Rectum/Anus.',
    keyConcepts: [
      'Order: Mouth -> Oesophagus -> Stomach -> Small Intestine -> Large Intestine.',
      'Most nutrient absorption happens in the Small Intestine!'
    ],
    workedExample: {
      scenario: 'Which organ carries chewed food from the mouth down to the stomach?',
      steps: ['The muscular food tube connecting mouth and stomach is the oesophagus (gullet).'],
      solution: 'Oesophagus (gullet).'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Trace the Digestive System Pathway!',
      instruction: 'Put the four key digestive organs in exact order from the moment you take a bite!',
      correctOrder: [
        '1. Mouth (teeth chew food & mix with saliva)',
        '2. Oesophagus (gullet pushes food downward)',
        '3. Stomach (churns food with digestive juices)',
        '4. Small Intestine (absorbs nutrients into blood)'
      ],
      hint: 'Start at the Mouth where chewing begins, travel down the Oesophagus to the Stomach, and end at the Small Intestine!'
    },
    knowledgeCheck: {
      question: 'In which organ of the human digestive system are most digested nutrients absorbed into the bloodstream?',
      options: ['Small intestine', 'Oesophagus', 'Windpipe', 'Lungs'],
      correctAnswer: 'Small intestine',
      hint: 'It comes right after the stomach and has millions of tiny absorbing folds!',
      explanation: 'The small intestine completes digestion and absorbs nutrients into the blood.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Vertebrates, Invertebrates & Plant Groups',
    storyIntro: 'Amani is classifying Kenyan wildlife at the museum! Animals WITH a backbone (like lions, frogs, and eagles) are Vertebrates; animals WITHOUT a backbone (like butterflies and snails) are Invertebrates.',
    explanation: 'Vertebrates have an internal backbone (5 groups: mammals, birds, reptiles, amphibians, fish). Invertebrates have no backbone (insects, spiders, snails, earthworms).',
    keyConcepts: [
      'Vertebrates (with backbone): Cow, Eagle, Tilapia Fish, Frog, Lizard.',
      'Invertebrates (no backbone): Butterfly, Ant, Snail, Spider, Earthworm.'
    ],
    workedExample: {
      scenario: 'Is a tilapia fish from Lake Victoria a vertebrate or an invertebrate?',
      steps: ['A fish has a clear spine / backbone inside -> Vertebrate!'],
      solution: 'Vertebrate.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Amani\'s Vertebrate vs. Invertebrate Lab!',
      instruction: 'Sort each Kenyan animal into Vertebrates (Has Backbone) or Invertebrates (No Backbone)!',
      buckets: [
        { id: 'vert', label: 'Vertebrates (Backbone)' },
        { id: 'invert', label: 'Invertebrates (No Backbone)' }
      ],
      items: [
        { id: 'til', label: 'Tilapia Fish', bucket: 'vert' },
        { id: 'eag', label: 'Fish Eagle', bucket: 'vert' },
        { id: 'frog', label: 'Green Tree Frog', bucket: 'vert' },
        { id: 'but', label: 'Monarch Butterfly', bucket: 'invert' },
        { id: 'snl', label: 'Garden Snail', bucket: 'invert' },
        { id: 'spid', label: 'Weaver Spider', bucket: 'invert' }
      ],
      hint: 'Fish, birds, frogs, reptiles, and mammals all have backbones (Vertebrates)!'
    },
    knowledgeCheck: {
      question: 'Which animal is an INVERTEBRATE (has NO backbone)?',
      options: ['Earthworm', 'Zebra', 'Crocodile', 'Ostrich'],
      correctAnswer: 'Earthworm',
      hint: 'Zebras, crocodiles, and ostriches all have internal skeletons with backbones!',
      explanation: 'An earthworm has a soft body with no backbone, making it an invertebrate.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Floating, Sinking & Properties of Matter',
    storyIntro: 'Splash! Amani drops a dry wooden cork and a heavy iron nail into a basin of water. Why does the wood stay on top while the nail drops straight to the bottom?',
    explanation: 'Objects that stay on the surface of water are floaters (dry wood, plastic bottle cap, leaf, cork). Objects that drop to the bottom are sinkers (stone, iron nail, metal coin, glass marble). Shape also matters — steel ships float because their hollow hull traps air!',
    keyConcepts: [
      'Material & density determine floating vs. sinking.',
      'A solid lump of clay sinks, yet shaping that same clay into a hollow boat makes it float!'
    ],
    workedExample: {
      scenario: 'Predict whether a dry wooden pencil floats or sinks in water.',
      steps: ['Dry wood is less dense than water -> it floats!'],
      solution: 'It floats.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Amani\'s Float or Sink Water Lab!',
      instruction: 'Test your science prediction — sort each item into Floats on Water or Sinks in Water!',
      buckets: [
        { id: 'float', label: 'Floats on Water' },
        { id: 'sink', label: 'Sinks in Water' }
      ],
      items: [
        { id: 'cork', label: 'Dry Wooden Cork', bucket: 'float' },
        { id: 'cap', label: 'Empty Plastic Bottle Cap', bucket: 'float' },
        { id: 'leaf', label: 'Dry Mango Leaf', bucket: 'float' },
        { id: 'nail', label: 'Iron Nail', bucket: 'sink' },
        { id: 'pebble', label: 'Smooth River Stone', bucket: 'sink' },
        { id: 'coin', label: 'Metal Coin', bucket: 'sink' }
      ],
      hint: 'Dry wood, leaves, and sealed plastic float; dense stone and solid metal sink!'
    },
    knowledgeCheck: {
      question: 'How can a lump of modelling clay that normally SINKS be made to FLOAT in water?',
      options: ['Shape it into a wide hollow boat so it traps air', 'Roll it into a tighter heavy ball', 'Tie a stone to it', 'Freeze it in ice'],
      correctAnswer: 'Shape it into a wide hollow boat so it traps air',
      hint: 'Think of how giant steel cargo ships float in Mombasa harbour!',
      explanation: 'Shaping clay into a hollow boat displaces more water and traps air, allowing it to float.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Sources of Light & Shadows',
    storyIntro: 'Switch on Amani\'s torch in a dark room! Light travels in straight lines — when an opaque object blocks light, a dark SHADOW forms behind it.',
    explanation: 'Natural light sources include the Sun, stars, and fireflies; artificial sources include LED bulbs, torches, and candles. Transparent materials (clear glass) let light pass through; translucent (frosted glass) let some light through; opaque (wood, metal) block light completely and cast sharp shadows!',
    keyConcepts: [
      'Light travels in straight lines.',
      'Opaque objects block light and form shadows.'
    ],
    workedExample: {
      scenario: 'Is the Moon a natural source of its own light?',
      steps: ['No! The Moon reflects sunlight — the Sun is the actual light source.'],
      solution: 'No, the Moon reflects light from the Sun.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Light & Materials Explorer!',
      instruction: 'Match each material or concept on the left with how it behaves with light on the right!',
      pairs: [
        { left: 'Clear Window Glass (Transparent)', right: 'Lets almost all light pass straight through' },
        { left: 'Wooden Door (Opaque)', right: 'Blocks all light and forms a dark shadow' },
        { left: 'Frosted Bathroom Glass (Translucent)', right: 'Lets only some blurry light pass through' },
        { left: 'The Sun', right: 'Main natural source of light and warmth on Earth' }
      ],
      hint: 'Transparent = clear view; Translucent = frosted/blurry; Opaque = blocks light completely!'
    },
    knowledgeCheck: {
      question: 'Which object will cast the darkest, clearest shadow when placed in front of a torch?',
      options: ['A solid wooden book', 'Clear window glass', 'Clean air', 'Transparent plastic wrap'],
      correctAnswer: 'A solid wooden book',
      hint: 'Only OPAQUE objects block light completely!',
      explanation: 'A solid wooden book is opaque, so it blocks all light rays and forms a sharp shadow.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Digital Devices & Step-by-Step Coding',
    storyIntro: 'Welcome to Amani\'s Coding Club! Computers and tablets follow exact step-by-step instructions called ALGORITHMS — one mixed-up step and the robot walks into a wall!',
    explanation: 'Digital devices (desktops, laptops, tablets, smartphones) use input devices (keyboard, mouse, touchscreen) to receive instructions, process them, and show results on output devices (screen, speakers, printer). An algorithm is a clear, ordered sequence of steps to solve a problem.',
    keyConcepts: [
      'Input devices send data IN (keyboard, mouse, microphone).',
      'Output devices show results OUT (monitor, speaker, printer).',
      'Algorithm = step-by-step instructions in exact sequence.'
    ],
    workedExample: {
      scenario: 'Is a keyboard an input device or an output device?',
      steps: ['Typing sends letters INTO the computer -> Input device!'],
      solution: 'Input device.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Amani\'s Input vs. Output Device Sorter!',
      instruction: 'Sort each computer part into Input Devices (Data IN) or Output Devices (Results OUT)!',
      buckets: [
        { id: 'in', label: 'Input Devices (IN)' },
        { id: 'out', label: 'Output Devices (OUT)' }
      ],
      items: [
        { id: 'kb', label: 'Keyboard', bucket: 'in' },
        { id: 'mouse', label: 'Computer Mouse', bucket: 'in' },
        { id: 'mic', label: 'Microphone', bucket: 'in' },
        { id: 'mon', label: 'Monitor Screen', bucket: 'out' },
        { id: 'spk', label: 'Speakers', bucket: 'out' },
        { id: 'prt', label: 'Printer', bucket: 'out' }
      ],
      hint: 'Ask: does this send information INTO the computer or bring results OUT to you?'
    },
    knowledgeCheck: {
      question: 'In coding, what is a clear step-by-step set of instructions for a computer to follow called?',
      options: ['An algorithm', 'A shadow', 'A battery', 'A screen saver'],
      correctAnswer: 'An algorithm',
      hint: 'Starts with A — programmers design these before writing code!',
      explanation: 'An algorithm is a precise ordered set of steps used to complete a task or solve a problem.'
    }
  },

  // ===========================================================================
  // GRADE 4 — AGRICULTURE AND NUTRITION (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 4',
    exactTitle: 'Making Organic Compost Manure',
    storyIntro: 'Amani\'s Agriculture Club turns dry maize stalks, kitchen vegetable peels, and wood ash into rich dark "black gold" compost manure for healthy soil!',
    explanation: 'Compost manure is natural plant food made by layering dry organic twigs, green kitchen waste, animal manure, topsoil, and ash in a pit or heap, keeping it moist, and turning it so tiny decomposers turn it into rich humus.',
    keyConcepts: [
      'Compost enriches soil naturally without harmful chemicals.',
      'Sprinkling water and turning the heap gives air and moisture to decomposers.'
    ],
    workedExample: {
      scenario: 'Why should plastic bags NEVER be placed in a compost pit?',
      steps: ['Plastic does not decompose — it pollutes the farm soil!'],
      solution: 'Because plastics do not rot and contaminate the soil.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Build Amani\'s Organic Compost Heap!',
      instruction: 'Put the four steps for making rich compost manure in exact order!',
      correctOrder: [
        '1. Lay dry twigs and maize stalks at the bottom for air flow',
        '2. Add layers of green leaves, vegetable peels, ash and topsoil',
        '3. Sprinkle water lightly so the heap stays damp (not soaked)',
        '4. Turn the heap regularly until it becomes dark, crumbly compost'
      ],
      hint: 'Dry twigs at the base first, organic layers next, light water, then turn until dark compost forms!'
    },
    knowledgeCheck: {
      question: 'Why do Kenyan farmers add organic compost manure to their vegetable beds?',
      options: ['To add natural nutrients and help soil hold moisture', 'To dry out the crops quickly', 'To harden the ground like cement', 'To attract plastic waste'],
      correctAnswer: 'To add natural nutrients and help soil hold moisture',
      hint: 'Healthy fertile soil grows strong, nutritious vegetables!',
      explanation: 'Compost manure boosts soil nutrients, improves structure, and retains moisture naturally.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Container & Kitchen Gardening',
    storyIntro: 'Even without a huge farm, Amani grows fresh spinach and coriander right on her family veranda using recycled sacks, buckets, and tyres!',
    explanation: 'Container gardening grows vegetables in reused sacks, buckets, jerrycans, or tyres filled with fertile loam + compost. Always punch drainage holes at the bottom so excess water escapes and roots do not rot!',
    keyConcepts: [
      'Saves space in urban towns and saves water too!',
      'Drainage holes at the bottom stop waterlogging and root rot.'
    ],
    workedExample: {
      scenario: 'Why must you punch small holes at the bottom of a plastic bucket before planting kale?',
      steps: ['Trapped water drowns plant roots.', 'Drainage holes let extra water escape safely!'],
      solution: 'To allow excess water to drain so roots stay healthy.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Set Up a Veranda Sack Garden!',
      instruction: 'Order the four steps for starting a thriving kitchen container garden!',
      correctOrder: [
        '1. Punch small drainage holes in the bottom of a clean bucket or sack',
        '2. Fill with a rich mix of loam soil and organic compost manure',
        '3. Plant healthy sukuma wiki or spinach seedlings gently',
        '4. Place in a sunny spot and water gently every morning'
      ],
      hint: 'Make drainage holes first, fill with soil mix, plant seedlings, then place in sunshine!'
    },
    knowledgeCheck: {
      question: 'Which advantage makes container gardening especially helpful for families living in towns?',
      options: ['Fresh vegetables can be grown in very small spaces like balconies', 'Plants need zero sunlight', 'Containers never need any soil', 'Vegetables grow in ten minutes'],
      correctAnswer: 'Fresh vegetables can be grown in very small spaces like balconies',
      hint: 'Think of families living in apartments without a big shamba!',
      explanation: 'Container gardens let urban and rural families grow nutritious greens in tiny spaces.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Three Food Groups for Growing Bodies',
    storyIntro: 'Time to build a winning athlete\'s plate with Amani! A balanced meal combines Energy-Giving foods, Body-Building foods, and Protective foods.',
    explanation: 'Every balanced Kenyan meal has 3 groups: Energy-Giving (carbohydrates like ugali, rice, chapati, sweet potatoes), Body-Building (proteins like beans, eggs, fish, milk, ndengu), and Protective (vitamins & minerals from sukuma wiki, mangoes, carrots, oranges).',
    keyConcepts: [
      'Energy-Giving: ugali, potatoes, rice, bananas.',
      'Body-Building: beans, eggs, fish, milk, chicken.',
      'Protective: mangoes, spinach, carrots, oranges, cabbage.'
    ],
    workedExample: {
      scenario: 'Which food group do beans and tilapia fish belong to?',
      steps: ['Beans and fish are rich in proteins that build muscles -> Body-Building!'],
      solution: 'Body-Building foods (Proteins).'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Amani\'s Balanced Kenyan Plate Sorter!',
      instruction: 'Sort each Kenyan food into Energy-Giving, Body-Building, or Protective!',
      buckets: [
        { id: 'energy', label: 'Energy-Giving' },
        { id: 'build', label: 'Body-Building' },
        { id: 'protect', label: 'Protective' }
      ],
      items: [
        { id: 'ugali', label: 'Ugali (Maize Meal)', bucket: 'energy' },
        { id: 'sp', label: 'Sweet Potatoes', bucket: 'energy' },
        { id: 'beans', label: 'Green Grams (Ndengu)', bucket: 'build' },
        { id: 'eggs', label: 'Boiled Eggs', bucket: 'build' },
        { id: 'skuma', label: 'Sukuma Wiki (Kale)', bucket: 'protect' },
        { id: 'mango', label: 'Ripe Mango', bucket: 'protect' }
      ],
      hint: 'Starchy staples = Energy; beans/eggs = Body-Building; fruits & greens = Protective!'
    },
    knowledgeCheck: {
      question: 'Which meal is the BEST example of a balanced Kenyan diet?',
      options: ['Ugali, cooked beans, sukuma wiki and a sliced orange', 'Plain white bread and soda only', 'Chips and sweets only', 'Three bowls of plain rice with nothing else'],
      correctAnswer: 'Ugali, cooked beans, sukuma wiki and a sliced orange',
      hint: 'Check that all THREE groups are present: Energy + Body-Building + Protective!',
      explanation: 'Ugali (energy), beans (body-building), and sukuma wiki + orange (protective) form a complete balanced meal.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Safe Food Washing & Storage',
    storyIntro: 'Fresh fruits and vegetables travel from farms to markets before reaching Amani\'s kitchen. Clean washing and proper storage prevent food poisoning!',
    explanation: 'Wash fruits and vegetables under clean running water BEFORE cutting (so vitamins are not washed away), keep cooked food covered away from flies, and store perishable items like milk in a cool fridge or boiled & covered.',
    keyConcepts: [
      'Wash whole fruits and greens under clean water before chopping.',
      'Keep raw meat separate from ready-to-eat fruits and cover all leftovers.'
    ],
    workedExample: {
      scenario: 'Should you wash sukuma wiki BEFORE or AFTER chopping it finely?',
      steps: ['Washing whole leaves first keeps water-soluble vitamins inside!'],
      solution: 'Wash cleanly BEFORE chopping.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Safe Kitchen Habits Sorter!',
      instruction: 'Sort each kitchen habit into "Safe Food Handling" or "Unsafe (Risk of Germs)"!',
      buckets: [
        { id: 'safe', label: 'Safe Food Handling' },
        { id: 'unsafe', label: 'Unsafe (Risk of Germs)' }
      ],
      items: [
        { id: 'wash', label: 'Washing whole mangoes in clean water', bucket: 'safe' },
        { id: 'cover', label: 'Covering cooked stew with a clean lid', bucket: 'safe' },
        { id: 'dry', label: 'Storing dry maize in cool airtight sacks', bucket: 'safe' },
        { id: 'flies', label: 'Leaving cooked rice uncovered near flies', bucket: 'unsafe' },
        { id: 'wet', label: 'Storing wet damp beans in a closed bag', bucket: 'unsafe' }
      ],
      hint: 'Clean water, dry grain storage, and covered dishes keep germs and mould away!'
    },
    knowledgeCheck: {
      question: 'Why must dry grains like maize and beans be completely dried before storing in sacks?',
      options: ['To prevent dangerous mould and spoilage', 'To make them heavier to carry', 'To turn them into soup', 'To attract insects'],
      correctAnswer: 'To prevent dangerous mould and spoilage',
      hint: 'Moisture inside closed grain sacks allows harmful mould (like aflatoxin) to grow!',
      explanation: 'Properly drying grains stops mould growth and keeps stored food safe for months.'
    }
  },

  // ===========================================================================
  // GRADE 4 — SOCIAL STUDIES (4 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 4',
    exactTitle: 'Eight Compass Directions',
    storyIntro: 'Amani holds a shiny scout compass facing North! Knowing the 4 Cardinal points (N, E, S, W) and 4 Intercardinal points (NE, SE, SW, NW) lets you read any map of Kenya.',
    explanation: 'A compass has 4 main Cardinal points (North, East, South, West — remember "Never Eat Soggy Weetabix" clockwise!) and 4 halfway Intercardinal points: North-East (NE), South-East (SE), South-West (SW), and North-West (NW).',
    keyConcepts: [
      'The Sun rises in the East and sets in the West.',
      'Between North and East lies North-East (NE); between South and West lies South-West (SW).'
    ],
    workedExample: {
      scenario: 'If you stand facing North, which direction is directly to your right?',
      steps: ['Go clockwise from North: N -> E -> S -> W.', 'Directly right of North is East!'],
      solution: 'East.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Amani\'s 8-Point Compass Navigator!',
      instruction: 'Match each compass clue on the left with the exact direction on the right!',
      pairs: [
        { left: 'Direction where the morning Sun rises', right: 'East (E)' },
        { left: 'Halfway between North and East', right: 'North-East (NE)' },
        { left: 'Directly opposite North', right: 'South (S)' },
        { left: 'Halfway between South and West', right: 'South-West (SW)' }
      ],
      hint: 'N is top, S is bottom, E is right (sunrise), W is left (sunset)!'
    },
    knowledgeCheck: {
      question: 'If you are facing East watching the sunrise, which direction is directly BEHIND your back?',
      options: ['West', 'North', 'South', 'North-East'],
      correctAnswer: 'West',
      hint: 'The Sun rises in the East and sets in the exact opposite direction!',
      explanation: 'West is directly opposite East.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Physical Features & Resources in Our County',
    storyIntro: 'From snow-capped hills and sparkling rivers to fertile valleys and wildlife parks, every one of Kenya\'s 47 counties is blessed with unique natural physical features!',
    explanation: 'Physical features are natural landforms and water bodies — mountains, hills, valleys, plateaus, rivers, lakes, and plains. They provide valuable resources like water, fertile farming soil, timber, fish, and tourism!',
    keyConcepts: [
      'Kenya has 47 Counties, each with distinctive landforms and natural resources.',
      'Rivers and lakes provide drinking water, irrigation, fishing, and hydroelectric power.'
    ],
    workedExample: {
      scenario: 'How does a permanent river benefit farmers living in a county?',
      steps: ['Farmers use river water to irrigate crops and water livestock even during dry spells!'],
      solution: 'Provides water for crop irrigation, livestock, and domestic use.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'County Physical Features & Their Resources!',
      instruction: 'Match each physical feature on the left with the main resource it gives our county on the right!',
      pairs: [
        { left: 'Permanent Rivers & Lakes', right: 'Freshwater, fishing and farm irrigation' },
        { left: 'Highland Forests & Hills', right: 'Water catchment, clean air and rainfall' },
        { left: 'Fertile Volcanic Plains', right: 'Rich farming land for tea, coffee and maize' },
        { left: 'National Parks & Reserves', right: 'Wildlife conservation and eco-tourism jobs' }
      ],
      hint: 'Connect water bodies, forests, fertile farmland, and wildlife parks to their benefits!'
    },
    knowledgeCheck: {
      question: 'How many counties make up the Republic of Kenya?',
      options: ['47 counties', '12 counties', '8 counties', '100 counties'],
      correctAnswer: '47 counties',
      hint: 'Under Kenya\'s 2010 Constitution, Kenya is organised into forty-___ counties!',
      explanation: 'Kenya has 47 counties under the 2010 Constitution.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Interdependence Among Communities',
    storyIntro: 'Highland farmers grow tea and potatoes, lakeside fishers catch fresh tilapia, and pastoralists raise cattle — by trading and helping each other, every Kenyan community thrives!',
    explanation: 'Interdependence means people and communities rely on each other for goods and services they cannot all produce alone — like farmers, teachers, doctors, tailors, drivers, and fishers working together.',
    keyConcepts: [
      'No single family produces everything it needs — we depend on one another!',
      'Trade, transport, and cooperation unite different counties across Kenya.'
    ],
    workedExample: {
      scenario: 'How do fishermen around Lake Victoria and maize farmers in Trans Nzoia depend on each other?',
      steps: ['Fishermen supply protein-rich fish while maize farmers supply ugali flour — both benefit through trade!'],
      solution: 'Through trade of fish and maize for balanced diets and income.'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'How Our Community Works Together!',
      instruction: 'Match each community worker on the left with the essential service they provide on the right!',
      pairs: [
        { left: 'Farmers', right: 'Grow nutritious crops and raise livestock' },
        { left: 'Doctors & Nurses', right: 'Treat illnesses and keep families healthy' },
        { left: 'Teachers', right: 'Guide learners to build knowledge and skills' },
        { left: 'Carpenters & Builders', right: 'Construct safe homes, desks and schools' }
      ],
      hint: 'Think about how every profession helps all the others every day!'
    },
    knowledgeCheck: {
      question: 'What does "interdependence among communities" mean?',
      options: ['Different communities relying on and trading with one another', 'Communities never speaking to neighbours', 'Growing only one crop and throwing it away', 'Closing all markets and roads'],
      correctAnswer: 'Different communities relying on and trading with one another',
      hint: '"Inter-" means between each other, and "dependence" means relying on!',
      explanation: 'Interdependence means communities support each other through trade, skills, and services.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Children\'s Rights & Good Citizenship',
    storyIntro: 'Every child in Kenya has protected rights — to education, healthcare, safety, play, and a name — AND important responsibilities to respect others and study diligently!',
    explanation: 'Children\'s rights protect young people\'s wellbeing (right to education, nutritious food, shelter, healthcare, and protection from child labour). Good citizenship pairs rights with duties like respecting elders, obeying laws, and caring for our environment.',
    keyConcepts: [
      'Key Children\'s Rights: Education, Health, Shelter, Name & Nationality, Play, Protection.',
      'Good Citizens respect everyone, tell the truth, obey rules, and protect public property.'
    ],
    workedExample: {
      scenario: 'Every child has the right to education. What is the matching responsibility?',
      steps: ['Attend school regularly, listen attentively, and complete assignments honestly!'],
      solution: 'Attending school and working diligently.'
    },
    interactiveActivity: {
      type: 'drag-drop-sort',
      title: 'Children\'s Rights vs. Children\'s Responsibilities!',
      instruction: 'Sort each card into "A Child\'s Right" or "A Child\'s Responsibility"!',
      buckets: [
        { id: 'right', label: 'A Child\'s Right' },
        { id: 'duty', label: 'A Child\'s Responsibility' }
      ],
      items: [
        { id: 'edu', label: 'Receiving quality primary education', bucket: 'right' },
        { id: 'med', label: 'Getting medical care when unwell', bucket: 'right' },
        { id: 'safe', label: 'Protection from harm and child labour', bucket: 'right' },
        { id: 'study', label: 'Doing homework and respecting teachers', bucket: 'duty' },
        { id: 'tidy', label: 'Keeping home and school clean', bucket: 'duty' },
        { id: 'kind', label: 'Treating classmates fairly without bullying', bucket: 'duty' }
      ],
      hint: 'Rights are protections provided TO children; Responsibilities are good duties done BY children!'
    },
    knowledgeCheck: {
      question: 'Which of the following is a protected RIGHT of every child in Kenya?',
      options: ['The right to education, healthcare and safety', 'The right to damage school property', 'The right to bully younger pupils', 'The right to skip rules'],
      correctAnswer: 'The right to education, healthcare and safety',
      hint: 'Rights ensure every child grows up healthy, educated, and safe!',
      explanation: 'Every child has the legal and human right to education, healthcare, shelter, and safety.'
    }
  },

  // ===========================================================================
  // GRADE 4 — CREATIVE ARTS (2 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 4',
    exactTitle: 'Pinch & Coil Clay Modelling',
    storyIntro: 'Roll up your sleeves with Amani! Using Kenya\'s smooth natural clay, potters shape sturdy bowls by pinching a ball of clay or stacking rolled clay coils.',
    explanation: 'In Pinch Pottery, you press your thumb into a clay ball and pinch evenly around the rim to form a bowl. In Coil Pottery, you roll clay into long smooth ropes (coils), stack them in rings, and blend the joins neatly with slip (watery clay)!',
    keyConcepts: [
      'Knead clay well first to remove air bubbles so pots do not crack when drying.',
      'Dry finished clay art slowly in the shade before firing.'
    ],
    workedExample: {
      scenario: 'Why do potters dry wet clay bowls in the SHADE rather than blazing midday sun?',
      steps: ['Fast drying in hot sun causes uneven shrinking and cracks!'],
      solution: 'Slow drying in the shade prevents cracking.'
    },
    interactiveActivity: {
      type: 'order-steps',
      title: 'Amani\'s Clay Coil Bowl Workshop!',
      instruction: 'Order the four stages of crafting a sturdy coil clay bowl!',
      correctOrder: [
        '1. Knead smooth wet clay to remove trapped air bubbles',
        '2. Flatten a round base and roll even clay coils',
        '3. Stack coils neatly and smooth the seams with damp fingers',
        '4. Leave the finished bowl to dry slowly in the shade'
      ],
      hint: 'Knead clay first, build the base and coils, smooth seams, then dry gently in the shade!'
    },
    knowledgeCheck: {
      question: 'Why do potters knead clay thoroughly before shaping a pot?',
      options: ['To remove air bubbles so the pot does not crack', 'To mix pebbles and twigs inside', 'To make the clay freeze', 'To change its colour to blue'],
      correctAnswer: 'To remove air bubbles so the pot does not crack',
      hint: 'Trapped air expands and breaks pottery!',
      explanation: 'Kneading pushes out air pockets and makes clay smooth, strong, and workable.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Kenyan Traditional Instruments (Nyatiti & Kayamba)',
    storyIntro: 'Kenya\'s musical heritage is rich and joyful! From the eight-stringed Luo Nyatiti lyre to the coastal Kayamba reed shaker and rhythmic Isukuti drums, every instrument belongs to a family.',
    explanation: 'Traditional Kenyan instruments fall into families by how they make sound: String instruments (Nyatiti, Orutu), Wind instruments (Chivoti flute, Soo horn), Percussion drums (Isukuti, Ohangla), and Shakers (Kayamba).',
    keyConcepts: [
      'Nyatiti = 8-stringed lyre played by plucking strings.',
      'Kayamba = flat reed shaker filled with seeds; Chivoti = bamboo flute; Isukuti = wooden drum.'
    ],
    workedExample: {
      scenario: 'How is the coastal Kayamba played?',
      steps: ['It is a woven reed raft containing dry seeds -> played by shaking rhythmically!'],
      solution: 'By shaking rhythmically (shaker / percussion).'
    },
    interactiveActivity: {
      type: 'picture-match',
      title: 'Kenyan Musical Instruments Heritage Match!',
      instruction: 'Match each traditional Kenyan instrument on the left with how it is played on the right!',
      pairs: [
        { left: 'Nyatiti (Luo Lyre)', right: 'Plucking its 8 stretched strings' },
        { left: 'Kayamba (Coastal Reed Raft)', right: 'Shaking dry seeds inside woven reeds' },
        { left: 'Isukuti (Luhya Drum)', right: 'Beating the stretched animal-skin head' },
        { left: 'Chivoti (Bamboo Flute)', right: 'Blowing air across the mouthpiece' }
      ],
      hint: 'Nyatiti = strings; Kayamba = shaker; Isukuti = drum; Chivoti = wind flute!'
    },
    knowledgeCheck: {
      question: 'Which Kenyan traditional instrument is a stringed lyre played by plucking?',
      options: ['Nyatiti', 'Kayamba', 'Chivoti', 'Isukuti'],
      correctAnswer: 'Nyatiti',
      hint: 'Think of the famous 8-stringed instrument from western Kenya!',
      explanation: 'The Nyatiti is an iconic 8-stringed Kenyan lyre.'
    }
  },

  // ===========================================================================
  // GRADE 4 — RELIGIOUS EDUCATION (2 LESSONS)
  // ===========================================================================
  {
    grade: 'Grade 4',
    exactTitle: 'Integrity & Truthfulness',
    storyIntro: 'Amani found a KES 500 note dropped outside the school gate when nobody was watching! Integrity means choosing what is right even when no one sees you.',
    explanation: 'Integrity combines honesty, fairness, and doing the right thing in secret as well as in public. Returning lost property, refusing to copy answers, and keeping promises build lifelong trust.',
    keyConcepts: [
      'Integrity = doing the right thing even when nobody is watching.',
      'Returning lost items shows respect and builds a trustworthy school.'
    ],
    workedExample: {
      scenario: 'You accidentally receive KES 50 extra change from a busy shopkeeper. What shows integrity?',
      steps: ['Keeping money that is not yours is dishonest.', 'Politely return the extra KES 50 immediately!'],
      solution: 'Return the extra change politely.'
    },
    interactiveActivity: {
      type: 'story-quest',
      title: 'Story Quest: The Found Watch at the Gate',
      instruction: 'Read Amani\'s integrity dilemma and pick the choice that shows true character!',
      story: 'After games time, Amani spotted a silver wristwatch lying in the grass near the playground bench. No one else was around. Remembering her family\'s teaching about integrity, Amani picked up the watch and handed it straight to the Deputy Head Teacher\'s lost-and-found office.',
      question: 'What quality did Amani demonstrate by turning in the watch even when nobody saw her?',
      options: ['Integrity and honesty', 'Greed', 'Carelessness', 'Jealousy'],
      correctAnswer: 'Integrity and honesty',
      hint: 'Choosing right when no one is looking is the very definition of...!'
    },
    knowledgeCheck: {
      question: 'What is the best definition of "Integrity"?',
      options: ['Doing what is honest and right even when nobody is watching', 'Only obeying rules when a teacher looks at you', 'Copying a friend\'s answers quietly', 'Hiding mistakes from parents'],
      correctAnswer: 'Doing what is honest and right even when nobody is watching',
      hint: 'True character shines in private moments too!',
      explanation: 'Integrity means being consistently truthful, fair, and upright at all times.'
    }
  },
  {
    grade: 'Grade 4',
    exactTitle: 'Peaceful Living & Caring for Others',
    storyIntro: 'Kenya is home to over 40 vibrant communities living side by side as one nation! Empathy, kindness to elderly neighbours, and peaceful listening unite us all.',
    explanation: 'Peaceful living means respecting differences, showing empathy (understanding how others feel), helping the elderly or sick, and resolving disagreements calmly without fighting.',
    keyConcepts: [
      'Empathy means stepping into someone else\'s shoes and caring how they feel.',
      'Unity and compassion strengthen both schools and neighbourhoods.'
    ],
    workedExample: {
      scenario: 'An elderly neighbour is carrying two heavy shopping baskets up the path. How can you show care?',
      steps: ['Greet them warmly ("Shikamoo!") and offer to help carry a basket safely!'],
      solution: 'Greet politely and offer to help carry the basket.'
    },
    interactiveActivity: {
      type: 'word-builder',
      mode: 'sentence',
      title: 'Build Amani\'s Peace Pledge!',
      instruction: 'Tap the word tiles in exact order to build a sentence about peaceful living!',
      targetWord: 'Kind words and respect build peace.',
      tiles: ['respect', 'Kind', 'peace.', 'and', 'words', 'build'],
      hint: 'Start with "Kind words" and end with "build peace."!'
    },
    knowledgeCheck: {
      question: 'Which action best promotes peaceful coexistence in a diverse school?',
      options: ['Respecting every classmate\'s background and listening kindly', 'Teasing classmates who speak differently', 'Excluding new learners from games', 'Starting rumours during breaktime'],
      correctAnswer: 'Respecting every classmate\'s background and listening kindly',
      hint: 'Respect and empathy bring everyone together!',
      explanation: 'Respecting all classmates and listening kindly creates harmony and belonging.'
    }
  }
];

module.exports = { G3_G4_ADVENTURES };

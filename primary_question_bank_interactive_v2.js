/**
 * Myro Educational Platform — Interactive Grades 1–5 Question Bank Expansion (V2)
 *
 * Adds deeply illustrated, KICD-aligned drag-and-drop Sorting, visual Matching,
 * drag-tile Number Sequences, Visual Counters, Picture-Select & Word-Builder items
 * with explicit `variantGroup` metadata across ALL Grades 1–5 so post-cooldown attempts
 * always deliver genuinely fresh objects, visual scenes, and answer arrangements!
 */
'use strict';

function mk(g, sk, sn, suffix, topic, slug, ref, diff, type, prompt, payload, ans, hint, exp, extra = {}) {
  return {
    id: `pq-v2-g${g}-${sk.replace(/^g\d-/, '')}-${suffix}`,
    grade: `Grade ${g}`,
    gradeNum: g,
    subjectKey: sk,
    subjectName: sn,
    topic,
    topicSlug: slug,
    learningObjective: extra.learningObjective || `KICD Grade ${g} ${sn}: ${topic}`,
    kicdRef: ref,
    difficulty: diff,
    questionType: type,
    variantGroup: extra.variantGroup || `vg-${g}-${slug}-${type}-a`,
    prompt,
    visual: extra.visual || null,
    payload,
    correctAnswer: ans,
    hint,
    explanation: exp,
    xpValue: 5 + g,
    starWeight: 1
  };
}

function getAllInteractiveV2Questions() {
  const out = [];

  // =========================================================================
  // GRADE 1 — PLAY & DISCOVER (Rich Drag-and-Drop Sorting, Visual Matching,
  // Fruit Counting Variants & Drag Number Sequences!)
  // =========================================================================

  // --- G1 MATHS: Multiple Fresh Variants per Topic ---
  out.push(
    // Counting Variant A (Mangoes)
    mk(1, 'g1-maths', 'Mathematical Activities', 'cnt-v1', 'Counting Mangoes & Objects (1–10)', 'counting-1-10', 'KICD-G1-MATH-1.1', 'foundation', 'visual-counter',
      'Help Mia collect 5 ripe mangoes into the market basket!',
      { itemKind: 'mango', itemLabel: 'mango', itemPlural: 'mangoes', targetCount: 5, totalAvailable: 9 },
      '5', 'Drag or tap 5 mangoes into the basket and count aloud: 1, 2, 3, 4, 5!',
      'Awesome counting! There are exactly 5 sweet mangoes in the basket!',
      { variantGroup: 'g1-cnt-mangoes-5' }),

    // Counting Variant B (Bananas — fresh post-cooldown!)
    mk(1, 'g1-maths', 'Mathematical Activities', 'cnt-v2', 'Counting Mangoes & Objects (1–10)', 'counting-1-10', 'KICD-G1-MATH-1.1', 'foundation', 'visual-counter',
      'Drag or tap 7 yellow bananas into the woven fruit basket!',
      { itemKind: 'banana', itemLabel: 'banana', itemPlural: 'bananas', targetCount: 7, totalAvailable: 10 },
      '7', 'Count slowly up to 7 as you place each banana inside the basket!',
      'Super work! 7 yellow bananas are ready for the family market basket!',
      { variantGroup: 'g1-cnt-bananas-7' }),

    // Counting Variant C (Apples — fresh post-cooldown!)
    mk(1, 'g1-maths', 'Mathematical Activities', 'cnt-v3', 'Counting Mangoes & Objects (1–10)', 'counting-1-10', 'KICD-G1-MATH-1.1', 'foundation', 'visual-counter',
      'Place 6 crunchy red apples into the market basket!',
      { itemKind: 'apple', itemLabel: 'apple', itemPlural: 'apples', targetCount: 6, totalAvailable: 9 },
      '6', 'Tap or drag one apple at a time until the count shows 6!',
      'Well done! You counted exactly 6 red apples!',
      { variantGroup: 'g1-cnt-apples-6' }),

    // Counting Variant D (Oranges)
    mk(1, 'g1-maths', 'Mathematical Activities', 'cnt-v4', 'Counting Mangoes & Objects (1–10)', 'counting-1-10', 'KICD-G1-MATH-1.1', 'foundation', 'visual-counter',
      'Put 4 juicy oranges into Mia\'s basket!',
      { itemKind: 'orange', itemLabel: 'orange', itemPlural: 'oranges', targetCount: 4, totalAvailable: 8 },
      '4', 'Count 1, 2, 3, 4 oranges into the basket!',
      'Brilliant! Exactly 4 bright oranges in the basket!',
      { variantGroup: 'g1-cnt-oranges-4' }),

    // Drag-and-Drop Sorting Variant A (Heavy vs Light — Classic Kenyan Objects!)
    mk(1, 'g1-maths', 'Mathematical Activities', 'sort-v1', 'Shapes & Sorting Sizes', 'shapes-and-sorting', 'KICD-G1-MATH-3.2', 'foundation', 'sorting',
      'Help sort the objects! Drag each illustrated object into the Heavy or Light basket.',
      {
        buckets: [
          { id: 'heavy', label: 'Heavy', visualKind: 'basket-heavy', subtitle: 'Hard to lift' },
          { id: 'light', label: 'Light', visualKind: 'basket-light', subtitle: 'Easy to lift' }
        ],
        items: [
          { id: 'stone', label: 'Big Stone', bucket: 'heavy', visualKind: 'stone' },
          { id: 'feather', label: 'Bird Feather', bucket: 'light', visualKind: 'feather' },
          { id: 'waterjug', label: 'Full Water Container', bucket: 'heavy', visualKind: 'water-jug' },
          { id: 'leaf', label: 'Green Leaf', bucket: 'light', visualKind: 'leaf' }
        ]
      },
      'Big Stone (heavy), Bird Feather (light), Full Water Container (heavy), Green Leaf (light)',
      'Think: which objects feel heavy in your hands, and which float softly like air?',
      'Fantastic sorting! Stones and full water containers are heavy, while feathers and leaves are light!',
      { variantGroup: 'g1-sort-heavy-light-a' }),

    // Drag-and-Drop Sorting Variant B (Heavy vs Light — Fresh Objects after Cooldown!)
    mk(1, 'g1-maths', 'Mathematical Activities', 'sort-v2', 'Shapes & Sorting Sizes', 'shapes-and-sorting', 'KICD-G1-MATH-3.2', 'foundation', 'sorting',
      'Sort these everyday school & home objects into the Heavy or Light basket!',
      {
        buckets: [
          { id: 'heavy', label: 'Heavy', visualKind: 'basket-heavy', subtitle: 'Weighs more' },
          { id: 'light', label: 'Light', visualKind: 'basket-light', subtitle: 'Weighs very little' }
        ],
        items: [
          { id: 'brick', label: 'Red Brick', bucket: 'heavy', visualKind: 'brick' },
          { id: 'paper', label: 'Sheet of Paper', bucket: 'light', visualKind: 'paper' },
          { id: 'bag', label: 'Full School Bag', bucket: 'heavy', visualKind: 'school-bag' },
          { id: 'pencil', label: 'Small Pencil', bucket: 'light', visualKind: 'pencil' }
        ]
      },
      'Red Brick (heavy), Sheet of Paper (light), Full School Bag (heavy), Small Pencil (light)',
      'A brick and a packed school bag weigh much more than paper or a pencil!',
      'Great job! Bricks and full school bags are heavy, while paper and pencils are light!',
      { variantGroup: 'g1-sort-heavy-light-b' }),

    // Drag-and-Drop Sorting Variant C (Market Fruits vs Classroom Tools)
    mk(1, 'g1-maths', 'Mathematical Activities', 'sort-v3', 'Counting Mangoes & Objects (1–10)', 'counting-1-10', 'KICD-G1-MATH-1.2', 'foundation', 'sorting',
      'Drag each picture into the right basket: Market Fruits or School Items!',
      {
        buckets: [
          { id: 'fruits', label: 'Market Fruits', visualKind: 'basket-woven', subtitle: 'Sweet food we eat' },
          { id: 'school', label: 'School Items', visualKind: 'basket-general', subtitle: 'Used in class' }
        ],
        items: [
          { id: 'mango', label: 'Sweet Mango', bucket: 'fruits', visualKind: 'mango' },
          { id: 'book', label: 'Story Book', bucket: 'school', visualKind: 'book' },
          { id: 'banana', label: 'Ripe Banana', bucket: 'fruits', visualKind: 'banana' },
          { id: 'pencil', label: 'Yellow Pencil', bucket: 'school', visualKind: 'pencil' }
        ]
      },
      'Sweet Mango (fruits), Story Book (school), Ripe Banana (fruits), Yellow Pencil (school)',
      'We eat fruits from the market and we read & write with school items!',
      'Brilliant! Mangoes and bananas belong in Market Fruits; books and pencils belong in School Items!',
      { variantGroup: 'g1-sort-fruit-school' }),

    // Visual Illustrated Matching Variant A (Everyday Kenyan Shapes!)
    mk(1, 'g1-maths', 'Mathematical Activities', 'match-v1', 'Shapes & Sorting Sizes', 'shapes-and-sorting', 'KICD-G1-MATH-3.1', 'foundation', 'matching',
      'Find the matching shapes! Drag each illustrated object onto its matching shape.',
      {
        pairs: [
          { left: 'Bicycle Wheel', leftVisual: 'bicycle-wheel', right: 'Circle', rightVisual: 'circle' },
          { left: 'Classroom Door', leftVisual: 'door', right: 'Rectangle', rightVisual: 'rectangle' },
          { left: 'Samosa', leftVisual: 'samosa', right: 'Triangle', rightVisual: 'triangle' }
        ]
      },
      'Bicycle Wheel -> Circle; Classroom Door -> Rectangle; Samosa -> Triangle',
      'Look at the outline of each object: round like a wheel, 4 long sides like a door, or 3 corners like a samosa!',
      'Amazing shape detective! Wheels are circles, doors are rectangles, and samosas are triangles!',
      { variantGroup: 'g1-match-shapes-a' }),

    // Visual Illustrated Matching Variant B (Fresh Shape Objects after Cooldown!)
    mk(1, 'g1-maths', 'Mathematical Activities', 'match-v2', 'Shapes & Sorting Sizes', 'shapes-and-sorting', 'KICD-G1-MATH-3.1', 'foundation', 'matching',
      'Match each new object picture to its matching shape!',
      {
        pairs: [
          { left: 'Wall Clock', leftVisual: 'clock', right: 'Circle', rightVisual: 'circle' },
          { left: 'Exercise Book', leftVisual: 'book', right: 'Rectangle', rightVisual: 'rectangle' },
          { left: 'Mountain Peak', leftVisual: 'mountain', right: 'Triangle', rightVisual: 'triangle' }
        ]
      },
      'Wall Clock -> Circle; Exercise Book -> Rectangle; Mountain Peak -> Triangle',
      'Look at the round clock face, rectangular book cover, and pointed triangle peak!',
      'Spot on! You spotted every shape in everyday Kenyan life!',
      { variantGroup: 'g1-match-shapes-b' }),

    // Drag-Tile Number Sequences (Multiple Fresh Variants)
    mk(1, 'g1-maths', 'Mathematical Activities', 'seq-v1', 'Counting Mangoes & Objects (1–10)', 'counting-1-10', 'KICD-G1-MATH-1.3', 'foundation', 'number-sequence',
      'Drag the missing number into the ? box to finish the counting trail!',
      { sequence: [1, 2, null, 4, 5], answers: { 2: '3' }, choices: ['3', '6', '8', '9'] },
      '1, 2, 3, 4, 5', 'Count aloud from 1: one, two, ___, four, five!',
      'Great counting! 3 comes right between 2 and 4!',
      { variantGroup: 'g1-seq-1to5' }),

    mk(1, 'g1-maths', 'Mathematical Activities', 'seq-v2', 'Counting Mangoes & Objects (1–10)', 'counting-1-10', 'KICD-G1-MATH-1.3', 'foundation', 'number-sequence',
      'Move the missing numbers into the boxes to count by 2s!',
      { sequence: [2, 4, null, 8, null], answers: { 2: '6', 4: '10' }, choices: ['5', '6', '9', '10'] },
      '2, 4, 6, 8, 10', 'Jump forward by 2 each step: 2, 4, 6, 8, 10!',
      'Awesome skip-counting by 2s: 2, 4, 6, 8, 10!',
      { variantGroup: 'g1-seq-by2' }),

    mk(1, 'g1-maths', 'Mathematical Activities', 'seq-v3', 'Addition Within 10', 'addition-within-10', 'KICD-G1-MATH-2.1', 'foundation', 'number-sequence',
      'Drag the missing number to complete the stepping stones!',
      { sequence: [5, 6, null, 8, 9], answers: { 2: '7' }, choices: ['4', '7', '10', '2'] },
      '5, 6, 7, 8, 9', 'What number comes right after 6 and before 8?',
      'Well done! 7 sits right between 6 and 8!',
      { variantGroup: 'g1-seq-5to9' }),

    // --- G1 ENGLISH, KISWAHILI, ENV, CREATIVE ---
    mk(1, 'g1-english', 'English Language Activities', 'match-v1', 'Letter Sounds & Word Building', 'phonics-words', 'KICD-G1-ENG-1.1', 'foundation', 'matching',
      'Drag each picture to its starting letter sound!',
      {
        pairs: [
          { left: 'Mango', leftVisual: 'mango', right: 'M — Mango', rightVisual: 'mango' },
          { left: 'Sun', leftVisual: 'sun', right: 'S — Sun', rightVisual: 'sun' },
          { left: 'Lion', leftVisual: 'lion', right: 'L — Lion', rightVisual: 'lion' }
        ]
      },
      'Mango -> M — Mango; Sun -> S — Sun; Lion -> L — Lion',
      'Say each picture name slowly and listen to the very first sound!',
      'Super phonics! M for Mango, S for Sun, and L for Lion!',
      { variantGroup: 'g1-eng-phonics-a' }),

    mk(1, 'g1-english', 'English Language Activities', 'match-v2', 'Letter Sounds & Word Building', 'phonics-words', 'KICD-G1-ENG-1.1', 'foundation', 'matching',
      'Drag each new picture to its beginning letter!',
      {
        pairs: [
          { left: 'Banana', leftVisual: 'banana', right: 'B — Banana', rightVisual: 'banana' },
          { left: 'Fish', leftVisual: 'fish', right: 'F — Fish', rightVisual: 'fish' },
          { left: 'Tree', leftVisual: 'tree', right: 'T — Tree', rightVisual: 'tree' }
        ]
      },
      'Banana -> B — Banana; Fish -> F — Fish; Tree -> T — Tree',
      'Listen to the first letter of Banana, Fish, and Tree!',
      'Brilliant reading! B-Banana, F-Fish, T-Tree!',
      { variantGroup: 'g1-eng-phonics-b' }),

    mk(1, 'g1-english', 'English Language Activities', 'wb-v1', 'Letter Sounds & Word Building', 'phonics-words', 'KICD-G1-ENG-1.2', 'foundation', 'word-builder',
      'Build the word for the bright yellow sky star: SUN!',
      { targetWord: 'SUN', tiles: ['N', 'S', 'U', 'T'] },
      'SUN', 'Start with S, then U, then N!', 'S-U-N spells SUN!',
      { visual: { kind: 'sun' }, variantGroup: 'g1-eng-wb-sun' }),

    mk(1, 'g1-english', 'English Language Activities', 'wb-v2', 'Letter Sounds & Word Building', 'phonics-words', 'KICD-G1-ENG-1.2', 'foundation', 'word-builder',
      'Arrange the letter tiles to spell the classroom word: PEN!',
      { targetWord: 'PEN', tiles: ['E', 'P', 'N', 'M'] },
      'PEN', 'Say P-E-N slowly!', 'P-E-N spells PEN!',
      { visual: { kind: 'pencil' }, variantGroup: 'g1-eng-wb-pen' }),

    mk(1, 'g1-kiswahili', 'Kiswahili Language Activities', 'match-v1', 'Wanyama, Umoja na Wingi', 'wanyama-wingi', 'KICD-G1-KIS-1.1', 'foundation', 'matching',
      'Oanisha kila picha na jina lake la Kiswahili!',
      {
        pairs: [
          { left: 'Embe', leftVisual: 'mango', right: 'Tunda la Embe', rightVisual: 'mango' },
          { left: 'Simba', leftVisual: 'lion', right: 'Mnyama Simba', rightVisual: 'lion' },
          { left: 'Kitabu', leftVisual: 'book', right: 'Kitabu cha Kusoma', rightVisual: 'book' }
        ]
      },
      'Embe -> Tunda la Embe; Simba -> Mnyama Simba; Kitabu -> Kitabu cha Kusoma',
      'Tazama picha za embe, simba na kitabu kwa makini!',
      'Hongera sana! Umeoanisha maneno yote ya Kiswahili kwa usahihi!',
      { variantGroup: 'g1-kis-match-a' }),

    mk(1, 'g1-env', 'Environmental Activities', 'sort-v1', 'Plants, Animals & Healthy Habits', 'plants-animals', 'KICD-G1-ENV-1.1', 'foundation', 'sorting',
      'Drag each picture into Living Things or Non-Living Things!',
      {
        buckets: [
          { id: 'living', label: 'Living Things', visualKind: 'basket-living', subtitle: 'Grow & need food/water' },
          { id: 'nonliving', label: 'Non-Living Things', visualKind: 'basket-nonliving', subtitle: 'Do not grow' }
        ],
        items: [
          { id: 'lion', label: 'Lion Cub', bucket: 'living', visualKind: 'lion' },
          { id: 'stone', label: 'Grey Stone', bucket: 'nonliving', visualKind: 'stone' },
          { id: 'flower', label: 'Garden Flower', bucket: 'living', visualKind: 'flower' },
          { id: 'book', label: 'Reading Book', bucket: 'nonliving', visualKind: 'book' }
        ]
      },
      'Lion Cub (living), Grey Stone (nonliving), Garden Flower (living), Reading Book (nonliving)',
      'Living things like animals and flowers grow, breathe, and need water!',
      'Super nature explorer! Lions and flowers are living things; stones and books are non-living!',
      { variantGroup: 'g1-env-living-a' }),

    mk(1, 'g1-env', 'Environmental Activities', 'sort-v2', 'Plants, Animals & Healthy Habits', 'plants-animals', 'KICD-G1-ENV-1.2', 'foundation', 'sorting',
      'Sort what we see in the Daytime sky vs Nighttime sky!',
      {
        buckets: [
          { id: 'day', label: 'Daytime', visualKind: 'sun', subtitle: 'Bright & sunny' },
          { id: 'night', label: 'Nighttime', visualKind: 'moon', subtitle: 'Dark & starry' }
        ],
        items: [
          { id: 'sun', label: 'Bright Sun', bucket: 'day', visualKind: 'sun' },
          { id: 'moon', label: 'Glowing Moon', bucket: 'night', visualKind: 'moon' },
          { id: 'butterfly', label: 'Garden Butterfly', bucket: 'day', visualKind: 'butterfly' },
          { id: 'stars', label: 'Twinkling Stars', bucket: 'night', visualKind: 'star' }
        ]
      },
      'Bright Sun (day), Glowing Moon (night), Garden Butterfly (day), Twinkling Stars (night)',
      'We see the bright sun during the day and the moon and twinkling stars at night!',
      'Wonderful! You sorted Daytime and Nighttime perfectly!',
      { variantGroup: 'g1-env-daynight-b' }),

    // =========================================================================
    // GRADE 2 — EXPLORE & PRACTISE
    // =========================================================================
    mk(2, 'g2-maths', 'Mathematical Activities', 'sort-v1', 'Tens, Ones & Skip Counting to 100', 'tens-ones-100', 'KICD-G2-MATH-1.2', 'foundation', 'sorting',
      'Sort the numbers into Even Numbers and Odd Numbers!',
      {
        buckets: [
          { id: 'even', label: 'Even Numbers', visualKind: 'basket-general', subtitle: 'Can share equally in 2s' },
          { id: 'odd', label: 'Odd Numbers', visualKind: 'basket-woven', subtitle: 'Leaves 1 left over' }
        ],
        items: [
          { id: 'n12', label: '12', bucket: 'even', visualKind: 'star' },
          { id: 'n15', label: '15', bucket: 'odd', visualKind: 'mango' },
          { id: 'n24', label: '24', bucket: 'even', visualKind: 'coin' },
          { id: 'n31', label: '31', bucket: 'odd', visualKind: 'apple' }
        ]
      },
      '12 (even), 15 (odd), 24 (even), 31 (odd)',
      'Even numbers end in 0, 2, 4, 6, or 8. Odd numbers end in 1, 3, 5, 7, or 9!',
      'Great Grade 2 number sense! 12 and 24 are even; 15 and 31 are odd!',
      { variantGroup: 'g2-math-evenodd-a' }),

    mk(2, 'g2-maths', 'Mathematical Activities', 'match-v1', 'Kenyan Money & Shapes', 'kenyan-money-shapes', 'KICD-G2-MATH-3.1', 'foundation', 'matching',
      'Drag each Kenyan coin group to its matching total in shillings!',
      {
        pairs: [
          { left: 'Two KSh 5 coins', leftVisual: 'coin', right: 'KSh 10', rightVisual: 'star' },
          { left: 'Two KSh 10 coins', leftVisual: 'coin', right: 'KSh 20', rightVisual: 'mango' },
          { left: 'Five KSh 10 coins', leftVisual: 'coin', right: 'KSh 50', rightVisual: 'basket-woven' }
        ]
      },
      'Two KSh 5 coins -> KSh 10; Two KSh 10 coins -> KSh 20; Five KSh 10 coins -> KSh 50',
      'Skip-count by 5s and 10s to find each coin total!',
      'Spot on! You counted Kenyan shillings like a market pro!',
      { variantGroup: 'g2-math-money-a' }),

    mk(2, 'g2-maths', 'Mathematical Activities', 'seq-v1', 'Tens, Ones & Skip Counting to 100', 'tens-ones-100', 'KICD-G2-MATH-1.3', 'foundation', 'number-sequence',
      'Drag the missing numbers to skip-count by 5s!',
      { sequence: [5, 10, null, 20, null], answers: { 2: '15', 4: '25' }, choices: ['12', '15', '22', '25'] },
      '5, 10, 15, 20, 25', 'Add 5 at each step: 5, 10, 15, 20, 25!',
      'Brilliant! Skip-counting by 5s helps you count coins and tell time!',
      { variantGroup: 'g2-seq-by5' }),

    mk(2, 'g2-maths', 'Mathematical Activities', 'seq-v2', 'Tens, Ones & Skip Counting to 100', 'tens-ones-100', 'KICD-G2-MATH-1.3', 'foundation', 'number-sequence',
      'Drag the missing tens into the ? boxes!',
      { sequence: [10, 20, null, 40, null], answers: { 2: '30', 4: '50' }, choices: ['25', '30', '45', '50'] },
      '10, 20, 30, 40, 50', 'Count forward by 10 each step!',
      'Awesome! 10, 20, 30, 40, 50!',
      { variantGroup: 'g2-seq-by10' }),

    mk(2, 'g2-env', 'Environmental Activities', 'sort-v1', 'Soil, Water & Healthy Foods', 'soil-water-food', 'KICD-G2-ENV-2.1', 'foundation', 'sorting',
      'Drag each Kenyan animal into Farm Animals or Wild Animals!',
      {
        buckets: [
          { id: 'farm', label: 'Farm Animals', visualKind: 'house', subtitle: 'Kept at home or shamba' },
          { id: 'wild', label: 'Wild Animals', visualKind: 'tree', subtitle: 'Live in national parks' }
        ],
        items: [
          { id: 'goat', label: 'Dairy Goat', bucket: 'farm', visualKind: 'goat' },
          { id: 'lion', label: 'Savanna Lion', bucket: 'wild', visualKind: 'lion' },
          { id: 'giraffe', label: 'Tall Giraffe', bucket: 'wild', visualKind: 'giraffe' },
          { id: 'cow', label: 'Milk Cow', bucket: 'farm', visualKind: 'cow' }
        ]
      },
      'Dairy Goat (farm), Savanna Lion (wild), Tall Giraffe (wild), Milk Cow (farm)',
      'Farmers keep goats and cows at home, while lions and giraffes roam in parks like Tsavo!',
      'Great job classifying Kenyan domestic and wild animals!',
      { variantGroup: 'g2-env-animals-a' }),

    mk(2, 'g2-english', 'English Language Activities', 'wb-v1', 'Vocabulary & Reading Sentences', 'vocabulary-sentences', 'KICD-G2-ENG-2.1', 'foundation', 'word-builder',
      'Drag or tap the tiles to spell this sweet Kenyan fruit: MANGO!',
      { targetWord: 'MANGO', tiles: ['G', 'M', 'O', 'A', 'N'] },
      'MANGO', 'Sound it out: M-A-N-G-O!', 'Excellent spelling: M-A-N-G-O!',
      { visual: { kind: 'mango' }, variantGroup: 'g2-eng-wb-mango' }),

    mk(2, 'g2-kiswahili', 'Kiswahili Language Activities', 'match-v1', 'Maamkizi na Msamiati', 'maamkizi-msamiati', 'KICD-G2-KIS-1.2', 'foundation', 'matching',
      'Oanisha kila neno la Kiswahili na picha na maana yake!',
      {
        pairs: [
          { left: 'Jua', leftVisual: 'sun', right: 'Sun', rightVisual: 'sun' },
          { left: 'Ndizi', leftVisual: 'banana', right: 'Banana', rightVisual: 'banana' },
          { left: 'Twiga', leftVisual: 'giraffe', right: 'Giraffe', rightVisual: 'giraffe' }
        ]
      },
      'Jua -> Sun; Ndizi -> Banana; Twiga -> Giraffe',
      'Kumbuka majina ya Kiswahili ya jua, ndizi na twiga!',
      'Vizuri sana! Jua ni Sun, Ndizi ni Banana, na Twiga ni Giraffe!',
      { variantGroup: 'g2-kis-match-a' }),

    // =========================================================================
    // GRADE 3 — LEARN & UNDERSTAND
    // =========================================================================
    mk(3, 'g3-maths', 'Mathematical Activities', 'sort-v1', 'Multiplication & Division', 'multiplication-division', 'KICD-G3-MATH-2.1', 'developing', 'sorting',
      'Drag each number into Multiples of 5 or Multiples of 3 (not 5)!',
      {
        buckets: [
          { id: 'm5', label: 'Multiples of 5', visualKind: 'basket-woven', subtitle: 'End in 0 or 5' },
          { id: 'm3', label: 'Multiples of 3', visualKind: 'basket-general', subtitle: '3, 6, 9, 12...' }
        ],
        items: [
          { id: 'n10', label: '10', bucket: 'm5', visualKind: 'coin' },
          { id: 'n9', label: '9', bucket: 'm3', visualKind: 'triangle' },
          { id: 'n25', label: '25', bucket: 'm5', visualKind: 'star' },
          { id: 'n12', label: '12', bucket: 'm3', visualKind: 'clock' }
        ]
      },
      '10 (m5), 9 (m3), 25 (m5), 12 (m3)',
      'Multiples of 5 always end in 0 or 5; 9 (3×3) and 12 (3×4) are multiples of 3!',
      'Sharp multiplication thinking! 10 & 25 are multiples of 5, while 9 & 12 are multiples of 3!',
      { variantGroup: 'g3-math-multiples-a' }),

    mk(3, 'g3-maths', 'Mathematical Activities', 'match-v1', 'Multiplication & Division', 'multiplication-division', 'KICD-G3-MATH-2.2', 'developing', 'matching',
      'Drag each multiplication story onto its exact total!',
      {
        pairs: [
          { left: '4 baskets × 3 mangoes', leftVisual: 'mango', right: '12 mangoes', rightVisual: 'star' },
          { left: '5 bunches × 4 bananas', leftVisual: 'banana', right: '20 bananas', rightVisual: 'basket-woven' },
          { left: '3 rows × 6 books', leftVisual: 'book', right: '18 books', rightVisual: 'school-bag' }
        ]
      },
      '4 baskets × 3 mangoes -> 12 mangoes; 5 bunches × 4 bananas -> 20 bananas; 3 rows × 6 books -> 18 books',
      'Multiply the number of groups by the number inside each group!',
      'Excellent! 4×3 = 12, 5×4 = 20, and 3×6 = 18!',
      { variantGroup: 'g3-math-mult-match-a' }),

    mk(3, 'g3-maths', 'Mathematical Activities', 'seq-v1', 'Multiplication & Division', 'multiplication-division', 'KICD-G3-MATH-1.4', 'developing', 'number-sequence',
      'Drag the missing multiples of 4 to complete the pattern!',
      { sequence: [4, 8, null, 16, null], answers: { 2: '12', 4: '20' }, choices: ['10', '12', '18', '20'] },
      '4, 8, 12, 16, 20', 'Add 4 each time: 4, 8, 12, 16, 20!',
      'Great work! 4 × 3 = 12 and 4 × 5 = 20!',
      { variantGroup: 'g3-seq-by4' }),

    mk(3, 'g3-env', 'Environmental Activities', 'sort-v1', 'Matter, Soil & Weather', 'matter-soil-weather', 'KICD-G3-ENV-2.1', 'developing', 'sorting',
      'Sort each everyday material into Solid or Liquid!',
      {
        buckets: [
          { id: 'solid', label: 'Solid', visualKind: 'stone', subtitle: 'Keeps its own shape' },
          { id: 'liquid', label: 'Liquid', visualKind: 'water-drop', subtitle: 'Flows & takes container shape' }
        ],
        items: [
          { id: 'stone', label: 'River Stone', bucket: 'solid', visualKind: 'stone' },
          { id: 'water', label: 'Clean Water', bucket: 'liquid', visualKind: 'water-drop' },
          { id: 'milk', label: 'Fresh Milk', bucket: 'liquid', visualKind: 'milk' },
          { id: 'book', label: 'Wooden Desk / Book', bucket: 'solid', visualKind: 'book' }
        ]
      },
      'River Stone (solid), Clean Water (liquid), Fresh Milk (liquid), Wooden Desk / Book (solid)',
      'Solids hold their shape, while liquids can be poured into a cup!',
      'Brilliant science classification! Stones and books are solids; water and milk are liquids!',
      { variantGroup: 'g3-env-matter-a' }),

    mk(3, 'g3-english', 'English Language Activities', 'sort-v1', 'Grammar & Tenses', 'grammar-tenses', 'KICD-G3-ENG-2.2', 'developing', 'sorting',
      'Sort the action verbs into Today (Present) and Yesterday (Past)!',
      {
        buckets: [
          { id: 'present', label: 'Today (Present)', visualKind: 'sun', subtitle: 'Happening now' },
          { id: 'past', label: 'Yesterday (Past)', visualKind: 'clock', subtitle: 'Already happened' }
        ],
        items: [
          { id: 'walk', label: 'walk', bucket: 'present', visualKind: 'pencil' },
          { id: 'walked', label: 'walked', bucket: 'past', visualKind: 'book' },
          { id: 'play', label: 'play', bucket: 'present', visualKind: 'football' },
          { id: 'played', label: 'played', bucket: 'past', visualKind: 'star' }
        ]
      },
      'walk (present), walked (past), play (present), played (past)',
      'Regular past-tense verbs often end in -ed (walked, played)!',
      'Well done! "walk" and "play" are present tense; "walked" and "played" are past tense!',
      { variantGroup: 'g3-eng-tenses-a' }),

    // =========================================================================
    // GRADE 4 — BUILD & APPLY (Upper Primary)
    // =========================================================================
    mk(4, 'g4-maths', 'Mathematics', 'sort-v1', 'Fractions & Decimals', 'fractions-decimals', 'KICD-G4-MATH-2.1', 'developing', 'sorting',
      'Drag each fraction into Less Than 1/2 or Half or More (>= 1/2)!',
      {
        buckets: [
          { id: 'less', label: 'Less than 1/2', visualKind: 'basket-light', subtitle: 'Smaller than half' },
          { id: 'more', label: 'Half or More (>= 1/2)', visualKind: 'basket-heavy', subtitle: 'Equal to or bigger than half' }
        ],
        items: [
          { id: 'f14', label: '1/4', bucket: 'less', visualKind: 'circle' },
          { id: 'f34', label: '3/4', bucket: 'more', visualKind: 'circle' },
          { id: 'f15', label: '1/5', bucket: 'less', visualKind: 'triangle' },
          { id: 'f58', label: '5/8', bucket: 'more', visualKind: 'square' }
        ]
      },
      '1/4 (less), 3/4 (more), 1/5 (less), 5/8 (more)',
      'Compare the numerator (top) to half of the denominator (bottom): 5 is more than half of 8!',
      'Excellent fraction reasoning! 1/4 & 1/5 are less than half; 3/4 & 5/8 are greater than half!',
      { variantGroup: 'g4-math-frac-sort-a' }),

    mk(4, 'g4-maths', 'Mathematics', 'match-v1', 'Geometry & Measurement', 'geometry-measurement', 'KICD-G4-MATH-3.2', 'developing', 'matching',
      'Drag each geometric shape onto its exact property!',
      {
        pairs: [
          { left: 'Triangle', leftVisual: 'triangle', right: '3 sides & 3 angles', rightVisual: 'triangle' },
          { left: 'Square', leftVisual: 'square', right: '4 equal sides & 4 right angles', rightVisual: 'square' },
          { left: 'Circle', leftVisual: 'circle', right: '1 curved edge, 0 corners', rightVisual: 'circle' }
        ]
      },
      'Triangle -> 3 sides & 3 angles; Square -> 4 equal sides & 4 right angles; Circle -> 1 curved edge, 0 corners',
      'Count the straight sides and right angles on each shape carefully!',
      'Great Grade 4 geometry mastery!',
      { variantGroup: 'g4-math-geom-match-a' }),

    mk(4, 'g4-maths', 'Mathematics', 'seq-v1', 'Whole Numbers & Operations', 'whole-numbers', 'KICD-G4-MATH-1.2', 'developing', 'number-sequence',
      'Drag the missing values into the number sequence (increasing by 25)!',
      { sequence: [100, 125, null, 175, null], answers: { 2: '150', 4: '200' }, choices: ['140', '150', '190', '200'] },
      '100, 125, 150, 175, 200', 'Add 25 to each term: 125 + 25 = 150 and 175 + 25 = 200!',
      'Spot on! 100, 125, 150, 175, 200!',
      { variantGroup: 'g4-seq-by25' }),

    mk(4, 'g4-science', 'Science and Technology', 'sort-v1', 'Living Things & Human Body', 'living-things', 'KICD-G4-SCI-1.2', 'developing', 'sorting',
      'Sort each animal into Vertebrates (with backbone) or Invertebrates (no backbone)!',
      {
        buckets: [
          { id: 'vert', label: 'Vertebrates', visualKind: 'lion', subtitle: 'Have a backbone' },
          { id: 'invert', label: 'Invertebrates', visualKind: 'butterfly', subtitle: 'No backbone' }
        ],
        items: [
          { id: 'fish', label: 'Tilapia Fish', bucket: 'vert', visualKind: 'fish' },
          { id: 'butterfly', label: 'Butterfly', bucket: 'invert', visualKind: 'butterfly' },
          { id: 'elephant', label: 'Kenyan Elephant', bucket: 'vert', visualKind: 'elephant' },
          { id: 'snail', label: 'Garden Bee / Insect', bucket: 'invert', visualKind: 'flower' }
        ]
      },
      'Tilapia Fish (vert), Butterfly (invert), Kenyan Elephant (vert), Garden Bee / Insect (invert)',
      'Fish and mammals have internal skeletons with backbones; insects are invertebrates!',
      'Excellent Grade 4 Science classification!',
      { variantGroup: 'g4-sci-vert-a' }),

    mk(4, 'g4-agriculture', 'Agriculture and Nutrition', 'sort-v1', 'Balanced Diet & Food Groups', 'balanced-diet', 'KICD-G4-AGR-2.1', 'developing', 'sorting',
      'Sort these Kenyan foods into Energy-Giving vs Protective (Vitamins)!',
      {
        buckets: [
          { id: 'energy', label: 'Energy-Giving', visualKind: 'maize', subtitle: 'Carbohydrates' },
          { id: 'protect', label: 'Protective Foods', visualKind: 'mango', subtitle: 'Vitamins & minerals' }
        ],
        items: [
          { id: 'maize', label: 'Ugali / Maize', bucket: 'energy', visualKind: 'maize' },
          { id: 'mango', label: 'Ripe Mango', bucket: 'protect', visualKind: 'mango' },
          { id: 'bread', label: 'Chapati / Bread', bucket: 'energy', visualKind: 'bread' },
          { id: 'sukuma', label: 'Sukuma Wiki', bucket: 'protect', visualKind: 'sukuma' }
        ]
      },
      'Ugali / Maize (energy), Ripe Mango (protect), Chapati / Bread (energy), Sukuma Wiki (protect)',
      'Grains like maize and wheat give energy, while fruits and leafy greens protect our health!',
      'Great nutrition knowledge! A balanced Kenyan meal combines carbohydrates, proteins, and protective foods!',
      { variantGroup: 'g4-agr-diet-a' }),

    mk(4, 'g4-social', 'Social Studies', 'match-v1', 'Kenya Physical Features & Compass', 'kenya-landforms', 'KICD-G4-SOC-1.1', 'developing', 'matching',
      'Match each Kenyan feature or map tool with its description!',
      {
        pairs: [
          { left: 'Mount Kenya', leftVisual: 'mountain', right: 'Highest mountain in Kenya', rightVisual: 'mountain' },
          { left: 'Compass Rose', leftVisual: 'compass', right: 'Shows North, East, South & West', rightVisual: 'compass' },
          { left: 'Lake Victoria', leftVisual: 'water-drop', right: 'Largest freshwater lake in East Africa', rightVisual: 'fish' }
        ]
      },
      'Mount Kenya -> Highest mountain in Kenya; Compass Rose -> Shows North, East, South & West; Lake Victoria -> Largest freshwater lake in East Africa',
      'Think of Kenya\'s famous snow-capped peak, map direction tool, and western lake!',
      'Brilliant Social Studies work!',
      { variantGroup: 'g4-soc-kenya-a' }),

    // =========================================================================
    // GRADE 5 — CHALLENGE & PROGRESS (Mature Upper Primary)
    // =========================================================================
    mk(5, 'g5-maths', 'Mathematics', 'sort-v1', 'Factors, Multiples & Primes', 'factors-primes', 'KICD-G5-MATH-1.2', 'challenge', 'sorting',
      'Classify each number into Prime Numbers or Composite Numbers!',
      {
        buckets: [
          { id: 'prime', label: 'Prime Numbers', visualKind: 'diamond', subtitle: 'Exactly 2 factors (1 & itself)' },
          { id: 'comp', label: 'Composite Numbers', visualKind: 'square', subtitle: 'More than 2 factors' }
        ],
        items: [
          { id: 'p7', label: '7', bucket: 'prime', visualKind: 'star' },
          { id: 'c12', label: '12', bucket: 'comp', visualKind: 'clock' },
          { id: 'p13', label: '13', bucket: 'prime', visualKind: 'diamond' },
          { id: 'c15', label: '15', bucket: 'comp', visualKind: 'coin' }
        ]
      },
      '7 (prime), 12 (comp), 13 (prime), 15 (comp)',
      'Check if each number divides evenly by any factor besides 1 and itself (e.g., 15 = 3 × 5)!',
      'Sharp Grade 5 number theory! 7 and 13 are prime; 12 (3×4) and 15 (3×5) are composite!',
      { variantGroup: 'g5-math-prime-a' }),

    mk(5, 'g5-maths', 'Mathematics', 'match-v1', 'Fractions, Decimals & Percentages', 'fractions-decimals-pct', 'KICD-G5-MATH-2.3', 'challenge', 'matching',
      'Match each fraction with its equivalent decimal value!',
      {
        pairs: [
          { left: '1/2', leftVisual: 'circle', right: '0.50', rightVisual: 'star' },
          { left: '1/4', leftVisual: 'square', right: '0.25', rightVisual: 'coin' },
          { left: '3/4', leftVisual: 'diamond', right: '0.75', rightVisual: 'trophy' }
        ]
      },
      '1/2 -> 0.50; 1/4 -> 0.25; 3/4 -> 0.75',
      'Think of dividing 100 shillings into halves (50) and quarters (25, 75)!',
      'Spot on! 1/2 = 0.50, 1/4 = 0.25, and 3/4 = 0.75!',
      { variantGroup: 'g5-math-fracdec-a' }),

    mk(5, 'g5-maths', 'Mathematics', 'seq-v1', 'Fractions, Decimals & Percentages', 'fractions-decimals-pct', 'KICD-G5-MATH-2.4', 'challenge', 'number-sequence',
      'Drag the missing decimal values into the sequence (adding 0.5 each step)!',
      { sequence: ['0.5', '1.0', null, '2.0', null], answers: { 2: '1.5', 4: '2.5' }, choices: ['1.2', '1.5', '2.2', '2.5'] },
      '0.5, 1.0, 1.5, 2.0, 2.5', 'Add 0.5 (half) each step: 1.0 + 0.5 = 1.5, and 2.0 + 0.5 = 2.5!',
      'Excellent decimal reasoning! 0.5, 1.0, 1.5, 2.0, 2.5!',
      { variantGroup: 'g5-seq-decimals' }),

    mk(5, 'g5-science', 'Science and Technology', 'sort-v1', 'Energy, Weather & Matter', 'energy-weather', 'KICD-G5-SCI-2.2', 'challenge', 'sorting',
      'Classify each energy source into Renewable or Non-Renewable!',
      {
        buckets: [
          { id: 'renew', label: 'Renewable Energy', visualKind: 'sun', subtitle: 'Naturally replenished' },
          { id: 'nonrenew', label: 'Non-Renewable', visualKind: 'stone', subtitle: 'Limited underground supply' }
        ],
        items: [
          { id: 'solar', label: 'Solar Power (Sun)', bucket: 'renew', visualKind: 'sun' },
          { id: 'coal', label: 'Coal Fuel', bucket: 'nonrenew', visualKind: 'stone' },
          { id: 'wind', label: 'Lake Turkana Wind', bucket: 'renew', visualKind: 'cloud' },
          { id: 'petrol', label: 'Petrol (Fossil Fuel)', bucket: 'nonrenew', visualKind: 'water-jug' }
        ]
      },
      'Solar Power (Sun) (renew), Coal Fuel (nonrenew), Lake Turkana Wind (renew), Petrol (Fossil Fuel) (nonrenew)',
      'Kenya generates clean renewable electricity from sunlight and wind at Lake Turkana!',
      'Excellent Grade 5 Science! Sunlight and wind renew naturally; coal and petrol are finite fossil fuels!',
      { variantGroup: 'g5-sci-energy-a' }),

    mk(5, 'g5-science', 'Science and Technology', 'match-v1', 'Energy, Weather & Matter', 'energy-weather', 'KICD-G5-SCI-2.3', 'challenge', 'matching',
      'Match each weather station instrument or stage to what it measures or does!',
      {
        pairs: [
          { left: 'Rain Gauge', leftVisual: 'rain', right: 'Measures rainfall in mm', rightVisual: 'water-drop' },
          { left: 'Wind Vane', leftVisual: 'compass', right: 'Shows wind direction', rightVisual: 'compass' },
          { left: 'Solar Heat', leftVisual: 'sun', right: 'Drives water evaporation', rightVisual: 'cloud' }
        ]
      },
      'Rain Gauge -> Measures rainfall in mm; Wind Vane -> Shows wind direction; Solar Heat -> Drives water evaporation',
      'Think of how meteorologists measure rain and wind direction, and how the sun warms surface water!',
      'Super Grade 5 Science accuracy!',
      { variantGroup: 'g5-sci-weather-a' }),

    mk(5, 'g5-agriculture', 'Agriculture and Nutrition', 'sort-v1', 'Soil Conservation & Mulching', 'soil-conservation', 'KICD-G5-AGR-1.2', 'challenge', 'sorting',
      'Sort each farming practice into Protects Fertile Soil vs Causes Soil Erosion!',
      {
        buckets: [
          { id: 'protect', label: 'Protects Soil', visualKind: 'leaf', subtitle: 'Keeps soil fertile & moist' },
          { id: 'erode', label: 'Causes Erosion', visualKind: 'rain', subtitle: 'Washes or blows topsoil away' }
        ],
        items: [
          { id: 'mulch', label: 'Mulching with Dry Grass', bucket: 'protect', visualKind: 'leaf' },
          { id: 'trees', label: 'Planting Cover Trees', bucket: 'protect', visualKind: 'tree' },
          { id: 'cut', label: 'Cutting All Hillside Trees', bucket: 'erode', visualKind: 'mountain' },
          { id: 'bare', label: 'Leaving Steep Slopes Bare', bucket: 'erode', visualKind: 'rain' }
        ]
      },
      'Mulching with Dry Grass (protect), Planting Cover Trees (protect), Cutting All Hillside Trees (erode), Leaving Steep Slopes Bare (erode)',
      'Mulch and tree roots hold moisture and anchor fertile topsoil during heavy rains!',
      'Great Grade 5 Agriculture & Nutrition understanding!',
      { variantGroup: 'g5-agr-soil-a' })
  );

  return out;
}

module.exports = { getAllInteractiveV2Questions };

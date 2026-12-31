/**
 * Myro Educational Platform — Central Kenyan CBC Primary Mathematics Question Bank (Grades 1–5)
 *
 * Every question is deterministically structured, mathematically verified, aligned to KICD CBC strands,
 * and rich in everyday Kenyan contexts (mangoes, bananas, oranges, local markets, school supplies, KES).
 * Seeded centrally into SQLite `primary_questions` by `primary_learning_engine.js`.
 */
'use strict';

function uniqueNumericOptions(correct, offsets, minVal = 0) {
  const set = new Set([String(correct)]);
  for (const off of offsets) {
    const v = correct + off;
    if (v >= minVal && !set.has(String(v))) set.add(String(v));
  }
  let bump = 1;
  while (set.size < 4) {
    const v = correct + bump;
    if (v >= minVal) set.add(String(v));
    bump++;
  }
  return Array.from(set).sort((a, b) => Number(a) - Number(b));
}

function uniqueThreeOptions(correct, offsets, minVal = 0) {
  const set = new Set([String(correct)]);
  for (const off of offsets) {
    const v = correct + off;
    if (v >= minVal && !set.has(String(v))) set.add(String(v));
    if (set.size >= 3) break;
  }
  let bump = 1;
  while (set.size < 3) {
    const v = correct + bump;
    if (v >= minVal) set.add(String(v));
    bump++;
  }
  return Array.from(set).sort((a, b) => Number(a) - Number(b));
}

function buildGrade1MathQuestions() {
  const qs = [];
  const base = {
    grade: 'Grade 1',
    gradeNum: 1,
    subjectKey: 'g1-maths',
    subjectName: 'Mathematical Activities',
    xpValue: 5,
    starWeight: 1
  };

  // --- Topic 1: Counting Mangoes & Everyday Objects (1–10) ---
  const counterSeeds = [
    { id: 'cnt-vc-1', itemKind: 'mango', label: 'mango', plural: 'mangoes', target: 4, avail: 8, story: 'Help Mia pick 4 ripe mangoes from Grandma’s tree in Murang’a!' },
    { id: 'cnt-vc-2', itemKind: 'apple', label: 'apple', plural: 'apples', target: 5, avail: 9, story: 'Help Mia collect 5 red apples into her market basket!' },
    { id: 'cnt-vc-3', itemKind: 'orange', label: 'orange', plural: 'oranges', target: 6, avail: 10, story: 'Put 6 sweet oranges into the basket for Mama’s fruit stall!' },
    { id: 'cnt-vc-4', itemKind: 'star', label: 'star', plural: 'stars', target: 7, avail: 10, story: 'Catch 7 shiny golden stars in the night sky!' },
    { id: 'cnt-vc-5', itemKind: 'flower', label: 'flower', plural: 'flowers', target: 3, avail: 7, story: 'Pick 3 bright flowers for your classroom table!' },
    { id: 'cnt-vc-6', itemKind: 'mango', label: 'mango', plural: 'mangoes', target: 8, avail: 10, story: 'Count carefully and place 8 mangoes in the wooden crate!' }
  ];
  for (const c of counterSeeds) {
    qs.push({
      ...base,
      id: `pq-g1-math-${c.id}`,
      topic: 'Counting Mangoes & Objects (1–10)',
      topicSlug: 'counting-1-10',
      learningObjective: 'Count concrete objects accurately from 1 to 10.',
      kicdRef: 'KICD-G1-MATH-1.1',
      difficulty: c.target <= 5 ? 'foundation' : 'developing',
      questionType: 'visual-counter',
      prompt: c.story,
      visual: null,
      payload: { itemKind: c.itemKind, itemLabel: c.label, itemPlural: c.plural, targetCount: c.target, totalAvailable: c.avail },
      correctAnswer: String(c.target),
      hint: `Tap each ${c.label} one by one and count out loud up to ${c.target}.`,
      explanation: `When you count one by one from 1 up to ${c.target}, you put ${c.target} ${c.plural} in the basket!`
    });
  }

  const picCountSeeds = [
    { id: 'cnt-mcq-1', kind: 'mango', plural: 'mangoes', n: 3, prompt: 'How many mangoes can you see here?' },
    { id: 'cnt-mcq-2', kind: 'orange', plural: 'oranges', n: 5, prompt: 'Count the sweet oranges on the table. How many are there?' },
    { id: 'cnt-mcq-3', kind: 'star', plural: 'stars', n: 6, prompt: 'How many golden stars are shining here?' },
    { id: 'cnt-mcq-4', kind: 'flower', plural: 'flowers', n: 4, prompt: 'Count the flowers in the school garden. How many are there?' },
    { id: 'cnt-mcq-5', kind: 'apple', plural: 'apples', n: 7, prompt: 'How many red apples did Amina pack?' },
    { id: 'cnt-mcq-6', kind: 'mango', plural: 'mangoes', n: 9, prompt: 'Count every mango carefully! How many mangoes are there?' },
    { id: 'cnt-mcq-7', kind: 'star', plural: 'stars', n: 8, prompt: 'Count the stars in Mia’s jar. How many stars are there?' },
    { id: 'cnt-mcq-8', kind: 'orange', plural: 'oranges', n: 10, prompt: 'Count all the oranges for the picnic. How many are there?' }
  ];
  for (const p of picCountSeeds) {
    qs.push({
      ...base,
      id: `pq-g1-math-${p.id}`,
      topic: 'Counting Mangoes & Objects (1–10)',
      topicSlug: 'counting-1-10',
      learningObjective: 'Identify and match object quantities 1 to 10 with numerals.',
      kicdRef: 'KICD-G1-MATH-1.1',
      difficulty: p.n <= 5 ? 'foundation' : 'developing',
      questionType: 'mcq',
      prompt: p.prompt,
      visual: { kind: p.kind, count: p.n, layout: 'grid' },
      payload: { options: uniqueThreeOptions(p.n, [-1, 1, 2], 1) },
      correctAnswer: String(p.n),
      hint: `Point to each picture and count: 1, 2, 3... stop on the last one!`,
      explanation: `There are ${p.n} ${p.plural} when we count each one carefully.`
    });
  }

  // --- Topic 2: Numbers 11 to 20 & Number Order ---
  const seqSeeds = [
    { id: 'seq-1', seq: ['1', '2', null, '4', null], ans: { 2: '3', 4: '5' }, choices: ['3', '5', '6', '8'], diff: 'foundation', prompt: 'Fill the missing stepping stones from 1 to 5!' },
    { id: 'seq-2', seq: ['5', null, '7', null, '9'], ans: { 1: '6', 3: '8' }, choices: ['4', '6', '8', '10'], diff: 'foundation', prompt: 'Complete the missing numbers from 5 to 9!' },
    { id: 'seq-3', seq: ['11', '12', null, '14', null], ans: { 2: '13', 4: '15' }, choices: ['13', '15', '16', '18'], diff: 'developing', prompt: 'Light up the missing star stones from 11 to 15!' },
    { id: 'seq-4', seq: ['15', null, '17', null, '19'], ans: { 1: '16', 3: '18' }, choices: ['14', '16', '18', '20'], diff: 'developing', prompt: 'Help Mia finish the number path from 15 to 19!' },
    { id: 'seq-5', seq: ['12', null, '14', '15', null], ans: { 1: '13', 4: '16' }, choices: ['11', '13', '16', '17'], diff: 'developing', prompt: 'Fill in the two missing numbers on the stepping stones!' },
    { id: 'seq-6', seq: ['16', '17', null, '19', null], ans: { 2: '18', 4: '20' }, choices: ['15', '18', '20', '14'], diff: 'challenge', prompt: 'Reach 20 by filling the two blank stones!' }
  ];
  for (const s of seqSeeds) {
    qs.push({
      ...base,
      id: `pq-g1-math-${s.id}`,
      topic: 'Numbers 11 to 20 & Ordering',
      topicSlug: 'numbers-11-20',
      learningObjective: 'Recognise, read, and order whole numbers from 1 to 20.',
      kicdRef: 'KICD-G1-MATH-1.2',
      difficulty: s.diff,
      questionType: 'number-sequence',
      prompt: s.prompt,
      visual: null,
      payload: { sequence: s.seq, answers: s.ans, choices: s.choices },
      correctAnswer: JSON.stringify(s.ans),
      hint: 'Count forward step by step: each stone is 1 more than the stone before it.',
      explanation: `Putting the numbers in order gives: ${s.seq.map((v, i) => v === null ? s.ans[i] : v).join(', ')}.`
    });
  }

  const numOrderMcqs = [
    { id: 'n11-1', prompt: 'Which number comes right after 12?', ans: '13', opts: ['11', '13', '14'], exp: 'Counting on from 12: 12, 13! So 13 comes right after 12.' },
    { id: 'n11-2', prompt: 'Which number comes right before 16?', ans: '15', opts: ['14', '15', '17'], exp: '15 is 1 less than 16, so 15 comes right before 16.' },
    { id: 'n11-3', prompt: 'One full ten and 4 more makes which number?', ans: '14', opts: ['12', '14', '16'], exp: '10 and 4 more equals 14.' },
    { id: 'n11-4', prompt: 'One full ten and 8 more makes which number?', ans: '18', opts: ['16', '18', '19'], exp: '10 plus 8 ones makes 18.' },
    { id: 'n11-5', prompt: 'Which number is BIGGER: 17 or 13?', ans: '17', opts: ['13', '17', 'Both are equal'], exp: '17 has more ones than 13, so 17 is bigger.' },
    { id: 'n11-6', prompt: 'Which number is SMALLER: 11 or 19?', ans: '11', opts: ['11', '19', '15'], exp: '11 comes before 19 when counting, so 11 is smaller.' },
    { id: 'n11-7', prompt: 'What number comes between 18 and 20?', ans: '19', opts: ['17', '19', '21'], exp: 'Counting 18, 19, 20 shows 19 is right in between.' },
    { id: 'n11-8', prompt: 'How do we write the word "fifteen" as a number?', ans: '15', opts: ['13', '15', '18'], exp: 'Fifteen is 1 ten and 5 ones, written as 15.' }
  ];
  for (const q of numOrderMcqs) {
    qs.push({
      ...base,
      id: `pq-g1-math-${q.id}`,
      topic: 'Numbers 11 to 20 & Ordering',
      topicSlug: 'numbers-11-20',
      learningObjective: 'Compare and identify numbers between 11 and 20.',
      kicdRef: 'KICD-G1-MATH-1.2',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: q.prompt,
      visual: { kind: 'star', count: 3, layout: 'single' },
      payload: { options: q.opts },
      correctAnswer: q.ans,
      hint: 'Count quietly from 10 up to 20 to check the order!',
      explanation: q.exp
    });
  }

  // --- Topic 3: Simple Addition Within 10 ---
  const addSeeds = [
    { id: 'add-1', a: 2, b: 1, kind: 'mango', item: 'mangoes', story: 'Mia has 2 mangoes and picks 1 more mango. How many mangoes altogether?' },
    { id: 'add-2', a: 2, b: 3, kind: 'apple', item: 'apples', story: 'Juma has 2 apples and Amina gives him 3 more. How many apples now?' },
    { id: 'add-3', a: 3, b: 4, kind: 'mango', item: 'mangoes', story: 'There are 3 mangoes in one basket and 4 in another. How many mangoes in total?' },
    { id: 'add-4', a: 4, b: 2, kind: 'orange', item: 'oranges', story: 'Mama buys 4 oranges and then 2 more oranges. How many oranges altogether?' },
    { id: 'add-5', a: 5, b: 3, kind: 'star', item: 'stars', story: 'You earned 5 stars in the morning and 3 stars after lunch. How many stars now?' },
    { id: 'add-6', a: 4, b: 5, kind: 'flower', item: 'flowers', story: '4 flowers bloom on Monday and 5 more bloom on Tuesday. How many flowers in total?' },
    { id: 'add-7', a: 6, b: 2, kind: 'apple', item: 'apples', story: 'Count 6 apples plus 2 apples. How many apples altogether?' },
    { id: 'add-8', a: 5, b: 5, kind: 'star', item: 'stars', story: '5 stars on the left and 5 stars on the right make how many stars?' },
    { id: 'add-9', a: 3, b: 3, kind: 'orange', item: 'oranges', story: 'Two friends each bring 3 oranges. How many oranges do they have together?' },
    { id: 'add-10', a: 6, b: 4, kind: 'mango', item: 'mangoes', story: '6 ripe mangoes plus 4 more mangoes equals how many mangoes?' },
    { id: 'add-11', a: 7, b: 2, kind: 'star', item: 'stars', story: 'What is 7 + 2?' },
    { id: 'add-12', a: 1, b: 6, kind: 'flower', item: 'flowers', story: '1 flower plus 6 flowers makes how many flowers?' }
  ];
  for (const s of addSeeds) {
    const sum = s.a + s.b;
    qs.push({
      ...base,
      id: `pq-g1-math-${s.id}`,
      topic: 'Simple Addition Within 10',
      topicSlug: 'addition-within-10',
      learningObjective: 'Add two single-digit numbers with a sum up to 10.',
      kicdRef: 'KICD-G1-MATH-1.3',
      difficulty: sum <= 6 ? 'foundation' : 'developing',
      questionType: 'mcq',
      prompt: s.story,
      visual: { kind: s.kind, leftCount: s.a, rightCount: s.b, op: '+', layout: 'group-add' },
      payload: { options: uniqueThreeOptions(sum, [-1, 1, 2], 1) },
      correctAnswer: String(sum),
      hint: `Start at ${s.a} and count forward ${s.b} more!`,
      explanation: `${s.a} + ${s.b} = ${sum}. Counting both groups together gives ${sum} ${s.item}!`
    });
  }

  // Interactive visual-counter addition!
  qs.push({
    ...base,
    id: 'pq-g1-math-add-vc-1',
    topic: 'Simple Addition Within 10',
    topicSlug: 'addition-within-10',
    learningObjective: 'Model simple addition by collecting objects together.',
    kicdRef: 'KICD-G1-MATH-1.3',
    difficulty: 'developing',
    questionType: 'visual-counter',
    prompt: 'Mia has 3 mangoes and finds 4 more (3 + 4). Put the total number of mangoes into the basket!',
    visual: null,
    payload: { itemKind: 'mango', itemLabel: 'mango', itemPlural: 'mangoes', targetCount: 7, totalAvailable: 10 },
    correctAnswer: '7',
    hint: 'Count 3 first, then keep counting 4 more: 4, 5, 6, 7!',
    explanation: '3 mangoes plus 4 mangoes equals 7 mangoes altogether!'
  });

  // --- Topic 4: Simple Subtraction Within 10 ---
  const subSeeds = [
    { id: 'sub-1', a: 5, b: 2, kind: 'mango', item: 'mangoes', story: 'Mia had 5 mangoes and ate 2. How many mangoes are left?' },
    { id: 'sub-2', a: 6, b: 1, kind: 'orange', item: 'oranges', story: 'There were 6 oranges on a tray. 1 rolled away. How many remain?' },
    { id: 'sub-3', a: 7, b: 3, kind: 'star', item: 'stars', story: '7 stars were glowing and 3 hid behind a cloud. How many stars can you still see?' },
    { id: 'sub-4', a: 8, b: 4, kind: 'apple', item: 'apples', story: 'Baraka had 8 apples and shared 4 with his sister. How many are left?' },
    { id: 'sub-5', a: 9, b: 4, kind: 'star', item: 'stars', story: 'What is 9 take away 4 (9 − 4)?' },
    { id: 'sub-6', a: 10, b: 3, kind: 'mango', item: 'mangoes', story: 'A basket held 10 mangoes. Mama sold 3 at the market. How many mangoes are left?' },
    { id: 'sub-7', a: 6, b: 4, kind: 'flower', item: 'flowers', story: '6 flowers were in a vase. 4 were given to Teacher Grace. How many stay in the vase?' },
    { id: 'sub-8', a: 9, b: 2, kind: 'orange', item: 'oranges', story: '9 oranges minus 2 oranges equals how many oranges?' },
    { id: 'sub-9', a: 10, b: 5, kind: 'apple', item: 'apples', story: '10 apples take away 5 apples leaves how many apples?' },
    { id: 'sub-10', a: 7, b: 5, kind: 'mango', item: 'mangoes', story: 'What is 7 − 5?' }
  ];
  for (const s of subSeeds) {
    const diff = s.a - s.b;
    qs.push({
      ...base,
      id: `pq-g1-math-${s.id}`,
      topic: 'Simple Subtraction Within 10',
      topicSlug: 'subtraction-within-10',
      learningObjective: 'Subtract single-digit numbers within 10 using take-away.',
      kicdRef: 'KICD-G1-MATH-1.4',
      difficulty: s.a <= 6 ? 'foundation' : 'developing',
      questionType: 'mcq',
      prompt: s.story,
      visual: { kind: s.kind, totalCount: s.a, takeAway: s.b, layout: 'take-away' },
      payload: { options: uniqueThreeOptions(diff, [-1, 1, 2], 0) },
      correctAnswer: String(diff),
      hint: `Count ONLY the ${s.item} that are NOT crossed out!`,
      explanation: `${s.a} − ${s.b} = ${diff}. Taking away ${s.b} from ${s.a} leaves ${diff} ${s.item}.`
    });
  }

  // --- Topic 5: Shapes & Sorting ---
  qs.push(
    {
      ...base,
      id: 'pq-g1-math-shp-match-1',
      topic: 'Shapes & Sorting Sizes',
      topicSlug: 'shapes-and-sorting',
      learningObjective: 'Identify circles, squares, rectangles, and triangles in everyday objects.',
      kicdRef: 'KICD-G1-MATH-3.1',
      difficulty: 'foundation',
      questionType: 'matching',
      prompt: 'Match each everyday object to its shape!',
      visual: null,
      payload: {
        pairs: [
          { left: 'Bicycle wheel', right: 'Circle' },
          { left: 'Classroom door', right: 'Rectangle' },
          { left: 'Samosa snack', right: 'Triangle' }
        ]
      },
      correctAnswer: JSON.stringify({ 0: 'Circle', 1: 'Rectangle', 2: 'Triangle' }),
      hint: 'A wheel is round like a circle, and a samosa has 3 corners like a triangle!',
      explanation: 'A wheel is a circle, a door is a rectangle, and a samosa is shaped like a triangle!'
    },
    {
      ...base,
      id: 'pq-g1-math-shp-sort-1',
      topic: 'Shapes & Sorting Sizes',
      topicSlug: 'shapes-and-sorting',
      learningObjective: 'Sort familiar Kenyan objects by size (big vs small).',
      kicdRef: 'KICD-G1-MATH-2.1',
      difficulty: 'foundation',
      questionType: 'sorting',
      prompt: 'Sort each Kenyan animal or object into Big Things or Small Things!',
      visual: null,
      payload: {
        buckets: [{ id: 'big', label: 'Big Things' }, { id: 'small', label: 'Small Things' }],
        items: [
          { id: 'elephant', label: 'Elephant', bucket: 'big' },
          { id: 'ant', label: 'Tiny Ant', bucket: 'small' },
          { id: 'schoolbus', label: 'School Bus', bucket: 'big' },
          { id: 'pencil', label: 'Pencil', bucket: 'small' }
        ]
      },
      correctAnswer: JSON.stringify({ elephant: 'big', ant: 'small', schoolbus: 'big', pencil: 'small' }),
      hint: 'Think: can it fit inside your school bag? Small things can!',
      explanation: 'An elephant and a school bus are big; an ant and a pencil are small.'
    },
    {
      ...base,
      id: 'pq-g1-math-shp-mcq-1',
      topic: 'Shapes & Sorting Sizes',
      topicSlug: 'shapes-and-sorting',
      learningObjective: 'Recognise basic 2D shape properties.',
      kicdRef: 'KICD-G1-MATH-3.1',
      difficulty: 'foundation',
      questionType: 'mcq',
      prompt: 'How many sides does a triangle have?',
      visual: { kind: 'house', count: 1, layout: 'single' },
      payload: { options: ['2', '3', '4'] },
      correctAnswer: '3',
      hint: 'Think of a samosa — count its straight edges!',
      explanation: 'Every triangle has exactly 3 straight sides and 3 corners.'
    },
    {
      ...base,
      id: 'pq-g1-math-shp-mcq-2',
      topic: 'Shapes & Sorting Sizes',
      topicSlug: 'shapes-and-sorting',
      learningObjective: 'Recognise circles and squares.',
      kicdRef: 'KICD-G1-MATH-3.1',
      difficulty: 'foundation',
      questionType: 'mcq',
      prompt: 'Which shape is completely round with NO corners?',
      visual: { kind: 'sun', count: 1, layout: 'single' },
      payload: { options: ['Circle', 'Square', 'Triangle'] },
      correctAnswer: 'Circle',
      hint: 'Look at the round sun or a Kenyan coin!',
      explanation: 'A circle is smooth and round with zero sharp corners.'
    },
    {
      ...base,
      id: 'pq-g1-math-shp-mcq-3',
      topic: 'Shapes & Sorting Sizes',
      topicSlug: 'shapes-and-sorting',
      learningObjective: 'Recognise squares.',
      kicdRef: 'KICD-G1-MATH-3.1',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: 'A square has 4 sides. What is special about all 4 sides of a square?',
      visual: { kind: 'book', count: 1, layout: 'single' },
      payload: { options: ['All 4 sides are equal', 'They are all curved', 'Only 2 sides touch'] },
      correctAnswer: 'All 4 sides are equal',
      hint: 'A square looks the exact same width and height.',
      explanation: 'A square has 4 straight sides that are all the exact same length!'
    }
  );

  // --- Topic 6: Measurement, Kenyan Coins & Time of Day ---
  qs.push(
    {
      ...base,
      id: 'pq-g1-math-meas-sort-1',
      topic: 'Measurement, Kenyan Coins & Time of Day',
      topicSlug: 'measurement-coins-time',
      learningObjective: 'Compare mass of everyday objects as heavy or light.',
      kicdRef: 'KICD-G1-MATH-2.2',
      difficulty: 'foundation',
      questionType: 'sorting',
      prompt: 'Sort these items into Heavy or Light!',
      visual: null,
      payload: {
        buckets: [{ id: 'heavy', label: 'Heavy' }, { id: 'light', label: 'Light' }],
        items: [
          { id: 'stone', label: 'Big Stone', bucket: 'heavy' },
          { id: 'feather', label: 'Bird Feather', bucket: 'light' },
          { id: 'waterbucket', label: 'Full Water Bucket', bucket: 'heavy' },
          { id: 'leaf', label: 'Dry Leaf', bucket: 'light' }
        ]
      },
      correctAnswer: JSON.stringify({ stone: 'heavy', feather: 'light', waterbucket: 'heavy', leaf: 'light' }),
      hint: 'Which items can a breeze blow easily? Those are light!',
      explanation: 'A stone and a full water bucket are heavy; a feather and a dry leaf are light.'
    },
    {
      ...base,
      id: 'pq-g1-math-meas-match-1',
      topic: 'Measurement, Kenyan Coins & Time of Day',
      topicSlug: 'measurement-coins-time',
      learningObjective: 'Relate daily activities to morning, afternoon, and night.',
      kicdRef: 'KICD-G1-MATH-2.4',
      difficulty: 'foundation',
      questionType: 'matching',
      prompt: 'Match each activity to the right time of day!',
      visual: null,
      payload: {
        pairs: [
          { left: 'Waking up & going to school', right: 'Morning' },
          { left: 'Eating lunch at school', right: 'Afternoon' },
          { left: 'Seeing stars & sleeping', right: 'Night' }
        ]
      },
      correctAnswer: JSON.stringify({ 0: 'Morning', 1: 'Afternoon', 2: 'Night' }),
      hint: 'When do stars come out in the sky?',
      explanation: 'We wake up in the morning, eat lunch in the afternoon, and sleep at night.'
    },
    {
      ...base,
      id: 'pq-g1-math-meas-1',
      topic: 'Measurement, Kenyan Coins & Time of Day',
      topicSlug: 'measurement-coins-time',
      learningObjective: 'Identify Kenyan coins (1/=, 5/=, 10/=) and compare values.',
      kicdRef: 'KICD-G1-MATH-2.5',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: 'Which Kenyan coin has the BIGGEST value: 1 shilling, 5 shillings, or 10 shillings?',
      visual: { kind: 'star', count: 1, layout: 'single' },
      payload: { options: ['1 shilling (1/=)', '5 shillings (5/=)', '10 shillings (10/=)'] },
      correctAnswer: '10 shillings (10/=)',
      hint: 'Compare the numbers 1, 5, and 10 — which number is biggest?',
      explanation: '10 is bigger than 5 and 1, so the 10-shilling coin (10/=) has the biggest value!'
    },
    {
      ...base,
      id: 'pq-g1-math-meas-2',
      topic: 'Measurement, Kenyan Coins & Time of Day',
      topicSlug: 'measurement-coins-time',
      learningObjective: 'Add small Kenyan coin values within 10.',
      kicdRef: 'KICD-G1-MATH-2.5',
      difficulty: 'challenge',
      questionType: 'mcq',
      prompt: 'Amina has two 5-shilling coins (5/= + 5/=). How many shillings does she have altogether?',
      visual: { kind: 'star', count: 2, layout: 'single' },
      payload: { options: ['5 shillings', '10 shillings', '15 shillings'] },
      correctAnswer: '10 shillings',
      hint: 'Count 5 fingers on one hand and 5 fingers on the other hand!',
      explanation: '5 shillings + 5 shillings = 10 shillings (KES 10)!'
    },
    {
      ...base,
      id: 'pq-g1-math-meas-3',
      topic: 'Measurement, Kenyan Coins & Time of Day',
      topicSlug: 'measurement-coins-time',
      learningObjective: 'Compare lengths of everyday objects (longer vs shorter).',
      kicdRef: 'KICD-G1-MATH-2.1',
      difficulty: 'foundation',
      questionType: 'mcq',
      prompt: 'Which one is LONGER: a wooden ruler or a small rubber eraser?',
      visual: { kind: 'pencil', count: 1, layout: 'single' },
      payload: { options: ['A wooden ruler', 'A small eraser', 'Both are the same'] },
      correctAnswer: 'A wooden ruler',
      hint: 'Picture holding a ruler next to a tiny eraser on your desk.',
      explanation: 'A wooden ruler stretches much further than a small eraser, so the ruler is longer.'
    },
    {
      ...base,
      id: 'pq-g1-math-meas-4',
      topic: 'Measurement, Kenyan Coins & Time of Day',
      topicSlug: 'measurement-coins-time',
      learningObjective: 'Compare capacity (holds more vs holds less).',
      kicdRef: 'KICD-G1-MATH-2.3',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: 'Which container holds MORE water: a small teacup or a big jerrycan?',
      visual: { kind: 'house', count: 1, layout: 'single' },
      payload: { options: ['A small teacup', 'A big jerrycan', 'A spoon'] },
      correctAnswer: 'A big jerrycan',
      hint: 'A jerrycan can fill many cups of water!',
      explanation: 'A big jerrycan holds much more water than a teacup or a spoon.'
    },
    {
      ...base,
      id: 'pq-g1-math-meas-5',
      topic: 'Measurement, Kenyan Coins & Time of Day',
      topicSlug: 'measurement-coins-time',
      learningObjective: 'Order days of the week.',
      kicdRef: 'KICD-G1-MATH-2.4',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: 'Which day of the week comes right after Monday?',
      visual: { kind: 'sun', count: 1, layout: 'single' },
      payload: { options: ['Sunday', 'Tuesday', 'Friday'] },
      correctAnswer: 'Tuesday',
      hint: 'Say the days of the week: Sunday, Monday, ...',
      explanation: 'Tuesday always comes right after Monday!'
    }
  );

  return qs;
}

function buildGrade2MathQuestions() {
  const qs = [];
  const base = {
    grade: 'Grade 2',
    gradeNum: 2,
    subjectKey: 'g2-maths',
    subjectName: 'Mathematical Activities',
    xpValue: 6,
    starWeight: 1
  };

  // --- Topic 1: Place Value (Tens & Ones up to 100) & Skip Counting ---
  const pvSeeds = [
    { id: 'pv-1', n: 24, tens: 2, ones: 4, q: 'How many TENS are in the number 24?', ans: '2' },
    { id: 'pv-2', n: 37, tens: 3, ones: 7, q: 'How many ONES are in the number 37?', ans: '7' },
    { id: 'pv-3', n: 56, tens: 5, ones: 6, q: '5 tens and 6 ones make which number?', ans: '56' },
    { id: 'pv-4', n: 82, tens: 8, ones: 2, q: '8 tens and 2 ones make which number?', ans: '82' },
    { id: 'pv-5', n: 40, tens: 4, ones: 0, q: 'What is the value of 4 tens and 0 ones?', ans: '40' },
    { id: 'pv-6', n: 69, tens: 6, ones: 9, q: 'What digit is in the TENS place of 69?', ans: '6' },
    { id: 'pv-7', n: 93, tens: 9, ones: 3, q: '9 tens + 3 ones = ?', ans: '93' },
    { id: 'pv-8', n: 75, tens: 7, ones: 5, q: 'What is the place value of 5 in 75?', ans: 'Ones', opts: ['Ones', 'Tens', 'Hundreds'] }
  ];
  for (const p of pvSeeds) {
    qs.push({
      ...base,
      id: `pq-g2-math-${p.id}`,
      topic: 'Tens, Ones & Skip Counting to 100',
      topicSlug: 'tens-ones-100',
      learningObjective: 'Identify tens and ones in 2-digit numbers up to 100.',
      kicdRef: 'KICD-G2-MATH-1.1',
      difficulty: 'foundation',
      questionType: 'mcq',
      prompt: p.q,
      visual: null,
      payload: { options: p.opts || uniqueThreeOptions(Number(p.ans), [-1, 1, 10], 0) },
      correctAnswer: p.ans,
      hint: 'The first digit of a 2-digit number shows TENS; the second digit shows ONES.',
      explanation: `In ${p.n}, there are ${p.tens} tens and ${p.ones} ones.`
    });
  }

  const g2Seqs = [
    { id: 'seq-1', seq: ['10', '20', null, '40', null], ans: { 2: '30', 4: '50' }, choices: ['25', '30', '45', '50'], prompt: 'Count forward in 10s! Fill in the two missing numbers.' },
    { id: 'seq-2', seq: ['5', '10', null, '20', null], ans: { 2: '15', 4: '25' }, choices: ['12', '15', '25', '30'], prompt: 'Skip-count by 5s to complete the stepping stones!' },
    { id: 'seq-3', seq: ['2', '4', null, '8', null], ans: { 2: '6', 4: '10' }, choices: ['5', '6', '9', '10'], prompt: 'Count in 2s! Fill in the missing even numbers.' },
    { id: 'seq-4', seq: ['60', '70', null, '90', null], ans: { 2: '80', 4: '100' }, choices: ['75', '80', '95', '100'], prompt: 'Count in 10s all the way to 100!' }
  ];
  for (const s of g2Seqs) {
    qs.push({
      ...base,
      id: `pq-g2-math-${s.id}`,
      topic: 'Tens, Ones & Skip Counting to 100',
      topicSlug: 'tens-ones-100',
      learningObjective: 'Skip-count forward in 2s, 5s, and 10s up to 100.',
      kicdRef: 'KICD-G2-MATH-1.2',
      difficulty: 'developing',
      questionType: 'number-sequence',
      prompt: s.prompt,
      visual: null,
      payload: { sequence: s.seq, answers: s.ans, choices: s.choices },
      correctAnswer: JSON.stringify(s.ans),
      hint: 'Look at how much each number jumps from one stone to the next!',
      explanation: `Following the skip-count pattern gives: ${s.seq.map((v, i) => v === null ? s.ans[i] : v).join(', ')}.`
    });
  }

  // --- Topic 2: Addition & Subtraction Within 100 ---
  const g2Ops = [
    { id: 'op-1', a: 14, b: 5, op: '+', story: 'Kobe had 14 marbles and won 5 more. How many marbles now?', type: 'mcq' },
    { id: 'op-2', a: 23, b: 14, op: '+', story: 'A Kisumu stall sold 23 mangoes in the morning and 14 in the afternoon. How many mangoes in total?', type: 'mcq' },
    { id: 'op-3', a: 35, b: 22, op: '+', story: 'Grade 2A has 35 learners and Grade 2B has 22 learners. How many learners altogether?', type: 'short-answer' },
    { id: 'op-4', a: 48, b: 17, op: '+', story: 'What is 48 + 17?', type: 'mcq' },
    { id: 'op-5', a: 29, b: 16, op: '+', story: 'A farmer picked 29 bananas and 16 oranges. How many fruits altogether?', type: 'short-answer' },
    { id: 'op-6', a: 54, b: 28, op: '+', story: 'Add 54 + 28.', type: 'mcq' },
    { id: 'op-7', a: 28, b: 6, op: '-', story: 'There were 28 exercise books on a shelf. 6 were given out. How many remain?', type: 'mcq' },
    { id: 'op-8', a: 45, b: 13, op: '-', story: 'Mama Wanjiku had 45 tomatoes and sold 13. How many tomatoes are left?', type: 'short-answer' },
    { id: 'op-9', a: 60, b: 25, op: '-', story: 'A basket held 60 avocados. 25 were packed for Eldoret. How many are left?', type: 'mcq' },
    { id: 'op-10', a: 74, b: 32, op: '-', story: 'Find 74 − 32.', type: 'short-answer' },
    { id: 'op-11', a: 83, b: 29, op: '-', story: 'Work out 83 − 29.', type: 'mcq' },
    { id: 'op-12', a: 90, b: 45, op: '-', story: 'A school planted 90 tree seedlings. 45 are already watered. How many still need water?', type: 'mcq' }
  ];
  for (const o of g2Ops) {
    const res = o.op === '+' ? o.a + o.b : o.a - o.b;
    qs.push({
      ...base,
      id: `pq-g2-math-${o.id}`,
      topic: 'Addition & Subtraction Within 100',
      topicSlug: 'add-sub-100',
      learningObjective: 'Add and subtract 2-digit numbers up to 100 accurately.',
      kicdRef: 'KICD-G2-MATH-1.3',
      difficulty: (o.a >= 48 && o.b >= 17) ? 'challenge' : 'developing',
      questionType: o.type,
      prompt: o.story,
      visual: null,
      payload: o.type === 'short-answer'
        ? { placeholder: 'Type the number', acceptedAnswers: [String(res)] }
        : { options: uniqueNumericOptions(res, [-10, -2, 2, 10], 0) },
      correctAnswer: String(res),
      hint: o.op === '+' ? 'Add the ones first, then add the tens!' : 'Subtract the ones first, then subtract the tens!',
      explanation: `${o.a} ${o.op === '+' ? '+' : '−'} ${o.b} = ${res}.`
    });
  }

  // --- Topic 3: Multiplication (Groups of 2, 3, 5, 10) & Equal Sharing ---
  const multSeeds = [
    { id: 'mul-1', a: 3, b: 2, story: '3 baskets each have 2 mangoes (3 × 2). How many mangoes altogether?', type: 'mcq' },
    { id: 'mul-2', a: 4, b: 5, story: '4 bunches each have 5 bananas (4 × 5). How many bananas altogether?', type: 'mcq' },
    { id: 'mul-3', a: 5, b: 2, story: '5 learners each bring 2 pencils (5 × 2). How many pencils altogether?', type: 'short-answer' },
    { id: 'mul-4', a: 3, b: 10, story: '3 packets each hold 10 crayons (3 × 10). How many crayons in total?', type: 'mcq' },
    { id: 'mul-5', a: 4, b: 3, story: '4 desks each seat 3 children (4 × 3). How many children altogether?', type: 'short-answer' },
    { id: 'mul-6', a: 6, b: 5, story: 'What is 6 × 5?', type: 'mcq' },
    { id: 'mul-7', a: 7, b: 2, story: 'What is 7 × 2?', type: 'short-answer' },
    { id: 'mul-8', a: 5, b: 10, story: '5 rows of 10 tree seedlings (5 × 10) equals how many seedlings?', type: 'mcq' }
  ];
  for (const m of multSeeds) {
    const prod = m.a * m.b;
    qs.push({
      ...base,
      id: `pq-g2-math-${m.id}`,
      topic: 'Groups, Multiplication & Equal Sharing',
      topicSlug: 'multiplication-sharing',
      learningObjective: 'Multiply single-digit numbers using equal groups (2, 3, 5, 10).',
      kicdRef: 'KICD-G2-MATH-1.5',
      difficulty: prod <= 15 ? 'foundation' : 'developing',
      questionType: m.type,
      prompt: m.story,
      visual: null,
      payload: m.type === 'short-answer'
        ? { placeholder: 'Type the answer', acceptedAnswers: [String(prod)] }
        : { options: uniqueNumericOptions(prod, [-m.b, m.b, 2], 1) },
      correctAnswer: String(prod),
      hint: `Count in ${m.b}s exactly ${m.a} times!`,
      explanation: `${m.a} groups of ${m.b} = ${m.a} × ${m.b} = ${prod}.`
    });
  }

  qs.push(
    {
      ...base,
      id: 'pq-g2-math-div-1',
      topic: 'Groups, Multiplication & Equal Sharing',
      topicSlug: 'multiplication-sharing',
      learningObjective: 'Share objects equally among groups.',
      kicdRef: 'KICD-G2-MATH-1.6',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: 'Share 12 sweet mangoes equally among 3 friends. How many mangoes does each friend get?',
      visual: null,
      payload: { options: ['3', '4', '5', '6'] },
      correctAnswer: '4',
      hint: 'Give 1 mango to each friend in rounds until all 12 are shared!',
      explanation: '12 ÷ 3 = 4. Each of the 3 friends gets 4 mangoes.'
    },
    {
      ...base,
      id: 'pq-g2-math-div-2',
      topic: 'Groups, Multiplication & Equal Sharing',
      topicSlug: 'multiplication-sharing',
      learningObjective: 'Share objects equally into halves and quarters.',
      kicdRef: 'KICD-G2-MATH-1.6',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: 'Kobe cuts 1 chapati into 2 equal pieces. What is each piece called?',
      visual: null,
      payload: { options: ['A half (1/2)', 'A quarter (1/4)', 'A whole'] },
      correctAnswer: 'A half (1/2)',
      hint: 'Two equal parts of one whole are called halves!',
      explanation: 'Cutting one whole into 2 equal parts gives two halves (1/2 each).'
    },
    {
      ...base,
      id: 'pq-g2-math-div-3',
      topic: 'Groups, Multiplication & Equal Sharing',
      topicSlug: 'multiplication-sharing',
      learningObjective: 'Identify quarters.',
      kicdRef: 'KICD-G2-MATH-1.6',
      difficulty: 'challenge',
      questionType: 'mcq',
      prompt: 'An orange is cut into 4 equal pieces. One piece is called a...',
      visual: null,
      payload: { options: ['Quarter (1/4)', 'Half (1/2)', 'Double'] },
      correctAnswer: 'Quarter (1/4)',
      hint: '4 equal parts make quarters!',
      explanation: '1 out of 4 equal parts is one quarter (1/4).'
    },
    // --- Topic 4: Kenyan Money, Time & Measurement ---
    {
      ...base,
      id: 'pq-g2-math-mon-1',
      topic: 'Kenyan Shillings, Time & Measurement',
      topicSlug: 'money-time-measurement',
      learningObjective: 'Calculate totals and change using Kenyan coins and notes.',
      kicdRef: 'KICD-G2-MATH-2.5',
      difficulty: 'foundation',
      questionType: 'mcq',
      prompt: 'A pencil costs KES 20 and an eraser costs KES 10. How much do both cost together?',
      visual: null,
      payload: { options: ['KES 25', 'KES 30', 'KES 35', 'KES 40'] },
      correctAnswer: 'KES 30',
      hint: 'Add 20 + 10!',
      explanation: 'KES 20 + KES 10 = KES 30.'
    },
    {
      ...base,
      id: 'pq-g2-math-mon-2',
      topic: 'Kenyan Shillings, Time & Measurement',
      topicSlug: 'money-time-measurement',
      learningObjective: 'Calculate change from a KES 50 note.',
      kicdRef: 'KICD-G2-MATH-2.5',
      difficulty: 'developing',
      questionType: 'short-answer',
      prompt: 'You pay with a KES 50 note for a loaf of bread costing KES 35. How many shillings change do you get?',
      visual: null,
      payload: { placeholder: 'Number of shillings', acceptedAnswers: ['15', 'kes 15', '15/='] },
      correctAnswer: '15',
      hint: 'Subtract 50 − 35.',
      explanation: 'KES 50 − KES 35 = KES 15 change.'
    },
    {
      ...base,
      id: 'pq-g2-math-mon-3',
      topic: 'Kenyan Shillings, Time & Measurement',
      topicSlug: 'money-time-measurement',
      learningObjective: 'Combine Kenyan coins to make KES 40.',
      kicdRef: 'KICD-G2-MATH-2.5',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: 'How many 20-shilling coins make KES 40?',
      visual: null,
      payload: { options: ['1 coin', '2 coins', '3 coins', '4 coins'] },
      correctAnswer: '2 coins',
      hint: '20 + 20 = ?',
      explanation: 'Two 20-shilling coins (20 + 20) equal KES 40.'
    },
    {
      ...base,
      id: 'pq-g2-math-mon-4',
      topic: 'Kenyan Shillings, Time & Measurement',
      topicSlug: 'money-time-measurement',
      learningObjective: 'Know time units (months in a year, days in a week).',
      kicdRef: 'KICD-G2-MATH-2.4',
      difficulty: 'foundation',
      questionType: 'mcq',
      prompt: 'How many months are there in 1 full year?',
      visual: null,
      payload: { options: ['7 months', '10 months', '12 months', '14 months'] },
      correctAnswer: '12 months',
      hint: 'Count from January all the way to December!',
      explanation: 'There are 12 months in one year (January through December).'
    },
    {
      ...base,
      id: 'pq-g2-math-mon-5',
      topic: 'Kenyan Shillings, Time & Measurement',
      topicSlug: 'money-time-measurement',
      learningObjective: 'Match Kenyan measurement units to what they measure.',
      kicdRef: 'KICD-G2-MATH-2.1',
      difficulty: 'developing',
      questionType: 'matching',
      prompt: 'Match each item to what we use to measure it!',
      visual: null,
      payload: {
        pairs: [
          { left: 'Length of your desk', right: 'Metres / Ruler' },
          { left: 'Mass of a bag of maize', right: 'Kilograms (kg)' },
          { left: 'Amount of milk in a jug', right: 'Litres' }
        ]
      },
      correctAnswer: JSON.stringify({ 0: 'Metres / Ruler', 1: 'Kilograms (kg)', 2: 'Litres' }),
      hint: 'Milk is a liquid measured in litres; maize mass is measured in kilograms.',
      explanation: 'Length uses metres, mass uses kilograms (kg), and liquids like milk use litres!'
    },
    {
      ...base,
      id: 'pq-g2-math-sort-eo',
      topic: 'Tens, Ones & Skip Counting to 100',
      topicSlug: 'tens-ones-100',
      learningObjective: 'Classify numbers as even or odd.',
      kicdRef: 'KICD-G2-MATH-1.2',
      difficulty: 'developing',
      questionType: 'sorting',
      prompt: 'Sort these numbers into Even Numbers and Odd Numbers!',
      visual: null,
      payload: {
        buckets: [{ id: 'even', label: 'Even (Ends in 0,2,4,6,8)' }, { id: 'odd', label: 'Odd (Ends in 1,3,5,7,9)' }],
        items: [
          { id: 'n14', label: '14', bucket: 'even' },
          { id: 'n27', label: '27', bucket: 'odd' },
          { id: 'n30', label: '30', bucket: 'even' },
          { id: 'n45', label: '45', bucket: 'odd' }
        ]
      },
      correctAnswer: JSON.stringify({ n14: 'even', n27: 'odd', n30: 'even', n45: 'odd' }),
      hint: 'Check the last digit (the ones digit) of each number!',
      explanation: '14 and 30 end in 4 and 0 (even); 27 and 45 end in 7 and 5 (odd).'
    }
  );

  return qs;
}

function buildGrade3MathQuestions() {
  const qs = [];
  const base = {
    grade: 'Grade 3',
    gradeNum: 3,
    subjectKey: 'g3-maths',
    subjectName: 'Mathematical Activities',
    xpValue: 7,
    starWeight: 1
  };

  // --- Topic 1: Place Value to 1,000 ---
  const pv3 = [
    { id: 'pv-1', prompt: 'What is the place value of 4 in 462?', ans: 'Hundreds', opts: ['Ones', 'Tens', 'Hundreds', 'Thousands'], exp: '4 is in the hundreds place, meaning 400.' },
    { id: 'pv-2', prompt: 'What is the total value of 7 in 378?', ans: '70', opts: ['7', '70', '700', '37'], exp: '7 is in the tens place, so its total value is 7 × 10 = 70.' },
    { id: 'pv-3', prompt: 'Write "five hundred and forty-two" in figures.', ans: '542', type: 'short-answer', exp: '5 hundreds, 4 tens, and 2 ones = 542.' },
    { id: 'pv-4', prompt: 'Which number is greater: 609 or 690?', ans: '690', opts: ['609', '690', 'They are equal', '600'], exp: 'Both have 6 hundreds, but 690 has 9 tens while 609 has 0 tens.' },
    { id: 'pv-5', prompt: 'Round 78 to the nearest ten.', ans: '80', opts: ['70', '75', '80', '90'], exp: '8 is 5 or more, so 78 rounds up to 80.' },
    { id: 'pv-6', prompt: 'Round 43 to the nearest ten.', ans: '40', opts: ['30', '40', '45', '50'], exp: '3 is less than 5, so 43 rounds down to 40.' },
    { id: 'pv-7', prompt: '6 hundreds + 0 tens + 8 ones equals which number?', ans: '608', type: 'short-answer', exp: '600 + 0 + 8 = 608.' }
  ];
  for (const p of pv3) {
    qs.push({
      ...base,
      id: `pq-g3-math-${p.id}`,
      topic: 'Place Value & Rounding up to 1,000',
      topicSlug: 'place-value-1000',
      learningObjective: 'Read, write, compare, and round whole numbers up to 1,000.',
      kicdRef: 'KICD-G3-MATH-1.1',
      difficulty: 'foundation',
      questionType: p.type || 'mcq',
      prompt: p.prompt,
      visual: null,
      payload: p.type === 'short-answer' ? { placeholder: 'Enter number', acceptedAnswers: [p.ans] } : { options: p.opts },
      correctAnswer: p.ans,
      hint: 'Break the number into Hundreds, Tens, and Ones!',
      explanation: p.exp
    });
  }

  qs.push({
    ...base,
    id: 'pq-g3-math-seq-1',
    topic: 'Place Value & Rounding up to 1,000',
    topicSlug: 'place-value-1000',
    learningObjective: 'Complete number patterns in 100s.',
    kicdRef: 'KICD-G3-MATH-1.2',
    difficulty: 'developing',
    questionType: 'number-sequence',
    prompt: 'Fill the missing hundreds on the trail to 1,000!',
    visual: null,
    payload: { sequence: ['300', '400', null, '600', null], answers: { 2: '500', 4: '700' }, choices: ['450', '500', '650', '700'] },
    correctAnswer: JSON.stringify({ 2: '500', 4: '700' }),
    hint: 'Each stone increases by 100!',
    explanation: 'Counting in 100s gives: 300, 400, 500, 600, 700.'
  });

  // --- Topic 2: 3-Digit Addition & Subtraction ---
  const ops3 = [
    { id: 'op-1', a: 234, b: 125, op: '+', story: 'A Nakuru primary school has 234 girls and 125 boys. How many pupils altogether?', type: 'mcq' },
    { id: 'op-2', a: 348, b: 217, op: '+', story: 'Farmer Otieno harvested 348 bags of maize in July and 217 bags in August. How many bags in total?', type: 'short-answer' },
    { id: 'op-3', a: 465, b: 185, op: '+', story: 'Find the sum: 465 + 185.', type: 'mcq' },
    { id: 'op-4', a: 520, b: 275, op: '+', story: 'A bookshop had 520 storybooks and received 275 more. How many storybooks now?', type: 'short-answer' },
    { id: 'op-5', a: 486, b: 152, op: '-', story: 'There were 486 bottles of water at sports day. 152 were drunk. How many remained?', type: 'mcq' },
    { id: 'op-6', a: 600, b: 245, op: '-', story: 'Subtract: 600 − 245.', type: 'short-answer' },
    { id: 'op-7', a: 735, b: 318, op: '-', story: 'A fruit vendor brought 735 mangoes to Wakulima Market and sold 318. How many were left?', type: 'mcq' },
    { id: 'op-8', a: 910, b: 460, op: '-', story: 'Work out 910 − 460.', type: 'short-answer' }
  ];
  for (const o of ops3) {
    const res = o.op === '+' ? o.a + o.b : o.a - o.b;
    qs.push({
      ...base,
      id: `pq-g3-math-${o.id}`,
      topic: '3-Digit Addition & Subtraction',
      topicSlug: 'add-sub-1000',
      learningObjective: 'Add and subtract 3-digit numbers with and without regrouping.',
      kicdRef: 'KICD-G3-MATH-1.3',
      difficulty: o.a >= 500 ? 'challenge' : 'developing',
      questionType: o.type,
      prompt: o.story,
      visual: null,
      payload: o.type === 'short-answer'
        ? { placeholder: 'Type your answer', acceptedAnswers: [String(res)] }
        : { options: uniqueNumericOptions(res, [-100, -10, 10, 20], 0) },
      correctAnswer: String(res),
      hint: 'Line up Hundreds, Tens, and Ones carefully, starting from the Ones column.',
      explanation: `${o.a} ${o.op === '+' ? '+' : '−'} ${o.b} = ${res}.`
    });
  }

  // --- Topic 3: Multiplication & Division ---
  const md3 = [
    { id: 'md-1', q: '6 crates each hold 8 bottles of soda. How many bottles altogether (6 × 8)?', ans: 48, type: 'mcq', hint: 'Try 6 × 8 = 48!' },
    { id: 'md-2', q: '7 groups of 9 trees are planted around the field (7 × 9). How many trees?', ans: 63, type: 'short-answer', hint: '7 × 10 = 70; take away one 7!' },
    { id: 'md-3', q: 'What is 8 × 7?', ans: 56, type: 'mcq', hint: 'Count in 8s seven times (or 7 × 8).' },
    { id: 'md-4', q: '9 × 6 = ?', ans: 54, type: 'short-answer', hint: '9 × 5 = 45, then add 9 more!' },
    { id: 'md-5', q: 'Share 36 exercise books equally among 4 desks (36 ÷ 4). How many per desk?', ans: 9, type: 'mcq', hint: 'Ask yourself: 4 times what number equals 36?' },
    { id: 'md-6', q: '42 oranges are packed equally into 6 bags (42 ÷ 6). How many oranges in each bag?', ans: 7, type: 'short-answer', hint: 'Think of the 6 times table: 6 × ? = 42.' },
    { id: 'md-7', q: '56 ÷ 8 = ?', ans: 7, type: 'mcq', hint: '8 × 7 = 56.' },
    { id: 'md-8', q: '64 mangoes are shared equally among 8 families (64 ÷ 8). How many does each family get?', ans: 8, type: 'short-answer', hint: 'What number multiplied by 8 gives 64?' }
  ];
  for (const m of md3) {
    qs.push({
      ...base,
      id: `pq-g3-math-${m.id}`,
      topic: 'Multiplication & Division Tables',
      topicSlug: 'mult-div-tables',
      learningObjective: 'Apply multiplication and division facts up to 10 × 10.',
      kicdRef: 'KICD-G3-MATH-1.4',
      difficulty: m.ans >= 48 ? 'challenge' : 'developing',
      questionType: m.type,
      prompt: m.q,
      visual: null,
      payload: m.type === 'short-answer'
        ? { placeholder: 'Enter number', acceptedAnswers: [String(m.ans)] }
        : { options: uniqueNumericOptions(m.ans, [-6, -2, 2, 8], 1) },
      correctAnswer: String(m.ans),
      hint: m.hint,
      explanation: `The exact answer is ${m.ans}.`
    });
  }

  // --- Topic 4: Fractions, Kenyan Money & Measurement ---
  qs.push(
    {
      ...base,
      id: 'pq-g3-math-frac-1',
      topic: 'Fractions, KES Money & Measurement',
      topicSlug: 'fractions-money-measurement',
      learningObjective: 'Identify unit fractions (1/2, 1/3, 1/4, 1/8) of a whole or group.',
      kicdRef: 'KICD-G3-MATH-1.6',
      difficulty: 'foundation',
      questionType: 'mcq',
      prompt: 'What is 1/2 (half) of 16 mangoes?',
      visual: null,
      payload: { options: ['4', '6', '8', '10'] },
      correctAnswer: '8',
      hint: 'Divide 16 into 2 equal groups (16 ÷ 2).',
      explanation: 'Half of 16 is 16 ÷ 2 = 8 mangoes.'
    },
    {
      ...base,
      id: 'pq-g3-math-frac-2',
      topic: 'Fractions, KES Money & Measurement',
      topicSlug: 'fractions-money-measurement',
      learningObjective: 'Find one quarter of a set.',
      kicdRef: 'KICD-G3-MATH-1.6',
      difficulty: 'developing',
      questionType: 'short-answer',
      prompt: 'What is 1/4 (one quarter) of 20 bananas?',
      visual: null,
      payload: { placeholder: 'Number of bananas', acceptedAnswers: ['5'] },
      correctAnswer: '5',
      hint: 'Share 20 into 4 equal groups (20 ÷ 4).',
      explanation: '20 ÷ 4 = 5 bananas.'
    },
    {
      ...base,
      id: 'pq-g3-math-frac-3',
      topic: 'Fractions, KES Money & Measurement',
      topicSlug: 'fractions-money-measurement',
      learningObjective: 'Compare unit fractions.',
      kicdRef: 'KICD-G3-MATH-1.6',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: 'Which fraction of a watermelon is LARGER: 1/2 or 1/4?',
      visual: null,
      payload: { options: ['1/2', '1/4', 'They are the same', '1/8'] },
      correctAnswer: '1/2',
      hint: 'Sharing with 2 people gives bigger slices than sharing with 4 people!',
      explanation: '1/2 is larger than 1/4 because the whole is split into fewer equal parts.'
    },
    {
      ...base,
      id: 'pq-g3-math-mon-1',
      topic: 'Fractions, KES Money & Measurement',
      topicSlug: 'fractions-money-measurement',
      learningObjective: 'Solve shopping problems with Kenyan Shillings.',
      kicdRef: 'KICD-G3-MATH-2.5',
      difficulty: 'developing',
      questionType: 'mcq',
      prompt: 'Zuri buys 3 mangoes at KES 20 each and a banana for KES 10. How much does she pay in total?',
      visual: null,
      payload: { options: ['KES 50', 'KES 60', 'KES 70', 'KES 80'] },
      correctAnswer: 'KES 70',
      hint: 'First find 3 × 20, then add 10!',
      explanation: '3 × KES 20 = KES 60. Then KES 60 + KES 10 = KES 70.'
    },
    {
      ...base,
      id: 'pq-g3-math-mon-2',
      topic: 'Fractions, KES Money & Measurement',
      topicSlug: 'fractions-money-measurement',
      learningObjective: 'Calculate change from a KES 200 note.',
      kicdRef: 'KICD-G3-MATH-2.5',
      difficulty: 'challenge',
      questionType: 'short-answer',
      prompt: 'Mama buys sukuma wiki for KES 40 and milk for KES 75. She pays with a KES 200 note. How many shillings change does she get?',
      visual: null,
      payload: { placeholder: 'Shillings change', acceptedAnswers: ['85', 'kes 85'] },
      correctAnswer: '85',
      hint: 'First add 40 + 75 = 115, then subtract 200 − 115.',
      explanation: 'Total spent = KES 40 + KES 75 = KES 115. Change = KES 200 − KES 115 = KES 85.'
    },
    {
      ...base,
      id: 'pq-g3-math-meas-match',
      topic: 'Fractions, KES Money & Measurement',
      topicSlug: 'fractions-money-measurement',
      learningObjective: 'Convert and match standard units of measurement.',
      kicdRef: 'KICD-G3-MATH-2.1',
      difficulty: 'developing',
      questionType: 'matching',
      prompt: 'Match each measurement fact to its equal value!',
      visual: null,
      payload: {
        pairs: [
          { left: '1 metre', right: '100 centimetres' },
          { left: '1 hour', right: '60 minutes' },
          { left: '1 week', right: '7 days' }
        ]
      },
      correctAnswer: JSON.stringify({ 0: '100 centimetres', 1: '60 minutes', 2: '7 days' }),
      hint: 'Think of a metre stick (100 cm) and a clock face (60 minutes).',
      explanation: '1 metre = 100 cm, 1 hour = 60 minutes, and 1 week = 7 days.'
    },
    {
      ...base,
      id: 'pq-g3-math-time-1',
      topic: 'Fractions, KES Money & Measurement',
      topicSlug: 'fractions-money-measurement',
      learningObjective: 'Calculate simple elapsed time.',
      kicdRef: 'KICD-G3-MATH-2.4',
      difficulty: 'challenge',
      questionType: 'mcq',
      prompt: 'A mathematics lesson starts at 9:00 AM and lasts 45 minutes. What time does it end?',
      visual: null,
      payload: { options: ['9:30 AM', '9:45 AM', '10:00 AM', '9:15 AM'] },
      correctAnswer: '9:45 AM',
      hint: 'Add 45 minutes to 9:00!',
      explanation: '9:00 AM + 45 minutes = 9:45 AM.'
    }
  );

  return qs;
}

function buildGrade4MathQuestions() {
  const qs = [];
  const base = {
    grade: 'Grade 4',
    gradeNum: 4,
    subjectKey: 'g4-maths',
    subjectName: 'Mathematics',
    xpValue: 8,
    starWeight: 1
  };

  // --- Topic 1: Place Value & Rounding up to 10,000 ---
  const pv4 = [
    { id: 'pv-1', q: 'What is the place value of 6 in 6,482?', ans: 'Thousands', opts: ['Hundreds', 'Thousands', 'Tens', 'Ones'], exp: '6 is in the thousands column (6,000).' },
    { id: 'pv-2', q: 'What is the total value of 8 in 4,835?', ans: '800', type: 'short-answer', exp: '8 is in the hundreds place, so its total value is 800.' },
    { id: 'pv-3', q: 'Round 3,467 to the nearest hundred.', ans: '3500', opts: ['3400', '3500', '3000', '3470'], exp: 'The tens digit is 6 (≥ 5), so 3,467 rounds up to 3,500.' },
    { id: 'pv-4', q: 'Round 7,234 to the nearest thousand.', ans: '7000', opts: ['7000', '7200', '8000', '7300'], exp: 'The hundreds digit is 2 (< 5), so 7,234 rounds down to 7,000.' },
    { id: 'pv-5', q: 'Write "eight thousand, two hundred and nine" in figures.', ans: '8209', type: 'short-answer', exp: '8,000 + 200 + 0 + 9 = 8209.' },
    { id: 'pv-6', q: 'Which number is divisible by BOTH 2 and 5?', ans: '430', opts: ['425', '430', '432', '435'], exp: 'A number divisible by both 2 and 5 must end in 0. Only 430 ends in 0.' }
  ];
  for (const p of pv4) {
    qs.push({
      ...base,
      id: `pq-g4-math-${p.id}`,
      topic: 'Place Value, Rounding & Divisibility (up to 10,000)',
      topicSlug: 'place-value-10000',
      learningObjective: 'Determine place value, total value, rounding, and divisibility up to 10,000.',
      kicdRef: 'KICD-G4-MATH-1.1',
      difficulty: 'foundation',
      questionType: p.type || 'mcq',
      prompt: p.q,
      visual: null,
      payload: p.type === 'short-answer' ? { placeholder: 'Enter number', acceptedAnswers: [p.ans, p.ans.replace(/\B(?=(\d{3})+(?!\d))/g, ',')] } : { options: p.opts },
      correctAnswer: p.ans,
      hint: 'Check each digit position: Thousands, Hundreds, Tens, Ones.',
      explanation: p.exp
    });
  }

  // --- Topic 2: Factors, Multiples & Operations ---
  qs.push(
    {
      ...base,
      id: 'pq-g4-math-fac-sort',
      topic: 'Factors, Multiples & Multi-Digit Operations',
      topicSlug: 'factors-operations',
      learningObjective: 'Distinguish factors of 24 from non-factors.',
      kicdRef: 'KICD-G4-MATH-1.2',
      difficulty: 'developing',
      questionType: 'sorting',
      prompt: 'Sort each number into Factor of 24 or NOT a Factor of 24!',
      visual: null,
      payload: {
        buckets: [{ id: 'yes', label: 'Factor of 24' }, { id: 'no', label: 'Not a Factor of 24' }],
        items: [
          { id: 'f6', label: '6', bucket: 'yes' },
          { id: 'f5', label: '5', bucket: 'no' },
          { id: 'f8', label: '8', bucket: 'yes' },
          { id: 'f7', label: '7', bucket: 'no' }
        ]
      },
      correctAnswer: JSON.stringify({ f6: 'yes', f5: 'no', f8: 'yes', f7: 'no' }),
      hint: 'A factor of 24 divides 24 with ZERO remainder!',
      explanation: '24 ÷ 6 = 4 and 24 ÷ 8 = 3 (exact factors), while 5 and 7 leave remainders.'
    }
  );

  const ops4 = [
    { id: 'op-1', q: 'A coffee cooperative in Nyeri collected 2,450 kg in week 1 and 1,875 kg in week 2. Find the total mass in kg.', ans: 4325, type: 'mcq', hint: 'Add 2,450 + 1,875 column by column.' },
    { id: 'op-2', q: 'Subtract: 6,500 − 2,845.', ans: 3655, type: 'short-answer', hint: 'Borrow cleanly across the tens and hundreds columns.' },
    { id: 'op-3', q: 'A school buys 24 boxes of chalk with 15 pieces in each box (24 × 15). How many pieces of chalk?', ans: 360, type: 'mcq', hint: 'Calculate 24 × 10 = 240 and 24 × 5 = 120, then add!' },
    { id: 'op-4', q: 'Work out: 36 × 12.', ans: 432, type: 'short-answer', hint: '36 × 10 = 360; 36 × 2 = 72; add 360 + 72!' },
    { id: 'op-5', q: '144 tree seedlings are shared equally among 6 classes (144 ÷ 6). How many per class?', ans: 24, type: 'mcq', hint: '6 × 20 = 120, remaining 24 ÷ 6 = 4.' },
    { id: 'op-6', q: 'Divide: 225 ÷ 9.', ans: 25, type: 'short-answer', hint: '9 × 20 = 180, leaving 45; 45 ÷ 9 = 5.' },
    { id: 'op-7', q: 'What is the 6th multiple of 7?', ans: 42, type: 'mcq', hint: 'Multiply 7 × 6!' },
    { id: 'op-8', q: 'A lorry carries 18 sacks of potatoes, each weighing 50 kg (18 × 50). What is the total mass in kg?', ans: 900, type: 'short-answer', hint: '18 × 5 = 90, then multiply by 10!' }
  ];
  for (const o of ops4) {
    qs.push({
      ...base,
      id: `pq-g4-math-${o.id}`,
      topic: 'Factors, Multiples & Multi-Digit Operations',
      topicSlug: 'factors-operations',
      learningObjective: 'Perform multi-digit addition, subtraction, multiplication, and division.',
      kicdRef: 'KICD-G4-MATH-1.3',
      difficulty: o.ans >= 360 ? 'challenge' : 'developing',
      questionType: o.type,
      prompt: o.q,
      visual: null,
      payload: o.type === 'short-answer'
        ? { placeholder: 'Enter number', acceptedAnswers: [String(o.ans)] }
        : { options: uniqueNumericOptions(o.ans, [-50, -10, 10, 40], 1) },
      correctAnswer: String(o.ans),
      hint: o.hint,
      explanation: `Working step by step gives the exact result ${o.ans}.`
    });
  }

  // --- Topic 3: Fractions, Decimals, Perimeter & Area ---
  const fda4 = [
    { id: 'fr-1', q: 'Which fraction is equivalent to 1/2?', ans: '4/8', opts: ['2/6', '4/8', '3/5', '2/5'], exp: 'Multiplying top and bottom of 1/2 by 4 gives 4/8.' },
    { id: 'fr-2', q: 'Add the like fractions: 2/7 + 3/7 = ?', ans: '5/7', opts: ['5/14', '5/7', '6/7', '1/7'], exp: 'Keep the denominator 7 and add the numerators: 2 + 3 = 5, giving 5/7.' },
    { id: 'fr-3', q: 'Subtract: 7/9 − 4/9 = ?', ans: '3/9', opts: ['3/9', '3/0', '11/9', '4/9'], exp: '7 − 4 = 3 over the same denominator 9, giving 3/9 (which simplifies to 1/3).' },
    { id: 'dec-1', q: 'Write 7/10 as a decimal.', ans: '0.7', opts: ['0.07', '0.7', '7.0', '0.17'], exp: '7 tenths is written as 0.7.' },
    { id: 'dec-2', q: 'What is 2.4 + 1.5?', ans: '3.9', type: 'short-answer', exp: 'Add tenths (0.4 + 0.5 = 0.9) and ones (2 + 1 = 3) -> 3.9.' },
    { id: 'dec-3', q: 'What is 5.8 − 2.3?', ans: '3.5', opts: ['3.3', '3.5', '3.6', '4.5'], exp: '5.8 − 2.3 = 3.5.' },
    { id: 'geo-1', q: 'A rectangular school garden is 12 m long and 8 m wide. What is its PERIMETER?', ans: '40 m', opts: ['20 m', '40 m', '96 m', '32 m'], exp: 'Perimeter = 12 + 8 + 12 + 8 = 40 m.' },
    { id: 'geo-2', q: 'A square vegetable plot has each side 9 m long. What is its AREA in square metres?', ans: '81', type: 'short-answer', exp: 'Area of a square = side × side = 9 × 9 = 81 m².' },
    { id: 'geo-3', q: 'Find the area of a rectangular classroom floor measuring 10 m by 6 m.', ans: '60 m²', opts: ['32 m²', '16 m²', '60 m²', '50 m²'], exp: 'Area = length × width = 10 × 6 = 60 m².' },
    { id: 'mon-1', q: 'Derrick buys 2 textbooks at KES 350 each and a geometry set for KES 180. What is the total cost?', ans: 'KES 880', opts: ['KES 530', 'KES 780', 'KES 880', 'KES 920'], exp: '2 × 350 = KES 700; KES 700 + KES 180 = KES 880.' },
    { id: 'mon-2', q: 'If Derrick pays KES 1,000 for items costing KES 880, how many shillings change does he receive?', ans: '120', type: 'short-answer', exp: 'KES 1,000 − KES 880 = KES 120 change.' }
  ];
  for (const x of fda4) {
    qs.push({
      ...base,
      id: `pq-g4-math-${x.id}`,
      topic: 'Fractions, Decimals, Area & KES Budgets',
      topicSlug: 'fractions-decimals-area',
      learningObjective: 'Work with fractions, decimals, perimeter, area, and Kenyan Shilling budgets.',
      kicdRef: 'KICD-G4-MATH-2.2',
      difficulty: x.id.startsWith('geo') || x.id.startsWith('mon') ? 'challenge' : 'developing',
      questionType: x.type || 'mcq',
      prompt: x.q,
      visual: null,
      payload: x.type === 'short-answer' ? { placeholder: 'Type answer', acceptedAnswers: [x.ans] } : { options: x.opts },
      correctAnswer: x.ans,
      hint: 'Check the units carefully and break the calculation into clear steps!',
      explanation: x.exp
    });
  }

  qs.push({
    ...base,
    id: 'pq-g4-math-match-frac',
    topic: 'Fractions, Decimals, Area & KES Budgets',
    topicSlug: 'fractions-decimals-area',
    learningObjective: 'Match common fractions to their decimal equivalents.',
    kicdRef: 'KICD-G4-MATH-1.5',
    difficulty: 'developing',
    questionType: 'matching',
    prompt: 'Match each fraction to its equal decimal!',
    visual: null,
    payload: {
      pairs: [
        { left: '3/10', right: '0.3' },
        { left: '1/2', right: '0.5' },
        { left: '25/100', right: '0.25' }
      ]
    },
    correctAnswer: JSON.stringify({ 0: '0.3', 1: '0.5', 2: '0.25' }),
    hint: 'Remember 1/2 = 5/10 = 0.5, and 25 hundredths = 0.25.',
    explanation: '3/10 = 0.3, 1/2 = 0.5, and 25/100 = 0.25.'
  });

  return qs;
}

function buildGrade5MathQuestions() {
  const qs = [];
  const base = {
    grade: 'Grade 5',
    gradeNum: 5,
    subjectKey: 'g5-maths',
    subjectName: 'Mathematics',
    xpValue: 9,
    starWeight: 1
  };

  // --- Topic 1: Place Value to 100,000, GCD, LCM & Primes ---
  const nt5 = [
    { id: 'nt-1', q: 'What is the place value of 5 in 452,810?', ans: 'Ten thousands', opts: ['Thousands', 'Ten thousands', 'Hundred thousands', 'Hundreds'], exp: '5 sits in the ten-thousands place (50,000).' },
    { id: 'nt-2', q: 'Round 68,742 to the nearest thousand.', ans: '69000', opts: ['68000', '68700', '69000', '70000'], exp: 'The hundreds digit is 7 (≥ 5), so 68,742 rounds up to 69,000.' },
    { id: 'nt-3', q: 'Find the Greatest Common Divisor (GCD) of 18 and 24.', ans: '6', type: 'short-answer', exp: 'Common factors of 18 and 24 are 1, 2, 3, and 6. The greatest is 6.' },
    { id: 'nt-4', q: 'Find the Least Common Multiple (LCM) of 4 and 6.', ans: '12', opts: ['6', '12', '18', '24'], exp: 'Multiples of 4: 4, 8, 12... Multiples of 6: 6, 12... The smallest common multiple is 12.' },
    { id: 'nt-5', q: 'Two matatus leave Machakos stage together. One leaves every 15 minutes and the other every 20 minutes. After how many minutes will they next leave together?', ans: '60', type: 'short-answer', exp: 'LCM(15, 20) = 60 minutes (1 hour).' },
    { id: 'nt-6', q: 'What is the GCD of 28 and 42?', ans: '14', opts: ['7', '12', '14', '21'], exp: '28 = 2 × 14 and 42 = 3 × 14, so GCD(28, 42) = 14.' },
    { id: 'nt-7', q: 'Find the LCM of 6 and 9.', ans: '18', opts: ['12', '18', '27', '36'], exp: 'Multiples of 9: 9, 18... 18 is divisible by 6, so LCM = 18.' },
    { id: 'nt-8', q: 'Work out using order of operations: 12 + 4 × 5.', ans: '32', opts: ['80', '32', '21', '28'], exp: 'Multiply first (4 × 5 = 20), then add 12 -> 32.' }
  ];
  for (const q of nt5) {
    qs.push({
      ...base,
      id: `pq-g5-math-${q.id}`,
      topic: 'Place Value, GCD, LCM & Prime Numbers',
      topicSlug: 'gcd-lcm-primes',
      learningObjective: 'Compute place value, rounding, GCD, LCM, and order of operations.',
      kicdRef: 'KICD-G5-MATH-1.2',
      difficulty: q.id === 'nt-5' || q.id === 'nt-8' ? 'challenge' : 'developing',
      questionType: q.type || 'mcq',
      prompt: q.q,
      visual: null,
      payload: q.type === 'short-answer' ? { placeholder: 'Enter number', acceptedAnswers: [q.ans] } : { options: q.opts },
      correctAnswer: q.ans,
      hint: 'List factors for GCD and list multiples for LCM!',
      explanation: q.exp
    });
  }

  qs.push({
    ...base,
    id: 'pq-g5-math-sort-primes',
    topic: 'Place Value, GCD, LCM & Prime Numbers',
    topicSlug: 'gcd-lcm-primes',
    learningObjective: 'Classify prime and composite numbers.',
    kicdRef: 'KICD-G5-MATH-1.2',
    difficulty: 'developing',
    questionType: 'sorting',
    prompt: 'Sort each number into Prime Numbers or Composite Numbers!',
    visual: null,
    payload: {
      buckets: [{ id: 'prime', label: 'Prime (Only 2 factors)' }, { id: 'comp', label: 'Composite (3+ factors)' }],
      items: [
        { id: 'p13', label: '13', bucket: 'prime' },
        { id: 'c15', label: '15', bucket: 'comp' },
        { id: 'p19', label: '19', bucket: 'prime' },
        { id: 'c21', label: '21', bucket: 'comp' }
      ]
    },
    correctAnswer: JSON.stringify({ p13: 'prime', c15: 'comp', p19: 'prime', c21: 'comp' }),
    hint: 'Check if 3 or 5 divides the number evenly!',
    explanation: '13 and 19 only divide by 1 and themselves (prime); 15 = 3×5 and 21 = 3×7 (composite).'
  });

  // --- Topic 2: Fractions & Decimals ---
  const fd5 = [
    { id: 'fd-1', q: 'Add: 1/2 + 1/4 = ?', ans: '3/4', opts: ['2/6', '3/4', '2/4', '1/3'], exp: 'Convert 1/2 to 2/4, then 2/4 + 1/4 = 3/4.' },
    { id: 'fd-2', q: 'Subtract: 5/6 − 1/3 = ?', ans: '1/2', opts: ['4/3', '1/2', '2/6', '4/6'], exp: '1/3 = 2/6; 5/6 − 2/6 = 3/6 = 1/2.' },
    { id: 'fd-3', q: 'What is 3/5 of 40 litres of water?', ans: '24', type: 'short-answer', exp: '1/5 of 40 = 8 litres; 3/5 = 3 × 8 = 24 litres.' },
    { id: 'fd-4', q: 'Express 3/4 as a decimal.', ans: '0.75', opts: ['0.34', '0.5', '0.75', '0.8'], exp: '3 ÷ 4 = 0.75.' },
    { id: 'fd-5', q: 'Add: 14.65 + 8.75.', ans: '23.4', type: 'short-answer', accepted: ['23.4', '23.40'], exp: '14.65 + 8.75 = 23.40 (or 23.4).' },
    { id: 'fd-6', q: 'A tailor had 9.5 m of cloth and used 3.75 m for a uniform. How much cloth remained?', ans: '5.75 m', opts: ['5.25 m', '5.75 m', '6.25 m', '6.75 m'], exp: '9.50 − 3.75 = 5.75 m.' },
    { id: 'fd-7', q: 'Multiply: 2.5 × 4.', ans: '10', type: 'short-answer', accepted: ['10', '10.0'], exp: '2.5 × 4 = 10.' },
    { id: 'fd-8', q: 'Convert 2 1/2 to an improper fraction.', ans: '5/2', opts: ['3/2', '4/2', '5/2', '6/2'], exp: '(2 × 2) + 1 = 5, giving 5/2.' }
  ];
  for (const x of fd5) {
    qs.push({
      ...base,
      id: `pq-g5-math-${x.id}`,
      topic: 'Fractions & Decimals in Daily Life',
      topicSlug: 'fractions-decimals-g5',
      learningObjective: 'Add, subtract, and convert fractions and decimals.',
      kicdRef: 'KICD-G5-MATH-1.4',
      difficulty: x.id === 'fd-3' || x.id === 'fd-6' ? 'challenge' : 'developing',
      questionType: x.type || 'mcq',
      prompt: x.q,
      visual: null,
      payload: x.type === 'short-answer' ? { placeholder: 'Enter answer', acceptedAnswers: x.accepted || [x.ans] } : { options: x.opts },
      correctAnswer: x.ans,
      hint: 'Find a common denominator for fractions, or align decimal points vertically.',
      explanation: x.exp
    });
  }

  // --- Topic 3: Measurement, Volume, Geometry & Kenyan Shillings Budgets ---
  const mg5 = [
    { id: 'mg-1', q: 'A water tank shaped like a cuboid is 4 m long, 3 m wide, and 2 m high. What is its VOLUME in cubic metres?', ans: '24', type: 'short-answer', exp: 'Volume = L × W × H = 4 × 3 × 2 = 24 m³.' },
    { id: 'mg-2', q: 'A triangular plot has a base of 14 m and a height of 8 m. What is its area (1/2 × base × height)?', ans: '56 m²', opts: ['22 m²', '56 m²', '112 m²', '44 m²'], exp: 'Area = 1/2 × 14 × 8 = 7 × 8 = 56 m².' },
    { id: 'mg-3', q: 'Convert 3.5 kilometres into metres.', ans: '3500', type: 'short-answer', accepted: ['3500', '3,500', '3500 m'], exp: '1 km = 1,000 m, so 3.5 × 1,000 = 3,500 m.' },
    { id: 'mg-4', q: 'A bus leaves Nairobi at 8:15 AM and arrives in Nakuru at 11:00 AM. How long did the journey take?', ans: '2 hours 45 minutes', opts: ['2 hours 15 minutes', '2 hours 45 minutes', '3 hours 15 minutes', '3 hours 45 minutes'], exp: 'From 8:15 to 10:15 is 2 hours; from 10:15 to 11:00 is 45 minutes.' },
    { id: 'mg-5', q: 'Esther bought 3 kg of sugar at KES 180 per kg and 2 litres of milk at KES 130 per litre. Find her total bill.', ans: '800', type: 'short-answer', accepted: ['800', 'kes 800'], exp: 'Sugar: 3 × 180 = KES 540. Milk: 2 × 130 = KES 260. Total = 540 + 260 = KES 800.' },
    { id: 'mg-6', q: 'A trader buys a crate of mangoes for KES 1,200 and sells all the mangoes for KES 1,550. What profit did the trader make?', ans: 'KES 350', opts: ['KES 250', 'KES 300', 'KES 350', 'KES 450'], exp: 'Profit = Selling Price − Buying Price = 1,550 − 1,200 = KES 350.' },
    { id: 'mg-7', q: 'How many degrees are in a right angle?', ans: '90°', opts: ['45°', '90°', '180°', '360°'], exp: 'A right angle (like the corner of a book) measures exactly 90°.' },
    { id: 'mg-8', q: 'What is the perimeter of a regular pentagon whose sides are each 11 cm?', ans: '55', type: 'short-answer', accepted: ['55', '55 cm'], exp: 'A pentagon has 5 equal sides: 5 × 11 = 55 cm.' },
    { id: 'mg-9', q: 'A farmer saves KES 450 every week for 6 weeks to buy certified maize seeds. How much has the farmer saved?', ans: 'KES 2,700', opts: ['KES 2,400', 'KES 2,600', 'KES 2,700', 'KES 2,900'], exp: '6 × KES 450 = KES 2,700.' },
    { id: 'mg-10', q: 'Solve for x: x + 28 = 75.', ans: '47', type: 'short-answer', exp: 'Subtract 28 from 75: x = 75 − 28 = 47.' }
  ];
  for (const x of mg5) {
    qs.push({
      ...base,
      id: `pq-g5-math-${x.id}`,
      topic: 'Geometry, Volume, Time & Kenyan Budgets',
      topicSlug: 'geometry-volume-budgets',
      learningObjective: 'Solve multi-step measurement, geometry, algebra, and KES financial problems.',
      kicdRef: 'KICD-G5-MATH-2.3',
      difficulty: 'challenge',
      questionType: x.type || 'mcq',
      prompt: x.q,
      visual: null,
      payload: x.type === 'short-answer' ? { placeholder: 'Enter answer', acceptedAnswers: x.accepted || [x.ans] } : { options: x.opts },
      correctAnswer: x.ans,
      hint: 'Break the problem into Step 1 and Step 2, checking units as you go.',
      explanation: x.exp
    });
  }

  qs.push({
    ...base,
    id: 'pq-g5-math-match-units',
    topic: 'Geometry, Volume, Time & Kenyan Budgets',
    topicSlug: 'geometry-volume-budgets',
    learningObjective: 'Match metric conversions accurately.',
    kicdRef: 'KICD-G5-MATH-2.1',
    difficulty: 'developing',
    questionType: 'matching',
    prompt: 'Match each metric measurement to its exact equivalent!',
    visual: null,
    payload: {
      pairs: [
        { left: '1 kilogram', right: '1,000 grams' },
        { left: '1 kilometre', right: '1,000 metres' },
        { left: '1 litre', right: '1,000 millilitres' },
        { left: '1 straight angle', right: '180°' }
      ]
    },
    correctAnswer: JSON.stringify({ 0: '1,000 grams', 1: '1,000 metres', 2: '1,000 millilitres', 3: '180°' }),
    hint: 'Remember "kilo" means 1,000 and "milli" means 1/1,000!',
    explanation: '1 kg = 1,000 g, 1 km = 1,000 m, 1 L = 1,000 mL, and a straight angle = 180°.'
  });

  return qs;
}

// Programmatic verified arithmetic & Kenyan word-problem expansion (ensures deep non-repeating pools per grade!)
function buildVerifiedMathPracticeExpansion() {
  const extra = [];

  // Grade 1: 24 extra visual/contextual counting, addition & subtraction problems (all verified!)
  const g1Items = [
    { kind: 'mango', p: 'mangoes' },
    { kind: 'orange', p: 'oranges' },
    { kind: 'apple', p: 'apples' },
    { kind: 'flower', p: 'flowers' },
    { kind: 'star', p: 'stars' }
  ];
  const g1AddPairs = [[1, 3], [2, 2], [2, 4], [3, 2], [4, 3], [5, 2], [6, 3], [4, 4], [2, 6], [3, 5], [7, 3], [8, 2]];
  g1AddPairs.forEach(([a, b], idx) => {
    const it = g1Items[idx % g1Items.length];
    const sum = a + b;
    extra.push({
      id: `pq-g1-math-xadd-${idx + 1}`,
      grade: 'Grade 1', gradeNum: 1, subjectKey: 'g1-maths', subjectName: 'Mathematical Activities',
      topic: 'Simple Addition Within 10', topicSlug: 'addition-within-10',
      learningObjective: 'Add two numbers up to 10 using visual grouping.', kicdRef: 'KICD-G1-MATH-1.3',
      difficulty: sum <= 6 ? 'foundation' : 'developing', questionType: 'mcq',
      prompt: `Count ${a} ${it.p} and ${b} more ${it.p}. How many ${it.p} altogether?`,
      visual: { kind: it.kind, leftCount: a, rightCount: b, op: '+', layout: 'group-add' },
      payload: { options: uniqueThreeOptions(sum, [-1, 1, 2], 1) },
      correctAnswer: String(sum),
      hint: `Count the first ${a}, then keep counting ${b} more!`,
      explanation: `${a} + ${b} = ${sum} ${it.p}.`,
      xpValue: 5, starWeight: 1
    });
  });

  const g1SubPairs = [[4, 1], [5, 3], [6, 2], [7, 4], [8, 3], [8, 5], [9, 3], [9, 6], [10, 2], [10, 4], [10, 6], [7, 2]];
  g1SubPairs.forEach(([a, b], idx) => {
    const it = g1Items[(idx + 2) % g1Items.length];
    const diff = a - b;
    extra.push({
      id: `pq-g1-math-xsub-${idx + 1}`,
      grade: 'Grade 1', gradeNum: 1, subjectKey: 'g1-maths', subjectName: 'Mathematical Activities',
      topic: 'Simple Subtraction Within 10', topicSlug: 'subtraction-within-10',
      learningObjective: 'Subtract within 10 using visual take-away.', kicdRef: 'KICD-G1-MATH-1.4',
      difficulty: a <= 6 ? 'foundation' : 'developing', questionType: 'mcq',
      prompt: `There were ${a} ${it.p}. ${b} were taken away. How many ${it.p} are left?`,
      visual: { kind: it.kind, totalCount: a, takeAway: b, layout: 'take-away' },
      payload: { options: uniqueThreeOptions(diff, [-1, 1, 2], 0) },
      correctAnswer: String(diff),
      hint: `Count only the ${it.p} that are still there!`,
      explanation: `${a} − ${b} = ${diff} ${it.p} left.`,
      xpValue: 5, starWeight: 1
    });
  });

  // Grade 2: 24 extra Kenyan market & school number operations within 100
  const g2Set = [
    [16, 12, '+'], [25, 13, '+'], [31, 24, '+'], [42, 19, '+'], [37, 25, '+'], [56, 18, '+'],
    [27, 11, '-'], [39, 15, '-'], [52, 20, '-'], [64, 28, '-'], [75, 33, '-'], [88, 42, '-'],
    [2, 6, '*'], [3, 4, '*'], [4, 2, '*'], [5, 3, '*'], [5, 5, '*'], [6, 2, '*'],
    [8, 2, '*'], [9, 2, '*'], [3, 5, '*'], [4, 10, '*'], [6, 10, '*'], [7, 5, '*']
  ];
  const g2Contexts = ['mangoes at the kibanda', 'pencils in the class box', 'bananas in a basket', 'exercise books on the desk', 'oranges for break time', 'tree seedlings in the shamba'];
  g2Set.forEach(([a, b, op], idx) => {
    const res = op === '+' ? a + b : (op === '-' ? a - b : a * b);
    const ctx = g2Contexts[idx % g2Contexts.length];
    const prompt = op === '+'
      ? `There are ${a} ${ctx} and ${b} more are added. How many altogether?`
      : (op === '-'
        ? `A teacher starts with ${a} ${ctx} and uses ${b}. How many remain?`
        : `There are ${a} groups with ${b} items in each group (${a} × ${b}). How many items in total?`);
    const isShort = idx % 3 === 2;
    extra.push({
      id: `pq-g2-math-xop-${idx + 1}`,
      grade: 'Grade 2', gradeNum: 2, subjectKey: 'g2-maths', subjectName: 'Mathematical Activities',
      topic: op === '*' ? 'Groups, Multiplication & Equal Sharing' : 'Addition & Subtraction Within 100',
      topicSlug: op === '*' ? 'multiplication-sharing' : 'add-sub-100',
      learningObjective: op === '*' ? 'Multiply using equal groups.' : 'Solve 2-digit addition and subtraction problems.',
      kicdRef: op === '*' ? 'KICD-G2-MATH-1.5' : 'KICD-G2-MATH-1.3',
      difficulty: res >= 50 ? 'challenge' : 'developing',
      questionType: isShort ? 'short-answer' : 'mcq',
      prompt,
      visual: null,
      payload: isShort ? { placeholder: 'Type answer', acceptedAnswers: [String(res)] } : { options: uniqueNumericOptions(res, [-5, -2, 2, 5], 0) },
      correctAnswer: String(res),
      hint: op === '*' ? `Skip-count by ${b} exactly ${a} times!` : 'Work out the ones digit first, then the tens digit.',
      explanation: `${a} ${op === '*' ? '×' : (op === '-' ? '−' : '+')} ${b} = ${res}.`,
      xpValue: 6, starWeight: 1
    });
  });

  // Grade 3: 24 extra verified 3-digit, multiplication, division & KES questions
  const g3Set = [
    [145, 230, '+'], [268, 154, '+'], [392, 248, '+'], [475, 315, '+'],
    [540, 215, '-'], [682, 347, '-'], [750, 285, '-'], [824, 419, '-'],
    [4, 7, '*'], [6, 7, '*'], [8, 6, '*'], [9, 5, '*'], [7, 7, '*'], [8, 9, '*'],
    [24, 3, '/'], [32, 4, '/'], [45, 5, '/'], [48, 6, '/'], [54, 9, '/'], [63, 7, '/'],
    [72, 8, '/'], [81, 9, '/'], [35, 7, '/'], [40, 8, '/']
  ];
  g3Set.forEach(([a, b, op], idx) => {
    const res = op === '+' ? a + b : (op === '-' ? a - b : (op === '*' ? a * b : a / b));
    const isShort = idx % 3 === 1;
    const prompt = op === '/'
      ? `Share ${a} school pencils equally among ${b} groups (${a} ÷ ${b}). How many pencils per group?`
      : (op === '*'
        ? `Work out ${a} × ${b}.`
        : (op === '+' ? `Add ${a} + ${b}.` : `Subtract ${a} − ${b}.`));
    extra.push({
      id: `pq-g3-math-xop-${idx + 1}`,
      grade: 'Grade 3', gradeNum: 3, subjectKey: 'g3-maths', subjectName: 'Mathematical Activities',
      topic: (op === '*' || op === '/') ? 'Multiplication & Division Tables' : '3-Digit Addition & Subtraction',
      topicSlug: (op === '*' || op === '/') ? 'mult-div-tables' : 'add-sub-1000',
      learningObjective: (op === '*' || op === '/') ? 'Solve multiplication and division facts.' : 'Solve 3-digit addition and subtraction.',
      kicdRef: (op === '*' || op === '/') ? 'KICD-G3-MATH-1.4' : 'KICD-G3-MATH-1.3',
      difficulty: (a >= 500 || op === '/') ? 'challenge' : 'developing',
      questionType: isShort ? 'short-answer' : 'mcq',
      prompt,
      visual: null,
      payload: isShort ? { placeholder: 'Enter number', acceptedAnswers: [String(res)] } : { options: uniqueNumericOptions(res, [-10, -2, 2, 10], 1) },
      correctAnswer: String(res),
      hint: op === '/' ? `Think: ${b} times what number gives ${a}?` : 'Check each place value carefully.',
      explanation: `${a} ${op === '*' ? '×' : (op === '/' ? '÷' : (op === '-' ? '−' : '+'))} ${b} = ${res}.`,
      xpValue: 7, starWeight: 1
    });
  });

  // Grade 4: 24 extra verified multi-digit, perimeter/area & KES problems
  const g4Set = [
    [1250, 2340, '+'], [3485, 2765, '+'], [4890, 1650, '+'], [5120, 2980, '+'],
    [4500, 1750, '-'], [6240, 2890, '-'], [8000, 3425, '-'], [9350, 4680, '-'],
    [16, 14, '*'], [23, 15, '*'], [32, 18, '*'], [45, 12, '*'], [28, 15, '*'], [35, 14, '*'],
    [132, 6, '/'], [168, 7, '/'], [192, 8, '/'], [216, 9, '/'], [252, 6, '/'], [315, 9, '/'],
    [15, 8, 'rectArea'], [14, 9, 'rectPerim'], [11, 11, 'rectArea'], [18, 7, 'rectPerim']
  ];
  g4Set.forEach(([a, b, op], idx) => {
    let res, prompt, topic, slug;
    if (op === 'rectArea') {
      res = a * b;
      prompt = `Find the AREA (in m²) of a rectangular shamba measuring ${a} m by ${b} m.`;
      topic = 'Fractions, Decimals, Area & KES Budgets'; slug = 'fractions-decimals-area';
    } else if (op === 'rectPerim') {
      res = 2 * (a + b);
      prompt = `Find the PERIMETER (in m) of a rectangular playground measuring ${a} m long and ${b} m wide.`;
      topic = 'Fractions, Decimals, Area & KES Budgets'; slug = 'fractions-decimals-area';
    } else {
      res = op === '+' ? a + b : (op === '-' ? a - b : (op === '*' ? a * b : a / b));
      prompt = op === '/' ? `Divide: ${a} ÷ ${b}.` : (op === '*' ? `Multiply: ${a} × ${b}.` : (op === '+' ? `Add: ${a.toLocaleString('en-US')} + ${b.toLocaleString('en-US')}.` : `Subtract: ${a.toLocaleString('en-US')} − ${b.toLocaleString('en-US')}.`));
      topic = 'Factors, Multiples & Multi-Digit Operations'; slug = 'factors-operations';
    }
    const isShort = idx % 3 === 0;
    extra.push({
      id: `pq-g4-math-xop-${idx + 1}`,
      grade: 'Grade 4', gradeNum: 4, subjectKey: 'g4-maths', subjectName: 'Mathematics',
      topic, topicSlug: slug,
      learningObjective: 'Solve Grade 4 multi-digit arithmetic and area/perimeter problems.', kicdRef: 'KICD-G4-MATH-1.3',
      difficulty: res >= 400 ? 'challenge' : 'developing',
      questionType: isShort ? 'short-answer' : 'mcq',
      prompt,
      visual: null,
      payload: isShort ? { placeholder: 'Enter number', acceptedAnswers: [String(res)] } : { options: uniqueNumericOptions(res, [-20, -4, 4, 20], 1) },
      correctAnswer: String(res),
      hint: op === 'rectPerim' ? 'Perimeter = 2 × (length + width).' : (op === 'rectArea' ? 'Area = length × width.' : 'Work carefully step by step!'),
      explanation: `The verified answer is ${res}.`,
      xpValue: 8, starWeight: 1
    });
  });

  // Grade 5: 24 extra verified multi-step, volume, algebra, KES profit/budgets & division problems
  const g5Set = [
    { q: 'Find the volume (m³) of a rectangular tank 5 m long, 4 m wide, and 3 m high.', ans: 60, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Volume = length × width × height.' },
    { q: 'Find the volume (cm³) of a chalk box 10 cm by 8 cm by 5 cm.', ans: 400, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Multiply 10 × 8 × 5.' },
    { q: 'Solve for y: y − 36 = 89.', ans: 125, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Add 89 + 36.' },
    { q: 'Solve for n: 7 × n = 98.', ans: 14, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Divide 98 ÷ 7.' },
    { q: 'A trader buys 12 trays of eggs at KES 420 each. How much does she pay in KES?', ans: 5040, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: '10 × 420 = 4,200; 2 × 420 = 840; add them!' },
    { q: 'A bookshop bought a dictionary for KES 950 and sold it for KES 1,280. What was the profit in KES?', ans: 330, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Profit = 1,280 − 950.' },
    { q: 'Find the area (cm²) of a triangle with base 18 cm and height 10 cm.', ans: 90, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Area = 1/2 × base × height.' },
    { q: 'Convert 4.25 kilograms into grams.', ans: 4250, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Multiply kilograms by 1,000.' },
    { q: 'Find the LCM of 8 and 12.', ans: 24, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: 'Check multiples of 12: 12, 24...' },
    { q: 'Find the GCD of 36 and 48.', ans: 12, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: 'Both 36 and 48 divide evenly by 12!' },
    { q: 'Find the LCM of 5, 6, and 10.', ans: 30, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: 'Check multiples of 10: 10, 20, 30...' },
    { q: 'Find the GCD of 24, 36, and 60.', ans: 12, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: '12 × 2 = 24, 12 × 3 = 36, 12 × 5 = 60.' },
    { q: 'Calculate: 18 + 6 × 7 − 10.', ans: 50, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: 'Multiply 6 × 7 first, then add 18 and subtract 10.' },
    { q: 'Calculate: (24 + 16) ÷ 5 + 9.', ans: 17, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: 'Do brackets first: 40 ÷ 5 = 8, then + 9.' },
    { q: 'What is 2/3 of 45 mangoes?', ans: 30, slug: 'fractions-decimals-g5', topic: 'Fractions & Decimals in Daily Life', hint: '1/3 of 45 is 15; multiply 15 × 2.' },
    { q: 'What is 4/5 of 75 shillings?', ans: 60, slug: 'fractions-decimals-g5', topic: 'Fractions & Decimals in Daily Life', hint: '75 ÷ 5 = 15; then 15 × 4.' },
    { q: 'What is 5/8 of 64 litres?', ans: 40, slug: 'fractions-decimals-g5', topic: 'Fractions & Decimals in Daily Life', hint: '64 ÷ 8 = 8; then 8 × 5.' },
    { q: 'Divide: 432 ÷ 12.', ans: 36, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: '12 × 30 = 360, remaining 72 ÷ 12 = 6.' },
    { q: 'Multiply: 125 × 8.', ans: 1000, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: '100 × 8 = 800 and 25 × 8 = 200.' },
    { q: 'A farmer harvested 14,500 kg of tea in March and 16,750 kg in April. Find the total mass in kg.', ans: 31250, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: 'Add 14,500 + 16,750 carefully.' },
    { q: 'A county library has 25,000 books and lends out 6,450 books. How many books remain on the shelves?', ans: 18550, slug: 'gcd-lcm-primes', topic: 'Place Value, GCD, LCM & Prime Numbers', hint: 'Subtract 25,000 − 6,450.' },
    { q: 'A matatu travels 60 km every hour. How many kilometres does it cover in 4 hours?', ans: 240, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Distance = speed × time = 60 × 4.' },
    { q: '4 cartons each contain 25 packets of milk, and each packet costs KES 60. Wait — how many packets of milk are there in 4 cartons?', ans: 100, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Multiply 4 × 25.' },
    { q: 'A school sports field is 90 m long and 45 m wide. What is its perimeter in metres?', ans: 270, slug: 'geometry-volume-budgets', topic: 'Geometry, Volume, Time & Kenyan Budgets', hint: 'Perimeter = 2 × (90 + 45).' }
  ];
  g5Set.forEach((item, idx) => {
    const isShort = idx % 2 === 0;
    extra.push({
      id: `pq-g5-math-xop-${idx + 1}`,
      grade: 'Grade 5', gradeNum: 5, subjectKey: 'g5-maths', subjectName: 'Mathematics',
      topic: item.topic, topicSlug: item.slug,
      learningObjective: 'Solve multi-step Grade 5 mathematical reasoning problems.', kicdRef: 'KICD-G5-MATH-2.3',
      difficulty: 'challenge',
      questionType: isShort ? 'short-answer' : 'mcq',
      prompt: item.q,
      visual: null,
      payload: isShort ? { placeholder: 'Enter number', acceptedAnswers: [String(item.ans), item.ans.toLocaleString('en-US')] } : { options: uniqueNumericOptions(item.ans, [-20, -5, 5, 25], 1) },
      correctAnswer: String(item.ans),
      hint: item.hint,
      explanation: `Working step by step gives ${item.ans.toLocaleString('en-US')}.`,
      xpValue: 9, starWeight: 1
    });
  });

  return extra;
}

function getAllPrimaryMathQuestions() {
  return [
    ...buildGrade1MathQuestions(),
    ...buildGrade2MathQuestions(),
    ...buildGrade3MathQuestions(),
    ...buildGrade4MathQuestions(),
    ...buildGrade5MathQuestions(),
    ...buildVerifiedMathPracticeExpansion()
  ];
}

module.exports = { getAllPrimaryMathQuestions };

/**
 * MYRO — DEDICATED ANSWER EVALUATION TEST SUITE
 * Rigorously tests the Central Assessment Engine against mathematical equivalence,
 * fractions, percentages, tolerances, multi-select, matching, sequencing, and edge cases.
 */

const assert = require('assert');
const engine = require('./assessment_engine.js');

console.log('================================================================');
console.log('MYRO ANSWER EVALUATION & ACADEMIC TRUTH TEST SUITE');
console.log('================================================================\n');

let passedCount = 0;
let totalCount = 0;

function test(name, fn) {
  totalCount++;
  try {
    fn();
    passedCount++;
    console.log(`✓ PASS: ${name}`);
  } catch (err) {
    console.error(`❌ FAIL: ${name}`);
    console.error(`  Error: ${err.message}`);
  }
}

// ---------------------------------------------------------------------------
// TEST GROUP 1: MATHEMATICAL & NUMERICAL PARSING
// ---------------------------------------------------------------------------
console.log('--- 1. Mathematical & Numerical Evaluation ---');

test('Fraction parsing: 29/2 evaluates to 14.5', () => {
  const val = engine.parseNumericValue('29/2');
  assert.strictEqual(val, 14.5);
});

test('Negative fraction parsing: -3/4 evaluates to -0.75', () => {
  const val = engine.parseNumericValue('-3/4');
  assert.strictEqual(val, -0.75);
});

test('Mixed fraction: 1 1/2 evaluates to 1.5', () => {
  const val = engine.parseNumericValue('1 1/2');
  assert.strictEqual(val, 1.5);
});

test('Decimal with currency and commas: KES 45,000 evaluates to 45000', () => {
  const val = engine.parseNumericValue('KES 45,000');
  assert.strictEqual(val, 45000);
});

test('Value with metric units: 18.48 m³ evaluates to 18.48', () => {
  const val = engine.parseNumericValue('18.48 m³');
  assert.strictEqual(val, 18.48);
});

test('Value with electrical units: 0.4 A evaluates to 0.4', () => {
  const val = engine.parseNumericValue('0.4 A');
  assert.strictEqual(val, 0.4);
});

// ---------------------------------------------------------------------------
// TEST GROUP 2: NUMERICAL ANSWER EVALUATION
// ---------------------------------------------------------------------------
console.log('\n--- 2. Numerical Answer Evaluation & Equivalence ---');

const qLinear = {
  id: 'ke-math-01',
  type: 'numerical',
  correctAnswer: '14.5',
  acceptedAnswers: ['29/2', '14.5', '14.50'],
  tolerance: 0.05
};

test('Numerical accepts exact decimal: 14.5', () => {
  const res = engine.evaluateAnswer(qLinear, '14.5');
  assert.strictEqual(res.isCorrect, true);
});

test('Numerical accepts equivalent fraction: 29/2', () => {
  const res = engine.evaluateAnswer(qLinear, '29/2');
  assert.strictEqual(res.isCorrect, true);
});

test('Numerical accepts within tolerance: 14.52 (within 0.05)', () => {
  const res = engine.evaluateAnswer(qLinear, '14.52');
  assert.strictEqual(res.isCorrect, true);
});

test('Numerical rejects incorrect value: 11', () => {
  const res = engine.evaluateAnswer(qLinear, '11');
  assert.strictEqual(res.isCorrect, false);
});

const qProfit = {
  id: 'ke-math-02',
  type: 'numerical',
  correctAnswer: '25',
  units: '%',
  acceptedAnswers: ['25', '25%', '25 percent']
};

test('Percentage question accepts 25', () => {
  const res = engine.evaluateAnswer(qProfit, '25');
  assert.strictEqual(res.isCorrect, true);
});

test('Percentage question accepts 25%', () => {
  const res = engine.evaluateAnswer(qProfit, '25%');
  assert.strictEqual(res.isCorrect, true);
});

test('Percentage question accepts decimal 0.25', () => {
  const res = engine.evaluateAnswer(qProfit, '0.25');
  assert.strictEqual(res.isCorrect, true);
});

test('Percentage question rejects 20%', () => {
  const res = engine.evaluateAnswer(qProfit, '20%');
  assert.strictEqual(res.isCorrect, false);
});

// ---------------------------------------------------------------------------
// TEST GROUP 3: MULTIPLE CHOICE EVALUATION
// ---------------------------------------------------------------------------
console.log('\n--- 3. Multiple Choice Evaluation ---');

const qMcq = {
  id: 'ke-math-03',
  type: 'multiple-choice',
  prompt: 'Solve the quadratic equation: x^2 - 5x + 6 = 0',
  options: ['x = 2 or x = 3', 'x = -2 or x = -3', 'x = 1 or x = 6', 'x = -1 or x = -6'],
  correctIndex: 0,
  correctAnswer: 'x = 2 or x = 3'
};

test('MCQ accepts correct index: 0', () => {
  const res = engine.evaluateAnswer(qMcq, 0);
  assert.strictEqual(res.isCorrect, true);
});

test('MCQ accepts option letter: A', () => {
  const res = engine.evaluateAnswer(qMcq, 'A');
  assert.strictEqual(res.isCorrect, true);
});

test('MCQ accepts full string match', () => {
  const res = engine.evaluateAnswer(qMcq, 'x = 2 or x = 3');
  assert.strictEqual(res.isCorrect, true);
});

test('MCQ rejects wrong index: 1', () => {
  const res = engine.evaluateAnswer(qMcq, 1);
  assert.strictEqual(res.isCorrect, false);
});

test('MCQ rejects wrong option letter: B', () => {
  const res = engine.evaluateAnswer(qMcq, 'B');
  assert.strictEqual(res.isCorrect, false);
});

// ---------------------------------------------------------------------------
// TEST GROUP 4: TRUE / FALSE EVALUATION
// ---------------------------------------------------------------------------
console.log('\n--- 4. True / False Evaluation ---');

const qTf = {
  id: 'ke-sci-tf-01',
  type: 'true-false',
  correctAnswer: true,
  options: ['True', 'False']
};

test('True/False accepts boolean true', () => {
  const res = engine.evaluateAnswer(qTf, true);
  assert.strictEqual(res.isCorrect, true);
});

test('True/False accepts string "True" and "T"', () => {
  assert.strictEqual(engine.evaluateAnswer(qTf, 'True').isCorrect, true);
  assert.strictEqual(engine.evaluateAnswer(qTf, 't').isCorrect, true);
});

test('True/False accepts Kiswahili "Kweli"', () => {
  assert.strictEqual(engine.evaluateAnswer(qTf, 'Kweli').isCorrect, true);
});

test('True/False rejects "False" when answer is True', () => {
  assert.strictEqual(engine.evaluateAnswer(qTf, 'False').isCorrect, false);
});

// ---------------------------------------------------------------------------
// TEST GROUP 5: MULTI-SELECT EVALUATION
// ---------------------------------------------------------------------------
console.log('\n--- 5. Multi-Select Evaluation ---');

const qMulti = {
  id: 'ke-sci-ms-01',
  type: 'multi-select',
  options: ['Mitochondria', 'Cell wall', 'Chloroplast', 'Ribosomes'],
  correctIndices: [1, 2] // Plant cell specific
};

test('Multi-select accepts exact correct set [1, 2]', () => {
  const res = engine.evaluateAnswer(qMulti, [1, 2]);
  assert.strictEqual(res.isCorrect, true);
  assert.strictEqual(res.score, 1);
});

test('Multi-select accepts option strings ["Cell wall", "Chloroplast"]', () => {
  const res = engine.evaluateAnswer(qMulti, ['Cell wall', 'Chloroplast']);
  assert.strictEqual(res.isCorrect, true);
});

test('Multi-select calculates partial credit for incomplete selection [1]', () => {
  const res = engine.evaluateAnswer(qMulti, [1]);
  assert.strictEqual(res.isCorrect, false);
  assert.strictEqual(res.score, 0.5); // 1 of 2 correct
});

test('Multi-select penalizes false positive [0, 1, 2]', () => {
  const res = engine.evaluateAnswer(qMulti, [0, 1, 2]);
  assert.strictEqual(res.isCorrect, false);
  assert.strictEqual(res.score, 0.5); // (2 correct - 1 false positive) / 2 = 0.5
});

// ---------------------------------------------------------------------------
// TEST GROUP 6: SHORT ANSWER & FILL-IN-THE-BLANK NORMALISATION
// ---------------------------------------------------------------------------
console.log('\n--- 6. Short Answer & Fill-in-the-Blank Normalisation ---');

const qShort = {
  id: 'ke-sci-sa-01',
  type: 'short-answer',
  correctAnswer: 'photosynthesis',
  acceptedAnswers: ['photosynthesis', 'oxygenic photosynthesis']
};

test('Short answer accepts exact term: photosynthesis', () => {
  assert.strictEqual(engine.evaluateAnswer(qShort, 'photosynthesis').isCorrect, true);
});

test('Short answer is case-insensitive: Photosynthesis', () => {
  assert.strictEqual(engine.evaluateAnswer(qShort, 'Photosynthesis').isCorrect, true);
});

test('Short answer handles whitespace and trailing punctuation: "  photosynthesis.  "', () => {
  assert.strictEqual(engine.evaluateAnswer(qShort, '  photosynthesis.  ').isCorrect, true);
});

test('Short answer strips leading article: "the photosynthesis"', () => {
  assert.strictEqual(engine.evaluateAnswer(qShort, 'the photosynthesis').isCorrect, true);
});

test('Short answer rejects incorrect term: respiration', () => {
  assert.strictEqual(engine.evaluateAnswer(qShort, 'respiration').isCorrect, false);
});

// ---------------------------------------------------------------------------
// TEST GROUP 7: MATCHING PAIRS EVALUATION
// ---------------------------------------------------------------------------
console.log('\n--- 7. Matching Pairs Evaluation ---');

const qMatch = {
  id: 'ke-pts-match-01',
  type: 'matching',
  pairs: [
    { key: 'Voltmeter', val: 'Measures potential difference' },
    { key: 'Ammeter', val: 'Measures electric current' },
    { key: 'Ohmmeter', val: 'Measures electrical resistance' }
  ]
};

test('Matching accepts correct object dictionary', () => {
  const submission = {
    'Voltmeter': 'Measures potential difference',
    'Ammeter': 'Measures electric current',
    'Ohmmeter': 'Measures electrical resistance'
  };
  const res = engine.evaluateAnswer(qMatch, submission);
  assert.strictEqual(res.isCorrect, true);
  assert.strictEqual(res.matchedCount, 3);
});

test('Matching accepts case-insensitive / trimmed values', () => {
  const submission = {
    'voltmeter': 'measures potential difference.',
    'ammeter': 'measures electric current',
    'ohmmeter': ' measures electrical resistance '
  };
  const res = engine.evaluateAnswer(qMatch, submission);
  assert.strictEqual(res.isCorrect, true);
});

test('Matching detects mismatched pairs', () => {
  const submission = {
    'Voltmeter': 'Measures electric current', // Swapped
    'Ammeter': 'Measures potential difference',
    'Ohmmeter': 'Measures electrical resistance'
  };
  const res = engine.evaluateAnswer(qMatch, submission);
  assert.strictEqual(res.isCorrect, false);
  assert.strictEqual(res.matchedCount, 1);
});

// ---------------------------------------------------------------------------
// TEST GROUP 8: SEQUENCING & ORDERING EVALUATION
// ---------------------------------------------------------------------------
console.log('\n--- 8. Sequencing & Ordering Evaluation ---');

const qOrder = {
  id: 'ke-sci-order-01',
  type: 'ordering',
  correctOrder: [
    'Place specimen on slide',
    'Add a drop of iodine stain',
    'Cover with coverslip at 45 degrees',
    'Focus using coarse adjustment knob'
  ]
};

test('Ordering accepts exact sequence', () => {
  const submission = [
    'Place specimen on slide',
    'Add a drop of iodine stain',
    'Cover with coverslip at 45 degrees',
    'Focus using coarse adjustment knob'
  ];
  const res = engine.evaluateAnswer(qOrder, submission);
  assert.strictEqual(res.isCorrect, true);
  assert.strictEqual(res.correctPositions, 4);
});

test('Ordering rejects scrambled steps and provides partial score', () => {
  const submission = [
    'Add a drop of iodine stain', // wrong
    'Place specimen on slide', // wrong
    'Cover with coverslip at 45 degrees', // correct position
    'Focus using coarse adjustment knob' // correct position
  ];
  const res = engine.evaluateAnswer(qOrder, submission);
  assert.strictEqual(res.isCorrect, false);
  assert.strictEqual(res.correctPositions, 2);
  assert.strictEqual(res.score, 0.5);
});

// ---------------------------------------------------------------------------
// TEST GROUP 9: WRITTEN RESPONSE RUBRICS
// ---------------------------------------------------------------------------
console.log('\n--- 9. Written Response Rubrics ---');

const qWritten = {
  id: 'ke-sci-wr-01',
  type: 'written',
  minimumWords: 8,
  keyPhrases: ['chlorophyll', 'sunlight', 'carbon dioxide', 'glucose']
};

test('Written response passes when minimum words and key phrases matched', () => {
  const response = 'Plants absorb sunlight using chlorophyll to convert carbon dioxide and water into glucose.';
  const res = engine.evaluateAnswer(qWritten, response);
  assert.strictEqual(res.isCorrect, true);
  assert.strictEqual(res.teacherMarkingRequired, true);
  assert.strictEqual(res.keyPhrasesMatched.length, 4);
});

test('Written response fails if below minimum word count', () => {
  const response = 'Sunlight chlorophyll glucose.';
  const res = engine.evaluateAnswer(qWritten, response);
  assert.strictEqual(res.isCorrect, false);
});

// ---------------------------------------------------------------------------
// TEST GROUP 10: DEFENSIVE CHECKS & ERROR HANDLING
// ---------------------------------------------------------------------------
console.log('\n--- 10. Defensive Checks & Malformed Input Handling ---');

test('Empty string submission rejected with isCorrect: false', () => {
  const res = engine.evaluateAnswer(qLinear, '   ');
  assert.strictEqual(res.isCorrect, false);
  assert.strictEqual(res.emptySubmission, true);
});

test('Null submission rejected gracefully', () => {
  const res = engine.evaluateAnswer(qLinear, null);
  assert.strictEqual(res.isCorrect, false);
});

test('Question structure validator detects missing prompt', () => {
  const badQ = { id: 'bad-1', type: 'multiple-choice', options: ['A', 'B'] };
  const res = engine.validateQuestionStructure(badQ);
  assert.strictEqual(res.isValid, false);
});

test('Question structure validator detects MCQ with missing options', () => {
  const badQ = { id: 'bad-2', prompt: 'Solve this', type: 'multiple-choice' };
  const res = engine.validateQuestionStructure(badQ);
  assert.strictEqual(res.isValid, false);
});

test('Question structure validator approves valid question', () => {
  const res = engine.validateQuestionStructure(qMcq);
  assert.strictEqual(res.isValid, true);
});

// ---------------------------------------------------------------------------
// SUMMARY SCORECARD
// ---------------------------------------------------------------------------
console.log('\n================================================================');
console.log(`TEST SUMMARY: ${passedCount} / ${totalCount} PASSED (${Math.round((passedCount / totalCount) * 100)}%)`);
console.log('================================================================');

if (passedCount === totalCount) {
  console.log('🎉 ALL ANSWER EVALUATION ENGINE TESTS PASSED!');
  process.exit(0);
} else {
  console.error(`❌ ${totalCount - passedCount} TESTS FAILED.`);
  process.exit(1);
}

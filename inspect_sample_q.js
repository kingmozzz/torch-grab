const { QUESTION_BANK } = require('./questions_bank');
console.log('Total questions:', QUESTION_BANK.length);
console.log('Sample question:', JSON.stringify(QUESTION_BANK[0], null, 2));
const subjects = [...new Set(QUESTION_BANK.map(q => q.subject))];
console.log('Distinct subjects in bank:', subjects);

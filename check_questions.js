const fs = require('fs');
const content = fs.readFileSync('questions_bank.js', 'utf8');
const grades = [...content.matchAll(/grade:\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
const counts = {};
grades.forEach(g => counts[g] = (counts[g] || 0) + 1);
console.log('Grades in questions_bank.js:', counts);

const qEngine = require('./question_engine.js');
console.log('Master questions in question_engine:', qEngine.MASTER_QUESTIONS?.length || 'not exported');

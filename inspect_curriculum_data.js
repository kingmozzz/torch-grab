const fs = require('fs');

console.log('--- CURRICULUM & QUESTIONS INSPECTION ---');
try {
  const qb = require('./questions_bank');
  console.log('QB keys:', Object.keys(qb));
  if (qb.QUESTION_BANK) {
    console.log('Question bank subjects:', Object.keys(qb.QUESTION_BANK));
    const firstSub = Object.keys(qb.QUESTION_BANK)[0];
    console.log('First subject questions count:', qb.QUESTION_BANK[firstSub].length);
  }
} catch (e) {
  console.log('Error inspecting questions_bank:', e.message);
}

try {
  const tdb = JSON.parse(fs.readFileSync('data/teacher_db.json', 'utf8'));
  if (tdb.curriculum) {
    console.log('Teacher_db curriculum subjects:', Object.keys(tdb.curriculum));
  }
} catch (e) {
  console.log('Error inspecting teacher_db curriculum:', e.message);
}

const fs = require('fs');
const lines = fs.readFileSync('teacher.html', 'utf8').split('\n');
lines.forEach((l, idx) => {
  if (l.includes('id="view-assignments"')) console.log('view-assignments line:', idx + 1);
  if (l.includes('id="view-assessments"')) console.log('view-assessments line:', idx + 1);
  if (l.includes('id="view-reports"')) console.log('view-reports line:', idx + 1);
  if (l.includes('id="view-marking"')) console.log('view-marking line:', idx + 1);
  if (l.includes('id="view-question-bank"')) console.log('view-question-bank line:', idx + 1);
  if (l.includes('id="view-student-progress"')) console.log('view-student-progress line:', idx + 1);
  if (l.includes('id="view-class-management"')) console.log('view-class-management line:', idx + 1);
});

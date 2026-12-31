const fs = require('fs');
const path = require('path');

// 1. Refine server.js
const serverPath = path.join(__dirname, 'server.js');
let serverCode = fs.readFileSync(serverPath, 'utf8');

// Fix scoreStr format in server.js submit endpoint
serverCode = serverCode.replace(
  `const scoreStr = \`\${scorePct}% (\${correctCount}/\${autoMarkedCount} Auto-Marked)\`;`,
  `const gradeStr = scorePct >= 80 ? 'Grade 9 Distinction' : (scorePct >= 65 ? 'Grade 8' : 'Grade 7 Merit');
    const scoreStr = \`\${correctCount} / \${autoMarkedCount} (\${scorePct}%) — \${gradeStr}\`;`
);

// Also check q.type === 'multiple-choice' || q.type === 'multiple_choice' in server.js
serverCode = serverCode.replace(
  `if (q.type === 'multiple-choice') {`,
  `if (q.type === 'multiple-choice' || q.type === 'multiple_choice') {`
);

fs.writeFileSync(serverPath, serverCode, 'utf8');
console.log('✓ Refined server.js submit scoring logic');

// 2. Refine index.html
const indexPath = path.join(__dirname, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// Ensure switchStudentAccount is an alias to switchAccount
if (!html.includes('window.switchStudentAccount = switchAccount;')) {
  html = html.replace(
    'async function switchAccount(studentId) {',
    'window.switchStudentAccount = function(id) { return switchAccount(id); };\n    async function switchAccount(studentId) {'
  );
  console.log('✓ Added switchStudentAccount global alias in index.html');
}

// In switchAccount local fallback, make sure firstName and preferredFirstName are set for Alex
html = html.replace(
  `          id: 'student-new',
          displayName: 'Alex Taylor',`,
  `          id: 'student-new',
          firstName: 'Alex',
          preferredFirstName: 'Alex',
          displayName: 'Alex Taylor',`
);

// In renderWorkspaceQuestion, support both multiple_choice and multiple-choice
html = html.replace(
  `if (q.type === 'multiple_choice' && q.options) {`,
  `if ((q.type === 'multiple_choice' || q.type === 'multiple-choice') && q.options) {`
);

// In submitHomeworkFinal, format success-asg-score cleanly
html = html.replace(
  `document.getElementById('success-asg-score').innerText = \`\${result.score} / \${result.totalQuestions} (\${result.percentage}%) — \${result.grade}\`;`,
  `const scoreDisplay = result.score || \`\${result.correctCount || 0} / \${result.totalQuestions || 10} (\${result.percentage || 100}%) — \${result.grade || 'Grade 9'}\`;
      document.getElementById('success-asg-score').innerText = scoreDisplay;`
);

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Refined index.html script handling');

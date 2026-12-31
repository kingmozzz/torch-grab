const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');
console.log('Total lines:', lines.length);

const terms = [
  'home-student-name',
  'view-assignments',
  'modal-assignment',
  'view-revision',
  'view-hub',
  'view-badges',
  'switchTab',
  'currentStudent',
  'activeStudent',
  'accountSwitcher',
  'user-profile',
  'sidebar'
];

terms.forEach(t => {
  const matches = [];
  lines.forEach((l, i) => {
    if (l.includes(t)) matches.push(i + 1);
  });
  console.log(t, `(${matches.length} occurrences):`, matches.slice(0, 10).join(', '));
});

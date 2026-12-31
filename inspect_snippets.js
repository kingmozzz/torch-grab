const fs = require('fs');
const content = fs.readFileSync('independent.html', 'utf8');

function showAround(charIndex, len = 1000) {
  const start = Math.max(0, charIndex - 500);
  const end = Math.min(content.length, charIndex + len);
  console.log('--------------------------------------------------');
  console.log(content.slice(start, end));
  console.log('--------------------------------------------------');
}

console.log('Around 26400 (Streak badge in header):');
showAround(26400, 500);

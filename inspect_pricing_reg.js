const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const lines = content.split('\n');
console.log('Total lines in index.html:', lines.length);

lines.forEach((l, i) => {
  if (l.includes('3.80') || l.includes('5.40') || l.includes('7.50') || l.includes('12.50') || l.includes('page-pricing') || l.includes('page-trial') || l.includes('handleTrialRegister') || l.includes('Student Plan') || l.includes('Independent')) {
    console.log(`${i+1}: ${l.trim()}`);
  }
});

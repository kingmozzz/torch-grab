const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
console.log('Total lines:', lines.length);
lines.forEach((l, idx) => {
  if (l.includes('hashchange') || l.includes('function show') || l.includes('navigateTo') || l.includes('switchPage') || l.includes('data-page')) {
    console.log((idx+1) + ': ' + l.trim().slice(0, 100));
  }
});

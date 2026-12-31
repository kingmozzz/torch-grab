const fs = require('fs');

const content = fs.readFileSync('independent.html', 'utf8');
const lines = content.split('\n');

console.log('Total lines in independent.html:', lines.length);

lines.forEach((line, index) => {
  if (line.includes('id="sidebar-nav"') || line.includes('id="view-') || line.includes('<header') || line.includes('<script')) {
    console.log(`Line ${index + 1}: ${line.trim().slice(0, 80)}`);
  }
});

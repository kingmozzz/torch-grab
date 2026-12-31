const fs = require('fs');
const lines = fs.readFileSync('app.html', 'utf8').split('\n');

const startIdx = 2265; // line 2266 (0-indexed 2265)
const endIdx = 2439; // line 2439 (0-indexed 2438, so slice up to 2439)

console.log('Line 2266:', lines[startIdx]);
console.log('Line 2438:', lines[endIdx - 1]);
console.log('Line 2440 (should be </div>):', lines[endIdx]);

// Splice lines out
lines.splice(startIdx, endIdx - startIdx);
fs.writeFileSync('app.html', lines.join('\n'));
console.log('Successfully removed lines 2266-2439 from app.html!');

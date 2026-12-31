const fs = require('fs');
const lines = fs.readFileSync('app.html', 'utf8').split('\n');

const startIdx = lines.findIndex(l => l.includes('id="view-ai-study"'));
console.log('view-ai-study starts at line:', startIdx + 1);

// Find beginning comment
let commentStart = startIdx;
while (commentStart > 0 && !lines[commentStart].includes('<!-- ===')) {
  commentStart--;
}
console.log('comment starts at line:', commentStart + 1);

// Find where view ends
let endIdx = startIdx + 1;
while (endIdx < lines.length && !lines[endIdx].includes('id="view-settings"') && !lines[endIdx].includes('VIEW 8: STUDENT SETTINGS')) {
  endIdx++;
}
// Step back before the comment for view 8
while (endIdx > startIdx && !lines[endIdx].includes('<!-- ===')) {
  endIdx--;
}
console.log('cutting up to line:', endIdx + 1);

// Splice lines out
lines.splice(commentStart, endIdx - commentStart);
fs.writeFileSync('app.html', lines.join('\n'));
console.log('Successfully removed view-ai-study from app.html!');

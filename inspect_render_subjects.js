const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

const startIdx = html.indexOf('function renderSubjectsDirectory');
const endIdx = html.indexOf('function openSubjectModal');
console.log('startIdx:', startIdx, 'endIdx:', endIdx);
if (startIdx !== -1 && endIdx !== -1) {
  console.log(html.substring(startIdx, endIdx));
}

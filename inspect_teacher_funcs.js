const fs = require('fs');
const content = fs.readFileSync('teacher.html', 'utf8');
const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('switchView') || l.includes('TeacherApp') || l.includes('openClassDetail') || l.includes('function switch') || l.includes('function openClass')) {
    console.log((idx+1) + ': ' + l.trim().slice(0, 100));
  }
});

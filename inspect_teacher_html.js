const fs = require('fs');
const content = fs.readFileSync('teacher.html', 'utf8');
const lines = content.split('\n');
console.log('Teacher.html Total lines:', lines.length);

const ids = [];
const matches = content.matchAll(/id="([^"]+)"/g);
for (const m of matches) {
  ids.push(m[1]);
}
console.log('Sample IDs in teacher.html:', ids.slice(0, 50));
console.log('Total IDs found:', ids.length);

const fs = require('fs');
const content = fs.readFileSync('teacher.html', 'utf8');
const matches = [...content.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
console.log(JSON.stringify(matches, null, 2));

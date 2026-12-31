const fs = require('fs');
const s = fs.readFileSync('server.js', 'utf8');

const matches = [...s.matchAll(/pathname\s*===?\s*['"]([^'"]+)['"]/g)];
console.log('Unique Pathnames:');
const uniquePaths = [...new Set(matches.map(m => m[1]))];
uniquePaths.forEach(p => console.log(p));


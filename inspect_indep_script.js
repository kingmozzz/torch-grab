const fs = require('fs');
const html = fs.readFileSync('independent.html', 'utf8');
console.log('independent.html length:', html.length);
const scripts = html.slice(html.lastIndexOf('<script'));
console.log('Script excerpt in independent.html:\n', scripts.slice(0, 1500));

const fs = require('fs');
const content = fs.readFileSync('independent.html', 'utf8');

const scriptLastIdx = content.lastIndexOf('<script>');
const scriptCode = content.slice(scriptLastIdx);

const matches = [...scriptCode.matchAll(/function\s+([a-zA-Z0-9_]+)/g)];
console.log('Functions defined in client script:', matches.map(m => m[1]));

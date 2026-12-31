const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

const idx = html.indexOf('function applyProfileToAppState');
console.log(html.substring(idx + 1000, idx + 2500));

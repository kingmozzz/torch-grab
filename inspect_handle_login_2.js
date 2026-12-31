const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const pos = html.indexOf('function handleLoginSubmit');
console.log(html.slice(pos + 1200, pos + 2200));

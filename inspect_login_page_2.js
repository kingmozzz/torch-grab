const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const pos = html.indexOf('id="page-login"');
console.log(html.slice(pos + 2000, pos + 5000));

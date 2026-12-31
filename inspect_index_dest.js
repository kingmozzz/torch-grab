const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const idx = indexHtml.indexOf("let destination = '/app';");
console.log(indexHtml.substring(idx - 100, idx + 400));

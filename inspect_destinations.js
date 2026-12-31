const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const idx = indexHtml.indexOf("let destination = '/app';");
console.log('--- index.html destination: ---');
console.log(indexHtml.substring(idx, idx + 500));

const serverJs = fs.readFileSync('server.js', 'utf8');
const sIdx = serverJs.indexOf("let redirectUrl = '/app';");
console.log('--- server.js redirectUrl: ---');
console.log(serverJs.substring(sIdx, sIdx + 500));

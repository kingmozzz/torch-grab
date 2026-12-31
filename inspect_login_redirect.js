const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const idx = indexHtml.indexOf('function handleLoginSubmit');
console.log('--- index.html handleLoginSubmit: ---');
console.log(indexHtml.substring(idx, idx + 1200));

const serverJs = fs.readFileSync('server.js', 'utf8');
const sIdx = serverJs.indexOf("pathname === '/api/auth/login'");
console.log('--- server.js login handler completion: ---');
console.log(serverJs.substring(sIdx + 800, sIdx + 2000));

const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const loginMatches = [...indexHtml.matchAll(/function\s*(?:handleLogin|loginStudent|submitLogin)[\s\S]{0,500}/g)];
console.log('index.html login functions:', loginMatches.map(m => m[0]));

const serverJs = fs.readFileSync('server.js', 'utf8');
const loginIdx = serverJs.indexOf("pathname === '/api/auth/login'");
console.log('server.js login handler (first 1000 chars):');
console.log(serverJs.substring(loginIdx, loginIdx + 1200));

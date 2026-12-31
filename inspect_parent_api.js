const fs = require('fs');

const serverJs = fs.readFileSync('server.js', 'utf8');
const pIdx = serverJs.indexOf("pathname === '/api/parent/dashboard'");
console.log('parent dashboard handler:');
console.log(serverJs.substring(pIdx, pIdx + 1200));

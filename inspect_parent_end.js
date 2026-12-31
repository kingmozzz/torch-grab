const fs = require('fs');
const s = fs.readFileSync('server.js', 'utf8');

const parentIdx = s.indexOf("pathname === '/api/parent/dashboard'");
const nextRouteIdx = s.indexOf("// AUTH 2:", parentIdx);
console.log('parent dashboard block:');
console.log(s.substring(parentIdx, nextRouteIdx));

const fs = require('fs');
const s = fs.readFileSync('server.js', 'utf8');

const idx = s.indexOf("pathname === '/parent'");
console.log('--- server.js lines around static html routes: ---');
console.log(s.substring(idx - 100, idx + 1200));

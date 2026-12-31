const fs = require('fs');

const serverJs = fs.readFileSync('server.js', 'utf8');
const hashIdx = serverJs.indexOf('function hashPassword');
console.log('hashPassword function:');
console.log(serverJs.substring(hashIdx, hashIdx + 400));

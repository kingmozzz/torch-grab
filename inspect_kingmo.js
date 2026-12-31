const fs = require('fs');

const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
console.log('kingmo record:', db.users ? db.users['kingmo'] : 'no users');

const serverJs = fs.readFileSync('server.js', 'utf8');
const kingmoMatches = [...serverJs.matchAll(/kingmo/g)];
console.log('kingmo occurrences in server.js:', kingmoMatches.length);
const setupOwnerIdx = serverJs.indexOf("'/api/auth/setup-owner'");
console.log('setup-owner snippet:', serverJs.substring(setupOwnerIdx, setupOwnerIdx + 400));

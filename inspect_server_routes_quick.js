const fs = require('fs');
const code = fs.readFileSync('server.js', 'utf8');
const lines = code.split('\n');
console.log('Total lines in server.js:', lines.length);
lines.forEach((line, idx) => {
  if (line.includes('independent') || line.includes('/api/auth/login')) {
    console.log(`${idx + 1}: ${line.trim()}`);
  }
});

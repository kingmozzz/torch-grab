const fs = require('fs');

const content = fs.readFileSync('server.js', 'utf8');
const lines = content.split('\n');

const endpoints = [];
lines.forEach((line, idx) => {
  if (line.includes("pathname === '/api/") || line.includes("pathname.startsWith('/api/")) {
    endpoints.push({ line: idx + 1, text: line.trim() });
  }
});

console.log(`Found ${endpoints.length} API route conditions:`);
endpoints.forEach(e => console.log(`L${e.line}: ${e.text}`));

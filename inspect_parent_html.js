const fs = require('fs');
const html = fs.readFileSync('parent.html', 'utf8');

// Find major sections or containers
const headings = [...html.matchAll(/<h[123][^>]*>([\s\S]*?)<\/h[123]>/g)].map(m => m[1].replace(/\s+/g, ' ').trim());
console.log('Headings in parent.html:', headings);

// Find script tags or functions
const fns = [...html.matchAll(/function\s+([a-zA-Z0-9_]+)\s*\(/g)].map(m => m[1]);
console.log('Functions in parent.html:', fns);

// Find fetch calls
const fetches = [...html.matchAll(/fetch\s*\(\s*['"`]([^'"`]+)['"`]/g)].map(m => m[1]);
console.log('Fetches in parent.html:', fetches);

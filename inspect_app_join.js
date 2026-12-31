const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

// Find modals in app.html
const modals = [...html.matchAll(/id="(modal-[^"]+)"/g)].map(m => m[1]);
console.log('Modals in app.html:', modals);

// Check if openJoinModal or similar exists
const fns = [...html.matchAll(/function\s+([a-zA-Z0-9_]*join[a-zA-Z0-9_]*)\s*\(/gi)].map(m => m[1]);
console.log('Join functions in app.html:', fns);

// Check if redeem or verify invitation is called in app.html
const fetches = [...html.matchAll(/fetch\s*\(\s*['"`]([^'"`]*invitation[^'"`]*)['"`]/gi)].map(m => m[1]);
console.log('Invitation fetches in app.html:', fetches);

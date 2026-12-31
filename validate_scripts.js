const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');

// Find the main inline script
const scriptMatches = [...html.matchAll(/<script(?![^>]*src=)>([\s\S]*?)<\/script>/gi)];

console.log(`Found ${scriptMatches.length} inline scripts.`);

scriptMatches.forEach((m, idx) => {
  const code = m[1];
  try {
    new vm.Script(code);
    console.log(`Script #${idx + 1} (${code.length} bytes): Valid JavaScript syntax!`);
  } catch (err) {
    console.error(`Script #${idx + 1} Syntax Error:`, err.message);
    const lines = code.split('\n');
    if (err.stack) {
      console.error(err.stack.slice(0, 500));
    }
  }
});

const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync('index.html', 'utf8');
const scriptMatches = [...html.matchAll(/<script(?![^>]*src=)>([\s\S]*?)<\/script>/gi)];
console.log('index.html inline scripts:', scriptMatches.length);
scriptMatches.forEach((m, idx) => {
  try {
    new vm.Script(m[1]);
    console.log('Script #' + (idx + 1) + ': OK (' + m[1].length + ' bytes)');
  } catch (e) {
    console.error('Script #' + (idx + 1) + ' Error:', e.message);
  }
});

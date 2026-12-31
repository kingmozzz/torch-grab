const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

const matches = [...html.matchAll(/sidebar-assignments-badge/g)];
if (matches.length > 1) {
  const m = matches[1];
  console.log(html.substring(m.index + 200, m.index + 800));
}

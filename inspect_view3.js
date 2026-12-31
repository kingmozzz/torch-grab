const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

const idx = html.indexOf('<!-- =====================================================================\n           VIEW 3: DEDICATED ASSIGNMENTS & HOMEWORK PAGE');
console.log('VIEW 3 comment at:', idx);
if (idx !== -1) {
  console.log(html.substring(idx - 100, idx + 200));
} else {
  const idx2 = html.indexOf('VIEW 3');
  console.log('VIEW 3 at:', idx2);
  if (idx2 !== -1) console.log(html.substring(idx2 - 100, idx2 + 200));
}

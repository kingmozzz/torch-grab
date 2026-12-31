const fs = require('fs');
const html = fs.readFileSync('teacher.html', 'utf8');
const asideIdx = html.indexOf('<aside');
const asideEnd = html.indexOf('</aside>');
if (asideIdx !== -1 && asideEnd !== -1) {
  console.log(html.substring(asideIdx, asideEnd + 10));
}

const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

const idx = html.indexOf('id="view-subjects"');
console.log(html.substring(idx, idx + 2500));

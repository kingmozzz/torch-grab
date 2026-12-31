const fs = require('fs');
const content = fs.readFileSync('app.html', 'utf8');

const idx = content.indexOf('core_gold_${uid}');
console.log(content.slice(Math.max(0, idx - 800), idx + 800));

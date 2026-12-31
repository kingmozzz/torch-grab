const fs = require('fs');
const html = fs.readFileSync('admin.html', 'utf8');
const start = html.indexOf('id="view-students"');
console.log(html.substring(start, start + 1500));

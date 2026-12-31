const fs = require('fs');
const html = fs.readFileSync('teacher.html', 'utf8');

const navIdx = html.indexOf('function navigateTo(');
console.log(html.substring(navIdx + 600, navIdx + 1600));

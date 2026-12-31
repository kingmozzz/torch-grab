const fs = require('fs');
const html = fs.readFileSync('teacher.html', 'utf8');

// Find nav start and end
const navStart = html.indexOf('<nav class="flex-1');
const navEnd = html.indexOf('</nav>', navStart);
console.log('Nav start line:', html.substring(0, navStart).split('\n').length);
console.log('Nav end line:', html.substring(0, navEnd).split('\n').length);

// Find main container start
const mainStart = html.indexOf('<main');
console.log('Main start line:', html.substring(0, mainStart).split('\n').length);

// Find all view sections lines
const viewRegex = /<section id="(view-[^"]+)"/g;
let m;
while ((m = viewRegex.exec(html)) !== null) {
  const line = html.substring(0, m.index).split('\n').length;
  console.log(`View ${m[1]} at line ${line}`);
}

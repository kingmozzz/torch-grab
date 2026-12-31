const fs = require('fs');

const content = fs.readFileSync('teacher.html', 'utf8');
const lines = content.split('\n');

console.log('Total lines in teacher.html:', lines.length);

console.log('\n=== VIEWS in teacher.html ===');
lines.forEach((l, i) => {
  if (l.includes('id="view-') || l.includes("id='view-")) {
    console.log(`L${i+1}: ${l.trim()}`);
  }
});

console.log('\n=== SIDEBAR BUTTONS in teacher.html ===');
lines.forEach((l, i) => {
  if (l.includes('switchView(') || l.includes('navigateTo(') || l.includes('class="nav-item')) {
    console.log(`L${i+1}: ${l.trim()}`);
  }
});

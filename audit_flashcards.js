const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');
const idx = html.indexOf('isFlashcardFlipped =');
console.log('isFlashcardFlipped assignment at:', idx);
if (idx !== -1) {
  console.log(html.substring(idx - 150, idx + 400));
}

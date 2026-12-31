const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');
const idx = html.indexOf('id="view-revision"');
if (idx !== -1) {
  console.log(html.substring(idx + 1500, idx + 6000));
}

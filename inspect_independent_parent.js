const fs = require('fs');
const html = fs.readFileSync('independent.html', 'utf8');

const vpIdx = html.indexOf('id="view-parent"');
const vpEnd = html.indexOf('<!-- =================================================================== -->', vpIdx + 20);
console.log('view-parent:\n', html.substring(vpIdx, vpEnd));

// Check switchView function in independent.html
const svIdx = html.indexOf('function switchView');
if (svIdx !== -1) {
  console.log('\nswitchView:\n', html.substring(svIdx, svIdx + 1000));
}

const fs = require('fs');
const content = fs.readFileSync('independent.html', 'utf8');

const scriptIdx = content.indexOf('<script>');
const scriptLastIdx = content.lastIndexOf('<script>');
console.log('Script index:', scriptIdx, 'Last script index:', scriptLastIdx);
if (scriptLastIdx !== -1) {
  console.log('Script length:', content.length - scriptLastIdx);
  console.log(content.slice(scriptLastIdx, scriptLastIdx + 2000));
}

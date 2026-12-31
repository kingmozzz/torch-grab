const fs = require('fs');

const appHtml = fs.readFileSync('app.html', 'utf8');
const idx = appHtml.indexOf('function initUserFromServer');
console.log(appHtml.substring(idx, idx + 500));

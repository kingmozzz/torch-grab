const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

const appStateMatch = html.match(/const AppState = \{[\s\S]*?\};/);
console.log('AppState:', appStateMatch ? appStateMatch[0] : 'not found');

// Let's check how student/independent profile is loaded
const initMatch = html.match(/(?:function init|window\.addEventListener\('DOMContentLoaded')[\s\S]{0,1000}/);
console.log('Init match:', initMatch ? initMatch[0] : 'not found');

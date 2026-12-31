const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

const indepMatches = [...html.matchAll(/(?:independent|accountType|learningMode|subscriptionPlan)[\s\S]{0,150}/g)];
console.log('Matches count:', indepMatches.length);
console.log('Sample matches:');
indepMatches.slice(0, 10).forEach(m => console.log('---', m[0].trim()));

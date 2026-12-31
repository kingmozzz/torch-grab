const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

const navMatch = html.match(/function navigateTo[\s\S]*?\{[\s\S]*?\n\s*\}/);
console.log('navigateTo function:', navMatch ? navMatch[0] : 'not found');

// Also search for all navigation buttons in the aside sidebar
const aside = html.match(/<aside[\s\S]*?<\/aside>/)[0];
const navBtns = [...aside.matchAll(/onclick="navigateTo\('([^']+)'\)"/g)].map(m => m[1]);
console.log('Sidebar navigateTo targets:', navBtns);

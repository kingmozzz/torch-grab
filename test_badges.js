const fs = require('fs');
const appContent = fs.readFileSync('app.html', 'utf8');

const achStart = appContent.indexOf('const ACHIEVEMENT_BADGES = [');
const achEnd = appContent.indexOf('];', achStart) + 2;
const achCode = appContent.substring(achStart, achEnd);

const fn = new Function(achCode + '; return ACHIEVEMENT_BADGES;');
const badges = fn();
console.log('Badges count:', badges.length);
badges.forEach(b => {
  console.log(`- ${b.id}: "${b.title}" (${b.tier}, ${b.subject}, icon: ${b.iconType}) - ${b.desc}`);
});

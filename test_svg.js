const fs = require('fs');
const appContent = fs.readFileSync('app.html', 'utf8');

const svgStart = appContent.indexOf('function getAchievementBadgeSvg');
const svgEnd = appContent.indexOf('let currentBadgeFilter', svgStart);
const svgCode = appContent.substring(svgStart, svgEnd);

const achStart = appContent.indexOf('const ACHIEVEMENT_BADGES = [');
const achEnd = appContent.indexOf('];', achStart) + 2;
const achCode = appContent.substring(achStart, achEnd);

const fn = new Function(achCode + '\n' + svgCode + '\nreturn getAchievementBadgeSvg(ACHIEVEMENT_BADGES[0], 96);');
const svg = fn();
console.log('Sample SVG length for maths-master:', svg.length);
console.log('Sample SVG start:', svg.slice(0, 300));

const fs = require('fs');

const appContent = fs.readFileSync('app.html', 'utf8');

// Extract RANK_TIERS from app.html
const rankTiersStart = appContent.indexOf('const RANK_TIERS = [');
const rankTiersEnd = appContent.indexOf('// Mathematical Level', rankTiersStart);
console.log('RANK_TIERS found:', rankTiersStart !== -1, 'length:', rankTiersEnd - rankTiersStart);

// Extract getLevelAndRank from app.html
const getLevelStart = appContent.indexOf('function getLevelAndRank');
const getLevelEnd = appContent.indexOf('// Filter State Controller', getLevelStart);
console.log('getLevelAndRank found:', getLevelStart !== -1, 'length:', getLevelEnd - getLevelStart);

// Extract ACHIEVEMENT_BADGES from app.html
const achStart = appContent.indexOf('const ACHIEVEMENT_BADGES = [');
const achEnd = appContent.indexOf('// High-Resolution Metallic', achStart);
console.log('ACHIEVEMENT_BADGES found:', achStart !== -1, 'length:', achEnd - achStart);

// Extract getAchievementBadgeSvg from app.html
const svgStart = appContent.indexOf('function getAchievementBadgeSvg');
const svgEnd = appContent.indexOf('let currentBadgeFilter', svgStart);
console.log('getAchievementBadgeSvg found:', svgStart !== -1, 'length:', svgEnd - svgStart);

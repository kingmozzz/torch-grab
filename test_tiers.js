const fs = require('fs');
const appContent = fs.readFileSync('app.html', 'utf8');

const rankTiersStart = appContent.indexOf('const RANK_TIERS = [');
const rankTiersEnd = appContent.indexOf('];', rankTiersStart) + 2;
const rankTiersCode = appContent.substring(rankTiersStart, rankTiersEnd);

// Safely evaluate to inspect
const fn = new Function(rankTiersCode + '; return RANK_TIERS;');
const tiers = fn();
console.log('Tiers in app.html:');
tiers.forEach(t => {
  console.log(`- ${t.name} (id: ${t.id}, levels: ${t.minLevel}-${t.maxLevel}, xp: ${t.minXp}-${t.maxXp})`);
  t.levelThresholds.forEach(lt => {
    console.log(`    Level ${lt.level}: ${lt.title} (XP: ${lt.xp})`);
  });
});

const fs = require('fs');
const html = fs.readFileSync('app.html', 'utf8');

// Find badges and achievements in app.html
const pos = html.indexOf('unlockedAchievements');
console.log('--- unlockedAchievements in app.html ---');
if (pos !== -1) {
  console.log(html.slice(pos - 100, pos + 800));
}

// Find achievement rendering or badge definitions
const achPos = html.indexOf('id="view-achievements"');
console.log('--- id="view-achievements" in app.html ---');
if (achPos !== -1) {
  console.log(html.slice(achPos, achPos + 1500));
} else {
  // search for achievements view
  const achMatch = html.match(/id="[^"]*achievement[^"]*"/gi);
  console.log('Achievement IDs in app.html:', achMatch);
}

// Search for badge images or SVG assets in assets folder
const assets = fs.readdirSync('assets', { recursive: true });
console.log('--- Assets in assets folder ---');
assets.forEach(a => {
  if (a.includes('badge') || a.includes('rank') || a.includes('level') || a.includes('achieve') || a.includes('.svg') || a.includes('.png')) {
    console.log(a);
  }
});

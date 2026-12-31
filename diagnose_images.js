// diagnose_images.js
const fs = require('fs');
const path = require('path');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const regex = /<img[^>]+src=["']([^"']+)["']/g;
let match;
const imageSources = [];
while ((match = regex.exec(indexHtml)) !== null) {
  imageSources.push(match[1]);
}

console.log('--- IMAGES REFERENCED IN INDEX.HTML ---');
imageSources.forEach(src => {
  const cleanPath = src.startsWith('/') ? src.slice(1) : src;
  const localFile = path.join(__dirname, cleanPath);
  const exists = fs.existsSync(localFile);
  console.log(`${exists ? '✓ EXISTS' : '✗ MISSING 404'}: ${src} -> ${localFile}`);
});

// Also check background images in CSS
console.log('\n--- CSS BACKGROUND IMAGES ---');
const bgRegex = /url\(["']?(\/assets\/images\/[^"')]+)["']?\)/g;
let bgMatch;
while ((bgMatch = bgRegex.exec(indexHtml)) !== null) {
  const src = bgMatch[1];
  const cleanPath = src.startsWith('/') ? src.slice(1) : src;
  const localFile = path.join(__dirname, cleanPath);
  const exists = fs.existsSync(localFile);
  console.log(`${exists ? '✓ EXISTS' : '✗ MISSING 404'}: ${src} -> ${localFile}`);
}

console.log('\n--- ALL AVAILABLE IMAGES IN ASSETS/IMAGES ---');
const files = fs.readdirSync(path.join(__dirname, 'assets', 'images'));
files.forEach(f => {
  const stat = fs.statSync(path.join(__dirname, 'assets', 'images', f));
  console.log(`- ${f} (${stat.size} bytes)`);
});

const fs = require('fs');

const appHtml = fs.readFileSync('app.html', 'utf8');
const aiNavMatch = appHtml.match(/<button[^>]*navigateTo\(['"]ai-study['"]\)[\s\S]*?<\/button>/);
console.log('AI nav item in app.html:');
console.log(aiNavMatch ? aiNavMatch[0] : 'not found');

const viewAiMatch = appHtml.match(/<div[^>]*id="view-ai-study"[\s\S]*?<\/div>\s*<\/div>/);
console.log('view-ai-study snippet:');
console.log(viewAiMatch ? viewAiMatch[0].substring(0, 300) : 'not found');

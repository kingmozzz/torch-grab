const fs = require('fs');

let html = fs.readFileSync('app.html', 'utf8');

// 1. Remove nav-ai-study button from sidebar
const navBtnRegex = /<!--\s*8\.\s*AI Study Copilot[\s\S]*?<\/button>/;
if (navBtnRegex.test(html)) {
  html = html.replace(navBtnRegex, '');
  console.log('Removed nav-ai-study button from sidebar');
} else {
  console.log('nav-ai-study regex not matched');
}

// 2. Remove view-ai-study view container
const viewAiRegex = /<!--\s*={10,}\s*VIEW 7:\s*DEDICATED AI STUDY COPILOT[\s\S]*?<\/div>\s*<\/div>\s*(?=<!--\s*={10,}\s*VIEW 8:)/;
if (viewAiRegex.test(html)) {
  html = html.replace(viewAiRegex, '');
  console.log('Removed view-ai-study view container');
} else {
  // Try fallback pattern
  const startIdx = html.indexOf('<div id="view-ai-study"');
  if (startIdx !== -1) {
    const endMarker = '<!-- =========================================================================\n           VIEW 8: STUDENT SETTINGS';
    const endIdx = html.indexOf(endMarker, startIdx);
    if (endIdx !== -1) {
      // Find comment before startIdx
      const commentIdx = html.lastIndexOf('<!-- =====================================================================', startIdx);
      html = html.substring(0, commentIdx !== -1 ? commentIdx : startIdx) + html.substring(endIdx);
      console.log('Removed view-ai-study via index slicing');
    }
  }
}

// 3. Remove 'ai-study' from navigation route configs
html = html.replace(/'ai-study':\s*\{\s*title:[^}]+\},?/g, '');
html = html.replace(/'Priority Myro AI Copilot Socratic Reasoning',?/g, '');
html = html.replace(/and AI study copilot\./g, 'and structured practice questions.');

fs.writeFileSync('app.html', html);
console.log('Successfully cleaned app.html: Myro AI removed from school-connected Student portal.');

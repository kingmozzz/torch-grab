const fs = require('fs');
const content = fs.readFileSync('last_prompt_full.txt', 'utf8');
const sections = content.split(/\n(?=## \d+\. )/);

const secIdx = parseInt(process.argv[2] || '3', 10);
console.log(`=== PRINTING SECTION ${secIdx} ===\n`);
console.log(sections[secIdx]);

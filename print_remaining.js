const fs = require('fs');
const content = fs.readFileSync('last_prompt_full.txt', 'utf8');
const sections = content.split(/\n(?=## \d+\. )/);

for (let i = 11; i < sections.length; i++) {
  console.log(`\n================== SECTION ${i} ==================`);
  console.log(sections[i]);
}

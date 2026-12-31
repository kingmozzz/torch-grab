const fs = require('fs');

const terms = ['GCSE', 'Edexcel', 'AQA', 'OCR', 'Key Stage', 'KS3', 'KS4', 'Year 11', 'Year 10', 'Year 9', 'Year 7', 'Year 8', 'Year 12', 'Form 11B'];

function inspect(filename) {
  const content = fs.readFileSync(filename, 'utf8');
  const lines = content.split('\n');
  const matches = [];
  lines.forEach((line, idx) => {
    for (const term of terms) {
      const re = new RegExp('\\b' + term + '\\b', 'i');
      if (re.test(line)) {
        matches.push({ lineNum: idx + 1, term, text: line.trim() });
        break;
      }
    }
  });
  console.log(`File: ${filename} - Found ${matches.length} matches`);
  matches.forEach(m => {
    console.log(`  L${m.lineNum} [${m.term}]: ${m.text.substring(0, 90)}`);
  });
}

inspect('index.html');
inspect('app.html');

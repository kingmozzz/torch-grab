const fs = require('fs');

const content = fs.readFileSync('independent.html', 'utf8');

// Find all view-* sections
const regex = /id=["'](view-[a-zA-Z0-9_-]+)["']/g;
let m;
const views = [];
while ((m = regex.exec(content)) !== null) {
  views.push(m[1]);
}
console.log('Views found in independent.html:', views);

// Find switchView function
const switchViewIdx = content.indexOf('function switchView');
if (switchViewIdx !== -1) {
  console.log('\n--- switchView snippet ---');
  console.log(content.slice(switchViewIdx, switchViewIdx + 800));
}

// Find Achievements view
const achIdx = content.indexOf('view-achievements');
if (achIdx !== -1) {
  console.log('\n--- view-achievements snippet ---');
  console.log(content.slice(achIdx, achIdx + 800));
}

// Find Progress view
const progIdx = content.indexOf('view-progress');
if (progIdx !== -1) {
  console.log('\n--- view-progress snippet ---');
  console.log(content.slice(progIdx, progIdx + 800));
}

// Find Planner view
const planIdx = content.indexOf('view-planner');
if (planIdx !== -1) {
  console.log('\n--- view-planner snippet ---');
  console.log(content.slice(planIdx, planIdx + 800));
}

// Find Revision view
const revIdx = content.indexOf('view-revision');
if (revIdx !== -1) {
  console.log('\n--- view-revision snippet ---');
  console.log(content.slice(revIdx, revIdx + 800));
}

const fs = require('fs');
const content = fs.readFileSync('independent.html', 'utf8');

function inspectView(viewId) {
  const start = content.indexOf(`id="${viewId}"`);
  if (start === -1) {
    console.log(`View ${viewId} not found`);
    return;
  }
  const nextView = content.indexOf('id="view-', start + 10);
  const chunk = nextView !== -1 ? content.slice(start, nextView) : content.slice(start, start + 3000);
  console.log(`=== VIEW: ${viewId} (Length: ${chunk.length}) ===`);
  console.log(chunk.slice(0, 1500));
}

inspectView('view-revision');
inspectView('view-practice');
inspectView('view-mylearning');
inspectView('view-parent');

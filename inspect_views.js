const fs = require('fs');

function inspectFile(file) {
  const html = fs.readFileSync(file, 'utf8');
  const matches = html.match(/id=["'](view-[^"']+)["']/g) || [];
  console.log(`=== ${file} Views ===`);
  matches.forEach(m => console.log('  ', m));

  const navMatches = html.match(/data-view=["']([^"']+)["']/g) || [];
  console.log(`=== ${file} Navigation items (data-view) ===`);
  navMatches.forEach(m => console.log('  ', m));
}

inspectFile('app.html');
inspectFile('teacher.html');
inspectFile('independent.html');
inspectFile('parent.html');
inspectFile('admin.html');

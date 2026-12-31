const fs = require('fs');

function searchMatches(filename, regex) {
  const content = fs.readFileSync(filename, 'utf8');
  const lines = content.split('\n');
  const matches = [];
  lines.forEach((l, idx) => {
    if (regex.test(l)) {
      matches.push(`${idx + 1}: ${l.trim().substring(0, 100)}`);
    }
  });
  return matches;
}

console.log('=== server.js matches for /api/admin or schools ===');
console.log(searchMatches('server.js', /api\/admin|tdb\.schools|db\.schools|school_admin/i).slice(0, 20));

console.log('=== teacher_data.js matches for school ===');
console.log(searchMatches('teacher_data.js', /getSchoolAdminData|createClass|schoolId|schools\[/i).slice(0, 20));

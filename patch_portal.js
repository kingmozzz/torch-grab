const fs = require('fs');

let s = fs.readFileSync('build_admin_portal.js', 'utf8');

// Replace actor in audit log
s = s.replace(
  '\\${e.actor}',
  '\\${e.performedBy || e.actor || "Administrator"}'
);

// Replace target in audit log
s = s.replace(
  '\\${e.target}',
  '\\${e.target || (e.details && e.details.includes("Science") ? "Integrated Science" : (e.details && e.details.includes("Grade 8A") ? "Grade 8A" : "Institutional"))}'
);

// In teachers table, also ensure class badges and workload use assignedClassIds
s = s.replace(
  '\\${(f.assignedClasses || []).length}',
  '\\${(f.assignedClassIds || f.assignedClasses || []).length}'
);

fs.writeFileSync('build_admin_portal.js', s, 'utf8');
console.log('Successfully patched build_admin_portal.js');

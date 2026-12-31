const fs = require('fs');
const FILE = 'teacher_data.js';
let content = fs.readFileSync(FILE, 'utf8');

content = content.replace(/t\.assignedClasses\.map/g, '(t.assignedClasses || []).map');
fs.writeFileSync(FILE, content, 'utf8');
console.log('✓ Patched assignedClasses mapping in teacher_data.js');

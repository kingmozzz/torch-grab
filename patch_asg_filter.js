const fs = require('fs');
const FILE = 'teacher_data.js';
let content = fs.readFileSync(FILE, 'utf8');

const target = `const assignments = Object.values(db.assignments)
    .filter(a => a.classId === classId && a.status === 'published')`;

const replacement = `const assignments = Object.values(db.assignments)
    .filter(a => (a.classId === classId || (a.grade === student.grade && (a.className || '').includes('8A')) || (student.enrolledClasses && student.enrolledClasses.includes(a.classId))) && a.status === 'published')`;

content = content.replace(target, replacement);
fs.writeFileSync(FILE, content, 'utf8');
console.log('✓ Updated class assignment filter for student portal');

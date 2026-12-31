const fs = require('fs');
const td = require('./teacher_data');
const tdb = JSON.parse(fs.readFileSync('data/teacher_db.json', 'utf8'));

console.log('School:', tdb.school.name);
console.log('Classes:', Object.keys(tdb.classes || {}));
console.log('Students count:', (tdb.students || []).length);
console.log('Invitation codes:', tdb.invitationCodes || 'none');

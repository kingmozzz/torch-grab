const td = require('./teacher_data');

console.log('Testing verifyInvitationCode with GWA-8A-2026:');
const resValid = td.verifyInvitationCode('GWA-8A-2026');
console.log(resValid);

console.log('\nTesting verifyInvitationCode with invalid code:');
const resInvalid = td.verifyInvitationCode('WRONG-CODE');
console.log(resInvalid);

console.log('\nTeacher invitations for teacher-grace:');
const teacherInvites = td.getInvitationCodesForTeacher('teacher-grace');
console.log(teacherInvites.invitations.map(i => `${i.code} -> ${i.className} (${i.usesCount}/${i.maxUses})`));

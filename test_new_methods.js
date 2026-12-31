const td = require('./teacher_data');

console.log('Testing unified student app methods...');
const res1 = td.getStudentAssignmentsForApp('student-mohamed');
console.log('getStudentAssignmentsForApp success:', res1.success, 'Count:', res1.assignments?.length, 'Student:', res1.student?.name);

console.log('\nTesting school admin methods...');
const res2 = td.getAdminOverview('school-greenwood');
console.log('getAdminOverview success:', res2.success, 'Total registered:', res2.kpis?.registeredStudentsCount);

const res3 = td.getFacultyList('school-greenwood');
console.log('getFacultyList success:', res3.success, 'Faculty count:', res3.faculty?.length);

const res4 = td.getAuditLog('school-greenwood');
console.log('getAuditLog success:', res4.success, 'Entries:', res4.auditLog?.length);

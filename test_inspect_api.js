const fs = require('fs');

async function testEndpoints() {
  // Test CSV
  const res = await fetch('http://localhost:3030/api/teacher/reports/export-csv?classId=cls-8a-sci');
  console.log('CSV Status:', res.status);
  console.log('CSV Content-Type:', res.headers.get('content-type'));
  const text = await res.text();
  console.log('CSV First 300 chars:\n', text.slice(0, 300));

  // Test Assignment details
  const resAsg = await fetch('http://localhost:3030/api/teacher/assignments/asg-8a-sci-001');
  const asgData = await resAsg.json();
  console.log('Assignment Submissions count:', asgData.submissions ? asgData.submissions.length : 'none');

  // Test Class details
  const resCls = await fetch('http://localhost:3030/api/teacher/classes/cls-8a-sci');
  const clsData = await resCls.json();
  console.log('Class Roster count:', clsData.students ? clsData.students.length : 'none');

  // Test Students list
  const resStu = await fetch('http://localhost:3030/api/teacher/students');
  const stuData = await resStu.json();
  console.log('Students count from API:', stuData.students ? stuData.students.length : 'none');
}

testEndpoints();

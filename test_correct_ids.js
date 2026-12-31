async function testCorrectIds() {
  const r1 = await fetch('http://localhost:3030/api/teacher/classes/class-8a');
  const d1 = await r1.json();
  console.log('Class-8a success:', d1.success, 'Students count:', d1.students?.length);

  const r2 = await fetch('http://localhost:3030/api/teacher/assignments/asg-ke-sci-01');
  const d2 = await r2.json();
  console.log('Asg-ke-sci-01 success:', d2.success, 'Submissions count:', d2.submissions?.length);

  const r3 = await fetch('http://localhost:3030/api/teacher/reports/export-csv?classId=class-8a');
  const d3 = await r3.text();
  console.log('CSV class-8a lines:', d3.split('\n').length);
}

testCorrectIds();

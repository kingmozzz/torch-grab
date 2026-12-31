const fs = require('fs');
['kenya_classroom_lab.png', 'kenya_student_study.png', 'student_smiling_outdoor.png', 'ref_educake.png'].forEach(f => {
  const p = 'assets/' + f;
  if (fs.existsSync(p)) {
    const stat = fs.statSync(p);
    console.log(f, stat.size, 'bytes');
  } else {
    console.log(f, 'not found');
  }
});

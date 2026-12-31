// verify_assets.js
const urls = [
  '/assets/images/hero_science_student_kenya.jpg',
  '/assets/images/classroom_science_experiment.png',
  '/assets/images/classroom_computer_lab.png',
  '/assets/images/students_kenya_community.png',
  '/assets/images/showcase_learning_areas.png',
  '/assets/images/education/kenya-science-classroom.png',
  '/assets/images/education/kenya-computer-classroom.png',
  '/assets/images/education/kenya-hero-student.jpg',
  '/assets/images/education/kenya-community-education.jpg'
];

async function main() {
  console.log('Testing image asset HTTP endpoints against http://localhost:3030...\n');
  let allPass = true;
  for (const u of urls) {
    try {
      const res = await fetch('http://localhost:3030' + u);
      const ok = res.status === 200 && res.headers.get('content-type').startsWith('image/');
      console.log(`${ok ? '✓ PASS' : '✗ FAIL'}: [${res.status}] ${res.headers.get('content-type')} -> ${u}`);
      if (!ok) allPass = false;
    } catch (e) {
      console.error(`✗ ERROR: ${u} ->`, e.message);
      allPass = false;
    }
  }
  console.log('\nAsset Verification Result:', allPass ? 'ALL ASSETS RETURN 200 OK' : 'SOME ASSETS FAILED');
}

main();

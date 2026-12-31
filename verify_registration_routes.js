const assert = require('assert');

async function testRoutes() {
  console.log('Testing dedicated registration endpoints...');
  
  const t = await fetch('http://localhost:3030/teacher-register');
  assert.strictEqual(t.status, 200, '/teacher-register must return HTTP 200');
  const tText = await t.text();
  assert(tText.includes('Teacher Registration — Myro Education'), '/teacher-register contains title');
  assert(tText.includes('Plan C • Free Educator Account'), '/teacher-register contains plan badge');
  assert(tText.includes('SCH-GWA-XXXX'), '/teacher-register contains school code helper');
  console.log('✓ /teacher-register: 200 OK & Verified');

  const h = await fetch('http://localhost:3030/headteacher-register');
  assert.strictEqual(h.status, 200, '/headteacher-register must return HTTP 200');
  const hText = await h.text();
  assert(hText.includes('Head of School Registration — Myro Education'), '/headteacher-register contains title');
  assert(hText.includes('Plan D • Free Head of School Institutional Tier'), '/headteacher-register contains plan badge');
  assert(hText.includes('SCH-GWA-XXXX'), '/headteacher-register contains school code generator description');
  console.log('✓ /headteacher-register: 200 OK & Verified');

  const a = await fetch('http://localhost:3030/admin-register');
  assert.strictEqual(a.status, 200, '/admin-register alias must return HTTP 200');
  console.log('✓ /admin-register: 200 OK & Verified');

  console.log('All dedicated registration routes verified successfully!');
}

testRoutes().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});

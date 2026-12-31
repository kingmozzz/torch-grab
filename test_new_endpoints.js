const fs = require('fs');

async function testBackend() {
  console.log('Testing newly added backend APIs on http://localhost:3030...\n');
  let passed = 0;
  let total = 0;

  function assert(cond, msg) {
    total++;
    if (cond) {
      passed++;
      console.log(`✓ PASS: ${msg}`);
    } else {
      console.error(`✗ FAIL: ${msg}`);
    }
  }

  // 1. Pricing API
  const pRes = await fetch('http://localhost:3030/api/pricing');
  const pData = await pRes.json();
  assert(pData.success && pData.pricing.plans.student.priceMonthlyUSD === 7.50, 'Pricing API returns Plan A ($7.50)');
  assert(pData.pricing.plans.independent_learning.priceMonthlyUSD === 12.50, 'Pricing API returns Plan B ($12.50)');
  assert(pData.pricing.plans.schools.rangeMonthlyUSD === '$10 – $100', 'Pricing API returns Plan C ($10 – $100)');

  // 2. Check Username API
  const checkMohamed = await fetch('http://localhost:3030/api/auth/check-username?username=mohamed');
  const dMohamed = await checkMohamed.json();
  assert(dMohamed.available === false, 'Existing username "mohamed" is reported as taken');

  const checkNew = await fetch('http://localhost:3030/api/auth/check-username?username=zawadi_unique_' + Date.now());
  const dNew = await checkNew.json();
  assert(dNew.available === true, 'New unique username is reported as available');

  // 3. School Joining Code Verification API
  const verifyValid = await fetch('http://localhost:3030/api/invitations/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'GWA-8A-2026' })
  });
  const dVerifyValid = await verifyValid.json();
  assert(dVerifyValid.success && dVerifyValid.invitation.schoolName.includes('Greenwood'), 'GWA-8A-2026 verifies Greenwood Academy');
  assert(dVerifyValid.invitation.className === 'Grade 8A Emerald', 'GWA-8A-2026 verifies Grade 8A Emerald');

  const verifyInvalid = await fetch('http://localhost:3030/api/invitations/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'FAKE-CODE-999' })
  });
  const dVerifyInvalid = await verifyInvalid.json();
  assert(dVerifyInvalid.success === false, 'Invalid joining code is safely rejected');

  // 4. Registration with Joining Code (School Connection)
  const testStudentUser = 'student_test_' + Math.floor(Math.random() * 100000);
  const regSchoolRes = await fetch('http://localhost:3030/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Amina',
      lastName: 'Wanjiku',
      username: testStudentUser,
      email: `${testStudentUser}@example.com`,
      password: 'SecurePassword2026!',
      grade: 'Grade 8',
      country: 'Kenya',
      learningOption: 'school',
      joiningCode: 'GWA-8A-2026',
      termsAccepted: true
    })
  });
  const dRegSchool = await regSchoolRes.json();
  assert(dRegSchool.success && dRegSchool.user.school.includes('Greenwood'), 'Student registered with code is immediately linked to Greenwood Academy');
  assert(dRegSchool.user.classId === 'class-8a', 'Student is enrolled into Grade 8A Emerald');
  assert(dRegSchool.profile.totalXp === 0, 'New genuine student starts with accurate 0 XP state');

  // 5. Registration as Independent Learner ($12.50 with Parent)
  const testIndepUser = 'indep_test_' + Math.floor(Math.random() * 100000);
  const regIndepRes = await fetch('http://localhost:3030/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Kiprono',
      lastName: 'Rotich',
      username: testIndepUser,
      email: `${testIndepUser}@example.com`,
      password: 'SecurePassword2026!',
      grade: 'Grade 8',
      country: 'Kenya',
      learningOption: 'independent',
      plan: 'independent_learning',
      parentName: 'Mary Rotich',
      parentEmail: `mary.${testIndepUser}@example.com`,
      termsAccepted: true
    })
  });
  const dRegIndep = await regIndepRes.json();
  assert(dRegIndep.success && dRegIndep.user.accountType === 'independent', 'Independent student created with accountType=independent');
  assert(dRegIndep.user.trial.priceMonthlyUSD === '$12.50 / month', 'Independent student trial reflects $12.50 / month plan');
  assert(dRegIndep.linkedParent && dRegIndep.linkedParent.username.startsWith('parent_'), 'Linked parent account provisioned with separate credentials');

  // 6. Parent Login and Dashboard
  const parentLogin = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: dRegIndep.linkedParent.username,
      password: 'Parent2026!'
    })
  });
  const dParentLogin = await parentLogin.json();
  assert(dParentLogin.success && dParentLogin.user.role === 'parent', 'Parent successfully logs in with separate credentials');

  const parentDashRes = await fetch('http://localhost:3030/api/parent/dashboard', {
    headers: { 'Cookie': `myro_session=${dParentLogin.token}` }
  });
  const dParentDash = await parentDashRes.json();
  assert(dParentDash.success && dParentDash.linkedStudent.username === testIndepUser, 'Parent dashboard securely monitors linked student');

  // 7. Teacher Joining Codes API
  const teacherLogin = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'Teacher123', password: 'TungTung123' })
  });
  const dTLogin = await teacherLogin.json();

  const tInvites = await fetch('http://localhost:3030/api/teacher/invitations', {
    headers: { 'Cookie': `myro_session=${dTLogin.token}` }
  });
  const dTInvites = await tInvites.json();
  assert(dTInvites.success && dTInvites.invitations.length >= 2, 'Teacher retrieves authorized class joining codes');

  // 8. Admin Joining Codes API
  const adminLogin = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin123', password: '8508017743' })
  });
  const dALogin = await adminLogin.json();

  const aInvites = await fetch('http://localhost:3030/api/admin/invitations', {
    headers: { 'Cookie': `myro_session=${dALogin.token}` }
  });
  const dAInvites = await aInvites.json();
  assert(dAInvites.success && dAInvites.invitations.length >= 3, 'Administrator oversees all school joining codes');

  console.log(`\n================================================================`);
  console.log(`TEST SUMMARY: ${passed} / ${total} assertions passed (${Math.round((passed / total) * 100)}%)`);
  console.log(`================================================================`);
}

testBackend().catch(console.error);

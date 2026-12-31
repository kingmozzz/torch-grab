async function debug() {
  const testIndepUser = 'indep_debug_' + Math.floor(Math.random() * 100000);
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
  console.log('dRegIndep.user:', dRegIndep.user);

  const parentLogin = await fetch('http://localhost:3030/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: dRegIndep.linkedParent.username,
      password: 'Parent2026!'
    })
  });
  const dParentLogin = await parentLogin.json();
  console.log('dParentLogin:', dParentLogin);

  const parentDashRes = await fetch('http://localhost:3030/api/parent/dashboard', {
    headers: { 'Cookie': `myro_session=${dParentLogin.token}` }
  });
  const dParentDash = await parentDashRes.json();
  console.log('dParentDash:', dParentDash);
}
debug();

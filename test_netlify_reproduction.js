const api = require('./netlify/functions/api.js');

function invokeNetlify(httpMethod, path, body = null, headers = {}) {
  const reqHeaders = { ...headers };
  if (body) reqHeaders['content-type'] = 'application/json';
  const event = {
    httpMethod,
    path,
    headers: reqHeaders,
    body: body ? JSON.stringify(body) : null
  };
  return api.handler(event, {});
}

function parseCookies(res) {
  const setCookie = res.multiValueHeaders?.['Set-Cookie'] || (res.headers?.['Set-Cookie'] ? [res.headers['Set-Cookie']] : []);
  const cookies = {};
  setCookie.forEach(c => {
    const parts = c.split(';')[0].split('=');
    cookies[parts[0].trim()] = parts.slice(1).join('=').trim();
  });
  return cookies;
}

async function run() {
  console.log('=== NETLIFY SIMULATION: TEACHER & STUDENT JOURNEY ===');
  const unique = Date.now();
  const teacherEmail = `net_teacher_${unique}@myro.test`;
  const teacherUsername = `net_teacher_${unique}`;

  // 1. Teacher Register
  const regTeacherRes = await invokeNetlify('POST', '/api/auth/register', {
    role: 'teacher',
    plan: 'teacher_free',
    firstName: 'Jane',
    lastName: 'Muthoni',
    displayName: 'Jane Muthoni',
    email: teacherEmail,
    username: teacherUsername,
    password: 'Password123!',
    schoolName: 'Nairobi Apex Academy',
    subject: 'Mathematics',
    grade: 'Grade 8',
    termsAccepted: true
  });
  const teacherBody = JSON.parse(regTeacherRes.body);
  const teacherCookies = parseCookies(regTeacherRes);
  const teacherToken = teacherBody.token || teacherCookies.myro_teacher_session || teacherCookies.myro_session;
  console.log('1. Netlify Register Teacher:', regTeacherRes.statusCode, 'Token present:', !!teacherToken);

  // 2. Teacher Create Class
  const createClassRes = await invokeNetlify('POST', '/api/teacher/classes', {
    grade: 'Grade 8',
    stream: 'Diamond',
    subject: 'Mathematics',
    capacity: 40
  }, {
    'authorization': `Bearer ${teacherToken}`,
    'cookie': `myro_teacher_session=${teacherToken}; myro_session=${teacherToken}`
  });
  const classBody = JSON.parse(createClassRes.body);
  console.log('2. Netlify Create Class:', createClassRes.statusCode, classBody.class?.id, 'Code:', classBody.class?.invitationCode);
  const classId = classBody.class?.id;
  const initialCode = classBody.class?.invitationCode;

  // 3. Teacher Invitations
  const getCodesRes = await invokeNetlify('GET', '/api/teacher/invitations', null, {
    'authorization': `Bearer ${teacherToken}`,
    'cookie': `myro_teacher_session=${teacherToken}; myro_session=${teacherToken}`
  });
  const codesBody = JSON.parse(getCodesRes.body);
  console.log('3. Netlify Teacher Invitations count:', codesBody.invitations?.length);
  (codesBody.invitations || []).forEach(inv => {
    console.log(` -> Code: ${inv.code} | ID: ${inv.id} | ClassId: ${inv.classId}`);
  });

  // 4. Student Register
  const studentEmail = `net_student_${unique}@myro.test`;
  const studentUsername = `net_student_${unique}`;
  const regStudentRes = await invokeNetlify('POST', '/api/auth/register', {
    displayName: 'Kevin Omondi',
    email: studentEmail,
    username: studentUsername,
    password: 'Password123!',
    grade: 'Grade 8',
    role: 'student'
  });
  const studentBody = JSON.parse(regStudentRes.body);
  const studentCookies = parseCookies(regStudentRes);
  const studentToken = studentBody.token || studentCookies.myro_student_session || studentCookies.myro_session;
  console.log('4. Netlify Register Student:', regStudentRes.statusCode, 'Token present:', !!studentToken);

  // 5. Student Join Class
  const joinRes = await invokeNetlify('POST', '/api/invitations/redeem', {
    code: initialCode
  }, {
    'authorization': `Bearer ${studentToken}`,
    'cookie': `myro_student_session=${studentToken}; myro_session=${studentToken}`
  });
  const joinBody = JSON.parse(joinRes.body);
  const updatedStudentCookies = parseCookies(joinRes);
  const updatedStudentToken = joinBody.token || updatedStudentCookies.myro_student_session || studentToken;
  console.log('5. Netlify Student Join:', joinRes.statusCode, joinBody.success, joinBody.message);

  // 6. Teacher Checks Classes (Assignment Builder)
  const teacherClassesRes = await invokeNetlify('GET', '/api/teacher/classes', null, {
    'authorization': `Bearer ${teacherToken}`,
    'cookie': `myro_teacher_session=${teacherToken}; myro_session=${teacherToken}`
  });
  const tClassesBody = JSON.parse(teacherClassesRes.body);
  console.log('6. Netlify Teacher Classes:', teacherClassesRes.statusCode);
  (tClassesBody.classes || []).forEach(c => {
    console.log(` -> Class: ${c.id} | Name: ${c.name} | studentCount: ${c.studentCount} | studentIds: [${(c.studentIds || []).join(', ')}]`);
  });

  // 7. Teacher Invitations Re-check
  const getCodesRes2 = await invokeNetlify('GET', '/api/teacher/invitations', null, {
    'authorization': `Bearer ${teacherToken}`,
    'cookie': `myro_teacher_session=${teacherToken}; myro_session=${teacherToken}`
  });
  const codesBody2 = JSON.parse(getCodesRes2.body);
  console.log('7. Netlify Teacher Invitations count after join:', codesBody2.invitations?.length);
  (codesBody2.invitations || []).forEach(inv => {
    console.log(` -> Code: ${inv.code} | ID: ${inv.id} | ClassId: ${inv.classId}`);
  });
}

run().catch(console.error);

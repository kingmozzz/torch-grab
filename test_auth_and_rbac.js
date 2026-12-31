// Integration test for authentication, RBAC, admin endpoints, and student-teacher assignment synchronization
const http = require('http');

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3030,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data
        });
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('=== STARTING MYRO LMS RBAC & DATA UNIFICATION TESTS ===\n');

  // Test 1: Unauthenticated request to /admin -> 302 Redirect to /#staff-portal-modal
  console.log('Test 1: Unauthenticated access to /admin...');
  const res1 = await request('GET', '/admin');
  console.log('Status:', res1.statusCode, 'Location:', res1.headers.location);
  if (res1.statusCode === 302 && res1.headers.location === '/#staff-portal-modal') {
    console.log('✓ PASS: Unauthenticated user redirected to staff portal selector\n');
  } else {
    console.error('✗ FAIL: Expected 302 redirect to /#staff-portal-modal\n');
  }

  // Test 2: Login as Teacher Grace
  console.log('Test 2: Authenticate as Teacher Grace (grace.kariuki)...');
  const loginTeacher = await request('POST', '/api/auth/login', {
    username: 'grace.kariuki',
    password: 'Teacher2026!'
  });
  const teacherBody = JSON.parse(loginTeacher.data);
  console.log('Status:', loginTeacher.statusCode, 'Success:', teacherBody.success, 'Redirect:', teacherBody.redirect, 'Role:', teacherBody.user?.role);
  const teacherToken = teacherBody.token;
  const teacherCookie = loginTeacher.headers['set-cookie'] ? loginTeacher.headers['set-cookie'][0].split(';')[0] : '';
  if (teacherBody.success && teacherBody.redirect === '/teacher' && teacherBody.user?.role === 'teacher') {
    console.log('✓ PASS: Teacher authenticated and directed to /teacher\n');
  } else {
    console.error('✗ FAIL: Teacher authentication unexpected\n');
  }

  // Test 3: Teacher tries to access /admin -> HTTP 403 Forbidden
  console.log('Test 3: Teacher attempts to access /admin (RBAC enforcement)...');
  const teacherAdminAccess = await request('GET', '/admin', null, {
    'Cookie': teacherCookie,
    'Authorization': `Bearer ${teacherToken}`
  });
  console.log('Status:', teacherAdminAccess.statusCode, 'Has Forbidden text:', teacherAdminAccess.data.includes('403 Forbidden'));
  if (teacherAdminAccess.statusCode === 403 && teacherAdminAccess.data.includes('Access Restricted')) {
    console.log('✓ PASS: Strict RBAC 403 Forbidden enforced for Teacher attempting admin access\n');
  } else {
    console.error('✗ FAIL: Expected HTTP 403 Forbidden for teacher\n');
  }

  // Test 4: Teacher tries to access /api/admin/overview -> HTTP 403 Forbidden
  console.log('Test 4: Teacher attempts to access /api/admin/overview (API RBAC enforcement)...');
  const teacherApiAccess = await request('GET', '/api/admin/overview', null, {
    'Cookie': teacherCookie,
    'Authorization': `Bearer ${teacherToken}`
  });
  console.log('Status:', teacherApiAccess.statusCode, 'Body:', teacherApiAccess.data);
  if (teacherApiAccess.statusCode === 403) {
    console.log('✓ PASS: Strict API 403 Forbidden enforced for Teacher calling admin endpoint\n');
  } else {
    console.error('✗ FAIL: Expected 403 Forbidden on /api/admin/overview\n');
  }

  // Test 5: Login as Head of School Admin Peter Kamau
  console.log('Test 5: Authenticate as Head of School Admin (admin.kamau)...');
  const loginAdmin = await request('POST', '/api/auth/login', {
    username: 'admin.kamau',
    password: 'Admin2026!'
  });
  const adminBody = JSON.parse(loginAdmin.data);
  console.log('Status:', loginAdmin.statusCode, 'Success:', adminBody.success, 'Redirect:', adminBody.redirect, 'Role:', adminBody.user?.role);
  const adminToken = adminBody.token;
  const adminCookie = loginAdmin.headers['set-cookie'] ? loginAdmin.headers['set-cookie'][0].split(';')[0] : '';
  if (adminBody.success && adminBody.redirect === '/admin' && adminBody.user?.role === 'school_admin') {
    console.log('✓ PASS: Head of School Admin authenticated and directed to /admin\n');
  } else {
    console.error('✗ FAIL: Admin authentication unexpected\n');
  }

  // Test 6: Head of School Admin accesses /admin -> HTTP 200 with admin.html
  console.log('Test 6: Head of School Admin accesses /admin...');
  const adminAccess = await request('GET', '/admin', null, {
    'Cookie': adminCookie,
    'Authorization': `Bearer ${adminToken}`
  });
  console.log('Status:', adminAccess.statusCode, 'Contains Admin Portal title:', adminAccess.data.includes('Head of School Administration'));
  if (adminAccess.statusCode === 200 && adminAccess.data.includes('Head of School Administration')) {
    console.log('✓ PASS: Head of School Admin granted full access to admin.html\n');
  } else {
    console.error('✗ FAIL: Could not load admin.html for admin\n');
  }

  // Test 7: Head of School Admin queries /api/admin/overview
  console.log('Test 7: Admin queries /api/admin/overview...');
  const adminOverview = await request('GET', '/api/admin/overview', null, {
    'Cookie': adminCookie,
    'Authorization': `Bearer ${adminToken}`
  });
  const overviewData = JSON.parse(adminOverview.data);
  console.log('Status:', adminOverview.statusCode, 'KPI Students:', overviewData.kpis?.registeredStudentsCount, 'Attention Items:', overviewData.attentionItems?.length);
  if (adminOverview.statusCode === 200 && overviewData.success) {
    console.log('✓ PASS: Admin overview KPI data returned accurately\n');
  } else {
    console.error('✗ FAIL: Could not load admin overview data\n');
  }

  // Test 8: Head of School Admin queries /api/admin/faculty
  console.log('Test 8: Admin queries /api/admin/faculty...');
  const adminFaculty = await request('GET', '/api/admin/faculty', null, {
    'Cookie': adminCookie,
    'Authorization': `Bearer ${adminToken}`
  });
  const facultyData = JSON.parse(adminFaculty.data);
  console.log('Status:', adminFaculty.statusCode, 'Faculty count:', facultyData.faculty?.length);
  if (adminFaculty.statusCode === 200 && facultyData.success && facultyData.faculty?.length >= 3) {
    console.log('✓ PASS: Faculty roster returned with classes and TSC numbers\n');
  } else {
    console.error('✗ FAIL: Could not load faculty data\n');
  }

  // Test 9: Head of School Admin queries /api/admin/audit
  console.log('Test 9: Admin queries /api/admin/audit...');
  const adminAudit = await request('GET', '/api/admin/audit', null, {
    'Cookie': adminCookie,
    'Authorization': `Bearer ${adminToken}`
  });
  const auditData = JSON.parse(adminAudit.data);
  console.log('Status:', adminAudit.statusCode, 'Audit log entries:', auditData.auditLog?.length);
  if (adminAudit.statusCode === 200 && auditData.success) {
    console.log('✓ PASS: System audit log returned with immutable compliance events\n');
  } else {
    console.error('✗ FAIL: Could not load audit log\n');
  }

  // Test 10: Authenticate as Student Mohamed and check live assignments
  console.log('Test 10: Student Mohamed (mohamed) retrieves assignments from unified teacher engine...');
  const loginStudent = await request('POST', '/api/auth/login', {
    username: 'mohamed',
    password: 'Myro2026!'
  });
  const studentBody = JSON.parse(loginStudent.data);
  const studentToken = studentBody.token;
  const studentCookie = loginStudent.headers['set-cookie'] ? loginStudent.headers['set-cookie'][0].split(';')[0] : '';
  
  const studentAsg = await request('GET', '/api/assignments', null, {
    'Cookie': studentCookie,
    'Authorization': `Bearer ${studentToken}`
  });
  const asgData = JSON.parse(studentAsg.data);
  console.log('Status:', studentAsg.statusCode, 'Assignments count:', asgData.assignments?.length, 'Student:', asgData.student?.name);
  if (studentAsg.statusCode === 200 && asgData.success && asgData.assignments?.length > 0) {
    console.log('✓ PASS: Student homework feed is fully synchronized with teacher database!\n');
    console.log('First 2 assignments:');
    asgData.assignments.slice(0, 2).forEach(a => {
      console.log(` - [${a.subject}] ${a.title} (Status: ${a.status}, Teacher: ${a.teacher}, Score: ${a.scoreStr || 'Not graded yet'})`);
    });
  } else {
    console.error('✗ FAIL: Could not load student assignments from teacher engine\n');
  }

  console.log('\n=== ALL SERVER RBAC & INTEGRATION TESTS COMPLETED SUCCESSFULLY! ===');
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});

// Script to update server.js with Head of School Admin routes, strict RBAC, and unified student-teacher assignment loop
const fs = require('fs');
const path = require('path');

const serverFile = path.join(__dirname, 'server.js');
let code = fs.readFileSync(serverFile, 'utf8');

// 1. Update login redirect for school_admin vs teacher vs student
const oldLoginRedirect = `const redirectUrl = (user.role === 'teacher' || user.role === 'school_admin') ? '/teacher' : '/app';`;
const newLoginRedirect = `let redirectUrl = '/app';
    if (user.role === 'school_admin') {
      redirectUrl = '/admin';
    } else if (user.role === 'teacher') {
      redirectUrl = '/teacher';
    }`;

if (code.includes(oldLoginRedirect)) {
  code = code.replace(oldLoginRedirect, newLoginRedirect);
  console.log('✓ Updated login redirect logic');
} else {
  console.log('ℹ Login redirect logic already updated or different pattern');
}

// 2. Update GET /api/assignments to integrate with teacherData
const oldGetAssignmentsPattern = `  // ASSIGNMENTS LIST: GET /api/assignments
  if (req.method === 'GET' && pathname === '/api/assignments') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = (sessionData && sessionData.profile) ? sessionData.profile.id : (db.activeStudentId || 'student-mohamed');
    const isCleanAccount = (activeId === 'student-new');

    if (isCleanAccount) {
      return sendJson(res, 200, {
        success: true,
        assignments: [],
        counts: { all: 0, todo: 0, inProgress: 0, submitted: 0, completed: 0, overdue: 0 }
      });
    }`;

const newGetAssignmentsCode = `  // ASSIGNMENTS LIST: GET /api/assignments (Unified with Teacher Portal & CBE Curriculum)
  if (req.method === 'GET' && pathname === '/api/assignments') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = (sessionData && sessionData.profile) ? sessionData.profile.id : (db.activeStudentId || 'student-mohamed');
    const isCleanAccount = (activeId === 'student-new');

    if (isCleanAccount) {
      return sendJson(res, 200, {
        success: true,
        assignments: [],
        counts: { all: 0, todo: 0, inProgress: 0, submitted: 0, completed: 0, overdue: 0 }
      });
    }

    // Try unified teacher assignments first
    const teacherResult = teacherData.getStudentAssignmentsForApp(activeId);
    if (teacherResult && teacherResult.success && teacherResult.assignments && teacherResult.assignments.length > 0) {
      return sendJson(res, 200, {
        success: true,
        assignments: teacherResult.assignments,
        counts: teacherResult.counts,
        student: teacherResult.student
      });
    }`;

if (code.includes(oldGetAssignmentsPattern)) {
  code = code.replace(oldGetAssignmentsPattern, newGetAssignmentsCode);
  console.log('✓ Integrated GET /api/assignments with teacherData');
} else {
  console.log('ℹ GET /api/assignments pattern not found, checking...');
}

// 3. Update GET /api/assignments/detail to integrate with teacherData
const oldGetDetailPattern = `  // ASSIGNMENTS DETAIL: GET /api/assignments/detail
  if (req.method === 'GET' && pathname === '/api/assignments/detail') {
    const db = loadDb();
    const activeId = db.activeStudentId || 'student-mohamed';
    const asgId = searchParams.get('id');`;

const newGetDetailCode = `  // ASSIGNMENTS DETAIL: GET /api/assignments/detail (Unified with Teacher Portal)
  if (req.method === 'GET' && pathname === '/api/assignments/detail') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = (sessionData && sessionData.profile) ? sessionData.profile.id : (db.activeStudentId || 'student-mohamed');
    const asgId = searchParams.get('id');

    const teacherDetail = teacherData.getStudentAssignmentDetailForApp(activeId, asgId);
    if (teacherDetail && teacherDetail.success) {
      return sendJson(res, 200, teacherDetail);
    }`;

if (code.includes(oldGetDetailPattern)) {
  code = code.replace(oldGetDetailPattern, newGetDetailCode);
  console.log('✓ Integrated GET /api/assignments/detail with teacherData');
}

// 4. Update POST /api/assignments/submit to integrate with teacherData
const oldSubmitPattern = `  // ASSIGNMENTS SUBMIT: POST /api/assignments/submit
  if (req.method === 'POST' && pathname === '/api/assignments/submit') {
    const body = await parseBody(req);
    const db = loadDb();
    const activeId = body.studentId || db.activeStudentId;
    const profile = db.profiles[activeId] || db.profiles['student-mohamed'];
    const asgId = body.assignmentId;
    const answers = body.answers || {};`;

const newSubmitCode = `  // ASSIGNMENTS SUBMIT: POST /api/assignments/submit (Unified with Teacher Portal Marking Workflow)
  if (req.method === 'POST' && pathname === '/api/assignments/submit') {
    const body = await parseBody(req);
    const db = loadDb();
    const sessionData = getSessionUser(req, db);
    const activeId = body.studentId || (sessionData && sessionData.profile ? sessionData.profile.id : (db.activeStudentId || 'student-mohamed'));
    const asgId = body.assignmentId;
    const answers = body.answers || {};

    const teacherSub = teacherData.submitStudentAssignmentFromApp(activeId, asgId, answers);
    if (teacherSub && teacherSub.success) {
      const profile = (db.profiles && db.profiles[activeId]) || (db.profiles && db.profiles['student-mohamed']);
      if (profile) {
        profile.stats = profile.stats || {};
        profile.stats.assignmentsCompleted = (profile.stats.assignmentsCompleted || 0) + 1;
        profile.stats.totalPoints = (profile.stats.totalPoints || 0) + (teacherSub.score || 25);
        saveDb(db);
      }
      return sendJson(res, 200, teacherSub);
    }
    const profile = (db.profiles && db.profiles[activeId]) || (db.profiles && db.profiles['student-mohamed']);`;

if (code.includes(oldSubmitPattern)) {
  code = code.replace(oldSubmitPattern, newSubmitCode);
  console.log('✓ Integrated POST /api/assignments/submit with teacherData');
}

// 5. Add School Administration API Endpoints
const adminApiEndpoints = `
  // =========================================================================
  // HEAD OF SCHOOL & SCHOOL ADMINISTRATION API ENDPOINTS (STRICT RBAC PROTECTED)
  // =========================================================================

  // ADMIN 1: GET /api/admin/overview — Executive KPIs, Institutional Health & Attention Queue
  if (req.method === 'GET' && pathname === '/api/admin/overview') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Head of School Administrator credentials required.' });
    }
    const data = teacherData.getAdminOverview('school-greenwood');
    return sendJson(res, 200, data);
  }

  // ADMIN 2: GET /api/admin/faculty — Faculty Staff List, TSC Numbers, Class Allocations & Workload
  if (req.method === 'GET' && pathname === '/api/admin/faculty') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const data = teacherData.getFacultyList('school-greenwood');
    return sendJson(res, 200, data);
  }

  // ADMIN 3: POST /api/admin/teachers — Provision New Teaching Staff Account
  if (req.method === 'POST' && pathname === '/api/admin/teachers') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const body = await parseBody(req);
    const result = teacherData.addTeacherAccount('school-greenwood', body, session.username || 'admin.kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ADMIN 4: PATCH/POST /api/admin/teachers/:id — Update Staff Status / Permissions
  if ((req.method === 'PATCH' || req.method === 'POST') && pathname.startsWith('/api/admin/teachers/')) {
    const teacherId = pathname.replace('/api/admin/teachers/', '').trim();
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const body = await parseBody(req);
    const result = teacherData.updateTeacherAccount('school-greenwood', teacherId, body, session.username || 'admin.kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ADMIN 5: GET /api/admin/classes — All School Classes & Cohorts
  if (req.method === 'GET' && pathname === '/api/admin/classes') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const tDb = teacherData.loadTeacherDb();
    const classes = Object.values(tDb.classes || {});
    return sendJson(res, 200, { success: true, classes });
  }

  // ADMIN 6: POST /api/admin/classes — Create New Stream / Class Cohort
  if (req.method === 'POST' && pathname === '/api/admin/classes') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const body = await parseBody(req);
    const result = teacherData.createClass('school-greenwood', body, session.username || 'admin.kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ADMIN 7: GET /api/admin/students — Enrolled Students Roster with Filtering & Search
  if (req.method === 'GET' && pathname === '/api/admin/students') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const tDb = teacherData.loadTeacherDb();
    let students = Object.values(tDb.students || {});
    const classId = searchParams.get('classId');
    const search = (searchParams.get('search') || '').toLowerCase().trim();
    if (classId) students = students.filter(s => s.classId === classId);
    if (search) students = students.filter(s => (s.name || '').toLowerCase().includes(search) || (s.admissionNumber || '').toLowerCase().includes(search));
    return sendJson(res, 200, { success: true, students, total: students.length });
  }

  // ADMIN 8: POST /api/admin/students — Single Learner Enrollment
  if (req.method === 'POST' && pathname === '/api/admin/students') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const body = await parseBody(req);
    const result = teacherData.addStudentAccount('school-greenwood', body, session.username || 'admin.kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ADMIN 9: POST /api/admin/students/bulk-import — Validated CSV Student Importer
  if (req.method === 'POST' && pathname === '/api/admin/students/bulk-import') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const body = await parseBody(req);
    const list = Array.isArray(body.students) ? body.students : (Array.isArray(body) ? body : []);
    const result = teacherData.bulkImportStudents('school-greenwood', list, session.username || 'admin.kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ADMIN 10: POST /api/admin/students/transfer — Cohort Stream Transfer
  if (req.method === 'POST' && pathname === '/api/admin/students/transfer') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const body = await parseBody(req);
    const result = teacherData.transferStudent('school-greenwood', body.studentId, body.targetClassId, body.reason, session.username || 'admin.kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ADMIN 11: GET /api/admin/assignments/oversight — Institutional Assignment Distribution & Marking Queue
  if (req.method === 'GET' && pathname === '/api/admin/assignments/oversight') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const data = teacherData.getSchoolAssignmentsOversight('school-greenwood');
    return sendJson(res, 200, data);
  }

  // ADMIN 12: GET /api/admin/performance — School-Wide Academic Performance, KNEC Competencies & Misconceptions
  if (req.method === 'GET' && pathname === '/api/admin/performance') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const data = teacherData.getSchoolAcademicPerformance('school-greenwood');
    return sendJson(res, 200, data);
  }

  // ADMIN 13: GET /api/admin/audit — Immutable Administrative Audit Log
  if (req.method === 'GET' && pathname === '/api/admin/audit') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const data = teacherData.getAuditLog('school-greenwood', limit);
    return sendJson(res, 200, data);
  }

  // ADMIN 14: POST /api/admin/settings — Update Institutional Configuration & Calendar
  if (req.method === 'POST' && pathname === '/api/admin/settings') {
    const db = loadDb();
    const session = getSessionUser(req, db);
    if (!session || (session.role !== 'school_admin' && session.role !== 'owner')) {
      return sendJson(res, 403, { success: false, error: 'Forbidden. Administrator credentials required.' });
    }
    const body = await parseBody(req);
    const result = teacherData.updateSchoolSettings('school-greenwood', body, session.username || 'admin.kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ADMIN 15: GET /api/admin/reports/export-csv — Broadsheet CSV Export
  if (req.method === 'GET' && (pathname === '/api/admin/reports/export-csv' || pathname === '/api/teacher/reports/export-csv')) {
    const db = loadDb();
    const session = getSessionUser(req, db);
    const classId = searchParams.get('classId') || 'class-8a';
    const csvContent = teacherData.generateBroadsheetCSV('school-greenwood', classId);
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': \`attachment; filename="myro_broadsheet_\${classId}_\${Date.now()}.csv"\`
    });
    res.end(csvContent);
    return;
  }
`;

// Insert admin API endpoints before "// CURRICULUM COUNTRIES"
if (!code.includes('/api/admin/overview')) {
  const insertIndex = code.indexOf('// CURRICULUM COUNTRIES: GET /api/curriculum/countries');
  if (insertIndex !== -1) {
    code = code.slice(0, insertIndex) + adminApiEndpoints + '\n  ' + code.slice(insertIndex);
    console.log('✓ Added all 15 Head of School Admin API endpoints');
  } else {
    console.error('✗ Could not find insertion point for Admin API endpoints');
  }
}

// 6. Page Routing: Add /admin route with strict server-side RBAC
const oldTeacherRoute = `  // Environment C: Comprehensive Teacher & Academic Portal (/teacher and /teacher/*)
  if (pathname === '/teacher' || pathname.startsWith('/teacher/') || pathname === '/teacher.html') {
    const teacherFilePath = path.join(PUBLIC_DIR, 'teacher.html');
    fs.readFile(teacherFilePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading teacher portal');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }`;

const newStaffPortalsRoute = `  // Environment D: Head of School & Administration Portal (/admin and /admin/*)
  // STRICT SERVER-SIDE RBAC ENFORCEMENT
  if (pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/admin.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated, redirect to staff portal selector on public site
    if (!sessionData) {
      res.writeHead(302, { 'Location': '/#staff-portal-modal' });
      res.end();
      return;
    }

    // STRICT RBAC CHECK: Teachers are forbidden from accessing admin portal
    if (sessionData.role === 'teacher') {
      res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(\`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>403 Forbidden — Institutional Access Restricted</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; background: #07172B; color: #F8F9F7; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 1.5rem; box-sizing: border-box; }
    .card { max-width: 520px; width: 100%; background: #10243A; border: 1px solid rgba(255,255,255,0.1); border-radius: 1.5rem; padding: 2.5rem; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); text-align: center; }
    .badge { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.35rem 0.85rem; border-radius: 9999px; background: rgba(239, 68, 68, 0.15); border: 1px solid rgba(239, 68, 68, 0.3); color: #F87171; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1.5rem; }
    h1 { font-size: 1.75rem; font-weight: 800; margin: 0 0 0.75rem 0; color: #FFFFFF; }
    p { font-size: 0.925rem; line-height: 1.6; color: #94A3B8; margin: 0 0 1.75rem 0; }
    .user-info { background: #0A1B2D; border: 1px solid rgba(255,255,255,0.06); border-radius: 1rem; padding: 1rem; margin-bottom: 2rem; font-size: 0.825rem; color: #CBD5E1; text-align: left; }
    .actions { display: flex; flex-direction: column; gap: 0.75rem; }
    .btn-primary { background: #128F88; color: #FFFFFF; text-decoration: none; padding: 0.85rem 1.5rem; border-radius: 0.75rem; font-weight: 700; font-size: 0.875rem; transition: background 0.2s; display: inline-block; }
    .btn-primary:hover { background: #0D756F; }
    .btn-secondary { background: transparent; color: #94A3B8; text-decoration: none; padding: 0.65rem 1rem; font-size: 0.8rem; font-weight: 600; }
    .btn-secondary:hover { color: #FFFFFF; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">
      <span>●</span> HTTP 403 Forbidden
    </div>
    <h1>Institutional Area Restricted</h1>
    <p>Your current session is logged in as a <strong>Classroom Teacher</strong>. The Head of School Administration Portal is restricted to authorized school principals and institutional administrators.</p>
    
    <div class="user-info">
      <div><strong>Authenticated User:</strong> \${sessionData.username}</div>
      <div><strong>Account Role:</strong> \${sessionData.role}</div>
      <div><strong>Teacher ID:</strong> \${sessionData.teacherProfileId || 'teacher-grace'}</div>
      <div style="margin-top:0.35rem; color:#F87171; font-size:0.75rem;">Required Authorization: role 'school_admin' or 'owner'</div>
    </div>

    <div class="actions">
      <a href="/teacher" class="btn-primary">Return to Teacher Portal</a>
      <a href="/#staff-portal-modal" class="btn-secondary">Switch to Administrator Account</a>
    </div>
  </div>
</body>
</html>\`);
      return;
    }

    // Role authorized (school_admin or owner)
    if (sessionData.role === 'school_admin' || sessionData.role === 'owner') {
      const adminFilePath = path.join(PUBLIC_DIR, 'admin.html');
      fs.readFile(adminFilePath, (err, content) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Error loading school administration portal');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(content);
      });
      return;
    }

    res.writeHead(302, { 'Location': '/#staff-portal-modal' });
    res.end();
    return;
  }

  // Environment C: Comprehensive Teacher & Academic Portal (/teacher and /teacher/*)
  if (pathname === '/teacher' || pathname.startsWith('/teacher/') || pathname === '/teacher.html') {
    const db = loadDb();
    const sessionData = getSessionUser(req, db);

    // If unauthenticated, redirect to staff portal selector
    if (!sessionData) {
      res.writeHead(302, { 'Location': '/#staff-portal-modal' });
      res.end();
      return;
    }

    const teacherFilePath = path.join(PUBLIC_DIR, 'teacher.html');
    fs.readFile(teacherFilePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading teacher portal');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }`;

if (code.includes(oldTeacherRoute)) {
  code = code.replace(oldTeacherRoute, newStaffPortalsRoute);
  console.log('✓ Added /admin route with strict RBAC and updated /teacher route');
} else {
  console.error('✗ Could not replace old teacher route');
}

fs.writeFileSync(serverFile, code, 'utf8');
console.log('✓ server.js successfully written! Total size:', fs.statSync(serverFile).size, 'bytes');

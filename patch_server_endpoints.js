const fs = require('fs');

let serverJs = fs.readFileSync('server.js', 'utf8');

const newEndpoints = `
  // PRICING: GET /api/pricing — Single Source of Truth
  if (req.method === 'GET' && pathname === '/api/pricing') {
    const pricingConfig = require('./pricing_config');
    return sendJson(res, 200, { success: true, pricing: pricingConfig });
  }

  // AUTH: GET /api/auth/check-username — Real-Time Availability Check
  if (req.method === 'GET' && pathname === '/api/auth/check-username') {
    const username = String(searchParams.get('username') || '').trim().toLowerCase();
    if (!username || username.length < 3) {
      return sendJson(res, 200, { available: false, message: 'Username must be at least 3 characters.' });
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      return sendJson(res, 200, { available: false, message: 'Username can only contain letters, numbers, underscores, periods, and dashes.' });
    }
    const db = loadDb();
    const exists = Object.values(db.users || {}).some(u => u.username && u.username.toLowerCase() === username);
    if (exists) {
      return sendJson(res, 200, { available: false, message: 'Username is already taken. Please choose another.' });
    }
    return sendJson(res, 200, { available: true, message: 'Username is available!' });
  }

  // INVITATIONS: POST /api/invitations/verify — Verify School Joining Code
  if (req.method === 'POST' && pathname === '/api/invitations/verify') {
    const body = await parseBody(req);
    const code = String(body.code || '').trim();
    if (!code) {
      return sendJson(res, 400, { success: false, error: 'Please enter a school joining code.' });
    }
    const result = teacherData.verifyInvitationCode(code);
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // INVITATIONS: POST /api/invitations/redeem — Connect Student to School & Class
  if (req.method === 'POST' && pathname === '/api/invitations/redeem') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return sendJson(res, 401, { success: false, error: 'Authentication required. Please sign in to join your school.' });
    }
    const body = await parseBody(req);
    const code = String(body.code || '').trim();
    if (!code) {
      return sendJson(res, 400, { success: false, error: 'Please enter a school joining code.' });
    }
    const studentProfileId = sessionUser.studentProfileId || ('student-' + sessionUser.id);
    const result = teacherData.redeemInvitationCode(code, studentProfileId, {
      profileId: studentProfileId,
      displayName: sessionUser.displayName,
      username: sessionUser.username
    });
    if (!result.success) {
      return sendJson(res, 400, result);
    }
    // Update student profile in db.json
    if (sessionUser.studentProfileId && db.profiles[sessionUser.studentProfileId]) {
      const p = db.profiles[sessionUser.studentProfileId];
      p.school = result.school.name;
      p.form = result.class.name || \`Class \${result.invitation.grade.replace(/\\D/g, '')}A\`;
      p.grade = result.invitation.grade;
      p.classId = result.invitation.classId;
      p.connectedToSchool = true;
    }
    if (db.users[sessionUser.username]) {
      db.users[sessionUser.username].accountType = 'school';
      db.users[sessionUser.username].school = result.school.name;
      db.users[sessionUser.username].classId = result.invitation.classId;
    }
    saveDb(db);
    return sendJson(res, 200, result);
  }

  // TEACHER INVITATIONS: GET /api/teacher/invitations
  if (req.method === 'GET' && pathname === '/api/teacher/invitations') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const teacherId = sessionUser?.teacherProfileId || (sessionUser?.role === 'school_admin' ? 'admin-kamau' : 'teacher-grace');
    const result = teacherData.getInvitationCodesForTeacher(teacherId);
    return sendJson(res, 200, result);
  }

  // TEACHER INVITATIONS: POST /api/teacher/invitations - Create Code
  if (req.method === 'POST' && pathname === '/api/teacher/invitations') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const teacherId = sessionUser?.teacherProfileId || (sessionUser?.role === 'school_admin' ? 'admin-kamau' : 'teacher-grace');
    const body = await parseBody(req);
    const result = teacherData.createInvitationCode(
      body.schoolId || 'school-greenwood',
      body.classId || 'class-8a',
      teacherId,
      body.maxUses || 40,
      body.expiryDays || 60
    );
    return sendJson(res, result.success ? 201 : 400, result);
  }

  // TEACHER INVITATIONS: POST /api/teacher/invitations/revoke
  if (req.method === 'POST' && (pathname === '/api/teacher/invitations/revoke' || pathname.startsWith('/api/teacher/invitations/') && pathname.endsWith('/revoke'))) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const body = await parseBody(req);
    const codeId = body.codeId || pathname.split('/')[4];
    const result = teacherData.revokeInvitationCode(codeId, sessionUser?.displayName || 'Teacher Grace');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // ADMIN INVITATIONS: GET /api/admin/invitations
  if (req.method === 'GET' && pathname === '/api/admin/invitations') {
    const result = teacherData.getAllInvitationCodesForSchool('school-greenwood');
    return sendJson(res, 200, result);
  }

  // ADMIN INVITATIONS: POST /api/admin/invitations - Create Code
  if (req.method === 'POST' && pathname === '/api/admin/invitations') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const body = await parseBody(req);
    const result = teacherData.createInvitationCode(
      body.schoolId || 'school-greenwood',
      body.classId || 'class-8a',
      body.teacherId || 'teacher-grace',
      body.maxUses || 50,
      body.expiryDays || 90
    );
    return sendJson(res, result.success ? 201 : 400, result);
  }

  // ADMIN INVITATIONS: POST /api/admin/invitations/revoke
  if (req.method === 'POST' && (pathname === '/api/admin/invitations/revoke' || pathname.startsWith('/api/admin/invitations/') && pathname.endsWith('/revoke'))) {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    const body = await parseBody(req);
    const codeId = body.codeId || pathname.split('/')[4];
    const result = teacherData.revokeInvitationCode(codeId, sessionUser?.displayName || 'Administrator Peter Kamau');
    return sendJson(res, result.success ? 200 : 400, result);
  }

  // PARENT DASHBOARD: GET /api/parent/dashboard
  if (req.method === 'GET' && pathname === '/api/parent/dashboard') {
    const db = loadDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return sendJson(res, 401, { success: false, error: 'Authentication required' });
    }
    // Linked student
    const studentUsername = sessionUser.linkedStudentUsername || 'mohamed';
    const studentUser = db.users[studentUsername] || db.users['mohamed'];
    const studentProfile = studentUser?.studentProfileId ? db.profiles[studentUser.studentProfileId] : db.profiles['student-mohamed'];

    return sendJson(res, 200, {
      success: true,
      parent: {
        id: sessionUser.userId || sessionUser.id,
        username: sessionUser.username,
        displayName: sessionUser.displayName,
        email: sessionUser.email
      },
      linkedStudent: {
        id: studentProfile?.id,
        username: studentUsername,
        displayName: studentProfile?.displayName,
        grade: studentProfile?.grade,
        school: studentProfile?.school,
        level: studentProfile?.level || 1,
        totalXp: studentProfile?.totalXp || 0,
        streakDays: studentProfile?.streakDays || 0,
        studyTimeMinutes: studentProfile?.studyTimeMinutes || 0,
        completedSessions: studentProfile?.completedSessions || 0,
        enrolledSubjects: studentProfile?.enrolledSubjects || ['maths', 'integrated-science', 'kiswahili'],
        subjectMastery: studentProfile?.subjectMastery || {},
        competencies: studentProfile?.competencies || {}
      },
      subscription: {
        plan: 'Myro Independent Learning',
        priceMonthlyUSD: '$12.50',
        billingInterval: 'month',
        covers: '1 Student + 1 Linked Parent',
        status: 'Active'
      }
    });
  }
`;

// Insert new endpoints right before AUTH 2: POST /api/auth/register
const targetPos = serverJs.indexOf('// AUTH 2: POST /api/auth/register');
if (targetPos !== -1 && !serverJs.includes('GET /api/pricing')) {
  serverJs = serverJs.slice(0, targetPos) + newEndpoints + '\n  ' + serverJs.slice(targetPos);
  fs.writeFileSync('server.js', serverJs, 'utf8');
  console.log('✓ Successfully injected pricing, username check, invitation, and parent endpoints into server.js');
} else {
  console.log('Endpoints already injected or targetPos not found');
}

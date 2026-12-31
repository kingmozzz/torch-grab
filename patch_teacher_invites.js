const fs = require('fs');

let teacherDataJs = fs.readFileSync('teacher_data.js', 'utf8');

const inviteMethods = `
// =============================================================================
// INVITATION CODES & SECURE SCHOOL-CONNECTION SYSTEM
// =============================================================================

function getInitialInvitationCodes() {
  return {
    'code-gwa-8a-2026': {
      id: 'code-gwa-8a-2026',
      code: 'GWA-8A-2026',
      schoolId: 'school-greenwood',
      schoolName: 'Greenwood Academy Nairobi',
      classId: 'class-8a',
      className: 'Grade 8A Emerald',
      grade: 'Grade 8',
      subject: 'Integrated Science & Mathematics',
      teacherId: 'teacher-grace',
      teacherName: 'Grace Kariuki',
      createdAt: '2026-10-15T08:00:00.000Z',
      expiresAt: '2026-12-31T23:59:59.000Z',
      maxUses: 45,
      usesCount: 32,
      redeemedBy: ['MYRO-ST-8001'],
      active: true
    },
    'code-gwa-8b-2026': {
      id: 'code-gwa-8b-2026',
      code: 'GWA-8B-2026',
      schoolId: 'school-greenwood',
      schoolName: 'Greenwood Academy Nairobi',
      classId: 'class-8b-kiswahili',
      className: 'Grade 8B Kiswahili',
      grade: 'Grade 8',
      subject: 'Kiswahili Sanifu',
      teacherId: 'teacher-david',
      teacherName: 'David Otieno',
      createdAt: '2026-10-15T08:00:00.000Z',
      expiresAt: '2026-12-31T23:59:59.000Z',
      maxUses: 40,
      usesCount: 28,
      redeemedBy: [],
      active: true
    },
    'code-gwa-7b-2026': {
      id: 'code-gwa-7b-2026',
      code: 'GWA-7B-2026',
      schoolId: 'school-greenwood',
      schoolName: 'Greenwood Academy Nairobi',
      classId: 'class-7b',
      className: 'Grade 7B Sapphire',
      grade: 'Grade 7',
      subject: 'Integrated Science',
      teacherId: 'teacher-grace',
      teacherName: 'Grace Kariuki',
      createdAt: '2026-10-15T08:00:00.000Z',
      expiresAt: '2026-12-31T23:59:59.000Z',
      maxUses: 35,
      usesCount: 18,
      redeemedBy: [],
      active: true
    }
  };
}

function verifyInvitationCode(code) {
  const db = loadTeacherDb();
  if (!db.invitationCodes) {
    db.invitationCodes = getInitialInvitationCodes();
    saveTeacherDb(db);
  }

  const cleanCode = String(code || '').trim().toUpperCase();
  const invite = Object.values(db.invitationCodes).find(inv => inv.code === cleanCode);

  if (!invite) {
    return { success: false, error: 'Invalid invitation code. Please check the code provided by your school.' };
  }
  if (!invite.active) {
    return { success: false, error: 'This invitation code has been revoked by the school.' };
  }
  if (new Date(invite.expiresAt).getTime() < Date.now()) {
    return { success: false, error: 'This invitation code has expired. Please ask your teacher for an updated code.' };
  }
  if (invite.maxUses && invite.usesCount >= invite.maxUses) {
    return { success: false, error: 'This invitation code has reached its maximum permitted enrolments.' };
  }

  return {
    success: true,
    invitation: {
      id: invite.id,
      code: invite.code,
      schoolId: invite.schoolId,
      schoolName: invite.schoolName,
      classId: invite.classId,
      className: invite.className,
      grade: invite.grade,
      subject: invite.subject,
      teacherName: invite.teacherName,
      expiresAt: invite.expiresAt,
      remainingUses: invite.maxUses ? (invite.maxUses - invite.usesCount) : null
    }
  };
}

function redeemInvitationCode(code, studentId, studentInfo = {}) {
  const db = loadTeacherDb();
  if (!db.invitationCodes) {
    db.invitationCodes = getInitialInvitationCodes();
    saveTeacherDb(db);
  }

  const verify = verifyInvitationCode(code);
  if (!verify.success) return verify;

  const cleanCode = String(code || '').trim().toUpperCase();
  const invite = Object.values(db.invitationCodes).find(inv => inv.code === cleanCode);
  const cls = db.classes[invite.classId];

  // Enrol into class roster
  if (cls && !cls.studentIds.includes(studentId)) {
    cls.studentIds.push(studentId);
  }

  // Increment usage count & record redemption
  invite.usesCount = (invite.usesCount || 0) + 1;
  if (!invite.redeemedBy) invite.redeemedBy = [];
  if (!invite.redeemedBy.includes(studentId)) {
    invite.redeemedBy.push(studentId);
  }

  // Create or update student in teacher_db
  if (!db.students[studentId]) {
    db.students[studentId] = {
      id: studentId,
      systemProfileId: studentInfo.profileId || ('student-' + studentId),
      firstName: studentInfo.firstName || 'Student',
      lastName: studentInfo.lastName || '',
      gender: studentInfo.gender || 'Not specified',
      classId: invite.classId,
      grade: invite.grade,
      stream: invite.className.replace('Grade ', ''),
      admissionNumber: 'GWA/' + new Date().getFullYear() + '/' + Math.floor(1000 + Math.random() * 9000),
      attendanceRate: 100,
      homeworkCompletionRate: 0,
      averageScore: 0,
      overallCompetency: 'Approaching Expectations (AE)',
      enrolledSubjects: ['Integrated Science', 'Mathematics', 'Pre-Technical Studies', 'Agriculture', 'Kiswahili', 'Social Studies'],
      parentContact: studentInfo.parentContact || 'Registered Online',
      supportStatus: 'Good Standing',
      topicStrengths: [],
      learningGaps: [],
      recentAssessments: [],
      supportNotes: 'Joined via school invitation code ' + invite.code
    };
  } else {
    db.students[studentId].classId = invite.classId;
    db.students[studentId].grade = invite.grade;
  }

  // Append immutable audit log
  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: new Date().toISOString(),
    action: 'Student Enrolled via Invitation Code',
    performedBy: studentInfo.displayName || studentInfo.username || studentId,
    details: \`Student enrolled into \${invite.className} (\${invite.schoolName}) using verified code \${invite.code}.\`
  });

  saveTeacherDb(db);
  return {
    success: true,
    message: \`Successfully connected to \${invite.schoolName} — \${invite.className}!\`,
    school: db.school,
    class: cls,
    invitation: invite
  };
}

function createInvitationCode(schoolId, classId, teacherId, maxUses = 40, expiryDays = 60) {
  const db = loadTeacherDb();
  if (!db.invitationCodes) {
    db.invitationCodes = getInitialInvitationCodes();
    saveTeacherDb(db);
  }

  const cls = db.classes[classId] || Object.values(db.classes)[0];
  const teacher = db.teachers[teacherId] || db.teachers['teacher-grace'];
  const school = db.school;

  const prefix = (school.code || 'GWA').split('-')[0];
  const streamSuffix = (cls.stream || cls.name || 'CLS').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 4);
  const randomPart = Math.floor(100 + Math.random() * 900);
  const codeStr = \`\${prefix}-\${streamSuffix}-\${randomPart}\`;

  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiryDays * 24 * 60 * 60 * 1000).toISOString();
  const newId = 'code-' + Date.now();

  const newCode = {
    id: newId,
    code: codeStr,
    schoolId: school.id,
    schoolName: school.name,
    classId: cls.id,
    className: \`\${cls.grade} \${cls.stream}\`,
    grade: cls.grade,
    subject: cls.subject,
    teacherId: teacher.id,
    teacherName: teacher.displayName,
    createdAt: now.toISOString(),
    expiresAt,
    maxUses: parseInt(maxUses) || 40,
    usesCount: 0,
    redeemedBy: [],
    active: true
  };

  db.invitationCodes[newId] = newCode;
  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: now.toISOString(),
    action: 'Invitation Code Created',
    performedBy: teacher.displayName,
    details: \`Created joining code \${codeStr} for \${cls.grade} \${cls.stream} (Max uses: \${maxUses}, expires \${expiresAt.split('T')[0]}).\`
  });

  saveTeacherDb(db);
  return { success: true, invitation: newCode };
}

function revokeInvitationCode(codeId, revokedBy = 'Administrator') {
  const db = loadTeacherDb();
  if (!db.invitationCodes) {
    db.invitationCodes = getInitialInvitationCodes();
    saveTeacherDb(db);
  }

  const invite = db.invitationCodes[codeId] || Object.values(db.invitationCodes).find(c => c.code === codeId);
  if (!invite) {
    return { success: false, error: 'Invitation code not found' };
  }

  invite.active = false;
  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: new Date().toISOString(),
    action: 'Invitation Code Revoked',
    performedBy: revokedBy,
    details: \`Revoked joining code \${invite.code} for \${invite.className}.\`
  });

  saveTeacherDb(db);
  return { success: true, message: \`Code \${invite.code} revoked.\` };
}

function getInvitationCodesForTeacher(teacherId = 'teacher-grace') {
  const db = loadTeacherDb();
  if (!db.invitationCodes) {
    db.invitationCodes = getInitialInvitationCodes();
    saveTeacherDb(db);
  }

  const teacher = db.teachers[teacherId];
  const assignedClassIds = teacher?.assignedClassIds || ['class-8a', 'class-8a-math', 'class-7b'];

  const list = Object.values(db.invitationCodes).filter(c => assignedClassIds.includes(c.classId) || c.teacherId === teacherId);
  return { success: true, invitations: list };
}

function getAllInvitationCodesForSchool(schoolId = 'school-greenwood') {
  const db = loadTeacherDb();
  if (!db.invitationCodes) {
    db.invitationCodes = getInitialInvitationCodes();
    saveTeacherDb(db);
  }

  const list = Object.values(db.invitationCodes);
  return { success: true, invitations: list };
}
`;

// Insert before module.exports
const exportIdx = teacherDataJs.indexOf('module.exports = {');
if (!teacherDataJs.includes('function verifyInvitationCode')) {
  teacherDataJs = teacherDataJs.slice(0, exportIdx) + inviteMethods + '\n' + teacherDataJs.slice(exportIdx);
  // Add new exports
  teacherDataJs = teacherDataJs.replace(
    'updateSchoolSettings\n};',
    `updateSchoolSettings,
  // Invitation System Exports
  getInitialInvitationCodes,
  verifyInvitationCode,
  redeemInvitationCode,
  createInvitationCode,
  revokeInvitationCode,
  getInvitationCodesForTeacher,
  getAllInvitationCodesForSchool
};`
  );

  fs.writeFileSync('teacher_data.js', teacherDataJs, 'utf8');
  console.log('✓ Successfully added Invitation Code methods to teacher_data.js');
} else {
  console.log('Invitation methods already exist in teacher_data.js');
}

// Also ensure data/teacher_db.json has invitationCodes
const tdbPath = 'data/teacher_db.json';
if (fs.existsSync(tdbPath)) {
  const tdb = JSON.parse(fs.readFileSync(tdbPath, 'utf8'));
  if (!tdb.invitationCodes) {
    const tdModule = require('./teacher_data');
    tdb.invitationCodes = tdModule.getInitialInvitationCodes();
    fs.writeFileSync(tdbPath, JSON.stringify(tdb, null, 2), 'utf8');
    console.log('✓ Seeded invitationCodes into data/teacher_db.json');
  }
}

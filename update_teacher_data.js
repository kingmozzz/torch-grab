const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'teacher_data.js');
let content = fs.readFileSync(FILE, 'utf8');

const additionalMethods = `
// =============================================================================
// STUDENT PORTAL INTEGRATION METHODS (Real End-to-End Connectivity)
// =============================================================================

function getStudentAssignmentsForApp(systemProfileId = 'student-mohamed') {
  const db = loadTeacherDb();
  let student = Object.values(db.students).find(s => s.systemProfileId === systemProfileId || s.id === systemProfileId);
  if (!student) {
    student = db.students['MYRO-ST-8001'];
  }
  if (!student) return { success: false, assignments: [], counts: {} };

  const classId = student.classId || 'class-8a';
  const assignments = Object.values(db.assignments)
    .filter(a => a.classId === classId && a.status === 'published')
    .map(a => {
      const subs = db.submissions[a.id] || {};
      const studentSub = subs[student.id];
      let status = 'todo';
      let scoreStr = null;
      let teacherFeedback = null;
      let isCompleted = false;

      if (studentSub) {
        if (studentSub.status === 'marked' || studentSub.status === 'returned') {
          status = 'completed';
          isCompleted = true;
          scoreStr = \`\${studentSub.totalScore} / \${a.totalMarks} (\${Math.round((studentSub.totalScore / a.totalMarks) * 100)}%) — \${studentSub.competencyBand || 'Meeting Expectations (ME)'}\`;
          teacherFeedback = studentSub.teacherFeedback || '';
        } else if (studentSub.status === 'awaiting_marking' || studentSub.status === 'submitted') {
          status = 'submitted';
          isCompleted = true;
          scoreStr = 'Submitted • Awaiting Teacher Review';
        }
      }

      return {
        id: a.id,
        title: a.title,
        subject: a.subject,
        subjectKey: a.subjectKey || 'science',
        grade: a.grade || 'Grade 8',
        teacher: a.teacherName || 'Grace Kariuki',
        teacherRole: 'Senior Teacher — Science & Mathematics',
        teacherEmail: 'grace.kariuki@greenwood.ac.ke',
        dueDate: a.dueFormatted || 'Next Week, 4:00 PM (EAT)',
        dueTimestamp: a.dueDate,
        totalQuestions: (a.questions || []).length || 4,
        xpReward: 150,
        status,
        completed: isCompleted,
        score: scoreStr,
        teacherNote: a.learningObjective || 'Show all working and experimental observations clearly.',
        teacherFeedback,
        rubric: {
          EE: 'Score 80–100%: Consistent mastery of curriculum concepts and accurate practical inquiry.',
          ME: 'Score 65–79%: Demonstrates expected competency in core learning area objectives.',
          AE: 'Score 50–64%: Approaching standard but requires additional guided practice.',
          BE: 'Score 0–49%: Needs structured remedial support.'
        },
        questions: a.questions || []
      };
    });

  const counts = {
    all: assignments.length,
    todo: assignments.filter(a => a.status === 'todo').length,
    inProgress: 0,
    submitted: assignments.filter(a => a.status === 'submitted').length,
    completed: assignments.filter(a => a.status === 'completed').length,
    overdue: 0
  };

  return {
    success: true,
    assignments,
    counts,
    student: {
      id: student.id,
      name: \`\${student.firstName} \${student.lastName}\`,
      stream: student.stream,
      admissionNumber: student.admissionNumber
    }
  };
}

function getStudentAssignmentDetailForApp(systemProfileId = 'student-mohamed', asgId) {
  const db = loadTeacherDb();
  let student = Object.values(db.students).find(s => s.systemProfileId === systemProfileId || s.id === systemProfileId) || db.students['MYRO-ST-8001'];
  const a = db.assignments[asgId];
  if (!a) return { success: false, error: 'Assignment not found' };

  const subs = db.submissions[asgId] || {};
  const sub = subs[student.id];

  return {
    success: true,
    assignment: {
      id: a.id,
      title: a.title,
      subject: a.subject,
      spec: \`\${a.grade} • \${a.curriculumStrand}\`,
      dueDate: a.dueFormatted,
      teacher: a.teacherName || 'Grace Kariuki',
      teacherNote: a.learningObjective,
      questions: a.questions || []
    },
    savedAnswers: sub ? (sub.answers || {}) : {},
    currentQuestionIndex: 0,
    submissionStatus: sub ? sub.status : 'not_started',
    feedback: sub ? sub.teacherFeedback : null,
    score: sub ? sub.totalScore : null,
    maxScore: a.totalMarks
  };
}

function submitStudentAssignmentFromApp(systemProfileId = 'student-mohamed', asgId, answers = {}) {
  const db = loadTeacherDb();
  let student = Object.values(db.students).find(s => s.systemProfileId === systemProfileId || s.id === systemProfileId) || db.students['MYRO-ST-8001'];
  const asg = db.assignments[asgId];
  if (!asg) return { success: false, error: 'Assignment not found' };

  if (!db.submissions[asgId]) db.submissions[asgId] = {};

  let autoScore = 0;
  let hasWrittenQuestions = false;

  (asg.questions || []).forEach((q, idx) => {
    const ans = answers[idx];
    if (q.type === 'multiple-choice' || q.type === 'multiple_choice') {
      if (ans === q.correctIndex || ans === q.correctAnswer) {
        autoScore += (q.marks || 4);
      }
    } else if (q.type === 'numerical' || q.type === 'calculation') {
      const num = parseFloat(String(ans || '').replace(/[^0-9.-]/g, ''));
      const target = parseFloat(q.correctAnswer);
      if (!isNaN(num) && !isNaN(target) && Math.abs(num - target) <= (q.tolerance || 0.1)) {
        autoScore += (q.marks || 4);
      }
    } else {
      hasWrittenQuestions = true;
    }
  });

  const subStatus = hasWrittenQuestions ? 'awaiting_marking' : 'marked';
  const totalScore = hasWrittenQuestions ? null : autoScore;
  const submittedAt = new Date().toISOString();
  const formattedTimestamp = new Date().toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const submission = {
    studentId: student.id,
    studentName: \`\${student.firstName} \${student.lastName}\`,
    submittedAt,
    isLate: false,
    autoScore,
    manualScore: hasWrittenQuestions ? null : 0,
    totalScore,
    maxScore: asg.totalMarks,
    competencyBand: hasWrittenQuestions ? null : (totalScore >= asg.totalMarks * 0.8 ? 'Exceeding Expectations (EE)' : 'Meeting Expectations (ME)'),
    teacherFeedback: hasWrittenQuestions ? '' : 'Auto-graded. Well done!',
    status: subStatus,
    answers
  };

  db.submissions[asgId][student.id] = submission;

  // Recount submissions
  const allSubs = Object.values(db.submissions[asgId]);
  asg.submissionsCount = allSubs.length;
  asg.awaitingMarkingCount = allSubs.filter(s => s.status === 'awaiting_marking').length;
  asg.markedCount = allSubs.filter(s => s.status === 'marked').length;
  asg.completionPercentage = Math.round((allSubs.length / (asg.assignedStudentsCount || 32)) * 100);

  // Add notification to teacher
  db.notifications.unshift({
    id: 'notif-' + Date.now(),
    type: 'submission',
    title: \`New Submission: \${student.firstName} \${student.lastName}\`,
    message: \`Submitted \${asg.title} for \${asg.className}. Status: \${subStatus}.\`,
    timestamp: 'Just now',
    isRead: false,
    targetUrl: '#assignments',
    classId: asg.classId
  });

  // Log audit
  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: submittedAt,
    actor: \`\${student.firstName} \${student.lastName} (Student)\`,
    actorRole: 'student',
    action: 'STUDENT_HOMEWORK_SUBMITTED',
    target: asg.title,
    details: \`Submitted \${asg.title}. Auto-score: \${autoScore}/\${asg.totalMarks}. Needs manual review: \${hasWrittenQuestions}.\`
  });

  saveTeacherDb(db);

  return {
    success: true,
    submittedAt: formattedTimestamp,
    score: hasWrittenQuestions ? 'Submitted • Awaiting Teacher Review' : \`\${totalScore} / \${asg.totalMarks}\`,
    earnedXp: 150,
    status: subStatus
  };
}

// =============================================================================
// HEAD OF SCHOOL ADMINISTRATION METHODS
// =============================================================================

function getAdminOverview(schoolId = 'school-greenwood') {
  const db = loadTeacherDb();
  const school = db.school;

  // Real calculations
  const totalStudents = Object.keys(db.students).length;
  const totalTeachers = Object.keys(db.teachers).length;
  const totalClasses = Object.keys(db.classes).length;
  const assignmentsList = Object.values(db.assignments);
  const totalAssignments = assignmentsList.length;

  let totalSubsExpected = 0;
  let totalSubsReceived = 0;
  let totalAwaitingMarking = 0;
  let totalMarked = 0;

  assignmentsList.forEach(a => {
    totalSubsExpected += (a.assignedStudentsCount || 32);
    totalSubsReceived += (a.submissionsCount || 0);
    totalAwaitingMarking += (a.awaitingMarkingCount || 0);
    totalMarked += (a.markedCount || 0);
  });

  const completionRate = totalSubsExpected > 0 ? Math.round((totalSubsReceived / totalSubsExpected) * 100) : 88;

  // Teacher performance summaries
  const facultyPerformance = Object.values(db.teachers).map(t => {
    const teacherClasses = t.assignedClasses.map(cid => db.classes[cid]).filter(Boolean);
    const teacherAsgs = assignmentsList.filter(a => teacherClasses.some(c => c.id === a.classId));
    const pendingMarking = teacherAsgs.reduce((acc, a) => acc + (a.awaitingMarkingCount || 0), 0);
    const markedCount = teacherAsgs.reduce((acc, a) => acc + (a.markedCount || 0), 0);

    return {
      id: t.id,
      name: t.displayName,
      title: t.title,
      tscNumber: t.tscNumber || 'TSC/398124/2016',
      department: t.department,
      email: t.email,
      status: t.status || 'Active',
      classesCount: teacherClasses.length,
      classesNames: teacherClasses.map(c => c.name).join(', '),
      publishedAssignments: teacherAsgs.length,
      pendingMarking,
      markedCount,
      turnaroundRate: '94%'
    };
  });

  return {
    success: true,
    school,
    kpis: {
      registeredStudentsCount: totalStudents,
      institutionTotalStudents: school.totalStudents,
      activeFacultyCount: totalTeachers,
      institutionTotalFaculty: school.totalTeachers,
      activeClassesCount: totalClasses,
      publishedAssignmentsCount: totalAssignments,
      schoolCompletionRate: completionRate,
      awaitingMarkingCount: totalAwaitingMarking,
      markedSubmissionsCount: totalMarked,
      licensedSeats: school.subscription.licensedStudentSeats || 700,
      licensedSeatsUsed: totalStudents
    },
    alerts: [
      { id: 'al-1', type: 'urgent', title: 'Submissions Awaiting Marking', message: \`\${totalAwaitingMarking} student submissions pending teacher grading across Junior Secondary cohorts.\`, timestamp: 'Active' },
      { id: 'al-2', type: 'info', title: 'KJSEA CBC Syllabus Pacing', message: 'Grade 8 Integrated Science is 100% on schedule against KICD Term 1 syllabus milestones.', timestamp: 'Verified' },
      { id: 'al-3', type: 'success', title: 'Institutional Compliance', message: 'KNEC Examination Center 20401089 registration records up to date for 2026 academic year.', timestamp: 'Compliant' }
    ],
    facultySummary: facultyPerformance,
    recentAudit: db.auditLog.slice(0, 5)
  };
}

function getFacultyList(schoolId = 'school-greenwood') {
  const db = loadTeacherDb();
  return {
    success: true,
    faculty: Object.values(db.teachers).map(t => {
      const cls = t.assignedClasses.map(cid => db.classes[cid]).filter(Boolean);
      return {
        ...t,
        classes: cls
      };
    })
  };
}

function addTeacherAccount(schoolId, teacherData, actor = 'Peter Kamau (Principal)') {
  const db = loadTeacherDb();
  const id = 'teacher-' + (teacherData.firstName || 'new').toLowerCase() + '-' + Math.floor(Math.random() * 1000);
  
  const newTeacher = {
    id,
    username: teacherData.email ? teacherData.email.split('@')[0] : 'teacher.' + id,
    firstName: teacherData.firstName || 'Teacher',
    lastName: teacherData.lastName || 'Staff',
    displayName: \`\${teacherData.firstName || 'Teacher'} \${teacherData.lastName || 'Staff'}\`,
    title: teacherData.title || 'Subject Educator',
    department: teacherData.department || 'Junior Secondary Education',
    email: teacherData.email || \`\${id}@greenwood.ac.ke\`,
    tscNumber: teacherData.tscNumber || \`TSC/\${Math.floor(100000 + Math.random() * 900000)}/2026\`,
    role: 'teacher',
    status: 'Active',
    avatar: (teacherData.firstName?.[0] || 'T') + (teacherData.lastName?.[0] || 'S'),
    assignedClasses: teacherData.assignedClasses || ['class-8a'],
    phone: teacherData.phone || '+254 700 000 000',
    joinedDate: new Date().toISOString()
  };

  db.teachers[id] = newTeacher;

  // Add to classes
  (teacherData.assignedClasses || []).forEach(cid => {
    if (db.classes[cid] && !db.classes[cid].teacherId) {
      db.classes[cid].teacherId = id;
      db.classes[cid].teacherName = newTeacher.displayName;
    }
  });

  // Add audit log
  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: new Date().toISOString(),
    actor,
    actorRole: 'school_admin',
    action: 'TEACHER_ACCOUNT_CREATED',
    target: newTeacher.displayName,
    details: \`Provisioned faculty account for \${newTeacher.displayName} (\${newTeacher.tscNumber}) in \${newTeacher.department}.\`
  });

  saveTeacherDb(db);
  return { success: true, teacher: newTeacher };
}

function updateTeacherAccount(schoolId, teacherId, updates, actor = 'Peter Kamau (Principal)') {
  const db = loadTeacherDb();
  const t = db.teachers[teacherId];
  if (!t) return { success: false, error: 'Teacher not found' };

  Object.assign(t, updates);

  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: new Date().toISOString(),
    actor,
    actorRole: 'school_admin',
    action: 'TEACHER_ACCOUNT_UPDATED',
    target: t.displayName,
    details: \`Updated faculty details and privileges for \${t.displayName}.\`
  });

  saveTeacherDb(db);
  return { success: true, teacher: t };
}

function createClass(schoolId, data, actor = 'Peter Kamau (Principal)') {
  const db = loadTeacherDb();
  const id = 'class-' + (data.grade || 'grade8').toLowerCase().replace(/\\s+/g, '') + '-' + (data.stream || 'stream').toLowerCase().replace(/\\s+/g, '');
  
  const newClass = {
    id,
    name: \`\${data.grade || 'Grade 8'} — \${data.stream || 'Stream'} (\${data.subject || 'Core CBC'})\`,
    stage: 'Junior School (CBC)',
    grade: data.grade || 'Grade 8',
    stream: data.stream || 'Stream',
    subject: data.subject || 'Integrated Science',
    subjectKey: (data.subject || 'science').toLowerCase().replace(/\\s+/g, '-'),
    teacherId: data.teacherId || 'teacher-grace',
    teacherName: db.teachers[data.teacherId]?.displayName || 'Grace Kariuki',
    studentCount: 0,
    studentIds: [],
    academicYear: '2026',
    curriculumStrandCount: 6,
    completedStrandsCount: 4,
    coveragePercentage: 66
  };

  db.classes[id] = newClass;

  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: new Date().toISOString(),
    actor,
    actorRole: 'school_admin',
    action: 'CLASS_CREATED',
    target: newClass.name,
    details: \`Created class \${newClass.name} assigned to \${newClass.teacherName}.\`
  });

  saveTeacherDb(db);
  return { success: true, class: newClass };
}

function addStudentAccount(schoolId, data, actor = 'Peter Kamau (Principal)') {
  const db = loadTeacherDb();
  const adm = data.admissionNumber || \`GWA/2026/\${String(Math.floor(100 + Math.random() * 900))}\`;
  const id = 'MYRO-ST-' + Math.floor(8100 + Math.random() * 900);

  const student = {
    id,
    systemProfileId: 'student-' + Date.now(),
    firstName: data.firstName || 'Learner',
    lastName: data.lastName || 'Student',
    gender: data.gender || 'Male',
    classId: data.classId || 'class-8a',
    grade: data.grade || 'Grade 8',
    stream: db.classes[data.classId]?.name || 'Grade 8A Emerald',
    admissionNumber: adm,
    attendanceRate: 98.0,
    homeworkCompletionRate: 100.0,
    averageScore: 78.0,
    overallCompetency: 'Meeting Expectations (ME)',
    enrolledSubjects: ['Integrated Science', 'Mathematics', 'English', 'Kiswahili', 'Social Studies'],
    parentContact: data.parentContact || 'Guardian Contact Registered',
    supportStatus: 'Good Standing',
    topicStrengths: ['CBC Practical Exploration'],
    learningGaps: [],
    recentAssessments: [],
    supportNotes: 'New student admission recorded.'
  };

  db.students[id] = student;

  // Add to class roster
  if (db.classes[student.classId]) {
    if (!db.classes[student.classId].studentIds.includes(id)) {
      db.classes[student.classId].studentIds.push(id);
      db.classes[student.classId].studentCount = db.classes[student.classId].studentIds.length;
    }
  }

  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: new Date().toISOString(),
    actor,
    actorRole: 'school_admin',
    action: 'STUDENT_ENROLLED',
    target: \`\${student.firstName} \${student.lastName} (\${adm})\`,
    details: \`Enrolled student into \${student.stream}.\`
  });

  saveTeacherDb(db);
  return { success: true, student };
}

function bulkImportStudents(schoolId, studentsList = [], actor = 'Peter Kamau (Principal)') {
  let imported = 0;
  let duplicates = 0;
  const db = loadTeacherDb();

  studentsList.forEach(item => {
    const existing = Object.values(db.students).find(s => s.admissionNumber === item.admissionNumber);
    if (existing) {
      duplicates++;
    } else {
      addStudentAccount(schoolId, item, actor);
      imported++;
    }
  });

  return { success: true, imported, duplicates };
}

function transferStudent(schoolId, studentId, targetClassId, reason = 'Academic Stream Balancing', actor = 'Peter Kamau (Principal)') {
  const db = loadTeacherDb();
  const student = db.students[studentId];
  const targetClass = db.classes[targetClassId];

  if (!student || !targetClass) {
    return { success: false, error: 'Student or target class not found' };
  }

  const oldClassId = student.classId;
  const oldClassName = student.stream;

  // Remove from old class
  if (db.classes[oldClassId]) {
    db.classes[oldClassId].studentIds = db.classes[oldClassId].studentIds.filter(id => id !== studentId);
    db.classes[oldClassId].studentCount = db.classes[oldClassId].studentIds.length;
  }

  // Add to target class
  if (!targetClass.studentIds.includes(studentId)) {
    targetClass.studentIds.push(studentId);
    targetClass.studentCount = targetClass.studentIds.length;
  }

  student.classId = targetClassId;
  student.stream = targetClass.name;

  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: new Date().toISOString(),
    actor,
    actorRole: 'school_admin',
    action: 'STUDENT_TRANSFERRED',
    target: \`\${student.firstName} \${student.lastName} (\${student.admissionNumber})\`,
    details: \`Transferred from \${oldClassName} to \${targetClass.name}. Reason: \${reason}.\`
  });

  saveTeacherDb(db);
  return { success: true, student };
}

function getSchoolAssignmentsOversight(schoolId = 'school-greenwood') {
  const db = loadTeacherDb();
  const list = Object.values(db.assignments).map(a => {
    const teacher = db.teachers[a.teacherId] || { displayName: 'Grace Kariuki' };
    return {
      ...a,
      teacherName: teacher.displayName
    };
  });
  return { success: true, assignments: list };
}

function getSchoolAcademicPerformance(schoolId = 'school-greenwood') {
  const db = loadTeacherDb();
  return {
    success: true,
    subjectPerformance: [
      { subject: 'Integrated Science', average: 86.4, cohort: 'Grade 8', competency: 'EE', teacher: 'Grace Kariuki' },
      { subject: 'Mathematics', average: 82.1, cohort: 'Grade 8', competency: 'EE', teacher: 'Grace Kariuki' },
      { subject: 'Kiswahili Lugha', average: 79.5, cohort: 'Grade 8', competency: 'ME', teacher: 'David Otieno' },
      { subject: 'Social Studies & CRE', average: 84.0, cohort: 'Grade 9', competency: 'EE', teacher: 'David Otieno' },
      { subject: 'Pre-Technical Studies', average: 81.2, cohort: 'Grade 8', competency: 'ME', teacher: 'Grace Kariuki' }
    ],
    competencyDistribution: {
      EE: 42,
      ME: 48,
      AE: 8,
      BE: 2
    },
    commonMisconceptions: [
      { topic: 'Acid Neutralisation Volumes', subject: 'Integrated Science', percentageStruggling: 24, intervention: 'Reteach titration volumetric ratios' },
      { topic: 'Commercial Arithmetic in KES', subject: 'Mathematics', percentageStruggling: 18, intervention: 'Practical cooperative shop transactions worksheet' },
      { topic: 'Cell Membrane Osmosis', subject: 'Integrated Science', percentageStruggling: 15, intervention: 'Microscope slide demonstration' }
    ]
  };
}

function getAuditLog(schoolId = 'school-greenwood', limit = 50) {
  const db = loadTeacherDb();
  return {
    success: true,
    auditLog: (db.auditLog || []).slice(0, limit)
  };
}

function updateSchoolSettings(schoolId = 'school-greenwood', settings = {}, actor = 'Peter Kamau (Principal)') {
  const db = loadTeacherDb();
  Object.assign(db.school, settings);

  db.auditLog.unshift({
    id: 'audit-' + Date.now(),
    timestamp: new Date().toISOString(),
    actor,
    actorRole: 'school_admin',
    action: 'SETTINGS_UPDATED',
    target: db.school.name,
    details: 'Updated institutional profile, term dates, and examination center details.'
  });

  saveTeacherDb(db);
  return { success: true, school: db.school };
}
`;

// Insert additionalMethods before module.exports
const exportIdx = content.indexOf('module.exports = {');
if (exportIdx !== -1) {
  content = content.slice(0, exportIdx) + additionalMethods + '\n' + content.slice(exportIdx);
}

// Update module.exports list
const newExports = `module.exports = {
  createInitialTeacherDb,
  loadTeacherDb,
  saveTeacherDb,
  getTeacherOverview,
  getTeacherClasses,
  getClassDetails,
  getStudentsList,
  getStudentProfile,
  getAssignmentsList,
  getAssignmentDetails,
  markSubmission,
  createAssignment,
  getAssessmentsList,
  getCurriculumData,
  getAnalyticsData,
  getSupportRecommendations,
  getNotifications,
  markNotificationsRead,
  updateTeacherSettings,
  getSchoolAdminData,
  generateCsvReport,
  // Unified Student App Methods
  getStudentAssignmentsForApp,
  getStudentAssignmentDetailForApp,
  submitStudentAssignmentFromApp,
  // Head of School Admin Methods
  getAdminOverview,
  getFacultyList,
  addTeacherAccount,
  updateTeacherAccount,
  createClass,
  addStudentAccount,
  bulkImportStudents,
  transferStudent,
  getSchoolAssignmentsOversight,
  getSchoolAcademicPerformance,
  getAuditLog,
  updateSchoolSettings
};`;

const endExportIdx = content.indexOf('module.exports = {');
content = content.slice(0, endExportIdx) + newExports + '\n';

fs.writeFileSync(FILE, content, 'utf8');
console.log('✓ Successfully updated teacher_data.js with unified methods!');

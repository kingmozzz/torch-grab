const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dbPath = path.join(__dirname, 'data', 'db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

// 1. student (School Student)
const studentPw = hashPassword('student123');
db.users['student'] = {
  id: 'usr_student_test',
  username: 'student',
  displayName: 'Mohamed Amin (Student)',
  email: 'mohamed.amin@greenwood.ac.ke',
  passwordHash: studentPw.hash,
  passwordSalt: studentPw.salt,
  role: 'student',
  accountType: 'school',
  learningMode: 'school',
  school: 'Greenwood Academy Nairobi',
  form: 'Class 8A',
  grade: 'Grade 8',
  classId: 'class-8a',
  connectedToSchool: true,
  studentProfileId: 'student-mohamed',
  emailVerified: true,
  createdAt: new Date().toISOString()
};

// 2. independent (Independent Learner)
const indepPw = hashPassword('indep123');
db.users['independent'] = {
  id: 'usr_independent_test',
  username: 'independent',
  displayName: 'King Mo (Independent Learner)',
  email: 'kingmo.independent@myro.africa',
  passwordHash: indepPw.hash,
  passwordSalt: indepPw.salt,
  role: 'student',
  accountType: 'independent',
  learningMode: 'independent',
  subscriptionPlan: 'independent_learning',
  school: 'Independent Learning Home Academy',
  form: 'Grade 8 Independent',
  grade: 'Grade 8',
  connectedToSchool: false,
  studentProfileId: 'student-kingmo',
  emailVerified: true,
  createdAt: new Date().toISOString()
};

// 3. teacher (Teacher)
const teacherPw = hashPassword('teacher123');
db.users['teacher'] = {
  id: 'usr_teacher_test',
  username: 'teacher',
  displayName: 'Teacher Grace Kariuki',
  email: 'grace.kariuki@greenwood.ac.ke',
  passwordHash: teacherPw.hash,
  passwordSalt: teacherPw.salt,
  role: 'teacher',
  teacherProfileId: 'teacher-grace',
  school: 'Greenwood Academy Nairobi',
  department: 'Science & Mathematics',
  emailVerified: true,
  createdAt: new Date().toISOString()
};

// 4. admin (Headteacher / Admin)
const adminPw = hashPassword('admin123');
db.users['admin'] = {
  id: 'usr_admin_test',
  username: 'admin',
  displayName: 'Peter Kamau (Head of Academics)',
  email: 'p.kamau@greenwood.ac.ke',
  passwordHash: adminPw.hash,
  passwordSalt: adminPw.salt,
  role: 'school_admin',
  teacherProfileId: 'admin-kamau',
  school: 'Greenwood Academy Nairobi',
  department: 'School Leadership',
  emailVerified: true,
  createdAt: new Date().toISOString()
};

// 5. parent (Parent Account)
const parentPw = hashPassword('parent123');
db.users['parent'] = {
  id: 'usr_parent_test',
  username: 'parent',
  displayName: 'Mrs. Wanjiku Amin (Parent)',
  email: 'wanjiku.parent@myro.africa',
  passwordHash: parentPw.hash,
  passwordSalt: parentPw.salt,
  role: 'parent',
  linkedStudentUsername: 'independent',
  subscriptionPlan: 'independent_learning',
  emailVerified: true,
  createdAt: new Date().toISOString()
};

// Ensure parentLinks exists
if (!db.parentLinks) db.parentLinks = [];
if (!db.parentInvitations) db.parentInvitations = [];

// Seed an active parent link between parent and independent learner
if (!db.parentLinks.some(l => l.parentUsername === 'parent' && l.learnerUsername === 'independent')) {
  db.parentLinks.push({
    id: 'plink-initial',
    parentUsername: 'parent',
    learnerUsername: 'independent',
    learnerProfileId: 'student-kingmo',
    linkedAt: new Date().toISOString(),
    status: 'active'
  });
}

// Ensure teacher_grace has assignedClassIds
const tdbPath = path.join(__dirname, 'data', 'teacher_db.json');
if (fs.existsSync(tdbPath)) {
  const tdb = JSON.parse(fs.readFileSync(tdbPath, 'utf8'));
  if (tdb.teachers && tdb.teachers['teacher-grace']) {
    tdb.teachers['teacher-grace'].assignedClassIds = ['class-8a', 'class-8a-math', 'class-7b'];
  }
  // Ensure invitationCodes exists
  if (!tdb.invitationCodes || Object.keys(tdb.invitationCodes).length === 0) {
    const teacherData = require('./teacher_data');
    tdb.invitationCodes = teacherData.getInitialInvitationCodes();
  }
  fs.writeFileSync(tdbPath, JSON.stringify(tdb, null, 2), 'utf8');
  console.log('teacher_db.json checked and updated.');
}

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
console.log('Seeded 5 explicit test accounts into db.json successfully!');

// migrate_to_kenya_db.js
// Migrates data/db.json to official Kenyan Competency-Based Education (CBE/CBC) architecture

const fs = require('fs');
const path = require('path');
const { HOMEWORK_ASSIGNMENTS } = require('./assignments_data');

const DB_FILE = path.join(__dirname, 'data', 'db.json');

if (!fs.existsSync(DB_FILE)) {
  console.error('db.json not found at', DB_FILE);
  process.exit(1);
}

const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));

// 1. Multi-Country & System Configuration
db.country = 'KE';
db.currency = 'KES';
db.timezone = 'Africa/Nairobi';
db.curriculumFramework = 'kenya-cbc';

// 2. Migrate Student Profiles
if (db.profiles) {
  Object.keys(db.profiles).forEach(profId => {
    const p = db.profiles[profId];
    p.country = 'Kenya';
    p.currency = 'KES';
    p.timezone = 'Africa/Nairobi';
    p.curriculum = 'kenya-cbc';

    if (profId === 'student-kingmo') {
      p.educationStage = 'Junior School';
      p.yearGroup = 'Grade 8';
      p.grade = 'Grade 8';
      p.form = 'Staff & Lead Developer';
      p.school = 'Greenwood Academy Nairobi (Curriculum Pilot)';
      p.academicPathway = 'Kenyan CBC Junior School (Developer Testing)';
      p.enrolledSubjects = ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'];
      p.subjectMastery = {
        maths: 92,
        'integrated-science': 88,
        'pre-technical': 85,
        agriculture: 90,
        kiswahili: 84,
        'social-studies': 86
      };
      p.competencies = {
        maths: 'Exceeding Expectations (EE)',
        'integrated-science': 'Exceeding Expectations (EE)',
        'pre-technical': 'Meeting Expectations (ME)',
        agriculture: 'Exceeding Expectations (EE)',
        kiswahili: 'Meeting Expectations (ME)',
        'social-studies': 'Exceeding Expectations (EE)'
      };
    } else if (profId === 'student-mohamed') {
      p.educationStage = 'Junior School';
      p.yearGroup = 'Grade 8';
      p.grade = 'Grade 8';
      p.form = 'Class 8A';
      p.school = 'Greenwood Academy Nairobi';
      p.academicPathway = 'Junior School Competency-Based Education (Grade 8)';
      p.enrolledSubjects = ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'];
      p.subjectMastery = {
        maths: 88,
        'integrated-science': 84,
        'pre-technical': 80,
        agriculture: 86,
        kiswahili: 92,
        'social-studies': 85
      };
      p.competencies = {
        maths: 'Exceeding Expectations (EE)',
        'integrated-science': 'Meeting Expectations (ME)',
        'pre-technical': 'Meeting Expectations (ME)',
        agriculture: 'Exceeding Expectations (EE)',
        kiswahili: 'Exceeding Expectations (EE)',
        'social-studies': 'Meeting Expectations (ME)'
      };
    } else {
      // General student accounts (e.g. grace, alex)
      p.educationStage = p.educationStage || 'Junior School';
      if (!p.grade) {
        p.grade = p.yearGroup ? p.yearGroup.replace('Year 11', 'Grade 8').replace('Year 10', 'Grade 8').replace('Year', 'Grade') : 'Grade 8';
      }
      p.yearGroup = p.grade;
      p.form = p.form ? p.form.replace('Form 11A', 'Class 8A').replace('Form', 'Class') : 'Class 8A';
      p.school = p.school ? p.school.replace('Secondary', 'Academy Nairobi') : 'Greenwood Academy Nairobi';
      p.academicPathway = 'Junior School Competency-Based Education';
      p.enrolledSubjects = ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'];
      if (!p.subjectMastery || Object.keys(p.subjectMastery).length === 0) {
        p.subjectMastery = {};
      }
    }
  });
}

// 3. Migrate User Trials to KES
if (db.users) {
  Object.keys(db.users).forEach(uName => {
    const u = db.users[uName];
    if (u.trial) {
      u.trial.currency = 'KES';
      u.trial.priceMonthly = 'KES 2,500';
      u.trial.note = '14-Day Free Trial. Standard school & family subscription rate KES 2,500/month.';
    }
  });
}

// 4. Update Assignments to Kenyan assignments
db.assignments = HOMEWORK_ASSIGNMENTS;

// Re-save database
fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
console.log('Successfully migrated data/db.json to Kenyan Competency-Based Education (CBE/CBC)!');
console.log('Active profiles count:', Object.keys(db.profiles).length);
console.log('Assignments count:', db.assignments.length);

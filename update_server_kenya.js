// update_server_kenya.js
// Rewrites server.js for Kenya-First Competency-Based Education Architecture

const fs = require('fs');
const path = require('path');

const serverFile = path.join(__dirname, 'server.js');
let content = fs.readFileSync(serverFile, 'utf8');

// Replace banner
content = content.replace(
  "// Myro Educational Platform — Core Server & Authentication Engine (Phase 4)",
  "// Myro Educational Platform — Kenyan Competency-Based Education (CBE / CBC) & African Architecture (Phase 5)"
);

// Add SUPPORTED_COUNTRIES & CURRICULUM DEFINITIONS right after MIME_TYPES
const countryArchitecture = `
const SUPPORTED_COUNTRIES = {
  KE: {
    code: 'KE',
    name: 'Kenya',
    active: true,
    currency: 'KES',
    currencySymbol: 'KES ',
    timezone: 'Africa/Nairobi',
    flag: 'KE',
    framework: 'Competency-Based Education (CBE / CBC)',
    structure: '2-6-3-3',
    stages: [
      { id: 'pre-primary', name: 'Pre-Primary Education', grades: ['PP1', 'PP2'] },
      { id: 'lower-primary', name: 'Lower Primary', grades: ['Grade 1', 'Grade 2', 'Grade 3'] },
      { id: 'upper-primary', name: 'Upper Primary', grades: ['Grade 4', 'Grade 5', 'Grade 6'], nationalAssessment: 'KPSEA' },
      { id: 'junior-school', name: 'Junior School', grades: ['Grade 7', 'Grade 8', 'Grade 9'], nationalAssessment: 'KJSEA' },
      { id: 'senior-school', name: 'Senior School', grades: ['Grade 10', 'Grade 11', 'Grade 12'], pathways: ['STEM', 'Social Sciences', 'Arts & Sports Science'] }
    ]
  },
  UG: { code: 'UG', name: 'Uganda', active: false, currency: 'UGX', framework: 'UNEB (Lower Secondary)' },
  TZ: { code: 'TZ', name: 'Tanzania', active: false, currency: 'TZS', framework: 'NECTA' },
  RW: { code: 'RW', name: 'Rwanda', active: false, currency: 'RWF', framework: 'REB' },
  GH: { code: 'GH', name: 'Ghana', active: false, currency: 'GHS', framework: 'NaCCA / WAEC' },
  NG: { code: 'NG', name: 'Nigeria', active: false, currency: 'NGN', framework: 'NERDC / WAEC' },
  ZA: { code: 'ZA', name: 'South Africa', active: false, currency: 'ZAR', framework: 'CAPS' }
};

function getKenyanLearningAreas(grade = 'Grade 8', pathway = 'STEM') {
  const gNum = parseInt(String(grade).replace(/\\D/g, '')) || 8;
  if (gNum <= 3) {
    return [
      { id: 'math-act', name: 'Mathematical Activities', key: 'maths', icon: 'calculator' },
      { id: 'eng-act', name: 'English Language Activities', key: 'english', icon: 'languages' },
      { id: 'swa-act', name: 'Kiswahili Language Activities', key: 'kiswahili', icon: 'book-open' },
      { id: 'env-act', name: 'Environmental Activities', key: 'environmental', icon: 'sprout' },
      { id: 'cre-act', name: 'Creative Activities', key: 'creative', icon: 'palette' }
    ];
  } else if (gNum <= 6) {
    return [
      { id: 'maths', name: 'Mathematics', key: 'maths', icon: 'calculator' },
      { id: 'english', name: 'English', key: 'english', icon: 'languages' },
      { id: 'kiswahili', name: 'Kiswahili', key: 'kiswahili', icon: 'book-open' },
      { id: 'sci-tech', name: 'Science and Technology', key: 'science', icon: 'flask-conical' },
      { id: 'agriculture', name: 'Agriculture & Nutrition', key: 'agriculture', icon: 'sprout' },
      { id: 'social-studies', name: 'Social Studies', key: 'social-studies', icon: 'globe-2' },
      { id: 'creative-arts', name: 'Creative Arts', key: 'creative-arts', icon: 'palette' },
      { id: 'kpsea-prep', name: 'KPSEA Preparation & Diagnostic Practice', key: 'kpsea-prep', icon: 'award' }
    ];
  } else if (gNum <= 9) {
    return [
      { id: 'maths', name: 'Mathematics', key: 'maths', icon: 'calculator', strands: ['Numbers', 'Algebra', 'Measurements', 'Geometry', 'Data Handling'] },
      { id: 'integrated-science', name: 'Integrated Science', key: 'integrated-science', icon: 'flask-conical', strands: ['Living Things and Their Environment', 'Matter', 'Energy', 'Earth and Space'] },
      { id: 'pre-technical', name: 'Pre-Technical Studies', key: 'pre-technical', icon: 'wrench', strands: ['Workshop Safety', 'Materials & Processing', 'Tools', 'Electrical & Electronic Systems', 'Computing'] },
      { id: 'agriculture', name: 'Agriculture & Nutrition', key: 'agriculture', icon: 'sprout', strands: ['Soil Conservation', 'Crop Production', 'Animal Production', 'Food & Nutrition'] },
      { id: 'kiswahili', name: 'Kiswahili Sanifu', key: 'kiswahili', icon: 'book-open', strands: ['Sarufi na Matumizi ya Lugha', 'Fasihi Simulizi na Methali', 'Ufahamu', 'Uandishi'] },
      { id: 'english', name: 'English', key: 'english', icon: 'languages', strands: ['Grammar in Context', 'Reading & Comprehension', 'Composition Writing', 'Oral Communication'] },
      { id: 'social-studies', name: 'Social Studies', key: 'social-studies', icon: 'globe-2', strands: ['Physical Environment of Eastern Africa', 'People & Population', 'Governance & The 2010 Constitution'] },
      { id: 'creative-arts-sports', name: 'Creative Arts & Sports', key: 'creative-arts-sports', icon: 'trophy', strands: ['Visual Arts', 'Performing Arts', 'Sports & Physical Health'] },
      { id: 'kjsea-prep', name: 'KJSEA Examination Practice & Diagnostic Simulator', key: 'kjsea-prep', icon: 'award', strands: ['Summative Integrated Assessments', 'KNEC Rubric Practice'] }
    ];
  } else {
    // Senior School (Grade 10-12)
    if (pathway === 'Social Sciences') {
      return [
        { id: 'maths', name: 'Mathematics', key: 'maths', icon: 'calculator' },
        { id: 'english', name: 'English Language & Literature', key: 'english', icon: 'languages' },
        { id: 'kiswahili', name: 'Kiswahili na Fasihi', key: 'kiswahili', icon: 'book-open' },
        { id: 'history', name: 'History & Citizenship', key: 'social-studies', icon: 'landmark' },
        { id: 'geography', name: 'Geography', key: 'social-studies', icon: 'globe-2' },
        { id: 'business', name: 'Business Studies', key: 'business', icon: 'briefcase' }
      ];
    } else if (pathway === 'Arts & Sports Science') {
      return [
        { id: 'maths', name: 'Mathematics', key: 'maths', icon: 'calculator' },
        { id: 'english', name: 'English', key: 'english', icon: 'languages' },
        { id: 'visual-arts', name: 'Fine Art & Design', key: 'arts', icon: 'palette' },
        { id: 'theatre-film', name: 'Theatre & Film Studies', key: 'theatre', icon: 'film' },
        { id: 'sports-science', name: 'Sports Science & Physical Education', key: 'sports', icon: 'trophy' }
      ];
    } else {
      // STEM
      return [
        { id: 'maths', name: 'Advanced Mathematics', key: 'maths', icon: 'calculator' },
        { id: 'biology', name: 'Biology', key: 'biology', icon: 'dna' },
        { id: 'chemistry', name: 'Chemistry', key: 'chemistry', icon: 'flask-conical' },
        { id: 'physics', name: 'Physics', key: 'physics', icon: 'atom' },
        { id: 'computer-science', name: 'Computer Science', key: 'cs', icon: 'cpu' }
      ];
    }
  }
}
`;

content = content.replace("const MIME_TYPES = {", countryArchitecture + "\nconst MIME_TYPES = {");

// Update getInitialDb() to use Kenyan defaults
const initialDbReplacement = `function getInitialDb() {
  const now = new Date();
  const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();

  return {
    country: 'KE',
    currency: 'KES',
    timezone: 'Africa/Nairobi',
    curriculumFramework: 'kenya-cbc',
    activeStudentId: 'student-mohamed',
    users: {
      'kingmo': {
        id: 'user-kingmo',
        username: 'kingmo',
        role: 'owner',
        email: 'kingmo@myro.internal',
        displayName: 'Mohamed (Platform Owner & Developer)',
        studentProfileId: 'student-kingmo',
        passwordHash: 'e5a59f860ec54935a97d0f8bb25ceec83d706302d0116c7454eb1a7d240e4a107b79e013a42478cfbdd7524f59138a6a6361bd5806bb9effd6ff9126ce58b540',
        passwordSalt: 'a023f00a51fa8832a38e25a204b53323',
        createdAt: now.toISOString(),
        trial: {
          active: true,
          plan: 'owner_access',
          daysRemaining: 365,
          priceMonthly: 'KES 2,500',
          currency: 'KES',
          startDate: now.toISOString(),
          endDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString()
        }
      },
      'mohamed': {
        id: 'user-mohamed',
        username: 'mohamed',
        role: 'student',
        email: 'mohamed.naser@greenwood.ac.ke',
        displayName: 'Mohamed Naser',
        studentProfileId: 'student-mohamed',
        passwordHash: 'ceab4535207b8709dea9a655a402bcd1de06be146969a414518ff54bbb90c8f25f4b6fe7eac36f0c1e8df5a598ac788c4a8786712739b733313b0c3599202851',
        passwordSalt: '504e152106b6fc5d4a7710d56d1cc01c',
        createdAt: 'September 2026',
        trial: {
          active: true,
          plan: '14_day_trial',
          daysRemaining: 14,
          priceMonthly: 'KES 2,500',
          currency: 'KES',
          startDate: now.toISOString(),
          endDate: trialEnd
        }
      },
      'alex': {
        id: 'user-alex',
        username: 'alex',
        role: 'student',
        email: 'alex.taylor@greenwood.ac.ke',
        displayName: 'Alex Taylor',
        studentProfileId: 'student-new',
        passwordHash: 'a1fb3ac2f0d616bef6a395729174d250e86d762efec107d7c526048312d4b5498a962aecc620046e7196341497b091e3e9342a2426b5f806dd41107dc6b03bab',
        passwordSalt: '70c2b12cec2bc80c14398e3cc1256820',
        createdAt: 'October 2026',
        trial: {
          active: true,
          plan: '14_day_trial',
          daysRemaining: 14,
          priceMonthly: 'KES 2,500',
          currency: 'KES',
          startDate: now.toISOString(),
          endDate: trialEnd
        }
      }
    },
    sessions: {},
    profiles: {
      'student-kingmo': {
        id: 'student-kingmo',
        firstName: 'Mohamed',
        lastName: 'Naser',
        preferredFirstName: 'Mohamed',
        displayName: 'Mohamed Naser (Owner Access)',
        email: 'kingmo@myro.internal',
        accountCreated: 'October 2026',
        country: 'Kenya',
        currency: 'KES',
        timezone: 'Africa/Nairobi',
        curriculum: 'kenya-cbc',
        educationStage: 'Junior School',
        grade: 'Grade 8',
        yearGroup: 'Grade 8',
        form: 'Staff & Lead Developer',
        school: 'Greenwood Academy Nairobi (Curriculum Pilot)',
        academicPathway: 'Kenyan CBC Junior School (Developer Testing)',
        isDemo: false,
        isOwner: true,
        level: 15,
        rankTier: 'Platinum',
        rankName: 'Platinum Scholar I',
        totalXp: 5400,
        streakDays: 14,
        studyTimeMinutes: 450,
        completedSessions: 20,
        totalQuestionsAnswered: 125,
        totalCorrectAnswers: 110,
        enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
        subjectMastery: { maths: 92, 'integrated-science': 88, 'pre-technical': 85, agriculture: 90, kiswahili: 84, 'social-studies': 86 },
        competencies: {
          maths: 'Exceeding Expectations (EE)',
          'integrated-science': 'Exceeding Expectations (EE)',
          'pre-technical': 'Meeting Expectations (ME)',
          agriculture: 'Exceeding Expectations (EE)',
          kiswahili: 'Meeting Expectations (ME)',
          'social-studies': 'Exceeding Expectations (EE)'
        },
        unlockedAchievements: [
          'maths-master', 'science-star', 'biology-specialist', 'english-scholar', 
          'algorithm-ace', 'history-scholar', 'geography-explorer', 'consistent-learner', 
          'perfect-score', 'eagle-eye', 'homework-hero'
        ],
        settings: {
          appearance: 'system',
          notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
          accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
        }
      },
      'student-mohamed': {
        id: 'student-mohamed',
        firstName: 'Mohamed',
        lastName: 'Naser',
        preferredFirstName: 'Mohamed',
        displayName: 'Mohamed Naser',
        email: 'mohamed.naser@greenwood.ac.ke',
        accountCreated: 'September 2026',
        country: 'Kenya',
        currency: 'KES',
        timezone: 'Africa/Nairobi',
        curriculum: 'kenya-cbc',
        educationStage: 'Junior School',
        grade: 'Grade 8',
        yearGroup: 'Grade 8',
        form: 'Class 8A',
        school: 'Greenwood Academy Nairobi',
        academicPathway: 'Junior School Competency-Based Education (Grade 8)',
        isDemo: false,
        level: 14,
        rankTier: 'Platinum',
        rankName: 'Platinum Scholar I',
        totalXp: 5020,
        streakDays: 14,
        studyTimeMinutes: 420,
        completedSessions: 18,
        totalQuestionsAnswered: 115,
        totalCorrectAnswers: 98,
        enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
        subjectMastery: { maths: 88, 'integrated-science': 84, 'pre-technical': 80, agriculture: 86, kiswahili: 92, 'social-studies': 85 },
        competencies: {
          maths: 'Exceeding Expectations (EE)',
          'integrated-science': 'Meeting Expectations (ME)',
          'pre-technical': 'Meeting Expectations (ME)',
          agriculture: 'Exceeding Expectations (EE)',
          kiswahili: 'Exceeding Expectations (EE)',
          'social-studies': 'Meeting Expectations (ME)'
        },
        unlockedAchievements: [
          'maths-master', 'science-star', 'biology-specialist', 'english-scholar', 
          'algorithm-ace', 'history-scholar', 'geography-explorer', 'consistent-learner', 
          'perfect-score', 'eagle-eye', 'homework-hero'
        ],
        settings: {
          appearance: 'system',
          notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
          accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
        }
      },
      'student-new': {
        id: 'student-new',
        firstName: 'Alex',
        lastName: 'Taylor',
        preferredFirstName: 'Alex',
        displayName: 'Alex Taylor',
        email: 'alex.taylor@greenwood.ac.ke',
        accountCreated: 'October 2026',
        country: 'Kenya',
        currency: 'KES',
        timezone: 'Africa/Nairobi',
        curriculum: 'kenya-cbc',
        educationStage: 'Junior School',
        grade: 'Grade 7',
        yearGroup: 'Grade 7',
        form: 'Class 7B',
        school: 'Greenwood Academy Nairobi',
        academicPathway: 'Junior School Competency-Based Education (Grade 7)',
        isDemo: false,
        level: 0,
        rankTier: 'Copper',
        rankName: 'Copper Scholar (Foundation)',
        totalXp: 0,
        streakDays: 0,
        studyTimeMinutes: 0,
        completedSessions: 0,
        totalQuestionsAnswered: 0,
        totalCorrectAnswers: 0,
        enrolledSubjects: ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],
        subjectMastery: {},
        competencies: {},
        unlockedAchievements: [],
        settings: {
          appearance: 'system',
          notifications: { newHomework: true, deadlines: true, feedback: true, achievements: true, reminders: false },
          accessibility: { reducedMotion: false, textSize: 'normal', highContrast: false }
        }
      }
    },
    assignments: HOMEWORK_ASSIGNMENTS,
    assignmentProgress: {},
    notifications: []
  };
}`;

content = content.replace(/function getInitialDb\(\) \{[\s\S]*?assignments: HOMEWORK_ASSIGNMENTS,[\s\S]*?\}\s*;/m, initialDbReplacement);

// Update loadDb() auto-migration for existing files
const loadDbMigration = `
    // Kenyan CBC auto-migration
    if (!data.country) data.country = 'KE';
    if (!data.currency) data.currency = 'KES';
    if (!data.timezone) data.timezone = 'Africa/Nairobi';
    if (!data.curriculumFramework) data.curriculumFramework = 'kenya-cbc';

    if (data.profiles) {
      Object.values(data.profiles).forEach(p => {
        if (!p.country) p.country = 'Kenya';
        if (!p.currency) p.currency = 'KES';
        if (!p.timezone) p.timezone = 'Africa/Nairobi';
        if (!p.curriculum) p.curriculum = 'kenya-cbc';
        if (p.yearGroup && p.yearGroup.includes('Year')) {
          p.grade = p.yearGroup.replace('Year 11', 'Grade 8').replace('Year 10', 'Grade 8').replace('Year', 'Grade');
          p.yearGroup = p.grade;
        }
        if (!p.grade) p.grade = p.yearGroup || 'Grade 8';
        if (!p.educationStage) {
          p.educationStage = p.grade.includes('10') || p.grade.includes('11') || p.grade.includes('12') ? 'Senior School' : 'Junior School';
        }
        if (p.school && p.school.includes('Secondary')) {
          p.school = p.school.replace('Secondary', 'Academy Nairobi');
        }
        if (p.academicPathway && p.academicPathway.includes('GCSE')) {
          p.academicPathway = p.educationStage === 'Senior School' 
            ? 'Senior School Pathway (Kenyan CBC)' 
            : 'Junior School Competency-Based Education (KICD)';
        }
        if (p.enrolledSubjects && (p.enrolledSubjects.includes('chemistry') || p.enrolledSubjects.includes('physics')) && p.educationStage !== 'Senior School') {
          p.enrolledSubjects = ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'];
        }
      });
    }

    if (data.users) {
      Object.values(data.users).forEach(u => {
        if (u.trial) {
          u.trial.currency = 'KES';
          if (u.trial.priceMonthly === '£20') u.trial.priceMonthly = 'KES 2,500';
        }
      });
    }
`;

content = content.replace("return data;", loadDbMigration + "\n    return data;");

// Update Registration Endpoint to handle Kenyan CBC
const regSearch = "const yearGroup = String(body.yearGroup || 'Year 11');";
const regReplace = `const grade = String(body.grade || body.yearGroup || 'Grade 8');
    const country = String(body.country || 'Kenya');
    const stage = String(body.educationStage || (grade.includes('10') || grade.includes('11') || grade.includes('12') ? 'Senior School' : (grade.includes('PP') ? 'Pre-Primary' : (parseInt(grade.replace(/\\D/g, '')) <= 3 ? 'Lower Primary' : (parseInt(grade.replace(/\\D/g, '')) <= 6 ? 'Upper Primary' : 'Junior School')))));
    const school = String(body.school || 'Greenwood Academy Nairobi');
    const seniorPathway = String(body.seniorPathway || (stage === 'Senior School' ? 'STEM' : ''));
    const yearGroup = grade;`;

content = content.replace(regSearch, regReplace);

const regProfileSearch = `form: \`Form \${yearGroup.replace('Year ', '')}A\`,
      school: body.school || 'Greenwood Secondary',
      academicPathway: 'GCSE Academic Pathway',`;

const regProfileReplace = `form: \`Class \${grade.replace(/\\D/g, '') || '8'}A\`,
      school,
      country,
      currency: 'KES',
      timezone: 'Africa/Nairobi',
      curriculum: 'kenya-cbc',
      educationStage: stage,
      grade,
      seniorPathway,
      academicPathway: stage === 'Senior School'
        ? \`Senior School — \${seniorPathway} Pathway (Kenyan CBC)\`
        : \`Junior School Competency-Based Education (\${grade})\`,`;

content = content.replace(regProfileSearch, regProfileReplace);

// Update registration default enrolled subjects & trial price
content = content.replace("enrolledSubjects: ['maths', 'chemistry', 'physics', 'biology', 'english'],", 
  "enrolledSubjects: stage === 'Senior School' ? (seniorPathway === 'Social Sciences' ? ['maths', 'english', 'kiswahili', 'social-studies'] : ['maths', 'biology', 'chemistry', 'physics']) : ['maths', 'integrated-science', 'pre-technical', 'agriculture', 'kiswahili', 'social-studies'],");

content = content.replace("priceMonthly: '£20',", "priceMonthly: 'KES 2,500',\n        currency: 'KES',\n        note: '14-Day Free Trial. Standard school & family subscription rate KES 2,500/month.',");

// Add /api/curriculum/countries and /api/curriculum/learning-areas endpoints
const curriculumEndpoints = `
  // CURRICULUM COUNTRIES: GET /api/curriculum/countries
  if (req.method === 'GET' && pathname === '/api/curriculum/countries') {
    return sendJson(res, 200, {
      success: true,
      activeCountry: 'KE',
      countries: SUPPORTED_COUNTRIES
    });
  }

  // CURRICULUM LEARNING AREAS: GET /api/curriculum/learning-areas
  if (req.method === 'GET' && pathname === '/api/curriculum/learning-areas') {
    const grade = searchParams.get('grade') || 'Grade 8';
    const pathway = searchParams.get('pathway') || 'STEM';
    const learningAreas = getKenyanLearningAreas(grade, pathway);
    return sendJson(res, 200, {
      success: true,
      country: 'Kenya',
      curriculum: 'Competency-Based Education (KICD)',
      grade,
      pathway,
      learningAreas
    });
  }
`;

content = content.replace("// Environment B: Student Learning Platform", curriculumEndpoints + "\n  // Environment B: Student Learning Platform");

fs.writeFileSync(serverFile, content, 'utf8');
console.log('Successfully updated server.js with Kenyan curriculum architecture!');

// =============================================================================
// MYRO EDUCATION PLATFORM — SINGLE AUTHORITATIVE KENYAN CBC/CBE CONFIGURATION
// Shared across Node.js backend AND Browser frontend (/kenyan_curriculum_config.js)
//
// Primary Authoritative References:
//   - KICD Regular Curriculum Designs (https://kicd.ac.ke/cbc-materials/curriculum-designs/)
//   - KICD Senior School Designs (https://kicd.ac.ke/cbc-materials/curriculum-designs/senior-school-designs/)
//   - Kenya Ministry of Education Senior School Selection Portal (https://selection.education.go.ke/)
// =============================================================================
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MyroCurriculumConfig = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CONFIG_VERSION = 'KICD-CBE-2026.2';

  const OFFICIAL_SOURCES = Object.freeze([
    {
      id: 'kicd_primary_junior',
      name: 'KICD Competency-Based Curriculum Designs (Primary & Junior School)',
      url: 'https://kicd.ac.ke/cbc-materials/curriculum-designs/',
      scope: 'Grades 1–9 Learning Areas, Strands, Sub-Strands & Learning Outcomes'
    },
    {
      id: 'kicd_senior',
      name: 'KICD Senior School Curriculum Designs (Grades 10–12)',
      url: 'https://kicd.ac.ke/cbc-materials/curriculum-designs/senior-school-designs/',
      scope: 'Senior School Core Subjects, 3 Pathways, Tracks & Subject Designs'
    },
    {
      id: 'moe_selection',
      name: 'Ministry of Education Senior School Pathway & Subject Selection Guide',
      url: 'https://selection.education.go.ke/',
      scope: 'Pathway -> Track -> Subject Combination & School Offering Principles'
    }
  ]);

  // ---------------------------------------------------------------------------
  // 1. ONE AUTHORITATIVE GRADE SYSTEM (Grades 1–12)
  // ---------------------------------------------------------------------------
  const EDUCATION_LEVELS = Object.freeze({
    lower_primary: Object.freeze({
      id: 'lower_primary',
      name: 'Lower Primary',
      grades: ['Grade 1', 'Grade 2', 'Grade 3'],
      gradeIds: ['grade_1', 'grade_2', 'grade_3'],
      requiresPathway: false,
      difficultyProfile: 'Foundational recognition, concrete numeracy, early literacy, and guided play.'
    }),
    upper_primary: Object.freeze({
      id: 'upper_primary',
      name: 'Upper Primary',
      grades: ['Grade 4', 'Grade 5', 'Grade 6'],
      gradeIds: ['grade_4', 'grade_5', 'grade_6'],
      requiresPathway: false,
      nationalAssessment: 'KPSEA',
      difficultyProfile: 'Developing conceptual mastery, practical application, multi-step problems, and KPSEA readiness.'
    }),
    junior_school: Object.freeze({
      id: 'junior_school',
      name: 'Junior School',
      grades: ['Grade 7', 'Grade 8', 'Grade 9'],
      gradeIds: ['grade_7', 'grade_8', 'grade_9'],
      requiresPathway: false,
      nationalAssessment: 'KJSEA',
      difficultyProfile: 'Broad-based exploration across 9 rationalized KICD learning areas, reasoning, and KJSEA preparation.'
    }),
    senior_school: Object.freeze({
      id: 'senior_school',
      name: 'Senior School',
      grades: ['Grade 10', 'Grade 11', 'Grade 12'],
      gradeIds: ['grade_10', 'grade_11', 'grade_12'],
      requiresPathway: true,
      nationalAssessment: 'Senior School Exit Assessment',
      difficultyProfile: 'Pathway & track specialisation (4 Compulsory Core + 3 Elective Pathway Subjects) for university, TVET, and career readiness.'
    })
  });

  const GRADES = Object.freeze([
    { id: 'grade_1',  number: 1,  label: 'Grade 1',  educationLevelId: 'lower_primary', educationLevel: 'Lower Primary',  experienceMode: 'explorer',          requiresPathway: false, nationalAssessment: null, progressionStage: 'Lower Primary Foundation' },
    { id: 'grade_2',  number: 2,  label: 'Grade 2',  educationLevelId: 'lower_primary', educationLevel: 'Lower Primary',  experienceMode: 'explorer',          requiresPathway: false, nationalAssessment: null, progressionStage: 'Lower Primary Consolidation' },
    { id: 'grade_3',  number: 3,  label: 'Grade 3',  educationLevelId: 'lower_primary', educationLevel: 'Lower Primary',  experienceMode: 'adventurer',        requiresPathway: false, nationalAssessment: null, progressionStage: 'Lower Primary Transition' },
    { id: 'grade_4',  number: 4,  label: 'Grade 4',  educationLevelId: 'upper_primary', educationLevel: 'Upper Primary',  experienceMode: 'adventurer',        requiresPathway: false, nationalAssessment: null, progressionStage: 'Upper Primary Entry' },
    { id: 'grade_5',  number: 5,  label: 'Grade 5',  educationLevelId: 'upper_primary', educationLevel: 'Upper Primary',  experienceMode: 'adventurer',        requiresPathway: false, nationalAssessment: null, progressionStage: 'Upper Primary Intermediate' },
    { id: 'grade_6',  number: 6,  label: 'Grade 6',  educationLevelId: 'upper_primary', educationLevel: 'Upper Primary',  experienceMode: 'scholar',           requiresPathway: false, nationalAssessment: 'KPSEA', progressionStage: 'Upper Primary Exit & KPSEA' },
    { id: 'grade_7',  number: 7,  label: 'Grade 7',  educationLevelId: 'junior_school', educationLevel: 'Junior School',  experienceMode: 'scholar',           requiresPathway: false, nationalAssessment: null, progressionStage: 'Junior School Entry' },
    { id: 'grade_8',  number: 8,  label: 'Grade 8',  educationLevelId: 'junior_school', educationLevel: 'Junior School',  experienceMode: 'scholar',           requiresPathway: false, nationalAssessment: null, progressionStage: 'Junior School Consolidation' },
    { id: 'grade_9',  number: 9,  label: 'Grade 9',  educationLevelId: 'junior_school', educationLevel: 'Junior School',  experienceMode: 'scholar',           requiresPathway: false, nationalAssessment: 'KJSEA', progressionStage: 'Junior School Exit & Pathway Placement (KJSEA)' },
    { id: 'grade_10', number: 10, label: 'Grade 10', educationLevelId: 'senior_school', educationLevel: 'Senior School',  experienceMode: 'senior_specialist', requiresPathway: true,  nationalAssessment: null, progressionStage: 'Senior School Pathway Foundation' },
    { id: 'grade_11', number: 11, label: 'Grade 11', educationLevelId: 'senior_school', educationLevel: 'Senior School',  experienceMode: 'senior_specialist', requiresPathway: true,  nationalAssessment: null, progressionStage: 'Senior School Specialisation & Application' },
    { id: 'grade_12', number: 12, label: 'Grade 12', educationLevelId: 'senior_school', educationLevel: 'Senior School',  experienceMode: 'senior_specialist', requiresPathway: true,  nationalAssessment: 'Senior School Exit Assessment', progressionStage: 'Senior School Advanced Exit & University/TVET Readiness' }
  ]);

  const SUPPORTED_GRADE_LABELS = Object.freeze(GRADES.map(g => g.label));
  const SUPPORTED_GRADE_IDS = Object.freeze(GRADES.map(g => g.id));
  const GRADE_BY_NUMBER = Object.freeze(Object.fromEntries(GRADES.map(g => [g.number, g])));
  const GRADE_BY_ID = Object.freeze(Object.fromEntries(GRADES.map(g => [g.id, g])));
  const GRADE_BY_LABEL = Object.freeze(Object.fromEntries(GRADES.map(g => [g.label.toLowerCase(), g])));

  function parseGradeNumber(raw) {
    if (raw === null || raw === undefined || raw === '') return null;
    if (typeof raw === 'number' && Number.isInteger(raw)) {
      return (raw >= 1 && raw <= 12) ? raw : null;
    }
    const s = String(raw).trim().toLowerCase();
    // Match exact canonical forms: "12", "grade 12", "grade_12", "grade-12", "g12", "senior grade 12", "grade 12 (senior school)"
    const m = s.match(/^(?:(?:senior|junior|upper|lower)\s+)?(?:grade[\s_-]*|g)?(1[0-2]|[1-9])(?:\b|[\s(—–-].*)?$/i);
    if (m) {
      const n = parseInt(m[1], 10);
      return (n >= 1 && n <= 12) ? n : null;
    }
    return null;
  }

  function normalizeGradeId(raw) {
    const n = parseGradeNumber(raw);
    return n ? `grade_${n}` : null;
  }

  function normalizeGradeLabel(raw) {
    const n = parseGradeNumber(raw);
    return n ? `Grade ${n}` : null;
  }

  function getGradeMeta(raw) {
    const n = parseGradeNumber(raw);
    return n ? GRADE_BY_NUMBER[n] : null;
  }

  function isSupportedGrade(raw) {
    return parseGradeNumber(raw) !== null;
  }

  function isSeniorSchoolGrade(raw) {
    const n = parseGradeNumber(raw);
    return n !== null && n >= 10 && n <= 12;
  }

  function gradesMatch(gradeA, gradeB) {
    const a = parseGradeNumber(gradeA);
    const b = parseGradeNumber(gradeB);
    return a !== null && b !== null && a === b;
  }

  // ---------------------------------------------------------------------------
  // 2. KENYAN CBC PRIMARY & JUNIOR SCHOOL LEARNING AREAS (RATIONALIZED KICD)
  // ---------------------------------------------------------------------------
  const PRIMARY_JUNIOR_SUBJECTS = Object.freeze({
    lower_primary: [
      'Mathematical Activities', 'Mathematics', 'English Language Activities', 'English',
      'Kiswahili Language Activities', 'Kiswahili', 'Kenya Sign Language (KSL)',
      'Environmental Activities', 'Creative Activities', 'Religious Education',
      'Christian Religious Education', 'Islamic Religious Education', 'Hindu Religious Education',
      'Indigenous Language Activities', 'Core CBC'
    ],
    upper_primary: [
      'Mathematics', 'English', 'Kiswahili', 'Kenya Sign Language (KSL)',
      'Science and Technology', 'Science & Technology', 'Agriculture and Nutrition', 'Agriculture & Nutrition',
      'Social Studies', 'Creative Arts', 'Creative Activities', 'Religious Education',
      'Christian Religious Education', 'Islamic Religious Education', 'Hindu Religious Education',
      'KPSEA Preparation', 'Core CBC'
    ],
    junior_school: [
      'Mathematics', 'English', 'Kiswahili', 'Kiswahili Sanifu', 'Kiswahili & Fasihi', 'Kenya Sign Language (KSL)',
      'Integrated Science', 'Pre-Technical Studies', 'Agriculture & Nutrition', 'Agriculture and Nutrition',
      'Social Studies', 'Social Studies & Citizenship', 'Creative Arts and Sports', 'Creative Arts & Sports',
      'Religious Education', 'Christian Religious Education', 'Islamic Religious Education', 'Hindu Religious Education',
      'KJSEA Preparation', 'Core CBC'
    ]
  });

  // ---------------------------------------------------------------------------
  // 3. KENYAN SENIOR SCHOOL PATHWAYS, OFFICIAL TRACKS & COMPLETE SUBJECT CATALOG
  //    Aligned to KICD Senior School Designs & MoE selection.education.go.ke
  //    Load: 4 Compulsory Core + 3 Elective Pathway Subjects = 7 Examinable Subjects
  // ---------------------------------------------------------------------------
  const SENIOR_COMPULSORY_CORE = Object.freeze([
    { id: 'ss-core-english', name: 'English', shortCode: 'ENG', compulsory: true, trackId: 'core', pathwayId: 'core', contentStatus: 'curated_lessons_and_bank', sourceRef: 'KICD Senior School Compulsory Core Design (Grades 10–12)' },
    { id: 'ss-core-kiswahili', name: 'Kiswahili', shortCode: 'KIS', compulsory: true, alternativeName: 'Kenya Sign Language (KSL)', trackId: 'core', pathwayId: 'core', contentStatus: 'curated_lessons_and_bank', sourceRef: 'KICD Senior School Compulsory Core Design (Grades 10–12)' },
    { id: 'ss-core-math', name: 'Core Mathematics', shortCode: 'MAT-C', compulsory: true, note: 'Mandatory for STEM pathway; optional upgrade for eligible non-STEM learners; Essential Mathematics taken by non-STEM learners.', alternativeName: 'Essential Mathematics', trackId: 'core', pathwayId: 'core', contentStatus: 'curated_lessons_and_bank', sourceRef: 'KICD Senior School Mathematics Design (Core & Essential Options)' },
    { id: 'ss-core-csl', name: 'Community Service Learning (CSL)', shortCode: 'CSL', compulsory: true, trackId: 'core', pathwayId: 'core', contentStatus: 'curated_lessons_and_bank', sourceRef: 'KICD Senior School Community Service Learning Framework' }
  ]);

  const SENIOR_PATHWAYS = Object.freeze([
    {
      id: 'stem',
      name: 'STEM',
      fullName: 'Science, Technology, Engineering and Mathematics (STEM)',
      description: 'Prepares learners for pure sciences, medicine, engineering, computing, agriculture, architecture, and applied technical professions.',
      tracks: [
        {
          id: 'pure_sciences',
          name: 'Pure Sciences',
          description: 'Core natural sciences and advanced mathematical foundations.',
          subjects: ['Core Mathematics', 'Advanced Mathematics', 'Biology', 'Chemistry', 'Physics', 'General Science']
        },
        {
          id: 'applied_sciences',
          name: 'Applied Sciences',
          description: 'Applied computing, agricultural science, and home/consumer sciences.',
          subjects: ['Agriculture', 'Computer Studies', 'Home Science']
        },
        {
          id: 'technical_studies',
          name: 'Technical Studies',
          description: 'Hands-on engineering and artisan/TVET-linked technical specialisations (offered subject to school workshops).',
          subjects: ['Aviation Technology', 'Building and Construction', 'Electrical Technology (Electricity)', 'Metalwork', 'Power Mechanics', 'Wood Technology (Woodwork)', 'Marine and Fisheries Technology', 'Media Technology']
        },
        {
          id: 'careers_technology_studies',
          name: 'Careers and Technology Studies',
          description: 'Career-oriented digital, technical, and applied technology pathways linking to TVET and industry.',
          subjects: ['Computer Studies', 'Electrical Technology (Electricity)', 'Building and Construction', 'Media Technology', 'Agriculture', 'Home Science']
        }
      ]
    },
    {
      id: 'social_sciences',
      name: 'Social Sciences',
      fullName: 'Social Sciences',
      description: 'Prepares learners for law, governance, economics, commerce, diplomacy, journalism, education, and linguistics.',
      tracks: [
        {
          id: 'languages_literature',
          name: 'Languages and Literature',
          description: 'Literary analysis, Kenyan & indigenous languages, and international foreign languages.',
          subjects: ['Literature in English', 'Fasihi ya Kiswahili', 'Indigenous Languages', 'Kenya Sign Language (Advanced)', 'Arabic', 'French', 'German', 'Mandarin Chinese']
        },
        {
          id: 'humanities_business',
          name: 'Humanities and Business Studies',
          description: 'Governance, geography, commerce, economics, and religious studies.',
          subjects: ['History and Citizenship', 'Geography', 'Business Studies', 'Economics and Entrepreneurship', 'Christian Religious Education (CRE)', 'Islamic Religious Education (IRE)', 'Hindu Religious Education (HRE)']
        }
      ]
    },
    {
      id: 'arts_sports',
      name: 'Arts & Sports Science',
      fullName: 'Arts & Sports Science',
      description: 'Develops creative economy, fine & visual arts, performing arts, athletics, coaching, and sports management careers.',
      tracks: [
        {
          id: 'arts',
          name: 'Arts (Integrated)',
          description: 'Broad creative expression combining visual and performing arts foundations.',
          subjects: ['Fine Arts', 'Music and Dance', 'Theatre and Film']
        },
        {
          id: 'visual_arts',
          name: 'Visual Arts',
          description: 'Studio fine arts, illustration, design, sculpture, and visual craft.',
          subjects: ['Fine Arts']
        },
        {
          id: 'performing_arts',
          name: 'Performing Arts',
          description: 'Music performance, choreography, theatre production, and film.',
          subjects: ['Music and Dance', 'Theatre and Film']
        },
        {
          id: 'sports_science',
          name: 'Sports Science',
          description: 'Exercise physiology, sports nutrition, coaching, officiating, and recreation management.',
          subjects: ['Sports and Recreation']
        }
      ]
    }
  ]);

  // Complete Senior School Subject Catalog with honest verification & content depth status
  const SENIOR_SUBJECT_CATALOG = Object.freeze([
    // Compulsory Core (Grades 10, 11, 12)
    { id: 'ss-eng', name: 'English', pathwayId: 'core', trackIds: ['core'], compulsory: true, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-kis', name: 'Kiswahili', pathwayId: 'core', trackIds: ['core'], compulsory: true, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-csl', name: 'Community Service Learning (CSL)', pathwayId: 'core', trackIds: ['core'], compulsory: true, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-core-mat', name: 'Core Mathematics', pathwayId: 'core', trackIds: ['core', 'pure_sciences'], compulsory: true, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-ess-mat', name: 'Essential Mathematics', pathwayId: 'core', trackIds: ['core'], compulsory: false, note: 'Core maths alternative for non-STEM pathways', contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    // STEM — Pure Sciences
    { id: 'ss-adv-mat', name: 'Advanced Mathematics', pathwayId: 'stem', trackIds: ['pure_sciences'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-bio', name: 'Biology', pathwayId: 'stem', trackIds: ['pure_sciences'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-chem', name: 'Chemistry', pathwayId: 'stem', trackIds: ['pure_sciences'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-phy', name: 'Physics', pathwayId: 'stem', trackIds: ['pure_sciences'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-gsci', name: 'General Science', pathwayId: 'stem', trackIds: ['pure_sciences'], compulsory: false, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    // STEM — Applied Sciences
    { id: 'ss-agri', name: 'Agriculture', pathwayId: 'stem', trackIds: ['applied_sciences', 'careers_technology_studies'], compulsory: false, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-comp', name: 'Computer Studies', pathwayId: 'stem', trackIds: ['applied_sciences', 'careers_technology_studies'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-hsci', name: 'Home Science', pathwayId: 'stem', trackIds: ['applied_sciences', 'careers_technology_studies'], compulsory: false, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    // STEM — Technical & CTS (school facility dependent)
    { id: 'ss-avia', name: 'Aviation Technology', pathwayId: 'stem', trackIds: ['technical_studies'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-bldg', name: 'Building and Construction', pathwayId: 'stem', trackIds: ['technical_studies', 'careers_technology_studies'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-elec', name: 'Electrical Technology (Electricity)', pathwayId: 'stem', trackIds: ['technical_studies', 'careers_technology_studies'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-metl', name: 'Metalwork', pathwayId: 'stem', trackIds: ['technical_studies'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-pmec', name: 'Power Mechanics', pathwayId: 'stem', trackIds: ['technical_studies'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-wood', name: 'Wood Technology (Woodwork)', pathwayId: 'stem', trackIds: ['technical_studies'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-mari', name: 'Marine and Fisheries Technology', pathwayId: 'stem', trackIds: ['technical_studies'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-medi', name: 'Media Technology', pathwayId: 'stem', trackIds: ['technical_studies', 'careers_technology_studies'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    // Social Sciences — Languages & Literature
    { id: 'ss-lit', name: 'Literature in English', pathwayId: 'social_sciences', trackIds: ['languages_literature'], compulsory: false, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-fas', name: 'Fasihi ya Kiswahili', pathwayId: 'social_sciences', trackIds: ['languages_literature'], compulsory: false, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-indg', name: 'Indigenous Languages', pathwayId: 'social_sciences', trackIds: ['languages_literature'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-ksl', name: 'Kenya Sign Language (Advanced)', pathwayId: 'social_sciences', trackIds: ['languages_literature'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-arab', name: 'Arabic', pathwayId: 'social_sciences', trackIds: ['languages_literature'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-fren', name: 'French', pathwayId: 'social_sciences', trackIds: ['languages_literature'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-germ', name: 'German', pathwayId: 'social_sciences', trackIds: ['languages_literature'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-mand', name: 'Mandarin Chinese', pathwayId: 'social_sciences', trackIds: ['languages_literature'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    // Social Sciences — Humanities & Business Studies
    { id: 'ss-hist', name: 'History and Citizenship', pathwayId: 'social_sciences', trackIds: ['humanities_business'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-geog', name: 'Geography', pathwayId: 'social_sciences', trackIds: ['humanities_business'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-busi', name: 'Business Studies', pathwayId: 'social_sciences', trackIds: ['humanities_business'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-econ', name: 'Economics and Entrepreneurship', pathwayId: 'social_sciences', trackIds: ['humanities_business'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-cre', name: 'Christian Religious Education (CRE)', pathwayId: 'social_sciences', trackIds: ['humanities_business'], compulsory: false, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-ire', name: 'Islamic Religious Education (IRE)', pathwayId: 'social_sciences', trackIds: ['humanities_business'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-hre', name: 'Hindu Religious Education (HRE)', pathwayId: 'social_sciences', trackIds: ['humanities_business'], compulsory: false, schoolSpecific: true, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    // Arts & Sports Science
    { id: 'ss-fine', name: 'Fine Arts', pathwayId: 'arts_sports', trackIds: ['arts', 'visual_arts'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-musc', name: 'Music and Dance', pathwayId: 'arts_sports', trackIds: ['arts', 'performing_arts'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-thtr', name: 'Theatre and Film', pathwayId: 'arts_sports', trackIds: ['arts', 'performing_arts'], compulsory: false, contentStatus: 'catalog_verified_bank_expanding', verificationStatus: 'kicd_moe_catalog_verified' },
    { id: 'ss-sprt', name: 'Sports and Recreation', pathwayId: 'arts_sports', trackIds: ['sports_science'], compulsory: false, contentStatus: 'curated_lessons_and_bank', verificationStatus: 'kicd_moe_catalog_verified' }
  ]);

  // Reference Subject Combinations (3 Electives + 4 Compulsory Core = 7 Examinable Subjects)
  // Clearly distinguishes general KICD/MoE pathway structures from school-specific availability!
  const APPROVED_SUBJECT_COMBINATIONS = Object.freeze([
    { code: 'STEM-PS-01', pathwayId: 'stem', trackId: 'pure_sciences', label: 'Biology + Chemistry + Physics (Medicine / Health / Pure Sciences)', electives: ['Biology', 'Chemistry', 'Physics'], coreMath: 'Core Mathematics', schoolAvailabilityNote: 'Widely offered in STEM Senior Schools.' },
    { code: 'STEM-PS-02', pathwayId: 'stem', trackId: 'pure_sciences', label: 'Physics + Chemistry + Computer Studies (Engineering / Computing)', electives: ['Physics', 'Chemistry', 'Computer Studies'], coreMath: 'Core Mathematics', schoolAvailabilityNote: 'Requires Senior School computer laboratory.' },
    { code: 'STEM-AS-01', pathwayId: 'stem', trackId: 'applied_sciences', label: 'Biology + Chemistry + Agriculture (Agribusiness / Veterinary)', electives: ['Biology', 'Chemistry', 'Agriculture'], coreMath: 'Core Mathematics', schoolAvailabilityNote: 'Widely offered in schools with Agriculture facilities.' },
    { code: 'STEM-AS-02', pathwayId: 'stem', trackId: 'applied_sciences', label: 'Biology + Chemistry + Home Science (Nutrition / Food Science)', electives: ['Biology', 'Chemistry', 'Home Science'], coreMath: 'Core Mathematics', schoolAvailabilityNote: 'Offered in schools equipped with Home Science laboratories.' },
    { code: 'STEM-TS-01', pathwayId: 'stem', trackId: 'technical_studies', label: 'Physics + Computer Studies + Electrical Technology', electives: ['Physics', 'Computer Studies', 'Electrical Technology (Electricity)'], coreMath: 'Core Mathematics', schoolAvailabilityNote: 'Offered in designated Technical Senior Schools only.' },
    { code: 'STEM-TS-02', pathwayId: 'stem', trackId: 'technical_studies', label: 'Physics + Chemistry + Building and Construction', electives: ['Physics', 'Chemistry', 'Building and Construction'], coreMath: 'Core Mathematics', schoolAvailabilityNote: 'Offered in designated Technical Senior Schools only.' },
    { code: 'SOC-HB-01', pathwayId: 'social_sciences', trackId: 'humanities_business', label: 'History and Citizenship + Geography + Business Studies', electives: ['History and Citizenship', 'Geography', 'Business Studies'], coreMath: 'Essential Mathematics', schoolAvailabilityNote: 'Widely offered across Social Sciences Senior Schools.' },
    { code: 'SOC-HB-02', pathwayId: 'social_sciences', trackId: 'humanities_business', label: 'Business Studies + Economics and Entrepreneurship + Geography', electives: ['Business Studies', 'Economics and Entrepreneurship', 'Geography'], coreMath: 'Core Mathematics', schoolAvailabilityNote: 'Widely offered across Social Sciences Senior Schools.' },
    { code: 'SOC-HB-03', pathwayId: 'social_sciences', trackId: 'humanities_business', label: 'History and Citizenship + Geography + Religious Education (CRE/IRE/HRE)', electives: ['History and Citizenship', 'Geography', 'Christian Religious Education (CRE)'], coreMath: 'Essential Mathematics', schoolAvailabilityNote: 'CRE/IRE/HRE offering depends on school staffing.' },
    { code: 'SOC-LL-01', pathwayId: 'social_sciences', trackId: 'languages_literature', label: 'Literature in English + Fasihi ya Kiswahili + History and Citizenship', electives: ['Literature in English', 'Fasihi ya Kiswahili', 'History and Citizenship'], coreMath: 'Essential Mathematics', schoolAvailabilityNote: 'Widely offered in Languages & Literature tracks.' },
    { code: 'SOC-LL-02', pathwayId: 'social_sciences', trackId: 'languages_literature', label: 'Literature in English + French + Business Studies', electives: ['Literature in English', 'French', 'Business Studies'], coreMath: 'Essential Mathematics', schoolAvailabilityNote: 'Foreign languages (French/German/Arabic/Mandarin) depend on school availability.' },
    { code: 'ART-VA-01', pathwayId: 'arts_sports', trackId: 'visual_arts', label: 'Fine Arts + Business Studies + Computer Studies', electives: ['Fine Arts', 'Business Studies', 'Computer Studies'], coreMath: 'Essential Mathematics', schoolAvailabilityNote: 'Offered in schools with Art & Design studios.' },
    { code: 'ART-PA-01', pathwayId: 'arts_sports', trackId: 'performing_arts', label: 'Music and Dance + Theatre and Film + Literature in English', electives: ['Music and Dance', 'Theatre and Film', 'Literature in English'], coreMath: 'Essential Mathematics', schoolAvailabilityNote: 'Offered in schools with Performing Arts programmes.' },
    { code: 'ART-SS-01', pathwayId: 'arts_sports', trackId: 'sports_science', label: 'Sports and Recreation + Biology + Home Science', electives: ['Sports and Recreation', 'Biology', 'Home Science'], coreMath: 'Essential Mathematics', schoolAvailabilityNote: 'Offered in Senior Schools with Sports Science facilities.' }
  ]);

  function normalizePathwayId(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return null;
    if (s.includes('stem') || s.includes('science') && !s.includes('social') && !s.includes('sport')) return 'stem';
    if (s.includes('social')) return 'social_sciences';
    if (s.includes('art') || s.includes('sport')) return 'arts_sports';
    return null;
  }

  function getPathwayObject(raw) {
    const pid = normalizePathwayId(raw);
    return SENIOR_PATHWAYS.find(p => p.id === pid) || null;
  }

  function getTracksForPathway(pathway) {
    const pObj = getPathwayObject(pathway);
    return pObj ? pObj.tracks : [];
  }

  function getSeniorSubjects({ pathway = null, trackId = null, includeCore = true } = {}) {
    const pid = pathway ? normalizePathwayId(pathway) : null;
    const tid = trackId ? String(trackId).trim().toLowerCase() : null;
    return SENIOR_SUBJECT_CATALOG.filter(s => {
      if (s.pathwayId === 'core') return includeCore;
      if (pid && s.pathwayId !== pid) return false;
      if (tid && tid !== 'all' && !(s.trackIds || []).includes(tid)) return false;
      return true;
    });
  }

  function getCombinationsForPathway(pathway, trackId = null) {
    const pid = pathway ? normalizePathwayId(pathway) : null;
    const tid = trackId ? String(trackId).trim().toLowerCase() : null;
    return APPROVED_SUBJECT_COMBINATIONS.filter(c => {
      if (pid && c.pathwayId !== pid) return false;
      if (tid && tid !== 'all' && c.trackId !== tid) return false;
      return true;
    });
  }

  /**
   * Central subject-to-grade validation (Phase 4 & Phase 8).
   * Prevents assigning invalid subjects (e.g. Grade 12 Physics in Grade 2 or nonsense subjects).
   */
  function validateSubjectForGrade(grade, subject, pathway = null) {
    const meta = getGradeMeta(grade);
    if (!meta) {
      return { valid: false, error: `Unsupported grade "${grade}". Myro supports Kenyan CBC Grades 1 through 12.` };
    }
    const cleanSub = String(subject || '').trim();
    if (!cleanSub) {
      return { valid: false, error: 'A valid curriculum subject / learning area is required.' };
    }
    const subLower = cleanSub.toLowerCase();

    if (meta.educationLevelId === 'senior_school') {
      // Allow all official Senior School Core + Pathway subjects (plus grade-suffixed labels from curriculum_data.js)
      const validSeniorNames = SENIOR_SUBJECT_CATALOG.map(s => s.name.toLowerCase());
      const seniorAliases = [
        'mathematics', 'core & advanced mathematics', 'advanced & core mathematics',
        'computer studies & ict', 'computer science & systems', 'performing arts & music',
        'sports science & physical education', 'fine art and design', 'history, governance & diplomacy',
        'economics & strategic management', 'economics & entrepreneurship', 'english & critical analysis',
        'kiswahili kipevu na fasihi', 'community service learning', 'csl', 'core cbc', 'all'
      ];
      const matched = validSeniorNames.some(n => subLower === n || subLower.includes(n) || n.includes(subLower)) ||
        seniorAliases.some(a => subLower.includes(a));
      if (!matched) {
        return {
          valid: false,
          error: `"${cleanSub}" is not a recognised KICD Senior School subject for ${meta.label}. Select an official Core or Pathway subject.`
        };
      }
      return { valid: true, grade: meta.label, gradeId: meta.id, educationLevel: meta.educationLevel, subject: cleanSub };
    }

    // Grades 1–9 validation against rationalized KICD Primary / Junior School areas
    const allowedList = PRIMARY_JUNIOR_SUBJECTS[meta.educationLevelId] || [];
    const seniorOnlyTerms = ['physics', 'chemistry', 'biology', 'aviation', 'metalwork', 'power mechanics', 'marine', 'mandarin', 'economics', 'theatre and film', 'calculus', 'quantum'];
    if (seniorOnlyTerms.some(t => subLower.includes(t))) {
      return {
        valid: false,
        error: `"${cleanSub}" is a Senior School (Grades 10–12) subject and cannot be assigned to ${meta.label} (${meta.educationLevel}).`
      };
    }
    const matched = allowedList.some(a => {
      const al = a.toLowerCase();
      return subLower === al || subLower.includes(al) || al.includes(subLower);
    });
    if (!matched) {
      return {
        valid: false,
        error: `"${cleanSub}" is not a valid KICD ${meta.educationLevel} learning area for ${meta.label}.`
      };
    }
    return { valid: true, grade: meta.label, gradeId: meta.id, educationLevel: meta.educationLevel, subject: cleanSub };
  }

  return {
    CONFIG_VERSION,
    OFFICIAL_SOURCES,
    EDUCATION_LEVELS,
    GRADES,
    SUPPORTED_GRADE_LABELS,
    SUPPORTED_GRADE_IDS,
    GRADE_BY_NUMBER,
    GRADE_BY_ID,
    GRADE_BY_LABEL,
    PRIMARY_JUNIOR_SUBJECTS,
    SENIOR_COMPULSORY_CORE,
    SENIOR_PATHWAYS,
    SENIOR_SUBJECT_CATALOG,
    APPROVED_SUBJECT_COMBINATIONS,
    parseGradeNumber,
    normalizeGradeId,
    normalizeGradeLabel,
    getGradeMeta,
    isSupportedGrade,
    isSeniorSchoolGrade,
    gradesMatch,
    normalizePathwayId,
    getPathwayObject,
    getTracksForPathway,
    getSeniorSubjects,
    getCombinationsForPathway,
    validateSubjectForGrade
  };
});

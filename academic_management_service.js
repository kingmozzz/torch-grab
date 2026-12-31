// =============================================================================
// TORCH GRAB — ADVANCED SCHOOL ACADEMIC MANAGEMENT SERVICE
// Unified authoritative SQLite WAL engine powering:
//   1. Examination & Results Management (creation, timetable conflict checks,
//      marks entry, CSV bulk import, draft -> submit -> approve/return -> publish,
//      post-publication audited amendments).
//   2. Automated Kenyan CBC (Grades 1-12) Report Card Generation & Weighting.
//   3. Central Student Academic Records, Historical Progression, Early Support
//      Indicators, Teacher Interventions & School Academic Insights.
// Zero fake data. Strict server-side school/class/student/parent isolation.
// =============================================================================

const crypto = require('crypto');
const assessmentDb = require('./assessment_db');
const platformConfig = require('./platform_config');
const kenyanCurriculumConfig = require('./kenyan_curriculum_config');

const EXAM_TYPES = Object.freeze({
  end_of_term: { id: 'end_of_term', label: 'End-of-Term Examination', defaultCategory: 'exam' },
  midterm: { id: 'midterm', label: 'Midterm Examination', defaultCategory: 'exam' },
  end_of_year: { id: 'end_of_year', label: 'End-of-Year Examination', defaultCategory: 'exam' },
  continuous_assessment: { id: 'continuous_assessment', label: 'Continuous Assessment (CAT)', defaultCategory: 'continuous_assessment' },
  subject_test: { id: 'subject_test', label: 'Subject-Specific Test', defaultCategory: 'continuous_assessment' },
  practical: { id: 'practical', label: 'Practical Assessment', defaultCategory: 'continuous_assessment' },
  school_assessment: { id: 'school_assessment', label: 'School-Created Assessment', defaultCategory: 'continuous_assessment' }
});

const VALID_TERMS = Object.freeze(['Term 1', 'Term 2', 'Term 3']);
const VALID_RESULT_STATUSES = Object.freeze([
  'not_marked', 'draft', 'submitted', 'absent', 'exempted',
  'pending_verification', 'returned', 'approved', 'published'
]);

const DEFAULT_PERFORMANCE_BANDS = Object.freeze([
  { code: 'EE', label: 'Exceeding Expectations', minPct: 80, maxPct: 100, descriptor: 'Consistently demonstrates thorough mastery and applies concepts independently.' },
  { code: 'ME', label: 'Meeting Expectations', minPct: 65, maxPct: 79.99, descriptor: 'Demonstrates solid understanding of core grade-level competencies.' },
  { code: 'AE', label: 'Approaching Expectations', minPct: 50, maxPct: 64.99, descriptor: 'Shows developing understanding and benefits from targeted guided practice.' },
  { code: 'BE', label: 'Below Expectations', minPct: 0, maxPct: 49.99, descriptor: 'Requires structured foundational support and follow-up intervention.' }
]);

let _schemaReady = false;

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
}

function roundNum(val, decimals = 2) {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return null;
  const factor = Math.pow(10, decimals);
  return Math.round((Number(val) + Number.EPSILON) * factor) / factor;
}

function parseJsonSafe(raw, fallback) {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch (_e) {
    return fallback;
  }
}

function initAcademicSchema() {
  if (_schemaReady) return assessmentDb.getDb();
  const db = assessmentDb.getDb();

  db.exec(`
    -- 1. Configurable School Academic & Grading Policies (School-defined — never falsely labelled universal KICD law)
    CREATE TABLE IF NOT EXISTS school_academic_policies (
      school_id TEXT PRIMARY KEY,
      ca_weight REAL NOT NULL DEFAULT 0.40,
      exam_weight REAL NOT NULL DEFAULT 0.60,
      absent_counts_as_zero INTEGER NOT NULL DEFAULT 0,
      rounding_decimals INTEGER NOT NULL DEFAULT 2,
      support_low_score_threshold REAL NOT NULL DEFAULT 50.0,
      support_decline_drop_threshold REAL NOT NULL DEFAULT 10.0,
      performance_bands_json TEXT NOT NULL,
      require_signatures INTEGER NOT NULL DEFAULT 1,
      policy_note TEXT DEFAULT 'School-configured assessment weighting and performance scale aligned with Kenyan CBC reporting.',
      updated_by TEXT,
      updated_at TEXT NOT NULL
    );

    -- 2. Examinations & Timetable Schedules
    CREATE TABLE IF NOT EXISTS school_examinations (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      name TEXT NOT NULL,
      academic_year INTEGER NOT NULL,
      academic_term TEXT NOT NULL,
      exam_type TEXT NOT NULL,
      assessment_category TEXT NOT NULL DEFAULT 'exam',
      grade TEXT NOT NULL,
      education_stage TEXT NOT NULL,
      pathway TEXT,
      class_id TEXT NOT NULL,
      class_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      max_marks REAL NOT NULL,
      passing_threshold REAL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      schedule_date TEXT,
      start_time TEXT,
      end_time TEXT,
      venue TEXT DEFAULT '',
      instructions TEXT DEFAULT '',
      assigned_teacher_user_id TEXT,
      assigned_teacher_username TEXT,
      assigned_teacher_name TEXT,
      status TEXT NOT NULL DEFAULT 'scheduled',
      results_workflow_status TEXT NOT NULL DEFAULT 'open',
      allow_parent_visibility INTEGER NOT NULL DEFAULT 1,
      allow_student_visibility INTEGER NOT NULL DEFAULT 1,
      created_by_user_id TEXT,
      created_by_name TEXT,
      created_by_role TEXT,
      submitted_at TEXT,
      submitted_by TEXT,
      reviewed_at TEXT,
      reviewed_by TEXT,
      review_notes TEXT DEFAULT '',
      published_at TEXT,
      published_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_exams_school_term ON school_examinations(school_id, academic_year, academic_term);
    CREATE INDEX IF NOT EXISTS idx_exams_school_class ON school_examinations(school_id, class_id, status);
    CREATE INDEX IF NOT EXISTS idx_exams_school_teacher ON school_examinations(school_id, assigned_teacher_username);
    CREATE INDEX IF NOT EXISTS idx_exams_schedule ON school_examinations(school_id, schedule_date, start_time, end_time);

    -- 3. Authoritative Examination Marks / Results (1 unique row per student per exam)
    CREATE TABLE IF NOT EXISTS exam_results (
      id TEXT PRIMARY KEY,
      exam_id TEXT NOT NULL REFERENCES school_examinations(id),
      school_id TEXT NOT NULL,
      academic_year INTEGER NOT NULL,
      academic_term TEXT NOT NULL,
      grade TEXT NOT NULL,
      class_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      student_user_id TEXT NOT NULL,
      student_username TEXT NOT NULL,
      student_name TEXT NOT NULL,
      admission_number TEXT DEFAULT '',
      marks_obtained REAL,
      max_marks REAL NOT NULL,
      percentage REAL,
      performance_level_code TEXT,
      performance_level_label TEXT,
      status TEXT NOT NULL DEFAULT 'not_marked',
      teacher_comment TEXT DEFAULT '',
      entered_by_user_id TEXT,
      entered_by_name TEXT,
      submitted_at TEXT,
      approved_at TEXT,
      approved_by TEXT,
      published_at TEXT,
      published_by TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(exam_id, student_user_id)
    );
    CREATE INDEX IF NOT EXISTS idx_results_school_student ON exam_results(school_id, student_user_id, academic_year, academic_term);
    CREATE INDEX IF NOT EXISTS idx_results_exam_status ON exam_results(exam_id, status);
    CREATE INDEX IF NOT EXISTS idx_results_student_username ON exam_results(student_username, status);

    -- 4. Post-Approval / Post-Publication Immutable Amendment Audit Trail
    CREATE TABLE IF NOT EXISTS exam_result_amendments (
      id TEXT PRIMARY KEY,
      result_id TEXT NOT NULL REFERENCES exam_results(id),
      exam_id TEXT NOT NULL,
      school_id TEXT NOT NULL,
      student_user_id TEXT NOT NULL,
      original_marks REAL,
      updated_marks REAL,
      original_percentage REAL,
      updated_percentage REAL,
      original_status TEXT,
      updated_status TEXT,
      reason TEXT NOT NULL,
      requested_by_user_id TEXT,
      requested_by_name TEXT,
      requested_by_role TEXT,
      approved_by_user_id TEXT,
      approved_by_name TEXT,
      status TEXT NOT NULL DEFAULT 'approved',
      created_at TEXT NOT NULL,
      resolved_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_amendments_exam ON exam_result_amendments(exam_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_amendments_school ON exam_result_amendments(school_id, created_at DESC);

    -- 5. Examination Workflow Approval History
    CREATE TABLE IF NOT EXISTS exam_approval_history (
      id TEXT PRIMARY KEY,
      exam_id TEXT NOT NULL,
      school_id TEXT NOT NULL,
      action TEXT NOT NULL,
      actor_user_id TEXT,
      actor_name TEXT,
      actor_role TEXT,
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_exam_history_exam ON exam_approval_history(exam_id, created_at DESC);

    -- 6. Automated Term Report Cards (1 unique record per student per school per academic year & term)
    CREATE TABLE IF NOT EXISTS student_report_cards (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      school_name TEXT NOT NULL,
      student_user_id TEXT NOT NULL,
      student_username TEXT NOT NULL,
      student_name TEXT NOT NULL,
      admission_number TEXT DEFAULT '',
      grade TEXT NOT NULL,
      education_stage TEXT NOT NULL,
      pathway TEXT,
      class_id TEXT,
      class_name TEXT,
      academic_year INTEGER NOT NULL,
      academic_term TEXT NOT NULL,
      completeness_status TEXT NOT NULL DEFAULT 'incomplete',
      missing_items_json TEXT NOT NULL DEFAULT '[]',
      subjects_json TEXT NOT NULL DEFAULT '[]',
      overall_average REAL,
      overall_performance_code TEXT,
      overall_performance_label TEXT,
      total_marks_obtained REAL,
      total_max_marks REAL,
      attendance_summary_json TEXT NOT NULL DEFAULT '{}',
      strengths_json TEXT NOT NULL DEFAULT '[]',
      improvement_areas_json TEXT NOT NULL DEFAULT '[]',
      teacher_overall_comment TEXT DEFAULT '',
      headteacher_comment TEXT DEFAULT '',
      next_steps TEXT DEFAULT '',
      grading_policy_snapshot_json TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'draft',
      needs_refresh INTEGER NOT NULL DEFAULT 0,
      generated_by_user_id TEXT,
      generated_by_name TEXT,
      generated_at TEXT NOT NULL,
      approved_by_user_id TEXT,
      approved_by_name TEXT,
      approved_at TEXT,
      published_by_user_id TEXT,
      published_by_name TEXT,
      published_at TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(school_id, student_user_id, academic_year, academic_term)
    );
    CREATE INDEX IF NOT EXISTS idx_rc_school_term ON student_report_cards(school_id, academic_year, academic_term, status);
    CREATE INDEX IF NOT EXISTS idx_rc_student ON student_report_cards(student_user_id, academic_year, academic_term);
    CREATE INDEX IF NOT EXISTS idx_rc_username ON student_report_cards(student_username, status);

    -- 7. Report Card Lifecycle Audit Trail
    CREATE TABLE IF NOT EXISTS report_card_history (
      id TEXT PRIMARY KEY,
      report_card_id TEXT NOT NULL,
      school_id TEXT NOT NULL,
      action TEXT NOT NULL,
      actor_user_id TEXT,
      actor_name TEXT,
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_rc_history ON report_card_history(report_card_id, created_at DESC);

    -- 8. Early Academic Support Interventions & Follow-Up Notes
    CREATE TABLE IF NOT EXISTS student_support_interventions (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      student_user_id TEXT NOT NULL,
      student_username TEXT NOT NULL,
      student_name TEXT NOT NULL,
      grade TEXT,
      class_id TEXT,
      subject TEXT,
      academic_year INTEGER,
      academic_term TEXT,
      trigger_reason TEXT NOT NULL,
      recommendation TEXT NOT NULL,
      intervention_plan TEXT DEFAULT '',
      follow_up_notes TEXT DEFAULT '',
      review_date TEXT,
      progress_after_intervention TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      created_by_user_id TEXT,
      created_by_name TEXT,
      created_by_role TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_interventions_school_student ON student_support_interventions(school_id, student_user_id, status);

    -- 9. Historical Academic Progression Snapshots (Preserves multi-year & multi-grade history)
    CREATE TABLE IF NOT EXISTS student_academic_snapshots (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      student_user_id TEXT NOT NULL,
      academic_year INTEGER NOT NULL,
      academic_term TEXT NOT NULL,
      grade TEXT NOT NULL,
      class_id TEXT,
      class_name TEXT,
      overall_average REAL,
      subjects_completed INTEGER DEFAULT 0,
      homework_completion_rate REAL,
      snapshot_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(school_id, student_user_id, academic_year, academic_term)
    );
    CREATE INDEX IF NOT EXISTS idx_snapshots_student ON student_academic_snapshots(student_user_id, academic_year DESC, academic_term DESC);
  `);

  _schemaReady = true;
  return db;
}

// =============================================================================
// SCHOOL GRADING POLICY & CBC CURRICULUM HELPERS
// =============================================================================

function getSchoolAcademicPolicy(schoolId) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const row = sId ? db.prepare('SELECT * FROM school_academic_policies WHERE school_id = ?').get(sId) : null;
  if (!row) {
    return {
      schoolId: sId,
      caWeight: 0.40,
      examWeight: 0.60,
      absentCountsAsZero: false,
      roundingDecimals: 2,
      supportLowScoreThreshold: 50.0,
      supportDeclineDropThreshold: 10.0,
      performanceBands: DEFAULT_PERFORMANCE_BANDS.map(b => ({ ...b })),
      requireSignatures: true,
      policyNote: 'School-configured assessment weighting (40% Continuous Assessment / 60% End-of-Term Examination) and performance scale aligned with Kenyan CBC reporting.',
      isDefaultPolicy: true,
      updatedBy: null,
      updatedAt: null
    };
  }
  const bands = parseJsonSafe(row.performance_bands_json, DEFAULT_PERFORMANCE_BANDS);
  return {
    schoolId: row.school_id,
    caWeight: Number(row.ca_weight),
    examWeight: Number(row.exam_weight),
    absentCountsAsZero: Boolean(row.absent_counts_as_zero),
    roundingDecimals: Number(row.rounding_decimals || 2),
    supportLowScoreThreshold: Number(row.support_low_score_threshold || 50.0),
    supportDeclineDropThreshold: Number(row.support_decline_drop_threshold || 10.0),
    performanceBands: Array.isArray(bands) && bands.length > 0 ? bands : DEFAULT_PERFORMANCE_BANDS.map(b => ({ ...b })),
    requireSignatures: Boolean(row.require_signatures),
    policyNote: row.policy_note || '',
    isDefaultPolicy: false,
    updatedBy: row.updated_by || null,
    updatedAt: row.updated_at || null
  };
}

function updateSchoolAcademicPolicy(schoolId, updates = {}, actor = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  if (!sId) return { success: false, statusCode: 400, error: 'School ID is required.' };
  const current = getSchoolAcademicPolicy(sId);

  const caWeight = updates.caWeight !== undefined ? Number(updates.caWeight) : current.caWeight;
  const examWeight = updates.examWeight !== undefined ? Number(updates.examWeight) : current.examWeight;
  if (!Number.isFinite(caWeight) || !Number.isFinite(examWeight) || caWeight < 0 || examWeight < 0 || Math.abs((caWeight + examWeight) - 1) > 0.001) {
    return { success: false, statusCode: 400, error: 'Continuous assessment weight and examination weight must be non-negative and sum to 1.00 (100%).' };
  }
  const roundingDecimals = updates.roundingDecimals !== undefined ? Number(updates.roundingDecimals) : current.roundingDecimals;
  if (!Number.isInteger(roundingDecimals) || roundingDecimals < 0 || roundingDecimals > 2) {
    return { success: false, statusCode: 400, error: 'Rounding decimals must be 0, 1, or 2.' };
  }
  const lowThresh = updates.supportLowScoreThreshold !== undefined ? Number(updates.supportLowScoreThreshold) : current.supportLowScoreThreshold;
  const dropThresh = updates.supportDeclineDropThreshold !== undefined ? Number(updates.supportDeclineDropThreshold) : current.supportDeclineDropThreshold;
  if (!Number.isFinite(lowThresh) || lowThresh < 1 || lowThresh > 95) {
    return { success: false, statusCode: 400, error: 'Early support low-score threshold must be between 1% and 95%.' };
  }
  if (!Number.isFinite(dropThresh) || dropThresh < 1 || dropThresh > 50) {
    return { success: false, statusCode: 400, error: 'Early support decline threshold must be between 1% and 50%.' };
  }

  let bands = current.performanceBands;
  if (Array.isArray(updates.performanceBands) && updates.performanceBands.length >= 2) {
    bands = updates.performanceBands.map(b => ({
      code: String(b.code || '').trim().slice(0, 10) || 'LVL',
      label: String(b.label || '').trim().slice(0, 60) || 'Performance Level',
      minPct: Number(b.minPct || 0),
      maxPct: Number(b.maxPct || 100),
      descriptor: String(b.descriptor || '').trim().slice(0, 240)
    })).sort((a, b) => b.minPct - a.minPct);
  }

  const absentCountsAsZero = updates.absentCountsAsZero !== undefined ? (updates.absentCountsAsZero ? 1 : 0) : (current.absentCountsAsZero ? 1 : 0);
  const requireSignatures = updates.requireSignatures !== undefined ? (updates.requireSignatures ? 1 : 0) : (current.requireSignatures ? 1 : 0);
  const policyNote = updates.policyNote !== undefined ? String(updates.policyNote || '').trim().slice(0, 400) : current.policyNote;
  const nowIso = new Date().toISOString();

  db.prepare(`
    INSERT INTO school_academic_policies (
      school_id, ca_weight, exam_weight, absent_counts_as_zero, rounding_decimals,
      support_low_score_threshold, support_decline_drop_threshold, performance_bands_json,
      require_signatures, policy_note, updated_by, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(school_id) DO UPDATE SET
      ca_weight = excluded.ca_weight,
      exam_weight = excluded.exam_weight,
      absent_counts_as_zero = excluded.absent_counts_as_zero,
      rounding_decimals = excluded.rounding_decimals,
      support_low_score_threshold = excluded.support_low_score_threshold,
      support_decline_drop_threshold = excluded.support_decline_drop_threshold,
      performance_bands_json = excluded.performance_bands_json,
      require_signatures = excluded.require_signatures,
      policy_note = excluded.policy_note,
      updated_by = excluded.updated_by,
      updated_at = excluded.updated_at
  `).run(
    sId, roundNum(caWeight, 4), roundNum(examWeight, 4), absentCountsAsZero, roundingDecimals,
    roundNum(lowThresh, 2), roundNum(dropThresh, 2), JSON.stringify(bands),
    requireSignatures, policyNote, actor.displayName || actor.username || 'Head Teacher', nowIso
  );

  return { success: true, policy: getSchoolAcademicPolicy(sId) };
}

function resolvePerformanceBand(percentage, policy) {
  if (percentage === null || percentage === undefined || !Number.isFinite(Number(percentage))) {
    return { code: null, label: null, descriptor: null };
  }
  const pct = Number(percentage);
  const bands = (policy && Array.isArray(policy.performanceBands) && policy.performanceBands.length > 0)
    ? [...policy.performanceBands].sort((a, b) => Number(b.minPct) - Number(a.minPct))
    : [...DEFAULT_PERFORMANCE_BANDS].sort((a, b) => Number(b.minPct) - Number(a.minPct));
  for (const band of bands) {
    if (pct >= Number(band.minPct)) {
      return { code: band.code, label: band.label, descriptor: band.descriptor || '' };
    }
  }
  const last = bands[bands.length - 1];
  return last ? { code: last.code, label: last.label, descriptor: last.descriptor || '' } : { code: 'BE', label: 'Below Expectations', descriptor: '' };
}

function getCurriculumStructureForGrade(gradeLabel, pathway = null) {
  const normalizedGrade = kenyanCurriculumConfig.normalizeGradeLabel(gradeLabel) || String(gradeLabel || '').trim();
  const meta = kenyanCurriculumConfig.getGradeMeta(normalizedGrade);
  if (!meta) {
    return { valid: false, grade: normalizedGrade, stage: 'Kenyan CBC', educationLevelId: 'unknown', subjects: [], requiresPathway: false, pathway: null };
  }
  let subjects = [];
  if (meta.educationLevelId === 'senior_school') {
    const normPath = pathway ? kenyanCurriculumConfig.normalizePathwayId(pathway) : null;
    if (normPath && typeof kenyanCurriculumConfig.getSeniorSubjects === 'function') {
      subjects = kenyanCurriculumConfig.getSeniorSubjects(normPath) || [];
    } else {
      subjects = Array.from(new Set([
        ...(kenyanCurriculumConfig.SENIOR_COMPULSORY_CORE || []),
        ...(kenyanCurriculumConfig.getSeniorSubjects ? kenyanCurriculumConfig.getSeniorSubjects('STEM') : [])
      ]));
    }
  } else {
    subjects = (kenyanCurriculumConfig.PRIMARY_JUNIOR_SUBJECTS && kenyanCurriculumConfig.PRIMARY_JUNIOR_SUBJECTS[meta.educationLevelId]) || [];
  }
  return {
    valid: true,
    grade: meta.label,
    gradeNumber: meta.number,
    stage: meta.educationLevel,
    educationLevelId: meta.educationLevelId,
    requiresPathway: Boolean(meta.requiresPathway),
    pathway: meta.requiresPathway ? (pathway || 'STEM') : null,
    nationalAssessment: meta.nationalAssessment || null,
    subjects: [...subjects]
  };
}

// =============================================================================
// FORMATTING HELPERS
// =============================================================================

function formatExamRow(row, stats = null) {
  if (!row) return null;
  const typeMeta = EXAM_TYPES[row.exam_type] || { id: row.exam_type, label: row.exam_type, defaultCategory: 'exam' };
  return {
    id: row.id,
    schoolId: row.school_id,
    name: row.name,
    academicYear: Number(row.academic_year),
    academicTerm: row.academic_term,
    examType: row.exam_type,
    examTypeLabel: typeMeta.label,
    assessmentCategory: row.assessment_category || typeMeta.defaultCategory,
    grade: row.grade,
    educationStage: row.education_stage,
    pathway: row.pathway || null,
    classId: row.class_id,
    className: row.class_name,
    subject: row.subject,
    maxMarks: Number(row.max_marks),
    passingThreshold: row.passing_threshold !== null && row.passing_threshold !== undefined ? Number(row.passing_threshold) : null,
    startDate: row.start_date,
    endDate: row.end_date,
    scheduleDate: row.schedule_date || row.start_date,
    startTime: row.start_time || '',
    endTime: row.end_time || '',
    venue: row.venue || '',
    instructions: row.instructions || '',
    assignedTeacherUserId: row.assigned_teacher_user_id || null,
    assignedTeacherUsername: row.assigned_teacher_username || null,
    assignedTeacherName: row.assigned_teacher_name || '',
    status: row.status,
    resultsWorkflowStatus: row.results_workflow_status,
    allowParentVisibility: Boolean(row.allow_parent_visibility),
    allowStudentVisibility: Boolean(row.allow_student_visibility),
    createdByUserId: row.created_by_user_id || null,
    createdByName: row.created_by_name || '',
    createdByRole: row.created_by_role || '',
    submittedAt: row.submitted_at || null,
    submittedBy: row.submitted_by || null,
    reviewedAt: row.reviewed_at || null,
    reviewedBy: row.reviewed_by || null,
    reviewNotes: row.review_notes || '',
    publishedAt: row.published_at || null,
    publishedBy: row.published_by || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...(stats ? { stats } : {})
  };
}

function formatResultRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    examId: row.exam_id,
    schoolId: row.school_id,
    academicYear: Number(row.academic_year),
    academicTerm: row.academic_term,
    grade: row.grade,
    classId: row.class_id,
    subject: row.subject,
    studentUserId: row.student_user_id,
    studentUsername: row.student_username,
    studentName: row.student_name,
    admissionNumber: row.admission_number || '',
    marksObtained: row.marks_obtained !== null && row.marks_obtained !== undefined ? Number(row.marks_obtained) : null,
    maxMarks: Number(row.max_marks),
    percentage: row.percentage !== null && row.percentage !== undefined ? Number(row.percentage) : null,
    performanceLevelCode: row.performance_level_code || null,
    performanceLevelLabel: row.performance_level_label || null,
    status: row.status,
    teacherComment: row.teacher_comment || '',
    enteredByUserId: row.entered_by_user_id || null,
    enteredByName: row.entered_by_name || '',
    submittedAt: row.submitted_at || null,
    approvedAt: row.approved_at || null,
    approvedBy: row.approved_by || null,
    publishedAt: row.published_at || null,
    publishedBy: row.published_by || null,
    updatedAt: row.updated_at
  };
}

function formatReportCardRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    schoolId: row.school_id,
    schoolName: row.school_name,
    studentUserId: row.student_user_id,
    studentUsername: row.student_username,
    studentName: row.student_name,
    admissionNumber: row.admission_number || '',
    grade: row.grade,
    educationStage: row.education_stage,
    pathway: row.pathway || null,
    classId: row.class_id || null,
    className: row.class_name || '',
    academicYear: Number(row.academic_year),
    academicTerm: row.academic_term,
    completenessStatus: row.completeness_status,
    missingItems: parseJsonSafe(row.missing_items_json, []),
    subjects: parseJsonSafe(row.subjects_json, []),
    overallAverage: row.overall_average !== null && row.overall_average !== undefined ? Number(row.overall_average) : null,
    overallPerformanceCode: row.overall_performance_code || null,
    overallPerformanceLabel: row.overall_performance_label || null,
    totalMarksObtained: row.total_marks_obtained !== null && row.total_marks_obtained !== undefined ? Number(row.total_marks_obtained) : null,
    totalMaxMarks: row.total_max_marks !== null && row.total_max_marks !== undefined ? Number(row.total_max_marks) : null,
    attendanceSummary: parseJsonSafe(row.attendance_summary_json, { recorded: false, note: 'Attendance not recorded' }),
    strengths: parseJsonSafe(row.strengths_json, []),
    improvementAreas: parseJsonSafe(row.improvement_areas_json, []),
    teacherOverallComment: row.teacher_overall_comment || '',
    headteacherComment: row.headteacher_comment || '',
    nextSteps: row.next_steps || '',
    gradingPolicySnapshot: parseJsonSafe(row.grading_policy_snapshot_json, {}),
    status: row.status,
    needsRefresh: Boolean(row.needs_refresh),
    generatedByUserId: row.generated_by_user_id || null,
    generatedByName: row.generated_by_name || '',
    generatedAt: row.generated_at,
    approvedByUserId: row.approved_by_user_id || null,
    approvedByName: row.approved_by_name || null,
    approvedAt: row.approved_at || null,
    publishedByUserId: row.published_by_user_id || null,
    publishedByName: row.published_by_name || null,
    publishedAt: row.published_at || null,
    updatedAt: row.updated_at
  };
}

// =============================================================================
// ROSTER RESOLUTION HELPER (PULLS REAL STUDENTS FROM EXISTING SCHOOL ENROLMENTS)
// =============================================================================

function getClassEnrolledStudents(schoolId, classId, teacherDbLoader = null) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const cId = String(classId || '').trim();
  const map = new Map();

  // 1. Authoritative SQLite school_class_enrolments + school_student_memberships
  const sqlRows = db.prepare(`
    SELECT e.student_user_id, e.student_username,
           COALESCE(m.student_name, e.student_username) AS student_name,
           COALESCE(m.student_email, '') AS student_email,
           COALESCE(m.grade, '') AS grade
    FROM school_class_enrolments e
    LEFT JOIN school_student_memberships m
      ON m.school_id = e.school_id AND m.student_user_id = e.student_user_id AND m.status = 'active'
    WHERE e.school_id = ? AND e.class_id = ? AND e.status = 'active'
  `).all(sId, cId);

  for (const r of sqlRows) {
    const key = String(r.student_user_id || r.student_username).trim();
    if (!key) continue;
    map.set(key, {
      studentUserId: r.student_user_id,
      studentUsername: String(r.student_username || '').toLowerCase(),
      studentName: r.student_name || r.student_username,
      studentEmail: r.student_email || '',
      grade: r.grade || '',
      admissionNumber: ''
    });
  }

  // 2. Enrich admission numbers & any synced class students from teacher_db (never creates duplicates)
  if (typeof teacherDbLoader === 'function') {
    try {
      const tdb = teacherDbLoader();
      const cls = tdb?.classes?.[cId];
      const stuList = Object.values(tdb?.students || {});
      for (const s of stuList) {
        if (!s) continue;
        const inClass = (s.classId === cId) ||
          (Array.isArray(s.enrolledClassIds) && s.enrolledClassIds.includes(cId)) ||
          (cls && Array.isArray(cls.studentIds) && (cls.studentIds.includes(s.id) || cls.studentIds.includes(s.userId)));
        if (!inClass) continue;
        const uId = String(s.userId || s.id || '').trim();
        const uName = String(s.username || '').trim().toLowerCase();
        // Match existing SQLite entry by userId or username
        let existing = map.get(uId);
        if (!existing && uName) {
          for (const val of map.values()) {
            if (val.studentUsername === uName) { existing = val; break; }
          }
        }
        if (existing) {
          if (!existing.admissionNumber && s.admissionNumber) existing.admissionNumber = s.admissionNumber;
          if (!existing.studentName && s.displayName) existing.studentName = s.displayName;
        } else if (uId && (!s.schoolId || s.schoolId === sId)) {
          map.set(uId, {
            studentUserId: uId,
            studentUsername: uName || uId,
            studentName: s.displayName || `${s.firstName || ''} ${s.lastName || ''}`.trim() || uName || uId,
            studentEmail: s.email || '',
            grade: s.grade || '',
            admissionNumber: s.admissionNumber || ''
          });
        }
      }
    } catch (_e) {}
  }

  // Assign deterministic fallback admission numbers if empty so marks tables stay clean
  const list = Array.from(map.values()).sort((a, b) => a.studentName.localeCompare(b.studentName));
  return list.map(s => ({
    ...s,
    admissionNumber: s.admissionNumber || (`TG-${String(s.studentUsername || s.studentUserId).replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase()}`)
  }));
}

function resolveSchoolClasses(schoolId, teacherDbLoader = null) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const map = new Map();

  // 1. Authoritative class definitions from teacher_db (with teacher username lookup)
  if (typeof teacherDbLoader === 'function') {
    try {
      const tdb = teacherDbLoader();
      const teachersMap = tdb?.teachers || {};
      for (const c of Object.values(tdb?.classes || {})) {
        if (!c || c.schoolId !== sId || c.status === 'archived') continue;
        const tch = c.teacherId ? teachersMap[c.teacherId] : null;
        const tUsername = String(c.teacherUsername || tch?.username || '').trim().toLowerCase();
        const tName = c.leadTeacherName || c.teacherName || tch?.displayName || tUsername || '';
        map.set(c.id, {
          id: c.id,
          schoolId: c.schoolId,
          name: c.name,
          subject: c.subject || '',
          grade: c.grade || '',
          stream: c.stream || '',
          pathway: c.pathway || null,
          teacherUserId: c.teacherId || null,
          teacherUsername: tUsername,
          teacherName: tName
        });
      }
    } catch (_e) {}
  }

  // 2. Merge any active classes recorded in SQLite school_class_enrolments
  const sqlEnrolClasses = db.prepare(`
    SELECT DISTINCT class_id, class_name, subject, grade, teacher_user_id, teacher_username
    FROM school_class_enrolments
    WHERE school_id = ? AND status = 'active'
  `).all(sId);

  for (const c of sqlEnrolClasses) {
    if (!c.class_id) continue;
    if (!map.has(c.class_id)) {
      map.set(c.class_id, {
        id: c.class_id,
        schoolId: sId,
        name: c.class_name || c.class_id,
        subject: c.subject || '',
        grade: c.grade || '',
        stream: '',
        pathway: null,
        teacherUserId: c.teacher_user_id || null,
        teacherUsername: String(c.teacher_username || '').toLowerCase(),
        teacherName: c.teacher_username || ''
      });
    } else {
      const existing = map.get(c.class_id);
      if (!existing.teacherUsername && c.teacher_username) existing.teacherUsername = String(c.teacher_username).toLowerCase();
    }
  }

  return Array.from(map.values());
}

// =============================================================================
// SYSTEM 1: EXAMINATION CREATION, TIMETABLE CONFLICT DETECTION & MANAGEMENT
// =============================================================================

function timeToMinutes(hhmm) {
  const m = String(hhmm || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function detectScheduleConflicts({ schoolId, classId, assignedTeacherUsername, scheduleDate, startTime, endTime, excludeExamId = null }) {
  const db = initAcademicSchema();
  if (!scheduleDate || !startTime || !endTime) return [];
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);
  if (startMin === null || endMin === null || endMin <= startMin) return [];

  const candidates = db.prepare(`
    SELECT * FROM school_examinations
    WHERE school_id = ?
      AND status != 'cancelled'
      AND schedule_date = ?
      AND start_time IS NOT NULL AND start_time != ''
      AND end_time IS NOT NULL AND end_time != ''
      ${excludeExamId ? 'AND id != ?' : ''}
  `).all(...(excludeExamId ? [schoolId, scheduleDate, excludeExamId] : [schoolId, scheduleDate]));

  const conflicts = [];
  const normTeacher = String(assignedTeacherUsername || '').trim().toLowerCase();

  for (const row of candidates) {
    const cStart = timeToMinutes(row.start_time);
    const cEnd = timeToMinutes(row.end_time);
    if (cStart === null || cEnd === null) continue;
    const overlaps = startMin < cEnd && endMin > cStart;
    if (!overlaps) continue;

    const sameClass = classId && row.class_id === classId;
    const sameTeacher = normTeacher && row.assigned_teacher_username && String(row.assigned_teacher_username).toLowerCase() === normTeacher;
    if (sameClass || sameTeacher) {
      conflicts.push({
        examId: row.id,
        examName: row.name,
        className: row.class_name,
        subject: row.subject,
        scheduleDate: row.schedule_date,
        startTime: row.start_time,
        endTime: row.end_time,
        conflictType: sameClass && sameTeacher ? 'class_and_teacher' : (sameClass ? 'class_overlap' : 'teacher_overlap'),
        reason: sameClass
          ? `Class "${row.class_name}" already has "${row.name}" (${row.subject}) scheduled on ${row.schedule_date} from ${row.start_time} to ${row.end_time}.`
          : `Assigned teacher already invigilates "${row.name}" (${row.class_name}) on ${row.schedule_date} from ${row.start_time} to ${row.end_time}.`
      });
    }
  }
  return conflicts;
}

function createExamination(schoolId, payload = {}, actor = {}, teacherDbLoader = null) {
  initAcademicSchema();
  const sId = String(schoolId || '').trim();
  if (!sId) return { success: false, statusCode: 400, error: 'School context is required.' };

  const name = String(payload.name || '').trim();
  if (name.length < 2 || name.length > 140) {
    return { success: false, statusCode: 400, error: 'Examination name must be between 2 and 140 characters.' };
  }

  const academicYear = Number(payload.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR);
  if (!Number.isInteger(academicYear) || academicYear < 2024 || academicYear > 2035) {
    return { success: false, statusCode: 400, error: 'Academic year must be a valid year (2024–2035).' };
  }

  const academicTerm = String(payload.academicTerm || platformConfig.getAcademicYearSettings().currentTerm || 'Term 1').trim();
  if (!VALID_TERMS.includes(academicTerm)) {
    return { success: false, statusCode: 400, error: `Academic term must be one of: ${VALID_TERMS.join(', ')}.` };
  }

  const examType = String(payload.examType || 'end_of_term').trim().toLowerCase();
  if (!EXAM_TYPES[examType]) {
    return { success: false, statusCode: 400, error: `Unsupported examination type "${examType}".` };
  }

  const assessmentCategory = ['continuous_assessment', 'exam'].includes(String(payload.assessmentCategory || '').toLowerCase())
    ? String(payload.assessmentCategory).toLowerCase()
    : EXAM_TYPES[examType].defaultCategory;

  const maxMarks = Number(payload.maxMarks);
  if (!Number.isFinite(maxMarks) || maxMarks <= 0 || maxMarks > 1000) {
    return { success: false, statusCode: 400, error: 'Maximum marks must be a positive number between 1 and 1,000.' };
  }

  let passingThreshold = null;
  if (payload.passingThreshold !== undefined && payload.passingThreshold !== null && String(payload.passingThreshold).trim() !== '') {
    const pt = Number(payload.passingThreshold);
    if (!Number.isFinite(pt) || pt < 0 || pt > maxMarks) {
      return { success: false, statusCode: 400, error: `Passing threshold must be between 0 and ${maxMarks}.` };
    }
    passingThreshold = roundNum(pt, 2);
  }

  const startDate = String(payload.startDate || payload.scheduleDate || new Date().toISOString().slice(0, 10)).trim();
  const endDate = String(payload.endDate || startDate).trim();
  const scheduleDate = String(payload.scheduleDate || startDate).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
    return { success: false, statusCode: 400, error: 'Start and end dates must use YYYY-MM-DD format.' };
  }
  if (endDate < startDate) {
    return { success: false, statusCode: 400, error: 'Examination end date cannot be earlier than start date.' };
  }

  const startTime = String(payload.startTime || '').trim();
  const endTime = String(payload.endTime || '').trim();
  if ((startTime && !endTime) || (!startTime && endTime)) {
    return { success: false, statusCode: 400, error: 'Provide both start time and finish time (HH:MM) when scheduling a timetable slot.' };
  }
  if (startTime && endTime) {
    const sm = timeToMinutes(startTime);
    const em = timeToMinutes(endTime);
    if (sm === null || em === null || em <= sm) {
      return { success: false, statusCode: 400, error: 'Finish time must be later than start time in HH:MM (24-hour) format.' };
    }
  }

  // Support creating for 1 class OR multiple selected classes
  const requestedClassIds = Array.isArray(payload.classIds) && payload.classIds.length > 0
    ? payload.classIds.map(x => String(x || '').trim()).filter(Boolean)
    : (payload.classId ? [String(payload.classId).trim()] : []);

  if (requestedClassIds.length === 0) {
    return { success: false, statusCode: 400, error: 'Select at least one school class for this examination.' };
  }

  const schoolClasses = resolveSchoolClasses(sId, teacherDbLoader);
  const classMap = new Map(schoolClasses.map(c => [c.id, c]));
  const actorRole = String(actor.role || '').toLowerCase();
  const actorUser = String(actor.username || '').toLowerCase();
  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(actorRole);

  const selectedClasses = [];
  for (const cid of requestedClassIds) {
    const cls = classMap.get(cid);
    if (!cls) {
      return { success: false, statusCode: 404, error: `Class "${cid}" does not belong to your school or is inactive.` };
    }
    if (!isHeadTeacher && cls.teacherUsername !== actorUser) {
      return { success: false, statusCode: 403, error: `You are not authorised to create examinations for class "${cls.name}".` };
    }
    selectedClasses.push(cls);
  }

  const nowIso = new Date().toISOString();
  const allowedStatuses = ['draft', 'scheduled', 'active', 'completed'];
  const status = allowedStatuses.includes(String(payload.status || '').toLowerCase())
    ? String(payload.status).toLowerCase()
    : 'scheduled';

  // Pre-check duplicates & schedule conflicts across all selected classes BEFORE writing
  const db = initAcademicSchema();
  for (const cls of selectedClasses) {
    const subject = String(payload.subject || cls.subject || '').trim();
    if (!subject) {
      return { success: false, statusCode: 400, error: `Subject is required for class "${cls.name}".` };
    }

    const dup = db.prepare(`
      SELECT id FROM school_examinations
      WHERE school_id = ? AND class_id = ? AND LOWER(name) = LOWER(?) AND LOWER(subject) = LOWER(?)
        AND academic_year = ? AND academic_term = ? AND status != 'cancelled'
      LIMIT 1
    `).get(sId, cls.id, name, subject, academicYear, academicTerm);
    if (dup) {
      return {
        success: false,
        statusCode: 409,
        code: 'DUPLICATE_EXAMINATION',
        error: `An active examination named "${name}" for ${subject} (${cls.name}) already exists in ${academicTerm} ${academicYear}.`
      };
    }

    const assignedTeacherUsername = String(payload.assignedTeacherUsername || cls.teacherUsername || actorUser).trim().toLowerCase();
    const conflicts = detectScheduleConflicts({
      schoolId: sId,
      classId: cls.id,
      assignedTeacherUsername,
      scheduleDate,
      startTime,
      endTime
    });
    if (conflicts.length > 0) {
      return {
        success: false,
        statusCode: 409,
        code: 'SCHEDULE_CONFLICT',
        error: conflicts[0].reason,
        conflicts
      };
    }
  }

  const createdExams = assessmentDb.runTransaction((tx) => {
    const list = [];
    for (const cls of selectedClasses) {
      const subject = String(payload.subject || cls.subject || '').trim();
      const rawGrade = String(payload.grade || cls.grade || '').trim();
      const normGrade = kenyanCurriculumConfig.normalizeGradeLabel(rawGrade) || rawGrade;
      const currMeta = getCurriculumStructureForGrade(normGrade, payload.pathway || cls.pathway);
      const examId = uid('exam');

      const assignedTeacherUsername = String(payload.assignedTeacherUsername || cls.teacherUsername || actorUser).trim().toLowerCase();
      const assignedTeacherUserId = payload.assignedTeacherUserId || cls.teacherUserId || actor.userId || null;
      const assignedTeacherName = String(payload.assignedTeacherName || cls.teacherName || actor.displayName || assignedTeacherUsername).trim();

      tx.prepare(`
        INSERT INTO school_examinations (
          id, school_id, name, academic_year, academic_term, exam_type, assessment_category,
          grade, education_stage, pathway, class_id, class_name, subject,
          max_marks, passing_threshold, start_date, end_date, schedule_date, start_time, end_time,
          venue, instructions, assigned_teacher_user_id, assigned_teacher_username, assigned_teacher_name,
          status, results_workflow_status, allow_parent_visibility, allow_student_visibility,
          created_by_user_id, created_by_name, created_by_role, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?, ?, ?, ?)
      `).run(
        examId, sId, name, academicYear, academicTerm, examType, assessmentCategory,
        currMeta.grade || normGrade, currMeta.stage || 'Kenyan CBC', currMeta.pathway || null,
        cls.id, cls.name, subject,
        roundNum(maxMarks, 2), passingThreshold, startDate, endDate, scheduleDate, startTime, endTime,
        String(payload.venue || '').trim().slice(0, 120),
        String(payload.instructions || '').trim().slice(0, 1000),
        assignedTeacherUserId, assignedTeacherUsername, assignedTeacherName,
        status,
        payload.allowParentVisibility === false ? 0 : 1,
        payload.allowStudentVisibility === false ? 0 : 1,
        actor.userId || actor.username || null,
        actor.displayName || actor.username || 'Staff',
        actorRole || 'teacher',
        nowIso, nowIso
      );

      // Seed participant rows for currently enrolled students as 'not_marked' (marks_obtained = NULL, NEVER 0!)
      const students = getClassEnrolledStudents(sId, cls.id, teacherDbLoader);
      const insRes = tx.prepare(`
        INSERT OR IGNORE INTO exam_results (
          id, exam_id, school_id, academic_year, academic_term, grade, class_id, subject,
          student_user_id, student_username, student_name, admission_number,
          marks_obtained, max_marks, percentage, performance_level_code, performance_level_label,
          status, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, NULL, NULL, NULL, 'not_marked', ?)
      `);
      for (const stu of students) {
        insRes.run(
          uid('res'), examId, sId, academicYear, academicTerm, currMeta.grade || normGrade, cls.id, subject,
          stu.studentUserId, stu.studentUsername, stu.studentName, stu.admissionNumber || '',
          roundNum(maxMarks, 2), nowIso
        );
      }

      const row = tx.prepare('SELECT * FROM school_examinations WHERE id = ?').get(examId);
      list.push(formatExamRow(row, { participantCount: students.length, markedCount: 0, unmarkedCount: students.length }));
    }
    return list;
  });

  return {
    success: true,
    createdCount: createdExams.length,
    examination: createdExams[0],
    examinations: createdExams
  };
}

function updateExamination(schoolId, examId, updates = {}, actor = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const row = db.prepare('SELECT * FROM school_examinations WHERE id = ? AND school_id = ?').get(examId, sId);
  if (!row) return { success: false, statusCode: 404, error: 'Examination not found in your school.' };

  const actorRole = String(actor.role || '').toLowerCase();
  const actorUser = String(actor.username || '').toLowerCase();
  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(actorRole);
  if (!isHeadTeacher && String(row.assigned_teacher_username || '').toLowerCase() !== actorUser) {
    return { success: false, statusCode: 403, error: 'You are not authorised to modify this examination.' };
  }
  if (row.results_workflow_status === 'published' && !isHeadTeacher) {
    return { success: false, statusCode: 403, error: 'Published examinations cannot be edited by teachers.' };
  }

  const nextName = updates.name !== undefined ? String(updates.name).trim() : row.name;
  const nextScheduleDate = updates.scheduleDate !== undefined ? String(updates.scheduleDate).trim() : (row.schedule_date || row.start_date);
  const nextStartDate = updates.startDate !== undefined ? String(updates.startDate).trim() : row.start_date;
  const nextEndDate = updates.endDate !== undefined ? String(updates.endDate).trim() : row.end_date;
  const nextStartTime = updates.startTime !== undefined ? String(updates.startTime).trim() : (row.start_time || '');
  const nextEndTime = updates.endTime !== undefined ? String(updates.endTime).trim() : (row.end_time || '');
  const nextVenue = updates.venue !== undefined ? String(updates.venue).trim().slice(0, 120) : (row.venue || '');
  const nextInstructions = updates.instructions !== undefined ? String(updates.instructions).trim().slice(0, 1000) : (row.instructions || '');
  const nextStatus = updates.status !== undefined && ['draft', 'scheduled', 'active', 'completed', 'cancelled'].includes(String(updates.status).toLowerCase())
    ? String(updates.status).toLowerCase()
    : row.status;

  if (nextName.length < 2) return { success: false, statusCode: 400, error: 'Examination name is required.' };
  if (nextEndDate < nextStartDate) return { success: false, statusCode: 400, error: 'End date cannot precede start date.' };

  if (nextStatus !== 'cancelled' && nextStartTime && nextEndTime) {
    const sm = timeToMinutes(nextStartTime);
    const em = timeToMinutes(nextEndTime);
    if (sm === null || em === null || em <= sm) {
      return { success: false, statusCode: 400, error: 'Finish time must be after start time.' };
    }
    const conflicts = detectScheduleConflicts({
      schoolId: sId,
      classId: row.class_id,
      assignedTeacherUsername: row.assigned_teacher_username,
      scheduleDate: nextScheduleDate,
      startTime: nextStartTime,
      endTime: nextEndTime,
      excludeExamId: examId
    });
    if (conflicts.length > 0) {
      return { success: false, statusCode: 409, code: 'SCHEDULE_CONFLICT', error: conflicts[0].reason, conflicts };
    }
  }

  let nextMaxMarks = Number(row.max_marks);
  if (updates.maxMarks !== undefined) {
    const mm = Number(updates.maxMarks);
    if (!Number.isFinite(mm) || mm <= 0 || mm > 1000) {
      return { success: false, statusCode: 400, error: 'Maximum marks must be between 1 and 1,000.' };
    }
    const hasApprovedOrPublished = db.prepare(`SELECT COUNT(*) AS cnt FROM exam_results WHERE exam_id = ? AND status IN ('approved','published')`).get(examId).cnt > 0;
    if (hasApprovedOrPublished && mm !== nextMaxMarks) {
      return { success: false, statusCode: 409, error: 'Cannot change maximum marks after results have been approved or published.' };
    }
    nextMaxMarks = roundNum(mm, 2);
  }

  const nowIso = new Date().toISOString();
  db.prepare(`
    UPDATE school_examinations
    SET name = ?, start_date = ?, end_date = ?, schedule_date = ?, start_time = ?, end_time = ?,
        venue = ?, instructions = ?, status = ?, max_marks = ?, updated_at = ?
    WHERE id = ? AND school_id = ?
  `).run(nextName, nextStartDate, nextEndDate, nextScheduleDate, nextStartTime, nextEndTime, nextVenue, nextInstructions, nextStatus, nextMaxMarks, nowIso, examId, sId);

  if (nextStatus === 'cancelled') {
    db.prepare(`INSERT INTO exam_approval_history (id, exam_id, school_id, action, actor_user_id, actor_name, actor_role, notes, created_at) VALUES (?, ?, ?, 'cancelled', ?, ?, ?, ?, ?)`)
      .run(uid('eah'), examId, sId, actor.userId || null, actor.displayName || actor.username || 'Staff', actorRole, String(updates.reason || 'Examination cancelled'), nowIso);
  }

  const updated = db.prepare('SELECT * FROM school_examinations WHERE id = ?').get(examId);
  return { success: true, examination: formatExamRow(updated) };
}

function getExamStatsMap(examIds = []) {
  const db = initAcademicSchema();
  const statsMap = new Map();
  if (!examIds || examIds.length === 0) return statsMap;
  const placeholders = examIds.map(() => '?').join(',');
  const rows = db.prepare(`
    SELECT exam_id,
           COUNT(*) AS total,
           SUM(CASE WHEN marks_obtained IS NOT NULL THEN 1 ELSE 0 END) AS marked,
           SUM(CASE WHEN status = 'not_marked' THEN 1 ELSE 0 END) AS unmarked,
           SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent,
           SUM(CASE WHEN status = 'exempted' THEN 1 ELSE 0 END) AS exempted,
           SUM(CASE WHEN status IN ('approved','published') THEN 1 ELSE 0 END) AS approved_count,
           AVG(CASE WHEN percentage IS NOT NULL THEN percentage ELSE NULL END) AS avg_pct
    FROM exam_results
    WHERE exam_id IN (${placeholders})
    GROUP BY exam_id
  `).all(...examIds);
  for (const r of rows) {
    statsMap.set(r.exam_id, {
      participantCount: Number(r.total || 0),
      markedCount: Number(r.marked || 0),
      unmarkedCount: Number(r.unmarked || 0),
      absentCount: Number(r.absent || 0),
      exemptedCount: Number(r.exempted || 0),
      approvedCount: Number(r.approved_count || 0),
      averagePercentage: r.avg_pct !== null && r.avg_pct !== undefined ? roundNum(r.avg_pct, 2) : null
    });
  }
  return statsMap;
}

function listExaminations(schoolId, filters = {}, actor = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const actorRole = String(actor.role || '').toLowerCase();
  const actorUser = String(actor.username || '').toLowerCase();
  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(actorRole);

  const where = ['school_id = ?'];
  const params = [sId];

  if (!isHeadTeacher) {
    where.push('LOWER(assigned_teacher_username) = ?');
    params.push(actorUser);
  }
  if (filters.academicYear) { where.push('academic_year = ?'); params.push(Number(filters.academicYear)); }
  if (filters.academicTerm) { where.push('academic_term = ?'); params.push(String(filters.academicTerm)); }
  if (filters.grade) { where.push('grade = ?'); params.push(String(filters.grade)); }
  if (filters.classId) { where.push('class_id = ?'); params.push(String(filters.classId)); }
  if (filters.subject) { where.push('LOWER(subject) = LOWER(?)'); params.push(String(filters.subject)); }
  if (filters.status) { where.push('status = ?'); params.push(String(filters.status)); }
  if (filters.workflowStatus) { where.push('results_workflow_status = ?'); params.push(String(filters.workflowStatus)); }
  if (filters.search) {
    where.push('(LOWER(name) LIKE ? OR LOWER(subject) LIKE ? OR LOWER(class_name) LIKE ?)');
    const q = `%${String(filters.search).trim().toLowerCase()}%`;
    params.push(q, q, q);
  }

  const rows = db.prepare(`
    SELECT * FROM school_examinations
    WHERE ${where.join(' AND ')}
    ORDER BY schedule_date ASC, start_time ASC, created_at DESC
  `).all(...params);

  const statsMap = getExamStatsMap(rows.map(r => r.id));
  const exams = rows.map(r => formatExamRow(r, statsMap.get(r.id) || {
    participantCount: 0, markedCount: 0, unmarkedCount: 0, absentCount: 0, exemptedCount: 0, approvedCount: 0, averagePercentage: null
  }));

  // Compute exact real dashboard summary KPIs from actual records
  const today = new Date().toISOString().slice(0, 10);
  const participatingClassIds = new Set();
  let upcoming = 0, active = 0, completed = 0, awaitingSubmission = 0, awaitingApproval = 0, published = 0;
  let totalParticipants = 0, totalMarked = 0;
  const approvedScores = [];

  for (const e of exams) {
    if (e.status === 'cancelled') continue;
    participatingClassIds.add(e.classId);
    if (e.status === 'completed' || e.resultsWorkflowStatus === 'published') completed++;
    else if (e.startDate > today) upcoming++;
    else active++;

    if (['open', 'draft', 'returned'].includes(e.resultsWorkflowStatus)) awaitingSubmission++;
    if (e.resultsWorkflowStatus === 'submitted') awaitingApproval++;
    if (e.resultsWorkflowStatus === 'published') published++;

    totalParticipants += (e.stats?.participantCount || 0);
    totalMarked += (e.stats?.markedCount || 0) + (e.stats?.absentCount || 0) + (e.stats?.exemptedCount || 0);
    if (['approved', 'published'].includes(e.resultsWorkflowStatus) && e.stats?.averagePercentage !== null) {
      approvedScores.push(e.stats.averagePercentage);
    }
  }

  const overallPerformance = approvedScores.length > 0
    ? roundNum(approvedScores.reduce((a, b) => a + b, 0) / approvedScores.length, 2)
    : null;
  const completionRate = totalParticipants > 0 ? roundNum((totalMarked / totalParticipants) * 100, 1) : null;

  return {
    success: true,
    examinations: exams,
    summary: {
      totalExaminations: exams.filter(e => e.status !== 'cancelled').length,
      upcomingExaminations: upcoming,
      activeExaminations: active,
      completedExaminations: completed,
      resultsAwaitingSubmission: awaitingSubmission,
      resultsAwaitingApproval: awaitingApproval,
      publishedResults: published,
      classesParticipating: participatingClassIds.size,
      overallSchoolPerformance: overallPerformance,
      completionRate
    }
  };
}

// =============================================================================
// SYSTEM 1B: MARKS ENTRY, VALIDATION, CSV IMPORT & APPROVAL WORKFLOW
// =============================================================================

function getExamMarksSheet(schoolId, examId, actor = {}, teacherDbLoader = null) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const examRow = db.prepare('SELECT * FROM school_examinations WHERE id = ? AND school_id = ?').get(examId, sId);
  if (!examRow) return { success: false, statusCode: 404, error: 'Examination not found in your school.' };

  const actorRole = String(actor.role || '').toLowerCase();
  const actorUser = String(actor.username || '').toLowerCase();
  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(actorRole);
  if (!isHeadTeacher && String(examRow.assigned_teacher_username || '').toLowerCase() !== actorUser) {
    return { success: false, statusCode: 403, error: 'You are not authorised to view or enter marks for this examination.' };
  }

  // Sync any newly enrolled class students into exam_results as 'not_marked' (never overwrites entered marks!)
  const enrolled = getClassEnrolledStudents(sId, examRow.class_id, teacherDbLoader);
  const nowIso = new Date().toISOString();
  if (enrolled.length > 0 && examRow.status !== 'cancelled') {
    const ins = db.prepare(`
      INSERT OR IGNORE INTO exam_results (
        id, exam_id, school_id, academic_year, academic_term, grade, class_id, subject,
        student_user_id, student_username, student_name, admission_number,
        marks_obtained, max_marks, percentage, performance_level_code, performance_level_label,
        status, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, NULL, NULL, NULL, 'not_marked', ?)
    `);
    for (const stu of enrolled) {
      ins.run(
        uid('res'), examId, sId, examRow.academic_year, examRow.academic_term, examRow.grade, examRow.class_id, examRow.subject,
        stu.studentUserId, stu.studentUsername, stu.studentName, stu.admissionNumber || '',
        Number(examRow.max_marks), nowIso
      );
    }
  }

  const rows = db.prepare(`
    SELECT * FROM exam_results
    WHERE exam_id = ? AND school_id = ?
    ORDER BY student_name ASC
  `).all(examId, sId);

  const history = db.prepare(`
    SELECT * FROM exam_approval_history WHERE exam_id = ? ORDER BY created_at DESC LIMIT 30
  `).all(examId);

  const amendments = db.prepare(`
    SELECT * FROM exam_result_amendments WHERE exam_id = ? ORDER BY created_at DESC LIMIT 50
  `).all(examId);

  const policy = getSchoolAcademicPolicy(sId);
  const statsMap = getExamStatsMap([examId]);

  return {
    success: true,
    examination: formatExamRow(examRow, statsMap.get(examId)),
    policy,
    results: rows.map(formatResultRow),
    approvalHistory: history,
    amendments
  };
}

function validateAndComputeSingleMark(entry, maxMarks, policy) {
  const rawStatus = String(entry.status || '').trim().toLowerCase();
  const hasMarksVal = entry.marksObtained !== undefined && entry.marksObtained !== null && String(entry.marksObtained).trim() !== '';

  if (rawStatus === 'absent') {
    if (policy.absentCountsAsZero) {
      const band = resolvePerformanceBand(0, policy);
      return { valid: true, marksObtained: 0, percentage: 0, status: 'absent', code: band.code, label: band.label };
    }
    return { valid: true, marksObtained: null, percentage: null, status: 'absent', code: null, label: null };
  }
  if (rawStatus === 'exempted') {
    return { valid: true, marksObtained: null, percentage: null, status: 'exempted', code: null, label: null };
  }
  if (!hasMarksVal) {
    // CRITICAL RULE: Empty marks MUST NEVER automatically become zero!
    return { valid: true, marksObtained: null, percentage: null, status: 'not_marked', code: null, label: null };
  }

  const num = Number(entry.marksObtained);
  if (!Number.isFinite(num)) {
    return { valid: false, error: `Invalid mark "${entry.marksObtained}". Marks must be a valid number.` };
  }
  if (num < 0) {
    return { valid: false, error: `Marks cannot be negative (${num}).` };
  }
  if (num > maxMarks) {
    return { valid: false, error: `Marks obtained (${num}) cannot exceed maximum marks (${maxMarks}).` };
  }

  const roundedMarks = roundNum(num, policy.roundingDecimals ?? 2);
  const pct = roundNum((roundedMarks / maxMarks) * 100, policy.roundingDecimals ?? 2);
  const band = resolvePerformanceBand(pct, policy);
  return {
    valid: true,
    marksObtained: roundedMarks,
    percentage: pct,
    status: 'draft',
    code: band.code,
    label: band.label
  };
}

function saveExamMarksDraft(schoolId, examId, entries = [], actor = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const examRow = db.prepare('SELECT * FROM school_examinations WHERE id = ? AND school_id = ?').get(examId, sId);
  if (!examRow) return { success: false, statusCode: 404, error: 'Examination not found in your school.' };

  const actorRole = String(actor.role || '').toLowerCase();
  const actorUser = String(actor.username || '').toLowerCase();
  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(actorRole);

  if (!isHeadTeacher && String(examRow.assigned_teacher_username || '').toLowerCase() !== actorUser) {
    return { success: false, statusCode: 403, error: 'You are not authorised to enter marks for this examination.' };
  }
  if (examRow.status === 'cancelled') {
    return { success: false, statusCode: 409, error: 'Cannot enter marks for a cancelled examination.' };
  }
  if (['approved', 'published'].includes(examRow.results_workflow_status)) {
    return {
      success: false,
      statusCode: 409,
      code: 'RESULTS_LOCKED_AMENDMENT_REQUIRED',
      error: 'Approved and published results are locked and cannot be silently overwritten. Use the authorised post-publication amendment process.'
    };
  }
  if (examRow.results_workflow_status === 'submitted' && !isHeadTeacher) {
    return {
      success: false,
      statusCode: 409,
      error: 'Results have already been submitted for Head Teacher review. Wait for approval or return for correction.'
    };
  }

  if (!Array.isArray(entries) || entries.length === 0) {
    return { success: false, statusCode: 400, error: 'At least one mark entry is required.' };
  }

  const policy = getSchoolAcademicPolicy(sId);
  const maxMarks = Number(examRow.max_marks);
  const validationErrors = [];
  const prepared = [];

  for (const item of entries) {
    const stuId = String(item.studentUserId || '').trim();
    if (!stuId) {
      validationErrors.push({ studentUserId: '', error: 'Missing student identifier.' });
      continue;
    }
    const existing = db.prepare('SELECT * FROM exam_results WHERE exam_id = ? AND student_user_id = ? AND school_id = ?').get(examId, stuId, sId);
    if (!existing) {
      validationErrors.push({ studentUserId: stuId, error: `Student "${stuId}" is not enrolled in this examination.` });
      continue;
    }
    if (['approved', 'published'].includes(existing.status)) {
      validationErrors.push({ studentUserId: stuId, error: `Result for ${existing.student_name} is already ${existing.status} and cannot be overwritten.` });
      continue;
    }
    const check = validateAndComputeSingleMark(item, maxMarks, policy);
    if (!check.valid) {
      validationErrors.push({ studentUserId: stuId, studentName: existing.student_name, error: check.error });
      continue;
    }
    prepared.push({
      id: existing.id,
      studentUserId: stuId,
      marksObtained: check.marksObtained,
      percentage: check.percentage,
      code: check.code,
      label: check.label,
      status: check.status,
      comment: item.teacherComment !== undefined ? String(item.teacherComment || '').trim().slice(0, 400) : (existing.teacher_comment || '')
    });
  }

  if (validationErrors.length > 0) {
    return {
      success: false,
      statusCode: 400,
      code: 'MARKS_VALIDATION_FAILED',
      error: validationErrors[0].error,
      validationErrors
    };
  }

  const nowIso = new Date().toISOString();
  assessmentDb.runTransaction((tx) => {
    const upd = tx.prepare(`
      UPDATE exam_results
      SET marks_obtained = ?, percentage = ?, performance_level_code = ?, performance_level_label = ?,
          status = ?, teacher_comment = ?, entered_by_user_id = ?, entered_by_name = ?, updated_at = ?
      WHERE id = ? AND exam_id = ?
    `);
    for (const p of prepared) {
      upd.run(
        p.marksObtained, p.percentage, p.code, p.label,
        p.status, p.comment,
        actor.userId || actor.username || null,
        actor.displayName || actor.username || 'Teacher',
        nowIso, p.id, examId
      );
    }
    tx.prepare(`
      UPDATE school_examinations
      SET results_workflow_status = CASE WHEN results_workflow_status = 'open' THEN 'draft' ELSE results_workflow_status END,
          status = CASE WHEN status = 'scheduled' THEN 'active' ELSE status END,
          updated_at = ?
      WHERE id = ?
    `).run(nowIso, examId);
  });

  const sheet = getExamMarksSheet(sId, examId, actor);
  return {
    success: true,
    savedCount: prepared.length,
    examination: sheet.examination,
    results: sheet.results
  };
}

// CSV Spreadsheet Bulk Marks Import (Preview + Validated Commit)
function parseCsvLines(csvText) {
  const lines = String(csvText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim().length > 0);
  const rows = [];
  for (const line of lines) {
    const cells = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    rows.push(cells);
  }
  return rows;
}

function previewMarksCsvImport(schoolId, examId, csvText, actor = {}, teacherDbLoader = null) {
  const sheet = getExamMarksSheet(schoolId, examId, actor, teacherDbLoader);
  if (!sheet.success) return sheet;

  const exam = sheet.examination;
  if (['approved', 'published'].includes(exam.resultsWorkflowStatus)) {
    return { success: false, statusCode: 409, error: 'Cannot import marks into an approved or published examination.' };
  }

  const parsed = parseCsvLines(csvText);
  if (parsed.length < 2) {
    return { success: false, statusCode: 400, error: 'CSV file must contain a header row and at least one student row.' };
  }

  const headers = parsed[0].map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const findCol = (...names) => headers.findIndex(h => names.includes(h));
  const idxAdm = findCol('admissionnumber', 'admissionno', 'admno', 'admission');
  const idxUser = findCol('username', 'studentusername', 'studentid', 'userid');
  const idxName = findCol('studentname', 'name', 'fullname');
  const idxMarks = findCol('marksobtained', 'marks', 'score', 'mark');
  const idxStatus = findCol('status', 'attendancestatus');
  const idxComment = findCol('comment', 'teachercomment', 'remarks');

  if (idxAdm === -1 && idxUser === -1 && idxName === -1) {
    return { success: false, statusCode: 400, error: 'CSV header must include at least one student identifier column: admission_number, username, or student_name.' };
  }
  if (idxMarks === -1 && idxStatus === -1) {
    return { success: false, statusCode: 400, error: 'CSV header must include a marks_obtained (or marks) column.' };
  }

  const byAdm = new Map();
  const byUser = new Map();
  const byName = new Map();
  for (const r of sheet.results) {
    if (r.admissionNumber) byAdm.set(r.admissionNumber.toLowerCase(), r);
    if (r.studentUsername) byUser.set(r.studentUsername.toLowerCase(), r);
    if (r.studentName) byName.set(r.studentName.toLowerCase(), r);
  }

  const seenStudentIds = new Set();
  const validRows = [];
  const rejectedRows = [];
  const policy = sheet.policy;

  for (let i = 1; i < parsed.length; i++) {
    const cols = parsed[i];
    const rowNum = i + 1;
    const adm = idxAdm >= 0 ? String(cols[idxAdm] || '').trim() : '';
    const uname = idxUser >= 0 ? String(cols[idxUser] || '').trim() : '';
    const sname = idxName >= 0 ? String(cols[idxName] || '').trim() : '';
    const rawMarks = idxMarks >= 0 ? String(cols[idxMarks] || '').trim() : '';
    const rawStatus = idxStatus >= 0 ? String(cols[idxStatus] || '').trim().toLowerCase() : '';
    const comment = idxComment >= 0 ? String(cols[idxComment] || '').trim() : '';

    const matched = (adm && byAdm.get(adm.toLowerCase())) ||
      (uname && byUser.get(uname.toLowerCase())) ||
      (sname && byName.get(sname.toLowerCase())) || null;

    if (!matched) {
      rejectedRows.push({ rowNumber: rowNum, identifier: adm || uname || sname || '(blank)', reason: 'Student not found in this examination class roster.' });
      continue;
    }
    if (seenStudentIds.has(matched.studentUserId)) {
      rejectedRows.push({ rowNumber: rowNum, identifier: matched.studentName, reason: 'Duplicate student row detected in CSV import.' });
      continue;
    }
    seenStudentIds.add(matched.studentUserId);

    const calc = validateAndComputeSingleMark({ marksObtained: rawMarks, status: rawStatus }, exam.maxMarks, policy);
    if (!calc.valid) {
      rejectedRows.push({ rowNumber: rowNum, identifier: matched.studentName, reason: calc.error });
      continue;
    }

    validRows.push({
      rowNumber: rowNum,
      studentUserId: matched.studentUserId,
      studentUsername: matched.studentUsername,
      studentName: matched.studentName,
      admissionNumber: matched.admissionNumber,
      marksObtained: calc.marksObtained,
      percentage: calc.percentage,
      status: calc.status,
      performanceLevelCode: calc.code,
      teacherComment: comment
    });
  }

  return {
    success: true,
    examId,
    examName: exam.name,
    maxMarks: exam.maxMarks,
    totalCsvRows: parsed.length - 1,
    validCount: validRows.length,
    rejectedCount: rejectedRows.length,
    validRows,
    rejectedRows
  };
}

function submitExamResults(schoolId, examId, actor = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const examRow = db.prepare('SELECT * FROM school_examinations WHERE id = ? AND school_id = ?').get(examId, sId);
  if (!examRow) return { success: false, statusCode: 404, error: 'Examination not found in your school.' };

  const actorRole = String(actor.role || '').toLowerCase();
  const actorUser = String(actor.username || '').toLowerCase();
  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(actorRole);
  if (!isHeadTeacher && String(examRow.assigned_teacher_username || '').toLowerCase() !== actorUser) {
    return { success: false, statusCode: 403, error: 'You are not authorised to submit results for this examination.' };
  }
  if (examRow.status === 'cancelled') {
    return { success: false, statusCode: 409, error: 'Cannot submit results for a cancelled examination.' };
  }
  if (['approved', 'published'].includes(examRow.results_workflow_status)) {
    return { success: false, statusCode: 409, error: 'Results for this examination are already approved/published.' };
  }

  const results = db.prepare('SELECT * FROM exam_results WHERE exam_id = ? AND school_id = ?').all(examId, sId);
  if (results.length === 0) {
    return { success: false, statusCode: 400, error: 'No students are enrolled in this examination.' };
  }
  const markedOrAccounted = results.filter(r => r.marks_obtained !== null || r.status === 'absent' || r.status === 'exempted');
  if (markedOrAccounted.length === 0) {
    return { success: false, statusCode: 400, error: 'Enter at least one student mark (or mark students absent/exempted) before submitting for Head Teacher approval.' };
  }

  const unmarkedStudents = results.filter(r => r.status === 'not_marked').map(r => r.student_name);
  const nowIso = new Date().toISOString();

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      UPDATE exam_results
      SET status = CASE WHEN status IN ('draft', 'returned') THEN 'submitted' ELSE status END,
          submitted_at = CASE WHEN status IN ('draft', 'returned', 'absent', 'exempted') THEN ? ELSE submitted_at END,
          updated_at = ?
      WHERE exam_id = ? AND school_id = ?
    `).run(nowIso, nowIso, examId, sId);

    tx.prepare(`
      UPDATE school_examinations
      SET results_workflow_status = 'submitted',
          status = 'completed',
          submitted_at = ?,
          submitted_by = ?,
          updated_at = ?
      WHERE id = ? AND school_id = ?
    `).run(nowIso, actor.displayName || actor.username || 'Teacher', nowIso, examId, sId);

    tx.prepare(`
      INSERT INTO exam_approval_history (id, exam_id, school_id, action, actor_user_id, actor_name, actor_role, notes, created_at)
      VALUES (?, ?, ?, 'submitted', ?, ?, ?, ?, ?)
    `).run(
      uid('eah'), examId, sId, actor.userId || null, actor.displayName || actor.username || 'Teacher', actorRole,
      unmarkedStudents.length > 0 ? `Submitted with ${unmarkedStudents.length} unmarked student(s): ${unmarkedStudents.slice(0, 5).join(', ')}` : 'All students accounted for and submitted for Head Teacher approval.',
      nowIso
    );
  });

  const updated = db.prepare('SELECT * FROM school_examinations WHERE id = ?').get(examId);
  return {
    success: true,
    examination: formatExamRow(updated, getExamStatsMap([examId]).get(examId)),
    unmarkedCount: unmarkedStudents.length,
    unmarkedStudents
  };
}

function reviewExamResults(schoolId, examId, { decision, notes = '' } = {}, actor = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const actorRole = String(actor.role || '').toLowerCase();
  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(actorRole);
  if (!isHeadTeacher) {
    return { success: false, statusCode: 403, error: 'Only an authorised Head Teacher or school academic administrator may approve, return, or publish examination results.' };
  }

  const examRow = db.prepare('SELECT * FROM school_examinations WHERE id = ? AND school_id = ?').get(examId, sId);
  if (!examRow) return { success: false, statusCode: 404, error: 'Examination not found in your school.' };

  const dec = String(decision || '').trim().toLowerCase();
  if (!['approve', 'return', 'publish'].includes(dec)) {
    return { success: false, statusCode: 400, error: 'Decision must be "approve", "return", or "publish".' };
  }

  if (dec === 'approve' && !['submitted', 'draft', 'returned'].includes(examRow.results_workflow_status)) {
    return { success: false, statusCode: 409, error: `Cannot approve examination currently in "${examRow.results_workflow_status}" state.` };
  }
  if (dec === 'return' && examRow.results_workflow_status !== 'submitted') {
    return { success: false, statusCode: 409, error: 'Only submitted results can be returned to the teacher for correction.' };
  }
  if (dec === 'publish' && examRow.results_workflow_status !== 'approved') {
    return { success: false, statusCode: 409, error: 'Results must be officially approved before they can be published.' };
  }

  const nowIso = new Date().toISOString();
  const actorName = actor.displayName || actor.username || 'Head Teacher';

  assessmentDb.runTransaction((tx) => {
    if (dec === 'approve') {
      tx.prepare(`
        UPDATE exam_results
        SET status = CASE WHEN status IN ('submitted', 'draft', 'returned', 'pending_verification') THEN 'approved' ELSE status END,
            approved_at = ?, approved_by = ?, updated_at = ?
        WHERE exam_id = ? AND school_id = ? AND status NOT IN ('not_marked')
      `).run(nowIso, actorName, nowIso, examId, sId);

      tx.prepare(`
        UPDATE school_examinations
        SET results_workflow_status = 'approved', reviewed_at = ?, reviewed_by = ?, review_notes = ?, updated_at = ?
        WHERE id = ? AND school_id = ?
      `).run(nowIso, actorName, String(notes || '').trim(), nowIso, examId, sId);
    } else if (dec === 'return') {
      tx.prepare(`
        UPDATE exam_results
        SET status = CASE WHEN status = 'submitted' THEN 'returned' ELSE status END,
            updated_at = ?
        WHERE exam_id = ? AND school_id = ?
      `).run(nowIso, examId, sId);

      tx.prepare(`
        UPDATE school_examinations
        SET results_workflow_status = 'returned', reviewed_at = ?, reviewed_by = ?, review_notes = ?, updated_at = ?
        WHERE id = ? AND school_id = ?
      `).run(nowIso, actorName, String(notes || 'Returned for correction.').trim(), nowIso, examId, sId);
    } else if (dec === 'publish') {
      tx.prepare(`
        UPDATE exam_results
        SET status = CASE WHEN status = 'approved' THEN 'published' ELSE status END,
            published_at = ?, published_by = ?, updated_at = ?
        WHERE exam_id = ? AND school_id = ? AND status NOT IN ('not_marked')
      `).run(nowIso, actorName, nowIso, examId, sId);

      tx.prepare(`
        UPDATE school_examinations
        SET results_workflow_status = 'published', status = 'completed', published_at = ?, published_by = ?, updated_at = ?
        WHERE id = ? AND school_id = ?
      `).run(nowIso, actorName, nowIso, examId, sId);
    }

    tx.prepare(`
      INSERT INTO exam_approval_history (id, exam_id, school_id, action, actor_user_id, actor_name, actor_role, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(uid('eah'), examId, sId, dec === 'approve' ? 'approved' : (dec === 'return' ? 'returned' : 'published'), actor.userId || null, actorName, actorRole, String(notes || '').trim(), nowIso);
  });

  // Cascade update: sync student academic snapshots on approve/publish
  if (dec === 'approve' || dec === 'publish') {
    const affectedStudents = db.prepare('SELECT DISTINCT student_user_id FROM exam_results WHERE exam_id = ?').all(examId);
    for (const s of affectedStudents) {
      refreshStudentAcademicSnapshot(sId, s.student_user_id, examRow.academic_year, examRow.academic_term);
    }
  }

  const updated = db.prepare('SELECT * FROM school_examinations WHERE id = ?').get(examId);
  const affectedStudents = db.prepare('SELECT student_user_id, student_username, student_name FROM exam_results WHERE exam_id = ? AND status IN (\'approved\',\'published\',\'absent\',\'exempted\')').all(examId);
  return {
    success: true,
    examination: formatExamRow(updated, getExamStatsMap([examId]).get(examId)),
    affectedStudents
  };
}

function amendApprovedResult(schoolId, examId, resultId, { updatedMarks, updatedStatus, reason } = {}, actor = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const actorRole = String(actor.role || '').toLowerCase();
  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(actorRole);
  if (!isHeadTeacher) {
    return { success: false, statusCode: 403, error: 'Only an authorised Head Teacher may commit an official post-approval/post-publication result amendment.' };
  }

  const cleanReason = String(reason || '').trim();
  if (cleanReason.length < 5) {
    return { success: false, statusCode: 400, error: 'A clear audit reason (minimum 5 characters) is mandatory for amending an approved or published result.' };
  }

  const examRow = db.prepare('SELECT * FROM school_examinations WHERE id = ? AND school_id = ?').get(examId, sId);
  const resRow = db.prepare('SELECT * FROM exam_results WHERE id = ? AND exam_id = ? AND school_id = ?').get(resultId, examId, sId);
  if (!examRow || !resRow) return { success: false, statusCode: 404, error: 'Examination result record not found.' };

  const policy = getSchoolAcademicPolicy(sId);
  const calc = validateAndComputeSingleMark({
    marksObtained: updatedMarks,
    status: updatedStatus || (resRow.status === 'published' || resRow.status === 'approved' ? '' : resRow.status)
  }, Number(examRow.max_marks), policy);

  if (!calc.valid) return { success: false, statusCode: 400, error: calc.error };

  // Preserve published/approved lifecycle status unless explicitly set to absent/exempted/not_marked
  let finalStatus = calc.status;
  if (finalStatus === 'draft') {
    finalStatus = examRow.results_workflow_status === 'published' ? 'published' : 'approved';
  }

  const nowIso = new Date().toISOString();
  const actorName = actor.displayName || actor.username || 'Head Teacher';
  const amendId = uid('amd');

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      INSERT INTO exam_result_amendments (
        id, result_id, exam_id, school_id, student_user_id,
        original_marks, updated_marks, original_percentage, updated_percentage,
        original_status, updated_status, reason,
        requested_by_user_id, requested_by_name, requested_by_role,
        approved_by_user_id, approved_by_name, status, created_at, resolved_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?)
    `).run(
      amendId, resRow.id, examId, sId, resRow.student_user_id,
      resRow.marks_obtained, calc.marksObtained, resRow.percentage, calc.percentage,
      resRow.status, finalStatus, cleanReason,
      actor.userId || null, actorName, actorRole,
      actor.userId || null, actorName, nowIso, nowIso
    );

    tx.prepare(`
      UPDATE exam_results
      SET marks_obtained = ?, percentage = ?, performance_level_code = ?, performance_level_label = ?,
          status = ?, updated_at = ?
      WHERE id = ?
    `).run(calc.marksObtained, calc.percentage, calc.code, calc.label, finalStatus, nowIso, resRow.id);

    tx.prepare(`
      INSERT INTO exam_approval_history (id, exam_id, school_id, action, actor_user_id, actor_name, actor_role, notes, created_at)
      VALUES (?, ?, ?, 'amended', ?, ?, ?, ?, ?)
    `).run(uid('eah'), examId, sId, actor.userId || null, actorName, actorRole, `Amended ${resRow.student_name}: ${resRow.marks_obtained ?? resRow.status} -> ${calc.marksObtained ?? finalStatus}. Reason: ${cleanReason}`, nowIso);

    // Flag any existing report card for this student + term as needing refresh & recalculate its values immediately!
    tx.prepare(`
      UPDATE student_report_cards
      SET needs_refresh = 1, updated_at = ?
      WHERE school_id = ? AND student_user_id = ? AND academic_year = ? AND academic_term = ?
    `).run(nowIso, sId, resRow.student_user_id, examRow.academic_year, examRow.academic_term);
  });

  // Automatically recalculate dependent snapshot AND existing report card!
  refreshStudentAcademicSnapshot(sId, resRow.student_user_id, examRow.academic_year, examRow.academic_term);
  const existingRc = db.prepare(`
    SELECT id FROM student_report_cards
    WHERE school_id = ? AND student_user_id = ? AND academic_year = ? AND academic_term = ?
  `).get(sId, resRow.student_user_id, examRow.academic_year, examRow.academic_term);
  if (existingRc) {
    generateReportCardForStudent(sId, {
      studentUserId: resRow.student_user_id,
      academicYear: examRow.academic_year,
      academicTerm: examRow.academic_term,
      preserveCommentsAndStatus: true
    }, actor);
  }

  const freshRes = db.prepare('SELECT * FROM exam_results WHERE id = ?').get(resRow.id);
  const amendment = db.prepare('SELECT * FROM exam_result_amendments WHERE id = ?').get(amendId);
  return { success: true, result: formatResultRow(freshRes), amendment };
}

// =============================================================================
// SYSTEM 2: AUTOMATED KENYAN CBC REPORT CARD GENERATION & APPROVAL
// =============================================================================

function computeStudentTermSubjects(schoolId, studentUserId, academicYear, academicTerm, policy) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();

  // Pull ALL exams in this school + year + term where this student has a row
  const allRows = db.prepare(`
    SELECT r.*, e.name AS exam_name, e.exam_type, e.assessment_category, e.results_workflow_status, e.status AS exam_status
    FROM exam_results r
    JOIN school_examinations e ON e.id = r.exam_id
    WHERE r.school_id = ? AND r.student_user_id = ?
      AND r.academic_year = ? AND r.academic_term = ?
      AND e.status != 'cancelled'
    ORDER BY r.subject ASC, e.schedule_date ASC
  `).all(sId, studentUserId, Number(academicYear), String(academicTerm));

  const missingItems = [];
  const subjectMap = new Map();

  for (const row of allRows) {
    const subj = row.subject;
    if (!subjectMap.has(subj)) {
      subjectMap.set(subj, {
        subject: subj,
        caAssessments: [],
        examAssessments: [],
        allAssessments: [],
        teacherComments: []
      });
    }
    const bucket = subjectMap.get(subj);

    // Check completeness: unapproved or unmarked exam results MUST flag report card incomplete!
    if (!['approved', 'published'].includes(row.results_workflow_status)) {
      missingItems.push({
        type: 'unapproved_exam',
        examId: row.exam_id,
        examName: row.exam_name,
        subject: subj,
        reason: `${subj} — "${row.exam_name}" is currently "${row.results_workflow_status}" and awaiting Head Teacher approval.`
      });
      continue;
    }
    if (row.status === 'not_marked') {
      missingItems.push({
        type: 'missing_mark',
        examId: row.exam_id,
        examName: row.exam_name,
        subject: subj,
        reason: `${subj} — "${row.exam_name}" has no recorded mark (not yet marked).`
      });
      continue;
    }

    const item = {
      examId: row.exam_id,
      examName: row.exam_name,
      examType: row.exam_type,
      category: row.assessment_category || 'exam',
      marksObtained: row.marks_obtained !== null ? Number(row.marks_obtained) : null,
      maxMarks: Number(row.max_marks),
      percentage: row.percentage !== null ? Number(row.percentage) : null,
      status: row.status,
      teacherComment: row.teacher_comment || ''
    };
    bucket.allAssessments.push(item);
    if (item.category === 'continuous_assessment') bucket.caAssessments.push(item);
    else bucket.examAssessments.push(item);
    if (item.teacherComment) bucket.teacherComments.push(item.teacherComment);
  }

  if (allRows.length === 0) {
    missingItems.push({
      type: 'no_examinations',
      reason: `No scheduled or approved examinations were found for ${academicTerm} ${academicYear}.`
    });
  }

  const subjects = [];
  let sumWeightedPct = 0;
  let scoredSubjectsCount = 0;
  let totalMarksObtained = 0;
  let totalMaxMarks = 0;

  for (const [subj, b] of subjectMap.entries()) {
    const scoredCa = b.caAssessments.filter(a => a.percentage !== null);
    const scoredEx = b.examAssessments.filter(a => a.percentage !== null);
    const allScored = b.allAssessments.filter(a => a.percentage !== null);

    const caAvg = scoredCa.length > 0 ? roundNum(scoredCa.reduce((s, a) => s + a.percentage, 0) / scoredCa.length, policy.roundingDecimals) : null;
    const examAvg = scoredEx.length > 0 ? roundNum(scoredEx.reduce((s, a) => s + a.percentage, 0) / scoredEx.length, policy.roundingDecimals) : null;

    let finalPct = null;
    let weightingApplied = '';
    if (caAvg !== null && examAvg !== null) {
      finalPct = roundNum((caAvg * policy.caWeight) + (examAvg * policy.examWeight), policy.roundingDecimals);
      weightingApplied = `Weighted (${Math.round(policy.caWeight * 100)}% CA + ${Math.round(policy.examWeight * 100)}% Exam)`;
    } else if (examAvg !== null) {
      finalPct = examAvg;
      weightingApplied = 'Examination Average';
    } else if (caAvg !== null) {
      finalPct = caAvg;
      weightingApplied = 'Continuous Assessment Average';
    }

    const subjMarksObt = allScored.reduce((s, a) => s + Number(a.marksObtained || 0), 0);
    const subjMaxMarks = allScored.reduce((s, a) => s + Number(a.maxMarks || 0), 0);
    if (allScored.length > 0) {
      totalMarksObtained += subjMarksObt;
      totalMaxMarks += subjMaxMarks;
    }

    const band = resolvePerformanceBand(finalPct, policy);
    const hasOnlyAbsentOrExempt = allScored.length === 0 && b.allAssessments.length > 0;
    const statusLabel = hasOnlyAbsentOrExempt
      ? (b.allAssessments.every(a => a.status === 'exempted') ? 'Exempted' : 'Absent')
      : (allScored.length === 0 ? 'Pending Approval' : 'Approved');

    if (finalPct !== null) {
      sumWeightedPct += finalPct;
      scoredSubjectsCount++;
    }

    subjects.push({
      subject: subj,
      assessments: b.allAssessments,
      caAverage: caAvg,
      examAverage: examAvg,
      finalPercentage: finalPct,
      marksObtained: allScored.length > 0 ? roundNum(subjMarksObt, policy.roundingDecimals) : null,
      maxMarks: allScored.length > 0 ? roundNum(subjMaxMarks, policy.roundingDecimals) : null,
      weightingApplied,
      performanceLevelCode: band.code,
      performanceLevelLabel: band.label,
      performanceDescriptor: band.descriptor,
      status: statusLabel,
      teacherComment: b.teacherComments.join(' ').trim()
    });
  }

  const overallAverage = scoredSubjectsCount > 0 ? roundNum(sumWeightedPct / scoredSubjectsCount, policy.roundingDecimals) : null;
  const overallBand = resolvePerformanceBand(overallAverage, policy);
  const completenessStatus = (missingItems.length === 0 && scoredSubjectsCount > 0) ? 'complete' : 'incomplete';

  // Auto-derive constructive strengths & improvement areas from real approved scores
  const ranked = subjects.filter(s => s.finalPercentage !== null).sort((a, b) => b.finalPercentage - a.finalPercentage);
  const strengths = ranked.filter(s => s.finalPercentage >= 65).slice(0, 3).map(s => `${s.subject} (${s.finalPercentage}% — ${s.performanceLevelLabel})`);
  const improvementAreas = ranked.filter(s => s.finalPercentage < policy.supportLowScoreThreshold).slice(-3).map(s => `${s.subject} (${s.finalPercentage}% — targeted practice recommended)`);

  return {
    subjects,
    missingItems,
    completenessStatus,
    overallAverage,
    overallPerformanceCode: overallBand.code,
    overallPerformanceLabel: overallBand.label,
    totalMarksObtained: totalMaxMarks > 0 ? roundNum(totalMarksObtained, policy.roundingDecimals) : null,
    totalMaxMarks: totalMaxMarks > 0 ? roundNum(totalMaxMarks, policy.roundingDecimals) : null,
    strengths,
    improvementAreas
  };
}

function generateReportCardForStudent(schoolId, {
  studentUserId, academicYear, academicTerm, teacherOverallComment, headteacherComment, nextSteps, preserveCommentsAndStatus = false
} = {}, actor = {}, teacherDbLoader = null) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const year = Number(academicYear || platformConfig.CURRENT_ACADEMIC_YEAR);
  const term = String(academicTerm || platformConfig.getAcademicYearSettings().currentTerm || 'Term 1').trim();
  if (!VALID_TERMS.includes(term)) return { success: false, statusCode: 400, error: 'Invalid academic term.' };

  const school = db.prepare('SELECT * FROM schools WHERE id = ?').get(sId);
  if (!school) return { success: false, statusCode: 404, error: 'School not found.' };

  // Locate student in school_student_memberships (active or historical if viewing past term)
  const stuMem = db.prepare(`
    SELECT * FROM school_student_memberships
    WHERE school_id = ? AND (student_user_id = ? OR LOWER(student_username) = LOWER(?))
    ORDER BY CASE WHEN status = 'active' THEN 0 ELSE 1 END, enrolled_at DESC
    LIMIT 1
  `).get(sId, studentUserId, studentUserId);
  if (!stuMem) return { success: false, statusCode: 404, error: 'Student not found in your school.' };

  // Primary class association (from SQLite school_class_enrolments + teacher_db pathway enrichment)
  const clsEnrol = db.prepare(`
    SELECT e.class_id, e.class_name, e.grade
    FROM school_class_enrolments e
    WHERE e.school_id = ? AND e.student_user_id = ?
    ORDER BY CASE WHEN e.status = 'active' THEN 0 ELSE 1 END, e.enrolled_at DESC
    LIMIT 1
  `).get(sId, stuMem.student_user_id);

  let resolvedPathway = null;
  if (typeof teacherDbLoader === 'function' && clsEnrol?.class_id) {
    try {
      const tdb = teacherDbLoader();
      resolvedPathway = tdb?.classes?.[clsEnrol.class_id]?.pathway || null;
    } catch (_e) {}
  }

  const policy = getSchoolAcademicPolicy(sId);
  const computed = computeStudentTermSubjects(sId, stuMem.student_user_id, year, term, policy);
  const resolvedGrade = kenyanCurriculumConfig.normalizeGradeLabel(stuMem.grade || clsEnrol?.grade || 'Grade 7') || 'Grade 7';
  const currMeta = getCurriculumStructureForGrade(resolvedGrade, resolvedPathway);

  let admissionNumber = '';
  if (typeof teacherDbLoader === 'function') {
    try {
      const tdb = teacherDbLoader();
      const sObj = Object.values(tdb?.students || {}).find(s => s && (s.userId === stuMem.student_user_id || String(s.username || '').toLowerCase() === String(stuMem.student_username || '').toLowerCase()));
      if (sObj && sObj.admissionNumber) admissionNumber = sObj.admissionNumber;
    } catch (_e) {}
  }
  if (!admissionNumber) {
    admissionNumber = `TG-${String(stuMem.student_username || stuMem.student_user_id).replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase()}`;
  }

  // Honest attendance summary (never fabricates attendance!)
  const attendanceSummary = {
    recorded: false,
    daysPresent: null,
    daysAbsent: null,
    totalSchoolDays: null,
    note: 'Attendance tracking not recorded for this term.'
  };

  const existing = db.prepare(`
    SELECT * FROM student_report_cards
    WHERE school_id = ? AND student_user_id = ? AND academic_year = ? AND academic_term = ?
  `).get(sId, stuMem.student_user_id, year, term);

  const nowIso = new Date().toISOString();
  const actorName = actor.displayName || actor.username || 'Head Teacher';
  const rcId = existing ? existing.id : uid('rc');

  const finalTeacherComment = teacherOverallComment !== undefined
    ? String(teacherOverallComment || '').trim()
    : (existing ? existing.teacher_overall_comment : '');
  const finalHtComment = headteacherComment !== undefined
    ? String(headteacherComment || '').trim()
    : (existing ? existing.headteacher_comment : '');
  const finalNextSteps = nextSteps !== undefined
    ? String(nextSteps || '').trim()
    : (existing ? existing.next_steps : (computed.improvementAreas.length > 0 ? `Focus revision on ${computed.improvementAreas.map(s => s.split(' (')[0]).join(', ')} ahead of the next assessment.` : 'Maintain consistent study habits and CBC competency revision.'));

  const nextStatus = (preserveCommentsAndStatus && existing)
    ? (computed.completenessStatus === 'incomplete' && existing.status === 'published' ? 'needs_refresh' : existing.status)
    : (existing && existing.status === 'published' ? 'published' : 'draft');

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      INSERT INTO student_report_cards (
        id, school_id, school_name, student_user_id, student_username, student_name, admission_number,
        grade, education_stage, pathway, class_id, class_name, academic_year, academic_term,
        completeness_status, missing_items_json, subjects_json,
        overall_average, overall_performance_code, overall_performance_label,
        total_marks_obtained, total_max_marks, attendance_summary_json,
        strengths_json, improvement_areas_json,
        teacher_overall_comment, headteacher_comment, next_steps, grading_policy_snapshot_json,
        status, needs_refresh, generated_by_user_id, generated_by_name, generated_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
      ON CONFLICT(school_id, student_user_id, academic_year, academic_term) DO UPDATE SET
        school_name = excluded.school_name,
        student_name = excluded.student_name,
        admission_number = excluded.admission_number,
        grade = excluded.grade,
        education_stage = excluded.education_stage,
        pathway = excluded.pathway,
        class_id = excluded.class_id,
        class_name = excluded.class_name,
        completeness_status = excluded.completeness_status,
        missing_items_json = excluded.missing_items_json,
        subjects_json = excluded.subjects_json,
        overall_average = excluded.overall_average,
        overall_performance_code = excluded.overall_performance_code,
        overall_performance_label = excluded.overall_performance_label,
        total_marks_obtained = excluded.total_marks_obtained,
        total_max_marks = excluded.total_max_marks,
        attendance_summary_json = excluded.attendance_summary_json,
        strengths_json = excluded.strengths_json,
        improvement_areas_json = excluded.improvement_areas_json,
        teacher_overall_comment = excluded.teacher_overall_comment,
        headteacher_comment = excluded.headteacher_comment,
        next_steps = excluded.next_steps,
        grading_policy_snapshot_json = excluded.grading_policy_snapshot_json,
        status = excluded.status,
        needs_refresh = 0,
        updated_at = excluded.updated_at
    `).run(
      rcId, sId, school.name, stuMem.student_user_id, stuMem.student_username, stuMem.student_name, admissionNumber,
      currMeta.grade, currMeta.stage, currMeta.pathway, clsEnrol?.class_id || null, clsEnrol?.class_name || '',
      year, term, computed.completenessStatus, JSON.stringify(computed.missingItems), JSON.stringify(computed.subjects),
      computed.overallAverage, computed.overallPerformanceCode, computed.overallPerformanceLabel,
      computed.totalMarksObtained, computed.totalMaxMarks, JSON.stringify(attendanceSummary),
      JSON.stringify(computed.strengths), JSON.stringify(computed.improvementAreas),
      finalTeacherComment, finalHtComment, finalNextSteps, JSON.stringify({
        caWeight: policy.caWeight, examWeight: policy.examWeight,
        absentCountsAsZero: policy.absentCountsAsZero,
        performanceBands: policy.performanceBands,
        policyNote: policy.policyNote
      }),
      nextStatus, actor.userId || null, actorName, nowIso, nowIso
    );

    tx.prepare(`
      INSERT INTO report_card_history (id, report_card_id, school_id, action, actor_user_id, actor_name, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(uid('rch'), rcId, sId, existing ? 'regenerated' : 'generated', actor.userId || null, actorName, `Completeness: ${computed.completenessStatus}`, nowIso);
  });

  refreshStudentAcademicSnapshot(sId, stuMem.student_user_id, year, term);
  const fresh = db.prepare('SELECT * FROM student_report_cards WHERE id = ?').get(rcId);
  return { success: true, reportCard: formatReportCardRow(fresh) };
}

function generateReportCardsBulk(schoolId, { academicYear, academicTerm, grade, classId, studentUserIds } = {}, actor = {}, teacherDbLoader = null) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const year = Number(academicYear || platformConfig.CURRENT_ACADEMIC_YEAR);
  const term = String(academicTerm || platformConfig.getAcademicYearSettings().currentTerm || 'Term 1').trim();

  let targetStudentIds = [];
  if (Array.isArray(studentUserIds) && studentUserIds.length > 0) {
    targetStudentIds = studentUserIds.map(x => String(x || '').trim()).filter(Boolean);
  } else if (classId) {
    const enrolled = getClassEnrolledStudents(sId, classId, teacherDbLoader);
    targetStudentIds = enrolled.map(s => s.studentUserId);
  } else {
    const where = ['school_id = ?', "status = 'active'"];
    const params = [sId];
    if (grade) { where.push('grade = ?'); params.push(String(grade)); }
    const rows = db.prepare(`SELECT student_user_id FROM school_student_memberships WHERE ${where.join(' AND ')} ORDER BY student_name ASC`).all(...params);
    targetStudentIds = rows.map(r => r.student_user_id);
  }

  if (targetStudentIds.length === 0) {
    return { success: false, statusCode: 400, error: 'No enrolled students matched the selected filter to generate report cards.' };
  }

  const generated = [];
  const errors = [];
  for (const stuId of targetStudentIds) {
    const r = generateReportCardForStudent(sId, { studentUserId: stuId, academicYear: year, academicTerm: term }, actor, teacherDbLoader);
    if (r.success) generated.push(r.reportCard);
    else errors.push({ studentUserId: stuId, error: r.error });
  }

  return {
    success: true,
    generatedCount: generated.length,
    completeCount: generated.filter(rc => rc.completenessStatus === 'complete').length,
    incompleteCount: generated.filter(rc => rc.completenessStatus === 'incomplete').length,
    reportCards: generated,
    errors
  };
}

function updateAndTransitionReportCard(schoolId, reportCardId, { action, teacherOverallComment, headteacherComment, nextSteps } = {}, actor = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const actorRole = String(actor.role || '').toLowerCase();
  const isHeadTeacher = ['school_admin', 'headteacher', 'admin', 'owner', 'platform_owner'].includes(actorRole);

  const row = db.prepare('SELECT * FROM student_report_cards WHERE id = ? AND school_id = ?').get(reportCardId, sId);
  if (!row) return { success: false, statusCode: 404, error: 'Report card not found in your school.' };

  const act = String(action || 'comment').trim().toLowerCase();
  if (['approve', 'publish'].includes(act) && !isHeadTeacher) {
    return { success: false, statusCode: 403, error: 'Only an authorised Head Teacher may approve or publish official report cards.' };
  }

  if (act === 'publish' && row.completeness_status !== 'complete') {
    return {
      success: false,
      statusCode: 409,
      code: 'REPORT_CARD_INCOMPLETE',
      error: 'Cannot publish an incomplete report card. Approve and complete all missing examination marks first, then regenerate the report card.',
      missingItems: parseJsonSafe(row.missing_items_json, [])
    };
  }
  if (act === 'publish' && row.status !== 'approved' && row.status !== 'published') {
    return { success: false, statusCode: 409, error: 'Report card must be officially approved before publication.' };
  }
  if (act === 'approve' && row.completeness_status !== 'complete') {
    return {
      success: false,
      statusCode: 409,
      code: 'REPORT_CARD_INCOMPLETE',
      error: 'Cannot approve an incomplete report card while examination marks are missing or unapproved.',
      missingItems: parseJsonSafe(row.missing_items_json, [])
    };
  }

  const nowIso = new Date().toISOString();
  const actorName = actor.displayName || actor.username || 'Head Teacher';

  const nextTeacherComment = teacherOverallComment !== undefined ? String(teacherOverallComment || '').trim() : row.teacher_overall_comment;
  const nextHtComment = (isHeadTeacher && headteacherComment !== undefined) ? String(headteacherComment || '').trim() : row.headteacher_comment;
  const nextStepsVal = nextSteps !== undefined ? String(nextSteps || '').trim() : row.next_steps;

  assessmentDb.runTransaction((tx) => {
    if (act === 'approve') {
      tx.prepare(`
        UPDATE student_report_cards
        SET teacher_overall_comment = ?, headteacher_comment = ?, next_steps = ?,
            status = 'approved', approved_by_user_id = ?, approved_by_name = ?, approved_at = ?, updated_at = ?
        WHERE id = ?
      `).run(nextTeacherComment, nextHtComment, nextStepsVal, actor.userId || null, actorName, nowIso, nowIso, reportCardId);
    } else if (act === 'publish') {
      tx.prepare(`
        UPDATE student_report_cards
        SET teacher_overall_comment = ?, headteacher_comment = ?, next_steps = ?,
            status = 'published', published_by_user_id = ?, published_by_name = ?, published_at = ?, updated_at = ?
        WHERE id = ?
      `).run(nextTeacherComment, nextHtComment, nextStepsVal, actor.userId || null, actorName, nowIso, nowIso, reportCardId);
    } else {
      tx.prepare(`
        UPDATE student_report_cards
        SET teacher_overall_comment = ?, headteacher_comment = ?, next_steps = ?, updated_at = ?
        WHERE id = ?
      `).run(nextTeacherComment, nextHtComment, nextStepsVal, nowIso, reportCardId);
    }
    tx.prepare(`
      INSERT INTO report_card_history (id, report_card_id, school_id, action, actor_user_id, actor_name, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(uid('rch'), reportCardId, sId, act, actor.userId || null, actorName, '', nowIso);
  });

  const fresh = db.prepare('SELECT * FROM student_report_cards WHERE id = ?').get(reportCardId);
  return { success: true, reportCard: formatReportCardRow(fresh) };
}

function listReportCards(schoolId, filters = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const where = ['school_id = ?'];
  const params = [sId];
  if (filters.academicYear) { where.push('academic_year = ?'); params.push(Number(filters.academicYear)); }
  if (filters.academicTerm) { where.push('academic_term = ?'); params.push(String(filters.academicTerm)); }
  if (filters.grade) { where.push('grade = ?'); params.push(String(filters.grade)); }
  if (filters.classId) {
    where.push('(class_id = ? OR EXISTS (SELECT 1 FROM school_class_enrolments e WHERE e.school_id = student_report_cards.school_id AND e.student_user_id = student_report_cards.student_user_id AND e.class_id = ?))');
    params.push(String(filters.classId), String(filters.classId));
  }
  if (filters.status) { where.push('status = ?'); params.push(String(filters.status)); }
  if (filters.studentUserId) { where.push('student_user_id = ?'); params.push(String(filters.studentUserId)); }

  const rows = db.prepare(`
    SELECT * FROM student_report_cards
    WHERE ${where.join(' AND ')}
    ORDER BY academic_year DESC, academic_term DESC, student_name ASC
  `).all(...params);

  return { success: true, reportCards: rows.map(formatReportCardRow) };
}

// =============================================================================
// SYSTEM 3: CENTRAL STUDENT PROFILE, EARLY SUPPORT INDICATORS & SCHOOL INSIGHTS
// =============================================================================

function refreshStudentAcademicSnapshot(schoolId, studentUserId, academicYear, academicTerm) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const year = Number(academicYear || platformConfig.CURRENT_ACADEMIC_YEAR);
  const term = String(academicTerm || 'Term 1');
  const policy = getSchoolAcademicPolicy(sId);
  const computed = computeStudentTermSubjects(sId, studentUserId, year, term, policy);
  const stuMem = db.prepare('SELECT * FROM school_student_memberships WHERE school_id = ? AND student_user_id = ? ORDER BY enrolled_at DESC LIMIT 1').get(sId, studentUserId);
  const clsEnrol = db.prepare(`
    SELECT e.class_id, e.class_name FROM school_class_enrolments e
    WHERE e.school_id = ? AND e.student_user_id = ? ORDER BY CASE WHEN e.status='active' THEN 0 ELSE 1 END, e.enrolled_at DESC LIMIT 1
  `).get(sId, studentUserId);

  const nowIso = new Date().toISOString();
  db.prepare(`
    INSERT INTO student_academic_snapshots (
      id, school_id, student_user_id, academic_year, academic_term, grade, class_id, class_name,
      overall_average, subjects_completed, homework_completion_rate, snapshot_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)
    ON CONFLICT(school_id, student_user_id, academic_year, academic_term) DO UPDATE SET
      grade = excluded.grade,
      class_id = excluded.class_id,
      class_name = excluded.class_name,
      overall_average = excluded.overall_average,
      subjects_completed = excluded.subjects_completed,
      snapshot_json = excluded.snapshot_json,
      updated_at = excluded.updated_at
  `).run(
    uid('snap'), sId, studentUserId, year, term,
    stuMem?.grade || 'Grade 7', clsEnrol?.class_id || null, clsEnrol?.class_name || '',
    computed.overallAverage, computed.subjects.filter(s => s.finalPercentage !== null).length,
    JSON.stringify({ subjects: computed.subjects.map(s => ({ subject: s.subject, finalPercentage: s.finalPercentage, code: s.performanceLevelCode })) }),
    nowIso, nowIso
  );
}

function computeEarlySupportIndicators({ examResults = [], homeworkCompletionRate = null, policy }) {
  const lowThreshold = Number(policy?.supportLowScoreThreshold ?? 50);
  const dropThreshold = Number(policy?.supportDeclineDropThreshold ?? 10);
  const indicators = [];

  const scored = examResults.filter(r => r.percentage !== null && ['approved', 'published'].includes(r.status));
  const absentOrMissing = examResults.filter(r => r.status === 'absent' || r.status === 'not_marked');

  if (scored.length === 0) {
    indicators.push({
      type: 'insufficient_evidence',
      severity: 'info',
      title: 'Limited Assessment Evidence',
      explanation: 'No approved examination marks are recorded yet for this learner. Additional assessment evidence is needed before evaluating performance trends.'
    });
  } else {
    const lowScores = scored.filter(r => Number(r.percentage) < lowThreshold);
    if (lowScores.length >= 2 || (scored.length === 1 && lowScores.length === 1)) {
      const subjs = Array.from(new Set(lowScores.map(r => r.subject))).join(', ');
      indicators.push({
        type: 'low_assessment_performance',
        severity: lowScores.length >= 2 ? 'high' : 'medium',
        title: 'Foundational Subject Support Recommended',
        explanation: `${lowScores.length} approved assessment(s) fell below the school-configured ${lowThreshold}% threshold (${subjs}). Guided revision and formative follow-up are recommended.`
      });
    }

    // Check chronological decline across at least 2 approved assessments
    const chrono = [...scored].sort((a, b) => String(a.updatedAt || '').localeCompare(String(b.updatedAt || '')));
    if (chrono.length >= 2) {
      const firstPct = Number(chrono[0].percentage);
      const latestPct = Number(chrono[chrono.length - 1].percentage);
      const drop = roundNum(firstPct - latestPct, 1);
      if (drop >= dropThreshold) {
        indicators.push({
          type: 'declining_trend',
          severity: 'medium',
          title: 'Declining Assessment Trend Observed',
          explanation: `Recent approved performance moved from ${firstPct}% to ${latestPct}% (−${drop} percentage points, exceeding the ${dropThreshold}% school alert threshold).`
        });
      }
    }
  }

  if (absentOrMissing.length >= 1) {
    indicators.push({
      type: 'missing_assessments',
      severity: 'medium',
      title: 'Missing or Absent Examination Records',
      explanation: `${absentOrMissing.length} scheduled examination(s) are marked absent or not yet marked. Confirm catch-up assessment arrangements where appropriate.`
    });
  }

  if (homeworkCompletionRate !== null && homeworkCompletionRate < 60) {
    indicators.push({
      type: 'low_homework_completion',
      severity: 'medium',
      title: 'Incomplete Homework Pattern',
      explanation: `Homework completion is currently ${homeworkCompletionRate}% (below 60%). Regular assignment check-ins may help maintain curriculum pacing.`
    });
  }

  return indicators;
}

function getCentralStudentAcademicProfile(schoolId, studentIdentifier, { viewerRole = 'headteacher', publishedOnly = false, dbUsersLoader = null, teacherDbLoader = null } = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const ident = String(studentIdentifier || '').trim();

  // Locate membership in this school (or across schools if student/parent looking up own user)
  const stuMem = sId
    ? db.prepare(`
        SELECT * FROM school_student_memberships
        WHERE school_id = ? AND (student_user_id = ? OR LOWER(student_username) = LOWER(?) OR id = ?)
        ORDER BY CASE WHEN status = 'active' THEN 0 ELSE 1 END, enrolled_at DESC LIMIT 1
      `).get(sId, ident, ident, ident)
    : db.prepare(`
        SELECT * FROM school_student_memberships
        WHERE (student_user_id = ? OR LOWER(student_username) = LOWER(?))
        ORDER BY CASE WHEN status = 'active' THEN 0 ELSE 1 END, enrolled_at DESC LIMIT 1
      `).get(ident, ident);

  if (!stuMem) {
    return { success: false, statusCode: 404, error: 'Student academic record not found.' };
  }

  const resolvedSchoolId = stuMem.school_id;
  const school = db.prepare('SELECT * FROM schools WHERE id = ?').get(resolvedSchoolId);
  const policy = getSchoolAcademicPolicy(resolvedSchoolId);

  // Enrolled classes & teachers
  const enrolledClasses = db.prepare(`
    SELECT e.class_id, e.status AS enrolment_status, e.enrolled_at, e.class_name, e.subject, e.grade,
           e.teacher_username AS teacher_name, e.teacher_username
    FROM school_class_enrolments e
    WHERE e.school_id = ? AND e.student_user_id = ?
    ORDER BY CASE WHEN e.status = 'active' THEN 0 ELSE 1 END, e.enrolled_at DESC
  `).all(resolvedSchoolId, stuMem.student_user_id);

  // Examination results (STRICT visibility filter: students & parents see ONLY published!)
  const examStatusClause = publishedOnly
    ? "AND r.status IN ('published', 'absent', 'exempted') AND e.results_workflow_status = 'published'"
    : '';
  const examRows = db.prepare(`
    SELECT r.*, e.name AS exam_name, e.exam_type, e.assessment_category, e.schedule_date, e.results_workflow_status
    FROM exam_results r
    JOIN school_examinations e ON e.id = r.exam_id
    WHERE r.school_id = ? AND r.student_user_id = ? AND e.status != 'cancelled' ${examStatusClause}
    ORDER BY r.academic_year DESC, r.academic_term DESC, e.schedule_date DESC
  `).all(resolvedSchoolId, stuMem.student_user_id);

  const examResults = examRows.map(r => ({
    ...formatResultRow(r),
    examName: r.exam_name,
    examType: r.exam_type,
    examTypeLabel: (EXAM_TYPES[r.exam_type] || {}).label || r.exam_type,
    assessmentCategory: r.assessment_category,
    scheduleDate: r.schedule_date,
    workflowStatus: r.results_workflow_status
  }));

  // Report Cards (Students & parents see ONLY published!)
  const rcRows = db.prepare(`
    SELECT * FROM student_report_cards
    WHERE school_id = ? AND student_user_id = ? ${publishedOnly ? "AND status = 'published'" : ''}
    ORDER BY academic_year DESC, academic_term DESC
  `).all(resolvedSchoolId, stuMem.student_user_id);
  const reportCards = rcRows.map(formatReportCardRow);

  // Historical Snapshots
  const snapshots = db.prepare(`
    SELECT * FROM student_academic_snapshots
    WHERE school_id = ? AND student_user_id = ?
    ORDER BY academic_year ASC, academic_term ASC
  `).all(resolvedSchoolId, stuMem.student_user_id).map(s => ({
    academicYear: Number(s.academic_year),
    academicTerm: s.academic_term,
    grade: s.grade,
    className: s.class_name || '',
    overallAverage: s.overall_average !== null ? Number(s.overall_average) : null,
    subjectsCompleted: Number(s.subjects_completed || 0),
    details: parseJsonSafe(s.snapshot_json, {})
  }));

  // Connect to existing homework, quiz & lesson mastery records
  let homeworkSummary = { totalAssigned: 0, submitted: 0, marked: 0, completionRate: null, averageScore: null };
  let admissionNumber = `TG-${String(stuMem.student_username || stuMem.student_user_id).replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase()}`;

  if (typeof teacherDbLoader === 'function') {
    try {
      const tdb = teacherDbLoader();
      const stuObj = Object.values(tdb?.students || {}).find(s => s && (s.userId === stuMem.student_user_id || String(s.username || '').toLowerCase() === String(stuMem.student_username || '').toLowerCase()));
      if (stuObj?.admissionNumber) admissionNumber = stuObj.admissionNumber;
      const classIds = new Set(enrolledClasses.map(c => c.class_id));
      const classAssignments = Object.values(tdb?.assignments || {}).filter(a => a && classIds.has(a.classId));
      const stuSubs = Object.values(tdb?.submissions || {}).filter(sub => sub && (
        sub.studentId === stuMem.student_user_id ||
        sub.studentUsername?.toLowerCase() === stuMem.student_username?.toLowerCase() ||
        (stuObj && sub.studentId === stuObj.id)
      ));
      homeworkSummary.totalAssigned = classAssignments.length;
      homeworkSummary.submitted = stuSubs.length;
      const markedSubs = stuSubs.filter(sub => sub.score !== null && sub.score !== undefined && Number.isFinite(Number(sub.score)));
      homeworkSummary.marked = markedSubs.length;
      if (classAssignments.length > 0) {
        homeworkSummary.completionRate = roundNum(Math.min(100, (stuSubs.length / classAssignments.length) * 100), 1);
      }
      if (markedSubs.length > 0) {
        homeworkSummary.averageScore = roundNum(markedSubs.reduce((sum, x) => sum + Number(x.score), 0) / markedSubs.length, 1);
      }
    } catch (_e) {}
  }

  // Existing SQLite lesson completions & competency mastery
  let lessonsCompleted = 0;
  let competencyRecords = [];
  let quizPerformanceBySubject = [];
  try {
    const lp = assessmentDb.getStudentLessonProgress(stuMem.student_username) || [];
    lessonsCompleted = Array.isArray(lp) ? lp.length : 0;
    competencyRecords = assessmentDb.getStudentCompetencyMastery(stuMem.student_username) || [];
    quizPerformanceBySubject = assessmentDb.getStudentAssessmentPerformanceBySubject(stuMem.student_username) || [];
  } catch (_e) {}

  // Subject averages from approved/published exam results
  const subjGroups = new Map();
  for (const r of examResults) {
    if (r.percentage === null || !['approved', 'published'].includes(r.status)) continue;
    if (!subjGroups.has(r.subject)) subjGroups.set(r.subject, []);
    subjGroups.get(r.subject).push(Number(r.percentage));
  }
  const subjectAverages = Array.from(subjGroups.entries()).map(([subject, arr]) => {
    const avg = roundNum(arr.reduce((a, b) => a + b, 0) / arr.length, 2);
    const band = resolvePerformanceBand(avg, policy);
    return { subject, averagePercentage: avg, assessmentCount: arr.length, performanceLevelCode: band.code, performanceLevelLabel: band.label };
  }).sort((a, b) => b.averagePercentage - a.averagePercentage);

  const overallExamAverage = subjectAverages.length > 0
    ? roundNum(subjectAverages.reduce((a, b) => a + b.averagePercentage, 0) / subjectAverages.length, 2)
    : null;

  // Early Academic Support Indicators & Staff Interventions (Interventions visible to teachers & Head Teachers)
  const supportIndicators = computeEarlySupportIndicators({
    examResults,
    homeworkCompletionRate: homeworkSummary.completionRate,
    policy
  });

  const interventions = publishedOnly
    ? []
    : db.prepare(`
        SELECT * FROM student_support_interventions
        WHERE school_id = ? AND student_user_id = ?
        ORDER BY created_at DESC
      `).all(resolvedSchoolId, stuMem.student_user_id);

  const resolvedGrade = kenyanCurriculumConfig.normalizeGradeLabel(stuMem.grade || enrolledClasses[0]?.grade || 'Grade 7') || 'Grade 7';
  const currMeta = getCurriculumStructureForGrade(resolvedGrade);

  return {
    success: true,
    student: {
      studentUserId: stuMem.student_user_id,
      username: stuMem.student_username,
      fullName: stuMem.student_name,
      email: stuMem.student_email || '',
      admissionNumber,
      schoolId: resolvedSchoolId,
      schoolName: school?.name || '',
      grade: currMeta.grade,
      educationStage: currMeta.stage,
      enrolmentStatus: stuMem.status,
      enrolledAt: stuMem.enrolled_at,
      academicYear: platformConfig.CURRENT_ACADEMIC_YEAR,
      classes: enrolledClasses
    },
    analytics: {
      overallExamAverage,
      overallPerformanceBand: resolvePerformanceBand(overallExamAverage, policy),
      totalApprovedExams: examResults.filter(r => r.percentage !== null && ['approved', 'published'].includes(r.status)).length,
      subjectAverages,
      homeworkSummary,
      lessonsCompleted,
      competencyRecordsCount: competencyRecords.length,
      quizPerformanceBySubject,
      termProgression: snapshots,
      attendance: { recorded: false, note: 'Attendance not recorded' }
    },
    examResults,
    reportCards,
    supportIndicators,
    interventions,
    curriculumStructure: currMeta
  };
}

function createOrUpdateIntervention(schoolId, payload = {}, actor = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const nowIso = new Date().toISOString();

  if (payload.id) {
    const existing = db.prepare('SELECT * FROM student_support_interventions WHERE id = ? AND school_id = ?').get(payload.id, sId);
    if (!existing) return { success: false, statusCode: 404, error: 'Support intervention record not found.' };
    const status = ['open', 'in_progress', 'reviewed', 'resolved'].includes(String(payload.status || '').toLowerCase())
      ? String(payload.status).toLowerCase()
      : existing.status;
    db.prepare(`
      UPDATE student_support_interventions
      SET recommendation = ?, intervention_plan = ?, follow_up_notes = ?, review_date = ?,
          progress_after_intervention = ?, status = ?, updated_at = ?
      WHERE id = ? AND school_id = ?
    `).run(
      payload.recommendation !== undefined ? String(payload.recommendation).trim() : existing.recommendation,
      payload.interventionPlan !== undefined ? String(payload.interventionPlan).trim() : existing.intervention_plan,
      payload.followUpNotes !== undefined ? String(payload.followUpNotes).trim() : existing.follow_up_notes,
      payload.reviewDate !== undefined ? String(payload.reviewDate || '').trim() : existing.review_date,
      payload.progressAfterIntervention !== undefined ? String(payload.progressAfterIntervention).trim() : existing.progress_after_intervention,
      status, nowIso, payload.id, sId
    );
    return { success: true, intervention: db.prepare('SELECT * FROM student_support_interventions WHERE id = ?').get(payload.id) };
  }

  const stuId = String(payload.studentUserId || '').trim();
  const triggerReason = String(payload.triggerReason || '').trim();
  const recommendation = String(payload.recommendation || '').trim();
  if (!stuId || !triggerReason || !recommendation) {
    return { success: false, statusCode: 400, error: 'Student, constructive support trigger reason, and recommendation are required.' };
  }
  const stuMem = db.prepare('SELECT * FROM school_student_memberships WHERE school_id = ? AND (student_user_id = ? OR LOWER(student_username) = LOWER(?)) LIMIT 1').get(sId, stuId, stuId);
  if (!stuMem) return { success: false, statusCode: 404, error: 'Student not found in your school.' };

  const id = uid('intv');
  db.prepare(`
    INSERT INTO student_support_interventions (
      id, school_id, student_user_id, student_username, student_name, grade, class_id, subject,
      academic_year, academic_term, trigger_reason, recommendation, intervention_plan,
      follow_up_notes, review_date, progress_after_intervention, status,
      created_by_user_id, created_by_name, created_by_role, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 'open', ?, ?, ?, ?, ?)
  `).run(
    id, sId, stuMem.student_user_id, stuMem.student_username, stuMem.student_name,
    stuMem.grade || payload.grade || '', payload.classId || '', String(payload.subject || '').trim(),
    Number(payload.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR),
    String(payload.academicTerm || platformConfig.getAcademicYearSettings().currentTerm || 'Term 1'),
    triggerReason, recommendation, String(payload.interventionPlan || '').trim(),
    String(payload.followUpNotes || '').trim(), String(payload.reviewDate || '').trim(),
    actor.userId || null, actor.displayName || actor.username || 'Educator', String(actor.role || 'teacher'),
    nowIso, nowIso
  );

  return { success: true, intervention: db.prepare('SELECT * FROM student_support_interventions WHERE id = ?').get(id) };
}

// =============================================================================
// SCHOOL ACADEMIC INSIGHTS DASHBOARD (TRACEABLE REAL AGGREGATIONS)
// =============================================================================

function getSchoolAcademicInsights(schoolId, filters = {}) {
  const db = initAcademicSchema();
  const sId = String(schoolId || '').trim();
  const policy = getSchoolAcademicPolicy(sId);

  const where = ["r.school_id = ?", "e.status != 'cancelled'", "r.status IN ('approved', 'published')"];
  const params = [sId];
  if (filters.academicYear) { where.push('r.academic_year = ?'); params.push(Number(filters.academicYear)); }
  if (filters.academicTerm) { where.push('r.academic_term = ?'); params.push(String(filters.academicTerm)); }
  if (filters.grade) { where.push('r.grade = ?'); params.push(String(filters.grade)); }
  if (filters.classId) { where.push('r.class_id = ?'); params.push(String(filters.classId)); }
  if (filters.subject) { where.push('LOWER(r.subject) = LOWER(?)'); params.push(String(filters.subject)); }
  if (filters.examId) { where.push('r.exam_id = ?'); params.push(String(filters.examId)); }

  const approvedRows = db.prepare(`
    SELECT r.*, e.name AS exam_name, e.class_name, e.exam_type, e.schedule_date
    FROM exam_results r
    JOIN school_examinations e ON e.id = r.exam_id
    WHERE ${where.join(' AND ')}
    ORDER BY r.academic_year ASC, r.academic_term ASC, e.schedule_date ASC
  `).all(...params);

  const scoredRows = approvedRows.filter(r => r.percentage !== null);
  const overallAverage = scoredRows.length > 0
    ? roundNum(scoredRows.reduce((s, r) => s + Number(r.percentage), 0) / scoredRows.length, 2)
    : null;

  const groupAgg = (keyFn, labelFn) => {
    const map = new Map();
    for (const r of scoredRows) {
      const k = keyFn(r);
      if (!map.has(k)) map.set(k, { key: k, label: labelFn(r), sum: 0, count: 0, students: new Set(), passCount: 0 });
      const g = map.get(k);
      g.sum += Number(r.percentage);
      g.count++;
      g.students.add(r.student_user_id);
      if (Number(r.percentage) >= policy.supportLowScoreThreshold) g.passCount++;
    }
    return Array.from(map.values()).map(g => {
      const avg = roundNum(g.sum / g.count, 2);
      const band = resolvePerformanceBand(avg, policy);
      return {
        key: g.key,
        label: g.label,
        averagePercentage: avg,
        resultsCount: g.count,
        uniqueStudents: g.students.size,
        meetingThresholdPct: roundNum((g.passCount / g.count) * 100, 1),
        performanceLevelCode: band.code,
        performanceLevelLabel: band.label
      };
    }).sort((a, b) => b.averagePercentage - a.averagePercentage);
  };

  const byGrade = groupAgg(r => r.grade, r => r.grade);
  const byClass = groupAgg(r => r.class_id, r => `${r.class_name || r.class_id} (${r.grade})`);
  const bySubject = groupAgg(r => r.subject, r => r.subject);
  const byTerm = groupAgg(r => `${r.academic_year} ${r.academic_term}`, r => `${r.academic_term} ${r.academic_year}`)
    .sort((a, b) => a.key.localeCompare(b.key));

  // Participation & completion across all non-cancelled exams matching filters
  const exWhere = ["school_id = ?", "status != 'cancelled'"];
  const exParams = [sId];
  if (filters.academicYear) { exWhere.push('academic_year = ?'); exParams.push(Number(filters.academicYear)); }
  if (filters.academicTerm) { exWhere.push('academic_term = ?'); exParams.push(String(filters.academicTerm)); }
  if (filters.grade) { exWhere.push('grade = ?'); exParams.push(String(filters.grade)); }
  if (filters.classId) { exWhere.push('class_id = ?'); exParams.push(String(filters.classId)); }
  const examCountRow = db.prepare(`SELECT COUNT(*) AS total, SUM(CASE WHEN results_workflow_status = 'published' THEN 1 ELSE 0 END) AS published, SUM(CASE WHEN results_workflow_status = 'submitted' THEN 1 ELSE 0 END) AS pending_approval FROM school_examinations WHERE ${exWhere.join(' AND ')}`).get(...exParams);

  // Student-level trends & early support list
  const studentMap = new Map();
  for (const r of scoredRows) {
    if (!studentMap.has(r.student_user_id)) {
      studentMap.set(r.student_user_id, {
        studentUserId: r.student_user_id,
        studentName: r.student_name,
        studentUsername: r.student_username,
        admissionNumber: r.admission_number || '',
        grade: r.grade,
        scores: []
      });
    }
    studentMap.get(r.student_user_id).scores.push({ pct: Number(r.percentage), subject: r.subject, date: r.schedule_date || r.updated_at });
  }

  const studentsNeedingSupport = [];
  const studentsImproving = [];
  const studentsDeclining = [];

  for (const stu of studentMap.values()) {
    const avg = roundNum(stu.scores.reduce((s, x) => s + x.pct, 0) / stu.scores.length, 2);
    const lowSubjs = Array.from(new Set(stu.scores.filter(x => x.pct < policy.supportLowScoreThreshold).map(x => x.subject)));
    if (avg < policy.supportLowScoreThreshold || lowSubjs.length >= 2) {
      studentsNeedingSupport.push({
        studentUserId: stu.studentUserId,
        studentName: stu.studentName,
        admissionNumber: stu.admissionNumber,
        grade: stu.grade,
        averagePercentage: avg,
        subjectsNeedingSupport: lowSubjs,
        reason: `Approved average ${avg}% (school support threshold ${policy.supportLowScoreThreshold}%).`
      });
    }
    if (stu.scores.length >= 2) {
      const delta = roundNum(stu.scores[stu.scores.length - 1].pct - stu.scores[0].pct, 1);
      if (delta >= 5) {
        studentsImproving.push({ studentUserId: stu.studentUserId, studentName: stu.studentName, grade: stu.grade, deltaPct: delta, latestPct: stu.scores[stu.scores.length - 1].pct });
      } else if (delta <= -policy.supportDeclineDropThreshold) {
        studentsDeclining.push({ studentUserId: stu.studentUserId, studentName: stu.studentName, grade: stu.grade, deltaPct: delta, latestPct: stu.scores[stu.scores.length - 1].pct });
      }
    }
  }

  const openInterventionsCount = db.prepare(`SELECT COUNT(*) AS cnt FROM student_support_interventions WHERE school_id = ? AND status IN ('open','in_progress')`).get(sId).cnt;

  return {
    success: true,
    policy,
    overview: {
      overallSchoolAverage: overallAverage,
      overallPerformanceBand: resolvePerformanceBand(overallAverage, policy),
      approvedResultCount: scoredRows.length,
      uniqueStudentsAssessed: studentMap.size,
      totalExaminations: Number(examCountRow?.total || 0),
      publishedExaminations: Number(examCountRow?.published || 0),
      pendingApprovalExaminations: Number(examCountRow?.pending_approval || 0),
      studentsNeedingSupportCount: studentsNeedingSupport.length,
      openInterventionsCount: Number(openInterventionsCount || 0)
    },
    byGrade,
    byClass,
    bySubject,
    byTerm,
    studentsNeedingSupport: studentsNeedingSupport.sort((a, b) => a.averagePercentage - b.averagePercentage),
    studentsImproving: studentsImproving.sort((a, b) => b.deltaPct - a.deltaPct),
    studentsDeclining: studentsDeclining.sort((a, b) => a.deltaPct - b.deltaPct)
  };
}

function exportExamResultsCsv(schoolId, examId, actor = {}) {
  const sheet = getExamMarksSheet(schoolId, examId, actor);
  if (!sheet.success) return sheet;
  const esc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const lines = [
    ['Admission Number', 'Student Name', 'Username', 'Class', 'Grade', 'Subject', 'Examination', 'Marks Obtained', 'Max Marks', 'Percentage (%)', 'Performance Level', 'Status', 'Teacher Comment'].map(esc).join(',')
  ];
  for (const r of sheet.results) {
    lines.push([
      r.admissionNumber, r.studentName, r.studentUsername, sheet.examination.className, r.grade, r.subject, sheet.examination.name,
      r.marksObtained === null ? '' : r.marksObtained, r.maxMarks, r.percentage === null ? '' : r.percentage,
      r.performanceLevelCode ? `${r.performanceLevelCode} (${r.performanceLevelLabel})` : '',
      r.status, r.teacherComment
    ].map(esc).join(','));
  }
  return {
    success: true,
    filename: `torch-grab-exam-results-${sheet.examination.subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${sheet.examination.academicTerm.replace(/\s+/g, '')}-${sheet.examination.academicYear}.csv`,
    csv: lines.join('\r\n')
  };
}

function exportTimetableCsv(schoolId, filters = {}, actor = {}) {
  const list = listExaminations(schoolId, filters, actor);
  if (!list.success) return list;
  const esc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const lines = [
    ['Date', 'Start Time', 'Finish Time', 'Examination', 'Type', 'Grade', 'Class', 'Subject', 'Max Marks', 'Venue', 'Assigned Teacher', 'Status'].map(esc).join(',')
  ];
  for (const e of list.examinations.filter(x => x.status !== 'cancelled')) {
    lines.push([
      e.scheduleDate, e.startTime, e.endTime, e.name, e.examTypeLabel, e.grade, e.className, e.subject,
      e.maxMarks, e.venue, e.assignedTeacherName, e.status
    ].map(esc).join(','));
  }
  return {
    success: true,
    filename: `torch-grab-exam-timetable-${filters.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR}.csv`,
    csv: lines.join('\r\n')
  };
}

module.exports = {
  EXAM_TYPES,
  VALID_TERMS,
  VALID_RESULT_STATUSES,
  DEFAULT_PERFORMANCE_BANDS,
  initAcademicSchema,
  getSchoolAcademicPolicy,
  updateSchoolAcademicPolicy,
  resolvePerformanceBand,
  getCurriculumStructureForGrade,
  detectScheduleConflicts,
  createExamination,
  updateExamination,
  listExaminations,
  getExamMarksSheet,
  saveExamMarksDraft,
  previewMarksCsvImport,
  submitExamResults,
  reviewExamResults,
  amendApprovedResult,
  generateReportCardForStudent,
  generateReportCardsBulk,
  updateAndTransitionReportCard,
  listReportCards,
  getCentralStudentAcademicProfile,
  createOrUpdateIntervention,
  getSchoolAcademicInsights,
  exportExamResultsCsv,
  exportTimetableCsv,
  getClassEnrolledStudents,
  resolveSchoolClasses
};

/**
 * Torch Grab — Digital Teacher Workspace Service
 * Implements Phases 7, 8 & 9 with full SQLite WAL persistence & Kenyan CBC alignment:
 *  1. Digital Lesson Planning (teacher_lesson_plans)
 *  2. Schemes of Work & Genuine Teacher-Confirmed Syllabus Coverage (teacher_schemes_of_work, scheme_of_work_weeks)
 *  3. Digital Teacher Track Books with Immutable Edit Audit History (teacher_track_book_entries, teacher_track_book_audit)
 */

'use strict';

const crypto = require('crypto');
const assessmentDb = require('./assessment_db');
const kenyanCurriculumConfig = require('./kenyan_curriculum_config');
const CurriculumData = require('./curriculum_data');
const platformConfig = require('./platform_config');

let _twSchemaReady = false;

const VALID_TERMS = ['Term 1', 'Term 2', 'Term 3'];
const VALID_COVERAGE_STATUSES = ['not_covered', 'in_progress', 'completed'];
const VALID_PLAN_STATUSES = ['draft', 'ready', 'delivered'];

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
}

function parseJson(raw, fallback) {
  try { return raw ? JSON.parse(raw) : fallback; } catch (_e) { return fallback; }
}

function round1(n) {
  return Math.round(Number(n) * 10) / 10;
}

function initTeacherWorkspaceSchema() {
  const db = assessmentDb.getDb();
  if (_twSchemaReady) return db;

  db.exec(`
    CREATE TABLE IF NOT EXISTS teacher_lesson_plans (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      teacher_user_id TEXT,
      teacher_username TEXT NOT NULL,
      teacher_name TEXT NOT NULL,
      grade TEXT NOT NULL,
      education_stage TEXT NOT NULL DEFAULT '',
      pathway TEXT,
      subject TEXT NOT NULL,
      strand TEXT NOT NULL DEFAULT '',
      sub_strand TEXT NOT NULL DEFAULT '',
      topic TEXT NOT NULL,
      academic_year INTEGER NOT NULL,
      academic_term TEXT NOT NULL,
      lesson_date TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 40,
      class_id TEXT,
      class_name TEXT NOT NULL DEFAULT '',
      stream_id TEXT,
      stream_name TEXT NOT NULL DEFAULT '',
      learning_outcomes_json TEXT NOT NULL DEFAULT '[]',
      learning_experiences TEXT NOT NULL DEFAULT '',
      resources TEXT NOT NULL DEFAULT '',
      assessment_methods TEXT NOT NULL DEFAULT '',
      core_competencies TEXT NOT NULL DEFAULT '',
      values_pcis TEXT NOT NULL DEFAULT '',
      teacher_notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tlp_school_teacher
      ON teacher_lesson_plans(school_id, teacher_username, academic_year, academic_term);

    CREATE TABLE IF NOT EXISTS teacher_schemes_of_work (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      teacher_user_id TEXT,
      teacher_username TEXT NOT NULL,
      teacher_name TEXT NOT NULL,
      title TEXT NOT NULL,
      grade TEXT NOT NULL,
      education_stage TEXT NOT NULL DEFAULT '',
      pathway TEXT,
      subject TEXT NOT NULL,
      academic_year INTEGER NOT NULL,
      academic_term TEXT NOT NULL,
      class_id TEXT,
      class_name TEXT NOT NULL DEFAULT '',
      stream_id TEXT,
      stream_name TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tsow_school_teacher
      ON teacher_schemes_of_work(school_id, teacher_username, academic_year, academic_term);

    CREATE TABLE IF NOT EXISTS scheme_of_work_weeks (
      id TEXT PRIMARY KEY,
      scheme_id TEXT NOT NULL,
      school_id TEXT NOT NULL,
      week_number INTEGER NOT NULL,
      lesson_number TEXT NOT NULL DEFAULT '1',
      strand TEXT NOT NULL DEFAULT '',
      sub_strand TEXT NOT NULL DEFAULT '',
      topic TEXT NOT NULL,
      subtopic TEXT NOT NULL DEFAULT '',
      learning_outcomes TEXT NOT NULL DEFAULT '',
      learning_experiences TEXT NOT NULL DEFAULT '',
      resources TEXT NOT NULL DEFAULT '',
      assessment_methods TEXT NOT NULL DEFAULT '',
      coverage_status TEXT NOT NULL DEFAULT 'not_covered',
      covered_date TEXT,
      teacher_confirmed_at TEXT,
      teacher_confirmed_by TEXT,
      linked_lesson_plan_id TEXT,
      notes TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      FOREIGN KEY(scheme_id) REFERENCES teacher_schemes_of_work(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sow_weeks_scheme
      ON scheme_of_work_weeks(scheme_id, week_number ASC);

    CREATE TABLE IF NOT EXISTS teacher_track_book_entries (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL,
      teacher_user_id TEXT,
      teacher_username TEXT NOT NULL,
      teacher_name TEXT NOT NULL,
      entry_date TEXT NOT NULL,
      academic_year INTEGER NOT NULL,
      academic_term TEXT NOT NULL,
      grade TEXT NOT NULL,
      class_id TEXT,
      class_name TEXT NOT NULL DEFAULT '',
      stream_id TEXT,
      stream_name TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      lesson_topic TEXT NOT NULL,
      content_covered TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 40,
      students_present INTEGER,
      students_absent INTEGER,
      attendance_notes TEXT NOT NULL DEFAULT '',
      assessment_activities TEXT NOT NULL DEFAULT '',
      teacher_notes TEXT NOT NULL DEFAULT '',
      linked_lesson_plan_id TEXT,
      linked_scheme_id TEXT,
      linked_scheme_week_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_ttb_school_teacher_date
      ON teacher_track_book_entries(school_id, teacher_username, entry_date DESC);

    CREATE TABLE IF NOT EXISTS teacher_track_book_audit (
      id TEXT PRIMARY KEY,
      entry_id TEXT NOT NULL,
      school_id TEXT NOT NULL,
      action TEXT NOT NULL,
      actor_user_id TEXT,
      actor_name TEXT NOT NULL,
      changes_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_ttba_entry
      ON teacher_track_book_audit(entry_id, created_at DESC);
  `);

  _twSchemaReady = true;
  return db;
}

// =============================================================================
// KENYAN CBC CURRICULUM METADATA HELPER (PULLS LIVE STRANDS & SUBJECTS)
// =============================================================================

function getCbcPlanningMetadata(grade = 'Grade 7', subject = '', pathway = null) {
  const gradeMeta = kenyanCurriculumConfig.getGradeMeta(grade) || kenyanCurriculumConfig.getGradeMeta('Grade 7');
  const normGrade = gradeMeta.label;
  const resolvedPathway = gradeMeta.requiresPathway ? (pathway || 'STEM') : null;

  let subjects = [];
  if (gradeMeta.requiresPathway) {
    subjects = kenyanCurriculumConfig.getSeniorSubjects(resolvedPathway) || [];
  } else {
    const levelKey = gradeMeta.educationLevelId;
    subjects = (kenyanCurriculumConfig.PRIMARY_JUNIOR_SUBJECTS && kenyanCurriculumConfig.PRIMARY_JUNIOR_SUBJECTS[levelKey]) || [];
  }

  let strands = [];
  try {
    if (CurriculumData && typeof CurriculumData.getLearningAreasForGrade === 'function') {
      const areas = CurriculumData.getLearningAreasForGrade(normGrade, resolvedPathway) || [];
      const targetSubj = String(subject || '').trim().toLowerCase();
      const matched = targetSubj
        ? areas.find(a =>
            String(a.name || '').toLowerCase() === targetSubj ||
            String(a.title || '').toLowerCase() === targetSubj ||
            String(a.name || '').toLowerCase().includes(targetSubj)
          )
        : areas[0];
      if (matched && Array.isArray(matched.strands)) {
        strands = matched.strands.map(st => ({
          id: st.id || st.name,
          name: st.name || st.title || '',
          subStrands: Array.isArray(st.subStrands)
            ? st.subStrands.map(ss => (typeof ss === 'string' ? ss : (ss.name || ss.title || '')))
            : (Array.isArray(st.topics) ? st.topics.map(t => (typeof t === 'string' ? t : (t.name || t.title || ''))) : [])
        })).filter(s => s.name);
      }
    }
  } catch (_e) {}

  return {
    grade: normGrade,
    educationStage: gradeMeta.educationLevel,
    requiresPathway: gradeMeta.requiresPathway,
    pathway: resolvedPathway,
    pathways: gradeMeta.requiresPathway ? ['STEM', 'Social Sciences', 'Arts & Sports Science'] : [],
    subjects: subjects.map(s => (typeof s === 'string' ? s : (s.name || s.label || String(s)))),
    strands
  };
}

// =============================================================================
// 1. DIGITAL LESSON PLANNING
// =============================================================================

function formatLessonPlanRow(r) {
  return {
    id: r.id,
    schoolId: r.school_id,
    teacherUserId: r.teacher_user_id || null,
    teacherUsername: r.teacher_username,
    teacherName: r.teacher_name,
    grade: r.grade,
    educationStage: r.education_stage,
    pathway: r.pathway || null,
    subject: r.subject,
    strand: r.strand || '',
    subStrand: r.sub_strand || '',
    topic: r.topic,
    academicYear: Number(r.academic_year),
    academicTerm: r.academic_term,
    lessonDate: r.lesson_date,
    durationMinutes: Number(r.duration_minutes || 40),
    classId: r.class_id || null,
    className: r.class_name || '',
    streamId: r.stream_id || null,
    streamName: r.stream_name || '',
    learningOutcomes: parseJson(r.learning_outcomes_json, []),
    learningExperiences: r.learning_experiences || '',
    resources: r.resources || '',
    assessmentMethods: r.assessment_methods || '',
    coreCompetencies: r.core_competencies || '',
    valuesPcis: r.values_pcis || '',
    teacherNotes: r.teacher_notes || '',
    status: r.status,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}

function normalizeOutcomes(raw) {
  if (Array.isArray(raw)) return raw.map(s => String(s || '').trim()).filter(Boolean);
  return String(raw || '').split(/\r?\n/).map(s => s.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
}

function createLessonPlan(schoolId, payload = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  if (!sId) return { success: false, statusCode: 400, error: 'School context is required.' };

  const gradeMeta = kenyanCurriculumConfig.getGradeMeta(payload.grade);
  if (!gradeMeta) return { success: false, statusCode: 400, error: 'Select a valid CBC grade (Grade 1 to Grade 12).' };

  const subject = String(payload.subject || '').trim();
  const topic = String(payload.topic || '').trim();
  if (!subject || !topic) {
    return { success: false, statusCode: 400, error: 'Subject and lesson topic are required.' };
  }

  const academicYear = Number(payload.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR);
  const academicTerm = VALID_TERMS.includes(String(payload.academicTerm || '').trim())
    ? String(payload.academicTerm).trim()
    : (platformConfig.getAcademicYearSettings().currentTerm || 'Term 1');
  const lessonDate = String(payload.lessonDate || new Date().toISOString().slice(0, 10)).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lessonDate)) {
    return { success: false, statusCode: 400, error: 'Lesson date must use YYYY-MM-DD format.' };
  }

  const status = VALID_PLAN_STATUSES.includes(String(payload.status || '').toLowerCase())
    ? String(payload.status).toLowerCase()
    : 'draft';
  const duration = Math.min(240, Math.max(15, Number(payload.durationMinutes || 40) || 40));
  const outcomes = normalizeOutcomes(payload.learningOutcomes);
  const nowIso = new Date().toISOString();
  const id = uid('lp');

  db.prepare(`
    INSERT INTO teacher_lesson_plans (
      id, school_id, teacher_user_id, teacher_username, teacher_name,
      grade, education_stage, pathway, subject, strand, sub_strand, topic,
      academic_year, academic_term, lesson_date, duration_minutes,
      class_id, class_name, stream_id, stream_name,
      learning_outcomes_json, learning_experiences, resources, assessment_methods,
      core_competencies, values_pcis, teacher_notes, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, sId, actor.userId || null, String(actor.username || '').toLowerCase(), actor.displayName || actor.username || 'Teacher',
    gradeMeta.label, gradeMeta.educationLevel, gradeMeta.requiresPathway ? (payload.pathway || 'STEM') : null,
    subject, String(payload.strand || '').trim(), String(payload.subStrand || '').trim(), topic,
    academicYear, academicTerm, lessonDate, duration,
    payload.classId || null, String(payload.className || '').trim(),
    payload.streamId || null, String(payload.streamName || '').trim(),
    JSON.stringify(outcomes),
    String(payload.learningExperiences || '').trim(),
    String(payload.resources || '').trim(),
    String(payload.assessmentMethods || '').trim(),
    String(payload.coreCompetencies || '').trim(),
    String(payload.valuesPcis || '').trim(),
    String(payload.teacherNotes || '').trim(),
    status, nowIso, nowIso
  );

  const row = db.prepare('SELECT * FROM teacher_lesson_plans WHERE id = ?').get(id);
  return { success: true, lessonPlan: formatLessonPlanRow(row) };
}

function updateLessonPlan(schoolId, planId, payload = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const existing = db.prepare('SELECT * FROM teacher_lesson_plans WHERE id = ? AND school_id = ?').get(planId, sId);
  if (!existing) return { success: false, statusCode: 404, error: 'Lesson plan not found.' };

  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  if (!isHT && existing.teacher_username !== String(actor.username || '').toLowerCase()) {
    return { success: false, statusCode: 403, error: 'You may only edit your own lesson plans.' };
  }

  const gradeMeta = payload.grade ? kenyanCurriculumConfig.getGradeMeta(payload.grade) : kenyanCurriculumConfig.getGradeMeta(existing.grade);
  if (!gradeMeta) return { success: false, statusCode: 400, error: 'Unsupported CBC grade.' };

  const nextTopic = payload.topic !== undefined ? String(payload.topic).trim() : existing.topic;
  if (!nextTopic) return { success: false, statusCode: 400, error: 'Lesson topic cannot be empty.' };

  const nextStatus = payload.status !== undefined && VALID_PLAN_STATUSES.includes(String(payload.status).toLowerCase())
    ? String(payload.status).toLowerCase()
    : existing.status;

  const nowIso = new Date().toISOString();
  db.prepare(`
    UPDATE teacher_lesson_plans
    SET grade = ?, education_stage = ?, pathway = ?, subject = ?, strand = ?, sub_strand = ?, topic = ?,
        academic_year = ?, academic_term = ?, lesson_date = ?, duration_minutes = ?,
        class_id = ?, class_name = ?, stream_id = ?, stream_name = ?,
        learning_outcomes_json = ?, learning_experiences = ?, resources = ?, assessment_methods = ?,
        core_competencies = ?, values_pcis = ?, teacher_notes = ?, status = ?, updated_at = ?
    WHERE id = ? AND school_id = ?
  `).run(
    gradeMeta.label, gradeMeta.educationLevel,
    payload.pathway !== undefined ? (gradeMeta.requiresPathway ? payload.pathway : null) : existing.pathway,
    payload.subject !== undefined ? String(payload.subject).trim() : existing.subject,
    payload.strand !== undefined ? String(payload.strand).trim() : existing.strand,
    payload.subStrand !== undefined ? String(payload.subStrand).trim() : existing.sub_strand,
    nextTopic,
    payload.academicYear !== undefined ? Number(payload.academicYear) : existing.academic_year,
    payload.academicTerm !== undefined && VALID_TERMS.includes(payload.academicTerm) ? payload.academicTerm : existing.academic_term,
    payload.lessonDate !== undefined ? String(payload.lessonDate).trim() : existing.lesson_date,
    payload.durationMinutes !== undefined ? Math.min(240, Math.max(15, Number(payload.durationMinutes) || 40)) : existing.duration_minutes,
    payload.classId !== undefined ? (payload.classId || null) : existing.class_id,
    payload.className !== undefined ? String(payload.className || '').trim() : existing.class_name,
    payload.streamId !== undefined ? (payload.streamId || null) : existing.stream_id,
    payload.streamName !== undefined ? String(payload.streamName || '').trim() : existing.stream_name,
    payload.learningOutcomes !== undefined ? JSON.stringify(normalizeOutcomes(payload.learningOutcomes)) : existing.learning_outcomes_json,
    payload.learningExperiences !== undefined ? String(payload.learningExperiences || '').trim() : existing.learning_experiences,
    payload.resources !== undefined ? String(payload.resources || '').trim() : existing.resources,
    payload.assessmentMethods !== undefined ? String(payload.assessmentMethods || '').trim() : existing.assessment_methods,
    payload.coreCompetencies !== undefined ? String(payload.coreCompetencies || '').trim() : existing.core_competencies,
    payload.valuesPcis !== undefined ? String(payload.valuesPcis || '').trim() : existing.values_pcis,
    payload.teacherNotes !== undefined ? String(payload.teacherNotes || '').trim() : existing.teacher_notes,
    nextStatus, nowIso, planId, sId
  );

  return { success: true, lessonPlan: formatLessonPlanRow(db.prepare('SELECT * FROM teacher_lesson_plans WHERE id = ?').get(planId)) };
}

function duplicateLessonPlan(schoolId, planId, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const src = db.prepare('SELECT * FROM teacher_lesson_plans WHERE id = ? AND school_id = ?').get(planId, sId);
  if (!src) return { success: false, statusCode: 404, error: 'Source lesson plan not found.' };
  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  if (!isHT && src.teacher_username !== String(actor.username || '').toLowerCase()) {
    return { success: false, statusCode: 403, error: 'You may only duplicate your own lesson plans.' };
  }
  const f = formatLessonPlanRow(src);
  return createLessonPlan(sId, {
    ...f,
    topic: `${f.topic} (Copy)`,
    lessonDate: new Date().toISOString().slice(0, 10),
    status: 'draft'
  }, actor);
}

function deleteLessonPlan(schoolId, planId, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const src = db.prepare('SELECT * FROM teacher_lesson_plans WHERE id = ? AND school_id = ?').get(planId, sId);
  if (!src) return { success: false, statusCode: 404, error: 'Lesson plan not found.' };
  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  if (!isHT && src.teacher_username !== String(actor.username || '').toLowerCase()) {
    return { success: false, statusCode: 403, error: 'You may only delete your own lesson plans.' };
  }
  db.prepare('DELETE FROM teacher_lesson_plans WHERE id = ? AND school_id = ?').run(planId, sId);
  return { success: true, deletedId: planId };
}

function listLessonPlans(schoolId, filters = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  const where = ['school_id = ?'];
  const params = [sId];
  if (!isHT) {
    where.push('teacher_username = ?');
    params.push(String(actor.username || '').toLowerCase());
  } else if (filters.teacherUsername) {
    where.push('teacher_username = ?');
    params.push(String(filters.teacherUsername).toLowerCase());
  }
  if (filters.grade) { where.push('grade = ?'); params.push(String(filters.grade)); }
  if (filters.subject) { where.push('LOWER(subject) = LOWER(?)'); params.push(String(filters.subject)); }
  if (filters.academicTerm) { where.push('academic_term = ?'); params.push(String(filters.academicTerm)); }
  if (filters.academicYear) { where.push('academic_year = ?'); params.push(Number(filters.academicYear)); }
  if (filters.status) { where.push('status = ?'); params.push(String(filters.status)); }
  if (filters.search) {
    const q = `%${String(filters.search).trim().toLowerCase()}%`;
    where.push('(LOWER(topic) LIKE ? OR LOWER(strand) LIKE ? OR LOWER(sub_strand) LIKE ? OR LOWER(subject) LIKE ?)');
    params.push(q, q, q, q);
  }
  const rows = db.prepare(`
    SELECT * FROM teacher_lesson_plans
    WHERE ${where.join(' AND ')}
    ORDER BY lesson_date DESC, updated_at DESC LIMIT 200
  `).all(...params);
  return { success: true, lessonPlans: rows.map(formatLessonPlanRow) };
}

// =============================================================================
// 2. SCHEMES OF WORK & GENUINE TEACHER-CONFIRMED SYLLABUS COVERAGE TRACKING
// =============================================================================

function formatSchemeWeekRow(r) {
  return {
    id: r.id,
    schemeId: r.scheme_id,
    weekNumber: Number(r.week_number),
    lessonNumber: r.lesson_number || '1',
    strand: r.strand || '',
    subStrand: r.sub_strand || '',
    topic: r.topic,
    subtopic: r.subtopic || '',
    learningOutcomes: r.learning_outcomes || '',
    learningExperiences: r.learning_experiences || '',
    resources: r.resources || '',
    assessmentMethods: r.assessment_methods || '',
    coverageStatus: r.coverage_status || 'not_covered',
    coveredDate: r.covered_date || null,
    teacherConfirmedAt: r.teacher_confirmed_at || null,
    teacherConfirmedBy: r.teacher_confirmed_by || null,
    linkedLessonPlanId: r.linked_lesson_plan_id || null,
    notes: r.notes || '',
    updatedAt: r.updated_at
  };
}

function computeCoverageSummary(weeks = []) {
  const total = weeks.length;
  const completed = weeks.filter(w => w.coverageStatus === 'completed').length;
  const inProgress = weeks.filter(w => w.coverageStatus === 'in_progress').length;
  const notCovered = weeks.filter(w => w.coverageStatus === 'not_covered').length;
  const coveragePercentage = total > 0 ? round1((completed / total) * 100) : 0;
  return {
    totalTopics: total,
    completedCount: completed,
    inProgressCount: inProgress,
    notCoveredCount: notCovered,
    outstandingCount: inProgress + notCovered,
    coveragePercentage
  };
}

function formatSchemeRow(row, weeks = []) {
  return {
    id: row.id,
    schoolId: row.school_id,
    teacherUserId: row.teacher_user_id || null,
    teacherUsername: row.teacher_username,
    teacherName: row.teacher_name,
    title: row.title,
    grade: row.grade,
    educationStage: row.education_stage,
    pathway: row.pathway || null,
    subject: row.subject,
    academicYear: Number(row.academic_year),
    academicTerm: row.academic_term,
    classId: row.class_id || null,
    className: row.class_name || '',
    streamId: row.stream_id || null,
    streamName: row.stream_name || '',
    status: row.status,
    notes: row.notes || '',
    coverage: computeCoverageSummary(weeks),
    weeks,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function createSchemeOfWork(schoolId, payload = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const gradeMeta = kenyanCurriculumConfig.getGradeMeta(payload.grade);
  if (!gradeMeta) return { success: false, statusCode: 400, error: 'Select a valid CBC grade (Grade 1–12).' };

  const subject = String(payload.subject || '').trim();
  if (!subject) return { success: false, statusCode: 400, error: 'Subject is required for a Scheme of Work.' };

  const academicYear = Number(payload.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR);
  const academicTerm = VALID_TERMS.includes(String(payload.academicTerm || '').trim())
    ? String(payload.academicTerm).trim()
    : (platformConfig.getAcademicYearSettings().currentTerm || 'Term 1');
  const title = String(payload.title || `${gradeMeta.label} ${subject} — ${academicTerm} ${academicYear} Scheme of Work`).trim();

  const rawWeeks = Array.isArray(payload.weeks) ? payload.weeks : [];
  if (rawWeeks.length === 0) {
    return { success: false, statusCode: 400, error: 'Add at least one weekly topic entry to create a Scheme of Work.' };
  }

  const nowIso = new Date().toISOString();
  const schemeId = uid('sow');

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      INSERT INTO teacher_schemes_of_work (
        id, school_id, teacher_user_id, teacher_username, teacher_name,
        title, grade, education_stage, pathway, subject, academic_year, academic_term,
        class_id, class_name, stream_id, stream_name, status, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      schemeId, sId, actor.userId || null, String(actor.username || '').toLowerCase(), actor.displayName || actor.username || 'Teacher',
      title, gradeMeta.label, gradeMeta.educationLevel, gradeMeta.requiresPathway ? (payload.pathway || 'STEM') : null,
      subject, academicYear, academicTerm,
      payload.classId || null, String(payload.className || '').trim(),
      payload.streamId || null, String(payload.streamName || '').trim(),
      ['draft', 'active', 'completed'].includes(String(payload.status || '').toLowerCase()) ? String(payload.status).toLowerCase() : 'active',
      String(payload.notes || '').trim(), nowIso, nowIso
    );

    const insW = tx.prepare(`
      INSERT INTO scheme_of_work_weeks (
        id, scheme_id, school_id, week_number, lesson_number, strand, sub_strand,
        topic, subtopic, learning_outcomes, learning_experiences, resources, assessment_methods,
        coverage_status, covered_date, teacher_confirmed_at, teacher_confirmed_by, notes, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'not_covered', NULL, NULL, NULL, ?, ?)
    `);

    rawWeeks.forEach((w, idx) => {
      const topic = String(w.topic || '').trim();
      if (!topic) return;
      insW.run(
        uid('wk'), schemeId, sId,
        Math.max(1, Number(w.weekNumber || idx + 1) || (idx + 1)),
        String(w.lessonNumber || '1').trim(),
        String(w.strand || '').trim(),
        String(w.subStrand || '').trim(),
        topic,
        String(w.subtopic || '').trim(),
        String(w.learningOutcomes || '').trim(),
        String(w.learningExperiences || '').trim(),
        String(w.resources || '').trim(),
        String(w.assessmentMethods || '').trim(),
        String(w.notes || '').trim(),
        nowIso
      );
    });
  });

  return getSchemeOfWorkDetail(sId, schemeId, actor);
}

function getSchemeOfWorkDetail(schoolId, schemeId, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const row = db.prepare('SELECT * FROM teacher_schemes_of_work WHERE id = ? AND school_id = ?').get(schemeId, sId);
  if (!row) return { success: false, statusCode: 404, error: 'Scheme of work not found.' };

  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  if (!isHT && row.teacher_username !== String(actor.username || '').toLowerCase()) {
    return { success: false, statusCode: 403, error: 'You are not authorised to view another teacher\'s scheme of work.' };
  }
  const weekRows = db.prepare('SELECT * FROM scheme_of_work_weeks WHERE scheme_id = ? ORDER BY week_number ASC, id ASC').all(schemeId);
  return { success: true, scheme: formatSchemeRow(row, weekRows.map(formatSchemeWeekRow)) };
}

function updateSchemeOfWork(schoolId, schemeId, payload = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const existing = db.prepare('SELECT * FROM teacher_schemes_of_work WHERE id = ? AND school_id = ?').get(schemeId, sId);
  if (!existing) return { success: false, statusCode: 404, error: 'Scheme of work not found.' };

  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  if (!isHT && existing.teacher_username !== String(actor.username || '').toLowerCase()) {
    return { success: false, statusCode: 403, error: 'You may only edit your own schemes of work.' };
  }

  const nowIso = new Date().toISOString();
  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      UPDATE teacher_schemes_of_work
      SET title = ?, notes = ?, status = ?, updated_at = ?
      WHERE id = ? AND school_id = ?
    `).run(
      payload.title !== undefined ? String(payload.title).trim() : existing.title,
      payload.notes !== undefined ? String(payload.notes || '').trim() : existing.notes,
      payload.status !== undefined && ['draft', 'active', 'completed'].includes(String(payload.status).toLowerCase()) ? String(payload.status).toLowerCase() : existing.status,
      nowIso, schemeId, sId
    );

    if (Array.isArray(payload.weeks)) {
      const existingWeeks = new Map(tx.prepare('SELECT * FROM scheme_of_work_weeks WHERE scheme_id = ?').all(schemeId).map(r => [r.id, r]));
      const keepIds = new Set();

      const upd = tx.prepare(`
        UPDATE scheme_of_work_weeks
        SET week_number = ?, lesson_number = ?, strand = ?, sub_strand = ?, topic = ?, subtopic = ?,
            learning_outcomes = ?, learning_experiences = ?, resources = ?, assessment_methods = ?, notes = ?, updated_at = ?
        WHERE id = ? AND scheme_id = ?
      `);
      const ins = tx.prepare(`
        INSERT INTO scheme_of_work_weeks (
          id, scheme_id, school_id, week_number, lesson_number, strand, sub_strand,
          topic, subtopic, learning_outcomes, learning_experiences, resources, assessment_methods,
          coverage_status, notes, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'not_covered', ?, ?)
      `);

      payload.weeks.forEach((w, idx) => {
        const topic = String(w.topic || '').trim();
        if (!topic) return;
        const wkNum = Math.max(1, Number(w.weekNumber || idx + 1) || (idx + 1));
        if (w.id && existingWeeks.has(w.id)) {
          keepIds.add(w.id);
          upd.run(
            wkNum, String(w.lessonNumber || '1').trim(), String(w.strand || '').trim(), String(w.subStrand || '').trim(),
            topic, String(w.subtopic || '').trim(), String(w.learningOutcomes || '').trim(),
            String(w.learningExperiences || '').trim(), String(w.resources || '').trim(),
            String(w.assessmentMethods || '').trim(), String(w.notes || '').trim(), nowIso, w.id, schemeId
          );
        } else {
          const newId = uid('wk');
          keepIds.add(newId);
          ins.run(
            newId, schemeId, sId, wkNum, String(w.lessonNumber || '1').trim(), String(w.strand || '').trim(),
            String(w.subStrand || '').trim(), topic, String(w.subtopic || '').trim(),
            String(w.learningOutcomes || '').trim(), String(w.learningExperiences || '').trim(),
            String(w.resources || '').trim(), String(w.assessmentMethods || '').trim(),
            String(w.notes || '').trim(), nowIso
          );
        }
      });

      for (const oldId of existingWeeks.keys()) {
        if (!keepIds.has(oldId)) {
          tx.prepare('DELETE FROM scheme_of_work_weeks WHERE id = ? AND scheme_id = ?').run(oldId, schemeId);
        }
      }
    }
  });

  return getSchemeOfWorkDetail(sId, schemeId, actor);
}

function updateSchemeWeekCoverage(schoolId, schemeId, weekId, { coverageStatus, notes, coveredDate } = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const scheme = db.prepare('SELECT * FROM teacher_schemes_of_work WHERE id = ? AND school_id = ?').get(schemeId, sId);
  if (!scheme) return { success: false, statusCode: 404, error: 'Scheme of work not found.' };

  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  if (!isHT && scheme.teacher_username !== String(actor.username || '').toLowerCase()) {
    return { success: false, statusCode: 403, error: 'Only the assigned teacher may confirm syllabus coverage on this scheme.' };
  }

  const wk = db.prepare('SELECT * FROM scheme_of_work_weeks WHERE id = ? AND scheme_id = ?').get(weekId, schemeId);
  if (!wk) return { success: false, statusCode: 404, error: 'Scheme week entry not found.' };

  const nextStatus = String(coverageStatus || '').trim().toLowerCase();
  if (!VALID_COVERAGE_STATUSES.includes(nextStatus)) {
    return { success: false, statusCode: 400, error: `Coverage status must be one of: ${VALID_COVERAGE_STATUSES.join(', ')}.` };
  }

  const nowIso = new Date().toISOString();
  const confBy = actor.displayName || actor.username || 'Teacher';
  const nextCoveredDate = nextStatus === 'completed'
    ? (String(coveredDate || '').trim() || nowIso.slice(0, 10))
    : (nextStatus === 'not_covered' ? null : wk.covered_date);

  db.prepare(`
    UPDATE scheme_of_work_weeks
    SET coverage_status = ?,
        covered_date = ?,
        teacher_confirmed_at = ?,
        teacher_confirmed_by = ?,
        notes = ?,
        updated_at = ?
    WHERE id = ? AND scheme_id = ?
  `).run(
    nextStatus, nextCoveredDate,
    nextStatus === 'not_covered' ? null : nowIso,
    nextStatus === 'not_covered' ? null : confBy,
    notes !== undefined ? String(notes || '').trim() : wk.notes,
    nowIso, weekId, schemeId
  );

  return getSchemeOfWorkDetail(sId, schemeId, actor);
}

function duplicateSchemeOfWork(schoolId, schemeId, { academicYear, academicTerm, title } = {}, actor = {}) {
  const detail = getSchemeOfWorkDetail(schoolId, schemeId, actor);
  if (!detail.success) return detail;
  const src = detail.scheme;
  return createSchemeOfWork(schoolId, {
    title: title || `${src.title} (Copy)`,
    grade: src.grade,
    pathway: src.pathway,
    subject: src.subject,
    academicYear: academicYear || src.academicYear,
    academicTerm: academicTerm || src.academicTerm,
    classId: src.classId,
    className: src.className,
    streamId: src.streamId,
    streamName: src.streamName,
    status: 'draft',
    notes: src.notes,
    weeks: src.weeks.map(w => ({
      weekNumber: w.weekNumber,
      lessonNumber: w.lessonNumber,
      strand: w.strand,
      subStrand: w.subStrand,
      topic: w.topic,
      subtopic: w.subtopic,
      learningOutcomes: w.learningOutcomes,
      learningExperiences: w.learningExperiences,
      resources: w.resources,
      assessmentMethods: w.assessmentMethods,
      notes: ''
    }))
  }, actor);
}

function listSchemesOfWork(schoolId, filters = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  const where = ['school_id = ?'];
  const params = [sId];
  if (!isHT) {
    where.push('teacher_username = ?');
    params.push(String(actor.username || '').toLowerCase());
  } else if (filters.teacherUsername) {
    where.push('teacher_username = ?');
    params.push(String(filters.teacherUsername).toLowerCase());
  }
  if (filters.grade) { where.push('grade = ?'); params.push(String(filters.grade)); }
  if (filters.subject) { where.push('LOWER(subject) = LOWER(?)'); params.push(String(filters.subject)); }
  if (filters.academicTerm) { where.push('academic_term = ?'); params.push(String(filters.academicTerm)); }
  if (filters.academicYear) { where.push('academic_year = ?'); params.push(Number(filters.academicYear)); }

  const rows = db.prepare(`
    SELECT * FROM teacher_schemes_of_work
    WHERE ${where.join(' AND ')}
    ORDER BY academic_year DESC, academic_term DESC, updated_at DESC LIMIT 100
  `).all(...params);

  if (rows.length === 0) return { success: true, schemes: [] };

  const ids = rows.map(r => r.id);
  const ph = ids.map(() => '?').join(',');
  const allWeeks = db.prepare(`SELECT * FROM scheme_of_work_weeks WHERE scheme_id IN (${ph}) ORDER BY week_number ASC, id ASC`).all(...ids);
  const weeksByScheme = new Map();
  for (const w of allWeeks) {
    if (!weeksByScheme.has(w.scheme_id)) weeksByScheme.set(w.scheme_id, []);
    weeksByScheme.get(w.scheme_id).push(formatSchemeWeekRow(w));
  }

  return {
    success: true,
    schemes: rows.map(r => formatSchemeRow(r, weeksByScheme.get(r.id) || []))
  };
}

// =============================================================================
// 3. DIGITAL TEACHER TRACK BOOKS (PERSISTENT + IMMUTABLE AUDIT HISTORY)
// =============================================================================

function formatTrackBookRow(r, audit = []) {
  return {
    id: r.id,
    schoolId: r.school_id,
    teacherUserId: r.teacher_user_id || null,
    teacherUsername: r.teacher_username,
    teacherName: r.teacher_name,
    entryDate: r.entry_date,
    academicYear: Number(r.academic_year),
    academicTerm: r.academic_term,
    grade: r.grade,
    classId: r.class_id || null,
    className: r.class_name || '',
    streamId: r.stream_id || null,
    streamName: r.stream_name || '',
    subject: r.subject,
    lessonTopic: r.lesson_topic,
    contentCovered: r.content_covered,
    durationMinutes: Number(r.duration_minutes || 40),
    studentsPresent: r.students_present !== null && r.students_present !== undefined ? Number(r.students_present) : null,
    studentsAbsent: r.students_absent !== null && r.students_absent !== undefined ? Number(r.students_absent) : null,
    attendanceNotes: r.attendance_notes || '',
    assessmentActivities: r.assessment_activities || '',
    teacherNotes: r.teacher_notes || '',
    linkedLessonPlanId: r.linked_lesson_plan_id || null,
    linkedSchemeId: r.linked_scheme_id || null,
    linkedSchemeWeekId: r.linked_scheme_week_id || null,
    auditHistory: audit,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}

function createTrackBookEntry(schoolId, payload = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const gradeMeta = kenyanCurriculumConfig.getGradeMeta(payload.grade);
  if (!gradeMeta) return { success: false, statusCode: 400, error: 'Select a valid CBC grade (Grade 1–12).' };

  const subject = String(payload.subject || '').trim();
  const lessonTopic = String(payload.lessonTopic || '').trim();
  const contentCovered = String(payload.contentCovered || '').trim();
  if (!subject || !lessonTopic || !contentCovered) {
    return { success: false, statusCode: 400, error: 'Subject, lesson topic, and content covered are required.' };
  }

  const entryDate = String(payload.entryDate || new Date().toISOString().slice(0, 10)).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entryDate)) {
    return { success: false, statusCode: 400, error: 'Entry date must use YYYY-MM-DD format.' };
  }

  const academicYear = Number(payload.academicYear || platformConfig.CURRENT_ACADEMIC_YEAR);
  const academicTerm = VALID_TERMS.includes(String(payload.academicTerm || '').trim())
    ? String(payload.academicTerm).trim()
    : (platformConfig.getAcademicYearSettings().currentTerm || 'Term 1');

  let studentsPresent = null;
  if (payload.studentsPresent !== undefined && payload.studentsPresent !== null && String(payload.studentsPresent).trim() !== '') {
    const n = Number(payload.studentsPresent);
    if (!Number.isInteger(n) || n < 0 || n > 500) return { success: false, statusCode: 400, error: 'Students present must be a whole number (0–500).' };
    studentsPresent = n;
  }
  let studentsAbsent = null;
  if (payload.studentsAbsent !== undefined && payload.studentsAbsent !== null && String(payload.studentsAbsent).trim() !== '') {
    const n = Number(payload.studentsAbsent);
    if (!Number.isInteger(n) || n < 0 || n > 500) return { success: false, statusCode: 400, error: 'Students absent must be a whole number (0–500).' };
    studentsAbsent = n;
  }

  const duration = Math.min(240, Math.max(10, Number(payload.durationMinutes || 40) || 40));
  const nowIso = new Date().toISOString();
  const id = uid('tb');
  const actorName = actor.displayName || actor.username || 'Teacher';

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      INSERT INTO teacher_track_book_entries (
        id, school_id, teacher_user_id, teacher_username, teacher_name,
        entry_date, academic_year, academic_term, grade,
        class_id, class_name, stream_id, stream_name,
        subject, lesson_topic, content_covered, duration_minutes,
        students_present, students_absent, attendance_notes,
        assessment_activities, teacher_notes,
        linked_lesson_plan_id, linked_scheme_id, linked_scheme_week_id,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, sId, actor.userId || null, String(actor.username || '').toLowerCase(), actorName,
      entryDate, academicYear, academicTerm, gradeMeta.label,
      payload.classId || null, String(payload.className || '').trim(),
      payload.streamId || null, String(payload.streamName || '').trim(),
      subject, lessonTopic, contentCovered, duration,
      studentsPresent, studentsAbsent, String(payload.attendanceNotes || '').trim(),
      String(payload.assessmentActivities || '').trim(), String(payload.teacherNotes || '').trim(),
      payload.linkedLessonPlanId || null, payload.linkedSchemeId || null, payload.linkedSchemeWeekId || null,
      nowIso, nowIso
    );

    tx.prepare(`
      INSERT INTO teacher_track_book_audit (id, entry_id, school_id, action, actor_user_id, actor_name, changes_json, created_at)
      VALUES (?, ?, ?, 'created', ?, ?, ?, ?)
    `).run(uid('tba'), id, sId, actor.userId || null, actorName, JSON.stringify({ lessonTopic, entryDate, subject }), nowIso);

    // Optional explicit teacher opt-in: mark linked lesson plan 'delivered'
    if (payload.linkedLessonPlanId && payload.markPlanDelivered) {
      tx.prepare(`
        UPDATE teacher_lesson_plans
        SET status = 'delivered', updated_at = ?
        WHERE id = ? AND school_id = ? AND teacher_username = ?
      `).run(nowIso, payload.linkedLessonPlanId, sId, String(actor.username || '').toLowerCase());
    }

    // Optional explicit teacher opt-in: update linked scheme week coverage status!
    if (payload.linkedSchemeId && payload.linkedSchemeWeekId && VALID_COVERAGE_STATUSES.includes(String(payload.markSchemeCoverage || '').toLowerCase())) {
      const cov = String(payload.markSchemeCoverage).toLowerCase();
      tx.prepare(`
        UPDATE scheme_of_work_weeks
        SET coverage_status = ?, covered_date = ?, teacher_confirmed_at = ?, teacher_confirmed_by = ?, updated_at = ?
        WHERE id = ? AND scheme_id = ? AND school_id = ?
      `).run(cov, cov === 'completed' ? entryDate : null, nowIso, actorName, nowIso, payload.linkedSchemeWeekId, payload.linkedSchemeId, sId);
    }
  });

  const row = db.prepare('SELECT * FROM teacher_track_book_entries WHERE id = ?').get(id);
  const audit = db.prepare('SELECT * FROM teacher_track_book_audit WHERE entry_id = ? ORDER BY created_at DESC').all(id);
  return { success: true, entry: formatTrackBookRow(row, audit) };
}

function updateTrackBookEntry(schoolId, entryId, payload = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const existing = db.prepare('SELECT * FROM teacher_track_book_entries WHERE id = ? AND school_id = ?').get(entryId, sId);
  if (!existing) return { success: false, statusCode: 404, error: 'Track book entry not found.' };

  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  if (!isHT && existing.teacher_username !== String(actor.username || '').toLowerCase()) {
    return { success: false, statusCode: 403, error: 'You may only edit your own track book entries.' };
  }

  const nextTopic = payload.lessonTopic !== undefined ? String(payload.lessonTopic).trim() : existing.lesson_topic;
  const nextContent = payload.contentCovered !== undefined ? String(payload.contentCovered).trim() : existing.content_covered;
  if (!nextTopic || !nextContent) return { success: false, statusCode: 400, error: 'Lesson topic and content covered cannot be blank.' };

  const nextPresent = payload.studentsPresent !== undefined
    ? (String(payload.studentsPresent).trim() === '' ? null : Number(payload.studentsPresent))
    : existing.students_present;
  const nextAbsent = payload.studentsAbsent !== undefined
    ? (String(payload.studentsAbsent).trim() === '' ? null : Number(payload.studentsAbsent))
    : existing.students_absent;

  const changes = {};
  if (nextTopic !== existing.lesson_topic) changes.lessonTopic = { from: existing.lesson_topic, to: nextTopic };
  if (nextContent !== existing.content_covered) changes.contentCovered = { from: existing.content_covered, to: nextContent };
  if (nextPresent !== existing.students_present) changes.studentsPresent = { from: existing.students_present, to: nextPresent };
  if (nextAbsent !== existing.students_absent) changes.studentsAbsent = { from: existing.students_absent, to: nextAbsent };
  if (payload.assessmentActivities !== undefined && String(payload.assessmentActivities).trim() !== existing.assessment_activities) {
    changes.assessmentActivities = { from: existing.assessment_activities, to: String(payload.assessmentActivities).trim() };
  }
  if (payload.teacherNotes !== undefined && String(payload.teacherNotes).trim() !== existing.teacher_notes) {
    changes.teacherNotes = { from: existing.teacher_notes, to: String(payload.teacherNotes).trim() };
  }

  const nowIso = new Date().toISOString();
  const actorName = actor.displayName || actor.username || 'Teacher';

  assessmentDb.runTransaction((tx) => {
    tx.prepare(`
      UPDATE teacher_track_book_entries
      SET entry_date = ?, lesson_topic = ?, content_covered = ?, duration_minutes = ?,
          students_present = ?, students_absent = ?, attendance_notes = ?,
          assessment_activities = ?, teacher_notes = ?, updated_at = ?
      WHERE id = ? AND school_id = ?
    `).run(
      payload.entryDate !== undefined ? String(payload.entryDate).trim() : existing.entry_date,
      nextTopic, nextContent,
      payload.durationMinutes !== undefined ? Math.min(240, Math.max(10, Number(payload.durationMinutes) || 40)) : existing.duration_minutes,
      nextPresent, nextAbsent,
      payload.attendanceNotes !== undefined ? String(payload.attendanceNotes).trim() : existing.attendance_notes,
      payload.assessmentActivities !== undefined ? String(payload.assessmentActivities).trim() : existing.assessment_activities,
      payload.teacherNotes !== undefined ? String(payload.teacherNotes).trim() : existing.teacher_notes,
      nowIso, entryId, sId
    );

    tx.prepare(`
      INSERT INTO teacher_track_book_audit (id, entry_id, school_id, action, actor_user_id, actor_name, changes_json, created_at)
      VALUES (?, ?, ?, 'updated', ?, ?, ?, ?)
    `).run(uid('tba'), entryId, sId, actor.userId || null, actorName, JSON.stringify(changes), nowIso);
  });

  const row = db.prepare('SELECT * FROM teacher_track_book_entries WHERE id = ?').get(entryId);
  const audit = db.prepare('SELECT * FROM teacher_track_book_audit WHERE entry_id = ? ORDER BY created_at DESC').all(entryId);
  return { success: true, entry: formatTrackBookRow(row, audit) };
}

function listTrackBookEntries(schoolId, filters = {}, actor = {}) {
  const db = initTeacherWorkspaceSchema();
  const sId = String(schoolId || '').trim();
  const isHT = ['headteacher', 'school_admin', 'admin', 'owner', 'platform_owner'].includes(String(actor.role || '').toLowerCase());
  const where = ['school_id = ?'];
  const params = [sId];
  if (!isHT) {
    where.push('teacher_username = ?');
    params.push(String(actor.username || '').toLowerCase());
  } else if (filters.teacherUsername) {
    where.push('teacher_username = ?');
    params.push(String(filters.teacherUsername).toLowerCase());
  }
  if (filters.dateFrom) { where.push('entry_date >= ?'); params.push(String(filters.dateFrom)); }
  if (filters.dateTo) { where.push('entry_date <= ?'); params.push(String(filters.dateTo)); }
  if (filters.grade) { where.push('grade = ?'); params.push(String(filters.grade)); }
  if (filters.subject) { where.push('LOWER(subject) = LOWER(?)'); params.push(String(filters.subject)); }
  if (filters.classId) { where.push('class_id = ?'); params.push(String(filters.classId)); }
  if (filters.streamId) { where.push('stream_id = ?'); params.push(String(filters.streamId)); }
  if (filters.search) {
    const q = `%${String(filters.search).trim().toLowerCase()}%`;
    where.push('(LOWER(lesson_topic) LIKE ? OR LOWER(content_covered) LIKE ? OR LOWER(subject) LIKE ? OR LOWER(stream_name) LIKE ?)');
    params.push(q, q, q, q);
  }

  const rows = db.prepare(`
    SELECT * FROM teacher_track_book_entries
    WHERE ${where.join(' AND ')}
    ORDER BY entry_date DESC, created_at DESC LIMIT 250
  `).all(...params);

  const ids = rows.map(r => r.id);
  const auditByEntry = new Map();
  if (ids.length > 0) {
    const ph = ids.map(() => '?').join(',');
    const aRows = db.prepare(`SELECT * FROM teacher_track_book_audit WHERE entry_id IN (${ph}) ORDER BY created_at DESC`).all(...ids);
    for (const a of aRows) {
      if (!auditByEntry.has(a.entry_id)) auditByEntry.set(a.entry_id, []);
      auditByEntry.get(a.entry_id).push({
        id: a.id,
        action: a.action,
        actorName: a.actor_name,
        changes: parseJson(a.changes_json, {}),
        createdAt: a.created_at
      });
    }
  }

  return {
    success: true,
    entries: rows.map(r => formatTrackBookRow(r, auditByEntry.get(r.id) || []))
  };
}

function exportTrackBookCsv(schoolId, filters = {}, actor = {}) {
  const listed = listTrackBookEntries(schoolId, filters, actor);
  if (!listed.success) return listed;
  const esc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const lines = [
    ['Date', 'Teacher', 'Grade', 'Class', 'Stream', 'Subject', 'Lesson Topic', 'Content Covered', 'Duration (min)', 'Present', 'Absent', 'Assessment Activities', 'Notes'].map(esc).join(',')
  ];
  for (const e of listed.entries) {
    lines.push([
      e.entryDate, e.teacherName, e.grade, e.className, e.streamName, e.subject,
      e.lessonTopic, e.contentCovered, e.durationMinutes,
      e.studentsPresent ?? '', e.studentsAbsent ?? '', e.assessmentActivities, e.teacherNotes
    ].map(esc).join(','));
  }
  return {
    success: true,
    filename: `torch-grab-track-book-${new Date().toISOString().slice(0, 10)}.csv`,
    csv: lines.join('\r\n')
  };
}

module.exports = {
  initTeacherWorkspaceSchema,
  getCbcPlanningMetadata,
  createLessonPlan,
  updateLessonPlan,
  duplicateLessonPlan,
  deleteLessonPlan,
  listLessonPlans,
  createSchemeOfWork,
  getSchemeOfWorkDetail,
  updateSchemeOfWork,
  updateSchemeWeekCoverage,
  duplicateSchemeOfWork,
  listSchemesOfWork,
  createTrackBookEntry,
  updateTrackBookEntry,
  listTrackBookEntries,
  exportTrackBookCsv
};

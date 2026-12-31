/**
 * Torch Grab — Parent Progress Centre Backend Engine
 *
 * Implements Phases 1–10 of the Parent Progress Centre:
 *  - Multi-child resolution & strict server-side parent-child authorization (403 on unauthorized child)
 *  - Subject-by-subject progress, topic-level constructive insights & personalised recommended revision
 *  - Filterable assignments, quizzes & assessment history with read-only detail payloads
 *  - Weekly & monthly progress reports (real SQLite/profile data only, prior-period comparison, report archive)
 *  - Single-child printable HTML & native binary PDF report export (zero external dependencies)
 *  - Authentic achievements & milestones timeline (read-only)
 *  - Actionable, deterministic "Supporting Your Child" guidance (non-diagnostic, non-comparative)
 *  - Parent-Teacher Connection & Structured Teacher Contact Request workflow (SQLite WAL)
 */

'use strict';

const crypto = require('crypto');
const assessmentDb = require('./assessment_db');
const CurriculumData = require('./curriculum_data');
const dailyActivityService = require('./daily_activity_service');
const independentEngine = require('./independent_engine');
const timeService = require('./time_service');
const notificationService = require('./notification_service');

let _schemaReady = false;

function ensureParentProgressSchema() {
  if (_schemaReady) return;
  const db = assessmentDb.getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS parent_teacher_contact_requests (
      request_id TEXT PRIMARY KEY,
      parent_username TEXT NOT NULL,
      parent_display_name TEXT NOT NULL,
      student_username TEXT NOT NULL,
      student_profile_id TEXT NOT NULL,
      student_display_name TEXT NOT NULL,
      teacher_id TEXT NOT NULL,
      teacher_username TEXT,
      teacher_name TEXT NOT NULL,
      class_id TEXT NOT NULL,
      class_name TEXT,
      school_name TEXT,
      subject TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'academic_support',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      teacher_reply TEXT,
      replied_by TEXT,
      replied_at TEXT,
      created_at TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_ptcr_parent
      ON parent_teacher_contact_requests(parent_username, student_username, created_at_ms DESC);

    CREATE INDEX IF NOT EXISTS idx_ptcr_teacher
      ON parent_teacher_contact_requests(teacher_id, created_at_ms DESC);

    CREATE TABLE IF NOT EXISTS parent_progress_reports (
      report_id TEXT PRIMARY KEY,
      parent_username TEXT NOT NULL,
      student_username TEXT NOT NULL,
      student_profile_id TEXT NOT NULL,
      period_type TEXT NOT NULL,
      period_key TEXT NOT NULL,
      period_start TEXT NOT NULL,
      period_end TEXT NOT NULL,
      summary_json TEXT NOT NULL,
      generated_at TEXT NOT NULL,
      UNIQUE(parent_username, student_username, period_type, period_key)
    );

    CREATE INDEX IF NOT EXISTS idx_ppr_parent_student
      ON parent_progress_reports(parent_username, student_username, period_type, generated_at DESC);
  `);
  _schemaReady = true;
}

function sanitizePlainText(input, maxLen = 1000) {
  return String(input || '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseTimestampMs(val) {
  if (!val) return null;
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : null;
}

// =============================================================================
// 1. MULTI-CHILD RESOLUTION & STRICT PARENT-CHILD AUTHORIZATION
// =============================================================================

function getAuthorizedLinkedChildren(db, parentUsername) {
  const normParent = String(parentUsername || '').trim().toLowerCase();
  if (!normParent) return [];

  const links = (db.parentLinks || []).filter(
    l => String(l.parentUsername || '').trim().toLowerCase() === normParent && l.status === 'active'
  );

  // Deduplicate by learnerUsername preserving order
  const seen = new Set();
  const result = [];
  for (const link of links) {
    const lu = String(link.learnerUsername || '').trim();
    const luKey = lu.toLowerCase();
    if (!lu || seen.has(luKey)) continue;
    seen.add(luKey);
    const studentUser = db.users?.[lu] || Object.values(db.users || {}).find(u => String(u.username || '').toLowerCase() === luKey) || null;
    const profileId = studentUser?.studentProfileId || link.learnerProfileId || ('student-' + lu);
    const profile = db.profiles?.[profileId]
      || (studentUser?.studentProfileId ? db.profiles?.[studentUser.studentProfileId] : null)
      || db.profiles?.['student-' + lu]
      || Object.values(db.profiles || {}).find(p => String(p.username || '').toLowerCase() === luKey)
      || {};
    result.push({
      linkId: link.id || null,
      linkedAt: link.linkedAt || null,
      learnerUsername: studentUser?.username || lu,
      studentProfileId: profile.id || profileId,
      displayName: profile.displayName || studentUser?.displayName || lu,
      grade: profile.grade || studentUser?.grade || 'Grade 8',
      pathway: profile.pathway || studentUser?.pathway || null,
      accountType: (studentUser?.role === 'independent' || profile.accountType === 'independent') ? 'independent' : 'student',
      studentUser,
      studentProfile: profile
    });
  }

  // Backward-compatibility fallback if parentUserRecord has a legacy linkedStudentUsername with no active parentLinks entry
  const parentUser = db.users?.[parentUsername] || Object.values(db.users || {}).find(u => String(u.username || '').toLowerCase() === normParent);
  if (result.length === 0 && parentUser?.linkedStudentUsername) {
    const lu = String(parentUser.linkedStudentUsername).trim();
    const wasExplicitlyRevoked = (db.parentLinks || []).some(
      l => String(l.parentUsername || '').toLowerCase() === normParent
        && String(l.learnerUsername || '').toLowerCase() === lu.toLowerCase()
        && l.status === 'revoked'
    );
    if (!wasExplicitlyRevoked && db.users?.[lu]) {
      const studentUser = db.users[lu];
      const profileId = studentUser.studentProfileId || parentUser.linkedStudentProfileId || ('student-' + lu);
      const profile = db.profiles?.[profileId] || {};
      result.push({
        linkId: null,
        linkedAt: null,
        learnerUsername: studentUser.username,
        studentProfileId: profile.id || profileId,
        displayName: profile.displayName || studentUser.displayName || lu,
        grade: profile.grade || studentUser.grade || 'Grade 8',
        pathway: profile.pathway || studentUser.pathway || null,
        accountType: studentUser.role === 'independent' ? 'independent' : 'student',
        studentUser,
        studentProfile: profile
      });
    }
  }

  return result;
}

/**
 * Resolves the requested child for an authenticated parent.
 * Returns { authorized: false, code: 'PARENT_UNAUTHORIZED_STUDENT' } if a specific child
 * is requested that does NOT belong to this parent's active linked children.
 */
function resolveAuthorizedChild(db, parentUsername, requestedChildParam = '', tdb = null) {
  const linkedChildren = getAuthorizedLinkedChildren(db, parentUsername);
  const reqParam = String(requestedChildParam || '').trim();

  if (reqParam) {
    const needle = reqParam.toLowerCase();
    const matched = linkedChildren.find(c => {
      const ids = new Set([
        String(c.learnerUsername || '').toLowerCase(),
        String(c.studentProfileId || '').toLowerCase(),
        String(c.studentUser?.id || '').toLowerCase(),
        String(c.studentUser?.studentProfileId || '').toLowerCase()
      ].filter(Boolean));
      if (tdb && tdb.students) {
        const schoolStu = Object.values(tdb.students).find(s =>
          s.systemProfileId === c.studentProfileId || s.id === c.studentProfileId || s.username === c.learnerUsername
        );
        if (schoolStu?.id) ids.add(String(schoolStu.id).toLowerCase());
      }
      return ids.has(needle);
    });

    if (!matched) {
      return {
        authorized: false,
        linked: linkedChildren.length > 0,
        linkedChildren,
        code: 'PARENT_UNAUTHORIZED_STUDENT',
        error: 'Access denied. Parents may only view progress for their own actively linked children.'
      };
    }

    return {
      authorized: true,
      linked: true,
      linkedChildren,
      activeChild: matched
    };
  }

  if (linkedChildren.length === 0) {
    return {
      authorized: true,
      linked: false,
      linkedChildren: [],
      activeChild: null
    };
  }

  return {
    authorized: true,
    linked: true,
    linkedChildren,
    activeChild: linkedChildren[0]
  };
}

function findSchoolStudentRecord(tdb, learnerUsername, studentProfileId, studentUser) {
  if (!tdb || !tdb.students) return null;
  let schoolStudent = Object.values(tdb.students).find(s =>
    s.systemProfileId === studentProfileId ||
    s.id === studentProfileId ||
    s.username === learnerUsername
  );
  if (!schoolStudent && studentUser?.studentProfileId) {
    schoolStudent = Object.values(tdb.students).find(
      s => s.systemProfileId === studentUser.studentProfileId || s.id === studentUser.studentProfileId
    );
  }
  return schoolStudent || null;
}

// =============================================================================
// 2. SUBJECT PROGRESS, TOPIC-LEVEL INSIGHTS & RECOMMENDED REVISION
// =============================================================================

function classifyTopicStatus(attemptsCount, accuracyPct, lessonCompleted) {
  if (attemptsCount >= 2 && accuracyPct !== null) {
    if (accuracyPct >= 75) {
      return {
        code: 'doing_well',
        label: 'Doing well',
        tone: 'emerald',
        note: `Strong recent accuracy (${accuracyPct}% across ${attemptsCount} attempts).`
      };
    }
    if (accuracyPct >= 55) {
      return {
        code: 'making_progress',
        label: 'Making progress',
        tone: 'teal',
        note: `Steady progress (${accuracyPct}% across ${attemptsCount} attempts).`
      };
    }
    return {
      code: 'more_practice_recommended',
      label: 'More practice recommended',
      tone: 'amber',
      note: `Recent practice averaged ${accuracyPct}% across ${attemptsCount} attempts — reviewing the lesson can help.`
    };
  }
  if (attemptsCount === 1 && accuracyPct !== null) {
    return {
      code: 'making_progress',
      label: 'Making progress',
      tone: 'teal',
      note: `Initial check recorded (${accuracyPct}% on 1 attempt). A few more attempts will give a clearer picture.`
    };
  }
  if (lessonCompleted) {
    return {
      code: 'lesson_completed',
      label: 'Lesson completed — ready for practice',
      tone: 'blue',
      note: 'Lesson content has been completed; quiz practice is recommended to confirm understanding.'
    };
  }
  return {
    code: 'not_enough_activity',
    label: 'Not enough activity to assess',
    tone: 'slate',
    note: 'No recorded attempts in this topic yet.'
  };
}

function buildSubjectDetail({
  studentProfileId,
  studentProfile,
  grade,
  pathway,
  subjectQuery,
  authProgress,
  assignments = [],
  quizzes = [],
  accountType = 'student',
  timeZone = timeService.DEFAULT_TIMEZONE
}) {
  const subjects = authProgress?.subjects || [];
  const qNorm = String(subjectQuery || '').trim().toLowerCase();
  const canonQuery = dailyActivityService.canonicalSubjectKey(subjectQuery || '');

  const matchedSub = subjects.find(s =>
    String(s.id || '').toLowerCase() === qNorm ||
    String(s.name || '').toLowerCase() === qNorm ||
    String(s.canonicalKey || '').toLowerCase() === canonQuery ||
    String(s.name || '').toLowerCase().includes(qNorm)
  );

  if (!matchedSub) {
    return { success: false, error: 'Subject not found for this learner’s grade level.' };
  }

  const structuredRes = CurriculumData.getStructuredLessonsForSubject(grade, matchedSub.id, pathway);
  const curriculumLessons = (structuredRes && structuredRes.success) ? (structuredRes.lessons || []) : [];

  // Pull real SQLite lesson completions & competency mastery (every row in student_lesson_progress is a verified completed lesson)
  const sqlLessons = assessmentDb.getStudentLessonProgress(studentProfileId) || [];
  const completedLessonIds = new Set(
    sqlLessons
      .map(l => String(l.lesson_id || l.lessonId || '').toLowerCase())
      .filter(Boolean)
  );
  const completedLessonDates = new Map();
  for (const l of sqlLessons) {
    const lid = String(l.lesson_id || l.lessonId || '').toLowerCase();
    if (lid) {
      completedLessonDates.set(lid, l.completed_at || l.completedAt || l.updated_at || l.updatedAt || null);
    }
  }

  // Pull real question attempts for this subject
  const allAttempts = Array.isArray(studentProfile?.questionAttempts) ? studentProfile.questionAttempts : [];
  const subjectAttempts = allAttempts.filter(a => {
    const aCanon = dailyActivityService.canonicalSubjectKey(a.subject || a.subjectId || '');
    return aCanon === matchedSub.canonicalKey || String(a.subject || '').toLowerCase() === String(matchedSub.name || '').toLowerCase();
  });

  // Also check SQLite student_question_history if available
  let sqlHistoryRows = [];
  try {
    sqlHistoryRows = assessmentDb.getStudentQuestionHistory(studentProfileId, 400) || [];
  } catch (_e) {}
  const subSqlHistory = sqlHistoryRows.filter(r => {
    const rCanon = dailyActivityService.canonicalSubjectKey(r.subject || '');
    return rCanon === matchedSub.canonicalKey;
  });

  // Build topic-level insights mapped directly to KICD curriculum lessons
  const portalBase = accountType === 'independent' ? '/independent' : '/app';
  const topics = curriculumLessons.map((lesson, idx) => {
    const lidLower = String(lesson.lessonId || '').toLowerCase();
    const titleLower = String(lesson.title || '').toLowerCase();
    const strandLower = String(lesson.strandTitle || '').toLowerCase();
    const isCompleted = completedLessonIds.has(lidLower);

    // Match question attempts that correspond to this lesson/topic
    const matchingAttempts = subjectAttempts.filter(a => {
      const t = String(a.topic || a.strand || a.lessonTitle || '').toLowerCase();
      const alid = String(a.lessonId || '').toLowerCase();
      if (alid && alid === lidLower) return true;
      if (!t) return false;
      return titleLower.includes(t) || t.includes(titleLower) || (strandLower && t.includes(strandLower.replace(/^strand\s*\d+\s*:\s*/i, '')));
    });

    const attemptsCount = matchingAttempts.length;
    const correctCount = matchingAttempts.filter(a => a.isCorrect).length;
    const accuracyPct = attemptsCount > 0 ? Math.round((correctCount / attemptsCount) * 100) : null;
    const statusInfo = classifyTopicStatus(attemptsCount, accuracyPct, isCompleted);
    const lastAttemptAt = matchingAttempts.length > 0
      ? (matchingAttempts[matchingAttempts.length - 1].timestamp || matchingAttempts[matchingAttempts.length - 1].attemptedAt || null)
      : (completedLessonDates.get(lidLower) || null);

    return {
      lessonId: lesson.lessonId,
      index: idx + 1,
      title: lesson.title,
      strandTitle: lesson.strandTitle || 'Core Strand',
      learningOutcome: Array.isArray(lesson.learningObjectives) && lesson.learningObjectives[0]
        ? lesson.learningObjectives[0]
        : `Explore ${lesson.title}`,
      lessonCompleted: isCompleted,
      completedAt: completedLessonDates.get(lidLower) || null,
      attemptsCount,
      correctCount,
      accuracyPct,
      statusCode: statusInfo.code,
      statusLabel: statusInfo.label,
      statusTone: statusInfo.tone,
      statusNote: statusInfo.note,
      lastActivityAt: lastAttemptAt,
      lastActivityFormatted: lastAttemptAt ? timeService.formatLocalDateTime(lastAttemptAt, timeZone) : null,
      lessonUrl: `${portalBase}?subject=${encodeURIComponent(matchedSub.id)}&lesson=${encodeURIComponent(lesson.lessonId)}`
    };
  });

  // Subject-specific assignments & quizzes
  const subjectAssignments = assignments.filter(a =>
    dailyActivityService.canonicalSubjectKey(a.subject || '') === matchedSub.canonicalKey
  );
  const subjectQuizzes = quizzes.filter(q =>
    dailyActivityService.canonicalSubjectKey(q.subject || '') === matchedSub.canonicalKey
  );

  // Latest activity date across lessons, attempts, quizzes, assignments
  const activityDates = [
    ...topics.map(t => t.lastActivityAt).filter(Boolean),
    ...subjectAttempts.map(a => a.timestamp || a.attemptedAt).filter(Boolean),
    ...subSqlHistory.map(h => h.attempted_at || h.created_at).filter(Boolean)
  ].map(parseTimestampMs).filter(Boolean).sort((a, b) => b - a);
  const latestActivityIso = activityDates.length > 0 ? new Date(activityDates[0]).toISOString() : null;

  // Build personalised recommended revision for this subject (ONLY real existing Torch Grab lessons)
  const recommendedRevision = [];
  for (const t of topics) {
    if (t.statusCode === 'more_practice_recommended') {
      recommendedRevision.push({
        lessonId: t.lessonId,
        subjectId: matchedSub.id,
        subjectName: matchedSub.name,
        title: t.title,
        strandTitle: t.strandTitle,
        priority: 'high',
        reason: `Recent practice averaged ${t.accuracyPct}% across ${t.attemptsCount} attempts. Reviewing this lesson and trying a few practice questions can build confidence.`,
        actionUrl: t.lessonUrl
      });
    }
  }
  if (recommendedRevision.length < 3) {
    const nextUnfinished = topics.filter(t => !t.lessonCompleted && !recommendedRevision.some(r => r.lessonId === t.lessonId));
    for (const t of nextUnfinished.slice(0, 3 - recommendedRevision.length)) {
      recommendedRevision.push({
        lessonId: t.lessonId,
        subjectId: matchedSub.id,
        subjectName: matchedSub.name,
        title: t.title,
        strandTitle: t.strandTitle,
        priority: 'normal',
        reason: matchedSub.completedLessonsCount > 0
          ? `Next step in ${matchedSub.name} (${grade}) to continue building curriculum coverage.`
          : `Great starting lesson in ${matchedSub.name} (${grade}) — no completed lessons recorded in this subject yet.`,
        actionUrl: t.lessonUrl
      });
    }
  }

  // Overall subject constructive status
  const subAvg = matchedSub.assessmentPerformancePct !== null
    ? matchedSub.assessmentPerformancePct
    : (subjectAttempts.length > 0 ? Math.round((subjectAttempts.filter(a => a.isCorrect).length / subjectAttempts.length) * 100) : null);
  const totalSubjectAttempts = subjectAttempts.length + matchedSub.assessmentsCompleted;
  const overallStatus = classifyTopicStatus(totalSubjectAttempts, subAvg, matchedSub.completedLessonsCount > 0);

  return {
    success: true,
    subject: {
      id: matchedSub.id,
      canonicalKey: matchedSub.canonicalKey,
      name: matchedSub.name,
      grade: matchedSub.grade || grade,
      completedLessonsCount: matchedSub.completedLessonsCount,
      totalLessons: topics.length || matchedSub.totalLessons,
      learningCompletionPct: matchedSub.learningCompletionPct,
      verifiedCompetencies: matchedSub.verifiedCompetencies,
      totalCompetencies: matchedSub.totalCompetencies,
      quizAttemptsCount: totalSubjectAttempts,
      averageScorePct: subAvg,
      statusCode: overallStatus.code,
      statusLabel: overallStatus.label,
      statusTone: overallStatus.tone,
      latestActivityAt: latestActivityIso,
      latestActivityFormatted: latestActivityIso ? timeService.formatLocalDateTime(latestActivityIso, timeZone) : 'No activity recorded yet'
    },
    topics,
    recommendedRevision,
    assignments: subjectAssignments,
    quizzes: subjectQuizzes
  };
}

function buildCrossSubjectRecommendedRevision({
  studentProfileId,
  studentProfile,
  grade,
  pathway,
  authProgress,
  assignments = [],
  accountType = 'student',
  maxItems = 5
}) {
  const recs = [];
  const portalBase = accountType === 'independent' ? '/independent' : '/app';
  const subjects = authProgress?.subjects || [];
  const sqlLessons = assessmentDb.getStudentLessonProgress(studentProfileId) || [];
  const completedLessonIds = new Set(sqlLessons.map(l => String(l.lesson_id || l.lessonId || '').toLowerCase()).filter(Boolean));

  // 1. Prioritize subjects where real assessment performance < 60% or overdue assignment exists
  const overdueSubjects = new Set(
    assignments.filter(a => a.isOverdue).map(a => dailyActivityService.canonicalSubjectKey(a.subject || ''))
  );

  const rankedSubjects = [...subjects].sort((a, b) => {
    const aOver = overdueSubjects.has(a.canonicalKey) ? 1 : 0;
    const bOver = overdueSubjects.has(b.canonicalKey) ? 1 : 0;
    if (aOver !== bOver) return bOver - aOver;
    const aLow = (a.assessmentPerformancePct !== null && a.assessmentPerformancePct < 60) ? 1 : 0;
    const bLow = (b.assessmentPerformancePct !== null && b.assessmentPerformancePct < 60) ? 1 : 0;
    if (aLow !== bLow) return bLow - aLow;
    // Next prioritize subjects with active progress
    if (a.completedLessonsCount !== b.completedLessonsCount) return b.completedLessonsCount - a.completedLessonsCount;
    return 0;
  });

  for (const sub of rankedSubjects) {
    if (recs.length >= maxItems) break;
    const structured = CurriculumData.getStructuredLessonsForSubject(grade, sub.id, pathway);
    const lessons = (structured && structured.success) ? (structured.lessons || []) : [];
    if (lessons.length === 0) continue;

    const targetLesson = lessons.find(l => !completedLessonIds.has(String(l.lessonId || '').toLowerCase())) || lessons[0];
    let reason = `Suggested next ${grade} lesson in ${sub.name} to maintain steady curriculum progress.`;
    let priority = 'normal';

    if (overdueSubjects.has(sub.canonicalKey)) {
      priority = 'high';
      reason = `There is an overdue ${sub.name} assignment. Reviewing "${targetLesson.title}" can support completing it confidently.`;
    } else if (sub.assessmentPerformancePct !== null && sub.assessmentPerformancePct < 60) {
      priority = 'high';
      reason = `Recent ${sub.name} assessments averaged ${sub.assessmentPerformancePct}%. Practising "${targetLesson.title}" is recommended to strengthen core concepts.`;
    } else if (sub.completedLessonsCount > 0 && sub.completedLessonsCount < lessons.length) {
      reason = `${sub.completedLessonsCount} of ${lessons.length} ${sub.name} lessons completed — continue with "${targetLesson.title}".`;
    } else if (sub.completedLessonsCount === 0) {
      reason = `No lessons completed in ${sub.name} yet — "${targetLesson.title}" is the recommended first lesson.`;
    }

    recs.push({
      lessonId: targetLesson.lessonId,
      subjectId: sub.id,
      subjectName: sub.name,
      title: targetLesson.title,
      strandTitle: targetLesson.strandTitle || 'Core Strand',
      priority,
      reason,
      actionUrl: `${portalBase}?subject=${encodeURIComponent(sub.id)}&lesson=${encodeURIComponent(targetLesson.lessonId)}`
    });
  }

  return recs;
}

// =============================================================================
// 3. FILTERABLE ASSESSMENT HISTORY & READ-ONLY ASSIGNMENT DETAIL
// =============================================================================

function normalizeAssignmentStatusLabel(a) {
  const raw = String(a.status || '').toLowerCase();
  if (raw === 'graded' || raw === 'marked' || (a.score !== null && a.score !== undefined && a.score !== '')) {
    return { code: 'marked', label: 'Marked', tone: 'emerald' };
  }
  if (raw === 'submitted' || a.completed) {
    return { code: 'submitted', label: 'Submitted (Awaiting Marking)', tone: 'teal' };
  }
  if (a.isOverdue) {
    return { code: 'overdue', label: 'Overdue', tone: 'rose' };
  }
  return { code: 'assigned', label: 'Assigned (Not Yet Due)', tone: 'amber' };
}

function buildAssessmentHistory({
  assignments = [],
  quizzes = [],
  studentProfile = {},
  filters = {},
  timeZone = timeService.DEFAULT_TIMEZONE
}) {
  const items = [];

  for (const a of assignments) {
    const st = normalizeAssignmentStatusLabel(a);
    const numScore = (a.numericScore !== undefined && a.numericScore !== null && !isNaN(Number(a.numericScore)))
      ? Number(a.numericScore)
      : (typeof a.score === 'number' && !isNaN(a.score) ? a.score : null);
    const pct = (a.percentage !== undefined && a.percentage !== null && !isNaN(Number(a.percentage)))
      ? Number(a.percentage)
      : ((numScore !== null && Number(a.totalMarks) > 0) ? Math.round((numScore / Number(a.totalMarks)) * 100) : null);
    const ts = a.gradedAt || a.submittedAt || a.dueTimestamp || a.createdAt || null;
    items.push({
      id: a.id,
      recordType: 'assignment',
      typeLabel: 'Assignment',
      title: a.title,
      subject: a.subject || 'General',
      subjectCanonical: dailyActivityService.canonicalSubjectKey(a.subject || ''),
      teacher: a.teacher || 'Class Teacher',
      dueDate: a.dueDate || null,
      submittedAt: a.submittedAt || null,
      markedAt: a.gradedAt || null,
      dateIso: ts,
      dateFormatted: ts ? timeService.formatLocalDateTime(ts, timeZone) : (a.dueDate || 'Scheduled'),
      statusCode: st.code,
      statusLabel: st.label,
      statusTone: st.tone,
      score: numScore,
      maxScore: a.totalMarks || null,
      scoreDisplay: numScore !== null
        ? (a.totalMarks ? `${numScore}/${a.totalMarks}` : String(numScore))
        : (typeof a.score === 'string' && a.score.trim() ? a.score : (st.code === 'submitted' ? 'Awaiting Marking' : 'Not Submitted')),
      percentage: pct,
      totalMarks: a.totalMarks || null,
      teacherFeedback: a.teacherFeedback || null,
      xpEarned: Number(a.xpEarned || 0),
      readOnly: true
    });
  }

  for (const q of quizzes) {
    const isMarked = Boolean(q.resultsReleased && q.completed);
    const statusCode = isMarked ? 'marked' : (q.completed ? 'submitted' : 'assigned');
    const statusLabel = isMarked ? 'Results Released' : (q.completed ? 'Completed (Results Withheld)' : 'Assigned Quiz');
    const statusTone = isMarked ? 'emerald' : (q.completed ? 'blue' : 'amber');
    const ts = q.completedAt || q.submittedAt || q.deadline || null;
    items.push({
      id: q.id,
      recordType: 'quiz',
      typeLabel: 'Quiz / Assessment',
      title: q.title,
      subject: q.subject || 'General',
      subjectCanonical: dailyActivityService.canonicalSubjectKey(q.subject || ''),
      teacher: q.teacher || 'Torch Grab Assessment Engine',
      dueDate: q.deadline || null,
      submittedAt: q.completedAt || null,
      markedAt: isMarked ? (q.releasedAt || q.completedAt || null) : null,
      dateIso: ts,
      dateFormatted: parseTimestampMs(ts) ? timeService.formatLocalDateTime(ts, timeZone) : (q.deadline || 'Recent'),
      statusCode,
      statusLabel,
      statusTone,
      scoreDisplay: q.score || (q.completed ? 'Completed' : 'Pending'),
      percentage: (q.percentage !== undefined && q.percentage !== null && !isNaN(Number(q.percentage))) ? Number(q.percentage) : null,
      totalMarks: q.totalMarks || null,
      teacherFeedback: q.teacherFeedback || null,
      xpEarned: Number(q.xpEarned || 0),
      readOnly: true
    });
  }

  // Add revision/practice sessions from studySessions that aren't already listed in quizzes
  const existingIds = new Set(items.map(i => String(i.id)));
  for (const s of (studentProfile.studySessions || [])) {
    if (!s || existingIds.has(String(s.id))) continue;
    const realPct = (s.percentage !== undefined && s.percentage !== null && !isNaN(Number(s.percentage))) ? Number(s.percentage) : null;
    const ts = s.completedAt || s.date || s.startedAt || null;
    items.push({
      id: s.id || ('ses-' + Math.random().toString(36).slice(2, 8)),
      recordType: 'revision',
      typeLabel: 'Revision Practice',
      title: s.topic || s.subject || 'Revision Session',
      subject: s.subject || 'General Revision',
      subjectCanonical: dailyActivityService.canonicalSubjectKey(s.subject || ''),
      teacher: 'Independent Study',
      dueDate: null,
      submittedAt: ts,
      markedAt: ts,
      dateIso: ts,
      dateFormatted: parseTimestampMs(ts) ? timeService.formatLocalDateTime(ts, timeZone) : 'Recent',
      statusCode: 'marked',
      statusLabel: 'Completed',
      statusTone: 'teal',
      scoreDisplay: s.score || (realPct !== null ? `${realPct}%` : 'Completed'),
      percentage: realPct,
      totalMarks: s.totalMarks || null,
      teacherFeedback: null,
      xpEarned: Number(s.xpEarned || 0),
      readOnly: true
    });
  }

  // Apply filters
  let filtered = items;
  if (filters.subject && filters.subject !== 'all') {
    const fCanon = dailyActivityService.canonicalSubjectKey(filters.subject);
    const fLower = String(filters.subject).trim().toLowerCase();
    filtered = filtered.filter(i => i.subjectCanonical === fCanon || String(i.subject || '').toLowerCase().includes(fLower));
  }
  if (filters.type && filters.type !== 'all') {
    const ft = String(filters.type).trim().toLowerCase();
    filtered = filtered.filter(i => i.recordType === ft);
  }
  if (filters.result && filters.result !== 'all') {
    const fr = String(filters.result).trim().toLowerCase();
    if (fr === 'high') {
      filtered = filtered.filter(i => i.percentage !== null && i.percentage >= 75);
    } else if (fr === 'needs_practice') {
      filtered = filtered.filter(i => i.percentage !== null && i.percentage < 55);
    } else {
      filtered = filtered.filter(i => i.statusCode === fr);
    }
  }
  if (filters.dateFrom) {
    const fromMs = parseTimestampMs(filters.dateFrom);
    if (fromMs) {
      filtered = filtered.filter(i => {
        const ms = parseTimestampMs(i.dateIso);
        return ms !== null && ms >= fromMs;
      });
    }
  }
  if (filters.dateTo) {
    const toMs = parseTimestampMs(filters.dateTo);
    if (toMs) {
      const endOfDayMs = toMs + 86400000 - 1;
      filtered = filtered.filter(i => {
        const ms = parseTimestampMs(i.dateIso);
        return ms !== null && ms <= endOfDayMs;
      });
    }
  }

  // Sort chronologically newest first
  filtered.sort((a, b) => (parseTimestampMs(b.dateIso) || 0) - (parseTimestampMs(a.dateIso) || 0));

  return {
    totalCount: items.length,
    filteredCount: filtered.length,
    items: filtered
  };
}

function buildAssignmentDetail({ tdb, schoolStudent, studentProfile, assignmentId, timeZone = timeService.DEFAULT_TIMEZONE }) {
  const aid = String(assignmentId || '').trim();
  if (!aid) return { found: false, error: 'Assignment ID is required.' };

  // Search teacher_db assignments and assessments scoped STRICTLY to this child's class or student ID!
  const studentIds = new Set([
    schoolStudent?.id,
    schoolStudent?.systemProfileId,
    studentProfile?.id
  ].filter(Boolean));
  const studentClassIds = new Set([
    schoolStudent?.classId,
    ...(schoolStudent?.classIds || [])
  ].filter(Boolean));

  const rawAssignment = tdb?.assignments?.[aid] || tdb?.assessments?.[aid] || null;
  if (rawAssignment) {
    const belongsToChildClass = rawAssignment.classId && studentClassIds.has(rawAssignment.classId);
    const submissionsMap = (tdb?.submissions && tdb.submissions[aid])
      || (tdb?.assessmentSubmissions && tdb.assessmentSubmissions[aid])
      || rawAssignment.submissions
      || {};
    const subEntry = Object.entries(submissionsMap).find(([sid, sub]) =>
      studentIds.has(sid) || (sub && (studentIds.has(sub.studentId) || studentIds.has(sub.studentProfileId)))
    );
    if (!belongsToChildClass && !subEntry) {
      return { found: false, unauthorized: true, error: 'Access denied. This assignment does not belong to your linked child.' };
    }
    const submission = subEntry ? subEntry[1] : null;
    const isQuiz = rawAssignment.itemType === 'assessment' || rawAssignment.type === 'quiz' || aid.startsWith('asm-');
    const resultsReleased = isQuiz ? Boolean(rawAssignment.resultsReleased || submission?.resultsReleased) : true;
    const cls = rawAssignment.classId && tdb.classes ? tdb.classes[rawAssignment.classId] : null;
    const teacher = rawAssignment.teacherId && tdb.teachers ? tdb.teachers[rawAssignment.teacherId] : null;

    const scoreVal = submission?.totalScore !== undefined && submission?.totalScore !== null
      ? submission.totalScore
      : (submission?.score !== undefined && submission?.score !== null
          ? submission.score
          : (submission?.marksAwarded !== undefined && submission?.marksAwarded !== null ? submission.marksAwarded : null));
    const totalMarks = rawAssignment.totalMarks || 100;
    const percentage = (scoreVal !== null && totalMarks > 0 && resultsReleased)
      ? Math.round((Number(scoreVal) / Number(totalMarks)) * 100)
      : null;

    return {
      found: true,
      readOnly: true,
      detail: {
        id: rawAssignment.id,
        recordType: isQuiz ? 'quiz' : 'assignment',
        title: rawAssignment.title,
        subject: rawAssignment.subject || cls?.subject || 'General',
        description: rawAssignment.description || rawAssignment.instructions || 'No additional instructions recorded.',
        className: cls?.name || 'Assigned Classroom',
        schoolName: cls?.schoolName || teacher?.schoolName || 'School',
        teacherName: teacher?.name || rawAssignment.teacherName || 'Class Teacher',
        dueDate: rawAssignment.dueDate || null,
        dueTimestamp: rawAssignment.dueTimestamp || null,
        totalMarks,
        status: submission?.status || rawAssignment.status || 'assigned',
        submitted: Boolean(submission),
        submittedAt: submission?.submittedAt || null,
        submittedAtFormatted: submission?.submittedAt ? timeService.formatLocalDateTime(submission.submittedAt, timeZone) : 'Not submitted yet',
        markedAt: submission?.gradedAt || null,
        markedAtFormatted: submission?.gradedAt ? timeService.formatLocalDateTime(submission.gradedAt, timeZone) : null,
        resultsReleased,
        score: resultsReleased ? scoreVal : null,
        scoreDisplay: !submission
          ? 'Not submitted yet'
          : (!resultsReleased ? 'Completed — Results Withheld by Teacher' : (scoreVal !== null ? `${scoreVal} / ${totalMarks}${percentage !== null ? ` (${percentage}%)` : ''}` : 'Submitted — Awaiting Marking')),
        percentage,
        teacherFeedback: resultsReleased ? (submission?.feedback || submission?.teacherFeedback || null) : null,
        xpEarned: Number(submission?.xpAwarded || submission?.xpEarned || 0)
      }
    };
  }

  // Fallback: check child's own studySessions (for independent revision/practice items)
  const session = (studentProfile?.studySessions || []).find(s => String(s.id) === aid);
  if (session) {
    const pct = (session.percentage !== undefined && session.percentage !== null && !isNaN(Number(session.percentage))) ? Number(session.percentage) : null;
    return {
      found: true,
      readOnly: true,
      detail: {
        id: session.id,
        recordType: 'revision',
        title: session.topic || session.subject || 'Revision Practice Session',
        subject: session.subject || 'General Revision',
        description: 'Recorded independent learning practice session on Torch Grab.',
        className: 'Independent Practice',
        schoolName: studentProfile.school || 'Torch Grab Independent Learning',
        teacherName: 'Torch Grab CBC Assessment Engine',
        dueDate: null,
        totalMarks: session.totalMarks || null,
        status: 'completed',
        submitted: true,
        submittedAt: session.completedAt || session.date || null,
        submittedAtFormatted: (session.completedAt || session.date) ? timeService.formatLocalDateTime(session.completedAt || session.date, timeZone) : 'Completed',
        markedAt: session.completedAt || session.date || null,
        markedAtFormatted: (session.completedAt || session.date) ? timeService.formatLocalDateTime(session.completedAt || session.date, timeZone) : null,
        resultsReleased: true,
        score: session.score || (pct !== null ? `${pct}%` : 'Completed'),
        scoreDisplay: session.score || (pct !== null ? `${pct}%` : 'Completed'),
        percentage: pct,
        teacherFeedback: null,
        xpEarned: Number(session.xpEarned || 0)
      }
    };
  }

  return { found: false, error: 'Assessment record not found for this learner.' };
}

// =============================================================================
// 4. WEEKLY & MONTHLY PROGRESS REPORTS + PRINTABLE HTML & NATIVE PDF EXPORT
// =============================================================================

function computeWindowMetrics({ studentProfileId, studentProfile, assignments = [], quizzes = [], startMs, endMs }) {
  // 1. Lessons completed in window (every row in SQLite student_lesson_progress is a completed lesson)
  const sqlLessons = assessmentDb.getStudentLessonProgress(studentProfileId) || [];
  const windowLessons = sqlLessons.filter(l => {
    const ms = Number(l.completed_at_ms) || parseTimestampMs(l.completed_at || l.completedAt || l.updated_at || l.updatedAt);
    return ms !== null && ms >= startMs && ms <= endMs;
  });

  // 2. Study sessions / quizzes in window
  const windowSessions = (studentProfile?.studySessions || []).filter(s => {
    const ms = parseTimestampMs(s.completedAt || s.date || s.startedAt);
    return ms !== null && ms >= startMs && ms <= endMs;
  });

  const windowQuizzes = quizzes.filter(q => {
    if (!q.completed) return false;
    const ms = parseTimestampMs(q.completedAt || q.submittedAt || q.deadline);
    return ms !== null && ms >= startMs && ms <= endMs;
  });

  // 3. Question attempts in window
  const windowAttempts = (studentProfile?.questionAttempts || []).filter(a => {
    const ms = parseTimestampMs(a.timestamp || a.attemptedAt);
    return ms !== null && ms >= startMs && ms <= endMs;
  });

  // 4. Assignments submitted / marked in window (use real submission/marking timestamps only; never future due dates!)
  const windowAssignmentsSubmitted = assignments.filter(a => {
    if (!a.completed) return false;
    const ms = parseTimestampMs(a.submittedAt || a.gradedAt);
    return ms !== null && ms >= startMs && ms <= endMs;
  });

  // 5. Verified interval-merged study time in window (NEVER fabricated)
  let studyMinutes = 0;
  try {
    studyMinutes = assessmentDb.getMergedStudyMinutes(studentProfileId, { sinceMs: startMs, untilMs: endMs }) || 0;
  } catch (_e) {
    studyMinutes = 0;
  }
  if (studyMinutes === 0 && windowSessions.length > 0) {
    studyMinutes = windowSessions.reduce((acc, s) => acc + Math.max(0, Number(s.durationMinutes || 0)), 0);
  }

  // 6. Real average score in window
  const scores = [];
  for (const s of windowSessions) {
    if (s.percentage !== undefined && s.percentage !== null && !isNaN(Number(s.percentage))) {
      scores.push(Number(s.percentage));
    }
  }
  for (const q of windowQuizzes) {
    if (q.resultsReleased && q.percentage !== undefined && q.percentage !== null && !isNaN(Number(q.percentage))) {
      scores.push(Number(q.percentage));
    }
  }
  if (scores.length === 0 && windowAttempts.length > 0) {
    const correct = windowAttempts.filter(a => a.isCorrect).length;
    scores.push(Math.round((correct / windowAttempts.length) * 100));
  }
  const averageScorePct = scores.length > 0
    ? Math.round(scores.reduce((acc, v) => acc + v, 0) / scores.length)
    : null;

  // 7. Subjects & topics covered in window
  const subjectsMap = new Map();
  const topicsSet = new Set();
  for (const l of windowLessons) {
    const sk = l.subject_key || l.subjectId;
    const lt = l.lesson_title || l.lessonTitle || l.lesson_id || l.lessonId;
    if (sk) subjectsMap.set(String(sk), (subjectsMap.get(String(sk)) || 0) + 1);
    if (lt) topicsSet.add(lt);
  }
  for (const s of windowSessions) {
    if (s.subject) subjectsMap.set(String(s.subject), (subjectsMap.get(String(s.subject)) || 0) + 1);
    if (s.topic) topicsSet.add(s.topic);
  }
  for (const a of windowAttempts) {
    if (a.subject) subjectsMap.set(String(a.subject), (subjectsMap.get(String(a.subject)) || 0) + 1);
    if (a.topic) topicsSet.add(a.topic);
  }
  for (const hw of windowAssignmentsSubmitted) {
    if (hw.subject) subjectsMap.set(String(hw.subject), (subjectsMap.get(String(hw.subject)) || 0) + 1);
    if (hw.title) topicsSet.add(hw.title);
  }

  // 8. XP earned in window (from SQLite xp_idempotency_ledger if available, else studySessions/assignments)
  let xpEarned = 0;
  try {
    const row = assessmentDb.getDb().prepare(`
      SELECT COALESCE(SUM(amount), 0) AS total_xp
      FROM xp_idempotency_ledger
      WHERE student_id = ? AND created_at_ms >= ? AND created_at_ms <= ?
    `).get(String(studentProfileId).toLowerCase(), startMs, endMs);
    xpEarned = Number(row?.total_xp || 0);
  } catch (_e) {
    xpEarned = 0;
  }
  if (xpEarned === 0) {
    xpEarned = windowSessions.reduce((acc, s) => acc + Number(s.xpEarned || 0), 0)
      + windowAssignmentsSubmitted.reduce((acc, a) => acc + Number(a.xpEarned || 0), 0);
  }

  const totalActivities = windowLessons.length + windowSessions.length + windowAssignmentsSubmitted.length + windowQuizzes.length;

  return {
    lessonsCompleted: windowLessons.length,
    quizzesCompleted: Math.max(windowQuizzes.length, windowSessions.length),
    questionsAnswered: windowAttempts.length,
    assignmentsSubmitted: windowAssignmentsSubmitted.length,
    studyMinutes: Math.round(studyMinutes),
    averageScorePct,
    xpEarned,
    subjectsStudied: Array.from(subjectsMap.keys()),
    topicsCovered: Array.from(topicsSet).slice(0, 12),
    totalActivities,
    hasActivity: totalActivities > 0 || windowAttempts.length > 0 || studyMinutes > 0 || xpEarned > 0
  };
}

function buildPeriodReport({
  parentUsername,
  linkedStudent,
  studentProfile,
  subjectPerformance = [],
  assignments = [],
  quizzes = [],
  periodType = 'weekly',
  offset = 0,
  timeZone = timeService.DEFAULT_TIMEZONE,
  persistSnapshot = true
}) {
  ensureParentProgressSchema();
  const safePeriod = periodType === 'monthly' ? 'monthly' : 'weekly';
  const safeOffset = Math.max(0, Math.min(12, parseInt(offset, 10) || 0));
  const durationDays = safePeriod === 'monthly' ? 30 : 7;
  const durationMs = durationDays * 86400000;

  const nowMs = Date.now();
  const endMs = nowMs - safeOffset * durationMs;
  const startMs = endMs - durationMs;
  const prevEndMs = startMs - 1;
  const prevStartMs = prevEndMs - durationMs;

  const current = computeWindowMetrics({
    studentProfileId: linkedStudent.profileId,
    studentProfile,
    assignments,
    quizzes,
    startMs,
    endMs
  });

  const previous = computeWindowMetrics({
    studentProfileId: linkedStudent.profileId,
    studentProfile,
    assignments,
    quizzes,
    startMs: prevStartMs,
    endMs: prevEndMs
  });

  // Honest comparison against prior period
  let comparisonStatus = 'insufficient_prior_data';
  let comparisonSummary = 'Not enough prior-period activity is recorded yet to calculate a trend comparison.';
  let deltas = null;
  if (previous.hasActivity && current.hasActivity) {
    comparisonStatus = 'available';
    deltas = {
      lessonsDelta: current.lessonsCompleted - previous.lessonsCompleted,
      quizzesDelta: current.quizzesCompleted - previous.quizzesCompleted,
      studyMinutesDelta: current.studyMinutes - previous.studyMinutes,
      scoreDeltaPct: (current.averageScorePct !== null && previous.averageScorePct !== null)
        ? (current.averageScorePct - previous.averageScorePct)
        : null,
      xpDelta: current.xpEarned - previous.xpEarned
    };
    const parts = [];
    if (deltas.lessonsDelta > 0) parts.push(`${deltas.lessonsDelta} more lesson(s) completed than the previous ${safePeriod === 'monthly' ? '30 days' : '7 days'}`);
    else if (deltas.lessonsDelta < 0) parts.push(`${Math.abs(deltas.lessonsDelta)} fewer lesson(s) completed than the previous ${safePeriod === 'monthly' ? '30 days' : '7 days'}`);
    if (deltas.scoreDeltaPct !== null) {
      parts.push(deltas.scoreDeltaPct >= 0
        ? `average score improved by ${deltas.scoreDeltaPct} percentage point(s)`
        : `average score shifted by ${deltas.scoreDeltaPct} percentage point(s)`);
    }
    comparisonSummary = parts.length > 0
      ? `Compared with the previous period: ${parts.join('; ')}.`
      : `Learning pace remained consistent with the previous ${safePeriod === 'monthly' ? '30-day' : '7-day'} period.`;
  } else if (!current.hasActivity) {
    comparisonStatus = 'no_current_activity';
    comparisonSummary = `No learning activity was recorded during this ${safePeriod === 'monthly' ? '30-day' : '7-day'} window.`;
  }

  // Positive achievements & constructive focus areas grounded in real metrics
  const positiveAchievements = [];
  if (current.lessonsCompleted > 0) {
    positiveAchievements.push(`Completed ${current.lessonsCompleted} structured curriculum lesson${current.lessonsCompleted === 1 ? '' : 's'}.`);
  }
  if (current.assignmentsSubmitted > 0) {
    positiveAchievements.push(`Submitted ${current.assignmentsSubmitted} coursework assignment${current.assignmentsSubmitted === 1 ? '' : 's'}.`);
  }
  if (current.averageScorePct !== null && current.averageScorePct >= 75) {
    positiveAchievements.push(`Maintained a strong ${current.averageScorePct}% average score across assessed activities.`);
  }
  if (current.xpEarned > 0) {
    positiveAchievements.push(`Earned ${current.xpEarned} XP through verified learning progress.`);
  }
  if ((linkedStudent.streakDays || 0) >= 2) {
    positiveAchievements.push(`Built an active ${linkedStudent.streakDays}-day learning streak.`);
  }

  const recommendedFocusAreas = [];
  for (const s of subjectPerformance) {
    if (s.assessmentPerformancePct !== null && s.assessmentPerformancePct < 60) {
      recommendedFocusAreas.push(`${s.subject}: More practice recommended (recent average ${s.assessmentPerformancePct}%).`);
    }
  }
  const overdueCount = assignments.filter(a => a.isOverdue).length;
  if (overdueCount > 0) {
    recommendedFocusAreas.push(`Complete ${overdueCount} overdue assignment${overdueCount === 1 ? '' : 's'} to stay on schedule.`);
  }
  if (!current.hasActivity) {
    recommendedFocusAreas.push('Encourage a short 15–20 minute study session this week to begin building momentum.');
  }

  const periodStartIso = new Date(startMs).toISOString();
  const periodEndIso = new Date(endMs).toISOString();
  const periodKey = `${safePeriod}-${periodStartIso.slice(0, 10)}_to_${periodEndIso.slice(0, 10)}`;

  const report = {
    reportId: `rep_${safePeriod}_${linkedStudent.username}_${periodEndIso.slice(0, 10)}`,
    periodType: safePeriod,
    periodLabel: safePeriod === 'monthly' ? 'Monthly Progress Report (30 Days)' : 'Weekly Progress Report (7 Days)',
    periodKey,
    offset: safeOffset,
    periodStart: periodStartIso,
    periodEnd: periodEndIso,
    periodRangeFormatted: `${timeService.formatLocalDateLong(periodStartIso, timeZone)} — ${timeService.formatLocalDateLong(periodEndIso, timeZone)}`,
    generatedAt: new Date().toISOString(),
    generatedAtFormatted: timeService.formatLocalDateTime(new Date().toISOString(), timeZone),
    student: {
      name: linkedStudent.displayName || linkedStudent.name,
      username: linkedStudent.username,
      grade: linkedStudent.grade,
      pathway: linkedStudent.pathway || null,
      school: linkedStudent.school,
      stream: linkedStudent.stream,
      level: linkedStudent.level,
      totalXp: linkedStudent.totalXp,
      streakDays: linkedStudent.streakDays
    },
    currentPeriod: current,
    previousPeriod: previous,
    comparisonStatus,
    comparisonSummary,
    deltas,
    positiveAchievements,
    recommendedFocusAreas,
    subjectBreakdown: subjectPerformance.map(s => ({
      subject: s.subject,
      completedLessonsCount: s.completedLessonsCount,
      totalLessons: s.totalLessons,
      learningCompletionPct: s.learningCompletionPct,
      assessmentPerformancePct: s.assessmentPerformancePct,
      status: s.status
    })),
    dataIntegrityNote: current.hasActivity
      ? 'All figures in this report are calculated directly from verified Torch Grab learning records.'
      : 'Not enough learning activity was recorded in this period to calculate averages or trends. No figures have been estimated.'
  };

  if (persistSnapshot && parentUsername && linkedStudent?.username) {
    try {
      assessmentDb.getDb().prepare(`
        INSERT INTO parent_progress_reports (
          report_id, parent_username, student_username, student_profile_id,
          period_type, period_key, period_start, period_end, summary_json, generated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(parent_username, student_username, period_type, period_key) DO UPDATE SET
          summary_json = excluded.summary_json,
          generated_at = excluded.generated_at
      `).run(
        report.reportId,
        String(parentUsername).toLowerCase(),
        String(linkedStudent.username).toLowerCase(),
        String(linkedStudent.profileId),
        safePeriod,
        periodKey,
        periodStartIso,
        periodEndIso,
        JSON.stringify({
          periodRangeFormatted: report.periodRangeFormatted,
          lessonsCompleted: current.lessonsCompleted,
          quizzesCompleted: current.quizzesCompleted,
          assignmentsSubmitted: current.assignmentsSubmitted,
          studyMinutes: current.studyMinutes,
          averageScorePct: current.averageScorePct,
          xpEarned: current.xpEarned,
          hasActivity: current.hasActivity
        }),
        report.generatedAt
      );
    } catch (_e) {}
  }

  return report;
}

function getSavedReportHistory(parentUsername, studentUsername, limit = 12) {
  ensureParentProgressSchema();
  const rows = assessmentDb.getDb().prepare(`
    SELECT report_id, period_type, period_key, period_start, period_end, summary_json, generated_at
    FROM parent_progress_reports
    WHERE parent_username = ? AND student_username = ?
    ORDER BY generated_at DESC
    LIMIT ?
  `).all(String(parentUsername).toLowerCase(), String(studentUsername).toLowerCase(), Math.min(30, limit));

  return rows.map(r => {
    let summary = {};
    try { summary = JSON.parse(r.summary_json || '{}'); } catch (_e) {}
    return {
      reportId: r.report_id,
      periodType: r.period_type,
      periodKey: r.period_key,
      periodStart: r.period_start,
      periodEnd: r.period_end,
      generatedAt: r.generated_at,
      summary
    };
  });
}

function renderPrintableReportHtml(report) {
  const stu = report.student || {};
  const cur = report.currentPeriod || {};
  const subRows = (report.subjectBreakdown || []).map(s => `
    <tr>
      <td>${escapeHtml(s.subject)}</td>
      <td>${s.completedLessonsCount} / ${s.totalLessons} (${s.learningCompletionPct}%)</td>
      <td>${s.assessmentPerformancePct !== null ? `${s.assessmentPerformancePct}%` : 'Not enough activity'}</td>
      <td>${escapeHtml(s.status)}</td>
    </tr>
  `).join('');

  const posList = (report.positiveAchievements || []).length > 0
    ? report.positiveAchievements.map(p => `<li>${escapeHtml(p)}</li>`).join('')
    : '<li>No completed milestones recorded in this period yet.</li>';

  const focusList = (report.recommendedFocusAreas || []).length > 0
    ? report.recommendedFocusAreas.map(f => `<li>${escapeHtml(f)}</li>`).join('')
    : '<li>Continue steady weekly practice across core subjects.</li>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Torch Grab Parent Progress Report — ${escapeHtml(stu.name)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 28px; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #10243A; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 800; color: #10243A; letter-spacing: -0.02em; }
    .brand span { color: #128F88; }
    .meta { font-size: 12px; color: #475569; text-align: right; line-height: 1.5; }
    h1 { font-size: 20px; margin: 0 0 4px 0; color: #10243A; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; color: #0f766e; margin: 22px 0 10px 0; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
    .student-banner { background: #f1f5f9; border-radius: 8px; padding: 14px 16px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; font-size: 13px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 14px; }
    .kpi { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; background: #fff; }
    .kpi-label { font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: 700; }
    .kpi-val { font-size: 20px; font-weight: 800; color: #10243A; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; margin-top: 8px; }
    th, td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; }
    th { background: #f8fafc; color: #334155; font-weight: 700; }
    ul { margin: 6px 0 0 18px; padding: 0; font-size: 13px; line-height: 1.6; }
    .note { margin-top: 20px; font-size: 11.5px; color: #475569; background: #f0fdfa; border: 1px solid #ccfbf1; padding: 10px 12px; border-radius: 8px; }
    .actions { text-align: right; margin-bottom: 14px; }
    .btn { background: #10243A; color: #fff; border: none; padding: 9px 16px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 13px; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; padding: 0; } .actions { display: none; } }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">Torch Grab<span>.</span> Parent Progress Report</div>
        <div style="font-size:13px;color:#475569;margin-top:4px;">${escapeHtml(report.periodLabel)}</div>
      </div>
      <div class="meta">
        <div><strong>Period:</strong> ${escapeHtml(report.periodRangeFormatted)}</div>
        <div><strong>Generated:</strong> ${escapeHtml(report.generatedAtFormatted)}</div>
        <div><strong>Confidential:</strong> Authorized Parent Copy Only</div>
      </div>
    </div>

    <div class="student-banner">
      <div><strong>Learner:</strong> ${escapeHtml(stu.name)}</div>
      <div><strong>Grade:</strong> ${escapeHtml(stu.grade)}${stu.pathway ? ` (${escapeHtml(stu.pathway)})` : ''}</div>
      <div><strong>School / Class:</strong> ${escapeHtml(stu.school)} — ${escapeHtml(stu.stream)}</div>
      <div><strong>Level:</strong> Level ${Number(stu.level || 0)}</div>
      <div><strong>Total XP:</strong> ${Number(stu.totalXp || 0)} XP</div>
      <div><strong>Active Streak:</strong> ${Number(stu.streakDays || 0)} day(s)</div>
    </div>

    <h2>Period Activity Summary</h2>
    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-label">Lessons Completed</div><div class="kpi-val">${cur.lessonsCompleted}</div></div>
      <div class="kpi"><div class="kpi-label">Quizzes / Practice</div><div class="kpi-val">${cur.quizzesCompleted}</div></div>
      <div class="kpi"><div class="kpi-label">Average Score</div><div class="kpi-val">${cur.averageScorePct !== null ? `${cur.averageScorePct}%` : 'N/A'}</div></div>
      <div class="kpi"><div class="kpi-label">Tracked Study Time</div><div class="kpi-val">${cur.studyMinutes} min</div></div>
    </div>
    <p style="font-size:13px;color:#334155;margin-top:12px;"><strong>Trend Comparison:</strong> ${escapeHtml(report.comparisonSummary)}</p>

    <h2>Positive Highlights</h2>
    <ul>${posList}</ul>

    <h2>Recommended Focus Areas</h2>
    <ul>${focusList}</ul>

    <h2>Subject-by-Subject Snapshot</h2>
    <table>
      <thead>
        <tr><th>Subject</th><th>Curriculum Lessons</th><th>Assessment Average</th><th>Current Status</th></tr>
      </thead>
      <tbody>${subRows || '<tr><td colspan="4">No subjects enrolled.</td></tr>'}</tbody>
    </table>

    <div class="note">
      <strong>Data Accuracy Notice:</strong> ${escapeHtml(report.dataIntegrityNote)} This report contains data strictly for <strong>${escapeHtml(stu.name)}</strong>.
    </div>
  </div>
</body>
</html>`;
}

/**
 * Generates a real, standards-compliant single-page binary PDF (%PDF-1.4)
 * using zero external dependencies, strictly scoped to the authorized child's report.
 */
function renderMinimalPdfBuffer(report) {
  const sanitizePdf = (text) => String(text || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .slice(0, 95);

  const stu = report.student || {};
  const cur = report.currentPeriod || {};
  const lines = [
    `TORCH GRAB - ${String(report.periodLabel || 'PROGRESS REPORT').toUpperCase()}`,
    `Period: ${report.periodRangeFormatted || ''}   |   Generated: ${report.generatedAtFormatted || ''}`,
    `Confidential: Authorized Parent Copy Only (Strictly scoped to ${stu.name || 'Learner'})`,
    '------------------------------------------------------------------------------------------',
    `Learner: ${stu.name || ''} (${stu.username || ''})   |   Grade: ${stu.grade || ''}`,
    `School / Class: ${stu.school || ''} - ${stu.stream || ''}`,
    `Level: Level ${Number(stu.level || 0)}   |   Total XP: ${Number(stu.totalXp || 0)} XP   |   Streak: ${Number(stu.streakDays || 0)} day(s)`,
    '',
    'PERIOD ACTIVITY SUMMARY:',
    `  * Lessons Completed: ${cur.lessonsCompleted}   |   Quizzes / Practice: ${cur.quizzesCompleted}`,
    `  * Assignments Submitted: ${cur.assignmentsSubmitted}   |   Tracked Study Time: ${cur.studyMinutes} min`,
    `  * Average Score: ${cur.averageScorePct !== null ? `${cur.averageScorePct}%` : 'Not enough activity'}   |   XP Earned: ${cur.xpEarned} XP`,
    `  * Comparison: ${report.comparisonSummary || ''}`,
    '',
    'POSITIVE HIGHLIGHTS:',
    ...((report.positiveAchievements || []).length > 0
      ? report.positiveAchievements.slice(0, 5).map(p => `  + ${p}`)
      : ['  + No completed milestones recorded in this period yet.']),
    '',
    'RECOMMENDED FOCUS AREAS:',
    ...((report.recommendedFocusAreas || []).length > 0
      ? report.recommendedFocusAreas.slice(0, 5).map(f => `  - ${f}`)
      : ['  - Continue steady weekly practice across core subjects.']),
    '',
    'SUBJECT SNAPSHOT:',
    ...(report.subjectBreakdown || []).slice(0, 10).map(s =>
      `  * ${s.subject}: ${s.completedLessonsCount}/${s.totalLessons} lessons (${s.learningCompletionPct}%), Avg: ${s.assessmentPerformancePct !== null ? `${s.assessmentPerformancePct}%` : 'N/A'} [${s.status}]`
    ),
    '',
    `Data Accuracy Notice: ${report.dataIntegrityNote || ''}`
  ];

  const streamOps = ['BT', '/F1 10 Tf', '42 760 Td', '14 TL'];
  lines.forEach((line, idx) => {
    const safe = sanitizePdf(line);
    if (idx === 0) {
      streamOps.push(`/F1 13 Tf (${safe}) Tj /F1 10 Tf`);
    } else {
      streamOps.push(`T* (${safe}) Tj`);
    }
  });
  streamOps.push('ET');
  const streamContent = streamOps.join('\n');

  const objects = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n');
  objects.push(`4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`);
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

// =============================================================================
// 5. ACHIEVEMENTS & MILESTONES (GENUINE READ-ONLY RECORDS ONLY)
// =============================================================================

function buildAchievementsTimeline({ studentProfile, linkedStudent, timeZone = timeService.DEFAULT_TIMEZONE }) {
  const catalog = Array.isArray(CurriculumData.ACHIEVEMENT_BADGES) ? CurriculumData.ACHIEVEMENT_BADGES : [];
  const catalogById = new Map(catalog.map(b => [String(b.id), b]));

  const unlockedRaw = Array.isArray(studentProfile?.unlockedAchievements) ? studentProfile.unlockedAchievements : [];
  const badges = unlockedRaw.map(entry => {
    const id = typeof entry === 'string' ? entry : (entry?.id || entry?.badgeId || 'badge');
    const meta = catalogById.get(String(id)) || {};
    const earnedAt = (typeof entry === 'object' && (entry.unlockedAt || entry.earnedAt || entry.date)) || null;
    return {
      id,
      title: (typeof entry === 'object' && entry.title) || meta.title || meta.name || String(id),
      description: (typeof entry === 'object' && entry.description) || meta.description || 'Verified Torch Grab learning achievement.',
      category: meta.category || 'learning',
      earnedAt,
      earnedAtFormatted: earnedAt ? timeService.formatLocalDateTime(earnedAt, timeZone) : 'Verified'
    };
  });

  // Genuine milestones computed strictly from recorded XP, level, lessons, and streaks
  const milestones = [];
  const totalXp = Number(linkedStudent?.totalXp || 0);
  const level = Number(linkedStudent?.level || 0);
  const completedLessons = Number(linkedStudent?.completedLessonsTotal || 0);
  const streakDays = Number(linkedStudent?.streakDays || 0);

  if (completedLessons >= 1) {
    milestones.push({
      id: 'ms-first-lesson',
      type: 'lesson',
      title: 'First Curriculum Lesson Completed',
      detail: `${completedLessons} curriculum lesson${completedLessons === 1 ? '' : 's'} completed so far.`,
      achieved: true
    });
  }
  if (totalXp >= 50) {
    milestones.push({
      id: 'ms-xp-active',
      type: 'xp',
      title: `Earned ${totalXp} Verified XP`,
      detail: `Current standing: Level ${level} (${linkedStudent?.rankName || 'Scholar'}).`,
      achieved: true
    });
  }
  if (streakDays >= 3) {
    milestones.push({
      id: 'ms-streak-3',
      type: 'streak',
      title: `${streakDays}-Day Learning Streak`,
      detail: 'Consistent daily study habit built through verified sessions.',
      achieved: true
    });
  }

  // Upcoming constructive targets (never displayed as earned!)
  const upcomingTargets = [];
  if (completedLessons === 0) {
    upcomingTargets.push({ title: 'First Lesson Milestone', detail: 'Complete 1 structured curriculum lesson to unlock the first learning milestone.' });
  }
  if (totalXp < 150) {
    upcomingTargets.push({ title: 'Reach Level 1 Scholar', detail: `${Math.max(0, 150 - totalXp)} XP remaining to reach 150 XP.` });
  }
  if (streakDays < 3) {
    upcomingTargets.push({ title: '3-Day Consistency Streak', detail: `Study on ${Math.max(1, 3 - streakDays)} more consecutive day(s) to build a 3-day streak.` });
  }

  return {
    readOnly: true,
    earnedBadgesCount: badges.length,
    badges,
    milestones,
    upcomingTargets,
    emptyStateMessage: (badges.length === 0 && milestones.length === 0)
      ? 'No badges or milestones have been earned yet. Achievements will appear automatically as your child completes lessons, quizzes, and assignments.'
      : null
  };
}

// =============================================================================
// 6. ACTIONABLE "SUPPORTING YOUR CHILD" GUIDANCE (CONSTRUCTIVE & DETERMINISTIC)
// =============================================================================

function buildSupportingYourChildGuidance({
  linkedStudent,
  subjectPerformance = [],
  assignments = [],
  recommendedRevision = [],
  weeklyReport = null,
  teacherConnection = null
}) {
  const tips = [];
  const childName = linkedStudent?.displayName || linkedStudent?.name || 'your child';
  const overdue = assignments.filter(a => a.isOverdue);
  const upcoming = assignments.filter(a => !a.completed && !a.isOverdue);
  const doingWellSubjects = subjectPerformance.filter(s => s.assessmentPerformancePct !== null && s.assessmentPerformancePct >= 75);
  const practiceSubjects = subjectPerformance.filter(s => s.assessmentPerformancePct !== null && s.assessmentPerformancePct < 60);

  // 1. Overdue coursework support
  if (overdue.length > 0) {
    const first = overdue[0];
    tips.push({
      id: 'guide-overdue',
      category: 'assessment_prep',
      priority: 'high',
      title: `Help ${childName} catch up on ${overdue.length} overdue assignment${overdue.length === 1 ? '' : 's'}`,
      guidance: `Set aside a calm 20-minute slot together to check "${first.title}" (${first.subject}) and break it into small steps. Encouraging steady completion without pressure builds confidence.`,
      rationale: `Based on ${overdue.length} overdue assignment${overdue.length === 1 ? '' : 's'} currently recorded in Torch Grab.`
    });
  } else if (upcoming.length > 0) {
    const nextDue = upcoming[0];
    tips.push({
      id: 'guide-upcoming',
      category: 'assessment_prep',
      priority: 'normal',
      title: `Plan ahead for "${nextDue.title}"`,
      guidance: `Check in with ${childName} a day or two before the deadline (${nextDue.dueDate || 'upcoming'}) so they have plenty of time to review the topic calmly.`,
      rationale: `Based on an active upcoming assignment in ${nextDue.subject}.`
    });
  }

  // 2. Constructive subject practice tip
  if (practiceSubjects.length > 0) {
    const targetSub = practiceSubjects[0];
    const matchedRec = recommendedRevision.find(r => r.subjectName === targetSub.subject);
    tips.push({
      id: 'guide-practice-' + targetSub.key,
      category: 'subject_focus',
      priority: 'high',
      title: `Encourage short practice sessions in ${targetSub.subject}`,
      guidance: matchedRec
        ? `Revising "${matchedRec.title}" together for 15 minutes and asking ${childName} to explain one concept aloud is an effective way to strengthen understanding.`
        : `Short, regular 15-minute practice sessions in ${targetSub.subject} help turn tricky topics into comfortable habits.`,
      rationale: `Recent ${targetSub.subject} assessments averaged ${targetSub.assessmentPerformancePct}%.`
    });
  }

  // 3. Celebrate real strengths
  if (doingWellSubjects.length > 0) {
    const best = doingWellSubjects[0];
    tips.push({
      id: 'guide-celebrate-' + best.key,
      category: 'encouragement',
      priority: 'positive',
      title: `Recognise strong effort in ${best.subject}`,
      guidance: `Praise the effort and consistency ${childName} has put into ${best.subject}. Asking them to teach you one thing they learnt reinforces retention and pride in their work.`,
      rationale: `${best.subject} currently shows a ${best.assessmentPerformancePct}% assessment average.`
    });
  }

  // 4. Consistency & study routine tip
  const weeklyActivities = weeklyReport?.currentPeriod?.totalActivities || 0;
  if (weeklyActivities === 0) {
    tips.push({
      id: 'guide-start-routine',
      category: 'routine',
      priority: 'normal',
      title: 'Establish a gentle weekly study rhythm',
      guidance: `Starting with two or three short 15-minute sessions per week helps ${childName} build a comfortable routine on Torch Grab without feeling overwhelmed.`,
      rationale: 'No completed learning sessions were recorded in the past 7 days.'
    });
  } else {
    tips.push({
      id: 'guide-keep-routine',
      category: 'routine',
      priority: 'positive',
      title: 'Support a consistent study routine',
      guidance: `A predictable quiet time after school helps sustain momentum. ${childName} completed ${weeklyActivities} learning activit${weeklyActivities === 1 ? 'y' : 'ies'} in the past 7 days.`,
      rationale: `Based on ${weeklyActivities} recorded learning activit${weeklyActivities === 1 ? 'y' : 'ies'} and ${weeklyReport?.currentPeriod?.studyMinutes || 0} tracked study minutes this week.`
    });
  }

  // 5. Teacher partnership tip (when enrolled in school classroom)
  if (teacherConnection && teacherConnection.connected && (teacherConnection.teachers || []).length > 0) {
    const primaryTeacher = teacherConnection.teachers[0];
    tips.push({
      id: 'guide-teacher-partner',
      category: 'teacher_partnership',
      priority: 'normal',
      title: `Stay connected with ${primaryTeacher.teacherName}`,
      guidance: `If ${childName} finds a specific ${primaryTeacher.subject} topic challenging at home, you can send a structured contact request to ${primaryTeacher.teacherName} directly from the Teachers & School tab.`,
      rationale: `${childName} is enrolled in ${primaryTeacher.className} at ${primaryTeacher.schoolName}.`
    });
  }

  return tips;
}

// =============================================================================
// 7. PARENT-TEACHER CONNECTION & STRUCTURED CONTACT REQUESTS
// =============================================================================

function getAuthorizedTeachersForChild(tdb, schoolStudent) {
  if (!tdb || !schoolStudent) {
    return { connected: false, schoolName: null, classrooms: [], teachers: [] };
  }

  const classIds = new Set([
    schoolStudent.classId,
    ...(Array.isArray(schoolStudent.classIds) ? schoolStudent.classIds : [])
  ].filter(Boolean));

  // Also check any class in tdb.classes whose studentIds includes this student
  for (const cls of Object.values(tdb.classes || {})) {
    const sids = Array.isArray(cls.studentIds) ? cls.studentIds : [];
    if (sids.includes(schoolStudent.id) || (schoolStudent.systemProfileId && sids.includes(schoolStudent.systemProfileId))) {
      classIds.add(cls.id);
    }
  }

  const classrooms = [];
  const teachersMap = new Map();
  let schoolName = null;

  for (const cid of classIds) {
    const cls = tdb.classes?.[cid];
    if (!cls) continue;
    if (!schoolName && cls.schoolName) schoolName = cls.schoolName;
    const teacher = cls.teacherId ? tdb.teachers?.[cls.teacherId] : null;
    classrooms.push({
      classId: cls.id,
      className: cls.name,
      grade: cls.grade,
      subject: cls.subject || 'General',
      schoolName: cls.schoolName || teacher?.schoolName || 'School',
      teacherId: cls.teacherId || null,
      teacherName: teacher?.name || cls.teacherName || 'Assigned Teacher'
    });
    if (cls.teacherId) {
      const key = `${cls.teacherId}::${cls.id}`;
      teachersMap.set(key, {
        teacherId: cls.teacherId,
        teacherUsername: teacher?.username || null,
        teacherName: teacher?.name || cls.teacherName || 'Assigned Teacher',
        title: teacher?.title || 'Classroom Teacher',
        department: teacher?.department || cls.subject || 'Academics',
        subject: cls.subject || teacher?.department || 'General',
        classId: cls.id,
        className: cls.name,
        schoolName: cls.schoolName || teacher?.schoolName || 'School'
        // STRICT PRIVACY: NEVER include teacher.email, teacher.phone, or private staff details!
      });
    }
  }

  return {
    connected: classrooms.length > 0,
    schoolName: schoolName || (classrooms[0]?.schoolName) || null,
    classrooms,
    teachers: Array.from(teachersMap.values())
  };
}

function createTeacherContactRequest({
  db,
  tdb,
  parentUser,
  activeChild,
  schoolStudent,
  teacherId,
  classId,
  subject,
  category = 'academic_support',
  message
}) {
  ensureParentProgressSchema();
  const authTeachers = getAuthorizedTeachersForChild(tdb, schoolStudent);
  const matchedTeacher = authTeachers.teachers.find(t =>
    String(t.teacherId) === String(teacherId) && (!classId || String(t.classId) === String(classId))
  );

  if (!matchedTeacher) {
    return {
      success: false,
      statusCode: 403,
      code: 'UNAUTHORIZED_TEACHER_CONTACT',
      error: 'Access denied. You may only contact teachers assigned to your linked child’s active classroom.'
    };
  }

  const cleanSubject = sanitizePlainText(subject, 140);
  const cleanMessage = sanitizePlainText(message, 1500);
  const allowedCategories = new Set(['academic_support', 'assignment_question', 'progress_discussion', 'wellbeing_support', 'general']);
  const safeCat = allowedCategories.has(String(category)) ? String(category) : 'academic_support';

  if (cleanSubject.length < 3) {
    return { success: false, statusCode: 400, error: 'Please enter a brief subject (at least 3 characters).' };
  }
  if (cleanMessage.length < 10) {
    return { success: false, statusCode: 400, error: 'Please enter a message of at least 10 characters.' };
  }

  // Resolve teacher's login username so we can deliver an in-app notification
  let teacherUsername = matchedTeacher.teacherUsername;
  if (!teacherUsername && db?.users) {
    const tu = Object.values(db.users).find(u => u.role === 'teacher' && u.teacherProfileId === matchedTeacher.teacherId);
    if (tu) teacherUsername = tu.username;
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const requestId = `tcr_${nowMs}_${crypto.randomBytes(4).toString('hex')}`;

  assessmentDb.getDb().prepare(`
    INSERT INTO parent_teacher_contact_requests (
      request_id, parent_username, parent_display_name, student_username, student_profile_id,
      student_display_name, teacher_id, teacher_username, teacher_name, class_id, class_name,
      school_name, subject, category, message, status, created_at, created_at_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)
  `).run(
    requestId,
    String(parentUser.username).toLowerCase(),
    sanitizePlainText(parentUser.displayName || parentUser.username, 120),
    String(activeChild.learnerUsername).toLowerCase(),
    String(activeChild.studentProfileId),
    sanitizePlainText(activeChild.displayName || activeChild.learnerUsername, 120),
    matchedTeacher.teacherId,
    teacherUsername ? String(teacherUsername).toLowerCase() : null,
    matchedTeacher.teacherName,
    matchedTeacher.classId,
    matchedTeacher.className,
    matchedTeacher.schoolName,
    cleanSubject,
    safeCat,
    cleanMessage,
    nowIso,
    nowMs
  );

  // Notify the authorized teacher inside Torch Grab's persistent notification system
  if (teacherUsername) {
    try {
      const teacherUserRec = db?.users?.[teacherUsername] || null;
      notificationService.createNotification({
        idempotencyKey: `tcr_new:${requestId}:${teacherUsername}`,
        recipientUsername: teacherUsername,
        recipientUserId: teacherUserRec?.id || null,
        recipientRole: 'teacher',
        recipientEmail: teacherUserRec?.email || null,
        category: 'classroom',
        title: `Parent Contact Request: ${activeChild.displayName}`,
        message: `${parentUser.displayName || parentUser.username} sent a structured contact request regarding ${activeChild.displayName} (${matchedTeacher.className}): "${cleanSubject}".`,
        actionUrl: '/teacher',
        relatedStudentId: activeChild.studentProfileId,
        relatedTeacherId: matchedTeacher.teacherId,
        relatedClassroomId: matchedTeacher.classId,
        relatedEventId: requestId,
        requestEmail: false
      });
    } catch (_e) {}
  }

  assessmentDb.recordAuditEvent({
    eventType: 'parent.teacher_contact_requested',
    actorUsername: parentUser.username,
    actorRole: 'parent',
    resourceType: 'teacher_contact_request',
    resourceId: requestId,
    details: { studentUsername: activeChild.learnerUsername, teacherId: matchedTeacher.teacherId, classId: matchedTeacher.classId, category: safeCat }
  });

  return {
    success: true,
    statusCode: 201,
    request: {
      requestId,
      parentUsername: parentUser.username,
      studentUsername: activeChild.learnerUsername,
      studentDisplayName: activeChild.displayName,
      teacherId: matchedTeacher.teacherId,
      teacherName: matchedTeacher.teacherName,
      classId: matchedTeacher.classId,
      className: matchedTeacher.className,
      schoolName: matchedTeacher.schoolName,
      subject: cleanSubject,
      category: safeCat,
      message: cleanMessage,
      status: 'open',
      teacherReply: null,
      repliedAt: null,
      createdAt: nowIso
    }
  };
}

function listParentContactRequests(parentUsername, studentUsername = null, limit = 30) {
  ensureParentProgressSchema();
  const db = assessmentDb.getDb();
  const normParent = String(parentUsername || '').toLowerCase();
  const rows = studentUsername
    ? db.prepare(`
        SELECT * FROM parent_teacher_contact_requests
        WHERE parent_username = ? AND student_username = ?
        ORDER BY created_at_ms DESC LIMIT ?
      `).all(normParent, String(studentUsername).toLowerCase(), Math.min(50, limit))
    : db.prepare(`
        SELECT * FROM parent_teacher_contact_requests
        WHERE parent_username = ?
        ORDER BY created_at_ms DESC LIMIT ?
      `).all(normParent, Math.min(50, limit));

  return rows.map(formatContactRequestRow);
}

function listTeacherContactRequests(teacherId, teacherUsername = null, limit = 50) {
  ensureParentProgressSchema();
  const db = assessmentDb.getDb();
  const rows = teacherUsername
    ? db.prepare(`
        SELECT * FROM parent_teacher_contact_requests
        WHERE teacher_id = ? OR teacher_username = ?
        ORDER BY created_at_ms DESC LIMIT ?
      `).all(String(teacherId || ''), String(teacherUsername).toLowerCase(), Math.min(100, limit))
    : db.prepare(`
        SELECT * FROM parent_teacher_contact_requests
        WHERE teacher_id = ?
        ORDER BY created_at_ms DESC LIMIT ?
      `).all(String(teacherId || ''), Math.min(100, limit));

  return rows.map(formatContactRequestRow);
}

function replyToTeacherContactRequest({ db, teacherUser, teacherId, requestId, replyMessage }) {
  ensureParentProgressSchema();
  const cleanReply = sanitizePlainText(replyMessage, 1500);
  if (cleanReply.length < 5) {
    return { success: false, statusCode: 400, error: 'Please enter a reply of at least 5 characters.' };
  }

  const sqlDb = assessmentDb.getDb();
  const row = sqlDb.prepare(`SELECT * FROM parent_teacher_contact_requests WHERE request_id = ?`).get(String(requestId || ''));
  if (!row) {
    return { success: false, statusCode: 404, error: 'Contact request not found.' };
  }

  const normTeacherUser = String(teacherUser?.username || '').toLowerCase();
  if (row.teacher_id !== teacherId && row.teacher_username !== normTeacherUser) {
    return { success: false, statusCode: 403, error: 'Access denied. You may only reply to requests directed to you.' };
  }

  const nowIso = new Date().toISOString();
  sqlDb.prepare(`
    UPDATE parent_teacher_contact_requests
    SET status = 'replied', teacher_reply = ?, replied_by = ?, replied_at = ?
    WHERE request_id = ?
  `).run(cleanReply, teacherUser?.displayName || row.teacher_name, nowIso, row.request_id);

  // Notify parent of teacher reply
  try {
    const parentUserRec = db?.users?.[row.parent_username] || null;
    notificationService.createNotification({
      idempotencyKey: `tcr_reply:${row.request_id}:${nowIso}`,
      recipientUsername: row.parent_username,
      recipientUserId: parentUserRec?.id || null,
      recipientRole: 'parent',
      recipientEmail: parentUserRec?.email || null,
      category: 'teacher_feedback',
      title: `Teacher Reply from ${row.teacher_name}`,
      message: `${row.teacher_name} replied to your contact request about ${row.student_display_name} ("${row.subject}").`,
      actionUrl: '/parent#teachers',
      relatedStudentId: row.student_profile_id,
      relatedTeacherId: row.teacher_id,
      relatedClassroomId: row.class_id,
      relatedEventId: row.request_id,
      requestEmail: false
    });
  } catch (_e) {}

  const updated = sqlDb.prepare(`SELECT * FROM parent_teacher_contact_requests WHERE request_id = ?`).get(row.request_id);
  return { success: true, statusCode: 200, request: formatContactRequestRow(updated) };
}

function formatContactRequestRow(r) {
  return {
    requestId: r.request_id,
    parentUsername: r.parent_username,
    parentDisplayName: r.parent_display_name,
    studentUsername: r.student_username,
    studentProfileId: r.student_profile_id,
    studentDisplayName: r.student_display_name,
    teacherId: r.teacher_id,
    teacherName: r.teacher_name,
    classId: r.class_id,
    className: r.class_name,
    schoolName: r.school_name,
    subject: r.subject,
    category: r.category,
    message: r.message,
    status: r.status,
    teacherReply: r.teacher_reply || null,
    repliedBy: r.replied_by || null,
    repliedAt: r.replied_at || null,
    createdAt: r.created_at
  };
}

function clearParentProgressRecordsForTesting(usernames = []) {
  ensureParentProgressSchema();
  const sqlDb = assessmentDb.getDb();
  for (const uname of usernames) {
    const norm = String(uname || '').toLowerCase();
    if (!norm) continue;
    try {
      sqlDb.prepare(`DELETE FROM parent_teacher_contact_requests WHERE parent_username = ? OR student_username = ?`).run(norm, norm);
      sqlDb.prepare(`DELETE FROM parent_progress_reports WHERE parent_username = ? OR student_username = ?`).run(norm, norm);
    } catch (_e) {}
  }
}

module.exports = {
  ensureParentProgressSchema,
  sanitizePlainText,
  getAuthorizedLinkedChildren,
  resolveAuthorizedChild,
  findSchoolStudentRecord,
  classifyTopicStatus,
  buildSubjectDetail,
  buildCrossSubjectRecommendedRevision,
  buildAssessmentHistory,
  buildAssignmentDetail,
  buildPeriodReport,
  getSavedReportHistory,
  renderPrintableReportHtml,
  renderMinimalPdfBuffer,
  buildAchievementsTimeline,
  buildSupportingYourChildGuidance,
  getAuthorizedTeachersForChild,
  createTeacherContactRequest,
  listParentContactRequests,
  listTeacherContactRequests,
  replyToTeacherContactRequest,
  clearParentProgressRecordsForTesting
};

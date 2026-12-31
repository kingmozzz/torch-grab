/**
 * academic_engine.js
 * 
 * MYRO EDUCATION PLATFORM — CENTRAL ACADEMIC CALCULATION ENGINE & AUDIT TRAIL
 * 
 * Provides one single, authoritative source of truth for:
 * 1. Homework completion calculations with clear status taxonomy.
 * 2. Assessment and examination score averages with differing maximum marks.
 * 3. Verified attendance tracking (zero invented percentages).
 * 4. Competency classifications supported by genuine assessment evidence.
 * 5. Full calculation transparency (formula, numerator, denominator, included/excluded records).
 * 6. Academic audit history (original submissions, mark modifications, timestamps, actors).
 */

const fs = require('fs');
const path = require('path');

// =============================================================================
// 1. HOMEWORK COMPLETION CALCULATION ENGINE
// =============================================================================

/**
 * Calculates genuine homework completion rate for a student across all their
 * enrolled classes or a specific class.
 * 
 * Formula: Completed eligible assignments ÷ Total eligible assignments × 100
 */
function calculateStudentHomeworkCompletion(db, studentId, classId = null) {
  if (!db) return getEmptyHomeworkCalculation('No database provided');

  // Resolve student record
  const student = findStudentRecord(db, studentId);
  if (!student) return getEmptyHomeworkCalculation('Student not found');

  const enrolledClasses = getStudentEnrolledClassIds(db, student);
  const targetClassIds = classId ? [classId] : Array.from(enrolledClasses);

  const now = new Date();
  const includedRecords = [];
  const excludedRecords = [];

  const allAssignments = Object.values(db.assignments || {});

  allAssignments.forEach(asg => {
    // Check if assignment belongs to one of the target classes
    if (!targetClassIds.includes(asg.classId)) {
      excludedRecords.push({
        id: asg.id,
        title: asg.title,
        reason: 'Assignment not in student target classes'
      });
      return;
    }

    // Check publication status
    if (asg.status !== 'published') {
      excludedRecords.push({
        id: asg.id,
        title: asg.title,
        status: asg.status,
        reason: `Assignment status is '${asg.status}' (not published)`
      });
      return;
    }

    // Check recipient allocation
    if (asg.recipientType === 'individual' || (Array.isArray(asg.recipientIds) && asg.recipientIds.length > 0)) {
      const isRecipient = asg.recipientIds.includes(student.id) || 
                          (student.systemProfileId && asg.recipientIds.includes(student.systemProfileId));
      if (!isRecipient) {
        excludedRecords.push({
          id: asg.id,
          title: asg.title,
          reason: 'Individual allocation: learner not in assigned recipient roster'
        });
        return;
      }
    }

    // Resolve submission
    const subs = (db.submissions && db.submissions[asg.id]) || {};
    const sub = subs[student.id] || 
                (student.systemProfileId && subs[student.systemProfileId]) ||
                findSubmissionByStudent(subs, student);

    const dueDate = asg.dueDate ? new Date(asg.dueDate) : null;
    const isOverdue = dueDate && dueDate < now;

    let status = 'not_started';
    let isCompleted = false;
    let earnedScore = null;

    if (sub) {
      if (sub.status === 'marked' || sub.status === 'returned') {
        status = sub.status;
        isCompleted = true;
        earnedScore = sub.totalScore;
      } else if (sub.status === 'awaiting_marking' || sub.status === 'submitted') {
        status = 'submitted';
        isCompleted = true; // submitted eligible work counts toward completion
        earnedScore = sub.autoScore !== undefined ? sub.autoScore : null;
      } else if (sub.status === 'resubmission_required') {
        status = 'resubmission_required';
        isCompleted = false;
      } else if (sub.status === 'excused') {
        status = 'excused';
      }
    } else if (isOverdue) {
      status = 'overdue';
    }

    if (status === 'excused') {
      excludedRecords.push({
        id: asg.id,
        title: asg.title,
        reason: 'Student excused from this assignment by teacher'
      });
      return;
    }

    includedRecords.push({
      id: asg.id,
      title: asg.title,
      subject: asg.subject || 'General',
      className: asg.className || asg.classId,
      dueDate: asg.dueFormatted || asg.dueDate,
      status,
      isCompleted,
      totalMarks: asg.totalMarks,
      earnedScore,
      submittedAt: sub ? sub.submittedAt : null,
      markedAt: sub ? sub.markedAt : null
    });
  });

  const totalEligible = includedRecords.length;
  const completedCount = includedRecords.filter(r => r.isCompleted).length;
  const percentage = totalEligible > 0 ? Math.round((completedCount / totalEligible) * 100) : null;

  return {
    studentId: student.id,
    studentName: `${student.firstName || ''} ${student.lastName || ''}`.trim() || student.displayName || 'Learner',
    classId,
    totalEligible,
    completedCount,
    percentage,
    formatted: totalEligible > 0 
      ? `${completedCount} of ${totalEligible} eligible assignments submitted (${percentage}%)`
      : 'No assignments assigned yet',
    shortFormatted: totalEligible > 0 ? `${percentage}% (${completedCount}/${totalEligible})` : 'No tasks',
    transparency: {
      metricName: 'Homework Completion Rate',
      formula: 'Completed eligible assignments ÷ Total eligible assignments × 100',
      numerator: completedCount,
      denominator: totalEligible,
      percentage,
      recordsIncluded: includedRecords,
      recordsExcluded: excludedRecords,
      reportingPeriod: 'Current Academic Term',
      lastCalculated: new Date().toISOString(),
      explainabilityText: totalEligible > 0 
        ? `Out of ${totalEligible} assigned tasks, the student completed ${completedCount} (${percentage}%). ${totalEligible - completedCount} remain incomplete or overdue.`
        : 'No published homework tasks have been assigned to this learner yet.'
    }
  };
}

function getEmptyHomeworkCalculation(reason = 'No records available yet') {
  return {
    totalEligible: 0,
    completedCount: 0,
    percentage: null,
    formatted: reason,
    shortFormatted: 'No work assigned',
    transparency: {
      metricName: 'Homework Completion Rate',
      formula: 'Completed eligible assignments / Total eligible assignments * 100',
      numerator: 0,
      denominator: 0,
      percentage: null,
      recordsIncluded: [],
      recordsExcluded: [],
      reportingPeriod: 'Current Academic Term',
      lastCalculated: new Date().toISOString(),
      explainabilityText: reason
    }
  };
}

// =============================================================================
// 2. ASSESSMENT AVERAGE CALCULATION ENGINE
// =============================================================================

/**
 * Calculates genuine assessment average from confirmed marked records.
 * Correctly weights differing maximum marks:
 * Sum of marks awarded ÷ Sum of maximum available marks × 100
 */
function calculateStudentAssessmentAverage(db, studentId, classId = null) {
  if (!db) return getEmptyAssessmentCalculation('No database provided');

  const student = findStudentRecord(db, studentId);
  if (!student) return getEmptyAssessmentCalculation('Student not found');

  const enrolledClasses = getStudentEnrolledClassIds(db, student);
  const targetClassIds = classId ? [classId] : Array.from(enrolledClasses);

  const includedRecords = [];
  const excludedRecords = [];
  let totalMarksAwarded = 0;
  let totalMaxMarks = 0;
  let provisionalAutoTotal = 0;
  let provisionalMaxTotal = 0;

  // 1. Gather confirmed marked homework submissions
  const allAssignments = Object.values(db.assignments || {});
  allAssignments.forEach(asg => {
    if (!targetClassIds.includes(asg.classId)) return;
    const subs = (db.submissions && db.submissions[asg.id]) || {};
    const sub = subs[student.id] || 
                (student.systemProfileId && subs[student.systemProfileId]) ||
                findSubmissionByStudent(subs, student);

    if (!sub) return;

    const max = Number(sub.maxScore || asg.totalMarks || 0);

    if (sub.status === 'marked' || sub.status === 'returned') {
      const score = Number(sub.totalScore !== undefined && sub.totalScore !== null ? sub.totalScore : (sub.manualScore || sub.autoScore || 0));
      if (max > 0) {
        totalMarksAwarded += score;
        totalMaxMarks += max;
        includedRecords.push({
          type: 'Assignment',
          id: asg.id,
          title: asg.title,
          subject: asg.subject || 'General',
          score,
          maxScore: max,
          percentage: Math.round((score / max) * 100),
          competencyBand: sub.competencyBand || getCompetencyBand(Math.round((score / max) * 100)),
          isConfirmed: true,
          date: sub.markedAt || sub.submittedAt
        });
      }
    } else if (sub.status === 'awaiting_marking' || sub.status === 'submitted') {
      // Excluded from confirmed average, tracked as provisional
      if (typeof sub.autoScore === 'number' && max > 0) {
        provisionalAutoTotal += sub.autoScore;
        provisionalMaxTotal += max;
      }
      excludedRecords.push({
        type: 'Assignment',
        id: asg.id,
        title: asg.title,
        status: sub.status,
        reason: 'Awaiting teacher manual review and confirmation (excluded from confirmed academic average)'
      });
    }
  });

  // 2. Gather confirmed formal assessments / examinations
  const allAssessments = Object.values(db.assessments || {});
  allAssessments.forEach(asm => {
    if (!targetClassIds.includes(asm.classId)) return;
    const candidateResults = asm.studentResults || asm.results || {};
    const res = candidateResults[student.id] || 
                (student.systemProfileId && candidateResults[student.systemProfileId]);

    const subs = (db.submissions && db.submissions[asm.id]) || {};
    const sub = subs[student.id] || (student.systemProfileId && subs[student.systemProfileId]) || findSubmissionByStudent(subs, student);

    const max = Number(res?.maxScore || sub?.maxScore || asm.maxMarks || asm.totalMarks || 0);

    if (res && res.status === 'marked' && res.score !== undefined && max > 0) {
      totalMarksAwarded += Number(res.score);
      totalMaxMarks += max;
      includedRecords.push({
        type: 'Summative Assessment',
        id: asm.id,
        title: asm.title,
        subject: asm.subject || 'General',
        score: Number(res.score),
        maxScore: max,
        percentage: Math.round((Number(res.score) / max) * 100),
        competencyBand: res.competencyBand || getCompetencyBand(Math.round((Number(res.score) / max) * 100)),
        isConfirmed: true,
        date: res.date || asm.dateAdministered
      });
    } else if (sub && (sub.status === 'marked' || sub.status === 'returned') && sub.totalScore !== null && sub.totalScore !== undefined && max > 0) {
      const score = Number(sub.totalScore);
      totalMarksAwarded += score;
      totalMaxMarks += max;
      includedRecords.push({
        type: 'Summative Assessment',
        id: asm.id,
        title: asm.title,
        subject: asm.subject || 'General',
        score,
        maxScore: max,
        percentage: Math.round((score / max) * 100),
        competencyBand: sub.competencyBand || getCompetencyBand(Math.round((score / max) * 100)),
        isConfirmed: true,
        date: sub.markedAt || sub.submittedAt || asm.dateAdministered
      });
    } else if ((res && res.status === 'awaiting_marking') || (sub && (sub.status === 'awaiting_marking' || sub.status === 'submitted'))) {
      if (sub && typeof sub.autoScore === 'number' && max > 0) {
        provisionalAutoTotal += sub.autoScore;
        provisionalMaxTotal += max;
      }
      excludedRecords.push({
        type: 'Summative Assessment',
        id: asm.id,
        title: asm.title,
        status: (res && res.status) || (sub && sub.status) || 'awaiting_marking',
        reason: 'Assessment results awaiting marking'
      });
    }
  });

  const hasConfirmed = includedRecords.length > 0 && totalMaxMarks > 0;
  const percentage = hasConfirmed ? Math.round((totalMarksAwarded / totalMaxMarks) * 100) : null;
  const provisionalPercentage = provisionalMaxTotal > 0 ? Math.round((provisionalAutoTotal / provisionalMaxTotal) * 100) : null;

  return {
    studentId: student.id,
    hasConfirmed,
    totalMarksAwarded,
    totalMaxMarks,
    percentage,
    formatted: hasConfirmed 
      ? `${percentage}% (${totalMarksAwarded}/${totalMaxMarks} confirmed marks)`
      : 'Not yet assessed',
    shortFormatted: hasConfirmed ? `${percentage}%` : 'Not yet assessed',
    confirmedAssessmentsCount: includedRecords.length,
    provisionalAutoScore: provisionalPercentage !== null ? `${provisionalPercentage}% (Provisional)` : null,
    transparency: {
      metricName: 'Confirmed Assessment Average',
      formula: 'Sum of marks awarded ÷ Sum of maximum available marks × 100',
      totalEarned: totalMarksAwarded,
      totalAvailable: totalMaxMarks,
      percentage,
      recordsIncluded: includedRecords,
      recordsExcluded: excludedRecords,
      reportingPeriod: 'Current Academic Term',
      lastCalculated: new Date().toISOString(),
      explainabilityText: hasConfirmed
        ? `Calculated from ${includedRecords.length} confirmed marked assessment(s) totaling ${totalMarksAwarded} marks awarded out of ${totalMaxMarks} available marks (${percentage}%).`
        : 'No confirmed marked assessment results have been recorded for this student yet.'
    }
  };
}

function getEmptyAssessmentCalculation(reason = 'Not yet assessed') {
  return {
    hasConfirmed: false,
    totalMarksAwarded: 0,
    totalMaxMarks: 0,
    percentage: null,
    formatted: reason,
    shortFormatted: 'Not yet assessed',
    confirmedAssessmentsCount: 0,
    provisionalAutoScore: null,
    transparency: {
      metricName: 'Confirmed Assessment Average',
      formula: 'Sum of marks awarded / Sum of maximum available marks * 100',
      totalEarned: 0,
      totalAvailable: 0,
      percentage: null,
      recordsIncluded: [],
      recordsExcluded: [],
      reportingPeriod: 'Current Academic Term',
      lastCalculated: new Date().toISOString(),
      explainabilityText: reason
    }
  };
}

// =============================================================================
// 3. ATTENDANCE ENGINE (ZERO INVENTED PERCENTAGES)
// =============================================================================

/**
 * Calculates attendance strictly from recorded attendance events in db.attendance.
 * Never invents 100% or placeholder attendance.
 */
function calculateStudentAttendance(db, studentId, classId = null) {
  if (!db || !db.attendance || Object.keys(db.attendance).length === 0) {
    return {
      hasRecords: false,
      percentage: null,
      formatted: 'No attendance data',
      shortFormatted: 'No attendance data',
      sessionsRecorded: 0,
      sessionsAttended: 0,
      transparency: {
        metricName: 'Recorded Attendance Rate',
        formula: 'Sessions Present / Total Recorded Sessions * 100',
        sessionsPresent: 0,
        sessionsRecorded: 0,
        recordsIncluded: [],
        reportingPeriod: 'Current Term',
        lastCalculated: new Date().toISOString(),
        explainabilityText: 'No roll calls or formal attendance events have been logged for this classroom.'
      }
    };
  }

  const events = [];
  let attended = 0;

  Object.values(db.attendance).forEach(session => {
    if (classId && session.classId !== classId) return;
    const roster = session.records || {};
    const status = roster[studentId];
    if (status !== undefined) {
      const isPresent = (status === 'present' || status === 'P');
      if (isPresent) attended++;
      events.push({
        date: session.date,
        sessionName: session.title || 'Roll Call',
        status: isPresent ? 'Present' : (status === 'excused' ? 'Excused' : 'Absent')
      });
    }
  });

  if (events.length === 0) {
    return {
      hasRecords: false,
      percentage: null,
      formatted: 'No attendance data',
      shortFormatted: 'No attendance data',
      sessionsRecorded: 0,
      sessionsAttended: 0,
      transparency: {
        metricName: 'Recorded Attendance Rate',
        formula: 'Sessions Present / Total Recorded Sessions * 100',
        sessionsPresent: 0,
        sessionsRecorded: 0,
        recordsIncluded: [],
        reportingPeriod: 'Current Term',
        lastCalculated: new Date().toISOString(),
        explainabilityText: 'No attendance records exist for this student.'
      }
    };
  }

  const pct = Math.round((attended / events.length) * 100);
  return {
    hasRecords: true,
    percentage: pct,
    formatted: `${pct}% (${attended}/${events.length} sessions attended)`,
    shortFormatted: `${pct}%`,
    sessionsRecorded: events.length,
    sessionsAttended: attended,
    transparency: {
      metricName: 'Recorded Attendance Rate',
      formula: 'Sessions Present / Total Recorded Sessions * 100',
      sessionsPresent: attended,
      sessionsRecorded: events.length,
      recordsIncluded: events,
      reportingPeriod: 'Current Term',
      lastCalculated: new Date().toISOString(),
      explainabilityText: `Recorded over ${events.length} formal lesson sessions.`
    }
  };
}

// =============================================================================
// 4. COMPETENCY CLASSIFICATION ENGINE
// =============================================================================

/**
 * Classifies CBC competency strictly based on confirmed assessment evidence.
 * Requires at least 1 confirmed marked assessment record.
 */
function calculateStudentCompetency(db, studentId, classId = null) {
  const avgCalc = calculateStudentAssessmentAverage(db, studentId, classId);

  if (!avgCalc.hasConfirmed || avgCalc.confirmedAssessmentsCount === 0) {
    return {
      hasEvidence: false,
      band: null,
      code: null,
      formatted: 'Insufficient assessment data',
      shortFormatted: 'Insufficient assessment data',
      criteria: 'KICD CBE 4-Level Scale: EE (80-100%), ME (65-79%), AE (50-64%), BE (<50%)',
      transparency: {
        metricName: 'CBC Competency Level',
        criteria: 'Requires confirmed assessment evidence across curriculum strands.',
        evidenceCount: 0,
        confirmedScore: null,
        classification: 'Insufficient assessment data',
        explainabilityText: 'This learner has not yet had any assignments or examinations marked to establish an authoritative competency baseline.'
      }
    };
  }

  const pct = avgCalc.percentage;
  let band = 'Meeting Expectations (ME)';
  let code = 'ME';
  let color = 'teal';

  if (pct >= 80) {
    band = 'Exceeding Expectations (EE)';
    code = 'EE';
    color = 'emerald';
  } else if (pct >= 65) {
    band = 'Meeting Expectations (ME)';
    code = 'ME';
    color = 'teal';
  } else if (pct >= 50) {
    band = 'Approaching Expectations (AE)';
    code = 'AE';
    color = 'amber';
  } else {
    band = 'Below Expectations (BE)';
    code = 'BE';
    color = 'rose';
  }

  return {
    hasEvidence: true,
    band,
    code,
    color,
    formatted: band,
    shortFormatted: code,
    percentage: pct,
    evidenceCount: avgCalc.confirmedAssessmentsCount,
    criteria: 'KICD CBE 4-Level Scale: EE (≥80%), ME (65-79%), AE (50-64%), BE (<50%)',
    transparency: {
      metricName: 'CBC Competency Level',
      criteria: 'KICD CBE 4-Level Scale: EE (≥80%), ME (65-79%), AE (50-64%), BE (<50%)',
      evidenceCount: avgCalc.confirmedAssessmentsCount,
      confirmedScore: `${pct}%`,
      classification: band,
      evidenceRecords: avgCalc.transparency.recordsIncluded,
      explainabilityText: `Determined from ${avgCalc.confirmedAssessmentsCount} marked assessment(s) yielding an overall confirmed average of ${pct}%.`
    }
  };
}

function getCompetencyBand(pct) {
  if (pct >= 80) return 'Exceeding Expectations (EE)';
  if (pct >= 65) return 'Meeting Expectations (ME)';
  if (pct >= 50) return 'Approaching Expectations (AE)';
  return 'Below Expectations (BE)';
}

/**
 * 4B. QUIZ AVERAGE ENGINE
 * Calculates average from actual released marked quiz attempts only.
 * Tracing source: percentage = (quiz marks awarded / total available quiz marks) * 100.
 * Displays "Not yet assessed" if no released marked quiz attempts exist.
 */
function calculateStudentQuizAverage(db, studentId, classId = null) {
  if (!db) return getEmptyAssessmentCalculation('No database provided');
  const student = findStudentRecord(db, studentId);
  if (!student) return getEmptyAssessmentCalculation('Student not found');

  const enrolledClasses = getStudentEnrolledClassIds(db, student);
  const targetClassIds = classId ? [classId] : Array.from(enrolledClasses);

  let totalMarksAwarded = 0;
  let totalMaxMarks = 0;
  const includedRecords = [];
  const excludedRecords = [];

  const allItems = [
    ...Object.values(db.assessments || {}),
    ...Object.values(db.assignments || {})
  ];

  const seenIds = new Set();
  allItems.forEach(item => {
    if (seenIds.has(item.id)) return;
    seenIds.add(item.id);

    const isQuiz = (item.type && item.type.toLowerCase().includes('quiz')) ||
                   (item.itemType === 'quiz') ||
                   (item.title && item.title.toLowerCase().includes('quiz'));
    if (!isQuiz) return;
    if (!targetClassIds.includes(item.classId)) return;

    const subs = (db.submissions && db.submissions[item.id]) || {};
    const sub = subs[student.id] || (student.systemProfileId && subs[student.systemProfileId]) || findSubmissionByStudent(subs, student);

    const isReleased = (item.resultsReleased !== false) && (item.settings ? item.settings.resultsReleased !== false : true);
    const max = Number(sub?.maxScore || item.maxMarks || item.totalMarks || 0);

    if (sub && isReleased && (sub.status === 'marked' || sub.status === 'returned') && sub.totalScore !== null && sub.totalScore !== undefined && max > 0) {
      const score = Number(sub.totalScore);
      totalMarksAwarded += score;
      totalMaxMarks += max;
      includedRecords.push({
        id: item.id,
        title: item.title,
        subject: item.subject || 'General',
        score,
        maxScore: max,
        percentage: Math.round((score / max) * 100),
        competencyBand: sub.competencyBand || getCompetencyBand(Math.round((score / max) * 100)),
        isConfirmed: true,
        date: sub.markedAt || sub.submittedAt
      });
    } else if (sub) {
      excludedRecords.push({
        id: item.id,
        title: item.title,
        status: sub.status,
        reason: !isReleased ? 'Quiz results pending teacher release' : 'Quiz awaiting teacher review'
      });
    }
  });

  const hasConfirmed = includedRecords.length > 0 && totalMaxMarks > 0;
  const percentage = hasConfirmed ? Math.round((totalMarksAwarded / totalMaxMarks) * 100) : null;

  return {
    studentId: student.id,
    hasConfirmed,
    totalMarksAwarded,
    totalMaxMarks,
    percentage,
    formatted: hasConfirmed
      ? `${percentage}% (${totalMarksAwarded}/${totalMaxMarks} confirmed marks)`
      : 'Not yet assessed',
    shortFormatted: hasConfirmed ? `${percentage}%` : 'Not yet assessed',
    confirmedQuizzesCount: includedRecords.length,
    transparency: {
      metricName: 'Released Quiz Average',
      formula: 'Sum of quiz marks awarded ÷ Sum of maximum available quiz marks × 100',
      totalEarned: totalMarksAwarded,
      totalAvailable: totalMaxMarks,
      percentage,
      recordsIncluded: includedRecords,
      recordsExcluded: excludedRecords,
      lastCalculated: new Date().toISOString(),
      explainabilityText: hasConfirmed
        ? `Calculated from ${includedRecords.length} released marked quiz(zes) totaling ${totalMarksAwarded} marks awarded out of ${totalMaxMarks} available marks (${percentage}%).`
        : 'No released marked quiz attempts recorded for this student yet.'
    }
  };
}

// =============================================================================
// 5. UNIFIED STUDENT ACADEMIC SUMMARY
// =============================================================================

/**
 * Returns a complete, authoritative academic summary for a student with all
 * underlying calculations and explainability transparency.
 */
function getStudentAcademicSummary(db, studentId, classId = null) {
  const student = findStudentRecord(db, studentId);
  if (!student) return null;

  const homework = calculateStudentHomeworkCompletion(db, studentId, classId);
  const assessments = calculateStudentAssessmentAverage(db, studentId, classId);
  const quizzes = calculateStudentQuizAverage(db, studentId, classId);
  const attendance = calculateStudentAttendance(db, studentId, classId);
  const competency = calculateStudentCompetency(db, studentId, classId);

  return {
    studentId: student.id,
    systemProfileId: student.systemProfileId || student.id,
    name: `${student.firstName || ''} ${student.lastName || ''}`.trim() || student.displayName || 'Learner',
    admissionNumber: student.admissionNumber || 'N/A',
    gender: student.gender || 'Not specified',
    grade: student.grade || 'Grade 8',
    stream: student.stream || 'Class Stream',
    classId: classId || student.classId,
    homework,
    assessments,
    quizzes,
    attendance,
    competency,
    transparency: {
      homework: homework.transparency,
      assessment: assessments.transparency,
      assessments: assessments.transparency,
      quizzes: quizzes.transparency,
      attendance: attendance.transparency,
      competency: competency.transparency
    },
    // Helper fields matching UI table requirements
    homeworkCompletionRate: homework.totalEligible > 0 ? homework.percentage : null,
    homeworkFormatted: homework.shortFormatted,
    averageScore: assessments.percentage !== null ? assessments.percentage : null,
    averageScoreFormatted: assessments.shortFormatted,
    quizAverage: quizzes.percentage !== null ? quizzes.percentage : null,
    quizAverageFormatted: quizzes.shortFormatted,
    attendanceRate: attendance.percentage,
    attendanceFormatted: attendance.shortFormatted,
    overallCompetency: competency.formatted,
    overallCompetencyCode: competency.code || 'None',
    supportStatus: competency.code === 'BE' ? 'Requires Academic Follow-up' : (competency.code === 'AE' ? 'Approaching - Monitor' : 'Good Standing')
  };
}

// =============================================================================
// 6. CLASS-LEVEL ACADEMIC AGGREGATE ENGINE
// =============================================================================

function calculateClassAcademicSummary(db, classId) {
  const cls = db.classes && db.classes[classId];
  if (!cls) return null;

  const studentIds = cls.studentIds || [];
  const studentSummaries = studentIds.map(sid => getStudentAcademicSummary(db, sid, classId)).filter(Boolean);

  let totalHwAssigned = 0;
  let totalHwCompleted = 0;
  let totalMarksEarned = 0;
  let totalMarksAvailable = 0;

  const competencyCounts = { EE: 0, ME: 0, AE: 0, BE: 0, none: 0 };

  studentSummaries.forEach(s => {
    totalHwAssigned += s.homework.totalEligible;
    totalHwCompleted += s.homework.completedCount;
    if (s.assessments.hasConfirmed) {
      totalMarksEarned += s.assessments.totalMarksAwarded;
      totalMarksAvailable += s.assessments.totalMaxMarks;
    }
    if (s.competency.code) {
      competencyCounts[s.competency.code]++;
    } else {
      competencyCounts.none++;
    }
  });

  const hwRate = totalHwAssigned > 0 ? Math.round((totalHwCompleted / totalHwAssigned) * 100) : null;
  const assessmentAvg = totalMarksAvailable > 0 ? Math.round((totalMarksEarned / totalMarksAvailable) * 100) : null;

  return {
    classId,
    className: cls.name,
    subject: cls.subject,
    grade: cls.grade,
    studentCount: studentIds.length,
    homeworkCompletionRate: hwRate,
    homeworkFormatted: hwRate !== null ? `${hwRate}% (${totalHwCompleted}/${totalHwAssigned} completed)` : 'No assignments recorded',
    assessmentAverage: assessmentAvg,
    averageAssessmentScore: assessmentAvg,
    assessmentFormatted: assessmentAvg !== null ? `${assessmentAvg}% (${totalMarksEarned}/${totalMarksAvailable} marks)` : 'Not assessed yet',
    competencyDistribution: competencyCounts,
    competencyBreakdown: competencyCounts,
    students: studentSummaries
  };
}

// =============================================================================
// 7. ACADEMIC AUDIT TRAIL ENGINE
// =============================================================================

/**
 * Appends an authoritative audit entry to the global database audit log
 * and optionally to an individual submission or assessment record.
 */
function recordAcademicAudit(db, auditEntry) {
  if (!db) return;
  db.academicAuditLog = db.academicAuditLog || [];

  const entry = {
    id: 'audit-' + Date.now() + '-' + Math.floor(100 + Math.random() * 900),
    timestamp: new Date().toISOString(),
    ...auditEntry
  };

  db.academicAuditLog.unshift(entry);
  return entry;
}

/**
 * Records a mark modification with full before-and-after history.
 * Preserves the original mark, the change, the author, and the reason.
 */
function recordMarkModification(db, {
  assignmentId,
  assignmentTitle,
  studentId,
  studentName,
  actorId,
  actorName,
  actorRole = 'teacher',
  previousManualScore,
  newManualScore,
  previousTotalScore,
  newTotalScore,
  previousScore,
  newScore,
  previousFeedback,
  newFeedback,
  previousBand,
  newBand,
  reason = 'Grade adjustment / rubric review'
}) {
  const prevTot = (previousTotalScore !== undefined) ? previousTotalScore : previousScore;
  const newTot = (newTotalScore !== undefined) ? newTotalScore : newScore;
  const prevMan = (previousManualScore !== undefined) ? previousManualScore : prevTot;
  const newMan = (newManualScore !== undefined) ? newManualScore : newTot;

  const auditData = {
    type: 'mark_modified',
    eventType: 'mark_modified',
    action: 'Mark Modified',
    actorId,
    actorName,
    actorRole,
    studentId,
    studentName,
    targetId: assignmentId,
    assignmentId: assignmentId,
    targetTitle: assignmentTitle,
    targetType: 'assignment_submission',
    details: {
      assignmentTitle,
      studentName,
      previousScore: prevTot,
      newScore: newTot,
      scoreDiff: (newTot !== null && prevTot !== null) ? (newTot - prevTot) : 0,
      previousManualScore: prevMan,
      newManualScore: newMan,
      manualScoreDiff: (newMan !== null && prevMan !== null) ? (newMan - prevMan) : 0,
      previousTotalScore: prevTot,
      newTotalScore: newTot,
      totalScoreDiff: (newTot !== null && prevTot !== null) ? (newTot - prevTot) : 0,
      previousFeedback: previousFeedback || '',
      newFeedback: newFeedback || '',
      previousBand,
      newBand,
      reason
    }
  };

  // Add to global academic audit log
  const auditRecord = recordAcademicAudit(db, auditData);

  // Also preserve inside the submission itself
  if (db.submissions && db.submissions[assignmentId]) {
    const sub = db.submissions[assignmentId][studentId];
    if (sub) {
      sub.auditHistory = sub.auditHistory || [];
      sub.auditHistory.unshift(auditRecord);
      sub.lastModifiedAt = auditRecord.timestamp;
      sub.lastModifiedBy = actorName;
    }
  }

  return auditRecord;
}

// =============================================================================
// 8. HELPER UTILITIES
// =============================================================================

function findStudentRecord(db, sid) {
  if (!db || !db.students) return null;
  if (db.students[sid]) return db.students[sid];

  // Match by systemProfileId or username
  return Object.values(db.students).find(s => 
    s && (s.systemProfileId === sid || s.id === sid || s.username === sid)
  ) || null;
}

function findSubmissionByStudent(subs, student) {
  if (!subs || !student) return null;
  for (const [subKey, subVal] of Object.entries(subs)) {
    if (subKey === student.id || subKey === student.systemProfileId) return subVal;
    if (subVal && (subVal.studentId === student.id || subVal.studentId === student.systemProfileId)) return subVal;
  }
  return null;
}

function getStudentEnrolledClassIds(db, student) {
  const ids = new Set();
  if (student.classId) ids.add(student.classId);
  if (Array.isArray(student.enrolledClasses)) {
    student.enrolledClasses.forEach(c => ids.add(c));
  }
  Object.values(db.classes || {}).forEach(cls => {
    if (Array.isArray(cls.studentIds) && 
       (cls.studentIds.includes(student.id) || (student.systemProfileId && cls.studentIds.includes(student.systemProfileId)))) {
      ids.add(cls.id);
    }
  });
  return ids;
}

module.exports = {
  calculateStudentHomeworkCompletion,
  calculateStudentAssessmentAverage,
  calculateStudentQuizAverage,
  calculateStudentAttendance,
  calculateStudentCompetency,
  getStudentAcademicSummary,
  calculateClassAcademicSummary,
  recordAcademicAudit,
  recordMarkModification,
  getCompetencyBand
};

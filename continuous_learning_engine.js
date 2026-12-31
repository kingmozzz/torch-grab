// =============================================================================
// MYRO EDUCATION PLATFORM — INTELLIGENT LEARNING PROGRESS, EVIDENCE-BASED
// RECOMMENDATION, ADAPTIVE DIFFICULTY & THREE-SYSTEMS UNIFIED ENGINE
//
// Core Guarantees:
//   1. 100% genuine recorded evidence — NEVER invents progress, mastery, or trends.
//   2. Constructive growth framing — NEVER labels learners as "weak" or "incapable".
//   3. Controlled adaptive difficulty (foundational -> core -> extension) strictly
//      earned from multi-attempt performance & recent consistency (never random).
//   4. One single authoritative intelligence truth shared across:
//        - System A (Student & Independent Learning portals + Revision engine)
//        - System B (Teacher & Headteacher analytics)
//        - System C (Parent / Guardian oversight dashboard)
// =============================================================================
'use strict';

const assessmentDb = require('./assessment_db.js');

/**
 * Resolve developmental experience band for Kenyan CBC Grades 1–12:
 *   - grades_1_3:   Lower Primary  (Discover, Explore & Play)
 *   - grades_4_6:   Upper Primary  (Challenge, Understand & Achieve)
 *   - grades_7_9:   Junior School  (Understand, Develop & Apply)
 *   - grades_10_12: Senior School  (Master, Analyse & Prepare)
 */
function resolveAgeExperienceBand(grade) {
  const m = String(grade || '').match(/\b(12|11|10|[1-9])\b/);
  const num = m ? Number(m[1]) : 8;
  if (num <= 3) {
    return {
      id: 'grades_1_3',
      gradeNum: num,
      stageLabel: 'Lower Primary (Grades 1–3)',
      motto: 'Discover, Explore & Play',
      milestoneExam: null,
      tone: 'playful_guided'
    };
  }
  if (num <= 6) {
    return {
      id: 'grades_4_6',
      gradeNum: num,
      stageLabel: 'Upper Primary (Grades 4–6)',
      motto: 'Challenge, Understand & Achieve',
      milestoneExam: num === 6 ? 'KPSEA (Grade 6)' : null,
      tone: 'structured_explorer'
    };
  }
  if (num <= 9) {
    return {
      id: 'grades_7_9',
      gradeNum: num,
      stageLabel: 'Junior School (Grades 7–9)',
      motto: 'Understand, Develop & Apply',
      milestoneExam: 'KJSEA (Grade 9)',
      tone: 'junior_academic'
    };
  }
  return {
    id: 'grades_10_12',
    gradeNum: num,
    stageLabel: 'Senior School (Grades 10–12)',
    motto: 'Master, Analyse & Prepare',
    milestoneExam: 'Senior School CBE Pathway Assessment',
    tone: 'senior_mastery'
  };
}

/**
 * Pull combined real evidence for a student from SQLite WAL student_question_history
 * + real teacher-marked submissions in chronological order.
 */
function collectRealStudentEvidence(studentId, { teacherSubmissions = [] } = {}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const events = [];

  try {
    const db = assessmentDb.getDb();
    const rows = db.prepare(`
      SELECT subject, strand, is_correct, completed_at
      FROM student_question_history
      WHERE student_id = ?
      ORDER BY completed_at ASC
      LIMIT 1500
    `).all(sId);
    for (const r of rows) {
      events.push({
        subject: String(r.subject || 'General').trim(),
        topic: String(r.strand || r.subject || 'Core Strand').trim(),
        isCorrect: Number(r.is_correct) === 1,
        timestamp: r.completed_at || null,
        source: 'practice_and_assessment'
      });
    }
  } catch (_) {}

  for (const sub of (Array.isArray(teacherSubmissions) ? teacherSubmissions : [])) {
    if (!sub) continue;
    const subSubject = String(sub.subject || 'General').trim();
    const subTopic = String(sub.strand || sub.curriculumStrand || sub.title || subSubject).trim();
    if (Array.isArray(sub.questionResults) && sub.questionResults.length > 0) {
      for (const qr of sub.questionResults) {
        const earned = Number(qr.awardedMarks ?? qr.marksAwarded ?? (qr.isCorrect ? 1 : 0));
        const max = Number(qr.maxMarks ?? 1);
        const passed = max > 0 ? (earned / max >= 0.6) : Boolean(qr.isCorrect);
        events.push({
          subject: subSubject,
          topic: String(qr.strand || qr.topic || subTopic).trim(),
          isCorrect: passed,
          timestamp: sub.gradedAt || sub.submittedAt || null,
          source: 'teacher_marked_assessment'
        });
      }
    } else if (sub.status === 'graded' && typeof sub.percentage === 'number') {
      events.push({
        subject: subSubject,
        topic: subTopic,
        isCorrect: sub.percentage >= 60,
        timestamp: sub.gradedAt || sub.submittedAt || null,
        source: 'teacher_marked_assessment'
      });
    }
  }

  events.sort((a, b) => String(a.timestamp || '').localeCompare(String(b.timestamp || '')));
  return events;
}

/**
 * Analyze a student's real performance evidence from SQLite question history +
 * marked teacher submissions to distinguish:
 *   - consistent_weakness (Focus Practice: >= 2 incorrect attempts <70% OR >= 3 attempts <60%)
 *   - isolated_slip (exactly 1 incorrect attempt — never falsely labelled a persistent gap)
 *   - developing (60% - 79% across >= 2 attempts)
 *   - mastered (>= 3 attempts and >= 80% accuracy)
 *   - insufficient_data (< 2 attempts)
 */
function analyzeLearningWeaknesses(studentId, { teacherSubmissions = [] } = {}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const events = collectRealStudentEvidence(sId, { teacherSubmissions });
  const topicBuckets = new Map();

  for (const ev of events) {
    const key = `${ev.subject.toLowerCase()}::${ev.topic.toLowerCase()}`;
    if (!topicBuckets.has(key)) {
      topicBuckets.set(key, {
        subject: ev.subject,
        topic: ev.topic,
        attempts: 0,
        correct: 0,
        incorrect: 0,
        recentResults: [],
        lastAttemptAt: null,
        sources: new Set()
      });
    }
    const b = topicBuckets.get(key);
    b.attempts += 1;
    if (ev.isCorrect) b.correct += 1;
    else b.incorrect += 1;
    b.recentResults.push(Boolean(ev.isCorrect));
    if (b.recentResults.length > 10) b.recentResults.shift();
    if (ev.timestamp && (!b.lastAttemptAt || String(ev.timestamp) > String(b.lastAttemptAt))) {
      b.lastAttemptAt = ev.timestamp;
    }
    if (ev.source) b.sources.add(ev.source);
  }

  const consistentWeaknesses = [];
  const isolatedSlips = [];
  const developingTopics = [];
  const masteredTopics = [];

  for (const b of topicBuckets.values()) {
    const accuracyPct = b.attempts > 0 ? Math.round((b.correct / b.attempts) * 100) : null;
    const lastThree = b.recentResults.slice(-3);
    const improvingTrend = lastThree.length >= 2 && lastThree[lastThree.length - 1] === true && lastThree[0] === false;
    const item = {
      subject: b.subject,
      topic: b.topic,
      attempts: b.attempts,
      correct: b.correct,
      incorrect: b.incorrect,
      accuracyPct,
      improvingTrend,
      lastAttemptAt: b.lastAttemptAt,
      evidenceSources: Array.from(b.sources)
    };

    if (b.incorrect >= 2 && (accuracyPct === null || accuracyPct < 70)) {
      consistentWeaknesses.push({
        ...item,
        classification: 'consistent_weakness',
        supportiveLabel: 'Focus Practice Recommended',
        recommendedAction: `Revisit worked examples and guided practice on ${b.subject} — ${b.topic} (${b.incorrect} missed across ${b.attempts} attempts).`,
        isRevision: true
      });
    } else if (b.attempts >= 3 && accuracyPct !== null && accuracyPct < 60) {
      consistentWeaknesses.push({
        ...item,
        classification: 'consistent_weakness',
        supportiveLabel: 'Focus Practice Recommended',
        recommendedAction: `Build confidence with step-by-step explanations for ${b.subject} — ${b.topic} (${accuracyPct}% accuracy across ${b.attempts} attempts).`,
        isRevision: true
      });
    } else if (b.incorrect === 1 && b.attempts <= 2) {
      isolatedSlips.push({
        ...item,
        classification: 'isolated_slip',
        supportiveLabel: 'Single Slip — Keep Practising',
        note: 'Single mistake observed — monitored without triggering premature remediation.'
      });
    } else if (b.attempts >= 3 && accuracyPct !== null && accuracyPct >= 80) {
      masteredTopics.push({
        ...item,
        classification: 'mastered',
        supportiveLabel: 'Strong Mastery — Ready for Challenge'
      });
    } else if (b.attempts >= 2) {
      developingTopics.push({
        ...item,
        classification: 'developing',
        supportiveLabel: 'Developing Understanding'
      });
    }
  }

  consistentWeaknesses.sort((a, b) => (a.accuracyPct ?? 100) - (b.accuracyPct ?? 100) || b.incorrect - a.incorrect);
  masteredTopics.sort((a, b) => (b.accuracyPct ?? 0) - (a.accuracyPct ?? 0));

  return {
    studentId: sId,
    hasEvidence: topicBuckets.size > 0,
    totalTopicsEvaluated: topicBuckets.size,
    totalAttemptsEvaluated: events.length,
    consistentWeaknesses,
    focusPracticeTopics: consistentWeaknesses,
    isolatedSlips,
    developingTopics,
    masteredTopics,
    classificationRules: {
      consistentWeakness: '>= 2 incorrect attempts (<70% accuracy) OR >= 3 attempts with <60% accuracy',
      isolatedSlip: 'Single mistake (<=2 attempts) — monitored without triggering false remediation',
      mastered: '>= 3 verified attempts with >= 80% accuracy (opening a lesson alone never grants mastery)'
    }
  };
}

/**
 * Controlled Adaptive Difficulty Engine (Section 4.3).
 * Deterministically assigns 'foundational' | 'core' | 'extension' strictly from
 * recorded multi-attempt evidence — never random, never jumps on 1 lucky answer.
 */
function computeAdaptiveDifficulty(studentId, { subject = 'all', topic = null, teacherSubmissions = [] } = {}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const events = collectRealStudentEvidence(sId, { teacherSubmissions });
  const normSubj = String(subject || 'all').trim().toLowerCase();
  const normTopic = topic ? String(topic).trim().toLowerCase() : null;

  const filtered = events.filter(ev => {
    const subjMatch = normSubj === 'all' || !normSubj || ev.subject.toLowerCase().includes(normSubj) || normSubj.includes(ev.subject.toLowerCase());
    const topicMatch = !normTopic || ev.topic.toLowerCase().includes(normTopic) || normTopic.includes(ev.topic.toLowerCase());
    return subjMatch && topicMatch;
  });

  const attempts = filtered.length;
  if (attempts < 2) {
    return {
      tier: 'core',
      label: 'Core Grade Level',
      evidenceAttempts: attempts,
      accuracyPct: attempts === 1 ? (filtered[0].isCorrect ? 100 : 0) : null,
      recentStreak: attempts === 1 && filtered[0].isCorrect ? 1 : 0,
      controlledProgression: true,
      reason: attempts === 0
        ? 'Starting at core grade-level difficulty until enough practice responses are recorded.'
        : 'Keeping core grade-level difficulty while collecting a reliable performance baseline.'
    };
  }

  const recentWindow = filtered.slice(-8);
  const recentCorrect = recentWindow.filter(e => e.isCorrect).length;
  const recentAccuracyPct = Math.round((recentCorrect / recentWindow.length) * 100);

  let recentStreak = 0;
  for (let i = filtered.length - 1; i >= 0; i--) {
    if (filtered[i].isCorrect) recentStreak += 1;
    else break;
  }

  const recentIncorrect = recentWindow.length - recentCorrect;

  // Controlled step-up to Extension: >= 4 attempts, >= 82% recent accuracy, and >= 2 consecutive recent correct
  if (attempts >= 4 && recentAccuracyPct >= 82 && recentStreak >= 2) {
    return {
      tier: 'extension',
      label: 'Challenge & Extension',
      evidenceAttempts: attempts,
      accuracyPct: recentAccuracyPct,
      recentStreak,
      controlledProgression: true,
      reason: `Consistently strong understanding (${recentAccuracyPct}% across recent ${recentWindow.length} attempts, ${recentStreak} in a row) — introducing deeper challenge questions.`
    };
  }

  // Supportive step-down to Foundational: >= 2 recent misses AND recent accuracy < 55%
  if (recentIncorrect >= 2 && recentAccuracyPct < 55) {
    return {
      tier: 'foundational',
      label: 'Guided Foundations',
      evidenceAttempts: attempts,
      accuracyPct: recentAccuracyPct,
      recentStreak,
      controlledProgression: true,
      reason: `Focusing on foundational concept clarity first (${recentAccuracyPct}% across recent ${recentWindow.length} attempts) before stepping back up to core difficulty.`
    };
  }

  return {
    tier: 'core',
    label: 'Core Grade Level',
    evidenceAttempts: attempts,
    accuracyPct: recentAccuracyPct,
    recentStreak,
    controlledProgression: true,
    reason: `Steady progress at core grade-level standard (${recentAccuracyPct}% across recent ${recentWindow.length} attempts).`
  };
}

/**
 * Detect enrolled subjects that have not been revised recently (Section 4.2).
 */
function detectStaleSubjects(studentId, { enrolledSubjects = [], staleAfterDays = 7, teacherSubmissions = [] } = {}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const events = collectRealStudentEvidence(sId, { teacherSubmissions });
  const lastActivityBySubj = new Map();

  for (const ev of events) {
    const key = ev.subject.toLowerCase();
    if (ev.timestamp && (!lastActivityBySubj.has(key) || String(ev.timestamp) > String(lastActivityBySubj.get(key)))) {
      lastActivityBySubj.set(key, ev.timestamp);
    }
  }

  try {
    const lessonRows = assessmentDb.getStudentLessonProgress ? assessmentDb.getStudentLessonProgress(sId) : [];
    for (const row of (lessonRows || [])) {
      const key = String(row.subject_key || '').trim().toLowerCase();
      const ts = row.completed_at || null;
      if (key && ts && (!lastActivityBySubj.has(key) || String(ts) > String(lastActivityBySubj.get(key)))) {
        lastActivityBySubj.set(key, ts);
      }
    }
  } catch (_) {}

  const nowMs = Date.now();
  const staleThresholdMs = Math.max(1, Number(staleAfterDays) || 7) * 86400000;
  const stale = [];

  for (const rawSubj of (Array.isArray(enrolledSubjects) ? enrolledSubjects : [])) {
    const name = typeof rawSubj === 'string' ? rawSubj : (rawSubj?.name || rawSubj?.title || rawSubj?.id || '');
    if (!name) continue;
    const norm = name.toLowerCase();
    let lastTs = null;
    for (const [k, ts] of lastActivityBySubj.entries()) {
      if (k === norm || k.includes(norm) || norm.includes(k)) {
        if (!lastTs || String(ts) > String(lastTs)) lastTs = ts;
      }
    }
    if (lastTs) {
      const elapsedMs = nowMs - new Date(lastTs).getTime();
      if (!Number.isNaN(elapsedMs) && elapsedMs >= staleThresholdMs) {
        const daysAgo = Math.floor(elapsedMs / 86400000);
        stale.push({
          subject: name,
          daysSinceLastPractice: daysAgo,
          lastActivityAt: lastTs,
          reason: `You last practised ${name} ${daysAgo} day${daysAgo === 1 ? '' : 's'} ago — a short spaced-revision set will keep key concepts fresh.`
        });
      }
    }
  }

  stale.sort((a, b) => b.daysSinceLastPractice - a.daysSinceLastPractice);
  return stale;
}

/**
 * Compute genuine improvement-over-time trend strictly from chronological attempts.
 * Never invents trend percentages when fewer than 4 attempts exist.
 */
function computeImprovementTrends(studentId, { teacherSubmissions = [] } = {}) {
  const events = collectRealStudentEvidence(studentId, { teacherSubmissions });
  const total = events.length;
  if (total < 4) {
    return {
      hasTrend: false,
      direction: 'insufficient_data',
      label: 'Building Baseline',
      totalAttempts: total,
      earlierAccuracyPct: null,
      recentAccuracyPct: null,
      deltaPct: null,
      summary: total === 0
        ? 'Complete practice questions or assessments to see your genuine improvement trend over time.'
        : `Recorded ${total} verified attempt${total === 1 ? '' : 's'} so far — improvement trend unlocks after 4 attempts.`
    };
  }

  const splitIdx = Math.floor(total / 2);
  const earlier = events.slice(0, splitIdx);
  const recent = events.slice(splitIdx);
  const earlierPct = Math.round((earlier.filter(e => e.isCorrect).length / earlier.length) * 100);
  const recentPct = Math.round((recent.filter(e => e.isCorrect).length / recent.length) * 100);
  const delta = recentPct - earlierPct;

  let direction = 'steady';
  let label = 'Steady Performance';
  let summary = `Maintaining consistent accuracy (${recentPct}% recently vs ${earlierPct}% earlier across ${total} attempts).`;

  if (delta >= 5) {
    direction = 'improving';
    label = `Improving (+${delta}%)`;
    summary = `Measurable improvement: recent accuracy rose to ${recentPct}% compared with ${earlierPct}% in earlier practice (${total} verified attempts).`;
  } else if (delta <= -5) {
    direction = 'needs_review';
    label = `Review Recommended (${delta}%)`;
    summary = `Recent accuracy dipped to ${recentPct}% compared with ${earlierPct}% earlier — revisiting recent topics will restore momentum.`;
  }

  return {
    hasTrend: true,
    direction,
    label,
    totalAttempts: total,
    earlierAccuracyPct: earlierPct,
    recentAccuracyPct: recentPct,
    deltaPct: delta,
    summary
  };
}

/**
 * Build continuous year-round next learning steps so a student never runs out of
 * meaningful curriculum work and completed assessments never reappear as new work.
 */
function buildContinuousLearningNextSteps({
  studentId,
  grade = 'Grade 8',
  progressSummary = null,
  weaknessReport = null,
  staleSubjects = [],
  adaptiveDifficulty = null,
  pendingAssignments = [],
  completedAssignmentIds = []
} = {}) {
  const completedSet = new Set((completedAssignmentIds || []).map(String));
  const nextSteps = [];

  // 1. Unfinished published teacher homework (strictly excluding completed assignments!)
  const activeHomework = (pendingAssignments || []).filter(a => a && a.id && !completedSet.has(String(a.id)) && a.status !== 'completed' && a.status !== 'graded' && a.status !== 'submitted');
  activeHomework.slice(0, 3).forEach(asg => {
    nextSteps.push({
      priority: 1,
      type: asg.isRevision ? 'teacher_revision' : 'teacher_homework',
      isRevision: Boolean(asg.isRevision),
      workClassification: asg.workClassification || (asg.isRevision ? 'revision' : 'new_work'),
      id: asg.id,
      subject: asg.subject,
      title: asg.title,
      dueDate: asg.dueDate || null,
      difficultyTier: 'core',
      reason: asg.isRevision ? 'Teacher-assigned revision practice' : 'Active classroom assignment due'
    });
  });

  // 2. Evidence-based Focus Practice / Spaced Revision (clearly tagged isRevision: true)
  const weaknesses = weaknessReport?.consistentWeaknesses || [];
  weaknesses.slice(0, 3).forEach(w => {
    nextSteps.push({
      priority: 2,
      type: 'targeted_revision',
      isRevision: true,
      workClassification: 'revision',
      subject: w.subject,
      topic: w.topic,
      title: `Focus Practice: ${w.subject} — ${w.topic}`,
      accuracyPct: w.accuracyPct,
      attempts: w.attempts,
      difficultyTier: 'foundational',
      reason: w.recommendedAction
    });
  });

  // 2b. Stale-Subject Spaced Review (Section 4.2)
  (Array.isArray(staleSubjects) ? staleSubjects : []).slice(0, 2).forEach(st => {
    if (!nextSteps.some(n => n.isRevision && String(n.subject || '').toLowerCase() === String(st.subject || '').toLowerCase())) {
      nextSteps.push({
        priority: 2.5,
        type: 'spaced_subject_refresh',
        isRevision: true,
        workClassification: 'revision',
        subject: st.subject,
        topic: 'Spaced Review',
        title: `Refresh ${st.subject} (${st.daysSinceLastPractice}d since last review)`,
        difficultyTier: adaptiveDifficulty?.tier || 'core',
        reason: st.reason
      });
    }
  });

  // 2c. Adaptive Challenge for Mastered Topics (Section 4.2 — introduce appropriately challenging material)
  const mastered = weaknessReport?.masteredTopics || [];
  if (mastered.length > 0) {
    const topMastered = mastered[0];
    nextSteps.push({
      priority: 3.2,
      type: 'adaptive_extension_challenge',
      isRevision: false,
      workClassification: 'extension',
      subject: topMastered.subject,
      topic: topMastered.topic,
      title: `Challenge Set: ${topMastered.subject} — ${topMastered.topic}`,
      accuracyPct: topMastered.accuracyPct,
      attempts: topMastered.attempts,
      difficultyTier: 'extension',
      reason: `Strong mastery demonstrated (${topMastered.accuracyPct}% across ${topMastered.attempts} attempts) — ready for higher-order challenge questions.`
    });
  }

  // 3. Next uncompleted curriculum lessons & End-of-Topic / End-of-Term / Year-End milestones
  const subjects = progressSummary?.subjects || [];
  let totalLessons = 0;
  let totalCompleted = 0;

  for (const sub of subjects) {
    const mods = sub.modules || [];
    let foundNextLessonForSubj = false;
    for (const mod of mods) {
      const lessons = mod.lessons || [];
      totalLessons += lessons.length;
      const doneInMod = lessons.filter(l => l.completed).length;
      totalCompleted += doneInMod;

      if (lessons.length > 0 && doneInMod === lessons.length && (sub.assessmentPerformancePct === null || sub.assessmentPerformancePct < 80)) {
        nextSteps.push({
          priority: 3,
          type: 'end_of_topic_assessment',
          isRevision: false,
          workClassification: 'end_of_topic',
          subject: sub.name,
          topic: mod.title || mod.name,
          title: `End-of-Topic Assessment: ${sub.name} — ${mod.title || mod.name}`,
          difficultyTier: 'core',
          reason: 'All lessons in this topic completed — ready for mastery verification.'
        });
      }

      if (!foundNextLessonForSubj) {
        const nextLesson = lessons.find(l => !l.completed);
        if (nextLesson) {
          foundNextLessonForSubj = true;
          nextSteps.push({
            priority: 3,
            type: 'next_curriculum_lesson',
            isRevision: false,
            workClassification: 'new_work',
            subject: sub.name,
            subjectId: sub.id,
            lessonId: nextLesson.id,
            topic: mod.title || mod.name,
            title: nextLesson.title || nextLesson.name,
            difficultyTier: 'core',
            reason: `Next uncompleted ${grade} CBC lesson in ${sub.name}.`
          });
        }
      }
    }
  }

  // 4. Continuous Year-Round Progression (never auto-promotes grade!)
  const completionPct = totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;
  if (completionPct >= 33 && completionPct < 66) {
    nextSteps.push({
      priority: 4,
      type: 'end_of_term_assessment',
      isRevision: false,
      workClassification: 'end_of_term',
      subject: 'All',
      title: `${grade} Term 1 Synoptic Checkpoint`,
      difficultyTier: adaptiveDifficulty?.tier || 'core',
      reason: `You have completed ${completionPct}% of ${grade} lessons — ready for Term 1 cumulative check.`
    });
  } else if (completionPct >= 66 && completionPct < 95) {
    nextSteps.push({
      priority: 4,
      type: 'end_of_term_assessment',
      isRevision: false,
      workClassification: 'end_of_term',
      subject: 'All',
      title: `${grade} Term 2 Synoptic Checkpoint`,
      difficultyTier: adaptiveDifficulty?.tier || 'core',
      reason: `You have completed ${completionPct}% of ${grade} lessons — ready for Term 2 cumulative check.`
    });
  } else if (totalLessons > 0 && completionPct >= 95) {
    nextSteps.push({
      priority: 4,
      type: 'year_end_consolidation',
      isRevision: true,
      workClassification: 'year_end',
      subject: 'All',
      title: `${grade} Year-End Mastery & Next-Grade Readiness Revision`,
      difficultyTier: 'extension',
      reason: `Core ${grade} syllabus complete (${completionPct}%). Continue synoptic revision and readiness drills; official grade promotion is performed by your school administrator.`
    });
  }

  if (nextSteps.length === 0) {
    nextSteps.push({
      priority: 3,
      type: 'diagnostic_baseline',
      isRevision: false,
      workClassification: 'new_work',
      subject: 'Mathematics',
      title: `${grade} Diagnostic & First CBC Lesson`,
      difficultyTier: 'core',
      reason: `Begin your ${grade} Kenyan CBC learning pathway.`
    });
  }

  nextSteps.sort((a, b) => a.priority - b.priority);

  return {
    studentId,
    grade,
    syllabusCompletionPct: completionPct,
    totalLessons,
    completedLessons: totalCompleted,
    autoPromotionPolicy: 'School or administrator approval required — calendar year changes never automatically alter a student grade.',
    nextSteps: nextSteps.slice(0, 10)
  };
}

/**
 * Unified Single-Source-of-Truth Learning Intelligence Snapshot shared across
 * System A (Learning), System B (Schools), and System C (Oversight).
 */
function buildUnifiedLearningIntelligence({
  studentId,
  grade = 'Grade 8',
  pathway = null,
  progressSummary = null,
  teacherSubmissions = [],
  pendingAssignments = [],
  completedAssignmentIds = [],
  enrolledSubjects = []
} = {}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const ageBand = resolveAgeExperienceBand(grade);
  const weaknessReport = analyzeLearningWeaknesses(sId, { teacherSubmissions });
  const overallAdaptive = computeAdaptiveDifficulty(sId, { subject: 'all', teacherSubmissions });
  const improvementTrend = computeImprovementTrends(sId, { teacherSubmissions });

  const subjectNames = (Array.isArray(enrolledSubjects) && enrolledSubjects.length > 0)
    ? enrolledSubjects
    : (progressSummary?.subjects || []).map(s => s.name).filter(Boolean);

  const staleSubjects = detectStaleSubjects(sId, {
    enrolledSubjects: subjectNames,
    staleAfterDays: 7,
    teacherSubmissions
  });

  // Per-subject adaptive tiers + evidence
  const subjectIntelligence = subjectNames.slice(0, 12).map(name => {
    const subjName = typeof name === 'string' ? name : (name?.name || '');
    const ad = computeAdaptiveDifficulty(sId, { subject: subjName, teacherSubmissions });
    const prog = (progressSummary?.subjects || []).find(s => String(s.name || '').toLowerCase() === subjName.toLowerCase());
    return {
      subject: subjName,
      adaptiveTier: ad.tier,
      adaptiveLabel: ad.label,
      evidenceAttempts: ad.evidenceAttempts,
      accuracyPct: ad.accuracyPct,
      lessonCompletionPct: typeof prog?.completionPct === 'number' ? prog.completionPct : (typeof prog?.progress === 'number' ? prog.progress : 0),
      reason: ad.reason
    };
  });

  const plan = buildContinuousLearningNextSteps({
    studentId: sId,
    grade,
    progressSummary,
    weaknessReport,
    staleSubjects,
    adaptiveDifficulty: overallAdaptive,
    pendingAssignments,
    completedAssignmentIds
  });

  return {
    studentId: sId,
    grade,
    pathway: pathway || null,
    ageBand,
    generatedAt: new Date().toISOString(),
    dataIntegrity: 'verified_activity_only',
    hasRecordedActivity: weaknessReport.hasEvidence || (plan.completedLessons || 0) > 0,
    adaptiveDifficulty: overallAdaptive,
    improvementTrend,
    staleSubjects,
    focusPracticeTopics: weaknessReport.consistentWeaknesses,
    developingTopics: weaknessReport.developingTopics,
    masteredTopics: weaknessReport.masteredTopics,
    isolatedSlips: weaknessReport.isolatedSlips,
    subjectIntelligence,
    syllabusCompletionPct: plan.syllabusCompletionPct,
    totalLessons: plan.totalLessons,
    completedLessons: plan.completedLessons,
    nextSteps: plan.nextSteps
  };
}

module.exports = {
  resolveAgeExperienceBand,
  collectRealStudentEvidence,
  analyzeLearningWeaknesses,
  computeAdaptiveDifficulty,
  detectStaleSubjects,
  computeImprovementTrends,
  buildContinuousLearningNextSteps,
  buildUnifiedLearningIntelligence
};

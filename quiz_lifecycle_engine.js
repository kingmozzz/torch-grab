// =============================================================================
// MYRO EDUCATION PLATFORM — UNIFIED QUIZ LIFECYCLE, MARKING & ANALYTICS ENGINE
// Ensures Real Quiz Marking (Correct/Incorrect/Unanswered/Partial/Manual),
// Settings Propagation, Timer & Attempt Controls, Results Visibility & Analytics
// =============================================================================

'use strict';

const AssessmentEngine = require('./assessment_engine.js');
const CurriculumData = require('./curriculum_data.js');

function normalizeLatePolicy(rawPolicy, explicitAllowLate) {
  const p = String(rawPolicy || '').trim().toLowerCase();
  if (p === 'disallowed' || p === 'disallow' || explicitAllowLate === false) {
    return { latePolicy: 'disallowed', allowLateSubmissions: false, latePenaltyPct: 0 };
  }
  if (p === 'penalty_5' || p === 'allow_5_penalty') {
    return { latePolicy: 'penalty_5', allowLateSubmissions: true, latePenaltyPct: 5 };
  }
  if (p === 'penalty_10' || p === 'allow_10_penalty') {
    return { latePolicy: 'penalty_10', allowLateSubmissions: true, latePenaltyPct: 10 };
  }
  return { latePolicy: 'allowed', allowLateSubmissions: true, latePenaltyPct: 0 };
}

function normalizeQuizTimeLimit(rawVal) {
  if (rawVal === undefined || rawVal === null || rawVal === '') return 45;
  if (rawVal === 0 || rawVal === '0' || Number(rawVal) === 0) return 0; // 0 explicitly means No Time Limit
  const parsed = parseInt(rawVal, 10);
  if (Number.isNaN(parsed) || parsed < 0) return 45;
  return parsed;
}

/**
 * Unifies quiz settings sent either at payload top-level OR nested under payload.settings.
 * Fixes silent drops when teacher UI nests configuration under payload.settings.
 */
function normalizeQuizSettings(payload = {}, existingSettings = {}) {
  const s = (payload && typeof payload.settings === 'object' && payload.settings) ? payload.settings : {};
  const merged = { ...existingSettings, ...s };

  const rawLatePolicy = merged.latePolicy !== undefined ? merged.latePolicy : payload.latePolicy;
  const rawAllowLate = payload.allowLateSubmissions !== undefined
    ? payload.allowLateSubmissions
    : (merged.allowLateSubmissions !== undefined ? merged.allowLateSubmissions : existingSettings.allowLateSubmissions);
  const lateNorm = normalizeLatePolicy(rawLatePolicy, rawAllowLate);

  const allowRetries = Boolean(
    payload.allowRetries !== undefined ? payload.allowRetries : merged.allowRetries
  );
  const maxAttemptsRaw = payload.maxAttempts !== undefined
    ? payload.maxAttempts
    : (merged.maxAttempts !== undefined ? merged.maxAttempts : (allowRetries ? 2 : 1));
  const maxAttempts = Math.max(1, parseInt(maxAttemptsRaw, 10) || (allowRetries ? 2 : 1));

  const releasePolicyRaw = String(merged.releasePolicy || payload.releasePolicy || 'immediate').trim().toLowerCase();
  const releasePolicy = (releasePolicyRaw === 'manual' || releasePolicyRaw === 'manual_release')
    ? 'manual'
    : (releasePolicyRaw === 'after_close' ? 'after_close' : 'immediate');

  let withholdAnswers;
  if (typeof payload.withholdAnswers === 'boolean') {
    withholdAnswers = payload.withholdAnswers;
  } else if (typeof merged.withholdAnswers === 'boolean') {
    withholdAnswers = merged.withholdAnswers;
  } else {
    withholdAnswers = releasePolicy !== 'immediate';
  }

  const rawTime = payload.timeLimitMinutes !== undefined
    ? payload.timeLimitMinutes
    : (merged.timeLimitMinutes !== undefined ? merged.timeLimitMinutes : existingSettings.timeLimitMinutes);
  const timeLimitMinutes = normalizeQuizTimeLimit(rawTime);

  return {
    timeLimitMinutes,
    settings: {
      allowLateSubmissions: lateNorm.allowLateSubmissions,
      latePolicy: lateNorm.latePolicy,
      latePenaltyPct: lateNorm.latePenaltyPct,
      allowRetries: allowRetries || maxAttempts > 1,
      maxAttempts,
      releasePolicy,
      withholdAnswers,
      allowReviewIncorrect: merged.allowReviewIncorrect !== false && payload.allowReviewIncorrect !== false,
      showExplanations: merged.showExplanations !== false && payload.showExplanations !== false,
      shuffleQuestions: Boolean(payload.shuffleQuestions ?? merged.shuffleQuestions),
      randomizeOptions: Boolean(payload.randomizeOptions ?? payload.shuffleOptions ?? merged.randomizeOptions ?? merged.shuffleOptions),
      perStudentRandomization: Boolean(payload.perStudentRandomization ?? merged.perStudentRandomization),
      allowBackwardNavigation: merged.allowBackwardNavigation !== false && payload.allowBackwardNavigation !== false,
      compulsoryQuestions: Boolean(payload.compulsoryQuestions ?? merged.compulsoryQuestions),
      timeLimitMinutes
    }
  };
}

/**
 * Normalizes array of quiz questions ensuring consistent default marks (2) & canonical types.
 */
function normalizeQuizQuestions(questions = [], fallbackSubject = 'Integrated Science', fallbackGrade = 'Grade 8') {
  if (!Array.isArray(questions)) return [];
  return questions.map((raw, idx) => {
    const q = { ...raw };
    q.id = q.id || `q_${idx + 1}_${Date.now()}`;
    q.grade = q.grade || fallbackGrade;
    q.subject = q.subject || fallbackSubject;
    q.type = String(q.type || 'multiple-choice').trim().toLowerCase().replace(/_/g, '-');
    if (q.type === 'multiple-select') q.type = 'multi-select';
    if (q.type === 'extended-written') q.type = 'written';
    if (q.type === 'true-false' && (!Array.isArray(q.options) || q.options.length === 0)) {
      q.options = ['True', 'False'];
      const isTrue = typeof q.correctAnswer === 'boolean'
        ? q.correctAnswer
        : (String(q.correctAnswer || '').toLowerCase() === 'true' || q.correctIndex === 0);
      q.correctIndex = isTrue ? 0 : 1;
      q.correctAnswer = isTrue ? 'True' : 'False';
    }
    if (q.pairs && !Array.isArray(q.pairs) && typeof q.pairs === 'object') {
      q.pairs = Object.entries(q.pairs).map(([key, val]) => ({ key: String(key), val: String(val) }));
    } else if (!q.pairs && q.payload && Array.isArray(q.payload.pairs)) {
      q.pairs = q.payload.pairs.map(p => ({
        key: String(p.key || p.left || p.item || ''),
        val: String(p.val || p.right || p.match || ''),
        leftVisual: p.leftVisual || null,
        rightVisual: p.rightVisual || null
      }));
    }
    if (Array.isArray(q.acceptableAnswers) && !Array.isArray(q.acceptedAnswers)) {
      q.acceptedAnswers = [...q.acceptableAnswers];
    }
    if (q.type === 'written') {
      q.requiresManualReview = true;
    }
    const defaultMark = q.type === 'true-false' ? 1 : (q.type === 'written' || q.type === 'ordering' ? 4 : (q.type === 'matching' ? 3 : 2));
    const resolvedMarks = Number(q.maxMarks ?? q.marks ?? defaultMark);
    q.maxMarks = Number.isFinite(resolvedMarks) && resolvedMarks > 0 ? resolvedMarks : defaultMark;
    q.marks = q.maxMarks;
    return q;
  });
}

function resolveResultsVisibility(asg, sub = null) {
  if (!asg) return false;
  if (sub && sub.resultsReleased === true) return true;
  if (asg.resultsReleased === true) return true;
  const s = asg.settings || {};
  const releasePolicy = String(s.releasePolicy || 'immediate').toLowerCase();
  if (releasePolicy === 'manual' || releasePolicy === 'manual_release') {
    return s.withholdAnswers === false;
  }
  if (releasePolicy === 'after_close') {
    const isPastDue = Boolean(asg.dueDate && new Date() > new Date(asg.dueDate));
    return Boolean(asg.status === 'closed' || isPastDue);
  }
  // immediate release policy: visible unless teacher explicitly withheld answers
  return s.withholdAnswers !== true;
}

function deterministicShuffle(arr, seedStr) {
  const copy = [...arr];
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Prepares quiz questions for an active student attempt without leaking answer keys or explanations.
 * Preserves matching terms/options cleanly (with shuffled right column) & deterministic per-student order if configured.
 */
function buildSanitizedStudentQuestions(asg, studentId = 'anon', includeSolutions = false) {
  const baseQuestions = Array.isArray(asg.questions) ? asg.questions : [];
  const s = asg.settings || {};
  const shouldShuffleQ = Boolean(s.shuffleQuestions && !includeSolutions);
  const shouldShuffleOpts = Boolean((s.randomizeOptions || s.shuffleOptions) && !includeSolutions);

  let ordered = baseQuestions.map((q, origIdx) => ({ q, origIdx }));
  if (shouldShuffleQ && ordered.length > 1) {
    ordered = deterministicShuffle(ordered, `${asg.id}::${studentId}::q`);
  }

  return ordered.map(({ q, origIdx }) => {
    const out = {
      id: q.id || `q_${origIdx + 1}`,
      originalIndex: origIdx,
      type: q.type || 'multiple-choice',
      questionFormat: q.questionFormat || null,
      prompt: q.prompt,
      strand: q.strand || null,
      difficulty: q.difficulty || 'Standard',
      maxMarks: Number(q.maxMarks ?? q.marks ?? 2),
      marks: Number(q.maxMarks ?? q.marks ?? 2),
      requiresManualReview: Boolean(q.requiresManualReview || q.type === 'written')
    };
    if (q.context) out.context = q.context;
    if (q.passage) out.passage = q.passage;
    if (q.hint) out.hint = q.hint;
    if (q.unit) out.unit = q.unit;
    if (q.visualCue) out.visualCue = q.visualCue;
    if (q.visual) out.visual = q.visual;
    if (q.activityType) out.activityType = q.activityType;
    if (q.tolerance !== undefined && q.tolerance !== null) out.tolerance = q.tolerance;
    if (Array.isArray(q.parts)) out.parts = q.parts;
    if (Array.isArray(q.items)) out.items = q.items;

    // Safely pass sanitized interactive Grades 1–5 payload (sorting, visual-counter, number-sequence, word-builder, picture-select)
    if (q.payload && typeof q.payload === 'object') {
      const safeP = { ...q.payload };
      if (!includeSolutions) {
        if (q.type === 'sorting' && Array.isArray(safeP.items)) {
          safeP.items = safeP.items.map(it => ({ id: it.id, label: it.label, visualKind: it.visualKind || null }));
        }
        if (q.type === 'number-sequence') {
          delete safeP.answers;
        }
        if (q.type === 'word-builder') {
          safeP.wordLength = String(q.payload.targetWord || q.correctAnswer || '').length;
          delete safeP.targetWord;
        }
        if (q.type === 'short-answer') {
          delete safeP.acceptedAnswers;
        }
      }
      out.payload = safeP;
    }

    if (Array.isArray(q.options)) {
      if (shouldShuffleOpts && q.type !== 'true-false' && !q.options.some(o => /\b(all of the above|none of the above)\b/i.test(String(o)))) {
        const tagged = q.options.map((opt, canonicalIdx) => ({ opt, canonicalIdx }));
        const mixed = deterministicShuffle(tagged, `${asg.id}::${studentId}::${out.id}`);
        out.options = mixed.map(m => m.opt);
        out.optionCanonicalIndices = mixed.map(m => m.canonicalIdx);
      } else {
        out.options = [...q.options];
      }
    }

    // For matching questions, expose left keys & shuffled right-side candidates cleanly WITHOUT revealing pair mapping!
    const rawPairsSource = q.pairs || (q.payload && q.payload.pairs);
    const normalizedPairs = Array.isArray(rawPairsSource)
      ? rawPairsSource.map(p => ({
          key: p.key || p.left || p.item,
          val: p.val || p.right || p.match,
          leftVisual: p.leftVisual || null,
          rightVisual: p.rightVisual || null
        }))
      : (rawPairsSource && typeof rawPairsSource === 'object' ? Object.entries(rawPairsSource).map(([key, val]) => ({ key, val })) : []);
    if (normalizedPairs.length > 0) {
      out.matchingLeft = normalizedPairs.map(p => p.key);
      out.matchingLeftVisuals = normalizedPairs.map(p => p.leftVisual || null);
      const shuffledRightPairs = deterministicShuffle(
        normalizedPairs.map(p => ({ val: p.val, visual: p.rightVisual || null })),
        `${asg.id}::${studentId}::${out.id}::match`
      );
      out.matchingRightOptions = shuffledRightPairs.map(r => r.val);
      out.matchingRightVisuals = shuffledRightPairs.map(r => r.visual || null);
      if (out.payload && !includeSolutions) delete out.payload.pairs;
      if (includeSolutions) {
        out.pairs = normalizedPairs;
      }
    }

    // For ordering questions, expose shuffled items array WITHOUT revealing exact solution order unless allowed!
    if (Array.isArray(q.correctOrder) && q.correctOrder.length > 0) {
      out.orderingItems = deterministicShuffle(
        q.correctOrder,
        `${asg.id}::${studentId}::${out.id}::order`
      );
      if (includeSolutions) {
        out.correctOrder = [...q.correctOrder];
      }
    }

    if (includeSolutions) {
      out.correctIndex = q.correctIndex;
      out.correctIndices = q.correctIndices;
      out.correctAnswer = q.correctAnswer;
      out.correctAnswers = q.correctAnswers;
      out.acceptedAnswers = q.acceptedAnswers;
      out.explanation = q.explanation || '';
      out.modelAnswer = q.modelAnswer || null;
      out.rubric = q.rubric || null;
    }

    return out;
  });
}

function formatAnswerDisplay(q, rawAns, evalRes) {
  if (rawAns === undefined || rawAns === null || rawAns === '' || (Array.isArray(rawAns) && rawAns.length === 0)) {
    return 'No answer provided';
  }
  const t = String(q.type || 'multiple-choice').toLowerCase().replace(/_/g, '-');
  if ((t === 'multiple-choice' || t === 'true-false') && Array.isArray(q.options)) {
    if (typeof rawAns === 'number' && q.options[rawAns] !== undefined) return q.options[rawAns];
    if (typeof rawAns === 'string' && /^\d+$/.test(rawAns.trim()) && q.options[Number(rawAns)] !== undefined) {
      return q.options[Number(rawAns)];
    }
    return String(rawAns);
  }
  if (t === 'multi-select' && Array.isArray(rawAns) && Array.isArray(q.options)) {
    return rawAns.map(a => (typeof a === 'number' || /^\d+$/.test(String(a))) && q.options[Number(a)] !== undefined ? q.options[Number(a)] : String(a)).join(', ');
  }
  if (t === 'matching' && typeof rawAns === 'object' && !Array.isArray(rawAns)) {
    return Object.entries(rawAns).map(([k, v]) => `${k} -> ${v}`).join('; ');
  }
  if (t === 'sorting' && typeof rawAns === 'object' && !Array.isArray(rawAns)) {
    return Object.entries(rawAns).map(([k, v]) => `${k} (${v})`).join(', ');
  }
  if (t === 'visual-counter' && typeof rawAns === 'object' && rawAns !== null) {
    return `Counted ${rawAns.count}`;
  }
  if (t === 'number-sequence' && typeof rawAns === 'object' && !Array.isArray(rawAns)) {
    return Object.values(rawAns).join(', ');
  }
  if (t === 'ordering' && Array.isArray(rawAns)) {
    return rawAns.join(' -> ');
  }
  return String(rawAns);
}

function formatCorrectAnswerDisplay(q, evalRes) {
  const t = String(q.type || 'multiple-choice').toLowerCase().replace(/_/g, '-');
  if (t === 'matching' && Array.isArray(q.pairs)) {
    return q.pairs.map(p => `${p.key || p.item} -> ${p.val || p.match}`).join('; ');
  }
  if (t === 'ordering' && Array.isArray(q.correctOrder)) {
    return q.correctOrder.join(' -> ');
  }
  if (t === 'multi-select') {
    if (Array.isArray(evalRes?.correctAnswers) && evalRes.correctAnswers.length) return evalRes.correctAnswers.join(', ');
    if (Array.isArray(q.correctIndices) && Array.isArray(q.options)) return q.correctIndices.map(i => q.options[i]).join(', ');
  }
  if ((t === 'multiple-choice' || t === 'true-false') && Array.isArray(q.options) && typeof q.correctIndex === 'number' && q.options[q.correctIndex] !== undefined) {
    return q.options[q.correctIndex];
  }
  return evalRes?.correctAnswer ?? q.correctAnswer ?? q.modelAnswer ?? '';
}

/**
 * Evaluates a complete quiz submission item-by-item using AssessmentEngine.
 * Never awards marks for wrong/unanswered items. Stores full questionResults & questionMarks.
 */
function evaluateQuizSubmission({ asg, existingSub = null, rawAnswers = {}, submissionMeta = {}, studentGrade = null }) {
  const s = asg.settings || {};
  const questions = Array.isArray(asg.questions) ? asg.questions : [];
  const now = new Date();

  // 1. Prevent duplicate submission if maxAttempts reached
  const maxAttempts = Math.max(1, parseInt(s.maxAttempts ?? (s.allowRetries ? 2 : 1), 10) || 1);
  const completedAttempts = existingSub
    ? (Array.isArray(existingSub.attemptHistory) && existingSub.attemptHistory.length > 0
      ? existingSub.attemptHistory.length
      : (existingSub.status === 'submitted' || existingSub.status === 'marked' || existingSub.status === 'awaiting_marking' ? 1 : 0))
    : 0;
  if (!existingSub?.allowRetake && completedAttempts >= maxAttempts && existingSub?.status !== 'in-progress') {
    return {
      success: false,
      statusCode: 409,
      error: `Duplicate submission rejected. You have already used ${completedAttempts} of ${maxAttempts} allowed attempt(s).`
    };
  }

  // 2. Enforce submission deadline unless late submissions permitted
  let isLate = false;
  let latePenaltyPct = 0;
  if (asg.dueDate) {
    const dueTs = new Date(asg.dueDate).getTime();
    if (Number.isFinite(dueTs) && now.getTime() > dueTs) {
      if (s.allowLateSubmissions === false || s.latePolicy === 'disallowed') {
        return {
          success: false,
          statusCode: 400,
          error: `Submission deadline (${new Date(asg.dueDate).toLocaleString()}) has passed and late submissions are disallowed.`
        };
      }
      isLate = true;
      latePenaltyPct = Number(s.latePenaltyPct || (s.latePolicy === 'penalty_10' ? 10 : (s.latePolicy === 'penalty_5' ? 5 : 0)));
    }
  }

  // 3. Enforce server-side time limit if configured (timeLimitMinutes > 0)
  const timeLimitMinutes = Number(asg.timeLimitMinutes ?? s.timeLimitMinutes ?? 0);
  const autoSubmittedByTimer = Boolean(submissionMeta.autoSubmitted || submissionMeta.autoSubmittedByTimer);
  let timeSpentSeconds = Number(submissionMeta.timeSpentSeconds || 0);
  if (existingSub && existingSub.startedAt) {
    const elapsedSec = Math.max(0, Math.round((now.getTime() - new Date(existingSub.startedAt).getTime()) / 1000));
    if (!timeSpentSeconds || elapsedSec < timeSpentSeconds + 60) {
      timeSpentSeconds = elapsedSec;
    }
    if (timeLimitMinutes > 0) {
      const graceSeconds = autoSubmittedByTimer ? 45 : 20;
      const maxAllowedSec = (timeLimitMinutes * 60) + graceSeconds;
      if (elapsedSec > maxAllowedSec) {
        return {
          success: false,
          statusCode: 400,
          error: `Quiz time limit of ${timeLimitMinutes} minute(s) has expired (${Math.floor(elapsedSec / 60)}m elapsed).`
        };
      }
    }
  }

  // 4. Optional compulsory questions check (skipped only if timer expired automatically)
  if (s.compulsoryQuestions === true && !autoSubmittedByTimer) {
    const missingNums = [];
    questions.forEach((q, idx) => {
      const qId = q.id || `q_${idx + 1}`;
      const ans = rawAnswers[qId] !== undefined ? rawAnswers[qId]
        : (rawAnswers[idx] !== undefined ? rawAnswers[idx] : rawAnswers[String(idx)]);
      const empty = ans === undefined || ans === null ||
        (typeof ans === 'string' && ans.trim() === '') ||
        (Array.isArray(ans) && ans.length === 0) ||
        (typeof ans === 'object' && !Array.isArray(ans) && Object.keys(ans).length === 0);
      if (empty) missingNums.push(idx + 1);
    });
    if (missingNums.length > 0) {
      return {
        success: false,
        statusCode: 400,
        error: `Please answer all compulsory questions before submitting (unanswered: Q${missingNums.join(', Q')}).`
      };
    }
  }

  // 5. Evaluate every question strictly via AssessmentEngine
  const normalizedAnswers = {};
  const questionMarks = {};
  const questionResults = [];
  let totalMaxMarks = 0;
  let totalAutoEarned = 0;
  let autoMarkedMax = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let partialCount = 0;
  let unansweredCount = 0;
  let manualReviewCount = 0;

  questions.forEach((q, idx) => {
    const qId = q.id || `q_${idx + 1}`;
    const qMax = Number(q.maxMarks ?? q.marks ?? 2);
    totalMaxMarks += qMax;

    let rawAns = rawAnswers[qId] !== undefined ? rawAnswers[qId]
      : (rawAnswers[idx] !== undefined ? rawAnswers[idx] : rawAnswers[String(idx)]);

    // Remap shuffled option indices if client returned displayed index with optionCanonicalIndices map
    const optMap = submissionMeta.optionMaps && submissionMeta.optionMaps[qId];
    if (Array.isArray(optMap)) {
      if (typeof rawAns === 'number' && optMap[rawAns] !== undefined) rawAns = optMap[rawAns];
      else if (Array.isArray(rawAns)) rawAns = rawAns.map(v => (typeof v === 'number' && optMap[v] !== undefined ? optMap[v] : v));
    }
    normalizedAnswers[qId] = rawAns !== undefined ? rawAns : null;

    const qType = String(q.type || 'multiple-choice').toLowerCase().replace(/_/g, '-');
    const isUnanswered = rawAns === undefined || rawAns === null ||
      (typeof rawAns === 'string' && rawAns.trim() === '') ||
      (Array.isArray(rawAns) && rawAns.length === 0) ||
      (typeof rawAns === 'object' && !Array.isArray(rawAns) && Object.keys(rawAns).length === 0);

    if (isUnanswered) {
      unansweredCount++;
      questionMarks[qId] = 0;
      const evalKey = AssessmentEngine.evaluateAnswer(q, '');
      questionResults.push({
        questionId: qId,
        index: idx,
        prompt: q.prompt,
        type: q.type || 'multiple-choice',
        strand: q.strand || null,
        maxMarks: qMax,
        marksAwarded: 0,
        studentAnswer: null,
        studentAnswerDisplay: 'Unanswered',
        correctAnswer: formatCorrectAnswerDisplay(q, evalKey),
        correctAnswers: evalKey.correctAnswers || q.correctAnswers || null,
        isCorrect: false,
        isPartial: false,
        isUnanswered: true,
        requiresManualReview: false,
        evaluationStatus: 'unanswered',
        explanation: q.explanation || 'No answer was selected for this question, so 0 marks were awarded.'
      });
      if (!(q.requiresManualReview || qType === 'written')) {
        autoMarkedMax += qMax;
      }
      return;
    }

    const evalRes = AssessmentEngine.evaluateAnswer(q, rawAns);
    const needsManual = Boolean(qType === 'written' || q.requiresManualReview === true || evalRes.teacherMarkingRequired);

    if (needsManual) {
      manualReviewCount++;
      questionMarks[qId] = 0;
      questionResults.push({
        questionId: qId,
        index: idx,
        prompt: q.prompt,
        type: q.type || 'written',
        strand: q.strand || null,
        maxMarks: qMax,
        marksAwarded: 0,
        studentAnswer: rawAns,
        studentAnswerDisplay: formatAnswerDisplay(q, rawAns, evalRes),
        correctAnswer: q.modelAnswer || q.correctAnswer || '',
        rubric: evalRes.rubric || q.rubric || null,
        isCorrect: false,
        isPartial: false,
        isUnanswered: false,
        requiresManualReview: true,
        evaluationStatus: 'awaiting_marking',
        explanation: q.explanation || 'Response submitted and queued for teacher marking.'
      });
      return;
    }

    autoMarkedMax += qMax;
    const rawFrac = Math.max(0, Math.min(1, Number(evalRes.score || 0)));
    const earned = Number((rawFrac * qMax).toFixed(2));
    totalAutoEarned += earned;
    questionMarks[qId] = earned;

    let evaluationStatus = 'incorrect';
    let isCorrect = false;
    let isPartial = false;
    if (evalRes.isCorrect || rawFrac >= 0.999) {
      evaluationStatus = 'correct';
      isCorrect = true;
      correctCount++;
    } else if (rawFrac > 0) {
      evaluationStatus = 'partial';
      isPartial = true;
      partialCount++;
    } else {
      wrongCount++;
    }

    questionResults.push({
      questionId: qId,
      index: idx,
      prompt: q.prompt,
      type: q.type || 'multiple-choice',
      strand: q.strand || null,
      maxMarks: qMax,
      marksAwarded: earned,
      studentAnswer: rawAns,
      studentAnswerDisplay: formatAnswerDisplay(q, rawAns, evalRes),
      correctAnswer: formatCorrectAnswerDisplay(q, evalRes),
      correctAnswers: evalRes.correctAnswers || q.correctAnswers || null,
      isCorrect,
      isPartial,
      isUnanswered: false,
      requiresManualReview: false,
      evaluationStatus,
      explanation: q.explanation || evalRes.explanation || ''
    });
  });

  // Note: Unanswered non-manual items are ALSO incorrect for total incorrect count reporting
  const totalIncorrectCount = wrongCount + unansweredCount;
  const hasWrittenQuestions = manualReviewCount > 0;
  let finalScore = hasWrittenQuestions ? null : Number(totalAutoEarned.toFixed(2));
  if (finalScore !== null && isLate && latePenaltyPct > 0) {
    finalScore = Number(Math.max(0, finalScore * (1 - latePenaltyPct / 100)).toFixed(2));
  }
  const effectiveDenominator = totalMaxMarks > 0 ? totalMaxMarks : (questions.length * 2 || 100);
  const percentage = finalScore !== null ? Math.round((finalScore / effectiveDenominator) * 100) : null;
  const autoPercentage = autoMarkedMax > 0 ? Math.round((totalAutoEarned / autoMarkedMax) * 100) : null;

  let competencyBand = 'Awaiting Teacher Review';
  if (percentage !== null) {
    competencyBand = percentage >= 80
      ? 'Exceeding Expectations (EE)'
      : (percentage >= 65 ? 'Meeting Expectations (ME)'
        : (percentage >= 50 ? 'Approaching Expectations (AE)' : 'Below Expectations (BE)'));
  }

  // Strictly proportional XP: 0% score ALWAYS awards 0 XP (never 50 fallback!)
  let earnedXp = 0;
  if (!hasWrittenQuestions && finalScore > 0 && percentage > 0) {
    earnedXp = Math.max(5, Math.round((percentage / 100) * Math.max(20, questions.length * 10)));
  }

  const resultsVisible = resolveResultsVisibility(asg, null);

  return {
    success: true,
    hasWrittenQuestions,
    status: hasWrittenQuestions ? 'awaiting_marking' : 'marked',
    submittedAt: now.toISOString(),
    markedAt: hasWrittenQuestions ? null : now.toISOString(),
    attemptCount: completedAttempts + 1,
    maxAttempts,
    isLate,
    latePenaltyPct,
    autoSubmittedByTimer,
    timeSpentSeconds,
    studentGrade: studentGrade || asg.grade,
    answers: normalizedAnswers,
    questionMarks,
    questionResults,
    stats: {
      totalQuestions: questions.length,
      correctCount,
      wrongCount,
      unansweredCount,
      incorrectCount: totalIncorrectCount,
      partialCount,
      manualReviewCount,
      autoMarkedMax,
      totalAutoEarned: Number(totalAutoEarned.toFixed(2))
    },
    score: finalScore,
    autoScore: Number(totalAutoEarned.toFixed(2)),
    autoPercentage,
    maxMarks: effectiveDenominator,
    percentage,
    competencyBand,
    earnedXp,
    resultsReleased: !hasWrittenQuestions && resultsVisible,
    feedback: hasWrittenQuestions
      ? `Submitted! Auto-graded ${questions.length - manualReviewCount} question(s) (${totalAutoEarned}/${autoMarkedMax}). ${manualReviewCount} written item(s) awaiting teacher marking.`
      : `Quiz marked (${competencyBand}): ${finalScore}/${effectiveDenominator} marks (${percentage}%)${isLate && latePenaltyPct > 0 ? ` after ${latePenaltyPct}% late penalty` : ''}.`
  };
}

/**
 * Computes rich Teacher Results Dashboard rows + Item Analysis / Commonly Struggled Questions.
 */
function computeAssessmentAnalytics(asg, enrolledStudents = [], tdb = {}) {
  const subs = (tdb.submissions && tdb.submissions[asg.id]) || {};
  const questions = Array.isArray(asg.questions) ? asg.questions : [];
  const computedMaxMarks = questions.length > 0
    ? questions.reduce((s, q) => s + Number(q.maxMarks ?? q.marks ?? 2), 0)
    : Number(asg.maxMarks || 100);

  // Merge enrolled roster with any extra submitters in tdb.submissions[asg.id]
  const rosterIds = new Set(enrolledStudents.map(s => s.id));
  const mergedRoster = [...enrolledStudents];
  for (const subId of Object.keys(subs)) {
    if (!rosterIds.has(subId)) {
      const subObj = subs[subId];
      mergedRoster.push({
        id: subId,
        name: subObj.studentName || `Student (${subId})`,
        admissionNumber: subObj.admissionNumber || '—',
        grade: subObj.studentGrade || asg.grade
      });
    }
  }

  // Per-question accumulators across submitted / marked attempts
  const qStats = questions.map((q, idx) => ({
    questionId: q.id || `q_${idx + 1}`,
    index: idx,
    questionNumber: idx + 1,
    prompt: q.prompt,
    type: q.type || 'multiple-choice',
    strand: q.strand || null,
    maxMarks: Number(q.maxMarks ?? q.marks ?? 2),
    attemptCount: 0,
    correctCount: 0,
    partialCount: 0,
    incorrectCount: 0,
    unansweredCount: 0,
    manualPendingCount: 0,
    totalMarksEarned: 0
  }));

  const studentRows = mergedRoster.map(st => {
    const aliases = [st.id, st.studentId, st.studentProfileId, st.systemProfileId, st.username, st.username ? `student-${st.username}` : null].filter(Boolean);
    let sub = null;
    for (const ak of aliases) {
      if (subs[ak]) { sub = subs[ak]; break; }
    }
    if (!sub) {
      sub = Object.values(subs).find(s => s && aliases.includes(s.studentId)) || null;
    }
    const status = sub ? (sub.status || 'submitted') : 'not_started';
    const isCompleted = status === 'submitted' || status === 'marked' || status === 'returned' || status === 'awaiting_marking';
    const maxM = Number(sub?.maxMarks ?? sub?.maxScore ?? computedMaxMarks ?? 100);
    const rawScore = sub ? (sub.score !== undefined && sub.score !== null ? sub.score : sub.totalScore) : null;
    const score = (rawScore !== undefined && rawScore !== null) ? Number(rawScore) : null;
    const pct = (score !== null && maxM > 0) ? Math.round((score / maxM) * 100)
      : (sub?.percentage !== undefined && sub?.percentage !== null ? sub.percentage : null);

    let correctCount = sub?.stats?.correctCount ?? 0;
    let wrongCount = sub?.stats?.wrongCount ?? 0;
    let unansweredCount = sub?.stats?.unansweredCount ?? 0;
    let incorrectCount = sub?.stats?.incorrectCount ?? (wrongCount + unansweredCount);
    let manualReviewCount = sub?.stats?.manualReviewCount ?? 0;

    if (isCompleted && Array.isArray(sub?.questionResults)) {
      // Re-aggregate item analytics cleanly from stored questionResults
      correctCount = 0; wrongCount = 0; unansweredCount = 0; manualReviewCount = 0;
      sub.questionResults.forEach((qr, idx) => {
        const qs = qStats[idx] || qStats.find(x => x.questionId === qr.questionId);
        if (qr.requiresManualReview && qr.evaluationStatus === 'awaiting_marking') {
          manualReviewCount++;
          if (qs) { qs.attemptCount++; qs.manualPendingCount++; }
          return;
        }
        if (qs) {
          qs.attemptCount++;
          qs.totalMarksEarned += Number(qr.marksAwarded || 0);
        }
        if (qr.isCorrect) {
          correctCount++;
          if (qs) qs.correctCount++;
        } else if (qr.isPartial) {
          if (qs) qs.partialCount++;
        } else if (qr.isUnanswered) {
          unansweredCount++;
          if (qs) { qs.unansweredCount++; qs.incorrectCount++; }
        } else {
          wrongCount++;
          if (qs) qs.incorrectCount++;
        }
      });
      incorrectCount = wrongCount + unansweredCount;
    }

    return {
      id: st.id,
      studentId: st.id,
      studentName: st.name || 'Student',
      name: st.name || 'Student',
      admissionNumber: st.admissionNumber || '—',
      grade: st.grade || asg.grade,
      quizTitle: asg.title,
      status,
      submittedAt: sub?.submittedAt || null,
      markedAt: sub?.markedAt || null,
      timeSpentSeconds: sub?.timeSpentSeconds || 0,
      isLate: Boolean(sub?.isLate),
      attemptCount: sub?.attemptCount || (isCompleted ? 1 : 0),
      totalMarks: maxM,
      maxMarks: maxM,
      score,
      achievedMarks: score,
      autoScore: sub?.autoScore ?? null,
      percentage: pct,
      competencyBand: sub?.competencyBand || null,
      correctCount,
      wrongCount,
      unansweredCount,
      incorrectCount,
      manualReviewCount,
      answers: sub?.answers || null,
      questionMarks: sub?.questionMarks || null,
      questionResults: sub?.questionResults || null,
      feedback: sub?.feedback || ''
    };
  });

  const questionAnalytics = qStats.map(qs => {
    const evaluated = Math.max(0, qs.attemptCount - qs.manualPendingCount);
    const errorRatePct = evaluated > 0 ? Math.round((qs.incorrectCount / evaluated) * 100) : 0;
    const correctRatePct = evaluated > 0 ? Math.round((qs.correctCount / evaluated) * 100) : 0;
    const avgScorePct = evaluated > 0 && qs.maxMarks > 0
      ? Math.round((qs.totalMarksEarned / (evaluated * qs.maxMarks)) * 100)
      : 0;
    return {
      ...qs,
      evaluatedCount: evaluated,
      errorRatePct,
      correctRatePct,
      avgScorePct,
      isStruggled: evaluated > 0 && errorRatePct >= 40
    };
  });

  const struggledQuestions = questionAnalytics
    .filter(q => q.evaluatedCount > 0 && q.incorrectCount > 0)
    .sort((a, b) => b.errorRatePct - a.errorRatePct || b.incorrectCount - a.incorrectCount);

  return {
    studentsList: studentRows,
    questionAnalytics,
    struggledQuestions,
    totalMaxMarks: computedMaxMarks
  };
}

/**
 * Formats student-safe Quiz Summary & Detail payload merging saved draft progress
 * and honoring teacher results-release & review settings.
 */
function buildStudentQuizViewPayload({ asg, sub = null, savedProgress = null, teacherName = 'Teacher' }) {
  const s = asg.settings || {};
  const questions = Array.isArray(asg.questions) ? asg.questions : [];
  const totalMaxMarks = questions.length > 0
    ? questions.reduce((sum, q) => sum + Number(q.maxMarks ?? q.marks ?? 2), 0)
    : Number(asg.maxMarks || 100);
  const timeLimitMinutes = asg.timeLimitMinutes !== undefined ? Number(asg.timeLimitMinutes)
    : (s.timeLimitMinutes !== undefined ? Number(s.timeLimitMinutes) : 45);
  const maxAttempts = Math.max(1, parseInt(s.maxAttempts ?? (s.allowRetries ? 2 : 1), 10) || 1);
  const attemptCount = sub
    ? (sub.attemptCount || (Array.isArray(sub.attemptHistory) && sub.attemptHistory.length ? sub.attemptHistory.length : (sub.status === 'submitted' || sub.status === 'marked' || sub.status === 'returned' || sub.status === 'awaiting_marking' ? 1 : 0)))
    : 0;
  const submissionStatus = sub ? (sub.status || 'submitted') : (savedProgress ? 'in-progress' : 'pending');
  const isCompleted = submissionStatus === 'submitted' || submissionStatus === 'marked' || submissionStatus === 'returned' || submissionStatus === 'awaiting_marking';
  const resultsReleased = resolveResultsVisibility(asg, sub);

  // Merge any persisted draft answers when active/in-progress
  const savedAnswers = (!isCompleted && (savedProgress?.answers || sub?.savedAnswers))
    ? (savedProgress?.answers || sub?.savedAnswers)
    : null;

  const canRevealSolutions = Boolean(isCompleted && resultsReleased);
  const allowReviewIncorrect = s.allowReviewIncorrect !== false;
  const showExplanations = s.showExplanations !== false;

  let formattedResults = null;
  if (isCompleted && Array.isArray(sub?.questionResults)) {
    formattedResults = sub.questionResults.map(qr => {
      if (!canRevealSolutions) {
        return {
          questionId: qr.questionId,
          index: qr.index,
          prompt: qr.prompt,
          type: qr.type,
          maxMarks: qr.maxMarks,
          studentAnswerDisplay: qr.studentAnswerDisplay,
          evaluationStatus: 'withheld',
          requiresManualReview: qr.requiresManualReview
        };
      }
      return {
        ...qr,
        correctAnswer: (qr.isCorrect || allowReviewIncorrect) ? qr.correctAnswer : undefined,
        correctAnswers: (qr.isCorrect || allowReviewIncorrect) ? qr.correctAnswers : undefined,
        explanation: showExplanations ? qr.explanation : ''
      };
    });
  }

  return {
    id: asg.id,
    kind: asg.kind || 'quiz',
    title: asg.title,
    description: asg.description || asg.instructions || `${asg.subject} curriculum quiz for ${asg.grade}.`,
    instructions: asg.instructions || asg.description || '',
    subject: asg.subject || 'Integrated Science',
    grade: asg.grade || 'Grade 8',
    pathway: asg.pathway || null,
    difficulty: asg.difficulty || 'Standard',
    teacherName: asg.teacherName || teacherName,
    dueDate: asg.dueDate || null,
    createdAt: asg.createdAt || null,
    status: asg.status || 'active',
    questionCount: questions.length,
    maxMarks: totalMaxMarks,
    timeLimitMinutes,
    hasTimeLimit: timeLimitMinutes > 0,
    allowLateSubmissions: s.allowLateSubmissions !== false,
    latePolicy: s.latePolicy || 'allowed',
    allowRetries: Boolean(s.allowRetries || maxAttempts > 1),
    maxAttempts,
    attemptCount,
    allowBackwardNavigation: s.allowBackwardNavigation !== false,
    compulsoryQuestions: Boolean(s.compulsoryQuestions),
    allowReviewIncorrect,
    showExplanations,
    releasePolicy: s.releasePolicy || 'immediate',
    withholdAnswers: !resultsReleased,
    resultsReleased,
    submissionStatus,
    submittedAt: sub?.submittedAt || null,
    markedAt: sub?.markedAt || null,
    startedAt: sub?.startedAt || savedProgress?.startedAt || null,
    isLate: Boolean(sub?.isLate),
    timeSpentSeconds: sub?.timeSpentSeconds || 0,
    earnedXp: sub?.earnedXp ?? 0,
    score: canRevealSolutions ? (sub?.score ?? null) : null,
    autoScore: canRevealSolutions ? (sub?.autoScore ?? null) : null,
    percentage: canRevealSolutions ? (sub?.percentage ?? null) : null,
    competencyBand: canRevealSolutions ? (sub?.competencyBand || null) : null,
    correctCount: canRevealSolutions ? (sub?.stats?.correctCount ?? 0) : null,
    wrongCount: canRevealSolutions ? (sub?.stats?.wrongCount ?? 0) : null,
    unansweredCount: canRevealSolutions ? (sub?.stats?.unansweredCount ?? 0) : null,
    incorrectCount: canRevealSolutions ? (sub?.stats?.incorrectCount ?? 0) : null,
    manualReviewCount: sub?.stats?.manualReviewCount ?? 0,
    feedback: sub?.feedback || null,
    answers: sub?.answers || savedAnswers || {},
    savedAnswers,
    savedCurrentIdx: savedProgress?.currentIdx ?? 0,
    timeRemainingSeconds: savedProgress?.timeRemainingSeconds ?? null,
    questionResults: formattedResults,
    questions: buildSanitizedStudentQuestions(asg, sub?.studentId || 'student', canRevealSolutions)
  };
}

module.exports = {
  normalizeQuizSettings,
  normalizeQuizTimeLimit,
  normalizeQuizQuestions,
  resolveResultsVisibility,
  buildSanitizedStudentQuestions,
  evaluateQuizSubmission,
  computeAssessmentAnalytics,
  buildStudentQuizViewPayload
};

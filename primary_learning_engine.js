/**
 * Myro Educational Platform — Central Grades 1–5 Adaptive Learning Engine (SQLite WAL)
 *
 * Implements:
 * - Central indexed SQLite question bank (`primary_questions`) — never ships full bank to client
 * - Persistent per-student question history (`primary_student_q_history`) with mastery & spacing
 * - Resumable ONE-QUESTION-AT-A-TIME sessions (`primary_activity_sessions`) across all 8 question types
 * - Server-authoritative scoped 24-hour completion cooldowns (`primary_activity_cooldowns`)
 * - 6-category continuous learning rotation & adaptive next-step recommendations
 * - Varied, encouraging, accurate answer validation & feedback
 * - Atomic transaction-guarded rewards (zero double submissions / zero duplicate claims)
 */
'use strict';

const crypto = require('crypto');
const assessmentDb = require('./assessment_db');
const pqb = require('./primary_question_bank');

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

const GRADE_SESSION_LENGTHS = {
  1: { 'learn-new': 8, adventure: 8, practise: 8, challenge: 10, remember: 8, revision: 8, 'mistake-review': 8, discover: 8 },
  2: { 'learn-new': 9, adventure: 10, practise: 9, challenge: 12, remember: 8, revision: 8, 'mistake-review': 8, discover: 9 },
  3: { 'learn-new': 10, adventure: 12, practise: 10, challenge: 14, remember: 10, revision: 10, 'mistake-review': 10, discover: 10 },
  4: { 'learn-new': 12, adventure: 12, practise: 12, challenge: 14, remember: 10, revision: 10, 'mistake-review': 10, discover: 12 },
  5: { 'learn-new': 14, adventure: 14, practise: 14, challenge: 16, remember: 12, revision: 12, 'mistake-review': 12, discover: 14 }
};

// Balanced supplementary practice lengths for school-connected Students so teacher homework/quizzes remain primary
const CONNECTED_STUDENT_SESSION_LENGTHS = {
  1: { 'learn-new': 5, adventure: 5, practise: 5, challenge: 6, remember: 5, revision: 5, 'mistake-review': 5, discover: 5 },
  2: { 'learn-new': 6, adventure: 6, practise: 6, challenge: 7, remember: 6, revision: 6, 'mistake-review': 6, discover: 6 },
  3: { 'learn-new': 6, adventure: 7, practise: 6, challenge: 8, remember: 6, revision: 6, 'mistake-review': 6, discover: 6 },
  4: { 'learn-new': 7, adventure: 7, practise: 7, challenge: 8, remember: 7, revision: 7, 'mistake-review': 7, discover: 7 },
  5: { 'learn-new': 8, adventure: 8, practise: 8, challenge: 9, remember: 8, revision: 8, 'mistake-review': 8, discover: 8 }
};

const REVISION_CATEGORIES = new Set(['remember', 'practise', 'revision', 'mistake-review', 'review']);
const ALL_VALID_CATEGORIES = new Set(['learn-new', 'practise', 'challenge', 'adventure', 'remember', 'discover', 'revision', 'mistake-review', 'review']);

function resolveLearningMode(category) {
  return REVISION_CATEGORIES.has(String(category || '').toLowerCase()) ? 'revision' : 'normal';
}

const CORRECT_MESSAGES = {
  1: [
    'Well done! You got it right!',
    'Amazing work, little explorer!',
    'Fantastic counting and thinking!',
    'Brilliant! You earned a shining star!',
    "You're learning so much!",
    'Super job! You nailed it!'
  ],
  2: [
    'Awesome job! You got it right!',
    'Brilliant work! Keep building your skills!',
    'Spot on! You are growing so confident!',
    'Well done! That was sharp thinking!',
    "You're doing wonderfully!"
  ],
  3: [
    'Excellent answer! You understood that clearly!',
    'Brilliant problem-solving!',
    'Well done — great reasoning!',
    'You got it right! Keep going!',
    'Fantastic work, explorer!'
  ],
  4: [
    'Correct! Strong Grade 4 reasoning!',
    'Well worked out — spot on!',
    'Excellent accuracy! Keep up the momentum!',
    'Great job applying what you learned!'
  ],
  5: [
    'Spot on! Excellent multi-step thinking!',
    'Correct — sharp Grade 5 mastery!',
    'Well done! Clear and accurate answer!',
    'Great work! Ready for the next challenge!'
  ]
};

const RETRY_MESSAGES = [
  "Good try! Let's work it out together.",
  'Almost! Have another careful look.',
  "Nice effort! Let's try that one again.",
  'So close! Check the helpful clue below and try once more.'
];

const EXPLAIN_AFTER_RETRY_MESSAGES = [
  "Great effort trying! Here is how it works so you'll get it next time:",
  "Good try! Let's look at the answer together and keep going:",
  'Nice perseverance! Read this quick explanation, then tap Next:'
];

const CELEBRATION_STYLES = ['star-burst', 'confetti-pop', 'sparkle-wave', 'trophy-bounce'];

let _schemaReady = false;
let _seededVersion = null;
let _txDepth = 0;

function runInTx(db, fn) {
  const spName = `sp_ple_${++_txDepth}`;
  const isNested = _txDepth > 1;
  db.exec(isNested ? `SAVEPOINT ${spName}` : 'BEGIN IMMEDIATE');
  try {
    const out = fn();
    db.exec(isNested ? `RELEASE SAVEPOINT ${spName}` : 'COMMIT');
    return out;
  } catch (err) {
    try { db.exec(isNested ? `ROLLBACK TO SAVEPOINT ${spName}; RELEASE SAVEPOINT ${spName}` : 'ROLLBACK'); } catch (_e) {}
    throw err;
  } finally {
    _txDepth = Math.max(0, _txDepth - 1);
  }
}

function ensurePrimaryEngineSchema() {
  if (_schemaReady) return;
  const db = assessmentDb.getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS primary_questions (
      id TEXT PRIMARY KEY,
      grade TEXT NOT NULL,
      grade_num INTEGER NOT NULL,
      subject_key TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      topic TEXT NOT NULL,
      topic_slug TEXT NOT NULL,
      learning_objective TEXT,
      kicd_ref TEXT,
      difficulty TEXT NOT NULL DEFAULT 'foundation',
      question_type TEXT NOT NULL,
      prompt TEXT NOT NULL,
      visual_json TEXT,
      payload_json TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      hint TEXT,
      explanation TEXT NOT NULL,
      xp_value INTEGER NOT NULL DEFAULT 5,
      star_weight INTEGER NOT NULL DEFAULT 1,
      active INTEGER NOT NULL DEFAULT 1,
      updated_at_ms INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_pq_grade_subj_active
      ON primary_questions(grade_num, subject_key, active, difficulty, topic_slug);
    CREATE INDEX IF NOT EXISTS idx_pq_grade_topic
      ON primary_questions(grade_num, subject_key, topic_slug, active);

    CREATE TABLE IF NOT EXISTS primary_student_q_history (
      student_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      grade_num INTEGER NOT NULL,
      subject_key TEXT NOT NULL,
      topic_slug TEXT NOT NULL,
      seen_count INTEGER NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      consecutive_correct INTEGER NOT NULL DEFAULT 0,
      mastery_state TEXT NOT NULL DEFAULT 'unseen',
      last_seen_at_ms INTEGER NOT NULL DEFAULT 0,
      next_review_at_ms INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (student_id, question_id)
    );

    CREATE INDEX IF NOT EXISTS idx_psqh_student_subj_state
      ON primary_student_q_history(student_id, grade_num, subject_key, mastery_state);
    CREATE INDEX IF NOT EXISTS idx_psqh_student_review
      ON primary_student_q_history(student_id, next_review_at_ms);

    CREATE TABLE IF NOT EXISTS primary_activity_sessions (
      session_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      grade_num INTEGER NOT NULL,
      subject_key TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      category TEXT NOT NULL,
      topic_slug TEXT,
      activity_key TEXT NOT NULL,
      scope_key TEXT NOT NULL,
      title TEXT NOT NULL,
      question_ids_json TEXT NOT NULL,
      answers_json TEXT NOT NULL DEFAULT '{}',
      current_index INTEGER NOT NULL DEFAULT 0,
      total_questions INTEGER NOT NULL,
      correct_count INTEGER NOT NULL DEFAULT 0,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'in_progress',
      rewards_awarded INTEGER NOT NULL DEFAULT 0,
      xp_awarded INTEGER NOT NULL DEFAULT 0,
      stars_awarded INTEGER NOT NULL DEFAULT 0,
      started_at_ms INTEGER NOT NULL,
      updated_at_ms INTEGER NOT NULL,
      completed_at_ms INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_pas_student_status
      ON primary_activity_sessions(student_id, status, updated_at_ms DESC);
    CREATE INDEX IF NOT EXISTS idx_pas_student_scope
      ON primary_activity_sessions(student_id, scope_key, status);

    CREATE TABLE IF NOT EXISTS primary_activity_cooldowns (
      student_id TEXT NOT NULL,
      scope_key TEXT NOT NULL,
      grade_num INTEGER NOT NULL,
      subject_key TEXT NOT NULL,
      activity_key TEXT NOT NULL,
      title TEXT,
      completed_at TEXT NOT NULL,
      completed_at_ms INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      expires_at_ms INTEGER NOT NULL,
      last_session_id TEXT,
      last_score_pct INTEGER DEFAULT 0,
      PRIMARY KEY (student_id, scope_key)
    );

    CREATE INDEX IF NOT EXISTS idx_pac_student_exp
      ON primary_activity_cooldowns(student_id, expires_at_ms);
  `);

  // Safe, idempotent additive column migrations (preserves 100% of existing student records)
  const safeAlter = (sql) => { try { db.exec(sql); } catch (_e) {} };
  safeAlter(`ALTER TABLE primary_questions ADD COLUMN variant_group TEXT`);
  safeAlter(`ALTER TABLE primary_student_q_history ADD COLUMN learning_objective TEXT`);
  safeAlter(`ALTER TABLE primary_student_q_history ADD COLUMN variant_group TEXT`);
  safeAlter(`ALTER TABLE primary_student_q_history ADD COLUMN variant_id TEXT`);
  safeAlter(`ALTER TABLE primary_student_q_history ADD COLUMN first_presented_at_ms INTEGER NOT NULL DEFAULT 0`);
  safeAlter(`ALTER TABLE primary_student_q_history ADD COLUMN completed_at_ms INTEGER NOT NULL DEFAULT 0`);
  safeAlter(`ALTER TABLE primary_student_q_history ADD COLUMN attempt_count INTEGER NOT NULL DEFAULT 0`);
  safeAlter(`ALTER TABLE primary_student_q_history ADD COLUMN last_result TEXT`);
  safeAlter(`ALTER TABLE primary_student_q_history ADD COLUMN last_mode TEXT NOT NULL DEFAULT 'normal'`);
  safeAlter(`ALTER TABLE primary_student_q_history ADD COLUMN mastered INTEGER NOT NULL DEFAULT 0`);
  safeAlter(`ALTER TABLE primary_activity_sessions ADD COLUMN draft_state_json TEXT`);
  safeAlter(`ALTER TABLE primary_activity_sessions ADD COLUMN mode TEXT NOT NULL DEFAULT 'normal'`);
  safeAlter(`ALTER TABLE primary_activity_sessions ADD COLUMN notice_text TEXT`);
  safeAlter(`ALTER TABLE primary_activity_cooldowns ADD COLUMN completion_attempts INTEGER NOT NULL DEFAULT 1`);
  safeAlter(`ALTER TABLE primary_activity_cooldowns ADD COLUMN reward_claims INTEGER NOT NULL DEFAULT 1`);

  _schemaReady = true;
}

function formatRemainingCountdown(remainingMs) {
  const safeMs = Math.max(0, Number(remainingMs) || 0);
  const totalSec = Math.ceil(safeMs / 1000);
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const shortStr = hours > 0 ? `${hours}h ${String(mins).padStart(2, '0')}m` : `${mins}m ${String(secs).padStart(2, '0')}s`;
  const detailedStr = `${hours}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  return { hours, mins, secs, shortStr, detailedStr };
}

/**
 * Seeds the central validated question bank into SQLite idempotently in a single fast transaction.
 * Supports adding new questions cleanly in future without ever breaking existing student history!
 */
function syncQuestionBankToSqlite(force = false) {
  ensurePrimaryEngineSchema();
  const bank = pqb.getValidatedCentralQuestionBank();
  const versionSig = `${bank.length}:${bank[0]?.id || ''}:${bank[bank.length - 1]?.id || ''}`;
  if (!force && _seededVersion === versionSig) {
    return { totalInBank: bank.length, synced: false };
  }

  const db = assessmentDb.getDb();
  const nowMs = Date.now();
  const upsert = db.prepare(`
    INSERT INTO primary_questions (
      id, grade, grade_num, subject_key, subject_name, topic, topic_slug,
      learning_objective, kicd_ref, difficulty, question_type, variant_group, prompt,
      visual_json, payload_json, correct_answer, hint, explanation,
      xp_value, star_weight, active, updated_at_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT(id) DO UPDATE SET
      grade = excluded.grade,
      grade_num = excluded.grade_num,
      subject_key = excluded.subject_key,
      subject_name = excluded.subject_name,
      topic = excluded.topic,
      topic_slug = excluded.topic_slug,
      learning_objective = excluded.learning_objective,
      kicd_ref = excluded.kicd_ref,
      difficulty = excluded.difficulty,
      question_type = excluded.question_type,
      variant_group = excluded.variant_group,
      prompt = excluded.prompt,
      visual_json = excluded.visual_json,
      payload_json = excluded.payload_json,
      correct_answer = excluded.correct_answer,
      hint = excluded.hint,
      explanation = excluded.explanation,
      xp_value = excluded.xp_value,
      star_weight = excluded.star_weight,
      active = 1,
      updated_at_ms = excluded.updated_at_ms
  `);

  runInTx(db, () => {
    for (const q of bank) {
      upsert.run(
        q.id, q.grade, q.gradeNum, q.subjectKey, q.subjectName, q.topic, q.topicSlug,
        q.learningObjective || '', q.kicdRef || '', q.difficulty || 'foundation',
        q.questionType, q.variantGroup || `vg-${q.gradeNum}-${q.topicSlug}-${q.questionType}`,
        q.prompt, q.visual ? JSON.stringify(q.visual) : null,
        JSON.stringify(q.payload || {}), String(q.correctAnswer),
        q.hint || '', q.explanation || '', Number(q.xpValue || 5), Number(q.starWeight || 1),
        nowMs
      );
    }
  });
  _seededVersion = versionSig;
  return { totalInBank: bank.length, synced: true };
}

function normalizeStudentId(studentId) {
  return String(studentId || '').trim().toLowerCase();
}

function buildScopeKey(gradeNum, subjectKey, activityKey) {
  return `g${gradeNum}:${String(subjectKey || '').toLowerCase()}:${pqb.slugify(activityKey || 'adventure')}`;
}

function hydrateQuestionRow(row, includeSolution = false) {
  if (!row) return null;
  let visual = null;
  let payload = {};
  try { visual = row.visual_json ? JSON.parse(row.visual_json) : null; } catch (_e) {}
  try { payload = row.payload_json ? JSON.parse(row.payload_json) : {}; } catch (_e) {}

  // Build safe client payload (NEVER expose correct answers before submission!)
  const clientPayload = { ...payload };
  if (!includeSolution) {
    if (row.question_type === 'number-sequence') {
      delete clientPayload.answers;
    } else if (row.question_type === 'sorting' && Array.isArray(clientPayload.items)) {
      clientPayload.items = clientPayload.items.map(it => ({
        id: it.id,
        label: it.label,
        visualKind: it.visualKind || null
      }));
      if (Array.isArray(clientPayload.buckets)) {
        clientPayload.buckets = clientPayload.buckets.map(b => ({
          id: b.id,
          label: b.label,
          visualKind: b.visualKind || null,
          subtitle: b.subtitle || ''
        }));
      }
    } else if (row.question_type === 'matching' && Array.isArray(clientPayload.pairs)) {
      const lefts = clientPayload.pairs.map((p, idx) => ({
        idx,
        text: p.left,
        visualKind: p.leftVisual || null
      }));
      // Deterministic rotated right list so left[i] !== right[i]
      const rights = clientPayload.pairs.map((p, idx) => ({
        text: p.right,
        visualKind: p.rightVisual || null,
        origIdx: idx
      }));
      if (rights.length > 1) {
        const first = rights.shift();
        rights.push(first);
      }
      clientPayload.leftItems = lefts;
      clientPayload.rightItems = rights.map(r => r.text);
      clientPayload.rightVisualItems = rights.map(r => ({ text: r.text, visualKind: r.visualKind || null }));
      delete clientPayload.pairs;
    } else if (row.question_type === 'word-builder') {
      clientPayload.wordLength = String(payload.targetWord || '').length;
      delete clientPayload.targetWord;
    } else if (row.question_type === 'ordering') {
      delete clientPayload.correctOrder;
    } else if (row.question_type === 'short-answer') {
      delete clientPayload.acceptedAnswers;
    }
  }

  const out = {
    id: row.id,
    grade: row.grade,
    gradeNum: row.grade_num,
    subjectKey: row.subject_key,
    subjectName: row.subject_name,
    topic: row.topic,
    topicSlug: row.topic_slug,
    learningObjective: row.learning_objective,
    kicdRef: row.kicd_ref,
    difficulty: row.difficulty,
    questionType: row.question_type,
    variantGroup: row.variant_group || null,
    prompt: row.prompt,
    passage: payload.passage || null,
    visual,
    payload: clientPayload,
    hint: row.hint || '',
    xpValue: row.xp_value,
    starWeight: row.star_weight
  };

  if (includeSolution) {
    out.correctAnswer = row.correct_answer;
    out.explanation = row.explanation;
    out.fullPayload = payload;
  }
  return out;
}

/**
 * Evaluates a child's submitted answer server-side across ALL 8 interactive question types.
 */
function evaluateAnswerServerSide(questionRow, submittedAnswer) {
  const type = questionRow.question_type;
  let payload = {};
  try { payload = JSON.parse(questionRow.payload_json || '{}'); } catch (_e) {}

  if (type === 'visual-counter') {
    const target = Number(payload.targetCount);
    const count = Number(typeof submittedAnswer === 'object' && submittedAnswer !== null ? submittedAnswer.count : submittedAnswer);
    const ok = Number.isFinite(count) && count === target;
    let customHint = questionRow.hint;
    if (!ok && Number.isFinite(count)) {
      if (count < target) customHint = `You have ${count} in the basket right now — tap ${target - count} more to reach ${target}!`;
      else customHint = `You have ${count} in the basket — that is ${count - target} too many! Tap inside the basket to take ${count - target} back out.`;
    }
    return { isCorrect: ok, customHint, displayAnswer: `${target} ${payload.itemPlural || payload.itemLabel || 'items'}` };
  }

  if (type === 'picture-select' || type === 'mcq' || type === 'picture-reading' || type === 'puzzle') {
    const normSub = String(submittedAnswer ?? '').trim().toLowerCase();
    const normAns = String(questionRow.correct_answer ?? '').trim().toLowerCase();
    return { isCorrect: normSub.length > 0 && normSub === normAns, displayAnswer: questionRow.correct_answer };
  }

  if (type === 'true-false') {
    const normBool = (v) => {
      const s = String(v ?? '').trim().toLowerCase();
      if (['true', 't', 'kweli', 'yes'].includes(s)) return 'true';
      if (['false', 'f', 'si kweli', 'no'].includes(s)) return 'false';
      return s;
    };
    const sub = normBool(submittedAnswer);
    const ans = normBool(questionRow.correct_answer);
    return { isCorrect: sub.length > 0 && sub === ans, displayAnswer: ans === 'true' ? 'True' : 'False' };
  }

  if (type === 'ordering') {
    const expected = Array.isArray(payload.correctOrder) ? payload.correctOrder : [];
    const given = Array.isArray(submittedAnswer) ? submittedAnswer : [];
    const ok = expected.length > 0 && given.length === expected.length &&
      expected.every((val, i) => String(given[i] ?? '').trim().toLowerCase() === String(val).trim().toLowerCase());
    return { isCorrect: ok, displayAnswer: expected.join(' → ') };
  }

  if (type === 'short-answer') {
    const norm = (v) => String(v ?? '').trim().toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ');
    const sub = norm(submittedAnswer);
    const accepted = Array.isArray(payload.acceptedAnswers)
      ? payload.acceptedAnswers.map(norm)
      : [norm(questionRow.correct_answer)];
    if (!accepted.includes(norm(questionRow.correct_answer))) accepted.push(norm(questionRow.correct_answer));
    const ok = sub.length > 0 && accepted.includes(sub);
    return { isCorrect: ok, displayAnswer: questionRow.correct_answer };
  }

  if (type === 'word-builder') {
    const sub = String(submittedAnswer ?? '').trim().toUpperCase();
    const target = String(payload.targetWord || questionRow.correct_answer || '').trim().toUpperCase();
    return { isCorrect: sub.length > 0 && sub === target, displayAnswer: target };
  }

  if (type === 'number-sequence') {
    const expected = payload.answers || {};
    const given = (submittedAnswer && typeof submittedAnswer === 'object') ? submittedAnswer : {};
    const keys = Object.keys(expected);
    const ok = keys.length > 0 && keys.every(k => String(given[k] ?? '').trim() === String(expected[k]).trim());
    const fullSeq = (payload.sequence || []).map((v, i) => v === null ? expected[i] : v).join(', ');
    return { isCorrect: ok, displayAnswer: fullSeq };
  }

  if (type === 'matching') {
    const pairs = Array.isArray(payload.pairs) ? payload.pairs : [];
    const given = (submittedAnswer && typeof submittedAnswer === 'object') ? submittedAnswer : {};
    const ok = pairs.length > 0 && pairs.every((p, idx) => String(given[idx] ?? '').trim().toLowerCase() === String(p.right).trim().toLowerCase());
    return { isCorrect: ok, displayAnswer: pairs.map(p => `${p.left} → ${p.right}`).join(' • ') };
  }

  if (type === 'sorting') {
    const items = Array.isArray(payload.items) ? payload.items : [];
    const given = (submittedAnswer && typeof submittedAnswer === 'object') ? submittedAnswer : {};
    const ok = items.length > 0 && items.every(it => String(given[it.id] ?? '').trim() === String(it.bucket).trim());
    return { isCorrect: ok, displayAnswer: items.map(it => `${it.label} (${it.bucket})`).join(', ') };
  }

  return {
    isCorrect: String(submittedAnswer ?? '').trim().toLowerCase() === String(questionRow.correct_answer ?? '').trim().toLowerCase(),
    displayAnswer: questionRow.correct_answer
  };
}

/**
 * Checks authoritative server-side 24-hour cooldown for a specific scope.
 */
function getCooldownStatus(studentId, scopeKey, nowMsOverride = null) {
  ensurePrimaryEngineSchema();
  const sId = normalizeStudentId(studentId);
  const nowMs = Number.isFinite(nowMsOverride) ? nowMsOverride : Date.now();
  const row = assessmentDb.getDb().prepare(`
    SELECT * FROM primary_activity_cooldowns WHERE student_id = ? AND scope_key = ?
  `).get(sId, scopeKey);

  if (!row) {
    return {
      active: false,
      scopeKey,
      serverNowMs: nowMs,
      serverNowUtc: new Date(nowMs).toISOString(),
      message: null,
      expiresAt: null,
      expiresAtMs: null,
      remainingMs: 0,
      countdownShort: null,
      countdownDetailed: null,
      completionAttempts: 0,
      rewardClaims: 0
    };
  }
  const active = nowMs < Number(row.expires_at_ms);
  const remainingMs = active ? Math.max(0, Number(row.expires_at_ms) - nowMs) : 0;
  const cdFmt = formatRemainingCountdown(remainingMs);
  return {
    active,
    scopeKey,
    title: row.title || null,
    serverNowMs: nowMs,
    serverNowUtc: new Date(nowMs).toISOString(),
    completedAt: row.completed_at,
    completedAtMs: row.completed_at_ms,
    expiresAt: row.expires_at,
    expiresAtMs: row.expires_at_ms,
    remainingMs,
    countdownShort: active ? cdFmt.shortStr : null,
    countdownDetailed: active ? cdFmt.detailedStr : null,
    completionAttempts: Number(row.completion_attempts || 1),
    rewardClaims: Number(row.reward_claims || 1),
    lastScorePct: row.last_score_pct,
    message: active
      ? `Great work! Your next adventure is ready in ${cdFmt.shortStr}.`
      : null
  };
}

function getAllActiveCooldowns(studentId, gradeNum = null, nowMsOverride = null) {
  ensurePrimaryEngineSchema();
  const sId = normalizeStudentId(studentId);
  const nowMs = Number.isFinite(nowMsOverride) ? nowMsOverride : Date.now();
  const rows = gradeNum
    ? assessmentDb.getDb().prepare(`
        SELECT * FROM primary_activity_cooldowns
        WHERE student_id = ? AND grade_num = ? AND expires_at_ms > ?
      `).all(sId, Number(gradeNum), nowMs)
    : assessmentDb.getDb().prepare(`
        SELECT * FROM primary_activity_cooldowns
        WHERE student_id = ? AND expires_at_ms > ?
      `).all(sId, nowMs);

  const map = {};
  for (const r of rows) {
    const remainingMs = Math.max(0, Number(r.expires_at_ms) - nowMs);
    const cdFmt = formatRemainingCountdown(remainingMs);
    map[r.scope_key] = {
      active: true,
      scopeKey: r.scope_key,
      subjectKey: r.subject_key,
      activityKey: r.activity_key,
      title: r.title,
      serverNowMs: nowMs,
      completedAt: r.completed_at,
      completedAtMs: r.completed_at_ms,
      expiresAt: r.expires_at,
      expiresAtMs: r.expires_at_ms,
      remainingMs,
      countdownShort: cdFmt.shortStr,
      countdownDetailed: cdFmt.detailedStr,
      completionAttempts: Number(r.completion_attempts || 1),
      rewardClaims: Number(r.reward_claims || 1),
      lastScorePct: r.last_score_pct,
      message: `Great work! Your next adventure is ready in ${cdFmt.shortStr}.`
    };
  }
  return map;
}

/**
 * Records first_presented_at_ms when a question is first shown to a student without marking it completed.
 * Guarantees full history auditability (first_presented_at vs completed_at).
 */
function recordQuestionPresented(studentId, questionId, mode = 'normal', nowMs = Date.now()) {
  if (!studentId || !questionId) return;
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const qRow = db.prepare(`SELECT id, grade_num, subject_key, topic_slug, learning_objective, variant_group FROM primary_questions WHERE id = ?`).get(questionId);
  if (!qRow) return;
  const existing = db.prepare(`SELECT first_presented_at_ms FROM primary_student_q_history WHERE student_id = ? AND question_id = ?`).get(sId, questionId);
  if (existing) {
    if (!existing.first_presented_at_ms || existing.first_presented_at_ms === 0) {
      db.prepare(`UPDATE primary_student_q_history SET first_presented_at_ms = ? WHERE student_id = ? AND question_id = ?`)
        .run(nowMs, sId, questionId);
    }
    return;
  }
  db.prepare(`
    INSERT INTO primary_student_q_history (
      student_id, question_id, grade_num, subject_key, topic_slug,
      learning_objective, variant_group, variant_id,
      seen_count, correct_count, wrong_count, consecutive_correct,
      mastery_state, last_seen_at_ms, next_review_at_ms,
      first_presented_at_ms, completed_at_ms, attempt_count, last_result, last_mode, mastered
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, 'unseen', 0, 0, ?, 0, 0, NULL, ?, 0)
  `).run(
    sId, qRow.id, qRow.grade_num, qRow.subject_key, qRow.topic_slug,
    qRow.learning_objective || '', qRow.variant_group || '', qRow.variant_group || qRow.id,
    nowMs, mode === 'revision' ? 'revision' : 'normal'
  );
}

/**
 * Selects a well-paced, richly varied, strictly non-repeating sequence of questions using indexed SQLite queries:
 *   - NORMAL LEARNING (`learn-new`, `adventure`, `challenge`, `discover`):
 *       STRICTLY EXCLUDES all previously completed questions (`seen_count > 0` or `completed_at_ms > 0`)
 *       AND equivalent completed variant groups. Never silently repeats completed questions!
 *       If the topic is exhausted, selects fresh unseen questions from other learning objectives in the subject;
 *       if the entire subject is exhausted, returns `{ exhausted: true, questionIds: [] }` so the caller
 *       explicitly offers Revision & Review or another Learning World.
 *   - REVISION & REVIEW (`remember`, `practise`, `revision`, `mistake-review`, `review`):
 *       Intentionally surfaces previously missed (`needs_review`), previously completed (`learning`/`mastered`),
 *       and alternative-variant reinforcement questions, clearly tagged `mode: 'revision'`.
 *   - INTERACTION VARIETY BALANCE:
 *       Caps drag-and-drop (`sorting` + `matching`) to at most 2 per 8–10q session (3 per 12–16q),
 *       forbids back-to-back drag-and-drop or back-to-back identical formats when alternatives exist,
 *       and encourages rich variety across counting, picture-select, true-false, ordering, reading, puzzles & MCQ.
 */
function selectAdaptiveQuestionIds(studentId, gradeNum, subjectKey, { category = 'adventure', topicSlug = null, scopeKey = null, targetCount = 8, nowMs = Date.now() } = {}) {
  syncQuestionBankToSqlite();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const mode = resolveLearningMode(category);

  // Pull ONLY matching grade + subject candidate rows via composite SQLite index (NEVER loads full bank!)
  let topicCandidates = [];
  if (topicSlug && topicSlug !== 'all') {
    topicCandidates = db.prepare(`
      SELECT id, difficulty, question_type, topic_slug, variant_group, learning_objective, visual_json
      FROM primary_questions
      WHERE grade_num = ? AND subject_key = ? AND topic_slug = ? AND active = 1
    `).all(gradeNum, subjectKey, topicSlug);
  }

  const subjectPool = db.prepare(`
    SELECT id, difficulty, question_type, topic_slug, variant_group, learning_objective, visual_json
    FROM primary_questions
    WHERE grade_num = ? AND subject_key = ? AND active = 1
  `).all(gradeNum, subjectKey);

  // Fetch this student's persistent history ONLY for this grade+subject via index
  const histRows = db.prepare(`
    SELECT question_id, seen_count, correct_count, wrong_count, consecutive_correct,
           mastery_state, last_seen_at_ms, next_review_at_ms, learning_objective,
           variant_group, completed_at_ms, last_result, last_mode, mastered
    FROM primary_student_q_history
    WHERE student_id = ? AND grade_num = ? AND subject_key = ?
  `).all(sId, gradeNum, subjectKey);
  const histMap = new Map(histRows.map(h => [h.question_id, h]));

  // Completed questions & equivalent variant groups (used for strict exclusion in Normal Learning!)
  const completedQuestionIds = new Set();
  const completedVariantGroups = new Set();
  for (const h of histRows) {
    if (Number(h.seen_count || 0) > 0 || Number(h.completed_at_ms || 0) > 0) {
      completedQuestionIds.add(h.question_id);
      if (h.variant_group) completedVariantGroups.add(h.variant_group);
    }
  }

  // Also check any questions finalized in currently in-progress normal sessions of this student
  const inProgRows = db.prepare(`
    SELECT answers_json FROM primary_activity_sessions
    WHERE student_id = ? AND grade_num = ? AND subject_key = ? AND status = 'in_progress'
  `).all(sId, gradeNum, subjectKey);
  for (const r of inProgRows) {
    try {
      const ans = JSON.parse(r.answers_json || '{}');
      for (const [qid, state] of Object.entries(ans)) {
        if (state && state.finalized) completedQuestionIds.add(qid);
      }
    } catch (_e) {}
  }

  // Identify learning objectives needing reinforcement via fresh alternative questions
  const weakObjectives = new Set(
    histRows.filter(h => (h.mastery_state === 'needs_review' || h.last_result === 'incorrect') && h.learning_objective).map(h => h.learning_objective)
  );

  // Build candidate pool according to STRICT mode separation
  let candidates = [];
  let expandedFromTopic = false;
  let notice = null;

  if (mode === 'normal') {
    const isFresh = (c) => !completedQuestionIds.has(c.id) && !(c.variant_group && completedVariantGroups.has(c.variant_group));
    const unseenTopic = topicCandidates.filter(isFresh);
    const unseenSubject = subjectPool.filter(isFresh);

    if (topicSlug && topicSlug !== 'all') {
      if (unseenTopic.length >= targetCount) {
        candidates = unseenTopic;
      } else if (unseenTopic.length > 0) {
        const have = new Set(unseenTopic.map(c => c.id));
        candidates = [...unseenTopic];
        for (const r of unseenSubject) {
          if (!have.has(r.id)) { candidates.push(r); have.add(r.id); }
        }
      } else if (unseenSubject.length > 0) {
        // Topic exhausted -> offer fresh unseen questions from other objectives in the same world!
        candidates = unseenSubject;
        expandedFromTopic = true;
        notice = 'You finished every fresh question in that stop! Here are brand-new questions from another part of this learning world.';
      } else {
        // Entire subject exhausted in Normal Learning -> NEVER silently repeat!
        return {
          questionIds: [],
          mode: 'normal',
          exhausted: true,
          expandedFromTopic: false,
          notice: null,
          completedCount: completedQuestionIds.size,
          totalInSubject: subjectPool.length
        };
      }
    } else {
      if (unseenSubject.length === 0) {
        return {
          questionIds: [],
          mode: 'normal',
          exhausted: true,
          expandedFromTopic: false,
          notice: null,
          completedCount: completedQuestionIds.size,
          totalInSubject: subjectPool.length
        };
      }
      candidates = unseenSubject;
    }
  } else {
    // REVISION & REVIEW MODE: intentionally allows previously completed/missed questions + reinforcement variants!
    if (topicCandidates.length > 0) {
      const have = new Set(topicCandidates.map(c => c.id));
      candidates = [...topicCandidates];
      if (candidates.length < targetCount * 2) {
        for (const r of subjectPool) {
          if (!have.has(r.id)) { candidates.push(r); have.add(r.id); }
        }
      }
    } else {
      candidates = subjectPool;
    }
  }

  // Grade-scaled balanced format preference weights (NO runaway drag-and-drop bias!)
  const formatWeight = (qType, hasVisual) => {
    if (gradeNum === 1) {
      if (qType === 'short-answer') return -180; // Never force difficult typing in Grade 1!
      if (qType === 'visual-counter' || qType === 'picture-select') return 62;
      if (qType === 'true-false' || qType === 'puzzle' || qType === 'picture-reading') return 56;
      if (qType === 'number-sequence' || qType === 'ordering' || qType === 'word-builder') return 52;
      if (qType === 'sorting' || qType === 'matching') return 44; // Balanced, never dominates!
      return hasVisual ? 54 : 34;
    }
    if (gradeNum === 2) {
      if (qType === 'short-answer') return -25;
      if (qType === 'visual-counter' || qType === 'picture-select' || qType === 'picture-reading') return 56;
      if (qType === 'true-false' || qType === 'ordering' || qType === 'number-sequence' || qType === 'puzzle' || qType === 'word-builder') return 54;
      if (qType === 'sorting' || qType === 'matching') return 42;
      return hasVisual ? 50 : 34;
    }
    // Grades 3–5: balanced progression with puzzles, reading, ordering, true-false, sequences, short-answer & capped drag-and-drop
    if (qType === 'picture-reading' || qType === 'puzzle' || qType === 'ordering' || qType === 'true-false') return 56;
    if (qType === 'number-sequence' || qType === 'picture-select' || qType === 'word-builder') return 52;
    if (qType === 'short-answer') return gradeNum >= 4 ? 48 : 40;
    if (qType === 'sorting' || qType === 'matching') return 40;
    return hasVisual ? 48 : 34;
  };

  // Score every eligible candidate
  const scored = candidates.map((c, idx) => {
    const h = histMap.get(c.id) || null;
    const isTopicMatch = topicSlug && topicSlug !== 'all' && c.topic_slug === topicSlug;
    let priority = 0;

    if (isTopicMatch) priority += 420;

    if (mode === 'normal') {
      // All candidates are guaranteed unseen! Boost fresh alternative questions for weak objectives.
      priority += 300;
      if (c.learning_objective && weakObjectives.has(c.learning_objective)) {
        priority += 130;
      }
    } else {
      // Revision & Review mode: prioritize previously missed -> previously seen -> alternative reinforcement on weak objectives -> other
      const isCompleted = h && (Number(h.seen_count || 0) > 0 || Number(h.completed_at_ms || 0) > 0);
      if (isCompleted && (h.mastery_state === 'needs_review' || h.last_result === 'incorrect')) {
        priority += 460;
      } else if (isCompleted && h.mastery_state === 'learning') {
        priority += 360;
      } else if (isCompleted) {
        // Previously mastered -> older ones reviewed first!
        const ageHours = Math.min(240, Math.floor((nowMs - (h.last_seen_at_ms || 0)) / 3600000));
        priority += 290 + Math.min(60, ageHours);
      } else if (c.learning_objective && weakObjectives.has(c.learning_objective)) {
        // Fresh alternative variant on a learning objective the student missed earlier!
        priority += 380;
      } else {
        priority += 120;
      }
    }

    // Difficulty weighting
    if (category === 'challenge' && c.difficulty === 'challenge') priority += 110;
    if (category === 'challenge' && c.difficulty === 'developing') priority += 55;
    if ((category === 'learn-new' || category === 'adventure') && c.difficulty === 'foundation') priority += 35;

    // Balanced format weighting
    priority += formatWeight(c.question_type, Boolean(c.visual_json));

    // Deterministic variety tie-breaker
    const hashByte = crypto.createHash('sha1').update(`${sId}:${c.id}:${Math.floor(nowMs / 60000)}:${completedQuestionIds.size}`).digest()[0];
    priority += (hashByte / 255) * 16 - (idx * 0.001);

    return { ...c, priority, isDrag: c.question_type === 'sorting' || c.question_type === 'matching' };
  });

  scored.sort((a, b) => b.priority - a.priority);

  // INTERACTION VARIETY BALANCER:
  //   - Caps drag-and-drop (`sorting` + `matching`) to max 2 (for <=10q) or max 3 (for >10q) when non-drag exists
  //   - Forbids back-to-back drag-and-drop AND back-to-back identical types when alternatives exist
  //   - Maximises distinct question formats per session!
  const desiredCount = Math.min(targetCount, scored.length);
  const maxDragPerSession = desiredCount <= 10 ? 2 : 3;
  const maxPerType = Math.max(2, Math.ceil(desiredCount * 0.4));
  const picked = [];
  const usedVariantsInSession = new Set();
  const typeCounts = {};
  let dragCount = 0;
  const remaining = [...scored];

  while (picked.length < desiredCount && remaining.length > 0) {
    const prev = picked.length > 0 ? picked[picked.length - 1] : null;
    const prevType = prev ? prev.question_type : null;
    const prevWasDrag = prev ? prev.isDrag : false;

    // Pass 1: Brand-new unused format in this session + respects drag cap + no duplicate variant
    let pickIdx = remaining.findIndex(r =>
      (!r.variant_group || !usedVariantsInSession.has(r.variant_group)) &&
      (!r.isDrag || (dragCount < maxDragPerSession && !prevWasDrag)) &&
      !typeCounts[r.question_type] &&
      (!prevType || r.question_type !== prevType)
    );
    // Pass 2: Different from previous type + respects drag cap & per-type cap + no duplicate variant
    if (pickIdx < 0) {
      pickIdx = remaining.findIndex(r =>
        (!r.variant_group || !usedVariantsInSession.has(r.variant_group)) &&
        (!r.isDrag || (dragCount < maxDragPerSession && !prevWasDrag)) &&
        ((typeCounts[r.question_type] || 0) < maxPerType) &&
        (!prevType || r.question_type !== prevType)
      );
    }
    // Pass 3: Respects drag cap + different from previous type
    if (pickIdx < 0) {
      pickIdx = remaining.findIndex(r =>
        (!r.isDrag || dragCount < maxDragPerSession) &&
        (!prevType || r.question_type !== prevType)
      );
    }
    // Pass 4: Prefer non-drag if drag cap reached
    if (pickIdx < 0 && dragCount >= maxDragPerSession) {
      pickIdx = remaining.findIndex(r => !r.isDrag);
    }
    // Pass 5: Any different from previous type, else highest priority remaining
    if (pickIdx < 0) {
      pickIdx = remaining.findIndex(r => !prevType || r.question_type !== prevType);
    }
    if (pickIdx < 0) pickIdx = 0;

    const chosen = remaining.splice(pickIdx, 1)[0];
    if (chosen.variant_group) usedVariantsInSession.add(chosen.variant_group);
    typeCounts[chosen.question_type] = (typeCounts[chosen.question_type] || 0) + 1;
    if (chosen.isDrag) dragCount += 1;
    picked.push(chosen);
  }

  return {
    questionIds: picked.map(p => p.id),
    mode,
    exhausted: false,
    expandedFromTopic,
    notice,
    typeCounts,
    dragCount
  };
}

function getQuestionsByIds(ids, includeSolution = false) {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const db = assessmentDb.getDb();
  const placeholders = ids.map(() => '?').join(',');
  const rows = db.prepare(`SELECT * FROM primary_questions WHERE id IN (${placeholders})`).all(...ids);
  const byId = new Map(rows.map(r => [r.id, r]));
  return ids.map(id => byId.get(id)).filter(Boolean).map(r => hydrateQuestionRow(r, includeSolution));
}

function formatSessionResponse(sessionRow, nowMs = Date.now()) {
  const qIds = JSON.parse(sessionRow.question_ids_json || '[]');
  const answers = JSON.parse(sessionRow.answers_json || '{}');
  let draftMap = {};
  try { draftMap = sessionRow.draft_state_json ? JSON.parse(sessionRow.draft_state_json) : {}; } catch (_e) {}
  const total = qIds.length;
  const idx = Math.min(Math.max(0, Number(sessionRow.current_index || 0)), Math.max(0, total - 1));
  const activeQId = qIds[idx] || null;
  const activeRow = activeQId
    ? assessmentDb.getDb().prepare(`SELECT * FROM primary_questions WHERE id = ?`).get(activeQId)
    : null;
  const currentAnswerState = activeQId ? (answers[activeQId] || null) : null;
  const currentDraftState = activeQId ? (draftMap[activeQId] || null) : null;
  const answeredCount = Object.values(answers).filter(a => a && a.finalized).length;

  const progressSteps = qIds.map((id, i) => {
    const a = answers[id];
    if (a && a.finalized) return a.isCorrect ? 'correct' : 'reviewed';
    if (i === idx) return 'active';
    return 'pending';
  });

  const effMode = sessionRow.mode || resolveLearningMode(sessionRow.category);
  const isRevision = effMode === 'revision';

  return {
    sessionId: sessionRow.session_id,
    gradeNum: sessionRow.grade_num,
    grade: `Grade ${sessionRow.grade_num}`,
    subjectKey: sessionRow.subject_key,
    subjectName: sessionRow.subject_name,
    category: sessionRow.category,
    mode: effMode,
    isRevision,
    modeLabel: isRevision ? 'Revision & Review' : 'New Learning',
    notice: sessionRow.notice_text || null,
    topicSlug: sessionRow.topic_slug,
    activityKey: sessionRow.activity_key,
    scopeKey: sessionRow.scope_key,
    title: sessionRow.title,
    status: sessionRow.status,
    currentIndex: idx,
    questionNumber: idx + 1,
    totalQuestions: total,
    answeredCount,
    correctCount: Number(sessionRow.correct_count || 0),
    wrongCount: Number(sessionRow.wrong_count || 0),
    allQuestionsAnswered: answeredCount >= total && total > 0,
    rewardsAwarded: Boolean(sessionRow.rewards_awarded),
    xpAwarded: Number(sessionRow.xp_awarded || 0),
    starsAwarded: Number(sessionRow.stars_awarded || 0),
    progressSteps,
    currentQuestion: activeRow ? hydrateQuestionRow(activeRow, Boolean(currentAnswerState && currentAnswerState.finalized)) : null,
    currentAnswerState,
    currentDraftState,
    serverNowMs: nowMs,
    serverTimeUtc: new Date(nowMs).toISOString()
  };
}

/**
 * Starts a new 1-question-at-a-time activity session OR resumes an existing in-progress session.
 * Enforces:
 *   - Authoritative server-side 24-hour cooldown strictly on the requested `scopeKey`
 *   - Strict separation between Normal Learning (zero silent repetition) and Revision & Review
 *   - Auto-advancing past an already-finalized question on resume so completed questions never reappear
 */
function startOrResumeSession(studentId, gradeNum, { subjectId = null, category = 'adventure', topicSlug = null, activityKey = null, title = null, forceNew = false, accountType = 'independent', connectedToSchool = false, nowMs = Date.now() } = {}) {
  syncQuestionBankToSqlite();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const gNum = Math.max(1, Math.min(5, Number(gradeNum) || 1));

  // Resolve target subject (for "discover" category, pick the child's least-explored KICD world!)
  let resolvedSub = null;
  if (category === 'discover' && !subjectId) {
    const worlds = pqb.getOfficialPrimarySubjectsForGrade(gNum);
    const counts = db.prepare(`
      SELECT subject_key, COUNT(*) AS cnt
      FROM primary_student_q_history
      WHERE student_id = ? AND grade_num = ? AND seen_count > 0
      GROUP BY subject_key
    `).all(sId, gNum);
    const cntMap = new Map(counts.map(c => [c.subject_key, Number(c.cnt)]));
    worlds.sort((a, b) => (cntMap.get(a.key) || 0) - (cntMap.get(b.key) || 0));
    resolvedSub = worlds[0];
  } else {
    resolvedSub = pqb.canonicalPrimarySubject(gNum, subjectId || `g${gNum}-maths`);
  }

  const effCategory = ALL_VALID_CATEGORIES.has(String(category || '').toLowerCase())
    ? String(category).toLowerCase()
    : 'adventure';
  const effMode = resolveLearningMode(effCategory);
  const effTopicSlug = topicSlug ? pqb.slugify(topicSlug) : null;
  const effActivityKey = pqb.slugify(activityKey || (effTopicSlug ? `${effCategory}-${effTopicSlug}` : `${effCategory}-set`));
  const scopeKey = buildScopeKey(gNum, resolvedSub.key, effActivityKey);

  // 1. Check authoritative server-side 24-hour cooldown for THIS specific activity set
  const cooldown = getCooldownStatus(sId, scopeKey, nowMs);
  if (cooldown.active) {
    return {
      success: false,
      code: 'COOLDOWN_ACTIVE',
      statusCode: 409,
      cooldown,
      message: cooldown.message,
      recommendations: getAdaptiveRecommendations(sId, gNum, { excludeScopeKey: scopeKey, nowMs })
    };
  }

  // 2. Resume an existing in-progress session for the same scope if available (unless forceNew)
  if (!forceNew) {
    const existing = db.prepare(`
      SELECT * FROM primary_activity_sessions
      WHERE student_id = ? AND scope_key = ? AND status = 'in_progress'
      ORDER BY updated_at_ms DESC LIMIT 1
    `).get(sId, scopeKey);
    if (existing) {
      // Auto-advance past an already-finalized question so returning NEVER shows a completed question again!
      const exQIds = JSON.parse(existing.question_ids_json || '[]');
      const exAns = JSON.parse(existing.answers_json || '{}');
      let curIdx = Number(existing.current_index || 0);
      if (effMode === 'normal' && exQIds.length > 0) {
        while (curIdx < exQIds.length - 1 && exAns[exQIds[curIdx]] && exAns[exQIds[curIdx]].finalized) {
          curIdx += 1;
        }
        if (curIdx !== Number(existing.current_index || 0)) {
          db.prepare(`UPDATE primary_activity_sessions SET current_index = ?, updated_at_ms = ? WHERE session_id = ?`)
            .run(curIdx, nowMs, existing.session_id);
          existing.current_index = curIdx;
          if (exQIds[curIdx]) recordQuestionPresented(sId, exQIds[curIdx], effMode, nowMs);
        }
      }
      return {
        success: true,
        resumed: true,
        session: formatSessionResponse(existing, nowMs)
      };
    }
  }

  // 3. Select grade-scaled, workload-balanced, richly varied, strictly non-repeating question sequence
  const isGuidedSchoolStudent = String(accountType || '').toLowerCase() === 'student' && Boolean(connectedToSchool);
  const lenTable = isGuidedSchoolStudent
    ? (CONNECTED_STUDENT_SESSION_LENGTHS[gNum] || CONNECTED_STUDENT_SESSION_LENGTHS[1])
    : (GRADE_SESSION_LENGTHS[gNum] || GRADE_SESSION_LENGTHS[1]);
  const targetCount = lenTable[effCategory] || (isGuidedSchoolStudent ? 5 : 8);
  const selection = selectAdaptiveQuestionIds(sId, gNum, resolvedSub.key, {
    category: effCategory,
    topicSlug: effTopicSlug,
    scopeKey,
    targetCount,
    nowMs
  });

  // Explicit exhaustion handling in Normal Learning: NEVER silently repeat completed questions!
  if (selection.exhausted) {
    return {
      success: false,
      statusCode: 200,
      code: 'ALL_QUESTIONS_COMPLETED',
      exhausted: true,
      subjectKey: resolvedSub.key,
      subjectName: resolvedSub.name,
      completedCount: selection.completedCount || 0,
      totalInSubject: selection.totalInSubject || 0,
      message: `Amazing! You have completed all fresh questions in ${resolvedSub.name}! You can start an explicitly labelled Revision & Review session or explore another learning world.`,
      suggestedRevision: {
        subjectId: resolvedSub.key,
        category: 'remember',
        activityKey: `revision-${pqb.slugify(resolvedSub.key)}`,
        title: `${resolvedSub.name} — Revision & Review`
      },
      recommendations: getAdaptiveRecommendations(sId, gNum, { excludeSubjectKey: resolvedSub.key, nowMs })
    };
  }

  const questionIds = selection.questionIds || [];
  if (questionIds.length === 0) {
    return { success: false, statusCode: 404, error: 'No questions available for this grade and learning world yet.' };
  }

  const catLabels = {
    'learn-new': 'Learn Something New',
    practise: 'Revision & Practice',
    challenge: 'Try a New Challenge',
    adventure: 'Learning Adventure',
    remember: 'Revision & Review',
    revision: 'Revision & Review',
    'mistake-review': 'Revision & Mistake Review',
    review: 'Revision & Review',
    discover: 'Discover Something Different'
  };
  const firstQ = db.prepare(`SELECT topic FROM primary_questions WHERE id = ?`).get(questionIds[0]);
  const sessionTitle = title || (effTopicSlug && firstQ?.topic ? firstQ.topic : `${resolvedSub.name} — ${catLabels[effCategory] || 'Learning Adventure'}`);
  const sessionId = `psess-${gNum}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

  db.prepare(`
    INSERT INTO primary_activity_sessions (
      session_id, student_id, grade_num, subject_key, subject_name,
      category, mode, notice_text, topic_slug, activity_key, scope_key, title,
      question_ids_json, answers_json, current_index, total_questions,
      correct_count, wrong_count, status, rewards_awarded,
      started_at_ms, updated_at_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', 0, ?, 0, 0, 'in_progress', 0, ?, ?)
  `).run(
    sessionId, sId, gNum, resolvedSub.key, resolvedSub.name,
    effCategory, effMode, selection.notice || null, effTopicSlug, effActivityKey, scopeKey, sessionTitle,
    JSON.stringify(questionIds), questionIds.length, nowMs, nowMs
  );

  // Record first_presented_at_ms for question #1 immediately (without marking it completed!)
  recordQuestionPresented(sId, questionIds[0], effMode, nowMs);

  const created = db.prepare(`SELECT * FROM primary_activity_sessions WHERE session_id = ?`).get(sessionId);
  return {
    success: true,
    resumed: false,
    session: formatSessionResponse(created, nowMs)
  };
}

function getSessionById(studentId, sessionId, nowMs = Date.now()) {
  ensurePrimaryEngineSchema();
  const sId = normalizeStudentId(studentId);
  const row = assessmentDb.getDb().prepare(`
    SELECT * FROM primary_activity_sessions WHERE session_id = ? AND student_id = ?
  `).get(sessionId, sId);
  if (!row) return null;
  return formatSessionResponse(row, nowMs);
}

/**
 * Checks the child's answer for the currently active question ONLY, updates persistent history,
 * and returns accurate, encouraging, varied feedback. Never awards completion rewards early!
 */
function submitSessionAnswer(studentId, sessionId, submittedAnswer, { nowMs = Date.now() } = {}) {
  ensurePrimaryEngineSchema();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);

  const row = db.prepare(`
    SELECT * FROM primary_activity_sessions WHERE session_id = ? AND student_id = ?
  `).get(sessionId, sId);
  if (!row) return { success: false, statusCode: 404, error: 'Activity session not found.' };
  if (row.status === 'completed') {
    return { success: false, statusCode: 409, code: 'SESSION_COMPLETED', error: 'This activity is already finished!' };
  }

  const qIds = JSON.parse(row.question_ids_json || '[]');
  const answers = JSON.parse(row.answers_json || '{}');
  const idx = Number(row.current_index || 0);
  const qId = qIds[idx];
  if (!qId) return { success: false, statusCode: 400, error: 'No active question found.' };

  // Prevent double submission on an already finalized question
  if (answers[qId] && answers[qId].finalized) {
    return {
      success: true,
      alreadyFinalized: true,
      feedback: answers[qId],
      session: formatSessionResponse(row, nowMs)
    };
  }

  const qRow = db.prepare(`SELECT * FROM primary_questions WHERE id = ?`).get(qId);
  if (!qRow) return { success: false, statusCode: 404, error: 'Question not found.' };

  const prev = answers[qId] || { attempts: 0 };
  const attempts = Number(prev.attempts || 0) + 1;
  const evalRes = evaluateAnswerServerSide(qRow, submittedAnswer);
  const gNum = Number(row.grade_num || 1);

  let feedback;
  if (evalRes.isCorrect) {
    const msgs = CORRECT_MESSAGES[gNum] || CORRECT_MESSAGES[1];
    const msg = msgs[(idx + attempts + row.correct_count) % msgs.length];
    const style = CELEBRATION_STYLES[(idx + row.correct_count) % CELEBRATION_STYLES.length];
    feedback = {
      isCorrect: true,
      finalized: true,
      allowRetry: false,
      canAdvance: true,
      attempts,
      celebrationStyle: style,
      encouragement: msg,
      explanation: qRow.explanation,
      correctAnswer: evalRes.displayAnswer,
      submittedAnswer,
      checkedAtMs: nowMs
    };
  } else if (attempts === 1) {
    // Try 1 miss: give warm encouragement + hint WITHOUT spoiling the answer!
    const msg = RETRY_MESSAGES[(idx + row.wrong_count) % RETRY_MESSAGES.length];
    feedback = {
      isCorrect: false,
      finalized: false,
      allowRetry: true,
      canAdvance: false,
      attempts,
      celebrationStyle: null,
      encouragement: msg,
      hint: evalRes.customHint || qRow.hint || 'Take another careful look and try once more!',
      explanation: null,
      correctAnswer: null,
      submittedAnswer,
      checkedAtMs: nowMs
    };
  } else {
    // Try 2+ miss: show kind worked explanation + unlock Next so learner learns and progresses cleanly
    const msg = EXPLAIN_AFTER_RETRY_MESSAGES[(idx + row.wrong_count) % EXPLAIN_AFTER_RETRY_MESSAGES.length];
    feedback = {
      isCorrect: false,
      finalized: true,
      allowRetry: false,
      canAdvance: true,
      attempts,
      celebrationStyle: null,
      encouragement: msg,
      hint: evalRes.customHint || qRow.hint || null,
      explanation: qRow.explanation,
      correctAnswer: evalRes.displayAnswer,
      submittedAnswer,
      checkedAtMs: nowMs
    };
  }

  answers[qId] = feedback;

  runInTx(db, () => {
    const finalizedList = Object.values(answers).filter(a => a && a.finalized);
    const correctCount = finalizedList.filter(a => a.isCorrect).length;
    const wrongCount = finalizedList.filter(a => !a.isCorrect).length;

    db.prepare(`
      UPDATE primary_activity_sessions
      SET answers_json = ?, correct_count = ?, wrong_count = ?, updated_at_ms = ?
      WHERE session_id = ? AND student_id = ?
    `).run(JSON.stringify(answers), correctCount, wrongCount, nowMs, sessionId, sId);

    // Update persistent per-student question history ONLY when question is finalized
    if (feedback.finalized) {
      const existingHist = db.prepare(`
        SELECT * FROM primary_student_q_history WHERE student_id = ? AND question_id = ?
      `).get(sId, qId);

      const effMode = row.mode || resolveLearningMode(row.category);
      const seen = (existingHist?.seen_count || 0) + 1;
      const corr = (existingHist?.correct_count || 0) + (feedback.isCorrect ? 1 : 0);
      const wrng = (existingHist?.wrong_count || 0) + (feedback.isCorrect ? 0 : 1);
      const totalAttempts = (existingHist?.attempt_count || 0) + attempts;
      const streak = feedback.isCorrect ? ((existingHist?.consecutive_correct || 0) + 1) : 0;
      const firstPresentedAt = (existingHist && Number(existingHist.first_presented_at_ms || 0) > 0)
        ? Number(existingHist.first_presented_at_ms)
        : (Number(row.started_at_ms || nowMs));
      const lastResult = feedback.isCorrect ? 'correct' : 'incorrect';

      let masteryState = 'learning';
      let nextReviewAtMs = nowMs + (24 * 3600 * 1000);
      if (!feedback.isCorrect) {
        masteryState = 'needs_review';
        nextReviewAtMs = nowMs + (6 * 3600 * 1000); // due for reinforcement sooner
      } else if (streak >= 2 || (corr >= 1 && wrng === 0 && attempts === 1)) {
        masteryState = 'mastered';
        nextReviewAtMs = nowMs + (7 * 24 * 3600 * 1000); // spaced review in 7 days
      }
      const masteredFlag = masteryState === 'mastered' ? 1 : 0;

      db.prepare(`
        INSERT INTO primary_student_q_history (
          student_id, question_id, grade_num, subject_key, topic_slug,
          learning_objective, variant_group, variant_id,
          seen_count, correct_count, wrong_count, consecutive_correct,
          mastery_state, last_seen_at_ms, next_review_at_ms,
          first_presented_at_ms, completed_at_ms, attempt_count, last_result, last_mode, mastered
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(student_id, question_id) DO UPDATE SET
          learning_objective = excluded.learning_objective,
          variant_group = excluded.variant_group,
          variant_id = excluded.variant_id,
          seen_count = excluded.seen_count,
          correct_count = excluded.correct_count,
          wrong_count = excluded.wrong_count,
          consecutive_correct = excluded.consecutive_correct,
          mastery_state = excluded.mastery_state,
          last_seen_at_ms = excluded.last_seen_at_ms,
          next_review_at_ms = excluded.next_review_at_ms,
          first_presented_at_ms = CASE WHEN primary_student_q_history.first_presented_at_ms > 0 THEN primary_student_q_history.first_presented_at_ms ELSE excluded.first_presented_at_ms END,
          completed_at_ms = excluded.completed_at_ms,
          attempt_count = excluded.attempt_count,
          last_result = excluded.last_result,
          last_mode = excluded.last_mode,
          mastered = excluded.mastered
      `).run(
        sId, qId, qRow.grade_num, qRow.subject_key, qRow.topic_slug,
        qRow.learning_objective || '', qRow.variant_group || '', qRow.variant_group || qId,
        seen, corr, wrng, streak, masteryState, nowMs, nextReviewAtMs,
        firstPresentedAt, nowMs, totalAttempts, lastResult, effMode, masteredFlag
      );
    }
  });

  const updated = db.prepare(`SELECT * FROM primary_activity_sessions WHERE session_id = ?`).get(sessionId);
  return {
    success: true,
    feedback,
    session: formatSessionResponse(updated, nowMs)
  };
}

/**
 * Advances to the next single question ONLY after the current question is finalized (prevents skipping!).
 */
function advanceSession(studentId, sessionId, { nowMs = Date.now() } = {}) {
  ensurePrimaryEngineSchema();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const row = db.prepare(`
    SELECT * FROM primary_activity_sessions WHERE session_id = ? AND student_id = ?
  `).get(sessionId, sId);
  if (!row) return { success: false, statusCode: 404, error: 'Activity session not found.' };
  if (row.status === 'completed') {
    return { success: true, readyToComplete: true, alreadyCompleted: true, session: formatSessionResponse(row, nowMs) };
  }

  const qIds = JSON.parse(row.question_ids_json || '[]');
  const answers = JSON.parse(row.answers_json || '{}');
  const idx = Number(row.current_index || 0);
  const currentQId = qIds[idx];
  const curAns = answers[currentQId];

  if (!curAns || !curAns.finalized) {
    return {
      success: false,
      statusCode: 400,
      code: 'ANSWER_REQUIRED',
      error: 'Please check your answer on this question before moving to the next one!'
    };
  }

  if (idx >= qIds.length - 1) {
    return {
      success: true,
      readyToComplete: true,
      session: formatSessionResponse(row, nowMs)
    };
  }

  const nextIdx = idx + 1;
  db.prepare(`
    UPDATE primary_activity_sessions
    SET current_index = ?, updated_at_ms = ?
    WHERE session_id = ? AND student_id = ?
  `).run(nextIdx, nowMs, sessionId, sId);

  if (qIds[nextIdx]) {
    recordQuestionPresented(sId, qIds[nextIdx], row.mode || resolveLearningMode(row.category), nowMs);
  }

  const updated = db.prepare(`SELECT * FROM primary_activity_sessions WHERE session_id = ?`).get(sessionId);
  return {
    success: true,
    readyToComplete: false,
    session: formatSessionResponse(updated, nowMs)
  };
}

/**
 * Atomically completes a 100%-answered activity session inside BEGIN IMMEDIATE:
 * - Blocks unfinished sessions (no premature rewards!)
 * - Blocks duplicate completion claims (idempotent!)
 * - Awards verified XP via xp_idempotency_ledger
 * - Starts authoritative server-side 24-hour cooldown strictly for THIS scopeKey
 */
function completeSessionAtomic(studentId, sessionId, { nowMs = Date.now() } = {}) {
  ensurePrimaryEngineSchema();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);

  const result = runInTx(db, () => {
    const row = db.prepare(`
      SELECT * FROM primary_activity_sessions WHERE session_id = ? AND student_id = ?
    `).get(sessionId, sId);
    if (!row) return { success: false, statusCode: 404, error: 'Activity session not found.' };

    const qIds = JSON.parse(row.question_ids_json || '[]');
    const answers = JSON.parse(row.answers_json || '{}');
    const finalizedList = qIds.map(id => answers[id]).filter(a => a && a.finalized);

    if (row.status === 'completed' || row.rewards_awarded === 1) {
      return {
        success: true,
        alreadyCompleted: true,
        newlyCompleted: false,
        xpAwarded: 0,
        starsAwarded: Number(row.stars_awarded || 0),
        scorePct: qIds.length > 0 ? Math.round((Number(row.correct_count || 0) / qIds.length) * 100) : 0,
        session: formatSessionResponse(row, nowMs),
        cooldown: getCooldownStatus(sId, row.scope_key, nowMs)
      };
    }

    if (finalizedList.length < qIds.length) {
      return {
        success: false,
        statusCode: 400,
        code: 'INCOMPLETE_SESSION',
        error: `Please finish all ${qIds.length} questions first (${finalizedList.length}/${qIds.length} answered).`
      };
    }

    // Re-check 24h cooldown atomically inside transaction (prevents parallel duplicate-session exploits!)
    const activeCd = db.prepare(`
      SELECT * FROM primary_activity_cooldowns
      WHERE student_id = ? AND scope_key = ? AND expires_at_ms > ?
    `).get(sId, row.scope_key, nowMs);
    if (activeCd) {
      db.prepare(`
        UPDATE primary_activity_sessions
        SET status = 'completed', rewards_awarded = 1, xp_awarded = 0, stars_awarded = 0,
            completed_at_ms = ?, updated_at_ms = ?
        WHERE session_id = ?
      `).run(nowMs, nowMs, sessionId);
      return {
        success: false,
        statusCode: 409,
        code: 'COOLDOWN_ACTIVE',
        message: "Great work! You've finished this adventure. Come back tomorrow for another round!",
        cooldown: getCooldownStatus(sId, row.scope_key, nowMs)
      };
    }

    const correctCount = finalizedList.filter(a => a.isCorrect).length;
    const wrongCount = finalizedList.length - correctCount;
    const scorePct = qIds.length > 0 ? Math.round((correctCount / qIds.length) * 100) : 0;

    // Authoritative XP & Stars calculation based on REAL performance (never client-supplied; 0 correct never gets full rewards!)
    const baseXp = 15 + (Number(row.grade_num || 1) * 3);
    const accuracyBonus = scorePct >= 80 ? 15 : (scorePct >= 50 ? 8 : (correctCount > 0 ? 3 : 0));
    const computedXp = correctCount === 0 ? 5 : (baseXp + accuracyBonus);
    const computedStars = scorePct >= 80 ? 3 : (scorePct >= 50 ? 2 : (correctCount > 0 ? 1 : 0));

    const xpLedger = assessmentDb.recordXpAtomic({
      studentId: sId,
      referenceId: `primary_session:${sessionId}`,
      activityType: 'primary-activity-completion',
      amount: computedXp,
      description: `Completed ${row.subject_name}: ${row.title} (${scorePct}%)`
    });
    const xpAwarded = xpLedger.awarded ? xpLedger.xpEarned : 0;

    // Mark session completed atomically
    db.prepare(`
      UPDATE primary_activity_sessions
      SET status = 'completed', rewards_awarded = 1, xp_awarded = ?, stars_awarded = ?,
          correct_count = ?, wrong_count = ?, completed_at_ms = ?, updated_at_ms = ?
      WHERE session_id = ? AND student_id = ?
    `).run(xpAwarded, computedStars, correctCount, wrongCount, nowMs, nowMs, sessionId, sId);

    // Acquire authoritative server-side 24-hour cooldown strictly for THIS scope_key!
    const expiresAtMs = nowMs + TWENTY_FOUR_HOURS_MS;
    const completedIso = new Date(nowMs).toISOString();
    const expiresIso = new Date(expiresAtMs).toISOString();

    db.prepare(`
      INSERT INTO primary_activity_cooldowns (
        student_id, scope_key, grade_num, subject_key, activity_key, title,
        completed_at, completed_at_ms, expires_at, expires_at_ms,
        last_session_id, last_score_pct, completion_attempts, reward_claims
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
      ON CONFLICT(student_id, scope_key) DO UPDATE SET
        title = excluded.title,
        completed_at = excluded.completed_at,
        completed_at_ms = excluded.completed_at_ms,
        expires_at = excluded.expires_at,
        expires_at_ms = excluded.expires_at_ms,
        last_session_id = excluded.last_session_id,
        last_score_pct = excluded.last_score_pct,
        completion_attempts = COALESCE(primary_activity_cooldowns.completion_attempts, 0) + 1,
        reward_claims = COALESCE(primary_activity_cooldowns.reward_claims, 0) + excluded.reward_claims
    `).run(
      sId, row.scope_key, row.grade_num, row.subject_key, row.activity_key, row.title,
      completedIso, nowMs, expiresIso, expiresAtMs, sessionId, scorePct, xpAwarded > 0 ? 1 : 0
    );

    const updated = db.prepare(`SELECT * FROM primary_activity_sessions WHERE session_id = ?`).get(sessionId);
    return {
      success: true,
      alreadyCompleted: false,
      newlyCompleted: true,
      xpAwarded,
      starsAwarded: computedStars,
      scorePct,
      correctCount,
      wrongCount,
      totalQuestions: qIds.length,
      session: formatSessionResponse(updated, nowMs),
      cooldown: getCooldownStatus(sId, row.scope_key, nowMs)
    };
  });

  if (result && result.success) {
    result.recommendations = getAdaptiveRecommendations(sId, result.session.gradeNum, {
      excludeScopeKey: result.session.scopeKey,
      nowMs
    });
  }
  return result;
}

/**
 * Builds the redesigned, grade-scaled, child-friendly World Entry Stage (Phase 2)
 * for any Grade 1–5 Learning World — ZERO LMS module lists, percentages, or competency tables!
 */
function getPrimaryWorldStage(studentId, gradeNum, subjectId, { nowMs = Date.now() } = {}) {
  syncQuestionBankToSqlite();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const gNum = Math.max(1, Math.min(5, Number(gradeNum) || 1));
  const sub = pqb.canonicalPrimarySubject(gNum, subjectId || `g${gNum}-maths`);
  const pres = pqb.getWorldPresentation(gNum, sub.key, sub.name);

  // Topics available in this world (indexed query!)
  const topicRows = db.prepare(`
    SELECT topic, topic_slug, COUNT(*) AS question_count
    FROM primary_questions
    WHERE grade_num = ? AND subject_key = ? AND active = 1
    GROUP BY topic_slug
    ORDER BY MIN(rowid) ASC
  `).all(gNum, sub.key);

  const activeCooldowns = getAllActiveCooldowns(sId, gNum, nowMs);

  // Completed sessions & in-progress sessions in this world
  const completedSessRows = db.prepare(`
    SELECT scope_key, activity_key, topic_slug, MAX(stars_awarded) AS best_stars, COUNT(*) AS completions
    FROM primary_activity_sessions
    WHERE student_id = ? AND grade_num = ? AND subject_key = ? AND status = 'completed'
    GROUP BY scope_key
  `).all(sId, gNum, sub.key);
  const completedMap = new Map(completedSessRows.map(r => [r.scope_key, r]));

  const inProgressRows = db.prepare(`
    SELECT session_id, scope_key, activity_key, topic_slug, current_index, total_questions, title
    FROM primary_activity_sessions
    WHERE student_id = ? AND grade_num = ? AND subject_key = ? AND status = 'in_progress'
    ORDER BY updated_at_ms DESC
  `).all(sId, gNum, sub.key);
  const inProgMap = new Map();
  for (const r of inProgressRows) {
    if (!inProgMap.has(r.scope_key)) inProgMap.set(r.scope_key, r);
  }

  // Stars earned in this world (from completed primary sessions + any legacy SQLite lessons)
  const worldSessionStars = db.prepare(`
    SELECT COALESCE(SUM(stars_awarded), 0) AS total_stars
    FROM primary_activity_sessions
    WHERE student_id = ? AND grade_num = ? AND subject_key = ? AND status = 'completed'
  `).get(sId, gNum, sub.key);

  // Needs-review question count in this world
  const reviewCountRow = db.prepare(`
    SELECT COUNT(*) AS cnt
    FROM primary_student_q_history
    WHERE student_id = ? AND grade_num = ? AND subject_key = ? AND mastery_state = 'needs_review'
  `).get(sId, gNum, sub.key);

  const lenTable = GRADE_SESSION_LENGTHS[gNum] || GRADE_SESSION_LENGTHS[1];

  // Build simple child-friendly adventure activities per topic
  const activities = topicRows.map((t, i) => {
    const actKey = `adventure-${t.topic_slug}`;
    const scopeKey = buildScopeKey(gNum, sub.key, actKey);
    const cd = activeCooldowns[scopeKey] || null;
    const done = completedMap.get(scopeKey) || null;
    const resume = inProgMap.get(scopeKey) || null;
    return {
      order: i + 1,
      title: t.topic,
      topicSlug: t.topic_slug,
      activityKey: actKey,
      scopeKey,
      category: 'adventure',
      questionCount: Math.min(lenTable.adventure, Math.max(t.question_count, lenTable.adventure)),
      starsEarned: done ? Number(done.best_stars || 3) : 0,
      maxStars: 3,
      completedOnce: Boolean(done),
      cooldownActive: Boolean(cd && cd.active),
      cooldownMessage: cd ? cd.message : null,
      cooldownExpiresAt: cd ? cd.expiresAt : null,
      cooldownExpiresAtMs: cd ? cd.expiresAtMs : null,
      cooldownRemainingMs: cd ? cd.remainingMs : 0,
      cooldownCountdownShort: cd ? cd.countdownShort : null,
      resumable: Boolean(resume),
      resumeSessionId: resume ? resume.session_id : null,
      resumeQuestionNumber: resume ? (Number(resume.current_index || 0) + 1) : null,
      resumeTotalQuestions: resume ? Number(resume.total_questions || lenTable.adventure) : null
    };
  });

  // Always pick the best immediate "Start Playing" activity (resumable -> first open uncompleted -> first non-cooldown -> practise mode!)
  const primaryActivity =
    activities.find(a => a.resumable && !a.cooldownActive)
    || activities.find(a => !a.completedOnce && !a.cooldownActive)
    || activities.find(a => !a.cooldownActive)
    || {
      title: `${sub.name} — Practise What I Know`,
      topicSlug: null,
      activityKey: 'practise-set',
      scopeKey: buildScopeKey(gNum, sub.key, 'practise-set'),
      category: 'practise',
      questionCount: lenTable.practise,
      cooldownActive: Boolean(activeCooldowns[buildScopeKey(gNum, sub.key, 'practise-set')]),
      cooldownMessage: activeCooldowns[buildScopeKey(gNum, sub.key, 'practise-set')]?.message || null
    };

  // 4 clear modes separated into New Learning vs Revision & Review!
  const modes = [
    {
      id: 'learn-new',
      mode: 'normal',
      modeBadge: 'New Learning',
      title: gNum <= 2 ? 'Learn Something New' : 'Learn a New Topic',
      subtitle: gNum <= 2 ? 'Brand-new picture questions you have not done yet!' : 'Fresh unseen questions to build new skills.',
      questionCount: lenTable['learn-new'],
      activityKey: 'learn-new-set',
      cooldown: activeCooldowns[buildScopeKey(gNum, sub.key, 'learn-new-set')] || null
    },
    {
      id: 'challenge',
      mode: 'normal',
      modeBadge: 'New Learning',
      title: 'Try a New Challenge',
      subtitle: gNum <= 2 ? 'Exciting fresh star puzzle challenge!' : `Test yourself with ${lenTable.challenge} fresh stepped questions.`,
      questionCount: lenTable.challenge,
      activityKey: 'challenge-set',
      cooldown: activeCooldowns[buildScopeKey(gNum, sub.key, 'challenge-set')] || null
    },
    {
      id: 'practise',
      mode: 'revision',
      modeBadge: 'Revision & Review',
      title: 'Practise What I Know',
      subtitle: gNum <= 2 ? 'Revision & practice on topics you already learned!' : 'Revision & practice to strengthen learned skills.',
      questionCount: lenTable.practise,
      activityKey: 'practise-set',
      cooldown: activeCooldowns[buildScopeKey(gNum, sub.key, 'practise-set')] || null
    },
    {
      id: 'remember',
      mode: 'revision',
      modeBadge: 'Revision & Review',
      title: 'Revision & Review',
      subtitle: (reviewCountRow?.cnt || 0) > 0
        ? `Revisit ${reviewCountRow.cnt} tricky question${reviewCountRow.cnt === 1 ? '' : 's'} with fresh clues!`
        : 'Review previously learned questions to keep your stars shining!',
      questionCount: lenTable.remember,
      activityKey: 'remember-set',
      cooldown: activeCooldowns[buildScopeKey(gNum, sub.key, 'remember-set')] || null
    }
  ];

  return {
    gradeNum: gNum,
    grade: `Grade ${gNum}`,
    subjectKey: sub.key,
    subjectName: sub.name,
    serverNowMs: nowMs,
    serverNowUtc: new Date(nowMs).toISOString(),
    presentation: pres,
    worldStarsEarned: Number(worldSessionStars?.total_stars || 0),
    totalQuestionsInWorld: topicRows.reduce((a, r) => a + Number(r.question_count || 0), 0),
    needsReviewCount: Number(reviewCountRow?.cnt || 0),
    primaryActivity,
    activities,
    modes,
    otherWorldsRecommendations: getAdaptiveRecommendations(sId, gNum, { excludeSubjectKey: sub.key, nowMs }).slice(0, 3)
  };
}

/**
 * Adaptive 6-category continuous learning recommendations (Phase 5).
 * NEVER leaves a child with an empty "No activities available" dead end!
 */
function getAdaptiveRecommendations(studentId, gradeNum, { excludeScopeKey = null, excludeSubjectKey = null, nowMs = Date.now() } = {}) {
  syncQuestionBankToSqlite();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const gNum = Math.max(1, Math.min(5, Number(gradeNum) || 1));
  const worlds = pqb.getOfficialPrimarySubjectsForGrade(gNum);
  const cooldowns = getAllActiveCooldowns(sId, gNum, nowMs);
  const recs = [];

  // 1. Check if child has any "needs_review" questions in a subject (adaptive remediation!)
  const weakSubj = db.prepare(`
    SELECT subject_key, COUNT(*) AS cnt
    FROM primary_student_q_history
    WHERE student_id = ? AND grade_num = ? AND mastery_state = 'needs_review'
    GROUP BY subject_key
    ORDER BY cnt DESC LIMIT 1
  `).get(sId, gNum);

  if (weakSubj && weakSubj.cnt > 0) {
    const scope = buildScopeKey(gNum, weakSubj.subject_key, 'remember-set');
    if (scope !== excludeScopeKey && !cooldowns[scope]) {
      const subObj = worlds.find(w => w.key === weakSubj.subject_key) || worlds[0];
      recs.push({
        category: 'remember',
        categoryLabel: 'Remember What I Learned',
        subjectKey: subObj.key,
        subjectName: subObj.name,
        activityKey: 'remember-set',
        title: `Practise Tricky ${subObj.name} Questions`,
        reason: `You have ${weakSubj.cnt} question${weakSubj.cnt === 1 ? '' : 's'} ready for another try!`,
        ctaLabel: 'Practise Now →'
      });
    }
  }

  // 2. Recommend open topic adventures across worlds (prioritising least-explored worlds!)
  const seenBySubj = db.prepare(`
    SELECT subject_key, COUNT(*) AS cnt
    FROM primary_student_q_history
    WHERE student_id = ? AND grade_num = ?
    GROUP BY subject_key
  `).all(sId, gNum);
  const seenMap = new Map(seenBySubj.map(r => [r.subject_key, Number(r.cnt)]));

  const sortedWorlds = [...worlds].sort((a, b) => (seenMap.get(a.key) || 0) - (seenMap.get(b.key) || 0));
  for (const w of sortedWorlds) {
    if (recs.length >= 4) break;
    if (excludeSubjectKey && w.key === excludeSubjectKey && sortedWorlds.length > 1) continue;
    const topics = db.prepare(`
      SELECT topic, topic_slug FROM primary_questions
      WHERE grade_num = ? AND subject_key = ? AND active = 1
      GROUP BY topic_slug ORDER BY MIN(rowid) ASC
    `).all(gNum, w.key);

    let addedForWorld = false;
    for (const tp of topics) {
      const actKey = `adventure-${tp.topic_slug}`;
      const scope = buildScopeKey(gNum, w.key, actKey);
      if (scope !== excludeScopeKey && !cooldowns[scope]) {
        recs.push({
          category: (seenMap.get(w.key) || 0) === 0 ? 'discover' : 'adventure',
          categoryLabel: (seenMap.get(w.key) || 0) === 0 ? 'Discover Something Different' : 'Play a Learning Adventure',
          subjectKey: w.key,
          subjectName: w.name,
          topicSlug: tp.topic_slug,
          activityKey: actKey,
          title: tp.topic,
          reason: (seenMap.get(w.key) || 0) === 0 ? `Explore a brand-new world: ${w.name}!` : `Jump into ${tp.topic} and earn up to 3 ★!`,
          ctaLabel: gNum <= 2 ? "Let's Play →" : 'Start Activity →'
        });
        addedForWorld = true;
        break;
      }
    }
    if (!addedForWorld) {
      const pracScope = buildScopeKey(gNum, w.key, 'practise-set');
      if (pracScope !== excludeScopeKey && !cooldowns[pracScope]) {
        recs.push({
          category: 'practise',
          categoryLabel: 'Practise What I Know',
          subjectKey: w.key,
          subjectName: w.name,
          activityKey: 'practise-set',
          title: `${w.name} Practice Mix`,
          reason: 'Keep your skills sharp with fresh mixed questions!',
          ctaLabel: 'Practise →'
        });
      }
    }
  }

  return recs;
}

/**
 * Returns real Primary session telemetry for badge_engine.js single source of truth!
 */
function getStudentPrimaryTelemetry(studentId) {
  ensurePrimaryEngineSchema();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  if (!sId) {
    return {
      completedSessionsCount: 0,
      completedSessionsByGroup: {},
      sessionStarsTotal: 0,
      hasHighScoreSession: false,
      totalQuestionsAnswered: 0,
      totalQuestionsCorrect: 0,
      questionsBySubject: {}
    };
  }

  const sessRows = db.prepare(`
    SELECT subject_key, stars_awarded, correct_count, total_questions
    FROM primary_activity_sessions
    WHERE student_id = ? AND status = 'completed'
  `).all(sId);

  let sessionStarsTotal = 0;
  let hasHighScoreSession = false;
  let perfectSessionsCount = 0;
  const completedSessionsBySubject = {};
  const sessionStarsBySubject = {};
  for (const r of sessRows) {
    const st = Number(r.stars_awarded || 0);
    sessionStarsTotal += st;
    const pct = r.total_questions > 0 ? Math.round((r.correct_count / r.total_questions) * 100) : 0;
    if (pct >= 90 && r.total_questions >= 5) hasHighScoreSession = true;
    if (pct === 100 && r.total_questions >= 5) perfectSessionsCount += 1;
    completedSessionsBySubject[r.subject_key] = (completedSessionsBySubject[r.subject_key] || 0) + 1;
    sessionStarsBySubject[r.subject_key] = (sessionStarsBySubject[r.subject_key] || 0) + st;
  }

  const qHistRows = db.prepare(`
    SELECT subject_key, SUM(seen_count) AS seen_total, SUM(correct_count) AS corr_total
    FROM primary_student_q_history
    WHERE student_id = ?
    GROUP BY subject_key
  `).all(sId);

  let totalQuestionsAnswered = 0;
  let totalQuestionsCorrect = 0;
  const questionsBySubject = {};
  for (const h of qHistRows) {
    const seen = Number(h.seen_total || 0);
    const corr = Number(h.corr_total || 0);
    totalQuestionsAnswered += seen;
    totalQuestionsCorrect += corr;
    questionsBySubject[h.subject_key] = { total: seen, correct: corr };
  }

  return {
    completedSessionsCount: sessRows.length,
    completedSessionsBySubject,
    sessionStarsBySubject,
    sessionStarsTotal,
    hasHighScoreSession,
    perfectSessionsCount,
    totalQuestionsAnswered,
    totalQuestionsCorrect,
    questionsBySubject
  };
}

/**
 * Test helper: shifts a specific primary cooldown backwards in time (e.g. +25h) to verify exact 24h expiry.
 */
function fastForwardPrimaryCooldownForTesting(studentId, scopeKey, msAhead = 25 * 60 * 60 * 1000) {
  ensurePrimaryEngineSchema();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const row = db.prepare(`SELECT * FROM primary_activity_cooldowns WHERE student_id = ? AND scope_key = ?`).get(sId, scopeKey);
  if (!row) return false;
  const newCompletedMs = Number(row.completed_at_ms) - msAhead;
  const newExpiresMs = Number(row.expires_at_ms) - msAhead;
  db.prepare(`
    UPDATE primary_activity_cooldowns
    SET completed_at = ?, completed_at_ms = ?, expires_at = ?, expires_at_ms = ?
    WHERE student_id = ? AND scope_key = ?
  `).run(new Date(newCompletedMs).toISOString(), newCompletedMs, new Date(newExpiresMs).toISOString(), newExpiresMs, sId, scopeKey);
  return true;
}

function cleanupPrimaryTestStudent(studentId) {
  ensurePrimaryEngineSchema();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  db.prepare(`DELETE FROM primary_student_q_history WHERE student_id = ?`).run(sId);
  db.prepare(`DELETE FROM primary_activity_sessions WHERE student_id = ?`).run(sId);
  db.prepare(`DELETE FROM primary_activity_cooldowns WHERE student_id = ?`).run(sId);
}

/**
 * Live single-item drag-and-drop / matching check (server-side, zero answer-key leakage!).
 * Validates one sorting drop or one matching pair immediately for instant encouraging feedback,
 * and saves confirmed placements into `draft_state_json` so Save & Exit preserves progress!
 */
function checkSessionInteractiveItem(studentId, sessionId, payload = {}, { nowMs = Date.now() } = {}) {
  ensurePrimaryEngineSchema();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const row = db.prepare(`SELECT * FROM primary_activity_sessions WHERE session_id = ? AND student_id = ?`).get(sessionId, sId);
  if (!row) return { success: false, statusCode: 404, error: 'Activity session not found.' };
  if (row.status === 'completed') return { success: false, statusCode: 409, error: 'Activity is already completed.' };

  const qIds = JSON.parse(row.question_ids_json || '[]');
  const idx = Number(row.current_index || 0);
  const qId = qIds[idx];
  if (!qId) return { success: false, statusCode: 400, error: 'No active question found.' };

  const qRow = db.prepare(`SELECT * FROM primary_questions WHERE id = ?`).get(qId);
  if (!qRow) return { success: false, statusCode: 404, error: 'Question not found.' };

  let qPayload = {};
  try { qPayload = JSON.parse(qRow.payload_json || '{}'); } catch (_e) {}
  let draftMap = {};
  try { draftMap = row.draft_state_json ? JSON.parse(row.draft_state_json) : {}; } catch (_e) {}
  const curDraft = draftMap[qId] || {};

  if (qRow.question_type === 'sorting') {
    const itemId = String(payload.itemId || '').trim();
    const bucketId = String(payload.bucketId || '').trim();
    const target = (qPayload.items || []).find(it => String(it.id) === itemId);
    if (!target) return { success: false, statusCode: 400, error: 'Unknown sorting item.' };
    const isCorrect = String(target.bucket) === bucketId;
    if (isCorrect) {
      if (!curDraft.placements) curDraft.placements = {};
      curDraft.placements[itemId] = bucketId;
      draftMap[qId] = curDraft;
      db.prepare(`UPDATE primary_activity_sessions SET draft_state_json = ?, updated_at_ms = ? WHERE session_id = ? AND student_id = ?`)
        .run(JSON.stringify(draftMap), nowMs, sessionId, sId);
    }
    const bucketObj = (qPayload.buckets || []).find(b => String(b.id) === bucketId);
    return {
      success: true,
      kind: 'sorting',
      itemId,
      bucketId,
      correct: isCorrect,
      feedback: isCorrect
        ? `Nice! ${target.label} goes right into ${bucketObj ? bucketObj.label : bucketId}!`
        : `Hmm, does ${target.label} belong in ${bucketObj ? bucketObj.label : bucketId}? Try the other basket!`,
      hint: isCorrect ? null : (qRow.hint || 'Think carefully and try dropping it in the other basket!'),
      draft: curDraft
    };
  }

  if (qRow.question_type === 'matching') {
    const leftIdx = Number(payload.leftIdx);
    const rightText = String(payload.rightText || '').trim();
    const pairs = Array.isArray(qPayload.pairs) ? qPayload.pairs : [];
    const target = pairs[leftIdx];
    if (!target) return { success: false, statusCode: 400, error: 'Unknown matching card.' };
    const isCorrect = String(target.right).trim().toLowerCase() === rightText.toLowerCase();
    if (isCorrect) {
      if (!curDraft.matches) curDraft.matches = {};
      curDraft.matches[leftIdx] = target.right;
      draftMap[qId] = curDraft;
      db.prepare(`UPDATE primary_activity_sessions SET draft_state_json = ?, updated_at_ms = ? WHERE session_id = ? AND student_id = ?`)
        .run(JSON.stringify(draftMap), nowMs, sessionId, sId);
    }
    return {
      success: true,
      kind: 'matching',
      leftIdx,
      rightText,
      correct: isCorrect,
      feedback: isCorrect
        ? `Great match! ${target.left} matches ${target.right}!`
        : `Almost! ${target.left} does not match ${rightText}. Try another partner!`,
      hint: isCorrect ? null : (qRow.hint || 'Look closely at the picture and try matching it with another partner!'),
      draft: curDraft
    };
  }

  return { success: false, statusCode: 400, error: 'Live item check is only for sorting and matching questions.' };
}

/**
 * Persists partial draft progress for the current question on Save & Exit (survives reload & logout!).
 */
function saveSessionDraft(studentId, sessionId, draftState = {}, { nowMs = Date.now() } = {}) {
  ensurePrimaryEngineSchema();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const row = db.prepare(`SELECT * FROM primary_activity_sessions WHERE session_id = ? AND student_id = ?`).get(sessionId, sId);
  if (!row) return { success: false, statusCode: 404, error: 'Activity session not found.' };
  if (row.status === 'completed') return { success: true, alreadyCompleted: true };

  const qIds = JSON.parse(row.question_ids_json || '[]');
  const qId = qIds[Number(row.current_index || 0)];
  if (!qId) return { success: true };

  let draftMap = {};
  try { draftMap = row.draft_state_json ? JSON.parse(row.draft_state_json) : {}; } catch (_e) {}
  draftMap[qId] = (draftState && typeof draftState === 'object') ? draftState : {};

  db.prepare(`UPDATE primary_activity_sessions SET draft_state_json = ?, updated_at_ms = ? WHERE session_id = ? AND student_id = ?`)
    .run(JSON.stringify(draftMap), nowMs, sessionId, sId);
  return { success: true, savedQuestionId: qId };
}

/**
 * Authenticated Teacher Browser for the Central Validated Primary Question Bank (Grades 1–5).
 * Strictly filters by grade & subject so a Grade 1 teacher never accidentally assigns Grade 5 questions!
 */
function browsePrimaryBankForTeacher({ grade = 'Grade 1', subject = null, topicSlug = null, questionType = null, difficulty = null, limit = 30 } = {}) {
  syncQuestionBankToSqlite();
  const db = assessmentDb.getDb();
  const m = String(grade || '').match(/\b([1-5])\b/);
  const gNum = m ? Number(m[1]) : 1;
  const sub = subject ? pqb.canonicalPrimarySubject(gNum, subject) : null;

  const where = ['grade_num = ?', 'active = 1'];
  const params = [gNum];
  if (sub) { where.push('subject_key = ?'); params.push(sub.key); }
  if (topicSlug && topicSlug !== 'all') { where.push('topic_slug = ?'); params.push(pqb.slugify(topicSlug)); }
  if (questionType && questionType !== 'all') { where.push('question_type = ?'); params.push(String(questionType).toLowerCase()); }
  if (difficulty && difficulty !== 'all') { where.push('difficulty = ?'); params.push(String(difficulty).toLowerCase()); }

  const maxLim = Math.max(1, Math.min(60, Number(limit) || 30));
  const rows = db.prepare(`
    SELECT * FROM primary_questions
    WHERE ${where.join(' AND ')}
    ORDER BY
      CASE question_type
        WHEN 'visual-counter' THEN 1
        WHEN 'picture-select' THEN 2
        WHEN 'true-false' THEN 3
        WHEN 'picture-reading' THEN 4
        WHEN 'number-sequence' THEN 5
        WHEN 'ordering' THEN 6
        WHEN 'puzzle' THEN 7
        WHEN 'sorting' THEN 8
        WHEN 'matching' THEN 9
        WHEN 'word-builder' THEN 10
        ELSE 11
      END,
      rowid ASC
    LIMIT ?
  `).all(...params, maxLim);

  // Topics available for this grade + subject
  const topics = sub
    ? db.prepare(`SELECT topic, topic_slug, COUNT(*) AS cnt FROM primary_questions WHERE grade_num = ? AND subject_key = ? AND active = 1 GROUP BY topic_slug ORDER BY MIN(rowid) ASC`).all(gNum, sub.key)
    : [];

  return {
    gradeNum: gNum,
    grade: `Grade ${gNum}`,
    subjectKey: sub ? sub.key : null,
    subjectName: sub ? sub.name : null,
    topics,
    questions: rows.map(r => hydrateQuestionRow(r, true))
  };
}

function getStudentQuestionHistory(studentId, { gradeNum = null, subjectKey = null, mode = null, limit = 100 } = {}) {
  ensurePrimaryEngineSchema();
  const db = assessmentDb.getDb();
  const sId = normalizeStudentId(studentId);
  const where = ['h.student_id = ?'];
  const params = [sId];
  if (gradeNum) { where.push('h.grade_num = ?'); params.push(Number(gradeNum)); }
  if (subjectKey) { where.push('h.subject_key = ?'); params.push(String(subjectKey).toLowerCase()); }
  if (mode === 'normal' || mode === 'revision') { where.push('h.last_mode = ?'); params.push(mode); }
  const lim = Math.max(1, Math.min(500, Number(limit) || 100));

  const rows = db.prepare(`
    SELECT h.*, q.topic, q.question_type, q.prompt
    FROM primary_student_q_history h
    LEFT JOIN primary_questions q ON q.id = h.question_id
    WHERE ${where.join(' AND ')}
    ORDER BY COALESCE(h.completed_at_ms, h.last_seen_at_ms, h.first_presented_at_ms) DESC
    LIMIT ?
  `).all(...params, lim);

  return rows.map(r => ({
    studentId: r.student_id,
    grade: `Grade ${r.grade_num}`,
    gradeNum: r.grade_num,
    subjectKey: r.subject_key,
    topicSlug: r.topic_slug,
    topic: r.topic || r.topic_slug,
    learningObjective: r.learning_objective || '',
    questionId: r.question_id,
    variantId: r.variant_id || r.variant_group || r.question_id,
    questionType: r.question_type || null,
    firstPresentedAt: r.first_presented_at_ms ? new Date(r.first_presented_at_ms).toISOString() : null,
    firstPresentedAtMs: Number(r.first_presented_at_ms || 0),
    completedAt: r.completed_at_ms ? new Date(r.completed_at_ms).toISOString() : null,
    completedAtMs: Number(r.completed_at_ms || 0),
    result: r.last_result || (r.correct_count > 0 ? 'correct' : (r.wrong_count > 0 ? 'incorrect' : null)),
    attempts: Number(r.attempt_count || r.seen_count || 0),
    seenCount: Number(r.seen_count || 0),
    mode: r.last_mode || 'normal',
    masteryState: r.mastery_state,
    mastered: Boolean(r.mastered || r.mastery_state === 'mastered')
  }));
}

function getCentralBankStats() {
  syncQuestionBankToSqlite();
  const db = assessmentDb.getDb();
  const total = db.prepare(`SELECT COUNT(*) AS c FROM primary_questions WHERE active = 1`).get().c;
  const byGrade = db.prepare(`SELECT grade_num, COUNT(*) AS c FROM primary_questions WHERE active = 1 GROUP BY grade_num ORDER BY grade_num`).all();
  const byType = db.prepare(`SELECT question_type, COUNT(*) AS c FROM primary_questions WHERE active = 1 GROUP BY question_type ORDER BY c DESC`).all();
  return { total, byGrade, byType };
}

module.exports = {
  TWENTY_FOUR_HOURS_MS,
  GRADE_SESSION_LENGTHS,
  resolveLearningMode,
  ensurePrimaryEngineSchema,
  syncQuestionBankToSqlite,
  buildScopeKey,
  getCooldownStatus,
  getAllActiveCooldowns,
  startOrResumeSession,
  getSessionById,
  submitSessionAnswer,
  checkSessionInteractiveItem,
  saveSessionDraft,
  advanceSession,
  completeSessionAtomic,
  getPrimaryWorldStage,
  getAdaptiveRecommendations,
  getStudentPrimaryTelemetry,
  getStudentQuestionHistory,
  browsePrimaryBankForTeacher,
  fastForwardPrimaryCooldownForTesting,
  cleanupPrimaryTestStudent,
  getCentralBankStats
};

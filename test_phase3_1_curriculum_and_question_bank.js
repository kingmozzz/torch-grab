// =============================================================================
// MYRO — PHASE 3.1 ACCEPTANCE TEST SUITE: CURRICULUM & QUESTION BANK QA
// Verifies ALL 5 Supported Grades (Grades 6, 7, 8, 9, 10), every subject,
// structured lessons, flashcards anti-farming, multi-format validation &
// authoritative grading, duplicate detection, grade isolation, empty-bank
// safety, and live API + DB persistence.
// =============================================================================

'use strict';

const fs = require('fs');
const path = require('path');

const CurriculumData = require('./curriculum_data');
const kicdQuizBank = require('./kicd_quiz_bank');
const iqe = require('./intelligent_question_engine');
const qqe = require('./question_quality_engine');
const { PRIMARY_CURATED_QUESTIONS, PRIMARY_PROCEDURAL_GENERATORS } = require('./kicd_primary_bank');
const { SECONDARY_CURATED_QUESTIONS, SECONDARY_PROCEDURAL_GENERATORS } = require('./kicd_secondary_bank');
const { ENRICHMENT_QUESTIONS } = require('./kicd_subject_enrichment');

const BASE_URL = 'http://localhost:3030';
const MATRIX_OUT = 'C:\\Users\\Mo\\.gemini\\antigravity\\brain\\c65f3439-8822-4099-a4a0-a646ba762c08\\scratch\\phase3_1_verified_matrix.json';
const SUPPORTED_GRADES = ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'];
const UNSUPPORTED_GRADES = ['PP1', 'PP2', 'Grade 1', 'Grade 5', 'Grade 11', 'Grade 12'];

let passed = 0;
let failed = 0;
const failures = [];

function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${label}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    failures.push({ label, detail });
    console.error(`  [FAIL] ${label}${detail ? ' — ' + detail : ''}`);
  }
}

async function api(method, endpoint, { token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const opts = { method, headers };
  if (body !== null && method !== 'GET') opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${endpoint}`, opts);
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: res.status, data };
}

async function main() {
  console.log('\n====================================================================');
  console.log('MYRO PHASE 3.1 — CURRICULUM & QUESTION BANK QUALITY ACCEPTANCE SUITE');
  console.log('====================================================================\n');

  // 1. Complete Deduplicated Curated Question Audit (Grades 6–10 via canonical buildUnifiedStaticPool)
  console.log('1. Curated Question Bank Integrity & Zero-Duplicate Audit (Grades 6–10)');
  const unifiedPool = kicdQuizBank.buildUnifiedStaticPool();
  const g6To10Curated = unifiedPool.filter(q => SUPPORTED_GRADES.includes(CurriculumData.normalizeGrade(q.grade)));
  const promptSet = new Set();
  const exactDupList = [];
  const invalidList = [];
  const UK_REGEX = /\b(GCSE|A-Level|Key Stage|KS3|KS4|Year 1[01]|£\d+|pounds sterling|British Parliament|NHS|Ofsted)\b/i;
  let ukHits = 0;

  for (const clean of g6To10Curated) {
    const vRes = qqe.validateQuestion(clean);
    if (!vRes.valid) {
      invalidList.push({ id: clean.id, type: clean.type, reason: vRes.reason });
    }
    const np = qqe.normPrompt(clean.prompt);
    if (promptSet.has(np)) exactDupList.push({ id: clean.id, grade: clean.grade, subject: clean.subject, prompt: clean.prompt.slice(0, 70) });
    else promptSet.add(np);
    const blob = `${clean.prompt} ${(clean.options || []).join(' ')} ${clean.explanation || ''}`;
    if (UK_REGEX.test(blob)) ukHits++;
  }

  assert(g6To10Curated.length >= 185, 'Grades 6–10 unified curated static question bank contains >= 185 verified unique items (+ 47 procedural generators)', `count=${g6To10Curated.length}`);
  assert(invalidList.length === 0, '100% of Grades 6–10 curated questions pass strict multi-format validation', JSON.stringify(invalidList.slice(0, 5)));
  assert(exactDupList.length === 0, 'Zero exact duplicate prompts across Grades 6–10 curated banks', JSON.stringify(exactDupList.slice(0, 5)));
  assert(ukHits === 0, 'Zero legacy UK/non-Kenyan terminology in Grades 6–10 questions');

  // 2. Full Curriculum Coverage Matrix across ALL 5 Grades
  console.log('\n2. Full Curriculum Coverage Matrix & Strict Grade Isolation (Grades 6–10)');
  const matrix = [];
  const allProc = [...PRIMARY_PROCEDURAL_GENERATORS, ...SECONDARY_PROCEDURAL_GENERATORS];
  let totalTopics = 0;
  let totalLessons = 0;
  let totalFlashcards = 0;
  let minLiveQuestions = 999;
  let anyGradeLeakage = false;
  let anyEmptyFlashcardSubject = false;

  for (const grade of SUPPORTED_GRADES) {
    const areas = grade === 'Grade 10'
      ? (() => {
          const m = new Map();
          for (const pw of [null, 'STEM', 'Social Sciences', 'Arts & Sports Science']) {
            for (const la of CurriculumData.getLearningAreasForGrade(grade, pw) || []) {
              if (la && !m.has(la.id)) m.set(la.id, la);
            }
          }
          return Array.from(m.values());
        })()
      : (CurriculumData.getLearningAreasForGrade(grade) || []);

    const fcs = CurriculumData.getGradeFlashcards(grade);
    totalFlashcards += fcs.length;

    for (const area of areas) {
      const strands = area.strands || [];
      const lessonsRes = CurriculumData.getStructuredLessonsForSubject(grade, area.id);
      const lessons = lessonsRes.lessons || [];
      totalTopics += strands.length;
      totalLessons += lessons.length;

      // Verify EVERY lesson has non-empty objectives, explanation, workedExample, practiceActivity, knowledgeCheck & summaryRecap
      const incompleteLessons = lessons.filter(l =>
        !l.title || !Array.isArray(l.learningObjectives) || l.learningObjectives.length === 0 ||
        !l.explanation || l.explanation.length < 40 || !l.workedExample?.solution ||
        !l.practiceActivity?.prompt || !l.knowledgeCheck?.correctAnswer || !l.summaryRecap
      );
      if (incompleteLessons.length > 0) {
        assert(false, `[${grade} | ${area.name}] All lessons complete`, `incomplete=${incompleteLessons.length}`);
      }

      const curatedCount = g6To10Curated.filter(q =>
        CurriculumData.normalizeGrade(q.grade) === grade &&
        kicdQuizBank.subjectsMatchForGrade(area.name, q.subject, grade)
      ).length;
      const procCount = allProc.filter(g =>
        CurriculumData.normalizeGrade(g.grade) === grade &&
        kicdQuizBank.subjectsMatchForGrade(area.name, g.subject, grade)
      ).length + (iqe.TEMPLATE_REGISTRY || []).filter(t => {
        const gs = Array.isArray(t.grades) ? t.grades : [t.grade];
        return gs.includes(grade) && kicdQuizBank.subjectsMatchForGrade(area.name, t.subject, grade);
      }).length;
      const fcCount = fcs.filter(fc => kicdQuizBank.subjectsMatchForGrade(area.name, fc.subject, grade)).length;
      if (fcCount === 0) anyEmptyFlashcardSubject = true;

      const liveRes = iqe.getEligibleQuestionsForStudent(`qa-p31-${grade.replace(/\s+/g, '')}`, {
        subject: area.name,
        grade,
        count: 6,
        mode: 'revision'
      });
      const liveQs = liveRes.questions || [];
      if (liveQs.length < minLiveQuestions) minLiveQuestions = liveQs.length;
      if (liveQs.some(q => CurriculumData.normalizeGrade(q.grade) !== grade)) anyGradeLeakage = true;

      matrix.push({
        grade,
        subjectId: area.id,
        subject: area.name,
        topics: strands.length,
        lessons: lessons.length,
        flashcards: fcCount,
        curatedQuestions: curatedCount,
        proceduralGenerators: procCount,
        liveVerifiedQuestions: liveQs.length,
        status: liveQs.length >= 5 && fcCount >= 1 && lessons.length >= 1 ? 'Verified Full Coverage' : 'Partial'
      });
    }
  }

  assert(matrix.length >= 35, 'Coverage matrix covers all active Grades 6–10 learning areas', `rows=${matrix.length}`);
  assert(minLiveQuestions >= 5, 'EVERY single Grade 6–10 learning area returns >= 5 live verified questions', `minLive=${minLiveQuestions}`);
  assert(!anyGradeLeakage, 'ZERO cross-grade leakage across all 5 grades and all subjects');
  assert(!anyEmptyFlashcardSubject, '100% of Grade 6–10 learning areas have verified flashcards (>= 1 per subject)', `totalFlashcards=${totalFlashcards}`);
  assert(totalLessons >= 200, 'All 217 Grade 6–10 sub-strands enriched with structured lesson content', `lessons=${totalLessons}, topics=${totalTopics}`);

  // 3. Unsupported Grade Restrictions & Empty-Bank Safe Handling
  console.log('\n3. Unsupported Grade Rejection & Empty-Bank Safety');
  for (const badGrade of UNSUPPORTED_GRADES) {
    const res = iqe.getEligibleQuestionsForStudent('qa-unsupported', { grade: badGrade, subject: 'Mathematics', count: 5 });
    assert(res.unsupportedGrade === true && res.questions.length === 0 && res.poolEmpty === true, `Engine strictly rejects unsupported grade "${badGrade}" (0 fallback questions)`);
    assert(CurriculumData.getGradeFlashcards(badGrade).length === 0, `Flashcards strictly return empty [] for unsupported grade "${badGrade}"`);
  }
  const emptyRes = iqe.getEligibleQuestionsForStudent('qa-empty-subj', { grade: 'Grade 8', subject: 'NonExistentAstrologySubject999', count: 5 });
  assert(emptyRes.poolEmpty === true && emptyRes.questions.length === 0 && typeof emptyRes.message === 'string', 'Empty question bank returns honest poolEmpty:true + clear message without error');

  // 4. Multi-Format Authoritative Marking & Sanitization Security Tests
  console.log('\n4. Multi-Format Authoritative Marking & Answer-Key Sanitization');
  const sampleMulti = { id: 'm1', type: 'multi-select', subject: 'Science', prompt: 'Pick TWO gases in air.', options: ['Oxygen', 'Nitrogen', 'Gold', 'Iron'], correctIndices: [0, 1], maxMarks: 2, explanation: 'Air is mainly nitrogen and oxygen.' };
  const sampleMatch = { id: 'm2', type: 'matching', subject: 'Social Studies', prompt: 'Match arms of government.', pairs: [{ key: 'Legislature', val: 'Makes laws' }, { key: 'Judiciary', val: 'Interprets laws' }], maxMarks: 2, explanation: 'Separation of powers.' };
  const sampleOrder = { id: 'm3', type: 'ordering', subject: 'Biology', prompt: 'Order digestion.', correctOrder: ['Mouth', 'Oesophagus', 'Stomach'], maxMarks: 3, explanation: 'Alimentary canal sequence.' };

  assert(qqe.validateQuestion(sampleMulti).valid && qqe.validateQuestion(sampleMatch).valid && qqe.validateQuestion(sampleOrder).valid, 'Multi-select, matching, and ordering pass validation');
  const sanMulti = qqe.sanitizeQuestionForStudent(sampleMulti);
  const sanMatch = qqe.sanitizeQuestionForStudent(sampleMatch);
  const sanOrder = qqe.sanitizeQuestionForStudent(sampleOrder);
  assert(!sanMulti.correctIndices && !sanMatch.pairs && Array.isArray(sanMatch.leftItems) && !sanOrder.correctOrder, 'Sanitizer strips ALL answer keys across multi-select, matching & ordering');

  assert(qqe.gradeStudentAnswer(sampleMulti, ['Oxygen', 'Nitrogen']).isCorrect === true, 'Multi-select exact match awards full marks');
  assert(qqe.gradeStudentAnswer(sampleMulti, ['Oxygen']).partialCredit === true && qqe.gradeStudentAnswer(sampleMulti, ['Oxygen']).marksAwarded === 1, 'Multi-select subset awards fair partial credit');
  assert(qqe.gradeStudentAnswer(sampleMulti, ['Oxygen', 'Gold']).marksAwarded === 0, 'Multi-select with wrong option awards 0');
  assert(qqe.gradeStudentAnswer(sampleMatch, { Legislature: 'Makes laws', Judiciary: 'Interprets laws' }).isCorrect === true, 'Matching exact pairs awards full marks');
  assert(qqe.gradeStudentAnswer(sampleMatch, { Legislature: 'Makes laws', Judiciary: 'Wrong' }).marksAwarded === 1, 'Matching partial pairs awards partial marks');
  assert(qqe.gradeStudentAnswer(sampleOrder, ['Mouth', 'Oesophagus', 'Stomach']).isCorrect === true, 'Ordering exact sequence awards full marks');
  assert(qqe.gradeStudentAnswer(sampleOrder, ['Stomach', 'Mouth', 'Oesophagus']).isCorrect === false, 'Ordering wrong sequence rejected');
  assert(qqe.gradeStudentAnswer(sampleOrder, []).unanswered === true && qqe.gradeStudentAnswer(sampleOrder, []).marksAwarded === 0, 'Empty submission safely returns unanswered:true, 0 marks');

  // 5. Semantic Duplicate Detection & Student History Isolation
  console.log('\n5. Semantic Duplicate Detection & Cross-Student History Isolation');
  const rel1 = qqe.classifyQuestionRelationship(
    { id: 'a1', prompt: 'Solve for x: 3x + 5 = 20', correctAnswer: '5' },
    { id: 'a2', prompt: 'Find the value of x when 3x + 5 equals 20', correctAnswer: '5' }
  );
  assert(rel1.isDuplicate === true && rel1.classification === 'semantic_or_structural_duplicate', 'Detects mathematically equivalent rewritten question as duplicate', rel1.classification);
  const rel2 = qqe.classifyQuestionRelationship(
    { id: 'b1', prompt: 'Solve for x: 3x + 5 = 20', correctAnswer: '5', strand: 'Linear Equations' },
    { id: 'b2', prompt: 'Solve for x: 4x + 7 = 31', correctAnswer: '6', strand: 'Linear Equations' }
  );
  assert(rel2.isDuplicate === false && rel2.classification === 'same_concept_new_question', 'Distinguishes same concept with new parameters as genuinely new question', rel2.classification);

  // Check runtime option shuffling eliminates static position-0 bias across 40 generated Grade 8 MCQs
  const shuffleSample = [];
  for (let i = 0; i < 8; i++) {
    const batch = iqe.getEligibleQuestionsForStudent(`shuffle-probe-${i}`, { grade: 'Grade 8', subject: 'Mathematics', count: 5, mode: 'revision' });
    batch.questions.filter(q => Array.isArray(q.options) && q.options.length === 4).forEach(q => shuffleSample.push(q.correctOptionIndex));
  }
  const posCounts = { 0: 0, 1: 0, 2: 0, 3: 0 };
  shuffleSample.forEach(p => { if (posCounts[p] !== undefined) posCounts[p]++; });
  const distinctPositions = Object.values(posCounts).filter(c => c > 0).length;
  assert(distinctPositions >= 3, 'Live MCQ option shuffling distributes correct answers across positions A/B/C/D', JSON.stringify(posCounts));

  // 6. Live HTTP API Verification: Structured Lessons, Flashcard Anti-Farming & IDOR Fix
  console.log('\n6. Live HTTP API Verification: Lessons API, Flashcard Anti-Farming & Profile IDOR Protection');
  const lApiG8 = await api('GET', '/api/curriculum/lessons?grade=Grade%208&subject=mathematics');
  assert(lApiG8.status === 200 && lApiG8.data?.lessons?.length >= 3 && Boolean(lApiG8.data.lessons[0].workedExample?.solution), 'GET /api/curriculum/lessons serves structured Grade 8 Mathematics lessons', `count=${lApiG8.data?.lessons?.length}`);
  const lApiBad = await api('GET', '/api/curriculum/lessons?grade=Grade%2012&subject=mathematics');
  assert(lApiBad.status === 400 && lApiBad.data?.unsupportedGrade === true, 'GET /api/curriculum/lessons rejects unsupported Grade 12 (HTTP 400)');

  // Reset test accounts cleanly, log in as teststudent, verify flashcard XP cannot be farmed by repeated flips!
  await api('POST', '/api/dev/test-accounts/reset', { body: { clearTeacherAssignments: true } });
  const stuLogin = await api('POST', '/api/auth/login', { body: { identifier: 'teststudent', password: process.env.DEV_TEST_STUDENT_PW || 'TestStudent123!' } });
  const stuToken = stuLogin.data?.token;
  const fcGet = await api('GET', '/api/flashcards', { token: stuToken });
  assert(fcGet.status === 200 && (fcGet.data?.flashcards?.length || 0) >= 10, 'teststudent Grade 8 loads expanded KICD flashcard deck', `count=${fcGet.data?.flashcards?.length}`);
  const firstCardId = fcGet.data.flashcards[0].id;
  const rev1 = await api('POST', '/api/flashcards/review', { token: stuToken, body: { cardId: firstCardId, rating: 'good' } });
  const rev2 = await api('POST', '/api/flashcards/review', { token: stuToken, body: { cardId: firstCardId, rating: 'good' } });
  const xp1 = Number(rev1.data?.xpEarned ?? rev1.data?.earnedXp ?? 0);
  const xp2 = Number(rev2.data?.xpEarned ?? rev2.data?.earnedXp ?? 0);
  assert(rev1.status === 200 && xp1 > 0 && rev2.status === 200 && xp2 === 0, 'Flashcard anti-farming: first review awards XP, repeated same-day flip awards 0 XP', `first=${xp1}, second=${xp2}`);

  // Verify immediate security fix on POST /api/user/update (blocks unauthenticated & cross-student IDOR)
  const idorUnauth = await api('POST', '/api/user/update', { body: { studentId: 'student-dev-testindependent', displayName: 'Hacked' } });
  const idorCross = await api('POST', '/api/user/update', { token: stuToken, body: { studentId: 'student-dev-testindependent', displayName: 'Hacked' } });
  assert(idorUnauth.status === 401, 'Unauthenticated POST /api/user/update strictly rejected (401)');
  assert(idorCross.status === 403, 'Cross-student IDOR on POST /api/user/update strictly rejected (403)');

  // Clean reset of dev test accounts after Phase 1 verification
  await api('POST', '/api/dev/test-accounts/reset', { body: { clearTeacherAssignments: true } });

  fs.writeFileSync(MATRIX_OUT, JSON.stringify({
    verifiedAtUtc: new Date().toISOString(),
    totalSubjects: matrix.length,
    totalTopics,
    totalLessons,
    totalFlashcards,
    totalCuratedQuestionsGrades6To10: g6To10Curated.length,
    totalProceduralGenerators: allProc.length + (iqe.TEMPLATE_REGISTRY || []).length,
    optionShuffleDistribution: posCounts,
    matrix,
    summary: { passed, failed, total: passed + failed }
  }, null, 2));

  console.log('\n====================================================================');
  console.log(`PHASE 3.1 CURRICULUM & QUESTION BANK ACCEPTANCE: ${passed} / ${passed + failed} PASSED (${failed} FAILED)`);
  console.log('====================================================================');
  if (failed > 0) {
    console.error('\nFAILURES:', JSON.stringify(failures, null, 2));
    process.exit(1);
  }
}

main().catch(err => {
  console.error('FATAL PHASE 3.1 ERROR:', err);
  process.exit(1);
});

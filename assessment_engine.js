/**
 * MYRO ASSESSMENT & ANSWER EVALUATION ENGINE 3.0
 * Authoritative, curriculum-aligned, deterministic evaluation engine.
 * Supports: Single-Choice, Multi-Select, True/False, Numerical (fractions, decimals, percentages, tolerances),
 * Short-Answer / Fill-in-the-Blank (normalised comparison), Matching Pairs, Sequencing/Ordering, Written Rubrics.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AssessmentEngine = factory();
    if (typeof window !== 'undefined') {
      window.AssessmentEngine = root.AssessmentEngine;
      window.evaluateAnswer = root.AssessmentEngine.evaluateAnswer;
      window.validateQuestionStructure = root.AssessmentEngine.validateQuestionStructure;
    }
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // 1. TEXT NORMALISATION HELPERS
  // ---------------------------------------------------------------------------

  /**
   * Cleans text by:
   * - Lowercasing
   * - Stripping leading/trailing whitespace
   * - Collapsing multiple internal spaces/newlines/tabs to single space
   * - Stripping trailing punctuation (period, exclamation, question mark, comma, semicolon)
   * - Normalising typographic apostrophes and quotes
   */
  function normalizeText(str, options = {}) {
    if (str === null || str === undefined) return '';
    let s = String(str).trim().toLowerCase();

    // Normalise smart quotes, dashes, accents
    s = s.replace(/[\u2018\u2019]/g, "'")
         .replace(/[\u201C\u201D]/g, '"')
         .replace(/[\u2013\u2014]/g, '-')
         .replace(/\s+/g, ' ');

    if (options.stripTrailingPunctuation !== false) {
      s = s.replace(/[.!?\\,;:]+$/g, '').trim();
    }

    if (options.stripLeadingArticles) {
      s = s.replace(/^(the|a|an)\s+/i, '').trim();
    }

    return s;
  }

  // ---------------------------------------------------------------------------
  // 2. MATHEMATICAL & NUMERICAL PARSER
  // ---------------------------------------------------------------------------

  /**
   * Robust parser for numbers, fractions (e.g. 29/2, -3/4), mixed numbers (e.g. 1 1/2),
   * percentages (e.g. 25%, 0.25), and values with units (e.g. KES 45,000, 18.48 m³, 0.4 A).
   */
  function parseNumericValue(raw, expectedUnit = '') {
    if (raw === null || raw === undefined) return NaN;
    if (typeof raw === 'number') return isNaN(raw) ? NaN : raw;

    let s = String(raw).trim();
    if (!s) return NaN;

    // Check for percentage
    const isPercent = s.includes('%') || /percent/i.test(s) || (expectedUnit && expectedUnit.includes('%'));

    // Strip common currency, units, commas
    s = s.replace(/kes|ksh|shillings?|m\^?3|m³|cm\^?3|cm³|m\^?2|m²|cm\^?2|cm²|kg|g|km|m|cm|mm|amperes?|amps?|a|volts?|v|ohms?|ω|seconds?|secs?|s|minutes?|mins?|hours?|hrs?|h/gi, '');
    s = s.replace(/,/g, ''); // strip thousands separators (e.g. 45,000 -> 45000)
    s = s.replace(/%/g, '').trim();

    // Check for mixed fraction: e.g. "1 1/2" or "-2 3/4"
    const mixedMatch = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (mixedMatch) {
      const whole = parseFloat(mixedMatch[1]);
      const num = parseFloat(mixedMatch[2]);
      const den = parseFloat(mixedMatch[3]);
      if (den !== 0) {
        const sign = whole < 0 ? -1 : 1;
        return whole + sign * (num / den);
      }
    }

    // Check for simple fraction: e.g. "29/2" or "-3/4"
    const fracMatch = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
    if (fracMatch) {
      const num = parseFloat(fracMatch[1]);
      const den = parseFloat(fracMatch[2]);
      if (den !== 0) {
        return num / den;
      }
    }

    // Check for standard decimal / integer (including scientific notation e.g. 1.5e3)
    const num = parseFloat(s);
    return isNaN(num) ? NaN : num;
  }

  // ---------------------------------------------------------------------------
  // 3. QUESTION STRUCTURE VALIDATOR
  // Guarantees no question is ever rendered with missing controls or blank answer area
  // ---------------------------------------------------------------------------

  function resolveCanonicalType(q) {
    const raw = (q && q.type ? q.type : 'multiple-choice').toLowerCase().replace(/_/g, '-').trim();
    if (raw === 'single-word' || raw === 'vocabulary' || raw === 'vocabulary-exercise') return 'short-answer';
    if (raw === 'multiple-select' || raw === 'multi-choice') return 'multi-select';
    if (raw === 'number-entry' || raw === 'numeric') return 'numerical';
    if (raw === 'categorisation' || raw === 'categorization' || raw === 'drag-drop' || raw === 'drag-and-drop') return 'sorting';
    if (raw === 'sequencing' || raw === 'sentence-construction') {
      if (Array.isArray(q.correctOrder) && q.correctOrder.length > 0) return 'ordering';
      if (q.correctAnswer || (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0)) return 'short-answer';
      return 'written';
    }
    if (raw === 'label-diagram' || raw === 'label-the-diagram' || raw === 'diagram-label') {
      if (Array.isArray(q.pairs) && q.pairs.length > 0) return 'matching';
      if (Array.isArray(q.options) && q.options.length > 0) return 'multiple-choice';
      if (q.correctAnswer || (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0)) return 'short-answer';
      return 'written';
    }
    if (raw === 'mathematical-working') {
      if (q.requiresManualReview === true) return 'written';
      if (q.correctAnswer !== undefined && !isNaN(parseNumericValue(q.correctAnswer, q.units))) return 'numerical';
      return 'written';
    }
    if (raw === 'practical-submission' || raw === 'creative-submission' || raw === 'practical-task' || raw === 'essay' || raw === 'long-answer' || raw === 'longer-written') {
      return 'written';
    }
    if (raw === 'image-based') {
      if (q.payload && Array.isArray(q.payload.choices)) return 'picture-select';
      if (Array.isArray(q.options) && q.options.length > 0) return 'multiple-choice';
      return 'short-answer';
    }
    if (raw === 'comprehension' || raw === 'reading-comprehension' || raw === 'passage-based' || raw === 'scenario-based' || raw === 'diagram' || raw === 'multi-step') {
      if (q.requiresManualReview === true) return 'written';
      if (Array.isArray(q.correctIndices) && q.correctIndices.length > 0) return 'multi-select';
      if (Array.isArray(q.options) && q.options.length > 0) return 'multiple-choice';
      if (Array.isArray(q.pairs) && q.pairs.length > 0) return 'matching';
      if (Array.isArray(q.correctOrder) && q.correctOrder.length > 0) return 'ordering';
      if (q.correctAnswer !== undefined || (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0)) return 'short-answer';
      return 'written';
    }
    return raw;
  }

  function validateQuestionStructure(q) {
    if (!q || typeof q !== 'object') {
      return { isValid: false, reason: 'Question object is missing or null.' };
    }
    if (!q.id) {
      return { isValid: false, reason: 'Question is missing a unique ID.' };
    }
    if (!q.prompt || typeof q.prompt !== 'string' || !q.prompt.trim()) {
      return { isValid: false, reason: 'Question prompt statement is empty.' };
    }

    const type = resolveCanonicalType(q);

    if (type === 'multiple-choice' || type === 'mcq') {
      if (!Array.isArray(q.options) || q.options.length < 2) {
        return { isValid: false, reason: 'Multiple-choice question requires at least 2 options.' };
      }
      if (q.correctIndex === undefined || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
        // Fallback: check if correctAnswer matches an option string
        if (q.correctAnswer) {
          const idx = q.options.findIndex(opt => normalizeText(opt) === normalizeText(q.correctAnswer));
          if (idx !== -1) {
            q.correctIndex = idx;
          } else {
            return { isValid: false, reason: 'Multiple-choice question has an invalid correctIndex and no matching correctAnswer option.' };
          }
        } else {
          return { isValid: false, reason: 'Multiple-choice question lacks valid correctIndex.' };
        }
      }
    } else if (type === 'multi-select') {
      if (!Array.isArray(q.options) || q.options.length < 2) {
        return { isValid: false, reason: 'Multi-select question requires at least 2 options.' };
      }
      const hasIndices = Array.isArray(q.correctIndices) && q.correctIndices.length > 0;
      const hasAnswers = Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0;
      if (!hasIndices && !hasAnswers) {
        return { isValid: false, reason: 'Multi-select question requires correctIndices or correctAnswers.' };
      }
    } else if (type === 'true-false') {
      // Ensure options exist
      if (!q.options || !Array.isArray(q.options) || q.options.length < 2) {
        q.options = ['True', 'False'];
      }
      if (q.correctIndex === undefined && q.correctAnswer === undefined) {
        return { isValid: false, reason: 'True/False question lacks correctIndex or correctAnswer.' };
      }
    } else if (type === 'numerical') {
      if (q.correctAnswer === undefined || q.correctAnswer === null || q.correctAnswer === '') {
        return { isValid: false, reason: 'Numerical question lacks a correctAnswer.' };
      }
      const val = parseNumericValue(q.correctAnswer, q.units);
      if (isNaN(val)) {
        return { isValid: false, reason: `Numerical question correctAnswer "${q.correctAnswer}" cannot be parsed into a number.` };
      }
    } else if (type === 'short-answer' || type === 'fill-in-blank') {
      if (!q.correctAnswer && (!Array.isArray(q.acceptedAnswers) || q.acceptedAnswers.length === 0)) {
        return { isValid: false, reason: 'Short answer question lacks correctAnswer and acceptedAnswers.' };
      }
    } else if (type === 'matching') {
      if (!Array.isArray(q.pairs) || q.pairs.length < 2) {
        return { isValid: false, reason: 'Matching question requires at least 2 pairs in pairs array.' };
      }
      for (const pair of q.pairs) {
        const k = pair && (pair.key || pair.item);
        const v = pair && (pair.val || pair.match);
        if (!pair || !k || !v) {
          return { isValid: false, reason: 'Matching question contains incomplete pair with missing key or val.' };
        }
      }
    } else if (type === 'ordering') {
      const list = q.correctOrder || (Array.isArray(q.correctAnswer) ? q.correctAnswer : null);
      if (!Array.isArray(list) || list.length < 2) {
        return { isValid: false, reason: 'Ordering question requires at least 2 items in correctOrder.' };
      }
    } else if (type === 'written' || type === 'extended-response') {
      // Written responses must have prompt and guidance
      if (!q.rubric && !q.keyPhrases && !q.explanation) {
        return { isValid: false, reason: 'Written question must have rubric, keyPhrases, or explanation guidance.' };
      }
    } else if (type === 'sorting') {
      if (!q.payload || !Array.isArray(q.payload.buckets) || !Array.isArray(q.payload.items) || q.payload.items.length < 2) {
        return { isValid: false, reason: 'Sorting question requires payload.buckets and at least 2 payload.items.' };
      }
    } else if (type === 'visual-counter') {
      if (!q.payload || !Number.isFinite(Number(q.payload.targetCount))) {
        return { isValid: false, reason: 'Visual-counter question requires numeric payload.targetCount.' };
      }
    } else if (type === 'number-sequence') {
      if (!q.payload || !Array.isArray(q.payload.sequence) || !q.payload.answers) {
        return { isValid: false, reason: 'Number-sequence question requires payload.sequence and payload.answers.' };
      }
    } else if (type === 'word-builder') {
      if (!q.payload || (!q.payload.targetWord && !q.correctAnswer)) {
        return { isValid: false, reason: 'Word-builder question requires targetWord or correctAnswer.' };
      }
    } else if (type === 'picture-select') {
      if (!q.payload || !Array.isArray(q.payload.choices) || !q.correctAnswer) {
        return { isValid: false, reason: 'Picture-select question requires payload.choices and correctAnswer.' };
      }
    }

    return { isValid: true };
  }

  // ---------------------------------------------------------------------------
  // 4. MAIN ANSWER EVALUATOR
  // ---------------------------------------------------------------------------

  function evaluateAnswer(question, submittedAnswer) {
    // Basic guards
    if (!question) {
      return { isCorrect: false, error: 'Question data is missing.', explanation: 'No question provided.' };
    }

    // Empty submission check
    if (submittedAnswer === undefined || submittedAnswer === null ||
        (typeof submittedAnswer === 'string' && submittedAnswer.trim() === '') ||
        (Array.isArray(submittedAnswer) && submittedAnswer.length === 0) ||
        (typeof submittedAnswer === 'object' && Object.keys(submittedAnswer).length === 0)) {
      return {
        isCorrect: false,
        score: 0,
        emptySubmission: true,
        correctAnswer: question.correctAnswer || (question.options ? question.options[question.correctIndex] : ''),
        explanation: 'No response was entered. Please provide an answer before submitting.'
      };
    }

    const type = resolveCanonicalType(question);
    if (question.requiresManualReview === true && type !== 'written') {
      return {
        isCorrect: false,
        score: 0,
        teacherMarkingRequired: true,
        correctAnswer: question.modelAnswer || question.correctAnswer || '',
        explanation: question.explanation || 'Response submitted and queued for teacher marking.'
      };
    }

    // =========================================================================
    // FORMAT 1: SINGLE-ANSWER MULTIPLE CHOICE
    // =========================================================================
    if (type === 'multiple-choice' || type === 'mcq') {
      let isCorrect = false;
      const opts = question.options || [];

      if (typeof submittedAnswer === 'number') {
        isCorrect = (submittedAnswer === question.correctIndex);
      } else if (typeof submittedAnswer === 'string') {
        const cleanSub = normalizeText(submittedAnswer);
        const targetClean = normalizeText(question.correctAnswer || (opts[question.correctIndex] || ''));
        const optClean = question.correctIndex !== undefined && opts[question.correctIndex] ? normalizeText(opts[question.correctIndex]) : '';

        // Match by index letter e.g. "A", "B", "C"
        const letterIdx = submittedAnswer.trim().toUpperCase().charCodeAt(0) - 65;
        if (submittedAnswer.trim().length === 1 && letterIdx >= 0 && letterIdx < opts.length) {
          isCorrect = (letterIdx === question.correctIndex);
        } else {
          isCorrect = (cleanSub === targetClean || cleanSub === optClean);
        }
      }

      const correctOptionText = opts[question.correctIndex] || question.correctAnswer || '';
      const wrongExpl = (question.wrongExplanations && typeof submittedAnswer === 'number' && question.wrongExplanations[submittedAnswer])
        ? question.wrongExplanations[submittedAnswer]
        : (question.hint || question.explanation || 'Review the topic concepts.');

      return {
        isCorrect,
        score: isCorrect ? 1 : 0,
        correctAnswer: correctOptionText,
        explanation: isCorrect ? (question.explanation || 'Correct! Well done.') : wrongExpl
      };
    }

    // =========================================================================
    // FORMAT 2: TRUE / FALSE
    // =========================================================================
    if (type === 'true-false') {
      let boolUser = null;
      if (typeof submittedAnswer === 'boolean') {
        boolUser = submittedAnswer;
      } else if (typeof submittedAnswer === 'number') {
        boolUser = (submittedAnswer === 0 || submittedAnswer === 1) ? (submittedAnswer === 0) : null;
      } else if (typeof submittedAnswer === 'string') {
        const s = normalizeText(submittedAnswer);
        if (['true', 't', 'kweli', 'yes', '1'].includes(s)) boolUser = true;
        else if (['false', 'f', 'si kweli', 'no', '0'].includes(s)) boolUser = false;
      }

      let boolTarget = null;
      if (typeof question.correctAnswer === 'boolean') {
        boolTarget = question.correctAnswer;
      } else if (typeof question.correctAnswer === 'string') {
        const t = normalizeText(question.correctAnswer);
        if (['true', 't', 'kweli', 'yes'].includes(t)) boolTarget = true;
        else if (['false', 'f', 'si kweli', 'no'].includes(t)) boolTarget = false;
      } else if (question.correctIndex !== undefined) {
        boolTarget = (question.correctIndex === 0);
      }

      const isCorrect = (boolUser !== null && boolTarget !== null && boolUser === boolTarget);
      return {
        isCorrect,
        score: isCorrect ? 1 : 0,
        correctAnswer: boolTarget === true ? 'True' : 'False',
        explanation: isCorrect ? (question.explanation || 'Correct statement analysis.') : (question.explanation || 'Carefully re-read the curriculum principle.')
      };
    }

    // =========================================================================
    // FORMAT 3: MULTI-SELECT (Multiple Options with Checkboxes)
    // =========================================================================
    if (type === 'multi-select') {
      const opts = question.options || [];
      const expectedIndices = new Set();

      if (Array.isArray(question.correctIndices)) {
        question.correctIndices.forEach(idx => expectedIndices.add(Number(idx)));
      } else if (Array.isArray(question.correctAnswers)) {
        question.correctAnswers.forEach(ans => {
          const cleanAns = normalizeText(ans);
          opts.forEach((o, i) => {
            if (normalizeText(o) === cleanAns) expectedIndices.add(i);
          });
        });
      }

      const userIndices = new Set();
      if (Array.isArray(submittedAnswer)) {
        submittedAnswer.forEach(ans => {
          if (typeof ans === 'number' && ans >= 0 && ans < opts.length) {
            userIndices.add(ans);
          } else if (typeof ans === 'string') {
            const cleanAns = normalizeText(ans);
            opts.forEach((o, i) => {
              if (normalizeText(o) === cleanAns) userIndices.add(i);
            });
          }
        });
      }

      // Check exact set equivalence
      let correctMatches = 0;
      let falsePositives = 0;
      userIndices.forEach(idx => {
        if (expectedIndices.has(idx)) correctMatches++;
        else falsePositives++;
      });

      const isCorrect = (expectedIndices.size > 0 && userIndices.size === expectedIndices.size && falsePositives === 0);
      const partialCredit = expectedIndices.size > 0 ? Math.max(0, (correctMatches - falsePositives) / expectedIndices.size) : 0;

      const expectedLabels = [...expectedIndices].map(i => opts[i] || `Option ${i + 1}`);

      return {
        isCorrect,
        score: isCorrect ? 1 : partialCredit,
        partialCredit,
        correctMatches,
        totalRequired: expectedIndices.size,
        correctAnswers: expectedLabels,
        explanation: isCorrect
          ? (question.explanation || 'All correct options selected!')
          : (question.explanation || `You selected ${correctMatches} of ${expectedIndices.size} required options.`)
      };
    }

    // =========================================================================
    // FORMAT 4: NUMERICAL (Fractions, Decimals, Percentages & Tolerances)
    // =========================================================================
    if (type === 'numerical') {
      const userNum = parseNumericValue(submittedAnswer, question.units);
      const targetNum = parseNumericValue(question.correctAnswer, question.units);

      // Explicit acceptable tolerance: default 0.05 (or custom question.tolerance)
      const tol = (question.tolerance !== undefined && question.tolerance !== null) ? Number(question.tolerance) : 0.05;

      let isCorrect = false;

      if (!isNaN(userNum) && !isNaN(targetNum)) {
        // Absolute tolerance check
        if (Math.abs(userNum - targetNum) <= tol) {
          isCorrect = true;
        }
        // Percentage equivalence check: if target is 25% and user enters 25 or 0.25
        else if (question.units === '%' || String(question.correctAnswer).includes('%')) {
          if (Math.abs(userNum * 100 - targetNum) <= tol || Math.abs(userNum - targetNum / 100) <= tol) {
            isCorrect = true;
          }
        }
      }

      // Alternative: check acceptedAnswers array (e.g. ['18.48', '18.48 m3', '18.5'])
      if (!isCorrect && Array.isArray(question.acceptedAnswers)) {
        const cleanUser = normalizeText(submittedAnswer);
        for (const alt of question.acceptedAnswers) {
          if (cleanUser === normalizeText(alt)) {
            isCorrect = true;
            break;
          }
          const altNum = parseNumericValue(alt, question.units);
          if (!isNaN(userNum) && !isNaN(altNum) && Math.abs(userNum - altNum) <= tol) {
            isCorrect = true;
            break;
          }
        }
      }

      const displayTarget = question.correctAnswer + (question.units ? ` ${question.units}` : '');

      return {
        isCorrect,
        score: isCorrect ? 1 : 0,
        correctAnswer: displayTarget,
        userValue: isNaN(userNum) ? String(submittedAnswer) : userNum,
        targetValue: targetNum,
        explanation: isCorrect
          ? (question.explanation || `Correct numerical answer: ${displayTarget}`)
          : (question.explanation || `The expected solution is ${displayTarget}.`)
      };
    }

    // =========================================================================
    // FORMAT 5: SHORT ANSWER & FILL-IN-THE-BLANK
    // =========================================================================
    if (type === 'short-answer' || type === 'fill-in-blank') {
      const userNorm = normalizeText(submittedAnswer, { stripLeadingArticles: true });
      const targetNorm = normalizeText(question.correctAnswer, { stripLeadingArticles: true });

      let isCorrect = (userNorm === targetNorm);

      if (!isCorrect && Array.isArray(question.acceptedAnswers)) {
        for (const acc of question.acceptedAnswers) {
          if (userNorm === normalizeText(acc, { stripLeadingArticles: true })) {
            isCorrect = true;
            break;
          }
        }
      }

      return {
        isCorrect,
        score: isCorrect ? 1 : 0,
        correctAnswer: question.correctAnswer,
        explanation: isCorrect
          ? (question.explanation || `Correct: ${question.correctAnswer}`)
          : (question.explanation || `The correct answer is: ${question.correctAnswer}`)
      };
    }

    // =========================================================================
    // FORMAT 6: MATCHING PAIRS
    // =========================================================================
    if (type === 'matching') {
      const pairs = question.pairs || [];
      if (pairs.length === 0) {
        return { isCorrect: false, score: 0, explanation: 'Question pairs data is empty.' };
      }

      let matchedCount = 0;
      const resultsDetail = [];

      // Support either { key: val } object or array of { key, val } pairs
      let submissionMap = {};
      if (Array.isArray(submittedAnswer)) {
        submittedAnswer.forEach(item => {
          if (item && item.key && item.val) {
            submissionMap[normalizeText(item.key)] = normalizeText(item.val);
          } else if (Array.isArray(item) && item.length === 2) {
            submissionMap[normalizeText(item[0])] = normalizeText(item[1]);
          }
        });
      } else if (typeof submittedAnswer === 'object' && submittedAnswer !== null) {
        Object.entries(submittedAnswer).forEach(([k, v]) => {
          submissionMap[normalizeText(k)] = normalizeText(v);
        });
      }

      pairs.forEach(p => {
        const pKey = p.key || p.left || p.item || '';
        const pVal = p.val || p.right || p.match || '';
        const normKey = normalizeText(pKey);
        const normExpectedVal = normalizeText(pVal);
        const userVal = submissionMap[normKey] || '';
        const match = (userVal === normExpectedVal);
        if (match) matchedCount++;
        resultsDetail.push({ key: pKey, expected: pVal, user: userVal, isMatch: match });
      });

      const isCorrect = (matchedCount === pairs.length);
      const partialCredit = pairs.length > 0 ? (matchedCount / pairs.length) : 0;

      return {
        isCorrect,
        score: isCorrect ? 1 : partialCredit,
        matchedCount,
        totalPairs: pairs.length,
        resultsDetail,
        explanation: isCorrect
          ? (question.explanation || 'All pairs matched accurately!')
          : (question.explanation || `Matched ${matchedCount} of ${pairs.length} pairs correctly.`)
      };
    }

    // =========================================================================
    // FORMAT 7: SEQUENCING & ORDERING
    // =========================================================================
    if (type === 'ordering') {
      const correctOrder = question.correctOrder || (Array.isArray(question.correctAnswer) ? question.correctAnswer : []);
      if (!Array.isArray(correctOrder) || correctOrder.length === 0) {
        return { isCorrect: false, score: 0, explanation: 'Ordering question has no valid correctOrder.' };
      }

      let isCorrect = false;
      let correctPositions = 0;

      if (Array.isArray(submittedAnswer) && submittedAnswer.length === correctOrder.length) {
        submittedAnswer.forEach((item, idx) => {
          if (normalizeText(item) === normalizeText(correctOrder[idx])) {
            correctPositions++;
          }
        });
        isCorrect = (correctPositions === correctOrder.length);
      }

      const partialCredit = correctOrder.length > 0 ? (correctPositions / correctOrder.length) : 0;

      return {
        isCorrect,
        score: isCorrect ? 1 : partialCredit,
        correctPositions,
        totalItems: correctOrder.length,
        correctOrder,
        explanation: isCorrect
          ? (question.explanation || 'Steps arranged in the exact logical sequence!')
          : (question.explanation || `Arranged ${correctPositions} of ${correctOrder.length} steps in the correct order.`)
      };
    }

    // =========================================================================
    // FORMAT 8: WRITTEN & EXTENDED RESPONSE (RUBRIC & KEY PHRASES)
    // =========================================================================
    if (type === 'written' || type === 'extended-response') {
      const text = String(submittedAnswer).trim();
      const normText = normalizeText(text);
      const words = text.split(/\s+/).filter(Boolean);
      const minWords = question.minimumWords || 10;

      const keyPhrases = question.keyPhrases || [];
      let matchedPhrases = [];

      keyPhrases.forEach(kp => {
        if (normText.includes(normalizeText(kp))) {
          matchedPhrases.push(kp);
        }
      });

      const phraseRatio = keyPhrases.length > 0 ? (matchedPhrases.length / keyPhrases.length) : 1;
      const wordCountValid = words.length >= minWords;
      const isPass = wordCountValid && (phraseRatio >= 0.5);

      return {
        isCorrect: isPass,
        score: phraseRatio,
        teacherMarkingRequired: true,
        wordCount: words.length,
        minWordsRequired: minWords,
        keyPhrasesMatched: matchedPhrases,
        totalKeyPhrases: keyPhrases.length,
        rubric: question.rubric || [
          { criteria: 'Key concepts identified', points: 2 },
          { criteria: 'Explanation of biological/physical mechanism', points: 2 },
          { criteria: 'Use of appropriate curriculum terminology', points: 1 }
        ],
        explanation: question.explanation || 'Response submitted for evaluation against the marking rubric.'
      };
    }

    // =========================================================================
    // FORMAT 9: GRADES 1–5 INTERACTIVE FORMATS (Sorting, Visual Counter,
    // Number Sequence, Word Builder, Picture Select)
    // =========================================================================
    if (type === 'sorting') {
      const items = (question.payload && Array.isArray(question.payload.items)) ? question.payload.items : [];
      const given = (submittedAnswer && typeof submittedAnswer === 'object' && !Array.isArray(submittedAnswer)) ? submittedAnswer : {};
      let correctCount = 0;
      items.forEach(it => {
        if (normalizeText(given[it.id]) === normalizeText(it.bucket)) correctCount++;
      });
      const isCorrect = items.length > 0 && correctCount === items.length;
      const partialCredit = items.length > 0 ? (correctCount / items.length) : 0;
      return {
        isCorrect,
        score: isCorrect ? 1 : partialCredit,
        correctCount,
        totalItems: items.length,
        correctAnswer: items.map(it => `${it.label} -> ${it.bucket}`).join('; '),
        explanation: isCorrect
          ? (question.explanation || 'Every object was sorted into the right basket!')
          : (question.explanation || `Sorted ${correctCount} of ${items.length} objects accurately.`)
      };
    }

    if (type === 'visual-counter') {
      const target = Number(question.payload?.targetCount ?? question.correctAnswer);
      const count = Number(typeof submittedAnswer === 'object' && submittedAnswer !== null ? submittedAnswer.count : submittedAnswer);
      const isCorrect = Number.isFinite(count) && Number.isFinite(target) && count === target;
      return {
        isCorrect,
        score: isCorrect ? 1 : 0,
        correctAnswer: String(target),
        explanation: isCorrect ? (question.explanation || `Great counting: ${target}!`) : (question.explanation || `The target count was ${target}.`)
      };
    }

    if (type === 'number-sequence') {
      const expected = question.payload?.answers || {};
      const given = (submittedAnswer && typeof submittedAnswer === 'object') ? submittedAnswer : {};
      const keys = Object.keys(expected);
      let matched = 0;
      keys.forEach(k => {
        if (normalizeText(given[k]) === normalizeText(expected[k])) matched++;
      });
      const isCorrect = keys.length > 0 && matched === keys.length;
      const fullSeq = (question.payload?.sequence || []).map((v, i) => v === null ? expected[i] : v).join(', ');
      return {
        isCorrect,
        score: isCorrect ? 1 : (keys.length > 0 ? matched / keys.length : 0),
        correctAnswer: fullSeq,
        explanation: isCorrect ? (question.explanation || `Sequence complete: ${fullSeq}`) : (question.explanation || `Expected sequence: ${fullSeq}`)
      };
    }

    if (type === 'word-builder') {
      const target = normalizeText(question.payload?.targetWord || question.correctAnswer || '');
      const given = normalizeText(submittedAnswer || '');
      const isCorrect = Boolean(target) && given === target;
      return {
        isCorrect,
        score: isCorrect ? 1 : 0,
        correctAnswer: String(question.payload?.targetWord || question.correctAnswer || '').toUpperCase(),
        explanation: isCorrect ? (question.explanation || 'Word built accurately!') : (question.explanation || `The target word is ${String(question.payload?.targetWord || question.correctAnswer || '').toUpperCase()}.`)
      };
    }

    if (type === 'picture-select') {
      const isCorrect = normalizeText(submittedAnswer) === normalizeText(question.correctAnswer);
      return {
        isCorrect,
        score: isCorrect ? 1 : 0,
        correctAnswer: String(question.correctAnswer || ''),
        explanation: isCorrect ? (question.explanation || 'Correct picture selected!') : (question.explanation || `The right picture was ${question.correctAnswer}.`)
      };
    }

    // Fallback for unrecognized formats
    return {
      isCorrect: false,
      score: 0,
      explanation: `Unsupported question format: ${type}.`
    };
  }

  // ---------------------------------------------------------------------------
  // 5. EXPORT DEFINITION
  // ---------------------------------------------------------------------------

  return {
    normalizeText,
    parseNumericValue,
    validateQuestionStructure,
    evaluateAnswer
  };
});
